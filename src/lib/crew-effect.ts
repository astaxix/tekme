const art={
 doner:['..YYGGGRYY.','.YGRBRGGRGY','YBGRBBRGBBY','.YYBBBRBYY.','..YYYYYYY..','..WWWWWWW..','...WPRPW...','....WWW....','.....W.....'],
 bottle:['..YY..','..GG..','..GG..','.GGGG.','GGGGGG','GWWWWG','GWYYWG','GWWWWG','GGGGGG'],
 chair:['...WWWW....','..WWSSS....','..WSSKS....','...SSSS....','K.BBBB.....','K.BBBBSSS..','K.BBBB.....','KKKKKKKKK..','.WWWW..KK..','WK..KW.KK..','W.KK.W.KKKK','WK..KW..WW.','.WWWW...WW.'],
 jesus:['..YYYYY....','.Y.....Y...','..BBBBB....','..BSSKS....','..BSSSS....','..BBBBB....','.WWRWWWSSSS','SWWWRWW....','..WWWRW....','..WWWWR....','.WWWWWRW...','WWWWWWWRW..','.BB....BB..']
};
const colors:Record<string,string>={Y:'#ffce55',G:'#509940',R:'#d43328',B:'#713621',W:'#fff6df',P:'#e89b67',S:'#edab76',K:'#241e31'};
export function crewEffect(c:CanvasRenderingContext2D,k:string,t:number,x:number,y:number,target:number,d:number,locked:boolean){
 const u=Math.min(1,t*1.6),distance=(target-x)*d;
 c.save();c.translate(x,y);c.scale(d,1);c.globalAlpha=Math.min(1,(1-t)*6);
 if(k==='gas'){
  for(let i=0;i<24;i++){const a=i*2.4+t*3;c.fillStyle=i%2?'#b4d23588':'#67922888';c.beginPath();c.arc(Math.cos(a)*u*174,-130+Math.sin(a)*95-t*35,27+i%5*7,0,7);c.fill();}
 }else if(k==='joke'||k==='care'){
  if(locked){
   c.translate(distance,-165);
   for(let j=0;j<7;j++){c.fillStyle=k==='care'?'#ffefd8db':'#85e8ff99';c.save();c.rotate(j%2?.13:-.13);c.fillRect(-87,j*27-65,174,21);c.restore();}
   c.fillStyle=k==='care'?'#ef4236':'#fff';c.fillRect(-7,-12,14,54);c.fillRect(-27,8,54,14);
  }
  if(k==='joke'){c.translate(locked?-distance:0,locked?-184:-349);c.scale(d,1);c.font='bold 17px sans-serif';c.textAlign='center';c.fillStyle='#fff4cc';c.fillText('Was macht ein Keks unter einem Baum?',0,0);c.fillText('Krümel!',0,21);}
 }else if(k==='fury'){
  for(let i=0;i<4;i++){c.strokeStyle=i%2?'#ff7232':'#ffe49e';c.lineWidth=7;c.beginPath();c.ellipse(0,-210+i*30,188,47,.2,t*19+i,t*19+i+2);c.stroke();}
 }else{
  const summon=k==='chair'||k==='jesus',food=k==='eat'||k==='drink';
  const rows=k==='chair'?art.chair:k==='jesus'?art.jesus:k==='drink'?art.bottle:art.doner;
  const size=summon?18:8;
  if(summon)c.translate(-200+(distance+380)*t,-size*rows.length+5*Math.sin(t*35));
  else if(food){c.translate(56,-215-64*Math.sin(t*Math.PI));c.rotate(-1.3*Math.sin(t*Math.PI));}
  else {c.translate(110+(distance-110)*u,-194-93*Math.sin(u*Math.PI));c.rotate(t*12);if(u===1)c.globalAlpha*=Math.max(0,1-(t-.625)*9);}
  c.translate(-size*rows[0].length/2,summon?0:-size*rows.length/2);
  for(const border of [true,false])rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v!=='.'){const b=border?3:0;c.fillStyle=border?'#251726':colors[v];c.fillRect(i*size-b,j*size-b,size+2*b+.5,size+2*b+.5);}}));
 }
 c.restore();
}
