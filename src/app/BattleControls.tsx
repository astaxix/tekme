'use client';

import {useCallback,useEffect,useRef,useState,type CSSProperties,type RefObject} from 'react';
import {CaretDown,CaretLeft,CaretRight,CaretUp,HandFist,Lightning,Shield,SneakerMove} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import type {Input} from '@/lib/engine';

type Props={input:RefObject<Input>;character:number;energy:number;scale:number;opacity:number;disabled:boolean};
const directions=['left','right','up','down'] as const;

type Direction = typeof directions[number];
const directionVector: Record<Direction, [number, number]> = {left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};

function capture(target: HTMLElement, id: number){
 // Safari can reject capture after a rapid tap. Direction is applied first;
 // the window listeners still release it even when capture fails.
 try{target.setPointerCapture(id);}catch{}
}

function Stick({input,disabled}:{input:RefObject<Input>;disabled:boolean}){
 const root=useRef<HTMLDivElement>(null),thumb=useRef<HTMLDivElement>(null);
 const pointers=useRef(new Map<number,{direction?:Direction;axes: [number,number]}>());
 const keys=useRef(new Set<Direction>());
 const sync=useCallback(()=>{
  // Most recent horizontal/vertical intention wins independently. A second
  // finger can jump while moving; lifting it does not clear the first one.
  let x=0,y=0;
  for(const {axes:[dx,dy]} of pointers.current.values()){if(Math.abs(dx)>.28)x=dx;if(Math.abs(dy)>.58)y=dy;}
  for(const key of keys.current){const [dx,dy]=directionVector[key];if(dx)x=dx;if(dy)y=dy;}
  input.current.left=x<-.28;input.current.right=x>.28;input.current.up=y<-.58;input.current.down=y>.58;
  if(root.current){
   root.current.dataset.direction=directions.filter(d=>input.current[d]).join(' ');
   root.current.classList.toggle('engaged',pointers.current.size+keys.current.size>0);
   const length=Math.hypot(x,y),travel=root.current.getBoundingClientRect().width*.22/Math.max(1,length);
   if(thumb.current)thumb.current.style.transform=`translate3d(${x*travel}px,${y*travel}px,0)`;
  }
 },[input]);
 const clear=useCallback(()=>{pointers.current.clear();keys.current.clear();sync();},[sync]);
 const release=useCallback((e:{pointerId:number})=>{if(pointers.current.delete(e.pointerId))sync();},[sync]);
 function aim(e:{clientX:number;clientY:number}):[number,number]{
  const box=root.current?.getBoundingClientRect();
  if(!box||!box.width||!box.height)return [0,0];
  const dx=(e.clientX-box.left-box.width/2)/(box.width*.31),dy=(e.clientY-box.top-box.height/2)/(box.height*.31);
  const factor=Math.max(1,Math.hypot(dx,dy));
  return [dx/factor,dy/factor];
 }
 useEffect(()=>{
  window.addEventListener('blur',clear);
  window.addEventListener('pointerup',release,true);
  window.addEventListener('pointercancel',release,true);
  const onHide=()=>{if(document.hidden)clear();};
  document.addEventListener('visibilitychange',onHide);
  return()=>{window.removeEventListener('blur',clear);window.removeEventListener('pointerup',release,true);window.removeEventListener('pointercancel',release,true);document.removeEventListener('visibilitychange',onHide);clear();};
 },[clear,release]);
 useEffect(()=>{if(disabled)clear();},[disabled,clear]);
 const start=(e:React.PointerEvent<HTMLElement>,direction?:Direction)=>{
  e.stopPropagation();
  if(disabled||(e.pointerType==='mouse'&&e.button!==0))return;
  e.preventDefault();
  pointers.current.set(e.pointerId,{direction,axes:direction?directionVector[direction]:aim(e)});
  sync();capture(e.currentTarget,e.pointerId);
 };
 const button=(key:Direction,label:string,Icon:typeof CaretUp)=><button type="button" className={`stick-direction stick-${key}`} aria-label={label} onPointerDown={e=>start(e,key)} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();if(!disabled){keys.current.add(key);sync();}}}} onKeyUp={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();keys.current.delete(key);sync();}}} onBlur={()=>{if(keys.current.delete(key))sync();}}><Icon weight="bold"/></button>;
 return <div className="thumbstick" ref={root} aria-label="Bewegungssteuerung" onContextMenu={e=>e.preventDefault()} onPointerDown={e=>start(e)} onPointerMove={e=>{const held=pointers.current.get(e.pointerId);if(held&&!held.direction){held.axes=aim(e);sync();}}} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
  <div className="stick-orbit"/><div className="stick-axis"/>
  {button('up','Springen',CaretUp)}{button('left','Nach links',CaretLeft)}{button('right','Nach rechts',CaretRight)}{button('down','Ducken',CaretDown)}
  <div ref={thumb} className="stick-thumb"><i/></div>
  <span className="stick-caption">BEWEGEN <kbd>W A S D</kbd></span>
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
  <Stick input={input} disabled={disabled}/>
  <div className="combat-cluster" aria-label="Angriffssteuerung">
   <div className="ability-pair">{[false,true].map(second=>{const cost=50,ready=!disabled&&energy>=cost,name=second?fighter.special2:fighter.special;return <ActionButton key={String(second)} input={input} control={second?'special2':'special'} label={second?'Spezialangriff 2':'Spezialangriff'} ready={ready} className={`ability-control ${ready?'is-ready':''}`} style={{'--charge':`${Math.min(1,energy/cost)*100}%`} as CSSProperties}><span className="ability-number"><Lightning weight="fill"/>{second?'II':'I'}</span><span className="ability-copy"><strong>{name}</strong><small>{ready?'BEREIT':`${cost} PP`}</small></span><kbd>{second?'O':'I'}</kbd></ActionButton>;})}</div>
   <ActionButton input={input} control="block" label="Blocken" ready={!disabled} className="combat-button guard-control"><Shield weight="duotone"/><span>BLOCK</span><kbd>L</kbd></ActionButton>
   <ActionButton input={input} control="punch" label="Schlagen" ready={!disabled} className="combat-button punch-control"><HandFist weight="fill"/><span>SCHLAG</span><kbd>J</kbd></ActionButton>
   <ActionButton input={input} control="kick" label="Treten" ready={!disabled} className="combat-button kick-control"><SneakerMove weight="fill"/><span>KICK</span><kbd>K</kbd></ActionButton>
  </div>
 </div>;
}
