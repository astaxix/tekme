'use client';

import {useEffect,useRef,useState,type CSSProperties,type RefObject} from 'react';
import {CaretDown,CaretLeft,CaretRight,CaretUp,HandFist,Lightning,Shield,SneakerMove} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import type {Input} from '@/lib/engine';

type Props={input:RefObject<Input>;character:number;energy:number;scale:number;opacity:number;disabled:boolean};
const directions=['left','right','up','down'] as const;

function Stick({input,disabled}:{input:RefObject<Input>;disabled:boolean}){
 const root=useRef<HTMLDivElement>(null),thumb=useRef<HTMLDivElement>(null),pointer=useRef<number|null>(null);
 const [active,setActive]=useState(false);
 const clear=()=>{pointer.current=null;directions.forEach(d=>input.current[d]=false);if(thumb.current)thumb.current.style.transform='translate3d(0,0,0)';if(root.current)root.current.dataset.direction='';setActive(false);};
 useEffect(()=>{window.addEventListener('blur',clear);return()=>window.removeEventListener('blur',clear);},[]);
 useEffect(()=>{if(disabled)clear();},[disabled]);
 function move(e:React.PointerEvent){
  if(pointer.current!==e.pointerId||!root.current)return;
  const box=root.current.getBoundingClientRect(),radius=box.width*.31,dx=e.clientX-box.x-box.width/2,dy=e.clientY-box.y-box.height/2,length=Math.hypot(dx,dy),factor=length>radius?radius/length:1;
  if(thumb.current)thumb.current.style.transform=`translate3d(${dx*factor}px,${dy*factor}px,0)`;
  const nx=dx/radius,ny=dy/radius,dead=.28;
  input.current.left=nx < -dead;input.current.right=nx > dead;input.current.up=ny < -.52;input.current.down=ny > .52;
  root.current.dataset.direction=directions.filter(d=>input.current[d]).join(' ');
 }
 const button=(key:typeof directions[number],label:string,Icon:typeof CaretUp)=><button type="button" className={`stick-direction stick-${key}`} aria-label={label} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();if(!disabled)input.current[key]=true;}}} onKeyUp={()=>{input.current[key]=false;}}><Icon weight="bold"/></button>;
 return <div className={`thumbstick ${active?'engaged':''}`} ref={root} aria-label="Bewegungssteuerung" onContextMenu={e=>e.preventDefault()} onPointerDown={e=>{if(disabled||pointer.current!==null)return;e.preventDefault();pointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);setActive(true);move(e);}} onPointerMove={move} onPointerUp={e=>{if(pointer.current===e.pointerId)clear();}} onPointerCancel={clear} onLostPointerCapture={clear}>
  <div className="stick-orbit"/><div className="stick-axis"/>
  {button('up','Springen',CaretUp)}{button('left','Nach links',CaretLeft)}{button('right','Nach rechts',CaretRight)}{button('down','Ducken',CaretDown)}
  <div ref={thumb} className="stick-thumb"><i/></div>
  <span className="stick-caption">BEWEGEN <kbd>W A S D</kbd></span>
 </div>;
}

function ActionButton({input,control,label,className,ready=true,children,style}:{input:RefObject<Input>;control:keyof Input;label:string;className:string;ready?:boolean;children:React.ReactNode;style?:CSSProperties}){
 const pointers=useRef(new Set<number>()),button=useRef<HTMLButtonElement>(null);
 const clear=()=>{pointers.current.clear();input.current[control]=false;if(button.current)button.current.dataset.pressed='false';};
 useEffect(()=>{window.addEventListener('blur',clear);return()=>{window.removeEventListener('blur',clear);clear();};},[]);
 useEffect(()=>{if(!ready)clear();},[ready]);
 return <button ref={button} type="button" aria-label={label} aria-disabled={!ready} data-ready={ready} className={className} style={style} onContextMenu={e=>e.preventDefault()} onPointerDown={e=>{e.preventDefault();e.stopPropagation();if(!ready){e.currentTarget.animate([{transform:'translateX(-2px)'},{transform:'translateX(2px)'},{transform:'translateX(0)'}],{duration:120});return;}e.currentTarget.setPointerCapture(e.pointerId);pointers.current.add(e.pointerId);input.current[control]=true;e.currentTarget.dataset.pressed='true';if(navigator.vibrate)navigator.vibrate(8);}} onPointerUp={e=>{pointers.current.delete(e.pointerId);if(!pointers.current.size)clear();}} onPointerCancel={clear} onLostPointerCapture={e=>{pointers.current.delete(e.pointerId);if(!pointers.current.size)clear();}} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();if(ready){input.current[control]=true;e.currentTarget.dataset.pressed='true';}}}} onKeyUp={clear}>{children}</button>;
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
