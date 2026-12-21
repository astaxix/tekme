export const ARENAS = {
 salon:{name:'Wohnzimmer',detail:'Lampenlicht · Holz & Leder',asset:'/arena-wohnzimmer.webp'},
 bathroom:{name:'Badezimmer',detail:'Mondlicht · Holz & Porzellan',asset:'/arena-badezimmer.webp'},
} as const;
export type ArenaId=keyof typeof ARENAS;
export const DEFAULT_ARENA:ArenaId='salon';
export function parseArena(value:unknown):ArenaId{
 return value==='bathroom'?'bathroom':DEFAULT_ARENA;
}
export type Ballot={until:number;votes:(ArenaId|null)[]};
export function ballot(size:number):Ballot{
 return {until:Date.now()+30000,votes:Array(size).fill(null)};
}
export function winnerOf({votes}:Ballot):ArenaId{
 const lead=votes.reduce((sum,id)=>sum+(id==='bathroom'?1:id==='salon'?-1:0),0);
 return (lead||Math.random()-.5)>0?'bathroom':'salon';
}
