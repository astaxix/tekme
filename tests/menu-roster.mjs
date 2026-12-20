import {chromium,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://localhost:4557';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const names=['DENO','ROBIN','FLORIAN','BACKENNECKER','LAURA','KARIN','BETTINA','HARALDO','MILA'];
const third=['SIGMA','EINEN RAUCHEN','AFFEN RUFEN','KÖNIGLICH','TYSON RUFEN','KAFFEE TRINKEN','REICHTUM','SNIPER','Bitch-Blick'];
try{
 for(const [width,height,isMobile] of [[320,568,true],[390,844,true],[667,320,true],[844,390,true],[1440,900,false]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:isMobile,isMobile,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];page.on('pageerror',err=>errors.push(err.message));page.setDefaultTimeout(7500);
  await Promise.all([page.waitForResponse(r=>r.url().endsWith('/api/auth'),{timeout:60000}),page.goto(base,{waitUntil:'domcontentloaded',timeout:60000})]);
  await page.getByRole('button',{name:/als gast spielen/i}).click();
  await expect(page.getByRole('heading',{name:/bereit fürs duell/i})).toBeVisible();
  await expect(page.getByRole('button',{name:/mit freund spielen/i})).toBeVisible();
  const nav=page.getByRole('navigation',{name:'Hauptnavigation'});
  const friends=page.getByRole('button',{name:'Freunde',exact:true});
  const level=page.getByRole('button',{name:/Profil öffnen · Level 1/i});
  const shop=nav.getByRole('button',{name:'Shop',exact:true});
  await expect(page.locator('.command-hub')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Meine Kämpfe',exact:true})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'DENO auswählen'})).toHaveCount(0);
  expect(await nav.locator('button').allTextContents()).toEqual(['Start','Kämpfer','Shop','Kampagne','So spielst du']);
  const friendsRect=await friends.boundingBox(),levelRect=await level.boundingBox();
  expect(friendsRect.x+friendsRect.width<=levelRect.x&&friendsRect.height===44).toBe(true);
  await friends.click();
  const drawer=page.getByRole('dialog',{name:'Deine Freunde'});
  await expect(drawer.getByRole('button',{name:'Anmelden'})).toBeVisible();
  expect((await drawer.boundingBox()).x>0).toBe(true);
  expect((await drawer.boundingBox()).height).toBe(height);
  await expect(drawer.getByRole('button',{name:'Schließen',exact:true})).toBeFocused();
  if(width===390)await page.screenshot({path:'/tmp/tekme-friends-guest.png'});
  await page.keyboard.press('Escape');
  await expect(drawer).toHaveCount(0);
  await expect(friends).toBeFocused();
  await level.click();await expect(page.getByRole('dialog',{name:'Dein Profil'})).toBeVisible();
  await page.getByRole('button',{name:'Schließen',exact:true}).click();
  await shop.click();await expect(page.getByRole('region',{name:'Shop'})).toBeVisible();
  await expect(page.getByRole('dialog',{name:'Shop'})).toHaveCount(0);
  await page.getByRole('button',{name:'Zurück',exact:true}).click();
  const next=page.getByRole('button',{name:'Weiter',exact:true});const nextBox=await next.boundingBox();
  expect(nextBox.x+nextBox.width<=width&&nextBox.height>=44).toBe(true);
  if(width===844||width===390)await page.screenshot({path:`/tmp/tekme-lobby-menu-${width}.png`});
  const fighterTab=nav.getByRole('button',{name:'Kämpfer',exact:true});
  const helpTab=nav.getByRole('button',{name:'So spielst du',exact:true});
  const fb=await fighterTab.boundingBox(),hb=await helpTab.boundingBox();
  expect(fb!==null&&hb!==null&&fb.x<hb.x&&fb.y+fb.height<=height).toBe(true);
  await fighterTab.click();
  await expect(fighterTab).toHaveAttribute('aria-current','page');
  await expect(page.locator('.dossier-roster button')).toHaveCount(9);
  await expect(page.locator('.dossier-sheet')).toHaveCount(0);
  const atlas=await page.evaluate(async()=>{const image=new Image();image.src='/animation/menu-fighters-optic.webp';await image.decode();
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
   if(id===4){
    await expect(page.locator('.dossier-moves li').nth(0)).toContainText('EMO POWER');
    await expect(page.locator('.dossier-moves li').nth(1)).toContainText('FAKE NAILS');
    await expect(page.locator('.dossier-moves li').nth(1)).toContainText('50 PP');
   }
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
   await page.getByRole('button',{name:/mit deno trainieren/i}).click();
   await page.getByRole('button',{name:/gegen robin trainieren/i}).click();
   await expect(page.locator('.player-0 .health-names strong')).toHaveText('DENO');
  }
  expect(errors).toEqual([]);console.log(`${width}×${height}: Startmenü getrennt, 9 Profile mit 27 Beschreibungen, Deno, Online-Einstieg.`);
  await context.close();
 }
 const fake=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 await fake.route('**/api/auth',r=>r.fulfill({json:{configured:true,user:{id:'qa-only',username:'robin-qa',fighter:1,xp:305,coins:120}}}));
 const friendList=[{id:'one',username:'deno-qa',accepted:true,outgoing:false},{id:'two',username:'laura-qa',accepted:false,outgoing:false}];
 const posts=[];
 await fake.route('**/api/social',r=>{
  if(r.request().method()==='POST'){posts.push(r.request().postDataJSON());return r.fulfill({json:{message:'QA Anfrage gesendet'}});}
  return r.fulfill({json:{friendCode:'TM-DEAD-BEEF-C0DE-0001',friends:friendList,duels:[],sent:[]}});
 });
 await Promise.all([fake.waitForResponse(r=>r.url().endsWith('/api/auth')),fake.goto(base)]);
 await fake.getByRole('button',{name:/Profil öffnen · Level 2/i}).click();
 const profile=fake.getByRole('dialog',{name:'Dein Profil'});
 await expect(profile.getByRole('heading',{name:'robin-qa'})).toBeVisible();
 await expect(profile.getByText('305',{exact:true})).toBeVisible();
 await expect(profile.getByText('55 / 250 XP',{exact:true})).toBeVisible();
 await profile.getByRole('button',{name:'Schließen',exact:true}).click();
 await fake.getByRole('button',{name:'Freunde',exact:true}).click();
 const crew=fake.getByRole('dialog',{name:'Deine Freunde'});
 await expect(crew.getByText('deno-qa',{exact:true})).toBeVisible();
 await expect(crew.getByRole('button',{name:'Einladen',exact:true})).toBeVisible();
 await expect(crew.getByRole('button',{name:'Freundesanfrage von laura-qa annehmen'})).toBeVisible();
 await expect(crew.getByRole('textbox',{name:'Spielername oder Freundescode'})).toBeHidden();
 await crew.getByText('Freund hinzufügen',{exact:true}).click();
 await crew.getByRole('textbox',{name:'Spielername oder Freundescode'}).fill('test-kumpel');
 await crew.getByRole('button',{name:'Hinzufügen',exact:true}).click();
 await expect(crew.getByText('QA Anfrage gesendet')).toBeVisible();
 expect(posts).toEqual([{action:'friend-request',lookup:'test-kumpel'}]);
 await fake.screenshot({path:'/tmp/tekme-friends-drawer-390.png',animations:'disabled'});
 await fake.mouse.click(5,100);await expect(crew).toHaveCount(0);
 console.log('Profil und Freunde: XP, Liste, Anfragen, direkter Einladungszugang, Hinzufügen und Schließen geprüft.');

}finally{await browser.close();}
