import type {Encounter} from './expedition';
export const signatures=[
 ['Gleisblitz','#ffb748'],['Pausengong','#54d9ff'],['Chilifeuer','#ff5e39'],['Eissplitter','#90f6ff'],
 ['Blutmond','#fe5988'],['Kettenstoß','#a0dd54'],['Jackpot','#ffce46'],['Drachenfeuer','#ff6834']
] as const;
export function adventureArt(c:CanvasRenderingContext2D,b:Encounter){
 const {attack,world:w}=b;
 if(w.phase!=='fight')return;
 const [name,color]=signatures[b.site];
 c.save();c.scale(c.canvas.width/2600,c.canvas.height/1300);
 c.textAlign='center';c.font='bold 41px sans-serif';c.lineWidth=8;c.strokeStyle='#130e20';
 function label(text:string,y:number){
  c.strokeText(text,1300,y);c.fillStyle=color;c.fillText(text,1300,y);
 }
 for(const hit of b.hits){
  const age=w.time-hit.at;
  c.save();c.globalAlpha=Math.max(0,Math.min(1,2-age*3));
  c.fillStyle=hit.crit?'#ffbf57':'#fff';c.font=hit.crit?'900 72px sans-serif':'900 48px sans-serif';
  const word=(hit.crit?'KRIT! ':'−')+hit.amount;
  const x=Math.max(140,Math.min(2460,hit.x+135)),y=930-hit.y-age*225;
  c.strokeText(word,x,y);c.fillText(word,x,y);c.restore();
 }
 if(attack){
  const remaining=attack.at-w.time;
  label(name+' · '+(remaining>0?'Ausweichen oder blocken':'Trefferzone'),285);
  for(const x of attack.lanes){
   const left=x+30-attack.radius,width=attack.radius*2;
   const gradient=c.createLinearGradient(0,230,0,1180);
   gradient.addColorStop(0,color+'00');gradient.addColorStop(1,color+(remaining>0?'60':'bc'));
   c.fillStyle=gradient;c.fillRect(left,230,width,950);
   c.fillStyle=color;c.fillRect(left,1170,width,12);
   if(remaining>0){
    c.fillRect(left,1182,width*Math.max(0,1-remaining/1.5),12);
    for(let i=0;i<5;i++){
     const y=1140-((w.time*245+i*112)%560);
     c.beginPath();c.moveTo(x,y);c.lineTo(x+60,y);c.lineTo(x+30,y+30);c.fill();
    }
   }else{
    c.globalAlpha=Math.max(0,1+remaining/.38);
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
 c.beginPath();c.arc(0,0,31,0,Math.PI*2);c.fillStyle='#181326';c.fill();c.strokeStyle=color;c.stroke();
 c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='bold 40px sans-serif';
 c.fillText(['ϟ','♟','✦','❄','☾','★','7','♛'][site],0,2);c.restore();
}
