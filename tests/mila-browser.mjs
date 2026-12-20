import {chromium,expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://127.0.0.1:4658';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const view={viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'reduce'};
const errors=[];
const watch=page=>page.on('pageerror',e=>errors.push(e.message));
try{
 const guest=await browser.newPage(view);watch(guest);await guest.goto(base);
 await guest.getByRole('button',{name:/als gast spielen/i}).click();
 await guest.getByRole('button',{name:/erst mal trainieren/i}).click();
 const training=guest.getByRole('region',{name:'Training'});
 await expect(training.getByRole('group',{name:'Trainingsgegner'}).getByRole('button')).toHaveCount(9);
 await training.getByRole('button',{name:/mila als gegner wählen/i}).click();
 await training.getByRole('button',{name:/gegen mila trainieren/i}).click();
 await expect(guest.locator('.player-1 .health-names strong')).toHaveText('MILA');
 await expect(guest.getByText('Fighter und Animationen werden geladen …')).toHaveCount(0,{timeout:20000});
 await expect(guest.locator('canvas.game-canvas')).toBeVisible();
 await guest.getByRole('button',{name:'Kampfmenü'}).click();await guest.getByRole('button',{name:'KAMPF VERLASSEN'}).click();
 await guest.getByRole('button',{name:/kampagne.*neun story/i}).click();
 const campaign=guest.getByRole('region',{name:'Kampagne'});
 await expect(campaign.getByText('Als Gast spielbar, aber ohne XP und Münzen.')).toBeVisible();
 await expect(campaign.locator('li')).toHaveCount(9);
 await campaign.getByRole('button',{name:/kampagne starten gegen deno/i}).click();
 await expect(guest.locator('.match-top')).toContainText('KAMPAGNE · KAPITEL 1');
 await expect(guest.locator('.player-1 .health-names strong')).toHaveText('DENO');
 const account=await browser.newPage(view);watch(account);
 const calls=[];const progress={stage:4,xp:320,coins:750,airpodsOwned:false,airpodsFighters:[],bottleOwned:false,bottleFighters:[]};
 await account.route('**/api/auth',r=>r.fulfill({json:{configured:true,user:{id:'qa-only',username:'QA',fighter:0,xp:320,coins:750}}}));
 await account.route('**/api/progression',async r=>{
  const req=r.request();if(req.method()==='POST'){
   const body=req.postDataJSON();calls.push(body);
   if(body.action==='buy'&&body.item==='airpods-pro'){progress.coins-=500;progress.airpodsOwned=true;}
   if(body.action==='buy'&&body.item==='broken-bottle'){progress.coins-=250;progress.bottleOwned=true;}
   if(body.action==='equip'&&body.item==='airpods-pro'){progress.airpodsFighters=body.equipped?[body.fighter]:[];}
   if(body.action==='equip'&&body.item==='broken-bottle'){progress.bottleFighters=body.equipped?[body.fighter]:[];}
  }
  await r.fulfill({json:{progress}});
 });
 await account.goto(base);
 await expect(account.getByRole('button',{name:/Profil öffnen · Level 2/i})).toBeVisible();
 await account.getByRole('navigation',{name:'Hauptnavigation'}).getByRole('button',{name:'Shop',exact:true}).click();
 const shop=account.getByRole('region',{name:'Shop'});await expect(shop.getByRole('heading',{name:'AirPods Pro',exact:true})).toBeVisible();
 await shop.getByRole('button',{name:/für 500 coins kaufen/i}).click();
 await shop.getByRole('button',{name:/bierflasche für 250 coins kaufen/i}).click();
 await shop.getByRole('button',{name:/zu den kämpfern/i}).first().click();
 await account.getByRole('button',{name:'MILA auswählen'}).click();
 for(const name of ['MAUSIG','5-Minuten','Bitch-Blick'])await expect(account.getByRole('heading',{name,exact:true})).toBeVisible();
 await expect(account.locator('.dossier-moves .move-cost b')).toHaveText(['50 PP','50 PP','50 PP']);
 await account.getByRole('button',{name:'Anlegen',exact:true}).click();
 await expect(account.getByRole('button',{name:'Ablegen',exact:true})).toHaveAttribute('aria-pressed','true');
 await account.getByRole('button',{name:'Bierflasche anlegen'}).click();await expect(account.getByRole('button',{name:'Bierflasche ablegen'})).toHaveAttribute('aria-pressed','true');
 await account.getByRole('button',{name:'DENO auswählen'}).click();
 await expect(account.getByRole('button',{name:'Anlegen',exact:true})).toBeVisible();
 await account.getByRole('button',{name:'MILA auswählen'}).click();
 await account.getByRole('button',{name:/mit mila trainieren/i}).click();
 await account.getByRole('button',{name:/gegen deno trainieren/i}).click();
 await expect(account.locator('canvas.game-canvas')).toHaveAttribute('data-hats','1,0');
 await expect(account.locator('canvas.game-canvas')).toHaveAttribute('data-hands','1,0');
 await expect(account.getByRole('button',{name:'Mit Bierflasche schlagen'})).toBeVisible();
 await expect(account.locator('.player-0 strong')).toHaveText('MILA');
 await expect(account.getByText('Fighter und Animationen werden geladen …')).toHaveCount(0,{timeout:20000});
 await account.screenshot({path:'/tmp/tekme-mila-combat.png'});
 expect(calls).toEqual([{action:'buy',item:'airpods-pro'},{action:'buy',item:'broken-bottle'},{action:'equip',item:'airpods-pro',fighter:8,equipped:true},{action:'equip',item:'broken-bottle',fighter:8,equipped:true}]);
 expect(errors).toEqual([]);
 console.log('Mobile Chromium: alle neun Gegner/Story-Kapitel, Gast-Kampagne gestartet, Mila-Specials und Shop → Kauf → Mila ausrüsten → Kampf geprüft.');
}finally{await browser.close();}
