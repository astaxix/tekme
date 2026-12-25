'use client';
import {useEffect,useRef,useState} from 'react';
import {FIGHTERS} from '@/lib/fighters';
import type {World} from '@/lib/engine';
import {BARKS} from '@/lib/story-scenes';
import {Portrait} from './ArenaMenu';
import './bark.css';

/** The rival talks during a story fight: at the start, when cornered and when about to win. Each line plays once. */
export function Bark({world,rival,own=0,intro}:{world:World|null;rival:number;own?:number;intro?:boolean}){
 const [text,setText]=useState(''),said=useRef(0),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 useEffect(()=>{
  if(!world||world.phase!=='fight')return;
  const foe=world.players.at(-1)!,me=world.players[own],low=(p:typeof foe)=>p.hp>0&&p.hp<(p.maxHp??100)*.32;
  const line=!(said.current&1)?0:low(foe)&&!(said.current&2)?1:low(me)&&!(said.current&4)?2:-1;
  if(line<0||line>0&&timer.current)return;
  said.current|=1<<line;setText(BARKS[rival]?.[line as 0|1|2]??'');
  clearTimeout(timer.current);timer.current=setTimeout(()=>{timer.current=undefined;setText('')},3400);
 },[world,rival,own]);
 return <>{text&&<div className="bark" key={text} role="status"><b>{FIGHTERS[rival].name}</b><span>{text}</span></div>}
  {intro&&world&&world.phase==='intro'&&world.phaseTime>.9&&<Versus left={world.players[own].character} right={rival}/>}</>;
}
function Versus({left,right}:{left:number;right:number}){
 return <div className="versus" aria-hidden="true">
  {[left,right].map((id,i)=><div key={i} style={{'--tone':FIGHTERS[id].color} as React.CSSProperties}><Portrait id={id}/><span><strong>{FIGHTERS[id].name}</strong><small>{FIGHTERS[id].style}</small></span></div>)}
  <b>VS</b>
 </div>;
}
