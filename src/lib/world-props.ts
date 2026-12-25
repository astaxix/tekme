import type {ArenaId} from './arenas';
import type {Deck} from './decks';

// Atlas rectangles plus the walkable portion of each silhouette.
const sprites={
 bins:[36,51,445,190,.05,.95,.1],
 trampoline:[542,59,451,181,.07,.93,.28],
 bench:[1050,59,460,170,.04,.96,.58],
 vault:[63,288,383,207,.1,.9,.07],
 crates:[531,319,475,161,.02,.98,.34],
 cart:[1103,285,383,221,.05,.79,.08],
 flowers:[15,554,475,181,.03,.97,.45],
 wagon:[526,554,482,174,.42,.8,.06],
 coupe:[1040,562,478,166,.4,.7,.07],
 fountain:[15,811,481,184,.06,.94,.39],
 bags:[572,799,389,197,.52,.79,.05],
 wall:[1028,798,502,193,.03,.97,.11]
} as const;
type Kind=keyof typeof sprites;
export type Prop=Deck & {kind:Kind;x:number;width:number;size:number};
function prop(kind:Kind,center:number,width:number):Prop{
 const [,,w,h,l,r,t]=sprites[kind],x=center-width/2,size=width*h/w;
 return {kind,x,width,size,name:kind,left:x+l*width,right:x+r*width,height:size*(1-t),extra:undefined};
}
export const scenery:Partial<Record<ArenaId,Prop[]>>={
 rewe:[prop('crates',860,510),prop('coupe',1740,840)],
 sprendlingen:[prop('flowers',810,500),prop('bench',1670,620)],
 bahnhof:[prop('bags',830,390),prop('bench',1550,640)],
 schule:[prop('vault',1110,450),prop('bench',1860,550)],
 express:[prop('crates',935,480),prop('coupe',1820,780)],
 asia:[prop('flowers',610,495),prop('crates',1520,590)],
 venezia:[prop('cart',1110,490),prop('flowers',1830,490)],
 casino:[prop('wagon',870,850),prop('flowers',1780,545)],
 villa:[prop('wagon',1190,885),prop('bench',2020,585)],
 igs:[prop('bench',750,600),prop('vault',1580,520)],
 halle:[prop('vault',800,480),prop('flowers',1650,640)],
 elisabeth:[prop('coupe',840,845),prop('bins',1710,470)],
 hood:[prop('bins',704,470),prop('trampoline',1340,600)],
 morchel:[prop('coupe',880,885),prop('wagon',1820,840)],
 mainz:[prop('bench',880,630),prop('bags',1610,420)],
 hbf2:[prop('bench',630,650),prop('bags',1370,385)],
 schiller:[prop('fountain',1160,810),prop('flowers',1940,480)],
 kupfer:[prop('wall',895,785),prop('flowers',1680,580)]
};
// The outer rails carry the ladder. Only the fabric between them flexes.
const rail=.14;
export function springFooting(prop:Prop,x:number){
 const margin=(rail+.09)*prop.width;
 return Math.max(prop.x+margin,Math.min(prop.x+prop.width-margin,x));
}
export function drawProps(c:CanvasRenderingContext2D,image:HTMLImageElement,props:Prop[],floor:number,loads:{x:number;y:number}[]){
 if(!image.naturalWidth)return;
 c.save();c.imageSmoothingEnabled=true;
 for(const {kind,x,width,size,height} of props){
  const [u,v,w,h]=sprites[kind];
  c.fillStyle='#160f2377';c.beginPath();c.ellipse(x+width/2,floor-2,width*.54,19,0,0,Math.PI*2);c.fill();
  if(kind==='trampoline')safetyNet(c,x,floor-size*.74-width*.65,width);
  if(kind==='trampoline'&&loads.length){
   // Fixed legs. Bend the mat around each contact point, including in co-op.
   const split=111,top=floor-size,mat=size*split/h;
   c.drawImage(image,u,v+split,w,h-split,x,top+mat,width,size-mat);
   for(const side of [0,1-rail]){
    c.drawImage(image,u+w*side,v,w*rail,split,x+width*side,top,width*rail,mat);
   }
   const strips=64,step=(1-2*rail)/strips;
   c.save();c.beginPath();c.rect(x+width*rail,top,width*(1-2*rail),size);c.clip();
   for(let i=0;i<strips;i++){
    const start=rail+i*step,t=start+.5*step;
    let sag=0;
    for(const p of loads){
     const center=(p.x-x)/width;
     const dist=Math.min(1,Math.abs(t-center)/Math.max(.001,(t<center?center:1-center)-rail));
     sag=Math.max(sag,(height-p.y)*(.5+.5*Math.cos(Math.PI*dist)));
    }
    const squeeze=sag*.22;
    c.drawImage(image,u+w*start,v,w*step,split,x+width*start,top+sag+squeeze,width*step+1,mat-2*squeeze);
   }
   c.restore();
  }else c.drawImage(image,u,v,w,h,x,floor-size,width,size);
  if(kind==='trampoline')ladder(c,x+12,floor-size*.68,size*.68);
 }
 c.restore();
}

