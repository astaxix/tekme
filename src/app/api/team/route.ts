import {appearance} from '@/lib/street';
import {arenaPool} from '@/lib/decks';
import {ballot,winnerOf,isArena} from '@/lib/arenas';
import {randomBytes} from 'node:crypto';
import {sql,hash,initDB,currentUser} from '@/lib/db';
import {FIGHTERS} from '@/lib/fighters';
import {finish,pairing,scheduledPair,TEAM_GOAL,type Series} from '@/lib/team';
import {validAccountId} from '@/lib/social-types';
type Private=Series & {keys:string[];rooms:string[];tickets:string[];accounts:(string|null)[];invites:Record<string,number>};
const secret=()=>randomBytes(32).toString('hex');
const code=()=>Array.from(randomBytes(8),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');
const fail=(error:string,status=400)=>Response.json({error},{status});

export async function POST(req:Request){
 if(req.headers.get('origin')!==new URL(req.url).origin)return fail('Ungültiger Ursprung',403);
 try{
 const raw=await req.text();if(raw.length>640)return fail('Anfrage zu groß');
 const b=JSON.parse(raw),op=b.op,creating=op==='create',joining=op==='join';
 const id=creating?code():String(b.code),token=creating||joining||op==='decline'?secret():String(b.token);
 if(!/^[A-Z2-9]{8}$/.test(id)||!/^[a-f0-9]{64}$/.test(token))return fail('Code prüfen');
 await initDB();const db=sql();
 const user=creating||joining||op==='invite'||op==='decline'?await currentUser():null;
 if(op==='invite'||op==='decline'||b.direct){
  if(!user)return fail('Bitte anmelden.',401);
 }
 if(creating||joining||op==='invite'){
 const key=hash('team'+req.headers.get('x-forwarded-for')+Math.floor(Date.now()/60000));
 const [limit]=await db`INSERT INTO tekme_limits VALUES(${key},1,now()+interval '2 minutes') ON CONFLICT(id) DO UPDATE SET attempts=tekme_limits.attempts+1 RETURNING attempts`;
 if(limit.attempts>32)return fail('Bitte kurz warten',429);
 }
 for(let retry=0;retry<6;retry++){
 const s:Private=creating?{simultaneous:b.simultaneous===true,accounts:[null,null,null,null],invites:{},players:[null,null,null,null],keys:['','','',''],rooms:[],tickets:[],version:0,round:0,rounds:[10,20,30].includes(b.rounds)?b.rounds:TEAM_GOAL,power:0,interval:b.interval===1?1:b.interval===10?10:5,score:[0,0],phase:'lobby'}:(await db`SELECT data FROM tekme_teams WHERE code=${id} AND expires>now()`)[0]?.data;
 if(!s)return fail('Teamraum geschlossen oder Code falsch',404);
 s.accounts??=[null,null,null,null];
 s.invites??={};
 const old=s.version,before=s.round;
 const voting=s.phase==='vote';
 let save=op!=='poll';
 let slot=s.keys.indexOf(hash(token));
 async function outfit(fighter:number){
  const owner=s.accounts[slot];
  const row=owner?(await db`SELECT data FROM tekme_adventure WHERE owner=${owner}`)[0]:null;
  const owned=owner?(row?.data?.streetOwned??0):Number(b.owned)&7;
  const look=owner?appearance(row?.data,fighter):Number(b.look)&8388607;
  return {owned,look:(look&~7)|(look&owned&7)};
 }
 const valid=(n:number)=>Number.isInteger(n)&&!!FIGHTERS[n];
 if(op==='decline'){
 if(!s.invites[user!.id])return Response.json({});
 delete s.invites[user!.id];s.version++;
 if(!(await db`UPDATE tekme_teams SET data=${JSON.stringify(s)}::jsonb WHERE code=${id} AND (data->>'version')::int=${old} RETURNING code`).length)continue;
 return Response.json({});
 }
 if(creating||joining){
 if(b.direct&&!(s.invites[user!.id]>Date.now()))return fail('Einladung abgelaufen oder zurückgezogen.');
 if(user&&s.accounts.includes(user.id))return fail('Du bist schon in diesem Teamraum.');
 slot=s.players.indexOf(null);
 if(slot<0||s.phase!=='lobby')return fail('Lobby voll oder bereits gestartet');
 if(!valid(b.fighter))return fail('Fighter fehlt');
 s.accounts[slot]=user?.id??null;
 if(user)delete s.invites[user.id];
 s.keys[slot]=hash(token);s.players[slot]={...await outfit(b.fighter),fighter:b.fighter,name:String(b.direct?user!.username:b.name||'').trim().slice(0,16)||'Spieler '+(slot+1),ready:false};
 }else if(slot<0)return fail('Platz nicht verfügbar',403);
 else if(op==='leave'){
 if(!slot||s.phase==='fight'||voting)await db`DELETE FROM tekme_teams WHERE code=${id}`;
 else {s.accounts[slot]=null;s.players[slot]=null;s.keys[slot]='';s.version++;if(!(await db`UPDATE tekme_teams SET data=${JSON.stringify(s)}::jsonb WHERE code=${id} AND (data->>'version')::int=${old} RETURNING code`).length)continue;}
 return Response.json({});
 }else if(voting&&s.poll){
 const poll=s.poll;
 if(Date.now()<poll.until){
  if(op==='vote'&&poll.until===b.until&&!poll.votes[slot]&&isArena(b.arena)&&arenaPool(s.simultaneous).includes(b.arena)&&Date.now()<poll.until){poll.votes[slot]=b.arena;if(valid(b.fighter)&&s.players[slot]!.fighter!==b.fighter)Object.assign(s.players[slot]!,await outfit(b.fighter),{fighter:b.fighter});}
  else if(op!=='poll')return fail('Abstimmung bereits geändert.');
 }
 if(Date.now()>=poll.until||poll.votes.every(Boolean)){
  s.arena=winnerOf(poll,arenaPool(s.simultaneous));
  delete s.poll;
  s.phase='fight';
  save=true;
 }
 }else if(op==='poll'){}
 else if(op==='result'&&slot===pairing(s)[0]&&s.phase==='fight'&&b.room===s.rooms[0]){
 finish(s,slot,b.winner);
 }else if(!slot&&op==='reset'&&s.phase!=='lobby'){
 Object.assign(s,{phase:'lobby',round:0,activePair:undefined,score:[0,0],rooms:[],tickets:[]});
 s.players.forEach(p=>{if(p)p.ready=false;});
 }else if(s.phase==='lobby'){
 if(op==='invite'&&!slot){
 if(s.accounts[0]!==user!.id)return fail('Nur der Gastgeber kann einladen.',401);
 const ids:unknown[]=b.ids;
 if(!Array.isArray(ids)||!ids.every(validAccountId)||new Set(ids).size!==ids.length||
    ids.length>s.players.filter(p=>!p).length||ids.some(i=>s.accounts.includes(i)))return fail('Prüfe die freien Plätze.');
 if(ids.length){
 const friends=await db`SELECT 1 FROM tekme_friendships WHERE accepted AND
 ((user_a=${user!.id} AND user_b=ANY(${ids}::text[])) OR (user_b=${user!.id} AND user_a=ANY(${ids}::text[])))`;
 if(friends.length!==ids.length)return fail('Du kannst nur bestätigte Freunde einladen.');
 }
 s.invites=Object.fromEntries(ids.map(i=>[i,Date.now()+300000]));
 }
 else if(op==='street'&&Number.isInteger(b.street)&&b.street>=0&&b.street<=7){
  const player=s.players[slot]!;
  if(b.street&~(player.owned??0))return fail('Erst beim World-Händler kaufen.');
  player.look=((player.look??0)&~7)|b.street;
 }
 else if(op==='ready')s.players[slot]!.ready=b.ready===true;
 else if(op==='pick'&&valid(b.fighter)){Object.assign(s.players[slot]!,await outfit(b.fighter),{fighter:b.fighter,ready:false});}
 else if(!slot&&op==='settings'&&[0,50,100].includes(b.power)){
 if([10,20,30].includes(b.rounds))s.rounds=b.rounds;
 if(b.interval===1||b.interval===5||b.interval===10)s.interval=b.interval; s.power=b.power;s.players.forEach(p=>{if(p)p.ready=false;});
 }else if(!slot&&op==='swap'&&[2,3].includes(b.other)){
 for(const list of [s.keys,s.players,s.accounts]) [list[1],list[b.other]]=[list[b.other],list[1]];
 s.players.forEach(p=>{if(p)p.ready=false;});
 }else if(!slot&&op==='start'&&s.players.every(p=>p?.ready)){s.round=1;s.phase='fight';}
 else return fail('Alle vier müssen bereit sein.');
 }else return fail('Runde bereits gewechselt');
 if(!voting&&s.phase==='lobby'&&s.players.every(p=>p?.ready)){s.round=1;s.phase='fight';}
 if(!voting&&s.phase==='fight'&&s.round>before&&before%(s.interval??5)===0){
  s.phase='vote';s.poll=ballot(4);s.rooms=[];s.tickets=[];
 }
 if(save){
 if(!s.players.includes(null))s.invites={};
 s.version++;
 if(creating){
 await db`DELETE FROM tekme_teams WHERE expires<now()`;
 await db`INSERT INTO tekme_teams(code,data) VALUES(${id},${JSON.stringify(s)}::jsonb)`;
 }else if(s.phase==='fight'&&(voting||s.round>before)){
 if(s.simultaneous){
  s.activePair=[0,2];s.rooms=[code()];s.tickets=[];
  if(!(await db`UPDATE tekme_teams SET data=${JSON.stringify(s)}::jsonb WHERE code=${id} AND (data->>'version')::int=${old} RETURNING code`).length)continue;
 }else{
 s.activePair=scheduledPair(s.round);
 const [left,right]=s.activePair,watch=secret();
 s.rooms=[code()];s.tickets=s.keys.map((_,i)=>i===left||i===right?secret():watch);
 const rows=await db`WITH changed AS (UPDATE tekme_teams SET data=${JSON.stringify(s)}::jsonb WHERE code=${id} AND (data->>'version')::int=${old} RETURNING code)
 INSERT INTO tekme_rooms(code,host_hash,guest_hash,watch_hash,expires_at)
 SELECT ${s.rooms[0]},${hash(s.tickets[left])},${hash(s.tickets[right])},${hash(watch)},now()+interval '6 hours' FROM changed RETURNING code`;
 if(!rows.length)continue;
 }
 }else if(!(await db`UPDATE tekme_teams SET data=${JSON.stringify(s)}::jsonb WHERE code=${id} AND (data->>'version')::int=${old} RETURNING code`).length)continue;
 }
 const {keys,rooms,tickets,accounts,invites,...visible}=s;
 const roster=slot===0?{accounts,invites}:{};
 return Response.json({...visible,...roster,code:id,slot,room:rooms[0],ticket:tickets[slot],token:creating||joining?token:undefined});
 }
 return fail('Bitte erneut versuchen',409);
 }catch(e){console.error('Teamraum',e instanceof Error?e.message.slice(0,100):'Fehler');return fail('Teamdienst nicht erreichbar',503);}
}
