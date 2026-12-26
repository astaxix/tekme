import {enemy} from './engine';
import offsets from './foley.json';
import {currentTechnique,type World} from './engine';
import {FIGHTERS} from './fighters';
import {THIRD} from './special-three';

let ctx:AudioContext|undefined;
const files={main:'arena-fx-abyss.mp3',voices:'voices.wav',rap:'rap.wav',jason:'jason.wav',shopper:'shopper.wav'};
type Bank=keyof typeof files;
const banks=new Map<Bank,AudioBuffer>();
const pending=new Set<Bank>();
const fallback=new Map<number,AudioBuffer>();
// A short noise transient and pitched body while the mobile decoder warms up.
function transient(context:AudioContext,key:string){
 const tone=key==='jump'?265:key==='kick'||key==='land'?86:key==='punch'?137:180;
 const cached=fallback.get(tone);
 if(cached)return cached;
 const b=context.createBuffer(1,Math.floor(context.sampleRate*.21),context.sampleRate);
 const data=b.getChannelData(0);
 let noise=0;
 for(let i=0;i<data.length;i++){
  const t=i/context.sampleRate;
  noise=noise*.8+(Math.random()-.5)*.4;
  const phase=2*Math.PI*tone*t*(tone===265?.6+t:1.35-2.5*t);
  data[i]=Math.min(1,t*400)*Math.exp(-20*t)*(.55*Math.sin(phase)+noise);
 }
 fallback.set(tone,b);return b;
}
let master:DynamicsCompressorNode;
const playing=new Set<AudioBufferSourceNode>();
export function unlockSound(){
 try{
  if(!ctx){
   ctx=new AudioContext({latencyHint:'interactive'});
   master=ctx.createDynamicsCompressor();
   master.threshold.value=-10;master.ratio.value=5;master.knee.value=8;
   master.connect(ctx.destination);
  }
  if(ctx.state!=='running')void ctx.resume().catch(()=>{});
  const context=ctx;
  for(const id of Object.keys(files) as Bank[]){
   if(pending.has(id)||banks.has(id))continue;
   pending.add(id);
   fetch('/audio/'+files[id]).then(r=>r.arrayBuffer()).then(b=>context.decodeAudioData(b))
    .then(b=>banks.set(id,b)).catch(()=>{}).finally(()=>pending.delete(id));
  }
 }catch{/* Gameplay remains available without Web Audio. */}
}
/** The unlocked context for sounds outside a fight. */
export const soundscape=()=>ctx&&master?{ctx,master}:undefined;
export function silence(){
 for(const source of playing)source.stop();
 playing.clear();
}
export function play(key:string,level:number,rate=1,x=640,to=x){
 const clip=offsets[key as keyof typeof offsets];
 if(!ctx||ctx.state!=='running'||document.hidden)return;
 const id=['starThrow','diary','glassRain','aylaSong','digga','callLaura','hurt29','hurt30'].includes(key)?'voices':
  ['rap','shem','knife','shout','mama','chain','hurt27','hurt28'].includes(key)?'rap':
  ['train','waterBottles','sixer','hurt26'].includes(key)?'jason':
  ['banknote','shoppingBag','shame','hurt25'].includes(key)?'shopper':'main';
 const buffer=banks.get(id);
 const ready=buffer&&clip&&buffer.duration>clip[0];
 const source=ctx.createBufferSource(),gain=ctx.createGain();
 source.buffer=ready?buffer:transient(ctx,key);source.playbackRate.value=rate;gain.gain.value=level;
 source.connect(gain);
 if(ctx.createStereoPanner){
  const pan=ctx.createStereoPanner();pan.pan.value=Math.max(-.55,Math.min(.55,(x-640)/1050));
  if(to!==x)pan.pan.linearRampToValueAtTime(Math.max(-.55,Math.min(.55,(to-640)/1050)),ctx.currentTime+.36);gain.connect(pan).connect(master);
 }else gain.connect(master);
 source.onended=()=>playing.delete(source);
 playing.add(source);if(ready)source.start(0,clip[0],clip[1]);else source.start();
}

