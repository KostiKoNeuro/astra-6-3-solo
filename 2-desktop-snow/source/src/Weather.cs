using System;
using System.Collections.Generic;
using System.Drawing;

namespace Snowlight {
internal sealed partial class World {
    struct Flake {
        public float x,y,speed,phase,drift,r,spin,dx,dy,depth;
        public int id,alpha;
        public bool settles;
    }
    sealed class Cloud {
        public Gpu.Surface s;
        public Flake[] flakes;
        public int n;
        public float population;
    }
    struct Piece {
        public float x,y,vx,vy,life,age,r,angle,spin,scale,wide;
        public int id;
        public IntPtr ignore;
    }
    const int Powder=9,Shard=16;
    readonly int[] density={0,185,340,565,890,1340};
    readonly List<Cloud> clouds=new List<Cloud>();
    readonly Piece[] pieces=new Piece[12500];
    int count;
    float wind;
    Point cursor,last;
    float mx,my,mouseD,mouseD2;
    float cursorScale=1;
    bool moving;
    public World(List<Gpu.Surface> displays,int level) {
        Level=level;
        screens=displays;
        foreach(var s in screens) {
            var c=new Cloud{s=s};
            c.flakes=new Flake[Population(s,5)];
            c.n=Population(s,Level); c.population=c.n;
            for(int i=0;i<c.n;i++) Spawn(c,ref c.flakes[i],true);
            clouds.Add(c);
        }
        Win.GetCursorPos(out cursor);
    }
    int Population(Gpu.Surface s,int level) {
        float area=(float)s.area.Width*s.area.Height/(1920*1080*s.scale*s.scale);
        return (int)Math.Min(4250,Math.Max(48,density[level]*area));
    }
    void Spawn(Cloud c,ref Flake f,bool scatter) {
        var s=c.s;
        float z=Rand();
        bool crystal=Rand()<.069f;
        f.x=s.X+s.area.Width*Rand();
        f.y=scatter?s.Y+s.area.Height*Rand():s.Y-16*s.scale;
        f.depth=z;
        f.speed=(30+z*z*79+25*Rand())*s.scale;
        f.phase=Rand()*6.28f;
        f.drift=.54f+Rand()*.78f;
        f.spin=Signed()*1.25f;
        f.dx=f.dy=0;
        f.settles=Rand()<.61f;
        f.id=crystal?random.Next(6):(z>.44f&&z<.91f?8:9);
        f.r=(crystal?4.8f+z*6.2f:1.21f+z*z*4.1f+.76f*Rand())*s.scale;
        f.alpha=(int)(crystal?144+z*110:110+z*151);
        if(crystal)f.speed*=.83f;
    }
    void Flakes(Cloud c,float dt) {
        var s=c.s;
        float scale=s.scale;
        int target=Population(s,Level);
        c.population+=(target-c.population)*Math.Min(1,dt*1.8f);
        int n=(int)Math.Round(c.population);
        for(int k=c.n;k<n;k++) Spawn(c,ref c.flakes[k],true);
        c.n=n;
        float damp=(float)Math.Exp(-dt*4);
        float breeze=wind*scale;
        for(int i=0;i<c.n;i++) {
            StepFlake(c,ref c.flakes[i],dt,damp,breeze,scale);
        }
    }
    void StepFlake(Cloud c,ref Flake f,float dt,float damp,float breeze,float scale) {
        var s=c.s;
        float old=f.y;
        float swing=Sin(time*f.drift+f.phase);
        f.x+=(f.dx+breeze*(.65f+f.depth*.7f)+swing*(10+19*f.depth)*scale)*dt;
        f.y+=(f.dy+f.speed*(1+.103f*Sin(f.phase+time*1.61f)))*dt;
        f.dx*=damp; f.dy*=damp;
        if(moving) {
            float dx,dy;
            float dist=MouseDistance(f.x,f.y,out dx,out dy);
            float radius=61*scale;
            if(dist<radius*radius) {
                float t=Clamp(1-dist/(radius*radius),0,1);
                f.dx+=t*(dx*2.1f+mx*.6f);
                f.dy+=t*(dy*2.1f+my*.6f-14*scale);
                f.dx=Clamp(f.dx,-220*scale,220*scale); f.dy=Clamp(f.dy,-220*scale,220*scale);
            }
        }
        if(f.x<s.X-12*scale) f.x=s.R+10*scale;
        if(f.x>s.R+12*scale) f.x=s.X-10*scale;
        if(f.y>s.B+15*scale) { Spawn(c,ref f,false);return; }
        if(!f.settles || f.y<old)return;
        int i;
        Ledge a=Impact(f.x,old,f.y,f.r*.47f,IntPtr.Zero,out i);
        if(a==null)return;
        a.Deposit(i,.32f+f.r/scale*.17f,5+f.r/scale);
        if(f.r>5*scale && Rand()<.38f) Puff(f.x,f.y,scale,3,24,0);
        // Replace captured flakes aloft or in the air below a sill. This keeps
        // lower windows supplied even under a maximized window.
        Spawn(c,ref f,Rand()<.52f);
    }
    Ledge Impact(float x,float old,float y,float rad,IntPtr ignore,out int idx) {
        float best=float.MaxValue;
        Ledge hit=null;
        idx=0;
        for(int k=0;k<ledges.Count;k++) {
            Ledge a=ledges[k];
            if(x<a.box.Left || x>=a.box.Right || old>a.box.Top+4*a.scale ||
                y+rad<a.box.Top-80*a.scale || a.handle==ignore || time<a.until)continue;
            int i=a.Index(x);
            if(!a.Free(i))continue;
            float roof=a.box.Top-a.Height(i);
            if(y+rad<roof || old+rad>roof+3*a.scale || roof>=best)continue;
            idx=i; best=roof;hit=a;
        }
        return hit;
    }
    void Add(Piece p) {
        if(count<pieces.Length)pieces[count++]=p;
    }
    void Puff(float x,float y,float z,int n,float speed,float drift) {
        for(int i=0;i<n;i++) {
            float d=Rand();
            Add(new Piece{x=x+Signed()*5*z,y=y+Signed()*3*z,
                vx=(Signed()*speed+drift)*z,vy=-(.08f+.92f*d)*speed*z,
                r=(.82f+Rand()*2.8f)*z,life=.39f+Rand()*.57f,id=Rand()<.12f?12:Powder,scale=z});
        }
    }
    void Shed(Ledge a,bool shake) {
        float z=a.scale;
        for(int i=1;i<a.n;) {
            int end=Math.Min(a.n,i+random.Next(2,a.depth[i]>8?9:6));
            while(end>i+1 && !a.Free(end-1))end--;
            int mid=(i+end)/2;
            float h=a.depth[mid];
            if(a.Free(mid) && h>.7f) {
                float x=(a.X(i)+a.X(end))*.5f;
                float y=a.box.Top-a.Height(mid)*.48f+1*z;
                float side=shake?-.105f*a.vx/z:0;
                float vx=(Signed()*(shake?113:56)+side)*z;
                float vy=(shake?-44-.07f*a.vy/z:-13)*z+Signed()*(shake?90:54)*z;
                if(h>2) Add(new Piece{x=x,y=y,vx=vx,vy=vy,r=(h+3)*.57f*z,
                    wide=(end-i)*a.pitch*.62f,id=Shard+random.Next(4),
                    angle=Signed()*.23f,spin=Signed()*(shake?7:4),life=5,scale=z,ignore=a.handle});
                Puff(x,y,z,3+(int)(h*.12f),shake?137:74,side*.7f);
            }
            i=end;
        }
        Array.Clear(a.depth,0,a.depth.Length);
    }
    void Debris(float dt) {
        int i=0;
        while(i<count) {
            Piece p=pieces[i];
            p.age+=dt;
            float z=p.scale;
            bool shard=p.id>=Shard;
            float old=p.y;
            if(shard) {
                p.vx+=(wind*z-p.vx)*dt*.61f;
                p.vy=Math.Min(880*z,p.vy+dt*916*z);
                p.angle+=dt*p.spin;
            } else if(p.id==Powder) {
                p.vx+=(wind*z-p.vx)*dt*1.72f;
                p.vy+=dt*316*z;
            } else {
                p.vx*=1-2*dt;
                p.vy+=dt*55*z;
                p.angle+=dt*p.spin;
            }
            p.x+=dt*p.vx; p.y+=dt*p.vy;
            if(shard && p.age>.09f && p.vy>0 && Rand()<dt*4) {
                Puff(p.x,p.y,z,1,34,p.vx*.36f/z);
                p.r*=.97f;p.wide*=.978f;
            }
            if(shard&&p.vy>0) {
                int q;
                Ledge a=Impact(p.x,old,p.y,p.r*.55f,p.ignore,out q);
                if(a!=null) {
                    a.Deposit(q,Math.Min(6,p.r*.65f/z),9+p.wide/z*1.3f);
                    Puff(p.x,p.y,z,5,97,p.vx*.21f/z);
                    p.age=p.life;
                }
            }
            if(p.age>=p.life) { pieces[i]=pieces[--count];continue; }
            pieces[i++]=p;
        }
    }
    float MouseDistance(float x,float y,out float dx,out float dy) {
        dx=x-last.X;dy=y-last.Y;
        float u=Clamp((dx*mx+dy*my)/mouseD2,0,1);
        dx-=mx*u;dy-=my*u;
        return dx*dx+dy*dy;
    }
    float trailStep;
    void CursorWind() {
        last=cursor;
        if(!Win.GetCursorPos(out cursor))cursor=last;
        mx=cursor.X-last.X; my=cursor.Y-last.Y;
        mouseD2=mx*mx+my*my;
        moving=mouseD2>0 && mouseD2<1550*1550;
        if(!moving)return;
        foreach(var screen in screens) if(screen.area.Contains(cursor))cursorScale=screen.scale;
        mouseD=(float)Math.Sqrt(mouseD2);
        float z=cursorScale;
        for(trailStep+=mouseD;trailStep>=4.2f*z;trailStep-=4.2f*z) {
            float u=1-trailStep/mouseD;
            float x=last.X+mx*u,y=last.Y+my*u;
            float size=Rand();
            int id=size>.945f?random.Next(6):size>.72f?12:8;
            Add(new Piece{x=x+Signed()*4*z,y=y+Signed()*4*z,
                vx=(Signed()*28+6)*z,vy=Signed()*23*z,r=(1.2f+size*size*(id==12?7:id==8?2:5.5f))*z,
                scale=z,id=id,life=.43f+Rand()*.46f,angle=Signed()*.54f,spin=Signed()*2});
        }
        foreach(var a in ledges) {
            if(a.box.Right<Math.Min(last.X,cursor.X)-28*z || a.box.Left>Math.Max(last.X,cursor.X)+28*z ||
                a.box.Top<Math.Min(last.Y,cursor.Y)-30*z || a.box.Top>Math.Max(last.Y,cursor.Y)+112*z)continue;
            int lo=Math.Max(0,a.Index(Math.Min(last.X,cursor.X)-32*z));
            int hi=Math.Min(a.n,a.Index(Math.Max(last.X,cursor.X)+32*z));
            float radius=23*z;
            for(int i=lo;i<=hi;i++) {
                if(!a.Free(i))continue;
                float x=a.X(i),h=a.Height(i),y=a.box.Top;
                float dx,dy;
                float dist=MouseDistance(x,y-h*.5f,out dx,out dy);
                float localY=Clamp(y-h*.5f-dy,y-h,y);
                dist=MouseDistance(x,localY,out dx,out dy);
                if(dist>=radius*radius)continue;
                float removed=a.depth[i]*(1-dist/(radius*radius))*.87f;
                a.depth[i]-=removed;
                if(removed>.95f)Puff(x,y-h*.55f,z,1+(int)(removed*.12f),88,Clamp(mx*.95f,-90,90));
            }
        }
    }
    public void Step(float dt) {
        time+=dt;
        wind=12*Sin(time*.47f)+18*Sin(time*.118f+1)+7*Sin(time*.91f);
        UpdateEdges(dt);
        CursorWind();
        Visit();
        foreach(var c in clouds)Flakes(c,dt);
        Debris(dt);
    }
    public void Draw(Gpu gpu,int index) {
        Cloud c=clouds[index];
        gpu.Begin(c.s);
        for(int i=0;i<c.n;i++) {
            Flake f=c.flakes[i];
            float wave=Sin(f.phase*4+time*1.8f);
            int alpha=(int)(f.alpha*(.89f+.15f*wave));
            float spin=f.id>=8?0:(float)((f.phase+time*f.spin)%6.283185307);
            gpu.Sprite(f.id,f.x,f.y,f.r,spin,Gpu.Ink(0xffffff,alpha));
            if(f.depth>.79f&&wave>.90f)
                gpu.Sprite(12,f.x,f.y,f.r*2,spin,Gpu.Ink(0xf0fcff,(int)((wave-.9f)*1350)));
        }
        for(int j=ledges.Count-1;j>=0;j--) DrawBank(gpu,ledges[j]);
        if(visitor!=null && c.s.area.Contains(visitor.box.Left+8,visitor.box.Top))DrawVisitor(gpu);
        for(int i=0;i<count;i++) {
            Piece p=pieces[i];
            float u=p.age/p.life;
            if(p.id>=Shard) gpu.Chunk(p.id-16,p.x,p.y,p.wide,p.r,p.angle,Gpu.Ink(0xffffff,(int)(Math.Min(1,5-5*u)*255)));
            else {
                float r=p.r*(1-.48f*u);
                if(p.id==12)r*=1.37f;
                gpu.Sprite(p.id,p.x,p.y,r,p.angle,Gpu.Ink(p.id==8?0xb3eaffu:0xffffffu,(int)(250*(1-u*u))));
            }
        }
        gpu.End();
    }
}
}