'use client';
import {useEffect,useRef,useState} from 'react';
import {MusicNotes,MusicNotesSimple} from '@phosphor-icons/react';

type Track='menu'|'fight';
const TRACKS={menu:'/audio/tekme-menu.mp3',fight:'/audio/tekme-fight.mp3'} as const;

export function useArcadeMusic({track,muted,paused}:{track:Track;muted:boolean;paused:boolean}){
 const [enabled,setEnabled]=useState(true);
 const ref=useRef<HTMLAudioElement|null>(null);
 const unlocked=useRef(false);
 const blocked=useRef(false);
 const state=useRef({track,muted,paused,enabled});
 state.current={track,muted,paused,enabled};
 const stop=()=>ref.current?.pause();
 function sync(gesture=false){
  if(gesture){unlocked.current=true;blocked.current=false;}
  const audio=ref.current,{track,muted,paused,enabled}=state.current;
  if(!audio||!unlocked.current)return;
  if(!enabled||muted||paused||document.hidden){audio.pause();return;}
  if(audio.getAttribute('src')!==TRACKS[track]){
   audio.src=TRACKS[track];
   audio.load();
  }
  if(audio.paused&&!blocked.current)void audio.play().catch((e:unknown)=>{
   if(e instanceof DOMException&&e.name==='NotAllowedError')blocked.current=true;
  });
 }
 useEffect(()=>{
  const audio=new Audio();audio.loop=true;audio.preload='none';
  ref.current=audio;
  try{setEnabled(localStorage.getItem('tekme-music')!=='off');}catch{}
  const gesture=()=>sync(true);
  const visibility=()=>sync();
  window.addEventListener('pointerup',gesture);window.addEventListener('keydown',gesture);
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',stop);window.addEventListener('pageshow',visibility);
  return()=>{
   audio.pause();audio.removeAttribute('src');audio.load();ref.current=null;
   window.removeEventListener('pointerup',gesture);window.removeEventListener('keydown',gesture);
   document.removeEventListener('visibilitychange',visibility);
   window.removeEventListener('pagehide',stop);window.removeEventListener('pageshow',visibility);
  };
 },[]);
 useEffect(()=>sync(),[track,muted,paused,enabled]);
 return {enabled,toggle:()=>{const value=!state.current.enabled;state.current={...state.current,enabled:value};setEnabled(value);try{localStorage.setItem('tekme-music',value?'on':'off');}catch{}sync(true);}};
}

export function MusicSwitch({enabled,onToggle}:{enabled:boolean;onToggle:()=>void}){
 return <button type="button" className="arcade-music-switch" aria-label="Hintergrundmusik" aria-pressed={enabled} onClick={onToggle}>
  {enabled?<MusicNotes weight="fill" aria-hidden="true"/>:<MusicNotesSimple aria-hidden="true"/>}<span>Musik</span><strong>{enabled?'An':'Aus'}</strong>
 </button>;
}
