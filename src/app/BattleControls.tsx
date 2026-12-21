'use client';

import {useCallback,useEffect,useRef,type CSSProperties,type RefObject} from 'react';
import {CaretDown,CaretLeft,CaretRight,CaretUp,HandFist,Shield,SneakerMove} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import {SKILL_COST,type Input} from '@/lib/engine';
import {symbols} from '@/lib/signatures';
import {THIRD} from '@/lib/special-three';

type Props={input:RefObject<Input>;character:number;energy:number;scale:number;opacity:number;disabled:boolean;handWeapon?:boolean};
const directions=['left','right','up','down'] as const;

type AxialDirection=-1|0|1;
type Gesture={tap?:number;started:number;id:number;touch:boolean;x:number;y:number;radius:number;horizontal:AxialDirection;vertical:AxialDirection};

function capture(target:HTMLElement,id:number){try{target.setPointerCapture(id);}catch{}}

function axis(value:number,previous:AxialDirection,enter:number,exit:number):AxialDirection{
 if(value>=enter)return 1;
 if(value<=-enter)return -1;
 if(previous===1&&value>exit)return 1;
 if(previous===-1&&value<-exit)return -1;
 return 0;
}

function Joystick({input,disabled}:{input:RefObject<Input>;disabled:boolean}){
 const root=useRef<HTMLDivElement>(null);
 const owner=useRef<Gesture|null>(null);
 const publish=useCallback((h:AxialDirection,v:AxialDirection)=>{
  input.current.left=h===-1;input.current.right=h===1;
  input.current.up=v===-1;input.current.down=v===1;
  if(root.current)root.current.dataset.direction=directions.filter(d=>input.current[d]).join(' ');
 },[input]);
 const lastTap=useRef({key:0,at:0});
 const pulses=useRef<number[]>([]);
 const clear=useCallback(()=>{
  if(pulses.current.length){
   pulses.current.forEach(id=>window.clearTimeout(id));pulses.current=[];publish(0,0);
  }
  if(!owner.current)return;
  owner.current=null;
  publish(0,0);
  const el=root.current;
  if(el){
   el.dataset.active='false';
   el.style.removeProperty('--stick-origin-x');el.style.removeProperty('--stick-origin-y');
   el.style.removeProperty('--stick-x');el.style.removeProperty('--stick-y');
  }
 },[publish]);
 const release=useCallback((e:{pointerId:number;type:string})=>{
  const held=owner.current;
  if(!held||held.id!==e.pointerId)return;
  clear();
  const now=performance.now(),key=held.tap;
  if(!key||e.type!=='pointerup'||now-held.started>195){lastTap.current.key=0;return;}
  if(lastTap.current.key!==key||now-lastTap.current.at>320){lastTap.current={key,at:now};return;}
  lastTap.current.key=0;
  // Send two distinct directions through the regular input stream, including at 30 Hz.
  const press=()=>publish(key<0?-1:1,Math.abs(key)===1?-1:1);
  press();
  pulses.current=[window.setTimeout(()=>publish(0,0),60),window.setTimeout(press,120),window.setTimeout(clear,180)];
 },[clear,publish]);
 const move=useCallback((e:PointerEvent)=>{
  const held=owner.current,el=root.current;
  if(!held||!el||e.pointerId!==held.id)return;
  const dx=e.clientX-held.x,dy=e.clientY-held.y;
  held.horizontal=axis(dx/held.radius,held.horizontal,.29,.15);
  held.vertical=axis(dy/held.radius,held.vertical,.42,.25);
  if(held.horizontal||held.vertical)delete held.tap;
  publish(held.horizontal,held.vertical);
  const factor=Math.min(1,held.radius/(Math.hypot(dx,dy)||1));
  el.style.setProperty('--stick-x',`${dx*factor}px`);
  el.style.setProperty('--stick-y',`${dy*factor}px`);
 },[publish]);
 const clearLastTouch=useCallback((e:TouchEvent)=>{if(owner.current?.touch&&!e.touches.length)clear();},[clear]);
 useEffect(()=>{
  window.addEventListener('blur',clear);
  window.addEventListener('pagehide',clear);
  // Window listeners also receive moves/releases when WebKit denies capture.
  window.addEventListener('pointermove',move,true);
  window.addEventListener('pointerup',release,true);
  window.addEventListener('pointercancel',release,true);
  window.addEventListener('touchend',clearLastTouch,true);
  window.addEventListener('touchcancel',clearLastTouch,true);
  const onHide=()=>{if(document.hidden)clear();};
  document.addEventListener('visibilitychange',onHide);
  return()=>{
   window.removeEventListener('blur',clear);
   window.removeEventListener('pagehide',clear);
   window.removeEventListener('pointermove',move,true);
   window.removeEventListener('pointerup',release,true);
   window.removeEventListener('pointercancel',release,true);
   window.removeEventListener('touchend',clearLastTouch,true);
   window.removeEventListener('touchcancel',clearLastTouch,true);
   document.removeEventListener('visibilitychange',onHide);
   clear();
  };
 },[clear,clearLastTouch,move,release]);
 useEffect(()=>{if(disabled)clear();},[disabled,clear]);
 const start=(e:React.PointerEvent<HTMLDivElement>)=>{
  if(disabled||owner.current||(e.pointerType==='mouse'&&e.button!==0))return;
  const el=e.currentTarget,rect=el.getBoundingClientRect();
  if(rect.width<=0||rect.height<=0||e.clientX<rect.left||e.clientX>=rect.right||e.clientY<rect.top||e.clientY>=rect.bottom)return;
  e.preventDefault();e.stopPropagation();
  const diameter=Math.min(rect.width,rect.height),radius=Math.max(26,Math.min(43,diameter*.25));
  clear();
  const dx=e.clientX-rect.left-rect.width/2,dy=e.clientY-rect.top-rect.height/2;
  const tap=Math.min(Math.abs(dx),Math.abs(dy))>diameter*.1?Math.sign(dx)*(dy<0?1:2):0;
  owner.current={tap,started:performance.now(),id:e.pointerId,touch:e.pointerType==='touch',x:e.clientX,y:e.clientY,radius,horizontal:0,vertical:0};
  // Every grab starts neutral, even on an edge. Clamp only the artwork so it
  // stays legible; game direction always measures from the actual contact.
  const inset=diameter*.37;
  const clamp=(n:number,max:number)=>Math.max(inset,Math.min(max-inset,n));
  el.style.setProperty('--stick-origin-x',`${clamp(e.clientX-rect.left,rect.width)}px`);
  el.style.setProperty('--stick-origin-y',`${clamp(e.clientY-rect.top,rect.height)}px`);
  el.dataset.active='true';publish(0,0);capture(el,e.pointerId);
 };
 return <div className="fight-joystick" ref={root} role="group" aria-label="Joystick für Bewegung"
  data-active="false" data-direction="" aria-disabled={disabled}
  onContextMenu={e=>e.preventDefault()} onPointerDown={start} onLostPointerCapture={release}>
  <div className="joystick-dial" aria-hidden="true">
   <div className="joystick-track"/>
   <CaretUp className="joystick-up" weight="bold"/><CaretRight className="joystick-right" weight="bold"/>
   <CaretDown className="joystick-down" weight="bold"/><CaretLeft className="joystick-left" weight="bold"/>
   <div className="joystick-knob"><i/></div>
  </div>
 </div>;
}

