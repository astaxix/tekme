import type {Player} from './engine';
export function activate(id:number,p:Player,team:Player[],boss:Player,t:number){
 const heal=(q:Player,n:number)=>q.hp=Math.min(q.maxHp??100,q.hp+n);
 const pp=(q:Player,n:number)=>q.energy=Math.min(100,q.energy+n);
 const hit=(n:number)=>boss.hp=Math.max(0,boss.hp-n);
 const shield=(q:Player,n:number)=>q.tempHp=(q.tempHp??0)+n;
 const living=team.filter(q=>q.hp>0);
 switch(id){
 case 1:heal(p,40);break;
 case 2:heal(p,15);pp(p,20);break;
 case 3:pp(p,60);break;
 case 4:pp(p,30);p.hasteUntil=t+6;break;
 case 5:p.energy=100;break;
 case 6:living.forEach(q=>heal(q,18));break;
 case 7:shield(p,35);break;
 case 8:boss.frozenUntil=t+2;break;
 case 9:hit(25);break;
 case 10:hit(Math.abs(boss.x-p.x)<350?40:10);break;
 case 11:boss.energy=Math.max(0,boss.energy-60);break;
 case 12:p.hasteUntil=t+10;break;
 case 13:boss.slowUntil=t+8;break;
 case 14:hit(20);pp(p,20);break;
 case 15:living.forEach(q=>pp(q,30));break;
 case 16:living.forEach(q=>shield(q,18));break;
 case 17:boss.frozenUntil=t+1;hit(20);break;
 case 18:heal(p,20);shield(p,20);break;
 case 19:heal(p,Math.ceil((p.maxHp??100)*.3));break;
 case 20:living.forEach(q=>{heal(q,10);pp(q,15)});break;
 }
}
