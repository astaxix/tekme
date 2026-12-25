'use client';

import {useCallback,useEffect,useRef,type CSSProperties,type RefObject} from 'react';
import {CaretDown,CaretLeft,CaretRight,CaretUp,HandFist,Lightning,Shield,SneakerMove} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import {SKILL_COST,ULTRA_COST,type Input} from '@/lib/engine';
import {symbols} from '@/lib/signatures';
import {THIRD} from '@/lib/special-three';
import {ELEMENTS,slotElement} from '@/lib/elements';

// Line art for the three World spells; personal attacks keep the fighter's symbol.
const spellSymbols=['','M12 2C15 7 20 9 19 15C18 20 15 22 12 22C8 22 5 19 5 15C5 12 7 10 8 8C9 10 10 11 11 11C12 8 11 5 12 2ZM12 22C10 19 11 17 13 15C14 18 15 19 12 22','M12 21L4 12C0 6 8 1 12 8C16 1 24 6 20 12ZM12 10V16M9 13H15','M12 2V22M3 7L21 17M21 7L3 17M9 3L12 6L15 3M9 21L12 18L15 21M3 11L7 9L6 5M21 13L17 15L18 19M21 11L17 9L18 5M3 13L7 15L6 19'].map(d=>d||undefined);
type Props={spellNames?:string[];spells?:number[];input:RefObject<Input>;character:number;energy:number;scale:number;opacity:number;disabled:boolean;handWeapon?:boolean};
const directions=['left','right','up','down'] as const;

type AxialDirection=-1|0|1;
type Gesture={id:number;touch:boolean;x:number;y:number;peak:number;radius:number;horizontal:AxialDirection;vertical:AxialDirection};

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
 // Keep short diagonal pulls and the neutral gap visible to the 30 Hz sender.
 const pending=useRef<Array<[AxialDirection,AxialDirection]>>([]);
 const timer=useRef<number|undefined>(undefined);
 const diagonal=useRef(false);
 const drain=useCallback(function flush(){
  timer.current=undefined;
  const next=pending.current.shift();
  if(!next)return;
  const [h,v]=next,wasDiagonal=diagonal.current;
  diagonal.current=!!(h&&v);
  publish(h,v);
  if(wasDiagonal||diagonal.current)timer.current=window.setTimeout(flush,48);
  else if(pending.current.length)flush();
 },[publish]);
 const send=useCallback((h:AxialDirection,v:AxialDirection)=>{
  pending.current.push([h,v]);
  if(timer.current===undefined)drain();
 },[drain]);
 const resetPad=useCallback(()=>{
  owner.current=null;
  const el=root.current;
  if(el){
   el.dataset.active='false';
   el.style.removeProperty('--stick-x');el.style.removeProperty('--stick-y');
  }
 },[]);
 const clear=useCallback(()=>{
  window.clearTimeout(timer.current);timer.current=undefined;
  pending.current=[];diagonal.current=false;
  resetPad();publish(0,0);
 },[publish,resetPad]);
 const release=useCallback((e:{pointerId:number;type:string})=>{
  const held=owner.current;
  if(!held||held.id!==e.pointerId)return;
  if(e.type!=='pointerup'){clear();return;}
  resetPad();
  if(held.horizontal||held.vertical)send(0,0);
 },[clear,resetPad,send]);
 const move=useCallback((e:PointerEvent)=>{
  const held=owner.current,el=root.current;
  if(!held||!el||e.pointerId!==held.id)return;
  const dx=e.clientX-held.x,dy=e.clientY-held.y;
  // Normalize overshoot so a near-vertical press is still a straight jump.
  const length=Math.hypot(dx,dy);
  // A partial return towards the centre also releases a diagonal. Keep
  // neutral until the next outward pull, even when the thumb drifts.
  if(held.horizontal&&held.vertical&&length<held.peak*.56){
   held.horizontal=held.vertical=0;held.peak=-length;send(0,0);
  }
  if(held.peak<0){
   if(length<-held.peak+held.radius*.24){
    held.peak=-Math.max(.01,Math.min(length,-held.peak));
    el.style.setProperty('--stick-x','0px');el.style.setProperty('--stick-y','0px');
    return;
   }
   held.peak=0;
  }
  const factor=Math.min(1,held.radius/(length||1));
  const h=axis(dx*factor/held.radius,held.horizontal,.29,.15);
  const v=axis(dy*factor/held.radius,held.vertical,.42,.25);
  held.peak=h&&v?Math.max(held.peak,Math.min(length,held.radius*1.65)):0;
  if(h!==held.horizontal||v!==held.vertical){
   held.horizontal=h;held.vertical=v;send(h,v);
  }
  el.style.setProperty('--stick-x',`${dx*factor}px`);
  el.style.setProperty('--stick-y',`${dy*factor}px`);
 },[send]);
 const clearLastTouch=useCallback((e:TouchEvent)=>{if(owner.current?.touch&&!e.touches.length)release({pointerId:owner.current.id,type:e.type==='touchend'?'pointerup':'pointercancel'});},[release]);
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
  if(rect.width<=0||rect.height<=0)return;
  e.preventDefault();e.stopPropagation();
  const diameter=Math.min(rect.width,rect.height),radius=Math.max(26,Math.min(43,diameter*.25));
  owner.current={id:e.pointerId,touch:e.pointerType==='touch',x:rect.left+rect.width/2,y:rect.top+rect.height/2,peak:0,radius,horizontal:0,vertical:0};
  el.dataset.active='true';capture(el,e.pointerId);
  move(e.nativeEvent);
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
  if(control!=='punch'&&control!=='kick'&&control!=='special'&&control!=='special2'&&control!=='special3'&&control!=='ultra')return;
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

