using System;
using System.Windows.Forms;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Security;
namespace Snowlight {
[SuppressUnmanagedCodeSecurity]
internal static class Win {
    public const int NOACTIVATE=0x08000000, TOOLWINDOW=128, TOPMOST=8, TRANSPARENT=32, LAYERED=0x80000, NOREDIRECTION=0x00200000;
    public const int POPUP=unchecked((int)0x80000000);
    public static readonly IntPtr Above=new IntPtr(-1);
    public const uint Stay=0x10, NoMove=2,NoSize=1, Show=64;
    [StructLayout(LayoutKind.Sequential)]
    internal struct Rect {
        public int L,T,R,B;
        public Rectangle Box { get { return Rectangle.FromLTRB(L,T,R,B); } }
    }
    [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr hwnd,IntPtr after,int x,int y,int w,int h,uint flags);
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hwnd,int cmd);
    [DllImport("user32.dll")] public static extern bool SetLayeredWindowAttributes(IntPtr window,int key,byte alpha,int flags);
    [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hwnd,out Rect rc);
    [DllImport("user32.dll")] public static extern bool GetCursorPos(out Point point);
    [DllImport("user32.dll")] public static extern uint GetDpiForWindow(IntPtr hwnd);
    [DllImport("user32.dll")] public static extern short GetAsyncKeyState(int code);
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
}

internal sealed class Glass : NativeWindow, IDisposable {
    [DllImport("user32.dll")] static extern void PostQuitMessage(int code);
    public Gpu.Surface surface;
    public Glass(Gpu gpu,Rectangle box) {
        CreateHandle(new CreateParams{Caption="Snowlight surface",Style=Win.POPUP,
            ExStyle=Win.TOPMOST|Win.NOACTIVATE|Win.TOOLWINDOW|Win.TRANSPARENT|Win.NOREDIRECTION|Win.LAYERED,
            X=box.X,Y=box.Y,Width=box.Width,Height=box.Height});
        try {
            Win.SetLayeredWindowAttributes(Handle,0,255,2);
            surface=gpu.Attach(Handle,box,Math.Max(1,Win.GetDpiForWindow(Handle)/96f));
            Win.SetWindowPos(Handle,Win.Above,box.X,box.Y,box.Width,box.Height,Win.Stay|Win.Show);
        } catch { DestroyHandle(); throw; }
    }
    public void Raise() {
        Win.SetWindowPos(Handle,Win.Above,0,0,0,0,Win.Stay|Win.NoSize|Win.NoMove);
    }
    protected override void WndProc(ref Message m) {
        if(m.Msg==0x84) { m.Result=new IntPtr(-1); return; } // HTTRANSPARENT
        if(m.Msg==0x21) { m.Result=new IntPtr(3); return; }  // MA_NOACTIVATE
        if(m.Msg==20) { m.Result=new IntPtr(1);return; }
        if(m.Msg==16) { PostQuitMessage(0);return; }
        base.WndProc(ref m);
    }
    public void Dispose() { DestroyHandle(); }
}
}