import test from 'node:test';
import assert from 'node:assert/strict';
import {encounter} from '../src/lib/expedition';
import {step} from '../src/lib/engine';
import {normalize} from '../src/lib/world-build';
import {signatures,countFor,healing} from '../src/lib/story-moves';
test('unlocked moves share the tree budget and cannot be duplicated',()=>{
 assert.deepEqual(normalize({mastery:3,r:[2],spells:[4,4,5]},1).spells,[4,0,0]);
 assert.deepEqual(normalize({spells:[4,5]},6).spells,[0,0,0]);
});
signatures.forEach((pair,fighter)=>pair.forEach(([title],i)=>test(title,()=>{
 const w=encounter([{id:'p',name:'A',level:6,fighter,x:0,y:0,ready:true,last:0,build:{r:[],spells:[4+i,0,0],gear:[],mastery:3}}],8,1,'id',0).world;
 w.phase='fight';
 const [p,q]=w.players,k=fighter*2+i;
 p.hp=35;p.energy=100;q.x=p.x+180;q.hp=500;
 p.input.special=true;step(w,1/60);p.input.special=false;
 assert.equal(p.signature?.key,k);
 let hits=0;
 for(let j=0;j<97;j++){
  step(w,1/60);
  if(j===45&&k===60)assert.equal(p.hp,35);
  if(j===45&&k===28)assert.ok((q.vanUntil??0)>w.time);
  if(j===55&&k===24)assert.ok(p.x>q.x);
  if(w.effects.some(e=>e.id===w.tick*100+k))hits++;
 }
 if(healing[k])assert.ok(p.hp>=34+healing[k]);
 if(k===1)assert.ok(p.more);
 else if(!healing[k]||k===15){assert.ok(q.hp<500);assert.equal(hits,countFor(k))}
 if(k===28){assert.ok(q.poison>0);assert.ok((q.slowUntil??0)>w.time);assert.equal(q.vanUntil,undefined)}
 if(k===13)assert.ok(q.poison);
 if(k===7)assert.equal(q.action,'crouch');
 if(k===3||k===5)assert.ok(q.x>p.x+180);
})));
