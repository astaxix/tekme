import {chromium} from '@playwright/test';
const b=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});const p=await b.newPage({viewport:{width:1000,height:500}});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:3000');await p.addScriptTag({path:'test-results/render-check.js'});
for(const [id,kind] of [[0,'influencer'],[0,'breath'],[1,'perfume'],[1,'hack'],[2,'maniac'],[2,'rage'],[3,'coaching'],[3,'flex'],[4,'slash'],[4,'fakeNails'],[5,'michael'],[5,'lovers'],[6,'pills'],[6,'scalpel']]){
 await p.evaluate(async([id,kind])=>await window.renderCheck(id,kind,.45),[id,kind]);await p.screenshot({path:`test-results/v2-effect-${kind}.png`});
}
if(errors.length)throw Error(errors.join('\n'));console.log('all 14 effect compositions rendered without browser errors');await b.close();
