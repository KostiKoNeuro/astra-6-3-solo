'use strict';
const hero=human(true),player={x:-9.55,z:30,a:.62,y:.127,vy:0,v:0},keys={};
const pickup={x:144,z:-144},jumpGoal={x:355,z:0},finish={x:479,z:0};
let ride=null,actor=player,phase=0,goal=null,money=250,stars=0,alarm=0,escape=0,busted=0,crimeDelay=0,failed=0;
let paused=false,boost=1,boosting=false,boostLock=0,route=[],routeTimer=0,nearestCar=null,hitCooldown=0,shaking=0;
let heading=.285,tilt=0,orbit=0,dragging=false,mouseX=0,mouseY=0,behind=0,camMode=0,rideBlend=0,phaseTime=0;
let jumpTime=0,launched=false,broken=false,slowmo=0,canRecover=true,finishTime=0,score=0,runTime=0,combo=0,entering=null;
let voiceTime=0,toastTime=0,bannerTime=0,cashTime=0,radioTime=0,helpTime=0;
function populate(){
 newCar(-6.22,27.75,-.174,0,0xf61c3c);
 for(let i=0;i<6;i++)for(let j=-4;j<2;j++){
  let x=i*B,z=j*B;
  if(i===0&&j===0)continue;
  newCar(x+pick([-6.77,6.77]),z+rand(18,49),pick([0,PI]),pick([0,1,2,3,5,6]),pick(colorsCar))
 }
 for(let i=0;i<5;i++)for(let j=-4;j<=2;j++)if(rand()<.7){
  if(j===0&&i===4)continue;
  newCar(i*B+rand(18,56),j*B+pick([-6.76,6.76]),pick([-1,1])*PI/2,pick([0,1,2,3,5,6]),pick(colorsCar))
 }
 // Each boulevard has a passing lane in each direction.
 for(let i=0;i<=5;i++)for(let j=0;j<7;j++){
  let dir=j%2===1?1:-1,x=i*B-2.12*dir;
  let c=newCar(x,MIN+27+61*j,dir>0?PI:0,pick([0,1,1,2,3,5,6]),pick(colorsCar),'traffic');
  c.lane={horizontal:false,dir,speed:rand(7.3,13.6),pos:x}
 }
 for(let i=-4;i<=2;i++)for(let j=0;j<4;j++){
  let dir=j%2?1:-1,z=i*B+dir*2.12;
  let c=newCar(j*86+rand(10,54),z,dir*PI*.5,pick([0,1,2,3,5,6]),pick(colorsCar),'traffic');
  c.lane={horizontal:true,dir,speed:rand(7.2,14.4),pos:z}
 }
 people()
}
populate();
const marker=group(scene),record=tape(marker,0,3.5,0,2.28);
const ringMat=new T.MeshBasicMaterial({color:0xffda4d,transparent:true,opacity:.87,side:T.DoubleSide,depthWrite:false});
const columnMat=decal(canvasMap(8,256,(ctx,w,h)=>{
 let grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#ffd45200');grad.addColorStop(1,'#ffb82180');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
 }),{blending:T.AdditiveBlending});
