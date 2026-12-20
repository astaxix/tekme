type C=CanvasRenderingContext2D;
const unit=(t:number)=>Math.max(0,Math.min(1,t));
function finger(c:C,x:number,y:number,angle:number){
 c.save();c.translate(x,y);c.rotate(angle);
 c.fillStyle='#492537';c.fillRect(-24,-10,44,20);c.fillRect(20,-7,5,14);
 c.fillStyle='#db8458';c.fillRect(-21,-7,41,14);c.fillRect(19,-4,4,8);
 c.fillStyle='#ffc38b';c.fillRect(-19,-7,36,9);
 c.fillStyle='#ffe2bd';c.fillRect(10,-6,9,6);
 c.fillStyle='#964637';c.fillRect(-6,-6,2,6);c.fillRect(-2,-5,2,4);
 c.restore();
}
// Negative time covers the windup, zero is the engine's contact frame.
export function thorsten(c:C,throwing:boolean,t:number,x:number,y:number,dir:number,range:number,dy:number){
 c.save();c.translate(x,y);c.scale(dir,1);
 if(throwing){
  const pull=unit((t+.42)/.19),flight=unit((t+.23)/.23);
  const px=62+pull*68+(range-130)*flight,py=-226-36*pull+(64+dy)*flight-62*Math.sin(Math.PI*flight);
  if(t<0){
   if(flight===0){
    c.fillStyle='#f0ae77';c.fillRect(39,-237,30,27);c.fillRect(px-24,py+4,20,16);
    c.strokeStyle='#ffdc96';c.lineWidth=3;c.beginPath();c.moveTo(64,-225);c.lineTo(px-20,py);c.stroke();
   }
   finger(c,px,py,flight*6.28-.35*(1-flight));
  }else if(t<.34){
   c.globalAlpha=1-t/.34;finger(c,px-160*t,py-350*t+1200*t*t,t*18);
   for(let j=0;j<8;j++){c.fillStyle=j%2?'#ffcd56':'#fff3cf';c.fillRect(px+Math.cos(j*.785)*t*410,py+Math.sin(j*.785)*t*410,8,7);}
  }
 }else{
  const end=unit((t+.27)/.27),start=unit(t/.25);
  for(let i=0;i<42;i++){
   const u=i/41;if(u<start||u>end)continue;
   const px=42+(range-42)*u,py=-278+(94+dy)*u-43*Math.sin(u*Math.PI)+5*Math.sin(i+t*42);
   const size=9+u*12+Math.sin(i*17+t*32)*4;
   c.fillStyle='#42201b';c.fillRect(px-size,py-size,size*2,size*2);
   c.fillStyle='#894321';c.fillRect(px-size+3,py-size+3,size*1.6,size*1.4);
   c.fillStyle='#d38a46';c.fillRect(px-4,py-size+3,7,4);
  }
  if(t>=0)for(let i=0;i<22;i++){
   c.globalAlpha=unit(1-t/.72);c.fillStyle=i%3?'#713617':'#b26a32';
   c.fillRect(range+Math.cos(i*13)*t*210,dy-184+Math.sin(i*31)*t*260+410*t*t,8+i%9,10+i%6);
  }
 }
 c.restore();
}
