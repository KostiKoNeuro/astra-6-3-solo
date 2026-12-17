"""Hand-painted vector landscape and the small visitor on the taskbar."""
from PIL import Image,ImageDraw,ImageFilter
import math as m, random as rng
import numpy as np
from pathlib import Path
out=Path(__file__).resolve().parent
S=5
def new(w,h):
    global pic,g
    pic=Image.new("RGBA",(w*S,h*S))
    g=ImageDraw.Draw(pic)
def points(xy): return [(round(x*S),round(y*S)) for x,y in xy]
def path(xy,col):g.polygon(points(xy),fill=col)
def line(xy,col,w=.6):g.line(points(xy),fill=col,width=max(1,int(w*S)),joint='curve')
def oval(x,y,r,c,ry=None):
    if ry==None:ry=r
    g.ellipse(points([(x-r,y-ry),(x+r,y+ry)]),fill=c)
def box(x,y,l,h,c):g.rectangle(points([(x,y),(x+l,y+h)]),fill=c)
def glow(x,y,r,color,strength,aspect=1):
    a=Image.new('RGBA',pic.size)
    h=r*aspect
    ImageDraw.Draw(a).ellipse(points([(x-r,y-h),(x+r,y+h)]),fill=(*color,strength))
    pic.alpha_composite(a.filter(ImageFilter.GaussianBlur(S*r*.8)))
def pine(x,y,h,color,lit=False):
    width=.21*h*rng.uniform(.76,1.13)
    line([(x,y-h),(x,y)],color,max(.32,h/28))
    for k in range(9):
        v=(k+1)/10
        w=width*(.25+.75*v)
        Y=y-h+h*.88*v
        path([(x-w,Y+.05*h),(x,Y-.21*h),(x+w,Y+.05*h)],color)
        for d in [-1,1]:
            w*=rng.uniform(.91,1.1)
            tip=x+w*d
            path([(x,Y-.18*h),(tip,Y+.032*h),(tip+d*w*.16,Y+.094*h),(x,Y+.036*h)],color)
            if lit:
                path([(x,Y-.135*h),(tip,Y+.032*h),(tip+d*w*.23,Y+.065*h),(tip,Y+.064*h),(x,Y-.047*h)],lit)
