/** API acceptance test for a temporary local/preview database. Do not use the production database. */
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
const raw=process.env.TEST_URL;
if(!raw||process.env.TEKME_ISOLATED_DB!=='1')throw Error('Set TEST_URL and TEKME_ISOLATED_DB=1 for an isolated test database');
const base=new URL(raw).origin;
if(new URL(base).hostname==='tekme-two.vercel.app')throw Error('Production URL is not allowed');
const marker=randomBytes(4).toString('hex');
const password=randomBytes(18).toString('base64url');
const names=['alice','bob','outsider'].map(name=>name+'_'+marker);
const accounts=[];
const api=async(path,body,account,origin=base)=>{
 const headers={...(account?.cookie?{Cookie:account.cookie}:{}),...(body===undefined?{}:{Origin:origin,'Content-Type':'application/json'})};
 const response=await fetch(base+path,{headers,method:body===undefined?'GET':'POST',body:body===undefined?undefined:JSON.stringify(body)});
 return {status:response.status,data:await response.json(),cookie:response.headers.get('set-cookie')?.split(';')[0]};
};
const ok=(response,status=200)=>{assert.equal(response.status,status,JSON.stringify(response.data));return response.data;};
try{
 ok(await api('/api/social'),401);
 for(const username of names){
  const registration=await api('/api/auth',{action:'register',username,password});
  const data=ok(registration);
  assert.ok(registration.cookie);
  accounts.push({...data.user,cookie:registration.cookie});
 }
 const [alice,bob,outsider]=accounts;
 const get=async(user)=>ok(await api('/api/social',undefined,user));
 const social=async(user,body,status=200)=>ok(await api('/api/social',body,user),status);
 const rooms=async(user,body,status=200)=>ok(await api('/api/rooms',body,user),status);
 ok(await api('/api/social',{action:'friend-request',lookup:bob.username},alice,'https://different.invalid'),403);
 await rooms(alice,{inviteTo:bob.id},403);
 await social(alice,{action:'friend-request',lookup:(await get(bob)).friendCode});
 await social(alice,{action:'friend-request',lookup:bob.username});
 assert.equal((await get(bob)).friends.length,1);
 assert.equal((await get(bob)).friends[0].accepted,false);
 assert.equal((await get(bob)).friends[0].lastSeen,null);
 assert.equal((await get(bob)).friends[0].online,false);
 await social(outsider,{action:'friend-accept',id:alice.id},409);
 await social(bob,{action:'friend-accept',id:alice.id});
 assert.ok((await get(alice)).friends.some(f=>f.id===bob.id&&f.accepted&&f.online&&f.lastSeen));
 await social(bob,{action:'friend-request',lookup:outsider.username.toUpperCase()});
 await social(outsider,{action:'friend-decline',id:bob.id});
 assert.equal((await get(outsider)).friends.length,0);

 const first=await rooms(alice,{inviteTo:bob.id});
 assert.ok(first.host);
 const decline=(await get(bob)).duels[0];
 assert.equal(decline.username,alice.username);
 assert.equal((await get(outsider)).duels.length,0);
 await social(outsider,{action:'duel-decline',id:decline.id},409);
 await rooms(outsider,{inviteId:decline.id},409);
 await rooms(outsider,{code:first.code},409);
 await social(bob,{action:'duel-decline',id:decline.id});
 assert.equal((await get(alice)).sent.find(x=>x.roomCode===first.code).status,'declined');
 await rooms(bob,{inviteId:decline.id},409);
 const second=await rooms(alice,{inviteTo:bob.id});
 const pending=(await get(bob)).duels[0];
 const responses=await Promise.all([api('/api/rooms',{inviteId:pending.id},bob),api('/api/rooms',{inviteId:pending.id},bob)]);
 assert.deepEqual(responses.map(r=>r.status).sort(),[200,409]);
 const guest=responses.find(r=>r.status===200).data;
 assert.equal(guest.code,second.code);assert.equal(guest.host,false);assert.notEqual(guest.token,second.token);
 assert.equal((await get(bob)).duels.length,0);
 assert.equal((await get(alice)).sent.find(x=>x.roomCode===second.code).status,'accepted');
 const guestRoom=await rooms(undefined,{});
 const guestJoin=await rooms(undefined,{code:guestRoom.code});
 assert.equal(guestJoin.code,guestRoom.code);
 console.log('Social API: 3 accounts; exact name and friend code; request acceptance; private duel invite; decline; concurrent claim; same room and legacy guest join passed.');
}finally{
 for(const account of accounts)await api('/api/auth',{action:'delete',password},account).catch(()=>{});
}
