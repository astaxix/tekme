'use client';
import {useEffect,useState} from 'react';
import {arenaPool,decks,teamScene} from '@/lib/decks';
import {ARENAS,type ArenaId,type Ballot} from '@/lib/arenas';
import {play} from '@/lib/arena-audio';
import {FIGHTERS} from '@/lib/fighters';
import './arenas.css';

export default function MapVote({team,poll,slot,vote,fighter,muted}:{team?:boolean;muted:boolean;poll:Ballot;slot:number;fighter?:number;vote:(arena:ArenaId,fighter?:number)=>void}){
 const [pick,setPick]=useState(fighter);
 const [now,setNow]=useState(Date.now);
 useEffect(()=>{
  const timer=setInterval(()=>setNow(Date.now()),200);
  return ()=>clearInterval(timer);
 },[]);
 const seconds=Math.max(0,Math.ceil((poll.until-now)/1000));
 return <div className="map-vote" role="dialog" aria-label="Arena wählen">
  <div><header><h2>{team?'Team-Arena wählen':'Arena wählen'}</h2><strong>{seconds} s</strong></header>
   {fighter!==undefined&&<label>Kämpfer wechseln vor der Abstimmung　<select style={{color:'white',background:'#332537',padding:6}} value={pick} disabled={!!poll.votes[slot]} onChange={e=>setPick(+e.target.value)}>{FIGHTERS.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label>}
   <div className="vote-options">{arenaPool(team).map(id=>
    <button key={id} disabled={!!poll.votes[slot]||seconds===0} aria-pressed={poll.votes[slot]===id} onClick={()=>{if(!muted)play('select',.42);vote(id,pick)}}>
     <img src={team?teamScene(id):ARENAS[id].asset} alt=""/>
     <span>{poll.votes[slot]===id?'✓ ':''}{ARENAS[id].name}{!team&&id==="mcdonalds"&&" · Basic"}{team&&<><br/>{decks[id].name}</>} · {poll.votes.filter(v=>v===id).length}</span>
    </button>)}</div>
   <p>{team&&'Oben zum Hochspringen · Unten + Block zum Durchfallen · '}{poll.votes.filter(Boolean).length} / {poll.votes.length} Stimmen · Bei Gleichstand entscheidet das Los.</p>
  </div>
 </div>;
}
