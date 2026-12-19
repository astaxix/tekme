import {chromium,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://127.0.0.1:3000';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
const page=await c.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(base);await page.getByRole('button',{name:'ALS GAST SPIELEN',exact:false}).click();
await page.getByRole('button',{name:'Weiter',exact:true}).click();for(const name of ['DENO','ROBIN','FLORIAN','BACKENNECKER','LAURA','KARIN','BETTINA']){
 await page.getByRole('button',{name:name+' auswählen',exact:true}).click();await expect(page.locator('.dossier-name h2')).toContainText(name);
}
await page.waitForTimeout(500);await page.screenshot({path:'test-results/bettina-mobile.png'});
await page.getByRole('button',{name:'KARIN auswählen',exact:true}).click();await page.getByRole('button',{name:/mit karin trainieren/i}).click();await page.waitForTimeout(2700);
const dpad=await page.getByRole('button',{name:'Nach rechts',exact:true}).boundingBox();
const punch=await page.getByRole('button',{name:'Schlagen',exact:true}).boundingBox();
const session=await c.newCDPSession(page);
await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:dpad.x+dpad.width/2,y:dpad.y+dpad.height/2,id:1},{x:punch.x+punch.width/2,y:punch.y+punch.height/2,id:2}]});
await page.waitForTimeout(300);await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
await page.screenshot({path:'test-results/karin-bettina-fight.png'});
await expect(page.getByRole('button',{name:'Spezialangriff',exact:true})).toContainText('KÄSIGER MICHAEL');await expect(page.getByRole('button',{name:'Spezialangriff 2',exact:true})).toContainText('DIE LOVER-ATTACKE');
await page.getByRole('button',{name:'Kampfmenü',exact:true}).click();await page.getByRole('button',{name:'KAMPF VERLASSEN',exact:true}).click();
await page.getByRole('button',{name:'DEIN ACCOUNT',exact:true}).click();const config=await page.evaluate(()=>fetch('/api/auth').then(r=>r.json()));if(config.configured)await expect(page.locator('.auth-form .primary')).toBeEnabled();else{await expect(page.locator('.setup-note')).toBeVisible();await expect(page.locator('.auth-form .primary')).toBeDisabled();}
if(errors.length)throw Error(errors.join('\n'));console.log('all 7 fighters, real two-finger touch, Karin/Bettina battle, account availability state passed');await browser.close();
