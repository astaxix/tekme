import {chromium,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://127.0.0.1:3000';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
const page=await c.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(base);await expect(page.getByRole('button',{name:'ALS GAST SPIELEN',exact:false})).toBeVisible();await page.screenshot({path:'test-results/v2-entry.png'});
await page.getByRole('button',{name:'ALS GAST SPIELEN',exact:false}).click();
await page.addStyleTag({content:':root{--safe-left:47px;--safe-right:0px;--safe-bottom:21px}'});
await page.waitForTimeout(500);await page.screenshot({path:'test-results/v2-home.png'});
await page.getByRole('button',{name:'Weiter',exact:true}).click();await page.getByRole('button',{name:'ROBIN auswählen',exact:true}).click();await page.getByRole('button',{name:/mit robin trainieren/i}).click();await page.waitForTimeout(5000);
const stick=await page.getByRole('button',{name:'Nach rechts',exact:true}).boundingBox(),punch=await page.getByRole('button',{name:'Schlagen',exact:true}).boundingBox();
if(stick.width<43||punch.width<44)throw Error('Touch target below minimum size');
const session=await c.newCDPSession(page);await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:stick.x+stick.width/2,y:stick.y+stick.height/2,id:1},{x:punch.x+punch.width/2,y:punch.y+punch.height/2,id:2}]});
await page.waitForTimeout(250);await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await expect(page.locator('.thumbstick')).not.toHaveClass(/engaged/);await expect(page.getByRole('button',{name:'Schlagen',exact:true})).toHaveAttribute('data-pressed','false');
await page.screenshot({path:'test-results/v2-fight.png'});
await page.getByRole('button',{name:'Kampfmenü',exact:true}).click();await expect(page.getByLabel('Tastengröße')).toBeVisible();await page.screenshot({path:'test-results/v2-pause.png'});await page.getByRole('button',{name:'KAMPF VERLASSEN',exact:true}).click();
// Mock only transport to isolate mobile lobby layout; real networking is tested separately on Vercel.
await page.route('**/api/rooms',r=>r.fulfill({json:{code:'ABCDEFGH',token:'a'.repeat(64),host:true}}));
await page.routeWebSocket('**/api/live?room=*',ws=>{ws.send(JSON.stringify({type:'welcome',peerConnected:true}));setTimeout(()=>ws.send(JSON.stringify({type:'hello',player:{name:'FREUND',character:0,ready:true}})),100);});
await page.getByRole('button',{name:'Mit Freund spielen',exact:false}).click();await page.getByRole('button',{name:'RAUM ERSTELLEN',exact:true}).click();await expect(page.getByRole('button',{name:'ICH BIN BEREIT',exact:true})).toBeVisible();
for(const size of [{width:844,height:390},{width:667,height:375},{width:640,height:320},{width:390,height:844}]){
 await page.setViewportSize(size);await page.waitForTimeout(150);const ready=await page.getByRole('button',{name:'ICH BIN BEREIT',exact:true}).boundingBox(),start=await page.getByRole('button',{name:'KAMPF STARTEN',exact:true}).boundingBox();
 if(!ready||!start||ready.y+ready.height>size.height-15||start.y+start.height>size.height-15)throw Error('Lobby actions clipped at '+JSON.stringify(size));
 if(ready.height<44||start.height<44)throw Error('Lobby action target too small');
 await page.screenshot({path:`test-results/v2-lobby-${size.width}.png`});
}
if(errors.length)throw Error(errors.join('\n'));console.log('mobile entry, safe areas, multitouch, control tuning and sticky ready/start passed across four phone sizes');await browser.close();
