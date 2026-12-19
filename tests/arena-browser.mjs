import {chromium,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://localhost:4552';
const executablePath=process.env.CHROMIUM_PATH||chromium.executablePath();
const browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
try{
 const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 const page=await context.newPage();
 page.on('pageerror',e=>errors.push(e.message));
 await Promise.all([page.waitForResponse(r=>r.url().endsWith('/api/auth')),page.goto(base)]);
 await page.getByRole('button',{name:/als gast spielen/i}).click();
 await expect(page.getByRole('button',{name:'Nachtbrücke',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'ERST MAL TRAINIEREN'}).click();
 const canvas=page.locator('.game-canvas');
 await expect(canvas).toHaveAttribute('data-arena','salon');
 await expect(page.getByText('Fighter und Animationen werden geladen …')).toBeHidden({timeout:30000});
 await page.screenshot({path:'/tmp/tekme-salon-training.png'});
 await page.getByRole('button',{name:'Kampfmenü',exact:true}).click();
 await page.getByRole('button',{name:'KAMPF VERLASSEN',exact:true}).click();
 // Simulate the other browser's WebSocket start packet; production remains untouched.
 await page.route('**/api/rooms',r=>r.fulfill({json:{code:'ABCDEFGH',token:'a'.repeat(64),host:false}}));
 await page.routeWebSocket('**/api/live?room=*',ws=>{
  ws.send(JSON.stringify({type:'welcome',peerConnected:true}));
  setTimeout(()=>ws.send(JSON.stringify({type:'start',characters:[0,1],names:['Host','Gast'],arena:'bridge'})),200);
 });
 await page.getByRole('button',{name:/freunde herausfordern/i}).click();
 await page.getByRole('textbox',{name:'Raumcode'}).fill('ABCDEFGH');
 await page.getByRole('button',{name:/raum beitreten/i}).click();
 await expect(page.locator('.game-canvas')).toHaveAttribute('data-arena','salon');
 if(errors.length)throw Error(errors.join('\n'));
 console.log('Arena browser: only Wohnzimmer in training and for guests even when old clients send the former arena ID.');
}finally{await browser.close();}
