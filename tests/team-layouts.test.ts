import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {ARENAS,winnerOf} from '../src/lib/arenas';
import {arenaPool,decks,teamScene} from '../src/lib/decks';
import {teamWorld,createWorld,step} from '../src/lib/engine';

test('Teamgame only offers the six playable two-level layouts',()=>{
 assert.deepEqual([...arenaPool(true)].sort(),['bathroom','bingen','mainz','mcdonalds','salon','sprendlingen']);
 for(const id of arenaPool(true)){
  assert.ok(existsSync('public'+teamScene(id)));
  const w=teamWorld([0,1,2,3],1,0,id);
  const p=w.players[0],d=decks[id];
  p.x=(d.left+d.right)/2;
  w.phase='fight';p.input.up=true;
  for(let i=0;i<120;i++)step(w,1/60);
  assert.equal(p.y,d.height,id);
 }
});
test('Team-Solo retains basic arenas including the flat McDonald’s stage',()=>{
 assert.equal(arenaPool(false).length,6);
 assert.ok(arenaPool(false).includes('mcdonalds'));
 assert.notEqual(ARENAS.mcdonalds.asset,teamScene('mcdonalds'));
 assert.ok(existsSync('public'+ARENAS.mcdonalds.asset));
 const w=createWorld(0,1);w.phase='fight';
 w.players[0].input.up=true;step(w,1/60);w.players[0].input.up=false;
 for(let i=0;i<120;i++)step(w,1/60);
 assert.equal(w.players[0].y,0);
 assert.equal(winnerOf({votes:['salon','salon',null,null],until:0},['mcdonalds']),'mcdonalds');
});
