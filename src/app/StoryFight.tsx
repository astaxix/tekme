'use client';
import {arenaMood,worldMood} from '@/lib/story-scenes';
import {Bark} from './Bark';
import {signatures} from '@/lib/story-moves';
import {routeFinish,routes} from '@/lib/bahnhofstrasse';
import {preloadBattle,preloadStreet} from '@/lib/battle-renderer';
import {teamScene} from '@/lib/decks';
import {Portrait} from './ArenaMenu';
import {supplies} from '@/lib/collection';
import {SupplyArt} from './Extras';
import {Chest} from './Loot';
import {useEffect,useRef,useState,type RefObject} from 'react';
import {FIGHTERS} from '@/lib/fighters';
import {journey,trainSite,namedRival,watchType,watchNames,grades,relics,treasure,foes,simulate,sites,waves,type Encounter} from '@/lib/expedition';
import {blankInput,type Input} from '@/lib/engine';
import {nodes} from '@/lib/world-build';

import {adventureArt} from '@/lib/adventure-art';
import {daylight} from '@/lib/daylight';
import {BattleRenderer} from '@/lib/battle-renderer';
import {battleSound} from '@/lib/arena-audio';
import BattleControls from './BattleControls';
import BattleHUD from './BattleHUD';

const keys:Record<string,keyof Input>={arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down',a:'left',d:'right',w:'up',s:'down',j:'punch',k:'kick',l:'block',i:'special',o:'special2',p:'special3',u:'ultra'};
const LAST_HIT=1300;
export default function StoryFight({battle,onLoaded,online,slot,input,muted,host,leave,advance,win,error,home='Zur Lobby'}:{
 home?:string;
 onLoaded:()=>void;battle:Encounter;online:boolean;slot:number;input:RefObject<Input>;muted:boolean;host:boolean;leave:()=>void;
 advance:(next:boolean)=>void;win:()=>void;error:string;
}){
 const ref=useRef<HTMLCanvasElement>(null),latest=useRef(battle);
 latest.current=battle;
 const [hudWorld,setHudWorld]=useState(battle.world);
 const [status,setStatus]=useState('Arena laden …');
 const finish=routeFinish(battle.site);
 const route=battle.world.road?routes[battle.site]:undefined;
 const rival=battle.mode==="endless"?battle.world.players.at(-1)!.character:namedRival(battle.site,battle.wave,battle.mode);
 const guard=watchType(battle.site,battle.wave,battle.mode);
 const self=battle.world.players[slot],site=sites[battle.site];
 useEffect(()=>{
  const canvas=ref.current!,renderer=new BattleRenderer(canvas,battle.world.players.map(p=>p.character),site.id,undefined,undefined,true,true);
  renderer.trainStop=battle.site===trainSite;renderer.watch=guard;const stop=journey.indexOf(battle.site as typeof journey[number]);renderer.mood=battle.mode==='normal'&&stop>=0?worldMood(stop):arenaMood(site.id);renderer.watchSlot=battle.world.players.length-1;
  renderer.localSlot=slot;renderer.bossSite=battle.site;renderer.colors=[...battle.builds.map(m=>m.color),guard===undefined&&rival===undefined?1+battle.site%3:0];
  const observer=new ResizeObserver(()=>renderer.resize());
  observer.observe(canvas);renderer.resize();
  const sound=battleSound();
  let ready=false,last=performance.now(),frame=0,hud=0,clock=0,rewarded=false;
  let source=latest.current,view=online?structuredClone(source):source;
  const background=new Image();background.src=route?.asset??teamScene(site.id);
  if(battle.world.players.some(p=>p.build?.spells.some(v=>v>=4))){
   const art=new Image();art.src="/mastery.webp";
   if(battle.world.players.some(p=>p.character===7))preloadBattle([6],site.id);
  }
  if(route)preloadBattle(route.patrols.map(p=>p.id),site.id);
  let live=true;
  Promise.all([renderer.ready,route&&preloadStreet(battle.site),background.decode().catch(()=>{})]).then(()=>{if(live){ready=true;onLoaded()}});
  const key=(e:KeyboardEvent)=>{const k=keys[e.key.toLowerCase()];if(k){e.preventDefault();input.current[k]=e.type==='keydown'}};
  const clear=()=>{input.current=blankInput()};
  clear();window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',clear);
  let nextLight=0,ended=0;const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(now:number){
   if(now>=nextLight){renderer.sky=daylight();renderer.stageDirty=true;nextLight=now+30000}
   const dt=Math.max(0,Math.min(.08,(now-last)/1000));last=now;
   if(ready){
    if(online&&latest.current!==source){source=latest.current;view=structuredClone(source);clock=0}
    const w=view.world;
    w.players[slot].input={...input.current};
    clock+=dt;
    while(clock>=1/60){
     if(!online||source.waitSince===undefined&&w.tick-source.world.tick<12)simulate(view,1/60);
     clock-=1/60;
    }
    // The last hit plays in slow motion before the result opens.
    const over=source.world.phase==='over';if(!over)ended=0;else if(!ended)ended=now;
    renderer.draw(w,over&&!calm&&now-ended<LAST_HIT?dt*.35:dt);
    const ctx=renderer.ctx;ctx.save();ctx.resetTransform();adventureArt(ctx,view,slot);ctx.restore();sound(w,muted||document.hidden);
    if(now>=hud){
     hud=now+65;
     setHudWorld({...w});
     setStatus(w.phase==='intro'?String(Math.ceil(w.phaseTime)):over?now-ended>(calm?0:LAST_HIT)?'end':'':w.players[slot].hp<=0?'K.O. · Du schaust zu':'');
     if(!online&&!rewarded&&w.phase==='over'&&w.winner===0){rewarded=true;win()}
    }
   }
   frame=requestAnimationFrame(loop);
  }
  frame=requestAnimationFrame(loop);
  return ()=>{live=false;clear();cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',clear)};
 },[battle.id]);
 const item=self.build?.supply;
 const road=hudWorld.road,x=hudWorld.players[slot].x;
 const foe=road?FIGHTERS[hudWorld.players.at(-1)!.character].name:rival!==undefined?FIGHTERS[rival].name:battle.wave===waves(battle.site,battle.mode)?foes[battle.site]:watchNames[guard??0];
 const loot=treasure(battle.id,battle.difficulty,battle.mode);
 const won=battle.world.winner===0,more=won&&battle.wave<waves(battle.site,battle.mode);
 return <main className="app in-match team-match"><section className="match-screen">
  <canvas ref={ref} className="game-canvas" aria-label="Storykampf"/>
  <BattleHUD characters={[self.character,site.boss]} names={['DU','GEGNER']} world={hudWorld} localSlot={slot}
    story={{wave:battle.wave,foe}}/>
  {road&&route&&hudWorld.phase==='fight'&&<div className="road-meter"><span>{route.name(x)}　·　{road.index+1}/{route.patrols.length}　·　{road.index===route.patrols.length-1&&road.alert?foe+' besiegen':route.goal+' →'}</span><div className="road-track">
    <progress max={finish-740} value={Math.max(0,x-740)}/>
    {hudWorld.players.slice(0,battle.ids.length).map((player,i)=>player.hp>0&&
     <i key={i} className={slot===i?'mine':''} style={{left:Math.max(0,Math.min(100,(player.x-740)*100/(finish-740)))+'%'}}/>)}
   </div></div>}
  <button className="quest-exit" onClick={leave}>Verlassen</button>
  {!status&&!!item&&!battle.used?.includes(slot)&&<button className="field-use" title={supplies[item-1][1]} onClick={()=>{input.current.supply=true}}><SupplyArt i={item-1}/>{supplies[item-1][0]}</button>}
  {rival!==undefined&&!road&&<Bark world={hudWorld} rival={rival} own={slot}/>}
  {!status&&<BattleControls spells={self.build?.spells} spellNames={self.build?.spells.map(i=>i>=4?signatures[self.character]?.[i-4]?.[0]??'':i?nodes[21+i][0]:'')} input={input} character={self.character} energy={hudWorld.players[slot].energy} scale={1} opacity={.83} disabled={false}/>}
  {status==='end'?<div className="quest-shade"><article className={won?"quest-box prize":"quest-box"}>
    <small>{site.name} · {battle.wave} / {battle.mode==='endless'?'∞':waves(battle.site,battle.mode)}</small><h2>{won?more?'Raum geschafft':'Sieg!':'Niederlage'}</h2>
    {won&&<Chest loot={loot} label={relics[loot]+" · "+grades[loot]}/>}
    <div className={won?'loot-pop':''}>{won&&'◆ '} {won?'Münzen und EP gespeichert.':'Dein bisheriger Fortschritt bleibt erhalten.'}</div>
    {host&&more&&<button onClick={()=>advance(false)}>{home}</button>}
    {host?<button onClick={()=>advance(more)}>{more?'Nächster Raum':home}</button>:<><p>{more?'Ein Mitspieler startet den nächsten Raum …':'Der Kampf ist vorbei.'}</p><button onClick={leave}>{home}</button></>}
  </article></div>:hudWorld.phase==='intro'?<div className="battle-entry" style={{backgroundImage:'linear-gradient(90deg,#0b0a19f5,#11102040),url('+teamScene(site.id)+')'}}>
   <div><small>RAUM {battle.wave}　 /　 {battle.ids.length} SPIELER</small><h2>{route?.title??site.name}</h2><strong>VS　{foe}</strong><p>{status==='Arena laden …'?'Arena laden …':battle.waitSince!==undefined?'Team lädt …':'Kampf in '+Math.ceil(hudWorld.phaseTime)}</p><progress max={2.8} value={2.8-hudWorld.phaseTime}/></div>
   <Portrait id={battle.world.players.at(-1)!.character}/>
  </div>:status&&<div className="round-call"><small>{battle.mode==='endless'?site.name:site.title} · {battle.wave}/{battle.mode==='endless'?'∞':waves(battle.site,battle.mode)}</small><strong>{status}</strong></div>}
  {error&&<div className="quest-warning">{error}</div>}
 </section></main>;
}
