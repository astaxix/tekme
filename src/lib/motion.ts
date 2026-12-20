import {symbols} from './signatures';
import {STRIKE_TIMING,type Player} from './engine';
import {THIRD} from './special-three';

// cadence, step length, drive, kick curvature, follow-through, accent
export const styles=[
 [9,18,1.15,76,2,'#ff6944'],[7,22,.86,-34,3,'#57eaff'],[5,26,1.45,35,1,'#ffae38'],
 [6,24,1,16,2,'#b29aff'],[10,17,.92,92,3,'#ff629e'],[7,21,1.07,-48,2,'#ff8591'],
 [8,20,.78,56,1,'#68ffce'],[6,23,1.22,-16,3,'#65ef97'],[11,16,.82,108,2,'#f396ff']
] as const;
const paths=new Map<string,Path2D>();
const unit=(t:number)=>Math.max(0,Math.min(1,t));
const pulse=(t:number)=>Math.sin(Math.PI*unit(t));
type Context=CanvasRenderingContext2D;

export function motion(c:Context,p:Player,stride:number,age:number,rich:boolean){
 const {character:id,action:k,actionTime:t}=p;
 const [rate,step,power,bend,count,color]=styles[id];
 const beat=Math.sin(stride*Math.PI/(step*3));
 if(k==='idle')c.rotate(.009*power*Math.sin(age*rate*.55));
 if(k==='walk')c.rotate(.022*beat*power+.009*Math.sign(p.vx*p.facing));
 if(k==='jump')c.rotate(.065*power*Math.tanh(p.vy/440));
 if(k==='block'||k==='crouch')c.rotate(-.048*power*pulse(age/.19));
 if(k==='special'||k==='special2'||k==='special3'){
  const n=k==='special'?0:k==='special2'?1:2;
  const fire=n===2?THIRD[id].active:.3;
  const charge=pulse(t/fire),burst=pulse((t-fire)/.39);
  c.rotate(power*(-.043*charge+.034*burst)*(n===1?-.7:1));
  if(t>fire+.39)return;
  const a=unit(t/.09)*unit((fire+.39-t)/.26);
  const d=symbols[id][n];
  if(!paths.has(d))paths.set(d,new Path2D(d));
  c.save();c.translate(-103-24*burst,-202-75*t);
  c.globalAlpha=a;c.fillStyle='#160f20';c.strokeStyle=color;c.lineWidth=3;
  c.beginPath();c.arc(0,0,29,0,Math.PI*2);c.fill();c.stroke();
  if(rich){
   c.save();c.rotate(t*(n===1?-4:4));
   for(let j=0;j<3+n;j++){
    c.rotate(2*Math.PI/(3+n));c.beginPath();
    c.arc(0,0,36+burst*45,0,1.1-.16*n);c.stroke();
    c.fillRect(40+burst*60,0,7,3);
   }c.restore();
  }
  c.scale(1.55,1.55);c.translate(-12,-12);c.strokeStyle='#fff7e6';c.lineWidth=1.9;
  c.lineCap=c.lineJoin='round';c.stroke(paths.get(d)!);c.restore();
 }
 if(k!=='punch'&&k!=='kick'&&k!=='airKick'&&k!=='spinKick')return;
 const timing=STRIKE_TIMING[k],prep=pulse(t/timing.active);
 const snap=unit((t/timing.active-.55)/.45)*unit((timing.duration-t)/(timing.duration-timing.activeEnd));
 c.rotate((power-1)*(.13*snap-.09*prep));
 const phase=unit((t-timing.active*.47)/(timing.activeEnd+.1-timing.active*.47));
 if(!phase||phase===1)return;
 const punch=k==='punch',spin=k==='spinKick',air=k==='airKick';
 c.save();c.translate(0,punch?-196:spin?-60:air?-128:-149);
 const curve=punch?bend*.32:spin?17:air?bend*1.35:bend;
 const end=1-(1-phase)**3,start=phase**2;
 const reach=punch?141:178;
 c.globalCompositeOperation='lighter';
 for(let i=0;i<(rich?count:1);i++){
  const y=(s:number)=>curve*(1-s*s)+i*12*(1.3-s);
  const x=(s:number)=>18+(reach-i*12)*s;
  c.globalAlpha=pulse(phase)*(.74-i*.16);
  c.fillStyle=i===0?color:'#fff4d9';
  c.beginPath();c.moveTo(x(start),y(start));
  const mid=(end+start)/2,control=2*y(mid)-(y(start)+y(end))/2;
  c.quadraticCurveTo(x(mid),control-(i?3:12*power),x(end),y(end));
  c.quadraticCurveTo(x(mid),control+3,x(start),y(start));c.fill();
 }
 c.restore();
}
