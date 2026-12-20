import {test} from 'node:test';
import assert from 'node:assert/strict';
import {STRIKE_TIMING} from '../src/lib/engine';
import {kickFrame,kickWeight} from '../src/lib/strike-visual';

for(const kick of ['kick','airKick','spinKick'] as const)test(kick+' keeps the planted silhouette and shows extension for the real hit window',()=>{
 const t=STRIKE_TIMING[kick];
 assert.equal(kickFrame(kick,0),0);
 for(let i=0;i<=24;i++)assert.equal(kickFrame(kick,t.active+(t.activeEnd-t.active)*i/24),3);
 assert.equal(kickFrame(kick,t.duration),5);
 for(let i=0;i<=64;i++){
  const a=kickWeight(kick,t.duration*i/64);
  assert.ok(Math.abs(a.lean)<.15&&Math.abs(a.x)<=14&&Math.abs(a.y)<=6);
 }
 assert.deepEqual(kickWeight(kick,t.active,true),{x:0,y:0,lean:0});
});

import {spriteRegion} from '../src/lib/sprite-region';
import atlas from '../src/lib/animation-atlas.json';
test('the Robin guard frame excludes bleed above his head without shifting floor alignment',()=>{
 const f=atlas.poses.frames[8],r=spriteRegion('poses',8,f);
 assert.equal(r.y,f.y+16);
 assert.equal(r.y+r.h,f.y+f.h);
 assert.equal(r.x,f.x);assert.equal(r.w,f.w);
});
test('all corrected atlas regions stay inside their frame and keep the bottom baseline',()=>{
 for(const name of ['poses','specials','robin'] as const)atlas[name].frames.forEach((f,i)=>{
  const r=spriteRegion(name,i,f);
  assert.ok(r.w>0&&r.h>0&&r.x>=f.x&&r.y>=f.y&&r.x+r.w<=f.x+f.w&&r.y+r.h===f.y+f.h);
 });
});

test('Laura guard includes both soles and jump does not recapture the shoes',()=>{
 const guard=atlas.poses.frames[11],jump=atlas.poses.frames[18];
 const g=spriteRegion('poses',11,guard),j=spriteRegion('poses',18,jump);
 assert.equal(g.y+g.h,500);
 assert.ok(g.x+g.w>=1169);
 assert.equal(guard.y+guard.baseline,499);
 assert.equal(j.y,506);
});
