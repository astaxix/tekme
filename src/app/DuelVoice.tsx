'use client';
import {useEffect,useRef,useState,type RefObject} from 'react';
import {Microphone,MicrophoneSlash,SpeakerHigh} from '@phosphor-icons/react';
import {readVoiceSignal,type VoiceSignal} from '@/lib/duel-voice-signal';
import type {Message} from '@/lib/network';
import './duel-voice.css';

type State='off'|'permission'|'waiting'|'connecting'|'live'|'play'|'error';
const labels:Record<State,string>={off:'Sprachchat ist aus. Beide müssen ihn einschalten.',permission:'Warte auf Mikrofonfreigabe …',waiting:'Warte auf deinen Freund …',connecting:'Sprachchat verbindet …',live:'Sprachchat verbunden',play:'Tippen, um deinen Freund zu hören',error:'Sprachchat nicht verbunden'};

export default function DuelVoice({host,send,receiver}:{host:boolean;send:(message:Message)=>void;receiver:RefObject<((message:Message)=>void)|null>}){
 const [state,setState]=useState<State>('off'),[error,setError]=useState('');
 const audio=useRef<HTMLAudioElement>(null),toggle=useRef<()=>void>(()=>{}),activateAudio=useRef<()=>void>(()=>{});
 useEffect(()=>{
  let disposed=false,request=0,local='',remote='',media:MediaStream|null=null,pc:RTCPeerConnection|null=null,ice:RTCIceCandidateInit[]=[];
  let queue=Promise.resolve(),timer:ReturnType<typeof setTimeout>|undefined,announce:ReturnType<typeof setInterval>|undefined,alreadyReadyFor='';
  const player=audio.current;
  const post=(signal:VoiceSignal)=>send(signal);
  const closePeer=()=>{
   clearTimeout(timer);
   const p=pc;pc=null;ice=[];
   if(p){p.onconnectionstatechange=null;p.onicecandidate=null;p.ontrack=null;p.close();}
   if(player){player.pause();player.srcObject=null;}
  };
  const stop=(notify:boolean)=>{
   request++;
   if(notify&&local)post({type:'voice',kind:'off',from:local});
   local='';remote='';alreadyReadyFor='';
   clearInterval(announce);closePeer();
   media?.getTracks().forEach(track=>track.stop());media=null;
  };
  const fail=(message:string)=>{if(disposed)return;stop(true);setError(message);setState('error');};
  const ready=()=>{if(local)post({type:'voice',kind:'ready',from:local});};
  const play=()=>{
   const p=pc;if(!player||!p||!player.srcObject)return;
   void player.play().then(()=>{if(pc===p&&p.connectionState==='connected')setState('live');}).catch(()=>{if(pc===p&&p.connectionState==='connected')setState('play');});
  };
  const current=(peer:RTCPeerConnection)=>pc===peer;
  const makePeer=()=>{
   const p=new RTCPeerConnection({iceServers:[{urls:'stun:stun.cloudflare.com:3478'}]});
   const from=local,to=remote;
   pc=p;setState('connecting');
   timer=setTimeout(()=>{if(pc===p)fail('Keine direkte Audioverbindung. Versucht es erneut oder wechselt das Netz.');},22000);
   for(const track of media!.getAudioTracks())p.addTrack(track,media!);
   p.onicecandidate=event=>{if(pc===p&&event.candidate)post({type:'voice',kind:'ice',from,to,candidate:event.candidate.toJSON()});};
   p.ontrack=event=>{if(pc===p&&player&&event.track.kind==='audio'){player.srcObject=event.streams[0]??new MediaStream([event.track]);play();}};
   p.onconnectionstatechange=()=>{
    if(pc!==p)return;
    if(p.connectionState==='connected'){clearTimeout(timer);setState('live');play();}
    if(p.connectionState==='failed'||p.connectionState==='closed')fail('Audioverbindung verloren. Tippe auf das Mikrofon, um es erneut zu versuchen.');
    if(p.connectionState==='disconnected'){setState('connecting');clearTimeout(timer);timer=setTimeout(()=>{if(pc===p&&p.connectionState!=='connected')fail('Audioverbindung unterbrochen.');},8000);}
   };
   return p;
  };
  const handle=async(m:VoiceSignal)=>{
   if(disposed||!local||!media)return;
   if(m.kind==='off'){
    if(remote===m.from){remote='';alreadyReadyFor='';closePeer();setState('waiting');}
    return;
   }
   if(m.kind==='ready'){
    if(remote!==m.from){closePeer();remote=m.from;}
    if(alreadyReadyFor!==m.from){alreadyReadyFor=m.from;ready();}
    if(host&&!pc){
     const p=makePeer(),offer=await p.createOffer();
     if(!current(p))return;
     await p.setLocalDescription(offer);
     if(current(p)&&offer.sdp)post({type:'voice',kind:'offer',from:local,to:remote,sdp:offer.sdp});
    }
    return;
   }
   if(!('to' in m)||m.to!==local||m.from!==remote)return;
   if(m.kind==='ice'){
    if(pc?.remoteDescription)await pc.addIceCandidate(m.candidate).catch(()=>{});
    else if(ice.length<32)ice.push(m.candidate);
    return;
   }
   if(!('sdp' in m))return;
   const p=m.kind==='offer'?(pc??makePeer()):pc;
   if(!p||p.remoteDescription)return;
   await p.setRemoteDescription({type:m.kind,sdp:m.sdp});
   if(pc!==p)return;
   for(const candidate of ice.splice(0))await p.addIceCandidate(candidate).catch(()=>{});
   if(m.kind==='offer'&&pc===p){
    const answer=await p.createAnswer();
    if(pc!==p)return;
    await p.setLocalDescription(answer);
    if(pc===p&&answer.sdp)post({type:'voice',kind:'answer',from:local,to:remote,sdp:answer.sdp});
   }
  };
  receiver.current=raw=>{
   const m=readVoiceSignal(raw,!host);if(!m||!local)return;
   const session=local;
   queue=queue.then(()=>local===session?handle(m):undefined).catch(()=>{if(local===session)fail('Sprachchat konnte nicht verbunden werden.');});
  };
  activateAudio.current=play;
  toggle.current=()=>{
   if(local||media){stop(true);setState('off');return;}
   if(!navigator.mediaDevices?.getUserMedia||typeof RTCPeerConnection==='undefined'){fail('Dieser Browser bietet hier keinen Mikrofonzugriff.');return;}
   const ticket=++request;
   setError('');setState('permission');
   void navigator.mediaDevices.getUserMedia({video:false,audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(stream=>{
    if(disposed||request!==ticket||document.hidden){stream.getTracks().forEach(track=>track.stop());return;}
    media=stream;local=crypto.randomUUID();setState('waiting');
    for(const track of stream.getAudioTracks())track.onended=()=>{if(media===stream)fail('Das Mikrofon wurde getrennt.');};
    ready();announce=setInterval(()=>{if(!pc)ready();},2200);
   }).catch((e:unknown)=>{if(request===ticket&&!disposed)fail(e instanceof DOMException&&e.name==='NotAllowedError'?'Mikrofon nicht erlaubt. Gib es in den Browser-Einstellungen frei.':'Das Mikrofon konnte nicht geöffnet werden.');});
  };
  const hide=()=>{stop(true);if(!disposed){setError('');setState('off');}};
  const visibility=()=>{if(document.hidden)hide();};
  window.addEventListener('pagehide',hide);document.addEventListener('visibilitychange',visibility);
  return ()=>{
   disposed=true;
   window.removeEventListener('pagehide',hide);document.removeEventListener('visibilitychange',visibility);
   receiver.current=null;stop(true);
  };
 },[host,receiver,send]);
 const active=['waiting','connecting','live','play'].includes(state);
 const detail=error||labels[state];
 return <div className="duel-voice" data-voice={state}>
  <button type="button" className="icon-button duel-mic" onClick={()=>toggle.current()} disabled={state==='permission'} aria-pressed={active} aria-label={active?'Sprachchat ausschalten':'Sprachchat einschalten'} title={detail}>{active?<Microphone weight="fill"/>:<MicrophoneSlash/>}<span aria-hidden="true">MIC</span></button>
  <audio ref={audio} autoPlay playsInline/>
  <span className="voice-status" role="status">{detail}</span>
  {state==='play'&&<button type="button" className="voice-play" onClick={()=>activateAudio.current()}><SpeakerHigh/> Ton abspielen</button>}
 </div>;
}

export function SoloVoiceHint(){
 const [open,setOpen]=useState(false);
 const hint='Sprachchat ist nur im privaten Freundesduell verfügbar.';
 return <div className="duel-voice solo-voice" data-voice="solo">
  <button type="button" className="icon-button duel-mic" aria-label="Mikrofon im Solo-Modus" aria-expanded={open} aria-controls="solo-voice-hint" onClick={()=>setOpen(!open)} title={hint}><MicrophoneSlash aria-hidden="true"/><span aria-hidden="true">MIC</span></button>
  <span className="voice-status" id="solo-voice-hint" role="status" hidden={!open}>{open?hint:''}</span>
 </div>;
}
