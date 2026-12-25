import {before,behind,grade,Mirror,type Mood} from './atmosphere';
import {BattleFx} from "./battle-fx";
import {moveArt} from './story-move-art';
import {watchPose} from './watch';
import {outfits} from './collection';
import {insignia} from './adventure-art';
import {footwork} from './footwork';
import {perfume,shard} from './contact-art';
import {characterArt,characterPose,characterSheet} from './anne-ayla';
import rap27 from './rap27.json';
import rap28 from './rap28.json';
import {rapPose,rapArt,dodgeArt} from './rap-art';
import {enemy} from './engine';
import {scrollX,strip,routes,routeFinish} from './bahnhofstrasse';
import {scenery,drawProps,routeProps} from './world-props';
import {decks,TEAM_WIDTH,TEAM_HEIGHT,BASELINE,teamScene} from './decks';
import {currentTechnique} from './engine';
import {turnPose,wind} from './directional';
import {jasonPose,jasonArt,vanished,jasonImpact} from './jason';
import jason from './jason.json';
import shopper from './shopper.json';
import {shopperPose,shopperArt} from './shopper';
import extraAtlas from './expansion.json';
import {gear,approach as launchArt,extras} from './expansion-art';
import {art,preloadArt} from './premium';
import {choreography} from './choreography';
import {motion,styles} from './motion';
import {ARENAS,DEFAULT_ARENA,type ArenaId} from './arenas';
import atlasData from './animation-atlas.json';
import haraldAtlas from './harald-atlas.json';
import milaAtlas from './mila-atlas.json';
import milaPunchAtlas from './mila-punch-atlas.json';
import milaKickAtlas from './mila-kick-atlas.json';
import {drawHeldBottle} from './bottle-art';
import {fakeNailsPose,kickFrame,kickWeight} from './strike-visual';
import {lightFighterFrame} from './sprite-light';
import {unpack} from './street';
import {dress} from './outfit';
import {spriteRegion} from './sprite-region';
import {drawMilaMouse,milaAura,milaGaze,milaIce} from './mila-art';
import {FIGHTERS} from './fighters';
import {THIRD} from './special-three';
import {aftermath,approach,windup} from './special-three-art';
import {FLOOR,WIDTH,DUEL_EXTENSION,MAUSIG,STRIKE_TIMING,type Player,type SkillEffect,type World} from './engine';

type Frame={x:number;y:number;w:number;h:number;anchor:number;baseline:number};
type Sheet={src:string;width:number;height:number;cols:number;rows:number;frames:Frame[];heightRef:number};
import savior from './savior.json';
import {saviorArt} from './trump-art';
import trump from './trump.json';
import {trumpArt,jetFlight} from './trump-art';
import wolf from './wolf.json';
import {wolfArt,syrupSpots} from './wolf-art';
import dragon from './dragon.json';
import {dragonArt,bottleFlight} from './dragon-art';
import tandem from './tandem.json';
import {tandemArt} from './tandem-art';
import oli from './oli.json';
import duo from './duo.json';
import {duoPose,glow,rush} from './duo-art';
import crew from "./crew.json";
import {thorsten} from './thorsten';
import {crewEffect} from "./crew-effect";
// Foot baselines and hip anchors measured per pose, independent of hair and arm swing.
const steps:Sheet={src:'/animation/steps.webp',width:1774,height:887,cols:4,rows:2,heightRef:360,
 frames:[237,665,1109,1547,235,665,1108,1547].map((center,i)=>{
  const x=i%4*443,y=i<4?0:443;
  return {x,y,w:443,h:443,anchor:center-x,baseline:[392,394,393,394,841,845,841,845][i]-y};
 })};
const atlas={steps,crew29:characterSheet(29),crew30:characterSheet(30),...rap27,...rap28,...jason,...shopper,...extraAtlas,...savior,...trump,...wolf,...dragon,...tandem,...oli,...duo,...crew,...atlasData,...haraldAtlas,...milaAtlas,...milaPunchAtlas,...milaKickAtlas} as Record<string,Sheet>;
// Guard boots occupy the first 25 rows of the next grid cell.
for(const f of atlas.poses.frames.slice(7,14)){f.h=263;f.baseline=262;}
const poseScale=[
 // crouch, guard, tucked jump, recoil
 [.79,.91,.86,.92],[.86,.94,.91,.96],[.82,.92,.89,.95],
 [.84,.94,.91,.96],[.77,.91,.83,.88],[.79,.92,.86,.90],
 [.79,.92,.86,.91],[.95,.95,1.21,.96],[1,1,1,1]
];
const names=['dennis','robin','florian','backennecker','laura','karin','bettina','harald','mila','crew9','crew10','crew11','crew12','crew13','crew14','crew15','crew16','crew17','crew18','crew19','crew20','crew21','crew22','crew23','crew24','crew25','crew26','crew27','crew28','crew29','crew30'];
const images=new Map<string,HTMLImageElement>();
function load(src:string){let image=images.get(src);if(!image){image=new Image();image.decoding='async';image.src=src;images.set(src,image);}return image;}
// The facade and its neighbors share a world coordinate, including on the return trip.
const fronts:Partial<Record<number,{start:number;end:number;top:number;height:number}>>={
 0:{start:8500,end:12800,top:1,height:338},
 2:{start:19200,end:23550,top:343,height:381},
 7:{start:19200,end:23550,top:728,height:296}
};
const streetAsset='/street-fronts.webp';
let streetCanvas:HTMLCanvasElement|undefined;
function streetLayer(){
 if(streetCanvas)return streetCanvas;
 const image=load(streetAsset);
 if(!image.naturalWidth)return;
 const layer=document.createElement('canvas');
 layer.width=image.naturalWidth;layer.height=image.naturalHeight;
 const ctx=layer.getContext('2d')!;
 ctx.drawImage(image,0,0);
 const edge=ctx.createLinearGradient(0,0,layer.width,0);
 edge.addColorStop(0,'transparent');edge.addColorStop(.025,'black');
 edge.addColorStop(.975,'black');edge.addColorStop(1,'transparent');
 ctx.globalCompositeOperation='destination-in';
 ctx.fillStyle=edge;ctx.fillRect(0,0,layer.width,layer.height);
 return streetCanvas=layer;
}
// Each block occupies a permanent world interval, shared by every camera.
const block=(start:number,src:string,row=-1)=>({start,src:'/'+src+'.webp',row});
const blocks:Partial<Record<number,ReturnType<typeof block>[]>>={
 22:[block(0,'team-express'),block(3200,'marktroute',0),block(7400,'marktroute',1),block(11700,'marktroute',2),block(15900,'kronau',0),block(19300,'team-villa')],
 23:[...[0,1,2,3].map(row=>block(row*3600,'kronau',row)),block(14400,'hofstrasse',0),block(18000,'hofstrasse',1),block(21600,'team-igs')],
 9:[block(0,'team-igs'),block(3300,'hallenweg',2),block(6900,'hofstrasse',1),block(10800,'hofstrasse',2),block(14100,'hallenweg',1),block(18100,'kronau',3),block(21700,'hofstrasse',0),block(25500,'team-hood'),block(28100,'world-hood')],
 8:[block(0,'world-hood'),block(3700,'hofstrasse',0),block(7600,'kronau',3),block(11200,'hofstrasse',2),block(15200,'hallenweg',1),block(19000,'kronau',1),block(22700,'hallenweg',2),block(26000,'hallenweg',3),block(29900,'hofstrasse',3)]
};
const oak='/street-oak.webp',pavement='/world-hood.webp';
export function preloadStreet(site:number){
 const assets=[oak,pavement];
 for(const stop of blocks[site]??[])if(!assets.includes(stop.src))assets.push(stop.src);
 if(fronts[site])assets.push(streetAsset);
 return Promise.all(assets.map(src=>load(src).decode().catch(()=>{})));
}

// Both edges of each mirrored paving tile share the same pixels as its neighbor.
function streetscape(c:CanvasRenderingContext2D,w:number,h:number,offset:number,site:number){
 const ground=load(pavement),tree=load(oak);
 const curb=Math.round(h*.79);
 if(ground.naturalWidth){
  const tile=w*.65;
  const first=Math.floor(offset/1690);
  for(let i=first;i<=first+2;i++){
   const x=Math.round((i*1690-offset)*w/2600);
   c.save();c.translate(x+(i%2?Math.ceil(tile):0),curb);
   if(i%2)c.scale(-1,1);
   c.drawImage(ground,0,ground.naturalHeight*.79,ground.naturalWidth*.65,ground.naturalHeight*.21,0,0,Math.ceil(tile)+1,h-curb);
   c.restore();
  }
  const shade=c.createLinearGradient(0,curb,0,h);
  shade.addColorStop(0,'#1b1422aa');shade.addColorStop(.18,'#24192518');shade.addColorStop(1,'#23152855');
  c.fillStyle=shade;c.fillRect(0,curb,w,h-curb);
 }
 if(!tree.naturalWidth)return;
 const joins=blocks[site]?.slice(1).map(stop=>stop.start)??[strip,2*strip,3*strip];
 if(site===0)joins.push(8500);
 for(const [i,at] of joins.entries()){
  const x=(at-offset)*w/2600;
  if(x<-.23*w||x>1.23*w)continue;
  const width=w*(i%2?.34:.41),height=h*(i%2?.87:1.04);
  c.save();c.translate(x,h*.81);
  if(i%2)c.scale(-1,1);
  c.drawImage(tree,-width*.485,-height,width,height);
  c.restore();
 }
}
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const ease=(t:number)=>1-Math.pow(1-clamp(t,0,1),3);
type Particle={x:number;y:number;vx:number;vy:number;life:number;max:number;size:number;warm:boolean;dust:boolean};
type Actor={x:number;y:number;action:string;age:number;buff:number;previousTime:number;facing:number;stride:number;dip:number;landing:number;pace:number};
const fullExtension=STRIKE_TIMING.punch.active;
const cameoHeight=[1.14,1.02,.76,.76,.76];

const extrasByFighter:Record<number,string[]>={29:['steps'],30:['laura','steps'],0:['cameos'],2:['crew2'],5:['cameos','florian'],7:['harald-poses','harald-specials'],8:['mila-poses','mila-specials','mila-punch','mila-kick']};
function battleImages(characters:readonly number[],arena:ArenaId,large=characters.length===4){
 return [large?teamScene(arena):ARENAS[arena].asset,...new Set(characters.map(id=>atlas[names[id]].src))];
}
const decode=(src:string)=>load(src).decode().catch(()=>{});
export function preloadBattle(characters:readonly number[],arena:ArenaId){
 for(const src of battleImages(characters,arena))void decode(src);
}
const SIGMA_SPRITE='/animation/deno-sigma-baked.webp';

