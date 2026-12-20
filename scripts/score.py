"""Original TekMe loops. Requires numpy, scipy, libfluidsynth, TimGM6mb and ffmpeg."""
import ctypes as C, numpy as np, subprocess
from scipy import signal
F=C.CDLL('libfluidsynth.so.3')
P=C.c_void_p
F.new_fluid_settings.restype=F.new_fluid_synth.restype=P
R=44100
rng=np.random.default_rng(42)
def wave(d):return np.arange(int(d*R))/R
def noise(t,f):
 return signal.sosfilt(signal.butter(2,f,fs=R,btype='high',output='sos'),rng.normal(size=len(t)))
def render(fight):
 b=60/(150 if fight else 102)
 bars=40 if fight else 32
 n=round(b*4*bars*R)
 events=[]
 drums=np.zeros(n)
 synth=np.zeros(n)
 def mix(bus,start,data):
  i=round(start*b*R)%n
  a=min(n-i,len(data));bus[i:i+a]+=data[:a];bus[:len(data)-a]+=data[a:]
 def note(start,c,key,length,v):
  events.extend([(round(start*b*R),c,key,v),(round((start+length)*b*R),c,key,0)])
 for bar in range(bars):
  j=bar%8
  pos=bar*4
  heavy=bar//8 in ([0,1,3,4] if fight else [1,3])
  root=([38,38,34,36,38,41,34,33] if fight else [36,32,39,34,36,32,29,31])[j]
  minor=root in ([38] if fight else [36,29])
  tri=[root+12,root+15+int(not minor),root+19,root+26]
  for k in tri:note(pos,0,k,3.98,78 if heavy else 65)
  if bar>=8:
   for k in tri[:3]:note(pos,1,k+12,3.85,56)
  motif=([74,77,81,84,82,81,77,76] if fight else [75,79,82,77,79,75,72,71])
  if bar//8 in [1,3,4] or not fight:
   for offset,key,d in [(0,motif[j],2.42),(2.5,motif[(j+1)%8],.44),(3,motif[j]-5, .92)]:
    note(pos+offset,2 if heavy else 5,key-12,d,103)
    if heavy:note(pos+offset,3,key,d,77)
  for i in range(16):
   at=pos+i/4
   if i%2==0 or heavy and i in (3,11,15):
    key=tri[[0,2,1,2,0,1,3,2][i//2]]
    note(at,4 if fight else 5,key+12,.18 if fight else .39,83 if i%4==0 else 61)
   if i in (0,6,10,12) and heavy:
    for key in [root,root+7]:note(at,6,key,.42,93)
   if (i%2==0 or i in [3,11,15]) and heavy:
    t=wave(.16 if i%4==2 else .06)
    mix(drums,at,.065*noise(t,8000)*np.exp(-t*(23 if i%4==2 else 62)))
   if i in ([0,4,8,12,14] if fight and heavy else [0,6,10] if heavy else [0,10]):
    t=wave(.48)
    mix(drums,at,.88*np.sin(6.283*(49*t+2.7*(1-np.exp(-43*t))))*np.exp(-9*t)+.18*noise(t,2000)*np.exp(-210*t))
    note(at,9,36,.2,119)
   if i in ([4,12] if heavy else [8]) or j==7 and i>=13:
    t=wave(.28)
    mix(drums,at,(.33*noise(t,1300)+.41*np.sin(6.283*(176*t+.8*(1-np.exp(-75*t)))))*np.exp(-17*t))
    note(at,9,40,.23,118)
   if i%2==0:
    t=wave(b*(.475 if heavy else .5))
    f=440*2**((root-81)/12)
    ph=6.283*t*f
    env=np.minimum(t*220,1)*np.minimum(1,(t[-1]-t)*120)*(.42 if i%4==0 else 1)
    bass=np.sin(ph)+.53*np.sin(2*ph)+.23*np.sin(3*ph)
    mix(synth,at,env*(.35*bass+(.16 if heavy else .05)*np.tanh(4*np.sin(ph*2+.9*np.sin(4*ph)))))
  if j==0:note(pos,9,49,.6,105)
  if j==7:
   t=wave(b*4);mix(synth,pos,.15*noise(t,4500)*(t/t[-1])**3)
   for i in range(6):note(pos+2+i/3,9,[48,47,45,43,41,41][i],.23,91+i*6)
 settings=P(F.new_fluid_settings());s=P(F.new_fluid_synth(settings))
 assert F.fluid_synth_sfload(s,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)>=0
 for c,program in enumerate([48,52,61,40,45,0,30]):F.fluid_synth_program_change(s,c,program)
 out=np.zeros((n+R*3,2),np.float32);i=0
 for end,c,key,v in sorted(events+[(len(out),0,0,0)]):
  ptr=P(out.ctypes.data+i*8)
  if end>i:F.fluid_synth_write_float(s,end-i,ptr,0,2,ptr,1,2)
  i=end
  if v:F.fluid_synth_noteon(s,c,key,v)
  else:F.fluid_synth_noteoff(s,c,key)
 F.delete_fluid_synth(s);F.delete_fluid_settings(settings)
 out[:len(out)-n]+=out[n:];out=out[:n]
 for ch in range(2):
  a=out[:,ch].copy()
  for delay,g in [(b*(.75 if ch else .5),.19),(b*1.5,.09),(.039+.013*ch,.14)]:out[:,ch]+=np.roll(a,int(R*delay))*g
 out*=.155/np.std(out)
 out+=((drums+synth)*.64)[:,None]
 out=np.tanh(out*1.75)*(.29 if fight else .36)
 name='iron-rush' if fight else 'nightfall'
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-','-b:a','160k','public/audio/'+name+'.mp3'],input=out.astype('f').tobytes(),check=True)
for fight in (False,True):render(fight)
