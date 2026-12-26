'use client';
import {useEffect,useRef,useState} from 'react';
import {routes} from '@/lib/bahnhofstrasse';
import {daylight} from '@/lib/daylight';
import {WorldKit} from './WorldKit';
import {normalize,points,spentPoints} from '@/lib/world-build';
import {THIRD} from '@/lib/special-three';
import {FIGHTERS} from '@/lib/fighters';
import {ARENAS} from '@/lib/arenas';
import {blankInput} from '@/lib/engine';
import {sites,keys,starter,level,earn,locked,price,encounter,reward,waves,type Save,type Member,type Party,type Encounter} from '@/lib/expedition';
import {Portrait} from './ArenaMenu';
import {BookOpen,Envelope,TreeStructure,ShieldStar,UsersThree} from '@phosphor-icons/react';
import {talents,foes,difficulties,CALL_TIME,type Mode} from '@/lib/expedition';
const dock=[['story','Story',BookOpen],['journal','Aufträge',Envelope],['gear','Ausrüstung',ShieldStar],['skills','Fähigkeiten',TreeStructure],['group','Gruppe',UsersThree]] as const;
import StoryFight from './StoryFight';
import './team.css';
import './team-story.css';
import {Merchant} from './Merchant';
import TownMap,{type TownAction} from './TownMap';
import {arrive,bottlesFound,collect,eventSite,goalPlace,townName,type Place} from '@/lib/town';
import {Journey} from './Journey';
import {clock,finishRace,medal,medalColors,medalNames,races} from '@/lib/race';
import {cleanStreet} from '@/lib/street';
import {journey,journeyStep,trainSite} from '@/lib/expedition';
import './world-kit.css';

