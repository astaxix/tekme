import {useState,type CSSProperties} from 'react';
import {HeartBreak,Heartbeat,FirstAid,Feather,Spiral,ArrowsOut,ShieldChevron,ShieldPlus,ShieldCheck,ArrowFatUp,SneakerMove,Flame,BatteryCharging,Boot,Hoodie,HandFist,MagicWand,Sun,Crown,Heart,Shield,Sword,Lightning,StarFour,LockKey,Fire,Snowflake,Check} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import {THIRD} from '@/lib/special-three';
import {talentValue,dependents,branches,nodes,points,normalize,required,equipment,collections,gearIndex,tierOf,ownsGear,toggleGear,type Build} from '@/lib/world-build';
import {grades,relics,level,sites,type Save} from '@/lib/expedition';
import {Street} from './Street';
import {Outfit} from './Outfit';
import {ItemArt} from './Loot';

const icons=[Heart,Shield,Sword,Lightning,StarFour];
const talents=[Heart,Heartbeat,FirstAid,Sun,HeartBreak,Shield,ShieldChevron,ShieldPlus,ShieldCheck,Lightning,Sword,HandFist,Boot,Flame,ArrowsOut,Lightning,Feather,SneakerMove,ArrowFatUp,Spiral,StarFour,BatteryCharging,Fire,Heart,Snowflake];
const paths=['M50 15 Q50 32 24 32 V47','M50 15 Q50 32 76 32 V47','M24 47 V79','M76 47 V79'];
const magicPaths=[paths[0],'M24 47 H76','M76 47 V79','M76 79 H24'];
const items=[Crown,Hoodie,HandFist,Boot,MagicWand,Sun];
const colors=['#e6d9bb','#80e4aa','#7ac9ff','#cd9bff','#ffb04e','#ff728c'];
const spells=[MagicWand,Fire,Heart,Snowflake];
const tint=(color:string)=>({'--gem':color} as CSSProperties);
export function WorldKit({save,commit,skills,change}:{save:Save;commit:(s:Save)=>void;skills:boolean;change:(skills:boolean)=>void}){
 const id=save.fighter,f=FIGHTERS[id],lv=level(save.xp[id]),build=normalize(save.loadouts?.[id],lv);
 const [selected,pick]=useState(0),[item,inspect]=useState(0),[slot,setSlot]=useState(0),[reset,confirmReset]=useState(false);
 const [tab,open]=useState(0),[collection,setCollection]=useState(0);
 const {r,gear}=build,branch=Math.floor(selected/5),cost=r.reduce((a,b)=>a+b,0),free=points(lv)-cost;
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
 const colorslot=colors[item%6];
 return <section className="kit">
  <header><small>{f.name} · LV. {lv}</small><strong>{skills?'Fähigkeiten':'Ausrüstung'}</strong>
   <button onClick={()=>change(!skills)}>{skills?'Inventar':'Skillbaum'} →</button></header>
  {skills?<div className="tree-area" style={tint(colors[(branch+5)%6])}>
   <nav>{branches.map((name,i)=>{
    const Icon=icons[i],used=r.slice(i*5,i*5+5).reduce((a,b)=>a+b,0);
    return <button key={i} style={tint(colors[(i+5)%6])} aria-pressed={i===branch} onClick={()=>{pick(i*5);confirmReset(false)}}>
     <Icon weight="fill"/>{i===3?'Geschwindigkeit':name}<b>{used}</b><i style={{width:used*5+'%'}}/>
    </button>
   })}</nav>
   <div className={'skill-web '+(branch===4?'magic':'')}>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
     {(branch===4?magicPaths:paths).map((d,j)=>{
      const i=branch*5+j+1;
      return <path key={j} d={d} className={r[i]?'learned':r[required(i)]?'available':''}/>
     })}
    </svg>
    {nodes.slice(branch*5,branch*5+5).map(([name],j)=>{
     const i=branch*5+j,Icon=talents[i],blocked=required(i)>=0&&!r[required(i)];
     return <button key={i} className={'node n'+j} data-lit={!!r[i]} data-locked={blocked} aria-pressed={i===selected} aria-label={name+' · Rang '+r[i]+' von 4'} onPointerUp={e=>{if(e.pointerType==="touch"){pick(i);confirmReset(false)}}} onClick={()=>{pick(i);confirmReset(false)}}>
      <Icon weight="fill"/><b>{blocked?<LockKey weight="fill"/>:r[i]===4?<Check weight="bold"/>:r[i]}</b><span>{name}</span>
     </button>
    })}
   </div>
   <aside>
    <small>◆ {free} {free===1?'Punkt':'Punkte'} frei</small>
    <h3><Selected weight="fill"/> {nodes[selected][0]}</h3>
    <div className="ranks" aria-label={'Rang '+rank+' von 4'}>{[1,2,3,4].map(n=><i key={n} data-lit={rank>=n}/>)}</div>
    <p>{nodes[selected][1]}{selected<22?' pro Rang':' · 50 PP'}</p>
    <div className="preview-rank">{talentValue(selected,rank)}{rank<4&&<> → <strong>{talentValue(selected,rank+1)}</strong></>}</div>
    {locked?<button onClick={()=>pick(prev)}>Erst {nodes[prev][0]} →</button>:<button className="gold" disabled={!free||rank===4} onClick={()=>store({r:r.map((v,i)=>i===selected?v+1:v)})}>{rank===4?'Maximaler Rang':free?(selected>=22&&!rank?'Freischalten':'Rang erhöhen')+' · 1 P':'Keine Punkte frei'}</button>}
    {selected>=22&&rank>0&&<button onClick={()=>{open(1);change(false)}}>Zauber einsetzen</button>}
    {rank>0&&<button disabled={rank===1&&dependency!==-1} onClick={()=>store({r:r.map((v,i)=>i===selected?v-1:v)})}>{rank===1&&dependency!==-1?'Benötigt für '+nodes[dependency][0]:'1 Punkt zurückholen'}</button>}
    <button className="reset-tree" disabled={!cost} onClick={()=>reset?store({r:[],spells:[]}):confirmReset(true)}>{reset?'Alle '+cost+' Punkte erstatten?':'Baum zurücksetzen'}</button>
    {reset&&<button onClick={()=>confirmReset(false)}>Abbrechen</button>}
   </aside>
  </div>:<div className="kit-grid">
   <div className="paperdoll" data-color={save.colors?.[id]}><Outfit id={id} street={build.street} gear={gear} night={save.colors?.[id]===4}/>
    {items.map((_,slot)=>{const i=gearIndex(slot,gear[slot]);return <button key={i} title={equipment[i][0]} style={tint(colors[slot])} aria-label={equipment[i][0]} aria-pressed={active(i)} onClick={()=>{inspect(i);setCollection(tierOf(i)-1);open(0)}}><ItemArt index={i} gear/></button>})}
   </div>
   <section><nav>{['Tasche','Zauber','Funde','Skin'].map((name,i)=><button key={i} aria-pressed={tab===i} onClick={()=>open(i)}>{name}</button>)}</nav>
   {tab===0?<><div className="collection-tabs">{collections.map((t,i)=><button key={i} aria-pressed={collection===i} onClick={()=>{setCollection(i);inspect(i*6)}}>{t}</button>)}</div><div className="pack">{Array.from({length:12},(_,j)=>{
    const i=j<6?collection*6+j:18+j-6;

    return <button key={i} style={tint(colors[i%6])} aria-label={i<18?equipment[i][0]:relics[i-18]} aria-pressed={item===i} data-empty={!has(i)} onClick={()=>inspect(i)}><ItemArt index={i<18?i:i-12} gear={i<18}/>{active(i)?<Check/>:!has(i)?<LockKey/>:null}</button>
   })}</div><p>{gear.filter(Boolean).length}/6 angelegt · {save.equipped?.[id]!==undefined?relics[save.equipped[id]]:'Kein Relikt'}</p></>:tab===1?<><p>Platz wählen, dann Zauber einsetzen.</p>
    <div className="slots">{build.spells.map((v,i)=><button key={i} aria-pressed={slot===i} onClick={()=>setSlot(i)}>{['I','II','III'][i]}<br/>{v?nodes[21+v][0]:names[i]}</button>)}</div>
    {spells.map((Icon,i)=><button className="spell-row" key={i} disabled={i>0&&!r[21+i]} aria-pressed={build.spells[slot]===i} onClick={()=>store({spells:build.spells.map((v,k)=>k===slot?i:v===i?0:v)})}><Icon/>{i?nodes[21+i][0]:names[slot]} {i>0&&!r[21+i]?'· Gesperrt':''}</button>)}</>:tab===3?<div className="skin-set" style={{overflowY:"auto",maxHeight:"100%"}}><Street owned={save.streetOwned} value={build.street} change={street=>store({street})}/>
    {[0,4,1,2,3].map(i=><button key={i} disabled={lv<[1,3,8,20,1][i]} aria-pressed={(save.colors?.[id]??0)===i} onClick={()=>commit({...save,colors:{...save.colors,[id]:i}})}><ItemArt index={i===4?1:10}/> {['Original','Polar · Lv. 3','Neon · Lv. 8','Gold · Lv. 20','Nachtzug'][i]}</button>)}
   </div>:<>
    <p>{save.boost} Funde aktiv · +{save.boost*5} LP</p>
    {save.done.map(i=><div key={i}><ItemArt index={12+i}/> {sites[i].item}</div>)}
    <button disabled={save.boost===save.done.length} onClick={()=>commit({...save,boost:save.done.length})}>Alle anlegen</button></>}
   </section>
   {tab===0?<aside style={tint(colorslot)}><ItemArt index={relic?ri+6:item} gear={!relic}/><small>{relic?grades[ri]:collections[tierOf(item)-1]+' · Ausrüstung'}</small><h3>{relic?relics[ri]:equipment[item][0]}</h3>
    <p>{relic?'+'+(ri+1)*4+' LP':equipment[item][1]}</p>
    {has(item)?<button className="gold" onClick={()=>equip(item)}>{active(item)?'Ablegen':'Anlegen'}</button>:<p>{relic?'Aus Beutetruhen':sites[item-1].name+' abschließen oder beim Händler kaufen'}</p>}
   </aside>:tab===3?<aside><small>Charakter-Skin</small><h3>{['Original','Polar','Neon','Gold','Nachtzug'][save.colors?.[id]??0]}</h3><p>Kaufe die Teile beim Händler unter Streetwear. Dein Look gilt für diesen Kämpfer auch in 1vs1 und 2vs2. Im PvP zählt nur das Aussehen.</p></aside>:<aside><small>{tab===1?'Zauberkunst':'Sammlung'}</small><h3>{tab===1?'50 PP':save.done.length+' / '+sites.length}</h3>
   <p>{tab===1?'Neue Zauber im Magiezweig lernen. Feuerlanze trifft direkt, Quelllicht heilt und Frostnova bremst.':'Jeder erste Missionssieg bringt ein Fundstück für alle Charaktere.'}</p>
   <button onClick={()=>change(true)}>Skillbaum →</button></aside>}
  </div>}
 </section>
}
