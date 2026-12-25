import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankInput,createWorld,step,ULTRA,type Input,type World} from '../src/lib/engine';
import {crowned,normalize,spentPoints,KEYSTONE_PRICE} from '../src/lib/world-build';
import {campaignWorld} from '../src/lib/campaign-shop';
import {encounter,type Member} from '../src/lib/expedition';
import {createTrainingOpponent} from '../src/lib/training-opponent';

const dt=1/60;
function duel(gap=140){const w=createWorld(4,4);w.phase='fight';w.players[0].x=500;w.players[1].x=500+gap;return w;}
const run=(w:World,seconds:number)=>{const seen:World['effects']=[];for(let t=0;t<seconds-1e-9;t+=dt){step(w,dt);for(const e of w.effects)if(!seen.some(s=>s.id===e.id))seen.push(e);}return seen;};
const tap=(w:World,key:keyof Input,wait:number)=>{w.players[0].input[key]=true;const a=run(w,.05);w.players[0].input=blankInput();return [...a,...run(w,wait)];};

test('a late block is perfect: no damage, PP for the defender and an open attacker',()=>{
 const w=duel(),[p,q]=w.players;p.input.punch=true;run(w,.05);p.input=blankInput();q.input.block=true;
 const seen=run(w,.12);
 assert.equal(q.hp,100);assert.equal(q.energy,18);assert.ok(p.stun>.3);assert.equal(p.energy,0);assert.ok(seen.some(e=>e.tag==='perfect'));
});
test('a held block and computer rivals never get the perfect block',()=>{
 const w=duel(),[p,q]=w.players;q.input.block=true;run(w,.3);p.input.punch=true;run(w,.2);
 assert.ok(q.hp<100);assert.equal(p.stun,0);
 const c=duel();c.players[1].bot=true;c.players[0].input.punch=true;run(c,.05);c.players[1].input.block=true;run(c,.12);
 assert.ok(c.players[1].hp<100);assert.equal(c.players[1].energy,0);
 assert.equal(campaignWorld(0,3).players[1].bot,true);assert.equal(campaignWorld(0,3).players[0].bot,undefined);
});
test('mashing block opens only one perfect window at a time',()=>{
 const w=duel(),q=w.players[1];q.input.block=true;step(w,dt);const first=q.guardUntil;
 q.input.block=false;step(w,dt);q.input.block=true;step(w,dt);assert.equal(q.guardUntil,first);
});
test('punch, punch, kick launches and kick, kick, punch staggers',()=>{
 for(const [keys,key] of [[['punch','punch','kick'],'launch'],[['kick','kick','punch'],'stagger']] as const){
  const w=duel(120),[p,q]=w.players;let seen:World['effects']=[];
  for(const k of keys){q.x=p.x+120;q.launch=0;seen=tap(w,k,.03);run(w,.02);
   const hp=q.hp;seen=[...seen,...run(w,k==='kick'?.24:.12)];
   if(seen.some(e=>e.tag==='finish')){assert.ok(q.stun>.2);if(key==='launch')assert.ok(q.vy>0||q.y>0);assert.ok(hp>q.hp);}
   run(w,.3);}
  assert.ok(seen.some(e=>e.tag==='finish'),key);assert.equal(p.chain,undefined);
 }
});
test('Ultra needs 100 PP, crosses the gap and ends in a launch; guard cuts most of it',()=>{
 const poor=duel(300);poor.players[0].energy=99;poor.players[0].input.ultra=true;run(poor,.1);assert.equal(poor.players[0].ultra,undefined);
 const hit=duel(420);hit.players[0].energy=100;const seen=tap(hit,'ultra',ULTRA.duration);
 assert.equal(hit.players[0].energy,0);assert.ok(seen.some(e=>e.tag==='ultra'));const dealt=100-hit.players[1].hp;assert.ok(dealt>25&&dealt<50,String(dealt));
 assert.equal(hit.players[0].ultra,undefined);
 const guard=duel(300);guard.players[0].energy=100;guard.players[1].input.block=true;tap(guard,'ultra',ULTRA.duration);
 assert.ok(100-guard.players[1].hp<dealt*.4);
 const far=duel(1000);far.players[0].energy=100;tap(far,'ultra',ULTRA.duration);assert.equal(far.players[1].hp,100);
});
test('fights between two rivals always finish with finite numbers',()=>{
 for(let seed=1;seed<5;seed++){
  let s=seed*999;const random=()=>(s=(s*16807)%2147483647)/2147483647;
  const w=campaignWorld(seed*3,40),ai=createTrainingOpponent(random);let n=0;
  while(w.phase!=='over'&&n++<60*400){const t=w.time*3|0;w.players[0].input={...blankInput(),right:w.players[1].x>w.players[0].x+90,left:w.players[1].x<w.players[0].x-90,punch:t%3===0,kick:t%3===1,ultra:true};w.players[1].input=ai.input(w);step(w,dt);for(const p of w.players)assert.ok(Number.isFinite(p.x+p.y+p.hp+p.energy)&&p.energy>=0&&p.energy<=100);}
  assert.equal(w.phase,'over');
 }
});
const full=(from:number)=>Array.from({length:25},(_,i)=>Math.floor(i/5)===from?1:0);
const hero=(branch:number,key:number):Member=>({fighter:4,id:'a',name:'L',level:40,last:0,ready:true,x:0,y:0,build:normalize({r:full(branch),keystones:[0,1,2,3,4].map(i=>i===branch?key:0)},40)});
test('a keystone needs its crown and costs points; invalid picks are dropped',()=>{
 const b=normalize({r:full(2),keystones:[1,0,2,0,9]},30);
 assert.ok(crowned(b.r,2));assert.deepEqual(b.keystones,[0,0,2,0,0]);assert.equal(spentPoints(b),11+KEYSTONE_PRICE);
 assert.equal(normalize({r:full(2),keystones:[0,0,1,0,0]},10).keystones,undefined);
 assert.equal(normalize({r:[]},100).keystones,undefined);
 assert.deepEqual(normalize(b,30),b);
});
test('keystones change the fight: vampire, thorns, mirror and phoenix',()=>{
 const start=(branch:number,key:number)=>{const b=encounter([hero(branch,key)],0,1,'k',0),w=b.world;delete w.road;w.phase='fight';const [p,q]=w.players;p.x=900;q.x=1030;q.hp=q.maxHp=400;return {w,p,q};};
 {const {w,p}=start(0,1);p.hp=50;p.input.punch=true;run(w,.2);assert.ok(p.hp>50.5);}
 {const {w,q}=start(1,1);const hp=q.hp;q.input.punch=true;run(w,.2);assert.equal(hp-q.hp,4);}
 {const {w,p,q}=start(1,2);q.input.punch=true;run(w,.05);p.input.block=true;const e=p.energy;run(w,.12);assert.equal(q.hp,386);assert.equal(p.energy,Math.min(100,e+30));}
 {const {w,p,q}=start(0,2);p.hp=1;p.saved=true;q.input.kick=true;run(w,.3);assert.ok(p.hp>p.maxHp!*.2&&p.phoenix);p.hp=1;p.build!.r[2]=0;q.input=blankInput();run(w,.5);q.input.kick=true;run(w,.4);assert.equal(p.hp,0);}
});
