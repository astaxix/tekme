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
 if(!qty)return;
 if(action==='use'&&uses.includes(item as Use))bag[item]=qty-1;
 else if(action==='equip'&&(item==='sword'||item==='halo'))bag[item]=qty===1?2:1;
 else return;
 return {bag,cost:0};
}
