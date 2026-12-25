import {routeFinish,type Road} from './bahnhofstrasse';
import {crowned,hasSet,keystone,type Build} from './world-build';
import {FIGHTERS} from './fighters';
import {THIRD} from './special-three';
export type Input={supply?:boolean;ultra?:boolean;heal?:boolean;power?:boolean;ammo?:boolean;sword?:boolean;halo?:boolean;left:boolean;right:boolean;up:boolean;down:boolean;punch:boolean;kick:boolean;block:boolean;special:boolean;special2:boolean;special3:boolean};
export const blankInput=():Input=>({left:false,right:false,up:false,down:false,punch:false,kick:false,block:false,special:false,special2:false,special3:false,heal:false,power:false,ammo:false,sword:false,halo:false,ultra:false});
export type Action='idle'|'walk'|'jump'|'crouch'|'punch'|'kick'|'airKick'|'spinKick'|'special'|'special2'|'special3'|'kneel'|'knockdown'|'block'|'hit'|'frozen'|'ko';
export type Technique='backfist'|'roundhouse'|'uppercut'|'sky'|'sweep'|'slide'|'leap';
import {advance,type Signature,signatures} from './story-moves';
export type Player={bot?:boolean;guardHeld?:boolean;guardUntil?:number;guardLock?:number;chain?:string;ultraUntil?:number;ultra?:{start:number;target:number;hits:number;dir:number};phoenix?:boolean;vanUntil?:number;signature?:Signature;more?:number;seat?:number;strikeScale?:number;bounced?:boolean;bounceAt?:number;build?:Build;saved?:boolean;rescued?:boolean;cast?:{spell:number;until:number;x:number;y:number};maxHp?:number;downHeld?:boolean;glassX?:number;slowUntil?:number;hasteUntil?:number;diagonal?:number;tap?:number;tapAt?:number;queuedDodge?:number;comboDir?:number;laura?:{x:number;y:number;dir:number;stride:number;running:boolean;strike?:number};dodge?:{flip:boolean;dir:number;start:number;distance:number;duration:number};base?:number;jumpHeld?:boolean;tech?:Technique;secondPass?:boolean;kickWasHeld?:boolean;kickUntil?:number;queuedAir?:boolean;queuedDir?:number;queuedVertical?:number;spinAt?:number;launch?:number;itemHeld?:boolean;rocketUsed?:boolean;rocketAt?:number;danceUntil?:number;helperUntil?:number;nextStrike?:number;turnedUntil?:number;rising?:boolean;character:number;x:number;y:number;vx:number;vy:number;hp:number;energy:number;wins:number;action:Action;actionTime:number;cooldown:number;facing:number;hit:boolean;combo:number;lastHit:number;input:Input;poison:number;hacked:number;stun:number;holdUntil:number;punchWasHeld:boolean;punchBufferedUntil:number;haze:number;buff:number;tempHp:number;lookBuff?:'sigma'|'coffee'|'fiveMinutes';frozenUntil?:number};
export type SkillEffect={kind:string;owner:number;target:number;sourceX:number;targetX:number;t:number;duration:number;locked?:boolean;cue?:number;hit?:boolean};
export type World={road?:Road;partySize?:number;arena?:ArenaId;players:[Player,Player,...Player[]];time:number;round:number;phase:'intro'|'fight'|'roundover'|'over';phaseTime:number;winner:number;tick:number;effects:{id:number;kind:string;x:number;y:number;t:number;block:boolean;damage?:number;tag?:'perfect'|'finish'|'ultra'}[];skills:SkillEffect[]};
export const WIDTH=1280,HEIGHT=720,FLOOR=588;
const makePlayer=(c:number,x:number,facing:number):Player=>({character:c,x,y:0,vx:0,vy:0,hp:100,energy:0,wins:0,action:'idle',actionTime:0,cooldown:0,facing,hit:false,combo:0,lastHit:-10,input:blankInput(),poison:0,hacked:0,stun:0,holdUntil:0,punchWasHeld:false,punchBufferedUntil:0,haze:0,buff:0,tempHp:0});
const SPAWN_OFFSET=500;
export function createWorld(a:number,b:number):World{return{players:[makePlayer(a,WIDTH/2-SPAWN_OFFSET,1),makePlayer(b,WIDTH/2+SPAWN_OFFSET,-1)],time:0,round:1,phase:'intro',phaseTime:2.4,winner:-1,tick:0,effects:[],skills:[]};}
type Strike='punch'|'kick'|'airKick'|'spinKick';
export const STRIKE_TIMING={
 punch:{duration:.30,active:.12,activeEnd:.19,damage:7,cooldown:.34},
 kick:{duration:.48,active:.23,activeEnd:.34,damage:11,cooldown:.54},
 airKick:{duration:.54,active:.18,activeEnd:.34,damage:13,cooldown:.65},
 spinKick:{duration:.54,active:.20,activeEnd:.36,damage:12,cooldown:.62},
} as const;
const attacks={...STRIKE_TIMING,special:{duration:1.05,active:.3,cooldown:1.2},special2:{duration:1.05,active:.3,cooldown:1.2}};
type Attack=keyof typeof attacks|'special3';
export const MAUSIG={takeoff:.12,land:.61,revert:.77,duration:1.03,distance:370,height:169} as const;
export const techniques={
 slide:{duration:.54,active:.11,activeEnd:.39,damage:14,cooldown:.68},
 leap:{duration:.56,active:.13,activeEnd:.39,damage:15,cooldown:.7},
 backfist:{duration:.42,active:.19,activeEnd:.26,damage:10,cooldown:.49},
 roundhouse:{duration:.58,active:.26,activeEnd:.35,damage:15,cooldown:.68},
 uppercut:{duration:.42,active:.12,activeEnd:.21,damage:10,cooldown:.52},
 sky:{duration:.61,active:.18,activeEnd:.26,damage:13,cooldown:.76},
 sweep:{duration:.59,active:.20,activeEnd:.27,damage:12,cooldown:.74},
} as const;
export function currentTechnique(p:Player){
 const t=p.tech;
 return t&&p.action===(t==='backfist'||t==='uppercut'?'punch':t==='roundhouse'?'kick':(t==='sky'||t==='leap')?'airKick':'spinKick')?t:undefined;
}
export function attackFor(p:Player,action=p.action){
 const tech=currentTechnique(p);
 if(tech&&action===p.action)return techniques[tech];
 if(p.character===29&&action==='special2')return {duration:2.3,active:.25,cooldown:2.5};
 if(p.character>=29&&action==='special')return {duration:1.12,active:.68,cooldown:1.2};
 if(p.character===30&&action==='special2')return {duration:1,active:.46,cooldown:1.15};
 if(p.character>=27&&action==='special')return {duration:p.character===27?1.52:.95,active:.34,cooldown:1.1};
 if(p.character>=27&&action==='special2')return {duration:1.44,active:.88,cooldown:1.6};
 if(p.character>=22&&action==='special')return {duration:1.07,active:p.character===23?.27:.65,cooldown:1.2};
 if(p.character===26&&action==='special2')return {duration:1.58,active:.92,cooldown:1.68};
 if(p.character>=22&&action==='special2')return {duration:1.15,active:p.character===24?.22:.68,cooldown:1.25};
 if(p.character===18&&action==='special2')return {duration:1.05,active:.46,cooldown:1.2};
 if(p.character===15&&action==='special')return {duration:2.3,active:.30,cooldown:2.45};
 if(p.character===13&&action==='special')return {duration:2.4,active:.30,cooldown:2.6};
 if(p.character===8&&action==='special')return {duration:MAUSIG.duration,active:MAUSIG.land,cooldown:1.15};
 if(p.character===8&&action==='special2')return {duration:.91,active:.37,cooldown:1.04};
 return action==='special3'?{...THIRD[p.character],cooldown:1.15}:attacks[action as keyof typeof attacks];}
export const SKILL_COST=[50,50,50] as const;
export const ULTRA_COST=100;
/** Pressing block this shortly before a melee hit turns it into a perfect block. */
export const PERFECT_WINDOW=.16;
// Contact times of the ultra rush. The last one launches.
export const ULTRA={windup:.38,dash:.62,hits:[.62,.74,.86,.98,1.1,1.4],duration:1.72} as const;
/** Punch, punch, kick launches. Kick, kick, punch staggers. */
export const FINISHERS:Record<string,'launch'|'stagger'>={PPK:'launch',KKP:'stagger'};
// World-space distance from the fighter's planted anchor through the visible
// contact pose, plus a small allowance for the opposing torso.
export const CONTACT_REACH={
 punch:[151,177,154,158,165,155,148,158,156,152,152,154,166,172,174,191,168,196,180,205,202,199,196,201,210,197,186,202,206,157,150],
 kick:[168,183,181,173,169,170,174,181,173,180,180,180,203,201,211,216,183,219,197,217,221,219,218,217,220,218,216,222,230,182,170],
} as const;
// Keep the original spawn coordinates and extend both edges equally.
export const DUEL_EXTENSION=160;
const EDGE=110,BODY_DISTANCE=100;
export function stageStart(w:World){return (w.partySize||w.players.length===4)?EDGE:EDGE-DUEL_EXTENSION}
export const HURTBOX_EDGE=22;
function blockedEdge(q:Player){
 if(q.action==='block')return HURTBOX_EDGE+9;
 return HURTBOX_EDGE+([0,3,4,2,0,0,0,0,-3,0,0,3,1,2,1,1,-1,5,0,1,3,2,1,4,7,0][q.character]??0);
}
function moveTowards(current:number,target:number,amount:number){
 return Math.abs(target-current)<=amount?target:current+Math.sign(target-current)*amount;
}

