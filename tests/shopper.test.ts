import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankInput,createWorld,step} from '../src/lib/engine';
function cast(move:'special'|'special2'|'special3',gap=400,block=false){
 const w=createWorld(25,1);w.phase='fight';
 const [p,q]=w.players;p.hp=60;p.energy=50;p.x=200;q.x=p.x+gap;
 p.input[move]=true;q.input.block=block;step(w,1/60);p.input=blankInput();
 return {p,q,advance(n:number){while(n--)step(w,1/60)}};
}
test('banknote expires and boosts normal punches',()=>{
 const {p,q,advance}=cast('special',140);advance(80);assert.ok(p.buff>0);p.input.punch=true;advance(1);p.input=blankInput();advance(15);
 assert.ok(Math.abs(q.hp-90.2)<.01);advance(350);assert.equal(p.buff,0);
});
test('shopping bag can hit, miss or be blocked',()=>{
 for(const [gap,blocked,hp] of [[400,false,78],[400,true,97],[810,false,100]] as const){
  const {q,advance}=cast('special2',gap,blocked);advance(60);assert.equal(q.hp,hp);
  assert.equal(q.x>200+gap,hp===78);
 }
});
test('tears gradually heal and cap at full health',()=>{
 for(const hp of [60,95]){
  const {p,q,advance}=cast('special3');p.hp=hp;advance(40);assert.ok(p.hp>hp&&p.hp<hp+5);
  advance(130);assert.ok(Math.abs(p.hp-Math.min(100,hp+20))<.01);assert.equal(q.hp,100);
 }
});
