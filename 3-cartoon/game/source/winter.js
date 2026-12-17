function tower(){
 group(1077,209.8);
 oval(0,0,51,49,rad(-10,-10,70,'#fffad3','#ffe89a','#ffa245'),'#9d5019',1.2);
 for(let i=0;i<60;i++){
 group(0,0,i*PI/30);
 if(i%5===0)path('M-1.6 -46 L1.6 -46 L.9 -37 L-.9 -37Z','#63341d');
 else oval(0,-44,.53,.73,'#a04a1c');end()
 }
 oval(0,0,35,35,null,'#d8a053',.6);
 for(let [len,angle] of [[27,-.055*(1-s(12.73,12.8))],[39,-.113*(1-s(12.71,12.8))]]){
 group(0,0,angle);line('M0 5V-'+(len-6),'#492239',3.3);
 path('M0 -'+len+' l-3.1 9 3.1 4 3.1 -4Z','#4c2431');end()
 }
 let tic=Math.floor(t+.2)+s(.92,1,(t+.2)%1);
 group(0,0,min(0,(tic-13)*PI/15));
 line('M0 9 V-43','#c62816',1.2);oval(0,-36,2.3,2.3,'#f2461e');end()
 oval(0,0,4,4,'#68302a');oval(0,0,2.4,2.4,'#ffbb1b');
 end()
}
function village(blur=0){
 backdrop('village');tower();
 group();comp('lighter');
 glow(202,64,51+9*sin(4*t),"#ffda8077");spark(202,64,13+7*sin(4*t),t*.23);
 for(let i=0;i<44;i++){
 let a=hash(100+i),x=202+(hash(i)-.5)*a*304,y=90+a*410;
 let f=pow(.5+.5*cos(t*5+i*2),5);
 c.globalAlpha=f;glow(x,y,12,'#ffb85280');spark(x,y,3+f*6,t*.2)
 }
 for(let i=0;i<30;i++)spark(hash(i+5)*1280,hash(i*4)*181,8*pow(.5+.5*cos(t*3+i),4),0,'#c0faff');
 end()
 if(blur){group();alpha(blur);backdrop('soft');end()}
}
function heart(x,y,size,a){
 group(x,y,a,size);
 path('M0 1 C-2 -.35 -.6 -1.5 0 -.52 C.76 -1.6 1.91 -.26 0 1Z',grad(-1,-1,.7,1,'#ffbb92','#ff4761','#df093a'),'#ffeed4',.05);
 oval(-.5,-.48,.2,.1,'#fff6d3',null,0,-.65);end()
}
function wishHearts(x,y){
 for(let i=0;i<3;i++){
 let p=lin(7.23+i*.32,8.34+i*.32);
 if(p===0||p===1)continue;
 heart(x+sin(p*3.8+i)*22+i*39,y-p*174-i*22,(i===1?32:24)*pow(sin(p*PI),.46),.28*cos(4*p+i))
 }
}
function firstCard(){
 if(t<.65||t>=2.48)return;
 let u=lin(.65,2.48),x=key(u,0,-144,.4,326,.69,386,.85,328,1,641);
 let y=key(u,0,312,.31,202,.56,380,.77,228,.89,168,1,340);
 // A lazy loop in the wind, then a sudden gust
 let rot=-.35+TAU*1.04*s(.31,.86,u)+.2*sin(9*u);
 postcard(x,y,lerp(236,265,u)+62*sin(5*u),rot,cos(u*TAU*2))
}
function pov(){
 camera(640,360,1.2);village(1);end();snowfall();
 group(640+9*sin(3*t),368+8*cos(5*t)+94*(1-s(4.49,4.77)),k(4.5,-.11,4.86,.046,6.3,-.04,6.8,.005),.85+.24*s(4.5,6.82));
 postcard(0,0,866);
 for(let j of [-1,1]){
 group(j*404,174,j*.28,1.1);
 line('M0 30V270','#4d2634',37);
 mitten(0,0,0,-j,2.05);end()
 }
 group(140,-143);shine(0,0,17+55*pow(.5+.5*cos(6*t),2),t*1.1);
 end();
 for(let i=0;i<11;i++)spark(112+hash(i)*154,62+hash(54+i)*61,9*pow(.5+.5*sin(i*7+t*5),3));end()
}
function greeting(){
 group();village();snowfall();
 shadow(640,653,321,48);shadow(640,655,205,25);
 group(646,319,-.044,.934);
 actor({roll:.012,look:-.04,R:[233,-5,.31],L:[-235,160,-.43],big:.4,open:.8,wind:.17,
 prop:()=>postcard(-202,124,197,-.28)});
 end();snowfall(true);end()
}
function winter(){
 if(t<0){greeting();return}
 if(t>=4.5&&t<6.8){pov();snowfall(true);return}
 if(t>=12.33&&t<13.16){
 let hit=hump(12.78,13.16);
 camera(1077,210,5.28+.4*s(12.33,12.8)-hit*.62);village();end();
 flares(640,359,490,92,12.79,.95);white(hit*.32);snowfall(true);return
 }
 if(t>=9.22&&t<10.91){
 let bump=.032*pow(1-((t+.2)%1),5);
 camera(1076.9,210,3.62+s(9.22,10.94)*.73+bump);
 village();end();snowfall(true);return
 }
 let joy=gate(.05,.18,.7,.92),wave=gate(.02,.3,1.11,1.59),snap=hump(2.48,2.83),peel=s(3.05,3.78);
 let love=gate(6.8,7.12,8.44,8.77),hug=s(7.33,7.95),listen=s(8.37,8.96),wish=s(10.92,11.58);
 let blink=hump(.5,.68)+hump(1.55,1.71)+gate(2.42,2.5,3.07,3.31)+hump(3.73,3.88)+gate(7.59,7.92,8.42,8.6)+gate(11.27,11.58,13.23,13.47);
 let rock=hump(7.49,8.65),tremble=gate(11.58,12.23,12.85,13.13),shiver=sin(t*35)*tremble;
 let after=s(13.16,13.62);
 let zoom=1+.094*s(0,2.48);
 let cx=640,cy=360;
 if(t>=2.48){zoom=1.45+.11*s(2.48,4.5);cy=373;cx=660+89*peel}
 if(t>=6.8){zoom=1.78-.34*s(6.8,9.22);cy=373+26*hug;cx=640}
 if(t>=10.91){zoom=1.23+.34*s(10.91,12.8)-.57*s(12.8,13.7);cx=640;cy=360}
 camera(cx,cy,zoom);
 village(.8*s(1.13,1.6,zoom));snowfall();
 let X=639+4*sin(t*2.3),Y=642;
 let squash=.023*sin(t*6)+.08*snap-.08*hump(1.97,2.41)+.045*rock+.099*wish-.13*after;
 let faceY=Y-366*.835*(1-squash);
 shadow(X,Y,303,49);shadow(X,Y-2,204,24);shadow(X,Y-2,105,18,"#1a2e63b0");
 if(t>11.6){
 rocket(507,577,234,134,11.83,.97);rocket(874,567,1023,163,12.34,.9);
 firework(234,134,220,12.79,'#ffb43e');firework(1023,163,223,13.23,'#ff506e');
 firework(455,233,194,13.5,'#50ffc8');firework(749,78,198,13.66,'#fff684');
 }
 group(X,faceY,0,.835*(1+squash*.44),.835*(1-squash));
 let look=k(.6,0,.94,-1,1.4,-.7,2.1,-.92,2.49,0,3.18,0,3.71,.93,4.48,.85,6.8,0,8.39,0,8.7,1,10.95,.94,11.44,0);
 let lift=k(.9,0,1.21,-.83,1.69,.53,2.22,-.9,2.55,0,3.22,0,3.94,.64,6.81,.84,7.61,.4,8.29,.3,8.62,-1,11.07,-.8,11.5,.2,12.98,.45,13.42,-.95);
 let roll=.042*sin(t*3)+k(.9,0,1.24,-.2,1.76,.09,2.22,-.11,2.48,.07,2.62,.22,2.99,-.07,3.65,.16,4.45,-.09,6.8,0,7.29,-.07,7.96,-.24,8.42,-.23,8.75,.12,9.19,.01,11,.12,11.56,-.09,12.79,.06,13.32,-.08);
 let L=[-215,214,-2.46],R=[215+wave*(21+26*sin(12*t)),214-254*wave,2.35-wave*(2.11-.41*sin(t*12))],prop;
 if(t>1.34){
 let flinch=gate(2.25,2.57,2.86,3.65);
 L=[-215-41*flinch,214-217*flinch,-2.46+2*flinch];
 R=[k(1.35,224,1.55,215,2.19,220,2.59,278,3.15,121,3.72,261,4.22,222,4.5,155),k(1.35,117,1.59,210,2.28,211,2.57,14,3.15,62,3.76,137,4.47,169),k(1.33,1,1.71,2.3,2.15,2.3,2.64,.53,3.14,-.55,3.67,.15,4.5,-.2),t>=2.94]
 }
 if(t>=2.48&&t<4.5){
 let pull=s(4.02,4.54);
 prop=()=>postcard(236*peel-77*pull,4+66*peel+86*pull,-24*snap+333-58*peel,roll*(1-peel)-.1+.21*peel,cos(PI*s(3.27,3.81)))
 }
 if(t>=6.8){
 let clasp=s(11.03,11.72);
 let y=k(6.8,188,7.37,198,7.87,174,8.35,168,8.78,211,11,210,11.69,156,12.81,143,13.51,202)+shiver*2;
 let x=109-26*hug-53*clasp+after*162;
 L=[-x,y-.5-203*after,-.26-.43*clasp,1];R=[x,y+1-203*after,.26+.43*clasp,1];
 prop=()=>postcard(-386*after+156*s(13.65,14.44),y-8+40*clasp-254*after+92*s(13.66,14.45),263,-rock*.12+.05*sin(3*t)-after*2.3-s(13.65,14.45)*1.58,-cos(after*PI))
 }
 actor({L,R,prop,look,lift,roll,hx:look*11+shiver*2+snap*9,hy:4*sin(t*4.3)+17*wish-38*after+11*snap,
 tilt:.024*sin(t*4)+.03*shiver,hatY:-12*snap-12*after,flop:1-.06*snap+.03*sin(t*5),
 wind:.1+.1*sin(5*t)+snap*.54+after*.87,closed:blink,joy:max(rock,wish,joy),big:max(love,peel*.54,after),
 twinkle:love*(1-rock),brow:.69*love+.31*peel-.41*tremble,smile:k(.87,1,1.35,.1,2,-.3,3.24,-.45,3.96,.5,4.32,.95,6.8,.73,7.71,1,8.46,.92,8.76,.4,11.27,.12,11.64,1),
 open:k(0,.52,.58,.85,1,.17,1.7,.4,2.29,.55,2.45,0,3.34,0,3.76,.3,4.05,.19,4.44,.9,6.83,.75,7.45,.92,7.8,0,8.43,0,8.64,.46,10.97,.5,11.4,0,13.25,0,13.42,.72),
 oh:gate(1.11,1.53,3.71,4.1)+gate(8.44,8.55,11.18,11.4)});
 if(t>6.8&&t<9.22)wishHearts(207,26);
 end();
 firstCard();
 if(t>2.48)flares(643,faceY,213,46,2.48,.66,'#fffdf6');
 if(t>11){
 let u=s(11.88,13.98);
 for(let i=0;i<44;i++){
 let a=t*6+i*2.41,r=(246+50*cos(i))*(1-.45*u);
 let z=i/44, q=(z+u*1.24)%1;
 if(u>z*.38)shine(X+r*cos(a+q),646-568*q,4+hash(i)*14,t+i)
 }
 flares(640,315,680,165,13.55,.99);
 }
 end();snowfall(true);
 white(.23*hump(12.78,13.28)+s(13.67,14.4))
}
