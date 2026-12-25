'use client';
import {createPortal} from 'react-dom';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {CaretRight,FastForward,LockSimple,SkipForward} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import {ARENAS,type ArenaId} from '@/lib/arenas';
import {before,behind,grade,type Mood} from '@/lib/atmosphere';
import {blip,unlockSound} from '@/lib/arena-audio';
import type {Line,Option,Voice} from '@/lib/story-scenes';
import {Portrait} from './ArenaMenu';
import './cutscene.css';

function Weather({mood}:{mood:Mood}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const el=ref.current!,c=el.getContext('2d')!,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame=0;
  const fit=()=>{const box=el.getBoundingClientRect(),k=Math.min(1,960/Math.max(1,box.width));el.width=Math.max(1,box.width*k);el.height=Math.max(1,box.height*k)};
  const paint=(ms:number)=>{
   c.clearRect(0,0,el.width,el.height);behind(c,el.width,el.height,ms/1000,mood);before(c,el.width,el.height,ms/1000,mood);
   if(!still)frame=requestAnimationFrame(paint);
  };
  const observer=new ResizeObserver(()=>{fit();if(still)paint(0)});observer.observe(el);fit();
  if(!still)frame=requestAnimationFrame(paint);
  return ()=>{cancelAnimationFrame(frame);observer.disconnect()};
 },[mood]);
 return <canvas ref={ref} className="scene-weather" aria-hidden="true"/>;
}
/** The arena picture with the same colour grade the fight will use. */
function Backdrop({arena,mood}:{arena:ArenaId;mood:Mood}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  let live=true;const image=new Image();image.src=ARENAS[arena].asset;
  void image.decode().then(()=>{
   const el=ref.current;if(!live||!el)return;
   el.width=image.naturalWidth;el.height=image.naturalHeight;
   const c=el.getContext('2d')!;c.drawImage(image,0,0);grade(c,el.width,el.height,mood);el.dataset.ready='true';
  }).catch(()=>{});
  return ()=>{live=false};
 },[arena,mood]);
 return <canvas ref={ref} className="scene-backdrop" aria-hidden="true"/>;
}
function Actor({who,me}:{who:Voice;me:number}){
 if(who==='regie')return <div className="scene-tv" aria-hidden="true"><div><svg viewBox="0 0 120 80"><path d="M14 62L8 22 32 40 44 12 60 38 76 12 88 40 112 22 106 62Z"/></svg><b>REGIE</b></div></div>;
 if(who==='juna')return <svg className="scene-juna" viewBox="0 0 200 300" aria-hidden="true">
  <defs><linearGradient id="juna-coat" x2="1" y2="1"><stop stopColor="#e3465f"/><stop offset="1" stopColor="#5e1639"/></linearGradient><radialGradient id="juna-light"><stop stopColor="#ffe6a6"/><stop offset="1" stopColor="#ffb04a00"/></radialGradient></defs>
  <circle cx="100" cy="100" r="98" fill="url(#juna-light)"/>
  <path d="M32 300Q28 178 74 160L126 160Q172 178 168 300Z" fill="url(#juna-coat)" stroke="#1a0a1c" strokeWidth="5"/>
  <path d="M46 116Q38 34 100 30Q162 34 154 116Q152 164 100 172Q48 164 46 116Z" fill="url(#juna-coat)" stroke="#1a0a1c" strokeWidth="5"/>
  <path d="M64 108Q64 56 100 54Q136 56 136 108Q134 150 100 156Q66 150 64 108Z" fill="#e9b592"/>
  <path d="M62 106Q60 50 102 50Q142 50 138 108Q128 74 104 72Q92 92 62 106Z" fill="#3b1d25"/>
  <path d="M78 113h12M110 113h12" stroke="#241019" strokeWidth="7" strokeLinecap="round"/><path d="M88 137Q100 145 112 136" fill="none" stroke="#8b3b3a" strokeWidth="4" strokeLinecap="round"/>
  <path d="M100 172V300M84 182L78 214M116 182L122 214" stroke="#ffd9a0" strokeWidth="4" strokeLinecap="round"/>
  <g transform="rotate(-9 146 232)"><rect x="118" y="214" width="58" height="34" rx="4" fill="#fff1c9" stroke="#1a0a1c" strokeWidth="4"/><text x="147" y="237" textAnchor="middle" fontSize="16" fontWeight="900" fill="#702036">03:17</text></g>
 </svg>;
 return <Portrait id={who==='me'?me:who as number}/>;
}
const nameOf=(who:Voice,me:number)=>who==='me'?FIGHTERS[me].name:who==='regie'?'DIE REGIE':who==='juna'?'JUNA':who==='narrator'?'':FIGHTERS[who].name;
const pitchOf=(who:Voice,me:number)=>who==='regie'?92:who==='juna'?430:who==='narrator'?0:150+((who==='me'?me:who)*53)%230;

