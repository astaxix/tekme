import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankInput,createWorld,step,teamWorld,currentTechnique} from '../src/lib/engine';
import {FIGHTERS} from '../src/lib/fighters';

function duel(dir=1,id=0){
 const w=createWorld(id,1);
 w.phase='fight';
 const [p,q]=w.players;
 p.x=600;q.x=600+dir*150;
 function frames(n:number){for(let i=0;i<n;i++)step(w,1/60);}
 function tap(keys:Partial<typeof p.input>){
  p.input={...blankInput(),...keys};frames(1);p.input=blankInput();
 }
 return {p,q,frames,tap};
}
test('turn strikes face the opponent from either side for every fighter',()=>{
 for(const dir of [-1,1])for(const id of FIGHTERS.keys())for(const key of ['punch','kick']){
  const {p,q,frames,tap}=duel(dir,id);
  tap({left:dir===1,right:dir===-1,[key]:true});
  assert.equal(currentTechnique(p),key==='kick'?'roundhouse':'backfist');
  frames(21);
  assert.ok(q.hp<100&&dir*(q.x-600)>150);
 }
});
test('tornado hits twice but grants energy once',()=>{
 for(const up of [true,false]){
  const {p,q,tap,frames}=duel();
  tap({kick:true,up,down:!up});
  frames(17);
  const hp=q.hp;
  assert.ok(hp<100);
  frames(16);
  assert.ok(Math.abs(hp-q.hp-4*FIGHTERS[0].damage)<.001);
  assert.equal(p.energy,16);
 }
});
test('jump clears sweep and duck avoids aerial tornado',()=>{
 for(const up of [true,false]){
  const {q,tap,frames}=duel();
  q.input.down=up;q.input.up=!up;
  tap({kick:true,up,down:!up});frames(32);
  assert.equal(q.hp,100);
 }
});
test('buffered kick retains direction after release',()=>{
 const {p,tap,frames}=duel();
 p.cooldown=.1;tap({left:true,kick:true});frames(7);
 assert.equal(currentTechnique(p),'roundhouse');
});
test('uppercut launches a close target even after starting a jump',()=>{
 const {p,q,tap,frames}=duel();
 p.input.up=true;frames(7);tap({up:true,punch:true});frames(9);
 assert.ok(q.vy>0&&q.hp<100);
});
test('distant turn kick whiffs',()=>{
 const {p,q,tap,frames}=duel();
 q.x=1100;tap({left:true,kick:true});frames(35);
 assert.equal(q.hp,100);assert.equal(p.energy,0);
});
test('a late airborne kick can finish at landing without a second jump',()=>{
 const {p,q,tap,frames}=duel();
 p.y=34;p.vy=-410;
 tap({kick:true});frames(15);
 assert.equal(p.y,0);
 assert.ok(q.hp<100);
});
test('a kick queued just before landing keeps its airborne move',()=>{
 const {p,q,tap,frames}=duel();
 p.y=18;p.vy=-400;p.cooldown=.17;
 tap({kick:true});frames(24);
 assert.equal(currentTechnique(p),'sky');
 assert.equal(p.y,0);assert.ok(q.hp<100);
});
test('up and a slightly delayed kick connect at close range on every team stage',()=>{
 for(const id of ['bathroom','bingen','salon','mainz','mcdonalds','sprendlingen'] as const){
  for(const delay of [0,1,3,6]){
   const w=teamWorld([0,1,2,3],1,0,id);w.phase='fight';
   const p=w.players[1],q=w.players[2];q.x=p.x+145;
   p.input.up=true;
   for(let i=0;i<delay;i++)step(w,1/60);
   p.input.kick=true;step(w,1/60);p.input=blankInput();
   for(let i=0;i<16;i++)step(w,1/60);
   assert.ok(q.hp<100,id+' '+delay);
  }
 }
});
