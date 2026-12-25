import {PowerBar} from "./PowerBar";
import {Portrait} from './ArenaMenu';
import {Drop,Lightning,CloudFog,Snowflake,Sword,Spiral,ShieldCheck,Hand,type Icon} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import type {Player,World} from '@/lib/engine';

type Status={label:string;tone:string;Icon:Icon;left?:number};
function statuses(p:Player,world:World):Status[]{
 const list:Status[]=[],frozen=(p.frozenUntil??0)-world.time,held=p.holdUntil-world.time,slow=(p.slowUntil??0)-world.time;
 if(frozen>0)list.push({label:'EINGEFROREN',tone:'ice',Icon:Snowflake,left:frozen});
 else if(held>0)list.push({label:p.action==='kneel'?'KNIEEND':p.action==='knockdown'?'UMGERANNT':'FESTGEHALTEN',tone:'hold',Icon:Hand,left:held});
 if(p.character===13&&p.action==='special')list.push({label:'BUSY · GESCHÜTZT',tone:'guard',Icon:ShieldCheck});
 if(p.poison>0)list.push({label:'GIFT',tone:'toxic',Icon:Drop,left:p.poison});
 if(p.hacked>0)list.push({label:'GEHACKT',tone:'volt',Icon:Lightning,left:p.hacked});
 if(slow>0&&frozen<=0)list.push({label:'VERLANGSAMT',tone:'ice',Icon:Snowflake,left:slow});
 if(p.haze>0)list.push({label:'BENEBELT',tone:'haze',Icon:CloudFog,left:p.haze});
 if(p.stun>0)list.push({label:'BETÄUBT',tone:'hold',Icon:Spiral});
 if(p.buff>0)list.push({label:'STÄRKE +40 %'+(p.tempHp>0?' · +'+Math.ceil(p.tempHp)+' LP':''),tone:'buff',Icon:Sword,left:p.buff});
 return list;
}
export default function BattleHUD({characters,names,localSlot,world,story}:{characters:[number,number];names:[string,string];localSlot:number;world:World|null;story?:{foe:string;wave:number}}){
 const slots=story&&world?world.players.map((_,i)=>i):[0,1];
 return <div className="fight-hud" data-party={slots.length>2||undefined} style={slots.length>2?{gridTemplateColumns:'repeat('+slots.length+',minmax(0,1fr))',gap:'1vw'}:undefined}>{slots.map(slot=>{
  const p=world?.players[slot],right=slot===slots.length-1,max=p?.maxHp??100,hp=Math.max(0,p?.hp??100);
  const character=p?.character??characters[slot];
  const title=story?(right?story.foe:FIGHTERS[character].name):FIGHTERS[character].name;
  const label=story?(slot===localSlot?'DU':right?'GEGNER':'TEAM'):names[slot],width=`${100*hp/max}%`;
  return <div className={`health-group player-${right?1:0} ${hp<max*.25?'critical':''}`} data-power={(p?.energy??0)>=100?'max':undefined} key={slot}>
  <div className="hud-portrait" aria-hidden="true"><i/><Portrait id={character}/></div>
  <div className="hud-body">
   <div className="health-names"><strong>{title}</strong><span data-you={slot===localSlot||undefined}>{label}{slot===localSlot&&label!=='DU'?' · DU':''}</span></div>
   <div className="health-track" role="meter" aria-label={`${title} Lebenspunkte`} aria-valuenow={Math.ceil(hp)} aria-valuemin={0} aria-valuemax={max}><span className="health-ghost" style={{width}}/><div style={{width}}/><span className="bonus-health" style={{width:`${Math.min(100,100*(p?.tempHp??0)/max)}%`}}/><b className="health-value">{Math.ceil(hp)}</b></div>
   <div className="health-bottom"><span className="round-dots" aria-label={`${p?.wins??0} von 3 Rundensiegen`}>{[0,1,2].map(n=><i key={n} className={(p?.wins??0)>n?'won':''}/>)}</span><PowerBar energy={p?.energy??0}/></div>
   <div className="status-row">{p&&world&&statuses(p,world).map(({label,tone,Icon,left})=><span key={label} data-tone={tone}><Icon weight="fill"/>{label}{left!==undefined&&<b>{Math.ceil(left)}</b>}</span>)}</div>
  </div>
 </div>;})}{slots.length===2&&<div className="timer" aria-label="Ohne Zeitlimit"><span>RUNDE</span><strong>{story?.wave??world?.round??1}</strong></div>}</div>;
}
