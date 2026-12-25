// Weather, light and wet ground for arenas and story scenes. Every position is a pure
// function of time, so nothing is allocated per frame and replays look identical.
export type Mood='clear'|'rain'|'storm'|'snow'|'fog'|'dusk'|'night'|'ember'|'neon'|'glitch'|'holy';
type C=CanvasRenderingContext2D;
const tau=Math.PI*2;
const rnd=(n:number)=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
// Multiply colour, additive glow and its strength.
const grades:Record<Mood,[string,string,number]|undefined>={
 clear:undefined,rain:['#7d8db0','#28508c',.18],storm:['#59648f','#3c4fb4',.2],snow:['#a9bede','#7fb4ff',.14],fog:['#a3a9b8','#9fb0c4',.26],
 dusk:['#e8a58c','#ff6a3c',.2],night:['#5d68a8','#2b3da0',.2],ember:['#c98570','#ff3c14',.24],neon:['#8f76c4','#d8249c',.2],glitch:['#7ba3a6','#0fbfae',.16],holy:['#dcc79e','#ffc860',.24]
};
const wet=new Set<Mood>(['rain','storm','neon','snow']);
export const reflection=(mood:Mood)=>mood==='rain'||mood==='storm'?.34:mood==='neon'?.26:mood==='snow'?.14:.12;
export const isWet=(mood:Mood)=>wet.has(mood);

