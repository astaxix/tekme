import {chromium,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://localhost:4558';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
const near=(a,b)=>Math.abs(a-b)<.5;
try{
 for(const [width,height,mobile] of [[320,568,true],[390,844,true],[667,320,true],[844,390,true],[1440,900,false]]){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  const page=await ctx.newPage();page.setDefaultTimeout(7500);page.on('pageerror',e=>errors.push(e.message));
  await Promise.all([page.waitForResponse(r=>r.url().endsWith("/api/auth"),{timeout:60000}),page.goto(base,{waitUntil:"domcontentloaded",timeout:60000})]);
  await page.getByRole('button',{name:/als gast spielen/i}).click();
  const nav=page.getByRole('navigation',{name:'Hauptnavigation'});
  const menu=nav.getByRole('button');
  await expect(menu).toHaveCount(6);
  for(const name of ['SPIELEN','FIGHTER','SO SPIELST DU','Mein Level','Freunde','Shop']){
   const tab=nav.getByRole('button',{name});await expect(tab).toBeVisible();
   const b=await tab.boundingBox();expect(b.x>=0&&b.x+b.width<=width).toBe(true);
  }
  for(const panel of [['Mein Level','Mein Level'],['Freunde','Deine Freunde'],['Shop','Shop']]){
   await nav.getByRole('button',{name:panel[0]}).click();await expect(page.getByRole('dialog',{name:panel[1]})).toBeVisible();
   await page.getByRole('button',{name:'Schließen',exact:true}).click();
  }
  if(height>width){await ctx.close();console.log(width+"×"+height+": sechs Tabs in der Startansicht erreichbar.");continue;}
  await page.getByRole('button',{name:'ROBIN auswählen'}).click();
  await page.getByRole('button',{name:'ERST MAL TRAINIEREN'}).click();
  const all=page.locator('.combat-cluster button');
  await expect(all).toHaveCount(6);
  const buttons=await all.evaluateAll(xs=>xs.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,text:el.innerText};}));
  const [a,b,c,d,e,f]=buttons;
  expect(a.text).toContain('PARFÜM');expect(b.text).toContain('HACKEN');expect(c.text).toContain('EINEN RAUCHEN');
  expect(a.x<b.x&&b.x<c.x&&near(a.x,d.x)&&near(b.x,e.x)&&near(c.x,f.x)).toBe(true);
  expect(buttons.every(p=>near(p.w,a.w)&&near(p.h,a.h)&&near(p.w,p.h)&&p.w>=44&&p.x>=0&&p.x+p.w<=width&&p.y+p.h<=height)).toBe(true);
  await expect(page.getByText('Ziehen zum Bewegen',{exact:false})).toHaveCount(0);
  if(width===844){
   const special=page.getByRole('button',{name:'Spezialangriff 3',exact:true});
   const canvas=page.locator('.game-canvas');
   await expect(canvas).toHaveAttribute('data-fight-phase','fight',{timeout:30000});
   const cdp=await ctx.newCDPSession(page);
   for(let i=0;i<32&&(await special.getAttribute('data-ready'))!=='true';i++){
    await page.keyboard.down('k');await page.waitForTimeout(185);await page.keyboard.up('k');await page.waitForTimeout(240);
   }
   await expect(special).toHaveAttribute('data-ready','true');
   await page.screenshot({path:'/tmp/tekme-three-phone.png'});
   const readPower=async()=>Number((await page.locator('.player-0 .health-bottom small').innerText()).split(' / ')[0]);
   const before=await readPower();
   const touch={x:Math.round(c.x+c.w/2),y:Math.round(c.y+c.h/2),id:1};
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touch]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await expect(special).toHaveAttribute('data-ready','false');
   expect(await readPower()).toBe(before-50);
   await page.screenshot({path:'/tmp/tekme-three-cast.png'});
  }
  await ctx.close();console.log(width+'×'+height+': alle Tabs erreichbar; sechs gleich große Kampfbuttons; III über Kick.');
 }
 const visual=await browser.newPage({viewport:{width:844,height:390}});
 visual.on('pageerror',e=>errors.push(e.message));await visual.goto(base,{waitUntil:"domcontentloaded",timeout:60000});
 await visual.addScriptTag({path:'/tmp/tekme-third-render.js'});
 for(let id=0;id<8;id++){
  const result=await visual.evaluate(id=>window.verifyThird(id),id);
  expect(result.windup).not.toEqual(result.baseline);
  expect(result.impact).not.toEqual(result.windup);
  expect(result.triggered).toBe(true);
  await visual.screenshot({path:`/tmp/tekme-vfx-${id}.png`});
 }
 console.log('Alle acht Anlauf- und Auslöseanimationen als echte Canvas-Frames geprüft.');
 expect(errors).toEqual([]);
}finally{await browser.close();}
