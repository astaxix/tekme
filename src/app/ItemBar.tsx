'use client';
import {useEffect,useRef,useState,type RefObject} from 'react';
import {items,uses,type Bag,type Use} from '@/lib/items';
import type {World,Input} from '@/lib/engine';
import './items.css';

export type Supplies={gear:Input;pending?:Use;round?:number};
export function itemInput(input:Input,kit:Supplies,w:World,slot:number){
 if(kit.pending&&(w.round!==kit.round||w.players[slot].itemHeld||w.phase!=='fight'))delete kit.pending;
 return {...input,sword:!!kit.gear.sword,halo:!!kit.gear.halo,...(kit.pending?{[kit.pending]:true}:{})};
}
type Props={world:RefObject<World|null>;kit:RefObject<Supplies>;slot:number;attempt?:string;paused:boolean;onBag?:(b:Bag)=>void};
export default function ItemBar({world,kit,slot,attempt,paused,onBag}:Props){
 const [bag,setBag]=useState<Bag>({}),[error,setError]=useState(''),[disabled,setDisabled]=useState(7);
 const lock=useRef(false);
 useEffect(()=>{
  const ac=new AbortController();
  fetch('/api/progression',{signal:ac.signal,cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{
   if(!d||ac.signal.aborted)return;
   const b=d.progress.bag??{};setBag(b);kit.current.gear.sword=b.sword===1;kit.current.gear.halo=b.halo===1;
  }).catch(()=>{});
  const timer=setInterval(()=>{
   const w=world.current,p=w?.players[slot];
   setDisabled(!p||w?.phase!=='fight'||p.itemHeld||lock.current||kit.current.pending?7:(p.hp>=100?1:0)|(p.energy>=100?2:0)|(p.rocketUsed?4:0));
  },90);
  return ()=>{clearInterval(timer);ac.abort();};
 },[world,slot,kit]);
 async function use(item:Use){
  const w=world.current,p=w?.players[slot];
  if(!w||!p||paused||lock.current||kit.current.pending||w.phase!=='fight'||p.itemHeld||!bag[item]||
   (item==='ammo'?p.rocketUsed:item==='heal'?p.hp>=100:p.energy>=100))return;
  const round=w.round;lock.current=true;setError('');
  try{
   const r=await fetch('/api/progression',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'use',item,attempt})});
   const d=await r.json();if(!r.ok)throw Error(d.error);
   setBag(d.progress.bag);onBag?.(d.progress.bag);
   kit.current.round=round;kit.current.pending=item;
  }catch{setError('Einsatz fehlgeschlagen');}finally{lock.current=false;}
 }
 if(paused)return null;
 return <div className="item-bar">{uses.map((k,i)=>bag[k]&&(k!=='ammo'||bag.launcher===1)?<button key={k} data-item={k} aria-label={(k==='ammo'?'Rakete':items[k][0])+' einsetzen'} title={k==='ammo'?'Rakete':items[k][0]} disabled={!!(disabled&(1<<i))} onClick={()=>void use(k)}><img alt="" src={'/gear/'+k+'.svg'}/><b>{bag[k]}</b></button>:null)}{error}</div>;
}