// Rear safety net stays behind the fighters and is open on the camera side.
function safetyNet(c:CanvasRenderingContext2D,x:number,y:number,width:number){
 c.save();c.translate(x,y);c.scale(width/600,width/600);
 c.beginPath();c.moveTo(24,16);
 for(let i=0;i<4;i++)c.quadraticCurveTo(93+i*138,36,162+i*138,16);
 c.lineTo(576,425);c.lineTo(24,425);c.closePath();
 c.fillStyle='#15182d42';c.fill();c.strokeStyle='#111627';c.lineWidth=7;c.stroke();
 c.save();c.clip();c.lineWidth=2;c.strokeStyle='#14162999';c.beginPath();
 for(let i=-420;i<1000;i+=15){
  c.moveTo(i,0);c.lineTo(i+175,425);c.moveTo(i,0);c.lineTo(i-175,425);
 }
 c.stroke();c.restore();
 for(let i=0;i<=4;i++){
  const left=18+138*i;
  const metal=c.createLinearGradient(left,0,left+12,0);
  metal.addColorStop(0,'#121529');metal.addColorStop(.4,'#58668a');metal.addColorStop(1,'#0e1224');
  c.fillStyle=metal;c.fillRect(left,14,12,414);
  c.fillStyle='#15182c';c.fillRect(left-3,6,18,16);
 }
 c.restore();
}
function ladder(c:CanvasRenderingContext2D,x:number,y:number,h:number){
 c.save();c.translate(x,y);c.transform(.72,0,-.45,1,0,0);
 for(const offset of [0,4]){
  c.fillStyle=offset?'#8fcef1':'#193d72';
  for(const left of [0,78])c.fillRect(left+offset,0,13-offset*2,h);
  for(let i=1;i<=3;i++)c.fillRect(7,h*i/4+offset,77,14-offset*2);
 }
 for(const pin of [6,84]){
  c.fillStyle='#132741';c.beginPath();c.arc(pin,0,10,0,2*Math.PI);c.fill();
  c.fillStyle='#ddefff';c.beginPath();c.arc(pin,0,5,0,2*Math.PI);c.fill();
 }
 c.restore();
}

// Platforms along Bahnhofstraße are shared between the renderer and gravity.
export const roadProps=[
 prop('bags',1150,390),prop('flowers',2650,530),prop('bench',3980,650),
 prop('coupe',6110,860),prop('wagon',7550,890),prop('crates',9480,560),
 prop('wall',12100,780),prop('flowers',13700,610),prop('bench',15900,620),
 prop('crates',17500,580),prop('crates',19500,490),prop('cart',20500,490)
];

const hallProps=[
 prop('bench',1150,480),prop('flowers',2650,410),prop('coupe',3980,820),
 prop('bins',6110,450),prop('bench',8850,600),prop('flowers',10480,480),
 prop('wagon',13100,820),prop('bins',15200,480),prop('bench',17500,620),
 prop('flowers',19700,520),prop('vault',22200,490),prop('bench',23700,560),
 prop('coupe',25800,810),prop('bins',28350,470),prop('trampoline',29400,600),
 prop('flowers',30750,510),prop('vault',31500,490)
];
const schoolProps=[...hallProps.slice(0,10),prop('vault',21500,520)];
const hoodProps=[
 prop('bins',1150,400),prop('vault',2530,530),prop('bench',4130,540),
 prop('coupe',5700,790),prop('flowers',7280,420),prop('trampoline',9120,590),
 prop('wall',11200,680),prop('wagon',12900,810),prop('crates',14400,490),
 prop('bench',16100,560),prop('flowers',17700,430),prop('bins',19300,460),
 prop('vault',21000,480),prop('coupe',22600,820),prop('flowers',24300,460),
 prop('trampoline',25600,570),prop('bench',27300,580),prop('vault',29200,510)
];
export const routeProps=(site:number)=>site===8?hallProps:site===9?hoodProps:site===23?schoolProps:roadProps;
