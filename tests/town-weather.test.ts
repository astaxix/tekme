import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Town} from '../src/lib/town';
import {TownLife} from '../src/lib/town-life';
import {golden,newYear,weather,weatherNames} from '../src/lib/town-weather';

test('Weather is the same for everyone, fits the season and brings each kind',()=>{
 const seen=new Set<string>();
 for(let i=0;i<900;i++){
  const winter=new Date(2026,0,3,0,i*20),summer=new Date(2026,6,3,0,i*20);
  assert.equal(weather(winter),weather(new Date(winter)));
  if(winter.getMonth()<2){const w=weather(winter);seen.add(w);assert.ok(w!=='rain'&&w!=='storm')}
  if(summer.getMonth()<8){const w=weather(summer);seen.add(w);assert.ok(w!=='snow'&&w!=='blizzard')}
 }
 assert.deepEqual([...seen].sort(),Object.keys(weatherNames).sort());
});
test('Golden light and fireworks keep to their hours',()=>{
 assert.equal(golden(new Date(2026,5,1,13)),0);assert.ok(golden(new Date(2026,11,1,17,12))>.9);
 assert.ok(newYear(new Date(2026,11,31,23)));assert.ok(newYear(new Date(2027,0,1,1)));assert.ok(!newYear(new Date(2026,11,30,23)));
});
test('The Christmas market never blocks a way through town',t=>{
 t.mock.timers.enable({apis:['Date'],now:new Date(2026,11,20,12)});
 const town=new Town(JSON.parse(readFileSync('public/town.json','utf8'))),before=town.grid.slice();
 new TownLife(town);
 assert.ok(town.grid.some((v,i)=>v!==before[i]),'no stall was built');
 // The nodes and entries people walk through stay open.
 for(const p of town.places)assert.ok(town.open(p.entry.x,p.entry.y),p.id);
 const m=town.place('markt')!.entry;
 for(const i of town.around(m,90))for(const l of town.links[i]){
  const a=town.nodes[i],b=town.nodes[l.to];
  for(let k=0;k<=1;k+=.1){const x=Math.floor(a.x+(b.x-a.x)*k),y=Math.floor(a.y+(b.y-a.y)*k);assert.equal(town.grid[y*town.w+x],before[y*town.w+x])}
 }
});
