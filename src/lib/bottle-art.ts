import {CONTACT_REACH,STRIKE_TIMING,type Player} from './engine';

const grip=[[76,-198],[67,-187],[76,-190],[75,-185],[65,-199],[68,-183],[64,-193],[65,-196],[76,-210]] as const;
const ease=(n:number)=>{const a=Math.max(0,Math.min(1,n));return a*a*(3-2*a);};

export function positionGrip(c:CanvasRenderingContext2D,p:Player){
 const [baseX,baseY]=grip[p.character]??grip[0];
 const t=p.actionTime, timing=STRIKE_TIMING.punch, punch=p.action==='punch';
 const forward=punch?ease(t/timing.active)*(1-ease((t-timing.activeEnd)/(timing.duration-timing.activeEnd))):0;
 const wind=punch?Math.sin(ease(t/timing.active)*Math.PI):0;
 const reach=CONTACT_REACH.punch[p.character];
 const x=baseX+(reach-baseX-19)*forward-12*wind;
 const y=baseY+(baseY<-198?10:4)*forward+(p.action==='crouch'||p.action==='kneel'?49:0);
 c.translate(x,y);
 c.rotate(.28+forward*1.14-wind*.57);
 return {punch,forward};
}

export function drawHeldBottle(c:CanvasRenderingContext2D,p:Player,reduced:boolean){
 if(p.action==='ko'||p.action==='knockdown'||p.action.startsWith('special'))return;
 c.save();
 const {punch,forward}=positionGrip(c,p);
 // A tiny fictional arcade prop. The bright amber pixels read on dark clothing.
 const poly=(hex:string,coords:number[])=>{c.fillStyle=hex;c.beginPath();c.moveTo(coords[0],coords[1]);for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);c.closePath();c.fill();};
 poly('#261825',[-13,14,-14,-13,-10,-22,-9,-41,-3,-35,1,-45,6,-34,11,-39,10,-16,13,-8,13,16,8,21,-8,21]);
 poly('#874619',[-10,13,-11,-11,-7,-22,-7,-36,-2,-31,1,-40,6,-29,9,-33,8,-14,11,-7,11,14,7,18,-7,18]);
 poly('#e7a44d',[-8,10,-8,-10,-3,-21,-4,-34,-1,-29,0,-34,3,-28,3,-14,5,-8,3,7,-4,12]);
 poly('#f9c57b',[-7,-23,-7,-32,-4,-29,-3,-23,-4,-15,-6,-10,-9,-9]);
 poly('#593518',[6,-22,8,-17,9,-7,9,13,5,16,4,8]);
 poly('#f6dab1',[-10,-6,9,-5,9,5,3,8,-9,6]);
 poly('#a55143',[-10,-6,9,-5,9,-1,-10,-2]);
 if(punch&&forward>.62&&!reduced){c.globalAlpha=(forward-.55)*.55;c.strokeStyle='#ffcf91';c.lineWidth=2;c.beginPath();c.moveTo(-8,-44);c.quadraticCurveTo(-31,-41,-47,-21);c.stroke();}
 c.restore();
}
