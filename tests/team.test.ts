import {test} from 'node:test';
import assert from 'node:assert/strict';
import {finish,pairing,scheduledPair,type Series} from '../src/lib/team';
function game():Series{return {phase:'fight',round:1,rounds:30,power:0,version:0,players:[],score:[0,0]}}
test('one live duel at a time, alternating pairs through a 30:29 final',()=>{
 const s=game();
 for(let i=1;i<=59;i++){
  const lane=(i-1)%2;
  assert.equal(s.phase,'fight');
  s.activePair=scheduledPair(s.round);
  assert.deepEqual(pairing(s),[[0,2],[1,3],[0,3],[1,2]][(i-1)%4]);
  finish(s,1-lane,1);assert.equal(s.round,i);
  finish(s,lane,lane);
 }
 assert.deepEqual(s.score,[30,29]);assert.equal(s.phase,'over');
 finish(s,0,1);assert.deepEqual(s.score,[30,29]);
});
test('draws rotate without scoring and either team can sweep',()=>{
 const s=game();
 finish(s,0,-1);assert.deepEqual(s.score,[0,0]);assert.deepEqual(pairing(s),[1,3]);
 for(let i=0;i<30;i++)finish(s,pairing(s)[0],1);
 assert.equal(s.phase,'over');assert.deepEqual(s.score,[0,30]);
});

test('an already provisioned room retains its pairing until the current round ends',()=>{
 const s=game();
 s.round=3;
 assert.deepEqual(pairing(s),[0,2]);
 finish(s,0,1);
 s.activePair=scheduledPair(s.round);
 assert.deepEqual(pairing(s),[1,2]);
});

for(const rounds of [10,20,30])test('team victory at '+rounds+' wins',()=>{
 const s={...game(),rounds};
 for(let i=0;i<rounds;i++){
  assert.equal(s.phase,'fight');
  s.activePair=scheduledPair(s.round);
  finish(s,s.activePair[0],0);
 }
 assert.equal(s.phase,'over');
 assert.equal(s.score[0],rounds);
});
