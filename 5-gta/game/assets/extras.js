'use strict';
// Beachfront campaign signs flip after the broadcast.
const campaignSigns=[],publicSign=adMap(true),privateSign=adMap(false);
function adMap(publicBeach){
 let map=canvasMap(1024,384,(c,w,h)=>{
  let bg=c.createLinearGradient(0,0,w,h);
  bg.addColorStop(0,publicBeach?'#172958':'#472046');bg.addColorStop(1,publicBeach?'#137e94':'#b33665');
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  c.save();c.translate(840,181);
  c.fillStyle=publicBeach?'#53ffe4':'#ffac59';c.beginPath();c.arc(0,0,144,0,TAU);c.fill();
  for(let j=0;j<10;j++){c.fillStyle='#492154';c.fillRect(-154,j*16,308,4+j)}
  for(let i of [-1,1]){
   c.save();c.translate(i*98,i*19);c.scale(i*.87,1);c.lineWidth=17;c.strokeStyle=c.fillStyle='#12102f';
   c.beginPath();c.moveTo(35,189);c.quadraticCurveTo(-17,110,0,-57);c.stroke();c.translate(0,-51);
   for(let j=0;j<8;j++){c.rotate(.79);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(30,-80,92,-50);c.quadraticCurveTo(40,-45,0,0);c.fill()}c.restore()
  }c.restore();
  c.fillStyle='#ffe8a9';c.font='italic bold 39px Arial';c.fillText(publicBeach?'THE PEOPLE OF SOL BAY':'VALE DEVELOPMENT',43,74);
  c.fillStyle='#fff7e8';c.font='italic 900 98px Arial';c.fillText(publicBeach?'OUR BEACH':'PRIVATE BEACH',35,184,620);
  c.fillStyle=publicBeach?'#56ffe2':'#ffbe5d';c.font='italic 900 88px Arial';c.fillText(publicBeach?'OUR CITY':'COMING SOON',35,267,614);
  c.fillStyle='white';c.font='bold 31px Arial';c.fillText(publicBeach?'SOL FM    /    98.6    /    LIVE':'SUNSTREAK    /    LUXURY CLUB',43,343)
 });
 return decal(map,{alphaTest:.2,depthWrite:true})
}
function beachSign(x,z,a){
 let g=section(x,z,15,145);g.rotation.y=a;
 for(let i of [-1,1]){
  box(g,ink,i*4.14,3.7,0,.25,7.45,.36);
  roadProps.push({x:x+cos(a)*4.14*i,z:z-sin(a)*4.14*i,r:.22})
 }
 box(g,charcoal,0,7.15,0,14.4,5.74,.6);box(g,0xff6077,0,10.03,0,14.62,.15,.7,0,true);
 for(let i of [-1,1])campaignSigns.push(panel(g,privateSign,0,7.15,i*.32,14.1,5.35,i===1?0:PI));
 batch(g)
}
beachSign(-22,-39,PI*.34);beachSign(-21,82,PI*.64);beachSign(306,-9.4,-PI*.34);
const waveLines=[];
for(let j=0;j<5;j++){
 let s=section(-44,-258+j*90);
 let color=pick([0xff437c,0x0db0c4,0xf05942]);
 for(let i of [-1,1])for(let k of [-1,1])box(s,white,2.2*i,1.55,k*1.75,.24,3.12,.24);
 box(s,white,0,3.1,0,7.8,.26,6.7);
 box(s,color,0,4.67,0,4.55,3.06,4.28);
 box(s,white,0,5.3,0,4.7,1.14,4.47);
 box(s,0x3c627a,0,5.31,0,4.72,.99,4.49);
 box(s,color,0,6.31,0,5.56,.36,5.42);
 panel(s,lettering('RESCUE',null,'#fffdf2','900',4.5),2.31,4.15,0,3.45,.77,PI/2);
 for(let k=0;k<12;k++)box(s,white,k*.436+3.78,3.08-.261*k,0,.51,.15,1.33);
 cyl(s,white,0,7.44,0,.054,2.46);
 box(s,yellow,.67,8.2,0,1.27,.813,.094);
 block(s.position.x,s.position.z,5,4,6.6);batch(s);
 for(let i=0;i<26;i++){
  let x=-65-rand(1.1,4.7);
  let wave=box(s,0xeaf8e8,x+44,.053,rand(-47,47),rand(.48,1.45),.047,rand(1,7),rand(-.17,.17),true);
  waveLines.push(wave)
 }
}
const waterfront=section(-16,0,100,198);
for(let j=-11;j<10;j++){
 let z=10+j*9;box(waterfront,teal,-1,.41,z,.127,.38,8.97);box(waterfront,0xffefda,-1,.71,z,.161,.112,9.01);
 for(let i=0;i<3;i++)box(waterfront,white,-1,.42,z-4.5+i*3,.19,.79,.19)
}
batch(waterfront);
const cityNight={value:0};
paintMat.onBeforeCompile = shader=>{
 shader.uniforms.cityNight=cityNight;
 shader.vertexShader='varying vec3 facadePoint;\n'+shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nfacadePoint=(modelMatrix*vec4(transformed,1.)).xyz;');
 shader.fragmentShader='varying vec3 facadePoint;uniform float cityNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 if(facadePoint.y>1.75 && diffuseColor.b>diffuseColor.r*2.05 && diffuseColor.g>diffuseColor.r*1.6 && diffuseColor.b>0.115 && diffuseColor.b<0.52){
   float side = abs(normal.x) > .5 ? facadePoint.z:facadePoint.x;
   float strip = floor((facadePoint.x+facadePoint.z)*.43);
   float cell = fract(sin(dot(vec2(strip,floor(facadePoint.y*.31)),vec2(67.328,4.13)))*14832.);
   float stripe = smoothstep(.33,.37,fract((side-facadePoint.y)*.115));
   outgoingLight+=vec3(.013,.046,.059)*stripe*(1.-cityNight);
   outgoingLight+=cityNight*(cell>.68?(cell>.85?vec3(.87,.227,.113):vec3(.084,.569,.71)):vec3(.025,.006,.034));
 }
 #include <opaque_fragment>`)
};
// Radio Cay stage, tower screens, crowd and lights.
const stage=section(493,0,88,350),meter=[],fans=[];
const stageText=panel(stage,lettering('LIVE    /    98.6','#150e2e','#47ffde','italic 900',6),2.93,6,0,18,3,-PI/2);
box(stage,charcoal,3.5,6,0,.88,4,19);
for(let i of [-1,1]){
 let z=i*12.5;
 box(stage,0x14132a,1,5.3,z,4,10.6,5.68);
 box(stage,0xff337b,-1.07,5.3,z-2.67, .146,10.8,.14,0,true);
 box(stage,0xff337b,-1.07,5.3,z+2.67, .146,10.8,.14,0,true);
 for(let j of [2.75,7.83]){
  for(let [r,x,c] of [[2.29,-1.06,0x444365],[2.03,-1.14,0x40ede1],[1.95,-1.21,0x201e34],[.76,-1.33,0x404561]])
   cyl(stage,c,x,j,z,r,.19,24,r,r===2.03).rotation.z=PI/2
 }
 block(494,z,4.12,5.73,10.6);
 for(let j=i===1?-2:-3;j<3;j++){
  let a=group(stage,j*13-13,0,i*32);
  let size=rand(4.1,9);
  box(a,pick(walls),0,size*.5,0,11,size,9);
  box(a,ink,0,size*.55,0,11.12,2.6,9.1);
  for(let n of [-1,1])box(a,pick([0x38eee2,0xff2f71]),0,size*.55+n*1.36,0,11.28,.133,9.21,0,true);
  box(a,white,0,size,0,12,.37,9.67);
  block(480+13*j,i*32,11,9,size)
 }
 for(let k=0;k<12;k++){
  let human=group(stage,rand(-33,-3),0,i*rand(14,20));
  let col=pick(colorsCar);
  for(let f of [-1,1]){
   box(human,ink,f*.11,.53,0,.15,1,.17);
   box(human,white,f*.11,.075,0,.18,.14,.29)
  }
  box(human,col,0,1.22,0,.49,.61,.32);ball(human,0xa2543a,0,1.71,0,.21,.24,.19);
  ball(human,ink,0,1.83,0,.24,.18,.21);
  for(let f of [-1,1])beam(human,col,V(f*.2,1.38,0),V(f*.4,rand(1.51,2.1),0),.085);
  human.rotation.y=i<0?PI:0
 }
 for(let j=0;j<23;j++){
  palm(stage,rand(-47,25),i*rand(38,59),rand(6,14))
 }
 for(let j=0;j<4;j++){
  let g=group(stage,-71+j*17,0,i*11.83);
  cyl(g,ink,0,5,0,.101,10);box(g,0x14152b,0,7.44,0,.197,5,2.28);
  for(let k=0;k<5;k++)box(g,k%2?0x42fff3:0xff3364,-.12,6+k*.7,0,.044,.35,1.84,0,true).rotation.x=.37;
  glow(g,0xff3975,0,10,0,5)
 }
}
batch(stage);
for(let j=-19;j<=19;j++)meter.push(box(stage,j%3?0x47fdf3:0xff3d92,2,2,j*.46,.46,3,.33,0,true));
const danceLights=[];
for(let i of [-1,1])for(let j=0;j<3;j++){
 let col=j%2?0x3aeafe:0xfe3179;
 let pivot=group(stage,-11+j*5,0,i*19);
 let cone=mesh(pivot,new T.CylinderGeometry(3,.13,47,10,1,true),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.16,blending:T.AdditiveBlending,depthWrite:false}),0,23.5,0,false);
 danceLights.push(pivot)
}
function festival(){
 cityNight.value=night;
 for(let s of campaignSigns)s.material=phase===3?publicSign:privateSign;
 for(let i=0;i<waveLines.length;i++)waveLines[i].position.x=-24+1.27*sin(time*1.35+i*.17);
 if(stage.visible){
  for(let i=0;i<meter.length;i++){
   let m=meter[i],h=.5+2.79*abs(sin(time*5+i*.43)*cos(i*.4+time*1.5));
   m.scale.y=h;m.position.y=h/2
  }
  for(let [j,p] of danceLights.entries()){
   p.rotation.x=(j<3?-.31:.31)+sin(time*.63+j)*.48;p.rotation.z=sin(time*.91+j*2.36)*.54
  }
 }
}

