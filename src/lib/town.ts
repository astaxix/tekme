import {earn,journey,today,trainSite,type Mode,type Save} from './expedition';

// Sprendlingen (55576) from OpenStreetMap. One unit is a metre, y points south. See tools/town.
export type Point={x:number;y:number};
export type TownData={w:number;h:number;origin:number[];kinds:[string,number][];names:string[];roads:number[][];rails:number[][];water:number[][];ponds:number[][];areas:(string|number)[][];trees:number[][];buildings:(string|number)[][]};
export type Place={id:string;name:string;x:number;y:number;sites:number[];key?:number;color:string;event?:'world'|'daily'|'raid';shop?:boolean;endless?:boolean;entry:Point};
const spots:[string,string,number,number,number[],string,Partial<Place>?][]=[
 ['bahnhof','Bahnhof',7.98207,49.85895,[0],'#d6503f'],
 ['netto','Netto',7.97934,49.86112,[1],'#f2c230'],
 ['schule','Grundschule',7.98439,49.8609,[2],'#5a93c7'],
 ['express','Express Döner',7.9866,49.86096,[22],'#e2703a'],
 ['venezia','Eiscafé Venezia',7.98672,49.86053,[3],'#7fc6d8'],
 ['villa','Villa',7.98905,49.86042,[4,23],'#b98bd0'],
 ['igs','IGS Gerhard Ertl',7.99135,49.864,[9,5],'#efc94c'],
 ['casino','Casino Fun',7.98742,49.86052,[6],'#e8a23c'],
 ['asia','Asia Bistro',7.98665,49.86008,[7],'#cf4a4a'],
 ['hood','Alte Hood',7.99655,49.86212,[8],'#7fae62'],
 ['halle','Wißberghalle',7.99483,49.86109,[],'#8a9bd8',{event:'raid',endless:true}],
 ['morchel','Autohaus Morchel',7.98605,49.86259,[10],'#4f87b8'],
 ['elisabeth','Elisabethenstraße',7.98292,49.86124,[15],'#c98d5d'],
 ['rewe','REWE',7.97779,49.8615,[16],'#c8322d'],
 ['markt','Marktplatz',7.98631,49.86044,[17],'#e6a15c',{event:'world'}],
 ['buergerhaus','Bürgerhaus',7.98598,49.86064,[18],'#a88468',{event:'daily'}],
 ['hotel','Aparthotel',7.98062,49.86068,[19],'#9aa7b5'],
 ['haendler','Händler',7.98773,49.85985,[],'#ffbf87',{shop:true}],
 ['weinberg','Weinberg',7.9942,49.85819,[],'#ffd668',{key:0}],
 ['kirche','Kirche St. Michael',7.98411,49.86041,[],'#ffd668',{key:1}],
 ['freibad','Freibad',7.98534,49.8539,[],'#ffd668',{key:2}]
];
export const townName=(id:string)=>spots.find(s=>s[0]===id)?.[1]??'';
// Where a finished street leaves the runner, so the next chapter starts next door.
const arrivals:Record<number,string>={0:'netto',1:'schule',2:'express',22:'villa',23:'igs',9:'hood',8:'halle',7:'asia'};
export const locals=[0,1,2,3,4,5,7,8,9,10,15,16,17,18];
export const eventSite=(kind:'world'|'daily'|'raid')=>locals[(today()*5+['world','daily','raid'].indexOf(kind)*4)%locals.length];
export const goalPlace=(goal:number)=>goal<0?undefined:journey.indexOf(goal)>=journey.indexOf(trainSite)?'bahnhof':spots.find(s=>s[4].includes(goal))?.[0];

