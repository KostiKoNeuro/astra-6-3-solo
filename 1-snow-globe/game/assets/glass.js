'use strict';
// The front and back faces get separate optical treatments, leaving the miniature crisp.
const surfaceVS = `
  varying vec3 obj,N,eye;
  void main(){
    obj=position;
    vec4 p=modelViewMatrix*vec4(position,1.);
    eye=-p.xyz;N=normalMatrix*normal;
    gl_Position=projectionMatrix*p;
  }`;
function surface(fs, uniforms = {}, settings = {}) {
  return new T.ShaderMaterial({
    uniforms,
    vertexShader: surfaceVS,
    fragmentShader: 'varying vec3 obj,N,eye;\n' + fs,
    ...settings,
  });
}
const seconds = { value: 0 },
  magic = { value: 0 },
  skyTint = { value: new V(0.11, 0.64, 0.68) };
const sky = surface(
  `
  uniform float time,charge;
  uniform vec3 hue;
  void main(){
    vec3 n=normalize(obj);
    float x=n.x,y=n.y;
    vec3 night=mix(vec3(.024,.065,.161),vec3(.082,.255,.39),(1.-smoothstep(-.38,.89,y)));
    float v=sin(x*4.5+time*.18)*.145+sin(x*7.-time*.22)*.04;
    float h=y+v;
    float line=.65+.19*sin(42.*x+v*9.)+.06*sin(113.*x+time*.18)+.05*cos(x*135.);
    float waves=smoothstep(.025,.34,h)*exp(-abs(h-.32)*4.)*line;
    waves+=.14*smoothstep(.25,.48,h)*exp(-abs(h-.47)*9.);
    night+=hue*waves*(.55+.35*charge);
    night+=vec3(.16,.12,.25)*exp(-abs(h-.08)*4.);
    night+=vec3(.11,.36,.5)*pow(1.-abs(dot(normalize(N),normalize(eye))),3.);
    gl_FragColor=vec4(pow(night,vec3(2.2)),1.);
  }`,
  { time: seconds, hue: skyTint, charge: magic },
  { side: T.BackSide },
);
const orbGeo = new T.SphereGeometry(R, 160, 112, 0, TAU, 0, Math.acos(-2.105 / R));
mesh(globe, orbGeo, sky);
const glassMat = surface(
  `
  float spot(vec2 p,vec2 center,vec2 scale) {
    vec2 d=(p-center)/scale;
    return exp(-dot(d,d));
  }
  float strip(vec2 p,float angle,float radius,float arc,float width,float blur){
    float a=atan(p.y,p.x);
    float da=mod(a-angle+3.141593,6.283186)-3.141593;
    vec2 d=vec2(da/arc,(length(p)-radius)/width);
    return 1.-smoothstep(1.-blur,1.+blur,length(d));
  }
  void main(){
    vec3 n=normalize(N),v=normalize(eye);
    float f=clamp(dot(n,v),0.,1.);
    vec2 p=(n-v*f).xy;
    float r=sqrt(max(0.,1.-f*f));
    p=normalize(p+vec2(.000001))*r;
    float a=atan(p.y,p.x);
    float film=pow(1.-f,2.7);
    float rim=.35*exp(-pow(abs((f-.247)*22.),2.))+.62*exp(-pow(abs((f-.115)*27.),2.))+.88*pow(1.-f,13.);
    rim*=.64+.32*cos(a*4.+3.);
    float frost=.16*pow(1.-f,1.9)+.37*film;
    float glow=strip(p,2.39,.89,.53,.126,1.0)*.21+strip(p,.85,.89,.7,.09,1.)*.13;
    float gloss=strip(p,2.4,.868,.305,.051,.27)*.58+strip(p,2.745,.868,.043,.043,.3)*.53;
    gloss+=strip(p,2.24,.939,.34,.011,.52)*.56;
    gloss+=strip(p,1.48,.932,.35,.012,.98)*.21;
    gloss+=strip(p,.56,.902,.26,.025,.58)*.36+strip(p,.85,.905,.036,.022,.45)*.27;
    gloss+=strip(p,-.20,.96,.29,.012,.4)*.45+strip(p,-2.82,.93,.16,.013,.53)*.41;
    gloss+=strip(p,-2.58,.88,.26,.031,.97)*.20;
    gloss+=strip(p,1.91,.945,.035,.014,.46)*.48;
    float lamp=spot(p,vec2(.798,.301),vec2(.031,.034))*.36+spot(p,vec2(.825,.225),vec2(.013,.014))*.32;
    lamp+=spot(p,vec2(-.895,-.045),vec2(.02,.03))*.28+spot(p,vec2(-.84,.061),vec2(.011,.018))*.22;
    lamp+=spot(p,vec2(.633,.64),vec2(.044))*.17;
    float sum=frost+rim+glow+gloss+lamp+.016;
    vec3 c=(frost*vec3(.27,.67,.94)+rim*vec3(.92,1.,1.)+glow*vec3(.67,.88,1.)+gloss*vec3(1.)+lamp*vec3(1.,.84,.47)+vec3(.009,.013,.016))/sum;
    gl_FragColor=vec4(pow(c,vec3(2.2)),min(sum,.97));
  }`,
  {},
  { transparent: true, depthWrite: false },
);
const shell = mesh(globe, orbGeo, glassMat);
shell.renderOrder = 20;

