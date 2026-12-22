import type {Player} from './engine';

type Point=readonly [number,number];
// Hand centres in fighter-local units, relative to the foot anchor.
// Each pair is guard and extended punch, in roster order.
const hands:readonly [Point,Point][]=[
 [[90,-204],[134,-250]],[[96,-242],[164,-254]],[[80,-236],[134,-252]],
 [[76,-240],[138,-254]],[[78,-238],[136,-252]],[[84,-240],[138,-248]],
 [[88,-216],[130,-252]],[[76,-222],[154,-264]],[[42,-258],[140,-248]],
 [[50,-254],[170,-268]],[[58,-248],[174,-268]],[[46,-256],[164,-272]],
 [[84,-212],[148,-254]],[[78,-226],[154,-260]],[[78,-248],[182,-242]],
 [[78,-236],[184,-246]],[[80,-244],[192,-250]],[[78,-230],[184,-242]],
 [[76,-234],[160,-250]],[[66,-254],[190,-256]],[[76,-250],[198,-250]],
 [[82,-236],[172,-238]],[[58,-258],[180,-268]],[[136,-196],[194,-218]],
 [[92,-222],[196,-234]],[[82,-242],[178,-254]],[[56,-276],[166,-268]],
 [[68,-262],[190,-266]],[[80,-266],[198,-262]]
];
const walking:Record<number,Record<number,Point>>={
 0:{6:[76,-212],7:[72,-220],8:[82,-222],9:[74,-214],10:[76,-212],11:[68,-218]},
 1:{6:[78,-248],7:[82,-246],8:[84,-242],9:[84,-240],10:[88,-238],11:[92,-238]},
 2:{6:[76,-222],7:[80,-226],8:[76,-222],9:[72,-216],10:[70,-210],11:[68,-212]},
 3:{6:[68,-244],7:[76,-236],8:[76,-230],9:[78,-222],10:[76,-226],11:[78,-224]},
 4:{6:[76,-236],7:[72,-226],8:[72,-230],9:[72,-224],10:[74,-216],11:[76,-218]},
 5:{6:[76,-222],7:[70,-228],8:[76,-230],9:[72,-220],10:[76,-218],11:[68,-218]},
 6:{6:[68,-224],7:[68,-224],8:[68,-228],9:[68,-222],10:[66,-220],11:[68,-222]},
 7:{6:[78,-182],7:[72,-176],8:[44,-168],9:[10,-164],10:[32,-164],11:[40,-164]},
 14:{8:[112,-234],9:[100,-206],10:[72,-196],11:[94,-182]},
 16:{7:[132,-230]},19:{12:[114,-218],13:[116,-234],14:[72,-196],15:[120,-218]},
 20:{8:[-8,-142],9:[88,-174],10:[86,-180],11:[72,-166]},
 21:{9:[66,-148],10:[148,-220]},22:{3:[126,-220]},23:{3:[134,-186],11:[134,-186]},
 24:{3:[164,-230]},25:{10:[78,-170],11:[80,-190]}
};
const windup:Point[]=[[76,-218],[94,-236],[68,-224],[68,-240],[76,-234],[76,-228],[68,-218],[70,-226],[80,-250]];
const drive:Point[]=[[78,-238],[128,-242],[90,-244],[96,-248],[88,-238],[96,-238],[84,-242],[118,-244],[120,-248]];

