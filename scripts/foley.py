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
def yell(at,d,pitches,vowels):
 # Glottal pulses through three moving vocal resonances.
 t=np.arange(int(R*d))/R
 u=t/d
 pitch=np.interp(u,np.linspace(0,1,len(pitches)),pitches)
 pitch*=1+.034*np.sin(39*t)+.014*np.sin(98*t)+rng.normal(0,.044,len(t))
 phase=np.cumsum(pitch)*2*np.pi/R
 voice=signal.sawtooth(phase,.32)+.21*signal.sawtooth(phase*.5,.34)+.12*rng.normal(size=len(t))
 out=np.zeros_like(t)
 for j,formants in enumerate(vowels):
  weight=np.clip(1-abs(u*(len(vowels)-1)-j),0,1)
  for h,g in zip(formants,[1,.72,.36]):
   out+=g*weight*signal.lfilter(*signal.iirpeak(h,5,fs=R),voice)
 env=np.minimum(1,t/.038)*np.minimum(1,(d-t)/.11)*(.86+.14*np.sin(54*t))
 y=np.tanh(out*4)*env
 for delay,g in [(0,.75),(.056,.16),(.119,.09)]:
  i=int(R*(at+delay));x[i:i+len(y)]+=y*g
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
for i,f in enumerate([153,132,95,115,252,205,186,101,279,124,111,85,109,138,169,96,217,79,163,131,101,120,123,246,86]):
 t=np.arange(int(R*.31))/R
 phase=6.283*f*(t-.95*t*t+.00032*np.sin(t*75))
 v=signal.sawtooth(phase,.17)+.18*rng.normal(size=len(t))
 for h in (660+i%4*65,1150+f*2,2550):
  x[:len(t)]+=signal.lfilter(*signal.iirpeak(h,6,fs=R),v)*np.minimum(1,t*65)*np.exp(-13*t)
 air(0,.19,1040,.24);save('hurt'+str(i))