mesh(marker,new T.RingGeometry(6.22,6.5,64),ringMat,0,.177,0,false).rotation.x=-PI/2;
mesh(marker,new T.CylinderGeometry(6.47,6.47,4,56,1,true),columnMat,0,2.1,0,false);
const ribbon=[];
for(let j=0;j<12;j++){
 let p=group(scene);
 for(let i of [-1,1])box(p,0xffdb31,i*.65,0,0,1.64,.046,.41,-i*.55,true);
 ribbon.push(batch(p))
}
const debris=[],streaks=[];
function spark(x,y,z,col,vx,vy,vz,life,w=.093,gravity=11){
 if(debris.length>340)return;
 let m=box(scene,col,x,y,z,w,w*.64,w*2,0,true);m.castShadow=false;
 debris.push({m,vx,vy,vz,life,gravity})
}
function burst(x,y,z,count=19,firework=false){
 let col=pick([0xff2072,0xffcc35,0x00ffed,0x7faaff]);
 for(let j=0;j<count;j++){
  let a=rand(0,TAU),r=rand(1,firework?14:9),dy=firework?rand(-10,12):rand(1,7);
  spark(x,y,z,firework?col:pick([0xffda65,0xff8b3a,0xffffff]),cos(a)*r,dy,sin(a)*r,firework?1.6:rand(.22,.61),firework?.19:.072,firework?6:14)
 }
}
const rubber=new T.MeshBasicMaterial({color:0x211828,transparent:true,opacity:.65,depthWrite:false});
let trail=0;
function effects(dt){
 for(let k=debris.length-1;k>=0;k--){
  let p=debris[k];p.life-=dt;
  let m=p.m;m.position.x+=dt*p.vx;m.position.y+=dt*p.vy;m.position.z+=dt*p.vz;p.vy-=dt*p.gravity;
  m.rotation.x+=dt*9;m.rotation.z+=dt*5;
  if(p.life<0||m.position.y<-.5){m.removeFromParent();debris.splice(k,1)}
 }
 if(ride&&ride.y<.15){
  const c=ride;
  if(abs(c.slip)>3.1||boosting){
   trail+=dt;
   if(trail>.024){
    trail=0;
    for(let i of [-1,1]){
     let x=c.x-sin(c.a)*1.62+i*cos(c.a)*.84,z=c.z+cos(c.a)*1.62+i*sin(c.a)*.84;
     if(abs(c.slip)>3.1){
      let q=ground(scene,rubber,x,.038,z,.23,1.27,-c.a);streaks.push(q);
      if(streaks.length>160)streaks.shift().removeFromParent()
     }
     if(boosting)spark(x-sin(c.a)*.8,.37,z+cos(c.a)*.8,pick([0x38fffa,0x78cdff,white]),-sin(c.a)*4,rand(-.5,.5),cos(c.a)*4,.139,.13,0)
    }
   }
  }
 }
 if(finishTime>0&&Math.random()<dt*6.9){
  burst(rand(483,512),rand(8,25),pick([-1,1])*rand(3,21),42,true);
  noise(370,.79,.21)
 }
}
function toast(s,t=2){$('toast').textContent=s;toastTime=t}
function call(who,s,t=4.8){$('from').textContent=who;$('words').textContent=s;voiceTime=t}
function banner(head,big,sub,t=4){let el=$('banner');el.firstElementChild.textContent=head;el.children[1].textContent=big;el.lastElementChild.textContent=sub;bannerTime=t}
function earn(n){
 money+=n;cashTime=1.6;$('cash').textContent='+$'+n.toLocaleString('en-US')
}
function crime(severity=1,force=false){
 if(failed||phase===3&&finishTime>7)return;
 if(crimeDelay>0&&!force)return;
 if(stars===0)tone(340,680,.45,.16);
 stars=clamp(stars+severity,1,5);escape=0;alarm=max(alarm,7);crimeDelay=3;
 if(stars>=3){$('stars').classList.add('hot')}
}
function stopPursuit(){
 stars=escape=alarm=busted=0;
 for(let c of cops){c.flash=false;c.state='parked';c.v=0}
 cops.length=0
}
function nearCar(){
 let best=4.55,which=null;
 for(let c of cars){
  let dx=player.x-c.x,dz=player.z-c.z;
  if(abs(dx)>7||abs(dz)>7||abs(c.y-player.y)>1.95)continue;
  let side=abs(dx*cos(c.a)+dz*sin(c.a)),fwd=abs(dx*sin(c.a)-dz*cos(c.a));
  let d=hypot(side,max(0,fwd-c.def.l*.62));
  if(d<best){which=c;best=d}
 }
 return which
}
function getIn(c){
 const police=c.type===4,stolen=!c.owned,moving=c.state==='traffic';
 if(c.state==='cop'){cops.splice(cops.indexOf(c),1);unitTimer=1.5}
 if(stolen){
  crime(police?2:1,true);
  if(police)toast('CRUISER STOLEN');
  if(moving||police){
   let p=human();
   p.x=c.x-cos(c.a)*1.73;p.z=c.z-sin(c.a)*1.73;p.start=p.z-37;p.dir=pick([-1,1]);p.speed=1.5;p.panic=3;p.leaving=6;
   peds.push(p)
  }
 }
 c.owned=true;c.state='player';c.stun=0;c.slip=0;c.flash=police;c.v=clamp(c.v,-3,9);
 noise(540,.18,.76);tone(60,168,.49,.21,'sawtooth',.16);
 ride=actor=c;hero.root.visible=false;player.v=0;
 orbit=0;tilt=0;boost=max(.35,boost);behind=0;helpTime=0;
 entering={x:player.x,z:player.z,life:.35};
 if(phase===0){
  if(c===cars[0])c.pullOut=true;
  phase=1;phaseTime=0;runTime=0;
  call('IVY / SOL FM','Rio, drive through the gold ring at Echo Records. I need that tape.',6)
 }else if(stolen)call('DISPATCH','Stolen '+c.def.name+' spotted. All units, move in.',3.6);
 routeTimer=0;radioLabel()
}
function getOut(){
 let c=ride;
 if(c.y>.55||launched){toast('LAND FIRST',1.2);return}
 for(let i of [-1,1]){
  let x=c.x+cos(c.a)*1.84*i,z=c.z+sin(c.a)*1.84*i;
  if(!inside(x,z,.4)&&land(x,z)){player.x=x;player.z=z;break}
  if(i===1){player.x=c.x;player.z=c.z;player.y=1.64;player.vy=3}
 }
 player.a=c.a;player.v=0;voiceTime=0;
 c.state='parked';c.v=0;c.roll=0;c.braking=false;c.slip=0;c.steer=0;c.flash=false;
 actor=player;entering=null;ride=null;hero.root.visible=true;orbit=0;behind=0;boosting=false;
 noise(210,.18,.8);tone(188,60,.18,.23,'triangle');routeTimer=0
}
function interact(){
 if(failed||paused)return;
 if(ride)getOut();
 else{let c=nearCar();if(c)getIn(c);else toast('GET CLOSER TO A CAR',1.34)}
}
function inside(x,z,r=0){
 for(let b of solid)if(abs(x-b.x)<b.w+r&&abs(z-b.z)<b.d+r)return true;
 return false
}
function land(x,z){
 return x>=-67&&x<=383&&z>=-314&&z<=167||x>=412&&x<=522&&abs(z)<62||x>=381&&x<=414&&abs(z-48)<6.7
}
function gridX(x){return clamp(round(x/B)*B,0,EAST)}
function gridZ(z){return clamp(round(z/B)*B,MIN,MAX)}
function recover(manual=false){
 let a=actor;
 if(launched&&manual)return;
 if(manual&&!canRecover)return;
 if(a.x>405){a.x=449;a.z=0;a.a=PI/2}
 else{
  let x=gridX(a.x),z=gridZ(a.z);
  if(phase===2&&a.x>303&&abs(a.z)<47){a.x=304;a.z=0;a.a=PI/2}
  else if(abs(x-a.x)<abs(z-a.z)){a.x=x;a.z=clamp(a.z,MIN,MAX);a.a=goal&&goal.z>a.z?PI:0}
  else{a.z=z;a.x=clamp(a.x,0,348);a.a=goal&&goal.x<a.x?-PI/2:PI/2}
 }
 a.y=a.v=a.vy=a.slip=a.pitch=0;heading=a.a;orbit=0;launched=false;slowmo=0;
 canRecover=false;helpTime=3;routeTimer=0;toast(manual?'BACK ON THE ROAD':'COAST GUARD RESCUE')
}
function collideBlocks(a,r,offset=0){
 let px=a.x+sin(a.a)*offset,pz=a.z-cos(a.a)*offset;
 for(let b of solid){
  let dx=px-b.x,dz=pz-b.z,sx=b.w+r-abs(dx),sz=b.d+r-abs(dz);
  if(sx<=0||sz<=0||a.y>b.height)continue;
  let nx=sx<sz?(dx>0?1:-1):0,nz=nx?0:(dz>0?1:-1);
  a.x+=nx*sx;a.z+=nz*sz;
  if(a===player)continue;
  let dot=nx*sin(a.a)-nz*cos(a.a),impact=-dot*a.v;
  if(impact>0){
   a.v*=max(-.21,1-1.22*dot*dot);
   if(a===ride&&impact>3)crash(px,pz,impact);
   if(abs(dot)<.98)a.a+=clamp((nx*cos(a.a)+nz*sin(a.a))*impact*.019,-.21,.21)
  }
  a.slip*=.54;return true
 }
 return false
}
function crash(x,z,power){
 if(hitCooldown>0)return;
 hitCooldown=.38;shaking=min(.42,power*.017);
 noise(290,.41,.93);tone(110,28,.38,.32,'triangle');burst(x,.64,z)
}
function touchCar(a,b){
 let d2=(a.x-b.x)**2+(a.z-b.z)**2;
 if(d2>27||abs(a.y-b.y)>1.45)return;
 let nearest=1e6,X=0,Z=0;
 for(let i of [-1,0,1])for(let j of [-1,0,1]){
  let x=a.x+sin(a.a)*1.28*i-b.x-sin(b.a)*1.28*j,z=a.z-cos(a.a)*1.28*i-b.z+cos(b.a)*1.28*j;
  if(x*x+z*z<nearest){nearest=x*x+z*z;X=x;Z=z}
 }
 let r=a.def.w+b.def.w;
 if(nearest>=r*r)return;
 let d=sqrt(nearest)||.001,nx=X/d,nz=Z/d,overlap=r-d;
 let dot=nx*sin(a.a)-nz*cos(a.a),out=nx*sin(b.a)-nz*cos(b.a),rel=out*b.v-dot*a.v;
 a.x+=nx*overlap*.38;a.z+=nz*overlap*.38;
 b.x-=nx*overlap*.65;b.z-=nz*overlap*.65;
 if(rel>1){
  a.v+=dot*rel*.41;b.v-=out*rel*.59;
  a.slip+=rel*(nx*cos(a.a)+nz*sin(a.a))*.37;
  b.stun=.34;
  if(rel>3)crash((a.x+b.x)*.5,(a.z+b.z)*.5,rel);
  if(rel>5&&b.state!=='cop')crime();
 }
}
function walkHero(dt){
 let side=+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),f=+held('KeyW','ArrowUp')-held('KeyS','ArrowDown'),p=player;
 let speed=(side||f)?(held('ShiftLeft','ShiftRight')?8.72:4.47):0;
 p.v=mix(p.v,speed,damp(14,dt));
 let dir=heading+atan2(side,f);
 if(speed)p.a=approach(p.a,dir,damp(16,dt));
 p.x+=sin(speed?dir:p.a)*p.v*dt;p.z-=cos(speed?dir:p.a)*p.v*dt;
 if(!land(p.x,p.z))recover();
 let h=(abs(p.x-gridX(p.x))>8&&abs(p.z-gridZ(p.z))>8||p.x<-8&&p.x>-18)?.128:.012;
 if(p.x>354&&p.x<384&&abs(p.z)<8)h=clamp((p.x-357)/26)*5;
 p.vy-=dt*19;p.y+=dt*p.vy;
 if(p.y<=h){p.y=h;p.vy=0;if(keys.Space){p.vy=6.55;tone(187,128,.17,.067)}}
 collideBlocks(p,.39);streetCollision(p);
 for(let c of cars){
  if(c.y>1||p.y>c.def.h||hypot(c.x-p.x,c.z-p.z)>3.3)continue;
  let dx=p.x-c.x,dz=p.z-c.z,ca=cos(c.a),sa=sin(c.a),u=dx*ca+dz*sa,v=dx*sa-dz*ca;
  let sx=c.def.w+.36-abs(u),sz=c.def.l+.3-abs(v);
  if(sx>0&&sz>0){
   let x=sx<sz?Math.sign(u)*sx:0,z=sx>=sz?Math.sign(v)*sz:0;
   p.x+=x*ca+z*sa;p.z+=x*sa-z*ca;
   if(c.state==='traffic')c.stun=1.3
  }
 }
 hero.root.position.set(p.x,p.y,p.z);hero.root.rotation.y=-p.a;animateHuman(hero,dt,p.v,p.y>h+.07);
 nearestCar=nearCar()
}

