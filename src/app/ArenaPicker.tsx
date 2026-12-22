'use client';

import {ARENAS,type ArenaId} from '@/lib/arenas';
import './arenas.css';
const arenas=Object.keys(ARENAS) as ArenaId[];
export default function ArenaPicker({value,onChange}:{value:ArenaId;onChange:(arena:ArenaId)=>void}){
 const mainz:ArenaId[]=['mainz','hbf2','schiller','kupfer'];
 const groups=[arenas.slice(0,8),arenas.slice(8,11),mainz,arenas.slice(11).filter(id=>!mainz.includes(id))];
 const tab=groups.findIndex(group=>group.includes(value));
 return <div className="arena-picker">
  <div className="arena-tabs">{['Sprendlingen','Neu','Mainz','Weitere'].map((name,i)=><button type="button" key={name} aria-pressed={tab===i} onClick={()=>{onChange(groups[i][0]);}}>{name}</button>)}</div>
  <div role="group" aria-label="Kampfarena wählen" className="arena-options">
   {groups[tab].map(id=><button key={id} type="button" className="arena-option" aria-pressed={id===value} aria-label={ARENAS[id].name} onClick={()=>onChange(id)}>
    <span className="arena-mini" aria-hidden="true" style={{backgroundImage:`url(${ARENAS[id].asset})`}}/>
    <span className="arena-option-copy"><strong>{ARENAS[id].name}</strong><small>{ARENAS[id].detail}</small></span>
   </button>)}
  </div>
 </div>;
}
