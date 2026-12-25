'use client';
import {appearance,localWorld} from '@/lib/street';
import TeamStory from './TeamStory';
import {useCallback,useEffect,useRef,useState} from 'react';
import {ArrowRight,ArrowsOut,ArrowLeft,Check,Copy,GameController,LinkSimple,SpeakerHigh,SpeakerSlash,Medal,Users,X,Lightning,Shield,DeviceMobile,SignOut,Trash,WifiHigh,ArrowClockwise,Pause,Play} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import {THIRD} from '@/lib/special-three';
import {blankInput,createWorld,Input,sanitizeInput,World} from '@/lib/engine';
import {ArenaNetwork,LobbyPlayer,Message} from '@/lib/network';
import GameCanvas from './GameCanvas';
import {preloadBattle} from '@/lib/battle-renderer';
import {MusicSwitch,useArcadeMusic} from './ArcadeMusic';
import LobbyGrid from './LobbyGrid';
import MapVote from './MapVote';
import ArenaPicker from './ArenaPicker';
import {ballot,winnerOf,type Ballot,ARENAS,DEFAULT_ARENA,parseArena,type ArenaId} from '@/lib/arenas';
import BattleControls from './BattleControls';
import BattleHUD from './BattleHUD';
import DuelVoice,{SoloVoiceHint} from './DuelVoice';
import type {Session} from '@/lib/team';
import Team from './Team';
import GameEntry from './GameEntry';
import {items} from '@/lib/items';
import ShopPanel from './ShopPanel';
import CampaignPanel from './CampaignPanel';
import {Bark} from './Bark';
import StoryPlayer,{sceneId,type Scene} from './StoryPlayer';
import {emptyLog,readLog,writeLog,type StoryLog} from '@/lib/story-scenes';
import TrainingPanel from './TrainingPanel';
import {STORY,storyArena} from '@/lib/story';
import {CAMPAIGN_STAGES,type CampaignProgress,type CampaignRun,type CampaignShopItem} from '@/lib/campaign-shop';
import {ArenaMenu,FighterSelection} from './ArenaMenu';
import {DuelInvitePopup,GuestSocialHint,ProgressPanel,SocialPanel,socialAction,useSocial} from './SocialControls';
type Profile={id:string;username:string;fighter:number;xp:number;coins:number};
type Modal='online'|'help'|'account'|'friends'|null;
type View='menu'|'fighters'|'inventory'|'shop'|'campaign'|'training';
const VIEW_HASH:Record<View,string>={inventory:'#inventar',menu:'',fighters:'#kaempfer',shop:'#shop',campaign:'#kampagne',training:'#training'};
const viewFromHash=():View=>location.hash==='#inventar'?'inventory':location.hash==='#shop'?'shop':location.hash==='#kampagne'?'campaign':location.hash==='#kaempfer'?'fighters':location.hash==='#training'?'training':'menu';
type Match={looks?:number[];id:number;startKey?:string;mode:'training'|'online';characters:[number,number];host:boolean;names:[string,string];arena:ArenaId;hats:[boolean,boolean];hands?:[boolean,boolean];campaign?:{stage:number;seed:number;attempt?:string}};
async function progressApi<T>(body?:Record<string,unknown>,signal?:AbortSignal):Promise<T>{
 const response=await fetch('/api/progression',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal}:{cache:'no-store',signal});
 const payload=await response.json();if(!response.ok)throw new Error(payload.error||'Fortschritt konnte nicht geladen werden.');return payload as T;
}
const validChar=(n:unknown):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<FIGHTERS.length;
function Sprite({id,className=''}:{id:number;className?:string}){if(id>=9)return <div aria-hidden="true" className={'sprite '+className} style={{background:(id===11?'url(/animation/mike-hair.svg) center bottom / contain no-repeat,':'')+'url(/animation/card'+id+'.webp) center bottom / contain no-repeat'}}/>;if(id===8)return <div aria-hidden="true" className={`sprite mila-sprite ${className}`}/>;if(id===7)return <div aria-hidden="true" className={`sprite harald-sprite ${className}`}/>;return <div aria-hidden="true" className={`sprite ${id>=5?'extra-sprite':''} ${className}`} style={id>=5?{backgroundPosition:`${(id-5)*100}% 0%`}:{backgroundPosition:`${id*25}% center`}}/>;}
function Logo(){return <span className="logo">TEK<span>ME</span></span>;}
export default function Home(){
 const [notice,setNotice]=useState('');
 const [view,setView]=useState<View>('menu'),[inspected,setInspected]=useState<number|null>(null);
 const transition=(next:View,replace=false)=>{
  setView(next);setModal(null);
  if(location.hash!==VIEW_HASH[next])history[replace?'replaceState':'pushState'](null,'',location.pathname+location.search+VIEW_HASH[next]);
  window.scrollTo({top:0,behavior:'instant'});
 };
 const showMenu=()=>transition('menu');
 const showFighters=()=>{setInspected(null);transition('fighters');};
 const [arena,setArena]=useState<ArenaId>(DEFAULT_ARENA);
 const [poll,setPoll]=useState<Ballot|null>(null);
 const [showResult,result]=useState(false);
 const [entered,setEntered]=useState(false),[controlScale,setControlScale]=useState(1),[controlOpacity,setControlOpacity]=useState(.68),[fluid,setFluid]=useState(false),[earned,setEarned]=useState<{xp:number;coins:number;level:number}|null>(null);
 const [joined,setJoined]=useState<Session|null>(null);

 const [story,setStory]=useState(false);
 const [preset,setPreset]=useState<'relay'|'both'>();
 const [team,setTeam]=useState(false),[teamFight,setTeamFight]=useState(false);
 useEffect(()=>{if(new URLSearchParams(location.search).has('team'))setTeam(true)},[]);
 const [selected,setSelected]=useState(0),[modal,setModal]=useState<Modal>(null),[muted,setMuted]=useState(false),[profile,setProfile]=useState<Profile|null>(null),[dbReady,setDbReady]=useState(false);
 const [authMode,setAuthMode]=useState<'login'|'register'>('register'),[error,setError]=useState(''),[busy,setBusy]=useState(false),[copied,setCopied]=useState(false);
 const authReturn=useRef<Modal|'inventory'|'shop'|'campaign'>(null);
 const [opponent,setOpponent]=useState(1),[progress,setProgress]=useState<CampaignProgress|null>(null),[guestStage,setGuestStage]=useState(0);
 const [progressBusy,setProgressBusy]=useState(false),[progressError,setProgressError]=useState<string|null>(null),[campaignSaved,setCampaignSaved]=useState(false);
 const progressRef=useRef(progress),progressLock=useRef(false),guestStageRef=useRef(0),lastCampaignRuns=useRef<CampaignRun[]|null>(null);
 progressRef.current=progress;
 const applyProgress=useCallback((data:CampaignProgress)=>{setProgress(data);progressRef.current=data;setProfile(p=>p?{...p,xp:data.xp,coins:data.coins}:p);},[]);
 const signedId=profile?.id;
 useEffect(()=>{
  if(!signedId){setProgress(null);return;}
  const ac=new AbortController();
  progressApi<{progress:CampaignProgress}>(undefined,ac.signal).then(result=>{if(!ac.signal.aborted)applyProgress(result.progress);}).catch(()=>{});
  return()=>ac.abort();
 },[signedId,applyProgress]);
 const showProgress=(destination:'inventory'|'shop'|'campaign')=>{setProgressError(null);transition(destination);};
 const shopAction=async(action:number|'buy'|'equip',item:CampaignShopItem='airpods-pro',fighter?:number,equipped?:boolean)=>{
  if(!profileRef.current||progressLock.current)return;
  progressLock.current=true;setProgressBusy(true);setProgressError(null);
  try{
   const result=await progressApi<{progress:CampaignProgress;message?:string}>(typeof action==='number'?{action:'box',price:action}:{action,item,fighter,equipped});
   applyProgress(result.progress);
   if(typeof action==='number'){setProgressError(result.message??null);return;}
   if(item!=='broken-bottle'&&item!=='airpods-pro'){
    setProgressError(items[item][0]+(action==='buy'?' gekauft.':result.progress.bag?.[item]===1?' angelegt.':' abgelegt.'));return;
   }
   const label=item==='broken-bottle'?'Bierflasche':'AirPods Pro';
   setProgressError(action==='buy'?label+' gekauft. Unter „Kämpfer“ anlegen.':label+(equipped?' angelegt.':' abgelegt.'));
  }catch(e){setProgressError(e instanceof Error?e.message:'Das hat nicht geklappt.');}
  finally{progressLock.current=false;setProgressBusy(false);}
 };
 const showAccount=(mode:'login'|'register',destination:Modal|'inventory'|'shop'|'campaign'=null)=>{authReturn.current=destination;setAuthMode(mode);setError('');setModal('account');};
 const {snapshot:social,refresh:refreshSocial,issue:socialIssue}=useSocial(profile?.id);
 const [invitedFriend,setInvitedFriend]=useState<string|null>(null),[duelBusy,setDuelBusy]=useState(false);
 const [roomCode,setRoomCode]=useState(''),[joinCode,setJoinCode]=useState(''),[roomStatus,setRoomStatus]=useState(''),[networkError,setNetworkError]=useState(''),[isHost,setIsHost]=useState(true),[roomOpen,setRoomOpen]=useState(false);
 const [players,setPlayers]=useState<[LobbyPlayer|null,LobbyPlayer|null]>([null,null]),[match,setMatch]=useState<Match|null>(null),[hud,setHUD]=useState<World|null>(null),[paused,setPaused]=useState(false),[ping,setPing]=useState<number|null>(null),[portraitDismiss,setPortraitDismiss]=useState(false);
 const music=useArcadeMusic({track:match||teamFight?'fight':'menu',muted,paused:!!match&&(paused||hud?.phase==='over'||!!networkError)});
 const input=useRef<Input>(blankInput()),remoteInput=useRef({input:blankInput(),time:0}),guestReady=useRef<string|null>(null),worldRef=useRef<World|null>(null),lastPacketAt=useRef(0),network=useRef<ArenaNetwork|null>(null),playersRef=useRef(players),selectedRef=useRef(selected),profileRef=useRef(profile),matchRef=useRef(match),mounted=useRef(true);
 playersRef.current=players;selectedRef.current=selected;profileRef.current=profile;matchRef.current=match;
 const friendsButton=useRef<HTMLButtonElement>(null),friendsDrawer=useRef<HTMLElement>(null);
 const requestCount=profile?social?.friends.filter(friend=>!friend.accepted&&!friend.outgoing).length??0:0;
 const level=profile?Math.floor(profile.xp/250)+1:1;
 useEffect(()=>{
  if(modal!=='friends')return;
  const panel=friendsDrawer.current,trigger=friendsButton.current;
  if(!panel)return;
  panel.querySelector<HTMLElement>('.close-modal')?.focus({preventScroll:true});
  const onKey=(event:KeyboardEvent)=>{
   if(event.key==='Escape'){event.preventDefault();setModal(null);return;}
   if(event.key!=='Tab')return;
   const targets=Array.from(panel.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),a[href],summary')).filter(el=>el.getClientRects().length);
   const first=targets[0],last=targets.at(-1),active=document.activeElement;
   if(!first||!last)return;
   if(event.shiftKey&&(active===first||!panel.contains(active))){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&(active===last||!panel.contains(active))){event.preventDefault();first.focus();}
  };
  document.addEventListener('keydown',onKey);
  return()=>{document.removeEventListener('keydown',onKey);if(trigger?.isConnected)trigger.focus({preventScroll:true});};
 },[modal]);
 const voiceReceiver=useRef<((message:Message)=>void)|null>(null);
 const sendVoice=useCallback((message:Message)=>network.current?.send(message),[]);
 const f=FIGHTERS[selected];
 useEffect(()=>{
  mounted.current=true;setView(viewFromHash());const restoreView=()=>{if(!matchRef.current){setView(viewFromHash());setModal(null);setProgressError(null);}};window.addEventListener('popstate',restoreView);const stage=Number(sessionStorage.getItem('tekme-guest-campaign')||0);if(Number.isInteger(stage)&&stage>=0&&stage<=CAMPAIGN_STAGES){guestStageRef.current=stage;setGuestStage(stage);}setEntered(sessionStorage.getItem('tekme-entered')==='true');setControlScale(Number(localStorage.getItem('tekme-control-scale')||1));setControlOpacity(Number(localStorage.getItem('tekme-control-opacity')||.68));setFluid(localStorage.getItem('tekme-fluid')==='true');const saved=Number(localStorage.getItem('tekme-fighter')||0);if(validChar(saved))setSelected(saved);setMuted(localStorage.getItem('tekme-muted')==='true');
  fetch('/api/auth').then(r=>r.json()).then(data=>{if(!mounted.current)return;setProfile(data.user);setDbReady(data.configured);if(data.user){setEntered(true);if(new URLSearchParams(location.search).has('room'))setModal('online');}if(data.user&&validChar(data.user.fighter))setSelected(data.user.fighter);}).catch(()=>{});
  const code=new URLSearchParams(location.search).get('room');if(code&&/^[A-Z2-9]{8}$/i.test(code)){setJoinCode(code.toUpperCase());if(sessionStorage.getItem('tekme-entered')==='true')setModal('online');}
  return()=>{mounted.current=false;network.current?.close();window.removeEventListener('popstate',restoreView);};
 },[]);
 useEffect(()=>{localStorage.setItem('tekme-muted',String(muted));},[muted]);
 const choose=(id:number)=>{setSelected(id);localStorage.setItem('tekme-fighter',String(id));if(profile)void fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'fighter',fighter:id})});
  if(network.current&&roomOpen){const slot=network.current.host?0:1,next=[...playersRef.current] as typeof players;if(next[slot])next[slot]={...next[slot]!,character:id,look:appearance(duelWorld.current,id),ready:false,airpods:progressRef.current?.airpodsFighters?.includes(id)===true,bottle:progressRef.current?.bottleFighters?.includes(id)===true};playersRef.current=next;setPlayers(next);if(network.current.host)network.current.send({type:'lobby',players:next});else network.current.send({type:'hello',player:next[slot]});}
 };
 const resetInput=useCallback(()=>{input.current=blankInput();},[]);
 useEffect(()=>{
  const keys:Record<string,keyof Input>={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',j:'punch',k:'kick',l:'block',i:'special',o:'special2',p:'special3',u:'ultra',' ':'block'};
  const down=(e:KeyboardEvent)=>{if(!matchRef.current||e.target instanceof HTMLElement&&e.target.closest('.duel-toast'))return;const key=keys[e.key];if(key){e.preventDefault();input.current[key]=true;}if(e.key==='Escape'&&matchRef.current.mode==='training'){setPaused(v=>!v);resetInput();}};
  const up=(e:KeyboardEvent)=>{const key=keys[e.key];if(key)input.current[key]=false;};
  const blur=()=>{resetInput();if(matchRef.current?.mode==='training')setPaused(true);};
  const visibility=()=>{if(document.hidden)blur();};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',visibility);
  return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',visibility);};
 },[resetInput]);
 useEffect(()=>{if(!roomOpen)return;const timer=setInterval(()=>{network.current?.send({type:'ping',sent:Date.now()});if(matchRef.current?.mode==='online'&&lastPacketAt.current&&performance.now()-lastPacketAt.current>8000){setNetworkError('Seit acht Sekunden keine Antwort. Der Kampf wurde angehalten. Bitte erstellt einen neuen Raum.');resetInput();network.current?.close();}},1500);return()=>clearInterval(timer);},[roomOpen]);
 const fullscreen=async()=>{try{if(!document.fullscreenElement){await document.documentElement.requestFullscreen();if('lock' in screen.orientation)await (screen.orientation as ScreenOrientation&{lock:(s:string)=>Promise<void>}).lock('landscape').catch(()=>{});}else await document.exitFullscreen();}catch{setNotice('Vollbild wird von diesem Browser nicht unterstützt.');setTimeout(()=>setNotice(''),5000);}};
 const beginSolo=(rival:number,campaign?:Match['campaign'])=>{
  setInvitedFriend(null);setEarned(null);network.current?.close();network.current=null;setRoomOpen(false);setModal(null);setHUD(null);resetInput();setPaused(false);setNetworkError('');
  setCampaignSaved(false);lastCampaignRuns.current=null;
  setMatch({id:Date.now(),mode:'training',characters:[selected,campaign?STORY[campaign.stage][0]:rival],host:true,arena:campaign?storyArena(campaign.stage):arena,names:[profile?.username||'DU',campaign?'KAPITEL '+String(campaign.stage+1).padStart(2,'0'):'TRAININGS-KI'],hats:[progressRef.current?.airpodsFighters?.includes(selected)===true,false],hands:[progressRef.current?.bottleFighters?.includes(selected)===true,false],campaign});
 };
 useEffect(()=>{if(view==='training')preloadBattle([selected,opponent],arena);},[view,selected,opponent,arena]);
 useEffect(()=>{if(roomOpen){const fighters=players.flatMap(p=>p?[p.character]:[]);if(fighters.length)preloadBattle(fighters,arena);}},[roomOpen,players,arena]);
 const [fromFighters,setFromFighters]=useState(false);
 const startTraining=()=>{setFromFighters(view==='fighters');setOpponent((selected+1)%FIGHTERS.length);transition('training');};
 const [scenes,setScenes]=useState<{queue:Scene[];fight?:boolean}|null>(null),[storyLog,setStoryLog]=useState<StoryLog>(emptyLog);
 useEffect(()=>{setStoryLog(readLog(signedId))},[signedId]);
 const saveLog=(log:StoryLog)=>{setStoryLog(log);writeLog(log,signedId)};
 const campaignStage=profile?progress?.stage??0:guestStage;
 // Catches up on an unseen aftermath first, then plays the scene that leads into the fight.
 const openChapter=()=>{
  if(progressLock.current||campaignStage>=CAMPAIGN_STAGES)return;
  const queue=([...(campaignStage?[{part:'after',stage:campaignStage-1}]:[]),{part:'before',stage:campaignStage}] as Scene[]).filter(s=>!storyLog.seen.includes(sceneId(s)));
  if(queue.length)setScenes({queue,fight:true});else void startCampaign();
 };
 const sceneDone=()=>{
  if(!scenes)return;
  const queue=scenes.queue.slice(1);
  if(queue.length)setScenes({...scenes,queue});else{setScenes(null);if(scenes.fight)void startCampaign();}
 };
 const startCampaign=async()=>{
  if(progressLock.current)return;
  setProgressError(null);
  if(!profileRef.current){
   const stage=guestStageRef.current;if(stage<CAMPAIGN_STAGES)beginSolo(stage,{seed:crypto.getRandomValues(new Uint32Array(1))[0],stage});
   return;
  }
  progressLock.current=true;setProgressBusy(true);
  try{
   const result=await progressApi<{progress:CampaignProgress;seed:number;stage:number;attempt:string}>({action:'start',fighter:selected});
   applyProgress(result.progress);beginSolo(result.stage,{seed:result.seed,stage:result.stage,attempt:result.attempt});
  }catch(e){setProgressError(e instanceof Error?e.message:'Kampagne konnte nicht gestartet werden.');}
  finally{progressLock.current=false;setProgressBusy(false);}
 };
 const finishCampaign=(runs:CampaignRun[])=>{
  const campaign=matchRef.current?.campaign;if(!campaign||progressLock.current)return;
  lastCampaignRuns.current=runs;
  if(!campaign.attempt){
   const stage=Math.max(guestStageRef.current,campaign.stage+1);
   sessionStorage.setItem('tekme-guest-campaign',String(stage));guestStageRef.current=stage;setGuestStage(stage);setCampaignSaved(true);return;
  }
  if(!runs.length){setProgressError('Der Kampf war zu lang, um ihn für die Belohnung zu prüfen.');return;}
  progressLock.current=true;setProgressBusy(true);setProgressError(null);
  void progressApi<{progress:CampaignProgress;reward:{xp:number;coins:number}}>({action:'finish',attempt:campaign.attempt,runs}).then(result=>{
   applyProgress(result.progress);setEarned({...result.reward,level:Math.floor(result.progress.xp/250)+1});setCampaignSaved(true);
  }).catch(e=>{setProgressError(e instanceof Error?e.message:'Sieg konnte nicht bestätigt werden.');}).finally(()=>{progressLock.current=false;setProgressBusy(false);});
 };
 const launchOnline=useCallback((chars:[number,number],names:[string,string],host:boolean,arena:ArenaId,hats:[boolean,boolean]=[false,false],hands:[boolean,boolean]=[false,false],startKey?:string,looks?:number[])=>{guestReady.current=null;worldRef.current=createWorld(...chars);worldRef.current.phaseTime=1.15;setEarned(null);setHUD(null);resetInput();setPaused(false);setNetworkError('');setModal(null);setMatch({id:Date.now(),mode:'online',characters:chars,host,names,arena,hats,hands,startKey,looks});},[resetInput]);
 const onMessage=useCallback((msg:Message)=>{
  const net=network.current;if(!net)return;if(msg.type==='voice'){voiceReceiver.current?.(msg);return;}
  lastPacketAt.current=performance.now();
  if(msg.type==='reward'&&msg.userId===profileRef.current?.id&&typeof msg.totalXP==='number'&&typeof msg.totalCoins==='number'){setProfile(p=>p?{...p,xp:msg.totalXP as number,coins:msg.totalCoins as number}:p);setEarned({xp:100,coins:40,level:Math.floor((msg.totalXP as number)/250)+1});return;}
  if(msg.type==='ping'){net.send({type:'pong',sent:msg.sent});return;}
  if(msg.type==='pong'&&typeof msg.sent==='number'){setPing(Math.max(0,Date.now()-msg.sent));return;}
  if(msg.type==='connected'){
   if(!net.host)net.send({type:'hello',player:{name:profileRef.current?.username||'SPIELER 2',character:selectedRef.current,look:appearance(duelWorld.current,selectedRef.current),ready:false,airpods:progressRef.current?.airpodsFighters?.includes(selectedRef.current)===true,bottle:progressRef.current?.bottleFighters?.includes(selectedRef.current)===true}});return;
  }
  if(msg.type==='hello'&&net.host&&!matchRef.current){
   const guest=msg.player as LobbyPlayer;if(!guest||!validChar(guest.character)||typeof guest.name!=='string')return;
   const next:[LobbyPlayer|null,LobbyPlayer|null]=[playersRef.current[0],{name:guest.name.slice(0,20),character:guest.character,look:guest.look,ready:guest.ready===true,airpods:guest.airpods===true,bottle:guest.bottle===true}];playersRef.current=next;setPlayers(next);net.send({type:'lobby',players:next});return;
  }
  if(msg.type==='lobby'&&!net.host&&!matchRef.current){const ps=msg.players as typeof players;if(Array.isArray(ps)&&ps.length===2&&ps.every(p=>p&&validChar(p.character)&&typeof p.name==='string')){setPlayers(ps);playersRef.current=ps;}return;}
  if(msg.type==='input'&&net.host){if(typeof msg.readyFor==='string'&&msg.readyFor===matchRef.current?.startKey)guestReady.current=msg.readyFor;remoteInput.current={input:sanitizeInput(msg.input),time:performance.now()};return;}
  if(msg.type==='mapVote'&&!net.host&&!matchRef.current&&typeof msg.until==='number'&&Array.isArray(msg.votes)&&msg.votes.length===2){
   setPoll({until:msg.until,votes:msg.votes.map(v=>v?parseArena(v):null)});return;
  }
  if(msg.type==='mapChoice'&&net.host){
   setPoll(p=>p&&p.until===msg.until&&!p.votes[1]?{...p,votes:[p.votes[0],parseArena(msg.arena)]}:p);return;
  }
  if(msg.type==='start'&&!net.host){setPoll(null);const chars=msg.characters as [number,number],names=msg.names as [string,string];if(Array.isArray(chars)&&chars.length===2&&chars.every(validChar)&&Array.isArray(names)&&names.every(n=>typeof n==='string'))launchOnline(chars,names,false,parseArena(msg.arena),[Array.isArray(msg.hats)&&msg.hats[0]===true,Array.isArray(msg.hats)&&msg.hats[1]===true],[Array.isArray(msg.hands)&&msg.hands[0]===true,Array.isArray(msg.hands)&&msg.hands[1]===true],typeof msg.startKey==='string'?msg.startKey:undefined,Array.isArray(msg.looks)?msg.looks.slice(0,2):[]);return;}
  if(msg.type==='state'&&!net.host){const w=msg.world as World;if(w&&Array.isArray(w.players)&&w.players.length===2&&w.players.every(p=>validChar(p.character)&&Number.isFinite(p.x)&&Number.isFinite(p.hp))&&['intro','fight','roundover','over'].includes(w.phase)&&Array.isArray(w.effects)&&Array.isArray(w.skills))worldRef.current=w;return;}
  if(msg.type==='rematch'){
   setMatch(null);matchRef.current=null;setModal('online');resetInput();const next=playersRef.current.map(p=>p?{...p,ready:false}:null) as typeof players;playersRef.current=next;setPlayers(next);if(net.host)net.send({type:'lobby',players:next});setRoomStatus('Revanche? Wählt eure Fighter und macht euch bereit.');
  }
 },[launchOnline,resetInput]);
 const duelWorld=useRef<ReturnType<typeof localWorld>>(null);
 const openRoom=async(join=false,invitation?:{inviteTo:string;username:string}|{inviteId:string})=>{
  if(join&&!invitation&&!/^[A-Z2-9]{8}$/.test(joinCode.trim())){setNetworkError('Bitte gib einen gültigen 8-stelligen Raumcode ein.');return;}
  const hostFriend=invitation&&'inviteTo' in invitation?invitation.username:null;
  setInvitedFriend(hostFriend);network.current?.close();setNetworkError('');setRoomStatus('Verbinde mit dem Einladungsdienst …');setRoomCode('');setRoomOpen(false);setPing(null);setBusy(true);setIsHost(!join);
  const net=new ArenaNetwork();network.current=net;
  duelWorld.current=localWorld(profile?.id);
  if(profile){
   try{
    if(!localStorage.getItem('tekme-town-v1-'+profile.id+'-pending')){
     const res=await fetch('/api/adventure',{signal:AbortSignal.timeout(2500)});
     const row=res.ok?await res.json():null;
     if(network.current!==net)return;
     if(row?.owner===profile.id&&row.data)duelWorld.current=row.data;
    }
   }catch{/* Local outfit remains available offline. */}
  }
  const own:LobbyPlayer={name:profile?.username||(join?'SPIELER 2':'SPIELER 1'),character:selected,look:appearance(duelWorld.current,selected),ready:false,airpods:progressRef.current?.airpodsFighters?.includes(selected)===true,bottle:progressRef.current?.bottleFighters?.includes(selected)===true};const next:[LobbyPlayer|null,LobbyPlayer|null]=join?[null,own]:[own,null];playersRef.current=next;setPlayers(next);
  net.onMessage=onMessage;net.onStatus=s=>{if(mounted.current)setRoomStatus(s);};net.onError=s=>{if(mounted.current){setNetworkError(s);setBusy(false);resetInput();}};
  net.onOpen=()=>{if(mounted.current){setRoomCode(net.code);setRoomOpen(true);setBusy(false);if(invitation){setMatch(null);matchRef.current=null;setPaused(false);resetInput();setModal('online');void refreshSocial();}}};
  try{await net.open(join&&!invitation?joinCode.trim():undefined,invitation&&('inviteTo' in invitation?{inviteTo:invitation.inviteTo}:invitation));return true;}catch(e){setBusy(false);setInvitedFriend(null);const message=e instanceof Error?e.message:'Online-Dienst konnte nicht geladen werden.';if(invitation&&'inviteId' in invitation){setNotice(message);setTimeout(()=>setNotice(''),5000);}else setNetworkError(message);return false;}
 };
 const inviteFriend=(friend:{id:string;username:string})=>{setModal('online');void openRoom(false,{inviteTo:friend.id,username:friend.username});};
 const ready=()=>{const slot=isHost?0:1,next=[...playersRef.current] as typeof players;if(!next[slot])return;next[slot]={...next[slot]!,ready:!next[slot]!.ready};playersRef.current=next;setPlayers(next);network.current?.send(isHost?{type:'lobby',players:next}:{type:'hello',player:next[slot]});};
 const startOnline=(arena:ArenaId)=>{const ps=playersRef.current;if(!isHost||!network.current?.connected||!ps.every(p=>p?.ready))return;const chars:[number,number]=[ps[0]!.character,ps[1]!.character],names:[string,string]=[ps[0]!.name,ps[1]!.name];const hats:[boolean,boolean]=[ps[0]!.airpods===true,ps[1]!.airpods===true];const hands:[boolean,boolean]=[ps[0]!.bottle===true,ps[1]!.bottle===true];const looks=ps.map(p=>p?.look??0);const startKey=crypto.randomUUID();network.current.send({type:'start',characters:chars,names,arena,hats,hands,startKey,looks});launchOnline(chars,names,true,arena,hats,hands,startKey,looks);};
 useEffect(()=>{
  if(hud?.phase!=='over'){result(false);return;}
  const timer=setTimeout(()=>result(true),950);return()=>clearTimeout(timer);
 },[hud?.phase]);
 useEffect(()=>{
  if(!roomOpen||match||networkError||!players.every(p=>p?.ready)){setPoll(null);return;}
  if(!isHost)return;
  if(!poll){setPoll(ballot(2));return;}
  network.current?.send({type:'mapVote',...poll});
  const timer=setTimeout(()=>{if(!matchRef.current)startOnline(winnerOf(poll));},poll.votes.every(Boolean)?0:Math.max(0,poll.until-Date.now()));
  return()=>clearTimeout(timer);
 },[roomOpen,isHost,players,match,networkError,poll]);
 const leave=()=>{setInvitedFriend(null);network.current?.close();network.current=null;setMatch(null);matchRef.current=null;setRoomOpen(false);setRoomCode('');setPlayers([null,null]);setView('menu');setNetworkError('');setModal(null);setPaused(false);resetInput();if(location.search||location.hash)history.replaceState(null,'',location.pathname);};
 const rematch=()=>{if(match?.mode==='training'){beginSolo(match.characters[1]);return;}network.current?.send({type:'rematch'});setMatch(null);matchRef.current=null;setModal('online');const next=playersRef.current.map(p=>p?{...p,ready:false}:null) as typeof players;playersRef.current=next;setPlayers(next);};
 const returnCampaign=()=>{leave();setProgressError(null);transition('campaign',true);};
 const copyInvite=async()=>{try{await navigator.clipboard.writeText(`${location.origin}/?room=${roomCode}`);setCopied(true);setTimeout(()=>setCopied(false),2000);}catch{setRoomStatus(`Dein Raumcode: ${roomCode}. Teile ihn mit deinem Freund.`);}};
 const authenticate=async(e:React.FormEvent<HTMLFormElement>)=>{e.preventDefault();setError('');setBusy(true);const form=new FormData(e.currentTarget);try{const res=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:authMode,username:form.get('username'),password:form.get('password')})});const data=await res.json();if(!res.ok)throw new Error(data.error);setProfile(data.user);if(validChar(data.user.fighter))setSelected(data.user.fighter);setDbReady(true);setEntered(true);sessionStorage.setItem('tekme-entered','true');const destination=authReturn.current;if(joinCode)setModal('online');else if(destination==='inventory'||destination==='shop'||destination==='campaign')transition(destination,true);else setModal(destination);authReturn.current=null;}catch(e){setError(e instanceof Error?e.message:'Anmeldung fehlgeschlagen.');}finally{setBusy(false);}};
 const logout=async()=>{try{const r=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'logout'})});if(!r.ok)throw Error();setProfile(null);transition('menu',true);setEntered(false);sessionStorage.removeItem('tekme-entered');setModal(null);}catch{setError('Abmelden fehlgeschlagen. Bitte erneut versuchen.');}};
 const localSlot=match?.mode==='online'&&!match.host?1:0;
 const winner=hud?.winner??-1;
 const incomingDuel=profile?social?.duels[0]:undefined;
 const sentDuel=roomCode?social?.sent.find(invite=>invite.roomCode===roomCode):undefined;
 const respondToDuel=async(accept:boolean)=>{
  if(!incomingDuel||duelBusy||busy)return;
  setDuelBusy(true);
  try{
   if(accept)await openRoom(true,{inviteId:incomingDuel.id});
   else await socialAction({action:'duel-decline',id:incomingDuel.id});
   await refreshSocial();
  }catch(e){setNotice(e instanceof Error?e.message:'Einladung kann gerade nicht beantwortet werden.');setTimeout(()=>setNotice(''),5000);}
  finally{setDuelBusy(false);}
 };
 const invitation=profile&&!match&&!roomOpen?social?.teams?.[0]:undefined;
 const respondTeam=async(accept:boolean)=>{
  if(!invitation||duelBusy||busy)return;
  setDuelBusy(true);
  try{
   const res=await fetch('/api/team',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:accept?'join':'decline',code:invitation.code,direct:true,fighter:selected})});
   const data=await res.json();
   if(!res.ok)throw Error(data.error);
   if(accept){setModal(null);setJoined(data);setTeam(true);}
  }catch(e){setNotice(e instanceof Error?e.message:'Verbindung verloren');setTimeout(()=>setNotice(''),4500);}
  finally{setDuelBusy(false);void refreshSocial();}
 };
 const teamPopup=invitation&&<aside className="duel-toast" aria-label="Team-Einladung">
  <div role="status"><span>TEAM-EINLADUNG</span><strong>{invitation.username} lädt dich zum Teamkampf ein</strong></div>
  <div className="duel-toast-actions"><button className="secondary" disabled={busy||duelBusy} onClick={()=>respondTeam(false)}>Ablehnen</button><button className="primary" disabled={busy||duelBusy} onClick={()=>respondTeam(true)}>Beitreten</button></div>
 </aside>;
 if(story)return <TeamStory key={profile?.id||"guest"} account={profile?.id} name={profile?.username} muted={muted} onFight={setTeamFight} exit={()=>setStory(false)}/>;
 if(team&&(entered||profile))return <Team account={profile?.id} preset={preset} onFight={setTeamFight} key={joined?.code} initial={joined} popup={teamPopup} friends={social?.friends??[]} fighter={selected} name={profile?.username||''} muted={muted} exit={()=>{history.replaceState(null,'','/');setTeam(false);setJoined(null);if(profile)void progressApi<{progress:CampaignProgress}>().then(r=>applyProgress(r.progress)).catch(()=>{});void refreshSocial()}}/>;
 return <main data-ui="mobile-2" className={match?'app in-match':`app tekme-view-${view}`}>
  {!match&&<>
   <div className="home-arena" style={{backgroundImage:`url(${ARENAS[arena].asset})`}}/><div className="home-scrim"/>
   <header className="topbar arena-nav">
    <button className="brand-button" onClick={showMenu} aria-label="TekMe Startseite"><Logo/></button>
    <nav aria-label="Hauptnavigation">
     <button className={view==='menu'&&!modal?'active':undefined} aria-current={view==='menu'&&!modal?'page':undefined} onClick={showMenu}>Start</button>
     <button className={view==='fighters'&&!modal?'active':undefined} aria-current={view==='fighters'&&!modal?'page':undefined} onClick={view==='fighters'&&!modal?undefined:showFighters}>Kämpfer</button>
     <button className={view==='inventory'&&!modal?'active':undefined} aria-current={view==='inventory'&&!modal?'page':undefined} onClick={()=>showProgress('inventory')}>Inventar</button>
     <button className={view==='shop'&&!modal?'active':undefined} aria-current={view==='shop'&&!modal?'page':undefined} onClick={()=>showProgress('shop')}>Shop</button>
     <button className={view==='campaign'&&!modal?'active':undefined} aria-current={view==='campaign'&&!modal?'page':undefined} onClick={()=>showProgress('campaign')}>Offline Kampagne</button>
     <button className={modal==='help'?'active':undefined} onClick={()=>setModal('help')}>So spielst du</button>
    </nav>
    <div className="top-actions arena-nav-actions">
     <button className="icon-button" onClick={()=>setMuted(v=>!v)} aria-label={muted?'Ton einschalten':'Ton ausschalten'}>{muted?<SpeakerSlash/>:<SpeakerHigh/>}</button>
     <button className="icon-button fullscreen-btn" onClick={fullscreen} aria-label="Vollbild"><ArrowsOut/></button>
     <button ref={friendsButton} className="icon-button nav-friends" aria-label="Freunde" aria-haspopup="dialog" aria-expanded={modal==='friends'} onClick={()=>setModal('friends')}><Users weight="duotone"/>{requestCount>0&&<span className="friend-count" aria-label={`${requestCount} neue Anfragen`}>{requestCount}</span>}</button>
     <button aria-label={`Profil öffnen · Level ${level}`} aria-haspopup="dialog" className="nav-level" onClick={()=>showAccount(profile?'login':'register')}><Medal weight="fill"/><span><small>Level</small><strong>{level}</strong></span></button>
     {view==='menu'?<button className="menu-next" onClick={showFighters}>Weiter <ArrowRight/></button>:<button className="menu-next menu-back" onClick={showMenu}><ArrowLeft/> Zurück</button>}
    </div>
   </header>
   {view==='menu'?<><ArenaMenu story={()=>setStory(true)} xp={profile?.xp??0} coins={profile?.coins??0} shop={()=>showProgress('shop')} account={()=>showAccount(profile?'login':'register')} team={kind=>{setPreset(kind);setTeam(true)}} online={()=>{setModal('online');setNetworkError('');}} training={startTraining} campaign={()=>showProgress('campaign')}/><div className="arcade-music-dock"><MusicSwitch enabled={music.enabled} onToggle={music.toggle}/></div></>:
    view==='fighters'?<FighterSelection inspected={inspected} selected={selected} choose={id=>{choose(id);setInspected(id);setProgressError(null);}} training={startTraining} online={()=>{setModal('online');setNetworkError('');}} airpodsOwned={progress?.airpodsOwned} airpodsFighters={progress?.airpodsFighters} gearBusy={progressBusy} gearMessage={progressError} onEquip={(id,flag)=>void shopAction('equip','airpods-pro',id,flag)} bottleOwned={progress?.bottleOwned} bottleFighters={progress?.bottleFighters} onBottleEquip={(id,flag)=>void shopAction('equip','broken-bottle',id,flag)} onShop={()=>showProgress('shop')}/>:
    view==='inventory'||view==='shop'?<ShopPanel key={view} inventory={view==='inventory'} progress={progress} fighter={selected}
     openBox={price=>void shopAction(price)}
     equipClassic={(item,flag)=>void shopAction('equip',item,selected,flag)}
     goShop={()=>showProgress('shop')} bag={progress?.bag} trade={(action,item)=>void shopAction(action,item)} coins={profile?.coins??null} onLogin={()=>showAccount('login',view)} owned={progress?.airpodsOwned} busy={progressBusy} feedback={progressError} onBuy={()=>void shopAction('buy')} bottleOwned={progress?.bottleOwned} onBuyBottle={()=>void shopAction('buy','broken-bottle')} onFighters={()=>{setInspected(selected);transition('fighters');setProgressError(null);}}/>:
    view==='training'?<TrainingPanel alreadyChosen={fromFighters} pick={id=>{choose(id);setOpponent((id+1)%FIGHTERS.length);}} opponent={opponent} choose={setOpponent} fighter={selected} start={()=>beginSolo(opponent)}><ArenaPicker value={arena} onChange={setArena}/></TrainingPanel>:<><CampaignPanel nextStage={campaignStage} log={storyLog} watch={scene=>setScenes({queue:[scene]})} signedIn={Boolean(profile)} onStart={openChapter} onSignIn={()=>showAccount('login','campaign')} busy={progressBusy}/>{progressError&&<p className="error-message" role="alert">{progressError}</p>}</>}

  </>}
  {scenes&&!match&&<StoryPlayer key={sceneId(scenes.queue[0])} scene={scenes.queue[0]} fighter={selected} log={storyLog} save={saveLog} muted={muted} done={sceneDone}/>}
  {match&&<section className="match-screen">
   <GameCanvas looks={match.looks} attempt={match.campaign?.attempt} onBag={bag=>{if(progressRef.current)setProgress({...progressRef.current,bag});}} key={match.id} characters={match.characters} arena={match.arena} mode={match.mode} host={match.host} network={network.current} startKey={match.startKey} guestReady={guestReady} onStartTimeout={()=>setNetworkError('Die Arena konnte nicht auf beiden Geräten geladen werden. Startet das Duell bitte neu.')} input={input} worldRef={worldRef} remoteInput={remoteInput} paused={(paused&&match.mode==='training')||Boolean(networkError)} muted={muted} fluid={fluid} onHUD={setHUD} hats={match.hats} hands={match.hands} campaignStage={match.campaign?.stage} campaignSeed={match.campaign?.seed} onCampaignWin={finishCampaign}/>
   <div className="match-top"><button className="icon-button" onClick={()=>{if(match.mode==='training'){setPaused(true);resetInput();}else {setPaused(true);resetInput();}}} aria-label="Kampfmenü"><Pause weight="fill"/></button><span>{match.campaign?`KAMPAGNE · KAPITEL ${match.campaign.stage+1}`:match.mode==='training'?'TRAINING GEGEN KI':`PRIVATES DUELL${ping!==null?' · '+ping+' MS':''}`}</span>{match.mode==='online'&&!networkError&&hud?.phase!=='over'&&<DuelVoice key={match.id} host={match.host} send={sendVoice} receiver={voiceReceiver}/>} {match.mode==='training'&&<SoloVoiceHint/>}<button className="icon-button" onClick={fullscreen} aria-label="Vollbild"><ArrowsOut/></button><button className="icon-button" onClick={()=>setMuted(v=>!v)} aria-label={muted?'Ton einschalten':'Ton ausschalten'}>{muted?<SpeakerSlash/>:<SpeakerHigh/>}</button></div>
   <BattleHUD characters={match.characters} names={match.names} localSlot={localSlot} world={hud}/>
   {match.campaign&&<Bark world={hud} rival={match.characters[1]} intro={hud?.round===1}/>}
   {hud?.phase==='intro'&&!(match.campaign&&hud.round===1&&hud.phaseTime>.9)&&<div className="round-call"><small>RUNDE {hud.round}</small><strong key={hud.phaseTime>.9?'ready':'fight'} className="round-pop">{hud.phaseTime>.9?'BEREIT?':'FIGHT!'}</strong></div>}
   {hud?.phase==='roundover'&&<div className="round-call"><small>{winner<0?'UNENTSCHIEDEN':match.names[winner]}</small><strong>{winner<0?'DRAW':hud.players.some(p=>p.hp<=0)?'K.O.':'TIME UP'}</strong></div>}
   <BattleControls input={input} character={match.characters[localSlot]} handWeapon={match.hands?.[localSlot]} energy={hud?.players[localSlot].energy??0} scale={controlScale} opacity={controlOpacity} disabled={paused||Boolean(networkError)||hud?.phase==='over'}/>
   {((paused&&!networkError)||hud?.phase==='over'&&showResult||networkError)&&<div className="match-overlay"><div className={`result-panel ${match.campaign?'campaign-result':''}`}>{networkError?<><WifiHigh size={42}/><h2>VERBINDUNG GETRENNT</h2><p>{networkError}</p><button className="primary" onClick={leave}>ZURÜCK INS MENÜ <ArrowRight/></button></>:hud?.phase==='over'&&match.campaign?<><div className="eyebrow">KAMPAGNE · KAPITEL {match.campaign.stage+1}</div><h2>{hud.winner!==0?'NOCH NICHT VORBEI.':match.campaign.stage===CAMPAIGN_STAGES-1?'KAMPAGNE GESCHAFFT.':'KAPITEL GESCHAFFT.'}</h2><p>{FIGHTERS[match.characters[0]].name} <strong>{hud.players[0].wins} : {hud.players[1].wins}</strong> {FIGHTERS[match.characters[1]].name}</p>
   {earned&&<div className="result-rewards"><div><strong>+{earned.xp}</strong><span>XP · LEVEL {earned.level}</span></div><div><strong>+{earned.coins}</strong><span>MÜNZEN</span></div></div>}
   {progressBusy&&<p className="no-rewards" role="status">Sieg wird bestätigt …</p>}
   {progressError&&<p className="error-message" role="alert">{progressError}</p>}
   {hud.winner===0&&!campaignSaved&&lastCampaignRuns.current?.length&&!progressBusy?<button className="secondary" onClick={()=>finishCampaign(lastCampaignRuns.current!)}>Erneut speichern</button>:null}
   <button className="primary" onClick={()=>{const stage=match.campaign!.stage,won=hud.winner===0&&campaignSaved;returnCampaign();if(won)setScenes({queue:[{part:'after',stage}]});}} disabled={progressBusy}>{hud.winner!==0?'Zurück zum Kapitel':match.campaign.stage===CAMPAIGN_STAGES-1?'Zum Finale':'Weiter in der Story'} <ArrowRight/></button><button className="text-button" disabled={progressBusy} onClick={leave}>ZURÜCK INS MENÜ</button></>:hud?.phase==='over'?<><div className="eyebrow">DUELL BEENDET</div><h2>{hud.players[0].wins===hud.players[1].wins?'UNENTSCHIEDEN':(hud.players[localSlot].wins>=3?'DEIN SIEG.':'REVANCHE?')}</h2><p>{match.names[0]} <strong>{hud.players[0].wins} : {hud.players[1].wins}</strong> {match.names[1]}</p>{earned&&<div className="result-rewards"><div><strong>+{earned.xp}</strong><span>XP · LEVEL {earned.level}</span></div><div><strong>+{earned.coins}</strong><span>MÜNZEN</span></div></div>}{!earned&&<p className="no-rewards">{match.mode==='training'?'Training ohne XP. Sammle XP und Münzen in Online-Duellen.':!profile?'Mit Account sammelst du bei Online-Siegen XP und Münzen.':hud.players[localSlot].wins>=3?'Belohnung wird deinem Account gutgeschrieben.':'Beim nächsten Online-Sieg gibt es XP und Münzen.'}</p>}<button className="primary" onClick={rematch}><ArrowClockwise/> NOCH EINE RUNDE</button><button className="text-button" onClick={leave}>ZURÜCK INS MENÜ</button></>:<><h2>{match.mode==='online'?'KAMPFMENÜ':'KURZE PAUSE.'}</h2><p>{match.mode==='online'?'Das Online-Duell läuft weiter.':'Hol kurz Luft. Deine Arena wartet.'}</p><button className="primary" onClick={()=>setPaused(false)}><Play weight="fill"/> WEITERKÄMPFEN</button><div className="pause-music"><MusicSwitch enabled={music.enabled} onToggle={music.toggle}/></div><label className="fluid-toggle"><span><strong>Flüssig-Modus</strong><small>Weniger Grafiklast, gleiche Regeln und Steuerung.</small></span><input type="checkbox" checked={fluid} onChange={e=>{setFluid(e.currentTarget.checked);localStorage.setItem('tekme-fluid',String(e.currentTarget.checked));}}/></label><div className="combat-tuning"><label>Tastengröße<input type="range" min=".85" max="1.15" step=".05" value={controlScale} onChange={e=>{setControlScale(Number(e.target.value));localStorage.setItem('tekme-control-scale',e.target.value);}}/></label><label>Deckkraft<input type="range" min=".35" max=".9" step=".05" value={controlOpacity} onChange={e=>{setControlOpacity(Number(e.target.value));localStorage.setItem('tekme-control-opacity',e.target.value);}}/></label></div><button className="text-button" onClick={leave}>KAMPF VERLASSEN</button></>}</div></div>}
  </section>}
  {modal&&<div className={`modal-backdrop ${modal==='friends'?'crew-backdrop':''}`} onPointerDown={e=>{if(e.target===e.currentTarget&&!roomOpen)setModal(null);}}><section ref={modal==='friends'?friendsDrawer:undefined} role="dialog" aria-modal="true" aria-label={modal==='online'?'Freunde herausfordern':modal==='account'?'Dein Profil':modal==='friends'?'Deine Freunde':'Steuerung'} className={`modal modal-${modal} ${modal==='online'&&roomOpen?'room-active':''}`}><button className="close-modal icon-button" aria-label="Schließen" onClick={()=>{if(modal==='online'&&roomOpen)leave();else setModal(null);}}><X/></button>
   {modal==='online'&&<><div className="eyebrow">DEINE CREW. DEIN MATCH.</div><h2>{roomOpen?'DIE LOBBY STEHT.':'ZEIG’S DEINEN FREUNDEN.'}</h2><p className="modal-intro">{roomOpen?'Wählt eure Fighter. Macht euch bereit. Dann zählt nur noch die Arena.':'Erstelle einen privaten Raum oder tritt mit einem Code bei.'}</p>
    {!roomOpen?<>{profile?<SocialPanel snapshot={social} issue={socialIssue} refresh={refreshSocial} inviting={busy} invite={inviteFriend}/>:<GuestSocialHint kind="duel" onSignIn={()=>showAccount('login','online')}/>}<div className="online-options"><div className="create-room"><Users size={36}/><h3>Dein Raum. Deine Regeln.</h3><p>Link teilen, Freund reinholen, loslegen.</p><button className="primary" disabled={busy} onClick={()=>openRoom()}>{busy?'VERBINDE …':'RAUM ERSTELLEN'}<ArrowRight/></button></div><div className="join-room"><span>DU HAST EINEN CODE?</span><label htmlFor="room-code">Raumcode</label><input id="room-code" value={joinCode} onChange={e=>setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z2-9]/g,'').slice(0,8))} maxLength={8} placeholder="Z. B. A7K2MX9B" autoComplete="off"/><button className="secondary" disabled={busy} onClick={()=>openRoom(true)}>RAUM BEITRETEN <ArrowRight/></button></div></div></>:<>
     {invitedFriend?<div className="invite-bar"><div><span>LIVE-EINLADUNG AN</span><strong>{invitedFriend}</strong></div><p role="status">{sentDuel?.status==='declined'?'Abgelehnt. Schließe die Lobby, um jemand anderen einzuladen.':sentDuel?.status==='expired'?'Einladung abgelaufen. Schließe die Lobby für einen neuen Versuch.':sentDuel?.status==='accepted'?'Einladung angenommen.':'Warten auf Antwort …'}</p></div>:<div className="invite-bar"><div><span>DEIN RAUMCODE</span><strong>{roomCode}</strong></div><button className="secondary" onClick={copyInvite}>{copied?<Check/>:<Copy/>}{copied?'KOPIERT':'EINLADUNG KOPIEREN'}</button></div>}
     <LobbyGrid seats={players.map(p=>p?{...p,fighter:p.character}:null)} slot={isHost?0:1} choose={choose} muted={muted}/>
     <div className="lobby-actions"><button className="secondary" onClick={ready}>{players[isHost?0:1]?.ready?<><Check/> BEREIT</>:'ICH BIN BEREIT'}</button><span>Die Mapwahl startet, sobald beide bereit sind.</span></div>
    </>}
    {(roomStatus||networkError)&&<p className={networkError?'error-message':'connection-status'} role="status">{networkError||roomStatus}</p>}
    <p className="privacy-note"><LinkSimple/> Private Verbindung über Vercel. Teile den Code nur mit deinem Freund.</p>
   </>}
   {modal==='friends'&&<>
    <div className="crew-drawer-header"><span className="crew-drawer-mark"><Users size={24} weight="duotone"/></span><div><div className="eyebrow">TEKME · DEINE CREW</div><h2>Freunde</h2></div></div>
    <div className="crew-drawer-body">{profile?
     <SocialPanel snapshot={social} issue={socialIssue} refresh={refreshSocial} inviting={busy} invite={inviteFriend} drawer/>:
     <GuestSocialHint kind="friends" onSignIn={()=>showAccount('login','friends')}/>}
     {!profile&&<button type="button" className="text-button" onClick={()=>{setNetworkError('');setModal('online');}}>ALS GAST MIT RAUMCODE SPIELEN <ArrowRight/></button>}
    </div>
   </>}
   {modal==='help'&&<><div className="eyebrow">EINFACH REIN. SCHWER ZU MEISTERN.</div><h2>DEINE ERSTE RUNDE.</h2><p className="modal-intro">Handy quer halten. Links bewegen. Rechts austeilen.</p><div className="help-grid"><div><GameController size={30}/><h3>Beweg dich.</h3><p>Links und rechts für Abstand. Hoch zum Springen, runter zum Ducken.</p><div className="key-row"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>oder Pfeiltasten</span></div></div><div><Lightning size={30}/><h3>Finde deine Kombo.</h3><p>Zurück + Schlag oder Kick dreht dich zum Gegner. Hoch + Schlag hebt ihn aus. Hoch + Kick startet den Lufttornado, runter + Kick den Bodenwirbel. ↘ ↘ + Kick zum Rutschen, ↗ ↗ + Kick zum Sprungkick. Links gespiegelt. <b>Finisher:</b> Schlag, Schlag, Kick schleudert den Gegner weg. Kick, Kick, Schlag betäubt ihn.</p><div className="key-row"><kbd>J</kbd><span>Schlag</span><kbd>K</kbd><span>Kick</span></div></div><div><Shield size={30}/><h3>Lies deinen Gegner.</h3><p>Blocke Angriffe. Drückst du Block erst kurz vor dem Treffer, ist es ein <b>perfekter Block</b>: kein Schaden, 18 PP und der Gegner ist kurz offen. Specials kosten 50 PP. Bei 100 PP zündest du dein <b>Ultra</b>.</p><div className="key-row"><kbd>L</kbd><span>Block</span><kbd>I</kbd><span>Special 1</span><kbd>O</kbd><span>Special 2</span><kbd>P</kbd><span>Special 3</span><kbd>U</kbd><span>Ultra</span></div></div></div><div className="skill-guide">{FIGHTERS.map(c=><div key={c.id}><strong>{c.name}</strong><p><b>{c.special}</b> · <b>{c.special2}</b> · <b>{THIRD[c.id].name}</b><br/>{c.desc} {THIRD[c.id].description}</p></div>)}</div><div className="rules-row"><span><strong>∞</strong> ZEITLIMIT</span><span><strong>3</strong> SIEGE</span><span><strong>{FIGHTERS.length}</strong> FIGHTER</span></div><button className="primary" onClick={startTraining}>AB INS TRAINING <ArrowRight/></button><p className="privacy-note">Online berechnet der Gastgeber den Kampf. Für private Duelle, ohne Rangliste. Verbindung über Vercel WebSockets und Postgres.</p></>}
   {modal==='account'&&<><div className="eyebrow">{profile?'DEIN PROFIL':'DEIN NAME IN DER ARENA.'}</div><h2>{profile?profile.username:authMode==='register'?'WER BIST DU?':'WILLKOMMEN ZURÜCK.'}</h2>{profile?<><ProgressPanel profile={profile}/><div className="profile-summary"><Sprite id={selected}/><div><span>DEIN FIGHTER</span><h3>{f.name}</h3><p>Deine Auswahl wird mit deinem Account gespeichert.</p></div></div><button className="secondary" onClick={logout}><SignOut/> ABMELDEN</button><details className="delete-account"><summary><Trash/> Account löschen</summary><p>Dein Account wird dauerhaft gelöscht. Bestätige mit deinem Passwort.</p><form onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');const form=new FormData(e.currentTarget);try{const r=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'delete',password:form.get('password')})});const d=await r.json();if(!r.ok)throw new Error(d.error);setProfile(null);transition('menu',true);setEntered(false);sessionStorage.removeItem('tekme-entered');setModal(null);}catch(e){setError(e instanceof Error?e.message:'Löschen fehlgeschlagen.');}finally{setBusy(false);}}}><input name="password" type="password" placeholder="Dein Passwort" aria-label="Passwort zum Löschen" required maxLength={128}/><button className="secondary" disabled={busy}>DAUERHAFT LÖSCHEN</button></form></details></>:<><div className="auth-tabs"><button className={authMode==='register'?'active':''} onClick={()=>{setAuthMode('register');setError('');}}>ACCOUNT ERSTELLEN</button><button className={authMode==='login'?'active':''} onClick={()=>{setAuthMode('login');setError('');}}>ANMELDEN</button></div>{!dbReady&&<p className="setup-note">Die Kontodatenbank ist noch nicht verbunden. Als Gast kannst du bereits trainieren und Freunde herausfordern.</p>}<form className="auth-form" onSubmit={authenticate}><label htmlFor="username">Dein Spielername</label><input id="username" name="username" required minLength={3} maxLength={20} pattern="[A-Za-z0-9_]{3,20}" autoComplete="username" placeholder="DEIN_NAME"/><label htmlFor="password">Passwort <span>Mindestens 10 Zeichen</span></label><input id="password" name="password" type="password" required minLength={10} maxLength={128} autoComplete={authMode==='register'?'new-password':'current-password'} placeholder="Dein Passwort"/><button className="primary" disabled={busy||!dbReady}>{busy?'EINEN MOMENT …':authMode==='register'?'ACCOUNT ERSTELLEN':'ANMELDEN'}<ArrowRight/></button></form><p className="privacy-note">Nur Spielername und Passwort. Keine E-Mail. Daher derzeit keine Passwort-Wiederherstellung. Dein Passwort wird geschützt gespeichert.</p><button className="text-button" onClick={()=>{setEntered(true);sessionStorage.setItem('tekme-entered','true');setModal(joinCode?'online':null);}}>ALS GAST WEITERSPIELEN</button></>}{error&&<p className="error-message" role="alert">{error}</p>}</>}
  </section></div>}
  {poll&&!match&&roomOpen&&<MapVote muted={muted} poll={poll} slot={isHost?0:1} vote={id=>{
   if(isHost)setPoll(p=>p?{...p,votes:[id,p.votes[1]]}:null);
   else network.current?.send({type:'mapChoice',until:poll.until,arena:id});
  }}/>}
  {teamPopup||incomingDuel&&<DuelInvitePopup invite={incomingDuel} accept={()=>{void respondToDuel(true);}} decline={()=>{void respondToDuel(false);}} playingOnline={match?.mode==='online'} busy={duelBusy||busy}/>}
  {notice&&<div className="notice" role="status">{notice}</div>}
  {!match&&!profile&&!entered&&<GameEntry brand={<Logo/>} onGuest={()=>{setEntered(true);sessionStorage.setItem('tekme-entered','true');if(joinCode)setModal('online');}} onRegister={()=>showAccount('register')} onLogin={()=>showAccount('login')}/>}
  {match&&!portraitDismiss&&<div className="rotate-screen"><Logo/><DeviceMobile size={72}/><h2>DREH DEIN HANDY.</h2><p>Deine Arena braucht Platz.<br/>Spiele TekMe im Querformat.</p><button className="secondary" onClick={leave}>ZURÜCK INS MENÜ <ArrowRight/></button></div>}
 </main>;
}