function ActionButton({input,control,label,className,ready=true,children,style}:{input:RefObject<Input>;control:keyof Input;label:string;className:string;ready?:boolean;children:React.ReactNode;style?:CSSProperties}){
 const pointers=useRef(new Set<number>()),key=useRef(false),button=useRef<HTMLButtonElement>(null);
 const pulse=useRef<ReturnType<typeof setTimeout>|null>(null);
 const sync=useCallback(()=>{
  const pressed=pointers.current.size>0||key.current;
  input.current[control]=pressed||pulse.current!==null;
  if(button.current)button.current.dataset.pressed=String(pressed);
 },[control,input]);
 const clear=useCallback(()=>{
  if(pulse.current!==null){clearTimeout(pulse.current);pulse.current=null;}
  pointers.current.clear();key.current=false;sync();
 },[sync]);
 const release=useCallback((e:{pointerId:number})=>{if(pointers.current.delete(e.pointerId))sync();},[sync]);
 const cancel=useCallback((e:{pointerId:number})=>{if(pointers.current.has(e.pointerId))clear();},[clear]);
 const rememberTap=useCallback(()=>{
  if(control!=='punch'&&control!=='kick'&&control!=='special'&&control!=='special2'&&control!=='special3')return;
  if(pulse.current!==null)clearTimeout(pulse.current);
  // A fast tap still reaches the local game loop and the 30 Hz online sender.
  pulse.current=setTimeout(()=>{pulse.current=null;sync();},112);
 },[control,sync]);
 useEffect(()=>{
  window.addEventListener('blur',clear);
  window.addEventListener('pagehide',clear);
  window.addEventListener('pointerup',release,true);
  window.addEventListener('pointercancel',cancel,true);
  const onHide=()=>{if(document.hidden)clear();};
  document.addEventListener('visibilitychange',onHide);
  return()=>{window.removeEventListener('blur',clear);window.removeEventListener('pagehide',clear);window.removeEventListener('pointerup',release,true);window.removeEventListener('pointercancel',cancel,true);document.removeEventListener('visibilitychange',onHide);clear();};
 },[clear,release,cancel]);
 useEffect(()=>{if(!ready)clear();},[ready,clear]);
 return <button ref={button} type="button" aria-label={label} aria-disabled={!ready} data-ready={ready} data-pressed="false" className={className} style={style} onContextMenu={e=>e.preventDefault()} onPointerDown={e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  e.preventDefault();e.stopPropagation();
  if(!ready){if(typeof e.currentTarget.animate==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)e.currentTarget.animate([{transform:'translateX(-2px)'},{transform:'translateX(2px)'},{transform:'translateX(0)'}],{duration:120});return;}
  pointers.current.add(e.pointerId);rememberTap();sync();capture(e.currentTarget,e.pointerId);
  navigator.vibrate?.(8);
 }} onPointerUp={release} onPointerCancel={cancel} onLostPointerCapture={release} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();if(ready){key.current=true;rememberTap();sync();}}}} onKeyUp={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();key.current=false;sync();}}} onBlur={()=>{if(key.current){key.current=false;sync();}}}>{children}</button>;
}

