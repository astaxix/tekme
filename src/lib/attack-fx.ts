import {attackFor,FLOOR,type Player,type World} from './engine';
import {symbols} from './signatures';
const paths=new Map<string,Path2D>();
const tau=2*Math.PI;
function ring(c:CanvasRenderingContext2D,x:number,y:number,r:number,color:string,width:number){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()
}
function rays(c:CanvasRenderingContext2D,n:number,r:number,length:number,color:string){
 c.save();c.fillStyle=color;
 for(let i=0;i<n;i++){c.rotate(tau/n);c.beginPath();c.moveTo(r,-3);c.lineTo(r+length*(.6+.4*Math.cos(i*7)),0);c.lineTo(r,3);c.fill()}
 c.restore()
}
export function attackFx(c:CanvasRenderingContext2D,w:World){
 for(const p of w.players){
  if(p.hp<=0||(p.vanUntil??0)>w.time)continue;
  const slot=['special','special2','special3'].indexOf(p.action),s=p.signature;
  const melee=['punch','kick','spinKick','airKick'].indexOf(p.action);
  if(!s&&slot<0&&melee<0&&!((p.cast?.until??0)>w.time))continue;
  const timer=s?w.time-s.start:p.actionTime,cast=!s&&slot<0&&melee<0;
  const progress=cast?1-(p.cast!.until-w.time)/.6:timer/(s?1.64:attackFor(p).duration);
  if(progress<0||progress>=1)continue;
  c.save();c.translate(p.x,FLOOR-p.y);c.lineCap='round';
  const color='hsl('+((p.character*47+(s?s.key:slot)*83+196)%360)+' 95% 68%)';
  c.globalAlpha=Math.sin(progress*Math.PI)**.5;
  if(melee>=0&&!s){
   c.scale(p.facing,1);c.translate(20,melee?-128:-204);
   const a=progress*3.1-1.6;
   for(let j=0;j<3;j++){
    c.strokeStyle=j===1?'#fff9de':melee?'#ffae43':'#63eaff';c.lineWidth=j===1?6:2;
    c.beginPath();c.arc(0,0,(melee?166:130)+j*8,a-.95+j*.17,a);c.stroke()
   }
  }else{
   c.save();c.scale(1,.23);c.rotate(timer*3);
   ring(c,0,0,98+progress*40,color,6);rays(c,24,108+progress*40,35,color);c.restore();
   for(let i=0;i<12;i++){
    const u=(progress+i*.618)%1;c.fillStyle=i%3?color:'#fff';
    c.fillRect(Math.sin(i*31+u)*132,-u*305,3,7+u*7)
   }
   const data=s?undefined:symbols[p.character]?.[slot];
   if(data&&progress<.7){
    let shape=paths.get(data);if(!shape){shape=new Path2D(data);paths.set(data,shape)}
    c.translate(-p.facing*108,-280-progress*72);
    c.fillStyle='#101624dd';c.beginPath();c.arc(0,0,41,0,tau);c.fill();ring(c,0,0,41,color,3);
    c.scale(2.4,2.4);c.translate(-12,-12);c.strokeStyle='#fff';c.lineWidth=1.6;c.stroke(shape)
   }
  }
  c.restore()
 }
 for(const hit of w.effects){
  const u=Math.max(0,1-hit.t/.22);
  c.save();c.translate(hit.x,hit.y);c.globalAlpha=1-u;c.rotate(hit.id%7);
  rays(c,13,16+u*91,109,hit.block?'#72dfff':'#ffb134');ring(c,0,0,12+u*97,'#fff',6*(1-u));c.restore()
 }
}
export function propArt(c:CanvasRenderingContext2D,p:Player,gap:number,t:number,train:HTMLImageElement){
 const s=p.signature!,k=s.key,d=s.dir;
 function box(x:number,y:number,w:number,h:number,color:string,r=5){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function dot(x:number,y:number,r:number,color:string){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 function line(x:number,y:number,X:number,Y:number,color:string,width=6){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 c.save();c.lineCap='round';
 const u=Math.min(1,t/.58);
 if(k===18){
  c.translate(55+(gap-55)*u,-195-80*Math.sin(u*Math.PI));
  if(t<.58){c.rotate(t*7);box(-29,-47,58,87,'#fff6d8',14);box(-18,-65,36,23,'#f14330');box(-29,-19,58,32,'#4eaf72')}
  else for(let i=0;i<32;i++){const a=i*13,r=Math.min(1,(t-.58)*6)*(28+i*3);dot(Math.cos(a)*r,Math.sin(a)*r+(t-.58)**2*130,4+i%10,'#fff9dc')}
 }
 if(k===19){
  c.translate(48+(gap-105)*Math.sin(Math.PI*Math.min(1,t/1.16)),-155);c.rotate(-.16);
  line(-74,0,132,0,'#e1e9fa',10);
  for(let i=0;i<16;i++){const h=60-i*2;box(i*8-45,-h,12,h*2,['#863e22','#efae60','#c46b32'][i%3],6)}
 }
 if(k===24){
  c.translate(t<.5?-t*3300:gap+Math.max(-620,(1.03-t)*2900),-57);c.scale(-1,1);
  for(let i=0;i<29;i++)dot(-110-i*8,27-Math.abs(Math.sin(t*18+i))*i*3,3+i%9,i%2?'#68dafa':'#eaffff');
  box(-135,-35,235,67,'#112435',31);box(-92,-60,120,40,'#03bbcb',17);
  line(-134,4,126,-6,'#ffb11b',28);line(126,-6,161,-40,'#ffb11b',27);line(56,-27,27,-99,'#2b424f',15);line(10,-99,46,-99,'white',10)
 }
 if(k===25){
  if(t<.88){box(-98,-199,196,31,'#15141c');box(-93,-194,186*Math.max(0,1-t*2),21,'#ff3449');line(-45,-120,45,-60,'#fff');line(45,-120,-45,-60,'#fff')}
  else{c.translate(56+(gap-56)*Math.max(0,1-Math.abs(t-1.07)*5),-155);box(-84,-10,73,20,'#703720');line(-12,-23,-12,23,'#dca044');c.fillStyle='#e7fbff';c.beginPath();c.moveTo(-8,-14);c.lineTo(98,0);c.lineTo(-8,14);c.fill()}
 }
 if(k===28){
  const x=s.pickup===undefined?gap:(s.pickup-s.x)*d;
  const ride=t<.38?(t-.38)*3200:t<1.29?Math.sin((t-.38)*Math.PI/.91)*1650:(t-1.29)*3800;
  c.translate(x+ride,-57);if(t>.84&&t<1.29)c.scale(-1,1);
  box(-217,-206,381,215,'#d1dce7',25);box(-215,-201,322,176,'#fff',19);
  box(83,-126,161,135,'#f5f8ff',28);box(27,-182,109,83,'#344757',12);
  box(-163,-170,156,147,'#243348');box(-163,-170,156*Math.min(1,Math.abs(ride)/400),147,'#f3f6fa');
  box(196,-90,47,24,'#ffe27b');for(const a of [-132,154]){dot(a,7,48,'#151923');dot(a,7,25,'#8894a8');dot(a,7,10,'#fff')}
 }
 if(k===29){
  c.save();c.translate(0,-387);c.rotate(t*2);rays(c,16,50,59,'#ffbe34');dot(0,0,49,'#ffb510');dot(0,0,39,'#fff597');c.restore();
  c.scale(1,.32);ring(c,0,0,355,'#ffcf4c',5);ring(c,0,0,355*(t%.24)/.24,'#fff488',7)
 }
 if(k===34)for(let i=0;i<2;i++){
  const a=t-.63-.44*i;if(Math.abs(a)>.58)continue;
  c.save();c.translate(gap+(i?-1:1)*a*1070,-Math.abs(Math.sin(t*19))*23);if(i)c.scale(-1,1);
  line(0,-98,33,-12,'#233047',30);line(0,-98,-47,-12,'#293249',30);
  box(-42,-205,88,125,'#151222',19);dot(0,-236,54,i?'#9c3824':'#191523');dot(11,-230,32,'#ffbf8e');box(-16,-247,61,17,'#151726');
  line(23,-182,97,-151,'#fac597',19);line(-26,-100,130,-212,'#ffe2a2',17);dot(-27,-103,38,i?'#c62243':'#743bba');line(-21,-98,78,-169,'#fff',3);c.restore()
 }
 if(k===36){
  c.translate(58+(gap-58)*Math.max(0,1-Math.abs(t% .4-.37)*3),-185-81*Math.sin(t*15.708));
  c.rotate(t*4);box(-59,-30,118,60,'#687993',26);box(-53,-25,106,38,'#d4e5ec',18);box(-39,-18,78,24,'#374652',12);line(-17,0,55,-32,'white',9);dot(55,-32,7,'#ff7227')
 }
 if(k===40){
  c.scale(d,1);box(-145,-315,290,171,'#092333',20);
  for(let i=0;i<Math.min(11,t*10);i++){const y=-182-i*9+Math.sin(i*8)*14;line(i*23-118,y-20,i*23-118,y+21,i%3?'#49ef9a':'#ff666f',10)}
  for(let i=0;i<9;i++)dot(Math.sin(i*4)*132,-90-(t*187+i*51)%272,10,'#ffce54')
 }
 if(k===60&&train.naturalWidth){
  const x=t<.32?(t-.32)*4700:t<1.32?Math.sin((t-.32)*Math.PI)*1900:(t-1.32)*4900;
  c.drawImage(train,x-535,-355,1100,354);c.translate(x,-294);c.scale(d,1);box(-98,-50,196,57,'#152131');c.font='bold 34px monospace';c.fillStyle='#ffcb50';c.textAlign='center';c.fillText('BINGEN',0,-11)
 }
 c.restore()
}