function drive(dt){
 const c=ride,gas=held('KeyW','ArrowUp'),brake=held('KeyS','ArrowDown'),hand=keys.Space,steer=+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft');
 const oldX=c.x,speed=abs(c.v),reverse=c.v<-.6?-1:1;
 let onRamp=c.x>=rampStart&&c.x<=rampEnd&&abs(c.z)<8.7;
 c.braking=brake||hand;
 boostLock=max(0,boostLock-dt);
 let wasBoosting=boosting;boosting=held('ShiftLeft','ShiftRight')&&boost>.001&&!boostLock&&c.v>=0&&!launched;
 if(boosting&&!wasBoosting){noise(950,.63,.29);tone(170,502,.52,.079,'triangle')}
 if(boosting){boost=max(0,boost-dt*.33);if(boost<=.01)boostLock=1.6}
 else boost=clamp(boost+dt*(hand&&speed>7?.42:.111));
 let turn=steer;
 if(c.pullOut){
  if(turn||brake||c.x> -4.37||phaseTime>7)c.pullOut=false;
  else if(gas&&speed>0)c.a=approach(c.a,.215,damp(5,dt))
 }
 if(!launched){
  if(phase===3&&phaseTime<2.5){c.v*=1-damp(5,dt);return}
  if(boosting||gas)c.v+=dt*(c.v<-1?25:13.86*c.def.power+Number(boosting)*22);
  if(brake)c.v-=dt*(c.v>.1?27:10.6);
  let drag=gas||brake||boosting?1.35+speed*.043:4.49+speed*.087;
  if(hand)drag+=11;
  c.v-=Math.sign(c.v)*min(abs(c.v),dt*drag);
  let top=c.def.max+(boosting?13:0);
  c.v=clamp(c.v,-12,max(top,c.v-dt*15));
  if(c.v>top)c.v=max(top,min(c.v,speed-dt*10));
  c.steer=mix(c.steer,turn,damp(12.4,dt));
  if(turn&&speed>22)c.v-=dt*(hand?14:9)*Math.sign(c.v);
  let yaw=c.steer*reverse*min(1,speed*.19)*(2.29-clamp((speed-8)/31)*.84)*(hand?1.56:1);
  c.a+=dt*yaw;
  if(!turn&&!c.pullOut&&abs(c.steer)<.28&&speed>4){
   let snap=round(c.a/(PI*.5))*PI*.5;
   if(abs(c.a-snap)<.268)c.a=approach(c.a,snap,damp(4.1,dt))
  }
  c.slip=mix(c.slip,-yaw*speed*(hand?.315:.083),damp(hand?4.4:7.7,dt));
  if(hand&&speed>9&&abs(c.slip)>3)combo+=speed*dt*2.7;
  else if(combo>0){
   if(combo>22){earn(round(combo));toast('DRIFT  +$'+round(combo),1.15)}combo=0
  }
  c.roll=mix(c.roll,.078*yaw*clamp(speed*.06),damp(6,dt));
  if(onRamp&&sin(c.a)>.45&&c.v>1.7){
   c.a=approach(c.a,PI/2,damp(9,dt));c.z*=1-damp(3,dt);c.slip*=.8;
   c.v=min(45,c.v+dt*32);c.pitch=.191
  }else c.pitch=mix(c.pitch,0,damp(8,dt))
 }
 let ca=cos(c.a),sa=sin(c.a);
 c.x+=dt*(sa*c.v+ca*c.slip);c.z+=dt*(-ca*c.v+sa*c.slip);
 if(launched){
  c.vy-=18.4*dt;c.y+=dt*c.vy;c.pitch=clamp(c.vy*.028,-.22,.33);jumpTime+=dt;
  if(!broken&&c.x>391){
   board.visible=false;broken=true;noise(2800,1.08,.88);tone(82,36,1,.31);
   for(let j=0;j<113;j++)spark(rand(394,396),rand(4.7,13),rand(-10.5,10.5),pick([white,0xff2145,0xf56082,charcoal]),rand(2,23),rand(-5,12),rand(-19,19),rand(.46,1.67),rand(.09,.56));
   toast('OFF THE AIR   +$500',2.5);earn(500)
  }
  if(c.y<=0){
   launched=false;c.y=0;c.vy=0;c.pitch=0;slowmo=0;
   shaking=.24;noise(125,.53,1.4);burst(c.x,.34,c.z);
   if(phase===2)call('IVY / SOL FM','We have a signal! Get to the gold circle.',3)
  }
 }else if(oldX<=rampEnd&&c.x>rampEnd&&abs(c.z)<8.7&&onRamp){
  launched=true;c.y=5;c.vy=6.3;c.v=clamp(c.v,33,43);c.slip=0;c.a=PI*.5;
  jumpTime=0;slowmo=1.7;noise(480,1.28,.49);tone(70,640,1.42,.13,'triangle');
  voiceTime=0
 }else{
  c.y=c.x>357&&c.x<=383&&abs(c.z)<8.7?(c.x-357)*5/26:0;
  for(let s of [0,1.28,-1.28])collideBlocks(c,1,s);
  for(let car of cars)if(car!==c)touchCar(c,car);
  streetCollision(c);
  if(!land(c.x,c.z))recover()
 }
}
function traffic(c,dt){
 let lane=c.lane,u=lane.horizontal?'x':'z',v=lane.horizontal?'z':'x',low=lane.horizontal?-9:MIN-14,high=lane.horizontal?348:MAX+14;
 let gap=999;
 if(c.stun<=0){
  let phaseLight=time%12,red=lane.horizontal?phaseLight<6:phaseLight>=6;
  let next=(lane.dir>0?Math.ceil(c[u]/B):floor(c[u]/B))*B,dist=abs(c[u]-next);
  if(red&&dist>7.3&&dist<18)gap=dist-7.34;
  for(let b of cars){
   if(c===b||abs(b[v]-c[v])>1.91||b.y>1)continue;
   let ahead=(b[u]-c[u])*lane.dir;
   if(ahead>0&&ahead<15)gap=min(gap,ahead-5.1)
  }
 }
 let goal=c.stun>0?0:clamp(gap*1.98,0,lane.speed);
 c.braking=goal<c.v-1;c.v+=clamp(goal-c.v,-dt*19,dt*5);
 c[u]+=lane.dir*c.v*dt;
 c[v]=mix(c[v],lane.pos,damp(1.26,dt));
 if(c[u]>high||c[u]<low){
  lane.dir*=-1;c.a+=PI;c[u]=clamp(c[u],low,high);lane.pos=round(lane.pos/B)*B+(lane.horizontal?1:-1)*lane.dir*2.12;c[v]=lane.pos
 }
}
function clearLine(x,z,ex,ez,s=1.35){
 let dx=ex-x,dz=ez-z;
 for(let b of solid){
  let w=b.w+s,d=b.d+s;
  if(min(x,ex)>b.x+w||max(x,ex)<b.x-w||min(z,ez)>b.z+d||max(z,ez)<b.z-d)continue;
  let t1=(b.x-w-x)/(dx||.00001),t2=(b.x+w-x)/(dx||.00001),t3=(b.z-d-z)/(dz||.00001),t4=(b.z+d-z)/(dz||.00001);
  if(max(0,min(t1,t2),min(t3,t4))<min(1,max(t1,t2),max(t3,t4)))return false
 }
 return true
}
// Snap each end to the street grid and compare both ways around the block.
function navigate(a,g){
 let x=gridX(a.x),z=gridZ(a.z),ex=gridX(g.x),ez=gridZ(g.z);
 const fromX=abs(a.x-x),fromZ=abs(a.z-z);
 let choices=[];
 if(fromX<=fromZ+4.5||fromX<=8)choices.push([{x,z:a.z},{x,z:ez},{x:ex,z:ez},g]);
 if(fromZ<=fromX+4.5||fromZ<=8)choices.push([{x:a.x,z},{x:ex,z},{x:ex,z:ez},g]);
 if(abs(g.z-ez)>8)choices.push([{x:a.x,z},{x:ex,z},{x:ex,z:g.z},g]);
 if(abs(g.x-ex)>8)choices.push([{x,z:a.z},{x,z:ez},{x:g.x,z:ez},g]);
 function length(line){
  let d=0,p=a;
  if(a===ride){
   let next=line.find(pt=>hypot(pt.x-a.x,pt.z-a.z)>12);
   if(next)d=28*(1-cos(a.a-atan2(next.x-a.x,a.z-next.z)))
  }
  for(let q of line){d+=hypot(q.x-p.x,q.z-p.z);p=q}
  return d
 }
 let line=choices.sort((a,b)=>length(a)-length(b))[0],path=[a];
 for(let p of line)if(hypot(path.at(-1).x-p.x,path.at(-1).z-p.z)>1.1)path.push(p);
 if(path.length===1)path.push(g);return path
}
function dispatch(index){
 let x=gridX(actor.x),z=gridZ(actor.z),h=actor.a;
 let nearNS=abs(x-actor.x)<=abs(z-actor.z);
 let back=index===0?-1:1,dist=index===0?27:53+index*8;
 if(nearNS){
  z=clamp(actor.z-(cos(h)>=0?1:-1)*dist*back,MIN,MAX);x+=index%2?2:-2
 }else{
  x=clamp(actor.x+(sin(h)>=0?1:-1)*dist*back,0,348);z+=index%2?2:-2
 }
 if(hypot(actor.x-x,actor.z-z)<21){
  if(nearNS)x+=x>180?-B:B;else z+=z<-72?B:-B
 }
 if(actor.x>411){z=clamp(actor.z+36,-56,56);x=451}
 let c=cars.find(b=>b.type===4&&b.state==='parked'&&!b.owned&&hypot(b.x-actor.x,b.z-actor.z)>65);
 if(!c)c=newCar(x,z,0,4,charcoal,'cop');
 Object.assign(c,{x,z,a:atan2(actor.x-x,z-actor.z),v:12,state:'cop',flash:true,brain:0,stuck:0,index,stun:0,y:0,owned:false});
 cops.push(c)
}
function chase(c,dt){
 let a=actor,d=hypot(c.x-a.x,c.z-a.z);
 c.brain-=dt;
 if(c.brain<=0){
  let predict=ride?min(.63,d/52):.13;
  let dest={x:a.x+sin(a.a)*a.v*predict,z:a.z-cos(a.a)*a.v*predict};
  if(inside(dest.x,dest.z,1.75))dest=a;
  if(clearLine(c.x,c.z,dest.x,dest.z)||d<10)c.nav=dest;
  else{
   let path=navigate(c,a);
   c.nav=path[1];
   for(let i=2;i<path.length;i++)if(clearLine(c.x,c.z,path[i].x,path[i].z,2.53))c.nav=path[i];
  }
  c.brain=.17
 }
 let dir=atan2(c.nav.x-c.x,c.z-c.nav.z),delta=diff(c.a,dir),top=23+stars*3.25+c.index*1.8;
 let pace=min(top,9+d*.7)*(1-.78*clamp(abs(delta)/1.5));
 if(d<5.7&&!ride)pace=max(0,d-2);
 if(c.stuck>1.26){
  c.v=-6;c.a-=dt*1.78*Math.sign(delta||1);
  if(c.stuck>2.14)c.stuck=0;else c.stuck+=dt
 }else{
  c.a+=clamp(delta,-dt*2.85,dt*2.85);
  c.v+=clamp((c.stun>0?0:pace)-c.v,-dt*25,dt*13)
 }
 c.x+=sin(c.a)*c.v*dt;c.z-=cos(c.a)*c.v*dt;
 let wall=collideBlocks(c,1.19);
 if(c.stuck<=1.26)c.stuck=wall?c.stuck+dt:max(0,c.stuck-dt*.45);
 for(let b of cars){
  if(b===c||b===ride||b.state==='traffic'&&abs(b.v)>8||abs(b.x-c.x)>4||abs(b.z-c.z)>4)continue;
  let dx=c.x-b.x,dz=c.z-b.z,r=hypot(dx,dz);
  if(r<2.84&&r>.005){c.x+=dx/r*(2.84-r)*.46;c.z+=dz/r*(2.84-r)*.46;c.v*=.985}
 }
 if(!land(c.x,c.z)){c.x=clamp(c.x,-56,379);c.z=clamp(c.z,-300,155);c.v=-3}
}
let unitTimer=0,nearestCop=Infinity;
function updateLaw(dt){
 crimeDelay=max(0,crimeDelay-dt);alarm=max(0,alarm-dt);unitTimer-=dt;nearestCop=Infinity;
 if(stars===0)return;
 let seen=false;
 for(let c of cops){
  chase(c,dt);
  let d=hypot(c.x-actor.x,c.z-actor.z);
  nearestCop=min(nearestCop,d);
  if(d<50&&clearLine(c.x,c.z,actor.x,actor.z,0))seen=true
 }
 if(!launched&&(actor.x<384||actor.x>412)&&cops.length<min(stars+1,5)&&unitTimer<=0&&(alarm>0||seen)){
  dispatch(cops.length);unitTimer=stars<=1?5.4:2.1
 }
 if(!seen&&alarm<=0){escape+=dt;if(escape>6.6){stopPursuit();toast('LOST THE COPS');earn(150);chime()}}
 else escape=0;
 if(nearestCop<(ride?6.8:4.2)&&(!ride||abs(ride.v)<3.25)&&!launched){
  busted+=dt*(ride?.195:.28);
  if(busted>=1){
   failed=3.2;banner('SOL BAY POLICE','BUSTED','Retrying from checkpoint',3.1);tone(244,47,2,.39,'triangle');voiceTime=0
  }
 }else busted=max(0,busted-1.09*dt);
}
function retry(){
 stopPursuit();unitTimer=0;boost=1;failed=0;
 if(phase===0||phase===3){if(ride)getOut();player.x=-9.55;player.z=30;heading=.285;return}
 if(!ride){
  let c=cars.find(c=>c.owned&&c.state==='parked')||newCar(0,0,0,0,0xe8203b);getIn(c)
 }
 let p=phase===1;
 Object.assign(ride,{x:p?.75:144,z:p?26:-136,v:0,a:p?0:PI,y:0,slip:0,vy:0,pitch:0});
 heading=ride.a;orbit=0;routeTimer=0;crime(p?1:3,true);phaseTime=0
}

