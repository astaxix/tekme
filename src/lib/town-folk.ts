import {festive,season} from './season';
import type {Point,Town} from './town';
import type {View} from './town-life';
import type {Weather} from './town-weather';

// People of Sprendlingen. They stroll along the pavement, talk to whoever passes and jump out of a scooter's way.
type Ctx=CanvasRenderingContext2D;
type Look={skin:string;hair:string;coat:string;legs:string;extra:string;size:number;hat:boolean;long:boolean;dog?:string;umbrella:string};
type Person=Point&{look:Look;from:number;to:number;t:number;d:number;off:number;pace:number;face:number;gait:number;fright:number;fx:number;fy:number;text:string;until:number;quiet:number};
export type Mood={weather:Weather;dark:number;fighter:string;riding:boolean;speed:number};
const pick=<T,>(a:readonly T[])=>a[Math.floor(Math.random()*a.length)];
const skins=['#f0c9a4','#e2b083','#c98d62','#8f5f42','#f5d6b8'],hairs=['#2b1d1a','#5a3a24','#a8733c','#d9b56a','#b9b4b8','#7a2f22'];
const coats=['#b8423a','#2f5d8c','#3f7a58','#d79a35','#6a4a7d','#d8d2c6','#3a3d4c','#a85a78'],trousers=['#2b2f42','#4a4038','#39465e','#1f1f2a'];
export const chatter={
 any:['Moin!','Na, auch unterwegs?','Bist du nicht der aus der Sendung?','Heute riecht es wieder nach Döner.','Im Express gibt es die beste Soße.','Hast du meine Pfandflasche gesehen?','Karin sucht schon wieder jemanden zum Kämpfen.','Am Marktplatz soll heute ein Weltboss stehen.','Mein Zug fällt aus. Wie immer.','Irgendwie war dieser Tag schon mal.','Die Kameras da oben, sind die neu?','Die Bahnhofsuhr stand heute wieder auf 03:17.','Hinten am Weinberg glitzert etwas.','Mit dem Roller zur Wißberghalle, das ist die beste Strecke.','Wer die Altstadt-Runde unter 25 Sekunden fährt, bekommt Gold.','Meine Oma fährt schneller als du.'],
 rain:['Und ich hab den Schirm vergessen!','Pass auf die Pfützen auf.','Typisch Rheinhessen.'],
 storm:['Schnell nach Hause!','Hast du den Blitz gesehen?','Stell dich lieber unter.'],
 fog:['Man sieht die Kirche gar nicht mehr.','Bei dem Nebel hört man nur den Zug.','Wer steht denn da hinten?'],
 snow:['Endlich Schnee!','Vorsicht, glatt.','Heute Abend Glühwein?'],
 blizzard:['Ich seh ja meine eigene Hand nicht!','Schnell rein ins Warme!'],
 night:['So spät noch draußen?','Nachts laufen hier komische Typen rum.','Psst, die Leute schlafen.'],
 festive:['Der Baum ist dieses Jahr richtig schön.','Zwei Glühwein, bitte!','Die gebrannten Mandeln sind der Hammer.'],
 scare:['EY!','Spinnst du?!','Pass doch auf!','WAAAH!','Führerschein im Lotto gewonnen?','Das ist ein Gehweg!']
} as const;
export class TownFolk{
 people:Person[]=[];private talk=0;
 onScare=()=>{};
 constructor(private town:Town){}
 private spawn(me:Point,close:number){
  const t=this.town,ring=t.around(me,150).filter(i=>Math.hypot(t.nodes[i].x-me.x,t.nodes[i].y-me.y)>close&&t.links[i].some(l=>l.name>=0));
  if(!ring.length)return;
  const from=pick(ring),l=pick(t.links[from]),p=t.nodes[from],kid=Math.random()<.18;
  this.people.push({...p,from,to:l.to,t:Math.random()*l.d,d:l.d,off:(Math.random()<.5?-1:1)*this.edge(l.kind),pace:kid?3.6:2+Math.random()*1.4,face:1,gait:Math.random()*6,fright:0,fx:0,fy:0,text:'',until:0,quiet:0,
   look:{skin:pick(skins),hair:pick(hairs),coat:pick(coats),legs:pick(trousers),extra:pick(coats),size:kid?.7:.94+Math.random()*.14,hat:season()==='winter'?Math.random()<.65:Math.random()<.15,long:Math.random()<.45,dog:!kid&&Math.random()<.2?pick(['#8a5a35','#2b2626','#d9c3a0']):undefined,umbrella:pick(coats)}});
 }
 private edge(kind:number){return kind<6?this.town.data.kinds[kind][1]/2+.7:.4}
 step(dt:number,time:number,me:Point,mood:Mood){
  const wish=Math.round((mood.weather==='storm'||mood.weather==='blizzard'?6:14)*(1-.5*mood.dark));
  if(this.people.length<wish)this.spawn(me,this.people.length<4?14:75);
  for(let i=this.people.length-1;i>=0;i--){
   const p=this.people[i],dx=p.x-me.x,dy=p.y-me.y,far=Math.hypot(dx,dy);
   if(far>190){this.people.splice(i,1);continue}
   if(mood.riding&&mood.speed>12&&far<7&&p.fright<=0){
    p.fright=1;p.fx=dx/(far||1);p.fy=dy/(far||1);p.text=pick(chatter.scare);p.until=time+1.6;p.quiet=time+9;this.onScare();
   }
   if(p.fright>0){
    p.fright-=dt;const q=this.town.move(p,p.fx*dt*13*Math.max(0,p.fright),p.fy*dt*13*Math.max(0,p.fright));p.x=q.x;p.y=q.y;continue;
   }
   // Stop for a chat, then walk on.
   if(time<p.until){p.gait=0;p.face=Math.sign(-dx)||1;continue}
   if(!mood.riding&&far<8&&time>p.quiet&&time>this.talk){p.text=this.line(mood);p.until=time+Math.max(2.4,p.text.length*.075);p.quiet=time+30;this.talk=time+4;continue}
   p.t+=p.pace*dt;
   if(p.t>=p.d){
    const ways=this.town.links[p.to],on=ways.filter(l=>l.to!==p.from),l=pick(on.length?on:ways);
    p.t=0;p.from=p.to;p.to=l.to;p.d=l.d;p.off=Math.sign(p.off)*this.edge(l.kind);
   }
   const a=this.town.nodes[p.from],b=this.town.nodes[p.to],k=p.t/p.d,ux=(b.x-a.x)/p.d,uy=(b.y-a.y)/p.d;
   let x=a.x+(b.x-a.x)*k-uy*p.off,y=a.y+(b.y-a.y)*k+ux*p.off;
   if(!this.town.free(x,y)){x=a.x+(b.x-a.x)*k;y=a.y+(b.y-a.y)*k}
   const pull=Math.min(1,dt*3),mx=(x-p.x)*pull,my=(y-p.y)*pull;
   p.x+=mx;p.y+=my;p.gait+=Math.min(Math.hypot(mx,my),p.pace*dt*1.5)*1.7;if(Math.abs(mx)>.004)p.face=Math.sign(mx);
  }
 }
 private line(m:Mood){
  const special=m.weather!=='clear'&&Math.random()<.4?chatter[m.weather]:m.dark>.7&&Math.random()<.35?chatter.night:festive()&&Math.random()<.25?chatter.festive:undefined;
  if(special)return pick(special);
  return Math.random()<.12?'Hey, bist du nicht '+m.fighter+'?':pick(chatter.any);
 }
 solids(v:View,weather:Weather){
  return this.people.filter(p=>{const x=v.x(p.x),y=v.y(p.y);return x>-60&&y>-20&&x<v.width+60&&y<v.height+90}).map(p=>({y:p.y,paint:(g:Ctx)=>this.person(g,v,p,weather)}));
 }
 private person(g:Ctx,v:View,p:Person,weather:Weather){
  const s=v.scale*p.look.size,{look:o}=p,x=v.x(p.x),jump=p.fright>0?Math.sin(Math.min(1,p.fright)*Math.PI)*s*2.4:0,y=v.y(p.y),walk=p.gait?Math.sin(p.gait*2):0,bob=Math.abs(walk)*s*.14;
  g.fillStyle='#120a1c55';g.beginPath();g.ellipse(x,y,s*1.35,s*.45,0,0,7);g.fill();
  if(o.dog)this.dog(g,x-p.face*s*3.1,y+s*.2,s,o.dog,p.face,p.gait);
  g.save();g.translate(x,y-jump-bob);g.scale(p.face*s,s);g.lineJoin=g.lineCap='round';
  const ink='#1d1420',limb=(ax:number,ay:number,bx:number,by:number,w:number,color:string)=>{g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.lineWidth=w+.3;g.strokeStyle=ink;g.stroke();g.lineWidth=w;g.strokeStyle=color;g.stroke()};
  const arms=p.fright>0?-1:0;
  limb(-.05,-3.4,.1-walk*.85,-4.7*(arms?1:0)-(arms?.4:1.9),.55,shade(o.coat));
  limb(.1,-2,.1-walk*.8,-.15,.62,shade(o.legs));limb(-.1,-2,-.1+walk*.8,-.1,.66,o.legs);
  g.fillStyle=o.coat;g.strokeStyle=ink;g.lineWidth=.2;g.beginPath();g.roundRect(-.85,-4.1,1.7,o.long?2.9:2.3,.5);g.fill();g.stroke();
  g.fillStyle='#ffffff30';g.fillRect(.35,-3.8,.26,1.8);
  limb(0,-3.5,-.1+walk*.85,arms?-5.4:-1.95,.55,o.coat);
  if(season()==='winter'){g.fillStyle=o.extra;g.beginPath();g.roundRect(-.75,-4.45,1.5,.6,.25);g.fill();g.fillRect(-.7,-4.1,.42,1.25)}
  g.fillStyle=o.skin;g.strokeStyle=ink;g.lineWidth=.2;g.beginPath();g.arc(.05,-5.15,.85,0,7);g.fill();g.stroke();
  g.fillStyle=o.hair;g.beginPath();g.arc(-.06,-5.3,.9,Math.PI*.78,Math.PI*1.95);g.fill();if(o.long)g.fillRect(-.95,-5.4,.5,1.2);
  if(o.hat){g.fillStyle=o.extra;g.beginPath();g.arc(0,-5.45,.92,Math.PI,0);g.fill();g.fillStyle='#ffffffb0';g.fillRect(-.95,-5.62,1.9,.32);g.beginPath();g.arc(0,-6.45,.3,0,7);g.fill()}
  g.fillStyle=ink;g.fillRect(.36,-5.25,.18,.34);
  if((weather==='rain'||weather==='storm')&&p.fright<=0){
   g.strokeStyle='#33283a';g.lineWidth=.16;g.beginPath();g.moveTo(.5,-3);g.lineTo(.3,-7.6);g.stroke();
   g.fillStyle=o.umbrella;g.strokeStyle=ink;g.lineWidth=.18;g.beginPath();g.moveTo(-1.9,-6.4);g.quadraticCurveTo(.3,-9.6,2.5,-6.4);g.quadraticCurveTo(1.7,-6.9,1.1,-6.4);g.quadraticCurveTo(.3,-6.9,-.5,-6.4);g.quadraticCurveTo(-1.2,-6.9,-1.9,-6.4);g.fill();g.stroke();
  }
  g.restore();
  if(v.time<p.until&&p.text)bubble(g,p.text,x,y-s*7.4-jump,v,p.fright>0||chatter.scare.includes(p.text as never));
 }
 private dog(g:Ctx,x:number,y:number,s:number,color:string,face:number,gait:number){
  g.save();g.translate(x,y);g.scale(face*s,s);const w=gait?Math.sin(gait*3)*.3:0;
  g.strokeStyle=color;g.lineCap='round';g.lineWidth=.3;g.beginPath();for(const [q,k] of [[-.7,w],[-.4,-w],[.5,w],[.75,-w]]){g.moveTo(q,-.8);g.lineTo(q+k,0)}g.moveTo(-.9,-1.2);g.lineTo(-1.4,-1.8+w);g.stroke();
  g.fillStyle=color;g.beginPath();g.roundRect(-1,-1.5,2,.85,.4);g.fill();g.beginPath();g.arc(1.1,-1.75,.52,0,7);g.fill();g.fillRect(1.3,-1.75,.6,.35);g.fillStyle='#1b1226';g.fillRect(1.75,-1.8,.2,.2);
  g.restore();
 }
}
function shade(hex:string){const n=parseInt(hex.slice(1),16);return 'rgb('+[n>>16,n>>8&255,n&255].map(c=>Math.round(c*.68)).join(',')+')'}
function bubble(g:Ctx,text:string,x:number,y:number,v:View,loud:boolean){
 g.font=(loud?'900 14px':'700 12px')+' Tekme,Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';
 const rows:string[]=[''];
 for(const word of text.split(' ')){const next=(rows.at(-1)+' '+word).trim();if(rows.at(-1)&&g.measureText(next).width>150)rows.push(word);else rows[rows.length-1]=next}
 const w=Math.max(...rows.map(r=>g.measureText(r).width))+18,h=rows.length*15+9;
 x=Math.max(w/2+4,Math.min(v.width-w/2-4,x));y=Math.max(h+12,y);
 g.fillStyle=loud?'#ffdf57':'#fff8ea';g.strokeStyle='#1b1226';g.lineWidth=2;
 g.beginPath();g.moveTo(x-5,y-7);g.lineTo(x,y);g.lineTo(x+5,y-7);g.closePath();g.stroke();g.beginPath();g.roundRect(x-w/2,y-7-h,w,h,8);g.stroke();g.fill();
 g.beginPath();g.moveTo(x-5,y-8);g.lineTo(x,y-1);g.lineTo(x+5,y-8);g.fill();
 g.fillStyle='#241a30';rows.forEach((r,i)=>g.fillText(r,x,y-7-h+12+i*15));
}
