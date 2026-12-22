import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankInput,createWorld,step,stageEnd} from '../src/lib/engine';
import {FIGHTERS} from '../src/lib/fighters';

function setup(character:number,dir:number,gap:number){
 const world=createWorld(character,0),[p,q]=world.players;
 world.phase='fight';p.x=640-dir*140;q.x=p.x+dir*gap;
 function frames(n:number){while(n--)step(world,1/60)}
 function pull(up:boolean,hold=4){
  p.input={...blankInput(),left:dir<0,right:dir>0,up,down:!up};
  frames(hold);p.input=blankInput();
 }
 return {p,q,frames,pull,world};
}
for(const dir of [-1,1])for(const flip of [true,false]){
 test('all fighters cross cleanly '+dir+' '+(flip?'flip':'slide'),()=>{
  for(const f of FIGHTERS){
   const {p,q,pull,frames}=setup(f.id,dir,190);
   pull(flip);frames(4);pull(flip);
   assert.equal(p.dodge?.flip,flip);
   const facing=p.facing;
   frames(flip?26:9);
   assert.equal(p.facing,facing);
   if(flip)assert.ok(p.y>135);
   frames(60);
   assert.equal(p.y,0);assert.ok((p.x-q.x)*dir>=100-1e-6);
   assert.equal(p.facing,-dir);assert.equal(p.dodge,undefined);
  }
 });
}
test('normal running jump passes a rival, walking stays blocked',()=>{
 for(const up of [true,false]){
  const {p,q,frames}=setup(2,1,125);
  p.input.right=true;p.input.up=up;frames(65);
  assert.ok(up?p.x>q.x+99:p.x<=q.x-99);
 }
});
test('cornered opponents cannot trap a slide inside the boundary',()=>{
 const {p,q,frames,pull,world}=setup(1,1,120);
 q.x=stageEnd(world)-20;p.x=q.x-120;
 pull(false);frames(4);pull(false);frames(45);
 assert.ok(q.x-p.x>=99.99);
});
test('second diagonal pull can follow a vertical jump and partial release',()=>{
 const {p,frames,pull}=setup(2,1,250);
 p.input.up=true;frames(4);pull(true);frames(18);pull(true);
 assert.ok(p.dodge?.flip);
});
