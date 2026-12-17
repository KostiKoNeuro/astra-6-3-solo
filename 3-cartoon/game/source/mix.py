"""Render the original foley, timed gags and orchestral edit."""
import os, subprocess
from pathlib import Path
import numpy as np, soundfile as sf
from scipy import signal
os.chdir(Path(__file__).parent)
rng=np.random.default_rng(333)
F=48000
length=39.60
N=int(F*length)
silence=lambda:np.zeros((N,2))
music=silence()
fx=silence()
reverb=silence()
score,sr=sf.read('sleigh.mp3',frames=36*F)
assert sr==F
def time(dt):return np.arange(int(dt*F))/F
def env(x,*a):return np.interp(x,a[::2],a[1::2])
def send(t,y,vol,pan=0,wet=.15):
 i=round(t*F)
 if i>N:return
 n=min(len(y),N-i)
 z=y[:n,None]*np.sqrt([1-pan,1+pan])*vol
 fx[i:i+n]+=z
 reverb[i:i+n]+=wet*z
def noise(dt,lo,hi):
 y=rng.normal(0,1,len(time(dt)))
 y=signal.sosfilt(signal.butter(2,[lo,hi],fs=F,btype='band',output='sos'),y)
 return y/np.std(y)
def wind(t,dt,vol,lo=90,hi=1550,peak=.52,pan=0,wet=.13,sharp=1):
 x=time(dt)
 a=env(x,0,0,dt*peak,1,dt,0)**sharp
 send(t,noise(dt,lo,hi)*a,vol*.86,pan,wet)
def note(t,f,dt,vol,pan=0,partials=(1,.5,2,.16,3,.11),attack=.002,damp=5,wet=.35):
 x=time(dt);y=0
 for a,b in zip(partials[::2],partials[1::2]):
  y+=b*np.sin(x*2*np.pi*f*a)*np.exp(-(damp+max(0,a-1)*.6)*x/dt)
 send(t,y*np.minimum(1,x/attack)*env(x,0,1,dt*.88,1,dt,0),vol,pan,wet)
def bell(t,f,v,pan=0,dur=1.18):
 note(t,f,dur,v,pan,[1,.78,2.001,.25,3.03,.08,4.12,.051,5.31,.043],.0012,5,.52)
def chirp(t,p,vol,pan=0,wet=.17,noiselevel=.01,attack=.045):
 dt=p[-2];x=time(dt);pitch=env(x,*p)
 phase=np.cumsum(pitch*(1+rng.normal(0,noiselevel,len(x))))*2*np.pi/F
 y=np.sin(phase)+.19*np.sin(phase*2)+.062*np.sin(phase*3)
 send(t,y*env(x,0,0,dt*attack,1,.55*dt,.75,.86*dt,.37,dt,0),vol,pan,wet)
def pop(t,f,vol=.16,pan=0,dt=.13):
 chirp(t,[0,f,.72*dt,2.7*f,dt,2.5*f],vol,pan,.24)
 wind(t,dt*.5,.14*vol,1300,6000,.05,pan)
def thump(t,volume,pan=0):
 wind(t,.21,.61*volume,92,1303,.04,pan,.22,2.8)
 wind(t,.105,.23*volume,1500,8000,.038,pan,.25,3.3)
 chirp(t,[0,265,.046,93,.17,55],volume,pan)
def swoosh(t,dt,volume,pan=0):
 wind(t,dt,volume,171,1350,.55,pan,.09,1.65)
 wind(t+.22*dt,dt*.78,volume*.35,980,6200,.57,pan,.15,2)
def surf(t,dt,v,pan=0):
 for i in [-1,1]:
  wind(t,dt,v*.71,75,810,.26,i*.62+pan,.18,1.22)
  wind(t+dt*.08,dt*.92,v*.38,630,5900,.22,i*.7+pan,.08,1.75)
def sprinkle(t,dt,v,pan=0,count=24):
 for i in range(count):
  q=rng.random()
  f=rng.uniform(370,1750)
  pop(t+dt*q,f,rng.uniform(.3,1)*v*(1-q*.62),pan+rng.uniform(-.3,.3),rng.uniform(.019,.065))
def splash(t,v,pan=0):
 wind(t,.39,v*.53,120,1160,.088,pan,.28,2.1)
 wind(t+.017,.54,v*.29,730,7600,.08,pan,.27,2.9)
 sprinkle(t,.39,v*.6,pan,40)
def tick(t,f,v,pan):
 note(t,f,.117,v,pan,(1,.61,1.71,.29,2.76,.12),.0003,8,.17)
 wind(t,.05,.23*v,2457,8912,.022,pan,.14,3)
