from desktop import *
import sys, numpy as np
p=None
exe='checks/Probe.exe' if '--dev' in sys.argv else 'Snowlight.exe'
class TrayId(c.Structure):_fields_=[('size',wt.DWORD),('hwnd',wt.HWND),('id',wt.UINT),('guid',c.c_ubyte*16)]
class Menu: pass
def lookup():
    h=u.FindWindowW(None,'Snowlight tray')
    pid=wt.DWORD()
    u.GetWindowThreadProcessId(h,c.byref(pid))
    assert pid.value==p.pid
    ident=TrayId(c.sizeof(TrayId),h,1)
    r=wt.RECT()
    result=c.windll.shell32.Shell_NotifyIconGetRect(c.byref(ident),c.byref(r))
    print("icon registered",result,r.right-r.left,r.bottom-r.top)
    return h
def menu_click(x,y,kind=0x7b):
    anchor=(x&65535)|((y&65535)<<16)
    u.PostMessageW(tray,0x8001,anchor,(1<<16)|kind)
    hold(.27)
    panel.id=u.FindWindowW(None,'Snowlight menu')
    pid=wt.DWORD()
    u.GetWindowThreadProcessId(panel.id,c.byref(pid))
    assert pid.value==p.pid and u.IsWindowVisible(panel.id)
    r=wt.RECT()
    u.GetWindowRect(panel.id,c.byref(r))
    panel.x,panel.y=r.left+12,r.top+12
    print("menu",r.right-r.left,r.bottom-r.top,"focus",u.GetForegroundWindow()==back.id)
    assert u.GetForegroundWindow()==back.id
def hit(i):
    click(panel,panel.x+84,panel.y+[131,173,226][i])
    hold(.13)
    if i!=2:
        assert u.GetForegroundWindow()==back.id and u.IsWindowVisible(panel.id)
def shot(name):
    snap((panel.x-18,panel.y-18,308,292),[back,panel],name)
def rate(name):
    img=snap((180,425,640,440),[back],name)
    a=np.array(img)
    v=np.sum(a[:,:,0]>80)
    print(name,v)
    return v
try:
    panel=Menu()
    back=make((129,184,1120,736),'#203957','Snowlight - controls')
    click(back,609,518)
    assert u.GetForegroundWindow()==back.id
    p=subprocess.Popen([exe])
    hold(1.12)
    tray=lookup()
    menu_click(1017,741)
    shot("steady")
    hit(0); hit(0)
    shot("more")
    click(back,752,475)
    hold(2.28)
    assert not u.IsWindowVisible(panel.id)
    high=rate("heavy")
    menu_click(1017,741,0x400)
    for i in range(4): hit(1)
    shot("less")
    click(back,712,475)
    hold(2.25)
    low=rate("dust")
    assert high>2*low
    menu_click(1017,741)
    hit(2)
    print('tray exit',p.wait(3))
    assert not u.IsWindow(tray) and not u.IsWindow(panel.id)
finally:finish(p)