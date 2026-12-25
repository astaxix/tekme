import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const $=id=>document.getElementById(id);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.05,90);
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true})}catch(e){$('play').textContent='WebGL 2 erforderlich';throw e}
document.body.append(renderer.domElement);
renderer.setPixelRatio(Math.min(1.7,devicePixelRatio));
scene.background=new T.Color(0x7793ad);scene.fog=new T.Fog(0xabc8df,7,23);
scene.add(new T.HemisphereLight(0xffefd9,0x899ece,1.85));
for(const [x,y,z,c] of [[4,7,4,0xffefcf],[-4,3,-4,0x84e8ff]]){
 const l=new T.DirectionalLight(c,2);l.position.set(x,y,z);scene.add(l)
}
function cube(p,c,x,y,z,w,h,d){
 const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:.65}));m.position.set(x,y,z);p.add(m);return m
}
const dark=0x1b2b40,red=0xc3402b;
cube(scene,0x576473,0,-.11,0,50,.2,9);
for(let i=-12;i<=12;i++){
 cube(scene,0x344452,i,-.009,0,.009,.006,8);
 cube(scene,0xd1bb78,i,-.005,-1.85,.98,.009,.14);
 cube(scene,dark,i*3,2,-7,.13,4,.15);
 cube(scene,0x69767e,i*3,4,-6,3,.18,5);
 cube(scene,0x354956,i*3,1,-12,2.95,2+Math.cos(i*13)*2,2);
}
for(let i=-4;i<5;i++)cube(scene,0x344452,0,-.009,i,40,.006,.009);
const train=new T.Group();scene.add(train);
for(let i=-4;i<5;i++){
 const x=i*7;
 cube(train,red,x,1.08,-4,6.91,2.28,1.96);
 cube(train,dark,x,1.28,-3,6.84,.85,.07);
 cube(train,0xe9e5d9,x,.24,-3,6.87,.15,.07);
 for(const d of [-1,1]){
 cube(train,0xbcc9c8,x+d*.38,1,-2.93,.74,2,.07);
 cube(train,dark,x+d*.38,1.35,-2.88,.55,.72,.05);
 for(let j=0;j<2;j++)cube(train,0x50687c,x+d*(1.46+1.23*j),1.29,-2.95,1.09,.68,.045)
 }}
function shade(){
 const m=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x11151e,transparent:true,opacity:.43}));
 m.rotation.x=-Math.PI/2;m.scale.set(.55,.28,1);scene.add(m);return m
}
const sh=shade(),bs=shade(),bot=new T.Group();scene.add(bot);
cube(bot,dark,0,1.17,0,.49,.59,.35);cube(bot,0xe5e8e9,0,1.3,.09,.55,.25,.24);
cube(bot,dark,0,1.62,0,.36,.29,.32);cube(bot,0xff6929,0,1.63,.163,.31,.06,.02);
const arms=[];
for(let d of [-1,1]){
 cube(bot,0xe6e1d7,d*.16,.54,0,.18,.73,.22);
 cube(bot,dark,d*.16,.49,.03,.22,.21,.23);
 cube(bot,dark,d*.16,.107,.04,.22,.2,.39);
 const a=new T.Group();bot.add(a);a.position.set(d*.36,1.36,0);arms.push(a);
 cube(a,0xc0cddd,0,-.26,0,.16,.53,.2);cube(a,red,0,-.55,.09,.24,.25,.28);
}
bot.visible=bs.visible=false;
const keys=new Set();
let playing=false,angle=-.48,drag,hp,ehp,x,bx,act,age,hit,clock=0,wind,delay,cool,flinch,bullet;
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
const timer=new T.Clock();
renderer.setAnimationLoop(()=>{
 const dt=Math.min(.09,timer.getDelta());clock+=dt;
 train.position.x=(clock*.36)%7;
 if(playing)duel(dt);
 const menu=!$('card').hidden;
 j.position.x=sh.position.x=menu?0:x;j.rotation.y=menu?angle:1.25;
 const mid=menu?(camera.aspect>1?-.52:0):(x+bx)/2;
 const z=menu?(camera.aspect>1?3.62:5):Math.max(4.35,(bx-x+1.75)/(.56*camera.aspect));
 camera.position.set(mid,1.27,z);camera.lookAt(mid,menu?.97:.89,0);
 mixer.update(dt);renderer.render(scene,camera)
});
