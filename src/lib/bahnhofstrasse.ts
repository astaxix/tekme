import type {World} from './engine';
export const strip=6400,finish=21500;
export const patrols=[
 {x:1680,id:26},{x:5350,id:2},{x:11100,id:11},{x:15400,id:5},{x:18300,id:10},{x:finish,id:0}
];
export const pickups=[1150,2650,3980,6110,7550,9480,12100,13700,15900,17500,19500,20500];
export type Road={index:number;collected:number;wins:number;alert:boolean};
export const roadName=(x:number)=>x<2150?'Bahnhof':x<3800?'Kreisel':x<8000?'Parkplatz':x<10600?'Güterhalle':x<12800?'Waschanlage':x<16400?'Bahnhofstraße 39':x<19200?'Laderampe':'Netto';
export function scrollX(w:World,slot:number){
 const p=w.players[slot]?.hp>0?w.players[slot]:w.players.find(p=>p.hp>0)??w.players[0];
 return Math.max(0,Math.min(finish-1300,p.x-940));
}
