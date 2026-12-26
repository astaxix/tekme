import type {Point,Town} from './town';
import {festive,season} from './season';

// Everything that moves in the town but never touches a save: traffic, the train, sky and season.
type Ctx=CanvasRenderingContext2D;
type Car=Point&{from:number;to:number;t:number;d:number;speed:number;color:string;van:boolean;angle:number;lane:number;honk:number};
export type View={x:(x:number)=>number;y:(y:number)=>number;scale:number;width:number;height:number;dark:number;time:number;calm:boolean};
const paints=['#c93b35','#2f6fb3','#e9e6df','#2b2e38','#8d99a6','#d9a72f','#3d7a55','#f4f4f0'];
const rand=(n:number)=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const near=(v:View,p:Point,pad:number)=>{const x=v.x(p.x),y=v.y(p.y);return x>-pad&&y>-pad&&x<v.width+pad&&y<v.height+pad};
// The clock drives the train, so everyone in a group sees it at the same crossing.
const LAP=95000,HALT=9;
export class TownLife{
 cars:Car[]=[];
 private rail:Point[];private marks:number[]=[0];private stop=0;
 private stacks:Point[]=[];private glints:Point[]=[];
 private cloud?:HTMLCanvasElement;private dust:(Point&{at:number})[]=[];
 private stalls:(Point&{n:number})[]=[];
 constructor(private town:Town){
  this.rail=[];
  // The through line comes in pieces that share their end points.
  let line=town.data.rails[0];
  for(let i=0;i<town.data.rails.length;i++){
   const before=town.data.rails.find(r=>r!==line&&r.at(-2)===line[0]&&r.at(-1)===line[1]);
   if(!before)break;
   line=[...before,...line.slice(2)];
  }
  for(let i=0;i+1<line.length;i+=2)this.rail.push({x:line[i]/10,y:line[i+1]/10});
  for(let i=1;i<this.rail.length;i++)this.marks.push(this.marks[i-1]+Math.hypot(this.rail[i].x-this.rail[i-1].x,this.rail[i].y-this.rail[i-1].y));
  const station=town.place('bahnhof')!;let best=Infinity;
  for(let s=0;s<this.marks.at(-1)!;s+=4){const p=this.along(s),d=Math.hypot(p.x-station.x,p.y-station.y);if(d<best){best=d;this.stop=s}}
  town.data.buildings.forEach((b,i)=>{
   if(b[0]!=='h'||i%5)return;
   let x=0,y=0,n=0;for(let k=2;k+1<b.length;k+=2){x+=Number(b[k]);y+=Number(b[k+1]);n++}
   this.stacks.push({x:x/n/10,y:y/n/10-9});
  });
  // Market stalls stand around the tree wherever they leave the way free.
  if(festive()){
   const c=town.place('markt')!.entry,near=town.around(c,90),clear=(x:number,y:number)=>near.every(i=>town.links[i].every(l=>{
    const a=town.nodes[i],b=town.nodes[l.to],t=Math.max(0,Math.min(1,((x-a.x)*(b.x-a.x)+(y-a.y)*(b.y-a.y))/(l.d*l.d||1)));
    return Math.hypot(a.x+(b.x-a.x)*t-x,a.y+(b.y-a.y)*t-y)>town.data.kinds[l.kind][1]/2+2.2;
   }));
   for(let r=9;r<48&&this.stalls.length<7;r+=3)for(let k=0;k<24&&this.stalls.length<7;k++){
    const x=c.x+Math.cos(k/24*Math.PI*2)*r,y=c.y+Math.sin(k/24*Math.PI*2)*r;
    if(this.stalls.some(s=>Math.hypot(s.x-x,(s.y-y)*1.3)<8.5)||Math.hypot(x-c.x-6,y-c.y+3)<6||!clear(x,y))continue;
    if([-4,-2,0,2,4].every(u=>[-5,-3,-1,1].every(v=>town.free(x+u,y+v))))this.stalls.push({x,y,n:this.stalls.length});
   }
   for(const s of this.stalls)for(let v=-2;v<=0;v++)for(let u=-3;u<=3;u++)town.grid[Math.floor(s.y+v)*town.w+Math.floor(s.x+u)]|=1;
  }
  for(const w of town.data.water)for(let i=1;i+3<w.length;i+=2){
   const ax=w[i]/10,ay=w[i+1]/10,bx=w[i+2]/10,by=w[i+3]/10,n=Math.floor(Math.hypot(bx-ax,by-ay)/7);
   for(let k=0;k<n;k++)this.glints.push({x:ax+(bx-ax)*k/n,y:ay+(by-ay)*k/n});
  }
 }
 private along(s:number):Point&{angle:number}{
  const m=this.marks;s=Math.max(0,Math.min(m.at(-1)!-.01,s));
  let i=1;while(m[i]<=s)i++;
  const a=this.rail[i-1],b=this.rail[i],t=(s-m[i-1])/(m[i]-m[i-1]);
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,angle:Math.atan2(b.y-a.y,b.x-a.x)};
 }
 // Distance of the locomotive along the line, or undefined while no train is due.
 train(now=Date.now()){
  const t=now%LAP/1000,end=this.marks.at(-1)!+90,speed=42,brake=5,slow=speed*brake/2;
  const back=Math.floor(now/LAP)%2===1,at=(back?this.marks.at(-1)!-this.stop:this.stop)+36,arrive=(at-slow)/speed;
  let s:number;
  if(t<arrive)s=t*speed;
  else if(t<arrive+brake){const u=t-arrive;s=at-slow+speed*u-speed*u*u/(2*brake)}
  else if(t<arrive+brake+HALT)s=at;
  else{const u=t-arrive-brake-HALT;s=u<brake?at+speed*u*u/(2*brake):at+slow+speed*(u-brake)}
  if(s>end)return;
  return {s,back};
 }
 /** Metres from a point to the nearest coach. */
 trainDistance(p:Point){
  const run=this.train();if(!run)return Infinity;
  const end=this.marks.at(-1)!;let best=Infinity;
  for(let k=0;k<4;k++){const far=run.s-9-k*19;if(far<0||far>end)continue;const q=this.along(run.back?end-far:far);best=Math.min(best,Math.hypot(q.x-p.x,q.y-p.y))}
  return best;
 }
 private drivable(i:number,from=-1){return this.town.links[i].filter(l=>l.kind>=1&&l.kind<=5&&l.to!==from)}
 private spawn(me:Point){
  const ring=this.town.around(me,260).filter(i=>Math.hypot(this.town.nodes[i].x-me.x,this.town.nodes[i].y-me.y)>110&&this.drivable(i).length);
  if(!ring.length)return;
  const from=ring[Math.floor(Math.random()*ring.length)],ways=this.drivable(from),l=ways[Math.floor(Math.random()*ways.length)],p=this.town.nodes[from],q=this.town.nodes[l.to];
  this.cars.push({...p,from,to:l.to,t:0,d:l.d,speed:0,color:paints[Math.floor(Math.random()*paints.length)],van:Math.random()<.2,angle:Math.atan2(q.y-p.y,q.x-p.x),lane:1.5,honk:0});
 }
 step(dt:number,me:Point,walkers:Point[]){
  if(this.cars.length<11)this.spawn(me);
  for(let i=this.cars.length-1;i>=0;i--){
   const c=this.cars[i];
   if(Math.hypot(c.x-me.x,c.y-me.y)>340){this.cars.splice(i,1);continue}
   const ux=Math.cos(c.angle),uy=Math.sin(c.angle);
   const ahead=(p:Point,reach:number)=>{const x=p.x-c.x,y=p.y-c.y,f=x*ux+y*uy;return f>0&&f<reach&&Math.abs(x*uy-y*ux)<2.2};
   const person=walkers.some(p=>ahead(p,10)),queue=this.cars.some(o=>o!==c&&ahead(o,9)&&Math.cos(o.angle-c.angle)>0);
   if(person&&c.speed>4)c.honk=1.1;
   c.honk=Math.max(0,c.honk-dt);
   c.speed+=((person||queue?0:11)-c.speed)*Math.min(1,dt*(person||queue?7:1.4));
   c.t+=c.speed*dt;
   while(c.t>=c.d){
    c.t-=c.d;
    let ways=this.drivable(c.to,c.from);if(!ways.length)ways=this.drivable(c.to);
    if(!ways.length){c.t=0;break}
    const l=ways[Math.floor(Math.random()*ways.length)];c.from=c.to;c.to=l.to;c.d=l.d;
   }
   const a=this.town.nodes[c.from],b=this.town.nodes[c.to],dir=Math.atan2(b.y-a.y,b.x-a.x),t=Math.min(1,c.t/c.d);
   c.angle+=Math.atan2(Math.sin(dir-c.angle),Math.cos(dir-c.angle))*Math.min(1,dt*7);
   // Keep right.
   const x=a.x+(b.x-a.x)*t-Math.sin(c.angle)*c.lane,y=a.y+(b.y-a.y)*t+Math.cos(c.angle)*c.lane,pull=Math.min(1,dt*9);
   c.x+=(x-c.x)*pull;c.y+=(y-c.y)*pull;
  }
 }
 kick(p:Point,time:number){this.dust.push({x:p.x+Math.random()-.5,y:p.y,at:time});if(this.dust.length>24)this.dust.shift()}
 // Flat things under every figure.
 ground(g:Ctx,v:View){
  g.lineCap='round';
  if(v.dark<.8)for(let i=0;i<this.glints.length;i++){
   const p=this.glints[i];if(!near(v,p,10))continue;
   const a=Math.sin(v.time*1.6+i*2.3);if(a<.2)continue;
   g.strokeStyle='rgba(235,250,255,'+(a-.2)*.55*(1-v.dark)+')';g.lineWidth=1.3;g.beginPath();g.moveTo(v.x(p.x)-v.scale*.6,v.y(p.y));g.lineTo(v.x(p.x)+v.scale*.6,v.y(p.y));g.stroke();
  }
  for(const p of this.dust){
   const a=(v.time-p.at)/.5;if(a>1||a<0)continue;
   g.fillStyle='rgba(235,222,200,'+.4*(1-a)+')';g.beginPath();g.arc(v.x(p.x),v.y(p.y)-a*4,v.scale*(.3+a*.8),0,7);g.fill();
  }
 }
 // Solid things that sort with the figures by their south edge.
 solids(v:View):{y:number;paint:(g:Ctx)=>void}[]{
  const list:{y:number;paint:(g:Ctx)=>void}[]=[];
  for(const c of this.cars)if(near(v,c,60))list.push({y:c.y+1,paint:g=>this.car(g,v,c)});
  const run=this.train();
  if(run)for(let k=3;k>=0;k--){
   const end=this.marks.at(-1)!,far=run.s-9-k*19,at=run.back?end-far:far;if(at<0||at>end)continue;
   const p=this.along(at);if(near(v,p,140))list.push({y:p.y,paint:g=>this.coach(g,v,p,k)});
  }
  const tree=this.town.place('markt');
  for(const s of this.stalls)if(near(v,s,90))list.push({y:s.y,paint:g=>this.stall(g,v,s)});
  if(festive()&&tree&&near(v,tree.entry,120)){const p={x:tree.entry.x+6,y:tree.entry.y-3};list.push({y:p.y,paint:g=>this.fir(g,v,p)})}
  return list;
 }
 slab(g:Ctx,v:View,p:Point,angle:number,length:number,width:number,low:number,high:number,side:string,top:string,s=v.scale){
  // Stacked outlines give the body its height in the town's oblique view.
  for(let h=low;h<=high;h+=1.6/s){
   g.setTransform(this.base,0,0,this.base,0,0);g.translate(v.x(p.x),v.y(p.y)-h*s);g.rotate(angle);
   g.fillStyle=h+1.6/s>high?top:side;g.beginPath();g.roundRect(-length/2*s,-width/2*s,length*s,width*s,Math.min(width*.28,1)*s);g.fill();
  }
 }
 base=1;
 private car(g:Ctx,v:View,c:Car){
  // Figures are drawn larger than life, so cars grow a little, too.
  const s=v.scale*1.45,L=c.van?5.6:4.6,W=2.1;
  g.save();
  g.fillStyle='#120a1c59';g.translate(v.x(c.x)+s*.4,v.y(c.y)+s*.35);g.rotate(c.angle);g.fillRect(-L/2*s,-W/2*s,L*s,W*s);
  this.slab(g,v,c,c.angle,L,W,.3,c.van?1.5:.95,'#1a1522',c.color,s);
  this.slab(g,v,c,c.angle,L-.1,W-.1,.35,c.van?1.4:.85,c.color,c.color,s);
  const back=c.van?-.35:-.25,roof={x:c.x+Math.cos(c.angle)*back*1.45,y:c.y+Math.sin(c.angle)*back*1.45};
  this.slab(g,v,roof,c.angle,c.van?4.2:2.7,W-.35,c.van?1.5:.95,c.van?2.3:1.6,'#26334a',c.color,s);
  g.setTransform(this.base,0,0,this.base,0,0);
  g.translate(v.x(c.x),v.y(c.y)-.8*s);g.rotate(c.angle);
  if(v.dark>.25){
   const beam=g.createLinearGradient(L/2*s,0,(L/2+11)*s,0);beam.addColorStop(0,'rgba(255,240,190,'+.5*v.dark+')');beam.addColorStop(1,'rgba(255,240,190,0)');
   g.fillStyle=beam;g.beginPath();g.moveTo(L/2*s,-.7*s);g.lineTo((L/2+11)*s,-3.6*s);g.lineTo((L/2+11)*s,3.6*s);g.lineTo(L/2*s,.7*s);g.fill();
  }
  g.fillStyle='#fff3c4';for(const k of [-.7,.7])g.fillRect((L/2-.25)*s,(k-.22)*s,.3*s,.44*s);
  g.fillStyle=c.speed<3?'#ff3b30':'#9c2222';for(const k of [-.7,.7])g.fillRect(-L/2*s,(k-.25)*s,.28*s,.5*s);
  g.restore();
  if(c.honk>0){g.font='900 13px Tekme,sans-serif';g.textAlign='center';g.lineWidth=3.5;g.strokeStyle='#1b1226';g.fillStyle='#ffe07a';const y=v.y(c.y)-3.4*s-(1.1-c.honk)*9;g.strokeText('TÜÜT!',v.x(c.x),y);g.fillText('TÜÜT!',v.x(c.x),y)}
 }
 private coach(g:Ctx,v:View,p:Point&{angle:number},k:number){
  const s=v.scale;
  g.save();
  g.fillStyle='#120a1c55';g.translate(v.x(p.x)+s*.7,v.y(p.y)+s*.6);g.rotate(p.angle);g.fillRect(-9*s,-1.6*s,18*s,3.2*s);
  this.slab(g,v,p,p.angle,18.2,3.2,.4,3.4,'#a81e22','#d8d9dc');
  this.slab(g,v,p,p.angle,18.2,3.25,1.7,2.6,v.dark>.3?'#ffe29a':'#25324a',v.dark>.3?'#ffe29a':'#25324a');
  this.slab(g,v,p,p.angle,18.2,3.2,2.7,3.5,'#c5262b','#dfe1e4');
  g.setTransform(this.base,0,0,this.base,0,0);g.translate(v.x(p.x),v.y(p.y)-3.5*s);g.rotate(p.angle);
  g.fillStyle='#c5262b';g.fillRect(-9*s,-.45*s,18*s,.9*s);g.fillStyle='#8d9299';for(const x of [-5,0,5])g.fillRect((x-.8)*s,-1*s,1.6*s,2*s);
  if(k===0||k===3){g.fillStyle='#fff6cf';g.fillRect((k?-9:8.7)*s,-1.2*s,.4*s,2.4*s)}
  g.restore();
 }
 private stall(g:Ctx,v:View,p:Point&{n:number}){
  const s=v.scale,name=['Glühwein','Mandeln','Bratwurst','Lebkuchen','Crêpes','Punsch','Sterne'][p.n],hue=['#b8322c','#2f6b45','#a8762c'][p.n%3];
  g.save();g.translate(v.x(p.x),v.y(p.y));g.scale(s,s);
  g.fillStyle='#120a1c55';g.fillRect(-3.2,-.8,7.2,1.6);
  g.fillStyle='#5b3b29';g.fillRect(-3,-4.2,6,4.2);g.fillStyle=v.dark>.2?'#ffcf7a':'#3a2620';g.fillRect(-2.7,-3.9,5.4,2.2);
  // Goods and the seller behind the counter.
  g.fillStyle='#e2b083';g.beginPath();g.arc(-.9,-3,.55,0,7);g.fill();g.fillStyle='#fff';g.fillRect(-1.4,-3.75,1,.4);g.fillStyle='#3f4a6a';g.fillRect(-1.5,-2.5,1.2,.8);
  for(let i=0;i<4;i++){g.fillStyle=['#d9a04a','#8a4b2c','#c9463a','#f0d9a8'][(i+p.n)%4];g.beginPath();g.arc(.4+i*.62,-1.95,.3,0,7);g.fill()}
  g.fillStyle='#8a5c3c';g.fillRect(-3.1,-1.75,6.2,.4);g.fillStyle='#6d4630';g.fillRect(-3,-1.35,6,1.35);
  g.fillStyle='#4a2f22';for(let i=-2;i<3;i++)g.fillRect(i*1.2,-1.3,.12,1.3);
  g.strokeStyle='#1d1420';g.lineWidth=.16;
  for(let i=0;i<6;i++){g.fillStyle=i%2?'#f6ead6':hue;g.beginPath();g.moveTo(-3.5+i*1.17,-4);g.lineTo(-2.33+i*1.17,-4);g.lineTo(-1.86+i*.93,-6);g.lineTo(-2.8+i*.93,-6);g.closePath();g.fill();g.beginPath();g.arc(-2.92+i*1.17,-4,.58,0,Math.PI);g.fill()}
  if(season()==='winter'){g.fillStyle='#f7faff';g.beginPath();g.roundRect(-2.95,-6.3,5.9,.75,.35);g.fill()}
  g.font='900 .95px Tekme,sans-serif';g.textAlign='center';g.textBaseline='middle';const w=g.measureText(name).width+.7;
  g.fillStyle='#2a1c2e';g.fillRect(-w/2,-7.75,w,1.35);g.fillStyle='#ffe3a6';g.fillText(name,0,-7.05);
  for(let i=0;i<8;i++){const on=v.calm||Math.sin(v.time*4+i*1.7+p.n)>-.4;g.fillStyle=on?['#ffd75e','#ff6b5a','#7fd8ff','#8df0a8'][i%4]:'#6a5140';g.beginPath();g.arc(-3.1+i*.89,-3.25+Math.sin(i*1.4)*.12,.17,0,7);g.fill()}
  if(v.dark>.2){const l=g.createRadialGradient(0,-1.5,0,0,-1.5,8);l.addColorStop(0,'rgba(255,190,100,'+.4*v.dark+')');l.addColorStop(1,'rgba(255,160,80,0)');g.globalCompositeOperation='lighter';g.fillStyle=l;g.fillRect(-8,-9,16,15)}
  g.restore();
  if(p.n%3===0&&!v.calm)for(let k=0;k<3;k++){const a=(v.time*.4+k/3)%1;g.fillStyle='rgba(240,236,244,'+.35*(1-a)+')';g.beginPath();g.arc(v.x(p.x+1.4+Math.sin(a*5)*.4),v.y(p.y-2.4-a*5),s*(.25+a*.7),0,7);g.fill()}
 }
 private fir(g:Ctx,v:View,p:Point){
  const x=v.x(p.x),y=v.y(p.y),s=v.scale;
  g.fillStyle='#120a1c60';g.beginPath();g.ellipse(x,y,3.4*s,1.2*s,0,0,7);g.fill();
  g.fillStyle='#5a3a24';g.fillRect(x-.4*s,y-1.6*s,.8*s,1.7*s);
  for(let i=0;i<4;i++){
   const w=(3.7-i*.8)*s,b=y-(1.2+i*2.5)*s;
   g.fillStyle=['#1d4d33','#235c3c','#2a6b45','#31794e'][i];g.beginPath();g.moveTo(x-w,b);g.quadraticCurveTo(x,b+.9*s,x+w,b);g.lineTo(x,b-4.2*s);g.fill();
   for(let k=0;k<5-i;k++){
    const lx=x-w*.75+w*1.5*(k+.5)/(5-i),ly=b-.5*s-(k%2)*.8*s,on=v.calm||Math.sin(v.time*3+i*2+k*1.7)>-.3;
    g.fillStyle=on?['#ffd75e','#ff6b5a','#7fd8ff'][(i+k)%3]:'#7a5a3a';g.beginPath();g.arc(lx,ly,.34*s,0,7);g.fill();
    if(on&&v.dark>.2){g.globalAlpha=.3*v.dark;g.beginPath();g.arc(lx,ly,1.1*s,0,7);g.fill();g.globalAlpha=1}
   }
  }
  g.fillStyle='#ffe27a';g.font='900 '+2.6*s+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('★',x,y-13.3*s);
 }
 // Smoke, birds, clouds and the season drift above the roofs.
 sky(g:Ctx,v:View){
  const now=season();
  if(now==='winter'||now==='autumn')for(let i=0;i<this.stacks.length;i++){
   const p=this.stacks[i];if(!near(v,p,60))continue;
   for(let k=0;k<4;k++){
    const a=v.calm?k/4:(v.time*.16+k/4+rand(i))%1;
    g.fillStyle='rgba(226,224,232,'+.3*(1-a)*Math.min(1,a*6)+')';g.beginPath();g.arc(v.x(p.x+a*a*6),v.y(p.y-a*8),v.scale*(.5+a*1.7),0,7);g.fill();
   }
  }
  if(v.dark<.6){
   const c=this.cloud??=puff(),size=190;g.globalAlpha=.2*(1-v.dark);
   for(let i=0;i<14;i++){
    const speed=v.calm?0:v.time*3.2,x=(rand(i)*2900+speed)%2900-400,y=rand(i+50)*(this.town.h+200)-200;
    const px=v.x(x),py=v.y(y),w=size*v.scale*(.7+rand(i+9)*.6);
    if(px<v.width&&py<v.height&&px+w>0&&py+w*.6>0)g.drawImage(c,px,py,w,w*.6);
   }
   g.globalAlpha=1;
   // One flock crosses the screen now and then.
   const t=v.time%38;
   if(!v.calm&&t<9)for(let i=0;i<7;i++){
    const x=-60+t/9*(v.width+160)-Math.abs(i-3)*17,y=v.height*(.25+.4*rand(Math.floor(v.time/38)))+(i-3)*13-t*9,f=Math.sin(v.time*11+i)*4;
    g.strokeStyle='#1d1a28cc';g.lineWidth=2;g.beginPath();g.moveTo(x-6,y-f);g.lineTo(x,y);g.lineTo(x-6+1,y+f+1);g.stroke();
   }
  }
  // Snow and rain belong to the weather. Leaves and petals fall here.
  if(now==='summer'||now==='winter'||v.calm)return;
  const flakes=26,w=v.width+40,h=v.height+40,ox=v.x(0),oy=v.y(0);
  for(let i=0;i<flakes;i++){
   const depth=.5+rand(i+7),wind=22;
   const x=(((rand(i)*w+ox*depth+Math.sin(v.time*.8+i)*14+v.time*wind)%w)+w)%w-20,y=(((rand(i+300)*h+oy*depth+v.time*34*depth)%h)+h)%h-20;
   g.save();g.translate(x,y);g.rotate(v.time*2+i);g.fillStyle=now==='spring'?'#ffc8dd':['#d8872f','#b9502a','#e2b13c'][i%3];g.beginPath();g.ellipse(0,0,4*depth,1.9*depth,0,0,7);g.fill();g.restore();
  }
 }
}
function puff(){
 const c=document.createElement('canvas');c.width=256;c.height=154;const g=c.getContext('2d')!;
 for(const [x,y,r] of [[80,85,62],[140,65,58],[185,90,52],[120,100,50]]){const s=g.createRadialGradient(x,y,0,x,y,r);s.addColorStop(0,'#141a33');s.addColorStop(1,'#141a3300');g.fillStyle=s;g.fillRect(0,0,256,154)}
 return c;
}
