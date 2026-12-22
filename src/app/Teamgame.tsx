'use client';
import {PowerBar} from "./PowerBar";
import {useEffect,useRef,useState} from 'react';
import {teamWorld,blankInput,step,type World,type Input} from '@/lib/engine';
import {BattleRenderer} from '@/lib/battle-renderer';
import {battleSound,play} from '@/lib/arena-audio';
import {ArenaNetwork} from '@/lib/network';
import type {Session} from '@/lib/team';
import BattleControls from './BattleControls';

const keys:Record<string,keyof Input>={arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down',a:'left',d:'right',w:'up',s:'down',j:'punch',k:'kick',l:'block',i:'special',o:'special2',p:'special3'};
type Props={s:Session;token:string;muted:boolean;send:(cmd:{op:string;[k:string]:unknown})=>Promise<void>};
export default function Teamgame({s,token,muted,send}:Props){
 const canvas=useRef<HTMLCanvasElement>(null),input=useRef(blankInput());
 const [status,setStatus]=useState('Verbinden …');
 const ids=s.players.map(p=>p!.fighter);
 const [bars,setBars]=useState(()=>ids.map(()=>({hp:100,energy:s.power})));
 const local=bars[s.slot];
 useEffect(()=>{
  const net=new ArenaNetwork(),host=s.slot===0;
  net.host=host;net.teamCode=s.code;net.code=s.room;net.token=token;
  let world=teamWorld(ids,s.round,s.power,s.arena),frame=0,last=0,sendAt=0,hudAt=0,received=0;
  let loaded=false,acc=0,finishAt=0,retryAt=0,prev='',error='';
  const seen=[0,0,0,0];
  const renderer=new BattleRenderer(canvas.current!,ids,s.arena);
  renderer.localSlot=s.slot;
  renderer.onSlam=x=>{if(!muted)play('slam',.8,1,x)};
  renderer.ready.then(()=>{loaded=true});
  const sound=battleSound(),observer=new ResizeObserver(()=>renderer.resize());
  observer.observe(canvas.current!);
  net.onError=e=>{error=e};
  net.onMessage=m=>{
   const now=performance.now();
   if(host&&m.type==='input'){
    const i=Number(m.slot);
    world.players[i].input=m.input as Input;
    seen[i]=now;error='';
   }else if(!host&&m.type==='state'){
    world=m.world as World;received=now;error='';
   }
  };
  net.connect();
  const key=(e:KeyboardEvent)=>{const k=keys[e.key.toLowerCase()];if(k)input.current[k]=e.type==='keydown'};
  const clear=()=>{input.current=blankInput()};
  window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',clear);
  function loop(now:number){
   const dt=Math.min(.09,(now-last)/1000);last=now;
   const ready=loaded&&net.connected;
   const missing=host?seen.slice(1).filter(t=>!t||now-t>2400).length:Number(!received||now-received>2400);
   if(ready&&host){
    world.players[0].input=input.current;
    for(let i=1;i<4;i++)if(now-seen[i]>450)world.players[i].input=blankInput();
    if(!missing&&world.phase!=='over'){
     acc+=dt;
     while(acc>=1/60){step(world,1/60);acc-=1/60}
    }
    if(!missing&&now>=sendAt){net.send({type:'state',world});sendAt=now+40}
    if(world.phase==='over'){
     if(!finishAt)finishAt=now+2600;
     if(now>finishAt&&now>retryAt){
      retryAt=now+2500;void send({op:'result',room:s.room,winner:world.winner});
     }
    }
   }else if(ready){
    const value=JSON.stringify(input.current);
    if(now>=sendAt||prev!==value){
     net.send({type:'input',input:input.current});prev=value;sendAt=now+110;
    }
   }
   if(loaded){renderer.draw(world,dt);sound(world,muted||document.hidden)}
   if(now>=hudAt){
    hudAt=now+80;
    setBars(world.players.map(p=>({hp:Math.ceil(p.hp+p.tempHp),energy:Math.floor(p.energy)})));
    setStatus(error||(!ready?'Verbinden …':missing?host?'Warte auf '+missing+' Spieler':'Warte auf Team …':
     world.phase==='intro'?'Runde '+s.round+' · '+Math.ceil(world.phaseTime):
     world.phase==='over'?world.winner<0?'Unentschieden':world.winner===Math.floor(s.slot/2)?'Rundensieg':'Runde verloren':''));
   }
   frame=requestAnimationFrame(loop);
  }
  frame=requestAnimationFrame(loop);
  return ()=>{cancelAnimationFrame(frame);observer.disconnect();net.close();window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',clear)};
 },[s.room]);
 return <section className="match-screen">
  <canvas ref={canvas} className="game-canvas" aria-label="Teamgame Arena"/>
  <div className="quad-hud">{bars.map(({hp,energy},i)=><div key={i}>
    <b>{'ABCD'[i]} · {i===s.slot?'DU':s.players[i]!.name}</b><strong>{hp>0?hp:'K.O.'}</strong>
    <i style={{width:Math.max(0,Math.min(hp,100))+'%'}}/><PowerBar energy={energy}/>
  </div>)}</div>
  {local.hp>0?<BattleControls input={input} character={ids[s.slot]} energy={local.energy} scale={1} opacity={.75} disabled={!!status}/>:!status&&<div className="quad-out">K.O. · Du schaust zu</div>}
  {status&&<div className="round-call"><small>TEAMGAME · 2 VS 2</small><strong>{status}</strong></div>}
 </section>
}
