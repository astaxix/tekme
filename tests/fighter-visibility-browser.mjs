import {chromium,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://127.0.0.1:4677';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
try{
 const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'});
 await ctx.addInitScript(()=>{
  window.spriteQA={images:{}, transient:0, stage:0};
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(asset,...args){
   if(this.canvas.classList.contains('game-canvas')){
    if(asset instanceof HTMLImageElement){
     const key=new URL(asset.src).pathname;window.spriteQA.images[key]=(window.spriteQA.images[key]??0)+1;
    }else if(asset instanceof HTMLCanvasElement&&asset.width===Math.ceil(this.canvas.getBoundingClientRect().width))window.spriteQA.stage++;
    else if(asset instanceof HTMLCanvasElement&&asset.width>55&&asset.height>180&&args.length===4)window.spriteQA.transient++;
   }
   return draw.call(this,asset,...args);
  };
 });
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base);
 await page.getByRole('button',{name:/als gast spielen/i}).click();
 await page.getByRole('button',{name:'Kämpfer',exact:true}).click();
 await page.getByRole('button',{name:'LAURA auswählen'}).click();
 await page.getByRole('button',{name:/mit laura trainieren/i}).click();
 await page.getByRole('button',{name:/florian als gegner wählen/i}).click();
 await page.getByRole('button',{name:/gegen florian trainieren/i}).click();
 await expect(page.locator('.arena-loading')).toBeHidden();
 await expect.poll(()=>page.evaluate(()=>window.spriteQA.images['/animation/laura-fast.webp']??0)).toBeGreaterThan(10);
 const before=await page.evaluate(()=>structuredClone(window.spriteQA)); 
 await page.keyboard.down('k');await page.waitForTimeout(1400);await page.keyboard.up('k');
 const result=await page.evaluate(()=>window.spriteQA);
 expect(result.images['/animation/laura-fast.webp']).toBeGreaterThan(before.images['/animation/laura-fast.webp']);
 expect(result.images['/animation/florian-fast.webp']??0).toBeGreaterThan(5);
 expect(result.transient).toBe(0);
 await page.getByRole('button',{name:'Kampfmenü'}).click();
 await page.getByRole('button',{name:'KAMPF VERLASSEN'}).click();
 await page.route('**/animation/mila-kick.webp',r=>r.abort());
 await page.getByRole('button',{name:'Kämpfer',exact:true}).click();
 await page.getByRole('button',{name:'MILA auswählen'}).click();
 await page.getByRole('button',{name:/mit mila trainieren/i}).click();
 await page.getByRole('button',{name:/gegen deno trainieren/i}).click();
 await expect(page.locator('.arena-loading')).toBeHidden();
 await page.waitForTimeout(2600);
 await page.keyboard.down('k');
 const fallback=await page.evaluate(async()=>{
  const keys=[];for(let i=0;i<42;i++){
   await new Promise(resolve=>requestAnimationFrame(resolve));
   // The sparring opponent can hit Mila during this window.
   const images=window.spriteQA.images;
   keys.push((images['/animation/mila.webp']??0)+(images['/animation/mila-poses.webp']??0));
  }return keys;
 });
 await page.keyboard.up('k');
 expect(fallback[41]-fallback[0]).toBeGreaterThan(36);
 expect(errors).toEqual([]);
 console.log('Mobile Chromium/iPhone profile: direct Laura/Florian atlases, zero transient fighter sprites; Mila remains drawn throughout a deliberately failed kick-atlas load.');
}finally{await browser.close();}
