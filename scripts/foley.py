"""Render a compact, gapless effects bank and sample offsets."""
import numpy as np, json,subprocess
from scipy import signal
R=32000
rng=np.random.default_rng(16)
bank=[];index={}
def start():
 global x
 x=np.zeros(R*2)
def sound(at,d,f,end,vol=.5,attack=.003,bw=0):
 i=int(at*R);t=np.arange(min(len(x)-i,int(d*R)))/R
 env=np.minimum(t/attack,1)*np.exp(-4*t/d)*np.minimum(1,(d-t)*100)
 if bw:
  a=signal.sosfilt(signal.butter(2,[max(30,f-bw),min(15500,f+bw)],fs=R,btype='band',output='sos'),rng.normal(size=len(t)))
  a/=max(.01,a.std()*2)
 else:
  phase=6.283*(end*t+(f-end)*d/5*(1-np.exp(-5*t/d)))
  a=np.sin(phase+.19*np.sin(phase*2))
 x[i:i+len(t)]+=env*vol*a
def air(a,d,f,v=.6):sound(a,d,f,0,v,d*.23,f*.77)
def hit(a=0,f=180):
 sound(a,.28,f,49,1);sound(a,.14,450,86,.49);air(a,.055,3510,1.3);air(a,.2,570,1.5)
def metal(a,f):
 for h in [1,1.52,2.27,3.8]:sound(a,.64/h,f*h,f*h,.29/h)
 air(a,.05,4190)
def save(k):
 y=x[:min(len(x),np.where(abs(x)>.0007)[0][-1]+500)]
 y=np.tanh(y*min(3,.8/np.percentile(abs(y),99.3)))
 index[k]=[sum(map(len,bank))/R,len(y)/R]
 bank.extend([y,np.zeros(1500)]);start()
start()
for name,f,d in [('punch',1150,.22),('kick',640,.39),('airKick',970,.35),('spinKick',510,.42),('jump',390,.33),('crouch',1700,.16)]:
 air(0,d,f);air(.028,d*.56,f*2.7,.44)
 if name=='spinKick':air(.16,.29,1700)
 save(name)
for name,f in [('strike',214),('heavy',152),('land',116),('step',264)]:
 hit(0,f)
 if name=='heavy':hit(.035,112)
 save(name)
metal(0,630);hit(.01,360);save('guard')
for i,f in enumerate([153,132,95,115,252,205,186,101,279,124,111,85]):
 t=np.arange(int(R*.31))/R
 phase=6.283*f*(t-.95*t*t+.00032*np.sin(t*75))
 v=signal.sawtooth(phase,.17)+.18*rng.normal(size=len(t))
 for h in (660+i%4*65,1150+f*2,2550):
  x[:len(t)]+=signal.lfilter(*signal.iirpeak(h,6,fs=R),v)*np.minimum(1,t*65)*np.exp(-13*t)
 air(0,.19,1040,.24);save('hurt'+str(i))
for name in ['influencer','breath','sigma','perfume','hack','smoke','maniac','rage','monkey','coaching','flex','royal','slash','fakeNails','tyson','michael','lovers','coffee','pills','scalpel','money','spy','footlick','sniper','mausig','fiveMinutes','bitchLook','doner','eat','joke','spew','chair','finger','drink','jesus','fury','intro','fight','roundover','over','select']:
 if name in ['sigma','flex','fiveMinutes','fight','roundover','over','intro','jesus','royal']:
  tones={'sigma':[73,110,146],'flex':[98,147,196,294],'fiveMinutes':[117,175,234,350,468],'fight':[73,146,220],'roundover':[146,110,73],'over':[146,174,220,293,440],'intro':[110,165],'jesus':[294,370,440,587,740],'royal':[392,523,659,784]}[name]
  for i,f in enumerate(tones):
   a=i*(.04 if name=='jesus' else .115)
   for ratio in [1,.994,1.5,2]:sound(a,1.42,f*ratio*.95,f*ratio,.27/ratio,.07)
  if name in ['fight','roundover','over','sigma','flex']:hit(0,142)
  else:metal(.24,tones[-1])
 elif name in ['breath','perfume','smoke']:
  for i in range(3):air(i*(.15 if name=='perfume' else .09),.39+i*.24,{'breath':610,'perfume':5500,'smoke':2300}[name])
  if name=='smoke':metal(0,1320)
 elif name in ['hack','spy','select']:
  for i in range({'hack':13,'spy':5,'select':2}[name]):
   f=[392,784,587,1175,988][i%5];sound(i*(.04 if name!='spy' else .14),.12,f,f*(1 if name!='hack' else .5))
 elif name in ['coaching','bitchLook','joke']:
  if name=='joke':
   for i in range(3):sound(i*.14,.25,410-i*64,252-i*71)
  for i in range(13):
   a=.37+i*.024 if name=='joke' else i*.032
   metal(a,rng.uniform(760,2410));air(a,.12,3800)
  if name=='coaching':sound(0,.5,120,350)
 elif name in ['tyson','monkey','mausig','maniac']:
  f={'tyson':390,'monkey':645,'mausig':1620,'maniac':198}[name]
  for i in range(4):
   a=i*(.105 if name=='mausig' else .16)
   for h in [1,2,3]:sound(a,.21,f*h*(1.55+i%2*.25),f*h*.68,.55/h,.024)
   air(a,.16,f*3,.75 if name=='tyson' else .17)
 elif name in ['influencer','michael','lovers','chair','fury']:
  if name=='influencer':
   air(0,.06,5000);air(.085,.07,3800)
   for i in range(8):sound(.12+i*.031,.6,510+i*33,800+i*34,.11,.09)
  for i in range({'michael':5,'chair':10,'lovers':13,'influencer':14,'fury':4}[name]):
   a=i*(.14 if name in ['michael','fury'] else .055)
   if name=='chair':metal(a,460+i*35)
   if name=='fury':air(a,.21,1620)
   hit(a,125+i*12)
 elif name in ['rage','drink','coffee','footlick','spew']:
  if name in ['rage','coffee','drink']:metal(0,1470 if name=='coffee' else 820)
  for i in range(12 if name=='spew' else 5):
   a=.09+i*(.053 if name=='spew' else .107)
   f=rng.uniform(75,170)*(2 if name=='coffee' else 1)
   sound(a,.16,f,3*f,.53,.024);air(a,.13,931,.65)
  if name=='spew':air(.16,.81,420)
  if name in ['rage','drink']:sound(.38,.63,56,230 if name=='rage' else 134)
 elif name in ['scalpel','slash','fakeNails','finger','doner']:
  if name=='finger':sound(0,.11,140,740);air(.14,.46,1060)
  elif name=='doner':
   for i in range(4):air(i*.09,.21,560+i*240)
  else:
   for i in range({'slash':2,'scalpel':1,'fakeNails':4}[name]):
    air(i*.1,.26,3600);metal(.05+i*.1,1700+i*460)
 elif name in ['pills','money','eat']:
  for i in range(19):
   a=i*.029
   if name=='pills':sound(a,.04,rng.uniform(1200,2400),650)
   air(a,.11 if name=='money' else .048,rng.uniform(1400,6400),.5 if name!='eat' else 1-i%6*.16)
 elif name=='sniper':
  metal(0,1240);hit(.18,109);air(.18,.072,3840,2);air(.19,.85,720,1.3)
 save(name)
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-b:a','112k','public/audio/arena-fx.mp3'],input=np.concatenate(bank).astype('f').tobytes(),check=True)
json.dump(index,open('src/lib/foley.json','w'),indent=1)
