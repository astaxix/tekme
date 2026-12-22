'use client';
import {useState} from 'react';
import {ARENAS,type ArenaId} from '@/lib/arenas';
import './arenas.css';
const arenas=Object.keys(ARENAS) as ArenaId[];
export default function ArenaPicker({value,onChange}:{value:ArenaId;onChange:(arena:ArenaId)=>void}){
 const [local,setLocal]=useState(arenas.indexOf(value)<8);
 return <div className="arena-picker">
  <div className="arena-tabs">{['Sprendlingen','Weitere Maps'].map((name,i)=><button type="button" key={name} aria-pressed={local===(i===0)} onClick={()=>{setLocal(i===0);onChange(arenas[i*8]);}}>{name}</button>)}</div>
  <div role="group" aria-label="Kampfarena wählen" className="arena-options">
   {(local?arenas.slice(0,8):arenas.slice(8)).map(id=><button key={id} type="button" className="arena-option" aria-pressed={id===value} aria-label={ARENAS[id].name} onClick={()=>onChange(id)}>
    <span className="arena-mini" aria-hidden="true" style={{backgroundImage:`url(${ARENAS[id].asset})`}}/>
    <span className="arena-option-copy"><strong>{ARENAS[id].name}</strong><small>{ARENAS[id].detail}</small></span>
   </button>)}
  </div>
 </div>;
}
