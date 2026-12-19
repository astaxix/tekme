'use client';
import {useEffect,useRef} from 'react';
import {ArrowRight,Check,Coins,GameController,Lightning,Medal,ClockCounterClockwise,Storefront,Users} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import {fighterGuide} from '@/lib/fighter-guide';
import {SKILL_COST} from '@/lib/engine';
import './arena-menu.css';

type Progress={xp:number;coins:number};
export function ArenaMenu({profile,friends,online,training,level,crew,history,shop}:{profile:Progress|null;friends:number|null;online:()=>void;training:()=>void;level:()=>void;crew:()=>void;history:()=>void;shop:()=>void}){
 return <section className="command-menu" aria-labelledby="command-title">
  <div className="command-hero">
   <div><p className="menu-kicker"><i/> TEKME ARCADE <b>01 / 02</b></p><h1 id="command-title">BEREIT FÜRS<br/><em>DUELL?</em></h1><p className="command-subtitle">Spiel gegen einen Freund oder übe erst mal gegen die KI.</p></div>
   <div className="command-play">
    <button className="command-cta" onClick={online}><Users weight="bold"/><span><strong>Mit Freund spielen</strong><small>Privates Duell · 1 gegen 1</small></span><ArrowRight/></button>
    <button className="command-train" onClick={training}><GameController weight="duotone"/><span><strong>Erst mal trainieren</strong><small>Allein gegen die KI</small></span><ArrowRight/></button>
   </div>
  </div>
  <div className="command-hub" role="region" aria-label="Dein Profil">
   <button onClick={level}><Medal weight="duotone"/><span><strong>Mein Level</strong><small>{profile?`Level ${Math.floor(profile.xp/250)+1} · ${profile.xp} XP`:'Fortschritt mit Account'}</small></span><ArrowRight className="hub-arrow"/></button>
   <button onClick={crew}><Users weight="duotone"/><span><strong>Freunde</strong><small>{profile?(friends===null?'Freundesliste ansehen':`${friends} ${friends===1?'Freund':'Freunde'}`):'Hinzufügen & einladen'}</small></span><ArrowRight className="hub-arrow"/></button>
   <button onClick={history}><ClockCounterClockwise weight="duotone"/><span><strong>Meine Kämpfe</strong><small>Dein Online-Verlauf</small></span><ArrowRight className="hub-arrow"/></button>
   <button onClick={shop}><Storefront weight="duotone"/><span><strong>Shop</strong><small>{profile?<><Coins/> {profile.coins} Münzen</>:'Münzen & Shop'}</small></span><ArrowRight className="hub-arrow"/></button>
  </div>
 </section>;
}

function Portrait({id,large=false}:{id:number;large?:boolean}){
 return <div aria-hidden={!large} role={large?'img':undefined} aria-label={large?`Charakterbild: ${FIGHTERS[id].name}`:undefined} className={`dossier-sprite ${large?'dossier-large':''}`} data-menu-fighter={id} style={{backgroundPosition:`${(id/7)*100}% 0`}}/>;
}

export function FighterSelection({inspected,selected,choose,training,online}:{inspected:number|null;selected:number;choose:(id:number)=>void;training:()=>void;online:()=>void}){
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
    <div className="dossier-actions"><button className="dossier-fight" onClick={training}>Mit {f.name} trainieren <ArrowRight/></button><button className="dossier-duel" onClick={online}>Mit Freund spielen <Users/></button></div>
   </div>
  </article>:<div className="dossier-empty"><GameController weight="duotone"/><div><strong>Schau dir deine Crew an.</strong><p>Wähle oben einen Charakter, um sein Profil zu öffnen.</p></div></div>}
 </div>;
}
