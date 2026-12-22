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
 await page.getByText('Erst mal trainieren').tap();
 await page.locator('.training-start').tap();
 await expect(page.getByText('Fighter und Animationen werden geladen …')).toBeHidden({timeout:30000});
 const pad=page.getByRole('group',{name:'Joystick für Bewegung'});
 const canvas=page.locator('.game-canvas');
 const punch=page.getByRole('button',{name:'Schlagen',exact:true});
 const block=page.getByRole('button',{name:'Blocken',exact:true});
 const kick=page.getByRole('button',{name:'Treten',exact:true});
 await expect(canvas).toHaveAttribute('data-fight-phase','fight',{timeout:10000});
 const position=async()=>Number(await canvas.getAttribute('data-fighter-x'));
 const idle=await position();
 await page.waitForTimeout(140);
 expect(await position()).toBe(idle);
 const box=await pad.boundingBox();
 const center=async(locator,id)=>{const box=await locator.boundingBox();if(!box||box.width<44||box.height<44)throw Error('44px input target missing');return {x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2),id};};
 const p=await center(pad,1),a=await center(punch,2),k=await center(kick,3),session=await context.newCDPSession(page);
 const touch=(type,touchPoints=[])=>session.send('Input.dispatchTouchEvent',{type,touchPoints});
 const at=(dx,dy=0)=>({...p,x:p.x+dx,y:p.y+dy});
 const group=await Promise.all([block,punch,kick].map(button=>button.boundingBox()));
 expect(group.every(box=>box&&Math.abs(box.width-group[0].width)<1&&Math.abs(box.height-group[0].height)<1&&Math.abs(box.y-group[0].y)<1)).toBe(true);
 const tiles=await page.locator('.combat-cluster button').evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return [r.width,r.height];}));
 expect(tiles.length).toBe(6);
 expect(new Set(tiles.map(v=>v.map(Math.round).join('x'))).size).toBe(1);
 expect(box.x).toBeGreaterThanOrEqual(60);
 // A press on the upper-right edge immediately uses the fixed center.
 const dial=pad.locator('.joystick-dial'),origin=await dial.boundingBox();
 const offCenter=at(Math.round(box.width*.40),-Math.round(box.height*.35));
 await touch('touchStart',[offCenter]);
 await expect(pad).toHaveAttribute('data-active','true');
 await expect(pad).toHaveAttribute('data-direction','right up');
 expect(await dial.boundingBox()).toEqual(origin);
 await touch('touchEnd');
 await expect(pad).toHaveAttribute('data-active','false');
 await expect(pad).toHaveAttribute('data-direction','');
 await touch('touchStart',[p]);
 await touch('touchMove',[at(38)]);
 await expect(pad).toHaveAttribute('data-direction','right');
 await expect.poll(position).toBeGreaterThan(idle+6);
 const movedRight=await position();
 // Reversing never requires lifting. Vertical intent can coexist with horizontal.
 await touch('touchMove',[at(-38)]);
 await expect(pad).toHaveAttribute('data-direction','left');
 await expect.poll(position).toBeLessThan(movedRight-6);
 await pad.dispatchEvent('pointercancel',{pointerId:91,pointerType:'touch'});
 await expect(pad).toHaveAttribute('data-direction','left');
 await touch('touchStart',[at(-38),a]);
 await expect(pad).toHaveAttribute('data-direction','left');
 await expect(punch).toHaveAttribute('data-pressed','true');
 await touch('touchEnd');
 await expect(pad).toHaveAttribute('data-direction','');
 await expect(punch).toHaveAttribute('data-pressed','false');
 await page.waitForTimeout(120);
 const stopped=await position();
 await page.waitForTimeout(130);
 expect(await position()).toBe(stopped);
 // Moving inside the hold dead zone must release before the finger lifts.
 await touch('touchStart',[p]);
 await touch('touchMove',[at(21)]);
 await expect(pad).toHaveAttribute('data-direction','right');
 await touch('touchMove',[at(7)]);
 await expect(pad).toHaveAttribute('data-direction','right'); // Hysteresis holds below enter threshold.
 await touch('touchMove',[at(2)]);
 await expect(pad).toHaveAttribute('data-direction','');
 await touch('touchCancel');
 await expect(pad).toHaveAttribute('data-active','false');
 for(const [dy,direction] of [[-32,'up'],[32,'down']]){
  await touch('touchStart',[p]);
  await touch('touchMove',[at(-28,dy)]);
  await expect(pad).toHaveAttribute('data-direction',`left ${direction}`);
  await touch('touchStart',[at(-28,dy),k]);
  await expect(pad).toHaveAttribute('data-direction',`left ${direction}`);
  await expect(kick).toHaveAttribute('data-pressed','true');
  await touch('touchEnd');
  await expect(pad).toHaveAttribute('data-active','false');
  await expect(kick).toHaveAttribute('data-pressed','false');
 }
 // A second finger inside the stick must not take ownership, even if it drags.
 const other={id:5,x:p.x+7,y:p.y+10};
 await touch('touchStart',[p,other]);
 await touch('touchMove',[p,{...other,x:other.x+34}]);
 await expect(pad).toHaveAttribute('data-direction','');
 await touch('touchMove',[at(30),other]);
 await expect(pad).toHaveAttribute('data-direction','right');
 await touch('touchCancel');
 await expect(pad).toHaveAttribute('data-direction','');
 for(const event of ['pointerup','lostpointercapture','pagehide']){
  // Synthetic pointer leaves capture unavailable and isolates the fallback.
  await pad.dispatchEvent('pointerdown',{button:0,pointerId:100,pointerType:'touch',clientX:p.x,clientY:p.y});
  await page.locator('body').dispatchEvent('pointermove',{pointerId:100,pointerType:'touch',clientX:p.x+25,clientY:p.y});
  await expect(pad).toHaveAttribute('data-direction','right');
  if(event==='pagehide')await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
  else await (event==='lostpointercapture'?pad:page.locator('body')).dispatchEvent(event,{pointerId:100,pointerType:'touch'});
  await expect(pad).toHaveAttribute('data-active','false');
  await expect(pad).toHaveAttribute('data-direction','');
 }
 await page.screenshot({path:'test-results/training-touch.png'});
 await page.getByRole('button',{name:'Kampfmenü',exact:true}).click();
 await page.getByRole('button',{name:'KAMPF VERLASSEN',exact:true}).click();
 // Stub only room transport here: this test is for controls and viewport geometry.
 await page.route('**/api/rooms',r=>r.fulfill({json:{code:'ABCDEFGH',token:'a'.repeat(64),host:true}}));
 await page.routeWebSocket('**/api/live?room=*',ws=>{
  ws.send(JSON.stringify({type:'welcome',peerConnected:true}));
  setTimeout(()=>ws.send(JSON.stringify({type:'hello',player:{name:'FREUND',character:0,ready:true}})),100);
 });
 await page.getByRole('button',{name:/mit freund spielen/i}).click();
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
 console.log('Passed: four mobile entry sizes; fixed joystick, hysteresis, actual fighter motion/reversal/release, diagonals + attack, single stick owner, cancellation/capture/pagehide, equal attack tiles, Ready/Start on four phone sizes (Chromium).');
}finally{await browser.close();}
