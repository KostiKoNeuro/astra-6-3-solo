using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;

namespace Snowlight {
internal sealed class Tray : NativeWindow, IDisposable {
    [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Unicode)]
    struct Notice {
        public int size;
        public IntPtr hwnd;
        public uint id,flags,msg;
        public IntPtr icon;
        [MarshalAs(UnmanagedType.ByValTStr,SizeConst=128)] public string tip;
        public int state,mask;
        [MarshalAs(UnmanagedType.ByValTStr,SizeConst=256)] public string info;
        public uint version;
        [MarshalAs(UnmanagedType.ByValTStr,SizeConst=64)] public string title;
        public uint infoFlags;
        public Guid guid;
        public IntPtr balloon;
    }
    [DllImport("shell32.dll",CharSet=CharSet.Unicode)] static extern bool Shell_NotifyIconW(int action,ref Notice info);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int RegisterWindowMessage(string name);
    [DllImport("wtsapi32.dll")] static extern bool WTSRegisterSessionNotification(IntPtr h,int flags);
    [DllImport("wtsapi32.dll")] static extern bool WTSUnRegisterSessionNotification(IntPtr h);
    const int Notify=0x8001;
    readonly int recreated=RegisterWindowMessage("TaskbarCreated");
    readonly Icon icon;
    readonly MenuPanel menu;
    readonly string[] names={"","Dusting","Light","Steady","Heavy","Blizzard"};
    public int level=3;
    public bool quit,reset,sleeping;
    public bool open { get { return menu.visible; } }
    Notice ni;
    bool installed,modern;
    int retry,lastClick;
    public Tray() {
        CreateHandle(new CreateParams{Caption="Snowlight tray",Style=Win.POPUP,ExStyle=Win.NOACTIVATE|Win.TOOLWINDOW});
        using(var input=Assembly.GetExecutingAssembly().GetManifestResourceStream("snow.ico")) {
            int side=SystemInformation.SmallIconSize.Width;
            icon=new Icon(input,side,side);
        }
        menu=new MenuPanel(Select);
        WTSRegisterSessionNotification(Handle,0);
        ni=new Notice {size=Marshal.SizeOf(typeof(Notice)),hwnd=Handle,id=1,
            flags=1|2|4|128,msg=Notify,icon=icon.Handle,version=4};
        Install();
    }
    void Install() {
        ni.tip="Snowlight  -  "+names[level]+"  ("+level+"/5)";
        installed=Shell_NotifyIconW(0,ref ni);
        modern=installed && Shell_NotifyIconW(4,ref ni);
        retry=Environment.TickCount;
    }
    public void Tick() {
        if(!installed && unchecked(Environment.TickCount-retry)>3000)Install();
        if(open)menu.Tick();
    }
    void Select(int id) {
        if(id==2) { quit=true;return; }
        level=Math.Max(1,Math.Min(5,level+(id==0?1:-1)));
        menu.SetLevel(level,names[level]);
        ni.tip="Snowlight  -  "+names[level]+"  ("+level+"/5)";
        if(!Shell_NotifyIconW(1,ref ni))installed=false;
    }
    protected override void WndProc(ref Message m) {
        if(m.Msg==recreated) { Install();return; }
        switch(m.Msg) {
            case Notify:
                int kind=(int)(m.LParam.ToInt64()&65535);
                if((modern && (kind==0x400 || kind==0x401 || kind==0x7b)) ||
                   (!modern && (kind==0x205 || kind==0x202 || kind==0x7b))) {
                    int now=Environment.TickCount;
                    if(lastClick!=0 && unchecked(now-lastClick)<200)return;
                    lastClick=now;
                    Point anchor;
                    Win.GetCursorPos(out anchor);
                    if(modern) {
                        long xy=m.WParam.ToInt64();
                        Point q=new Point((short)(xy&65535),(short)((xy>>16)&65535));
                        if(q.X!=-1 || q.Y!=-1)anchor=q;
                    }
                    if(open)menu.Hide();
                    else menu.Popup(anchor,level,names[level]);
                }
                return;
            case 0x2b1: // WM_WTSSESSION_CHANGE
                if(m.WParam.ToInt32()==7) {sleeping=true;menu.Hide();}
                if(m.WParam.ToInt32()==8) {sleeping=false;reset=true;}
                break;
            case 0x7e: // WM_DISPLAYCHANGE
            case 0x2e0:
                reset=true;menu.Hide();break;
            case 0x218:
                if(m.WParam.ToInt32()==18 || m.WParam.ToInt32()==7) reset=true;
                break;
            case 0x11: m.Result=new IntPtr(1);return;
            case 0x16: if(m.WParam!=IntPtr.Zero)quit=true;return;
            case 16: quit=true;return;
        }
        base.WndProc(ref m);
    }
    public void Dispose() {
        Shell_NotifyIconW(2,ref ni);
        WTSUnRegisterSessionNotification(Handle);
        menu.Dispose();
        icon.Dispose();
        DestroyHandle();
    }
}

