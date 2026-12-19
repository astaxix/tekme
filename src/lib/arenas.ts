export const ARENAS = {
 salon:{name:'Wohnzimmer',detail:'Lampenlicht · Holz & Leder',asset:'/arena-wohnzimmer.webp'},
 bridge:{name:'Nachtbrücke',detail:'Fackellicht · Stadt bei Nacht',asset:'/arena.png'},
} as const;
export type ArenaId=keyof typeof ARENAS;
export const DEFAULT_ARENA:ArenaId='salon';
export function parseArena(value:unknown,fallback:ArenaId='bridge'):ArenaId{
 return value==='salon'||value==='bridge'?value:fallback;
}
