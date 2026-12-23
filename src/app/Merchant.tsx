import {useState} from 'react';
import {Coins,CheckCircle} from '@phosphor-icons/react';
import {equipment,normalize,collections,ownsGear,toggleGear,tierOf} from '@/lib/world-build';
import {level,type Save} from '@/lib/expedition';
import {ItemArt} from './Loot';

export function Merchant({save,commit}:{save:Save;commit:(save:Save)=>void}){
 const owns=(i:number)=>ownsGear(save,i);
 const [selected,select]=useState(1);
 const id=save.fighter,build=normalize(save.loadouts?.[id],level(save.xp[id]));
 const owned=owns(selected),active=build.gear[selected%6]===tierOf(selected),price=100*selected;
 function trade(){
  if(!owned){
   if(save.coins>=price)commit({...save,bought:[...save.bought??[],selected],coins:save.coins-price});
   return;
  }
  const gear=toggleGear(build.gear,selected);
  commit({...save,loadouts:{...save.loadouts,[id]:{...build,gear}}});
 }
 return <section className="merchant">
  <div className="collection-tabs"><h2>Händler</h2>{collections.map((t,i)=><button key={i} aria-pressed={tierOf(selected)===i+1} onClick={()=>select(6*i+selected%6)}>{t}</button>)}</div>
  <div className="wares">{equipment.map(([name],i)=>tierOf(i)===tierOf(selected)&&
   <button key={i} aria-pressed={i===selected} onClick={()=>select(i)}>
    <ItemArt index={i} gear/><strong>{name}</strong>
    <span>{owns(i)?<><CheckCircle weight="fill"/>{build.gear[i%6]===tierOf(i)?'Aktiv':'Im Besitz'}</>:<><Coins weight="fill"/>{100*i}</>}</span>
   </button>)}</div>
  <div className="offer" aria-live="polite">
   <div><strong>{equipment[selected][0]}</strong><i>{equipment[selected][1]}</i></div>
   <button disabled={!owned&&price>save.coins} onClick={trade}>{owned?active?'Ablegen':'Anlegen':price>save.coins?(price-save.coins)+' Münzen fehlen':'Kaufen · '+price+' Münzen'}</button>
  </div>
 </section>
}
