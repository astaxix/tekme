'use client';

import {useCallback,useEffect,useRef,type CSSProperties,type RefObject} from 'react';
import {CaretDown,CaretLeft,CaretRight,CaretUp,HandFist,Lightning,Shield,SneakerMove} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import type {Input} from '@/lib/engine';

type Props={input:RefObject<Input>;character:number;energy:number;scale:number;opacity:number;disabled:boolean};
const directions=['left','right','up','down'] as const;

type Direction = typeof directions[number];
const horizontal=(d:Direction)=>d==='left'||d==='right';

function capture(target: HTMLElement,id:number){try{target.setPointerCapture(id);}catch{}}

function Pad({input,disabled}:{input:RefObject<Input>;disabled:boolean}){
 const root=useRef<HTMLDivElement>(null);
 const pointers=useRef(new Map<number,{direction:Direction;touch:boolean}>());
 const keys=useRef(new Set<Direction>());
 const sync=useCallback(()=>{
  const held=new Set([...Array.from(pointers.current.values(),p=>p.direction),...keys.current]);
  // Opposite inputs cancel. An overlapping finger is never read as analog drift.
  const active=directions.filter(d=>held.has(d)&&
   !(horizontal(d)&&held.has('left')&&held.has('right'))&&
   !(!horizontal(d)&&held.has('up')&&held.has('down')));
  for(const d of directions)input.current[d]=active.includes(d);
  if(root.current)root.current.dataset.direction=active.join(' ');
 },[input]);
 const clear=useCallback(()=>{pointers.current.clear();keys.current.clear();sync();},[sync]);
 const release=useCallback((e:{pointerId:number})=>{if(pointers.current.delete(e.pointerId))sync();},[sync]);
 const clearLastTouch=useCallback((e:TouchEvent)=>{
  // Fallback when Safari cancels/loses pointer capture during a system gesture.
  if(e.touches.length!==0)return;
  let changed=false;
  for(const [id,p] of pointers.current){if(p.touch){pointers.current.delete(id);changed=true;}}
  if(changed)sync();
 },[sync]);
 useEffect(()=>{
  window.addEventListener('blur',clear);
  window.addEventListener('pagehide',clear);
  window.addEventListener('pointerup',release,true);
  window.addEventListener('pointercancel',release,true);
  window.addEventListener('touchend',clearLastTouch,true);
  window.addEventListener('touchcancel',clearLastTouch,true);
  const onHide=()=>{if(document.hidden)clear();};
  document.addEventListener('visibilitychange',onHide);
  return()=>{
   window.removeEventListener('blur',clear);
   window.removeEventListener('pagehide',clear);
   window.removeEventListener('pointerup',release,true);
   window.removeEventListener('pointercancel',release,true);
   window.removeEventListener('touchend',clearLastTouch,true);
   window.removeEventListener('touchcancel',clearLastTouch,true);
   document.removeEventListener('visibilitychange',onHide);
   clear();
  };
 },[clear,clearLastTouch,release]);
 useEffect(()=>{if(disabled)clear();},[disabled,clear]);
 const start=(e:React.PointerEvent<HTMLButtonElement>,direction:Direction)=>{
  e.stopPropagation();
  if(disabled||(e.pointerType==='mouse'&&e.button!==0))return;
  const rect=e.currentTarget.getBoundingClientRect();
  // Some mobile browsers retarget a tap in the gap to a nearby button.
  // Never start movement unless the actual contact is inside that button.
  if(e.clientX<rect.left||e.clientX>=rect.right||e.clientY<rect.top||e.clientY>=rect.bottom)return;
  e.preventDefault();
  // A new horizontal press supersedes the last one: releasing Left must
  // never resume a stale Right press from another finger.
  if(horizontal(direction)){
   for(const [id,p] of pointers.current){if(horizontal(p.direction))pointers.current.delete(id);}
  }
  pointers.current.set(e.pointerId,{direction,touch:e.pointerType==='touch'});
  sync();capture(e.currentTarget,e.pointerId);
 };
 const move=(e:React.PointerEvent<HTMLDivElement>)=>{
  const held=pointers.current.get(e.pointerId);
  if(!held)return;
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-move]');
  if(!target||target.getAttribute('data-move')!==held.direction)release(e);
 };
 const button=(key:Direction,label:string,caption:string,Icon:typeof CaretUp)=><button type="button" className={`pad-button pad-${key}`} data-move={key} aria-label={label} disabled={disabled} onPointerDown={e=>start(e,key)} onKeyDown={e=>{
  if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();if(!disabled){keys.current.add(key);sync();}}
 }} onKeyUp={e=>{
  if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();keys.current.delete(key);sync();}
 }} onBlur={()=>{if(keys.current.delete(key))sync();}}><Icon weight="bold"/><span>{caption}</span></button>;
 return <div className="direction-pad" ref={root} aria-label="Bewegungssteuerung" onContextMenu={e=>e.preventDefault()} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
  {button('up','Springen','SPRUNG',CaretUp)}{button('down','Ducken','DUCKEN',CaretDown)}
  {button('left','Nach links','LINKS',CaretLeft)}{button('right','Nach rechts','RECHTS',CaretRight)}
 </div>;
}

