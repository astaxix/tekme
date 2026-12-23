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
 bahnhof:[prop('bags',830,390),prop('bench',1550,640)],
 schule:[prop('vault',1110,450),prop('bench',1860,550)],
 express:[prop('crates',935,480),prop('coupe',1820,780)],
 asia:[prop('flowers',610,495),prop('crates',1520,590)],
 venezia:[prop('cart',1110,490),prop('flowers',1830,490)],
 casino:[prop('wagon',870,850),prop('flowers',1780,545)],
 villa:[prop('wagon',1190,885),prop('bench',2020,585)],
 igs:[prop('bench',750,600),prop('vault',1580,520)],
 halle:[prop('vault',800,480),prop('flowers',1650,640)],
 hood:[prop('bins',704,470),prop('trampoline',1340,600)],
 morchel:[prop('coupe',880,885),prop('wagon',1820,840)],
 mainz:[prop('bench',880,630),prop('bags',1610,420)],
 hbf2:[prop('bench',630,650),prop('bags',1370,385)],
 schiller:[prop('fountain',1160,810),prop('flowers',1940,480)],
 kupfer:[prop('wall',895,785),prop('flowers',1680,580)]
};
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
   const strips=80;
   for(let i=0;i<strips;i++){
    const t=(i+.5)/strips;
    let sag=0;
    for(const p of loads){
     const center=Math.max(.16,Math.min(.84,(p.x-x)/width));
     const dist=Math.abs(t-center)/(t<center?center:1-center);
     sag=Math.max(sag,(height-p.y)*(.5+.5*Math.cos(Math.PI*dist)));
    }
    const squeeze=sag*.22;
    c.drawImage(image,u+w*i/strips,v,w/strips,split,x+width*i/strips,top+sag+squeeze,width/strips+1,mat-2*squeeze);
   }
  }else c.drawImage(image,u,v,w,h,x,floor-size,width,size);
  if(kind==='trampoline')ladder(c,x+39,floor-size*.56,size*.56);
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
 c.save();c.translate(x,y);c.transform(1,0,-.38,1,0,0);
 for(const offset of [0,4]){
  c.fillStyle=offset?'#5dd4fc':'#163a74';
  for(const left of [0,78])c.fillRect(left+offset,0,13-offset*2,h);
  for(let i=1;i<=3;i++)c.fillRect(7,h*i/4+offset,77,14-offset*2);
 }
 c.restore();
}
