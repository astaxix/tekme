export const ARENAS = {
 bahnhof:{name:'Bahnhof Sprendlingen',detail:'Kreisverkehr',asset:'/arena-bahnhof.webp'},
 schule:{name:'Grundschule',detail:'Schulweg',asset:'/arena-schule.webp'},
 express:{name:'Express Döner',detail:'Martinsgasse',asset:'/arena-express.webp'},
 asia:{name:'Asia Bistro',detail:'Gertrudenstraße',asset:'/arena-asia.webp'},
 venezia:{name:'Eiscafé Venezia',detail:'Eisterrasse',asset:'/arena-venezia.webp'},
 casino:{name:'Casino Fun',detail:'Seitengang',asset:'/arena-casino.webp'},
 villa:{name:'Villa Sprendlingen',detail:'Haltestelle',asset:'/arena-villa.webp'},
 igs:{name:'IGS Sprendlingen',detail:'Schulhof',asset:'/arena-igs.webp'},

 halle:{name:'Wißberghalle',detail:'Vorplatz',asset:'/arena-halle.webp'},
 hood:{name:'Alte Hood',detail:'Innenhof',asset:'/arena-hood.webp'},
 morchel:{name:'Autohaus Morchel',detail:'Ausstellung',asset:'/arena-morchel.webp'},
 mcdonalds:{name:"McDonald’s Sponsheim",detail:'Parkplatz',asset:'/arena-mcdonalds.webp'},
 mcmainz:{name:'McDonald’s Mainz',detail:'Abendlicht · Außenterrasse',asset:'/arena-mcmainz.webp'},
 salon:{name:'Wohnzimmer',detail:'Lampenlicht · Holz & Leder',asset:'/arena-wohnzimmer.webp'},
 bathroom:{name:'Badezimmer',detail:'Mondlicht · Holz & Porzellan',asset:'/arena-badezimmer.webp'},
 bingen:{name:'Büro Bingen',detail:'Abendlicht · Parkett',asset:'/arena-bingen.webp'},
 sprendlingen:{name:'Sprendlingen Marktplatz',detail:'Rathaus',asset:'/arena-sprendlingen.webp'},
 hbf2:{name:'Mainz Hbf 2.0',detail:'Alicenstraße',asset:'/arena-hbf2.webp'},
 schiller:{name:'Schillerplatz',detail:'Fastnachtsbrunnen',asset:'/arena-schiller.webp'},
 kupfer:{name:'Kupferbergterrasse',detail:'Steinarkaden',asset:'/arena-kupfer.webp'},
 mainz:{name:'Mainz Hauptbahnhof',detail:'Bahnhofsvorplatz',asset:'/arena-mainz.webp'},
 elisabeth:{name:'Elisabethenstraße',detail:'Sprendlingen · Parkplatz',asset:'/arena-elisabeth.webp'},
 rewe:{name:'REWE Sprendlingen',detail:'Familie Zych · Parkplatz',asset:'/arena-rewe.webp'},
} as const;
export type ArenaId=keyof typeof ARENAS;
export const DEFAULT_ARENA:ArenaId='salon';
export function isArena(value:unknown):value is ArenaId{ return typeof value==='string' && Object.hasOwn(ARENAS,value); }
export function parseArena(value:unknown):ArenaId{
 return isArena(value)?value:DEFAULT_ARENA;
}
export type Ballot={until:number;votes:(ArenaId|null)[]};
export function ballot(size:number):Ballot{
 return {until:Date.now()+30000,votes:Array(size).fill(null)};
}
export const basicArenas=Object.keys(ARENAS) as ArenaId[];
export function winnerOf({votes}:Ballot,ids:readonly ArenaId[]=basicArenas):ArenaId{
 const scores=ids.map(id=>votes.filter(v=>v===id).length);
 const high=Math.max(...scores);
 const tied=ids.filter((_,i)=>scores[i]===high);
 return tied[Math.floor(Math.random()*tied.length)];
}
