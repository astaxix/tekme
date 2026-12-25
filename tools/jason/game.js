import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const $=id=>document.getElementById(id);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.05,90);
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true})}catch(e){$('play').textContent='WebGL 2 erforderlich';throw e}
document.body.append(renderer.domElement);
renderer.setPixelRatio(Math.min(1.7,devicePixelRatio));
scene.background=new T.Color(0x102032);scene.fog=new T.FogExp2(0x121e32,.058);
scene.add(new T.HemisphereLight(0xc9dfff,0x775948,1.08));
for(const [x,y,z,c,n] of [[-4,6,4,0xffdec1,2.38],[3,3,-4,0x63ffe7,4.4],[2,1,1,0x9acfff,.52]]){
 const l=new T.DirectionalLight(c,n);l.position.set(x,y,z);scene.add(l)
}
const dark=0x141d2a,red=0xe36737,ice=0x8affef;
function cube(p,c,x,y,z,w,h,d,r=0){
 const mat=new T.MeshStandardMaterial({color:c,roughness:.5,metalness:p===scene?.08:.36});
 if(c===ice||c===0xffba70){mat.emissive.setHex(c);mat.emissiveIntensity=1.5}
 const m=new T.Mesh(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),mat);
 m.position.set(x,y,z);p.add(m);return m
}
cube(scene,0x344653,0,-.106,0,50,.2,9);
for(let i=-10;i<=10;i++){
 cube(scene,0x162433,i,-.006,0,.009,.006,8);
 cube(scene,0xffb548,i,-.004,-1.85,.98,.009,.077);
 for(let k=0;k<3;k++)cube(scene,0xa89668,i,-.005,-2.05-k*.042,.97,.009,.018)
}
for(let i=-4;i<5;i++)cube(scene,0x162433,0,-.006,i,40,.006,.009);
const train=new T.Group();scene.add(train);
for(let i=-2;i<=2;i++){
 const x=i*7;
 cube(train,0x263e59,x,1.08,-4.7,6.91,2.42,1.96,.16);
 cube(train,0x091223,x,1.31,-3.72,6.85,1.16,.07);
 cube(train,0xee482d,x,.64,-3.71,6.87,.11,.07);
 cube(train,0x9dadbc,x,.28,-3.71,6.87,.51,.07);
 for(const d of [-1,1]){
 cube(train,0x577089,x+d*.38,1,-3.63,.74,2,.07,.03);
 cube(train,dark,x+d*.38,1.35,-3.58,.55,.72,.05,.024);
 for(let j=0;j<2;j++){
 const xx=x+d*(1.46+1.23*j);
 cube(train,0x214458,xx,1.29,-3.65,1.09,.85,.045,.02);
 cube(train,0xffba70,xx,1.67,-3.6,.95,.018,.02);
 cube(train,0x13263c,xx,1.07,-3.6,.5,.38,.04,.02)
 }
 }}
