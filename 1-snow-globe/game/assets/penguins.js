'use strict';
const plumage = mat(0x122236, 'wool'),
  bib = mat(0xfff4df, 'wool'),
  coal = mat(0x100f21, 'eye');
const beak = mat(0xff9c0c, 'gloss'),
  toes = mat(0xf77b0b, 'satin'),
  blush = mat(0xff886c, 'wool');
const knit = [mat(0xeb1634, 'wool'), mat(0x00a796, 'wool'), mat(0xffac13, 'wool')],
  knit2 = [bib, mat(0xffce46, 'wool'), mat(0xe83643, 'wool')];
function eyes(g, x, y, z, r) {
  let e = pivot(g, x, y, z);
  ball(e, coal, 0, 0, 0, r, r * 1.174, r * 0.737, 18);
  ball(e, white, -r * 0.253, r * 0.383, r * 0.661, r * 0.29);
  ball(e, white, r * 0.368, -r * 0.236, r * 0.668, r * 0.119);
  return e;
}
function cap(g, k) {
  const hat = pivot(g),
    m = knit[k],
    trim = knit2[k];
  hat.rotation.z = [0.118, -0.11, 0.113][k];
  ball(hat, m, 0, 0.079, 0, 0.325, 0.237, 0.298, 24);
  if (k === 2) {
    for (let h of [0.147, 0.202]) {
      let r = 0.325 * sqrt(1 - pow((h - 0.079) / 0.237, 2));
      ring(hat, trim, 0, h, 0, r, 0.018, 32).scale.y = 0.916;
    }
  } else {
    for (let i = 0; i < 18; i++) {
      const a = (i * TAU) / 18;
      let dot = ball(hat, i % 2 ? trim : m, 0.286 * sin(a), 0.185, 0.265 * cos(a), 0.024, 0.037, 0.024, 8);
      dot.rotation.z = 0.48;
    }
  }
  let rim = k ? m : trim;
  ring(hat, rim, 0, 0.064, 0, 0.297, 0.053).scale.y = 0.934;
  for (let i = 0; i < 34; i++) {
    const a = (i * TAU) / 34;
    const b = ball(hat, rim, 0.308 * sin(a), 0.059, 0.282 * cos(a), 0.045, 0.063, 0.044, 10);
    b.rotation.z = -0.178 * cos(a);
  }
  ball(hat, trim, 0, 0.368, 0, 0.098, 0.096, 0.097);
  for (let i = 0; i < 10; i++) {
    let a = (TAU * i) / 10;
    ball(hat, trim, 0.067 * sin(a), 0.368 + 0.017 * sin(a * 3), 0.067 * cos(a), 0.043, 0.052, 0.044, 8);
  }
  return hat;
}
function penguin(k, size) {
  let base = pivot(globe),
    g = pivot(base),
    body = pivot(g, 0, 0.131, 0);
  g.scale.setScalar(size);
  ball(body, plumage, 0, 0.271, 0, 0.315, 0.349, 0.278, 30);
  ball(body, bib, 0, 0.255, 0.078, 0.26, 0.302, 0.235, 24);
  const wings = [],
    feet = [];
  const head = pivot(body, 0, 0.588, 0.003);
  ball(head, plumage, 0, 0, 0, 0.343, 0.314, 0.299, 32);
  ball(head, bib, 0, -0.075, 0.182, 0.287, 0.18, 0.144, 24);
  const gaze = [];
  for (let s of [-1, 1]) {
    let wing = pivot(body, s * 0.269, 0.417, 0.003);
    ball(wing, plumage, s * 0.033, -0.152, 0, 0.089, 0.206, 0.123, 18).rotation.z = s * 0.207;
    wings.push(wing);
    ball(body, plumage, s * 0.138, 0.069, 0.003, 0.091, 0.119, 0.082, 14);
    const foot = pivot(g, s * 0.141, 0.083, 0.076);
    ball(foot, toes, 0, -0.017, 0.054, 0.116, 0.061, 0.167, 16);
    feet.push(foot);
    ball(head, bib, s * 0.115, -0.024, 0.182, 0.166, 0.196, 0.133, 24);
    gaze.push(eyes(head, s * 0.122, -0.006, 0.307, 0.047));
    ball(head, blush, s * 0.201, -0.074, 0.281, 0.049, 0.025, 0.023).rotation.y = s * 0.385;
  }
  ball(head, beak, 0, -0.069, 0.344, 0.084, 0.042, 0.078, 18);
  const open = pivot(head, 0, -0.09, 0.351);
  ball(open, 0x491323, 0, -0.023, 0, 0.062, 0.061, 0.034);
  ball(open, 0xff6f5c, 0, -0.049, 0.022, 0.041, 0.024, 0.023);
  const jaw = pivot(head, 0, -0.099, 0.342);
  ball(jaw, toes, 0, 0, 0, 0.072, 0.028, 0.064);
  const scarf = knit[(k + 2) % 3];
  let collar = ring(body, scarf, 0, 0.393, 0, 0.269, 0.066, 32);
  collar.rotation.x += 0.09;
  let end = pivot(body, 0.097, 0.372, 0.289);
  box(end, scarf, 0, -0.122, 0, 0.12, 0.302, 0.054, 0.021);
  for (let yy of [-0.241, -0.201]) box(end, bib, 0, yy, 0.002, 0.123, 0.021, 0.057, 0.006);
  end.rotation.z = 0.366;
  const shadow = shade(base, 0, 0.016, 0, 0.987 * size, 0.548 * size, 0.81, 0x27456f);
  const track = shade(base, 0, 0.013, 0.166, 0.644 * size, 0.804 * size, 0.39, 0x417496);
  const hat = cap(base, k);
  bake(base);
  return { base, g, body, feet, wings, head, gaze, open, jaw, end, hat, shadow, track, size };
}
const flock = [penguin(1, 0.898), penguin(0, 1.006), penguin(2, 0.832)];
let hatOwners = [0, 1, 2],
  prevOwners = [0, 1, 2],
  hatSpin = 1,
  slider = 0;
