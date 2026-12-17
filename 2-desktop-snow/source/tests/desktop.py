"""Real-window local tests. All input is guarded by an HWND match."""
import ctypes as c, ctypes.wintypes as wt, time, os, subprocess
from pathlib import Path
u=c.windll.user32
u.SetProcessDpiAwarenessContext(-4)
from PIL import Image,ImageDraw,ImageFont
import tkinter as tk
g=c.windll.gdi32
dwm=c.windll.dwmapi
base=Path(__file__).resolve().parent.parent
os.chdir(base)
class CursorInfo(c.Structure):
    _fields_=[("size",wt.DWORD),("flags",wt.DWORD),("cursor",wt.HANDLE),("pt",wt.POINT)]
def grab(box,with_mouse=False):
    x,y,w,h=box
    src=u.GetDC(0)
    dc=g.CreateCompatibleDC(src)
    bm=g.CreateCompatibleBitmap(src,w,h)
    old=g.SelectObject(dc,bm)
    try:
        assert g.BitBlt(dc,0,0,w,h,src,x,y,0x40CC0020)
        if with_mouse:
            cur=CursorInfo(c.sizeof(CursorInfo))
            if u.GetCursorInfo(c.byref(cur)) and cur.flags==1 and x<=cur.pt.x<x+w and y<=cur.pt.y<y+h:
                u.DrawIconEx(dc,cur.pt.x-x,cur.pt.y-y,cur.cursor,0,0,0,0,3)
        hdr=(c.c_int*10)(40,w,-h,0x200001)
        data=c.create_string_buffer(w*h*4)
        assert g.GetDIBits(dc,bm,0,h,data,hdr,0)
        return Image.frombytes("RGB",(w,h),data,"raw","BGRX")
    finally:
        g.SelectObject(dc,old)
        g.DeleteObject(bm)
        g.DeleteDC(dc)
        u.ReleaseDC(0,src)
def owner(x,y):
    return u.GetAncestor(u.WindowFromPoint(wt.POINT(x,y)),2)
def hold(seconds):
    t=time.perf_counter()+seconds
    while time.perf_counter()<t:
        root.update()
        time.sleep(.005)
def make(box,color="#192f4a",title="Snowlight - test",top=True,plain=False):
    x,y,w,h=box
    win=tk.Toplevel(root)
    win.configure(bg=color)
    win.title(title)
    if plain: win.overrideredirect(True)
    win.attributes('-topmost',top)
    win.geometry(f"{w}x{h}+{max(0,x)}+{max(0,y)}")
    win.update()
    win.id=u.GetAncestor(win.winfo_id(),2)
    move(win,x,y,w,h)
    return win
def move(win,x,y,w,h):
    u.SetWindowPos(win.id,0,x,y,w,h,0x14)
    root.update()
def same(win,x,y):
    assert owner(x,y)==win.id, 'foreign or intercepted window'
def snap(box,wins,path):
    x,y,w,h=box
    for xx in range(x,x+w+40,40):
        for yy in range(y,y+h+25,25):
            assert owner(min(x+w-1,xx),min(y+h-1,yy)) in [v.id for v in wins], 'capture guard'
    im=grab(box)
    im.save('checks/'+path+'.png')
    return im
def click(win,x,y):
    same(win,x,y)
    assert u.SetCursorPos(x,y)
    hold(.04)
    actual=wt.POINT()
    assert u.GetCursorPos(c.byref(actual)) and (actual.x,actual.y)==(x,y), (actual.x,actual.y)
    same(win,x,y)
    u.mouse_event(2,0,0,0,0)
    u.mouse_event(4,0,0,0,0)
    hold(.12)
def finish(p):
    if p is not None and p.poll() is None:
        h=u.FindWindowW(None,"Snowlight tray")
        pid=wt.DWORD()
        u.GetWindowThreadProcessId(h,c.byref(pid))
        if pid.value==p.pid:u.PostMessageW(h,16,0,0)
        try:p.wait(2)
        except subprocess.TimeoutExpired:
            p.terminate()
            p.wait(3)
    root.destroy()
    u.SetCursorPos(start.x,start.y)
root=tk.Tk()
root.withdraw()
start=wt.POINT()
u.GetCursorPos(c.byref(start))
