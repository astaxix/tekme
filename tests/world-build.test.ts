import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalize} from '../src/lib/world-build';
import {encounter,simulate,sites,type Member} from '../src/lib/expedition';
import {hurt} from '../src/lib/engine';
import {storyArena,STORY} from '../src/lib/story';
import {ARENAS} from '../src/lib/arenas';
import {existsSync} from 'node:fs';

const hero:Member={fighter:1,id:'a',name:'Robin',level:1,last:0,ready:true,x:0,y:0};
test('Ranks require their parent, enforce a budget, and disallow duplicate or locked spells',()=>{
 const r=Array(25).fill(0);r[1]=3;r[20]=1;r[21]=1;r[22]=4;
 const b=normalize({r,spells:[1,1,2]},1);
 assert.equal(b.r[1],0);assert.equal(b.r[22],1);assert.deepEqual(b.spells,[1,0,0]);
});
test('Equipment, armor and emergency healing only affect their owner',()=>{
 const r=Array(25).fill(0);r[0]=r[2]=r[5]=1;
 const b=encounter([{...hero,build:normalize({r,gear:[1]},1)},hero],0,1,'t',0);
 const [p,q]=b.world.players;
 assert.equal(p.hp,121);assert.equal(q.hp,105);
 hurt(p,100);assert.ok(Math.abs(p.hp-30.05)<.001);hurt(p,10);assert.ok(Math.abs(p.hp-20.35)<.001);
});
for(const spell of [1,2,3])test('World spell '+spell+' replaces special I and consumes 50 PP',()=>{
 const r=Array(25).fill(0);r.fill(1,20,25);
 const b=encounter([{...hero,level:12,build:normalize({r,spells:[spell]},12)}],0,1,'b',0);
 const [p,boss]=b.world.players;
 b.world.phase='fight';p.hp=55;p.input.special=true;simulate(b,1/60);
 assert.equal(p.energy,5);assert.equal(p.cast?.spell,spell);
 if(spell===2)assert.ok(p.hp>55);else assert.ok(boss.hp<b.max);
 if(spell===3)assert.ok(boss.slowUntil!>2);
});
test('New arenas have duel art, campaign stages and playable World encounters',()=>{
 for(const site of [8,9,10,11,12,13,14]){
  const id=sites[site].id;
  assert.ok(existsSync('public'+ARENAS[id].asset));
  assert.ok(STORY.some((_,i)=>storyArena(i)===id));
  const b=encounter([hero],site,1,'s',0);
  assert.equal(b.world.arena,id);
  for(let i=0;i<420;i++)simulate(b,1/60);
  assert.ok(b.attack||b.next);
 }
});
