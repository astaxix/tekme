'use client';
import {useState,useEffect,useRef,type CSSProperties} from 'react';
import {Coins,Medal,ArrowRight,Check,GameController,Headphones,Lightning,MapTrifold,Users} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import {fighterGuide} from '@/lib/fighter-guide';
import {SKILL_COST} from '@/lib/engine';
import './arena-menu.css';
import './title-screen.css';

// Rotating title-screen line-up; each fighter lights the stage in their own colour.
const LINEUP=[1,0,8,2,4,7,30,3,17];

function HeroSplash(){
 const [turn,setTurn]=useState(0),f=FIGHTERS[LINEUP[turn%LINEUP.length]];
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const timer=setInterval(()=>setTurn(n=>n+1),5200);return()=>clearInterval(timer);
 },[]);
 return <div className="hero-splash" aria-hidden="true" style={{'--hero':f.color} as CSSProperties}>
  <div className="hero-rays"/><div className="hero-ring"/>
  <div className="hero-fighter" key={f.id}><b>{f.name}</b><Portrait id={f.id}/><span>{f.style}</span></div>
  <div className="hero-embers">{Array.from({length:14},(_,i)=><i key={i} style={{left:(i*37)%100+'%',animationDelay:-(i*.83)+'s',animationDuration:5+(i%5)*1.1+'s'}}/>)}</div>
 </div>;
}

export function ArenaMenu({story,team,online,training,campaign,xp,coins,shop,account}:{story:()=>void;xp:number;coins:number;shop:()=>void;account:()=>void;team:(kind:"both"|"relay")=>void;online:()=>void;training:()=>void;campaign:()=>void}){
 const [pvp,choose]=useState(false);
 return <section className="command-menu" aria-labelledby="command-title">
  <HeroSplash/>
  <div className="command-hero">
   <div className="command-title"><p className="menu-kicker"><i/> TEKME ARCADE <button className="jason-entry" onClick={()=>window.location.assign("/jason/index.html")}>3D ↗</button></p><h1 id="command-title">BEREIT FÜRS<br/><em>DUELL?</em></h1><div className="home-balance">
    <button onClick={account}><Medal weight="fill"/><span>Level {1+Math.floor(xp/250)}<small>{xp%250} / 250 XP</small></span><i style={{width:(xp%250)/2.5+'%'}}/></button>
    <button onClick={shop}><Coins weight="duotone"/><span>{coins.toLocaleString('de-DE')}<small>Münzen · Shop</small></span></button>
   </div></div>
   <div className="command-play">{pvp?<>
    <button className="command-cta" onClick={()=>{choose(false);online()}}><Users/><span><strong>1 vs 1</strong><small>Freund einladen</small></span><ArrowRight/></button>
    <button className="command-train" onClick={()=>team("relay")}><Users/><span><strong>2 vs 2 (einzeln)</strong><small>Abwechselnd kämpfen</small></span><ArrowRight/></button>
    <button className="command-train" onClick={()=>team("both")}><Users/><span><strong>2 vs 2 (Team)</strong><small>Alle vier gleichzeitig</small></span><ArrowRight/></button>
    <button className="command-train" onClick={()=>choose(false)}>‹ Zurück</button>
    </>:<>
    <button className="command-train command-squad" onClick={story}><MapTrifold weight="fill"/><span><strong>Online World</strong><small>Sprendlingen · 1–4 Spieler</small></span><ArrowRight/></button>
    <button className="command-cta" onClick={campaign}><MapTrifold weight="duotone"/><span><strong>Offline Kampagne</strong><small>45 Kapitel · 5 Akte · XP und Münzen</small></span><ArrowRight/></button>
    <button className="command-train" onClick={()=>choose(true)}><Users weight="bold"/><span><strong>Online PVP</strong><small>1 vs 1 · 2 vs 2</small></span><ArrowRight/></button>
    <button className="command-train" onClick={training}><GameController weight="duotone"/><span><strong>Trainieren</strong><small>Allein gegen die KI</small></span><ArrowRight/></button></>}
   </div>
  </div>
 </section>;
}

export function Portrait({id,large=false,equipped=false}:{id:number;large?:boolean;equipped?:boolean}){
 return <div aria-hidden={!large} role={large?'img':undefined} aria-label={large?`Charakterbild: ${FIGHTERS[id].name}`:undefined} className={`dossier-sprite ${large?'dossier-large':''}`} data-menu-fighter={id} data-airpods={equipped||undefined} style={id>=9?{background:(id===11?'url(/animation/mike-hair.svg) center bottom / contain no-repeat,':'')+'url(/animation/card'+id+'.webp) center bottom / contain no-repeat'}:id===8?undefined:{backgroundPosition:`${(id/7)*100}% 0`}}/>;
}

