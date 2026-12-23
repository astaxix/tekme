import {Client} from 'pg';
import type WebSocket from 'ws';
import {randomUUID} from 'node:crypto';
import {readVoiceSignal} from './duel-voice-signal';
import {FIGHTERS} from './fighters';
import {hash} from './db';
import {saveMatchHistory,settledRounds} from './match-history';
import type {LobbyPlayer,Message} from './network';
const currentlyFighting=(status:unknown)=>status==='fight';
const validPlayer=(p:unknown):p is LobbyPlayer=>Boolean(p&&typeof p==='object'&&typeof (p as LobbyPlayer).name==='string'&&(p as LobbyPlayer).name.length<=20&&Number.isInteger((p as LobbyPlayer).character)&&(p as LobbyPlayer).character>=0&&(p as LobbyPlayer).character<FIGHTERS.length&&typeof (p as LobbyPlayer).ready==='boolean'&&((p as LobbyPlayer).airpods===undefined||typeof (p as LobbyPlayer).airpods==='boolean')&&((p as LobbyPlayer).bottle===undefined||typeof (p as LobbyPlayer).bottle==='boolean'));
export function directDatabaseUrl(){
 const u=new URL(process.env.DATABASE_URL_UNPOOLED||process.env.POSTGRES_URL_NON_POOLING||process.env.DATABASE_URL!);
 // LISTEN requires a session connection, never a transaction pooler.
 if(u.hostname.endsWith('.neon.tech')){u.hostname=u.hostname.replace('-pooler.','.');u.searchParams.set('sslmode','verify-full');}
 return u.toString();
}
/** Each socket uses a private, capability-authenticated room channel in Postgres.
 * NOTIFY crosses Vercel instances; no shared-memory/sticky-instance assumption. */
