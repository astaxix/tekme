import {chromium,expect} from '@playwright/test';
import {randomBytes} from 'node:crypto';
const base=process.env.TEST_URL;if(!base)throw Error('Set TEST_URL to the Vercel deployment');
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const c=await browser.newContext({viewport:{width:1280,height:720}}),page=await c.newPage();
const username='test_'+Date.now().toString(36),password=randomBytes(20).toString('base64url'),errors=[];let created=false,deleted=false;
page.on('pageerror',e=>errors.push(e.message));
const post=(body)=>page.evaluate(async body=>{const r=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return{status:r.status};},body);
try{
 await page.goto(base);await page.locator('.game-entry').getByRole('button',{name:'ACCOUNT ERSTELLEN',exact:true}).click();
 await expect(page.locator('.auth-form .primary')).toBeEnabled({timeout:20000});
 await page.getByLabel('Dein Spielername').fill(username);await page.locator('#password').fill(password);await page.locator('.auth-form .primary').click();
 await expect(page.getByRole('button',{name:username,exact:true})).toBeVisible({timeout:20000});created=true;console.log('registration passed');
 const cookie=(await c.cookies()).find(c=>c.name==='tekme_session');if(!cookie?.httpOnly||!cookie.secure||cookie.sameSite!=='Lax')throw Error('Session cookie flags missing');
 const saved=page.waitForResponse(r=>r.url().endsWith('/api/auth')&&r.request().method()==='POST');await page.getByRole('button',{name:'BETTINA auswählen',exact:true}).click();await saved;await page.reload();await expect(page.locator('.fighter-caption h2')).toContainText('BETTINA',{timeout:15000});console.log('persistent profile passed');
 await page.getByRole('button',{name:username,exact:true}).click();await page.getByRole('button',{name:'ABMELDEN',exact:true}).click();await expect(page.getByRole('button',{name:'DEIN ACCOUNT',exact:true})).toBeVisible();
 await page.locator('.entry-login').click();await page.getByLabel('Dein Spielername').fill(username);await page.locator('#password').fill('wrong-password-test');await page.locator('.auth-form .primary').click();await expect(page.locator('.error-message')).toContainText('stimmt nicht');
 await page.locator('#password').fill(password);await page.locator('.auth-form .primary').click();await expect(page.getByRole('button',{name:username,exact:true})).toBeVisible();console.log('logout, bad password rejection and login passed');
 await page.getByRole('button',{name:username,exact:true}).click();await page.locator('.delete-account summary').click();await page.getByLabel('Passwort zum Löschen').fill(password);await page.getByRole('button',{name:'DAUERHAFT LÖSCHEN',exact:true}).click();await expect(page.getByRole('button',{name:'DEIN ACCOUNT',exact:true})).toBeVisible();deleted=true;
 const denied=await post({action:'login',username,password});if(denied.status!==401)throw Error('Deleted account accepted');
 if(errors.length)throw Error(errors.join('\n'));console.log('account deletion passed; all account tests passed');
}catch(e){console.log('account UI',await page.locator('body').innerText());await page.screenshot({path:'test-results/accounts-failure.png'});throw new Error(String(e.message).split('Call log:')[0]);}finally{
 if(created&&!deleted){await post({action:'login',username,password}).catch(()=>{});await post({action:'delete',password}).catch(()=>{});}
 await browser.close();
}
