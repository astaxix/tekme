'use client';
import {useState,useRef,useEffect} from 'react';
import {pairing,type Session} from '@/lib/team';
import {FIGHTERS} from '@/lib/fighters';
import {ArenaNetwork} from '@/lib/network';
import {blankInput,createWorld,sanitizeInput,type World} from '@/lib/engine';
import GameCanvas from './GameCanvas';
import BattleHUD from './BattleHUD';
import BattleControls from './BattleControls';
import {Portrait} from './ArenaMenu';
import type {Buddy} from '@/lib/social-types';
import './team.css';

type Cmd={op:string;[k:string]:unknown};
function Duel({s,send,muted}:{s:Session;send:(cmd:Cmd)=>Promise<void>;muted:boolean}){
 const [a,b]=pairing(s,s.slot),host=s.slot===a,side=host?0:1;
 const chars:[number,number]=[s.players[a]!.fighter,s.players[b]!.fighter];
 const names:[string,string]=[s.players[a]!.name,s.players[b]!.name];
 const input=useRef(blankInput()),remote=useRef({input:blankInput(),time:0}),ready=useRef<string|null>(null);
 const world=useRef<World|null>(null),[hud,setHud]=useState<World|null>(null),[net,setNet]=useState<ArenaNetwork|null>(null),[error,setError]=useState('');
 useEffect(()=>{
  const n=new ArenaNetwork();n.code=s.room;n.token=s.ticket;n.host=host;
  const w=createWorld(...chars);w.round=s.round;w.players.forEach(p=>p.energy=s.power);world.current=w;
  n.onMessage=m=>{
   if(host&&m.type==='input'){remote.current={input:sanitizeInput(m.input),time:performance.now()};if(m.readyFor===s.room)ready.current=s.room;}
   if(!host&&m.type==='state'&&(m.world as World)?.players?.length===2)world.current=m.world as World;
  };
  n.onOpen=()=>setNet(n);n.onError=setError;n.connect();
  const keys:Record<string,keyof typeof input.current>={a:'left',d:'right',w:'up',s:'down',j:'punch',k:'kick',l:'block',i:'special',o:'special2',p:'special3'};
  const key=(e:KeyboardEvent)=>{const k=keys[e.key.toLowerCase()];if(k)input.current[k]=e.type==='keydown'};
  const clear=()=>{input.current=blankInput()};
  window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',clear);
  return ()=>{n.close();window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',clear)};

 },[]);
 const ended=hud?.phase==='roundover';
 useEffect(()=>{
  if(!host||!ended)return;
  const report=()=>void send({op:'result',room:s.room,winner:hud!.winner});
  report();const timer=setInterval(report,2200);return()=>clearInterval(timer);
 },[ended]);
 return <section className="match-screen">
 {net&&<GameCanvas characters={chars} arena="salon" mode="online" host={host} network={net} startKey={s.room} guestReady={ready} onStartTimeout={()=>setError('Gegner nicht verbunden')} input={input} worldRef={world} remoteInput={remote} paused={ended||!!error} muted={muted} fluid={false} onHUD={setHud} hats={[false,false]}/>}
 <BattleHUD characters={chars} names={names} localSlot={side} world={hud}/>
 <BattleControls input={input} character={chars[side]} energy={hud?.players[side].energy??0} scale={1} opacity={.75} disabled={!net||!!error||ended}/>
 {(error||!net||ended||hud?.phase==='intro')&&<div className="round-call"><small>{names.join(' vs. ')}</small><strong>{error||(!net?'Verbinden …':ended?'K.O.':'Runde '+s.round)}</strong></div>}
 </section>
}

export default function Team({fighter,name,exit,muted,initial,popup,friends}:{initial:Session|null;popup:React.ReactNode;friends:Buddy[];fighter:number;name:string;exit:()=>void;muted:boolean}){
 const [s,set]=useState<Session|null>(initial),[code,change]=useState(''),[nick,rename]=useState(name),[error,warn]=useState(''),[copied,copy]=useState(false);
 const [picks,pick]=useState<string[]|null>(null);
 const auth=useRef({code:initial?.code||'',token:initial?.token||''}),busy=useRef(false);
 useEffect(()=>{change(new URLSearchParams(location.search).get('team')||'')},[]);
 async function send(cmd:Cmd){
  const poll=cmd.op==='poll';
  if(!poll&&busy.current)return;
  if(!poll)busy.current=true;
  try{
   const res=await fetch('/api/team',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...auth.current,...cmd}),signal:AbortSignal.timeout(10000)});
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
  const tick=async()=>{await send({op:'poll'});if(alive)timer=setTimeout(tick,1350)};
  timer=setTimeout(tick,950);return()=>{alive=false;clearTimeout(timer)};
 },[s?.code]);
 const quit=()=>{if(s?.phase==='fight'&&s.results[lane]!==null&&!confirm('Teamkampf für alle beenden?'))return;if(s)void send({op:'leave'});exit()};
 const host=s?.slot===0,me=s?.players[s.slot],lane=s?pairing(s,s.slot)[0]:0;
 const settings=(v:Cmd)=>void send({rounds:s?.rounds,power:s?.power,rotate:s?.rotate,...v});
 if(s?.phase==='fight'&&s.results[lane]===null)return <main className="app in-match team-match">
 <Duel key={s.room} s={s} muted={muted} send={send}/>
 <div className="team-strip">A {s.score.join(' : ')} B · {s.round}/{s.rounds} {error}</div>
 <button className="team-stop" onClick={()=>{if(confirm('Teamkampf für alle beenden?'))quit()}}>Beenden</button></main>;
 const free=s?.players.filter(p=>!p).length??0;
 const available=friends.filter(f=>f.accepted&&!s?.accounts?.includes(f.id));
 const pending=available.filter(f=>(s?.invites?.[f.id]??0)>Date.now()).map(f=>f.id);
 const chosen=available.filter(f=>picks?.includes(f.id)).map(f=>f.id);
 const invitedNames=available.filter(f=>pending.includes(f.id)).map(f=>f.username);
 const openPicker=()=>{warn('');pick(pending)};
 return <main className="teams"><section>
 <header><h1>TEAM<span>KAMPF</span></h1>
 {s&&<button onClick={async()=>{try{await navigator.clipboard.writeText(location.origin+'/?team='+s.code);copy(true)}catch{warn('Teile den Code '+s.code)}}}>{s.code} · {copied?'Kopiert':'Link kopieren'}</button>}
 <button onClick={quit}>{s?'Verlassen':'Zurück'}</button></header>
 {!s&&popup}
 {error&&<p role="alert">{error}</p>}
 {!s?<div className="team-entry"><div><h2>Vier Freunde. Zwei Arenen.</h2><p>1 und 2 gegen 3 und 4. Beide Duelle laufen gleichzeitig. Jeder K.o. bringt einen Teampunkt.</p>
 <input aria-label="Spielername" placeholder="Dein Name" value={nick} maxLength={16} onChange={e=>rename(e.target.value)}/>
 <button className="go" onClick={()=>send({op:'create',fighter,name:nick})}>Teamraum erstellen</button></div>
 <div><h2>Einladung erhalten?</h2><input placeholder="Raumcode" aria-label="Teamcode" value={code} maxLength={8} onChange={e=>change(e.target.value.toUpperCase().trim())}/><button disabled={code.length!==8} onClick={()=>send({op:'join',fighter,name:nick,code})}>Team beitreten</button></div></div>:<>
 <div className="lineup">{s.players.map((p,i)=>{const invited=!p&&invitedNames[s.players.slice(0,i).filter(p=>!p).length];return <div key={i}><b>{i<2?'A':'B'}{i+1} · {p?.name||(invited?'Eingeladen':'Offen')} {i===s.slot?'(du)':''}</b>
  {!p&&host&&name&&s.phase==='lobby'&&<button className="slot-invite" onClick={openPicker}>{invited||'+ Einladen'}</button>}
 {p&&<><Portrait id={p.fighter}/><small>{FIGHTERS[p.fighter].name} {p.ready?'✓':''}</small></>}</div>})}</div>
 {s.phase==='lobby'?<>
 {host&&!!free&&name&&<button className="invite-many" onClick={openPicker}>Freunde einladen · {pending.length?pending.length+' eingeladen':free+' Plätze frei'}</button>}
 {host&&!!free&&!name&&<p>Für direkte Einladungen bitte vor dem Erstellen anmelden. Als Gast kannst du den Link teilen.</p>}
 {picks&&free>0&&<div className="team-shade"><div className="team-picker" role="dialog" aria-modal="true" aria-label="Freunde einladen">
 <header><h2>Freunde einladen · {chosen.length}/{free}</h2><button onClick={()=>pick(null)}>Zurück</button></header>
 <p>Wähle bis zu {free} {free===1?'Person':'Personen'}. Einladungen gelten 5 Minuten. Entferne den Haken, um eine Einladung zurückzuziehen.</p>
 {error&&<p role="alert">{error}</p>}
 <div className="team-friends">{available.length?available.map(f=>{
 const checked=chosen.includes(f.id);
 return <button key={f.id} aria-pressed={checked} disabled={!checked&&chosen.length>=free} onClick={()=>pick(checked?chosen.filter(id=>id!==f.id):[...chosen,f.id])}>{f.username} {pending.includes(f.id)?'· Eingeladen':''} {checked?'✓':'+'}</button>
 }):<p>Keine weiteren Freunde verfügbar. Du kannst im Hauptmenü Freunde hinzufügen.</p>}</div>
 <button className="go" disabled={!chosen.length&&!pending.length} onClick={()=>send({op:'invite',ids:chosen})}>{pending.length?'Auswahl speichern':chosen.length===1?'1 Freund einladen':chosen.length+' Freunde einladen'}</button>
 </div></div>}
 <div className="rules">
 <label>Runden<select disabled={!host} value={s.rounds} onChange={e=>settings({op:'settings',rounds:+e.target.value})}>{Array.from({length:20},(_,i)=><option key={i}>{i+1}</option>)}</select></label>
 <label>Gegner<select disabled={!host} value={+s.rotate} onChange={e=>settings({op:'settings',rotate:!!+e.target.value})}><option value="1">Wechselnd</option><option value="0">Fest</option></select></label>
 <label>Start-PP<select disabled={!host} value={s.power} onChange={e=>settings({op:'settings',power:+e.target.value})}>{[0,50,100].map(n=><option key={n}>{n}</option>)}</select></label>
 {host&&<label>Tauschen<select value="" onChange={e=>send({op:'swap',other:+e.target.value})}><option value="">Teams</option><option value="2">2 ↔ 3</option><option value="3">2 ↔ 4</option></select></label>}
 </div>
 <p>1 gegen 3 · 2 gegen 4 {s.rotate?' → danach 1 gegen 4 · 2 gegen 3':''} · 1 Punkt pro Sieg</p>
 <footer><select aria-label="Fighter" value={me?.fighter} onChange={e=>send({op:'pick',fighter:+e.target.value})}>{FIGHTERS.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select>
 <button className="go" onClick={()=>send({op:'ready',ready:!me?.ready})}>{me?.ready?'Bereit ✓':'Ich bin bereit'}</button>
 {host&&<button disabled={!s.players.every(p=>p?.ready)} onClick={()=>send({op:'start'})}>Teamkampf starten</button>}</footer></>:<div className="team-result">
 <h2>Team A　{s.score.join(' : ')}　Team B</h2>
 <p>Runde {s.round}/{s.rounds} · {s.phase==='fight'?'Das andere Duell läuft noch …':s.score[0]===s.score[1]?'Unentschieden':'Team '+(s.score[0]>s.score[1]?'A':'B')+' gewinnt!'}</p>
 {host&&<button onClick={()=>send({op:'reset'})}>Zurück zur Lobby</button>}</div>}
 </>}
 </section></main>
}
