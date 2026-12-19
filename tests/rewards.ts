import {chromium,expect} from '@playwright/test';
import {randomBytes} from 'node:crypto';
import {blankInput,createWorld,step} from '../src/lib/engine';
async function main(){
const base=process.env.TEST_URL;if(!base)throw Error('Set TEST_URL');
// Generate a complete legal three-KO match from actual movement and punch inputs.
const world=createWorld(0,1);
for(let i=0;i<60000&&world.phase!=='over';i++){
 const p=world.players[0],q=world.players[1],input=blankInput(),distance=Math.abs(p.x-q.x);
 if(distance>132){input.left=q.x<p.x;input.right=q.x>p.x;}else input.punch=true;
 p.input=input;step(world,1/60);
}
if(world.phase!=='over'||world.players[0].wins!==3)throw Error('Simulation did not finish three KOs');
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const c1=await browser.newContext(),c2=await browser.newContext(),a=await c1.newPage(),b=await c2.newPage();
const users=[{username:'rx_'+randomBytes(5).toString('hex'),password:randomBytes(20).toString('base64url')},{username:'rx_'+randomBytes(5).toString('hex'),password:randomBytes(20).toString('base64url')}];
const post=(page:any,path:string,body:unknown)=>page.evaluate(async({path,body}:{path:string;body:unknown})=>{const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return{status:r.status,data:await r.json()};},{path,body});
try{
 await Promise.all([a.goto(base),b.goto(base)]);
 for(let i=0;i<2;i++){const result=await post(i?b:a,'/api/auth',{action:'register',...users[i]});if(result.status!==200)throw Error('Test registration failed: '+result.status);}
 const room=await post(a,'/api/rooms',{}),guest=await post(b,'/api/rooms',{code:room.data.code});if(room.status!==200||guest.status!==200)throw Error('Room creation failed');
 for(const [page,data] of [[a,room.data],[b,guest.data]]as const){await page.evaluate(({code,token})=>{const w=window as any;w.events=[];w.socket=new WebSocket(`${location.protocol==='https:'?'wss:':'ws:'}//${location.host}/api/live?room=${code}`,['tekme.v1',token]);w.socket.onmessage=(e:MessageEvent)=>w.events.push(JSON.parse(e.data));},data);await page.waitForFunction(()=>(window as any).events.some((e:any)=>e.type==='welcome'));}
 const send=(m:unknown)=>a.evaluate(m=>(window as any).socket.send(JSON.stringify(m)),m);
 const players=[{name:users[0].username,character:0,ready:true},{name:users[1].username,character:1,ready:true}];
 for(let match=1;match<=3;match++){
  if(match>1){await send({type:'rematch'});await b.waitForFunction((count)=>(window as any).events.filter((e:any)=>e.type==='rematch').length>=count,match-1);}
  await send({type:'lobby',players});await send({type:'start',characters:[0,1],names:players.map(p=>p.name)});await b.waitForFunction((count)=>(window as any).events.filter((e:any)=>e.type==='start').length>=count,match);
  await send({type:'state',world});await a.waitForFunction((count)=>(window as any).events.filter((e:any)=>e.type==='reward').length>=count,match);
  // Repeated final frames must never pay the same match twice.
  await send({type:'state',world});await send({type:'state',world});await a.waitForTimeout(300);
  const winner=await a.evaluate(()=>fetch('/api/auth').then(r=>r.json())),loser=await b.evaluate(()=>fetch('/api/auth').then(r=>r.json()));
  expect(winner.user.xp).toBe(match*100);expect(winner.user.coins).toBe(match*40);expect(loser.user.xp).toBe(0);expect(loser.user.coins).toBe(0);
 }
 console.log('three simulated three-KO match wins: 300 XP, level 2, 120 coins; duplicate payouts rejected; loser unchanged');
}finally{
 for(const [page,user] of [[a,users[0]],[b,users[1]]]as const){await page.evaluate(()=>{(window as any).socket?.close(1000);}).catch(()=>{});await post(page,'/api/auth',{action:'delete',password:user.password}).catch(()=>{});}
 await browser.close();
}

}
main().catch(error=>{console.error(error);process.exitCode=1;});
