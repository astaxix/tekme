import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import fs from 'node:fs';
globalThis.FileReader=class{async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend?.()}};
const group=(p,n,x=0,y=0,z=0)=>{const a=new T.Group();a.name=n;a.position.set(x,y,z);p?.add(a);return a};
const J=group(null,'Jason'),root=group(J,'Pelvis',0,.95),body=group(root,'Spine'),head=group(body,'Head',0,.626,.015);
const mats={},skin=0xbb7d5e,shade=0x9b5b40,hair=0x322522,shirt=0x128980,dark=0x0b514f,pant=0x252731,black=0x161920,strap=0x303743,sole=0x41444a,metal=0xa3adb0;
function mesh(p,g,c,x=0,y=0,z=0){const m=new T.Mesh(g,mats[c]??=new T.MeshStandardMaterial({color:c,roughness:c===metal?.36:.78,metalness:c===metal?.65:0}));p.add(m);m.position.set(x,y,z);return m}
function oval(p,c,x,y,z,w,h,d){const a=mesh(p,new T.SphereGeometry(1,16,12),c,x,y,z);a.scale.set(w,h,d);return a}
function box(p,c,x,y,z,w,h,d){return mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z)}
function tube(p,c,r,...pts){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),pts.length*3,r,7,false),c)}
// Elliptical sections [height, half width, depth, forward offset, horizontal offset].
function shape(p,c,rows,n=20){
 const a=[],idx=[];
 rows.forEach(([y,w,d,z=0,x=0],i)=>{for(let j=0;j<n;j++){
 let t=j*Math.PI*2/n;a.push(x+Math.sin(t)*w,y,z+Math.cos(t)*d);
 let k=i*n+j,l=i*n+(j+1)%n;if(i)idx.push(k-n,l-n,k,l-n,l,k)
 }});
 for(let j=1;j<n-1;j++){let k=(rows.length-1)*n;idx.push(0,j+1,j,k,k+j,k+j+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c)
}
shape(root,pant,[[-.115,.137,.089],[0,.186,.126],[.1,.163,.101]]);
shape(body,shirt,[[.012,.186,.136],[.036,.191,.14],[.06,.178,.13],[.096,.187,.136],[.15,.168,.125],[.26,.181,.137],[.385,.222,.153,.008],[.47,.236,.13],[.52,.194,.108],[.561,.095,.089]]);
shape(body,skin,[[.54,.08,.08],[.64,.073,.077,.01],[.69,.086,.084]]);
oval(body,dark,0,.549,0,.108,.023,.099);
for(let s of [-1,1]){
 tube(body,0x296361,.021,[s*.081,.405,.148],[s*.069,.334,.148],[s*.012,.211,.13]);
 for(let j=0;j<4;j++)tube(body,dark,.002,[0,.06+.008*j,.136],[s*.089,.057+.01*j,.12],[s*.151,.06+.01*j,.08]);
}
shape(head,skin,[[-.003,.053,.066,.044],[.025,.081,.088,.029],[.082,.099,.108,.01],[.135,.103,.119],[.199,.099,.113,-.006],[.24,.073,.087,-.008],[.26,.04,.05,-.012]],32);
shape(head,hair,[[-.022,.048,.053,.076],[-.006,.071,.085,.051],[.028,.092,.096,.033],[.066,.099,.094,.018],[.094,.099,.073,-.006]],32);
oval(head,shade,0,.047,.119,.047,.02,.012);
oval(head,0x482623,0,.047,.131,.035,.003,.002);
shape(head,skin,[[.068,.016,.02,.124],[.08,.021,.022,.129],[.098,.013,.018,.126],[.148,.011,.012,.109]]);
shape(head,hair,[[.097,.099,.079,-.04],[.177,.107,.116,-.008],[.204,.11,.122,-.003],[.237,.1,.111,-.004],[.268,.065,.076,-.008],[.279,.022,.036]],28);
for(let j=0;j<24;j++){const a=j*2.4;oval(head,j%3?hair:0x402e26,.069*Math.sin(a),.237+.014*Math.sin(j*8),.079*Math.cos(a),.034,.031,.04)}
for(const s of [-1,1]){
 oval(head,skin,s*.102,.1,-.004,.019,.036,.023);
 oval(head,shade,s*.114,.1,0,.01,.021,.014);
 oval(head,hair,s*.094,.11,.037,.009,.057,.024);
 const eye=group(head,'Eye'+s,s*.043,.118,.106);eye.rotation.y=s*.37;
 oval(eye,0x764331,0,0,0,.027,.012,.007);
 oval(eye,0xe3d7c8,0,0,.003,.021,.007,.006);
 oval(eye,0x281e17,-s*.002,0,.008,.007,.007,.003);
 oval(eye,0xffffff,-.003,.002,.011,.0016,.0016,.001);
 oval(eye,hair,0,.017,.007,.032,.006,.007).rotation.z=s*.18;
 oval(head,hair,s*.022,.06,.124,.027,.009,.009).rotation.z=-s*.18;
 oval(head,shade,s*.013,.075,.142,.006,.003,.004);
 tube(head,hair,.009,[s*.09,.091,.053],[s*.071,.058,.099],[s*.045,.047,.119]);
}
const pack=group(body,'Backpack',0,.04,-.201);
shape(pack,black,[[0,.127,.078],[.04,.177,.118],[.385,.174,.116],[.474,.136,.096],[.501,.086,.05]]);
shape(pack,strap,[[.035,.13,.033,-.092],[.062,.151,.049,-.103],[.202,.146,.043,-.104],[.246,.112,.032,-.103]]);
tube(pack,black,.014,[-.066,.471,0],[0,.549,0],[.066,.471,0]);
box(pack,metal,0,.17,-.154,.061,.014,.006);
for(let s of [-1,1]){
 tube(body,black,.028,[s*.13,.435,-.23],[s*.133,.56,-.054],[s*.142,.49,.094],[s*.149,.351,.119],[s*.187,.203,.01],[s*.13,.136,-.17]);
 box(body,strap,s*.144,.415,.119,.064,.046,.023);
 box(body,black,s*.144,.415,.134,.045,.02,.01);
 tube(pack,sole,.005,[s*.157,.087,-.06],[s*.157,.38,-.055],[s*.114,.46,-.076],[0,.483,-.075]);
 box(pack,metal,s*.143,.354,-.083,.014,.049,.008);
 const a=group(body,'Arm'+s,.232*s,.45);
 oval(a,skin,0,-.191,0,.067,.142,.071);
 shape(a,shirt,[[-.166,.084,.085],[-.153,.086,.086],[-.035,.095,.096],[.024,.082,.08],[.059,.041,.046]]);
 const e=group(a,'Forearm'+s,0,-.294);
 oval(e,skin,0,0,0,.056,.062,.059);
 shape(e,skin,[[-.263,.036,.039],[-.205,.039,.043],[-.091,.058,.064],[-.038,.059,.062],[0,.05,.05]]);
 const h=group(e,'Fist'+s,0,-.278);
 oval(h,skin,0,-.021,0,.042,.065,.054);
 for(let i=0;i<4;i++)oval(h,skin,-s*.018,-.054,.033-.022*i,.026,.032,.014);
 oval(h,skin,-s*.029,-.014,.033,.02,.041,.023).rotation.x=.45;
 const leg=group(root,'Thigh'+s,s*.1);
 shape(leg,pant,[[-.435,.076,.084],[-.392,.083,.086],[-.354,.076,.082],[-.17,.094,.103],[-.05,.096,.119],[.019,.088,.106]]);
 box(leg,black,s*.086,-.228,0,.028,.132,.137);box(leg,strap,s*.092,-.177,0,.027,.036,.146);
 const shin=group(leg,'Shin'+s,0,-.427);
 oval(shin,pant,0,0,0,.079,.089,.084);
 shape(shin,pant,[[-.411,.075,.075],[-.369,.081,.087],[-.34,.068,.071],[-.303,.075,.08],[-.255,.065,.071],[-.127,.084,.091,-.014],[0,.075,.081]]);
 const foot=group(shin,'Boot'+s,0,-.417);foot.rotation.y=s*.13;
 shape(foot,black,[[-.078,.081,.153,.051],[-.036,.083,.148,.053],[.004,.076,.123,.032],[.052,.07,.081],[.102,.071,.075]]);
 shape(foot,sole,[[-.102,.082,.151,.052],[-.072,.085,.156,.052]]);
 for(let j=0;j<5;j++)box(foot,sole,0,.024-j*.01,.102+j*.015,.081,.008,.009);
 const bag=group(h,s<0?'Bottles':'TravelBag',0,-.064);
 for(const side of [-1,1])tube(bag,s<0?metal:black,.008,[side*.07,-.127,-.093],[0,0,-.03],[0,0,.03],[side*.07,-.127,.093]);
 if(s<0){
 for(let i of [-1,1])for(let j of [-1,0,1]){
 const b=group(bag,'Bottle'+i+'_'+j,i*.052,0,j*.103);
 shape(b,0x56b933,[[-.432,.042,.042],[-.41,.051,.051],[-.36,.046,.046],[-.26,.05,.05],[-.223,.046,.046],[-.182,.05,.05],[-.13,.027,.027],[-.119,.016,.016]],12);
 for(const y of [-.365,-.267,-.19])shape(b,0x98d453,[[y,.051,.051],[y+.008,.051,.051]],12);
 shape(b,0x145939,[[-.12,.019,.019],[-.097,.019,.019]],12)
 }}else{
 shape(bag,0x202e51,[[-.405,.096,.145],[-.35,.124,.184],[-.142,.1,.144],[-.094,.067,.103]]);
 for(let z of [-.086,.086])box(bag,0x748298,.106,-.246,z,.014,.252,.023);
 const mat=mesh(bag,new T.CylinderGeometry(.047,.047,.49,20),0x878893,.073,-.104,0);mat.rotation.x=1.28;
 }
}
const clips=[];
for(const [name,duration] of Object.entries({Carry:2,Guard:1.6,Walk:.72,Punch:.42,Kick:.62,Block:.6,Throw:.72,Hit:.32})){
 const tracks=[],samples=Array.from({length:25},(_,i)=>duration*i/24);
 const turn=(joint,fn)=>tracks.push(new T.QuaternionKeyframeTrack(joint+'.quaternion',samples,samples.flatMap((_,i)=>new T.Quaternion().setFromEuler(new T.Euler(...fn(i/24))).toArray())));
 const pulse=t=>Math.sin(t*Math.PI)**2, wave=t=>Math.sin(t*Math.PI*2);
 const walk=name==='Walk',carry=name==='Carry',kick=name==='Kick',punch=name==='Punch',throwing=name==='Throw',block=name==='Block';
 turn('Spine',t=>[.07+.019*wave(t)+(name==='Hit'?-.42:kick?-.31:.03)*pulse(t),(punch?-.73:throwing?.82:0)*pulse(t),0]);
 turn('Head',t=>[-.08,.06*wave(t),0]);
 for(const s of [-1,1]){
 const hit=(s===1&&punch)||(s===-1&&throwing);
 turn('Arm'+s,t=>[carry?.05:hit?.51+1.06*pulse(t):block?.92:.48+.06*s*wave(t),-s*.13,s*(carry?.205:.19)]);
 turn('Forearm'+s,t=>[carry?-.16:hit?-1.98+1.89*pulse(t):block?-2.41:-1.94,0,s*(carry?0:.19)]);
 turn('Thigh'+s,t=>[walk?s*.55*wave(t)-.22:kick&&s===1?-1.76*pulse(t)-.14:-.17+s*.15,0,s*(carry?.055:.19)]);
 turn('Shin'+s,t=>[walk?.25+.76*Math.max(0,-s*Math.cos(t*2*Math.PI)):kick&&s===1?.12+.98*Math.sin(t*2*Math.PI)**2:.24,0,0]);
 turn('Boot'+s,t=>[walk?-.15:.02,s*.12,-s*.13]);
 }
 tracks.push(new T.VectorKeyframeTrack('Pelvis.position',samples,samples.flatMap((_,i)=>[0,(carry?.946:.911)+.013*wave(i/24),0])));
 clips.push(new T.AnimationClip(name,duration,tracks));
}
const glb=await new GLTFExporter().parseAsync(J,{binary:true,animations:clips});
fs.writeFileSync('public/jason/Jason.glb',Buffer.from(glb));
