import {FLOOR,type Player} from './engine';
type C=CanvasRenderingContext2D;
export function rapPose(p:Player,base:number){
 const t=p.actionTime,bra=p.character===27;
 if(p.action==='special')return bra?(t<.19?4:t>1.36?0:5+Math.floor(t*7)%2):(t<.77?4:0);
 if(p.action==='special2')return bra?(t<.29?7:t<1?8:t<1.24?9:0):(t<1?5:0);
 if(p.action==='special3')return bra?(t<.36?10:t<.72?11:0):(t<.52?6:t<.92?7:0);
 return base;
}
export function dodgeArt(c:C,p:Player,time:number){
 const d=p.dodge;
 if(!d||p.action!==(d.flip?'jump':'crouch'))return;
 const u=Math.min(1,Math.max(0,(time-d.start)/d.duration));
 const dir=d.dir*p.facing;
 c.save();
 c.strokeStyle='#cbf4ff';c.lineWidth=4;c.globalAlpha=.6*Math.sin(Math.PI*u);
 if(d.flip){
  c.translate(0,-137);c.scale(dir,1);
  for(let n=0;n<3;n++){
   c.beginPath();c.arc(0,0,133+14*n,u*6.28-2.6+n*.3,u*6.28);c.stroke();
  }
 }else{
  for(let j=0;j<9;j++)c.fillRect(-dir*(80+(j*47+u*130)%112),-5-j*7,-dir*(25+j*9),4);
 }
 c.restore();
 if(d.flip){
  c.translate(0,-137);c.rotate(dir*Math.PI*2*u*u*(3-2*u));c.translate(0,137);
 }else{
  c.rotate(-dir*.28*Math.sin(Math.PI*u));c.scale(1,1-.21*Math.sin(Math.PI*u));
 }
}
export function rapArt(c:C,p:Player,q:Player,time:number,mother:(frame:number)=>void){
 const t=p.actionTime,bra=p.character===27,dx=(q.x-p.x)*p.facing;
 c.save();c.translate(p.x,FLOOR-p.y);c.scale(p.facing,1);c.lineCap='round';
 if((p.hasteUntil??0)>time&&p.hp>0){
  c.fillStyle='#78faff';c.font='bold 27px sans-serif';c.textAlign='center';c.save();c.scale(p.facing,1);c.fillText('TEMPO ↑',0,-345);c.restore();
  if(p.action==='walk')for(let j=0;j<11;j++)c.fillRect(-Math.sign(p.vx)*p.facing*(80+(j*31+time*470)%117),-36-j*17,44,3);
 }
 if(p.action==='special'){
  const gold=bra?'#73efff':'#ffc848';
  for(let i=0;i<(bra?8:4);i++){
   const u=(t-.09-i*(bra?.155:.069))/.39;if(u<0||u>1)continue;
   c.save();c.translate(65+u*Math.min(980,Math.max(115,dx-70)),-235);
   c.globalAlpha=1-u;c.strokeStyle=gold;c.lineWidth=bra?8:14;
   c.beginPath();c.ellipse(0,0,23+60*u,55+115*u,0,-1.45,1.45);c.stroke();
   if(bra){c.fillStyle='#fff';c.font='bold 63px sans-serif';c.fillText(i%2?'♫':'♪',-28,Math.sin(i*12.7+u*5)*85);}
   c.restore();
  }
  if(!bra&&t>.08&&t<.68){
   c.save();c.translate(217,-270);c.scale(p.facing,1);c.textAlign="center";c.rotate(-.16);c.font='italic 1000 67px sans-serif';c.strokeStyle='#401521';c.lineWidth=11;
   c.strokeText('FOTZE!',0,0);c.fillStyle='#ffdc63';c.fillText('FOTZE!',0,0);c.restore();
  }
 }
 if(p.action==='special2'&&bra){
  if(t>.18&&t<.88){
   c.fillStyle='#fff';c.fillRect(61,-6,Math.min(83,(.88-t)*182),4);
   for(let i=0;i<14;i++)c.fillRect(62+i*2,-6-((i*3+t*37)%13),2,2);
  }
  if(t>.88){
   c.fillStyle='#72ffbe';c.font='bold 42px sans-serif';c.fillText('+',80,-135-(t-.88)*370);
  }
 }
 if(p.action==='special2'&&!bra&&t>.12){
  const reach=dx>=0&&dx<=1380?dx:1380;
  const x=t<.88?-550+(reach+435)*(t-.12)/.76:reach-115+(t-.88)*2100;
  c.save();c.translate(x,-16*Math.abs(Math.sin(t*23)));c.rotate(.04*Math.sin(t*22));
  mother(t>.78?11:8+Math.floor(t*13)%3);
  c.fillStyle='#ffddacaa';
  for(let i=0;i<6;i++){c.beginPath();c.arc(-74-i*28,-10-(i*11+t*140)%36,16-i*2,0,7);c.fill();}
  c.restore();
 }
 if(p.action==='special3'){
  const u=(t-(bra?.33:.47))/(bra?.29:.38);
  if(u>0&&u<1){
   c.save();c.globalAlpha=Math.sin(u*Math.PI);c.strokeStyle=bra?'#b3faff':'#ffe05c';c.lineWidth=8;
   if(bra){c.beginPath();c.moveTo(33,-172);c.lineTo(239,-217);c.stroke();}
   else for(let j=0;j<17;j++){
    const a=-1.52+u*2.2+j*.065;
    c.beginPath();c.ellipse(252*Math.cos(a),-203+142*Math.sin(a),12,6,a+1.57,0,7);c.lineWidth=4;c.stroke();
   }
   c.restore();
  }
 }
 c.restore();
}
