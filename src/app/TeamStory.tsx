'use client';
import {useEffect,useRef,useState} from 'react';
import {daylight} from '@/lib/daylight';
import {FIGHTERS} from '@/lib/fighters';
import {ARENAS} from '@/lib/arenas';
import {blankInput} from '@/lib/engine';
import {sites,keys,starter,level,earn,locked,price,encounter,reward,waves,type Save,type Member,type Party,type Encounter} from '@/lib/expedition';
import {Portrait} from './ArenaMenu';
import StoryTown from './StoryTown';
import StoryFight from './StoryFight';
import './team-story.css';

type Connection={code:string;token:string;id:string};
type Panel='map'|'group'|'journal'|'hero'|number;
type Command={op:string;site?:number;battle?:string};
const jobs=[
 [0,'Nimm am Bahnhof das verschlossene Paket entgegen.'],
 [2,'Bring das Paket zum Express. Der Kurier wartet vor dem Lokal.'],
 [3,'Hol beim Eiscafé den Brief für die Villa ab.'],
 [4,'Gib den Brief an der Villa ab.'],
 [5,'Hol den Pokal auf dem Schulhof der IGS ab.'],
 [1,'Bring den Pokal zur Grundschule.']
] as const;
function read(key:string):Save|null{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}}
export default function TeamStory({account,name,muted,exit,onFight}:{account?:string;name?:string;muted:boolean;exit:()=>void;onFight:(v:boolean)=>void}){
 const [sky,setSky]=useState(()=>daylight());
 useEffect(()=>{
  const refresh=()=>setSky(daylight());
  const timer=setInterval(refresh,30000);
  document.addEventListener('visibilitychange',refresh);
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',refresh)};
 },[]);
 const storage='tekme-town-v1-'+(account||'guest');
 const [save,setSave]=useState<Save|null>(()=>read(storage)),record=useRef(save);
 const [panel,setPanel]=useState<Panel>('map'),[focus,setFocus]=useState<number|null>(null);
 const [error,warn]=useState(''),[info,tell]=useState('');
 const [solo,setSolo]=useState<Encounter>(),[party,setParty]=useState<Party>();
 const [conn,connect]=useState<Connection>(),[code,setCode]=useState(''),[busy,wait]=useState(false);
 const input=useRef(blankInput()),ready=useRef(false),command=useRef<Command|null>(null);
 const battle=party?.battle||solo,host=!conn||party?.members[0]?.id===conn.id;
 const slot=conn&&battle?battle.ids.indexOf(conn.id):0;
 const me=party?.members.find(m=>m.id===conn?.id);
 function persist(){
  if(!record.current)return;
  try{localStorage.setItem(storage,JSON.stringify(record.current))}
  catch{warn('Speichern fehlgeschlagen. Prüfe deinen Browserspeicher.')}
 }
 function commit(s:Save){record.current=s;setSave(s);persist()}
 function member():Member{
  const s=record.current!;
  return {id:conn?.id||'solo',name:name||FIGHTERS[s.fighter].name,level:level(s.xp[s.fighter])+s.boost,fighter:s.fighter,x:s.x,y:s.y,last:Date.now(),ready:ready.current};
 }
 function message(text:string){tell(text);setTimeout(()=>tell(v=>v===text?'':v),3500)}
 useEffect(()=>{
  let prev='';
  const timer=setInterval(()=>{const s=record.current;if(s&&prev!==s.x+':'+s.y){prev=s.x+':'+s.y;persist()}},1100);
  addEventListener('pagehide',persist);
  return ()=>{clearInterval(timer);removeEventListener('pagehide',persist);persist()};
 },[]);
 useEffect(()=>{onFight(!!battle);return ()=>onFight(false)},[!!battle,onFight]);
 async function send(cmd:Command,connection?:Connection){
  const res=await fetch('/api/expedition',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...member(),...connection,code:connection?.code||code,...cmd,input:input.current}),signal:AbortSignal.timeout(7000)});
  const data=await res.json();
  if(!res.ok)throw Object.assign(Error(data.error),{status:res.status});
  return data as Connection&{room:Party};
 }
 async function enter(op:'create'|'join'){
  wait(true);warn('');ready.current=false;
  try{
   const {room,...session}=await send({op});
   connect(session);setParty(room);setPanel('group');
  }catch(e){warn((e as Error).message)}finally{wait(false)}
 }
 function disconnect(){
  persist();command.current=null;ready.current=false;
  if(conn)navigator.sendBeacon('/api/expedition',JSON.stringify({...conn,op:'leave'}));
  connect(undefined);setParty(undefined);setSolo(undefined);setPanel('map');warn('');
 }
 useEffect(()=>{
  if(!conn)return;
  let alive=true,timer=0;
  const session=conn;
  const quit=()=>navigator.sendBeacon('/api/expedition',JSON.stringify({...session,op:'leave'}));
  addEventListener('pagehide',quit);
  async function poll(){
   const cmd=command.current||{op:'sync'};
   let delay=600;
   try{
    const {room}=await send(cmd,session);
    if(!alive)return;
    if(command.current===cmd)command.current=null;
    for(const drop of room.loot||[])if(drop.ids.includes(session.id)){
     const prev=record.current!,next=reward(prev,drop.id,drop.site,drop.wave);
     if(prev!==next)commit(next);
    }
    if(room.battle){setPanel('map');ready.current=false;delay=room.battle.world.phase==='over'?380:55}
    else if(cmd.op==='start')message('Alle Mitspieler müssen bereit sein.');
    setParty(room);warn('');
   }catch(e){
    if(!alive)return;
    if([404,409].includes((e as {status:number}).status||0)){disconnect();message('Gruppe beendet · Spielstand gespeichert');return}
    warn('Verbindung unterbrochen · Neuer Versuch …');delay=1000;
   }
   if(alive)timer=window.setTimeout(poll,delay);
  }
  void poll();
  return ()=>{alive=false;clearTimeout(timer);removeEventListener('pagehide',quit)};
 },[conn]);
 function select(id:number){
  if(!save)return commit(starter(id));
  const owned=Object.hasOwn(save.xp,id);
  if(!owned&&save.coins<price(id))return;
  commit({...record.current!,fighter:id,xp:{...save.xp,[id]:save.xp[id]??0},coins:save.coins-(owned?0:price(id))});
  setPanel('map');
 }
 function navigate(i:number){setFocus(i);setPanel('map')}
 function visit(i:number){setFocus(null);setPanel(i)}
 function start(site:number){
  if(conn)command.current={op:'start',site};
  else setSolo(encounter([member()],site,1,crypto.randomUUID(),Date.now()));
  setPanel('map');
 }
 if(battle&&slot>=0)return <StoryFight key={battle.id} battle={battle} input={input} online={!!conn} muted={muted} host={host} slot={slot} error={error}
  leave={disconnect} win={()=>commit(reward(record.current!,battle.id,battle.site,battle.wave))}
  advance={next=>{
   if(conn)command.current={op:next?'next':'back',battle:battle.id};
   else setSolo(next?encounter([member()],battle.site,battle.wave+1,crypto.randomUUID(),Date.now()):undefined);
  }}/>;
 const site=typeof panel==='number'?sites[panel]:undefined;
 const job=jobs[save?.job??0];
 const goal=save?[0,1,2,7].find(id=>!save.done.includes(id))??-1:0;
 const owned=save?.fighter??0,xp=save?.xp[owned]??0;
 function back(){if(panel==='map'||!save){disconnect();exit()}else setPanel('map')}
 return <main className="story-town" style={{"--sky":"linear-gradient("+sky.join(",")+")"} as React.CSSProperties}>
 {save&&panel==='map'&&<StoryTown start={record.current!} players={party?.members.filter(m=>m.id!==conn?.id)??[]} focus={focus} goal={goal}
   visit={visit} move={({x,y})=>{record.current={...record.current!,x,y}}}/>}
 <header className="town-head">
  <button onClick={back}>{panel==='map'||!save?'‹ Home':'‹ Karte'}</button>
  {save?<><button onClick={()=>setPanel('hero')}>{FIGHTERS[owned].name} · Lv. {level(xp)} <i>{save.coins} Münzen</i></button>
   <button onClick={()=>setPanel('journal')}>Aufträge</button>
   <button onClick={()=>setPanel('group')}>{party?'Team '+party.members.length+'/4':'Gruppe'}</button></>:<b>TEAM STORY / SPRENDLINGEN</b>}
 </header>
 {save&&panel==='map'&&<button className="town-task" onClick={()=>setPanel('journal')}>{goal===-1?'Die Uhr läuft wieder':sites[goal].title} · {save.done.length}/8</button>}
 {(panel!=='map'||!save)&&<div className="town-overlay"><article className="quest-box">
 {(!save||panel==='hero')&&<>
  <small>{save?'MEINE CREW · '+xp+' EP · '+save.coins+' MÜNZEN':'KAPITEL 01 · SPRENDLINGEN'}</small>
  <h2>{save?'Kämpfer wechseln':'Wähle deinen Startcharakter'}</h2>
  <p>{save?'Jede Stufe bringt 5 Leben bis zum Bonuslimit. Antippen zum Auswählen oder Kaufen.':'Die erste Wahl ist gratis. Verdiene Story-Münzen für weitere Kämpfer. Dein Fortschritt wird in diesem Browser gespeichert.'}</p>
  <div className="town-grid">{FIGHTERS.map(f=>{
   const cost=save&&!Object.hasOwn(save.xp,f.id)?price(f.id):0;
   return <button key={f.id} disabled={!!save&&cost>save.coins} aria-pressed={save?.fighter===f.id} onClick={()=>select(f.id)}>
    <Portrait id={f.id}/><span>{f.name}<i>{!save?'Gratis':cost?cost+' Münzen':'Lv. '+level(save.xp[f.id])}</i></span>
   </button>
  })}</div>
 </>}
 {save&&panel==='group'&&<>
  <small>KOOP · 1 BIS 4 SPIELER</small><h2>{conn?'Raum '+conn.code:'Zusammen spielen'}</h2>
  {!conn?<><p>Erstelle eine Gruppe oder gib den Raumcode deiner Freunde ein. Solo kannst du direkt auf der Karte losziehen.</p>
   <button disabled={busy} onClick={()=>enter('create')}>Gruppe erstellen</button>
   <input aria-label="Raumcode" value={code} placeholder="Raumcode" maxLength={8} onChange={e=>setCode(e.target.value.toUpperCase().trim())}/>
   <button disabled={busy||code.length!==8} onClick={()=>enter('join')}>Beitreten</button></>:<>
    <p>Teile den Code. Die Leitung startet den Kampf für alle, sobald alle bereit sind. Auf der Karte bewegt ihr euch frei.</p>
    {party?.members.map((m,i)=><div className="town-row" key={m.id}><b>{m.name} · Lv. {m.level}</b><span>{!i?'Leitung':m.ready?'Bereit':'Erkundet'}</span></div>)}
    {!host&&<button onClick={()=>{ready.current=!me?.ready;setPanel('map')}}>{me?.ready?'Bereit zurücknehmen':'Bereit für Kampf'}</button>}
    <button onClick={()=>setPanel('map')}>Zur Karte</button>
    <button onClick={disconnect}>Gruppe verlassen</button>
   </>}
 </>}
 {save&&panel==='journal'&&<>
   <small>SPRENDLINGEN / {save.wins} SIEGE · {save.keys.length}/3 SCHLÜSSEL</small>
   <h2>{goal<0?'Der Zug fährt wieder':'Der verschwundene Zug'}</h2>
   <p>{goal<0?'Die Bahnhofsuhr springt auf 03:18. Entdecke die restlichen Orte und level deine Crew.':'Drei Fahrplanstücke führen zum Drachen im Bistro. Tippe auf einen Ort, um dorthin zu laufen.'}</p>
   {job&&<button onClick={()=>navigate(job[0])}>Kurier · {job[1]}</button>}
   <div className="town-list">{sites.map((s,i)=><button onClick={()=>navigate(i)} key={s.id}>
    <img alt="" src={ARENAS[s.id].asset}/><span>{s.name}<i>{save.done.includes(i)?'✓ '+s.item:s.title}</i></span>
   </button>)}</div>
   {keys.map((k,i)=>!save.keys.includes(i)&&<button key={k.name} onClick={()=>navigate(8+i)}>◆ {k.name}</button>)}
   <p>Automatisch auf diesem Gerät gespeichert · {save.boost} Bonusstufen durch Ausrüstung</p>
 </>}
 {save&&typeof panel==='number'&&(site?<>
   <div className="quest-cover" style={{backgroundImage:'linear-gradient(transparent,#140e1d),url('+ARENAS[site.id].asset+')'}}><small>{site.name} · {waves(panel)} {waves(panel)>1?'Räume':'Duell'}</small><h2>{site.title}</h2></div>
   <p>{site.story}</p>
   {job&&job[0]===panel&&<button onClick={()=>{commit({...earn(record.current!,65,55),job:save.job+1});message('+65 EP · +55 Münzen');setPanel('map')}}>{job[1]}</button>}
   {locked(save,panel)?<p>{locked(save,panel)}</p>:host?<button disabled={!!party?.members.some((m,i)=>i>0&&!m.ready)} onClick={()=>start(panel)}>
    {party?.members.some((m,i)=>i>0&&!m.ready)?'Warte auf Bereitschaft …':waves(panel)>1?'Dungeon betreten':'Duell starten'}</button>:<button onClick={()=>setPanel('group')}>Bereitschaft in der Gruppe</button>}
   <p>Boss · {FIGHTERS[site.boss].name}　/　{save.done.includes(panel)?'✓ '+site.item:'Beute · '+site.item}</p>
   {save.done.includes(panel)&&save.boost<save.done.length&&<button onClick={()=>commit({...record.current!,boost:save.done.length})}>Alle Fundstücke anlegen (+5 LP pro Stück)</button>}
  </>:<>
   <small>GEHEIMNIS · {keys[panel-8].name}</small><h2>Goldener Schlüssel</h2>
   {save.keys.includes(panel-8)?<p>Schon gefunden. Du hast {save.keys.length} von 3 Schlüsseln.</p>:<button onClick={()=>{commit({...earn(record.current!,40,30),keys:[...save.keys,panel-8]});setPanel('map');message('Schlüssel gefunden · +40 EP')}}>Schlüssel nehmen</button>}
  </>)}
 </article></div>}
 {(error||info)&&<div className="quest-warning">{error||info}</div>}
 </main>;
}
