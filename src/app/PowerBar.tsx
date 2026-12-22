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
