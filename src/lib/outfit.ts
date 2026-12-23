// Cap widths are relative to standing sprite height, with overrides for bulky silhouettes.
const fit:Record<number,number>={0:.205,1:.203,2:.181,3:.18,4:.202,5:.19,6:.205,7:.164,8:.245,11:.191,15:.186,16:.17,17:.217,19:.18,23:.47,24:.254,25:.19,29:.209,30:.215};
import {outfits} from './collection';
export function dress(c:CanvasRenderingContext2D,g:number[],helmet=true,night=false,id=0,cap?:HTMLImageElement,street=0,portrait=false,styleId=0){
 const suit=outfits[styleId-1];
 const dyes=suit?.slice(1,3).map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
 const {width:w,height:h}=c.canvas,frame=c.getImageData(0,0,w,h),d=frame.data;
 let top=h,bottom=0;
 for(let i=3;i<d.length;i+=4)if(d[i]>150){
  const y=Math.floor(i/(4*w));top=Math.min(top,y);bottom=y;
 }
 const size=bottom-top;
 if(size<12)return;
 let count=0,x=0,chest=0,n=0;
 for(let y=top;y<=top+size*.059;y++)for(let j=0;j<w;j++)if(d[(y*w+j)*4+3]>100){x+=j;count++}
 // Locate warm hand pixels outside the face in each source frame.
 const scale=Math.min(88/w,104/h);
 const anchors=[[52,47,23,49],[50,39,22,50],[53,41,28,47],[49,40,22,50],[50,41,35,48],[51,38,30,46],[53,44,37,48],[52,43,29,44],
 [58,40,34,51],[48,34,31,37],[46,37,28,40],[46,32,28,36],[62,47,39,37],[60,44,34,37],[53,35,41,41],[63,41,43,45],
 [64,39,44,49],[63,45,43,51],[58,41,41,45],[52,37,39,41],[61,37,42,41],[61,41,41,46],[43,35,32,41],[66,49,39,52],
 [63,44,43,44],[61,63,24,63],[43,32,31,38],[60,34,46,36],[61,36,49,42],[48,41,36,43],[46,38,32,39]][id];
 const hands:number[][]=[];
 if(g[2]||g[4]||g[5]){
  if(portrait&&anchors)hands.push(anchors.slice(0,2).map(n=>n/scale),anchors.slice(2).map(n=>n/scale));
  else{
   const step=Math.max(1,Math.floor(size/90));
   for(const side of [1,-1]){
    let best=0,point:number[]=[];
    for(let y=Math.floor(top+size*.23);y<top+size*.55;y+=step)for(let j=step*3;j<w-step*3;j+=step){
     const dist=side*(j-x/count)/size;
     if(dist<.055)continue;
     let hits=0;
     for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++){
      const i=((y+v*step)*w+j+u*step)*4;
      if(d[i+3]>150&&d[i]>105&&d[i]>d[i+1]*1.17&&d[i+1]>d[i+2]*1.09)hits++;
     }
     if(hits>=10&&hits*(1+dist*3)>best){best=hits*(1+dist*3);point=[j,y]}
    }
    hands.push(point);
   }
  }
 }

 for(let y=top;y<=bottom;y++)for(let j=0;j<w;j++){
  const i=(y*w+j)*4;
  if(d[i+3]<100)continue;
  const t=(y-top)/size;
  if(t>.31&&t<.42){chest+=j;n++}
  const shoe=((street&4)||g[3]||suit||night)&&t>.889,coat=((street&2)||g[1]||suit||night)&&t>.225&&t<.58;
  if(!shoe&&!coat)continue;
  const l=.27*d[i]+.59*d[i+1]+.14*d[i+2];
  if(shoe&&(street&4)){
   const white=l<13?l*3:Math.min(251,91+Math.sqrt(l)*13);
   d[i]=white-5;d[i+1]=white-4;d[i+2]=white;continue;
  }
  if(coat&&d[i]>85&&d[i]>d[i+1]*1.18&&d[i+1]>d[i+2])continue;
  if(coat&&(street&2)){
   const v=l*.48+6;
   d[i]=v*.69;d[i+1]=v*.83;d[i+2]=v*1.35;continue;
  }
  if(dyes){
   const stripe=styleId%3===0?Math.abs(t-.4+(j-w/2)/size*.48)<.031:styleId%3===1?t>.48&&t<.51:Math.abs(j-w*.5)<size*.018;
   const rgb=dyes[shoe||stripe||t>.55?1:0];
   for(let k=0;k<3;k++)d[i+k]=rgb[k]*Math.min(1.22,l/95)+Math.max(0,l-106)*.57;
   continue;
  }
  const tier=shoe?g[3]:g[1],trim=shoe?t>.967:t>.56;
  const mix=Math.min(1,l/48)*(shoe?1:Math.min(1,(t-.225)*35,(.58-t)*55));
  const shine=Math.max(0,l-174)*.88;
  const rgb=trim?[1.16,.94,.62]:night||tier===3?[1.52,.42,.49]:tier===2?[.6,1,1.52]:shoe?[.35,.72,1.04]:[.48,1.12,1.28];
  for(let k=0;k<3;k++)d[i+k]+=mix*(l*rgb[k]+shine*.7-d[i+k]);
 }
 c.putImageData(frame,0,0);
 if(suit&&n&&count){
  c.save();
  c.translate(chest/n,top+size*.35);c.scale(size/100,size/100);
  if(!(street&2)){
   c.globalCompositeOperation='source-atop';c.fillStyle=suit[2];c.font='900 8px sans-serif';c.textAlign='center';c.fillText(suit[3],2,2,12);
  }
  if(portrait&&styleId>=11&&styleId<=15){
   c.globalCompositeOperation='destination-over';
   for(const side of [-1,1]){
    c.save();c.scale(side,1);
    for(let i=0;i<6;i++){
     c.fillStyle=i%2?suit[1]:suit[2];c.strokeStyle='#191323';c.lineWidth=.85;
     c.beginPath();c.moveTo(1,5);c.quadraticCurveTo(14,-6,32-i*2,-28+i*7);
     c.quadraticCurveTo(30-i*2,-5+i*4,2,15);c.closePath();c.fill();c.stroke();
    }
    c.restore();
   }
  }else if(styleId>=16&&!(street&1)&&!g[0]){
   c.translate((x/count-chest/n)*100/size,-33);
   for(const side of [-1,1]){
    c.save();c.scale(side,1);c.fillStyle=suit[2];c.strokeStyle='#181327';c.lineWidth=.9;
    c.beginPath();
    if(styleId===17||styleId===18){c.moveTo(2,0);c.lineTo(9,-7);c.lineTo(9,4)}
    else{c.ellipse(6,-2,3,styleId===19?7:3,.2,0,Math.PI*2)}
    c.closePath();c.fill();c.stroke();
    if(styleId===16||styleId===20){c.fillStyle='#182234';c.fillRect(5,-3,2,3)}
    c.restore();
   }
  }
  c.restore();
 }
 if((street&2)&&n){
  c.save();c.globalCompositeOperation='source-atop';c.fillStyle='#fff9ed';
  c.font='italic bold '+size*.082+'px serif';c.textAlign='center';
  c.fillText('LV',chest/n+size*.038,top+size*.39,size*.098);c.restore();
 }
 const metal=['','#ffcd73','#76eaff','#ff6338'];
 hands.forEach(([a,b],k)=>{
  if(a===undefined)return;
  c.save();c.translate(a,b);c.scale(size/100,size/100);
  if(!k&&g[4]){
   c.save();c.rotate(.36);c.fillStyle='#301d25';c.fillRect(-1.6,-21,3.2,34);
   c.fillStyle=metal[g[4]];c.fillRect(-1,-21,1,34);c.fillRect(-2,11,4,2);
   c.translate(0,-22);c.rotate(Math.PI/4);c.shadowColor=metal[g[4]];c.shadowBlur=size*.035;
   c.fillRect(-3,-3,6,6);c.fillStyle='#fff';c.fillRect(-2,-2,2,2);c.restore();
  }
  if(g[2]){
   const leather=c.createLinearGradient(-3,-5,2,5);
   ['#17131d',metal[g[2]],'#474252','#161324'].forEach((v,i)=>leather.addColorStop(i/3,v));
   c.fillStyle=leather;c.strokeStyle='#17121b';c.lineWidth=.8;
   c.beginPath();c.roundRect(-5,-5,10,10,3);c.fill();c.stroke();
   for(let j=-3;j<=3;j+=2)c.fillRect(j,-5,1.5,4);
   c.fillStyle=metal[g[2]];c.fillRect(-4,3,8,1);
  }
  if(!k&&g[5]){
   c.strokeStyle='#603312';c.lineWidth=3;c.beginPath();c.ellipse(1,-1,1.6,2.4,-.5,0,7);c.stroke();
   c.strokeStyle='#ffdc86';c.lineWidth=1.2;c.stroke();c.fillStyle=metal[g[5]];c.fillRect(0,-4,3,3);c.fillStyle='white';c.fillRect(0,-4,1,1);
  }
  c.restore();
 });
 if(!count||!cap?.naturalWidth)return;
 const width=size*(fit[id]??.195)*(id===23?1:1.16),mid=x/count;
 if(street&1){c.drawImage(cap,mid-width*.46,top-width*.16,width*1.31,width*.64);return}
 if(!helmet||!g[0])return;
 c.save();
 if(g[0]===2)c.filter='hue-rotate(175deg) saturate(1.35) brightness(1.18)';
 if(g[0]===3)c.filter='hue-rotate(-35deg) saturate(1.65)';
 c.drawImage(cap,mid-width*.5,top-width*.102,width,width*.665);
 c.restore();
}
