import {blankInput,createWorld,enemy,sanitizeInput,step,type World} from './engine';
import {FIGHTERS} from './fighters';
import type {ArenaId} from './arenas';

export const sites=[
 {id:'bahnhof',name:'Bahnhof',x:315,y:798,boss:10,item:'Schaffnermütze',title:'Der letzte Zug',story:'Der Fahrplan zeigt nur noch 03:17. Besiege die Wache und sichere die erste Spur des verschwundenen Zugs.'},
 {id:'schule',name:'Grundschule',x:374,y:445,boss:7,item:'Kreidestaub',title:'Die stumme Glocke',story:'Die Uhr steht still. Hinter dem Schultor verteidigt ein Wächter den zweiten Teil des Fahrplans.'},
 {id:'express',name:'Express Döner',x:650,y:621,boss:9,item:'Feuersauce',title:'Mit alles?',story:'Ein Kurier hat den letzten Teil der Route in einer Bestellung versteckt. Gewinne das Duell vor dem Imbiss.'},
 {id:'venezia',name:'Eiscafé Venezia',x:860,y:534,boss:8,item:'Frostherz',title:'Eiskalt erwischt',story:'Das Kühlhaus friert die Stadt ein. Kämpfe dich durch drei Räume und schalte den Eisvorrat frei.'},
 {id:'villa',name:'Villa',x:741,y:327,boss:3,item:'Wappenring',title:'Die Nachtwache',story:'Aus den Rundfenstern blinkt ein Notsignal. Überwinde die drei Wächter der Villa.'},
 {id:'igs',name:'IGS',x:1195,y:797,boss:2,item:'Teamabzeichen',title:'Die Schulhof-Liga',story:'Drei Gegner, ein Pokal. Gewinne das Turnier am Klettergerüst und hol dir das Teamabzeichen.'},
 {id:'casino',name:'Casino Fun',x:1240,y:370,boss:11,item:'Goldener Chip',title:'Tresor 777',story:'Drei goldene Schlüssel öffnen den Tresor. Im Inneren lauert die Jackpot-Crew.'},
 {id:'asia',name:'Asia Bistro',x:1310,y:557,boss:17,item:'Drachenschuppe',title:'Der goldene Drache',story:'Die drei Fragmente zeigen auf das Bistro. Der letzte Wächter hält die Zeit an. Bring die Bahnhofsuhr wieder zum Laufen!'}
] as const;
export const keys=[{x:520,y:226,name:'Weinberg'},{x:985,y:210,name:'Kirche'},{x:831,y:924,name:'Freibad'}];
export type Save={fighter:number;xp:Record<number,number>;coins:number;x:number;y:number;done:number[];keys:number[];job:number;wins:number;claims:string[];boost:number};
export function starter(fighter:number):Save{return {fighter,xp:{[fighter]:0},coins:0,x:352,y:856,done:[],keys:[],job:0,wins:0,claims:[],boost:0}}
export const level=(xp:number)=>Math.min(100,1+Math.floor(xp/150));
export const price=(id:number)=>300+100*(id%4);
export function locked(s:Save,i:number){
 if(i===6&&s.keys.length<3)return 'Erkunde die drei goldenen Schlüssel auf der Karte.';
 if(i===7&&![0,1,2].every(n=>s.done.includes(n)))return 'Sammle die Fahrplanstücke am Bahnhof, an der Grundschule und bei Express.';
 return '';
}
export function earn(s:Save,xp:number,coins:number){
 return {...s,coins:s.coins+coins,xp:{...s.xp,[s.fighter]:Math.min(14850,s.xp[s.fighter]+xp)}};
}
export function reward(s:Save,id:string,site:number,wave:number){
 if(s.claims.includes(id))return s;
 const final=wave===waves(site);
 const first=final&&!s.done.includes(site);
 const next=earn(s,first?200:80,first?180:60);
 return {...next,claims:[...s.claims.slice(-49),id],wins:s.wins+1,done:first?[...s.done,site]:s.done};
}
export const waves=(site:number)=>site<3?1:3;
export type Member={id:string;name:string;fighter:number;level:number;x:number;y:number;last:number;ready:boolean};
export type Encounter={id:string;site:number;wave:number;ids:string[];world:World;max:number;at:number};
export type Party={loot?:{id:string;site:number;wave:number;ids:string[]}[];members:Member[];battle?:Encounter};
export function encounter(members:Member[],site:number,wave:number,id:string,now:number):Encounter{
 const location=sites[site],final=wave===waves(site);
 const boss=final?location.boss:(site*3+wave)%10;
 const w=createWorld(members[0].fighter,boss);
 const foe=w.players[1];
 w.partySize=members.length;w.arena=location.id as ArenaId;
 w.players.splice(0,1,...members.map((m,i)=>{
  const p=createWorld(m.fighter,boss).players[0];
  p.x=740+i*155;p.hp=p.maxHp=100+Math.min(120,(m.level-1)*5);p.energy=50;
  return p;
 }));
 foe.x=1680;foe.hp=foe.maxHp=Math.round((75+site*7+(final?30:0))*(1+(members.length-1)*.68));
 foe.energy=final?50:0;
 w.phaseTime=1.5;
 return {id,site,wave,ids:members.map(m=>m.id),world:w,max:foe.hp,at:now};
}
export function simulate(b:Encounter,dt:number){
 const w=b.world,n=w.partySize!,boss=w.players[n];
 if(w.phase==='over')return;
 const target=w.players[enemy(w,n)],dx=target.x-boss.x,dist=Math.abs(dx);
 const input=blankInput();
 if(target.y>boss.y+200)input.up=true;
 if(boss.base&&target.y<boss.y-200)input.down=true;
 else if(dist>148){input.right=dx>0;input.left=dx<0;}
 const cycle=w.time%1.35;
 if(cycle<.32){
  if(boss.energy>=50&&w.time>2)input.special=true;
  else if(dist<200){if(Math.floor(w.time/1.35)%2)input.punch=true;else input.kick=true;}
 }
 boss.input=input;
 step(w,dt);
}
export function leave(room:Party,id:string){
 room.members=room.members.filter(m=>m.id!==id);
 const b=room.battle;
 if(b){
  const i=b.ids.indexOf(id);
  if(i>=0){b.world.players[i].hp=0;b.world.players[i].input=blankInput();}
 }
}
export function update(room:Party,id:string,cmd:Record<string,unknown>,now:number,nonce:string){
 for(const m of room.members)if(now-m.last>35000)leave(room,m.id);
 const member=room.members.find(m=>m.id===id);
 if(cmd.op==='join'){
  if(room.members.length>=4||room.battle||member)throw Error('Gruppe voll oder im Kampf.');
  room.members.push(readMember(cmd,id,now));return;
 }
 if(!member)throw Error('Gruppe verlassen. Dein Spielstand bleibt erhalten.');
 if(cmd.op==='leave'){leave(room,id);return;}
 member.last=now;
 const b=room.battle;
 if(!b)Object.assign(member,readMember(cmd,id,now),{ready:cmd.ready===true});
 if(b){
  const slot=b.ids.indexOf(id);
  const input=sanitizeInput(cmd.input);
  for(const k of ['heal','power','ammo','sword','halo'] as const)input[k]=false;
  if(slot>=0)b.world.players[slot].input=input;
  for(const m of room.members)if(now-m.last>650)b.world.players[b.ids.indexOf(m.id)].input=blankInput();
  const elapsed=Math.max(0,Math.min(400,now-b.at));
  const frames=Math.floor(elapsed*60/1000);
  for(let i=0;i<frames;i++)simulate(b,1/60);
  b.at=Math.max(b.at,now-(elapsed-frames*1000/60));
  if(b.world.phase==="over"&&b.world.winner===0&&room.loot?.at(-1)?.id!==b.id){
   room.loot=[...(room.loot??[]).slice(-9),{id:b.id,site:b.site,wave:b.wave,ids:room.members.map(m=>m.id)}];
  }
 }
 if(room.members[0].id!==id)return;
 if(cmd.op==='start'&&!b&&room.members.every((m,i)=>!i||m.ready)){
  const site=Number(cmd.site);
  if(Number.isInteger(site)&&sites[site])room.battle=encounter(room.members,site,1,nonce,now);
 }
 if(b&&cmd.battle===b.id&&b.world.phase==='over'){
  if(cmd.op==='next'&&b.world.winner===0&&b.wave<waves(b.site))room.battle=encounter(room.members,b.site,b.wave+1,nonce,now);
  else if(cmd.op==='back'){delete room.battle;room.members.forEach(m=>m.ready=false);}
 }
}
function readMember(cmd:Record<string,unknown>,id:string,last:number):Member{
 const number=(v:unknown,max:number)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)));
 const fighter=number(cmd.fighter,FIGHTERS.length-1);
 return {id,last,fighter,name:String(cmd.name||FIGHTERS[fighter].name).slice(0,16),level:Math.max(1,number(cmd.level,100)),x:number(cmd.x,1650),y:number(cmd.y,1100),ready:false};
}
