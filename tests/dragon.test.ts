import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld,step,blankInput} from '../src/lib/engine';

function use(id:number,move:'special'|'special2'|'special3',distance=260){
 const w=createWorld(id,0);w.phase='fight';
 const [p,q]=w.players;p.energy=100;q.x=p.x+distance;
 p.input[move]=true;step(w,1/60);p.input=blankInput();
 function advance(n:number){for(let i=0;i<n;i++)step(w,1/60)}
 advance(22);
 return {p,q,advance};
}

test('dragon fire has limited range, gas poisons, belch pushes back and poisons',()=>{
 assert.ok(use(17,'special').q.hp<100);
 assert.equal(use(17,'special',620).q.hp,100);
 assert.ok(use(17,'special2').q.poison>0);
 const {p,q,advance}=use(17,'special3');advance(5);
 assert.ok(q.x>p.x+260&&q.hp<100&&q.poison>0);
});
test('Ritter buff expires, bottle hits on arrival and cash rain hits at range',()=>{
 const buff=use(18,'special');
 assert.ok(buff.p.buff>0);buff.advance(370);assert.equal(buff.p.buff,0);
 const bottle=use(18,'special2');
 assert.equal(bottle.q.hp,100);bottle.advance(10);assert.equal(bottle.q.hp,77);
 const rain=use(18,'special3',700);rain.advance(10);assert.ok(rain.q.hp<100);
});
