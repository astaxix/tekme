'use client';
import {ArrowRight,Crosshair} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import {Portrait} from './ArenaMenu';

export default function TrainingPanel({opponent,choose,start,fighter}:{opponent:number;choose:(id:number)=>void;start:()=>void;fighter:number}){
 return <><div className="eyebrow"><Crosshair size={15}/> FREIES TRAINING</div><h2>Wähle deinen Gegner.</h2><p className="modal-intro">Du spielst als {FIGHTERS[fighter].name}. Hier übst du ohne XP oder Münzen.</p>
 <div className="dossier-roster training-roster" role="group" aria-label="Trainingsgegner">{FIGHTERS.map(f=><button type="button" key={f.id} className={opponent===f.id?'is-inspected':''} aria-label={f.name+' als Gegner wählen'} aria-pressed={opponent===f.id} onClick={()=>choose(f.id)}><Portrait id={f.id}/><strong>{f.name}</strong></button>)}</div>
 <button className="primary training-start" type="button" onClick={start}>GEGEN {FIGHTERS[opponent].name} TRAINIEREN <ArrowRight/></button></>;
}
