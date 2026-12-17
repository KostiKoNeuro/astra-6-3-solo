'use strict';
const stage = pivot(globe, 0.06, -1.069, -0.916),
  shows = [];
function landmark(tint) {
  const g = pivot(stage);
  shows.push({ g, tint: new V(...tint), tick: () => {} });
  g.visible = shows.length === 1;
  return g;
}
function motion(g, f) {
  bake(g);
  shows[shows.length - 1].tick = f;
}
function porthole(g, x, y, z, r, lit = true) {
  ball(g, brass, x, y, z, r, r, 0.077);
  ball(g, lit ? warm : dark, x, y, z + 0.043, r * 0.868, r * 0.868, 0.06);
  ring(g, gold, x, y, z + 0.074, r * 0.865, r * 0.107, 36).rotation.x = 0;
  if (lit) {
    box(g, 0x8c4321, x, y, z + 0.107, 0.031, r * 1.67, 0.022);
    box(g, 0x8c4321, x, y, z + 0.108, r * 1.67, 0.031, 0.022);
    halo(g, 0xff9121, x, y, z + 0.151, r * 4, 0.6);
  }
}
function flag(g, x, y, z, h) {
  cyl(g, gold, x, y + h / 2, z, 0.017, 0.019, h, 14);
  ball(g, gold, x, y + h, z, 0.047);
  const f = pivot(g, x, y + h - 0.045, z);
  cut(
    f,
    red,
    [
      [0, 0],
      [0.173, 0.018],
      [0.473, -0.031],
      [0.358, -0.106],
      [0.461, -0.2],
      [0.193, -0.153],
      [0, -0.182],
    ],
    0.021,
    0.008,
  );
  star(f, cream, 0.134, -0.069, 0.017, 0.05);
  return f;
}
function makeLighthouse() {
  const g = landmark([0.09, 0.637, 0.65]);
  const base = group(g);
  cyl(base, 0x1d364b, 0, 0.165, 0, 0.646, 0.732, 0.396, 64);
  ring(base, brass, 0, 0.33, 0, 0.63, 0.049);
  ring(base, snow, 0, 0.318, 0, 0.636, 0.051);
  for (let i = 0; i < 7; i++) {
    let low = 0.342 + i * 0.299,
      high = low + 0.299,
      top = 0.637 - 0.111 * (high - 0.342),
      bottom = top + 0.0332;
    let geo = new T.CylinderGeometry(top, bottom, 0.299, 80, 2, true),
      p = geo.attributes.position;
    for (let j = 0; j < p.count; j++) {
      let y = (p.getY(j) + 0.1495) / 0.299;
      let d = p.getX(j) * 0.45 * ((i === 0 ? y : 1) * (i === 6 ? 1 - y : 1));
      p.setXYZ(
        j,
        p.getX(j) * (1 - (0.111 * d) / (bottom - 0.0332 * y)),
        p.getY(j) + d,
        p.getZ(j) * (1 - (0.111 * d) / (bottom - 0.0332 * y)),
      );
    }
    mesh(base, geo, i % 2 ? mat(0xe61930, 'gloss') : mat(0xfff0cc), 0, (high + low) * 0.5, 0);
  }
  for (let [y, r, a] of [
    [1.31, 0.153, 0.311],
    [1.965, 0.126, -0.399],
  ]) {
    let p = group(base);
    p.rotation.y = a;
    porthole(p, 0, y, 0.64 - (y - 0.342) * 0.111, r);
  }
  box(base, cream, -0.068, 0.49, 0.599, 0.431, 0.781, 0.131, 0.063);
  ball(base, cream, -0.068, 0.868, 0.599, 0.216, 0.179, 0.062);
  box(base, 0x06404a, -0.068, 0.453, 0.659, 0.338, 0.755, 0.07, 0.032);
  ball(base, 0x06404a, -0.068, 0.815, 0.655, 0.17, 0.167, 0.042);
  wreath(base, -0.068, 0.709, 0.708, 0.099);
  ball(base, gold, 0.046, 0.448, 0.709, 0.029);
  for (let j = 0; j < 3; j++) {
    box(base, 0x59363a, -0.068, 0.045 - j * 0.109, 0.78 + 0.142 * j, 0.562 + j * 0.074, 0.14, 0.217, 0.018);
    box(base, snow, -0.068, 0.117 - j * 0.109, 0.797 + 0.142 * j, 0.592 + j * 0.074, 0.056, 0.247, 0.022);
  }
  cyl(g, dark, 0, 2.459, 0, 0.67, 0.404, 0.187, 64);
  for (let [r, y, m, w] of [
    [0.41, 2.35, brass, 0.026],
    [0.664, 2.519, brass, 0.038],
    [0.66, 2.568, snow, 0.041],
    [0.657, 2.815, gold, 0.024],
    [0.418, 2.659, gold, 0.027],
  ])
    ring(g, m, 0, y, 0, r, w, 64);
  for (let i = 0; i < 18; i++) {
    let a = ((i + 0.5) * TAU) / 18,
      x = 0.654 * sin(a),
      z = 0.654 * cos(a);
    cyl(g, dark, x, 2.684, z, 0.014, 0.017, 0.261, 10);
    if (i % 2) bulb(g, x, 2.519, z, warm, 0.037, 0.311);
  }
  cyl(g, dark, 0, 2.678, 0, 0.416, 0.45, 0.19, 36);
  cyl(g, amber, 0, 2.997, 0, 0.363, 0.371, 0.508, 32);
  for (let i = 0; i < 8; i++) {
    let a = ((i + 0.5) * TAU) / 8;
    cyl(g, 0x43192a, 0.413 * sin(a), 2.991, 0.413 * cos(a), 0.03, 0.036, 0.59, 12);
  }
  ball(g, white, 0, 3, 0.022, 0.388, 0.261, 0.385, 36);
  const glow = halo(g, 0xff942a, 0, 3, 0.406, 2.18, 0.88);
  const core = halo(g, 0xffce57, 0, 3, 0.416, 1.057, 0.91);
  lathe(g, red, [
    [0, 3.21],
    [0.528, 3.21],
    [0.567, 3.244],
    [0.567, 3.277],
    [0.506, 3.298],
    [0.377, 3.428],
    [0.129, 3.566],
    [0.046, 3.597],
    [0, 3.6],
  ]);
  ring(g, gold, 0, 3.227, 0, 0.542, 0.032);
  lathe(g, snow, [
    [0.134, 3.425],
    [0.376, 3.4],
    [0.422, 3.417],
    [0.393, 3.474],
    [0.307, 3.527],
    [0.136, 3.603],
    [0, 3.627],
  ]);
  ball(g, gold, 0, 3.657, 0, 0.094);
  let pennant = flag(g, 0, 3.644, 0, 0.372);
  const beam = pivot(g, 0, 3, 0);
  for (let s of [-1, 1]) {
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;void main(){
        float f=abs(v.y-.5)*2./(.21+v.x*.855);
        gl_FragColor=vec4(1.,.706,.294,(1.-smoothstep(.22,1.,f))*(1.-smoothstep(0.,1.,v.x))*.408);
      }`,
    });
    const plane = mesh(beam, new T.PlaneGeometry(2.44, 1.081), m, s * 1.24, 0.003, 0);
    plane.rotation.y = s < 0 ? PI : 0;
    plane.rotation.z = 0.048;
    plane.renderOrder = 2;
  }
  motion(g, (t, e) => {
    beam.rotation.y = sin(t * 0.801) * 0.959;
    core.material.opacity = 0.78 + 0.173 * sin(t * 4.3);
    glow.material.opacity = 0.86 + 0.15 * sin(t * 3);
    pennant.rotation.y = 0.19 + 0.33 * sin(t * 4.12) + e * 0.63 * sin(t * 14);
    pennant.rotation.z = 0.074 * sin(t * 5.3);
  });
}
makeLighthouse();
function makeSnowman() {
  const g = landmark([0.82, 0.327, 0.846]);
  ball(g, snow, 0, 0.398, 0, 0.887, 0.817, 0.85, 40);
  const body = pivot(g, 0, 0.747, 0);
  ball(body, snow, 0, 0.53, 0, 0.753, 0.802, 0.734, 40);
  for (let j = 0; j < 3; j++) {
    ball(body, coal, 0, 0.77 - j * 0.267, 0.73 - 0.033 * abs(1 - j), 0.081, 0.082, 0.053);
    ball(body, gold, -0.019, 0.797 - j * 0.267, 0.775 - 0.033 * abs(1 - j), 0.014);
  }
  let face = pivot(body, 0, 1.708, 0.028);
  ball(face, snow, 0, 0, 0, 0.773, 0.716, 0.742, 48);
  let blinkers = [];
  for (let s of [-1, 1]) {
    blinkers.push(eyes(face, 0.271 * s, 0.072, 0.687, 0.082));
    ball(face, blush, 0.425 * s, -0.093, 0.618, 0.12, 0.062, 0.023).rotation.y = s * 0.695;
    for (let i = 0; i < 3; i++) {
      let y = -0.176 - i * 0.079,
        x = [0.307, 0.221, 0.124][i] * s;
      ball(face, coal, x, y, 0.663, 0.033);
    }
  }
  ball(face, coal, 0, -0.344, 0.65, 0.034);
  const nose = cyl(face, 0xff650f, -0.101, -0.012, 0.917, 0.025, 0.126, 0.51, 24);
  nose.rotation.z = 0.436;
  nose.rotation.x = 1.515;
  for (let j = 0; j < 2; j++)
    ring(face, 0xd85a14, -0.062 - 0.036 * j, -0.017, 0.831 + j * 0.078, 0.103 - 0.019 * j, 0.012, 24).rotation.set(
      1.456,
      0,
      0.41,
    );
  const hat = group(face, 0.057, 0.552, 0);
  hat.rotation.z = -0.162;
  cyl(hat, plumage, 0, 0.39, 0, 0.557, 0.481, 0.759, 48);
  cyl(hat, plumage, 0, 0.018, 0, 0.854, 0.861, 0.123, 64);
  ring(hat, dark, 0, 0.018, 0, 0.846, 0.054);
  ring(hat, snow, 0, 0.077, 0, 0.79, 0.052);
  cyl(hat, knit[0], 0, 0.198, 0, 0.516, 0.514, 0.207, 48);
  ring(hat, gold, 0, 0.291, 0, 0.515, 0.021);
  ball(hat, snow, 0, 0.779, 0, 0.57, 0.081, 0.576, 32);
  for (let i = 0; i < 2; i++)
    ball(hat, fir, 0.269 + i * 0.214, 0.318, 0.427, 0.16, 0.072, 0.061).rotation.z = 0.75 - i * 1.2;
  for (let i = 0; i < 3; i++)
    ball(hat, red, 0.363 + 0.054 * sin(i * 2.094), 0.245 + 0.055 * cos(i * 2.094), 0.482, 0.061);
  const tail = pivot(body, -0.239, 0.985, 0.7);
  box(tail, knit[0], 0, -0.313, 0, 0.23, 0.728, 0.119, 0.048);
  for (let yy of [-0.476, -0.574]) box(tail, cream, 0, yy, 0.002, 0.231, 0.058, 0.121, 0.015);
  for (let i = 0; i < 5; i++) cyl(tail, knit[0], (i - 2) * 0.043, -0.72, 0, 0.021, 0.015, 0.134, 8);
  for (let j = 0; j < 2; j++) ring(body, knit[0], 0, 1.056 + j * 0.114, 0, 0.586, 0.129).rotation.x += 0.099;
  ring(body, cream, 0, 1.111, 0, 0.709, 0.019).rotation.x += 0.097;
  const arms = [];
  for (let s of [-1, 1]) {
    let arm = pivot(body, s * 0.568, 0.704, 0);
    arms.push(arm);
    let m = group(arm);
    m.scale.x = s;
    path(
      m,
      0x6b3120,
      [
        [0, 0, 0],
        [0.222, 0.16, 0.04],
        [0.364, 0.217, 0.121],
        [0.521, 0.571, 0.202],
      ],
      0.054,
    );
    let hand = group(m, 0.521, 0.571, 0.2);
    hand.rotation.z = -0.296;
    cyl(hand, bib, 0, 0, 0, 0.158, 0.154, 0.116, 20);
    ball(hand, knit[0], 0, 0.181, 0, 0.164, 0.217, 0.139);
    ball(hand, knit[0], -0.151, 0.124, 0, 0.082, 0.118, 0.098).rotation.z = 0.674;
    star(hand, cream, 0, 0.191, 0.139, 0.062, 6);
  }
  motion(g, (t, e) => {
    body.rotation.z = 0.045 * sin(t * 2.4);
    face.rotation.y = 0.36 * sin(t * 1.682) - 0.156;
    face.rotation.z = 0.097 * sin(t * 2.44);
    tail.rotation.z = -0.186 + 0.165 * sin(t * 3.4);
    arms[0].rotation.z = 0.123 + 0.186 * cos(t * 3.8);
    arms[1].rotation.z = 0.34 + 0.45 * sin(t * 6.66);
    for (let b of blinkers) b.scale.y = 1 - 0.949 * pow(max(0, sin(t * 1.9)), 360);
  });
}
function peppermint(g, x, y, z, r) {
  const o = group(g, x, y, z);
  ball(o, cream, 0, 0, -0.01, r, r, 0.066);
  for (let i = 0; i < 7; i++) {
    let a = (i * TAU) / 7,
      pts = [];
    for (let j = 0; j <= 10; j++) {
      let f = j / 10,
        t = a + f * 0.869;
      pts.push([r * f * sin(t), r * f * cos(t)]);
    }
    for (let j = 10; j >= 0; j--) {
      let f = j / 10,
        t = a + f * 0.869 + 0.47;
      pts.push([r * f * sin(t), r * f * cos(t)]);
    }
    cut(o, red, pts, 0.023, 0, 0, 0, 0.057);
  }
  ring(o, cream, 0, 0, 0.037, r, 0.021, 40).rotation.x = 0;
}
function makeMill() {
  const g = landmark([0.19, 0.932, 0.5]),
    cake = mat(0xa94f21, 'wool'),
    icing = mat(0xffedcc, 'wool');
  const wall = cyl(g, cake, 0, 1.055, 0, 0.59, 0.819, 2.29, 10);
  wall.rotation.y = PI / 10;
  for (let i = 0; i < 10; i++) {
    let a = ((i + 0.5) * TAU) / 10;
    stick(g, icing, [0.813 * sin(a), 0.066, 0.813 * cos(a)], [0.582 * sin(a), 2.201, 0.582 * cos(a)], 0.038);
  }
  ring(g, icing, 0, 0.208, 0, 0.788, 0.063);
  ring(g, icing, 0, 1.385, 0, 0.665, 0.075);
  ring(g, 0x7e1920, 0, 1.824, 0, 0.664, 0.067);
  for (let i = 0; i < 20; i++) {
    const a = (i * TAU) / 20;
    ball(g, [knit[0], knit[1], knit[2]][i % 3], 0.666 * sin(a), 1.449, 0.666 * cos(a), 0.068, 0.09, 0.068, 12);
    ball(g, icing, 0.646 * sin(a), 1.843, 0.646 * cos(a), 0.136, 0.098, 0.141, 14);
  }
  windowPane(g, 0, 0.654, 0.71, 0.282, 0.464);
  for (let s of [-1, 1]) {
    let w = group(g);
    w.rotation.y = s * 0.634;
    windowPane(w, 0, 0.831, 0.7, 0.237, 0.318);
  }
  lathe(g, red, [
    [0, 2.105],
    [0.853, 2.11],
    [0.88, 2.205],
    [0.472, 2.789],
    [0.135, 3.28],
    [0, 3.38],
  ]);
  for (let j = 0; j < 4; j++) {
    bough(g, icing, 2.23 + j * 0.317, 0.87 - j * 0.213, 0.424, j * 4, true);
    if (j < 3) ring(g, red, 0, 2.37 + j * 0.315, 0, 0.73 - 0.213 * j, 0.066);
  }
  const cap = flag(g, 0, 3.28, 0, 0.553);
  const sails = pivot(g, 0, 2.237, 0.929);
  cyl(g, brass, 0, 2.237, 0.68, 0.135, 0.135, 0.676, 16).rotation.x = PI / 2;
  for (let j = 0; j < 4; j++) {
    const blade = group(sails);
    blade.rotation.z = j * PI * 0.5;
    box(blade, brass, 0, 0.771, 0, 0.074, 1.433, 0.103, 0.029);
    cut(
      blade,
      mat(0xe12933),
      [
        [-0.086, 0.41],
        [-0.083, 1.421],
        [0.248, 1.387],
        [0.117, 0.54],
      ],
      0.079,
      0.027,
      0.005,
      0,
      0.018,
    );
    for (let s = 0; s < 2; s++) {
      stick(blade, icing, [-0.092 + s * 0.205, 0.42, 0.081], [-0.092 + s * 0.35, 1.42 - s * 0.039, 0.081], 0.029);
    }
    for (let i = 0; i < 5; i++) {
      let y = 0.546 + 0.21 * i;
      stick(blade, icing, [-0.089, y, 0.079], [0.137 + 0.03 * i, y - 0.04, 0.079], 0.024);
    }
    bulb(blade, -0.016, 1.466, 0.051, warm, 0.048, 0.317);
  }
  peppermint(sails, 0, 0, 0.14, 0.281);
  motion(g, (t, e) => {
    sails.rotation.z = -t * 0.681 + 0.56;
    cap.rotation.y = 0.378 * sin(4 * t);
  });
}
function makeRocket() {
  const g = landmark([0.836, 0.152, 0.514]),
    hull = pivot(g, 0, 0.19, 0),
    teal = mat(0x07b3ba, 'gloss');
  let fire = pivot(hull, 0, 0.534, 0);
  cyl(fire, amber, 0, -0.448, 0, 0.323, 0, 0.902, 24);
  for (let i = 0; i < 6; i++) {
    let a = (i * TAU) / 6;
    ball(fire, warm, 0.221 * sin(a), -0.23, 0.221 * cos(a), 0.094, 0.426, 0.094);
  }
  halo(fire, 0xff8b22, 0, -0.242, 0.331, 1.82, 0.92);
  cyl(hull, dark, 0, 0.581, 0, 0.331, 0.481, 0.336, 48);
  ring(hull, gold, 0, 0.431, 0, 0.453, 0.044);
  lathe(hull, teal, [
    [0, 0.638],
    [0.36, 0.638],
    [0.413, 0.672],
    [0.554, 0.958],
    [0.678, 1.411],
    [0.729, 1.799],
    [0.714, 2.187],
    [0.602, 2.547],
    [0.479, 2.713],
    [0, 2.713],
  ]);
  ring(hull, cream, 0, 1.074, 0, 0.58, 0.062);
  ring(hull, cream, 0, 1.251, 0, 0.634, 0.034);
  lathe(hull, red, [
    [0, 2.526],
    [0.597, 2.526],
    [0.616, 2.575],
    [0.544, 2.772],
    [0.394, 3.005],
    [0.229, 3.188],
    [0.077, 3.293],
    [0, 3.301],
  ]);
  ring(hull, gold, 0, 2.546, 0, 0.601, 0.038);
  cyl(hull, gold, 0, 3.365, 0, 0.014, 0.021, 0.229);
  ball(hull, red, 0, 3.524, 0, 0.099);
  bulb(hull, 0, 3.6, 0, warm, 0.038, 0.54);
  for (let s of [-1, 1]) {
    const fin = group(hull);
    fin.scale.x = s;
    cut(
      fin,
      red,
      [
        [0.46, 1.52],
        [0.813, 1.315],
        [1.058, 0.74],
        [1.03, 0.281],
        [0.887, 0.291],
        [0.715, 0.773],
        [0.317, 0.892],
      ],
      0.173,
      0.069,
    );
    ring(fin, gold, 0.965, 0.269, 0, 0.099, 0.032);
    ball(fin, brass, 0.965, 0.19, 0, 0.107, 0.132, 0.112);
  }
  porthole(hull, 0, 1.914, 0.679, 0.475, false);
  for (let i = 0; i < 12; i++) {
    let a = (TAU * i) / 12;
    ball(hull, cream, 0.438 * sin(a), 1.914 + 0.438 * cos(a), 0.784, 0.025);
  }
  let pilot = pivot(hull, 0, 1.867, 0.84);
  ball(pilot, plumage, 0, 0, 0, 0.313, 0.321, 0.278, 32);
  for (let s of [-1, 1]) {
    ball(pilot, bib, s * 0.097, -0.035, 0.161, 0.154, 0.184, 0.119);
    eyes(pilot, s * 0.103, -0.017, 0.268, 0.039);
    ball(pilot, red, s * 0.286, 0.018, 0, 0.092, 0.127, 0.11);
  }
  ball(pilot, beak, 0, -0.079, 0.286, 0.091, 0.046, 0.062);
  ball(pilot, bib, 0, -0.128, 0.148, 0.187, 0.124, 0.109);
  path(
    pilot,
    gold,
    [
      [-0.303, 0.025, 0],
      [-0.237, 0.226, 0],
      [0, 0.33, 0],
      [0.236, 0.226, 0],
      [0.303, 0.025, 0],
    ],
    0.034,
  );
  star(hull, gold, 0, 1.371, 0.692, 0.076);
  for (let s of [-1, 1]) star(hull, cream, s * 0.226, 1.394, 0.645, 0.053);
  motion(g, (t, e) => {
    hull.position.y = 0.267 + 0.122 * cos(t * 3);
    hull.rotation.z = 0.055 * sin(t * 2.3);
    pilot.rotation.y = 0.438 * sin(t * 2.78);
    pilot.rotation.z = 0.146 * cos(t * 2.19);
    fire.scale.y = 0.86 + 0.109 * sin(t * 21.7) + 0.074 * sin(t * 37);
  });
}
function makeBox() {
  const g = landmark([0.89, 0.542, 0.096]),
    o = group(g),
    fur = mat(0xbc612d, 'wool'),
    soft = mat(0xffd5a2, 'wool');
  box(o, knit[0], 0, 0.546, 0, 1.62, 1.219, 1.442, 0.088);
  box(o, gold, 0, 0.539, 0, 0.272, 1.243, 1.469, 0.024);
  box(o, gold, 0, 0.541, 0, 1.635, 1.224, 0.247, 0.022);
  for (let s of [-1, 1])
    for (let j = 0; j < 3; j++) {
      star(o, cream, s * (0.493 + 0.087 * sin(j * 3 + 1)), 0.231 + j * 0.33, 0.731, 0.091, 6);
    }
  const lid = group(g, 0, 1.104, -0.694);
  lid.rotation.x = -1.91;
  box(lid, red, 0, 0.055, 0.704, 1.781, 0.303, 1.585, 0.062);
  box(lid, gold, 0, 0.055, 0.704, 0.321, 0.315, 1.619, 0.022);
  let bear = pivot(g, 0, 1.076, 0.079),
    head = pivot(bear, 0, 1.065, 0);
  ball(bear, fur, 0, 0.222, 0, 0.641, 0.756, 0.543, 36);
  ball(bear, soft, 0, 0.285, 0.239, 0.446, 0.497, 0.345);
  ball(head, fur, 0, 0, 0, 0.824, 0.73, 0.694, 44);
  ball(head, soft, 0, -0.159, 0.619, 0.374, 0.268, 0.181, 28);
  ball(head, coal, 0, -0.064, 0.787, 0.133, 0.087, 0.061, 20);
  const paws = [];
  for (let s of [-1, 1]) {
    ball(head, fur, 0.655 * s, 0.437, 0, 0.293, 0.295, 0.178, 24);
    ball(head, 0x763521, 0.655 * s, 0.437, 0.089, 0.186, 0.19, 0.126, 24);
    eyes(head, 0.297 * s, 0.071, 0.652, 0.069);
    ball(head, blush, 0.491 * s, -0.094, 0.55, 0.093, 0.051, 0.031).rotation.y = s * 0.54;
    path(
      head,
      0x5c1d23,
      [
        [0, -0.109, 0.796],
        [0, -0.221, 0.794],
        [s * 0.114, -0.259, 0.784],
        [s * 0.156, -0.2, 0.787],
      ],
      0.017,
      18,
    );
    let arm = pivot(bear, s * 0.499, 0.316, 0.088);
    paws.push(arm);
    ball(arm, fur, s * 0.334, 0, 0.213, 0.468, 0.224, 0.216, 24);
    ball(arm, fur, s * 0.696, 0, 0.24, 0.233, 0.26, 0.21, 24);
    ball(arm, soft, s * 0.715, 0, 0.393, 0.162, 0.158, 0.068);
    for (let j = -1; j <= 1; j++) ball(arm, soft, s * (0.85 + 0.026 * (1 - abs(j))), 0.116 * j, 0.372, 0.047);
    ball(bear, knit[1], 0.185 * s, 0.527, 0.567, 0.219, 0.143, 0.083).rotation.z = 0.15 * s;
  }
  ball(bear, gold, 0, 0.534, 0.631, 0.117);
  let santa = group(head, -0.021, 0.492, 0.023);
  santa.rotation.z = -0.134;
  ring(santa, snow, 0, 0, 0, 0.576, 0.126).scale.y = 0.926;
  lathe(santa, red, [
    [0, 0],
    [0.596, 0],
    [0.565, 0.173],
    [0.461, 0.364],
    [0.292, 0.588],
    [0.154, 0.723],
    [0, 0.769],
  ]);
  ball(santa, snow, 0, 0.805, 0, 0.161);
  motion(g, (t, e) => {
    bear.position.y = 1.153 + 0.084 * sin(t * 3.39);
    head.rotation.z = 0.148 * sin(t * 2.472);
    head.rotation.y = 0.196 * cos(t * 1.61);
    paws.forEach((p, i) => (p.rotation.z = (i ? 1 : -1) * (0.489 + 0.496 * cos(t * 6 + i * 1.973))));
    lid.rotation.x = -1.951 + 0.059 * cos(t * 3.39);
  });
}
makeSnowman();
makeMill();
makeRocket();
makeBox();
function makeKeeper() {
  const g = landmark([0.156, 0.86, 0.731]);
  ball(g, plumage, 0, 1.026, -0.004, 1.15, 1.312, 0.695, 40);
  ball(g, bib, 0, 0.948, 0.203, 0.986, 1.118, 0.584, 36);
  const face = pivot(g, 0, 2.452, 0);
  ball(face, plumage, 0, 0, 0, 1.117, 1.001, 0.921, 44);
  ball(face, bib, 0, -0.25, 0.535, 0.91, 0.556, 0.424, 36);
  const eyesOpen = [],
    arms = [];
  for (let s of [-1, 1]) {
    ball(face, bib, s * 0.383, -0.02, 0.554, 0.539, 0.588, 0.385, 32);
    eyesOpen.push(eyes(face, s * 0.409, 0.055, 0.915, 0.141));
    ball(face, blush, s * 0.687, -0.143, 0.839, 0.133, 0.078, 0.031).rotation.y = s * 0.48;
    const arm = pivot(g, 0.84 * s, 1.212, 0.395);
    arms.push(arm);
    ball(arm, plumage, 0.101 * s, -0.037, 0.624, 0.343, 0.432, 0.803, 30).rotation.y = 0.104 * s;
    ball(arm, plumage, 0.043 * s, -0.078, 1.257, 0.289, 0.351, 0.381, 28).rotation.y = -s * 0.347;
  }
  ball(face, beak, 0, -0.192, 0.994, 0.267, 0.129, 0.23, 24);
  ball(face, toes, 0, -0.265, 0.978, 0.215, 0.104, 0.193, 24);
  const hat = cap(face, 0);
  hat.scale.set(3, 2.565, 3.08);
  hat.position.set(0.021, 0.465, 0);
  const tiny = pivot(g, 0, 1.054, 1.778);
  tiny.scale.setScalar(0.258);
  mesh(tiny, orbGeo, sky);
  const skin = mesh(tiny, orbGeo, glassMat);
  skin.renderOrder = 16;
  tiny.add(foot.clone());
  ball(tiny, snow, 0, -1.88, 0, 2.582, 0.49, 2.582, 32);
  const beacon = shows[0].g.clone();
  beacon.visible = true;
  beacon.position.set(0, -1.423, -0.183);
  tiny.add(beacon);
  for (let s of [-1, 1]) {
    let tree = group(tiny, s * 1.373, -1.578, -0.179);
    for (let j = 0; j < 3; j++) {
      cyl(tree, fir, 0, 0.634 + j * 0.599, 0, 0, 0.798 - j * 0.156, 1.41, 12);
      cyl(tree, snow, 0, 0.785 + j * 0.599, 0, 0, 0.737 - j * 0.156, 1.329, 12);
    }
  }
  for (let i = -1; i < 2; i++) {
    ball(tiny, plumage, i, -0.971, 1.12, 0.373, 0.546, 0.347);
    ball(tiny, bib, i, -1.01, 1.233, 0.306, 0.411, 0.318);
    ball(tiny, knit[abs(i)], i, -0.488, 1.129, 0.328, 0.175, 0.328);
    ball(tiny, beak, i, -0.877, 1.542, 0.104);
  }
  const littleSnow = pivot(tiny);
  for (let i = 0; i < 64; i++) {
    const p = new V(range(-1, 1), range(-0.53, 1), range(-1, 1)).normalize().multiplyScalar(range(1.7, 3.112));
    ball(littleSnow, white, p.x, p.y, p.z, 0.055, 0.055, 0.055, 6);
  }
  motion(g, (t, e) => {
    let j = sin(t * 1.504),
      rattle = pow(max(0, j), 4),
      swing = 0.189 * rattle * sin(t * 19) + e * 0.182 * sin(t * 21);
    tiny.rotation.z = 0.084 * sin(t * 2.03) + swing;
    tiny.position.y = 1.069 + 0.116 * j;
    tiny.position.x = swing * 0.67;
    littleSnow.rotation.y = t * 0.773 + 0.434 * sin(t * 0.95);
    for (let i = 0; i < 2; i++) {
      eyesOpen[i].scale.y = 1 - 0.935 * pow(max(0, cos(t * 2.14)), 238);
      arms[i].rotation.x = -j * 0.087 + (i ? 1 : -1) * swing * 0.492;
      arms[i].rotation.y = swing * 0.43;
    }
    face.rotation.x = 0.117 + 0.14 * cos(t * 1.504);
    face.rotation.z = 0.124 * sin(t * 1.621);
    face.rotation.y = 0.103 * cos(t * 1.983);
  });
}
makeKeeper();
