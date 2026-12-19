import {chromium,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://127.0.0.1:3000';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const c1=await browser.newContext({viewport:{width:1280,height:720}}),c2=await browser.newContext({viewport:{width:1280,height:720}});
const host=await c1.newPage(),guest=await c2.newPage();
const errors=[];for(const p of [host,guest]){
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.text().startsWith('RTC'))console.log('console',m.text().slice(0,200));});p.on('requestfailed',r=>console.log('failed request',r.url(),r.failure()?.errorText));}
try{
 await host.goto(base);await host.getByRole('button',{name:'ALS GAST SPIELEN',exact:false}).click();await host.getByRole('button',{name:'FREUNDE HERAUSFORDERN',exact:false}).click();await host.getByRole('button',{name:'RAUM ERSTELLEN',exact:true}).click();
 await expect(host.locator('.invite-bar strong')).toBeVisible({timeout:30000});
 const code=await host.locator('.invite-bar strong').innerText();console.log('host room opened',code);
 await guest.goto(base+'/?room='+code);await guest.getByRole('button',{name:'ALS GAST SPIELEN',exact:false}).click();await guest.getByRole('button',{name:'RAUM BEITRETEN',exact:true}).click();
 await expect(guest.locator('.lobby-player').first().locator('h3')).toHaveText('SPIELER 1',{timeout:30000});
 await host.getByRole('button',{name:'ICH BIN BEREIT',exact:true}).click();await guest.getByRole('button',{name:'ICH BIN BEREIT',exact:true}).click();
 await expect(host.getByRole('button',{name:'KAMPF STARTEN',exact:true})).toBeEnabled({timeout:15000});await host.screenshot({path:'test-results/online-lobby.png'});
 await host.getByRole('button',{name:'KAMPF STARTEN',exact:true}).click();await expect(guest.locator('canvas')).toBeVisible();await expect(guest.locator('.arena-loading')).toBeHidden({timeout:25000});await expect(host.locator('.round-call')).toBeHidden({timeout:25000});
 await host.keyboard.down('d');await guest.keyboard.down('a');await host.waitForTimeout(700);await host.keyboard.up('d');await guest.keyboard.up('a');await guest.keyboard.down('j');await guest.waitForTimeout(900);await guest.keyboard.up('j');await guest.waitForTimeout(1200);
 await expect.poll(async()=>{const a=await host.locator('.health-track>div').evaluateAll(ds=>ds.map(d=>parseFloat(d.style.width))),b=await guest.locator('.health-track>div').evaluateAll(ds=>ds.map(d=>parseFloat(d.style.width)));return Math.abs(a[0]-b[0]);},{timeout:5000}).toBeLessThan(1);
 const hpHost=await host.locator('.health-track>div').evaluateAll(ds=>ds.map(d=>parseFloat(d.style.width))),hpGuest=await guest.locator('.health-track>div').evaluateAll(ds=>ds.map(d=>parseFloat(d.style.width)));
 console.log('synced health',hpHost,hpGuest);if(hpHost[0]>=100)throw Error('Remote input failed');
 await guest.screenshot({path:'test-results/online-fight.png'});
 await guest.getByRole('button',{name:'Kampfmenü',exact:true}).click();await guest.getByRole('button',{name:'KAMPF VERLASSEN',exact:true}).click();await expect(host.getByRole('heading',{name:'VERBINDUNG GETRENNT'})).toBeVisible({timeout:15000});
 console.log('Vercel WebSocket online gameplay and disconnect passed',errors);if(errors.length)throw Error(errors.join('\n'));
}catch(e){console.log('host status',await host.locator('body').innerText());console.log('guest status',await guest.locator('body').innerText());await host.screenshot({path:'test-results/online-failure.png'});throw e;}finally{await browser.close();}
