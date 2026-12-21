import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorld,step,STRIKE_TIMING} from '../src/lib/engine';
import {SpectatorFeed} from '../src/lib/spectator';
import {spriteRegion} from '../src/lib/sprite-region';
import oli from '../src/lib/oli.json';

test('watchers smooth consecutive snapshots and skip stale or unrelated frames',()=>{
 const feed=new SpectatorFeed(1);
 const w=createWorld(0,1);w.phase='fight';
 const start=w.players[0].x;w.tick=10;assert.ok(feed.push(structuredClone(w)));
 w.players[0].x+=30;w.tick=13;assert.ok(feed.push(structuredClone(w)));
 assert.equal(feed.sample(1/60)?.players[0].x,start+10);
 assert.equal(feed.push({...w,tick:11}),false);
 assert.equal(feed.push({...w,round:2,tick:45}),false);
 w.tick=780;assert.ok(feed.push(structuredClone(w)));
 assert.equal(feed.sample(0)?.tick,780);
 w.phase='roundover';w.tick++;
 assert.ok(feed.push(w));assert.equal(feed.sample(0)?.phase,'roundover');
});

test('all Oli and helper poses sample inside the frame without shifting the anchor',()=>{
 for(const [index,f] of oli.crew14.frames.entries()){
  const r=spriteRegion('crew14',index,f);
  assert.ok(r.x>=f.x+2&&r.y>=f.y+2&&r.x+r.w<=f.x+f.w-2&&r.y+r.h<=f.y+f.h-2);
  assert.equal(r.left,r.x-f.x);assert.equal(r.top,r.y-f.y);
 }
});

for(const strike of ['punch','kick','spinKick','airKick'] as const){
 test(strike+' damages without interrupting an attack',()=>{
  for(const action of ['special','special2','special3','kick','punch'] as const){
   const w=createWorld(1,17);w.phase='fight';
   const [a,b]=w.players;b.x=a.x+140;
   a.action=strike;a.actionTime=STRIKE_TIMING[strike].active-.01;
   if(strike==='airKick')a.y=70;
   b.action=action;b.actionTime=.05;
   step(w,1/60);
   assert.ok(b.hp<100);assert.ok(a.energy>0);assert.equal(b.action,action);
   assert.ok(b.actionTime>.05);assert.equal(b.x,a.x+140);
  }
 });
}
test('specials interrupt windup and lethal basic hits still knock out',()=>{
 const w=createWorld(17,18);w.phase='fight';
 const [a,b]=w.players;b.x=a.x+145;
 a.action='special';a.actionTime=.29;b.action='special2';step(w,1/60);
 assert.equal(b.action,'hit');
 b.hp=1;b.stun=0;b.action='special';a.action='punch';a.actionTime=.115;a.hit=false;
 step(w,1/60);assert.equal(b.action,'ko');
});
