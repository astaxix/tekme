import {FIGHTERS} from '@/lib/fighters';
import type {World} from '@/lib/engine';
export default function BattleHUD({characters,names,localSlot,world}:{characters:[number,number];names:[string,string];localSlot:number;world:World|null}){
 return <div className="fight-hud">{[0,1].map(slot=>{const p=world?.players[slot];return <div className={`health-group player-${slot} ${(p?.hp??100)<25?'critical':''}`} key={slot}>
  <div className="health-names"><strong>{FIGHTERS[characters[slot]].name}</strong><span>{names[slot]}{slot===localSlot&&names[slot]!=='DU'?' · DU':''}</span></div>
  <div className="health-track" role="meter" aria-label={`${names[slot]} Lebenspunkte`} aria-valuenow={Math.ceil(p?.hp??100)} aria-valuemin={0} aria-valuemax={100}><span className="bonus-health" style={{width:`${p?.tempHp??0}%`}}/><div style={{width:`${p?.hp??100}%`}}/></div>
  <div className="health-bottom"><span className="round-dots" aria-label={`${p?.wins??0} von 3 Rundensiegen`}>{[0,1,2].map(n=><i key={n} className={(p?.wins??0)>n?'won':''}/>)}</span><div className="energy-track"><div style={{width:`${p?.energy??0}%`}}/></div><small>{Math.floor(p?.energy??0)} / 100 PP</small></div>
  <div className="status-row">{p&&world&&(p.frozenUntil??0)>world.time&&<span className="icy-status">EINGEFROREN</span>}{p&&world&&(p.frozenUntil??0)<=world.time&&p.holdUntil>world.time&&<span>{p.action==='kneel'?'KNIEEND':p.action==='knockdown'?'UMGERANNT':'FESTGEHALTEN'}</span>}{p?.character===13&&p.action==='special'&&<span>BUSY · GESCHÜTZT</span>}{(p?.poison??0)>0&&<span>GIFT</span>}{(p?.hacked??0)>0&&<span>GEHACKT</span>}{(p?.haze??0)>0&&<span>BENEBELT</span>}{(p?.stun??0)>0&&<span>BETÄUBT</span>}{(p?.buff??0)>0&&<span>STÄRKE +40 %{p!.tempHp>0?` · +${Math.ceil(p!.tempHp)} LP`:null}</span>}</div>
 </div>;})}<div className="timer" aria-label="Ohne Zeitlimit"><strong>∞</strong><span>RUNDE {world?.round??1}</span></div></div>;
}
