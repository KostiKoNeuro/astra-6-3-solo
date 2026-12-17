from desktop import *
import sys
import psutil
p=None
exe='checks/Probe.exe' if '--dev' in sys.argv else 'Snowlight.exe'
def close():
    h=u.FindWindowW(None,"Snowlight surface")
    if h:
        pid=wt.DWORD()
        u.GetWindowThreadProcessId(h,c.byref(pid))
        if pid.value==p.pid:u.PostMessageW(h,16,0,0)
    p.wait(3)
def shoot(name):
    print(name,'focus',u.GetForegroundWindow() in [win.id for win in allwins],'running',p.poll(),flush=True)
    return snap((225,175,1040,642),allwins,name)
try:
    back=make((200,126,1090,729),"#122440")
    two=make((628,555,557,309),"#eef3fc","Lake")
    one=make((303,331,652,365),"#243652","Cabin")
    allwins=[back,two,one]
    # Place the lower window fully inside the backing client area.
    move(two,628,555,557,255)
    clicks=[]
    one.bind("<Button-1>",lambda e: clicks.append(True))
    hold(.43)
    for e in allwins:
        u.SetWindowPos(e.id,-1,0,0,0,0,0x13)
        hold(.11)
    click(back,253,207)
    two.lift()
    one.lift()
    hold(.3)
    click(one,472,488)
    assert len(clicks)==1
    print("focus before",u.GetForegroundWindow()==one.id,len(clicks))
    snap((225,175,1040,642),allwins,"before")
    p=subprocess.Popen([exe])
    proc=psutil.Process(p.pid)
    proc.cpu_percent()
    hold(.92)
    shoot("early")
    hold(5)
    shoot("build")
    print("cpu percent one core",proc.cpu_percent(),"rss",proc.memory_info().rss//1048576)
    h=u.FindWindowW('Shell_TrayWnd',None)
    rc=wt.RECT()
    if h and u.GetWindowRect(h,c.byref(rc)) and rc.top==u.GetSystemMetrics(1)-48:
        # Only the top of the taskbar itself here.
        grab((0,rc.top,720,8)).save("checks/bar.png")
    hold(2.5)
    for x in range(303,422,3):
        move(one,x,331,652,365)
        hold(.019)
    shoot("move")
    hold(.4)
    for x in [488,540,615,510,416,374,479,540,477,420]:
        move(one,x,331,652,365)
        hold(.041)
    shoot("shake")
    hold(.29)
    shoot("shake2")
    hold(2.5)
    for x in range(510,982,7):
        u.SetCursorPos(x,round(360+80*__import__('math').sin(x/61)))
        hold(.008)
    shoot("trail")
    click(one,610,459)
    assert len(clicks)==2
    print("clicks",len(clicks))
    hold(4)
    shoot("grown")
    click(two,1054,696)
    one.destroy()
    allwins.remove(one)
    hold(.38)
    shoot("close")
    hold(.43)
    shoot("drop")
    print("cpu end",proc.cpu_percent(),"rss",proc.memory_info().rss//1048576)
    close()
finally: finish(p)