def crack(t,pan,vol=.13):
 wind(t,.98,vol,32,312,.018,pan,.57,3.8)
 wind(t,.45,vol*.67,130,1652,.027,pan,.34,6.2)
 for j in range(27):
  wind(t+.13+rng.uniform(0,.51),rng.uniform(.01,.08),rng.random()*.27*vol,1330,8900,.051,pan+rng.uniform(-.21,.21),.21,2)
def seagull(t,pan,vol):
 chirp(t,[0,698,.08,1302,.16,1320,.236,1076,.29,1060,.47,740],vol,pan,.57,.18,.18)
 chirp(t+.56,[0,620,.11,1170,.239,782],vol*.84,pan,.52,.145,.2)
# The record winds down when he melts. Leave room around the pinch.
x=time(20.6)
pitch=env(x,0,1,19.49,1,19.66,.97,20.39,.11,20.59,.07)
idx=np.cumsum(pitch)
amp=env(x,0,.79,2.27,.79,2.48,.46,2.98,.78,4.54,.82,5.59,.77,6.77,.67,7.5,.77,8.8,.77,9.25,.58,12.76,.62,14,.64,15.3,.78,18,.77,19.5,.71,20.2,.65,20.59,0)
for j in (0,1):
 music[:len(x),j]=np.interp(idx,np.arange(len(score)),score[:,j])*amp
offset=round(F*4.16)
part=slice(round(19.87*F),round(35.24*F))
y=score[part]
x=np.arange(part.start,part.stop)/F
y*=env(x,19.87,0,19.96,.59,20.59,.77,21.5,.64,22.22,.76,27,.69,29.8,.71,33.78,.75,34.56,.66,34.88,.66,35.09,0)[:,None]
music[offset+part.start:offset+part.stop]=y
reverb[offset+part.start:offset+part.stop]+=y*env(x,20,0,34.51,0,34.66,.65)[:,None]
# Flutter, flip, slap, tug
wind(.05,3.5,.016,260,2150,.42,-.58)
swoosh(.63,.96,.048,-.51)
for a in [.95,1.21,1.64,1.92,2.11]:
 wind(a,.16,.035,760,6560,.17,-.39)
chirp(1.23,[0,490,.28,920,.45,590,.57,780,.77,1104],.047,-.43,.18,.045,.23)
swoosh(1.99,.59,.077,-.29)
thump(2.477,.246)
wind(2.467,.152,.124,948,8079,.06,0,.15,3.52)
chirp(2.48,[0,682,.04,981,.21,242,.38,170],.065)
for i in range(5):wind(3.13+i*.052,.071,.042,1100,7479,.12,.19)
pop(3.47,338,.13,.12,.159)
swoosh(3.39,.37,.045,.31)
swoosh(4.37,.41,.066)
surf(4.47,2.42,.036)
seagull(4.91,.43,.042)
bell(5.51,1175,.133,.39)
bell(5.63,1760,.087,.36)
for i,f in enumerate([784,988,1175,1568,1976]):bell(6.68+i*.084,f,.074,.08*i)
for i,f in enumerate([512,661,785]):pop(7.24+i*.32,f,.053,.35,.121)
# Clock and the wish
for j in range(5):
 tick(8.79+j,895 if j%2 else 1275,.22 if j<4 else .15,.4 if j==0 else .05)
 tick(8.82+j,555,.126,.14)
wind(11.49,2.43,.046,570,7040,.74)
for i,f in enumerate([494,588,740,880,987,1174,1480,1760]):
 bell(11.57+.15*i,f,.06,-.54+.13*i,1.4)
for i in range(2):
 note(12.785+i*.871,293.66,3.25,.21-i*.072,.18-i*.35,[.5,.57,1,.74,1.201,.21,1.5,.23,2,.47,2.74,.22,3,.13,4.16,.16,5.4,.09],.002,4,.66)
