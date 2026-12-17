const canvas=document.querySelector("canvas"), c=canvas.getContext("2d",{alpha:false}), art={};
const {sin,cos,min,max,abs,pow,sqrt,PI,exp,atan2,hypot}=Math, TAU=PI*2;
let t=0,grain, vignette;
const clamp=(v,l=0,h=1)=>max(l,min(h,v)), lerp=(a,b,u)=>a+(b-a)*u;
const lin=(a,b,x=t)=>clamp((x-a)/(b-a)), ease=x=>x*x*(3-2*x), s=(a,b,x=t)=>ease(lin(a,b,x));
const hump=(a,b,x=t)=>sin(PI*lin(a,b,x)), gate=(a,b,d,e,x=t)=>s(a,b,x)-s(d,e,x);
function key(x,...p){
 for(let i=2;i<p.length;i+=2)if(x<p[i])return lerp(p[i-1],p[i+1],s(p[i-2],p[i],x));
 return p[p.length-1];
}
const k=(...p)=>key(t,...p);
function hash(i){let x=sin(i*755.319+7.48)*47376.342;return x-Math.floor(x)}
function group(x=0,y=0,rot=0,sx=1,sy=sx){c.save();c.translate(x,y); if(rot)c.rotate(rot);c.scale(sx,sy)}
function end(){c.restore()}
function alpha(a){c.globalAlpha*=clamp(a)}
function comp(v){c.globalCompositeOperation=v}
function stops(g,a){a.forEach((col,i)=>Array.isArray(col)?g.addColorStop(col[0],col[1]):g.addColorStop(i/(a.length-1),col));return g}
const grad=(x,y,u,v,...a)=>stops(c.createLinearGradient(x,y,u,v),a);
const rad=(x,y,r,...a)=>stops(c.createRadialGradient(x,y,0,x,y,r),a);
function paint(f,b,w=1){if(f){c.fillStyle=f;c.fill()}if(b){c.lineWidth=w;c.strokeStyle=b;c.stroke()}}
function path(d,f,b,w=1){let p=typeof d==='string'?new Path2D(d):d;if(f){c.fillStyle=f;c.fill(p)}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}return p}
const line=(d,b,w)=>path(d,null,b,w);
function oval(x,y,a,b,f,stroke,w=1,ang=0){c.beginPath();c.ellipse(x,y,abs(a),abs(b),ang,0,TAU);paint(f,stroke,w)}
function box(x,y,w,h,f,r=0,b,sw){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,b,sw)}
function glow(x,y,r,col,sy=1){group(x,y,0,1,sy);oval(0,0,r,r,rad(0,0,r,col,col.slice(0,7)+'00'));end()}
function spark(x,y,r,rot=0,col='#fff8c2'){
 if(r<.15)return;group(x,y,rot,r,r);
 path('M0 -1 Q.064 -.1 .82 0 Q.064 .08 0 1 Q-.064 .1 -.82 0 Q-.064 -.1 0 -1',col);end()
}
function shine(x,y,r,rot=0,col='#ffe573'){
 group();comp('lighter');glow(x,y,r*1.7,col+'77');spark(x,y,r,rot,'#fff8d9');end()
}
function shadow(x,y,w,h,col='#16296594'){group(x,y,0,w,h);glow(0,0,1,col);end()}
function star(x,y,r,angle=0,col='#ffe853'){
 group(x,y,angle,r);c.beginPath();for(let i=0;i<10;i++){let d=i*PI/5,a=i%2?.51:1;c.lineTo(a*sin(d),-a*cos(d))}c.closePath();paint(col);end()
}
function camera(x,y,z){group(640,360,0,z);c.translate(-x,-y)}
function backdrop(f){c.drawImage(art[f],0,0,1280,720)}
function white(a,color='#fff9df'){if(a>0){group();alpha(a);box(-100,-100,1480,920,color);end()}}
function screenFinish(){
 group();box(0,0,1280,720,vignette);comp('soft-light');alpha(.17);box(0,0,1280,720,grain);end()
}
function snowfall(front=false){
 group();
 for(let i=0;i<(front?39:190);i++){
 let j=i+(front?500:0), z=hash(j+4),r=front?2+z*4:.75+z*1.9;
 let x=(hash(j+7)*1450+(22+z*25)*t+25*sin(1.4*t+j))%1450-70,y=(hash(j+811)*830+t*(27+r*17))%830-60;
 c.globalAlpha=(front?.34:.79)*(.74+.26*cos(4*t+j));
 if(front)glow(x,y,r*1.8,'#ffffffed');else oval(x,y,r,r,'#f4fcff')
 }end()
}
function flares(x,y,r,count,start,life,color='#ffda79',speed=1){
 let dt=t-start;if(dt<0||dt>life)return;
 group(x,y);comp('lighter');
 for(let i=0;i<count;i++){
 let q=dt/life,d=TAU*hash(i+202)+.3*q,a=(.2+.8*hash(i+1))*r*(1-(1-q)**3);
 let u=cos(d)*a,v=sin(d)*a+q*q*r*.52*speed;
 c.globalAlpha=(1-s(.48,1,q))*(.62+.38*sin(i+dt*13));
 if(i%4===0)shine(u,v,3+hash(i+2)*11*(1-q),q*2,color);
 else oval(u,v,1+hash(i+7)*2,1+hash(i+7)*2,color)
 }end()
}
function rocket(x,y,a,b,start,life){
 let u=(t-start)/life;if(u<0||u>1.5)return;
 group();comp('lighter');
 for(let i=0;i<50;i++){let p=u-i*.008;if(p<0||p>1)continue;
 let X=lerp(x,a,p)+32*sin(5*p)*(1-p), Y=lerp(y,b,p);
 if(!i)shine(X,Y,22);else oval(X+hash(i)*7,Y,3-i*.05,5-i*.09,'#ffcb68')
 }end()
}
// Group trails by age. One stroke per group keeps the midnight display smooth.
function firework(x,y,r,start,col,duration=1.85,n=42){
 let u=lin(start,start+duration);if(u===0||u===1)return;
 group(x,y);comp('lighter');
 let fade=1-s(.5,.98,u);
 glow(0,0,r*.95,col+(u<.13?'54':'12'));
 if(u<.16)shine(0,0,r*.39*(1-u/.16));
 let tails=[new Path2D(),new Path2D(),new Path2D(),new Path2D()],heads=new Path2D(),rays=new Path2D();
 for(let i=0;i<n;i++){
 let a=TAU*(i+.45*hash(i+11))/n,L=r*(.82+.23*hash(i+44))*(i%3?1:.64);
 let X,Y,dx=cos(a)*L,dy=sin(a)*L;
 let h=2.75+.64*sin(i+u*27);
 for(let j=0;j<=4;j++){
 let q=max(0,u-j*.047),u1=1-q,l=1-u1*u1*u1*u1;
 let px=l*dx,py=l*dy+r*.47*q*q;
 if(j){
 let p=tails[j-1];p.moveTo(X,Y);p.lineTo(px,py)
 }else{
 heads.moveTo(px+h,py);heads.arc(px,py,h,0,TAU);
 if(i%3===1){
 let v=13.2*(1-u*.5);
 rays.moveTo(px-v,py);rays.lineTo(px-1,py-1);rays.lineTo(px,py-v);rays.lineTo(px+1,py-1);rays.lineTo(px+v,py);rays.lineTo(px+1,py+1);rays.lineTo(px,py+v);rays.lineTo(px-1,py+1);rays.closePath();
 }
 }
 X=px;Y=py;if(!q)break
 }
 }
 for(let i=3;i>=0;i--){c.globalAlpha=fade*[.83,.48,.28,.11][i];line(tails[i],col,3.8-i*.65)}
 c.globalAlpha=.085*fade;line(heads,col,13);
 c.globalAlpha=.24*fade;line(heads,col,5.3);
 c.globalAlpha=fade;path(rays,col);path(heads,'#fffada');end()
}