let previewTip=0,lastTarget=null,dayAfter=false;
function gpsRoute(a,goal){
 if(!goal)return [];
 if(a.x>402&&goal!==finish)return [a,{x:430,z:48},{x:360,z:48},...navigate({x:360,z:48},goal).slice(1)];
 if(goal===finish)return abs(a.z)>21?[a,{x:432,z:a.z},{x:432,z:0},goal]:[a,goal];
 if(goal===jumpGoal){
  if(a.x>287&&abs(a.z)<14)return [a,goal];
  return [...navigate(a,{x:288,z:0}),goal]
 }
 if(hypot(a.x-goal.x,a.z-goal.z)<40&&clearLine(a.x,a.z,goal.x,goal.z))return [a,goal];
 return navigate(a,goal)
}
function mission(dt){
 phaseTime+=dt;finishTime=max(0,finishTime-dt);
 if(phase>0&&phase<3)runTime+=dt;
 let a=actor,d=(p)=>hypot(a.x-p.x,a.z-p.z);
 if(ride&&phase===1&&d(pickup)<9){
  phase=2;phaseTime=0;crime(max(1,3-stars),true);earn(500);boost=1;
  chime();burst(a.x,2,a.z,42);toast('MASTER TAPE   +$500',2.2);
  call('CHIEF VALE / TAPE','Wire me the cash. By sunrise, that entire beach is yours.',4.38);
  routeTimer=0;unitTimer=0;beat=0
 }
 if(phase===2&&phaseTime>4.44&&phaseTime<=4.44+dt&&!previewTip)call('IVY / SOL FM',"He's selling our beach! Jump the bay. We'll put him on air.",5.8);
 if(phase===2&&ride&&a.x>254&&a.x<352&&abs(a.z)<13&&previewTip===0){
  previewTip=1;call('IVY / SOL FM','Stay on the arrows. Punch it through the billboard!',4.35)
 }
 if(phase===2&&ride&&a.x>414&&d(finish)<10){
  phase=3;phaseTime=0;stopPursuit();finishTime=16;earn(5000);chime(true);
  banner('Dead Air   /   Mission complete','ON THE AIR!','+$5,000   /   '+formatTime(runTime)+'   /   Heat cleared',5.65);
  call('IVY / SOL FM','Vale is finished. Check the billboards, Rio. The beach stays public!',6.9);
  ride.v=min(4,ride.v);boost=1;shaking=0;toastTime=0;
 }
 if(phase===3&&phaseTime>7.5&&phaseTime<7.5+dt)call('FREE ROAM','Find all eight gold tapes around Sol Bay. Press M for the map.',6.3);
 if(phase===3&&phaseTime>18)dayAfter=true;
 night=mix(night,phase===2||phase===3&&!dayAfter?1:0,damp(dayAfter?.29:1.09,dt));
 if(broken&&!launched&&a.x<335){board.visible=true;broken=false}
 for(let p of collectibles){
  if(p.got)continue;
  p.g.rotation.y+=dt*1.85;p.g.position.y=1.67+sin(time*2+p.x)*.26;
  if(d(p)<3.34){
   p.g.visible=false;p.got=true;
   let n=collectibles.filter(o=>o.got).length;earn(250);chime();
   if(n===8){earn(2000);banner('8 / 8 TAPES','GOLD RECORD','+$2,000   /   Unlimited boost',4.5)}
   else toast('B-SIDE   '+n+' / 8     +$250')
  }
 }
 if(collectibles.every(o=>o.got))boost=1;
 goal=phase===1?pickup:phase===2?(a.x>=374?finish:jumpGoal):null;
 if(!ride&&phase>0&&phase<3)goal=null;
 if(ride&&phase===2&&a.x>374&&a.x<412&&abs(a.z)>10)goal=jumpGoal;
 if(goal!==lastTarget){routeTimer=0;lastTarget=goal}
 routeTimer-=dt;
 if(routeTimer<=0){
  routeTimer=.13;
  route=gpsRoute(a,goal);
  if(goal===jumpGoal&&route.length>2&&route.at(-2).x===288&&abs(route.at(-3).z)<4&&route.at(-3).x<288)route.splice(-2,1)
 }
 marker.visible=!!goal&&goal!==jumpGoal;
 if(goal){marker.position.set(goal.x,0,goal.z);record.visible=phase===1;record.rotation.y=time*2;record.position.y=3.22+sin(time*2)*.45}
 let n=0;
 for(let i=1;i<route.length;i++){
  let a=route[i-1],b=route[i],dx=b.x-a.x,dz=b.z-a.z,len=hypot(dx,dz);
  if(i===1&&len<10&&route.length>2)continue;
  if(launched)continue;
  for(let s=7+time*2%7;s<len-2&&n<ribbon.length;s+=7.7){
   let o=ribbon[n++],x=a.x+dx*s/len,z=a.z+dz*s/len;
   o.visible=land(x,z)&&!(x>356&&x<412&&abs(z)<9);o.position.set(x,.088,z);o.rotation.y=-atan2(dx,-dz)
  }
 }
 for(let j=n;j<ribbon.length;j++)ribbon[j].visible=false
}

