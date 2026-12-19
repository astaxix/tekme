export type VoiceSignal =
 | {type:'voice';kind:'ready'|'off';from:string}
 | {type:'voice';kind:'offer'|'answer';from:string;to:string;sdp:string}
 | {type:'voice';kind:'ice';from:string;to:string;candidate:RTCIceCandidateInit};

const key=(x:unknown):x is string=>typeof x==='string'&&/^[a-z0-9-]{36}$/.test(x);
export function readVoiceSignal(raw:unknown,host:boolean):VoiceSignal|null {
 if(!raw||typeof raw!=='object')return null;
 const m=raw as Record<string,unknown>,{kind,from,to}=m;
 if(m.type!=='voice'||!key(from))return null;
 if(kind==='ready'||kind==='off')return {type:'voice',kind,from};
 if(!key(to))return null;
 if(kind==='offer'||kind==='answer'){
  const {sdp}=m;
  if((kind==='offer')!==host||typeof sdp!=='string'||sdp.length>5000||!sdp.startsWith('v=0'))return null;
  const lines=sdp.split(/\r?\n/).filter(line=>line.startsWith('m='));
  if(lines.length!==1||!lines[0].startsWith('m=audio '))return null;
  return {type:'voice',kind,from,to,sdp};
 }
 if(kind!=='ice'||!m.candidate||typeof m.candidate!=='object')return null;
 const {candidate,sdpMid,sdpMLineIndex,usernameFragment}=m.candidate as Record<string,unknown>;
 if(typeof candidate!=='string'||candidate.length>900||!candidate.startsWith('candidate:')||
    (sdpMid!=null&&(typeof sdpMid!=='string'||sdpMid.length>32))||
    (sdpMLineIndex!=null&&sdpMLineIndex!==0)||(sdpMid==null&&sdpMLineIndex==null)||
    (usernameFragment!=null&&(typeof usernameFragment!=='string'||usernameFragment.length>128)))return null;
 return {type:'voice',kind,from,to,candidate:{candidate,sdpMid:sdpMid??null,sdpMLineIndex:sdpMLineIndex===0?0:null,usernameFragment:usernameFragment??null}};
}
