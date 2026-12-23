import {scrollX} from './bahnhofstrasse';
import {supplies} from './collection';
import type {Encounter} from './expedition';
export const signatures=[
 ['Gleisblitz','#ffb748'],['Pausengong','#54d9ff'],['Chilifeuer','#ff5e39'],['Eissplitter','#90f6ff'],
 ['Blutmond','#fe5988'],['Kettenstoß','#a0dd54'],['Jackpot','#ffce46'],['Drachenfeuer','#ff6834'],['Schallwelle','#eeac58'],['Hofgewitter','#b68dff'],['Zündfunke','#ff4e46'],['Gleissperre','#ffd563'],['Stromstoß','#3de2ff'],['Maskenwirbel','#ee7ecf'],['Kupferbeben','#ff9843'],['Parkplatzduell','#dc9eff'],['Ladenschluss','#ff725a'],['Marktgong','#ffc330'],['Sendepause','#a6bbff'],['Spiegelbild','#86e3ff'],['Notbremse','#ff8046'],['Fritteusenfeuer','#ffd648']
] as const;
export function adventureArt(c:CanvasRenderingContext2D,b:Encounter,slot=0){
 const {attack,world:w}=b;
 if(w.phase!=='fight')return;
 const [,color]=signatures[b.site];
 c.save();c.scale(c.canvas.width/2600,c.canvas.height/1300);
 const offset=w.road?scrollX(w,slot):0;c.translate(-offset,0);
 for(const p of w.players){
  const cast=p.cast;
  if(!cast||cast.until<=w.time)continue;
  const t=1-(cast.until-w.time)/.6,healing=cast.spell===2;
  const x=(healing?p.x:cast.x)+30,y=1030-(healing?p.y:cast.y);
  c.save();c.translate(x,y);
  c.globalAlpha=Math.max(0,1-t*t);c.lineCap='round';
  c.strokeStyle=['','#ff8734','#69f6b6','#93dbff'][cast.spell];
  if(cast.spell===1){
   const dx=p.x-cast.x,dy=cast.y-p.y;
   for(let j=0;j<3;j++){
    c.beginPath();c.moveTo(dx,dy);c.quadraticCurveTo(dx*.4,dy*.4-(j-1)*240*t,0,0);
    c.lineWidth=[36,14,5][j];c.strokeStyle=['#ff552780','#ffae3d','#fff4ba'][j];c.stroke();
   }
  }
  for(let i=0;i<14;i++){
   c.save();c.translate(Math.sin(i*42)*145*t,Math.cos(i*13)*68-180*t);c.rotate(healing?0:i*.7);
   c.beginPath();c.moveTo(-14,0);c.lineTo(30,0);
   if(healing){c.moveTo(8,-22);c.lineTo(8,22)}
   if(cast.spell===3){c.moveTo(0,-16);c.lineTo(15,0);c.lineTo(0,16)}
   c.lineWidth=9;c.stroke();c.restore();
  }
  c.restore();
 }
 c.textAlign='center';c.font='bold 41px sans-serif';c.lineWidth=8;c.strokeStyle='#130e20';
 function label(text:string,y:number){
  c.strokeText(text,1300+offset,y);c.fillStyle=color;c.fillText(text,1300+offset,y);
 }
 for(const i of b.used??[]){
  const p=w.players[i],elapsed=w.time-(b.useTime?.[i]??-10);
  if(elapsed>1||!p.build?.supply)continue;
  c.save();c.translate(p.x+30,925-p.y-100*elapsed);
  c.globalAlpha=Math.min(1,3-3*elapsed);
  c.fillStyle='#ffdc87';
  for(let j=0;j<12;j++){
   const x=Math.sin(j*31)*116,y=Math.cos(j*16)*60+200-170*elapsed;
   c.fillRect(x,y,5,16);
  }
  const name=supplies[p.build.supply-1][0];
  c.strokeText(name,0,0);c.fillText(name,0,0);c.restore();
 }
 for(const hit of b.hits){
  const age=w.time-hit.at;
  c.save();c.globalAlpha=Math.max(0,Math.min(1,2-age*3));
  c.fillStyle=hit.crit?'#ffbf57':'#fff';c.font=hit.crit?'900 72px sans-serif':'900 48px sans-serif';
  const word=(hit.crit?'KRIT! ':'−')+hit.amount;
  const x=Math.max(140+offset,Math.min(2460+offset,hit.x+135)),y=930-hit.y-age*225;
  c.strokeText(word,x,y);c.fillText(word,x,y);c.restore();
 }
 if(attack){
  const remaining=attack.at-w.time;
  for(const x of attack.lanes){
   const progress=Math.min(1,Math.max(0,1-remaining/1.5));
   c.save();c.translate(x+30,1180);c.scale(1,.21);
   c.beginPath();c.rect(-attack.radius,-40,attack.radius*2,80);
   c.fillStyle='#380f1caf';c.fill();c.strokeStyle='#ff7659';c.lineWidth=7;c.stroke();
   c.beginPath();c.rect(-attack.radius,-40,attack.radius*2*progress,80);
   c.fillStyle='#ff58296e';c.fill();c.strokeStyle='#ffe3a3';c.lineWidth=5;c.stroke();c.restore();
   if(remaining>0){
    c.fillStyle='#ffcb81';c.strokeText('!',x+30,1150);c.fillText('!',x+30,1150);
   }else{
    c.fillStyle="#ff9957";c.globalAlpha=Math.max(0,1+remaining/.38);
    for(let i=0;i<14;i++){
     c.save();c.translate(x+30,1180);c.rotate((i-7)*.21);
     c.beginPath();c.moveTo(-12,0);c.lineTo(0,remaining*(1400+i%3*700));c.lineTo(12,0);c.fill();c.restore();
    }
   }
  }
 }
 if(b.rescue)label('Rettung · '+Math.floor(b.rescue*50)+' %',360);
 if((b.combo||0)>w.time+7)label('TEAM-KOMBO',420);
 c.restore();
}

// Boss insignia stay readable while the underlying combat rig changes pose.
export function insignia(c:CanvasRenderingContext2D,site:number,time:number){
 const color=signatures[site][1];
 c.save();c.translate(0,-52+Math.sin(time*3)*6);
 c.lineWidth=5;c.strokeStyle='#120e21';c.fillStyle=color;
 c.beginPath();
 for(let side=0;side<2;side++){
  const d=side?1:-1;
  c.moveTo(0,0);c.lineTo(d*74,-26);c.lineTo(d*51,3);c.lineTo(d*67,0);c.lineTo(d*40,18);c.lineTo(0,12);
 }
 c.closePath();c.stroke();c.fill();
 c.beginPath();c.moveTo(0,-37);c.lineTo(34,0);c.lineTo(0,37);c.lineTo(-34,0);c.closePath();c.fillStyle='#181326';c.fill();c.strokeStyle=color;c.stroke();
 c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='bold 40px sans-serif';
 c.fillText(['ϟ','♟','✦','❄','☾','★','7','♛','♦','⚡','⚙','⌚','↯','♧','✧','◆','✦','★','▶','◇','ϟ','M'][site],0,2);c.restore();
}