export class BattleRenderer{
 mood:Mood='clear';private mirror=new Mirror();
 colors:number[]=[];looks:ReturnType<typeof unpack>[]=[];look=0;styleId=0;
 setAppearances(values:unknown[]){this.looks=values.map(unpack)}
 night=false;
 outfit?:number[];
 costumePixels=0;
 costumes=new Map<string,HTMLCanvasElement>();
 trainStop=false;bossSite?:number;watch?:number;watchSlot=-1;
 sky?:string[];
 private fallback?:HTMLImageElement;
 teamStage=false;localSlot=-1;
 onSlam?:(x:number)=>void;
 ctx:CanvasRenderingContext2D;w=1280;h=720;dpr=1;clock=0;cameraX=640;zoom=1;shake=0;freeze=0;
 roadIndex=-1;
 actors:Actor[]=[];particles:Particle[]=[];seen=new Set<number>();hitIds=new Map<number,number>();
 bg:HTMLImageElement;ready:Promise<unknown>;reduced:boolean;stage:HTMLCanvasElement;shadowStamp:HTMLCanvasElement;stageDirty=true;stageHasImage=false;quality=1;effectFrames=new Map<number,HTMLCanvasElement>();
 litFrames=new Map<string,HTMLCanvasElement>();
 private previousPose:[{sheet:string;index:number}|null,{sheet:string;index:number}|null]=[null,null];
 readonly directSprites:boolean;
 readonly fx:BattleFx;private hitFlash=0;
 constructor(public canvas:HTMLCanvasElement,characters:readonly number[],arena:ArenaId=DEFAULT_ARENA,private hats:[boolean,boolean]=[false,false],private hands:[boolean,boolean]=[false,false],large=characters.length===4,story=false){
  this.teamStage=large;this.bg=load(story&&arena==='hood'?'/world-hood.webp':this.teamStage?teamScene(arena):ARENAS[arena].asset);
  load('/animation/landings.webp');
  if(arena==='bathroom')load('/animation/harald-card-optic.webp');
  this.ctx=canvas.getContext('2d',{alpha:false})!;this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  this.fx=new BattleFx(arena,this.reduced);
  // Mobile WebKit can silently omit an offscreen CanvasImageSource while its
  // backing texture is recycled. Use original decoded atlases for fighters.
  const agent=navigator.userAgent;
  const webkit=/AppleWebKit/i.test(agent)&&!/(?:Chrome|Chromium|Edg|OPR)\//i.test(agent);
  this.directSprites=webkit||matchMedia('(pointer:coarse)').matches||matchMedia('(any-pointer:coarse)').matches;
  if(characters.includes(11))void decode("/animation/mike-hair.svg");
  const core=battleImages(characters,arena,large);
  if(characters.includes(26)||characters.includes(30))void decode('/animation/train.webp');
  if(story&&arena==='hood')core[0]='/world-hood.webp';
  core.push('/gg.webp','/world-helm.webp');if(story)core.push('/world-props.webp','/watch.webp');
  this.ready=Promise.all(core.slice(1).map(decode)).then(()=>{this.stageDirty=true;});
  // Start loading during selection and never wait for optional effects or
  // alternate costumes before starting the countdown.
  if(large&&core[0]!==ARENAS[arena].asset){
   this.fallback=load(ARENAS[arena].asset);
   void decode(ARENAS[arena].asset).then(()=>{this.stageDirty=true});
  }
  void decode(core[0]).then(()=>{this.stageDirty=true});
  const extra=new Set(['poses','specials','vfx',...characters.flatMap(id=>extrasByFighter[id]??[])]);
  for(const name of extra)if(atlas[name])void decode(atlas[name].src);
  preloadArt([...characters]);
  if(characters.some(id=>id>=12))void decode('/animation/rush.webp');
  if(characters.includes(8))void decode('/animation/mila-tuck.webp');
  if(characters.includes(0))void decode(SIGMA_SPRITE);
  this.stage=document.createElement('canvas');
  this.shadowStamp=document.createElement('canvas');
  this.shadowStamp.width=200;this.shadowStamp.height=26;
  const stamp=this.shadowStamp.getContext('2d')!;
  stamp.scale(1,.13);const shadow=stamp.createRadialGradient(100,100,10,100,100,100);
  shadow.addColorStop(0,'#100d17c8');shadow.addColorStop(.40,'#130b1794');shadow.addColorStop(1,'#100d1700');
  stamp.fillStyle=shadow;stamp.fillRect(0,0,200,200);
  this.resize();
 }
 resize(){
  const box=this.canvas.getBoundingClientRect(),width=Math.max(1,box.width),height=Math.max(1,box.height);
  const mobile=matchMedia('(pointer:coarse)').matches||height<520;
  const maxPixels=mobile?800000:2000000;
  const dpr=Math.min(devicePixelRatio||1,mobile?1.5:1.75,Math.sqrt(maxPixels/(width*height)))*this.quality;
  const backingW=Math.round(width*dpr),backingH=Math.round(height*dpr);
  if(this.w===width&&this.h===height&&this.dpr===dpr&&this.canvas.width===backingW&&this.canvas.height===backingH)return;
  this.w=width;this.h=height;this.dpr=dpr;this.stageDirty=true;
  this.canvas.width=Math.max(1,backingW);this.canvas.height=Math.max(1,backingH);
 }
 setQuality(quality:number){if(quality!==this.quality){this.quality=quality;this.resize();}}
 renderStage(){
  const ready=this.bg.complete&&this.bg.naturalWidth>0;
  if(!this.stageDirty&&this.stageHasImage===ready)return;
  this.stageDirty=false;this.stageHasImage=ready;
  const {w,h}=this, c=this.stage.getContext('2d',{alpha:false})!;
  this.stage.width=Math.ceil(w);this.stage.height=Math.ceil(h);
  const base=c.createLinearGradient(0,0,0,h);
  base.addColorStop(0,'#487295');base.addColorStop(.7,'#efbb86');base.addColorStop(1,'#514754');
  c.fillStyle=base;c.fillRect(0,0,w,h);
  if(!ready&&this.fallback?.naturalWidth)c.drawImage(this.fallback,0,0,w,h);
  if(ready&&this.teamStage)c.drawImage(this.bg,0,0,w,h);
  else if(ready){const scale=Math.max(w/this.bg.width,h/this.bg.height)*1.045,bw= this.bg.width*scale,bh= this.bg.height*scale;
   c.drawImage(this.bg,(w-bw)/2,(h-bh)*(this.bg.src.endsWith(ARENAS.bingen.asset)||this.bg.src.endsWith(ARENAS.elisabeth.asset)?1:this.bg.src.endsWith(ARENAS.sprendlingen.asset)?.82:.48),bw,bh);}
  if(this.sky){
   const tint=c.createLinearGradient(0,0,0,h);
   this.sky.forEach((color,i)=>tint.addColorStop(i/2,color));
   c.fillStyle=tint;c.fillRect(0,0,w,h);
  }
  grade(c,w,h,this.mood);
  const light=c.createRadialGradient(w*.49,h*.51,h*.13,w*.49,h*.51,w*.68);
  light.addColorStop(0,'#ffc58613');light.addColorStop(.46,'#20172000');light.addColorStop(1,'#120b1d87');
  c.fillStyle=light;c.fillRect(0,0,w,h);
  const floor=c.createLinearGradient(0,h*.71,0,h);
  floor.addColorStop(0,'#20122200');floor.addColorStop(.52,'#26132336');floor.addColorStop(1,'#100b1799');
  c.fillStyle=floor;c.fillRect(0,h*.71,w,h*.29);
 }
 frameFor(p:Player,age:number,stride=0){
  if(p.action==='walk'&&p.character>=9){
   const cycle=stride/(6*styles[p.character][1]);
   const phase=cycle-Math.floor(cycle);
   if(p.character>=29&&load(steps.src).naturalWidth)return {sheet:'steps',index:(p.character-29)*4+Math.floor(phase*4)};
   if([16,22,24].includes(p.character))return {sheet:names[p.character],index:0};
   const fps=p.character===23?12:p.character===20||p.character===25?9:p.character===14?11:p.character===19?10:8;
   p={...p,actionTime:phase*4/fps};
  }
  if(p.character>=9||(p.character===2&&p.buff>0)){
   const t=p.actionTime,k=p.action;
   let index=0;
   if(k==='jump'||k==='crouch'||k==='kneel'||k==='knockdown')index=3;
   if(k==='punch'&&t>=.085&&t<.24)index=1;
   if((k==='kick'||k==='spinKick'||k==='airKick')&&t>=.13&&t<.41)index=2;
   if(k==='special3'&&p.character===11)index=Math.floor(t*9)%2;
   else if((k==='special'&&p.character===9||k==='special2'&&p.character>=10||k==='special3'&&p.character===10)&&t>.19&&t<.6)index=1;
   return {sheet:p.character===2?'crew2':names[p.character],index:p.character>=29?characterPose(p,index):p.character>=27?rapPose(p,index):p.character===26?jasonPose(p,index):p.character===25?shopperPose(p,index):p.character>=12?duoPose(p,index):index};
  }
  if(p.character===1&&p.action==='special3')return {sheet:'robin',index:0};
  const loop=Math.floor(age*styles[p.character][0])%6;
  if(p.action==='frozen')return{sheet:names[p.character],index:0};
  if(p.character<8&&(p.action==='special'||p.action==='special2'||p.action==='special3')){
   const fire=p.action==='special3'?THIRD[p.character].active:.3;
   const elapsed=p.actionTime-fire;
   const melee=(p.character===4&&p.action==='special')||(p.character===6&&p.action==='special2');
   if(melee&&elapsed>=-.08&&elapsed<.54){
    const stroke=(elapsed+.08)%.205;
    return {sheet:names[p.character],index:stroke<.044?14:stroke<.126?15:16};
   }
   if(p.actionTime<.08||elapsed>.56)return {sheet:names[p.character],index:p.actionTime<.08?12:elapsed<.65?17:0};
  }
  if(p.character===8){
   if(p.action==='special'&&p.actionTime>.045&&p.actionTime<.94)return{sheet:'mila-specials',index:p.actionTime<.5?0:3};
   if(p.action==='special2'&&p.actionTime>.06&&p.actionTime<.79)return{sheet:'mila-specials',index:1};
   if(p.action==='special3'&&p.actionTime>.08&&p.actionTime<.69)return{sheet:'mila-specials',index:2};
  }
  // Laura's old special-II cell belongs to the removed breath/fart move.
  // The new attack uses forward hand poses, never the legacy atlas cell.
  if(p.character===4&&p.action==='special2')return{sheet:'laura',index:fakeNailsPose(p.actionTime)};
  if(p.character!==8&&(p.action==='special'||p.action==='special2')&&p.actionTime>.08&&p.actionTime<.86)return p.character===7?{sheet:'harald-specials',index:p.action==='special2'?1:0}:{sheet:'specials',index:(p.action==='special2'?7:0)+p.character};
  if(p.character===3&&p.action==='special3')return{sheet:'backennecker',index:0};
  if(p.character===7&&p.action==='special3'){
   const t=p.actionTime,fire=THIRD[7].active;
   if(t>.06&&t<.22)return{sheet:'harald-specials',index:0};
   if(t>=.22&&t<fire+.105)return{sheet:'harald-poses',index:1};
  }
  if(p.action==='walk')return{sheet:names[p.character],index:6+(Math.floor(stride/styles[p.character][1])%6+6)%6};
  if(p.action==='punch'){const index=p.actionTime<.025?0:p.actionTime<.07?1:p.actionTime<fullExtension?2:p.actionTime<=STRIKE_TIMING.punch.activeEnd?3:p.actionTime<.26?4:5;return p.character===8?{sheet:"mila-punch",index}:{sheet:names[p.character],index:12+index};}
  if(p.action==='kick'||p.action==='airKick'||p.action==='spinKick'){const index=kickFrame(p.action,p.actionTime);return p.character===8?{sheet:'mila-kick',index}:{sheet:names[p.character],index:18+index};}
  const row=(p.action==='crouch'||p.action==='kneel')?0:p.action==='block'?1:p.action==='jump'?2:(p.action==='hit'||p.action==='ko'||p.action==='knockdown')?3:-1;
  if(row>=0)return p.character===8?{sheet:'mila-poses',index:row}:p.character===7?{sheet:'harald-poses',index:row}:{sheet:'poses',index:row*7+p.character};
  return{sheet:names[p.character],index:loop};
 }
 // A second additive pass whitens a struck fighter without canvas filters (unsupported on iOS).
 private brighten(paint:()=>void){
  if(this.hitFlash<=.02)return;
  const c=this.ctx,alpha=c.globalAlpha;
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=alpha*this.hitFlash;paint();
  if(this.hitFlash>.6)paint();
  c.restore();
 }
 sprite(character:number,sheetName:string,index:number,height:number,airpod=false){const sheet=atlas[sheetName],f=sheet?.frames[index];if(!f)return false;const image=load(sheet.src);if(!image.complete||!image.naturalWidth)return false;
  const reference=sheetName==='poses'?237:sheetName==='specials'?Math.max(sheet.frames[character].h,sheet.frames[7+character].h):sheetName==='cameos'?f.h:sheet.heightRef,row=sheetName.endsWith('poses')?(sheetName==='poses'||sheetName==='florian-buzzed-poses'?Math.floor(index/7):index):-1;
  const s=height/reference*(poseScale[character]?.[row]??1);
  // Harald's tighter crops had full visible height at the nominal scale and
  // a narrow silhouette. Match the rest of the cast without moving his feet.
  const harald=sheetName.startsWith('harald'),sx=s*(harald?1.10:1),sy=s*(harald?.976:1);
  const top=-(harald?f.h:f.baseline)*sy;
  const g=this.outfit;
  const dressed=g&&(this.styleId||this.look||this.night||g.some(Boolean));
  const depth=dressed||this.directSprites||sheetName==='cameos'||this.quality<.8?undefined:this.litSprite(sheetName,index,image,f);
  if(g&&dressed){
   const key=sheetName+':'+index+':'+this.night+':'+this.look+':'+this.styleId+':'+g.join('');
   let frame=this.costumes.get(key);
   if(frame){
    this.costumes.delete(key);
    this.costumes.set(key,frame);
   }else{
    const r=spriteRegion(sheetName,index,f);
    frame=document.createElement('canvas');frame.width=f.w;frame.height=f.h+Math.ceil(f.h*.1);
    const c=frame.getContext('2d')!;
    c.drawImage(image,r.x,r.y,r.w,r.h,r.left,r.top+frame.height-f.h,r.w,r.h);
    dress(c,g,sheetName===names[character]||sheetName.endsWith('poses'),this.night,character,load(this.look&1?'/gg.webp':'/world-helm.webp'),this.look,false,this.styleId);
    // Limit RGBA backing stores to 24 MiB even with large animation sheets.
    const pixels=frame.width*frame.height,limit=6*1024*1024;
    if(pixels<=limit){
     while(this.costumes.size&&(this.costumes.size>=96||this.costumePixels+pixels>limit)){
      const [old,canvas]=this.costumes.entries().next().value!;
      this.costumePixels-=canvas.width*canvas.height;
      this.costumes.delete(old);
      canvas.width=0;
     }
     this.costumes.set(key,frame);
     this.costumePixels+=pixels;
    }
   }
   this.ctx.drawImage(frame,-f.anchor*sx,top-(frame.height-f.h)*sy,f.w*sx,frame.height*sy);
   this.brighten(()=>this.ctx.drawImage(frame!,-f.anchor*sx,top-(frame!.height-f.h)*sy,f.w*sx,frame!.height*sy));
  }
  else if(depth){this.ctx.drawImage(depth,-f.anchor*sx,top,f.w*sx,f.h*sy);this.brighten(()=>this.ctx.drawImage(depth,-f.anchor*sx,top,f.w*sx,f.h*sy));}
  else {const r=spriteRegion(sheetName,index,f),paint=()=>this.ctx.drawImage(image,r.x,r.y,r.w,r.h,(-f.anchor+r.left)*sx,top+r.top*sy,r.w*sx,r.h*sy);paint();this.brighten(paint);}
  if(sheetName==='crew11'){
   const hair=load('/animation/mike-hair.svg');
   if(hair.complete&&hair.naturalWidth)this.ctx.drawImage(hair,([0,15,-52,14][index]-f.anchor)*sx,top,196*sx,300*sy);
  }
  if(airpod){const r=spriteRegion(sheetName,index,f),guard=sheetName.endsWith('poses')&&(sheetName==='poses'||sheetName==='florian-buzzed-poses'?index>=7&&index<14:index===1);this.earbud(character,top+r.top*sy,f.h*sy,guard);}
  return true;
 }
 fighterSprite(slot:number,character:number,sheet:string,index:number){
  const airpod=this.hats[slot];
  if(this.sprite(character,sheet,index,342,airpod)){this.previousPose[slot]={sheet,index};return;}
  if(character===8&&(sheet==='mila-kick'||sheet==='mila-punch')){
   const backup=(sheet==='mila-kick'?18:12)+index;
   if(this.sprite(character,'mila',backup,342,airpod))return;
  }
  const last=this.previousPose[slot];
  if(last&&this.sprite(character,last.sheet,last.index,342,airpod))return;
  this.sprite(character,names[character],0,342,airpod);
 }
 litSprite(sheet:string,index:number,image:HTMLImageElement,f:Frame){
  const roomLight=this.quality>=.8,key=sheet+":"+index+":"+Number(roomLight);let lit=this.litFrames.get(key);
  if(!lit){
   try{lit=lightFighterFrame(image,f,spriteRegion(sheet,index,f),true,roomLight)??undefined;}catch{return null;}
   if(!lit)return null;
   if(this.litFrames.size>=36){const old=this.litFrames.keys().next().value!,surface=this.litFrames.get(old)!;surface.width=0;surface.height=0;this.litFrames.delete(old);}
   this.litFrames.set(key,lit);
  }
  return lit;
 }
 earbud(character:number,top:number,height:number,guard=false){
  const c=this.ctx,x=height*([.056,.065,.016,.005,.012,.055,.05,-.012,-.066][character]??0)-(guard?height*(character===1?.06:.025):0);
  const y=top+height*([.155,.145,.143,.152,.151,.158,.162,.126,.112][character]??.15);
  c.save();c.translate(x,y);c.rotate(-.16);
  c.fillStyle='#565367';c.beginPath();c.roundRect(-3.9,-2.8,8.4,6.6,[3.2,3.8,2,2]);c.fill();
  c.fillStyle='#f2eff4';c.beginPath();c.roundRect(-3.1,-2.4,7.1,5.3,[2.8,3,2,1.8]);c.fill();
  c.fillStyle='#fbf7f3';c.beginPath();c.roundRect(.2,.8,2.9,7,[.4,1,1.1,1.2]);c.fill();
  c.fillStyle='#7d859a';c.fillRect(1.7,6.7,1.1,1);c.fillStyle='#353442';c.fillRect(1.7,-1.2,1.45,1.8);
  c.restore();
 }
 effectStamp(index:number){
  const data=atlas.vfx,image=load(data.src);if(!image.complete||!image.naturalWidth)return;
  let stamp=this.effectFrames.get(index);if(!stamp){const col=index%6,row=Math.floor(index/6),cw=data.width/6,ch=data.height/4;stamp=document.createElement('canvas');stamp.width=Math.round(cw);stamp.height=Math.round(ch);const s=stamp.getContext('2d')!;s.drawImage(image,col*cw,row*ch,cw,ch,0,0,cw,ch);s.globalCompositeOperation='destination-in';const radius=Math.min(cw,ch)/2,g=s.createRadialGradient(cw/2,ch/2,radius*.14,cw/2,ch/2,radius);g.addColorStop(0,'#000');g.addColorStop(.55,'#000');g.addColorStop(.83,'#0009');g.addColorStop(1,'#0000');s.fillStyle=g;s.fillRect(0,0,cw,ch);this.effectFrames.set(index,stamp);}
  return stamp;
 }
 warmContact(){for(const i of [0,1,2,6,7,8])this.effectStamp(i);}
 warmFighterContacts(characters:readonly number[]){
  if(this.directSprites||this.quality<.8)return;
  for(const id of new Set(characters)){
   if(id>=9)continue;const strike=id===8?'mila-punch':names[id];
   for(const [sheet,index] of [[names[id],0],[strike,id===8?3:15],[id===8?'mila-kick':names[id],id===8?3:21]] as const){
    const data=atlas[sheet],img=load(data.src);if(img.complete&&img.naturalWidth)this.litSprite(sheet,index,img,data.frames[index]);
   }
  }
 }
 vfx(row:number,progress:number,x:number,y:number,size:number,alpha=1,rotation=0){const c=this.ctx,index=row*6+clamp(Math.floor(progress*6),0,5);
  const data=atlas.vfx,image=load(data.src);
  if(!image.complete||!image.naturalWidth)return;
  const stamp=this.directSprites?null:this.effectStamp(index);
  c.save();c.translate(x,y);c.rotate(rotation);c.globalAlpha=clamp(alpha*(stamp?1:.82),0,1);c.imageSmoothingEnabled=true;
  if(stamp)c.drawImage(stamp,-size/2,-size/2,size,size);
  else{
   // Use the center of the original cell; the old soft mask darkened this
   // same border. No short-lived offscreen surfaces for hit effects on iOS.
   const cw=data.width/6,ch=data.height/4;
   c.drawImage(image,(index%6+.11)*cw,(Math.floor(index/6)+.11)*ch,cw*.78,ch*.78,-size*.39,-size*.39,size*.78,size*.78);
  }
  c.restore();}

