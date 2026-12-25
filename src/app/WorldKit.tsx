import {signatures} from '@/lib/story-moves';
import {useLayoutEffect,useRef,useState,type CSSProperties} from 'react';
import {HeartBreak,Heartbeat,FirstAid,Feather,Spiral,ArrowsOut,ShieldChevron,ShieldPlus,ShieldCheck,ArrowFatUp,SneakerMove,Flame,BatteryCharging,Boot,Hoodie,HandFist,MagicWand,Sun,Crown,Heart,Shield,Sword,Lightning,StarFour,LockKey,Fire,Snowflake,Check} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import {THIRD} from '@/lib/special-three';
import {talentValue,dependents,branches,nodes,skillPrice,spentPoints,points,normalize,required,equipment,collections,gearIndex,tierOf,ownsGear,toggleGear,type Build} from '@/lib/world-build';
import {grades,relics,level,sites,type Save} from '@/lib/expedition';
import {Extras} from './Extras';
import {Street} from './Street';
import {Outfit} from './Outfit';
import {ItemArt} from './Loot';

const icons=[Heart,Shield,Sword,Lightning,StarFour];
const talents=[Heart,Heartbeat,FirstAid,Sun,HeartBreak,Shield,ShieldChevron,ShieldPlus,ShieldCheck,Lightning,Sword,HandFist,Boot,Flame,ArrowsOut,Lightning,Feather,SneakerMove,ArrowFatUp,Spiral,StarFour,BatteryCharging,Fire,Heart,Snowflake];
const polar=(a:number,r:number)=>[500+Math.cos(a)*r,500+Math.sin(a)*r];
const jewels=nodes.map((_,i)=>{
 const k=Math.floor(i/5),j=i%5,angle=-Math.PI/2+k*Math.PI*2/5;
 return polar(angle+[0,-.32,.32,-.35,.35][j],[155,282,282,407,407][j]);
});
const items=[Crown,Hoodie,HandFist,Boot,MagicWand,Sun];
const colors=['#e6d9bb','#80e4aa','#7ac9ff','#cd9bff','#ffb04e','#ff728c'];
const spells=[MagicWand,Fire,Heart,Snowflake];
const tint=(color:string)=>({'--gem':color} as CSSProperties);
export function WorldKit({save,commit,skills,change}:{save:Save;commit:(s:Save)=>void;skills:boolean;change:(skills:boolean)=>void}){
 const id=save.fighter,f=FIGHTERS[id],lv=level(save.xp[id]),build=normalize(save.loadouts?.[id],lv);
 const [selected,pick]=useState(0),[item,inspect]=useState(0),[slot,setSlot]=useState(0),[reset,confirmReset]=useState(false);
 const [tab,open]=useState(0),[collection,setCollection]=useState(0);
 const {r,gear}=build,branch=Math.floor(selected/5),mask=build.mastery??0,price=skillPrice(selected),cost=spentPoints(build),free=points(lv)-cost;
 const moves=signatures[id];
 const [mastery,setMastery]=useState(!!moves);
 const [magic,setMagic]=useState(false);
 const personal=!!moves&&!magic;
 const labels=branches.map((name,i)=>personal&&i===4?'Attacken':name);
 function showMoves(){
  setMagic(false);setMastery(true);pick(20);confirmReset(false);
 }
 function showMagic(){
  setMagic(true);setMastery(false);pick(22);confirmReset(false);
  center(245,425,.78);
 }
 const skill=save.skills?.[id]??0,path=save.paths?.[id]??0;
 const masteryRank=Math.min(5,1+Math.floor(lv/10));
 const names=[f.special,f.special2,THIRD[id].name];
 function store(patch:Partial<Build>){
  commit({...save,loadouts:{...save.loadouts,[id]:normalize({...build,...patch},lv)}});
  confirmReset(false);
 }
 const prev=required(selected),locked=prev>=0&&!r[prev],relic=item>=18,ri=item-18;
 const has=(i:number)=>i>=18?save.relics?.includes(i-18):ownsGear(save,i);
 const active=(i:number)=>i>=18?save.equipped?.[id]===i-18:gear[i%6]===tierOf(i);
 function equip(i:number){
  inspect(i);open(0);
  if(!has(i))return;
  if(i<18)store({gear:toggleGear(gear,i)});
  else{const eq={...save.equipped};if(active(i))delete eq[id];else eq[id]=i-18;commit({...save,equipped:eq})}
 }

 const rank=r[selected],dependency=dependents(r,selected),Selected=talents[selected];
 const viewport=useRef<HTMLDivElement>(null),pinch=useRef(0);
 const [zoom,setZoom]=useState(.5);
 function overview(){
  const el=viewport.current;
  if(el)setZoom(Math.min(el.clientWidth,el.clientHeight)/1000);
 }
 useLayoutEffect(()=>{if(skills)overview()},[skills]);
 function center(x:number,y:number,z:number){
  const el=viewport.current;
  if(!el)return;
  setZoom(z);
  requestAnimationFrame(()=>{el.scrollLeft=x*z-el.clientWidth/2;el.scrollTop=y*z-el.clientHeight/2});
 }
 function scale(factor:number){
  const el=viewport.current;
  if(!el)return;
  const x=el.scrollWidth<=el.clientWidth?500:(el.scrollLeft+el.clientWidth/2)/zoom;
  const y=el.scrollHeight<=el.clientHeight?500:(el.scrollTop+el.clientHeight/2)/zoom;
  center(x,y,Math.max(Math.min(el.clientWidth,el.clientHeight)/1000,Math.min(2.4,zoom*factor)));
 }
 function focusBranch(index:number){
  if(index===4&&moves)showMoves();else setMastery(false);
  pick(index*5);confirmReset(false);
  const [x,y]=polar(-Math.PI/2+index*Math.PI*2/5,270);
  center(x,y,Math.max(.7,Math.min(1.3,(viewport.current?.clientHeight??300)/370)));
 }
 const colorslot=colors[item%6];
 return <section className="kit">
  <header><small>{f.name} · LV. {lv}</small><strong>{skills?'Fähigkeiten':'Ausrüstung'}</strong>
   <button onClick={()=>change(!skills)}>{skills?'Inventar':'Skillbaum'} →</button></header>
  {skills?<div className="tree-area" style={tint(colors[(branch+5)%6])}>
   <div className="talent-board">
    <nav>{labels.map((name,i)=>{
     const Icon=i===4&&personal?Crown:icons[i];
     return <button key={i} title={name} aria-label={name} aria-pressed={i===branch} style={tint(colors[(i+5)%6])} onClick={()=>focusBranch(i)}><Icon weight="fill"/></button>
    })}<button aria-label="Verkleinern" onClick={()=>scale(.8)}>−</button><button title="Übersicht / Originalgröße" onClick={overview}>{Math.round(zoom*100)}%</button><button aria-label="Vergrößern" onClick={()=>scale(1.25)}>+</button></nav>
    <div ref={viewport} className="talent-scroll" onWheel={e=>{if(!e.shiftKey)scale(e.deltaY>0?.9:1.1)}} onTouchMove={e=>{
     if(e.touches.length!==2)return;
     const a=e.touches[0],b=e.touches[1],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
     if(pinch.current)scale(d/pinch.current);
     pinch.current=d;
    }} onTouchEnd={()=>pinch.current=0}>
    <div className="constellation" style={{width:1000*zoom,height:1000*zoom}}>
     <svg viewBox="0 0 1000 1000" role="group" aria-label="Talentnetz">
      {[80,105,155,200,282,350,407,480].map(radius=><circle key={radius} cx="500" cy="500" r={radius} fill="none" stroke="#b89960" opacity=".19" strokeDasharray={radius%2?'3 7':undefined}/>)}
      {labels.map((name,k)=>{
       const [x,y]=polar(-Math.PI/2+k*Math.PI*2/5,472);
       return <text key={name} x={x} y={y} textAnchor="middle" fill={colors[(k+5)%6]} fontSize="24" fontWeight="bold">{name}</text>
      })}
      {jewels.map(([x,y],i)=>{
       if(personal&&i>=22&&i!==24&&!moves[i-22])return null;
       const prev=personal&&i>=22?20:required(i),[px,py]=jewels[prev]??[500,500],color=colors[(Math.floor(i/5)+5)%6];
       return <path key={i} d={'M'+px+' '+py+' L'+x+' '+y} stroke={personal&&i>=22?'#67def5':r[i]?color:'#9c7948'} strokeWidth={r[i]&&!(personal&&i>=22)?6:3} opacity={personal&&i>=22||prev<0||r[prev]?1:.55}/>
      })}
      <g role="button" aria-label="Charakterattacken" tabIndex={0} style={{cursor:'pointer'}} onClick={showMoves} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')showMoves()}}>
       <circle cx="500" cy="500" r="72" fill="#17121f" stroke={f.color} strokeWidth="6"/>
       <circle cx="500" cy="500" r="62" fill={f.color} fillOpacity=".22" stroke="#ffd99e" strokeWidth="3"/>
       <g transform="translate(470 454)" color="#ffdb90"><Crown size={60} weight="fill"/></g>
       <text x="500" y="539" textAnchor="middle" fontSize="28" fontWeight="bold" fill="#fff3cd">{free} P</text>
      </g>
      {jewels.map(([x,y],i)=>{
       if(personal&&i>=22){
        const index=i-22,move=moves[index];
        if(!move&&i!==24)return null;
        const title=move?.[0]??'Zauber',owned=!!(mask&(1<<index));
        const Glyph=i===24?MagicWand:Crown;
        const choose=()=>{if(i===24)return showMagic();showMoves();center(x,y,.9)};
        return <g key={i} role="button" tabIndex={0} aria-label={title} transform={'translate('+x+' '+y+')'} onClick={choose} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')choose()}}>
         <circle r="50" fill={owned?'#17637a':'#17182a'} stroke={i===24?'#cd9bff':'#76edff'} strokeWidth="5"/>
         <g transform="translate(-23 -23)" color={owned?'#ffde81':'#b3eeff'}><Glyph weight="fill" size={46}/></g>
         {zoom>.54&&<text y="76" textAnchor="middle" fill="#bcf7ff" fontSize="18">{title}{move&&!owned?' · '+skillPrice(i)+' P':''}</text>}
        </g>
       }
       const Icon=talents[i],color=colors[(Math.floor(i/5)+5)%6],locked=required(i)>=0&&!r[required(i)];
       const select=()=>{setMastery(false);pick(i);confirmReset(false);if(zoom<.55)center(x,y,.95)};
       return <g key={i} role="button" tabIndex={0} aria-label={nodes[i][0]+' · Rang '+r[i]+' von 4'} aria-pressed={i===selected} transform={'translate('+x+' '+y+')'} onClick={select} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')select()}}>
        <circle r="60" fill="transparent"/>
        <circle r="48" stroke={i===selected?'#fff0c1':'#a17a43'} strokeWidth={i===selected?5:2} fill="#100f18"/>
        <circle r="34" fill={r[i]?color+'55':'#261f27'} stroke={locked?'#57483a':color} strokeWidth="4"/>
        <g transform="translate(-21 -21)" color={locked?'#928579':color}><Icon size={42} weight="fill"/></g>
        {[0,1,2,3].map(q=><circle key={q} cx={Math.cos(q*Math.PI/2)*49} cy={Math.sin(q*Math.PI/2)*49} r="10" stroke="#d0a765" strokeWidth="3" fill={r[i]>q?color:'#271f22'}/>)}
        {zoom>.54&&<text y="78" textAnchor="middle" fill="#ffe8be" fontSize="16">{nodes[i][0]} · {skillPrice(i)} P</text>}
       </g>
      })}
     </svg>
    </div></div>
   </div>
   <aside>
    <button className="hero-branch" aria-expanded={mastery} onClick={()=>mastery?setMastery(false):showMoves()}><Crown weight="fill"/>{mastery?'Attacken · '+f.name+' ▾': 'Attacken · '+f.name}</button>
    {mastery?<div className="mastery">
     <small>{f.name} · {free} P frei · Rang {masteryRank}/5</small>
     {signatures[id]?.map(([title,desc],i)=>{
      const bit=1<<i,owned=!!(mask&bit),active=build.spells.includes(i+4);
      return <button className="unique" key={title} aria-pressed={active} disabled={!owned&&free<skillPrice(22+i)} onClick={()=>store({mastery:mask|bit,spells:build.spells.map((v,j)=>active?v===i+4?0:v:j===i?i+4:v)})}>
       <strong>{title} · {active?['I','II','III'][build.spells.indexOf(i+4)]+' · Ablegen':(owned?'Einsetzen · ':skillPrice(22+i)+' Punkte · ')+['I','II'][i]}</strong><br/>{desc}</button>
     })}
     {moves&&<button style={{gridColumn:'1/-1'}} onClick={showMagic}>Allgemeine Zauber →</button>}
     {names.map((name,i)=><button key={i} aria-pressed={i===skill} onClick={()=>commit({...save,skills:{...save.skills,[id]:i}})}>{['I','II','III'][i]}　{name}</button>)}
     <p>Bonus bei jeder Aktivierung von {names[skill]}</p>
     {[1,2,5,10].map((level,i)=><button key={i} disabled={lv<level} aria-pressed={path===i} onClick={()=>commit({...save,paths:{...save.paths,[id]:i}})}>{lv<level?'Lv. '+level+' · ':''}{['Ohne Bonus','+'+3*masteryRank+' PP','+'+2*masteryRank+' LP','+'+3*masteryRank+' Schaden'][i]}</button>)}
    </div>:<>
    <small>◆ {free} {free===1?'Punkt':'Punkte'} frei</small>
    <h3><Selected weight="fill"/> {nodes[selected][0]}</h3>
    <div className="ranks" aria-label={'Rang '+rank+' von 4'}>{[1,2,3,4].map(n=><i key={n} data-lit={rank>=n}/>)}</div>
    <p>{price} P pro Rang · {nodes[selected][1]}{selected<22?' pro Rang':' · 50 PP'}</p>
    <div className="preview-rank">{talentValue(selected,rank)}{rank<4&&<> → <strong>{talentValue(selected,rank+1)}</strong></>}</div>
    {locked?<button onClick={()=>{pick(prev);center(jewels[prev][0],jewels[prev][1],Math.max(zoom,.85))}}>Erst {nodes[prev][0]} →</button>:<button className="gold" disabled={free<price||rank===4} onClick={()=>store({r:r.map((v,i)=>i===selected?v+1:v)})}>{rank===4?'Maximaler Rang':free>=price?(selected>=22&&!rank?'Freischalten':'Rang erhöhen')+' · '+price+' P':price+' P nötig · '+(price-free)+' fehlen'}</button>}
    {selected>=22&&rank>0&&<button onClick={()=>{open(1);change(false)}}>Zauber einsetzen</button>}
    {rank>0&&<button disabled={rank===1&&dependency!==-1} onClick={()=>store({r:r.map((v,i)=>i===selected?v-1:v)})}>{rank===1&&dependency!==-1?'Benötigt für '+nodes[dependency][0]:price+(price===1?' Punkt':' Punkte')+' zurückholen'}</button>}
    <button className="reset-tree" disabled={!cost} onClick={()=>reset?store({r:[],spells:[],mastery:0}):confirmReset(true)}>{reset?'Alle '+cost+' Punkte erstatten?':'Baum zurücksetzen'}</button>
    {reset&&<button onClick={()=>confirmReset(false)}>Abbrechen</button>}
    </>}
   </aside>
  </div>:<div className="kit-grid">
   <div className="paperdoll" data-color={save.colors?.[id]}><Outfit styleId={build.style} id={id} street={build.street} gear={gear} night={save.colors?.[id]===4}/>
    {items.map((_,slot)=>{const i=gearIndex(slot,gear[slot]);return <button key={i} title={equipment[i][0]} style={tint(colors[slot])} aria-label={equipment[i][0]} aria-pressed={active(i)} onClick={()=>{inspect(i);setCollection(tierOf(i)-1);open(0)}}><ItemArt index={i} gear/></button>})}
   </div>
   <section><nav>{['Tasche','Zauber','Funde','Skin','Extras'].map((name,i)=><button key={i} aria-pressed={tab===i} onClick={()=>open(i)}>{name}</button>)}</nav>
   {tab===4?<Extras save={save} commit={commit}/>:tab===0?<><div className="collection-tabs">{collections.map((t,i)=><button key={i} aria-pressed={collection===i} onClick={()=>{setCollection(i);inspect(i*6)}}>{t}</button>)}</div><div className="pack">{Array.from({length:12},(_,j)=>{
    const i=j<6?collection*6+j:18+j-6;

    return <button key={i} style={tint(colors[i%6])} aria-label={i<18?equipment[i][0]:relics[i-18]} aria-pressed={item===i} data-empty={!has(i)} onClick={()=>inspect(i)}><ItemArt index={i<18?i:i-12} gear={i<18}/>{active(i)?<Check/>:!has(i)?<LockKey/>:null}</button>
   })}</div><p>{gear.filter(Boolean).length}/6 angelegt · {save.equipped?.[id]!==undefined?relics[save.equipped[id]]:'Kein Relikt'}</p></>:tab===1?<><p>Platz wählen, dann Zauber einsetzen.</p>
    <div className="slots">{build.spells.map((v,i)=><button key={i} aria-pressed={slot===i} onClick={()=>setSlot(i)}>{['I','II','III'][i]}<br/>{v>=4?signatures[id]?.[v-4]?.[0]:v?nodes[21+v][0]:names[i]}</button>)}</div>
    {signatures[id]?.map(([title],i)=><button className="spell-row" key={title} disabled={!(mask&(1<<i))} aria-pressed={build.spells[slot]===4+i} onClick={()=>store({spells:build.spells.map((v,k)=>k===slot?4+i:v===4+i?0:v)})}><Crown/>{title}</button>)}
    {spells.map((Icon,i)=><button className="spell-row" key={i} disabled={i>0&&!r[21+i]} aria-pressed={build.spells[slot]===i} onClick={()=>store({spells:build.spells.map((v,k)=>k===slot?i:v===i?0:v)})}><Icon/>{i?nodes[21+i][0]:names[slot]} {i>0&&!r[21+i]?'· Gesperrt':''}</button>)}</>:tab===3?<div className="skin-set" style={{overflowY:"auto",maxHeight:"100%"}}><Street owned={save.streetOwned} value={build.street} change={street=>store({street})}/>
    {[0,4,1,2,3].map(i=><button key={i} disabled={lv<[1,3,8,20,1][i]} aria-pressed={(save.colors?.[id]??0)===i} onClick={()=>commit({...save,colors:{...save.colors,[id]:i}})}><ItemArt index={i===4?1:10}/> {['Original','Polar · Lv. 3','Neon · Lv. 8','Gold · Lv. 20','Nachtzug'][i]}</button>)}
   </div>:<>
    <p>{save.boost} Funde aktiv · +{save.boost*5} LP</p>
    {save.done.map(i=><div key={i}><ItemArt index={12+i}/> {sites[i].item}</div>)}
    <button disabled={save.boost===save.done.length} onClick={()=>commit({...save,boost:save.done.length})}>Alle anlegen</button></>}
   </section>
   {tab===4?<aside><small>Aktive Extras</small><h3>Loadout</h3><p>Lege einen Look und ein Kampfitem an. Das Item lädt sich vor jedem Raum wieder auf. Im PvP wird nur dein Look übertragen.</p></aside>:tab===0?<aside style={tint(colorslot)}><ItemArt index={relic?ri+6:item} gear={!relic}/><small>{relic?grades[ri]:collections[tierOf(item)-1]+' · Ausrüstung'}</small><h3>{relic?relics[ri]:equipment[item][0]}</h3>
    <p>{relic?'+'+(ri+1)*4+' LP':equipment[item][1]}</p>
    {has(item)?<button className="gold" onClick={()=>equip(item)}>{active(item)?'Ablegen':'Anlegen'}</button>:<p>{relic?'Aus Beutetruhen':sites[item-1].name+' abschließen oder beim Händler kaufen'}</p>}
   </aside>:tab===3?<aside><small>Charakter-Skin</small><h3>{['Original','Polar','Neon','Gold','Nachtzug'][save.colors?.[id]??0]}</h3><p>Kaufe die Teile beim Händler unter Streetwear. Dein Look gilt für diesen Kämpfer auch in 1vs1 und 2vs2. Im PvP zählt nur das Aussehen.</p></aside>:<aside><small>{tab===1?'Zauberkunst':'Sammlung'}</small><h3>{tab===1?'50 PP':save.done.length+' / '+sites.length}</h3>
   <p>{tab===1?'Persönliche Attacken im Skillbaum freischalten. Hier wählst du den Platz für den Kampf.':'Jeder erste Missionssieg bringt ein Fundstück für alle Charaktere.'}</p>
   <button onClick={()=>change(true)}>Skillbaum →</button></aside>}
  </div>}
 </section>
}
