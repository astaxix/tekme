import {chromium,expect} from '@playwright/test';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),args:['--no-sandbox']});
try {
 for(const [mode,h,v] of [['tap',-1,-1],['drag',-1,-1],['repeat',1,-1],['repeat',-1,1],['drag',1,1],['tap',-1,1]]){
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  await page.goto(process.env.TEST_URL||'http://127.0.0.1:3000');
  await page.getByText('Als Gast spielen').click();
  await page.getByText('Erst mal trainieren').tap();
  await page.locator('.training-start').tap();
  const canvas=page.locator('.game-canvas');
  await expect(canvas).toHaveAttribute('data-fight-phase','fight',{timeout:20000});
  const pad=page.locator('.fight-joystick'),dial=pad.locator('.joystick-dial'),box=await pad.boundingBox();
  const before=await dial.boundingBox();
  const center={x:box.x+box.width/2,y:box.y+box.height/2,id:1};
  const corner={x:center.x+h*(box.width/2+6),y:center.y+v*(box.height/2+5),id:1};
  const session=await page.context().newCDPSession(page);
  const touch=(type,p)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:p?[p]:[]});
  for(let i=0;i<2;i++){
   if(mode==='tap')await touch('touchStart',corner);
   else{
    if(i===0||mode!=='repeat')await touch('touchStart',center);
    if(v<0)await touch('touchMove',{...center,y:center.y-26});
    await touch('touchMove',corner);
   }
   if(!i){
    await expect(pad).toHaveAttribute('data-direction',(h<0?'left':'right')+(v<0?' up':' down'),{timeout:500});
    expect(await dial.boundingBox()).toEqual(before);
   }
   if(!i&&mode==='repeat')await touch('touchMove',{...center,x:center.x+h*13,y:center.y+v*13});
   else await touch('touchEnd');
   if(!i)await page.waitForTimeout(mode==='tap'?15:100);
  }
  await expect(canvas).toHaveAttribute('data-dodge',(v<0?'flip':'slide')+h,{timeout:850});
  console.log(mode,h,v,'OK');await page.close();
 }
}finally{await browser.close()}
