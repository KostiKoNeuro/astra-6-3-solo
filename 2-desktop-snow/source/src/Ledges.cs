using System;
using System.Collections.Generic;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Text;

namespace Snowlight {
internal sealed partial class World {
    const float Invisible=1e8f;
    readonly List<Ledge> ledges=new List<Ledge>();
    readonly List<Ledge> next=new List<Ledge>();
    readonly Dictionary<IntPtr,Ledge> known=new Dictionary<IntPtr,Ledge>();
    readonly List<Gpu.Surface> screens;
    readonly List<IntPtr> bars=new List<IntPtr>();
    readonly Random random=new Random();
    double time,scanAt;
    bool dirty=true;
    public int Level=3;
    readonly float[] limits={0,14,21,29,39,50};
    readonly float[] growth={0,.018f,.028f,.054f,.072f,.104f};
    float Rand() { return (float)random.NextDouble(); }
    float Signed() { return Rand()*2-1; }
    static float Clamp(float x,float a,float b) { return x<a?a:x>b?b:x; }
    static float Sin(double v) { return (float)Math.Sin(v); }
    static float Sqr(float v) { return v*v; }

    // One displacement profile per HWND, kept in local space while dragging.
    sealed class Ledge {
        public IntPtr handle;
        public Rectangle box;
        public bool task,ground;
        public float pitch,scale,seed,step;
        public double until;
        public int n;
        public float[] depth,shape,clip,lip;
        public int[] roof;
        public Gesture horizontal,vertical;
        public float vx,vy;
        public float X(int i) { return box.Left+i*pitch; }
        public int Index(float x) { return (int)((x-box.Left)/pitch+.5f); }

        public void Size(Rectangle r,float dpi,bool first) {
            var old=depth;
            int prev=n;
            box=r; scale=dpi;
            n=Math.Max(2,(int)Math.Ceiling(box.Width/(3.2f*scale)));
            pitch=(float)box.Width/n;
            depth=new float[n+1]; shape=new float[n+1]; lip=new float[n+1];
            clip=new float[n+1]; roof=new int[n+1];
            for(int i=0;i<=n;i++) {
                float x=i*pitch/scale, p=seed;
                float d=Math.Min(i,n-i)*pitch/scale;
                float edge=ground||task ? 1 : .08f+.92f*(float)Math.Sqrt(Clamp(d/10f,0,1));
                // Broad windward banks, smaller ripples and an uneven eave.
                shape[i]=edge*Clamp(.72f+.211f*Sin(.017f*x+p)+.183f*Sin(.047f*x+2*p)
                    +.095f*Sin(.083f*x+p*.3f)+.034f*Sin(.2f*x-p),.27f,1.14f);
                lip[i]=1.62f+.54f*Sin(x*.17f+p)+.27f*Sin(x*.346f)+(.75f+Noise(i+34)*1.5f)*
                    (float)Math.Pow(.5+.5*Sin(.104f*x+p*4+Sin(x*.051f)),6);
                if(old!=null) {
                    float j=i*(float)prev/n;
                    int a=Math.Min(prev-1,(int)j);
                    depth[i]=old[a]+(old[a+1]-old[a])*(j-a);
                } else {
                    float coat=(first?.36f:.22f)+.091f*Sin(.086f*x-p)+.072f*Sin(.29f*x+3*p);
                    depth[i]=shape[i]*(task||ground?37:27)*coat;
                }
                clip[i]=Invisible;
            }
        }
        public bool Free(int i) { return i>=0 && i<=n && clip[i]<Invisible; }
        public float Height(int i) {
            float h=depth[i]*scale;
            if(!task && !ground) {
                float e=Clamp(Math.Min(i,n-i)*pitch/(9*scale),0,1);
                h*=.17f+.83f*(float)Math.Sqrt(1-Sqr(1-e));
            }
            return Math.Min(h,Math.Max(0,box.Top-clip[i]));
        }
        public void Deposit(int i,float amount,float radius) {
            int k=Math.Max(1,(int)(radius*scale/pitch+.5f));
            for(int j=Math.Max(i-k,0);j<=Math.Min(i+k,n);j++) {
                float w=1-Sqr((j-i)/(k+.5f));
                depth[j]=Math.Min(75,depth[j]+w*w*amount);
            }
        }
        public void Settle(float dt,float max,float gain,double now) {
            if(now<until) return;
            if(task||ground) max*=1.34f;
            float mix=Math.Min(.23f,dt*.52f);
            // Transfer some loose powder down the local slope before adding fine snow.
            float left=depth[0];
            for(int i=0;i<=n;i++) {
                float h=depth[i],right=depth[i==n?i:i+1];
                float goal=max*shape[i];
                float change=(goal-h)*(h>goal?.3f:gain);
                if(!Free(i)) change=Math.Min(0,change);
                depth[i]=Math.Max(0,h+(left+right-2*h)*mix+dt*change);
                left=h;
            }
        }
    }

