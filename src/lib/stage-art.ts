import {FLOOR,type SkillEffect,type Player} from './engine';
type C=CanvasRenderingContext2D;
export function noseFlight(c:C,p:Player,q:Player){
 const t=Math.max(0,(p.actionTime-.17)/.53);
 if(!t)return;
 const d=Math.min(920,Math.abs(q.x-p.x));
 c.save();c.translate(p.x+p.facing*(172+(d-172)*t),FLOOR-250-116*Math.sin(t*Math.PI)-q.y*t);
 c.rotate(t*10*p.facing);
 c.fillStyle='#ffae82';c.strokeStyle='#5b2832';c.lineWidth=3;
 c.beginPath();c.moveTo(0,-29);c.lineTo(-23,9);c.bezierCurveTo(-27,22,32,28,21,5);c.closePath();c.fill();c.stroke();
 c.fillStyle='#78382e';
 for(const x of [-10,10]){c.beginPath();c.ellipse(x,11,6,3,0,0,7);c.fill();}
 c.restore();
}
export function stageArt(c:C,e:SkillEffect,x:number,y:number){
 const t=1-e.t/e.duration,moon=e.kind==='moonwalk',nose=e.kind==='nose';
 c.save();c.globalAlpha=Math.min(1,e.t*4);c.shadowBlur=10;c.shadowColor=moon?'#87cfff':'#c782ff';
 if(moon){
  const light=c.createLinearGradient(x,0,x,FLOOR);
  light.addColorStop(0,'#846aff00');light.addColorStop(1,'#abdcff66');
  c.fillStyle=light;c.beginPath();c.moveTo(e.sourceX,0);c.lineTo(x-135,FLOOR);c.lineTo(x+135,FLOOR);c.fill();
 }
 for(let i=0;i<16;i++){
  const u=(i/16+t)%1;
  c.save();
  if(nose)c.translate(e.targetX+120*t*Math.cos(i*2.4),FLOOR-250+120*t*Math.sin(i*2.4));
  else if(moon)c.translate(x+(e.sourceX-x)*u,FLOOR-8-35*Math.sin(i+t*7));
  else c.translate(x+((e.hit?y:e.targetX)-x)*u,FLOOR-225+58*Math.sin(i+u*5));
  c.fillStyle=i%2?'#ffffff':'#dbc6ff';
  if(moon||nose){c.rotate(t*5);c.fillRect(-2,-10,4,20);c.fillRect(-8,-2,16,4);}
  else {c.rotate(.3);c.beginPath();c.ellipse(-5,0,8,5,0,0,7);c.fill();c.fillRect(0,-26,3,26);c.fillRect(0,-26,11,5);}
  c.restore();
 }
 c.restore();
}
