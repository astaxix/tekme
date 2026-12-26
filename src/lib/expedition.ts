import {normalize,crowned,hasSet,type Build} from './world-build';
import {hurt,blankInput,createWorld,enemy,sanitizeInput,step,type World} from './engine';
import {FIGHTERS} from './fighters';
import type {ArenaId} from './arenas';

import {routes} from './bahnhofstrasse';
import {routeProps} from './world-props';
import {activate} from './extras';
export type Mode='world'|'normal'|'raid'|'daily'|'endless'|'roam';
export const today=()=>Math.floor(Date.now()/86400000);
export const talents=['Vitalität · mehr LP','Fokus · mehr Startenergie','Regeneration · Heilung'];
export const difficulties=['Normal','Schwer','Episch','Albtraum'];
export const sites=[
 {id:'bahnhof',name:'Bahnhof',x:315,y:798,boss:26,item:'Schaffnermütze',title:'Der letzte Zug',story:'Folge der Bahnhofstraße bis zum Netto. Springe auf Hindernisse, sammle Energie und stelle Deno am Eingang.'},
 {id:'schule',name:'Grundschule',x:374,y:445,boss:30,item:'Kreidestaub',title:'Die zweite Glocke',story:'Folge dem Schulweg vom Netto bis zur Elisabethenstraße. Ayla wartet hinter dem Kreisel.'},
 {id:'express',name:'Express Döner',x:650,y:621,boss:9,item:'Feuersauce',title:'Eine Bestellung für zwei',story:'Starte an der Grundschule und folge der Kirchgasse zum Express Döner. Chengiz hat einen Bon für dich.'},
 {id:'venezia',name:'Eiscafé Venezia',x:860,y:534,boss:10,item:'Frostherz',title:'Eiskalt erwischt',story:'Das Kühlhaus friert die Stadt ein. Kämpfe dich durch drei Räume und schalte den Eisvorrat frei.'},
 {id:'villa',name:'Villa',x:741,y:327,boss:6,item:'Wappenring',title:'Die Nachtwache',story:'Aus den Rundfenstern blinkt ein Notsignal. Überwinde die drei Wächter der Villa.'},
 {id:'igs',name:'IGS',x:1195,y:797,boss:20,item:'Teamabzeichen',title:'Die Schulhof-Liga',story:'Drei Gegner, ein Pokal. Gewinne das Turnier am Klettergerüst und hol dir das Teamabzeichen.'},
 {id:'casino',name:'Casino Fun',x:1240,y:370,boss:1,item:'Goldener Chip',title:'Tresor 777',story:'Drei goldene Schlüssel öffnen den Tresor. Im Inneren lauert die Jackpot-Crew.'},
 {id:'asia',name:'Asia Bistro',x:1310,y:557,boss:11,item:'Drachenschuppe',title:'Der goldene Drache',story:'Die drei Fragmente zeigen auf das Bistro. Mike hält die Zeit an. Bring die Bahnhofsuhr wieder zum Laufen!'},
 {id:'halle',name:'Wißberghalle',x:0,y:0,boss:10,item:'Siegerband',title:'Unter der Tribüne',story:'Vom alten Hof geht es zurück zur Stettiner Straße. Kämpfe dich an der Elisabethenschule vorbei bis zur Wißberghalle.'},
 {id:'hood',name:'Alte Hood',x:0,y:0,boss:5,item:'Hausschlüssel',title:'Zurück im Hof',story:'Überquere die Hofstraße und folge der Genlisstraße bis zum großen Baum. Karin wartet in der Alten Hood.'},
 {id:'morchel',name:'Autohaus Morchel',x:0,y:0,boss:2,item:'Zündkerze',title:'Volle Drehzahl',story:'Ein Motor heult auf. Kämpfe dich am Showroom vorbei und fordere Florian heraus.'},
 {id:'mainz',name:'Mainz Hauptbahnhof',x:0,y:0,boss:10,item:'Messingfahrkarte',title:'Gleis null',story:'Der Zug aus Sprendlingen rollt in Mainz ein. Die Bahnhofsuhr zeigt wieder 03:17. Hinter der Gleiswache liegt eine Fahrkarte ohne Ziel.'},
 {id:'hbf2',name:'Mainz Hbf 2.0',x:0,y:0,boss:1,item:'Streckenplan',title:'Die letzte Linie',story:'Du hältst die Fahrkarte unter das Glasdach an der Alicenstraße. Im Licht erscheint eine Linie zum Schillerplatz. Der Zeitdieb will den Plan zurück.'},
 {id:'schiller',name:'Schillerplatz',x:0,y:0,boss:4,item:'Bronzemaske',title:'Das Gesicht im Brunnen',story:'Eine Maske am Fastnachtsbrunnen bewegt sich gegen den Takt der Uhr. Besiege ihre Wächterin und folge dem Klang unter die Kupferbergterrasse.'},
 {id:'kupfer',name:'Kupferbergterrasse',x:0,y:0,boss:3,item:'Kupferschlüssel',title:'Das dreizehnte Tor',story:'Die Bronzemaske passt in die Tür unter den Arkaden. Der Kellermeister bewacht das letzte Zahnrad. Hol es zurück und bring die Mainzer Uhren wieder in Gang.'},
 {id:'elisabeth',name:'Elisabethenstraße',x:0,y:0,boss:5,item:'Mannschaftsfoto',title:'Die Rückseite',story:'Karin erkennt das Foto. Bevor sie dir die Markierung auf der Rückseite zeigt, fordert sie dich auf dem Parkplatz heraus.'},
 {id:'rewe',name:'REWE Sprendlingen',x:0,y:0,boss:0,item:'Kassenbon',title:'Ladenschluss',story:'Auf dem letzten Bon steht die Abfahrtszeit. Deno wartet mit dem Beleg zwischen den parkenden Autos.'},
 {id:'sprendlingen',name:'Marktplatz Sprendlingen',x:0,y:0,boss:18,item:'Marktmünze',title:'Die letzte Münze',story:'Karin Ritter hat die Münze gefunden, mit der sich das alte Schließfach öffnen lässt. Sie fordert dich vor dem Rathaus heraus.'},
 {id:'salon',name:'Wohnzimmer',x:0,y:0,boss:13,item:'Fernbedienung',title:'Sendepause',story:'Auf dem Fernseher läuft eine Aufnahme vom Bahnsteig. Christoph hält den Film kurz vor dem entscheidenden Moment an.'},
 {id:'bathroom',name:'Badezimmer',x:0,y:0,boss:6,item:'Taschenspiegel',title:'Spiegelschrift',story:'Im beschlagenen Spiegel erscheint eine Nummer. Bettina stellt sich dir in den Weg.'},
 {id:'bahnhof',name:'Zug nach Mainz',x:0,y:0,boss:26,item:'Zugticket',title:'Abfahrt nach Mainz',story:'Bei einem kurzen Halt versperrt Jason die Tür zum letzten Wagen. Besiege ihn, bevor der Zug weiterfährt.'},
 {id:'mcmainz',name:'McDonald’s Mainz',x:0,y:0,boss:0,item:'Bestellbon',title:'Bestellung 317',story:'Um 03:19 springt die Anzeige zurück auf 317. Deno filmt die letzte Nachricht deiner Schwester. Gewinne das Duell vor dem Eingang und hol dir den Bon mit ihrem Treffpunkt.'},
 {id:'villa',name:'Döner → Villa',x:0,y:0,boss:6,item:'Haustürcode',title:'Die Adresse auf dem Bon',story:'Folge der Spur vom Express über den Marktplatz zur Villa. Bettina bewacht den Briefkasten mit dem nächsten Hinweis.'},
 {id:'igs',name:'Villa → IGS',x:0,y:0,boss:20,item:'Hofplan',title:'Durch die Gassen',story:'Lauf durch die Lettengasse und am Spielplatz vorbei. Biege hinter den Gärten in die Hofstraße ein und hol dir am Schultor den Hofplan.'},
] as const;
export const trainSite=20;
export const foes=sites.map(({boss},i)=>['Gleiswache','Der Zeitdieb','Maskenkönigin','Der Kellermeister'][i-11]??FIGHTERS[boss].name);
export const keys=[{x:520,y:226,name:'Weinberg'},{x:985,y:210,name:'Kirche'},{x:831,y:924,name:'Freibad'}];
export type Save={races?:Record<number,number>;finds?:[number,number];town?:[number,number];styles?:number;supplies?:number;streetOwned?:number;routeVersion?:number;step?:number;mainz?:boolean;bought?:number[];loadouts?:Record<number,Build>;colors?:Record<number,number>;paths?:Record<number,number>;skills?:Record<number,number>;worldDay?:number;ranked?:boolean;relics?:number[];equipped?:Record<number,number>;raidWeek?:number;talents?:Record<number,number>;daily?:number;best?:number;fighter:number;xp:Record<number,number>;coins:number;x:number;y:number;done:number[];keys:number[];job:number;wins:number;claims:string[];boost:number};
export const journey=[0,1,2,22,23,9,8,10,trainSite,11,12,13,14,21];
export function journeyStep(s:Save){
 if(s.step!==undefined){
  // The train and Mainz retain their positions. Resume older local runs at the first new leg.
  if((s.routeVersion??1)<2&&s.step>5)return s.step+1;
  if((s.routeVersion??1)<4&&s.step>=2&&s.step<7)return s.done.includes(2)?3:2;
  return s.step;
 }
 // Older saves have only a list of first clears. Keep the train interlude.
 const missing=journey.findIndex(i=>!s.done.includes(i));
 return missing<0?journey.length:missing;
}
export function starter(fighter:number):Save{return {fighter,xp:{[fighter]:0},coins:0,x:352,y:856,done:[],keys:[],job:0,wins:0,claims:[],boost:0}}
export const level=(xp:number)=>Math.min(100,1+Math.floor(xp/150));
export const price=(id:number)=>300+100*(id%4);
export function locked(s:Save,i:number){
 if(i===6&&s.keys.length<3)return 'Hol dir die drei goldenen Schlüssel unter Aufträge.';
 if(i===7&&![0,1,2].every(n=>s.done.includes(n)))return 'Sammle die Fahrplanstücke am Bahnhof, an der Grundschule und bei Express.';
 return '';
}
export function earn(s:Save,xp:number,coins:number){
 return {...s,coins:s.coins+coins,xp:{...s.xp,[s.fighter]:Math.min(14850,s.xp[s.fighter]+xp)}};
}
export const grades=['Gewöhnlich','Ungewöhnlich','Selten','Episch','Legendär','Mythisch'];
export const relics=['Alte Taschenuhr','Schulglocke','Feuerring','Kristallherz','Schattenkrone','Sprendlinger Siegel'];
export const week=()=>Math.floor((today()+3)/7);
export function treasure(id:string,difficulty:number,mode:Mode){
 const roll=Array.from(id).reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))>>>0,17)%100;
 return Math.min(5,(roll<2?5:roll<7?4:roll<16?3:roll<32?2:roll<55?1:0)+difficulty+(mode==='raid'?1:0));
}
export function reward(s:Save,id:string,site:number,wave:number,mode:Mode="normal",difficulty=0){
 if(s.claims.includes(id))return s;
 const final=mode==="normal"&&wave===waves(site);
 const first=final&&!s.done.includes(site);
 const raid=mode==='raid'&&wave===5&&s.raidWeek!==week();
 const bonus=mode==='world'&&s.worldDay!==today()?350:raid?500:mode==='daily'&&s.daily!==today()?200:0;
 const factor=1+difficulty*.5+(mode==='raid'?1:0);
 const next=earn(s,(first?200:80)*factor,bonus+(first?180:60)*factor);
 if(mode==="world")next.worldDay=today();
 if(raid)next.raidWeek=week();
 const grade=treasure(id,difficulty,mode);
 next.relics=[...new Set([...(s.relics??[]),grade])];
 if(s.relics?.includes(grade))next.coins+=10*(grade+1);
 if(mode==='daily')next.daily=today();
 if(mode==='endless')next.best=Math.max(s.best||0,wave);
 const step=journeyStep(s);
 let nextStep=step;
 if(final&&journey[step]===site){
  nextStep++;
 }
 return {...next,routeVersion:4,step:nextStep,claims:[...s.claims.slice(-49),id],wins:s.wins+1,done:first?[...s.done,site]:s.done};
}
export const waves=(site:number,mode:Mode="normal")=>mode==="daily"||mode==="world"||mode==="roam"?1:mode==="raid"?5:mode==="endless"?Infinity:site<3||site>=15||(site>=7&&site<=10)?1:3;
export type Member={build?:Build;color?:number;path?:number;skill?:number;relic?:number;talent?:number;id:string;name:string;fighter:number;level:number;x:number;y:number;last:number;ready:boolean;solo?:boolean;ride?:boolean};
export type Encounter={loaded?:string[];waitSince?:number;used?:number[];useTime?:Record<number,number>;strikes:number;hits:{x:number;y:number;at:number;amount:number;crit:boolean}[];builds:{rank:number;skill:number;path:number;color:number}[];attack?:{lanes:number[];radius:number;at:number;hit?:boolean};next?:number;left?:number[];revived?:number[];rescue?:number;combo?:number;mode:Mode;difficulty:number;id:string;site:number;wave:number;ids:string[];world:World;max:number;at:number};
// One member starts a fight, the others get CALL_TIME to join. No answer keeps them on the map.
export type Call={id:string;from:string;site:number;mode:Mode;difficulty:number;at:number;left:number;yes:string[];no:string[]};
export const CALL_TIME=5000;
export type Party={call?:Call;scene?:{panel:string|number;step:number;difficulty:number;mode:Mode;mainz:boolean};public?:boolean;loot?:{mode:Mode;difficulty:number;id:string;site:number;wave:number;ids:string[]}[];members:Member[];battle?:Encounter};
export const watchNames=['Gleiswache','Rote Kapuze','Schrauber'];
export function namedRival(site:number,wave:number,mode:Mode='normal'){
 if(mode==='endless'||site>=11&&site<=14)return undefined;
 if(site>=3&&site<=6&&wave!==waves(site,mode))return undefined;
 return sites[site].boss;
}
export function watchType(site:number,wave:number,mode:Mode){
 if(mode==='endless'||namedRival(site,wave,mode)!==undefined)return undefined;
 if(wave===waves(site,mode))return site===11?0:undefined;
 return (site+wave)%3;
}
export function encounter(members:Member[],site:number,wave:number,id:string,now:number,mode:Mode="normal",difficulty=0,previous?:Encounter):Encounter{
 // Roll only when creating the authoritative encounter, never during prediction.
 const endless=mode==='endless';
 const pick=<T,>(pool:T[])=>pool[Math.floor(Math.random()*pool.length)];
 if(endless)site=pick(sites.map((_,i)=>i).filter(i=>sites[i].id!==previous?.world.arena));
 const last=previous?.world.players.at(-1)?.character;
 const location=sites[site],final=wave===waves(site,mode);
 const boss=endless?pick(FIGHTERS.filter(f=>f.id!==last&&!members.some(m=>m.fighter===f.id))).id:namedRival(site,wave,mode)??(final?location.boss:(site*3+wave)%10);
 const route=mode==='normal'?routes[site]:undefined;
 const w=createWorld(members[0].fighter,boss);
 const foe=w.players[1];
 w.partySize=members.length;w.arena=location.id as ArenaId;
 w.players.splice(0,1,...members.map((m,i)=>{
  const p=createWorld(m.fighter,boss).players[0];
  p.x=740+i*155;p.hp=p.maxHp=100+Math.min(120,(m.level-1)*5);const rank=1+Math.floor(m.level/10);
  if(!m.talent)p.hp=p.maxHp+=rank*5;
  p.energy=m.talent===1?Math.min(100,65+rank*4):50;
  p.build=normalize(m.build,m.level);
  const {gear,r}=p.build;
  p.hp=p.maxHp=Math.round((p.hp+gear[0]*10+(m.relic??0)*4+r[0]*6+(crowned(r,0)?20:0)+(hasSet(gear,1,3)?15:0))*(1+.03*r[1]));
  p.tempHp=r[7]*6;
  p.energy=Math.min(100,p.energy+r[21]*5+gear[5]*10+(hasSet(gear,2,3)?10:0));
  Object.assign(p,{regen:(m.talent===2?rank+1:0)+r[3]});
  return p;
 }));
 if(route)w.road={site,index:0,collected:0,wins:0,alert:true};
 foe.x=1680;foe.bot=true;foe.hp=foe.maxHp=Math.round((endless?100+15*(wave-1):75+(mode==='roam'?Math.min(site,6):site===22?4:site===23?5:site)*7+(final?30:0))*(1+(members.length-1)*.92)*(1+difficulty*.4)*(mode==="world"?2.2:mode==="raid"?1.65:1));
 foe.energy=endless?Math.min(100,5*(wave-1)):final?50:0;
 if(endless||members.length>1)foe.strikeScale=(1+(endless?.06*(wave-1):0))*(1+.14*(members.length-1));
 w.phaseTime=2.8;
 const builds=members.map(m=>({rank:Math.min(5,1+Math.floor(m.level/10)),skill:m.skill??0,path:m.path??0,color:m.color??0}));
 return {builds,hits:[],strikes:0,mode,difficulty,id,site,wave,ids:members.map(m=>m.id),world:w,max:foe.hp,at:now};
}
export function simulate(b:Encounter,dt:number){
 const w=b.world,n=w.partySize!,boss=w.players[n];
 if(w.phase==='over')return;
 const target=w.players[enemy(w,n)],dx=target.x-boss.x,dist=Math.abs(dx);
 const input=blankInput();
 if(target.y>boss.y+115)input.up=true;
 if(boss.base&&target.y<boss.y-115)input.down=true;
 else if(dist>148){input.right=dx>0;input.left=dx<0;}
 const road=w.road,team=w.players.slice(0,n);
 const front=Math.max(...team.filter(p=>p.hp>0).map(p=>p.x));
 if(road&&w.phase==='fight'){
  if(dist<950)road.alert=true;
  routeProps(road.site).forEach((prop,i)=>{
    const x=prop.x+prop.width/2;
   if(road.collected&(1<<i))return;
   const collector=team.find(p=>p.hp>0&&Math.abs(p.x-x)<112&&p.y>=prop.height-10);
   if(!collector)return;
   road.collected|=1<<i;
   collector.energy=Math.min(100,collector.energy+15);
   collector.hp=Math.min(collector.maxHp!,collector.hp+10);
  });
 }
 const interval=(boss.hp<b.max*.4?.94:1.35)-b.difficulty*.1-(n-1)*.07;
 if(w.phase==='fight'){
  const allies=w.players.slice(0,n);
  const phase=boss.hp<b.max*.33?3:boss.hp<b.max*.66?2:1;
  if((!road||road.alert&&dist<1050)&&!b.attack&&w.time>=(b.next??3.8)){
   const x=target.x;
   const pattern=b.site%4;
   const lanes=pattern===0?[x]:pattern===1?[x-190,x+190]:pattern===2?[x-460,x,x+460]:[x-320,x+320];
   b.attack={lanes,at:w.time+1.6-phase*.15,radius:pattern===1?150:185};
   b.next=w.time+8-phase-b.difficulty*.35-(n-1)*.55;
  }
  const attack=b.attack;
  if(attack&&w.time>=attack.at&&!attack.hit){
   attack.hit=true;
   for(const p of allies)if(p.hp>0&&p.y<100&&attack.lanes.some(x=>Math.abs(p.x-x)<attack.radius)){
    hurt(p,p.input.block?3:8+phase*2+b.difficulty);
   }
  }
  if(attack&&w.time>attack.at+.38)delete b.attack;
  if(n>1){
   const down=allies.findIndex((p,i)=>p.hp<=0&&!b.left?.includes(i)&&!b.revived?.includes(i));
   const guards=allies.filter(p=>p.hp>0&&p.input.block);
   if(down>=0&&guards.length){
    b.rescue=(b.rescue||0)+dt;
    if(b.rescue>=2){
     const ally=allies[down];ally.hp=Math.ceil(ally.maxHp!*.35);ally.action='idle';ally.actionTime=0;
     (b.revived??=[]).push(down);b.rescue=0;
    }
   }else b.rescue=0;
   if(guards.length>=2&&guards.every(p=>p.energy>=50)&&w.time>=(b.combo??0)){
    guards.forEach(p=>p.energy-=50);boss.hp=Math.max(0,boss.hp-30*guards.length);
    b.combo=w.time+8;
   }
  }
 }
 const style=watchType(b.site,b.wave,b.mode);
 const cycle=w.time%interval;
 if(w.phase==='fight'&&w.tick%300===0)w.players.slice(0,n).forEach(p=>{
  const regen=(p as typeof p & {regen?:number}).regen;
  if(regen&&p.hp>0)p.hp=Math.min(p.maxHp!,p.hp+regen);
 });
 if(cycle<.32){
  if(style!==undefined){
   if(dist<200){
    const turn=Math.floor(w.time/interval)%3;
    if(style===0&&turn===2)input.block=true;
    else if(style===2?turn!==0:turn===1)input.kick=true;
    else input.punch=true;
   }
  }else if(boss.energy>=50&&w.time>2)input.special=true;
  else if(dist<200){if(Math.floor(w.time/interval)%2)input.punch=true;else input.kick=true;}
 }
 boss.input=road&&!road.alert?blankInput():input;
 const before=w.players.map(p=>p.hp);
 if(w.phase==='fight')for(let i=0;i<n;i++){
  const p=w.players[i],item=p.build?.supply;
  if(item&&p.hp>0&&p.input.supply&&!b.used?.includes(i)){
   (b.used??=[]).push(i);(b.useTime??={})[i]=w.time;
   activate(item,p,w.players.slice(0,n),boss,w.time);
  }
 }
 step(w,dt);
 if(road&&team.some(p=>p.hp>0)){
  const patrols=routes[road.site??0]!.patrols;
  const post=patrols[road.index];
  // Never clear a distant checkpoint using a long-range spell from a previous street.
  if(!road.alert&&front<post.x-950){
   boss.x=post.x;boss.hp=b.max;delete boss.frozenUntil;delete boss.slowUntil;
   if(w.winner===0){w.phase='fight';w.winner=-1}
  }
  if(road.index<patrols.length-1&&(boss.hp<=0||front>post.x+440)){
   if(boss.hp<=0){
    road.wins++;
    for(const p of team)if(p.hp>0){p.hp=Math.min(p.maxHp!,p.hp+18);p.energy=Math.min(100,p.energy+20)}
   }
   const next=patrols[++road.index],replacement=createWorld(0,next.id).players[1];
   replacement.x=next.x;replacement.bot=true;replacement.energy=road.index===patrols.length-1?50:0;
   replacement.strikeScale=boss.strikeScale;
   replacement.hp=replacement.maxHp=b.max=Math.round((road.index===patrols.length-1?135:55+road.index*7)*(1+.92*(n-1))*(1+b.difficulty*.4));
   w.players[n]=replacement;w.phase='fight';w.winner=-1;road.alert=false;
   w.skills=[];delete b.attack;b.next=w.time+4;
   return;
  }
 }
 if(w.phase!=='fight')return;
 for(let i=0;i<n;i++){
  const p=w.players[i],spec=b.builds[i];
  if(p.hp<=0||p.actionTime!==0||!p.action.startsWith('special'))continue;
  const slot=p.action==='special'?0:p.action==='special2'?1:2;
  if(slot!==spec.skill)continue;
  if(spec.path===1)p.energy=Math.min(100,p.energy+spec.rank*3);
  if(spec.path===2)p.hp=Math.min(p.maxHp!,p.hp+spec.rank*2);
  if(spec.path===3&&boss.hp>0)boss.hp=Math.max(1,boss.hp-spec.rank*3);
 }
 const crit=before[n]-boss.hp>=5&&++b.strikes%5===0;
 if(crit)boss.hp=Math.max(1,boss.hp-Math.ceil((before[n]-boss.hp)*.5));
 b.hits=b.hits.filter(hit=>w.time-hit.at<.62);
 w.players.forEach((p,i)=>{
  const amount=Math.round(before[i]-p.hp);
  if(amount>0)b.hits.push({x:p.x,y:p.y,amount,at:w.time,crit:crit&&i===n});
 });

}
export function leave(room:Party,id:string){
 room.members=room.members.filter(m=>m.id!==id);
 flee(room,id);
 if(room.call?.from===id)delete room.call;
}
// Leaves the fight but stays in the group.
function flee(room:Party,id:string){
 const b=room.battle,i=b?b.ids.indexOf(id):-1;
 if(!b||i<0||b.left?.includes(i))return;
 (b.left??=[]).push(i);b.world.players[i].hp=0;b.world.players[i].input=blankInput();
 if(b.left.length===b.ids.length)delete room.battle;
}
const fighting=(b:Encounter,id:string)=>b.ids.includes(id)&&!b.left?.includes(b.ids.indexOf(id));
const roster=(room:Party,b:Encounter)=>room.members.filter(m=>fighting(b,m.id));
const modeOf=(v:unknown):Mode=>v==='world'||v==='raid'||v==='endless'||v==='daily'||v==='roam'?v:'normal';
export function update(room:Party,id:string,cmd:Record<string,unknown>,now:number,nonce:string){
 for(const m of room.members)if(now-m.last>35000)leave(room,m.id);
 const member=room.members.find(m=>m.id===id);
 if(cmd.op==='join'){
  if(room.members.length>=4||member)throw Error('Die Gruppe ist voll.');
  room.members.push(readMember(cmd,id,now));return;
 }
 if(!member)throw Error('Gruppe verlassen. Dein Spielstand bleibt erhalten.');
 if(cmd.op==='leave'){leave(room,id);return;}
 member.last=now;
 if(cmd.op==='flee'&&room.battle?.id===cmd.battle)flee(room,id);
 const b=room.battle;
 if(!b||!fighting(b,id))Object.assign(member,readMember(cmd,id,now),{ready:cmd.ready===true});
 if(b){
  const slot=b.ids.indexOf(id);
  const input=sanitizeInput(cmd.input);
  for(const k of ['heal','power','ammo','sword','halo'] as const)input[k]=false;
  input.supply=(cmd.input as {supply?:boolean}|undefined)?.supply===true;
  if(slot>=0)b.world.players[slot].input=input;
  if(b.waitSince!==undefined&&b.world.phase==='intro'){
   if(cmd.loaded===b.id&&!b.loaded?.includes(id))(b.loaded??=[]).push(id);
   b.at=now;
   if(now-b.waitSince<12000&&!roster(room,b).every(m=>b.loaded?.includes(m.id)))return;
   delete b.waitSince;
  }
  for(const m of roster(room,b))if(now-m.last>650)b.world.players[b.ids.indexOf(m.id)].input=blankInput();
  const elapsed=Math.max(0,Math.min(400,now-b.at));
  const frames=Math.floor(elapsed*60/1000);
  for(let i=0;i<frames;i++)simulate(b,1/60);
  b.at=Math.max(b.at,now-(elapsed-frames*1000/60));
  if(b.world.phase==="over"&&b.world.winner===0&&room.loot?.at(-1)?.id!==b.id){
   room.loot=[...(room.loot??[]).slice(-9),{mode:b.mode,difficulty:b.difficulty,id:b.id,site:b.site,wave:b.wave,ids:roster(room,b).map(m=>m.id)}];
  }
 }
 if(cmd.op==='call'&&!b&&!room.call){
  const site=Number(cmd.site);
  if(Number.isInteger(site)&&sites[site])room.call={id:nonce,from:id,site,mode:modeOf(cmd.mode),difficulty:Math.max(0,Math.min(3,Number(cmd.difficulty)|0)),at:now,left:CALL_TIME,yes:[id],no:[]};
 }
 const call=room.call;
 if(call){
  if(cmd.op==='answer'&&cmd.call===call.id&&!call.yes.includes(id)&&!call.no.includes(id))(cmd.join===true?call.yes:call.no).push(id);
  call.left=Math.max(0,CALL_TIME-(now-call.at));
  // The grace covers the way of a last-second tap. Members who stopped polling are not waited for.
  const open=room.members.some(m=>now-m.last<4000&&!call.yes.includes(m.id)&&!call.no.includes(m.id));
  if(!open||now-call.at>=CALL_TIME+700){
   delete room.call;
   room.battle=encounter(room.members.filter(m=>call.yes.includes(m.id)),call.site,1,call.id,now,call.mode,call.difficulty);
   room.battle.waitSince=now;
   return;
  }
 }
 // Whoever is first in a running fight decides about the next room.
 const lead=b&&roster(room,b)[0]?.id===id;
 if(lead&&cmd.battle===b.id&&b.world.phase==='over'){
  if(cmd.op==='next'&&b.world.winner===0&&b.wave<waves(b.site,b.mode)){
   room.battle=encounter(roster(room,b),b.site,b.wave+1,nonce,now,b.mode,b.difficulty,b);room.battle.waitSince=now;
  }else if(cmd.op==='back'){delete room.scene;delete room.battle;room.members.forEach(m=>m.ready=false)}
 }
 if(room.members[0].id!==id)return;
 if(!b&&cmd.scene&&typeof cmd.scene==='object'){
  const {panel,step,mode,difficulty,mainz}=cmd.scene as NonNullable<Party['scene']>;
  room.scene={panel:typeof panel==='number'&&Number.isInteger(panel)&&sites[panel]?panel:['story','dungeons','endless'].includes(String(panel))?String(panel):'lobby',
   step:Math.max(0,Math.min(journey.length,step|0)),difficulty:Math.max(0,Math.min(3,difficulty|0)),mainz:!!mainz,
   mode:mode==='daily'||mode==='raid'||mode==='world'||mode==='endless'?mode:'normal'};
 }
 if(cmd.op==='start'&&!b&&room.members.every((m,i)=>!i||m.ready)){
  const site=Number(cmd.site);
  if(Number.isInteger(site)&&sites[site])room.battle=encounter(room.members,site,1,nonce,now,modeOf(cmd.mode),Math.max(0,Math.min(3,Number(cmd.difficulty)|0)));
 }
 if(room.battle&&room.battle!==b){room.battle.waitSince=now;delete room.scene}
}
function readMember(cmd:Record<string,unknown>,id:string,last:number):Member{
 const number=(v:unknown,max:number)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)));
 const fighter=number(cmd.fighter,FIGHTERS.length-1);
 return {build:normalize(cmd.build as Build,Math.max(1,number(cmd.level,100))),path:number(cmd.path,3),skill:number(cmd.skill,2),color:number(cmd.color,4),relic:number(cmd.relic,6),talent:number(cmd.talent,2),id,last,fighter,name:String(cmd.name||FIGHTERS[fighter].name).slice(0,16),level:Math.max(1,number(cmd.level,100)),x:number(cmd.x,4000),y:number(cmd.y,4000),ready:false,solo:cmd.solo===true,ride:cmd.ride===true};
}
