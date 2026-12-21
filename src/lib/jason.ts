import {FLOOR,type Player} from './engine';

export const vanished=(p:Player)=>p.character===26&&p.action==='special3'&&p.actionTime>=.17&&p.actionTime<.56;
export function jasonPose(p:Player,base:number){
 const t=p.actionTime;
 if(p.action==='special')return t<.1?0:t<.34?4:t<.8?5:0;
 if(p.action==='special2')return t>.08&&t<.84?6:0;
 if(p.action==='special3')return t<.17?3:t<.82?7:t<1.12?8:0;
 return base;
}
type C=CanvasRenderingContext2D;
function bottle(c:C){
 c.fillStyle='#13292a';c.fillRect(-7,-38,14,16);
 const g=c.createLinearGradient(-14,0,14,0);
 ['#065235','#8eff88','#d8ffd9','#41bf49','#087346'].forEach((v,i)=>g.addColorStop(i/4,v));
 c.fillStyle=g;c.strokeStyle='#062d22';c.lineWidth=2;
 c.beginPath();c.roundRect(-14,-26,28,61,9);c.fill();c.stroke();
 c.fillStyle='#e7ffdb';c.fillRect(-14,-8,28,20);c.fillStyle='#138278';c.fillRect(-14,-5,28,12);
 c.fillStyle='white';c.fillRect(-6,-38,12,6);c.fillRect(-9,16,3,13);
}
function burst(c:C,x:number,y:number,u:number){
 c.save();c.translate(x,y);c.globalAlpha=1-u;
 for(let i=0;i<32;i++){
  const a=i*2.4,r=(40+i%7*32)*Math.sqrt(u);
  c.fillStyle=['#aaffd3','#65e8ff','#fff'][i%3];
  c.beginPath();c.ellipse(Math.cos(a)*r,Math.sin(a)*r+140*u*u,5,14-i%9,a+1.57,0,7);c.fill();
 }
 c.restore();
}
export function jasonArt(c:C,p:Player,q:Player,train:HTMLImageElement){
 const t=p.actionTime,dx=(q.x-p.x)*p.facing;
 c.save();c.translate(p.x,FLOOR-p.y);c.scale(p.facing,1);
 c.lineCap='round';
 if(p.action==='special'&&t>=.32&&t<.65){
  const reach=dx>=0&&dx<=1050?dx:1050;
  for(let i=0;i<3;i++){
   const u=(t-.32-i*.034)/(.33-i*.034);
   if(u<0)continue;
   const x=Math.min(145,reach*.6)*(1-u)+reach*u,y=-240+(60+p.y-q.y)*u-(105-i*68)*4*u*(1-u);
   c.save();c.translate(x,y);c.strokeStyle='#90ffdda8';c.lineWidth=6;
   c.beginPath();c.moveTo(-92,0);c.lineTo(0,0);c.stroke();c.rotate(u*9+i);bottle(c);c.restore();
  }
 }
 if(p.action==='special2'){
  if(t>.12&&t<.72)for(let i=0;i<3;i++){
   const u=(t-.12-i*.105)/.39;if(u<0||u>1)continue;
   c.save();c.strokeStyle='#fff9ab';c.lineWidth=9*(1-u);c.globalAlpha=1-u;
   c.beginPath();c.arc(55,-300,40+215*u,-.67,.67);c.stroke();c.restore();
  }
  if(t>.48&&train.naturalWidth){
   const x=(dx>=0&&dx<=1450?dx:1450)+(t-.92)*4200;
   c.save();c.translate(x,0);
   c.fillStyle='#fff8a455';c.beginPath();c.moveTo(-29,-60);c.lineTo(260,-5);c.lineTo(260,-110);c.fill();
   c.drawImage(train,-920,-240,920,240);
   for(let i=0;i<18;i++){
    c.fillStyle=i%2?'#ffcd57':'#fff';c.fillRect(-80-i*45, -5-((i*37+t*350)%28),20+i%4*10,3);
   }
   c.restore();
  }
 }
 if(p.action==='special3'){
  for(const start of [.07,.53]){
   const u=(t-start)/.33;if(u<0||u>1)continue;
   c.save();c.globalAlpha=1-u;c.strokeStyle='#6bffdf';c.lineWidth=7;
   for(let i=0;i<4;i++){c.beginPath();c.ellipse(0,-(u*280+i*32),55+90*u,14,0,0,7);c.stroke();}
   c.restore();
  }
  if(t>.71&&t<.95){
   c.strokeStyle='#deff9c';c.lineWidth=16*(.96-t)/.25;c.beginPath();c.arc(0,-229,149,-1.7,-1.7+Math.min(1,(t-.71)/.14)*1.94);c.stroke();
  }
 }
 c.restore();
}
export function jasonImpact(c:C,x:number,y:number,u:number){burst(c,x,y,u)}
