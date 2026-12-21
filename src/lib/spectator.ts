import type {World} from './engine';

// Keep a short playout buffer for the 24 Hz feed. Never simulate attacks locally.
export class SpectatorFeed{
 private queue:World[]=[];
 private cursor=0;
 private latest=-1;
 constructor(private round:number){}
 push(w:World){
  if(w?.round!==this.round||!Number.isSafeInteger(w.tick)||w.tick<=this.latest||
     w.players?.length!==2||!Array.isArray(w.skills)||!Array.isArray(w.effects))return false;
  this.latest=w.tick;
  if(!this.queue.length||w.tick-this.cursor>18||w.phase==='roundover'){
   this.queue=[];this.cursor=w.tick;
  }
  this.queue.push(w);
  return true;
 }
 sample(dt:number){
  const frames=this.queue;
  if(!frames.length)return;
  // Catch up after a burst. Hold the last known state if the connection stalls.
  this.cursor=Math.min(this.latest,Math.max(this.cursor+dt*60,this.latest-6));
  while(frames.length>1&&frames[1].tick<=this.cursor)frames.shift();
  const [a,b]=frames;
  if(!b||a.phase!==b.phase)return a;
  const u=(this.cursor-a.tick)/(b.tick-a.tick);
  const players=a.players.map((p,i)=>{
   const q=b.players[i];
   if(p.action!==q.action)return p;
   return {...p,x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u,actionTime:p.actionTime+(q.actionTime-p.actionTime)*u};
  }) as World['players'];
  return {...a,players};
 }
}
