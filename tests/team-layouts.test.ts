import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {ARENAS,winnerOf} from '../src/lib/arenas';
import {arenaPool,decks,teamScene} from '../src/lib/decks';
import {teamWorld,createWorld,step} from '../src/lib/engine';

test('Teamgame only offers the registered playable two-level layouts',()=>{
 assert.deepEqual([...arenaPool(true)].sort(),Object.keys(ARENAS).sort());
 for(const id of arenaPool(true)){
  assert.ok(existsSync('public'+teamScene(id)));
  const w=teamWorld([0,1,2,3],1,0,id);
  const p=w.players[0],d=decks[id];
  p.x=(d.left+d.right)/2;
  w.phase='fight';p.input.up=true;
  for(let i=0;i<120;i++)step(w,1/60);
  assert.equal(p.y,d.height,id);
  p.input.up=false;p.input.down=true;step(w,1/60);
  assert.ok(p.y<d.height,id);
  for(let i=0;i<100;i++)step(w,1/60);
  assert.equal(p.y,0,id);assert.equal(p.action,'crouch');
 }
});
test('Team-Solo retains basic arenas including the flat McDonald’s stage',()=>{
 assert.equal(arenaPool(false).length,23);
 assert.ok(arenaPool(false).includes('mcdonalds'));
 assert.notEqual(ARENAS.mcdonalds.asset,teamScene('mcdonalds'));
 assert.ok(existsSync('public'+ARENAS.mcdonalds.asset));
 const w=createWorld(0,1);w.phase='fight';
 w.players[0].input.up=true;step(w,1/60);w.players[0].input.up=false;
 for(let i=0;i<120;i++)step(w,1/60);
 assert.equal(w.players[0].y,0);
 assert.equal(winnerOf({votes:['salon','salon',null,null],until:0},['mcdonalds']),'mcdonalds');
});
for(const id of ['elisabeth','rewe'] as const)test(id+' has a walkable roof only in Teamgame',()=>{
 assert.ok(arenaPool(false).includes(id));
 assert.ok(existsSync('public'+ARENAS[id].asset));
 assert.notEqual(ARENAS[id].asset,teamScene(id));
 for(const team of [false,true]){
  const w=team?teamWorld([0,1,2,3],1,0,id):createWorld(0,1);
  w.phase='fight';
  const p=w.players[0];p.x=decks[id].left+120;p.input.up=true;
  step(w,1/60);p.input.up=false;
  for(let i=0;i<120;i++)step(w,1/60);
  assert.equal(p.y,team?decks[id].height:0);
  p.input.left=true;
  for(let i=0;i<120;i++)step(w,1/60);
  assert.equal(p.y,0);
 }
});

test('Mainz restaurant has two working tables and a clear entrance',()=>{
 for(const x of [390,1270,2150]){
  const w=teamWorld([0,1,2,3],1,0,'mcmainz');
  const p=w.players[0];
  p.x=x;w.phase='fight';p.input.up=true;
  for(let i=0;i<120;i++)step(w,1/60);
  assert.equal(p.y,x===1270?0:decks.mcmainz.height);
  p.input.up=false;p.input.down=true;
  for(let i=0;i<60;i++)step(w,1/60);
  assert.equal(p.y,0);
 }
});
