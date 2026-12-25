import test from 'node:test';
import assert from 'node:assert/strict';
import {encounter,simulate} from '../src/lib/expedition';
import {routes,routeFinish,scrollX} from '../src/lib/bahnhofstrasse';

for(const site of [0,1,2,22,23,9,7,8])for(const size of [1,4])test('Route '+site+' with '+size+' players',()=>{
 const finish=routeFinish(site);
 const members=Array.from({length:size},(_,i)=>({id:String(i),name:'A',level:1,fighter:1,x:0,y:0,ready:true,last:0}));
 const battle=encounter(members,site,1,'run',0),w=battle.world;
 w.phase='fight';
 const seen=new Set<number>();
 for(let frame=0;frame<7500;frame++){
  seen.add(w.road!.index);
  for(const p of w.players.slice(0,size)){
   p.input.right=true;
   p.input.up=frame%76===0;
  }
  simulate(battle,1/60);
  if(w.players[0].x>=finish)break;
 }
 assert.deepEqual([...seen],routes[site]!.patrols.map((_,i)=>i));
 assert.ok(w.players[0].x>=finish);
 assert.equal(w.phase,'fight');
 assert.equal(w.players[size].character,({0:0,1:30,2:9,7:11,8:10,9:5,22:6,23:20} as Record<number,number>)[site]);
 w.players[size].hp=0;
 simulate(battle,1/60);
 assert.equal(w.winner,0);
 assert.equal(encounter(members,15,1,'later',0).world.road,undefined);
});

test('A guest can run ahead without moving the leader camera',()=>{
 const members=['leader','guest'].map(id=>({id,name:id,level:1,fighter:1,x:0,y:0,ready:true,last:0}));
 const b=encounter(members,0,1,'split',0),w=b.world;
 w.phase='fight';
 w.players[1].input.right=true;
 for(let i=0;i<1200;i++)simulate(b,1/60);
 assert.equal(scrollX(w,0),0);
 assert.ok(scrollX(w,1)>3000);
 w.players[0].input.right=true;
 for(let i=0;i<120;i++)simulate(b,1/60);
 assert.ok(scrollX(w,0)>0);
});
