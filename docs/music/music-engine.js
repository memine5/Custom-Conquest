/* Background music made in code: no sound files. The player strings together written tunes, variations of them,
   soft passages and short silences for the mood of the moment, so it never repeats in the same order.
   Every different note is made once, kept, and reused. Used by the music page; not in the game yet. */
const MODES = {
  minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11],
  mixo: [0, 2, 4, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11], harmonic: [0, 2, 3, 5, 7, 8, 11], desert: [0, 1, 4, 5, 7, 8, 10],
};
/* ---------- instruments: each plays one note into `out` ---------- */
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const PAN = { lute: -0.3, harp: 0.3, box: 0.35, bell: 0.25, flute: 0.12, viol: -0.15, strings: 0, choir: 0, horn: -0.25, organ: 0.1, bass: 0, drone: 0, glass: 0.3, drum: 0, war: 0, shaker: 0.4, tamb: 0.35, anvil: -0.35, tick: 0.3, chops: 0.2, fiddle: 0.25, breath: -0.3, taiko: 0, brass: -0.1, rise: 0, swell: 0, boom: 0,
  whistle: 0.12, shawm: -0.12, violin: -0.15, pipes: 0.1, pipedrone: 0, voice: 0, trumpet: -0.2, guitar: -0.3, dulcimer: 0.3, gurdy: -0.2, marimba: 0.3, handpan: 0.25, dbass: 0, bodhran: 0, timpani: 0, claps: 0.25, stab: -0.2, fay: 0.2 };
const WET = { lute: 0.22, harp: 0.35, box: 0.4, bell: 0.55, flute: 0.35, viol: 0.35, strings: 0.4, choir: 0.6, horn: 0.45, organ: 0.35, bass: 0.1, drone: 0.25, glass: 0.55, drum: 0.2, war: 0.35, shaker: 0.1, tamb: 0.2, anvil: 0.4, tick: 0.25, chops: 0.2, fiddle: 0.3, breath: 0.5, taiko: 0.35, brass: 0.45, rise: 0.4, swell: 0.3, boom: 0.5,
  whistle: 0.4, shawm: 0.3, violin: 0.4, pipes: 0.25, pipedrone: 0.2, voice: 0.6, trumpet: 0.45, guitar: 0.25, dulcimer: 0.35, gurdy: 0.25, marimba: 0.3, handpan: 0.5, dbass: 0.2, bodhran: 0.2, timpani: 0.45, claps: 0.3, stab: 0.3, fay: 0.85 };
function env(p, t, a, hold, r, g) {
  p.setValueAtTime(0, t);
  p.linearRampToValueAtTime(g, t + a);
  p.setValueAtTime(g, t + Math.max(a, hold));
  p.linearRampToValueAtTime(0, t + Math.max(a, hold) + r);
}
/* a plucked string, worked out sample by sample (Karplus-Strong) and kept per pitch */
function pluckBuf(c, K, m, bright, secs, soft) {
  const key = m + "|" + bright + "|" + (soft || 0);
  if (K[key]) return K[key];
  const sr = c.sampleRate, f = hz(m), s = 0.5, P = sr / f - s, N = Math.floor(P - 0.1), d = P - N, C = (1 - d) / (1 + d);
  const n = Math.floor(sr * secs), b = c.createBuffer(1, n, sr), o = b.getChannelData(0), q = new Float32Array(N);
  let lp = 0, seed = 7 + m;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  for (let i = 0; i < N; i++) { lp += (rnd() - lp) * bright; q[i] = lp; }
  if (soft) for (let i = 0, x = 0; i < 2 * N; i++) { x += (q[i % N] - x) * bright; q[i % N] = x; } /* a round, nylon tone instead of a twang */
  let mean = 0; for (const x of q) mean += x / N;
  for (let i = 0; i < N; i++) q[i] -= mean;
  const dec = Math.pow(0.001, 1 / (f * (secs * 1.15)));
  let px = 0, pl = 0, pa = 0, k = 0, pk = 0;
  for (let i = 0; i < n; i++) {
    const x = q[k], l = x * (1 - s) + px * s, a = C * l + pl - C * pa;
    px = x; pl = l; pa = a; q[k] = a * dec; k = (k + 1) % N;
    const e = Math.min(1, i / (soft || 40)) * Math.min(1, (n - i) / (sr * 0.15));
    o[i] = x * e; pk = Math.max(pk, Math.abs(o[i]));
  }
  if (soft) { let e = 0; const w = Math.floor(sr / 4); for (let i = 0; i < w; i++) e += o[i] * o[i]; pk = Math.sqrt(e / w) * 3.4; } /* every pitch equally loud */
  for (let i = 0; i < n; i++) o[i] /= pk || 1;
  return (K[key] = b);
}
function noiseBuf(c, K) {
  if (K.noise) return K.noise;
  const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0);
  let s = 99;
  for (let i = 0; i < d.length; i++) d[i] = ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;
  return (K.noise = b);
}
function osc(c, out, type, f, t, end, det) {
  const o = c.createOscillator();
  o.type = type; o.frequency.value = f; if (det) o.detune.value = det;
  o.connect(out); o.start(t); o.stop(end);
  return o;
}
function wob(c, os, t, end, rate, cents, late) {
  const l = c.createOscillator(), g = c.createGain();
  l.frequency.value = rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(cents, t + late);
  l.connect(g); os.forEach((o) => g.connect(o.detune)); l.start(t); l.stop(end);
}
function filt(c, type, f, q, out) {
  const b = c.createBiquadFilter();
  b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(out);
  return b;
}
function hiss(c, K, out, t, d, g, type, f, q, a) {
  const s = c.createBufferSource(), v = c.createGain();
  s.buffer = noiseBuf(c, K); s.loop = true;
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + (a || 0.002)); v.gain.exponentialRampToValueAtTime(0.0008, t + d);
  s.connect(filt(c, type, f, q, v)); v.connect(out); s.start(t, (t * 0.37) % 1.5); s.stop(t + d + 0.02);
}
function thump(c, out, t, f0, f1, d, g) {
  const o = c.createOscillator(), v = c.createGain();
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d * 0.5);
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + 0.004); v.gain.exponentialRampToValueAtTime(0.0008, t + d);
  o.connect(v); v.connect(out); o.start(t); o.stop(t + d + 0.02);
}
/* soft = how many samples the start of a note takes: more is a gentler touch */
const pluck = (bright, secs, gain, soft) => (c, K, out, t, d, m, v) => {
  const s = c.createBufferSource(), g = c.createGain();
  s.buffer = pluckBuf(c, K, m, bright, secs, soft); g.gain.value = v * gain; s.connect(g); g.connect(out); s.start(t);
};
const partials = (list, secs, gain, fast) => (c, K, out, t, d, m, v) => {
  const f = hz(m);
  list.forEach(([r, a, l]) => {
    if (f * r > c.sampleRate * 0.45) return;
    const g = c.createGain(), e = t + secs * l;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * gain * a, t + fast); g.gain.exponentialRampToValueAtTime(0.0003, e);
    g.connect(out); osc(c, g, "sine", f * r, t, e + 0.02);
  });
};
const bowed = (dets, cut, a, r, gain, vib) => (c, K, out, t, d, m, v) => {
  const g = c.createGain(), end = t + Math.max(a, d) + r + 0.03, lp = filt(c, "lowpass", Math.min(9000, cut + hz(m) * 1.5), 0.6, g);
  env(g.gain, t, a, d, r, v * gain); g.connect(out);
  const os = dets.map((x) => osc(c, lp, "sawtooth", hz(m), t, end, x));
  if (vib) wob(c, os, t, end, 5.1, vib, Math.min(0.7, d * 0.6 + 0.05));
};
const peaks = (c, out, list) => { const i = c.createGain(); list.forEach(([f, q, a]) => { const g = c.createGain(); g.gain.value = a; g.connect(out); i.connect(filt(c, "bandpass", f, q, g)); }); return i; };
/* raises some tones of a sound, like a wooden body does */
const body = (c, out, list) => list.reduceRight((to, [f, q, db]) => { const b = filt(c, "peaking", f, q, to); b.gain.value = db; return b; }, out);
const INST = {
  lute: pluck(0.42, 1.9, 0.29, 190),
  harp: pluck(0.3, 2.8, 0.55),
  bass: pluck(0.16, 2.2, 0.75),
  box: partials([[1, 1, 1], [3.01, 0.22, 0.5], [6.2, 0.08, 0.2]], 1.7, 0.3, 0.003),
  bell: partials([[0.5, 0.4, 1], [1, 1, 0.9], [1.19, 0.35, 0.6], [2.01, 0.45, 0.5], [2.74, 0.22, 0.35], [4.1, 0.1, 0.2]], 4.6, 0.2, 0.004),
  glass: partials([[1, 1, 1], [2, 0.16, 0.8], [2.99, 0.08, 0.6], [1.003, 0.7, 1]], 2.6, 0.2, 0.06),
  flute(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.16, f = hz(m);
    env(g.gain, t, 0.055, d - 0.02, 0.13, v * 0.3); g.connect(out);
    const h = c.createGain(); h.gain.value = 0.16; h.connect(g);
    const h3 = c.createGain(); h3.gain.value = 0.07; h3.connect(g);
    const os = [osc(c, g, "sine", f, t, e), osc(c, h, "sine", f * 2, t, e), osc(c, h3, "sine", f * 3, t, e)];
    if (d > 0.35) wob(c, os, t, e, 5, 13, Math.min(0.6, d * 0.7));
    hiss(c, K, out, t, 0.12, v * 0.035, "bandpass", f * 2, 1.5, 0.02);
  },
  viol: bowed([-4, 5], 900, 0.13, 0.22, 0.12, 11),
  strings: bowed([-9, 0, 8], 650, 0.5, 0.7, 0.055, 0),
  chops: bowed([-6, 6], 500, 0.015, 0.09, 0.15, 0),
  fiddle: bowed([-3, 4], 2300, 0.03, 0.09, 0.1, 8),
  breath(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.3, f = hz(m);
    env(g.gain, t, 0.14, d, 0.25, v * 0.26); g.connect(out);
    const os = [osc(c, g, "sine", f, t, e)]; wob(c, os, t, e, 4.4, 16, 0.4);
    hiss(c, K, out, t, d + 0.25, v * 0.16, "bandpass", f * 2, 5, 0.12);
  },
  horn(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.3, f = hz(m), lp = filt(c, "lowpass", 300, 0.8, g);
    lp.frequency.setValueAtTime(f * 1.2, t); lp.frequency.linearRampToValueAtTime(f * 4, t + 0.16); lp.frequency.linearRampToValueAtTime(f * 2.4, t + Math.max(0.3, d));
    env(g.gain, t, 0.09, d, 0.26, v * 0.17); g.connect(out);
    osc(c, lp, "sawtooth", f, t, e, -3); osc(c, lp, "sawtooth", f, t, e, 4);
  },
  /* an ethereal flute: a soft breath, a pure tone with a slightly detuned twin, and an octave that blooms late */
  fay(c, K, out, t, d, m, v) {
    const g = c.createGain(), o2 = c.createGain(), e = t + d + 0.75, f = hz(m); env(g.gain, t, 0.05, d, 0.7, v * 0.2); g.connect(out);
    o2.gain.setValueAtTime(0, t); o2.gain.linearRampToValueAtTime(0.16, t + 0.45); o2.connect(g);
    wob(c, [osc(c, g, "sine", f, t, e, -4), osc(c, g, "sine", f, t, e, 5), osc(c, o2, "sine", f * 2, t, e, 7)], t, e, 4.4, 9, 0.35);
    hiss(c, K, out, t, 0.14, v * 0.05, "bandpass", f * 2, 1.4, 0.006); hiss(c, K, out, t, d + 0.5, v * 0.035, "bandpass", f * 3, 3, 0.08);
  },
  /* a horn that speaks at once, for chords that land with the drums */
  stab(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.2, f = hz(m), lp = filt(c, "lowpass", 300, 0.8, g);
    lp.frequency.setValueAtTime(f * 4.5, t); lp.frequency.linearRampToValueAtTime(f * 2, t + Math.max(0.15, d)); env(g.gain, t, 0.012, 0.05, Math.max(0.2, d), v * 0.2); g.connect(out);
    osc(c, lp, "sawtooth", f, t, e, -3); osc(c, lp, "sawtooth", f, t, e, 4);
  },
  organ(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.3;
    env(g.gain, t, 0.12, d, 0.25, v * 0.09); g.connect(out);
    [[1, 1], [2, 0.5], [3, 0.24], [4, 0.2]].forEach(([r, a]) => { const x = c.createGain(); x.gain.value = a; x.connect(g); osc(c, x, "sine", hz(m) * r, t, e, r * 2); });
  },
  choir(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + Math.max(0.7, d) + 0.95;
    env(g.gain, t, 0.7, d, 0.9, v * 0.2); g.connect(out);
    const fs = [[520, 5, 1], [900, 7, 0.55], [2500, 9, 0.16]].map(([f, q, a]) => { const x = c.createGain(); x.gain.value = a; x.connect(g); return filt(c, "bandpass", f, q, x); });
    [-11, 3, 10].forEach((dt, i) => { const mix = c.createGain(); mix.gain.value = 0.5; fs.forEach((f) => mix.connect(f)); const o = osc(c, mix, "sawtooth", hz(m), t, e, dt); wob(c, [o], t, e, 4.3 + i * 0.5, 9, 0.8); });
  },
  drone(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 1.6, lp = filt(c, "lowpass", 380, 1, g);
    env(g.gain, t, 1.4, d, 1.5, v * 0.13); g.connect(out);
    [[m, -5], [m, 5], [m + 7, 0]].forEach(([n, x]) => osc(c, lp, "sawtooth", hz(n), t, e, x));
    const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.21; lg.gain.value = 130; l.connect(lg); lg.connect(lp.frequency); l.start(t); l.stop(e);
  },
  drum(c, K, out, t, d, m, v) { thump(c, out, t, 150, 82, 0.3, v * 0.5); hiss(c, K, out, t, 0.06, v * 0.12, "bandpass", 900, 0.8); },
  war(c, K, out, t, d, m, v) { thump(c, out, t, 105, 46, 0.75, v * 0.85); hiss(c, K, out, t, 0.12, v * 0.2, "lowpass", 420, 0.7); },
  /* the film score players: a deep drum, dark brass, a rise and the hit it lands on */
  taiko(c, K, out, t, d, m, v) { thump(c, out, t, 92, 38, 1.05, v * 1.0); thump(c, out, t, 190, 70, 0.16, v * 0.3); hiss(c, K, out, t, 0.09, v * 0.26, "bandpass", 700, 0.6); },
  brass(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.4, f = hz(m), lp = filt(c, "lowpass", 300, 0.9, g);
    lp.frequency.setValueAtTime(f, t); lp.frequency.linearRampToValueAtTime(f * 5 + 300, t + 0.22); lp.frequency.linearRampToValueAtTime(f * 3 + 200, t + Math.max(0.4, d));
    env(g.gain, t, 0.1, d, 0.35, v * 0.13); g.connect(out);
    [-9, 0, 8].forEach((x) => osc(c, lp, "sawtooth", f, t, e, x));
  },
  rise(c, K, out, t, d, m, v) {
    const g = c.createGain(), bp = filt(c, "bandpass", 300, 0.8, g), n = c.createBufferSource(); n.buffer = noiseBuf(c, K);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * 0.34, t + 1); g.gain.linearRampToValueAtTime(0, t + 1.06); g.connect(out);
    bp.frequency.setValueAtTime(260, t); bp.frequency.exponentialRampToValueAtTime(3600, t + 1); n.connect(bp); n.start(t); n.stop(t + 1.1);
    for (let i = 0; i < 8; i++) thump(c, out, t + 0.2 + i * 0.1, 120, 60, 0.16, v * (0.05 + i * 0.035));
  },
  /* the countdown: wind and a drum roll that grow over the whole time */
  swell(c, K, out, t, d, m, v) {
    const g = c.createGain(), bp = filt(c, "bandpass", 200, 0.7, g), n = c.createBufferSource(); n.buffer = noiseBuf(c, K); n.loop = true;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.05, t + d * 0.4); g.gain.exponentialRampToValueAtTime(v * 0.34, t + d); g.gain.linearRampToValueAtTime(0, t + d + 0.06); g.connect(out);
    bp.frequency.setValueAtTime(200, t); bp.frequency.exponentialRampToValueAtTime(3400, t + d); n.connect(bp); n.start(t); n.stop(t + d + 0.1);
    for (let i = 0, x = 0.3; x < d - 0.05; i++, x += 0.105) thump(c, out, t + x, 116, 58, 0.18, v * (0.03 + 0.34 * (x / d) ** 2.2) * (i % 2 ? 0.8 : 1));
  },
  boom(c, K, out, t, d, m, v) { thump(c, out, t, 74, 28, 2, v * 1.15); thump(c, out, t, 180, 60, 0.3, v * 0.5); hiss(c, K, out, t, 1.6, v * 0.2, "highpass", 2600, 0.5); hiss(c, K, out, t, 0.25, v * 0.4, "lowpass", 600, 0.6); },
  shaker(c, K, out, t, d, m, v) { hiss(c, K, out, t, 0.07, v * 0.12, "highpass", 5200, 0.7, 0.012); },
  tamb(c, K, out, t, d, m, v) { hiss(c, K, out, t, 0.16, v * 0.12, "bandpass", 7400, 2.2); },
  tick(c, K, out, t, d, m, v) { hiss(c, K, out, t, 0.03, v * 0.35, "bandpass", 2300, 7); },
  anvil: (c, K, out, t, d, m, v) => partials([[1, 1, 1], [1.51, 0.7, 0.7], [2.63, 0.5, 0.4], [4.2, 0.3, 0.2]], 0.9, 0.16, 0.002)(c, K, out, t, d, 79, v),
  whistle(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.12, f = hz(m); env(g.gain, t, 0.03, d - 0.02, 0.1, v * 0.3); g.connect(out);
    const os = [[1, 1], [2, 0.22], [3, 0.1], [4, 0.03]].map(([r, a]) => { const x = c.createGain(); x.gain.value = a; x.connect(g); return osc(c, x, "sine", f * r, t, e); });
    os.forEach((o) => { o.detune.setValueAtTime(-70, t); o.detune.linearRampToValueAtTime(0, t + 0.05); });
    if (d > 0.35) wob(c, os, t, e, 5.6, 18, Math.min(0.5, d * 0.6));
    hiss(c, K, out, t, 0.07, v * 0.09, "bandpass", f * 2, 1.2, 0.01); hiss(c, K, out, t, d + 0.1, v * 0.03, "highpass", 3500, 0.7, 0.05);
  },
  shawm(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.15; env(g.gain, t, 0.045, d, 0.12, v * 0.2); g.connect(out);
    const p = peaks(c, g, [[620, 1.2, 0.6], [1150, 3, 1], [2700, 4, 0.55]]), os = [osc(c, p, "sawtooth", hz(m), t, e), osc(c, p, "square", hz(m), t, e, 3)];
    if (d > 0.3) wob(c, os, t, e, 5.3, 14, Math.min(0.6, d * 0.6));
  },
  violin(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.3; env(g.gain, t, 0.09, d, 0.24, v * 0.13); g.connect(out);
    const lp = filt(c, "lowpass", 4200, 0.5, body(c, g, [[290, 1.4, 5], [480, 1.6, 4], [1500, 1, -5], [2700, 1.4, 4]])), os = [osc(c, lp, "sawtooth", hz(m), t, e)];
    os[0].detune.setValueAtTime(-25, t); os[0].detune.linearRampToValueAtTime(0, t + 0.08); wob(c, os, t, e, 5.8, 20, Math.min(0.55, 0.2 + d * 0.4));
    hiss(c, K, out, t, 0.12, v * 0.02, "bandpass", 3000, 1, 0.02);
  },
  pipes(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.03, p = peaks(c, g, [[900, 1.5, 0.8], [1700, 3, 0.9], [3100, 4, 0.4]]); env(g.gain, t, 0.012, d, 0.03, v * 0.2); g.connect(out);
    /* a quick higher note opens each longer one, as pipers do */
    [osc(c, p, "sawtooth", hz(m), t, e, -3), osc(c, p, "square", hz(m), t, e, 4)].forEach((o) => { if (d > 0.4) { o.detune.setValueAtTime(400, t); o.detune.setValueAtTime(0, t + 0.045); } });
  },
  pipedrone(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.3, lp = filt(c, "lowpass", 1100, 0.7, g); env(g.gain, t, 0.15, d, 0.25, v * 0.12); g.connect(out);
    osc(c, lp, "sawtooth", hz(m), t, e, -4); osc(c, lp, "sawtooth", hz(m) * 2, t, e, 5);
  },
  voice(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.45; env(g.gain, t, 0.16, d, 0.4, v * 0.2); g.connect(out);
    const p = peaks(c, g, [[760, 5, 1], [1180, 7, 0.6], [2800, 9, 0.22], [350, 1, 0.35]]), o = osc(c, p, "sawtooth", hz(m), t, e);
    o.detune.setValueAtTime(-60, t); o.detune.linearRampToValueAtTime(0, t + 0.12); wob(c, [o], t, e, 5.2, 28, Math.min(0.8, 0.25 + d * 0.5));
    hiss(c, K, out, t, d + 0.2, v * 0.02, "bandpass", 1800, 1, 0.1);
  },
  trumpet(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.18, f = hz(m), lp = filt(c, "lowpass", 400, 1, g); env(g.gain, t, 0.035, d, 0.14, v * 0.13); g.connect(out);
    lp.frequency.setValueAtTime(f * 1.5, t); lp.frequency.linearRampToValueAtTime(f * 7, t + 0.07); lp.frequency.linearRampToValueAtTime(f * 4.5, t + Math.max(0.2, d));
    const os = [osc(c, lp, "sawtooth", f, t, e, -2), osc(c, lp, "sawtooth", f, t, e, 3)]; if (d > 0.5) wob(c, os, t, e, 5.4, 9, d * 0.7);
  },
  guitar(c, K, out, t, d, m, v) {
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = pluckBuf(c, K, m, 0.62, 2.6, 110); g.gain.value = v * 0.3; s.connect(filt(c, "lowpass", 3200, 0.5, body(c, g, [[115, 1.5, 4], [230, 1.5, 5], [1600, 0.8, -4]]))); g.connect(out); s.start(t);
  },
  dulcimer(c, K, out, t, d, m, v) {
    partials([[1, 1, 1], [1.004, 0.8, 0.95], [2.004, 0.55, 0.7], [3.01, 0.35, 0.5], [4.03, 0.22, 0.35], [6.1, 0.1, 0.2]], 2.1, 0.13, 0.002)(c, K, out, t, d, m, v); hiss(c, K, out, t, 0.03, v * 0.06, "bandpass", 2600, 1);
  },
  gurdy(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.1, p = peaks(c, g, [[480, 1.4, 0.8], [1300, 2.5, 0.9], [2500, 4, 0.45]]), l = c.createOscillator(), a = c.createGain(); env(g.gain, t, 0.05, d, 0.09, v * 0.15); g.connect(out);
    osc(c, p, "sawtooth", hz(m), t, e, -5); osc(c, p, "sawtooth", hz(m), t, e, 6); l.type = "triangle"; l.frequency.value = 9; a.gain.value = v * 0.035; l.connect(a); a.connect(g.gain); l.start(t); l.stop(t + d);
  },
  marimba(c, K, out, t, d, m, v) { partials([[1, 1, 1], [3.95, 0.28, 0.35], [9.6, 0.09, 0.12]], 1.1, 0.32, 0.003)(c, K, out, t, d, m, v); hiss(c, K, out, t, 0.02, v * 0.07, "bandpass", 1400, 1); },
  handpan: partials([[1, 1, 1], [1.004, 0.4, 1], [2.002, 0.5, 0.75], [3.0, 0.3, 0.5], [5.1, 0.05, 0.15]], 3, 0.24, 0.008),
  dbass(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.3, lp = filt(c, "lowpass", 620, 0.7, body(c, g, [[100, 1.2, 3], [240, 1.3, 3]])); env(g.gain, t, 0.12, d, 0.26, v * 0.26); g.connect(out);
    wob(c, [osc(c, lp, "sawtooth", hz(m), t, e, -3), osc(c, lp, "sawtooth", hz(m), t, e, 4)], t, e, 4.6, 7, 0.5);
  },
  /* drums: a stronger hit is also a deeper one, m picks the tone */
  bodhran(c, K, out, t, d, m, v) { thump(c, out, t, m > 40 ? 175 : 118, m > 40 ? 120 : 68, m > 40 ? 0.16 : 0.34, v * 0.6); hiss(c, K, out, t, 0.035, v * 0.16, "bandpass", m > 40 ? 1900 : 900, 0.9); },
  timpani(c, K, out, t, d, m, v) { const f = hz(m); thump(c, out, t, f * 1.06, f, 1.5, v * 0.5); [[1.5, 0.2, 1], [1.98, 0.13, 0.7]].forEach(([r, a, l]) => thump(c, out, t, f * r, f * r * 0.995, l, v * a)); hiss(c, K, out, t, 0.06, v * 0.14, "lowpass", 700, 0.7); },
  claps(c, K, out, t, d, m, v) { [0, 0.011, 0.019, 0.032].forEach((x, i) => hiss(c, K, out, t + x, i === 3 ? 0.13 : 0.03, v * (i === 3 ? 0.4 : 0.26), "bandpass", 1150 + i * 170, 1.1)); },
};
const PERC = ["drum", "war", "shaker", "tamb", "tick", "anvil", "taiko", "rise", "boom", "bodhran", "timpani", "claps"];
/* all percussion, 1 = as written above. It is worked into the notes when they are made, so it costs nothing while playing. */
const PERCUP = 1.25;


