import {randomBytes} from 'node:crypto';
import {configured,hash,initDB,sql} from '@/lib/db';
import {update,type Party} from '@/lib/expedition';

const fail=(error:string,status=400)=>Response.json({error},{status});
const local=new Map<string,Party>();
export async function POST(req:Request){
 if(req.headers.get('origin')!==new URL(req.url).protocol+'//'+req.headers.get('host'))return fail('Ungültiger Ursprung',403);
 const raw=await req.text();
 if(raw.length>1500)return fail('Ungültige Eingabe');
 const cmd=JSON.parse(raw) as Record<string,unknown>;
 const create=cmd.op==='create',enter=create||cmd.op==='join';
 const code=create?randomBytes(4).toString('hex').toUpperCase():String(cmd.code);
 const token=enter?randomBytes(24).toString('hex'):String(cmd.token);
 if(!/^[A-F0-9]{8}$/.test(code)||!/^\w{48}$/.test(token))return fail('Code prüfen');
 const id=hash(token).slice(0,20);
 const send=(room:Party)=>Response.json({room,code,id,token:enter?token:undefined});
 const change=(room:Party)=>{
  try{update(room,id,create?{...cmd,op:'join'}:cmd,Date.now(),randomBytes(10).toString('hex'));}
  catch(e){return fail((e as Error).message,409)}
 };
 if(!configured()&&process.env.NODE_ENV==='development'){
  const room:Party=create?{members:[]}:local.get(code)!;
  if(!room)return fail('Gruppe nicht gefunden',404);
  const error=change(room);if(error)return error;
  if(room.members.length)local.set(code,room);else local.delete(code);
  return send(room);
 }
 try{
  await initDB();const db=sql();
  if(create){
   const key=hash('story'+req.headers.get('x-forwarded-for')+Math.floor(Date.now()/60000));
   const [rate]=await db`INSERT INTO tekme_limits VALUES(${key},1,now()+interval '2 minutes') ON CONFLICT(id) DO UPDATE SET attempts=tekme_limits.attempts+1 RETURNING attempts`;
   if(rate.attempts>15)return fail('Bitte kurz warten',429);
   const room:Party={members:[]};
   const error=change(room);if(error)return error;
   await db.transaction([db`DELETE FROM tekme_expeditions WHERE expires<now()`,
    db`INSERT INTO tekme_expeditions(code,data,expires) VALUES(${code},${JSON.stringify(room)}::jsonb,now()+interval '3 minutes')`]);
   return send(room);
  }
  for(let retry=0;retry<8;retry++){
   const [row]=await db`SELECT rev,data FROM tekme_expeditions WHERE code=${code} AND expires>now()`;
   if(!row)return fail('Gruppe nicht gefunden',404);
   const room:Party=row.data;
   const error=change(room);if(error)return error;
   const saved=room.members.length?
    await db`UPDATE tekme_expeditions SET data=${JSON.stringify(room)}::jsonb,rev=rev+1,expires=now()+interval '3 minutes' WHERE code=${code} AND rev=${row.rev} RETURNING rev`:
    await db`DELETE FROM tekme_expeditions WHERE code=${code} AND rev=${row.rev} RETURNING rev`;
   if(saved.length)return send(room);
  }
  return fail('Erneut synchronisieren',503);
 }catch{return fail('Gruppenserver nicht erreichbar',503)}
}
