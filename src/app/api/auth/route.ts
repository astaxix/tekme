import {FIGHTERS} from '@/lib/fighters';
import {NextRequest,NextResponse} from 'next/server';
import {cookies} from 'next/headers';
import {randomUUID} from 'node:crypto';
import {configured,currentUser,hash,initDB,passwordHash,sessionFor,sql,verifyPassword} from '@/lib/db';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const json=(value:unknown,status=200)=>NextResponse.json(value,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(){try{return json({user:await currentUser(),configured:configured()});}catch{return json({user:null,configured:false,error:'Kontodienst vorübergehend nicht erreichbar.'},503);}}
export async function POST(req:NextRequest){
 if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Ungültige Anfrage.'},403);
 if(Number(req.headers.get('content-length')||0)>4096)return json({error:'Anfrage zu groß.'},413);
 try{
  const text=await req.text();if(text.length>4096)return json({error:'Anfrage zu groß.'},413);
  const body=JSON.parse(text);
  if(body.action==='logout'){
   const jar=await cookies(),token=jar.get('tekme_session')?.value;
   if(token&&configured()){await initDB();await sql()`DELETE FROM tekme_sessions WHERE token_hash=${hash(token)}`;}
   jar.delete('tekme_session');return json({ok:true});
  }
  if(!configured())return json({error:'Konten werden verfügbar, sobald die TekMe-Datenbank verbunden ist. Spielen als Gast funktioniert bereits.'},503);
  await initDB();
  const ip=req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-forwarded-for')||'unknown';
  const bucket=Math.floor(Date.now()/60000),rateId=hash(`tekme:${ip}:${bucket}`);
  const limits=await sql()`INSERT INTO tekme_limits(id,attempts,expires_at) VALUES(${rateId},1,now()+interval '2 minutes') ON CONFLICT(id) DO UPDATE SET attempts=tekme_limits.attempts+1 RETURNING attempts`;
  if(limits[0].attempts>12)return json({error:'Zu viele Versuche. Bitte warte eine Minute.'},429);
  if(Math.random()<.05){await sql()`DELETE FROM tekme_limits WHERE expires_at<now()`;await sql()`DELETE FROM tekme_sessions WHERE expires_at<now()`;}
  if(body.action==='delete'){
   const user=await currentUser();if(!user)return json({error:'Bitte anmelden.'},401);
   const rows=await sql()`SELECT password_hash FROM tekme_users WHERE id=${user.id}`;
   if(typeof body.password!=='string'||body.password.length>128||!await verifyPassword(body.password,rows[0].password_hash))return json({error:'Passwort stimmt nicht.'},401);
   await sql()`DELETE FROM tekme_users WHERE id=${user.id}`;(await cookies()).delete('tekme_session');return json({ok:true});
  }
  if(body.action==='fighter'){
   const user=await currentUser();if(!user)return json({error:'Bitte anmelden.'},401);
   const fighter=Number(body.fighter);if(!Number.isInteger(fighter)||fighter<0||fighter>=FIGHTERS.length)return json({error:'Ungültiger Fighter.'},400);
   await sql()`UPDATE tekme_users SET fighter=${fighter} WHERE id=${user.id}`;return json({ok:true});
  }
  const username=String(body.username||'').trim().toLowerCase(),password=body.password;
  if(!/^[a-z0-9_]{3,20}$/.test(username))return json({error:'Spielername: 3–20 Zeichen, nur Buchstaben, Zahlen und Unterstrich.'},400);
  if(typeof password!=='string'||password.length<10||password.length>128)return json({error:'Passwort: 10–128 Zeichen.'},400);
  if(body.action==='register'){
   const encoded=await passwordHash(password),id=randomUUID();
   const rows=await sql()`INSERT INTO tekme_users(id,username,password_hash) VALUES(${id},${username},${encoded}) ON CONFLICT(username) DO NOTHING RETURNING id,username,fighter,xp,coins`;
   if(!rows.length)return json({error:'Dieser Spielername ist bereits vergeben.'},409);
   await sessionFor(id);return json({user:rows[0]});
  }
  if(body.action!=='login')return json({error:'Ungültige Aktion.'},400);
  const rows=await sql()`SELECT id,username,password_hash,fighter,xp,coins FROM tekme_users WHERE username=${username}`;
  const encoded=rows[0]?.password_hash||'00000000000000000000000000000000:'+('00'.repeat(64));
  if(!await verifyPassword(password,encoded)||!rows[0])return json({error:'Spielername oder Passwort stimmt nicht.'},401);
  await sessionFor(rows[0].id);return json({user:{id:rows[0].id,username:rows[0].username,fighter:rows[0].fighter,xp:rows[0].xp,coins:rows[0].coins}});
 }catch(error){console.error('TekMe auth:',error instanceof Error?error.name:'unknown',(error as {code?:string})?.code||'');return json({error:'Kontodienst nicht erreichbar. Bitte versuche es erneut.'},500);}
}