 emit(x:number,y:number,block:boolean,kind:string,damage=0){
  const kick=kind==='kick'||kind==='airKick'||kind==='spinKick',punch=kind==='punch';
  this.shake=Math.max(this.shake,block?2:kick?7:punch?4:10);this.freeze=this.reduced||block?0:punch?.022:.045;
  this.fx.impact(x,y,block,kind,damage);
 }
 ground(x:number,size=1,base=0){if(this.reduced)return;for(let i=0;i<3;i++)this.particles.push({x:x+(i-1)*15,y:FLOOR-base-2,vx:(i-1)*30,vy:-12-i*5,life:.28,max:.3,size:5*size,warm:true,dust:true});}
 actor(p:Player,slot:number,dt:number,time:number){
  const c=this.ctx;let a=this.actors[slot];if(!a){a={x:p.x,y:p.y,action:p.action,age:0,buff:0,previousTime:p.actionTime,facing:p.facing,stride:0,dip:0,landing:0,pace:0};this.actors[slot]=a;}
  const isNew=a.action!==p.action||p.actionTime<a.previousTime-.02;if(isNew){a.age=0;if(p.action==='jump')this.ground(p.x,1,p.base);}
  const base=p.base??0,wasAir=a.y>base+8,oldX=a.x,previousStride=a.stride;a.previousTime=p.actionTime;a.action=p.action;a.age+=dt;a.x+=(p.x-a.x)*(1-Math.exp(-dt*(p.action==='hit'?36:25)));a.y+=(p.y-a.y)*(1-Math.exp(-dt*30));if(wasAir&&p.y===base&&a.y<=base+8){this.ground(a.x,1.25,base);a.landing=1;}
  if(p.bounceAt!==undefined){a.y=p.y;a.x=p.x}
  a.landing=Math.max(0,a.landing-dt*4.8);
  a.pace+=((p.action==='walk'?Math.min(1,Math.abs(p.vx)/200):0)-a.pace)*(1-Math.exp(-dt*17));
  if(p.character===26&&p.action==='special3'){a.x=p.x;a.y=p.y;if(vanished(p))return;}
  if(p.action==='walk'&&p.y===base)a.stride+=(a.x-oldX)*p.facing;
  a.buff+=(Number(p.buff>0)-a.buff)*(1-Math.exp(-dt*7));a.facing=p.facing;
  const grow=(p.character===2&&p.buff>0)||p.character===3||p.character>=9||p.lookBuff?1+a.buff*(p.character>=23?.36:p.lookBuff==='fiveMinutes'?.34:p.lookBuff==='coffee'?.24:.20):1,buzzed=p.character===2&&p.buff>0,buzzWobble=buzzed&&!this.reduced&&['walk','idle','special2'].includes(p.action)?Math.sin(this.clock*9+slot)*.047*a.buff:0;
  c.save();c.translate(a.x,FLOOR-a.y);c.scale(p.facing*grow,grow);if(p.character===16)c.scale(.85,.85);
  if(p.character===30)c.scale(.68,.68);
  if(!this.reduced&&!p.dodge){
   const cycle=a.stride*Math.PI/(3*styles[p.character][1]);
   const weight=Math.sin(cycle)**2*a.pace;
   const land=Math.sin(Math.PI*a.landing)*a.landing;
   if(p.action==='walk'||p.action==='idle'){
    const breath=p.action==='idle'?Math.sin(this.clock*3.7+p.character)*.009:0;
    c.translate(2.6*a.pace*Math.sin(2*cycle),0);
    c.transform(1,0,-.021*a.pace*Math.sign(p.vx*p.facing),1+breath+.021*weight-.085*land,0,0);
   }
   if(p.action==='jump')c.translate(0,3*Math.sin(p.actionTime*9));
  }
  if(p.dodge&&!this.reduced)dodgeArt(c,p,time);
  const technique=currentTechnique(p);
  if(technique&&!this.reduced)wind(c,p,technique,styles[p.character][5],false);
  if(technique)c.save();
  const pose=technique?turnPose(c,p,technique,this.reduced):p;
  if(!this.reduced&&!technique)motion(c,p,a.stride,a.age,this.quality>.75);
  if(slot===this.watchSlot&&this.watch!==undefined&&load('/watch.webp').naturalWidth){
   watchPose(c,load('/watch.webp'),p,this.watch,a.stride,this.reduced);
   if(technique)c.restore();
   c.restore();return;
  }
  if(p.rising&&(p.action==='punch'||p.action==='airKick')){
   const timing=STRIKE_TIMING[p.action];
   const tilt=clamp(p.actionTime/timing.active,0,1)*clamp((timing.duration-p.actionTime)/(timing.duration-timing.activeEnd),0,1);
   c.translate(0,-165);c.rotate(-.27*tilt);c.translate(0,165);
  }
  if(buzzWobble)c.rotate(buzzWobble);
  const weight=kickWeight(p.action,pose.actionTime,this.reduced||!!technique);
  if(!technique&&!this.reduced&&p.action==='punch'){
   const t=p.actionTime,wind=Math.sin(Math.PI*clamp(t/.12,0,1)),drive=ease(clamp(t/.12,0,1))*(1-ease(clamp((t-.18)/.12,0,1)));
   // Keep the feet at the sprite anchor. Readable weight transfer rather
   // than flattening the whole character to sell a punch.
   c.translate(5*drive-4*wind,0);c.rotate(.029*drive-.025*wind);
  }
  c.translate(weight.x,weight.y);
  if(weight.lean)c.rotate(weight.lean);
  if(p.character===7&&p.action==='special2'){
   const pose=p.actionTime<.32?ease(p.actionTime/.32):clamp((1.05-p.actionTime)/.45,0,1);
   c.translate(25*pose,0);c.rotate(.17*pose);c.scale(1,.63+.37*(1-pose));
  }
  if(p.character===24&&p.action==='special2'&&!this.reduced&&p.actionTime>.16&&p.actionTime<.97){
   const angle=(p.actionTime-.16)*Math.PI*5;
   c.translate(14*Math.sin(angle),-12*Math.abs(Math.sin(angle)));
   c.rotate(.08*Math.sin(angle));
   if(Math.cos(angle)<0)c.scale(-1,1);
  }
  if(p.character===21&&p.action!=='ko')c.translate(0,-(36+7*Math.sin(this.clock*4))*a.buff);
  const dip=p.action==='kneel'?1:0;
  a.dip=this.reduced?dip:a.dip+(dip-a.dip)*(1-Math.exp(-dt*20));
  if(a.dip>.005){c.scale(1,1-a.dip*.24);if(p.action==='kneel')c.rotate(-.06*a.dip);}
  if(p.action==='kneel'&&p.holdUntil>0)c.rotate(.39*ease(a.age/.22));
  if(p.action==='knockdown'){const fall=ease(a.age/.22);c.translate(-fall*52,a.y*fall/grow-85);c.rotate(-fall*1.51);c.translate(0,85);}
  if(p.action==='ko'){
   const t=Math.min(1,a.age/.44)**2,bounce=Math.sin(Math.PI*clamp((a.age-.44)/.21,0,1));
   if(a.age>=.44&&a.age-dt<.44){this.ground(a.x-65*p.facing);this.shake=13;this.onSlam?.(a.x);}
   c.translate(-55*t,a.y*t/grow-19*bounce);
   const landed=load('/animation/landings.webp');
   if(t===1&&p.character>=17&&p.character<=25){
    const center=clamp(a.x-p.facing*110,185-(this.teamStage?0:DUEL_EXTENSION),this.cameraX*2-185+(this.teamStage?0:DUEL_EXTENSION));
    c.translate((center-a.x)*p.facing/grow+55,0);
    this.sprite(p.character,names[p.character],7,328);c.restore();return;
   }
   if(t===1&&p.character<17&&landed.naturalWidth){
    const row=Math.floor(p.character/3),col=p.character%3;
    const floor=[230,437,635,839,1031,1242][row];
    const left=[6,422,840][col];
    const center=clamp(a.x-p.facing*110,185-(this.teamStage?0:DUEL_EXTENSION),this.cameraX*2-185+(this.teamStage?0:DUEL_EXTENSION));
    c.translate((center-a.x)*p.facing/grow+55,0);
    c.drawImage(landed,left,floor-175,412,175,-204,-150,408,173);
    c.restore();return;
   }
   c.translate(0,-85);c.rotate(-Math.PI*.5*t);c.translate(0,85);
  }
  else if(p.action==='hit'){c.translate(-Math.sin(Math.min(1,p.actionTime/.26)*Math.PI)*11,0);c.rotate(-.045*Math.sin(p.actionTime*12));}
  if(a.buff>.02&&this.quality>.85){c.shadowColor='#ffbf73';c.shadowBlur=10*a.buff;}
  if(p.action==='special'||p.action==='special2'){const wind=Math.sin(clamp(p.actionTime/.65,0,1)*Math.PI);c.rotate(-wind*.025);}
  if(p.action==='special3'){
   const timing=THIRD[p.character],t=clamp(p.actionTime/timing.active,0,1);
   if(p.character===7){
    const recovery=clamp((p.actionTime-timing.active)/(timing.duration-timing.active),0,1);
    const brace=ease(t*2.4)*(1-ease(recovery)),pop=p.actionTime>=timing.active?Math.max(0,1-recovery*5):0;
    c.translate(-11*brace-(this.reduced?0:14*pop),0);c.rotate(-.038*brace);
    if(!this.reduced)c.scale(1+.033*brace,1-.085*brace);
   }else c.rotate(-.055*Math.sin(t*Math.PI));
  }
  if(p.character===12&&p.buff>0)glow(c,true,this.clock);
  if(p.character===13&&p.action==='special')glow(c,false,p.actionTime);
  if(this.styleId>=11&&this.styleId<=15&&p.hp>0){
   const [,dark,light]=outfits[this.styleId-1];
   const lift=this.reduced?0:Math.sin(time*4+slot)*.1+clamp(p.vy/1500,-.3,.3);
   for(const side of [-1,1]){
    c.save();c.translate(-15,-174);c.scale(side,1);c.rotate(-lift);
    const grad=c.createLinearGradient(10,24,110,-75);
    grad.addColorStop(0,dark);grad.addColorStop(.75,light);grad.addColorStop(1,'#fff9ec');
    c.strokeStyle='#19112a';c.lineWidth=2.5;
    for(let i=0;i<6;i++){
     c.fillStyle=grad;c.beginPath();c.moveTo(6,20);
     c.quadraticCurveTo(64,-10,124-i*9,-98+i*25);
     c.quadraticCurveTo(98-i*8,2+i*11,8,42);c.closePath();c.fill();c.stroke();
    }
    c.restore();
   }
  }
  if(p.character===12&&p.action==='special2'&&p.actionTime>.18){
   const u=Math.sin(p.actionTime*24);
   c.translate(8*u-10,-9+4*u);c.rotate(.16);
  }
  const frame=this.frameFor(pose,a.age,a.stride);
  if(p.action!=='ko'&&(p.danceUntil||p.character===15&&p.action==='special')){
   const beat=this.clock*Math.PI*4;
   c.translate(25*Math.sin(beat)*p.facing,-33*Math.abs(Math.sin(beat)));
   c.rotate(.17*Math.cos(beat)*p.facing);
   if(p.danceUntil&&Math.sin(beat)>.45)Object.assign(frame,this.frameFor({...p,action:'jump'},a.age,a.stride));
  }
  if(p.character===15&&p.action==='special3')c.translate(0,-60*Math.sin(Math.PI*Math.min(1,p.actionTime/1.55)));


  const mouse=p.character===8&&p.action==='special'&&p.actionTime>=MAUSIG.takeoff&&p.actionTime<MAUSIG.revert;
  if(mouse){
   const u=clamp((p.actionTime-MAUSIG.takeoff)/(MAUSIG.land-MAUSIG.takeoff),0,1);
   drawMilaMouse(c,u<1?1-u*2:0,p.actionTime,this.reduced);
  }else if(p.character===8&&p.action==='jump'&&load('/animation/mila-tuck.webp').naturalWidth){
   c.drawImage(load('/animation/mila-tuck.webp'),-133,-278,266,277);
   if(this.hats[slot])this.earbud(8,-238,230);
  }else if(p.lookBuff==='sigma'&&p.action!=='jump'){
   const first=atlas.dennis.frames[0],img=load(SIGMA_SPRITE);
   if(img.complete&&img.naturalWidth){
    const scale=342/atlas.dennis.heightRef,grounded=p.action==='walk',kick=p.action==='kick'||p.action==='airKick'||p.action==='spinKick';
    const bounce=this.reduced?0:grounded?-Math.abs(Math.sin(a.stride/12))*9:Math.sin(a.age*8)*2;
    const strike=kick||p.action==='punch'?Math.sin(clamp(p.actionTime/(kick?.54:.30),0,1)*Math.PI):0;
    c.translate(strike*(kick?7:13),bounce);c.rotate(strike*(kick?.055:.065));
    c.drawImage(img,-first.anchor*scale,-first.baseline*scale,first.w*scale,first.h*scale);if(this.hats[slot])this.earbud(0,-first.baseline*scale,first.h*scale);
   }else this.fighterSprite(slot,p.character,frame.sheet,frame.index);
  }else if(p.action==='walk'&&!this.reduced&&p.character>=9&&p.character<29){
   footwork(c,p.character,a.stride*Math.PI/(styles[p.character][1]*3),a.pace,
    ()=>this.fighterSprite(slot,p.character,frame.sheet,frame.index));
  }else this.fighterSprite(slot,p.character,frame.sheet,frame.index);
  if(p.character===3&&p.action==='special3')this.royalCrown(p.actionTime);
  if(p.character===4&&p.action==='special2'&&p.actionTime>=.19&&p.actionTime<.42){
   const t=p.actionTime,extension=clamp((t-.19)/.11,0,1);
   c.save();c.translate(110+43*extension,-222+8*extension);
   c.lineCap='round';c.globalAlpha=clamp((.42-t)*13,0,1);
   for(let j=0;j<3;j++){
    const y=(j-1)*6;c.beginPath();c.moveTo(-2,y);c.quadraticCurveTo(8,y-4,17,y+2);
    c.strokeStyle='#7e2a56';c.lineWidth=4;c.stroke();
    c.strokeStyle='#ffb7d9';c.lineWidth=2;c.stroke();
   }
   c.restore();
  }
  if(!mouse)gear(c,pose,frame.index);
  if(!mouse&&!p.input.sword&&this.hands[slot]&&!(p.character===4&&p.action==='special2'))drawHeldBottle(c,pose,this.reduced,frame.index);
  if(p.character<9&&p.action==='special3'&&p.actionTime<THIRD[p.character].active){const third=THIRD[p.character];windup(c,third.kind,p.actionTime/third.active,this.reduced);}
  if(technique){
   c.restore();
   if(!this.reduced)wind(c,p,technique,styles[p.character][5],true);
  }
  c.restore();
  if(!technique&&!this.reduced&&(p.action==='airKick'||p.action==='spinKick')){
   const air=p.action==='airKick',t=STRIKE_TIMING[p.action],progress=clamp(p.actionTime/t.duration,0,1);
   c.save();c.translate(a.x+p.facing*(air?63:76),FLOOR-a.y-(air?126:58));c.scale(p.facing,1);
   const sweep=(progress*.97-.18)*2*Math.PI,opacity=Math.min(1,progress*7,(1-progress)*5);
   for(let i=0;i<3;i++){c.globalAlpha=opacity*(.52-i*.105);c.strokeStyle=i===1?styles[p.character][5]:air?['#cafeff','#72dff0','#87a4ff'][i]:['#fff1c0','#ffc679','#f9815c'][i];c.lineWidth=5-i;c.beginPath();c.ellipse(0,i*8,air?100+i*9:114+i*10,air?68+i*4:20+i*4,air?-.18:-.06,sweep-i*.12,sweep+1.68-i*.1);c.stroke();}
   c.restore();
  }
  if(!technique&&!p.rising&&!this.reduced&&this.quality>.75&&(p.action==='punch'||p.action==='kick')){
   const punch=p.action==='punch',timing=STRIKE_TIMING[p.action],phase=(p.actionTime-timing.active*.62)/(timing.activeEnd+.06-timing.active*.62);
   if(phase>0&&phase<1){
    const y=FLOOR-a.y-(punch?194:149),x=a.x,reach=73+59*ease(phase);
    c.save();c.translate(x,y);c.scale(p.facing,1);c.globalAlpha=Math.sin(phase*Math.PI)*.52;
    c.lineCap='round';c.lineWidth=3;c.strokeStyle=punch?'#fff0c9':'#ffd09d';c.beginPath();
    c.moveTo(reach-58,punch?9:35);c.quadraticCurveTo(reach-12,punch?-3:23,reach,punch?-4:-12);c.stroke();
    c.globalAlpha*=.55;c.lineWidth=1.5;c.beginPath();c.moveTo(reach-78,punch?17:45);c.quadraticCurveTo(reach-35,punch?8:40,reach-4,punch?6:11);c.stroke();c.restore();
   }
  }
  if(p.action==='walk'&&Math.floor(a.stride/(3*styles[p.character][1]))!==Math.floor(previousStride/(3*styles[p.character][1])))this.ground(a.x-(a.x-oldX>0?25:-25),.65,base);
  if((p.poison>0||p.haze>0||p.stun>0)&&!this.reduced){
   c.save();c.fillStyle=p.poison>0?'#abdf69':p.haze>0?'#ffabd3':'#bbdcff';
   for(let j=0;j<7;j++){
    const u=(this.clock*1.7+j/7)%1;
    c.globalAlpha=Math.sin(u*Math.PI)*.82;
    c.beginPath();c.ellipse(a.x+Math.sin(j*39+u)*80,FLOOR-a.y-(180+u*155)*(p.character===30?.68:1),2,5,j+u*3,0,Math.PI*2);c.fill();
   }
   c.restore();
  }
  if(p.hacked>0){c.save();c.translate(a.x,FLOOR-160-a.y);c.strokeStyle='#92e5c688';c.lineWidth=1.5;for(let j=0;j<4;j++){const y=-130+j*64+Math.sin(this.clock*4+j)*5;c.beginPath();c.moveTo(-110,y);c.lineTo(-65,y);c.lineTo(-45,y-12);c.lineTo(78,y-12);c.stroke();}c.restore();}
 }
 royalCrown(time:number){
  const c=this.ctx,u=clamp(time/.43,0,1),lift=u*u*(3-2*u);
  const x=89*(1-lift)-10,y=-223-111*lift-(this.reduced?0:Math.sin(u*Math.PI)*28);
  c.save();
  c.translate(x,y);
  c.rotate((1-lift)*.45);
  c.globalAlpha=clamp(time*15,0,1)*clamp((.92-time)*8,0,1);
  c.imageSmoothingEnabled=true;
  art(c,32,0,-13,95,78);
  c.restore();
 }
 phone(x:number,y:number,rotation:number){const c=this.ctx;c.save();c.translate(x,y);c.rotate(rotation);c.fillStyle='#171d2a';c.strokeStyle='#d5dadf';c.lineWidth=1.2;c.beginPath();c.roundRect(-12,-25,24,49,4);c.fill();c.stroke();const g=c.createLinearGradient(0,-20,0,20);g.addColorStop(0,'#82a4c8');g.addColorStop(1,'#22203a');c.fillStyle=g;c.fillRect(-9,-19,18,35);c.fillStyle='#dde9ed';c.beginPath();c.arc(0,20,1.5,0,Math.PI*2);c.fill();c.restore();}
 bottle(x:number,y:number,drink:boolean,rotation=0){const c=this.ctx;c.save();c.translate(x,y);c.rotate(rotation);c.fillStyle=drink?'#63714d':'#d8c0d0aa';c.strokeStyle=drink?'#aab888':'#f3dbeaaa';c.lineWidth=1.3;c.beginPath();c.roundRect(-11,-15,22,37,4);c.fill();c.stroke();c.fillStyle=drink?'#bab889':'#d8b484';c.fillRect(-5,-28,10,14);c.fillStyle=drink?'#d8d1ad':'#fff0dc88';c.fillRect(-8,0,16,12);c.restore();}
 crew(kind:string,sx:number,tx:number,direction:number,age:number){
  const c=this.ctx;
  // A negative entry is Florian, using his normal character's animated gait.
  const ids=kind==='influencer'?[2,3,4]:kind==='michael'?[0]:[0,-1,1];
  ids.forEach((id,j)=>{
   const offset=j*.055,elapsed=age-offset;if(elapsed<=0||elapsed>=.67)return;
   const entry=clamp(elapsed/.3,0,1),exit=clamp((elapsed-.3)/.37,0,1);
   const start=sx-direction*(135+j*75),contact=tx-direction*(54+j*36),clear=tx+direction*(245-j*36);
   const x=elapsed<=.3?start+(contact-start)*ease(entry):contact+(clear-contact)*ease(exit),phase=elapsed*39+j*1.7;
   c.save();c.globalAlpha=Math.min(1,elapsed*15,(.67-elapsed)*8);
   c.translate(x,FLOOR-(this.reduced?0:Math.abs(Math.sin(phase))*9));c.scale(direction*.84,.84);
   if(kind==='influencer')art(c,4*j+Math.floor(phase*.47)%4,0,-143,286);
   else if(id===-1)this.sprite(2,'florian',6+Math.floor(phase)%6,335);
   else if(atlas.cameos){if(!this.reduced)c.rotate(Math.sin(phase)*.034);this.sprite(0,'cameos',id,335*cameoHeight[id]);}
   c.restore();
  });
 }
 skill(e:SkillEffect,w:World){
  const c=this.ctx,progress=clamp(1-e.t/e.duration,0,1),owner=w.players[e.owner],target=w.players[e.target],direction=e.targetX>=e.sourceX?1:-1,fade=Math.sin(progress*Math.PI),sx=this.actors[e.owner]?.x??e.sourceX,tx=this.actors[e.target]?.x??e.targetX;
  if(['starThrow','diary','glassRain','aylaSong','digga','callLaura','rap','mama','shout','chain','knife'].includes(e.kind))return;
  if(owner.character===26&&['waterBottles','train','sixer'].includes(e.kind)){
   if(e.hit&&e.kind!=='train')jasonImpact(c,e.targetX,FLOOR-w.players[e.target].y-(e.kind==='sixer'?275:176),progress);
   return;
  }
  if(['banknote','shoppingBag','shame'].includes(e.kind))return;
  if(extras(c,e,w,(id,index,h)=>this.sprite(id,'crew'+id,index,h)))return;
  if(owner.character===21)return saviorArt(c,e,w,sx,tx,(index,size)=>this.sprite(21,'crew21',index,size));
  if(owner.character===20)return trumpArt(c,e,w,sx,tx,(index,size)=>this.sprite(20,'crew20',index,size));
  if(owner.character===19)return wolfArt(c,e,w,sx,tx);
  if(owner.character>=17)return dragonArt(c,e,w,sx,tx);
  if(owner.character>=15)return tandemArt(c,e,w,sx,tx);
  if(e.kind==='chick'){
   const t=5-e.t,u=t%1,side=tx>=sx?1:-1;
   c.save();c.translate(sx+(tx-side*90-sx)*ease(Math.min(t/.58,1)),FLOOR-(u>.33&&u<.72?Math.sin((u-.33)*8)*39:0));
   c.scale(side,1);c.globalAlpha=Math.min(1,e.t*5);
   this.sprite(14,'crew14',u<.33||u>.94?12:u<.68?13:14+Math.floor(t)%2,192);c.restore();return;
  }
  if(e.kind==='sing'||e.kind==='grin'){
   c.save();c.translate(sx,FLOOR-owner.y-277);c.scale(direction,1);
   c.globalAlpha=fade;c.shadowColor='#bc64ff';c.shadowBlur=14;
   if(e.kind==='sing'){
    c.strokeStyle='#e7c7ff';c.lineWidth=4;c.font='bold 44px serif';
    for(let i=0;i<6;i++){
     const u=(progress+i/6)%1,x=60+u*Math.abs(e.targetX-sx);
     c.beginPath();c.arc(x,30,30+u*100,-.8,.8);c.stroke();
     c.fillStyle=i%2?'#ffd880':'#fff';c.fillText(i%2?'♫':'♪',x,20+Math.sin(u*10)*62);
    }
   }else{
    c.translate(25,2);c.fillStyle='#fffdcd';c.shadowColor='#fff';
    for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.beginPath();c.moveTo(-6,0);c.lineTo(0,(i%2?70:156)*fade);c.lineTo(6,0);c.fill();}
   }
   c.restore();return;
  }
  if(e.kind==='spew'||e.kind==='finger'){
   const dir=e.targetX>=e.sourceX?1:-1;
   return thorsten(c,e.kind==='finger',e.duration-e.t,e.sourceX,FLOOR-owner.y,dir,Math.abs(e.targetX-e.sourceX),e.hit?owner.y-target.y:0);
  }
  if(e.kind==='bettina'||e.kind==='kids')return rush(c,load('/animation/rush.webp'),e.kind,progress,e.sourceX,FLOOR,e.targetX,direction);
  if(e.kind==='inject'&&e.locked){
   c.save();c.globalAlpha=1-progress;c.fillStyle='#beff48';
   for(let j=0;j<12;j++){c.beginPath();c.arc(tx+Math.sin(j*3.1+progress*4)*63,FLOOR-184-progress*130+j*6,3+j%4,0,Math.PI*2);c.fill();}
   c.restore();return;
  }
  if(e.kind==='sniff'&&e.locked){
   c.save();c.translate(sx+direction*35,FLOOR-192);c.scale(direction,1);c.lineWidth=3;c.strokeStyle='#f7ffbe';
   for(let i=0;i<3;i++){const u=(progress*3+i/3)%1;c.globalAlpha=Math.sin(u*Math.PI);c.beginPath();c.moveTo(112-u*45,i*11);c.quadraticCurveTo(102-u*45,i*12-12,96-u*45,i*11-6);c.stroke();}
   c.restore();return;
  }
  if(owner.character>=9)return crewEffect(c,e.kind,progress,e.kind==='eat'||e.kind==='drink'?sx:e.sourceX,FLOOR-owner.y,e.targetX,direction,!!e.locked);
  if(e.kind==='perfume'){
   perfume(c,sx+direction*98,FLOOR-owner.y-195,direction,Math.min(290,Math.max(80,Math.abs(e.targetX-e.sourceX)-70)),progress,this.reduced);
   return;
  }
  if(!this.reduced)choreography(c,e.kind,progress,sx,FLOOR-owner.y,e.hit===false?e.targetX:tx,FLOOR-(e.hit===false?owner.y:target.y),direction,this.quality>.75,()=>this.sprite(target.character,names[target.character],0,113));
  const third=THIRD.find(t=>t.kind===e.kind);
  if(e.kind==='bitchLook'){milaGaze(c,e.sourceX,FLOOR-292-owner.y,e.hit?tx:e.targetX,FLOOR-224-(e.hit?target.y:owner.y),progress,e.locked===true,direction,this.reduced);return;}
  if(e.kind==='fiveMinutes'){milaAura(c,sx,FLOOR-owner.y,progress,this.reduced);return;}
  if(e.kind==='mausig'){milaAura(c,e.sourceX,FLOOR,progress*.9,this.reduced);return;}
  if(third){aftermath(c,third.kind,progress,sx,e.hit?tx:e.targetX,FLOOR-owner.y,direction,e.hit===true,e.locked===true,this.reduced,e.kind==='sniper'&&w.effects.some(f=>f.id===e.cue&&f.block),e.kind==='sniper'&&e.hit?target.y-owner.y:0);return;}
  if(e.kind==='spy'){
   const sy=FLOOR-235-owner.y,ty=FLOOR-175-target.y;
   const locked=e.locked===true&&target.holdUntil>w.time;
   const glow=locked?Math.min(1,e.t*7):fade*.32;
   c.save();c.lineWidth=2;c.strokeStyle='#6cfecc';c.fillStyle='#b9ffdf';
   c.globalAlpha=glow*.42;c.setLineDash([6,9]);c.lineDashOffset=-e.t*37;
   c.beginPath();c.moveTo(sx+direction*32,sy);c.lineTo(tx,ty);c.stroke();c.setLineDash([]);
   if(locked){
    c.globalAlpha=glow;
    const rx=124,ry=144,len=36;c.translate(tx,ty);
    for(const [x,y] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
     c.beginPath();c.moveTo(x*(rx-len),y*ry);c.lineTo(x*rx,y*ry);c.lineTo(x*rx,y*(ry-len));c.stroke();
    }
    const scan=this.reduced?0:((progress*3)%1)*2*ry-ry;
    c.globalAlpha=glow*.17;c.fillRect(-rx,scan,2*rx,3);
    c.globalAlpha=glow;c.font='700 18px Tekme, sans-serif';c.textAlign='center';
    c.fillText(Math.max(0,target.holdUntil-w.time).toFixed(1)+' S',0,-ry-10);
   }
   c.restore();return;
  }
  if(e.kind==='footlick'){
   const bootX=tx-direction*42,bootY=FLOOR-21-target.y;
   if(e.locked){
    const fromX=sx+direction*95,fromY=FLOOR-92-owner.y;
    const pulse=.5+.5*Math.sin(progress*Math.PI*4),alpha=Math.min(1,e.t*8);
    c.save();c.globalAlpha=alpha*.85;c.strokeStyle='#ff8278';c.lineCap='round';c.lineWidth=7;
    c.beginPath();c.moveTo(fromX,fromY);c.quadraticCurveTo(fromX+direction*55,bootY-20,bootX,bootY);c.stroke();
    c.strokeStyle='#ffc49f';c.lineWidth=2;c.beginPath();c.ellipse(bootX,bootY,17+pulse*10,8+pulse*3,0,0,Math.PI*2);c.stroke();c.restore();

   }
   return;
  }
  if(['influencer','michael','lovers'].includes(e.kind)){
   if(e.kind==='influencer'){if(progress<.15){c.save();c.strokeStyle=`rgba(242,231,211,${1-progress/.15})`;c.lineWidth=1.5;c.strokeRect(tx-62,FLOOR-295,124,165);c.restore();}}
   this.crew(e.kind,sx,e.targetX,direction,.3+e.duration-e.t);
  }else if(e.kind==='breath'){
   const row=3,travel=ease(progress),x=sx+(tx-sx)*travel;
   this.vfx(row,progress,x,FLOOR-175,420,Math.min(1,fade*1.5),direction<0?Math.PI:0);
   
  }else if(e.kind==='hack'){

   c.save();c.strokeStyle=`rgba(160,239,211,${fade*.55})`;c.lineWidth=1.4;c.setLineDash([6,10]);c.lineDashOffset=-this.clock*50;c.beginPath();c.moveTo(sx+direction*80,FLOOR-200);c.bezierCurveTo(sx,FLOOR-370,tx,FLOOR-330,tx,FLOOR-190);c.stroke();c.restore();
  }else if(e.kind==='maniac'){
   c.save();c.globalAlpha=fade;c.translate(sx,FLOOR-215);c.strokeStyle='#f8c5a9';c.lineWidth=2;for(let j=0;j<3;j++){c.beginPath();c.arc(0,0,95+j*28,Math.PI*1.12,Math.PI*1.88);c.stroke();}c.restore();
  }else if(e.kind==='coaching'){
   c.save();c.globalAlpha=fade*.6;c.strokeStyle='#d6f1ff';c.lineWidth=2;for(let j=0;j<5;j++){const a=j*Math.PI*.4+progress;c.beginPath();c.moveTo(tx+Math.cos(a)*110,FLOOR-170+Math.sin(a)*160);c.lineTo(tx+Math.cos(a+.2)*70,FLOOR-170+Math.sin(a+.2)*110);c.stroke();}c.restore();
  }else if(e.kind==='rage'||e.kind==='flex'){
   this.vfx(0,progress,sx,FLOOR-135,390,.55,-Math.PI*.5);
  }else if(e.kind==='pills'){
   const x=sx+(tx-sx)*ease(progress),y=FLOOR-205-Math.sin(progress*Math.PI)*45;c.save();c.translate(x,y);c.rotate(progress*4);c.fillStyle='#f5e1cd';c.beginPath();c.roundRect(-15,-6,30,12,6);c.fill();c.beginPath();c.rect(0,-6,15,12);c.clip();c.fillStyle='#cf6c68';c.fillRect(0,-7,15,14);c.restore();
  }else if(e.kind==='fakeNails'){
   const x=e.hit?tx-direction*20:e.targetX,y=FLOOR-152-(e.hit?target.y:owner.y);
   for(let j=0;j<2;j++){
    const u=clamp((progress-j*.24)*1.64,0,1);
    if(u<=0||u>=1)continue;
    const glow=Math.sin(u*Math.PI)*(e.hit?1:.66);
    c.save();c.translate(x,y+j*23);c.scale(direction,1);c.rotate(j?-.15:.12);
    if(!this.reduced){c.shadowColor='#ff60bf';c.shadowBlur=12;}
    c.lineCap='round';
    for(let k=0;k<3;k++){
     const d=(k-1)*11;
     c.beginPath();c.moveTo(-66,-41+d);
     c.quadraticCurveTo(-3,-48+d,53,28+d);
     c.globalAlpha=glow*.84;c.strokeStyle='#ed549f';c.lineWidth=7-u*3;c.stroke();
     c.globalAlpha=glow*.83;c.strokeStyle='#fff0fb';c.lineWidth=2;c.stroke();
    }
    c.restore();
   }
  }else if(e.kind==='slash'||e.kind==='scalpel'){
   const x=e.hit===false?e.targetX:tx;
   c.save();c.translate(x,FLOOR-target.y-170);c.scale(direction,1);
   for(let j=0;j<3;j++){
    const u=clamp(progress*1.8-j*.16,0,1);
    if(u<=0||u>=1)continue;
    c.globalAlpha=Math.sin(Math.PI*u)*(e.hit===false?.45:.92);
    c.fillStyle=j===1?'#fff5cd':'#ceebff';
    const offset=(j-1)*32;
    c.beginPath();c.moveTo(offset-100,90);c.quadraticCurveTo(offset,65,offset+120,-113);
    c.quadraticCurveTo(offset,48,offset-100,90);c.fill();
   }
   c.restore();

  }
 }
 draw(world:World,dt:number){
  this.clock+=dt;const c=this.ctx,fx=this.fx;fx.mood=this.mood;fx.low=this.quality<.85;fx.update(world,dt);this.freeze=Math.max(0,this.freeze-dt);const drawDt=this.freeze>0?0:dt;
  // A fixed horizontal stage keeps a stationary fighter stationary on screen
  // when the opponent moves. Only confirmed impacts briefly shake the camera.
  const team=this.teamStage;
  this.cameraX=world.road?scrollX(world,this.localSlot)+TEAM_WIDTH/2:team?TEAM_WIDTH/2:640;this.zoom=WIDTH/(WIDTH+2*DUEL_EXTENSION);
  this.renderStage();
  c.setTransform(this.dpr,0,0,this.dpr,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.imageSmoothingEnabled=true;
  // Story overlays draw in unscaled screen space, so only duels use the camera punch.
  const zoom=world.partySize?1:fx.zoom();
  c.save();
  if(zoom>1.0005){const fx0=clamp(fx.focus/WIDTH,.12,.88)*this.w,fy=clamp(fx.focusY/720,.25,.8)*this.h;c.translate(fx0,fy);c.scale(zoom,zoom);c.translate(-fx0,-fy);}
  c.drawImage(this.stage,0,0,this.w,this.h);
  const road=world.road,offset=road?scrollX(world,this.localSlot):0;
  if(road){
   const image=load(routes[road.site??0]!.asset);
   if(image.naturalWidth){
    const sw=this.w*strip/2600;
    const stops=blocks[road.site];
    if(!stops)for(let i=0;i<4;i++){
     const x=(i*strip-offset)*this.w/2600;
     if(x<this.w&&x+sw>0)c.drawImage(image,0,256*i+(road.site===7?5:2),1536,250,x,0,sw+1,this.h*.86);
    }
    stops?.forEach(({start,src,row},i)=>{
     const end=stops[i+1]?.start??routeFinish(road.site)+1800;
     if(end<offset||start>offset+2600)return;
     const stop=load(src),x=(start-offset)*this.w/2600,width=(end-start)*this.w/2600+1;
     if(!stop.naturalWidth)return;
     if(row<0)c.drawImage(stop,x,0,width,this.h);
     else c.drawImage(stop,0,row*256+2,src==='/hallenweg.webp'?980:1536,250,x,0,width,this.h*.86);
    });
    const front=fronts[road.site??0];
    if(front&&offset+2600>front.start&&offset<front.end){
     const layer=streetLayer();
     if(layer)c.drawImage(layer,0,front.top,1536,front.height,
      (front.start-offset)*this.w/2600,0,(front.end-front.start)*this.w/2600,this.h*.86);
    }
    streetscape(c,this.w,this.h,offset,road.site??0);
    if(stops){
     c.save();c.scale(this.w/2600,this.h/720);
     for(const stop of stops){
      const x=stop.start+510-offset;
      if(x< -500||x>2650)continue;
      const label=routes[road.site]!.name(stop.start+650);
      c.fillStyle='#484a54';c.fillRect(x+12,255,13,323);
      c.font='bold 30px sans-serif';const width=c.measureText(label).width+86;
      c.fillStyle='#ece8da';c.fillRect(x,230,width,56);
      c.fillStyle='#163a62';c.fillRect(x+4,234,width-8,48);
      c.fillStyle='#fff';c.textAlign='left';c.fillText(label+' →',x+16,267);
     }
     c.restore();
    }
    const shade=c.createLinearGradient(0,0,0,this.h);
    this.sky?.forEach((color,i)=>shade.addColorStop(i/2,color));
    c.fillStyle=shade;c.fillRect(0,0,this.w,this.h);
   }
   const last=world.players.length-1;
   if(this.roadIndex!==road.index){this.actors.length=Math.min(last,this.actors.length);this.roadIndex=road.index}
  }
  if(this.stageHasImage&&this.bg.src.endsWith(ARENAS.bathroom.asset)){
   const spy=load('/animation/harald-card-optic.webp');
   if(spy.naturalWidth){
    const scale=Math.max(this.w/this.bg.width,this.h/this.bg.height)*1.045,bw=team?this.w:this.bg.width*scale,bh=team?this.h:this.bg.height*scale;
    const peek=this.reduced?1:clamp(1.7*Math.sin(this.clock*.87),0,1);
    c.save();c.translate((this.w-bw)/2,(this.h-bh)*.48);c.scale(bw/600,bh/338);
    c.beginPath();c.rect(339,109,16,21);c.rect(339,133,16,20);c.clip();
    c.globalAlpha=.87;c.translate(359,143-31*peek);c.scale(-1,1);c.drawImage(spy,0,0,24,45);
    c.fillStyle='#3883b744';c.fillRect(0,0,24,45);c.restore();
   }
  }
  if(!road&&!this.reduced)behind(c,this.w,this.h,this.clock,this.mood);
  fx.backdrop(c,this.w,this.h);
  const unit=team?this.h/TEAM_HEIGHT:this.zoom*Math.min(this.h/720*1.04,this.w/(WIDTH+60)),shake=this.reduced?0:this.shake;this.shake*=Math.exp(-dt*23);
  c.save();c.translate(this.w/2-(team?this.w*TEAM_WIDTH/5200:this.cameraX*unit)+Math.sin(this.clock*95)*shake*unit,this.h*(team?BASELINE:.805)-FLOOR*unit+Math.cos(this.clock*112)*shake*.25*unit);c.scale(team?this.w/2600:unit,unit);c.imageSmoothingEnabled=false;
  if(road){
   c.translate(-offset,0);
   routeProps(road.site).forEach((prop,i)=>{
    const x=prop.x+prop.width/2;
    if(road.collected&(1<<i)||x<offset-100||x>offset+2700)return;
    const y=FLOOR-prop.height-132+Math.sin(this.clock*4+i)*12;
    c.save();c.translate(x,y);c.rotate(Math.PI/4);c.shadowBlur=15;c.shadowColor='#ffd15c';
    c.fillStyle='#ffae32';c.fillRect(-24,-24,48,48);c.fillStyle='#fff7bd';c.fillRect(-15,-15,30,30);c.restore();
   });
  }
  if(team&&world.arena){
   if(this.trainStop){
    const train=load('/animation/train.webp');
    if(train.naturalWidth)c.drawImage(train,80,FLOOR-900,2380,705);
   }
   const deck=decks[world.arena];
   const props=road?routeProps(road.site).filter(p=>p.x+p.width>=offset-60&&p.x<=offset+2700):world.partySize?scenery[world.arena]:undefined;
   if(props){
    const loads=world.players.filter(p=>p.bounceAt!==undefined);
    drawProps(c,load('/world-props.webp'),props,FLOOR,loads);
   }else if(deck.name.startsWith('Steg')){
    const y=FLOOR-deck.height;
    c.save();c.translate(deck.left,y);
    const width=deck.right-deck.left;
    c.fillStyle='#142031';c.fillRect(0,0,width,26);
    c.fillStyle='#82939d';c.fillRect(0,4,width,6);
    c.fillStyle='#ffcb74';c.fillRect(0,-3,width,6);
    for(let i=10;i<width-42;i+=75){
     c.fillStyle='#364659';c.fillRect(i,10,42,12);
     c.fillStyle='#ffbd60';c.fillRect(i,13,16,5);
    }
    for(const x of [18,width-36]){
     c.fillStyle='#202b38';c.fillRect(x,26,18,deck.height-26);
     c.fillStyle='#8593a0';c.fillRect(x+2,26,4,deck.height-26);
    }
    c.restore();
   }
  }
  fx.under(c,world,this.actors);
  for(let i=0;i<world.players.length;i++){const p=world.players[i],x=this.actors[i]?.x??p.x;if(vanished(p))continue;let lift=this.actors[i]?.y??p.y;
   c.save();c.translate(0,-(p.base??0));lift-=p.base??0;
   const facing=p.facing, grounded=Math.max(0,1-lift/85);
   c.globalAlpha=Math.max(.29,.64-lift/510);const span=196+lift*.25;
   c.drawImage(this.shadowStamp,x+facing*12-span/2,FLOOR-8,span,25+lift*.047);
   if(grounded>.02&&this.quality>.79){
    const kick=kickWeight(p.action,p.actionTime,this.reduced);
    c.globalAlpha=.6*grounded;
    c.drawImage(this.shadowStamp,x-66-facing*19,FLOOR-6,106,13);
    c.globalAlpha=.35*grounded;
    c.drawImage(this.shadowStamp,x-35+facing*(39+kick.x*.65),FLOOR-5,83,12);
   }
   c.restore();
  }
  c.globalAlpha=1;
  world.players.forEach((p,i)=>{
   const cosmetic=this.looks[i],tint=this.colors[i]??cosmetic?.color;
   this.night=tint===4;
   if(tint&&tint!==4){c.save();c.filter=['none','hue-rotate(190deg)','hue-rotate(285deg) saturate(1.6)','sepia(.8) saturate(1.7)'][tint]}
   this.styleId=p.build?.style??cosmetic?.style??0;this.look=p.build?.street??cosmetic?.street??0;this.outfit=p.build?.gear??cosmetic?.gear;
   if(p.more){c.save();c.translate(p.x,FLOOR-p.y);c.scale(1.3,1.3);c.translate(-p.x,p.y-FLOOR)}
   const age=world.time-(p.signature?.start??0),key=p.signature?.key;
   const hidden=(p.vanUntil??0)>world.time||key===60&&age>.32&&age<1.32||key===24&&age>.09&&age<.98||key===25&&age>.25&&age<.88;
   this.hitFlash=this.reduced?0:fx.flash[i]??0;
   if(!hidden)this.actor(p,i,drawDt,world.time);
   this.hitFlash=0;
   if(p.more)c.restore();
   this.outfit=undefined;this.look=0;this.styleId=0;
   if(tint&&tint!==4)c.restore();
   this.night=false;
  });
  world.players.forEach((p,i)=>{
   if(p.character>=29){
    characterArt(c,p,world.players[enemy(world,i)],world.time,n=>this.sprite(4,'laura',n,342));
    return;
   }
   if(p.character>=27){rapArt(c,p,world.players[enemy(world,i)],world.time,n=>this.sprite(28,'crew28',n,355));return;}
   if(p.character===26){
    jasonArt(c,p,world.players[enemy(world,i)],load('/animation/train.webp'));
    return;
   }
   if(p.character===25){
    shopperArt(c,p,world.players[enemy(world,i)],h=>this.sprite(25,'crew25',15,h));
    return;
   }
   if(p.character>=9&&!p.hit&&['special','special2','special3'].includes(p.action)){
    const f=FIGHTERS[p.character],third=p.action==='special3';
    const k=third?THIRD[p.character].kind:p.action==='special'?f.skill1:f.skill2;
    const t=p.actionTime/(third?THIRD[p.character].active:.3)-1;
    const q=world.players[enemy(world,i)],dx=(q.x-p.x)*p.facing;
    if(t<0&&(k==='bettina'||k==='kids'))rush(c,load('/animation/rush.webp'),k,t,p.x,FLOOR,dx>0&&dx<=620&&Math.abs(q.y-p.y)<78?q.x:p.x+p.facing*620,p.facing);
    else if(t<0&&k!=='finger'&&k!=='spew')crewEffect(c,k,t,p.x,FLOOR-p.y,dx>0&&dx<=620&&Math.abs(q.y-p.y)<(k==='chair'?80:140)?q.x:p.x+p.facing*620,p.facing,false);
   }
   if(p.character!==10||p.hit||(p.action!=='special'&&p.action!=='special3'))return;
   const q=world.players[enemy(world,i)],throwing=p.action==='special3',reach=throwing?620:355;
   const dx=(q.x-p.x)*p.facing,aim=dx>0&&dx<=reach&&Math.abs(q.y-p.y)<140;
   thorsten(c,throwing,p.actionTime-(throwing?THIRD[10].active:.3),p.x,FLOOR-p.y,p.facing,aim?dx:reach,aim?p.y-q.y:0);
  });
  world.players.forEach((p,i)=>{if(p.hp>0&&(p.signature||(p.seat??0)>world.time))moveArt(c,p,world.players[enemy(world,i)],world.time,load("/mastery.webp"),load("/animation/train.webp"),()=>this.sprite(6,names[6],7,318))});
  world.players.forEach((p,i)=>{if((p.action==='special'||p.action==='special2')&&!p.hit&&p.actionTime<.3){const fighter=FIGHTERS[p.character],kind=p.action==='special'?fighter.skill1:fighter.skill2;if(kind==='influencer'||kind==='michael'||kind==='lovers'){const q=world.players[enemy(world,i)];this.crew(kind,this.actors[i]?.x??p.x,this.actors[enemy(world,i)]?.x??q.x,p.facing,p.actionTime);}}});
  world.players.forEach((p,i)=>{const third=THIRD[p.character];if(p.character<9&&p.action==='special3'&&!p.hit&&p.actionTime<third.active){const q=world.players[enemy(world,i)];approach(c,third.kind,p.actionTime/third.active,p.x+p.facing*62,third.kind==='smoke'?p.x+p.facing*clamp((q.x-p.x)*p.facing,90,370):q.x-p.facing*47,FLOOR-p.y,p.facing,this.reduced);}});
  world.players.forEach((p,i)=>launchArt(c,p,world.players[enemy(world,i)],(id,index,h)=>this.sprite(id,'crew'+id,index,h)));
  for(const p of world.players)if(p.character===20&&p.action==='special3'&&!p.hit)
   jetFlight(c,p,world.players[enemy(world,world.players.indexOf(p))],()=>this.sprite(20,'crew20',12,425));
  for(let i=0;i<2;i++)bottleFlight(c,world,i);
  if(team)world.players.forEach((p,i)=>{
   if(p.hp<=0)return;
   const a=this.actors[i],color=i<(world.partySize??2)?'#66deff':'#ff8864';
   c.save();c.translate(a.x,FLOOR-a.y-356-a.buff*96);
   c.fillStyle=color;c.strokeStyle='#191321';c.lineWidth=5;
   c.beginPath();c.moveTo(-14,-7);c.lineTo(14,-7);c.lineTo(0,8);c.closePath();c.stroke();c.fill();
   c.font='900 30px sans-serif';c.textAlign='center';
   const label=i===world.partySize?'BOSS':i===this.localSlot?'DU':'ABCD'[i];
   if(i===world.partySize&&this.bossSite!==undefined)insignia(c,this.bossSite,world.time);
   else{c.strokeText(label,0,-15);c.fillText(label,0,-15)}
   c.restore();
  });
  for(const e of world.skills)this.skill(e,world);
  world.players.forEach((p,i)=>{const a=this.actors[i];if(a&&(p.frozenUntil??0)>world.time)milaIce(c,a.x,FLOOR-a.y,p.frozenUntil!-world.time,1+(p.lookBuff==='fiveMinutes'?a.buff*.34:p.lookBuff==='coffee'?a.buff*.24:p.lookBuff||p.character===3?a.buff*.2:0),this.reduced);});
  for(const e of world.effects){const id=e.id??Math.floor(world.tick/15)*2;if(!this.seen.has(id)){this.seen.add(id);this.emit(e.x,e.y,e.block,e.kind||'punch',e.damage);if(e.tag)fx.callout(e.x,e.y,e.tag);if(!world.partySize&&e.tag!=='perfect')fx.popup(e.x,e.y,e.block,e.damage??0);if(this.seen.size>512)this.seen.clear();}}
  fx.over(c,world,this.actors);
  const drag=Math.exp(-dt*2);let live=0;
  for(let i=Math.max(0,this.particles.length-116);i<this.particles.length;i++){
   const p=this.particles[i];p.life-=dt;if(p.life<=0)continue;
   this.particles[live++]=p;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.dust?-8:440)*dt;p.vx*=drag;
   const ttl=clamp(p.life/p.max,0,1);
   c.globalAlpha=ttl*(p.dust?.19:1);c.fillStyle=p.warm?'#ffcf9c':'#d1eaf2';
   if(p.dust){c.beginPath();c.ellipse(p.x,p.y,p.size*(2-ttl),p.size*.45,0,0,Math.PI*2);c.fill();}
   else shard(c,p.x,p.y,p.vx,p.vy,p.size,ttl,p.warm);
  }
  this.particles.length=live;
  c.restore();c.restore();c.imageSmoothingEnabled=true;
  // Phones keep the plain floor. Reading the canvas back every frame is too slow there.
  if(!road&&!this.directSprites&&this.quality>=.85){
   const pivot=clamp(fx.focusY/720,.25,.8)*this.h,floor=this.h*(team?BASELINE:.805);
   this.mirror.draw(c,this.canvas,this.w,this.h,pivot+(floor-pivot)*zoom,this.reduced?0:this.clock,this.mood);
  }
  if(!road&&!this.reduced)before(c,this.w,this.h,this.clock,this.mood,this.directSprites||this.quality<.85);
  if(world.phase==='fight')syrupSpots(c,world,this.localSlot,this.w,this.h);
  fx.screen(c,world,this.w,this.h,this.localSlot,(character,height)=>{this.sprite(character,names[character],0,height);});
 }
}