    // A single quick relocation or two small corrections are not a shake.
    struct Gesture {
        int dir;
        float extreme,start,travel;
        double stamp,previous;
        int reversals;
        public bool Move(float value,float old,double now,float threshold) {
            if(dir==0 || now-stamp>.31f) {
                dir=value>old?1:-1; start=old; extreme=value; stamp=now; reversals=0; travel=0;
                return false;
            }
            if((value-extreme)*dir>=0) { extreme=value;stamp=now;return false; }
            if(Math.Abs(value-extreme)<threshold*.58f)return false;
            float run=Math.Abs(extreme-start);
            if(now-previous>.47f) { reversals=0;travel=0; }
            if(run>=threshold) { reversals++;travel+=Math.Min(run,threshold*3);previous=now; }
            start=extreme; extreme=value;dir=-dir;stamp=now;
            return reversals>=2 && travel+Math.Abs(extreme-start)>=threshold*3.4f;
        }
    }

    delegate bool EnumProc(IntPtr h,IntPtr arg);
    [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc proc,IntPtr arg);
    [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
    [DllImport("user32.dll")] static extern int GetWindowLongW(IntPtr h,int index);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr h,StringBuilder name,int max);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern IntPtr FindWindowEx(IntPtr parent,IntPtr child,string cls,string caption);
    [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr h,int attr,out Win.Rect rect,int size);
    [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr h,int attr,out int val,int size);
    readonly StringBuilder className=new StringBuilder(256);
    bool Bounds(IntPtr h,bool task,out Rectangle r) {
        r=Rectangle.Empty;
        if(!IsWindowVisible(h)||IsIconic(h)) return false;
        Win.Rect rect;
        if(task || DwmGetWindowAttribute(h,9,out rect,16)!=0) {
            if(!Win.GetWindowRect(h,out rect))return false;
        }
        r=rect.Box;
        if(r.Width<72 || r.Width>65536 || r.Height<(task?8:48) || r.Height>65536) return false;
        foreach(var s in screens) if(s.area.IntersectsWith(r)) return true;
        return false;
    }
    float Scale(Rectangle r) {
        int best=0;
        float dpi=1;
        foreach(var s in screens) {
            var piece=Rectangle.Intersect(r,s.area);
            int size=piece.Width*piece.Height;
            if(size>best) { best=size; dpi=s.scale; }
        }
        return dpi;
    }
    bool Accept(IntPtr h,IntPtr unused) {
        int ex=GetWindowLongW(h,-20);
        if((ex&(Win.NOACTIVATE|Win.TRANSPARENT|Win.TOOLWINDOW))!=0 || bars.Contains(h))return true;
        int style=GetWindowLongW(h,-16);
        if((style&0x10000000)==0 || (style&0x40000000)!=0) return true;
        Rectangle box;
        if(!Bounds(h,false,out box))return true;
        int hidden;
        if(DwmGetWindowAttribute(h,14,out hidden,4)==0 && hidden!=0)return true;
        GetClassName(h,className,className.Capacity);
        switch(className.ToString()) {
            case "WorkerW": case "Progman": case "Shell_TrayWnd": case "Shell_SecondaryTrayWnd":
            case "Windows.UI.Core.CoreWindow": case "MultitaskingViewFrame": case "XamlExplorerHostIslandWindow":
            case "#32768": case "tooltips_class32": case "SysShadow": case "DV2ControlHost":
            case "TopLevelWindowForOverflowXamlIsland": case "TaskListThumbnailWnd":
                return true;
        }
        // Also include borderless application windows, but skip small floating popups.
        if((style&0x00c40000)==0 && (ex&0x40000)==0 && (box.Width<320||box.Height<180))return true;
        Include(h,box,false,false);
        return true;
    }
    void Include(IntPtr h,Rectangle r,bool task,bool ground) {
        Ledge a;
        if(!known.TryGetValue(h,out a)) {
            a=new Ledge{handle=h,task=task,ground=ground,seed=Rand()*80};
            a.Size(r,Scale(r),scanAt==0);
            known.Add(h,a);dirty=true;
        }
        if(next.Count>=ledges.Count||a!=ledges[next.Count]) dirty=true;
        next.Add(a);
    }
    void Scan() {
        next.Clear(); bars.Clear();
        foreach(string cls in new[]{"Shell_TrayWnd","Shell_SecondaryTrayWnd"}) {
            IntPtr bar=IntPtr.Zero;
            while((bar=FindWindowEx(IntPtr.Zero,bar,cls,null))!=IntPtr.Zero) {
                Rectangle r;
                if(!Bounds(bar,true,out r))continue;
                foreach(var s in screens) {
                    if(r.Top<=s.Y || r.Top>=s.B-5 || r.Width<=r.Height || !s.area.IntersectsWith(r)) continue;
                    bars.Add(bar);Include(bar,r,true,false);break;
                }
            }
        }
        EnumWindows(Accept,IntPtr.Zero);
        // If the taskbar is hidden, leave a bank along the screen's bottom edge.
        for(int i=0;i<screens.Count;i++) {
            var s=screens[i];
            bool found=false;
            foreach(var b in next) if(b.task && s.area.IntersectsWith(b.box)) {found=true;break;}
            if(!found) Include(new IntPtr(-100-i),new Rectangle(s.area.Left,s.area.Bottom,s.area.Width,1),false,true);
        }
        foreach(var a in ledges) if(!next.Contains(a)) {
            if(!a.task && !a.ground) Shed(a,false);
            known.Remove(a.handle);dirty=true;
        }
        ledges.Clear(); ledges.AddRange(next);
        scanAt=time+.125f;
    }
    void UpdateEdges(float dt) {
        if(time>=scanAt)Scan();
        for(int j=ledges.Count-1;j>=0;j--) {
            var a=ledges[j];
            if(!a.ground) {
                Rectangle r;
                if(!Bounds(a.handle,a.task,out r)) {
                    if(!a.task) Shed(a,false);
                    known.Remove(a.handle);
                    ledges.RemoveAt(j);dirty=true;scanAt=0;continue;
                }
                if(r!=a.box) {
                    dirty=true;
                    int dx=r.Left-a.box.Left,dy=r.Top-a.box.Top;
                    float dpi=Scale(r);
                    bool resize=Math.Abs(r.Width-a.box.Width)>4 || Math.Abs(r.Height-a.box.Height)>4;
                    bool shake=false;
                    if(resize) { a.horizontal=a.vertical=new Gesture(); }
                    else if(!a.task && time>a.until) {
                        if(dx!=0) shake|=a.horizontal.Move(r.X,a.box.X,time,33*dpi);
                        if(dy!=0) shake|=a.vertical.Move(r.Y,a.box.Y,time,33*dpi);
                    }
                    a.vx=Clamp(dx/dt,-1600,1600);
                    a.vy=Clamp(dy/dt,-1200,1200);
                    if(shake) {
                        // Let the cap slip from the last position as the frame pulls away.
                        Shed(a,true);
                        a.until=time+1.25f;
                        a.horizontal=a.vertical=new Gesture();
                    }
                    if(r.Width!=a.box.Width || a.scale!=dpi)a.Size(r,dpi,false);
                    else a.box=r;
                }
            }
            a.step+=dt;
            if(a.step>=.039f) {
                a.Settle(a.step,limits[Level],growth[Level],time);
                a.step=0;
            }
        }
        if(dirty) {
            for(int j=0;j<ledges.Count;j++)Visibility(j);
            dirty=false;
        }
    }
    void Visibility(int j) {
        Ledge a=ledges[j];
        int top=a.box.Top;
        for(int i=0;i<=a.n;i++) {
            float x=a.X(i),ceiling=Invisible;
            int roof=0;
            foreach(var screen in screens) {
                if(x<screen.X || x>screen.R || top<screen.Y-2 || top>screen.B)continue;
                ceiling=screen.Y;roof=screen.area.Top; break;
            }
            // Mask occluded intervals. A window just above also limits the available headroom.
            if(!a.ground)for(int k=0;k<j && ceiling<Invisible;k++) {
                Rectangle rect=ledges[k].box;
                if(x<rect.Left||x>=rect.Right||top+1<rect.Top)continue;
                if(rect.Bottom>top)ceiling=Invisible;
                else ceiling=Math.Max(ceiling,rect.Bottom);
            }
            a.clip[i]=ceiling;
            a.roof[i]=roof;
        }
    }
}
}