import {decks} from '../src/lib/decks';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankInput,createWorld,teamWorld,step,type World} from '../src/lib/engine';
import {vanished} from '../src/lib/jason';
function cast(move:'special'|'special2'|'special3',w:World=createWorld(26,25)){
 w.phase='fight';
 const p=w.players[0];p.energy=50;p.input[move]=true;
 step(w,1/60);p.input=blankInput();
 return (frames:number)=>{while(frames--)step(w,1/60)};
}
test('Jason bottle volley connects once, can miss and respects block',()=>{
 for(const [x,block,hp] of [[820,false,78],[820,true,96],[1330,false,100]] as const){
  const w=createWorld(26,25),[p,q]=w.players;p.x=200;q.x=x;q.input.block=block;
  cast('special',w)(90);assert.equal(q.hp,hp);
 }
});
test('train bowls over a grounded opponent but can be jumped',()=>{
 for(const jump of [true,false]){
  const w=createWorld(26,25),q=w.players[1],advance=cast('special2',w);
  advance(36);assert.equal(q.hp,100);q.input.up=jump;advance(24);
  assert.equal(q.hp,jump?100:72);if(!jump)assert.equal(q.action,'knockdown');
 }
});
test('Jason disappears and reappears behind even a cornered fighter before the slam',()=>{
 const w=createWorld(26,25),[p,q]=w.players;q.x=1330;
 const advance=cast('special3',w);advance(20);assert.ok(vanished(p));advance(19);
 assert.ok(!vanished(p)&&p.x>q.x&&p.x<=1330&&p.facing===-1);assert.equal(q.hp,100);
 advance(20);assert.equal(q.hp,71);assert.equal(q.action,'knockdown');
});
test('team sixer ignores nearby ally and lands on the opposing deck',()=>{
 const w=teamWorld([26,0,25,1],1,100,'mainz'),[p,ally,q]=w.players;
 ally.x=p.x+105;q.y=q.base=decks.mainz.height;
 cast('special3',w)(58);assert.equal(ally.hp,100);assert.equal(q.hp,71);assert.equal(p.y,q.y);
});
test('duels expand both edges and start well apart',()=>{
 const w=createWorld(0,1);w.phase='fight';
 const [a,b]=w.players;assert.equal(b.x-a.x,1000);
 a.input.left=b.input.right=true;
 for(let i=0;i<240;i++)step(w,1/60);
 assert.deepEqual([a.x,b.x],[-50,1330]);
});
