export const items={
 sword:['Laserschwert',500,'Ersetzt deine Schlagwaffe für alle Kämpfer. Gleicher Schaden.','⚔'],
 heal:['Heiltrank',50,'+25 Leben, maximal 100.','✚'],
 power:['Powertrank',50,'+50 Power für deine Specials.','ϟ'],
 halo:['Heiligenschein',1000,'Leuchtet über deinem Kämpfer.','◎'],
 launcher:['Raketenwerfer',1500,'10 Schuss inklusive. Ein Schuss pro Runde.','➤'],
 ammo:['10 Raketen',150,'Nachschub für den Raketenwerfer.','➤']
} as const;
export type Item=keyof typeof items;
export type Use='heal'|'power'|'ammo';
export const uses:Use[]=['heal','power','ammo'];
export type Bag=Partial<Record<Item,number>>;
export function trade(old:Bag,item:Item,action:unknown){
 const bag={...old},qty=bag[item]??0;
 if(action==='buy'){
  if(item==='ammo'&&!bag.launcher)return;
  if(!uses.includes(item as Use)&&qty)return;
  bag[item]=qty+(item==='ammo'?10:1);
  if(item==='launcher')bag.ammo=10;
  return {bag,cost:items[item][1]};
 }
 if(!qty||action==='use'&&item==='ammo'&&bag.launcher!==1)return;
 if(action==='use'&&uses.includes(item as Use))bag[item]=qty-1;
 else if(action==='equip'&&(item==='sword'||item==='halo'||item==='launcher'))bag[item]=qty===1?2:1;
 else return;
 return {bag,cost:0};
}

export const boxes=[
 {name:'Bronze',price:100,itemChance:25,miss:35},
 {name:'Silber',price:300,itemChance:40,miss:20},
 {name:'Gold',price:500,itemChance:50,miss:10}
];

export function drawBox(bag:Bag,tier:typeof boxes[number],random=Math.random){
 const roll=random()*100;
 if(roll<tier.miss)return {bag,coins:0,message:'Niete · diesmal kein Gewinn'};
 if(roll>=tier.miss+tier.itemChance){
  const coins=tier.price*(random()<0.25?2:1.2);
  return {bag,coins,message:'Gewonnen · '+coins+' Coins'};
 }
 const pool:Item[]=['heal','power'];
 if(bag.launcher)pool.push('ammo');
 if(!bag.sword)pool.push('sword');
 if(tier.price>=300&&!bag.halo)pool.push('halo');
 if(tier.price===500&&!bag.launcher)pool.push('launcher');
 const item=pool[Math.floor(random()*pool.length)];
 const next=trade(bag,item,'buy')!.bag;
 const count=item==='heal'||item==='power'?tier.price/50:1;
 if(count>1)next[item]=(bag[item]??0)+count;
 else if(item!=='ammo')next[item]=2;
 return {bag:next,coins:0,message:'Gewonnen · '+(count>1?count+' × ':'')+items[item][0]};
}
