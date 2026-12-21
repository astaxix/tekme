const sharp=require('sharp'),fs=require('fs');
const svg=(body,w=400,h=320)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>
<linearGradient id="coat"><stop stop-color="#101221"/><stop offset=".42" stop-color="#464358"/><stop offset="1" stop-color="#131220"/></linearGradient>
<linearGradient id="skin"><stop stop-color="#853d24"/><stop offset=".6" stop-color="#f6b57d"/><stop offset="1" stop-color="#b36b46"/></linearGradient>
</defs><g stroke="#211922" stroke-linejoin="round" stroke-width="3">${body}</g></svg>`);
function pose(i){
 const path=(d,f='url(#coat)')=>`<path d="${d}" fill="${f}"/>`;
 const line=(d,f,w)=>`<path d="${d}" stroke="${f}" fill="none" stroke-width="${w}" stroke-linecap="round"/>`;
 function limb(x,y,a,b,u,v,leg=false){
  const d='M'+[x,y]+'L'+[a,b]+' '+[u,v];
  return line(d,'#211922',leg?45:37)+line(d,'url(#coat)',leg?39:31)+line(d,'#ccd7ff77',5)+(leg?
   line('M'+[a,b]+'L'+[u,v],'#241f23',33)+line('M'+[a,b]+'L'+[u,v],'#4b3935',19)+line('M'+[u,v]+'l23 5','#211922',23)+line('M'+[u,v]+'l20 4','#584641',7):
   `<g transform="translate(${u} ${v})">`+path('M-16 7L-12 -11L-3 -18L14 -14L18 0L12 12L2 15Z','url(#skin)')+line('M-9 -4L4 2L10 -3','#944b36',3)+'</g>');
 }
 const tuck=i===3,walk=i===8,slide=i===4,flat=i===7;
 const legs=limb(189,165,...(i===2?[267,141,338,95]:tuck?[268,153,224,202]:slide?[213,219,206,270]:walk?[206,229,268,292]:flat?[215,226,194,290]:[242,225,249,290]),true)+limb(148,162,...(tuck?[97,162,136,208]:flat?[151,228,158,290]:slide?[127,235,65,290]:walk?[140,225,148,270]:[115,222,90,290]),true);
 const arm=limb(195,95,...(i===1?[272,90,349,86]:slide?[213,142,250,180]:i===5?[251,132,235,84]:i===6?[271,104,332,72]:flat?[215,142,218,191]:[249,126,259,76]));
 const gems=Array.from({length:10},(_,i)=>`<circle cx="${127+i*8}" cy="${160-i*2.2}" r="3" fill="#fff3cd" stroke-width="1"/><circle cx="${138+i*5}" cy="${80+i*6}" r="3" fill="#d0e7ff" stroke-width="1"/>`).join('');
 const torso=path('M115 76L166 65L219 78L199 144L214 181L126 179L139 151Z')+path('M146 71L200 72L185 153Z','#e7e7fa')+path('M140 69L181 146L128 88ZM212 79L185 145L196 79Z','#161420')+path('M127 153L206 129L208 146L129 172Z','#282536')+gems;
 const curls=Array.from({length:35},(_,i)=>`<circle cx="${170+39*Math.cos(i*.12)}" cy="${52-35*Math.sin(i*.12)}" r="${10+i%6}" fill="#151221"/>`).join('');
 const head=curls+path('M151 27L207 20L211 42L219 51L211 54L207 68L195 77L173 69L150 49Z','url(#skin)')+path('M150 59Q126 12 172 9Q216 0 217 34Q198 12 171 38L164 63Z','#191522')+line('M172 40L189 43M202 42L210 38M181 46L185 46M204 46L207 46','#281722',3)+line('M196 43L199 54L193 54','#a4553a',2)+line('M184 61Q194 66 204 60','#8c323a',3)+line('M183 20Q201 23 189 33T196 48M161 22Q144 47 161 56T153 83','#121323',4);
 const near=limb(127,97,...(i===6?[73,121,53,170]:flat?[123,149,150,192]:slide?[67,118,40,153]:walk?[78,128,45,91]:[107,152,176,107]));
 const prop=i===5?line('M220 64L257 117','#171421',13)+'<circle cx="220" cy="64" r="13" fill="#9695a7"/>':'';
 return '<g transform="'+(flat?'translate(360 74) rotate(90)':'')+'">'+legs+'<g transform="'+(slide||walk?'rotate(-11 170 160)':'')+'">'+arm+torso+head+near+prop+'</g>'+'</g>';
}
(async()=>{
 const cells=Array.from({length:9},(_,i)=>({input:svg(pose(i)),left:i%3*400,top:Math.floor(i/3)*320}));
 await sharp({create:{width:1200,height:960,channels:4,background:'#0000'}}).composite(cells).webp({lossless:true}).toFile('public/animation/crew22.webp');
 await sharp(cells[0].input).extract({left:56,top:0,width:239,height:320}).webp({lossless:true}).toFile('public/animation/card22.webp');
 fs.writeFileSync('src/lib/crew22.json',JSON.stringify({crew22:{src:'/animation/crew22.webp',width:1200,height:960,cols:3,rows:3,heightRef:301,frames:cells.map(({left:x,top:y},i)=>({x,y,w:400,h:320,anchor:i===7?200:170,baseline:i===7?313:i===3?230:306}))}}));
})();