export function FighterSelection({inspected,selected,choose,training,online,airpodsOwned=false,airpodsFighters=[],onEquip,onShop,bottleOwned=false,bottleFighters=[],onBottleEquip,gearBusy=false,gearMessage}:{inspected:number|null;selected:number;choose:(id:number)=>void;training:()=>void;online:()=>void;airpodsOwned?:boolean;airpodsFighters?:number[];onEquip?:(fighter:number,equipped:boolean)=>void;onShop?:()=>void;bottleOwned?:boolean;bottleFighters?:number[];onBottleEquip?:(fighter:number,equipped:boolean)=>void;gearBusy?:boolean;gearMessage?:string|null}){
 const detail=useRef<HTMLElement>(null),heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{heading.current?.focus({preventScroll:true});},[]);
 useEffect(()=>{
  if(inspected!==null&&window.matchMedia('(max-height:650px), (max-width:760px)').matches)detail.current?.scrollIntoView({block:'nearest'});
 },[inspected]);
 const f=inspected===null?null:FIGHTERS[inspected];
 return <div className="dossier-view">
  <div className="dossier-head"><div><p className="menu-kicker"><i/> CHARAKTERAUSWAHL <b>02 / 02</b></p><h1 ref={heading} tabIndex={-1}>WÄHLE DEINEN <em>FIGHTER.</em></h1></div><p>Tippe auf einen Fighter, um sein Profil und alle drei Specials zu sehen.</p></div>
  <section className="dossier-roster" aria-label="Charakterauswahl">
   {FIGHTERS.map(c=><button key={c.id} onClick={()=>choose(c.id)} className={c.id===inspected?'is-inspected':''} aria-label={`${c.name} auswählen`} aria-pressed={c.id===inspected} aria-current={c.id===selected?'true':undefined} style={{'--fighter-accent':c.color} as CSSProperties}><small>{String(c.id+1).padStart(2,'0')}</small><Portrait id={c.id}/><strong>{c.name}</strong>{c.id===selected&&<Check className="dossier-check" weight="bold"/>}</button>)}
   {!f&&<div className="dossier-empty"><GameController weight="duotone"/><div><strong>Schau dir deine Crew an.</strong><p>Wähle einen Charakter, um sein Profil zu öffnen.</p></div></div>}
  </section>
  {f&&<article className="dossier-sheet" data-fighter-theme={f.id===7?'optic':f.id===8?'mila':undefined} style={{'--fighter-accent':f.color} as CSSProperties} ref={detail} aria-labelledby="dossier-name" key={f.id}>
   <div className="dossier-portrait"><span className="dossier-index" aria-hidden="true">{String(f.id+1).padStart(2,'0')}</span><Portrait id={f.id} large equipped={airpodsFighters.includes(f.id)}/><div className="dossier-name"><p>{f.style}</p><h2 id="dossier-name">{f.name}</h2><span>{f.title}</span></div></div>
   <div className="dossier-description">
    <h3>FÄHIGKEITEN <span>03 SPECIALS</span></h3>
    <ol className="dossier-moves" aria-label={`Fähigkeiten von ${f.name}`}>
     {fighterGuide(f.id).map((ability,i)=><li key={ability.roman}><div className="move-badge"><Lightning weight="fill"/><span>{ability.roman}</span></div><div><h4>{ability.name}</h4><p>{ability.description}</p></div><div className="move-cost"><b>{SKILL_COST[i]} PP</b><kbd>{ability.key}</kbd></div></li>)}
    </ol>
    <div className="fighter-equipment">
     <div><Headphones weight={airpodsFighters.includes(f.id)?"fill":"duotone"}/><span><b>Hüte</b><small>{airpodsFighters.includes(f.id)?'AirPods Pro ausgerüstet':airpodsOwned?'AirPods Pro verfügbar':'AirPods Pro · im Shop'}</small></span></div>
     {airpodsOwned?<button type="button" aria-pressed={airpodsFighters.includes(f.id)} disabled={gearBusy} onClick={()=>onEquip?.(f.id,!airpodsFighters.includes(f.id))}>{airpodsFighters.includes(f.id)?'Ablegen':'Anlegen'}</button>:<button type="button" onClick={onShop}>Zum Shop</button>}
    </div>
    <div className="fighter-equipment fighter-hand">
     <div><GameController weight={bottleFighters.includes(f.id)?"fill":"duotone"}/><span><b>Hand</b><small>{bottleFighters.includes(f.id)?'Bierflasche ausgerüstet':bottleOwned?'Kaputte Bierflasche verfügbar':'Kaputte Bierflasche · im Shop'}</small></span></div>
     {bottleOwned?<button type="button" aria-label={bottleFighters.includes(f.id)?'Bierflasche ablegen':'Bierflasche anlegen'} aria-pressed={bottleFighters.includes(f.id)} disabled={gearBusy} onClick={()=>onBottleEquip?.(f.id,!bottleFighters.includes(f.id))}>{bottleFighters.includes(f.id)?'Ablegen':'Anlegen'}</button>:<button type="button" aria-label="Bierflasche im Shop ansehen" onClick={onShop}>Zum Shop</button>}
    </div>
    {gearMessage&&<p className="fighter-gear-message" role="status">{gearMessage}</p>}
    <div className="dossier-actions"><button className="dossier-fight" onClick={training}>Mit {f.name} trainieren <ArrowRight/></button><button className="dossier-duel" onClick={online}>Mit Freund spielen <Users/></button></div>
   </div>
  </article>}
 </div>;
}
