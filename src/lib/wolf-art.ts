import {FLOOR,type SkillEffect,type World} from './engine';
type C=CanvasRenderingContext2D;
export function wolfArt(c:C,e:SkillEffect,w:World,x:number,y:number){
 const t=e.duration-e.t,p=w.players[e.owner],q=w.players[e.target];
 c.save();
 if(e.kind==='zerup'){
  c.globalAlpha=Math.max(0,1-t*2);
  const a=x+p.facing*155,b=e.hit?y:e.targetX;
  for(let j=0;j<20;j++){
   c.strokeStyle=['#fe257c','#ff78ae','#ffdbed'][j%3];c.lineWidth=2+j%4;
   c.beginPath();c.moveTo(a,FLOOR-p.y-266);
   c.quadraticCurveTo((a+b)/2,FLOOR-300-25*Math.sin(j+t*17),b+32*Math.cos(j),FLOOR-q.y-282+33*Math.sin(j+12*t));c.stroke();
  }
 }else{
  const leap=e.kind==='pushLeap';
  c.globalAlpha=e.t/e.duration;c.translate(leap&&e.hit?y:x,FLOOR);
  for(let i=0;i<48;i++){
   const a=i*2.4;
   c.fillStyle=leap?'#ffe4be':'#ffb8db';c.save();
   c.translate(Math.cos(a)*(leap?95+t*510:142),leap?-Math.abs(Math.sin(a))*520*t+550*t*t:-(i*83+t*362)%380);
   c.rotate(leap?a:0);c.fillRect(0,0,5,12+i%20);c.restore();
  }
 }
 c.restore();
}
export function syrupSpots(c:C,w:World,slot:number,width:number,height:number){
 const e=w.skills.find(s=>s.kind==='zerup'&&s.locked&&s.target===slot);
 if(!e)return;
 c.save();c.globalAlpha=Math.min(.76,e.t*1.6);
 for(let i=0;i<47;i++){
  const x=width*(.5+.48*Math.sin(i*37)),y=height*(.45+.47*Math.cos(i*13)),r=height*(.013+.091*(i%7===0?1:.15));
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#f91c7670');g.addColorStop(.9,'#de105c');g.addColorStop(1,'#ff91c4');
  c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  c.strokeStyle='#e82573ac';c.lineCap='round';c.lineWidth=r*.32;c.beginPath();c.moveTo(x,y+r*.76);c.lineTo(x,y+r*(1+(2-e.t)*1.5));c.stroke();
 }
 c.restore();
}
