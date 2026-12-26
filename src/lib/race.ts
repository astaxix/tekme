import {earn,type Save} from './expedition';
import type {Point,Town} from './town';

// Street races against the clock. Times are in milliseconds: gold, silver, bronze.
export const races=[
 {name:'Altstadt-Runde',stops:['markt','express','schule','kirche','markt'],medals:[25000,30000,40000]},
 {name:'Bahnhofsjagd',stops:['bahnhof','netto','rewe','elisabeth','bahnhof'],medals:[52000,62000,80000]},
 {name:'Weinberg-Sprint',stops:['villa','weinberg','hood','halle'],medals:[64000,77000,98000]},
 {name:'Großer Preis von Sprendlingen',stops:['morchel','igs','halle','villa','markt','morchel'],medals:[94000,112000,140000]}
] as const;
export const medalNames=['Gold','Silber','Bronze'],medalColors=['#ffd257','#dfe6f2','#e09a62'];
const prize=[60,40,30];
/** 0 gold, 1 silver, 2 bronze, 3 none. */
export const medal=(race:number,ms?:number)=>{const i=ms===undefined?-1:races[race].medals.findIndex(m=>ms<=m);return i<0?3:i};
export function finishRace(s:Save,race:number,ms:number):{save:Save;coins:number;best:boolean}{
 const before=s.races?.[race],best=before===undefined||ms<before;
 if(!races[race]||!best)return {save:s,coins:0,best:false};
 // Every medal pays once, also those skipped on the way to a better one.
 let coins=0;for(let i=medal(race,ms);i<medal(race,before);i++)coins+=prize[i];
 return {save:{...earn(s,coins/2,coins),races:{...s.races,[race]:Math.round(ms)}},coins,best};
}
export type Course={race:number;path:Point[];gates:(Point&{a:number})[]};
const GAP=95,REACH=10;
export function course(town:Town,race:number):Course{
 const stops=races[race].stops.map(id=>town.place(id)!.entry),path:Point[]=[stops[0]];
 for(let i=1;i<stops.length;i++)path.push(...town.route(path.at(-1)!,stops[i],true));
 const gates:Course['gates']=[];let run=0;
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],d=Math.hypot(b.x-a.x,b.y-a.y),angle=Math.atan2(b.y-a.y,b.x-a.x);
  let at=GAP-run;
  for(;at<d;at+=GAP)gates.push({x:a.x+(b.x-a.x)*at/d,y:a.y+(b.y-a.y)*at/d,a:angle});
  run=d-(at-GAP);
  if(i===path.length-1){if(run<GAP*.4&&gates.length)gates.pop();gates.push({...b,a:angle})}
 }
 return {race,path,gates};
}
export class Run{
 gate=0;time=0;wait=3.2;trace:number[]=[];
 constructor(public course:Course){}
 get done(){return this.gate>=this.course.gates.length}
 step(dt:number,p:Point):'count'|'go'|'gate'|'finish'|undefined{
  if(this.done)return;
  if(this.wait>0){
   const before=Math.ceil(this.wait);this.wait-=dt;
   return this.wait<=0?'go':Math.ceil(this.wait)<before&&before<=4?'count':undefined;
  }
  this.time+=dt*1000;
  while(this.trace.length/2<=this.time/100)this.trace.push(Math.round(p.x*10),Math.round(p.y*10));
  const g=this.course.gates[this.gate];
  if(Math.hypot(g.x-p.x,g.y-p.y)<REACH)return ++this.gate===this.course.gates.length?'finish':'gate';
 }
}
export type Ghost={ms:number;fighter:number;trace:number[]};
export function ghostAt(g:Ghost,ms:number):Point&{a:number}|undefined{
 const n=g.trace.length/2,i=Math.floor(ms/100),t=ms/100-i;
 if(i+1>=n)return;
 const [ax,ay,bx,by]=g.trace.slice(i*2,i*2+4);
 return {x:(ax+(bx-ax)*t)/10,y:(ay+(by-ay)*t)/10,a:Math.atan2(by-ay,bx-ax)};
}
const key=(race:number)=>'tekme-ghost-v1-'+race;
export function readGhost(race:number):Ghost|undefined{
 try{const g=JSON.parse(localStorage.getItem(key(race))||'null');return g&&Array.isArray(g.trace)&&g.trace.length>3?g:undefined}catch{return undefined}
}
export function writeGhost(race:number,g:Ghost){try{localStorage.setItem(key(race),JSON.stringify(g))}catch{/* The race works without a ghost. */}}
export const clock=(ms:number)=>Math.floor(ms/60000)+':'+(ms%60000/1000).toFixed(2).padStart(5,'0');
