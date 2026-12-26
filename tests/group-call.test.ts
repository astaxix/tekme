import assert from 'node:assert/strict';
import test from 'node:test';
import {CALL_TIME,starter,update,type Party} from '../src/lib/expedition';
import {bottlesFound,collect} from '../src/lib/town';

function group(n:number){
 const room:Party={members:[]};
 for(let i=0;i<n;i++)update(room,String(i),{op:'join',fighter:i,level:9,x:100,y:100},1,'');
 return room;
}
const win=(room:Party)=>{const b=room.battle!;b.world.phase='over';b.world.winner=0};

test('any member can call the group and only those who say yes fight',()=>{
 const room=group(4);
 update(room,'2',{op:'call',site:3,mode:'roam',difficulty:1},10,'c');
 assert.equal(room.call?.from,'2');assert.equal(room.call?.left,CALL_TIME);
 update(room,'0',{op:'answer',call:'c',join:true},1000,'');
 update(room,'1',{op:'answer',call:'c',join:false},1100,'');
 update(room,'3',{op:'answer',call:'old',join:true},1200,'');
 assert.ok(!('battle' in room)||!room.battle);
 for(const t of [3000,4900])for(const id of ['0','1','2','3'])update(room,id,{op:'sync'},t,'');
 assert.ok(!('battle' in room)||!room.battle);
 update(room,'2',{op:'sync'},10+CALL_TIME+700,'');
 assert.deepEqual(room.battle?.ids,['0','2']);assert.equal(room.battle?.id,'c');assert.equal(room.battle?.mode,'roam');
 assert.equal(room.call,undefined);
});

test('the fight starts at once when everybody has answered',()=>{
 const room=group(2);
 update(room,'1',{op:'call',site:3},10,'c');
 update(room,'0',{op:'answer',call:'c',join:true},400,'');
 assert.deepEqual(room.battle?.ids,['0','1']);
});

test('members on the map keep walking, may leave, and earn nothing from the fight',()=>{
 const room=group(3);
 update(room,'1',{op:'call',site:3,mode:'raid'},10,'c');
 update(room,'0',{op:'answer',call:'c',join:false},20,'');update(room,'2',{op:'answer',call:'c',join:true},30,'');
 update(room,'0',{op:'sync',x:777,y:55,input:{left:true}},40,'');
 assert.equal(room.members[0].x,777);
 update(room,'1',{op:'sync',loaded:'c'},50,'');assert.ok(room.battle!.waitSince!==undefined);
 update(room,'2',{op:'sync',loaded:'c'},60,'');assert.equal(room.battle!.waitSince,undefined);
 update(room,'0',{op:'leave'},70,'');
 update(room,'3',{op:'join',fighter:4,level:1},80,'');
 win(room);update(room,'2',{op:'sync'},90,'');
 assert.deepEqual(room.loot?.at(-1)?.ids,['1','2']);
 // The first one still in the fight leads on to the next room.
 update(room,'3',{op:'next',battle:'c'},100,'x');assert.equal(room.battle!.id,'c');
 update(room,'1',{op:'flee',battle:'c'},110,'');
 update(room,'2',{op:'next',battle:'c'},120,'d');
 assert.equal(room.battle!.id,'d');assert.deepEqual(room.battle!.ids,['2']);
 update(room,'2',{op:'flee',battle:'d'},130,'');
 assert.equal(room.battle,undefined);assert.equal(room.members.length,3);
});

test('a caller who leaves takes the call along',()=>{
 const room=group(2);
 update(room,'0',{op:'call',site:3},10,'c');update(room,'0',{op:'leave'},20,'');
 assert.equal(room.call,undefined);
 update(room,'1',{op:'sync'},9000,'');assert.equal(room.battle,undefined);
});

test('bottles pay once a day each and a bonus for all twelve',()=>{
 let s=starter(1);const coins=s.coins;
 for(let i=0;i<12;i++)s=collect(collect(s,i),i);
 assert.equal(s.coins-coins,11*15+165);assert.equal(bottlesFound(s),4095);
 assert.equal(bottlesFound({...s,finds:[1,4095]}),0);
});
