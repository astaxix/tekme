import {ELEMENTS,elementOf,moveElement,spellElement,type Element,type Palette} from './elements';
import {FIGHTERS} from './fighters';
import {THIRD} from './special-three';
import {attackFor,currentTechnique,FLOOR,type Player,type World} from './engine';
import {signatures} from './story-moves';
import type {ArenaId} from './arenas';
import type {Mood} from './atmosphere';

type C=CanvasRenderingContext2D;
type Shape='glow'|'shard'|'bubble'|'bolt'|'petal'|'puff'|'coin'|'ray';
type Spark={x:number;y:number;vx:number;vy:number;pull:number;life:number;max:number;size:number;color:string;shape:Shape;spin:number};
type Burst={x:number;y:number;age:number;life:number;size:number;colors:Palette;block:boolean;turn:number;spikes:number};
type Popup={x:number;y:number;age:number;text:string;size:number;color:string;edge:string;drift:number};
type Cast={age:number;element:Element;title:string;slot:number;character:number;life:number};
type Actor={x:number;y:number}|undefined;
const tau=Math.PI*2;
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
const out=(t:number)=>1-(1-clamp(t))**3;
const HIT:Palette={name:'Treffer',core:'#fffdf0',main:'#ffc45e',deep:'#ff5a26'};
const GUARD:Palette={name:'Block',core:'#f3feff',main:'#74dcff',deep:'#2f6dff'};
const shapes:Record<Element,Shape>={fire:'glow',ice:'shard',toxic:'bubble',volt:'bolt',holy:'ray',gold:'coin',rose:'petal',smoke:'puff',steel:'shard'};
const specials=['special','special2','special3'];
const outdoor=new Set<ArenaId>(['schule','villa','igs','hood','sprendlingen','schiller','elisabeth','halle','kupfer','mainz','hbf2','bahnhof','venezia']);
const neon=new Set<ArenaId>(['casino','express','mcdonalds','mcmainz','asia']);
// These two move sets stay on the plain baseline effects without a showcase.
const plain=new Set([12,29]);

// Soft light is pre-rendered per colour. Drawing a stamp is far cheaper than shadowBlur.
const stamps=new Map<string,HTMLCanvasElement>();
function stamp(color:string){
 let image=stamps.get(color);
 if(!image){
  image=document.createElement('canvas');image.width=image.height=96;
  const c=image.getContext('2d')!,g=c.createRadialGradient(48,48,0,48,48,48);
  g.addColorStop(0,color);g.addColorStop(.22,color+'b8');g.addColorStop(.55,color+'38');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(0,0,96,96);
  stamps.set(color,image);
 }
 return image;
}
export function light(c:C,x:number,y:number,rx:number,ry:number,color:string,alpha:number){
 if(alpha<=.004)return;
 c.globalAlpha=Math.min(1,alpha);c.drawImage(stamp(color),x-rx,y-ry,rx*2,ry*2);
}

