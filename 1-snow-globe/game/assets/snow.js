'use strict';
const countDrift = 254,
  countStorm = 1880,
  countGlints = 116,
  totalSnow = countDrift + countStorm + countGlints;
const flakes = new Float32Array(3 * totalSnow),
  data = new Float32Array(3 * totalSnow);
const velocities = new Float32Array(3 * countStorm),
  seeds = new Float32Array(totalSnow);
const snowGeo = new T.BufferGeometry();
snowGeo.setAttribute('position', new T.BufferAttribute(flakes, 3).setUsage(T.DynamicDrawUsage));
snowGeo.setAttribute('flake', new T.BufferAttribute(data, 3).setUsage(T.DynamicDrawUsage));
const snowMat = new T.ShaderMaterial({
  uniforms: { screen: { value: 0 } },
  vertexShader: `
    uniform float screen;
    attribute vec3 flake;
    varying float opacity,kind,depth;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*p;
      depth=clamp((p.z+21.8)*.164,0.,1.);
      gl_PointSize=max(1.,flake.x*screen/(-p.z));
      opacity=flake.y;kind=flake.z;
    }`,
  fragmentShader: `
    varying float opacity,kind,depth;
    void main(){
      vec2 d=gl_PointCoord*2.-1.;
      float r=dot(d,d),a;
      vec3 c=mix(vec3(.64,.85,1.),vec3(1.),depth);
      if(kind>.5){
        float crosslight=exp(-abs(d.x*d.y)*46.)*(1.-smoothstep(0.,1.,r));
        a=.4*exp(-r*3.)+.97*crosslight;
        c=kind>1.5?vec3(1.,.79,.25):vec3(1.,1.,.9);
      }else{
        a=1.-smoothstep(.094,.95,r);
        a*=.67+.33*depth;
      }
      gl_FragColor=vec4(c,a*opacity);
    }`,
  transparent: true,
  depthWrite: false,
});
const storm = new T.Points(snowGeo, snowMat);
storm.frustumCulled = false;
globe.add(storm);
storm.renderOrder = 8;
const bound = R - 0.124;
function drift(i, init) {
  let y = init ? range(-1.57, 3.123) : range(1.83, 3.156);
  let radius = sqrt(bound * bound - y * y) * sqrt(rand()),
    angle = range(-PI, PI);
  flakes[3 * i] = radius * cos(angle);
  flakes[3 * i + 1] = y;
  flakes[3 * i + 2] = radius * sin(angle);
  data[3 * i] = range(0.027, 0.091);
  data[3 * i + 2] = i % 28 ? 0 : 1;
  if (data[3 * i + 2]) data[3 * i] *= 1.925;
}
for (let i = 0; i < totalSnow; i++) {
  seeds[i] = rand();
  if (i < countDrift) drift(i, true);
}
let gustX = 0,
  gustY = 0;