export default function Cutscene({lines,arena,mood,me,title,kicker,muted,question,options,locked,onPick,onDone}:{
 lines:Line[];arena:ArenaId;mood:Mood;me:number;title?:string;kicker?:string;muted:boolean;
 question?:string;options?:Option[];locked?:(o:Option)=>boolean;onPick?:(o:Option)=>void;onDone:()=>void;
}){
 const [at,setAt]=useState(title?-1:0),[shown,setShown]=useState(0),[auto,setAuto]=useState(false);
 const line=lines[at],choosing=at>=lines.length&&!!options?.length;
 const full=!line||shown>=line.text.length;
 const finished=useRef(false),root=useRef<HTMLDivElement>(null);
 // Takes focus off the button that opened the scene, otherwise Enter would press it again.
 useEffect(()=>{const from=document.activeElement as HTMLElement|null;root.current?.focus();return ()=>from?.focus?.()},[]);
 const finish=useCallback(()=>{if(finished.current)return;finished.current=true;onDone()},[onDone]);
 const go=useCallback(()=>{
  unlockSound();
  if(line&&!full){setShown(line.text.length);return}
  if(choosing)return;
  if(at+1>=lines.length&&!options?.length){finish();return}
  setShown(0);setAt(at+1);
 },[line,full,choosing,at,lines.length,options,finish]);
 const skip=()=>{if(options?.length){setShown(0);setAt(lines.length)}else finish()};
 useEffect(()=>{
  if(!line)return;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(still){setShown(line.text.length);return}
  const pitch=pitchOf(line.who,me);let n=0;
  const timer=setInterval(()=>{
   n+=2;setShown(v=>Math.max(v,n));
   if(!muted&&pitch&&n%6===0&&/\p{L}/u.test(line.text[n]??''))blip(pitch*(.94+.12*((n*7)%5)/4),line.who==='regie');
   if(n>=line.text.length)clearInterval(timer);
  },38);
  return ()=>clearInterval(timer);
 },[at,line,me,muted]);
 useEffect(()=>{
  if(at===-1){const timer=setTimeout(()=>setAt(0),2600);return ()=>clearTimeout(timer)}
  if(auto&&line&&full){const timer=setTimeout(go,900+line.text.length*32);return ()=>clearTimeout(timer)}
 },[at,auto,line,full,go]);
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{
   if(e.target instanceof HTMLButtonElement&&(e.key===' '||e.key==='Enter'))return;
   if([' ','Enter','ArrowRight'].includes(e.key)){e.preventDefault();if(!e.repeat)go()}
   if(e.key==='Escape'){e.preventDefault();skip()}
  };
  window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key);
 });
 // The last two people to speak stay on stage. The narrator leaves everyone in place.
 const cast=useMemo(()=>{
  let left:Voice|undefined,right:Voice|undefined;
  for(const l of lines.slice(0,Math.max(0,Math.min(at,lines.length-1))+1)){if(l.who==='me')left='me';else if(l.who!=='narrator')right=l.who}
  if(at>=0&&lines.some(l=>l.who==='me'))left='me';
  return {left,right};
 },[lines,at]);
 const speaker=line?.who;
 // Portalled, because town panels are transformed and would trap a fixed layer.
 return createPortal(<div ref={root} tabIndex={-1} className="cutscene" role="dialog" aria-modal="true" aria-label={title??'Szene'} data-fx={line?.fx} data-title={at===-1} onClick={go}>
  <div className="scene-stage" key={line?.fx==='shake'||line?.fx==='flash'?'beat'+at:'stage'}>
   <Backdrop arena={arena} mood={mood}/>
   {cast.left&&<div className="scene-actor scene-left" data-on={speaker==='me'} data-idle={speaker==='narrator'||choosing}><Actor who="me" me={me}/></div>}
   {cast.right!==undefined&&at>=0&&<div className="scene-actor scene-right" key={String(cast.right)} data-on={speaker===cast.right} data-idle={speaker==='narrator'||choosing} data-who={typeof cast.right==='number'?undefined:cast.right}><Actor who={cast.right} me={me}/></div>}
   <Weather mood={line?.fx==='glitch'?'glitch':mood}/>
  </div>
  <i className="scene-flash" key={'f'+at}/>
  {at===-1?<div className="scene-title"><small>{kicker}</small><h2>{title}</h2><i/></div>:
   choosing?<div className="scene-choice" onClick={e=>e.stopPropagation()}><h3>{question}</h3><div>{options!.map(o=>{
     const shut=locked?.(o)??false;
     return <button key={o.id} data-pick={o.id} disabled={shut} onClick={()=>onPick?.(o)}>{shut&&<LockSimple weight="fill"/>}<strong>{o.label}</strong><span>{o.hint}</span></button>;
    })}</div></div>:
   <div className="scene-box" data-side={speaker==='me'?'left':speaker==='narrator'?'none':'right'}>
    {speaker!==undefined&&speaker!=='narrator'&&<b style={{'--voice':typeof speaker==='number'?FIGHTERS[speaker].color:speaker==='me'?FIGHTERS[me].color:speaker==='juna'?'#ff8296':'#35f0d6'} as React.CSSProperties}>{nameOf(speaker,me)}</b>}
    <p aria-live="polite"><span aria-hidden="true">{line?.text.slice(0,shown)}<i>{line?.text.slice(shown)}</i></span><span className="scene-sr">{line?.text}</span></p>
    <CaretRight weight="fill" className="scene-next" data-on={full}/>
   </div>}
  <div className="scene-tools" onClick={e=>e.stopPropagation()}>
   {!choosing&&<button aria-pressed={auto} onClick={()=>setAuto(v=>!v)}><FastForward weight="fill"/> Auto</button>}
   {!choosing&&<button onClick={skip}><SkipForward weight="fill"/> Überspringen</button>}
  </div>
 </div>,document.body);
}
