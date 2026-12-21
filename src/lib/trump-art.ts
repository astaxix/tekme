import {FLOOR,type SkillEffect,type World,type Player} from './engine';
type C=CanvasRenderingContext2D;
type Sprite=(index:number,size:number)=>void;
export function jetFlight(c:C,p:Player,q:Player,draw:()=>void){
 const t=Math.min(1,p.actionTime/.83);
 c.save();c.translate(q.x-p.facing*1190*(1-t),FLOOR-q.y-130-480*(1-t*t));c.scale(p.facing,1);c.rotate(.57*t);
 const trail=c.createLinearGradient(-480,0,-140,0);
 trail.addColorStop(0,'#ffb35a00');trail.addColorStop(1,'#fff7dd');
 c.fillStyle=trail;c.beginPath();c.moveTo(-480,-84);c.lineTo(-140,-105);c.lineTo(-140,-65);c.fill();draw();c.restore();
}
export function trumpArt(c:C,e:SkillEffect,w:World,x:number,y:number,draw:Sprite){
 const t=1-e.t/e.duration;
 c.save();c.globalAlpha=Math.min(1,e.t*6);
 if(e.kind==='jet'){
  c.translate(e.hit?y:e.targetX,FLOOR- w.players[e.target].y);draw(15,240+205*Math.sqrt(t));
 }else if(e.kind==='commandBow'){
  c.translate(x,FLOOR-338-18*Math.sin(t*Math.PI));c.shadowColor='#ffd141';c.shadowBlur=15;draw(14,120);
 }else for(let i=0;i<6;i++){
  const u=Math.min(1,Math.max(0,t*3-i*.14)),a=i*Math.PI/3+5*t;
  c.save();c.translate(x+((e.hit?y:e.targetX)-x+93*Math.cos(a))*u,FLOOR-180+u*65*Math.sin(a)-90*Math.sin(u*Math.PI));c.rotate(.32*Math.sin(a));draw(13,86);c.restore();
 }
 c.restore();
}
export function saviorArt(c:C,e:SkillEffect,w:World,x:number,y:number,draw:Sprite){
 const age=e.duration-e.t;
 c.save();c.globalAlpha=Math.min(1,e.t*4);
 if(e.kind==='disciples'){
  for(let i=0;i<3;i++){
   const t=age-i;
   if(t<0||t>1)continue;
   const dir=y>=x?1:-1;
   c.save();c.globalAlpha*=Math.min(1,t*9,(1-t)*5);
   c.translate(y+dir*(t-.65)*760,FLOOR-14*Math.abs(Math.sin(t*15)));
   c.scale(dir,1);c.rotate(.07*Math.sin(t*20));draw(12+i,225);c.restore();
  }
 }else if(e.kind==='scripture'&&!e.locked){c.restore();return;}
 else{
  const wine=e.kind==='wine';
  c.translate(wine?x:y,FLOOR-w.players[wine?e.owner:e.target].y);
  c.fillStyle=wine?'#fff5b4':'#afff73';
  for(let i=0;i<42;i++){
   const a=i*2.4+age*4;
   c.save();c.translate(Math.sin(a)*112,-(i*57+age*125)%340);c.rotate(a);
   c.fillRect(-2,-7,4,14);c.fillRect(-6,-1,12,2);c.restore();
  }
 }
 c.restore();
}
