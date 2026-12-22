'use client';
import {useState} from 'react';
import {ArrowRight,Crosshair} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import {Portrait} from './ArenaMenu';

export default function TrainingPanel({opponent,choose,start,fighter,children,pick,alreadyChosen}:{pick:(id:number)=>void;alreadyChosen:boolean;children?:React.ReactNode;opponent:number;choose:(id:number)=>void;start:()=>void;fighter:number}){
 const [picking,setPicking]=useState(!alreadyChosen);
 const current=picking?fighter:opponent;
 const role=picking?'Kämpfer':'Gegner';
 return <section className="tek-training" aria-labelledby="tek-training-title">
  <div className="eyebrow"><Crosshair size={15}/> FREIES TRAINING</div>
  <h2 id="tek-training-title">Training</h2>
  <h3>{picking?'Wähle deinen Kämpfer.':'Wähle deinen Gegner.'}</h3>
  <p className="modal-intro">Hier übst du ohne XP oder Münzen.</p>
  <div key={role} className="dossier-roster training-roster" role="group" aria-label={role}>
   {FIGHTERS.map(f=><button type="button" key={f.id} className={current===f.id?'is-inspected':''}
    aria-label={f.name+' als '+role+' wählen'} aria-pressed={current===f.id}
    onClick={()=>{
     if(picking){pick(f.id);setPicking(false);}
     else choose(f.id);
    }}>
    <Portrait id={f.id}/><strong>{f.name}</strong>
   </button>)}
  </div>
  {children}
  {picking?<button className="primary training-start" onClick={()=>setPicking(false)}>MIT {FIGHTERS[fighter].name} WEITER <ArrowRight/></button>:
   <div className="training-actions">
    <button className="primary training-start" type="button" onClick={start}>GEGEN {FIGHTERS[opponent].name} TRAINIEREN <ArrowRight/></button>
    <button type="button" className="training-change" onClick={()=>setPicking(true)}>{FIGHTERS[fighter].name} · Kämpfer wechseln</button>
   </div>}
 </section>;
}