def night():
    rng.seed(371)
    W,H=272,116
    new(W,H)
    y,x=np.mgrid[:H*S,:W*S]/S
    dawn=np.clip(1.32-np.hypot((x-203)/134,(y-81)/91),0,1)
    arc=18+18*np.cos(x*.021-2)+5*np.cos(x*.091)
    aurora=np.exp(-np.abs(y-arc)/13)*np.exp(-((x-161)/41)**2)*(1+.09*np.cos(x*1.6))
    bg=np.dstack([18+48*dawn+3*aurora,35+100*dawn+49*aurora,67+124*dawn+38*aurora])
    pic.paste(Image.fromarray(bg.clip(0,255).astype('uint8')))
    for i in range(108):
        X,Y=rng.random()*W,rng.random()*85
        if X<126 and Y<66:continue
        r=rng.uniform(.13,.72)
        oval(X,Y,r,'#d9fcff')
        if r>.674:
            line([(X,Y-1.88),(X,Y+1.88)],'#dafcff',.32)
            line([(X-1.5,Y),(X+1.5,Y)],'#dafcff',.29)
    glow(212,28,16,(167,236,255),198)
    glow(212,28,11,(232,252,255),231)
    oval(212,28,10,'#fffbe4')
    for x1,y1 in [(218,26),(217,29),(207,33),(213,21)]:oval(x1,y1,1.3,'#fff6d8')
    for i in range(3):
        col=['#7299cd','#466ca3','#325687'][i]
        lit=['#cbebff','#93bef1','#6e9bd2'][i]
        for j in range(7):
            x0=j*48+rng.uniform(-10,16)
            y0=rng.uniform(43,66)+i*12+max(0,132-x0)*.17
            w=rng.randint(34,67)
            path([(x0-w,106),(x0,y0),(x0+w,106)],col)
            path([(x0-w,106),(x0,y0),(x0-4,y0+11),(x0-10,y0+15),(x0-9,y0+18),(x0-25,106)],lit)
            path([(x0,y0),(x0+w*.45,y0+(106-y0)*.45),(x0+4,y0+7),(x0+3,y0+10)],lit)
    for k in range(2):
        col=['#254874','#162e55'][k]
        for i in range(96):
            x=rng.random()*272
            y=89-5*m.cos(x*.04)+9*k
            pine(x,y,rng.uniform(10,26),col)
    path([(0,80),(55,86),(102,96),(159,90),(218,79),(272,85),(272,116),(0,116)],'#7ca9de')
    path([(0,80),(55,86),(102,96),(162,90),(209,84),(226,86),(136,106),(0,102)],'#c3eaff')
    # The cabin
    glow(196,80,17,(255,187,97),86)
    for x,h in [(241,43),(224,28),(149,22),(140,27),(165,33)]:
        pine(x,88,h,'#173157','#6093c9')
    path([(174,86),(174,68),(188,55),(202,68),(202,86)],'#5e3641')
    box(202,68,15,16,'#32243b')
    for y in (71,74,77,80,83):
        line([(175,y),(201,y)],'#774448',.74)
    box(204,54,4,9,'#442f46')
    box(203,53,6,2,'#bbe4ff')
    for j in range(6):
        glow(206+j*1.25,50-j*2,1.66+j*.41,(231,245,255),113-14*j)
    path([(188,55),(203,72),(222,70),(210,55)],'#203455')
    path([(188,55),(203,69),(222,68),(210,55)],'#a3d8ff')
    line([(171,72),(188,54),(202,70),(222,69)],'#f5ffff',2.4)
    line([(188,54),(210,54),(222,68)],'#d8f6ff',1.9)
    line([(173,71),(188,56),(201,71)],'#b35841',1.3)
    for X,Y,r in [(181,77,3.6),(195,77,3.4),(188,65,1.93),(210,77,2.78)]:
        glow(X,Y,r*1.55,(255,133,36),223)
        box(X-r,Y-r,r*2,r*2,'#ffbc5c')
        box(X-r+.5,Y-r+.6,r*2-1,r*2-1.2,'#fff7ab')
        line([(X-r,Y),(X+r,Y)],'#b36849',.58)
        line([(X,Y-r),(X,Y+r)],'#b36849',.63)
    path([(74,102),(134,93),(186,84),(224,82),(272,93),(272,116),(0,116)],'#83afdc')
    path([(103,102),(132,94),(188,84),(206,83),(226,82),(185,87),(154,95)],'#eefbff')
    glow(190,86,7,(255,189,106),105,.35)
    for X,Y,h in [(7,101,50),(26,104,36),(43,101,25),(59,102,32),(158,101,33),(233,104,38),(255,100,68),(269,109,53)]:
        pine(X,Y,h,'#0c2041','#6094cd')
    for i in range(37):
        X=rng.uniform(0,272)
        pine(X,113,15+13*m.cos(X*.025)**2,'#101d34')
    path([(0,91),(66,99),(128,108),(174,104),(232,99),(272,86),(272,116),(0,116)],'#101d34')
    pic.resize((816,348),Image.Resampling.LANCZOS).save(out/'night.png')
