import {positionGrip} from './bottle-art';
import {FLOOR,type Player,type SkillEffect,type World} from './engine';
type C=CanvasRenderingContext2D;
type Draw=(id:number,index:number,h:number)=>void;
export function gear(c:C,p:Player){
 if(p.action==='ko'||p.action==='knockdown')return;
 c.save();
 if(p.input.halo){
  c.shadowBlur=15;c.shadowColor='#ffbf23';c.strokeStyle='#ffe071';c.lineWidth=7;
  c.beginPath();c.ellipse(0,-348+6*Math.sin(p.actionTime*4),50,11,-.1,0,Math.PI*2);c.stroke();
  c.strokeStyle='#fffbd6';c.lineWidth=3;c.stroke();
 }
 if(p.input.sword&&!p.action.startsWith('special')){
  positionGrip(c,p);
  c.fillStyle='#242438';c.fillRect(-8,-11,16,42);c.fillStyle='#ceb9a6';c.fillRect(-11,-15,22,10);
  c.shadowBlur=15;c.shadowColor='#26dfff';c.lineCap='round';c.strokeStyle='#28deff';c.lineWidth=13;
  c.beginPath();c.moveTo(0,-18);c.lineTo(0,-155);c.stroke();c.lineWidth=6;c.strokeStyle='white';c.stroke();
 }
 c.restore();
}
export function approach(c:C,p:Player,q:Player,draw:Draw){
 const car=p.character===22&&p.action==='special',can=p.character===22&&p.action==='special2',head=p.character===24&&p.action==='special';
 if(!(car||can||head)||p.hit)return;
 const t=Math.max(0,(p.actionTime-.13)/(can?.55:.52));
 if(!t)return;
 const dir=p.facing,x=p.x+dir*152;
 c.save();
 if(car){
  c.translate(q.x-dir*(165+1550*(1-t)),FLOOR);c.scale(dir,1);draw(22,8,425);
 }else{
  c.translate(x+(q.x-x)*t,FLOOR-226-112*Math.sin(Math.PI*t)-p.y*(1-t)-q.y*t);c.rotate(dir*t*10);
  if(head)draw(24,8,129);
  else{
   c.fillStyle='#dae5ec';c.fillRect(-16,-32,32,64);c.fillStyle='#1f1948';c.fillRect(-16,-28,32,56);
   c.fillStyle='#ff539d';c.fillRect(-16,-22,32,10);c.fillStyle='#a8fbff';c.font='bold 22px sans-serif';c.fillText('G',-9,11);
  }
 }
 c.restore();
}
export function extras(c:C,e:SkillEffect,w:World,draw:Draw){
 const p=w.players[e.owner],q=w.players[e.target],k=e.kind,age=e.duration-e.t;
 if(!['heal','power','ammo'].includes(k)&&p.character<22)return false;
 c.save();c.globalAlpha=Math.min(1,e.t*5);
 const d=e.targetX>=e.sourceX?1:-1;
 if(k==='lambo'){
  c.translate(e.targetX+d*(age*2480-165),FLOOR);c.scale(d,1);draw(22,8,425);
 }else if(k==='ammo'&&age<.43){
  c.translate(e.sourceX,FLOOR-p.y-160);c.scale(d,1);
  const u=age/.43;
  c.save();
  c.translate(-14*Math.sin(Math.PI*Math.min(1,u*4)),0);
  const metal=c.createLinearGradient(0,-24,0,24);
  metal.addColorStop(0,'#262238');metal.addColorStop(.24,'#c7ce86');
  metal.addColorStop(.4,'#858957');metal.addColorStop(1,'#302b3e');
  c.fillStyle=metal;c.fillRect(-42,-21,150,42);
  c.fillStyle='#23212e';c.fillRect(15,-38,43,17);c.fillRect(23,21,17,31);
  c.fillStyle='#fe8a63';c.fillRect(44,-35,12,9);
  for(const x of [-45,-27,80,98]){
   c.fillStyle='#242438';c.fillRect(x,-25,11,50);
   c.fillStyle='#969aae';c.fillRect(x,-19,11,6);
  }
  c.restore();
  const dx=(q.x-e.sourceX)*d-95,dy=p.y-q.y;
  c.translate(95+dx*u,dy*u-35*Math.sin(Math.PI*u));
  c.rotate(Math.atan2(dy-35*Math.PI*Math.cos(Math.PI*u),Math.max(1,dx)));
  const trail=c.createLinearGradient(-115,0,-12,0);
  trail.addColorStop(0,'#f74a1800');trail.addColorStop(.7,'#ff8537');trail.addColorStop(1,'#fff6b8');
  c.fillStyle=trail;c.beginPath();c.moveTo(-16,-9);c.lineTo(-98-15*Math.sin(age*90),0);c.lineTo(-16,9);c.fill();
  c.fillStyle='#484254';c.fillRect(-25,-13,44,26);
  c.fillStyle='#d3dbcc';c.fillRect(-22,-9,41,14);
  c.fillStyle='#fff';c.fillRect(-20,-8,37,3);
  c.fillStyle='#ed493b';c.beginPath();c.moveTo(15,-13);c.lineTo(39,0);c.lineTo(15,13);c.fill();
  for(const side of [-1,1]){
   c.beginPath();c.moveTo(-25,side*7);c.lineTo(-32,side*21);c.lineTo(-4,side*9);c.fill();
  }
 }else if(k==='vape'){
  c.translate(e.sourceX+d*74,FLOOR-p.y-244);c.scale(d,1);
  const length=415*Math.min(1,age*4);
  const mist=c.createLinearGradient(0,0,Math.max(1,length),0);
  mist.addColorStop(0,'#eefffcad');mist.addColorStop(.55,'#8efadb69');mist.addColorStop(1,'#71fbc100');
  c.lineCap='round';c.strokeStyle=mist;
  for(let i=0;i<9;i++){
   c.lineWidth=4+i*2;c.beginPath();c.moveTo(0,0);
   for(let j=1;j<=24;j++){
    const u=j/24;
    const wave=Math.sin(u*11-age*10+i*.58)*34;
    c.lineTo(length*u,(wave+(i-4)*15)*u-age*38*u);
   }
   c.stroke();
  }
 }else if(k==='whirl'||k==='embrace'){
  c.translate(k==='whirl'?p.x:q.x,FLOOR-165);
  if(k==='whirl'||e.locked)for(let i=0;i<4;i++){
   const radius=k==='whirl'?205-i*14:90;
   const angle=age*21+i;
   const accent=k==='whirl'?'#ff839b':'#acf76f';
   c.save();
   c.translate(0,i*38-50);c.rotate(.12*Math.sin(angle*.4));
   for(let j=0;j<12;j++){
    c.strokeStyle=j>9?'#fff5dc':accent;
    c.globalAlpha=Math.min(1,e.t*6)*(j+1)/13;
    c.lineWidth=1+6*Math.sin(Math.PI*j/12);
    c.beginPath();c.ellipse(0,0,radius,30,0,angle+j*.31,angle+(j+1)*.31+.02);c.stroke();
   }
   c.restore();
  }
 }else{
  const self=['heal','power','absorb','mutate'].includes(k);
  c.translate(self?p.x:e.targetX,FLOOR-(self?p.y:q.y)-159);
  const progress=age/e.duration;
  const color=k==='heal'?'#68ff93':k==='power'?'#54ddff':k==='ammo'?'#ff8b38':k==='mutate'?'#ff73b6':'#ffdd82';
  c.globalAlpha*=1-progress;
  c.lineCap='round';
  if(self){
   for(let i=0;i<16;i++){
    const u=(progress+i*.37)%1,angle=i*2.4+age*4;
    const radius=k==='absorb'?150*(1-u):85+18*Math.sin(angle);
    c.save();
    c.translate(radius*Math.cos(angle),146-u*302+Math.sin(angle)*22);
    c.globalAlpha*=Math.sin(u*Math.PI);
    c.scale(.6+u,.6+u);
    c.fillStyle=i%3?color:'#fffde7';
    if(k==='heal'){
     c.fillRect(-8,-2,16,4);c.fillRect(-2,-8,4,16);
    }else{
     c.beginPath();c.moveTo(0,-14);c.lineTo(5,0);c.lineTo(0,10);c.lineTo(-5,0);c.fill();
    }
    c.restore();
   }
  }else if(e.hit||k==='ammo'){
   const u=k==='ammo'?Math.min(1,(age-.43)/.28):progress;
   c.globalAlpha=(1-u)**2;
   const glow=c.createRadialGradient(0,0,0,0,0,95+u*100);
   glow.addColorStop(0,'#fffada');glow.addColorStop(.4,color);glow.addColorStop(1,color+'00');
   c.fillStyle=glow;c.fillRect(-200,-200,400,400);
   for(let i=0;i<18;i++){
    const r=(35+u*150)*(1+.22*Math.sin(i*31));
    c.rotate(2.4);c.fillStyle=i%2?color:'#fff7db';
    c.beginPath();c.moveTo(r,-5);c.lineTo(r+48*(1-u),0);c.lineTo(r,5);c.fill();
   }
  }
 }
 c.restore();return true;
}