// Air unit. Its searchlight follows the player, while cruisers handle arrests.
const heli=group(scene),airframe=group(heli),rotor=group(heli,0,1.69,0),tail=group(heli,.34,.76,6.59);
ball(airframe,ink,0,0,0,1.48,1.26,3.13,true);
ball(airframe,0x8faec6,0,.08,-1.37,1.38,1.17,1.91,true);
ball(airframe,charcoal,0,.12,-1.43,1.35,1.12,1.97,true);
ball(airframe,white,0,-.45,-.21,1.477,.957,2.5,true);
box(airframe,ink,0,.95,.67,1.65,.79,3);
cyl(airframe,charcoal,0,1.41,0,.151,.7);
beam(airframe,white,V(0,.02,1.39),V(0,.68,6.9),.67,.19,9);
box(airframe,ink,0,1.17,6.65,.24,2.51,.78).rotation.x=.32;
box(airframe,white,0,.67,5.83,2.67,.091,.69);
for(let i of [-1,1]){
 box(rotor,charcoal,0,0,3.22*i,.35,.075,6.27);
 box(rotor,0xffb21e,0,0,6.24*i,.35,.085,.41);
 box(rotor,charcoal,3.24*i,0,0,6.31,.075,.35);
 box(tail,charcoal,0,0,.5*i,.082,.15,1.25);
 beam(airframe,ink,V(i*.97,-1.61,-2.6),V(i*.97,-1.61,1.85),.09);
 for(let j of [-1,1])beam(airframe,ink,V(.68*i,-.65,j*1.12),V(.97*i,-1.61,j*1.12),.079);
 panel(airframe,lettering('POLICE','#eeeeee','#221c34','italic 900',4),i*1.49,-.27,0,2.32,.58,i*PI*.5);
 glow(airframe,i>0?0xff1757:0x2792ff,i*1.48,.14,.81,3.17,2.38,1)
}
glow(airframe,0xff3459,0,2.51,6.99,2);
glow(airframe,0xfff2ba,0,-1.21,-2.1,3);
batch(airframe);batch(rotor);batch(tail);
const beamSpot=mesh(scene,new T.CylinderGeometry(.14,4.62,1,26,1,true),new T.MeshBasicMaterial({transparent:true,color:0xffdfb0,depthWrite:false,blending:T.AdditiveBlending,opacity:.099}),0,0,0,false);
const lightPool=ground(scene,decal(glowMap,{color:0xffecd1,opacity:.54,blending:T.AdditiveBlending}),0,.19,0,13,13);
function airPatrol(dt){
 let p=actor,on=stars>=3&&!launched&&p.x<363;
 if(on){
  let a=heading+sin(time*.61)*.22,range=29+cos(time*.67)*5;
  let target=V(p.x+sin(a)*range,6.28+cos(time*.95)*.47,p.z-cos(a)*range);
  if(!heli.visible)heli.position.copy(target).add(V(0,14,0));
  heli.position.lerp(target,damp(2.62,dt));
  heli.rotation.order='YXZ';heli.rotation.y=atan2(heli.position.x-p.x,heli.position.z-p.z);
  heli.rotation.z=sin(time*2)*.14;
  rotor.rotation.y=time*22;tail.rotation.x=time*29;
  let tip=heli.localToWorld(V(0,-1.21,-2.07)),hit=V(p.x+sin(time*2.75)*3,.171,p.z+cos(time*2.18)*4);
  lightPool.position.copy(hit);beamSpot.position.lerpVectors(tip,hit,.5);beamSpot.scale.y=tip.distanceTo(hit);
  beamSpot.quaternion.setFromUnitVectors(V(0,1,0),tip.clone().sub(hit).normalize())
 }
 heli.visible=beamSpot.visible=lightPool.visible=on
}
function streetCollision(a){
 if(a.y>.26||launched)return;
 for(let obj of roadProps){
  let dx=a.x-obj.x,dz=a.z-obj.z;
  if(abs(dx)>4||abs(dz)>4)continue;
  let lead=a===player?0:clamp(dz*cos(a.a)-dx*sin(a.a),-1.26,1.26);
  dx+=sin(a.a)*lead;dz-=cos(a.a)*lead;
  let d=hypot(dx,dz),r=obj.r+(a===player?.32:.91);
  if(d>=r||d===0)continue;
  let nx=dx/d,nz=dz/d;
  a.x+=nx*(r-d);a.z+=nz*(r-d);
  if(a===ride){
   let impact=a.v*(nz*cos(a.a)-nx*sin(a.a));
   if(impact>2){
    crash(obj.x,obj.z,impact*.67);
    let side=nx*cos(a.a)+nz*sin(a.a)>0?1:-1;
    a.slip=side*max(3,impact*.51);
    a.v*=.84;
    if(impact>12)crime()
   }
  }
 }
}