crack(12.81,-.36,.088)
crack(13.246,.51,.084)
crack(13.574,-.43,.061)
for j in range(21):bell(13.22+.055*j,[588,740,880,1176,1480,1760,2349][j%7],.042,rng.uniform(-.7,.7),.89)
swoosh(13.57,1.42,.112)
# Summer
surf(14.46,6.7,.029)
chirp(14.67,[0,1713,.16,1356,.36,788,.59,216],.087,-.13,.28,.036,.13)
thump(15.26,.172,-.18)
wind(15.26,.34,.056,830,7400,.19,-.2)
swoosh(15.35,.61,.049,-.46)
seagull(15.81,.49,.045)
bell(16.43,1479.98,.077,.27)
chirp(16.93,[0,273,.09,411,.24,1134,.33,1224],.068,-.13)
thump(17.75,.13,-.16)
swoosh(17.98,.51,.062,.35)
tick(18.394,830,.24,.06)
tick(18.423,1856,.12,-.12)
bell(18.59,1318,.151,.24)
bell(18.67,2637,.072,.24)
chirp(19.15,[0,946,.11,741,.26,374,.34,270],.075)
pop(19.65,480,.091)
# The little splash, and the very quiet space after it
surf(19.82,5.76,.027)
swoosh(19.71,.68,.043)
splash(20.147,.122,-.12)
pop(20.338,433,.121,.15)
splash(20.479,.155)
splash(20.954,.071,.29)
thump(21.107,.094,-.23)
splash(21.11,.09,-.13)
pop(21.227,248,.097,-.16,.12)
pop(21.389,547,.057,-.13,.14)
# Crab footsteps, suspicious looks, pinch
for j in range(15):
 tick(21.6+j*.062,717+(j%2)*295+rng.uniform(0,180),.103,.68-.021*j)
 if not j%3:note(21.6+j*.062,[294,370,440,587,740][j//3],.18,.099,.44)
tick(22.56,691,.105,.44)
chirp(22.57,[0,533,.12,938,.203,961],.047,.43,.24,.012,.18)
note(22.89,196,.49,.096,.13,(1,.94,2,.22,3,.24,5,.17))
tick(23.368,1150,.169,.19)
tick(23.39,755,.211,.19)
splash(23.415,.065,.12)
chirp(23.51,[0,360,.11,831,.23,493,.37,295],.089,.23)
pop(23.733,788,.062,.41)
tick(24.27,993,.14,.28)
surf(24.21,2.58,.085)
splash(25.026,.19,.43)
splash(25.257,.13,.07)
swoosh(25.41,1.43,.079,-.16)
surf(25.73,2.27,.1)
sprinkle(26.46,1.36,.068,count=25)
for a in [27.02,27.37,27.58,27.74]:pop(a,rng.uniform(218,424),.083,-.14)
surf(27.52,3.09,.106)
wind(27.78,1.61,.062,48,457,.43)
splash(28.243,.129,-.12)
for i,f in enumerate([523,659,784,1046,1318]):bell(28.58+i*.09,f,.083,.1*i-.32)
surf(29.59,5.43,.042)
splash(30.328,.131,.39)
chirp(30.32,[0,389,.31,1175,.49,1317,.72,1102],.078,.38)
pop(31.549,284,.134,.33)
splash(31.55,.062,.34)
chirp(32.99,[0,271,.13,352,.27,892,.53,1414],.066,.38)
swoosh(33.23,.87,.042,.31)
swoosh(34.19,.56,.051,.33)
splash(34.614,.129,.32)
tick(34.74,1166,.16,.4)
bell(35.19,1320,.142,.33)
bell(35.295,1976,.089,.36)
surf(34.57,4.67,.038)
for i,a in enumerate([31.53,32.05,32.85,34.57,34.84,35.38,36.41,36.78,37.47,37.84,38.32,38.76]):
 crack(a,.62 if i%2==0 else -.51,.077 if i%3==0 else .059)
for i,f in enumerate([588,784,988]):pop(36.175+i*.24,f,.078,.26,.146)
bell(37.725,1174,.102,-.13)
bell(37.83,1760,.066,-.12)
for f in [587.33,880,1174.66,1760]:
 bell(38.832,f,.071,0,1.44)
note(38.82,73.42,1.04,.092,0,[1,1,2,.44,3,.15,4,.10],.021,3,.47)
# Diffuse stereo room tail
for j in [0,1]:
 h=noise(1.73,272,8080)*np.exp(-time(1.73)*4.9)
 h[:int(F*.026)]=0
 h/=np.linalg.norm(h)
 fx[:,j]+=signal.fftconvolve(reverb[:,j]*.75+.25*reverb[:,1-j],h)[:N]*.74
out=music+fx
out=signal.sosfilt(signal.butter(2,33,'high',fs=F,output='sos'),out,axis=0)
out=.944*np.tanh(out*1.56)*env(time(length),0,0,.012,1,39.39,1,39.599,0)[:,None]
print('RMS',np.std(out),'peak',abs(out).max())
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(F),'-ac','2','-i','pipe:0','-b:a','192k','score.mp3'],input=out.astype('<f4').tobytes(),check=True)

