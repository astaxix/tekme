
import {attackFor,STRIKE_TIMING,type Player} from './engine';


// cadence, step length, drive, kick curvature, follow-through, accent
export const styles=[
 [9,18,1.15,76,2,'#ff6944'],[7,22,.86,-34,3,'#57eaff'],[5,26,1.45,35,1,'#ffae38'],
 [6,24,1,16,2,'#b29aff'],[10,17,.92,92,3,'#ff629e'],[7,21,1.07,-48,2,'#ff8591'],
 [8,20,.78,56,1,'#68ffce'],[6,23,1.22,-16,3,'#65ef97'],[11,16,.82,108,2,'#f396ff'],
[8,20,1,65,2,'#24dfe9'],[6,22,.95,30,2,'#affaff'],[6,24,1.3,44,3,'#ff9944'],[8,21,1,39,2,'#ffcb44'],[9,19,1,36,2,'#5feeee'],[9,20,1,39,2,'#ca86ff'],[7,19,1,42,2,'#6cf7e7'],[8,17,1,32,2,'#edaad1'],[6,22,1.3,52,2,'#fe6a26'],[8,16,.91,38,2,'#d7c8ec'],[10,20,1.1,46,2,'#ff529a'],[7,19,.9,45,2,'#88b9ff'],[6,17,.92,44,2,'#ffdc83'],[7,19,1,44,2,'#baf737'],[7,18,1,43,2,'#ffe058'],[9,22,1,48,2,'#ff869e'],[7,22,1,39,2,'#73e5b3'],[8,19,1,42,2,'#49efbc'],[9,20,1,39,2,'#87ecff'],[7,19,1,44,2,'#ffcf52'],[9,17,1,48,2,'#f5c669'],[11,15,1,52,2,'#a9ddff']] as const;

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
  const fire=attackFor(p).active;
  const phase=unit(t/fire);
  if(phase>0&&phase<1){
   c.save();
   c.globalCompositeOperation='lighter';
   c.translate(0,-8);
   c.scale(1,.17);
   c.strokeStyle=color;
   const radius=136-78*phase;
   for(let i=0;i<3;i++){
    const angle=i*2.094+phase*3;
    c.globalAlpha=.72*pulse(phase);
    c.lineWidth=3+phase*5;
    c.beginPath();c.arc(0,0,radius,angle,angle+1.6);c.stroke();
   }
   c.restore();
  }
  if(rich&&t>fire&&t<fire+.22){
   const u=(t-fire)/.22;
   c.save();
   c.globalAlpha=.55*(1-u);
   c.strokeStyle=color;
   c.lineWidth=4*(1-u);
   c.beginPath();c.ellipse(0,-6,55+132*u,10+19*u,0,0,Math.PI*2);c.stroke();
   c.restore();
  }
  const charge=pulse(t/fire),burst=pulse((t-fire)/.39);
  const reach=[[4,12,0],[10,3,2],[0,-3,6],[9,0,0],[18,14,9],[7,10,-3],[9,16,11],[3,8,2],[0,0,5],[14,0,4],[0,9,13],[0,10,16],[7,14,0],[0,18,8],[4,9,10],[4,2,0],[11,4,0],[4,2,7],[0,12,4],[12,0,0],[4,2,0],[1,1,0],[4,2,0],[3,3,0],[7,4,0],[1,14,0],[12,0,9],[7,0,13],[6,9,16],[12,0,0],[6,9,4]][id][n];
  const snap=unit((t-fire+.1)/.1)*unit((fire+.29-t)/.29);
  c.translate(reach*snap-charge*5,0);
  c.rotate(-.048*charge+reach*.0035*snap-.022*burst);
  if(id===2&&n===0)c.rotate(.04*Math.sin(t*35)*burst);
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
