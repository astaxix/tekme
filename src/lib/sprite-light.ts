type Frame={x:number;y:number;w:number;h:number;anchor:number;baseline:number};
/**
 * Shade clipped sprite pixels once per frame. The warm window light and cool
 * falloff follow the body anchor rather than the changing crop rectangle.
 */
export function lightFighterFrame(image:HTMLImageElement,f:Frame,region:{x:number;y:number;w:number;h:number;left:number;top:number}, harmonize=false, lightRoom=true){
 const canvas=document.createElement('canvas');canvas.width=f.w;canvas.height=f.h;
 const c=canvas.getContext('2d');if(!c)return null;
 c.drawImage(image,region.x,region.y,region.w,region.h,region.left,region.top,region.w,region.h);
 if(harmonize){
  const pixels=c.getImageData(0,0,f.w,f.h),data=pixels.data,stride=f.w*4;
  for(let y=1;y<f.h-1;y++)for(let x=1;x<f.w-1;x++){
   const k=y*stride+x*4;
   if(data[k+3]<90)continue;
   const nearEdge=Math.min(data[k-4+3],data[k+4+3],data[k-stride+3],data[k+stride+3])<34;
   const luma=data[k]*.2126+data[k+1]*.7152+data[k+2]*.0722;
   for(let channel=0;channel<3;channel++){
    const shade=(luma-128)*1.064+128+(data[k+channel]-luma)*1.10;
    data[k+channel]=Math.round((shade*(nearEdge?.88:1))/3)*3;
   }
  }
  c.putImageData(pixels,0,0);
 }
 if(!lightRoom)return canvas;
 c.globalCompositeOperation='source-atop';
 const x=f.anchor,h=f.h;
 const light=c.createRadialGradient(x-.15*h,.20*h,0,x-.15*h,.20*h,.69*h);
 light.addColorStop(0,'#ffdea334');light.addColorStop(.55,'#ffc99017');light.addColorStop(1,'#ffd09b00');
 c.fillStyle=light;c.fillRect(0,0,f.w,f.h);
 const shade=c.createLinearGradient(x-.32*h,.20*h,x+.38*h,.42*h);
 shade.addColorStop(0,'#2e203f29');shade.addColorStop(.39,'#2e203f00');shade.addColorStop(.61,'#2e203f00');shade.addColorStop(1,'#24173736');
 c.fillStyle=shade;c.fillRect(0,0,f.w,f.h);
 const ground=c.createLinearGradient(0,.63*h,0,f.baseline);
 ground.addColorStop(0,'#21152e00');ground.addColorStop(1,'#24192122');
 c.fillStyle=ground;c.fillRect(0,0,f.w,f.h);
 return canvas;
}
