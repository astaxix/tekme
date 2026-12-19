import {chromium,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://localhost:4556';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
try{
 const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
 await Promise.all([page.waitForResponse(r=>r.url().endsWith('/api/auth')),page.goto(base)]);
 await page.getByRole('button',{name:/als gast spielen/i}).click();
 await page.getByRole('button',{name:'ERST MAL TRAINIEREN'}).click();
 const canvas=page.locator('.game-canvas');
 await expect(canvas).toHaveAttribute('data-fight-phase','fight',{timeout:30000});
 const hp=page.getByRole('meter',{name:'TRAININGS-KI Lebenspunkte'});
 await expect(hp).toHaveAttribute('aria-valuenow','100');
 const strike=page.getByRole('button',{name:'Schlagen',exact:true});
 const b=await strike.boundingBox();
 if(!b)throw Error('Schlag-Taste fehlt.');
 const cdp=await context.newCDPSession(page), point={x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2),id:1};
 await page.waitForTimeout(1100);
 // No movement input: short, real touch actions should hurt the AI once it approaches.
 for(let i=0;i<8;i++){
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.waitForTimeout(180);
  if(Number(await hp.getAttribute('aria-valuenow'))<=93)break;
 }
 const current=Number(await hp.getAttribute('aria-valuenow'));
 if(current>93)throw Error('Kurze Touch-Schläge verursachten keinen sauberen Treffer. Gegner-LP: '+current);
 if(errors.length)throw Error(errors.join('\n'));
 console.log('Kurze Touch-Schläge im echten Trainingskampf: LP der KI 100 → '+current+'.');
}finally{await browser.close();}
