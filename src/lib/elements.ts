import {FIGHTERS} from './fighters';
import {THIRD} from './special-three';

// One visual language for every special: element decides colour, particles and light.
export type Element='fire'|'ice'|'toxic'|'volt'|'holy'|'gold'|'rose'|'smoke'|'steel';
export type Palette={name:string;core:string;main:string;deep:string};
export const ELEMENTS:Record<Element,Palette>={
 fire:{name:'Feuer',core:'#fff1b8',main:'#ff8a2b',deep:'#d92b12'},
 ice:{name:'Eis',core:'#f2fdff',main:'#77dcff',deep:'#2a6fe0'},
 toxic:{name:'Gift',core:'#f4ffb0',main:'#9be23a',deep:'#2f8a2c'},
 volt:{name:'Blitz',core:'#f1fbff',main:'#55b8ff',deep:'#5a3dff'},
 holy:{name:'Licht',core:'#ffffff',main:'#6ff5bd',deep:'#17a58a'},
 gold:{name:'Gold',core:'#fffbd6',main:'#ffca45',deep:'#d9791a'},
 rose:{name:'Emotion',core:'#fff0fa',main:'#ff78c4',deep:'#b32a9b'},
 smoke:{name:'Rauch',core:'#f3ecff',main:'#b79cf0',deep:'#5d44a8'},
 steel:{name:'Wucht',core:'#fffaf0',main:'#ffb27a',deep:'#e0452c'}
};
const kinds:Record<Element,string[]>={
 fire:['dragon','doner','fury','lambo','jet','shem','headshot','whirl','train'],
 ice:['coaching','bitchLook','joke','waterBottles','vape'],
 toxic:['breath','pills','spew','gas','belch','inject','zerup','jelly','hair'],
 volt:['hack','influencer','spy','sing','aylaSong','rap','shout','goenergy','mausig','busy','digga'],
 holy:['jesus','disciples','scripture','wine','meditate','eat','moreShake'],
 gold:['flex','royal','money','cashRain','buyout','banknote','commandBow','chain','inherit','grin','egg'],
 rose:['perfume','slash','fakeNails','lovers','fiveMinutes','chick','embrace','tandem','chorus','bettina','shame','callLaura'],
 smoke:['smoke','cigarette','absorb','mutate','sixer','sniper','maniac'],
 steel:[]
};
const lookup=new Map(Object.entries(kinds).flatMap(([element,list])=>list.map(kind=>[kind,element as Element] as const)));
export const elementOf=(kind:string):Element=>lookup.get(kind)??'steel';
const skillKind=(character:number,slot:number)=>{
 const f=FIGHTERS[character];
 return slot===0?f.skill1:slot===1?f.skill2:THIRD[character].kind;
};
export const moveElement=(character:number,slot:number)=>elementOf(skillKind(character,slot));
// World spells 1–3 replace a special. Ids 4 and 5 are personal attacks.
export const spellElement=(spell:number):Element=>(['steel','fire','holy','ice','gold','rose'] as const)[spell]??'steel';
export const slotElement=(character:number,slot:number,spell=0)=>spell?spellElement(spell):moveElement(character,slot);
