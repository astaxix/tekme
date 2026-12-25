import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Town,arrive,goalPlace,locals,eventSite} from '../src/lib/town';
import {journey,starter,sites,waves,reward,update,encounter,type Party} from '../src/lib/expedition';

const town=new Town(JSON.parse(readFileSync('public/town.json','utf8')));
test('Every place in Sprendlingen can be reached on foot from the station',()=>{
 const from=town.place('bahnhof')!.entry;
 for(const p of town.places){
  const path=town.route(from,p.entry),end=path.at(-1)!;
  assert.ok(town.open(p.entry.x,p.entry.y),p.id+' entry is blocked');
  assert.ok(Math.hypot(end.x-p.entry.x,end.y-p.entry.y)<1,p.id+' is cut off');
  assert.ok(Math.hypot(p.entry.x-p.x,p.entry.y-p.y)<70,p.id+' entry is too far away');
  let me=from;
  for(const q of path){
   for(let i=0;i<400&&Math.hypot(q.x-me.x,q.y-me.y)>1.4;i++){const d=Math.hypot(q.x-me.x,q.y-me.y);me=town.move(me,(q.x-me.x)/d,(q.y-me.y)/d)}
   assert.ok(Math.hypot(q.x-me.x,q.y-me.y)<=1.4,p.id+' runner stuck near '+Math.round(me.x)+','+Math.round(me.y));
  }
 }
});
test('Houses and the edge of the map stop a runner',()=>{
 const b=town.data.buildings.find(b=>b.length>8&&b[0]==='h')!;
 let x=0,y=0,n=0;for(let i=2;i<b.length;i+=2){x+=Number(b[i])/10;y+=Number(b[i+1])/10;n++}
 assert.equal(town.free(x/n,y/n),false);
 const edge=town.move(town.nodes[0],-5000,-5000);
 assert.ok(edge.x>=3&&edge.y>=3);
});
test('Each story chapter has a place and street names resolve',()=>{
 for(const goal of journey)assert.ok(town.place(goalPlace(goal)),sites[goal].name);
 assert.equal(goalPlace(-1),undefined);
 assert.equal(town.street(town.place('netto')!.entry).length>0,true);
 for(const kind of ['world','daily','raid'] as const)assert.ok(sites[eventSite(kind)]);
});
test('A won street leaves the runner at its end',()=>{
 const s=arrive(starter(1),0,'normal'),at=town.start(s),netto=town.place('netto')!.entry;
 assert.ok(Math.hypot(at.x-netto.x,at.y-netto.y)<40);
 assert.equal(arrive(starter(1),0,'roam').town,undefined);
 assert.deepEqual(town.start({...starter(1),town:[0,0]}),town.start({...starter(1),town:[0,0]}));
});
test('Street fights are single rounds, pay the repeat rate and never advance the story',()=>{
 for(const site of locals)assert.equal(waves(site,'roam'),1);
 const s=reward(starter(1),'street',0,1,'roam');
 assert.deepEqual(s.done,[]);assert.equal(s.coins,60);assert.equal(s.xp[1],80);
 const m={id:'a',name:'a',x:0,y:0,level:1,fighter:1,ready:true,last:0};
 const b=encounter([m],9,1,'x',0,'roam');
 assert.equal(b.world.road,undefined);assert.equal(b.world.players[1].character,sites[9].boss);
 const room:Party={members:[]};
 update(room,'a',{op:'join',x:1990,y:1700},0,'');
 assert.equal(room.members[0].x,1990);
 update(room,'a',{op:'start',site:9,mode:'roam'},1,'n');
 assert.equal(room.battle!.mode,'roam');
});
