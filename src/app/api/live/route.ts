import {upgradeWebSocket} from '@vercel/functions';
import {NextRequest,NextResponse} from 'next/server';
import {configured,hash,initDB,sql} from '@/lib/db';
import {serveRoomSocket} from '@/lib/room-socket';
export const dynamic='force-dynamic';
export const maxDuration=300;
export async function GET(req:NextRequest){
 if(req.headers.get('origin')!==new URL(req.url).origin)return new Response('Forbidden',{status:403});
 if(!configured())return new Response('Not configured',{status:503});
 const code=req.nextUrl.searchParams.get('room')||'',token=(req.headers.get('sec-websocket-protocol')||'').split(',').map(p=>p.trim())[1]||'';
 if(!/^[A-Z2-9]{8}$/.test(code)||!/^[a-f0-9]{64}$/.test(token))return new Response('Invalid room',{status:400});
 try{
  await initDB();const rows=await sql()`SELECT code FROM tekme_rooms WHERE code=${code} AND (host_hash=${hash(token)} OR guest_hash=${hash(token)} OR watch_hash=${hash(token)}) AND expires_at>now() AND status<>'closed'`;
  if(!rows.length)return new Response('Unauthorized',{status:401});
  return await upgradeWebSocket(ws=>serveRoomSocket(ws,code,token),{maxPayload:7500});
 }catch(error){console.error('TekMe live:',error instanceof Error?error.message.slice(0,160):'unknown');return NextResponse.json({error:'Online-Dienst nicht erreichbar.'},{status:503});}
}
