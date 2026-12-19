import {chromium,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://localhost:4556';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
try{
 const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 await context.addInitScript(()=>{sessionStorage.setItem('tekme-entered','true');});
 const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
 await Promise.all([page.waitForResponse(r=>r.url().endsWith('/api/auth')),page.goto(base)]);
 await expect(page.locator('.launch-screen')).toBeHidden();
 await page.evaluate(()=>{Math.random=()=>.62;});
 await page.getByRole('button',{name:'ERST MAL TRAINIEREN'}).click();
 const canvas=page.locator('.game-canvas');
 await expect(canvas).toHaveAttribute('data-fight-phase','fight',{timeout:30000});
 const hp=page.getByRole('meter',{name:'TRAININGS-KI Lebenspunkte'});
 await expect(hp).toHaveAttribute('aria-valuenow','100');
 const strike=page.getByRole('button',{name:'Schlagen',exact:true});
 const b=await strike.boundingBox();
 if(!b)throw Error('Schlag-Taste fehlt.');
 const cdp=await context.newCDPSession(page), point={x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2),id:1};
 await expect.poll(async()=>{const x=await canvas.getAttribute('data-fighter-x'),q=await canvas.getAttribute('data-rival-x');return Math.abs(Number(x)-Number(q));},{timeout:5000}).toBeLessThan(159);
 // No movement input: short, real touch actions should hurt the AI once it approaches.
 for(let i=0;i<20;i++){
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.waitForTimeout([150,211,278][i%3]);
  if(Number(await hp.getAttribute('aria-valuenow'))<=93)break;
 }
 const current=Number(await hp.getAttribute('aria-valuenow'));
 if(current>93)throw Error('Kurze Touch-Schläge verursachten keinen sauberen Treffer. Gegner-LP: '+current);
 if(errors.length)throw Error(errors.join('\n'));
 console.log('Kurze Touch-Schläge im echten Trainingskampf: LP der KI 100 → '+current+'.');
}finally{await browser.close();}
