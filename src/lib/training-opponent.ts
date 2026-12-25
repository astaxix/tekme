import {stageStart,stageEnd,currentTechnique,techniques,blankInput, CONTACT_REACH, HURTBOX_EDGE, SKILL_COST, ULTRA_COST, STRIKE_TIMING,type Action,type Input,type World} from './engine';
import {THIRD} from './special-three';

type Plan='wait'|'advance'|'backstep'|'guard'|'jab'|'kick'|'low'|'jump'|'special1'|'special2'|'special3'|'ultra';
type Style={patience:number;guard:number;kick:number;jump:number};
const styles:Style[]=[
 {patience:.24,guard:.49,kick:.48,jump:.09}, // Deno
 {patience:.40,guard:.57,kick:.40,jump:.12}, // Robin
 {patience:.16,guard:.44,kick:.53,jump:.06}, // Florian
 {patience:.37,guard:.59,kick:.24,jump:.08}, // Backennecker
 {patience:.20,guard:.44,kick:.42,jump:.18}, // Laura
 {patience:.35,guard:.58,kick:.32,jump:.07}, // Karin
 {patience:.43,guard:.62,kick:.33,jump:.06}, // Bettina
 {patience:.47,guard:.59,kick:.37,jump:.10}, // Harald
 {patience:.24,guard:.47,kick:.43,jump:.22}, // Mila
];
const EMPTY=Object.freeze(blankInput());
const STRIKES:Partial<Record<Action,{duration:number;active:number;activeEnd:number}>>=STRIKE_TIMING;

/** Local-only sparring controller. Reads visible poses and spacing, never player inputs. */
export function createTrainingOpponent(random:()=>number=Math.random){
 let round=0,plan:Plan='wait',until=0,lastAttack:Plan='wait',recoveryUntil=0,defendedStarted=-Infinity;
 let opening=false,approachBy=0;
 const choose=(next:Plan,end:number)=>{plan=next;until=end;};
 return {
  input(w:World):Input{
   if(w.phase!=='fight')return EMPTY;
   const self=w.players[1],other=w.players[0],now=w.time;
   const profile=styles[self.character]??styles[0],gap=Math.abs(other.x-self.x);
   const toward=other.x<self.x?-1:1,roomBack=toward<0?stageEnd(w)-self.x:self.x-stageStart(w);
   const myJab=CONTACT_REACH.punch[self.character]+HURTBOX_EDGE,myKick=CONTACT_REACH.kick[self.character]+HURTBOX_EDGE;
   const safeJab=Math.min(myJab,CONTACT_REACH.punch[other.character]+HURTBOX_EDGE)-22;
   if(round!==w.round){
    round=w.round;opening=true;choose('wait',now+.22+random()*.22);lastAttack='wait';recoveryUntil=0;defendedStarted=-Infinity;
    approachBy=now+.65;
   }
   if(self.hp<=0||self.stun>0||self.holdUntil>now||(self.frozenUntil??0)>now||self.action==='knockdown')return EMPTY;
   const technique=currentTechnique(other);
   const windup=technique?techniques[technique]:STRIKES[other.action]??(other.action==='special3'?{active:THIRD[other.character].active,activeEnd:THIRD[other.character].active+.06,duration:THIRD[other.character].duration}:undefined);
   const threat=other.facing===-toward&&gap<myKick+24&&windup&&other.actionTime>=.085&&other.actionTime<=windup.active+.05;
   const started=now-other.actionTime;
   const attacking=['ultra','jab','kick','low','jump','special1','special2','special3'].includes(plan);
   if(threat&&started>defendedStarted+.06&&!attacking){
    defendedStarted=started;
    if(random()<profile.guard){choose('guard',now+.17+random()*.17);opening=false;}
    else if(roomBack>65&&random()<.58){choose('backstep',now+.16+random()*.13);opening=false;}
   }
   if(now>=until){
    const roll=random(),recovering=windup!==undefined&&other.actionTime>windup.activeEnd&&other.actionTime<windup.duration+.12;
    if(opening){
     opening=false;
     choose(roll<profile.patience&&gap<360?'guard':'advance',now+.26+random()*.15);
    }else if(gap>safeJab){
     // Don't circle forever if the player simply wants to practice a hit.
     if(gap<myKick-11&&self.cooldown<.025&&(recovering||other.action==='crouch')&&roll<.65){
      lastAttack=other.action==='crouch'?'low':'kick';choose(lastAttack,now+.115);recoveryUntil=now+.45;
     }else if(now>=approachBy||gap>270||roll>.37){
      choose('advance',now+.23+random()*.25);
     }else choose(roomBack>74&&roll<.19?'backstep':roll<.30?'guard':'wait',now+.12+random()*.14);
    }else{
     approachBy=now+.55+random()*.33;
     if(self.cooldown>.035||now<recoveryUntil){
      choose(roll<.32&&roomBack>88?'backstep':roll<.68?'guard':'wait',now+.13+random()*.12);
     }else if(!recovering&&roll<profile.patience*.75){
      choose(roomBack>85&&roll<.13?'backstep':roll<.26?'guard':'wait',now+.14+random()*.13);
     }else{
      let next:Plan;
      if(self.energy>=ULTRA_COST&&random()<.4)next='ultra';
      else if(self.energy>=SKILL_COST[0]&&random()<.33){
       const moves=['special1','special2','special3'] as const;
       next=moves.filter(move=>move!==lastAttack)[Math.floor(random()*(lastAttack.startsWith('special')?2:3))]??'special3';
      }else if(other.action==='crouch'||other.action==='block'&&random()<.35)next='low';
      else if(other.y>50&&random()<profile.jump*2.7)next='jump';
      else if(recovering)next=gap<myJab-12?'jab':'kick';
      else next=random()<profile.kick?'kick':'jab';
      if(next==='jab'&&lastAttack==='jab'&&random()<.52)next='kick';
      lastAttack=next;choose(next,now+.115);recoveryUntil=now+.20+random()*.15;
     }
    }
   }
   if(plan==='wait')return EMPTY;
   const input=blankInput();
   if(plan==='advance'&&gap>safeJab){input.left=toward<0;input.right=toward>0;}
   if(plan==='backstep'&&roomBack>28){input.left=toward>0;input.right=toward<0;}
   if(plan==='guard')input.block=true;
   if(plan==='jab')input.punch=true;
   if(plan==='kick'||plan==='low'||plan==='jump')input.kick=true;
   if(plan==='low')input.down=true;
   if(plan==='jump')input.up=true;
   if(plan==='special1')input.special=true;
   if(plan==='special2')input.special2=true;
   if(plan==='special3')input.special3=true;
   if(plan==='ultra')input.ultra=true;
   return input;
  },
 };
}
