'use client';
import {localWorld,appearance} from '@/lib/street';
import {Street} from './Street';
import {X} from '@phosphor-icons/react';
import {useState,useRef,useEffect} from 'react';
import {pairing,type Session} from '@/lib/team';

import {SpectatorFeed} from '@/lib/spectator';
import {ArenaNetwork} from '@/lib/network';
import {blankInput,createWorld,sanitizeInput,type World} from '@/lib/engine';
import LobbyGrid from './LobbyGrid';
import MapVote from './MapVote';
import GameCanvas from './GameCanvas';
import BattleHUD from './BattleHUD';
import BattleControls from './BattleControls';

import {FriendPresence} from './FriendPresence';
import type {Buddy} from '@/lib/social-types';
import './team.css';
import Teamgame from './Teamgame';

type Cmd={op:string;[k:string]:unknown};
function Duel({s,send,muted}:{s:Session;send:(cmd:Cmd)=>Promise<void>;muted:boolean}){
 const [a,b]=pairing(s),host=s.slot===a,watching=!host&&s.slot!==b,side=host?0:1;
 const [feed]=useState(()=>new SpectatorFeed(s.round));
 const chars:[number,number]=[s.players[a]!.fighter,s.players[b]!.fighter];
 const names:[string,string]=[s.players[a]!.name,s.players[b]!.name];
 const input=useRef(blankInput()),remote=useRef({input:blankInput(),time:0}),ready=useRef<string|null>(null);
 const world=useRef<World|null>(null),[hud,setHud]=useState<World|null>(null),[net,setNet]=useState<ArenaNetwork|null>(null),[error,setError]=useState('');
 useEffect(()=>{
  const n=new ArenaNetwork();n.code=s.room;n.token=s.ticket;n.host=host;
  const w=createWorld(...chars);w.round=s.round;w.players.forEach(p=>p.energy=s.power);world.current=w;
  let lastLive=performance.now();
  n.onMessage=m=>{
   if(host&&m.type==='input'){setError('');remote.current={input:sanitizeInput(m.input),time:performance.now()};if(m.readyFor===s.room)ready.current=s.room;}
   if(!host&&m.type==='state'&&(m.world as World)?.players?.length===2){
    const next=m.world as World;
    if(watching){
     if(feed.push(next)){world.current=next;setError('');}
     if(next.round===s.round&&!m.snapshot)lastLive=performance.now();
     return;
    }
    if(next.round===s.round&&next.tick>=(world.current?.tick??0)){world.current=next;setError('');}
   }
  };
  n.onOpen=()=>{setNet(n);setError('')};n.onError=setError;n.connect();
  if(watching){
   const recover=()=>{
    if(document.hidden||world.current?.phase==='roundover')return;
    if(performance.now()-lastLive>4500){
     lastLive=performance.now();
     if(n.socket?.readyState===WebSocket.OPEN)n.socket.close(4001,'resume spectator');
     else if(!n.retry&&n.socket?.readyState===WebSocket.CLOSED)n.connect();
    }
   };
   const timer=setInterval(recover,1000);
   document.addEventListener('visibilitychange',recover);
   return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',recover);n.close()};
  }
  const keys:Record<string,keyof typeof input.current>={arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down',a:'left',d:'right',w:'up',s:'down',j:'punch',k:'kick',l:'block',i:'special',o:'special2',p:'special3',u:'ultra'};
  const key=(e:KeyboardEvent)=>{const k=keys[e.key.toLowerCase()];if(k)input.current[k]=e.type==='keydown'};
  const clear=()=>{input.current=blankInput()};
  window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',clear);
  return ()=>{n.close();window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',clear)};

 },[]);
 const ended=hud?.phase==='roundover';
 useEffect(()=>{
  if(!host||!ended)return;
  const report=()=>void send({op:'result',room:s.room,winner:hud!.winner});
  const delay=setTimeout(report,950),timer=setInterval(report,2200);return()=>{clearTimeout(delay);clearInterval(timer)};
 },[ended]);
 return <section className="match-screen">
 {net&&<GameCanvas looks={[s.players[a]?.look??0,s.players[b]?.look??0]} team feed={watching?feed:undefined} watching={watching} characters={chars} arena={s.arena??"salon"} mode="online" host={host} network={net} startKey={s.room} guestReady={ready} onStartTimeout={()=>setError('Gegner nicht verbunden')} input={input} worldRef={world} remoteInput={remote} paused={!!error} muted={muted} fluid={false} onHUD={setHud} hats={[false,false]}/>}
 <BattleHUD characters={chars} names={names} localSlot={watching?-1:side} world={hud}/>
 {!watching&&<BattleControls input={input} character={chars[side]} energy={hud?.players[side].energy??0} scale={1} opacity={.75} disabled={!net||!!error||ended}/>}
 {(error||!net||ended||hud?.phase==='intro')&&<div className="round-call"><small>{names.join(' vs. ')}</small><strong>{error||(!net?'Verbinden …':ended?'K.O.':'Runde '+s.round)}</strong></div>}
 </section>
}

export default function Team({account,preset,fighter,name,exit,muted,initial,popup,friends,onFight}:{account?:string;preset?:'relay'|'both';onFight:(active:boolean)=>void;initial:Session|null;popup:React.ReactNode;friends:Buddy[];fighter:number;name:string;exit:()=>void;muted:boolean}){
 const [mode,setMode]=useState<'relay'|'both'|null>(preset??null);
 const both=mode==='both';
 const [goal,setGoal]=useState(10),[interval,setIntervalRounds]=useState(5);
 const [s,set]=useState<Session|null>(initial),[code,change]=useState(''),[nick,rename]=useState(name),[error,warn]=useState(''),[copied,copy]=useState(false);
 const [picks,pick]=useState<string[]|null>(null);
 useEffect(()=>{onFight(s?.phase==="fight");return()=>onFight(false)},[s?.phase,onFight]);
 const auth=useRef({code:initial?.code||'',token:initial?.token||''}),busy=useRef(false);
 useEffect(()=>{change(new URLSearchParams(location.search).get('team')||'')},[]);
 async function send(cmd:Cmd){
  const poll=cmd.op==='poll';
  if(!poll&&busy.current)return;
  if(!poll)busy.current=true;
  try{
   if(typeof cmd.fighter==='number'){
    const world=localWorld(account);
    cmd={...cmd,look:appearance(world,cmd.fighter),owned:world?.streetOwned??0};
   }
   const res=await fetch('/api/team' ,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...auth.current,...cmd}),signal:AbortSignal.timeout(10000)});
   const next=await res.json();
   if(!res.ok){if(res.status===404||res.status===403){set(null);auth.current={code:'',token:''}}throw Error(next.error)}
   if(cmd.op==='leave')return;
   if(next.token)auth.current={code:next.code,token:next.token};
   if(next.code===auth.current.code)set(prev=>!prev||prev.version<next.version?next:prev);
   if(cmd.op==='invite')pick(null);
   if(!poll)warn('');
  }catch(e){warn(e instanceof Error?e.message:'Verbindung verloren')}
  finally{if(!poll)busy.current=false}
 }
 useEffect(()=>{
  if(!s)return;
  let alive=true,timer:ReturnType<typeof setTimeout>;
  const tick=async()=>{await send({op:'poll'});if(alive)timer=setTimeout(tick,s.phase==='vote'?500:s.phase==='fight'?750:1350)};
  timer=setTimeout(tick,950);return()=>{alive=false;clearTimeout(timer)};
 },[s?.code,s?.phase]);
 useEffect(()=>{
  if(!s?.poll)return;
  const timer=setTimeout(()=>void send({op:'poll'}),Math.max(0,s.poll.until-Date.now()+30));
  return ()=>clearTimeout(timer);
 },[s?.poll?.until]);
 if(s?.phase==='vote'&&s.poll)return <MapVote key={s.poll.until} seats={s.players} team={s.simultaneous} muted={muted} poll={s.poll} slot={s.slot} vote={(arena,fighter)=>void send({op:'vote',fighter,arena,until:s.poll?.until})}/>;
 const quit=()=>{if(s)void send({op:'leave'});exit()};
 const host=s?.slot===0,me=s?.players[s.slot];
 const playerLabels=['A','B','C','D'];
 const settings=(v:Cmd)=>void send({power:s?.power,...v});
 if(s?.phase==='fight')return <main className="app in-match team-match">
 {s.simultaneous?<Teamgame key={s.room} s={s} muted={muted} send={send} token={auth.current.token}/>:<Duel key={s.room} s={s} muted={muted} send={send}/>}
 <div className="team-strip">{s.simultaneous?"2 VS 2":<>{!pairing(s).includes(s.slot)?'LIVE · Du schaust zu · ':''}{pairing(s).map(slot=>playerLabels[slot]).join(' gegen ')}</>} · Team A {s.score.join(' : ')} Team B · Ziel {s.rounds} {error}</div>
 <button className="team-stop" aria-label="Teamkampf beenden" title="Teamkampf beenden" onClick={()=>{if(confirm('Teamkampf für alle beenden?'))quit()}}><X size={20} weight="bold"/></button></main>;
 const free=s?.players.filter(p=>!p).length??0;
 const available=friends.filter(f=>f.accepted&&!s?.accounts?.includes(f.id));
 const pending=available.filter(f=>(s?.invites?.[f.id]??0)>Date.now()).map(f=>f.id);
 const chosen=available.filter(f=>picks?.includes(f.id)).map(f=>f.id);
 const invitedNames=available.filter(f=>pending.includes(f.id)).map(f=>f.username);
 const openPicker=()=>{warn('');pick(pending)};
 return <main className={'teams '+(s?.phase==='lobby'?'draft-open':'')}><section>
 <header><h1>ONLINE <span>PVP</span></h1>
 {s&&<button onClick={async()=>{try{await navigator.clipboard.writeText(location.origin+'/?team='+s.code);copy(true)}catch{warn('Teile den Code '+s.code)}}}>{s.code} · {copied?'Kopiert':'Link kopieren'}</button>}
 <button onClick={quit}>{s?'Verlassen':'Zurück'}</button></header>
 {!s&&popup}
 {error&&<p role="alert">{error}</p>}
 {!s?<div className="team-entry"><div><h2>Lobby erstellen</h2>
 <div className="rules">
 <button aria-pressed={mode==='relay'} onClick={()=>setMode('relay')}>2 vs 2 (einzeln)<br/><small>Abwechselnd</small></button>
 <button aria-pressed={both} onClick={()=>setMode('both')}>2 vs 2 (Team)<br/><small>Gleichzeitig</small></button>
 </div>
 <input aria-label="Spielername" placeholder="Dein Name" value={nick} maxLength={16} onChange={e=>rename(e.target.value)}/>
 <div className="rules">
 <label>Siegziel<select value={goal} onChange={e=>setGoal(+e.target.value)}>{[10,20,30].map(n=><option key={n} value={n}>{n} Siege</option>)}</select></label>
 <label>Map &amp; Kämpfer<select value={interval} onChange={e=>setIntervalRounds(+e.target.value)}><option value={1}>Jede Runde</option>{[5,10].map(n=><option key={n} value={n}>Alle {n} Runden</option>)}</select></label>
 </div>
 <button disabled={!mode} className="go" onClick={()=>mode&&send({op:'create',simultaneous:both,fighter,name:nick,rounds:goal,interval})}>Lobby erstellen</button></div>
 <div><h2>Einladung erhalten?</h2><input placeholder="Raumcode" aria-label="Teamcode" value={code} maxLength={8} onChange={e=>change(e.target.value.toUpperCase().trim())}/><button disabled={code.length!==8} onClick={()=>send({op:'join',fighter,name:nick,code})}>Team beitreten</button></div></div>:<>
 {s.phase==='lobby'?<>
 {host&&!!free&&name&&<button className="invite-many" onClick={openPicker}>Freunde einladen · {pending.length?pending.length+' eingeladen':free+' Plätze frei'}</button>}
 {host&&!!free&&!name&&<p>Für direkte Einladungen bitte vor dem Erstellen anmelden. Als Gast kannst du den Link teilen.</p>}
 {picks&&free>0&&<div className="team-shade"><div className="team-picker" role="dialog" aria-modal="true" aria-label="Freunde einladen">
 <header><h2>Freunde einladen · {chosen.length}/{free}</h2><button onClick={()=>pick(null)}>Zurück</button></header>
 <p>Wähle bis zu {free} {free===1?'Person':'Personen'}. Einladungen gelten 5 Minuten. Entferne den Haken, um eine Einladung zurückzuziehen.</p>
 {error&&<p role="alert">{error}</p>}
 <div className="team-friends">{available.length?available.map(f=>{
 const checked=chosen.includes(f.id);
 return <button key={f.id} aria-pressed={checked} disabled={!checked&&chosen.length>=free} onClick={()=>pick(checked?chosen.filter(id=>id!==f.id):[...chosen,f.id])}>{f.username} {pending.includes(f.id)?'· Eingeladen':''} {checked?'✓':'+'}<FriendPresence friend={f}/></button>
 }):<p>Keine weiteren Freunde verfügbar. Du kannst im Hauptmenü Freunde hinzufügen.</p>}</div>
 <button className="go" disabled={!chosen.length&&!pending.length} onClick={()=>send({op:'invite',ids:chosen})}>{pending.length?'Auswahl speichern':chosen.length===1?'1 Freund einladen':chosen.length+' Freunde einladen'}</button>
 </div></div>}
 <div className="rules">
 <label>Siegziel<select disabled={!host} value={s.rounds} onChange={e=>settings({op:'settings',rounds:+e.target.value})}>{[10,20,30].map(n=><option key={n} value={n}>{n} Siege</option>)}</select></label>
 <label>Map &amp; Kämpfer<select disabled={!host} value={s.interval??5} onChange={e=>settings({op:'settings',interval:+e.target.value})}><option value={1}>Jede Runde</option><option value={5}>Alle 5 Runden</option><option value={10}>Alle 10 Runden</option></select></label>
 <label>Start-PP<select disabled={!host} value={s.power} onChange={e=>settings({op:'settings',power:+e.target.value})}>{[0,50,100].map(n=><option key={n}>{n}</option>)}</select></label>
 {host&&<label>Tauschen<select value="" onChange={e=>send({op:'swap',other:+e.target.value})}><option value="">Teams</option><option value="2">B ↔ C</option><option value="3">B ↔ D</option></select></label>}
 </div>
 <LobbyGrid seats={s.players} slot={s.slot} choose={fighter=>void send({op:'pick',fighter})} muted={muted} invite={host&&name?openPicker:undefined} pending={invitedNames}/>
 <footer> <button className="go" onClick={()=>send({op:'ready',ready:!me?.ready})}>{me?.ready?'Bereit ✓':'Ich bin bereit'}</button>
 <Street compact owned={me?.owned} value={(me?.look??0)&7} change={street=>void send({op:'street',street})}/><small>{s.interval===1?'Kämpfer & Map vor jeder Runde':'Kämpfer & Map zu Beginn und alle '+(s.interval??5)+' Runden'}</small></footer></>:<div className="team-result">
 <h2>Team A　{s.score.join(' : ')}　Team B</h2>
 <p>Team {s.score[0]>s.score[1]?'A':'B'} gewinnt nach {s.round} Runden!</p>
 {host&&<button onClick={()=>send({op:'reset'})}>Zurück zur Lobby</button>}</div>}
 </>}
 </section></main>
}
