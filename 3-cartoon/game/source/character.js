// The same face rig is used in snow and in the crest of the wave.
const ink='#311938';
function carrot(x,y,angle=0,len=1,h=1){
 group(x,y,angle,len,h);
 const P='M-7 -20 C18 -24 70 -11 86 -4 Q95 0 85 4 C67 11 15 25 -8 20 C-25 16 -24 -14 -7 -20Z';
 path(P,grad(0,-20,0,22,'#ffda48','#ff9d13','#ff7511','#e94314','#b13328'),'#cf4e19',1.3);
 path('M-12 -14 Q4 -24 62 -7 Q9 -15 -12 -7Z','#ffed889c');
 line('M11 -19 Q5 -14 8 -9 M48 -12 L46 -7 M31 13 Q26 9 29 3 M-5 17 Q-10 14 -10 10 M65 8 L64 5','#bd401472',2.65);
 line('M14 -18 Q9 -13 11 -11 M33 13 L31 9','#ffd462ad',1.8);
 oval(1,-12,6,2,'#fff3a4ac',null,0,-.15);
 end()
}
function eyes(x,y,dir,look,lift,closed,joy,big,twinkle,brow,wave=false,shock=0){
 group(x,y);
 // Cheeks, lashes and curved brows
 group(39*dir,31,0,1,.64);
 glow(0,0,45,wave?'#ef5980d8':'#ff6c70eb');glow(0,0,28,'#ff8b6fb4');
 oval(0,-7,9,4,'#fff1ce88');end();
 group(0,0,0,1+big*.13,1+big*.11);
 let l=-45+brow*dir*0-3*big+closed*11;
 group(0,l,dir*(-.12+brow*.52));
 line('M-16 2 Q-2 -8 16 1',wave?'#10396a':ink,5.4);end();
 if(closed<.98){
 group(0,0,0,1,1-closed*.97);
 oval(0,1,32,39,wave?'#07548877':'#553b6847');
 oval(0,0,31,37,grad(0,-37,0,36,'#c2d4e5','#fff','#fff','#fcfcff'));
 group(look*(9-big*3),lift*7,0,1+.14*big-.22*shock);
 oval(0,0,23,30,grad(0,-28,6,27,'#160f24','#221736','#553452','#bd6840'),'#281933',2);
 oval(0,-3,19,24,'#130f23');
 oval(-7,-13,7.8,8.3,'white');oval(8,8,3.9,4.3,'#ffeac5');
 if(twinkle){group();alpha(twinkle);star(1,-1,17,-.12+.15*sin(t*5),'#ffdc55');spark(1,-2,14,.1,'#fffad2');end()}
 end();
 line('M-27 -17 Q-19 -39 0 -38 Q18 -38 27 -17',ink,3.4);
 end()
 }
 if(closed>.15){
 group();alpha(s(.15,.9,closed));line('M-23 1 Q0 '+lerp(24,-26,joy)+' 23 1',ink,7.4);end()
 }
 end();end()
}
function mouth(x,y,smile,open,oh=0){
 let w=lerp(25+12*abs(smile)+6*open,12+open*9,oh);
 let top=10*smile-12*oh-6*open, height=open*(38+8*max(0,smile));
 group(x,y);
 let edge='M'+(-w)+' 0 Q0 '+(top*2)+' '+w+' 0';
 if(height>1){
 let d=edge+' C'+w*.68+' '+(top+height*1.26)+' '+(-w*.68)+' '+(top+height*1.26)+' '+(-w)+' 0Z';
 let mask=path(d,grad(0,-5,0,height,'#211122','#561331','#7a1d33'),ink,3.7);
 group();c.clip(mask);oval(6,top+height+1,w*.84,height*.44,'#fa596a');
 oval(1,top+height*.7,w*.23,height*.05,'#ff9a92');
 if(!oh&&open>.55)line(edge,'#fff5e2',11*(open-.55));
 end()
 } else line(edge,ink,5);
 if(smile>.4&&!oh){for(let i of [-1,1])oval(i*w,0,3.3,3.4,ink)}
 end()
}
function glasses(x=0,y=0,ang=0,scale=1,glint=0){
 group(x,y,ang,scale);
 line('M-148 -10 L-45 -9 Q0 -22 45 -9 L148 -10','#222034',13);
 for(let dir of [-1,1]){
 group(dir*62,0,.04*dir,dir,1);
 let d='M-50 -19 Q-47 -31 -5 -31 Q37 -32 53 -26 Q60 -24 55 -5 C50 22 43 47 3 45 C-36 44 -41 28 -50 -5Z';
 let p=path(d,grad(0,-31,0,48,'#233769','#15102c','#5a2854','#fd8550'),'#161429',9);
 c.clip(p);
 path('M-44 -35 L-20 -35 L33 44 L17 44Z M-11 -38 L-3 -38 L49 39 L45 39Z','#85d9ff56');
 line('M-51 -20 Q4 -34 62 -19','#eefbff88',3);
 end()
 }
 if(glint)shine(85,-29,glint*38,.25);
 end()
}
function face(o){
 let {look=0,lift=0,closed=0,joy=0,big=0,twinkle=0,brow=0,smile=.8,open=0,oh=0,wave=false,shock=0}=o;
 for(let dir of [-1,1]){
 let blink=max(0,closed,dir===1?(o.wink||0):0);
 eyes(dir*56,-9,dir,look,lift,blink,joy,big,twinkle,brow,wave,shock)
 }
 mouth(-look*4-(wave?8:0),wave?53:46,smile,open,oh);
 if(o.shades){glasses(0,o.gy||0,o.ga||0,1,o.flash)}
 if(!o.noNose){
 let na=o.nose??(.086+lift*.094);
 shadow(24,29,66,18,wave?'#063772af':'#47356273');
 carrot(-1,14,na,o.length||.84,.92);
 }
}
function hat(y=0,tilt=0,bounce=1){
 group(0,y,tilt,1,bounce);c.drawImage(art.cap,-218,-324,396,303);end()
}
function head(o){
 group(o.hx||0,o.hy||0,o.roll||0,o.fx||1,o.fy||1);
 c.drawImage(art[o.day?'snow1':'snow0'],-170,-145,340,290);
 group();oval(0,0,166.2,141.4,'#ffffff01');c.clip();
 if(o.hot){alpha(o.hot);glow(0,-40,165,'#ff613ba0')}
 end();
 group();oval(0,0,166,141,'#ffffff01');c.clip();
 group(0,o.hatY||0,o.tilt||0);oval(0,-58,190,58,grad(0,-91,0,-20,'#321b4cc9','#533b7011','#533b7000'));
 line('M-168 -46 Q-29 -110 166 -48','#6676a550',23);end();end();
 if(!o.noHat)hat(o.hatY,o.tilt,o.flop);
 group((o.look||0)*29,(o.lift||0)*16+2,0,1-abs(o.look||0)*.055,1);
 face(o);end();end()
}
function button(x,y,r){
 shadow(x+3,y+6,r*1.8,r*1.6,'#30306185');
 oval(x,y,r,r,rad(x-4,y-6,r*1.55,'#7081aa','#262941','#171326'));
 oval(x-4,y-6,r*.25,r*.16,'#f2ffffae',null,0,-.45)
}
function scarf(o){
 let sw=o.wind||0;
 shadow(0,151,166,55,'#3640788c');
 // Loose ribbon and fringe
 for(let j of [1,0]){
 group(-92,123,.12+sw+j*.51+.065*sin(t*5-j),j?.83:1,j?.76:1);
 for(let z=0;z<8;z++)line('M'+(7*z-25)+' 132 l-3 '+(22+6*hash(z)),z%2?'#044978':'#0f93ac',5.6);
 const p=path('M-24 -4 C-42 63 -14 78 -33 137 Q-2 148 29 139 C48 76 13 50 32 0Z',grad(-32,64,32,75,'#086584','#07b8bd','#26dcce','#07879d','#064775'),'#093965',2);
 c.clip(p);for(let v of [84,94,120,130])line('M-45 '+v+' q37 12 90 -1','#ffe18c',4);
 end()
 }
 const d='M-115 80 C-153 78 -149 137 -124 148 C-78 173 79 169 127 145 C147 135 146 75 113 81 C53 107 -60 111 -115 80Z';
 path(d,grad(0,85,0,166,'#025076','#0eb3b6','#19d4cb','#0397aa','#014171'),'#074a70',2);
 group();c.clip(new Path2D(d));
 for(let x=-130;x<=130;x+=8)line('M'+x+' 80 q-9 32 4 96','#1428781b',3);
 for(let x of [-60,-48,52,64])line('M'+x+' 81 q-10 44 3 98','#ffe997',5);
 line('M-127 97 Q0 151 128 95','#fffad246',4);
 end();
 group(-100,120,.23);
 oval(0,3,34,33,rad(-12,-12,58,'#5dfee0','#09b6b0','#046799','#04426e'),'#06567c',2);
 star(0,1,22,-.05,'#d48636');star(0,-1,21,-.06,'#ffdf60');spark(-4,-7,6);end()
}
function mitten(x,y,rot=0,dir=1,q=1){
 group(x,y,rot,q*dir,q);
 const p='M-27 29 C-54 -16 -31 -49 -7 -50 C18 -52 30 -39 28 -10 C49 -24 58 2 33 20 L22 34Z';
 path(p,rad(-9,-26,63,'#ff8475','#fb3933','#cf1122','#8a0829'),'#881127',2);
 line('M27 -8 Q23 -4 22 5','#9b0e24',3.4);
 line('M-29 -20 Q-25 -38 -10 -40','#ffb39992',4.4);
 box(-31,22,62,24,grad(-30,28,31,31,'#b3d3ed','#fff7d9','#fffdf5','#c7c4cf'),10,'#a1444a88',1.5);
 end()
}
function arm(dir,h){
 let [x,y,ang,front,q=1]=h,X=dir*124,Y=173;
 let dx=x-sin(ang)*32-X,dy=y+cos(ang)*32-Y;
 let joint=(X+dx*.55)+ ' '+(Y+dy*.5+min(48,7000/(1+hypot(dx,dy))));
 const d='M'+X+' '+Y+' Q'+joint+' '+(X+dx)+' '+(Y+dy);
 line(d,'#461e29',16);line(d,'#8c4927',11);group(-2,-3);line(d,'#d77b43',3);end()
}
function body(o){
 c.drawImage(art[o.day?'snow1':'snow0'],-179,51,358,322);
 button(10,211,16);button(9,277,14.5);
}
function actor(o){
 let hands=[o.L||[-214,235,-2.1],o.R||[214,235,2.1]];
 hands.forEach((h,i)=>{if(!h[3])arm(i*2-1,h)});
 body(o);head(o);scarf(o);
 hands.forEach((h,i)=>{if(h[3])arm(i*2-1,h)});
 if(o.prop)o.prop();
 hands.forEach(([x,y,a,f,q],i)=>mitten(x,y,a,1-i*2,q));
}
function postcard(x,y,w,angle=0,flip=1){
 group(x,y,angle,w/320,w/320*max(.016,abs(flip)));
 box(-159,-99+6,322,200,'#16153344',5);
 box(-160,-99,320,198,grad(0,-98,19,99,'#fffdf0','#fff9dc','#eddaaf'),4,'#d4a573',1.3);
 if(flip>0)c.drawImage(art.beach,-148,-84,296,166.5);
 else {
 box(98,-79,46,51,'#c53c3d',1,'#fff7e5',5);star(121,-53,18);
 line('M0 -67 V69','#c4aa8c',1.4);oval(89,-43,24,24,null,'#74455c9e',2)
 }
 end()
}

