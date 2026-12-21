const sharp=require('sharp');
const seq=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('');
function sprite(i){
 const eye=i===6?'#fa3':'#7b9f82';
 const limb=(d)=>['#1b1113','#936125','#d5aa45'].map((s,k)=>`<path d="${d}" stroke="${s}" fill="none" stroke-width="${23-7*k}" stroke-linecap="round"/>`).join('');
 const arm=i===1?'M263 178L315 157L392 154':i===4?'M256 178L310 135L383 96':i===5?'M253 166L333 197L370 65':i===6?'M253 155L326 147L352 38':'M256 163L311 195L343 122';
 return `<g transform="${i===7?'translate(403 9) rotate(90)':''}">
 ${limb(i===2?'M231 267L300 210L383 116L404 116':i===3||i===5?'M231 267L309 290L324 359L351 359':'M231 266L265 319L259 379L292 379')}
 ${limb(i===3||i===5?'M137 264L100 342L32 306L26 331':'M136 270L87 324L73 380L108 380')}
 ${limb(arm)}
 <path d="M92 195H285L270 274L99 279Z" fill="#613727"/><path d="M90 204H284L273 240H98Z" fill="#e1ceb1"/><path d="M99 243H270V255H98Z" fill="#251a19"/>
 <path d="M182 213H216L205 230L219 270L201 292L187 268L194 231Z" fill="#a02b25"/>
 <path d="M64 39Q68 7 110 20L154 16L192 26L248 16Q314 15 307 65L291 110L300 147L281 217L188 211L128 223L86 209L78 155L66 130L75 106Z" fill="url(#skin)"/>
 ${seq(34,k=>`<ellipse cx="${89+k*53%193}" cy="${41+k*31%157}" rx="${3+k%9}" ry="${3+k%7}" fill="#573713" stroke="#9e7126"/>`)}
 ${[149,244].map(x=>`<g transform="translate(${x} 94)">${seq(4,k=>`<ellipse rx="${55-5*k}" ry="${51-5*k}" fill="#815621" stroke="#563514"/>`)}<circle r="33" fill="#ccb792"/><circle r="19" cx="6" fill="${eye}"/><circle r="11" cx="6"/><circle cx="11" cy="-7" r="4" fill="white" stroke="none"/></g>`).join('')}
 <path fill="#211316" d="M112 190Q180 98 273 185Q253 ${i===6?255:185} 112 190Z"/>
 ${seq(8,k=>`<rect x="${131+k*15}" y="${146+(k-3.5)**2*1.7}" width="14" height="${k%3+14}" rx="4" fill="#bdad7b" stroke-width="2"/>`)}
 <path d="M180 96Q198 80 210 137Q196 170 178 140Z" fill="#ae7d37"/>
 ${limb(i===4?'M92 167L155 190L328 220':i===6?'M90 174L39 132L31 50':'M90 173L55 220L144 164')}
 ${i===5?'<ellipse cx="361" cy="57" rx="45" ry="48" stroke="#ff73a7" fill="url(#net)" stroke-width="9"/>':''}
 </g>`;
}
const data=`<svg width="1260" height="1260" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="skin"><stop stop-color="#ffe778"/><stop offset="1" stop-color="#a97723"/></radialGradient><pattern id="net" width="17" height="17" patternUnits="userSpaceOnUse"><path d="M0 0L17 17M17 0L0 17" stroke="white" stroke-width="2"/></pattern></defs>${seq(9,i=>`<g transform="translate(${i%3*420} ${Math.floor(i/3)*420})" stroke="#301c18" stroke-width="5">${sprite(i)}</g>`)}</svg>`;
sharp(Buffer.from(data)).resize(630).png().toBuffer().then(b=>sharp(b).resize(1260,1260,{kernel:'nearest'}).webp({lossless:true}).toFile('public/animation/crew23.webp'));
