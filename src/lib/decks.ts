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
 mcdonalds:surface('Restaurantdach',.385,.84,.496),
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