/* ---------- the songs ----------
   mel: bars split by |, notes as step:beats (8 = the octave, 0 = the step below 1, r = rest). ch: one chord per bar.
   Every song has D as its home note, so one can follow another. A and B open a song; C, D and E below are the tunes of its later chapters.
   extra: players only this song has. rare: tunes for special players, about one section in five. bow, timp, claps: the bowed bass, the tuned drums and the hand claps fit here. */
const HINT4 = { ch: [1, 7, 6, 5], mel: "5:1.5 4:.5 3:1 1:1|2:1.5 3:.5 4:1 2:1|3:1.5 2:.5 1:1 3:1|2:3 r:1" };
const HINT3 = { ch: [1, 7, 6, 5], mel: "5:1.5 4:.5 3:1|2:1 4:2|3:1.5 2:.5 1:1|2:3" };
const WALTZ = [[0, 0], [0.5, 2], [1, 3], [1.5, 4], [2, 3], [2.5, 2]], WALTZ2 = [[0, 0], [1, 3], [2, 4]], JIG = [[0, 0], [1, 2], [1.5, 3], [2.5, 2]];
const WAVE = [[0, 0], [0.5, 2], [1, 3], [1.5, 4], [2, 5], [2.5, 4], [3, 3], [3.5, 2]], ROLL = [[0, 0], [1, 2], [1.5, 3], [2.5, 4], [3, 3]], SLOW = [[0, 0], [1.5, 3], [3, 4]], MARCH = [[0, 0], [0.5, 2], [1, 3], [2, 0], [2.5, 2], [3, 3]];
const PULSE = [[0, 0], [0.75, 0], [1.5, 2], [2, 0], [2.75, 0], [3.5, 1]], RUN = [[0, 0], [0.5, 0], [1, 1], [1.5, 0], [2, 2], [2.5, 0], [3, 1], [3.5, 2]];
const GALLOP = [[0, 0], [0.5, 0], [0.75, 0], [1, 1], [1.5, 0], [1.75, 0], [2, 0], [2.5, 0], [2.75, 0], [3, 1], [3.5, 0], [3.75, 0]], RACE = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i / 2, i % 4 === 3 ? 1 : 0]);
const SONGS = [
  { id: "hearth", mood: "neutral", name: "Hearthside", feel: "A slow waltz, warm and unhurried.", bpm: 104, beats: 3, mode: "dorian", arps: [["lute", WALTZ], ["guitar", WALTZ], ["harp", WALTZ2], ["marimba", WALTZ]], leads: ["flute", "viol", "lute", "shawm", "violin"], perc: [["drum", [[0, 0.4], [2, 0.2]]]],
    A: { ch: [1, 1, 7, 7, 1, 4, 5, 1], mel: "1:1 3:1 5:1|5:1.5 4:.5 3:1|4:1 2:1 0:1|2:3|1:1 3:1 5:1|6:1.5 5:.5 4:1|2:1 4:.5 2:.5 0:1|1:3" },
    B: { ch: [3, 3, 7, 7, 1, 4, 5, 1], mel: "7:1.5 8:.5 7:1|5:2 3:1|4:1.5 5:.5 6:1|4:2 2:1|5:1 3:1 1:1|4:1.5 5:.5 6:1|5:1 4:1 2:1|1:3" } },
  { id: "market", jig: true, mood: "neutral", name: "Market road", feel: "A light jig with a frame drum.", bpm: 144, beats: 3, mode: "mixo", arps: [["lute", JIG], ["dulcimer", JIG], ["marimba", JIG]], leads: ["flute", "viol", "lute", "whistle", "violin"], claps: 1, perc: [["drum", [[0, 0.42], [1, 0.15], [1.5, 0.26], [2.5, 0.15]]], ["tamb", [[1.5, 0.28]]]],
    A: { ch: [1, 1, 7, 7, 1, 4, 5, 1], mel: "1:1 2:.5 3:1 5:.5|5:1 6:.5 5:1 3:.5|4:1 5:.5 4:1 2:.5|2:1.5 0:1.5|1:1 2:.5 3:1 5:.5|6:1 8:.5 6:1 4:.5|5:1 4:.5 2:1 0:.5|1:3" },
    B: { ch: [1, 7, 4, 1, 1, 7, 5, 1], mel: "8:1.5 8:1 5:.5|7:1 6:.5 4:1.5|6:1.5 6:1 4:.5|5:1 4:.5 3:1.5|8:1 9:.5 8:1 5:.5|7:1 8:.5 7:1 4:.5|5:1 4:.5 2:1 4:.5|3:1.5 1:1.5" } },
  { id: "sails", mood: "neutral", name: "Open sails", feel: "Harp waves and a hopeful tune.", bpm: 88, beats: 4, mode: "lydian", arps: [["harp", WAVE], ["handpan", ROLL], ["harp", ROLL], ["guitar", WAVE]], leads: ["horn", "viol", "flute", "whistle", "violin"], perc: [["drum", [[0, 0.36], [1.5, 0.16], [2, 0.26], [3.5, 0.16]]]],
    A: { ch: [1, 1, 2, 2, 6, 5, 1, 5], mel: "1:1.5 3:.5 5:2|7:1.5 6:.5 5:2|6:1.5 5:.5 4:1 6:1|9:3 r:1|8:1.5 7:.5 6:1 3:1|5:2 2:2|3:1.5 4:.5 5:1 3:1|2:3 r:1" },
    B: { ch: [6, 3, 4, 1, 6, 2, 5, 5], mel: "10:2 8:1 6:1|7:3 5:1|8:1.5 6:.5 4:2|5:3 3:1|6:1 8:1 10:2|9:1.5 8:.5 6:2|5:1.5 6:.5 7:1 9:1|7:3 r:1" } },
  { id: "orchard", mood: "neutral", name: "Orchard lane", feel: "Sunny and simple, for a quiet turn.", bpm: 84, beats: 4, mode: "major", arps: [["lute", ROLL], ["guitar", ROLL], ["harp", ROLL], ["marimba", ROLL]], leads: ["flute", "lute", "viol", "violin", "whistle"], perc: [["shaker", [[1, 0.3], [2, 0.16], [3, 0.3]]]],
    A: { ch: [1, 5, 6, 4, 1, 4, 5, 1], mel: "3:1 5:1 5:.5 6:.5 5:1|4:1 2:1 2:2|1:1 3:1 6:2|6:1 4:1 5:1 4:1|3:1 5:1 8:1.5 7:.5|6:1 8:1 6:2|5:1 4:.5 3:.5 2:2|1:3 r:1" },
    B: { ch: [4, 1, 2, 5, 4, 1, 5, 1], mel: "6:1.5 7:.5 8:1 6:1|5:2 3:2|4:1 6:1 5:.5 4:.5 2:1|5:3 r:1|8:1.5 7:.5 6:1 4:1|5:1 3:1 5:2|4:1 3:1 2:1 0:1|1:3 r:1" } },
  { id: "candle", mood: "neutral", name: "Candle hour", feel: "Late at night, almost a lullaby.", bpm: 80, beats: 3, mode: "minor", arps: [["harp", WALTZ2], ["handpan", WALTZ2], ["lute", WALTZ], ["guitar", WALTZ]], leads: ["viol", "flute", "glass", "violin"], rare: ["voice"], perc: [],
    A: { ch: [1, 4, 7, 3, 6, 4, 5, 1], mel: "5:2 3:1|4:2 6:1|4:1.5 3:.5 2:1|3:3|1:1 3:1 6:1|6:1 5:1 4:1|2:2 4:1|1:3" },
    B: { ch: [3, 7, 1, 1, 6, 3, 5, 1], mel: "7:2 5:1|4:1 2:1 4:1|5:2 8:1|7:1 5:2|6:2 8:1|7:1 5:1 3:1|4:1 2:1 0:1|1:3" } },
  { id: "banners", mood: "victory", name: "Banners", feel: "A proud march that starts at a distance.", bpm: 104, beats: 4, mode: "mixo", arps: [["lute", MARCH], ["dulcimer", MARCH]], leads: ["horn", "viol", "flute", "trumpet", "violin"], rare: ["pipes"], timp: 1, bow: 1,
    A: { ch: [1, 1, 7, 4, 1, 5, 4, 1], mel: "1:1 1:.5 2:.5 3:1 5:1|5:1.5 6:.5 5:2|7:1 7:.5 6:.5 4:1 2:1|4:1.5 5:.5 6:2|8:1 8:.5 7:.5 5:1 3:1|5:1 4:.5 3:.5 2:2|4:1 6:1 5:.5 4:.5 2:1|1:3 r:1" },
    B: { ch: [4, 1, 7, 1, 4, 6, 7, 1], mel: "6:1.5 6:.5 8:1 6:1|5:1 3:1 5:2|4:1 5:.5 6:.5 7:1 9:1|8:3 r:1|8:1.5 7:.5 6:1 4:1|6:1 8:1 10:2|9:1 7:1 4:1 7:1|8:3 r:1" } },
  { id: "gates", mood: "victory", name: "Road to the gates", feel: "The whole army, in step.", bpm: 112, beats: 4, mode: "major", arps: [["lute", MARCH], ["dulcimer", MARCH], ["harp", WAVE]], leads: ["horn", "viol", "trumpet", "violin"], rare: ["pipes"], timp: 1, bow: 1,
    A: { ch: [1, 4, 5, 1, 6, 4, 5, 1], mel: "5:1 8:1.5 7:.5 8:1|6:1 4:1 6:2|5:1 5:.5 4:.5 2:1 5:1|3:3 r:1|8:1 10:1.5 9:.5 8:1|6:1.5 7:.5 8:2|7:1 5:1 9:1 7:1|8:3 r:1" },
    B: { ch: [6, 3, 4, 1, 2, 5, 5, 1], mel: "10:1.5 9:.5 8:1 6:1|7:1 5:1 7:2|6:1 8:1 6:1 4:1|5:2 3:2|4:1 6:1 9:1.5 8:.5|7:2 5:2|5:1 6:.5 7:.5 9:1 7:1|8:3 r:1" } },
  { id: "feast", jig: true, mood: "victory", name: "Feast of swords", feel: "A bright dance: the win is nearly yours.", bpm: 162, beats: 3, mode: "mixo", arps: [["lute", JIG], ["dulcimer", JIG], ["guitar", JIG]], leads: ["flute", "viol", "horn", "whistle", "violin"], rare: ["pipes"], timp: 1, claps: 1,
    A: { ch: [1, 1, 7, 5, 1, 4, 7, 1], mel: "5:1 5:.5 6:1 5:.5|8:1 7:.5 5:1.5|7:1 6:.5 4:1 6:.5|5:1 4:.5 2:1.5|3:1 4:.5 5:1 3:.5|6:1 5:.5 4:1 6:.5|7:1 6:.5 4:1 2:.5|1:3" },
    B: { ch: [1, 4, 1, 5, 1, 4, 7, 1], mel: "8:1 9:.5 10:1 8:.5|8:1 6:.5 4:1.5|5:1 8:.5 10:1 8:.5|9:1.5 7:1 5:.5|8:1 9:.5 10:1 9:.5|8:1 6:.5 8:1 6:.5|7:1 9:.5 7:1 4:.5|8:3" } },
  { id: "riding", mood: "victory", name: "Riding home", feel: "Galloping back with good news.", bpm: 138, beats: 4, mode: "major", arps: [["lute", MARCH], ["guitar", MARCH], ["harp", ROLL]], leads: ["fiddle", "horn", "viol", "trumpet", "violin"], rare: ["pipes"], claps: 1, extra: [{ i: "chops", k: "bass", pat: GALLOP, len: 0.25, oct: 0, v: 0.34, y: "drum" }],
    A: { ch: [1, 1, 4, 5, 1, 4, 5, 1], mel: "5:1 5:.5 6:.5 5:1 3:1|1:1 3:1 5:2|6:1 6:.5 5:.5 4:1 6:1|5:3 2:1|8:1 8:.5 7:.5 8:1 5:1|6:1 4:1 8:2|7:1 5:.5 7:.5 9:1 7:1|8:3 r:1" },
    B: { ch: [6, 4, 1, 5, 6, 4, 5, 1], mel: "10:1.5 9:.5 8:1 6:1|8:1 6:1 4:2|5:1 8:1 10:1 8:1|9:3 r:1|10:1 10:.5 9:.5 8:1 10:1|11:1.5 10:.5 8:1 6:1|7:1 9:1 7:1 5:1|8:3 r:1" } },
  { id: "crown", mood: "victory", name: "The crown", feel: "Slow and grand, like a coronation.", bpm: 66, beats: 4, mode: "major", arps: [["harp", WAVE], ["dulcimer", ROLL], ["harp", ROLL]], leads: ["horn", "organ", "viol", "trumpet", "violin"], timp: 1, bow: 1, extra: [{ i: "choir", k: "pad", oct: -1, v: 0.26, max: 2 }],
    A: { ch: [1, 4, 1, 5, 6, 4, 5, 1], mel: "1:2 3:1 5:1|6:3 4:1|5:2 8:1.5 7:.5|7:2 5:2|8:2 6:1 3:1|6:1.5 7:.5 8:2|7:2 9:1 7:1|8:3 r:1" },
    B: { ch: [6, 3, 4, 1, 2, 6, 5, 1], mel: "10:2 8:2|7:3 5:1|6:1.5 7:.5 8:2|5:3 r:1|6:2 9:2|8:1.5 9:.5 10:2|9:2 7:1 5:1|8:3 r:1" } },
  { id: "wall", mood: "danger", name: "Under the wall", feel: "A heartbeat, low voices, something outside.", bpm: 60, beats: 4, mode: "phrygian", arps: [["harp", SLOW], ["dulcimer", SLOW]], leads: ["viol", "organ", "shawm"], rare: ["voice", "gurdy"], bow: 1,
    A: { ch: [1, 1, 2, 1, 4, 1, 7, 1], mel: "r:2 1:2|3:3 2:1|2:2 4:2|1:4|4:2 3:1 1:1|3:2 5:2|2:1 4:1 2:2|1:4" },
    B: { ch: [6, 6, 2, 2, 4, 1, 7, 1], mel: "6:3 5:1|3:4|4:2 6:2|6:2 4:2|4:2 1:2|5:3 3:1|4:1 2:1 0:2|1:4" } },
  { id: "watch", mood: "danger", name: "The long watch", feel: "A quiet pulse under distant horns.", bpm: 88, beats: 4, mode: "phrygian", arps: [["bass", PULSE]], leads: ["horn", "viol", "shawm"], rare: ["voice"], bow: 1,
    A: { ch: [1, 1, 2, 2, 1, 1, 7, 7], mel: "r:4|5:3 6:1|6:2 4:2|4:4|r:4|5:2 3:2|2:2 4:2|0:4" },
    B: { ch: [4, 4, 1, 1, 2, 2, 1, 1], mel: "6:3 5:1|4:4|5:2 3:2|1:4|2:2 4:2|6:4|5:3 4:1|3:4" } },
  { id: "noway", mood: "danger", name: "No way back", feel: "Sad and brave at the same time.", bpm: 104, beats: 4, mode: "minor", arps: [["bass", PULSE], ["harp", ROLL]], leads: ["viol", "horn", "violin", "shawm"], rare: ["gurdy", "voice"], bow: 1,
    A: { ch: [1, 6, 3, 7, 1, 6, 4, 5], mel: "5:2 8:1 7:1|6:3 5:1|7:1.5 6:.5 5:1 3:1|4:3 2:1|5:2 8:1 9:1|10:2 8:1 6:1|6:1 5:1 4:2|2:3 r:1" },
    B: { ch: [6, 7, 1, 1, 4, 3, 5, 1], mel: "3:1 6:1 8:2|9:2 7:2|8:1.5 7:.5 5:2|3:3 1:1|4:1 6:1 8:1 6:1|7:2 5:2|5:1 4:1 2:2|1:3 r:1" } },
  { id: "stand", mood: "danger", name: "Last stand", feel: "Everything at the gate, now.", bpm: 126, beats: 4, mode: "harmonic", arps: [["bass", RUN]], leads: ["horn", "viol", "violin", "trumpet"], rare: ["gurdy"], bow: 1,
    A: { ch: [1, 1, 6, 5, 1, 4, 5, 1], mel: "1:1 1:.5 2:.5 3:1 1:1|5:2 4:1 3:1|6:1.5 5:.5 3:1 1:1|2:2 0:2|1:1 1:.5 2:.5 3:1 5:1|6:1 4:1 8:2|7:1 5:1 4:1 2:1|1:3 r:1" },
    B: { ch: [6, 4, 1, 5, 6, 4, 5, 1], mel: "8:1.5 7:.5 6:2|6:1 4:1 8:2|5:1 8:1 5:1 3:1|7:2 5:2|8:1 10:1 8:1 6:1|4:1 6:1 8:1 6:1|5:1 4:1 2:1 0:1|1:3 r:1" } },
  { id: "hunt", mood: "danger", name: "The hunt", feel: "Restless. Something is right behind you.", bpm: 144, beats: 4, mode: "minor", arps: [["bass", RUN], ["harp", ROLL]], leads: ["viol", "horn", "fiddle", "shawm", "violin"], rare: ["gurdy"], bow: 1, extra: [{ i: "chops", k: "bass", pat: RACE, len: 0.3, oct: 0, v: 0.4, max: 2, y: "drum" }],
    A: { ch: [1, 1, 6, 7, 1, 4, 5, 1], mel: "1:.5 2:.5 3:1 5:1 3:1|1:1 5:1 3:2|6:1 5:.5 3:.5 1:1 3:1|4:2 2:2|1:.5 2:.5 3:1 5:1 8:1|6:1.5 5:.5 4:1 6:1|7:1 5:1 2:1 4:1|1:3 r:1" },
    B: { ch: [6, 7, 3, 4, 6, 7, 5, 1], mel: "8:1 6:.5 8:.5 10:1 8:1|9:1 7:1 4:2|7:1.5 5:.5 3:1 5:1|4:1 6:1 8:2|10:1 8:1 6:1 8:1|9:1.5 8:.5 7:1 4:1|5:1 7:1 5:1 2:1|1:3 r:1" } },
  { id: "menu", mood: "menu", name: "The realm", feel: "The main theme, soft and slow.", bpm: 72, beats: 4, mode: "minor", arps: [["harp", ROLL], ["guitar", ROLL], ["harp", WAVE]], leads: ["flute", "viol", "box", "violin"], rare: ["voice"], perc: [],
    A: { ch: [1, 7, 6, 7, 1, 3, 4, 5], mel: "5:1.5 4:.5 3:1 1:1|2:1.5 3:.5 4:1 2:1|3:1.5 2:.5 1:1 3:1|2:3 r:1|5:1.5 4:.5 3:1 5:1|7:1.5 6:.5 5:2|6:1 5:1 4:1 6:1|5:3 r:1" },
    B: { ch: [6, 7, 1, 1, 4, 3, 4, 5], mel: "8:1.5 9:.5 10:1 8:1|9:2 7:1 9:1|8:1.5 7:.5 5:2|3:1 4:1 5:2|6:1.5 5:.5 4:1 6:1|5:1.5 4:.5 3:2|4:1 6:1 5:1 4:1|2:3 r:1" } },
];
/* the tunes of the later chapters: [chords, tune] */
const CHAPTERS = {
  hearth: {
    C: ["41714351", "6:1 8:1 6:1|5:2 3:1|4:1.5 3:.5 2:1|3:3|4:1 6:1 8:1|7:1.5 6:.5 5:1|2:1 4:1 0:1|1:3"],
    D: ["13417451", "5:3|7:2 5:1|6:2 4:1|5:3|4:2 2:1|1:2 4:1|2:2 0:1|1:3"],
  },
  market: {
    C: ["41744151", "6:1 5:.5 4:1 6:.5|8:1 6:.5 5:1.5|7:1 6:.5 4:1 2:.5|4:1 5:.5 6:1.5|8:1 7:.5 6:1 4:.5|5:1 6:.5 5:1 3:.5|2:1 4:.5 5:1 2:.5|1:3"],
    D: ["17151751", "3:1.5 5:1.5|4:1.5 2:1.5|3:1 4:.5 5:1.5|2:3|3:1.5 5:1.5|7:1 6:.5 4:1.5|5:1 4:.5 2:1.5|1:3"],
    E: ["14171471", "5:.5 6:.5 5:.5 3:1 5:.5|6:.5 7:.5 6:.5 4:1.5|5:1 8:.5 8:1 7:.5|7:1 6:.5 4:1.5|5:.5 6:.5 5:.5 3:1 5:.5|8:1 6:.5 4:1 6:.5|7:1 4:.5 2:1 4:.5|1:1.5 1:1.5"],
  },
  sails: {
    C: ["15621521", "3:1.5 4:.5 5:1 8:1|9:2 7:2|8:1.5 7:.5 6:1 3:1|4:3 r:1|5:1 8:1 10:1.5 9:.5|9:1 7:1 5:2|6:1.5 4:.5 2:1 4:1|3:3 r:1"],
    D: ["65126521", "8:4|7:2 5:2|5:3 3:1|6:4|10:2 8:2|9:3 7:1|6:2 4:2|5:3 r:1"],
  },
  orchard: {
    C: ["64156451", "8:1 7:.5 6:.5 3:2|4:1 6:1 8:1 6:1|5:1.5 6:.5 5:1 3:1|2:3 r:1|8:1 10:1 8:1 6:1|6:1 8:.5 7:.5 6:1 4:1|5:1 7:1 9:1 7:1|8:3 r:1"],
    D: ["14152651", "5:2 3:2|6:2 4:2|5:3 1:1|2:4|4:2 2:2|3:2 1:2|2:1.5 1:.5 0:2|1:3 r:1"],
  },
  candle: {
    C: ["67146751", "8:2 6:1|7:2 4:1|5:3|6:1 4:1 6:1|8:1.5 7:.5 6:1|9:2 7:1|7:1 5:1 2:1|3:2 1:1"],
    D: ["16417351", "1:3|3:2 1:1|4:2 6:1|5:3|4:2 2:1|3:2 5:1|2:3|1:3"],
  },
  banners: {
    C: ["14171451", "5:1 8:1 8:.5 7:.5 5:1|6:1.5 5:.5 4:1 6:1|5:1 3:1 8:2|7:3 r:1|8:1 5:.5 6:.5 8:1 10:1|11:1.5 10:.5 8:1 6:1|9:1 7:1 5:1 7:1|8:3 r:1"],
    D: ["64112451", "3:2 1:2|4:2 6:2|5:3 3:1|5:4|6:2 4:2|6:1.5 7:.5 8:2|7:2 5:2|5:3 r:1"],
  },
  gates: {
    C: ["45364511", "8:1 6:1 8:1.5 9:.5|9:1 7:1 5:2|7:1.5 8:.5 7:1 5:1|8:2 6:2|6:1 8:1 11:1 8:1|9:1.5 8:.5 7:1 9:1|10:1.5 9:.5 8:1 5:1|8:3 r:1"],
    D: ["15634151", "5:2 3:2|2:2 5:2|3:2 1:2|5:3 3:1|6:2 4:2|5:1 3:1 1:2|2:2 0:1 2:1|1:3 r:1"],
  },
  feast: {
    C: ["41714151", "8:1 8:.5 6:1 4:.5|5:1 6:.5 8:1.5|9:1 8:.5 7:1 4:.5|5:1.5 3:1.5|6:1 8:.5 11:1 8:.5|10:1 9:.5 8:1 5:.5|7:1 5:.5 2:1 5:.5|8:3"],
    D: ["17411751", "5:1.5 3:1.5|4:1.5 7:1.5|6:1.5 4:1.5|5:3|8:1.5 5:1.5|7:1.5 4:1.5|5:1 4:.5 2:1.5|1:3"],
    E: ["11774171", "1:.5 3:.5 5:.5 8:1 5:.5|5:.5 6:.5 5:.5 3:1.5|2:.5 4:.5 7:.5 9:1 7:.5|7:.5 6:.5 5:.5 4:1.5|6:.5 8:.5 6:.5 4:1 6:.5|5:.5 8:.5 5:.5 3:1 5:.5|7:1 6:.5 4:1 2:.5|1:1.5 1:1.5"],
  },
  riding: {
    C: ["41452651", "8:1 8:.5 7:.5 6:1 4:1|5:1.5 6:.5 5:1 3:1|6:1 8:1 6:1 4:1|5:2 7:2|6:1 9:1 6:1 4:1|8:1.5 7:.5 6:1 3:1|5:1 7:1 5:1 2:1|3:3 r:1"],
    D: ["16451651", "5:4|6:2 3:2|4:2 6:2|7:2 5:2|8:3 5:1|8:2 10:2|9:2 7:2|8:3 r:1"],
    E: ["15154151", "1:.5 1:.5 3:.5 3:.5 5:1 3:1|2:.5 2:.5 5:.5 5:.5 7:1 5:1|8:.5 8:.5 5:.5 5:.5 3:1 5:1|7:1 5:1 2:2|6:.5 6:.5 8:.5 8:.5 6:1 4:1|5:.5 5:.5 8:.5 8:.5 5:1 3:1|7:1 9:1 7:1 5:1|8:3 r:1"],
  },
  crown: {
    C: ["45362511", "6:2 8:2|9:2 7:2|7:1.5 8:.5 5:2|6:3 3:1|4:2 6:2|5:2 7:2|5:2 3:2|1:3 r:1"],
    D: ["13416251", "3:4|5:2 7:2|6:3 4:1|5:4|3:2 6:2|4:3 2:1|2:2 5:2|3:3 r:1"],
  },
  wall: {
    C: ["17674121", "5:4|4:2 2:2|3:2 1:2|2:3 4:1|6:2 4:2|5:3 3:1|4:1 2:1 2:2|1:4"],
    D: ["12126721", "1:1 r:2 1:1|2:2 r:2|3:2 1:2|2:2 r:2|6:3 8:1|7:2 4:2|6:1 4:1 2:2|1:4"],
  },
  watch: {
    C: ["67116721", "8:3 6:1|7:4|5:2 8:2|5:4|6:2 3:2|7:2 4:2|6:3 4:1|5:4"],
    D: ["12174421", "3:2 1:2|2:3 4:1|3:4|2:4|4:2 6:2|8:3 6:1|4:2 2:2|1:4"],
  },
  noway: {
    C: ["37416751", "7:1.5 8:.5 7:1 5:1|9:2 7:1 4:1|6:1.5 5:.5 4:1 6:1|5:3 r:1|8:1 6:1 10:2|9:1.5 8:.5 7:1 9:1|7:1 5:1 2:2|3:3 r:1"],
    D: ["14176351", "1:2 3:2|4:3 3:1|5:4|4:2 2:2|3:2 6:2|5:3 3:1|2:2 0:2|1:3 r:1"],
  },
  stand: {
    C: ["41514651", "8:1 8:.5 6:.5 4:1 6:1|5:1.5 4:.5 3:1 1:1|2:1 5:1 7:1 5:1|8:3 r:1|11:1.5 10:.5 8:1 6:1|10:1 8:1 6:2|9:1 7:1 5:1 7:1|8:3 r:1"],
    D: ["16451651", "1:4|3:3 1:1|4:2 6:2|5:4|5:2 3:2|6:2 8:2|7:2 5:2|5:3 r:1"],
    E: ["11556451", "1:.5 1:.5 1:1 3:1 5:1|5:.5 5:.5 5:1 3:1 1:1|2:.5 2:.5 2:1 5:1 7:1|7:.5 7:.5 7:1 5:1 2:1|8:.5 8:.5 8:1 6:1 3:1|6:.5 6:.5 6:1 8:1 6:1|7:1 5:1 2:1 0:1|1:3 r:1"],
  },
  hunt: {
    C: ["41416371", "6:.5 6:.5 4:1 6:1 8:1|5:3 3:1|6:.5 6:.5 8:1 6:1 4:1|5:4|8:1 10:1 8:1 6:1|7:2 5:2|4:1 7:1 4:1 2:1|3:3 r:1"],
    D: ["17654351", "5:4|4:3 2:1|3:3 1:1|2:4|4:2 6:2|5:2 7:2|5:2 2:2|1:3 r:1"],
    E: ["11776651", "1:1 r:1 1:1 r:1|3:.5 2:.5 1:1 5:2|2:1 r:1 2:1 r:1|4:.5 3:.5 2:1 7:2|3:1 r:1 1:1 r:1|6:.5 5:.5 3:1 8:2|7:.5 5:.5 2:1 5:1 7:1|8:3 r:1"],
  },
  menu: {
    C: ["37163745", "7:1.5 8:.5 7:1 5:1|9:2 7:2|8:1 7:1 5:2|6:3 r:1|7:1.5 8:.5 10:1 7:1|9:1 7:1 4:2|6:1.5 5:.5 4:1 6:1|5:3 r:1"],
    D: ["16371651", "5:4|3:2 6:2|5:3 3:1|4:4|5:2 8:2|6:3 3:1|2:2 5:1 2:1|1:4"],
  },
};
for (const s of SONGS) for (const k in CHAPTERS[s.id]) { const [ch, mel] = CHAPTERS[s.id][k]; s[k] = { ch: ch.split("").map(Number), mel }; }
/* the two endings of a game: the main theme, once, proud or sad */
const ENDS = {
  win: { id: "win", name: "Victory", bpm: 108, beats: 4, mode: "major", ch: [1, 5, 6, 4, 5, 1, 1], mel: "5:1.5 4:.5 3:1 5:1|7:1 9:1 7:2|8:1.5 9:.5 10:1 8:1|11:1.5 10:.5 9:1 8:1|9:2 7:1 9:1|8:4|r:4" },
  lose: { id: "lose", name: "Defeat", bpm: 66, beats: 4, mode: "minor", ch: [1, 7, 4, 1], mel: "5:1.5 4:.5 3:1 1:1|2:1.5 1:.5 0:2|1:1 -1:1 -2:2|1:4" },
};
/* a part of its own for each deck: [instrument, way of playing, octave, loudness, noise, its beats when calm, its beats when bold, noise loudness, words].
   Beats are named, not counted, so they land right in a march, a waltz and a jig: one, strong, weak, off. */
