import {art} from './premium';
// Negative progress is anticipation. Zero is the simulation's impact tick.
export function crewEffect(c:CanvasRenderingContext2D,k:string,t:number,x:number,y:number,target:number,d:number,locked:boolean){
 const u=Math.min(1,1+t),distance=(target-x)*d;
 c.save();c.translate(x,y);c.scale(d,1);c.globalAlpha=Math.min(1,(1-t)*6,u*8);
 if(k==='joke'){
  if(locked){c.globalAlpha*=.78;art(c,45,distance,-250,195,205);}
  if(t<.5){
   art(c,44,74,-194-u*52,72);
   c.scale(d,1);c.font='bold 20px sans-serif';c.textAlign='center';c.fillStyle='#fff4cc';c.shadowColor='#160d19';c.shadowBlur=6;
   const center=Math.max(200-x,Math.min(1080-x,0));
   c.fillText('Was macht ein Keks unter einem Baum?',center,-357);
   if(t>=0)c.fillText('Krümel!',center,-331);
  }
 }else if(k==='fury'){
  for(let i=0;i<5;i++){
   const a=(t+.12-i*.105)*3;if(a<0||a>1)continue;
   c.save();c.globalAlpha*=Math.sin(a*Math.PI);c.translate(65+155*Math.sin(a*Math.PI),-235+i*24);c.rotate((i%2?1:-1)*(.6-a));
   art(c,47,0,0,127);c.restore();
  }
 }else if(k==='jesus'||k==='chair'){
  const holy=k==='jesus',size=holy?290:221;
  const px=t<0?-180+(distance+180)*u:distance+t*545;
  c.translate(px,-size/2);
  if(holy){c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=.56;c.rotate(t*2);art(c,46,0,0,430);c.restore();}
  art(c,(holy?12:24)+(Math.floor((t+1)* (t<0?4:12))%4),0,0,size);
 }else if(k==='eat'||k==='drink'){
  const lift=u*Math.min(1,(1-t)*3);
  c.translate(88-27*lift,-187-92*lift-22*Math.sin(Math.max(t,0)*Math.PI)+6*Math.sin(t*21));
  if(k==='drink'){c.rotate(lift*1.94);art(c,35,0,31,96);}
  else {c.rotate(-.43*lift);art(c,36+Math.max(0,Math.floor(t*4)),0,0,87);}
 }else if(k==='doner'){
  c.globalAlpha*=Math.max(0,1-t*4);
  c.translate(75+(distance-75)*u,-200-105*Math.sin(Math.PI*u)+Math.max(t,0)*320);
  c.rotate((t+1)*9);art(c,36,0,0,91);
 }
 c.restore();
}
