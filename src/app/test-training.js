import {createWorld,step,blankInput,FLOOR} from '@/lib/engine'

export function mountTraining(root,selected,sheets){
const canvas=root.querySelector('canvas')
const ctx=canvas.getContext('2d')
const names=['DENO','ROBIN']
const world=createWorld(selected,1-selected)
world.phase='fight'
const controls=blankInput()
const taps=new Set()
const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',a:'left',d:'right',w:'up',j:'punch',k:'kick',l:'block'}
let paused=false,started=false
function press(key,value){
 if(!key)return
 if(value)started=true
 if(value&&['punch','kick','up'].includes(key))taps.add(key)
 controls[key]=value
 root.querySelector('[data-key='+key+']').classList.toggle('on',value)
}
for(const button of root.querySelectorAll('[data-key]')){
 button.onpointerdown=e=>{
  button.setPointerCapture(e.pointerId)
  press(button.dataset.key,true)
 }
 button.onlostpointercapture=()=>press(button.dataset.key,false)
}
const pause=root.querySelector('[data-pause]')
function toggle(){
 if(world.phase==='over'){Object.assign(world,createWorld(selected,1-selected));world.phase='fight';started=false;pause.textContent='Ⅱ';return}
 paused=!paused
 pause.textContent=paused?'▶':'Ⅱ'
}
pause.onclick=toggle
const down=e=>{
 if(e.key==='Escape'&&!e.repeat)toggle()
 press(keys[e.key]||keys[e.key.toLowerCase()],true)
}
const up=e=>press(keys[e.key]||keys[e.key.toLowerCase()],false)
const blur=()=>{
 for(const key of Object.values(keys))press(key,false)
 if(started&&!paused&&world.phase!=='over')toggle()
}
function update(){
 const [user,bot]=world.players
 user.input={...controls}
 for(const key of taps)user.input[key]=true
 taps.clear()
 const distance=Math.abs(user.x-bot.x)
 const ai=blankInput()
 const beat=world.tick%135
 if(distance>187)ai[user.x<bot.x?'left':'right']=true
 else if(beat<16)ai.block=true
 else if(beat>56&&beat<68)ai[Math.floor(world.tick/135)%2?'kick':'punch']=true
 bot.input=ai
 step(world,1/60)
}
function pose(p){
 const t=p.actionTime
 switch(p.action){
  case 'walk':return Math.floor(world.tick/10)%2
  case 'block':return 2
  case 'punch':return t<.1?3:t<.22?4:5
  case 'kick':return t<.2||t>.37?6:7
  case 'spinKick':case 'airKick':return 7
  case 'jump':return 6
  case 'hit':case 'knockdown':case 'ko':return 8
  default:return 0
 }
}
function fighter(p,i){
 const frame=pose(p)
 ctx.save()
 ctx.translate(p.x,FLOOR)
 ctx.fillStyle='#10071588'
 ctx.beginPath()
 ctx.ellipse(0,0,131,15,0,0,7)
 ctx.fill()
 ctx.translate(0,-p.y)
 ctx.scale(p.facing,1)
 if(p.action==='ko'){ctx.translate(-90,-65);ctx.rotate(-1.5)}
 const sheet=sheets[p.character]
 const anchor=[190,201,200,193,166,193,159,126,207][frame]
 const bottom=[404,401,404,403,403,403,408,407,406][frame]
 const breath=p.action==='idle'?Math.sin(performance.now()/310+i)*3:0
 ctx.drawImage(sheet,frame%3*418,Math.floor(frame/3)*418,418,418,-anchor*.81,-bottom*.81+breath,339,339)
 ctx.restore()
}
function label(value,x,y,size,align='center'){
 ctx.font='italic 900 '+size+'px Arial'
 ctx.textAlign=align
 ctx.fillStyle='white'
 ctx.shadowColor='#080819'
 ctx.shadowBlur=8
 ctx.fillText(value,x,y)
 ctx.shadowBlur=0
}
function draw(){
 ctx.clearRect(0,0,1280,720)
 const shade=ctx.createLinearGradient(0,0,0,720)
 shade.addColorStop(0,'#0c0a20df')
 shade.addColorStop(.33,'#17112422')
 shade.addColorStop(.8,'#25131e33')
 shade.addColorStop(1,'#0c0a20dc')
 ctx.fillStyle=shade
 ctx.fillRect(0,0,1280,720)
 world.players.forEach(fighter)
 world.players.forEach((p,i)=>{
  label(names[p.character]+(i?' / KI':' / DU'),i?1220:60,53,32,i?'right':'left')
  ctx.fillStyle='#171423'
  ctx.fillRect(i?697:57,67,526,22)
  ctx.fillStyle=i?'#73dbff':'#ff884f'
  const width=5.2*p.hp
  ctx.fillRect(i?1220-width:60,70,width,16)
  label('●'.repeat(p.wins),i?1220:60,116,22,i?'right':'left')
 })
 label('RUNDE '+world.round,640,113,19)
 for(const hit of world.effects){
  ctx.save()
  ctx.translate(hit.x,hit.y)
  ctx.globalAlpha=Math.min(1,hit.t*6)
  ctx.fillStyle=hit.block?'#97eaff':'#ffe6a3'
  for(let n=0;n<14;n++){
   ctx.rotate(.45)
   ctx.fillRect(55-hit.t*210,0,15+n%4*8,4)
  }
  ctx.restore()
 }
 if(!started)label('PFEILTASTEN ODER BUTTONS ZUM START',640,600,20)
 if(paused)label('PAUSE',640,330,62)
 if(world.phase!=='fight'){
  const title=world.phase==='intro'?'BEREIT':world.winner===0?'SIEG':world.winner===1?'NIEDERLAGE':'REMIS'
  label(title,640,260,65)
  if(world.phase==='over')pause.textContent='↻'
 }
}
let last=performance.now(),elapsed=0
function animate(now){
 elapsed+=Math.min(.1,(now-last)/1000)
 last=now
 while(elapsed>=1/60){
  if(started&&!paused&&world.phase!=='over')update()
  elapsed-=1/60
 }
 draw()
 frame=requestAnimationFrame(animate)
}
let frame=requestAnimationFrame(animate)
window.addEventListener('keydown',down)
window.addEventListener('keyup',up)
window.addEventListener('blur',blur)
return ()=>{
 cancelAnimationFrame(frame)
 window.removeEventListener('keydown',down)
 window.removeEventListener('keyup',up)
 window.removeEventListener('blur',blur)
}
}
