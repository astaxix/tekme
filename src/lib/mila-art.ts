const mouse=[
 '                    00000               ',
 '                  00133310    000000    ',
 '                 012333310  00122210    ',
 '                 01223321 0012232210    ',
 '          000000001122221012222210     ',
 '       000122222222112222222221000      ',
 '      012223333322222222222222222000    ',
 '     01223333322222222222222242222100   ',
 '     0122332222222222222222245422222100 ',
 '  0000122222222222222222222222222222260 ',
 ' 06660012222222222222222222222223333100 ',
 '0600000012222222222222222333333331100   ',
 '00       0122333333333333333331000      ',
 '          001112111111111222100         ',
 '              0110000    01210          ',
 '               06660      06660         ',
];
const palette=['#261b2b','#493549','#7f6a82','#b6a2b3','#261725','#fff3e7','#cf90a9'];
export function drawMilaMouse(c:CanvasRenderingContext2D,air:number,time:number,reduced:boolean){
 c.save();c.translate(21,-5);c.rotate(reduced?0:-air*.33);
 const unit=3.0;
 for(let y=0;y<mouse.length;y++)for(let x=0;x<mouse[y].length;x++){
  const index=mouse[y].charAt(x);if(index===' ')continue;
  c.fillStyle=palette[Number(index)];c.fillRect((x-20)*unit,(y-mouse.length)*unit,unit+.12,unit+.12);
 }
 if(!reduced&&Math.abs(air)>.06){
  c.globalAlpha=.36;c.strokeStyle='#e2a8d1';c.lineWidth=2;c.lineCap='round';
  for(let i=0;i<3;i++){const y=-12-i*13;c.beginPath();c.moveTo(-57-i*5,y);c.lineTo(-96-i*7+(Math.sin(time*38+i)+1)*8,y+7);c.stroke();}
 }
 c.restore();
}
export function milaAura(c:CanvasRenderingContext2D,x:number,y:number,progress:number,reduced:boolean){
 const fade=Math.sin(progress*Math.PI);
 c.save();c.translate(x,y);
 for(let i=0;i<3;i++){
  const rx=50+progress*125-i*11,ry=rx*.24,h=reduced?-12:-12-i*progress*78;
  c.globalAlpha=fade*(.78-i*.17);c.strokeStyle=i===0?'#ffe9c4':'#e47eb9';c.lineWidth=4-i;
  c.beginPath();c.ellipse(0,h,rx,ry,0,Math.PI*.08,Math.PI*1.93);c.stroke();
 }
 c.restore();
}
export function milaGaze(c:CanvasRenderingContext2D,sx:number,sy:number,tx:number,ty:number,progress:number,locked:boolean,direction:number,reduced:boolean){
 const pulse=Math.max(0,1-progress*(locked?6:1.55));
 c.save();
 c.globalAlpha=.6*pulse;c.strokeStyle='#a4e8ff';c.lineWidth=3;
 c.beginPath();c.moveTo(sx+direction*32,sy);c.quadraticCurveTo(sx+(tx-sx)*.6,ty-22,tx,ty);c.stroke();
 c.globalAlpha=pulse;c.fillStyle='#e0f9ff';c.translate(sx+direction*28,sy);
 c.beginPath();c.moveTo(-22,0);c.lineTo(-5,-4);c.lineTo(0,-14);c.lineTo(5,-4);c.lineTo(22,0);c.lineTo(5,4);c.lineTo(0,14);c.lineTo(-5,4);c.closePath();c.fill();
 c.restore();
 if(!reduced&&pulse>0){c.save();c.globalAlpha=.4*pulse;c.strokeStyle='#ecfaff';c.lineWidth=2;c.beginPath();c.arc(tx,ty,24+55*(1-pulse),0,Math.PI*2);c.stroke();c.restore();}
}
export function milaIce(c:CanvasRenderingContext2D,x:number,y:number,seconds:number,grow:number,reduced:boolean){
 c.save();c.translate(x,y);c.scale(grow,grow);
 const fade=Math.min(1,seconds*7),shards=[[-84,-9,-103,-147,-78,-268,-35,-337,19,-347,87,-278,103,-139,79,-9],[-82,-12,-103,-147,-60,-157,-43,-43],[-43,-43,-60,-157,-20,-216,12,-139],[-20,-216,-35,-337,19,-347,48,-272],[-20,-216,48,-272,72,-197,12,-139],[12,-139,72,-197,103,-139,72,-51]];
 for(let i=0;i<shards.length;i++){
  const a=shards[i];c.beginPath();c.moveTo(a[0],a[1]);for(let k=2;k<a.length;k+=2)c.lineTo(a[k],a[k+1]);c.closePath();
  c.globalAlpha=fade*(i===0?.19:i%2?.13:.24);c.fillStyle=i%2?'#67c2ff':'#bdeeff';c.fill();
  c.globalAlpha=fade*(i===0?.76:.36);c.strokeStyle='#c2f4ff';c.lineWidth=i===0?3:1.6;c.stroke();
 }
 c.globalAlpha=fade;c.fillStyle='#c7f5ff';c.textAlign='center';c.font='800 16px Tekme, sans-serif';c.fillText(seconds.toFixed(1)+' S',0,-361);
 if(!reduced&&seconds<.24){c.globalAlpha=(.24-seconds)*2;c.strokeStyle='#edfbff';c.lineWidth=2;c.beginPath();c.ellipse(0,-5,92+(1-fade)*43,11,0,0,Math.PI*2);c.stroke();}
 c.restore();
}
