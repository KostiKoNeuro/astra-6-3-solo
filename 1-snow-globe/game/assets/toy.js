'use strict';
let elapsed = 0,
  age = 10,
  chapter = 0,
  current = 0,
  spin = 1,
  heldTime = 0,
  phaseOffset = 0;
let queuedSpin = 0,
  kickTime = 0;
let grab = null,
  dragX = 0,
  dragY = 0,
  kick = 0,
  energy = 0,
  surge = 0;
const pose = { x: 0, y: 0, roll: 0, tilt: 0, yaw: 0 },
  speed = { ...pose };
const startTint = skyTint.value.clone();

function trigger(dir = 1, auto = false) {
  kickTime = 0;
  if (age < 3.34) {
    if (age > 1.13) queuedSpin = dir;
    kick = 0.94;
    chimes.jingle();
    return;
  }
  queuedSpin = 0;
  spin = dir;
  chapter = (current + 1) % shows.length;
  age = 0;
  heldTime = 0;
  phaseOffset = 0;
  energy = 1;
  kick = auto ? 1 : 0.605;
  startTint.copy(skyTint.value);
  swapHats(spin);
  burst(spin);
  chimes.scatter();
}
function inGlobe(x, y) {
  let dx = (x - width * 0.5) / ppu,
    dy = (y - originY) / ppu;
  return dx * dx + dy * dy < 11.8 || (dy > 1.95 && dy < 3.99 && abs(dx) < 2.83);
}
function release(e) {
  if (!grab || (e?.pointerId != null && grab.id !== e.pointerId)) return;
  if (!grab.started && e?.type === 'pointerup') trigger(grab.x >= width / 2 ? 1 : -1, true);
  if (canvas.hasPointerCapture(grab.id)) canvas.releasePointerCapture(grab.id);
  grab = null;
  dragX = 0;
  dragY = 0;
  canvas.style.cursor = e && inGlobe(e.clientX, e.clientY) ? 'grab' : 'default';
}
canvas.addEventListener('pointerdown', (e) => {
  if (grab || e.button !== 0 || !inGlobe(e.clientX, e.clientY)) return;
  e.preventDefault();
  chimes.unlock();
  canvas.setPointerCapture(e.pointerId);
  canvas.style.cursor = 'grabbing';
  grab = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    px: e.clientX,
    py: e.clientY,
    time: e.timeStamp,
    started: false,
    travel: 0,
  };
});
canvas.addEventListener('pointermove', (e) => {
  cursor.x = clamp((e.clientX - width * 0.5) / (ppu * 3.2), -1, 1);
  cursor.y = clamp((e.clientY - originY) / (ppu * 2.8), -1, 1);
  if (!grab) {
    canvas.style.cursor = inGlobe(e.clientX, e.clientY) ? 'grab' : 'default';
    return;
  }
  if (grab.id !== e.pointerId) return;
  const dx = (e.clientX - grab.px) / ppu,
    dy = (e.clientY - grab.py) / ppu,
    dist = Math.hypot(dx, dy),
    dt = clamp((e.timeStamp - grab.time) / 1000, 0.008, 0.088),
    strength = clamp(dist / (dt * 10));
  grab.px = e.clientX;
  grab.py = e.clientY;
  grab.time = e.timeStamp;
  grab.travel += dist;
  dragX = (e.clientX - grab.x) / ppu;
  dragY = (e.clientY - grab.y) / ppu;
  if (!grab.started && ((grab.travel > 0.199 && strength > 0.184) || grab.travel > 0.478)) {
    grab.started = true;
    trigger((abs(dx) > abs(dy) ? dx : -dy) < 0 ? -1 : 1);
  }
  if (grab.started) {
    surge = max(surge, strength);
    energy = max(energy, strength);
    gustX = clamp(gustX - dx * 1.37, -1, 1);
    gustY = clamp(gustY + dy * 1.52, -1, 1);
    speed.roll = clamp(speed.roll - dx * 1.18, -2.54, 2.54);
    speed.tilt = clamp(speed.tilt + dy * 0.91, -1.17, 1.17);
    if (strength > 0.537) chimes.jingle(strength);
  }
});
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);
canvas.addEventListener('lostpointercapture', release);
canvas.addEventListener('pointerleave', () => {
  if (!grab) {
    cursor.x = 0;
    cursor.y = 0;
  }
});
addEventListener('blur', () => release());
addEventListener('keydown', (e) => {
  if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat && e.target !== document.getElementById('sound')) {
    e.preventDefault();
    chimes.unlock();
    trigger(-spin, true);
  }
});
function spring(name, to, k, d, dt) {
  speed[name] += (k * (to - pose[name]) - d * speed[name]) * dt;
  pose[name] += speed[name] * dt;
}
function moveGlobe(dt) {
  const x = Math.tanh(dragX * 0.881),
    y = Math.tanh(dragY);
  kickTime += dt;
  const auto = kick * sin(kickTime * 22.5) * spin;
  const edge = clamp((width / (2 * ppu) - 3.42) * 0.82, 0.207, 0.942);
  const moveX = (x + auto * 0.682) * edge * 0.827;
  const moveY = clamp((grab ? 0.118 : 0) - 0.137 * y + 0.088 * abs(x) + 0.081 * kick, -0.07, 0.263);
  let steps = Math.ceil(dt / 0.008);
  for (let i = 0; i < steps; i++) {
    let d = dt / steps;
    spring('x', moveX, grab ? 524 : 213, grab ? 32 : 17, d);
    spring('y', moveY, 367, 22, d);
    spring('roll', -0.138 * x - 0.152 * auto, 334, 15, d);
    spring('yaw', 0.365 * x + 0.145 * auto + cursor.x * 0.049 + 0.025 * sin(elapsed * 0.72), 251, 18, d);
    spring('tilt', 0.122 * y + cursor.y * 0.024 + auto * 0.064, 267, 15, d);
  }
  globe.position.set(pose.x, pose.y, 0);
  globe.rotation.set(pose.tilt, pose.yaw, pose.roll, 'ZXY');
  touchShadow.position.x = under.position.x = pose.x + pose.roll * 2.47;
  touchShadow.material.opacity = clamp(0.98 - pose.y * 2);
  under.material.opacity = clamp(0.921 - pose.y);
  const scale = 1 + 0.218 * kick + 0.039 * sin(elapsed * 2.6);
  seal.scale.setScalar(scale);
  kick *= exp(-3.17 * dt);
  surge *= exp(-6 * dt);
  energy *= exp(-2.32 * dt);
}
function town(t, dt) {
  const wind = energy + 0.291 * (1 - smooth(0.498, 1.635, age));
  for (let { q, dir, tilt, delay } of topple) {
    const v = age - delay,
      w = smooth(0.106, 0.574, v);
    let lean = w * (1 - smooth(2.722, 3.665, v));
    if (v > 0.559 && v < 1.453) lean -= 0.194 * abs(sin((v - 0.559) * 11.5)) * exp(-(v - 0.559) * 3.421);
    q.rotation.z =
      dir * ((tilt > 1 ? 1.87 : 1.575) * lean - 0.153 * sin(PI * smooth(3.601, 4.075, v))) +
      0.105 * wind * sin(t * 11.88 + delay);
    q.rotation.order = 'ZXY';
    q.rotation.x = tilt * lean;
  }
  for (let { p, x, y, z, s, delay } of parcels) {
    let a = age - delay,
      h = smooth(0, 1.143, a),
      v = sin(h * PI);

    p.position.y =
      y +
      (1.209 + delay * 1.8 + 0.133 * cos(t * 7.174 + delay * 13)) * v +
      0.247 * sin(smooth(1.143, 1.795, a) * PI);
    p.position.x = x - (0.291 + 0.122 * sin(t * 6.496 + delay * 22)) * Math.sign(x) * v;
    p.position.z = z + 0.485 * v;
    p.rotation.set(
      v * (0.776 + 0.566 * sin(t * 8.156)),
      TAU * h * spin,
      Math.sign(x) * ((PI / 2) * smooth(0.195, 1.054, a) - (PI / 2) * smooth(3.079, 3.94, a)),
    );
  }
  for (let { g, phase, amt } of flutters) {
    g.rotation.z =
      amt * (0.008 * sin(t * 1.94 + phase) + 0.212 * wind * cos(t * 10.71 + phase) - pose.roll * 0.321);
  }
  for (let { s, phase, moon } of swings) {
    s.rotation.y = (moon ? 0.124 : 0.387) * sin(t * 1.287 + phase) + wind * 0.616 * sin(t * 8.174 + phase);
    s.rotation.z = (moon ? 0.37 : 0) + 0.086 * sin(t * 1.96 + phase) + wind * 0.682 * sin(t * 7.356 + phase);
  }
  for (let { dot, offset } of lamps)
    dot.material.opacity = 0.562 + 0.244 * sin(t * 3.71 + offset) + energy * 0.285;
  smoke.forEach((o, i) => {
    let h = (t * 0.274 + i / smoke.length) % 1;
    let size = 0.221 + 0.254 * h;
    o.position.set(
      -1.881 - 0.298 * h + 0.083 * sin(1.365 * t - h * 7) + wind * 0.141 * h,
      0.766 + h * 0.776,
      -0.38,
    );
    o.scale.set(size, size * 0.92, size);
    o.material.opacity = 0.351 * (1 - h) * smooth(0, 0.136, h);
  });
}
function transform(t) {
  const sink = smooth(0.662, 1.443, age);
  let rise = smooth(1.478, 2.379, age),
    left = age - 2.315;
  if (age >= 1.443 && chapter !== current) {
    shows[current].g.visible = false;
    current = chapter;
    shows[current].g.visible = true;
    chimes.reveal(current);
  }
  const out = age < 1.443;
  let scale = out ? 1 - sink : rise * (1 + 0.104 * sin(PI * rise));
  if (!out && left > 0) scale += 0.091 * sin(13.66 * left) * exp(-3.813 * left);
  const wobble = energy * 0.062 * sin((age + heldTime) * 16) + 0.081 * sin(PI * smooth(0.215, 0.682, age));
  stage.rotation.y = spin * TAU * (out ? sink : rise);
  stage.rotation.z = spin * wobble;
  stage.scale.set(
    max(0.0001, scale * (1 + wobble)),
    clamp(scale * (1 - abs(wobble) * 0.56), 0.0001, 1.011),
    max(0.0001, scale),
  );
  skyTint.value.copy(startTint).lerp(shows[chapter].tint, smooth(0.451, 2.682, age));
  magic.value = 0.512 * sin(PI * smooth(0.137, 3.776, age));
  shows[current].tick(t, energy);
}
let previous;
function animate(now) {
  requestAnimationFrame(animate);
  if (previous !== undefined && now - previous < 11) return;
  const dt = previous === undefined ? 1 / 60 : clamp((now - previous) * 0.001, 0, 0.052);
  previous = now;
  elapsed += dt;
  seconds.value = elapsed;
  if (grab && grab.started && surge > 0.285 && age >= 0.608 && age < 0.793) {
    heldTime += dt;
    phaseOffset = heldTime * 0.568;
  } else age += dt;
  if (queuedSpin && age > 3.34) trigger(queuedSpin, true);
  moveGlobe(dt);
  town(elapsed, dt);
  transform(elapsed);
  let run = smooth(0.032, 0.285, age) * (1 - smooth(2.773, 3.337, age));
  let loop =
    2 * smooth(0.15, 3.052, age) +
    phaseOffset +
    (Math.round(phaseOffset) - phaseOffset) * smooth(1.056, 2.816, age);
  waddle(
    elapsed,
    dt,
    age,
    run,
    loop,
    spin,
    phaseOffset + (Math.round(phaseOffset) - phaseOffset) * smooth(0.803, 2.61, age),
  );
  updateSnow(elapsed, dt, age, spin, energy);
  photograph();
}
requestAnimationFrame(animate);
