export const branches=['Leben','Rüstung','Stärke','Tempo','Zauber'];
export const nodes=[
 ['Vitalität','+6 maximale LP'],['Lebenskraft','+3 % maximale LP'],['Notheilung','Unter 30 % LP einmal +5 % LP'],['Erholung','Alle 5 Sekunden +1 LP'],['Zweiter Atem','Einmal tödlichen Treffer mit 5 % LP überleben'],
 ['Panzer','−3 % Schaden'],['Bollwerk','Beim Blocken −10 % Schaden'],['Barriere','+6 Schild beim Start'],['Eisenhaut','Unter 40 % LP −5 % Schaden'],['Vergeltung','Nach einem Treffer +2 PP'],
 ['Kraft','+5 % Nahkampfschaden'],['Faust','+7 % Faustschaden'],['Beinarbeit','+7 % Trittschaden'],['Raserei','Unter 40 % LP +10 % Nahkampfschaden'],['Entschlossenheit','+2 PP pro Nahkampftreffer'],
 ['Sprint','+4 % Lauftempo'],['Luftlauf','+6 % Bewegung in der Luft'],['Flucht','Unter 40 % LP +8 % Tempo'],['Antritt','+5 % Sprungkraft'],['Wirbel','+5 % Angriffstempo im Nahkampf'],
 ['Magie','+6 % Zauberschaden'],['Reserve','+5 PP beim Start'],['Feuerlanze','Zauber freischalten · +5 Schaden je Rang'],['Quelllicht','Heilung freischalten · +5 LP je Rang'],['Frostnova','Eiszauber freischalten · +0,5 s Verlangsamung je Rang']
];
export type Build={keystones?:number[];mastery?:number;style?:number;supply?:number;street?:number;r:number[];spells:number[];gear:number[]};
// The two character moves occupy the same rings as nodes 22 and 23.
export const skillPrice=(index:number)=>[1,2,2,3,3][index%5];
export function spentPoints({r,mastery=0,keystones}:Build){
 return r.reduce((total,rank,i)=>total+rank*skillPrice(i),0)
  +((mastery&1)?skillPrice(22):0)+((mastery&2)?skillPrice(23):0)
  +KEYSTONE_PRICE*(keystones?.filter(Boolean).length??0);
}
export const points=(level:number)=>Math.min(100,level+2);
export const parent=[-1,0,0,1,2];
export const required=(index:number)=>index>=20?index===20?-1:index-1:parent[index%5]<0?-1:index-index%5+parent[index%5];
export const equipment=[
 ['Stahlhelm','+10 LP'],['Nachtmantel','−5 % Schaden'],['Kampfhandschuhe','+10 % Nahkampf'],['Laufstiefel','+8 % Tempo'],['Magierstab','+12 % Zauberschaden'],['Sonnenring','+10 PP beim Start'],
 ['Frosthelm','+20 LP'],['Eismantel','−10 % Schaden'],['Frostfaust','+20 % Nahkampf'],['Eisläufer','+16 % Tempo'],['Polarstab','+24 % Zauberschaden'],['Saphirring','+20 PP beim Start'],
 ['Gluthelm','+30 LP'],['Glutmantel','−15 % Schaden'],['Lavakralle','+30 % Nahkampf'],['Glutschritt','+24 % Tempo'],['Infernostab','+36 % Zauberschaden'],['Rubinring','+30 PP beim Start']
];
export const collections=['Stahl','Frost','Glut'];
export const tierOf=(i:number)=>Math.floor(i/6)+1;
export const gearIndex=(slot:number,tier:number)=>slot+6*(Math.max(1,tier)-1);
export const ownsGear=(s:{done:number[];bought?:number[]},i:number)=>i===0||s.done.includes(i-1)||!!s.bought?.includes(i);
export const toggleGear=(gear:number[],i:number)=>gear.map((v,k)=>k===i%6?(v===tierOf(i)?0:tierOf(i)):v);
export function normalize(raw:Partial<Build>|undefined,level:number):Build{
 const stones:number[]=[];
 const r:number[]=[],gear:number[]=[],spells:number[]=[];
 let left=points(level);
 // Keep personal moves first when older builds exceed the new ring budget.
 let mastery=0;
 for(const bit of [1,2]){
  const price=skillPrice(21+bit);
  if(left>=price&&((raw?.mastery??0)&bit)){mastery|=bit;left-=price}
 }

 nodes.forEach((_,i)=>{
  const prev=required(i);
  const rank=Math.min(Math.floor(left/skillPrice(i)),4,Math.max(0,Number(raw?.r?.[i])|0));
  r[i]=prev<0||r[prev]>0?rank:0;left-=r[i]*skillPrice(i);
 });
 for(let i=0;i<5;i++){
  const pick=raw?.keystones?.[i],ok=(pick===1||pick===2)&&crowned(r,i)&&left>=KEYSTONE_PRICE;
  stones.push(ok?pick:0);if(ok)left-=KEYSTONE_PRICE;
 }
 for(let i=0;i<6;i++){
  const tier=raw?.gear?.[i];
  gear.push(tier===1||tier===2||tier===3?tier:0);
 }
 for(let i=0;i<3;i++){
  const id=raw?.spells?.[i]??0;
  spells.push(([1,2,3].includes(id)&&r[21+id]||[4,5].includes(id)&&(mastery&(1<<(id-4))))&&!spells.includes(id)?id:0);
 }
 return {r,spells,gear,...(stones.some(Boolean)?{keystones:stones}:{}),...(mastery?{mastery}:{}),...(raw?.style&&Number.isInteger(raw.style)&&raw.style>0&&raw.style<=20?{style:raw.style}:{}),...(raw?.supply&&Number.isInteger(raw.supply)&&raw.supply>0&&raw.supply<=20?{supply:raw.supply}:{}),...(raw?.street?{street:raw.street&7}:{})};
}

