from desktop import *
import sys
import numpy as np
p=None
exe='checks/Probe.exe' if '--dev' in sys.argv else 'Snowlight.exe'
def trayclose():
    tr=u.FindWindowW(None,"Snowlight tray")
    pid=wt.DWORD()
    u.GetWindowThreadProcessId(tr,c.byref(pid))
    assert p.pid==pid.value
    u.PostMessageW(tr,16,0,0)
    p.wait(3)
def save(name):
    return snap((-562,135,1240,673),windows,name)
def measure(win,x,y,w):
    for j in range(x,x+w,15): same(win,j,y-15)
    a=np.array(grab((x,y-55,w,55)))[:,:,0]
    return round((a>175).sum()/w,2)
def strip(name,s):
    return snap((227,0,900,405),[s],name)
try:
    back=make((-603,70,1330,796),'#203957','Snowlight - background')
    basewin=make((-423,583,948,216),'#fafafa','Lower window')
    win=make((-477,292,461,273),'#22395d','Upper window')
    windows=[back,basewin,win]
    clicks=[]
    win.bind("<Button-1>",lambda e: clicks.append(1))
    hold(.44)
    click(back,-530,181)
    basewin.lift()
    win.lift()
    hold(.27)
    click(win,-301,501)
    assert len(clicks)>0 and u.GetForegroundWindow()==win.id
    p=subprocess.Popen([exe])
    hold(3.8)
    save('leftmonitor')
    assert u.GetForegroundWindow()==win.id
    H=measure(back,-450,292,407)
    for i in range(55):
        move(win,-477+5*i,292,461,273)
        hold(.014)
    hold(.43)
    save("across")
    cross=measure(back,-181,292,370)
    print("cross-monitor height",H,cross,flush=True)
    assert H>4 and cross>=H-1
    for y in (245,164,237,326,435,342,236,292):
        move(win,-207,y,461,273)
        hold(.059)
    hold(.13)
    save("vertical")
    print("shaken",measure(back,-181,292,370))
    assert measure(back,-181,292,370)<2
    move(win,-310,292,761,238)
    hold(7)
    save("recovered")
    click(win,-10,430)
    assert len(clicks)==2
    # Focus on the lower frame so it stays in front after the close.
    click(basewin,163,654)
    assert u.GetForegroundWindow()==basewin.id
    h1=measure(back,-248,583,625)
    win.destroy()
    windows.remove(win)
    hold(.44)
    save("pieces")
    hold(.59)
    h2=measure(back,-248,583,625)
    save("landed")
    print("snow deposited",h1,h2,"focus preserved",u.GetForegroundWindow()==basewin.id,flush=True)
    assert h2>h1+.5
    single=make((310,90,997,636),'#f9f9f9','Snowlight - bright')
    single.lift()
    hold(.25)
    u.ShowWindow(single.id,3)
    hold(2)
    strip("maximized",single)
    print("maximized",u.IsZoomed(single.id),flush=True)
    trayclose()
finally:finish(p)