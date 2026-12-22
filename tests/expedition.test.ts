import {test} from 'node:test';
import assert from 'node:assert/strict';
import {type Party,update,starter,reward,level} from '../src/lib/expedition';

test('Progress belongs to the selected fighter and a fight pays once',()=>{
 const save=reward({...starter(1),xp:{1:0,2:0}},'win',0,1);
 assert.equal(level(save.xp[1]),2);
 assert.equal(save.xp[2],0);
 assert.equal(reward(save,'win',0,1),save);
 assert.deepEqual(save.done,[0]);
});
for(let n=1;n<=4;n++)test('Dungeon team size '+n,()=>{
 const room:Party={members:[]};
 const ids=Array.from({length:n},(_,i)=>String(i));
 for(const id of ids){
  update(room,id,{op:'join'},0,'');
  update(room,id,{ready:true},1,'');
 }
 update(room,'0',{op:'start',site:3},2,'fight');
 const b=room.battle!;
 assert.equal(b.world.players.length,n+1);
 if(n>1){
  update(room,ids.shift()!,{op:'leave'},3,'');
  assert.equal(b.world.players[0].hp,0);
 }
 update(room,ids[0],{},350,'');
 b.world.phase='over';b.world.winner=0;
 update(room,ids[0],{op:'next',battle:'fight'},351,'second');
 assert.deepEqual(room.loot?.[0].ids,ids);
 assert.deepEqual(room.battle?.ids,ids);
 assert.equal(room.battle?.wave,2);
});
