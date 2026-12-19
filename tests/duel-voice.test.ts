import test from 'node:test';
import assert from 'node:assert/strict';
import {readVoiceSignal} from '../src/lib/duel-voice-signal';
const from='12345678-1234-1234-1234-123456789123', to='87654321-4321-4321-4321-321987654321';
const offer={type:'voice',kind:'offer',from,to,sdp:'v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\n'};
test('voice signaling gives only the host offer authority and accepts only audio',()=>{
 assert.deepEqual(readVoiceSignal(offer,true),offer);
 assert.equal(readVoiceSignal(offer,false),null);
 assert.equal(readVoiceSignal({...offer,sdp:offer.sdp+'m=video 9 x\r\n'},true),null);
 assert.equal(readVoiceSignal({...offer,sdp:offer.sdp+'x'.repeat(5000)},true),null);
 assert.equal(readVoiceSignal({...offer,to:'not a session ID'},true),null);
 const answer={...offer,kind:'answer'};assert.deepEqual(readVoiceSignal(answer,false),answer);
 assert.equal(readVoiceSignal(answer,true),null);
});
test('voice signaling accepts bounded ICE and strips unknown payload fields',()=>{
 const candidate={candidate:'candidate:a 1 UDP 1 x.local 20000 typ host',sdpMid:'0',sdpMLineIndex:0,usernameFragment:null};
 const ice={type:'voice',kind:'ice',from,to,candidate};
 assert.deepEqual(readVoiceSignal({...ice,rawAudio:'not relayed'},true),ice);
 assert.equal(readVoiceSignal({...ice,candidate:{...candidate,sdpMLineIndex:1}},false),null);
 assert.deepEqual(readVoiceSignal({type:'voice',kind:'ready',from,unexpected:true},false),{type:'voice',kind:'ready',from});
 assert.equal(readVoiceSignal({type:'voice',kind:'not-ready',from},true),null);
});
