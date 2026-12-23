import type {Save} from './expedition';

export const supplies=[
 ['Notfallkit','+40 LP'],['Limette','+15 LP und 20 PP'],['Blaue Essenz','+60 PP'],['Nachtschicht','+30 PP und 6 s Tempo'],['Akku','PP vollständig auffüllen'],
 ['Familienpizza','Team heilt 18 LP'],['Bronzeschild','35 Schildpunkte'],['Eiswürfel','Gegner 2 s einfrieren'],['Powerfaust','Gegner verliert 25 LP'],['Dynamit','40 Schaden unter 350 Distanz, sonst 10'],
 ['Quietscheente','Gegner verliert 60 PP'],['Raketenboot','10 s Tempo'],['Sanduhr','Gegner 8 s verlangsamen'],['Feuerchili','20 Schaden und 20 PP'],['Splitter','Team erhält 30 PP'],
 ['Königskrone','Team erhält 18 Schildpunkte'],['Schneesturm','1 s Frost und 20 Schaden'],['Honigtopf','+20 LP und 20 Schildpunkte'],['Herzstein','30 % der maximalen LP heilen'],['Glücksklee','Team erhält 10 LP und 15 PP']
];
export const outfits=[
 ['Nachtliga','#25305c','#95efff','07'],['Roter Blitz','#ad163d','#ffcb59','ϟ'],['Matcha Club','#397c51','#e4ff91','茶'],['Rheinwelle','#1364a0','#89fff6','≈'],['Bubblegum','#c74389','#ffe4f8','♥'],
 ['Asphalt','#414257','#d3c8ad','X'],['Kürbiskopf','#e25e0a','#201c23','★'],['Violett 05','#65299e','#efccff','05'],['Bienenstock','#f5b419','#26192c','B'],['Mint Rush','#21ab9e','#ffffea','M'],
 ['Feuerflügel','#921a2c','#ff9031','▲'],['Frostflügel','#235797','#90edff','❄'],['Nachtfalter','#361a5b','#e893ff','✦'],['Goldengel','#956539','#ffed9d','♛'],['Rabenflügel','#1e2133','#989fbf','†'],
 ['Froschclub','#43811d','#beff67','◉'],['Katzencrew','#4a3044','#ffadd6','猫'],['Teufelskind','#6f1028','#ff465b','!'],['Bunny Run','#b85b80','#fff4ec','♡'],['Alien FM','#273d47','#7fffba','Ω']
];
export type Category='supply'|'style';
export const priceOf=(kind:Category,i:number)=>(kind==='style'?300:120)+25*i;
export function tradeExtra(save:Save,kind:Category,i:number,buy=true){
 if(!Number.isInteger(i)||i<0||i>=20)return save;
 const field=kind==='style'?'styles':'supplies',mask=save[field]??0,bit=1<<i;
 const id=save.fighter,b=save.loadouts?.[id]??normalize(undefined,level(save.xp[id]));
 if(!(mask&bit)){
  const cost=priceOf(kind,i);
  return buy&&save.coins>=cost?{...save,coins:save.coins-cost,[field]:mask|bit}:save;
 }
 return {...save,loadouts:{...save.loadouts,[id]:{...b,[kind]:b[kind]===i+1?0:i+1}}};
}
import {normalize} from './world-build';
import {level} from './expedition';
