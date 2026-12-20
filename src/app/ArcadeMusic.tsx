'use client';
import {useEffect,useRef,useState} from 'react';
import {play,silence,unlockSound} from '@/lib/arena-audio';
import {MusicNotes,MusicNotesSimple} from '@phosphor-icons/react';

type Track='menu'|'fight';
const TRACKS={menu:'/audio/nightfall.mp3',fight:'/audio/iron-rush.mp3'} as const;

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
  const gesture=()=>{unlockSound();sync(true);};
  const select=(e:MouseEvent)=>{
   if(!state.current.muted&&state.current.track==='menu'&&e.target instanceof Element&&e.target.closest('button:not(:disabled)'))play('select',.115);
  };
  window.addEventListener('click',select,true);
  const visibility=()=>{if(document.hidden)silence();sync();};
  window.addEventListener('pointerup',gesture);window.addEventListener('keydown',gesture);
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',stop);window.addEventListener('pageshow',visibility);
  return()=>{
   window.removeEventListener('click',select,true);
   silence();audio.pause();audio.removeAttribute('src');audio.load();ref.current=null;
   window.removeEventListener('pointerup',gesture);window.removeEventListener('keydown',gesture);
   document.removeEventListener('visibilitychange',visibility);
   window.removeEventListener('pagehide',stop);window.removeEventListener('pageshow',visibility);
  };
 },[]);
 useEffect(()=>{if(muted||paused)silence();sync();},[track,muted,paused,enabled]);
 return {enabled,toggle:()=>{const value=!state.current.enabled;state.current={...state.current,enabled:value};setEnabled(value);try{localStorage.setItem('tekme-music',value?'on':'off');}catch{}sync(true);}};
}

export function MusicSwitch({enabled,onToggle}:{enabled:boolean;onToggle:()=>void}){
 return <button type="button" className="arcade-music-switch" aria-label="Hintergrundmusik" aria-pressed={enabled} onClick={onToggle}>
  {enabled?<MusicNotes weight="fill" aria-hidden="true"/>:<MusicNotesSimple aria-hidden="true"/>}<span>Musik</span><strong>{enabled?'An':'Aus'}</strong>
 </button>;
}