export default function BattleControls({spellNames,spells,input,character,energy,scale,opacity,disabled,handWeapon=false}:Props){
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
 const specials=[{control:'special',name:spellNames?.[0]||fighter.special,key:'I',roman:'I'},{control:'special2',name:spellNames?.[1]||fighter.special2,key:'O',roman:'II'},{control:'special3',name:spellNames?.[2]||THIRD[character].name,key:'P',roman:'III'}] as const;
 const style={'--controls-scale':scale,'--controls-opacity':opacity} as CSSProperties;
 return <div className="battle-controls" style={style}>
  <Joystick input={input} disabled={disabled}/>
  <div className="combat-cluster" aria-label="Angriffssteuerung">
   {energy>=ULTRA_COST&&!disabled&&<ActionButton input={input} control="ultra" label="Ultra zünden" className="ultra-control"><Lightning weight="fill"/><span>ULTRA</span><kbd>U</kbd></ActionButton>}
   <div className="ability-pair">{specials.map(({control,name,key,roman},index)=>{const cost=SKILL_COST[index],ready=!disabled&&energy>=cost,tone=ELEMENTS[slotElement(character,index,spells?.[index])];return <ActionButton key={control} input={input} control={control} label={index===0?'Spezialangriff':`Spezialangriff ${index+1}`} ready={ready} className={`ability-control ${ready?'is-ready':''}`} style={{'--charge':`${Math.min(1,energy/cost)*100}%`,'gridColumn':index+1,'--el':tone.main,'--el-hi':tone.core,'--el-lo':tone.deep} as CSSProperties}><span className="ability-number"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"><path d={spellSymbols[spells?.[index]??0]??symbols[character]?.[index]??symbols[0][index]}/></svg>{roman}</span><span className="ability-copy"><strong title={name}>{name}</strong><small>{ready?'BEREIT':`${cost} PP`}</small></span><kbd>{key}</kbd></ActionButton>;})}</div>
   <div className="combat-actions">
   <ActionButton input={input} control="block" label="Blocken" ready={!disabled} className="combat-button guard-control"><Shield weight="duotone"/><span>BLOCK</span><kbd>L</kbd></ActionButton>
   <ActionButton input={input} control="punch" label={handWeapon?"Mit Bierflasche schlagen":"Schlagen"} ready={!disabled} className="combat-button punch-control"><HandFist weight="fill"/><span>{handWeapon?"FLASCHE":"SCHLAG"}</span><kbd>J</kbd></ActionButton>
   <ActionButton input={input} control="kick" label="Treten" ready={!disabled} className="combat-button kick-control"><SneakerMove weight="fill"/><span>KICK</span><kbd>K</kbd></ActionButton>
   </div>
  </div>
 </div>;
}