type Connection={code:string;token:string;id:string};
type Panel='map'|typeof dock[number][0]|'mainz'|'endless'|'hero'|'shop'|number;
type Command={deadline?:number;public?:boolean;code?:string;mode?:Mode;difficulty?:number;op:string;site?:number;battle?:string;call?:string;join?:boolean};
const jobs=[
 [0,'Nimm am Bahnhof das verschlossene Paket entgegen.'],
 [2,'Bring das Paket zum Express. Der Kurier wartet vor dem Lokal.'],
 [3,'Hol beim Eiscafé den Brief für die Villa ab.'],
 [4,'Gib den Brief an der Villa ab.'],
 [5,'Hol den Pokal auf dem Schulhof der IGS ab.'],
 [1,'Bring den Pokal zur Grundschule.']
] as const;
function loadTree(save:Save|null,key:string){
 if(!save)return null;
 const over=Object.entries(save.loadouts??{}).filter(([id,b])=>spentPoints(b)>points(level(save.xp[Number(id)])));
 if(over.length){
  try{localStorage.setItem(key+'-before-ring-prices',JSON.stringify(save))}catch{}
  for(const [id,b] of over){
   const lv=level(save.xp[Number(id)]);
   save.loadouts![Number(id)]=normalize(b,lv);
  }
 }
 return cleanStreet(save);
}
// The server reports the time left on every poll. The bar needs the value from the first one.
let seen={id:'',left:0};
function first(id:string,left:number){if(seen.id!==id)seen={id,left};return seen.left}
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
 const [save,setSave]=useState<Save|null>(()=>loadTree(read(storage),storage)),record=useRef(save);
 const [solo,setSolo]=useState<Encounter>(),[party,setParty]=useState<Party>();
 const [conn,connect]=useState<Connection>(),[code,setCode]=useState(''),[busy,wait]=useState(false);
 const step=save?journeyStep(save):0;
 const goal=journey[step]??-1;
  const mainz=step>journey.indexOf(trainSite);

 // Everything opens on top of the map and closes back to it.
 const [panel,setPanel]=useState<Panel>('map');
 const [mode,setMode]=useState<Mode>('normal'),[difficulty,setDifficulty]=useState(0);
 const [error,warn]=useState(''),[info,tell]=useState('');
 const input=useRef(blankInput()),command=useRef<Command|null>(null),loaded=useRef('');
 // The group fight counts only for those who joined it and have not left.
 const [fled,flee]=useState(''),[asking,ask]=useState(false);
 const mine=(room?:Party)=>{const b=room?.battle,i=b&&conn?b.ids.indexOf(conn.id):-1;return b&&i>=0&&!b.left?.includes(i)&&b.id!==fled?b:undefined};
 const battle=mine(party)||solo;
 const slot=conn&&battle&&battle!==solo?battle.ids.indexOf(conn.id):0;
 const lead=!conn||battle===solo||party?.members.find(m=>battle?.ids.includes(m.id)&&!battle.left?.includes(battle.ids.indexOf(m.id)))?.id===conn.id;
 const call=party?.call,called=call&&conn&&!call.yes.includes(conn.id)&&!call.no.includes(conn.id);
 const away=useRef(false);away.current=!!solo;const rides=useRef(false);
 useEffect(()=>{
  // Nobody has to wait for a member who is busy with a fight of their own.
  if(call&&called&&solo)command.current={op:'answer',call:call.id,join:false};
 },[call?.id,!!solo]);
 function persist(){
  if(!record.current)return;
  try{localStorage.setItem(storage,JSON.stringify(record.current))}
  catch{warn('Speichern fehlgeschlagen. Prüfe deinen Browserspeicher.')}
 }
 const [loading,setLoading]=useState(!!account),[cloud,setCloud]=useState(account?'Lade Spielstand …':'Auf diesem Gerät');
 const revision=useRef(-1),writing=useRef(false);
 async function upload(){
  if(!account||writing.current||revision.current<0||!record.current)return;
  writing.current=true;
  setCloud('Speichern …');
  try{
   while(record.current){
    const data:Save=record.current;
    const res=await fetch('/api/adventure',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({owner:account,rev:revision.current,data})});
    if(res.status===409){revision.current=-1;setCloud('Anderer Spielstand online · lokaler Stand gesichert');return}
    if(!res.ok)throw Error();
    revision.current=(await res.json()).rev;
    if(data===record.current){
     localStorage.removeItem(storage+'-pending');
     setCloud('Im Konto gespeichert');break;
    }
    localStorage.setItem(storage+'-pending',String(revision.current));
   }
  }catch{setCloud('Nur lokal gespeichert')}
  finally{writing.current=false}
 }
 useEffect(()=>{
  if(!account)return;
  let live=true;
  fetch('/api/adventure',{signal:AbortSignal.timeout(6000)}).then(async res=>{
   if(!res.ok)throw Error();
   const row=await res.json();
   if(!live||row.owner!==account)return;
   revision.current=row.rev??0;
   const pending=localStorage.getItem(storage+'-pending');
   if(record.current&&(!row.data||pending===String(revision.current)))void upload();
   else if(row.data){
    if(pending&&record.current)localStorage.setItem(storage+'-backup',JSON.stringify(record.current));
    record.current=loadTree(row.data,storage);setSave(row.data);persist();localStorage.removeItem(storage+'-pending');
    setCloud('Im Konto gespeichert');
   }else setCloud('Konto verbunden');
  }).catch(()=>{if(live)setCloud('Offline · nur lokal')}).finally(()=>{if(live)setLoading(false)});
  return ()=>{live=false};
 },[account]);
 function commit(s:Save){
  record.current=s;setSave(s);persist();
  if(account){
   try{localStorage.setItem(storage+'-pending',String(revision.current))}catch{}
   void upload();
  }
 }
 function member():Member{
  const s=record.current!;
  return {build:normalize(s.loadouts?.[s.fighter],level(s.xp[s.fighter])),id:conn?.id||'solo',name:name||FIGHTERS[s.fighter].name,level:level(s.xp[s.fighter])+s.boost,color:s.colors?.[s.fighter],skill:s.skills?.[s.fighter],path:s.paths?.[s.fighter],relic:(s.equipped?.[s.fighter]??-1)+1,talent:s.talents?.[s.fighter]??0,fighter:s.fighter,x:s.town?.[0]??0,y:s.town?.[1]??0,last:Date.now(),ready:false,solo:away.current,ride:rides.current};
 }
 function message(text:string){tell(text);setTimeout(()=>tell(v=>v===text?'':v),3500)}
 useEffect(()=>{
  addEventListener('pagehide',persist);
  return ()=>{removeEventListener('pagehide',persist);persist()};
 },[]);
 useEffect(()=>{onFight(!!battle);return ()=>onFight(false)},[!!battle,onFight]);
 async function send(cmd:Command,connection?:Connection){
  const res=await fetch('/api/expedition',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...member(),...connection,code:connection?.code||code,...cmd,loaded:loaded.current,input:input.current}),signal:AbortSignal.timeout(7000)});
  const data=await res.json();
  if(!res.ok)throw Object.assign(Error(data.error),{status:res.status});
  return data as Connection&{room:Party};
 }
 async function enter(op:'create'|'join'|'search'){
  wait(true);warn('');
  try{
   const open=op==='search'?(await (await fetch('/api/expedition',{signal:AbortSignal.timeout(6000)})).json()).code:null;
   const {room,...session}=await send(op==='search'?open?{op:'join',code:open}:{op:'create',public:true}:{op});
   connect(session);setParty(room);setPanel(room.members.length>1?'map':'group');
  }catch(e){warn((e as Error).message)}finally{wait(false)}
 }
 function disconnect(){
  persist();command.current=null;ask(false);
  if(conn)navigator.sendBeacon('/api/expedition',JSON.stringify({...conn,op:'leave'}));
  connect(undefined);setParty(undefined);setSolo(undefined);warn('');
 }
 useEffect(()=>{
  if(!conn)return;
  let alive=true,timer=0;
  const session=conn;
  const quit=()=>navigator.sendBeacon('/api/expedition',JSON.stringify({...session,op:'leave'}));
  addEventListener('pagehide',quit);
  async function poll(){
   const cmd=command.current||{op:'sync'};
   let delay=380;
   try{
    const {room}=await send(cmd,session);
    if(!alive)return;
    if(command.current===cmd)command.current=null;
    if(cmd.op==='call'){
     ask(false);
     // Somebody else was faster. A running group fight does not stop a fight of your own.
     if(!room.call&&room.battle&&!room.battle.ids.includes(session.id))alone(cmd.site!,cmd.mode!,cmd.difficulty!);
     else if(room.call&&room.call.from!==session.id)message('Ein anderer Kampf wird gerade gestartet.');
    }
    for(const drop of room.loot||[])if(drop.ids.includes(session.id)){
     const prev=record.current!,next=reward(prev,drop.id,drop.site,drop.wave,drop.mode,drop.difficulty);
     if(prev!==next)commit(arrive(next,drop.site,drop.mode));
    }
    const b=room.battle,seat=b?b.ids.indexOf(session.id):-1;
    if(b&&seat>=0&&!b.left?.includes(seat)){setPanel('map');delay=b.world.phase==='over'?380:55}
    else if(room.call)delay=200;
    setParty(room);warn('');
   }catch(e){
    if(!alive)return;
    if([404,409].includes((e as {status:number}).status||0)){disconnect();message('Gruppe beendet · Spielstand gespeichert');setPanel('map');return}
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
 function navigate(i:number){setMode('normal');setPanel(i)}
 function alone(site:number,kind:Mode,hard:number){setSolo(encounter([member()],site,1,crypto.randomUUID(),Date.now(),kind,hard))}
 function start(site:number,kind:Mode=mode){
  const hard=kind==='roam'?Math.min(3,Math.floor(level(record.current!.xp[record.current!.fighter])/15)):difficulty;
  if(conn&&party&&party.members.length>1&&!party.battle&&!party.call){command.current={op:'call',site,mode:kind,difficulty:hard};ask(true)}
  else if(party?.call)message('Beantworte zuerst die Anfrage deiner Gruppe.');
  else alone(site,kind,hard);
  setPanel('map');
 }
 function answer(join:boolean){if(call)command.current={op:'answer',call:call.id,join};if(join)setPanel('map')}
 const waiting=asking||!!call&&!!conn&&call.yes.includes(conn.id);
 const title=(site:number,kind:Mode)=>kind==='roam'?foes[site]:kind==='endless'?'Endlos':{world:'Weltboss · ',daily:'Kopfgeld · ',raid:'Raid · ',normal:''}[kind]+(kind==='normal'?routes[site]?.title??sites[site].title:foes[site]);
 if(loading)return <main className="story-town"><div className="quest-warning">Lade Spielstand …</div></main>;
 const out=()=>{
  if(battle&&battle!==solo){command.current={op:'flee',battle:battle.id};flee(battle.id)}
  persist();setSolo(undefined);setPanel('map');
 };
 if(battle&&slot>=0)return <StoryFight onLoaded={()=>{loaded.current=battle.id}} key={battle.id} battle={battle} input={input} online={battle!==solo} muted={muted} host={lead} slot={slot} error={error}
  leave={out} home="Zur Karte" win={()=>commit(arrive(reward(record.current!,battle.id,battle.site,battle.wave,battle.mode,battle.difficulty),battle.site,battle.mode))}
  advance={next=>{
   if(!next)out();
   else if(battle!==solo)command.current={op:'next',battle:battle.id};
   else setSolo(encounter([member()],battle.site,battle.wave+1,crypto.randomUUID(),Date.now(),battle.mode,battle.difficulty,battle));
  }}/>;
 const site=typeof panel==='number'?sites[panel]:undefined;
 const job=jobs[save?.job??0];
 const owned=save?.fighter??0,xp=save?.xp[owned]??0;
 function here(p:Place):TownAction[]{
  if(!save)return [];
  if(p.key!==undefined)return [{label:'Schlüssel suchen',main:true,run:()=>navigate(sites.length+p.key!)}];
  if(p.shop)return [{label:'Laden betreten',main:true,run:()=>setPanel('shop')}];
  const list:TownAction[]=[];
  if(goalPlace(goal)===p.id)list.push({label:'Story: '+(goal===trainSite?'Zum Gleis':routes[goal]?.title??sites[goal].title),main:true,run:()=>setPanel('story')});
  for(const i of p.sites)if(i!==goal)list.push({label:routes[i]?.title??sites[i].title,run:()=>navigate(i)});
  if(job&&p.sites.includes(job[0]as never)&&job[0]===goal)list.push({label:'Kurierauftrag',run:()=>navigate(job[0])});
  if(p.event)list.push({label:{world:'Weltboss',daily:'Kopfgeld',raid:'Raid'}[p.event],run:()=>{setMode(p.event!);setPanel(eventSite(p.event!))}});
  if(p.endless)list.push({label:'Endlos',run:()=>setPanel('endless')});
  if(p.id==='bahnhof')list.push({label:'Zug nach Mainz',run:()=>setPanel('mainz')});
  return list;
 }
 function back(){if(panel==='map'||!save){disconnect();exit()}else setPanel('map')}
 const free=save?points(level(xp))-spentPoints(normalize(save.loadouts?.[owned],level(xp))):0;
 const others=party?.members.filter(m=>m.id!==conn?.id).map(m=>({...m,busy:m.solo||!!party.battle&&party.battle.ids.includes(m.id)&&!party.battle.left?.includes(party.battle.ids.indexOf(m.id))}))??[];
 return <main className="story-town" data-map={panel==='map'&&!!save} style={{"--sky":"linear-gradient("+sky.join(",")+")"} as React.CSSProperties}>
 {save&&<TownMap save={save} name={name||FIGHTERS[owned].name} others={others} goal={goalPlace(goal)}
   mark={goal===-1?'':routes[goal]?.title??sites[goal].title} courier={job?.[0]} found={save.keys} bottles={bottlesFound(save)} actions={here}
   paused={panel!=='map'||waiting} truce={!!call} fight={site=>start(site,'roam')}
   collect={i=>{
    const next=collect(record.current!,i);if(next===record.current)return;
    commit(next);const n=bottlesFound(next).toString(2).replaceAll('0','').length;
    message(n===12?'Alle 12 Pfandflaschen gefunden · +165 Münzen':'Pfandflasche '+n+'/12 · +15 Münzen');
   }}
   muted={muted} race={(i,ms)=>{const {save:next,coins,best}=finishRace(record.current!,i,ms);if(best)commit(next);return {coins,best}}}
   walk={(town,ride)=>{rides.current=ride;if(record.current)record.current={...record.current,town}}}
   leave={town=>{if(!record.current)return;record.current={...record.current,town};setSave(record.current);persist()}}/>}
 <header className="town-head">
  <button onClick={back}>{panel==='map'||!save?'‹ Menü':'‹ Karte'}</button>
  {save?<button className="town-hero" onClick={()=>setPanel('hero')} aria-label="Meine Crew"><Portrait id={owned}/><span>{FIGHTERS[owned].name} · Lv. {level(xp)}<progress value={level(xp)===100?150:xp%150} max={150}/><i>{save.coins} Münzen</i></span></button>:<b>ONLINE WORLD / SPRENDLINGEN</b>}
 </header>
 {save&&panel==='map'&&<nav className="town-dock" aria-label="Menü">{dock.map(([id,label,Icon])=>
  <button key={id} onClick={()=>setPanel(id)}><Icon weight="fill"/><span>{id==='group'&&party?party.members.length+'/4':label}</span>{id==='skills'&&free>0&&<b>{free}</b>}</button>)}</nav>}
 {save&&call&&called&&!solo&&<div className="town-call" role="alertdialog" aria-label="Mitkämpfen?">
  <Portrait id={party!.members.find(m=>m.id===call.from)?.fighter??0}/>
  <div><small>{party!.members.find(m=>m.id===call.from)?.name} startet einen Kampf</small><b>{title(call.site,call.mode)}</b><span>Mitkämpfen?</span></div>
  <button className="yes" onClick={()=>answer(true)}>Ja</button><button onClick={()=>answer(false)}>Nein</button>
  <i key={call.id} style={{animationDuration:CALL_TIME+'ms',animationDelay:-(CALL_TIME-first(call.id,call.left))+'ms'}}/>
 </div>}
 {save&&waiting&&<div className="town-call" data-wait="true" role="status">
  <div><small>{call?title(call.site,call.mode):'Kampf startet'}</small><b>{call&&call.from!==conn?.id?'Du bist dabei':'Wer kämpft mit?'}</b>
   <span>{party?.members.filter(m=>m.id!==call?.from&&m.id!==conn?.id).map(m=>(call?.yes.includes(m.id)?'✓ ':call?.no.includes(m.id)?'✗ ':'… ')+m.name).join('　')}</span></div>
  {call&&<i key={call.id} style={{animationDuration:CALL_TIME+'ms',animationDelay:-(CALL_TIME-first(call.id,call.left))+'ms'}}/>}
 </div>}
 {save&&(panel==='gear'||panel==='skills')&&<WorldKit key={owned} skills={panel==='skills'} save={save} commit={commit} change={skills=>setPanel(skills?'skills':'gear')}/>}
 {panel!=='gear'&&panel!=='skills'&&(panel!=='map'||!save)&&<div className="town-overlay"><article className="quest-box" data-mission={typeof panel==="number"&&!!site} data-stop={panel==="story"}>
 {save&&panel==='story'&&<Journey fighter={owned} muted={muted} key={step} step={step} reset={()=>{
  if(!record.current)return;
  commit({...record.current,routeVersion:4,step:0});
  message('Story neu gestartet · Bahnhof Sprendlingen');
 }} next={()=>{
  if(goal<0)setPanel('map');
  else navigate(goal);
 }}/>}
 {save&&panel==='endless'&&<>
  <div className="quest-cover" style={{backgroundImage:'linear-gradient(transparent,#140e1d),url(/team-schiller.webp)'}}>
   <small>REKORD · {save.best||0} SIEGE</small><h2>Endlos</h2>
  </div>
  <p>Jede Runde ein anderer Ort und ein neuer Gegner. Pro Runde steigen die Basiswerte um 15 LP und 6 % Angriffsschaden.</p>
  <div className="difficulty">{difficulties.map((d,i)=><button key={d} aria-pressed={difficulty===i} onClick={()=>setDifficulty(i)}>{d}</button>)}</div>
  <button onClick={()=>start(0,'endless')}>Endlos starten →</button>
 </>}
 {save&&panel==='mainz'&&<>
  <small>GLEIS 1 · REGIONALBAHN</small><h2>Zug nach Mainz</h2>
  <p>Wähle deinen Halt und sichere dir die Beute.</p>
  <div className="town-list">{[trainSite,11,12,13,14,21].map(i=>
   <button key={i} onClick={()=>navigate(i)}>
    <img alt="" src={ARENAS[sites[i].id].asset}/><span>{routes[i]?.title??sites[i].name}<i>{save.done.includes(i)?'✓ ':''}{sites[i].title}</i></span>
   </button>)}</div>
 </>}
 {save&&panel==='shop'&&<Merchant save={save} commit={commit}/>}
 {(!save||panel==='hero')&&<>
  <small>{save?'MEINE CREW · '+xp+' EP · '+save.coins+' MÜNZEN':'KAPITEL 01 · SPRENDLINGEN'}</small>
  <h2>{save?'Kämpfer wechseln':'Wähle deinen Startcharakter'}</h2>
  <p>{save?'Jede Stufe bringt 5 Leben bis zum Bonuslimit. Antippen zum Auswählen oder Kaufen.':'Die erste Wahl ist gratis. Verdiene Story-Münzen für weitere Kämpfer. '}</p>
  <div className="town-grid">{FIGHTERS.map(f=>{
   const cost=save&&!Object.hasOwn(save.xp,f.id)?price(f.id):0;
   return <button key={f.id} disabled={!!save&&cost>save.coins} aria-pressed={save?.fighter===f.id} onClick={()=>select(f.id)}>
    <Portrait id={f.id}/><span>{f.name}<i>{!save?'Gratis':cost?cost+' Münzen':'Lv. '+level(save.xp[f.id])}</i></span>
   </button>
  })}</div>
 </>}
 {save&&panel==='hero'&&<details><summary>Farben & Spezialisierung</summary>

  <p>Wähle eine Fähigkeit und ihren Ausbau. Rang {Math.min(5,1+Math.floor(level(xp)/10))} · steigt alle zehn Level bis Rang 5.</p>
  {[FIGHTERS[owned].special,FIGHTERS[owned].special2,THIRD[owned].name].map((t,i)=><button key={i} aria-pressed={(save.skills?.[owned]??0)===i} onClick={()=>commit({...save,skills:{...save.skills,[owned]:i}})}>{t}</button>)}
  <div className="difficulty">{['Basis','Lv. 2 · +3 PP','Lv. 5 · +2 LP','Lv. 10 · +3 Schaden'].map((t,i)=><button key={i} disabled={level(xp)<[1,2,5,10][i]} aria-pressed={(save.paths?.[owned]??0)===i} onClick={()=>commit({...save,paths:{...save.paths,[owned]:i}})}>{t}</button>)}</div>
  <p>Der Bonus gilt pro Rang beim Auslösen. Jeder fünfte schwere Treffer des Teams verursacht 50 % kritischen Zusatzschaden.</p>
  <h2>Farbvarianten</h2>
  {['Original','Lv. 3 · Polar','Lv. 8 · Neon','Lv. 20 · Gold'].map((t,i)=><button disabled={level(xp)<[1,3,8,20][i]} key={i} aria-pressed={(save.colors?.[owned]??0)===i} onClick={()=>commit({...save,colors:{...save.colors,[owned]:i}})}>{t}</button>)}
  <h2>Talent</h2><p>Wähle für diesen Kämpfer einen Bonus. Er wächst mit jedem zehnten Level.</p>
  {talents.map((t,i)=><button key={t} aria-pressed={(save.talents?.[owned]??0)===i} onClick={()=>commit({...save,talents:{...save.talents,[owned]:i}})}>{t}</button>)}
 </details>}
 {save&&panel==='group'&&<>
  <small>KOOP · 1 BIS 4 SPIELER</small><h2>{conn?'Raum '+conn.code:'Zusammen spielen'}</h2>
  {!conn?<><p>Erstelle eine Gruppe oder gib den Raumcode deiner Freunde ein. Ihr lauft zusammen durch die Stadt.</p>
   <button disabled={busy} onClick={()=>enter('create')}>Gruppe erstellen</button>
   <button disabled={busy} onClick={()=>enter('search')}>Öffentlich suchen oder offene Gruppe erstellen</button>
   <input aria-label="Raumcode"  value={code} placeholder="Raumcode" maxLength={8} onChange={e=>setCode(e.target.value.toUpperCase().trim())}/>
   <button disabled={busy||code.length!==8} onClick={()=>enter('join')}>Beitreten</button></>:<>
    <p>{party?.public?'Öffentliche Gruppe · Jeder kann beitreten.':'Teile den Code.'} Jeder kann einen Kampf starten. Die anderen haben 5 Sekunden, um mitzumachen. Ohne Antwort bleiben sie auf der Karte. Blocke 2 Sekunden, um einen Verbündeten einmal pro Raum wiederzubeleben. Blockt zu zweit mit je 50 PP für eine Teamattacke. </p>
    {party?.members.map(m=><div className="town-row" key={m.id}><b>{m.name} · Lv. {m.level}</b><span>{m.id===conn.id?'Du':others.find(o=>o.id===m.id)?.busy?'Im Kampf':'Auf der Karte'}</span></div>)}
    <button onClick={()=>setPanel('map')}>Zur Karte</button>
    <button onClick={disconnect}>Gruppe verlassen</button>
   </>}
 </>}
 {save&&panel==='journal'&&<>
   <small>ONLINE WORLD / {save.wins} SIEGE · {save.keys.length}/3 SCHLÜSSEL</small>
   <h2>Aufträge & Schlüssel</h2>
   {job&&<button onClick={()=>navigate(job[0])}>Kurier · {job[1]}</button>}
   <p>Straßenrennen · Starte sie mit dem Roller am ersten Ort der Strecke.</p>
   <div className="town-races">{races.map((r,i)=><span key={r.name}><b>{r.name}</b>{townName(r.stops[0])}<i style={{color:medalColors[medal(i,save.races?.[i])]}}>{save.races?.[i]?clock(save.races[i])+' · '+(medalNames[medal(i,save.races[i])]??'Keine Medaille'):'Noch nicht gefahren'}</i></span>)}</div>
   <div className="town-list">{[0,1,2].filter(i=>save.done.includes(i)).map(i=><button key={i} onClick={()=>navigate(i)}>{sites[i].name} erneut spielen</button>)}</div>
   {keys.map((k,i)=>!save.keys.includes(i)&&<button key={k.name} onClick={()=>navigate(sites.length+i)}>◆ {k.name}</button>)}
   <p>{cloud} · {save.boost} Bonusstufen durch Ausrüstung</p>
 </>}
 {save&&typeof panel==='number'&&(site?<>
   <div className="quest-cover" style={{backgroundImage:'linear-gradient(transparent,#140e1d),url('+ARENAS[site.id].asset+')'}}><small>{mode==="normal"&&routes[panel]?routes[panel].title:<>{site.name} · {mode==="endless"?"∞":waves(panel,mode)} {waves(panel,mode)>1?'Räume':'Duell'}</>}</small><h2>{site.title}</h2></div>
   <div className="dialogue"><Portrait id={site.boss}/><p><strong>{foes[panel]}</strong><br/>„{['Für den letzten Zug brauchst du mehr als ein Ticket.','Erst wenn die Glocke fällt, gebe ich das Fragment frei.','Dein Paket? Das hab ich längst weitergeschickt.','Die Uhr ist eingefroren. Genau wie du gleich.','Nach Mitternacht gehört die Villa uns.','Den Pokal musst du dir verdienen.','Drei Schlüssel machen dich noch lange nicht reich.','Du willst die Zeit zurückdrehen? Dann versuch es!','Die letzte Runde gehört mir.','Du kennst die Straßen. Aber kennst du noch die Regeln?','Hörst du den Motor? Jetzt geht es los.','Ohne Fahrkarte kommst du hier nicht raus.','Du bist eine Minute zu spät. Schon wieder.','Wer die Maske abnimmt, sieht die Wahrheit.','Diese Stunde gehört mir!','Du willst wissen, was hinten draufsteht? Dann zeig mir, was du kannst!','Den Bon gibt’s nur gegen einen Sieg.','Die Münze gehört mir!','Ich drücke erst wieder auf Play, wenn du gewinnst.','Schau lieber hinter dich.','Endstation für dich!','Bestellung 317? Den Bon musst du dir verdienen.','Der Briefkasten bleibt zu!','Den Hofplan bekommst du nur über mich.'][panel]}“</p></div>
   <p>{mode==='normal'?site.story:mode==='world'?'Weltboss · '+foes[panel]:mode==='daily'?'Kopfgeld · '+foes[panel]:mode==='raid'?'Raid · Fünf Räume':'Endlos · '+site.name}</p>
   {job&&job[0]===panel&&<button onClick={()=>{commit({...earn(record.current!,65,55),job:save.job+1});message('+65 EP · +55 Münzen');setPanel('map')}}>{job[1]}</button>}
   <div className="difficulty">{difficulties.map((d,i)=><button key={d} aria-pressed={difficulty===i} onClick={()=>setDifficulty(i)}>{d}</button>)}</div>
   {mode==='normal'&&locked(save,panel)?<p>{locked(save,panel)}</p>:<button className="fight-now" onClick={()=>start(panel)}>
    {routes[panel]&&mode==='normal'?'Strecke starten':waves(panel,mode)>1?'Dungeon betreten':'Duell starten'}</button>}
   <p>Boss · {panel===0&&mode==='normal'?'Deno · Netto':foes[panel]}　/　{mode==='normal'?save.done.includes(panel)?'✓ '+site.item:'Beute · '+site.item:'Relikttruhe'}</p>
   {save.done.includes(panel)&&save.boost<save.done.length&&<button onClick={()=>commit({...record.current!,boost:save.done.length})}>Alle Fundstücke anlegen (+5 LP pro Stück)</button>}
  </>:<>
   <small>GEHEIMNIS · {keys[panel-sites.length].name}</small><h2>Goldener Schlüssel</h2>
   {save.keys.includes(panel-sites.length)?<p>Schon gefunden. Du hast {save.keys.length} von 3 Schlüsseln.</p>:<button onClick={()=>{commit({...earn(record.current!,40,30),keys:[...save.keys,panel-sites.length]});setPanel('map');message('Schlüssel gefunden · +40 EP')}}>Schlüssel nehmen</button>}
  </>)}
 </article></div>}
 {(error||info)&&<div className="quest-warning">{error||info}</div>}
 </main>;
}