const cell=64;
export class Town{
 grid:Uint8Array;places:Place[];w:number;h:number;
 nodes:Point[]=[];links:{to:number;d:number;name:number;kind:number}[][]=[];
 private bins=new Map<number,number[]>();
 constructor(public data:TownData){
  this.w=data.w;this.h=data.h;this.grid=new Uint8Array(this.w*this.h);
  // Block water, rails and houses first. Every street then opens its own bridge, crossing or passage.
  for(const p of data.ponds)this.fill(p,1,1);
  for(const l of data.water)this.stroke(l,1,l[0]/2,1);
  for(const l of data.rails)this.stroke(l,0,1.6,1);
  for(const b of data.buildings)this.fill(b as number[],2,3);
  const width=data.kinds.map(k=>k[1]);
  for(const r of data.roads)if(r[0])this.stroke(r,2,Math.max(1.3,width[r[0]]/2-.8),0);
  this.connect();
  const [west,north,kx,ky]=data.origin;
  this.places=spots.map(([id,name,lon,lat,sites,color,extra])=>{
   const x=(lon-west)*kx,y=(north-lat)*ky;
   return {id,name,x,y,sites,color,...extra,entry:this.nodes[this.nearest({x,y},true)]};
  });
 }
 private fill(p:number[],from:number,value:number){
  const xs:number[]=[],ys:number[]=[];
  for(let i=from;i<p.length;i+=2){xs.push(p[i]/10);ys.push(p[i+1]/10)}
  const top=Math.max(0,Math.floor(Math.min(...ys))),end=Math.min(this.h-1,Math.ceil(Math.max(...ys)));
  for(let y=top;y<=end;y++){
   const cuts:number[]=[],cy=y+.5;
   for(let i=0,j=xs.length-1;i<xs.length;j=i++)if(ys[i]>cy!==ys[j]>cy)cuts.push(xs[i]+(cy-ys[i])/(ys[j]-ys[i])*(xs[j]-xs[i]));
   cuts.sort((a,b)=>a-b);
   for(let k=0;k+1<cuts.length;k+=2)for(let x=Math.max(0,Math.round(cuts[k]));x<Math.min(this.w,Math.round(cuts[k+1]));x++)this.grid[y*this.w+x]=value;
  }
 }
 private stroke(l:number[],from:number,r:number,value:number){
  for(let i=from;i+3<l.length;i+=2){
   const ax=l[i]/10,ay=l[i+1]/10,bx=l[i+2]/10,by=l[i+3]/10,n=Math.ceil(Math.hypot(bx-ax,by-ay)*1.5)||1;
   for(let k=0;k<=n;k++){
    const x=ax+(bx-ax)*k/n,y=ay+(by-ay)*k/n;
    for(let v=Math.max(0,Math.floor(y-r));v<=Math.min(this.h-1,Math.floor(y+r));v++)for(let u=Math.max(0,Math.floor(x-r));u<=Math.min(this.w-1,Math.floor(x+r));u++)
     if(Math.hypot(u+.5-x,v+.5-y)<=r+.35)this.grid[v*this.w+u]=value||this.grid[v*this.w+u]&2;
   }
  }
 }
 free(x:number,y:number){return x>=3&&y>=3&&x<this.w-3&&y<this.h-3&&!(this.grid[Math.floor(y)*this.w+Math.floor(x)]&1)}
 // Passages lead through a house. Nobody should have to wait inside one.
 private outdoors(p:Point){return !this.grid[Math.floor(p.y)*this.w+Math.floor(p.x)]}
 open(x:number,y:number){return this.free(x-.7,y)&&this.free(x+.7,y)&&this.free(x,y-.5)&&this.free(x,y+.5)}
 // Slide along walls instead of sticking to them.
 move(p:Point,dx:number,dy:number):Point{
  let {x,y}=p;
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.5));
  for(let i=0;i<n;i++){
   if(this.open(x+dx/n,y+dy/n)){x+=dx/n;y+=dy/n}
   else if(this.open(x+dx/n,y))x+=dx/n;
   else if(this.open(x,y+dy/n))y+=dy/n;
   else break;
  }
  return {x,y};
 }
 clear(a:Point,b:Point){
  const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)*2)||1;
  for(let i=1;i<=n;i++)if(!this.open(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;
  return true;
 }
 private connect(){
  const index=new Map<string,number>(),nodes:Point[]=[],links:typeof this.links=[];
  const node=(x:number,y:number)=>{
   const key=x+','+y;let i=index.get(key);
   if(i===undefined){i=nodes.length;index.set(key,i);nodes.push({x:x/10,y:y/10});links.push([])}
   return i;
  };
  for(const r of this.data.roads){
   if(!r[0])continue;
   for(let i=2;i+3<r.length;i+=2){
    if([0,2].some(k=>r[i+k]<50||r[i+k]>this.w*10-50||r[i+k+1]<50||r[i+k+1]>this.h*10-50))continue;
    const a=node(r[i],r[i+1]),b=node(r[i+2],r[i+3]),d=Math.hypot(nodes[a].x-nodes[b].x,nodes[a].y-nodes[b].y);
    if(a!==b){links[a].push({to:b,d,name:r[1],kind:r[0]});links[b].push({to:a,d,name:r[1],kind:r[0]})}
   }
  }
  // Keep the connected town. Fragments cut off by the frame would strand a runner's route.
  const seen=new Int32Array(nodes.length);let best=0,size=0;
  for(let i=0,id=0;i<nodes.length;i++)if(!seen[i]){
   id++;const queue=[i];seen[i]=id;
   for(let q=0;q<queue.length;q++)for(const l of links[queue[q]])if(!seen[l.to]){seen[l.to]=id;queue.push(l.to)}
   if(queue.length>size){size=queue.length;best=id}
  }
  const map=new Int32Array(nodes.length).fill(-1);
  nodes.forEach((p,i)=>{if(seen[i]===best){map[i]=this.nodes.length;this.nodes.push(p)}});
  nodes.forEach((_,i)=>{if(map[i]>=0)this.links.push(links[i].map(l=>({...l,to:map[l.to]})))});
  this.nodes.forEach((p,i)=>{const k=Math.floor(p.y/cell)*1000+Math.floor(p.x/cell),b=this.bins.get(k);if(b)b.push(i);else this.bins.set(k,[i])});
 }
 around(p:Point,r:number){
  const list:number[]=[];
  for(let v=Math.floor((p.y-r)/cell);v<=Math.floor((p.y+r)/cell);v++)for(let u=Math.floor((p.x-r)/cell);u<=Math.floor((p.x+r)/cell);u++)
   for(const i of this.bins.get(v*1000+u)??[])if(Math.hypot(this.nodes[i].x-p.x,this.nodes[i].y-p.y)<=r)list.push(i);
  return list;
 }
 nearest(p:Point,outside=false){
  let best=0,d=Infinity;
  this.nodes.forEach((n,i)=>{const e=Math.hypot(n.x-p.x,n.y-p.y);if(e<d&&(!outside||this.outdoors(n))){d=e;best=i}});
  return best;
 }
 street(p:Point){
  let best=-1,d=22;
  for(const i of this.around(p,90))for(const l of this.links[i]){
   if(l.name<0)continue;
   const a=this.nodes[i],b=this.nodes[l.to],t=Math.max(0,Math.min(1,((p.x-a.x)*(b.x-a.x)+(p.y-a.y)*(b.y-a.y))/(l.d*l.d)));
   const e=Math.hypot(a.x+(b.x-a.x)*t-p.x,a.y+(b.y-a.y)*t-p.y);
   if(e<d){d=e;best=l.name}
  }
  return best<0?'':this.data.names[best];
 }
 // Dijkstra over the street graph, a few thousand corners at most. Wheels avoid footpaths.
 route(from:Point,to:Point,wheels=false):Point[]{
  if(!wheels&&Math.hypot(to.x-from.x,to.y-from.y)<60&&this.clear(from,to))return [to];
  const reach=this.around(from,45).filter(i=>this.clear(from,this.nodes[i]));
  const near=(p:Point)=>(a:number,b:number)=>Math.hypot(this.nodes[a].x-p.x,this.nodes[a].y-p.y)-Math.hypot(this.nodes[b].x-p.x,this.nodes[b].y-p.y);
  const start=reach.sort(near(from))[0]??this.nearest(from),end=this.nearest(to);
  const dist=new Float64Array(this.nodes.length).fill(Infinity),prev=new Int32Array(this.nodes.length).fill(-1);
  const heap:[number,number][]=[[0,start]];dist[start]=0;
  while(heap.length){
   const [d,i]=heap[0],last=heap.pop()!;
   if(heap.length){
    let k=0;
    for(;;){let c=2*k+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=last[0])break;heap[k]=heap[c];k=c}
    heap[k]=last;
   }
   if(i===end)break;
   if(d>dist[i])continue;
   for(const l of this.links[i]){
    const e=d+l.d*(wheels&&l.kind>7?6:1);if(e>=dist[l.to])continue;
    dist[l.to]=e;prev[l.to]=i;
    let k=heap.length;heap.push([e,l.to]);
    while(k){const up=(k-1)>>1;if(heap[up][0]<=e)break;heap[k]=heap[up];k=up}
    heap[k]=[e,l.to];
   }
  }
  const path:Point[]=[];
  for(let i=end;i>=0;i=prev[i])path.unshift(this.nodes[i]);
  const last=path.at(-1)!;
  if(Math.hypot(last.x-to.x,last.y-to.y)>1&&this.clear(last,to))path.push(to);
  return path;
 }
 // Twelve deposit bottles a day, scattered over named streets and the same for everyone.
 bottles(day=today()):Point[]{
  const list:Point[]=[];
  for(let k=1;list.length<12&&k<4000;k++){
   const n=(Math.imul(day*31+k,0x9E3779B1)>>>8)%this.nodes.length,p=this.nodes[n];
   if(this.links[n].some(l=>l.name>=0)&&!list.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<150)&&this.outdoors(p))list.push(p);
  }
  return list;
 }
 place(id?:string){return this.places.find(p=>p.id===id)}
 start(save:Save){
  const p=save.town?{x:save.town[0],y:save.town[1]}:this.place('bahnhof')!.entry;
  return this.open(p.x,p.y)?p:this.nodes[this.nearest(p,true)];
 }
}
let loading:Promise<Town>|undefined;
export const loadTown=()=>loading??=fetch('/town.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>new Town(d)).catch(e=>{loading=undefined;throw e});

export const bottlesFound=(s:Save)=>s.finds?.[0]===today()?s.finds[1]:0;
export function collect(s:Save,i:number):Save{
 const mask=bottlesFound(s);
 if(i<0||i>11||mask&(1<<i))return s;
 const next=mask|(1<<i);
 return {...earn(s,10,next===4095?165:15),finds:[today(),next]};
}
// Position after a won street. Only the id is stored, the map resolves it on the next visit.
export function arrive(save:Save,site:number,mode:Mode):Save{
 const id=mode==='normal'?arrivals[site]:undefined,spot=spots.find(s=>s[0]===id);
 if(!spot)return save;
 return {...save,town:[Math.round((spot[2]-7.9705)*71764.3),Math.round((49.8674-spot[3])*111240)]};
}
