// Hip height, knee height and center seam in local fighter coordinates.
// Sprites with dedicated run cycles use their own frames instead.
const stance:Record<number,[number,number,number]>={
 9:[133,77,0],10:[125,70,0],11:[128,70,0],12:[122,69,0],13:[123,68,0],
 15:[108,61,0],16:[95,53,0],17:[86,48,0],18:[98,54,0],21:[43,22,0],
 22:[114,64,0],24:[84,46,0],26:[129,74,0],27:[127,74,0],28:[125,71,0]
};

export function footwork(c:CanvasRenderingContext2D,id:number,phase:number,pace:number,draw:()=>void){
 const joints=stance[id];
 if(!joints||pace<.03){draw();return;}
 const [hip,knee,mid]=joints;
 const clip=(x:number,y:number,width:number,height:number)=>{
  c.beginPath();c.rect(x,y,width,height);c.clip();draw();
 };
 // The planted shoe moves opposite to travel while the other knee lifts.
 for(const side of [-1,1]){
  const swing=side*Math.sin(phase);
  const lift=Math.max(0,side*Math.cos(phase))*pace;
  const stride=pace*swing*Math.min(.24,23/hip);
  const x=side<0?mid-260:mid;
  c.save();
  c.translate(mid+side*54,-hip);
  c.rotate(stride-.13*lift);
  c.translate(-mid-side*54,hip);
  c.save();
  c.translate(mid+side*72,-knee);
  c.rotate(.31*lift-stride*.45);
  c.translate(-mid-side*72,knee-lift*Math.min(11,knee*.18));
  clip(x,-knee-14,260,knee+46);
  c.restore();
  clip(x,-hip-12,260,hip-knee+15);
  c.restore();
 }
 c.save();clip(-260,-460,520,460-hip);c.restore();
}
