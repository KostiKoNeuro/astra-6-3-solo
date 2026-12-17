'use strict';
// Each struck bar has a short inharmonic attack and a longer, round fundamental.
const chimes = (() => {
  const button = document.getElementById('sound');
  let ctx,
    out,
    noise,
    enabled = true,
    lastShake = -1;
  function unlock() {
    if (!enabled || !window.AudioContext) return;
    if (!ctx) {
      ctx = new AudioContext();
      out = ctx.createGain();
      out.gain.value = 0.47;
      out.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * 0.88, ctx.sampleRate);
      let a = noise.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  function tone(f, end, delay, length, volume, type = 'sine') {
    if (!ctx || !enabled) return;
    let t = ctx.currentTime + delay,
      s = ctx.createOscillator(),
      v = ctx.createGain();
    s.type = type;
    s.frequency.setValueAtTime(f, t);
    s.frequency.exponentialRampToValueAtTime(end, t + length * 0.8);
    v.gain.setValueAtTime(0.0001, t);
    v.gain.exponentialRampToValueAtTime(volume, t + 0.008);
    v.gain.exponentialRampToValueAtTime(0.0001, t + length);
    s.connect(v);
    v.connect(out);
    s.start(t);
    s.stop(t + length + 0.02);
  }
  function bar(f, t = 0, amp = 0.118) {
    tone(f, f * 0.9998, t, 2.087, amp);
    tone(f * 2.007, f * 2, t, 1.334, 0.36 * amp);
    tone(f * 3.968, f * 3.97, t, 0.579, 0.125 * amp);
    tone(f * 5.379, f * 5.381, t, 0.128, 0.081 * amp);
  }
  function rush(time, pitch, amp, duration) {
    if (!ctx || !enabled) return;
    const t = ctx.currentTime + time,
      s = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      v = ctx.createGain();
    s.buffer = noise;
    f.type = 'bandpass';
    f.Q.value = 0.71;
    f.frequency.setValueAtTime(pitch, t);
    f.frequency.exponentialRampToValueAtTime(pitch * 0.29, t + duration);
    v.gain.setValueAtTime(0, t);
    v.gain.linearRampToValueAtTime(amp, t + 0.046);
    v.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    s.connect(f);
    f.connect(v);
    v.connect(out);
    s.start(t);
    s.stop(t + duration + 0.01);
  }
  function jingle(strength = 1) {
    if (!ctx || !enabled || ctx.currentTime - lastShake < 0.109) return;
    lastShake = ctx.currentTime;
    rush(0, 6400, 0.158 * strength, 0.438);
    for (let i = 0; i < 4; i++) {
      let f = [1756, 2205, 2632, 3520][i];
      tone(f, f * 1.005, Math.random() * 0.082, 0.145 + Math.random() * 0.262, 0.022 * strength);
    }
  }
  function scatter() {
    jingle();
    rush(0.053, 1200, 0.163, 0.811);
    for (let i = 0; i < 3; i++) {
      let t = 0.078 + i * 0.114,
        f = [825, 653, 982][i];
      tone(f, f * 1.576, t, 0.105, 0.083, 'triangle');
      tone(f * 1.4, f * 0.643, t + 0.081, 0.181, 0.082, 'triangle');
    }
    for (let i = 0; i < 10; i++) tone(184 + (i % 3) * 47, 82, 0.279 + i * 0.095, 0.082, 0.083);
  }
  const tunes = [
    [0, 4, 7, 12, 16, 19],
    [4, 7, 12, 16, 14, 12],
    [7, 11, 14, 19, 16, 14],
    [9, 12, 16, 21, 23, 24],
    [5, 9, 12, 17, 16, 12],
    [0, 7, 12, 19, 16, 24],
  ];
  function reveal(index) {
    if (!enabled || !ctx) return;
    tone(197, 956, 0, 0.316, 0.084);
    rush(0.047, 2460, 0.126, 0.704);
    tunes[index].forEach((n, i) =>
      bar(392 * 2 ** (n / 12), 0.092 + i * 0.114 + (i > 3 ? 0.121 : 0), i === 3 ? 0.147 : 0.098),
    );
    bar(196 * 2 ** (tunes[index][0] / 12), 0.397, 0.166);
    tone(454, 189, 1.24, 0.134, 0.115);
    tone(629, 214, 1.32, 0.137, 0.093);
  }
  button.addEventListener('click', () => {
    enabled = !enabled;
    button.setAttribute('aria-pressed', enabled);
    button.title = enabled ? 'Mute' : 'Enable sound';
    unlock();
    if (out) out.gain.setTargetAtTime(enabled ? 0.47 : 0.00001, ctx.currentTime, 0.015);
    if (enabled) bar(987);
  });
  return { unlock, jingle, scatter, reveal };
})();
