/* ===== Fate: the picture tears, slips into strips and jumps. Time itself is broken, and what comes out of the tear is what happens now ===== */
(function () {
var S = KIT.seg, up = fseg, L = [], g1 = { gl: 1 }, FO = ["foot", "e", "s", g1], FU = ["foot", "o", "s", g1], CAP = ["cap1", "o", "c", { nr: 1, gl: 1 }, 130], O = function () { return CARDS.fate.own; }, E = function () { return CARDS.fate.foe; };
var F = function (n, x, y, f, Q, X) { var p = cp(n, x, y); return abf(p[0], p[1], f, Q || {}, X); }, dim = function (c, C, t, A, B, a) { aqdim(c, C.B, a * up(t, A, A + 0.4) * (1 - up(t, B, B + 0.45)), "30,12,52"); };
var mrg = function (a, b) { return Object.assign({}, a, b, { k: Object.assign({}, a.k || {}, b.k || {}) }); }, still = function (F, i, u, k, z) { F.gl = ftstill(F, z || AZ.s, i, (k === undefined ? 1 : k) * u); return F; };
var thrust = function (u) { return { r: 9 * u, x: 7 * u, k: { "k-spear": [78 * u, 28, 6, 15 * u, 2 * u], "k-shield": [-8 * u, -20, 11], "k-ll": [18 * u, -7, 24], "k-lr": [-16 * u, 8, 24] } }; };
var fend = function (u) { return { r: -9 * u, x: -4 * u, k: { "k-shield": [12 * u, -20, 11, 17 * u, -8 * u], "k-spear": [-8 * u, 28, 6] } }; };
var trip = function (u) { return { r: 26 * u, y: 5 * u, x: 6 * u, k: { "k-spear": [96 * u, 28, 6, 6 * u, 10 * u], "k-ll": [-26 * u, -7, 24], "k-lr": [22 * u, 8, 24] } }; };
var idle = function (t, i) { return { y: -0.8 * Math.sin(t * 3 + i * 2) }; };
/* a flash of the usual start: two short jolts before it all comes apart */
var G = function (a, b, k) { return [[a, a + 0.09, 0.35 * (k || 1)], [a + 0.2, a + 0.3, 0.6 * (k || 1)], [a + 0.4, b, k || 1]]; };
var card = function (o) { L.push(ftcard(o)); };
/* ---------- Reroll ---------- */
card({
  id: "fate-reroll", n: "Reroll", k: 1, T: 3.5, hit: 1.35, b: [206, 36, 208, 156], bare: [4, 5, 13, 1], tear: [[0.62, 0.7, 0.3], [0.86, 1.7, 0.55]],
  w: "Your hand fans out beside your capital. A jolt goes through the picture, everything slips into strips, and the cards come apart. They flicker through picture after picture, pink and blue at the edges, and snap together again as different cards.",
  cast: [CAP],
  at: function () { return [F(0, 0, 0)]; },
  bk: function (c, t) { dim(c, this, t, 0.1, 2.7, 0.3); },
  fx: function (c, t) {
    var g = abump(t, 0.84, 0.96, 1.6, 1.74), h = cp(0), f = ftq(t), e = cp(0, 70, 40);
    for (var i = 0; i < 5; i++) { var j = i - 2, u = up(t, 0.14 + 0.06 * i, 0.5 + 0.06 * i), w = up(t, 2.72 + 0.05 * i, 3.1 + 0.05 * i), a = (j * 15) / 57.3, x = e[0] + Math.sin(a) * 210, y = e[1] + 100 - Math.cos(a) * 128, s = t > 1.68 ? 1 : 0, pop = abump(t, 1.68, 1.78, 1.84, 2.02), p = mix2([h[0], h[1] - 30], [x, y], u), k = s ? [1, 4, 2, 5, 3][i] : g > 0.4 ? Math.floor(KIT.rnd(f + i * 9) * 6) : 0; if (w > 0) p = mix2(p, [h[0], h[1] - 34], w); if (u > 0 && w < 1) ftface(c, p[0], p[1] - 9 * pop, (0.3 + 1.05 * u) * (1 - 0.75 * w) * (1 + 0.14 * pop), j * 15 * u, k, { g: g, f: f + i * 4, glow: pop * 0.9, a: 1 - S(w, 0.8, 1) }); }
    gdspark(c, t, 3.1, h[0], h[1] - 40, 42, 0.36);
  },
});
/* ---------- Favoured and Unlucky ---------- */
var FV = [[-32, -9], [-27, 10]], FW = [[27, -10], [31, 9]];
card({
  id: "fate-favoured", n: "Favoured", k: 1, T: 3.9, hit: 2.62, b: [300, 192, 190, 142.5], bare: [40, 28, 27, 41, 39], tear: [[0.98, 1.06, 0.3], [1.2, 1.74, 0.6], [2.5, 2.6, 0.35]],
  w: "Your units thrust and miss, and their dice show a 2 and a 1. The picture tears, the dice break into strips and flicker through their numbers, and they snap together on 6 and 5. The same thrust again, and this time it goes home.",
  cast: [FU, FU, FO, FO],
  at: function (t) { var R = FV.map(function (q, i) { var d = i * 0.07, a = abump(t, 0.42 + d, 0.56 + d, 0.64 + d, 0.86 + d), b = abump(t, 2.36 + d, 2.54 + d, 2.7 + d, 3 + d), w = Math.max(a, b); return F(40, q[0] + 24 * w, q[1], 1, mrg(idle(t, i), thrust(w))); }); FW.forEach(function (q, i) { var d = i * 0.07, a = abump(t, 0.42 + d, 0.56 + d, 0.7 + d, 0.9 + d), v = t - 2.54 - d; R.push(F(40, q[0] + 5 * a, q[1], -1, v > 0 ? abfall(v) : { r: -13 * a, y: idle(t, i + 3).y, k: { "k-shield": [16 * a, -20, 11] } }, { r: 1 - S(v, 0.5, 1) })); }); return R; },
  bk: function (c, t) { dim(c, this, t, 0.3, 3.1, 0.28); },
  fx: function (c, t) { FV.forEach(function (q, i) { var p = cp(40, -34 + 36 * i, -48); ftdrop(c, t, { x: p[0], y: p[1] + 6 * i, r: 21, T: 0.46 + 0.08 * i, G: 1.2 + 0.04 * i, end: 2.9, n0: 2 - i, n1: 6 - i, i: i, col: O() }); var e = cp(40, FW[i][0] - 6, FW[i][1]); KIT.burst(c, t, 2.54 + 0.07 * i, e[0], e[1] - 24, ["#ffd9ef", FT.p], 8, 40, 0.4, 5); cdust(c, t, 2.9 + 0.07 * i, e[0] + 12, e[1], 4, 26, 0.5); }); },
});
card({
  id: "fate-unlucky", n: "Unlucky", k: 1, T: 3.9, hit: 2.6, b: [300, 192, 190, 142.5], bare: [40, 28, 27, 41, 39], tear: [[0.98, 1.06, 0.3], [1.2, 1.74, 0.6], [2.5, 2.6, 0.35]],
  w: "The enemies storm at your units, and their dice show a 6 and a 5: that would hurt. The picture tears just before the blow, the dice break into strips and flicker, and they snap together on 1 and 2. The enemies jump back, strike again, and fall over their own feet.",
  cast: [FU, FU, FO, FO],
  at: function (t) { var R = FV.map(function (q, i) { var a = Math.max(up(t, 0.5, 0.64) * (1 - S(t, 1.62, 1.72)), abump(t, 2.3, 2.42, 2.6, 2.8)); return F(40, q[0], q[1], 1, mrg(idle(t, i), fend(a))); }); FW.forEach(function (q, i) { var d = i * 0.07, w = Math.min(1, up(t, 0.44 + d, 0.62 + d)) * 0.72 * (t < 1.66 ? 1 : 0), b = up(t, 2.3 + d, 2.5 + d), s = up(t, 2.44 + d, 2.62 + d) * (1 - up(t, 3.3 + d, 3.6 + d)); R.push(F(40, q[0] - 24 * w - 16 * b, q[1], -1, mrg(idle(t, i + 3), s > 0 ? trip(s) : thrust(Math.max(w, b))))); }); return R; },
  bk: function (c, t) { dim(c, this, t, 0.3, 3.1, 0.28); },
  fx: function (c, t) { FW.forEach(function (q, i) { var p = cp(40, 2 + 36 * i, -48); ftdrop(c, t, { x: p[0], y: p[1] + 6 * i, r: 21, T: 0.46 + 0.08 * i, G: 1.2 + 0.04 * i, end: 2.9, n0: 6 - i, n1: 1 + i, i: i, col: E() }); var e = cp(40, FW[i][0] - 26, FW[i][1]); cdust(c, t, 2.58 + 0.07 * i, e[0], e[1], 6, 34, 0.55); }); },
});
/* ---------- Scry ---------- */
card({
  id: "fate-scry", n: "Scry", k: 1, T: 4, hit: 2.7, b: [206, 36, 208, 156], bare: [4, 5, 13, 1], tear: [[0.3, 0.38, 0.4], [0.54, 1.16, 0.75], [3.36, 3.6, 0.7]],
  w: "The picture jumps, and two places lie on top of each other: strips of the enemy capital stand in the middle of yours, flickering. Their Event cards hang between both, first only from behind. One after another they turn over, and you can read them.",
  cast: [CAP, ["ftcape", "e", "c", { nr: 1, gl: 1 }, 130]],
  at: function (t) {
    var on = t >= 0.54 && t < 3.6, q = t < 1.16 || t > 3.36 ? ftq(t) : 40, h = 132 * AZ.c, A = F(0, 0, 0), B = F(0, 0, 0, 1, {}, { h: !on }), i, a = [], b = []; if (!on) return [A, B];
    var y = [A.y - h, A.y - h * 0.72, A.y - h * 0.42, A.y - h * 0.2, A.y + 6]; for (i = 0; i < 4; i++) { var o = (i + q) % 2, d = (KIT.rnd(q + i) - 0.5) * 26, z = [i ? y[i] : y[0] - 200, i === 3 ? y[4] + 200 : y[i + 1], d]; a.push(z.concat(o ? 0 : 1)); b.push(z.concat(o ? 1 : 0)); }
    A.gl = a; B.gl = b; A.gh = B.gh = 0.35; return [A, B];
  },
  bk: function (c, t) { dim(c, this, t, 0.2, 3.3, 0.32); if (t >= 0.54 && t < 3.6) { var p = cp(0), q = t < 1.16 || t > 3.36 ? ftq(t) : 40, i; [-1, 1].forEach(function (s, j) { c.fillStyle = j ? FT.b : FT.p; for (i = 0; i < 3; i++) c.fillRect(p[0] + s * 62 - 34 + 40 * (KIT.rnd(q + i * 3 + j) - 0.5), p[1] - 84 + 34 * i + 10 * j, 68, 6); }); } },
  fx: function (c, t) { var h = cp(0), w = up(t, 3.34, 3.6), f = ftq(t); for (var i = 0; i < 3; i++) { var T = 0.86 + 0.12 * i, u = up(t, T, T + 0.34), v = up(t, 1.56 + 0.4 * i, 1.86 + 0.4 * i), g = Math.max(abump(t, T, T + 0.06, T + 0.3, T + 0.5), abump(t, 3.32, 3.38, 3.6, 3.62)), pop = abump(t, 1.72 + 0.4 * i, 1.84 + 0.4 * i, 1.92 + 0.4 * i, 2.1 + 0.4 * i), p = cp(0, 53 + 32 * i, 23 + (i === 1 ? -5 : 0)); if (u <= 0 || w >= 1) continue; ftface(c, p[0], p[1] - 12 - 2 * Math.sin(t * 3 + i), 1.35 * (0.6 + 0.4 * u) * (1 + 0.1 * pop), (i - 1) * 6, [2, 5, 1][i], { g: g, f: f + i * 7, back: v < 0.5, s: Math.cos(v * 3.1416), glow: 0.8 * pop, a: 1 - w }); } },
});
/* ---------- Premonition ---------- */
var PM = [[-20, -10], [8, -4], [-8, 12]], PMR = [1.62, 2.34];
card({
  id: "fate-counterspell", n: "Premonition", k: 2, T: 3.9, hit: 2, b: [300, 184, 196, 147], bare: [40, 28, 27, 41, 26, 39], tear: [[1.3, 1.4, 0.4], [1.52, 2.4, 0.9]],
  w: "An enemy card opens and does its worst: fire rains down, and your units go down. But that has not happened yet. The picture tears, everything runs backwards, your units jump to their feet and the fire flies back up into the card. The card breaks into strips, and it was never played.",
  cast: [FU, FU, FU],
  q: function (t) { return t < 1.4 ? t : t < PMR[0] ? 1.4 : t < PMR[1] ? 1.4 - 1.2 * Math.floor(S(t, PMR[0], PMR[1]) * 9) / 9 : 0.2; },
  at: function (t) { var w = this.q(t); return PM.map(function (q, i) { var v = w - 0.86 - 0.1 * i, c = up(t, 2.9 + 0.08 * i, 3.1 + 0.08 * i) * (1 - S(t, 3.6, 3.85)); return F(40, q[0], q[1], 1, v > 0 ? Object.assign(abfall(Math.min(v * 0.9, 0.5)), {}) : mrg(idle(t, i), c > 0 ? craise("foot", c, t) : {})); }); },
  bk: function (c, t) { dim(c, this, t, 0.1, 2.7, 0.34); var w = this.q(t); PM.forEach(function (q, i) { var p = cp(40, q[0], q[1]), a = S(w, 0.86 + 0.1 * i, 0.96 + 0.1 * i); if (a > 0) { fglow(c, p[0], p[1], 60 * a, "255,130,40", 0.9 * a); eoval(c, p[0], p[1], 30 * a, 11 * a, "rgba(40,14,20,.7)"); } }); },
  fx: function (c, t) {
    var w = this.q(t), k = cp(40, 52, -46), f = ftq(t), u = up(t, 0.1, 0.4), g = abump(t, 2.3, 2.42, 3.2, 3.3), d = up(t, 2.72, 3.14), back = S(w, 0.2, 0.4), i;
    if (w > 0.36) PM.forEach(function (q, i) { var T = 0.5 + 0.1 * i, v = S(w, T, T + 0.38), p = cp(40, q[0], q[1] - 10); if (v > 0 && v < 1) { var m = mix2([k[0], k[1]], p, v), a = mix2([k[0], k[1]], p, Math.max(0, v - 0.3)); KIT.trail(c, [a, m], BA.o, 18); KIT.trail(c, [a, m], "#ff6a2a", 12); KIT.trail(c, [mix2(a, m, 0.4), m], "#ffd65a", 6); eoval(c, m[0], m[1], 14.5, 14.5, BA.o); eoval(c, m[0], m[1], 12, 12, "#ff8a2e"); eoval(c, m[0], m[1], 6.5, 6.5, "#fff0b8"); } var b = S(w, T + 0.36, T + 0.72); if (b > 0 && b < 1) { c.save(); c.globalAlpha *= 1 - b; [[34, BA.o], [31, "#e2453a"], [21, "#ff9a35"], [11, "#fff0b8"]].forEach(function (r) { eoval(c, p[0], p[1] - 4, r[0] * (0.4 + b), r[0] * 0.86 * (0.4 + b), r[1]); }); c.restore(); } });
    if (d < 1 && u > 0) for (i = 0; i < 1; i++) { c.save(); if (d > 0) { ftcut(c, k[1] - 50, k[1] + 50, 5, 7, 90 * d, function (c) { ftface(c, k[0], k[1] + 34 * d * d, 1.75, 6, 2, { g: 1, f: f }); }, function (j) { return 1 - S(d, 0.3 + 0.1 * j, 0.6 + 0.1 * j); }); } else ftface(c, k[0], k[1], (0.4 + 1.35 * u), 6 - 160 * (1 - u), 2, { g: g, f: f, glow: 0.9 * back, back: u < 0.7, s: Math.cos(u * 3.14) || 0.1 }); c.restore(); }
    KIT.ring(c, t, 2.34, cp(40)[0], cp(40)[1], 120, FT.w, 0.5, 8);
  },
});
/* ---------- Omen ---------- */
card({
  id: "fate-omen", n: "Omen", k: 1, T: 4, hit: 2.1, b: [223, 36, 208, 156], bare: [4, 5, 13, 1, 14, 6], tear: [[0.16, 0.24, 0.3], [0.4, 0.62, 0.5], [2.02, 2.12, 0.35]],
  w: "The picture beside your capital tears from top to bottom, five times. In each narrow gap hangs a card, five futures side by side. One pushes forward, comes out of its gap and is real. The other gaps close again, one after another and in order.",
  cast: [CAP],
  at: function () { return [F(0, 0, 0)]; },
  bk: function (c, t) { dim(c, this, t, 0.1, 3, 0.3); },
  fx: function (c, t) {
    var h = cp(0), f = ftq(t), pick = 3, me = this, X = function (i) { return cp(0, 34 + 27.5 * i, 32); }, o = up(t, 1.86, 2.3), w = up(t, 3.1, 3.5);
    for (var i = 0; i < 5; i++) { var p = X(i), T = 0.42 + 0.13 * i, z = i === pick ? 2.5 : i > pick ? 2.42 + 0.14 * i : 2.42 + 0.14 * i, u = up(t, T, T + 0.24) * (1 - up(t, z, z + 0.24)), k = [0, 2, 3, 1, 5][i], j = abump(t, T, T + 0.05, T + 0.3, T + 0.5); (function (i, k) { ftrift(c, p[0], p[1] - 20, 76, 25, u, i * 3, function (c) { sfil(c, "M-90-90H90V90H-90Z", ["#4a2f7a", "#2f3f86", "#6a2f66", "#7a3a6a", "#2f5a86"][i], 0); if (i !== pick || o <= 0) ftface(c, 0, 0, 0.94, 0, k, { g: j, f: f + i * 5 }); }, 1.5708); })(i, k); }
    if (o > 0 && w < 1) { var a = X(pick), q = mix2([a[0], a[1] - 20], [a[0] - 30, a[1] - 12], o), e = mix2(q, [h[0], h[1] - 34], w), g = abump(t, 1.86, 1.92, 2.1, 2.3); ftface(c, e[0], e[1] - 14 * abump(t, 1.86, 2.1, 2.3, 2.6), (1.02 + 1.05 * o) * (1 - 0.75 * w), -5 * o, 1, { g: g, f: f, glow: 0.9 * o * (1 - w), a: 1 - S(w, 0.8, 1) }); }
    gdspark(c, t, 3.46, h[0], h[1] - 40, 46, 0.4);
  },
});
/* ---------- Unravel ---------- */
var UV = [[-9, -11], [12, -5], [-6, 10]], UP = [29, 28, 40];
card({
  id: "fate-unravel", n: "Unravel", k: 2, T: 3.9, hit: 2.05, b: [356, 196, 200, 150], bare: [40, 28, 29, 41, 27, 17], tear: [[1.22, 1.32, 0.4], [1.44, 1.58, 0.8], [1.8, 1.9, 0.5], [2.1, 2.2, 0.6], [2.5, 2.66, 0.9]],
  w: "An enemy group marches towards you across two spaces. The picture tears, and their march runs backwards like a broken film: they walk back in hard jumps, and even the dust slips back into the ground. Where they started, the film stops. They stand there cut into strips and can't move.",
  cast: [FO, FO, FO],
  w0: function (t) { return t < 1.3 ? t : t < 1.62 ? 1.3 : 1.3 - 1.2 * Math.floor(S(t, 1.62, 2.56) * 11) / 11; },
  P: function (w, i) { var u = S(w, 0.16 + 0.05 * i, 1.14 + 0.05 * i) * 2, k = Math.min(1, Math.floor(u)), q = UV[i], a = cp(UP[k], q[0], q[1]), b = cp(UP[k + 1], q[0], q[1]); return { p: mix2(a, b, u - k), m: u > 0 && u < 2 ? 1 : 0 }; },
  at: function (t) { var me = this, w = this.w0(t), sg = S(t, 2.62, 2.7); return UV.map(function (q, i) { var z = me.P(w, i), F = abf(z.p[0], z.p[1], -1, t > 2.56 ? { r: 3 } : z.m ? abrun(w * 1.05, 1, i * 1.3) : {}); if (t > 1.62 && t < 2.56) F.gl = ftstill(F, AZ.s, ftq(t) + i, 1.1); if (sg) still(F, i, 1); return F; }); },
  bk: function (c, t) { dim(c, this, t, 0.9, 3.1, 0.3); fttint(c, this, 3, 0.6 * S(t, 1.5, 1.62) * (1 - S(t, 2.56, 2.72))); },
  fx: function (c, t) { var me = this, w = this.w0(t); UV.forEach(function (q, i) { for (var k = 0; k < 5; k++) { var T = 0.24 + 0.2 * k + 0.05 * i, z = me.P(T, i); if (w > T) cdust(c, w, T, z.p[0] + 12, z.p[1], 4, 27, 0.5); } }); if (t > 1.62 && t < 2.56) { var m = me.P(w, 1).p; c.save(); [0, 1, 2].forEach(function (j) { c.save(); c.translate(m[0] - 70 - 0 * j, m[1] - 78); c.translate(j * 24, 0); c.globalAlpha *= 0.95; sfil(c, "M0 0L-20-13V13Z", "rgba(0,0,0,0)", 0); c.restore(); }); c.restore(); } var e = cp(29, 0, -8); KIT.ring(c, t, 2.58, e[0], e[1] + 6, 90, FT.p, 0.42, 9); KIT.ring(c, t, 2.64, e[0], e[1] + 6, 104, FT.b, 0.42, 7); },
});
/* ---------- Rewrite ---------- */
var RW = function (hi) {
  return {
    at: function (t) { var a = up(t, 2.5, 2.72), z = AZ.b, P = mrg(idle(t, 0), {}), l = abump(t, 0.7, 0.9, 2.1, 2.3); P.k = { "k-head": [-7 * l, 0, -14] }; if (hi) P = mrg(P, a > 0 ? craise("foot", a * (1 - 0.6 * S(t, 3.1, 3.4)), t) : {}); else if (a > 0) P = { r: 13 * a, y: 3 * a, sy: 1 - 0.05 * a, k: { "k-spear": [24 * a, 28, 6, 0, 4 * a], "k-shield": [-16 * a, -20, 11, 3 * a, 9 * a] } }; var A = F(40, 0, 7, 1, P); return [t > 2.62 ? still(A, 0, 1, 1.2, z) : A]; },
    fx: function (c, t) { var p = cp(40, 0, -70), f = ftq(t), u = up(t, 0.2, 0.6), w = up(t, 2.36, 2.62), g = abump(t, 0.98, 1.1, 1.78, 1.94), n = t < 0.98 ? 3 : t < 1.84 ? 1 + Math.floor(KIT.rnd(f) * 6) : hi ? 6 : 1, all = t >= 1.84, r = 28 * (0.3 + 0.7 * u) * (1 - 0.8 * w) * (1 + 0.16 * abump(t, 1.84, 1.94, 2, 2.16)), ya = 0.5 + (t < 1.84 ? 5.2 * t : 5.2 * 1.84 + 5.5 * up(t, 1.84, 2.36)), y = p[1] + 96 * w + 3 * Math.sin(t * 3); if (u > 0 && w < 1) { if (all) fglow(c, p[0], y, 110 * (1 - w), hi ? "255,226,130" : "255,80,160", 0.75); ftdieg(c, p[0], y, r, ya, 0.42, all ? [n, n, n, n, n, n] : [n, (n % 6) + 1, ((n + 2) % 6) + 1, 7 - n, ((n + 1) % 6) + 1, 2], O(), g, f); } var q = cp(40, 0, -14); gdspark(c, t, 2.56, q[0], q[1], 56, 0.42); },
  };
};
var RV = [RW(1), RW(0)];
card(Object.assign({
  id: "fate-rewrite", n: "Rewrite", k: 1, T: 3.8, hit: 2, b: [321, 208, 148, 111], bare: [40, 28, 27, 41, 39], vs: ["Highest value", "Lowest value"], tear: [[0.98, 1.08, 0.3], [1.24, 1.86, 0.55]],
  w: ["A big die turns above your unit. It breaks into strips and flickers through its numbers, and when it snaps together again, a 6 stands on every side. However it turns: 6. It sinks into the unit, which lifts its spear.", "The same die, but this time a 1 stands on every side. However it turns: 1. It sinks into the unit, which lets its arms drop."],
  cast: [["foot", "o", "b", g1]],
  bk: function (c, t) { dim(c, this, t, 0.1, 3, 0.3); },
}, RV[0]));
/* ---------- Fated Ground ---------- */
var FG = [[-10, -9], [13, -3], [-5, 11]];
card({
  id: "fate-fated-ground", n: "Fated Ground", k: 2, T: 4.2, hit: 1.62, b: [318, 196, 196, 147], own: [40], bare: [40, 28, 27, 41, 39, 29], aft: { own: [], foes: [40] }, tear: [[1.3, 1.4, 0.45], [1.5, 1.8, 0.9], [2.56, 2.76, 0.8]],
  w: "Enemies walk into your space, and its border turns their colour. The picture tears and jumps back: they stand outside, and the space is yours. They try again, faster, and it is undone again. Broken pieces stay along the border, and the enemies look at each other.",
  cast: [FO, FO, FO],
  at: function (t) { return FG.map(function (q, i) { var d = 0.06 * i, u = t < 1.66 ? S(t, 0.2 + d, 0.86 + d) : t < 2.66 ? S(t, 1.96 + d, 2.36 + d) : 0, p = mix2(cp(28, q[0], q[1]), cp(40, q[0], q[1]), u), P = u > 0 && u < 1 ? abrun(t, 1, i * 1.3) : idle(t, i), f = -1, j = t > 2.7 ? abump(t, 2.9 + d, 3 + d, 3.04 + d, 3.2 + d) : 0; if (t > 2.7) { P = { y: -7 * j }; if (i === 1 && t > 3.1) f = Math.sin((t - 3.1) * 5) > 0 && t < 3.72 ? 1 : -1; } return abf(p[0], p[1], f, P); }); },
  bk: function (c, t) { dim(c, this, t, 0.7, 3.2, 0.28); var u = Math.max(up(t, 0.94, 1.2) * (t < 1.66 ? 1 : 0), up(t, 2.38, 2.5) * (t < 2.66 ? 1 : 0)), p = cp(40, 0, -9); if (u > 0 && (this.fa || (cgame() && this.any()))) { c.save(); cpath(c, [40]); c.clip(); if (u < 1) { c.beginPath(); c.ellipse(p[0], p[1], 130 * u, 110 * u, 0, 0, 6.283); c.clip(); } if (this.fa) c.drawImage(this.fa, this.B[0], this.B[1], this.B[2], this.B[3]); else { c.globalAlpha *= 0.6; c.fillStyle = E(); cpath(c, [40]); c.fill(); } c.restore(); } if (!this.no) ftborder(c, 40, KIT.ez(S(t, 2.68, 2.95)), O()); },
  any: function () { return chas(0) || chas(1) || chas(2); },
  fx: function (c, t) { FG.forEach(function (q, i) { if (!chas(i)) return; var p = cp(28, q[0], q[1]), e = cp(40, q[0], q[1]); cdust(c, t, 0.28 + 0.06 * i, p[0], p[1], 4, 26, 0.45); cdust(c, t, 2 + 0.06 * i, p[0], p[1], 4, 26, 0.4); }); var m = cp(40, 0, -9); [1.62, 2.66].forEach(function (T) { KIT.ring(c, t, T, m[0], m[1], 120, FT.w, 0.4, 8); }); var p = cp(28, 2, -44); if (t > 3.1 && this.any()) { var z = abump(t, 3.1, 3.2, 3.75, 3.95); if (z > 0.05) { c.save(); c.translate(p[0], p[1]); c.scale(z, z); gdtx(c, "?", 0, 0, 38, "#fff", BA.o); c.restore(); } } },
});
/* ---------- Reversal of fortune ---------- */
var RF = [["rogue", 27, 6, 2, "e", "m"], ["rogue", 28, 8, 0, "e", "m"], ["rogue", 17, 0, 6, "e", "m"], ["gskel", 8, 4, 6, "n", "m"]], RFO = [[-16, -23], [6, -13]];
card({
  id: "fate-reversal-of-fortune", n: "Reversal of fortune", k: 2, T: 4, hit: 1.5, b: [336, 142, 216, 162], bare: [40, 27, 28, 17, 41, 16, 14], tear: [[0.2, 0.28, 0.3], [0.44, 0.56, 0.6]],
  w: "A quiet piece of map, and your two units feel safe. Then a tear opens at the left edge and sweeps across the land. Behind it the picture shows what was really there all the time: Rogues that had crept close, and the guardian of the dungeon. Their edges stay pink and blue, so that you can't lose sight of them.",
  cast: RF.map(function (q) { return [q[0], q[4] === "n" ? GNEU : q[4], q[5], g1]; }).concat([FU, FU]),
  X: function (t) { return this.B[0] - 60 + (this.B[2] + 140) * (S(t, 0.6, 2.1) * 0.9 + 0.1 * up(t, 0.6, 2.1)); },
  T1: function (x) { for (var t = 0.6; t < 2.2; t += 0.02) if (this.X(t) >= x) return t; return 2.2; },
  at: function (t) { var me = this, R = RF.map(function (q, i) { var A = F(q[1], q[2], q[3], i % 2 ? -1 : 1, idle(t, i)), T = me.T1(A.x), v = t - T; if (v < 0) return Object.assign(A, { h: 1, r: 0 }); A.r = S(v, 0, 0.2); var d = v < 0.45; A.gl = d ? ftstill(A, AZ.m, ftq(t) + i, 2 - 2.2 * v) : ftstill(A, AZ.m, i, 0.28); if (d) A.P.o = KIT.rnd(ftq(t) + i) > 0.25 ? 1 : 0.4; if (q[0] === "rogue") A.P.y = (A.P.y || 0) - 8 * abump(v, 0.3, 0.4, 0.44, 0.6); return A; }); RFO.forEach(function (q, i) { var j = abump(t, 1.12 + 0.08 * i, 1.22 + 0.08 * i, 1.26 + 0.08 * i, 1.42 + 0.08 * i); R.push(F(40, q[0], q[1], t > 1.2 && i ? 1 : t > 1.2 ? -1 : 1, { y: -14 * j + idle(t, i).y, k: { "k-shield": [10 * up(t, 1.3, 1.5), -20, 11] } })); }); return R; },
  bk: function (c, t) { dim(c, this, t, 0.2, 3, 0.3); },
  fx: function (c, t) {
    var B = this.B, x = this.X(t), f = ftq(t), i, n = 9, P; if (t > 0.58 && t < 2.2) { P = []; for (i = 0; i <= n; i++) P.push([x + (KIT.rnd(i * 3 + f) - 0.5) * 46 + (i % 2 ? 13 : -13), B[1] - 10 + ((B[3] + 20) * i) / n]); c.save(); c.lineJoin = "miter"; [[-13, FT.p, 13], [13, FT.b, 13], [0, BA.o, 19], [0, FT.w, 6]].forEach(function (q) { KIT.trail(c, P.map(function (p) { return [p[0] + q[0], p[1]]; }), q[1], q[2]); }); for (i = 0; i < 6; i++) { var y = B[1] + B[3] * KIT.rnd(f * 3 + i), w = 40 + 90 * KIT.rnd(f + i * 7); c.fillStyle = i % 2 ? FT.p : FT.b; c.globalAlpha = 0.9; c.fillRect(x - w - 12, y, w, 7); } c.restore(); }
    var e = cp(40, -5, -57), z = abump(t, 1.2, 1.3, 1.9, 2.1); if (z > 0.05) { c.save(); c.translate(e[0], e[1]); c.scale(z, z); gdtx(c, "!", 0, 0, 40, "#fff", BA.o); c.restore(); }
  },
});
/* ---------- Dowsing ---------- */
var DW = [[14, [[14, 0, -2], [13, 4, -14], [12, 14, -22]], 0], [6, [[6, 0, 2], [5, 2, 4], [4, 12, 0]], 1]], DWU = [[-9, -5], [8, 5]];
card({
  id: "fate-future-sight", n: "Dowsing", k: 1, T: 4.3, hit: 2.4, b: [212, 48, 228, 171], bare: [4, 5, 13, 1, 14, 15, 6], tear: [[0.2, 0.28, 0.3], [0.44, 0.62, 0.45], [1.96, 2.06, 0.3]],
  w: "A gap in time opens beside your capital, and the next minute shows through. Three cards flicker in it, and one of them comes out and is real. On the land pale doubles step out of the enemy groups and walk ahead: that is where they are going to go. Then the gap closes.",
  cast: [CAP].concat(DW.reduce(function (a, d) { DWU.forEach(function () { a.push(["foot", "#ff8fc6", "s", { nr: 1, sil: ["#ff9fd0", "#7a1f58"] }], ["foot", "#8feaff", "s", { nr: 1, sil: ["#a8f0ff", "#1c5f86"] }], FO); }); return a; }, [])),
  W: function (d, q, u) { var P = d[1], k = Math.min(0.999, Math.max(0, u)) * 2, i = Math.floor(k), a = cp(P[i][0], P[i][1] + q[0], P[i][2] + q[1]), b = cp(P[i + 1][0], P[i + 1][1] + q[0], P[i + 1][2] + q[1]); return mix2(a, b, k - i); },
  at: function (t) { var me = this, R = [F(0, 0, 0)]; DW.forEach(function (d, g) { DWU.forEach(function (q, i) { var T = 1.9 + 0.12 * g + 0.05 * i; [0.44, 1].forEach(function (e, j) { var u = up(t, T, T + 0.5 + 0.7 * e) * e, p = me.W(d, q, u), s = t > T && t < T + 0.5 + 0.7 * e; R.push(abf(p[0], p[1], -1, Object.assign({ o: 0.86 * S(t, T, T + 0.12) * (KIT.rnd(ftq(t) + j + i) < 0.14 && s ? 0.4 : 1) }, s ? { k: abrun(t, 0.8, i).k } : { k: abrun(0.32, 0.55, i).k }), { h: t < T, r: 0 })); }); var o = me.W(d, q, 0); R.push(abf(o[0], o[1], -1, idle(t, i + g))); }); }); return R; },
  bk: function (c, t) { dim(c, this, t, 0.1, 3.4, 0.28); var me = this; DW.forEach(function (d, g) { var u = up(t, 2 + 0.12 * g, 3.2 + 0.12 * g), P = [], i; if (u <= 0) return; for (i = 0; i <= 20 * u; i++) { var p = me.W(d, [0, 2], i / 20); P.push(p); } if (P.length < 3) return; [[-3, FT.p], [3, FT.b]].forEach(function (q) { KIT.trail(c, P.map(function (p) { return [p[0], p[1] + q[0]]; }), q[1], 5); }); }); },
  fx: function (c, t) { this.rift(c, t); var h = cp(0), f = ftq(t), a = this.R0, o = up(t, 1.5, 1.86), w = up(t, 2.36, 2.72); if (o > 0 && w < 1) { var p = mix2([a[0], a[1]], [a[0] - 20, a[1] + 34], o), e = mix2(p, [h[0], h[1] - 34], w); ftface(c, e[0], e[1], (1 + 0.85 * o) * (1 - 0.75 * w), -4 * o, 1, { g: abump(t, 1.5, 1.56, 1.74, 1.9), f: f, glow: 0.9 * (1 - w), a: 1 - S(w, 0.8, 1) }); } gdspark(c, t, 2.68, h[0], h[1] - 40, 44, 0.4); },
  R0: [0, 0],
  rift: function (c, t) { var p = (this.R0 = (function (q) { return [q[0], q[1] - 30]; })(cp(0, 70, 0))), u = up(t, 0.46, 0.8) * (1 - 0.72 * up(t, 2.5, 2.9)) * (1 - up(t, 3.55, 4.1)), f = ftq(t), o = t > 1.5; ftrift(c, p[0], p[1], 112 * (1 - 0.45 * up(t, 2.5, 2.9)), 50, u, 4, function (c) { sfil(c, "M-140-70H140V70H-140Z", "#4a2f7a", 0); c.fillStyle = "#6a46a6"; c.fillRect(-140, 6, 280, 16); if (t < 2.7) [0, 1, 2].forEach(function (i) { if (i === 1 && o) return; var g = abump(t, 0.7 + 0.1 * i, 0.8, 1.3, 1.5); ftface(c, -46 + 46 * i, 0, 1, 0, g > 0.4 ? Math.floor(KIT.rnd(f + i * 9) * 6) : [2, 1, 3][i], { g: g, f: f + i * 3 }); }); }); },
});
/* ---------- Future sight ---------- */
var FS = [[27, 40, [[-8, -5], [9, 6]]], [26, 39, [[-8, -5], [9, 6]]], [41, 28, [[-8, -5], [9, 6]]]];
card({
  id: "fate-rewind", n: "Future sight", k: 3, T: 4.9, hit: 2.4, b: [288, 188, 224, 168], bare: [40, 27, 26, 28, 39, 41, 14, 15, 25], ns: 8,
  tear: [[1.28, 1.36, 0.4], [1.5, 1.6, 0.7], [1.72, 2.1, 1.15], [2.24, 2.36, 0.7], [2.5, 2.66, 1], [2.84, 2.94, 0.7], [3.1, 3.34, 1.3]],
  w: "All your groups march off. Then the picture jolts, once, twice, and tears from edge to edge. The colours wash out, and the whole piece of map runs backwards: groups walk back in hard jumps, dust slips into the ground, strips fly to the left and right. One last jolt, everything is sharp and bright again, and your groups stand where they started, ready to go another way.",
  cast: FS.reduce(function (a, g) { g[2].forEach(function () { a.push(FU); }); return a; }, []),
  w0: function (t) { return t < 1.5 ? t : t < 1.84 ? 1.5 : 1.5 - 1.4 * Math.floor(S(t, 1.84, 3.24) * 13) / 13; },
  P: function (w, g, i) { var d = FS[g], q = d[2][i], T = 0.2 + 0.08 * g + 0.06 * i, u = S(w, T, T + 0.95); return { p: mix2(cp(d[0], q[0], q[1]), cp(d[1], q[0], q[1]), u), m: u > 0 && u < 1 ? 1 : 0, f: cp(d[1])[0] < cp(d[0])[0] - 8 ? -1 : 1 }; },
  at: function (t) { var me = this, w = this.w0(t), R = []; FS.forEach(function (d, g) { d[2].forEach(function (q, i) { var z = me.P(w, g, i), j = abump(t, 3.3, 3.38, 3.42, 3.6), r = up(t, 3.62 + 0.07 * g, 3.8 + 0.07 * g) * (1 - S(t, 4.4, 4.7)), A = abf(z.p[0], z.p[1], z.f, z.m ? abrun(w, 1, g + i * 1.3) : r > 0 ? craise("foot", r, t) : { sy: 1 - 0.12 * j, y: idle(t, i + g).y }); if (t > 1.84 && t < 3.24) A.gl = ftstill(A, AZ.s, ftq(t) + i + g, 1.2); R.push(A); }); }); return R; },
  bk: function (c, t) { dim(c, this, t, 1.1, 3, 0.22); fttint(c, this, 3, 0.8 * S(t, 1.5, 1.8) * (1 - S(t, 3.2, 3.32))); },
  fx: function (c, t) {
    var me = this, w = this.w0(t), B = this.B, f = ftq(t), i; FS.forEach(function (d, g) { d[2].forEach(function (q, i) { for (var k = 0; k < 4; k++) { var T = 0.3 + 0.24 * k + 0.08 * g + 0.06 * i, z = me.P(T, g, i); if (w > T) cdust(c, w, T, z.p[0] - 10 * z.f, z.p[1], 4, 28, 0.5); } }); });
    var u = up(t, 1.66, 1.96) * (1 - up(t, 3.12, 3.34)); if (u > 0) { var m = [B[0] + B[2] / 2, B[1] + B[3] * 0.21], q = f % 3 === 0 ? 1 : 0; ftrift(c, m[0], m[1] + (q ? 9 : 0), B[2] * 0.62, 17 + 5 * KIT.rnd(f), u, f % 4, function (c) { for (i = 0; i < 6; i++) { c.fillStyle = i % 2 ? FT.p : FT.b; c.fillRect(-B[2] / 2 + B[2] * KIT.rnd(f + i * 3), -14 + 6 * i, 90, 5); } }, -0.06); }
    var l = S(t, 3.26, 3.72); if (l > 0 && l < 1) { c.save(); c.globalAlpha *= 0.75 * (1 - l); c.strokeStyle = FT.w; c.lineWidth = 26 * (1 - l) + 2; c.strokeRect(B[0], B[1], B[2], B[3]); c.restore(); } FS.forEach(function (d) { var p = cp(d[0]); KIT.ring(c, t, 3.3, p[0], p[1], 84, FT.w, 0.46, 8); });
  },
});
/* ---------- Expedite Profit ---------- */
card({
  id: "fate-expedite-profit", n: "Expedite Profit", k: 1, T: 4, hit: 1.7, b: [206, 36, 208, 156], bare: [4, 5, 13, 1, 14, 6], tear: [[0.16, 0.24, 0.3], [0.4, 0.6, 0.5], [2.5, 2.6, 0.35]],
  w: "A gap in time opens beside your capital, and in it you see the same capital one turn later, with a big heap of gold in front of it. Half of the coins can't wait: they jump through the gap to you. Over there the heap flickers and shrinks to half its size, and the gap snaps shut.",
  cast: [CAP, ["cap1", "o", "t", { nr: 1, gl: 1 }, 130]],
  U: function (t) { return up(t, 0.42, 0.78) * (1 - up(t, 3, 3.24)); },
  at: function (t) { var u = this.U(t), g = abump(t, 1.96, 2.02, 2.4, 2.5), A = F(0, 74, 34, 1, { o: S(u, 0.7, 0.95) }, { h: u < 0.7 }); if (g > 0 && !A.h) A.gl = ftstill(A, AZ.t, ftq(t), 1, 130); return [F(0, 0, 0, 1, { sy: 1 + 0.05 * abump(t, 2.2, 2.3, 2.34, 2.5) }), A]; },
  bk: function (c, t) {
    dim(c, this, t, 0.1, 3.1, 0.28); var p = cp(0, 80, 24), u = this.U(t), h = up(t, 1.5, 2.3), g = abump(t, 1.96, 2.02, 2.4, 2.5), f = ftq(t);
    ftrift(c, p[0], p[1], 126, 92, u, 6, function (c) { sfil(c, "M-150-110H150V110H-150Z", "#c9a8e8", 0); sfil(c, "M-150 6C-60-14 60-14 150 6V110H-150Z", "#8f7fc0", 0); fglow(c, 48, 28, 80, "255,214,110", 0.9); });
    var e = cp(0, 106, 40); if (u > 0.6) { c.save(); c.globalAlpha *= S(u, 0.6, 0.9); var z = 1 - 0.46 * h; ftcut(c, e[1] - 60, e[1] + 12, 4, f, 16 * g, function (c) { gdheap(c, e[0], e[1], 44 * z, 50 * z); }); c.restore(); }
  },
  fx: function (c, t) { var h = cp(0, 6, 8), e = cp(0, 104, 24), f = ftq(t); for (var i = 0; i < 9; i++) { var T = 1.26 + 0.1 * i, u = S(t, T, T + 0.62); if (u <= 0 || u >= 1) continue; u = Math.floor(u * 9) / 9 * 0.55 + u * 0.45; var p = KIT.arcPos(u, e[0], e[1], h[0], h[1] - 20, 78); ftghost(c, 0.9, function (c, k) { eoval(c, p[0], p[1], 13, 13, k); }); scoin(c, p[0], p[1], 11.5, Math.cos(t * 12 + i)); } var a = up(t, 1.8, 2.4); if (a > 0) { c.save(); c.globalAlpha *= 1 - S(t, 3.4, 3.8); gdheap(c, cp(0, 26, 14)[0], cp(0, 26, 14)[1], 30 * a, 32 * a); c.restore(); } gdspark(c, t, 2.56, h[0] + 34, h[1] - 30, 46, 0.42); },
});
/* ---------- Dimension hop ---------- */
var DH = [[-26, -10], [-22, 11]], DI = [[24, -8], [27, 12]], DT = [0.72, 1.14, 1.56, 1.98];
card({
  id: "fate-dimension-hop", n: "Dimension hop", k: 1, T: 4, hit: 1.3, b: [300, 196, 190, 142.5], bare: [40, 28, 27, 41, 39], tear: DT.map(function (T) { return [T - 0.1, T + 0.08, 0.85]; }).concat([[2.4, 2.48, 0.35]]),
  w: "Both sides clash, and one of your units is about to fall. The picture tears, and the fight goes on in the snow, then between cracks of lava, then under the stars, a few blows in each world. The last jump leads back home. The same two sides clash again, and now it is an enemy who falls.",
  cast: [FU, FU, FO, FO],
  at: function (t) {
    var k = 0; DT.forEach(function (T) { if (t >= T) k++; }); var home = k === 4, z = home ? t - DT[3] : k ? t - DT[k - 1] : t, hit = home ? abump(z, 0.1, 0.3, 0.42, 0.7) : k ? 0.55 + 0.45 * Math.sin(z * 26) : up(t, 0.3, 0.56), R = [];
    DH.forEach(function (q, i) { var w = k % 2 ? 1 - hit : hit, P = home ? thrust(hit) : k === 0 ? (i ? { r: -22 * up(t, 0.54, 0.7), x: -7 * up(t, 0.54, 0.7), k: { "k-spear": [-30 * up(t, 0.54, 0.7), 28, 6] } } : thrust(hit)) : (i + k) % 2 ? thrust(Math.max(0, w)) : fend(Math.max(0, 1 - w)), c = home ? up(z, 1.05, 1.25) * (1 - S(t, 3.6, 3.85)) : 0; R.push(F(40, q[0] + 13 * (home ? hit : k ? 0.8 : hit), q[1], 1, c > 0 ? craise("foot", c, t) : P)); });
    DI.forEach(function (q, i) { var w = k % 2 ? hit : 1 - hit, v = home && i ? z - 0.3 : -1, P = v > 0 ? abfall(v) : home ? { r: -16 * up(z, 0.3, 0.44), x: -5 * up(z, 0.3, 0.44) } : k === 0 ? thrust(hit) : (i + k) % 2 ? thrust(Math.max(0, w)) : fend(Math.max(0, 1 - w)); R.push(F(40, q[0] - 13 * (home ? 0.4 : k ? 0.8 : hit) + (home && !i ? 16 * up(z, 0.34, 0.6) : 0), q[1], -1, P, { r: v > 0 ? 1 - S(v, 0.5, 1) : 1 })); }); return R;
  },
  bk: function (c, t) { var k = 0; DT.forEach(function (T) { if (t >= T) k++; }); if (k > 0 && k < 4) fttint(c, this, k - 1, 1); else dim(c, this, t, 0.2, 2.9, 0.22); },
  fx: function (c, t) { var p = cp(40, 0, -14), i; [0.52, 0.86, 1.02, 1.28, 1.44, 1.7, 1.86, 2.28].forEach(function (T, i) { gdspark(c, t, T, p[0] + (i % 2 ? 12 : -8), p[1] + (i % 3) * 9 - 6, i === 7 ? 46 : 28, 0.24); }); DT.forEach(function (T, j) { var u = S(t, T - 0.1, T + 0.2); if (u > 0 && u < 1) ftrift(c, p[0], p[1], 150, 60, Math.sin(u * 3.1416), j * 5, function (c) { sfil(c, "M-160-70H160V70H-160Z", ["#cfe2f7", "#7a1f18", "#232a6a", "#8fc46a"][j], 0); [0, 1, 2].forEach(function (i) { c.fillStyle = i % 2 ? FT.b : FT.p; c.fillRect(-120 + 70 * i, -22 + 20 * i, 90, 7); }); }, -0.12); }); var e = cp(40, 30, 12); cdust(c, t, DT[3] + 0.7, e[0], e[1], 5, 30, 0.5); },
});
/* ---------- Recall ---------- */
var RC = [[-15, -15], [13, -11], [-2, 1]], RE = [[24, 38], [47, 34], [36, 53]];
card({
  id: "fate-recall", n: "Recall", k: 1, T: 3.7, hit: 1.3, b: [212, 52, 216, 162], bare: [4, 5, 13, 14, 15, 1], tear: [[0.3, 0.38, 0.3], [0.52, 0.66, 0.45], [2.32, 2.42, 0.3]],
  w: "Out in the field your group begins to break: strip by strip, from the helmets down to the boots, the units slip to the side and are gone. At the same moment the strips appear in front of your capital, helmets first, a little crooked. A last jolt, and the units are whole again and salute.",
  cast: [CAP].concat([0, 1, 2].reduce(function (a) { return a.concat([FU, FU]); }, [])),
  at: function (t) {
    var R = [F(0, 0, 0)], z = AZ.s, h = 92 * z; RC.forEach(function (q, i) { var A = F(14, q[0], q[1], -1, idle(t, i)), Z = F(0, RE[i][0], RE[i][1], 1, idle(t, i)), T = 0.62 + 0.08 * i, f = ftq(t) + i, j, a = [], b = [], c = up(t, 2.5, 2.7) * (1 - S(t, 3.2, 3.5));
      for (j = 0; j < 4; j++) { var o = S(t, T + 0.2 * j, T + 0.2 * j + 0.16), n = S(t, T + 0.3 + 0.24 * j, T + 0.3 + 0.24 * j + 0.1), y = function (F, k) { return k === 0 ? F.y - 400 : k === 4 ? F.y + 400 : F.y - h + (h * k) / 4; }; a.push([y(A, j), y(A, j + 1), (j % 2 ? 1 : -1) * 34 * o * o, 1 - o]); b.push([y(Z, j), y(Z, j + 1), t < 2.36 ? (KIT.rnd(j + i + (t < 2 ? f : 0)) - 0.5) * 26 : 0, n]); }
      if (t > T) { A.gl = a; A.gh = 0; A.r = 1 - S(t, T + 0.5, T + 0.8); if (t > T + 0.8) A.h = 1; } if (t < T + 0.3) Z.h = 1; else { Z.r = S(t, T + 0.9, T + 1.1); if (t < 2.4) { Z.gl = b; Z.gh = 0; } else if (c > 0) Z.P = craise("foot", c, t); } R.push(A, Z); }); return R;
  },
  bk: function (c, t) { dim(c, this, t, 0.2, 2.6, 0.28); },
  fx: function (c, t) {
    var h = 92 * AZ.s; RC.forEach(function (q, i) { var A = cp(14, q[0], q[1]), Z = cp(0, RE[i][0], RE[i][1]), T = 0.62 + 0.08 * i; if (!chas(1 + 2 * i)) return; for (var j = 0; j < 4; j++) { var u = S(t, T + 0.2 * j, T + 0.2 * j + 0.42); if (u <= 0 || u >= 1) continue; var v = Math.floor(u * 6) / 6, a = [A[0], A[1] - h + (h * (j + 0.5)) / 4], b = [Z[0], Z[1] - h + (h * (j + 0.5)) / 4], p = mix2(a, b, v); [[-7, FT.p, -3], [7, FT.b, 3], [0, j === 0 ? "#c9d2da" : j === 1 ? "#f0c9a0" : O(), 0]].forEach(function (k) { c.fillStyle = BA.o; if (!k[2]) c.fillRect(p[0] - 19, p[1] - 6.5, 38, 13); c.fillStyle = k[1]; c.fillRect(p[0] - 17 + k[0], p[1] - 4.5 + k[2], 34, 9); }); } });
    var e = cp(0, 36, 44); KIT.ring(c, t, 2.4, e[0], e[1], 92, FT.w, 0.42, 8);
  },
});
/* the page starts another version without these layers */
L.forEach(function (C) { if (C.id === "fate-rewrite") { var o = Object.assign({}, C, RV[1]); delete o.v1; o.fx = RV[1].fx; ftcard(Object.assign(o, { bk: function (c, t) { dim(c, this, t, 0.1, 3, 0.3); } })); C.v1 = { at: o.at, bk: o.bk, fx: o.fx }; } });
/* in the game: the signs that stay */
L.forEach(function (C) { var n = { "fate-rewrite": [40, 1], "fate-unravel": [29, 0], "fate-reversal-of-fortune": [40, 0] }[C.id]; if (n) C.sg = function (c, t, v) { var p = cp(n[0], 0, 8); ftmark(c, p[0], p[1], n[1] ? (v ? 1 : 6) : 0, O()); }; if (C.id === "fate-fated-ground") C.sg = function (c) { ftborder(c, 40, 1, O()); }; });
CARDS.fate = { n: "Fate", style: "fate", home: "fate", vibe: "Time itself is broken. The picture tears and slips apart into strips with pink and blue edges, it jumps, runs backwards or shows another moment through the gap. Nobody does it, and when it snaps together again, something else has happened.", list: L };
})();
