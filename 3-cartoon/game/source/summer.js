
function flotsam(){
 let pinch=gate(23.16,23.46,24.37,24.68),float=lin(25.07,25.96);
 let bob=sin(t*5);
 if(t>=19.69){
 let arc=hump(20.28,21.22);
 group(k(19.69,547,20.14,557,20.65,522,21.1,489)+float*114,
 k(19.69,395,20.12,476,20.4,563,20.76,510,21.13,667,21.26,642,21.48,665)+bob*2-99*float,
 -.15*arc+.12*s(20.82,21.14)+.015*bob+1.53*float,
 .72-.16*s(20.45,21.12),.723-.17*s(20.4,21.18)-.13*hump(21.08,21.23));
 hat();end()
 }
 if(t>=19.63){
 let u=lin(19.63,20.14);
 group(548-64*sin(u*3.14)-7*u+98*float,435+207*u*u-45*float,.19-.25*u-.46*sin(u*3.14)+float*4,.68,.68-.29*u);
 glasses();end()
 }
 if(t>=20.32){
 let u=lin(20.32,20.97);
 let shake=hump(23.47,23.85);
 let x=565+61*u+19*pinch,y=549-404*u*(1-u)+77*u-hump(20.97,21.18)*21-12*pinch-36*shake;
 group(x+33*float,y-107*float,.67*(1-u)+u*TAU+.108*pinch+.2*shake+float*4.9);
 carrot(0,0,.045,.78+.35*u,.7+.08*u);end()
 }
}
function visitor(){
 if(t<21.42)return;
 let run=gate(21.42,21.48,22.43,22.61)+gate(24.29,24.41,24.72,24.83);
 let inspect=gate(22.39,22.82,23.52,23.81);
 let reach=gate(22.78,23.36,23.52,23.85)+gate(24.01,24.22,24.3,24.56);
 let panic=s(24.34,24.61),hit=s(24.75,25.13),float=lin(25.04,26.13);
 let x=k(21.42,1227,22.45,883,22.68,897,23.35,864,23.87,895,24.28,868,24.8,948,25.03,922,25.35,840,26.09,724);
 let y=610+run*4*cos(t*35)-39*hump(23.56,23.99)-83*hump(24.35,24.88)-71*float;
 shadow(x,649,116,15,'#b45a2488');
 crab(x,y,.737+.028*inspect,-.19*inspect+.04*sin(6*t)+.14*panic+float*6.8,{run,reach,raise:.7*hump(23.54,24)+panic,look:-1+1.21*panic,lift:.83-1.81*panic,pinch:k(22.6,.15,23.1,.94,23.4,.02,23.68,.9,24.13,.23,24.36,.06,24.74,1),blink:hump(22.51,22.72)+hump(23.33,23.47),shock:hump(23.56,24.1)*.81+panic,smile:.89-.96*inspect-.7*panic})
}
function incoming(){
 let front=s(24.67,25.22),back=s(25.25,26.24);
 if(!front)return;
 group();
 let y=517+front*218-back*196,x=0;
 c.beginPath();c.moveTo(0,470);c.lineTo(1279,470);
 let knots=[];
 for(let i=0;i<=112;i++){
 let xx=1280-1280*i/112,yy=y+9*sin(xx*.025+t*4)+6*sin(xx*.064-t*5)+6*sin(8*t+xx*.09);
 c.lineTo(xx,yy);knots.push([xx,yy])
 }
 c.closePath();paint(grad(0,472,0,y,'#1abdbc00','#1ccddcf2','#95f8f2','#e7ffff'),'#e8ffff',2);
 for(let [i,[x,y]] of knots.entries()){
 oval(x,y,9+hash(i)*16,2+hash(i+44)*7,'#fffceb');
 oval(x-5,y-27*hash(i*7),5+hash(i)*8,1+hash(i+44)*3,'#fffcefab')
  }
 for(let j=0;j<42;j++){
  let x=132+hash(j+701)*1100;
  let v=(hash(j+213)+t*1.25)%1;
  oval(x,479+v*(y-479),3+19*hash(j),1.5,'#fffddd91');
 }
 end()
}
function summer(){
 let z=1+.07*s(14.46,17.94),cx=640,cy=360;
 if(t>=17.98&&t<19.78){z=1.69+.24*s(17.98,19.78);cx=555;cy=378+85*s(19.14,19.8)}
 if(t>=19.78){z=k(19.78,1.18,20.39,1.22,21.13,1.64,22.49,1.92,23.56,1.97,24.32,1.9,24.95,1.14,25.87,1.37);
 cx=k(19.78,569,20.38,567,21.14,579,22.67,709,23.41,711,24.85,639);
 cy=k(19.78,400,20.32,416,21.12,491,22.44,527,24.46,529,25.11,392,25.73,415)}
 camera(cx,cy,z);shore();
 if(t>=19.59&&t<25.51){
 let m=s(19.45,20.63)*(1-s(25.01,25.51));
 pool(551+36*m,649-16*m,19+255*m,2+49*m);
 ring(598,646,72,lin(20.06,20.5));ring(701,638,74,lin(20.96,21.56));ring(531,648,131,lin(21.12,21.88));
 ring(713,635,80,lin(23.34,24.12))
 }
 if(t<20.7)beachActor();
 if(t>=19.69){
 incoming();
 group(660,532-93*s(25.29,25.98),0,1-.69*s(25.09,26.16));c.translate(-660,-532);
 flotsam();visitor();end();
 splash(541,642,20.135,117,68,.51,21);splash(554,647,20.46,345,165,.88,51);splash(493,645,21.12,181,101,.56,16);
 splash(718,631,23.41,86,64,.47,11);
 splash(672,639,25.01,560,179,.87,125);
 splash(889,618,24.99,288,162,.91,82,'#fffde9')
 }
 end();
 white(1-s(14.44,14.97));wash()
}
function wash(){
 if(t<25.7||t>27.16)return;
 let u=s(25.7,26.38)-s(26.38,27.16);
 let y=861-u*1090;
 group(0,y);
 box(0,0,1280,1220,grad(0,0,0,810,'#fcffff','#72f8f1','#00c5d5','#0781bf'));
 for(let i=0;i<68;i++){
 let x=hash(i)*1340,m=(hash(i+150)+t*.55)%1;
 bubble(x+19*sin(i+t*6),m*1013,4+hash(i+44)*23,.61*pow(sin(m*PI),2));
 }
 for(let i=0;i<56;i++){
 let x=i*26-60,a=53*sin(i*.27+t*6)+33*sin(i*.14+t*4.5);
 oval(x,a,44,86+hash(i)*41,'#faffff');
 oval(x,a-151*hash(70+i),5+17*hash(i),9+21*hash(i),'#fbffff')
 }end()
}

