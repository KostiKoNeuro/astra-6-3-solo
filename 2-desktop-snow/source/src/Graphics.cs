using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Reflection;
using System.Collections.Generic;
using System.Text;
using System.Runtime.InteropServices;
using System.Security;

// Direct3D 11 and DirectComposition. Only the COM slots used below are imported.
// Everything created on the drawing thread stays on that thread.
namespace Snowlight {
[SuppressUnmanagedCodeSecurity]
internal unsafe sealed class Gpu : IDisposable {
    [DllImport("d3d11.dll")] static extern int D3D11CreateDevice(IntPtr adapter, int driver, IntPtr module, int flags, IntPtr levels, int count, int sdk, out IntPtr device, out int level, out IntPtr context);
    [DllImport("dcomp.dll")] static extern int DCompositionCreateDevice(IntPtr dxgi, ref Guid iid, out IntPtr device);
    [DllImport("d3dcompiler_47.dll")] static extern int D3DCompile(byte[] src, IntPtr length, string file, IntPtr defines, IntPtr include, string entry, string profile, int flags, int flags2, out IntPtr code, out IntPtr errors);

    delegate int GetObject(IntPtr self, out IntPtr obj);
    delegate int GetParent(IntPtr self, ref Guid id, out IntPtr obj);
    delegate int GetBuffer(IntPtr self, int index, ref Guid id, out IntPtr obj);
    delegate int CreateChain(IntPtr self, IntPtr dev, int* desc, IntPtr restrict, out IntPtr chain);
    delegate int CreateTarget(IntPtr self, IntPtr hwnd, int top, out IntPtr target);
    delegate int SetObject(IntPtr self, IntPtr obj);
    delegate int Commit(IntPtr self);
    delegate int PresentFn(IntPtr self, int interval, int flags);
    delegate int CreateResource(IntPtr self, int* desc, void* init, out IntPtr obj);
    delegate int CreateView(IntPtr self, IntPtr resource, IntPtr desc, out IntPtr obj);
    delegate int CreateState(IntPtr self, void* desc, out IntPtr obj);
    delegate void SetState(IntPtr self, IntPtr state);
    delegate void SetLayout(IntPtr self, int mode);
    delegate int CreateInputLayout(IntPtr self, Element* elements, int n, IntPtr bytecode, IntPtr size, out IntPtr layout);
    delegate int CreateShader(IntPtr self, IntPtr bytecode, IntPtr size, IntPtr linkage, out IntPtr shader);
    delegate IntPtr Blob(IntPtr self);
    delegate void SetShader(IntPtr self, IntPtr shader, IntPtr instances, int n);
    delegate void SetArray(IntPtr self, int slot, int n, ref IntPtr items);
    delegate void SetBuffers(IntPtr self, int slot, int n, ref IntPtr items, ref int stride, ref int offset);
    delegate void SetBlend(IntPtr self, IntPtr state, IntPtr factor, uint mask);
    delegate void SetTargets(IntPtr self, int n, ref IntPtr items, IntPtr depth);
    delegate void SetViewports(IntPtr self, int n, float* viewport);
    delegate void ClearFn(IntPtr self, IntPtr view, float* rgba);
    delegate void DrawFn(IntPtr self, int size, int offset);
    delegate int MapFn(IntPtr self, IntPtr resource, int slot, int mode, int flags, out Mapped mem);
    delegate void UnmapFn(IntPtr self, IntPtr resource, int slot);
    [StructLayout(LayoutKind.Sequential)]
    struct Mapped { internal IntPtr data; internal int rowPitch,depthPitch; }
    struct Init { internal IntPtr data; internal int pitch,slice; }
    struct Element {
        internal IntPtr name;
        internal int idx,fmt,slot,offset,cls,step;
        internal Element(IntPtr semantic,int index,int format,int start) {
            name=semantic; idx=index; fmt=format; slot=0; offset=start; cls=0; step=0;
        }
    }
    static T Method<T>(IntPtr instance, int slot) where T: class {
        IntPtr address=Marshal.ReadIntPtr(Marshal.ReadIntPtr(instance),slot*IntPtr.Size);
        return (T)(object)Marshal.GetDelegateForFunctionPointer(address,typeof(T));
    }
    readonly List<IntPtr> live=new List<IntPtr>();
    IntPtr device,context,dxgi,composition,factory,vertices;
    static IntPtr Z=IntPtr.Zero;
    static void Check(int hr) { if(hr<0) Marshal.ThrowExceptionForHR(hr); }
    void Own(int hr,ref IntPtr obj) { Check(hr); live.Add(obj); }

