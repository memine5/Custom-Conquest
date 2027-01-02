/* ===== The sounds of the cards: recordings (clips/, all CC0) and sounds made by the game, mixed together =====
   A deck file fills SDECK[deck] = { wet, cards: { id: entry }, draw, disc, pick }. One entry:
     { T: length of the scene, h: when the strongest hit is, in / act / hit / end: lists of events, v1 to v3: other versions }
   One event = [time, what, loudness, options]; lists may sit inside lists. "what" is
     a name of SB (a sound made by the game), "name" of a clip (its bang falls exactly on the time), or "~name" = the clip as a bed
     that fades in and out over o.l seconds. Options: r = speed (number or [from, to]), p = left / right (number or [from, to]),
     lp / hp / pk = filters (pk = [hz, dB]), l = length, hard = rougher, rv = backwards (it stops on the time, l long),
     ch = a bed that is chopped, so many times a second.
   The four parts (start, action, hit, end) are mixed apart: the page can switch them off, in the game cards of others play only their hit.
   cut: [from, to] = nothing is heard outside these times.
   soft: hz = dull and without a sharp start (sdSoft).
   gap: 1 = start and action fall almost silent just before the hit and stay low under it (the blows of the bosses).
   Every mix uses SD.v: another number = other pitches, sparks and stones. */
