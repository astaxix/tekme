import {chromium,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://localhost:4557';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const names=['DENNIS','ROBIN','FLORIAN','BACKENNECKER','LAURA','KARIN','BETTINA','HARALD'];
try{
 for(const [width,height,isMobile] of [[390,844,true],[844,390,true],[1440,900,false]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:isMobile,isMobile,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];page.on('pageerror',err=>errors.push(err.message));
  await Promise.all([page.waitForResponse(r=>r.url().endsWith('/api/auth')),page.goto(base)]);
  await page.getByRole('button',{name:/als gast spielen/i}).click();
  await expect(page.locator('.roster .menu-sprite')).toHaveCount(8);
  const asset=await page.evaluate(async()=>{const image=new Image();image.src='/animation/menu-fighters.webp';await image.decode();
   const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const x=c.getContext('2d');x.drawImage(image,0,0);
   return Array.from({length:8},(_,i)=>{const a=x.getImageData(i*180,0,180,256).data;let top=256,bottom=-1;
    for(let n=3;n<a.length;n+=4)if(a[n]>=18){const y=Math.floor((n-3)/(4*180));top=Math.min(top,y);bottom=Math.max(bottom,y);}
    return [top,bottom];
   });
  });
  expect(asset.every(([top,bottom])=>top===16&&bottom===239)).toBe(true);
  const cards=await page.locator('.roster .menu-sprite').evaluateAll(nodes=>nodes.map(node=>{const b=node.getBoundingClientRect();return [Math.round(b.width),Math.round(b.height),Math.round(b.bottom-node.parentElement.getBoundingClientRect().bottom)];}));
  expect(new Set(cards.map(v=>v.join('/'))).size).toBe(1);
  const heroSizes=[];
  for(const [id,name] of names.entries()){
   await page.getByRole('button',{name:name+' auswählen',exact:true}).click();
   await expect(page.locator('.featured-sprite.menu-sprite')).toHaveAttribute('data-menu-fighter',String(id));
   const b=await page.locator('.featured-sprite.menu-sprite').evaluate(node=>{const s=node.getBoundingClientRect(),p=node.parentElement.getBoundingClientRect();return [Math.round(s.width),Math.round(s.height),Math.round(s.bottom-p.bottom)];});
   heroSizes.push(b);
  }
  expect(new Set(heroSizes.map(v=>v.join('/'))).size).toBe(1);
  if(errors.length)throw Error(errors.join('\n'));
  if(isMobile&&width===844)await page.screenshot({path:'/tmp/tekme-roster-mobile.png'});
  console.log(width+'×'+height+': alle 8 Fighter gleich hoch und gleiche Standlinie, groß und als Karte.');
  await context.close();
 }
}finally{await browser.close();}
