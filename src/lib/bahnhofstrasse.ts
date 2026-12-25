import type {World} from './engine';
export const strip=6400,finish=21500;
export const patrols=[
 {x:1680,id:26},{x:5350,id:2},{x:11100,id:11},{x:15400,id:5},{x:18300,id:10},{x:finish,id:0}
];
export const routeFinish=(site:number)=>site===8?32200:site===9?30200:site===23?22800:finish;
export const pickups=[1150,2650,3980,6110,7550,9480,12100,13700,15900,17500,19500,20500];
export type Road={site:number;index:number;collected:number;wins:number;alert:boolean};
export const roadName=(x:number)=>x<2150?'Bahnhof':x<3800?'Kreisel':x<8000?'Parkplatz':x<10600?'Güterhalle':x<12800?'Waschanlage':x<16400?'Bahnhofstraße 39':x<19200?'Laderampe':'Netto';
export function scrollX(w:World,slot:number){
 const p=w.players[slot]?.hp>0?w.players[slot]:w.players.find(p=>p.hp>0)??w.players[0];
 return Math.max(0,Math.min(routeFinish(w.road?.site??0)-1300,p.x-740));
}

function route(asset:string,title:string,goal:string,ids:number[],name:(x:number)=>string,positions?:number[]){
 return {asset,title,goal,name,patrols:ids.map((id,i)=>({x:positions?.[i]??patrols[i].x,id}))};
}
export const routes:Partial<Record<number,ReturnType<typeof route>>>={
 0:{asset:'/bahnhofstrasse.webp',title:'Bahnhof → Netto',goal:'Netto',name:roadName,patrols},
 1:route('/schulweg.webp','Netto → Elisabethenstraße','Elisabethenstraße',[30,11,10,6,5,30],
  x=>x<2100?'Netto':x<4600?'Kreuznacher Str.':x<6400?'Boos':x<9000?'Sittler':x<12800?'Kreuznacher Str. 50':x<17500?'Friedrich-Ebert-Str.':x<19200?'Kreisel':x<21200?'Bernd’s Treff':'Elisabethenstraße'),
 2:route('/kirchgasse.webp','Grundschule → Express Döner','Döner',[9,2,11,10,5,9],
  x=>x<3300?'Grundschule':x<6400?'Schulstraße':x<13000?'Kirchgasse':x<17500?'Pfarrgasse':x<20700?'Martinsgasse':'Express Döner'),
 22:route('/marktroute.webp','Express Döner → Villa','Villa',[6,11,18,30,2,6],
  x=>x<2600?'Express Döner':x<6800?'Marktplatz':x<10500?'Rathaus':x<14400?'St. Johanner Straße':x<18800?'Brücke':'Villa'),
 23:route('/kronau.webp','Villa → IGS','IGS',[20,2,11,30,5,20],
  x=>x<2350?'Villa':x<6400?'St. Johanner Str.':x<7750?'Lettengasse':x<9400?'Hügelgasse':x<13000?'Kronau':x<16500?'An den Gärten':x<20000?'Hofstraße':x<21600?'Am Weiher':'IGS Gerhard Ertl',
  [1680,5350,9500,14100,18300,routeFinish(23)]),
 9:route('/hallenweg.webp','IGS → Alte Hood','Alte Hood',[5,11,30,18,2,10,6,5],
  x=>x<3300?'IGS Gerhard Ertl':x<6900?'Am Weiher':x<10800?'Hofstraße':x<14100?'Ober-Hilbersheimer Str.':x<18100?'Stettiner Straße':x<21700?'Richard-Wagner-Straße':x<25500?'Genlisstraße':x<28100?'Wohnhof':'Alte Hood',
  [1680,5900,10100,14300,18500,22900,26700,routeFinish(9)]),
 8:route('/world-hood.webp','Alte Hood → Wißberghalle','Wißberghalle',[10,2,11,30,18,6,5,10],
  x=>x<3700?'Alte Hood':x<7600?'Genlisstraße':x<11200?'Abzweig Stettiner Straße':x<15200?'Stettiner Straße':x<19000?'Breslauer Straße':x<22700?'Stettiner Straße':x<26000?'Elisabethenschule':x<29900?'Hallenvorplatz':'Wißberghalle',
  [1680,5600,10600,14800,19400,24200,28300,routeFinish(8)]),
 7:route('/marktroute.webp','Marktplatz → Asia Bistro','Bistro',[11,18,6,5,10,11],
  x=>x<3450?'Express':x<6400?'Rathaus':x<12300?'Marktplatz':x<15800?'St. Johanner Str.':x<19200?'Brücke':x<20800?'Haltestelle':'Asia Bistro')
};