function burst(dir) {
  for (let j = 0; j < countStorm; j++) {
    let i = countDrift + j,
      t = 3 * i,
      l = j * 3;
    let radius = sqrt(rand()) * 2.48,
      a = range(0, TAU);
    flakes[t] = radius * cos(a);
    flakes[t + 1] = -1.59 + rand() * 0.22;
    flakes[t + 2] = radius * sin(a);
    let speed = range(2.19, 11.953);
    velocities[l] = range(-2.6, 2.6) - dir * 1.48;
    velocities[l + 1] = speed;
    velocities[l + 2] = range(-2.9, 2.9);
    data[t] = 0.027 + 0.074 * seeds[i] ** 1.69;
    data[t + 1] = 0.91;
    data[t + 2] = j % 31 ? 0 : 2;
    if (data[t + 2]) data[t] *= 1.576;
  }
}
function updateSnow(t, dt, age, spin, energy) {
  snowMat.uniforms.screen.value = ppu * ratio * distance;
  for (let i = 0; i < countDrift; i++) {
    let j = i * 3,
      s = seeds[i],
      y = flakes[j + 1] - dt * (0.142 + s * 0.331);
    if (y < -1.61) {
      drift(i, false);
      continue;
    }
    let x = flakes[j] + dt * (0.126 * sin(2 * t + i) + 0.064 - 0.21 * energy * spin),
      z = flakes[j + 2] + dt * (0.113 * cos(t * 1.61 + 456 * s));
    const limit = bound * bound - y * y;
    if (x * x + z * z > limit) {
      let d = sqrt(limit / (x * x + z * z));
      x *= d;
      z *= d;
    }
    flakes[j] = x;
    flakes[j + 1] = y;
    flakes[j + 2] = z;
    data[j + 1] =
      (0.57 + 0.33 * sin(t * 2.55 + i)) *
      smooth(-1.59, -1.1, y) *
      (1 - smooth(3.02, 3.17, y)) *
      (1 - 0.41 * smooth(0.56, 2.5, z));
  }
  const swirl = (1 - smooth(1.55, 3.966, age)) * spin,
    settle = smooth(1.24, 2.75, age);
  if (age < 6.24) {
    for (let j = 0; j < countStorm; j++) {
      const i = j + countDrift,
        f = 3 * i,
        l = 3 * j,
        s = seeds[i];
      if (data[f + 1] === 0) continue;
      let x = flakes[f],
        y = flakes[f + 1],
        z = flakes[f + 2];
      let vx = velocities[l],
        vy = velocities[l + 1],
        vz = velocities[l + 2];
      let angle = (0.715 + 1.019 * sin(t * 2 + i) + s * 1.33) * swirl;
      let eddy = 0.466 + 1.013 * abs(swirl),
        inward = (0.309 + s * 1.22) * abs(swirl);
      let tx = -z * angle - x * inward + eddy * cos(t * 2.11 + i * 9) + gustX * 2.8,
        tz = x * angle - z * inward + eddy * sin(t * 2.63 + i * 8),
        ty = settle * (-0.608 - 0.953 * s) + gustY * 2.74;
      if (age < 1.318) ty += 0.895 + 1.337 * sin(i + age * 4.624) - 0.616 * y;
      let k = 1 - exp(-dt * 3.6);
      vx += (tx - vx) * k;
      vz += (tz - vz) * k;
      vy += dt * ((ty - vy) * (age < 0.81 ? 1.8 : 3.32) - 0.769);
      x += dt * vx;
      y += dt * vy;
      z += dt * vz;
      let d2 = x * x + y * y + z * z;
      if (d2 > bound * bound) {
        let f = bound / sqrt(d2);
        x *= f;
        y *= f;
        z *= f;
        let a = (1.52 * max(0, vx * x + vy * y + vz * z)) / (bound * bound);
        vx -= a * x;
        vy -= a * y;
        vz -= a * z;
      }
      if (y < -1.599) {
        if (age < 1.65) {
          y = -1.58;
          vy = range(2, 5);
        } else {
          data[f + 1] = 0;
          continue;
        }
      }
      flakes[f] = x;
      flakes[f + 1] = y;
      flakes[f + 2] = z;
      velocities[l] = vx;
      velocities[l + 1] = vy;
      velocities[l + 2] = vz;
      let front = smooth(0.69, 2.41, z);
      data[f + 1] =
        (0.737 + 0.244 * sin(t * 4 + i)) *
        (1 - 0.437 * front) *
        smooth(-1.61, -1.327, y) *
        (1 - smooth(5.741, 6.2, age));
    }
  }
  // A spiral of warm sparkles follows the transformation up the tower.
  for (let i = 0; i < countGlints; i++) {
    let k = 3 * (countDrift + countStorm + i),
      s = seeds[countDrift + countStorm + i];
    let u = (age - 1.235 - 0.909 * s) / 1.657;
    if (u < 0 || u >= 1) {
      data[k + 1] = 0;
      continue;
    }
    let a = i * 2.4 + spin * u * 5.1,
      r = (0.528 + 1.423 * u) * (0.49 + 0.5 * s);
    flakes[k] = r * cos(a);
    flakes[k + 1] = -1.069 + u * (2.275 + s * 1.626);
    flakes[k + 2] = -0.276 + r * sin(a);
    data[k] = 0.153 + 0.183 * s;
    data[k + 1] = 0.997 * sin(PI * u);
    data[k + 2] = i % 3 ? 2 : 1;
  }
  snowGeo.setDrawRange(0, age < 6.211 ? totalSnow : countDrift);
  snowGeo.attributes.position.needsUpdate = snowGeo.attributes.flake.needsUpdate = true;
  gustX *= exp(-dt * 6.4);
  gustY *= exp(-dt * 6.4);
}
