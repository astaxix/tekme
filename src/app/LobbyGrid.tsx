'use client';
import {FIGHTERS} from '@/lib/fighters';
import {Portrait} from './ArenaMenu';
import {play} from '@/lib/arena-audio';
import './lobby-grid.css';

type Seat={fighter:number;name:string;ready:boolean};
export default function LobbyGrid({seats,slot,choose,muted,invite,pending=[]}:{
 seats:(Seat|null)[];slot:number;choose:(id:number)=>void;muted:boolean;invite?:()=>void;pending?:string[]
}){
 const team=seats.length===4;
 const select=(id:number)=>{if(!muted)play('select',.37);choose(id)};
 return <div className="draft">
  <div className="draft-grid" role="group" aria-label="Kämpfer wählen">
   {FIGHTERS.map(f=><button type="button" key={f.id} aria-label={f.name+' auswählen'} aria-pressed={seats[slot]?.fighter===f.id} style={{'--accent':f.color} as React.CSSProperties} onClick={()=>select(f.id)}>
    <Portrait id={f.id}/><strong>{f.name}</strong>
    <span>{seats.map((s,i)=>s?.fighter===f.id?<b key={i} data-seat={i}>{'ABCD'[i]}</b>:null)}</span>
   </button>)}
   <button className="wildcard" onClick={()=>select(Math.floor(Math.random()*FIGHTERS.length))}><i>?</i><strong>ZUFALL</strong></button>
  </div>
  <div className="draft-seats">
   {seats.map((s,i)=><div key={i} data-seat={i} data-ready={s?.ready} data-own={i===slot}>
    <b>{'ABCD'[i]}</b>
    {s?<><Portrait id={s.fighter}/><div><strong>{i===slot?'DU · ':''}{s.name}</strong>
    <small>{s.ready?'✓ BEREIT':FIGHTERS[s.fighter].name}</small></div></>:invite?<button onClick={invite}>{pending[seats.slice(0,i).filter(v=>!v).length]||'+ Einladen'}</button>:<small>Offen</small>}
    {team&&i===1&&<em>VS</em>}
   </div>)}
  </div>
 </div>
}
