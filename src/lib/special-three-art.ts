import type {ThirdKind} from './special-three';

const cap=(n:number)=>Math.max(0,Math.min(1,n));
const turn=Math.PI*2;
const palette:Record<ThirdKind,string>={sigma:'#ff865a',smoke:'#caeb88',monkey:'#ffc482',royal:'#ffe193',tyson:'#87e2f5',coffee:'#fdb384',money:'#a0e8a4',sniper:'#ff9d87',bitchLook:'#a4e8ff'};

function pixels(c:CanvasRenderingContext2D,rows:readonly string[],colors:Record<string,string>,unit:number){
 const width=rows.reduce((n,row)=>Math.max(n,row.length),0);
 for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++){
  const color=colors[rows[y][x]];if(!color)continue;
  c.fillStyle=color;c.fillRect((x-Math.floor(width/2))*unit,(y-rows.length)*unit,unit+.08,unit+.08);
 }
}
const monkey=[
 '...AAAA..AAAA...', '..ADDDDAADDDDA..', '...ADDDDDDDDA...', '....ADBBDBDA....',
 '.....DEEEED.....', '..A...DEEA...A..', '.ADAADDDAADDADA.', '.DADDABBBBDDAAD.', '.....DBBBD......',
 '....DDBBBDD.....', '...ADDA.ADDAC...', '..ADD.....DDACA.', '..AAA.....AAA.C.', '..............CC',
];
const chihuahua=[
 '...AA.AA.......', '...ABABA.......','...ABABA.......', '..ABBBBBBA.....',
 '.ABCBDDBBA.....', 'AABBDDDBAAAA.A.', '....ABBBDDBBABA', '.....ABBBBBBAA.',
 '.....ABBAABBA..', '....ABB...ABB..','....AA....AAA..',
];
const petColors={A:'#25192a',B:'#a46d4a',C:'#41313c',D:'#d59a68',E:'#f6c699'};
const dogColors={A:'#181624',B:'#352b3d',C:'#f6dcb1',D:'#665065'};

function ring(c:CanvasRenderingContext2D,x:number,y:number,rx:number,ry:number,color:string,opacity:number){
 c.globalAlpha=cap(opacity);c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.ellipse(x,y,rx,ry,0,0,turn);c.stroke();c.globalAlpha=1;
}
function bill(c:CanvasRenderingContext2D,x:number,y:number,rotation:number,alpha:number){
 c.save();c.translate(x,y);c.rotate(rotation);c.globalAlpha=cap(alpha);
 c.fillStyle='#213e36';c.fillRect(-15,-9,30,18);c.fillStyle='#9acb8c';c.fillRect(-13,-7,26,14);
 c.fillStyle='#d5e8a9';c.fillRect(-7,-5,14,10);c.fillStyle='#659267';c.fillRect(-2,-4,4,8);
 c.fillRect(-11,-1,4,2);c.fillRect(7,-1,4,2);c.restore();
}

