import {useState} from 'react';
import {Coins,CheckCircle} from '@phosphor-icons/react';
import {equipment,normalize,collections,ownsGear,toggleGear,tierOf} from '@/lib/world-build';
import {level,type Save} from '@/lib/expedition';
import {streetItems,buyStreet} from '@/lib/street';
import {Extras} from './Extras';
import {ItemArt} from './Loot';
import './talents.css';

export function Merchant({save,commit}:{save:Save;commit:(save:Save)=>void}){
 const [extra,show]=useState(false);
 const owns=(i:number)=>ownsGear(save,i);
 const [selected,select]=useState(1);
 const id=save.fighter,build=normalize(save.loadouts?.[id],level(save.xp[id]));
 const index=selected-equipment.length,item=streetItems[index],bit=1<<index;
 const owned=item?!!((save.streetOwned??0)&bit):owns(selected),active=item?!!((build.street??0)&bit):build.gear[selected%6]===tierOf(selected),price=item?.price??100*selected;
 function trade(){
  if(item){
   if(!owned)commit(buyStreet(save,index));
   else commit({...save,loadouts:{...save.loadouts,[id]:{...build,street:(build.street??0)^bit}}});
   return;
  }
  if(!owned){
   if(save.coins>=price)commit({...save,bought:[...save.bought??[],selected],coins:save.coins-price});
   return;
  }
  const gear=toggleGear(build.gear,selected);
  commit({...save,loadouts:{...save.loadouts,[id]:{...build,gear}}});
 }
 return <section className="merchant">
  <div className="collection-tabs"><h2>Händler</h2><button aria-pressed={extra} onClick={()=>show(!extra)}>Extras</button>{collections.map((t,i)=><button key={i} aria-pressed={!extra&&tierOf(selected)===i+1} onClick={()=>{show(false);select(6*i+selected%6)}}>{t}</button>)}<button aria-pressed={!extra&&!!item} onClick={()=>{show(false);select(equipment.length)}}>Streetwear</button></div>
  {extra?<Extras shop save={save} commit={commit}/>:<><div className={item?"wares streetwear":"wares"}>{item?streetItems.map(({name,image,price},i)=><button key={name} aria-pressed={index===i} onClick={()=>select(equipment.length+i)}>
   <img alt="" className="item-art" style={{aspectRatio:1,objectFit:'contain'}} src={image}/><strong>{name}</strong>
   <span>{(save.streetOwned??0)&(1<<i)?((build.street??0)&(1<<i)?'Aktiv':'Im Besitz'):<><Coins weight="fill"/>{price}</>}</span>
  </button>):equipment.map(([name],i)=>tierOf(i)===tierOf(selected)&&
   <button key={i} data-rarity={tierOf(i)} aria-pressed={i===selected} onClick={()=>select(i)}>
    <ItemArt index={i} gear/><strong>{name}</strong>
    <span>{owns(i)?<><CheckCircle weight="fill"/>{build.gear[i%6]===tierOf(i)?'Aktiv':'Im Besitz'}</>:<><Coins weight="fill"/>{100*i}</>}</span>
   </button>)}</div>
  <div className="offer" aria-live="polite">
   <div><strong>{item?.name??equipment[selected][0]}</strong><i>{item?'Skin · World, 1vs1 & 2vs2':equipment[selected][1]}</i></div>
   <button disabled={!owned&&price>save.coins} onClick={trade}>{owned?active?'Ablegen':'Anlegen':price>save.coins?(price-save.coins)+' Münzen fehlen':'Kaufen · '+price+' Münzen'}</button>
  </div>
 </>} </section>
}
