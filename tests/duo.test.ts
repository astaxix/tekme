import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankInput,createWorld,step} from '../src/lib/engine';
function cast(id:number,key:'special'|'special2'|'special3',gap=160){
 const w=createWorld(id,1);w.phase='fight';
 const [p,q]=w.players;q.x=p.x+gap;p.energy=100;p.input[key]=true;
 step(w,1/60);p.input=blankInput();
 const run=(frames:number)=>{for(let i=0;i<frames;i++)step(w,1/60)};
 run(33);assert.equal(p.energy,50);
 return {p,q,run,w};
}
test('Busy protects against strikes and only drains nearby opponents during the call',()=>{
 for(const gap of [145,500]){
  const {p,q,run}=cast(13,'special',gap);
  q.input.kick=true;run(28);assert.equal(p.hp,100);assert.equal(q.hp<100,gap===145);
  q.input=blankInput();run(106);q.input.kick=true;run(20);assert.equal(p.hp<100,gap===145);
 }
});
test('Sniff turns the victim temporarily and injection poisons only within reach',()=>{
 const {q,run}=cast(12,'special2');assert.equal(q.facing,1);run(45);assert.equal(q.facing,-1);
 assert.ok(cast(13,'special2').q.poison>3);assert.equal(cast(13,'special2',450).q.poison,0);
});
test('running assists knock down, Fame grants a temporary buff',()=>{
 for(const [id,key] of [[12,'special'],[13,'special3']] as const){
  const {q}=cast(id,key,420);assert.equal(q.action,'knockdown');assert.equal(q.hp,78);
 }
 const {p,run}=cast(12,'special3');assert.ok(p.buff>5);run(370);assert.equal(p.buff,0);
});