cube(scene,0x112036,0,2.86,-1,50,.16,9);
for(let i=-3;i<=3;i++){
 const x=3.65*i;
 cube(scene,dark,x,1.4,-2.65,.21,2.8,.26);
 cube(scene,0x445661,x,.24,-2.65,.29,.48,.32);
 cube(scene,ice,x,2.68,-2,3.15,.048,.12);
 cube(scene,0x293d53,x,2.62,-2,3.65,.09,.26);
 cube(scene,0xffba70,x,1.83,-2.5,.04,.85,.02);
}
function shade(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
 g.addColorStop(0,'#000f');g.addColorStop(.55,'#0009');g.addColorStop(1,'#0000');ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
 const m=new T.Mesh(new T.PlaneGeometry(1.7,.93),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false}));
 m.rotation.x=-Math.PI/2;scene.add(m);return m
}
const sh=shade(),bs=shade(),bot=new T.Group();scene.add(bot);
const armor=0x657585;
cube(bot,dark,0,1.14,0,.39,.61,.32,.13);
cube(bot,armor,0,1.31,.01,.58,.34,.41,.13);
cube(bot,dark,0,1.29,.21,.26,.12,.038,.018);
cube(bot,0xffba70,0,1.29,.234,.13,.021,.01);
cube(bot,armor,0,1.645,0,.347,.322,.34,.115);
cube(bot,dark,0,1.655,.109,.33,.162,.17,.068);
cube(bot,0xffba70,0,1.66,.196,.24,.036,.018,.008);
for(let k=0;k<3;k++)cube(bot,armor,0,1.03+k*.061,.16,.28,.044,.08,.019);
const arms=[];
for(let d of [-1,1]){
 cube(bot,dark,d*.172,.54,0,.166,.79,.19,.075);
 cube(bot,armor,d*.184,.71,0,.224,.36,.25,.074);
 cube(bot,red,d*.193,.48,.076,.181,.17,.16,.06);
 cube(bot,armor,d*.195,.288,0,.184,.284,.21,.05);
 cube(bot,dark,d*.206,.103,.057,.237,.19,.39,.07);
 const a=new T.Group();bot.add(a);a.position.set(d*.33,1.36,0);arms.push(a);
 cube(a,red,0,0,0,.235,.22,.266,.09);
 cube(a,dark,0,-.25,0,.16,.45,.16,.065);
 cube(a,armor,0,-.416,.115,.203,.32,.215,.067).rotation.x=-.8;
 cube(a,red,0,-.53,.237,.244,.248,.278,.086);
 cube(a,dark,0,-.475,.237,.255,.063,.29,.023)
}
bot.visible=bs.visible=false;
const keys=new Set();
let playing=false,angle=-.37,drag,hp,ehp,x,bx,act,age,hit,clock=0,wind,delay,cool,flinch,bullet;
const input=(k,on)=>{if(on)keys.add(k);else keys.delete(k);document.querySelector('[data-k="'+k+'"]')?.classList.toggle('down',on)};
onkeydown=e=>input(e.key.toLowerCase(),true);onkeyup=e=>input(e.key.toLowerCase(),false);
onblur=()=>keys.clear();
for(const el of document.querySelectorAll('[data-k]')){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);input(el.dataset.k,true)};
 el.onlostpointercapture=()=>input(el.dataset.k,false)
}
onpointerdown=e=>{if(!playing)drag=e.clientX};
onpointermove=e=>{if(drag!==undefined){angle+=(e.clientX-drag)*.011;drag=e.clientX}};
onpointerup=onpointercancel=()=>drag=undefined;
const gltf=await new GLTFLoader().loadAsync('Jason.glb').catch(e=>{$('play').textContent='Laden fehlgeschlagen';throw e});
const j=gltf.scene;scene.add(j);
const mixer=new T.AnimationMixer(j),actions={};
for(const clip of gltf.animations)actions[clip.name]=mixer.clipAction(clip);
function pose(n){if(act===n){if(!["Walk","Guard","Block"].includes(n)){age=0;hit=false;actions[n].reset().play()}return;}actions[act]?.fadeOut(.07);act=n;age=0;hit=false;actions[n].reset().fadeIn(.07).play()}
pose('Carry');
const bottle=j.getObjectByName('Bottle1_0').clone();scene.add(bottle);bottle.visible=false;
$('play').disabled=false;$('play').textContent='3D-Duell starten →';
$('play').onclick=$('again').onclick=()=>{
 $('card').hidden=$('end').hidden=$('tip').hidden=true;$('fight').hidden=false;
 j.getObjectByName('Bottles').visible=j.getObjectByName('TravelBag').visible=false;
 playing=bot.visible=bs.visible=true;hp=ehp=100;x=-1;bx=1.2;delay=.8;wind=cool=flinch=0;bullet=null;bottle.visible=false;pose('Guard')
};
function damage(n){ehp=Math.max(0,ehp-n);bx=Math.min(3,bx+.16);flinch=.19;wind=0;delay=.55}
function duel(dt){
 age+=dt;delay-=dt;cool-=dt;flinch-=dt;
 if(['Guard','Walk','Block'].includes(act)||age>=actions[act].getClip().duration-.01){
 const v=Number(keys.has('d'))-Number(keys.has('a'));
 pose(keys.has('s')?'Block':keys.has('j')?'Punch':keys.has('k')?'Kick':keys.has('l')&&cool<=0?'Throw':v?'Walk':'Guard');
 if(act==='Walk')x=T.MathUtils.clamp(x+v*dt*1.95,-3,bx-.55)
 }
 const dist=bx-x;
 if(!hit&&((act==='Punch'&&age>.18)||(act==='Kick'&&age>.28)||(act==='Throw'&&age>.32))){
 hit=true;
 if(act==='Throw'){bullet=x+.32;cool=2.6;bottle.visible=true}
 else if(dist<(act==='Punch'?.93:1.25))damage(act==='Punch'?12:19)
 }
 if(bullet!==null){
 bullet+=dt*5;bottle.rotation.z+=dt*13;bottle.position.set(bullet,1.26,0);
 if(bullet>=bx-.22){damage(23);bullet=null;bottle.visible=false}
 }
 if(wind>0){
 wind-=dt;
 if(wind<=0){delay=.86;if(bx-x<1.17){hp=Math.max(0,hp-(act==='Block'?2:14));if(act!=='Block'){pose('Hit');x=Math.max(-3,x-.23)}}}
 }else if(flinch<=0){if(bx-x>.82)bx-=dt*1.07;else if(delay<=0)wind=.51}
 arms[0].rotation.x=wind>0?-1.05-.57*Math.cos(wind*12):-.55;
 arms[1].rotation.x=-.64;
 bot.rotation.z=flinch>0?-.24:0;bot.position.x=bs.position.x=bx;bot.rotation.y=-1.24;
 $('life').value=hp;$('enemy').value=ehp;
 document.querySelector('[data-k=l]').textContent=cool>0?cool.toFixed(1)+' s':'Flasche · L';
 if(!hp||!ehp){playing=false;$('end').hidden=false;$('msg').textContent=hp?'Sieg!':'Runde verloren';$('fight').hidden=true}
}
onresize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)};onresize();
const menuOpen=()=>!$('card').hidden;
const timer=new T.Clock();
renderer.setAnimationLoop(()=>{
 const dt=Math.min(.09,timer.getDelta());clock+=dt;
 train.position.z=menuOpen()?-3:0;train.position.x=(clock*.61)%7;
 if(playing)duel(dt);
 const menu=!$('card').hidden;
 j.position.x=sh.position.x=menu?0:x;j.rotation.y=menu?angle:1.1;
 const mid=menu?(camera.aspect>1?-.46:0):(x+bx)/2;
 const z=menu?(camera.aspect>1?2.48:4.7):Math.max(4.35,(bx-x+1.75)/(.56*camera.aspect));
 camera.position.set(mid,menu?1.52:1.13,z);camera.lookAt(mid,menu&&camera.aspect>1?1.22:.94,0);
 mixer.update(dt);renderer.render(scene,camera)
});
