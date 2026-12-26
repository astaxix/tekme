'use client';
import {useEffect,useRef,useState} from 'react';
import {FIGHTERS} from '@/lib/fighters';
import {Portrait} from './ArenaMenu';
import {foes as names,sites,type Member,type Save} from '@/lib/expedition';
import {loadTown,locals,type Place,type Point,type Town} from '@/lib/town';
import {TILE,TownArt} from '@/lib/town-art';
import {TownLife,type View} from '@/lib/town-life';
import './town-map.css';

const count=(mask:number)=>mask.toString(2).replaceAll('0','').length;
export type TownAction={label:string;run:()=>void;main?:boolean};
type Foe=Point&{site:number;id:number;to:Point;from:number;node:number;face:number;gait:number;alert:number;tx:number};
const RUN=19,WALK=4.5,CHASE=13.5,TALL=8.6;
// Keep the painted town between fights.
let shared:{town:Town;art:TownArt;life:TownLife;map:HTMLCanvasElement}|undefined;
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
export default function TownMap({save,name,others,goal,mark,courier,actions,found,bottles,paused,truce,fight,collect,leave,walk}:{
 save:Save;name:string;others:(Member&{busy?:boolean})[];goal?:string;mark:string;courier?:number;found:number[];bottles:number;paused:boolean;truce:boolean;
 actions:(p:Place)=>TownAction[];fight:(site:number)=>void;collect:(i:number)=>void;leave:(p:[number,number])=>void;walk:(p:[number,number])=>void;
}){
 const canvas=useRef<HTMLCanvasElement>(null),big=useRef<HTMLCanvasElement>(null);
 const [ready,setReady]=useState(!!shared),[failed,fail]=useState(false),[tries,retry]=useState(0);
 const [near,setNear]=useState<string>(),[street,setStreet]=useState(''),[open,setOpen]=useState(false),[auto,setAuto]=useState(false);
 const props=useRef({others,goal,courier,fight,found,bottles,paused,truce,collect,actions,leave,walk,name});props.current={others,goal,courier,fight,found,bottles,paused,truce,collect,actions,leave,walk,name};
 const go=useRef<(p:Point)=>void>(()=>{}),overview=useRef(open);overview.current=open;
 useEffect(()=>{
  if(shared)return;
  let live=true;fail(false);
  loadTown().then(town=>new Promise<void>(done=>setTimeout(()=>{
   if(!shared){const art=new TownArt(town);shared={town,art,life:new TownLife(town),map:art.overview(2000)}}
   done();
  },30))).then(()=>{if(live)setReady(true)}).catch(()=>{if(live)fail(true)});
  return ()=>{live=false};
 },[tries]);
 useEffect(()=>{
  if(!ready||!shared)return;
  const {town,art,life,map}=shared,el=canvas.current!,g=el.getContext('2d',{alpha:false})!;
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let me=town.start(save),face=1,gait=0,frame=0,then=performance.now(),slow=0,hit:{at:number;site:number}|undefined,grace=2.2;
  const loot=town.bottles();let pops:(Point&{at:number;text:string})[]=[];
  const cam={...me},held=new Set<string>();
  let path:Point[]=[],guide:Point[]=[],guided='',stick:{id:number;ox:number;oy:number;x:number;y:number;at:number;live:boolean}|undefined;
  let width=0,height=0,dpr=1,scale=6,dark=nightness();
  const friends=new Map<string,Point&{face:number;gait:number}>();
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
  go.current=p=>{path=town.route(me,p);setAuto(true)};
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
   if(k==='m'&&!e.repeat)setOpen(v=>!v);
   if(k==='escape')setOpen(false);
   if((k==='e'||k==='enter')&&!e.repeat&&!(e.target as HTMLElement).closest?.('button')){
    const p=town.places.find(o=>o.id===close);if(p)props.current.actions(p)[0]?.run();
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
   if(push>.12){
    const d=Math.hypot(dx,dy),was=me,length=RUN*push*dt;
    me=town.move(me,dx/d*Math.min(length,path.length?d:length),dy/d*Math.min(length,path.length?d:length));
    const gone=Math.hypot(me.x-was.x,me.y-was.y);
    if(gone<length*.08&&path.length){stuck+=dt;if(stuck>.4){path=path.length>1?path.slice(1):[];stuck=0;if(!path.length)setAuto(false)}}else stuck=0;
    if(Math.abs(dx/d)>.2)face=Math.sign(dx);
    gait+=gone*.62;
    if(gone&&Math.floor(gait/3)!==Math.floor((gait-gone*.62)/3))life.kick(me,performance.now()/1000);
   }else gait=0;
   const pull=1-Math.exp(-dt*7);cam.x+=(me.x-cam.x)*pull;cam.y+=(me.y-cam.y)*pull;
   grace=Math.max(0,grace-dt);
   if(props.current.truce)grace=Math.max(grace,1.5);
   {
    if(foes.length<9)spawn();
    for(let i=foes.length-1;i>=0;i--){
     const f=foes[i],d=Math.hypot(f.x-me.x,f.y-me.y);
     if(d>330){foes.splice(i,1);continue}
     if(d<27&&grace<=0&&(f.alert>0||town.clear(f,me)))f.alert=Math.min(3,f.alert+dt*4);else f.alert=Math.max(0,f.alert-dt);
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
     if(d<3.6&&grace<=0){f.alert=3;hit={at:performance.now(),site:f.site};stop();stick=undefined;held.clear();foes.splice(i,1);break}
    }
   }
  }
  function follow(dt:number){
   const ids=props.current.others.map(m=>m.id);for(const id of friends.keys())if(!ids.includes(id))friends.delete(id);
   for(const m of props.current.others){
    if(!m.x&&!m.y)continue;// has not opened the map yet
    const p=friends.get(m.id);
    if(!p||Math.hypot(p.x-m.x,p.y-m.y)>120){friends.set(m.id,{x:m.x,y:m.y,face:1,gait:0});continue}
    const ax=m.x-p.x,ay=m.y-p.y,d=Math.hypot(ax,ay),s=Math.min(d,dt*Math.max(RUN,d*2.2));
    if(d>.6){p.x+=ax/d*s;p.y+=ay/d*s;p.gait+=s*.62;if(Math.abs(ax)>.6)p.face=Math.sign(ax)}else p.gait=0;
   }
  }
  function collectNear(){
   loot.forEach((p,i)=>{
    if(props.current.bottles&(1<<i)||Math.hypot(p.x-me.x,p.y-me.y)>4)return;
    pops.push({...p,at:performance.now()/1000,text:'+15'});props.current.collect(i);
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
   // Fade walls and treetops back in when they stand in front.
   g.save();g.setTransform(dpr*scale,0,0,dpr*scale,dpr*sx(0),dpr*sy(0));
   if(art.cover(g,p,TALL)){
    g.clip('nonzero');g.globalAlpha=.62;const c=[Math.floor((p.x-7)/TILE),Math.floor((p.x+7)/TILE),Math.floor((p.y-TALL-2)/TILE),Math.floor((p.y+2)/TILE)];
    for(let v=c[2];v<=c[3];v++)for(let u=c[0];u<=c[1];u++){const t=art.tile(u,v,scale*dpr,dark,false);if(t)g.drawImage(t,u*TILE,v*TILE,TILE,TILE)}
   }
   g.restore();
   if(label)tag(label,x,y-h-9,color);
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
   const view:View={x:x=>sx(x),y:y=>sy(y),scale,width,height,dark,time,calm};life.base=dpr;
   const c=camera(),left=Math.round((c.x-width/2/scale)*scale*dpr),top=Math.round((c.y-height/2/scale)*scale*dpr);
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
    const u=Math.floor((me.x+(me.x-c.x)*2+face*width/scale*.62)/TILE),v=Math.floor(me.y/TILE);
    for(const k of [v,v-1,v+1])if(u>=0&&k>=0&&u*TILE<town.w&&k*TILE<town.h&&!art.tile(u,k,res,dark,false)){art.tile(u,k,res,dark,true);break}
   }
   g.setTransform(dpr,0,0,dpr,0,0);
   const now=props.current,line=path.length?path:guide;
   if(line.length){
    g.lineCap=g.lineJoin='round';g.lineWidth=scale*.95;g.strokeStyle='#ffb84a55';trail(line,sx,sy);
    g.lineWidth=scale*.5;g.strokeStyle='#ffe3a0';g.setLineDash([.1,scale*2.3]);g.lineDashOffset=calm?0:-time*scale*5;trail(line,sx,sy);g.setLineDash([]);
   }
   for(const p of town.places)if(visible(p)&&Math.hypot(p.entry.x-me.x,p.entry.y-me.y)<130){
    g.strokeStyle=p.id===now.goal?'#ffd77f':p.color;g.lineWidth=2.4;g.globalAlpha=.55+.35*Math.sin(time*3);
    g.beginPath();g.ellipse(sx(p.entry.x),sy(p.entry.y),scale*3.4,scale*2.5,0,0,7);g.stroke();g.globalAlpha=1;
   }
   life.ground(g,view);
   loot.forEach((p,i)=>{if(!(now.bottles&(1<<i))){const x=sx(p.x),y=sy(p.y);if(x>-40&&y>-40&&x<width+40&&y<height+40)bottle(p,x,y,time)}});
   const aim=town.place(now.goal);
   if(aim){
    // A light column marks the main quest above the roofs.
    const x=sx(aim.entry.x),y=sy(aim.entry.y),w=scale*3,h=scale*34;
    if(x>-w&&x<width+w&&y>0&&y<height+h){const b=g.createLinearGradient(0,y,0,y-h);b.addColorStop(0,'rgba(255,214,110,'+(.42+.1*Math.sin(time*2))+')');b.addColorStop(1,'rgba(255,214,110,0)');g.fillStyle=b;g.fillRect(x-w,y-h,w*2,h)}
   }
   const cast:[number,()=>void][]=foes.map(f=>[f.y,()=>{
    figure(f.id,f,f.face,f.gait,names[f.site],'#ff8f7a',sx,sy);
    if(f.alert>.4){g.fillStyle='#ffdf57';g.strokeStyle='#2a1020';g.lineWidth=4;g.font='900 25px TekmeDisplay,sans-serif';g.textAlign='center';const y=sy(f.y)-TALL*scale-28;g.strokeText('!',sx(f.x),y);g.fillText('!',sx(f.x),y)}
   }]);
   for(const m of now.others){const p=friends.get(m.id);if(p)cast.push([p.y,()=>figure(m.fighter,p,p.face,p.gait,m.busy?'⚔ '+m.name+' kämpft':m.name,m.busy?'#ffb27a':'#8fe6ff',sx,sy)])}
   for(const o of life.solids(view))cast.push([o.y,()=>o.paint(g)]);
   cast.push([me.y,()=>figure(save.fighter,me,face,gait,now.others.length?now.name:'','#ffe2a6',sx,sy)]);
   cast.sort((a,b)=>a[0]-b[0]).forEach(([,paint])=>paint());
   life.sky(g,view);
   pops=pops.filter(p=>time-p.at<1.2);
   for(const p of pops){const a=(time-p.at)/1.2;g.globalAlpha=1-a*a;g.font='900 19px Tekme,sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#1b1226';g.fillStyle='#ffe07a';g.strokeText(p.text,sx(p.x),sy(p.y)-30-a*34);g.fillText(p.text,sx(p.x),sy(p.y)-30-a*34);g.globalAlpha=1}
   for(const p of town.places)if(visible(p)){
    const x=sx(p.x),y=sy(p.y)-12*scale;
    if(x>-60&&x<width+60&&y>-40&&y<height+60)pin(p,x,y,14,p.id===now.goal,true,time);
   }
   if(now.courier!==undefined){const p=town.places.find(o=>o.sites.includes(now.courier!));if(p)tag('✉ Kurier',sx(p.x),sy(p.y)-12*scale-46,'#a9f0c4')}
   if(stick?.live){
    const r=el.getBoundingClientRect(),x=stick.ox-r.left,y=stick.oy-r.top;
    g.fillStyle='#1a102566';g.strokeStyle='#ffe2bd99';g.lineWidth=2;g.beginPath();g.arc(x,y,52,0,7);g.fill();g.stroke();
    g.fillStyle='#ffe0b5dd';g.beginPath();g.arc(x+stick.x*52,y+stick.y*52,22,0,7);g.fill();
   }
   radar(time);
   if(hit){g.fillStyle='rgba(255,244,214,'+Math.min(.8,(performance.now()-hit.at)/450)+')';g.fillRect(0,0,width,height)}
   if(overview.current)atlas(time);
  }
  function radar(time:number){
   const spot=el.parentElement!.querySelector('.town-radar')!.getBoundingClientRect(),box=el.getBoundingClientRect(),r=spot.width/2;
   const x=spot.left-box.left+r,y=spot.top-box.top+r,k=r/150,m=map.width/town.w;
   g.save();g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#5b7a44';g.fill();g.clip();
   g.drawImage(map,(me.x-150)*m,(me.y-150)*m,300*m,300*m,x-r,y-r,r*2,r*2);
   if(dark){g.fillStyle='rgba(20,22,66,'+.4*dark+')';g.fillRect(x-r,y-r,2*r,2*r)}
   const at=(p:Point)=>[x+(p.x-me.x)*k,y+(p.y-me.y)*k] as const,line=path.length?path:guide;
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
   const target=town.place(props.current.goal);if(target)dot(target,'#ffd257',4.5+Math.sin(time*4),true);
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
  let skip=false;
  function loop(now:number){
   const dt=Math.max(0,Math.min(.06,(now-then)/1000));then=now;
   const {paused}=props.current;
   if(paused&&(stick||held.size)){stick=undefined;held.clear()}
   if(hit){
    if(now-hit.at>380){const {site}=hit;hit=undefined;grace=4;props.current.leave([Math.round(me.x),Math.round(me.y)]);props.current.fight(site)}
   }else if(!paused&&!overview.current){step(dt);collectNear()}
   follow(dt);
   // Traffic waits behind an open menu, too, and the town is repainted less often.
   if(!paused)life.step(dt,me,[me,...friends.values()]);
   else if((skip=!skip)){frame=requestAnimationFrame(loop);return}
   if(now>slow){
    slow=now+260;dark=nightness();props.current.walk([Math.round(me.x),Math.round(me.y)]);
    const p=town.places.filter(o=>visible(o)&&Math.hypot(o.entry.x-me.x,o.entry.y-me.y)<11).sort((a,b)=>Math.hypot(a.entry.x-me.x,a.entry.y-me.y)-Math.hypot(b.entry.x-me.x,b.entry.y-me.y))[0];
    close=p?.id;setNear(close);setStreet(town.street(me));
    const target=town.place(props.current.goal);
    const stamp=target?target.id+Math.round(me.x/12)+','+Math.round(me.y/12):'';
    if(stamp!==guided){guided=stamp;guide=target&&Math.hypot(target.entry.x-me.x,target.entry.y-me.y)>14?town.route(me,target.entry):[]}
   }
   draw(now/1000);
   frame=requestAnimationFrame(loop);
  }
  if(process.env.NODE_ENV==='development')(window as unknown as {town:unknown}).town={me:()=>me,put:(x:number,y:number)=>{me={x,y};cam.x=x;cam.y=y},foes,town,art,life,loot,friends};
  frame=requestAnimationFrame(loop);
  return ()=>{
   cancelAnimationFrame(frame);observer.disconnect();
   el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',drag);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);
   removeEventListener('keydown',key);removeEventListener('keyup',key);removeEventListener('blur',blur);
   props.current.leave([Math.round(me.x),Math.round(me.y)]);
  };
 },[ready,save.fighter]);
 const place=shared?.town.places.find(p=>p.id===near),list=place?actions(place):[],target=shared?.town.place(goal);
 function pick(e:React.MouseEvent<HTMLCanvasElement>){
  const {town}=shared!,b=e.currentTarget.getBoundingClientRect(),k=b.width/town.w;
  const p={x:(e.clientX-b.left)/k,y:(e.clientY-b.top)/k};
  const best=town.places.filter(o=>o.key===undefined||!found.includes(o.key)).sort((a,c)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(c.x-p.x,c.y-p.y))[0];
  go.current(Math.hypot(best.x-p.x,best.y-p.y)*k<26?best.entry:p);setOpen(false);
 }
 if(!ready)return <div className="town-load"><b>Sprendlingen</b><span>{failed?'Die Karte konnte nicht geladen werden.':'Straßen und Häuser werden aufgebaut …'}</span>{failed&&<button onClick={()=>retry(n=>n+1)}>Erneut versuchen</button>}</div>;
 return <div className="town-field">
  <canvas ref={canvas} className="town-canvas" aria-label={'Stadtkarte Sprendlingen'+(street?', '+street:'')} role="img"/>
  <button className="town-radar" aria-label="Ganze Karte öffnen" onClick={()=>setOpen(true)}/>
  <div className="town-street">{street||'Sprendlingen'}</div>
  <div className="town-side">{target&&near!==goal&&<button className="town-quest" onClick={()=>go.current(target.entry)}><small>{auto?'UNTERWEGS':'HAUPTQUEST'}</small>{mark}<i>{auto?'Zum Steuern ziehen':'Antippen zum Hinlaufen · '+target.name}</i></button>}
   {others.map(m=><button key={m.id} className="town-mate" data-busy={!!m.busy} onClick={()=>go.current({x:m.x,y:m.y})}><Portrait id={m.fighter}/><span>{m.name}<i>{m.busy?'im Kampf':'Hinlaufen'}</i></span></button>)}
  </div>
  {place&&list.length>0&&<div className="town-here"><b>{place.name}</b><div>{list.map(a=><button key={a.label} className={a.main?'main':''} onClick={a.run}>{a.label}</button>)}</div></div>}
  {open&&<div className="town-atlas"><header><b>Sprendlingen</b><span>Tippe auf einen Ort, {FIGHTERS[save.fighter].name} läuft hin. Pfandflaschen heute: {count(bottles)} von 12</span><button onClick={()=>setOpen(false)}>Schließen</button></header>
   <div className="town-sheet"><canvas ref={big} onClick={pick} style={{aspectRatio:shared!.town.w+'/'+shared!.town.h}} aria-label="Übersicht von Sprendlingen"/></div>
   <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap-Mitwirkende · Overture Maps</a></div>}
 </div>;
}