// Painted in fighter coordinates, so the new props follow the facing direction.
export function windup(c:CanvasRenderingContext2D,kind:ThirdKind,p:number,reduced:boolean){
 c.save();c.globalAlpha=cap(p*7);const raise=1-Math.pow(1-cap(p*1.65),3);
 if(kind==='smoke'){
  c.translate(25+raise*18,-188-raise*89);c.rotate(-.25);
  c.fillStyle='#b59577';c.fillRect(0,-2,31,9);c.fillStyle='#f0dbb1';c.fillRect(4,0,25,4);c.fillStyle=p>.73?'#ff8b3c':'#59464e';c.fillRect(29,-2,5,8);
  if(p>.7){c.fillStyle='#ffc777';c.fillRect(38,-6,4,4);c.fillRect(34,-16,3,3);}
 }else if(kind==='coffee'){
  c.translate(53,-180-raise*91);c.rotate(-.32*raise);
  c.fillStyle='#3b2432';c.fillRect(-4,-5,43,32);c.fillRect(33,1,16,19);c.fillStyle='#f4ddc0';c.fillRect(0,0,33,23);c.fillRect(33,5,12,10);
  c.fillStyle='#733831';c.fillRect(37,7,5,5);c.fillRect(3,-2,27,6);c.fillStyle='#dc8770';c.fillRect(4,18,24,3);
  for(let i=0;i<3;i++){c.globalAlpha=.6-i*.15;c.fillStyle='#ffecda';c.fillRect(9+i*5+Math.sin(p*8+i)*3,-11-i*8,3,7);}
 }else if(kind==='sniper'){
  // A stylised neon optic: three geometric floating segments, not a realistic prop.
  const brace=cap((p-.20)/.63),gap=(1-brace)*21;
  c.translate(56+8*raise,-185-raise*45);c.rotate(-.43*(1-raise));
  c.fillStyle='#151f2c';c.fillRect(-28,-11,91,22);c.fillRect(61+gap,-8,39,16);
  c.fillStyle='#31445a';c.fillRect(-21,-10,66,8);c.fillRect(61+gap,-8,38,5);
  c.fillStyle='#78ede4';c.fillRect(-8,-5,40,4);c.fillRect(61+gap,-3,31,3);
  c.fillStyle='#12303f';c.fillRect(31,-29,26,17);
  c.fillStyle='#2aa9af';c.fillRect(34,-27,20,11);
  c.fillStyle='#bcffff';c.fillRect(37,-24,14,4);
  c.fillStyle='#a5fff0';c.fillRect(101+gap,-5,8,10);
  if(!reduced){c.globalAlpha=.50*brace;c.fillStyle='#74f1e2';c.fillRect(112,-1,50,2);}
 }else if(kind==='money'){
  for(let i=0;i<5;i++)bill(c,53+i*4,-181-raise*34,-.6+i*.26,1);
 }else if(kind==='royal'){
  c.translate(0,-355);c.fillStyle='#604051';c.fillRect(-34,3,68,18);c.fillStyle='#ffe29e';c.fillRect(-31,0,62,15);
  for(let i=0;i<3;i++){c.fillRect(-31+24*i,-13-(i===1?10:0),14,i===1?27:17);}
  c.fillStyle='#fa785b';c.fillRect(-5,5,10,5);
 }else if(kind==='sigma'){
  const alpha=reduced?.7:.45+Math.sin(p*8)*.26;ring(c,0,-170,89+27*p,143+31*p,'#ffb592',alpha);
  c.fillStyle='#ffbd90';for(let i=0;i<7;i++){const a=i*turn/7;c.fillRect(Math.cos(a)*112,-171+Math.sin(a)*146,4,5);}
 }
 c.restore();
}

export function approach(c:CanvasRenderingContext2D,kind:ThirdKind,p:number,sx:number,tx:number,floor:number,direction:number,reduced:boolean){
 const t=cap(p),x=sx+(tx-sx)*(kind==='monkey'?t:1-Math.pow(1-t,2));
 if(kind==='monkey'||kind==='tyson'){
  const jump=kind==='monkey'?(reduced?0:Math.sin(t*Math.PI)*153+t*81):(reduced?0:Math.abs(Math.sin(t*23))*10);
  c.save();c.globalAlpha=cap(t*10);c.translate(x,floor-jump);c.scale(direction,1);
  if(!reduced)c.rotate(kind==='monkey'?(t-.25)*.43:Math.sin(t*24)*.09);
  pixels(c,kind==='monkey'?monkey:chihuahua,kind==='monkey'?petColors:dogColors,kind==='monkey'?7:5.4);c.restore();
 }else if(kind==='sniper'){
  if(t>.38){
   const q=cap((t-.38)/.62),r=35+(1-q)*23,cy=floor-161;
   c.save();c.globalAlpha=.42*q;c.strokeStyle='#7ededa';c.lineWidth=1.6;
   for(const i of [-1,1])for(const j of [-1,1]){
    c.beginPath();c.moveTo(tx+i*(r-10),cy+j*r);c.lineTo(tx+i*r,cy+j*r);c.lineTo(tx+i*r,cy+j*(r-10));c.stroke();
   }
   c.restore();
  }
 }else if(kind==='money'&&t>.49){
  const u=(t-.49)/.51;
  for(let i=0;i<9;i++)bill(c,sx+(tx-sx)*u+i*12*direction,floor-202+(i-4)*9-Math.sin(u*Math.PI)*(33+i*7),reduced?0:i*.6+u*5,cap(u*7));
 }else if(kind==='smoke'&&t>.65){
  const u=(t-.65)/.35;
  c.save();for(let i=0;i<7;i++){c.globalAlpha=.22*cap(u*5);c.fillStyle=palette.smoke;const k=(i+1)/7;
   c.beginPath();c.ellipse(sx+(tx-sx)*u*k,floor-224+Math.sin(i*2.7)*25,18+u*17,9+u*15,0,0,turn);c.fill();}
  c.restore();
 }
}

