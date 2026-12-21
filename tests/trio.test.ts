import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankInput,createWorld,step} from '../src/lib/engine';

function cast(id:number,move:'special'|'special2'|'special3',seconds:number){
 const w=createWorld(id,1);
 w.phase='fight';
 const [p,q]=w.players;
 p.x=490;q.x=778;p.energy=100;p.input[move]=true;
 for(let i=0;i<60*seconds;i++){step(w,1/60);p.input=blankInput();}
 return {p,q,w};
}
test('Trump forces a bow, holds with cash and hits with his jet',()=>{
 const bow=cast(20,'special',.7);
 assert.equal(bow.q.action,'kneel');
 assert.ok(bow.q.hp<100);
 const cash=cast(20,'special2',.7);
 assert.ok(cash.q.holdUntil>cash.w.time&&cash.q.hp<100);
 assert.equal(cast(20,'special3',1).q.hp,72);
});
test('Jesus summons exactly three hits, buffs or binds with poison',()=>{
 assert.equal(cast(21,'special2',4).q.hp,76);
 assert.ok(cast(21,'special',1).p.buff>4);
 const {q,w}=cast(21,'special3',1);
 assert.ok(q.poison>3&&q.holdUntil>w.time&&q.hp<100);
});
test('Wolf locks syrup to the victim, grows or knocks down',()=>{
 assert.ok(cast(19,'special',1).w.skills.some(e=>e.locked&&e.target===1&&e.duration===2));
 assert.ok(cast(19,'special2',1).p.buff>4);
 assert.equal(cast(19,'special3',1.2).q.action,'knockdown');
});
test('Moonwalk slides back, vocals restrain and poison, nose hits after flight',()=>{
 const moon=cast(22,'special',.9);
 assert.ok(moon.p.x<390&&moon.q.hp<100&&moon.q.holdUntil>moon.w.time);
 const song=cast(22,'special2',1);
 assert.ok(song.q.poison>3&&song.q.holdUntil>song.w.time);
 assert.equal(cast(22,'special3',.5).q.hp,100);
 assert.equal(cast(22,'special3',.8).q.hp,74);
});
