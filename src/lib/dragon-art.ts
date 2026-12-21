import {enemy} from './engine';
import {FLOOR,type SkillEffect,type World} from './engine';

export function dragonArt(c:CanvasRenderingContext2D,e:SkillEffect,w:World,x:number,target:number){
 const owner=w.players[e.owner],other=w.players[e.target],u=1-e.t/e.duration;
 const y=FLOOR-owner.y,tx=e.hit?target:e.targetX,dir=owner.facing;
 const distance=Math.abs(tx-x),fade=Math.min(1,(1-u)*5);
 c.save();c.globalAlpha=fade;
 if(e.kind==='cashRain'){
  c.translate(tx,FLOOR-other.y);
  for(let i=0;i<32;i++){
   const k=(u*1.25+i*.137)%1;
   c.save();c.translate(Math.sin(i*12)*146+30*Math.sin(10*k+i),-605+577*k);
   c.rotate(i+Math.cos(6*k+i));c.scale(1,.22+.78*Math.abs(Math.sin(k*8+i)));
   c.lineWidth=2;c.strokeStyle='#234437';c.fillStyle=i%3?'#b9da89':'#f1db81';
   c.fillRect(-28,-15,56,30);c.strokeRect(-27,-14,54,28);c.strokeRect(-23,-10,46,20);
   c.fillStyle='#2d5132';c.font='bold 18px serif';c.fillText('€',-5,6);c.restore();
  }
 }else{
  c.translate(x,y);c.scale(dir,1);
  if(e.kind==='dragon'){
   c.translate(104,-205);c.globalCompositeOperation='lighter';
   for(let i=0;i<55;i++){
    const a=(i*.123+u*1.85)%1,r=(1-a*.47)*(14+22*Math.abs(Math.sin(i)));
    const px=a*Math.max(60,distance-64),py=Math.sin(i*7+u*10)*(7+a*62)-a*a*40;
    const light=c.createRadialGradient(px,py,0,px,py,r);
    light.addColorStop(0,'#ffb321');light.addColorStop(.52,'#ff420498');light.addColorStop(1,'#ff130000');
    c.fillStyle=light;c.fillRect(px-r,py-r,r*2,r*2);
   }
  }else if(e.kind==='beerThrow'){
   const k=1,dx=distance-132;
   c.translate(132+k*dx,-241-105*Math.sin(Math.PI*k)-other.y*k);
   {
    for(let i=0;i<17;i++){
     const a=u;c.save();c.translate(Math.cos(i*13)*a*254,Math.sin(i*4)*a*252+a*a*551);c.rotate(i+u*12);
     c.fillStyle=i%3?'#ae531e':'#ffce87';c.beginPath();c.moveTo(0,0);c.lineTo(-7,-8);c.lineTo(5,-23);c.fill();c.restore();
    }
   }
  }else{
   const smoke=e.kind==='cigarette',gas=e.kind==='gas';
   c.translate(smoke?48:gas?86:78,smoke?-283:gas?-148:-243);
   for(let i=0;i<31;i++){
    const a=(i*.137+u*1.23)%1,r=8+a*(smoke?26:51);
    const px=smoke?18*a+Math.sin(a*7+i)*16:a*Math.max(40,distance-64);
    const py=smoke?-a*120:Math.sin(i*7+u*8)*a*58-42*a;
    c.globalAlpha=fade*(1-a)*.64;
    c.fillStyle=smoke?'#e7e6ea':i%2?'#c2cc42':'#70971e';
    c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.fill();
    if(e.kind==='belch'){
     c.globalAlpha=fade;c.fillStyle=i%2?'#804621':'#e0ad42';
     c.fillRect(px,py+140*a*a,5+i%8,5+i%6);
    }
   }
  }
 }
 c.restore();
}

export function bottleFlight(c:CanvasRenderingContext2D,w:World,slot:number){
 const p=w.players[slot],q=w.players[enemy(w,slot)];
 if(p.character!==18||p.action!=='special2'||p.hit||p.actionTime<.11)return;
 const k=Math.min(1,(p.actionTime-.11)/.35);
 const dx=(q.x-p.x)*p.facing;
 const end=dx>=0&&dx<=675?dx:675;
 c.save();c.translate(p.x,FLOOR-p.y);c.scale(p.facing,1);
 c.translate(125+(end-125)*k,-241-105*Math.sin(Math.PI*k)+(p.y-q.y)*k);

    c.rotate(k*5+.9);c.fillStyle='#7d3816';c.strokeStyle='#35160c';c.lineWidth=3;
    c.beginPath();c.moveTo(-6,-46);c.lineTo(6,-46);c.lineTo(6,-22);c.lineTo(16,-9);c.lineTo(16,39);c.lineTo(-16,39);c.lineTo(-16,-9);c.lineTo(-6,-22);c.closePath();c.fill();c.stroke();
    c.fillStyle='#f6d990';c.fillRect(-15,1,30,26);c.fillRect(-8,-47,16,6);
    c.fillStyle='#a63627';c.fillRect(-15,8,30,10);c.fillStyle='#fff7';c.fillRect(-12,-5,4,36);

 c.restore();
}
