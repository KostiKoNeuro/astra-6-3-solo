from desktop import *
import sys
import numpy as np
p=None
exe='checks/Probe.exe' if '--dev' in sys.argv else 'Snowlight.exe'
def bar(cls):
    h=u.FindWindowW(cls,None)
    r=wt.RECT()
    assert h and u.GetWindowRect(h,c.byref(r))
    return r
def band(win,r,name):
    x=r.left+65
    y=r.top
    w=826
    for x1 in range(x,x+w,10):
        for y1 in [y-135,y-40,y-1]:
            same(win,x1,y1)
    image=grab((x,y-136,w,144))
    image.save("checks/"+name+".png")
    a=np.array(image)[:136,:,0]
    col=(a>175).sum(0)
    print(name,'mean height',round(col.mean(),2),'total pixels',col.sum())
    return col.mean()
def shut():
    tr=u.FindWindowW(None,"Snowlight tray")
    pid=wt.DWORD()
    u.GetWindowThreadProcessId(tr,c.byref(pid))
    assert p.pid==pid.value
    u.PostMessageW(tr,16,0,0)
    p.wait(3)
try:
    a,b=bar("Shell_TrayWnd"),bar("Shell_SecondaryTrayWnd")
    def background(r,c):
        return make((r.left+36,r.top-255,924,255),c,'Snowlight - taskbar',plain=True)
    back=background(a,'#122440')
    left=background(b,'#6a87a6')
    hold(.3)
    p=subprocess.Popen([exe])
    hold(.95)
    h=band(back,a,"bar_start")
    hold(6)
    h2=band(back,a,"bar_growing")
    hl=band(left,b,"left")
    assert h2>h+2 and hl>6
    hold(2.77)
    band(back,a,"snowman")
    hold(2.18)
    band(back,a,"bar_late")
    for x in range(a.left+159,a.left+565,9):
        u.SetCursorPos(x,a.top-11)
        hold(.011)
    band(back,a,"brush")
    hold(3.5)
    band(back,a,"after")
    shut()
finally: finish(p)