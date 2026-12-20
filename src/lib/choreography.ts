// Stage coordinates, mirrored at the caster. Each fragment follows the skill clock.
type Brush=CanvasRenderingContext2D;
const clip=(x:number)=>Math.max(0,Math.min(1,x));
const {sin,cos,PI}=Math;
function facet(c:Brush,color:string,...points:number[]){
 c.fillStyle=color;c.beginPath();c.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
 c.closePath();c.fill();
}
function shard(c:Brush,h:number,w:number,ice:boolean){
 const tip=h*.13;
 facet(c,ice?'#2660ac':'#a82760',-w,0,-w,-h*.6,tip,-h,w,-h*.4,w,0);
 facet(c,ice?'#64ccfa':'#ff699f',-w,-h*.6,tip,-h,0,0,-w,0);
 facet(c,'#eaffff',-w,-h*.6,tip,-h,-w*.58,-h*.51);
 facet(c,ice?'#acf6ff':'#ffdbd9',0,0,tip,-h,w,-h*.4);
}
export function choreography(c:Brush,k:string,t:number,sx:number,sy:number,tx:number,ty:number,dir:number,rich:boolean,portrait:()=>void){
 c.save();c.translate(sx,sy);c.scale(dir,1);
 const x=(tx-sx)*dir,y=ty-sy,fade=clip((1-t)*6),n=rich?20:11;
 c.globalAlpha=fade;
 if(k==='coaching'||k==='bitchLook'){
  c.save();c.translate(x,y);
  for(let i=-3;i<=3;i++){
   const h=(k==='coaching'?172:215)-cos(i*4)*46;
   const rise=clip(t*6-Math.abs(i)*.23),fall=clip((t-.72)*4);
   c.save();c.translate(i*(28+fall*26),-fall*85+fall*fall*117);
   c.rotate(i*(.12+fall*.45));shard(c,h*rise,22,true);c.restore();
  }
  c.restore();
 }else if(k==='hack'||k==='spy'){
  c.translate(x,y-166);
  for(let i=0;i<12;i++){
   const v=((t*1.6+i*.381)%1)*344-172;
   c.fillStyle=i%3?'#37f6ab':'#baffef';
   if(k==='hack'){
    for(let j=0;j<7;j++){
     c.globalAlpha=fade*(1-j/8);c.fillRect(i*17-99,v-j*12,6,3);
     c.fillRect(i*17-99+(j%2)*5,v-j*12,2,8);
    }
   }else{c.globalAlpha=fade*.6;c.fillRect(-94,v,188,2);}
  }
 }else if(k==='influencer'){
  for(let i=-1;i<=1;i++){
   const u=clip(t*2.1-Math.abs(i)*.16);
   c.save();c.translate(x+i*u*110,y-218-145*sin(u*PI)+235*u*u);
   c.rotate(i*u*.64-.13);c.scale(u,u);c.fillStyle='#fff4dc';c.fillRect(-36,-41,72,86);
   c.fillStyle='#612546';c.fillRect(-31,-36,62,60);
   c.save();c.beginPath();c.rect(-31,-36,62,60);c.clip();c.translate(0,83);c.scale(-1,1);portrait();c.restore();
   c.translate(25,21);c.scale(.53,.53);
   facet(c,'#ff577d',0,15,-21,-9,-21,-19,-9,-25,0,-16,10,-25,21,-19,21,-9);
   c.fillStyle='#fff';c.fillRect(-16,-18,7,5);c.restore();
  }
 }else if(k==='maniac'){
  for(let i=0;i<4;i++){
   const u=clip(t*1.65-i*.2);if(!u||u===1)continue;
   c.save();c.translate(62+(x-62)*u,-255-70*sin(u*PI)+i*24);
   c.scale(dir*(.4+u),.4+u);c.rotate(.19*sin(i*7));c.font='italic 900 48px sans-serif';
   c.strokeStyle='#4b141e';c.lineWidth=9;c.strokeText('HA!',0,0);c.fillStyle='#ffce50';c.fillText('HA!',0,0);c.restore();
  }
 }else if(['slash','scalpel','fakeNails','sniper'].includes(k)){
  c.translate(x,y-176);
  for(let j=0;j<3;j++){
   const u=clip((t-j*.21)*2.8);if(!u||u===1)continue;
   c.save();c.rotate(k==='sniper'?0:k==='scalpel'?.22+j*.21:j%2?-.88:.83);
   const end=185-350*(1-u)**3,start=-165+350*u*u;
   const w=sin(u*PI)*(k==='scalpel'?9:23);
   facet(c,k==='scalpel'?'#65f2ff':'#fa3575',start,12,10,-w,end,-12,0,w);
   facet(c,'#fffde4',start,12,0,-w*.4,end,-12,0,w*.35);c.restore();
  }
 }
 for(let i=0;i<n;i++){
  const u=clip(t*1.52-(i%7)*.09);if(!u||u>=1)continue;
  const r=sin(i*71),v=cos(i*13),a=i*2.4+u*4;
  c.save();c.globalAlpha=fade*sin(PI*u);
  if(['rage','flex','sigma','coffee','fiveMinutes','royal'].includes(k)){
   const gold=k==='royal'||k==='rage'||k==='coffee';
   c.translate(cos(a)*118,-u*(330+60*r));c.rotate(.38*sin(a));
   if(k==='coffee'||k==='rage'){
    c.fillStyle=gold?'#ffba47':'#fff';c.fillRect(-5,-6,11,12);c.fillStyle='#fffbd2';c.fillRect(-4,-6,6,5);
   }else{facet(c,k==='fiveMinutes'?'#ff72ce':gold?'#ffe486':'#ff6626',-9,11,0,-65-25*r,8,2,0,29);facet(c,'#fff3bd',-4,9,0,-32,4,0);}
  }else if(['breath','perfume','smoke','pills'].includes(k)){
   c.translate(60+(x-60)*u+r*65*u,-259+(90+y)*u+v*113*u);
   c.rotate(a);
   if(k==='pills'){c.fillStyle='#fff';c.fillRect(-11,-5,22,10);c.fillStyle='#ee4963';c.fillRect(-11,-5,11,10);}
   else if(k==='perfume'){facet(c,'#ffbbec',0,-16,4,-4,12,0,4,3,0,16,-3,3,-12,0,-3,-4);}
   else{c.fillStyle=k==='smoke'?'#b4b1ce':'#aada36';c.globalAlpha*=.48;const s=9+u*19;c.fillRect(-s,-s*.7,s*2,s*1.4);c.fillRect(-s*.7,-s,s*1.4,s*2);c.fillStyle='#fff';c.fillRect(-s*.6,-s*.7,s*.7,4);}
  }else if(['michael','lovers','tyson','monkey','mausig','footlick'].includes(k)){
   c.translate(x+r*180*u,-9-(60+45*v)*4*u*(1-u));c.rotate(a);
   if(k==='lovers'||k==='footlick'){facet(c,'#ff5079',0,10,-10,-2,-6,-9,0,-5,6,-9,10,-2);}
   else if(k==='michael'){facet(c,'#ffbf2c',-18,9,9,-12,18,9);c.fillStyle='#af561d';c.fillRect(4,0,5,5);}
   else shard(c,16,6,false);
  }else if(['slash','scalpel','fakeNails','sniper','coaching','bitchLook'].includes(k)){
   c.translate(x+r*164*u,y-130+v*145*u+102*u*u);c.rotate(a);shard(c,21,5,!['slash','fakeNails'].includes(k));
  }else if(k==='money'){
   c.translate(x+135*r*u,y-225+v*80+204*u*u);c.rotate(a);
   c.fillStyle='#f7cd53';c.fillRect(-9,-9,18,18);c.fillStyle='#91521a';c.fillRect(-3,-6,5,12);
  }
  c.restore();
 }
 c.restore();
}
