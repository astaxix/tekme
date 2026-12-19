import {NextRequest,NextResponse} from 'next/server';
import {randomBytes} from 'node:crypto';
import {configured,currentUser,hash,initDB,sql} from '@/lib/db';
export const dynamic='force-dynamic';
const json=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(req:NextRequest){
 if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Ungültige Anfrage.'},403);
 if(!configured())return json({error:'Der Online-Dienst wird gerade eingerichtet. Training funktioniert bereits.'},503);
 try{
  const text=await req.text();if(text.length>512)return json({error:'Anfrage zu groß.'},413);
  const body=JSON.parse(text);await initDB();
  const ip=req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-forwarded-for')||'unknown';
  const id=hash(`room:${ip}:${Math.floor(Date.now()/60000)}`);
  const limits=await sql()`INSERT INTO tekme_limits(id,attempts,expires_at) VALUES(${id},1,now()+interval '2 minutes') ON CONFLICT(id) DO UPDATE SET attempts=tekme_limits.attempts+1 RETURNING attempts`;
  if(limits[0].attempts>20)return json({error:'Zu viele Räume. Bitte warte eine Minute.'},429);
  const user=await currentUser();
  const token=randomBytes(32).toString('hex');
  if(body.code){
   const code=String(body.code).toUpperCase();if(!/^[A-Z2-9]{8}$/.test(code))return json({error:'Ungültiger Raumcode.'},400);
   const rooms=await sql()`UPDATE tekme_rooms SET guest_hash=${hash(token)},guest_user_id=${user?.id??null} WHERE code=${code} AND guest_hash IS NULL AND expires_at>now() AND status='lobby' RETURNING code`;
   if(!rooms.length)return json({error:'Raum nicht gefunden, bereits belegt oder geschlossen.'},409);
   return json({code,token,host:false});
  }
  const code=Array.from(randomBytes(8),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('');
  await sql()`INSERT INTO tekme_rooms(code,host_hash,host_user_id) VALUES(${code},${hash(token)},${user?.id??null})`;
  if(Math.random()<.1)await sql()`DELETE FROM tekme_rooms WHERE expires_at<now()`;
  return json({code,token,host:true});
 }catch(error){console.error('TekMe rooms:',error instanceof Error?error.name:'unknown');return json({error:'Der Online-Dienst ist vorübergehend nicht erreichbar.'},500);}
}
