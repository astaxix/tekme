'use client';
import {useEffect,useRef,useState} from 'react';
import {blankInput,createWorld,type Input,step,type World} from '@/lib/engine';
import {createTrainingOpponent} from '@/lib/training-opponent';
import type {ArenaId} from '@/lib/arenas';
import {BattleRenderer} from '@/lib/battle-renderer';
import type {ArenaNetwork} from '@/lib/network';
import {CAMPAIGN_STEP,CAMPAIGN_MAX_TICKS,campaignInputMask,campaignRandom,type CampaignRun} from '@/lib/campaign-shop';

const PHYSICS_STEP=CAMPAIGN_STEP,SEND_STEP=1/24,HUD_STEP=1/15;
const QUALITIES=[1,.85,.72] as const;
function hudSignature(w:World){
 let key=`${w.phase}:${w.phase==='intro'&&w.phaseTime>.9}:${w.round}:${w.winner}`;
 for(const p of w.players){
  key+=`:${Math.ceil(p.hp)}:${Math.floor(p.energy)}:${p.wins}:${Math.ceil(p.tempHp)}:${p.holdUntil>w.time||(p.frozenUntil??0)>w.time?p.action:'-'}:${Number(p.poison>0)}${Number(p.hacked>0)}${Number(p.haze>0)}${Number(p.stun>0)}${Number(p.buff>0)}`;
 }
 return key;
}

