type Context=CanvasRenderingContext2D;

// Two presses of the atomizer. Each droplet keeps its own trajectory.
export function perfume(c:Context,x:number,y:number,dir:number,range:number,t:number,reduced:boolean){
 c.save();c.translate(x,y);c.scale(dir,1);
 const press=Math.max(0,Math.sin(Math.min(1,t/.42)*4*Math.PI));
 c.globalAlpha=Math.min(1,(1-t)*5,t*20);
 c.translate(0,-press*2);
 const glass=c.createLinearGradient(-18,0,18,0);
 ['#854068','#ffd1e1','#d44789','#ff94bb','#fff0e2'].forEach((col,i)=>glass.addColorStop(i/4,col));
 c.fillStyle=glass;c.strokeStyle='#4b243c';c.lineWidth=2;
 c.beginPath();c.roundRect(-18,-16,36,45,8);c.fill();c.stroke();
 c.fillStyle='#ffdc96';c.fillRect(-10,-23,20,8);c.fillRect(-6,-34+press*4,15,12);
 c.fillStyle='#421c3c';c.fillRect(6,-31+press*4,4,4);
 c.fillRect(-12,-5,24,17);c.fillStyle='#ffdfb4';c.fillRect(-7,1,14,2);
 c.fillStyle='#fff9';c.fillRect(-14,-10,2,29);
 const count=reduced?10:48;
 for(let i=0;i<count;i++){
  const u=(t-.21*(i%2)-(i%11)*.012)/.64;
  if(u<=0||u>=1)continue;
  const travel=1-(1-u)**3;
  const dx=12+range*travel*(.68+.38*Math.cos(17*i));
  const dy=-30+(Math.sin(i*2.4)*82-15)*travel-48*u*u;
  c.globalAlpha=Math.sin(Math.PI*u)**.65;
  c.fillStyle=['#fff9e6','#ffaecb','#d7c7ff'][i%3];
  c.beginPath();c.ellipse(dx,dy,1.3+(1-u)*(i%5+3),1.2+i%3,.4*Math.sin(i)+u,0,Math.PI*2);c.fill();
 }
 c.restore();
}

export function shard(c:Context,x:number,y:number,vx:number,vy:number,size:number,t:number,warm:boolean){
 const angle=Math.atan2(vy,vx)+(1-t)*Math.sin(size*9)*3;
 const dx=Math.cos(angle)*size,dy=Math.sin(angle)*size,len=1+3*t;
 c.fillStyle=warm?(size<3?'#fff5cf':'#f59051'):'#b2ecff';
 c.beginPath();c.moveTo(x+len*dx,y+len*dy);c.lineTo(x-dy,y+dx);
 c.lineTo(x-dx*1.6,y-dy*1.6);c.lineTo(x+.5*dy,y-.5*dx);c.closePath();
 c.fill();c.strokeStyle=warm?'#602b20aa':'#234358aa';c.lineWidth=.85;c.stroke();
}
