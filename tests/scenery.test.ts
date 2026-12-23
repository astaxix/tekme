import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scenery} from '../src/lib/world-props';
import {decks} from '../src/lib/decks';
import {sites} from '../src/lib/expedition';
import {createWorld,step} from '../src/lib/engine';

test('Story scenery supports landing, a single trampoline bounce, and drop-through',()=>{
 for(const site of sites){
  const props=scenery[site.id]??[{...decks[site.id],kind:"furniture"}];
  assert.ok(props.length);
  for(const d of props)for(const x of d.kind==='trampoline'?[d.left+1,(d.left+d.right)/2,d.right-1]:[(d.left+d.right)/2]){
   const w=createWorld(0,1);
   w.partySize=1;w.arena=site.id;w.phase='fight';
   const [p,q]=w.players;q.x=2400;p.x=x;
   p.input.up=true;
   let bounces=0,lowest=Infinity,peak=0;
   for(let i=0;i<200;i++){
    const loaded=p.bounceAt!==undefined;
    step(w,1/60);
    p.input.up=false;
    if(p.bounceAt!==undefined)lowest=Math.min(lowest,p.y);
    if(loaded&&p.bounceAt===undefined&&p.vy>1000)bounces++;
    if(bounces)peak=Math.max(peak,p.y);
   }
   assert.equal(bounces,d.kind==='trampoline'?1:0,site.id);
   if(d.kind==='trampoline'){assert.ok(lowest<65);assert.ok(peak>580)}
   assert.equal(p.y,d.height,site.id+' '+d.kind);
   p.input.down=true;
   for(let i=0;i<60;i++)step(w,1/60);
   assert.equal(p.y,0);
  }
 }
});
