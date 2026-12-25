import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalize,spentPoints,skillPrice} from '../src/lib/world-build';
import {encounter,simulate,sites,type Member} from '../src/lib/expedition';
import {hurt} from '../src/lib/engine';
import {storyArena,STORY} from '../src/lib/story';
import {ARENAS} from '../src/lib/arenas';
import {existsSync} from 'node:fs';

const hero:Member={fighter:1,id:'a',name:'Robin',level:1,last:0,ready:true,x:0,y:0};
test('Ranks require their parent, enforce a budget, and disallow duplicate or locked spells',()=>{
 const r=Array(25).fill(0);r[1]=3;r[20]=1;r[21]=1;r[22]=4;
 const b=normalize({r,spells:[1,1,2]},3);
 assert.equal(b.r[1],0);assert.equal(b.r[22],1);assert.deepEqual(b.spells,[1,0,0]);
});
test('Equipment, armor and emergency healing only affect their owner',()=>{
 const r=Array(25).fill(0);r[0]=r[2]=r[5]=1;
 const b=encounter([{...hero,build:normalize({r,gear:[1]},2),level:2},hero],0,1,'t',0);
 const [p,q]=b.world.players;
 assert.equal(p.hp,126);assert.equal(q.hp,105);
 hurt(p,100);assert.ok(Math.abs(p.hp-35.3)<.001);hurt(p,10);assert.ok(Math.abs(p.hp-25.6)<.001);
});
for(const spell of [1,2,3])test('World spell '+spell+' replaces special I and consumes 50 PP',()=>{
 const r=Array(25).fill(0);r.fill(1,20,25);
 const b=encounter([{...hero,level:12,build:normalize({r,spells:[spell]},12)}],0,1,'b',0);
 const [p,boss]=b.world.players;
 b.world.phase='fight';p.hp=55;p.input.special=true;simulate(b,1/60);
 assert.equal(p.energy,5);assert.equal(p.cast?.spell,spell);
 if(spell===2)assert.ok(p.hp>55);else assert.ok(boss.hp<b.max);
 if(spell===3)assert.ok(boss.slowUntil!>2);
});
test('New arenas have duel art, campaign stages and playable World encounters',()=>{
 for(const site of [8,9,10,11,12,13,14]){
  const id=sites[site].id;
  assert.ok(existsSync('public'+ARENAS[id].asset));
  assert.ok(STORY.some((_,i)=>storyArena(i)===id));
  const b=encounter([hero],site,1,'s',0);
  assert.equal(b.world.arena,id);
  for(let i=0;i<420;i++)simulate(b,1/60);
  assert.ok(b.attack||b.next);
 }
});

import {watchType,trainSite,journey,journeyStep,starter,reward,waves} from '../src/lib/expedition';
test('Story advances in sequence, stops for the train and ends in Mainz',()=>{
 let save=starter(1);
 save=reward(save,'early',12,3);
 assert.equal(journeyStep(save),0);
 for(const [i,site] of journey.entries()){
  assert.equal(journeyStep(save),i);
  if(site===trainSite){
   assert.equal(journeyStep(reward(save,'skip',11,3)),i);

  }
  for(let n=1;n<=waves(site);n++){
   assert.equal(journeyStep(save),i);
   save=reward(save,site+'-'+n,site,n);
  }
 }
 assert.equal(journeyStep(save),journey.length);
 assert.equal(journeyStep({...save,step:undefined}),journey.length);
});

test('Online story uses the original rivals and preserves existing train and Mainz saves',()=>{
 assert.deepEqual(journey.slice(0,8),[0,1,2,22,23,9,8,10]);
 for(const [site,ids] of [[0,[26]],[1,[30]],[2,[9]],[7,[11]],[8,[10]],[15,[5]],[9,[5]],[10,[2]],[trainSite,[26]],[16,[0]],[17,[18]],[18,[13]],[19,[6]]] as const){
  assert.equal(waves(site),ids.length);
  ids.forEach((id,i)=>{
   assert.equal(encounter([hero],site,i+1,'test',0).world.players[1].character,id);
   assert.equal(watchType(site,i+1,'normal'),undefined);
  });
 }
 for(const [site,id] of [[3,10],[4,6],[5,20],[6,1]]){
  assert.equal(encounter([hero],site,waves(site),'boss',0).world.players[1].character,id);
  assert.equal(watchType(site,waves(site),'normal'),undefined);
 }
 for(const step of [5,6,7,8,12])assert.equal(journeyStep({...starter(1),step}),step===5?2:step+1);
});

test('Endless changes arena and rival and increases HP and damage each round',()=>{
 let b=encounter([hero],0,1,'first',0,'endless');
 for(let i=2;i<=60;i++){
  const next=encounter([hero],b.site,i,String(i),0,'endless',0,b);
  assert.notEqual(next.world.arena,b.world.arena);
  assert.notEqual(next.world.players[1].character,b.world.players[1].character);
  assert.equal(next.max,b.max+15);
  assert.ok(next.world.players[1].strikeScale!>b.world.players[1].strikeScale!);
  assert.equal(watchType(next.site,i,'endless'),undefined);
  b=next;
 }
});

