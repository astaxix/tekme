import {randomBytes} from 'node:crypto';
import {sql,hash,initDB,currentUser} from '@/lib/db';
import {FIGHTERS} from '@/lib/fighters';
import {finish,pairing,type Series} from '@/lib/team';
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
 const s:Private=creating?{accounts:[null,null,null,null],invites:{},players:[null,null,null,null],keys:['','','',''],rooms:[],tickets:[],version:0,round:0,rounds:10,power:0,rotate:true,results:[null,null],score:[0,0],phase:'lobby'}:(await db`SELECT data FROM tekme_teams WHERE code=${id} AND expires>now()`)[0]?.data;
 if(!s)return fail('Teamraum geschlossen oder Code falsch',404);
 s.accounts??=[null,null,null,null];
 s.invites??={};
 const old=s.version,before=s.round;
 let slot=s.keys.indexOf(hash(token));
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
 s.keys[slot]=hash(token);s.players[slot]={fighter:b.fighter,name:String(b.direct?user!.username:b.name||'').trim().slice(0,16)||'Spieler '+(slot+1),ready:false};
 }else if(slot<0)return fail('Platz nicht verfügbar',403);
 else if(op==='leave'){
 if(!slot||s.phase==='fight')await db`DELETE FROM tekme_teams WHERE code=${id}`;
 else {s.accounts[slot]=null;s.players[slot]=null;s.keys[slot]='';s.version++;if(!(await db`UPDATE tekme_teams SET data=${JSON.stringify(s)}::jsonb WHERE code=${id} AND (data->>'version')::int=${old} RETURNING code`).length)continue;}
 return Response.json({});
 }else if(op==='poll'){}
 else if(op==='result'&&slot<2&&s.phase==='fight'&&b.room===s.rooms[slot]){
 finish(s,slot,b.winner);
 }else if(!slot&&op==='reset'&&s.phase!=='lobby'){
 Object.assign(s,{phase:'lobby',round:0,score:[0,0],results:[null,null],rooms:[],tickets:[]});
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
 else if(op==='ready')s.players[slot]!.ready=b.ready===true;
 else if(op==='pick'&&valid(b.fighter)){s.players[slot]!.fighter=b.fighter;s.players[slot]!.ready=false;}
 else if(!slot&&op==='settings'&&Number.isInteger(b.rounds)&&b.rounds>=1&&b.rounds<=20&&[0,50,100].includes(b.power)){
 s.rounds=b.rounds;s.rotate=!!b.rotate;s.power=b.power;s.players.forEach(p=>{if(p)p.ready=false;});
 }else if(!slot&&op==='swap'&&[2,3].includes(b.other)){
 for(const list of [s.keys,s.players,s.accounts]) [list[1],list[b.other]]=[list[b.other],list[1]];
 s.players.forEach(p=>{if(p)p.ready=false;});
 }else if(!slot&&op==='start'&&s.players.every(p=>p?.ready)){s.round=1;s.phase='fight';}
 else return fail('Alle vier müssen bereit sein.');
 }else return fail('Runde bereits gewechselt');
 if(op!=='poll'){
 if(!s.players.includes(null))s.invites={};
 s.version++;
 if(creating){
 await db`DELETE FROM tekme_teams WHERE expires<now()`;
 await db`INSERT INTO tekme_teams(code,data) VALUES(${id},${JSON.stringify(s)}::jsonb)`;
 }else if(s.round>before){
 s.rooms=[code(),code()];s.tickets=s.keys.map(secret);
 const rows=await db`WITH changed AS (UPDATE tekme_teams SET data=${JSON.stringify(s)}::jsonb WHERE code=${id} AND (data->>'version')::int=${old} RETURNING code)
 INSERT INTO tekme_rooms(code,host_hash,guest_hash,expires_at)
 SELECT v.*,now()+interval '6 hours' FROM changed CROSS JOIN (VALUES
 (${s.rooms[0]},${hash(s.tickets[0])},${hash(s.tickets[pairing(s,0)[1]])}),
 (${s.rooms[1]},${hash(s.tickets[1])},${hash(s.tickets[pairing(s,1)[1]])})) v RETURNING code`;
 if(!rows.length)continue;
 }else if(!(await db`UPDATE tekme_teams SET data=${JSON.stringify(s)}::jsonb WHERE code=${id} AND (data->>'version')::int=${old} RETURNING code`).length)continue;
 }
 const {keys,rooms,tickets,accounts,invites,...visible}=s;
 const roster=slot===0?{accounts,invites}:{};
 return Response.json({...visible,...roster,code:id,slot,room:rooms[pairing(s,slot)[0]],ticket:tickets[slot],token:creating||joining?token:undefined});
 }
 return fail('Bitte erneut versuchen',409);
 }catch(e){console.error('Teamraum',e instanceof Error?e.message.slice(0,100):'Fehler');return fail('Teamdienst nicht erreichbar',503);}
}
