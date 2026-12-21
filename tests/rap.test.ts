import test from 'node:test';
import assert from 'node:assert/strict';
import {blankInput,createWorld,step,teamWorld,type World} from '../src/lib/engine';
function advance(w:World,n:number){while(n--)step(w,1/60)}
function duel(id:number,gap=210){
 const w=createWorld(id,26);w.phase='fight';
 w.players[0].x=500;w.players[1].x=500+gap;
 w.players[0].energy=100;
 return w;
}
for(const [id,key,damage,frames,action] of [
 [27,'special',20,24,'hit'],[27,'special3',30,29,'hit'],
 [28,'special',23,25,'knockdown'],[28,'special2',27,57,'knockdown'],[28,'special3',32,41,'hit']
] as const)test(id+' '+key+' resolves once and can be blocked',()=>{
 for(const block of [false,true]){
  const w=duel(id),[p,q]=w.players;
  p.input[key]=true;q.input.block=block;advance(w,1);p.input=blankInput();
  advance(w,frames);assert.equal(q.hp,100-(block?4:damage));assert.equal(q.action,block?'block':action);
  if(!block&&id===27&&key==='special'){
   q.input.right=true;const x=q.x;advance(w,34);assert.equal(q.x,x);
  }
  advance(w,100);assert.equal(q.hp,100-(block?4:damage));
 }
});
test('Shem heals once and movement speed expires',()=>{
 const w=duel(27,700),p=w.players[0];p.hp=55;p.input.special2=true;
 advance(w,1);p.input=blankInput();advance(w,95);assert.equal(p.hp,73);
 p.input.right=true;advance(w,10);assert.ok(p.vx>400);
 p.input.right=false;advance(w,210);p.input.left=true;advance(w,10);assert.equal(p.vx,-235);
});
test('chain and knife miss at long range',()=>{
 for(const id of [27,28]){const w=duel(id,700);w.players[0].input.special3=true;advance(w,55);assert.equal(w.players[1].hp,100);}
});
test('mother runs past a team mate',()=>{
 const w=teamWorld([28,27,26,25],1,100,'mainz');w.phase='fight';w.players[0].input.special2=true;
 advance(w,60);assert.deepEqual(w.players.map(p=>p.hp),[100,100,73,100]);
});
for(const up of [true,false])for(const dir of [-1,1])test('two separate '+(up?'upper':'lower')+' diagonals '+dir,()=>{
 const w=duel(28,700),p=w.players[0];
 const input={...blankInput(),up,down:!up,left:dir===-1,right:dir===1};
 p.input=input;advance(w,5);assert.equal(Boolean(p.dodge),false);
 p.input=blankInput();advance(w,4);p.input=input;advance(w,1);
 assert.equal(p.dodge?.flip,up);assert.equal(p.dodge?.dir,dir);
 const x=p.x;p.input=blankInput();advance(w,60);
 assert.ok((p.x-x)*dir>190);assert.equal(Boolean(p.dodge),false);assert.equal(p.y,0);
});
test('holding a diagonal does not dodge, kick retains priority',()=>{
 const w=duel(28,700),p=w.players[0];
 p.input.down=p.input.right=true;advance(w,25);assert.equal(p.dodge,undefined);
 p.input=blankInput();advance(w,5);p.input.up=p.input.left=true;advance(w,3);
 p.input=blankInput();advance(w,3);p.input.up=p.input.left=p.input.kick=true;advance(w,1);
 assert.equal(p.action,'airKick');assert.equal(p.dodge,undefined);
});