const DECKS = {
  blood: ["viol", "sing", -1, 1.94, "war", ["heart"], ["heart", "strong"], 0.3, "low cello and a heartbeat"], greed: ["lute", "pluck", 1, 1.67, "tamb", ["weak"], ["weak", "off"], 0.5, "bright lute and coins"],
  stone: ["horn", "sing", -1, 1.36, "war", ["one"], ["strong"], 0.4, "deep horn and a stone drum"], sleet: ["glass", "fall", 1, 0.92, null, [], [], 0, "glassy notes sinking down"],
  smoke: ["breath", "mist", 0, 0.61, null, [], [], 0, "a breathy flute"], spark: ["fiddle", "run", 0, 2.19, "tick", ["off"], ["off", "weak"], 0.55, "a fast fiddle and sparks"],
  nature: ["flute", "sing", 1, 0.62, "shaker", ["off"], ["off", "strong"], 0.7, "wooden flute and leaves"], beast: ["horn", "call", -1, 1.44, "drum", ["heart"], ["heart", "weak"], 0.45, "horn calls and a tribal drum"],
  chord: ["lute", "strum", 0, 1.38, "tamb", ["weak"], ["strong", "weak"], 0.5, "strummed lute and tambourine"], eclipse: ["organ", "keys", 0, 1.03, null, [], [], 0, "a dark organ"],
  arcana: ["box", "leap", 0, 0.8, null, [], [], 0, "a music box making wide leaps"], oath: ["bell", "toll", 0, 0.92, null, [], [], 0, "chapel bells and a choir"],
  pact: ["fay", "float", 1, 0.75, null, [], [], 0, "an ethereal flute that floats between the beats"], momentum: ["chops", "gallop", 0, 1.47, "drum", ["one"], ["strong"], 0.4, "galloping strings"],
  fate: ["box", "pluck", 1, 1.02, "tick", ["strong", "weak"], ["strong", "weak"], 0.5, "a music box and a clock"], undead: ["bell", "toll", -1, 1.01, null, [], [], 0, "funeral bells and low voices"],
  stars: ["glass", "rise", 1, 0.94, null, [], [], 0, "a shimmer that climbs"], forge: ["horn", "call", -1, 1.45, "anvil", ["one"], ["strong"], 0.3, "a horn and a hammer on an anvil"],
  illusion: ["box", "echo", 1, 0.7, null, [], [], 0, "a music box that repeats the tune back"],
};
/* the low decks belong to the bass, the rest to the harmony: that is the slider they follow and the loudness they keep to.
   DECKV = how much each is turned down in calm, victorious and desperate songs, measured to sit about 2 dB above its layer (the plucked bass of calm songs is so faint that low decks keep to the harmony there). */
