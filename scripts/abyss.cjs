// Run Blender first: blender -b -P scripts/abyss.py -- /tmp/abyss {0..11}
const sharp=require('sharp'),fs=require('fs');
const json='src/lib/expansion.json',atlas=JSON.parse(fs.readFileSync(json));
(async()=>{
 const frames=[],layers=[];
 for(let i=0;i<12;i++){
  const image=sharp('/tmp/abyss/'+i+'.png');
  const {data,info}=await image.clone().ensureAlpha().raw().toBuffer({resolveWithObject:true});
  let l=540,t=540,r=0,b=0;
  for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){
   if(data[(y*info.width+x)*4+3]<25)continue;
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
  }
  if(Math.min(l,t,539-r,539-b)<4)throw Error('Missing or clipped pose '+i);
  const x=i%4*540,y=Math.floor(i/4)*540;
  layers.push({input:await image.png().toBuffer(),left:x,top:y});
  frames.push({x:x+l-3,y:y+t-3,w:r-l+7,h:b-t+7,anchor:273-l,baseline:b-t+3});
  if(!i)await image.extract({left:l-4,top:t-4,width:r-l+9,height:b-t+9}).webp({quality:96}).toFile('public/animation/card23.webp');
 }
 const {src}=atlas.crew23,width=2160,height=1620;
 await sharp({create:{width,height,channels:4,background:'#0000'}}).composite(layers).webp({quality:95}).toFile('public'+src);
 atlas.crew23={src,width,height,frames,cols:4,rows:3,heightRef:frames[0].h-6};
 fs.writeFileSync(json,JSON.stringify(atlas));
})();