// A thin clear coat picks up the sky and a ribbon of reflected buildings.
const autoPaint=paintMat.clone();
autoPaint.onBeforeCompile=shader=>{
 shader.uniforms.cityNight=cityNight;
 shader.fragmentShader='uniform float cityNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 n=inverseTransformDirection(normal,viewMatrix);
 vec3 viewDir=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
 vec3 refl=reflect(-viewDir,n);
 float glassMask=step(diffuseColor.r*2.6,diffuseColor.b)*step(.037,diffuseColor.b);
 float facing=pow(1.-max(0.,dot(viewDir,n)),3.);
 float skyline=fract(sin(floor(atan(refl.x,refl.z)*9.75))*38.53);
 float band=smoothstep(.05+skyline*.19,.09+skyline*.19,refl.y);
 vec3 coat=mix(vec3(.52,.8,1.),vec3(1.,.23,.54),cityNight);
 float shine=pow(max(0.,dot(normalize(vec3(-.55,.72,-.48)),refl)),128.);
 outgoingLight+=coat*(.021+facing*.10+glassMask*.083)*band+vec3(.87,.63,.32)*shine;
 outgoingLight+=vec3(.89,.82,.96)*facing*.088;
 #include <opaque_fragment>`)
};
function coatCar(c){
 c.body.traverse(m=>{if(m.material===paintMat)m.material=autoPaint})
}
for(let c of cars)coatCar(c);
const returnDrive=section(428,25);
box(returnDrive,0x484966,6,.003,5,14,.03,50);
box(returnDrive,0x484966,-3,.008,23,35,.03,14);
for(let i of [-1,1]){
 box(returnDrive,0xffc656,6+i*6.7,.031,1,.18,.015,30);
 box(returnDrive,white,-9,.042,23+i*6.45,15,.015,.17)
}
for(let j=0;j<6;j++)box(returnDrive,white,6,.04,-12+j*6,.15,.022,2.5);
let exitSign=group(returnDrive,12,0,-18);
box(exitSign,ink,0,2.7,0,.13,5.4,.13);box(exitSign,white,0,5,0,.31,2.4,7);
panel(exitSign,lettering('CITY   >','#008778','#fff9ec','900',3), .18,5,0,6.7,2.16,PI/2);
batch(returnDrive);
newCar(454,7.33,-PI*.5,6,0xffd342);
newCar(468,-8.14,-PI*.5,5,0x20cebf);
