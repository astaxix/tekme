'use client';
import {ARENAS,type ArenaId} from '@/lib/arenas';
import './arenas.css';
const arenas=Object.keys(ARENAS) as ArenaId[];
export default function ArenaPicker({value,onChange}:{value:ArenaId;onChange:(arena:ArenaId)=>void}){
 return <div className="arena-picker">
  <span className="arena-picker-title">KAMPFARENA</span>
  <div role="group" aria-label="Kampfarena wählen" className="arena-options">
   {arenas.map(id=><button key={id} type="button" className="arena-option" aria-pressed={id===value} aria-label={ARENAS[id].name} onClick={()=>onChange(id)}>
    <span className="arena-mini" aria-hidden="true" style={{backgroundImage:`url(${ARENAS[id].asset})`}}/>
    <span className="arena-option-copy"><strong>{ARENAS[id].name}</strong><small>{ARENAS[id].detail}</small></span>
   </button>)}
  </div>
 </div>;
}
