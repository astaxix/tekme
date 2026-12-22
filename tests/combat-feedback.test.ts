import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankInput,createWorld,step,currentTechnique,type World} from '../src/lib/engine';
import {battleSound} from '../src/lib/arena-audio';
import {FIGHTERS} from '../src/lib/fighters';
import {THIRD} from '../src/lib/special-three';
function advance(w:World,n:number){while(n--)step(w,1/60)}
for(const dir of [-1,1])for(const up of [true,false])for(const together of [true,false]){
 test(`double diagonal kick dir=${dir} up=${up} simultaneous=${together}`,()=>{
  const w=createWorld(0,1),[p,q]=w.players;w.phase='fight';
  p.x=640;q.x=640+dir*350;
  const diagonal={...blankInput(),left:dir<0,right:dir>0,up,down:!up};
  p.input=diagonal;advance(w,4);p.input=blankInput();advance(w,4);
  p.input={...diagonal,kick:together};advance(w,3);
  if(!together){p.input={...blankInput(),kick:true};advance(w,1);}
  assert.equal(currentTechnique(p),up?'leap':'slide');
  assert.equal(p.facing,dir);assert.equal(p.dodge,undefined);
  p.input=blankInput();advance(w,25);
  assert.ok((p.x-640)*dir>120);
  assert.ok(q.hp<100);assert.equal(p.combo,1);
  advance(w,25);assert.equal(p.y,0);
 });
}
test('Laura chases independently and cannot hit across the stage',()=>{
 const w=createWorld(30,0),[p,q]=w.players;w.phase='fight';
 p.x=150;q.x=1110;p.energy=100;p.input.special3=true;
 advance(w,2);p.input=blankInput();
 for(let n=0;n<100&&!p.laura;n++)advance(w,1);
 assert.ok(p.laura);advance(w,42);
 assert.equal(q.hp,100);assert.ok(p.laura.x>p.x+350);
 advance(w,50);assert.ok(q.hp<100);
 const x=p.laura.x;q.x=300;advance(w,20);assert.ok(p.laura.x<x);
 advance(w,180);assert.equal(p.laura,undefined);
});
test('all fighters trigger swing, jump, landing and three individual skill cues',()=>{
 for(const f of FIGHTERS){
  const w=createWorld(f.id,0),p=w.players[0],log:string[]=[];
  const sound=battleSound(key=>log.push(key));w.phase='fight';
  for(const action of ['punch','kick','jump','idle','special','special2','special3'] as const){
   p.action=action;p.y=action==='jump'?80:0;w.tick++;
   sound(w,false);sound(w,false);
  }
  assert.deepEqual(log,['fight','punch','kick','jump','land',f.skill1,f.skill2,THIRD[f.id].kind]);
 }
});
