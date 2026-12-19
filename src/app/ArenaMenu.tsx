'use client';
import {useEffect,useRef} from 'react';
import {Check,GameController,Lightning} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import {fighterGuide} from '@/lib/fighter-guide';
import {SKILL_COST} from '@/lib/engine';
import './arena-menu.css';

export function ArenaMenu(){
 return <section className="command-menu" aria-labelledby="command-title">
  <div className="command-hero"><div>
   <p className="menu-kicker"><i/> TEKME ARCADE <b>01 / 02</b></p>
   <h1 id="command-title">BEREIT FÜRS<br/><em>DUELL?</em></h1>
   <p className="command-subtitle">Wähle oben einen Spielmodus oder geh auf „Weiter“ zu den Kämpfern.</p>
  </div></div>
 </section>;
}

function Portrait({id,large=false}:{id:number;large?:boolean}){
 return <div aria-hidden={!large} role={large?'img':undefined} aria-label={large?`Charakterbild: ${FIGHTERS[id].name}`:undefined} className={`dossier-sprite ${large?'dossier-large':''}`} data-menu-fighter={id} style={{backgroundPosition:`${(id/7)*100}% 0`}}/>;
}

export function FighterSelection({inspected,selected,choose}:{inspected:number|null;selected:number;choose:(id:number)=>void}){
 const detail=useRef<HTMLElement>(null),heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{heading.current?.focus({preventScroll:true});},[]);
 useEffect(()=>{
  if(inspected!==null&&window.matchMedia('(orientation:portrait) and (max-width:760px)').matches)detail.current?.scrollIntoView({block:'nearest'});
 },[inspected]);
 const f=inspected===null?null:FIGHTERS[inspected];
 return <div className="dossier-view">
  <div className="dossier-head"><div><p className="menu-kicker"><i/> CHARAKTERAUSWAHL <b>02 / 02</b></p><h1 ref={heading} tabIndex={-1}>WÄHLE DEINEN <em>FIGHTER.</em></h1></div><p>Tippe auf einen Fighter, um sein Profil und alle drei Specials zu sehen.</p></div>
  <section className="dossier-roster" aria-label="Charakterauswahl">
   {FIGHTERS.map(c=><button key={c.id} onClick={()=>choose(c.id)} className={c.id===inspected?'is-inspected':''} aria-label={`${c.name} auswählen`} aria-pressed={c.id===inspected} aria-current={c.id===selected?'true':undefined}><small>{String(c.id+1).padStart(2,'0')}</small><Portrait id={c.id}/><strong>{c.name}</strong>{c.id===selected&&<Check className="dossier-check" weight="bold"/>}</button>)}
  </section>
  {f?<article className="dossier-sheet" ref={detail} aria-labelledby="dossier-name" key={f.id}>
   <div className="dossier-portrait"><span className="dossier-index" aria-hidden="true">{String(f.id+1).padStart(2,'0')}</span><Portrait id={f.id} large/><div className="dossier-name"><p>{f.style}</p><h2 id="dossier-name">{f.name}</h2><span>{f.title}</span></div></div>
   <div className="dossier-description">
    <h3>FÄHIGKEITEN <span>03 SPECIALS</span></h3>
    <ol className="dossier-moves" aria-label={`Fähigkeiten von ${f.name}`}>
     {fighterGuide(f.id).map((ability,i)=><li key={ability.roman}><div className="move-badge"><Lightning weight="fill"/><span>{ability.roman}</span></div><div><h4>{ability.name}</h4><p>{ability.description}</p></div><div className="move-cost"><b>{SKILL_COST[i]} PP</b><kbd>{ability.key}</kbd></div></li>)}
    </ol>
    <p className="dossier-start-note">Ausgewählt. Starte oben „Training“ oder „Mit Freund spielen“.</p>
   </div>
  </article>:<div className="dossier-empty"><GameController weight="duotone"/><div><strong>Schau dir deine Crew an.</strong><p>Wähle oben einen Charakter, um sein Profil zu öffnen.</p></div></div>}
 </div>;
}
