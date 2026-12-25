import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createTrainingOpponent} from '../src/lib/training-opponent';
import {blankInput,createWorld,step,sanitizeInput} from '../src/lib/engine';
function fight(character=0){const w=createWorld(character,1);w.phase='fight';w.players[0].x=500;w.players[1].x=630;return w;}
function advance(w:ReturnType<typeof fight>,seconds:number){for(let t=0;t<seconds;t+=1/60)step(w,1/60);}
function cast(character:number,second=false){const w=fight(character);w.players[0].energy=100;w.players[0].input[second?'special2':'special']=true;step(w,1/60);w.players[0].input=blankInput();advance(w,.4);return w;}
test('landed punches and kicks charge PP; whiffs do not',()=>{for(const key of ['punch','kick']as const){const w=fight();w.players[0].input[key]=true;advance(w,.28);assert.ok(w.players[1].hp<100);assert.equal(w.players[0].energy,key==='punch'?12:16);}const w=fight();w.players[1].x=1100;w.players[0].input.punch=true;advance(w,.28);assert.equal(w.players[0].energy,0);assert.equal(w.players[1].hp,100);});
test('block reduces damage and charges fewer PP',()=>{const w=fight();w.players[1].input.block=true;advance(w,.2);w.players[0].input.punch=true;advance(w,.28);assert.ok(w.players[1].hp>98);assert.equal(w.players[0].energy,6);});
test('specials require sufficient PP and deduct their own cost',()=>{for(const second of [false,true]){const w=fight();w.players[0].energy=49;w.players[0].input[second?'special2':'special']=true;advance(w,.4);assert.equal(w.skills.length,0);assert.equal(w.players[1].hp,100);const charged=cast(0,second);assert.equal(charged.players[0].energy,50);}});
test('Dennis: Influencer knocks back and breath poisons over time',()=>{const a=cast(0);assert.ok(a.players[1].x>630);assert.ok(a.skills.some(s=>s.kind==='influencer'));const b=cast(0,true);assert.ok(b.players[1].poison>0);const hp=b.players[1].hp;advance(b,1);assert.ok(b.players[1].hp<hp-3);});
test('Robin: perfume hazes and hacking immobilizes with damage',()=>{const a=cast(1);assert.ok(a.players[1].haze>0);const b=cast(1,true),x=b.players[1].x;b.players[1].input.right=true;advance(b,.5);assert.equal(b.players[1].x,x);assert.ok(b.players[1].hacked>0);assert.ok(b.players[1].hp<88);});
test('Florian: Maniac damages; Berauscht adds temporary health and strength',()=>{assert.ok(cast(2).players[1].hp<80);const w=cast(2,true);assert.ok(w.players[0].buff>0);assert.equal(w.players[0].tempHp,25);advance(w,7);assert.equal(w.players[0].buff,0);assert.equal(w.players[0].tempHp,0);});
test('Backennecker: Coaching freezes; Flexen gives a temporary buff',()=>{assert.ok(cast(3).players[1].stun>0);const w=cast(3,true);assert.ok(w.players[0].buff>7);assert.equal(w.players[0].tempHp,25);});
test('Laura: Emo Power stays a three-hit combo; Fake Nails scratches without poison',()=>{
 const emo=cast(4);assert.ok(emo.players[1].hp<=73);assert.equal(emo.players[0].combo,3);
 const nails=cast(4,true);assert.equal(nails.players[1].hp,78);assert.equal(nails.players[0].energy,50);
 assert.equal(nails.players[1].poison,0);assert.equal(nails.players[1].haze,0);
 assert.equal(nails.players[0].combo,2);assert.equal(nails.skills[0].kind,'fakeNails');
});
test('Fake Nails can be blocked and whiffs outside its short range',()=>{
 for(const blocked of [true,false]){
  const w=fight(4);w.players[0].energy=100;
  if(blocked)w.players[1].input.block=true;
  else w.players[1].x=1100;
  step(w,1/60);
  w.players[0].input.special2=true;advance(w,.44);
  assert.equal(w.players[1].hp,blocked?95:100);
  assert.equal(w.players[0].combo,0);
 }
});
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
  const w=fight();w.players[1].x=681;w.players[0].input[kind]=true;advance(w,.28);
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

test('Harald: Spionieren locks the other fighter for two simulated seconds, then releases immediately',()=>{
 const w=cast(7),locked=w.players[1],x=locked.x,y=locked.y,releaseAt=locked.holdUntil;
 assert.ok(releaseAt>w.time+1.5);assert.equal(w.players[0].energy,50);
 locked.input={...blankInput(),right:true,up:true};
 while(w.time+1/60<releaseAt-1e-6)step(w,1/60);
 assert.equal(locked.x,x);assert.equal(locked.y,y);
 step(w,1/60);assert.equal(locked.holdUntil,0);assert.ok(locked.x>x);
});
test('Harald: no hold if the target blocks or is out of scan range',()=>{
 for(const guard of ['block','range']){
  const w=fight(7);w.players[0].energy=100;w.players[0].input.special=true;
  if(guard==='block')w.players[1].input.block=true;else w.players[1].x=1100;
  advance(w,.4);assert.equal(w.players[1].holdUntil,0);
  assert.equal(w.skills[0].locked,false);
 }
});

