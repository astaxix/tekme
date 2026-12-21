import {Client} from 'pg';
import type WebSocket from 'ws';
import {deflateRawSync,inflateRawSync} from 'node:zlib';
import {directDatabaseUrl} from './room-socket';
import {sanitizeInput} from './engine';

// The authenticated seat comes from the team record, never the incoming packet.
export async function serveSquad(ws:WebSocket,room:string,slot:number){
 const db=new Client({connectionString:directDatabaseUrl(),connectionTimeoutMillis:10000});
 const channel='quad_'+room.toLowerCase();
 const rotate=setTimeout(()=>ws.close(1012),260000);
 let pending=0,since=Date.now(),count=0;
 ws.once('close',()=>{clearTimeout(rotate);void db.end().catch(()=>{})});
 db.on('error',()=>ws.close(1011));
 try{
  await db.connect();
  await db.query('LISTEN '+channel);
  db.on('notification',({payload})=>{
   if(!payload||ws.readyState!==1||ws.bufferedAmount>32000)return;
   if(slot===0&&payload.startsWith('{'))ws.send(payload);
   if(slot!==0&&payload.startsWith(':'))ws.send(inflateRawSync(Buffer.from(payload.slice(1),'base64')).toString());
  });
  ws.on('message',raw=>{
   if(Date.now()-since>=1000){count=0;since=Date.now()}
   if(++count>65||pending>=6)return;
   try{
    const m=JSON.parse(raw.toString());
    let data:string;
    if(slot===0&&m.type==='state')data=':'+deflateRawSync(raw as Buffer,{level:1}).toString('base64');
    else if(slot!==0&&m.type==='input')data=JSON.stringify({type:'input',slot,input:sanitizeInput(m.input)});
    else return;
    if(data.length>=7900)return;
    pending++;
    void db.query('SELECT pg_notify($1,$2)',[channel,data]).catch(()=>ws.close(1011)).finally(()=>pending--);
   }catch{}
  });
  ws.send(JSON.stringify({type:'welcome',peerConnected:true}));
 }catch{ws.close(1011)}
}