const deckLayer = (id) => (["blood", "stone", "beast", "forge", "undead"].includes(id) ? "bass" : "harm");
const DECKV = { blood: [0.55, 0.35, 0.81], greed: [0.98, 0.52, 1.2], stone: [0.57, 0.36, 0.84], sleet: [1.03, 0.61, 1.62], smoke: [0.89, 0.77, 1.55], spark: [1.13, 0.57, 1.7], nature: [0.66, 0.45, 0.93], beast: [0.69, 0.4, 0.99], chord: [0.94, 0.58, 1.26], eclipse: [0.82, 0.61, 1.33], arcana: [1.39, 0.72, 2.31], oath: [0.81, 0.57, 1.23], pact: [0.47, 0.33, 0.65], momentum: [0.92, 0.63, 1.18], fate: [0.95, 0.49, 1.4], undead: [0.65, 0.53, 1.15], stars: [1.01, 0.57, 1.39], forge: [0.68, 0.39, 0.98], illusion: [1.28, 0.83, 1.55] };
const MOODS = { neutral: "Neutral", victory: "Victorious", danger: "Desperate", menu: "Menu", win: "Victory", lose: "Defeat" };
const LOUD = { neutral: 1.1, victory: 0.95, danger: 0.8, menu: 1.3, win: 0.9, lose: 1.5 };
const HOME = 62;

/* ---------- composing ---------- */
const readMel = (m) => m.split("|").map((b) => b.trim().split(/\s+/).map((x) => { const [d, l] = x.split(":"); return [d === "r" ? null : +d, +l]; }));
const triad = (c) => { const r = c > 4 ? c - 7 : c; return [r, r + 2, r + 4]; };
/* a new version of a tune: small ornaments, or new notes on the same rhythm and chords. First and last bar stay, so you still know it. */
function varyMel(bars, ch, how, R) {
  return bars.map((B, i) => {
    if (how === "plain" || i === bars.length - 1 || (how === "new" && (i === 0 || i === 4))) return B;
    if (how === "ornament") {
      const out = [];
      B.forEach(([d, l], j) => {
        const nx = B[j + 1] ? B[j + 1][0] : null;
        if (d !== null && l >= 1 && l <= 2 && R() < 0.4) { const s = nx !== null && nx !== d ? d + Math.sign(nx - d) : d + (R() < 0.5 ? 1 : -1); out.push([d, l - 0.5], [s, 0.5]); } else out.push([d, l]);
      });
      return out;
    }
    let p = (i && bars[i - 1][bars[i - 1].length - 1][0]) || 3, x = 0;
    return B.map(([d, l]) => {
      if (d === null) return [d, l];
      const strong = x % 1 === 0 && l >= 1;
      x += l;
      if (strong) { const T = triad(ch[i]), opts = []; for (const t of T) for (const o of [0, 7, 14]) if (Math.abs(t + o - p) <= 4 && t + o >= 0 && t + o <= 10) opts.push(t + o); p = opts.length ? opts[Math.floor(R() * opts.length)] : d; } else p = Math.max(0, Math.min(10, p + (R() < 0.5 ? 1 : -1)));
      return [p, l];
    });
  });
}
/* ---------- layers ----------
   Every note belongs to a layer, and the turn decides how loud each layer is:
                calm phases, Plan, Go, Combat */
const TURN = {
  tune: [0.5, 0.76, 1, 1], fig: [0.32, 0.7, 1, 1], pad: [0.4, 0.75, 1, 1], low: [0.25, 0.65, 1, 1.1], drum: [0, 0.42, 1, 1.15], big: [0, 0.3, 1, 1.1],
  bed: [0.8, 0.9, 1, 1], calm: [0.5, 0.35, 0, 0], creep: [0.7, 0.85, 1, 1], drive: [0, 0, 0, 1], deck: [0.35, 0.7, 1, 1], deckn: [0, 0.5, 1, 1],
  /* the lobby band, over the menu song */
  ld: [0, 0.35, 1, 1.15], ls: [0, 0.5, 1, 1.1], ll: [0, 0.4, 1, 1], lh: [0, 0, 1, 1],
};
const PHASES = { setup: 0, draw: 0, income: 0, recruit: 0, conquest: 0, plan: 1, go: 2, combat: 3 };
/* a battle is big from this many units on both sides together, or when a castle (a capital too), a boss or an elite is in it */
const BIGUNITS = 50;
const isBig = (b) => b.units >= BIGUNITS || !!(b.castle || b.boss || b.elites);
/* layers that repeat the same bar over and over: the whole bar is mixed once and played as one sound, which is much lighter */
const WHOLE = ["drum", "drive", "fight", "deckn", "ed", "es", "ex", "ld"];
const layerOf = (p) => p.y || (p.min > 2 || (p.min && p.k !== "pad" && p.k !== "perc") ? "big" : { mel: "tune", har: "fig", arp: "fig", pad: "pad", bass: "low", drone: "low", perc: "drum" }[p.k]);
/* the four parts of the mix, each with its own volume (level): the tune, the chords and running notes, the bass line, all drums.
   The deck's own notes are a fifth part, which can only be muted; its light drums go with the percussion. */
const partOf = (n) => (n[6] === "deck" ? "deck" : PERC.includes(n[4]) || n[4] === "swell" ? "perc" : n[5] === 1 || n[6] === "eh" ? "lead" : ["bass", "drone", "dbass", "pipedrone"].includes(n[4]) ? "bass" : "harm");
const inLayer = (N, y) => N.map((n) => ((n[6] = y), n));
/* the notes of a held chord share one note's loudness, so the chords stay under the tune instead of adding up */
const CHORD = 0.6;
/* the notes of one bar: parts = [{i instrument, k kind, ...}] -> [beat, length, pitch, loudness, instrument, is it the tune, layer] */
function barNotes(parts, bar, mode, beats) {
  const sc = MODES[mode], P = (d, o) => HOME + 12 * (o || 0) + sc[(((d - 1) % 7) + 7) % 7] + 12 * Math.floor((d - 1) / 7), T = triad(bar.c), cn = (i) => T[i % 3] + 7 * Math.floor(i / 3), N = [];
  for (const p of parts) {
    if (p.every && bar.n % p.every) continue;
    const from = N.length;
    if (p.k === "mel" || p.k === "har") {
      let x = 0;
      for (const [d, l] of bar.mel || []) { if (d !== null && (p.k === "mel" || x % (p.on || 1) === 0)) N.push([x, l * 0.96, P(d - (p.k === "har" ? 2 : 0), p.oct), p.v * (x ? 0.88 : 1), p.i, p.k === "mel" ? 1 : 0]); x += l; }
    } else if (p.k === "arp") p.pat.forEach(([b, i], j) => b < beats && N.push([b, 1, P(cn(i), p.oct), p.v * ((p.on ? b % p.on === 0 : !j) ? 1 : 0.8), p.i, 0]));
    else if (p.k === "pad") T.forEach((d) => N.push([0, beats, P(d, p.oct), p.v * (p.alone ? 1 : CHORD), p.i, 0]));
    else if (p.k === "bass") p.pat.forEach(([b, i]) => b < beats && N.push([b, p.len || 1, P(T[i ? 2 : 0], -2 + (p.oct || 0)), p.v, p.i, 0]));
    else if (p.k === "drone") bar.n % 4 || N.push([0, beats * 4, P(1, -2), p.v, p.i, 0]);
    else p.pat.forEach(([b, v]) => b < beats && N.push([b, 0.2, p.i === "timpani" ? P(T[b ? 2 : 0], -2) : p.i === "bodhran" && v < 0.3 ? 48 : 36, v * (p.v || 1), p.i, 0])); /* timpani play the bass notes, the frame drum has a deep and a high tone */
    for (let i = from; i < N.length; i++) N[i][6] = N[i][6] || layerOf(p);
  }
  return N;
}
const pick = (R, a) => a[Math.floor(R() * a.length)];
/* Harmony and bass notes that start together share their loudness, or every beat where the bass joins in would jump out.
   HIT = how loud the start of a note is (measured; held strings and choir swell in, so they don't count). A beat may be ACCENT times
   as strong as the usual one in its bar. The bed under a song is judged as it sounds in the calm phases, the rest as in Go. */
