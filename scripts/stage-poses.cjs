const sharp=require('sharp'),fs=require('fs');
const svg=(body,w=400,h=320)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>
<linearGradient id="coat"><stop stop-color="#101221"/><stop offset=".42" stop-color="#39304a"/><stop offset="1" stop-color="#131220"/></linearGradient>
<linearGradient id="skin"><stop stop-color="#853d24"/><stop offset=".6" stop-color="#f5ae81"/><stop offset="1" stop-color="#b36b46"/></linearGradient>
</defs><g stroke="#211922" stroke-linejoin="round" stroke-width="3">${body}</g></svg>`);
function pose(i){
 const path=(d,f='url(#coat)')=>`<path d="${d}" fill="${f}"/>`;
 const line=(d,f,w)=>`<path d="${d}" stroke="${f}" fill="none" stroke-width="${w}" stroke-linecap="round"/>`;
 function limb(x,y,a,b,u,v,leg=false){
  function segment(x,y,a,b,r,lower){
   const h=Math.hypot(a-x,b-y),angle=Math.atan2(y-b,x-a)*180/Math.PI+90;
   return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${r/20} ${h/70})">`+
    path('M-17 72L-19 60L-16 56L-21 45L-20 23Q-25 -14 0 -15Q23 -14 20 21L17 38L21 48L17 53L19 62L15 76Z')+
    path('M-18 29L-12 8L-5 5L-9 35L-16 39L1 47L-13 45L-17 50L8 60L-17 55Z','#191522')+
    line('M-17 13L-13 1L-6 -4M-16 46L-4 51M-16 59L-7 61','#937688',2)+
    row(leg&&!lower?3:1,k=>`<g transform="translate(0 ${15+k*15})">`+path('M-21 0L20 -5V5L-20 11Z','#1c111d')+line('M-16 1L-3 0L-3 7L-15 9Z','#edcbb2',2)+row(3,j=>stud(3+j*6,3-j,1.6))+'</g>')+
    (leg&&lower?path('M-14 56L14 56L12 70L-12 70Z','#fff3df'):'')+'</g>';
  }
  return segment(x,y,a,b,leg?22:18,false)+segment(a,b,u,v,leg?17:15,true)+
   `<g transform="translate(${u} ${v})">`+(leg?
    path('M-15 -6L-2 -2L11 -7L23 1Q42 2 38 14L-15 14Z','#16121b')+line('M-12 9H33M14 2L25 5','#806975',2):
    path('M-16 7L-13 -8L-7 -16L8 -15L16 -9L15 3L8 12L-4 14Z','url(#skin)')+row(3,j=>line(`M3 ${j*5-9}l12 3`,'#8e4835',1.5))+line('M-10 -6L2 1L7 -2','#803729',3)+line('M-3 -13L8 -12','#ffddaa',2))+'</g>';
 }
 const stud=(x,y,r=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#b58068" stroke-width="1"/><circle cx="${x-1}" cy="${y-1}" r="${r*.74}" fill="#fff5e3" stroke="none"/>`;
 const row=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('');
 const tuck=i===3,walk=i===8,slide=i===4,flat=i===7;
 const legs=limb(189,165,...(i===2?[267,141,338,95]:tuck?[268,153,224,202]:slide?[213,219,206,270]:walk?[206,229,268,285]:flat?[215,226,194,290]:[242,225,249,290]),true)+limb(148,162,...(tuck?[97,162,136,208]:flat?[151,228,158,290]:slide?[127,235,68,282]:walk?[140,225,148,270]:[115,222,90,290]),true);
 const arm=limb(195,95,...(i===1?[272,90,349,86]:slide?[213,142,250,180]:i===5?[251,132,235,84]:i===6?[271,104,332,72]:flat?[215,142,218,191]:[239,137,245,80]));
 const torso=path('M110 87Q126 69 162 65L204 69Q225 74 223 97L211 118L204 149L215 183L186 175L169 163L122 185L134 141Z')+
 path('M159 82L199 83L197 150L173 152Z','#cdb5a8')+path('M149 72L203 68L199 105L171 101Z','#13101b')+
 path('M128 74Q153 96 162 163L179 159Q175 107 149 71Z','#342733')+
 path('M211 74L199 155L215 168L218 122Z','#131220')+
 path('M124 154L206 137L211 151L120 170Z','#1e1620')+
 row(15,k=>stud(124+k*5.8,161-k*1.14))+row(5,k=>stud(145+k*5.6,84+k*15,6))+
 row(8,k=>stud(209+k%2*4,89+k*8,1.8))+
 line('M127 79L152 72M182 119L192 112M174 135L190 131','#ffeaca',2)+
 path('M178 140L202 137L203 153L180 156Z','#c39474')+path('M183 144L197 141L197 150L184 151Z','#27202c');
 const curls=row(70,k=>{
  const a=k*.137,X=174+Math.cos(a)*(37+4*Math.sin(k*21)),Y=49-Math.sin(a)*38;
  return Y>52&&X>163?'':line(`M${X} ${Y}q-11 -7 -8 3t-3 13q10 6 8 15`,'#0e0a16',6)+line(`M${X-3} ${Y}q-8 0 -3 8t-6 10`,k%3?'#332431':'#665165',1.3);
 });
 const head='<g transform="translate(24 9) scale(.87)">'+
 path('M128 84Q117 48 140 21Q162 -2 193 8Q221 14 216 55L206 71L166 84Z','#0b0913')+curls+
 path('M156 33L173 17Q187 10 205 27L212 42L210 59L204 69L195 77L184 78L165 67L155 53Q144 52 146 41Q149 36 156 43Z','url(#skin)')+
 path('M157 39L160 56L179 73L165 66L157 54L151 50Z','#a95342')+
 line('M162 39Q174 30 186 41M196 40L204 35L210 39','#26151f',3)+
 path('M166 44Q176 37 185 44Q175 48 166 44ZM197 44Q204 38 209 44L201 46Z','#fff2dd')+
 line('M177 42L178 45M204 42L204 45','#28131c',4)+
 line('M191 42L195 52L191 55L185 53M167 50L178 51M203 50L208 49','#a45240',1.8)+
 line('M189 45L190 49M169 53L176 55M187 72L194 71','#ffd5a0',2)+
 path('M178 63Q191 56 201 62Q193 72 178 63Z','#81283a')+
 line('M182 62L197 62','#fff2df',2.4)+
 line('M147 40Q153 17 174 15Q193 3 210 25M154 29Q145 55 139 65','#130d19',8)+
 line('M182 13Q190 19 183 24T185 37M165 17Q175 24 171 33M155 30Q164 36 157 47T158 68','#170f1d',2.3)+'</g>';
 const near=limb(127,97,...(i===6?[73,121,53,170]:flat?[123,149,150,192]:slide?[67,118,40,153]:walk?[78,128,45,91]:[103,143,161,117]));
 const prop=i===5?line('M208 64L250 115','#171421',13)+'<circle cx="208" cy="64" r="12" fill="#9695a7"/>':'';
 return '<g transform="'+(flat?'translate(360 66) rotate(90)':'')+'">'+legs+'<g transform="'+(slide||walk?'rotate(-11 170 160)':'')+'">'+arm+torso+head+near+prop+'</g>'+'</g>';
}
(async()=>{
 const cells=Array.from({length:9},(_,i)=>({input:svg(pose(i)),left:i%3*400,top:Math.floor(i/3)*320}));
 for(const cell of cells){const pixels=await sharp(cell.input).resize(200,160).png().toBuffer();cell.input=await sharp(pixels).resize(400,320,{kernel:"nearest"}).png().toBuffer();}
 await sharp({create:{width:1200,height:960,channels:4,background:'#0000'}}).composite(cells).webp({lossless:true}).toFile('public/animation/crew22.webp');
 await sharp(cells[0].input).extract({left:56,top:0,width:239,height:320}).webp({lossless:true}).toFile('public/animation/card22.webp');
 fs.writeFileSync('src/lib/crew22.json',JSON.stringify({crew22:{src:'/animation/crew22.webp',width:1200,height:960,cols:3,rows:3,heightRef:301,frames:cells.map(({left:x,top:y},i)=>({x,y,w:400,h:320,anchor:i===7?200:170,baseline:i===7?313:i===3?230:306}))}}));
})();
