'use strict';
const charcoal=0x191c2b,chrome=0xd4e2df,tire=0x141321,carbon=0x27283a,glass=0x193453;
const models=[
 {name:'Rayon GT',w:1.03,l:2.36,h:1.32,power:1.1,max:39},
 {name:'Marina',w:.98,l:2.33,h:1.48,power:1,max:34},
 {name:'Bison 4x4',w:1.1,l:2.53,h:1.9,power:.91,max:32},
 {name:'Sun Cab',w:1,l:2.36,h:1.51,power:1,max:35},
 {name:'Interceptor',w:1.02,l:2.43,h:1.53,power:1.09,max:40},
 {name:'Tropico',w:1.06,l:2.37,h:2.08,power:.94,max:31},
 {name:'Velvet RS',w:.97,l:2.12,h:1.36,power:1.15,max:38}
];
const colorsCar=[0xf42343,0xffad21,0x24d2ba,0x2897fc,0xffefe0,0x57267b,0xff5a27,0x363958,0xed438b,0xc6e156];
function shade(c,k){return C(c).multiplyScalar(k).getHex()}
function loft(p,levels,col,ends=true){
 let prev;
 for(let [y,w,l,z,b] of levels){
  let vs=[[-w+b,y,z+l],[w-b,y,z+l],[w,y,z+l-b],[w,y,z-l+b],[w-b,y,z-l],[-w+b,y,z-l],[-w,y,z-l+b],[-w,y,z+l-b]];
  if(prev)for(let i=0;i<8;i++){let j=(i+1)%8;quad(p,col,prev[i],prev[j],vs[j],vs[i])}
  if(ends&&(!prev||y===levels.at(-1)[0]))surface(p,col,vs,[0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7]);
  prev=vs
 }
}
const plates=models.map(({name},index)=>decal(canvasMap(256,80,(c,w,h)=>{
 c.fillStyle='#fff2be';c.fillRect(0,0,w,h);c.fillStyle='#ff5b48';c.font='italic bold 19px Arial';c.textAlign='center';c.fillText('SOL BAY',128,19);
 c.fillStyle='#172343';c.font='900 56px Arial';c.fillText(['RAY  86','MR  211','BX  4X4','CAB  77','PD  117','SUN  98','VRS  03'][index],128,68)
})));
const carCache=new Map(),rimCache={};
function wheelPart(sport){
 if(rimCache[sport])return rimCache[sport].clone();
 let p=group();
 function ring(col,r,w,x){cyl(p,col,x,0,0,r,w,20).rotation.z=PI*.5}
 ring(tire,1,.78,0);ring(0x252734,.91,.8,0);ring(chrome,.711,.805,0);ring(charcoal,.634,.81,0);
 for(let i=0;i<(sport?7:5);i++){
  let a=i*TAU/(sport?7:5);
  box(p,sport?0xffc376:chrome,0,.34*cos(a),.34*sin(a),.823,.57,.119).rotation.x=a-.21
 }
 ring(0x93979c,.21,.84,0);ring(tire,.13,.857,0);
 rimCache[sport]=batch(p);return p.clone()
}
function carBody(type,col){
 let key=type+'_'+col;
 if(carCache.has(key))return carCache.get(key).clone();
 let {w,l,h}=models[type],sport=type===0||type===6,suv=type===2,van=type===5,police=type===4,cab=type===3;
 const p=group(),b=suv?.41:van?.36:.25,y=suv?1.13:van?1.04:sport?.79:.89;
 const edge=police?0x222338:col,accent=shade(edge,.59);
 loft(p,[[b*.74,w*.85,l*.97,0,.25],[b+.086,w*.992,l,0,.185]],charcoal);
 loft(p,[[b+.06,w*.98,l-.026,0,.157],[y-.12,w,l,0,.154],[y,w-.034,l-.04,0,.18],[y+.041,w-.112,l-.147,0,.17]],edge);
 const za=van?-l+.24:sport?-1.01:-1.18,zb=van||suv?l-.18:sport?1.64:1.54;
 const zt=za+(van?.27:sport?.83:.62),zr=zb-(van||suv?.18:sport?.89:.46),wt=w-(sport?.284:.213);
 loft(p,[[y+.025,w-.1,(zb-za)/2,(za+zb)/2,.138],[h-.083,wt,(zr-zt)/2,(zr+zt)/2,.088]],glass);
 loft(p,[[h-.094,wt+.036,(zr-zt)/2+.035,(zr+zt)/2,.09],[h,wt-.046,(zr-zt)/2,(zr+zt)/2,.09]],police?white:col);
 for(let i of [-1,1]){
  // Window pillars and reflections
  for(let [a,c] of [[za,zt],[zb,zr]]){
   beam(p,edge,V(i*(w-.179),y+.037,a+.03),V(i*(wt-.055),h-.075,c),sport?.052:.079,.052);
  }
  if(!sport)beam(p,carbon,V(i*(w-.086),y+.025,.22),V(i*wt,h-.061,.22),.056);
  let x=(w-.098)*i;
  quad(p,0x487795,[x,y+.047,za+.22],[x,y+.047,zb-.26],[i*mix(w-.095,wt,.27),mix(y+.032,h-.08,.27),zb-.44],[i*mix(w-.095,wt,.27),mix(y+.032,h-.08,.27),za+.47]);
  box(p,police?white:accent,i*w*.997,b+.124,0,.044,.127,l*1.71);
  box(p,police?white:edge,i*w*.995,y-.223,0,.042,.29,l*.905);
  box(p,chrome,i*(w+.023),y-.141,.34,.034,.035,.23);
  box(p,carbon,i*(w+.021),y+.057,za+.43,.263,.048,.076);
  box(p,edge,i*(w+.144),y+.105,za+.44,.235,.137,.179,.18*i);
  box(p,glass,i*(w+.146),y+.105,za+.532,.18,.093,.018,.18*i);
  for(let s of [-1,1]){
   let r=suv?.449:van?.395:.359,z=l*.642*s;
   for(let n=0;n<7;n++){
    let a=PI*(n+.5)/7;
    box(p,suv?charcoal:accent,(w+.013)*i,r+.412*r/.359*sin(a),z+.412*r/.359*cos(a),.07,r*.109,r*.566).rotation.x=PI*.5-a
   }
  }
  if(van){
   box(p,col,i*(w-.143),1.49,.97,.094,.92,2.31);
   box(p,white,i*(w-.09),1.38,.97,.048,.19,2.24)
  }
  if(sport){
   box(p,0xffb371,i*(w+.023),b+.15,0,.018,.026,l*.89);
   box(p,0xffebc6,i*(w+.023),b+.196,0,.018,.043,l*.89);
   box(p,carbon,i*w,y-.229,.884,.059,.193,.436,.05*i).rotation.x=-.11;
   box(p,shade(col,1.32),i*(w-.194),y+.046,(za-l)/2,.057,.024,l+za-.41)
  }
 }
 quad(p,0x43718c,[-w+.232,y+.049,za-.012],[w-.232,y+.049,za-.012],[wt-.105,h-.105,zt-.055],[-wt+.105,h-.105,zt-.055]);
 quad(p,0x7cabbd,[-wt+.116,h-.114,zt-.09],[wt-.14,h-.114,zt-.09],[wt-.08,h-.176,zt-.164],[-wt+.077,h-.176,zt-.164]);
 if(type===0){
  for(let j=0;j<7;j++){
   let t=.065+j*.132;
   box(p,0x202234,0,mix(y+.071,h-.069,t),mix(zb,zr,t),2*mix(w-.13,wt-.03,t),.063,.118)
  }
 }
 box(p,charcoal,0,b+.169,-l,1.76*w,.21,.055);
 box(p,carbon,0,y-.184,l,1.68*w,.254,.048);
 for(let i of [-1,1]){
  box(p,material(0xffecb9,true),i*.587*w,y-.139,-l+.002,.49*w,.117,.054);
  box(p,0xff8133,i*.811*w,y-.156,-l,.075,.112,.066,0,true);
  box(p,0x690f2a,i*.525*w,y-.186,l+.035,.596*w,.207,.046);
  if(sport||police)for(let k=0;k<3;k++)box(p,0xff1634,i*(.33+.195*k)*w,y-.166,l+.068,.157*w,.126,.017,0,true);
  else if(van||suv){
   for(let k=0;k<2;k++)box(p,k?0xff8927:0xff2341,i*.61*w,y-.205+k*.093,l+.063,.395,.062,.026,0,true)
  }else{
   for(let k=0;k<2;k++)cyl(p,0xff223c,i*(.398+k*.264)*w,y-.175,l+.077,.089,.03,12,.089,true).rotation.x=PI/2
  }
  box(p,0xdbd1be,i*.698*w,b+.03,l,.205,.105,.085);
  cyl(p,carbon,i*.681*w,b+.019,l+.055,.077,.185,12).rotation.x=PI/2;
  cyl(p,0x080a12,i*.681*w,b+.019,l+.153,.052,.017,12).rotation.x=PI/2
 }
 box(p,accent,0,b+.081,l+.012,1.75*w,.086,.09);
 box(p,charcoal,0,y-.197,l+.067,.556,.201,.055);
 panel(p,plates[type],0,y-.196,l+.098,.5,.159);
 if(type===0||type===6){
  for(let i of [-1,1])box(p,carbon,.66*i,y+.148,l-.284,.064,.229,.154);
  box(p,edge,0,y+.26,l-.295,1.94*w,.084,.283);
  box(p,0xfb173d,0,y+.243,l-.148,.64,.04,.014,0,true)
 }
 if(suv){
  for(let i of [-1,1])box(p,ink,i*.75,h+.034,.46,.074,.079,2.46);
  for(let [c,r,z] of [[charcoal,.389,.041],[chrome,.246,.172],[carbon,.167,.19]])cyl(p,c,0,1.241,l+z,r,.23,20).rotation.x=PI/2
 }
 if(van){
  for(let i of [-1,1])box(p,ink,0,h+.065,i,1.85,.095,.19);
  ball(p,0xff923c,.15,h+.18,0,.445,.117,2.37,true);
  box(p,white,.15,h+.27,0,.091,.037,3.13);
  panel(p,lettering('SURF','#1b756b','#ffde67','italic 900',3),0,1.06,l-.103,.917,.31)
 }
 if(type===6){
  for(let i of [-1,1]){box(p,white,i*.22,h+.008,(zr+zt)*.5,.225,.013,zr-zt);box(p,white,i*.22,y+.058,l-.367,.225,.019,.45)}
 }
 if(police){
  box(p,carbon,0,h+.074,.147,1.35,.094,.32);
  for(let i of [-1,1]){
   box(p,i>0?0x134eff:0xff1532,i*.36,h+.164,.147,.59,.14,.3,0,true);
   panel(p,lettering('POLICE','#fffbed','#16152d','italic 900',4.7),i*(w+.032),.592,0,1.53,.322,i*PI/2)
  }
  box(p,white,0,y+.058,1.97,1.27,.038,.64);
  ground(p,lettering('POLICE','#fffbed','#181727','900',3.5),0,y+.08,1.97,1.21,.59)
 }else if(cab){
  box(p,0xfff1bd,0,h+.131,.25,.72,.247,.26);
  for(let k=-5;k<=5;k++){
   box(p,k%2?charcoal:white,k*.146,y-.054,l-.009,.147,.087,.038);
   for(let i of [-1,1])box(p,k%2?charcoal:white,i*(w+.02),y-.224,k*.191,.021,.126,.193)
  }
  panel(p,lettering('TAXI','#ffd742','#231e2b','900',3),0,h+.131,.39,.7,.232)
 }
 carCache.set(key,batch(p));return p.clone()
}
const cars=[],peds=[],cops=[];
function newCar(x,z,a,type,color,state='parked'){
 if(type===3)color=0xffbb21;if(type===4)color=0x161a29;
 const def=models[type],g=group(scene,x,0,z),body=carBody(type,color),wheels=[];
 g.rotation.y=-a;g.add(body);
 let r=type===2?.449:type===5?.395:.359;
 for(let i of [-1,1])for(let j of [-1,1]){
  let pivot=group(g,(def.w-.103)*i,r,def.l*.642*j),m=wheelPart(type===0||type===6);
  m.scale.setScalar(r);pivot.add(m);wheels.push({pivot,m})
 }
 blob(g,0,.153,0,def.w*3.46,def.l*2.97);
 let fx=group(g),beacons=[],headlights=[],brakes=[];
 if(type===4)for(let i of [-1,1]){
  let hue=i>0?0x165bff:0xff1531;
  let s=group(fx,.438*i,def.h+.21,.147);
  glow(s,hue,0,0,0,3.93,2.6,.87);glow(s,0xffffff,0,0,0,.79,.65,.75);
  ground(s,decal(glowMap,{color:hue,opacity:.58,blending:T.AdditiveBlending}),i*.96,-def.h-.033,0,8,7);
  beacons.push(s)
 }
 for(let i of [-1,1]){
  headlights.push(glow(fx,0xffe6ac,i*.62,def.h*.45,-def.l-.114,2.3,1.42,.62));
  brakes.push(glow(fx,0xff1826,i*.56,type===2?.95:type===5?.86:.65,def.l+.13,1.68,.93,.85))
 }
 headlights.push(ground(fx,decal(glowMap,{color:0xfff6c9,opacity:.43,blending:T.AdditiveBlending}),0,.166,-5,5.2,10));
 const car={x,z,a,type,color,def,state,g,body,wheels,beacons,headlights,brakes,r,v:0,vy:0,y:0,slip:0,steer:0,stun:0,wait:0,turn:false,brain:0,stuck:0,flash:false,braking:false,roll:0,pitch:0};
 if(typeof coatCar==="function")coatCar(car);cars.push(car);return car
}
function showCar(c,x,z,dt){
 let {g,body,wheels}=c,d2=(c.x-x)**2+(c.z-z)**2;
 g.visible=d2<164**2;if(!g.visible)return;
 g.position.set(c.x,c.y,c.z);g.rotation.set(c.pitch,-c.a,0,'YXZ');
 body.rotation.z=c.roll;
 for(let {pivot,m} of wheels){
  pivot.visible=d2<85**2;
  if(pivot.position.z<0)pivot.rotation.y=-c.steer*.41;
  m.rotation.x-=c.v*dt/c.r
 }
 for(let i=0;i<c.beacons.length;i++)c.beacons[i].visible=c.flash&&floor(time*9)%2===i;
 for(let b of c.brakes)b.visible=c.braking||night>.4&&c.state!=='parked';
 for(let b of c.headlights)b.visible=night>.42&&c.state!=='parked'&&d2<10000
}

