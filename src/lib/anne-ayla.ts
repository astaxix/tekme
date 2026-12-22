import {attackFor,FLOOR,type Player} from './engine';

type Context=CanvasRenderingContext2D;
export function characterSheet(id:29|30){
 const anne=id===29;
 const rows=anne?[0,395,778,1254]:[0,395,796,1254];
 const feet=anne?[370,370,370,755,770,772,1225,1220,1095]:[380,380,384,780,786,784,1232,1232,1125];
 const centers=anne?[220,615,1008,219,610,1030,210,620,1030]:[210,612,1006,219,615,1030,210,620,1030];
 const frames=feet.map((bottom,index)=>{
  const x=index%3*418,y=rows[Math.floor(index/3)];
  return {x,y,w:418,h:rows[Math.floor(index/3)+1]-y,anchor:centers[index]-x,baseline:bottom-y};
 });
 return {src:'/animation/crew'+id+'.webp',width:1254,height:1254,cols:3,rows:3,frames,heightRef:anne?365:370};
}

export function characterPose(p:Player,base:number){
 switch(p.action){
  case 'block':case 'crouch':case 'kneel':return 3;
  case 'special':return p.actionTime<.14?0:4;
  case 'special2':return 5;
  case 'special3':return 6;
  case 'walk':return Math.floor(p.actionTime*9)%2?7:0;
  case 'jump':return 8;
  default:return base;
 }
}

function star(c:Context){
 c.beginPath();
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,r=i%2?24:43;
  c.lineTo(Math.sin(a)*r,-Math.cos(a)*r);
 }
 c.closePath();
 c.fillStyle='#ffedbe';c.fill();
 c.lineWidth=7;c.strokeStyle='#e99c21';c.stroke();
 c.setLineDash([3,5]);c.lineWidth=1.5;c.strokeStyle='#835329';c.stroke();
}

export function characterArt(c:Context,p:Player,q:Player,time:number,laura:(index:number)=>void){
 const t=p.actionTime,dir=p.facing,y=FLOOR-p.y;
 const anne=p.character===29;
 c.save();
 if(p.action==='special3'&&anne){
  const x=p.glassX??q.x;
  c.translate(x,FLOOR-q.y);
  c.fillStyle='#99e7ff40';c.strokeStyle='#ddfbff';c.lineWidth=3;
  c.beginPath();c.ellipse(0,0,130,16,0,0,Math.PI*2);c.fill();c.stroke();
  for(let i=0;i<35;i++){
   const u=(t-.23-(i%7)*.053)/.72;
   if(u<0||u>1)continue;
   c.save();c.translate((i*97)%252-126,-760+760*u*u);c.rotate(i+u*4);
   c.fillStyle=i%2?'#cdf8ffdc':'#7ebcedcc';c.lineWidth=1.6;
   c.beginPath();c.moveTo(-7,-16);c.lineTo(9,-9);c.lineTo(1,24);c.closePath();c.fill();c.stroke();c.restore();
  }
 }else if(p.action==='special2'&&anne){
  c.translate(p.x+dir*11,y-258);
  for(let i=0;i<2;i++){
   const u=(t*2+i*.5)%1;
   c.fillStyle='#92dcff';c.globalAlpha=1-u;
   c.beginPath();c.ellipse(dir*6*u,u*u*70,3,6,0,0,7);c.fill();
  }
 }else if(p.action==='special'||(!anne&&p.action==='special2')){
  const progress=t/attackFor(p).active;
  const reach=Math.min(850,Math.max(0,(q.x-p.x)*dir));
  c.translate(p.x,y-(anne?245:193));c.scale(dir,1);
  if(anne&&progress>=.22&&progress<1){
   const u=(progress-.22)/.78;
   c.translate(138+(reach-138)*u,-68*Math.sin(u*Math.PI)+(p.y-q.y)*u);
   c.rotate(u*9);star(c);
  }else if(!anne){
   const song=p.action==='special';
   c.globalAlpha=Math.min(1,t*7,Math.max(0,(1.6-progress)*2));
   c.strokeStyle=song?'#bceaff':'#bdf582';c.lineWidth=4;
   c.fillStyle='white';c.font='italic 900 34px Tekme, sans-serif';
   for(let i=0;i<5;i++){
    const u=(progress+i*.2)%1,x=66+reach*u;
    c.beginPath();c.arc(x,0,25+u*72,-.72,.72);c.stroke();
    if(song)c.fillText(i%2?'♪':'♫',x,Math.sin(t*7+i)*50);
   }
   if(!song){c.translate(76,-63);c.scale(dir,1);c.textAlign='center';c.strokeText('DIGGA!',0,0);c.fillText('DIGGA!',0,0);}
  }
 }
 c.restore();
 if(!anne&&p.helperUntil&&p.helperUntil>time&&p.hp>0){
  const left=p.helperUntil-time,age=4-left,side=q.x>=p.x?1:-1;
  const u=Math.min(1,age/.52);
  const phase=age%1;
  c.save();
  c.translate(p.x+(q.x-side*145-p.x)*u,FLOOR-p.y);
  c.scale(side,1);c.globalAlpha=Math.min(1,left*4,age*6);
  laura(u<1?6+Math.floor(age*12)%6:phase<.49?0:phase<.62?14:phase<.78?15:16);
  c.restore();
 }
}
