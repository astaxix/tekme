import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankInput,createWorld,sanitizeInput,SKILL_COST,step} from '../src/lib/engine';
import {THIRD} from '../src/lib/special-three';

const dt=1/120;
function fight(id:number){const w=createWorld(id,1);w.phase='fight';w.players[0].x=500;w.players[1].x=655;return w;}
function run(w:ReturnType<typeof fight>,time:number){for(let i=0;i<Math.round(time/dt);i++)step(w,dt);}
function cast(w:ReturnType<typeof fight>,available=100){
 w.players[0].energy=available;w.players[0].input.special3=true;step(w,dt);w.players[0].input=blankInput();
}
function resolve(w:ReturnType<typeof fight>){run(w,THIRD[w.players[0].character].active+.012);}

for(const [id,third] of THIRD.entries())test(`Special III: ${third.name} costs exactly 50 PP, has a wind-up and fires once`,()=>{
 assert.deepEqual(SKILL_COST,[50,50,50]);
 const weak=fight(id);cast(weak,49);resolve(weak);
 assert.equal(weak.players[0].energy,49);assert.equal(weak.skills.length,0);
 const w=fight(id);cast(w);assert.equal(w.players[0].action,'special3');assert.equal(w.players[0].energy,50);
 run(w,.15);assert.equal(w.skills.length,0);assert.equal(w.players[1].hp,100);
 resolve(w);assert.equal(w.skills.filter(s=>s.kind===third.kind).length,1);assert.equal(w.players[0].energy,50);
});
test('Sigma grows and boosts strike damage for five seconds without giving extra health',()=>{
 const w=fight(0);cast(w);resolve(w);assert.equal(w.players[0].lookBuff,'sigma');assert.ok(w.players[0].buff>4.96);
 assert.equal(w.players[0].tempHp,0);run(w,.8);
 w.players[0].input.punch=true;run(w,.16);w.players[0].input=blankInput();assert.ok(w.players[1].hp<91);
 run(w,4.35);assert.equal(w.players[0].buff,0);assert.equal(w.players[0].lookBuff,undefined);
});
test('Robin applies haze, poison damage over time and an exact temporary hold; guard protects from statuses',()=>{
 const w=fight(1);cast(w);resolve(w);const q=w.players[1],x=q.x,before=q.hp;
 assert.ok(q.haze>2.9&&q.poison>3.9&&q.holdUntil-w.time>1.22);
 q.input.right=true;run(w,1.1);assert.equal(q.x,x);assert.ok(q.hp<before-4);
 run(w,.3);assert.ok(q.x>x);
 const guarded=fight(1);guarded.players[1].input.block=true;cast(guarded);resolve(guarded);
 assert.deepEqual([guarded.players[1].poison,guarded.players[1].haze,guarded.players[1].holdUntil],[0,0,0]);
});
test('Florian’s monkey hits and knocks back; Tyson hits grounded enemies and knocks them down',()=>{
 const monkey=fight(2);cast(monkey);resolve(monkey);assert.equal(monkey.players[1].hp,75);assert.ok(monkey.players[1].x>655);
 const tyson=fight(4);cast(tyson);resolve(tyson);assert.equal(tyson.players[1].hp,81);assert.equal(tyson.players[1].action,'knockdown');
 run(tyson,.8);assert.equal(tyson.players[1].action,'idle');
 const jumped=fight(4);cast(jumped);run(jumped,.31);jumped.players[1].input.up=true;run(jumped,.21);assert.equal(jumped.players[1].hp,100);
});
test('Königlich kneels for two seconds without damage and lets the defender move immediately after',()=>{
 const w=fight(3),q=w.players[1];cast(w);resolve(w);const release=q.holdUntil,x=q.x;
 assert.equal(q.hp,100);assert.equal(q.action,'kneel');assert.ok(release-w.time>1.97);
 q.input.right=true;while(w.time+dt<release-1e-7)step(w,dt);assert.equal(q.x,x);assert.equal(q.action,'kneel');
 step(w,dt);assert.equal(q.holdUntil,0);assert.ok(q.x>x);
});
test('Karin’s coffee gives four seconds of strength and 22 temporary HP, without permanently healing',()=>{
 const w=fight(5);w.players[0].hp=64;cast(w);resolve(w);const p=w.players[0];assert.equal(p.hp,64);assert.equal(p.tempHp,22);assert.ok(p.buff>3.97);assert.equal(p.lookBuff,'coffee');
 run(w,4.1);assert.deepEqual([p.hp,p.tempHp,p.buff,p.lookBuff],[64,0,0,undefined]);
});
test('Reichtum hits within mid-range; sniper reaches across the arena but guard, crouch and jumping protect',()=>{
 const money=fight(6);cast(money);resolve(money);assert.equal(money.players[1].hp,77);
 const out=fight(6);out.players[1].x=1110;cast(out);resolve(out);assert.equal(out.players[1].hp,100);
 const snipe=fight(7);snipe.players[1].x=1130;cast(snipe);resolve(snipe);assert.equal(snipe.players[1].hp,68);
 for(const mode of ['block','down','up'] as const){
  const guard=fight(7);cast(guard);run(guard,.34);guard.players[1].input[mode]=true;run(guard,.30);
  assert.ok(guard.players[1].hp>90);if(mode!=='block')assert.equal(guard.players[1].hp,100);
 }
});
test('third input survives JSON network sanitization and old clients leave it off',()=>{
 assert.equal(sanitizeInput(JSON.parse(JSON.stringify({...blankInput(),special3:true}))).special3,true);
 for(const old of [{},{special3:'true'},{special3:1}])assert.equal(sanitizeInput(old).special3,false);
});
