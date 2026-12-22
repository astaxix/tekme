import {boxes,drawBox,items,trade,type Bag,type Item} from '@/lib/items';
import {FIGHTERS} from '@/lib/fighters';
import {randomBytes,randomUUID} from 'node:crypto';
import {NextResponse} from 'next/server';
import {currentUser,sql} from '@/lib/db';
import {AIRPODS_PRO_PRICE,BOTTLE_PRICE,CAMPAIGN_STAGES,campaignReward,replayCampaign,validateCampaignRuns,type CampaignProgress} from '@/lib/campaign-shop';

let preparing:Promise<void>|undefined;
async function prepare(){
 if(!preparing)preparing=(async()=>{
  const db=sql();
  await db.transaction([
   db`SELECT pg_advisory_xact_lock(1740099322)`,
   db`ALTER TABLE tekme_users ADD COLUMN IF NOT EXISTS campaign_stage smallint NOT NULL DEFAULT 0 CHECK(campaign_stage BETWEEN 0 AND 45), ADD COLUMN IF NOT EXISTS airpods_owned boolean NOT NULL DEFAULT false, ADD COLUMN IF NOT EXISTS airpods_fighters smallint NOT NULL DEFAULT 0 CHECK(airpods_fighters BETWEEN 0 AND 4095), ADD COLUMN IF NOT EXISTS bottle_owned boolean NOT NULL DEFAULT false, ADD COLUMN IF NOT EXISTS bottle_fighters smallint NOT NULL DEFAULT 0 CHECK(bottle_fighters BETWEEN 0 AND 4095)`,
   db`DO $$ BEGIN
    IF NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid='tekme_users'::regclass AND conname='tekme_campaign45') THEN
     ALTER TABLE tekme_users DROP CONSTRAINT IF EXISTS tekme_users_campaign_stage_check,
       ADD CONSTRAINT tekme_campaign45 CHECK(campaign_stage BETWEEN 0 AND 45);
    END IF;
   END $$`,
   db`DO $$ BEGIN
    IF NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid='tekme_users'::regclass AND conname='tekme_gear31') THEN
     ALTER TABLE tekme_users DROP CONSTRAINT IF EXISTS tekme_users_airpods_fighters_check,
       DROP CONSTRAINT IF EXISTS tekme_users_bottle_fighters_check,
       DROP CONSTRAINT IF EXISTS tekme_gear12,
       ALTER COLUMN airpods_fighters TYPE integer, ALTER COLUMN bottle_fighters TYPE integer,
       ADD CONSTRAINT tekme_gear31 CHECK(airpods_fighters>=0 AND bottle_fighters>=0);
    END IF;
   END $$`,
   db`CREATE TABLE IF NOT EXISTS tekme_campaign_attempts (user_id text PRIMARY KEY REFERENCES tekme_users(id) ON DELETE CASCADE, attempt uuid UNIQUE NOT NULL, fighter smallint NOT NULL, stage smallint NOT NULL, seed bigint NOT NULL, expires_at timestamptz NOT NULL DEFAULT now()+interval '20 minutes', awarded boolean NOT NULL DEFAULT false)`,
   db`ALTER TABLE tekme_users ADD COLUMN IF NOT EXISTS bag jsonb NOT NULL DEFAULT '{}'::jsonb`,
   db`ALTER TABLE tekme_campaign_attempts ADD COLUMN IF NOT EXISTS used jsonb NOT NULL DEFAULT '{}'::jsonb`,
   db`ALTER TABLE tekme_campaign_attempts ADD COLUMN IF NOT EXISTS awarded boolean NOT NULL DEFAULT false`,
  ]);
 })().catch(error=>{preparing=undefined;throw error;});
 return preparing;
}
function json(value:unknown,status=200){return NextResponse.json(value,{status,headers:{'Cache-Control':'no-store'}});}
const fail=(message:string,status:number)=>json({error:message},status);
const fightersFromMask=(value:unknown)=>Array.from({length:FIGHTERS.length},(_,i)=>i).filter(i=>(Number(value)&(1<<i))!==0);
const view=(row:Record<string,unknown>):CampaignProgress=>({
 bag:(row.bag??{}) as Bag,stage:Number(row.campaign_stage),xp:Number(row.xp),coins:Number(row.coins),
 airpodsOwned:row.airpods_owned===true,airpodsFighters:fightersFromMask(row.airpods_fighters),
 bottleOwned:row.bottle_owned===true,bottleFighters:fightersFromMask(row.bottle_fighters),
});
async function read(id:string){
 const db=sql();
 const [row]=await db`SELECT campaign_stage,xp,coins,airpods_owned,airpods_fighters,bottle_owned,bottle_fighters,bag FROM tekme_users WHERE id=${id}`;
 return view(row);
}
async function readBody(req:Request){
 if(!req.headers.get('content-type')?.toLowerCase().startsWith('application/json')||!req.body)return null;
 const reader=req.body.getReader(),decoder=new TextDecoder();
 let total=0,text='';
 while(true){
  const {done,value}=await reader.read();if(done)break;
  total+=value.byteLength;if(total>300_000){await reader.cancel();return null;}
  text+=decoder.decode(value,{stream:true});
 }
 try{const parsed=JSON.parse(text+decoder.decode());return parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed as Record<string,unknown>:null;}catch{return null;}
}
export async function GET(){
 try{
  const user=await currentUser();if(!user)return fail('Bitte einloggen.',401);
  await prepare();return json({progress:await read(user.id)});
 }catch{return fail('Fortschritt gerade nicht erreichbar.',503);}
}
export async function POST(req:Request){
 try{
  const user=await currentUser();if(!user)return fail('Bitte einloggen.',401);
  const body=await readBody(req);if(!body)return fail('Ungültige Anfrage.',400);
  const action=body.action,id=user.id,db=sql();
  await prepare();
  if(action==='start'){
   const fighter=body.fighter;
   if(typeof fighter!=='number'||!Number.isInteger(fighter)||fighter<0||fighter>=FIGHTERS.length)return fail('Ungültiger Kämpfer.',400);
   const progress=await read(id);
   if(progress.stage>=CAMPAIGN_STAGES)return fail('Kampagne bereits abgeschlossen.',409);
   const attempt=randomUUID(),seed=randomBytes(4).readUInt32LE();
   const [issued]=await db`INSERT INTO tekme_campaign_attempts(user_id,attempt,fighter,stage,seed)
     SELECT id,${attempt},${fighter},campaign_stage,${seed} FROM tekme_users WHERE id=${id} AND campaign_stage=${progress.stage}
     ON CONFLICT(user_id) DO UPDATE SET attempt=EXCLUDED.attempt,fighter=EXCLUDED.fighter,stage=EXCLUDED.stage,seed=EXCLUDED.seed,used='{}'::jsonb,expires_at=now()+interval '20 minutes',awarded=false
     RETURNING attempt`;
   if(!issued)return fail('Fortschritt geändert. Bitte neu starten.',409);
   return json({attempt,seed,stage:progress.stage,progress});
  }
  if(action==='finish'){
   const runs=validateCampaignRuns(body.runs);
   if(!runs||typeof body.attempt!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(body.attempt))return fail('Ungültiges Kampfprotokoll.',400);
   const [claim]=await db`SELECT fighter,stage,seed,awarded,used FROM tekme_campaign_attempts WHERE user_id=${id}
     AND attempt=${body.attempt} AND (expires_at>now() OR awarded)`;
   if(!claim)return fail('Kampf nicht mehr aktiv. Bitte Fortschritt neu laden.',409);
   const reward=campaignReward(Number(claim.stage));
   if(claim.awarded)return json({progress:await read(id),reward});
   if(!replayCampaign(Number(claim.fighter),Number(claim.stage),Number(claim.seed),runs,claim.used as Bag))return fail('Kein bestätigter Sieg.',422);
   const [row]=await db`WITH settled AS (
     UPDATE tekme_campaign_attempts SET awarded=true WHERE user_id=${id}
       AND attempt=${body.attempt} AND NOT awarded AND expires_at>now()
       AND EXISTS (SELECT 1 FROM tekme_users u WHERE u.id=tekme_campaign_attempts.user_id AND u.campaign_stage=tekme_campaign_attempts.stage) RETURNING user_id,stage
   ) UPDATE tekme_users u SET campaign_stage=u.campaign_stage+1,xp=u.xp+${reward.xp},coins=u.coins+${reward.coins}
     FROM settled s WHERE u.id=s.user_id AND u.campaign_stage=s.stage
     RETURNING u.campaign_stage,u.xp,u.coins,u.airpods_owned,u.airpods_fighters,u.bottle_owned,u.bottle_fighters,u.bag`;
   if(row)return json({progress:view(row),reward});
   const [duplicate]=await db`SELECT awarded FROM tekme_campaign_attempts WHERE user_id=${id} AND attempt=${body.attempt}`;
   if(duplicate?.awarded)return json({progress:await read(id),reward});
   return fail('Kampf nicht mehr aktiv. Bitte Fortschritt neu laden.',409);
  }
  if(action==='box'){
   const tier=boxes.find(box=>box.price===body.price);
   if(!tier)return fail('Ungültige Box.',400);
   const current=await read(id);
   if(current.coins<tier.price)return fail('Zu wenig Coins.',409);
   const old=current.bag??{};
   const prize=drawBox(old,tier);
   const [row]=await db`UPDATE tekme_users SET bag=${JSON.stringify(prize.bag)}::jsonb,
    coins=coins-${tier.price}+${prize.coins}
    WHERE id=${id} AND coins=${current.coins} AND bag=${JSON.stringify(old)}::jsonb
    RETURNING campaign_stage,xp,coins,airpods_owned,airpods_fighters,bottle_owned,bottle_fighters,bag`;
   return row?json({progress:view(row),message:prize.message}):fail('Bestand geändert. Bitte neu laden.',409);
  }
  const item=body.item;
  if(typeof item==='string'&&Object.hasOwn(items,item)){
   const old=(await read(id)).bag??{},next=trade(old,item as Item,action);
   if(!next)return fail('Artikel nicht verfügbar.',409);
   const attempt=action==='use'&&typeof body.attempt==='string'?body.attempt:'';
   const [row]=await db`WITH changed AS (
    UPDATE tekme_users SET bag=${JSON.stringify(next.bag)}::jsonb,coins=coins-${next.cost}
    WHERE id=${id} AND coins>=${next.cost} AND bag=${JSON.stringify(old)}::jsonb
    AND (${attempt}='' OR EXISTS(SELECT 1 FROM tekme_campaign_attempts WHERE user_id=${id} AND attempt::text=${attempt} AND NOT awarded))
    RETURNING campaign_stage,xp,coins,airpods_owned,airpods_fighters,bottle_owned,bottle_fighters,bag
   ), logged AS (
    UPDATE tekme_campaign_attempts SET used=used||jsonb_build_object(${item}::text,coalesce((used->>${item}::text)::int,0)+1)
    WHERE user_id=${id} AND attempt::text=${attempt} AND EXISTS(SELECT 1 FROM changed)
   ) SELECT * FROM changed`;
   return row?json({progress:view(row)}):fail('Bestand geändert oder zu wenig Coins. Bitte neu laden.',409);
  }
  if(item==='airpods-pro'||item==='broken-bottle'){
   const airpods=item==='airpods-pro',price=airpods?AIRPODS_PRO_PRICE:BOTTLE_PRICE;
   if(action==='buy'){
    const [row]=await db`UPDATE tekme_users
      SET coins=coins-${price},airpods_owned=airpods_owned OR ${airpods}::boolean,bottle_owned=bottle_owned OR NOT ${airpods}::boolean
      WHERE id=${id} AND coins>=${price}
        AND NOT (CASE WHEN ${airpods}::boolean THEN airpods_owned ELSE bottle_owned END)
      RETURNING campaign_stage,xp,coins,airpods_owned,airpods_fighters,bottle_owned,bottle_fighters,bag`;
    const progress=row?view(row):await read(id);
    return (airpods?progress.airpodsOwned:progress.bottleOwned)?json({progress}):fail('Nicht genug Münzen.',409);
   }
   if(action==='equip'&&typeof body.equipped==='boolean'){
    const fighter=body.fighter;
    if(typeof fighter!=='number'||!Number.isInteger(fighter)||fighter<0||fighter>=FIGHTERS.length)return fail('Ungültiger Kämpfer.',400);
    const bit=1<<fighter;
    const [row]=await db`UPDATE tekme_users
      SET bag=CASE WHEN ${!airpods&&body.equipped}::boolean AND bag->>'sword'='1'
            THEN jsonb_set(bag,'{sword}','2') ELSE bag END,
          airpods_fighters=CASE WHEN NOT ${airpods}::boolean THEN airpods_fighters WHEN ${body.equipped}::boolean THEN airpods_fighters | ${bit}::int ELSE airpods_fighters & ~${bit}::int END,
          bottle_fighters=CASE WHEN ${airpods}::boolean THEN bottle_fighters WHEN ${body.equipped}::boolean THEN bottle_fighters | ${bit}::int ELSE bottle_fighters & ~${bit}::int END
      WHERE id=${id} AND (CASE WHEN ${airpods}::boolean THEN airpods_owned ELSE bottle_owned END)
      RETURNING campaign_stage,xp,coins,airpods_owned,airpods_fighters,bottle_owned,bottle_fighters,bag`;
    return row?json({progress:view(row)}):fail('Dieser Gegenstand gehört dir noch nicht.',409);
   }
  }
  return fail('Unbekannte Aktion.',400);
 }catch{return fail('Fortschritt gerade nicht erreichbar.',503);}
}
