import {NextRequest,NextResponse} from 'next/server';
import {randomBytes,randomUUID} from 'node:crypto';
import {configured,currentUser,hash,initDB,sql} from '@/lib/db';
import {validAccountId} from '@/lib/social-types';
export const dynamic='force-dynamic';
const json=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(req:NextRequest){
 if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Ungültige Anfrage.'},403);
 if(!configured())return json({error:'Der Online-Dienst wird gerade eingerichtet. Training funktioniert bereits.'},503);
 try{
  const text=await req.text();if(text.length>512)return json({error:'Anfrage zu groß.'},413);
  let body;try{body=JSON.parse(text);}catch{return json({error:'Ungültige Anfrage.'},400);}
  if(!body||typeof body!=='object'||Array.isArray(body))return json({error:'Ungültige Anfrage.'},400);
  await initDB();
  const ip=req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-forwarded-for')||'unknown';
  const id=hash(`room:${ip}:${Math.floor(Date.now()/60000)}`);
  const limits=await sql()`INSERT INTO tekme_limits(id,attempts,expires_at) VALUES(${id},1,now()+interval '2 minutes') ON CONFLICT(id) DO UPDATE SET attempts=tekme_limits.attempts+1 RETURNING attempts`;
  if(limits[0].attempts>20)return json({error:'Zu viele Räume. Bitte warte eine Minute.'},429);
  const user=await currentUser();
  const token=randomBytes(32).toString('hex');
  if(body.inviteId!==undefined){
   if(!user)return json({error:'Bitte anmelden.'},401);
   if(!validAccountId(body.inviteId))return json({error:'Ungültige Einladung.'},400);
   const rooms=await sql()`WITH invitation AS MATERIALIZED (
       SELECT id,room_code,sender_id FROM tekme_duel_invites
       WHERE id=${body.inviteId}::uuid AND recipient_id=${user.id} AND status='pending' AND expires_at>now() FOR UPDATE
      ), claimed AS (
       UPDATE tekme_rooms r SET guest_hash=${hash(token)},guest_user_id=${user.id}
       FROM invitation i WHERE r.code=i.room_code AND r.host_user_id=i.sender_id AND r.invited_user_id=${user.id}
        AND r.guest_hash IS NULL AND r.expires_at>now() AND r.status='lobby'
       RETURNING r.code,i.id
      ) UPDATE tekme_duel_invites d SET status='accepted' FROM claimed c WHERE d.id=c.id RETURNING c.code`;
   if(!rooms.length)return json({error:'Diese Einladung ist abgelaufen oder nicht mehr offen.'},409);
   return json({code:rooms[0].code,token,host:false});
  }
  if(body.code){
   const code=String(body.code).toUpperCase();if(!/^[A-Z2-9]{8}$/.test(code))return json({error:'Ungültiger Raumcode.'},400);
   const rooms=await sql()`UPDATE tekme_rooms SET guest_hash=${hash(token)},guest_user_id=${user?.id??null} WHERE code=${code} AND guest_hash IS NULL AND invited_user_id IS NULL AND expires_at>now() AND status='lobby' RETURNING code`;
   if(!rooms.length)return json({error:'Raum nicht gefunden, bereits belegt oder geschlossen.'},409);
   return json({code,token,host:false});
  }
  const code=Array.from(randomBytes(8),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('');
  if(body.inviteTo!==undefined){
   if(!user)return json({error:'Bitte anmelden.'},401);
   if(!validAccountId(body.inviteTo)||body.inviteTo===user.id)return json({error:'Ungültiger Freund.'},400);
   const friend=body.inviteTo,db=sql(),inviteId=randomUUID();
   const rateId=hash(`duel:${user.id}:${Math.floor(Date.now()/60000)}`);
   const rate=await db`INSERT INTO tekme_limits(id,attempts,expires_at) VALUES(${rateId},1,now()+interval '2 minutes')
                       ON CONFLICT(id) DO UPDATE SET attempts=tekme_limits.attempts+1 RETURNING attempts`;
   if(rate[0]?.attempts>5)return json({error:'Zu viele Einladungen. Warte bitte kurz.'},429);
   const invitation=await db`WITH room AS (
       INSERT INTO tekme_rooms(code,host_hash,host_user_id,invited_user_id)
       SELECT ${code},${hash(token)},${user.id},${friend}
       WHERE EXISTS(SELECT 1 FROM tekme_friendships WHERE user_a=LEAST(${user.id}::text,${friend}::text)
          AND user_b=GREATEST(${user.id}::text,${friend}::text) AND accepted)
       RETURNING code
      ) INSERT INTO tekme_duel_invites(id,room_code,sender_id,recipient_id)
      SELECT ${inviteId}::uuid,code,${user.id},${friend} FROM room RETURNING id`;
   if(!invitation.length)return json({error:'Du kannst nur bestätigte Freunde einladen.'},403);
   return json({code,token,host:true});
  }
  await sql()`INSERT INTO tekme_rooms(code,host_hash,host_user_id) VALUES(${code},${hash(token)},${user?.id??null})`;
  if(Math.random()<.1)await sql()`DELETE FROM tekme_rooms WHERE expires_at<now()`;
  return json({code,token,host:true});
 }catch(error){console.error('TekMe rooms:',error instanceof Error?error.name:'unknown');return json({error:'Der Online-Dienst ist vorübergehend nicht erreichbar.'},500);}
}
