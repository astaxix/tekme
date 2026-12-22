'use client';
import {useEffect,useState} from 'react';
import {arenaPool,decks,teamScene} from '@/lib/decks';
import {ARENAS,type ArenaId,type Ballot} from '@/lib/arenas';
import {play} from '@/lib/arena-audio';
import {FIGHTERS} from '@/lib/fighters';
import type {Member} from '@/lib/team';
import LobbyGrid from './LobbyGrid';
import './arenas.css';

export default function MapVote({team,poll,slot,vote,seats,muted}:{team?:boolean;muted:boolean;poll:Ballot;slot:number;seats?:(Member|null)[];vote:(arena:ArenaId,fighter?:number)=>void}){
 const fighter=seats?.[slot]?.fighter;
 const [pick,setPick]=useState(fighter);
 const [phase,setPhase]=useState<'confirm'|'choose'|'map'>(fighter===undefined||poll.votes[slot]?'map':'confirm');
 const [now,setNow]=useState(Date.now);
 useEffect(()=>{
  const timer=setInterval(()=>setNow(Date.now()),200);
  return ()=>clearInterval(timer);
 },[]);
 const seconds=Math.max(0,Math.ceil((poll.until-now)/1000));
 const clock=<strong aria-label="Verbleibende Zeit">{seconds} s</strong>;
 if(seats&&fighter!==undefined&&seconds>0&&!poll.votes[slot]){
  const keep=()=>{setPick(fighter);setPhase('map')};
  if(phase==='confirm')return <div className="map-vote" role="dialog" aria-label="Charakterwechsel">
   <div className="switch-card">
    <header><span>DEIN KÄMPFER · {FIGHTERS[fighter].name}</span>{clock}</header>
    <h2>Möchtest du deinen Charakter wechseln?</h2>
    <div className="switch-actions">
     <button onClick={()=>setPhase('choose')}>Ja, wechseln</button>
     <button onClick={keep}>Nein, behalten</button>
    </div>
    <p>Danach stimmst du über die Map ab.</p>
   </div>
  </div>;
  if(phase==='choose')return <div className="map-vote" role="dialog" aria-label="Charakter wählen">
   <div className="switch-roster">
    <header><h2>Charakter wählen</h2><button onClick={keep}>Bei {FIGHTERS[fighter].name} bleiben</button>{clock}</header>
    <LobbyGrid seats={seats} slot={slot} muted={muted} choose={id=>{setPick(id);setPhase('map')}}/>
   </div>
  </div>;
 }
 return <div className="map-vote" role="dialog" aria-label="Arena wählen">
  <div><header><h2>{team?'Team-Arena wählen':'Arena wählen'}</h2>{clock}</header>
   {pick!==undefined&&<p>Du spielst mit <b>{FIGHTERS[pick].name}</b></p>}
   <div className="vote-options">{arenaPool(team).map(id=>
    <button key={id} disabled={!!poll.votes[slot]||seconds===0} aria-pressed={poll.votes[slot]===id} onClick={()=>{if(!muted)play('select',.42);vote(id,pick)}}>
     <img src={team?teamScene(id):ARENAS[id].asset} alt=""/>
     <span>{poll.votes[slot]===id?'✓ ':''}{ARENAS[id].name}{!team&&id==="mcdonalds"&&" · Basic"}{team&&<><br/>{decks[id].name}</>} · {poll.votes.filter(v=>v===id).length}</span>
    </button>)}</div>
   <p>{team&&'Oben zum Hochspringen · Stick nach unten zum Durchfallen · '}{poll.votes.filter(Boolean).length} / {poll.votes.length} Stimmen · Bei Gleichstand entscheidet das Los.</p>
  </div>
 </div>;
}