type Props={startKey?:string;guestReady:React.RefObject<string|null>;onStartTimeout:()=>void;arena:ArenaId;characters:[number,number];mode:'training'|'online';host:boolean;network:ArenaNetwork|null;input:React.RefObject<Input>;worldRef:React.RefObject<World|null>;remoteInput:React.RefObject<{input:Input;time:number}>;paused:boolean;muted:boolean;fluid:boolean;onHUD:(w:World)=>void;hats:[boolean,boolean];hands?:[boolean,boolean];campaignSeed?:number;onCampaignWin?:(runs:CampaignRun[])=>void};
export default function GameCanvas(props:Props){
 const [loading,setLoading]=useState<'load'|'peer'|false>('load');
 const canvas=useRef<HTMLCanvasElement>(null),latest=useRef(props);latest.current=props;
 useEffect(()=>{
  const p=latest.current,renderer=new BattleRenderer(canvas.current!,p.characters,p.arena,p.hats,p.hands);if(p.mode==='training'){p.worldRef.current=createWorld(...p.characters);if(p.campaignSeed===undefined)p.worldRef.current.phaseTime=1.15;}
  const rival=p.mode==='training'?createTrainingOpponent(p.campaignSeed===undefined?undefined:campaignRandom(p.campaignSeed)):null,neutral=blankInput();
  const runs:CampaignRun[]=[];let campaignTicks=0,campaignSubmitted=false;
  if(p.fluid)renderer.setQuality(.72);
  let frame=0,last=0,clock=0,simulation=0,sendClock=0,hudClock=0,alive=true,loaded=false,audio:AudioContext|undefined,impactNoise:AudioBuffer|undefined;
  let wasPaused=false,stageStarted=false,startTimedOut=false,lastState=-1,lastInput=-1,lastReady='',frames=0,slowFrames=0,steadyWindows=0,qualityIndex=0,lastHUD='',qualityOverride=p.fluid;
  const desktop=!matchMedia('(pointer:coarse)').matches;
  const observer=new ResizeObserver(()=>renderer.resize());observer.observe(canvas.current!);
  renderer.ready.then(()=>{if(alive){loaded=true;setLoading(p.mode==='online'&&p.host&&p.startKey&&p.guestReady.current!==p.startKey?'peer':false);}});
  const unlock=()=>{try{audio??=new AudioContext();if(audio.state==='suspended')void audio.resume();}catch{}};
  window.addEventListener('pointerdown',unlock);window.addEventListener('keydown',unlock);
  renderer.onImpact=(block,kick)=>{
   if(latest.current.muted||!audio)return;
   try{const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.setValueAtTime(block?220:kick?91:134,t);osc.frequency.exponentialRampToValueAtTime(35,t+.11);gain.gain.setValueAtTime(block?.08:.18,t);gain.gain.exponentialRampToValueAtTime(.001,t+.16);osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.17);
    if(!impactNoise){impactNoise=audio.createBuffer(1,Math.floor(audio.sampleRate*.06),audio.sampleRate);const data=impactNoise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/(data.length*.2));}
    const noise=audio.createBufferSource(),filter=audio.createBiquadFilter(),ng=audio.createGain();noise.buffer=impactNoise;filter.type='highpass';filter.frequency.value=block?2300:1100;ng.gain.value=block?.035:.065;noise.connect(filter);filter.connect(ng);ng.connect(audio.destination);noise.start(t);
   }catch{}
  };
  renderer.onSpecial=kind=>{
   if(latest.current.muted||!audio||audio.state!=='running')return;
   const cues:Record<string,number[]>={mausig:[720,960,470],fiveMinutes:[195,293,440],bitchLook:[870,1175,690],fakeNails:[965,725],spy:[780,1040],footlick:[220,145],sigma:[160,260,420],smoke:[315,205],monkey:[480,620,285],royal:[392,523,659],tyson:[540,370],coffee:[395,510,640],money:[600,810,1050],sniper:[985,720,245]};
   const cue=cues[kind];
   if(!cue)return;
   try{const base=audio.currentTime;
    cue.forEach((hz,index)=>{
     const at=base+index*(kind==='sniper'?.027:.085),osc=audio!.createOscillator(),gain=audio!.createGain();
     osc.type=kind==='spy'||kind==='sniper'&&index<2?'sine':'triangle';osc.frequency.setValueAtTime(hz,at);
     osc.frequency.exponentialRampToValueAtTime(hz*(kind==='spy'?1.06:.68),at+.095);
     gain.gain.setValueAtTime(.001,at);gain.gain.exponentialRampToValueAtTime(.075,at+.013);gain.gain.exponentialRampToValueAtTime(.001,at+.12);
     osc.connect(gain);gain.connect(audio!.destination);osc.start(at);osc.stop(at+.13);
    });
   }catch{}
  };
  function loop(ms:number){
   if(!alive)return;
   const elapsed=last?Math.max(0,(ms-last)/1000):PHYSICS_STEP;last=ms;
   const dt=Math.min(.05,elapsed),v=latest.current,w=v.worldRef.current;
   if(w){
    const waiting=v.mode==='online'&&v.host&&!!v.startKey&&v.guestReady.current!==v.startKey&&!stageStarted;
    if(loaded&&!waiting&&!stageStarted){stageStarted=true;setLoading(false);}
    if(!stageStarted&&!startTimedOut&&v.mode==='online'&&clock>12){startTimedOut=true;v.onStartTimeout();}
    if(!v.paused&&(v.mode==='training'||v.host)&&stageStarted){
     simulation+=dt;
     let steps=0;
     const own={...v.input.current},remote=ms-v.remoteInput.current.time<500?v.remoteInput.current.input:neutral;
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
    if(!v.paused&&v.mode==='online'){
     sendClock+=dt;
     if(v.host){
      if(sendClock+1e-8>=SEND_STEP&&w.tick!==lastState){
       lastState=w.tick;sendClock=Math.max(0,sendClock-SEND_STEP)%SEND_STEP;v.network?.send({type:'state',world:w});
      }
     }else{
      const pressed=campaignInputMask(v.input.current),readyFor=loaded?v.startKey??'':'';
      if(pressed!==lastInput||readyFor!==lastReady||sendClock>=SEND_STEP){
       lastInput=pressed;lastReady=readyFor;sendClock=sendClock>=SEND_STEP?sendClock%SEND_STEP:0;
       v.network?.send({type:'input',input:v.input.current,readyFor});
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
     if(process.env.NODE_ENV==='development'&&canvas.current){const fighter=w.players[v.mode==='online'&&!v.host?1:0];canvas.current.dataset.fighterX=fighter.x.toFixed(2);canvas.current.dataset.fightPhase=w.phase;if(rival){canvas.current.dataset.rivalX=w.players[1].x.toFixed(2);canvas.current.dataset.rivalAction=w.players[1].action;}}
     const nextHUD=hudSignature(w);
     if(lastHUD!==nextHUD){lastHUD=nextHUD;v.onHUD({...w,players:[{...w.players[0]},{...w.players[1]}]});}
    }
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
  return()=>{alive=false;cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('pointerdown',unlock);window.removeEventListener('keydown',unlock);void audio?.close();};
 },[]);
 return <><canvas ref={canvas} width={1280} height={720} aria-label="TekMe Kampfarena" data-arena={props.arena} data-fluid={props.fluid} data-hats={props.hats.map(Number).join(",")} data-hands={(props.hands??[false,false]).map(Number).join(",")} className="game-canvas"/>{loading&&<div className="arena-loading" role="status"><strong>{loading==='peer'?'WARTE AUF DEINEN FREUND':'DEINE ARENA WIRD VORBEREITET'}</strong><span>{loading==='peer'?'Die Runde beginnt, sobald beide bereit sind.':'Fighter werden geladen …'}</span><i/></div>}</>;
}
