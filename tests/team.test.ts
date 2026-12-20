import {test} from 'node:test';
import assert from 'node:assert/strict';
import {finish,pairing,type Series} from '../src/lib/team';
test('twenty parallel rounds settle once per lane and opponents rotate symmetrically',()=>{
 const s:Series={phase:'fight',round:1,rounds:20,results:[null,null],rotate:true,power:0,version:0,players:[],score:[0,0]};
 for(let i=1;i<=20;i++){
  const right=i%2?2:3;
  assert.deepEqual(pairing(s,0),[0,right]);assert.deepEqual(pairing(s,right),[0,right]);
  assert.deepEqual(pairing(s,1),[1,5-right]);
  finish(s,1,1);finish(s,1,0);assert.equal(s.round,i);
  finish(s,0,i===20?-1:0);
 }
 assert.deepEqual(s.score,[19,20]);assert.equal(s.phase,'over');
});
