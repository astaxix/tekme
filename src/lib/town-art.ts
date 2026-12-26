import type {Town,Point} from './town';
import {festive,season} from './season';

// Paints the real street map as a town, under snow in winter, seen from the south. Houses rise from their true footprints.
const TAU=Math.PI*2;
export const TILE=80;
type Ctx=CanvasRenderingContext2D;
type Rect={a:Point;u:Point;v:Point;long:number;short:number;fill:number};
type House={kind:string;xs:number[];ys:number[];h:number;rise:number;box:number[];rect:Rect;roof:string;wall:string;seed:number;south:number;sign?:string;tower?:boolean};
type Tree={x:number;y:number;r:number;look:number;south:number};
const rand=(n:number)=>{let t=Math.imul(n^(n>>>15),0x2c1b3c6d);t=Math.imul(t^(t>>>12),0x297a2d39);return ((t^(t>>>15))>>>0)/4294967296};
function tone(hex:string,k:number){
 const n=parseInt(hex.slice(1),16),f=(v:number)=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));
 return 'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')';
}
// Snow keeps some of the colour below, so streets and landmarks stay readable.
const snowy=season()==='winter';
const snow=(hex:string,k:number)=>{const n=parseInt(hex.slice(1),16),f=(v:number,to:number)=>Math.round(v+(to-v)*k).toString(16).padStart(2,'0');return '#'+f(n>>16,240)+f(n>>8&255,245)+f(n&255,252)};
const roofs=['#b8553a','#c4603c','#a94a35','#bd6a45','#9d4a3a','#b8553a','#c96b45','#5b5560','#6d5a55','#8a4a3c'];
const walls=['#f3e6cb','#efe0c0','#f7efdf','#e9cf9f','#e6d9c6','#f1d9b0','#dfe0dc','#e8c7a4'];
const ground:Record<string,string>={r:'#93a45c',f:'#c3a45f',m:'#92ab58',y:'#b7a07a',g:'#7f9c50',v:'#a08a4e',o:'#8ba254',c:'#aaa294',a:'#8d8276',e:'#c0ae8d',t:'#5d7a3f',b:'#7c9049',k:'#86a05e',w:'#a3bd6c',p:'#7fae55',l:'#8b8790',q:'#cbb799',s:'#d7bd85',u:'#7f9659'};
const landmark:Record<string,Partial<House>>={
 bahnhof:{roof:'#6a5a5c',wall:'#dba970',h:6,sign:'Bahnhof'},netto:{roof:'#a5483a',wall:'#f1ebe0',sign:'Netto'},rewe:{roof:'#8d8f98',wall:'#e8e4df',sign:'REWE'},
 schule:{roof:'#7b6f73',wall:'#e8c47c',h:6,sign:'Grundschule'},igs:{roof:'#c4643c',wall:'#f2cd55',h:7,sign:'IGS'},halle:{roof:'#7f8894',wall:'#e2dcd2',h:7,sign:'Wißberghalle'},
 villa:{roof:'#54505f',wall:'#f3dfb7',h:6.5},morchel:{roof:'#687789',wall:'#dfe6ea',sign:'Morchel'},hotel:{roof:'#96503e',wall:'#f2e3c7',h:6}
};
export class TownArt{
 private houses:House[]=[];private trees:Tree[]=[];
 private bins=new Map<number,{houses:House[];trees:Tree[]}>();
 private roads:{path:Path2D;kind:number;w:number;box:number[]}[]=[];
 private areas:{path:Path2D;code:string;box:number[];angle:number}[]=[];
 private labels:{text:string;x:number;y:number;angle:number;size:number}[]=[];
 private water:{path:Path2D;w:number}[]=[];private ponds:{path:Path2D;pool:boolean}[]=[];private rails:Path2D[]=[];
 lamps:Point[]=[];
 private stamps:HTMLCanvasElement[]=[];private grain?:CanvasPattern|null;
 private tiles=new Map<string,HTMLCanvasElement>();
 constructor(private town:Town){
  const d=town.data;
  for(const l of d.water)this.water.push({path:line(l,1),w:l[0]});
  for(const l of d.ponds)this.ponds.push({path:line(l,1,true),pool:!!l[0]});
  for(const l of d.rails)this.rails.push(line(l,0));
  for(const a of d.areas){
   const p=a as number[],xs=p.filter((_,i)=>i%2===1).map(v=>v/10),ys=p.filter((_,i)=>i>0&&i%2===0).map(v=>v/10);
   this.areas.push({path:line(p,1,true),code:String(a[0]),box:bounds(xs,ys),angle:axis(xs,ys)});
  }
  d.roads.forEach((r,n)=>{
   const xs=r.filter((_,i)=>i>1&&i%2===0).map(v=>v/10),ys=r.filter((_,i)=>i>1&&i%2===1).map(v=>v/10);
   this.roads.push({path:line(r,2),kind:r[0],w:d.kinds[r[0]][1],box:bounds(xs,ys)});
   if(r[0]>0&&r[0]<8){
    let carry=(n*13)%34;
    for(let i=0;i+1<xs.length;i++){
     const len=Math.hypot(xs[i+1]-xs[i],ys[i+1]-ys[i]);
     for(;carry<len;carry+=36){
      const t=carry/len,off=d.kinds[r[0]][1]/2+.9;
      this.lamps.push({x:xs[i]+(xs[i+1]-xs[i])*t-(ys[i+1]-ys[i])/len*off,y:ys[i]+(ys[i+1]-ys[i])*t+(xs[i+1]-xs[i])/len*off});
     }
     carry-=len;
    }
   }
  });
  this.roads.sort((a,b)=>b.kind-a.kind);
  this.name();
  d.buildings.forEach((b,i)=>this.houses.push(house(b,i)));
  for(const p of town.places){
   const look=landmark[p.id];
   let best:House|undefined,far=45;
   for(const o of this.houses){
    if(o.kind==='g')continue;
    const e=inside(o,p.x,p.y)?0:Math.hypot((o.box[0]+o.box[2])/2-p.x,(o.box[1]+o.box[3])/2-p.y);
    if(e<far){far=e;best=o}
   }
   if(best&&look)Object.assign(best,look);
   if(best&&p.id==='kirche')Object.assign(best,{kind:'k'});
  }
  for(const o of this.houses)if(o.kind==='k')Object.assign(o,{h:9,rise:5,roof:'#5d5866',wall:'#d9b98a',tower:true});
  if(snowy)for(const o of this.houses)o.roof=snow(o.roof,o.rise?.2:.6);
  this.plant();
  for(const o of this.houses)this.bin(o.box[0]-11,o.box[1]-Math.max(11,lift(o)+1),o.box[2]+11,o.box[3]+11).forEach(b=>b.houses.push(o));
  for(const t of this.trees)this.bin(t.x-t.r*1.2,t.y-t.r*2.4,t.x+t.r*1.5,t.y+t.r*.6).forEach(b=>b.trees.push(t));
  for(let i=0;i<10;i++)this.stamps.push(stamp(i));
 }
 private bin(x0:number,y0:number,x1:number,y1:number){
  const list:{houses:House[];trees:Tree[]}[]=[];
  for(let v=Math.floor(y0/TILE);v<=Math.floor(y1/TILE);v++)for(let u=Math.floor(x0/TILE);u<=Math.floor(x1/TILE);u++){
   const k=v*1000+u;let b=this.bins.get(k);if(!b)this.bins.set(k,b={houses:[],trees:[]});list.push(b);
  }
  return list;
 }
 private name(){
  const d=this.town.data,placed:{n:number;x:number;y:number}[]=[];
  d.roads.forEach(r=>{
   if(r[1]<0)return;
   const text=d.names[r[1]],need=text.length*1.75;
   for(let i=2;i+3<r.length;i+=2){
    const ax=r[i]/10,ay=r[i+1]/10,bx=r[i+2]/10,by=r[i+3]/10,len=Math.hypot(bx-ax,by-ay),x=(ax+bx)/2,y=(ay+by)/2;
    if(len<Math.min(need,26)||placed.some(p=>p.n===r[1]&&Math.hypot(p.x-x,p.y-y)<140))continue;
    let angle=Math.atan2(by-ay,bx-ax);if(angle>Math.PI/2)angle-=Math.PI;if(angle<=-Math.PI/2)angle+=Math.PI;
    placed.push({n:r[1],x,y});this.labels.push({text,x,y,angle,size:Math.min(3,Math.max(2.1,3*len/need))});break;
   }
  });
 }
 private plant(){
  const {town}=this,busy=(x:number,y:number,r:number)=>[[0,0],[r,0],[-r,0],[0,r],[0,-r]].some(([u,v])=>!town.free(x+u,y+v));
  // Rasterise area codes at 4 m so scattering stays cheap.
  const w=Math.ceil(town.w/4),map=new Uint8Array(w*Math.ceil(town.h/4));
  town.data.areas.forEach(a=>{
   const code='tbrgokyvflqpcauewsm'.indexOf(String(a[0]))+1,p=a as number[];
   raster(p,1,4,w,Math.ceil(town.h/4),(i)=>{map[i]=code});
  });
  const near=new Uint8Array(w*Math.ceil(town.h/4));
  for(const r of town.data.roads){
   const reach=(town.data.kinds[r[0]][1]/2+2.2);
   for(let i=2;i+3<r.length;i+=2){
    const ax=r[i]/10,ay=r[i+1]/10,bx=r[i+2]/10,by=r[i+3]/10,n=Math.ceil(Math.hypot(bx-ax,by-ay)/2)||1;
    for(let k=0;k<=n;k++)for(const [u,v] of [[0,0],[reach,0],[-reach,0],[0,reach],[0,-reach]]){
     const x=Math.floor((ax+(bx-ax)*k/n+u)/4),y=Math.floor((ay+(by-ay)*k/n+v)/4);
     if(x>=0&&y>=0&&x<w&&y*w+x<near.length)near[y*w+x]=1;
    }
   }
  }
  const add=(x:number,y:number,r:number,n:number)=>this.trees.push({x,y,r,look:Math.floor(rand(n*7+3)*10),south:y});
  town.data.trees.forEach(([x,y],i)=>add(x/10,y/10,2.6+rand(i)*1.2,i));
  for(let gy=0,n=1;gy<town.h;gy+=7)for(let gx=0;gx<town.w;gx+=7,n++){
   const x=gx+rand(n)*7,y=gy+rand(n+5e6)*7,i=Math.floor(y/4)*w+Math.floor(x/4),code='-tbrgokyvflqpcauewsm'[map[i]??0];
   const chance=({t:.95,b:.5,r:.13,g:.3,o:.55,k:.3,y:.08,m:.03,e:.08,w:.08,'-':.05,c:.03} as Record<string,number>)[code]??0;
   if(rand(n+9e6)>chance||near[i]||busy(x,y,code==='t'?.5:2.4))continue;
   add(x,y,code==='b'?1.3+rand(n+2e6):code==='t'?2.8+rand(n+2e6)*1.6:1.7+rand(n+2e6)*1.6,n);
  }
 }
 // The whole town in one small picture, for the overview and the mini map.
 overview(width:number){
  const k=width/this.town.w,c=document.createElement('canvas');c.width=width;c.height=Math.round(this.town.h*k);
  const g=c.getContext('2d')!;g.scale(k,k);this.floor(g,[0,0,this.town.w,this.town.h],true);
  for(const o of this.houses){g.fillStyle='#3b2a3455';g.beginPath();outline(g,o,1.5,1.5);g.fill();g.fillStyle=o.roof;g.beginPath();outline(g,o,0,0);g.fill()}
  for(const t of this.trees){g.fillStyle=palette[t.look][1];g.beginPath();g.arc(t.x,t.y,t.r*.9,0,TAU);g.fill()}
  return c;
 }
 get budget(){return this.tiles.size}
 // Returns a cached tile, or paints it when allowed. dark runs from 0 (day) to 1 (night).
 tile(u:number,v:number,res:number,dark:number,paint:boolean){
  const step=Math.round(dark*4),key=u+','+v+','+res+','+step,found=this.tiles.get(key);
  if(found){this.tiles.delete(key);this.tiles.set(key,found);return found}
  if(!paint)return;
  let c:HTMLCanvasElement|undefined;
  if(this.tiles.size>=30){const [old,canvas]=this.tiles.entries().next().value!;this.tiles.delete(old);c=canvas}
  c??=document.createElement('canvas');c.width=c.height=Math.ceil(TILE*res);
  const g=c.getContext('2d',{alpha:false})!,x=u*TILE,y=v*TILE,box=[x,y,x+TILE,y+TILE];
  g.setTransform(res,0,0,res,-x*res,-y*res);
  this.floor(g,box,false);
  const b=this.bins.get(v*1000+u)??{houses:[],trees:[]};
  for(const o of b.houses){g.fillStyle='#2b1c3448';g.beginPath();outline(g,o,0,0);outline(g,o,o.h*.55,o.h*.28);g.fill('nonzero')}
  const items:(House|Tree)[]=[...b.houses,...b.trees].sort((a,z)=>a.south-z.south);
  for(const o of items)if('look' in o)g.drawImage(this.stamps[o.look],o.x-o.r*1.5,o.y-o.r*2.3,o.r*3,o.r*3);else build(g,o);
  this.signs(g,b.houses);
  if(step)this.night(g,box,step/4,b.houses);
  this.tiles.set(key,c);
  return c;
 }
 clear(){this.tiles.clear()}
 private floor(g:Ctx,box:number[],small:boolean){
  const hit=(b:number[])=>b[0]<box[2]+12&&b[2]>box[0]-12&&b[1]<box[3]+12&&b[3]>box[1]-12;
  g.lineCap=g.lineJoin='round';
  g.fillStyle='#a3a75c';g.fillRect(box[0],box[1],box[2]-box[0],box[3]-box[1]);
  for(const a of this.areas){
   if(!hit(a.box))continue;
   g.fillStyle=ground[a.code];g.fill(a.path);
   if(a.code==='v'||a.code==='f'||a.code==='u')this.rows(g,a,box,small);
   if(a.code==='p'&&!small){g.strokeStyle='#fff9';g.lineWidth=.3;g.stroke(a.path)}
   if(a.code==='k'){g.strokeStyle='#8e8074';g.lineWidth=small?1.6:.9;g.stroke(a.path)}
  }
  if(!small){this.grain??=grain(g);if(this.grain){g.save();g.scale(.12,.12);g.fillStyle=this.grain;g.fillRect(box[0]/.12,box[1]/.12,(box[2]-box[0])/.12,(box[3]-box[1])/.12);g.restore()}}
  if(snowy){g.fillStyle='#eff4fddb';g.fillRect(box[0],box[1],box[2]-box[0],box[3]-box[1])}
  for(const [extra,color] of [[2.6,snowy?'#c9d3d6':'#6d8045'],[.7,'#3f7f9d'],[-.6,'#62abc4']] as [number,string][]){
   g.strokeStyle=color;
   for(const l of this.water){g.lineWidth=Math.max(.4,l.w+extra);g.stroke(l.path)}
  }
  for(const p of this.ponds){g.fillStyle=p.pool?'#4fc3e4':'#4c93b0';g.fill(p.path);g.strokeStyle=p.pool?'#f7f0df':'#6d8045';g.lineWidth=p.pool?1.2:1;g.stroke(p.path)}
  for(const r of this.rails){
   g.lineCap='butt';
   g.strokeStyle='#82766c';g.lineWidth=5;g.stroke(r);
   if(!small){g.strokeStyle='#5a4a44';g.lineWidth=2.7;g.setLineDash([.5,.9]);g.stroke(r);g.setLineDash([]);
   for(const side of [-.78,.78]){g.save();g.translate(side*.4,side*.7);g.strokeStyle='#d9dbe2';g.lineWidth=.24;g.stroke(r);g.restore()}}
   else{g.strokeStyle='#4b414b';g.lineWidth=2;g.setLineDash([5,4]);g.stroke(r);g.setLineDash([])}
   g.lineCap='round';
  }
  this.yards(g,box,small);
  const seen=this.roads.filter(r=>hit(r.box)),grow=small?1.7:0;
  // Kinds: 0 motorway … 6 pedestrian, 7 service, 8 track, 9 onwards footpaths.
  for(const r of seen){
   if(r.kind<=6){g.strokeStyle=snowy?'#f3f5f8':'#d8c6a8';g.lineWidth=r.w+2.8+grow}
   else if(r.kind===7){g.strokeStyle='#a79a8c';g.lineWidth=r.w+.8}
   else if(r.kind===8){g.strokeStyle='#a78b5d';g.lineWidth=r.w+.6}
   else{g.strokeStyle='#cdb88f';g.lineWidth=r.w+.2}
   g.stroke(r.path);
  }
  for(const r of seen){
   if(r.kind<=5||r.kind===7){g.strokeStyle=r.kind<=2?'#77727d':r.kind===7?'#98918f':'#86808a';g.lineWidth=r.w+grow}
   else if(r.kind===6){g.strokeStyle='#cdb596';g.lineWidth=r.w+.6}
   else if(r.kind===8){g.strokeStyle='#8fa056';g.lineWidth=.8}
   else continue;
   g.stroke(r.path);
  }
  if(small)return;
  g.setLineDash([3,4.2]);g.lineCap='butt';g.strokeStyle='#f6ecd2b8';g.lineWidth=.24;
  for(const r of seen)if(r.kind<=2)g.stroke(r.path);
  g.setLineDash([]);
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  for(const l of this.labels){
   if(!hit([l.x-26,l.y-26,l.x+26,l.y+26]))continue;
   g.save();g.translate(l.x,l.y);g.rotate(l.angle);g.scale(l.size/20,l.size/20);g.font='700 20px Tekme,Barlow,sans-serif';
   g.strokeStyle='#4b4455cc';g.lineWidth=5;g.strokeText(l.text,0,1);g.fillStyle='#fff6df';g.fillText(l.text,0,1);g.restore();
  }
 }
 // Paved yards around every house. In the old centre they merge into squares and alleys.
 private yards(g:Ctx,box:number[],small:boolean){
  if(small)return;
  const b=this.bins.get(Math.round(box[1]/TILE)*1000+Math.round(box[0]/TILE)),core=this.town.place('markt')!;
  g.strokeStyle=snowy?'#d9d2ca':'#cbb48e';g.lineJoin='round';
  for(const o of b?.houses??[]){
   const near=Math.hypot(o.box[0]-core.x,o.box[1]-core.y);
   g.lineWidth=near<150?22:near<230?9:2.6;g.beginPath();outline(g,o,0,0);g.stroke();
  }
 }
 private rows(g:Ctx,a:{path:Path2D;box:number[];angle:number;code:string},box:number[],small:boolean){
  g.save();g.clip(a.path);
  const cx=(a.box[0]+a.box[2])/2,cy=(a.box[1]+a.box[3])/2,r=Math.hypot(a.box[2]-a.box[0],a.box[3]-a.box[1])/2;
  g.translate(cx,cy);g.rotate(a.angle);
  const vine=a.code==='v',gap=vine?(small?6:3.2):a.code==='u'?5:small?9:4;
  // Only rows that can cross this tile.
  const tx=(box[0]+box[2])/2-cx,ty=(box[1]+box[3])/2-cy,mid=-tx*Math.sin(a.angle)+ty*Math.cos(a.angle),reach=Math.hypot(box[2]-box[0],box[3]-box[1])/2;
  const from=Math.ceil(Math.max(-r,mid-reach)/gap),to=Math.floor(Math.min(r,mid+reach)/gap),along=tx*Math.cos(a.angle)+ty*Math.sin(a.angle);
  const x0=small?-r:Math.max(-r,along-reach),x1=small?r:Math.min(r,along+reach);
  g.lineCap=vine&&!small?'round':'butt';
  const draw=(w:number,color:string,off:number,dash:number[])=>{
   g.strokeStyle=color;g.lineWidth=w;g.setLineDash(dash);g.lineDashOffset=x0;g.beginPath();
   for(let i=from;i<=to;i++){g.moveTo(x0,i*gap+off);g.lineTo(x1,i*gap+off)}g.stroke();
  };
  if(vine){
   if(small)draw(3,'#7c8a3d',0,[]);
   else{draw(1.5,'#5d4a3277',.7,[]);draw(1.35,'#6f8238',0,[.9,1.5]);draw(.95,'#c99a34',-.25,[.3,2.1]);draw(.7,'#d8b548',-.4,[.1,4.7])}
  }else if(a.code==='u'){draw(2.7,'#26385f',0,[7,.5]);draw(.3,'#8fb2dd',-.8,[7,.5])}
  else draw(small?4:1.3,'#b1924f88',0,[]);
  g.restore();
 }
 private signs(g:Ctx,houses:House[]){
  g.textAlign='center';g.textBaseline='middle';
  for(const o of houses){
   if(!o.sign)continue;
   const x=(o.box[0]+o.box[2])/2,y=(o.box[1]+o.box[3])/2-o.h*.8;
   g.save();g.translate(x,y);g.scale(.16,.16);g.font='900 20px Tekme,Barlow,sans-serif';
   const w=g.measureText(o.sign).width+18;
   g.fillStyle='#2a1c2ecc';g.fillRect(-w/2,-13,w,30);
   g.fillStyle=o.sign==='REWE'?'#c8272d':o.sign==='Netto'?'#ffd21f':'#fff1d2';g.fillRect(-w/2,-16,w,29);
   g.fillStyle=o.sign==='REWE'?'#fff':o.sign==='Netto'?'#d3222a':'#3a2433';g.fillText(o.sign,0,0);g.restore();
  }
 }
 private night(g:Ctx,box:number[],k:number,houses:House[]){
  g.globalCompositeOperation='multiply';
  g.fillStyle='rgb('+[255-172*k,255-157*k,255-92*k].map(Math.round).join(',')+')';g.fillRect(box[0],box[1],TILE,TILE);
  g.globalCompositeOperation='lighter';
  for(const l of this.lamps){
   if(l.x<box[0]-14||l.x>box[2]+14||l.y<box[1]-14||l.y>box[3]+14)continue;
   const s=g.createRadialGradient(l.x,l.y,0,l.x,l.y,13);
   s.addColorStop(0,'rgba(255,190,105,'+.62*k+')');s.addColorStop(.3,'rgba(255,160,80,'+.27*k+')');s.addColorStop(1,'rgba(255,140,60,0)');
   g.fillStyle=s;g.fillRect(l.x-13,l.y-13,26,26);
  }
  g.globalCompositeOperation='source-over';
  g.globalAlpha=k;for(const o of houses)panes(g,o,true);
  if(festive()){g.globalCompositeOperation='lighter';for(const o of houses)fairy(g,o,true);g.globalCompositeOperation='source-over'}
  g.globalAlpha=1;
  for(const l of this.lamps){
   if(l.x<box[0]-3||l.x>box[2]+3||l.y<box[1]-3||l.y>box[3]+6)continue;
   g.fillStyle='#fff0c0';g.beginPath();g.arc(l.x,l.y-3.4,.42,0,TAU);g.fill();
  }
 }
 // Silhouettes standing in front of a figure, so the caller can fade them back in over it.
 cover(g:Ctx,p:Point,height:number){
  let any=false;g.beginPath();
  const b=this.bins.get(Math.floor(p.y/TILE)*1000+Math.floor(p.x/TILE));
  for(const o of b?.houses??[]){
   if(o.south<=p.y||p.x<o.box[0]-2||p.x>o.box[2]+2||p.y<o.box[1]-lift(o)-1||p.y-height>o.box[3])continue;
   any=true;outline(g,o,0,0);outline(g,o,0,-o.h);outline(g,o,0,-o.h-o.rise);
   const n=o.xs.length;
   for(let i=0;i<n;i++){const j=(i+1)%n;quad(g,o.xs[i],o.ys[i],o.xs[j],o.ys[j],-o.h-o.rise)}
  }
  for(const t of b?.trees??[]){
   if(t.south<=p.y||Math.abs(t.x-p.x)>t.r+2||t.y-t.r*2.3>p.y)continue;
   any=true;g.moveTo(t.x+t.r,t.y-t.r*1.15);g.arc(t.x,t.y-t.r*1.15,t.r,0,TAU);
  }
  return any;
 }
}
const lift=(o:House)=>o.h+o.rise+(o.tower?16:0);
function bounds(xs:number[],ys:number[]){return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}
function line(l:number[],from:number,close=false){
 const p=new Path2D();
 for(let i=from;i+1<l.length;i+=2)p.lineTo(l[i]/10,l[i+1]/10);
 if(close)p.closePath();
 return p;
}
function raster(p:number[],from:number,size:number,w:number,h:number,set:(i:number)=>void){
 const xs:number[]=[],ys:number[]=[];
 for(let i=from;i<p.length;i+=2){xs.push(p[i]/10/size);ys.push(p[i+1]/10/size)}
 for(let y=Math.max(0,Math.floor(Math.min(...ys)));y<Math.min(h,Math.ceil(Math.max(...ys)));y++){
  const cuts:number[]=[],cy=y+.5;
  for(let i=0,j=xs.length-1;i<xs.length;j=i++)if(ys[i]>cy!==ys[j]>cy)cuts.push(xs[i]+(cy-ys[i])/(ys[j]-ys[i])*(xs[j]-xs[i]));
  cuts.sort((a,b)=>a-b);
  for(let k=0;k+1<cuts.length;k+=2)for(let x=Math.max(0,Math.round(cuts[k]));x<Math.min(w,Math.round(cuts[k+1]));x++)set(y*w+x);
 }
}
function axis(xs:number[],ys:number[]){
 let best=0,angle=0;
 xs.forEach((x,i)=>{const j=(i+1)%xs.length,d=Math.hypot(xs[j]-x,ys[j]-ys[i]);if(d>best){best=d;angle=Math.atan2(ys[j]-ys[i],xs[j]-x)}});
 return angle;
}
function area(xs:number[],ys:number[]){let s=0;for(let i=0,j=xs.length-1;i<xs.length;j=i++)s+=xs[j]*ys[i]-xs[i]*ys[j];return s/2}
function house(b:(string|number)[],i:number):House{
 const kind=String(b[0]),xs:number[]=[],ys:number[]=[];
 for(let k=2;k+1<b.length;k+=2){xs.push(Number(b[k])/10);ys.push(Number(b[k+1])/10)}
 if(area(xs,ys)<0){xs.reverse();ys.reverse()}
 const size=Math.abs(area(xs,ys));
 // Smallest rectangle around the footprint, aligned with one of its walls.
 let rect!:Rect,least=Infinity;
 for(let k=0;k<xs.length;k++){
  const j=(k+1)%xs.length,d=Math.hypot(xs[j]-xs[k],ys[j]-ys[k]);if(d<1)continue;
  const ux=(xs[j]-xs[k])/d,uy=(ys[j]-ys[k])/d,p=xs.map((x,q)=>x*ux+ys[q]*uy),t=xs.map((x,q)=>-x*uy+ys[q]*ux);
  const p0=Math.min(...p),p1=Math.max(...p),t0=Math.min(...t),t1=Math.max(...t),w=p1-p0,h=t1-t0;
  if(w*h>=least)continue;least=w*h;
  const a={x:p0*ux-t0*uy,y:p0*uy+t0*ux};
  rect=w>=h?{a,u:{x:ux,y:uy},v:{x:-uy,y:ux},long:w,short:h,fill:size/least}:{a:{x:a.x+w*ux,y:a.y+w*uy},u:{x:-uy,y:ux},v:{x:-ux,y:-uy},long:h,short:w,fill:size/least};
 }
 const flat=kind==='g'||kind==='i'||kind==='s'||kind==='w',seed=i+1;
 const h=kind==='g'?2.3:kind==='i'?4.6:kind==='s'?6:kind==='w'?2.6:Number(b[1])>2?Math.min(9,Number(b[1])*.62):3.6+rand(seed)*1.5;
 const box=bounds(xs,ys);
 return {kind,xs,ys,h,rise:flat?0:Math.min(4.2,rect.short*.36),box,rect,seed,south:box[3]-Math.min(1.5,(box[3]-box[1])*.2),
  roof:kind==='g'?(rand(seed+7)>.5?'#8f8a8c':'#9c6a54'):kind==='i'?'#a29d9f':kind==='w'?'#a9cfcf':kind==='s'?'#8b6d63':roofs[Math.floor(rand(seed+77)*roofs.length)],
  wall:kind==='i'?'#d9d5cf':walls[Math.floor(rand(seed+177)*walls.length)]};
}
function inside(o:House,x:number,y:number){
 let hit=false;
 for(let i=0,j=o.xs.length-1;i<o.xs.length;j=i++)if(o.ys[i]>y!==o.ys[j]>y&&x<(o.xs[j]-o.xs[i])*(y-o.ys[i])/(o.ys[j]-o.ys[i])+o.xs[i])hit=!hit;
 return hit;
}
function outline(g:Ctx,o:House,dx:number,dy:number){o.xs.forEach((x,i)=>i?g.lineTo(x+dx,o.ys[i]+dy):g.moveTo(x+dx,o.ys[i]+dy));g.closePath()}
function quad(g:Ctx,ax:number,ay:number,bx:number,by:number,up:number){g.moveTo(ax,ay);g.lineTo(bx,by);g.lineTo(bx,by+up);g.lineTo(ax,ay+up);g.closePath()}
function poly(g:Ctx,color:string,...p:Point[]){g.fillStyle=color;g.strokeStyle=color;g.lineWidth=.08;g.beginPath();p.forEach(q=>g.lineTo(q.x,q.y));g.closePath();g.fill();g.stroke()}
// Wall edges facing the viewer. Footprints run clockwise on screen, so those point left.
function* fronts(o:House){
 for(let i=0;i<o.xs.length;i++){
  const j=(i+1)%o.xs.length,ax=o.xs[i],ay=o.ys[i],bx=o.xs[j],by=o.ys[j],d=Math.hypot(bx-ax,by-ay);
  if(d>.3&&ax-bx>.05)yield {ax,ay,bx,by,d,face:(ax-bx)/d,right:(by-ay)/d};
 }
}
function panes(g:Ctx,o:House,lit:boolean){
 if(o.kind==='g'||o.kind==='w')return;
 let n=o.seed*31;
 for(const e of fronts(o)){
  if(e.d<2.4||e.face<.25)continue;
  const count=Math.floor(e.d/2.6),floors=o.h>4.4?2:1,kx=(e.bx-e.ax)/e.d,ky=(e.by-e.ay)/e.d;
  for(let f=0;f<floors;f++)for(let i=0;i<count;i++){
   n++;
   const at=(i+.5)*e.d/count,x=e.ax+kx*at,y=e.ay+ky*at-o.h*(floors===2?(f?.6:.14):.3),hh=o.h*(floors===2?.25:.36);
   if(lit){if(rand(n)>.5)continue;g.fillStyle='#ffd27a'}else g.fillStyle=!f&&i===Math.floor(count/2)?'#6b4337':'#54657e';
   const door=!lit&&!f&&i===Math.floor(count/2),up=door?hh+o.h*.12:hh,base=door?y+o.h*.12:y;
   g.beginPath();quad(g,x-kx*.5,base-ky*.5,x+kx*.5,base+ky*.5,-up);g.fill();
   if(!lit&&!door){g.fillStyle='#b9d3e2';g.beginPath();quad(g,x-kx*.35,y-ky*.35-hh*.5,x,y-hh*.5,-hh*.35);g.fill()}
  }
 }
}
function build(g:Ctx,o:House){
 const {h,rect:q}=o;
 for(const e of fronts(o)){g.fillStyle=tone(o.wall,-.06-.3*(1-e.face)-(e.right>0?.1:0));g.beginPath();quad(g,e.ax,e.ay,e.bx,e.by,-h);g.fill()}
 // Shade under the eaves and dirt along the ground give the walls depth.
 g.fillStyle='#2a173030';g.beginPath();for(const e of fronts(o))quad(g,e.ax,e.ay-h+.75,e.bx,e.by-h+.75,-.75);g.fill();
 g.fillStyle='#2a173024';g.beginPath();for(const e of fronts(o))quad(g,e.ax,e.ay,e.bx,e.by,-.4);g.fill();
 panes(g,o,false);
 if(o.rise&&q.fill>.84){
  // Gabled roof with a true ridge along the longer side.
  const k=.35,at=(l:number,s:number,up:number)=>({x:q.a.x+q.u.x*l+q.v.x*s,y:q.a.y+q.u.y*l+q.v.y*s-up});
  const L=q.long,S=q.short,A=at(-k,-k,h),B=at(L+k,-k,h),C=at(L+k,S+k,h),D=at(-k,S+k,h),R=at(-k,S/2,h+o.rise),T=at(L+k,S/2,h+o.rise);
  const ends:[Point,Point,Point,number][]=[[A,D,R,-q.u.y],[B,C,T,q.u.y]];
  const slopes:[Point,Point,number,Point][]=[[A,B,-q.v.y,{x:-q.v.x,y:-q.v.y}],[D,C,q.v.y,q.v]];
  slopes.sort((a,b)=>a[2]-b[2]);
  for(const [a,b,facing,n] of slopes){
   poly(g,tone(o.roof,facing*.08-n.x*.16),a,b,T,R);
   g.strokeStyle='#3a152033';g.lineWidth=.12;g.beginPath();
   const rows=Math.max(3,Math.round(S/1.5));
   for(let i=1;i<rows;i++){const t=i/rows;g.moveTo(a.x+(R.x-a.x)*t,a.y+(R.y-a.y)*t);g.lineTo(b.x+(T.x-b.x)*t,b.y+(T.y-b.y)*t)}g.stroke();
   if(snowy){const t=.3+rand(o.seed+11)*.3,mix=(p:Point,q:Point)=>({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t});poly(g,facing>0?'#f3f7ff':'#dbe4f3',mix(a,R),mix(b,T),T,R)}
  }
  // Solar panels or skylights on the side that faces the viewer.
  const [a,b,facing]=slopes[1],luck=rand(o.seed+21);
  if(facing>.35&&L>7&&S>5&&o.kind!=='k'){
   const spot=(l:number,t:number)=>{const x=a.x+(b.x-a.x)*l,y=a.y+(b.y-a.y)*l,u=R.x+(T.x-R.x)*l,w=R.y+(T.y-R.y)*l;return {x:x+(u-x)*t,y:y+(w-y)*t}};
   const pane=(l0:number,l1:number,t0:number,t1:number,color:string)=>poly(g,color,spot(l0,t0),spot(l1,t0),spot(l1,t1),spot(l0,t1));
   if(luck<.2&&!snowy){
    const n=Math.min(6,Math.floor(L*.6/1.5)),w=1.35/L,from=.5-n*w*.55;
    for(let i=0;i<n;i++)for(const t of [.16,.47]){pane(from+i*w*1.1,from+i*w*1.1+w,t,t+.28,'#22345e');pane(from+i*w*1.1+w*.12,from+i*w*1.1+w*.4,t+.05,t+.23,'#5d83bd')}
   }else if(luck<.62)for(let i=0;i<(L>12?3:2);i++){const l=.24+i*(L>12?.26:.42),w=.95/L;pane(l,l+w*1.25,.16,snowy?.3:.48,'#4a3540');pane(l+w*.18,l+w*1.07,.19,snowy?.28:.44,'#a9cbe0')}
  }
  for(const [a,b,c,facing] of ends)if(facing>.05)poly(g,tone(o.wall,-.1-.2*(1-facing)),a,b,c);
  g.strokeStyle=snowy?'#fff':tone(o.roof,.28);g.lineWidth=.34;g.beginPath();g.moveTo(R.x,R.y);g.lineTo(T.x,T.y);g.stroke();
  if(o.kind==='h'&&rand(o.seed+3)>.35){const c=at(L*(.25+rand(o.seed+4)*.5),S*.42,h+o.rise);g.fillStyle='#7d4a3f';g.fillRect(c.x-.45,c.y-1,.9,1.7);g.fillStyle='#4b2f33';g.fillRect(c.x-.55,c.y-1.2,1.1,.4)}
 }else{
  g.save();g.translate(0,-h);
  g.fillStyle=o.roof;g.beginPath();outline(g,o,0,0);g.fill();
  if(o.rise){
   // Angled footprints: shade both halves of the roof along the main axis.
   g.save();g.beginPath();outline(g,o,0,0);g.clip();
   const side=(from:number,to:number)=>{const p=(l:number,s:number)=>({x:q.a.x+q.u.x*l+q.v.x*s,y:q.a.y+q.u.y*l+q.v.y*s});return [p(0,from),p(q.long,from),p(q.long,to),p(0,to)] as const};
   poly(g,tone(o.roof,(q.v.y>0?-.18:.05)),...side(0,q.short*.5));poly(g,tone(o.roof,(q.v.y>0?.05:-.18)),...side(q.short*.5,q.short));
   g.strokeStyle='#3a152033';g.lineWidth=.12;g.beginPath();
   for(let s=.8;s<q.short;s+=.9){const [a,b]=side(s,s);g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)}g.stroke();
   if(snowy){g.globalAlpha=.85;poly(g,'#eef3fd',...side(q.short*.24,q.short*.76));g.globalAlpha=1}
   const [a,b]=side(q.short*.5,q.short*.5);g.strokeStyle=tone(o.roof,.28);g.lineWidth=.4;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
   g.restore();
  }else if(o.kind!=='g'){
   g.save();g.beginPath();outline(g,o,0,0);g.clip();g.strokeStyle='#ffffff2e';g.lineWidth=1.4;g.beginPath();outline(g,o,0,0);g.stroke();
   g.fillStyle='#d6ecf180';const c=Math.max(1,Math.floor(q.long/9));
   for(let i=0;i<c;i++){const l=(i+.5)*q.long/c;g.fillRect(q.a.x+q.u.x*l+q.v.x*q.short*.5-1.1,q.a.y+q.u.y*l+q.v.y*q.short*.5-.7,2.2,1.4)}
   g.restore();
  }
  g.strokeStyle='#3a1a2655';g.lineWidth=.2;g.beginPath();outline(g,o,0,0);g.stroke();g.restore();
 }
 if(festive())fairy(g,o,false);
 if(o.tower){
  const x=q.a.x+q.v.x*q.short/2+(q.u.x<0?q.u.x*q.long:0),y=q.a.y+q.v.y*q.short/2+(q.u.x<0?q.u.y*q.long:0)+1,top=y-17;
  poly(g,tone(o.wall,-.05),{x:x-2.4,y},{x:x+2.4,y},{x:x+2.4,y:top},{x:x-2.4,y:top});
  poly(g,tone(o.wall,-.25),{x:x+1.1,y},{x:x+2.4,y},{x:x+2.4,y:top},{x:x+1.1,y:top});
  poly(g,'#4f4a5c',{x:x-2.9,y:top},{x,y:top-9},{x:x+2.9,y:top});poly(g,'#3c3849',{x:x+.4,y:top},{x,y:top-9},{x:x+2.9,y:top});
  g.fillStyle='#fff3d0';g.beginPath();g.arc(x,top+3.2,1.35,0,TAU);g.fill();g.strokeStyle='#4a3542';g.lineWidth=.3;g.beginPath();g.moveTo(x,top+2.3);g.lineTo(x,top+3.2);g.lineTo(x+.8,top+3.2);g.stroke();
 }
}
// Christmas lights along the eaves of about every second house.
function fairy(g:Ctx,o:House,lit:boolean){
 if(o.kind==='g'||o.kind==='w'||o.kind==='i'||rand(o.seed+51)>.5)return;
 const warm=rand(o.seed+52)>.45,colors=warm?['#ffdf9a']:['#ff5a4a','#6fe08a','#ffd257','#6fc4ff'];let n=0;
 for(const e of fronts(o)){
  if(e.d<3||e.face<.3)continue;
  const count=Math.floor(e.d/1.05);
  for(let i=0;i<=count;i++){
   const t=i/count,sag=Math.sin(t*Math.PI*Math.max(1,Math.round(e.d/4)))**2*.5,x=e.ax+(e.bx-e.ax)*t,y=e.ay+(e.by-e.ay)*t-o.h+.25+sag,c=colors[n++%colors.length];
   if(lit){g.fillStyle=c+'22';g.beginPath();g.arc(x,y,.8,0,TAU);g.fill()}
   g.fillStyle=c;g.beginPath();g.arc(x,y,lit?.2:.17,0,TAU);g.fill();
  }
 }
}
const palette=[['#4f6b35','#6f8f41','#93ad50'],['#5d7034','#84993f','#adb857'],['#9a5a20','#d08a2c','#efb644'],['#8c3f1f','#c8602b','#e98d3d'],['#7d2c22','#b5412f','#d9654a'],['#4a6636','#678640','#8aa84c'],['#8a6a22','#c69a30','#e8c452'],['#476233','#627f3c','#83a049'],['#96511d','#c9772a','#eba13f'],['#5a7038','#7c9444','#a2b456']].map(([a,b,c],i)=>snowy?[snow(i%3?a:'#2f5a45',.12),snow(i%3?b:'#4b7d61',.5),'#f7faff']:[a,b,c]);
function stamp(i:number){
 const c=document.createElement('canvas');c.width=c.height=120;
 const g=c.getContext('2d')!;g.scale(40,40);// one unit is the crown radius, trunk foot at 1.5 / 2.3
 g.fillStyle='#24182f42';g.beginPath();g.ellipse(1.75,2.3,.95,.36,0,0,TAU);g.fill();
 g.fillStyle='#5b3f31';g.fillRect(1.4,1.6,.2,.72);
 palette[i].forEach((color,k)=>{
  g.fillStyle=color;
  for(let n=0;n<9;n++){
   const a=n/9*TAU+i,r=(.62-k*.17)*(.75+.4*rand(i*50+n+k*17));
   g.beginPath();g.arc(1.5-k*.13+Math.cos(a)*r,1.15-k*.17+Math.sin(a)*r,.42-k*.1,0,TAU);g.fill();
  }
  if(!k){g.beginPath();g.arc(1.5,1.15,.7,0,TAU);g.fill()}
 });
 g.fillStyle='#fff3b03a';for(let n=0;n<16;n++){g.beginPath();g.arc(.95+rand(i*9+n)*.95,.5+rand(i*7+n+90)*.9,.045,0,TAU);g.fill()}
 return c;
}
function grain(g:Ctx){
 const c=document.createElement('canvas');c.width=c.height=192;const k=c.getContext('2d')!;
 for(let i=0;i<950;i++){k.fillStyle=['#fff2','#3f4a1c26','#fff3b01f','#5b401f1c'][i%4];k.fillRect(Math.floor(rand(i)*192),Math.floor(rand(i+4000)*192),2+i%3,2)}
 return g.createPattern(c,'repeat');
}