    MapFn map;
    UnmapFn unmap;
    DrawFn draw;
    SetTargets setTarget;
    SetViewports setView;
    ClearFn clear;
    public sealed class Surface {
        public Rectangle area;
        public IntPtr target,chain;
        public float scale;
        internal Func<int> present;
        public float X,Y,R,B;
    }

    const string Hlsl=@"
        struct V { float2 xy:TEXCOORD0; float2 uv:TEXCOORD1; float4 col:TEXCOORD2; };
        struct P { float4 p:SV_Position; float2 uv:TEXCOORD0; float4 col:COLOR0; };
        P vs(V vin) {
            P v;
            v.p=float4(vin.xy,0,1);
            v.uv=vin.uv;
            v.col=float4(vin.col.rgb*vin.col.a,vin.col.a);
            return v;
        }
        Texture2D sheet : register(t0);
        SamplerState smp : register(s0);
        float4 ps(P vin) : SV_Target {return sheet.Sample(smp,vin.uv)*vin.col;}
    ";
    void Shader(bool vertex) {
        IntPtr code,err,shader;
        var bytes=Encoding.ASCII.GetBytes(Hlsl);
        int hr=D3DCompile(bytes,(IntPtr)bytes.Length,null,Z,Z,vertex?"vs":"ps",vertex?"vs_4_0":"ps_4_0",0,0,out code,out err);
        if(err!=Z) Marshal.Release(err);
        Check(hr);
        try {
            var ptr=Method<Blob>(code,3)(code);
            var size=Method<Blob>(code,4)(code);
            Own(Method<CreateShader>(device,vertex?12:15)(device,ptr,size,Z,out shader),ref shader);
            Method<SetShader>(context,vertex?11:9)(context,shader,Z,0);
            if (!vertex) return;
            IntPtr name=Marshal.StringToHGlobalAnsi("TEXCOORD");
            try {
                Element* desc=stackalloc Element[3];
                desc[0]=new Element(name,0,16,0); // R32G32_FLOAT
                desc[1]=new Element(name,1,16,8);
                desc[2]=new Element(name,2,28,16); // RGBA8
                IntPtr layout;
                Own(Method<CreateInputLayout>(device,11)(device,desc,3,ptr,size,out layout),ref layout);
                Method<SetState>(context,17)(context,layout);
            } finally { Marshal.FreeHGlobal(name); }
        } finally { Marshal.Release(code); }
    }

