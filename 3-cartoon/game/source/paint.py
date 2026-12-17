# Prepare the layered illustrations and soft granular snow shading.
from pathlib import Path
from PIL import Image,ImageFilter,ImageEnhance
import numpy as np
import os
os.chdir(Path(__file__).parent)
np.random.seed(7)
for f in ['village','beach','dusk','cap']:
 im=Image.open(f+'.png')
 if f=='cap':
  im=im.resize((920,920),Image.Resampling.LANCZOS)
  im=Image.blend(im,im.filter(ImageFilter.GaussianBlur(2)),.42)
 im.save(f+'.webp',quality=94,method=6)
def noise(n,size=900):
 arr=np.random.normal(0,1,(n,n)).astype(np.float32)
 return np.asarray(Image.fromarray(arr).resize((size,size),Image.Resampling.BICUBIC))
def cl(x):
 return np.clip(x,0,1)
y,x=np.mgrid[-1.02:1.02:900j,-1.02:1.02:900j]
r=np.hypot(x,y)
h=noise(55)*.004+noise(200)*.002+noise(700)*.002
r+=h
z=np.sqrt(cl(1-r*r))
for day in [0,1]:
 base=np.array([248,254,255]) if not day else np.array([255,253,234])
 mid=np.array([188,222,252]) if not day else np.array([183,227,249])
 shadow=np.array([112,148,218]) if not day else np.array([103,175,219])
 amb=np.array([255,225,166])
 shade=-.48*x-.68*y+.6*z+h*3+.015*noise(18)
 a=cl((shade+.24)*1.44)
 b=cl((shade+.55)*2.1)
 a=a*a*(3-2*a)
 b=b*b*(3-2*b)
 def blend(rgb,c,u):
  return rgb+(c-rgb)*u[:,:,None]
 c=blend(blend(shadow,mid,b),base,a)
 c=blend(c,[214,233,255],cl(.85-z*1.7)**1.6)
 c=blend(c,amb,cl(1-z*1.65)*cl(.28-x-y*.22))
 c=blend(c,[255,255,255],cl(1.12-2.2*z)*.82)
 tex=noise(350)*3+noise(780)*4+noise(75)*2
 c+=tex[:,:,None]
 c+=(cl((noise(240)-1.62)*1.4)*24)[:,:,None]
 m=np.dstack((np.clip(c,0,255),cl((1-r)*400)*255))
 Image.fromarray(m.astype(np.uint8)).save('snow%d.webp'%day,quality=93)
tex=np.uint8(np.clip(noise(512,512)*25+128,0,255))
Image.fromarray(tex).save('grain.webp',quality=80)

Image.open('village.png').convert('RGB').resize((800,450)).filter(ImageFilter.GaussianBlur(3.6)).save('soft.webp',quality=88)
