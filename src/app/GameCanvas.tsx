'use client';
import {useEffect,useRef,useState} from 'react';
import {aiInput,blankInput,createWorld,type Input,step,type World} from '@/lib/engine';
import type {ArenaId} from '@/lib/arenas';
import {BattleRenderer} from '@/lib/battle-renderer';
import type {ArenaNetwork} from '@/lib/network';

type Props={arena:ArenaId;characters:[number,number];mode:'training'|'online';host:boolean;network:ArenaNetwork|null;input:React.RefObject<Input>;worldRef:React.RefObject<World|null>;remoteInput:React.RefObject<{input:Input;time:number}>;paused:boolean;muted:boolean;onHUD:(w:World)=>void};
export default function GameCanvas(props:Props){
 const [loading,setLoading]=useState(true);
 const canvas=useRef<HTMLCanvasElement>(null),latest=useRef(props);latest.current=props;
 useEffect(()=>{
  const p=latest.current,renderer=new BattleRenderer(canvas.current!,p.characters,p.arena);if(p.mode==='training'||p.host)p.worldRef.current=createWorld(...p.characters);
  let frame=0,last=0,clock=0,sendClock=0,hudClock=0,alive=true,loaded=false,audio:AudioContext|undefined;
  const observer=new ResizeObserver(()=>renderer.resize());observer.observe(canvas.current!);
  renderer.ready.then(()=>{loaded=true;if(alive)setLoading(false);});
  const unlock=()=>{try{audio??=new AudioContext();if(audio.state==='suspended')void audio.resume();}catch{}};
  window.addEventListener('pointerdown',unlock);window.addEventListener('keydown',unlock);
  renderer.onImpact=(block,kick)=>{
   if(latest.current.muted||!audio)return;
   try{const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.setValueAtTime(block?220:kick?91:134,t);osc.frequency.exponentialRampToValueAtTime(35,t+.11);gain.gain.setValueAtTime(block?.08:.18,t);gain.gain.exponentialRampToValueAtTime(.001,t+.16);osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.17);
    const buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.06),audio.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/(data.length*.2));const noise=audio.createBufferSource(),filter=audio.createBiquadFilter(),ng=audio.createGain();noise.buffer=buffer;filter.type='highpass';filter.frequency.value=block?2300:1100;ng.gain.value=block?.035:.065;noise.connect(filter);filter.connect(ng);ng.connect(audio.destination);noise.start(t);
   }catch{}
  };
  renderer.onSpecial=kind=>{
   if(latest.current.muted||!audio||audio.state!=='running')return;
   const cues:Record<string,number[]>={spy:[780,1040],footlick:[220,145],sigma:[160,260,420],smoke:[315,205],monkey:[480,620,285],royal:[392,523,659],tyson:[540,370],coffee:[395,510,640],money:[600,810,1050],sniper:[155,62]};
   const cue=cues[kind];
   if(!cue)return;
   try{const base=audio.currentTime;
    cue.forEach((hz,index)=>{
     const at=base+index*.085,osc=audio!.createOscillator(),gain=audio!.createGain();
     osc.type=kind==='spy'?'sine':'triangle';osc.frequency.setValueAtTime(hz,at);
     osc.frequency.exponentialRampToValueAtTime(hz*(kind==='spy'?1.06:.68),at+.095);
     gain.gain.setValueAtTime(.001,at);gain.gain.exponentialRampToValueAtTime(.075,at+.013);gain.gain.exponentialRampToValueAtTime(.001,at+.12);
     osc.connect(gain);gain.connect(audio!.destination);osc.start(at);osc.stop(at+.13);
    });
   }catch{}
  };
  function loop(ms:number){if(!alive)return;const dt=last?Math.min(.04,(ms-last)/1000):1/60;last=ms;clock+=dt;const v=latest.current,w=v.worldRef.current;
   if(w){if(!v.paused&&(v.mode==='training'||v.host)&&(loaded||clock>8)){
    w.players[0].input={...v.input.current};w.players[1].input=v.mode==='training'?aiInput(w,clock):performance.now()-v.remoteInput.current.time<500?v.remoteInput.current.input:blankInput();step(w,dt);
   }
   if(!v.paused&&v.mode==='online'){sendClock+=dt;if(sendClock>=1/30){sendClock=0;if(v.host)v.network?.send({type:'state',world:w});else v.network?.send({type:'input',input:v.input.current});}}
   hudClock+=dt;if(hudClock>.08){hudClock=0;if(process.env.NODE_ENV==='development'&&canvas.current){const fighter=w.players[v.mode==='online'&&!v.host?1:0];canvas.current.dataset.fighterX=fighter.x.toFixed(2);canvas.current.dataset.fightPhase=w.phase;}v.onHUD({...w,players:[{...w.players[0]},{...w.players[1]}]});}
   renderer.draw(w,v.paused?0:dt);
  }
  frame=requestAnimationFrame(loop);}
  frame=requestAnimationFrame(loop);
  return()=>{alive=false;cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('pointerdown',unlock);window.removeEventListener('keydown',unlock);void audio?.close();};
 },[]);
 return <><canvas ref={canvas} width={1280} height={720} aria-label="TekMe Kampfarena" data-arena={props.arena} className="game-canvas"/>{loading&&<div className="arena-loading" role="status"><strong>DEINE ARENA WIRD VORBEREITET</strong><span>Fighter und Animationen werden geladen …</span><i/></div>}</>;
}
