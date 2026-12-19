'use client';
import {useEffect,useState} from 'react';
import {ArrowClockwise,SignIn} from '@phosphor-icons/react';
import type {MatchEntry} from '@/lib/match-history';

export default function MatchHistory({userId,onLogin}:{userId?:string;onLogin:()=>void}){
 const [entries,setEntries]=useState<MatchEntry[]|null>(null),[error,setError]=useState(''),[retry,setRetry]=useState(0);
 useEffect(()=>{
  if(!userId)return;
  const controller=new AbortController();
  fetch('/api/matches',{signal:controller.signal,cache:'no-store'}).then(async response=>{
   if(!response.ok)throw Error();
   const data=await response.json();if(!controller.signal.aborted)setEntries(data.fights);
  }).catch(()=>{if(!controller.signal.aborted)setError('Deine Kämpfe konnten gerade nicht geladen werden.');});
  return()=>controller.abort();
 },[userId,retry]);
 const labels={win:'Sieg',loss:'Niederlage',draw:'Unentschieden'};
 return <div className="match-history">
  <p className="modal-intro">Deine letzten abgeschlossenen Online-Duelle.</p>
  {!userId?<div className="history-empty"><p>Melde dich an, um deinen Kampfverlauf zu sehen. Training zählt nicht dazu.</p><button className="secondary" onClick={onLogin}><SignIn/> Anmelden</button></div>:
   error?<div className="history-empty"><p role="alert">{error}</p><button className="secondary" onClick={()=>{setError('');setEntries(null);setRetry(n=>n+1);}}><ArrowClockwise/> Erneut versuchen</button></div>:
   entries===null?<p role="status">Kämpfe werden geladen …</p>:
   entries.length===0?<div className="history-empty"><strong>Noch keine abgeschlossenen Duelle.</strong><p>Deine Online-Ergebnisse tauchen hier nach dem Kampf auf.</p></div>:
   <ol className="history-results">{entries.map(m=><li key={m.id}>
    <span className={`history-result is-${m.result}`}>{labels[m.result]}</span>
    <div><strong>{m.opponent?`gegen ${m.opponent}`:m.ownRounds===null?'Früherer Online-Sieg':'Online-Duell'}</strong>
     <time dateTime={m.playedAt}>{new Intl.DateTimeFormat('de-DE',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Berlin'}).format(new Date(m.playedAt))}</time></div>
    <span className="history-rounds">{m.ownRounds===null?'–':`${m.ownRounds} : ${m.opponentRounds}`}</span>
   </li>)}</ol>}
 </div>;
}
