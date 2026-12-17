'use strict';
const staticTown = group(island),
  iceHeight = -1.635;
const flutters = [],
  lamps = [],
  topple = [],
  parcels = [],
  swings = [];
function bulb(g, x, y, z, c = warm, r = 0.031, bloom = 0.26) {
  ball(g, c, x, y, z, r, r, r, 10);
  const dot = halo(g, c === warm ? 0xff9a23 : c.color, x, y, z + 0.012, bloom, 0.72);
  lamps.push({ dot, offset: range(0, TAU) });
  return dot;
}
function garland(g, pts, n, colors = [warm], size = 1) {
  path(g, 0x4b3127, pts, 0.014 * size, 40);
  let curve = new T.CatmullRomCurve3(pts.map((p) => new V(...p)));
  for (let i = 0; i < n; i++) {
    const v = curve.getPointAt((i + 0.5) / n);
    stick(g, dark, [v.x, v.y, v.z], [v.x, v.y - 0.05 * size, v.z], 0.014 * size);
    bulb(g, v.x, v.y - 0.066 * size, v.z, colors[i % colors.length], 0.037 * size, 0.33 * size);
  }
}
// Snow piled on the scalloped lip of a tiny frozen lake
lathe(
  staticTown,
  snow,
  [
    [0, -2.07],
    [2.5, -2.07],
    [2.592, -2.004],
    [2.65, -1.91],
    [2.663, -1.837],
    [2.63, -1.772],
    [2.52, -1.713],
    [2.32, -1.658],
    [2.11, -1.646],
    [0, -1.646],
  ],
  0,
  0,
  0,
  144,
);
for (let i = 0; i < 47; i++) {
  let a = (TAU * i) / 47,
    r = range(2.26, 2.39);
  let o = ball(
    staticTown,
    snow,
    r * sin(a),
    -1.787,
    r * cos(a),
    range(0.232, 0.39),
    range(0.145, 0.226),
    0.285,
    18,
  );
  o.rotation.y = a;
}
function terrain(x, y, z, w, h, d) {
  return ball(staticTown, snow, x, y, z, w, h, d, 36);
}
terrain(-0.04, -1.582, -1.1, 2.133, 0.46, 1.145);
terrain(1.51, -1.586, -0.49, 1.02, 0.335, 1.33);
terrain(-1.61, -1.61, -0.57, 0.963, 0.31, 1.37);
terrain(0.05, -1.37, -0.946, 1.17, 0.35, 0.95);
terrain(-0.1, -1.61, -0.542, 1.12, 0.41, 1.02);
for (let i = 0; i < 14; i++) {
  let a = (i * PI) / 13,
    x = 2.26 * cos(a),
    z = -1.9 * sin(a);
  terrain(x, -1.62, z, 0.37, range(0.24, 0.49), 0.49);
}
const skates = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
const pondMat = surface(
  `
uniform vec3 skates[3];
uniform float time;
void main(){
 vec2 p=obj.xy;
 float r=length(p);
 float f=sin(p.y*64.+sin(p.x*8.)*.8+.15*sin(time));
 vec3 col=mix(vec3(.24,.64,.79),vec3(.58,.86,.96),r*r);
 col+=.056*f*vec3(.6,.8,1.);
 col+=vec3(.27,.12,.018)*exp(-pow(abs(7.*(p.x-.043+.037*sin(29.*p.y))),2.));
 vec2 pos=p*vec2(1.899,-1.125)+vec2(0.,1.198);
 for(int i=0;i<3;i++){
   vec2 v=pos-skates[i].xy;
   v.x+=.045*sin(v.y*35.)+.024*sin(v.y*77.);
   float ice=smoothstep(-.16,.12,v.y)*(1.-smoothstep(.08,1.25,v.y));
   col=mix(col,vec3(.1,.26,.42),ice*exp(-18.*v.x*v.x)*(.41+.075*f)*(1.-skates[i].z));
   float toes=abs(v.x)-.118;
   col+=vec3(.34,.028,-.14)*exp(-67.*toes*toes-41.*(v.y-.281)*(v.y-.281))*(1.-skates[i].z);
 }
 gl_FragColor=vec4(pow(col,vec3(2.2)),1.);
}`,
  { time: seconds, skates: { value: skates } },
);
const pond = mesh(staticTown, new T.CircleGeometry(1, 96), pondMat, 0, iceHeight, 1.198);
pond.rotation.x = -PI / 2;
pond.scale.set(1.899, 1.125, 1);
for (let i = 0; i < 39; i++) {
  let a = range(0, TAU),
    r = sqrt(rand()) * 0.96;
  let x = 1.83 * r * sin(a),
    z = 1.198 + r * cos(a);
  ball(
    staticTown,
    mat(i % 4 ? 0xc2f7ff : 0xffffff, 'lit'),
    x,
    iceHeight + 0.005,
    z,
    range(0.03, 0.113),
    0.004,
    0.013,
    8,
  );
}
for (let i = 0; i < 29; i++) {
  let a = (TAU * i) / 29;
  terrain(
    1.94 * sin(a),
    -1.689,
    1.16 + 1.14 * cos(a),
    range(0.105, 0.266),
    range(0.052, 0.129),
    range(0.09, 0.18),
  );
}
// Gold cutouts hanging in the night sky
const skyToys = pivot(island);
function pendant(x, y, z, r, moon = false) {
  const hinge = pivot(skyToys, x, y, z);
  let yy = sqrt(R * R - x * x - z * z) - y;
  stick(hinge, mat(0xb2915d, 'lit'), [0, 0.58 * r, 0], [0, yy - 0.009, 0], 0.0055);
  ball(hinge, gold, 0, r + 0.039, 0, 0.031);
  let s = pivot(hinge);
  if (moon) {
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      let a = 1.19 + (3.903 * i) / 48;
      pts.push([r * cos(a), r * sin(a)]);
    }
    for (let i = 0; i <= 44; i++) {
      let a = -PI / 2 - (i * PI) / 44;
      pts.push([r * (0.37 + cos(a) * 0.858), r * sin(a) * 0.929]);
    }
    cut(s, warm, pts, 0.064, 0.019);
    s.rotation.z = 0.37;
    halo(s, 0xffae32, -0.17, 0, 0.035, 1.58, 0.46);
  } else {
    star(s, gold, 0, 0, 0, r);
    star(s, warm, 0, 0, r * 0.16, r * 0.782);
    halo(s, 0xffb331, 0, 0, 0.072, r * 4, 0.54);
  }
  swings.push({ s, phase: range(0, TAU), moon });
}
pendant(1.305, 1.943, -1.27, 0.401, true);
pendant(-1.315, 1.63, -1.62, 0.192);
pendant(-1.992, 1.165, -1.05, 0.106);
pendant(2.244, 1.556, -0.997, 0.112);
pendant(0.745, 1.517, -1.96, 0.08);
pendant(-0.807, 2.203, -1.27, 0.088);
for (let i = 0; i < 90; i++) {
  let a = range(-1.09, 1.09),
    b = range(0.006, 1.24),
    r = 3.19;
  let x = r * cos(b) * sin(a),
    z = -r * cos(b) * cos(a),
    y = r * sin(b),
    s = range(0.008, 0.023);
  ball(skyToys, i % 4 ? white : warm, x, y, z, s, s, s, 7);
  if (i % 6 === 0) {
    ball(skyToys, warm, x, y, z, s * 0.41, s * 4, s * 0.49, 7);
    ball(skyToys, warm, x, y, z, s * 3, s * 0.41, s * 0.49, 7);
    halo(skyToys, 0xffdb8c, x, y, z, 0.26, 0.53);
  }
}
// Curved fir branches under lobed layers of snow
function bough(g, c, y, r, h, phase, coat) {
  let profile = coat
    ? [
        [0.06, -0.035],
        [0.86, -0.032],
        [0.973, 0.013],
        [1, 0.077],
        [0.97, 0.128],
        [0.79, 0.205],
        [0.57, 0.356],
        [0.31, 0.62],
        [0.145, 0.86],
        [0.092, 0.98],
        [0, 1.01],
      ]
    : [
        [0, -0.12],
        [0.94, -0.078],
        [1, -0.018],
        [0.995, 0.053],
        [0.67, 0.225],
        [0.33, 0.54],
        [0, 1],
      ];
  let geo = new T.LatheGeometry(
      profile.map(([rad, v]) => new T.Vector2(rad * r, v * h)),
      56,
    ),
    p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let a = (TAU * Math.floor(i / profile.length)) / 56,
      b = sin(a * 7 + phase) * 0.061 + cos(a * 11 + phase) * 0.028;
    let k = profile[i % profile.length][0],
      d = 1 + k * b;
    p.setXYZ(i, p.getX(i) * d, p.getY(i) - r * k * k * (b * 1.46 + 0.073 * cos(3 * a + phase)), p.getZ(i) * d);
  }
  geo.computeVertexNormals();
  mesh(g, geo, c, 0, y, 0);
}
function tree(x, y, z, H, wide, decorated = false, tip = 0) {
  let g = pivot(island, x, y, z),
    lean = group(g);
  lean.rotation.z = tip;
  shade(island, x, y + 0.03, z, wide * 2.2, wide * 1.86, 0.56);
  cyl(lean, 0x673123, 0, H * 0.14, 0, 0.08, 0.108, H * 0.28);
  let tiers = decorated ? 5 : 4;
  for (let j = 0; j < tiers; j++) {
    const t = j / (tiers - 1),
      r = wide * (1 - 0.636 * t),
      yy = H * (0.13 + t * 0.615),
      h = H * (0.4 - 0.14 * t);
    let p = range(0, 6);
    bough(lean, j % 2 ? fir : mat(0x063f40, 'wool'), yy, r, h, p, false);
    bough(lean, snow, yy + h * (decorated ? 0.122 : 0.076), r * (decorated ? 0.9 : 0.984), h * 0.887, p, true);
    if (decorated) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        let a = PI * (i / 24 - 0.5);
        pts.push([r * 1.029 * sin(a), yy + 0.03 + 0.055 * cos(5 * a + j * 1.82), r * 1.029 * cos(a)]);
      }
      garland(lean, pts, Math.round(11 - 6 * t), [warm, warm, mat(0xff6453, 'lit'), warm], 0.77);
      for (let i = 0; i < 5 - t * 3; i++) {
        const a = -1.49 + ((i + 0.3 + (j % 2) * 0.34) * 3) / (5 - t * 3);
        let color = [red, gold, mat(0x00b9c6, 'gloss'), red][(i + j) % 4];
        let bx = r * 0.781 * sin(a),
          bz = r * 0.781 * cos(a);
        ball(lean, color, bx, yy + 0.173, bz, 0.078 - 0.018 * t);
        cyl(lean, gold, bx, yy + 0.25 - 0.018 * t, bz, 0.024, 0.024, 0.036, 8);
      }
    }
  }
  if (decorated) {
    star(lean, gold, 0, H + 0.106, 0, 0.232);
    star(lean, warm, 0, H + 0.106, 0.035, 0.188);
    halo(lean, 0xff9327, 0, H + 0.106, 0.093, 1.06, 0.82);
  }
  flutters.push({ g, phase: range(0, 6), amt: decorated ? 0.64 : 1 });
  return g;
}
for (let p of [
  [-1.61, -1.48, -1.44, 2.32, 0.483],
  [-1.167, -1.44, -1.87, 2.61, 0.526],
  [-0.83, -1.34, -2.11, 1.933, 0.45],
  [-2.085, -1.43, -0.76, 1.69, 0.49],
  [0.67, -1.324, -2.22, 2.15, 0.544],
  [1.134, -1.46, -1.884, 2.38, 0.51],
  [1.86, -1.41, -1.23, 1.99, 0.485],
  [2.256, -1.492, -0.582, 1.33, 0.389],
  [-2.296, -1.587, 0.293, 1.157, 0.369],
  [1.526, -1.365, -0.317, 2.56, 0.683, true, -0.043],
])
  tree(...p);

