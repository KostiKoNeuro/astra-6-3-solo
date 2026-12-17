using System;
using System.Drawing;
using System.Collections.Generic;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;
using System.Reflection;

[assembly: AssemblyTitle("Snowlight")]
[assembly: AssemblyDescription("A little December snow for Windows")]
[assembly: AssemblyProduct("Snowlight")]
[assembly: AssemblyVersion("1.0.0.0")]

namespace Snowlight {
internal sealed class Program : IDisposable {
    [DllImport("user32.dll")] static extern bool EnumDisplayMonitors(IntPtr dc,IntPtr bounds,MonitorProc callback,IntPtr param);
    delegate bool MonitorProc(IntPtr display,IntPtr dc,ref Win.Rect bounds,IntPtr param);
    [DllImport("kernel32.dll")] static extern IntPtr CreateWaitableTimerEx(IntPtr sec,string name,int flags,uint access);
    [DllImport("kernel32.dll")] static extern bool SetWaitableTimer(IntPtr timer,ref long due,int period,IntPtr callback,IntPtr state,bool resume);
    [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);
    [DllImport("user32.dll")] static extern uint MsgWaitForMultipleObjectsEx(uint count,ref IntPtr timer,uint timeout,uint mask,uint flags);
    [DllImport("user32.dll")] static extern bool PeekMessage(out Msg msg,IntPtr h,uint min,uint max,uint remove);
    [DllImport("user32.dll")] static extern bool TranslateMessage(ref Msg m);
    [DllImport("user32.dll",EntryPoint="DispatchMessageW")] static extern IntPtr DispatchMessage(ref Msg m);
    [StructLayout(LayoutKind.Sequential)]
    struct Msg { public IntPtr window; public uint msg; public IntPtr wp,lp; public uint time; public Point point;public uint priv; }

    static void Report(Exception error) {
#if DIAGNOSTIC
        System.IO.File.WriteAllText(System.IO.Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"error.log"),error.ToString());
#else
        Debug.WriteLine(error);
#endif
    }
    [STAThread] static void Main() {
        bool first;
        using(var once=new Mutex(true,@"Local\Snowlight.Desktop.874CBE35",out first)) {
            if(!first)return;
            try {
                Application.SetUnhandledExceptionMode(UnhandledExceptionMode.ThrowException);
                using(var app=new Program()) app.Run();
            } catch(Exception ex) { Report(ex); }
            finally { once.ReleaseMutex(); }
        }
    }
    readonly List<Glass> glass=new List<Glass>();
    Gpu gpu;
    World world;
    Tray tray;
    IntPtr timer;
    void Clear() {
        if(gpu!=null) {gpu.Dispose();gpu=null;}
        world=null;
        foreach(var g in glass)g.Dispose();
        glass.Clear();
    }
    void Prepare(bool fallback) {
        Clear();
        gpu=new Gpu(fallback);
        var surfaces=new List<Gpu.Surface>();
        var rects=new List<Rectangle>();
        EnumDisplayMonitors(IntPtr.Zero,IntPtr.Zero,delegate(IntPtr h,IntPtr dc,ref Win.Rect rect,IntPtr param) {
            if(rect.R>rect.L&&rect.B>rect.T)rects.Add(rect.Box);
            return true;
        },IntPtr.Zero);
        foreach(var area in rects) {
            var window=new Glass(gpu,area);
            glass.Add(window); surfaces.Add(window.surface);
        }
        world=new World(surfaces,tray.level);
    }
    void Wait(double seconds) {
        if(seconds<.0001)return;
        long ticks=-(long)(seconds*1e7);
        if(timer==IntPtr.Zero || !SetWaitableTimer(timer,ref ticks,0,IntPtr.Zero,IntPtr.Zero,false)) {
            MsgWaitForMultipleObjectsEx(0,ref timer,(uint)(seconds*1000),0x04ff,4);
            return;
        }
        MsgWaitForMultipleObjectsEx(1,ref timer,500,0x04ff,4);
    }
    void Run() {
        timer=CreateWaitableTimerEx(IntPtr.Zero,null,2,0x1F0003);
        tray=new Tray();
        Stopwatch clock=Stopwatch.StartNew();
        double last=-.017,next=0,raise=0,rebuild=0;
        int errors=0,healthy=0;
        IntPtr focus=IntPtr.Zero;
        while(!tray.quit) {
            Msg m;
            while(PeekMessage(out m,IntPtr.Zero,0,0,1)) {
                if(m.msg==18)return;
                TranslateMessage(ref m);
                DispatchMessage(ref m);
                if(tray.quit)return;
            }
            double t=clock.Elapsed.TotalSeconds;
            if(tray.reset) { tray.reset=false;rebuild=t+.26;Clear(); }
            if(tray.sleeping) {Wait(.35);continue;}
            if(t<next) { Wait(next-t);continue; }
            if(t<rebuild) { Wait(.05); continue; }
            try {
                if(world==null) Prepare(errors>=2);
                float dt=(float)Math.Min(.05,Math.Max(.001,t-last));
                last=t;
                double frame=errors>=2?1.0/30:1.0/60;
                next=Math.Max(t+.7*frame,Math.Min(next+frame,t+frame));
                IntPtr active=Win.GetForegroundWindow();
                if(!tray.open && (t>raise || active!=focus)) {
                    foreach(var g in glass)g.Raise();
                    raise=t+1.2;focus=active;
                }
                tray.Tick();
                world.Level=tray.level;
                world.Step(dt);
                for(int j=0;j<glass.Count;j++) world.Draw(gpu,j);
                if(++healthy>90)errors=0;
            } catch(COMException ex) {
                Report(ex); Clear();healthy=0;rebuild=t+.8;
                if(++errors>3)return;
            }
        }
    }
    public void Dispose() {
        Clear();
        if(tray!=null)tray.Dispose();
        if(timer!=IntPtr.Zero)CloseHandle(timer);
    }
}
}