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
export type Signature={key:number;start:number;x:number;dir:number;hits:number};
export const countFor=(k:number)=>k===8?6:k===9?10:k===14?5:1;
export const impact=(k:number,i:number)=>(k===11?1.1:k===3?.85:.58)+i*.105;
export const healing=[0,0,32,0,36,0,34,0,0,0,0,0,40,0,0,15];
export function advance(p:Player,q:Player,w:World,dt:number,strike:(p:Player,q:Player,n:number)=>void){
 const s=p.signature!;
 const k=s.key,t=w.time-s.start,n=countFor(k);
 if(healing[k]){
  const portion=Math.min(dt,Math.max(0,1.6-t+dt));
  p.hp=Math.min(p.maxHp??100,p.hp+healing[k]*portion/1.6);
 }
 if(k===1&&t>=.48&&!s.hits){p.more=8;s.hits++}
 if(![1,2,4,6,12].includes(k)&&s.hits<n&&t>=impact(k,s.hits)){
  s.hits++;
  const distance=(q.x-s.x)*s.dir;
  if(distance>=-70&&distance<=(k===13?320:k===5?1500:910)&&q.hp>0){
   const block=q.input.block;
   strike(p,q,[18,0,0,46,0,44,0,16,6,4,38,40,0,20,7,28][k]*(block?.25:1));
   w.effects.push({id:w.tick*100+k,kind:'punch',x:q.x,y:450-q.y,t:.19,block});
   if(!block){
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
