'use strict';
const T=THREE,PI=Math.PI,TAU=PI*2,{sin,cos,atan2,abs,max,min,hypot,floor,round,sqrt}=Math;
const clamp=(n,a=0,b=1)=>max(a,min(b,n)),mix=(a,b,t)=>a+(b-a)*t,diff=(a,b)=>atan2(sin(b-a),cos(b-a)),approach=(a,b,t)=>a+diff(a,b)*t,damp=(k,dt)=>1-Math.exp(-k*dt);
let seed=327474;
function rand(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return mix(a,b,seed/4294967296)}
const pick=a=>a[floor(rand(0,a.length))],V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x),$=s=>document.getElementById(s);
const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
$('world').appendChild(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.09,1050);
scene.fog=new T.FogExp2(0xffdec3,.005);
const hemi=new T.HemisphereLight(0xfffaff,0xe6bcdf,1.7), sun=new T.DirectionalLight(0xffe4b8,2.22);
scene.add(hemi,sun,sun.target);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-47,right:47,bottom:-47,top:47,near:1,far:245});
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00025;sun.shadow.normalBias=.026;
function resize(){
 const w=innerWidth,h=innerHeight;
 camera.aspect=w/h;camera.updateProjectionMatrix();
 renderer.setPixelRatio(min(devicePixelRatio,1.6,Math.sqrt(2400000/(w*h))));
 renderer.setSize(w,h);
 document.documentElement.style.setProperty('--u',clamp(min(w/1260,h/710),.71,1.5)+'px');
}
window.addEventListener('resize',resize);resize();
function group(parent,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);if(parent)parent.add(g);return g}
function mesh(parent,geo,mat,x=0,y=0,z=0,cast=true){
 let m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m
}
function canvasMap(w,h,paint,repeat=false){
 let cv=document.createElement('canvas');cv.width=w;cv.height=h;paint(cv.getContext('2d'),w,h);
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
const paintMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),litMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const colors=new Map(),cubeGeo=new T.BoxGeometry(),ballGeo=new T.IcosahedronGeometry(1,0),sphereGeo=new T.SphereGeometry(1,12,9),planeGeo=new T.PlaneGeometry(),cylinders={};
function material(c,basic=false){
 if(c.isMaterial)return c;
 let key=c+(basic?'b':'l');if(!colors.has(key))colors.set(key,basic?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c}));
 return colors.get(key)
}
function box(p,c,x,y,z,w,h,d,ang=0,lit=false){
 let m=mesh(p,cubeGeo,material(c,lit),x,y,z);m.scale.set(w,h,d);m.rotation.y=ang;return m
}
function ball(p,c,x,y,z,w,h=w,d=w,smooth=false){
 let m=mesh(p,smooth?sphereGeo:ballGeo,material(c),x,y,z);m.scale.set(w,h,d);return m
}
function cyl(p,c,x,y,z,r,h,n=10,r2=r,lit=false){
 let key=n+'-'+(r2/r).toFixed(2);let g=cylinders[key]??=new T.CylinderGeometry(r2/r,1,1,n);
 let m=mesh(p,g,material(c,lit),x,y,z);m.scale.set(r,h,r);return m
}
function beam(p,c,a,b,r,r2=r,n=7){
 const mid=a.clone().lerp(b,.5),m=cyl(p,c,mid.x,mid.y,mid.z,r,a.distanceTo(b),n,r2);
 m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return m
}
function panel(p,m,x,y,z,w,h,ang=0){
 const a=mesh(p,planeGeo,m,x,y,z,false);a.rotation.y=ang;a.scale.set(w,h,1);return a
}
function ground(p,m,x,y,z,w,h,ang=0){let a=panel(p,m,x,y,z,w,h);a.rotation.set(-PI/2,ang,0,'YXZ');return a}
function decal(map,extra={}){
 return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,...extra})
}
function fadeMap(square=false){
 return canvasMap(128,128,(ctx,w,h)=>{
 let grad=ctx.createRadialGradient(64,64,0,64,64,64);
 grad.addColorStop(0,'white');grad.addColorStop(.38,'#ffffffaa');grad.addColorStop(1,'#ffffff00');
 ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
 })
}
const glowMap=fadeMap(),shadowMat=decal(glowMap,{color:0x261731,opacity:.69});
function blob(p,x,y,z,w,d){return ground(p,shadowMat,x,y,z,w,d)}
function glow(p,c,x,y,z,w,h=w,op=.55){
 let a=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:c,transparent:true,depthWrite:false,opacity:op,blending:T.AdditiveBlending}));
 a.position.set(x,y,z);a.scale.set(w,h,1);p.add(a);return a
}
const v=V(),nm=new T.Matrix3();
// Combine painted parts, preserving normals, color and geometry under local transforms.
function batch(root){
 root.updateWorldMatrix(true,true);
 const inverse=root.matrixWorld.clone().invert(),matrix=new T.Matrix4(),sets=new Map(),gone=[];
 root.traverse(m=>{
  if(!m.isMesh||m.material.map||m.material.transparent||m.material.vertexColors||m.userData.keep)return;
  let material=m.material.isMeshBasicMaterial?litMat:paintMat;
  if(!sets.has(material))sets.set(material,{p:[],n:[],c:[],i:[]});
  let {p,n,c,i}=sets.get(material),offset=p.length/3,col=m.material.color;
  matrix.multiplyMatrices(inverse,m.matrixWorld);nm.getNormalMatrix(matrix);
  const {position,normal}=m.geometry.attributes,idx=m.geometry.index;
  for(let j=0;j<position.count;j++){
   v.fromBufferAttribute(position,j).applyMatrix4(matrix);p.push(v.x,v.y,v.z);
   v.fromBufferAttribute(normal,j).applyNormalMatrix(nm);n.push(v.x,v.y,v.z);c.push(col.r,col.g,col.b)
  }
  if(idx)for(let j of idx.array)i.push(offset+j);else for(let j=0;j<position.count;j++)i.push(offset+j);
  gone.push(m)
 });
 for(let m of gone)m.removeFromParent();
 for(let [mat,{p,n,c,i}] of sets){
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(i);mesh(root,g,mat,0,0,0,mat===paintMat)
 }
 for(let a of [...root.children])if(a.isGroup&&!a.children.length)a.removeFromParent();
 return root
}
function surface(p,col,points,indices,basic=false){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setIndex(indices);g.computeVertexNormals();
 return mesh(p,g,material(col,basic))
}
function quad(p,c,a,b,d,e,lit=false){return surface(p,c,[a,b,d,e],[0,1,2,0,2,3],lit)}
const labelCache={};
function lettering(txt,bg,fg,font='bold',ratio=4){
 let k=[txt,bg,fg,font,ratio].join(':');
 return labelCache[k]??=decal(canvasMap(512,round(512/ratio),(ct,w,h)=>{
  if(bg){ct.fillStyle=bg;ct.fillRect(0,0,w,h)}
  ct.font=font+' '+round(h*.78)+'px Arial';ct.textAlign='center';ct.textBaseline='middle';
  ct.fillStyle=fg;ct.fillText(txt,w/2,h*.54,w*.93)
 }),{alphaTest:.05,depthWrite:true})
}
const sky=new T.Mesh(new T.SphereGeometry(820,36,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{night:{value:0},clock:{value:0}},
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir;
 uniform float night,clock;
 float hash(vec2 p){return fract(sin(dot(mod(p,400.),vec2(127.1,311.7)))*43758.545);}
 float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 void main(){
 vec3 d=normalize(dir);float h=max(d.y,0.);
 vec3 day=mix(vec3(1.,.815,.64),vec3(.33,.826,.99),smoothstep(.0,.31,h));
 day=mix(day,vec3(.05,.38,.89),smoothstep(.22,.85,h));
 vec3 dusk=mix(vec3(1.,.39,.27),vec3(.47,.135,.50),smoothstep(0.,.23,h));
 dusk=mix(dusk,vec3(.025,.03,.17),smoothstep(.1,.56,h));
 vec3 col=mix(day,dusk,night);
 float s=length(d-normalize(vec3(-.24,.275-.12*night,-1.)));
 col+=vec3(.6,.39,.18)*exp(-s*5.);
 col=mix(col,vec3(1.,.98,.77),1.-smoothstep(.060,.062,s));
 if(h>.018){
 vec2 uv=d.xz/(h+.01)*vec2(1.9,3.5)+clock*.007;
 float a=noise(uv)*.55+noise(uv*2.4)*.28+noise(uv*5.)*.13+noise(uv*10.)*.04;
 float cloud=smoothstep(.58,.665,a)*smoothstep(.025,.16,h);
 col=mix(col,mix(vec3(1.,.955,.865),vec3(.92,.36,.54),night),cloud*.86);
 col+=night*step(.998,hash(floor(d.xz*560.)))*smoothstep(.19,.53,h)*.7;
 }
 gl_FragColor=vec4(col,1.);
 }`
}));sky.renderOrder=-10;scene.add(sky);
const dayFog=C(0xffe1c7),nightFog=C(0xba6498),dayHemi=C(0xf2faff),nightHemi=C(0x9da7ff),daySun=C(0xffe2b4),nightSun=C(0xff8683);
let night=0,time=0;
function lighting(x,z){
 sky.position.copy(camera.position);sky.material.uniforms.night.value=night;sky.material.uniforms.clock.value=time;
 scene.fog.color.copy(dayFog).lerp(nightFog,night);scene.fog.density=.0046+night*.0008;
 hemi.color.copy(dayHemi).lerp(nightHemi,night);hemi.intensity=1.82-night*.42;
 sun.color.copy(daySun).lerp(nightSun,night);sun.intensity=2.32-night*.93;
 sun.target.position.set(round(x*12)/12,0,round(z*12)/12);sun.position.copy(sun.target.position).add(V(-65,87,-46))
}