/** Colour grade, painted once into a cached stage. */
export function grade(c:C,w:number,h:number,mood:Mood){
 const tone=grades[mood];if(!tone)return;
 const [shade,glow,strength]=tone;
 c.save();c.globalCompositeOperation='multiply';c.fillStyle=shade;c.fillRect(0,0,w,h);
 c.globalCompositeOperation='screen';c.globalAlpha=strength;
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,glow);g.addColorStop(.75,'#000');
 c.fillStyle=g;c.fillRect(0,0,w,h);c.restore();
}
/** Light shafts and lightning behind the fighters. */
export function behind(c:C,w:number,h:number,t:number,mood:Mood){
 if(mood==='holy'||mood==='dusk'||mood==='night'){
  const tone=mood==='night'?'#7f9cff':mood==='dusk'?'#ff9a55':'#ffdf94';
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<4;i++){
   const x=w*(.1+i*.26)+Math.sin(t*.17+i*2)*w*.03,spread=w*(.05+.03*(i%2)),lean=w*.17;
   const g=c.createLinearGradient(0,0,0,h*.84);g.addColorStop(0,tone);g.addColorStop(1,'#000');
   c.globalAlpha=(mood==='holy'?.2:.11)*(.7+.3*Math.sin(t*.5+i*1.9));c.fillStyle=g;
   c.beginPath();c.moveTo(x,0);c.lineTo(x+spread,0);c.lineTo(x+spread*2.5-lean,h*.84);c.lineTo(x-lean,h*.84);c.fill();
  }
  c.restore();
 }
 if(mood==='storm'){
  const cycle=Math.floor(t/5.3),at=t-cycle*5.3-1-rnd(cycle)*3;
  if(at<0||at>.5)return;
  const power=(1-at/.5)*(at>.09&&at<.15?.15:1);
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=power*.38;c.fillStyle='#93a8ff';c.fillRect(0,0,w,h);
  c.globalAlpha=power;c.lineJoin='round';
  for(const [width,color] of [[h*.014,'#5a74ff'],[h*.004,'#fff']] as const){
   let x=w*(.15+.7*rnd(cycle+9)),y=0;c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);
   for(let i=0;i<9;i++){x+=(rnd(cycle*13+i)-.5)*w*.07;y+=h*.055;c.lineTo(x,y);}
   c.stroke();
  }
  c.restore();
 }
}
/** Rain, snow, haze and sparks in front of the lens. */
export function before(c:C,w:number,h:number,t:number,mood:Mood,low=false){
 const part=low?.45:1;
 c.save();
 if(mood==='rain'||mood==='storm'){
  const heavy=mood==='storm';
  for(let layer=0;layer<2;layer++){
   const n=Math.round((heavy?85:58)*part),len=h*(layer?.085:.045),lean=heavy?.32:.16;
   c.strokeStyle=layer?'#dcebff':'#9fbbe0';c.globalAlpha=layer?.42:.32;c.lineWidth=Math.max(1,h*(layer?.0024:.0014));c.beginPath();
   for(let i=0;i<n;i++){
    const u=(t*(layer?2.3:1.5)*(.8+rnd(i)*.4)+rnd(i+50))%1,x=rnd(i+99+layer*40)*w*1.35-u*h*lean,y=u*h*1.15-len;
    c.moveTo(x,y);c.lineTo(x-len*lean,y+len);
   }
   c.stroke();
  }
  c.strokeStyle='#cfe3ff';c.lineWidth=Math.max(1,h*.0018);
  for(let i=0;i<26*part;i++){
   const u=(t*2.1+rnd(i+7))%1,k=Math.floor(t*2.1+rnd(i+7)),x=rnd(i*3+k*17)*w,y=h*(.8+.19*rnd(i*5+k*11));
   c.globalAlpha=.5*(1-u);c.beginPath();c.ellipse(x,y,h*.022*u,h*.006*u,0,0,tau);c.stroke();
  }
 }else if(mood==='snow'){
  c.fillStyle='#f4f9ff';
  for(let i=0;i<110*part;i++){
   const near=i%5===0,u=(t*(near?.17:.085)*(.7+rnd(i)*.6)+rnd(i+20))%1,r=h*(near?.0062:.0026)*(1+rnd(i+3));
   c.globalAlpha=near?.6:.8;c.beginPath();c.arc((rnd(i+60)*1.1-.05)*w+Math.sin(t*.8+i)*w*.018,u*h*1.05,r,0,tau);c.fill();
  }
 }else if(mood==='fog'){
  for(let i=0;i<5;i++){
   const span=w*.75,x=((t*(.012+i*.004)+i*.31)%1.5-.35)*w,y=h*(.62+.075*i);
   const g=c.createRadialGradient(x,y/.22,0,x,y/.22,span*.6);g.addColorStop(0,'#dfe6f0');g.addColorStop(1,'#dfe6f000');
   c.save();c.scale(1,.22);c.globalAlpha=.24;c.fillStyle=g;c.fillRect(x-span,y/.22-span,span*2,span*2);c.restore();
  }
 }else if(mood==='ember'||mood==='holy'||mood==='night'){
  c.globalCompositeOperation='lighter';
  const tones=mood==='ember'?['#ff7a2c','#ffc65e']:mood==='holy'?['#ffe9ab','#fff']:['#c9f26e','#8fdc6b'];
  for(let i=0;i<(mood==='night'?14:46)*part;i++){
   const u=(t*(mood==='ember'?.16:.05)*(.6+rnd(i))+rnd(i+8))%1,r=h*(.002+.0035*rnd(i+4));
   const x=rnd(i+31)*w+Math.sin(t*1.3+i*2)*w*.02,y=mood==='night'?h*(.45+.4*rnd(i+70)+.04*Math.sin(t*.9+i)):h*(1.02-u*1.05);
   const a=mood==='night'?Math.max(0,Math.sin(t*1.4+i*2.4)):Math.sin(u*Math.PI);
   c.fillStyle=tones[i%2];c.globalAlpha=a*.2;c.beginPath();c.arc(x,y,r*3.4,0,tau);c.fill();
   c.globalAlpha=a*.95;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
 }else if(mood==='neon'){
  c.globalCompositeOperation='lighter';
  for(const [x,color,speed] of [[0,'#ff2d9b',2.3],[w,'#24c7ff',3.1]] as const){
   const flicker=.17+.05*Math.sin(t*speed)+(rnd(Math.floor(t*14)+x)>.95?-.1:0);
   const g=c.createRadialGradient(x,h*.4,0,x,h*.4,w*.42);g.addColorStop(0,color);g.addColorStop(1,color+'00');
   c.globalAlpha=flicker;c.fillStyle=g;c.fillRect(0,0,w,h);
  }
 }else if(mood==='glitch'){
  c.globalAlpha=.12;c.fillStyle='#021a1a';
  for(let y=(t*40)%6;y<h;y+=6)c.fillRect(0,y,w,2);
  const k=Math.floor(t*9);
  if(rnd(k)>.72){
   c.globalCompositeOperation='lighter';
   for(let i=0;i<5;i++){c.globalAlpha=.16;c.fillStyle=['#ff2d6e','#1fffe0','#fff'][i%3];c.fillRect(rnd(k+i)*w*.7,rnd(k*3+i)*h,w*(.1+.4*rnd(k+i*7)),h*(.004+.016*rnd(k+i*5)));}
  }
 }
 c.restore();
}

/** Mirrors the picture above the floor line onto wet or polished ground. */
export class Mirror{
 private canvas?:HTMLCanvasElement;private mask?:CanvasGradient;
 draw(c:C,source:HTMLCanvasElement,w:number,h:number,floor:number,t:number,mood:Mood){
  const depth=h-floor;if(depth<8)return;
  const tw=Math.min(560,Math.ceil(w/2)),th=Math.max(8,Math.ceil(depth*tw/w));
  if(!this.canvas||this.canvas.width!==tw||this.canvas.height!==th){
   this.canvas??=document.createElement('canvas');this.canvas.width=tw;this.canvas.height=th;
   this.mask=undefined;
  }
  const m=this.canvas.getContext('2d')!,ky=source.height/h;
  m.globalCompositeOperation='copy';m.setTransform(1,0,0,-1,0,th);
  // Compressed so legs and torso both land in the narrow strip of ground.
  m.drawImage(source,0,(floor-depth*2.1)*ky,source.width,depth*2.1*ky,0,0,tw,th);
  m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='destination-in';
  if(!this.mask){this.mask=m.createLinearGradient(0,0,0,th);this.mask.addColorStop(0,'#000');this.mask.addColorStop(1,'#0000');}
  m.fillStyle=this.mask;m.fillRect(0,0,tw,th);
  c.save();c.globalAlpha=reflection(mood);
  const rows=isWet(mood)?10:1;
  for(let i=0;i<rows;i++){
   const y=th*i/rows,shift=rows>1?Math.sin(t*3+i*1.25)*w*.0012*i:0;
   c.drawImage(this.canvas,0,y,tw,th/rows,shift,floor+depth*i/rows,w,depth/rows+.6);
  }
  c.restore();
 }
}
