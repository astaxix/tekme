import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankInput,createWorld,step,sanitizeInput} from '../src/lib/engine';
function fight(character=0){const w=createWorld(character,1);w.phase='fight';w.players[0].x=500;w.players[1].x=630;return w;}
function advance(w:ReturnType<typeof fight>,seconds:number){for(let t=0;t<seconds;t+=1/60)step(w,1/60);}
function cast(character:number,second=false){const w=fight(character);w.players[0].energy=100;w.players[0].input[second?'special2':'special']=true;step(w,1/60);w.players[0].input=blankInput();advance(w,.4);return w;}
test('landed punches and kicks charge PP; whiffs do not',()=>{for(const key of ['punch','kick']as const){const w=fight();w.players[0].input[key]=true;advance(w,.28);assert.ok(w.players[1].hp<100);assert.equal(w.players[0].energy,key==='punch'?12:16);}const w=fight();w.players[1].x=1100;w.players[0].input.punch=true;advance(w,.28);assert.equal(w.players[0].energy,0);assert.equal(w.players[1].hp,100);});
test('block reduces damage and charges fewer PP',()=>{const w=fight();w.players[1].input.block=true;w.players[0].input.punch=true;advance(w,.28);assert.ok(w.players[1].hp>98);assert.equal(w.players[0].energy,6);});
test('specials require sufficient PP and deduct their own cost',()=>{for(const second of [false,true]){const w=fight();w.players[0].energy=49;w.players[0].input[second?'special2':'special']=true;advance(w,.4);assert.equal(w.skills.length,0);assert.equal(w.players[1].hp,100);const charged=cast(0,second);assert.equal(charged.players[0].energy,50);}});
test('Dennis: Influencer knocks back and breath poisons over time',()=>{const a=cast(0);assert.ok(a.players[1].x>630);assert.ok(a.skills.some(s=>s.kind==='influencer'));const b=cast(0,true);assert.ok(b.players[1].poison>0);const hp=b.players[1].hp;advance(b,1);assert.ok(b.players[1].hp<hp-3);});
test('Robin: perfume hazes and hacking immobilizes with damage',()=>{const a=cast(1);assert.ok(a.players[1].haze>0);const b=cast(1,true),x=b.players[1].x;b.players[1].input.right=true;advance(b,.5);assert.equal(b.players[1].x,x);assert.ok(b.players[1].hacked>0);assert.ok(b.players[1].hp<88);});
test('Florian: Maniac damages; Berauscht adds temporary health and strength',()=>{assert.ok(cast(2).players[1].hp<80);const w=cast(2,true);assert.ok(w.players[0].buff>0);assert.equal(w.players[0].tempHp,25);advance(w,7);assert.equal(w.players[0].buff,0);assert.equal(w.players[0].tempHp,0);});
test('Backennecker: Coaching freezes; Flexen gives a temporary buff',()=>{assert.ok(cast(3).players[1].stun>0);const w=cast(3,true);assert.ok(w.players[0].buff>7);assert.equal(w.players[0].tempHp,25);});
test('Laura: Emo Power is a three hit slash; Anfurzen poisons',()=>{const w=cast(4);assert.ok(w.players[1].hp<=73);assert.equal(w.players[0].combo,3);assert.ok(cast(4,true).players[1].poison>0);});
test('specials respect range and blocking',()=>{const w=fight(0);w.players[0].energy=100;w.players[1].x=1100;w.players[0].input.special2=true;advance(w,.4);assert.equal(w.players[1].poison,0);assert.equal(w.players[1].hp,100);});
test('three KO wins finish a match; the round has no time limit',()=>{const w=fight();w.players[0].wins=2;w.players[1].hp=1;w.players[0].input.punch=true;advance(w,.3);assert.equal(w.phase,'over');assert.equal(w.players[0].wins,3);const unlimited=fight();advance(unlimited,70);assert.equal(unlimited.phase,'fight');assert.ok(unlimited.time>=70);assert.equal(unlimited.players[0].wins,0);unlimited.players[1].hp=0;step(unlimited,1/60);assert.equal(unlimited.phase,'roundover');advance(unlimited,3.2);assert.equal(unlimited.round,2);assert.equal(unlimited.players[0].hp,100);assert.equal(unlimited.players[1].poison,0);});
test('inputs accept only boolean controls',()=>{assert.deepEqual(sanitizeInput({punch:'true',kick:true,x:100}),{...blankInput(),kick:true});});

test('Karin: Käsiger Michael and the lover crew knock the enemy back',()=>{for(const second of [false,true]){const w=cast(5,second);assert.ok(w.players[1].hp<80);assert.ok(w.players[1].x>630);assert.equal(w.skills[0].kind,second?'lovers':'michael');}});
test('Bettina: Attestpflicht poisons and 10er Skalpell deals combo damage',()=>{assert.ok(cast(6).players[1].poison>0);const w=cast(6,true);assert.ok(w.players[1].hp<=70);assert.equal(w.players[0].combo,3);});

test('screen-left retreats regardless of facing and releases without sliding',()=>{
 for(const opponentX of [420,790]){
  const w=fight();w.players[0].x=610;w.players[1].x=opponentX;
  w.players[0].input.left=true;advance(w,.2);
  assert.ok(w.players[0].x<590);
  const stopped=w.players[0].x;w.players[0].input.left=false;advance(w,.2);
  assert.equal(w.players[0].x,stopped);
 }
});
test('a diagonally held bottom-left stick still moves left on the ground',()=>{
 const w=fight();w.players[0].input.left=true;w.players[0].input.down=true;advance(w,.2);
 assert.ok(w.players[0].x<480);
});
test('the kick reaches farther than Dennis’s punch at the shown contact pose',()=>{
 for(const kind of ['punch','kick'] as const){
  const w=fight();w.players[1].x=660;w.players[0].input[kind]=true;advance(w,.28);
  assert.equal(w.players[1].hp<100,kind==='kick');
  if(kind==='kick')assert.ok(w.effects.some(e=>e.kind==='kick'&&e.x<w.players[1].x));
 }
});
test('punch sees a whiff if the opponent jumps above contact height or ducks',()=>{
 for(const action of ['jump','crouch'] as const){
  const w=fight();w.players[0].input.punch=true;
  if(action==='jump'){w.players[1].y=130;w.players[1].vy=100;}else w.players[1].input.down=true;
  advance(w,.18);assert.equal(w.players[1].hp,100);
 }
});