    void Texture() {
        IntPtr tex,srv;
        using (var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("light.png"))
        using (var b=new Bitmap(stream)) {
            BitmapData pixels=b.LockBits(new Rectangle(0,0,b.Width,b.Height),ImageLockMode.ReadOnly,PixelFormat.Format32bppPArgb);
            try {
                var init=new Init{data=pixels.Scan0,pitch=pixels.Stride};
                // one immutable BGRA texture
                int* desc=stackalloc int[11];
            desc[0]=b.Width;desc[1]=b.Height;desc[2]=1;desc[3]=1;desc[4]=87;desc[5]=1;desc[6]=0;desc[7]=1;desc[8]=8;desc[9]=0;desc[10]=0;
                Own(Method<CreateResource>(device,5)(device,desc,&init,out tex),ref tex);
            } finally { b.UnlockBits(pixels); }
        }
        Own(Method<CreateView>(device,7)(device,tex,Z,out srv),ref srv);
        Method<SetArray>(context,8)(context,0,1,ref srv);
        // Linear filter, clamp, no mip levels
        int* sampler=stackalloc int[13];
            sampler[0]=21;sampler[1]=3;sampler[2]=3;sampler[3]=3;sampler[4]=0;sampler[5]=1;sampler[6]=1;sampler[7]=0;sampler[8]=0;sampler[9]=0;sampler[10]=0;sampler[11]=0;sampler[12]=0;
        IntPtr filt;
        Own(Method<CreateState>(device,23)(device,sampler,out filt),ref filt);
        Method<SetArray>(context,10)(context,0,1,ref filt);
    }
    public Gpu(bool software) {
        try {
            int level;
            int hr=D3D11CreateDevice(Z,software?5:1,Z,32,Z,0,7,out device,out level,out context);
            if(hr<0 && !software) hr=D3D11CreateDevice(Z,5,Z,32,Z,0,7,out device,out level,out context);
            Check(hr);
            live.Add(device);
            live.Add(context);
            IntPtr adapter;
            Guid id=new Guid("54ec77fa-1377-44e6-8c32-88fd5f44c84c");
            Own(Marshal.QueryInterface(device,ref id,out dxgi),ref dxgi);
            Own(Method<GetObject>(dxgi,7)(dxgi,out adapter),ref adapter);
            id=new Guid("50c83a1c-e072-4c48-87b0-3630fa36a6d0");
            Own(Method<GetParent>(adapter,6)(adapter,ref id,out factory),ref factory);
            id=new Guid("c37ea93a-e7aa-450d-b16f-9746cb0407f3");
            Own(DCompositionCreateDevice(dxgi,ref id,out composition),ref composition);

            Shader(true); Shader(false); Texture();
            int* buffer=stackalloc int[6];
            buffer[0]=Limit*20;buffer[1]=2;buffer[2]=1;buffer[3]=65536;buffer[4]=0;buffer[5]=0;
            Own(Method<CreateResource>(device,3)(device,buffer,null,out vertices),ref vertices);
            int stride=20,offset=0;
            Method<SetBuffers>(context,18)(context,0,1,ref vertices,ref stride,ref offset);
            Method<SetLayout>(context,24)(context,4);
            IntPtr raster,blend;
            int* rasterDesc=stackalloc int[10];
            rasterDesc[0]=3;rasterDesc[1]=1;rasterDesc[2]=0;rasterDesc[3]=0;rasterDesc[4]=0;rasterDesc[5]=0;rasterDesc[6]=1;rasterDesc[7]=0;rasterDesc[8]=0;rasterDesc[9]=0;
            Own(Method<CreateState>(device,22)(device,rasterDesc,out raster),ref raster);
            Method<SetState>(context,43)(context,raster);
            int* blendDesc=stackalloc int[66];
            blendDesc[0]=blendDesc[1]=0;
            for (int k=2;k<66;k+=8) {
                blendDesc[k]=1; blendDesc[k+1]=2; blendDesc[k+2]=6; blendDesc[k+3]=1;
                blendDesc[k+4]=2; blendDesc[k+5]=6; blendDesc[k+6]=1; blendDesc[k+7]=15;
            }
            Own(Method<CreateState>(device,20)(device,blendDesc,out blend),ref blend);
            Method<SetBlend>(context,35)(context,blend,Z,0xffffffff);
            setTarget=Method<SetTargets>(context,33);
            setView=Method<SetViewports>(context,44);
            clear=Method<ClearFn>(context,50);
            map=Method<MapFn>(context,14);
            unmap=Method<UnmapFn>(context,15);
            draw=Method<DrawFn>(context,13);
        } catch { Dispose(); throw; }
    }
    public Surface Attach(IntPtr window,Rectangle box,float scale) {
        Surface s=new Surface{area=box,scale=scale,X=box.X,Y=box.Y,R=box.Right,B=box.Bottom};
        int* desc=stackalloc int[12];
            desc[0]=box.Width;desc[1]=box.Height;desc[2]=87;desc[3]=0;desc[4]=1;desc[5]=0;desc[6]=32;desc[7]=2;desc[8]=0;desc[9]=3;desc[10]=1;desc[11]=0;
        Own(Method<CreateChain>(factory,24)(factory,device,desc,Z,out s.chain),ref s.chain);
        IntPtr tex,visual,root;
        Guid id=new Guid("6f15aaf2-d208-4e89-9ab4-489535d34f9c");
        Own(Method<GetBuffer>(s.chain,9)(s.chain,0,ref id,out tex),ref tex);
        Own(Method<CreateView>(device,9)(device,tex,Z,out s.target),ref s.target);
        Own(Method<CreateTarget>(composition,6)(composition,window,1,out root),ref root);
        Own(Method<GetObject>(composition,7)(composition,out visual),ref visual);
        Check(Method<SetObject>(visual,15)(visual,s.chain));
        Check(Method<SetObject>(root,3)(root,visual));
        Check(Method<Commit>(composition,3)(composition));
        var present=Method<PresentFn>(s.chain,8);
        s.present=delegate { return present(s.chain,0,8); }; // DO_NOT_WAIT
        return s;
    }
    public void Dispose() {
        if (v!=null) { unmap(context,vertices,0); v=null; }
        for (int i=live.Count-1;i>=0;i--) Marshal.Release(live[i]);
        live.Clear();
    }
    const int Limit=196608;
    struct Vertex {
        public float x,y,u,w;
        public uint c;
        public Vertex(float X,float Y,uint color) { x=X;y=Y;u=.0625f;w=.375f;c=color; }
        public Vertex(float X,float Y,float U,float W,uint color) { x=X;y=Y;u=U;w=W;c=color; }
    }
    int n;
    Vertex* v;
    float sx,sy,tx,ty;
    void Start() {
        Mapped mem;
        Check(map(context,vertices,0,4,0,out mem));
        v=(Vertex*)mem.data; n=0;
    }
    void Flush() {
        unmap(context,vertices,0); v=null;
        if(n!=0) draw(context,n,0);
    }
    public Surface screen;
    public void Begin(Surface s) {
        screen=s;
        sx=2f/s.area.Width; sy=-2f/s.area.Height; tx=-s.X*sx-1; ty=1-s.Y*sy;
        setTarget(context,1,ref s.target,Z);
        float* vp=stackalloc float[6];
            vp[0]=0;vp[1]=0;vp[2]=s.area.Width;vp[3]=s.area.Height;vp[4]=0;vp[5]=1;
        setView(context,1,vp);
        float* black=stackalloc float[4];
            black[0]=0;black[1]=0;black[2]=0;black[3]=0;
        clear(context,s.target,black);
        Start();
    }
    public void End() {
        Flush();
        int hr=screen.present();
        if (hr!=unchecked((int)0x887a000a)) Check(hr);
    }
    void Six(Vertex a,Vertex b,Vertex c,Vertex d) {
        if(n>Limit-6) { Flush();Start(); }
        // A write-combined mapping must never be read back.
        Vertex* dst=v+n;
        dst[0]=a;dst[1]=b;dst[2]=c;
        dst[3]=c;dst[4]=b;dst[5]=d;
        n+=6;
    }
    // Packed RGBA, converted to premultiplied values by the vertex shader.
    public static uint Ink(uint rgb,int alpha) {
        return ((rgb>>16)&255)|(rgb&65280)|((rgb&255)<<16)|((uint)(alpha<0?0:alpha>255?255:alpha)<<24);
    }
    public void Band(float x,float y,float b,float xx,float yy,float bb,uint top,uint bottom) {
        x=x*sx+tx;xx=xx*sx+tx;
        Six(new Vertex(x,y*sy+ty,top),new Vertex(xx,yy*sy+ty,top),
            new Vertex(x,b*sy+ty,bottom),new Vertex(xx,bb*sy+ty,bottom));
    }
    public void Quad(float x,float y,float dx,float dy,float ax,float ay,uint a,uint b) {
        x=x*sx+tx;y=y*sy+ty;dx*=sx;dy*=sy;ax*=sx;ay*=sy;
        Six(new Vertex(x-dx-ax,y-dy-ay,a),new Vertex(x+dx-ax,y+dy-ay,a),
            new Vertex(x-dx+ax,y-dy+ay,b),new Vertex(x+dx+ax,y+dy+ay,b));
    }
    public void Snowman(int pose,float x,float y,float d,bool left) {
        float u=(pose*192+1)/1024f;
        float w=281/512f;
        float rx=sx*(left?-d:d)*.5f,ry=sy*d*.5f;
        x=x*sx+tx;y=(y-.42f*d)*sy+ty;
        Six(new Vertex(x-rx,y-ry,u,w,0xffffffff),new Vertex(x+rx,y-ry,u+190/1024f,w,0xffffffff),
            new Vertex(x-rx,y+ry,u,w+190/512f,0xffffffff),new Vertex(x+rx,y+ry,u+190/1024f,w+190/512f,0xffffffff));
    }
    public void Chunk(int id,float x,float y,float r,float height,float angle,uint color) {
        float c=(float)Math.Cos(angle),s=(float)Math.Sin(angle);
        float ax=(c*r-s*height)*sx, ay=(s*r+c*height)*sy;
        float bx=(c*r+s*height)*sx, by=(s*r-c*height)*sy;
        x=x*sx+tx;y=y*sy+ty;
        float u=.75f+(id&1)*.125f+.001f,w=(id>>1)*.25f+.002f;
        Six(new Vertex(x-ax,y-ay,u,w,color),new Vertex(x+bx,y+by,u+.123f,w,color),
            new Vertex(x-bx,y-by,u,w+.246f,color),new Vertex(x+ax,y+ay,u+.123f,w+.246f,color));
    }
    public void Sprite(int id,float x,float y,float r,float angle,uint color) {
        if(x+r<screen.X||x-r>screen.R||y+r<screen.Y||y-r>screen.B||(color>>24)==0)return;
        float c=angle==0?r:(float)Math.Cos(angle)*r, s=angle==0?0:(float)Math.Sin(angle)*r;
        float ax=(c-s)*sx,ay=(s+c)*sy,bx=(c+s)*sx,by=(s-c)*sy;
        x=x*sx+tx;y=y*sy+ty;
        float u=(id&7)*.125f+.00052f,w=(id>>3)*.25f+.001f;
        Six(new Vertex(x-ax,y-ay,u,w,color),new Vertex(x+bx,y+by,u+.124f,w,color),
            new Vertex(x-bx,y-by,u,w+.248f,color),new Vertex(x+ax,y+ay,u+.124f,w+.248f,color));
    }
}
}