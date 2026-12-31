/* ===== Spark: living fire, furious and proud. A short breath in, then full force; the fire takes shapes (face, wave, ring, whirl, chain) and is fire again ===== */
(function () {
var OW = ["foot", "o", "s"], FO = ["foot", "e", "s"], CAP = ["cap1", "o", "c", { nr: 1 }], O = function () { return CARDS.spark.own || "#e2571f"; }, S = KIT.seg, up = fseg, L = [];
var F = function (n, x, y, f, P, X) { var p = cp(n, x, y); return abf(p[0], p[1], f, P || {}, X); }, hop = function (t, a) { return { y: -13 * abump(t, a, a + 0.09, a + 0.12, a + 0.26) }; };
var burn = function (c, C, L, t, fr, Q) { L.forEach(function (g) { fburn(c, g[0], t, g[1], fr, Q); }); };
/* thrown away by a blast: d = direction, v = time since */
var fly = function (v, d, h) { if (v <= 0) return {}; var u = Math.min(1, v / 0.8); return { x: d * 62 * u, y: -(h || 74) * Math.sin(Math.min(1, u) * 2.6) + 12 * u, r: d * 290 * u, o: 1 - S(v, 0.55, 0.85) }; };
/* ---------- Ignite ---------- */
L.push({
  id: "spark-ignite", n: "Ignite", k: 1, T: 1.8, hit: 0.95, b: [292, 142, 128, 96], aft: { burn: [14] },
  w: "One bright spark floats down, quite slowly. It touches the ground, there is a tiny pause, and everything goes up at once. The flames stay for three turns.",
  cast: [OW], at: function (t) { return [F(15, -6, -4, -1, Object.assign({ r: 5 * S(t, 0.2, 0.4) * (1 - S(t, 0.8, 0.9)) }, hop(t, 0.84)))]; },
  way: function (t) { var u = S(t, 0.05, 0.68), p = cp(14, 0, -3); return [p[0] + 26 * Math.sin(u * 7.2) * (1 - u) + 30 * (1 - u), p[1] - 122 * (1 - u)]; },
  bk: function (c, t) { fshow(this, c, t, [[[14], 0.8, 0.3]]); fburn(c, 14, t, 0.86); },
  fx: function (c, t) { var p = cp(14, 0, -3), i; if (t < 0.8) { for (i = 7; i > 0; i--) { var q = this.way(t - i * 0.03); eoval(c, q[0], q[1], 4.4 - i * 0.5, 4.4 - i * 0.5, i % 2 ? FF.o : FF.r); } var a = this.way(t), g = t > 0.68 ? 1 + 1.6 * abump(t, 0.68, 0.73, 0.75, 0.8) : 1; KIT.orb(c, a[0], a[1], (8 + 1.6 * Math.sin(t * 40)) * g, "#ffc24a"); } fblast(c, t, 0.8, p[0], p[1], 46, 0.7); },
  st: function (c, t) { fburn(c, 14, t, 0.86, 1); },
});
/* ---------- Hurl Torch ---------- */
L.push({
  id: "spark-hurl-torch", n: "Hurl Torch", k: 1, T: 2.2, hit: 1.6, b: [274, 236, 150, 112.5], aft: { burn: [39] },
  w: "Your unit lights a torch, takes a run and throws it with all its strength. It spins through the air, bounces once and sets the space next door alight.",
  cast: [OW], G: function (t) { var u = S(t, 0.36, 0.74), w = Math.sin(u * 15) * (u > 0 && u < 1), b = abump(t, 0.62, 0.74, 0.76, 0.84), th = abump(t, 0.78, 0.86, 1.05, 1.35); return F(26, -22 + 28 * u, -8 + 6 * u, 1, { y: -5 * Math.abs(w), r: 6 * u * (1 - th) - 15 * b + 20 * th, k: { "k-spear": [0, 28, 6, 0, 0, 0.001] } }); }, at: function (t) { return [this.G(t)]; },
  bk: function (c, t) { fshow(this, c, t, [[[39], 1.52, 0.3]]); fburn(c, 39, t, 1.58); },
  fx: function (c, t) {
    var A = this.G(t), z = AZ.s, h = [A.x + 17 * z + 14 * z, A.y - 58 * z - 5 * Math.abs(Math.sin(S(t, 0.36, 0.74) * 15)) * z], w = akf(t, [0, 0.25, 0.36, 0.1, 0.62, 0.1, 0.76, -1.5, 0.82, 0.9]), a = [A.x + 26, A.y - 46], m = cp(39, -16, -14), e = cp(39, 0, 0), q;
    if (t < 0.82) { if (w < -0.5) h = [A.x - 14, A.y - 40]; ftorch(c, h[0], h[1], w, 0.95, t, S(t, 0.14, 0.24)); fflash(c, t, 0.14, h[0], h[1] - 10, 26, 0.2); }
    else if (t < 1.54) { var g = function (t) { return t < 1.24 ? KIT.arcPos(S(t, 0.82, 1.24), a[0], a[1], m[0], m[1], 62) : KIT.arcPos(S(t, 1.24, 1.54), m[0], m[1], e[0], e[1], 26); }; for (var i = 6; i > 0; i--) { q = g(Math.max(0.82, t - i * 0.025)); eoval(c, q[0], q[1], 6.5 - i * 0.8, 6.5 - i * 0.8, i % 2 ? FF.o : FF.r); } q = g(t); ftorch(c, q[0], q[1], 0.9 + (t - 0.82) * 15, 0.95, t, 1); }
    cdust(c, t, 0.74, A.x - 8, A.y, 4, 14, 0.3); fspk(c, t, 1.24, m[0], m[1], 26, 6, 0.35); fblast(c, t, 1.52, e[0], e[1], 44, 0.65);
  },
  st: function (c, t) { fburn(c, 39, t, 1.58, 1); },
});
/* ---------- Wildfire ---------- */
var WN = [5, 6, 13, 15, 26];
L.push({
  id: "spark-wildfire", n: "Wildfire", k: 2, T: 2.4, hit: 1.05, b: [246, 118, 204, 153], fire: [14], aft: { burn: WN },
  w: "The burning space takes a deep breath, its flames bend inwards. Then it bursts, and one burning wave rolls outward over all the spaces around it. Everything it has passed is on fire.",
  R: function (t) { return 158 * Math.pow(S(t, 0.72, 1.4), 0.8); }, D: function (n) { var a = CMAP.cells[14].p, b = CMAP.cells[n].p; return 0.72 + 0.68 * Math.pow(Math.min(1, (Math.hypot(a[0] - b[0], (a[1] - b[1]) * 1.25) * CK) / 158), 1.25); },
  cast: [["fighter", "o", "s"], OW], at: function (t) { return [F(1, 2, 8, -1, hop(t, 1.15)), F(12, 14, 0, 1, hop(t, 1.3))]; },
  Q: function (t) { return { h: akf(t, [0.15, 1, 0.55, 0.45, 0.68, 0.4, 0.78, 2.6, 1.1, 1]) }; },
  bk: function (c, t) { var me = this; fshow(this, c, t, WN.map(function (n) { return [[n], me.D(n), 0.25]; })); fburn(c, 14, t, -1, 0, this.Q(t)); WN.forEach(function (n) { fburn(c, n, t, me.D(n) + 0.05); }); },
  fx: function (c, t) {
    var p = cp(14, 0, -9), i, v = S(t, 0.2, 0.68), R = this.R(t), k = S(t, 0.72, 1.4); if (v > 0 && v < 1) for (i = 0; i < 12; i++) { var a = i * 0.524, d = 76 * (1 - ((v * 1.6 + i * 0.13) % 1)); fline(c, [[p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d * 0.7], [p[0] + Math.cos(a) * (d + 15), p[1] + Math.sin(a) * (d + 15) * 0.7]], 5); }
    fflash(c, t, 0.7, p[0], p[1], 150, 0.35); fspk(c, t, 0.72, p[0], p[1], 150, 14, 0.8); fring(c, p[0], p[1], R, k, t, 26);
  },
  st: function (c, t) { var me = this; fburn(c, 14, t, -1, 1, this.Q(t)); WN.forEach(function (n) { fburn(c, n, t, me.D(n) + 0.05, 1); }); },
});
/* ---------- Scorched Earth ---------- */
var RG = [17, 27, 28, 29, 30, 31, 40, 41, 43];
function scorch(c, t, fr, t0) { RG.forEach(function (n, i) { var p = CMAP.cells[n].p, s = mapRnd(n) < 0.5 ? -1 : 1; fflame(c, (p[0] - 17 * s) * CK, (p[1] + 12) * CK, 0.5, t, i, t0 === undefined ? 1 : akf(t, [t0(p[0]), 0, t0(p[0]) + 0.14, 2, t0(p[0]) + 0.35, 1])); }); }
L.push({
  id: "spark-scorched-earth", n: "Scorched Earth", k: 2, T: 2.7, hit: 1.15, b: [368, 200, 188, 141], aft: { burnt: RG }, vs: ["When you play it", "An enemy moves through"],
  w: ["A high wave of fire rises at one side and rolls over the whole region. Behind it nothing is left but burnt ground, glowing cracks and ruins.", "An enemy sets foot on the burnt ground. The cracks flare up, and the embers tear a coin from it and throw it to you."],
  cast: [], at: function () { return []; }, /* the region: x from, to, y from, to (in the game the real one) */ BX: [352, 602, 196, 352], X: function (t, y) { var b = this.BX; return b[0] + (b[1] - b[0]) * S(t, 0.4, 1.85) + 11 * Math.sin(y * 0.085 + 1) + 0.12 * (y - (b[2] + b[3]) / 2); }, H: function (x) { return 0.4 + (1.45 * (x - this.BX[0])) / (this.BX[1] - this.BX[0]); },
  bk: function (c, t) { var me = this, B = this.B, b = this.BX; if (t <= 0.35) return; var shape = function (c) { var i, y; c.beginPath(); c.moveTo((b[0] - 90) * CK, (b[2] - 20) * CK); for (i = 0; i <= 14; i++) { y = b[2] - 20 + ((b[3] - b[2] + 40) * i) / 14; c.lineTo(me.X(t, y) * CK, y * CK); } c.lineTo((b[0] - 90) * CK, (b[3] + 20) * CK); c.closePath(); }; if (CMAP.cut) return CMAP.cut(RG, t < 1.95 ? shape : 0); if (!this.fa) return; c.save(); cpath(c, RG); c.clip(); if (t < 1.95) { shape(c); c.clip(); } c.drawImage(this.fa, B[0], B[1], B[2], B[3]); c.restore(); },
  fx: function (c, t) {
    var me = this, B = this.B, C = CMAP.cells, i, y, Q, up1 = S(t, 0.2, 0.5), P = []; fsky(c, B, 0.75 * abump(t, 0.1, 0.5, 1.6, 2.1)); if (up1 <= 0 || t > 2) return;
    /* the front stands only on the spaces of the region */
    for (y = this.BX[2]; y < this.BX[3]; y += 6.5) { var x = this.X(t, y), n = -1, m = 1e9; C.forEach(function (q, k) { var d = (q.p[0] - x) * (q.p[0] - x) + (q.p[1] - y) * (q.p[1] - y); if (d < m) { m = d; n = k; } }); P.push([x * CK, y * CK, RG.indexOf(n) >= 0]); }
    /* smoke and low flames behind it */
    Q = []; P.forEach(function (p, i) { if (p[2] && i % 2) Q.push([p[0] - 58 - 9 * KIT.rnd(i), p[1] - 24 - 10 * Math.sin(t * 5 + i), 15 * up1]); }); fmass(c, Q, 0.12, 0.72); P.forEach(function (p, i) { if (p[2]) fflame(c, p[0] - 27 - 9 * KIT.rnd(i + 3), p[1], 0.95, t, i + 5, 0.95 * up1); });
    /* the wave: high flames that lean forward */
    P.forEach(function (p) { if (p[2]) fglow(c, p[0] + 14, p[1], 40, "255,150,50", 0.35 * up1); }); [1, 2, 3].forEach(function (o) { P.forEach(function (p, i) { if (!p[2] || (o === 3 && i % 2)) return; c.save(); c.translate(p[0], p[1]); c.transform(1, 0, -0.26 - 0.1 * Math.sin(t * 9 + i), 1, 0, 0); fflame(c, 0, 0, 1.4, t * 1.3, i, (1.75 + 0.4 * Math.sin(t * 7 + i * 1.3)) * up1, 0, o); c.restore(); }); }); P.forEach(function (p, i) { if (p[2] && i % 2) { var v = (t * 2.2 + KIT.rnd(i)) % 1; eoval(c, p[0] + 16 + 38 * v, p[1] - 46 - 24 * v + 50 * v * v, 3.6 * (1 - v), 3.6 * (1 - v), i % 4 > 1 ? FF.y : FF.o); } });
  },
  st: function (c, t) { var me = this; scorch(c, t, 1, function (x) { return me.H(x) + 0.3; }); },
  v1: {
    T: 2.1, hit: 1.15, b: [400, 214, 128, 96], sco: RG, cast: [["fighter", "e", "s"]], at: function (t) { var u = S(t, 0.1, 0.72), w = Math.sin(u * 18) * (u < 1 ? 1 : 0), h = abump(t, 0.82, 0.88, 1.1, 1.4); return [F(28, 44 - 40 * u, -6 + 4 * u, -1, { y: -4 * Math.abs(w) - 12 * h, r: 3 * w + 13 * h })]; }, bk: function (c, t) { var p = cp(28, 4, 0), a = abump(t, 0.68, 0.8, 1.2, 1.6); if (a > 0) for (var i = 0; i < 6; i++) { var g = i * 1.047 + 0.4, A = [p, [p[0] + Math.cos(g + 0.2) * 26, p[1] + Math.sin(g + 0.2) * 17], [p[0] + Math.cos(g) * 50 * a, p[1] + Math.sin(g) * 34 * a]]; c.globalAlpha = a; KIT.trail(c, A, "#8c2c10", 9); KIT.trail(c, A, "#ff8a2a", 4.6); KIT.trail(c, A, FF.y, 1.8); } c.globalAlpha = 1; },
    fx: function (c, t) { var p = cp(28, 4, 0), v = S(t, 1.02, 1.7), a = abump(t, 0.76, 0.88, 1.02, 1.2); [-1, 1].forEach(function (s) { fflame(c, p[0] + s * 24, p[1] + 5, 0.9, t, s + 2, 1.7 * a); }); if (a > 0) { var h = [p[0] + 8, p[1] + 16 - 58 * a]; fline(c, fbend([p[0] + 20, p[1] + 14], [p[0] + 46, p[1] - 30 * a], h), 12); [-0.7, 0, 0.7].forEach(function (d) { fline(c, [h, [h[0] - 13 * Math.cos(d), h[1] + 13 * Math.sin(d)]], 5); }); } if (t > 0.92 && v < 1) { var q = v > 0 ? KIT.arcPos(v, p[0], p[1] - 44, p[0] - 175, p[1] - 90, 40) : [p[0], p[1] - 44 - 0 * a]; for (var i = 5; i > 0 && v > 0; i--) { var k = KIT.arcPos(Math.max(0, v - i * 0.04), p[0], p[1] - 44, p[0] - 175, p[1] - 90, 40); eoval(c, k[0], k[1], 7 - i, 7 - i, i % 2 ? FF.o : FF.r); } scoin(c, q[0], q[1], 10, Math.cos(v * 16)); } abnum(c, t, 1.02, p[0] + 44, p[1] - 40, "-1g"); },
    st: function (c, t) { scorch(c, t, 1); },
  },
});
/* ---------- Wall of Fire ---------- */
L.push({
  id: "spark-wall-of-fire", n: "Wall of Fire", k: 2, T: 2.2, hit: 0.95, b: [298, 204, 164, 123], vs: ["When you play it", "An enemy walks in"],
  w: ["Pillars of fire shoot up out of the ground, one after another, from the first space to the second. Then they sink together into one burning wall that stays.", "An enemy steps into the wall. It rears up and closes over them."],
  P: function () { var a = CMAP.cells[39].p, z = CMAP.cells[27].p, o = []; for (var i = 0; i <= 9; i++) o.push([(a[0] + ((z[0] - a[0]) * i) / 9) * CK, (a[1] + 4 + ((z[1] - a[1]) * i) / 9) * CK, i]); return o.reverse(); }, bare: [39, 40, 27], tt: function (i) { return 0.15 + i * 0.085; },
  cast: [], at: function () { return []; }, wall: function (c, t, hh) { var me = this; this.P().forEach(function (p) { var i = p[2], T0 = me.tt(i), g = hh ? 1 : S(t, T0 - 0.02, T0 + 0.06), h = hh ? hh(i) : akf(t, [T0, 0, T0 + 0.12, 2.9, T0 + 0.4, 2.3, T0 + 0.62, 1]); if (g <= 0) return; c.save(); c.globalAlpha = g; fitem(c, "firestone", p[0], p[1], 1.1, O()); c.restore(); fflame(c, p[0], p[1], (i % 2 ? 0.95 : 1.15) * (h > 1 ? 1 + 0.22 * Math.min(1, h - 1) : 1), t, i, h); }); },
  fx: function (c, t) { var me = this; this.P().forEach(function (p) { var T0 = me.tt(p[2]); fflash(c, t, T0, p[0], p[1] - 10, 48, 0.22); fspk(c, t, T0, p[0], p[1], 40, 5, 0.4); }); var q = this.P(), a = q[9], z = q[0]; femb(c, t, (a[0] + z[0]) / 2, (a[1] + z[1]) / 2, 190, 90, 14, abump(t, 0.6, 1, 1.7, 2.1)); },
  st: function (c, t) { this.wall(c, t); },
  v1: { T: 2, hit: 0.95, bare: [39, 40, 27], cast: [FO], at: function (t) { var u = S(t, 0.05, 0.62), w = Math.sin(u * 18) * (u < 1 ? 1 : 0), v = t - 0.98; if (v > 0) return [F(40, -18 - 0, -14, -1, abfall(v), { r: 1 - S(v, 0.5, 0.9) })]; return [F(40, 34 - 52 * u, 6 - 20 * u, -1, { y: -5 * Math.abs(w), r: 4 * w })]; }, H: function (t) { return function (i) { var d = Math.abs(i - 5); return 1 + Math.max(0, 1 - d / 3.4) * akf(t, [0.6, 0, 0.8, 2.6, 0.95, 1.1, 1.3, 0]); }; }, bk: function (c, t) { this.wall(c, t, this.H(t)); }, fx: function (c, t) { var p = cp(40, -18, -14), u = abump(t, 0.7, 0.88, 1, 1.2); [[-17, 6], [17, 6], [-6, 11], [8, 12]].forEach(function (q, i) { fflame(c, p[0] + q[0], p[1] + q[1], 1.15, t, i, 2.3 * u); }); fblast(c, t, 0.94, p[0], p[1] - 12, 38, 0.55); abnum(c, t, 0.98, p[0], p[1] - 52, "1"); }, st: null },
});
/* ---------- Fireball ---------- */
L.push({
  id: "spark-fireball", n: "Fireball", k: 2, T: 2.4, hit: 1.02, b: [268, 212, 180, 135], aft: { burn: [39] }, bare: [39],
  w: "The sky glows red. A furious ball of fire falls straight down, its shadow grows under it, and it crashes into the space. The blast throws units about in all the spaces around it.",
  cast: [FO, FO, ["wizard", "e", "s"], FO, FO], at: function (t) { var v = t - 0.96; return [F(39, -16, -2, 1, v > 0 ? fly(v, -1) : { r: -7 * S(t, 0.4, 0.6) }, { r: v > 0 ? 0 : 1 }), F(39, 14, 4, -1, v > 0 ? fly(v, 1, 90) : { r: -7 * S(t, 0.5, 0.7) }, { r: v > 0 ? 0 : 1 }), F(40, -8, 2, -1, abhurt(v - 0.14)), F(40, 12, 8, -1, v > 0.14 ? fly(v - 0.14, 1, 46) : {}, { r: v > 0.14 ? 0 : 1 }), F(38, 4, -12, 1, abhurt(v - 0.14))]; },
  bk: function (c, t) { var p = cp(39, 0, -6), u = S(t, 0.35, 0.96); fshow(this, c, t, [[[39], 0.96, 0.25]]); fburn(c, 39, t, 1.1); if (u > 0 && u < 1) eoval(c, p[0], p[1], 12 + 42 * u, 6 + 20 * u, "rgba(30,8,8," + (0.2 + 0.4 * u) + ")"); },
  fx: function (c, t) {
    var B = this.B, p = cp(39, 0, -6), u = S(t, 0.42, 0.96), i; fsky(c, B, akf(t, [0.05, 0, 0.45, 1, 0.98, 1, 1.5, 0]));
    if (u > 0 && u < 1) { var y = p[1] - 330 * (1 - u * u), Q = []; for (i = 9; i > 0; i--) Q.push([p[0] + 6 * Math.sin(t * 24 + i * 1.7), y - 24 * i, 32 - i * 2.9]); fmass(c, Q, 0.75, 1); fmass(c, [[p[0], y, 41]], 1, 1); c.save(); c.translate(p[0], y + 7); c.scale(1.5, 1.5); feyes(c, 0, -7, 1.35, 1, "#5a120a"); sfil(c, "M-12 4Q0 " + (0 - 3) + " 12 4Q9 " + (12 + 6 * u) + " 0 " + (13 + 6 * u) + "Q-9 " + (12 + 6 * u) + "-12 4Z", "#5a120a", 1.8); c.restore(); }
    fblast(c, t, 0.96, p[0], p[1], 92, 0.95); KIT.ring(c, t, 1, p[0], p[1], 250, "#ffb04a", 0.5, 9); [26, 38, 40].forEach(function (n) { var q = cp(n, 0, -4); fblast(c, t, 1.12, q[0], q[1], 30, 0.5); });
    [[39, -16, -30], [39, 16, -26], [40, 0, -24], [38, 4, -38]].forEach(function (q, i) { var z = cp(q[0], q[1], q[2]); abnum(c, t, 1.06 + i * 0.05, z[0], z[1], "1"); });
  },
  st: function (c, t) { fburn(c, 39, t, 1.1, 1); },
});
/* ---------- Firestorm ---------- */
var FW = [40, 27, 17, 28, 41];
L.push({
  id: "spark-firestorm", n: "Firestorm", k: 2, T: 2.8, hit: 1.2, b: [368, 200, 188, 141], vs: ["When you play it", "A unit moves"],
  w: ["A whirl of fire twists up out of the ground, taller than a castle, and tears through the whole region. In every space it leaves a small whirl behind that goes on turning.", "A unit moves within the region. The small whirl beside it jumps up and lashes out, your own units are not safe either."],
  M: function (t) { var u = S(t, 0.35, 2.05) * 5.999, n = Math.floor(u), K = [40, 27, 17, 28, 29, 41, 40], f = u - n; f = f * f * (3 - 2 * f); return mix2(cp(K[n], 0, 0), cp(K[n + 1], 0, 0), f); }, W0: { 40: 0.62, 27: 0.92, 17: 1.2, 28: 1.48, 29: 1.76, 41: 2.02 },
  cast: [], at: function () { return []; }, sm: function (c, t, hh) { var me = this; [27, 17, 28, 40, 29, 41].sort(function (a, b) { return CMAP.cells[a].p[1] - CMAP.cells[b].p[1]; }).forEach(function (n) { var p = cp(n, 15, 3), T0 = me.W0 ? me.W0[n] : 0, u = me.W0 ? akf(t, [T0, 0, T0 + 0.2, 1.3, T0 + 0.35, 1]) : 1, h = hh && hh[n] ? hh[n] : 1; eoval(c, p[0], p[1] + 1, 25 * Math.min(1, u), 9 * Math.min(1, u), "rgba(50,20,14,.6)"); ftwist(c, p[0], p[1], 44 * u * h, 32 * Math.min(1, u) * h, t + n, 1); }); },
  fx: function (c, t) { var p = this.M(t), g = up(t, 0.08, 0.4) * (1 - up(t, 2.05, 2.4)); fsky(c, this.B, 0.55 * abump(t, 0.1, 0.4, 2, 2.5)); this.sm(c, t); if (g > 0.03) { eoval(c, p[0], p[1], 46 * g, 17 * g, "rgba(40,10,8,.5)"); ftwist(c, p[0], p[1], 175 * g, 118 * g, t, 1); for (var i = 0; i < 9; i++) { var a = t * 9 + i * 0.7, r = (24 + 5 * i) * g, y = p[1] - (14 + 17 * i) * g; eoval(c, p[0] + Math.cos(a) * r, y + Math.sin(a) * r * 0.35, 4, 4, i % 2 ? FF.y : FF.o); } fspk(c, t, 0.1, p[0], p[1], 60, 8, 0.5); } },
  st: function (c, t) { if (t >= 2.8) this.sm(c, t); },
  v1: { T: 2, hit: 0.85, b: [380, 220, 140, 105], cast: [OW], W0: null, at: function (t) { var u = S(t, 0.1, 0.72), w = Math.sin(u * 20) * (u < 1 ? 1 : 0), v = t - 0.84; if (v > 0) return [F(28, -8, 1, 1, abfall(v), { r: 1 - S(v, 0.5, 0.9) })]; return [mixF(F(40, -8, 0, 1, { y: -5 * Math.abs(w), r: 4 * w }), F(28, -8, 1, 1), u)]; }, bk: null, fx: function (c, t) { var p = cp(28, -8, 1), a = cp(28, 15, 3), k = abump(t, 0.6, 0.74, 0.86, 1.1); this.sm(c, t, { 28: 1 + 1.1 * k }); if (k > 0) fline(c, fbend([a[0], a[1] - 56 * k], [p[0] + 6, p[1] - 118 * k], [p[0], p[1] - 14]), 15 * k); fblast(c, t, 0.82, p[0], p[1] - 12, 34, 0.5); abnum(c, t, 0.86, p[0], p[1] - 50, "1"); }, st: function (c, t) { if (t >= 2) this.sm(c, t); } },
});
function mixF(a, b, u) { return Object.assign({}, a, { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }); }
/* ---------- Ember Trap ---------- */
L.push({
  id: "spark-ember-trap", n: "Ember Trap", k: 1, T: 2.1, hit: 1.15, b: [272, 212, 132, 99], aft: { burn: [26] }, bare: [26], vs: ["When it triggers", "When you place it"],
  w: ["The ground glows. Red-hot chains whip out of it from all sides, wrap around the enemies and pull tight while the space goes up in flames. The enemies stay chained.", "A chain of embers curls up, glows once and sinks into the ground. Only you see it."],
  E: [[-14, -1], [2, -7], [15, 3]], cast: [FO, ["wizard", "e", "s"], FO],
  at: function (t) { return this.E.map(function (e, i) { var j = abump(t, 0.2, 0.28, 0.3, 0.42), g = abump(t, 0.72 + i * 0.05, 0.8 + i * 0.05, 0.9 + i * 0.05, 1.02 + i * 0.05), s = Math.sin(t * 34 + i) * abump(t, 0.95, 1.05, 1.5, 1.8); return F(26, e[0], e[1], i === 2 ? -1 : 1, { y: -9 * j + 5 * g, x: 2.6 * s, r: 5 * s, sx: 1 - 0.09 * g }); }); },
  A: [[-32, 4], [-20, -18], [24, -17], [35, 8]],
  bk: function (c, t) { var p = cp(26, 0, -4), a = abump(t, 0.05, 0.25, 0.7, 1); if (a > 0) fglow(c, p[0], p[1], 95 * a, "255,110,30", 0.8); fshow(this, c, t, [[[26], 0.95, 0.3]]); fburn(c, 26, t, 1.02); },
  st: function (c, t) {
    var me = this, hot = 1 - 0.75 * S(t, 1.45, 2), W = this.E.map(function (e, i) { var p = cp(26, e[0], e[1]); return [p[0], p[1] - 13]; }); [[0, 0], [1, 1], [2, 1], [3, 2]].forEach(function (q, k) { var a = cp(26, me.A[k][0], me.A[k][1]), w = W[q[1]], s = a[0] < w[0] ? -1 : 1, u = S(t, 0.3 + k * 0.04, 0.62 + k * 0.04), P = [], tight = up(t, 0.72, 0.9), e = [w[0] + s * 13, w[1] + 3], h = 74 * (1 - tight) + 3; if (u <= 0) return; for (var j = 0; j <= 20 * u; j++) { var v = j / 20, z = KIT.arcPos(v, a[0], a[1], e[0], e[1], h); P.push([z[0] + Math.sin(v * 9 + t * 20) * 7 * (1 - tight) * v, z[1]]); } fchain(c, P, hot); eoval(c, a[0], a[1] + 1, 8, 4, BA.o); eoval(c, a[0], a[1] + 1, 5.4, 2.4, mapMix("#6d2a1c", FF.o, hot)); });
    W.forEach(function (w, i) { var u = S(t, 0.6 + i * 0.04, 0.84 + i * 0.04); [2].forEach(function (d) { var P = []; for (var j = 0; j <= 14 * u; j++) { var a = 3.14 - (j / 14) * 3.14; P.push([w[0] + Math.cos(a) * 14, w[1] + d + Math.sin(a) * 5]); } if (P.length > 1) fchain(c, P, hot); }); }); fburn(c, 26, t, 1.02, 1);
  },
  fx: function (c, t) { this.A.forEach(function (a, k) { var p = cp(26, a[0], a[1]); fspk(c, t, 0.3 + k * 0.04, p[0], p[1], 26, 5, 0.35); }); var p = cp(26, 0, -2); fblast(c, t, 0.98, p[0], p[1] + 14, 30, 0.5); },
  v1: { T: 1.6, hit: 0.7, cast: [], bare: [26], at: function () { return []; }, fx: function (c, t) { var p = cp(26, 0, 0), u = S(t, 0.08, 0.5), d = up(t, 0.95, 1.3), P = [], hot = 0.35 + 0.65 * abump(t, 0.5, 0.65, 0.8, 1); for (var j = 0; j <= 44 * u; j++) { var a = j * 0.33, r = 40 - j * 0.66; P.push([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.5]); } fglow(c, p[0], p[1], 78 * hot * (1 - d) + 1, "255,120,30", 0.7); c.save(); c.globalAlpha = 1 - d; c.translate(0, 9 * d); if (P.length > 1) fchain(c, P, hot); c.restore(); cdust(c, t, 1.05, p[0], p[1], 7, 30, 0.45); } },
});
/* ---------- Rising Heat ---------- */
var S1 = [14, 5, 6, 13, 15, 26], S2 = S1.concat([0, 1, 4, 111, 145, 7, 16, 12, 25, 27, 38, 39, 40]);
L.push({
  id: "spark-rising-heat", n: "Rising Heat", k: 1, T: 2.4, hit: 0.95, b: [198, 72, 300, 225],
  w: "Your Storm Elemental swallows a flame, swells up and glows from within. Then it lets the heat burst out, and the line of its range jumps one space further. It glows like that for the turn.",
  cast: [["storm", "o", "m"]], G: function (t) { var a = abump(t, 0.42, 0.95, 1, 1.12), o = abump(t, 1.02, 1.12, 1.3, 1.6), s = Math.sin(t * 46) * abump(t, 0.7, 0.9, 1, 1.1); return F(14, 0, 2, 1, { y: -9 * a, x: 2 * s, sx: 1 + 0.42 * a - 0.12 * o, sy: 1 + 0.34 * a + 0.1 * o, r: 2 * s, k: { "k-bl": [-14 * a, -39, 0], "k-br": [14 * a, 40, 0] } }); }, at: function (t) { return [this.G(t)]; },
  bk: function (c, t) { this.o1 = this.o1 || fout(S1); this.o2 = this.o2 || fout(S2); var a = 1 - S(t, 1.05, 1.25), u = S(t, 1.1, 1.9), p = cp(14, 0, -10), g = akf(t, [0.4, 0, 0.95, 1, 1.2, 0.6]); if (a > 0) { c.save(); c.globalAlpha = a; sgRange(c, { out: this.o1, game: 1 }, O(), 1); c.restore(); } if (u > 0) { sgRange(c, { out: this.o2, game: 1 }, "#ff8a22", u); } c.globalAlpha = 1; fglow(c, p[0], p[1], 92 * g + 1, "255,130,40", 0.75); },
  fx: function (c, t) {
    var A = this.G(t), m = [A.x, A.y - 44], u = S(t, 0.05, 0.42), i; if (u < 1) { var q = KIT.arcPos(u, m[0] + 84, m[1] + 48, m[0] + 3, m[1] + 6, 34); fflame(c, q[0], q[1] + 12 * (1 - u), 1.35 * (1 - 0.55 * u * u), t, 1); } fflash(c, t, 0.41, m[0], m[1], 42, 0.25);
    var v = S(t, 1.04, 1.62), p = cp(14, 0, -9); if (v > 0 && v < 1) { var R = 250 * KIT.ez(v); c.save(); c.globalAlpha = 1 - v * v; [[FF.r, 17], [FF.o, 9], [FF.y, 4]].forEach(function (k) { c.beginPath(); c.ellipse(p[0], p[1], R, R * 0.72, 0, 0, 6.283); c.strokeStyle = k[0]; c.lineWidth = k[1] * (1 - 0.4 * v); c.stroke(); }); for (i = 0; i < 18; i++) { var a = i * 0.349; fflame(c, p[0] + Math.cos(a) * R, p[1] + Math.sin(a) * R * 0.72 + 5, 0.75 * (1 - 0.4 * v), t, i, 1); } c.restore(); } fflash(c, t, 1.03, p[0], p[1] - 20, 120, 0.3); fspk(c, t, 1.04, p[0], p[1] - 20, 130, 12, 0.7);
  },
  st: function (c, t) { var A = this.G(t), g = S(t, 0.45, 0.95); if (g <= 0) return; c.save(); c.globalAlpha = 0.95 * g; [[-34, -4], [31, 0], [2, 9]].forEach(function (q, i) { fflame(c, A.x + q[0], A.y + q[1], 0.55, t, i, 1); }); c.restore(); },
});
/* ---------- Kindle ---------- */
var KF = [5, 13, 14, 15, 26];
L.push({
  id: "spark-kindle", n: "Kindle", k: 1, T: 2.4, hit: 1.0, b: [212, 66, 224, 168], fire: KF,
  w: "All your fires turn golden. Sparks rise from every one of them and fly together over your capital into a small golden sun. It bursts into coins and two cards.",
  cast: [CAP], at: function (t) { var h = abump(t, 1.55, 1.6, 1.62, 1.75); return [F(0, 0, 5, 1, { sx: 1 + 0.04 * h, sy: 1 - 0.04 * h })]; }, Q: function (t) { return { g: akf(t, [0.08, 0, 0.35, 1, 1.5, 1, 2, 0]), h: 1 + 0.45 * abump(t, 0.1, 0.35, 0.5, 0.8) }; },
  bk: function (c, t) { var q = this.Q(t); KF.forEach(function (n) { fburn(c, n, t, -1, 0, q); }); },
  fx: function (c, t) {
    var K = cp(0, 8, -26), g = up(t, 0.55, 1.12) * (t < 1.22), i, j; KF.forEach(function (n, k) { for (j = 0; j < 4; j++) { var T0 = 0.3 + k * 0.05 + j * 0.09, v = S(t, T0, T0 + 0.55), f = FSPOT[j], p = CMAP.cells[n].p, a = [(p[0] + f[0]) * CK, (p[1] + f[1] - 12) * CK]; if (v <= 0 || v >= 1) continue; for (i = 4; i >= 0; i--) { var q = KIT.arcPos(Math.max(0, v * v - i * 0.035), a[0], a[1], K[0], K[1], 42 + 12 * j); eoval(c, q[0], q[1], 5.4 - i, 5.4 - i, i ? "#f6c22e" : "#fff6d0"); } } });
    if (g > 0) { KIT.orb(c, K[0], K[1], (17 + 2 * Math.sin(t * 40)) * g, "#ffd24a"); } fflash(c, t, 1.2, K[0], K[1], 95, 0.35); fspk(c, t, 1.2, K[0], K[1], 80, 10, 0.6);
    var C0 = cp(0, 0, 2); for (i = 0; i < 5; i++) { var v2 = S(t, 1.2 + i * 0.04, 1.62 + i * 0.05); if (v2 > 0 && v2 < 1) { var z = KIT.arcPos(v2, K[0], K[1], C0[0] + (i - 2) * 11, C0[1] - 12, 34); scoin(c, z[0] + Math.sin(v2 * 3.14) * (i - 2) * 9, z[1], 9, Math.cos(v2 * 13 + i)); } }
    [-1, 1].forEach(function (s) { var u = up(t, 1.2, 1.5), f = S(t, 1.8, 2.3), A = [K[0] + s * 44, K[1] + 8], q = [K[0] + (A[0] - K[0]) * u, K[1] + 8 * u + 3 * Math.sin(t * 5 + s)]; if (u <= 0) return; if (f > 0) { f = f * f; q = KIT.arcPos(f, A[0], A[1], K[0] + s * 26, K[1] + 330, 18); } fflame(c, q[0], q[1] + 26, 1.1, t, s + 2, 1.8 * abump(t, 1.22, 1.32, 1.4, 1.62), 0.5); scard(c, q[0], q[1], 1.35 * u, s * 6 + 12 * s * f, O(), Math.min(1, u * 2)); }); abnum(c, t, 1.6, C0[0], C0[1] - 14, "+5g");
  },
  st: function (c, t) { var q = this.Q(t); KF.forEach(function (n) { fburn(c, n, t, -1, 1, q); }); },
});
/* ---------- Blaze of Glory ---------- */
var CRK = [[[1, -8], [-4, 3], [3, 11], [-3, 22], [2, 36]], [[3, 11], [9, 17], [8, 28], [12, 36]], [[-4, 3], [-10, 10], [-8, 20], [-13, 32]], [[1, -28], [5, -37], [2, -46], [7, -56]]];
function wcrack(c, A, z, u, a) { CRK.forEach(function (P, i) { var v = S(u, i * 0.12, 0.6 + i * 0.12) * (P.length - 1), Q = P.slice(0, Math.floor(v) + 1); if (v <= 0) return; if (v % 1) Q.push(mix2(P[Math.floor(v)], P[Math.floor(v) + 1], v % 1)); Q = Q.map(function (p) { return abp(A, z, "", p[0], p[1]); }); if (Q.length < 2) return; c.save(); c.globalAlpha = a; KIT.trail(c, Q, "rgba(255,110,20,.55)", 9); KIT.trail(c, Q, "#ff8a22", 4.6); KIT.trail(c, Q, "#fffbe0", 2.2); c.restore(); }); }
L.push({
  id: "spark-blaze-of-glory", n: "Blaze of Glory", k: 3, T: 2.8, hit: 1.6, b: [292, 142, 128, 96], bare: [14], vs: ["When you play it", "The explosion"],
  w: ["Cracks of light run over the Wizard, brighter and brighter. They lift off the ground with glowing eyes and hang there, trembling, ready to burst. They stay like that until the explosion.", "The Wizard shrinks into one small white star. It goes dark and completely silent. Then a flash, a dome of fire, a shock wave that throws everyone away, and a mushroom cloud over the land."],
  cast: [["wizard", "o", "s"]], G: function (t) { var u = up(t, 1, 1.75), s = Math.sin(t * 52) * (0.5 + 1.1 * S(t, 0.4, 1.6)) * (t < 2.8), b = abump(t, 0.25, 0.5, 0.9, 1.2); return F(14, 0, 4, 1, { x: s * S(t, 0.15, 0.4), y: 8 * b - 40 * u - 3 * Math.sin(t * 4) * u, r: 8 * b * Math.sin(t * 9), k: { "k-staff": [-22 * u, 30, 5, 6 * u, -12 * u], "k-hand": [-46 * u, -12, 8, -4 * u, -8 * u] } }, { r: 1 - 0.4 * u }); }, at: function (t) { return [this.G(t)]; },
  bk: function (c, t) { var A = this.G(t), p = abp(A, AZ.s, "", 0, 0), g = S(t, 0.3, 1.7), i; fglow(c, p[0], p[1], 30 + 90 * g, "255,150,40", 0.95 * g); if (g > 0.1) for (i = 0; i < 8; i++) { var a = i * 0.785 + t * 0.7, r0 = 30, r1 = (46 + 14 * Math.sin(t * 17 + i * 2)) * g; if (r1 < r0) continue; KIT.trail(c, [[p[0] + Math.cos(a) * r0, p[1] + Math.sin(a) * r0], [p[0] + Math.cos(a) * r1 * 1.25, p[1] + Math.sin(a) * r1 * 1.25]], "rgba(255,214,120," + 0.75 * g + ")", 6); } },
  fx: function (c, t) { var A = this.G(t); femb(c, t, A.x, A.y + 6, 56, 100, 14, S(t, 0.5, 1)); fflash(c, t, 0.98, A.x, A.y - 20, 70, 0.3); KIT.ring(c, t, 1, A.x, A.y, 62, "#ffb04a", 0.5, 5); },
  st: function (c, t) { var A = this.G(t), q = cface(A, AZ.s, "wizard"), e = S(t, 1.15, 1.45); wcrack(c, A, AZ.s, S(t, 0.2, 1.3), 0.75 + 0.25 * Math.sin(t * 24)); if (e > 0) { fglow(c, q[0], q[1], 19 * e, "255,240,180", 0.95); [-1, 1].forEach(function (s) { eoval(c, q[0] + 1 + s * 4, q[1] - 0.5, 3.1 * e, 3.1 * e, "#ff8a22"); eoval(c, q[0] + 1 + s * 4, q[1] - 0.5, 2.1 * e, 2.1 * e, "#ffffff"); }); } },
  v1: {
    T: 4.6, hit: 2.1, b: [234, 172, 220, 165], bare: [39], cast: [["wizard", "o", "s"], FO, FO, ["fighter", "e", "s"], FO, OW, FO],
    G: function (t) { var u = up(t, 0.18, 0.6), s = Math.sin(t * 60) * 2; return F(39, 0, 2, 1, { x: s * (1 - u), y: -40 - 4 * u, sx: 1 - 0.97 * u, sy: 1 - 0.97 * u, r: 200 * u * u, k: { "k-staff": [-22, 30, 5, 6, -12], "k-hand": [-46, -12, 8, -4, -8] } }, { h: u >= 1, r: 0.6 * (1 - u) }); },
    at: function (t) { var v = t - 1.52, look = S(t, 0.5, 0.8); return [this.G(t)].concat([[39, -20, 0, 1, -1, 0.02], [39, 20, 4, -1, 1, 0.02], [40, -4, 2, -1, 1, 0.12], [38, 6, -12, 1, -1, 0.12], [26, 6, -6, 1, 0, 0.12], [27, 0, 10, -1, 0, 0.3]].map(function (q) { var w = v - q[5]; return F(q[0], q[1], q[2], q[3], w > 0 ? (q[4] ? fly(w, q[4], 120) : abhurt(w)) : { r: -6 * look }, { r: w > 0 && q[4] ? 0 : 1 }); })); },
    bk: function (c, t) { var p = cp(39, 0, 0), a = S(t, 1.55, 1.7) * (1 - S(t, 3.7, 4.5)), G = this.G(t), q = abp(G, AZ.s, "", 0, 0); if (t < 0.6) fglow(c, q[0], q[1], 95, "255,150,40", 0.9); if (a > 0) { c.save(); c.globalAlpha = a * 0.75; for (var i = 0; i < 9; i++) { var g = i * 0.698; eoval(c, p[0] + Math.cos(g) * 52, p[1] + Math.sin(g) * 28, 40, 22, "#33211f"); } eoval(c, p[0], p[1], 70, 36, "#33211f"); c.restore(); } },
    fx: function (c, t) {
      var B = this.B, p = cp(39, 0, 0), s = [p[0], p[1] - 44], d = S(t, 0.45, 0.85) * (t < 1.5), i, v = S(t, 1.5, 4.5); if (t < 0.5) wcrack(c, this.G(t), AZ.s, 1, 1);
      if (d > 0) { c.globalAlpha = 0.86 * d; c.fillStyle = "#0b0714"; c.fillRect(B[0], B[1], B[2], B[3]); c.globalAlpha = 1; }
      if (t > 0.4 && t < 1.5) { var r = akf(t, [0.4, 0, 0.6, 15, 0.8, 7, 1.3, 3.4, 1.42, 2, 1.5, 13]), k = 4.4 * r; KIT.orb(c, s[0], s[1], r, "#fff3c4"); [[k, 1.6], [1.6, k * 0.8]].forEach(function (q) { eoval(c, s[0], s[1], q[0], q[1], "#ffffff"); }); if (t < 1.15) for (i = 0; i < 8; i++) { var w = (t * 1.7 + i / 8) % 1, a = i * 2.4; eoval(c, s[0] + Math.cos(a) * 90 * (1 - w), s[1] + Math.sin(a) * 70 * (1 - w), 2.8 * w, 2.8 * w, "#ffd98a"); } }
      if (v <= 0 || v >= 1) return; var e = up(t, 1.5, 1.95), ri = up(t, 1.75, 3), h = 1.25 - 0.95 * S(t, 1.7, 3.5), al = 1 - S(t, 3.7, 4.45), Q = [];
      /* the wave over the ground */
      var g2 = S(t, 1.54, 2.5); if (g2 < 1) { var R = 330 * KIT.ez(g2); c.save(); c.globalAlpha = 1 - g2 * g2; [["#5a2a1a", 34], ["#c96a34", 25], ["#ffd9a0", 12]].forEach(function (q) { c.beginPath(); c.ellipse(p[0], p[1], R, R * 0.5, 0, 0, 6.283); c.strokeStyle = q[0]; c.lineWidth = q[1] * (1 - 0.55 * g2); c.stroke(); }); c.restore(); }
      /* skirt, stem and cap of the cloud */
      var cap = p[1] - 34 - 150 * ri, W = 34 + 62 * e + 20 * ri; for (i = 0; i < 11; i++) { var b = i * 0.571; Q.push([p[0] + Math.cos(b) * (50 + 62 * ri) * e, p[1] + 3 + Math.sin(b) * (17 + 15 * ri) * e, (24 + 6 * KIT.rnd(i)) * e * (1 - 0.35 * S(t, 3, 4.4))]); } Q.sort(function (a, b) { return a[1] - b[1]; }); fmass(c, Q, h - 0.45, al);
      Q = []; for (i = 0; i <= 8; i++) { var u = i / 8; Q.push([p[0] + 5 * Math.sin(i * 2 + t * 5), p[1] - 6 + (cap - p[1] + 14) * u, (27 - 12 * Math.sin(u * 3.14) * ri) * e]); } fmass(c, Q, h - 0.1, al);
      Q = []; for (i = 0; i < 9; i++) { b = i * 0.698 + 0.3; Q.push([p[0] + Math.cos(b) * W * 0.98, cap + 15 * ri + Math.sin(b) * W * 0.24, (24 + 5 * KIT.rnd(i + 4)) * e]); } fmass(c, Q, h - 0.3, al); Q = []; [[-0.62, -6, 30], [0.62, -7, 31], [-0.32, -27, 33], [0.34, -28, 32], [0, -40, 34], [0, -10, 40]].forEach(function (q, j) { Q.push([p[0] + q[0] * W, cap + q[1] * e + 2.5 * Math.sin(t * 6 + j), q[2] * e]); }); fmass(c, Q, h, al);
      fspk(c, t, 1.52, s[0], s[1], 260, 20, 1.3); femb(c, t, p[0], p[1] - 10, 240, 170, 18, abump(t, 2.2, 2.7, 3.7, 4.4));
      var w2 = 1 - S(t, 1.5, 1.95); if (w2 > 0) { c.globalAlpha = Math.min(1, w2 * 1.5); c.fillStyle = "#fffdf0"; c.fillRect(B[0], B[1], B[2], B[3]); c.globalAlpha = 1; } [[39, -44, "5"], [40, -30, "2"], [38, -34, "2"], [26, -34, "2"]].forEach(function (q, j) { var z = cp(q[0], 0, q[1]); abnum(c, t, 2 + j * 0.05, z[0], z[1], q[2]); });
    },
  },
});
/* ---------- Volcanic Fumes ---------- */
function gas(c, t, n, a, t0) { var p = cp(n, 0, 0); if (a <= 0) return; for (var i = 0; i < 7; i++) { var u = up(t, t0 + i * 0.05, t0 + 0.4 + i * 0.05), g = i * 0.9 + n, r = (i ? 15 + 5 * KIT.rnd(i + n) : 20) * u, x = p[0] + (i ? Math.cos(g) * 40 * u : 0) + 4 * Math.sin(t * 3 + i), y = p[1] + (i ? Math.sin(g) * 22 * u : 0) - 4; c.globalAlpha = 0.72 * a; eoval(c, x, y, r + 1.8, r * 0.7 + 1.8, "#6c6a18"); eoval(c, x, y, r, r * 0.7, "#c9c23a"); eoval(c, x - r * 0.2, y - r * 0.2, r * 0.55, r * 0.34, "#ece77a"); } c.globalAlpha = 1; }
L.push({
  id: "spark-volcanic-fumes", n: "Volcanic Fumes", k: 2, T: 2.6, hit: 1.2, b: [268, 212, 180, 135], fire: [26], aft: { burn: [39, 40] }, bare: [39, 40], vs: ["When they trigger", "When you place them"],
  w: ["Next to a burning space, yellow fumes creep out of the cracks around the enemies. A spark jumps over and runs along the gas like a fuse. One space blows up, and right after it the second one.", "The ground cracks open in two places, a little yellow steam hisses out, and the cracks close again. Only you see it."],
  B1: 1.12, B2: 1.6, cast: [FO, ["wizard", "e", "s"], FO, FO], at: function (t) { var a = t - 1.13, b = t - 1.61, s = abump(t, 0.4, 0.5, 0.9, 1.05); return [F(39, -13, -3, 1, a > 0 ? fly(a, -1) : { r: 9 * s * Math.sin(t * 9) }, { r: a > 0 ? 0 : 1 }), F(39, 9, 2, -1, a > 0 ? abhurt(a) : { r: 8 * s * Math.sin(t * 8) }), F(40, -8, 0, -1, b > 0 ? fly(b, -1, 60) : { r: -8 * S(t, 1.15, 1.3) }, { r: b > 0 ? 0 : 1 }), F(40, 12, 5, -1, b > 0 ? fly(b, 1) : { r: -8 * S(t, 1.15, 1.3) }, { r: b > 0 ? 0 : 1 })]; },
  K: function () { return [cp(26, 14, -2), cp(26, 14, 24), cp(39, -8, -14), cp(39, 0, 0)]; },
  bk: function (c, t) { fshow(this, c, t, [[[39], this.B1, 0.25], [[40], this.B2, 0.25]]); fburn(c, 26, t, -1); fburn(c, 39, t, this.B1 + 0.12); fburn(c, 40, t, this.B2 + 0.12); gas(c, t, 39, 1 - S(t, this.B1, this.B1 + 0.05), 0.08); gas(c, t, 40, 1 - S(t, this.B2, this.B2 + 0.05), 0.3); },
  fx: function (c, t) {
    var K = this.K(), run = function (P, a, b) { var u = S(t, a, b); if (u <= 0 || u >= 1) return; var at = function (v) { v = Math.max(0, v) * (P.length - 1); var n = Math.min(P.length - 2, Math.floor(v)); return mix2(P[n], P[n + 1], v - n); }, Q = []; for (var i = 7; i >= 0; i--) Q.push(at(u - i * 0.04)); fline(c, Q.reverse(), 9, 1); KIT.orb(c, Q[0][0], Q[0][1], 10 + 2 * Math.sin(t * 60), "#ffd24a"); for (i = 0; i < 4; i++) { var a2 = t * 30 + i * 1.57; eoval(c, Q[0][0] + Math.cos(a2) * 14, Q[0][1] + Math.sin(a2) * 11, 2.6, 2.6, FF.y); } };
    run(K, 0.66, 1.12); run([cp(39, 0, 0), cp(39, 20, -8), cp(40, -18, 6), cp(40, 0, 0)], 1.22, 1.6); [[39, this.B1], [40, this.B2]].forEach(function (q) { var p = cp(q[0], 0, -4); fblast(c, t, q[1], p[0], p[1], 66, 0.8); abnum(c, t, q[1] + 0.08, p[0], p[1] - 46, "1"); });
  },
  st: function (c, t) { fburn(c, 26, t, -1, 1); fburn(c, 39, t, this.B1 + 0.12, 1); fburn(c, 40, t, this.B2 + 0.12, 1); },
  v1: { T: 1.7, hit: 0.75, bare: [39, 40], cast: [], at: function () { return []; }, fx: function (c, t) { [39, 40].forEach(function (n, k) { var p = cp(n, 0, 0), s = t - k * 0.15, u = up(s, 0.08, 0.3) * (1 - up(s, 1.05, 1.35)), i; if (u <= 0) return; for (i = 0; i < 4; i++) { var a = i * 1.57 + 0.5 + k, A = [p, [p[0] + Math.cos(a + 0.35) * 20 * u, p[1] + Math.sin(a + 0.35) * 12 * u], [p[0] + Math.cos(a) * 42 * u, p[1] + Math.sin(a) * 24 * u]]; KIT.trail(c, A, BA.o, 9 * u); KIT.trail(c, A, "#c9c23a", 4.4 * u); } for (i = 0; i < 5; i++) { var v = (s * 1.5 + i / 5) % 1, r = 5 + 11 * v, y = p[1] - 62 * v, x = p[0] + 9 * Math.sin(v * 6 + i); c.globalAlpha = (1 - v) * abump(s, 0.25, 0.4, 0.95, 1.15); eoval(c, x, y, r + 1.6, r + 1.6, "#6c6a18"); eoval(c, x, y, r, r, "#d8d154"); } c.globalAlpha = 1; }); } },
});
/* ---------- Smouldering Ruins ---------- */
function fban(c, x, y, r, t, lit, z) { c.save(); c.translate(x, y); c.rotate(r); c.scale(z, z); var o = O(), w = function (k) { return 3 * Math.sin(t * 9 + k); }; KIT.trail(c, [[0, 0], [0, -78]], BA.o, 7); KIT.trail(c, [[0, 0], [0, -78]], "#8a5a30", 3.8); sfil(c, "M1-76C12 " + (-80 + w(0)).toFixed(1) + " 24 " + (-72 + w(1)).toFixed(1) + " 38 " + (-77 + w(2)).toFixed(1) + "L36 " + (-59 + w(2)).toFixed(1) + "L39 " + (-44 + w(2)).toFixed(1) + "C26 " + (-40 + w(1)).toFixed(1) + " 12 " + (-48 + w(0)).toFixed(1) + " 1-43Z", o, 2.6); sfil(c, "M14-67C13-59 9-58 11-51C16-46 25-47 27-53C28-60 21-61 21-69C18-68 17-64 17-61C15-62 14-64 14-67Z", "#ffe48a", 0); sfil(c, "M-5-78L0-90L5-78Z", "#d6dbe2", 2.2); c.restore(); if (lit > 0) [[35, -46, 0.55], [21, -42, 0.42], [37, -62, 0.42]].forEach(function (q, i) { var C = Math.cos(r), N = Math.sin(r); fflame(c, x + (q[0] * C - q[1] * N) * z, y + (q[0] * N + q[1] * C) * z, q[2] * lit * z, t, i); }); }
L.push({
  id: "spark-smouldering-ruins", n: "Smouldering Ruins", k: 2, T: 2.8, hit: 1.1, b: [268, 216, 176, 132], own: [39, 40], aft: { burn: [39, 40], own: [] }, bare: [39, 40],
  w: "Your unit rams a burning banner into the captured ground. Fire runs out of it in all directions, the houses fall in and smoulder. Then the next captured space follows.",
  cast: [OW, OW], TT: [0.42, 1.2], P: [[39, -9, 2], [40, -4, 4]], H: [[39, 21, -9], [40, 24, -7]],
  at: function (t) { var me = this; return this.P.map(function (q, i) { var a = me.TT[i], l = abump(t, a - 0.32, a - 0.1, a - 0.06, a), d = abump(t, a - 0.02, a + 0.04, a + 0.18, a + 0.4); return F(q[0], q[1] - 11, q[2] + 2, 1, { y: -15 * l + 5 * d, r: -8 * l + 11 * d, k: { "k-spear": [0, 28, 6, 0, 0, 0.001] } }); }); },
  hs: function (c, t) { var me = this; this.H.forEach(function (h, i) { var p = cp(h[0], h[1], h[2] - 4), a = me.TT[i] + 0.3, f = S(t, a, a + 0.38); f = f * f; if (f < 1) fitem(c, "house", p[0] + (f > 0 ? Math.sin(t * 70) * 1.6 : 0), p[1], 1, "#c9c2b6", 0.35 * f, 1 - 0.75 * f); if (f >= 0.75) fitem(c, "ruin", p[0], p[1], 0.95 * S(f, 0.7, 1) + 0.02, O()); if (f > 0) fflame(c, p[0] + 3, p[1] - 3, 0.75, t, i, akf(t, [a - 0.05, 0, a + 0.12, 2.2, a + 0.5, 0.75])); }); },
  bk: function (c, t) { var me = this; fshow(this, c, t, [[[39], this.TT[0], 0.45, 333, 326], [[40], this.TT[1], 0.45, 385, 311]]); fburn(c, 39, t, this.TT[0] + 0.15); fburn(c, 40, t, this.TT[1] + 0.15); this.hs(c, t); },
  fx: function (c, t) { var me = this; this.P.forEach(function (q, i) { var p = cp(q[0], q[1] + 2, q[2] + 1), a = me.TT[i], h = cp(me.H[i][0], me.H[i][1], me.H[i][2] - 4); fflash(c, t, a, p[0], p[1], 60, 0.25); KIT.ring(c, t, a, p[0], p[1], 92, "#ff9d2a", 0.45, 9); for (var j = 0; j < 9; j++) { var g = j * 0.698, v = S(t, a, a + 0.4); if (v > 0 && v < 1) fflame(c, p[0] + Math.cos(g) * 80 * v, p[1] + Math.sin(g) * 50 * v, 0.8 * (1 - v * 0.6), t, j, 1.4); } cdust(c, t, a + 0.6, h[0], h[1], 7, 30, 0.5); fspk(c, t, a + 0.55, h[0], h[1] - 8, 40, 7, 0.5); }); },
  st: function (c, t) { var me = this; this.P.forEach(function (q, i) { var p = cp(q[0], q[1] + 2, q[2] + 1), a = me.TT[i], l = abump(t, a - 0.32, a - 0.1, a - 0.06, a), w = 1 - S(t, a - 0.06, a), s = Math.sin(t * 40) * abump(t, a, a + 0.03, a + 0.08, a + 0.3); fban(c, p[0], p[1] - 24 * l - 12 * w, 0.05 * s - 0.12 * w + 0.16 * l, t, 1, 0.86); }); fburn(c, 39, t, this.TT[0] + 0.15, 1); fburn(c, 40, t, this.TT[1] + 0.15, 1); },
});
/* ---------- Backflash ---------- */
L.push({
  id: "spark-backflash", n: "Backflash", k: 1, T: 2.4, hit: 0.98, b: [230, 196, 224, 168], fire: [26, 27],
  w: "Your fires duck low for a moment. Then a ring of wild fire bursts out of each of them and rolls over the enemies in the spaces beside it. Who stands beside two fires is hit twice.",
  Z: [[26, 0.62], [27, 0.92]], R: function (t, i) { return 142 * Math.pow(S(t, this.Z[i][1], this.Z[i][1] + 0.55), 0.8); }, D: function (i, x, y) { var p = cp(this.Z[i][0], 0, -9), d = Math.hypot(x - p[0], (y - p[1]) / 0.78) / 142; return this.Z[i][1] + 0.55 * Math.pow(Math.min(1, d), 1.25); },
  E: [[25, -8, 0, 1, 0], [25, 10, -4, 1, 1], [39, -8, -1, 1, 1], [39, 11, 3, -1, 0], [40, -4, 2, 1, 0]], cast: [FO, ["wizard", "e", "s"], FO, FO, FO],
  at: function (t) { var me = this; return this.E.map(function (e, k) { var p = cp(e[0], e[1], e[2]), a = t - me.D(0, p[0], p[1]), b = k === 4 ? t - me.D(1, p[0], p[1]) : -1; if (b > 0) return F(e[0], e[1], e[2], e[3], abfall(b), { r: 1 - S(b, 0.6, 1) }); return F(e[0], e[1], e[2], e[3], a <= 0 ? { r: -5 * e[3] * S(t, 0.45, 0.6) } : e[4] ? abfall(a) : abhurt(a), { r: e[4] ? 1 - S(a, 0.6, 1) : 1 }); }); },
  Q: function (t, i) { var a = this.Z[i][1]; return { h: akf(t, [0.1, 1, a - 0.2, 0.35, a - 0.04, 0.28, a + 0.08, 2.4, a + 0.45, 1]) }; },
  bk: function (c, t) { fburn(c, 27, t, -1, 0, this.Q(t, 1)); fburn(c, 26, t, -1, 0, this.Q(t, 0)); },
  fx: function (c, t) {
    var me = this; [1, 0].forEach(function (i) { var p = cp(me.Z[i][0], 0, -9), a = me.Z[i][1], k = S(t, a, a + 0.55); fflash(c, t, a, p[0], p[1], 120, 0.3); fspk(c, t, a, p[0], p[1], 130, 11, 0.7); fring(c, p[0], p[1], me.R(t, i), k, t, 22); });
    [[25, 1, -2, 0], [39, 1, 1, 0], [40, -4, 2, 0], [40, -4, 2, 1]].forEach(function (q) { var p = cp(q[0], q[1], q[2]), a = me.D(q[3], p[0], p[1]); fblast(c, t, a, p[0], p[1] - 10, 27, 0.45); abnum(c, t, a + 0.05, p[0] + 9 * q[3], p[1] - 46, "1"); });
  },
  st: function (c, t) { fburn(c, 27, t, -1, 1, this.Q(t, 1)); fburn(c, 26, t, -1, 1, this.Q(t, 0)); },
});
/* ---------- Napalm ---------- */
L.push({
  id: "spark-napalm", n: "Napalm", k: 1, T: 2.5, hit: 0.94, b: [270, 234, 140, 105], aft: { burn: [39] }, bare: [39],
  w: "In the middle of the battle, your units throw clay pots of burning oil at the enemies. The first one breaks, sticky fire splashes everywhere and clings to them. Then the second one.",
  cast: [OW, OW, FO, ["wizard", "e", "s"], FO], U: [[-27, -9, 0.42, 0.86, 7, -4], [-23, 4, 0.92, 1.36, 19, 2]],
  at: function (t) {
    var a = t - 0.88, b = t - 1.38; return this.U.map(function (u) { var w = abump(t, u[2] - 0.3, u[2] - 0.08, u[2] - 0.05, u[2] + 0.03), h = abump(t, u[2] - 0.02, u[2] + 0.06, u[2] + 0.18, u[2] + 0.45); return F(39, u[0], u[1], 1, { r: -17 * w + 21 * h, y: 5 * w, k: { "k-spear": [0, 28, 6, 0, 0, 0.001] } }); }).concat([F(39, 4, -1, -1, a > 0 ? abfall(a) : {}, { r: 1 - S(a, 0.5, 0.9) }), F(39, 15, -7, -1, b > 0 ? abhurt(b) : a > 0 ? abhurt(a) : {}), F(39, 24, 4, -1, b > 0 ? abfall(b) : a > 0 ? abhurt(a) : {}, { r: b > 0 ? 1 - S(b, 0.5, 0.9) : 1 })]);
  },
  bk: function (c, t) { fshow(this, c, t, [[[39], 1.5, 0.35]]); fburn(c, 39, t, 1.55); var a = 1 - S(t, 1.75, 2.1); this.U.forEach(function (u, k) { var p = cp(39, u[4], u[5]), g = up(t, u[3], u[3] + 0.18); if (g <= 0 || a <= 0) return; c.save(); c.globalAlpha = a; [[BA.o, 3], [FF.r, 0], [FF.o, -8], [FF.y, -18]].forEach(function (q) { c.beginPath(); for (var i = 0; i <= 28; i++) { var w = i * 0.2244, R = Math.max(1, 40 + 11 * Math.sin(w * 6 + k * 2) + 3 * Math.sin(t * 9 + i) + q[1]) * g; c[i ? "lineTo" : "moveTo"](p[0] + Math.cos(w) * R, p[1] + Math.sin(w) * R * 0.48); } c.closePath(); c.fillStyle = q[0]; c.fill(); }); c.restore(); }); },
  /* the pots, the splash, and the fire that clings to the enemies */
  fx: function (c, t) {
    var A = this.at(t), me = this; this.U.forEach(function (u, k) { var o = cp(39, u[0], u[1]), h = [o[0] + 21, o[1] - 21], e = cp(39, u[4], u[5] - 5), w = abump(t, u[2] - 0.3, u[2] - 0.08, u[2] - 0.05, u[2] + 0.03), v = S(t, u[2], u[3]), i; if (t < u[2]) fpot(c, h[0] - 30 * w, h[1] - 20 * w, -0.6 * w, 0.82 * S(t, 0.02, 0.12), t); else if (v < 1) { var q = KIT.arcPos(v, h[0], h[1] - 14, e[0], e[1], 52); fpot(c, q[0], q[1], v * 8, 0.85, t); }
      fblast(c, t, u[3], e[0], e[1] + 8, 36, 0.55); for (i = 0; i < 6; i++) { var g = S(t, u[3], u[3] + 0.45), a = i * 1.047 + k; if (g > 0 && g < 1) { c.save(); c.translate(e[0] + Math.cos(a) * 46 * g, e[1] - 8 + Math.sin(a) * 30 * g + 46 * g * g - 24 * g); c.rotate(a + g * 9); c.scale(1 - 0.5 * g, 1 - 0.5 * g); sfil(c, "M-7-4L5-6L7 4L-4 6Z", "#b5673a", 2.2); c.restore(); } }
      [[0, 0], [20, -11], [-19, 4], [10, 12]].forEach(function (d, i) { var s = akf(t, [u[3] + 0.03 * i, 0, u[3] + 0.12 + 0.03 * i, 1.5, u[3] + 0.5, 1, 1.75, 1, 2.05, 0]); fflame(c, e[0] + d[0], e[1] + 10 + d[1], 0.8, t, i + k * 4, s); }); abnum(c, t, u[3] + 0.06, e[0] + 4, e[1] - 48, "1"); });
    [2, 3, 4].forEach(function (i) { var a = i === 4 ? 1.38 : 0.88, f = A[i], g = abump(t, a + 0.05, a + 0.15, 1.8, 2.15); if (f.P.o !== undefined && f.P.o < 0.4) return; [[-7, 4], [6, -8]].forEach(function (d, j) { var q = abp(f, AZ.s, "", d[0], d[1] + 8); fflame(c, q[0], q[1], 0.5, t, i + j, 1.1 * g); }); });
  },
  st: function (c, t) { fburn(c, 39, t, 1.55, 1); },
});
CARDS.spark = { n: "Spark", style: "ember", home: "ember", vibe: "Living fire, furious and proud: a short breath in, then full force. For a moment the flames take a shape (a face, a wave, a ring, a whirl, a chain), then they are fire again.", list: L };
})();
