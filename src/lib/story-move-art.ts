import {propArt} from "./attack-fx";
import {impact,countFor,healing} from './story-moves';
import type {Player} from './engine';
export function moveArt(c:CanvasRenderingContext2D,p:Player,q:Player,time:number,img:HTMLImageElement,train:HTMLImageElement,betti:()=>void){
 const s=p.signature;
 if((p.seat??0)>time){
  c.save();c.translate(p.x,588-p.y);c.fillStyle='#956036';
  c.fillRect(-75,-96,150,15);for(const x of [-65,52])c.fillRect(x,-85,13,85);
  c.fillStyle='#ffc662';c.font='bold 34px sans-serif';c.fillText('SITZEN!',-70,-250);c.restore();
 }
 if(!s)return;
 const t=time-s.start,k=s.key,d=s.dir,gap=Math.max(80,Math.min(k===5?1500:k===13?320:910,(q.x-s.x)*d));
 c.save();c.translate(s.x,588-p.y);c.scale(d,1);
 if(k>=18)propArt(c,p,gap,t,train);
 const hand=(p.x-s.x)*d+60;
 function icon(i:number,x:number,y:number,size:number,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);
  if(i<9&&img.naturalWidth)c.drawImage(img,i%3*418,Math.floor(i/3)*418,418,418,-size/2,-size/2,size,size);
  if(i>=9){c.font=size+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(['👶','💉','🗑️','🥫','🍌','🧃','🎓'][i-9],0,0)}
  c.restore();
 }
 if(healing[k])for(let i=0;i<5;i++){
  const u=(i*.2+t)%1;c.fillStyle='#66ffad';c.font='bold 38px sans-serif';c.fillText('+',hand-140+i*42,-40-300*u);
 }
 if(k===0||k===11){
  const cycle=k===11?t%0.45:t;
  if(t<(k===11?.9:.5))icon(0,55,-263,Math.max(32,100-cycle*135),-.15);
 }
 if(k===1)icon(1,hand,-200-55*Math.sin(t*2),120,-t);
 if(k===2)icon(2,hand,-175,160-t*38,Math.sin(t*17)*.2);
 if(k===3)icon(3,57,-198,178,-.2);
 if([0,3,11].includes(k)){
  const u=(t-impact(k,0)+.34)/.34;
  if(u>0)for(let i=0;i<32;i++){
   c.fillStyle=k===3?'#98ffc84a':'#dce4f244';c.beginPath();
   c.arc(62+gap*u+Math.sin(i*7)*u*85,-238+u*(60+Math.cos(i*13)*105),15+u*(k===3?55:33),0,7);c.fill();
  }
 }
 if(k===4)icon(4,32,-184+7*Math.sin(t*9),164);
 if(k===5){c.save();c.translate(-340+(gap+340)*t/.58,-101);c.scale(-1,1);icon(5,0,0,408);c.restore()}
 if(k===6)icon(6,hand,-208+42*Math.sin(t*10),103);
 if(k===7){icon(15,0,-328,116);c.scale(d,1);c.fillStyle='#144733';c.fillRect(-125,-446,250,66);c.fillStyle='white';c.font='bold 32px serif';c.fillText('SIFU · 1 + 1 = ?',-112,-402)}
 if(k===12)icon(10,hand,-175,95,Math.sin(t*5)*.24);
 if(k===14)icon(11,hand,-170,142,1.8);
 if([8,9,10,13,14,15].includes(k))for(let i=0;i<countFor(k);i++){
  const u=(t-i*.105)/.58;if(u<0||u>1.45)continue;
  const x=gap*u,arc=Math.sin(u*Math.PI);
  if(k<=9)icon(k-1,x,-35-18*Math.abs(Math.sin(u*11))-i%3*16,k===8?116:79);
  if(k===10)icon(9,x,-174-185*arc,94,u*6);
  if(k===13)icon(10,x,-175,91,2.4);
  if(k===14)icon(12+i%3,x,-176-135*arc,66,u*8);
  if(k===15){c.save();c.translate(x-96,-20-50*arc);betti();c.restore()}
 }
 c.restore();
}
