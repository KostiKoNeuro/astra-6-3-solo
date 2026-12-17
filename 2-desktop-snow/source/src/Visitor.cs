using System;

namespace Snowlight {
internal sealed partial class World {
    // A small, occasional visitor on the primary taskbar.
    Ledge visitor;
    int perch;
    double arrival=9,hello=-10;
    float guestX,guestY;
    bool lookLeft,near;
    void Visit() {
        if(time<arrival)return;
        if(visitor!=null&&!ledges.Contains(visitor))visitor=null;
        if(visitor==null) {
            foreach(var a in ledges) {
                if(!a.task || a.box.Left!=0 || a.box.Width<300)continue;
                int j=(int)(a.n*(hello<0?.116f:.08f+Rand()*.18f));
                for(int k=j-5;k<=j+5;k++) {
                    if(a.Free(k)&&a.depth[k]>7 && a.depth[k]>a.depth[j])j=k;
                }
                if(a.depth[j]<7 || Math.Abs(cursor.X-a.X(j))+Math.Abs(cursor.Y-a.box.Top)<96*a.scale)continue;
                perch=j;visitor=a;hello=time;arrival=time;near=false;
                Puff(a.X(j),a.box.Top-a.Height(j),a.scale,14,58,0);
                break;
            }
        }
        if(visitor==null)return;
        Ledge bank=visitor;
        float z=bank.scale;
        perch=Math.Min(perch,bank.n);
        guestX=bank.X(perch);guestY=bank.box.Top-bank.Height(perch)+2*z;
        if(Math.Abs(cursor.X-guestX)>7*z)lookLeft=cursor.X<guestX;
        float dx,dy;
        float cy=guestY-15*z;
        float dist=moving?MouseDistance(guestX,cy,out dx,out dy):Sqr(cursor.X-guestX)+Sqr(cursor.Y-cy);
        if(dist<Sqr(31*z)||bank.depth[perch]<4) {
            Puff(guestX,cy,z,43,118,0);
            visitor=null;arrival=time+35+Rand()*24;
        } else {
            if(dist<Sqr(213*z)) {
                if(!near&&time-hello>2)hello=time;
                near=true;
            } else near=false;
            if(time-hello>23)hello=time;
        }
    }
    void DrawVisitor(Gpu gpu) {
        float z=visitor.scale;
        float age=(float)(time-arrival);
        float anim=Clamp(age/.48f,0,1);
        if(anim<.016f)return;
        float size=39*z*(1-(1-anim)*(1-anim)+.11f*Sin(3.141593f*anim));
        float t=(float)(time-hello);
        float bob=1.28f*Sin(age*3.6f)*z;
        int pose=0;
        if(t<1.91f) {
            pose=t<.21f||t>1.73f?1:(Sin((t-.21f)*14)>.1f?3:2);
            bob-=Math.Abs(Sin(t*6.59f))*2*z;
        } else if(age%4.7f<.16f)pose=4;
        gpu.Snowman(pose,guestX,guestY+bob,size,lookLeft);
    }
}
}