import {signatures} from '@/lib/story-moves';
import {currentUser,sql} from '@/lib/db';
import {FIGHTERS} from '@/lib/fighters';
import {normalize,equipment,gearIndex,ownsGear} from '@/lib/world-build';
import {races} from '@/lib/race';
import {journey,level,sites,type Save} from '@/lib/expedition';

export async function GET(){
 const user=await currentUser();
 if(!user)return new Response(null,{status:401});
 const [row]=await sql()`SELECT data,rev FROM tekme_adventure WHERE owner=${user.id}`;
 return Response.json({owner:user.id,...row},{headers:{'Cache-Control':'no-store'}});
}
const bounded=(v:number,max:number)=>Number.isInteger(v)&&v>=0&&v<=max;
function valid(s:Save){
 return s&&(s.races===undefined||s.races&&typeof s.races==='object'&&Object.entries(s.races).every(([i,v])=>bounded(+i,races.length-1)&&bounded(v,3600000)))&&(s.finds===undefined||Array.isArray(s.finds)&&s.finds.length===2&&bounded(s.finds[0],100000)&&bounded(s.finds[1],4095))&&(s.town===undefined||Array.isArray(s.town)&&s.town.length===2&&s.town.every(v=>bounded(v,4000)))&&(s.styles===undefined||bounded(s.styles,1048575))&&(s.supplies===undefined||bounded(s.supplies,1048575))&&(s.streetOwned===undefined||bounded(s.streetOwned,7))&&(s.step===undefined||bounded(s.step,journey.length))&&bounded(s.fighter,FIGHTERS.length-1)&&s.xp&&bounded(s.xp[s.fighter],14850)&&
 Object.entries(s.xp).every(([i,v])=>bounded(+i,FIGHTERS.length-1)&&bounded(v,14850))&&
 Array.isArray(s.done)&&s.done.every(i=>bounded(i,sites.length-1))&&new Set(s.done).size===s.done.length&&
 Array.isArray(s.keys)&&s.keys.every(i=>bounded(i,2))&&new Set(s.keys).size===s.keys.length&&
 (s.bought===undefined||Array.isArray(s.bought)&&s.bought.every(i=>bounded(i,equipment.length-1)))&&
 (s.loadouts===undefined||Object.entries(s.loadouts).every(([id,b])=>{
  if(!Object.hasOwn(s.xp,id)||!b)return false;
  const normalized=normalize(b,level(s.xp[Number(id)]));
  return JSON.stringify(b.keystones)===JSON.stringify(normalized.keystones)&&(b.mastery??0)===(normalized.mastery??0)&&(!b.mastery||b.mastery<(1<<(signatures[Number(id)]?.length??0)))&&(!b.style||b.style===normalized.style&&!!((s.styles??0)&(1<<(b.style-1))))&&(!b.supply||b.supply===normalized.supply&&!!((s.supplies??0)&(1<<(b.supply-1))))&&(b.street===undefined||bounded(b.street,7)&&(b.street&~(s.streetOwned??0))===0)&&(['r','spells','gear'] as const).every(k=>JSON.stringify(b[k])===JSON.stringify(normalized[k]))&&
   normalized.gear.every((v,i)=>!v||ownsGear(s,gearIndex(i,v)));
 }))&&
 (s.best===undefined||bounded(s.best,100000))&&(s.worldDay===undefined||bounded(s.worldDay,100000))&&
 (s.relics===undefined||Array.isArray(s.relics)&&s.relics.every(i=>bounded(i,5)))&&
 bounded(s.job,6)&&bounded(s.boost,s.done.length)&&bounded(s.coins,1e9)&&bounded(s.wins,1e9)&&
 Array.isArray(s.claims)&&s.claims.every(i=>typeof i==='string');
}
export async function POST(req:Request){
 if(req.headers.get('origin')!==new URL(req.url).protocol+'//'+req.headers.get('host'))return new Response(null,{status:403});
 const user=await currentUser();
 if(!user)return new Response(null,{status:401});
 const raw=await req.text();
 if(raw.length>16000)return new Response(null,{status:413});
 const body=await Promise.resolve().then(()=>JSON.parse(raw)).catch(()=>null);
 if(!body||user.id!==body.owner||!bounded(body.rev,1e9)||!valid(body.data))return new Response(null,{status:400});
 const db=sql(),data=JSON.stringify(body.data);
 const [row]=body.rev===0?
  await db`INSERT INTO tekme_adventure(owner,data) VALUES(${user.id},${data}::jsonb) ON CONFLICT DO NOTHING RETURNING rev`:
  await db`UPDATE tekme_adventure SET data=${data}::jsonb,rev=rev+1 WHERE owner=${user.id} AND rev=${body.rev} RETURNING rev`;
 return row?Response.json(row):new Response(null,{status:409});
}