export const onCall=(p:Player)=>p.character===13&&p.action==='special'&&p.actionTime<2.4;
export function hurt(p:Player,amount:number){
 if(onCall(p)||p.dodge&&keystone(p.build,3)===1)return;
 const build=p.build,max=p.maxHp??100;
 if(build){
  const {r,gear}=build;
  amount*=1-.03*r[5]-.05*gear[1]-(p.hp<max*.4?.05*r[8]:0)-(p.input.block?.1*r[6]:0)-(crowned(r,1)?.06:0)-(hasSet(gear,1,6)?.06:0);
  if(amount>=1)p.energy=Math.min(100,p.energy+r[9]*2);
 }
 const absorbed=Math.min(p.tempHp,amount);p.tempHp-=absorbed;
 p.hp=Math.max(0,p.hp-Math.max(0,amount-absorbed));
 if(build){
  if(!p.hp&&!p.saved&&build.r[4]){p.hp=max*.05*build.r[4];p.saved=true}
  else if(!p.hp&&!p.phoenix&&keystone(build,0)===2){p.hp=max*.3;p.phoenix=true}
  else if(p.hp>0&&p.hp<max*.3&&!p.rescued&&build.r[2]){p.hp+=max*.05*build.r[2];p.rescued=true}
 }
}
function strike(p:Player,q:Player,amount:number,melee=false){
 amount*=(p.strikeScale??1)*(p.more?1.5:1);
 if(p.build){
  const {r,gear}=p.build;
  if(melee){
   amount*=1+.05*r[10]+.1*gear[2]+.07*r[p.action==='punch'?11:12]+(p.hp<(p.maxHp??100)*.4?.1*r[13]:0)+(crowned(r,2)?.1:0)+(hasSet(gear,3,3)?.08:0)+(hasSet(gear,3,6)?.12:0);
   p.energy=Math.min(100,p.energy+2*r[14]+(hasSet(gear,2,6)?4:0));
  }else amount*=1+.06*r[20]+.12*gear[4]+(crowned(r,4)?.15:0)+(hasSet(gear,3,6)?.12:0);
  if(keystone(p.build,2)===1&&q.hp<(q.maxHp??100)*.35)amount*=1.25;
 }
 const before=q.hp;
 hurt(q,amount);
 if(melee&&p.hp>0&&keystone(p.build,0)===1)p.hp=Math.min(p.maxHp??100,p.hp+Math.max(0,before-q.hp)*.12);
 if(melee&&amount>0&&keystone(q.build,1)===1)p.hp=Math.max(Math.min(1,p.hp),p.hp-4);
}