var SD = { HIT: 0.96, LEN: 4.2, SR: 44100, clips: {}, on: {}, v: 0, parts: ["in", "act", "hit", "end"] }, SDECK = {};
/* the same "chance" every time, so that a version always sounds the same */
function sdRand(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
function sdNoise(c, secs, seed, brown) {
  var K = sdNoise.k || (sdNoise.k = {}), id = [Math.ceil(secs * 4) / 4, seed % 7, brown || 0].join(); if (K[id]) return K[id]; secs = Math.ceil(secs * 4) / 4;
  var b = K[id] = c.createBuffer(2, Math.ceil(secs * c.sampleRate), c.sampleRate), r = sdRand(seed);
  for (var k = 0; k < 2; k++) { var d = b.getChannelData(k), l = 0; for (var i = 0; i < d.length; i++) { var w = r() * 2 - 1; if (brown) { l = (l + 0.03 * w) / 1.03; d[i] = l * 9; } else d[i] = w; } }
  return b;
}
/* a line of [time, value] points for any dial */
function sdLine(p, pts, exp) { pts.forEach(function (q, i) { if (!i) { p.setValueAtTime(q[1], 0); p.setValueAtTime(q[1], Math.max(0, q[0])); } else if (exp) p.exponentialRampToValueAtTime(Math.max(1e-4, q[1]), Math.max(0, q[0])); else p.linearRampToValueAtTime(q[1], Math.max(0, q[0])); }); }
function sdCurve(a) { var k = new Float32Array(1025); for (var i = 0; i < 1025; i++) k[i] = Math.tanh((i / 512 - 1) * a) / Math.tanh(a); return k; }
/* the balance of everything (Mitch: less harsh): a little less boom, clearly less of the sharp range round 3200 hz, and a soft top.
   SDBAL[card] = [more of the sharp range and the top taken away, more of the boom], both in dB, for cards that still stick out (measured); a third number = the whole card that much louder or quieter after sdLoud (sdTrim) */
var SDEQ = [["lowshelf", 120, 0.7, -2], ["peaking", 3200, 0.7, -4], ["highshelf", 5500, 0.7, -5]], SDBAL = {"spark/spark-volcanic-fumes1": [6, 0], "stone/stone-trench-line": [3, 0], "stone/stone-reinforced-walls": [3, 0], "stone/stone-dig-in": [6, 0], "stone/stone-boiling-oil": [3, 0], "forge/disc": [2, 0], "forge/forge-corrode": [1, 0], "smoke/smoke-assassinate": [1, 0], "nature/disc": [3, 0], "nature/nature-brambles": [1, 0], "beast/pick": [0, 3], "beast/beast-tribal-drums": [0, 2], "beast/beast-command": [0, 2], "beast/beast-command2": [0, 2], "beast/beast-command3": [0, 1], "beast/beast-command4": [0, 1], "beast/beast-beastbreaker": [0, 3], "beast/beast-monster-hunter-s-creed": [0, 5], "beast/beast-trophy-pelts": [0, 0, -1], "greed/pick": [0, 0, -1], "momentum/momentum-taxes": [0, 0, -1.8], "pact/pact-fairy-toll": [0, 0, -1.2], "smoke/smoke-thieves-cut": [0, 0, -1.8], "blood/pick": [0, 1], "chord/chord-war-drums": [0, 1], "oath/draw": [1, 0], "illusion/illusion-parlour-game1": [2, 0], "illusion/illusion-masquerade": [1, 0], "illusion/illusion-pick-a-card1": [2, 0], "stars/stars-nb-black-hole": [0, 2], "undead/undead-decay": [0, 3]};
/* the desk of one part: dry sound plus a room around it (to = where it goes, the speaker when left out) */
function sdDesk(c, wet, bal, to) {
  var m = c.createGain(), cv = c.createConvolver(), w = c.createGain(), n = Math.ceil(c.sampleRate * 1.7), b = sdDesk.b || (sdDesk.b = c.createBuffer(2, n, c.sampleRate)), r = sdRand(77);
  if (!sdDesk.d) for (var k = 0; k < 2; k++) { var d = b.getChannelData(k), l = 0; for (var i = 0; i < n; i++) { var u = i / n, a = 0.5 * (1 - u) + 0.04; l += a * (r() * 2 - 1 - l); d[i] = i < 500 ? 0 : l * Math.pow(1 - u, 3.2); } }
  sdDesk.d = 1; cv.buffer = b; w.gain.value = wet; m.connect(cv); cv.connect(w); bal = bal || [0, 0];
  var x = SDEQ.map(function (q, i) { var f = c.createBiquadFilter(); f.type = q[0]; f.frequency.value = q[1]; f.Q.value = q[2]; f.gain.value = q[3] - (i ? bal[0] : bal[1]); return f; }); m.connect(x[0]); w.connect(x[0]); x[0].connect(x[1]); x[1].connect(x[2]); x[2].connect(to || c.destination); return m;
}
/* soft: hz = a dull, round sound: no sharp start (it swells for two hundredths of a second) and nothing above about hz (buttons of the menus) */
function sdSoft(c, E, to) { var g = c.createGain(), h = E.h || 0.02, x = g; sdLine(g.gain, [[Math.max(0, h - 0.008), 0], [h + 0.014, 1]]); [0.6, 0.6].forEach(function (q) { var f = c.createBiquadFilter(); f.type = "lowpass"; f.Q.value = q; f.frequency.value = E.soft; x.connect(f); x = f; }); x.connect(to || c.destination); return g; }
var SDTOP = 4;
/* the breath before a great blow: a dial that closes just before h, stays shut for the blow and opens again after it */
function sdGap(c, E, p, to) { if (E.soft) to = sdSoft(c, E, to); if (!E.gap || p === "end") return to;
  /* the blow itself: its tallest peaks are rounded, so that it can be loud */
  if (p === "hit") { var a = c.createGain(), w = c.createWaveShaper(), z = c.createGain(); a.gain.value = 1 / SDTOP; w.curve = sdCurve(1.4); w.oversample = "2x"; z.gain.value = SDTOP * 0.7; a.connect(w); w.connect(z); z.connect(to || c.destination); return a; }
  var g = c.createGain(), h = E.h; sdLine(g.gain, [[Math.max(0, h - 0.1), 1], [Math.max(0.01, h - 0.055), 0.08], [h + 0.06, 0.08], [h + 0.4, 1]]); g.connect(to || c.destination); return g; }
function sdPan(c, x, to) { var p = c.createStereoPanner(); if (Array.isArray(x)) sdLine(p.pan, x); else p.pan.value = x; p.connect(to); return p; }
/* o = {at, end, f: filter type, hz: points, q, g: points, pan, rate, off, hard} */
function sdPlay(c, out, buf, o) {
  var s = c.createBufferSource(), g = c.createGain(), x = s; s.buffer = buf; s.loop = !!o.loop;
  if (Array.isArray(o.rate)) sdLine(s.playbackRate, o.rate); else s.playbackRate.value = o.rate || 1;
  (o.f || []).forEach(function (q) { var f = c.createBiquadFilter(); f.type = q[0]; f.Q.value = q[2] || 0.7; if (Array.isArray(q[1])) sdLine(f.frequency, q[1], 1); else f.frequency.value = q[1]; if (q[3]) f.gain.value = q[3]; x.connect(f); x = f; });
  if (o.hard) { var h = c.createWaveShaper(); h.curve = sdCurve(o.hard); h.oversample = "4x"; x.connect(h); x = h; }
  if (Array.isArray(o.g)) sdLine(g.gain, o.g); else g.gain.value = o.g; x.connect(g); g.connect(sdPan(c, o.pan || 0, out));
  s.start(Math.max(0, o.at), o.off || 0); if (o.end) s.stop(o.end);
}
function sdTone(c, out, o) {
  var s = c.createOscillator(), g = c.createGain(), x = s; s.type = o.type || "sine"; sdLine(s.frequency, o.hz, 1);
  if (o.vib) { var v = c.createOscillator(), a = c.createGain(); v.frequency.value = o.vib[0]; a.gain.value = o.vib[1]; v.connect(a); a.connect(s.frequency); v.start(o.at); v.stop(o.end); }
  if (o.hard) { var h = c.createWaveShaper(); h.curve = sdCurve(o.hard); h.oversample = "4x"; x.connect(h); x = h; }
  sdLine(g.gain, o.g); x.connect(g); g.connect(sdPan(c, o.pan || 0, out)); s.start(Math.max(0, o.at)); s.stop(o.end);
}
/* fire: a deep roar whose strength flickers, plus sparks that snap */
function sdFlicker(pts, seed, step) { var r = sdRand(seed), a = [], i, t, e = pts[pts.length - 1][0]; for (t = pts[0][0]; t < e; t += step * (0.5 + r())) { for (i = 1; i < pts.length - 1 && pts[i][0] < t; i++); var p = pts[i - 1], q = pts[i], u = Math.min(1, Math.max(0, (t - p[0]) / (q[0] - p[0]))); a.push([t, (p[1] + (q[1] - p[1]) * u) * (0.45 + 0.75 * r())]); } a.push([e, 0]); a[0][1] = 0; return a; }
function sdSparks(c, out, from, to, n, g, seed) {
  var r = sdRand(seed), b = sdNoise(c, 0.3, seed + 1);
  for (var i = 0; i < n; i++) { var u = Math.pow(r(), 1.5), t = from + (to - from) * u, big = r() > 0.82, v = g * (big ? 1.5 : 0.3 + 0.6 * r()) * (1 - 0.7 * u), d = big ? 0.045 : 0.012 + 0.02 * r();
    sdPlay(c, out, b, { at: t, end: t + d + 0.02, off: r() * 0.2, f: [["bandpass", big ? 900 + 900 * r() : 2200 + 4200 * r(), big ? 1.5 : 3.5]], g: [[t, 0], [t + 0.001, v * 4], [t + d, 0]], pan: r() * 1.5 - 0.75 }); }
}
/* stones: three short ringing tones each, they bounce once or twice */
function sdStones(c, out, n, g, seed, at, l) {
  var r = sdRand(seed);
  for (var i = 0; i < n; i++) { var t = (at || SD.HIT + 0.2) + (l || 1.15) * Math.pow(r(), 0.8), f = 260 + 900 * r() * r(), p = r() * 1.6 - 0.8, v = g * (0.4 + 0.6 * r());
    for (var b = 0; b < 3; b++) { [1, 1.62, 2.71].forEach(function (m, j) { sdTone(c, out, { at: t, end: t + 0.07, hz: [[t, f * m * 1.1], [t + 0.05, f * m]], g: [[t, 0], [t + 0.001, v / (1 + j)], [t + 0.05 - j * 0.012, 0]], pan: p }); }); t += 0.13 * Math.pow(0.6, b) + 0.02; v *= 0.45; } }
}
/* a number that is a little different in every mix */
function sdVar(seed) { return sdRand(((seed * 7919 + SD.v * 104729) % 2147483646) + 1); }
/* a plucked string: a burst of noise that runs round and loses its brightness; kept per tone */
function sdString(c, f) {
  var K = sdString.k || (sdString.k = {}), id = Math.round(f); if (K[id]) return K[id]; var sr = c.sampleRate, n = Math.ceil(sr * 1.5), N = Math.max(2, Math.round(sr / f - 0.5)), b = (K[id] = c.createBuffer(1, n, sr)), d = b.getChannelData(0), r = sdRand(id + 11), i, l = 0, m = 0, k = Math.pow(0.001, 1 / (f * (1.1 + 180 / f)));
  for (i = 0; i < N; i++) { l += 0.55 * (r() * 2 - 1 - l); d[i] = l; } for (i = N; i < n; i++) d[i] = k * 0.5 * (d[i - N] + d[i > N ? i - N - 1 : 0]);
  for (i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); for (i = 0; i < n; i++) d[i] *= 0.9 / m; return b;
}
/* whooshes and wind stay in the background (Mitch): this much of their old loudness, and no hiss */
var SDAIR = 0.5, SDAIRS = { swish: 4200, "~swish": 4200, "~wind": 3000, wind: 3000 };
/* coins (Mitch, worked out on Trophy Pelts): a coin that rings, a quiet chime and a faint jingle of a chain; never a rolling end, a rattle, a grind or a knock.
   SDCHIME = the notes of the chimes, low to high, per deck, so that they fit its other bells (a faster = higher coin takes a higher one) */
var SDCHIME = { all: [1175, 1319, 1760, 2349], greed: [1319, 1661, 1976, 2637], beast: [988, 1319, 1661, 1976], pact: [932, 1245, 1568, 1865] };
function sdCoinP(q, u) { return Array.isArray(q.p) ? q.p[0] + ((q.p[1] || 0) - q.p[0]) * u : q.p || 0; }
function sdJingle(c, o, t, g, p) { sdClip(c, o, [t, "chain2", g, { r: 1.35, l: 0.22, p: p, still: 1 }], 0.5); }
function sdCoinR(q) { return Math.max(0.72, Math.min(1.12, 0.86 * (Array.isArray(q.r) ? q.r[0] : q.r || 1))); }
/* ---------- sounds made by the game ---------- o.at = when, o.g = how loud, o.l = how long, o.seed */
var SB = {
  coin: function (c, o, q) { var g = q.g * 0.7, p = sdCoinP(q, 0), r = sdCoinR(q), N = SDCHIME[SD.deck] || SDCHIME.all; SB.gold(c, o, { at: q.at, g: g, r: r, l: 0.32, p: p }); sdJingle(c, o, q.at + 0.01, g * 0.7, p); if (q.g >= 0.2) SB.bell(c, o, { at: q.at, g: g * 0.17, n: [N[Math.max(0, Math.min(3, Math.round((r / 0.86 - 0.95) * 11)))]], l: 0.5, p: p }); },
  /* several coins that land: three clean clinks and two quiet chimes */
  coins: function (c, o, q) { var v = sdVar(q.seed), r = sdCoinR(q), g = q.g * 0.7, N = SDCHIME[SD.deck] || SDCHIME.all; [[0, 1, 0.95], [0.075, 0.8, 1.06], [0.155, 0.65, 1.16]].forEach(function (e, i) { var t = q.at + e[0] * (0.92 + 0.16 * v()), p = Math.max(-1, Math.min(1, sdCoinP(q, i / 2) + (i - 1) * 0.2)); SB.gold(c, o, { at: t, g: g * e[1], r: Math.min(1.12, r * e[2]), l: 0.32, p: p }); sdJingle(c, o, t + 0.01, g * 0.7 * e[1], p); }); SB.bell(c, o, { at: q.at + 0.01, g: g * 0.14, n: [N[1], N[2]], sp: 0.05, l: 0.7, p: sdCoinP(q, 0.5) }); },
  /* a stream of coins over o.l seconds */
  "~coins": function (c, o, q) { var l = q.l || 0.8, k = q.k || 0.25, v = sdVar(q.seed), t = 0, i = 0, r = sdCoinR(q); while (t < l - 0.1) { var u = t / l, g = q.g * 0.6 * Math.max(0.15, Math.min(1, u / k, (1 - u) / (1 - Math.max(k + 0.05, q.x || 0.7)))), p = sdCoinP(q, u); SB.gold(c, o, { at: q.at + t, g: g, r: Math.min(1.12, r * (0.94 + 0.2 * v())), l: 0.25, p: p }); if (i++ % 2 === 0) sdJingle(c, o, q.at + t, g * 0.7, p); t += 0.09 + 0.05 * v(); } },
  /* a gold coin that really rings: the strike of a recording, and its own three tones (1 : 1.65 : 2.3, as in a real coin) ringing on for o.l seconds */
  gold: function (c, o, q) { var t = q.at, r = q.r || 0.86, l = q.l || 0.45, p = q.p || 0; sdClip(c, o, [t, "clink", q.g, { r: r, p: p, hp: 1500, still: 1 }], 0.5); [[3309, 0.2, 1], [3316, 0.1, 0.8], [5462, 0.09, 0.6], [7624, 0.03, 0.35]].forEach(function (m) { var e = l * m[2], f = m[0] * r; sdTone(c, o, { at: t, end: t + e, hz: [[t, f], [t + e, f]], g: [[t, 0], [t + 0.003, q.g * m[1]], [t + e * 0.3, q.g * m[1] * 0.42], [t + e * 0.6, q.g * m[1] * 0.14], [t + e, 0]], pan: p }); }); },
  /* a coin that chimes: a small bell on the tone n with the strike of a gold coin under it */
  chime: function (c, o, q) { var n = q.n || 1319, l = q.l || 0.9, p = q.p || 0; SB.bell(c, o, { at: q.at, g: q.g * 0.25, n: [n], l: l, p: p }); SB.bell(c, o, { at: q.at + 0.012, g: q.g * 0.09, n: [n * 2], l: l * 0.7, p: p }); SB.gold(c, o, { at: q.at, g: q.g * 0.4, r: 0.86, l: 0.25, p: p }); },
  /* a deep thump: a = first tone, b = last tone */
  sub: function (c, o, q) { var t = q.at, l = q.l || 0.6, a = q.a || 130, b = q.b || 38; sdTone(c, o, { at: t, end: t + l, hard: 1.8, hz: [[t, a * 1.5], [t + 0.05, a * 0.7], [t + l * 0.5, b * 1.1], [t + l, b]], g: [[t, 0], [t + 0.004, q.g], [t + l * 0.3, q.g * 0.55], [t + l - 0.01, 0]], pan: 0 }); },
  /* air that rushes by: a to b = its tone, k = where it is strongest (0 to 1), q = how narrow */
  woosh: function (c, o, q) { q = Object.assign({}, q, { g: q.g * SDAIR }); var t = q.at, l = q.l || 0.4, k = q.k === undefined ? 0.6 : q.k, p = q.p || 0; sdPlay(c, o, sdNoise(c, Math.max(1, l + 0.1), q.seed), { at: t, end: t + l, f: [["bandpass", [[t, q.a || 500], [t + l * k, q.m || (q.a || 500) * 0.5 + (q.b || 1600) * 0.5], [t + l, q.b || 1600]], q.q || 1], ["lowpass", 3400]], g: [[t, 0], [t + l * k, q.g * 2], [t + l, 0]], pan: Array.isArray(p) ? [[t, p[0]], [t + l, p[1]]] : p }); },
  /* the ground rumbles */
  roll: function (c, o, q) { var t = q.at, l = q.l || 1, k = q.k || 0.5; sdPlay(c, o, sdNoise(c, Math.max(1, l + 0.1), q.seed, 1), { at: t, end: t + l, hard: 1.5, f: [["highpass", 38], ["lowpass", q.lp || 210]], g: sdFlicker([[t, 0], [t + l * k, q.g * 0.62], [t + l, 0]], q.seed, 0.045) }); },
  /* small glass bells: n = tones in hz, sp = time between them, l = how long each rings */
  bell: function (c, o, q) { var l = q.l || 0.7, sp = q.sp === undefined ? 0.07 : q.sp, n = q.n || [880, 1109, 1319, 1760]; n.forEach(function (f, i) { var t = q.at + i * sp; [[1, 1], [2.76, 0.35], [5.4, 0.1]].forEach(function (m, j) { sdTone(c, o, { at: t, end: t + l, hz: [[t, f * m[0]], [t + l, f * m[0]]], g: [[t, 0], [t + (q.s || 0.006), q.g * m[1]], [t + l * (1 - 0.22 * j), 0]], pan: (q.p || 0) + (n.length > 1 ? (i / (n.length - 1) - 0.5) * 0.9 : 0) }); }); }); },
  /* steam, gas, hissing heat */
  steam: function (c, o, q) { var t = q.at, l = q.l || 0.7, k = q.k || 0.08; sdPlay(c, o, sdNoise(c, Math.max(1, l + 0.1), q.seed), { at: t, end: t + l, f: [["highpass", q.hp || 2200], ["lowpass", [[t, 9500], [t + l, q.lp || 4200]]]], g: [[t, 0], [t + l * k, q.g], [t + l * 0.45, q.g * 0.5], [t + l, 0]], pan: q.p || 0 }); },
  /* a horn: a soft brassy tone with its overtones opening */
  horn: function (c, o, q) { var t = q.at, l = q.l || 0.7, f = q.n || 196; [1, 1.006, 0.5].forEach(function (m, i) { sdPlayTone(c, o, { at: t, end: t + l, type: "sawtooth", hz: [[t, f * m * 0.94], [t + 0.07, f * m], [t + l, f * m * 0.985]], lp: [[t, 320], [t + 0.12, 1500], [t + l, 420]], g: [[t, 0], [t + 0.06, q.g * (i === 2 ? 0.5 : 0.6)], [t + l * 0.7, q.g * 0.45], [t + l, 0]], pan: q.p || 0 }); }); },
  /* the Faceless One: two tones that rub against each other, heard through water */
  eye: function (c, o, q) { var t = q.at, l = q.l || 1, f = q.n || 110; [[1, 1], [1.059, 0.7], [2.02, 0.3], [0.5, 0.8]].forEach(function (m, i) { sdPlayTone(c, o, { at: t, end: t + l, type: i === 2 ? "triangle" : "sawtooth", vib: [4.2 + i, f * 0.02], hz: [[t, f * m[0] * (q.up ? 0.7 : 1.05)], [t + l * 0.5, f * m[0]], [t + l, f * m[0] * (q.dn ? 0.6 : 0.97)]], lp: [[t, 200], [t + l * 0.45, q.lp || 620], [t + l, 180]], g: [[t, 0], [t + l * 0.4, q.g * m[1] * 0.5], [t + l, 0]], pan: (i % 2 ? 0.35 : -0.35) }); }); },
  /* voices without words: a tone through the shape of an open mouth */
  choir: function (c, o, q) { var t = q.at, l = q.l || 1; (q.n ? [].concat(q.n) : [220, 262, 330]).forEach(function (f, i) { [-0.007, 0.006].forEach(function (d, j) { sdPlayTone(c, o, { at: t, end: t + l, type: "sawtooth", vib: [5.1 + i * 0.4 + j * 0.3, f * 0.008], hz: [[t, f * (1 + d)], [t + l, f * (1 + d)]], fm: q.oo ? [[380, 9], [820, 7]] : [[720, 7], [1150, 8], [2600, 9]], g: [[t, 0], [t + l * 0.35, q.g], [t + l * 0.7, q.g * 0.8], [t + l, 0]], pan: (j ? 0.5 : -0.5) * (1 - i * 0.2) }); }); }); },
  /* burning: a flickering roar; n = snapping sparks */
  fire: function (c, o, q) { var t = q.at, l = q.l || 1.4; sdPlay(c, o, sdNoise(c, Math.max(1, l + 0.1), q.seed, 1), { at: t, end: t + l, f: [["highpass", 110], ["lowpass", [[t, 2400], [t + l, 600]]]], g: sdFlicker([[t, 0], [t + Math.min(0.2, l * 0.3), q.g], [t + l * 0.55, q.g * 0.6], [t + l, 0]], q.seed, 0.05) }); if (q.n !== 0) sdSparks(c, o, t + 0.1, t + l, q.n || Math.round(l * 16), q.g * 0.17, q.seed + 3); },
  spk: function (c, o, q) { var l = q.l || 0.6; sdSparks(c, o, q.at, q.at + l, q.n || Math.round(l * 22), q.g, q.seed); },
  stones: function (c, o, q) { sdStones(c, o, q.n || 7, q.g, q.seed, q.at, q.l || 0.6); },
  /* a tone that slides: whistles of things that fall or rise */
  slide: function (c, o, q) { var t = q.at, l = q.l || 0.4, a = q.a || 1500, b = q.b || 500; [[1, 1], [2, 0.25]].forEach(function (m) { sdTone(c, o, { at: t, end: t + l, type: q.w || "triangle", vib: [q.v || 12, a * 0.014 * m[0]], hz: [[t, a * m[0]], [t + l, b * m[0]]], g: [[t, 0], [t + l * 0.3, q.g * 0.5 * m[1]], [t + l * 0.85, q.g * m[1]], [t + l, 0]], pan: q.p || 0 }); }); },
  /* light: a clean beam of fifths that swells */
  beam: function (c, o, q) { var t = q.at, l = q.l || 0.8, f = q.n || 330; [1, 1.5, 2, 3.01].forEach(function (m, i) { sdTone(c, o, { at: t, end: t + l, type: i ? "sine" : "triangle", vib: [6 + i, f * 0.005], hz: [[t, f * m * (q.up ? 0.75 : 1)], [t + l * 0.4, f * m], [t + l, f * m]], g: [[t, 0], [t + l * (q.k || 0.35), (q.g * 0.6) / (1 + i * 0.7)], [t + l, 0]], pan: (i % 2 ? 0.4 : -0.4) }); }); },
  /* bubbles: short tones that jump up */
  gulp: function (c, o, q) { var r = sdVar(q.seed), n = q.n || 8, l = q.l || 0.8; for (var i = 0; i < n; i++) { var t = q.at + l * r(), f = (q.a || 260) * (0.7 + 1.5 * r() * r()), d = 0.05 + 0.06 * r(); sdTone(c, o, { at: t, end: t + d, hz: [[t, f], [t + d, f * 1.9]], g: [[t, 0], [t + 0.008, q.g * (0.4 + 0.6 * r())], [t + d, 0]], pan: r() * 1.2 - 0.6 }); } },
  /* a war drum: a skin that gives, and a big hollow body; n = its tone */
  drum: function (c, o, q) { var t = q.at, f = q.n || 62, l = q.l || 0.7, p = q.p || 0; [[1, 1, l], [1.59, 0.45, l * 0.5], [2.3, 0.2, l * 0.3]].forEach(function (m) { sdTone(c, o, { at: t, end: t + m[2], hard: m[0] === 1 ? 1.6 : 0, hz: [[t, f * m[0] * 1.9], [t + 0.035, f * m[0] * 1.12], [t + m[2], f * m[0]]], g: [[t, 0], [t + 0.004, q.g * m[1]], [t + m[2] * 0.3, q.g * m[1] * 0.4], [t + m[2], 0]], pan: p }); }); sdPlay(c, o, sdNoise(c, 1, q.seed), { at: t, end: t + 0.12, f: [["bandpass", 420, 0.8]], g: [[t, 0], [t + 0.003, q.g * 1.3], [t + 0.11, 0]], pan: p }); },
  /* one beat of a heart: lub, dub */
  heart: function (c, o, q) { [[0, 1], [0.15, 0.7]].forEach(function (m) { var t = q.at + m[0] * (q.r || 1); sdTone(c, o, { at: t, end: t + 0.22, hard: 1.5, hz: [[t, 125], [t + 0.05, 62], [t + 0.2, 44]], g: [[t, 0], [t + 0.018, q.g * m[1] * 0.55], [t + 0.09, q.g * m[1] * 0.28], [t + 0.2, 0]], pan: 0 }); }); },
  /* a cloud of insects: many small wings, each a little off the others */
  buzz: function (c, o, q) { var t = q.at, l = q.l || 1, r = sdVar(q.seed), p = Array.isArray(q.p) ? q.p : [q.p || 0, q.p || 0]; for (var i = 0; i < 7; i++) { var f = (q.n || 190) * (0.8 + 0.5 * r()), d = (r() - 0.5) * 0.7; sdPlayTone(c, o, { at: t, end: t + l, type: "sawtooth", vib: [7 + 9 * r(), f * 0.05], hz: [[t, f * 0.9], [t + l * (0.3 + 0.4 * r()), f * 1.12], [t + l, f * 0.85]], lp: [[t, 700], [t + l * 0.5, q.lp || 3200], [t + l, 600]], g: sdFlicker([[t, 0], [t + l * (q.k || 0.45), q.g * 0.34], [t + l, 0]], q.seed + i, 0.04), pan: [[t, Math.max(-1, Math.min(1, p[0] + d))], [t + l, Math.max(-1, Math.min(1, p[1] + d))]] }); } },
  /* a wolf howls: the voice climbs, holds and falls; n = its tone */
  howl: function (c, o, q) { var t = q.at, l = q.l || 1.1, f = q.n || 392, p = q.p || 0; [[1, 1], [2, 0.4], [3, 0.16]].forEach(function (m) { sdPlayTone(c, o, { at: t, end: t + l, type: "triangle", vib: [5.5, f * 0.012 * m[0]], hz: [[t, f * 0.55 * m[0]], [t + l * 0.24, f * m[0]], [t + l * 0.62, f * 0.97 * m[0]], [t + l, f * 0.6 * m[0]]], lp: [[t, 500], [t + l * 0.3, 2400], [t + l, 500]], g: [[t, 0], [t + l * 0.2, q.g * m[1]], [t + l * 0.6, q.g * m[1] * 0.85], [t + l, 0]], pan: p }); }); },
  /* a soft cloud puffs out, never a bang; z = size */
  puff: function (c, o, q) { var t = q.at, z = q.z || 0.5, l = 0.35 + 0.55 * z; sdPlay(c, o, sdNoise(c, 1.25, q.seed), { at: t, end: t + l, f: [["highpass", 90], ["lowpass", [[t, 1500 - 500 * z], [t + 0.07, 2300 - 900 * z], [t + l, 190]], 0.8]], g: [[t, 0], [t + 0.035, q.g * 1.5], [t + l * 0.4, q.g * 0.6], [t + l, 0]], pan: q.p || 0 }); sdTone(c, o, { at: t, end: t + l * 0.7, hz: [[t, 120], [t + l * 0.6, 48]], g: [[t, 0], [t + 0.03, q.g * (0.25 + 0.5 * z)], [t + l * 0.65, 0]], pan: q.p || 0 }); },
  /* a plucked string of a lute: n = tone or tones (a strum, sp = time between the strings), l = how long it rings */
  lute: function (c, o, q) { var l = q.l || 1.1, L = [].concat(q.n || 294), sp = q.sp === undefined ? 0.022 : q.sp; L.forEach(function (f, i) { var t = q.at + i * sp; sdPlay(c, o, sdString(c, f), { rate: (f * (Math.max(2, Math.round(c.sampleRate / f - 0.5)) + 0.5)) / c.sampleRate, at: t, end: t + l, f: [["highpass", 120], ["peaking", 420, 0.9, 4]], g: [[t, q.g * (1 - 0.06 * i)], [t + l * 0.5, q.g * 0.8], [t + l, 0]], pan: Math.max(-1, Math.min(1, (q.p || 0) + (L.length > 1 ? (i / (L.length - 1) - 0.5) * 0.4 : 0))) }); }); },
  /* a bow on the string of a fiddle: n = tone, or [from, to]; bad = a broken one that screeches */
  fiddle: function (c, o, q) { var t = q.at, l = q.l || 0.4, n = Array.isArray(q.n) ? q.n : [q.n || 587, q.n || 587], b = q.bad, hz = b ? [] : [[t, n[0] * 0.985], [t + 0.04, n[0]], [t + l, n[1]]], i; if (b) { var r = sdVar(q.seed); for (i = 0; i <= 12; i++) hz.push([t + (l * i) / 12, (n[0] + ((n[1] - n[0]) * i) / 12) * (0.9 + 0.22 * r())]); }
    (b ? [1, 1.06, 1.49] : [1, 1.004]).forEach(function (m, j) { [[420, 3, 0.9], [1150, 2.2, 0.7], [2700, 2.5, b ? 0.9 : 0.35]].forEach(function (F) { sdPlayTone(c, o, { at: t, end: t + l, type: "sawtooth", vib: [b ? 21 : 5.8, n[0] * (b ? 0.03 : 0.007)], hz: hz.map(function (z) { return [z[0], z[1] * m]; }), fm: [[F[0], F[1]]], g: [[t, 0], [t + Math.min(0.05, l * 0.25), q.g * F[2] * 0.5], [t + l * 0.75, q.g * F[2] * 0.42], [t + l, 0]], pan: (q.p || 0) + (j ? 0.08 : -0.08) }); }); });
    sdPlay(c, o, sdNoise(c, 1, q.seed), { at: t, end: t + l, f: [["bandpass", b ? 3600 : 2900, 1.2]], g: [[t, 0], [t + 0.02, q.g * (b ? 0.5 : 0.16)], [t + l * 0.7, q.g * (b ? 0.3 : 0.05)], [t + l, 0]], pan: q.p || 0 }); },
  /* a wooden flute with its breath: n = tone, or [from, to] */
  flute: function (c, o, q) { var t = q.at, l = q.l || 0.35, n = Array.isArray(q.n) ? q.n : [q.n || 784, q.n || 784]; [[1, 1], [2, 0.22], [3, 0.07]].forEach(function (m) { sdTone(c, o, { at: t, end: t + l, vib: [5.2, n[0] * 0.008 * m[0]], hz: [[t, n[0] * m[0] * 0.97], [t + 0.05, n[0] * m[0]], [t + l, n[1] * m[0]]], g: [[t, 0], [t + Math.min(0.06, l * 0.3), q.g * m[1]], [t + l * 0.75, q.g * m[1] * 0.85], [t + l, 0]], pan: q.p || 0 }); }); sdPlay(c, o, sdNoise(c, 1, q.seed), { at: t, end: t + l, f: [["bandpass", n[0] * 2, 1.6]], g: [[t, 0], [t + 0.025, q.g * 0.35], [t + 0.1, q.g * 0.12], [t + l, 0]], pan: q.p || 0 }); },
  /* a giggle without words: n = its tone, k = how many "hee", dn = it falls, sp = time between two */
  hee: function (c, o, q) { var k = q.k || 5, sp = q.sp || 0.095, r = sdVar(q.seed); for (var i = 0; i < k; i++) { var t = q.at + i * sp, f = (q.n || 520) * Math.pow(q.dn || 0.95, i) * (1 + 0.05 * (r() - 0.5)), d = sp * 0.72, g = q.g * (1 - 0.09 * i); sdPlayTone(c, o, { at: t, end: t + d, type: "sawtooth", hz: [[t, f * 0.92], [t + d * 0.3, f * 1.12], [t + d, f * 0.86]], fm: [[q.a || 420, 5], [2350, 9], [3100, 9]], g: [[t, 0], [t + d * 0.25, g], [t + d, 0]], pan: q.p || 0 }); sdPlay(c, o, sdNoise(c, 1, q.seed + i), { at: Math.max(0, t - 0.018), end: t + d * 0.7, f: [["bandpass", 2600, 1.4]], g: [[Math.max(0, t - 0.018), 0], [t + 0.006, g * 0.5], [t + d * 0.7, 0]], pan: q.p || 0 }); } },
  /* the roll of a small drum before a trick: louder and louder until k (0 to 1), then it stops */
  trem: function (c, o, q) { var l = q.l || 1, n = Math.round(l * 24), b = sdNoise(c, 1, q.seed), k = q.k || 0.96; for (var i = 0; i < n; i++) { var u = i / n, t = q.at + u * l, g = q.g * (u < k ? 0.25 + (0.75 * u) / k : 0.7) * (i % 2 ? 0.8 : 1); sdPlay(c, o, b, { at: t, end: t + 0.06, off: (i % 9) * 0.06, f: [["bandpass", 1900, 0.5], ["highpass", 380]], g: [[t, 0], [t + 0.002, g * 1.6], [t + 0.055, 0]], pan: q.p || 0 }); sdTone(c, o, { at: t, end: t + 0.06, hz: [[t, 230], [t + 0.05, 180]], g: [[t, 0], [t + 0.002, g * 0.5], [t + 0.055, 0]], pan: q.p || 0 }); } },
  /* a small cymbal: shines and fades */
  cym: function (c, o, q) { var t = q.at, l = q.l || 1.1, b = sdNoise(c, 1.25, q.seed); [[5200, 1.2, 1], [8200, 1.5, 0.8], [3300, 3, 0.3]].forEach(function (f) { sdPlay(c, o, b, { at: t, end: t + l, loop: 1, f: [["bandpass", f[0], f[1]]], g: [[t, 0], [t + 0.003, q.g * f[2] * 1.5], [t + 0.09, q.g * f[2] * 0.7], [t + l * 0.5, q.g * f[2] * 0.2], [t + l, 0]], pan: q.p || 0 }); }); },
  /* a small songbird: n = its notes as [tone from, tone to], sp = time between them */
  chirp: function (c, o, q) { (q.n || [[2600, 3300], [3300, 2500], [2700, 3500]]).forEach(function (f, i) { var t = q.at + i * (q.sp || 0.1), d = q.l || 0.085; [[1, 1], [2, 0.12]].forEach(function (m) { sdTone(c, o, { at: t, end: t + d, vib: [34, f[0] * 0.03], hz: [[t, f[0] * m[0]], [t + d, f[1] * m[0]]], g: [[t, 0], [t + d * 0.3, q.g * m[1]], [t + d, 0]], pan: q.p || 0 }); }); }); },
  /* a quill on paper: n = strokes in a second */
  quill: function (c, o, q) { var l = q.l || 0.5, r = sdVar(q.seed), b = sdNoise(c, 1.25, q.seed), t = q.at, e = q.at + l, i = 0; while (t < e - 0.02) { var d = Math.min(e - t, (0.55 + 0.7 * r()) / (q.n || 9)), f = 2300 + 2200 * r(), u = i++ % 2; sdPlay(c, o, b, { at: t, end: t + d, off: r() * 0.2, f: [["bandpass", [[t, f * (u ? 1.25 : 0.8)], [t + d, f * (u ? 0.8 : 1.25)]], 1.6], ["highpass", 900]], g: sdFlicker([[t, 0], [t + d * 0.3, q.g * 1.5], [t + d * 0.9, 0]], q.seed + i, 0.008), pan: q.p || 0 }); t += d * (1.05 + 0.25 * r()); } },
  /* a clock: n ticks with sp between them, n2 = tone of the tick */
  tick: function (c, o, q) { var n = q.n || 1, sp = q.sp || 0.2, f = q.f || 1900, b = sdNoise(c, 0.3, q.seed), i; for (i = 0; i < n; i++) { var t = q.at + i * sp, m = i % 2 ? 0.78 : 1; sdPlay(c, o, b, { at: t, end: t + 0.03, f: [["bandpass", f * 1.6 * m, 3]], g: [[t, q.g * 2.4], [t + 0.025, 0]], pan: q.p || 0 }); sdTone(c, o, { at: t, end: t + 0.07, hz: [[t, f * m], [t + 0.06, f * 0.94 * m]], g: [[t, q.g * 0.8], [t + 0.06, 0]], pan: q.p || 0 }); sdTone(c, o, { at: t, end: t + 0.05, hz: [[t, 320 * m], [t + 0.04, 190 * m]], g: [[t, q.g * 0.7], [t + 0.045, 0]], pan: q.p || 0 }); } },
  /* broken time: short pieces of tone, noise and silence, 28 a second; n = tone */
  glit: function (c, o, q) { var l = q.l || 0.4, r = sdVar(q.seed), b = sdNoise(c, 1, q.seed), n = Math.round(l * 28), i; for (i = 0; i < n; i++) { var t = q.at + i / 28, k = r(), d = 0.0345, p = r() * 1.4 - 0.7, e = function (g) { return [[t, 0], [t + 0.002, g], [t + d - 0.003, g * 0.8], [t + d, 0]]; }; if (k < 0.34) continue; if (k < 0.66) sdPlay(c, o, b, { at: t, end: t + d, off: r() * 0.5, f: [["bandpass", 600 + 3600 * r(), 2.5]], g: e(q.g * 1.7), pan: p }); else { var f = (q.n || 220) * [1, 1, 2, 1.5, 3, 0.5][Math.floor(r() * 6)]; sdPlayTone(c, o, { at: t, end: t + d, type: "square", hz: [[t, f], [t + d, f]], lp: [[t, 2600], [t + d, 1800]], g: e(q.g * 0.5), pan: p }); } } },
  /* the made part of a blast, z = size */
  blast: function (c, o, q) {
    var t = q.at, z = q.z || 0.6, l = 0.5 + 0.9 * z, w = sdNoise(c, 2, q.seed), g = q.g;
    sdPlay(c, o, w, { at: t, end: t + 0.05, f: [["highpass", 1800]], g: [[t, 0.6 * g], [t + 0.03, 0]] });
    sdPlay(c, o, w, { at: t, end: t + l, off: 0.1, hard: 3, f: [["lowpass", [[t, 8000], [t + 0.12, 3000], [t + l * 0.4, 620], [t + l, 120]], 0.9]], g: [[t, 0], [t + 0.004, 0.9 * g], [t + 0.1, 0.6 * g], [t + l * 0.35, 0.22 * g], [t + l, 0]] });
    SB.sub(c, o, { at: t, g: 0.9 * g, a: 130 - 30 * z, b: 46 - 12 * z, l: 0.35 + 0.7 * z });
  }
};
/* a tone through a low pass (lp) or the shape of a mouth (fm = [[hz, narrowness]]) */
function sdPlayTone(c, out, o) {
  var s = c.createOscillator(), g = c.createGain(); s.type = o.type; sdLine(s.frequency, o.hz, 1);
  if (o.vib) { var v = c.createOscillator(), a = c.createGain(); v.frequency.value = o.vib[0]; a.gain.value = o.vib[1]; v.connect(a); a.connect(s.frequency); v.start(o.at); v.stop(o.end); }
  if (o.fm) o.fm.forEach(function (m, i) { var f = c.createBiquadFilter(), k = c.createGain(); f.type = "bandpass"; f.frequency.value = m[0]; f.Q.value = m[1]; k.gain.value = 2.4 / (1 + i); s.connect(f); f.connect(k); k.connect(g); });
  else { var f = c.createBiquadFilter(); f.type = "lowpass"; f.Q.value = 0.8; sdLine(f.frequency, o.lp, 1); s.connect(f); f.connect(g); }
  sdLine(g.gain, o.g); g.connect(sdPan(c, o.pan || 0, out)); s.start(Math.max(0, o.at)); s.stop(o.end);
}
/* ---------- mixing one entry ---------- */
function sdFlat(L, o) { o = o || []; (L || []).forEach(function (e) { if (typeof e[1] === "string") o.push(e); else if (Array.isArray(e)) sdFlat(e, o); }); return o; }
/* a recording played backwards, kept */
function sdRev(c, n, b) { var K = sdRev.k || (sdRev.k = {}), h, i, x, d; if (K[n]) return K[n]; var r = (K[n] = c.createBuffer(b.numberOfChannels, b.length, b.sampleRate)); for (h = 0; h < b.numberOfChannels; h++) { x = b.getChannelData(h); d = r.getChannelData(h); for (i = 0; i < d.length; i++) d[i] = x[d.length - 1 - i]; } return r; }
function sdClip(c, out, e, rnd) {
  var bed = e[1][0] === "~", n = bed ? e[1].slice(1) : e[1], b = SD.clips[n], o = e[3] || {}; if (!b) throw new Error("no clip " + n);
  var j = o.still ? 1 : 1 + 0.08 * (rnd - 0.5), r = Array.isArray(o.r) ? o.r.map(function (x) { return x * j; }) : (o.r || 1) * j, r0 = Array.isArray(r) ? r[0] : r, t = e[0], g = e[2] * (SDAIRS[e[1]] ? SDAIR : 1), f = [], off = o.off || 0, q;
  if (SDAIRS[e[1]]) f.push(["lowpass", SDAIRS[e[1]]]); if (o.hp) f.push(["highpass", o.hp]); if (o.pk) f.push(["peaking", o.pk[0], 0.8, o.pk[1]]); if (o.lo) f.push(["lowshelf", 180, 0, o.lo]);
  if (bed) {
    var l = o.l || b.duration / r0, k = o.k || 0.25; if (o.lp) f.push(["lowpass", Array.isArray(o.lp) ? [[t, o.lp[0]], [t + l, o.lp[1]]] : o.lp]);
    q = { at: t, end: t + l, off: off || (rnd * b.duration) / 4, loop: 1, rate: Array.isArray(r) ? [[t, r[0]], [t + l, r[1]]] : r, f: f, g: [[t, 0], [t + l * k, g], [t + l * Math.max(k + 0.05, o.x || 0.7), g * 0.8], [t + l, 0]], pan: Array.isArray(o.p) ? [[t, o.p[0]], [t + l, o.p[1]]] : o.p };
    /* chopped: switched on and off ch times a second */
    if (o.ch) { var G = [], z, m = Math.floor(l * o.ch); for (z = 0; z < m; z++) { var u = (z + 0.5) / m, v = g * Math.min(1, u / k, (1 - u) / (1 - Math.max(k + 0.05, o.x || 0.7))) * (z % 2 ? 0.05 : 1), a = t + z / o.ch; G.push([a, 0], [a + 0.004, v], [a + 0.9 / o.ch, v]); } G.push([t + l, 0]); q.g = G; }
  } else if (o.rv) {
    /* backwards: it swells and stops on the time, over the last o.l seconds */
    if (o.lp) f.push(["lowpass", o.lp]); var R = sdRev(c, n, b), e1 = b.duration - SD.on[n], w = Math.min(e1, (o.l || 0.6) * r0, t * r0); q = { at: t - w / r0, off: e1 - w, rate: r0, f: f, g: [[t - w / r0, 0], [t - w / r0 + Math.min(0.1, (w / r0) * 0.4), g * 0.8], [t, g], [t + 0.03, 0]], end: t + 0.04, pan: Array.isArray(o.p) ? o.p[0] : o.p };
    sdPlay(c, out, R, q); return;
  } else {
    if (o.lp) f.push(["lowpass", o.lp]); var lead = SD.on[n] - off, at = t - lead / r0; if (at < 0) { off += -at * r0; at = 0; }
    q = { at: at, off: off, rate: r0, f: f, g: o.l ? [[at, g], [Math.max(at + 0.01, t + o.l * 0.5), g], [t + o.l, 0]] : g, end: o.l ? t + o.l : 0, pan: Array.isArray(o.p) ? o.p[0] : o.p, hard: o.hard };
  }
  sdPlay(c, out, b, q);
}
function sdPart(c, out, L, seed) { var r = sdVar(seed); sdFlat(L).forEach(function (e, i) { var k = r(); if (SB[e[1]]) SB[e[1]](c, out, Object.assign({}, e[3], { at: e[0], g: e[2], seed: 1 + Math.floor(k * 9973) + i })); else sdClip(c, out, e, k); }); }
/* when the last sound of a list is over */
function sdEnd(L) { var m = 0; sdFlat(L).forEach(function (e) { var o = e[3] || {}, n = e[1].replace("~", ""), b = SD.clips[n], l = o.l || (b ? b.duration / (Array.isArray(o.r) ? o.r[0] : o.r || 1) : 1); if (e[1] === "bell") l += (o.n || [1, 1, 1, 1]).length * (o.sp === undefined ? 0.07 : o.sp); if (e[1] === "gold") l = o.l || 0.45; if (e[1] === "chime") l = o.l || 0.9; if (/coins?$/.test(e[1])) l = e[1] === "~coins" ? (o.l || 0.8) + 0.25 : e[1] === "coins" ? 0.85 : 0.5; if (e[1] === "blast") l = 0.5 + 0.9 * (o.z || 0.6); if (e[1] === "stones") l += 0.5; m = Math.max(m, e[0] + l); }); return m; }
function sdOff(l) { return new OfflineAudioContext(2, Math.ceil((l || SD.LEN) * SD.SR), SD.SR); }
var SDWET = { in: 0.25, act: 0.22, hit: 0.34, end: 0.22 };
/* the four parts of an entry as sound buffers */
function sdMix(E, deck) {
  var W = Object.assign({}, SDWET, (SDECK[deck] || {}).wet, E.wet), seed = 3; for (var i = 0, s = E.id || ""; i < s.length; i++) seed = (seed * 31 + s.charCodeAt(i)) % 99991; SD.deck = deck;
  return Promise.all(SD.parts.map(function (p, i) {
    var L = E[p]; if (!L || !L.length) return null; var fn = typeof L === "function", c = sdOff(fn ? SD.LEN : sdEnd(L) + 0.25 + 1.1 * Math.min(1, W[p] * 2)); if (fn) L(c, sdDesk(c, W[p], SDBAL[deck + "/" + E.id])); else sdPart(c, sdDesk(c, W[p], SDBAL[deck + "/" + E.id], sdGap(c, E, p)), L, seed + i * 17);
    return c.startRendering();
  })).then(function (B) { if (E.cut) B = B.map(function (b) { return b && sdCut(b, E.cut); }); var o = {}; B.forEach(function (b, i) { if (b) o[SD.parts[i]] = b; }); return o; });
}
/* only what lies between two times: a quick start, the last third of a second fades out, then silence (also the room) */
/* only the part from q[0] to q[1], then a soft echo: so many seconds more, this loud at its start (his wish) */
var SDTAIL = [0.5, 0.3];
function sdCut(b, q) {
  var r = b.sampleRate, A = Math.max(0, q[0]) * r, Z = q[1] * r, Y = Z + SDTAIL[0] * r, n = Math.max(1, Math.min(b.length, Math.ceil(Y))), o = new AudioBuffer({ length: n, numberOfChannels: b.numberOfChannels, sampleRate: r }), f = 0.34 * r, e = 0.07 * r;
  for (var h = 0; h < b.numberOfChannels; h++) { var s = b.getChannelData(h), d = o.getChannelData(h); for (var i = Math.floor(A); i < n; i++) { var u = Math.max(0, Math.min(1, (Z - i) / f)), v = (Y - i) / (Y - Z + f); d[i] = s[i] * Math.max(u * u, SDTAIL[1] * v * Math.sqrt(v)) * (A ? Math.min(1, (i - A) / e) : 1); } } return o;
}
/* the same cut as a curve for a loudness dial: 100 steps a second, n seconds long */
function sdCutCurve(q, n) { var A = Math.max(0, q[0]), Z = q[1], Y = Z + SDTAIL[0], k = Math.max(2, Math.ceil(Math.min(n, Y) * 100)), L = new Float32Array(k + 1); for (var i = 0; i <= k; i++) { var t = i / 100, u = Math.max(0, Math.min(1, (Z - t) / 0.34)), v = Math.max(0, (Y - t) / (Y - Z + 0.34)); L[i] = t < A ? 0 : Math.max(u * u, SDTAIL[1] * v * Math.sqrt(v)) * (A ? Math.min(1, (t - A) / 0.07) : 1); } L[k] = 0; return L; }
/* the recordings an entry needs; those hidden inside made sounds are found when one is missing (sdClip says which) */
function sdNeeds(E) { var o = []; SD.parts.forEach(function (p) { if (typeof E[p] !== "function") sdFlat(E[p]).forEach(function (e) { var n = e[1].replace("~", ""); if (!SB[e[1]] && o.indexOf(n) < 0) o.push(n); }); }); return o; }
/* how long it takes until everything of an entry is silent; only = one part */
/* only = one part; "pre" = everything but the hit (an attack that misses) */
function sdSkip(p, only) { return !!only && (only === "pre" ? p === "hit" : p !== only); }
function sdLength(E, deck, only) { var W = Object.assign({}, SDWET, (SDECK[deck] || {}).wet, E.wet), m = 0; SD.parts.forEach(function (p) { var L = E[p]; if (!L || !L.length || sdSkip(p, only)) return; m = Math.max(m, typeof L === "function" ? SD.LEN : sdEnd(L) + 0.25 + 1.1 * Math.min(1, W[p] * 2)); }); return E.cut ? Math.min(m, E.cut[1] + SDTAIL[0]) : m; }
/* one finished sound in one go (the game): all parts, or only one of them; h = 1 or 2 channels. Gives back {c, steps}: run every step, in order, with pauses wherever it suits the page, then c.startRendering() */
function sdBounce(E, deck, only, h) {
  var W = Object.assign({}, SDWET, (SDECK[deck] || {}).wet, E.wet), seed = 3, n = sdLength(E, deck, only), c, to, S = []; for (var i = 0, s = E.id || ""; i < s.length; i++) seed = (seed * 31 + s.charCodeAt(i)) % 99991; if (!n) return null;
  c = new OfflineAudioContext(h || 2, Math.ceil(n * SD.SR), SD.SR); to = c.destination;
  if (E.cut) { to = c.createGain(); to.gain.value = 0; to.gain.setValueCurveAtTime(sdCutCurve(E.cut, n), 0, n); to.connect(c.destination); }
  SD.parts.forEach(function (p, i) {
    var L = E[p], m; if (!L || !L.length || sdSkip(p, only)) return; S.push(function () { m = sdDesk(c, W[p], SDBAL[deck + "/" + E.id], sdGap(c, E, p, to)); });
    if (typeof L === "function") return S.push(function () { L(c, m); });
    var r = sdVar(seed + i * 17); sdFlat(L).forEach(function (e, j) { var k = r(); S.push(function () { SD.deck = deck; if (SB[e[1]]) SB[e[1]](c, m, Object.assign({}, e[3], { at: e[0], g: e[2], seed: 1 + Math.floor(k * 9973) + j })); else sdClip(c, m, e, k); }); });
  });
  return { c: c, steps: S };
}
/* throws the kept noise, strings and backwards recordings away (they are made again when needed) */
function sdForget() { sdNoise.k = sdString.k = sdRev.k = null; }
function sdTrim(d, E) { var b = SDBAL[d + "/" + E.id]; return Math.pow(10, ((b && b[2]) || 0) / 20); }
/* the loudest 0.4 s, so that every card can be set equally loud */
function sdLoud(P) {
  var k = Object.keys(P), n = Math.max.apply(null, k.map(function (q) { return P[q].length; })), w = Math.round(SD.SR * 0.4), e = new Float64Array(Math.ceil(n / 441) + 1), pk = 0;
  for (var h = 0; h < 2; h++) { var S = new Float32Array(n); k.forEach(function (q) { var d = P[q].getChannelData(h); for (var i = 0; i < d.length; i++) S[i] += d[i]; }); for (var i = 0, l = 0, v; i < n; i++) { v = S[i]; pk = Math.max(pk, Math.abs(v)); l += 0.012 * (v - l); v -= 0.8 * l; e[(i / 441) | 0] += v * v; } }
  for (var b = 0, s = 0, a = 0, q = w / 441; a < e.length; a++) { s += e[a] - (a >= q ? e[a - q] : 0); b = Math.max(b, s); } return { rms: Math.sqrt(b / w / 2), pk: pk };
}
/* unpacks recordings; SD.on = where the bang of each one is */
function sdClips(D) { var c = sdOff(1); return Promise.all(Object.keys(D).map(function (k) { var s = atob(D[k]), a = new Uint8Array(s.length); for (var i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); return c.decodeAudioData(a.buffer).then(function (b) { var d = b.getChannelData(0), m = 0, j = 0; for (i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i])); while (Math.abs(d[j]) < m * 0.5) j++; SD.clips[k] = b; SD.on[k] = Math.max(0, j / b.sampleRate - 0.003); }); })); }
/* an entry by its card (or draw, disc, pick) and version */
function sdEntry(deck, id, v) { var D = SDECK[deck]; if (!D) return null; var E = id === "draw" || id === "disc" || id === "pick" ? D[id] : D.cards[id]; if (!E) return null; if (v && E["v" + v]) E = E["v" + v]; E.id = id + (v || ""); return E; }