export class BattleFx{
 sparks:Spark[]=[];bursts:Burst[]=[];popups:Popup[]=[];casts:Cast[]=[];
 flash:number[]=[];punch=0;focus=640;focusY=360;
 private hp:number[]=[];private actionTimes:number[]=[];private actions:string[]=[];private castUntil:number[]=[];private signed:number[]=[];
 private white=0;private whiteColor='#ffffff';private phase='';private clock=0;private emitAt=0;
 private combo=[0,0];private comboPop=[0,0];
 low=false;mood:Mood='clear';ko=0;private ultras:number[]=[];
 constructor(private arena:ArenaId,private reduced:boolean){}
 private add(s:Spark){if(this.sparks.length<(this.low?70:170))this.sparks.push(s);}
 private spray(x:number,y:number,element:Element,count:number,speed:number,rise=0,spread=tau,angle=0){
  const {core,main,deep}=ELEMENTS[element],shape=shapes[element];
  const total=Math.ceil(count*(this.low?.45:1));
  for(let i=0;i<total;i++){
   const a=angle+(Math.random()-.5)*spread,v=speed*(.35+Math.random()*.85),life=.34+Math.random()*.5;
   this.add({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-rise,pull:shape==='glow'?-190:shape==='bubble'||shape==='puff'?-90:shape==='petal'?120:shape==='ray'?-130:560,
    life,max:life,size:shape==='puff'?18+Math.random()*24:shape==='glow'?9+Math.random()*17:5+Math.random()*9,color:[core,main,main,deep][i%4],shape,spin:(Math.random()-.5)*11});
  }
 }
 impact(x:number,y:number,block:boolean,kind:string,damage=0){
  if(this.reduced)return;
  const strike=['punch','kick','airKick','spinKick'].includes(kind),element=elementOf(kind);
  const colors=block?GUARD:strike?HIT:ELEMENTS[element],big=!block&&(!strike||damage>=11||kind!=='punch');
  this.bursts.push({x,y,age:0,life:block?.24:big?.36:.27,size:block?88:big?150:112,colors,block,turn:Math.random()*tau,spikes:big?11:8});
  if(this.bursts.length>9)this.bursts.shift();
  if(!block){
   if(strike)for(let i=0;i<(this.low?5:big?15:9);i++){
    const a=Math.random()*tau,v=230+Math.random()*(big?560:360),life=.2+Math.random()*.28;
    this.add({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-110,pull:760,life,max:life,size:3+Math.random()*6,color:i%3?'#ffd27a':'#fffbe6',shape:'shard',spin:9});
   }else this.spray(x,y,element,22,430,60);
   this.punch=Math.max(this.punch,strike?big?.6:.3:1);this.focus=x;this.focusY=y;
  }
 }
 /** Names the moves that need timing: perfect block, combo finisher and Ultra. */
 callout(x:number,y:number,tag:'perfect'|'finish'|'ultra'){
  const [text,color,edge]=({perfect:['PERFEKT!','#d9fbff','#0b5d9c'],finish:['FINISHER!','#ffe25c','#b32a10'],ultra:['ULTRA!','#fff2b0','#c01252']} as const)[tag];
  this.popups.push({x,y:y-118,age:0,text,size:tag==='ultra'?84:60,color,edge,drift:0});
  if(this.reduced)return;
  this.bursts.push({x,y,age:0,life:.5,size:tag==='ultra'?310:210,colors:tag==='perfect'?GUARD:HIT,block:tag==='perfect',turn:0,spikes:13});
  if(tag==='perfect')this.spray(x,y,'ice',18,520,60);else this.spray(x,y,tag==='ultra'?'fire':'gold',30,640,150);
  this.punch=Math.max(this.punch,tag==='ultra'?2.4:1.3);this.focus=x;this.focusY=y;
  if(tag!=='finish'){this.white=.55;this.whiteColor=tag==='perfect'?'#bff3ff':'#ffd9a0';}
 }
 popup(x:number,y:number,block:boolean,damage:number){
  if(!block&&!damage)return;
  const heavy=damage>=18;
  this.popups.push({x:x+(Math.random()-.5)*34,y:y-46,age:0,text:block?'BLOCK':String(Math.max(1,Math.round(damage))),size:block?25:heavy?62:damage>=11?48:39,
   color:block?'#aeeaff':heavy?'#ffcf3f':'#fff6e2',edge:block?'#123a63':heavy?'#8d1d10':'#3a1420',drift:(Math.random()-.5)*52});
  if(this.popups.length>12)this.popups.shift();
 }
 private begin(slot:number,p:Player,element:Element,title:string){
  this.casts=this.casts.filter(cast=>cast.slot!==slot);
  this.casts.push({age:0,element,title,slot,character:p.character,life:1.05});
  if(this.reduced)return;
  this.spray(p.x,FLOOR-p.y-30,element,24,250,170,1.7,-Math.PI/2);
 }
 // Reads the replicated world only, so host, guest and spectator see the same effects.
 update(world:World,dt:number){
  this.clock+=dt;
  world.players.forEach((p,i)=>{
   const before=this.hp[i]??p.hp,lost=before-p.hp;this.hp[i]=p.hp;
   if(lost>=2.5&&world.phase!=='intro')this.flash[i]=1;
   this.flash[i]=Math.max(0,(this.flash[i]??0)-dt*7.5);
   const slot=specials.indexOf(p.action),fresh=this.actions[i]!==p.action||p.actionTime<(this.actionTimes[i]??0)-.05;
   this.actions[i]=p.action;this.actionTimes[i]=p.actionTime;
   if(slot>=0&&fresh&&!plain.has(p.character)){
    const f=FIGHTERS[p.character];
    this.begin(i,p,moveElement(p.character,slot),[f.special,f.special2,THIRD[p.character].name][slot]);
   }
   if(p.cast&&p.cast.until>world.time&&p.cast.until!==this.castUntil[i]){
    this.castUntil[i]=p.cast.until;
    const element=spellElement(p.cast.spell);
    this.begin(i,p,element,['','Feuerlanze','Quelllicht','Frostnova'][p.cast.spell]);
    if(p.cast.spell!==2)this.impact(p.cast.x,FLOOR-p.cast.y-170,false,p.cast.spell===1?'dragon':'coaching',20);
    else if(!this.reduced)this.spray(p.x,FLOOR-p.y-90,'holy',26,190,150);
   }
   if(p.signature&&p.signature.start!==this.signed[i]){
    this.signed[i]=p.signature.start;
    const move=signatures[p.character]?.[p.signature.key%2];
    if(move&&!plain.has(p.character))this.begin(i,p,spellElement(4+p.signature.key%2),move[0]);
   }
   if(p.ultra&&p.ultra.start!==this.ultras[i]){this.ultras[i]=p.ultra.start;if(!plain.has(p.character)){this.begin(i,p,moveElement(p.character,0),'ULTRA');this.punch=1.4;this.focus=p.x;this.focusY=FLOOR-170;}}
   if(!p.ultra)this.ultras[i]=-1;
   if(i<2&&p.combo!==this.combo[i]){if(p.combo>this.combo[i])this.comboPop[i]=1;this.combo[i]=p.combo;}
  });
  for(const e of world.skills){
   const index=['heal','power','ammo'].indexOf(e.kind),title=['Heiltrank','Powertrank','Raketenwerfer'][index],p=world.players[e.owner];
   if(title&&e.duration-e.t<.12&&!this.casts.some(cast=>cast.slot===e.owner&&cast.title===title))this.begin(e.owner,p,(['holy','volt','fire'] as const)[index],title);
  }
  if(world.phase!==this.phase){
   if((world.phase==='roundover'||world.phase==='over')&&this.phase&&world.players.some(p=>p.hp<=0)){
    const loser=world.players.find(p=>p.hp<=0)!;
    this.white=1;this.whiteColor='#fff0d2';this.punch=1.8;this.ko=1;this.focus=loser.x;this.focusY=FLOOR-150;
    if(!this.reduced){this.spray(loser.x,FLOOR-170,'steel',36,620,120);this.bursts.push({x:loser.x,y:FLOOR-170,age:0,life:.6,size:270,colors:HIT,block:false,turn:0,spikes:15});}
   }
   if(world.phase==='fight'){this.white=.4;this.whiteColor='#ffd08c';}
   if(world.phase==='intro')this.casts=[];
   this.phase=world.phase;
  }
  for(let i=0;i<2;i++)this.comboPop[i]=Math.max(0,this.comboPop[i]-dt*5);
  this.white=Math.max(0,this.white-dt*3.4);
  this.punch*=Math.exp(-dt*7);this.ko=Math.max(0,this.ko-dt*1.5);
  for(const cast of this.casts)cast.age+=dt;
  this.casts=this.casts.filter(cast=>cast.age<cast.life);
  this.emitAt+=dt;
  if(this.emitAt>.045&&!this.reduced){
   this.emitAt=0;
   for(const cast of this.casts)if(cast.age<.62){
    const p=world.players[cast.slot];
    if(p)this.spray(p.x+(Math.random()-.5)*150,FLOOR-p.y-Math.random()*50,cast.element,2,70,190,1,-Math.PI/2);
   }
   for(const p of world.players)if(p.buff>0&&p.hp>0)this.spray(p.x+(Math.random()-.5)*110,FLOOR-p.y-20,'gold',1,40,210,1,-Math.PI/2);
  }
  let live=0;const drag=Math.exp(-dt*1.9);
  for(const s of this.sparks){
   s.life-=dt;if(s.life<=0)continue;
   s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=s.pull*dt;s.vx*=drag;
   if(s.y>FLOOR+4&&s.pull>0){s.y=FLOOR+4;s.vy*=-.34;s.vx*=.6;}
   this.sparks[live++]=s;
  }
  this.sparks.length=live;
  for(const b of this.bursts)b.age+=dt;this.bursts=this.bursts.filter(b=>b.age<b.life);
  for(const p of this.popups)p.age+=dt;this.popups=this.popups.filter(p=>p.age<.85);
 }
 zoom(){return this.reduced?1:1+.034*this.punch+.17*Math.sin(Math.min(1,this.ko*1.6)*Math.PI/2);}
 // Dims the arena behind the fighters and floods it with the element's light.
 backdrop(c:C,w:number,h:number){
  let dim=0;
  for(const cast of this.casts){
   const a=Math.min(1,cast.age*9)*clamp((.82-cast.age)*4);
   if(a<=dim)continue;
   dim=a;
   c.save();c.globalAlpha=a*.5;c.fillStyle='#070512';c.fillRect(0,0,w,h);
   c.globalCompositeOperation='lighter';
   light(c,cast.slot%2?w*.72:w*.28,h*.62,w*.62,h*.72,ELEMENTS[cast.element].deep,a*.55);
   if(!this.reduced){
    c.translate(cast.slot%2?w*.7:w*.3,h*.55);
    c.fillStyle=ELEMENTS[cast.element].main;
    for(let i=0;i<26;i++){
     c.rotate(tau/26);
     const near=h*(.42+.2*((i*7)%5)/5),width=h*(.004+.006*((i*3)%4));
     c.globalAlpha=a*(.05+.07*((i*5)%3));
     c.beginPath();c.moveTo(near+cast.age*h*.35,0);c.lineTo(w,-width*3);c.lineTo(w,width*3);c.fill();
    }
   }
   c.restore();
  }
 }
 // Light on the ground and behind bodies, in stage coordinates.
 under(c:C,world:World,actors:Actor[]){
  c.save();c.globalCompositeOperation='lighter';
  for(const cast of this.casts){
   const p=world.players[cast.slot],a=actors[cast.slot];
   if(!p||!a)continue;
   const {core,main,deep}=ELEMENTS[cast.element],power=Math.min(1,cast.age*8)*clamp((1-cast.age)*3),y=FLOOR-a.y;
   light(c,a.x,y-165,205,265,main,power*.62);light(c,a.x,y-170,120,190,core,power*.3);
   light(c,a.x,FLOOR,310,52,deep,power*.95);
   if(!this.reduced)this.sigil(c,a.x,FLOOR,cast,power,main,core);
  }
  for(const b of this.bursts){const u=b.age/b.life;light(c,b.x,FLOOR+2,b.size*2.1,34,b.colors.main,(1-u)*.65);}
  world.players.forEach((p,i)=>{
   const a=actors[i];if(!a||p.hp<=0)return;
   if(p.energy>=100)light(c,a.x,FLOOR+2,150,24,'#ffb02e',.32+.14*Math.sin(this.clock*7));
   if(p.buff>0)light(c,a.x,FLOOR-a.y-165,150,215,'#ff9430',.26+.08*Math.sin(this.clock*9));
   if((p.frozenUntil??0)>world.time||(p.slowUntil??0)>world.time)light(c,a.x,FLOOR,170,30,'#5cc9ff',.6);
   if(p.poison>0)light(c,a.x,FLOOR,160,28,'#83d62f',.5);
   if(p.input.block&&p.action==='block')light(c,a.x+p.facing*52,FLOOR-a.y-175,92,165,'#4fb9ff',.4);
  });
  c.restore();
 }
 private sigil(c:C,x:number,y:number,cast:Cast,power:number,main:string,core:string){
  c.save();c.translate(x,y);c.scale(1,.2);
  const r=172*out(cast.age*3.2);
  c.globalAlpha=power*.95;c.strokeStyle=main;c.lineWidth=7;
  c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
  c.strokeStyle=core;c.lineWidth=3;c.beginPath();c.arc(0,0,r*.78,0,tau);c.stroke();
  c.rotate(cast.age*2.6);
  const points=cast.element==='ice'?6:cast.element==='gold'?8:cast.element==='volt'?3:5;
  c.beginPath();
  for(let i=0;i<=points*2;i++){const a=i*Math.PI*(points%2?points-1:points/2+1)/points,q=r*.78;i?c.lineTo(Math.cos(a)*q,Math.sin(a)*q):c.moveTo(q,0);}
  c.stroke();
  for(let i=0;i<24;i++){c.rotate(tau/24);c.globalAlpha=power*(i%3?.4:.95);c.fillStyle=main;c.fillRect(r*.84,-3,r*(i%3?.06:.13),6);}
  c.restore();
 }
 // Tapered ribbons follow a strike through its active frames.
 private swing(c:C,p:Player,a:{x:number;y:number}){
  const melee=['punch','kick','spinKick','airKick'].indexOf(p.action);
  if(melee<0||p.signature||currentTechnique(p)||p.hp<=0)return;
  const timing=attackFor(p),t=p.actionTime/timing.duration;
  if(t<.18||t>.8)return;
  const power=Math.sin((t-.18)/.62*Math.PI),punch=!melee;
  c.save();c.translate(a.x,FLOOR-a.y);c.scale(p.facing,1);c.globalCompositeOperation='lighter';
  if(punch){
   const reach=88+78*out((t-.18)*4);
   for(let i=0;i<3;i++){
    const y=-246+(i-1)*13,len=[92,150,74][i];
    const g=c.createLinearGradient(reach-len,0,reach+8,0);
    g.addColorStop(0,'#ffb04700');g.addColorStop(.72,i===1?'#fff2c4':'#ff9d3f');g.addColorStop(1,'#ffffff00');
    c.globalAlpha=power*[.45,.85,.45][i];c.fillStyle=g;
    c.beginPath();c.moveTo(reach-len,y);c.quadraticCurveTo(reach-20,y-(i===1?11:5),reach+8,y);c.quadraticCurveTo(reach-20,y+(i===1?11:5),reach-len,y);c.fill();
   }
   light(c,reach,-246,52,40,'#ffbe5c',power*.75);
  }else{
   const sweep=-1.35+out((t-.18)*2.1)*1.7,r=p.action==='spinKick'?178:166;
   c.translate(12,p.action==='spinKick'?-88:-142);
   for(let i=0;i<3;i++){
    const start=sweep-1.5+i*.12,radius=r-i*13,w=[30,17,8][i];
    c.globalAlpha=power*[.4,.62,.9][i];c.fillStyle=['#ff5a22','#ffa53d','#fff3cf'][i];
    c.beginPath();c.arc(0,0,radius,start,sweep);
    c.quadraticCurveTo(Math.cos(sweep-.5)*(radius-w*1.5),Math.sin(sweep-.5)*(radius-w*1.5),Math.cos(start)*radius,Math.sin(start)*radius);
    c.fill();
   }
   light(c,Math.cos(sweep)*r,Math.sin(sweep)*r,62,50,'#ff9d3d',power*.8);
  }
  c.restore();
 }
 over(c:C,world:World,actors:Actor[]){
  c.save();
  if(!this.reduced)world.players.forEach((p,i)=>{const a=actors[i];if(a)this.swing(c,p,a);});
  for(const p of world.players)if(p.cast&&p.cast.until>world.time)this.spell(c,p,1-(p.cast.until-world.time)/.6);
  for(const s of this.sparks)this.particle(c,s);
  c.globalCompositeOperation='lighter';
  for(const b of this.bursts)this.burst(c,b);
  c.globalCompositeOperation='source-over';
  c.restore();
  c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  for(const p of this.popups){
   const pop=p.age<.09?.5+p.age/.09*.85:1.35-.35*out((p.age-.09)/.14);
   c.save();c.globalAlpha=clamp((.85-p.age)*4.5);
   c.translate(p.x+(this.reduced?0:p.drift*p.age),p.y-(this.reduced?0:74*out(p.age*1.3)));
   if(!this.reduced)c.scale(pop,pop);
   c.font='italic 900 '+p.size+'px TekmeDisplay, sans-serif';
   c.strokeStyle='#0d0713';c.lineWidth=p.size*.3;c.strokeText(p.text,0,p.size*.05);
   c.strokeStyle=p.edge;c.lineWidth=p.size*.15;c.strokeText(p.text,0,0);
   c.fillStyle=p.color;c.fillText(p.text,0,0);c.restore();
  }
  c.restore();
 }
 // The three World spells. t runs from 0 to 1 over the replicated cast window.
 private spell(c:C,p:Player,t:number){
  const {spell,x,y}=p.cast!,fade=1-t*t,{core,main,deep}=ELEMENTS[spellElement(spell)];
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  if(spell===1){
   const sx=p.x+p.facing*62,sy=FLOOR-p.y-205,tx=x,ty=FLOOR-y-170,reach=out(t*4.5),dx=(tx-sx)*reach,dy=(ty-sy)*reach;
   c.translate(sx,sy);
   for(let i=0;i<4;i++){
    c.globalAlpha=fade*[.35,.6,.9,1][i];c.strokeStyle=[deep,main,'#ffd35c',core][i];c.lineWidth=[74,42,19,7][i]*(1-t*.75);
    c.beginPath();c.moveTo(0,0);
    for(let j=1;j<=9;j++)c.lineTo(dx*j/9,dy*j/9+(j<9&&!this.reduced?Math.sin(j*2.3+t*34+i)*(13-i*3):0));
    c.stroke();
   }
   for(let i=0;i<13;i++){const u=(i/13+t*1.6)%1;light(c,dx*u,dy*u+Math.sin(i*5)*26,20+i%4*9,20+i%4*9,i%2?main:core,fade*.75);}
   light(c,dx,dy,170,150,deep,fade);light(c,dx,dy,88,82,core,fade);
  }else if(spell===2){
   c.translate(p.x,FLOOR-p.y);
   const height=470*out(t*3),width=112*(1-t*.55),beam=c.createLinearGradient(-width,0,width,0);
   beam.addColorStop(0,main+'00');beam.addColorStop(.5,core);beam.addColorStop(1,main+'00');
   c.globalAlpha=fade*.55;c.fillStyle=beam;c.fillRect(-width,-height,width*2,height);
   light(c,0,-165,190,260,main,fade*.75);
   c.strokeStyle=core;
   for(let i=0;i<4;i++){const u=(t*1.5+i/4)%1;c.globalAlpha=fade*Math.sin(u*Math.PI);c.lineWidth=5;c.beginPath();c.ellipse(0,-u*370,118*(1-u*.35),24*(1-u*.3),0,0,tau);c.stroke();}
   c.fillStyle=core;
   for(let i=0;i<9;i++){const u=(t*1.2+i*.618)%1,px=Math.sin(i*4.1)*96,py=-30-u*330,r=7+i%3*4;c.globalAlpha=fade*Math.sin(u*Math.PI);c.fillRect(px-r,py-r*.32,r*2,r*.64);c.fillRect(px-r*.32,py-r,r*.64,r*2);}
  }else{
   c.translate(x,FLOOR-y);
   light(c,0,-120,260,240,deep,fade*.9);
   c.save();c.scale(1,.24);c.strokeStyle=core;for(const r of [1,.66]){c.globalAlpha=fade;c.lineWidth=16*(1-t)+2;c.beginPath();c.arc(0,0,40+330*r*out(t*2.4),0,tau);c.stroke();}c.restore();
   c.globalCompositeOperation='source-over';
   // Crystals erupt from the floor, tallest in the centre.
   for(let i=0;i<11;i++){
    const side=(i-5)/5,grow=out((t-.03*Math.abs(i-5))*4.5)*(1-clamp((t-.72)/.28)),tall=(235-150*Math.abs(side)+(i%3)*24)*grow,wide=20+(i%3)*7;
    if(tall<=1)continue;
    c.save();c.translate(side*205,4);c.rotate(side*.42);c.globalAlpha=.9*Math.min(1,fade*2);
    const g=c.createLinearGradient(-wide,0,wide,0);g.addColorStop(0,'#eafcff');g.addColorStop(.45,main);g.addColorStop(.5,'#2f82e8');g.addColorStop(1,'#a9ebff');
    c.fillStyle=g;c.strokeStyle='#e9fcff';c.lineWidth=2.5;
    c.beginPath();c.moveTo(-wide,0);c.lineTo(-wide*.72,-tall*.72);c.lineTo(0,-tall);c.lineTo(wide*.72,-tall*.7);c.lineTo(wide,0);c.closePath();c.fill();c.stroke();c.restore();
   }
  }
  c.restore();
 }
 private burst(c:C,b:Burst){
  const u=b.age/b.life,grow=out(u*1.6),fade=1-u*u,{core,main,deep}=b.colors;
  light(c,b.x,b.y,b.size*1.7,b.size*1.35,deep,fade*.75);
  light(c,b.x,b.y,b.size*.85*(1-u*.5),b.size*.7*(1-u*.5),core,fade);
  c.save();c.translate(b.x,b.y);
  if(b.block){
   c.strokeStyle=main;c.lineWidth=9*(1-u)+1;c.globalAlpha=fade;
   for(const r of [1,.7]){c.beginPath();for(let i=0;i<=6;i++){const a=i*tau/6+.52,q=b.size*r*(.55+.45*grow);i?c.lineTo(Math.cos(a)*q,Math.sin(a)*q):c.moveTo(Math.cos(a)*q,Math.sin(a)*q);}c.stroke();}
  }else{
   c.rotate(b.turn);
   for(let i=0;i<b.spikes;i++){
    c.rotate(tau/b.spikes);
    const long=b.size*(i%2?.72:1.28)*(.45+.65*grow),near=b.size*.16*grow+b.size*.5*u;
    c.globalAlpha=fade*(i%2?.7:.95);c.fillStyle=i%2?main:core;
    c.beginPath();c.moveTo(near,-b.size*.062*(1-u));c.lineTo(long,0);c.lineTo(near,b.size*.062*(1-u));c.fill();
   }
   c.globalAlpha=fade*.8;c.strokeStyle=main;c.lineWidth=11*(1-u)+.5;
   c.beginPath();c.arc(0,0,b.size*(.25+.95*grow),0,tau);c.stroke();
  }
  c.restore();
 }
 private particle(c:C,s:Spark){
  const u=clamp(s.life/s.max),a=Math.min(1,u*2.2);
  if(s.shape==='glow'){c.globalCompositeOperation='lighter';light(c,s.x,s.y,s.size*(1+u),s.size*(1+u)*1.25,s.color,a*.9);c.globalCompositeOperation='source-over';return;}
  if(s.shape==='puff'){light(c,s.x,s.y,s.size*(2.4-u),s.size*(2-u*.7),s.color,a*.3);return;}
  c.save();c.translate(s.x,s.y);c.globalAlpha=a;
  if(s.shape!=='bubble'&&s.shape!=='ray')c.rotate(s.spin*(1-u)+Math.atan2(s.vy,s.vx));
  c.fillStyle=c.strokeStyle=s.color;
  const r=s.size;
  c.beginPath();
  if(s.shape==='shard'){c.moveTo(r*1.9,0);c.lineTo(0,-r*.42);c.lineTo(-r,0);c.lineTo(0,r*.42);c.fill();}
  else if(s.shape==='bubble'){c.lineWidth=2;c.arc(0,0,r*(1.3-u*.5),0,tau);c.stroke();c.globalAlpha=a*.32;c.fill();c.globalAlpha=a;c.fillStyle='#fff';c.fillRect(-r*.45,-r*.55,2.4,2.4);}
  else if(s.shape==='bolt'){c.lineWidth=3.2;c.moveTo(-r*2,0);c.lineTo(-r*.5,-r*.8);c.lineTo(r*.3,r*.7);c.lineTo(r*2,-r*.2);c.stroke();}
  else if(s.shape==='petal'){c.moveTo(-r,0);c.quadraticCurveTo(0,-r*1.1,r*1.2,0);c.quadraticCurveTo(0,r*.7,-r,0);c.fill();}
  else if(s.shape==='coin'){c.ellipse(0,0,r*.85,Math.max(1,r*.85*Math.abs(Math.cos(s.spin*u*2))),0,0,tau);c.fill();c.strokeStyle='#8d4a12';c.lineWidth=1.3;c.stroke();}
  else{c.fillRect(-1.5,-r*1.5,3,r*3);c.fillRect(-r*.8,-1.5,r*1.6,3);}
  c.restore();
 }
 // Atmosphere drifts across the lens. Positions are a pure function of time.
 private ambience(c:C,w:number,h:number){
  const kind=outdoor.has(this.arena)?'leaf':neon.has(this.arena)?'neon':'dust',count=this.low?9:kind==='leaf'?15:24;
  c.save();
  if(kind!=='leaf')c.globalCompositeOperation='lighter';
  for(let i=0;i<count;i++){
   const speed=.018+(i%5)*.007,u=(this.clock*speed*(kind==='leaf'?2.4:1)+i*.618)%1,seed=i*12.9898;
   const x=((Math.sin(seed)*43758.5%1+1)%1*1.2-.1+(kind==='leaf'?u*.35:Math.sin(this.clock*.3+i)*.018))*w;
   const y=(kind==='leaf'?u*1.1-.05:1-u*.95)*h,fade=Math.sin(u*Math.PI);
   if(kind==='leaf'){
    const r=h*(.0045+(i%4)*.0018);
    c.save();c.translate(x,y);c.rotate(this.clock*(1+i%3)+i);c.scale(1,.35+.6*Math.abs(Math.sin(this.clock*2+i)));
    c.globalAlpha=fade*.62;c.fillStyle=['#e8a04a','#c8603a','#9fb04c','#f0c76a'][i%4];
    c.beginPath();c.moveTo(-r*1.6,0);c.quadraticCurveTo(0,-r*1.3,r*1.8,0);c.quadraticCurveTo(0,r*1.3,-r*1.6,0);c.fill();c.restore();
   }else{const r=h*(.007+(i%4)*.004);light(c,x,y,r,r,kind==='neon'?['#ff5ca8','#53d9ff','#ffc04d'][i%3]:'#ffd79a',fade*(kind==='neon'?.6:.5));}
  }
  c.restore();
 }
 screen(c:C,world:World,w:number,h:number,localSlot:number,portrait:(character:number,height:number)=>void){
  if(!this.reduced&&(this.mood==='clear'||this.mood==='dusk'))this.ambience(c,w,h);
  const local=world.players[localSlot];
  if(local&&local.hp>0&&local.hp<(local.maxHp??100)*.25&&world.phase==='fight'){
   const g=c.createRadialGradient(w/2,h/2,h*.42,w/2,h/2,w*.62);
   g.addColorStop(0,'#c0102000');g.addColorStop(1,'#d3122e');
   c.save();c.globalAlpha=this.reduced?.26:.26+.13*Math.sin(this.clock*6);c.fillStyle=g;c.fillRect(0,0,w,h);c.restore();
  }
  if(this.ko>0&&!this.reduced){const bar=h*.085*Math.min(1,this.ko*4);c.fillStyle='#050308';c.fillRect(0,0,w,bar);c.fillRect(0,h-bar,w,bar);}
  for(const cast of this.casts)this.cutIn(c,w,h,cast,world,portrait);
  if(world.players.length===2)for(let i=0;i<2;i++){
   const p=world.players[i];
   if(p.combo<2||p.lastHit>=1.3)continue;
   const right=i===1,size=clamp(h*.105,34,78),pop=1+(this.reduced?0:this.comboPop[i]*.42);
   c.save();c.globalAlpha=clamp((1.3-p.lastHit)*3);c.translate(right?w*.955:w*.045,h*.42);c.rotate(right?.05:-.05);c.scale(pop,pop);
   c.textAlign=right?'right':'left';c.textBaseline='alphabetic';c.lineJoin='round';
   const hot=p.combo>=8?'#ff4b2e':p.combo>=5?'#ff9f2e':'#ffe08a',digits=String(p.combo);
   c.font='italic 900 '+size+'px TekmeDisplay, sans-serif';c.strokeStyle='#120814';c.lineWidth=size*.17;
   c.strokeText(digits,0,0);c.fillStyle=hot;c.fillText(digits,0,0);
   const width=c.measureText(digits).width+size*.14;
   c.font='italic 900 '+size*.42+'px TekmeDisplay, sans-serif';c.lineWidth=size*.11;
   const word=p.combo>=8?'BRUTAL!':p.combo>=5?'STARK!':'TREFFER',x=right?-width:width;
   c.strokeText(word,x,0);c.fillStyle='#fff6e4';c.fillText(word,x,0);c.restore();
  }
  if(this.white>0){c.save();c.globalAlpha=this.white*(this.reduced?.2:.72);c.fillStyle=this.whiteColor;c.fillRect(0,0,w,h);c.restore();}
 }
 // Special call-out: slanted portrait plate from the caster's side, clear of the fighters.
 private cutIn(c:C,w:number,h:number,cast:Cast,world:World,portrait:(character:number,height:number)=>void){
  const right=world.partySize?cast.slot>=world.partySize:world.players.length===4?cast.slot>1:cast.slot===1;
  const enter=this.reduced?1:out(cast.age*6.5),leave=clamp((cast.age-.82)/.23),{core,main,deep}=ELEMENTS[cast.element];
  const width=Math.min(w*.4,h*.86),height=h*.135,y=h*.225,slide=(1-enter+leave*leave)*width*1.15;
  c.save();c.globalAlpha=1-leave*.6;c.translate(right?w+slide:-slide,y);c.scale(right?-1:1,1);
  c.beginPath();c.moveTo(0,0);c.lineTo(width,0);c.lineTo(width-height*.55,height);c.lineTo(0,height);c.closePath();
  const g=c.createLinearGradient(0,0,width,0);g.addColorStop(0,deep);g.addColorStop(.42,'#1a0d26f5');g.addColorStop(1,'#0c0716e0');
  c.fillStyle=g;c.fill();
  c.save();c.clip();
  c.globalCompositeOperation='lighter';light(c,height*.75,height*.5,height*1.5,height*1.1,main,.7);
  for(let i=0;i<7;i++){const u=(this.clock*1.9+i*.37)%1;c.globalAlpha=.26;c.fillStyle=core;c.fillRect(u*width*1.3-width*.3,height*(.1+i*.13),width*.2,Math.max(1,h*.0025));}
  c.globalCompositeOperation='source-over';c.globalAlpha=1;
  c.translate(height*.78,height*2.5);portrait(cast.character,height*2.45);c.restore();
  c.fillStyle=main;
  c.fillRect(0,-h*.0045,width,h*.0065);c.beginPath();c.moveTo(0,height);c.lineTo(width-height*.55,height);c.lineTo(width-height*.58,height+h*.0065);c.lineTo(0,height+h*.0065);c.fill();
  c.scale(right?-1:1,1);c.textAlign=right?'right':'left';c.textBaseline='middle';
  const x=(right?-1:1)*height*1.62,room=width-height*2.25;
  let size=height*.44;c.font='italic 900 '+size+'px TekmeDisplay, sans-serif';
  const measured=c.measureText(cast.title.toUpperCase()).width;
  if(measured>room){size*=room/measured;c.font='italic 900 '+size+'px TekmeDisplay, sans-serif';}
  c.fillStyle='#0b0612';c.fillText(cast.title.toUpperCase(),x+size*.05,height*.61+size*.07);
  c.fillStyle='#fffaf0';c.fillText(cast.title.toUpperCase(),x,height*.61);
  c.font='700 '+Math.max(8,height*.17)+'px Tekme, sans-serif';c.fillStyle=main;c.fillText(FIGHTERS[cast.character].name,x,height*.24);
  c.restore();
 }
}
