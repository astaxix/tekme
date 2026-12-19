'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {ArrowRight,Check,Copy,Lightning,Medal,SignIn,Storefront,UserPlus,Users,X} from '@phosphor-icons/react';
import type {Buddy,DuelInvite,SocialSnapshot} from '@/lib/social-types';
import './social.css';

export function useSocial(userId:string|undefined){
 const [snapshot,setSnapshot]=useState<SocialSnapshot|null>(null);
 const [issue,setIssue]=useState('');
 const active=useRef<string|undefined>(userId),requestNumber=useRef(0);
 active.current=userId;
 const refresh=useCallback(async(signal?:AbortSignal)=>{
  if(!userId)return;
  const number=++requestNumber.current;
  try{
   const r=await fetch('/api/social',{cache:'no-store',signal});
   const data=await r.json();
   if(active.current!==userId||number!==requestNumber.current||signal?.aborted)return;
   if(!r.ok){setIssue(data.error||'Freunde sind gerade nicht erreichbar.');return;}
   setSnapshot(data as SocialSnapshot);setIssue('');
  }catch{if(active.current===userId&&number===requestNumber.current&&!signal?.aborted)setIssue('Freunde sind gerade nicht erreichbar.');}
 },[userId]);
 useEffect(()=>{
  setSnapshot(null);setIssue('');
  if(!userId)return;
  const controller=new AbortController();
  const poll=()=>{if(!document.hidden)void refresh(controller.signal);};
  poll();const timer=setInterval(poll,2600);
  document.addEventListener('visibilitychange',poll);
  return()=>{clearInterval(timer);controller.abort();document.removeEventListener('visibilitychange',poll);};
 },[userId,refresh]);
 return {snapshot,refresh,issue};
}
export async function socialAction(payload:Record<string,string>){
 const r=await fetch('/api/social',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 const data=await r.json();
 if(!r.ok)throw new Error(data.error||'Aktion nicht möglich.');
 return data as {message?:string};
}
type TrackProfile={xp:number;coins:number};
export function ProfileQuickActions({profile,snapshot,onLevel,onFriends,onShop}:{profile:TrackProfile|null;snapshot:SocialSnapshot|null;onLevel:()=>void;onFriends:()=>void;onShop:()=>void}){
 const requests=snapshot?.friends.filter(f=>!f.accepted&&!f.outgoing).length??0;
 const friends=snapshot?.friends.filter(f=>f.accepted).length??0;
 return <div className="social-hub" aria-label="Spielerfunktionen">
  <button type="button" className="social-shortcut" aria-label="Mein Level" onClick={onLevel}><Medal weight="duotone"/><span><strong>Mein Level</strong><small>{profile?`Level ${Math.floor(profile.xp/250)+1}`:'Als Gast'}</small></span></button>
  <button type="button" className="social-shortcut" aria-label="Freunde" onClick={onFriends}><Users weight="duotone"/><span><strong>Freunde</strong><small>{profile&&snapshot?`${friends} ${friends===1?'Freund':'Freunde'}`:profile?'Crew ansehen':'Mit Account'}</small></span>{requests>0&&<b className="social-count" aria-label={`${requests} neue Anfragen`}>{requests}</b>}</button>
  <button type="button" className="social-shortcut" aria-label="Shop" onClick={onShop}><Storefront weight="duotone"/><span><strong>Shop</strong><small>{profile?`${profile.coins} Münzen`:'Bald mehr'}</small></span></button>
 </div>;
}
export function GuestSocialHint({kind,onSignIn}:{kind:'level'|'friends'|'duel';onSignIn:()=>void}){
 return <div className="social-guest-hint"><div>
  <strong>{kind==='level'?'Dein Fortschritt braucht einen Account.':'Freunde hinzufügen und direkt einladen'}</strong>
  <p>{kind==='level'?'Mit einem Account bekommst du pro Online-Sieg 100 XP und 40 Münzen. Training und Duelle per Raumcode funktionieren auch als Gast.':'Melde dich für Freundeslisten und direkte Kampfeinladungen an. Per Raumcode spielst du auch als Gast.'}</p>
 </div><button type="button" className="secondary" onClick={onSignIn}><SignIn/> Anmelden <ArrowRight/></button></div>;
}
export function ProgressPanel({profile}:{profile:TrackProfile}){
 const level=Math.floor(profile.xp/250)+1,progress=profile.xp%250;
 return <section className="level-panel" aria-label="Dein Level-Fortschritt">
  <div className="level-metrics"><div><strong>{level}</strong><span>LEVEL</span></div><div><strong>{profile.xp}</strong><span>XP GESAMT</span></div><div><strong>{profile.coins}</strong><span>MÜNZEN</span></div></div>
  <div className="level-meter"><label htmlFor="tekme-level-progress">Bis Level {level+1}</label><span>{progress} / 250 XP</span></div>
  <progress id="tekme-level-progress" max={250} value={progress}/>
  <p>Online-Sieg: <strong>+100 XP · +40 Münzen</strong>. Training bringt keine XP.</p>
 </section>;
}
type PanelProps={snapshot:SocialSnapshot|null;refresh:()=>Promise<void>;issue?:string;invite?:(friend:Buddy)=>void;inviting?:boolean};
export function SocialPanel({snapshot,refresh,issue,invite,inviting}:PanelProps){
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
  <div className="social-heading"><Users size={24} weight="duotone"/><div><h3>Freunde hinzufügen</h3><span>Nach exaktem Spielernamen oder Freundescode</span></div></div>
  {!snapshot&&!issue&&<p className="social-empty" role="status">Freundescode und Freundesliste werden geladen …</p>}
  {issue&&<div className="social-share"><p className="social-feedback" role="status">{issue}</p><button type="button" className="secondary" onClick={()=>void refresh()}>Neu laden</button></div>}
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