function windowPane(g, x, y, z, w, h) {
  box(g, 0x662928, x, y, z, w + 0.134, h + 0.123, 0.089, 0.025);
  box(g, cream, x, y, z + 0.052, w + 0.083, h + 0.07, 0.083, 0.018);
  box(g, warm, x, y, z + 0.102, w, h, 0.033, 0.016);
  box(g, 0x944429, x, y, z + 0.129, 0.032, h, 0.024);
  box(g, 0x944429, x, y + 0.015, z + 0.13, w, 0.028, 0.026);
  box(g, snow, x, y - h / 2 - 0.054, z + 0.086, w + 0.17, 0.071, 0.152, 0.03);
  halo(g, 0xff8f20, x, y, z + 0.148, w * 2.3, 0.49);
}
function wreath(g, x, y, z, r) {
  let q = group(g, x, y, z);
  ring(q, fir, 0, 0, 0, r, r * 0.31, 24).rotation.x = 0;
  for (let j = 0; j < 12; j++) {
    let a = (j * TAU) / 12;
    ball(q, 0x188054, sin(a) * r, cos(a) * r, 0.021, r * 0.31, r * 0.33, r * 0.32, 8);
    if (j % 2) ball(q, j % 3 ? red : gold, sin(a) * r, cos(a) * r, 0.052, r * 0.137);
  }
  for (let s of [-1, 1]) ball(q, red, s * r * 0.281, r, 0.06, r * 0.34, r * 0.205, r * 0.18).rotation.z = s * 0.44;
  ball(q, red, 0, r, 0.084, r * 0.18);
}
const cabin = group(staticTown, -1.415, -1.366, -0.292);
cabin.rotation.y = 0.345;
box(cabin, 0x992833, 0, 0.48, 0, 1.215, 0.964, 1.038, 0.047);
for (let i = 0; i < 8; i++) {
  box(cabin, 0xb5332b, 0, 0.076 + i * 0.117, 0, 1.23, 0.101, 1.051, 0.015);
}
cut(
  cabin,
  0x963122,
  [
    [-0.603, 0.93],
    [0.603, 0.93],
    [0, 1.773],
  ],
  1.02,
  0.011,
);
for (let s of [-1, 1]) {
  box(cabin, cream, 0.557 * s, 0.513, 0.541, 0.079, 1.02, 0.061, 0.012);
  let roof = group(cabin, 0.37 * s, 1.322, 0);
  roof.rotation.z = -s * 0.942;
  box(roof, 0x672331, 0, 0, 0, 1.324, 0.194, 1.404, 0.037);
  box(roof, cream, 0, -0.006, 0.701, 1.324, 0.098, 0.073, 0.028);
  box(roof, snow, 0, 0.158, 0, 1.422, 0.232, 1.498, 0.102);
  for (let i = 0; i < 8; i++) {
    ball(roof, snow, s * 0.619, 0.116, (i - 3.5) * 0.177, 0.129, range(0.08, 0.167), 0.127);
    ball(roof, snow, (i - 3.5) * 0.17, 0.126, 0.647, 0.144, range(0.074, 0.178), 0.12);
  }
  for (let j = 0; j < 5; j++) bulb(roof, (j - 2) * 0.249, -0.06, 0.768, j % 2 ? amber : warm, 0.033, 0.24);
}
box(cabin, snow, 0, 1.94, 0, 0.308, 0.152, 1.439, 0.068);
box(cabin, 0x8d3331, -0.407, 1.636, -0.254, 0.268, 0.85, 0.285, 0.018);
box(cabin, cream, -0.407, 2.026, -0.254, 0.341, 0.105, 0.346, 0.021);
box(cabin, snow, -0.407, 2.097, -0.254, 0.397, 0.119, 0.416, 0.052);
const smoke = [];
for (let i = 0; i < 13; i++) {
  let o = new T.Sprite(
    new T.SpriteMaterial({ color: 0xc8e5f7, map: aoMap, transparent: true, depthWrite: false }),
  );
  island.add(o);
  smoke.push(o);
}
box(cabin, cream, 0.202, 0.376, 0.551, 0.46, 0.76, 0.071, 0.039);
box(cabin, 0x075258, 0.202, 0.352, 0.602, 0.371, 0.701, 0.047, 0.033);
wreath(cabin, 0.202, 0.489, 0.643, 0.093);
ball(cabin, gold, 0.316, 0.292, 0.658, 0.036);
windowPane(cabin, -0.29, 0.503, 0.533, 0.253, 0.354);
let sideWin = group(cabin, -0.612, 0.512, 0.081);
sideWin.rotation.y = -PI / 2;
windowPane(sideWin, 0, 0, 0, 0.452, 0.441);
for (let j = 0; j < 2; j++)
  box(cabin, j ? snow : 0x763827, 0.202, 0.037 - j * 0.039, 0.728, 0.556, 0.119, 0.366, 0.045);
