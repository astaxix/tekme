import {FLOOR,type Player} from './engine';

export function shopperPose(p:Player,base:number){
 const t=p.actionTime;
 switch(p.action){
  case 'special':return t<.1?0:t<.24?3:t<.58?4:12;
  case 'special2':return t<.32?5:t<.79?13:0;
  case 'special3':return t<.38?14:6;
  case 'walk':return [10,0,11,0][Math.floor(t*9)%4];
  case 'jump':return 9;
  case 'block':return 8;
  default:return base;
 }
}

export function shopperArt(c:CanvasRenderingContext2D,p:Player,q:Player,bag:(height:number)=>void){
 const t=p.actionTime,d=p.facing,k=p.action;
 if(!k.startsWith('special'))return;
 c.save();
 c.translate(p.x,FLOOR-p.y);
 if(k==='special2'&&t>=.32&&t<.68){
  const u=(t-.32)/.36,dx=d*(q.x-p.x);
  const target=dx>=0&&dx<=760&&Math.abs(q.y-p.y)<145;
  c.translate(d*(115*(1-u)+(target?dx:760)*u),-211+u*(52+(target?p.y-q.y:0))-93*Math.sin(u*Math.PI));
  c.rotate(d*(u*5.7-.85));c.translate(0,57);bag(150);
 }else if(k==='special'){
  if(t<.24){
   c.translate(d*131,-13);c.rotate(-.08);c.fillStyle='#bbe395';c.fillRect(-34,-13,68,26);
   c.fillStyle='#174932';c.font='bold 20px sans-serif';c.fillText('100 €',-28,8);
  }else if(t>.58){
   c.shadowColor='#69ffb3';c.shadowBlur=12;c.fillStyle='#c2ff9f';
   for(let i=0;i<18;i++){
    const u=((t-.58)*1.7+i*.23)%1;c.globalAlpha=Math.sin(Math.PI*u);
    c.fillRect(Math.cos(i*4)*145,-u*410,4,22);
   }
  }
 }else if(k==='special3'&&t>.38){
  c.scale(d*(p.buff>0?1.36:1),p.buff>0?1.36:1);
  for(let i=0;i<5;i++){
   const u=(t*1.6+i*.2)%1;c.fillStyle='#8feaff';c.globalAlpha=1-u;
   c.beginPath();c.ellipse(58+31*u,-278+153*u*u,4,9,-.22,0,Math.PI*2);c.fill();
   c.fillStyle='#8cffbd';const x=Math.cos(i*13.7)*135,y=-25-280*u;
   c.fillRect(x-9,y,23,5);c.fillRect(x,y-9,5,23);
  }
 }
 c.restore();
}
