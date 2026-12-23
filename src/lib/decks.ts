import {ARENAS,basicArenas,type ArenaId} from './arenas';
export const TEAM_WIDTH=2540;
export const TEAM_HEIGHT=1300;
export const BASELINE=.91;
export const teamScene=(id:ArenaId)=>['salon','bathroom','bingen'].includes(id)?ARENAS[id].asset:'/team-'+id+'.webp';
// Contact lines measured in the art, independent of device aspect ratio.
function surface(name:string,left:number,right:number,y:number,extra?:[number,number]){
 return {name,extra,left:left*2600-30,right:right*2600-30,height:(BASELINE-y)*TEAM_HEIGHT};
}
export const decks={
 bahnhof:surface('Steg · Kreisverkehr',0.12,0.46,0.49),
 schule:surface('Steg · Schulweg',0.35,0.91,0.52),
 express:surface('Steg · Martinsgasse',0.18,0.7,0.54),
 asia:surface('Steg · Gertrudenstraße',0.43,0.88,0.48),
 venezia:surface('Steg · Eisterrasse',0.18,0.77,0.45),
 casino:surface('Steg · Seitengang',0.09,0.56,0.52),
 villa:surface('Steg · Haltestelle',0.32,0.89,0.53),
 igs:surface('Steg · Schulhof',0.22,0.74,0.5),

 halle:surface('Hallenvordach',.274,.742,.459),
 hood:surface('Steg · Innenhof',.29,.666,.523),
 morchel:surface('Schaufensterkante',.18,.944,.46),
 mcdonalds:surface('Restaurantdach',.385,.84,.496),
 mcmainz:surface('Außentische',.075,.244,.759,[.756,.925]),
 hbf2:surface('Haltestellendach',.02,.56,.564),
 schiller:surface('Steg · Brunnenplatz',.535,.924,.574),
 kupfer:surface('Steg · Steinarkaden',.035,.588,.54),
 mainz:surface('Bahnhofsvordach',.065,.935,.467),
 elisabeth:surface('Flachdach',.31,.825,.488),
 rewe:surface('Vordach',.215,.914,.58),
 sprendlingen:surface('Rathausvordach',.115,.49,.59),
 bingen:surface('Schreibtisch',.19,.52,.553),
 bathroom:surface('Wanne und Waschtisch',.66,.97,.573,[.22,.43]),
 salon:surface('Sofa',.34,.66,.567),
} as const;
export type Deck=typeof decks[ArenaId];

// A shared location can have two layouts. Only registered decks enter the 2v2 draw.
const teamArenas=Object.keys(decks) as ArenaId[];
export const arenaPool=(simultaneous=false):readonly ArenaId[]=>simultaneous?teamArenas:basicArenas;
