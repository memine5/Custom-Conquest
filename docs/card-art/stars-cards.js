/* ===== Nebula: the ground becomes night sky, and glowing threads run between the stars by themselves. Calm, vast and exact ===== */
(function () {
var S = KIT.seg, up = fseg, L = [], CAP = ["cap1", "o", "c", { nr: 1 }], OW = function () { return CARDS.stars.own; }, TAU = 6.283;
var F = function (n, x, y, f, Q, X) { var p = cp(n, x, y); return abf(p[0], p[1], f, Q || {}, X); }, dim = function (c, C, t, A, B, a) { aqdim(c, C.B, a * up(t, A, A + 0.6) * (1 - up(t, B, B + 0.6)), "14,10,44"); };
var mrg = function (a, b) { return Object.assign({}, a, b, { k: Object.assign({}, a.k || {}, b.k || {}) }); }, idle = function (t, i) { return { y: -0.8 * Math.sin(t * 2.4 + i * 2) }; };
/* a figure with a second look below it: the first one fades away above */
var two = function (n, x, y, f, P, s, X) { return [F(n, x, y, f, P, Object.assign({}, X, { h: s <= 0 || (X || {}).h })), F(n, x, y, f, Object.assign({}, P, { o: (P.o === undefined ? 1 : P.o) * (1 - s) }), { h: s >= 1 || (X || {}).h, r: s > 0 ? 0 : 1 })]; };
/* in the game: the real ground with the new star on it opens, the drawn star is exactly above it */
var lay = function (C, c, t, L) { if (cgame()) fshow(C, c, t, L); }, far0 = function (p) { return chsp(0) ? null : [p[0], p[1] - 150]; };
var P3 = [[7, -9], [22, 3], [3, 11]], ZM = AZ.m;
/* walks in from the right: place and how fast it still is */
var walk = function (t, q, i, A, T) { var u = S(t, A + 0.12 * i, T + 0.12 * i), e = 1 - (1 - u) * (1 - u); return [q[0] + 72 * (1 - e), 1 - e]; };
/* ---------- Constellation Lore ---------- */
var HOME0 = [0, 1, 4, 5, 6, 12, 13, 14, 15, 26], LS0 = [[5, "white", 2.5], [14, "red", 2.85], [13, "nebula", 3.2]], LK0 = [[5, 14], [14, 13], [13, 5]];
L.push({
  id: "stars-constellation-lore", n: "Constellation Lore", k: 3, T: 6.2, hit: 4, b: [196, 58, 232, 174], pre: 1, bare: [5, 13, 14], clear: [[318, 150, 40]],
  w: "Your whole homeland turns into night sky, starting at the capital. The circles and lines of an old star map draw themselves over it. Your three stars light up one after another, and a thread of light runs from each to the next. The spaces they share begin to glow, then the land comes back and the constellation stays.",
  HOME: HOME0, LS: LS0, LK: LK0, cast: [CAP], at: function () { return [F(0, 0, 0)]; },
  bk: function (c, t) {
    var a = 1 - up(t, 4.7, 5.7), m = cp(0, 0, 0), q = cabs(318, 160), g = up(t, 3.7, 4.5), TR = this.LS.map(function (s) { return s[0]; }); dim(c, this, t, 0.1, 4.7, 0.45); nqsky(this, c, t, { x: m[0], y: m[1], r: 390, c: this.HOME.filter(chsp) }, KIT.ez(S(t, 0.2, 1.8)), { a: a });
    if (a > 0) { c.save(); cpath(c, this.HOME.filter(chsp)); c.clip(); nqchart(c, q[0], q[1], 196, S(t, 1.2, 3), { a: a, w: 4, f: 0.66, rot: 0.5 * (1 - KIT.ez(S(t, 1.2, 3.4))) }); c.restore(); }
    if (this.LK.length) nqglow(c, TR, 0.75 * g, "rgba(255,238,176,.42)"); if (g > 0 && this.LK.length) { c.save(); cpath(c, TR); c.globalAlpha *= g; c.lineWidth = 4; c.strokeStyle = "rgba(255,238,176,.8)"; c.stroke(); c.restore(); }
    nqlink(c, this.LK, S(t, 2.95, 4.1), { g: 1 });
    this.LS.slice().sort(function (a, b) { return CMAP.cells[a[0]].p[1] - CMAP.cells[b[0]].p[1]; }).forEach(function (s) { var p = nqspot(s[0]), v = abump(t, s[2] - 0.35, s[2], s[2] + 0.4, s[2] + 1.2); nqset(c, s[0], s[1], OW(), 1); if (v > 0) nqstar(c, p[0], p[1], NQZ * (1 + 0.9 * v), s[1], { g: v }); });
  },
  fx: function (c, t) { this.LS.forEach(function (s) { var p = nqspot(s[0]); nqflash(c, t, s[2] - 0.1, p[0], p[1], 78, NQM[s[1]], 0.6); }); },
});
/* ---------- Red Supergiant ---------- */
L.push({
  id: "stars-red-supergiant", n: "Red Supergiant", k: 1, T: 4.6, hit: 2.35, b: [330, 178, 160, 120], own: [27], bare: [27],
  w: "The ground becomes sky, and deep inside something glows red. A huge red star rises slowly out of it and fills the whole space with warm light. The skin of your units glows like embers and grows hard. Then the star shrinks down onto its plate.",
  cast: [["nqemberfoot", "o", "m"], ["foot", "o", "m"], ["nqemberfoot", "o", "m"], ["foot", "o", "m"], ["nqemberfoot", "o", "m"], ["foot", "o", "m"]],
  at: function (t) { var R = []; P3.forEach(function (q, i) { var s = up(t, 1.7 + 0.15 * i, 2.5 + 0.15 * i), v = abump(t, 2.2 + 0.15 * i, 2.5 + 0.15 * i, 2.9, 3.4); R = R.concat(two(27, q[0], q[1], 1, mrg(idle(t, i), craise("foot", v, t)), s * 0.98)); }); return R; },
  bk: function (c, t) { lay(this, c, t, [[[27], 3.45, 0.2]]); var m = cp(27, 0, -6), w = abump(t, 1, 1.9, 2.9, 3.6); dim(c, this, t, 0.1, 3.1, 0.34); nqplace(this, c, t, 0.1, 2.9, 27, "red", OW(), { z: 4.2, h: 64, d: 1.35, r: 88, x: 18, gc: "255,110,60" }); if (w > 0) { nqglow(c, [27], 0.4 * w, "rgba(255,120,60,.8)"); fglow(c, m[0], m[1], 190, "255,110,50", 0.45 * w); } },
  fx: function (c, t) { P3.forEach(function (q, i) { var p = cp(27, q[0], q[1]), T = 2.4 + 0.15 * i; fglow(c, p[0], p[1] - 26, 48, "255,130,60", 0.6 * abump(t, 1.7, T, T + 0.4, T + 1.1)); KIT.ring(c, t, T, p[0], p[1] - 24, 44, "#ffb07a", 0.5, 5); }); },
});
/* ---------- White Dwarf ---------- */
var WT = [1.35, 1.85, 2.35], wtip = function (R, i) { return cgame() ? [R[i].x + 12, R[i].y - 62] : abp(R[i], ZM, "k-spear", 28, -47); };
L.push({
  id: "stars-white-dwarf", n: "White Dwarf", k: 1, T: 4.4, hit: 1.95, b: [330, 178, 160, 120], own: [27], bare: [27],
  w: "The ground becomes sky, and a small white star shoots out of it like a spark. It jumps from spear to spear, and each tip it touches flashes, bright and sharp. After the last one it leaps onto its plate.",
  cast: [["foot", "o", "m"], ["foot", "o", "m"], ["foot", "o", "m"]],
  at: function (t) { return P3.map(function (q, i) { var v = abump(t, WT[i] - 0.35, WT[i], WT[i] + 0.25, WT[i] + 0.8); return F(27, q[0], q[1], 1, mrg(idle(t, i), v > 0 ? { y: -2 * v, k: { "k-spear": [-8 * v, 28, 6, 0, -9 * v] } } : {})); }); },
  bk: function (c, t) { lay(this, c, t, [[[27], 3.1, 0.2]]); dim(c, this, t, 0.1, 3.1, 0.34); nqplace(this, c, t, 0.1, 2.55, 27, "white", OW(), { no: 1 }); },
  fx: function (c, t) {
    var R = this.at(t), f = nqfoot(27), W = [[0.7, [f[0] + 26, f[1] + 6]], [WT[0], wtip(R, 0)], [WT[1], wtip(R, 1)], [WT[2], wtip(R, 2)], [3.08, nqspot(27)]], i;
    for (i = 0; i < 4; i++) if (t >= W[i][0] && t < W[i + 1][0]) { var pos = function (u) { u = Math.max(0, u); var p = mix2(W[i][1], W[i + 1][1], u); p[1] -= 170 * u * (1 - u); return p; }, u = (t - W[i][0]) / (W[i + 1][0] - W[i][0]), P = [], j; for (j = 0; j < 8; j++) P.push(pos(u - 0.045 * j)); c.save(); c.globalAlpha = 0.5; KIT.trail(c, P, "#9fb8ff", 13); c.restore(); KIT.trail(c, P, NQ.w, 5); fglow(c, P[0][0], P[0][1], 40, "225,235,255", 1); nqstar(c, P[0][0], P[0][1], 1.75, "white", { r: t * 7 }); }
    WT.forEach(function (T, i) { var p = wtip(R, i); nqflash(c, t, T - 0.02, p[0], p[1], 48, "#cfdcff", 0.45); });
  },
  st: function (c, t) { var R = this.at(t); WT.forEach(function (T, i) { var u = S(t, T, T + 0.25), p = wtip(R, i); if (u > 0) { fglow(c, p[0], p[1], 20, "235,240,255", 0.8 * u); nqtw(c, p[0], p[1], 15 * u, MAPINK); nqtw(c, p[0], p[1], 12 * u, NQ.w); } }); },
});
/* ---------- Brown Dwarf ---------- */
L.push({
  id: "stars-brown-dwarf", n: "Brown Dwarf", k: 1, T: 5, hit: 3.5, b: [324, 232, 172, 129], own: [40], bare: [40],
  w: "A heavy brown ball rises out of the sky in the ground. It glows orange for a moment, flickers and fails to catch fire. Now it swallows the light around it: enemies who walk in lose their colours, and their weapons sink.",
  cast: [["foot", "e", "m", { gray: 1 }], ["foot", "e", "m"], ["foot", "e", "m", { gray: 1 }], ["foot", "e", "m"], ["foot", "e", "m", { gray: 1 }], ["foot", "e", "m"]],
  at: function (t) { var R = []; P3.forEach(function (q, i) { var w = walk(t, q, i, 1.9, 3.1), s = up(t, 2.8 + 0.15 * i, 3.7 + 0.15 * i); R = R.concat(two(40, w[0], q[1], -1, mrg(abrun(t * 0.7, w[1] > 0.02 && t > 1.9 ? Math.min(1, w[1] * 2) : 0, i), s > 0 ? pgtired(s, t) : idle(t, i)), 0.62 * s)); }); return R; },
  bk: function (c, t) {
    lay(this, c, t, [[[40], 2.62, 0.2]]); dim(c, this, t, 0.1, 2.3, 0.34); var q = nqplace(this, c, t, 0.1, 2.05, 40, "brown", OW(), { z: 3, h: 66, r: 70, x: 20, gc: "120,80,40" }), p = nqspot(40), l = abump(t, 1.15, 1.45, 1.5, 1.95) * (t > 1.4 ? 0.6 + 0.4 * Math.sin(t * 60) : 1), d = up(t, 2.6, 3.6), i;
    if (q[3] && l > 0) { fglow(c, q[0], q[1], 24 * q[2], "255,140,40", l); c.save(); c.globalAlpha = Math.min(1, 0.85 * l); eoval(c, q[0], q[1], 8 * q[2], 8 * q[2], "#ff8a2e"); eoval(c, q[0] - q[2], q[1] - q[2], 5.4 * q[2], 5.4 * q[2], "#ffc35a"); c.restore(); }
    if (d > 0) { var m = nqfoot(40); c.save(); cpath(c, [40]); c.clip(); fglow(c, m[0] + 22, m[1] + 6, 135, "30,18,12", 0.75 * d); c.restore(); }
    if (d > 0) for (i = 0; i < 5; i++) { var u = (t * 0.55 + i * 0.2) % 1, a = i * 1.257 + u * 1.8, r = 74 * (1 - u) + 14, Q = [0, 1, 2, 3].map(function (j) { var b = a - j * 0.2, R = r + j * 5; return [p[0] + Math.cos(b) * R, p[1] + 6 + Math.sin(b) * R * 0.7]; }); c.save(); c.globalAlpha = d * Math.sin(u * 3.14) * (t < this.T ? 0.85 : 0); KIT.trail(c, Q, "#fff0c0", 5 * (1 - u) + 1.5); c.restore(); }
    if (d > 0 || t > 2.6) nqset(c, 40, "brown", OW(), 1);
  },
  fx: function (c, t) { if (t > 1.8 && t < 3) { var f = nqfoot(40); apuff(c, t, 1.85, f[0] + 20, f[1] - 74, 7, 34, "rgba(60,46,40,.6)", 0.8); } },
});
/* ---------- Neutron Star ---------- */
var NH = [3.2, 3.28, 3.46];
L.push({
  id: "stars-neutron-star", n: "Neutron Star", k: 1, T: 5, hit: 3.3, b: [324, 232, 172, 129], own: [40], bare: [40],
  w: "A small blue star rises, spinning like mad, with a beam of light at its top and at its bottom. It stands over the space like a lighthouse. When enemies step in, the beam tips over and sweeps across them once. One of them falls.",
  cast: [["foot", "e", "m"], ["foot", "e", "m"], ["foot", "e", "m"]],
  at: function (t) { return P3.map(function (q, i) { var w = walk(t, q, i, 1.8, 2.8), v = t - NH[i], P = v < 0 ? mrg(abrun(t, w[1] > 0.02 && t > 1.8 ? Math.min(1, w[1] * 2) : 0, i), {}) : i === 1 ? abfall(v) : v < 0.7 ? abhurt(v) : idle(t, i); return F(40, w[0], q[1], -1, P, { r: i === 1 ? 1 - S(v, 0.6, 1.1) : 1 }); }); },
  bk: function (c, t) { lay(this, c, t, [[[40], 2.05, 0.2]]); dim(c, this, t, 0.1, 3.6, 0.36); nqplace(this, c, t, 0.1, 1.5, 40, "neutron", OW(), { no: 1, r: 62 }); if (t >= this.T) return; var q = this.sp(t); if (q[2] > 0 && !q[4]) nqneu(c, q[0], q[1], q[2], q[3], q[5], q[6], t * 9); },
  sp: function (t) { var f = nqfoot(40), s = nqspot(40), r = KIT.ez(S(t, 0.7, 1.5)), d = KIT.ez(S(t, 1.6, 2.1)), a = -1.571 + 2.3 * KIT.ez(S(t, 2.75, 3.45)) - 2.3 * KIT.ez(S(t, 3.7, 4.2)), z = r <= 0 ? 0 : 1.5 + 1.5 * r - 1.2 * d; return [f[0] + 26 * (1 - d), f[1] + 30 - 96 * r + (s[1] - f[1] + 66) * d, z * (1 - 0.0 * d), a, a > -1.3, (40 + 60 * r) * (1 + 1.1 * abump(t, 2.7, 2.95, 3.4, 3.8)) * (1 - 0.75 * S(t, 4.2, 4.8)), 13 * r * (1 - 0.6 * S(t, 4.2, 4.8))]; },
  fx: function (c, t) { var q = this.sp(t); if (q[4]) nqneu(c, q[0], q[1], q[2], q[3], q[5], q[6], t * 9); NH.forEach(function (T, i) { if (!chas(i)) return; var p = cp(40, P3[i][0], P3[i][1]); KIT.burst(c, t, T, p[0], p[1] - 26, ["#ffffff", "#6fdcff", "#d5f7ff"], 9, 44, 0.45, 5); }); },
});
/* ---------- Nebula ---------- */
var NC = [2.5, 2.8, 3.1];
L.push({
  id: "stars-nebula", n: "Nebula", k: 1, T: 5.4, hit: 2.3, b: [232, 62, 172, 129], bare: [5], clear: [[300, 118, 22]],
  w: "A violet and pink cloud blooms out of the sky in the ground. Inside it small lights turn in circles, grow and become gold coins: new stars are born, of gold. They float to your capital one by one, and the cloud gathers into a star on its plate.",
  cast: [CAP], at: function (t) { var v = 0; NC.forEach(function (T) { v = Math.max(v, abump(t, T + 0.95, T + 1.03, T + 1.05, T + 1.3)); }); return [F(0, 0, 0, 1, { sy: 1 + 0.05 * v, sx: 1 - 0.03 * v })]; },
  bk: function (c, t) { lay(this, c, t, [[[5], 3.85, 0.2]]); var f = nqfoot(5); dim(c, this, t, 0.1, 3.4, 0.32); nqplace(this, c, t, 0.1, 3.3, 5, "nebula", OW(), { no: 1, r: 84, x: 18 }); var u = KIT.ez(S(t, 0.6, 1.7)), d = KIT.ez(S(t, 3.3, 3.85)), s = nqspot(5); if (u > 0 && d < 1) { var x = f[0] + 18 + (s[0] - f[0] - 18) * d, y = f[1] - 66 * u + (s[1] - f[1] + 66) * d; fglow(c, x, y, 110 * (1 - d), "200,120,255", 0.55 * u); nqneb(c, x, y, 1.25 * (1 - 0.72 * d), u, t); } },
  fx: function (c, t) {
    var f = nqfoot(5), x = f[0] + 18, y = f[1] - 66, q = far0([x, y]) || cp(0, 4, -22); NC.forEach(function (T, i) {
      var u = S(t, 1.15, 1.6), k = KIT.ez(S(t, 1.7 + 0.12 * i, 2.3 + 0.12 * i)), v = KIT.ez(S(t, T, T + 1)); if (u <= 0 || v >= 1) return; var a = t * 3.1 + i * 2.094, R = 40 * u, p = mix2([x + Math.cos(a) * R, y + Math.sin(a) * R * 0.6], q, v); p[1] -= 120 * v * (1 - v);
      fglow(c, p[0], p[1], 26 + 14 * k, "255,220,120", 0.9 * u); if (k < 1) nqtw(c, p[0], p[1], 13 * u * (1 - k * 0.6), NQ.w); if (k > 0.05) scoin(c, p[0], p[1], 13 * k, Math.cos(t * 5 + i) * 0.5 + 0.5 > 0.3 ? 1 : 0.55);
    }); NC.forEach(function (T) { nqflash(c, t, T + 0.97, q[0], q[1], 46, NQ.g, 0.4); });
  },
});
/* ---------- Black Hole ---------- */
L.push({
  id: "stars-nb-black-hole", n: "Black Hole", k: 1, T: 5, hit: 2.8, b: [324, 232, 172, 129], own: [40], bare: [40],
  w: "The sky in the ground turns into a whirl, and a black ball with a glowing ring rises from its middle. Everything is pulled towards it. Grass and leaves fly in, and the enemies who want to walk away lean against the pull while their feet slide back.",
  cast: [["foot", "e", "m"], ["foot", "e", "m"], ["foot", "e", "m"]],
  at: function (t) { return P3.map(function (q, i) { var g = up(t, 0.9 + 0.1 * i, 1.4 + 0.1 * i) * (1 - up(t, 3.7, 4.2)), v = (t * 1.1 + i * 0.33) % 1, x = q[0] + 3 + g * (v < 0.6 ? 7 * v / 0.6 : 7 * (1 - (v - 0.6) / 0.4)) - 3 * up(t, 1.2, 3.8), P = abrun(t * 0.8, g * 0.8, i); return F(40, x, q[1], 1, mrg(P, { r: 20 * g, y: (P.y || 0) * 0.6 + idle(t, i).y * (1 - g) })); }); },
  bk: function (c, t) {
    lay(this, c, t, [[[40], 4.35, 0.2]]); var f = nqfoot(40), s = nqspot(40), u = KIT.ez(S(t, 0.1, 0.9)), d = KIT.ez(S(t, 3.7, 4.4)), a = u * (1 - d), x = f[0] + 10, y = f[1] + 6, i, j; dim(c, this, t, 0.1, 3.8, 0.34);
    if (a > 0) { nqsky(this, c, t, { x: x, y: y, r: 86 }, a); c.save(); c.globalAlpha *= a; for (i = 0; i < 5; i++) { var P = []; for (j = 0; j <= 14; j++) { var r = 80 * a * (1 - j / 15), b = i * 1.257 + t * 3 + j * 0.3; P.push([x + Math.cos(b) * r, y + Math.sin(b) * r * 0.46]); } KIT.trail(c, P, i % 2 ? "rgba(255,154,74,.75)" : "rgba(207,224,255,.7)", 6); } eoval(c, x, y, 24 * a, 11 * a, "#07040f"); c.restore(); }
    nqset(c, 40, "hole", OW(), KIT.ez(S(t, 3.7, 4.1)), d >= 1 ? 1 : 0); var h = KIT.ez(S(t, 0.7, 1.4)); if (h > 0 && d < 1) { var X = x + (s[0] - x) * d, Y = y - 50 * h + (s[1] - y + 50) * d, z = 3.1 * h * (1 - d) + NQZ * d; fglow(c, X, Y, 22 * z, "255,170,90", 0.7); nqstar(c, X, Y, z, "hole", { r: 0.14 * Math.sin(t * 2) }); }
  },
  fx: function (c, t) { var f = nqfoot(40), a = up(t, 0.9, 1.3) * (1 - up(t, 3.4, 3.8)); if (a <= 0) return; for (var i = 0; i < 9; i++) { var u = (t * 0.6 + i * 0.111) % 1, b = i * 2.4 + u * 3.4, r = 150 * Math.pow(1 - u, 1.2) + 6; c.save(); c.globalAlpha = a * Math.min(1, u * 5) * (1 - S(u, 0.9, 1)); nleaf(c, f[0] + 10 + Math.cos(b) * r, f[1] - 34 + Math.sin(b) * r * 0.55, 1.5 * (1 - 0.6 * u), b + 2 + t * 4, i % 3 ? "#7fc05a" : "#d9a441"); c.restore(); } },
});
/* ---------- Star Chart ---------- */
L.push({
  id: "stars-star-chart", n: "Star Chart", k: 1, T: 5.4, K: "white", hit: 2.7, b: [212, 64, 180, 135], bare: [5, 4], clear: [[310, 150, 44]],
  w: "Beside your capital the ground becomes sky. A compass of light draws the circles and lines of a star map into it, and one point begins to shine. A card rises out of it and flies to the capital, and then a star climbs up and goes to its space.",
  cast: [CAP], at: function (t) { var v = abump(t, 3.6, 3.7, 3.72, 4); return [F(0, 0, 0, 1, { sy: 1 + 0.05 * v, sx: 1 - 0.03 * v })]; },
  M: [318, 154],
  bk: function (c, t) { lay(this, c, t, [[[4], 4.6, 0.2]]); var m = cabs(this.M[0], this.M[1]), a = 1 - KIT.ez(S(t, 4.3, 5)); dim(c, this, t, 0.1, 4.2, 0.34); nqsky(this, c, t, { x: m[0], y: m[1], r: 104, f: 0.6 }, KIT.ez(S(t, 0.1, 0.8)) * a); nqchart(c, m[0], m[1], 88, S(t, 0.7, 2.1), { a: a, w: 3, f: 0.6 }); nqset(c, 4, this.K, OW(), KIT.ez(S(t, 3.9, 4.3)), t > 4.62 ? 1 : 0); },
  fx: function (c, t) {
    var m = cabs(this.M[0], this.M[1]), q = far0(m) || cp(0, 6, -16), a = -1.57 + TAU * KIT.ez(S(t, 0.75, 1.75)); nqcomp(c, m[0], m[1], m[0] + Math.cos(a) * 88, m[1] + Math.sin(a) * 53, abump(t, 0.55, 0.8, 1.75, 2.05));
    var p = [m[0] + 53, m[1] + 13], g = abump(t, 1.95, 2.2, 3, 3.4); if (g > 0) { fglow(c, p[0], p[1], 50, "255,240,190", g); nqtw(c, p[0], p[1], 20 * g, NQ.w); }
    var u = KIT.ez(S(t, 2.2, 2.75)), v = KIT.ez(S(t, 3.1, 3.68)); if (u > 0 && v < 1) { var x = p[0] + (q[0] - p[0]) * v, y = p[1] - 64 * u + (q[1] - p[1] + 64) * v - 90 * v * (1 - v); nqcard(c, x, y, 1.35 * u * (1 - 0.65 * v), -8 * v, null, { s: Math.cos((1 - u) * 6.28), glow: u }); } nqflash(c, t, 3.6, q[0], q[1], 48, NQ.g, 0.45);
    var k = KIT.ez(S(t, 3.2, 3.75)), d = KIT.ez(S(t, 3.85, 4.62)), s = nqspot(4); if (k > 0 && d < 1) { x = m[0] + (s[0] - m[0]) * d; y = m[1] + 10 - 74 * k + (s[1] - m[1] + 64) * d - 80 * d * (1 - d); fglow(c, x, y, 46, "220,232,255", 0.9 * k); nqstar(c, x, y, (2.8 - (2.8 - NQZ) * d) * k, this.K, { r: d * 3.1416 }); } nqflash(c, t, 4.6, s[0], s[1], 52, "#cfdcff", 0.5);
  },
});
/* ---------- Grand Design ---------- */
var GS = [[4, "white"], [27, "red"], [30, "neutron"], [53, "nebula"], [25, "brown"]], GK = [[4, 27], [27, 30], [30, 53], [53, 25], [25, 4], [53, 27]], GT = [1.9, 2.15, 2.4, 2.65, 2.9];
L.push({
  id: "stars-grand-design", n: "Grand Design", k: 3, T: 6.4, hit: 4.2, b: [176, 64, 424, 318], pre: 1, own: [27, 30, 53, 25], bare: [4, 25, 27, 30, 53], tr: 1, GS: GS, GK: GK,
  w: "Night sky opens under the whole map, land and sea. Huge circles and lines draw themselves over everything, turn slowly and click into place like the wheels of a clock. Your stars stand exactly at the crossings, light up one after another, and long threads join them. When the land comes back, one giant constellation hangs above it.",
  cast: [CAP], at: function () { return [F(0, 0, 0)]; },
  /* the middle and the size of the map of stars: around the real ones in the game */
  mid: function () { if (!cgame()) return [395 * CK, 222 * CK]; var P = this.GS.map(function (s) { return nqspot(s[0]); }), X = P.map(function (p) { return p[0]; }), Y = P.map(function (p) { return p[1]; }); return [(Math.min.apply(null, X) + Math.max.apply(null, X)) / 2, (Math.min.apply(null, Y) + Math.max.apply(null, Y)) / 2]; },
  R: function () { if (!cgame()) return 1; var m = this.mid(); return Math.max(0.5, Math.max.apply(null, this.GS.map(function (s) { var p = nqspot(s[0]); return Math.hypot(p[0] - m[0], (p[1] - m[1]) / 0.78); })) / 300); },
  bk: function (c, t) {
    var me = this, q0 = this.R(), a = 1 - up(t, 4.9, 5.9), B = this.B, m = this.mid(), i, r; if (a > 0) {
      nqsky(this, c, t, { x: m[0], y: m[1], r: 640 * q0, f: 0.84 }, KIT.ez(S(t, 0.1, 1.7)), { a: a }); c.save(); c.globalAlpha *= a * up(t, 0.9, 1.7) * 0.5; c.strokeStyle = "#8f9be8"; c.lineWidth = 3; c.beginPath(); CMAP.cells.forEach(function (q) { if (q.s) return; (q.d.match(/-?[\d.]+/g) || []).map(Number).forEach(function (v, i, A) { if (i % 2) return; i ? c.lineTo(v * CK, A[i + 1] * CK) : c.moveTo(v * CK, A[1] * CK); }); c.closePath(); }); c.stroke(); c.restore();
      r = 0; [1.3, 2.3, 3.3].forEach(function (T, i) { r += 0.26 * (1 - KIT.ez(S(t, T, T + 0.75))); }); nqchart(c, m[0], m[1], 392 * q0, S(t, 1, 3.1), { a: a, w: 6, f: 0.78, rot: r });
      [[-0.6, 0.35], [2.45, 0.35]].forEach(function (q, i) { nqchart(c, m[0] + Math.cos(q[0]) * 392 * q0 * 0.66, m[1] + Math.sin(q[0]) * 392 * q0 * 0.66 * 0.78, 392 * q0 * q[1], S(t, 1.5, 3.3), { a: a, w: 5, f: 0.78, rot: -r * 1.6 }); });
    }
    nqlink(c, this.GK, S(t, 3.1, 4.3), { g: 1, z: 1.35, b: 34 });
    me.GS.slice().sort(function (p, q) { return CMAP.cells[p[0]].p[1] - CMAP.cells[q[0]].p[1]; }).forEach(function (s) { var p = nqspot(s[0]), T = GT[me.GS.indexOf(s) % 5], v = abump(t, T - 0.3, T, T + 0.4, T + 1.4); nqset(c, s[0], s[1], OW(), 1); if (v > 0) nqstar(c, p[0], p[1], NQZ * (1 + 1.5 * v), s[1], { g: v }); });
  },
  fx: function (c, t) { var q0 = this.R(), m = this.mid(); this.GS.forEach(function (s, i) { var p = nqspot(s[0]); nqflash(c, t, GT[i % 5] - 0.08, p[0], p[1], 120, NQM[s[1]], 0.6); }); [2.05, 3.05, 4.05].forEach(function (T) { var u = S(t, T - 0.1, T + 0.35); if (u > 0 && u < 1) { c.save(); c.globalAlpha = 1 - u; c.beginPath(); c.ellipse(m[0], m[1], 392 * q0 + 24 * u, (392 * q0 + 24 * u) * 0.78, 0, 0, TAU); c.lineWidth = 12; c.strokeStyle = NQ.w; c.stroke(); c.restore(); } }); },
});
/* ---------- Frozen Sky ---------- */
var TRI = [[27, "white"], [28, "red"], [40, "nebula"]], TK = [[27, 28], [28, 40], [40, 27]], tset = function (c, L) { L.slice().sort(function (a, b) { return CMAP.cells[a[0]].p[1] - CMAP.cells[b[0]].p[1]; }).forEach(function (s) { nqset(c, s[0], s[1], OW(), 1); }); };
var FE = [[40, 5, -5, 1.3], [40, 17, 10, 1.5], [28, 5, -6, 1.55], [28, 17, 8, 1.7]];
L.push({
  id: "stars-frozen-sky", n: "Frozen Sky", k: 2, T: 5.2, hit: 2.7, b: [324, 194, 196, 147], pre: 1, TRI: TRI, TK: TK, FE: FE, own: [27, 28, 40], bare: [27, 28, 40], clear: [[470, 292, 14]],
  w: "The threads of your constellation begin to hum. Loose ends shoot down from the stars, wrap themselves round the enemies on its spaces and pull tight. The enemies hang in them like flies in a web, and star frost grows over them. A piece of night sky stays behind each group.",
  VE: [40, 28], near: function (n) { var p = nqspot(n); return this.TRI.map(function (s) { return nqspot(s[0]); }).sort(function (a, b) { return Math.hypot(a[0] - p[0], a[1] - p[1]) - Math.hypot(b[0] - p[0], b[1] - p[1]); })[0]; },
  cast: [].concat.apply([], FE.map(function () { return [["nqicefoot", "e", "m"], ["foot", "e", "m"]]; })),
  at: function (t) { var R = []; this.FE.forEach(function (q, i) { var T = q[3], v = t - T, s = up(t, T + 0.7, T + 1.4), k = v > 0 && v < 0.9 ? Math.sin(v * 26) * (1 - v / 0.9) : 0, m = v > 0 ? 0 : 1; R = R.concat(two(q[0], q[1], q[2], -1, m ? idle(t, i) : { r: 5 * k, y: -3 * abump(v, 0, 0.15, 0.3, 0.6), k: { "k-spear": [-10 * up(v, 0, 0.3), 28, 40], "k-shield": [16 * up(v, 0, 0.3), -20, 11, 4 * up(v, 0, 0.3), 0] } }, 0.98 * s)); }); return R; },
  bk: function (c, t) {
    dim(c, this, t, 0.1, 3.6, 0.38); var h = abump(t, 0.2, 0.8, 1.8, 2.8), w = 1 + 0.35 * h * (0.5 + 0.5 * Math.sin(t * 24)), a = up(t, 2.6, 3.4), me = this; this.VE.forEach(function (n, i) { if (!chsp(n)) return; var p = i ? cp(n, 11, -10) : cp(n, 9, -12), f = cgame() && me.at(t)[me.FE.findIndex(function (q) { return q[0] === n; }) * 2 + 1]; if (f) p = [f.x + 8, f.y - 24]; nqveil(c, p[0], p[1] - 16, i ? 0.82 : 1, a, t + 2 * i); });
    nqlink(c, this.TK, 1, { g: 0.4 + 0.8 * h, z: w }); tset(c, this.TRI); this.TRI.forEach(function (s) { var p = nqspot(s[0]); if (h > 0) fglow(c, p[0], p[1], 60, "255,240,190", 0.8 * h); });
  },
  fx: function (c, t) { var me = this; this.FE.forEach(function (q, i) { if (!chas(i * 2 + 1)) return; var u = KIT.ez(S(t, q[3] - 0.4, q[3] + 0.05)), o = S(t, q[3] + 0.5, q[3] + 0.9), p = cp(q[0], q[1], q[2]); if (u > 0 && o < 1) nqthread(c, me.near(q[0]), [p[0], p[1] - 34], u, { u0: o, b: 26, z: 0.8 }); }); },
  sg: function (c, t) { var p = cp(40, 0, 2); nqveil(c, p[0], p[1] - 20, 0.8, 1, 1); nqwrap(c, p[0], p[1], ZM * 0.9, 1, 1, 1, 0); },
  st: function (c, t) { var R = this.at(t); this.FE.forEach(function (q, i) { var f = R[i * 2 + (chas(i * 2 + 1) ? 1 : 0)]; if (!chas(i * 2 + 1)) return; nqwrap(c, f.x, f.y, ZM, S(t, q[3], q[3] + 0.8), S(t, q[3] + 0.8, q[3] + 1.7), t, i); }); },
});
/* ---------- Supernova ---------- */
var SE = [[27, 8, 2, 0], [28, 6, -5, 1], [28, 18, 8, 1], [40, 5, -6, 2], [40, 19, 6, 2], [40, 2, 13, 2]], ST = [2.25, 2.33, 2.41], SCO = ["#ffffff", "#ffe08a", "#c58cff"];
L.push({
  id: "stars-nb-supernova", n: "Supernova", k: 2, T: 5.6, hit: 2.62, b: [320, 186, 208, 156], pre: 1, TRI: TRI, TK: TK, SE: SE, own: [27, 28, 40], bare: [27, 28, 40], clear: [[470, 292, 14]],
  w: "The threads pull tight and the stars of the constellation shrink, smaller and smaller. For a moment everything is dark and silent. Then all of them burst at once, in rings of white, gold and violet, and hit the enemies on their spaces. The stars are gone. Only a faint coloured cloud is left over the land.",
  cast: SE.map(function () { return ["foot", "e", "m"]; }),
  at: function (t) { return this.SE.map(function (q, i) { var v = t - ST[q[3]] - 0.12 - 0.04 * i, l = up(t, 0.9, 1.9), live = i === 0; return F(q[0], q[1], q[2], -1, v > 0 ? (live ? (v < 0.7 ? abhurt(v) : idle(t, i)) : abfall(v)) : mrg(idle(t, i), { r: -7 * l }), { r: live ? 1 : 1 - S(v, 0.6, 1.1) }); }); },
  bk: function (c, t) {
    lay(this, c, t, [[this.TRI.map(function (s) { return s[0]; }), 0, 0.02]]); var k = KIT.ez(S(t, 0.5, 1.75)), d = up(t, 0.6, 1.7) * (1 - up(t, 2.2, 2.5)), z = 1 - 0.86 * k, q = 1 - S(t, 1.5, 1.85), i; aqdim(c, this.B, 0.72 * d, "8,5,26"); if (t < 2.25) { nqlink(c, this.TK, 1, { z: 1.2 - 0.95 * k, b: 18 * (1 - k), a: q, g: 1 - k }); this.TRI.slice().forEach(function (s) { nqset(c, s[0], s[1], OW(), 1, 0); var p = nqspot(s[0]); fglow(c, p[0], p[1], 60 * z + 14, "255,240,200", 0.5 + 0.5 * k); nqstar(c, p[0], p[1], Math.max(0.75, NQZ * (1 + 0.5 * abump(t, 0.1, 0.35, 0.4, 0.8)) * z), s[1]); for (i = 0; i < 6; i++) { var u = (t * 1.3 + i / 6) % 1, a = i * 1.047 + 0.3, r = 90 * (1 - u); if (t < 1.7) { c.save(); c.globalAlpha = Math.sin(u * 3.14) * up(t, 0.4, 0.8); KIT.trail(c, [[p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r], [p[0] + Math.cos(a) * (r + 26), p[1] + Math.sin(a) * (r + 26)]], NQM[s[1]], 5); c.restore(); } } }); }
    this.TRI.forEach(function (s, i) { var p = nqfoot(s[0]), u = up(t, 2.5, 3.6); c.save(); c.globalAlpha *= 0.42; nqneb(c, p[0] + 30, p[1] - 12, 1.05, u, t + i, 1); c.restore(); });
  },
  fx: function (c, t) {
    var a = abump(t, 2.22, 2.34, 2.42, 2.95); if (a > 0) { c.fillStyle = "rgba(255,246,220," + 0.3 * a + ")"; c.fillRect(this.B[0], this.B[1], this.B[2], this.B[3]); }
    this.TRI.forEach(function (s, i) { var p = nqspot(s[0]), T = ST[i % 3], u = S(t, T, T + 0.9); if (u > 0 && u < 1) { fglow(c, p[0], p[1] + 14, 150 * KIT.ez(u), "255,244,214", 0.8 * (1 - u)); [0, 1, 2].forEach(function (j) { var v = S(t, T + 0.09 * j, T + 0.09 * j + 0.75); if (v <= 0 || v >= 1) return; c.save(); c.globalAlpha = 1 - v; c.beginPath(); c.ellipse(p[0], p[1] + 26, 150 * KIT.ez(v), 92 * KIT.ez(v), 0, 0, TAU); c.lineWidth = 20 * (1 - v) + 3; c.strokeStyle = SCO[j]; c.stroke(); c.restore(); }); } nqflash(c, t, T, p[0], p[1] + 8, 130, SCO[i % 3], 0.6); KIT.burst(c, t, T + 0.02, p[0], p[1] + 10, SCO, 14, 130, 0.8, 8); });
  },
});
/* ---------- Echo Star ---------- */
L.push({
  id: "stars-echo-star", n: "Echo Star", k: 1, T: 4.8, hit: 1.95, b: [342, 184, 184, 138], pre: 1, K: "red", own: [27, 28], bare: [27, 28],
  w: "Your star trembles, stretches wider and wider, and splits in two. Both halves are whole stars. A thread still joins them, and the second one glides along it to its new space, where the ground becomes sky for a moment and a plate rises to meet it.",
  cast: [], at: function () { return []; },
  bk: function (c, t) {
    lay(this, c, t, [[[28], 3.4, 0.2]]); var A = nqspot(27), Z = nqspot(28), f = nqfoot(28); dim(c, this, t, 0.1, 3.4, 0.36); nqsky(this, c, t, { x: f[0] + 10, y: f[1] + 2, r: 62 }, KIT.ez(S(t, 1.7, 2.3)) * (1 - KIT.ez(S(t, 3.4, 4)))); nqset(c, 27, this.K, OW(), 1, t < 0.3 || t > 3.9 ? 1 : 0); nqset(c, 28, this.K, OW(), KIT.ez(S(t, 2.6, 3.1)), t > 3.4 ? 1 : 0);
    if (t < 0.3) return; var g = up(t, 0.3, 0.9), h = 1 - up(t, 3.3, 3.9), s = KIT.ez(S(t, 0.9, 1.75)), sh = 3 * g * Math.sin(t * 46) * (1 - S(t, 1.6, 1.75)), z = NQZ * (1 + 0.75 * g * h), B = [A[0], A[1] - 26 * g * h], w = 31 * s, m = KIT.ez(S(t, 1.95, 3.35)), d = 1 - up(t, 1.75, 1.95);
    if (t > 3.9) return; if (m >= 1) { nqstar(c, B[0], B[1], z, this.K, { g: 0.6 * h }); return; }
    var p = mix2([B[0] - w * (1 - m) + sh, B[1]], [B[0], B[1]], m), q = mix2([B[0] + w + sh, B[1]], Z, m); q[1] -= 90 * m * (1 - m); if (s > 0 && t < 1.75) { p = [B[0] - w + sh, B[1]]; } if (m > 0) nqthread(c, p, q, 1, { b: 14, g: 1, a: 1 - S(t, 3.1, 3.35) });
    fglow(c, B[0], B[1], 95, "255,130,70", 0.7 * g * h); if (s <= 0) nqstar(c, B[0] + sh, B[1], z, this.K); else {
      nqstar(c, p[0], p[1], z, this.K); nqstar(c, q[0], q[1], z + (NQZ - z) * m, this.K, { g: m > 0 ? 0.7 : 0 });
      if (d > 0 && t < 1.95) { var r = 7.2 * z * (1 - 0.9 * S(t, 1.3, 1.85)); c.save(); c.beginPath(); c.moveTo(p[0], p[1] - 7 * z); c.quadraticCurveTo(B[0] + sh, B[1] - r, q[0], q[1] - 7 * z); c.lineTo(q[0], q[1] + 7 * z); c.quadraticCurveTo(B[0] + sh, B[1] + r, p[0], p[1] + 7 * z); c.closePath(); c.fillStyle = NQM[this.K]; c.fill(); c.beginPath(); c.moveTo(p[0], p[1] - 7 * z); c.quadraticCurveTo(B[0] + sh, B[1] - r, q[0], q[1] - 7 * z); c.moveTo(q[0], q[1] + 7 * z); c.quadraticCurveTo(B[0] + sh, B[1] + r, p[0], p[1] + 7 * z); c.strokeStyle = MAPINK; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(p[0], p[1] - 3 * z); c.quadraticCurveTo(B[0] + sh, B[1] - r * 0.4, q[0], q[1] - 3 * z); c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 6; c.stroke(); c.restore(); }
    }
  },
  fx: function (c, t) { var A = nqspot(27), Z = nqspot(28); nqflash(c, t, 1.85, A[0], A[1] - 26, 84, "#ffb07a", 0.5); nqflash(c, t, 3.33, Z[0], Z[1], 56, "#ffb07a", 0.5); },
});
/* ---------- Stellar Drift ---------- */
var DP = function () { var a = nqspot(27), b = nqspot(28), z = nqspot(41), o = [], i, m = chsp(28) ? [b[0] + 26, b[1] - 24] : [(a[0] + z[0]) / 2 + (z[1] - a[1]) * 0.28, (a[1] + z[1]) / 2 - Math.abs(z[0] - a[0]) * 0.28]; for (i = 0; i <= 24; i++) { var u = i / 24, v = 1 - u; o.push([v * v * a[0] + 2 * u * v * (2 * m[0] - (a[0] + z[0]) / 2) + u * u * z[0], v * v * a[1] + 2 * u * v * (2 * m[1] - (a[1] + z[1]) / 2) + u * u * z[1]]); } return o; };
L.push({
  id: "stars-stellar-drift", n: "Stellar Drift", k: 1, T: 4.4, hit: 2.3, b: [340, 188, 208, 156], pre: 1, K: "neutron", own: [27, 28, 41], bare: [27, 28, 41], clear: [[470, 292, 14]],
  w: "A thin, exact line with small marks draws itself from space to space, like the path of a planet on an old star map. The star leaves its plate, glides along the line with a trail of light, and clicks into its new place.",
  cast: [], at: function () { return []; },
  bk: function (c, t) {
    lay(this, c, t, [[[27], 0, 0.02], [[41], 3.1, 0.2]]); var P = DP(), f = nqfoot(41), u = KIT.ez(S(t, 0.3, 1.2)), m = KIT.ez(S(t, 1.3, 3.1)), a = 1 - up(t, 3.4, 4.1), k = 1 - KIT.ez(S(t, 1.6, 2.1)); dim(c, this, t, 0.1, 3.3, 0.38);
    nqsky(this, c, t, { x: f[0], y: f[1] + 2, r: 60 }, KIT.ez(S(t, 1.1, 1.7)) * (1 - KIT.ez(S(t, 3.2, 3.8)))); if (k > 0) nqset(c, 27, this.K, OW(), k, t < 1.3 ? 1 : 0); nqset(c, 41, this.K, OW(), KIT.ez(S(t, 2.3, 2.9)), t > 3.1 ? 1 : 0); nqorbit(c, P, u, 4.2, a);
    if (t >= 1.3 && t <= 3.1) { var Q = [], i; for (i = 0; i < 10; i++) Q.push(mupath(P, Math.max(0, m - 0.026 * i))); c.save(); c.globalAlpha = 0.5; KIT.trail(c, Q, "#6fdcff", 18); c.restore(); KIT.trail(c, Q, NQ.w, 6); if (this.K === "neutron") nqneu(c, Q[0][0], Q[0][1], NQZ * (1 + 0.4 * Math.sin(m * 3.14)), 0, 0, 0, t * 6); nqstar(c, Q[0][0], Q[0][1], NQZ * (1 + 0.4 * Math.sin(m * 3.14)), this.K, { r: m * 6.283 }); }
  },
  fx: function (c, t) { var Z = nqspot(41), A = nqspot(27); nqflash(c, t, 3.08, Z[0], Z[1], 60, "#bff0ff", 0.5); KIT.ring(c, t, 3.1, Z[0], Z[1], 60, "#dff8ff", 0.5, 6); KIT.ring(c, t, 1.28, A[0], A[1], 44, "#dff8ff", 0.4, 5); },
});
/* ---------- Twin Stars ---------- */
L.push({
  id: "stars-twin-stars", n: "Twin Stars", k: 1, T: 5, K: "white", hit: 2.2, b: [346, 184, 176, 132], own: [27, 28], bare: [27, 28],
  w: "On the border of two spaces the ground becomes sky, and two stars rise out of it together. They dance around each other, faster and closer, joined by a thread. Then they swing apart, and each one lands on its own space.",
  cast: [], at: function () { return []; },
  mid: function () { if (!cgame()) return [431 * CK, 262 * CK]; var a = nqfoot(27), b = nqfoot(28); return [(a[0] + b[0]) / 2 + 30, (a[1] + b[1]) / 2 + 10]; },
  pos: function (t) { var m = this.mid(), r = KIT.ez(S(t, 0.7, 1.4)), a = 3.4 + 2.2 * (t - 0.7) + 2.9 * Math.pow(Math.max(0, t - 1.2), 1.75), R = (78 - 48 * KIT.ez(S(t, 1.4, 2.6))) * Math.min(1, r * 1.2), o = KIT.ez(S(t, 2.72, 3.4)); return [0, 1].map(function (i) { var b = a + i * 3.1416, z = nqspot(i ? 28 : 27), p = [m[0] + Math.cos(b) * R, m[1] + 34 - 96 * r + Math.sin(b) * R * 0.42]; return { p: [p[0] + (z[0] - p[0]) * o, p[1] + (z[1] - p[1]) * o - 60 * o * (1 - o)], d: Math.sin(b), z: (2.7 + 0.5 * Math.sin(b)) * (0.5 + 0.5 * r) * (1 - o) + NQZ * o, r: r, o: o }; }); },
  bk: function (c, t) {
    lay(this, c, t, [[[27, 28], 3.4, 0.2]]); var m = this.mid(), me = this, Q; dim(c, this, t, 0.1, 3.1, 0.38); nqsky(this, c, t, { x: m[0], y: m[1], r: 88 }, KIT.ez(S(t, 0.1, 0.8)) * (1 - KIT.ez(S(t, 2.9, 3.6)))); [27, 28].forEach(function (n) { nqset(c, n, me.K, OW(), KIT.ez(S(t, 2.7, 3.2)), t >= 3.4 ? 1 : 0); }); if (t < 0.7 || t >= 3.4) return; Q = this.pos(t);
    c.save(); if (t < 1.1) { c.beginPath(); c.rect(m[0] - 300, m[1] - 700, 600, 712); c.clip(); } var A = Q[0].d < Q[1].d ? Q : [Q[1], Q[0]]; [0, 1].forEach(function (i) { var P = [], j; for (j = 0; j < 8; j++) P.push(me.pos(Math.max(0.7, t - 0.022 * j))[i].p); c.save(); c.globalAlpha = 0.45; KIT.trail(c, P, "#9fb8ff", 12); c.restore(); });
    nqthread(c, Q[0].p, Q[1].p, 1, { b: 0, g: 0.7, a: Q[0].r * (1 - S(t, 3.1, 3.38)) }); nqstar(c, A[0].p[0], A[0].p[1], A[0].z, me.K, { g: 0.7, gc: "220,232,255" }); nqstar(c, A[1].p[0], A[1].p[1], A[1].z, me.K, { g: 0.7, gc: "220,232,255" }); c.restore();
  },
  fx: function (c, t) { var m = this.mid(); nqflash(c, t, 2.66, m[0], m[1] - 62, 96, "#cfdcff", 0.5); [27, 28].forEach(function (n) { var p = nqspot(n); nqflash(c, t, 3.37, p[0], p[1], 56, "#cfdcff", 0.5); }); },
});
/* ---------- Stellar Gift ---------- */
var KS = ["red", "white", "brown", "neutron", "nebula", "hole"], GP = [[0, 2.1, -46], [4, 2.35, 46]];
L.push({
  id: "stars-stellar-gift", n: "Stellar Gift", k: 2, T: 5.4, hit: 3.35, b: [212, 58, 188, 141], bare: [5, 4], clear: [[310, 150, 48]],
  w: "Beside your capital the ground becomes sky, and all six kinds of stars circle in it on an exact path. Two of them grow bright, come up out of the sky and turn into cards. The cards hang there for a moment, then fly into your capital.",
  cast: [CAP], at: function (t) { var v = Math.max(abump(t, 4.33, 4.41, 4.43, 4.7), abump(t, 4.53, 4.61, 4.63, 4.95)); return [F(0, 0, 0, 1, { sy: 1 + 0.05 * v, sx: 1 - 0.03 * v })]; },
  KS: 0, GP: GP, sp: function (t, i) { var a = i * 1.0472 + t * 0.9 + 0.6, m = cabs(322, 152); return [m[0] + Math.cos(a) * 84, m[1] + Math.sin(a) * 48, Math.sin(a)]; },
  bk: function (c, t) {
    var m = cabs(322, 152), u = KIT.ez(S(t, 0.1, 0.9)) * (1 - KIT.ez(S(t, 4.3, 5))), me = this; dim(c, this, t, 0.1, 4.2, 0.36); nqsky(this, c, t, { x: m[0], y: m[1], r: 122, f: 0.62 }, u); nqchart(c, m[0], m[1], 84, S(t, 0.6, 1.5), { a: u, w: 3, f: 0.57 });
    (this.KS || KS).map(function (k, i) { return [k, i, me.sp(t, i)]; }).sort(function (a, b) { return a[2][1] - b[2][1]; }).forEach(function (q) { var i = q[1], g = me.GP.filter(function (z) { return z[0] === i; })[0], w = KIT.ez(S(t, 0.6 + 0.1 * i, 1.1 + 0.1 * i)) * u; if (g && t > g[1]) return; var b = g ? up(t, g[1] - 0.7, g[1] - 0.1) : 0, d = g ? 1 : 1 - 0.5 * up(t, 1.7, 2.3); nqstar(c, q[2][0], q[2][1], 1.45 * w * (1 + 0.4 * b), q[0], { a: d, g: b }); });
  },
  fx: function (c, t) {
    var m = cabs(322, 152), me = this, K = this.KS || KS, z = cp(0, 6, -16); this.GP.forEach(function (g, i) {
      var T = g[1], u = KIT.ez(S(t, T, T + 0.65)), f = S(t, T + 0.6, T + 1), v = KIT.ez(S(t, 3.85 + 0.2 * i, 4.4 + 0.2 * i)); if (u <= 0 || v >= 1) return; var a = me.sp(T, g[0]), q = [m[0] + g[2], m[1] - 72], p = mix2(a, q, u); p = mix2(p, z, v); p[1] -= 70 * v * (1 - v); var k = 1 - 0.68 * v; fglow(c, p[0], p[1], 74 * k, "210,220,255", 0.7 * u);
      if (f < 0.5) nqstar(c, p[0], p[1], (2 + 0.9 * u) * (1 - 0.3 * f), K[g[0]], { sx: Math.cos(f * 3.14) }); else nqcard(c, p[0], p[1] + (v ? 0 : 1.5 * Math.sin(t * 3 + i)), 1.55 * k, (i ? 5 : -5) * (1 - v), K[g[0]], { s: Math.sin((f - 0.5) * 3.14) });
    }); this.GP.forEach(function (g, i) { nqflash(c, t, g[1] + 0.72, m[0] + g[2], m[1] - 72, 78, NQM[K[g[0]]], 0.5); nqflash(c, t, 4.33 + 0.2 * i, z[0], z[1], 46, NQ.g, 0.45); });
  },
});
/* ---------- Starfall Sky ---------- */
var FS = [[27, "nebula", 1.25], [28, "neutron", 1.7], [40, "red", 2.15]];
L.push({
  id: "stars-starfall-sky", n: "Starfall Sky", k: 2, T: 5.8, FS: FS, hit: 1.95, b: [320, 180, 208, 156], own: [27, 28, 40], bare: [27, 28, 40], clear: [[470, 292, 14]],
  w: "Night comes over the three spaces. Three shooting stars with long tails cross the picture and hit one after another. Each leaves a glowing crater with night sky in it, and out of each crater a different star rises. At last threads of light join all three.",
  cast: [], at: function (t) { return []; },
  bk: function (c, t) {
    lay(this, c, t, this.FS.map(function (s) { return [[s[0]], s[2] + 1.85, 0.2]; })); var me = this; dim(c, this, t, 0, 4.4, 0.55); nqlink(c, TK, S(t, 3.8, 4.8), { g: 0.8 });
    this.FS.slice().sort(function (a, b) { return CMAP.cells[a[0]].p[1] - CMAP.cells[b[0]].p[1]; }).forEach(function (s) {
      var f = nqfoot(s[0]), p = nqspot(s[0]), T = s[2], o = 1 - KIT.ez(S(t, T + 1.45, T + 2.05)), x = f[0] + 18, y = f[1] + 2; nqpit(me, c, t, x, y, 58, KIT.ez(S(t, T, T + 0.22)) * o, 1 - S(t, T, T + 1.2)); nqset(c, s[0], s[1], OW(), KIT.ez(S(t, T + 1.1, T + 1.5)), t > T + 1.85 ? 1 : 0);
      var r = KIT.ez(S(t, T + 0.45, T + 1.1)), d = KIT.ez(S(t, T + 1.3, T + 1.85)); if (r > 0 && d < 1) { c.save(); if (r < 0.6) { c.beginPath(); c.rect(x - 300, y - 600, 600, 610); c.clip(); } var X = x + (p[0] - x) * d, Y = y + 30 - 82 * r + (p[1] - y + 52) * d, z = 3 * (0.5 + 0.5 * r) * (1 - d) + NQZ * d; fglow(c, X, Y, 26 * z, "255,240,200", 0.7 * r); nqstar(c, X, Y, z, s[1]); c.restore(); }
    });
  },
  fx: function (c, t) { this.FS.forEach(function (s, i) { var f = nqfoot(s[0]), T = s[2], Z = [f[0] + 18, f[1] + 2]; nqshoot(c, [Z[0] + 270 + 20 * i, Z[1] - 330], Z, S(t, T - 0.75, T), 1.15, s[1]); nqflash(c, t, T, Z[0], Z[1] - 10, 104, NQM[s[1]], 0.55); KIT.ring(c, t, T, Z[0], Z[1], 110, "#ffe3b0", 0.55, 9); KIT.burst(c, t, T, Z[0], Z[1] - 8, ["#7d6b5a", "#ffd98a", NQM[s[1]]], 12, 96, 0.7, 9); }); },
});
CARDS.stars = { n: "Nebula", style: "star", home: "star", vibe: "The sky comes down: the ground turns into deep night sky full of stars, and threads of light run between them by themselves, as exact as an old star map. When an effect lasts on units, a piece of night sky stays behind the group.", list: L };
})();
