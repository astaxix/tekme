import {chromium,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://localhost:4557';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const names=['DENO','ROBIN','FLORIAN','BACKENNECKER','LAURA','KARIN','BETTINA','HARALD'];
const third=['SIGMA','EINEN RAUCHEN','AFFEN RUFEN','KÖNIGLICH','TYSON RUFEN','KAFFEE TRINKEN','REICHTUM','SNIPER'];
try{
 for(const [width,height,isMobile] of [[320,568,true],[390,844,true],[667,320,true],[844,390,true],[1440,900,false]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:isMobile,isMobile,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];page.on('pageerror',err=>errors.push(err.message));page.setDefaultTimeout(7500);
  await Promise.all([page.waitForResponse(r=>r.url().endsWith('/api/auth'),{timeout:60000}),page.goto(base,{waitUntil:'domcontentloaded',timeout:60000})]);
  await page.getByRole('button',{name:/als gast spielen/i}).click();
  await expect(page.getByRole('heading',{name:/bereit fürs duell/i})).toBeVisible();
  const nav=page.getByRole('navigation',{name:'Hauptnavigation'});
  await expect(nav.getByRole('button')).toHaveCount(9);
  for(const name of ['Spielen','Weiter','So spielst du','Mit Freund spielen','Training','Mein Level','Freunde','Meine Kämpfe','Shop']){
   const b=nav.getByRole('button',{name,exact:true});
   await expect(b).toBeVisible();
   const box=await b.boundingBox();expect(box.x>=0&&box.x+box.width<=width&&box.y+box.height<height/2).toBe(true);
   const css=await b.evaluate(el=>{const s=getComputedStyle(el);return [s.fontSize,s.fontWeight,s.backgroundColor,s.borderRadius];});
   const reference=await nav.getByRole('button',{name:'Spielen',exact:true}).evaluate(el=>{const s=getComputedStyle(el);return [s.fontSize,s.fontWeight,s.backgroundColor,s.borderRadius];});
   expect(css).toEqual(reference);
  }
  for(const [name,dialog] of [['Mein Level','Mein Level'],['Freunde','Deine Freunde'],['Meine Kämpfe','Meine Kämpfe'],['Shop','Shop']]){
   const btn=nav.getByRole('button',{name,exact:true});await btn.click();await expect(page.getByRole('dialog',{name:dialog})).toBeVisible();
   if(name==='Meine Kämpfe')await expect(page.getByText('Melde dich an, um deinen Kampfverlauf zu sehen.',{exact:false})).toBeVisible();
   await page.getByRole('button',{name:'Schließen',exact:true}).click();
  }
  await expect(page.getByRole('button',{name:'DENO auswählen'})).toHaveCount(0);
  const next=page.getByRole('button',{name:'Weiter',exact:true});const nextBox=await next.boundingBox();
  expect(nextBox.x+nextBox.width<=width&&nextBox.height>=39).toBe(true);
  if(width===844||width===390)await page.screenshot({path:`/tmp/tekme-lobby-menu-${width}.png`});
  await next.click();
  await expect(page.locator('.dossier-roster button')).toHaveCount(8);
  await expect(page.locator('.dossier-sheet')).toHaveCount(0);
  const atlas=await page.evaluate(async()=>{const image=new Image();image.src='/animation/menu-fighters.webp';await image.decode();
   const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const x=c.getContext('2d');x.drawImage(image,0,0);
   return Array.from({length:8},(_,i)=>{const a=x.getImageData(i*180,0,180,256).data;let top=256,bottom=-1;
    for(let n=3;n<a.length;n+=4)if(a[n]>=18){const y=Math.floor((n-3)/(4*180));top=Math.min(top,y);bottom=Math.max(bottom,y);}return [top,bottom];});
  });
  expect(atlas.every(([top,bottom])=>top===16&&bottom===239)).toBe(true);
  const portraits=[];
  for(const [id,name] of names.entries()){
   const button=page.getByRole('button',{name:name+' auswählen',exact:true});await button.click();
   await expect(button).toHaveAttribute('aria-pressed','true');
   await expect(page.getByRole('heading',{name,exact:true})).toBeVisible();
   const img=page.getByRole('img',{name:`Charakterbild: ${name}`});await expect(img).toBeVisible();
   await expect(img).toHaveAttribute('data-menu-fighter',String(id));portraits.push((await img.boundingBox()).height);
   await expect(page.locator('.dossier-moves li')).toHaveCount(3);
   await expect(page.locator('.dossier-moves li').nth(2)).toContainText(third[id]);
   expect(await page.locator('.dossier-moves p').evaluateAll(ps=>ps.every(p=>p.textContent.length>=24))).toBe(true);
   await expect(page.locator('.dossier-moves li').last()).toContainText('50 PP');
   if(id===1&&[390,844,1440].includes(width))await page.screenshot({path:`/tmp/tekme-lobby-profile-${width}.png`,fullPage:true});
  }
  expect(Math.max(...portraits)-Math.min(...portraits)).toBeLessThan(12);
  await page.getByRole('button',{name:'Zurück',exact:true}).click();
  await expect(page.locator('.dossier-roster')).toHaveCount(0);
  await page.getByRole('button',{name:/mit freund spielen/i}).click();
  await expect(page.getByRole('dialog',{name:'Freunde herausfordern'})).toBeVisible();
  await page.getByRole('button',{name:'Schließen',exact:true}).click();
  if(height<width){
   await page.getByRole('button',{name:'Weiter',exact:true}).click();
   await page.getByRole('button',{name:'DENO auswählen'}).click();
   await page.getByRole('button',{name:'Training',exact:true}).click();
   await expect(page.locator('.player-0 .health-names strong')).toHaveText('DENO');
  }
  expect(errors).toEqual([]);console.log(`${width}×${height}: Startmenü getrennt, 8 Profile mit 24 Beschreibungen, Deno, Online-Einstieg.`);
  await context.close();
 }
 const fake=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 await fake.route('**/api/auth',r=>r.fulfill({json:{configured:true,user:{id:'qa-only',username:'robin-qa',fighter:1,xp:305,coins:120}}}));
 await fake.route('**/api/social',r=>r.fulfill({json:{friendCode:'QA',friends:[],duels:[],sent:[]}}));
 await fake.route('**/api/matches',r=>r.fulfill({json:{fights:[
  {id:'x1',playedAt:'2026-12-19T13:00:00Z',opponent:'deno-qa',ownRounds:3,opponentRounds:2,result:'win'},
  {id:'x2',playedAt:'2026-12-19T12:00:00Z',opponent:'deno-qa',ownRounds:1,opponentRounds:3,result:'loss'},
  {id:'x3',playedAt:'2026-12-19T11:00:00Z',opponent:null,ownRounds:null,opponentRounds:null,result:'win'},
 ]}}));
 await Promise.all([fake.waitForResponse(r=>r.url().endsWith('/api/auth')),fake.goto(base)]);
 await fake.getByRole('button',{name:'Meine Kämpfe',exact:true}).click();
 await expect(fake.getByRole('dialog',{name:'Meine Kämpfe'}).locator('li')).toHaveCount(3);
 await expect(fake.getByText('3 : 2',{exact:true})).toBeVisible();
 await expect(fake.getByText('Niederlage',{exact:true})).toBeVisible();
 await expect(fake.getByText('Früherer Online-Sieg',{exact:true})).toBeVisible();
 await fake.screenshot({path:'/tmp/tekme-nav-history-390.png'});
 console.log('History UI: victory, defeat, legacy win without invented score, and authentication prompt verified.');

}finally{await browser.close();}
