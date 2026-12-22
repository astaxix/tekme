import {NextRequest,NextResponse} from 'next/server';
import {configured,currentUser,hash,sql} from '@/lib/db';
import {formatFriendCode,parseFriendLookup,validAccountId} from '@/lib/social-types';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const json=(value:unknown,status=200)=>NextResponse.json(value,{status,headers:{'Cache-Control':'private, no-store'}});

export async function GET(){
 try{
  const user=await currentUser();
  if(!user)return json({error:'Bitte anmelden.'},401);
  const db=sql();
  const [,friends,duels,sent,teams]=await db.transaction([
   db`UPDATE tekme_users SET last_seen_at=now() WHERE id=${user.id}
       AND (last_seen_at IS NULL OR last_seen_at<now()-interval '10 seconds')`,
   db`SELECT u.id,u.username,f.accepted,
       CASE WHEN f.accepted THEN u.last_seen_at END AS "lastSeen",
       (f.accepted AND COALESCE(u.last_seen_at>now()-interval '25 seconds',false)) AS online,
       (f.requested_by = ${user.id}) outgoing FROM tekme_friendships f
       JOIN tekme_users u ON u.id=CASE WHEN f.user_a=${user.id} THEN f.user_b ELSE f.user_a END
       WHERE f.user_a=${user.id} OR f.user_b=${user.id}
       ORDER BY f.accepted DESC,online DESC,u.username LIMIT 100`,
   db`SELECT i.id,u.username,i.expires_at AS "expiresAt" FROM tekme_duel_invites i
       JOIN tekme_users u ON u.id=i.sender_id JOIN tekme_rooms r ON i.room_code=r.code
       WHERE i.recipient_id=${user.id} AND i.status='pending' AND i.expires_at>now() AND r.status='lobby'
         AND r.guest_hash IS NULL AND r.expires_at>now()
       ORDER BY i.created_at LIMIT 10`,
   db`SELECT i.room_code AS "roomCode",u.username,CASE WHEN i.status='pending' AND i.expires_at<=now() THEN 'expired' ELSE i.status END status
       FROM tekme_duel_invites i JOIN tekme_users u ON u.id=i.recipient_id
       WHERE i.sender_id=${user.id} AND i.created_at>now()-interval '1 hour' ORDER BY i.created_at DESC LIMIT 10`,
   db`SELECT t.code,u.username FROM tekme_teams t
       JOIN tekme_users u ON u.id=t.data->'accounts'->>0
       WHERE t.expires>now() AND t.data->>'phase'='lobby'
       AND (t.data->'invites'->>${user.id}::text)::bigint>extract(epoch from now())*1000
       ORDER BY t.expires LIMIT 10`,
  ]);
  return json({friendCode:formatFriendCode(user.id),friends,duels,sent,teams});
 }catch(error){console.error('TekMe social read:',error instanceof Error?error.name:'unknown');return json({error:'Freunde sind gerade nicht erreichbar.'},503);}
}

export async function POST(req:NextRequest){
 if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Ungültige Anfrage.'},403);
 if(!configured())return json({error:'Der Freundedienst ist noch nicht verfügbar.'},503);
 if(Number(req.headers.get('content-length')||0)>1024)return json({error:'Anfrage zu groß.'},413);
 try{
  const user=await currentUser();
  if(!user)return json({error:'Bitte anmelden.'},401);
  const text=await req.text();
  if(text.length>1024)return json({error:'Anfrage zu groß.'},413);
  let body:unknown;
  try{body=JSON.parse(text);}catch{return json({error:'Ungültige Anfrage.'},400);}
  if(!body||typeof body!=='object'||Array.isArray(body))return json({error:'Ungültige Anfrage.'},400);
  const {action,lookup,id}=body as Record<string,unknown>;
  const db=sql();
  const rateId=hash(`social:${user.id}:${Math.floor(Date.now()/60000)}`);
  const rate=await db`INSERT INTO tekme_limits(id,attempts,expires_at) VALUES(${rateId},1,now()+interval '2 minutes')
                       ON CONFLICT(id) DO UPDATE SET attempts=tekme_limits.attempts+1 RETURNING attempts`;
  if(rate[0]?.attempts>14)return json({error:'Zu viele Aktionen. Warte bitte kurz.'},429);
  if(action==='friend-request'){
   const query=parseFriendLookup(lookup);
   if(!query)return json({error:'Gib einen exakten Spielnamen oder den Freundescode ein.'},400);
   const people=query.username?await db`SELECT id FROM tekme_users WHERE username=${query.username} LIMIT 2`:
     await db`SELECT id FROM tekme_users WHERE left(replace(id,'-',''),16)=${query.code} LIMIT 2`;
   if(people.length!==1||people[0].id===user.id)return json({error:'Kein anderer Account mit diesen Daten gefunden.'},404);
   const friendId=people[0].id;
   // Opposing requests are mutual consent; repeated requests cannot flip the initiator.
   const rows=await db`INSERT INTO tekme_friendships(user_a,user_b,requested_by)
         VALUES(LEAST(${user.id}::text,${friendId}::text),GREATEST(${user.id}::text,${friendId}::text),${user.id})
         ON CONFLICT(user_a,user_b) DO UPDATE SET accepted = tekme_friendships.accepted OR tekme_friendships.requested_by <> EXCLUDED.requested_by
         RETURNING accepted`;
   return json({ok:true,message:rows[0].accepted?'Ihr seid jetzt Freunde.':'Freundschaftsanfrage gesendet.'});
  }
  if(!validAccountId(id))return json({error:'Ungültige Auswahl.'},400);
  if(action==='friend-accept'||action==='friend-decline'){
   const rows=action==='friend-accept'?await db`UPDATE tekme_friendships SET accepted=true
     WHERE user_a=LEAST(${user.id}::text,${id}::text) AND user_b=GREATEST(${user.id}::text,${id}::text) AND requested_by=${id} AND NOT accepted RETURNING user_a`:
     await db`DELETE FROM tekme_friendships WHERE user_a=LEAST(${user.id}::text,${id}::text)
       AND user_b=GREATEST(${user.id}::text,${id}::text) AND requested_by=${id} AND NOT accepted RETURNING user_a`;
   return rows.length?json({ok:true}):json({error:'Diese Anfrage ist nicht mehr offen.'},409);
  }
  if(action==='duel-decline'){
   const rows=await db`UPDATE tekme_duel_invites SET status='declined'
      WHERE id=${id}::uuid AND recipient_id=${user.id} AND status='pending' AND expires_at>now() RETURNING id`;
   return rows.length?json({ok:true}):json({error:'Diese Einladung ist nicht mehr offen.'},409);
  }
  return json({error:'Ungültige Aktion.'},400);
 }catch(error){console.error('TekMe social write:',error instanceof Error?error.name:'unknown');return json({error:'Freunde sind gerade nicht erreichbar.'},503);}
}