import {scenery,routeProps,springFooting,type Prop} from './world-props';
import {decks,TEAM_WIDTH,type Deck} from './decks';
import type {ArenaId} from './arenas';
function floorAt(p:Player){return p.base??0}
export function grounded(p:Player){return p.y===floorAt(p)&&p.vy===0}
function gravity(p:Player,dt:number,d:Deck|undefined,time:number,props?:Prop[]){
 const support=props?.find(item=>p.x>=item.left&&p.x<=item.right);
 if(props){
  d=support;
  if(p.base!==d?.height)p.base=0;
  if(d?.name!=='trampoline'){p.bounced=false;delete p.bounceAt}
 }
 const above=d&&((p.x>=d.left&&p.x<=d.right)||(d.extra&&p.x>=d.extra[0]*2600-30&&p.x<=d.extra[1]*2600-30));
 const down=p.input.down&&!p.input.up&&!p.input.left&&!p.input.right;
 if(p.bounceAt!==undefined&&support?.kind==='trampoline'){
  const age=time-p.bounceAt;
  if(down){delete p.bounceAt;p.vy=-180}
  else if(age<.24){
   // A loaded mat slows to a stop, then unloads in half the time.
   const angle=Math.PI/2*(age<.16?age/.16:(.24-age)/.08);
   const target=springFooting(support,p.x);
   p.x+=(target-p.x)*Math.min(1,dt/Math.max(.001,.12-age));
   p.y=support.height-115*Math.sin(angle);
   p.vy=age<.16?-720*Math.cos(angle):1100*Math.cos(angle);
   return;
  }else{
   delete p.bounceAt;p.y=support.height;p.vy=1160;
   return;
  }
 }
 const drop=!!p.base&&grounded(p)&&down&&!p.downHeld;
 p.downHeld=down;
 if(d&&(!above||drop))p.base=0;
 if(grounded(p))return;
 const prev=p.y;
 p.vy-=1500*dt;
 p.y+=p.vy*dt;
 if(d&&above&&prev>=d.height&&p.y<=d.height&&p.vy<=0&&!drop){
  if(props&&d.name==='trampoline'&&!p.bounced&&!down&&prev>d.height){
   p.y=d.height;p.vy=-720;p.base=0;p.bounced=true;p.bounceAt=time;
   return;
  }
  p.base=d.height;
 }
 if(p.y<=floorAt(p)){p.y=floorAt(p);p.vy=0}
}
export function stageEnd(w:World){if(w.road)return routeFinish(w.road.site)+1000;return (w.partySize||w.players.length===4)?TEAM_WIDTH-EDGE:WIDTH+DUEL_EXTENSION-EDGE}
export function teamWorld(ids:number[],round:number,power:number,arena:ArenaId="mcdonalds"){
 if(ids.length!==4)throw Error('Vier Kämpfer erforderlich');
 const w=createWorld(ids[0],ids[1]);
 w.players.push(makePlayer(ids[2],0,-1),makePlayer(ids[3],0,-1));
 w.round=round;w.arena=arena;
 w.players.forEach((p,i)=>{p.x=[535,960,1580,2005][i];p.facing=i<2?1:-1;p.energy=power});
 return w;
}
export function enemy(w:World,slot:number){
 if(w.partySize){
  if(slot<w.partySize)return w.partySize;
  const boss=w.players[slot];
  let nearest=0,best=Infinity;
  for(let i=0;i<w.partySize;i++){
   const p=w.players[i],distance=Math.hypot(p.x-boss.x,p.y-boss.y);
   if(p.hp>0&&distance<best){nearest=i;best=distance;}
  }
  return nearest;
 }
 if(w.players.length===2)return 1-slot;
 const p=w.players[slot],a=slot<2?2:0,b=a+1;
 function distance(q:Player){
  if(q.hp<=0)return Infinity;
  const dx=q.x-p.x;
  const behind=attackFor(p)&&dx*p.facing<0;
  return Math.hypot(dx,q.y-p.y)+(behind?230:0);
 }
 return distance(w.players[a])<=distance(w.players[b])?a:b;
}
const rapHits={rap:[1050,20],knife:[268,30],shout:[1030,23],mama:[1380,27],chain:[360,32]} as const;
function newSkill(w:World,slot:number,kind:string){
 const p=w.players[slot],q=w.players[enemy(w,slot)],dx=(q.x-p.x)*p.facing;
 if(p.character>=29){
  const cue=w.tick*w.players.length+slot;
  const summon=kind==='callLaura',diary=kind==='diary',rain=kind==='glassRain';
  const duration=summon?4:diary?2:.48;
  const x=rain?p.glassX??q.x:q.x;
  const hit=rain?Math.abs(q.x-x)<=130:dx>=0&&dx<=850&&Math.abs(q.y-p.y)<175;
  const block=q.action==='block';
  w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:x,cue,duration,t:duration,hit,locked:hit&&!block});
  if(summon){
   const dir=q.x>=p.x?1:-1;
   p.laura={x:p.x,y:floorAt(p),dir,stride:0,running:true};
   p.helperUntil=w.time+4;p.nextStrike=w.time+.65;return;}
  if(diary){p.hp=Math.min(p.maxHp??100,p.hp+10*(p.actionTime-attackFor(p).active));return;}
  if(!hit)return;
  const damage=block?3:rain?27:kind==='starThrow'?22:kind==='digga'?4:20;
  strike(p,q,damage);
  w.effects.push({id:cue,kind,x:q.x,y:FLOOR-q.y-180,t:.22,block,damage});
  if(block)return;
  if(kind==='digga'){q.poison=Math.max(q.poison,4);q.slowUntil=w.time+4;}
  q.action='hit';q.actionTime=0;q.vx=0;
  q.stun=Math.max(q.stun,kind==='aylaSong'?1.2:.18);
  if(kind==='aylaSong')q.launch=0;
  return;
 }
 if(p.character===27||p.character===28){
  const cue=w.tick*w.players.length+slot;
  if(kind==='shem'){
   p.hp=Math.min(p.maxHp??100,p.hp+18);p.hasteUntil=w.time+4;
   return;
  }
  const spec=rapHits[kind as keyof typeof rapHits];
  if(!spec)return;
  const [reach,damage]=spec;
  const hit=dx>=0&&dx<=reach&&Math.abs(q.y-p.y)<(kind==='mama'?125:165);
  const duration=kind==='rap'?1.1:.48,block=q.action==='block';
  w.skills.push({kind,owner:slot,target:w.players.indexOf(q),sourceX:p.x,targetX:hit?q.x:p.x+p.facing*reach,hit,cue,duration,t:duration});
  if(!hit)return;
  strike(p,q,block?4:damage);
  w.effects.push({id:cue,kind,x:q.x,y:FLOOR-q.y-195,t:.25,block,damage:block?4:damage});
  if(block)return;
  const down=kind==='mama'||kind==='shout';
  q.action=down?'knockdown':'hit';
  q.actionTime=q.vx=q.vy=q.stun=0;
  if(down||kind==='rap'){q.y=floorAt(q);q.holdUntil=w.time+(down?.84:duration);}
  q.launch=p.facing*(kind==='chain'?1150:kind==='mama'?820:kind==='shout'?395:kind==='knife'?220:0);
  return;
 }
 if(kind==='waterBottles'||kind==='train'||kind==='sixer'){
  const train=kind==='train',slam=kind==='sixer';
  const hit=dx>=0&&dx<=(train?1450:slam?245:1050)&&Math.abs(q.y-p.y)<(train?100:175);
  const cue=w.tick*w.players.length+slot,duration=train?.64:.42;
  w.skills.push({kind,owner:slot,target:w.players.indexOf(q),sourceX:p.x,targetX:hit?q.x:p.x+p.facing*(train?1450:1050),hit,cue,duration,t:duration});
  if(!hit)return;
  const block=q.action==='block',damage=block?4:train?28:slam?29:22;
  strike(p,q,damage);
  w.effects.push({id:cue,kind,x:q.x,y:FLOOR-q.y-(slam?288:170),t:.26,block,damage});
  if(!block){
   q.actionTime=q.vx=q.vy=q.stun=0;
   q.action=train||slam?'knockdown':'hit';
   q.launch=p.facing*(train?920:slam?120:300);
   if(train||slam){q.y=floorAt(q);q.holdUntil=w.time+(train?.85:.65);}
  }
  return;
 }
 if(kind==='banknote'||kind==='shame'||kind==='shoppingBag'){
  const bag=kind==='shoppingBag',target=w.players.indexOf(q);
  const hit=bag&&dx>=0&&dx<=760&&Math.abs(q.y-p.y)<145&&!onCall(q);
  const duration=bag?.36:kind==='shame'?2:.65,cue=w.tick*w.players.length+slot;
  w.skills.push({kind,owner:slot,target:bag?target:slot,sourceX:p.x,targetX:hit?q.x:p.x+p.facing*760,t:duration,duration,cue,hit});
  if(kind==='banknote')p.buff=6;
  if(kind==='shame')p.hp=Math.min(p.maxHp??100,p.hp+10*(p.actionTime-THIRD[25].active));
  if(hit){
   const block=q.action==='block',damage=block?3:22;
   strike(p,q,damage);
   if(!block&&q.holdUntil<=w.time&&(q.frozenUntil??0)<=w.time){
    q.x=Math.max(stageStart(w),Math.min(stageEnd(w),q.x+p.facing*78));
    q.action='hit';q.actionTime=0;q.stun=.22;
   }
   w.effects.push({id:cue,kind,x:q.x,y:FLOOR-q.y-159,t:.22,block,damage});
  }
  return;
 }
 if(p.character>=22){
  const grow=kind==='absorb'||kind==='mutate',spin=kind==='whirl',hug=kind==='embrace',car=kind==='lambo',smoke=kind==='vape';
  const range=car?1100:smoke?490:hug?218:spin?265:kind==='jelly'?235:900;
  const hit=!grow&&(spin||dx>0)&&Math.abs(dx)<=range&&Math.abs(q.y-p.y)<(car?110:175);
  const block=q.action==='block',cue=w.tick*w.players.length+slot,duration=grow?1:spin?.8:hug?1.42:smoke?.85:.46;
  w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:hit?q.x:p.x+p.facing*range,hit,locked:hit&&!block,cue,t:duration,duration});
  if(grow){p.buff=6;p.tempHp=30;return;}
  if(spin)p.spinAt=w.time+.26;
  if(!hit)return;
  const damage=block?2:car?26:smoke?4:hug?11:spin?11:kind==='jelly'?24:21;
  strike(p,q,damage);w.effects.push({id:cue,kind,x:q.x,y:FLOOR-q.y-170,t:.26,block,damage});
  if(block)return;
  q.action='hit';q.actionTime=q.vx=0;q.stun=.16;
  if(hug||smoke)q.poison=4;
  if(smoke)q.haze=4;
  if(hug){q.holdUntil=w.time+duration;q.vy=0;}
  if(car){q.launch=p.facing*760;q.vy=430;q.stun=.46;}
  return;
 }
 if(kind==='wine'||kind==='disciples'||kind==='scripture'){
  const read=kind==='scripture',duration=read?1.6:kind==='wine'?6:3;
  const hit=!read||(dx>0&&dx<=580&&Math.abs(q.y-p.y)<165),locked=read&&hit&&q.action!=='block';
  w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:q.x,hit,locked,cue:w.tick*w.players.length+slot,t:duration,duration});
  if(kind==='wine')p.buff=6;
  if(kind==='disciples'){p.helperUntil=w.time+3;p.nextStrike=w.time+.65;}
  if(locked){
   q.action='hit';q.actionTime=q.vx=q.vy=0;q.holdUntil=w.time+duration;q.poison=4;
  }
  return;
 }
 if(kind==='jet'||kind==='commandBow'||kind==='buyout'){
  const jet=kind==='jet',bow=kind==='commandBow',range=jet?1060:bow?520:390;
  const hit=dx>0&&dx<=range&&(jet||Math.abs(q.y-p.y)<120);
  const block=q.action==='block',cue=w.tick*w.players.length+slot,duration=jet?.53:bow?1.4:1.2;
  w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:hit?q.x:p.x+p.facing*range,hit,locked:hit&&!block,cue,t:duration,duration});
  if(!hit)return;
  const damage=block?3:jet?28:bow?14:17;
  strike(p,q,damage);
  w.effects.push({id:cue,kind,x:q.x,y:FLOOR-q.y-171,t:.25,block,damage});
  if(block)return;
  q.vx=q.vy=q.actionTime=0;
  q.action=bow?'kneel':'hit';
  if(jet)q.stun=.35;
  else {q.y=floorAt(q);q.holdUntil=w.time+duration;}
  return;
 }
 if(kind==='zerup'||kind==='pushLeap'){
  const leap=kind==='pushLeap',reach=leap?195:485;
  const hit=dx>0&&dx<=reach&&Math.abs(q.y-p.y)<(leap?90:133);
  const block=q.action==='block',cue=w.tick*w.players.length+slot,duration=leap?.56:2;
  w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:hit?q.x:p.x+p.facing*reach,hit,locked:hit&&!block,cue,t:duration,duration});
  if(!hit)return;
  const damage=block?3:(leap?27:16)*(p.buff?1.4:1);
  strike(p,q,damage);
  w.effects.push({id:cue,kind,x:q.x,y:FLOOR-q.y-(leap?50:284),t:.23,block,damage:Math.ceil(damage)});
  if(block)return;
  q.vx=q.vy=q.actionTime=0;
  if(leap){q.y=floorAt(q);q.action='knockdown';q.holdUntil=w.time+.92;}
  else {q.action='hit';q.stun=.22;}
  return;
 }
 if(kind==='cigarette'||kind==='moreShake'){
  p.buff=6;
  w.skills.push({kind,owner:slot,target:slot,sourceX:p.x,targetX:p.x,t:1,duration:1,cue:w.tick*w.players.length+slot});return;
 }
 if(kind==='dragon'||kind==='gas'||kind==='belch'||kind==='beerThrow'||kind==='cashRain'){
  const reach={dragon:535,gas:310,belch:372,beerThrow:675,cashRain:1050}[kind];
  const hit=kind==='cashRain'||(dx>=0&&dx<=reach&&Math.abs(q.y-p.y)<(kind==='beerThrow'?115:165));
  const block=q.action==='block',cue=w.tick*w.players.length+slot;
  const duration=kind==='cashRain'?1.25:.81;
  w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:hit?q.x:p.x+p.facing*reach,hit,locked:hit&&!block,cue,t:duration,duration});
  if(!hit)return;
  const damage=block?3:({dragon:27,gas:7,belch:10,beerThrow:23,cashRain:22}[kind])*(p.buff?1.4:1);
  strike(p,q,damage);
  w.effects.push({id:cue,kind,x:q.x,y:FLOOR-q.y-217,t:.23,block,damage:Math.ceil(damage)});
  if(block)return;
  if(kind==='gas'||kind==='belch')q.poison=4;
  if(kind==='belch')q.x=Math.max(stageStart(w),Math.min(stageEnd(w),q.x+p.facing*114));
  q.vx=q.actionTime=0;q.stun=.24;q.action='hit';return;
 }
 if(kind==='tandem'||kind==='meditate'){
  const duration=kind==='tandem'?2:1;
  if(kind==='meditate')p.hp=Math.min(p.maxHp??100,p.hp+20);
  w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:q.x,t:duration,duration,cue:w.tick*w.players.length+slot});return;
 }
 if(kind==='egg'||kind==='inherit'||kind==='hair'||kind==='chorus'){
  const reach=kind==='egg'?240:620,hit=dx>=0&&dx<=reach&&Math.abs(q.y-p.y)<145;
  const block=q.action==='block',cue=w.tick*w.players.length+slot;
  w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:hit?q.x:p.x+p.facing*reach,hit,locked:hit&&!block,cue,t:1,duration:1});
  if(!hit)return;
  const damage=block?3:kind==='hair'?9:kind==='egg'?26:21;
  strike(p,q,damage);
  w.effects.push({id:cue,kind,x:q.x,y:FLOOR-q.y-212,t:.24,block,damage});
  if(block)return;
  q.action='hit';q.actionTime=0;q.stun=.26;q.vx=0;
  if(kind==='hair')q.poison=4;
  if(kind==='chorus')q.x=Math.max(stageStart(w),Math.min(stageEnd(w),q.x+p.facing*115));
  return;
 }
 if(kind==='chick'){
  p.helperUntil=w.time+5;p.nextStrike=w.time+.78;
  w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:q.x,t:5,duration:5,cue:w.tick*w.players.length+slot});return;
 }
 if(kind==='busy'||kind==='fame'){
  if(kind==='fame')p.buff=6;
  w.skills.push({kind,owner:slot,target:slot,sourceX:p.x,targetX:p.x,t:1,duration:1,cue:w.tick*w.players.length+slot});
  return;
 }
 if(kind==='sniff'||kind==='inject'||kind==='kids'||kind==='bettina'){
  const rush=kind==='kids'||kind==='bettina',range=rush?620:kind==='sniff'?190:223;
  const hit=dx>0&&dx<=range&&Math.abs(q.y-p.y)<(rush?78:105)&&!onCall(q);
  const block=q.action==='block',cue=w.tick*w.players.length+slot;
  w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:hit?q.x:p.x+p.facing*range,hit,locked:hit&&!block,cue,t:.72,duration:.72});
  if(!hit)return;
  strike(p,q,block?3:(rush?22:kind==='inject'?7:15)*(p.buff?1.4:1));
  w.effects.push({id:cue,kind,x:q.x,y:FLOOR-q.y-155,t:.22,block});
  if(block)return;
  q.vx=q.vy=q.actionTime=0;q.action=rush?'knockdown':'hit';
  if(rush){q.holdUntil=w.time+.6;q.x=Math.max(stageStart(w),Math.min(stageEnd(w),q.x+p.facing*94));}
  if(kind==='inject')q.poison=4;
  if(kind==='sniff'){q.turnedUntil=q.holdUntil=w.time+.72;p.x=Math.max(stageStart(w),Math.min(stageEnd(w),q.x-p.facing*174));}
  return;
 }
 const buff=kind==='eat'||kind==='drink',close=kind==='fury';
 const reach=kind==='spew'?355:close?210:620,blocked=q.action==='block';
 const hit=!buff&&dx>0&&dx<=reach&&Math.abs(q.y-p.y)<(kind==='chair'?80:140);
 const duration=buff?1:kind==='joke'?2:.86;
 w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:hit?q.x:p.x+p.facing*reach,t:duration,duration,hit,locked:hit&&!blocked,cue:w.tick*w.players.length+slot});
 if(buff){p.buff=6;return;}
 if(!hit)return;
 if(kind==='sing'||kind==='grin'){
  strike(p,q,blocked?3:kind==='sing'?21:5);
  if(!blocked){
   q.vx=q.vy=q.actionTime=0;
   if(kind==='sing'){q.action='knockdown';q.holdUntil=w.time+.95;}
   else {q.action='frozen';q.frozenUntil=w.time+1.6;q.poison=4;}
  }
  return;
 }
 if(kind==='joke'){
  if(!blocked){q.frozenUntil=w.time+2;q.action='frozen';q.vx=q.vy=q.actionTime=0;}
  return;
 }
 if(kind==='spew'){if(!blocked)q.poison=4;return;}
 strike(p,q,(kind==='fury'?28:22)*(blocked?.13:1)*(p.buff>0?1.4:1));
 w.effects.push({id:w.tick*w.players.length+slot,kind,x:q.x,y:FLOOR-q.y-155,t:.22,block:blocked});
 if(!blocked){
  if(kind!=='doner'&&kind!=='finger')q.x=Math.max(stageStart(w),Math.min(stageEnd(w),q.x+p.facing*106));
  q.action='hit';q.actionTime=0;q.vx=0;
 }
}
function skill(w:World,slot:number,second:boolean){
 const p=w.players[slot],q=w.players[enemy(w,slot)],f=FIGHTERS[p.character],kind=second?f.skill2:f.skill1;
 if(p.character>=9)return newSkill(w,slot,kind);
 if(kind==='fiveMinutes'){
  p.lookBuff=kind;p.buff=5;p.tempHp=25;
  w.skills.push({kind,owner:slot,target:slot,sourceX:p.x,targetX:p.x,t:.82,duration:.82,cue:w.tick*w.players.length+slot});
  return;
 }
 if(kind==='mausig'){
  const forwards=(q.x-p.x)*p.facing;
  const hit=forwards>0&&forwards<=145&&Math.abs(q.y-p.y)<68&&q.hp>0&&q.action!=='ko';
  const blocked=hit&&q.action==='block',cue=w.tick*w.players.length+slot;
  w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:hit?q.x:p.x+p.facing*105,t:.55,duration:.55,hit,cue});
  if(!hit)return;
  const before=q.hp+q.tempHp;
  strike(p,q,(blocked?5:23)*(p.buff>0?1.4:1));
  if(!blocked){
   if((q.frozenUntil??0)<=w.time){q.action='hit';q.actionTime=0;q.stun=Math.max(q.stun,.23);}
   if(q.holdUntil<=w.time&&(q.frozenUntil??0)<=w.time)q.x=Math.max(stageStart(w),Math.min(stageEnd(w),q.x+p.facing*58));
   q.vx=0;p.combo++;p.lastHit=0;
  }
  w.effects.push({id:cue,kind,x:q.x,y:FLOOR-67-q.y,t:.22,block:blocked,damage:Math.ceil(before-q.hp-q.tempHp)});
  return;
 }
 if(kind==='spy'){
  const forwards=(q.x-p.x)*p.facing;
  const locked=forwards>0&&forwards<=420&&Math.abs(q.y-p.y)<120&&q.action!=='block'&&q.action!=='ko';
  const duration=locked?2:.48;
  w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:q.x,t:duration,duration,locked,cue:w.tick*w.players.length+slot});
  if(locked){q.holdUntil=w.time+2;q.vx=0;q.action='hit';q.actionTime=0;}
  return;
 }
 if(kind==='footlick'){
  const forwards=(q.x-p.x)*p.facing,blocked=q.action==='block';
  const hits=forwards>0&&forwards<=180&&Math.abs(q.y-p.y)<62&&p.y-floorAt(p)<45&&q.action!=='ko';
  const locked=hits&&!blocked,duration=locked?1.15:.45;
  w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:q.x,t:duration,duration,locked,cue:w.tick*w.players.length+slot});
  if(!hits)return;
  strike(p,q,blocked?3:18);
  if(locked){q.holdUntil=Math.max(q.holdUntil,w.time+1.15);q.vx=0;q.action='hit';q.actionTime=0;p.combo++;p.lastHit=0;}
  w.effects.push({id:w.tick*w.players.length+slot,kind,x:q.x-p.facing*38,y:FLOOR-22-q.y,t:.22,block:blocked});
  return;
 }
 if(kind==='fakeNails'){
  const forwards=(q.x-p.x)*p.facing;
  const hit=forwards>0&&forwards<=225&&Math.abs(q.y-p.y)<=85&&q.action!=='ko';
  const blocked=hit&&q.action==='block',cue=w.tick*w.players.length+slot;
  w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:hit?q.x:p.x+p.facing*160,t:.62,duration:.62,hit,cue});
  if(!hit)return;
  strike(p,q,(blocked?5:22)*(p.buff>0?1.35:1));
  if(!blocked){q.action='hit';q.actionTime=0;p.combo+=2;p.lastHit=0;}
  w.effects.push({id:cue,kind,x:q.x,y:FLOOR-150-q.y,t:.22,block:blocked});
  return;
 }
 const ranges:Record<string,number>={influencer:1100,breath:310,perfume:340,hack:700,maniac:530,coaching:700,slash:260,michael:1100,lovers:1100,pills:550,scalpel:260};
 const reach=ranges[kind]??0;
 if(kind==='slash'){
  const forwards=(q.x-p.x)*p.facing,hit=forwards>0&&forwards<=reach&&Math.abs(q.y-p.y)<=120&&q.hp>0&&q.action!=='ko';
  const block=hit&&q.action==='block',cue=w.tick*w.players.length+slot;
  w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:hit?q.x:p.x+p.facing*165,t:.76,duration:.76,hit,cue});
  if(!hit)return;
  const before=q.hp+q.tempHp;
  strike(p,q,27*(block?.28:1)*(p.buff>0?1.35:1));
  if(!block){q.vx=0;q.action='hit';q.actionTime=0;p.combo+=3;p.lastHit=0;}
  w.effects.push({id:cue,kind,x:q.x,y:FLOOR-158-q.y,t:.22,block,damage:Math.ceil(before-q.hp-q.tempHp)});
  return;
 }
 w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:q.x,t:['influencer','michael','lovers'].includes(kind)?1.5:kind==='rage'||kind==='flex'?1.3:1.1,duration:['influencer','michael','lovers'].includes(kind)?1.5:kind==='rage'||kind==='flex'?1.3:1.1});
 if(kind==='rage'||kind==='flex'){delete p.lookBuff;p.buff=kind==='rage'?6:8;p.tempHp=Math.min(30,p.tempHp+25);return;}
 if(Math.abs(p.x-q.x)>reach||Math.abs(p.y-q.y)>120)return;
 const blocked=q.action==='block',mul=blocked?.28:1;
 const damages:Record<string,number>={influencer:24,breath:7,perfume:13,hack:12,maniac:22,coaching:16,slash:27,michael:25,lovers:32,pills:8,scalpel:30};
 strike(p,q,(damages[kind]??10)*mul*(p.buff>0?1.35:1));
 if(!blocked){
  if(kind==='breath'||kind==='pills')q.poison=4;
  if(kind==='perfume'){q.haze=3;q.stun=.45;}
  if(kind==='hack'){q.stun=1.8;q.hacked=3;}
  if(kind==='coaching')q.stun=1.8;
  if(kind==='maniac')q.stun=.8;
  if(['influencer','michael','lovers'].includes(kind))q.x=Math.max(110,Math.min(stageEnd(w),q.x+p.facing*90));
  q.action='hit';q.actionTime=0;p.combo+=kind==='scalpel'?3:1;p.lastHit=0;
 }
 w.effects.push({id:w.tick*w.players.length+slot,kind,x:q.x,y:FLOOR-150-q.y,t:.22,block:blocked});
}
function thirdSkill(w:World,slot:number){
 const p=w.players[slot],q=w.players[enemy(w,slot)],{kind}=THIRD[p.character];
 if(kind==='glassRain'||kind==='callLaura'||kind==='knife'||kind==='chain'||kind==='sixer'||kind==='shame'||kind==='joke'||kind==='finger'||kind==='fury'||kind==='fame'||kind==='bettina'||kind==='grin'||kind==='meditate'||kind==='hair'||kind==='belch'||kind==='cashRain'||kind==='pushLeap'||kind==='jet'||kind==='scripture'||kind==='absorb'||kind==='mutate'||kind==='vape')return newSkill(w,slot,kind);
 const forwards=(q.x-p.x)*p.facing,difference=Math.abs(q.y-p.y);
 if(kind==='bitchLook'){
  const connected=forwards>0&&forwards<=630&&difference<115&&q.hp>0&&q.action!=='ko';
  const blocked=connected&&q.action==='block'&&grounded(q),locked=connected&&!blocked,duration=locked?2:.55,cue=w.tick*w.players.length+slot;
  w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:connected?q.x:p.x+p.facing*Math.max(160,Math.min(630,forwards)),t:duration,duration,locked,hit:connected,cue});
  if(locked){q.frozenUntil=w.time+2;q.action='frozen';q.actionTime=0;q.vx=0;q.vy=0;q.kickUntil=q.punchBufferedUntil=0;}
  if(blocked)w.effects.push({id:cue,kind,x:q.x,y:FLOOR-179-q.y,t:.22,block:true});
  return;
 }
 const range={sigma:0,smoke:370,monkey:570,royal:680,tyson:660,coffee:0,money:475,sniper:1020}[kind];
 const cue=w.tick*w.players.length+slot,blocked=q.action==='block'&&grounded(q);
 const connected=range>0&&forwards>0&&forwards<=range&&difference<(kind==='sniper'?90:kind==='monkey'?136:105)&&q.hp>0&&q.action!=='ko'
  &&(kind!=='royal'||(grounded(q)&&grounded(p)))
  &&(kind!=='tyson'||(Math.abs(q.y-p.y)<26&&p.y-floorAt(p)<26))
  &&(kind!=='sniper'||q.action!=='crouch');
 const hold=connected&&!blocked?(kind==='royal'?2:kind==='smoke'?1.25:kind==='tyson'?.7:0):0;
 const duration=Math.max(.56,hold);
 w.skills.push({kind,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:connected?q.x:p.x+p.facing*Math.min(range,Math.max(0,forwards)),t:duration,duration,locked:hold>0,hit:connected,cue});
 if(kind==='sigma'||kind==='coffee'){
  p.lookBuff=kind;p.buff=kind==='sigma'?5:4;
  if(kind==='coffee')p.tempHp=Math.min(30,p.tempHp+22);
  return;
 }
 if(!connected)return;
 const damage={smoke:5,monkey:25,royal:0,tyson:19,money:23,sniper:32}[kind];
 const before=q.hp+q.tempHp;
 strike(p,q,damage*(blocked?.24:1)*(p.buff>0?1.4:1));
 if(!blocked){
  if(kind==='smoke'){q.haze=Math.max(q.haze,3);q.poison=Math.max(q.poison,4);}
  if(kind==='monkey')q.stun=Math.max(q.stun,.45);
  if(kind==='monkey'||kind==='tyson'||kind==='sniper')q.x=Math.max(stageStart(w),Math.min(stageEnd(w),q.x+p.facing*(kind==='tyson'?92:48)));
  if(hold)q.holdUntil=Math.max(q.holdUntil,w.time+hold);
  q.vx=0;
  if(kind==='royal'||kind==='tyson')q.vy=0;
  q.action=kind==='royal'?'kneel':kind==='tyson'?'knockdown':'hit';
  q.actionTime=0;p.combo++;p.lastHit=0;
 }
 if(kind!=='royal'||blocked)w.effects.push({id:cue,kind,x:q.x,y:FLOOR-(kind==='tyson'?52:154)-q.y,t:.22,block:blocked,damage:Math.ceil(before-q.hp-q.tempHp)});
}
// Record edges independently of the current animation. A second pull near
// landing can start the next move without requiring an extra release.
function readDiagonal(p:Player,now:number){
 const i=p.input,h=+i.right-+i.left,v=+i.up-+i.down;
 const next=h*(v===1?1:v===-1?2:0);
 if(i.block||i.punch||i.special||i.special2||i.special3){
  p.tap=p.queuedDodge=0;
 }else if(next&&next!==p.diagonal){
  if(next===p.tap&&now-(p.tapAt??0)<=.52){
   p.queuedDodge=next;p.tap=0;
  }else p.tap=next;
  p.tapAt=now;
 }
 if(i.kick){
  if(!p.kickWasHeld){
   const d=p.dodge;
   p.comboDir=d&&now-d.start<.36?d.dir*(d.flip?1:2):
    now-(p.tapAt??0)<.24?p.queuedDodge:0;
  }
  p.tap=p.queuedDodge=0;
 }
 p.diagonal=next;
}
function moveDiagonal(w:World,p:Player,q:Player,dt:number){
 const previous=p.dodge;
 if(previous&&w.time-previous.start>=previous.duration-1e-8)delete p.dodge;
 const key=p.queuedDodge;
 if(!p.dodge&&key&&w.time-(p.tapAt??0)<.24){
  const flip=Math.abs(key)===1,dir=Math.sign(key);
  if(grounded(p)||(flip&&p.action==='jump'&&!previous&&p.y-floorAt(p)<160)){
   const duration=flip?.95:.38;
   let distance=flip?430:295;
   const gap=(q.x-p.x)*dir;
   // Pick a clear landing point instead of ending halfway inside a rival.
   if(w.players.length===2&&gap>0&&gap<distance+BODY_DISTANCE){
    const space=dir>0?stageEnd(w)-q.x:q.x-stageStart(w);
    distance=gap<=distance&&space>=BODY_DISTANCE?Math.max(distance,gap+BODY_DISTANCE):Math.max(0,gap-BODY_DISTANCE);
   }
   p.dodge={flip,dir,start:w.time,distance,duration};
   p.queuedDodge=0;
   if(flip){
    // Solve the remaining arc from the first jump's actual height.
    const height=p.y-floorAt(p);
    const launch=750*(duration+dt)-height/duration;
    p.vy=w.arena&&!p.base?Math.max(launch,p.vy):launch;
    p.jumpHeld=true;
   }
  }
 }
 const d=p.dodge;
 if(!d)return false;
 const u=Math.max(0,(w.time-d.start)/d.duration);
 const ease=(t:number)=>t*t*(3-2*t);
 const end=Math.min(1,u+dt/d.duration);
 const travel=d.distance*(ease(end)-ease(u));
 p.action=d.flip?'jump':'crouch';p.vx=0;
 p.x=Math.max(stageStart(w),Math.min(stageEnd(w),p.x+d.dir*travel));
 return true;
}
const echo=(p:Player)=>keystone(p.build,4)===1?12:0;
/** Ultra: a short windup, a dash into range, then a barrage that ends in a launch. */
function rush(w:World,p:Player,slot:number,dt:number){
 const u=p.ultra!,q=w.players[u.target],age=w.time-u.start;
 p.vx=0;p.vy=0;p.y=floorAt(p);p.facing=u.dir;
 const next=ULTRA.hits.findIndex(t=>age<t),punch=next>=0?next%2===0&&next!==5:false,due=next>=0?ULTRA.hits[next]:ULTRA.hits[5];
 if(age<ULTRA.windup){p.action='block';p.actionTime=age;}
 else{
  const pose=STRIKE_TIMING[punch?'punch':'kick'];
  p.action=punch?'punch':'kick';p.actionTime=Math.max(0,Math.min(pose.duration-.01,pose.active+age-due));p.hit=true;
 }
 if(!q||q.hp<=0){delete p.ultra;p.action='idle';p.actionTime=0;p.cooldown=.2;return;}
 const gap=(q.x-p.x)*u.dir;
 if(age>=ULTRA.windup&&age<ULTRA.dash)p.x=Math.max(stageStart(w),Math.min(stageEnd(w),p.x+u.dir*Math.min(2300*dt,Math.max(0,gap-BODY_DISTANCE-24))));
 if(u.hits<ULTRA.hits.length&&age>=ULTRA.hits[u.hits]){
  const last=++u.hits===ULTRA.hits.length;
  if(gap<-40||gap>250||Math.abs(q.y-p.y)>170||onCall(q)){
   // A whiffed rush ends early and leaves the attacker open.
   delete p.ultra;p.action='idle';p.actionTime=0;p.cooldown=.7;return;
  }
  const block=q.action==='block'&&grounded(q),before=q.hp+q.tempHp;
  strike(p,q,(last?16:4.4)*FIGHTERS[p.character].damage*(p.buff>0?1.4:1)*(block?.3:1)*(keystone(p.build,4)===2?1.4:1),true);
  if(!block&&q.holdUntil<=w.time&&(q.frozenUntil??0)<=w.time){
   delete q.ultra;q.action='hit';q.actionTime=0;q.vx=0;q.stun=last?.55:.2;
   if(last){q.vy=560;q.launch=u.dir*620;}
  }
  if(!block){p.combo++;p.lastHit=0;}
  w.effects.push({id:w.tick*w.players.length+slot,kind:last?'spinKick':punch?'punch':'kick',x:q.x-u.dir*24,y:FLOOR-q.y-(last?150:120+u.hits*27%90),t:.24,block,damage:Math.ceil(before-q.hp-q.tempHp),...(last&&!block?{tag:'ultra' as const}:{})});
 }
 if(age>=ULTRA.duration){delete p.ultra;p.action='idle';p.actionTime=0;}
}
export function step(w:World,dt:number){
 dt=Math.min(.04,Math.max(0,dt));w.tick++;w.effects=w.effects.filter(e=>(e.t-=dt)>0);w.skills=w.skills.filter(e=>(e.t-=dt)>0);
 if(w.phase!=='fight'){w.phaseTime-=dt;if(w.phaseTime<=0){if(w.phase==='intro')w.phase='fight';else if(w.phase==='roundover'){const[a,b]=w.players;w.round++;w.players=[{...makePlayer(a.character,WIDTH/2-SPAWN_OFFSET,1),wins:a.wins,...(a.bot?{bot:true}:{})},{...makePlayer(b.character,WIDTH/2+SPAWN_OFFSET,-1),wins:b.wins,...(b.bot?{bot:true}:{})}];w.time=0;w.phase='intro';w.phaseTime=2.4;}}return;}
 w.time+=dt;
 for(let slot=0;slot<w.players.length;slot++){
  if(w.players[slot].hp<=0&&(w.partySize||w.players.length===4))continue;
  const p=w.players[slot],q=w.players[enemy(w,slot)],f=FIGHTERS[p.character];const rate=p.build&&['punch','kick','airKick','spinKick'].includes(p.action)?1+.05*p.build.r[19]+(keystone(p.build,3)===2?.12:0):1;p.cooldown=Math.max(0,p.cooldown-dt*rate);p.actionTime+=dt*rate;p.lastHit+=dt;if(p.lastHit>1.3)p.combo=0;
  if(p.more)p.more=Math.max(0,p.more-dt);
  if(p.signature)advance(p,q,w,dt,stageStart(w),stageEnd(w),strike);
  if((p.vanUntil??0)>w.time){p.vx=0;continue}
  if(p.vanUntil)delete p.vanUntil;
  readDiagonal(p,w.time);
  // Only a fresh press counts, so holding or mashing block stays a normal block.
  if(p.input.block&&!p.guardHeld&&w.time>=(p.guardLock??0)){p.guardUntil=w.time+PERFECT_WINDOW;p.guardLock=w.time+.35;}
  p.guardHeld=p.input.block;
  // Remember the press through short recoveries and hit stun.
  if(p.input.ultra)p.ultraUntil=w.time+.35;
  if(p.ultra&&(p.stun>0||p.holdUntil>w.time||(p.frozenUntil??0)>w.time))delete p.ultra;
  const use=p.input.heal?'heal':p.input.power?'power':p.input.ammo?'ammo':null;
  if(use&&!p.itemHeld&&p.hp>0){
   if(use==='heal')p.hp=Math.min(p.maxHp??100,p.hp+25);
   if(use==='power')p.energy=Math.min(100,p.energy+50);
   if(use!=='ammo'||!p.rocketUsed){
    if(use==='ammo'){p.rocketUsed=true;p.rocketAt=w.time+.43;}
    w.skills.push({kind:use,owner:slot,target:enemy(w,slot),sourceX:p.x,targetX:q.x,t:.68,duration:.68,cue:w.tick*w.players.length+slot});
   }
  }
  p.itemHeld=!!use;
  if(p.rocketAt&&w.time>=p.rocketAt){
   delete p.rocketAt;
   if(!onCall(q)){
    const block=q.action==='block',damage=block?6:30;
    strike(p,q,damage);
    w.effects.push({id:w.tick*w.players.length+slot,x:q.x,y:FLOOR-q.y-155,t:.26,block,damage,kind:'rocket'});
   }
  }
  if(p.dodge&&p.action!==(p.dodge.flip?'jump':'crouch'))delete p.dodge;
  if(p.launch){p.x=Math.max(stageStart(w),Math.min(stageEnd(w),p.x+p.launch*dt));p.launch*=Math.exp(-3.6*dt);if(Math.abs(p.launch)<8)delete p.launch;}
  if(p.spinAt&&p.action!=='special2')delete p.spinAt;
  if(p.spinAt&&w.time>=p.spinAt){
   if(Math.abs(p.x-q.x)<=265&&Math.abs(p.y-q.y)<175&&!onCall(q)){
    const block=q.action==='block',damage=block?2:11;
    strike(p,q,damage);w.effects.push({id:w.tick*w.players.length+slot,kind:'whirl',x:q.x,y:FLOOR-147-q.y,t:.19,block,damage});
    if(!block){q.action='hit';q.actionTime=0;q.stun=.18;}
   }
   if(p.actionTime>.63)delete p.spinAt;else p.spinAt+=.26;
  }
  if(p.laura){
   const l=p.laura;
   if(w.time>=(p.helperUntil??0)||p.hp<=0)delete p.laura;
   else{
    const dx=q.x-l.x;
    if(Math.abs(dx)>2)l.dir=Math.sign(dx);
    const target=Math.max(stageStart(w),Math.min(stageEnd(w),q.x-l.dir*132));
    const old=l.x;
    l.x=moveTowards(l.x,target,640*dt);
    l.y=moveTowards(l.y,floorAt(q),810*dt);
    l.running=Math.abs(target-l.x)>5;
    l.stride+=Math.abs(old-l.x);
    if(w.time>=(p.nextStrike??0)&&Math.abs(q.x-l.x)<=168&&Math.abs(q.y-l.y)<120&&q.hp>0&&!onCall(q)){
     p.nextStrike=w.time+.87;l.strike=w.time;
     const block=q.action==='block',damage=block?1:6;
     strike(p,q,damage);
     w.effects.push({id:w.tick*w.players.length+slot,kind:'punch',x:q.x-l.dir*28,y:FLOOR-q.y-190,t:.2,block,damage});
    }
   }
  }else if(p.character!==30&&p.helperUntil&&p.nextStrike&&w.time<=p.helperUntil&&w.time>=p.nextStrike){
   p.nextStrike+=1;
   if(Math.abs(q.y-p.y)<90&&!onCall(q)){
    const block=q.action==='block';
    strike(p,q,block?1:p.character===21?8:p.character===30?6:5);
    w.effects.push({id:w.tick*w.players.length+slot,kind:'punch',x:q.x,y:FLOOR-107,t:.19,block});
   }
  }
  // Keep the stick direction that was pressed with a tap during recovery.
  if((p.input.punch&&!p.punchWasHeld)||(p.input.kick&&!p.kickWasHeld)){
   p.queuedDir=Number(p.input.right)-Number(p.input.left);
   p.queuedVertical=Number(p.input.up)-Number(p.input.down);
   p.queuedAir=p.input.kick&&!grounded(p);
   p.kickUntil=p.input.kick?w.time+(p.queuedAir||p.input.up?.21:.145):0;
   p.punchBufferedUntil=p.input.kick?0:w.time+(p.character===4?.22:.145);
  }
  p.kickWasHeld=p.input.kick;
  p.punchWasHeld=p.input.punch;
  if(p.character===29&&p.action==='special2'&&p.hit&&p.hp>0){
   const elapsed=p.actionTime-attackFor(p).active;
   const healing=Math.min(2,elapsed)-Math.max(0,elapsed-dt);
   if(healing>0)p.hp=Math.min(p.maxHp??100,p.hp+10*healing);
  }
  if(p.character===25&&p.action==='special3'&&p.hit&&p.hp>0){
   const elapsed=p.actionTime-THIRD[25].active;
   const healing=Math.max(0,Math.min(2,elapsed)-Math.max(0,elapsed-dt));
   if(healing>0)p.hp=Math.min(p.maxHp??100,p.hp+10*healing);
  }
  if(p.poison>0){hurt(p,4.2*Math.min(dt,p.poison));p.poison=Math.max(0,p.poison-dt);}
  if(p.hacked>0){hurt(p,3*Math.min(dt,p.hacked));p.hacked=Math.max(0,p.hacked-dt);}
  p.haze=Math.max(0,p.haze-dt);p.buff=Math.max(0,p.buff-dt);if(p.buff<1e-8){p.buff=0;}if(p.buff===0){p.tempHp=0;delete p.lookBuff;}
  if(onCall(p)&&p.actionTime>=.3&&Math.hypot(p.x-q.x,p.y-q.y)<235)strike(p,q,10*dt);
  const attack=attackFor(p);
  if(!p.dodge&&(!attack||p.actionTime>=attack.duration))p.facing=q.x>=p.x?1:-1;
  const dance=w.skills.find(e=>e.kind==='tandem'&&e.target===slot);
  if(dance&&!onCall(p)&&Math.hypot(p.x-w.players[dance.owner].x,p.y-w.players[dance.owner].y)<=325){
   p.danceUntil=w.time+dance.t;
   p.action='idle';p.y=floorAt(p);p.vx=p.vy=p.kickUntil=p.punchBufferedUntil=0;
   hurt(p,10*Math.min(dt,dance.t));continue;
  }
  delete p.danceUntil;
  if(p.frozenUntil!==undefined){
   if(w.time+1e-8<p.frozenUntil){p.vx=0;p.vy=0;p.action='frozen';p.kickUntil=p.punchBufferedUntil=0;continue;}
   delete p.frozenUntil;p.action='idle';p.actionTime=0;
  }
  if(p.turnedUntil){
   if(w.time<p.turnedUntil){p.facing=q.x>=p.x?-1:1;p.action='idle';p.vx=0;continue;}
   delete p.turnedUntil;
  }
  if(p.holdUntil>0){
   if(w.time+1e-8<p.holdUntil){p.vx=0;if(p.action!=='kneel'&&p.action!=='knockdown'){p.action='hit';p.actionTime=0;}continue;}
   p.holdUntil=0;p.action='idle';p.actionTime=0;
  }
  if(!p.input.up)delete p.jumpHeld;
  // Cross once during the invisible interval. Leave room behind a cornered target.
  if(p.character===26&&p.action==='special3'&&p.actionTime>=.55&&p.actionTime-dt<.55){
   const side=-q.facing,end=stageEnd(w);
   p.x=Math.max(stageStart(w),Math.min(end,q.x+side*142));
   if((p.x-q.x)*side<BODY_DISTANCE)q.x=p.x-side*BODY_DISTANCE;
   p.facing=-side;p.base=q.base;p.y=q.y;p.vx=p.vy=p.launch=0;
  }
  const mouseLeap=p.character===8&&p.action==='special'&&!p.hit;
  if(p.character===19&&p.action==='special3'&&!p.hit&&p.actionTime>=.47){
   const ratio=(t:number)=>Math.max(0,Math.min(1,(t-.47)/(THIRD[19].active-.47)));
   const u=ratio(p.actionTime),travel=460*(u-ratio(p.actionTime-dt));
   const gap=(q.x-p.x)*p.facing-BODY_DISTANCE;
   p.x+=p.facing*Math.min(Math.max(0,gap),travel);
   p.y=floorAt(p)+4*205*u*(1-u);p.vy=0;
  }else if(mouseLeap&&p.actionTime>=MAUSIG.takeoff){
   const interval=MAUSIG.land-MAUSIG.takeoff;
   const u=Math.min(1,(p.actionTime-MAUSIG.takeoff)/interval),prev=Math.max(0,(p.actionTime-MAUSIG.takeoff-dt)/interval);
   const maxMove=Math.max(0,(q.x-p.x)*p.facing-BODY_DISTANCE);
   p.x=Math.max(stageStart(w),Math.min(stageEnd(w),p.x+p.facing*Math.min(maxMove,(u-prev)*MAUSIG.distance)));
   p.y=floorAt(p)+4*MAUSIG.height*u*(1-u);p.vy=0;
  }else gravity(p,dt,w.arena?decks[w.arena]:undefined,w.time,w.road?routeProps(w.road.site):w.partySize&&w.arena?scenery[w.arena]:undefined);
  if(p.bounceAt!==undefined){p.vx=0;continue;}
  if((p.seat??0)>w.time){p.action='crouch';p.vx=p.stun=0;continue}
  if(p.stun>0){p.vx=0;p.stun=Math.max(0,p.stun-dt);p.action='hit';p.actionTime=0;continue;}
  if(p.ultra){rush(w,p,slot,dt);continue;}
  if(p.signature){
   const s=p.signature;
   p.vx=0;
   if(s.key===6){
    p.x=Math.max(stageStart(w),Math.min(stageEnd(w),s.x-s.dir*90*Math.sin(Math.PI*(w.time-s.start)/1.64)));
    p.action='walk';p.facing=(w.time-s.start<.82?-1:1)*s.dir;
   }else p.action='idle';
   continue;
  }
  if(p.action==='hit'&&p.actionTime<.26){p.vx=0;continue;}
  if(attack&&p.actionTime<attack.duration){
   if(p.character===23&&p.action==='special2'&&!p.hit){
    p.x+=p.facing*Math.min(790*dt,Math.max(0,(q.x-p.x)*p.facing-132));
   }
   // Commit to the chosen screen direction until landing. Stop at body contact.
   if(p.rising&&(p.action==='punch'||p.action==='airKick')&&!grounded(p)){
    const gap=(q.x-p.x)*p.facing;
    const travel=Math.min(Math.abs(p.vx)*dt,gap>0?Math.max(0,gap-BODY_DISTANCE):Infinity);
    p.x=Math.max(stageStart(w),Math.min(stageEnd(w),p.x+p.facing*travel));
   }
   const tech=currentTechnique(p);
   const tornado=tech==='sky'||tech==='sweep';
   if(tornado&&!p.secondPass&&p.actionTime>=.385){
    p.secondPass=true;p.hit=false;
   }
   if(tech==='slide'||tech==='leap'){
    const gap=(q.x-p.x)*p.facing;
    const u=Math.min(1,p.actionTime/.44);
    const travel=(tech==='slide'?980:815)*(1-u*u)*dt*(p.haze>0?.5:1);
    const limit=gap>0?Math.max(0,gap-BODY_DISTANCE):Infinity;
    p.x=Math.max(stageStart(w),Math.min(stageEnd(w),p.x+p.facing*Math.min(limit,travel)));
   }else if(tech&&tech!=='uppercut'&&!p.rising){
    const gap=(q.x-p.x)*p.facing-BODY_DISTANCE;
    const drive=tornado?95:tech==='roundhouse'?184:138;
    if(gap>0&&p.actionTime<(tornado?.43:attack.active))
     p.x+=p.facing*Math.min(gap,drive*dt*(p.haze>0?.5:1));
   }
   if(!p.hit&&p.actionTime>=attack.active){
    if(onCall(q)&&!['diary','callLaura','shem','banknote','shame','absorb','mutate','wine','disciples','moreShake','cigarette','meditate','tandem','chick','busy','eat','drink','rage','flex','sigma','coffee','fiveMinutes','fame'].includes(p.action==='special'?f.skill1:p.action==='special2'?f.skill2:p.action==='special3'?THIRD[p.character].kind:'')){p.hit=true;continue;}
    if(p.action==='special3'){p.hit=true;thirdSkill(w,slot);continue;}
    if(p.action==='special'||p.action==='special2'){p.hit=true;skill(w,slot,p.action==='special2');continue;}
    const kind=p.action as Strike,timing=tech?techniques[tech]:STRIKE_TIMING[kind];
    const punch=kind==='punch',air=kind==='airKick',spin=kind==='spinKick';
    const forward=(q.x-p.x)*p.facing;
    // Stop the fist at the edge of the opponent’s torso, not their center.
    const limb=CONTACT_REACH[punch?'punch':'kick'][p.character];
    const edge=blockedEdge(q);
    const reach=limb+edge+(air?14:spin?10:0)-(p.rising?12:0);
    const strikeY=tech==='uppercut'?p.y+223+65*Math.min(1,p.actionTime/.21):p.y+(punch?203:air?135:spin?68:171)+(p.rising?38:0);
    const height=tech==='leap'?strikeY>=q.y+60&&strikeY<=q.y+(q.action==='crouch'?143:320):tech==='uppercut'?strikeY>=q.y+56&&p.y+165<=q.y+300:tech==='sky'?(!p.secondPass||!grounded(p))&&strikeY>=q.y+40&&strikeY<=q.y+(q.action==='crouch'?132:315):p.rising?strikeY>=q.y+65&&strikeY<=q.y+(q.action==='crouch'?195:339):air?p.y>18&&p.y-q.y<=146&&q.y-p.y<70:spin?p.y-floorAt(p)<12&&Math.abs(q.y-p.y)<62:Math.abs(p.y-q.y)<(punch?88:109);
    const duck=q.action==='crouch'&&punch;
    if(p.actionTime<=(tornado&&p.secondPass?.465:timing.activeEnd)+1e-8&&forward>0&&forward<=reach&&height&&!duck&&q.action!=='ko'&&q.hp>0){
     // Scan the visible contact window. A whiff on the first frame does not
     // consume the hit, but confirmed contact can only damage once per strike.
     p.hit=true;
     const blocked=q.action==='block'&&grounded(q);
     const healthBefore=q.hp+q.tempHp;
     if(blocked&&!q.bot&&(q.guardUntil??0)>=w.time){
      const mirror=keystone(q.build,1)===2;
      delete q.guardUntil;q.cooldown=0;q.energy=Math.min(100,q.energy+(mirror?30:18));
      p.stun=.45;p.vx=0;p.combo=0;delete p.chain;
      if(mirror)hurt(p,14);
      w.effects.push({id:w.tick*w.players.length+slot,kind,x:p.x+p.facing*Math.max(0,forward-edge),y:FLOOR-strikeY,t:.3,block:true,damage:0,tag:'perfect'});
      continue;
     }
     let finisher:'launch'|'stagger'|undefined;
     if(!p.bot&&!blocked&&!(tornado&&p.secondPass)){
      p.chain=((p.combo?p.chain??'':'')+(punch?'P':'K')).slice(-3);
      finisher=FINISHERS[p.chain];
      if(finisher)delete p.chain;
     }
     strike(p,q,(tornado&&p.secondPass?4:timing.damage)*f.damage*(p.buff>0?1.4:1)*(blocked?.13:1)*(finisher?keystone(p.build,2)===2?2.1:1.5:1),true);p.energy=Math.min(100,p.energy+(tornado&&p.secondPass?0:blocked?6:punch?12:16));
     const contactX=p.x+p.facing*Math.max(0,forward-edge);
     const contactY=FLOOR-strikeY;
     // A normal hit still deals damage and earns PP. Preserve committed
     // moves, including their facing, momentum and pending contact frame.
     const move=attackFor(q);
     const committed=move&&q.actionTime<move.duration;
     if(!committed&&q.holdUntil<=w.time&&(q.frozenUntil??0)<=w.time)
      q.x=Math.max(stageStart(w),Math.min(stageEnd(w),q.x+p.facing*(blocked?12:tornado&&!p.secondPass?9:tech==='roundhouse'?70:37)));
     if(!blocked){
      if(!committed){
       q.vx=0;
       if(q.action!=='kneel'&&q.action!=='knockdown'&&q.action!=='frozen'){
        q.action='hit';q.actionTime=0;
        if(tech==='uppercut'&&q.holdUntil<=w.time){q.vy=430;q.stun=.31;}
       }
      }
      p.combo++;p.lastHit=0;
      if(finisher&&q.holdUntil<=w.time&&(q.frozenUntil??0)<=w.time&&!q.signature&&!q.ultra&&q.action!=='kneel'&&q.action!=='knockdown'){
       q.action='hit';q.actionTime=0;
       if(finisher==='launch'){q.stun=.4;q.vy=470;q.launch=p.facing*430;}else q.stun=.6;
      }
     }
     w.effects.push({id:w.tick*w.players.length+slot,kind,x:contactX,y:contactY,t:.22,block:blocked,damage:Math.ceil(healthBefore-q.hp-q.tempHp),...(finisher?{tag:'finish' as const}:{})});
    }
   }
   continue;
  }
  delete p.tech;delete p.secondPass;
  const input=p.input;
  const queued=(p.kickUntil??0)>w.time||p.punchBufferedUntil>w.time;
  const vertical=queued?p.queuedVertical:Number(input.up)-Number(input.down);
  if(p.cooldown<=0&&!input.block){let type:Attack|undefined;
   if((p.ultraUntil??0)>w.time&&p.energy>=ULTRA_COST&&grounded(p)){
    delete p.ultraUntil;
    p.ultra={start:w.time,target:enemy(w,slot),hits:0,dir:q.x>=p.x?1:-1};
    p.energy=0;p.cooldown=ULTRA.duration+.2;p.vx=0;p.kickUntil=p.punchBufferedUntil=0;delete p.dodge;delete p.comboDir;p.rising=false;
    continue;
   }
   if(input.special3&&p.energy>=SKILL_COST[2])type='special3';else if(input.special2&&p.energy>=SKILL_COST[1])type='special2';else if(input.special&&p.energy>=SKILL_COST[0]&&(p.character!==8||grounded(p)))type='special';else if(input.kick||(p.kickUntil??0)>w.time)type=!grounded(p)||vertical===1||(queued&&p.queuedAir)?'airKick':vertical===-1?'spinKick':'kick';else if(input.punch||p.punchBufferedUntil>w.time)type='punch';
   const combo=(p.kickUntil??0)>w.time&&(type==='kick'||type==='airKick'||type==='spinKick')?p.comboDir:0;
   if(combo)type=Math.abs(combo)===1?'airKick':'spinKick';
   if(type){
    const spell=p.build?.spells[['special','special2','special3'].indexOf(type)];
    if(spell&&spell>=4){
     if(w.partySize&&slot<w.partySize&&signatures[p.character]?.[spell-4]&&((p.build?.mastery??0)&(1<<(spell-4)))){
      p.signature={key:p.character*2+spell-4,start:w.time,x:p.x,dir:q.x>=p.x?1:-1,hits:0};
      p.energy-=50-echo(p);p.cooldown=1.65;p.action='idle';p.actionTime=p.vx=0;
     }
     continue;
    }
    if(spell&&p.build){
     const rank=p.build.r[21+spell];
     p.energy-=50-echo(p);p.cooldown=.85;p.action='idle';p.actionTime=0;
     p.cast={spell,until:w.time+.6,x:q.x,y:q.y};
     if(spell===2)p.hp=Math.min(p.maxHp??100,p.hp+(20+5*rank)*(1+.06*p.build.r[20]+.12*p.build.gear[4]));
     else{
      strike(p,q,(spell===1?22+5*rank:20)*(q.input.block?.25:1));
      if(spell===3)q.slowUntil=w.time+2+.5*rank;
     }
     continue;
    }
    delete p.comboDir;
    delete p.dodge;
    const horizontal=queued?p.queuedDir??0:Number(input.right)-Number(input.left);
    p.rising=(type==='punch'||type==='airKick')&&vertical===1&&horizontal!==0;
    if(combo){
     p.rising=false;p.facing=Math.sign(combo);
     p.tech=type==='airKick'?'leap':'slide';
     if(p.tech==='leap'){
      const height=p.y-floorAt(p);
      p.vy=660-height/.42;p.y+=1;p.jumpHeld=true;
     }
    }else if(p.rising)p.facing=horizontal;
    else if(type==='airKick')p.tech='sky';
    else if(type==='spinKick')p.tech='sweep';
    else if(type==='punch'&&vertical===1)p.tech='uppercut';
    else if(horizontal===-p.facing&&grounded(p)){
     if(type==='punch')p.tech='backfist';
     if(type==='kick')p.tech='roundhouse';
    }
    p.kickUntil=p.punchBufferedUntil=0;
    // A kick tapped just after takeoff should follow the same low arc as up+kick.
    // Leave deliberate high platform jumps intact once above the opponent.
    if(!combo&&type==='airKick'&&w.arena&&p.vy>590&&p.y-floorAt(p)<155&&Math.abs(q.y-floorAt(p))<100){
     p.vy=Math.sqrt(3000*(162-(p.y-floorAt(p))));
    }
    const landingKick=type==='airKick'&&queued&&p.queuedAir&&vertical!==1;
    delete p.queuedAir;
    if((type==='airKick'||p.rising)&&grounded(p)&&!landingKick){p.vy=590;p.y+=1;}
    if(p.character===29&&type==='special3')p.glassX=q.x;
    p.vx=p.rising?horizontal*235*f.speedFactor*(p.haze>0?.5:1):0;p.action=type;p.actionTime=0;p.hit=false;const timing=attackFor(p,type);p.cooldown=Math.max(timing.duration,timing.cooldown/f.speedFactor);if(type==='special')p.energy-=SKILL_COST[0];if(type==='special2')p.energy-=SKILL_COST[1];if(type==='special3')p.energy-=SKILL_COST[2];if(type.startsWith('special'))p.energy+=echo(p);continue;}
  }
  if(moveDiagonal(w,p,q,dt))continue;
  if(input.block&&grounded(p)){p.vx=0;p.action='block';continue;}
  if(input.up&&grounded(p)&&!p.jumpHeld){
   const props=w.road?routeProps(w.road.site):w.partySize&&w.arena?scenery[w.arena]:undefined;
   if(props)p.bounced=false;
   const height=props?Math.max(...props.map(d=>d.height)):w.arena?decks[w.arena].height:0;
   p.vy=props?Math.sqrt(3000*Math.max(180,height+44-floorAt(p))):w.arena&&!p.base?Math.sqrt(3000*(height+44)):590;p.vy*=1+.05*(p.build?.r[18]??0);p.y+=1;
   p.jumpHeld=true;
  }
  if(input.down&&grounded(p)&&!input.left&&!input.right){p.vx=0;p.action='crouch';continue;}
  const dir=Number(input.right)-Number(input.left);
  const pace=p.build?1+p.build.gear[3]*.08+.04*p.build.r[15]+(!grounded(p)?.06*p.build.r[16]:0)+(p.hp<(p.maxHp??100)*.4?.08*p.build.r[17]:0)+(crowned(p.build.r,3)?.08:0)+(keystone(p.build,3)===2?.12:0):1;
  const maxSpeed=(w.road&&slot<w.partySize!?1.65:1)*pace*((p.slowUntil??0)>w.time?.3:1)*(!grounded(p)&&p.action==='jump'?380:235)*f.speedFactor*((p.hasteUntil??0)>w.time?1.8:1)*(p.haze>0?.5:1);
  // Release stops at the next step. Reverse instantly but build up the new step,
  // rather than using facing to decide a screen-left or screen-right input.
  if(!dir||(Math.sign(p.vx)!==dir))p.vx=0;
  if(dir)p.vx=moveTowards(p.vx,dir*maxSpeed,(!grounded(p)?1700:4400)*dt);
  const next=Math.max(stageStart(w),Math.min(stageEnd(w),p.x+p.vx*dt));
  const oldDistance=Math.abs(p.x-q.x),newDistance=Math.abs(next-q.x);
  const over=p.y-q.y>72||q.y-p.y>72||q.dodge?.flip;
  const moved=next!==p.x&&(w.partySize||w.players.length===4||over||((newDistance>=BODY_DISTANCE||newDistance>oldDistance)&&((next-q.x)*(p.x-q.x)>=0)));
  if(moved)p.x=next;else p.vx=0;
  p.action=!grounded(p)?'jump':moved?'walk':'idle';
 }
 // Clear any residual overlap when a rival moved during a crossing.
 if(w.players.length===2){
  const [a,b]=w.players;
  const gap=Math.abs(a.x-b.x);
  if(!a.dodge&&!b.dodge&&grounded(a)&&grounded(b)&&gap<BODY_DISTANCE){
   const [left,right]=a.x<=b.x?[a,b]:[b,a];
   const offset=Math.min(8,(BODY_DISTANCE-gap)/2);
   left.x=Math.max(stageStart(w),left.x-offset);
   right.x=Math.min(stageEnd(w),right.x+offset);
  }
 }
 if(w.partySize||w.players.length===4){
  for(const p of w.players)if(p.hp<=0){p.action='ko';p.vx=p.vy=p.y=p.base=0;}
  const a=w.players.slice(0,w.partySize??2).some(p=>p.hp>0),b=w.players.slice(w.partySize??2).some(p=>p.hp>0);
  if(!a||!b){w.phase='over';w.winner=a?0:b?1:-1;w.phaseTime=3}
  return;
 }
 if(w.players.some(p=>p.hp<=0)){const[a,b]=w.players;const winner=a.hp===b.hp?-1:a.hp>b.hp?0:1;w.winner=winner;if(winner===0||winner===1)w.players[winner].wins++;else{a.wins++;b.wins++;}if(a.hp<=0)a.action='ko';if(b.hp<=0)b.action='ko';w.phase=a.wins>=3||b.wins>=3?'over':'roundover';w.phaseTime=3;}
}
export function sanitizeInput(value:unknown):Input{const input=blankInput();if(value&&typeof value==='object')for(const key of Object.keys(input)as(keyof Input)[])input[key]=(value as Record<string,unknown>)[key]===true;return input;}
