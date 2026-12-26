import {season} from './season';
import type {Point,Town} from './town';
import type {View} from './town-life';

// The weather follows the clock, so everybody in a group stands in the same rain.
export type Weather='clear'|'rain'|'storm'|'fog'|'snow'|'blizzard';
export const weatherNames:Record<Weather,string>={clear:'Klar',rain:'Regen',storm:'Gewitter',fog:'Nebel',snow:'Schnee',blizzard:'Schneesturm'};
type Ctx=CanvasRenderingContext2D;
const TAU=Math.PI*2;
const rand=(n:number)=>{let t=Math.imul(n^(n>>>15),0x2c1b3c6d);t=Math.imul(t^(t>>>12),0x297a2d39);return ((t^(t>>>15))>>>0)/4294967296};
const SLOT=20*60000;// a new sky every twenty minutes
export function weather(date=new Date()):Weather{
 const r=rand(Math.floor(date.getTime()/SLOT)+91),winter=season(date)==='winter';
 return winter?r<.3?'clear':r<.68?'snow':r<.82?'blizzard':'fog':r<.52?'clear':r<.78?'rain':r<.88?'storm':'fog';
}
/** 0 to 1, highest while the sun is low. */
export function golden(date=new Date()){
 const h=date.getHours()+date.getMinutes()/60;
 return Math.max(0,1-Math.abs(h-7.6)/1.3,1-Math.abs(h-(season(date)==='summer'?20:17.2))/1.6);
}
/** Fireworks on New Year's Eve and in the first hours after it. */
export const newYear=(date=new Date())=>date.getMonth()===11&&date.getDate()===31&&date.getHours()>=18||date.getMonth()===0&&date.getDate()===1&&date.getHours()<3;
const hues=['#ffd257','#ff6b5a','#7fd8ff','#b98bff','#8df0a8','#ff9ed2'];
type Burst={x:number;y:number;at:number;color:string;size:number};
export class TownSky{
 kind:Weather='clear';
 // Eased strengths, so a change of weather rolls in.
 rain=0;fog=0;snow=0;storm=0;flash=0;
 private strike=6;private puddles:(Point&{w:number})[]=[];private mist?:HTMLCanvasElement;private bursts:Burst[]=[];private next=0;
 onThunder=()=>{};onBurst=(_size:number)=>{};
 constructor(town:Town){
  town.nodes.forEach((p,i)=>{
   const l=town.links[i].find(l=>l.kind>=1&&l.kind<=5);if(!l||rand(i+3)>.42)return;
   const q=town.nodes[l.to],t=rand(i+70),off=(rand(i+140)-.5)*4;
   this.puddles.push({x:p.x+(q.x-p.x)*t-(q.y-p.y)/l.d*off,y:p.y+(q.y-p.y)*t+(q.x-p.x)/l.d*off,w:1+rand(i+210)*2.1});
  });
 }
 set(kind:Weather,now=false){this.kind=kind;if(now)this.step(60,0)}
 celebrate(x:number,y:number,time:number){for(let i=0;i<7;i++)this.bursts.push({x:x+(i%2?1:-1)*(4+i*4),y:y-14-(i*7)%17,at:time+i*.28,color:hues[i%6],size:1})}
 step(dt:number,time:number,calm=false){
  const k=1-Math.exp(-dt*.7),to=(v:number,goal:number)=>v+(goal-v)*k,w=this.kind;
  this.rain=to(this.rain,w==='storm'?1:w==='rain'?.65:0);this.fog=to(this.fog,w==='fog'?1:w==='blizzard'?.4:0);
  this.snow=to(this.snow,w==='blizzard'?1:w==='snow'?.5:season()==='winter'?.1:0);this.storm=to(this.storm,w==='storm'?1:w==='blizzard'?.5:0);
  this.flash=Math.max(0,this.flash-dt*2.6);
  if(w==='storm'&&(this.strike-=dt)<0){this.strike=7+Math.random()*13;if(!calm)this.flash=1;this.onThunder()}
  for(const b of this.bursts)if(b.at<=time&&b.at>time-dt)this.onBurst(b.size);
  this.bursts=this.bursts.filter(b=>time-b.at<2.1);
 }
 // Wet streets: puddles hold the sky, lamps pull long reflections.
 ground(g:Ctx,v:View,lamps:Point[]){
  const wet=this.rain;if(wet<.05)return;
  g.fillStyle='rgba(18,24,48,'+.2*wet+')';g.fillRect(0,0,v.width,v.height);
  const s=v.scale;let n=0;
  for(const p of this.puddles){
   const x=v.x(p.x),y=v.y(p.y);if(x<-30||y<-30||x>v.width+30||y>v.height+30)continue;
   const w=p.w*s*(.5+.5*wet);
   g.fillStyle=v.dark>.5?'rgba(84,104,170,'+.45*wet+')':'rgba(176,204,226,'+.5*wet+')';
   g.beginPath();g.ellipse(x,y,w,w*.5,0,0,TAU);g.fill();
   g.fillStyle='rgba(255,255,255,'+.16*wet+')';g.beginPath();g.ellipse(x-w*.25,y-w*.14,w*.45,w*.14,0,0,TAU);g.fill();
   if(!v.calm){const a=(v.time*1.3+n++*.37)%1;g.strokeStyle='rgba(255,255,255,'+.5*(1-a)*wet+')';g.lineWidth=1;g.beginPath();g.ellipse(x+w*.2,y,w*.6*a,w*.3*a,0,0,TAU);g.stroke()}
  }
  if(v.dark>.25){
   g.globalCompositeOperation='lighter';
   for(const l of lamps){
    const x=v.x(l.x),y=v.y(l.y);if(x<-20||y<-70||x>v.width+20||y>v.height+20)continue;
    const h=s*8,f=g.createLinearGradient(0,y,0,y+h);f.addColorStop(0,'rgba(255,190,110,'+.5*wet*v.dark+')');f.addColorStop(1,'rgba(255,170,90,0)');
    g.fillStyle=f;const sway=v.calm?0:Math.sin(v.time*3+l.x)*s*.15;g.fillRect(x-s*.45+sway,y,s*.9,h);
   }
   g.globalCompositeOperation='source-over';
  }
 }
 // Everything above the roofs. The centre stays clearer, so the runner never disappears in the fog.
 above(g:Ctx,v:View,sun:number){
  const {width:w,height:h,time}=v,ox=v.x(0),oy=v.y(0),move=v.calm?0:time;
  if(sun>.02){
   const l=g.createLinearGradient(0,0,w,h*.7);l.addColorStop(0,'rgba(255,156,72,'+.36*sun+')');l.addColorStop(.55,'rgba(255,120,96,'+.15*sun+')');l.addColorStop(1,'rgba(70,44,120,'+.26*sun+')');
   g.fillStyle=l;g.fillRect(0,0,w,h);
  }
  if(this.fog>.04){
   const m=this.mist??=mist();
   for(let i=0;i<9;i++){
    const size=v.scale*(75+rand(i)*60),span=w+size*2,x=(((rand(i+20)*span+ox*.9+move*(7+rand(i+5)*9))%span)+span)%span-size,tall=h+size,y=(((rand(i+40)*tall+oy*.9)%tall)+tall)%tall-size*.5;
    g.globalAlpha=this.fog*.5;g.drawImage(m,x,y,size*1.5,size*.8);
   }
   g.globalAlpha=1;
   const r=g.createRadialGradient(w/2,h/2,Math.min(w,h)*.2,w/2,h/2,Math.max(w,h)*.62),c=v.dark>.5?'92,104,150':'222,226,236';
   r.addColorStop(0,'rgba('+c+',0)');r.addColorStop(1,'rgba('+c+','+.72*this.fog+')');g.fillStyle=r;g.fillRect(0,0,w,h);
  }
  if(this.rain>.03){
   const n=Math.round(150*this.rain),slant=this.storm>.3?-.34:-.14,size=22+16*this.storm;
   g.strokeStyle=v.dark>.5?'rgba(170,196,255,.42)':'rgba(235,244,255,.55)';g.lineWidth=1.2;g.beginPath();
   for(let i=0;i<n;i++){
    const d=.6+rand(i)*.7,x=(((rand(i+900)*(w+80)+ox*d+move*slant*820*d)%(w+80))+w+80)%(w+80)-40,y=(((rand(i+400)*(h+60)+oy*d+move*820*d)%(h+60))+h+60)%(h+60)-30;
    g.moveTo(x,y);g.lineTo(x+slant*size*d,y+size*d);
   }
   g.stroke();
  }
  if(this.snow>.02){
   const n=Math.round(230*this.snow),gale=this.storm*260;
   for(const near of [false,true]){
    g.fillStyle=near?'rgba(255,255,255,.95)':'rgba(255,255,255,.6)';g.beginPath();
    for(let i=near?0:1;i<n;i+=2){
     const d=(near?.9:.5)+rand(i+7)*.35,x=(((rand(i)*(w+40)+ox*d+Math.sin(move*.8+i)*13+move*(9+gale*d))%(w+40))+w+40)%(w+40)-20,y=(((rand(i+300)*(h+40)+oy*d+move*(30+gale*.35)*d)%(h+40))+h+40)%(h+40)-20,r=near?1.4+rand(i+5)*1.5:1.1;
     g.moveTo(x+r,y);g.arc(x,y,r,0,TAU);
    }
    g.fill();
   }
  }
  this.fire(g,v);
  if(this.flash>0){g.fillStyle='rgba(222,232,255,'+.55*this.flash*(this.flash>.7||this.flash<.45?1:.2)+')';g.fillRect(0,0,w,h)}
 }
 private fire(g:Ctx,v:View){
  if(newYear()&&!v.calm&&v.time>this.next){
   this.next=v.time+.5+Math.random()*1.5;
   this.bursts.push({x:(Math.random()*v.width-v.x(0))/v.scale,y:(Math.random()*v.height*.5-v.y(0))/v.scale,at:v.time+.01,color:hues[Math.floor(Math.random()*6)],size:.5+Math.random()*.7});
  }
  if(!this.bursts.length)return;
  g.globalCompositeOperation='lighter';
  for(const b of this.bursts){
   const t=v.time-b.at;if(t<0)continue;
   const x=v.x(b.x),y=v.y(b.y),out=(1-Math.exp(-t*3.4))*95*b.size,fade=Math.max(0,1-t/2);
   if(t<.3){const f=g.createRadialGradient(x,y,0,x,y,150*b.size);f.addColorStop(0,b.color);f.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.55*(1-t/.3);g.fillStyle=f;g.fillRect(x-150,y-150,300,300)}
   g.lineCap='round';
   for(let i=0;i<30;i++){
    const a=i/30*TAU+b.at,r=out*(i%3?1:.6),px=x+Math.cos(a)*r,py=y+Math.sin(a)*r+t*t*17,k=Math.max(0,r-15*b.size*fade);
    g.globalAlpha=fade*(t>1.1&&(i+Math.floor(t*14))%3===0?.15:1);g.strokeStyle=i%3?b.color:'#fff6d8';g.lineWidth=2.4*fade+.4;
    g.beginPath();g.moveTo(x+Math.cos(a)*k,y+Math.sin(a)*k+t*t*14);g.lineTo(px,py);g.stroke();
   }
  }
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
 }
}
function mist(){
 const c=document.createElement('canvas');c.width=256;c.height=136;const g=c.getContext('2d')!;
 for(const [x,y,r] of [[75,75,60],[130,58,56],[185,78,56],[120,92,42]]){const s=g.createRadialGradient(x,y,0,x,y,r);s.addColorStop(0,'#e9edf6a0');s.addColorStop(1,'#e9edf600');g.fillStyle=s;g.fillRect(0,0,256,136)}
 return c;
}
