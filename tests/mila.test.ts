import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankInput,createWorld,MAUSIG,step,type Input,type World} from '../src/lib/engine';
import {fighterGuide} from '../src/lib/fighter-guide';
const dt=1/60;
function world(x=830){const w=createWorld(8,0);w.phase='fight';w.players[0].x=420;w.players[1].x=x;return w;}
function run(w:World,seconds:number){for(let i=0;i<Math.round(seconds/dt);i++)step(w,dt);}
function cast(w:World,skill:keyof Input){const p=w.players[0];p.energy=50;p.input[skill]=true;step(w,dt);p.input=blankInput();assert.equal(p.energy,0);}
test('Mila dossier exposes three names in button order',()=>assert.deepEqual(fighterGuide(8).map(move=>move.name),['MAUSIG','5-Minuten','Bitch-Blick']));
test('Mausig jumps, lands, hits once and stops in front of the opponent',()=>{
 const w=world(),p=w.players[0],q=w.players[1];cast(w,'special');run(w,.34);
 assert.ok(p.y>135&&p.x>520);assert.equal(q.hp,100);
 run(w,.31);assert.equal(p.y,0);assert.ok(p.x<q.x);assert.equal(q.hp,77);
 run(w,.42);assert.equal(q.hp,77);assert.equal(w.effects.length,0);
});
test('Mausig can be blocked or outspaced, handles reversed facing',()=>{
 const blocked=world();blocked.players[1].input.block=true;cast(blocked,'special');run(blocked,MAUSIG.land+.04);assert.equal(blocked.players[1].hp,95);
 const missed=world(1110);cast(missed,'special');run(missed,MAUSIG.land+.04);assert.equal(missed.players[1].hp,100);
 const reverse=world(375);reverse.players[0].x=800;cast(reverse,'special');run(reverse,MAUSIG.land+.04);assert.ok(reverse.players[0].x<800);assert.equal(reverse.players[1].hp,77);
});
test('5-Minuten applies exactly five seconds of extra HP and boosted strikes',()=>{
 const w=world(542),p=w.players[0],q=w.players[1];p.hp=70;cast(w,'special2');
 while(!p.lookBuff)step(w,dt);const start=w.time;assert.equal(p.buff,5);assert.equal(p.tempHp,25);assert.equal(p.hp,70);
 run(w,.87);p.input.punch=true;run(w,.16);p.input=blankInput();assert.ok(Math.abs(q.hp-90.2)<1e-8);
 while(w.time+dt<start+5-1e-8)step(w,dt);assert.ok(p.buff>0);step(w,dt);
 assert.equal(p.buff,0);assert.equal(p.tempHp,0);assert.equal(p.hp,70);
});
test('Bitch-Blick locks movement for two seconds with no damage, blocks correctly',()=>{
 const w=world(),q=w.players[1];cast(w,'special3');while(q.frozenUntil===undefined)step(w,dt);
 assert.ok(Math.abs(q.frozenUntil-w.time-2)<1e-8);const end=q.frozenUntil,x=q.x;q.input.right=true;
 while(w.time+dt<end-1e-8)step(w,dt);assert.equal(q.hp,100);assert.equal(q.x,x);assert.equal(q.action,'frozen');
 step(w,dt);assert.equal(q.frozenUntil,undefined);assert.ok(q.x>x);
 const blocked=world();blocked.players[1].input.block=true;cast(blocked,'special3');run(blocked,.5);assert.equal(blocked.players[1].frozenUntil,undefined);assert.equal(blocked.skills[0].locked,false);
});
