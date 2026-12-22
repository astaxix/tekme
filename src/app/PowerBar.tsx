import {SKILL_COST} from '@/lib/engine';

export function PowerBar({energy}:{energy:number}){
 const value=Math.floor(energy);
 const state=value>=100?'MAX':value>=SKILL_COST[0]?'BEREIT':'';
 return <div className="pp-meter" data-state={state}>
  <div role="meter" aria-label="Power" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
   <div style={{width:value+'%'}}/>
  </div>
  <small>{value} PP {state}</small>
 </div>;
}

export function SquadHUD({bars,slot,allies=2}:{bars:{name:string;hp:number;energy:number;max?:number}[];slot:number;allies?:number}){
 return <div className="quad-hud" style={{gridTemplateColumns:'repeat('+bars.length+',minmax(0,1fr))'}}>
  {bars.map(({hp,energy,name,max=100},i)=><div key={i} style={{color:i<allies?'#69deff':'#ff8966'}}>
    <b>{'ABCDE'[i]} · {i===slot?'DU':name}</b><strong>{hp>0?hp:'K.O.'}</strong>
    <i style={{width:Math.max(0,Math.min(100*hp/max,100))+'%'}}/><PowerBar energy={energy}/>
  </div>)}
 </div>
}
