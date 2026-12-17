// Animated swells. Long waves carry short capillary waves and streaks of reflected sky.
function swell(y,amp,layer){
 let phase=t*(layer?3.1:2.3)+layer*2;
 let h=x=>y+amp*(sin(x*.017-phase)+.43*cos(x*.028-phase*1.32)+.19*sin(x*.072-phase*2.6));
 let d=layer?['#67f1f1','#11aecf','#1356a8','#2a337f']:['#76fffb','#09c5cd','#026cb5','#1340a0'];
 let p=new Path2D();p.moveTo(-40,868);
 for(let x=-40;x<=1320;x+=5)p.lineTo(x,h(x));
 p.lineTo(1320,868);p.closePath();
 path(p,grad(0,y-amp,0,y+142,...d),'#edfff7',2.5);
 group();c.clip(p);
 for(let i=0;i<88;i++){
 let x=(i*143.6+t*174)%1500-152;
 let v=hash(i),a=h(x)+2+v*107,w=6+76*hash(i+300);
 let col=['#afffff7a','#239ff994','#0e36999f','#fcf8efce','#2442c595'][i%5];
 path('M'+x+' '+a+' q'+(.56*w)+' '+(7*sin(x*.014))+' '+w+' -3 q'+(-w*.48)+' 11 '+(-w)+' 3Z',col)
 }
 end();
 for(let i=0;i<36;i++){
 let x=(i*67+t*167)%1390-65;
 let a=h(x);oval(x,a,hash(i)*11+2,2+hash(i+70)*2,'#eefff6dc');
 if(i%3===0)spark(x,a,10*pow(.5+.5*sin(t*6+i),2))
 }
}
function bubble(x,y,r,a=.7){
 group(x,y);alpha(a);
 oval(0,0,r,r,grad(0,-r,0,r,'#cdffff5f','#459cdd29','#1130a45d'),'#befcff',1.45);
 oval(-r*.31,-r*.45,r*.37,r*.17,'#fff',null,0,-.64);
 end()
}
function seaBackground(){
 backdrop('dusk');
 let u=s(28,37);
 white(.26*u,'#0b0a60');
 group();comp('lighter');
 for(let i=0;i<68;i++){
 let x=hash(451+i)*1280,y=hash(i+170)*401;
 spark(x,y,(2+6*hash(i+11))*pow(.5+.5*cos(2.8*t+i),3),0,'#ffe5b0')
 }
 for(let i=0;i<70;i++){
 let x=hash(i)*1280,y=544+hash(i+12)*157;
 oval(x+22*sin(i+t*1.6),y,12*hash(4+i),1.4,'#ffd8c92c');
 spark(x,y,7*pow(.5+.5*cos(5*t+i),4),.2,'#feaf70')
 }
 end();
}
function celebrations(){
 const list=[
 [1067,234,230,31.53,'#ff7e45'],[193,171,188,32.05,'#ffac30'],
 [836,110,126,32.85,'#ff5584'],[1065,186,249,34.57,'#ffe246'],
 [185,231,239,34.84,'#58fafb'],[881,113,141,35.38,'#ff4d65'],
 [1193,346,151,36.41,'#ff5d62'],[360,120,152,36.78,'#ff4565'],
 [173,222,234,37.47,'#ffb129'],[1028,173,201,37.84,'#32dbfd'],
 [798,107,139,38.32,'#ff6543'],[1133,314,177,38.76,'#ffb029'],[293,238,181,38.77,'#ff657b']];
 list.forEach(([x,y,r,time,col],i)=>{
 if(!(i%2))rocket(x+50,580,x,y,time-.63,.63);
 firework(x,y,r,time,col,2.35,48)
 })
}
// Layers of color in the curl, with flow lines running diagonally up its back.
function breaker(tide){
 let a=sin(t*4.9),b=cos(t*3.26);
 let top=-157+7*a;
 let P=new Path2D();
 P.moveTo(-880,366);
 P.bezierCurveTo(-556,278,-479,137+b*87,-335,11+a*28);
 P.bezierCurveTo(-235,-96,-127,top-4,27,top);
 P.bezierCurveTo(179,top,272,-61,231+12*a,116);
 P.bezierCurveTo(208,48,142,102,174,178);
 P.bezierCurveTo(206,275,368,294,682,350);
 P.lineTo(791,778);P.lineTo(-849,778);P.closePath();
 path(P,grad(12,-140,-25,382,'#63fbf3','#10cfda','#0594cd','#034fa4','#172b89'),'#bbfefa',5);
 group();c.clip(P);
 glow(-47,-17,295,'#b8fffcd5');glow(68,16,169,'#bcffed80');
 glow(288,121,201,'#07327ef7');
 glow(-173,245,410,'#0b389796');
 for(let j=0;j<24;j++){
 let f=(j*27+t*159)%660;
 let x=-690+f;
 let y=302-448*f/660+67*sin(f*.006)+b*27;
 group(x,y,-.83+.13*a);
 path('M-170 0 Q-53 -14 147 -2 Q-22 -3 -170 0',j%2?'#ffffe785':'#3054a944');
 end()
 }
 for(let j=0;j<10;j++){
 let q=(t*.41+j/11)%1;
 let x=-470+475*q;
 let p=new Path2D();p.moveTo(x-255,413);
 p.bezierCurveTo(x-10,317,x-84,107+80*q,-30+63*a,-154);
 line(p,j%3?'#0cfff61f':'#a2ffff23',1+7*hash(j));
 }
 for(let j=0;j<14;j++){
 let p=new Path2D(),d=j*10;
 p.moveTo(727,379+d);
 p.bezierCurveTo(117-d,220+d,267-d*1.25,139+d,166-d*.46,2+a*23);
 line(p,j%2?'#1a49a421':'#43cadd36',2+j%3*2)
 }
 glow(2,27,218,'#74efff84');
 for(let j=0;j<5;j++){
  let q=(j*.2+t*.25)%1;
  let x=140+q*270,y=212+q*78;
  group(x,y,.45+.21*sin(4*q),1+.3*a);
  alpha(.54*sin(q*PI));
  path('M-15 7 Q76 -46 168 -8 Q92 -30 64 -17 T-15 7','#60fff9');end()
 }
 for(let i=0;i<138;i++){
 let v=(hash(5+i)+t*(.16+.24*hash(9+i)))%1;
 let y=344-467*v,x=-503+hash(8+i)*771+v*v*189;
 if(abs(x)<129&&y<114)continue;
 let r=1+8*hash(12+i);
 if(i%3===0)bubble(x,y,r,.47);else oval(x,y,r*.64,r*.72,'#adfffa91')
 }
 for(let i=0;i<46;i++){
 let x=hash(i+48)*860-578,y=hash(2*i)*296+118+13*sin(t*3+i);
 oval(x+33*sin(t*4+i),y,16+hash(i)*48,2,'#4cbdee59',null,0,.47*sin(x*.006))
 }
 end();
 // A tumbling white line of foam along the back of the wave
 let foam=[];
 for(let i=0;i<67;i++){
 let u=i/66,x=lerp(-721,-53,u);
 let y=298-445*(.5-.5*cos(PI*u))+.26*b*88*sin(u*PI)+.29*a*47*sin(u*TAU);
 let v=6*sin(i*2-t*7)+4*cos(i-t*4);
 foam.push([x,y+v,14+hash(i*9)*22+sin(i+t*6)*4])
 }
 for(let i=0;i<27;i++){
 let p=i/26,angle=p*1.95;
 let x=18+(198+12*a)*sin(angle)+28*p*p,y=-155+225*(1-cos(angle))*.9+sin(t*6+i)*7;
 foam.push([x,y,20+hash(i*5)*18])
 }
 for(let [x,y,r] of foam)oval(x,y+10,r+5,r*1.23,'#54e3ed');
 for(let [x,y,r] of foam)oval(x,y,r+2,r,'#b9faff');
 for(let [x,y,r] of foam)oval(x,y-r*.36,r,r*.76,'#f5fff2');
 for(let [i,[x,y,r]] of foam.entries()){
 let v=(t*1.34+hash(14+i))%1;
 if(i%2===0)oval(x+r*.72,y+r*.56+v*45,5*(1-v),8*(1-v),'#bdffff');
 if(i%3===0){
 let x1=x-65*v,y1=y-r-67*v*(1-v)*4;
 oval(x1,y1,6*(1-v)+1,9*(1-v)+1,'#b9faff');spark(x,y,12*pow(.5+.5*cos(i+t*5),4))
 }
 }
}
function bigWave(){
 let lift=s(27.7,28.99),crest=hump(28.34,29.47),run=s(31.45,32.12);
 let launch=hump(33.14,34.64),jump=hump(30.33,31.56),land=hump(31.52,31.92)+hump(34.58,34.94);
 let joy=gate(31.4,31.78,32.25,32.68)+gate(34.53,34.79,35.38,35.61);
 let dip=hump(32.65,33.21);
 let settle=s(37.7,39.17);
 let x=591+lift*(-49+49*sin(t*2.2)+36*sin(t*1.3))-27*dip;
 let kiss=gate(35.64,36.13,36.51,36.98);
 let y=694-329*lift-29*crest+14*sin(t*4.6)+37*dip+19*land+82*launch-4*settle;
 let size=.43+.615*lift-.095*launch;
 if(t>=27.75){
 group(x,y,0,size,size*(.92+.08*lift));breaker(lift);end()
 }
 let wink=gate(37.5,37.72,38.55,38.76);
 let surprise=gate(29.91,30.32,30.86,31.4);
 let sees=gate(29.48,29.97,32.38,32.78)+gate(32.96,33.36,35.85,36.67);
 let closed=1-s(28.64,28.87)+joy+hump(29.52,29.71)+hump(32.88,33.13)+hump(36.44,36.66);
 let roll=-.038+.036*sin(t*3)+.08*dip-.09*launch-.09*wink+.024*kiss;
 group(x,y,roll,size);
 let angle=.086+.061*sin(4*t)+land*.15+dip*.20-.12*launch;
 group(0,-28,0,1.21);hat(0,-.035+.04*sin(t*4),.8+.035*sin(t*5));end();
 group(0,0,0,1.36);
 face({wave:true,look:max(kiss,sees*.97),lift:.4*surprise-.24*sees-.89*launch,closed,joy:1,big:.56,brow:surprise*.67,
 smile:1,open:.82+.14*sin(9*t)-.28*surprise-.46*kiss,oh:surprise,wink,noNose:true});
 end();
 group(13,32,angle);
 shadow(60,28,128,24,'#005299ac');
 surfCarrot(s(28.84,30.77));
 if(t>30.32){
 let rx=257+17*sin(t*4.1)-21*kiss+103*launch+112*(1-s(30.33,31.56));
 let ry=-52-154*launch+229*(1-s(30.33,31.56))-234*jump+land*4;
 let spin=TAU*s(33.17,34.55)+.084*cos(t*6)-angle*.4-.31*kiss;
 group(rx,ry,spin,.88);
 crab(0,0,1,0,{kiss,raise:.3+launch*.61+.42*run-kiss*.65,look:-.82+.93*run,lift:.5*jump,smile:1,shock:jump,
 glad:run,blink:hump(31.57,31.8)+hump(36.57,36.72),pinch:.48+.44*sin(t*12),dance:run*(1-kiss)});
 if(t>34.45){
 group(0,k(34.45,-496,34.74,-47,34.85,-69,34.98,-53)+kiss*16,0,.56);
 glasses(0,0,-.05,1,hump(35.05,35.62));end()
 }
 end()
 }
 end();
 for(let j=0;j<3;j++){
  let u=lin(36.11+j*.24,37.17+j*.26);
  if(u>0&&u<1)heart(211+116*u+j*42+14*sin(u*5),-61-148*u-12*j,(j===1?26:17)*pow(sin(PI*u),.5),.22*sin(u*9))
 }
 end()
}
function ocean(){
 let z=gate(34.62,35.36,36.87,37.71);
 camera(640+49*z,360-40*z,1+.54*z);
 seaBackground();celebrations();
 for(let i=0;i<22;i++){
 let q=lin(26.71+hash(i)*1.76,27.54+hash(i)*2.76);
 if(q>0&&q<1)bubble(610+sin(t*5+i)*22+(hash(5+i)-.5)*356,615-221*q,4+15*sin(q*PI),sin(PI*q))
 }
 swell(610,13,0);
 bigWave();
 splash(591,605,27.86,610,311,1.68,108);
 splash(640,620,28.27,595,272,1.48,133,'#eefff4');
 splash(870,608,30.26,260,193,1.09,75);
 splash(830,477,31.49,168,124,.76,36);
 splash(860,458,34.58,211,95,.95,31);
 swell(621+39*s(27.65,28.73),16,1);
 if(t>37.45){
 for(let i=0;i<88;i++){
 let q=(hash(i)+t*.32)%1;
 let x=hash(i+30)*1290,y=q*736;
 if(y>187&&y<517&&x>286&&x<1007) continue;
 let a=s(37.5,38.8)*hash(11+i);
 spark(x,y,a*(6+8*cos(i+t*6)),t+i,'#fff4ae')
 }
 }
 end();wash()
}

function surfCarrot(s){
 group(0,0,0,.35+.65*s,1);
 const shape='M-5 -24 Q76 -27 222 -13 Q276 -9 332 -2 Q351 2 331 5 Q183 21 6 24 C-42 25 -46 -23 -5 -24';
 let p=path(shape,grad(0,-24,0,25,'#ffec5b','#ffa00f','#ff8122','#ee5210','#cd3013'),'#c14b27',1.9);
 c.clip(p);
 path('M-21 -9 Q4 -34 266 -6 Q56 -14 -21 -3Z','#fff2a97e');
 for(let i=0;i<10;i++){
  let j=i%2?1:-1;
  let v=18-i;
  let x=16+hash(i)*13+i*30;
  line('M'+x+' '+j*(v+8)+' q-9 '+(-j*8)+' -3 '+(-j*15),'#b4451a91',4.5);
  line('M'+(x+5)+' '+j*(v+8)+' q-9 '+(-j*8)+' -3 '+(-j*15),'#ffdb6575',3)
 }
 oval(-8,-13,10,3,'#fffce689',null,0,-.33);
 end()
}