export function talentValue(i:number,rank:number){
 const step=[6,3,5,1,5,3,10,6,5,2,5,7,7,10,2,4,6,8,5,5,6,5,5,5,.5][i];
 const unit=[0,3,23].includes(i)?' LP':[9,14,21].includes(i)?' PP':i===24?' s':i===7?' Schild':i===22?' Schaden':' %';
 const base=rank>0?(i===22?22:i===23?20:i===24?2:0):0;
 return String(base+step*rank).replace('.',',')+unit;
}
export function dependents(r:number[],i:number){
 return nodes.findIndex((_,j)=>r[j]>0&&required(j)===i);
}

// Learning every talent of a branch at least once lights its crown. Derived from ranks, so old saves gain it automatically.
export const capstones=[
 ['Unsterblich','+20 maximale LP'],['Festung','−6 % Schaden'],['Berserker','+10 % Nahkampfschaden'],['Blitzschritt','+8 % Lauftempo'],['Erzmagier','+15 % Zauberschaden']
] as const;
// A lit crown opens one of two keystones. They change how a fighter plays, not just the numbers.
export const KEYSTONE_PRICE=5;
export const keystones=[
 [['Vampir','Nahkampftreffer heilen dich um 12 % des Schadens.'],['Phönix','Einmal pro Kampf stehst du nach dem K.O. mit 30 % LP wieder auf.']],
 [['Dornen','Wer dich im Nahkampf trifft, verliert selbst 4 LP.'],['Spiegelwand','Dein perfekter Block verursacht 14 Schaden und gibt 30 statt 18 PP.']],
 [['Henker','+25 % Schaden gegen Gegner unter 35 % LP.'],['Dampfwalze','Kombo-Finisher machen 110 % statt 50 % Zusatzschaden.']],
 [['Geisterschritt','Beim Ausweichen bist du unverwundbar.'],['Sturmlauf','+12 % Lauftempo und +12 % Angriffstempo.']],
 [['Echo','Jeder Zauber und Spezialangriff gibt 12 PP zurück.'],['Überladung','Dein Ultra macht 40 % mehr Schaden.']]
] as const;
export const keystone=(build:Build|undefined,branch:number)=>build?.keystones?.[branch]??0;
export const branchProgress=(r:number[],branch:number)=>[0,1,2,3,4].filter(j=>r[branch*5+j]>0).length;
export const crowned=(r:number[],branch:number)=>branchProgress(r,branch)===5;
// Bonuses for three and six equipped pieces of the same collection.
export const setBonuses=[
 ['+15 LP','−6 % Schaden'],
 ['+10 PP beim Start','+4 PP pro Nahkampftreffer'],
 ['+8 % Nahkampfschaden','+12 % Schaden mit allem']
] as const;
export const rarities=['Selten','Episch','Legendär'];
export const setCount=(gear:number[],tier:number)=>gear.filter(v=>v===tier).length;
export const hasSet=(gear:number[],tier:number,pieces:3|6)=>setCount(gear,tier)>=pieces;
export function totals(build:Build){
 const {r,gear}=build;
 const percent=(v:number)=>'+'+Math.round(v)+' %';
 return [
  ['Leben','+'+(gear[0]*10+r[0]*6+(hasSet(gear,1,3)?15:0)+(crowned(r,0)?20:0))+(r[1]?' · +'+3*r[1]+' %':'')],
  ['Schutz',percent(3*r[5]+5*gear[1]+(hasSet(gear,1,6)?6:0)+(crowned(r,1)?6:0))],
  ['Nahkampf',percent(5*r[10]+10*gear[2]+(hasSet(gear,3,3)?8:0)+(hasSet(gear,3,6)?12:0)+(crowned(r,2)?10:0))],
  ['Tempo',percent(8*gear[3]+4*r[15]+(crowned(r,3)?8:0)+(keystone(build,3)===2?12:0))],
  ['Zauber',percent(6*r[20]+12*gear[4]+(hasSet(gear,3,6)?12:0)+(crowned(r,4)?15:0))],
  ['Start-PP','+'+(5*r[21]+10*gear[5]+(hasSet(gear,2,3)?10:0))]
 ];
}
