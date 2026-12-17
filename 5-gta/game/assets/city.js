'use strict';
const B=72,MIN=-288,MAX=144,EAST=360,solid=[],blocks=[],lamps=[],roadProps=[],districts=[],distant=[],collectibles=[];
function block(x,z,w,d,height=30){solid.push({x,z,w:w*.5,d:d*.5,height})}
function tile(color,size,tile,amount){
 let map=canvasMap(512,512,(ct,w,h)=>{
   ct.fillStyle=color;ct.fillRect(0,0,w,h);
   const pixels=ct.getImageData(0,0,w,h),p=pixels.data;
   for(let k=0;k<p.length;k+=4){let a=rand(-amount,amount);p[k]+=a;p[k+1]+=a;p[k+2]+=a}
   ct.putImageData(pixels,0,0);
   if(tile){
    for(let i=0;i<512;i+=64){
     ct.fillStyle='rgba(60,37,55,.25)';ct.fillRect(i,0,1,512);ct.fillRect(0,i,512,1);
     ct.fillStyle='#ffffff55';ct.fillRect(i+1,0,1,512);ct.fillRect(0,i+1,512,1);
     for(let j=0;j<512;j+=64){ct.fillStyle='rgba(111,76,65,'+rand(0,.085)+')';ct.fillRect(i+1,j+1,63,63)}
    }
   }else{
    for(let i=0;i<160;i++){ct.fillStyle='rgba(43,29,54,'+rand(.01,.075)+')';ct.beginPath();ct.arc(rand(0,w),rand(0,h),rand(2,17),0,TAU);ct.fill()}
   }
 },true);map.repeat.set(size,size);return new T.MeshLambertMaterial({map})
}
const asphalt=tile('#585868',58,false,16),walk=tile('#e0c8ad',5.6,true,10),sand=tile('#f3cf96',9,false,14);
ground(scene,asphalt,183.5,0,-72,403,500);
const seaMat=new T.ShaderMaterial({
 uniforms:{time:{value:0},night:{value:0}},vertexShader:'varying vec3 pos;void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`varying vec3 pos;uniform float time,night;
 void main(){
 vec2 q=pos.xz;float s=sin(q.y*4.+sin(q.x*.7+time)*1.8+time*2.)+sin(q.y*2.2-q.x*1.1+time)+sin(q.x*2.+q.y*8.-time);
 float dist=length(cameraPosition-pos);
 vec3 col=mix(vec3(.03,.78,.8),vec3(.04,.35,.72),smoothstep(.0,135.,dist));
 col=mix(col,vec3(.11,.095,.35),night*.8);
 col+=.038*s+smoothstep(2.34,2.55,s)*.62;
 col=mix(col,mix(vec3(1.,.82,.71),vec3(.87,.32,.49),night),smoothstep(70.,450.,dist));
 gl_FragColor=vec4(col,1.);}`
});
ground(scene,seaMat,100,-.58,-65,1620,1550);
ground(scene,sand,-43,.022,-72,52,486);
box(scene,0xc49e91,183.5,-2.2,-72,403,4.35,499);
box(scene,0xeacc94,-43,-2.18,-72,52,4.1,485);
const white=0xfff0d8,yellow=0xffb42e,ink=0x23334a,teal=0x138887;
function section(x,z,r=42,range=215){let g=group(scene,x,0,z);blocks.push({g,x,z,r,range});return g}
function sidewalk(p,x,z,w,d){
 let m=walk.clone();m.map=walk.map.clone();m.map.repeat.set(w/10,d/10);m.map.needsUpdate=true;
 box(p,0xd2bfae,x,.063,z,w,.125,d);ground(p,m,x,.127,z,w,d)
}
function street(p){
 for(let i=-1;i<=1;i+=2){
  box(p,yellow,.14*i,.012,0,.105,.016,52);
  box(p,white,5.53*i,.011,0,.12,.016,51);
  for(let j=-3;j<=3;j++)box(p,white,2.93*i,.011,j*7,.105,.016,3);
  for(let j=-7;j<8;j++)box(p,white,j*1.04,.012,26.9*i,.55,.018,2.4);
  box(p,white,2.8*i,.011,24.8*i,5.5,.018,.28);
  for(let j=-2;j<=2;j++)box(p,white,6.12*i,.011,j*9,1.15,.018,.12)
 }
}
function lamp(p,x,z,yaw){
 roadProps.push({x:p.position.x+x,z:p.position.z+z,r:0.19});
 let a=group(p,x,0,z);a.rotation.y=yaw;
 cyl(a,ink,0,.64,0,.155,1.3,8,.12);cyl(a,0x566072,0,3.35,0,.085,6.7,8,.06);
 beam(a,ink,V(0,6.53,0),V(0,7.13,1.54),.07);
 box(a,ink,0,7.14,1.96,.45,.18,1.1);box(a,0xffedb7,0,7.03,1.96,.39,.06,.97,0,true);
 let pt=a.localToWorld(V(0,7,1.96));lamps.push(pt)
}
const trafficSignals=[];
function trafficLight(p,x,z,yaw,green){
 roadProps.push({x:p.position.x+x,z:p.position.z+z,r:0.23});
 const a=group(p,x,0,z);a.rotation.y=yaw;
 cyl(a,ink,0,2.77,0,.095,5.5,8);box(a,ink,1.6,5.48,0,3.4,.15,.15);
 box(a,0xe29d31,3,4.86,0,.72,1.62,.5);box(a,0x171e31,3,4.86,.23,.65,1.52,.15);
 for(let j=0;j<3;j++){
  let lens=cyl(a,0x433e4a,3,5.33-j*.467,.33,.192,.13,12);lens.rotation.x=PI/2;
  lens.userData.keep=true;trafficSignals.push({lens,green,j})
 }
}
const foliage=[0x18744d,0x219b62,0x4db254,0x78be56,0x0c8352];
function palm(p,x,z,h=9){
 roadProps.push({x:p.position.x+x,z:p.position.z+z,r:0.28});
 let t=group(p,x,.09,z);t.scale.setScalar(h/9);t.rotation.y=rand(0,TAU);
 let tilt=rand(.1,1.4);
 for(let j=0;j<9;j++){
  let a=V(tilt*sin(j*.18),j,0),b=V(tilt*sin((j+1)*.18),j+1.04,0);
  beam(t,pick([0x926348,0x80533e,0x94644b]),a,b,.285-j*.012,.248-j*.013,8);
 }
 for(let j=0;j<14;j++){
  let l=rand(3.1,4.8),rise=j<8?rand(.5,1.2):rand(1.3,2.15),fall=j<8?rand(1.9,3.2):rand(.6,1.8);
  let a=j*2.39,points=[],idx=[];
  for(let i=0;i<=10;i++){
   let u=i/10,r=u*l,y=8.92+sin(u*1.93)*rise-u*u*fall,w=(.035+.57*Math.pow(sin(PI*u),.75))*(i%3===1?.61:1);
   for(let k=-1;k<=1;k++){
    let f=r-abs(k)*w*.48;
    points.push([tilt+f*sin(a)+k*w*cos(a),y-abs(k)*w*.82,f*cos(a)-k*w*sin(a)])
   }
   let n=i*3;if(i)idx.push(n-3,n-2,n,n,n-2,n+1,n-2,n-1,n+1,n+1,n-1,n+2)
  }
  surface(t,foliage[j<8?floor(rand(0,3)):floor(rand(1,5))],points,idx)
 }
 for(let j=-1;j<=1;j++)ball(t,0x77402b,tilt+j*.27,8.66,.15,.32,.4,.29)
}
function planter(p,x,z){
 roadProps.push({x:p.position.x+x,z:p.position.z+z,r:1.1});
 box(p,0xf9daba,x,.34,z,2.35,.56,2.35);box(p,0x6b4336,x,.62,z,2.17,.07,2.17);
 for(let j=0;j<7;j++){let a=j*2.4;ball(p,pick(foliage),x+.65*cos(a),.78,z+.65*sin(a),.57,.66,.61)}
}
function bench(p,x,z,a){
 roadProps.push({x:p.position.x+x,z:p.position.z+z,r:0.72});
 let t=group(p,x,.14,z);t.rotation.y=a;
 for(let j=-1;j<=1;j++)box(t,0xac5332,0,.43,j*.23,2.55,.1,.19);
 for(let j=0;j<2;j++)box(t,0xc36135,0,.73+j*.2,-.3,2.55,.14,.1);
 for(let j of [-1,1]){box(t,ink,j,.25,0,.105,.5,.55);box(t,ink,j,.61,-.32,.09,.9,.1)}
}
function umbrella(p,x,z,col){
 roadProps.push({x:p.position.x+x,z:p.position.z+z,r:0.14});
 cyl(p,white,x,1.3,z,.045,2.7);
 for(let j=0;j<12;j++){
  let a=j*PI/6,b=a+PI/6;
  surface(p,j%2?white:col,[[x,2.88,z],[x+cos(a)*1.9,2.02,z+sin(a)*1.9],[x+cos(b)*1.9,2.02,z+sin(b)*1.9]],[0,1,2])
 }
}
const shops=['MANGO','OCEAN CLUB','CAFE 77','BOARDWALK','LUXE','TACOS','PIÑA','SODA','DREAMS','SURF CO.','MARLIN','CABANA','KIKI','ICE BOX','LOLA','REWIND','DOLCE','SIESTA','LAGOON'];
const walls=[0xffcca8,0xf19e91,0x80d6cd,0xffdea3,0xffeee0,0xf6b877,0xe8bccd,0xfbe7cb,0xa1d8df];
const trims=[0xf3445c,0x1ca999,0xff7462,0x0097a8,0x303f65,0xf78923];
const windows=[0x245570,0x337487,0x487395,0x3b5278];
function facade(p,w,H,col,trim,glass,sign,hotel,tower){
 let bays=round((w-1.3)/3.35),bw=(w-1.3)/bays;
 box(p,glass,0,2.04,.03,w-.8,3.6,.14);
 for(let k=0;k<=bays;k++){
  let x=-w/2+.65+bw*k;
  box(p,white,x,2,.27,.26,3.9,.48);
  if(k!==bays){
   box(p,0x80b8c6,x+bw*.5,3,.118,bw-.3,1.2,.04);
   box(p,ink,x+bw*.5,1.97,.132,.064,3.65,.04)
  }
 }
 box(p,white,0,4.48,.5,w+.27,.64,1.35);
 box(p,trim,0,4.25,1.16,w+.32,.24,.14);
 if(sign){
  if(!tower){
   for(let j=0;j<round(w/.7);j++){
    let ww=w/round(w/.7);
    box(p,j%2?white:trim,-w*.5+(j+.5)*ww,3.75,1,ww,.15,2.12).rotation.x=.26;
    box(p,j%2?white:trim,-w*.5+(j+.5)*ww,3.31,1.99,ww,.38,.1)
   }
  }
  let sw=min(w*.84,max(6,sign.length*1.18));
  box(p,ink,0,4.95,1.26,sw+.36,1.68,.33);
  panel(p,lettering(sign,'#'+trim.toString(16).padStart(6,'0'),'#fffde3','italic 900',sw/1.48),0,4.95,1.44,sw,1.46)
 }
 let floors=round((H-5)/3.35),fh=(H-5)/floors;
 for(let j=0;j<floors;j++){
  let y=5+(j+.52)*fh;
  box(p,glass,0,y,.055,w-1.18,fh*.66,.14);
  box(p,j%3===1?0x6095a9:0x73a3b7,0,y+fh*.215,.134,w-1.25,fh*.155,.05);
  box(p,ink,0,y+fh*.325,.16,w-1,.125,.12);
  if(!tower){
   for(let k=1;k<bays;k++)box(p,col,-w*.5+.65+k*bw,y,.153,.64,fh*.76,.32);
   box(p,j%3?white:trim,0,y-fh*.345,.36,w+.1,.16,.87);
   if(hotel||j%3===1){
    box(p,0xfbf2de,0,y-fh*.31,.55,w+.16,.16,1.37);
    box(p,trim,0,y-.26,1.17,w,.074,.092);
    for(let k=0;k<=bays;k++)box(p,white,-w*.49+.98*w*k/bays,y-.65,1.16,.08,.89,.09)
   }
  }
 }
 if(tower)for(let k=0;k<=bays*2;k++)box(p,k%2?glass:white,-w*.5+.65+k*bw*.5,(H+5)*.5,.19,.17,H-5,.18);
 if(hotel){
  let x=w*.5-1.6;
  box(p,white,x,11.85,1.56,.42,12.95,2.85);
  box(p,0x981d4d,x,11.87,2.52,1.83,12,.56);
  for(let i of [-1,1])box(p,0xffab65,x+i*.88,11.87,2.86,.076,12.07,.082,0,true);
  for(let i=0;i<5;i++)panel(p,lettering('HOTEL'[i],'#e32452','#fff8c3','900',1),x,16.38-i*2.25,2.817,1.68,2.27)
 }
}
function building(p,x,z,w,d,h,face,other,hotel=false,echo=false){
 let g=group(p,x,0,z),tower=h>30,col=hotel?0xffc4a4:echo?0x82d9d1:pick(walls),trim=hotel?0xf44851:echo?0xff3176:pick(trims),glass=hotel?0x27718a:pick(windows);
 block(x+p.position.x,z+p.position.z,w,d,h+1);
 box(g,col,0,h/2,0,w,h,d);
 for(let side of [face,other]){
  let a=group(g,sin(side)*w*.5,0,cos(side)*d*.5);a.rotation.y=side;
  facade(a,abs(sin(side))>.5?d:w,h,col,trim,glass,side===face?(hotel?'MIRADOR':echo?'ECHO RECORDS':pick(shops)):null,hotel&&side===face,tower)
 }
 box(g,white,0,h,0,w+.52,.63,d+.52);box(g,trim,0,h-.55,0,w+.43,.29,d+.43);
 box(g,0x997e7e,0,h+.35,0,w-1,.15,d-1);box(g,col,2,h+1,-1,w*.39,2,d*.36);
 if(tower){box(g,glass,1,h+2,-1,w*.57,4.2,d*.53);cyl(g,ink,1,h+6,-1,.08,9);ball(g,material(0xff3344,true),1,h+10.55,-1,.24)}
 if(echo){
  const rec=group(g,0,10,d*.5+1.35);
  for(let [r,y,c] of [[4,0,0x18102e],[3.6,.08,0x402444],[3.52,.12,0x18102e],[1.55,.17,0xff4083],[.32,.23,white]])cyl(rec,c,0,0,y,r,.15,36,r,true).rotation.x=PI*.5
 }
}
function buildCity(){
 for(let i=0;i<=5;i++)for(let j=-4;j<=2;j++){
  let x=i*B,z=j*B,p=section(x,z);
  if(j!==2)street(group(p,0,0,36));
  if(i!==5){let a=group(p,36,0,0);a.rotation.y=PI/2;street(a)}
  if(j!==2&&i!==5){trafficLight(p,8.65,8.65,PI,true);trafficLight(p,8.65,-8.65,-PI/2,false)}
  batch(p)
 }
 for(let i=0;i<5;i++)for(let j=-4;j<2;j++){
  let x=i*B+36,z=j*B+36,p=section(x,z,36,230);
  sidewalk(p,0,0,56,56);
  let downtown=j<=-3||i===2&&j<=0,park=(i===1&&j===0)||(i===3&&j===-3)||(i===1&&j===-4);
  for(let ix of [-1,1])for(let iz of [-1,1]){
   let hotel=i===0&&j===0&&ix===-1&&iz===-1,echo=i===1&&j===-3&&ix===1&&iz===1;
   let high=downtown&&rand()<.68;
   let h=hotel?18.4:echo?15:high?pick([32,38,45,58,71]):pick([8.4,11.7,15,18.4,21.65]);
   let face=echo?0:ix*PI/2,other=echo?PI/2:iz===1?0:PI;
   if(!park)building(p,ix*12.55,iz*12.55,21.5,21.5,h,face,other,hotel,echo);
   else{
    box(p,0x80bd66,ix*13,.18,iz*13,21,.12,21);
    for(let k=0;k<4;k++){
     let px=ix*rand(5,20),pz=iz*rand(5,20);
     cyl(p,0x88523c,px,1.97,pz,.3,3.9);
     ball(p,pick(foliage),px,4,pz,3,3,3)
    }
   }
   if(i===0||rand()<.73)palm(p,ix*26.39,iz*15.6,rand(7.5,12.8));
   if(rand()<.56)palm(p,ix*14,iz*26.3,rand(7,11));
   if(rand()<.65)planter(p,ix*25.9,iz*21);
  }
  lamp(p,-27.13,3,-PI/2);lamp(p,27.13,-3,PI/2);lamp(p,0,27.13,0);lamp(p,0,-27.13,PI);
  bench(p,-26.3,-3,-PI/2);bench(p,25.8,3,PI/2);
  batch(p)
 }
 for(let j=-4;j<2;j++){
  let p=section(-13,j*B+36);
  sidewalk(p,0,0,10,71.98);
  for(let k=-1;k<=1;k++){
   let z=k*22+1;
   palm(p,2,z,rand(9.5,13.25));palm(p,-6,z+7,rand(8,11));bench(p,-2.5,z+4,-PI/2);
   umbrella(p,rand(-37,-21),z+rand(-6,4),pick([0xff4871,0xff9244,0x339bde]));
   umbrella(p,-16,z+4,pick([0x13b5b6,0xe1556e,0x39badb]));
   box(p,pick(trims),-14,.025,z+4,2.5,.085,1.2)
  }
  for(let k=0;k<24;k++)box(p,k%6<3?white:0xe74946,4.81,.118,-34.5+k*3,.38,.112,3);
  lamp(p,4.32,12,PI/2);lamp(p,4.32,-23,PI/2);
  for(let k of [-9,9]){
   cyl(p,white,-4.25,.78,k,.13,1.41);cyl(p,teal,-4.25,1.52,k,.17,.17)
  }
  batch(p)
 }
}
buildCity()

// Coastline and distant headlands
const horizon=group(scene);
for(let k=0;k<77;k++){
 let a=rand(-2.4,4.05),x=160+sin(a)*rand(520,670),z=-60+cos(a)*rand(470,600);
 if(x<-270&&z>-300)continue;
 if(x>450&&abs(z)<245)x+=265;
 ball(horizon,pick([0x79689b,0x846b91,0x6589aa,0x64588a]),x,-25,z,rand(90,210),rand(46,161),rand(70,158))
}
for(let k=0;k<36;k++){
 let x=rand(-132,435),z=rand(-405,-339),h=rand(22,102);
 box(horizon,pick([0x466494,0x565888,0x35749c]),x,h*.48,z,23,h,26);
 box(horizon,white,x,h,z,16,h*.23,17)
}
batch(horizon);horizon.children.forEach(m=>m.castShadow=false);
const pier=section(-46,-88,55,305),wheel=group(scene,-51,21,-88);
box(pier,0xe0a379,0,.04,0,60,.6,11);
for(let i=-5;i<5;i++)for(let j of [-1,1])cyl(pier,ink,i*5.7,-.65,j*4.7,.25,2);
wheel.rotation.y=PI*.19;
for(let i=0;i<24;i++){
 let a=i*TAU/24,b=a+TAU/24;
 for(let d of [-1.12,1.12]){
  beam(wheel,white,V(0,0,d),V(18*cos(a),18*sin(a),d),.082);
  for(let r of [16.9,18])beam(wheel,r===18?0xff396a:white,V(r*cos(a),r*sin(a),d),V(r*cos(b),r*sin(b),d),.16);
 }
 box(wheel,pick(trims),18*cos(a),18*sin(a),0,2.05,1.61,2.7)
}
for(let j of [-1,1])for(let k of [-1,1])beam(pier,0xf04155,V(-5,21,2*k),V(-5+j*8,0,2*k),.34);
cyl(wheel,yellow,0,0,0,2.25,3.4,24).rotation.x=PI/2;batch(pier);batch(wheel);
for(let k=0;k<16;k++){
 let p=section(rand(-190,-87),rand(-317,171),35,340);p.rotation.y=rand(-1,1);
 box(p,white,0,.16,0,3.1,1.85,10);
 cyl(p,ink,0,6,0,.082,14);
 quad(p,k%2?0xff7165:white,[0,12.82,0],[0,2,-5],[0,1.6,-4],[0,2,0]);
 surface(p,0xffecd8,[[0,12,.5],[0,2,5],[0,2,.5]],[0,1,2]);batch(p)
}
const birds=[];
for(let k=0;k<15;k++){
 let g=group(scene);let wings=[];
 for(let i of [-1,1])wings.push(surface(g,ink,[[0,0,0],[i*.91,.25,-.25],[i*.47,.069,.11],[0,0,.24]],[0,1,2,2,3,0]));
 birds.push({g,wings,phase:rand(0,TAU),r:rand(19,64)})
}
const stopColor=material(0xff303c,true),goColor=material(0x3fffc7,true),amberColor=material(0xffba2e,true),dimColor=material(0x342937);
function animateTown(x,z,dt){
 for(let {lens,green,j} of trafficSignals){
  let t=(time+(green?0:6))%12;
  lens.material=t>=6&&j===0?stopColor:t<5.15&&j===2?goColor:t>=5.15&&t<6&&j===1?amberColor:dimColor
 }
 for(let o of blocks)o.g.visible=(x-o.x)**2+(z-o.z)**2<(o.range+o.r)**2;
 wheel.rotation.z=time*.043;
 seaMat.uniforms.time.value=time;seaMat.uniforms.night.value=night;
 for(let {g,wings,r,phase} of birds){
  let a=time*.088+phase;g.position.set(-28+sin(a)*r,12+phase*2+sin(a*4),-40+cos(a)*r);g.rotation.y=a+PI/2;
  wings[0].rotation.z=.42*sin(time*4+phase);wings[1].rotation.z=-wings[0].rotation.z
 }
 for(let i=0;i<lightPools.length;i++){
  let l=lightPools[i];l.visible=night>.15&&hypot(l.position.x-x,l.position.z-z)<100
 }
}
const lightPools=lamps.map(pos=>{
 let g=group(scene,pos.x,.166,pos.z);
 glow(g,0xffd881,0,6.75,0,4.5,4,.6);let s=ground(g,decal(glowMap,{color:0xffac64,opacity:.54,blending:T.AdditiveBlending}),0,0,0,13,14);
 return g
});
const island=section(466,0,100,410);
box(island,0xb06755,3,-2,0,114,3.86,126);
box(island,0xf4d6ae,3,-.34,0,113.9,.61,125.9);
box(island,0x51506b,3,-.055,0,114,.105,24);
for(let i of [-1,1]){
 box(island,white,3,.014,i*10,113,.019,.22);
 for(let j=-2;j<=2;j++){
  if(i<0||j!==-1){palm(island,11*j-19,i*14,rand(8,12));
  planter(island,11*j-19,i*14)}
 }
 for(let j=-6;j<=6;j++)if(i<0||abs(j+4)>1)box(island,0xff3883,3+j*8.5,.16,i*11,5.7,.32,.34,0,true)
}
const tower=group(island,37,0,0);
for(let i of [-1,1])for(let j of [-1,1]){
 beam(tower,white,V(i*6,0,j*6),V(i*.47,64,j*.47),.47,.14);
 for(let k=0;k<8;k++){
  let a=6-k*.69,b=a-.69;
  beam(tower,k%2?white:0xfb3959,V(i*a,k*8,j*a),V(-i*b,k*8+8,j*b),.13);
  beam(tower,k%2?white:0xfb3959,V(i*a,k*8,j*a),V(i*b,k*8+8,-j*b),.13)
 }
}
for(let k of [23,25,27,42,51,58,63])cyl(tower,k%2?0xfd4073:white,0,k,0,k<30?9:4,.6,24,undefined,true);
cyl(tower,ink,0,25,0,8,4,24);
cyl(tower,0xf13665,0,69,0,.19,14);
box(tower,ink,-6,12,0,1.25,7,22);
panel(tower,lettering('SOL FM','#15112f','#ff4580','italic 900',3.5),-6.66,12,0,21.3,6.35,-PI/2);
glow(tower,0xff244e,0,76,0,15,15);
block(503,0,13,14,65);batch(island);
// A second route, over the service bridge, also lets players return after the finale.
const bridge=section(399,48);
box(bridge,0x4d5065,0,-.52,0,35,1,14);
for(let i of [-1,1])box(bridge,0xffbe43,0,.46,i*6.9,35,.96,.3);
for(let j=0;j<7;j++)box(bridge,white,-15+j*5,.011,0,2,.016,.11);batch(bridge);
const ramp=section(370,0,24,300);
let rampStart=357,rampEnd=383;
for(let i of [-1,1]){
 box(ramp,ink,4,0,i*8,24,.7,.63);
 for(let k=0;k<7;k++){
  let y=(k+1)*.74;
  box(ramp,0xffc042,-10+k*3.5,y*.5,i*8,.32,y,.32);
  box(ramp,0xffc042,-10+k*3.5,y,i*8,.44,.35,.44,0,true)
 }
}
let runway=group(ramp,0,2.27,0);runway.rotation.z=Math.atan(5/26);
box(runway,0x33334f,0,0,0,26.6,.46,16);
for(let j of [-1,1]){
 box(runway,0xff3485,0,.265,7.84*j,26.6,.15,.24,0,true);
 for(let i=-5;i<6;i++)box(runway,0xffd139,i*2.42,.25,6.75*j,1.19,.075,1.72,.32*j,true);
 for(let i=-2;i<=2;i++)box(runway,0x46ffeb,i*4.7,.26,j*2.6,1.18,.093,5.89,-j*.48,true)
}
batch(ramp);
const gate=section(394,0,15,330);
for(let i of [-1,1])box(gate,ink,0,6,10.5*i,.46,15,.46);
const board=group(gate,0,8.75,0);
box(board,ink,0,0,0,.34,9.4,21.8);
panel(board,lettering('OBEY.','#f82958','#ffecd6','italic 900',2.4),-.21,0,0,21.3,9,-PI/2);
const stash=[[-24,-178],[72,93],[288,72],[216,-216],[360,-269],[0,132],[108,36],[464,48]];
function tape(p,x,y,z,size){
 let g=group(p,x,y,z);g.scale.setScalar(size);
 box(g,0xffc336,0,0,0,2.2,1.39,.31,0,true);
 for(let s of [-1,1]){
  box(g,ink,0,.13,.16*s,1.95,.83,.05);
  box(g,0xff407d,0,.34,.2*s,1.87,.32,.033,0,true);
  for(let i of [-1,1]){
   cyl(g,white,i*.55,.03,s*.231,.22,.04,12).rotation.x=PI/2;
   cyl(g,ink,i*.55,.03,s*.27,.12,.05,12).rotation.x=PI/2
  }
  box(g,ink,0,-.49,s*.161,1.47,.31,.08)
 }
 return batch(g)
}
for(let [x,z] of stash){
 let g=tape(scene,x,1.9,z,1.06);glow(g,0xffab37,0,0,0,6,5,.4);
 collectibles.push({g,x,z,got:false})
}