const HIT = { lute: 0.086, harp: 0.126, bass: 0.165, box: 0.133, bell: 0.124, glass: 0.141, horn: 0.073, chops: 0.064, flute: 0.163, viol: 0.047, brass: 0.065, organ: 0.039, drone: 0.004, guitar: 0.079, dulcimer: 0.105, marimba: 0.124, handpan: 0.164, dbass: 0.119, pipedrone: 0.033, stab: 0.104 }, ACCENT = 1.5;
function even(N) {
  for (const calm of [false, true]) {
    const at = new Map();
    for (const n of N) {
      const y = n[6], g = partOf(n), h = HIT[n[4]];
      if (!h || (g !== "harm" && g !== "bass") || !["fig", "low", "pad", "big", "bed", "calm"].includes(y) || (!calm && y === "calm")) continue;
      const k = Math.round(n[0] * 50), a = at.get(k) || at.set(k, { p: 0, N: [] }).get(k);
      a.p += (h * n[3] * TURN[y][calm ? 0 : 2]) ** 2; a.N.push(n);
    }
    const P = [...at.values()].map((a) => a.p).filter((p) => p > 0).sort((a, b) => a - b), top = P[Math.floor((P.length - 1) * 0.4)] * ACCENT;
    if (P.length > 2) for (const a of at.values()) if (a.p > top) for (const n of a.N) if ((n[6] === "calm") === calm) n[3] *= Math.sqrt(top / a.p);
  }
  return N;
}
/* how strong the newer instruments play, measured so that each is as loud as the one it takes turns with */
const NEWV = { whistle: 0.83, violin: 0.88, shawm: 0.74, voice: 1.75, pipes: 0.69, trumpet: 1.06, guitar: 0.92, dulcimer: 0.73, marimba: 0.66, handpan: 0.66, gurdy: 0.94, dbass: 0.5, bodhran: 0.96, timpani: 0.95, claps: 0.72 };
/* brings the players of a layer to one loudness, whoever has the part: [calm, victorious, desperate] songs. Measured per instrument in the songs it plays in, so change it by measuring again.
   lead = the tune, dbl = the second player on the tune (always under the lead), fig = the running notes, har = the second voice, held = long chords and punches */
const MIXV = {
  lead: { flute: [0.66, 0.58, 1], viol: [1.51, 1.32, 1.44], lute: [1.33, 1, 1], shawm: [1.46, 1, 1.06], violin: [1.57, 1.43, 1.17], glass: [1.02, 1, 1], voice: [1.6, 1, 1.15], fiddle: [1, 1.6, 1.35], horn: [1.38, 1.26, 1.13], trumpet: [1, 1.26, 1.09], pipes: [1, 1.26, 1], gurdy: [1, 1, 1.42], whistle: [0.76, 0.65, 1], organ: [1, 1.88, 1.88], box: [1.01, 1, 1] },
  fig: { lute: [1.12, 1.03, 1], guitar: [1.31, 1.15, 1], harp: [0.83, 0.68, 0.94], marimba: [1.18, 1, 1], handpan: [0.99, 1, 1], bass: [1, 1, 0.76], dulcimer: [1.06, 1.25, 2.09] },
  har: { harp: [0.73, 1, 1], lute: [1.58, 1, 1] },
  dbl: { flute: [1, 0.46, 1], horn: [1, 1, 0.88], viol: [1, 1.23, 0.99] },
  held: { choir: [1, 1.66, 1], stab: [1, 1.59, 1] },
};
const same = (kind, i, mood) => ((MIXV[kind] || {})[i] || [1, 1, 1])[mood === "victory" ? 1 : mood === "danger" ? 2 : 0];
/* who plays in a section. role: intro, tune, soft, hint, outro. A strength of 1-3 adds players. */
function band(s, role, lv, R, last, own, arpNo) {
  const [ai, ap] = s.arps[arpNo % s.arps.length], on = s.jig ? 1.5 : 0, rare = role === "tune" && s.rare && R() < 0.2 ? s.rare.filter((l) => l !== last) : [], leads = rare.length ? rare : s.leads.filter((l) => l !== last && l !== own && l !== (role === "tune" ? null : "-")), lead = pick(R, leads.length ? leads : s.leads), low = lead === "horn" || lead === "organ" || (lead === "viol" && s.mood === "danger");
  const vol = { fiddle: 0.6, flute: 0.55, viol: 0.62, horn: 0.55, lute: 0.75, glass: 0.7, organ: 0.6, box: 0.7, whistle: 0.55 * NEWV.whistle, violin: 0.62 * NEWV.violin, shawm: 0.62 * NEWV.shawm, voice: 0.62 * NEWV.voice, pipes: 0.55 * NEWV.pipes, trumpet: 0.55 * NEWV.trumpet, gurdy: 0.62 * NEWV.gurdy }[lead] * same("lead", lead, s.mood), P = [], arp = { i: ai, k: "arp", pat: ap, oct: ["dulcimer", "marimba", "handpan"].includes(ai) ? 0 : -1, v: (ai === "bass" ? 0.5 : 0.45) * (NEWV[ai] || 1) * same("fig", ai, s.mood), on };
  const tune = role === "tune" || role === "hint";
  if (tune) P.push({ i: lead, k: "mel", oct: low ? -1 : lead === "whistle" ? 1 : lead === "viol" || NEWV[lead] ? 0 : s.id === "market" || s.id === "feast" || s.id === "sails" ? 0 : 1, v: vol });
  if (lead === "pipes" && tune) P.push({ i: "pipedrone", k: "drone", v: 0.5 });
  const claps = s.claps && tune && R() < 0.2, bow = s.bow && R() < 0.5, bod = R() < 0.5;
  if (claps) P.push({ i: "claps", k: "perc", pat: s.jig ? [[0, 0.3], [1.5, 0.45]] : [[1, 0.45], [3, 0.45]], v: NEWV.claps });
  if (s.mood === "neutral" || s.mood === "menu") {
    P.push(arp);
    if (role === "outro") arp.v *= 0.8;
    if (role === "soft" || (tune && R() < 0.45)) P.push({ i: "strings", k: "pad", oct: -1, v: 0.5 });
    if (tune && R() < 0.65) P.push({ i: "bass", k: "bass", pat: [[0, 0]], v: 0.4 });
    if (tune && R() < 0.35) { const i = ai === "harp" ? "lute" : "harp"; P.push({ i, k: "har", oct: 0, v: 0.34 * same("har", i, s.mood), on }); }
    if (tune && s.perc && s.perc.length && R() < 0.6) s.perc.forEach(([i, pat]) => R() < 0.8 && P.push(i === "drum" && bod ? { i: "bodhran", k: "perc", pat, v: NEWV.bodhran } : { i, k: "perc", pat }));
  } else if (s.mood === "victory") {
    const j = s.beats === 3;
    P.push(arp, { i: "strings", k: "pad", oct: -1, v: 0.45 }, bow ? { i: "dbass", k: "bass", pat: [[0, 0], [2, 1]], len: 1.9, v: 0.42 * NEWV.dbass } : { i: "bass", k: "bass", pat: j ? [[0, 0], [1.5, 1]] : [[0, 0], [2, 1]], v: 0.42 });
    P.push({ i: "drum", k: "perc", pat: j ? [[0, 0.5], [1, 0.12], [1.5, 0.48], [2.5, 0.12]] : [[0, 0.5], [1, 0.22], [1.5, 0.15], [2, 0.4], [3, 0.22], [3.25, 0.14], [3.5, 0.2]], v: 0.55 + lv * 0.2 });
    /* in the jig the chords, the deep drum and the bass all land on the two big beats */
    P.push(j ? { i: "stab", k: "arp", pat: [[0, 0], [0, 2], [1.5, 1], [1.5, 2]], oct: -1, v: 0.26 * same("held", "stab", s.mood), on, min: 2 } : { i: "horn", k: tune ? "har" : "bass", pat: [[0, 0]], len: s.beats * 0.9, oct: tune ? -1 : 1, v: 0.32, min: 2 });
    const deep = s.timp && R() < 0.5 ? "timpani" : "war", dv = deep === "war" ? 1 : NEWV.timpani;
    P.push({ i: deep, k: "perc", pat: j ? [[0, 0.5], [1.5, 0.46]] : [[0, 0.55], [2, 0.35]], v: (lv < 2 ? 0.6 : 1) * dv, min: j ? 1 : 2 }, { i: "tamb", k: "perc", pat: j ? [[1.5, 0.45], [2.5, 0.25]] : [[1, 0.4], [3, 0.4]], min: 3 });
    if (tune) P.push({ i: lead === "flute" || lead === "whistle" ? "viol" : "flute", k: "mel", oct: lead === "flute" || lead === "whistle" ? 0 : s.id === "feast" ? 0 : 1, v: 0.36 * same("dbl", lead === "flute" || lead === "whistle" ? "viol" : "flute", s.mood), min: 3 });
    P.push({ i: "choir", k: "pad", oct: 0, v: 0.2 * same("held", "choir", s.mood), min: 3 });
  } else {
    P.push(arp, bow ? { i: "dbass", k: "bass", pat: [[0, 0], [2, 1]], len: 1.9, v: 0.6 * NEWV.dbass } : { i: "drone", k: "drone", v: 0.7 }, { i: "choir", k: "pad", oct: -1, v: 0.34, max: 2 });
    P.push({ i: "war", k: "perc", pat: [[0, 0.5], [0.5, 0.32]], max: 2 }, { i: "strings", k: "pad", oct: -1, v: 0.55, min: 2 }, { i: "tick", k: "perc", pat: [[0, 0.3], [1, 0.15], [2, 0.24], [3, 0.15]], min: 2 });
    P.push({ i: "chops", k: "bass", pat: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i / 2, i % 4 === 3 ? 1 : 0]), len: 0.3, oct: 0, v: 0.55, min: 3 }, { i: "war", k: "perc", pat: [[0, 0.7], [0.75, 0.3], [1.5, 0.45], [2, 0.6], [2.75, 0.3], [3.5, 0.45]], min: 3 });
    if (tune) P.push({ i: lead === "horn" ? "viol" : "horn", k: "mel", oct: lead === "horn" ? 0 : -1, v: 0.4 * same("dbl", lead === "horn" ? "viol" : "horn", s.mood), min: 3 });
    if (lv < 2) P.push({ i: "bell", k: "arp", pat: [[0, 0]], oct: 0, v: 0.26, every: 4 });
  }
  if (s.extra) P.push(...s.extra);
  P.lead = tune ? lead : null;
  return P;
}
/* the soft bed under the quiet parts: held chords, plus the pulse that keeps a mood going */
function bedNotes(s, c, len, v, under) {
  const calm = s.mood === "neutral" || s.mood === "menu", S = beatsOf(s), N = barNotes([{ i: calm ? "strings" : s.mood === "victory" ? "horn" : "choir", k: "pad", alone: !under, oct: -1, v: v * (calm ? 0.62 : s.mood === "victory" ? 0.36 : 0.75) }], { c, n: 0 }, s.mode, s.beats);
  return inLayer(N.map((n) => ((n[1] = len * s.beats), n)).concat(calm ? barNotes([{ i: "bass", k: "bass", pat: [[0, 0]], v: 0.2 * v }], { c, n: 0 }, s.mode, s.beats) : [], pulse(s, S, v)), "bed");
}
/* the same bed under a song that is playing. A player who already holds the chord in this bar doesn't play it twice. */
const bedUnder = (b) => inLayer(bedNotes(b.s, b.c, 1, 0.55, true), "calm").filter((n) => PERC.includes(n[4]) || !b.N.some((x) => x[4] === n[4] && (n[4] === "bass" ? x[0] === n[0] : x[6] === "pad")));
const pulse = (s, S, v) => (s.mood === "victory" ? S.strong.map((t) => [t, 0.2, 36, (t ? 0.26 : 0.4) * v, "drum", 0]) : s.mood === "danger" ? S.heart.map((t) => [t, 0.2, 36, (t ? 0.32 : 0.5) * v, "war", 0]) : []);
/* before a mood takes over, its low notes and drums creep in under the song that is still playing, on that song's own beat */
const creepNotes = (to, b, n) => inLayer(creep(to, b, n), "creep");
function creep(to, b, n) {
  const S = beatsOf(b.s), L = b.s.beats, v = n ? 1 : 0.65, D = HOME - 24;
  if (to === "danger") return [[0, L, D, 0.7 * v, "drone", 0], ...pulse({ mood: to }, S, v * 1.1)];
  if (to === "victory") return [[0, L, D + 12, 0.34 * v, "horn", 0], [0, 1, D, 0.42 * v, "bass", 0], ...pulse({ mood: to }, S, v * 1.3), ...S.weak.map((t) => [t, 0.2, 36, 0.2 * v, "drum", 0])];
  return [[0, L, D + 12, 0.7 * v, "strings", 0], [0, L, D + 19, 0.6 * v, "strings", 0]];
}
/* who joins first when a song grows out of the quiet: 0 low notes and drums, 1 bass and chords, 2 the figure, 3 the rest */
const JOIN = { drone: 0, war: 0, drum: 0, choir: 0, bodhran: 0, timpani: 0, pipedrone: 0, bass: 1, dbass: 1, claps: 3, tick: 1, strings: 1 };
/* an endless song sheet for one mood: whole songs with an opening, tunes, soft parts and an ending where the players leave one by one, then a quiet part on a soft bed.
   st.lv() is asked every bar, so players join and leave as things get better or worse. */
