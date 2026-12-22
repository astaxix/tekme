import type {Player} from './engine';
type C=CanvasRenderingContext2D;
export function duoPose(p:Player,base:number){
 const t=p.actionTime;
 if(p.character===24&&p.action==='special2'){
  if(t<.16||t>.97)return 0;
  return [1,2,2,1,0][Math.floor((t-.16)*25)%5];
 }
 if(p.character===23){
  if(p.action==='block')return 8;
  if(p.action==='jump')return 9;
  if(p.action==='crouch'||p.action==='kneel')return 10;
  if(p.action==='walk')return [3,0,11,0][Math.floor(t*12)%4];
 }
 if(p.character>=22){
  if(p.action==='walk')return Math.floor(t*8)%2?3:0;
  if(p.buff&&p.character>=23&&p.action==='idle')return 6;
  if(p.character===24&&p.action==='special'&&t>.68)return 0;
 }
 if(p.character===21){
  if(p.action==='block')return 11;
  if(p.buff>0&&(p.action==='idle'||p.action==='walk'))return 8;
  if(p.action==='walk')return 9+Math.floor(t*8)%2;
 }
 if(p.character===20&&p.action==='walk')return 8+Math.floor(t*9)%4;
 if(p.character===19){
  if(p.action==='walk')return 12+Math.floor(t*10)%4;
  if(p.action==='special2')return t<.69?5:6;
  if(p.action==='special3')return t<.12?8:t<.34?9:t<.47?8:t<1.02?10:11;
 }
 if(p.character>=15){
  if(p.action==='special')return p.character===15&&Math.floor(t*4)%2?7:4;
  if(p.action==='special2')return 5;
  if(p.action==='special3')return 6;
  if(p.character===16&&p.action==='walk'&&Math.floor(t*8)%2)return 7;
 }
 if(p.character===14){
  if(p.action==='walk')return 8+Math.floor(t*11)%4;
  if(p.action==='special')return 4;
  if(p.action==='special2')return 5;
  if(p.action==='special3')return 6;
  if((p.action==='ko'||p.action==='knockdown')&&base===7)return 7;
 }
 if(p.character===12){
  if(p.action==='special')return t<.68?4:0;
  if(p.action==='special2')return t<.18?1:5;
  if(p.action==='special3')return t<.43?6:7;
 }
 if(p.character===13){
  if(p.action==='special')return 4;
  if(p.action==='special2')return t<.21?5:t<.52?6:5;
  if(p.action==='special3')return 7;
 }
 return base;
}
export function glow(c:C,gold:boolean,t:number){
 c.save();c.globalCompositeOperation='lighter';
 const g=c.createRadialGradient(0,-170,50,0,-170,235);
 g.addColorStop(0,gold?'#ffbf3566':'#27caca22');g.addColorStop(.85,gold?'#ffac1829':'#2bffe140');g.addColorStop(1,'#ffffff00');
 c.fillStyle=g;c.fillRect(-235,-405,470,410);
 if(gold){
  c.translate(0,-210);c.rotate(t*.32);
  for(let i=0;i<18;i++){
   c.rotate(Math.PI/9);c.fillStyle=i%2?'#ffdd6244':'#fff4aa2a';
   c.beginPath();c.moveTo(0,0);c.lineTo(-14,-181);c.lineTo(0,-218-35*Math.sin(5*t+i));c.lineTo(13,-186);c.fill();
  }
 }else{
  c.strokeStyle='#7dffea';c.lineWidth=3;
  for(let i=0;i<4;i++){
   const u=(t*1.6+i*.25)%1;
   c.globalAlpha=1-u;c.beginPath();c.ellipse(0,-8-u*245,235,21+u*24,0,0,Math.PI*2);c.stroke();
  }
 }
 c.restore();
}
export function rush(c:C,img:HTMLImageElement,kind:string,t:number,x:number,y:number,target:number,d:number){
 if(!img.naturalWidth)return;
 const nurse=kind==='bettina',stride=img.naturalWidth/4;
 for(let j=0;j<(nurse?1:3);j++){
  const phase=t+1-j*.12;
  if(phase<=0)continue;
  const frame=Math.floor(phase*(nurse?7:5))%4;
  const size=nurse?318:156+j*8;
  const px=t<0?x-125*d+(target-x+125*d)*phase:target+d*(t*470-j*58);
  c.save();c.translate(px,y-Math.abs(Math.sin(phase*13))*8);c.scale(d,1);
  c.globalAlpha=Math.min(1,phase*6,(1-t)*4);
  c.drawImage(img,frame*stride+2,(nurse?3:j)*stride+2,stride-4,stride-4,-size*.5,-size,size,size);
  c.restore();
 }
}