export default function BattleControls({input,character,energy,scale,opacity,disabled,handWeapon=false}:Props){
 useEffect(()=>{
  const suppress=(e:Event)=>{
   const target=e.target;
   if(target instanceof Element&&target.closest('.in-match .match-screen,.in-match .team-stop')&&!target.closest('input,textarea,[contenteditable=true]'))e.preventDefault();
  };
  const events=['selectstart','contextmenu','dragstart'];
  events.forEach(name=>document.addEventListener(name,suppress,true));
  return ()=>events.forEach(name=>document.removeEventListener(name,suppress,true));
 },[]);
 const fighter=FIGHTERS[character];
 const specials=[{control:'special',name:fighter.special,key:'I',roman:'I'},{control:'special2',name:fighter.special2,key:'O',roman:'II'},{control:'special3',name:THIRD[character].name,key:'P',roman:'III'}] as const;
 const style={'--controls-scale':scale,'--controls-opacity':opacity} as CSSProperties;
 return <div className="battle-controls" style={style}>
  <Joystick input={input} disabled={disabled}/>
  <div className="combat-cluster" aria-label="Angriffssteuerung">
   <div className="ability-pair">{specials.map(({control,name,key,roman},index)=>{const cost=SKILL_COST[index],ready=!disabled&&energy>=cost;return <ActionButton key={control} input={input} control={control} label={index===0?'Spezialangriff':`Spezialangriff ${index+1}`} ready={ready} className={`ability-control ${ready?'is-ready':''}`} style={{'--charge':`${Math.min(1,energy/cost)*100}%`,'gridColumn':index+1} as CSSProperties}><span className="ability-number"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"><path d={symbols[character]?.[index]??symbols[0][index]}/></svg>{roman}</span><span className="ability-copy"><strong title={name}>{name}</strong><small>{ready?'BEREIT':`${cost} PP`}</small></span><kbd>{key}</kbd></ActionButton>;})}</div>
   <div className="combat-actions">
   <ActionButton input={input} control="block" label="Blocken" ready={!disabled} className="combat-button guard-control"><Shield weight="duotone"/><span>BLOCK</span><kbd>L</kbd></ActionButton>
   <ActionButton input={input} control="punch" label={handWeapon?"Mit Bierflasche schlagen":"Schlagen"} ready={!disabled} className="combat-button punch-control"><HandFist weight="fill"/><span>{handWeapon?"FLASCHE":"SCHLAG"}</span><kbd>J</kbd></ActionButton>
   <ActionButton input={input} control="kick" label="Treten" ready={!disabled} className="combat-button kick-control"><SneakerMove weight="fill"/><span>KICK</span><kbd>K</kbd></ActionButton>
   </div>
  </div>
 </div>;
}
