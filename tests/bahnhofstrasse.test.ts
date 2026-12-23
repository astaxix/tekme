import test from 'node:test';
import assert from 'node:assert/strict';
import {encounter,simulate} from '../src/lib/expedition';
import {finish} from '../src/lib/bahnhofstrasse';

for(const size of [1,4])test('Bahnhof to Netto with '+size+' players',()=>{
 const members=Array.from({length:size},(_,i)=>({id:String(i),name:'A',level:1,fighter:1,x:0,y:0,ready:true,last:0}));
 const battle=encounter(members,0,1,'run',0),w=battle.world;
 w.phase='fight';
 const seen=new Set<number>();
 for(let frame=0;frame<5000;frame++){
  seen.add(w.road!.index);
  for(const p of w.players.slice(0,size)){
   p.input.right=true;
   p.input.up=frame%76===0;
  }
  simulate(battle,1/60);
  if(w.players[0].x>=finish)break;
 }
 assert.deepEqual([...seen],[0,1,2,3,4,5]);
 assert.ok(w.players[0].x>=finish);
 assert.equal(w.phase,'fight');
 w.players[size].hp=0;
 simulate(battle,1/60);
 assert.equal(w.winner,0);
 assert.equal(encounter(members,1,1,'later',0).world.road,undefined);
});
