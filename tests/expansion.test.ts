import test from 'node:test';
import assert from 'node:assert/strict';
import {blankInput,createWorld,step,type World} from '../src/lib/engine';
import {trade} from '../src/lib/items';
import {FIGHTERS} from '../src/lib/fighters';
function advance(w:World,ticks:number){for(let i=0;i<ticks;i++)step(w,1/60);}
function duel(id:number,move?:'special'|'special2'|'special3',gap=170){
 const w=createWorld(id,1);w.phase='fight';
 const [p,q]=w.players;p.x=250;q.x=p.x+gap;
 if(move){p.energy=100;p.input[move]=true;advance(w,1);p.input=blankInput();advance(w,48);}
 return {p,q,w};
}
test('consumable prices, equipment toggle and ammo refill',()=>{
 assert.equal(trade({},'ammo','buy'),undefined);
 const first=trade({},'launcher','buy')!;
 assert.equal(first.cost,1500);assert.equal(first.bag.ammo,10);
 assert.equal(trade(first.bag,'launcher','buy'),undefined);
 const refill=trade(first.bag,'ammo','buy')!;
 assert.equal(refill.cost,150);assert.equal(refill.bag.ammo,20);
 for(const item of ['heal','power'] as const){
  const one=trade({},item,'buy')!;assert.equal(one.cost,50);
  assert.equal(trade(one.bag,item,'use')!.bag[item],0);
  assert.equal(trade({},item,'use'),undefined);
 }
 for(const item of ['halo','sword'] as const){
  const one=trade({},item,'buy')!;assert.equal(one.cost,item==='halo'?1000:500);
  assert.equal(trade(one.bag,item,'equip')!.bag[item],2);
 }
});
test('all fighters can consume both potions and one rocket each round',()=>{
 for(const fighter of FIGHTERS){
  const {w,p,q}=duel(fighter.id);
  p.hp=50;p.input.heal=true;advance(w,8);assert.equal(p.hp,75);
  p.input=blankInput();advance(w,1);
  p.input.power=true;advance(w,10);assert.equal(p.energy,50);
  for(let n=0;n<2;n++){
   p.input=blankInput();advance(w,1);p.input.ammo=true;advance(w,40);
   assert.equal(q.hp,70);
  }
  q.hp=0;advance(w,330);assert.equal(w.round,2);
  w.players[0].input.ammo=true;advance(w,35);assert.equal(w.players[1].hp,70);
 }
});
test('Lambo knocks back, can damages and vape slows and poisons',()=>{
 const car=duel(22,'special',400);assert.ok(car.q.x>650&&car.q.hp===74);
 assert.equal(duel(22,'special2',510).q.hp,79);
 const {q}=duel(22,'special3');assert.ok(q.poison>3&&q.haze>3);
});
test('hug binds and poisons, net chases, head flies and spin hits three times',()=>{
 const {q,w}=duel(23,'special');assert.ok(q.holdUntil>w.time&&q.poison>0&&q.hp<90);
 const net=duel(23,'special2',560);assert.ok(net.p.x>500&&net.q.hp<100);
 assert.equal(duel(24,'special',640).q.hp,79);
 assert.equal(duel(24,'special2').q.hp,67);
 for(const id of [23,24]){
  const {p,w}=duel(id,'special3');assert.equal(p.tempHp,30);assert.ok(p.buff>5);
  advance(w,380);assert.equal(p.tempHp,0);
 }
});
