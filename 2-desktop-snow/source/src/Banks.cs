using System;
namespace Snowlight {
internal sealed partial class World {
    static uint C(uint rgb,int alpha) { return Gpu.Ink(rgb,alpha); }
    static float Noise(int k) {
        uint v=(uint)k;
        v^=v>>16; v*=0x7feb352du;v^=v>>15;v*=0x846ca68bu;v^=v>>16;
        return (v&65535)/65535f;
    }
    struct Profile {
        public float x,top,bend,fold,baseY,cover;
    }
    Profile Sample(Ledge a,int i) {
        float h=a.depth[i],scale=a.scale;
        float x=a.X(i),taper=Clamp(h/3,0,1);
        float gap=a.box.Top-a.roof[i];
        float above=a.Height(i);
        float under=a.lip[i]*scale;
        if(!a.task && !a.ground && gap<9*scale) {
            // A maximized window gets a short overhanging cornice.
            under+=Math.Min(8,h*.29f)*scale*(1-Clamp(gap/(9*scale),0,1));
        }
        float top=Math.Max(a.box.Top-above,a.clip[i]);
        float bottom=Math.Max(top,a.box.Top+under*taper);
        float wave=.5f+.5f*Sin(.054f*i+a.seed*3)+.21f*Sin(.27f*i-3*a.seed);
        return new Profile{x=x,top=top,baseY=bottom,cover=taper,
            bend=top+(bottom-top)*(.38f+.19f*wave),
            fold=top+(bottom-top)*(.69f+.15f*wave)};
    }
    void DrawBank(Gpu g,Ledge a) {
        float z=a.scale,y=a.box.Top;
        var s=g.screen;
        if(a.box.Right<=s.X||a.box.Left>=s.R||y<s.Y-2||y>s.B+78*z)return;
        int start=Math.Max(0,a.Index(s.X)-1);
        int end=Math.Min(a.n,a.Index(s.R)+1);
        int seed=(int)(a.seed*813);
        Profile left=new Profile();
        bool active=false;
        for(int i=start;i<=end;i++) {
            if(!a.Free(i)) {active=false;continue;}
            Profile p=Sample(a,i);
            if(active && Math.Abs(left.top-p.top)<35*z) {
                float x=left.x,xx=p.x,b=left.baseY,bb=p.baseY;
                int alpha=(int)(255*Clamp((left.cover+p.cover)*1.55f,0,1));
                if(alpha>8) {
                    // Contact shadow, frosted surface and the translucent edge underneath.
                    g.Band(x,b, b+4.9f*z,xx,bb,bb+4.9f*z,C(0x183969,alpha*42/100),C(0x1e4174,0));
                    g.Band(x,left.top-1,left.top,xx,p.top-1,p.top,C(0x75bcf4,0),C(0xd4f3ff,alpha));
                    g.Band(x,left.top,left.bend,xx,p.top,p.bend,C(0xffffff,alpha),C(0xf5fcff,alpha));
                    g.Band(x,left.bend,left.fold,xx,p.bend,p.fold,C(0xeffaff,alpha),C(0xc6e7fe,alpha));
                    g.Band(x,left.fold,b,xx,p.fold,bb,C(0xc2e5ff,alpha),C(0x7aafe4,alpha*9/10));
                    g.Band(x,b,b+1,xx,bb,bb+1,C(0xb4e5ff,alpha*4/5),C(0x8cceff,0));

                    float noise=Noise(i+seed);
                    float depth=b-left.top;
                    if(depth>5*z && noise<.56f) {
                        float r=1+Noise(seed+3*i)*1.72f;
                        g.Sprite(8,x,left.top+.21f*z,r*z,0,C(0xffffff,187));
                    }
                    if(depth>8*z && noise>.43f) {
                        g.Sprite(8,x,left.bend+(Noise(seed+2*i)-.3f)*.54f*depth,
                            (.55f+noise)*z,0,C(0xffffff,186));
                    }
                    if(depth>10*z && noise<.044f && a.lip[i]>1.44f && !a.ground) {
                        float drop=(3+Noise(seed-i)*6)*z;
                        g.Band(x-1.42f*z,b-z,b+.4f*z, x,b-z,b+drop,C(0xc7eeff,225),C(0x87c8ff,119));
                        g.Band(x,b-z,b+drop,x+1.26f*z,b-z,b+.2f*z,C(0xe6faff,238),C(0x97dafa,158));
                        g.Sprite(8,x,b+drop-.3f*z,1.34f*z,0,C(0xfaffff,226));
                    }
                    if(depth>5*z && noise>.897f) {
                        float shimmer=Sin(time*2.36f+noise*516);
                        if(shimmer>.79f)g.Sprite(12,x,left.top,.8f*z+(shimmer-.79f)*43*z,.13f,C(0xffffff,(int)((shimmer-.79f)*1205)));
                    }
                }
            }
            left=p;active=true;
        }
    }
}
}