// A small explicitly non-activating panel. It has no input capture, hooks or hotkeys.
internal sealed class MenuPanel : NativeWindow, IDisposable {
    [StructLayout(LayoutKind.Sequential,Pack=1)]
    struct Blend { public byte op,flags,alpha,format; }
    [DllImport("user32.dll")] static extern bool UpdateLayeredWindow(IntPtr window,IntPtr dest,ref Point at,ref Size size,IntPtr src,ref Point origin,int key,ref Blend blend,int flags);
    [DllImport("gdi32.dll")] static extern IntPtr CreateCompatibleDC(IntPtr dc);
    [DllImport("gdi32.dll")] static extern bool DeleteDC(IntPtr dc);
    [DllImport("gdi32.dll")] static extern IntPtr SelectObject(IntPtr dc,IntPtr obj);
    [DllImport("gdi32.dll")] static extern bool DeleteObject(IntPtr obj);
    [DllImport("user32.dll")] static extern IntPtr MonitorFromPoint(Point p,int flags);
    [DllImport("shcore.dll")] static extern int GetDpiForMonitor(IntPtr display,int type,out uint dx,out uint dy);
    const int W=272,H=254,P=12;
    readonly string[] labels={"More snow","Less snow","Exit"};
    readonly int[] centers={131,173,226};
    readonly Bitmap art;
    readonly Action<int> action;
    int level,hover=-1,down=-1,started,away,lastDraw;
    string amount;
    float scale;
    Point origin;
    Rectangle frame;
    Size size;
    public bool visible;
    public MenuPanel(Action<int> activate) {
        action=activate;
        CreateHandle(new CreateParams{Caption="Snowlight menu",Style=Win.POPUP,
            ExStyle=Win.NOACTIVATE|Win.TOOLWINDOW|Win.TOPMOST|Win.LAYERED});
        using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("night.png"))
        using(var image=new Bitmap(stream)) art=new Bitmap(image);
    }
    int Px(int a) { return (int)Math.Round(scale*a); }
    public void Popup(Point at,int snow,string name) {
        uint dx,dy;
        GetDpiForMonitor(MonitorFromPoint(at,2),0,out dx,out dy);
        scale=Math.Max(1,dx/96f);
        var work=Screen.FromPoint(at).WorkingArea;
        int x=Math.Max(work.Left+Px(9),Math.Min(at.X-Px(W/2),work.Right-Px(W+9)));
        int y=at.Y-Px(H+13);
        if(y<work.Top+Px(8))y=at.Y+Px(12);
        y=Math.Min(y,work.Bottom-Px(H+8));
        frame=new Rectangle(x,y,Px(W),Px(H));
        origin=new Point(x-Px(P),y-Px(P));
        size=new Size(Px(W+2*P),Px(H+2*P));
        visible=true;
        started=Environment.TickCount;away=0;
        down=hover=-1;
        SetLevel(snow,name);
        Win.SetWindowPos(Handle,Win.Above,origin.X,origin.Y,size.Width,size.Height,Win.Stay|Win.Show);
    }
    public void SetLevel(int snow,string name) {
        level=snow;amount=name;
        if(!Enabled(hover))hover=-1;
        Paint();
    }
    public void Hide() {
        if(!visible)return;
        visible=false;
        Win.ShowWindow(Handle,0);
    }
    bool Enabled(int id) {
        return id==2 || (id==0 && level<5) || (id==1 && level>1);
    }
    int Hit(Point at) {
        if(at.X<frame.Left+Px(6)||at.X>=frame.Right-Px(6))return -1;
        for(int i=0;i<3;i++)
            if(Math.Abs(at.Y-frame.Top-Px(centers[i]))<Px(21) && Enabled(i))return i;
        return -1;
    }
    public void Tick() {
        int now=Environment.TickCount;
        Point at;
        Win.GetCursorPos(out at);
        if(!frame.Contains(at)) {
            if(away==0)away=now;
            if((unchecked(now-started)>95 && ((Win.GetAsyncKeyState(1)|Win.GetAsyncKeyState(2))&32768)!=0)
                || unchecked(now-away)>2100) {Hide();return;}
            down=-1;
        } else away=0;
        if(unchecked(now-started)>50 && Win.GetAsyncKeyState(27)<0) {Hide();return;}
        int id=Hit(at);
        bool change=id!=hover;
        hover=id;
        if(change||unchecked(now-lastDraw)>77)Paint();
    }
    protected override void WndProc(ref Message m) {
        if(m.Msg==0x21) { m.Result=new IntPtr(3);return; }
        if(m.Msg==0x84) {
            Point pt;Win.GetCursorPos(out pt);
            m.Result=new IntPtr(frame.Contains(pt)?1:-1);return;
        }
        if(m.Msg==0x201 || m.Msg==0x202) {
            Point pt;Win.GetCursorPos(out pt);
            int row=Hit(pt);
            if(m.Msg==0x201) { down=row;Paint(); }
            else {
                int pressed=down;down=-1;
                if(row>=0 && row==pressed)action(row);
                else Paint();
            }
            return;
        }
        if(m.Msg==0x205 || m.Msg==16) { Hide();return; }
        base.WndProc(ref m);
    }
    static GraphicsPath Round(float x,float y,float w,float h,float radius) {
        GraphicsPath p=new GraphicsPath();
        float d=radius*2;
        p.AddArc(x,y,d,d,180,90);p.AddArc(x+w-d,y,d,d,270,90);
        p.AddArc(x+w-d,y+h-d,d,d,0,90);p.AddArc(x,y+h-d,d,d,90,90);
        p.CloseFigure();return p;
    }
    static Color Tint(int rgb) {return Color.FromArgb(unchecked((int)0xff000000)|rgb);}
    static void Words(Graphics g,string s,float x,float y,string family,float em,int rgb) {
        using(var type=new Font(family,em,FontStyle.Regular,GraphicsUnit.Pixel))
        using(var brush=new SolidBrush(Tint(rgb)))
        using(var format=StringFormat.GenericTypographic)g.DrawString(s,type,brush,x,y,format);
    }
    static void Fill(Graphics g,GraphicsPath p,Color color) {
        using(p)using(var brush=new SolidBrush(color))g.FillPath(brush,p);
    }
    void Paint() {
        lastDraw=Environment.TickCount;
        using(var bitmap=new Bitmap(size.Width,size.Height,PixelFormat.Format32bppPArgb)) {
            using(var g=Graphics.FromImage(bitmap)) {
                g.SmoothingMode=SmoothingMode.AntiAlias;
                g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;
                g.InterpolationMode=InterpolationMode.HighQualityBicubic;
                g.ScaleTransform(scale,scale); g.TranslateTransform(P,P);
                for(int i=11;i>=1;i--)
                    Fill(g,Round(-i*.85f,3-i*.75f,W+i*1.7f,H+i*1.5f,16+i*.72f),Color.FromArgb((12-i)*2,3,10,27));
                using(var path=Round(0,0,W,H,16)) {
                    using(var bg=new SolidBrush(Tint(0x101d34)))g.FillPath(bg,path);
                    g.SetClip(path);
                    g.DrawImage(art,0,0,W,116);
                    float t=unchecked(lastDraw-started)*.001f;
                    using(var flake=new SolidBrush(Color.FromArgb(200,232,249,255))) {
                        for(int i=0;i<10+level*9;i++) {
                            float x=8+(i*83)%259+4*(float)Math.Sin(i+t),y=(i*31+t*(8+i%14))%104;
                            if(x<129 && y<63)continue;
                            float r=.68f+(i%3)*.55f;
                            g.FillEllipse(flake,x,y,r,r);
                        }
                    }
                    Words(g,"Snowlight",17,13,"Segoe UI Semibold",23,0xffffff);
                    for(int k=0;k<5;k++)Fill(g,Round(19+k*10,53,7,4,2),Tint(k<level?0x92e7ff:0x435978));
                    Words(g,amount,76,46,"Segoe UI Semibold",12,0xd6f4ff);
                    using(var divider=new Pen(Tint(0x2a3c55),1))g.DrawLine(divider,17,199,W-17,199);
                    for(int i=0;i<3;i++) {
                        int y=centers[i];
                        if(i==hover)Fill(g,Round(8,y-20,W-16,40,9),Tint(down==i?0x233a5b:0x293f60));
                        int tint=!Enabled(i)?0x526882:i==2?0xc2d4f2:0x93ddff;
                        using(var pen=new Pen(Tint(tint),1.6f)) {
                            pen.StartCap=pen.EndCap=LineCap.Round;
                            pen.LineJoin=LineJoin.Round;
                            if(i<2) {
                                g.DrawEllipse(pen,21,y-8,16,16);
                                g.DrawLine(pen,25.5f,y,32.5f,y);
                                if(i==0)g.DrawLine(pen,29,y-3.5f,29,y+3.5f);
                            } else {
                                g.DrawLines(pen,new[]{new Point(29,y-7),new Point(22,y-7),new Point(22,y+7),new Point(29,y+7)});
                                g.DrawLine(pen,28,y,37,y);
                                g.DrawLines(pen,new[]{new Point(33,y-4),new Point(37,y),new Point(33,y+4)});
                            }
                        }
                        Words(g,labels[i],51,y-10.5f,"Segoe UI",15,!Enabled(i)?0x73869f:0xf4f8ff);
                    }
                    g.ResetClip();
                    using(var rim=new Pen(Color.FromArgb(67,161,212,255),1))g.DrawPath(rim,path);
                }
            }
            IntPtr dc=CreateCompatibleDC(IntPtr.Zero);
            IntPtr handle=bitmap.GetHbitmap(Color.FromArgb(0)),old=SelectObject(dc,handle);
            try {
                var from=new Point();
                var blend=new Blend{alpha=255,format=1};
                UpdateLayeredWindow(Handle,IntPtr.Zero,ref origin,ref size,dc,ref from,0,ref blend,2);
            } finally {
                SelectObject(dc,old);DeleteObject(handle);DeleteDC(dc);
            }
        }
    }
    public void Dispose() {art.Dispose();DestroyHandle();}
}
}