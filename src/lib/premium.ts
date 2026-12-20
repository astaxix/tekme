const sheets:HTMLImageElement[]=[];
export function preloadArt(ids:number[]){
 [[0,11],[1,2,4,10],[1,3,5,9,10,11]].forEach((fighters,i)=>{
  if(!sheets[i]&&fighters.some(id=>ids.includes(id))){
   const img=sheets[i]=new Image();
   img.src='/animation/cast'+i+'.webp';
  }
 });
}
// Four columns per sequence. Keep the same pivot across all four frames.
export function art(c:CanvasRenderingContext2D,id:number,x:number,y:number,w:number,h=w){
 const img=sheets[id>>4];if(!img?.naturalWidth)return;
 const s=img.naturalWidth/4;
 let left=(id%4)*s,top=((id>>2)%4)*s,width=s,height=s;
 if(id===40){left+=s*.51;top+=s*.225;width=s*.48;height=s*.195;}
 c.save();c.imageSmoothingEnabled=true;
 if(id===40){c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h/2);c.clip();}
 c.drawImage(img,left+1,top+1,width-2,height-2,x-w/2,y-h/2,w,h);c.restore();
}