const raisedKnee:Point[]=[[48,-244],[46,-258],[50,-250],[68,-250],[56,-240],[52,-240],[44,-234],[52,-250],[42,-260]];
const extending:Point[]=[[32,-240],[26,-260],[38,-246],[46,-248],[40,-242],[36,-240],[24,-236],[52,-256],[42,-260]];
const jumping:Point[]=[[68,-164],[68,-192],[74,-194],[78,-188],[62,-166],[70,-170],[74,-168],[106,-150]];
const kicking:Point[]=[
 [10,-256],[-14,-260],[10,-250],[6,-254],[20,-254],[26,-250],[12,-244],[46,-266],[42,-260],
 [-44,-234],[-40,-234],[-44,-246],[72,-232],[44,-256],[38,-228],[72,-238],[90,-264],[78,-270],
 [56,-266],[24,-270],[94,-248],[44,-254],[46,-272],[132,-194],[44,-274],[64,-268],[46,-266],[20,-238],[18,-246]
];
const blocking:Point[]=[[68,-274],[66,-282],[72,-278],[68,-282],[68,-272],[68,-274],[68,-270],[66,-192],[30,-268]];
const crouching:Point[]=[[84,-142],[66,-174],[82,-162],[80,-170],[80,-144],[68,-158],[68,-158],[112,-132],[36,-226]];

export function positionGrip(c:CanvasRenderingContext2D,p:Player,index:number){
 const id=p.character;
 const [guard,extended]=hands[id];
 let point=guard,forward=0;
 if(p.action==='walk'){
  point=walking[id]?.[index]??guard;
 }else if(p.action==='punch'){
  if(id<9){
   const phase=id===8?index:index-12;
   if(phase===1||phase===4)point=windup[id];
   if(phase===2){point=drive[id];forward=.6;}
   if(phase===3){point=extended;forward=1;}
  }else if(index===1){point=extended;forward=1;}
 }else if(p.action==='jump'&&jumping[id]){
  point=jumping[id];
 }else if(p.action==='block'){
  point=blocking[id]??guard;
 }else if(p.action==='crouch'&&crouching[id]){
  point=crouching[id];
 }else if(p.action==='kick'||p.action==='airKick'||p.action==='spinKick'){
  const phase=id===8?index:index-18;
  if(id>=9?index===2:phase===3)point=kicking[id];
  else if(id<9&&phase===2)point=extending[id];
  else if(id<9&&(phase===1||phase===4))point=raisedKnee[id];
 }else if(p.action!=='idle')return;
 c.translate(...point);
 c.rotate(.28+forward*1.14);
 return {forward};
}

export function drawHeldBottle(c:CanvasRenderingContext2D,p:Player,reduced:boolean,index:number){
 c.save();
 const grip=positionGrip(c,p,index);
 if(!grip){c.restore();return;}
 const {forward}=grip;
 // A tiny fictional arcade prop. The bright amber pixels read on dark clothing.
 const poly=(hex:string,coords:number[])=>{c.fillStyle=hex;c.beginPath();c.moveTo(coords[0],coords[1]);for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);c.closePath();c.fill();};
 poly('#261825',[-13,14,-14,-13,-10,-22,-9,-41,-3,-35,1,-45,6,-34,11,-39,10,-16,13,-8,13,16,8,21,-8,21]);
 poly('#874619',[-10,13,-11,-11,-7,-22,-7,-36,-2,-31,1,-40,6,-29,9,-33,8,-14,11,-7,11,14,7,18,-7,18]);
 poly('#e7a44d',[-8,10,-8,-10,-3,-21,-4,-34,-1,-29,0,-34,3,-28,3,-14,5,-8,3,7,-4,12]);
 poly('#f9c57b',[-7,-23,-7,-32,-4,-29,-3,-23,-4,-15,-6,-10,-9,-9]);
 poly('#593518',[6,-22,8,-17,9,-7,9,13,5,16,4,8]);
 poly('#f6dab1',[-10,-6,9,-5,9,5,3,8,-9,6]);
 poly('#a55143',[-10,-6,9,-5,9,-1,-10,-2]);
 if(forward>.62&&!reduced){c.globalAlpha=(forward-.55)*.55;c.strokeStyle='#ffcf91';c.lineWidth=2;c.beginPath();c.moveTo(-8,-44);c.quadraticCurveTo(-31,-41,-47,-21);c.stroke();}
 c.restore();
}
