import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld,step,blankInput} from '../src/lib/engine';
import {ballot,winnerOf} from '../src/lib/arenas';

function cast(move:'special'|'special2'|'special3'){
 const w=createWorld(14,1);
 w.phase='fight';
 const [p,q]=w.players;
 q.x=p.x+440;p.energy=100;
 p.input[move]=true;
 step(w,1/60);
 p.input=blankInput();
 function advance(frames:number){for(let i=0;i<frames;i++)step(w,1/60)}
 advance(33);
 return {w,p,q,advance};
}
test('singing knocks down, smiling freezes and poisons',()=>{
 const song=cast('special');
 assert.equal(song.q.action,'knockdown');
 assert.ok(song.q.hp<100);
 const smile=cast('special3');
 assert.equal(smile.q.action,'frozen');
 assert.ok(smile.q.poison>0);
});
test('helper strikes five times and leaves',()=>{
 const {w,q,advance}=cast('special2');
 advance(310);
 assert.equal(q.hp,75);
 assert.ok(!w.skills.some(e=>e.kind==='chick'));
 advance(120);
 assert.equal(q.hp,75);
});
test('30 second vote counts submitted choices only',()=>{
 const now=Date.now(),poll=ballot(4);
 assert.ok(poll.until>=now+30000&&poll.until<=Date.now()+30000);
 poll.votes[3]='bathroom';
 assert.equal(winnerOf(poll),'bathroom');
 poll.votes[0]=poll.votes[1]='salon';
 assert.equal(winnerOf(poll),'salon');
});

test('Tandem locks and damages only fighters inside the aura, then releases',()=>{
 for(const distance of [210,440]){
  const w=createWorld(15,1);w.phase='fight';
  const [p,q]=w.players;p.energy=100;q.x=p.x+distance;
  p.input.special=true;
  for(let i=0;i<60;i++)step(w,1/60);
  assert.equal(!!q.danceUntil,distance===210);
  p.input=blankInput();
  for(let i=0;i<90;i++)step(w,1/60);
  assert.equal(q.danceUntil,undefined);
  assert.equal(Math.round(q.hp),distance===210?80:100);
 }
});
test('Thomas heals and Lisbeth hits, poisons only with hair loss',()=>{
 for(const id of [15,16])for(const move of ['special','special2','special3'] as const){
  const w=createWorld(id,1);w.phase='fight';
  const [p,q]=w.players;p.energy=100;p.hp=70;q.x=p.x+180;
  p.input[move]=true;
  for(let i=0;i<45;i++)step(w,1/60);
  if(id===15&&move==='special3')assert.equal(p.hp,90);
  else assert.ok(q.hp<100);
  assert.equal(q.poison>0,id===16&&move==='special3');
 }
});
test('Bingen can win the vote and ties exclude lower scoring maps',()=>{
 const poll=ballot(4);
 poll.votes=['salon','bingen','bathroom','bingen'];
 assert.equal(winnerOf(poll),'bingen');
 poll.votes=['bathroom','bingen',null,null];
 assert.ok(['bathroom','bingen'].includes(winnerOf(poll)));
});
test('outdoor arenas win by plurality across five maps',()=>{
 const poll=ballot(4);
 poll.votes=['mainz','sprendlingen','bingen','mainz'];
 assert.equal(winnerOf(poll),'mainz');
 poll.votes[3]='sprendlingen';
 assert.equal(winnerOf(poll),'sprendlingen');
});