import {equipment,gearIndex,tierOf,ownsGear,toggleGear,dependents,talentValue} from '../src/lib/world-build';
test('All gear tiers replace only their slot, keep old saves and require matching ownership',()=>{
 const old=normalize({gear:[1,0,1,1,0,1]},6);
 for(let i=0;i<equipment.length;i++){
  const slot=i%6;
  assert.equal(gearIndex(slot,tierOf(i)),i);
  const gear=toggleGear(old.gear,i);
  assert.deepEqual(normalize({...old,gear},6).gear,gear);
  assert.equal(gear.filter((_,k)=>k!==slot).join(),old.gear.filter((_,k)=>k!==slot).join());
  assert.equal(ownsGear({done:[],bought:[i]},i),true);
  if(i>=6)assert.equal(ownsGear({done:[],bought:[slot]},i),false);
 }
 assert.equal(normalize({gear:[4]},1).gear[0],0);
});
test('Talent refund and spell preview track their prerequisites',()=>{
 const b=normalize({r:[1,1,0,1]},4);
 assert.equal(dependents(b.r,1),3);
 assert.equal(dependents(b.r,3),-1);
 assert.equal(talentValue(22,1),'27 Schaden');
 assert.equal(talentValue(24,1),'2,5 s');
});

import {appearance,buyStreet,cleanStreet,unpack} from '../src/lib/street';
test('Streetwear charges once, cannot overdraw and clears old free selections',()=>{
 const s={...starter(1),coins:250,loadouts:{1:{...normalize(undefined,1),street:7}}};
 assert.equal(buyStreet(s,1),s);
 const bought=buyStreet(s,0);
 assert.equal(bought.coins,0);
 assert.equal(buyStreet(bought,0),bought);
 assert.equal(cleanStreet(bought)?.loadouts?.[1].street,1);
});
test('PvP transfers only the chosen fighter’s appearance',()=>{
 const s={...starter(1),streetOwned:5,colors:{1:4},loadouts:{1:{street:7,r:[4],spells:[1],gear:[3,2,1,2,3,1]}}};
 assert.deepEqual(unpack(appearance(s,1)),{street:5,color:4,gear:[3,2,1,2,3,1]});
 assert.equal(appearance(s,2),0);
 assert.deepEqual(unpack(appearance(s,1)),unpack(appearance({...s,loadouts:{1:{...s.loadouts[1],r:[],spells:[]}}},1)));
});

test('Old Express clears resume at the new Villa route, a reset replays Express',()=>{
 const old={...starter(1),routeVersion:2,step:4,done:[0,1,2,7]};
 assert.equal(journeyStep(old),3);
 const side=reward(old,'side',12,1);
 assert.equal(journeyStep(reward(side,'villa',22,1)),4);
 assert.equal(journeyStep(reward({...old,routeVersion:4,step:2},'new',8,1)),2);
});

test('ring prices apply to each rank and both mastery purchases',()=>{
 assert.deepEqual(Array.from({length:5},(_,i)=>skillPrice(i)),[1,2,2,3,3]);
 const b=normalize({r:[1,2,0,2]},8);
 assert.deepEqual(b.r.slice(0,4),[1,2,0,1]);
 assert.equal(spentPoints(b),8);
 assert.equal(spentPoints(normalize({mastery:3},3)),5);
 assert.equal(normalize({mastery:3},2).mastery,1);
 assert.equal(spentPoints(normalize({mastery:2},1)),3);
});

import {branchProgress,crowned,hasSet} from '../src/lib/world-build';
import {spellElement,moveElement,ELEMENTS} from '../src/lib/elements';
import {FIGHTERS} from '../src/lib/fighters';
const start=(r:number[],gear:number[]=[])=>encounter([{...hero,level:60,build:normalize({r,gear},60)}],0,1,'c',0).world.players[0];
test('A mastered branch and gear sets add their bonus once, only when complete',()=>{
 const r=Array(25).fill(0);r.fill(1,0,4);
 const open=start(r).maxHp!;assert.equal(branchProgress(r,0),4);assert.equal(crowned(r,0),false);
 r[4]=1;assert.equal(crowned(r,0),true);
 assert.ok(Math.abs(start(r).maxHp!-open-20*1.03)<=1);
 const none=Array(25).fill(0),two=[0,1,1,0,0,0],three=[0,1,1,1,0,0];
 assert.equal(hasSet(two,1,3),false);assert.equal(start(none,three).maxHp!-start(none,two).maxHp!,15);
 assert.equal(start(none,[2,2,2,0,0,0]).energy-start(none,[2,2,0,0,0,0]).energy,10);
 const taken=(gear:number[])=>{const p=start(none,gear),before=p.hp;p.input.block=false;hurt(p,50);return before-p.hp;};
 assert.ok(Math.abs(taken([1,1,1,1,1,0])-taken([1,1,1,1,1,1])-3)<1e-9);
});
test('Every special and World spell resolves to a drawable element',()=>{
 for(const f of FIGHTERS)for(const slot of [0,1,2])assert.ok(ELEMENTS[moveElement(f.id,slot)],f.name+' '+slot);
 for(const spell of [1,2,3,4,5])assert.ok(ELEMENTS[spellElement(spell)]);
});