function* compose(mood, st, R) {
  const old = st.old || [], len = [480, 600];
  let lead = null, turn = 0, quick = st.quick;
  for (;;) {
    const lv0 = st.lv(), fit = SONGS.filter((s) => s.mood === mood), fresh = fit.filter((x) => !old.includes(x.id)), s = (st.force && fit.find((x) => x.id === st.force)) || pick(R, fresh.length ? fresh : fit);
    old.unshift(s.id); old.length = Math.min(old.length, 3);
    turn++;
    const calm = mood === "neutral" || mood === "menu", bar = (s.beats * 60) / s.bpm, spb = 60 / s.bpm, goal = (len[0] + 20 + R() * (len[1] - len[0] - 45)) / bar;
    /* chapters: each one is built around its own tune, and an older tune comes back in every chapter */
    const more = ["C", "D", "E"].filter((k) => s[k]), rows = [["intro", "A", calm || !quick ? 4 : 2, 0], ["tune", "A", 8, 0], ["tune", "A", 8, 0], ["tune", "B", 8, 0], ["tune", "A", 8, 0]], end = [["tune", "B", 8], ["tune", "A", 8], ["tune", "A", 8]];
    let bars = rows.reduce((a, x) => a + x[2], 0) + 28, part = 0;
    while (bars < goal) {
      const f = part < more.length ? more[part] : pick(R, more.concat("B").filter((k) => k !== rows[rows.length - 1][1])), back = part % 2 ? "A" : "B", quiet = f === "D";
      part++;
      const add = [part % 2 ? ["soft", pick(R, ["A", "B"]), 4] : mood === "menu" ? ["soft", "B", 4] : ["hint", "H", 4], ["tune", f, 8], ["tune", f, 8], ["tune", back, 8], ["tune", quiet ? back : f, 8]];
      for (const x of add) if (bars < goal) { rows.push([...x, part]); bars += x[2]; }
    }
    end.forEach((x) => rows.push([...x, part + 1]));
    const seen = {}, all = part + 2, from = Math.floor(R() * s.arps.length);
    let sec = 0, last = null, parts = null, was = "";
    for (const [role, k, len, no] of rows) {
      const S = k === "H" ? (s.beats === 3 ? HINT3 : HINT4) : s[k], how = role !== "tune" || (seen[k] || 0) < (k === "A" ? 2 : 1) ? "plain" : pick(R, ["plain", "ornament", "ornament", "new"]), M = varyMel(readMel(S.mel), S.ch, how, R);
      /* the players change every second section, so it flows by without a break */
      if (role !== was || sec % 2 === 0) parts = band(s, role, st.lv(), R, lead, st.own, no + from);
      was = role;
      if (parts.lead) lead = parts.lead;
      if (role === "tune") seen[k] = (seen[k] || 0) + 1;
      sec++;
      for (let n = 0; n < len; n++) {
        const lv = st.lv(), now = { c: S.ch[n], mel: M[n], n };
        const at = role === "intro" ? (len === 2 ? 1 + n * 2 : n) : 3, set = parts.filter((p) => (!p.min || lv >= p.min) && (!p.max || lv <= p.max)), N = barNotes(set.filter((p) => at === 3 || (p.k === "perc" || p.k === "pad" ? JOIN[p.i] || 0 : p.k === "arp" ? (calm ? 1 : 2) : (JOIN[p.i] ?? 3)) <= at), now, s.mode, s.beats);
        if (role === "intro" && (calm || (n === 0 && len === 4))) N.push(...bedNotes(s, S.ch[n], 1, [1, 0.85, 0.65, 0.45][n]).filter((x) => !PERC.includes(x[4])));
        if (role === "intro" && calm && n > 1) N.push(...barNotes([{ i: "bass", k: "bass", pat: [[0, 0]], v: 0.4 }], now, s.mode, s.beats));
        yield { s, role, lead: parts.lead, how, n, c: S.ch[n], nx: S.ch[n + 1] || S.ch[0], mel: parts.lead ? M[n] : null, sec: turn * 1000 + sec, no: no + 1, all, lv, N, secs: bar, spb };
        if (role === "tune") last = parts;
      }
    }
    /* the end: the last phrase once more while the drums, then the bass, then the figure leave, and the tune rests on its last note over the bed */
    const E = s.A.ch[7] === 1 || s.B.ch[7] !== 1 ? s.A : s.B, ch = E.ch.slice(), M = readMel(E.mel), base = { s, lead, how: "plain", secs: bar, spb };
    if (ch[7] !== 1) { const d = M[7][0][0]; ch[7] = 1; M[7] = [[[1, 3, 5, 8].reduce((a, x) => (Math.abs(x - d) < Math.abs(a - d) ? x : a)), s.beats]]; }
    if (last) for (let n = 0; n < 4; n++) {
      const lv = st.lv(), set = last.filter((p) => (!p.min || lv >= p.min) && (!p.max || lv <= p.max) && p.k !== "perc" && p.k !== "drone" && !(n && p.k === "bass") && !(n > 1 && p.k !== "mel" && p.k !== "arp") && !(n > 2 && p.k !== "mel")), now = { c: ch[n + 4], mel: M[n + 4], n };
      let N = barNotes(set, now, s.mode, s.beats);
      if (n === 2) N = N.filter((x) => x[5] || x[0] < s.beats / 2);
      if (n === 2) N.forEach((x) => (x[5] ? 0 : (x[3] *= 0.75)));
      N.push(...(n < 2 ? inLayer(pulse(s, beatsOf(s), 1), "drum").concat(calm ? bedNotes(s, now.c, 1, 0.35 + n * 0.2) : []) : bedNotes(s, now.c, 1, n === 2 ? 0.7 : 1)));
      yield { ...base, role: "outro", n, c: now.c, nx: n < 3 ? ch[n + 5] : 1, mel: M[n + 4], sec: turn * 1000 + 900, no: all, all, lv, N };
    }
    /* in a game the calm phases are the breather, so the next song grows straight out of this one */
    if (!st.rest()) continue;
    /* in the menu there is a quiet part: only the bed and a lonely harp or lute */
    const flat = (c) => { const f = MODES[s.mode], a = (((c - 1) % 7) + 7) % 7; return f[(a + 4) % 7] + (a + 4 > 6 ? 12 : 0) - f[a] !== 7; };
    const still = 2 * Math.round((20 + R() * 8) / bar / 2), others = [...new Set(s.A.ch.concat(s.B.ch))].filter((c) => c !== 1 && !flat(c)), solo = pick(R, ["harp", "lute"]);
    let c = 1, p = 5, waited = 0;
    for (let n = 0; n < still && st.rest(); n++) {
      if (n && n % 2 === 0) { c = c !== 1 || n >= still - 2 || !others.length ? 1 : pick(R, others); }
      const N = n % 2 ? inLayer(pulse(s, beatsOf(s), 0.9), "bed") : bedNotes(s, c, 2, 1);
      if (calm && (waited || R() < 0.6)) {
        const S = beatsOf(s), ts = pick(R, [[S.strong[0]], [S.weak[0]], [S.weak[0], S.weak[1]], [S.strong[0], S.weak[0], S.weak[1]]]);
        for (const t of ts) { const T = triad(c).flatMap((d) => [d, d + 7]).filter((d) => d >= 1 && d <= 10 && d !== p).sort((x, y) => Math.abs(x - p) - Math.abs(y - p)); p = T[R() < 0.65 ? 0 : 1]; N.push([t, 1, HOME + MODES[s.mode][(p - 1) % 7] + 12 * Math.floor((p - 1) / 7), t ? 0.42 : 0.5, solo, 0, "bed"]); }
        waited = 0;
      } else waited = 1;
      yield { ...base, lead: "", role: "quiet", n, c, nx: c, mel: null, sec: turn * 1000 + 950, no: all, all, lv: st.lv(), N };
    }
  }
}
function* ending(which) {
  const s = ENDS[which], M = readMel(s.mel), W = which === "win";
  const parts = W
    ? [{ i: "horn", k: "mel", oct: -1, v: 0.7 }, { i: "flute", k: "mel", oct: 0, v: 0.4 }, { i: "strings", k: "pad", oct: -1, v: 0.7 }, { i: "choir", k: "pad", oct: 0, v: 0.3 }, { i: "harp", k: "arp", pat: WAVE, oct: -1, v: 0.4 }, { i: "bass", k: "bass", pat: [[0, 0], [2, 1]], v: 0.5 }, { i: "war", k: "perc", pat: [[0, 0.7], [2, 0.4], [3, 0.3], [3.5, 0.4]] }, { i: "bell", k: "arp", pat: [[0, 3]], oct: 0, v: 0.35, every: 2 }]
    : [{ i: "viol", k: "mel", oct: 0, v: 0.7 }, { i: "choir", k: "pad", oct: -1, v: 0.4 }, { i: "bell", k: "arp", pat: [[0, 0]], oct: 0, v: 0.4, every: 2 }, { i: "war", k: "perc", pat: [[0, 0.4]] }];
  for (let n = 0; n < M.length; n++) {
    const end = n >= M.length - (W ? 2 : 1), P = end ? parts.filter((p) => !["harp", "war", "bass"].includes(p.i) || (W && n === M.length - 2)) : parts;
    yield { s, role: "end", lead: "", n, c: s.ch[n], nx: s.ch[n + 1] || 1, mel: M[n], sec: 1, lv: W ? 2 : 1, stop: W && n === M.length - 1, N: W && n === M.length - 1 ? [] : barNotes(P, { c: s.ch[n], mel: M[n], n }, s.mode, 4), secs: 240 / s.bpm, spb: 60 / s.bpm };
  }
}
/* the band that joins the menu song in the lobby: light drums, a cello, a lute and, when nearly everyone is locked in, a horn */
function lobbyNotes(b) {
  const L = b.s.beats, N = (p) => barNotes([p], { c: b.c, n: b.n }, b.s.mode, L), end = b.n % 4 === 3 ? [[3, 0.26], [3.25, 0.2], [3.5, 0.32], [3.75, 0.36]] : [[3, 0.24]];
  return [].concat(
    inLayer(N({ i: "drum", k: "perc", pat: [[0, 0.55], [1, 0.22], [1.5, 0.3], [2, 0.42], [2.75, 0.18], ...end] }).concat(N({ i: "tamb", k: "perc", pat: [[1, 0.32], [3, 0.36]] })), "ld"),
    inLayer(N({ i: "viol", k: "bass", pat: [[0, 0], [2, 1]], len: 1.9, oct: 0, v: 0.55 }).concat(N({ i: "bass", k: "bass", pat: [[0, 0], [1.5, 0], [2, 1], [3.5, 1]], len: 0.5, v: 0.4 })), "ls"),
    inLayer(N({ i: "lute", k: "arp", pat: [[0.5, 1], [1, 2], [1.5, 3], [2.5, 2], [3, 1], [3.5, 2]], oct: -1, v: 0.4 }), "ll"),
    b.n % 2 ? [] : inLayer(N({ i: "horn", k: "bass", pat: [[0, 0], [2, 1]], len: 1.9, oct: 1, v: 0.3 }), "lh"));
}
/* in jig time the short low strings lean on the two big beats, like the drums */
const soft = (b, n) => (b.s.jig && n[4] === "chops" ? (n[0] % 1.5 ? 0.7 : 1.15) : 1);
/* drums and low strings laid over any song while a battle is on */
function battleNotes(b) {
  const three = b.s.beats === 3, chop = [];
  for (let i = 0; i < b.s.beats * 2; i++) chop.push([i / 2, i % 4 === 3 ? 1 : 0]);
  return inLayer(barNotes([{ i: "war", k: "perc", pat: b.s.jig ? [[0, 0.7], [1, 0.18], [1.5, 0.65], [2.5, 0.18]] : three ? [[0, 0.7], [1, 0.28], [1.5, 0.45], [2.5, 0.35]] : [[0, 0.75], [0.75, 0.32], [1.5, 0.45], [2, 0.6], [2.75, 0.32], [3.5, 0.45]] }, { i: "tick", k: "perc", pat: chop.map((x) => [x[0], x[0] % (b.s.jig ? 1.5 : 1) ? 0.15 : 0.28]) }, { i: "chops", k: "bass", pat: chop, len: 0.3, oct: 0, v: 0.5 }], { c: b.c, n: b.n }, b.s.mode, b.s.beats).map((n) => ((n[3] *= 0.72 * soft(b, n)), n)), "fight");
}
/* the Combat phase before any battle: low strings start to push, with a light drum */
function driveNotes(b) {
  const S = beatsOf(b.s), T = [];
  for (let t = 0; t < b.s.beats; t += 0.5) T.push([t, S.weak.includes(t) ? 1 : 0]);
  return inLayer(barNotes([{ i: "chops", k: "bass", pat: T, len: 0.3, oct: 0, v: 0.34 }, { i: "war", k: "perc", pat: S.strong.map((t) => [t, t ? (b.s.jig ? 0.32 : 0.2) : 0.34]) }, { i: "drum", k: "perc", pat: S.weak.map((t) => [t, 0.2]) }], { c: b.c, n: b.n }, b.s.mode, b.s.beats).map((n) => ((n[3] *= soft(b, n)), n)), "drive");
}
/* the film score for big battles, written on the song's own chords and beat. Each combat round adds players:
   1 deep drums, racing strings and low brass, 2 choir, 3 the tune in the brass and extra drums */
function epicNotes(b, round) {
  const s = b.s, L = s.beats, S = beatsOf(s), sc = MODES[s.mode], P = (d, o) => HOME + 12 * o + sc[(((d - 1) % 7) + 7) % 7] + 12 * Math.floor((d - 1) / 7), T = triad(b.c), N = [], add = (y, i, t, l, m, v) => t < L && N.push([t, l, m, v, i, 0, y]), mid = S.strong[1] || (L === 3 ? 2 : 2);
  const D = s.jig ? [[0, 1], [0.5, 0.35], [1, 0.5], [1.5, 0.85], [2, 0.35], [2.5, 0.6]] : L === 3 ? [[0, 1], [0.5, 0.35], [1, 0.6], [1.5, 0.45], [2, 0.7], [2.5, 0.5]] : [[0, 1], [0.75, 0.45], [1.5, 0.65], [2, 0.9], [2.5, 0.35], [3, 0.55], [3.5, 0.7]];
  D.forEach(([t, v]) => add("ed", "taiko", t, 0.2, 36, v * 0.8));
  if (b.n % 4 === 3) for (let t = L - 1; t < L; t += 0.25) add("ed", "taiko", t, 0.2, 36, 0.4 + (t - L + 1) * 0.5);
  const q = !s.jig && b.spb > 0.5 ? 0.25 : 0.5;
  for (let t = 0, i = 0; t < L - 0.01; t += q, i++) { const on = S.strong.includes(t); add("es", "chops", t, 0.25, P(T[[0, 0, 2, 0, 1, 0, 2, 1][i % 8]], -1), on ? 0.95 : 0.6); if (on || (!s.jig && i % 4 === 2)) add("es", "chops", t, 0.25, P(T[0], -2), 0.8); }
  if (b.n % 2 === 0) { add("eb", "brass", 0, L, P(T[0], -2), 1); add("eb", "brass", 0, L, P(T[0], -1), 0.7); } else { add("eb", "brass", 0, mid, P(T[0], -1), 0.8); add("eb", "brass", mid, L - mid, P(T[2], -1), 0.95); add("eb", "brass", 0, L, P(T[0], -2), 0.8); }
  if (round > 1) for (const d of T) { add("ec", "choir", 0, L, P(d, 0), 0.53); if (d === T[0]) add("ec", "choir", 0, L, P(d, -1), 0.56); }
  if (round > 2) {
    let x = 0;
    if (b.mel) for (const [d, l] of b.mel) { if (d !== null) add("eh", "brass", x, l * 0.95, P(d, d > 7 ? -1 : 0), 0.9); x += l; }
    else add("eh", "brass", 0, L, P(T[1], 0), 0.7);
    S.off.forEach((t) => add("ex", "taiko", t, 0.2, 36, 0.4)); S.weak.forEach((t) => add("ex", "tamb", t, 0.2, 36, 0.9));
  }
  return N;
}
/* how loud each film score layer is in each round */
const EPIC = { ed: [0.8, 0.95, 1.05], es: [0.8, 0.95, 1], eb: [0.75, 0.9, 1], ec: [0, 0.9, 1.05], eh: [0, 0, 1], ex: [0, 0, 1] };
/* ---------- your deck's part ----------
   Written bar by bar from the song itself: long notes and soft figures under the tune, answers where the tune holds a note or rests.
   m is its memory: what it does in this section and the note it was on, so it moves in small steps. */
