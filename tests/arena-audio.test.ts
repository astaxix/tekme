import {test} from 'node:test';
import assert from 'node:assert/strict';
import {battleSound} from '../src/lib/arena-audio';
import {createWorld,step} from '../src/lib/engine';
import {FIGHTERS} from '../src/lib/fighters';
import {THIRD} from '../src/lib/special-three';
import clips from '../src/lib/foley.json';

test('each fighter has three unique special sounds and a hit reaction',()=>{
 const keys=new Set<string>();
 for(const f of FIGHTERS){
  for(const key of [f.skill1,f.skill2,THIRD[f.id].kind,'hurt'+f.id]){
   assert.ok(Object.hasOwn(clips,key),key);
   assert.ok(!keys.has(key));keys.add(key);
  }
 }
});
test('a swing precedes impact, repeated snapshots do not repeat it, blocks suppress hurt',()=>{
 for(const block of [false,true]){
  const log:string[]=[],sound=battleSound(key=>log.push(key));
  const w=createWorld(0,4);w.phase='fight';w.players[1].x=w.players[0].x+125;
  w.players[0].input.punch=true;w.players[1].input.block=block;
  for(let i=0;i<17;i++){step(w,1/60);sound(w,false);sound(w,false);}
  assert.deepEqual(log,block?['fight','punch','guard']:['fight','punch','strike','hurt4']);
 }
});
