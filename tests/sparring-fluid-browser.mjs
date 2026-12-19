import {chromium,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://localhost:4691';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
try{
 const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:3});
 const page=await ctx.newPage();page.on('pageerror',err=>errors.push(err.message));
 await Promise.all([page.waitForResponse(r=>r.url().endsWith('/api/auth')),page.goto(base)]);
 await page.getByRole('button',{name:/als gast spielen/i}).click();
 await page.getByRole('button',{name:/erst mal trainieren/i}).click();
 const arena=page.locator('.game-canvas');
 const pixels=()=>arena.evaluate(el=>el.width*el.height);
 await expect(arena).toHaveAttribute('data-fight-phase','fight',{timeout:30000});
 await expect(arena).toHaveAttribute('data-rival-x','860.00');
 await expect.poll(async()=>Number(await arena.getAttribute('data-rival-x')),{timeout:3500}).toBeLessThan(790);
 const movements=await arena.evaluate(async el=>{
  const seen=new Set();
  for(let i=0;i<38;i++){seen.add(el.dataset.rivalAction);await new Promise(r=>setTimeout(r,140));}
  return [...seen];
 });
 expect(movements.length).toBeGreaterThanOrEqual(3);
 expect(movements.some(v=>['punch','kick','spinKick'].includes(v))).toBe(true);
 const high=await pixels();
 await page.getByRole('button',{name:'Kampfmenü',exact:true}).tap();
 const option=page.getByRole('checkbox',{name:/flüssig-modus/i});
 await expect(option).toBeVisible();await option.check();
 await expect(arena).toHaveAttribute('data-fluid','true');
 await expect.poll(()=>pixels()).toBeLessThan(high*.63);
 const low=await pixels();
 await page.getByRole('button',{name:/weiterkämpfen/i}).tap();
 await expect(page.getByRole('button',{name:'Schlagen',exact:true})).toBeVisible();
 await page.reload();
 await page.getByRole('button',{name:/erst mal trainieren/i}).click();
 await expect(arena).toHaveAttribute('data-fluid','true');
 expect(errors).toEqual([]);console.log(JSON.stringify({movements,high,low,preference:'survived reload'}));
}finally{await browser.close();}
