import {chromium,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://127.0.0.1:4691';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const peers={},packets=[],errors=[];let releaseAssets;
const gate=new Promise(resolve=>{releaseAssets=resolve;});
async function page(slot,fighter){
 const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 await ctx.addInitScript(id=>{
  localStorage.setItem('tekme-fighter',String(id));window.visual={heights:[],crown:0};
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(asset,...args){
   if(this.canvas.classList.contains('game-canvas')&&asset instanceof HTMLImageElement){
    if(asset.src.includes('backennecker-fast')||asset.src.includes('poses-fast')){
     if(args.length===8){const m=this.getTransform();if(asset.src.includes('backennecker-fast')||(args[0]>700&&args[0]<925&&args[1]<40))window.visual.heights.push({height:args[7]*Math.hypot(m.c,m.d),pose:asset.src.includes('poses-fast')});}
    }
    if(asset.src.endsWith('royal-crown.svg'))window.visual.crown++;
   }
   return draw.call(this,asset,...args);
  };
 },fighter);
 const pg=await ctx.newPage();pg.on('pageerror',e=>errors.push(e.message));
 if(slot==='guest')await pg.route('**/animation/laura-fast.webp',async route=>{await gate;await route.continue();});
 // Optional heavyweight effect receives a delayed response on both peers.
 await pg.route('**/animation/specials-fast.webp',async route=>{await new Promise(r=>setTimeout(r,4200));await route.continue();});
 await pg.route('**/api/rooms',r=>r.fulfill({json:{code:'ABCD2345',token:slot+'-token',host:slot==='host'}}));
 await pg.routeWebSocket('**/api/live?room=*',ws=>{
  const other=slot==='host'?'guest':'host';peers[slot]=ws;
  ws.onMessage(raw=>{const m=JSON.parse(raw.toString());if(m.type==='state'||m.type==='input'||m.type==='start')packets.push({...m,slot,at:Date.now()});peers[other]?.send(raw);});
  setTimeout(()=>{ws.send(JSON.stringify({type:'welcome',peerConnected:false}));if(peers[other])for(const peer of [ws,peers[other]])peer.send(JSON.stringify({type:'connected'}));},40);
 });
 return pg;
}
try{
 const host=await page('host',3),guest=await page('guest',4);
 await host.goto(base);await host.getByRole('button',{name:/als gast spielen/i}).click();
 await host.getByRole('button',{name:/mit freund spielen/i}).click();
 await host.getByRole('button',{name:'RAUM ERSTELLEN',exact:true}).click();
 await expect(host.locator('.invite-bar strong')).toHaveText('ABCD2345');
 await guest.goto(base+'/?room=ABCD2345');await guest.getByRole('button',{name:/als gast spielen/i}).click();
 await guest.getByRole('button',{name:'RAUM BEITRETEN',exact:true}).click();
 await expect(guest.locator('.lobby-player').first().locator('h3')).toHaveText('SPIELER 1');
 await host.getByRole('button',{name:'ICH BIN BEREIT',exact:true}).click();
 await guest.getByRole('button',{name:'ICH BIN BEREIT',exact:true}).click();
 await host.getByRole('button',{name:'KAMPF STARTEN',exact:true}).click();
 await expect(guest.locator('.arena-loading')).toBeVisible();
 await host.waitForTimeout(1450);
 expect(packets.some(p=>p.type==='state'&&p.world.phase==='fight')).toBe(false);
 releaseAssets();await expect(guest.locator('.arena-loading')).toBeHidden();
 await expect.poll(()=>packets.some(p=>p.type==='state'&&p.world.phase==='fight')).toBe(true);
 const first=packets.find(p=>p.type==='state'&&p.world.phase==='fight');
 const key=packets.find(p=>p.type==='start').startKey;
 const ready=packets.find(p=>p.type==='input'&&p.readyFor===key);
 expect(ready).toBeTruthy();expect(first.at-ready.at).toBeGreaterThan(900);expect(first.at-ready.at).toBeLessThan(2600);
 await host.keyboard.down('s');await host.waitForTimeout(450);await host.keyboard.up('s');
 const poses=await host.evaluate(()=>window.visual.heights);
 expect(poses.filter(p=>p.pose).length).toBeGreaterThan(3);
 expect(Math.max(...poses.filter(p=>p.pose).map(p=>p.height))).toBeLessThan(Math.max(...poses.filter(p=>!p.pose).map(p=>p.height))*.9);
 await guest.keyboard.down('a');await guest.waitForTimeout(1420);await guest.keyboard.up('a');
 const hpHost=host.getByRole('meter',{name:'SPIELER 1 Lebenspunkte'}),hpGuest=guest.getByRole('meter',{name:'SPIELER 1 Lebenspunkte'});
 await guest.getByRole('button',{name:'Schlagen',exact:true}).tap();
 await expect(hpHost).toHaveAttribute('aria-valuenow','94');
 await expect(hpGuest).toHaveAttribute('aria-valuenow','94');
 // Backenecker earns PP with normal strikes. The crown must load and appear
 // during the special, not just exist in public assets.
 await host.keyboard.down('j');await host.keyboard.down('d');
 await expect.poll(()=>Math.max(...packets.filter(p=>p.type==='state').map(p=>p.world.players[0].energy)),{timeout:10000}).toBeGreaterThanOrEqual(50);
 await host.keyboard.up('j');await host.keyboard.up('d');await host.waitForTimeout(450);
 await host.keyboard.down('p');await expect.poll(()=>host.evaluate(()=>window.visual.crown)).toBeGreaterThan(2);await host.keyboard.up('p');
 expect(errors).toEqual([]);
 console.log('Both peers waited for the delayed guest; countdown '+(first.at-ready.at)+' ms. Mobile tap: host health 100 → 94 on both peers. Crouch lower and crown rendered.');
}finally{releaseAssets();await browser.close();}
