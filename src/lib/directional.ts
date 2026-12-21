import {CONTACT_REACH,techniques,type Technique,type Player} from './engine';
type C=CanvasRenderingContext2D;
const ease=(t:number)=>{const a=Math.max(0,Math.min(1,t));return a*a*(3-2*a);};
const tau=2*Math.PI;
export function turnPose(c:C,p:Player,id:Technique,reduced:boolean){
 const t=p.actionTime,k=techniques[id],punch=p.action==='punch',low=id==='sweep',double=low||id==='sky';
 const lift=id==='uppercut',at=double&&t>.305?.385:k.active,end=at===k.active?k.activeEnd:.465;
 const drive=ease((t-at+.082)/.082)*(1-ease((t-end)/.105));
 const phase=ease(t/k.active)+(double?ease((t-k.activeEnd)/(.385-k.activeEnd)):0);
 const yaw=lift||reduced?1:Math.cos(tau*phase);
 const bend=ease(t/.115)*(1-ease((t-k.duration+.13)/.13));
 // Turn through the guard pose before extending the striking limb.
 const extend=t>=at-.056&&t<=end+.045;
 if(low){c.scale(1,1-.34*bend);c.rotate(.19*drive);}
 if(lift){c.translate(0,-153);c.rotate(-.5*drive);c.translate(0,153);}
 if(id==='sky')c.rotate(.16*drive);
 if(!reduced){
  c.translate(drive*11-(1-yaw)*4,0);
  c.scale((yaw<0?-1:1)*(.72+.28*Math.abs(yaw)),1);
  c.rotate(.05*Math.sin(phase*tau));
 }
 const clock=punch?.145:.265;
 return {...p,actionTime:extend?clock:t<at?(punch?.047:.079):(punch?.27:.45)};
}

// Separate front and back ribbons keep the fighter visible inside the vortex.
export function wind(c:C,p:Player,id:Technique,color:string,front:boolean){
 const t=p.actionTime,k=techniques[id],low=id==='sweep',air=id==='sky',lift=id==='uppercut';
 const strength=ease(t/.095)*ease((k.duration-t)/.125);
 const reach=CONTACT_REACH[p.action==='punch'?'punch':'kick'][p.character]+8;
 const layers=air||low?6:3;
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<layers;i++){
  const h=i/(layers-1);
  const r=reach*(air?.44+.63*h:low?1.07-.38*h:1-.09*h);
  const phase=(t-k.active)*tau/(air||low?.205:k.active)+h*1.1;
  const point=(u:number)=>{
   const a=phase-2.95*u;
   const y=low?-28-h*85:air?-18-h*183:id==='backfist'?-201+h*27:-162+h*34;
   return lift?[reach*Math.cos(a*.5),-195-102*Math.sin(a*.5+.9)+h*15]:[r*Math.cos(a),y+r*.22*Math.sin(a)-r*.08*Math.cos(a)];
  };
  for(let j=0;j<20;j++){
   const u=j/20;
   if((lift||Math.sin(phase-2.95*u)>0)!==front)continue;
   const [x,y]=point(u),[nx,ny]=point(u+.053);
   c.globalAlpha=strength*(front?.68:.39)*(1-u);
   c.strokeStyle=i%3===0?(low?'#ffba60':'#bcf5ff'):i%3===1?color:'#fff8dc';
   c.lineWidth=(i%2?4:9)*(1-u)+.5;
   c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke();
  }
 }
 if(front&&(low||air)){
  for(let i=0;i<20;i++){
   const u=(t*2.7+i*.618)%1,a=i*2.4+t*24;
   c.globalAlpha=strength*(1-u)*.85;c.fillStyle=low?'#ffce94':'#b2f6ff';
   c.fillRect(Math.cos(a)*(reach+u*50),-(low?60:230)*u-10,3+i%5,2+i%3);
  }
 }
 c.restore();
}
