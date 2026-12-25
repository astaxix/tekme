'use client';
import ItemBar,{itemInput,type Supplies} from './ItemBar';
import type {Bag} from '@/lib/items';
import {useEffect,useRef,useState} from 'react';
import type {SpectatorFeed} from '@/lib/spectator';
import {battleSound,silence,play} from '@/lib/arena-audio';
import {blankInput,createWorld,type Input,step,type World} from '@/lib/engine';
import {createTrainingOpponent} from '@/lib/training-opponent';
import {arenaMood,chapterMood} from '@/lib/story-scenes';
import type {ArenaId} from '@/lib/arenas';
import {BattleRenderer} from '@/lib/battle-renderer';
import type {ArenaNetwork} from '@/lib/network';
import {campaignWorld,CAMPAIGN_STEP,CAMPAIGN_MAX_TICKS,campaignInputMask,campaignRandom,type CampaignRun} from '@/lib/campaign-shop';

const PHYSICS_STEP=CAMPAIGN_STEP,SEND_STEP=1/24,HUD_STEP=1/15;
const QUALITIES=[1,.85,.72] as const;
function hudSignature(w:World){
 let key=`${w.phase}:${w.phase==='intro'&&w.phaseTime>.9}:${w.round}:${w.winner}`;
 for(const p of w.players){
  key+=`:${Math.ceil(p.hp)}:${Math.floor(p.energy)}:${p.wins}:${Math.ceil(p.tempHp)}:${p.holdUntil>w.time||(p.frozenUntil??0)>w.time?p.action:'-'}:${Math.ceil(p.poison)}${Math.ceil(p.hacked)}${Math.ceil(p.haze)}${Number(p.stun>0)}${Math.ceil(p.buff)}${Math.ceil(Math.max(0,p.holdUntil-w.time,(p.frozenUntil??0)-w.time,(p.slowUntil??0)-w.time))}`;
 }
 return key;
}