export async function serveRoomSocket(ws:WebSocket,code:string,token:string){
 const db=new Client({connectionString:directDatabaseUrl(),connectionTimeoutMillis:10000,application_name:'tekme-live'});
 const channel='tekme_'+code.toLowerCase(),nonce=randomUUID();
 let host=false,joined=false,rotating=false,closed=false,rateAt=Date.now(),rate=0,lastSave=0,pending=0;
 let rotate:ReturnType<typeof setTimeout>|undefined,heartbeat:ReturnType<typeof setInterval>|undefined;
 const send=(m:Message)=>{if(ws.readyState===1&&ws.bufferedAmount<32000)ws.send(JSON.stringify(m));};
 const publish=async(m:Message,kind='message')=>{const data=JSON.stringify({kind,from:host?'host':'guest',nonce,message:m});if(Buffer.byteLength(data)<7900)await db.query('SELECT pg_notify($1,$2)',[channel,data]);};
 async function close(){
  if(closed)return;closed=true;clearTimeout(rotate);clearInterval(heartbeat);
  try{
   if(joined){const field=host?'host_socket':'guest_socket';const update=await db.query(`UPDATE tekme_rooms SET ${field}=NULL WHERE code=$1 AND ${field}=$2 RETURNING code`,[code,nonce]);
    if(update.rowCount&&!rotating){if(closeCode===1000){await publish({type:'peer-left'},'presence');if(host)await db.query("UPDATE tekme_rooms SET status='closed' WHERE code=$1",[code]);else await db.query('UPDATE tekme_rooms SET guest_hash=NULL WHERE code=$1',[code]);}}
   }
  }catch{}finally{void db.end().catch(()=>{});}
 }
 // ws does not expose a public closeCode property; retain the event's code locally.
 let closeCode=1006;
 ws.on('close',(code)=>{closeCode=code;void close();});
 db.on('error',()=>{send({type:'server-error',error:'Datenbankverbindung unterbrochen. Bitte neu verbinden.'});ws.close(1011);void close();});
 try{
  await db.connect();
  const rows=await db.query("SELECT * FROM tekme_rooms WHERE code=$1 AND expires_at>now() AND status<>'closed'",[code]);const room=rows.rows[0];
  if(!room||![room.host_hash,room.guest_hash,room.watch_hash].includes(hash(token))){ws.close(1008,'invalid room');await db.end();return;}
  host=room.host_hash===hash(token);
  await db.query(`LISTEN ${channel}`);
  // Read-only team viewers never claim a player socket or publish input.
  if(room.watch_hash===hash(token)){
   let lastFrame=Date.now(),reading=false;
   db.on('notification',event=>{
    if(!event.payload)return;
    try{
     const data=JSON.parse(event.payload);
     if(data.from==='host'&&data.message?.type==='state'){
      lastFrame=Date.now();send(data.message);
     }
    }catch{}
   });
   send({type:'welcome',host:false,code,peerConnected:true});
   if(room.world)send({type:'state',world:room.world,snapshot:true});
   // A silent LISTEN stream can outlive its upstream connection. Only read
   // the saved state during a stall, never on every rendered frame.
   const rescue=setInterval(async()=>{
    if(closed||reading||Date.now()-lastFrame<1400)return;
    reading=true;
    try{
     const result=await db.query('SELECT world FROM tekme_rooms WHERE code=$1 AND expires_at>now()',[code]);
     const world=result.rows[0]?.world;
     if(world&&!closed)send({type:'state',world,snapshot:true});
    }catch{ws.close(1011,'resume');}
    finally{reading=false;}
   },1000);
   ws.once('close',()=>clearInterval(rescue));
   heartbeat=setInterval(()=>{if(ws.readyState===1)ws.ping();},20000);
   rotate=setTimeout(()=>ws.close(1012,'rotate'),265000);
   await new Promise<void>(resolve=>ws.once('close',()=>resolve()));
   return;
  }
  let voiceMatch=currentlyFighting(room.status),voiceRate=0,voiceSecond=0;
  db.on('notification',event=>{if(!event.payload)return;try{const data=JSON.parse(event.payload);if(data.nonce===nonce||data.from===(host?'host':'guest'))return;if(data.message?.type==='start')voiceMatch=true;if(data.message?.type==='rematch'||data.message?.type==='peer-left')voiceMatch=false;send(data.message);}catch{}});
  const field=host?'host_socket':'guest_socket';const updated=await db.query(`UPDATE tekme_rooms SET ${field}=$2 WHERE code=$1 RETURNING *`,[code,nonce]);joined=true;
  const current=updated.rows[0];send({type:'welcome',host,code,peerConnected:Boolean(host?current.guest_socket:current.host_socket)});
  await publish({type:'connected'},'presence');
  // Persisted lobby metadata lets a resumed guest immediately render the host.
  if(!host&&Array.isArray(current.players)&&current.players.every(validPlayer))send({type:'lobby',players:current.players});
  let activeMatchId:string|null=current.match_id,awardChecked=false;
  let queue=Promise.resolve();
  ws.on('message',raw=>{
   if(closed)return;if(Date.now()-rateAt>1000){rateAt=Date.now();rate=0;}if(++rate>70){ws.close(1008,'rate limit');return;}
   let m:Message;try{m=JSON.parse(raw.toString());}catch{return;}
   if(!m||typeof m.type!=='string')return;
   if((m.type==='state'||m.type==='input')&&pending>=2)return;
   pending++;queue=queue.then(async()=>{
    if(closed)return;
    if(m.type==='voice'){
     if(!voiceMatch)return;
     const second=Math.floor(Date.now()/1000);
     if(second!==voiceSecond){voiceSecond=second;voiceRate=0;}
     if(++voiceRate>20)return;
     const packet=readVoiceSignal(m,host);if(packet)await publish(packet);
     return;
    }
    const allowed=host?['mapVote','lobby','state','start','ping','pong','rematch']:['mapChoice','hello','input','ping','pong','rematch'];if(!allowed.includes(m.type))return;
    if(m.type==='hello'&&!validPlayer(m.player))return;
    if(m.type==='lobby'){
     const players=m.players;if(!Array.isArray(players)||players.length!==2||!players.every(p=>p===null||validPlayer(p)))return;
     await db.query('UPDATE tekme_rooms SET players=$2::jsonb WHERE code=$1',[code,JSON.stringify(players)]);
    }
    if(m.type==='start'){
     if((m.hats!==undefined&&(!Array.isArray(m.hats)||m.hats.length!==2||!m.hats.every(h=>typeof h==='boolean')))||!Array.isArray(m.characters)||m.characters.length!==2||!m.characters.every(c=>Number.isInteger(c)&&c>=0&&c<FIGHTERS.length)||!Array.isArray(m.names)||m.names.length!==2||!m.names.every(n=>typeof n==='string'&&n.length<=20))return;
     const check=await db.query('SELECT players,guest_socket FROM tekme_rooms WHERE code=$1',[code]);if(!check.rows[0]?.guest_socket||!check.rows[0].players.every((p:LobbyPlayer)=>validPlayer(p)&&p.ready))return;
     m.looks=(check.rows[0].players as LobbyPlayer[]).map(p=>p.look??0);
     m.hands=(check.rows[0].players as LobbyPlayer[]).map(p=>p.bottle===true);
     m.hats=(check.rows[0].players as LobbyPlayer[]).map(p=>p.airpods===true);
     activeMatchId=randomUUID();awardChecked=false;voiceMatch=true;
     await db.query("UPDATE tekme_rooms SET status='fight',match_id=$2 WHERE code=$1",[code,activeMatchId]);
    }
    if(m.type==='state'&&!awardChecked&&activeMatchId){
     const result=settledRounds(m.world);
     if(result){
      const [a,b]=result,winner=a===b?-1:a>b?0:1;
      const roomResult=await db.query("SELECT host_user_id,guest_user_id FROM tekme_rooms WHERE code=$1 AND match_id=$2 AND status='fight' AND host_socket=$3",[code,activeMatchId,nonce]),r=roomResult.rows[0];
      if(r){
       // History is additive and idempotent. A history write error cannot take
       // the current fight or its existing one-time reward path down.
       try{await db.query(saveMatchHistory,[code,activeMatchId,a,b,nonce]);}
       catch(error){console.error('TekMe history write:',error instanceof Error?error.name:'unknown');}
       awardChecked=true;
       const userId=winner===0?r.host_user_id:winner===1?r.guest_user_id:null;
       if(userId&&r.host_user_id!==r.guest_user_id){
        const result=await db.query('WITH awarded AS (INSERT INTO tekme_rewards(match_id,user_id,xp,coins) VALUES($1,$2,100,40) ON CONFLICT(match_id) DO NOTHING RETURNING user_id) UPDATE tekme_users u SET xp=u.xp+100,coins=u.coins+40 FROM awarded WHERE u.id=awarded.user_id RETURNING u.id,u.xp,u.coins',[activeMatchId,userId]);
        if(result.rows[0]){const data=result.rows[0],reward={type:'reward',userId:data.id,xp:100,coins:40,totalXP:data.xp,totalCoins:data.coins,level:Math.floor(data.xp/250)+1};send(reward);await publish(reward);}
       }
      }
     }
    }
    if(m.type==='state'&&Date.now()-lastSave>1000){lastSave=Date.now();await db.query('UPDATE tekme_rooms SET world=$2::jsonb WHERE code=$1',[code,JSON.stringify(m.world)]);}
    if(m.type==='rematch'){voiceMatch=false;await db.query("UPDATE tekme_rooms SET status='lobby',world=NULL WHERE code=$1",[code]);}
    await publish(m);
   }).catch(()=>{send({type:'server-error',error:'Die Verbindung wurde unterbrochen.'});ws.close(1011);}).finally(()=>{pending--;});
  });
  heartbeat=setInterval(()=>{if(ws.readyState===1)ws.ping();},20000);
  // Rotate before the 300-second Hobby limit; the browser reconnects with its room capability.
  rotate=setTimeout(()=>{rotating=true;ws.close(1012,'rotate');},265000);
  await new Promise<void>(resolve=>ws.once('close',()=>resolve()));
 }catch(error){console.error('TekMe socket:',error instanceof Error?error.name:'unknown');send({type:'server-error',error:'Der Online-Dienst konnte nicht verbunden werden.'});ws.close(1011);}
 finally{void close();}
}