function formatTime(t){return floor(t/60)+':'+String(floor(t%60)).padStart(2,'0')}
const mirrorCam=new T.PerspectiveCamera(42,4,.39,1050),camPos=V(),focus=V();
let showMirror=false;
function updateCamera(dt){
 const a=actor,speed=ride?abs(a.v):0;
 let blend=rideBlend=mix(rideBlend,ride?1:0,damp(7,dt)),moving=ride&&speed>1.5;
 if(!dragging&&ride){
  orbit=mix(orbit,0,damp(moving?4.4:1.85,dt));tilt=mix(tilt,0,damp(2.7,dt))
 }
 let spinning=(keys.KeyQ?1:0)-(keys.KeyZ?1:0);
 if(!ride)heading-=spinning*dt*2.7;
 if(ride)heading=approach(heading,a.a,damp(7.6,dt));
 behind=mix(behind,keys.KeyC?1:0,damp(22,dt));
 let angle=heading+orbit+(behind>.5?PI:0);
 let off=1.084*(1-blend),aim=mix(1.425,1.11,blend),dist=mix(3.85,7.46+speed*.044+camMode*1.64,blend);
 if(stars>=3&&ride&&!launched&&a.x<350)aim+=.86;
 let height=mix(1.72,3.75+speed*.026+camMode*.85,blend)+tilt*dist;
 if(launched){
  let twist=sin(clamp(jumpTime/1.14)*PI);angle-=twist*1.03;dist+=twist*2.9;height-=twist*2.06
 }
 if(phase===3&&phaseTime<6&&ride&&hypot(a.x-finish.x,a.z-finish.z)<22){
  let fly=clamp(phaseTime*1.49)*clamp((6-phaseTime)*1.5);
  angle+=fly*sin(phaseTime*.69)*.3;aim+=fly*3.35;height+=fly*.89;dist+=fly*5.75
 }
 if(camera.aspect<1.32){dist*=1.17;off*=.76}
 focus.set(a.x+cos(angle)*off,a.y+aim,a.z+sin(angle)*off);
 camPos.set(focus.x-sin(angle)*dist,a.y+max(.41,height),focus.z+cos(angle)*dist);
 if(entering){
  entering.life-=dt;
  let t=clamp(entering.life/.35)**2;
  let ox=(entering.x-a.x)*t,oz=(entering.z-a.z)*t;
  focus.x+=ox;focus.z+=oz;camPos.x+=ox;camPos.z+=oz;
  if(entering.life<=0)entering=null
 }
 if(!launched){
  for(let j=1;j<=18;j++){
   let v=j/18;
   if(inside(mix(focus.x,camPos.x,v),mix(focus.z,camPos.z,v),.32)){
    camPos.lerp(focus,1-max(.12,v-.095));break
   }
  }
 }
 let wobble=shaking>.01?shaking*.67:0;
 camera.position.copy(camPos);camera.position.x+=wobble*sin(time*156);camera.position.y+=wobble*cos(time*87);
 camera.lookAt(focus);camera.fov=mix(camera.fov,57+blend*3.2+speed*.19+(boosting?7:0),damp(5,dt));camera.updateProjectionMatrix();camera.updateMatrixWorld();
 showMirror=!!ride&&stars>0&&!launched&&!(actor.x>319&&abs(actor.z)<10)&&behind<.5&&camera.aspect>1.3334&&!failed;
 if(showMirror){
  mirrorCam.position.set(a.x-sin(a.a)*2.32,a.y+2.15,a.z+cos(a.a)*2.32);
  mirrorCam.lookAt(a.x-sin(a.a)*12,a.y+1.38,a.z+cos(a.a)*12)
 }
}
function renderWorld(){
 renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);
 renderer.shadowMap.autoUpdate=true;renderer.render(scene,camera);
 if(showMirror){
  let w=round(min(innerWidth*.255,innerHeight*.46)*(stars>=3?.82:1)),h=round(w*.239),x=round((innerWidth-w)*.5),y=round(innerHeight*.033);
  let m=$('mirror');Object.assign(m.style,{width:(w+4)+'px',height:(h+4)+'px',left:(x-2)+'px',top:(y-2)+'px'});
  renderer.shadowMap.autoUpdate=false;
  renderer.setScissor(x,innerHeight-y-h,w,h);renderer.setScissorTest(true);
  renderer.setViewport(x,innerHeight-y-h,w,h);renderer.render(scene,mirrorCam);
  renderer.setScissorTest(false)
 }
}
function update(dt){
 if(failed){
  failed-=dt;bannerTime-=dt;
  if(failed<=0)retry();
  return
 }
 let real=dt;slowmo=max(0,slowmo-real);
 if(slowmo>0&&launched)dt*=.47;
 time+=dt;
 for(let c of cars){
  c.stun=max(0,c.stun-dt);
  if(c.state==='traffic')traffic(c,dt);
  if(c.state==='parked'&&abs(c.v)>.01){
   c.v*=Math.exp(-3.6*dt);c.x+=sin(c.a)*c.v*dt;c.z-=cos(c.a)*c.v*dt;collideBlocks(c,1.01)
  }
 }
 hitCooldown=max(0,hitCooldown-dt);shaking=max(0,shaking-dt);
 voiceTime-=real;cashTime-=real;toastTime-=real;bannerTime-=real;helpTime-=dt;radioTime-=dt;
 if(helpTime<=0)canRecover=true;
 if(ride)drive(dt);else walkHero(dt);
 updateLaw(dt);mission(dt);effects(dt);
 walkPeople(actor.x,actor.z,dt);updateCamera(dt);airPatrol(dt)
}
function radioLabel(){
 $('station').textContent=mute?'SOUND OFF':radio===1?'SOL FM    /    98.6':radio===2?'NIGHT DRIVE    /    107.2':'RADIO OFF';radioTime=2.36
}
function held(...codes){return codes.some(c=>keys[c])}
function toggleMute(){mute=!mute;$('audio').textContent=mute?'Sound off':'Sound on';radioLabel();soundFrame()}
function pause(force=!paused){
 paused=force;$('pause').hidden=!force;$('hud').hidden=force;dragging=false;
 for(let k in keys)keys[k]=false;
 if(force)openMap();soundFrame()
}
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
 if(e.repeat)return;startSound();
 let k=e.code;
 if(['KeyM','Escape','KeyP'].includes(k)){pause();return}
 if(k==='KeyN'){toggleMute();return}
 if(paused||failed)return;
 keys[k]=true;
 if(k==='KeyE'||k==='KeyF')interact();
 if(k==='KeyR'&&ride)recover(true);
 if(k==='KeyV'){radio=(radio+1)%3;radioLabel();beat=0}
 if(k==='KeyB')camMode=1-camMode;
 if(k==='KeyH'&&ride){
  if(ride.type===4)ride.flash=!ride.flash;
  else{tone(330,330,.47,.18,'square');tone(416,416,.51,.13,'triangle')}
 }
});
addEventListener('keyup',e=>keys[e.code]=false);
renderer.domElement.addEventListener('pointerdown',e=>{
 if(paused)return;
 startSound();dragging=true;mouseX=e.clientX;mouseY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)
});
addEventListener('pointermove',e=>{
 if(!dragging)return;
 let dx=(e.clientX-mouseX)*.0051;
 if(ride)orbit-=dx;else heading-=dx;
 tilt=clamp(tilt+(e.clientY-mouseY)*.003,-.24,.87);
 mouseX=e.clientX;mouseY=e.clientY
});
addEventListener('pointerup',()=>dragging=false);
addEventListener('blur',()=>{if(!paused&&phase!==0)pause(true);for(let k in keys)keys[k]=false;dragging=false});
$('resume').onclick=()=>pause(false);$('restart').onclick=()=>location.reload();$('audio').onclick=toggleMute;
function frame(stamp){
 let dt=clamp((stamp-lastFrame)*.001,0,.091);lastFrame=stamp;
 if(!paused){
  for(let t=0;t<dt;t+=1/60)update(min(dt-t,1/60));
  for(let c of cars)showCar(c,actor.x,actor.z,dt);
  lighting(actor.x,actor.z);animateTown(actor.x,actor.z,dt);
  festival();renderWorld();hud();soundFrame()
 }
 requestAnimationFrame(frame)
}
let lastFrame=performance.now();
