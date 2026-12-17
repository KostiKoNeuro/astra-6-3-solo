'use strict';
const T = THREE,
  V = T.Vector3,
  C = T.Color,
  PI = Math.PI,
  TAU = 2 * PI,
  { sin, cos, abs, pow, sqrt, max, min, exp } = Math;
function clamp(x, a = 0, b = 1) {
  return min(b, max(a, x));
}
function mix(x, y, t) {
  return x + (y - x) * t;
}
function smooth(a, b, x) {
  x = clamp((x - a) / (b - a));
  return x * x * (3 - 2 * x);
}
function rng(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const rand = rng(888),
  range = (a, b) => mix(a, b, rand());
const canvas = document.getElementById('toy');
const renderer = new T.WebGLRenderer({
  canvas,
  antialias: false,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(24, 1, 0.1, 60);
const R = 3.3,
  distance = 18.5,
  pitch = 0.201;
camera.position.set(0, distance * sin(pitch), distance * cos(pitch));
camera.lookAt(0, 0, 0);
let width, height, ppu, ratio, originY;
function resize() {
  width = innerWidth;
  height = innerHeight;
  ratio = min(devicePixelRatio * 1.25, 2, sqrt(3390000 / (width * height)), 3380 / max(width, height));
  renderer.setPixelRatio(ratio);
  renderer.setSize(width, height, false);
  ppu = min(height / 7.98, width / 7.28);
  originY = height * 0.5 - ppu * 0.29;
  camera.aspect = width / height;
  camera.fov = (2 * Math.atan((height * 0.5) / (ppu * distance)) * 180) / PI;
  camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[9] = (originY * 2) / height - 1;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  drawStudio();
}
function group(parent, x = 0, y = 0, z = 0, move = false) {
  const o = new T.Group();
  o.position.set(x, y, z);
  o.live = move;
  parent.add(o);
  return o;
}
function pivot(parent, x, y, z) {
  return group(parent, x, y, z, true);
}
const globe = pivot(scene),
  island = pivot(globe),
  foot = pivot(globe);
scene.add(new T.HemisphereLight(0xcbdeff, 0xe598be, 1.187));
function sun(c, i, x, y, z) {
  let l = new T.DirectionalLight(c, i);
  l.position.set(x, y, z);
  globe.add(l);
  globe.add(l.target);
  return l;
}
const main = sun(0xffecd4, 1.927, -4, 8, 5);
main.castShadow = true;
main.shadow.mapSize.set(1536, 1536);
Object.assign(main.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 17 });
main.shadow.normalBias = 0.018;
main.shadow.bias = -0.0003;
sun(0x8ad9ff, 2.5, 3, 3, -4);
sun(0x76aaff, 0.476, 3, 1, 3);
function light(g, c, p, d, x, y, z) {
  let l = new T.PointLight(c, p, d, 1.65);
  l.position.set(x, y, z);
  g.add(l);
  return l;
}
const memo = new Map(),
  materials = new Map();
function geo(k, f) {
  if (!memo.has(k)) memo.set(k, f());
  return memo.get(k);
}
function mat(c, kind = 'satin') {
  if (c.isMaterial) return c;
  let k = c + ':' + kind;
  if (!materials.has(k)) {
    const spec = {
      satin: [0x191421, 26],
      gloss: [0x776058, 56],
      wool: [0x06060c, 9],
      snow: [0x332c48, 18],
      metal: [0xffdfa0, 45],
      eye: [0x444047, 86],
    }[kind];
    const m =
      kind === 'lit'
        ? new T.MeshBasicMaterial({ color: c })
        : new T.MeshPhongMaterial({ color: c, specular: spec[0], shininess: spec[1] });
    m.kind = kind;
    materials.set(k, m);
  }
  return materials.get(k);
}
const snow = mat(0xecf7ff, 'snow'),
  gold = mat(0xffb132, 'metal'),
  brass = mat(0xba601d, 'metal'),
  cream = mat(0xffe4b6),
  red = mat(0xc61831, 'gloss'),
  dark = mat(0x192738),
  fir = mat(0x05524e, 'wool'),
  warm = mat(0xffed98, 'lit'),
  white = mat(0xfffce4, 'lit'),
  amber = mat(0xffa72d, 'lit');
function mesh(g, geometry, m, x = 0, y = 0, z = 0) {
  m = mat(m);
  const o = new T.Mesh(geometry, m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = !!m.kind && m.kind !== 'lit';
  g.add(o);
  return o;
}
function ball(g, c, x, y, z, a, b = a, d = a, n = 16) {
  let o = mesh(
    g,
    geo('b' + n, () => new T.SphereGeometry(1, n, Math.ceil(n * 0.7))),
    c,
    x,
    y,
    z,
  );
  o.scale.set(a, b, d);
  return o;
}
function box(g, c, x, y, z, w, h, d, r = 0) {
  if (!r) {
    let o = mesh(
      g,
      geo('box', () => new T.BoxGeometry()),
      c,
      x,
      y,
      z,
    );
    o.scale.set(w, h, d);
    return o;
  }
  return mesh(
    g,
    geo('r' + [w, h, d, r], () => {
      const shape = new T.BoxGeometry(w, h, d, 5, 5, 5),
        p = shape.attributes.position,
        no = shape.attributes.normal;
      r = min(r, w / 2, h / 2, d / 2);
      const core = new V(w / 2 - r, h / 2 - r, d / 2 - r),
        negative = core.clone().negate(),
        v = new V(),
        u = new V();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        u.copy(v).clamp(negative, core);
        v.sub(u).normalize();
        no.setXYZ(i, v.x, v.y, v.z);
        u.addScaledVector(v, r);
        p.setXYZ(i, u.x, u.y, u.z);
      }
      return shape;
    }),
    c,
    x,
    y,
    z,
  );
}
function cyl(g, c, x, y, z, top, bot, h, n = 32) {
  return mesh(
    g,
    geo('cy' + [top, bot, h, n], () => new T.CylinderGeometry(top, bot, h, n)),
    c,
    x,
    y,
    z,
  );
}
function lathe(g, c, profile, x = 0, y = 0, z = 0, n = 64) {
  return mesh(
    g,
    new T.LatheGeometry(
      profile.map((p) => new T.Vector2(...p)),
      n,
    ),
    c,
    x,
    y,
    z,
  );
}
function ring(g, c, x, y, z, r, t, n = 48) {
  let o = mesh(
    g,
    geo('t' + [r, t, n], () => new T.TorusGeometry(r, t, 10, n)),
    c,
    x,
    y,
    z,
  );
  o.rotation.x = PI / 2;
  return o;
}
function stick(g, c, a, b, r, n = 10) {
  let A = new V(...a),
    B = new V(...b),
    v = B.clone().sub(A),
    p = A.lerp(B, 0.5);
  let o = mesh(
    g,
    geo('s' + n, () => new T.CylinderGeometry(1, 1, 1, n)),
    c,
    p.x,
    p.y,
    p.z,
  );
  o.scale.set(r, v.length(), r);
  o.quaternion.setFromUnitVectors(new V(0, 1, 0), v.normalize());
  return o;
}
function path(g, c, p, r, n = 24, sides = 8) {
  let spline = new T.CatmullRomCurve3(p.map((a) => new V(...a)));
  return mesh(g, new T.TubeGeometry(spline, n, r, sides, false), c);
}
function cut(g, c, pts, d, b, x = 0, y = 0, z = 0) {
  const shape = new T.Shape(pts.map((p) => new T.Vector2(...p)));
  return mesh(
    g,
    new T.ExtrudeGeometry(shape, {
      depth: d,
      bevelEnabled: b > 0,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 3,
    }),
    c,
    x,
    y,
    z - d / 2,
  );
}
function star(g, c, x, y, z, r, N = 5, inner = 0.47) {
  let p = [];
  for (let i = 0; i < 2 * N; i++) {
    let a = (PI * i) / N,
      s = i % 2 ? inner : 1;
    p.push([sin(a) * s * r, cos(a) * s * r]);
  }
  return cut(g, c, p, r * 0.17, r * 0.085, x, y, z);
}
function texture(w, h, paint) {
  const e = document.createElement('canvas');
  e.width = w;
  e.height = h;
  paint(e.getContext('2d'), w, h);
  const t = new T.CanvasTexture(e);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
const haloMap = texture(128, 128, (c) => {
  let a = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let [p, v] of [
    [0, 1],
    [0.12, 0.72],
    [0.28, 0.33],
    [0.55, 0.09],
    [1, 0],
  ])
    a.addColorStop(p, 'rgba(255,255,255,' + v + ')');
  c.fillStyle = a;
  c.fillRect(0, 0, 128, 128);
});
function halo(g, c, x, y, z, size, opacity = 0.65) {
  let s = new T.Sprite(
    new T.SpriteMaterial({
      map: haloMap,
      color: c,
      opacity,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  );
  s.position.set(x, y, z);
  s.scale.set(size, size, 1);
  s.renderOrder = 4;
  g.add(s);
  return s;
}
const aoMap = texture(128, 128, (c) => {
  const a = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  a.addColorStop(0, '#fff');
  a.addColorStop(0.37, '#ffffffab');
  a.addColorStop(0.8, '#ffffff21');
  a.addColorStop(1, '#ffffff00');
  c.fillStyle = a;
  c.fillRect(0, 0, 128, 128);
});
function shade(g, x, y, z, w, d, opacity = 0.61, c = 0x284581) {
  let m = new T.MeshBasicMaterial({ color: c, map: aoMap, transparent: true, depthWrite: false, opacity });
  let s = mesh(g, new T.PlaneGeometry(w, d), m, x, y, z);
  s.rotation.x = -PI / 2;
  s.renderOrder = 1;
  return s;
}
// Bake only rigid parts together. Animated pivots keep their own local coordinate systems.
const batchMats = new Map();
function bake(root) {
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert(),
    batches = new Map();
  function collect(o) {
    if (o.live) {
      bake(o);
      return;
    }
    if (o.isMesh && o.material.kind) {
      const k = o.material.kind;
      if (!batches.has(k)) batches.set(k, []);
      batches.get(k).push(o);
    } else for (let a of o.children) collect(a);
  }
  for (let child of root.children) collect(child);
  for (let [k, items] of batches) {
    if (items.length < 2) continue;
    let n = 0,
      idx = 0;
    for (let o of items) {
      let v = o.geometry.attributes.position.count;
      n += v;
      idx += o.geometry.index?.count ?? v;
    }
    const p = new Float32Array(n * 3),
      normal = new Float32Array(n * 3),
      color = new Float32Array(n * 3),
      indices = n > 65534 ? new Uint32Array(idx) : new Uint16Array(idx);
    let base = 0,
      j = 0;
    const v = new V(),
      M = new T.Matrix4(),
      N = new T.Matrix3();
    for (let o of items) {
      const a = o.geometry.attributes,
        ii = o.geometry.index,
        count = a.position.count;
      M.multiplyMatrices(inv, o.matrixWorld);
      N.getNormalMatrix(M);
      for (let i = 0; i < count; i++) {
        const t = (base + i) * 3;
        v.fromBufferAttribute(a.position, i).applyMatrix4(M).toArray(p, t);
        v.fromBufferAttribute(a.normal, i).applyNormalMatrix(N).toArray(normal, t);
        o.material.color.toArray(color, t);
      }
      if (ii) for (let i = 0; i < ii.count; i++) indices[j++] = base + ii.array[i];
      else for (let i = 0; i < count; i++) indices[j++] = base + i;
      base += count;
      o.removeFromParent();
    }
    const buf = new T.BufferGeometry();
    for (let [name, array] of Object.entries({ position: p, normal, color }))
      buf.setAttribute(name, new T.BufferAttribute(array, 3));
    buf.setIndex(new T.BufferAttribute(indices, 1));
    if (!batchMats.has(k)) {
      const m = items[0].material.clone();
      m.color.set(0xffffff);
      m.vertexColors = true;
      batchMats.set(k, m);
    }
    const o = mesh(root, buf, batchMats.get(k));
    o.castShadow = o.receiveShadow = k !== 'lit';
  }
}

function drawStudio() {
  let bg = document.getElementById('back'),
    c = bg.getContext('2d'),
    random = rng(781);
  bg.width = width * ratio;
  bg.height = height * ratio;
  let w = width / ppu,
    h = height / ppu;
  c.setTransform(ppu * ratio, 0, 0, ppu * ratio, bg.width / 2, originY * ratio);
  function pool(x, y, r, d, stops) {
    c.save();
    c.translate(x, y);
    c.scale(r, d);
    let a = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (let [p, color] of stops) a.addColorStop(p, color);
    c.fillStyle = a;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  c.fillStyle = '#020814';
  c.fillRect(-w, -h, w * 2, h * 2);
  pool(0, -0.65, max(w * 0.69, 8.5), 7, [
    [0, '#24516b'],
    [0.48, '#0a2b40'],
    [0.78, '#061624'],
    [1, '#020810'],
  ]);
  // Blurred boughs in a distant room
  for (let side of [-1, 1]) {
    for (let i = 0; i < 90; i++) {
      let x = side * (3 + random() ** 0.7 * 6),
        y = random() * 7 - 4;
      pool(x, y, random() * 1.05 + 0.37, random() * 1.7 + 0.3, [
        [0, ['#020714b5', '#07363881', '#06111fba', '#03222b95'][i % 4]],
        [1, '#03162800'],
      ]);
    }
  }
  c.globalCompositeOperation = 'lighter';
  function bokeh(x, y, r, k, cold = false) {
    let a = cold ? '107,205,244,' : '255,138,49,',
      b = cold ? '207,255,255,' : '255,219,142,';
    const col = (rgb, t) => 'rgba(' + rgb + k * t + ')';
    pool(x, y, r * 4.5, r * 4.5, [
      [0, col(a, 0.85)],
      [0.23, col(a, 0.29)],
      [0.56, col(a, 0.06)],
      [1, col(a, 0)],
    ]);
    let edge = 0.57 + 0.34 * random();
    pool(x, y, r, r, [
      [0, col(b, 0.86)],
      [edge * 0.9, col(b, 0.66)],
      [edge, col(b, 0.72)],
      [1, col(a, 0)],
    ]);
  }
  for (let s of [-1, 1]) {
    for (let i = 0; i < 37; i++) {
      let x = 3.1 + random() * 6.6,
        y = -3.4 + random() * 5.85;
      let k = 0.12 + 0.88 * random() ** 2;
      if (i < 11) {
        x = 3.18 + i * 0.54 + random() * 0.3;
        y = -3.14 + 1.16 * sin(i * 0.41 + s * 0.76) + 0.135 * i + (random() - 0.5) * 0.5;
        k = 0.53 + random() * 0.4;
      }
      bokeh(s * x, y, 0.045 + random() ** 1.55 * 0.22, k * (y > 1 ? 0.42 : 1), i > 10 && random() < 0.42);
    }
  }
  for (let i = 0; i < 310; i++) {
    let x = (random() - 0.5) * 16,
      y = random() * 7 - 4,
      r = 0.005 + 0.026 * random() ** 3;
    pool(x, y, r, r, [
      [0, '#ffe9bf' + ['88', '41', 'c5', '64'][i % 4]],
      [1, '#ffa96b00'],
    ]);
  }
  c.globalCompositeOperation = 'source-over';
  const table = c.createLinearGradient(0, 1.52, 0, 5.3);
  [
    [0, '#03101b00'],
    [0.21, '#0b2433c9'],
    [0.34, '#0b2634'],
    [0.74, '#061320'],
    [1, '#020814'],
  ].forEach(([t, k]) => table.addColorStop(t, k));
  c.fillStyle = table;
  c.fillRect(-w, 1.52, 2 * w, h);
  pool(0, 3.05, 6.75, 1.3, [
    [0, '#80cada'],
    [0.59, '#23607891'],
    [1, '#1b426000'],
  ]);
  for (let i = 0; i < 3500; i++) {
    let x = (random() - 0.5) * 18,
      y = 2.61 + random() * 2.8;
    c.fillStyle = 'rgba(185,227,255,' + random() * 0.042 + ')';
    c.fillRect(x, y, 0.03 + random() * 0.26, 0.004 + random() * 0.012);
  }
  for (let s of [-1, 1]) {
    pool(5.22 * s, 3.01, 2.8, 0.62, [
      [0, '#f1944a2b'],
      [1, '#86523900'],
    ]);
    for (let j = 0; j < 30; j++) {
      let x = (3.2 + random() * 4) * s,
        y = 2.62 + random() ** 2 * 0.92;
      pool(x, y, random() * 0.53 + 0.04, random() * 0.055 + 0.01, [
        [0, '#ffb15927'],
        [1, '#ef873800'],
      ]);
    }
  }
  pool(0, 3.15, 4.08, 0.91, [
    [0, '#020510'],
    [0.62, '#01050eef'],
    [0.84, '#02071183'],
    [1, '#04081500'],
  ]);
  pool(0, 3.89, 2.97, 0.54, [
    [0, '#af422347'],
    [0.52, '#89362048'],
    [1, '#661f1d00'],
  ]);
  pool(0, 3.79, 1.65, 0.35, [
    [0, '#ffb0454d'],
    [1, '#ffb14600'],
  ]);
}
resize();
addEventListener('resize', resize);
