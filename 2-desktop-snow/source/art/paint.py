"""Optional asset source. Run with Python 3, Pillow and NumPy from the project root."""
from pathlib import Path
import math as m
import random as rand
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
root = Path(__file__).resolve().parent
pi = m.pi
def rgba(size):
    return Image.new("RGBA", (size,size))
def blend(im,layer,blur=0):
    im.alpha_composite(layer.filter(ImageFilter.GaussianBlur(blur)) if blur else layer)
def flake(sz,kind):
    s=sz*3
    im=rgba(s)
    g=ImageDraw.Draw(im)
    c=s/2
    R=.394*s
    def line(x,y,u,v,w):
        def pt(j,k):
            return (c+R*(j*dx+k*dy), c+R*(j*dy-k*dx))
        g.line((pt(x,y),pt(u,v)),(255,255,255,255),int(w*R+0.5))
        for a,b in (pt(x,y),pt(u,v)):
            r=w*R/2
            g.ellipse((a-r,b-r,a+r,b+r),'white')
    for i in range(6):
        dx,dy=m.sin(i*pi/3),-m.cos(i*pi/3)
        w=[.133,.074,.097,.095,.11,.063][kind]
        line(0,0,1,0,w)
        for q in (-1,1):
            if kind==0:
                line(.49,0,.72,q*.237,.112)
            elif kind==1:
                line(.52,0,.8,q*.222,.066)
                line(.71,0,.91,q*.154,.056)
                line(.44,0,.18,q*.23,.066)
            elif kind==2:
                line(.58,0,.77,q*.233,.09)
                line(.28,0,.27,q*.155,.064)
            elif kind==3:
                line(.4,0,.683,q*.248,.069)
                line(.69,0,.85,q*.146,.073)
                line(.17,0,.25,q*.143,.083)
            elif kind==4:
                line(.48,0,.76,q*.262,.108)
                line(.245,0,.194,q*.112,.071)
            else:
                line(.44,0,.71,q*.22,.067)
                line(.655,0,.875,q*.166,.058)
                line(.3,0,.24,q*.138,.048)
                line(.71,q*.22,.756,q*.262,.093)
                line(.946,0,1,0,.105)
    return im.resize((sz,sz),Image.Resampling.LANCZOS)
def tinted(img,color):
    r=Image.new("RGBA",img.size,color[:3])
    r.putalpha(img.getchannel('A').point(lambda v:v*color[3]/255))
    return r
def halo(img):
    sz=img.width
    out=rgba(sz)
    blend(out,tinted(img.filter(ImageFilter.MaxFilter(7)),(21,59,117,185)),sz*.054)
    blend(out,tinted(img,(47,113,177,227)),sz*.019)
    blend(out,tinted(img,(194,244,255,252)),sz*.010)
    blend(out,img)
    return out
def icons():
    ims=[]
    for size in (16,20,24,32,40,48,64,96,128,256):
        sz=512
        y,x=np.mgrid[:sz,:sz]/sz
        rim=np.clip(1-1.9*np.hypot(x-.63,y-.12),0,1)
        data=np.dstack((22+rim*8+y*9,53+rim*125+(1-y)*24,128+rim*84+(1-y)*40))
        img=Image.fromarray(data.astype('uint8')).convert('RGBA')
        a=Image.new('L',img.size)
        ImageDraw.Draw(a).rounded_rectangle((5,5,506,506),radius=132,fill=255)
        img.putalpha(a)
        g=ImageDraw.Draw(img)
        g.rounded_rectangle((8,8,503,503),radius=129,width=15 if size<=20 else 9,outline='#72d3ff')
        f=flake(sz,0 if size<32 else 4)
        if size<32:
            f=f.filter(ImageFilter.MaxFilter(9))
        blend(img,tinted(f,(3,41,100,200)),12)
        blend(img,f)
        if size>=32:
            for cx,cy,r in ((128,102,13),(399,389,8),(82,265,8),(434,221,6),(151,425,5),(365,90,7)):
                g.ellipse((cx-r,cy-r,cx+r,cy+r),'#a7f3ff')
        ims.append(img.resize((size,size),Image.Resampling.LANCZOS))
    ims[-1].save(root/'snow.ico',append_images=ims[:-1],sizes=[v.size for v in ims])
    ims[-1].save(root/'logo.png')
def sprites():
    atlas=Image.new("RGBA",(1024,256))
    for i in range(6):
        atlas.paste(halo(flake(128,i)),(i*128,0))
    for i in range(4):
        s=256
        y,x=np.mgrid[-1:1:complex(s),-1:1:complex(s)]
        r=np.hypot(x,y)
        a=[np.clip((.565-r)*20,0,1), np.clip((.58-r)*3.2,0,1)**.6, np.exp(-r*r*5.8), np.clip(1-r,0,1)**2][i]
        im=rgba(s)
        im.paste('white',(0,0,s,s))
        im.putalpha(Image.fromarray((a*255).astype('uint8')))
        if i<2:
            lit=halo(im)
            im=rgba(s)
            blend(im,tinted(lit.filter(ImageFilter.MaxFilter(15)),(26,74,139,165)),19)
            blend(im,lit)
        atlas.paste(im.resize((128,128),Image.Resampling.LANCZOS),(i*128,128))
    for i in range(2):
        s=256
        im=rgba(s)
        y,x=np.mgrid[-1:1:complex(s),-1:1:complex(s)]
        r=np.hypot(x,y)
        a=np.exp(-r*r*6)*.55
        im.paste((129,219,255),(0,0,s,s))
        im.putalpha(Image.fromarray((a*255).astype('uint8')))
        alpha=np.maximum(np.exp(-18*r*r),np.clip(1-(abs(x)**.46+abs(y*(1.4 if i else .8))**.46),0,1)**.5*1.65)
        core=Image.new('RGBA',(s,s),'white')
        core.putalpha(Image.fromarray((np.minimum(alpha,1)*255).astype('uint8')))
        blend(im,core)
        atlas.paste(im.resize((128,128),Image.Resampling.LANCZOS),((i+4)*128,128))
    for k in range(4):
        r=rand.Random(k+3)
        sz=384
        y,x=np.mgrid[-1:1:complex(sz),-1:1:complex(sz)]
        v=.3+.7*(y+1)/2
        offset=sum(.063*np.cos(x*r.uniform(2,13)+r.uniform(-6,6)) for _ in range(3))
        edge=np.power(np.abs(x),2.6)+np.power(np.abs(y-offset),2.45)+.048*np.cos(y*14+k)
        alpha=np.clip((.54-edge)*63,0,1)
        col=np.clip((y-offset+.05)*1.7,0,1)
        img=Image.fromarray(np.dstack((249-114*col,254-64*col,255-17*col,alpha*255)).astype('uint8'))
        chunk=rgba(sz)
        blend(chunk,tinted(img,(25,65,122,137)),sz*.033)
        blend(chunk,img)
        atlas.paste(chunk.resize((128,128),Image.Resampling.LANCZOS),(768+128*(k%2),128*(k//2)))
    return atlas