function ActionButton({input,control,label,className,ready=true,children,style}:{input:RefObject<Input>;control:keyof Input;label:string;className:string;ready?:boolean;children:React.ReactNode;style?:CSSProperties}){
 const pointers=useRef(new Set<number>()),key=useRef(false),button=useRef<HTMLButtonElement>(null);
 const sync=useCallback(()=>{const pressed=pointers.current.size>0||key.current;input.current[control]=pressed;if(button.current)button.current.dataset.pressed=String(pressed);},[control,input]);
 const clear=useCallback(()=>{pointers.current.clear();key.current=false;sync();},[sync]);
 const release=useCallback((e:{pointerId:number})=>{if(pointers.current.delete(e.pointerId))sync();},[sync]);
 useEffect(()=>{
  window.addEventListener('blur',clear);
  window.addEventListener('pointerup',release,true);
  window.addEventListener('pointercancel',release,true);
  const onHide=()=>{if(document.hidden)clear();};
  document.addEventListener('visibilitychange',onHide);
  return()=>{window.removeEventListener('blur',clear);window.removeEventListener('pointerup',release,true);window.removeEventListener('pointercancel',release,true);document.removeEventListener('visibilitychange',onHide);clear();};
 },[clear,release]);
 useEffect(()=>{if(!ready)clear();},[ready,clear]);
 return <button ref={button} type="button" aria-label={label} aria-disabled={!ready} data-ready={ready} data-pressed="false" className={className} style={style} onContextMenu={e=>e.preventDefault()} onPointerDown={e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  e.preventDefault();e.stopPropagation();
  if(!ready){if(typeof e.currentTarget.animate==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)e.currentTarget.animate([{transform:'translateX(-2px)'},{transform:'translateX(2px)'},{transform:'translateX(0)'}],{duration:120});return;}
  pointers.current.add(e.pointerId);sync();capture(e.currentTarget,e.pointerId);
  navigator.vibrate?.(8);
 }} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();if(ready){key.current=true;sync();}}}} onKeyUp={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();key.current=false;sync();}}} onBlur={()=>{if(key.current){key.current=false;sync();}}}>{children}</button>;
}

export default function BattleControls({input,character,energy,scale,opacity,disabled}:Props){
 const fighter=FIGHTERS[character];
 const style={'--controls-scale':scale,'--controls-opacity':opacity} as CSSProperties;
 return <div className="battle-controls" style={style}>
  <Pad input={input} disabled={disabled}/>
  <div className="combat-cluster" aria-label="Angriffssteuerung">
   <div className="ability-pair">{[false,true].map(second=>{const cost=50,ready=!disabled&&energy>=cost,name=second?fighter.special2:fighter.special;return <ActionButton key={String(second)} input={input} control={second?'special2':'special'} label={second?'Spezialangriff 2':'Spezialangriff'} ready={ready} className={`ability-control ${ready?'is-ready':''}`} style={{'--charge':`${Math.min(1,energy/cost)*100}%`} as CSSProperties}><span className="ability-number"><Lightning weight="fill"/>{second?'II':'I'}</span><span className="ability-copy"><strong>{name}</strong><small>{ready?'BEREIT':`${cost} PP`}</small></span><kbd>{second?'O':'I'}</kbd></ActionButton>;})}</div>
   <div className="combat-actions">
   <ActionButton input={input} control="block" label="Blocken" ready={!disabled} className="combat-button guard-control"><Shield weight="duotone"/><span>BLOCK</span><kbd>L</kbd></ActionButton>
   <ActionButton input={input} control="punch" label="Schlagen" ready={!disabled} className="combat-button punch-control"><HandFist weight="fill"/><span>SCHLAG</span><kbd>J</kbd></ActionButton>
   <ActionButton input={input} control="kick" label="Treten" ready={!disabled} className="combat-button kick-control"><SneakerMove weight="fill"/><span>KICK</span><kbd>K</kbd></ActionButton>
   </div>
  </div>
 </div>;
}