type Props={looks?:number[];attempt?:string;onBag?:(bag:Bag)=>void;feed?:SpectatorFeed;team?:boolean;watching?:boolean;startKey?:string;guestReady:React.RefObject<string|null>;onStartTimeout:()=>void;arena:ArenaId;characters:[number,number];mode:'training'|'online';host:boolean;network:ArenaNetwork|null;input:React.RefObject<Input>;worldRef:React.RefObject<World|null>;remoteInput:React.RefObject<{input:Input;time:number}>;paused:boolean;muted:boolean;fluid:boolean;onHUD:(w:World)=>void;hats:[boolean,boolean];hands?:[boolean,boolean];campaignStage?:number;campaignSeed?:number;onCampaignWin?:(runs:CampaignRun[])=>void};
export default function GameCanvas(props:Props){
 const [loading,setLoading]=useState<'load'|'peer'|false>('load');
 const kit=useRef<Supplies>({gear:blankInput()});
 const canvas=useRef<HTMLCanvasElement>(null),latest=useRef(props);latest.current=props;
 useEffect(()=>{
  const p=latest.current,renderer=new BattleRenderer(canvas.current!,p.characters,p.arena,p.hats,p.hands);renderer.setAppearances(p.looks??[]);
  renderer.mood=p.campaignStage===undefined?arenaMood(p.arena):chapterMood(p.campaignStage);
  renderer.localSlot=p.watching?-1:p.host?0:1;
  renderer.onSlam=x=>{if(!latest.current.muted&&!document.hidden)play('slam',.8,1,x)};
  if(p.mode==='training'){p.worldRef.current=p.campaignStage===undefined?createWorld(...p.characters):campaignWorld(p.characters[0],p.campaignStage);if(p.campaignSeed===undefined)p.worldRef.current.phaseTime=1.15;}
  const rival=p.mode==='training'?createTrainingOpponent(p.campaignSeed===undefined?undefined:campaignRandom(p.campaignSeed)):null,neutral=blankInput();
  const runs:CampaignRun[]=[];let campaignTicks=0,campaignSubmitted=false;
  if(p.fluid)renderer.setQuality(.72);
  let slow=0,knocked=false,frame=0,last=0,clock=0,simulation=0,sendClock=0,hudClock=0,alive=true,loaded=false;
  let wasPaused=false,stageStarted=false,startTimedOut=false,lastState=-1,lastInput=-1,lastReady='',frames=0,slowFrames=0,steadyWindows=0,qualityIndex=0,lastHUD='',qualityOverride=p.fluid;
  const desktop=!matchMedia('(pointer:coarse)').matches;
  const observer=new ResizeObserver(()=>renderer.resize());observer.observe(canvas.current!);
  renderer.ready.then(()=>{if(alive){loaded=true;setLoading(p.mode==='online'&&p.host&&p.startKey&&p.guestReady.current!==p.startKey?'peer':false);}});
  const sound=battleSound();
  function loop(ms:number){
   if(!alive)return;
   const elapsed=last?Math.max(0,(ms-last)/1000):PHYSICS_STEP;last=ms;
   const real=Math.min(.05,elapsed),v=latest.current;
   // Solo K.O.s run in slow motion. The world still advances in whole ticks, so campaign replays stay valid.
   if(v.mode==='training'&&!renderer.reduced){
    const ended=v.worldRef.current?.phase==='roundover'||v.worldRef.current?.phase==='over';
    if(ended&&!knocked)slow=.95;
    knocked=ended;if(!v.paused)slow=Math.max(0,slow-real);
   }
   const dt=slow>0?real*.28:real,w=v.feed?.sample(dt)??v.worldRef.current;
   if(w){
    const waiting=v.mode==='online'&&v.host&&!!v.startKey&&v.guestReady.current!==v.startKey&&!stageStarted;
    if(loaded&&!waiting&&!stageStarted){stageStarted=true;setLoading(false);}
    if(!stageStarted&&!startTimedOut&&v.mode==='online'&&clock>12){startTimedOut=true;v.onStartTimeout();}
    if(!v.paused&&(v.mode==='training'||v.host)&&stageStarted&&!(v.team&&w.phase==='roundover')){
     simulation+=dt;
     let steps=0;
     const own=itemInput(v.input.current,kit.current,w,0),remote=ms-v.remoteInput.current.time<500?v.remoteInput.current.input:neutral;
     while(simulation+1e-8>=PHYSICS_STEP&&steps<3){
      simulation=Math.max(0,simulation-PHYSICS_STEP);steps++;
      w.players[0].input=own;
      w.players[1].input=rival?rival.input(w):remote;
      if(p.campaignSeed!==undefined&&w.phase!=='over'){
       if(++campaignTicks<=CAMPAIGN_MAX_TICKS){
        const mask=campaignInputMask(own),prev=runs.at(-1);
        if(prev?.[1]===mask)prev[0]++;else runs.push([1,mask]);
       }
      }
      step(w,PHYSICS_STEP);
      if(p.campaignSeed!==undefined&&w.phase==='over'&&w.winner===0&&w.players[0].wins===3&&!campaignSubmitted){
       campaignSubmitted=true;v.onCampaignWin?.(campaignTicks<=CAMPAIGN_MAX_TICKS?runs:[]);
      }
     }
    }else simulation=0;
    clock+=dt;
    if(!v.paused&&!v.watching&&v.mode==='online'){
     sendClock+=dt;
     if(v.host){
      if(((sendClock+1e-8>=SEND_STEP||w.phase==='roundover')&&w.tick!==lastState)||(v.team&&w.phase==='roundover'&&sendClock>=.16)){
       lastState=w.tick;sendClock=Math.max(0,sendClock-SEND_STEP)%SEND_STEP;v.network?.send({type:'state',world:w});
      }
     }else{
      const outgoing=itemInput(v.input.current,kit.current,w,1),pressed=campaignInputMask(outgoing),readyFor=loaded?v.startKey??'':'';
      if(pressed!==lastInput||readyFor!==lastReady||sendClock>=SEND_STEP){
       lastInput=pressed;lastReady=readyFor;sendClock=sendClock>=SEND_STEP?sendClock%SEND_STEP:0;
       v.network?.send({type:'input',input:outgoing,readyFor});
      }
     }
    }else sendClock=0;
    if(qualityOverride!==v.fluid){
     qualityOverride=v.fluid;renderer.setQuality(v.fluid?.72:QUALITIES[qualityIndex]);
     frames=slowFrames=0;
    }
    hudClock+=dt;
    if(hudClock>=HUD_STEP){
     hudClock%=HUD_STEP;
     if(process.env.NODE_ENV==='development'&&canvas.current){const fighter=w.players[v.mode==='online'&&!v.host?1:0];canvas.current.dataset.tech=fighter.tech??fighter.action;canvas.current.dataset.dodge=fighter.dodge?(fighter.dodge.flip?'flip':'slide')+fighter.dodge.dir:'';canvas.current.dataset.fighterX=fighter.x.toFixed(2);canvas.current.dataset.fightPhase=w.phase;if(rival){canvas.current.dataset.rivalX=w.players[1].x.toFixed(2);canvas.current.dataset.rivalAction=w.players[1].action;}}
     const nextHUD=hudSignature(w);
     if(lastHUD!==nextHUD){lastHUD=nextHUD;v.onHUD({...w,players:[{...w.players[0]},{...w.players[1]}]});}
    }
    if(stageStarted)sound(w,v.paused||v.muted||document.hidden);
    if(!v.paused||!wasPaused||renderer.stageDirty)renderer.draw(w,v.paused?0:dt);
    wasPaused=v.paused;
    if(loaded&&!v.fluid&&!v.paused&&w.phase==='fight'&&document.visibilityState==='visible'&&elapsed<.5){
     frames++;if(elapsed>.027)slowFrames++;
     if(frames>=35){
      if(slowFrames>(desktop?11:6)&&qualityIndex<QUALITIES.length-1){renderer.setQuality(QUALITIES[++qualityIndex]);steadyWindows=0;}
      else if(slowFrames<6&&desktop&&qualityIndex>0){
       if(++steadyWindows>=5){renderer.setQuality(QUALITIES[--qualityIndex]);steadyWindows=0;}
      }else steadyWindows=0;
      frames=0;slowFrames=0;
     }
    }
   }else clock+=dt;
   frame=requestAnimationFrame(loop);
  }
  frame=requestAnimationFrame(loop);
  return()=>{alive=false;cancelAnimationFrame(frame);observer.disconnect();silence();};
 },[]);
 return <>{!props.watching&&<ItemBar world={props.worldRef} kit={kit} slot={props.mode==='training'||props.host?0:1} attempt={props.attempt} paused={props.paused} onBag={props.onBag}/>}<canvas ref={canvas} width={1280} height={720} aria-label="TekMe Kampfarena" data-arena={props.arena} data-fluid={props.fluid} data-hats={props.hats.map(Number).join(",")} data-hands={(props.hands??[false,false]).map(Number).join(",")} className="game-canvas"/>{loading&&<div className="arena-loading" role="status"><strong>{loading==='peer'?'WARTE AUF DEINEN FREUND':'DEINE ARENA WIRD VORBEREITET'}</strong><span>{loading==='peer'?'Die Runde beginnt, sobald beide bereit sind.':'Fighter werden geladen …'}</span><i/></div>}</>;
}
