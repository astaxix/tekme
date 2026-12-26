import type {Point} from './town';
import type {TownLife,View} from './town-life';

type Ctx=CanvasRenderingContext2D;
export type Rider=Point&{a:number;drift?:number;boost?:number;speed?:number};
type Sprite={img:HTMLImageElement;ox:number;sw:number;sh:number};
// Scooter and rider. The body turns freely, the fighter leans into the corner.
export function paintRide(g:Ctx,v:View,life:TownLife,r:Rider,color:string,rider:Sprite|undefined,tall:number,alpha=1){
 const s=v.scale*1.2,cos=Math.cos(r.a),sin=Math.sin(r.a),at=(along:number,side=0)=>({x:r.x+(cos*along-sin*side)*1.2,y:r.y+(sin*along+cos*side)*1.2});
 const slab=(along:number,l:number,w:number,low:number,high:number,a:string,b:string)=>life.slab(g,v,at(along),r.a,l,w,low,high,a,b,s);
 g.save();g.globalAlpha=alpha;
 g.fillStyle='#120a1c60';g.translate(v.x(r.x)+s*.3,v.y(r.y)+s*.3);g.rotate(r.a);g.beginPath();g.ellipse(0,0,2.5*s,.9*s,0,0,7);g.fill();g.setTransform(life.base,0,0,life.base,0,0);
 if(v.dark>.2&&alpha===1){
  const p=at(2),x=v.x(p.x),y=v.y(p.y)-s;g.save();g.translate(x,y);g.rotate(r.a);
  const l=g.createRadialGradient(0,0,0,0,0,17*s);l.addColorStop(0,'rgba(255,242,196,'+.62*v.dark+')');l.addColorStop(1,'rgba(255,236,180,0)');
  g.fillStyle=l;g.beginPath();g.moveTo(0,-.4*s);g.lineTo(17*s,-5.5*s);g.lineTo(17*s,5.5*s);g.lineTo(0,.4*s);g.fill();g.restore();
 }
 if((r.boost??0)>0){
  const p=at(-2.3),x=v.x(p.x),y=v.y(p.y)-.8*s;g.save();g.translate(x,y);g.rotate(r.a+Math.PI);g.globalCompositeOperation='lighter';
  const n=s*(4+Math.sin(v.time*50)*1.2);for(const [k,c] of [[1,'#ff7a2caa'],[.6,'#ffd257cc'],[.3,'#ffffff']] as const){g.fillStyle=c;g.beginPath();g.moveTo(0,-.7*s*k-.1*s);g.quadraticCurveTo(n*k*.6,0,n*k,0);g.quadraticCurveTo(n*k*.6,0,0,.7*s*k+.1*s);g.fill()}
  g.restore();
 }
 const front=()=>{
  slab(1.75,1.3,.42,0,1,'#17131d','#2a2532');slab(1.45,.55,1,.7,2.1,color,color);slab(1.2,.26,2,2.1,2.4,'#2a2532','#5a5366');
  const p=at(1.85);g.setTransform(life.base,0,0,life.base,0,0);g.fillStyle='#fff3c4';g.beginPath();g.arc(v.x(p.x),v.y(p.y)-1.7*s,.32*s,0,7);g.fill();
 };
 const back=()=>{
  slab(-1.5,1.3,.42,0,1,'#17131d','#2a2532');slab(.3,1.7,.85,.45,.75,'#3a3342','#5a5366');slab(-1.15,2.1,1,.7,1.55,color,color);slab(-1,1.8,.8,1.55,1.8,'#17131d','#2d2735');
  const p=at(-2.25);g.setTransform(life.base,0,0,life.base,0,0);g.fillStyle='#ff4536';g.fillRect(v.x(p.x)-.26*s,v.y(p.y)-1.35*s,.52*s,.34*s);
 };
 const body=()=>{
  g.setTransform(life.base,0,0,life.base,0,0);if(!rider)return;
  const p=at(-.75),h=tall*v.scale*.94,w=h*rider.sw/rider.sh,cut=.66,lean=Math.max(-.3,Math.min(.3,cos*.1+(r.drift??0)*.22*Math.sign(cos||1)));
  g.save();g.translate(v.x(p.x),v.y(p.y)-1.05*s);g.rotate(lean);g.scale(cos<0?-1:1,1);g.drawImage(rider.img,rider.ox,0,rider.sw,rider.sh*cut,-w/2,-h*cut,w,h*cut);g.restore();
 };
 // What lies further south covers the rest.
 if(sin>0){back();body();front()}else{front();body();back()}
 g.restore();
}
