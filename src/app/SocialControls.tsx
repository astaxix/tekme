'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {Check,Copy,Lightning,UserPlus,Users,X} from '@phosphor-icons/react';
import type {Buddy,DuelInvite,SocialSnapshot} from '@/lib/social-types';
import './social.css';

export function useSocial(userId:string|undefined){
 const [snapshot,setSnapshot]=useState<SocialSnapshot|null>(null);
 const active=useRef<string|undefined>(userId),requestNumber=useRef(0);
 active.current=userId;
 const refresh=useCallback(async(signal?:AbortSignal)=>{
  if(!userId)return;
  const number=++requestNumber.current;
  try{
   const r=await fetch('/api/social',{cache:'no-store',signal});
   if(!r.ok)return;
   const data:SocialSnapshot=await r.json();
   if(active.current===userId&&number===requestNumber.current&&!signal?.aborted)setSnapshot(data);
  }catch{}
 },[userId]);
 useEffect(()=>{
  setSnapshot(null);
  if(!userId)return;
  const controller=new AbortController();
  const poll=()=>{if(!document.hidden)void refresh(controller.signal);};
  poll();const timer=setInterval(poll,2600);
  document.addEventListener('visibilitychange',poll);
  return()=>{clearInterval(timer);controller.abort();document.removeEventListener('visibilitychange',poll);};
 },[userId,refresh]);
 return {snapshot,refresh};
}
export async function socialAction(payload:Record<string,string>){
 const r=await fetch('/api/social',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 const data=await r.json();
 if(!r.ok)throw new Error(data.error||'Aktion nicht möglich.');
 return data as {message?:string};
}
type PanelProps={snapshot:SocialSnapshot|null;refresh:()=>Promise<void>;invite?:(friend:Buddy)=>void;inviting?:boolean};
export function SocialPanel({snapshot,refresh,invite,inviting}:PanelProps){
 const [lookup,setLookup]=useState(''),[feedback,setFeedback]=useState(''),[working,setWorking]=useState(false),[copied,setCopied]=useState(false);
 const act=async(payload:Record<string,string>)=>{
  setWorking(true);setFeedback('');
  try{
   const result=await socialAction(payload);setFeedback(result.message||'Anfrage aktualisiert.');
   if(payload.action==='friend-request')setLookup('');
   await refresh();
  }catch(error){setFeedback(error instanceof Error?error.message:'Bitte versuche es erneut.');}
  finally{setWorking(false);}
 };
 return <section className="social-panel" aria-label="Deine Freunde">
  <div className="social-heading"><Users size={24} weight="duotone"/><div><h3>Deine Crew</h3><span>Spielnamen oder Freundescode verwenden</span></div></div>
  {snapshot&&<div className="social-share"><span>DEIN FREUNDESCODE <strong>{snapshot.friendCode}</strong></span><button type="button" className="secondary" aria-label="Freundescode kopieren" onClick={async()=>{try{await navigator.clipboard.writeText(snapshot.friendCode);setCopied(true);}catch{setFeedback('Der Code steht oben und kann manuell kopiert werden.');}}}>{copied?<Check/>:<Copy/>}</button></div>}
  <form className="social-add" onSubmit={e=>{e.preventDefault();if(!working&&lookup.trim())void act({action:'friend-request',lookup});}}>
   <label className="social-sr" htmlFor={invite?'fight-friend-lookup':'account-friend-lookup'}>Spielername oder Freundescode</label>
   <input id={invite?'fight-friend-lookup':'account-friend-lookup'} value={lookup} onChange={e=>setLookup(e.target.value)} placeholder="Spielername oder Freundescode" maxLength={60} autoCapitalize="off" autoCorrect="off" autoComplete="off" required/>
   <button type="submit" className="secondary" disabled={working||!lookup.trim()}><UserPlus/> Hinzufügen</button>
  </form>
  {feedback&&<p className="social-feedback" role="status">{feedback}</p>}
  {snapshot?.friends.length===0&&<p className="social-empty">Noch keine Freunde. Füge jemanden hinzu, um Duelle zu starten.</p>}
  {!!snapshot?.friends.length&&<ul className="social-friends">{snapshot.friends.map(friend=><li key={friend.id}>
   <span><strong>{friend.username}</strong><small>{friend.accepted?'Freund':friend.outgoing?'Anfrage gesendet':'Möchte dich hinzufügen'}</small></span>
   {friend.accepted?invite&&<button type="button" className="secondary" disabled={inviting} onClick={()=>invite(friend)}><Lightning weight="fill"/> Einladen</button>:
    !friend.outgoing&&<div className="social-small-actions"><button type="button" className="secondary" aria-label={`Freundesanfrage von ${friend.username} annehmen`} disabled={working} onClick={()=>act({action:'friend-accept',id:friend.id})}><Check/></button><button type="button" className="secondary" aria-label={`Freundesanfrage von ${friend.username} ablehnen`} disabled={working} onClick={()=>act({action:'friend-decline',id:friend.id})}><X/></button></div>}
  </li>)}</ul>}
 </section>;
}
export function DuelInvitePopup({invite,accept,decline,busy,playingOnline}:{invite:DuelInvite;accept:()=>void;decline:()=>void;busy:boolean;playingOnline:boolean}){
 return <aside className="duel-toast" aria-labelledby="duel-toast-title">
  <div role="status"><span>LIVE · TEKME</span><strong id="duel-toast-title">{invite.username} fordert dich heraus</strong>{playingOnline&&<small>Beim Annehmen verlässt du dein laufendes Duell.</small>}</div>
  <div className="duel-toast-actions"><button type="button" className="secondary" disabled={busy} onClick={decline}><X/> Ablehnen</button><button type="button" className="primary" disabled={busy} onClick={accept}><Check/> Annehmen</button></div>
 </aside>;
}
