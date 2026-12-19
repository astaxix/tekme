import {chromium,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';

const base=process.env.TEST_URL||'http://127.0.0.1:3000';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
await mkdir('test-results',{recursive:true});
try {
 const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 const page=await context.newPage();
 page.on('pageerror',error=>errors.push(error.message));
 await Promise.all([page.waitForResponse(r=>r.url().endsWith('/api/auth')),page.goto(base)]);
 const guest=page.getByRole('button',{name:/als gast spielen/i});
 for(const size of [{width:320,height:568},{width:390,height:844},{width:667,height:375},{width:844,height:390}]){
  await page.setViewportSize(size);
  await page.evaluate(()=>document.documentElement.style.setProperty('--safe-left',matchMedia('(orientation: landscape)').matches?'47px':'0px'));
  const all=[guest,page.getByRole('button',{name:'Anmelden',exact:true}),page.getByRole('button',{name:'Account erstellen',exact:true})];
  await expect(page.getByRole('heading',{name:'Ab in die Arena.'})).toBeVisible();
  for(const action of all){
   await expect(action).toBeVisible();const box=await action.boundingBox();
   if(box.width<44||box.height<44||box.x<0||box.x+box.width>size.width||box.y+box.height>size.height)throw Error('Home action outside viewport or below 44px: '+JSON.stringify({size,box}));
  }
  await page.screenshot({path:`test-results/entry-${size.width}.png`});
 }
 await guest.click();
 await page.screenshot({path:'test-results/mobile-home.png'});
 await page.getByRole('button',{name:'ERST MAL TRAINIEREN'}).click();
 await expect(page.getByText('Fighter und Animationen werden geladen …')).toBeHidden({timeout:30000});
 const left=page.getByRole('button',{name:'Nach links',exact:true}),right=page.getByRole('button',{name:'Nach rechts',exact:true}),punch=page.getByRole('button',{name:'Schlagen',exact:true});
 const pad=page.locator('.direction-pad');
 const canvas=page.locator('.game-canvas');
 await expect(canvas).toHaveAttribute('data-fight-phase','fight',{timeout:10000});
 const position=async()=>Number(await canvas.getAttribute('data-fighter-x'));
 const idle=await position();
 await page.waitForTimeout(210);
 expect(await position()).toBe(idle);
 const center=async(locator,id)=>{const box=await locator.boundingBox();if(!box||box.width<44||box.height<44)throw Error('44px input target missing');return {x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2),id};};
 const l=await center(left,1),r=await center(right,2),a=await center(punch,3),session=await context.newCDPSession(page);
 const touch=(type,touchPoints=[])=>session.send('Input.dispatchTouchEvent',{type,touchPoints});
 const block=page.getByRole('button',{name:'Blocken',exact:true}),kick=page.getByRole('button',{name:'Treten',exact:true});
 const group=await Promise.all([block,punch,kick].map(button=>button.boundingBox()));
 expect(group.every(box=>box&&Math.abs(box.width-group[0].width)<1&&Math.abs(box.height-group[0].height)<1&&Math.abs(box.y-group[0].y)<1)).toBe(true);
 expect(l.y).toBe(r.y);
 const panelBoxes=await Promise.all([pad,page.locator('.combat-cluster')].map(locator=>locator.boundingBox()));
 expect(Math.abs(panelBoxes[0].width-panelBoxes[1].width)).toBeLessThan(1);
 expect(Math.abs(panelBoxes[0].y-panelBoxes[1].y)).toBeLessThan(1);
 const tiles=await page.locator('.direction-pad button,.combat-cluster button').evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return [r.width,r.height];}));
 expect(tiles.length).toBe(9);
 expect(new Set(tiles.map(v=>v.map(Math.round).join('x'))).size).toBe(1);
 await touch('touchStart',[r]);
 await expect(pad).toHaveAttribute('data-direction','right');
 await expect.poll(position).toBeGreaterThan(idle+6);
 await touch('touchEnd');
 await expect(pad).toHaveAttribute('data-direction','');
 await page.waitForTimeout(100);
 const stopped=await position();
 await page.waitForTimeout(120);
 expect(await position()).toBe(stopped);
 await touch('touchStart',[l]);
 await expect(pad).toHaveAttribute('data-direction','left');
 await expect.poll(position).toBeLessThan(stopped-6);
 await pad.dispatchEvent('pointercancel',{pointerId:91,pointerType:'touch'});
 await expect(pad).toHaveAttribute('data-direction','left');
 await touch('touchStart',[l,a]);
 await expect(pad).toHaveAttribute('data-direction','left');
 await expect(punch).toHaveAttribute('data-pressed','true');
 await touch('touchEnd');
 await expect(pad).toHaveAttribute('data-direction','');
 await expect(punch).toHaveAttribute('data-pressed','false');
 await touch('touchStart',[r]);
 await expect(pad).toHaveAttribute('data-direction','right');
 // A second finger pressing left overrides right. Releasing both must not
 // revive the old horizontal press.
 await touch('touchStart',[r,l]);
 await expect(pad).toHaveAttribute('data-direction','left');
 await touch('touchCancel');
 await expect(pad).toHaveAttribute('data-direction','');
 const neutral={id:4,x:Math.round((l.x+r.x)/2),y:l.y};
 await touch('touchStart',[neutral]);
 await expect(pad).toHaveAttribute('data-direction','');
 await touch('touchMove',[{...neutral,x:r.x}]);
 await expect(pad).toHaveAttribute('data-direction','');
 await touch('touchEnd');
 // Force an untrusted pointer, for which setPointerCapture can throw.
 await left.dispatchEvent('pointerdown',{button:0,pointerId:100,pointerType:'touch',clientX:l.x,clientY:l.y});
 await expect(pad).toHaveAttribute('data-direction','left');
 await page.locator('body').dispatchEvent('pointerup',{button:0,pointerId:100,pointerType:'touch'});
 await expect(pad).toHaveAttribute('data-direction','');
 await page.screenshot({path:'test-results/training-touch.png'});
 await page.getByRole('button',{name:'Kampfmenü',exact:true}).click();
 await page.getByRole('button',{name:'KAMPF VERLASSEN',exact:true}).click();
 // Stub only room transport here: this test is for controls and viewport geometry.
 await page.route('**/api/rooms',r=>r.fulfill({json:{code:'ABCDEFGH',token:'a'.repeat(64),host:true}}));
 await page.routeWebSocket('**/api/live?room=*',ws=>{
  ws.send(JSON.stringify({type:'welcome',peerConnected:true}));
  setTimeout(()=>ws.send(JSON.stringify({type:'hello',player:{name:'FREUND',character:0,ready:true}})),100);
 });
 await page.getByRole('button',{name:/freunde herausfordern/i}).click();
 await page.getByRole('button',{name:'RAUM ERSTELLEN',exact:true}).click();
 for(const size of [{width:844,height:390},{width:667,height:375},{width:640,height:320},{width:390,height:844}]){
  await page.setViewportSize(size);
  const ready=page.getByRole('button',{name:'ICH BIN BEREIT',exact:true});
  const start=page.getByRole('button',{name:'KAMPF STARTEN',exact:true});
  await expect(ready).toBeVisible();
  for(const action of [ready,start]){
   const box=await action.boundingBox();
   if(!box||box.height<44||box.y+box.height>size.height-15)throw Error('Lobby control clipped: '+JSON.stringify({size,box}));
  }
 }
 if(errors.length)throw Error(errors.join('\n'));
 console.log('Passed: four mobile entry sizes; safe-area arrows; left/right; left+punch multitouch; cancellation; actual fighter position with both directions and release; neutral pad gap; symmetric buttons; Ready/Start on four phone sizes (Chromium).');
}finally{await browser.close();}
