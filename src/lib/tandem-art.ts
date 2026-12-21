import {FLOOR,type SkillEffect,type World} from './engine';

export function tandemArt(c:CanvasRenderingContext2D,e:SkillEffect,w:World,x:number,target:number){
 const p=w.players[e.owner],q=w.players[e.target],u=1-e.t/e.duration,t=e.duration-e.t;
 const y=FLOOR-p.y,tx=e.hit?target:e.targetX,ty=FLOOR-q.y-284;
 const dir=tx>x?1:-1;
 c.save();
 c.globalAlpha=Math.min(1,u*12,(1-u)*7);
 if(e.kind==='tandem'||e.kind==='meditate'){
  const dance=e.kind==='tandem',r=dance?325:145;
  c.translate(x,y);
  const beam=c.createLinearGradient(0,-390,0,0);
  beam.addColorStop(0,'#52eace00');beam.addColorStop(1,dance?'#a56aff44':'#43ffe45e');
  c.fillStyle=beam;c.fillRect(-r,-390,r*2,390);
  c.lineWidth=5;c.shadowBlur=10;c.shadowColor='#69fff8';
  for(let i=0;i<24;i++){
   const a=t*3+i*Math.PI/12;
   c.strokeStyle=dance?'hsl('+i*15+' 95% 70%)':'#afffef';
   c.beginPath();c.ellipse(0,-6,r,47,0,a,a+.23);c.stroke();
   if(i%2===0){
    c.fillStyle=c.strokeStyle;c.font='bold 34px serif';
    c.fillText(dance?(i%4?'♪':'♫'):'✦',Math.cos(a)*r*.89,-36-((t*155+i*43)%325));
   }
  }
 }else if(e.kind==='chorus'){
  c.translate(x+dir*60,y-251);c.scale(dir,1);
  c.lineWidth=4;c.shadowColor='#ffad25';c.shadowBlur=8;
  for(let i=0;i<5;i++){
   const a=(u+i/5)%1;
   c.strokeStyle=['#fff8cb','#ffa433','#ef6fbc','#88ffe9','#fff'][i];
   c.beginPath();c.ellipse(a*Math.abs(tx-x),40,22+a*34,38+a*110,0,-1.55,1.55);c.stroke();
  }
 }else if(e.kind==='egg'){
  const k=Math.min(1,u*5);
  c.translate(x+(tx-x)*k,y-232+(ty-y+232)*k-38*Math.sin(k*Math.PI));
  c.rotate(dir*(k-1)*3);
  c.fillStyle='#fffae5';c.strokeStyle='#b87336';c.lineWidth=3;
  c.beginPath();
  for(let i=0;i<100;i++){
   const a=i*Math.PI/50,r=49+6*Math.sin(a*5)+3*Math.cos(a*7);
   c.lineTo(Math.cos(a)*r,Math.sin(a)*r*.83);
  }
  c.closePath();c.fill();c.stroke();
  c.fillStyle='#ffad00';c.beginPath();c.arc(0,0,23,0,7);c.fill();c.stroke();
  c.fillStyle='#fff4ae';c.beginPath();c.arc(-7,-8,6,0,7);c.fill();
  if(k===1&&e.hit)for(let i=-1;i<=1;i++){
   c.fillStyle=i?'#fff5ce':'#ffb217';c.beginPath();c.roundRect(i*19,15,7,u*(i?58:91),4);c.fill();
  }
 }else if(e.kind==='inherit'&&e.hit){
  for(let i=0;i<11;i++){
   const a=Math.max(0,Math.min(1,u*1.65-i*.059));
   c.save();c.translate(tx+(x-tx)*a,ty+80-122*Math.sin(a*Math.PI)+33*Math.sin(i+a*9));
   c.rotate(Math.sin(i+a*6)*.8);c.fillStyle='#b9e791';c.fillRect(-28,-15,56,30);
   c.lineWidth=2;c.strokeStyle='#285b43';c.strokeRect(-26,-13,52,26);
   c.fillStyle='#285b43';c.font='bold 22px serif';c.fillText('€',-6,8);c.restore();
  }
 }else if(e.kind==='hair'&&e.hit){
  c.translate(tx,ty-28);
  for(let i=0;i<33;i++){
   const a=Math.max(0,(u-i*.009)*1.32);
   c.save();c.translate(Math.sin(i*12)*(42+114*a),a*(a*390-105));
   c.rotate(a*7+i);c.strokeStyle=['#321c17','#703b22','#ab7243'][i%3];c.lineWidth=4;
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(13,-6,9,24,32,12);c.stroke();c.restore();
  }
 }
 c.restore();
}
