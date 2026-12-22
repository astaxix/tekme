import {enemy} from './engine';
import offsets from './foley.json';
import {currentTechnique,type World} from './engine';
import {FIGHTERS} from './fighters';
import {THIRD} from './special-three';

let ctx:AudioContext|undefined,bank:AudioBuffer|undefined,voices:AudioBuffer|undefined,rapBank:AudioBuffer|undefined,jasonBank:AudioBuffer|undefined,shopperBank:AudioBuffer|undefined,loading=false;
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
  if(!loading&&!bank){
   loading=true;
   fetch('/audio/voices.wav').then(r=>r.arrayBuffer()).then(b=>ctx!.decodeAudioData(b)).then(b=>{voices=b}).catch(()=>{});
   fetch('/audio/rap.wav').then(r=>r.arrayBuffer()).then(b=>ctx!.decodeAudioData(b)).then(b=>{rapBank=b}).catch(()=>{});
   fetch('/audio/jason.wav').then(r=>r.arrayBuffer()).then(b=>ctx!.decodeAudioData(b)).then(b=>{jasonBank=b}).catch(()=>{});
   fetch('/audio/shopper.wav').then(r=>r.arrayBuffer()).then(b=>ctx!.decodeAudioData(b)).then(b=>{shopperBank=b}).catch(()=>{});
   fetch('/audio/arena-fx-abyss.mp3').then(r=>r.arrayBuffer()).then(b=>ctx!.decodeAudioData(b))
    .then(b=>{bank=b;}).catch(()=>{}).finally(()=>{loading=false;});
  }
 }catch{/* Gameplay remains available without Web Audio. */}
}
export function silence(){
 for(const source of playing)source.stop();
 playing.clear();
}
export function play(key:string,level:number,rate=1,x=640,to=x){
 const clip=offsets[key as keyof typeof offsets];
 const buffer=['starThrow','diary','glassRain','aylaSong','digga','callLaura','hurt29','hurt30'].includes(key)?voices:['rap','shem','knife','shout','mama','chain','hurt27','hurt28'].includes(key)?rapBank:['train','waterBottles','sixer','hurt26'].includes(key)?jasonBank:['banknote','shoppingBag','shame','hurt25'].includes(key)?shopperBank:bank;
 if(!clip||!ctx||ctx.state!=='running'||!buffer||document.hidden)return;
 const source=ctx.createBufferSource(),gain=ctx.createGain();
 source.buffer=buffer;source.playbackRate.value=rate;gain.gain.value=level;
 source.connect(gain);
 if(ctx.createStereoPanner){
  const pan=ctx.createStereoPanner();pan.pan.value=Math.max(-.55,Math.min(.55,(x-640)/1050));
  if(to!==x)pan.pan.linearRampToValueAtTime(Math.max(-.55,Math.min(.55,(to-640)/1050)),ctx.currentTime+.36);gain.connect(pan).connect(master);
 }else gain.connect(master);
 source.onended=()=>playing.delete(source);
 playing.add(source);source.start(0,clip[0],clip[1]);
}

// Track animation starts separately from contacts so misses still have a swing.
const pitch=[1.11,1.04,.83,.94,1.19,1.1,1.06,.87,1.26,.98,.91,.78,.9,1.02,1.15,.84,1.21,.74,1.09,1.04,.89,.97,.99,1.26,.78,1.08,.96,1.04,.89,1.09,1.17];
export function battleSound(emit=play){
 let phase='',lastTick=-1,quiet=false;
 const last=[0,1,2,3].map(()=>({action:'',age:0,y:0,foot:0}));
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
   if(p.action!==a.action||p.actionTime<a.age){
    const fighter=FIGHTERS[id];
    const special=p.action==='special'?fighter.skill1:p.action==='special2'?fighter.skill2:p.action==='special3'?THIRD[id].kind:null;
    if(tech)cue(tech==='uppercut'?'airKick':'spinKick',.34,rate*(tech==='sweep'?.78:1.04),p.x);
    else if(special)cue(special,.49,1,p.x,special==='chair'?w.players[enemy(w,i)].x:p.x);
    else if(['jump','crouch','punch','kick','spinKick','airKick'].includes(p.action))cue(p.action,p.action==='crouch'?.1:.27,rate,p.x);
    else if(p.action==='knockdown')cue('land',.42,rate,p.x);
   }
   if(a.y>0&&p.y===0)cue('land',.22,rate,p.x);
   if(p.action==='walk'&&w.tick>=a.foot){cue('step',.085,rate*1.3,p.x);a.foot=w.tick+17;}
   a.y=p.y;a.action=p.action;a.age=p.actionTime;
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