const emblem=decal(canvasMap(512,512,(ctx,w,h)=>{
 const grad=ctx.createLinearGradient(0,62,0,412);
 grad.addColorStop(0,'#fffa87');grad.addColorStop(.36,'#ff5f44');grad.addColorStop(.58,'#fe3177');grad.addColorStop(1,'#17d3cb');
 ctx.fillStyle='#1c1938';ctx.beginPath();ctx.arc(256,249,186,0,TAU);ctx.fill();
 ctx.save();ctx.beginPath();ctx.arc(256,249,169,0,TAU);ctx.clip();ctx.fillStyle=grad;
 for(let y=70;y<424;y+=28)ctx.fillRect(60,y,410,23);
 ctx.restore();ctx.fillStyle='#191832';ctx.strokeStyle='#191832';ctx.lineWidth=14;
 for(let [x,y,a] of [[200,157,1],[327,194,-.68]]){
  ctx.save();ctx.translate(x,y);ctx.scale(a,abs(a));
  ctx.beginPath();ctx.moveTo(56,240);ctx.quadraticCurveTo(-3,55,0,0);ctx.stroke();
  for(let j=0;j<8;j++){
   ctx.rotate(.73);ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(18,-81,103,-72);ctx.quadraticCurveTo(50,-59,0,0);ctx.fill()
  }ctx.restore()
 }
 ctx.save();ctx.translate(256,322);ctx.rotate(-.117);ctx.fillStyle='#fffbe5';ctx.textAlign='center';ctx.font='italic 900 108px Arial';
 ctx.strokeText('SOL',0,0);ctx.fillText('SOL',0,0);ctx.restore();
 ctx.font='italic 900 48px Arial';ctx.textAlign='center';ctx.fillStyle='white';ctx.fillText('86',256,400)
}));
function human(hero=false){
 const root=group(scene),hips=group(root,0,.974,0),chest=group(hips,0,.026,0),head=group(hips,0,.626,0);
 const skin=hero?0xb7603c:pick([0x874336,0xe49b6a,0x8f513a,0xf3b589,0xb97655]),hair=hero?0x21182a:pick([0x3d2735,0x3a2a22,0xd7873e,0xc74e4b]);
 let shirt=hero?0xffa514:pick([0x009caa,0xf43461,0x5372de,0xffca3a,0xff9944,white,0xb446bf]),pants=hero?0x292639:pick([0xab6849,0x513858,0x24588f,0x29314b,0xf1d798]),sole=0xfff4dc;
 const arms=[],legs=[];
 loft(chest,[[-.105,.225,.143,0,.069],[.073,.224,.156,0,.054],[.394,.284,.164,0,.052],[.49,.258,.139,-.012,.046],[.55,.13,.12,0,.035]],shirt);
 cyl(chest,skin,0,.585,0,.095,.18);
 if(hero){
  loft(chest,[[-.114,.218,.147,0,.052],[-.052,.23,.15,0,.06]],carbon);
  box(chest,0xf6b742,0,-.074,.153,.354,.012,.01);
  box(chest,white,0,.189,-.163,.115,.582,.014);
  for(let i of [-1,1]){
   box(chest,ink,i*.08,.211,-.175,.014,.54,.02);
   box(chest,carbon,i*.187,.108,-.157,.083,.035,.034).rotation.z=i*.55
  }
  cyl(chest,carbon,0,.548,0,.152,.104,12,.124);
  cyl(chest,0xf5bd48,0,.572,0,.144,.014,12);
  panel(chest,emblem,0,.238,.17,.465,.465);
 }
 ball(head,skin,0,.097,-.028,.15,.196,.149,true);
 box(head,skin,0,.048,-.051,.236,.184,.212);
 box(head,skin,0,.073,-.165,.053,.061,.07);
 ball(head,hair,0,.203,.008,.177,.15,.164,true);
 ball(head,hair,0,.128,.059,.152,.13,.119,true);
 if(hero){
  for(let j=0;j<27;j++){let a=j*2.4,r=.155*sqrt((j+.22)/27);ball(head,j%4?0x241a27:0x37222b,sin(a)*r,.33-.09*r/.155+rand(-.019,.019),cos(a)*r-.017,.064,.074,.068)}
  box(head,charcoal,0,.111,-.167,.274,.043,.036);
  for(let i of [-1,1]){
   box(head,0x171427,i*.071,.097,-.181,.111,.067,.043);
   box(head,0x764367,i*.071,.115,-.206,.09,.015,.005);
   box(head,carbon,i*.137,.115,-.065,.016,.02,.187);
   ball(head,0xffdf73,i*.153,.049,.01,.021)
  }
 }else{
  if(rand()<.5)ball(head,hair,0,.049,.127,.173,.232,.124);
  for(let i of [-1,1])box(head,carbon,i*.064,.093,-.169,.024,.02,.018)
 }
 for(let i of [-1,1]){
  ball(head,skin,i*.14,.071,.007,.033,.053,.033);
  let up=group(hips,i*.273,.447,0),low=group(),leg=group(hips,i*.118,-.056,0),shin=group();
  ball(up,shirt,0,-.029,0,.113,.126,.134,true);
  cyl(up,shirt,0,-.156,0,.101,.29,10,.112);
  cyl(low,hero?shirt:skin,0,-.128,0,.07,.299,10,.095);
  if(hero){
   for(let j=0;j<2;j++)cyl(up,j===1?white:carbon,0,-.12-.051*j,0,.112,.039,10);
   cyl(up,0xe68815,0,-.29,0,.11,.067,10);
   cyl(low,carbon,0,-.268,0,.071,.076,10);
   cyl(low,white,0,-.254,0,.073,.013,10);
   if(i===-1)cyl(low,0xffcd59,0,-.31,0,.082,.028,10)
  }
  ball(low,skin,0,-.367,-.008,.071,.112,.084,true);ball(low,skin,0,-.352,-.077,.041,.061,.04);
  cyl(leg,pants,0,-.191,0,.101,.416,10,.13);
  ball(leg,pants,0,-.399,0,.109,.123,.111);
  cyl(shin,pants,0,-.176,0,.078,.356,10,.107);
  if(hero){
   box(leg,0x363149,.086*i,-.218,.01,.08,.149,.155);
   box(leg,0x48425a,.098*i,-.161,.007,.074,.034,.16);
   cyl(shin,0x171928,0,-.315,0,.085,.062,10);
   box(shin,0xbc3036,0,-.406,.011,.171,.109,.159)
  }
  box(shin,sole,0,-.439,-.049,.183,.09,.286);
  box(shin,hero?0xf44138:charcoal,0,-.441,.093,.169,.073,.025);
  box(shin,0xfff6dc,0,-.496,-.055,.19,.042,.313);
  if(hero)box(shin,0xff6545,.09*i,-.439,-.053,.014,.034,.16);
  batch(up);batch(low);batch(leg);batch(shin);
  up.add(low);low.position.y=-.326;leg.add(shin);shin.position.y=-.399;
  arms.push({up,low,i});legs.push({leg,shin,i})
 }
 batch(chest);batch(head);blob(root,0,.163,0,1.26,.87);
 return {root,hips,chest,head,arms,legs,step:0,hero}
}
function animateHuman(person,dt,speed,jump=false){
 let {hips,chest,head,arms,legs}=person;
 let running=clamp((speed-3)/4),moving=clamp(speed/1.6);
 person.step+=dt*mix(6.7,12.6,running)*moving;
 let t=person.step;
 hips.position.y=.974+abs(sin(t))*.064*moving+.007*sin(time*3);
 chest.rotation.x=-.21*running-.055*moving;hips.rotation.y=.116*sin(t)*moving;
 head.rotation.y=-.12*sin(t)*moving+.145*sin(time*1.7)*(1-moving);
 for(let {leg,shin,i} of legs){
  let k=t+(i>0?0:PI);
  leg.rotation.x=jump?i*.56:sin(k)*(.53+running*.49)*moving+.063;
  leg.rotation.z=i*.063;
  shin.rotation.x=jump?-.74:-.12-moving*max(0,cos(k))*(.54+.87*running)
 }
 for(let {up,low,i} of arms){
  up.rotation.z=i*(.118+.029*sin(time*3)+(jump?.98:0));
  up.rotation.x=-i*sin(t)*moving*(.48+.374*running)-.109-.27*running;
  low.rotation.x=.234+running*.88+.13*moving
 }
}
function people(){
 for(let j=0;j<62;j++){
  let p=human(),x=j<10?0:floor(rand(0,5))*B,z=j<6?-72:floor(rand(-4,2))*B;
  p.x=x+pick([-1,1])*rand(9.98,11.78);p.z=z+rand(9,60);p.start=z;
  p.dir=pick([-1,1]);p.speed=rand(.78,1.59);p.panic=0;
  if(p.x<0&&p.start===0)p.x=-15.7;
  peds.push(p)
 }
}
function walkPeople(x,z,dt){
 for(let p of peds){
  let d=hypot(p.x-x,p.z-z);
  if(p.leaving!==undefined){
   p.leaving-=dt;
   if(p.leaving<=0){p.root.removeFromParent();peds.splice(peds.indexOf(p),1);continue}
  }
  if(!p.panic&&d<8&&ride&&abs(ride.v)>4){
   p.panic=2;p.dir=p.z<z?-1:1
  }
  p.panic=max(0,p.panic-dt);
  let v=p.panic?5.6:p.speed;
  if(p.panic&&ride&&d<6){
   let sign=(p.x-ride.x)*cos(ride.a)+(p.z-ride.z)*sin(ride.a)>0?1:-1;
   let nx=p.x+cos(ride.a)*sign*dt*4.4;
   if(!inside(nx,p.z,.46))p.x=nx
  }
  p.z+=dt*v*p.dir;
  if(p.z>p.start+64.5)p.dir=-1;if(p.z<p.start+7.5)p.dir=1;
  p.root.visible=d<68;
  if(p.root.visible){
   p.root.position.set(p.x,.106,p.z);p.root.rotation.y=p.dir>0?PI:0;
   animateHuman(p,dt,v)
  }
 }
}
