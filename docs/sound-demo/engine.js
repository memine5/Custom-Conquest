/* The sound demo: Fireball in four versions. Every version is mixed once into plain sound buffers, one per part
   (rise, fall, hit, rubble, fire), so playing a card costs almost nothing. Times are the scene's own seconds: hit at 0.96. */
var SD = { HIT: 0.96, LEN: 4.2, SR: 44100, clips: {}, parts: ["rise", "fall", "hit", "rubble", "fire"] };
/* the same "chance" every time, so that a version always sounds the same */
function sdRand(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
function sdNoise(c, secs, seed, brown) {
  var b = c.createBuffer(2, Math.ceil(secs * c.sampleRate), c.sampleRate), r = sdRand(seed);
  for (var k = 0; k < 2; k++) { var d = b.getChannelData(k), l = 0; for (var i = 0; i < d.length; i++) { var w = r() * 2 - 1; if (brown) { l = (l + 0.03 * w) / 1.03; d[i] = l * 9; } else d[i] = w; } }
  return b;
}
/* a line of [time, value] points for any dial */
function sdLine(p, pts, exp) { pts.forEach(function (q, i) { if (!i) { p.setValueAtTime(q[1], 0); p.setValueAtTime(q[1], q[0]); } else if (exp) p.exponentialRampToValueAtTime(Math.max(1e-4, q[1]), q[0]); else p.linearRampToValueAtTime(q[1], q[0]); }); }
function sdCurve(a) { var k = new Float32Array(1025); for (var i = 0; i < 1025; i++) k[i] = Math.tanh((i / 512 - 1) * a) / Math.tanh(a); return k; }
/* the desk of one part: dry sound plus a room around it */
function sdDesk(c, wet) {
  var m = c.createGain(), cv = c.createConvolver(), w = c.createGain(), n = Math.ceil(c.sampleRate * 1.7), b = c.createBuffer(2, n, c.sampleRate), r = sdRand(77);
  for (var k = 0; k < 2; k++) { var d = b.getChannelData(k), l = 0; for (var i = 0; i < n; i++) { var u = i / n, a = 0.5 * (1 - u) + 0.04; l += a * (r() * 2 - 1 - l); d[i] = i < 500 ? 0 : l * Math.pow(1 - u, 3.2); } }
  cv.buffer = b; w.gain.value = wet; m.connect(c.destination); m.connect(cv); cv.connect(w); w.connect(c.destination); return m;
}
function sdPan(c, x, to) { var p = c.createStereoPanner(); if (Array.isArray(x)) sdLine(p.pan, x); else p.pan.value = x; p.connect(to); return p; }
/* o = {at, end, f: filter type, hz: points, q, g: points, pan, rate, off, hard} */
function sdPlay(c, out, buf, o) {
  var s = c.createBufferSource(), g = c.createGain(), x = s; s.buffer = buf; s.loop = !!o.loop;
  if (Array.isArray(o.rate)) sdLine(s.playbackRate, o.rate); else s.playbackRate.value = o.rate || 1;
  (o.f || []).forEach(function (q) { var f = c.createBiquadFilter(); f.type = q[0]; f.Q.value = q[2] || 0.7; if (Array.isArray(q[1])) sdLine(f.frequency, q[1], 1); else f.frequency.value = q[1]; if (q[3]) f.gain.value = q[3]; x.connect(f); x = f; });
  if (o.hard) { var h = c.createWaveShaper(); h.curve = sdCurve(o.hard); h.oversample = "4x"; x.connect(h); x = h; }
  if (Array.isArray(o.g)) sdLine(g.gain, o.g); else g.gain.value = o.g; x.connect(g); g.connect(sdPan(c, o.pan || 0, out));
  s.start(o.at, o.off || 0); if (o.end) s.stop(o.end);
}
function sdTone(c, out, o) {
  var s = c.createOscillator(), g = c.createGain(), x = s; s.type = o.type || "sine"; sdLine(s.frequency, o.hz, 1);
  if (o.vib) { var v = c.createOscillator(), a = c.createGain(); v.frequency.value = o.vib[0]; a.gain.value = o.vib[1]; v.connect(a); a.connect(s.frequency); v.start(o.at); v.stop(o.end); }
  if (o.hard) { var h = c.createWaveShaper(); h.curve = sdCurve(o.hard); h.oversample = "4x"; x.connect(h); x = h; }
  sdLine(g.gain, o.g); x.connect(g); g.connect(sdPan(c, o.pan || 0, out)); s.start(o.at); s.stop(o.end);
}
/* fire: a deep roar whose strength flickers, plus sparks that snap */
function sdFlicker(pts, seed, step) { var r = sdRand(seed), a = [], i, t, e = pts[pts.length - 1][0]; for (t = pts[0][0]; t < e; t += step * (0.5 + r())) { for (i = 1; i < pts.length - 1 && pts[i][0] < t; i++); var p = pts[i - 1], q = pts[i], u = Math.min(1, Math.max(0, (t - p[0]) / (q[0] - p[0]))); a.push([t, (p[1] + (q[1] - p[1]) * u) * (0.45 + 0.75 * r())]); } a.push([e, 0]); a[0][1] = 0; return a; }
function sdSparks(c, out, from, to, n, g, seed) {
  var r = sdRand(seed), b = sdNoise(c, 0.3, seed + 1);
  for (var i = 0; i < n; i++) { var u = Math.pow(r(), 1.5), t = from + (to - from) * u, big = r() > 0.82, v = g * (big ? 1.5 : 0.3 + 0.6 * r()) * (1 - 0.7 * u), d = big ? 0.045 : 0.012 + 0.02 * r();
    sdPlay(c, out, b, { at: t, end: t + d + 0.02, off: r() * 0.2, f: [["bandpass", big ? 900 + 900 * r() : 2200 + 4200 * r(), big ? 1.5 : 3.5]], g: [[t, 0], [t + 0.001, v * 4], [t + d, 0]], pan: r() * 1.5 - 0.75 }); }
}
/* stones: three short ringing tones each, they bounce once or twice */
function sdStones(c, out, n, g, seed) {
  var r = sdRand(seed);
  for (var i = 0; i < n; i++) { var t = SD.HIT + 0.2 + 1.15 * Math.pow(r(), 0.8), f = 260 + 900 * r() * r(), p = r() * 1.6 - 0.8, v = g * (0.4 + 0.6 * r());
    for (var b = 0; b < 3; b++) { [1, 1.62, 2.71].forEach(function (m, j) { sdTone(c, out, { at: t, end: t + 0.07, hz: [[t, f * m * 1.1], [t + 0.05, f * m]], g: [[t, 0], [t + 0.001, v / (1 + j)], [t + 0.05 - j * 0.012, 0]], pan: p }); }); t += 0.13 * Math.pow(0.6, b) + 0.02; v *= 0.45; } }
}
var H = SD.HIT;
/* made by the game: no files, every sound is worked out */
var SDMADE = {
  rise: function (c, o) {
    sdPlay(c, o, sdNoise(c, 1.2, 11, 1), { at: 0.02, end: 1, f: [["highpass", 90], ["lowpass", [[0.02, 250], [0.9, 1500]]]], g: sdFlicker([[0.02, 0], [0.45, 0.42], [0.86, 0.55], [0.94, 0]], 5, 0.045) });
    [0, 4, 7, 11, 14].forEach(function (n, i) { var t = 0.04 + i * 0.065, f = 440 * Math.pow(2, n / 12); [1, 2.76].forEach(function (m, j) { sdTone(c, o, { at: t, end: t + 0.6, hz: [[t, f * m], [t + 0.6, f * m]], g: [[t, 0], [t + 0.012, 0.055 / (1 + 2 * j)], [t + 0.55 - 0.3 * j, 0]], pan: i * 0.3 - 0.6 }); }); });
  },
  fall: function (c, o) {
    sdTone(c, o, { at: 0.3, end: 0.95, type: "triangle", vib: [13, 26], hz: [[0.3, 1750], [0.93, 520]], g: [[0.3, 0], [0.45, 0.16], [0.84, 0.36], [0.925, 0]] });
    sdTone(c, o, { at: 0.3, end: 0.95, vib: [13, 50], hz: [[0.3, 3500], [0.93, 1040]], g: [[0.3, 0], [0.5, 0.05], [0.84, 0.1], [0.925, 0]] });
    sdPlay(c, o, sdNoise(c, 1, 21), { at: 0.35, end: 0.95, f: [["bandpass", [[0.35, 2400], [0.93, 420]], 1.1]], g: [[0.35, 0], [0.7, 0.4], [0.88, 1.7], [0.935, 0]] });
    sdTone(c, o, { at: 0.5, end: 0.95, type: "sawtooth", hard: 3, vib: [31, 22], hz: [[0.5, 150], [0.93, 82]], g: [[0.5, 0], [0.87, 0.26], [0.935, 0]] });
  },
  hit: function (c, o) {
    var w = sdNoise(c, 2, 31);
    sdPlay(c, o, w, { at: H, end: H + 0.05, f: [["highpass", 1800]], g: [[H, 0.9], [H + 0.03, 0]] });
    sdPlay(c, o, w, { at: H, end: H + 1.7, off: 0.1, hard: 3, f: [["lowpass", [[H, 9000], [H + 0.15, 3200], [H + 0.6, 650], [H + 1.6, 110]], 0.9]], g: [[H, 0], [H + 0.004, 1.1], [H + 0.12, 0.8], [H + 0.5, 0.3], [H + 1.6, 0]] });
    sdTone(c, o, { at: H, end: H + 1.3, hard: 2.2, hz: [[H, 190], [H + 0.07, 82], [H + 0.5, 42], [H + 1.3, 30]], g: [[H, 0], [H + 0.004, 1], [H + 0.16, 0.7], [H + 0.9, 0.12], [H + 1.25, 0]] });
    sdTone(c, o, { at: H, end: H + 0.3, type: "triangle", hz: [[H, 430], [H + 0.09, 105], [H + 0.28, 70]], g: [[H, 0], [H + 0.003, 0.6], [H + 0.26, 0]] });
    /* the three smaller bursts in the spaces around it */
    [[0.14, -0.7, 150], [0.2, 0.65, 130], [0.26, 0.1, 170]].forEach(function (q, i) { var t = H + q[0]; sdPlay(c, o, w, { at: t, end: t + 0.5, off: 0.3 * i, f: [["lowpass", [[t, 3600], [t + 0.4, 220]]]], g: [[t, 0], [t + 0.004, 0.3], [t + 0.42, 0]], pan: q[1] }); sdTone(c, o, { at: t, end: t + 0.3, hz: [[t, q[2]], [t + 0.25, 50]], g: [[t, 0], [t + 0.004, 0.34], [t + 0.28, 0]], pan: q[1] * 0.5 }); });
  },
  rubble: function (c, o) { sdStones(c, o, 15, 0.42, 41); sdPlay(c, o, sdNoise(c, 1.5, 43), { at: H + 0.15, end: H + 1.5, f: [["bandpass", [[H + 0.15, 2600], [H + 1.4, 700]], 0.6]], g: sdFlicker([[H + 0.15, 0], [H + 0.3, 0.3], [H + 1.4, 0]], 9, 0.03) }); },
  fire: function (c, o) { sdPlay(c, o, sdNoise(c, 3.2, 51, 1), { at: H + 0.05, end: 4, f: [["highpass", 110], ["lowpass", [[H, 2400], [3.9, 600]]]], g: sdFlicker([[H + 0.05, 0], [H + 0.3, 0.6], [2.3, 0.34], [3.9, 0]], 15, 0.05) }); sdSparks(c, o, H + 0.3, 3.9, 64, 0.1, 53); }
};
/* real recordings only, cut, slowed down and layered */
var SDREAL = {
  rise: function (c, o) { var K = SD.clips; sdPlay(c, o, K.flame, { at: 0.02, end: 0.96, rate: [[0.02, 0.6], [0.9, 1.25]], f: [["lowpass", [[0.02, 300], [0.9, 3500]]]], g: [[0.02, 0], [0.5, 0.32], [0.86, 0.6], [0.94, 0]] }); sdPlay(c, o, K.catch, { at: 0.03, rate: 1.1, g: 0.35, pan: -0.15 }); },
  fall: function (c, o) { var K = SD.clips; sdPlay(c, o, K.rocket, { at: 0.34, end: 0.96, off: 0.3, rate: [[0.34, 1.9], [0.94, 1.1]], f: [["highpass", 90], ["peaking", 900, 0.8, 9]], g: [[0.34, 0], [0.7, 0.9], [0.88, 1.9], [0.94, 0]] }); sdPlay(c, o, K.roar, { at: 0.42, end: 0.96, rate: [[0.42, 1.75], [0.94, 1.25]], f: [["peaking", 700, 0.8, 8]], g: [[0.42, 0], [0.6, 0.5], [0.85, 0.6], [0.94, 0]] }); },
  hit: function (c, o) {
    var K = SD.clips, lag = 0.105; /* the recording needs a moment before its bang */
    sdPlay(c, o, K.boom, { at: H - 0.004, off: lag, rate: 0.92, g: 1, hard: 1.8 });
    sdPlay(c, o, K.boom, { at: H - 0.004, off: lag, rate: 0.5, f: [["lowshelf", 160, 0, 9]], g: 1, hard: 1.5 });
    sdPlay(c, o, K.boom, { at: H + 0.01, off: lag, rate: 0.28, f: [["lowpass", 260]], g: 1.3, hard: 1.3 });
    sdPlay(c, o, K.catch, { at: H, rate: 0.6, g: [[H, 1], [H + 0.8, 0]], f: [["peaking", 1800, 0.7, 6]] });
    [[0.14, -0.7, 1.25], [0.2, 0.65, 1.1], [0.26, 0.1, 1.4]].forEach(function (q) { sdPlay(c, o, K.boom, { at: H + q[0], off: lag, rate: q[2], g: 0.35, pan: q[1] }); });
  },
  rubble: function (c, o) { var K = SD.clips; [["rock1", 0.1, 0.8, 0.5, -0.5], ["rock2", 0.22, 0.85, 0.6, 0.5], ["metal", 0.3, 0.9, 0.2, 0.35], ["rock3", 0.42, 0.8, 0.5, -0.3], ["wood", 0.2, 0.75, 0.4, -0.6], ["rock2", 0.75, 1.1, 0.3, -0.2], ["rock3", 0.95, 1.2, 0.2, 0.6]].forEach(function (q) { sdPlay(c, o, K[q[0]], { at: H + q[1], rate: q[2], g: q[3], pan: q[4], f: [["lowpass", 6500]] }); }); },
  fire: function (c, o) { var K = SD.clips; sdPlay(c, o, K.flame, { at: H + 0.05, end: 4, rate: [[H, 1.15], [3.9, 0.8]], g: [[H + 0.05, 0], [H + 0.25, 0.5], [2.3, 0.24], [3.9, 0]] }); sdPlay(c, o, K.torch, { at: H + 0.2, end: 4, off: 0.1, f: [["highpass", 500]], g: [[H + 0.2, 0], [H + 0.5, 3.6], [3.1, 2.4], [3.95, 0]], pan: -0.25 }); sdPlay(c, o, K.torch, { at: H + 0.3, end: 3.9, off: 1.6, rate: 0.85, f: [["highpass", 400]], g: [[H + 0.3, 0], [H + 0.6, 2.6], [2.9, 0]], pan: 0.35 }); }
};
/* both: the recordings give the life, the made sounds the deep thump, the falling whistle and the magic */
var SDBOTH = {
  rise: function (c, o) { SDREAL.rise(c, o); var g = c.createGain(); g.gain.value = 0.75; g.connect(o); SDMADE.rise(c, g); },
  fall: function (c, o) { SDREAL.fall(c, o); var g = c.createGain(); g.gain.value = 0.7; g.connect(o); SDMADE.fall(c, g); },
  hit: function (c, o) { SDREAL.hit(c, o); var g = c.createGain(); g.gain.value = 0.75; g.connect(o); SDMADE.hit(c, g); },
  rubble: SDREAL.rubble,
  fire: function (c, o) { SDREAL.fire(c, o); var g = c.createGain(); g.gain.value = 0.5; g.connect(o); SDMADE.fire(c, g); }
};
var SDWET = { rise: 0.25, fall: 0.22, hit: 0.4, rubble: 0.3, fire: 0.12 };
function sdOff() { return new OfflineAudioContext(2, Math.ceil(SD.LEN * SD.SR), SD.SR); }
/* today's sound: the game's own code, played into a buffer */
function sdToday() {
  var c = sdOff(), m = c.createGain(), k = c.createDynamicsCompressor(); k.threshold.value = -18; k.knee.value = 12; k.ratio.value = 6; k.attack.value = 0.004; k.release.value = 0.25;
  m.connect(k); k.connect(c.destination); Object.assign(SNDST, { ctx: c, master: m, on: true, buses: {}, voice: {}, send: null, buf: null }); SNDCUE["spark-fireball|2"] = [[1100, H * 1000]];
  sndCardPlay("spark-fireball", 2, {}); SNDST.on = false; return c.startRendering().then(function (b) { return { all: b }; });
}
function sdVersion(T) { return Promise.all(SD.parts.map(function (p) { var c = sdOff(); T[p](c, sdDesk(c, SDWET[p])); return c.startRendering(); })).then(function (B) { var o = {}; B.forEach(function (b, i) { o[SD.parts[i]] = b; }); return o; }); }
/* how loud the strongest 0.4 s are, so that all four versions are set equally loud and the comparison is fair */
function sdLoud(P) {
  var k = Object.keys(P), n = P[k[0]].length, w = Math.round(SD.SR * 0.4), e = new Float64Array(Math.ceil(n / 441) + 1), pk = 0;
  for (var h = 0; h < 2; h++) { var A = k.map(function (q) { return P[q].getChannelData(h); }); for (var i = 0, l = 0, v; i < n; i++) { v = 0; for (var j = 0; j < A.length; j++) v += A[j][i]; pk = Math.max(pk, Math.abs(v)); l += 0.012 * (v - l); v -= 0.8 * l; e[(i / 441) | 0] += v * v; } }
  for (var b = 0, s = 0, a = 0, q = w / 441; a < e.length; a++) { s += e[a] - (a >= q ? e[a - q] : 0); b = Math.max(b, s); } return { rms: Math.sqrt(b / w / 2), pk: pk };
}
function sdClips(D) { var c = sdOff(); return Promise.all(Object.keys(D).map(function (k) { var s = atob(D[k]), a = new Uint8Array(s.length); for (var i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); return c.decodeAudioData(a.buffer).then(function (b) { SD.clips[k] = b; }); })); }
function sdMake(id) { return (id === "today" ? sdToday() : sdVersion({ made: SDMADE, real: SDREAL, both: SDBOTH }[id])).then(function (P) { var L = sdLoud(P); return { P: P, g: 0.2 / L.rms, L: L }; }); }