for name in ['lambo','goenergy','vape','embrace','jelly','absorb','headshot','whirl','mutate','wine','disciples','scripture','commandBow','buyout','jet','zerup','moreShake','pushLeap','dragon','gas','belch','cigarette','beerThrow','cashRain','slam','tandem','chorus','meditate','egg','inherit','hair','sing','chick','grin','kids','sniff','fame','busy','inject','bettina','influencer','breath','sigma','perfume','hack','smoke','maniac','rage','monkey','coaching','flex','royal','slash','fakeNails','tyson','michael','lovers','coffee','pills','scalpel','money','spy','footlick','sniper','mausig','fiveMinutes','bitchLook','doner','eat','joke','spew','chair','finger','drink','jesus','fury','intro','fight','roundover','over','select']:
 if name=='lambo':
  for n in range(1,5):sound(.01,.89,65*n,230*n,.36/n)
  hit(.65,111)
 elif name in ['goenergy','headshot']:
  air(.13,.5,1580);hit(.66,166)
  if name=='goenergy':metal(.65,1150)
 elif name=='vape':air(.4,.86,2200)
 elif name=='whirl':
  for j in range(3):air(.26*j,.23,1200);hit(.22+.26*j,100)
 elif name in ['absorb','mutate','embrace','jelly']:
  sound(.05,.81,62,310 if name=='absorb' else 114,.51);air(.1,.75,720);hit(.46,132)
 elif name=='wine':
  for j in range(5):metal(.1*j,520*1.25**j)
 elif name=='disciples':
  for j in range(3):air(.29*j,.24,900);hit(.29*j+.15,115)
 elif name=='scripture':
  air(0,.42,2800);sound(.2,.8,392,147,.42)
 elif name=='commandBow':
  for j,f in enumerate([196,247,294,392]):sound(.1*j,.62,f,f,.36,.025)
  hit(.3,120)
 elif name=='buyout':
  for j in range(5):air(.09*j,.13,2680);metal(.14+j*.09,780+j*118)
 elif name=='jet':
  air(.02,.85,1200,1.1);sound(.08,.73,740,135,.38);hit(.83,103);air(.84,.6,405,1.6)
 elif name=='zerup':
  air(.22,.38,4200,1.5)
  for j in range(10):sound(.3+j*.035,.08,590+j*82,211,.45)
 elif name=='moreShake':
  for j in range(3):sound(.12+j*.17,.14,410,96,.68)
  sound(.52,.59,96,272,.47);metal(.71,580)
 elif name=='pushLeap':
  air(.12,.13,530);air(.43,.36,1410,1.3);hit(1.02,120);air(1.04,.28,310,1.5)
 elif name=='dragon':
  yell(.05,.81,[108,65,57,85],[[460,820,1700],[640,1190,2320]])
  air(.19,.97,730,2);air(.28,.65,2800)
 elif name=='gas':
  for j in range(13):sound(.18+j*.044,.09,160-j*6,42,.61);air(.19+j*.044,.07,210)
 elif name=='belch':
  yell(.19,.68,[90,67,103,57],[[490,860,1680],[700,980,2030]])
  for j in range(8):sound(.33+j*.046,.05,490-j*29,87,.43)
 elif name=='cigarette':
  air(.08,.27,4900);air(.39,.66,1550);sound(.36,.54,87,234,.47)
 elif name=='beerThrow':
  air(.14,.28,1100);hit(.4,270)
  for j in range(10):metal(.4+j*.022,1210+j*133)
 elif name=='cashRain':
  for j in range(12):air(.06*j,.15,3750);metal(.25+j*.062,700+j*82)
 elif name=='slam':
  hit(0,117);air(.025,.31,305,1.8);hit(.135,79)
 elif name=='tandem':
  for j,f in enumerate([196,247,294,392,330,294,247,220]):
   sound(.25*j,.21,f,f,.5,.018);air(.25*j+.12,.045,4100)
   if j%2==0:hit(.25*j,95)
 elif name=='chorus':
  yell(.08,1.04,[115,147,147,196,196,147],[[430,900,2300],[690,1110,2420],[380,820,2150]])
 elif name=='meditate':
  metal(.12,530);metal(.42,795);sound(0,1.43,132,132,.35,.4)
 elif name=='egg':
  hit(.27,255)
  for i in range(10):sound(.3+i*.024,.076,990-i*45,250,.43)
 elif name=='inherit':
  for i in range(6):metal(.13*i,810+i*104)
 elif name=='hair':
  for i in range(7):air(.09*i,.16,2800+i*320)
 elif name in ['sing','grin']:
  for j,f in enumerate([330,415,494,660]):
   if name=='sing':sound(j*.11,.43,f*.93,f,.43,.08)
   else:metal(j*.075,f*3)
 elif name=='chick':
  for j in range(6):hit(j*.1,180+j*13)
 elif name in ['kids','bettina']:
  for j in range(10 if name=='kids' else 6):air(j*.063,.13,400+j*83)
  if name=='bettina':metal(.12,1100)
 elif name=='busy':
  for j in range(2):
   for f in [440,480]:sound(.21*j,.21,f,f)
 elif name=='sniff':
  for j in range(2):air(.27+.27*j,.28,1690)
 elif name=='inject':
  metal(.17,1350);air(.29,.38,3400)
 elif name=='fame':
  for j,f in enumerate([220,277,330,440,554,660]):
   sound(j*.088,1.3,f,f,.38,.09);metal(.42+j*.06,f*2)
 elif name=='chair':
  yell(.025,.73,[130,214,348,392,318,175],[(410,970,2400),(860,1330,2750),(725,1420,2680)])
  for i in range(10):
   sound(i*.058,.075,410,97,.16);air(i*.058,.065,1610,.21)
  sound(.31,.28,1250,725,.09)
 elif name=='smoke':
  air(.03,.055,3600,.5);air(.11,.24,3800,.17)
  air(.36,.79,1100,.55);air(.42,.52,2960,.22)
 elif name=='fury':
  yell(0,.74,[97,154,200,176,112],[(560,960,2320),(730,1170,2450)])
  for i in range(4):air(.31+i*.107,.21,1620,.65)
 elif name=='michael':
  yell(.035,.53,[111,167,246,139],[(440,850,2250),(835,1290,2600)])
  for i in range(5):air(i*.093,.13,340,.49)
 elif name=='influencer':
  air(0,.06,5000);air(.085,.07,3800)
  for i in range(3):yell(.13+i*.057,.55,[275+i*37,493+i*25,430-i*49],[(620,1830,3100),(950,1500,3020)])
 elif name in ['sigma','flex','fiveMinutes','fight','roundover','over','intro','jesus','royal']:
  tones={'sigma':[73,110,146],'flex':[98,147,196,294],'fiveMinutes':[117,175,234,350,468],'fight':[73,146,220],'roundover':[146,110,73],'over':[146,174,220,293,440],'intro':[110,165],'jesus':[294,370,440,587,740],'royal':[392,523,659,784]}[name]
  for i,f in enumerate(tones):
   a=i*(.04 if name=='jesus' else .115)
   for ratio in [1,.994,1.5,2]:sound(a,1.42,f*ratio*.95,f*ratio,.27/ratio,.07)
  if name in ['fight','roundover','over','sigma','flex']:hit(0,142)
  else:metal(.24,tones[-1])
 elif name in ['breath','perfume']:
  for i in range(3):air(i*(.15 if name=='perfume' else .09),.39+i*.24,{'breath':610,'perfume':5500,'smoke':2300}[name])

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
 elif name=='lovers':
  for i in range(12):air(i*.052,.15,395+i*21,.4)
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
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-b:a','112k','public/audio/arena-fx-abyss.mp3'],input=np.concatenate(bank).astype('f').tobytes(),check=True)
json.dump(index,open('src/lib/foley.json','w'),indent=1)