const cursor = { x: 0, y: 0 };
const scuffs = [];
for (let i = 0; i < 48; i++) {
  let dust = ball(globe, mat(0xf3fcff, 'lit'), 0, 0, 0, 0.041, 0.008, 0.023, 7);
  dust.visible = false;
  scuffs.push(dust);
}
let scuffIndex = 0;
function swapHats(direction) {
  prevOwners = [...hatOwners];
  hatSpin = direction;
  slider = (slider + 1) % 3;
  hatOwners = prevOwners.map((i) => (i + direction + 3) % 3);
}
function waddle(t, dt, age, run, loop, spin, extraRoll) {
  const panicked = age < 2.97,
    lift = smooth(0.024, 0.533, age) * (1 - smooth(2.12, 2.922, age));

  const centers = [];
  for (let i = 0; i < 3; i++) {
    let p = flock[i],
      off = i * 2.28,
      tick = t * 1.34 + off;
    const phase = (TAU * (i - 1)) / 3 + spin * loop * TAU;
    let destX = [-1.164, 0.013, 1.169][i] + sin(tick * 0.714) * [0.158, 0.181, 0.172][i],
      destZ = [1.258, 1.889, 1.241][i] + cos(tick * 0.78) * 0.137;
    const start = smooth(0, 0.389, age),
      moving = run * start;
    let x = mix(destX, 1.39 * sin(phase), moving),
      z = mix(destZ, 1.298 + 0.716 * cos(phase), moving);
    let bob = abs(sin(3.7 * t + off)),
      dash = t * 19.4 + off;
    let slip = i === slider ? smooth(0.72, 1.038, age) * (1 - smooth(2.163, 2.56, age)) : 0;
    let jump =
      0.035 * bob * (i === 1 ? 0.57 : 1) * (1 - run) +
      run *
        (0.138 * abs(sin(dash)) +
          0.41 * sin(PI * smooth(0.005, 0.52, age)) +
          0.313 * sin(PI * smooth(2.726, 3.287, age)));
    let turn = -0.226 * (i - 1) + 0.217 * cos(tick * 0.664) + cursor.x * 0.18;
    let speedDir = Math.atan2(spin * 1.39 * cos(phase), -spin * 0.716 * sin(phase));
    // One skater trips, slides on its belly, then scrambles upright.
    jump *= 1 - slip;
    p.base.position.set(x, iceHeight, z);
    skates[i].set(x, z, jump);
    p.shadow.material.opacity = 0.694 - 0.86 * jump;
    p.track.material.opacity = 0.285 - jump * 0.35 + 0.244 * slip;
    p.track.scale.y = 1 + slip * 0.635;
    p.g.position.y = jump;
    let face = mix(turn, speedDir, moving);
    if (moving > 0 && moving < 1 && p.heading !== undefined) {
      const d = speedDir - p.heading;
      p.heading += Math.atan2(sin(d), cos(d));
      face = mix(turn, p.heading, moving);
    } else p.heading = speedDir;
    p.g.rotation.y = face;
    p.body.rotation.z = (sin(tick * 2) * 0.058 + run * (0.144 * sin(dash) + 0.18 * spin)) * (1 - slip * 0.726);
    p.body.position.y = 0.131 + 0.134 * slip;
    p.body.rotation.x = 0.035 * cos(tick * 1.8) + moving * 0.342 + slip * 1.019;
    p.body.scale.y = 1 + 0.025 * sin(tick * 2.74) + run * 0.054 * cos(dash * 2);
    p.head.rotation.y = 0.219 * sin(tick * 0.84) + cursor.x * 0.279 - run * 0.33 * spin;
    p.head.rotation.x = 0.015 + 0.081 * sin(tick * 1.3) + cursor.y * 0.071 - run * 0.412 - slip * 0.832;
    p.head.rotation.z = 0.084 * cos(tick) + sin(t * 0.95 + off) * 0.063;
    p.end.rotation.z = 0.431 + 0.156 * cos(tick * 2.4) + run * 0.546 * sin(dash);
    const blink = 1 - 0.941 * pow(max(0, cos(t * 1.712 + off + 0.62 * sin(t * 0.734 + off))), 310);
    for (let j = 0; j < 2; j++) {
      let s = j ? 1 : -1;
      let wave = (1 - run) * pow(max(0, sin(0.971 * t + off * 0.883)), 6) * (j === i % 2 ? 1 : 0);
      p.wings[j].rotation.z =
        s *
        (0.084 +
          0.127 * sin(tick * 2) +
          wave * (1.619 + 0.41 * sin(13 * t)) +
          run * (1.849 + 0.683 * sin(dash + s)));
      p.wings[j].rotation.x = 0.104 + run * 0.55 * s * cos(dash);
      p.feet[j].rotation.x = mix(
        s * mix(sin(t * 3.7 + off) * 0.22, cos(dash) * 1.1, run),
        -1.41 + s * 0.306 * sin(dash),
        slip,
      );
      p.feet[j].position.z =
        0.076 + s * mix(0.057 * cos(t * 3.7 + off), 0.12 * sin(dash), run) * (1 - slip * 0.87) - slip * 0.132;
      p.feet[j].position.y = 0.083 + max(0, s * sin(dash)) * 0.081 * run + slip * 0.165;
      p.gaze[j].scale.set(1 + run * 0.22, blink * (1 + run * 0.425), 1);
    }
    let gape = run * (0.85 + 0.15 * cos(dash));
    p.open.visible = gape > 0.26;
    p.open.scale.y = max(0.001, gape);
    p.jaw.position.y = -0.099 - 0.082 * gape;
    if (panicked && rand() < dt * 13 * run) {
      let dust = scuffs[scuffIndex++ % scuffs.length];
      dust.visible = true;
      dust.start = t;
      dust.position.set(x + range(-0.117, 0.117), iceHeight + 0.017, z + range(-0.09, 0.09));
    }
    // Anchor caps to the actual head transform until inertia throws them free.
    const anchor = new V(0, 0.138, 0),
      rot = new T.Quaternion();
    for (let node of [p.head, p.body, p.g]) {
      anchor.multiply(node.scale).applyQuaternion(node.quaternion).add(node.position);
      rot.premultiply(node.quaternion);
    }
    anchor.add(p.base.position);
    centers.push({ anchor, rot });
  }
  for (let i = 0; i < 3; i++) {
    const hat = flock[i].hat,
      owner = hatOwners[i],
      from = prevOwners[i],
      k = smooth(0.37, 2.546, age);
    let src = centers[from],
      dst = centers[owner];
    hat.position.copy(src.anchor).lerp(dst.anchor, k).sub(flock[i].base.position);
    const time = age + heldTime,
      angle = ((from - 1) * TAU) / 3 + hatSpin * (time - 0.33) * 3.42;
    const pos = flock[i].base.position;
    hat.position.y =
      mix(hat.position.y, 0.678 + 0.129 * sin(time * 4.2 + i) - 0.455 * cos(angle) - pos.y, lift) +
      0.09 * sin(smooth(2.907, 3.29, age) * PI);
    hat.position.x = mix(hat.position.x, 1.679 * sin(angle) - pos.x, lift);
    hat.position.z = mix(hat.position.z, 1.351 + 0.495 * cos(angle) - pos.z, lift);
    hat.quaternion.copy(src.rot).slerp(dst.rot, k);
    hat.rotateZ(hatSpin * TAU * (smooth(0.11, 2.818, age) + extraRoll) + (i - 1) * 0.117);
    hat.rotateX(0.656 * lift * cos(i + time * 4));
    hat.scale.setScalar(mix(flock[from].size, flock[owner].size, k));
  }
  for (let s of scuffs)
    if (s.visible) {
      let f = (t - s.start) / 0.64;
      if (f > 1) s.visible = false;
      else {
        s.position.y = iceHeight + 0.015 + sin(PI * min(f * 1.4, 1)) * 0.09;
        s.scale.setScalar(0.047 * (1 - f));
      }
    }
}