// Track animation starts separately from contacts so misses still have a swing.
const pitch=[1.11,1.04,.83,.94,1.19,1.1,1.06,.87,1.26,.98,.91,.78,.9,1.02,1.15,.84,1.21,.74,1.09,1.04,.89,.97,.99,1.26,.78,1.08,.96,1.04,.89,1.09,1.17];
export function battleSound(emit=play){
 let phase='',lastTick=-1,quiet=false;
 const last=[0,1,2,3,4].map(()=>({action:'',age:0,y:0,foot:0,helper:-1,dodge:-1}));
 const contacts=new Set<number>();
 const playedItems=new Set<number>();
 return (w:World,muted:boolean)=>{
  if(muted&&!quiet)silence();
  quiet=muted;
  if(w.tick<=lastTick)return;
  lastTick=w.tick;
  const cue=muted?()=>{}:emit;
  if(phase!==w.phase){phase=w.phase;cue(phase,.49);}
  w.players.forEach((p,i)=>{
   const a=last[i],id=p.character,rate=pitch[id]*(.97+Math.random()*.06);
   const tech=currentTechnique(p);
   if((tech==='sky'||tech==='sweep')&&a.age<.29&&p.actionTime>=.29)cue('airKick',.32,rate*1.24,p.x);
   const height=p.y-(p.base??0);
   if(p.laura?.strike!==undefined&&p.laura.strike!==a.helper){
    a.helper=p.laura.strike;cue('punch',.46,pitch[4],p.laura.x);
   }
   if(p.dodge&&p.dodge.start!==a.dodge){
    a.dodge=p.dodge.start;cue(p.dodge.flip?'airKick':'step',.36,p.dodge.flip?1.18:.68,p.x);
   }
   if(p.action!==a.action||p.actionTime<a.age){
    const fighter=FIGHTERS[id];
    const special=p.action==='special'?fighter.skill1:p.action==='special2'?fighter.skill2:p.action==='special3'?THIRD[id].kind:null;
    if(tech==='leap'||tech==='slide'){
     cue(tech==='leap'?'airKick':'kick',.6,rate*.91,p.x);
     cue(tech==='leap'?'jump':'step',.36,tech==='leap'?1.14:.62,p.x);
    }else if(tech)cue(tech==='uppercut'?'airKick':'spinKick',.49,rate*(tech==='sweep'?.78:1.04),p.x);
    else if(special)cue(special,.61,1,p.x,special==='chair'?w.players[enemy(w,i)].x:p.x);
    else if(['jump','crouch','punch','kick','spinKick','airKick'].includes(p.action))cue(p.action,p.action==='crouch'?.14:p.action==='jump'?.46:.48,rate,p.x);
    else if(p.action==='knockdown')cue('land',.42,rate,p.x);
   }
   if(a.y===0&&height>0&&p.vy>0&&p.action==='airKick'&&tech!=='leap')cue('jump',.37,rate,p.x);
   if(a.y>0&&height===0)cue('land',.38,rate,p.x);
   if(p.action==='walk'&&w.tick>=a.foot){cue('step',.085,rate*1.3,p.x);a.foot=w.tick+17;}
   a.y=height;a.action=p.action;a.age=p.actionTime;
  });
  // An online snapshot repeats each impact for its entire visible lifetime.
  for(const s of w.skills){
   if(s.cue===undefined||playedItems.has(s.cue)||!['heal','power','ammo'].includes(s.kind))continue;
   playedItems.add(s.cue);cue(s.kind==='ammo'?'jet':s.kind==='heal'?'wine':'select',.48,1.15,s.sourceX);
  }
  for(const e of w.effects){
   if(contacts.has(e.id))continue;
   contacts.add(e.id);
   const slot=e.id%w.players.length,attacker=w.players[slot],victim=w.players[enemy(w,slot)];
   const rate=pitch[attacker.character]*(.96+Math.random()*.08);
   if(e.kind==='smoke')continue;
   cue(e.block?'guard':e.kind==='punch'?'strike':'heavy',e.block?.41:.75,rate,e.x);
   if(!e.block)cue('hurt'+victim.character,.42,.94+Math.random()*.12,victim.x);
  }
  for(const id of contacts)if(id<2*(w.tick-60))contacts.delete(id);
 };
}
/** One short syllable for the story typewriter. */
export function blip(pitch:number,machine=false){
 if(!ctx||ctx.state!=='running'||document.hidden)return;
 const voice=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
 voice.type=machine?'sawtooth':'triangle';voice.frequency.setValueAtTime(pitch*1.08,now);voice.frequency.exponentialRampToValueAtTime(pitch*.9,now+.05);
 gain.gain.setValueAtTime(machine?.035:.075,now);gain.gain.exponentialRampToValueAtTime(.001,now+.06);
 voice.connect(gain).connect(master);voice.start(now);voice.stop(now+.07);
}