// Sideways steps, eyestalks and two independently hinged pincers.
function claw(x,y,r,d,open){
 group(x,y,r,d,1);
 let shell=rad(-11,-22,52,'#ffbe63','#ff5b25','#f22624','#aa1026');
 path('M-18 15 Q-36 3 -31 -27 Q-27 -49 -12 -52 Q-13 -32 2 -23 Q22 -8 17 8 Q4 23 -18 15Z',shell,'#b62127',2);
 group(8,4,.68*open);
 path('M-4 6 C31 2 17 -35 4 -43 Q10 -26 -10 -20Z',grad(0,-35,9,9,'#ff9252','#ff492b','#b5182a'),'#b62127',1.6);end();
 oval(-23,-22,4,11,'#fff4a3bf',null,0,.25);end()
}
function crab(x,y,size,rot,opt={}){
 const {run=0,reach=0,raise=0,blink=0,look=-.7,lift=0,smile=0,shock=0,pinch=0,glad=0,dance=0}=opt;
 group(x,y,rot,size);
 let bounce=run*5*sin(t*38)+dance*4*sin(t*16);
 for(let d of [-1,1]){
 group(0,0,0,d,1);
 for(let j=0;j<3;j++){
 let dx=run*11*sin(t*32+j*2+d),dy=run*12*cos(t*32+j*2+d);
 let b=39+j*18;
 let p='M'+(21+j*9)+' 7 Q'+b+' '+(42-j*14)+' '+(b+14+dx)+' '+(52-j*6+dy-bounce);
 line(p,'#a82838',11);line(p,'#fb4a21',7);
 }end()
 }
 c.translate(0,bounce);
 for(let d of [-1,1]){
 group(0,0,0,d,1);
 let a=d<0?reach:0;
 let X=102-(d<0?10*(opt.kiss||0):0)+6*run*sin(t*31)+39*a-7*raise+9*dance*sin(t*9),
 Y=-16+28*a-45*raise+7*run*sin(t*24+d)+dance*15*cos(t*10+d);
 let p='M43 2 Q93 '+(32+15*a-14*raise)+' '+X+' '+Y;
 line(p,'#ac1b29',16);line(p,'#ff5727',12);
 claw(X,Y,.25+1.61*a+.17*sin(9*t+d)-.12*raise,-1,d<0?.21+.79*pinch:.57+.3*cos(t*9));
 end()
 }
 oval(0,-2,71,42,rad(-18,-28,85,'#ffb452','#ff6e27','#ff4526','#c11930'),'#ac242a',2);
 oval(1,20,50,17,grad(0,6,0,42,'#ffa247','#ffe092'));
 for(let i=0;i<12;i++)oval((hash(i)-.5)*96,-24+14*hash(i+62),2.2,1.6,'#99202f67');
 for(let d of [-1,1]){
 let Y=-57-14*shock+sin(t*8+d)*2+run*5*sin(t*36+d);
 let dx=d*28+look*7;
 line('M'+(d*29)+' -20 L'+dx+' '+Y,'#b32026',14);
 line('M'+(d*29)+' -22 L'+dx+' '+Y,'#fc6031',10);
 oval(d*44,-1,12,6,'#db2033a8');
 group(dx,Y,0,1+.1*shock,(1-.94*blink)*(1+.09*shock));
 oval(0,0,23,27,rad(-7,-12,39,'#fff','#ffffee','#bfd6e8'),'#bc2923',3);
 oval(look*8-6*(opt.kiss||0),lift*8,13-3*shock,17-4*shock,'#301532');
 oval(look*8-4-6*(opt.kiss||0),lift*8-6,4.5,4.5,'#fff');end()
 if(blink>.7)line('M'+(dx-18)+' '+Y+' q18 -17 36 0',ink,5)
 }
 group(0,-3,0,.57);
 let kiss=opt.kiss||0;
 mouth(-28*kiss,8*kiss,smile,.87*shock+glad*.74*(1-kiss)+.26*kiss,shock+kiss);
 end();oval(-51,-16,10,4,'#fff4a580',null,0,-.51);
 end()
}
function drop(x,y,q,stretch=1){
 group(x,y,0,q,q*stretch);
 path('M0 -18 C-2 -10 -12 -4 -12 4 A12 12 0 1 0 12 4 C12 -4 4 -10 0 -18',grad(-7,-8,7,12,'#f7ffff','#62eeff','#1473d6'),'#1085c9',1);
 oval(-4,3,3,5,'white',null,0,.39); end()
}
function ring(x,y,r,q,color='#fffee0'){
 if(q<=0||q>=1)return;
 group(x,y);alpha(sin(PI*q));oval(0,0,r*q,r*.22*q,null,color,2);end()
}
function pool(x,y,r,b){
 group(x,y,0,r/280,b/49);
 let contour=(mul=1)=>{
 c.beginPath();
 for(let i=0;i<=160;i++){
 let a=i/160*TAU,m=mul*(1+.047*sin(7*a+2*t)+.043*cos(5*a-t*3)+.066*sin(3*a)+.027*sin(13*a));
 c.lineTo(cos(a)*280*m,sin(a)*47*m)
 }
 c.closePath()
 };
 group(0,6);contour();paint('#9d5526b0');end();
 contour();paint(grad(0,-49,0,44,'#26abc1','#35d9ef','#74f5ff','#20ccde','#1693c4'),'#fffeed',3);
 contour(.89);paint(null,'#abffff',1.4);
 group();c.clip();
 for(let i=0;i<28;i++){
 let x=(hash(i)-.5)*520+cos(t*5+i)*4,y=(hash(80+i)-.5)*101;
 oval(x,y,7+14*hash(i+50),1.2+.5*sin(i+t*7),'#fffbdac0')
 }
 end();end()
}
function splash(x,y,start,span=182,height=109,life=.72,n=25,col='#78ecf8'){
 let q=lin(start,start+life);if(!q||q===1)return;
 for(let i=0;i<n;i++){
 let v=hash(i*3+2),p=q*(1+.3*hash(i+12));if(p>1)continue;
 let dx=span*(hash(i+39)*2-1),a=x+dx*p,b=y-4*height*p*(1-p)*v;
 let r=(1-p*p)*(2.3+hash(i*3)*7);
 group(a,b,atan2(dx,4*height*v*(1-2*p)));
 oval(0,0,r*.68,r*1.44,col);oval(-r*.23,0,r*.2,r*.85,'#ffffffd9');end()
 }
}
function shore(){
 backdrop('beach');
 group();comp('lighter');
 let f=.5+.5*sin(t*3.3);
 glow(850,135,174+26*f,'#ffda4360');
 for(let i=0;i<12;i++){
 group(850,135,t*.135+i*TAU/12);path('M-7 -46 L0 -169 L7 -46Z','#fff2791a');end()
 }
 for(let i=0;i<60;i++)spark(540+hash(i)*378,402+hash(191+i)*106,(i%4===0?13:6)*pow(.5+.5*sin(6*t+i),5),.11);
 for(let i=0;i<8;i++){
 let y=471+i*9+4*sin(i+t*2);
 let x=150+hash(i)*870+27*sin(t*2.4+i);
 line('M'+x+' '+y+' q40 3 97 -1','#ffffed8c',1.3)
 }end()
}
function snowDrips(q){
 if(!q)return;
 for(let i=0;i<10;i++){
 let a=hash(i+21)*1.93-.96;
 let u=lin(hash(42+i)*.6,1,q);
 let h=12+u*110*hash(i);
 let v=154*a,x=139*Math.sqrt(1-a*a)-17;
 if(u>0)box(v-14,x-20,24,h+25,grad(v-10,0,v+12,0,'#c9eeff','#f7ffff','#85d7ff'),12)
 }
}
function beachActor(){
 let jump=hump(16.99,17.76),dropIn=1-lin(14.54,15.25)**2;
 let land=hump(15.24,15.59)+.64*hump(17.75,17.98),crouch=hump(16.72,17);
 let shade=s(17.98,18.43),slip=s(19.16,19.59),hot=s(18.81,19.4),melt=s(19.69,20.71),panic=gate(19.1,19.58,20.26,20.49);
 let closed=1-s(15.48,15.72)+hump(16.02,16.22)+gate(16.92,17.13,17.53,17.8)+hump(18.35,18.53);
 let lift=k(15.49,0,15.77,.62,16.04,.05,16.43,-.96,16.98,-.36,17.5,0,19.17,-.27,19.61,.89);
 let look=k(15.32,0,15.78,-1,16.02,-.8,16.39,1,16.8,.98,17.42,.1,18.14,.2,18.49,0,19.58,-.16,20.07,.31,20.37,-.46);
 let roll=.05*sin(t*4)+k(14.45,-.11,15.24,.02,15.72,-.18,16.54,.125,16.97,.06,17.28,-.14,17.7,.12,18.23,0,18.63,-.14,19.06,-.14,19.37,.14,19.78,0);
 let squash=.30*land+.129*crouch-.10*jump-.08*dropIn+.018*sin(t*6)-.1*hump(15.58,15.79);
 let X=549+9*sin(4*t)+19*jump,Y=651-108*jump-774*dropIn;
 let h0=.714*(1-squash)*(1-melt),w=.714*(1+squash*.43+melt*.18);
 
 let base=Y-366*h0;
 shadow(X,651,245-80*jump,33,'#b85a26aa');shadow(X+4,650,147,14,'#934328a8');
 let flight=gate(16.54,17.14,17.64,17.99),flap=sin(t*28)*panic;
 let L=[-217-53*flight-51*panic,139+84*shade-205*flight-177*panic+flap*95,-1.65+.99*flight+.7*panic-.66*shade],
 R=[219+51*flight,139-209*flight,.73];
 if(t>=17.98)R=[k(17.98,219,18.14,266,18.39,129,18.55,147,18.87,222,19.15,217,19.54,277),k(17.98,139,18.14,-107,18.43,7,18.55,5,18.93,237,19.2,225,19.57,51)-flap*95,k(17.98,.73,18.31,-.23,18.54,.14,18.89,2.3,19.2,2.27,19.6,.64),true,.87]
 let o={day:true,L,R,look,lift,roll,closed,hot,shock:panic,big:.56+panic*.3,joy:1,brow:panic*.94,
  open:k(15.34,.1,15.7,.52,16.33,.65,16.71,1,16.98,.14,17.19,1,17.75,.87,18.04,.15,18.52,.05,19.18,.09,19.48,.64,19.93,.98),
  oh:1-s(16.31,16.61)+s(19.11,19.51),smile:1-1.85*slip,
  flop:1+.05*sin(6*t)+jump*.07-.12*land,wind:dropIn*1.4+flight*.82+land*.38+.15,tilt:.04*sin(t*7)+land*.14,
  nose:.015+.11*lift+.49*slip,noHat:t>=19.69,noNose:t>=20.32,shades:t>=18.37&&t<19.63,gy:slip*60-10,ga:slip*.14,flash:hump(18.45,18.91)};
 if(t<20.69){
 group(X,base,0,w,h0);
 if(melt){
  let q=(1-.16*melt)*(1-s(20.29,20.64))/(1-melt+.0001);
  o.fy=q;o.fx=1-.048*melt;o.hy=-(max(q-1,0))*73;
  group(0,o.hy,0,1,q);snowDrips(melt);end()
 }
 if(t>=18.08&&t<18.37)o.prop=()=>glasses(141*(1-s(18.08,18.37)),-146*(1-s(18.08,18.37)),-.92*(1-shade),.77+.23*shade);
 actor(o);
 if(melt){
  
  for(let j=0;j<8;j++){
   let x=(j%2?-1:1)*(96+64*hash(j+59)),u=lin(19.62+hash(j)*.47,20.28+hash(j)*.29);
   if(u>0&&u<1){
    let y=127+203*u*u;
    drop(x,y,.42+.3*hash(j+6),1.9)
   }
  }
 }
 if(hot){
 let u=lin(18.83,19.68);
 drop(-124+11*sin(4*u),-37+141*u*u,hot*.94,1.39);
 drop(116,-35+113*slip,slip*.7,1.34);
 if(t<20.07)drop(73-14*slip,30+53*slip+151*s(19.59,20.07),hot*.94,1.3)
 }
 end()
 }
 if(t<17.96){
 let p=s(14.75,16.83);
 postcard(X-161-590*p,base+88-116*hump(15.27,16.99)+33*p,168,-.34-5.28*p,cos(p*PI*3));
 }
 splash(X,652,15.24,303,81,.67,49,'#ffdc7d');
 splash(X,652,17.75,216,55,.48,29,'#ffed95')
}