const beatsOf = (s) => (s.jig ? { one: [0], heart: [0, 0.5], strong: [0, 1.5], weak: [1, 2.5], off: [0.5, 2] } : s.beats === 3 ? { one: [0], heart: [0, 0.5], strong: [0], weak: [1, 2], off: [0.5, 1.5, 2.5] } : { one: [0], heart: [0, 0.5], strong: [0, 2], weak: [1, 3], off: [0.5, 1.5, 2.5, 3.5] });
function deckNotes(id, b, m, R) {
  if (b.role === "quiet" || (b.role === "outro" && b.n > 1) || b.stop) return [];
  const [ins, how, oct0, vol, noise, calmB, boldB, nv] = DECKS[id], s = b.s, mood = s.mood || s.id, L = s.beats, S = beatsOf(s), sad = mood === "danger" || mood === "lose", calm = mood === "neutral" || mood === "menu" || mood === "lose" || (sad && b.lv < 2), bold = !calm && b.lv > 1;
  if (m.id !== id || m.sec !== b.sec || m.s !== s) {
    const fresh = m.id !== id, was = m.plan, tune = b.role === "tune" || b.role === "hint";
    const can = b.role === "end" || (sad && b.lv > 2) ? ["both"] : b.role === "intro" ? (fresh ? ["under"] : ["rest", "under"]) : b.role === "soft" ? ["rest", "under"] : b.role === "outro" ? ["answer"] : ["both", "both", "answer", "under", "rest"];
    let c = can.filter((x) => (x !== was || can.length === 1) && !(fresh && x === "rest"));
    if (was === "rest") c = c.filter((x) => x !== "rest");
    Object.assign(m, { id, s, sec: b.sec, plan: c.length ? pick(R, c) : tune ? "both" : "under", p: fresh || m.p === undefined ? 5 : m.p });
  }
  if (m.plan === "rest") return [];
  const oct = sad && oct0 >= 0 && !["rise", "echo", "run"].includes(how) ? oct0 - 1 : oct0, sc = MODES[s.mode], P = (d, o) => HOME + 12 * (oct + (o || 0)) + sc[(((d - 1) % 7) + 7) % 7] + 12 * Math.floor((d - 1) / 7);
  const amp = vol * (DECKV[id] || [1, 1, 1])[mood === "victory" || mood === "win" ? 1 : sad ? 2 : 0] * (sad ? (how === "run" ? 0.4 : 0.62) : 1) * (calm ? 0.8 : 0.85 + b.lv * 0.07), N = [], T = triad(b.c), add = (t, l, d, v, o, i) => t < L - 0.01 && N.push([t, Math.min(l, L * 1.05 - t), P(d, o), amp * v, i || ins, 2]);
  /* the chord note closest to p, going up (1), down (-1) or either way (0) */
  const near = (p, dir, C) => { let best = p, bd = 99; for (const t of triad(C || b.c)) for (const o of [-7, 0, 7, 14]) { const x = t + o, k = Math.abs(x - p); if (x < 0 || x > 10 || (dir && (x - p) * dir <= 0)) continue; if (k < bd) { bd = k; best = x; } } return best; };
  const step = s.jig ? 0.5 : how === "run" && b.spb > 0.6 ? 0.25 : 0.5, every = (a, z, q) => { const o = []; for (let t = a; t < z - 0.01; t += q) o.push(t); return o; }, hard = (t) => S.strong.includes(t) || S.one.includes(t);
  const main = (a, z) => [...S.strong, ...S.weak].sort((x, y) => x - y).filter((t) => t >= a && t < z - 0.01);
  /* walks from the last note to the next chord: chord notes on the beat, steps in between */
  const walk = (ts, z, v, len) => { const goal = near(m.p, 0, b.nx); ts.forEach((t, i) => { const dir = goal === m.p ? (i % 2 ? -1 : 1) : Math.sign(goal - m.p); m.p = i === 0 || hard(t) ? near(m.p, i ? dir : 0) : Math.max(0, Math.min(10, m.p + dir)); add(t, (len || 1) * ((ts[i + 1] || z) - t), m.p, v * (hard(t) ? 1 : 0.82)); }); };
  /* where the tune leaves room in this bar */
  let gaps = [], x = 0, heard = [];
  if (b.mel) for (const [d, l] of b.mel) { const from = x + (d === null ? 0 : 1); if ((d === null || l >= 1.5) && x + l - from >= 0.49) gaps.push([from, x + l]); if (d !== null) heard.push([d, l]); x += l; }
  else if (b.n % 2) gaps = [[0, L]];
  if (heard.length) m.tune = (m.tune || []).concat(heard).slice(-4);
  const answer = m.plan !== "under" && gaps.length > 0, [ga, gz] = gaps[gaps.length - 1] || [L, L], under = !(answer && ga === 0) && (m.plan !== "answer" || (!b.mel && b.n % 2 === 0)), end = answer ? ga : L;
  /* always between the beats and never on one: each note floats over the beat to the next. In a jig that is the last small step before each big beat. */
  if (how === "float") {
    const ts = (s.jig ? [1, 2.5] : L === 3 ? (bold ? [0.5, 1.5, 2.5] : [0.5, 1.5]) : bold ? [0.5, 1.5, 2.5, 3.5] : [1.5, 3.5]).filter((t) => under || (t >= ga && t < gz)), goal = near(5, 0, b.nx);
    ts.forEach((t, i) => { const up = m.p === goal ? (b.n % 2 ? -1 : 1) : Math.sign(goal - m.p); m.p = near(m.p, i || !T.some((d) => (d - m.p) % 7 === 0) ? up : 0); add(t, (ts[i + 1] || L) - t, m.p, i % 2 ? 0.88 : 1); });
  } else if (under) {
    const thin = calm && b.n % 2 === 1, v = 0.8;
    if (how === "sing") { m.p = near(m.p, 0); add(0, bold && S.strong[1] ? S.strong[1] : end || L, m.p, v); if (bold && S.strong[1] && S.strong[1] < end) add(S.strong[1], end - S.strong[1], (m.p = near(m.p, R() < 0.5 ? 1 : -1)), v * 0.9); }
    else if (how === "mist") { m.p = near(m.p, 0); add(S.weak[0], L - S.weak[0], m.p, v); }
    else if (how === "keys") { m.p = near(m.p, 0); const q = near(m.p, -1); add(0, L, m.p, v * 0.8); add(0, L, q, v * 0.7); if (bold) add(0, L, T[0], v * 0.6, -1); }
    else if (how === "toll") { const w = id === "oath" ? 0 : -1; m.p = near(m.p, 0); add(0, L, m.p, 1.5, w - oct, "choir"); add(0, L, near(m.p, 1), 1.2, w - oct, "choir"); if (b.n % (calm ? 4 : 2) === 0) add(0, L, T[0], v); }
    else if (how === "call") { if (b.n % 2 === 0) { const [a, z] = s.jig ? [1, 1.5] : L === 3 ? [2, 2.5] : [1.5, 2]; add(0, a, T[0], v); add(a, z - a, T[0], v * 0.8); if (L - z > 0.6 && z < end) add(z, end - z, T[2], v); } else if (bold) add(0, end, near(5, 0), v * 0.8); }
    else if (!thin && how === "pluck") main(0, end).concat(S.off.slice(-2)).filter((t) => t < end && (t || bold)).sort((p, q) => p - q).forEach((t, i) => add(t, 0.5, T[[0, 2, 1, 2, 0][i % 5]], v * (hard(t) ? 1 : 0.8)));
    else if (!thin && how === "strum") (s.jig ? [0, 1, 1.5, 2.5] : L === 3 ? [0, 1, 2] : [0, 1, 1.5, 2.5, 3]).filter((t) => t < end).forEach((t, i) => (i % 2 ? T.slice(1).reverse() : T).forEach((d, j) => add(t + (j * 0.012) / b.spb, 0.5, d, v * (i ? 0.5 : 0.7))));
    else if (!thin && how === "run") every(bold ? 0 : S.strong[S.strong.length - 1] || S.weak[0], end, 0.5).forEach((t, i) => add(t, 0.45, T[1] + [0, 1, 0, -1][i % 4], v * (hard(t) ? 0.9 : 0.65)));
    else if (!thin && how === "gallop") (s.jig ? [0, 1, 1.5, 2.5] : [].concat(...every(0, L, 1).map((t) => [t, t + 0.5, t + 0.75]))).filter((t) => t < end).forEach((t) => add(t, 0.22, t >= L - 1 ? T[2] : T[0], v * (t % 1 && !hard(t) ? 0.7 : 1)));
    else if (how === "rise" || how === "fall") { if (b.n % 2 === 0 || bold) { const ts = main(0, end), C = [T[0], T[1], T[2], T[0] + 7, T[1] + 7]; ts.forEach((t, i) => add(t, L - t, how === "rise" ? C[i] : C[4 - i], v * (1 - i * 0.08), how === "rise" ? 0 : -1)); } }
    else if (!thin && how === "leap") main(0, end).concat(bold ? S.off : S.off.slice(0, 1)).filter((t) => t < end).sort((p, q) => p - q).forEach((t, i) => add(t, 0.5, T[i % 3] + (i % 2 ? 7 : 0), v * (i % 2 ? 0.7 : 0.95)));
    else if (!thin && how === "echo") main(0, end).forEach((t) => (hard(t) ? add(t, 0.5, T[0], v * 0.8, -1) : [1, 2].forEach((q) => add(t, 0.4, T[q], v * 0.5, -1))));
  }
  if (answer && how !== "float") {
    const v = 1, room = gz - ga;
    if (how === "echo") { const from = (m.tune || []).slice(-Math.max(1, Math.round(room / 0.5))); from.forEach(([d], i) => add(ga + i * 0.5, 0.5, i === from.length - 1 || !i ? near(d, 0) : d, v)); }
    else if (how === "mist") walk([ga, ga + 1].filter((t) => t < gz), gz, v);
    else if (how === "toll" || how === "rise" || how === "fall") main(ga, gz).forEach((t, i) => add(t, L, (m.p = near(m.p, how === "fall" ? -1 : 1)), v * 0.8));
    else if (how === "keys") main(ga, gz).forEach((t, i, a) => { m.p = near(m.p, i % 2 ? 1 : -1); add(t, (a[i + 1] || gz) - t, m.p, v * 0.8); add(t, (a[i + 1] || gz) - t, near(m.p, -1), v * 0.6); });
    else if (how === "strum") { T.forEach((d, j) => add(ga + (j * 0.012) / b.spb, 0.5, d, v * 0.7)); walk(every(ga + 0.5, gz, 0.5), gz, v * 0.8); }
    else if (how === "sing" || how === "call") walk(every(ga, gz, room > 1.6 && calm ? 1 : 0.5), gz, v);
    else walk(every(ga, gz, step), gz, v);
  }
  /* a note that would rub against the tune moves to another note of the chord, or is left out */
  if (b.mel) {
    const pc = (d) => sc[(((d - 1) % 7) + 7) % 7], tune = []; let y = 0;
    for (const [d, l] of b.mel) { if (d !== null) tune.push([y, y + l, pc(d)]); y += l; }
    const rub = (n, q) => tune.some(([f, t, c]) => Math.min(n[0] + n[1], t) - Math.max(n[0], f) >= 0.45 && [1, 11].includes((((q - HOME - c) % 12) + 12) % 12));
    for (let i = N.length - 1; i >= 0; i--) if (rub(N[i], N[i][2])) { const q = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5].map((k) => N[i][2] + k).find((k) => T.some((d) => pc(d) === (((k - HOME) % 12) + 12) % 12) && !rub(N[i], k)); if (q === undefined) N.splice(i, 1); else N[i][2] = q; }
  }
  if (noise && b.role !== "end" && b.role !== "soft" && b.role !== "outro") {
    const ts = new Set((bold ? boldB : calmB).flatMap((k) => S[k]));
    if (b.n % 4 === 3 && nv >= 0.4) S.off.slice(-1).forEach((t) => ts.add(t));
    if (!(calm && b.n % 2 && noise !== "tick")) for (const t of ts) N.push([t, 0.2, 36, (t ? (hard(t) ? 0.75 : 0.55) : 1) * nv * (calm ? 0.75 : 1), noise, 2]);
  }
  if (how === "float") return N;
  /* the deck only plays where the song has a beat or a note of its own, or it would sound out of step. A gallop in 4 keeps its quick step. */
  const grid = (s.jig ? [0, 1, 1.5, 2.5] : every(0, L, 1)).concat(b.N.map((n) => n[0]), how === "gallop" && L === 4 ? every(0.75, L, 1).concat(every(0.5, L, 1)) : []);
  return N.filter((n) => grid.some((t) => Math.abs(t - n[0]) < 0.08));
}

/* ---------- making and keeping notes ---------- */
const NOTES = new Map(), RATE = 32000;
let KEEP = 24e6; /* bytes of notes kept; the game keeps fewer on phones */
const keepNotes = (n) => { KEEP = n; };
const SHORT = [...PERC, "lute", "harp", "bass", "box", "bell", "glass", "guitar", "dulcimer", "marimba", "handpan"];
const noteOf = (n, spb) => { const d = SHORT.includes(n[4]) ? 0.2 : Math.round(n[1] * spb * 10) / 10; return { key: n[4] + "|" + n[2] + "|" + d, i: n[4], m: n[2], d }; };
/* a note asked for a moment ago may be waiting to be played, so the clean-up leaves it alone for HOLD ms */
const HOLD = 15000, hold = (k) => { const a = NOTES.get(k); if (a) a.t = Date.now(); };
function tidy() { let size = kept(); for (const [k, a] of NOTES) { if (size < KEEP) break; if (Date.now() - a.t < HOLD) continue; size -= a.length * 4; NOTES.delete(k); } }
const kept = () => { let b = 0; for (const a of NOTES.values()) b += a.length * 4; return b; };
async function makeNotes(list) {
  const sr = RATE;
  list.forEach((k) => hold(k.key));
  const need = list.filter((k) => !NOTES.has(k.key)), jobs = [];
  for (let i = 0; i < need.length; i += 8) jobs.push(need.slice(i, i + 8));
  const K = (makeNotes.K = makeNotes.K || {}), one = async () => {
    for (let J; (J = jobs.shift()); ) {
      const long = Math.max(...J.map((k) => k.d)) + 4.7, c = new OfflineAudioContext(J.length, Math.ceil(long * sr), sr), mg = c.createChannelMerger(J.length);
      mg.connect(c.destination);
      J.forEach((k, n) => { const g = c.createGain(); g.channelCount = 1; g.channelCountMode = "explicit"; if (PERC.includes(k.i)) g.gain.value = PERCUP; g.connect(mg, 0, n); INST[k.i](c, K, g, 0, k.d, k.m, 1); });
      const b = await c.startRendering();
      J.forEach((k, n) => { const a = b.getChannelData(n); let e = a.length; while (e > 1 && Math.abs(a[e - 1]) < 2e-5) e--; const nb = new AudioBuffer({ length: e, sampleRate: sr }); nb.copyToChannel(a.subarray(0, e), 0); nb.t = Date.now(); NOTES.set(k.key, nb); });
    }
  };
  await Promise.all([one(), one()]);
}

