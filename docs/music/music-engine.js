/* Background music made in code: no sound files. A piece is written as scale steps, turned into notes,
   and rendered once into a loop that repeats without a gap. Used by the music page; not in the game yet. */
const MODES = {
  minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11],
  mixo: [0, 2, 4, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11], harmonic: [0, 2, 3, 5, 7, 8, 11], desert: [0, 1, 4, 5, 7, 8, 10],
};
/* ---------- instruments: each plays one note into `out` ---------- */
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const PAN = { lute: -0.3, harp: 0.3, box: 0.35, bell: 0.25, flute: 0.12, viol: -0.15, strings: 0, choir: 0, horn: -0.25, organ: 0.1, bass: 0, drone: 0, glass: 0.3, drum: 0, war: 0, shaker: 0.4, tamb: 0.35, anvil: -0.35, tick: 0.3, chops: 0.2 };
const WET = { lute: 0.22, harp: 0.35, box: 0.4, bell: 0.55, flute: 0.35, viol: 0.35, strings: 0.4, choir: 0.6, horn: 0.45, organ: 0.35, bass: 0.1, drone: 0.25, glass: 0.55, drum: 0.2, war: 0.35, shaker: 0.1, tamb: 0.2, anvil: 0.4, tick: 0.25, chops: 0.2 };
function env(p, t, a, hold, r, g) {
  p.setValueAtTime(0, t);
  p.linearRampToValueAtTime(g, t + a);
  p.setValueAtTime(g, t + Math.max(a, hold));
  p.linearRampToValueAtTime(0, t + Math.max(a, hold) + r);
}
/* a plucked string, worked out sample by sample (Karplus-Strong) and kept per pitch */
function pluckBuf(c, K, m, bright, secs) {
  const key = m + "|" + bright;
  if (K[key]) return K[key];
  const sr = c.sampleRate, f = hz(m), s = 0.5, P = sr / f - s, N = Math.floor(P - 0.1), d = P - N, C = (1 - d) / (1 + d);
  const n = Math.floor(sr * secs), b = c.createBuffer(1, n, sr), o = b.getChannelData(0), q = new Float32Array(N);
  let lp = 0, seed = 7 + m;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  for (let i = 0; i < N; i++) { lp += (rnd() - lp) * bright; q[i] = lp; }
  let mean = 0; for (const x of q) mean += x / N;
  for (let i = 0; i < N; i++) q[i] -= mean;
  const dec = Math.pow(0.001, 1 / (f * (secs * 1.15)));
  let px = 0, pl = 0, pa = 0, k = 0, pk = 0;
  for (let i = 0; i < n; i++) {
    const x = q[k], l = x * (1 - s) + px * s, a = C * l + pl - C * pa;
    px = x; pl = l; pa = a; q[k] = a * dec; k = (k + 1) % N;
    const e = Math.min(1, i / 40) * Math.min(1, (n - i) / (sr * 0.15));
    o[i] = x * e; pk = Math.max(pk, Math.abs(o[i]));
  }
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
const pluck = (bright, secs, gain) => (c, K, out, t, d, m, v) => {
  const s = c.createBufferSource(), g = c.createGain();
  s.buffer = pluckBuf(c, K, m, bright, secs); g.gain.value = v * gain; s.connect(g); g.connect(out); s.start(t);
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
const INST = {
  lute: pluck(0.55, 1.9, 0.5),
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
  horn(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.3, f = hz(m), lp = filt(c, "lowpass", 300, 0.8, g);
    lp.frequency.setValueAtTime(f * 1.2, t); lp.frequency.linearRampToValueAtTime(f * 4, t + 0.16); lp.frequency.linearRampToValueAtTime(f * 2.4, t + Math.max(0.3, d));
    env(g.gain, t, 0.09, d, 0.26, v * 0.17); g.connect(out);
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
  shaker(c, K, out, t, d, m, v) { hiss(c, K, out, t, 0.07, v * 0.12, "highpass", 5200, 0.7, 0.012); },
  tamb(c, K, out, t, d, m, v) { hiss(c, K, out, t, 0.16, v * 0.12, "bandpass", 7400, 2.2); },
  tick(c, K, out, t, d, m, v) { hiss(c, K, out, t, 0.03, v * 0.35, "bandpass", 2300, 7); },
  anvil: (c, K, out, t, d, m, v) => partials([[1, 1, 1], [1.51, 0.7, 0.7], [2.63, 0.5, 0.4], [4.2, 0.3, 0.2]], 0.9, 0.16, 0.002)(c, K, out, t, d, 79, v),
};
const PERC = ["drum", "war", "shaker", "tamb", "tick", "anvil"];

/* ---------- the pieces ----------
   mel: bars split by |, notes as step:beats (8 = the octave, 0 = the step below 1, r = rest). ch: one chord per bar.
   form: which part is played when. A layer plays in the listed places of the form (`on`), or everywhere. */
const REALM = {
  A: { ch: [1, 7, 6, 7, 1, 3, 4, 5], mel: "5:1.5 4:.5 3:1 1:1|2:1.5 3:.5 4:1 2:1|3:1.5 2:.5 1:1 3:1|2:3 r:1|5:1.5 4:.5 3:1 5:1|7:1.5 6:.5 5:2|6:1 5:1 4:1 6:1|5:3 r:1" },
  B: { ch: [6, 7, 1, 1, 4, 3, 4, 5], mel: "8:1.5 9:.5 10:1 8:1|9:2 7:1 9:1|8:1.5 7:.5 5:2|3:1 4:1 5:2|6:1.5 5:.5 4:1 6:1|5:1.5 4:.5 3:2|4:1 6:1 5:1 4:1|2:3 r:1" },
};
const SONGS = [
  {
    id: "hearth", style: "medieval", name: "Hearthside", feel: "A slow waltz for lute and recorder. Warm and unhurried.", bpm: 104, beats: 3, root: 62, mode: "dorian", form: "AABBA",
    sec: {
      A: { ch: [1, 1, 7, 7, 1, 4, 5, 1], mel: "1:1 3:1 5:1|5:1.5 4:.5 3:1|4:1 2:1 0:1|2:3|1:1 3:1 5:1|6:1.5 5:.5 4:1|2:1 4:.5 2:.5 0:1|1:3" },
      B: { ch: [3, 3, 7, 7, 1, 4, 5, 1], mel: "7:1.5 8:.5 7:1|5:2 3:1|4:1.5 5:.5 6:1|4:2 2:1|5:1 3:1 1:1|4:1.5 5:.5 6:1|5:1 4:1 2:1|1:3" },
    },
    parts: [
      { i: "lute", k: "arp", pat: [[0, 0], [0.5, 2], [1, 3], [1.5, 4], [2, 3], [2.5, 2]], oct: -1, v: 0.5 },
      { i: "flute", k: "mel", oct: 1, v: 0.62, on: [1, 2, 4] },
      { i: "viol", k: "mel", oct: 0, v: 0.6, on: [3] },
      { i: "harp", k: "har", oct: 0, v: 0.4, on: [2, 4] },
      { i: "strings", k: "pad", oct: -1, v: 0.5, on: [2, 3] },
      { i: "bass", k: "bass", pat: [[0, 0]], v: 0.42, on: [1, 2, 3, 4] },
      { i: "drum", k: "perc", pat: [[0, 0.4], [2, 0.2]], on: [3, 4] },
    ],
  },
  {
    id: "market", style: "medieval", name: "Market road", feel: "A light jig with a frame drum. Cheerful, for a busy table.", bpm: 150, beats: 3, root: 67, mode: "mixo", form: "AABBAAB",
    sec: {
      A: { ch: [1, 1, 7, 7, 1, 4, 5, 1], mel: "1:1 2:.5 3:1 5:.5|5:1 6:.5 5:1 3:.5|4:1 5:.5 4:1 2:.5|2:1.5 0:1.5|1:1 2:.5 3:1 5:.5|6:1 8:.5 6:1 4:.5|5:1 4:.5 2:1 0:.5|1:3" },
      B: { ch: [1, 7, 4, 1, 1, 7, 5, 1], mel: "8:1.5 8:1 5:.5|7:1 6:.5 4:1.5|6:1.5 6:1 4:.5|5:1 4:.5 3:1.5|8:1 9:.5 8:1 5:.5|7:1 8:.5 7:1 4:.5|5:1 4:.5 2:1 4:.5|3:1.5 1:1.5" },
    },
    parts: [
      { i: "lute", k: "arp", pat: [[0, 0], [1, 2], [1.5, 3], [2.5, 2]], oct: -1, v: 0.5 },
      { i: "flute", k: "mel", oct: 0, v: 0.6, on: [1, 2, 5, 6] },
      { i: "viol", k: "mel", oct: 0, v: 0.5, on: [3, 4] },
      { i: "lute", k: "har", oct: 0, v: 0.35, on: [3, 5] },
      { i: "bass", k: "bass", pat: [[0, 0], [1.5, 1]], v: 0.4, on: [1, 2, 3, 5, 6] },
      { i: "drum", k: "perc", pat: [[0, 0.45], [1, 0.16], [1.5, 0.28], [2.5, 0.16]], on: [1, 2, 3, 5, 6] },
      { i: "tamb", k: "perc", pat: [[1.5, 0.3]], on: [2, 3, 6] },
    ],
  },
  {
    id: "keep", style: "dark", name: "The cold keep", feel: "A drone, low voices and one lonely cello. Very slow, with a lot of space.", bpm: 58, beats: 4, root: 60, mode: "minor", form: "AB",
    sec: {
      A: { ch: [1, 1, 6, 6, 4, 4, 5, 5], mel: "1:4|3:2 2:2|1:3 0:1|-1:4|4:3 3:1|1:4|2:2 3:1 2:1|0:4" },
      B: { ch: [1, 3, 6, 7, 4, 1, 5, 1], mel: "5:3 4:1|3:4|6:2 5:2|4:2 2:2|3:1 4:1 6:2|5:4|4:1 3:1 2:2|1:4" },
    },
    parts: [
      { i: "drone", k: "drone", oct: -2, v: 0.85 },
      { i: "choir", k: "pad", oct: -1, v: 0.42 },
      { i: "viol", k: "mel", oct: -1, v: 0.75 },
      { i: "harp", k: "arp", pat: [[1, 3], [2.5, 5]], oct: 0, v: 0.26 },
      { i: "bell", k: "bell", every: 4, oct: 0, v: 0.32 },
      { i: "war", k: "perc", pat: [[0, 0.32]], every: 2 },
    ],
  },
  {
    id: "watch", style: "dark", name: "The long watch", feel: "A quiet pulse under distant horns. Tense, as if something is coming.", bpm: 88, beats: 4, root: 62, mode: "phrygian", form: "ABC",
    sec: {
      A: { ch: [1, 1, 2, 2, 1, 1, 7, 7], mel: "r:4|5:3 6:1|6:2 4:2|4:4|r:4|5:2 3:2|2:2 4:2|0:4" },
      B: { ch: [4, 4, 1, 1, 2, 2, 1, 1], mel: "6:3 5:1|4:4|5:2 3:2|1:4|2:2 4:2|6:4|5:3 4:1|3:4" },
      C: { ch: [6, 6, 7, 7, 2, 2, 1, 1], mel: "8:3 7:1|6:4|7:2 9:2|7:4|6:2 4:2|2:4|1:4|r:4" },
    },
    parts: [
      { i: "bass", k: "arp", pat: [[0, 0], [0.75, 0], [1.5, 2], [2, 0], [2.75, 0], [3.5, 1]], oct: -1, v: 0.5 },
      { i: "horn", k: "mel", oct: -1, v: 0.55 },
      { i: "strings", k: "pad", oct: -1, v: 0.6 },
      { i: "choir", k: "pad", oct: 0, v: 0.22, on: [2] },
      { i: "tick", k: "perc", pat: [[0, 0.3], [1, 0.14], [2, 0.22], [3, 0.14]] },
      { i: "war", k: "perc", pat: [[0, 0.4], [2.75, 0.24]], every: 2 },
      { i: "glass", k: "arp", pat: [[2, 5]], oct: 0, v: 0.3, on: [1, 2] },
    ],
  },
  {
    id: "sails", style: "bold", name: "Open sails", feel: "Harp waves, strings and a hopeful horn tune. The start of a campaign.", bpm: 92, beats: 4, root: 60, mode: "lydian", form: "AABA",
    sec: {
      A: { ch: [1, 1, 2, 2, 6, 5, 1, 5], mel: "1:1.5 3:.5 5:2|7:1.5 6:.5 5:2|6:1.5 5:.5 4:1 6:1|9:3 r:1|8:1.5 7:.5 6:1 3:1|5:2 2:2|3:1.5 4:.5 5:1 3:1|2:3 r:1" },
      B: { ch: [6, 3, 4, 1, 6, 2, 5, 5], mel: "10:2 8:1 6:1|7:3 5:1|8:1.5 6:.5 4:2|5:3 3:1|6:1 8:1 10:2|9:1.5 8:.5 6:2|5:1.5 6:.5 7:1 9:1|7:3 r:1" },
    },
    parts: [
      { i: "harp", k: "arp", pat: [[0, 0], [0.5, 2], [1, 3], [1.5, 4], [2, 5], [2.5, 4], [3, 3], [3.5, 2]], oct: -1, v: 0.42 },
      { i: "horn", k: "mel", oct: -1, v: 0.62, on: [1, 3] },
      { i: "viol", k: "mel", oct: 0, v: 0.6, on: [2] },
      { i: "flute", k: "mel", oct: 0, v: 0.42, on: [3] },
      { i: "strings", k: "pad", oct: -1, v: 0.6 },
      { i: "bass", k: "bass", pat: [[0, 0], [2, 1]], v: 0.42 },
      { i: "drum", k: "perc", pat: [[0, 0.4], [1.5, 0.18], [2, 0.3], [3.5, 0.18]], on: [1, 2, 3] },
    ],
  },
];
/* the realm theme in each deck's own colours: [key, scale, speed, tune, accompaniment, background, extra, what it sounds like] */
const EIGHT = [[0, 0], [0.5, 1], [1, 2], [1.5, 3], [2, 4], [2.5, 3], [3, 2], [3.5, 1]], ROLL = [[0, 0], [1, 2], [1.5, 3], [2.5, 4], [3, 3]], THIN = [[0.5, 3], [2, 4], [3, 5]], OFF = [[0, 0], [0.75, 2], [1.5, 3], [2, 0], [2.75, 2], [3.5, 4]];
const DECKSOUND = {
  blood: [57, "harmonic", 72, "viol", "harp", "choir", "heart", "Cello and voices over a heartbeat", ROLL],
  greed: [64, "desert", 100, "lute", "box", "strings", "coin", "Quick strings and coin-bright bells", OFF],
  stone: [60, "dorian", 76, "horn", "bass", "strings", "stone", "Low horns and heavy drums", ROLL],
  sleet: [58, "phrygian", 60, "glass", "harp", "choir", "deep", "Glassy notes far under water", THIN],
  smoke: [62, "minor", 70, "flute", "harp", "strings", "tick", "A breathy flute that comes and goes", THIN],
  spark: [64, "phrygian", 116, "viol", "lute", "strings", "fire", "Fast strings with crackling percussion", EIGHT],
  nature: [62, "major", 88, "flute", "harp", "strings", "wood", "Flute and harp in a sunny wood", ROLL],
  beast: [59, "dorian", 96, "flute", "bass", "drone", "tribe", "A wooden flute over tribal drums", OFF],
  chord: [67, "mixo", 112, "lute", "lute", "strings", "jig", "A tavern lute with clapping hands", EIGHT],
  eclipse: [61, "harmonic", 68, "organ", "harp", "choir", "toll", "Organ, voices and a slow bell", THIN],
  arcana: [66, "lydian", 84, "glass", "box", "strings", "tick", "Music box and glass, a little strange", EIGHT],
  oath: [60, "major", 76, "horn", "harp", "choir", "toll", "Bright horns, choir and chapel bells", ROLL],
  pact: [63, "harmonic", 92, "box", "harp", "choir", "tick", "A sweet music box with something wrong in it", OFF],
  momentum: [62, "dorian", 124, "horn", "lute", "strings", "gallop", "A gallop with horns", EIGHT],
  fate: [65, "phrygian", 80, "bell", "glass", "strings", "clock", "Bells over a ticking clock", OFF],
  undead: [56, "phrygian", 58, "organ", "bass", "choir", "toll", "A sick organ and a funeral bell", THIN],
  stars: [66, "lydian", 70, "glass", "harp", "strings", "deep", "Slow shimmer, very wide", EIGHT],
  forge: [57, "minor", 92, "horn", "bass", "strings", "anvil", "Horns and hammer blows in time", OFF],
  illusion: [61, "harmonic", 104, "box", "lute", "strings", "jig", "A crooked carnival music box", OFF],
};
const EXTRA = {
  heart: [["war", [[0, 0.5], [0.5, 0.32]]]], coin: [["tamb", [[1, 0.35], [3, 0.35]]], ["drum", [[0, 0.35], [1.75, 0.2], [2.5, 0.25]]]], stone: [["war", [[0, 0.5], [2, 0.3]]]],
  deep: [["war", [[0, 0.25]], 2]], tick: [["tick", [[0, 0.24], [1.5, 0.14], [3, 0.18]]]], fire: [["tick", [[0, 0.3], [0.5, 0.18], [1, 0.26], [1.5, 0.18], [1.75, 0.2], [2, 0.3], [3, 0.26], [3.5, 0.2]]], ["drum", [[0, 0.4], [2.5, 0.28]]]],
  wood: [["shaker", [[1, 0.35], [2, 0.2], [3, 0.35]]]], tribe: [["drum", [[0, 0.55], [0.75, 0.25], [1.5, 0.42], [2, 0.5], [3, 0.3], [3.5, 0.36]]], ["shaker", [[0.5, 0.3], [1.5, 0.3], [2.5, 0.3], [3.5, 0.3]]]],
  jig: [["tamb", [[1, 0.4], [3, 0.4]]], ["drum", [[0, 0.4], [2, 0.3], [2.5, 0.2]]]], toll: [["bell", null]], gallop: [["drum", [[0, 0.45], [0.5, 0.2], [0.75, 0.26], [1, 0.36], [1.5, 0.2], [1.75, 0.26], [2, 0.42], [2.5, 0.2], [2.75, 0.26], [3, 0.36], [3.5, 0.2], [3.75, 0.26]]]],
  clock: [["tick", [[0, 0.4], [1, 0.22], [2, 0.4], [3, 0.22]]]], anvil: [["anvil", [[1, 0.42], [3, 0.42]]], ["war", [[0, 0.42], [2, 0.3]]]],
};
function deckSong(id) {
  const [root, mode, bpm, lead, arp, pad, ex, feel, pat] = DECKSOUND[id];
  const low = root > 63 ? root - 12 : root, loud = { box: 0.75, glass: 0.8, bell: 0.55, organ: 0.8, flute: 0.6, lute: 0.75, horn: 0.6, viol: 0.7 }[lead];
  const parts = [
    { i: arp, k: "arp", pat, oct: arp === "box" || arp === "glass" ? 0 : -1, v: arp === "bass" ? 0.5 : 0.4 },
    { i: lead, k: "mel", oct: lead === "horn" || lead === "viol" || lead === "organ" ? 0 : 1, v: loud, on: [1, 2, 3] },
    { i: pad, k: pad === "drone" ? "drone" : "pad", oct: pad === "drone" ? -2 : -1, v: 0.5 },
    { i: "bass", k: "bass", pat: [[0, 0]], v: 0.4, on: [1, 2, 3] },
  ];
  EXTRA[ex].forEach(([i, p, every]) => parts.push(p ? { i, k: "perc", pat: p, every: every || 1, on: [1, 2, 3] } : { i, k: "bell", every: 2, oct: 0, v: 0.34 }));
  return { id: "deck-" + id, style: "deck", deck: id, name: "The realm theme", feel, bpm, beats: 4, root: low, mode, form: bpm < 74 ? "AB" : "AABA", sec: REALM, parts: bpm < 74 ? parts.map((p) => ({ ...p, on: null })) : parts };
}
/* what a battle adds on top of the same notes: drums, driving low strings and a horn on the tune */
function battleParts(s) {
  const b = s.beats, drums = b === 3 ? [[0, 0.75], [1, 0.3], [1.5, 0.5], [2, 0.3], [2.5, 0.4]] : [[0, 0.8], [0.75, 0.35], [1.5, 0.5], [2, 0.65], [2.75, 0.35], [3, 0.4], [3.5, 0.5]];
  const chop = [];
  for (let i = 0; i < b * 2; i++) chop.push([i / 2, i % 4 === 3 ? 1 : 0]);
  return [
    { i: "war", k: "perc", pat: drums },
    { i: "tick", k: "perc", pat: chop.map((x) => [x[0], x[0] % 1 ? 0.16 : 0.3]) },
    { i: "chops", k: "bass", pat: chop, v: 0.55, short: 0.3, oct: 0 },
    { i: "horn", k: "mel", oct: -1, v: 0.55 },
    { i: "horn", k: "bass", pat: [[0, 0]], v: 0.4, oct: 1, hold: 1 },
  ];
}
function songBars(s) {
  const out = [];
  [...s.form].forEach((f, fi) => { const S = s.sec[f], m = S.mel.split("|"); S.ch.forEach((c, i) => out.push({ c, mel: m[i].trim().split(/\s+/).map((x) => x.split(":")), f: fi })); });
  return out;
}
/* every note of a piece: [beat, length in beats, pitch, loudness, instrument, is it the tune] */
function songNotes(s, o) {
  const sc = MODES[s.mode], P = (d, oct) => s.root + 12 * (oct || 0) + sc[(((d - 1) % 7) + 7) % 7] + 12 * Math.floor((d - 1) / 7);
  const bars = songBars(s), N = [], parts = s.parts.concat(o && o.battle ? battleParts(s) : []);
  for (const p of parts) {
    if (p.k === "mel" && o && o.tune === "none") continue;
    bars.forEach((B, bi) => {
      if (p.on && !p.on.includes(B.f)) return;
      const t = bi * s.beats, r = B.c > 4 ? B.c - 7 : B.c, tri = [r, r + 2, r + 4], cn = (i) => tri[i % 3] + 7 * Math.floor(i / 3), soft = p.k === "mel" && o && o.tune === "soft" ? 0.5 : 1;
      if (p.every && bi % p.every) return;
      if (p.k === "mel" || p.k === "har") {
        let x = t;
        for (const [d, l] of B.mel) {
          const L = +l;
          if (d !== "r" && (p.k === "mel" || (x - t) % 1 === 0)) N.push([x, L * 0.96, P(+d - (p.k === "har" ? 2 : 0), p.oct), p.v * soft * ((x - t) % s.beats ? 0.88 : 1), p.i, p.k === "mel" ? 1 : 0]);
          x += L;
        }
      } else if (p.k === "arp") p.pat.forEach(([b, i], j) => N.push([t + b, 1, P(cn(i), p.oct), p.v * (j ? 0.8 : 1), p.i, 0]));
      else if (p.k === "pad") tri.forEach((d) => N.push([t, s.beats, P(d, p.oct), p.v, p.i, 0]));
      else if (p.k === "bass") p.pat.forEach(([b, i]) => N.push([t + b, p.short || (p.hold ? s.beats * 0.95 : 1), P(tri[i ? 2 : 0], -2 + (p.oct || 0)), p.v, p.i, 0]));
      else if (p.k === "drone") bi % 4 || N.push([t, s.beats * 4, P(1, p.oct), p.v, p.i, 0]);
      else if (p.k === "bell") N.push([t, s.beats, P(r + 7, p.oct), p.v, p.i, 0]);
      else p.pat.forEach(([b, v]) => N.push([t + b, 0.2, 36, v, p.i, 0]));
    });
  }
  return N.sort((a, b) => a[0] - b[0]);
}
const songSecs = (s, o) => (songBars(s).length * s.beats * 60) / (s.bpm * ((o && o.speed) || 1));
/* every different note is made once and kept, then the piece is laid out from those: far quicker than playing them all */
const NOTES = new Map();
async function makeNotes(list, sr) {
  const need = list.filter((k) => !NOTES.has(sr + k.key)), jobs = [];
  for (let i = 0; i < need.length; i += 8) jobs.push(need.slice(i, i + 8));
  const K = (makeNotes.K = makeNotes.K || {}), one = async () => {
    for (let J; (J = jobs.shift()); ) {
      const long = Math.max(...J.map((k) => k.d)) + 4.7, c = new OfflineAudioContext(J.length, Math.ceil(long * sr), sr), mg = c.createChannelMerger(J.length);
      mg.connect(c.destination);
      J.forEach((k, n) => { const g = c.createGain(); g.channelCount = 1; g.channelCountMode = "explicit"; g.connect(mg, 0, n); INST[k.i](c, K, g, 0, k.d, k.m, 1); });
      const b = await c.startRendering();
      J.forEach((k, n) => { const a = b.getChannelData(n); let e = a.length; while (e > 1 && Math.abs(a[e - 1]) < 2e-5) e--; NOTES.set(sr + k.key, a.slice(0, e)); });
    }
  };
  await Promise.all([one(), one()]);
}
/* renders one loop: the last echoes are folded back onto the start, so it repeats without a gap */
async function renderSong(s, o) {
  o = o || {};
  const sr = o.rate || 32000, spb = 60 / (s.bpm * (o.speed || 1)), len = Math.round(songSecs(s, o) * sr), U = new Map();
  const N = songNotes(s, o).map(([b, l, m, v, i]) => { const d = PERC.includes(i) || ["lute", "harp", "bass", "box", "bell", "glass"].includes(i) ? 0.2 : Math.round(l * spb * 50) / 50, key = i + "|" + m + "|" + d; U.set(key, { key, i, m, d }); return [b * spb, key, v, i]; });
  await makeNotes([...U.values()], sr);
  const L = new Float32Array(len), R = new Float32Array(len), W = new Float32Array(len);
  let sd = 5, n = 0;
  const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647) - 0.5;
  for (const [t, key, v0, i] of N) {
    const a = NOTES.get(sr + key), v = v0 * (1 + r() * 0.16), an = ((PAN[i] + 1) * Math.PI) / 4, gl = v * Math.cos(an) * 1.2, gr = v * Math.sin(an) * 1.2, gw = v * WET[i];
    let j = Math.max(0, Math.floor((t + 0.012 + r() * 0.014) * sr));
    for (let k = 0; k < a.length; k++, j++) { if (j >= len) j -= len; const x = a[k]; L[j] += x * gl; R[j] += x * gr; W[j] += x * gw; }
    if (++n % 250 === 0) await new Promise((q) => setTimeout(q, 0));
  }
  const T = Math.round(2.6 * sr), c = new OfflineAudioContext(2, len + T, sr), cv = c.createConvolver(), ir = c.createBuffer(2, T, sr), src = c.createBufferSource(), wb = c.createBuffer(1, len, sr);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let q = 11 + ch * 31, lp = 0; for (let i = 0; i < T; i++) { const x = ((q = (q * 16807) % 2147483647) / 2147483647) * 2 - 1; lp += (x - lp) * (0.55 - (0.4 * i) / T); d[i] = lp * Math.pow(1 - i / T, 2.8); } }
  wb.getChannelData(0).set(W); src.buffer = wb; cv.buffer = ir; src.connect(cv); cv.connect(c.destination); src.start();
  const wet = await c.startRendering(), out = new AudioBuffer({ numberOfChannels: 2, length: len, sampleRate: sr });
  let sum = 0, pk = 0;
  for (let ch = 0; ch < 2; ch++) {
    const w = wet.getChannelData(ch), dry = ch ? R : L, d = out.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = dry[i] + w[i] + (i < T ? w[len + i] : 0);
    for (let i = 0; i < len; i++) { sum += d[i] * d[i]; const x = Math.abs(d[i]); if (x > pk) pk = x; }
  }
  const g = Math.min((o.battle ? 0.115 : 0.085) / Math.sqrt(sum / (2 * len)), 2.2 / pk);
  for (let ch = 0; ch < 2; ch++) { const d = out.getChannelData(ch); for (let i = 0; i < len; i++) { const x = d[i] * g, y = Math.abs(x); d[i] = y > 0.6 ? Math.sign(x) * (0.6 + 0.35 * Math.tanh((y - 0.6) / 0.35)) : x; } }
  return out;
}