function drawBand(c, w, h) {
  c.scale(w / 1024, h / 256);
  c.strokeStyle = '#fff';
  c.fillStyle = '#fff';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  function stroke(pts, th) {
    c.beginPath();
    for (let [x, y] of pts) c.lineTo(x, y);
    c.lineWidth = th;
    c.stroke();
  }
  function dot(x, y, r) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }
  function crystal(x, y, r) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    for (let i = 0; i < 6; i++) {
      stroke(
        [
          [0, 0],
          [0, -1],
        ],
        0.093,
      );
      stroke(
        [
          [-0.23, -0.59],
          [0, -0.81],
          [0.23, -0.59],
        ],
        0.076,
      );
      stroke(
        [
          [-0.18, -0.34],
          [0, -0.51],
          [0.18, -0.34],
        ],
        0.079,
      );
      dot(0, -1, 0.069);
      c.rotate(PI / 3);
    }
    c.restore();
  }
  function diamond(x, y, r) {
    c.beginPath();
    c.moveTo(x, y - r);
    c.lineTo(x + r * 0.32, y - r * 0.26);
    c.lineTo(x + r * 0.8, y);
    c.lineTo(x + r * 0.32, y + r * 0.26);
    c.lineTo(x, y + r);
    c.lineTo(x - r * 0.32, y + r * 0.26);
    c.lineTo(x - r * 0.8, y);
    c.lineTo(x - r * 0.32, y - r * 0.26);
    c.fill();
  }
  for (let i = 0; i < 4; i++) {
    let x = i * 256 + 128;
    if (i % 2 === 0) crystal(x, 128, 84);
    else {
      diamond(x, 128, 39);
      for (let s of [-1, 1]) {
        c.save();
        c.translate(x, 128);
        c.scale(s, 1);
        stroke(
          [
            [34, 0],
            [63, 0],
            [102, -27],
            [125, -27],
          ],
          5,
        );
        stroke(
          [
            [34, 0],
            [63, 0],
            [102, 27],
            [125, 27],
          ],
          5,
        );
        for (let j = 0; j < 4; j++) {
          for (let k of [-1, 1]) {
            c.save();
            c.translate(45 + j * 19, (17 + j * 8) * k);
            c.rotate(0.68 * s * s * k);
            c.beginPath();
            c.ellipse(0, 0, 5, 13, 0, 0, TAU);
            c.fill();
            c.restore();
          }
        }
        dot(115, 0, 7);
        dot(135, 0, 4);
        c.restore();
      }
      for (let s of [-1, 1]) dot(x, 128 + s * 60, 7);
    }
  }
  for (let s of [-1, 1]) for (let x = 0; x < 1024; x += 32) dot(x + 16, 128 + s * 113, 4);
}
const ornament = texture(2048, 512, drawBand);
ornament.wrapS = T.RepeatWrapping;
ornament.anisotropy = 4;
function finish(type) {
  return surface(
    `
    uniform sampler2D decor;
    uniform float mode;
    float w(float t,float c,float scale){return exp(-abs(t-c)*scale);}
    void main(){
      vec3 n=normalize(N),v=normalize(eye),r=reflect(-v,n);
      float x=atan(r.x,r.z),y=r.y;
      float a=atan(obj.x,obj.z);
      float u=a*.95492966+.125,t=(obj.y+2.78)*2.;
      float gild=mode==2.?texture2D(decor,vec2(u,clamp(t,0.,1.))).a:0.;
      float l=.2+.45*n.y+.15*cos(a*5.);
      float b=w(x,-1.14,3.)+.51*w(x,.51,4.2)+.78*w(x,1.78,7.)+.51*w(x,-2.45,8.);
      float stripes=.77*w(x,-1.35,18.)+.94*w(x,.61,28.)+.55*w(x,2.18,16.)+.63*w(x,-2.84,13.);
      float soft=smoothstep(.23,.62,y);
      float edge=.61*w(y,-.41,8.)+1.13*w(y,.07,9.)+.49*w(y,.64,6.);
      vec3 metal=mix(vec3(.26,.083,.025),vec3(1.,.62,.21),clamp(l+b+soft*.48+edge*.39,.0,1.));
      metal+=vec3(1.,.87,.57)*(stripes+max(0.,b-.52)*1.31+edge*.7+soft*.27);
      metal*=.872+.023*sin(111.*obj.y+.5*sin(a*19.));
      float wood=.017*sin(152.*obj.y+4.*sin(13.*a+obj.y*8.))+.013*sin(obj.y*391.+sin(a*15.));
      vec3 lacquer=vec3(.392,.024,.045)*(1.+wood+l*.73+.24*sin(5.*a));
      lacquer+=vec3(.17,.067,.038)*b+vec3(.21,.105,.06)*stripes+vec3(.18,.09,.08)*edge;
      lacquer*=.75+.28*smoothstep(-.8,.0,y);
      if(mode==2.)lacquer*=.58+.42*sin(clamp(t,0.,1.)*3.14159);
      vec3 pigment=mix(lacquer,metal,mode==1.?1.:gild);
      gl_FragColor=vec4(pow(pigment,vec3(2.2)),1.);
    }`,
    { mode: { value: type }, decor: { value: ornament } },
  );
}
const bronze = finish(1),
  enamel = finish(0),
  band = finish(2);
