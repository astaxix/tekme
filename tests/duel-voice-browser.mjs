import {chromium,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://localhost:4665';
const live=process.env.VOICE_LIVE==='1';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-features=WebRtcHideLocalIpsWithMdns','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});
const peers={},packets=[],errors=[];
const context=async(slot)=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,permissions:['microphone']});
 await ctx.addInitScript(()=>{
  window.qaAudio={captures:[],connections:[]};
  const get=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia=async constraints=>{const stream=await get(constraints);window.qaAudio.captures.push(stream);return stream;};
  const Native=window.RTCPeerConnection;
  window.RTCPeerConnection=class extends Native{constructor(...args){super(...args);window.qaAudio.connections.push(this);}};
 });
 const page=await ctx.newPage();page.setDefaultTimeout(18000);
 page.on('pageerror',err=>errors.push(err.message));
 if(!live){
  await page.route('**/api/rooms',r=>r.fulfill({json:{code:'ABCD2345',token:slot+'-test-token',host:slot==='host'}}));
  await page.routeWebSocket('**/api/live?room=*',ws=>{
   const other=slot==='host'?'guest':'host'; peers[slot]=ws;
   if(process.env.VOICE_DEBUG)console.log('ws connected:',slot,Object.keys(peers));
   const transmit=(target,message)=>target?.send(JSON.stringify(message));
   ws.onMessage(raw=>{
    const m=JSON.parse(raw.toString());if(process.env.VOICE_DEBUG&&m.type==='voice')console.log(slot,m.kind);if(m.type==='voice')packets.push(m.kind);
    peers[other]?.send(raw);
   });
   setTimeout(()=>{
    transmit(ws,{type:'welcome',peerConnected:false});
    if(peers[other]){
     transmit(peers[other],{type:'connected'});
     transmit(ws,{type:'connected'});
    }
   },50);
   ws.onClose((code,reason)=>{if(process.env.VOICE_DEBUG)console.log('ws closed:',slot,code,reason);delete peers[slot];peers[other]?.send(JSON.stringify({type:'peer-left'}));});
  });
 }
 return page;
};
const mic=page=>page.locator('.duel-mic');
const status=page=>page.locator('.duel-voice');
const captures=page=>page.evaluate(()=>window.qaAudio.captures.length);
const activeTracks=page=>page.evaluate(()=>window.qaAudio.captures.flatMap(s=>s.getTracks()).filter(t=>t.readyState==='live').length);
const incoming=page=>page.evaluate(async()=>{
 const p=window.qaAudio.connections.at(-1);if(!p)return 0;
 let n=0;(await p.getStats()).forEach(s=>{if(s.type==='inbound-rtp'&&s.kind==='audio')n+=s.bytesReceived;});return n;
});
const getGuest=async(page,url)=>{
 await Promise.all([page.waitForResponse(r=>r.url().endsWith('/api/auth')),page.goto(url)]);
 await page.getByRole('button',{name:/als gast spielen/i}).click();
};
try{
 const host=await context('host'),guest=await context('guest');
 await getGuest(host,base);
 await host.getByRole('button',{name:/mit freund spielen/i}).click();
 await host.getByRole('button',{name:'RAUM ERSTELLEN',exact:true}).click();
 const code=await host.locator('.invite-bar strong').innerText();
 await getGuest(guest,base+'/?room='+code);
 await guest.getByRole('button',{name:'RAUM BEITRETEN',exact:true}).click();
 await expect(guest.locator('.lobby-player').first().locator('h3')).toHaveText('SPIELER 1');
 await host.getByRole('button',{name:'ICH BIN BEREIT',exact:true}).click();
 await guest.getByRole('button',{name:'ICH BIN BEREIT',exact:true}).click();
 await host.getByRole('button',{name:'KAMPF STARTEN',exact:true}).click();
 await Promise.all([expect(mic(host)).toBeVisible(),expect(mic(guest)).toBeVisible()]);
 expect(await captures(host)).toBe(0);expect(await captures(guest)).toBe(0);
 await mic(host).click();await expect(status(host)).toHaveAttribute('data-voice','waiting');
 expect(await captures(guest)).toBe(0);
 await mic(guest).click();
 if(process.env.VOICE_BUTTON_ONLY==='1'){
  await expect.poll(()=>captures(host)).toBe(1);await expect.poll(()=>captures(guest)).toBe(1);
  await expect.poll(()=>packets.length).toBeGreaterThan(0);
  await mic(host).click();await expect.poll(()=>activeTracks(host)).toBe(0);
  await expect(mic(guest)).toBeVisible();expect(errors).toEqual([]);
  console.log('Two browser contexts: MIC buttons visible, both off at start, capture only after consent, signaling forwarded, local mic released when switched off.');
 }else{
 const verifyAudio=async()=>{
  for(const p of [host,guest]){
   await expect(status(p)).toHaveAttribute('data-voice','live',{timeout:20000});
   await expect.poll(()=>incoming(p)).toBeGreaterThan(0);
  }
 };
 await verifyAudio();
 await mic(host).click();
 await expect.poll(()=>activeTracks(host)).toBe(0);
 await expect(status(guest)).toHaveAttribute('data-voice','waiting');
 await mic(host).click();await verifyAudio();
 await host.getByRole('button',{name:'Kampfmenü',exact:true}).click();
 await host.getByRole('button',{name:'KAMPF VERLASSEN',exact:true}).click();
 await expect.poll(()=>activeTracks(host)).toBe(0);await expect.poll(()=>activeTracks(guest)).toBe(0);
 if(!live)for(const kind of ['ready','offer','answer','ice','off'])expect(packets).toContain(kind);
 expect(errors).toEqual([]);
 console.log('Both browsers received actual WebRTC audio packets; opt-in, off/on, and release on leave passed.');
}
}finally{await browser.close();}