/* slow-speaking instruments are heard a moment after they start (seconds, measured), so they start that much earlier and land on the beat with the drums */
const LAG = { viol: 0.066, breath: 0.065, horn: 0.038, organ: 0.054, brass: 0.08, violin: 0.036, voice: 0.073, dbass: 0.053, glass: 0.02, flute: 0.02, fay: 0.015, shawm: 0.015, trumpet: 0.01, gurdy: 0.011 };
/* a whole bar of one instrument, mixed into one sound. Tiny shifts keep it from sounding like a machine. */
function makeBar(w, spb) {
  const B = w.N.map((n, i) => [Math.round((n[0] * spb + ((i * 7) % 5) * 0.0025) * RATE), n[3] * (0.93 + ((i * 11) % 7) * 0.02), NOTES.get(noteOf(n, spb).key).getChannelData(0)]), a = new Float32Array(Math.max(...B.map((x) => x[0] + x[2].length)));
  for (const [o, v, d] of B) for (let j = 0; j < d.length; j++) a[o + j] += d[j] * v;
  const nb = new AudioBuffer({ length: a.length, sampleRate: RATE }); nb.copyToChannel(a, 0); nb.t = Date.now(); NOTES.set(w.key, nb);
}
/* the hit that starts a game: open fifths, so it fits any song that follows */
const BEGIN = [[0, 1, 36, 1.2, "boom"], [0, 2.6, HOME - 24, 1, "brass"], [0, 2.6, HOME - 17, 0.8, "brass"], [0, 2.6, HOME - 12, 0.8, "brass"], [0, 2.6, HOME, 0.6, "choir"], [0, 2.6, HOME + 7, 0.5, "choir"]];
/* ---------- the player ---------- */
class MusicPlayer {
  /* stage: menu, lobby, countdown (all three play the menu song), game, win, lose. sit.ready = the share of the lobby that is locked in, 0 to 1 */
  constructor(ctx, out, seed) {
    this.c = ctx; this.look = 2.2; this.min = 90; this.seen = []; this.on = false; this.mood = null; this.stage = "game";
    this.sit = { win: 0, danger: 0, phase: "go", battle: 0, round: 1, deck: "", tune: 1, ready: 0 }; this.vol = { lead: 1, harm: 1, bass: 1, perc: 1, deck: 1 }; this.hist = {}; this.bars = []; this.force = null; this.R = seed ? ((q) => () => (q = (q * 16807) % 2147483647) / 2147483647)(seed) : Math.random;
    this.mix = ctx.createDynamicsCompressor(); this.mix.threshold.value = -12; this.mix.ratio.value = 4; this.mix.release.value = 0.3;
    const top = ctx.createDynamicsCompressor(); top.threshold.value = -4; top.knee.value = 0; top.ratio.value = 20; top.attack.value = 0.002; top.release.value = 0.12; this.mix.connect(top); top.connect(out);
    const T = Math.round(2.6 * ctx.sampleRate), ir = ctx.createBuffer(2, T, ctx.sampleRate); /* the echo has to match the speaker's own rate */
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let q = 11 + ch * 31, lp = 0; for (let i = 0; i < T; i++) { const x = ((q = (q * 16807) % 2147483647) / 2147483647) * 2 - 1; lp += (x - lp) * (0.55 - (0.4 * i) / T); d[i] = lp * Math.pow(1 - i / T, 2.8); } }
    this.rev = ctx.createConvolver(); this.rev.buffer = ir; this.rev.connect(this.mix);
  }
  room() { return this.stage === "menu" || this.stage === "lobby" || this.stage === "countdown"; }
  strength(x) { return x <= 0 ? 0 : x < 0.4 ? 1 : x < 0.75 ? 2 : 3; }
  want() { return this.room() ? "menu" : this.stage !== "game" ? this.stage : this.force ? SONGS.find((s) => s.id === this.force).mood : this.sit.danger > 0 ? "danger" : this.sit.win > 0 ? "victory" : "neutral"; }
  lv(m) { return Math.max(1, this.strength(m === "danger" ? this.sit.danger : this.sit.win)); }
  /* a mood has its own output, so an old song can fade while the next one starts */
  open(m, at, cut) {
    const quick = !!this.crept; this.crept = 0; this.fresh = false;
    if (this.bus) { const b = this.bus; b.dry.gain.setTargetAtTime(0, at, cut || 0.8); b.wet.gain.setTargetAtTime(0, at + (cut || 0.4), 0.8); setTimeout(() => { b.dry.disconnect(); b.wet.disconnect(); }, (at - this.c.currentTime + 7) * 1000); }
    const dry = this.c.createGain(), wet = this.c.createGain(); dry.gain.value = wet.gain.value = LOUD[m]; dry.connect(this.mix); wet.connect(this.rev);
    this.bus = { dry, wet, lanes: {} }; this.mood = m; this.since = at; const f = this.force;
    this.gen = m === "win" || m === "lose" ? ending(m) : compose(m, { quick, rest: () => this.stage === "menu", old: (this.hist[m] = this.hist[m] || []), lv: () => this.lv(m), get force() { return f; }, own: this.sit.deck && { breath: "flute", fay: "flute", fiddle: "viol" }[DECKS[this.sit.deck][0]] || (this.sit.deck ? DECKS[this.sit.deck][0] : "") }, this.R); this.forced = f;
  }
  /* what the turn asks for: 0 calm phases, 1 Plan, 2 Go, 3 Combat. The menu is as soft as a calm phase, the lobby goes from a little under Plan to Go as players lock in, the countdown is Combat.
     Battle: 0 none, 1 a battle, 2 a big battle */
  turn() { return this.stage === "menu" ? 0 : this.stage === "lobby" ? 0.7 + 1.3 * Math.min(1, Math.max(0, this.sit.ready)) : this.stage === "countdown" ? 3 : this.stage !== "game" ? 2 : this.sit.battle ? 3 : PHASES[this.sit.phase] ?? 2; }
  epic() { return this.stage === "game" && this.sit.battle > 1 ? Math.min(3, Math.max(1, this.sit.round | 0)) : 0; }
  /* how loud a layer is right now. Your deck can be muted or heard alone. */
  loud(y) {
    const e = this.epic(), fight = this.stage === "game" && this.sit.battle, deck = y === "deck" || y === "deckn";
    if (this.sit.hear === (deck ? "song" : "deck")) return 0;
    if (y === "hit") return 1; /* the closing hit rings on after the battle */
    if (EPIC[y]) return e ? EPIC[y][e - 1] : 0;
    if (y === "fight") return fight && !e ? 1 : 0;
    if (y === "swell") return this.stage === "countdown" ? 1 : 0;
    if (deck && this.stage === "menu") return 0; /* no deck is picked in the main menu */
    const q = this.turn(), i = Math.floor(q), a = TURN[y][i], v = a + ((TURN[y][i + 1] ?? a) - a) * (q - i);
    if (y === "drive") return fight ? 0 : v;
    return v * (e ? (y === "tune" ? 0.85 : 0.55) : 1);
  }
  hear(x) { this.sit.hear = x; this.shift(0.03); }
  /* how loud a part is: 1 = as written */
  level(part, v) { this.vol[part] = v; this.shift(0.03); }
  /* the turn changed: turn the layers up or down in about a second, and add the players that were resting to the bars already on their way */
  shift(tau) {
    if (!this.bus) return;
    const t = this.c.currentTime;
    for (const k in this.bus.lanes) { const [y, , g] = k.split("|"); this.bus.lanes[k].gain.setTargetAtTime(this.loud(y) * this.volOf(g), t, tau || 0.35); }
    this.sig = this.now5();
    for (const b of this.bars) if (b.end > t) this.fill(b);
  }
  now5() { return [this.turn(), this.epic(), this.sit.battle, this.sit.hear, this.stage].join(); }
  /* the lobby countdown: the band goes to full, and a rise grows until it is over */
  async countdown(secs) {
    this.stage = "countdown"; this.watch();
    const end = this.c.currentTime + secs, n = [0, Math.max(1, Math.round(secs)), 36, 1, "swell"], k = { key: "swell|" + n[1], i: "swell", m: 36, d: n[1] };
    await makeNotes([k].concat(BEGIN.map((x) => noteOf(x, 1))));
    if (!this.on || !this.bus || this.stage !== "countdown") return;
    const s = this.sound(NOTES.get(k.key), end - n[1], 1.1, this.lane(["swell", "swell"])); this.roll = s;
  }
  /* someone unlocked: back to the lobby */
  cancel() { this.unroll(); this.stage = "lobby"; if (this.on) this.watch(); }
  unroll() { if (this.roll) { try { this.roll.stop(this.c.currentTime + 1); } catch (e) {} this.roll = null; } }
  /* the countdown is over: a hit, and the first song starts softly under it */
  async begin() {
    const cd = this.stage === "countdown"; this.stage = "game"; this.force = null; this.sit.phase = "setup"; this.sit.battle = 0;
    if (!this.on || !cd) return;
    this.roll = null; this.run++; this.bars = [];
    const t = this.c.currentTime; this.last = null; this.at = t + 1.6; this.open(this.want(), t, 0.12); this.since = this.at; this.sig = this.now5();
    const K = BEGIN.map((n) => noteOf(n, 1)), bus = this.bus;
    await makeNotes(K);
    if (this.on && bus === this.bus) BEGIN.forEach((n, i) => this.sound(this.buffer(K[i].key), t, n[3], this.lane(["hit", n[4]])));
  }
  /* a rise that lands on a huge hit on the next strong beat: a big battle starts, a round begins, or it is over */
  async hit(v, chord) {
    const t = this.c.currentTime; let at = 0, bar = null;
    for (const b of this.bars) if (b.bus === this.bus && !at) for (const x of beatsOf(b.b.s).strong) { const y = b.t + x * b.b.spb; if (y > t + 0.9) { at = y; bar = b.b; break; } }
    if (!bar) { bar = this.last; at = Math.max(this.at || 0, t + 1); }
    if (!bar) return;
    const T = triad(chord ? 1 : bar.c), P = (d, o) => HOME + 12 * o + MODES[bar.s.mode][(((d - 1) % 7) + 7) % 7] + 12 * Math.floor((d - 1) / 7), bus = this.bus, spb = bar.spb;
    const N = [[-1, 1, 36, 0.9, "rise"], [0, 1, 36, 1.1, "boom"], [0, chord ? 2.6 : 0.8, P(T[0], -2), 1, "brass"], [0, chord ? 2.6 : 0.8, P(T[2], -2), 0.9, "brass"]].concat(chord ? [[0, 2.6, P(T[0], 0), 0.8, "choir"], [0, 2.6, P(T[2], 0), 0.7, "choir"], [0, 2.6, P(T[0], -1), 0.8, "brass"]] : []);
    const K = N.map((n) => noteOf(n, 1));
    await makeNotes(K);
    if (!this.on || bus !== this.bus) return;
    N.forEach((n, i) => this.sound(NOTES.get(K[i].key), at + (n[0] < 0 ? -1 : 0) - (LAG[n[4]] || 0), n[3] * v, this.lane(["hit", n[4]])));
  }
  sound(buf, at, v, to) {
    if (!buf) return null;
    const s = this.c.createBufferSource(), g = this.c.createGain(), t = this.c.currentTime + 0.02;
    s.buffer = buf; g.gain.value = v; s.connect(g); g.connect(to);
    if (at >= t) s.start(at); else s.start(t, t - at);
    s.onended = () => g.disconnect();
    return s;
  }
  lane([y, i], g = partOf([0, 0, 0, 0, i, 0, y])) {
    const L = this.bus.lanes, k = y + "|" + i + "|" + g, v = this.loud(y) * this.volOf(g);
    if (!L[k]) { const g = this.c.createGain(), p = this.c.createStereoPanner(), w = this.c.createGain(); p.pan.value = PAN[i]; w.gain.value = WET[i]; g.connect(p); p.connect(this.bus.dry); g.connect(w); w.connect(this.bus.wet); g.gain.value = v; L[k] = g; if (this.fresh) { g.gain.value = 0; g.gain.setTargetAtTime(v, this.c.currentTime, 0.3); } }
    return L[k];
  }
  /* plays the layers of a bar that can be heard now and are not on their way yet */
  async fill(B) {
    const b = B.b, now = () => this.c.currentTime, todo = [...new Set(B.N.map((n) => n[6]))].filter((y) => !B.done.has(y) && this.loud(y) > 0);
    if (!todo.length) return;
    todo.forEach((y) => B.done.add(y));
    const late = B.t < now() + 0.05, one = [], whole = new Map(), v = B.v, old = (n) => v !== B.v && /^deck/.test(n); /* the deck may change while the notes are being made */
    for (const n of B.N) if (todo.includes(n[6])) { if (WHOLE.includes(n[6])) { const k = n[6] + "|" + n[4]; whole.has(k) ? whole.get(k).push(n) : whole.set(k, [n]); } else one.push(n); }
    const W = [...whole].map(([k, N]) => ({ y: N[0][6], i: N[0][4], N, key: "bar|" + N[0][4] + "|" + b.spb.toFixed(3) + "|" + N.map((n) => n[0].toFixed(2) + "," + n[2] + "," + n[3].toFixed(2)).join(";") })), need = W.filter((w) => !NOTES.has(w.key)), K = one.map((n) => noteOf(n, b.spb));
    W.forEach((w) => hold(w.key));
    await makeNotes([...new Map(K.concat(need.flatMap((w) => w.N.map((n) => noteOf(n, b.spb)))).map((k) => [k.key, k])).values()]);
    for (const w of need) makeBar(w, b.spb);
    if (!this.on || B.bus !== this.bus) return;
    this.fresh = late;
    one.forEach((n, j) => {
      if (old(n[6])) return;
      const t = B.t + n[0] * b.spb + (late ? 0 : Math.random() * 0.012), len = n[1] * b.spb;
      if (t < now() + 0.02 && !(len > 0.8 && t + len > now() + 0.5)) return;
      this.sound(this.buffer(K[j].key), t - (LAG[n[4]] || 0), n[3] * (0.92 + Math.random() * 0.16), this.lane([n[6], n[4]], partOf(n)));
      this.seen.push([t, len, n[2], partOf(n), n[4]]);
    });
    for (const w of W) { if (old(w.y)) continue; this.sound(this.buffer(w.key), B.t, 0.96 + Math.random() * 0.08, this.lane([w.y, w.i], partOf(w.N[0]))); w.N.forEach((n) => this.seen.push([B.t + n[0] * b.spb, n[1] * b.spb, n[2], partOf(n), n[4]])); }
    this.fresh = false;
    tidy();
  }
  /* the notes used last are kept longest */
  buffer(k) { const a = NOTES.get(k); if (a) { NOTES.delete(k); NOTES.set(k, a); } return a; }
  /* the mood that is about to take over, or null */
  coming() {
    const w = this.want(), M = ["neutral", "victory", "danger"];
    return w === this.mood || this.stage !== "game" || this.force !== this.forced || !M.includes(this.mood) || (w !== "danger" && this.at - this.since < this.min) ? null : w;
  }
  /* may the song change before this bar? A new mood first creeps in under the old song, then takes over after half a phrase at the soonest, sooner when it is danger */
  due() {
    const w = this.want(), to = this.coming();
    if (!to) return (w !== this.mood || this.force !== this.forced) && (this.stage !== "game" || this.force !== this.forced || !["neutral", "victory", "danger"].includes(this.mood));
    if (!this.last) return true;
    const quiet = this.last.role === "quiet";
    return this.crept >= (to === "danger" || quiet ? 1 : 2) && (quiet || (this.last.n + 1) % 2 === 0);
  }
  /* another deck was picked: its part takes over in the bars that are already on their way */
  redeck() {
    const id = this.sit.deck, t = this.c.currentTime, L = this.bus.lanes; this.dk = id;
    for (const k in L) if (/^deckn?\|/.test(k)) { L[k].gain.setTargetAtTime(0, t, 0.2); delete L[k]; }
    for (const B of this.bars) if (B.end > t && B.bus === this.bus) { B.N = B.N.filter((n) => !/^deckn?$/.test(n[6])).concat(this.deckPart(B.b)); B.done.delete("deck"); B.done.delete("deckn"); B.v = id; this.fill(B); }
  }
  /* the volume of a part. The notes of your deck also follow the layer they belong to. */
  volOf(g) { return this.vol[g] * (g === "deck" ? this.vol[deckLayer(this.sit.deck)] : 1); }
  deckPart(b) { return this.sit.deck ? deckNotes(this.sit.deck, b, (this.mem = this.mem || {}), this.R).map((n) => ((n[6] = PERC.includes(n[4]) ? "deckn" : "deck"), n)) : []; }
  /* notices a new phase, battle or round */
  watch() {
    if (this.sit.deck !== this.dk && this.bus) this.redeck();
    if (this.now5() !== this.sig) this.shift();
    const e = this.epic(), was = this.was || 0; this.was = e;
    if (e && !was) this.hit(1); else if (e > was) this.hit(0.7); else if (!e && was && this.stage === "game") this.hit(1, true);
  }
  async step() {
    if (this.busy) return; this.busy = true;
    const run = this.run;
    try {
      this.watch();
      while (this.on && run === this.run && this.at < this.c.currentTime + this.look) {
        if (this.at < this.c.currentTime + 0.05) this.at = this.c.currentTime + 0.12;
        if (this.due()) { this.open(this.want(), this.at); this.last = null; }
        let r = this.gen.next();
        if (r.done) { this.stage = "menu"; this.open("menu", this.at); r = this.gen.next(); }
        if (this.hop && !["win", "lose"].includes(this.mood)) { const no = r.value.no, end = this.hop === "end"; while (r.value.role !== "outro" && (end || r.value.no === no)) r = this.gen.next(); if (!end && r.value.role !== "outro") while (r.value.role !== "tune") r = this.gen.next(); }
        this.hop = false;
        const b = r.value, game = this.stage === "game"; let N = b.N.map((n) => (n[5] && game ? [n[0], n[1], n[2], n[3] * this.sit.tune, n[4], 1, n[6]] : n)).filter((n) => n[3] > 0);
        const to = this.coming();
        if (to) { const k = LOUD[to] / LOUD[this.mood]; N = N.filter((n) => !["drum", "low", "big"].includes(n[6])).concat(creepNotes(to, b, this.crept || 0).map((n) => ((n[3] *= k), n))); this.crept = (this.crept || 0) + 1; } else this.crept = 0;
        N = N.concat(this.deckPart(b));
        if (game) N = N.concat(bedUnder(b), driveNotes(b), battleNotes(b), epicNotes(b, 3));
        else if (this.mood === "menu") N = N.concat(b.role === "quiet" ? [] : bedUnder(b), driveNotes(b), lobbyNotes(b));
        even(N);
        if (this.at < this.c.currentTime + 0.02) { this.at = this.c.currentTime + 0.05; this.late = (this.late || 0) + 1; }
        const B = { t: this.at, end: this.at + b.secs, b, N, bus: this.bus, v: this.sit.deck, done: new Set() }, t = this.c.currentTime;
        this.bars = this.bars.filter((x) => x.end > t - 1).concat(B);
        await this.fill(B);
        if (!this.on || run !== this.run) break;
        if (this.c.currentTime > this.at) this.late = (this.late || 0) + 1;
        this.last = b; (this.log = this.log || []).push({ t: this.at, mood: this.mood, s: b.s, role: b.role, lead: b.lead, secs: b.secs, no: b.no, all: b.all });
        if (this.log.length > 40) this.log.shift();
        this.at += b.secs;
      }
    } finally { this.busy = false; }
  }
  start() { if (this.on) return; this.on = true; this.run = (this.run || 0) + 1; this.busy = false; this.log = []; this.seen = []; this.bars = []; this.was = 0; this.dk = this.sit.deck; this.last = null; this.at = this.c.currentTime + 0.1; this.open(this.want(), this.at); Promise.resolve().then(() => this.on && this.step()); this.timer = setInterval(() => (this.busy ? this.watch() : this.step()), 200); }
  stop() { if (!this.on) return; this.on = false; this.run++; clearInterval(this.timer); const b = this.bus, t = this.c.currentTime; b.dry.gain.setTargetAtTime(0, t, 0.15); b.wet.gain.setTargetAtTime(0, t, 0.15); setTimeout(() => { b.dry.disconnect(); b.wet.disconnect(); }, 1500); this.bus = null; }
  /* the page is hidden: fade out, but remember the song. resume() goes on with it. */
  pause() { if (!this.on) return; this.held = { gen: this.gen, mood: this.mood, last: this.last, forced: this.forced, ago: this.c.currentTime - this.since }; this.stop(); }
  resume() {
    if (this.on) return;
    const h = this.held; this.held = null; this.start(); /* start() has not asked for a bar yet: its first step waits for this one */
    if (h && h.gen && h.mood === this.mood && h.forced === this.forced) { this.gen = h.gen; this.last = h.last; this.since = this.at - h.ago; }
  }
  now() { const t = this.c.currentTime; return (this.log || []).filter((l) => l.t <= t + 0.03).pop() || null; }
}
