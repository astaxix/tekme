import {chromium,expect} from '@playwright/test';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
try{
 const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'});
 await ctx.addInitScript(()=>{
  localStorage.setItem('tekme-fighter','4');
  const log=window.lauraQA={guard:[],claws:0,old:0};
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(asset,...a){
   if(this.canvas.classList.contains('game-canvas')&&asset instanceof HTMLImageElement){
    if(asset.src.includes('poses-fast')&&a[0]===979)log.guard.push([a[1],a[2],a[3],a[5]+a[7]]);
    if(asset.src.includes('specials-fast')&&a[0]===1241&&a[1]>375)log.old++;
   }
   return draw.call(this,asset,...a);
  };
  const stroke=CanvasRenderingContext2D.prototype.stroke;
  CanvasRenderingContext2D.prototype.stroke=function(...a){
   if(this.canvas.classList.contains('game-canvas')&&['#ffb7d9','rgb(255, 183, 217)'].includes(this.strokeStyle))log.claws++;
   return stroke.call(this,...a);
  };
 });
 const page=await ctx.newPage();page.on('pageerror',err=>errors.push(err.message));
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4699');
 await page.getByRole('button',{name:/als gast spielen/i}).click();
 await page.getByRole('button',{name:/erst mal trainieren/i}).click();
 await page.getByRole('button',{name:/deno als gegner wählen/i}).click();
 await page.getByRole('button',{name:/gegen deno trainieren/i}).click();
 await expect(page.locator('.game-canvas')).toHaveAttribute('data-fight-phase','fight');
 await page.keyboard.down('l');
 await expect.poll(()=>page.evaluate(()=>window.lauraQA.guard.length)).toBeGreaterThan(3);
 await page.keyboard.up('l');
 const [y,w,h,bottom]=await page.evaluate(()=>window.lauraQA.guard[0]);
 expect(y+h).toBe(500);expect(w).toBe(190);expect(bottom).toBeGreaterThan(0);expect(bottom).toBeLessThan(2);
 const nails=page.getByRole('button',{name:'Spezialangriff 2',exact:true});
 await page.keyboard.down('d');await page.keyboard.down('j');
 await expect(nails).toHaveAttribute('aria-disabled','false',{timeout:14000});
 await page.keyboard.up('j');await page.keyboard.up('d');
 await page.waitForTimeout(360);
 for(let i=0;i<9&&await page.evaluate(()=>window.lauraQA.claws)<6;i++){
  if(await nails.getAttribute('aria-disabled')==='false')await nails.tap();
  await page.waitForTimeout(170);
 }
 await expect.poll(()=>page.evaluate(()=>window.lauraQA.claws)).toBeGreaterThan(5);
 expect(await page.evaluate(()=>window.lauraQA.old)).toBe(0);
 expect(errors).toEqual([]);
 console.log('iPhone-sized Chromium: Laura guard contains both soles on stage; Fake Nails taps draw nail highlights and never draw the previous special pose.');
}finally{await browser.close();}
