'use client';
import {useEffect,useRef,useState} from 'react';
import {FIGHTERS} from '@/lib/fighters';
import {Portrait} from './ArenaMenu';
import {foes as names,sites,type Member,type Save} from '@/lib/expedition';
import {loadTown,locals,type Place,type Point,type Town} from '@/lib/town';
import {TILE,TownArt} from '@/lib/town-art';
import {TownLife,type View} from '@/lib/town-life';
import {clock,course,ghostAt,medal,medalColors,medalNames,races,readGhost,Run,writeGhost,type Ghost} from '@/lib/race';
import {drive,mount,type Ride} from '@/lib/ride';
import {paintRide} from '@/lib/ride-art';
import {TownFolk} from '@/lib/town-folk';
import {golden,TownSky,weather,weatherNames} from '@/lib/town-weather';
import {TownSound} from '@/lib/town-audio';
import {season} from '@/lib/season';
import {FlagCheckered,Moped,PersonSimpleWalk,CloudFog,CloudLightning,CloudRain,CloudSnow,Sun,Moon} from '@phosphor-icons/react';
import './town-map.css';

const count=(mask:number)=>mask.toString(2).replaceAll('0','').length;
export type TownAction={label:string;run:()=>void;main?:boolean};
type Foe=Point&{site:number;id:number;to:Point;from:number;node:number;face:number;gait:number;alert:number;tx:number};
const RUN=19,WALK=4.5,CHASE=13.5,TALL=8.6,CRUISE=29,CLASH=1050;
const paint=['#d8402f','#2f8fd8','#e0a12a','#3a9a5c','#9a55c8','#e06a2c','#d84a86','#39a7a0'];
type Outcome={race:number;ms:number;coins:number;best:boolean;gap?:number};
const skies={clear:Sun,rain:CloudRain,storm:CloudLightning,fog:CloudFog,snow:CloudSnow,blizzard:CloudSnow};
// Keep the painted town between fights.
let shared:{town:Town;art:TownArt;life:TownLife;folk:TownFolk;sky:TownSky;map:HTMLCanvasElement}|undefined;
// Whoever rode into a fight rides on after it.
let saddled=false;
const sprites=new Map<number,HTMLImageElement>();
function sprite(id:number){
 let img=sprites.get(id);
 if(!img){img=new Image();img.src='/animation/'+(id<8?'menu-fighters-optic':id===8?'mila-card':'card'+id)+'.webp';sprites.set(id,img)}
 return img;
}
export function nightness(date=new Date()){
 const h=date.getHours()+date.getMinutes()/60;
 return h<12?Math.max(0,Math.min(1,(7.5-h)/2.5)):Math.max(0,Math.min(1,(h-17.5)/4));
}
export default function TownMap({save,name,others,goal,mark,courier,actions,found,bottles,paused,truce,fight,collect,leave,walk,muted,race}:{
 save:Save;name:string;muted:boolean;race:(i:number,ms:number)=>{coins:number;best:boolean};others:(Member&{busy?:boolean})[];goal?:string;mark:string;courier?:number;found:number[];bottles:number;paused:boolean;truce:boolean;
 actions:(p:Place)=>TownAction[];fight:(site:number)=>void;collect:(i:number)=>void;leave:(p:[number,number])=>void;walk:(p:[number,number],ride:boolean)=>void;
}){
 const canvas=useRef<HTMLCanvasElement>(null),big=useRef<HTMLCanvasElement>(null);
 const [ready,setReady]=useState(!!shared),[failed,fail]=useState(false),[tries,retry]=useState(0);
 const [near,setNear]=useState<string>(),[street,setStreet]=useState(''),[open,setOpen]=useState(false),[auto,setAuto]=useState(false);
 const [riding,setRiding]=useState(saddled),[racing,setRacing]=useState(false),[clashing,setClashing]=useState(false),[result,setResult]=useState<Outcome>(),[now,setNow]=useState(()=>({sky:weather(),night:nightness()>.5}));
 const saddle=useRef<(on?:boolean)=>void>(()=>{}),compete=useRef<(race:number|undefined)=>void>(()=>{});
 const props=useRef({muted,race,others,goal,courier,fight,found,bottles,paused,truce,collect,actions,leave,walk,name});props.current={muted,race,others,goal,courier,fight,found,bottles,paused,truce,collect,actions,leave,walk,name};
 const go=useRef<(p:Point)=>void>(()=>{}),overview=useRef(open);overview.current=open;
 useEffect(()=>{
  if(shared)return;
  let live=true;fail(false);
  loadTown().then(town=>new Promise<void>(done=>setTimeout(()=>{
   if(!shared){const art=new TownArt(town);shared={town,art,life:new TownLife(town),folk:new TownFolk(town),sky:new TownSky(town),map:art.overview(2000)}}
   done();
  },30))).then(()=>{if(live)setReady(true)}).catch(()=>{if(live)fail(true)});
  return ()=>{live=false};
 },[tries]);
 useEffect(()=>{
  if(!ready||!shared)return;
  const {town,art,life,map,folk,sky}=shared,el=canvas.current!,g=el.getContext('2d',{alpha:false})!;
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let me=town.start(save),face=1,gait=0,frame=0,then=performance.now(),slow=0,hit:{at:number;site:number;id:number;shot?:HTMLCanvasElement}|undefined,grace=2.2;
  const loot=town.bottles();let pops:(Point&{at:number;text:string})[]=[];
  const cam={...me},held=new Set<string>();
  let path:Point[]=[],guide:Point[]=[],guided='',stick:{id:number;ox:number;oy:number;x:number;y:number;at:number;live:boolean}|undefined;
  let width=0,height=0,dpr=1,scale=6,dark=nightness();
  const friends=new Map<string,Point&{face:number;gait:number;a:number;pace:number}>();
  const sound=new TownSound();
  let ride:Ride|undefined=saddled?mount(me):undefined,shake=0,run:Run|undefined,ghost:Ghost|undefined,split:{text:string;at:number;good:boolean}|undefined,shout:{text:string;at:number}|undefined;
  const marks:{ax:number;ay:number;bx:number;by:number;at:number}[]=[];
  sky.set(weather(),true);sky.onThunder=()=>sound.thunder();sky.onBurst=size=>sound.firework(size);folk.onScare=()=>sound.horn();
  saddle.current=on=>{
   const next=on??!ride;if(next===!!ride||run&&!next)return;
   ride=next?mount(me,face<0?Math.PI:0):undefined;saddled=next;setRiding(next);sound.mount(next);path=path.length?town.route(me,path.at(-1)!,next):path;
  };
  compete.current=i=>{
   if(i===undefined){run=undefined;setRacing(false);grace=4;return}
   const c=course(town,i);run=new Run(c);ghost=readGhost(i);path=[];setAuto(false);setResult(undefined);setRacing(true);
   me={...c.path[0]};const a=c.path.find(p=>Math.hypot(p.x-me.x,p.y-me.y)>5)??c.path[1];
   ride=mount(me,Math.atan2(a.y-me.y,a.x-me.x));saddled=true;setRiding(true);shout={text:'3',at:performance.now()};sound.count();
  };
  const measure=()=>{
   width=el.clientWidth;height=el.clientHeight;dpr=Math.min(2,devicePixelRatio||1);
   const s=Math.max(4.6,Math.min(9,Math.min(width,height)/66));
   const res=Math.round(TILE*s*dpr)/TILE;scale=res/dpr;
   el.width=Math.round(width*dpr);el.height=Math.round(height*dpr);
  };
  measure();
  const observer=new ResizeObserver(measure);observer.observe(el);
  // Streets are patrolled by the fighters who live around the corner.
  const foes:Foe[]=[];
  function spawn(){
   const ring=town.around(me,230).filter(i=>Math.hypot(town.nodes[i].x-me.x,town.nodes[i].y-me.y)>70&&town.street(town.nodes[i]));
   if(!ring.length)return;
   const node=ring[Math.floor(Math.random()*ring.length)],p=town.nodes[node];
   const home=(s:number)=>{const q=town.places.find(o=>o.sites.includes(s));return q?Math.hypot(q.x-p.x,q.y-p.y):9999};
   const pool=locals.filter(s=>sites[s].boss!==save.fighter&&!foes.some(f=>f.id===sites[s].boss)).sort((a,b)=>home(a)-home(b)).slice(0,5);
   if(!pool.length)return;
   const site=pool[Math.floor(Math.random()*pool.length)];
   foes.push({...p,to:p,from:node,node,site,id:sites[site].boss,face:1,gait:Math.random()*6,alert:0,tx:0});
   sprite(sites[site].boss);
  }
  const camera=()=>({
   x:Math.max(width/2/scale,Math.min(town.w-width/2/scale,cam.x)),
   y:Math.max(height/2/scale,Math.min(town.h-height/2/scale,cam.y))
  });
  go.current=p=>{if(run)return;path=town.route(me,p,!!ride);setAuto(true)};
  const stop=()=>{if(path.length){path=[];setAuto(false)}};
  const world=(x:number,y:number)=>{const c=camera(),r=el.getBoundingClientRect();return {x:c.x+(x-r.left-width/2)/scale,y:c.y+(y-r.top-height/2)/scale}};
  const down=(e:PointerEvent)=>{if(stick||props.current.paused)return;el.setPointerCapture(e.pointerId);stick={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:0,y:0,at:performance.now(),live:false}};
  const drag=(e:PointerEvent)=>{
   if(stick?.id!==e.pointerId)return;
   let x=e.clientX-stick.ox,y=e.clientY-stick.oy;const d=Math.hypot(x,y);
   if(d>9&&!stick.live){stick.live=true;stop()}
   // The base follows a thumb that wanders off, so turning stays quick.
   if(d>52){stick.ox+=x*(1-52/d);stick.oy+=y*(1-52/d);x*=52/d;y*=52/d}
   stick.x=x/52;stick.y=y/52;
  };
  const up=(e:PointerEvent)=>{
   if(stick?.id!==e.pointerId)return;
   if(!stick.live&&e.type==='pointerup'&&performance.now()-stick.at<450){
    const p=world(e.clientX,e.clientY),pin=town.places.find(o=>Math.abs(o.x-p.x)*scale<34&&Math.abs(o.y-12-p.y)*scale<34);
    go.current(pin?.entry??p);
   }
   stick=undefined;
  };
  const key=(e:KeyboardEvent)=>{
   const k=e.key.toLowerCase();
   if(e.type==='keyup'){held.delete(k);return}
   if(props.current.paused)return;
   if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){held.add(k);e.preventDefault();stop()}
   if(k==='r'&&!e.repeat)saddle.current();
   if(k==='m'&&!e.repeat)setOpen(v=>!v);
   if(k==='escape')setOpen(false);
   if((k==='e'||k==='enter')&&!e.repeat&&!(e.target as HTMLElement).closest?.('button')){
    const p=town.places.find(o=>o.id===close);if(p&&!run)props.current.actions(p)[0]?.run();
   }
  };
  const blur=()=>{held.clear();stick=undefined};
  el.addEventListener('pointerdown',down);el.addEventListener('pointermove',drag);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  addEventListener('keydown',key);addEventListener('keyup',key);addEventListener('blur',blur);
  let close:string|undefined;
  const visible=(p:Place)=>p.key===undefined||!props.current.found.includes(p.key);
  function step(dt:number){
   const on=(a:string,b:string)=>Number(held.has(a)||held.has(b));
   let dx=on('d','arrowright')-on('a','arrowleft'),dy=on('s','arrowdown')-on('w','arrowup');
   if(stick?.live){dx=stick.x;dy=stick.y}
   let push=Math.min(1,Math.hypot(dx,dy));
   if(path.length&&!push){
    while(path.length&&Math.hypot(path[0].x-me.x,path[0].y-me.y)<1.4)path.shift();
    if(!path.length)setAuto(false);
    else{dx=path[0].x-me.x;dy=path[0].y-me.y;push=1}
   }
   const second=performance.now()/1000;
   if(ride){
    if(run&&run.wait>0)push=dx=dy=0;
    if(path.length){
     // Riding to a place by itself follows the line exactly.
     const d=Math.hypot(dx,dy)||1,q=town.move(me,dx/d*Math.min(d,CRUISE*dt),dy/d*Math.min(d,CRUISE*dt)),gone=Math.hypot(q.x-me.x,q.y-me.y),want=Math.atan2(dy,dx),turn=Math.atan2(Math.sin(want-ride.a),Math.cos(want-ride.a));
     if(gone<CRUISE*dt*.08){stuck+=dt;if(stuck>.4){path=path.slice(1);stuck=0;if(!path.length)setAuto(false)}}else stuck=0;
     ride={...ride,x:q.x,y:q.y,a:ride.a+turn*Math.min(1,dt*11),vx:gone/dt*Math.cos(want),vy:gone/dt*Math.sin(want),drift:0,boost:0,charge:0,bump:0};
    }else{
     const was=ride;ride=drive(ride,dx,dy,dt,town);
     if(ride.drift>.25){
      const back=(r:Ride)=>({x:r.x-Math.cos(r.a)*1.9,y:r.y-Math.sin(r.a)*1.9}),a=back(was),b=back(ride);
      marks.push({ax:a.x,ay:a.y,bx:b.x,by:b.y,at:second});if(marks.length>420)marks.shift();if(Math.random()<.5)life.kick(b,second);
     }
     if(ride.boost>was.boost+.1){sound.boost();shake=Math.max(shake,.35);pops.push({x:ride.x,y:ride.y-6,at:second,text:'DRIFT-BOOST!'})}
     if(ride.bump>9){shake=Math.min(1,ride.bump/26);sound.crash(shake)}
    }
    me={x:ride.x,y:ride.y};
    // Cars are harder than scooters.
    for(const c of life.cars){
     const x=me.x-c.x,y=me.y-c.y,d=Math.hypot(x,y);if(d>3.1||!d||path.length)continue;
     const v=Math.hypot(ride.vx,ride.vy);me=town.move(me,x/d*(3.2-d),y/d*(3.2-d));c.speed=0;
     if(v>8){shake=Math.min(1,v/28);sound.crash(shake);c.honk=1.1;sound.horn()}
     ride={...ride,x:me.x,y:me.y,vx:x/d*v*.45,vy:y/d*v*.45,charge:0,boost:0};
    }
    if(Math.abs(Math.cos(ride.a))>.2)face=Math.sign(Math.cos(ride.a));
    const v=Math.hypot(ride.vx,ride.vy);if(v>14&&Math.random()<dt*v*.5)life.kick({x:me.x-Math.cos(ride.a)*2,y:me.y-Math.sin(ride.a)*2},second);
    gait=0;
   }else if(push>.12){
    const d=Math.hypot(dx,dy),was=me,length=RUN*push*dt;
    me=town.move(me,dx/d*Math.min(length,path.length?d:length),dy/d*Math.min(length,path.length?d:length));
    const gone=Math.hypot(me.x-was.x,me.y-was.y);
    if(gone<length*.08&&path.length){stuck+=dt;if(stuck>.4){path=path.length>1?path.slice(1):[];stuck=0;if(!path.length)setAuto(false)}}else stuck=0;
    if(Math.abs(dx/d)>.2)face=Math.sign(dx);
    gait+=gone*.62;
    if(gone&&Math.floor(gait/3)!==Math.floor((gait-gone*.62)/3)){life.kick(me,second);sound.step(season()==='winter',sky.rain>.3)}
   }else gait=0;
   const pull=1-Math.exp(-dt*7);cam.x+=(me.x+(ride?.vx??0)*.42-cam.x)*pull;cam.y+=(me.y+(ride?.vy??0)*.26-cam.y)*pull;contest(dt);
   grace=Math.max(0,grace-dt);
   if(props.current.truce||run)grace=Math.max(grace,1.5);
   {
    if(foes.length<9)spawn();
    for(let i=foes.length-1;i>=0;i--){
     const f=foes[i],d=Math.hypot(f.x-me.x,f.y-me.y);
     if(d>330){foes.splice(i,1);continue}
     if(d<27&&grace<=0&&(f.alert>0||town.clear(f,me))){if(f.alert<=.4&&f.alert+dt*4>.4)sound.alert();f.alert=Math.min(3,f.alert+dt*4)}else f.alert=Math.max(0,f.alert-dt);
     const hunt=f.alert>1.6&&grace<=0;
     if(!hunt&&Math.hypot(f.to.x-f.x,f.to.y-f.y)<1){
      const ways=town.links[f.node],on=ways.filter(l=>l.to!==f.from),l=(on.length?on:ways)[Math.floor(Math.random()*(on.length||ways.length))];
      f.from=f.node;f.node=l.to;f.to=town.nodes[l.to];
     }
     const t=hunt?me:f.to,ax=t.x-f.x,ay=t.y-f.y,a=Math.hypot(ax,ay)||1,s=Math.min(a,(hunt?CHASE:WALK)*dt);
     const q=town.move(f,ax/a*s,ay/a*s);
     const gone=Math.hypot(q.x-f.x,q.y-f.y);f.x=q.x;f.y=q.y;f.gait+=gone*.62;
     if(!hunt&&gone<s*.1){f.node=town.nearest(f);f.from=f.node;f.to=town.nodes[f.node];f.x+=(f.to.x-f.x)*.1;f.y+=(f.to.y-f.y)*.1}
     if(Math.abs(ax/a)>.2)f.face=Math.sign(ax);
     if(d<3.6&&grace<=0){f.alert=3;hit={at:performance.now(),site:f.site,id:f.id};sound.slam();shake=1;setClashing(true);stop();stick=undefined;held.clear();foes.splice(i,1);break}
    }
   }
  }
  function contest(dt:number){
   if(!run)return;
   const event=run.step(dt,me),at=performance.now();
   if(event==='count'){shout={text:String(Math.ceil(run.wait)),at};sound.count()}
   if(event==='go'){shout={text:'LOS!',at};sound.go();shake=.3}
   if(event==='gate'||event==='finish'){
    sound.gate(run.gate);
    if(ghost){
     // Compare with the moment the ghost was closest to this gate.
     const g=run.course.gates[run.gate-1];let best=Infinity,when=0;
     for(let i=0;i*2+1<ghost.trace.length;i++){const d=Math.hypot(ghost.trace[i*2]/10-g.x,ghost.trace[i*2+1]/10-g.y)+Math.abs(i*100-run.time)/2500;if(d<best){best=d;when=i*100}}
     const gap=(run.time-when)/1000;split={text:(gap>0?'+':'−')+Math.abs(gap).toFixed(1),at,good:gap<=0};
    }
   }
   if(event==='finish'){
    const race=run.course.race,ms=Math.round(run.time),old=ghost?.ms,out=props.current.race(race,ms);
    if(!ghost||ms<ghost.ms)writeGhost(race,{ms,fighter:save.fighter,trace:run.trace});
    const won=medal(race,ms)<3;sound.fanfare(won);if(won)sky.celebrate(me.x,me.y,at/1000);
    setResult({race,ms,...out,gap:old===undefined?undefined:ms-old});run=undefined;ghost=undefined;setRacing(false);grace=5;
   }
  }
  function follow(dt:number){
   const ids=props.current.others.map(m=>m.id);for(const id of friends.keys())if(!ids.includes(id))friends.delete(id);
   for(const m of props.current.others){
    if(!m.x&&!m.y)continue;// has not opened the map yet
    const p=friends.get(m.id);
    if(!p||Math.hypot(p.x-m.x,p.y-m.y)>120){friends.set(m.id,{x:m.x,y:m.y,face:1,gait:0,a:0,pace:0});continue}
    const ax=m.x-p.x,ay=m.y-p.y,d=Math.hypot(ax,ay),s=Math.min(d,dt*Math.max(RUN,d*2.2));
    p.pace=d>.6?s/(dt||1):0;
    if(d>.6){const turn=Math.atan2(ay,ax)-p.a;p.a+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*9);p.x+=ax/d*s;p.y+=ay/d*s;p.gait+=s*.62;if(Math.abs(ax)>.6)p.face=Math.sign(ax)}else p.gait=0;
   }
  }
  function collectNear(){
   loot.forEach((p,i)=>{
    if(props.current.bottles&(1<<i)||Math.hypot(p.x-me.x,p.y-me.y)>4)return;
    pops.push({...p,at:performance.now()/1000,text:'+15'});sound.bottle();props.current.collect(i);
   });
  }
  function bottle(p:Point,x:number,y:number,time:number){
   const h=scale*2.6,b=calm?0:Math.sin(time*3+p.x)*scale*.3,glow=g.createRadialGradient(x,y,0,x,y,scale*4);
   glow.addColorStop(0,'#ffe89a99');glow.addColorStop(1,'#ffe89a00');g.fillStyle=glow;g.beginPath();g.arc(x,y,scale*4,0,7);g.fill();
   g.save();g.translate(x,y-scale-b);g.rotate(.18);
   g.fillStyle='#3f9a5f';g.strokeStyle='#173a28';g.lineWidth=1.6;g.beginPath();g.roundRect(-h*.24,-h*.62,h*.48,h*.8,h*.12);g.roundRect(-h*.1,-h,h*.2,h*.45,h*.05);g.fill();g.stroke();
   g.fillStyle='#fff3cf';g.fillRect(-h*.22,-h*.35,h*.44,h*.28);g.fillStyle='#ffffff88';g.fillRect(-h*.15,-h*.55,h*.07,h*.6);g.restore();
  }
  let stuck=0;
  function figure(id:number,p:Point,dir:number,walk:number,label:string,color:string,sx:(x:number)=>number,sy:(y:number)=>number){
   const img=sprite(id);if(!img.complete||!img.naturalWidth)return;
   const sw=id<8?180:img.naturalWidth,sh=img.naturalHeight,ox=id<8?id*180:0,h=TALL*scale*(id===8||id===30?.9:1),w=h*sw/sh,x=sx(p.x),y=sy(p.y);
   g.fillStyle='#120a1c70';g.beginPath();g.ellipse(x,y,w*.36,h*.085,0,0,7);g.fill();
   g.strokeStyle=color;g.lineWidth=1.6;g.beginPath();g.ellipse(x,y,w*.4,h*.1,0,0,7);g.stroke();
   // The guard stance has wide legs. Closing and opening them reads as a stride.
   const cut=.56,spread=walk?.34+.62*Math.abs(Math.cos(walk)):1,bob=walk&&!calm?(1-spread)*h*.05:0;
   g.save();g.translate(x,y+h*.045);g.scale(dir<0?-1:1,1);g.imageSmoothingEnabled=true;
   g.drawImage(img,ox,sh*cut,sw,sh*(1-cut),-w/2*spread,-h*(1-cut)-bob,w*spread,h*(1-cut)+bob);
   g.drawImage(img,ox,0,sw,sh*(cut+.02),-w/2+(walk?w*.03:0),-h-bob,w,h*(cut+.02));
   g.restore();
   veil(p,sx,sy);
   if(label)tag(label,x,y-h-9,color);
  }
  function scooter(id:number,r:Point&{a:number;drift?:number;boost?:number},color:string,label:string,view:View,sx:(x:number)=>number,sy:(y:number)=>number,alpha=1){
   const img=sprite(id),ready=img.complete&&img.naturalWidth;
   paintRide(g,view,life,r,color,ready?{img,ox:id<8?id*180:0,sw:id<8?180:img.naturalWidth,sh:img.naturalHeight}:undefined,TALL*(id===8||id===30?.9:1),alpha);
   if(alpha===1)veil(r,sx,sy);
   if(label)tag(label,sx(r.x),sy(r.y)-TALL*scale-14,'#ffe2a6');
  }
  // Fade walls and treetops back in when they stand in front.
  function veil(p:Point,sx:(x:number)=>number,sy:(y:number)=>number){
   g.save();g.setTransform(dpr*scale,0,0,dpr*scale,dpr*sx(0),dpr*sy(0));
   g.beginPath();g.rect(p.x-7,p.y-TALL-2,14,TALL+4);g.clip();
   if(art.cover(g,p,TALL)){
    g.clip('nonzero');g.globalAlpha=.62;const c=[Math.floor((p.x-7)/TILE),Math.floor((p.x+7)/TILE),Math.floor((p.y-TALL-2)/TILE),Math.floor((p.y+2)/TILE)];
    for(let v=c[2];v<=c[3];v++)for(let u=c[0];u<=c[1];u++){const t=art.tile(u,v,scale*dpr,dark,false);if(t)g.drawImage(t,u*TILE,v*TILE,TILE,TILE)}
    // The fresh piece of wall gets as wet as the rest.
    if(sky.rain>.05){g.globalAlpha=1;g.fillStyle='rgba(18,24,48,'+.124*sky.rain+')';g.fillRect(p.x-7,p.y-TALL-2,14,TALL+4)}
   }
   g.restore();
  }
  function tag(text:string,x:number,y:number,color:string,size=11){
   g.font='800 '+size+'px Tekme,Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';
   const w=g.measureText(text).width+14;
   g.fillStyle='#161020e0';g.beginPath();g.roundRect(x-w/2,y-size*.8,w,size*1.65,5);g.fill();g.fillStyle=color;g.fillText(text,x,y+.5);
  }
  function trail(line:Point[],sx:(x:number)=>number,sy:(y:number)=>number){
   g.beginPath();g.moveTo(sx(me.x),sy(me.y));for(const p of line)g.lineTo(sx(p.x),sy(p.y));g.stroke();
  }
  function pin(p:Place,x:number,y:number,size:number,target:boolean,label:boolean,time:number){
   const lift=target&&!calm?Math.abs(Math.sin(time*2.6))*5:0;y-=lift;
   g.fillStyle=target?'#ffcf6e':p.color;g.strokeStyle='#1b1226';g.lineWidth=2.5;
   g.beginPath();g.moveTo(x,y+size*1.45);g.lineTo(x-size*.62,y+size*.62);g.arc(x,y,size,Math.PI*.75,Math.PI*2.25);g.lineTo(x+size*.62,y+size*.62);g.closePath();g.stroke();g.fill();
   g.fillStyle='#1b1226';g.beginPath();g.arc(x,y,size*.7,0,7);g.fill();
   g.fillStyle='#fff4dc';g.font='900 '+Math.round(size*.95)+'px Tekme,sans-serif';g.textAlign='center';g.textBaseline='middle';
   g.fillText(target?'!':p.key!==undefined?'◆':p.shop?'€':p.event==='world'?'♛':p.event==='raid'?'☠':p.name[0],x,y+1);
   if(label)tag(p.name,x,y-size-11,target?'#ffd98c':'#fff1d6');
  }
  function draw(time:number){
   const view:View={x:x=>sx(x),y:y=>sy(y),scale,width,height,dark,time,calm};life.base=dpr;shake=Math.max(0,shake-.045);
   const c=camera(),jolt=calm?0:shake*shake*9*dpr,left=Math.round((c.x-width/2/scale)*scale*dpr+Math.sin(time*71)*jolt),top=Math.round((c.y-height/2/scale)*scale*dpr+Math.cos(time*83)*jolt);
   const sx=(x:number)=>x*scale-left/dpr,sy=(y:number)=>y*scale-top/dpr,res=scale*dpr,size=Math.round(TILE*res);
   g.setTransform(1,0,0,1,0,0);g.fillStyle='#4e6a3a';g.fillRect(0,0,el.width,el.height);
   const u0=Math.floor(left/size),u1=Math.floor((left+el.width-1)/size),v0=Math.floor(top/size),v1=Math.floor((top+el.height-1)/size);
   const begun=performance.now(),want:[number,number][]=[];
   for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++)want.push([u,v]);
   const mx=(left+el.width/2)/size-.5,my=(top+el.height/2)/size-.5;
   want.sort((a,b)=>Math.hypot(a[0]-mx,a[1]-my)-Math.hypot(b[0]-mx,b[1]-my));
   for(const [u,v] of want){
    const t=art.tile(u,v,res,dark,performance.now()-begun<9);
    if(t)g.drawImage(t,u*size-left,v*size-top);
    else{const k=map.width/town.w;g.drawImage(map,u*TILE*k,v*TILE*k,TILE*k,TILE*k,u*size-left,v*size-top,size,size)}
   }
   // Paint the next tiles in the running direction while there is time left.
   if(performance.now()-begun<3&&(path.length||stick?.live||held.size)){
    const vx=ride?ride.vx/35:face,vy=ride?ride.vy/35:0,u=Math.floor((me.x+(me.x-c.x)*2+vx*width/scale*.62)/TILE),v=Math.floor((me.y+vy*height/scale*.8)/TILE);
    for(const k of [v,v-1,v+1])if(u>=0&&k>=0&&u*TILE<town.w&&k*TILE<town.h&&!art.tile(u,k,res,dark,false)){art.tile(u,k,res,dark,true);break}
   }
   g.setTransform(dpr,0,0,dpr,0,0);
   sky.ground(g,view,art.lamps);
   if(marks.length){
    g.lineCap='round';g.lineWidth=scale*.5;
    for(const m of marks){const a=1-(time-m.at)/9;if(a<=0)continue;g.strokeStyle=season()==='winter'?'rgba(92,104,132,'+.5*a+')':'rgba(28,20,34,'+.55*a+')';g.beginPath();g.moveTo(sx(m.ax),sy(m.ay));g.lineTo(sx(m.bx),sy(m.by));g.stroke()}
   }
   const now=props.current,line=run?ahead():path.length?path:guide;
   if(line.length){
    g.lineCap=g.lineJoin='round';g.lineWidth=scale*.95;g.strokeStyle='#ffb84a55';trail(line,sx,sy);
    g.lineWidth=scale*.5;g.strokeStyle='#ffe3a0';g.setLineDash([.1,scale*2.3]);g.lineDashOffset=calm?0:-time*scale*5;trail(line,sx,sy);g.setLineDash([]);
   }
   if(run)gates(sx,sy,time);
   for(const p of town.places)if(!run&&visible(p)&&Math.hypot(p.entry.x-me.x,p.entry.y-me.y)<130){
    g.strokeStyle=p.id===now.goal?'#ffd77f':p.color;g.lineWidth=2.4;g.globalAlpha=.55+.35*Math.sin(time*3);
    g.beginPath();g.ellipse(sx(p.entry.x),sy(p.entry.y),scale*3.4,scale*2.5,0,0,7);g.stroke();g.globalAlpha=1;
   }
   life.ground(g,view);
   loot.forEach((p,i)=>{if(!(now.bottles&(1<<i))){const x=sx(p.x),y=sy(p.y);if(x>-40&&y>-40&&x<width+40&&y<height+40)bottle(p,x,y,time)}});
   const aim=town.place(now.goal);
   if(aim&&!run){
    // A light column marks the main quest above the roofs.
    const x=sx(aim.entry.x),y=sy(aim.entry.y),w=scale*3,h=scale*34;
    if(x>-w&&x<width+w&&y>0&&y<height+h){const b=g.createLinearGradient(0,y,0,y-h);b.addColorStop(0,'rgba(255,214,110,'+(.42+.1*Math.sin(time*2))+')');b.addColorStop(1,'rgba(255,214,110,0)');g.fillStyle=b;g.fillRect(x-w,y-h,w*2,h)}
   }
   const cast:[number,()=>void][]=foes.map(f=>[f.y,()=>{
    figure(f.id,f,f.face,f.gait,names[f.site],'#ff8f7a',sx,sy);
    if(f.alert>.4){g.fillStyle='#ffdf57';g.strokeStyle='#2a1020';g.lineWidth=4;g.font='900 25px TekmeDisplay,sans-serif';g.textAlign='center';const y=sy(f.y)-TALL*scale-28;g.strokeText('!',sx(f.x),y);g.fillText('!',sx(f.x),y)}
   }]);
   for(const m of now.others){const p=friends.get(m.id);if(p)cast.push([p.y,()=>m.ride&&!m.busy?scooter(m.fighter,p,paint[m.fighter%8],m.name,view,sx,sy):figure(m.fighter,p,p.face,p.gait,m.busy?'⚔ '+m.name+' kämpft':m.name,m.busy?'#ffb27a':'#8fe6ff',sx,sy)])}
   for(const o of life.solids(view))cast.push([o.y,()=>o.paint(g)]);
   for(const o of folk.solids(view,sky.kind))cast.push([o.y,()=>o.paint(g)]);
   const spirit=run&&ghost&&run.wait<=0?ghostAt(ghost,run.time):undefined;
   if(spirit)cast.push([spirit.y,()=>scooter(ghost!.fighter,spirit,'#8fe6ff','',view,sx,sy,.42)]);
   cast.push([me.y,()=>ride?scooter(save.fighter,ride,paint[save.fighter%8],now.others.length?now.name:'',view,sx,sy):figure(save.fighter,me,face,gait,now.others.length?now.name:'','#ffe2a6',sx,sy)]);
   cast.sort((a,b)=>a[0]-b[0]).forEach(([,paint])=>paint());
   life.sky(g,view);sky.above(g,view,golden());
   pops=pops.filter(p=>time-p.at<1.2);
   for(const p of pops){const a=(time-p.at)/1.2;g.globalAlpha=1-a*a;g.font='900 19px Tekme,sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#1b1226';g.fillStyle='#ffe07a';g.strokeText(p.text,sx(p.x),sy(p.y)-30-a*34);g.fillText(p.text,sx(p.x),sy(p.y)-30-a*34);g.globalAlpha=1}
   if(!run)for(const p of town.places)if(visible(p)){
    const x=sx(p.x),y=sy(p.y)-12*scale;
    if(x>-60&&x<width+60&&y>-40&&y<height+60)pin(p,x,y,14,p.id===now.goal,true,time);
   }
   if(!run&&now.courier!==undefined){const p=town.places.find(o=>o.sites.includes(now.courier!));if(p)tag('✉ Kurier',sx(p.x),sy(p.y)-12*scale-46,'#a9f0c4')}
   if(stick?.live){
    const r=el.getBoundingClientRect(),x=stick.ox-r.left,y=stick.oy-r.top;
    g.fillStyle='#1a102566';g.strokeStyle='#ffe2bd99';g.lineWidth=2;g.beginPath();g.arc(x,y,52,0,7);g.fill();g.stroke();
    g.fillStyle='#ffe0b5dd';g.beginPath();g.arc(x+stick.x*52,y+stick.y*52,22,0,7);g.fill();
   }
   radar(time);
   if(run||split||shout)board(sx,sy);
   if(hit)clash();
   if(overview.current)atlas(time);
  }
  const ahead=()=>{
   const {path:p,gates:g}=run!.course,near=(q:Point,from:number)=>{let best=from,d=Infinity;for(let i=from;i<p.length;i++){const e=Math.hypot(p[i].x-q.x,p[i].y-q.y);if(e<d-.01){d=e;best=i}if(d<3)break}return best};
   if(run!.gate!==spot.gate){spot.from=run!.gate?near(g[run!.gate-1],spot.from):0;spot.gate=run!.gate}
   // Only the way to the next gate and a little further. The rest stays a surprise.
   const next=g[run!.gate],list:Point[]=[];let sum=0,hot=false;
   for(let i=spot.from;i<p.length;i++){if(!hot&&Math.hypot(p[i].x-me.x,p[i].y-me.y)<14){list.length=0;hot=true}list.push(p[i]);if(i)sum+=Math.hypot(p[i].x-p[i-1].x,p[i].y-p[i-1].y);if(sum>210&&Math.hypot(p[i].x-next.x,p[i].y-next.y)>20)break}
   return list;
  };
  const spot={gate:-1,from:0};
  function gates(sx:(x:number)=>number,sy:(y:number)=>number,time:number){
   run!.course.gates.slice(run!.gate,run!.gate+3).forEach((p,i,all)=>{
    const last=run!.gate+i===run!.course.gates.length-1,x=sx(p.x),y=sy(p.y),w=scale*6.4,h=scale*9,color=i?'#8fe6ff':'#ffd257';
    if(x<-w||x>width+w||y<-20||y>height+h||all.length<=i)return;
    g.globalAlpha=i?.45:1;g.strokeStyle=color;g.lineWidth=3;g.beginPath();g.ellipse(x,y,w,w*.45,0,0,7);g.stroke();
    const beam=g.createLinearGradient(0,y,0,y-h);beam.addColorStop(0,color+'66');beam.addColorStop(1,color+'00');g.fillStyle=beam;g.fillRect(x-w,y-h,w*2,h);
    if(last){for(let k=0;k<12;k++)for(let r=0;r<2;r++){g.fillStyle=(k+r)%2?'#fff':'#1b1226';g.fillRect(x-w+k*w/6,y-h+r*w/6,w/6,w/6)}}
    else for(let k=0;k<3;k++){const t=((calm?0:time*1.6)+k/3)%1;g.globalAlpha=(i?.35:.9)*(1-t);g.strokeStyle=color;g.lineWidth=2;g.beginPath();g.ellipse(x,y-t*h*.7,w*(1-t*.25),w*.45*(1-t*.25),0,0,7);g.stroke()}
    g.globalAlpha=1;
   });
  }
  // Clock, next gate and countdown during a race.
  function board(sx:(x:number)=>number,sy:(y:number)=>number){
   const at=performance.now(),mid=width/2,big=Math.max(26,Math.min(44,height*.095));g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
   const put=(text:string,x:number,y:number,size:number,color:string)=>{g.font='italic 400 '+size+'px TekmeDisplay,sans-serif';g.lineWidth=size*.22;g.strokeStyle='#160f20';g.strokeText(text,x,y);g.fillStyle=color;g.fillText(text,x,y)};
   if(run){
    const y=big*.85,{medals}=races[run.course.race],place=medals.findIndex(m=>run!.time<=m);
    put(clock(run.time),mid,y,big,'#fff6df');
    g.font='800 13px Tekme,Barlow,sans-serif';g.lineWidth=4;const text='Tor '+Math.min(run.gate+1,run.course.gates.length)+' / '+run.course.gates.length+(place<0?'':'  ·  '+medalNames[place]+' bis '+clock(medals[place]).slice(0,-3));g.strokeText(text,mid,y+big*.78);g.fillStyle=place<0?'#e5d2c8':medalColors[place];g.fillText(text,mid,y+big*.78);
    const p=run.course.gates[run.gate],x=sx(p.x),v=sy(p.y);
    if(x<30||x>width-30||v<60||v>height-30){
     const mx=sx(me.x),my=sy(me.y)-TALL*scale*.4,a=Math.atan2(v-my,x-mx),r=TALL*scale*1.25;g.save();g.translate(mx+Math.cos(a)*r,my+Math.sin(a)*r);g.rotate(a);g.fillStyle='#ffd257';g.strokeStyle='#160f20';g.lineWidth=5;g.beginPath();g.moveTo(20,0);g.lineTo(-10,-14);g.lineTo(-3,0);g.lineTo(-10,14);g.closePath();g.stroke();g.fill();g.restore();
    }
   }
   if(split){const a=(at-split.at)/1500;if(a>1)split=undefined;else{g.globalAlpha=Math.min(1,3-a*3);put(split.text,mid,big*2.55,big*.75,split.good?'#8df0a8':'#ff8f7a');g.globalAlpha=1}}
   if(shout){const a=(at-shout.at)/900;if(a>1)shout=undefined;else{g.globalAlpha=1-a*a;put(shout.text,mid,height*.42,height*.34*(1+(calm?0:.5*(1-Math.min(1,a*4)))),shout.text==='LOS!'?'#8df0a8':'#ffd257');g.globalAlpha=1}}
  }
  // The street freezes, the picture lunges forward and two blades close over it.
  function clash(){
   const t=(performance.now()-hit!.at)/CLASH;
   if(!hit!.shot){const c=hit!.shot=document.createElement('canvas');c.width=el.width;c.height=el.height;c.getContext('2d')!.drawImage(el,0,0)}
   const ease=(v:number)=>1-(1-Math.max(0,Math.min(1,v)))**4,c=camera(),fx=(me.x-c.x)*scale+width/2,fy=(me.y-c.y)*scale+height/2-TALL*scale/2,zoom=calm?1:1+.75*ease(t*1.6);
   g.save();g.translate(fx,fy);g.scale(zoom,zoom);if(!calm)g.rotate(.05*ease(t*1.6));g.translate(-fx,-fy);g.drawImage(hit!.shot,0,0,width,height);g.restore();
   if(t<.16){g.fillStyle='rgba(255,250,232,'+(1-t/.16)*.9+')';g.fillRect(0,0,width,height)}
   const close=ease((t-.2)/.42),lean=height*.32,half=width/2+lean;
   for(const side of [-1,1]){
    const edge=width/2+side*(1-close)*half,x=edge-side*2;
    g.fillStyle=side<0?'#1c4f9a':'#a3243a';g.beginPath();g.moveTo(x+lean/2,0);g.lineTo(x-lean/2,height);g.lineTo(side<0?-lean:width+lean,height);g.lineTo(side<0?-lean:width+lean,0);g.fill();
    const shade=g.createLinearGradient(edge,0,side<0?0:width,0);shade.addColorStop(0,'#0000');shade.addColorStop(1,'#0c0818cc');g.fillStyle=shade;g.fill();
    g.strokeStyle='#fff3d2';g.lineWidth=5;g.beginPath();g.moveTo(x+lean/2,0);g.lineTo(x-lean/2,height);g.stroke();
    const id=side<0?save.fighter:hit!.id,img=sprite(id);
    if(img.complete&&img.naturalWidth){
     const sw=id<8?180:img.naturalWidth,sh=img.naturalHeight,h=height*1.25,w=h*sw/sh,push=(1-ease((t-.28)/.45))*width*.5;
     g.save();g.beginPath();g.rect(0,0,width,height);g.clip();g.translate(width/2+side*(width*.27+push),height*1.33);g.scale(-side,1);g.drawImage(img,id<8?id*180:0,0,sw,sh,-w/2,-h,w,h);g.restore();
    }
   }
   if(t>.5){const k=ease((t-.5)/.2),size=height*.36*(2-k);g.globalAlpha=k;g.font='italic 400 '+size+'px TekmeDisplay,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*.16;g.strokeStyle='#160f20';g.strokeText('VS',width/2,height*.5);g.fillStyle='#ffd257';g.fillText('VS',width/2,height*.5);g.globalAlpha=1}
  }
  function radar(time:number){
   const spot=el.parentElement!.querySelector('.town-radar')!.getBoundingClientRect(),box=el.getBoundingClientRect(),r=spot.width/2;
   const x=spot.left-box.left+r,y=spot.top-box.top+r,k=r/150,m=map.width/town.w;
   g.save();g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#5b7a44';g.fill();g.clip();
   g.drawImage(map,(me.x-150)*m,(me.y-150)*m,300*m,300*m,x-r,y-r,r*2,r*2);
   if(dark){g.fillStyle='rgba(20,22,66,'+.4*dark+')';g.fillRect(x-r,y-r,2*r,2*r)}
   const at=(p:Point)=>[x+(p.x-me.x)*k,y+(p.y-me.y)*k] as const,line=run?ahead():path.length?path:guide;
   if(line.length){g.strokeStyle='#ffd36b';g.lineWidth=3;g.lineJoin='round';g.beginPath();g.moveTo(x,y);line.forEach(p=>g.lineTo(...at(p)));g.stroke()}
   const dot=(p:Point,color:string,s:number,edge=false)=>{
    let [a,b]=at(p);const d=Math.hypot(a-x,b-y);
    if(d>r-6){if(!edge)return;a=x+(a-x)*(r-7)/d;b=y+(b-y)*(r-7)/d}
    g.fillStyle=color;g.strokeStyle='#1b1226';g.lineWidth=1.5;g.beginPath();g.arc(a,b,s,0,7);g.fill();g.stroke();
   };
   for(const p of town.places)if(visible(p))dot(p,p.color,3);
   for(const f of foes)dot(f,'#ff5a4a',2.6);
   loot.forEach((p,i)=>{if(!(props.current.bottles&(1<<i)))dot(p,'#7be08f',2.6)});
   friends.forEach(p=>dot(p,'#8fe6ff',3.5,true));
   if(run){const gate=run.course.gates[run.gate];if(gate)dot(gate,'#ffd257',4.5,true)}
   const target=run?undefined:town.place(props.current.goal);if(target)dot(target,'#ffd257',4.5+Math.sin(time*4),true);
   g.fillStyle='#fff';g.strokeStyle='#1b1226';g.lineWidth=2;g.beginPath();g.arc(x,y,4.5,0,7);g.fill();g.stroke();
   g.restore();g.strokeStyle='#ffe2bdcc';g.lineWidth=2.5;g.beginPath();g.arc(x,y,r,0,7);g.stroke();
  }
  function atlas(time:number){
   const el=big.current;if(!el)return;
   const w=el.clientWidth,h=el.clientHeight,k=w/town.w,g2=el.getContext('2d')!;
   if(!el.dataset.seen){el.dataset.seen='1';const box=el.parentElement!;box.scrollTop=me.y*k-box.clientHeight/2}
   if(el.width!==Math.round(w*dpr)||el.height!==Math.round(h*dpr)){el.width=Math.round(w*dpr);el.height=Math.round(h*dpr)}
   g2.setTransform(dpr,0,0,dpr,0,0);g2.clearRect(0,0,w,h);
   const at=(p:Point)=>[p.x*k,p.y*k] as const;
   g2.drawImage(map,0,0,town.w*k,town.h*k);
   const line=path.length?path:guide;
   if(line.length){g2.strokeStyle='#5a2b10';g2.lineWidth=5;g2.lineJoin='round';for(let i=0;i<2;i++){g2.beginPath();g2.moveTo(...at(me));line.forEach(p=>g2.lineTo(...at(p)));g2.stroke();g2.strokeStyle='#ffd36b';g2.lineWidth=3}}
   const small=w<700,size=small?7:10,boxes:number[][]=[];
   const list=town.places.filter(visible).sort((a,b)=>Number(b.id===props.current.goal)-Number(a.id===props.current.goal));
   g2.textAlign='center';g2.textBaseline='middle';g2.font='800 '+(small?10:13)+'px Tekme,Barlow,sans-serif';
   for(const p of [...list].reverse()){
    const [x,y]=at(p),target=p.id===props.current.goal;
    g2.fillStyle=target?'#ffd257':p.color;g2.strokeStyle='#1b1226';g2.lineWidth=2;g2.beginPath();g2.arc(x,y,size+(target?2*Math.sin(time*4)+1:0),0,7);g2.fill();g2.stroke();
   }
   for(const p of list){
    // Skip a name rather than stack it on another one. The town centre is dense.
    const [x,y]=at(p),tw=g2.measureText(p.name).width+8,th=small?14:18;
    const spot=[[x-tw/2,y-size-th-2],[x-tw/2,y+size+2],[x+size+3,y-th/2],[x-size-tw-3,y-th/2],[x+size+3,y-th*1.4],[x-size-tw-3,y-th*1.4],[x+size+3,y+th*.5],[x-size-tw-3,y+th*.5]].find(([a,b])=>a>0&&a+tw<w&&b>0&&b+th<h&&!boxes.some(o=>a<o[2]&&a+tw>o[0]&&b<o[3]&&b+th>o[1]));
    if(!spot)continue;
    boxes.push([spot[0],spot[1],spot[0]+tw,spot[1]+th]);
    g2.fillStyle='#161020df';g2.beginPath();g2.roundRect(spot[0],spot[1],tw,th,4);g2.fill();g2.fillStyle=p.id===props.current.goal?'#ffd98c':'#fff1d6';g2.fillText(p.name,spot[0]+tw/2,spot[1]+th/2+.5);
   }
   friends.forEach(p=>{g2.fillStyle='#8fe6ff';g2.beginPath();g2.arc(...at(p),5,0,7);g2.fill()});
   const [x,y]=at(me);g2.fillStyle='#fff';g2.strokeStyle='#c5341f';g2.lineWidth=3;g2.beginPath();g2.arc(x,y,6+Math.sin(time*5),0,7);g2.fill();g2.stroke();
  }
  let skip=false,pinned=false,tooted=false,tune=0,rails=Infinity;
  function loop(now:number){
   const dt=Math.max(0,Math.min(.06,(now-then)/1000));then=now;
   const {paused}=props.current;
   if(paused&&(stick||held.size)){stick=undefined;held.clear()}
   if(hit){
    if(now-hit.at>(calm?500:CLASH)){const {site}=hit;hit=undefined;grace=4;setClashing(false);props.current.leave([Math.round(me.x),Math.round(me.y)]);props.current.fight(site)}
   }else if(!paused&&!overview.current){step(dt);collectNear()}
   follow(dt);
   if(!paused&&!overview.current&&!hit){folk.step(dt,now/1000,me,{weather:sky.kind,dark,fighter:FIGHTERS[save.fighter].name,riding:!!ride,speed:ride?Math.hypot(ride.vx,ride.vy):0})}
   sky.step(dt,now/1000,calm);
   if(now>tune){tune=now+45;sound.update({speed:ride?Math.hypot(ride.vx,ride.vy):undefined,drift:ride?.drift??0,boost:(ride?.boost??0)>0,rain:sky.rain,gale:Math.max(sky.storm,sky.snow*.35),train:rails,quiet:props.current.muted||paused||overview.current||document.hidden})}
   // Traffic waits behind an open menu, too, and the town is repainted less often.
   if(!paused)life.step(dt,me,[me,...friends.values()]);
   else if((skip=!skip)){frame=requestAnimationFrame(loop);return}
   if(now>slow){
    slow=now+260;dark=nightness();props.current.walk([Math.round(me.x),Math.round(me.y)],!!ride);
    if(!pinned)sky.set(weather());setNow(v=>v.sky===sky.kind&&v.night===dark>.5?v:{sky:sky.kind,night:dark>.5});
    const church=town.place('kirche')!,coach=rails=life.trainDistance(me);sound.clock(new Date(),Math.hypot(church.x-me.x,church.y-me.y));
    if(coach<120&&!tooted)sound.train();tooted=coach<200;
    const p=town.places.filter(o=>visible(o)&&Math.hypot(o.entry.x-me.x,o.entry.y-me.y)<11).sort((a,b)=>Math.hypot(a.entry.x-me.x,a.entry.y-me.y)-Math.hypot(b.entry.x-me.x,b.entry.y-me.y))[0];
    close=p?.id;setNear(close);setStreet(town.street(me));
    const target=town.place(props.current.goal);
    const stamp=target?target.id+Math.round(me.x/12)+','+Math.round(me.y/12):'';
    if(stamp!==guided){guided=stamp;guide=target&&Math.hypot(target.entry.x-me.x,target.entry.y-me.y)>14?town.route(me,target.entry):[]}
   }
   draw(now/1000);
   frame=requestAnimationFrame(loop);
  }
  if(process.env.NODE_ENV==='development')(window as unknown as {town:unknown}).town={sky,folk,pin:(w:typeof sky.kind)=>{pinned=true;sky.set(w,true);setNow({sky:w,night:dark>.5})},ride:()=>ride,run:()=>run,hit:(id:number)=>{hit={at:performance.now(),site:0,id};setClashing(true)},me:()=>me,put:(x:number,y:number)=>{me={x,y};if(ride)ride=mount(me);cam.x=x;cam.y=y},foes,town,art,life,loot,friends};
  frame=requestAnimationFrame(loop);
  return ()=>{
   cancelAnimationFrame(frame);observer.disconnect();sound.close();
   el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',drag);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);
   removeEventListener('keydown',key);removeEventListener('keyup',key);removeEventListener('blur',blur);
   props.current.leave([Math.round(me.x),Math.round(me.y)]);
  };
 },[ready,save.fighter]);
 const place=shared?.town.places.find(p=>p.id===near),course0=races.findIndex(r=>r.stops[0]===near),Sky=now.sky==='clear'&&now.night?Moon:skies[now.sky];
 const list:TownAction[]=place&&!racing?[...actions(place),...course0<0?[]:[{label:'Rennen: '+races[course0].name,run:()=>compete.current(course0)}]]:[],target=shared?.town.place(goal);
 function pick(e:React.MouseEvent<HTMLCanvasElement>){
  const {town}=shared!,b=e.currentTarget.getBoundingClientRect(),k=b.width/town.w;
  const p={x:(e.clientX-b.left)/k,y:(e.clientY-b.top)/k};
  const best=town.places.filter(o=>o.key===undefined||!found.includes(o.key)).sort((a,c)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(c.x-p.x,c.y-p.y))[0];
  go.current(Math.hypot(best.x-p.x,best.y-p.y)*k<26?best.entry:p);setOpen(false);
 }
 if(!ready)return <div className="town-load"><b>Sprendlingen</b><span>{failed?'Die Karte konnte nicht geladen werden.':'Straßen und Häuser werden aufgebaut …'}</span>{failed&&<button onClick={()=>retry(n=>n+1)}>Erneut versuchen</button>}</div>;
 return <div className="town-field" data-race={racing||!!result} data-clash={clashing}>
  <canvas ref={canvas} className="town-canvas" aria-label={'Stadtkarte Sprendlingen'+(street?', '+street:'')} role="img"/>
  <button className="town-radar" aria-label="Ganze Karte öffnen" onClick={()=>setOpen(true)}/>
  <i className="town-shade"/>
  <div className="town-street"><Sky weight="fill" aria-label={weatherNames[now.sky]}/>{street||'Sprendlingen'}</div>
  <div className="town-side">{target&&near!==goal&&!racing&&!result&&<button className="town-quest" onClick={()=>go.current(target.entry)}><small>{auto?'UNTERWEGS':'HAUPTQUEST'}</small>{mark}<i>{auto?'Zum Steuern ziehen':'Antippen zum Hinlaufen · '+target.name}</i></button>}
   {others.map(m=><button key={m.id} className="town-mate" data-busy={!!m.busy} onClick={()=>go.current({x:m.x,y:m.y})}><Portrait id={m.fighter}/><span>{m.name}<i>{m.busy?'im Kampf':'Hinlaufen'}</i></span></button>)}
  </div>
  {!result&&(racing?<button className="town-ride" onClick={()=>compete.current(undefined)}><FlagCheckered weight="fill"/><span>Aufgeben</span></button>
   :<button className="town-ride" aria-pressed={riding} onClick={()=>saddle.current()}>{riding?<PersonSimpleWalk weight="fill"/>:<Moped weight="fill"/>}<span>{riding?'Absteigen':'Roller'}</span></button>)}
  {result&&<div className="town-result" role="dialog" aria-label="Rennergebnis" data-medal={medal(result.race,result.ms)}>
   <small>{races[result.race].name}</small><b>{medalNames[medal(result.race,result.ms)]??'Im Ziel'}</b><strong>{clock(result.ms)}</strong>
   <span>{result.gap===undefined?'Deine erste Zeit auf dieser Strecke':result.gap<0?'Neue Bestzeit · '+(-result.gap/1000).toFixed(2)+' s schneller':(result.gap/1000).toFixed(2)+' s hinter deiner Bestzeit'}{result.coins>0&&' · +'+result.coins+' Münzen'}</span>
   <ol>{races[result.race].medals.map((m,i)=><li key={i} data-got={result.ms<=m} style={{color:medalColors[i]}}>● {medalNames[i]} {clock(m).slice(0,-3)}</li>)}</ol>
   <div><button className="main" onClick={()=>compete.current(result.race)}>Nochmal</button><button onClick={()=>setResult(undefined)}>Weiter</button></div>
  </div>}
  {place&&list.length>0&&!result&&<div className="town-here"><b>{place.name}</b><div>{list.map(a=><button key={a.label} className={a.main?'main':''} onClick={a.run}>{a.label}</button>)}</div></div>}
  {open&&<div className="town-atlas"><header><b>Sprendlingen</b><span>Tippe auf einen Ort, {FIGHTERS[save.fighter].name} läuft hin. Pfandflaschen heute: {count(bottles)} von 12</span><button onClick={()=>setOpen(false)}>Schließen</button></header>
   <div className="town-sheet"><canvas ref={big} onClick={pick} style={{aspectRatio:shared!.town.w+'/'+shared!.town.h}} aria-label="Übersicht von Sprendlingen"/></div>
   <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap-Mitwirkende · Overture Maps</a></div>}
 </div>;
}
