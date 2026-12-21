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
  const swing=p.action==='punch'?Math.sin(Math.min(1,p.actionTime/.32)*Math.PI):0;
  c.translate(74+swing*58,p.action==='crouch'?-128:-182);c.rotate(.35+swing*1.48);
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
  c.fillStyle='#262231';c.fillRect(-48,-24,160,50);c.fillStyle='#74794b';c.fillRect(-34,-20,120,40);
  c.fillStyle='#b8c982';c.fillRect(-34,-15,120,6);c.fillStyle='#22212c';c.fillRect(10,-43,44,21);c.fillRect(24,17,17,35);
  const u=age/.43;c.translate((q.x-e.sourceX)*d*u+95*(1-u),(p.y-q.y)*u);
  c.fillStyle='#ff913a';c.fillRect(-70,-5,57,10);c.fillStyle='#bcc4b9';c.fillRect(-25,-11,42,22);
  c.fillStyle='#eb4436';c.beginPath();c.moveTo(15,-12);c.lineTo(36,0);c.lineTo(15,12);c.fill();
 }else if(k==='vape'){
  for(let i=0;i<32;i++){
   const u=(i+1)/32;
   c.fillStyle='rgba(162,248,211,.26)';c.beginPath();
   c.arc(e.sourceX+d*(74+415*u*Math.min(1,age*4)),FLOOR-p.y-244+Math.sin(i+age*7)*55*u,15+41*u,0,7);c.fill();
  }
 }else if(k==='whirl'||k==='embrace'){
  c.translate(k==='whirl'?p.x:q.x,FLOOR-165);
  if(k==='whirl'||e.locked)for(let i=0;i<4;i++){
   c.strokeStyle=k==='whirl'?'#ffbfac':'#a3eb5e';c.lineWidth=5;c.beginPath();c.ellipse(0,i*35-44,k==='whirl'?205:90,26,.1,age*21+i,age*21+i+4);c.stroke();
  }
 }else{
  const self=['heal','power','absorb','mutate'].includes(k);
  c.translate(self?p.x:e.targetX,FLOOR-(self?p.y:q.y)-159);
  c.fillStyle=k==='heal'?'#68ff93':k==='power'?'#54ddff':k==='ammo'?'#ff8b38':'#ffdd82';
  c.shadowColor=c.fillStyle;c.shadowBlur=9;
  for(let i=0;i<26;i++){
   const a=i*2.4,r=self?105:25+(age-(k==='ammo'?.43:0))*510;
   c.save();c.translate(r*Math.cos(a),r*Math.sin(a)-age*92);
   if(!self)c.rotate(a);c.fillRect(-10,-3,20,6);if(self)c.fillRect(-3,-10,6,20);c.restore();
  }
 }
 c.restore();return true;
}