export function aftermath(c:CanvasRenderingContext2D,kind:ThirdKind,p:number,sx:number,tx:number,floor:number,direction:number,hit:boolean,locked:boolean,reduced:boolean,blocked=false,targetLift=0){
 const t=cap(p),fade=1-t,color=palette[kind];
 c.save();
 if(kind==='sniper'){
  const origin=sx+direction*171,oy=floor-224,ey=floor-156-targetLift;
  const stroke=blocked?'#9cc9ff':'#8cfff0',pulse=cap(1-t/.24);
  if(pulse>0){
   c.globalAlpha=pulse*(reduced?.36:.68);c.strokeStyle='#25686e';c.lineWidth=9;
   c.beginPath();c.moveTo(origin,oy);c.lineTo(tx,ey);c.stroke();
   c.globalAlpha=pulse*(reduced?.57:.91);c.strokeStyle=stroke;c.lineWidth=2.2;
   c.beginPath();c.moveTo(origin,oy);c.lineTo(tx,ey);c.stroke();
   c.globalAlpha=pulse*(reduced?.55:1);
   c.translate(origin,oy);c.scale(direction,1);
   polygon(c,'#b8fff0',[-8,-5,1,-17,7,-5,24,0,9,5,0,17,-8,5]);
   c.scale(direction,1);c.translate(-origin,-oy);
  }
  if(hit){
   const decay=cap(1-t/.68);
   ring(c,tx,ey,17+33*t,20+47*t,stroke,decay*(reduced?.52:.75));
   c.fillStyle=stroke;c.globalAlpha=decay*.62;
   for(let i=0;i<(reduced?3:7);i++){const angle=i*2.39996;const span=14+t*(55+i*3);c.fillRect(tx+Math.cos(angle)*span,ey+Math.sin(angle)*span,4,3);}
  }
 }else if(kind==='monkey'||kind==='tyson'){
  const x=tx+direction*t*190,y=kind==='monkey'?Math.max(0,(1-t)*72+(reduced?0:Math.sin(t*Math.PI)*73)):0;
  c.globalAlpha=cap(fade*3);c.translate(x,floor-y);c.scale(direction,1);
  pixels(c,kind==='monkey'?monkey:chihuahua,kind==='monkey'?petColors:dogColors,kind==='monkey'?7:5.4);
 }else if(kind==='money'){
  for(let i=0;i<12;i++)bill(c,tx+Math.sin(i*7.9)*t*150,floor-183+t*(55+i*9)+Math.cos(i*5)*21,reduced?0:i*.63+direction*t*6,fade);
 }else if(kind==='smoke'){
  for(let i=0;i<9;i++){c.globalAlpha=fade*(locked?.21:.12);c.fillStyle=i%2?'#b8cd7c':'#e0e6ac';const spin=i*turn/9+(reduced?0:t*4);
   c.beginPath();c.ellipse(tx+Math.cos(spin)*(30+t*80),floor-164+Math.sin(spin)*(33+t*48)-t*45,25+i%3*9,13+i%4*5,spin*.35,0,turn);c.fill();}
 }else if(kind==='royal'){
  const x=hit?tx:sx;
  ring(c,x,floor,57+22*t,9+6*t,color,fade*.9);
  c.globalAlpha=cap(fade*2);c.fillStyle=color;for(let i=0;i<7;i++){const a=i*turn/7+t;c.fillRect(x+Math.cos(a)*(39+t*54),floor-34+Math.sin(a)*12-t*65,3,5);}
 }else{
  ring(c,sx,floor-155,65+t*113,105+t*65,color,fade*.65);
  ring(c,sx,floor,86+t*119,11+t*16,color,fade*.95);
  for(let i=0;i<13;i++){const a=i*turn/13;c.fillStyle=color;c.globalAlpha=fade*.75;c.fillRect(sx+Math.cos(a)*(50+t*120),floor-159+Math.sin(a)*(70+t*102),4,7);}
 }
 c.restore();
}
function polygon(c:CanvasRenderingContext2D,color:string,coords:number[]){
 c.fillStyle=color;c.beginPath();c.moveTo(coords[0],coords[1]);for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);c.closePath();c.fill();
}
// A separate, hand-painted Sigma sprite preserves Dennis's face, hair and
// trousers from his atlas; the torso and arms are deliberately not a scaling filter.
export function makeSigmaSprite(image:HTMLImageElement,frame:{x:number;y:number;w:number;h:number}){
 const canvas=document.createElement('canvas');canvas.width=frame.w;canvas.height=frame.h;
 const c=canvas.getContext('2d')!;c.imageSmoothingEnabled=false;
 const piece=(top:number,bottom:number)=>c.drawImage(image,frame.x,frame.y+top,frame.w,bottom-top,0,top,frame.w,bottom-top);
 piece(108,frame.h);
 polygon(c,'#301b22',[9,106,11,89,26,71,34,56,48,42,66,45,79,49,94,49,108,58,112,77,122,75,134,85,134,100,122,107,105,107,98,118,62,123,33,116,17,114]);
 polygon(c,'#9b4a36',[14,104,16,90,31,76,38,60,50,48,68,50,82,57,98,54,105,62,108,84,119,79,129,84,130,96,121,102,105,100,94,113,61,119,29,111,21,111]);
 polygon(c,'#cc754d',[16,102,19,90,34,76,39,62,53,51,69,55,80,61,95,58,102,65,101,83,91,95,94,109,60,115,43,105,30,111,22,110]);
 polygon(c,'#ec9b64',[20,100,24,90,37,77,40,65,50,55,61,55,67,61,58,68,49,71,46,87,37,96,33,106,24,106]);
 polygon(c,'#ffb779',[26,91,39,75,42,64,52,55,58,56,53,60,47,63,45,74,40,81,35,88]);
 polygon(c,'#eba56d',[58,72,65,63,75,61,84,65,94,60,100,67,98,75,86,80,69,80,58,77]);
 polygon(c,'#bb603f',[55,78,67,81,84,81,94,77,90,83,86,85,88,89,80,88,78,93,85,96,76,97,77,104,84,105,76,113,65,112,59,107,65,102,59,98,65,94,59,91,65,87,55,85]);
 polygon(c,'#e9985d',[66,85,73,84,73,90,67,91]);
 polygon(c,'#efaa70',[76,84,84,84,83,90,76,90]);
 polygon(c,'#e09960',[65,94,72,93,73,99,66,100]);
 polygon(c,'#e7a063',[76,93,83,93,83,100,76,99]);
 polygon(c,'#f1a86c',[67,103,73,102,74,108,68,109]);
 polygon(c,'#d98953',[77,103,83,103,83,107,77,108]);
 polygon(c,'#ca7752',[97,94,105,84,111,82,115,79,124,80,130,87,127,95,119,99,110,96,103,100]);
 polygon(c,'#ef9b65',[111,86,121,82,127,86,126,91,117,95,111,92]);
 polygon(c,'#582b2b',[23,108,23,101,29,95,39,92,47,95,48,102,42,111,33,115,25,114]);
 polygon(c,'#df8956',[26,107,27,101,33,96,41,95,45,99,43,106,35,111,29,111]);
 polygon(c,'#ffb477',[28,103,33,98,40,96,42,99,37,103,30,106]);
 // The crop is just the face/hair, so no hoodie remains behind the neck.
 c.save();c.beginPath();c.moveTo(55,0);c.lineTo(117,0);c.lineTo(117,34);c.lineTo(108,43);c.lineTo(100,50);c.lineTo(96,57);c.lineTo(84,56);c.lineTo(72,49);c.lineTo(66,39);c.lineTo(55,36);c.closePath();c.clip();piece(0,59);c.restore();
 polygon(c,'#472525',[78,33,84,31,91,34,91,37,86,35,81,37]);
 polygon(c,'#49262a',[95,46,104,44,106,47,99,52,94,52]);
 polygon(c,'#ffd7aa',[95,47,102,46,101,48,96,49]);
 return canvas;
}
