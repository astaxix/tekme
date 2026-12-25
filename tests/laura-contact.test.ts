import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankInput,createWorld,step} from '../src/lib/engine';
function strike(attacker:0|1,key:'punch'|'kick'|'special'|'special2',distance:number,defense?:'block'|'down'){
 const w=createWorld(attacker===0?4:3,attacker===1?4:3);w.phase='fight';
 const p=w.players[attacker],q=w.players[1-attacker];w.players[0].x=545;w.players[1].x=545+distance;
 if(defense)q.input[defense]=true;
 // Guards are held well before contact, so this stays a normal block.
 for(let i=0;i<12;i++)step(w,1/60);
 p.energy=50;p.input[key]=true;
 for(let i=0;i<32;i++){step(w,1/60);p.input=blankInput();}
 return {hp:q.hp,energy:p.energy};
}
test('Laura lands a quick normal punch on either side at visible fist contact',()=>{
 for(const slot of [0,1] as const){const hit=strike(slot,'punch',181);assert.ok(hit.hp<94&&hit.hp>93);assert.equal(hit.energy,62);}
});
test('Laura still whiffs at range, and cannot punch straight through a duck or guard',()=>{
 assert.equal(strike(0,'punch',205).hp,100);
 assert.equal(strike(0,'punch',160,'down').hp,100);
 const guard=strike(0,'punch',160,'block');assert.ok(guard.hp>99&&guard.hp<100);
});
test('Laura’s normal kick, Emo Power, and Fake Nails each take health once on contact',()=>{
 assert.ok(strike(0,'kick',168).hp<90);
 assert.equal(strike(0,'special',190).hp,73);
 assert.equal(strike(0,'special2',190).hp,78);
 assert.equal(strike(0,'special',300).hp,100);
});