ball(cabin, cream, 0, 1.239, 0.555, 0.225, 0.225, 0.05);
ball(cabin, warm, 0, 1.239, 0.59, 0.183, 0.183, 0.036);
for (let j = 0; j < 2; j++) box(cabin, 0x904129, 0, 1.239, 0.628, 0.348, 0.03, 0.031).rotation.z = (j * PI) / 2;
halo(cabin, 0xff831f, 0, 1.239, 0.66, 0.736, 0.66);
light(island, 0xff9c36, 1.44, 1.96, -1.326, -0.732, 0.735);
light(island, 0xffb640, 1.26, 1.968, 1.25, -0.619, 0.655);

function candy(g, x, y, z, h, dir) {
  let q = pivot(g, x, y, z);
  q.rotation.y = dir;
  let points = [
    [0, 0, 0],
    [0, h * 0.56, 0],
    [0, h * 0.81, 0],
    [h * 0.04, h * 0.939, 0],
    [h * 0.16, h, 0],
    [h * 0.267, h * 0.97, 0],
    [h * 0.327, h * 0.881, 0],
    [h * 0.327, h * 0.784, 0],
  ];
  let curve = new T.CatmullRomCurve3(points.map((p) => new V(...p)));
  let m = 17;
  for (let i = 0; i < m; i++) {
    let parts = [];
    for (let j = 0; j < 4; j++) parts.push(curve.getPointAt((i + j / 3) / m).toArray());
    path(q, i % 2 ? snow : red, parts, h * 0.061, 5, 10);
  }
  ball(q, red, ...points[7], h * 0.061);
  topple.push({ q, dir: Math.sign(x), tilt: 0.746, delay: range(0, 0.3) });
}
candy(island, -1.961, -1.58, 0.977, 0.704, 0.29);
candy(island, 2.057, -1.585, 0.816, 0.871, 2.83);
function gift(g, x, y, z, s, c, t, r) {
  let p = pivot(g, x, y, z),
    q = group(p);
  q.rotation.y = r;
  box(q, c, 0, s * 0.464, 0, s, s * 0.921, s, 0.034);
  box(q, c, 0, s * 0.837, 0, s * 1.088, s * 0.206, s * 1.083, 0.023);
  for (let j = 0; j < 2; j++) {
    box(q, t, 0, s * 0.475, 0, s * 0.187, s * 0.961, s * 1.103, 0.009).rotation.y = (j * PI) / 2;
    let a = ring(q, t, (j - 0.5) * s * 0.329, 1.035 * s, 0, s * 0.147, s * 0.038, 18);
    a.rotation.set(0, 0, (j - 0.5) * 1.1);
    a.scale.set(1.28, 0.62, 1);
  }
  shade(g, x, y + 0.016, z, s * 1.89, s * 1.63);
  parcels.push({ p, x, y, z, s, delay: range(0, 0.24) });
}
gift(island, 1.659, -1.44, 0.527, 0.392, red, gold, -0.34);
gift(island, 1.223, -1.466, 0.466, 0.344, gold, red, 0.215);
gift(island, 1.894, -1.473, 0.211, 0.313, 0x058078, cream, 0.22);
gift(island, -1.78, -1.485, 0.67, 0.388, 0x0a7881, gold, -0.36);
function lantern(x, y, z) {
  let q = pivot(island, x, y, z);
  cyl(q, dark, 0, 0.49, 0, 0.029, 0.052, 0.942, 16);
  cyl(q, dark, 0, 0.143, 0, 0.065, 0.109, 0.274, 16);
  for (let yy of [0.137, 0.298, 0.817]) ring(q, gold, 0, yy, 0, yy === 0.137 ? 0.086 : 0.048, 0.013, 16);
  cyl(q, dark, 0, 0.919, 0, 0.157, 0.052, 0.119, 6);
  cyl(q, warm, 0, 1.106, 0, 0.16, 0.126, 0.267, 6);
  for (let i = 0; i < 6; i++) {
    let a = (i * PI) / 3;
    stick(q, dark, [0.125 * sin(a), 0.965, 0.125 * cos(a)], [0.167 * sin(a), 1.25, 0.167 * cos(a)], 0.014);
  }
  cyl(q, dark, 0, 1.276, 0, 0.055, 0.218, 0.137, 6);
  ball(q, snow, 0, 1.316, 0, 0.194, 0.068, 0.194);
  ball(q, gold, 0, 1.395, 0, 0.041);
  halo(q, 0xff8c16, 0, 1.097, 0.139, 0.976, 0.76);
  topple.push({ q, dir: Math.sign(x), tilt: x > 0 ? 1.276 : 0.466, delay: 0.093 });
}
lantern(-0.588, -1.394, 0.319);
lantern(2.177, -1.403, 0.24);
bake(island);
