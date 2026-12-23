// Cap widths are relative to standing sprite height, with overrides for bulky silhouettes.
const fit:Record<number,number>={0:.205,1:.203,2:.181,3:.18,4:.202,5:.19,6:.205,7:.164,8:.245,11:.191,15:.186,16:.17,17:.217,19:.18,23:.47,24:.254,25:.19,29:.209,30:.215};
export function dress(c:CanvasRenderingContext2D,g:number[],helmet=true,night=false,id=0,cap?:HTMLImageElement){
 const {width:w,height:h}=c.canvas,frame=c.getImageData(0,0,w,h),d=frame.data;
 let top=h,bottom=0;
 for(let i=3;i<d.length;i+=4)if(d[i]>150){
  const y=Math.floor(i/(4*w));top=Math.min(top,y);bottom=y;
 }
 const size=bottom-top;
 if(size<12)return;
 let count=0,x=0;
 for(let y=top;y<=bottom;y++)for(let j=0;j<w;j++){
  const i=(y*w+j)*4;
  if(d[i+3]<100)continue;
  const t=(y-top)/size;
  if(t<.059){x+=j;count++}
  const shoe=(g[3]||night)&&t>.889,coat=(g[1]||night)&&t>.225&&t<.58;
  if(!shoe&&!coat)continue;
  const l=.27*d[i]+.59*d[i+1]+.14*d[i+2];
  if(coat&&d[i]>85&&d[i]>d[i+1]*1.18&&d[i+1]>d[i+2])continue;
  const tier=shoe?g[3]:g[1],trim=shoe?t>.967:t>.56;
  const mix=Math.min(1,l/48)*(shoe?1:Math.min(1,(t-.225)*35,(.58-t)*55));
  const shine=Math.max(0,l-174)*.88;
  const rgb=trim?[1.16,.94,.62]:night||tier===3?[1.52,.42,.49]:tier===2?[.6,1,1.52]:shoe?[.35,.72,1.04]:[.48,1.12,1.28];
  for(let k=0;k<3;k++)d[i+k]+=mix*(l*rgb[k]+shine*.7-d[i+k]);
 }
 c.putImageData(frame,0,0);
 if(!helmet||!g[0]||!count||!cap?.naturalWidth)return;
 const width=size*(fit[id]??.195)*(id===23?1:1.16),mid=x/count;
 c.save();
 c.imageSmoothingEnabled=true;
 if(g[0]===2)c.filter='hue-rotate(175deg) saturate(1.35) brightness(1.18)';
 if(g[0]===3)c.filter='hue-rotate(-35deg) saturate(1.65)';
 c.drawImage(cap,mid-width*.5,top-width*.102,width,width*.665);
 c.restore();
}
