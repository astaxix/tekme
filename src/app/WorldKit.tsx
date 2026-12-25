import {signatures} from '@/lib/story-moves';
import {useLayoutEffect,useRef,useState,type CSSProperties} from 'react';
import {HeartBreak,Heartbeat,FirstAid,Feather,Spiral,ArrowsOut,ShieldChevron,ShieldPlus,ShieldCheck,ArrowFatUp,SneakerMove,Flame,BatteryCharging,Boot,Hoodie,HandFist,MagicWand,Sun,Crown,Heart,Shield,Sword,Lightning,StarFour,LockKey,Fire,Snowflake,Check} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import {THIRD} from '@/lib/special-three';
import {talentValue,dependents,branches,nodes,skillPrice,spentPoints,points,normalize,required,equipment,capstones,keystones,KEYSTONE_PRICE,branchProgress,crowned,setBonuses,setCount,rarities,totals,collections,gearIndex,tierOf,ownsGear,toggleGear,type Build} from '@/lib/world-build';
import {grades,relics,level,sites,type Save} from '@/lib/expedition';
import {Extras} from './Extras';
import {Street} from './Street';
import {Outfit} from './Outfit';
import {ItemArt} from './Loot';
import './talents.css';

const icons=[Heart,Shield,Sword,Lightning,StarFour];
const talents=[Heart,Heartbeat,FirstAid,Sun,HeartBreak,Shield,ShieldChevron,ShieldPlus,ShieldCheck,Lightning,Sword,HandFist,Boot,Flame,ArrowsOut,Lightning,Feather,SneakerMove,ArrowFatUp,Spiral,StarFour,BatteryCharging,Fire,Heart,Snowflake];
const polar=(a:number,r:number)=>[500+Math.cos(a)*r,500+Math.sin(a)*r];
const jewels=nodes.map((_,i)=>{
 const k=Math.floor(i/5),j=i%5,angle=-Math.PI/2+k*Math.PI*2/5;
 return polar(angle+[0,-.32,.32,-.35,.35][j],[152,264,264,376,376][j]);
});
const items=[Crown,Hoodie,HandFist,Boot,MagicWand,Sun];
// Shared by gear slots and talent branches: Leben, Rüstung, Stärke, Tempo, Zauber use index 5,0,1,2,3.
const colors=['#ffd166','#ff8a3d','#4fc3ff','#c08bff','#ffb04e','#ff5f7e'];
const hex=(radius:number)=>Array.from({length:6},(_,i)=>{const a=Math.PI/3*i-Math.PI/2;return (Math.cos(a)*radius).toFixed(1)+','+(Math.sin(a)*radius).toFixed(1)}).join(' ');
// Four rank segments around a talent, starting at the top.
const segment=(i:number,radius:number)=>{const a=-Math.PI/2+i*Math.PI/2+.13,b=a+Math.PI/2-.26;return 'M'+Math.cos(a)*radius+' '+Math.sin(a)*radius+'A'+radius+' '+radius+' 0 0 1 '+Math.cos(b)*radius+' '+Math.sin(b)*radius};
const curve=(px:number,py:number,x:number,y:number)=>{const bend=.13;return 'M'+px+' '+py+' Q'+((px+x)/2-(y-py)*bend)+' '+((py+y)/2+(x-px)*bend)+' '+x+' '+y};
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
      <defs>
       {[0,1,2,3,4].map(k=><radialGradient key={k} id={'gem'+k} cx=".36" cy=".26" r=".85"><stop stopColor="#fff"/><stop offset=".28" stopColor={colors[(k+5)%6]}/><stop offset="1" stopColor="#1c0d2b"/></radialGradient>)}
       {[0,1,2,3,4].map(k=><radialGradient key={k} id={'aura'+k}><stop stopColor={colors[(k+5)%6]} stopOpacity=".75"/><stop offset="1" stopColor={colors[(k+5)%6]} stopOpacity="0"/></radialGradient>)}
       <radialGradient id="gem-dark" cx=".4" cy=".25" r=".9"><stop stopColor="#4c4262"/><stop offset="1" stopColor="#120b1c"/></radialGradient>
       <linearGradient id="bezel" x2=".6" y2="1"><stop stopColor="#fff3c4"/><stop offset=".45" stopColor="#c48b3c"/><stop offset="1" stopColor="#5a3315"/></linearGradient>
      </defs>
      {labels.map((_,k)=>{const [x,y]=polar(-Math.PI/2+k*Math.PI*2/5,300);return <circle key={k} cx={x} cy={y} r="235" fill={'url(#aura'+k+')'} opacity={.1+.05*branchProgress(r,k)}/>})}
      <g className="rune-ring" fill="none" stroke="#d9a95c">
       <circle cx="500" cy="500" r="208" opacity=".22" strokeDasharray="2 12" strokeWidth="5"/>
       <circle cx="500" cy="500" r="320" opacity=".2" strokeDasharray="60 14 4 14" strokeWidth="2"/>
       <circle cx="500" cy="500" r="430" opacity=".24" strokeDasharray="3 19" strokeWidth="7"/>
      </g>
      {labels.map((name,k)=>{
       const angle=-Math.PI/2+k*Math.PI*2/5,[x,y]=polar(angle,452),[tx,ty]=polar(angle,376),color=colors[(k+5)%6],lit=crowned(r,k);
       const stone=build.keystones?.[k]??0,show=()=>{setMastery(false);if(Math.floor(selected/5)!==k)pick(k*5);confirmReset(false);center(x,Math.max(120,y),.95)};
       return <g key={k} className="capstone" data-lit={lit} data-open={lit&&!stone&&free>=KEYSTONE_PRICE} role="button" tabIndex={0} aria-label={'Schlüsseltalent '+name} onClick={show} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')show()}}>
        <title>{capstones[k][0]+' · '+capstones[k][1]}</title>
        {lit&&<circle cx={x} cy={y} r="78" fill={'url(#aura'+k+')'}/>}
        <g transform={'translate('+x+' '+y+')'}><polygon points={hex(41)} fill="url(#bezel)"/><polygon points={hex(35)} fill={lit?'url(#gem'+k+')':'url(#gem-dark)'}/>
         <g transform="translate(-19 -20)" color={lit?'#fff':'#87799d'}><Crown size={38} weight="fill"/></g>{stone>0&&<circle r="47" fill="none" stroke="#fff3c4" strokeWidth="5" strokeDasharray="18 7"/>}</g>
        {stone>0&&<text x={x} y={Math.min(990,y+62)} textAnchor="middle" className="node-name" fontSize="18">{keystones[k][stone-1][0]}</text>}
        <text x={tx} y={ty} textAnchor="middle" fill={color} className="branch-name" fontSize="25">{name}</text>
        <text x={tx} y={ty+24} textAnchor="middle" className="branch-name" fontSize="17" fill={lit?'#ffe9a8':'#b9abc9'}>{branchProgress(r,k)+' / 5'}</text>
       </g>
      })}
      {jewels.map(([x,y],i)=>{
       if(personal&&i>=22&&i!==24&&!moves[i-22])return null;
       const own=personal&&i>=22,prev=own?20:required(i),[px,py]=jewels[prev]??[500,500],color=own?'#67def5':colors[(Math.floor(i/5)+5)%6],lit=!own&&r[i]>0,open=own||prev<0||r[prev]>0,d=curve(px,py,x,y);
       return <g key={i} fill="none" strokeLinecap="round">
        <path d={d} stroke="#0b0613" strokeWidth="13"/>
        <path d={d} stroke={lit||own?color:open?'#8a7148':'#3d3150'} strokeWidth={lit?7:4} strokeDasharray={open?undefined:'3 11'}/>
        {lit&&<path className="energy" d={d} stroke="#fff" strokeWidth="3" strokeDasharray="9 34"/>}
       </g>
      })}
      <g role="button" aria-label="Charakterattacken" tabIndex={0} onClick={showMoves} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')showMoves()}}>
       <polygon points={hex(88)} transform="translate(500 500)" fill="url(#bezel)"/>
       <polygon points={hex(79)} transform="translate(500 500)" fill="#150a22"/>
       <clipPath id="core"><polygon points={hex(75)} transform="translate(500 500)"/></clipPath>
       <g clipPath="url(#core)"><circle cx="500" cy="500" r="80" fill={f.color} opacity=".38"/>
        <foreignObject x="425" y="423" width="150" height="290" pointerEvents="none"><div className="core-portrait"><Outfit styleId={build.style} id={id} street={build.street} gear={gear} night={save.colors?.[id]===4}/></div></foreignObject></g>
       <g transform="translate(500 576)"><rect x="-41" y="-19" width="82" height="38" rx="9" fill={free?'#ffcf4f':'#2a1b3b'} stroke="#150a22" strokeWidth="5"/><text y="9" className="points" textAnchor="middle" fontSize="26" fontWeight="900" fill={free?'#2a1206':'#c9bcd8'}>{free} P</text></g>
      </g>
      {jewels.map(([x,y],i)=>{
       if(personal&&i>=22){
        const index=i-22,move=moves[index];
        if(!move&&i!==24)return null;
        const title=move?.[0]??'Zauber',owned=!!(mask&(1<<index));
        const Glyph=i===24?MagicWand:Crown;
        const choose=()=>{if(i===24)return showMagic();showMoves();center(x,y,.9)};
        return <g key={i} role="button" tabIndex={0} aria-label={title} transform={'translate('+x+' '+y+')'} onClick={choose} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')choose()}}>
         <circle r="60" fill="transparent"/>
         {owned&&<circle r="84" fill="url(#aura2)"/>}
         <rect x="-38" y="-38" width="76" height="76" rx="13" transform="rotate(45)" fill="url(#bezel)"/>
         <rect x="-33" y="-33" width="66" height="66" rx="10" transform="rotate(45)" fill={owned?'url(#gem2)':i===24?'url(#gem3)':'url(#gem-dark)'}/>
         <g transform="translate(-22 -22)" color={owned||i===24?'#fff':'#9fdcf0'}><Glyph weight="fill" size={44}/></g>
         {zoom>.54&&<text y="78" textAnchor="middle" className="node-name" fontSize="18">{title}{move&&!owned?' · '+skillPrice(i)+' P':''}</text>}
        </g>
       }
       const Icon=talents[i],k=Math.floor(i/5),color=colors[(k+5)%6],prev=required(i),locked=prev>=0&&!r[prev],ready=!locked&&r[i]<4&&free>=skillPrice(i);
       const select=()=>{setMastery(false);pick(i);confirmReset(false);if(zoom<.55)center(x,y,.95)};
       return <g key={i} role="button" tabIndex={0} aria-label={nodes[i][0]+' · Rang '+r[i]+' von 4'} aria-pressed={i===selected&&!mastery} data-ready={ready} transform={'translate('+x+' '+y+')'} onClick={select} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')select()}}>
        <circle r="60" fill="transparent"/>
        {r[i]>0&&<circle r={58+r[i]*8} fill={'url(#aura'+k+')'}/>}
        {ready&&<circle className="ready-ring" r="58" fill="none" stroke={color} strokeWidth="3"/>}
        {i===selected&&!mastery&&<circle r="62" fill="none" stroke="#fff6d2" strokeWidth="4" strokeDasharray="25 14"/>}
        <circle r="52" fill="#0d0716"/>
        {[0,1,2,3].map(q=><path key={q} d={segment(q,48)} fill="none" stroke={r[i]>q?color:'#46385a'} strokeWidth="8"/>)}
        <polygon points={hex(40)} fill={locked?'#4d4060':'url(#bezel)'}/>
        <polygon points={hex(35)} fill={r[i]?'url(#gem'+k+')':'url(#gem-dark)'}/>
        <g transform="translate(-20 -20)" color={locked?'#776a8b':r[i]?'#fff':color}><Icon size={40} weight="fill"/></g>
        {locked&&<g transform="translate(17 13)" color="#cbbcdc"><circle cx="12" cy="12" r="15" fill="#1b1128"/><LockKey size={24} weight="fill"/></g>}
        {zoom>.54&&<text y="80" textAnchor="middle" className="node-name" fontSize="17">{nodes[i][0]} · {skillPrice(i)} P</text>}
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
    <div className="talent-hero"><Selected weight="fill"/><div><h3>{nodes[selected][0]}</h3><small>{branches[branch]} · Rang {rank}/4</small></div></div>
    <div className="ranks" aria-label={'Rang '+rank+' von 4'}>{[1,2,3,4].map(n=><i key={n} data-lit={rank>=n}/>)}</div>
    <p>{price} P pro Rang · {nodes[selected][1]}{selected<22?' pro Rang':' · 50 PP'}</p>
    <div className="preview-rank">{talentValue(selected,rank)}{rank<4&&<> → <strong>{talentValue(selected,rank+1)}</strong></>}</div>
    <div className="capstone-card" data-lit={crowned(r,branch)}><Crown weight="fill"/><div><strong>{capstones[branch][0]}</strong><span>{capstones[branch][1]}</span><i>{crowned(r,branch)?'Meisterschaft aktiv':'Alle 5 Talente lernen · '+branchProgress(r,branch)+'/5'}</i></div></div>
    <div className="keystones" data-open={crowned(r,branch)}><small>{crowned(r,branch)?'Schlüsseltalent · eins von beiden · '+KEYSTONE_PRICE+' P':'Schlüsseltalente · öffnen mit der Krone'}</small>{keystones[branch].map(([name,text],i)=>{
     const on=build.keystones?.[branch]===i+1,other=!!build.keystones?.[branch]&&!on;
     return <button key={name} aria-pressed={on} disabled={!crowned(r,branch)||!on&&!other&&free<KEYSTONE_PRICE} onClick={()=>store({keystones:branches.map((_,k)=>k===branch?on?0:i+1:build.keystones?.[k]??0)})}><strong>{name}{on&&<Check weight="bold"/>}</strong><span>{text}</span></button>;
    })}</div>
    {locked?<button onClick={()=>{pick(prev);center(jewels[prev][0],jewels[prev][1],Math.max(zoom,.85))}}>Erst {nodes[prev][0]} →</button>:<button className="gold" disabled={free<price||rank===4} onClick={()=>store({r:r.map((v,i)=>i===selected?v+1:v)})}>{rank===4?'Maximaler Rang':free>=price?(selected>=22&&!rank?'Freischalten':'Rang erhöhen')+' · '+price+' P':price+' P nötig · '+(price-free)+' fehlen'}</button>}
    {selected>=22&&rank>0&&<button onClick={()=>{open(1);change(false)}}>Zauber einsetzen</button>}
    {rank>0&&<button disabled={rank===1&&dependency!==-1} onClick={()=>store({r:r.map((v,i)=>i===selected?v-1:v)})}>{rank===1&&dependency!==-1?'Benötigt für '+nodes[dependency][0]:price+(price===1?' Punkt':' Punkte')+' zurückholen'}</button>}
    <button className="reset-tree" disabled={!cost} onClick={()=>reset?store({r:[],spells:[],mastery:0,keystones:[]}):confirmReset(true)}>{reset?'Alle '+cost+' Punkte erstatten?':'Baum zurücksetzen'}</button>
    {reset&&<button onClick={()=>confirmReset(false)}>Abbrechen</button>}
    </>}
   </aside>
  </div>:<div className="kit-grid">
   <div className="paperdoll" data-color={save.colors?.[id]}><Outfit styleId={build.style} id={id} street={build.street} gear={gear} night={save.colors?.[id]===4}/>
    {items.map((_,slot)=>{const i=gearIndex(slot,gear[slot]);return <button key={i} data-rarity={gear[slot]||undefined} title={equipment[i][0]} style={tint(colors[slot])} aria-label={equipment[i][0]} aria-pressed={active(i)} onClick={()=>{inspect(i);setCollection(tierOf(i)-1);open(0)}}><ItemArt index={i} gear/></button>})}
   </div>
   <section><nav>{['Tasche','Zauber','Funde','Skin','Extras'].map((name,i)=><button key={i} aria-pressed={tab===i} onClick={()=>open(i)}>{name}</button>)}</nav>
   {tab===4?<Extras save={save} commit={commit}/>:tab===0?<><div className="collection-tabs">{collections.map((t,i)=><button key={i} aria-pressed={collection===i} onClick={()=>{setCollection(i);inspect(i*6)}}>{t}</button>)}</div><div className="pack">{Array.from({length:12},(_,j)=>{
    const i=j<6?collection*6+j:18+j-6;

    return <button key={i} data-rarity={i<18?tierOf(i):'relic'} style={tint(colors[i%6])} aria-label={i<18?equipment[i][0]:relics[i-18]} aria-pressed={item===i} data-empty={!has(i)} onClick={()=>inspect(i)}><ItemArt index={i<18?i:i-12} gear={i<18}/>{active(i)?<Check/>:!has(i)?<LockKey/>:null}</button>
   })}</div><p>{gear.filter(Boolean).length}/6 angelegt · {save.equipped?.[id]!==undefined?relics[save.equipped[id]]:'Kein Relikt'}</p>
    <div className="set-list">{collections.map((name,i)=>{const n=setCount(gear,i+1);return <div key={name} data-rarity={i+1}><strong>{name}-Set <b>{n}/6</b></strong>{setBonuses[i].map((bonus,j)=><span key={bonus} data-lit={n>=(j?6:3)}>{j?6:3} Teile · {bonus}</span>)}</div>})}</div></>:tab===1?<><p>Platz wählen, dann Zauber einsetzen.</p>
    <div className="slots">{build.spells.map((v,i)=><button key={i} aria-pressed={slot===i} onClick={()=>setSlot(i)}>{['I','II','III'][i]}<br/>{v>=4?signatures[id]?.[v-4]?.[0]:v?nodes[21+v][0]:names[i]}</button>)}</div>
    {signatures[id]?.map(([title],i)=><button className="spell-row" key={title} disabled={!(mask&(1<<i))} aria-pressed={build.spells[slot]===4+i} onClick={()=>store({spells:build.spells.map((v,k)=>k===slot?4+i:v===4+i?0:v)})}><Crown/>{title}</button>)}
    {spells.map((Icon,i)=><button className="spell-row" key={i} disabled={i>0&&!r[21+i]} aria-pressed={build.spells[slot]===i} onClick={()=>store({spells:build.spells.map((v,k)=>k===slot?i:v===i?0:v)})}><Icon/>{i?nodes[21+i][0]:names[slot]} {i>0&&!r[21+i]?'· Gesperrt':''}</button>)}</>:tab===3?<div className="skin-set" style={{overflowY:"auto",maxHeight:"100%"}}><Street owned={save.streetOwned} value={build.street} change={street=>store({street})}/>
    {[0,4,1,2,3].map(i=><button key={i} disabled={lv<[1,3,8,20,1][i]} aria-pressed={(save.colors?.[id]??0)===i} onClick={()=>commit({...save,colors:{...save.colors,[id]:i}})}><ItemArt index={i===4?1:10}/> {['Original','Polar · Lv. 3','Neon · Lv. 8','Gold · Lv. 20','Nachtzug'][i]}</button>)}
   </div>:<>
    <p>{save.boost} Funde aktiv · +{save.boost*5} LP</p>
    {save.done.map(i=><div key={i}><ItemArt index={12+i}/> {sites[i].item}</div>)}
    <button disabled={save.boost===save.done.length} onClick={()=>commit({...save,boost:save.done.length})}>Alle anlegen</button></>}
   </section>
   {tab===4?<aside><small>Aktive Extras</small><h3>Loadout</h3><p>Lege einen Look und ein Kampfitem an. Das Item lädt sich vor jedem Raum wieder auf. Im PvP wird nur dein Look übertragen.</p></aside>:tab===0?<aside className="item-sheet" data-rarity={relic?'relic':tierOf(item)} style={tint(colorslot)}><div className="item-stage"><ItemArt index={relic?ri+6:item} gear={!relic}/></div><small>{relic?grades[ri]:rarities[tierOf(item)-1]+' · '+collections[tierOf(item)-1]}</small><h3>{relic?relics[ri]:equipment[item][0]}</h3>
    <p>{relic?'+'+(ri+1)*4+' LP':equipment[item][1]}</p>
    {has(item)?<button className="gold" onClick={()=>equip(item)}>{active(item)?'Ablegen':'Anlegen'}</button>:<p>{relic?'Aus Beutetruhen':sites[item-1].name+' abschließen oder beim Händler kaufen'}</p>}
    {!relic&&gear[item%6]>0&&!active(item)&&<p className="compare">Angelegt: {equipment[gearIndex(item%6,gear[item%6])].join(' · ')}</p>}
    <dl className="totals">{totals(build).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
   </aside>:tab===3?<aside><small>Charakter-Skin</small><h3>{['Original','Polar','Neon','Gold','Nachtzug'][save.colors?.[id]??0]}</h3><p>Kaufe die Teile beim Händler unter Streetwear. Dein Look gilt für diesen Kämpfer auch in 1vs1 und 2vs2. Im PvP zählt nur das Aussehen.</p></aside>:<aside><small>{tab===1?'Zauberkunst':'Sammlung'}</small><h3>{tab===1?'50 PP':save.done.length+' / '+sites.length}</h3>
   <p>{tab===1?'Persönliche Attacken im Skillbaum freischalten. Hier wählst du den Platz für den Kampf.':'Jeder erste Missionssieg bringt ein Fundstück für alle Charaktere.'}</p>
   <button onClick={()=>change(true)}>Skillbaum →</button></aside>}
  </div>}
 </section>
}
