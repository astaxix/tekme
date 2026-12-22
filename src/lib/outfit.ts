// Bake each outfit into the opaque pixels of its animation frame once.
export function dress(c:CanvasRenderingContext2D,g:number[],helmet=true,night=false){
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
  if(t<.055){x+=j;count++}
  const shoe=(g[3]||night)&&t>.885,coat=(g[1]||night)&&t>.235&&t<.58;
  if(!shoe&&!coat)continue;
  const l=(d[i]+d[i+1]+d[i+2])/3;
  if(coat&&d[i]>95&&d[i]>d[i+1]*1.18&&d[i+1]>d[i+2])continue;
  const trim=shoe?t>.965:t>.55;
  if(night&&!trim){
   d[i]=l*1.35+38;d[i+1]=l*.36;d[i+2]=l*.52+9;continue;
  }
  d[i]=trim?l*1.25+42:l*.48;
  d[i+1]=trim?l*.86+26:l*.97+18;
  d[i+2]=trim?l*.47:l*1.2+32;
 }
 c.putImageData(frame,0,0);
 if(!helmet||!g[0]||!count)return;
 c.save();c.translate(x/count,top);c.scale(size/220,size/220);
 c.lineWidth=2;c.strokeStyle='#101727';
 const steel=c.createLinearGradient(-24,0,24,0);
 ['#28314c','#769dc4','#d4f5ff','#577ca1','#1c2b43'].forEach((a,i)=>steel.addColorStop(i/4,a));
 c.fillStyle=steel;c.beginPath();c.moveTo(-23,23);c.lineTo(-23,9);c.bezierCurveTo(-22,-18,20,-18,23,9);c.lineTo(-12,13);c.lineTo(-15,26);c.closePath();c.fill();c.stroke();
 c.fillStyle='#ffcb70';c.beginPath();c.moveTo(-24,8);c.lineTo(23,5);c.lineTo(25,10);c.lineTo(-24,14);c.closePath();c.fill();c.stroke();
 c.fillStyle='#9ffaff';c.beginPath();c.arc(4,8,4,0,7);c.fill();c.stroke();c.restore();
}
