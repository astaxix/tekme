import {PowerBar} from "./PowerBar";
import {FIGHTERS} from '@/lib/fighters';
import type {World} from '@/lib/engine';
export default function BattleHUD({characters,names,localSlot,world,story}:{characters:[number,number];names:[string,string];localSlot:number;world:World|null;story?:{foe:string;wave:number}}){
 const slots=story&&world?world.players.map((_,i)=>i):[0,1];
 return <div className="fight-hud" data-party={slots.length>2||undefined} style={slots.length>2?{gridTemplateColumns:'repeat('+slots.length+',minmax(0,1fr))',gap:'1vw'}:undefined}>{slots.map(slot=>{
  const p=world?.players[slot],right=slot===slots.length-1,max=p?.maxHp??100;
  const title=story?(right?story.foe:FIGHTERS[p!.character].name):FIGHTERS[characters[slot]].name;
  const label=story?(slot===localSlot?'DU':right?'GEGNER':'TEAM'):names[slot];return <div className={`health-group player-${right?1:0} ${(p?.hp??100)<max*.25?'critical':''}`} key={slot}>
  <div className="health-names"><strong>{title}</strong><span>{label}{slot===localSlot&&label!=='DU'?' · DU':''}</span></div>
  <div className="health-track" role="meter" aria-label={`${title} Lebenspunkte`} aria-valuenow={Math.ceil(p?.hp??100)} aria-valuemin={0} aria-valuemax={max}><span className="bonus-health" style={{width:`${100*(p?.tempHp??0)/max}%`}}/><div style={{width:`${100*(p?.hp??100)/max}%`}}/></div>
  <div className="health-bottom"><span className="round-dots" aria-label={`${p?.wins??0} von 3 Rundensiegen`}>{[0,1,2].map(n=><i key={n} className={(p?.wins??0)>n?'won':''}/>)}</span><PowerBar energy={p?.energy??0}/></div>
  <div className="status-row">{p&&world&&(p.frozenUntil??0)>world.time&&<span className="icy-status">EINGEFROREN</span>}{p&&world&&(p.frozenUntil??0)<=world.time&&p.holdUntil>world.time&&<span>{p.action==='kneel'?'KNIEEND':p.action==='knockdown'?'UMGERANNT':'FESTGEHALTEN'}</span>}{p?.character===13&&p.action==='special'&&<span>BUSY · GESCHÜTZT</span>}{(p?.poison??0)>0&&<span>GIFT</span>}{(p?.hacked??0)>0&&<span>GEHACKT</span>}{(p?.haze??0)>0&&<span>BENEBELT</span>}{(p?.stun??0)>0&&<span>BETÄUBT</span>}{(p?.buff??0)>0&&<span>STÄRKE +40 %{p!.tempHp>0?` · +${Math.ceil(p!.tempHp)} LP`:null}</span>}</div>
 </div>;})}{slots.length===2&&<div className="timer" aria-label="Ohne Zeitlimit"><strong>∞</strong><span>RUNDE {story?.wave??world?.round??1}</span></div>}</div>;
}
