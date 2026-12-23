import {test} from 'node:test';
import assert from 'node:assert/strict';
import {supplies,outfits,tradeExtra,priceOf} from '../src/lib/collection';
import {appearance,unpack} from '../src/lib/street';
import {encounter,simulate,starter,update,type Party,type Save} from '../src/lib/expedition';
import {activate} from '../src/lib/extras';
import {createWorld} from '../src/lib/engine';

test('40 purchases persist by fighter, charge once and pass only looks to PvP',()=>{
 assert.equal(supplies.length,20);assert.equal(outfits.length,20);
 for(const kind of ['style','supply'] as const)for(let i=0;i<20;i++){
  const save:Save={...starter(1),coins:priceOf(kind,i)};
  const owned=tradeExtra(save,kind,i);
  assert.equal(owned.coins,0);
  const equipped=tradeExtra(owned,kind,i);
  assert.equal(equipped.loadouts![1][kind],i+1);
  assert.equal(unpack(appearance(equipped,1)).style,kind==='style'?i+1:undefined);
  assert.equal(appearance(equipped,2),0);
  assert.equal(tradeExtra(equipped,kind,i).loadouts![1][kind],0);
 }
});
test('Every item changes combat and team items leave downed players alone',()=>{
 for(let item=1;item<=20;item++){
  const [p,boss]=createWorld(0,1).players;
  p.hp=20;boss.energy=80;p.energy=0;
  const ally={...p,hp:0},initial=JSON.stringify([p,boss]);
  activate(item,p,[p,ally],boss,1);
  assert.notEqual(JSON.stringify([p,boss]),initial,String(item));
  assert.equal(ally.hp,0);
 }
});
test('Four players follow only the leader, wait for their assets, and use one item each',()=>{
 const room:Party={members:[]};
 const build={gear:[],r:[],spells:[],supply:1};
 for(let i=0;i<4;i++){
  update(room,String(i),{op:'join',fighter:i,build},0,'');
  update(room,String(i),{op:'sync',fighter:i,build,ready:true,scene:{panel:i===0?'story':'dungeons'}},1,'');
 }
 assert.equal(room.scene?.panel,'story');
 const solo=encounter(room.members.slice(0,1),2,1,'solo',0);
 update(room,'0',{op:'start',site:2,build},2,'fight');
 const b=room.battle!;
 assert.ok(b.max>solo.max*3);
 assert.ok(b.world.players[4].strikeScale!>1.3);
 for(let i=0;i<3;i++)update(room,String(i),{loaded:b.id},1000+i*500,'');
 assert.equal(b.world.tick,0);
 update(room,'3',{loaded:b.id},2200,'');
 assert.equal(b.waitSince,undefined);
 b.world.phase='fight';
 for(const p of b.world.players.slice(0,4)){p.hp=15;p.input.supply=true}
 simulate(b,1/60);simulate(b,1/60);
 assert.deepEqual(b.used,[0,1,2,3]);
 for(const p of b.world.players.slice(0,4))assert.equal(p.hp,55);
});