function turned(m, p) {
  return lathe(foot, m, p, 0, 0, 0, 192);
}
turned(enamel, [
  [0, -3.07],
  [2.57, -3.07],
  [2.7, -3.04],
  [2.783, -2.982],
  [2.792, -2.94],
  [2.775, -2.896],
  [2.719, -2.858],
  [2.63, -2.818],
  [2.559, -2.763],
  [2.51, -2.71],
  [2.51, -2.31],
  [2.61, -2.267],
  [2.704, -2.221],
  [2.72, -2.163],
  [2.694, -2.115],
  [2.598, -2.056],
  [0, -2.055],
]);
turned(band, [
  [2.58, -2.79],
  [2.562, -2.745],
  [2.548, -2.654],
  [2.548, -2.401],
  [2.566, -2.285],
  [2.6, -2.259],
]);
for (let [r, y, t] of [
  [2.712, -3.027, 0.031],
  [2.78, -2.938, 0.021],
  [2.655, -2.837, 0.043],
  [2.582, -2.773, 0.018],
  [2.58, -2.284, 0.023],
  [2.674, -2.237, 0.043],
  [2.709, -2.15, 0.018],
  [2.591, -2.057, 0.046],
  [2.54, -2.014, 0.022],
])
  ring(foot, bronze, 0, y, 0, r, t, 192);
const seal = pivot(foot, 0, -2.531, 2.607);
seal.rotation.x = -0.19;
ball(seal, bronze, 0, 0, 0, 0.405, 0.405, 0.112, 52);
ball(seal, mat(0x6b0c1b, 'gloss'), 0, 0, 0.045, 0.34, 0.34, 0.094, 40);
ring(seal, bronze, 0, 0, 0.105, 0.329, 0.022).rotation.x = 0;
for (let j = 0; j < 6; j++) {
  let ray = group(seal, 0, 0, 0.145);
  ray.rotation.z = (j * PI) / 3;
  stick(ray, gold, [0, 0, 0], [0, 0.26, -0.018], 0.018);
  for (let s of [-1, 1]) {
    stick(ray, gold, [0, 0.18, -0.011], [s * 0.073, 0.236, -0.016], 0.013);
    stick(ray, gold, [0, 0.103, -0.006], [s * 0.056, 0.15, -0.011], 0.013);
  }
  ball(ray, gold, 0, 0.26, -0.017, 0.021);
}
ball(seal, warm, 0, 0, 0.16, 0.037);
bake(foot);
const under = shade(scene, 0, -3.08, 0, 7.1, 7, 0.98, 0x00010a);
const touchShadow = shade(scene, 0, -3.076, 0, 6.36, 6.2, 1, 0x010412);