test('Harald: Fußlecker does 18 damage and holds for 1.15 seconds at close range',()=>{
 const w=cast(7,true),q=w.players[1];assert.equal(w.players[0].energy,50);
 assert.equal(q.hp,82);assert.equal(w.skills[0].kind,'footlick');
 const x=q.x,t=q.holdUntil;q.input={...blankInput(),right:true};
 assert.ok(t>w.time+.9);
 while(w.time+1/60<t-1e-6)step(w,1/60);
 assert.equal(q.x,x);step(w,1/60);assert.ok(q.x>x);
});
test('Harald: Fußlecker cannot grab an airborne, blocking or distant fighter',()=>{
 for(const defense of ['jump','guard','distance']){
  const w=fight(7);w.players[0].energy=100;w.players[0].input.special2=true;
  const q=w.players[1];
  if(defense==='jump'){q.y=90;q.vy=220;}else if(defense==='guard')q.input.block=true;else q.x=1100;
  advance(w,.35);assert.equal(q.holdUntil,0);assert.equal(q.hp,defense==='guard'?97:100);
 }
});

test('punch can connect after the first active frame, and one swing only hits once',()=>{
 const w=fight();w.players[1].x=687;w.players[0].input.punch=true;
 advance(w,.145);assert.equal(w.players[1].hp,100);
 w.players[1].x=648;
 advance(w,.06);const hp=w.players[1].hp;assert.ok(hp<100);
 w.players[0].input.punch=false;w.players[1].x=648;
 advance(w,.12);assert.equal(w.players[1].hp,hp);
});
test('jump and kick together trigger an airborne whirlwind kick',()=>{
 const w=fight();w.players[0].input.up=true;w.players[0].input.kick=true;
 step(w,1/60);
 assert.equal(w.players[0].action,'airKick');assert.ok(w.players[0].y>0);
 w.players[0].input=blankInput();
 advance(w,.21);assert.ok(w.players[1].hp<90);assert.equal(w.effects[0].kind,'airKick');
});
test('kick while already airborne uses the same whirlwind, not a second jump',()=>{
 const w=fight();w.players[0].input.up=true;advance(w,.12);
 w.players[0].input={...blankInput(),kick:true};
 step(w,1/60);
 assert.equal(w.players[0].action,'airKick');assert.ok(w.players[0].vy<590);
});
test('down and kick produce a low spin that hits a crouching opponent but not a jumper',()=>{
 for(const jumping of [false,true]){
  const w=fight();const q=w.players[1];
  if(jumping){q.y=90;q.vy=220;}else q.input.down=true;
  w.players[0].input={...blankInput(),down:true,kick:true};
  step(w,1/60);assert.equal(w.players[0].action,'spinKick');assert.equal(w.players[0].y,0);
  advance(w,.24);assert.equal(q.hp<90,!jumping);
  if(!jumping)assert.equal(w.effects[0].kind,'spinKick');
 }
});

test('Dennis can jab the training AI when it approaches without walking forward himself',()=>{
 const w=createWorld(0,1);w.phase='fight';w.players[0].input.punch=true;
 const rival=createTrainingOpponent(()=>.62);
 for(let i=0;i<240;i++){w.players[1].input=rival.input(w);step(w,1/60);}
 assert.ok(w.players[1].hp<100);
});
test('a brief punch during late recovery is buffered into one next strike',()=>{
 const w=fight(); const p=w.players[0];p.cooldown=.075;p.input.punch=true;
 step(w,1/60);p.input.punch=false;
 advance(w,.29);
 assert.equal(w.players[1].hp,93);
 advance(w,.4);assert.equal(w.players[1].hp,93);
});

test('diagonal attacks commit to the chosen side, carry momentum and respect contact',()=>{
 for(let id=0;id<9;id++)for(const key of ['punch','kick'] as const)for(const dir of [-1,1]){
  const w=fight(id),[p,q]=w.players;
  q.x=p.x+dir*164;
  p.input={...blankInput(),up:true,left:dir<0,right:dir>0,[key]:true};
  step(w,1/60);p.input=blankInput();advance(w,.22);
  assert.equal(p.facing,dir);assert.ok((p.x-500)*dir>0&&p.y>0);
  assert.ok(Math.abs(q.x-p.x)>=100);assert.ok(q.hp<100);
  const away=fight(id);away.players[0].input={...blankInput(),up:true,left:true,[key]:true};
  advance(away,.24);assert.equal(away.players[1].hp,100);
  assert.ok(away.players[0].x<500);
 }
});
