'use client';
import {useState,type ComponentType} from 'react';
import {CalendarBlank,Chair,Clock,Coin,DeviceMobile,FileText,Image as Photo,Phone,PhoneCall,Question,Receipt,Suitcase,Ticket,Train,WifiHigh,Notebook,X,type IconProps} from '@phosphor-icons/react';
import {evidence} from '@/lib/story-scenes';

const icons:Record<string,ComponentType<IconProps>>={phone:DeviceMobile,ticket:Ticket,file:FileText,signal:WifiHigh,receipt:Receipt,case:Suitcase,call:PhoneCall,chair:Chair,photo:Photo,coin:Coin,train:Train,contract:CalendarBlank,number:Phone,clock:Clock,page:Notebook};
const cards=[[8,14],[26,30],[43,12],[61,27],[80,13],[90,42],[72,54],[53,48],[34,58],[14,50],[9,80],[29,86],[48,80],[68,84],[88,78]];
export default function EvidenceBoard({wins,close}:{wins:number;close:()=>void}){
 const items=evidence(wins),found=items.filter(e=>e.found).length;
 const [open,setOpen]=useState(Math.max(0,found-1)),item=items[open],known=cards.filter((_,i)=>items[i].found);
 return <div className="evidence" role="dialog" aria-modal="true" aria-label="Beweiswand" onKeyDown={e=>{if(e.key==='Escape')close()}}>
  <header><h2>Beweiswand</h2><b>{found} / {items.length} Spuren</b><button autoFocus onClick={close} aria-label="Beweiswand schließen"><X weight="bold"/></button></header>
  <div className="evidence-board">
   <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points={known.map(([x,y])=>x+','+y).join(' ')}/></svg>
   {items.map((e,i)=>{const Icon=e.found?icons[e.icon]:Question;
    return <button key={e.title} data-found={e.found} aria-pressed={i===open} disabled={!e.found} onClick={()=>setOpen(i)} aria-label={e.found?e.title:'Noch nicht gefunden'}
     style={{left:cards[i][0]+'%',top:cards[i][1]+'%',rotate:((i*37)%13-6)+'deg'}}><i/><Icon weight="duotone"/><span>{e.found?e.title:'???'}</span></button>})}
  </div>
  <p aria-live="polite">{found?<><strong>{item.title}</strong> {item.text}</>:'Noch keine Spur. Gewinne den ersten Kampf der Kampagne.'}</p>
 </div>;
}
