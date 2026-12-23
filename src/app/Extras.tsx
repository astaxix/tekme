import {useState} from 'react';
import {supplies,outfits,priceOf,tradeExtra,type Category} from '@/lib/collection';
import type {Save} from '@/lib/expedition';
import {Outfit} from './Outfit';
export function SupplyArt({i}:{i:number}){
 return <span aria-hidden className="supply-icon" style={{backgroundPosition:(i%5*25)+'% '+(Math.floor(i/5)*100/3)+'%'}}/>
}
export function Extras({save,commit,shop=false}:{save:Save;commit:(s:Save)=>void;shop?:boolean}){
 const [category,set]=useState<Category>('supply'),[i,choose]=useState(0);
 const fashion=category==='style',list=fashion?outfits:supplies,price=priceOf(category,i);
 const mask=(fashion?save.styles:save.supplies)??0,owned=!!(mask&(1<<i)),slot=save.loadouts?.[save.fighter]?.[category];
 return <div className="extras">
  <nav>{(['supply','style'] as const).map(k=><button key={k} aria-pressed={category===k} onClick={()=>{set(k);choose(0)}}>{k==='style'?'Looks · 20':'Kampfitems · 20'}</button>)}</nav>
  <div className="extra-shelf">{list.map(([name],j)=><button key={j} aria-label={name} aria-pressed={j===i} onClick={()=>choose(j)}>
   {fashion?<Outfit id={save.fighter} styleId={j+1}/>:<SupplyArt i={j}/>}
   <b>{name}</b><small>{slot===j+1?'✓ Aktiv':mask&(1<<j)?'Im Besitz':priceOf(category,j)+' ◈'}</small>
  </button>)}</div>
  <div className="offer"><div><strong>{list[i][0]}</strong><i>{fashion?'Outfit · World & PvP':list[i][1]+' · 1× pro Raum'}</i></div>
  <button disabled={!owned&&(!shop||save.coins<price)} onClick={()=>commit(tradeExtra(save,category,i,shop))}>{owned?slot===i+1?'Ablegen':'Anlegen':!shop?'Beim Händler':save.coins<price?(price-save.coins)+' fehlen':'Kaufen · '+price}</button></div>
 </div>
}
