import {test} from 'node:test';
import assert from 'node:assert/strict';
import {type Party,encounter,simulate,waves,update,starter,reward,level} from '../src/lib/expedition';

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

test('Event rewards do not bypass the campaign, and raids pay once a week',()=>{
 const s=starter(0);
 const a=reward(s,'a',4,5,'raid');
 const b=reward(a,'b',4,5,'raid');
 assert.deepEqual(b.done,[]);
 assert.equal(a.coins,620);
 assert.ok(b.coins-a.coins<200);
 assert.equal(waves(4,'raid'),5);
 assert.equal(waves(4,'world'),1);
 assert.equal(reward(b,'c',5,9,'endless').best,9);
 assert.equal(reward(s,'d',0,1,'world').coins,410);
 assert.equal(reward(s,'e',0,1,'daily').coins,260);
});
const duo=['a','b'].map(id=>({id,name:id,x:0,y:0,level:1,fighter:1,ready:true,last:0}));
test('Two guards consume power and strike together, a fallen ally can be revived',()=>{
 const b=encounter(duo,0,1,'fight',0);
 b.world.phase='fight';
 const [first,second,boss]=b.world.players;
 first.input.block=second.input.block=true;
 simulate(b,1/60);
 assert.equal(boss.hp,b.max-60);
 second.hp=0;
 for(let i=0;i<122;i++)simulate(b,1/60);
 assert.ok(second.hp>0);
 assert.deepEqual(b.revived,[1]);
});
test('Telegraphed boss moves are resolved once and respect blocking',()=>{
 const b=encounter(duo,0,1,'fight',0);
 b.world.phase='fight';
 const [first,second]=b.world.players;
 first.input.block=true;
 b.attack={at:0,lanes:[first.x],radius:500};
 simulate(b,1/60);
 assert.equal(first.hp,102);assert.equal(second.hp,95);
 simulate(b,1/60);
 assert.equal(second.hp,95);
});
