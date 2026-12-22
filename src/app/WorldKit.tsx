import {useState,type CSSProperties} from 'react';
import {Boot,Hoodie,HandFist,MagicWand,Sun,Crown,Heart,Shield,Sword,Lightning,StarFour,LockKey,Fire,Snowflake,Check} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import {THIRD} from '@/lib/special-three';
import {branches,nodes,points,normalize,required,equipment,type Build} from '@/lib/world-build';
import {grades,relics,level,sites,type Save} from '@/lib/expedition';
import {Outfit} from './Outfit';
import {ItemArt} from './Loot';

const icons=[Heart,Shield,Sword,Lightning,StarFour];
const items=[Crown,Hoodie,HandFist,Boot,MagicWand,Sun];
const colors=['#e6d9bb','#80e4aa','#7ac9ff','#cd9bff','#ffb04e','#ff728c'];
const spells=[MagicWand,Fire,Heart,Snowflake];
const tint=(color:string)=>({'--gem':color} as CSSProperties);
export function WorldKit({save,commit,skills,change}:{save:Save;commit:(s:Save)=>void;skills:boolean;change:(skills:boolean)=>void}){
 const id=save.fighter,f=FIGHTERS[id],lv=level(save.xp[id]),build=normalize(save.loadouts?.[id],lv);
 const [selected,pick]=useState(0),[item,inspect]=useState(0),[slot,setSlot]=useState(0),[reset,confirmReset]=useState(false);
 const [tab,open]=useState(0);
 const {r,gear}=build,branch=Math.floor(selected/5),cost=r.reduce((a,b)=>a+b,0),free=points(lv)-cost;
 const names=[f.special,f.special2,THIRD[id].name];
 function store(patch:Partial<Build>){
  commit({...save,loadouts:{...save.loadouts,[id]:normalize({...build,...patch},lv)}});
  confirmReset(false);
 }
 const prev=required(selected),locked=prev>=0&&!r[prev],relic=item>=6,ri=item-6;
 const has=(i:number)=>i>=6?save.relics?.includes(i-6):i===0||save.done.includes(i-1)||save.bought?.includes(i);
 const active=(i:number)=>i>=6?save.equipped?.[id]===i-6:!!gear[i];
 function equip(i:number){
  inspect(i);open(0);
  if(!has(i))return;
  if(i<6)store({gear:gear.map((v,k)=>k===i?1-v:v)});
  else{const eq={...save.equipped};if(active(i))delete eq[id];else eq[id]=i-6;commit({...save,equipped:eq})}
 }

 const colorslot=colors[item%6];
 return <section className="kit">
  <header><small>{f.name} · LV. {lv}</small><strong>{skills?'Fähigkeiten':'Ausrüstung'}</strong>
   <button onClick={()=>change(!skills)}>{skills?'Inventar':'Skillbaum'} →</button></header>
  {skills?<div className="tree-area">
   <nav>{branches.map((name,i)=>{const Icon=icons[i];return <button key={i} style={tint(colors[(i+5)%6])} aria-pressed={i===branch} onClick={()=>{pick(i*5);confirmReset(false)}}><Icon weight="fill"/>{i===3?'Geschwindigkeit':name}<b>{r.slice(i*5,i*5+5).reduce((a,b)=>a+b,0)}</b></button>})}</nav>
   <div className={'skill-web '+(branch===4?'magic':'')} style={tint(colors[(branch+5)%6])}>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none">{branch===4?<path d="M50 17 L24 50 H76 L76 83 H24"/>:<path d="M50 17 L24 50 V83 M50 17 L76 50 V83"/>}</svg>
    {nodes.slice(branch*5,branch*5+5).map(([name],j)=>{
     const i=branch*5+j,Icon=i>=22?spells[i-21]:[icons[branch],Lightning,Heart,Shield,StarFour][j];
     return <button key={i} className={'node n'+j} data-lit={!!r[i]} aria-pressed={i===selected} onPointerUp={e=>{if(e.pointerType==="touch"){pick(i);confirmReset(false)}}} onClick={()=>{pick(i);confirmReset(false)}}><Icon weight="fill"/><span>{name} · {r[i]}/4</span></button>
    })}
   </div>
   <aside><small>{free} {free===1?'Punkt':'Punkte'} frei</small><h3>{nodes[selected][0]}</h3>
    <p>{nodes[selected][1]}{selected<22?' pro Rang':''}</p>
    {selected>=22&&<small>{['Direkttreffer','Selbstheilung','Verlangsamung'][selected-22]} · 50 PP</small>}
    <button className="gold" disabled={locked||!free||r[selected]===4} onClick={()=>store({r:r.map((v,i)=>i===selected?v+1:v)})}>{locked?nodes[prev][0]+' nötig':r[selected]===4?'Maximal':free?'Rang erhöhen · 1 P':'Level aufsteigen'}</button>
    {selected>=22&&r[selected]>0&&<button onClick={()=>{open(1);change(false)}}>Zauber einsetzen</button>}
    <button disabled={!cost} onClick={()=>reset?store({r:[],spells:[]}):confirmReset(true)}>{reset?'Alle Punkte erstatten?':'Baum zurücksetzen'}</button>
   </aside>
  </div>:<div className="kit-grid">
   <div className="paperdoll" data-color={save.colors?.[id]}><Outfit id={id} gear={gear} night={save.colors?.[id]===4}/>
    {items.map((Icon,i)=><button key={i} title={equipment[i][0]} style={tint(colors[i])} aria-label={equipment[i][0]} aria-pressed={active(i)} onClick={()=>{inspect(i);open(0)}}><ItemArt index={i}/></button>)}
   </div>
   <section><nav>{['Tasche','Zauber','Funde','Skin'].map((name,i)=><button key={i} aria-pressed={tab===i} onClick={()=>open(i)}>{name}</button>)}</nav>
   {tab===0?<><div className="pack">{Array.from({length:12},(_,i)=>{

    return <button key={i} style={tint(colors[i%6])} aria-label={i<6?equipment[i][0]:relics[i-6]} aria-pressed={item===i} data-empty={!has(i)} onClick={()=>inspect(i)}><ItemArt index={i}/>{active(i)?<Check/>:!has(i)?<LockKey/>:null}</button>
   })}</div><p>{gear.reduce((a,b)=>a+b,0)}/6 angelegt · {save.equipped?.[id]!==undefined?relics[save.equipped[id]]:'Kein Relikt'}</p></>:tab===1?<><p>Platz wählen, dann Zauber einsetzen.</p>
    <div className="slots">{build.spells.map((v,i)=><button key={i} aria-pressed={slot===i} onClick={()=>setSlot(i)}>{['I','II','III'][i]}<br/>{v?nodes[21+v][0]:names[i]}</button>)}</div>
    {spells.map((Icon,i)=><button className="spell-row" key={i} disabled={i>0&&!r[21+i]} aria-pressed={build.spells[slot]===i} onClick={()=>store({spells:build.spells.map((v,k)=>k===slot?i:v===i?0:v)})}><Icon/>{i?nodes[21+i][0]:names[slot]} {i>0&&!r[21+i]?'· Gesperrt':''}</button>)}</>:tab===3?<div className="skin-set">
    {[0,4,1,2,3].map(i=><button key={i} disabled={lv<[1,3,8,20,1][i]} aria-pressed={(save.colors?.[id]??0)===i} onClick={()=>commit({...save,colors:{...save.colors,[id]:i}})}><ItemArt index={i===4?1:10}/> {['Original','Polar · Lv. 3','Neon · Lv. 8','Gold · Lv. 20','Nachtzug'][i]}</button>)}
   </div>:<>
    <p>{save.boost} Funde aktiv · +{save.boost*5} LP</p>
    {save.done.map(i=><div key={i}><ItemArt index={12+i}/> {sites[i].item}</div>)}
    <button disabled={save.boost===save.done.length} onClick={()=>commit({...save,boost:save.done.length})}>Alle anlegen</button></>}
   </section>
   {tab===0?<aside style={tint(colorslot)}><ItemArt index={item}/><small>{relic?grades[ri]:'Ausrüstung'}</small><h3>{relic?relics[ri]:equipment[item][0]}</h3>
    <p>{relic?'+'+(ri+1)*4+' LP':equipment[item][1]}</p>
    {has(item)?<button className="gold" onClick={()=>equip(item)}>{active(item)?'Ablegen':'Anlegen'}</button>:<p>{relic?'Aus Beutetruhen':sites[item-1].name+' abschließen oder beim Händler kaufen'}</p>}
   </aside>:tab===3?<aside><small>Charakter-Skin</small><h3>{['Original','Polar','Neon','Gold','Nachtzug'][save.colors?.[id]??0]}</h3><p>Dein Look bleibt beim Wechsel der Ausrüstung erhalten. Nachtzug färbt Jacke und Schuhe karminrot.</p></aside>:<aside><small>{tab===1?'Zauberkunst':'Sammlung'}</small><h3>{tab===1?'50 PP':save.done.length+' / '+sites.length}</h3>
   <p>{tab===1?'Neue Zauber im Magiezweig lernen. Feuerlanze trifft direkt, Quelllicht heilt und Frostnova bremst.':'Jeder erste Missionssieg bringt ein Fundstück für alle Charaktere.'}</p>
   <button onClick={()=>change(true)}>Skillbaum →</button></aside>}
  </div>}
 </section>
}
