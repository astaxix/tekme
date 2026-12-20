import {chromium,expect} from '@playwright/test';
const baseline=process.env.BASELINE==='1';
const base=process.env.TEST_URL||'http://localhost:4682';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
try{
 const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:3});
 await ctx.addInitScript(()=>{
  const counts=window.arenaQA={backgrounds:0,backingGradients:0};
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(asset,...args){
   if(asset instanceof HTMLImageElement&&asset.src.includes('arena-wohnzimmer.webp'))counts.backgrounds++;
   return draw.call(this,asset,...args);
  };
  const gradient=CanvasRenderingContext2D.prototype.createRadialGradient;
  CanvasRenderingContext2D.prototype.createRadialGradient=function(...args){
   if(this.canvas.classList.contains('game-canvas'))counts.backingGradients++;
   return gradient.call(this,...args);
  };
 });
 const page=await ctx.newPage();page.on('pageerror',err=>errors.push(err.message));
 await Promise.all([page.waitForResponse(r=>r.url().endsWith('/api/auth')),page.goto(base)]);
 await page.getByRole('button',{name:/als gast spielen/i}).click();
 await page.getByRole('button',{name:/erst mal trainieren/i}).click();
 await page.getByRole('button',{name:/gegen robin trainieren/i}).click();
 await expect(page.locator('.arena-loading')).toBeHidden({timeout:30000});
 const canvas=page.locator('.game-canvas');
 const measured=await canvas.evaluate(async el=>{
  const {backgrounds,backingGradients}=window.arenaQA;
  const gaps=[];let last=await new Promise(resolve=>requestAnimationFrame(resolve));
  for(let i=0;i<100;i++){const n=await new Promise(resolve=>requestAnimationFrame(resolve));gaps.push(n-last);last=n;}
  const ctrl=document.querySelector('.ability-control');
  return {frames:gaps.length,slowFrames:gaps.filter(g=>g>26).length,pixels:el.width*el.height,width:el.width,height:el.height,backgrounds:window.arenaQA.backgrounds-backgrounds,backingGradients:window.arenaQA.backingGradients-backingGradients,blur:ctrl&&getComputedStyle(ctrl).backdropFilter};
 });
 if(!baseline){
  expect(measured.pixels).toBeLessThan(800000);
  expect(measured.backgrounds).toBeLessThanOrEqual(2);
  expect(measured.backingGradients).toBe(0);
  expect(measured.blur).toBe('none');
 }
 const paused=page.getByRole('button',{name:'Kampfmenü',exact:true});await paused.click();
 await expect(page.getByRole('button',{name:'WEITERKÄMPFEN',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'WEITERKÄMPFEN',exact:true}).click();
 await expect(page.locator('.arena-loading')).toBeHidden();
 await page.screenshot({path:baseline?'/tmp/tekme-fx-before.png':'/tmp/tekme-fx-after.png'});
 expect(errors).toEqual([]);console.log(JSON.stringify(measured));
}finally{await browser.close();}