def visitor(frame):
    new(48,48)
    # Waving arm and wool mittens.
    angle=[.48,-.16,-.74,-1.16,.48][frame]
    X,Y=31+10*m.cos(angle),31+10*m.sin(angle)
    path([(13,31),(6,28),(6,32),(14,35)],'#42304d')
    line([(30,31),(X,Y)],'#482f45',2.8)
    def mitten(x,y):
        oval(x,y,3.93,'#501e39',4.16)
        oval(x,y-.18,3.52,'#da2340',3.8)
        oval(x-.54,y-1.72,2.22,'#ff5e54',1.3)
        oval(x-2.8,y+.74,1.66,'#c62b39')
        oval(x-2.75,y+.4,1.25,'#fa4341')
    mitten(X,Y)
    # Plump snowballs
    oval(21,42,15,'#70a5d4',3)
    oval(21,34,12.5,'#437cae',10.5)
    oval(21,34,11.88,'#bfe3fa',9.96)
    oval(21.9,32.6,10.3,'#f1fdff',9.1)
    oval(24,29.6,7,'white',5.9)
    for yy in [34,39]:
        oval(24.6,yy,1.38,'#173253')
        oval(25.1,yy-.6,.47,'#9cceff')
    # Long knitted scarf
    path([(10,25),(14,26),(10,40),(2,38),(8,33)],'#b71e39')
    path([(10,26),(14,27),(9,38),(3,37),(9,32)],'#ec2640')
    line([(6,34),(10,36)],'#ffcb6e',1.6)
    mitten(7.5,30.5)
    oval(21.6,26,12,'#9e1d39',5.33)
    oval(21.6,25.2,12.2,'#f3313a',4.82)
    line([(13,27),(16,28),(23,29),(29,28)],'#ff7a48',1.05)
    # Face
    oval(22,18.7,11.6,'#4590be',8.94)
    oval(22,18.9,11.15,'#d3efff',8.42)
    oval(23.2,18,9.45,'#fff',7.78)
    oval(16.4,21.6,2.1,'#ffbaa7',1.1)
    oval(31.1,20.7,1.6,'#ffbaa7',1.08)
    for x,y in [(20,19.4),(29,18.7)]:
        if frame==4:
            line([(x-1,y),(x+1,y)],'#14284b',1.2)
        else:
            oval(x,y,1.34,'#122a45',1.83)
            oval(x+.35,y-.54,.46,'white')
    line([(22,23.1),(23,24.1),(25,24.4),(27.5,23.1)],'#1e3852',.91)
    path([(24.9,19),(33,20.39),(25,22.7)],'#ee651b')
    path([(25,19),(33,20.39),(24.6,21.2)],'#ffb239')
    # Slouchy, tilted navy cap, ribbed brim and pom.
    oval(20.2,9.48,10.46,'#112b52',5.95)
    oval(20.4,9.2,9.54,'#1260a0',4.66)
    for x in range(12,30,4):
        line([(16+(x-15)*.46,5.2),(x,12)],'#227fc2',1.16)
    line([(11,11.8),(18,9.1),(25,8),(30,8)],'#f65836',1.47)
    path([(8.6,13.1),(15,10.6),(23,9.4),(30,9.4),(33.2,10.1),(34,14.7),(25,14.9),(15,16.3),(9,18.2)],'#112645')
    path([(9,13.6),(15,11.4),(23,10.3),(30,10),(32.6,10.6),(33.3,13.8),(25,14),(15,15.5),(9.4,17.3)],'#1f518b')
    for x in range(11,33,3):
        y=.009*(x-30)**2
        line([(x,y+10.7),(x+.37,y+13.8)],'#287bb6',1.09)
    oval(14.38,4.87,4.02,'#b9e3ff')
    oval(14.51,4.1,3.46,'white')
    # A soft silhouette for white or very bright backgrounds.
    shadow=Image.new("RGBA",pic.size,'#214373')
    shadow.putalpha(pic.getchannel("A").filter(ImageFilter.GaussianBlur(S*1.4)).point(lambda v:v*.57))
    shadow.alpha_composite(pic)
    return shadow.resize((192,192),Image.Resampling.LANCZOS)
if __name__=="__main__":
    night()
    from paint import icons,sprites
    icons()
    atlas=Image.new('RGBA',(1024,512))
    atlas.paste(sprites())
    for i in range(5):atlas.paste(visitor(i),(i*192,280))
    atlas.save(out/'light.png')