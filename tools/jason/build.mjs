import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import fs from 'node:fs';
globalThis.FileReader=class{async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend?.()}};
const group=(p,n,x=0,y=0,z=0)=>{const a=new T.Group();a.name=n;a.position.set(x,y,z);p?.add(a);return a};
const J=group(null,'Jason'),root=group(J,'Pelvis',0,.95),body=group(root,'Spine'),head=group(body,'Head',0,.607,.031);
const mats={},skin=0xb87e61,shade=0x9b5b40,hair=0x322522,shirt=0x127871,dark=0x0b514f,pant=0x252731,black=0x161920,strap=0x303743,sole=0x41444a,metal=0xa3adb0;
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
const sections=[[.012,.186,.136],[.036,.191,.14],[.06,.178,.13],[.096,.187,.136],[.15,.168,.125],[.26,.181,.137],[.385,.222,.153,.008],[.47,.236,.13],[.52,.194,.108],[.561,.095,.089]];
const jersey=shape(body,shirt,Array.from({length:94},(_,i)=>{
 const h=i/93*(.561-.012)+.012,k=sections.findIndex(r=>r[0]>=h-1e-6);
 const B=sections[k],A=sections[Math.max(0,k-1)];
 return [0,1,2,3].map(j=>T.MathUtils.lerp(A[j]||0,B[j]||0,(h-A[0])/(B[0]-A[0]||1)))
}),128);
jersey.material=jersey.material.clone();jersey.material.color.setHex(0xffffff);jersey.material.vertexColors=true;
const points=jersey.geometry.attributes.position,ink=[];
for(let i=0;i<points.count;i++){
 let x=points.getX(i),y=points.getY(i),z=points.getZ(i);
 const fold=Math.sin(108*y+4*Math.sin(x*11))*Math.exp(-((y-.132)**2)/.012);
 const v=Math.abs(x-.008)-.31*(y-.18);
 const print=z>0&&y>.164&&y<.421&&Math.abs(v)<.022&&Math.sin(i*174.2)<.84;
 const color=new T.Color(print?0x80968a:z>0&&Math.abs(x)<.112&&y>.13&&y<.45?0x164844:0x117871);
 color.multiplyScalar(.94+.11*fold+.068*Math.cos(i*41.4));ink.push(color.r,color.g,color.b);
 points.setZ(i,z*(1+.033*fold));
}
jersey.geometry.setAttribute('color',new T.Float32BufferAttribute(ink,3));jersey.geometry.computeVertexNormals();
shape(body,skin,[[.54,.08,.08],[.64,.073,.077,.01],[.69,.086,.084]]);
oval(body,dark,0,.549,0,.108,.023,.099);
for(let s of [-1,1]){
}
// Anatomical profile, from chin to crown. Front UVs follow the brow, nose and lips.
const profile=[
 [-.018,.027,.039,.079,.497],[-.008,.052,.059,.062,.46],[.02,.079,.087,.033,.401],
 [.052,.091,.101,.019,.342],[.08,.094,.108,.006,.311],[.119,.097,.109,0,.305],
 [.148,.098,.112,-.004,.296],[.179,.101,.12,-.008,.316],[.206,.103,.124,-.01,.316],
 [.224,.1,.119,-.011,.303],[.246,.088,.109,-.012,.272],[.26,.065,.09,-.014,.226],[.273,.029,.048,-.015,.145],[.276,.003,.006,-.015,.02]
];
const vertices=[],uv=[],faces=[],N=96,H=96;
const gauss=(v,b)=>Math.exp(-((v/b)**2));
for(let i=0;i<=H;i++){
 const y=-.018+.294*i/H;
 const k=profile.findIndex(row=>row[0]>=y-1e-6);
 const B=profile[k],A=profile[Math.max(0,k-1)];
 const [,w,r,z,tw]=A.map((a,j)=>T.MathUtils.lerp(a,B[j],(y-A[0])/(B[0]-A[0]||1)));
 for(let j=0;j<=N;j++){
  const t=(j/N-.5)*Math.PI*2,cs=Math.cos(t),x=w*Math.sin(t),ax=Math.abs(x);
  const nose=.021*gauss(x,.02)*gauss(y-.098,.019)+.014*gauss(x,.013)*gauss(y-.118,.039);
  const planes=.008*gauss(ax-.041,.031)*(gauss(y-.161,.012)-gauss(y-.145,.014))+.009*gauss(ax-.056,.031)*gauss(y-.117,.019)+.004*gauss(x,.036)*gauss(y-.059,.011);
  vertices.push(x,y,z+r*cs+Math.max(0,cs)*(nose+planes)+.004*gauss(y-.226,.025)*Math.sin(t*21));
  const front=Math.abs(t)<1.53;
  uv.push(front?.5+tw*Math.sin(t):.12+.043*Math.sin(t),front?1-(y+.018)/.294:.09+.05*cs);
  if(i&&j){const q=i*(N+1)+j;faces.push(q-N-2,q-N-1,q-1,q-N-1,q,q-1)}
 }
}
const skull=new T.BufferGeometry();skull.setIndex(faces);skull.setAttribute('position',new T.Float32BufferAttribute(vertices,3));skull.setAttribute('uv',new T.Float32BufferAttribute(uv,2));skull.computeVertexNormals();
const face=mesh(head,skull,0xffffff);face.material.name='JasonFace';
for(let s of [-1,1]){
 oval(head,skin,s*.098,.116,-.005,.014,.032,.02);
 oval(head,shade,s*.108,.117,-.002,.005,.021,.013);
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
 oval(h,skin,0,-.016,0,.047,.07,.058);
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
 turn('Arm'+s,t=>[carry?.05:hit?-.48-1.34*pulse(t):block?-.62:-.48+s*.18+.06*s*wave(t),carry?0:-s*.39,s*(carry?.205:.13)]);
 turn('Forearm'+s,t=>[carry?-.16:hit?-2.02+1.94*pulse(t):block?-2.28:-2.11,0,carry?0:-s*.11]);
 turn('Thigh'+s,t=>[carry?-.05:walk?s*.55*wave(t)-.22:kick&&s===1?-1.76*pulse(t)-.14:-.185+s*.31,0,s*(carry?.07:.32)]);
 turn('Shin'+s,t=>[carry?.1:walk?.25+.76*Math.max(0,-s*Math.cos(t*2*Math.PI)):kick&&s===1?.12+.98*Math.sin(t*2*Math.PI)**2:.37,0,0]);
 turn('Boot'+s,t=>[walk?-.15:.02,s*.12,-s*.13]);
 }
 tracks.push(new T.VectorKeyframeTrack('Pelvis.position',samples,samples.flatMap((_,i)=>[0,(carry?.946:.856)+.013*wave(i/24),0])));
 clips.push(new T.AnimationClip(name,duration,tracks));
}
const glb=await new GLTFExporter().parseAsync(J,{binary:true,animations:clips});
// Embed the albedo in the GLB for both browser and DCC imports.
const bytes=Buffer.from(glb),end=20+bytes.readUInt32LE(12);
const doc=JSON.parse(bytes.subarray(20,end)),bin=bytes.subarray(end+8);
const albedo=fs.readFileSync(new URL('./face.png',import.meta.url));
doc.images=[{bufferView:doc.bufferViews.length,mimeType:'image/png'}];doc.textures=[{source:0}];
doc.bufferViews.push({buffer:0,byteOffset:bin.length,byteLength:albedo.length});
doc.materials.find(m=>m.name==='JasonFace').pbrMetallicRoughness.baseColorTexture={index:0};
const payload=Buffer.concat([bin,albedo,Buffer.alloc((4-albedo.length%4)%4)]);
doc.buffers[0].byteLength=payload.length;
const json=Buffer.from(JSON.stringify(doc)),pad=Buffer.alloc((4-json.length%4)%4,32);
const output=Buffer.concat([bytes.subarray(0,20),json,pad,bytes.subarray(end,end+8),payload]);
output.writeUInt32LE(output.length,8);output.writeUInt32LE(json.length+pad.length,12);output.writeUInt32LE(payload.length,20+json.length+pad.length);
fs.writeFileSync('public/jason/Jason.glb',output);
