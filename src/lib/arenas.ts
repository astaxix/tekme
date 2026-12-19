export const ARENAS = {
 salon:{name:'Wohnzimmer',detail:'Lampenlicht · Holz & Leder',asset:'/arena-wohnzimmer.webp'},
} as const;
export type ArenaId=keyof typeof ARENAS;
export const DEFAULT_ARENA:ArenaId='salon';
// Older clients can still send a former arena ID. Both ends always see the Wohnzimmer.
export function parseArena(_value:unknown):ArenaId{
 return DEFAULT_ARENA;
}
