import type {Player,World} from './engine';
export const signatures=[
 [['Kippe rauchen','Rauch verlangsamt den Gegner für 3 s'],['More trinken','8 s größer und 50 % stärker']],
 [['Einen bauen','Longpape rollen · +32 LP über Zeit'],['Bong rauchen','Riesenwolke · 46 Schaden und Rückstoß']],
 [['Affe kuscheln','Umarmung · +36 LP über Zeit'],['Auto rufen','Grauer Nissan Juke · 44 Schaden und Schleuderwurf']],
 [['Pausengang','Brotzeit im Gehen · +34 LP'],['Sifu','Unterricht · 2 s sitzen bleiben']],
 [['Rattenangriff','6 Ratten · je 6 Schaden'],['Mäuseangriff','10 Mäuse · je 4 Schaden']],
 [['Lena werfen','Baby-Puppe im hohen Bogen · 38 Schaden'],['Kippen rauchen','Zwei Kippen, eine Rauchwand · 40 Schaden']],
 [['Medizin','Spritze · +40 LP über Zeit'],['Gift','Giftspritze · 20 Schaden und 4 s Gift']],
 [['Der Mülltrenner','Tonne kippen · 5 Treffer à 7 Schaden'],['Bettis Liebling','Bettina hilft · +15 LP und 28 Schaden']]
];
signatures[9]=[['Knobisauce','28 Schaden · 3 s verlangsamt'],['Dönerspieß','42 Schaden · stößt zurück']];
signatures[12]=[['Jetski','Von hinten rammen · 44 Schaden'],['Falscher Tod','Täuschung und Konter · 46 Schaden']];
signatures[14]=[['Van rufen','24 Schaden · Gift und Verlangsamung'],['Guter Tag','Sonnenaura · 6 × 7 Schaden im Umkreis']];
signatures[17]=[['Metal Leute','Zwei Rocker · je 20 Schaden']];
signatures[18]=[['Aschenbecher','Drei Hiebe · je 13 Schaden']];
signatures[20]=[['Aktien kaufen','+36 LP über Zeit']];
signatures[30]=[['Nach Bingen','Rückfahrt · +45 LP bei Ankunft']];
export type Signature={key:number;start:number;x:number;dir:number;hits:number;pickup?:number};
export const countFor=(k:number)=>k===29?6:k===34?2:k===36?3:k===8?6:k===9?10:k===14?5:1;
export const impact=(k:number,i:number)=>k===24?1.03:k===25?1.07:k===28?1.29:k===29?.23+i*.24:k===34?.63+i*.44:k===36?.38+i*.4:(k===11?1.1:k===3?.85:.58)+i*.105;
export const healing=[0,0,32,0,36,0,34,0,0,0,0,0,40,0,0,15];
healing[40]=36;
healing[60]=45;
const damage:Record<number,number>={18:28,19:42,24:44,25:46,28:24,29:7,34:20,36:13};
export function advance(p:Player,q:Player,w:World,dt:number,min:number,max:number,strike:(p:Player,q:Player,n:number)=>void){
 const s=p.signature!;
 const k=s.key,t=w.time-s.start,n=countFor(k);
 const range=Math.abs(q.x-s.x);
 if(k===60&&t>=1.32&&!s.hits){p.hp=Math.min(p.maxHp??100,p.hp+45);s.hits++}
 if(k===24&&t>=.82&&!s.hits&&range<910){
  if(q.x+s.dir*135>max||q.x+s.dir*135<min)q.x=Math.max(min+135,Math.min(max-135,q.x));
  p.x=q.x+s.dir*135;p.facing=-s.dir;
 }
 if(k===28&&t>=.38&&t<1.29&&s.pickup===undefined&&range<560&&!q.input.block&&!q.vanUntil){
  s.pickup=q.x;q.vanUntil=w.time+1.29-t;q.stun=1.02;q.vx=q.vy=0;delete q.launch;
 }
 if(healing[k]&&k!==60){
  const portion=Math.min(dt,Math.max(0,1.6-t+dt));
  p.hp=Math.min(p.maxHp??100,p.hp+healing[k]*portion/1.6);
 }
 if(k===1&&t>=.48&&!s.hits){p.more=8;s.hits++}
 if(![1,2,4,6,12,40,60].includes(k)&&s.hits<n&&t>=impact(k,s.hits)){
  s.hits++;
  const distance=(q.x-s.x)*s.dir;
  const inRange=k===28?s.pickup!==undefined:k===29?Math.hypot(p.x-q.x,p.y-q.y)<355:
    distance>=-70&&distance<=(k===13?320:k===5?1500:[18,19,25,36].includes(k)?340:910);
  if(inRange&&q.hp>0){
   if(k===28){delete q.vanUntil;q.x=s.pickup!}

   const block=k!==28&&q.input.block;
   strike(p,q,(damage[k]??[18,0,0,46,0,44,0,16,6,4,38,40,0,20,7,28][k])*(block?.25:1));
   w.effects.push({id:w.tick*100+k,kind:'punch',x:q.x,y:450-q.y,t:.19,block});
   if(!block){
    if(k===18)q.slowUntil=w.time+3;
    if(k===28){q.poison=4;q.slowUntil=w.time+4;q.launch=s.dir*520;q.vy=380}
    if(k===24){q.launch=-s.dir*820;q.vy=420}
    if(k===19)q.launch=s.dir*510;
    if(k===13)q.poison=4;
    if(k===0||k===11)q.haze=3;
    if(k===7)q.seat=w.time+2;
    if(k===3||k===5||k===11){q.launch=s.dir*(k===5?940:660);q.vy=k===5?480:170}
    q.stun=Math.max(q.stun,n>1?.09:k===5?.65:.28);
   }
  }
 }
 if(t>=1.64)delete p.signature;
}
