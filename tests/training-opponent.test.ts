import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorld, step, type World} from '../src/lib/engine';
import {createTrainingOpponent} from '../src/lib/training-opponent';
const fight=(a=0,b=1)=>{const w=createWorld(a,b);w.phase='fight';return w;};
function simulate(w:World,opponent:ReturnType<typeof createTrainingOpponent>,count:number){
 for(let i=0;i<count;i++){w.players[1].input=opponent.input(w);step(w,1/60);}
}

test('training AI waits at each round start, then approaches a stationary player',()=>{
 const w=fight(),rival=createTrainingOpponent(()=>.6),start=w.players[1].x;
 simulate(w,rival,13);assert.equal(w.players[1].x,start);
 simulate(w,rival,36);assert.ok(w.players[1].x<start-20);
 w.round++;w.time=0;assert.equal(rival.input(w).left,false);
});

test('training AI notices committed strikes, with reaction time and no input reading',()=>{
 const w=fight(),rival=createTrainingOpponent(()=>.2),self=w.players[1],other=w.players[0];
 self.x=other.x+150;rival.input(w);
 // The CPU cannot react to a button or the first 30 ms of the pose.
 other.input.punch=true;other.action='punch';other.actionTime=.03;w.time=.04;
 assert.equal(rival.input(w).block,false);
 other.actionTime=.125;w.time=.14;
 assert.equal(rival.input(w).block,true);
});

test('training AI can punish recovery and use a low attack against crouching',()=>{
 const w=fight(),rival=createTrainingOpponent(()=>.8),self=w.players[1],other=w.players[0];
 self.x=other.x+138;rival.input(w);w.time=.5;rival.input(w);
 other.action='kick';other.actionTime=.4;w.time=1;
 assert.ok(rival.input(w).punch);
 other.action='crouch';self.cooldown=0;w.time=1.5;
 const low=rival.input(w);assert.ok(low.down&&low.kick);
});

test('sparring stays active and varies attacks for all playable opponents',()=>{
 let seed=0x5ca1ab1e;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let character=0;character<8;character++){
  const w=fight(0,character),rival=createTrainingOpponent(random),moves=new Set();
  for(let i=0;i<720&&w.phase==='fight';i++){w.players[1].input=rival.input(w);step(w,1/60);moves.add(w.players[1].action);}
  assert.ok(w.players[0].hp<95,`fighter ${character} never applied pressure`);
  assert.ok(moves.has('walk')&&moves.has('idle')&&moves.size>=4,`fighter ${character} was repetitive`);
 }
});

test('MontanaBlack AI can damage Die Gierige without starting energy',()=>{
 const w=fight(25,22);
 simulate(w,createTrainingOpponent(()=>.6),420);
 assert.ok(w.players[0].hp<100);
});

for(const move of ['punch','kick','special','special2','special3'] as const){
 test('MontanaBlack hits Die Gierige with '+move,()=>{
  const w=fight(25,22),[target,cpu]=w.players;
  cpu.x=target.x+150;
  cpu.energy=100;
  cpu.input[move]=true;
  step(w,1/60);
  cpu.input[move]=false;
  for(let i=0;i<90;i++)step(w,1/60);
  assert.ok(target.hp<100);
 });
}
