'use strict';
const elStars=$('stars'),mini=$('mini'),map=$('big');
for(let i=0;i<5;i++)elStars.innerHTML+='<svg viewBox="0 0 26 26"><path d="M13 1.6 16.64 9 24.7 10.1 18.85 15.8 20.26 23.9 13 20.05 5.74 23.9 7.16 15.8 1.3 10.1 9.36 9Z"/></svg>';
const hints=[
 [['WASD','Move'],['SHIFT','Sprint'],['SPACE','Jump'],['M','Map']],
 [['WASD','Drive'],['E','Exit'],['SHIFT','Boost'],['SPACE','Drift'],['M','Map']]
];
const makeTips=which=>hints[which].map(([k,txt])=>'<div><kbd>'+k+'</kbd> '+txt+'</div>').join('');
let tipMode=-1;
function streetMap(canvas,big){
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d'),p=actor;
 const s=big?min(w/637,h/555):w/186;
 let hx=big?225:p.x,hz=big?-72:p.z,ang=big?0:heading+orbit;
 ctx.fillStyle='#257892';ctx.fillRect(0,0,w,h);
 ctx.save();
 ctx.translate(w/2,h/2);ctx.rotate(-ang);ctx.scale(s,s);ctx.translate(-hx,-hz);
 const rect=(color,x,z,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,z,w,h)};
 const circle=(color,x,z,r)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,z,r,0,TAU);ctx.fill()};
 function line(points,color,weight){
  ctx.strokeStyle=color;ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=weight;
  ctx.beginPath();for(let pt of points)ctx.lineTo(...pt);ctx.stroke()
 }
 rect('#cca477',-69,-315,80,483);rect('#bb9367',-82,-95,45,14);
 rect('#211f38',-17,-308,401,471);rect('#26233d',412,-63,114,126);
 rect('#45405a',-17,-308,6,472);
 for(let b of solid)rect('#35324b',b.x-b.w,b.z-b.d,b.w*2,b.d*2);
 for(let [x,z] of [[108,36],[252,-180],[108,-252]])rect('#297064',x-22,z-22,44,44);
 let street='#888698';
 for(let i=0;i<=5;i++)rect(street,72*i-7,-295,14,446);
 for(let j=-4;j<=2;j++)rect(street,-7,j*72-7,374,14);
 rect(street,360,-7,23,14);rect(street,412,-8,92,16);rect(street,360,43,91,10);
 rect(street,439,-5,11,52);rect(street,356,-1,10,50);
 if(big){
  ctx.textAlign='center';ctx.font='italic 900 8px Arial';ctx.fillStyle='#e4dff0';
  for(let [name,x,z] of [['SUNSTREAK',-35,-16],['MIDTOWN',116,-180],['MIRAGE',245,36],['PALM HEIGHTS',270,-248],['SOL FM',471,-30]])ctx.fillText(name,x,z);
  ctx.fillStyle='#fff';ctx.font='italic 900 13px Arial';ctx.fillText('N',508,-295)
 }
 if(route.length){
  let pts=route.map(a=>[a.x,a.z]);
  line(pts,'#5e3a40',big?4.7:5.3);line(pts,'#ffdc49',big?2.9:3.26)
 }
 for(let c of cars){
  if(c.state==='cop'){
   circle('#14132a',c.x,c.z,5.2);circle((floor(time*6)%2)?'#ff325f':'#3984ff',c.x,c.z,4.1);
   circle('white',c.x,c.z,1.68)
  }else if(!big&&c!==ride&&c.state!=='traffic')circle('#ddd4ba',c.x,c.z,1.34)
 }
 function diamond(x,z,col,r){
  ctx.save();ctx.translate(x,z);ctx.rotate(PI/4+ang);rect('#121126',-r*.64,-r*.64,r*1.28,r*1.28);rect(col,-r*.5,-r*.5,r,r);ctx.restore()
 }
 for(let c of collectibles)if(!c.got)diamond(c.x,c.z,'#ff4179',big?6.3:5.2);
 if(goal){
  let d=hypot(goal.x-p.x,goal.z-p.z),t=big?1:min(1,81/d);
  diamond(mix(p.x,goal.x,t),mix(p.z,goal.z,t),'#ffdf42',big?10:9)
 }
 ctx.translate(p.x,p.z);ctx.rotate(ride?p.a:heading);
 let r=big?9:10.3;ctx.fillStyle='white';ctx.strokeStyle='#131027';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(0,-1.16*r);ctx.lineTo(r*.82,r*.79);ctx.lineTo(0,r*.43);ctx.lineTo(-r*.82,r*.79);ctx.closePath();ctx.stroke();ctx.fill();
 ctx.restore();
 if(!big){
  let x=w/2-sin(ang)*w*.433,y=h/2-cos(ang)*w*.433;
  circle('#14132a',x,y,25);ctx.fillStyle='white';ctx.font='900 29px Arial';ctx.textAlign='center';ctx.fillText('N',x,y+10)
 }
}
function openMap(){
 $('pauseTitle').textContent=phase===3?'On the air':'Dead Air';
 $('brief').textContent=[
 'Ivy needs a driver. Steal a car, then follow the gold route to Echo Records. Watch the stars to see how many units are after you.',
 'Drive through the gold ring at Echo Records to collect the master tape. Keep moving when the police get close.',
 'The tape exposes the chief. Take the east ramp and blast through the billboard to reach the Sol FM transmitter.',
 'The whole city heard it. Find the gold tapes, earn drift bonuses, or take the south bridge back to the city.'
 ][phase];
 $('stats').textContent=collectibles.filter(c=>c.got).length+' / 8 TAPES     •     $'+money.toLocaleString('en-US')+'     •     '+formatTime(runTime);
 streetMap(map,true)
}
function hud(){
 const p=actor;
 $('mission').hidden=false;
 $('title').textContent=phase===3?'FREE ROAM':'DEAD AIR';
 for(let i=0;i<3;i++)$('ticks').children[i].classList.toggle('on',phase>=i);
 $('objective').textContent=phase===3?'Gold tapes   '+collectibles.filter(p=>p.got).length+' / 8':!ride?(phase===0?'Steal any car':'Get in a car'):phase===1?'Pick up the master tape':goal===jumpGoal?'Jump the bay':'Reach the tower';
 for(let i=0;i<5;i++)elStars.children[i].classList.toggle('wanted',i<stars);
 elStars.classList.toggle('lose',escape>.15);
 $('money').textContent='$'+money.toLocaleString('en-US');
 $('cash').hidden=cashTime<=0;
 $('heat').textContent=escape>.25?'EVADING  '+Math.ceil(6.6-escape)+'s':stars?'WANTED':'';
 $('district').textContent=p.x>400?'Radio Cay':p.x<37?'Sunstreak Beach':p.z<-214?'Palm Heights':p.z<-70?'Midtown':p.x<165?'Jade Park':'Mirage Drive';
 streetMap(mini,false);
 let mode=ride?1:0;
 if(mode!==tipMode){$('tips').innerHTML=makeTips(mode);tipMode=mode}
 let prompt=$('action');
 prompt.hidden=true;
 if(!ride&&nearestCar){
  let c=nearestCar,pt=V(c.x,c.def.h+.14,c.z).project(camera);
  if(pt.z<1&&abs(pt.x)<1&&abs(pt.y)<1){
   prompt.hidden=false;
   prompt.style.left=clamp((1+pt.x)*50,12,88)+'%';prompt.style.top=clamp((1-pt.y)*50,24,90)+'%';
   prompt.children[1].textContent=(c.owned?'Enter ':'Steal ')+c.def.name
  }
 }
 $('target').hidden=!goal||launched||failed>0;
 if(goal){
  let ix=1,node=route[ix]||goal,d=hypot(node.x-p.x,node.z-p.z);
  while(ix<route.length-1&&d<12){node=route[++ix];d=hypot(node.x-p.x,node.z-p.z)}
  let next=route[ix+1];
  let pt=V(node.x,5.44,node.z).project(camera),angle=diff(heading+orbit+(behind>.5?PI:0),atan2(node.x-p.x,p.z-node.z));
  let container=$('target'),off=pt.z>1||abs(pt.x)>.92||pt.y<-.5;
  container.style.left=(off?(angle>0?91:9):clamp((pt.x+1)*50,9,91))+'%';
  container.style.top=(off?45:clamp((1-pt.y)*50-4,27,55))+'%';
  let turn=off?(angle>0?PI/2:-PI/2):PI;
  let upcoming=next&&d<63&&hypot(node.x-next.x,node.z-next.z)>12&&abs(diff(heading,atan2(next.x-node.x,node.z-next.z)))>.55;
  if(!off&&upcoming)turn=diff(heading,atan2(next.x-node.x,node.z-next.z));
  container.children[0].style.transform='rotate('+turn+'rad)';
  let dist=0;for(let i=1;i<route.length;i++)dist+=hypot(route[i].x-route[i-1].x,route[i].z-route[i-1].z);
  container.children[1].textContent=round(upcoming?d:dist)+' m';
  container.classList.toggle('turning',!!upcoming)
 }
 $('dash').hidden=!ride;
 if(ride){
  $('model').textContent=boosting?'BOOST':ride.def.name;
  $('speed').textContent=String(round(abs(ride.v)*3.6)).padStart(3,'0');
  $('dash').querySelector('i').style.width=boost*100+'%'
 }
 $('mirror').hidden=!showMirror;
 $('station').hidden=radioTime<=0;
 $('toast').hidden=toastTime<=0||bannerTime>0;
 $('call').hidden=voiceTime<=0;
 $('banner').hidden=bannerTime<=0;
 $('bust').hidden=busted<=0||failed>0;
 $('bust').querySelector('i').style.width=clamp(busted)*100+'%';
 $('blockmsg').textContent=ride&&abs(ride.v)<1&&held('KeyW')&&phaseTime>2?'R  Recover car':''
}
update(.01);updateCamera(.01);
frame(performance.now());$('loading').hidden=true;
