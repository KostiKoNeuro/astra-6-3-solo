"""Record the live overlay on two owned Win32 windows and the taskbar's top lip."""
from desktop import *
import math, calendar, av, numpy as np
from PIL import ImageTk
p=None
movie=None
W,H=1000,656
X,Y=36,382
def card():
    # Background client, directly above the real taskbar.
    y,x=np.mgrid[:H,:W]
    a=np.maximum(0,1-((x-900)/770)**2-((y-32)/580)**2)
    b=np.maximum(0,1-((x-150)/710)**2-((y-640)/460)**2)
    l=np.maximum(0,1-((x-675)/380)**2-((y+8)/340)**2)
    rgb=np.dstack((14+18*a+30*b,29+55*a+22*b+27*l,59+72*a+43*b+14*l))
    data=rgb+np.random.default_rng(144).standard_normal((H,W,1))*.8
    return Image.fromarray(data.clip(0,255).astype('uint8'))
def cover(w,img):
    w.im=ImageTk.PhotoImage(img)
    tk.Label(w,image=w.im,bd=0,highlightthickness=0).pack()
def window(x,y,w,h,c,title):
    a=make((X+x-8,Y+y,w+16,h+39),c,title)
    a.iconbitmap(str(base/'art'/'snow.ico'))
    return a
def text(canvas,x,y,s,size,color,bold=False,anchor="w"):
    canvas.create_text(x,y,anchor=anchor,text=s,fill=color,font=('Segoe UI Semibold' if bold else 'Segoe UI',-size))
def calendarwin():
    w=window(552,247,363,267,'#f6faff','Calendar')
    board=tk.Canvas(w,bg='#f6faff',width=363,height=267,bd=0,highlightthickness=0)
    board.pack()
    text(board,28,33,"December",25,"#142a4f",True)
    text(board,331,33,"2026",16,"#4772a8",True,"e")
    for i,name in enumerate(['M','T','W','T','F','S','S']):
        text(board,43+i*46,72,name,12,'#5c7598',True,'center')
    for j,week in enumerate(calendar.monthcalendar(2026,12)):
        for i,d in enumerate(week):
            if not d:continue
            x0,y0=43+i*46,104+j*31
            if d==25:board.create_oval(x0-15,y0-15,x0+15,y0+15,fill='#bf3050',outline='')
            text(board,x0,y0,str(d),14,'#fff' if d==25 else '#284369',d==25,'center')
    return w
def validate():
    ids={v.id for v in windows}
    if popup:ids.add(popup)
    assert u.GetForegroundWindow() in ids
    for i in range(0,W+55,56):
        for j in range(0,H-6+47,48):
            assert owner(X+min(W-1,i),Y+min(H-7,j)) in ids
def cursor(x,y):
    xx=X+int(x);yy=Y+int(y)
    if owner(xx,yy) in [v.id for v in windows]+[popup]:
        u.SetCursorPos(xx,yy)
def render(frame):
    global movie
    f=av.VideoFrame.from_ndarray(np.asarray(frame),format='rgb24')
    f.pts=count
    for packet in video.encode(f):movie.mux(packet)
def smooth(x):
    t=min(1,max(0,x))
    return (3-2*t)*t*t
def place(x,y):
    move(photo,round(X+x-8),round(Y+y),508,249)
def callback(x,y):
    anchor=(X+x)|((Y+y)<<16)
    tray=u.FindWindowW(None,'Snowlight tray')
    pid=wt.DWORD()
    u.GetWindowThreadProcessId(tray,c.byref(pid))
    assert pid.value==p.pid
    u.PostMessageW(tray,0x8001,anchor,(1<<16)|0x7b)
    return tray
try:
    rc=wt.RECT()
    assert u.GetWindowRect(u.FindWindowW('Shell_TrayWnd',None),c.byref(rc)) and rc.top==1032
    sky=make((X-8,Y-8,W+16,H+2),'#122440','Snowlight - backdrop',plain=True)
    cover(sky,card().resize((W+16,H+2)))
    cal=calendarwin()
    photo=window(84,109,492,210,"#101d34","Winter postcard")
    cover(photo,Image.open(base/'art'/'night.png').resize((492,210),Image.Resampling.LANCZOS))
    windows=[photo,cal,sky]
    popup=None
    hold(.54)
    click(sky,X+46,Y+445)
    cal.lift();photo.lift()
    hold(.27)
    click(photo,X+188,Y+178)
    hold(.28)
    validate()
    movie=av.open("Snowlight-preview.mp4","w",options={"movflags":"+faststart"})
    video=movie.add_stream("libx264",rate=30)
    video.width=W;video.height=H;video.pix_fmt="yuv420p"
    video.options={'crf':'15','preset':'veryfast','threads':'3'}
    p=subprocess.Popen(['Snowlight.exe'])
    hold(2.4)
    start_t=time.perf_counter()
    count=0;closed=False;show=False;tray=None
    while True:
        root.update()
        t=time.perf_counter()-start_t
        if t>15:break
        if 2<t<=3.22:
            v=smooth((t-2)/1.22)
            cursor(188+215*v,178-56*v+44*math.sin(v*math.pi*2))
        if 3.38<t<=4.82:
            v=smooth((t-3.38)/1.44)
            place(84+121*v,109-19*v)
            cursor(403+121*v,122-19*v)
        if 4.82<t<=5.58:
            v=(t-4.82)/.76
            dx=94*math.sin(v*math.pi*6)*math.sin(v*math.pi)**.45
            place(205+dx,90)
            cursor(524+dx,103)
        if 5.58<t<5.66:place(205,90)
        if 6.95<t<=8.24:
            v=smooth((t-6.95)/1.29)
            cursor(524+367*v,103+160*v+88*math.sin(v*math.pi*2))
        if t>8.48 and not closed:
            cal.destroy();windows.remove(cal);closed=True
            photo.lift()
        if 9.64<t<11.28:
            v=smooth((t-9.64)/1.64)
            cursor(891-817*v,263+369*v+136*math.sin(v*math.pi)+40*math.sin(v*math.pi*4))
        if 11.28<t<11.94:
            v=smooth((t-11.28)/.66)
            cursor(74+403*v,632+5*math.sin(v*math.pi))
        if 11.94<t<12.44:
            v=smooth((t-11.94)/.5)
            cursor(477+348*v,632-91*math.sin(v*math.pi)-30*v)
        if t>12.5 and not show:
            show=True;tray=callback(825,602)
            popup=u.FindWindowW(None,'Snowlight menu')
            pid=wt.DWORD()
            u.GetWindowThreadProcessId(popup,c.byref(pid))
            assert p.pid==pid.value
        if 12.82<t<13.36:
            v=smooth((t-12.82)/.54)
            cursor(825-23*v,602-136*v)
        root.update()
        validate()
        image=grab((X,Y,W,H),True)
        while count<=round(t*30):
            render(image)
            count+=1
        hold(max(.001,count/30-(time.perf_counter()-start_t)))
    for packet in video.encode():movie.mux(packet)
    movie.close();movie=None
    print(count,'frames. App running:',p.poll() is None)
finally:
    if movie:movie.close()
    finish(p)