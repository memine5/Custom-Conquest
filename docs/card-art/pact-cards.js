/* ===== Pact: two gloved hands and a smile float out of fairy dust and do the magic. Kind effects bloom, nasty ones grow thorns ===== */
(function () {
var OW = ["foot", "o", "s"], FO = ["foot", "e", "s"], CAP = ["cap1", "o", "c", { nr: 1 }], O = function () { return CARDS.pact.own || "#e8a0ff"; }, FC = function () { return CARDS.pact.foe || "#d9483f"; }, S = KIT.seg, up = fseg, L = [], P = PTP, M = ptmix;
var F = function (n, x, y, f, Q, X) { var p = cp(n, x, y); return abf(p[0], p[1], f, Q || {}, X); }, dim = function (c, C, t, A, B, a) { aqdim(c, C.B, a * up(t, A, A + 0.35) * (1 - up(t, B, B + 0.45)), "38,14,66"); };
var jump = function (t, a, b) { return craise("foot", abump(t, a, a + 0.15, b, b + 0.25), t); }, pay = function (c, t, T, x, y, s) { ptflash(c, t, T, x, y, 80, 0.4); ptpetals(c, t, T, x, y, 9, 66, 0.6); abnum(c, t, T + 0.04, x + 54, y - 40, s); };
/* a hand that comes at A and goes at B in a puff of dust */
var hand = function (c, t, A, B, x, y, z, r, s, Q, X) { var a = ptin(t, A, B), g = B + 0.28; X = Object.assign({}, X); X.a = Math.min(1, a * 1.5); if (a > 0) pthand(c, x, y + 26 * (1 - a) * (t < A + 0.3 ? 1 : -0.6), z * (0.6 + 0.4 * a), r, s, Q, X); if (t < A + 0.6) ptpop(c, t, A + 0.02, x, y, 52 * z); if (t > B) ptpop(c, t, B + 0.08, x, y, 46 * z); };
/* the smile: comes at A, goes at B; wide = moments where it gets wider and sharper */
var grin = function (c, t, A, B, x, y, w, W, X) { X = X || {}; var a = ptin(t, A, B), g = W === undefined ? 0 : up(t, W, W + 0.35); if (a <= 0) return; ptsmile(c, x, y + 3 * Math.sin(t * 3), w * (0.35 + 0.65 * a) * (1 + 0.42 * g), { a: a, o: 0.3 + 0.12 * Math.sin(t * 3) * (1 - g) + 0.4 * g + (X.lol || 0), k: (X.k === undefined ? 1 : X.k) * g, r: 4 * Math.sin(t * 2.2) + (X.r || 0) }); };
var coins = function (c, t, T, n, d, A, E, h, r) { for (var i = 0; i < n; i++) { var u = S(t, T + i * d, T + i * d + 0.55); if (u <= 0 || u >= 1) continue; var k = KIT.arcPos(u, A[0], A[1], E[0] + (i % 3 - 1) * 14, E[1], h + (i % 4) * 14); scoin(c, k[0], k[1], r || 10.5, Math.cos(u * 11 + i)); } };
var fly = function (u, A, E, h) { return KIT.arcPos(KIT.ez(u), A[0], A[1], E[0], E[1], h); };
/* ---------- Seal the Bargain ---------- */
L.push({
  id: "pact-seal-the-bargain", n: "Seal the Bargain", k: 3, T: 4.5, hit: 2.9, b: [180, 8, 232, 174], bare: [4, 5, 13],
  w: "Fairy dust swirls beside your capital, a long contract unrolls, and a gloved hand signs it with a thorny quill. Wax drops onto it and is stamped. Your own gauntlet and the glove shake hands on it. For a moment thorns wind around both, and the smile above them gets much too wide. Then the contract flies into your capital.",
  cast: [CAP], at: function (t) { return [F(0, 0, 0, 1, { sy: 1 + 0.06 * abump(t, 3.92, 4, 4.1, 4.3) })]; },
  bk: function (c, t) { dim(c, this, t, 0.1, 3.9, 0.42); },
  fx: function (c, t) {
    var p = cp(0, 48, 34), q = cp(0, 0, -14), x = p[0], y = p[1], u = up(t, 0.42, 0.85), m = up(t, 1.92, 2.2), e = S(t, 3.5, 3.95), sg = up(t, 1.05, 1.32), wx = akf(t, [1.55, 0, 1.64, 1.3, 1.72, 1]), D = mix2([x, y - 118], [x + 116, y - 104], m), z = 1.3 - 0.45 * m;
    ptswirl(c, t, x, y - 60, 120, 0.05, 0.75); grin(c, t, 0.35, 3.6, x + 6 * m, y - 158 + 8 * m, 32, 2.62, { k: 1 });
    if (e > 0) { var k = fly(e, D, [q[0], q[1] - 20], 60); D = k; z *= 1 - 0.7 * e; } if (e < 1) ptdeed(c, D[0], D[1], z, u, { sign: sg, wax: wx, col: O(), r: 5 * Math.sin(t * 2.4) * m + 60 * e, gl: 0.5 + abump(t, 1.58, 1.64, 1.7, 2) });
    if (t < 2.1) { var w = [D[0] - 18 + 9 * Math.sin(t * 34) * (t > 1.02 && t < 1.34 ? 1 : 0), D[1] + 84 + 8 * Math.cos(t * 27) * (t > 1.02 && t < 1.34 ? 1 : 0)], o = ptin(t, 0.6, 1.34), h = pttip(w[0] - 26, w[1] + 34, 0.9, 40, -1, [0, 0]); if (o > 0) { ptquill(c, w[0], w[1], 0.78, -22, o); } hand(c, t, 0.6, 1.36, w[0] - 40, w[1] - 14, 0.84, 62, 1, P.pinch); var st = abump(t, 1.44, 1.58, 1.62, 1.8); hand(c, t, 1.18, 1.84, D[0] + 20 + 16 * (1 - st), D[1] + 86 - 78 * (1 - st), 0.86, 172, 1, P.fist); }
    ptstars(c, t, 1.6, D[0] + 20, D[1] + 86, 8, 60, 0.5); var g = up(t, 2.1, 2.42) * (1 - up(t, 3.42, 3.7)), sh = 9 * Math.sin((t - 2.45) * 17) * S(t, 2.44, 2.5) * (1 - S(t, 2.95, 3.1)), Y = y - 56 + sh, G = M(P.open, P.hold, up(t, 2.36, 2.5));
    if (g > 0) { hand(c, t, 2, 3.42, x - 30 - 66 * (1 - g), Y, 1.15, 90, 1, G, { C: ptown(O()) }); hand(c, t, 2, 3.42, x + 30 + 66 * (1 - g), Y - 2, 1.15, -90, -1, G); }
    var v = up(t, 2.6, 2.98) * (1 - S(t, 3.4, 3.5)), T1 = [], T2 = [], i; for (i = 0; i <= 26; i++) { var a = i / 26; T1.push([x - 82 + 164 * a, Y + 4 + 24 * Math.sin(a * 13)]); T2.push([x + 82 - 164 * a, Y + 4 + 24 * Math.sin(a * 13 + 0.5)]); } ptthorn(c, T1, 9, v, 0.7); ptthorn(c, T2, 7, v, 0.6); ptflash(c, t, 2.45, x, Y, 100, 0.35); ptstars(c, t, 2.45, x, Y, 10, 110, 0.6); ptpetals(c, t, 3.42, x, Y, 14, 100, 0.7); pthit(c, t, 3.92, q[0], q[1] - 10, 62); ptglit(c, t, x, y - 70, 150, 160, 7, up(t, 0.3, 0.7) * (1 - up(t, 3.7, 4.1)));
  },
});
/* ---------- Eldritch Blast ---------- */
var EB = [[8, 0], [22, -8], [24, 9], [-3, -9], [-2, 11], [36, 1]], EN = [1, 4, 6];
L.push({
  id: "pact-eldritch-blast", n: "Eldritch Blast", k: 2, T: 2.7, hit: 1.12, b: [290, 198, 192, 144], bare: [40, 39, 26], vs: ["1 hit", "5 hits", "10 hits"], v1: { T: 2.9 }, v2: { T: 3.2 },
  w: ["A glove floats out of the dust and points a finger like a pistol. Lilac light crackles together at its tip and shoots as a wild bolt into the enemy. The hand jerks back and turns up its smoking finger, very pleased with itself.", "With more Demands met, the light at the finger gets bigger and the bolt jumps on from unit to unit.", "With both hands: two fingers feed one huge crackling ball, and out of it comes a beam that shakes the whole group. The smile above shows all its teeth."],
  cast: EB.map(function () { return FO; }), HT: function (i, v) { return 1.1 + (v ? i * 0.07 : 0); }, at: function (t, v) { var me = this, n = EN[v]; return EB.map(function (q, i) { var d = t - me.HT(i, v), s = abump(t, 1.12, 1.2, 1.3, 1.6), w = v === 2 ? 2.5 * Math.sin(t * 60 + i) * S(t, 1.1, 1.14) * (1 - S(t, 1.5, 1.56)) : 0; if (v === 2) d -= 0.34; return F(40, q[0], q[1], -1, i < n ? (d > 0 ? abfall(d) : { x: w }) : { r: -9 * s, y: -5 * s }, { r: i < n && d > 0 ? 1 - S(d, 0.5, 0.9) : 1 }); }); },
  bk: function (c, t, v) { dim(c, this, t, 0.1, 1.9, 0.34 + 0.06 * v); },
  fx: function (c, t, v) {
    var D = cp(40, EB[0][0], EB[0][1] - 10), rc = abump(t, 1.08, 1.14, 1.24, 1.5), z = 1 + 0.08 * v, B = v === 2 ? 1.5 : 1.16, blow = up(t, B + 0.16, B + 0.4), A = [D[0] - 128, D[1] - 58], r0 = Math.atan2(D[1] - A[1], D[0] - A[0]) * 57.3 + 90, ch = S(t, 0.55, 1.06) * (1 - S(t, B - 0.06, B)), me = this, E = v === 2 ? 2.4 : 2.05;
    ptswirl(c, t, A[0], A[1], 84, 0.05, 0.6); var X = v === 2 ? [[A[0] + 6, A[1] - 34, 1, 26], [A[0] - 12, A[1] + 52, -1, -20]] : [[A[0], A[1], 1, 0]], orb = null;
    X.forEach(function (h) { var r = r0 + h[3] - 24 * rc - (v < 2 ? 88 * blow : 0), x = h[0] - 20 * rc - 8 * blow, y = h[1] - 5 * rc; var tp = pttip(x, y, z, r, h[2], PTT.index); if (!orb) orb = v === 2 ? [A[0] + 74, A[1] + 26] : tp; hand(c, t, 0.22, E, x, y, z, r, h[2], P.point); if (v === 2 && ch > 0.1) ptbolt(c, tp, orb, 5, t, ch, h[2], 7); if (v < 2 && blow > 0.6) { apuff(c, t, B + 0.36, tp[0], tp[1] - 6, 5, 24, "rgba(226,190,245,.8)", 0.6); } });
    grin(c, t, 0.4, E + 0.05, A[0] + (v < 2 ? 34 : 6), A[1] - (v < 2 ? 70 : 92), 25, v === 2 ? 1.12 : 1.2, { k: v === 2 ? 1 : 0.2 }); if (ch > 0) ptorb(c, t, orb[0], orb[1], [8, 13, 23][v] * ch * (1 + 0.12 * Math.sin(t * 50)));
    var w = [8, 12, 25][v], s = v === 2 ? S(t, 1.08, 1.13) * (1 - S(t, 1.46, 1.54)) : S(t, 1.05, 1.08) * (1 - S(t, 1.26, 1.36)); if (s > 0) { ptbolt(c, orb, D, w * (0.6 + 0.4 * s), t, s, 1, v === 2 ? 9 : 15); if (v === 2) ptbolt(c, orb, [D[0], D[1] + 4], 9, t, s, 5, 26); }
    if (v) for (var i = 1; i < EN[v]; i++) { var T = me.HT(i, v), a = S(t, T - 0.03, T) * (1 - S(t, T + 0.16, T + 0.28)), f = cp(40, EB[v === 1 ? i - 1 : 0][0], EB[v === 1 ? i - 1 : 0][1] - 10), g = cp(40, EB[i][0], EB[i][1] - 10); if (a > 0) ptbolt(c, f, g, 6, t, a, i + 2, 9); } pthit(c, t, 1.1, D[0], D[1] + 8, [34, 46, 74][v]); if (v === 2) pthit(c, t, 1.44, D[0] + 18, D[1] + 8, 84); abnum(c, t, v === 2 ? 1.48 : 1.14, D[0] + 26, D[1] - 48, ["1", "5", "10"][v]);
  },
});
/* ---------- Hex ---------- */
var HX = [[0, -5], [18, 4], [-14, 9]];
L.push({
  id: "pact-hex", n: "Hex", k: 2, T: 3.3, hit: 1.35, b: [296, 196, 184, 138], bare: [40, 27],
  w: "Two hands float over the enemies and let down glowing threads. A tug, and the soldiers dance like puppets: arms up, legs out, spears swinging at nothing. Then the hands let go and they stand there, dizzy. A wreath of thorns stays above them until the end of next turn.",
  cast: HX.map(function () { return FO; }), PO: function (t, i) { var g = up(t, 0.98, 1.12) * (1 - up(t, 2.05, 2.25)), s = Math.sin(t * 8.5 + i * 2.1), q = Math.cos(t * 8.5 + i * 2.1), d = up(t, 2.1, 2.3); return { x: 8 * s * g, y: -9 * Math.abs(q) * g, r: 17 * s * g + 7 * d * Math.sin(Math.min(t, 3.3) * 5 + i) * (1 - S(t, 2.9, 3.3)) - 6 * d, k: { "k-spear": [(48 * q - 24) * g + 16 * d, 28, 6, 0, -8 * g], "k-shield": [(-46 * s + 30) * g, -20, 11, 0, -10 * g], "k-ll": [40 * s * g, -7, 24], "k-lr": [-40 * q * g, 8, 24] } }; },
  at: function (t) { var me = this; return HX.map(function (q, i) { return F(40, q[0], q[1], -1, me.PO(t, i)); }); }, bk: function (c, t) { dim(c, this, t, 0.1, 2.3, 0.36); },
  fx: function (c, t) {
    var p = cp(40, 2, 0), A = this.at(t), u = up(t, 0.68, 1), off = S(t, 2.08, 2.4), i, H = [-1, 1].map(function (s) { return [p[0] + s * 46, p[1] - 132 + 9 * Math.sin(t * 8.5 + s) * S(t, 1, 1.1) * (1 - off), 180 + s * 9 * Math.sin(t * 8.5) * (1 - off), s]; }); ptswirl(c, t, p[0], p[1] - 120, 90, 0.05, 0.6); grin(c, t, 0.4, 2.55, p[0], p[1] - 152, 27, 1.2, { k: 0.8 });
    if (u > 0 && off < 1) HX.forEach(function (q, i) { [["k-shield", -20, 11, 0], ["", 0, -34, 1], ["k-spear", 28, 10, 1]].forEach(function (g, j) { var h = H[(i + j) % 2], f = PTB[(i + j) % 4], a = pttip(h[0], h[1], 0.95, h[2], h[3], [f[0] * 1.35, f[1] - f[2] + 3]), e = abp(A[i], AZ.s, g[0], g[1], g[2]), m = mix2(a, e, u), k = [m[0], m[1] + 90 * off]; c.save(); c.globalAlpha = 1 - off; KIT.trail(c, [mix2(a, e, off), k], "#7a2bb8", 4.6); KIT.trail(c, [mix2(a, e, off), k], "#ffc9f6", 2.2); c.restore(); }); });
    H.forEach(function (h) { hand(c, t, 0.24, 2.45, h[0], h[1], 0.95, h[2], h[3], t < 2.08 ? P.rest : P.open); }); ptstars(c, t, 1, p[0], p[1] - 24, 9, 90, 0.5); ptstars(c, t, 2.1, p[0], p[1] - 40, 8, 90, 0.5); abnum(c, t, 2.3, p[0] + 44, p[1] - 44, "-1"); ptglit(c, t, p[0], p[1] - 60, 110, 130, 6, up(t, 0.3, 0.6) * (1 - up(t, 2.3, 2.7)));
  },
  st: function (c, t) { var p = cp(40, 2, 0); ptsign(c, t, 2.5, p[0], p[1] - 80, 0); },
});
/* ---------- Honeyed Terms ---------- */
L.push({
  id: "pact-honeyed-terms", n: "Honeyed Terms", k: 2, T: 3.6, hit: 1.6, b: [184, 14, 176, 132], bare: [4, 5, 13], vs: ["15g", "2 Event cards"], v1: {},
  w: ["Two closed fists are held out over your capital: pick one. The first opens like a flower and is full of coins, which pour down into your capital. The other one stays closed. Thorns push out between its fingers, and the smile knows why.", "The same game, but the open hand holds two cards for you."],
  cast: [CAP], at: function (t) { return [F(0, 0, 0, 1, { sy: 1 + 0.05 * abump(t, 1.78, 1.86, 2.3, 2.5) })]; }, bk: function (c, t) { dim(c, this, t, 0.1, 2.9, 0.4); var q = cp(0, 0, 0); fglow(c, q[0], q[1] - 10, 120, "255,222,130", 0.8 * abump(t, 1.7, 1.95, 2.3, 2.7)); },
  fx: function (c, t, v) {
    var q = cp(0, 2, -4), y = q[1] - 118, a = [q[0] - 74, y], b = [q[0] + 74, y], o = up(t, 1.12, 1.36), th = up(t, 2.05, 2.55) * (1 - S(t, 2.95, 3.1)), sw = 7 * Math.sin(t * 7) * (1 - S(t, 0.9, 1.1)), i; ptswirl(c, t, q[0], y, 110, 0.05, 0.6); grin(c, t, 0.42, 3.05, q[0], y - 34, 28, 2.2, { k: 1 });
    ptthorn(c, ycurve([[b[0], b[1] - 8], [b[0] - 22, b[1] - 34], [b[0] - 44, b[1] - 24], [b[0] - 42, b[1] + 2]], 6), 8, th); ptthorn(c, ycurve([[b[0], b[1] - 10], [b[0] + 4, b[1] - 40], [b[0] + 28, b[1] - 58], [b[0] + 46, b[1] - 42]], 6), 8, th);
    hand(c, t, 0.24, 2.95, a[0], a[1] + sw, 1.12, -6 - 8 * o, 1, M(P.fist, P.open, o)); hand(c, t, 0.24, 2.98, b[0] + 2.5 * Math.sin(t * 60) * abump(t, 2, 2.1, 2.4, 2.6), b[1] - sw, 1.12, 6, -1, P.fist); ptthorn(c, ycurve([[b[0] + 6, b[1] - 8], [b[0] - 10, b[1] + 12], [b[0] + 16, b[1] + 26], [b[0] + 36, b[1] + 14]], 6), 8, th);
    ptflash(c, t, 1.2, a[0], a[1], 76, 0.4); ptpetals(c, t, 1.2, a[0], a[1], 9, 70, 0.6); if (!v) { coins(c, t, 1.22, 15, 0.055, [a[0], a[1] - 4], [q[0], q[1] - 8], 34); pay(c, t, 1.82, q[0], q[1] - 6, "+15g"); } else for (i = 0; i < 2; i++) { var u = S(t, 1.62 + i * 0.2, 2.12 + i * 0.2), g = up(t, 1.16, 1.4); if (u >= 1 || g <= 0) continue; var k = fly(u, [a[0] + (i ? 17 : -17) * g, a[1] - 22 - 16 * g], [q[0], q[1] - 6], 40); fglow(c, k[0], k[1], 50, "255,230,170", 0.8); scard(c, k[0], k[1], 1.25 * g * (1 - 0.5 * u), (i ? 14 : -14) + 120 * u, O(), 1); } if (v) pay(c, t, 2.14, q[0], q[1] - 6, "+2");
    if (th > 0.4) ptstars(c, t, 2.2, b[0], b[1], 7, 80, 0.6);
  },
});
/* ---------- Wicked Reflection ---------- */
var WO = [[-24, -10], [-33, 2], [-19, 7]], WE = [[9, -13], [23, -10], [15, -2]], WS = ["#d99bff", "#5a2a8a"];
L.push({
  id: "pact-wicked-reflection", n: "Wicked Reflection", k: 2, T: 3.6, hit: 2.25, b: [294, 196, 188, 141], bare: [40, 28, 39], clear: [[395, 330, 40]],
  w: "The hands smooth out the ground, and it becomes a still, shining pool. The enemies see themselves in it, upside down. They strike your group, but the blow sinks into the water. Then their own reflections climb out behind them, grinning, and hit them with exactly the same blow.",
  cast: WO.map(function () { return OW; }).concat(WE.map(function () { return ["foot", "e", "s", { nr: 1, sil: WS }]; }), WE.map(function () { return FO; })),
  at: function (t) { var h = abump(t, 1.28, 1.42, 1.46, 1.75), rise = up(t, 1.78, 2.06), hit = abump(t, 2.1, 2.22, 2.28, 2.5), out = up(t, 2.7, 3), m = up(t, 0.95, 1.3); return WO.map(function (q) { return F(40, q[0], q[1], 1, { x: -5 * abump(t, 1.44, 1.5, 1.55, 1.8), r: -7 * abump(t, 1.44, 1.5, 1.55, 1.8) }); }).concat(WE.map(function (q, i) { var p = cp(40, q[0] + 13 * rise, q[1] + 1 - 1 * rise), w = 1.5 * Math.sin(t * 6 + i) * (1 - rise); return abf(p[0], p[1], -1, { sy: rise < 0.5 ? -0.66 + 1.32 * rise : 2 * rise - 1 || 0.02, x: w - 10 * hit, r: -10 * hit, o: (0.55 * m + 0.4 * rise) * (1 - out), k: { "k-spear": [-52 * hit, 28, 6, -8 * hit, 0] } }, { h: m <= 0 || out >= 1 ? 1 : 0, r: 0 }); }), WE.map(function (q, i) { var d = t - 2.24 - i * 0.05, g = i < 2; return F(40, q[0], q[1], -1, g && d > 0 ? abfall(d) : { x: -9 * h, r: -10 * h + 8 * (g ? 0 : abump(t, 2.3, 2.4, 2.5, 2.9)), k: { "k-spear": [-50 * h, 28, 6, -8 * h, 0] } }, { r: g && d > 0 ? 1 - S(d, 0.5, 0.9) : 1 }); })); },
  bk: function (c, t) { dim(c, this, t, 0.1, 2.8, 0.34); var p = cp(40, 1, 3), u = akf(t, [0.62, 0, 1.05, 1.05, 1.2, 1]) * (1 - up(t, 2.85, 3.25)), i; if (u <= 0.02) return; c.save(); fglow(c, p[0], p[1], 130 * u, PT.c, 0.7); eoval(c, p[0], p[1], 78 * u + 4, 41 * u + 3, BA.o); eoval(c, p[0], p[1], 78 * u, 41 * u, "#d9c2f6"); eoval(c, p[0], p[1] + 2, 71 * u, 34 * u, "#6f5bb0"); eoval(c, p[0], p[1] + 5, 60 * u, 25 * u, "#8f7fd0"); for (i = 0; i < 2; i++) { var g = (t * 0.7 + i / 2) % 1; c.save(); c.globalAlpha = (1 - g) * 0.7; eoval(c, p[0] - 4, p[1] + 2, 71 * u * g, 34 * u * g, "#efe4ff", 3.4); c.restore(); } ptmoon(c, p[0] - 8, p[1] + 20, 9 * u, 0.9); c.restore(); },
  fx: function (c, t) {
    var p = cp(40, 2, 0), s = Math.sin(t * 6) * 10 * S(t, 0.5, 0.6) * (1 - S(t, 1, 1.15)); ptswirl(c, t, p[0], p[1] - 80, 100, 0.05, 0.6); grin(c, t, 0.4, 2.95, p[0], p[1] - 142, 28, 1.76, { k: 1 }); [-1, 1].forEach(function (d) { hand(c, t, 0.24, 1.2, p[0] + d * (50 + s), p[1] - 74, 0.95, 180 - d * 28, d, P.open, { sy: 0.85 }); });
    var a = cp(40, -13, -6); ptstars(c, t, 1.44, a[0], a[1] - 14, 7, 50, 0.4); [0, 0.1].forEach(function (d) { KIT.ring(c, t, 1.46 + d, p[0] - 14, p[1] + 14, 100, "#efe4ff", 0.5, 6); }); WE.forEach(function (q, i) { var e = cp(40, q[0] + 5, q[1] - 10); if (i < 2) { KIT.slash(c, t, 2.2 + i * 0.05, e[0], e[1], "#ffd2fa", -1, 50, 0.22); pthit(c, t, 2.24 + i * 0.05, e[0], e[1] + 8, 26); abnum(c, t, 2.28 + i * 0.05, e[0] + 4, e[1] - 52, "1"); } }); ptglit(c, t, p[0], p[1] - 40, 110, 120, 6, up(t, 0.3, 0.6) * (1 - up(t, 2.6, 3)));
  },
});
/* ---------- Gift Unbidden ---------- */
L.push({
  id: "pact-gift-unbidden", n: "Gift Unbidden", k: 2, T: 3.7, hit: 1.75, b: [180, 14, 224, 168], bare: [4, 5, 13],
  w: "The hands put a big present down beside your capital and pull the bow. The lid flies off, and light, flowers and sparkles pour over your towers: the Boon is yours at once. But as the box gets empty, a dark thorny tail curls out of it. It stays and waits for your next turn.",
  cast: [CAP], at: function (t) { return [F(0, 0, 0, 1, { sy: 1 + 0.05 * abump(t, 1.9, 2, 2.2, 2.4) })]; }, G: function (t) { var p = cp(0, 50, 46), u = up(t, 0.5, 0.84); return [p[0], p[1] - 70 * (1 - u)]; }, bk: function (c, t) { dim(c, this, t, 0.1, 2.9, 0.38); var q = cp(0, 0, 0); fglow(c, q[0], q[1] - 10, 130, PT.c, 0.9 * abump(t, 1.8, 2.05, 2.4, 2.9)); },
  fx: function (c, t) {
    var p = this.G(t), q = cp(0, 0, -16), i, l = up(t, 1.42, 1.78); ptswirl(c, t, p[0], p[1] - 70, 110, 0.05, 0.6); grin(c, t, 0.4, 3.3, p[0] + 6, p[1] - 150, 28, 2.6, { k: 1 }); if (t < 3.6) this.st(c, t, 0, 1);
    [-1, 1].forEach(function (s) { if (s < 0) hand(c, t, 0.24, 1.02, p[0] - 52, p[1] - 30, 0.95, 62, 1, P.open); else { var u = up(t, 0.98, 1.14), k = up(t, 1.16, 1.36); hand(c, t, 0.24, 1.44, p[0] + 54 - 8 * u + 34 * k, p[1] - 30 - 46 * u - 18 * k, 0.95, -62 + 26 * u, -1, M(P.open, P.pinch, u)); if (k > 0 && k < 1) { var e = pttip(p[0] + 46 + 34 * k, p[1] - 76 - 18 * k, 0.95, -36, -1, PTT.tip); KIT.trail(c, [[p[0], p[1] - 66], e], BA.o, 8); KIT.trail(c, [[p[0], p[1] - 66], e], "#ffd76a", 4.6); } } });
    if (l > 0 && t < 2.6) fglow(c, p[0], p[1] - 60, 130, "255,214,250", abump(t, 1.42, 1.6, 2.1, 2.6)); ptpop(c, t, 1.44, p[0], p[1] - 50, 80); for (i = 0; i < 20; i++) { var T = 1.46 + i * 0.045, u = S(t, T, T + 0.7); if (u <= 0 || u >= 1) continue; var k = KIT.arcPos(u, p[0], p[1] - 46, q[0] + ((i * 0.618) % 1 - 0.5) * 100, q[1] + 6 - (i % 3) * 14, 90 + (i % 4) * 16), a = Math.min(1, (1 - u) * 5); if (i % 3 === 2) tastar(c, k[0], k[1], 15 * a, "#fff"); else ptflow(c, k[0], k[1], 0.95 * a, u * 5 + i, 1, PTF[i % 4]); } pay(c, t, 1.98, q[0], q[1], "Boon"); ptstars(c, t, 2.1, q[0], q[1], 10, 100, 0.8);
  },
  st: function (c, t, v, own) { if (!own && t < 3.6) return; var p = this.G(t), o = S(t, 0.4, 0.5), l = up(t, 1.42, 1.78), b = up(t, 1.18, 1.38), z = akf(t, [0.36, 0, 0.5, 1.12, 0.6, 1.02, 0.84, 1.02, 0.9, 1.08, 1.02, 1.02]), w = Math.sin(Math.min(t, 3.7) * 4) * 4, u = up(t, 2.35, 3.05); ptgift(c, p[0], p[1], z, l, b, function () { if (u > 0) { c.save(); c.beginPath(); c.rect(-90, -170, 180, 130); c.clip(); ptthorn(c, ycurve([[0, -30], [-5, -58], [12 + w, -84], [38 + w, -80], [42 + w, -56], [24 + w, -50], [18 + w, -62]], 7), 12, u, 0.45); c.restore(); } }); },
});
/* ---------- Three Wishes ---------- */
L.push({
  id: "pact-three-wishes", n: "Three Wishes", k: 1, T: 3, hit: 1.7, b: [180, 10, 208, 156], bare: [4, 5, 13],
  w: "A hand holds three rolled contracts fanned out like cards. The other hand pulls out the one you want, and it unrolls. The other two turn into petals. Your contract flies to your capital: this will be the next Demand.",
  cast: [CAP], at: function (t) { return [F(0, 0, 0, 1, { sy: 1 + 0.05 * abump(t, 2.56, 2.64, 2.7, 2.9) })]; }, bk: function (c, t) { dim(c, this, t, 0.1, 2.4, 0.36); },
  fx: function (c, t) {
    var p = cp(0, 50, 26), q = cp(0, 0, -16), a = ptin(t, 0.34), pl = up(t, 1.08, 1.34), un = up(t, 1.4, 1.72), e = S(t, 2.12, 2.58), gone = S(t, 1.44, 1.6); ptswirl(c, t, p[0], p[1] - 60, 100, 0.05, 0.6); grin(c, t, 0.42, 2.4, p[0] - 54, p[1] - 112, 24, 1.5, { k: 0 });
    [[-1, "#ffd76a"], [1, "#7fd8c8"], [0, "#ff9fd0"]].forEach(function (s, i) { var r = s[0] * 26 * up(t, 0.55, 0.85), g = (r * Math.PI) / 180, x = p[0] + Math.sin(g) * 58, y = p[1] - 22 - Math.cos(g) * 58; if (i < 2) { if (a > 0 && gone < 1) ptscroll(c, x, y, a, r, s[1], 1 - gone); ptpetals(c, t, 1.46, x, y, 8, 60, 0.6); } else if (un <= 0 && a > 0) ptscroll(c, x + 22 * pl, y - 46 * pl, a, 14 * pl, s[1], 1); });
    hand(c, t, 0.24, 1.5, p[0], p[1] - 6, 1.05, 0, 1, P.hold); var D = [p[0] + 26, p[1] - 158], k = fly(e, D, [q[0], q[1] - 16], 34); if (un > 0 && e < 1) ptdeed(c, k[0], k[1], 1.18 * (1 - 0.7 * e), un, { r: 5 * Math.sin(t * 4) + 60 * e, gl: 0.7 }); if (t < 2.4) hand(c, t, 0.7, 1.86, p[0] + 66 - 2 * pl, p[1] - 96 - 40 * pl, 0.95, -58, -1, P.pinch); ptstars(c, t, 1.42, D[0], D[1] + 50, 10, 90, 0.6); pthit(c, t, 2.56, q[0], q[1] - 4, 46);
  },
});
/* ---------- Fairy Toll ---------- */
L.push({
  id: "pact-fairy-toll", n: "Fairy Toll", k: 1, T: 3.3, hit: 1.45, b: [180, 12, 208, 156], bare: [4, 5, 13],
  w: "A glove holds out its open palm and wiggles its fingers impatiently. Coins jump over from your capital until the hand closes around them. Then the other hand stamps your contract: the Demand counts as met, and it bursts into flowers.",
  cast: [CAP], at: function () { return [F(0, 0, 0)]; }, bk: function (c, t) { dim(c, this, t, 0.1, 2.7, 0.36); },
  fx: function (c, t) {
    var p = cp(0, 52, 34), q = cp(0, 0, -16), sh = up(t, 1.52, 1.72), D = [p[0] + 14, p[1] - 158], u = up(t, 0.4, 0.78), s = abump(t, 1.98, 2.14, 2.2, 2.42), end = S(t, 2.6, 2.75), w = S(t, 0.5, 0.6) * (1 - S(t, 1, 1.1)), Q = M(P.open, P.fist, sh), i; Q.f = Q.f.map(function (f, i) { return [f[0], f[1] + 0.3 * w * Math.max(0, Math.sin(t * 15 - i * 0.9)), f[2]]; });
    ptswirl(c, t, p[0], p[1] - 60, 110, 0.05, 0.6); grin(c, t, 0.42, 2.7, p[0] + 88, p[1] - 128, 25, 1.6, { k: 0.15 }); if (end < 1) ptdeed(c, D[0], D[1], 1.12, u, { sign: 1, col: O(), wax: akf(t, [2.13, 0, 2.2, 1.3, 2.28, 1]), a: 1 - end, gl: 0.4 + abump(t, 2.12, 2.2, 2.3, 2.7) });
    abnum(c, t, 0.95, q[0] - 6, q[1] - 46, "-10g"); var H = [p[0] - 12, p[1] - 14]; hand(c, t, 0.24, 1.86, H[0], H[1] + 4 * abump(t, 1.52, 1.6, 1.65, 1.8), 1.12, -78 + 78 * 0.12 * sh, 1, Q, { sy: 0.8 }); coins(c, t, 0.9, 10, 0.05, [q[0] + 6, q[1]], [H[0] - 10, H[1] - 4], 46); if (t > 1.4 && sh < 0.5) [[-14, 2], [2, 4], [-6, -6]].forEach(function (o, i) { scoin(c, H[0] + o[0], H[1] + o[1], 10, 1); }); ptstars(c, t, 1.6, H[0], H[1], 7, 60, 0.5);
    hand(c, t, 1.66, 2.42, D[0] + 17 + 14 * (1 - s), D[1] + 74 - 74 * (1 - s), 0.86, 172, 1, P.fist); ptflash(c, t, 2.16, D[0] + 17, D[1] + 74, 80, 0.35); ptstars(c, t, 2.16, D[0] + 17, D[1] + 74, 9, 80, 0.5); for (i = 0; i < 12; i++) { var v = S(t, 2.62, 3.2 + (i % 3) * 0.03), a = i * 2.4; if (v > 0 && v < 1) ptflow(c, D[0] + Math.cos(a) * 90 * (0.3 + 0.7 * KIT.ez(v)) * (0.5 + 0.5 * KIT.rnd(i)), D[1] + 48 + Math.sin(a) * 60 * KIT.ez(v) + 40 * v * v, 1.05 * (1 - v * v), v * 4 + i, 1, PTF[i % 4]); }
  },
});
/* ---------- Unseelie Muster ---------- */
var UM = [[4, 10, 4], [4, -8, -6], [5, -14, 4], [4, -14, 10], [5, 6, -8], [4, 22, -8], [5, 14, 10], [4, -3, 15], [13, -4, -14], [5, -2, 14], [4, -26, 0], [5, 26, 0], [0, 26, 8], [13, 14, -10], [4, 14, 16], [0, -24, 8], [13, -20, -6], [5, -26, 12]], UN = [5, 10, 18];
L.push({
  id: "pact-unseelie-muster", n: "Unseelie Muster", k: 3, T: 3.3, hit: 1.6, b: [172, 14, 224, 168], bare: [4, 5, 13], vs: ["1 Demand met", "3 Demands met", "10 Demands met"], v1: {}, v2: { T: 3.7 },
  w: ["Mushrooms shoot up around your capital, glowing in the dusk. The hands clap once. Every cap jumps up and comes down as a helmet, with a soldier under it.", "The more Demands you have met, the more rings of mushrooms there are.", "The whole land around your capital is full of them."],
  cast: [CAP].concat(UM.map(function () { return OW; })), TT: function (i) { return 1.42 + (i % 7) * 0.035 + i * 0.012; }, at: function (t, v) { var me = this, n = UN[v]; return [F(0, 0, 0)].concat(UM.map(function (q, i) { var T = me.TT(i), u = akf(t, [T, 0.3, T + 0.2, 1.1, T + 0.3, 1]); return F(q[0], q[1], q[2], i % 2 ? -1 : 1, t > 2.2 ? jump(t, 2.25 + (i % 5) * 0.03, 2.6) : { sy: u }, { h: i >= n || t < T ? 1 : 0, r: S(t, T, T + 0.2) }); })); },
  bk: function (c, t) { dim(c, this, t, 0.1, 2.5, 0.42); },
  fx: function (c, t, v) {
    var q = cp(0, 34, 0), y = q[1] - 48, k = up(t, 1.14, 1.32), b = 1 - 0.3 * up(t, 1.36, 1.6), n = UN[v], me = this, hx = 62 * (1 - k) + 16 + 34 * (1 - b); ptswirl(c, t, q[0], y, 110, 0.05, 0.6); UM.slice(0, n).map(function (m, i) { return [m, i, cp(m[0], m[1], m[2])]; }).sort(function (a, b) { return a[2][1] - b[2][1]; }).forEach(function (Q) {
      var i = Q[1], p = Q[2], a = 0.42 + (i % 6) * 0.06 + i * 0.014, u = akf(t, [a, 0, a + 0.16, 1.18, a + 0.28, 1]), T = me.TT(i), j = S(t, T, T + 0.34); if (u <= 0.02) return; if (j < 1) ptshroom(c, p[0], p[1], 1.15 * (1 - 0.35 * j), u, PTF[(i % 2) + (i % 3 ? 0 : 1)] === "#fdf0ff" ? "#b98cff" : ["#c77bea", "#ff8fc8", "#8f6cf0"][i % 3], { st: j > 0 ? 0 : 1, up: j > 0 ? 34 * Math.sin(j * 3.1416) + 8 * j : 0, r: 360 * j, gl: 0.6 }); ptstars(c, t, T + 0.3, p[0], p[1] - 26, 4, 30, 0.35);
    }); grin(c, t, 0.4, 2.5, q[0], y - 74, 28, 1.5, { k: v === 2 ? 0.7 : 0.1 }); [-1, 1].forEach(function (s) { hand(c, t, 0.24, 2.2, q[0] + s * hx, y + 6, 1.05, s * -14, -s, P.open); }); ptflash(c, t, 1.3, q[0], y, 130, 0.35); taring(c, t, 1.3, q[0], y, 170, "#ffc9f6", 0.6, 9); ptstars(c, t, 1.3, q[0], y, 12, 130, 0.6); abnum(c, t, 1.95, q[0] + 4, cp(4, 0, 0)[1] - 62, ["+5", "+15", "+50"][v]); ptglit(c, t, q[0], q[1] + 40, 190, 150, 8, up(t, 0.3, 0.6) * (1 - up(t, 2.4, 2.9)));
  },
});
/* ---------- Bottled Moonlight ---------- */
L.push({
  id: "pact-bottled-moonlight", n: "Bottled Moonlight", k: 1, T: 3.5, hit: 1.5, b: [176, -2, 220, 165], bare: [4, 5, 13],
  w: "It gets dark and the moon rises beside your capital. The hands simply pick it from the sky, press it into a bottle and put the cork in. A little shake, and out of the bottle falls a card, right into your capital. The bottle keeps glowing for your next Eldritch Blast.",
  cast: [CAP], at: function (t) { return [F(0, 0, 0, 1, { sy: 1 + 0.05 * abump(t, 2.72, 2.8, 2.86, 3) })]; }, bk: function (c, t) { dim(c, this, t, 0.05, 2.9, 0.6); },
  fx: function (c, t) {
    var p = cp(0, 58, 28), q = cp(0, 0, -16), m0 = [p[0] - 6, p[1] - 142], b = [p[0], p[1] - 26], g = up(t, 0.95, 1.36), k = [m0[0] + (b[0] - m0[0]) * g, m0[1] + (b[1] + 6 - m0[1]) * g], R = 34 * up(t, 0.1, 0.5) * (1 - 0.46 * g), bt = ptin(t, 0.62, 3), i, ck = S(t, 1.52, 1.66), sh = S(t, 1.8, 1.9) * (1 - S(t, 2.25, 2.35)), r = 150 * up(t, 1.72, 1.9) * (1 - up(t, 2.34, 2.52)) + 13 * Math.sin(t * 32) * sh, y = b[1] - 22 * up(t, 1.72, 1.9) * (1 - up(t, 2.34, 2.52));
    if (g < 1) ptmoon(c, k[0], k[1], R, 1); if (bt > 0) ptbottle(c, b[0], y, bt, r, g >= 1 ? 1 : 0, ck > 0 && !(t > 1.86 && t < 2.45) ? 1 : 0); [-1, 1].forEach(function (s) { var o = g < 0.98 ? 1 : 0, x = o ? k[0] + s * (R + 12 + 60 * (1 - up(t, 0.55, 0.86))) : b[0] + s * (46 + 10 * S(t, 1.4, 1.5)), Y = o ? k[1] + 4 : y + 6; hand(c, t, 0.34, 2.72, x, Y, 0.9, s * -52, -s, o ? P.rest : M(P.rest, P.hold, 0.6)); }); grin(c, t, 0.6, 2.85, p[0] + 92, p[1] - 98, 25, 1.05, { k: 0 });
    ptstars(c, t, 0.86, m0[0], m0[1], 9, 80, 0.5); ptflash(c, t, 1.36, b[0], b[1], 90, 0.4); ptstars(c, t, 1.38, b[0], b[1], 9, 80, 0.5); var e = S(t, 2.2, 2.74), v = fly(e, [b[0] + 24, y + 38], [q[0], q[1]], 74); if (e > 0 && e < 1) { fglow(c, v[0], v[1], 70, "222,226,255", 1); scard(c, v[0], v[1], (0.5 + 1.2 * Math.sin(Math.min(1, e * 1.4) * 1.57)) * (1 - 0.4 * e), -200 * e, "#aab4f0", 1); } pay(c, t, 2.74, q[0], q[1], "+1"); for (i = 0; i < 7; i++) tastar(c, this.B[0] + this.B[2] * (0.06 + 0.88 * ((i * 0.618) % 1)), this.B[1] + 14 + 70 * KIT.rnd(i + 5), (6 + 3 * Math.sin(t * 4 + i)) * up(t, 0.1, 0.5) * (1 - up(t, 2.9, 3.3)), "#e6e9ff");
  },
});
/* ---------- Fey Surge ---------- */
var FS = [[-14, -10], [11, -10], [-22, 8], [3, 11]];
L.push({
  id: "pact-fey-surge", n: "Fey Surge", k: 2, T: 3.2, hit: 1.4, b: [300, 200, 184, 138], bare: [40],
  w: "The hands sprinkle glittering dust over your group. Flowers sprout on the helmets, antlers of light grow, the eyes start to glow. Suddenly nobody can stand still. The antlers and a blooming wreath stay for the turn.",
  cast: FS.map(function () { return OW; }), at: function (t) { var g = up(t, 1.25, 1.5) * (1 - up(t, 2.7, 3.1)); return FS.map(function (q, i) { var s = Math.sin(t * 15 + i * 1.7), j = abump(t, 1.42, 1.56, 1.6, 1.8); return F(40, q[0], q[1], i % 2 ? -1 : 1, { y: -Math.abs(s) * 8 * g - 10 * j, r: 6 * Math.cos(t * 15 + i * 1.7) * g, k: { "k-spear": [14 * s * g - 10 * j, 28, 6, 0, -12 * j], "k-ll": [22 * s * g, -7, 24], "k-lr": [-22 * s * g, 8, 24] } }); }); },
  bk: function (c, t) { dim(c, this, t, 0.1, 2.3, 0.34); var p = cp(40, -5, 2); fglow(c, p[0], p[1] - 10, 120, PT.c, 0.8 * up(t, 1.2, 1.5) * (1 - 0.6 * up(t, 2.4, 3))); },
  fx: function (c, t) {
    var p = cp(40, -5, 0), i, w = Math.sin(t * 16) * 7 * S(t, 0.5, 0.6) * (1 - S(t, 1.3, 1.45)); ptswirl(c, t, p[0], p[1] - 116, 90, 0.05, 0.6); grin(c, t, 0.4, 2.2, p[0], p[1] - 160, 26, 1.45, { k: 0.1 }); [-1, 1].forEach(function (s) { hand(c, t, 0.24, 1.6, p[0] + s * 48 + w, p[1] - 126 + Math.abs(w), 0.92, 180 - s * 14, s, P.pinch); });
    for (i = 0; i < 26; i++) { var T = 0.6 + i * 0.03, u = S(t, T, T + 0.55); if (u <= 0 || u >= 1) continue; tastar(c, p[0] + (i % 2 ? 40 : -40) * (1 - 0.3 * u) + ((i * 0.618) % 1 - 0.5) * 70 * u, p[1] - 96 + 88 * u * (0.5 + 0.5 * u), 9 * Math.sin(u * 3.14) + 3, ["#ffd9fb", "#fff", "#ffe27a"][i % 3]); } FS.forEach(function (q, i) { var e = cp(40, q[0], q[1] - 18); ptstars(c, t, 1.22 + i * 0.05, e[0], e[1], 5, 34, 0.45); }); ptpetals(c, t, 1.45, p[0], p[1] - 24, 16, 110, 0.8); KIT.ring(c, t, 1.45, p[0], p[1], 120, "#ffc9f6", 0.5, 7); abnum(c, t, 1.55, p[0] + 60, p[1] - 58, "+3");
  },
  st: function (c, t) { var A = this.at(t), p = cp(40, -5, 0); FS.forEach(function (q, i) { var T = 1.05 + i * 0.05, u = akf(t, [T, 0, T + 0.16, 1.25, T + 0.28, 1]); if (u <= 0) return; var h = abp(A[i], AZ.s, "k-helm", 0, -41), e = abp(A[i], AZ.s, "", 5, -19); ptantler(c, h[0], h[1], 0.42, akf(t, [T + 0.14, 0, T + 0.34, 1.2, T + 0.46, 1])); [[-15, -23, 0], [15, -23, 1]].forEach(function (f) { var k = abp(A[i], AZ.s, "k-helm", f[0], f[1]); ptflow(c, k[0], k[1], 0.36, i + f[2], u, i % 2 ? "#fff6ff" : "#ff8fc8"); }); fglow(c, e[0], e[1], 9, "240,90,255", 0.7 * u); eoval(c, e[0], e[1], 2.2 * u, 2.6 * u, "#c12be8"); }); ptsign(c, t, 2.1, p[0], p[1] - 104, 1); },
});
/* ---------- Second Dance ---------- */
L.push({
  id: "pact-second-dance", n: "Second Dance", k: 1, T: 3.6, hit: 1.9, b: [180, 10, 208, 156], bare: [4, 5, 13],
  w: "A little heap of ashes lies beside your capital: the contract you failed. A glove sweeps it together, the smile blows on it, and lilac flames run upwards. They don't burn, they un-burn: line by line the old contract comes back and flies to your capital. You get to try it again.",
  cast: [CAP], at: function (t) { return [F(0, 0, 0, 1, { sy: 1 + 0.05 * abump(t, 3.1, 3.18, 3.24, 3.4) })]; }, bk: function (c, t) { dim(c, this, t, 0.1, 2.9, 0.4); },
  fx: function (c, t) {
    var p = cp(0, 50, 46), q = cp(0, 0, -16), sw = up(t, 0.5, 1.05), u = up(t, 1.5, 2.35), a = 1 - S(t, 1.5, 2.1), e = S(t, 2.68, 3.14), D = [p[0], p[1] - 112], i, k, z = 1.25;
    ptswirl(c, t, p[0], p[1] - 70, 110, 0.05, 0.6); if (a > 0) for (i = 0; i < 9; i++) { var g = (i - 4) / 4, x = p[0] + g * (74 - 44 * sw), y = p[1] - (1 - g * g) * 18 * sw + 3 * Math.sin(i * 4); eoval(c, x, y, (9 + 5 * sw) * a + 2.4, (5 + 5 * sw) * a + 2.4, BA.o); eoval(c, x, y, (9 + 5 * sw) * a, (5 + 5 * sw) * a, i % 2 ? "#6d6478" : "#8d8498"); if (i % 3 === 1) eoval(c, x, y - 2, 4 * a, 2.4 * a, "#ff9ff0"); }
    var s = Math.sin(t * 13) * 16 * (1 - S(t, 1, 1.1)); hand(c, t, 0.24, 1.14, p[0] + 72 - 20 * sw + s, p[1] - 26, 0.95, -112, -1, P.open, { sy: 0.8 }); hand(c, t, 0.24, 1.14, p[0] - 72 + 20 * sw - s, p[1] - 26, 0.95, 112, 1, P.open, { sy: 0.8 }); grin(c, t, 0.42, 2.9, p[0] + 74, p[1] - 128, 27, 2.3, { k: 0.9, r: 12 });
    for (i = 0; i < 7; i++) { var T = 1.18 + i * 0.05, v = S(t, T, T + 0.4); if (v > 0 && v < 1) { k = mix2([p[0] + 68, p[1] - 106], [p[0] + (i - 3) * 9, p[1] - 14], v); c.save(); c.globalAlpha = 1 - v * v; eoval(c, k[0], k[1], 8 + 12 * v, 6 + 8 * v, "rgba(240,206,255,.8)"); c.restore(); tastar(c, k[0], k[1], 11, "#fff"); } }
    if (u > 0 && e < 1) { k = fly(e, D, [q[0], q[1] - 18], 40); var H = 112 * (1 - u); c.save(); if (u < 1) { c.beginPath(); c.rect(D[0] - 90, D[1] + H - 6, 180, 200); c.clip(); } ptdeed(c, k[0], k[1], z * (1 - 0.7 * e), 1, { sign: 1, wax: 1, col: O(), gl: 0.6, r: 50 * e }); c.restore(); if (u < 1) { var f = [FF.r, FF.o, FF.y]; FF.r = "#8a3fd0"; FF.o = "#e88aff"; FF.y = "#ffffff"; for (i = 0; i < 6; i++) fflame(c, D[0] - 42 + i * 17, D[1] + H + 8, 0.72, t, i, 0.9 + 0.3 * Math.sin(t * 20 + i), 0); FF.r = f[0]; FF.o = f[1]; FF.y = f[2]; } }
    ptstars(c, t, 2.34, D[0], D[1] + 40, 12, 100, 0.6); ptflash(c, t, 2.34, D[0], D[1] + 40, 110, 0.35); pthit(c, t, 3.12, q[0], q[1] - 4, 46);
  },
});
/* ---------- Echoing Bolt ---------- */
var EO = [[40, -10, -6], [40, 4, 6], [40, -14, 10], [28, 0, -4], [28, 12, 6]];
L.push({
  id: "pact-echoing-bolt", n: "Echoing Bolt", k: 2, T: 3.4, hit: 2.12, b: [296, 176, 200, 150], bare: [40, 28, 27], clear: [[454, 262, 26]],
  w: "The hands hold a crackling bolt between them and pull. It stretches like taffy, gets thinner and thinner, and snaps: now there are two. Shown with the Eldritch Blast that follows. Each hand throws one, and two spaces are hit at once.",
  cast: EO.map(function () { return FO; }), at: function (t) { return EO.map(function (q, i) { var d = t - 2.12 - (i % 3) * 0.04, k = i === 1 || i === 4 || i === 0, s = abump(t, 2.14, 2.22, 2.34, 2.7); return F(q[0], q[1], q[2], -1, k && d > 0 ? abfall(d) : { r: -10 * s, y: -5 * s }, { r: k && d > 0 ? 1 - S(d, 0.5, 0.9) : 1 }); }); }, bk: function (c, t) { dim(c, this, t, 0.1, 2.5, 0.4); },
  fx: function (c, t) {
    var a = cp(40, -3, -4), b = cp(28, 5, -4), x = (a[0] + b[0]) / 2 - 6, y = Math.min(a[1], b[1]) - 88, g = up(t, 0.95, 1.55), cut = S(t, 1.58, 1.62), w = 44 + 54 * g - 6 * abump(t, 1.58, 1.64, 1.7, 1.85), th = up(t, 1.86, 1.98), i, bk = up(t, 1.7, 1.84) * (1 - th), H = [-1, 1].map(function (s) { return [x + s * w - s * 16 * th, y - 26 * bk + 22 * th, -s * (82 - 30 * bk + 72 * th), s]; }); ptswirl(c, t, x, y, 100, 0.05, 0.6); grin(c, t, 0.4, 2.75, x, y - 62, 27, 1.62, { k: 0.8 });
    var A = [x - w + 20, y - 3], E = [x + w - 20, y - 3], on = S(t, 0.55, 0.72); if (on > 0 && !cut) { if (g < 0.05) ptorb(c, t, x, y - 4, 17 * on); else { var W = 20 * (1 - 0.72 * g) * on, sag = 26 * g * Math.sin(g * 3.14 * 0.9), P0 = []; for (i = 0; i <= 10; i++) { var f = i / 10; P0.push([A[0] + (E[0] - A[0]) * f, A[1] + sag * Math.sin(f * 3.1416) + 2 * Math.sin(t * 60 + i * 2)]); } [["rgba(" + PT.c + ",.4)", 2.4, 0], [BA.o, 1.4, 4], ["#a24be0", 1.3, 0], ["#ff9ff0", 0.8, 0], ["#fff", 0.36, 0]].forEach(function (q) { KIT.trail(c, P0, q[0], W * q[1] + q[2]); }); ptorb(c, t, A[0], A[1], 8 + 4 * g); ptorb(c, t, E[0], E[1], 8 + 4 * g); } }
    ptflash(c, t, 1.58, x, y, 110, 0.3); ptstars(c, t, 1.58, x, y, 10, 100, 0.5); H.forEach(function (h) { hand(c, t, 0.24, 2.6, h[0], h[1], 0.95, h[2], -h[3], th > 0.5 ? P.point : P.hold); var o = [h[0] - h[3] * 24, h[1] - 8]; if (cut && t < 2.02) ptorb(c, t, o[0], o[1], 13); var s = S(t, 2.02, 2.06) * (1 - S(t, 2.3, 2.42)), e = h[3] < 0 ? a : b, tp = pttip(h[0], h[1], 0.95, h[2], -h[3], PTT.index); if (s > 0) ptbolt(c, tp, [e[0], e[1] - 10], 11 * s, t, s, h[3] + 2, 13); });
    [a, b].forEach(function (e, i) { pthit(c, t, 2.1, e[0], e[1], 42); abnum(c, t, 2.16, e[0] + 26, e[1] - 48, i ? "3" : "3"); });
  },
});
/* ---------- Unweave ---------- */
L.push({
  id: "pact-unweave", n: "Unweave", k: 2, T: 3.6, hit: 1.1, b: [296, 196, 192, 144], bare: [26, 40, 27, 28],
  w: "An enemy card flies in, glowing. Two fingers find a loose thread at its edge and pull. Row by row the card comes undone like knitting, until only a tangle of thread is left. If your own Demand is still open, that has a price: your contract tears in two.",
  cast: [], at: function () { return []; }, bk: function (c, t) { dim(c, this, t, 0.1, 3, 0.42); },
  fx: function (c, t) {
    var p = cp(40, 2, -20), a = up(t, 0.05, 0.42), u = S(t, 1.08, 2.02), z = 2.5, x = p[0] + 200 * (1 - a), y = p[1] - 50 * (1 - a), h = 92 * u, top = y - 46, i, Y = top + h, row = Math.floor(u * 11), dir = row % 2 ? 1 : -1, f = u * 11 - row, ex = x + (dir > 0 ? -31 + 62 * f : 31 - 62 * f), H = [p[0] - 92 - 26 * u - 9 * Math.abs(Math.sin(t * 15)) * S(t, 1.05, 1.1) * (1 - S(t, 1.98, 2.02)), p[1] - 62 - 14 * u], tp = pttip(H[0], H[1], 1.05, 66, 1, PTT.tip), sh = 3 * Math.sin(t * 60) * S(t, 1.05, 1.1) * (1 - u);
    if (u < 1) { fglow(c, x, y, 104, "255,130,90", 0.8 * (1 - u)); c.save(); if (u > 0) { c.beginPath(); c.rect(x - 80, Y, 160, 200); c.clip(); } scard(c, x + sh, y, z, 8 * (1 - a), FC(), 1); c.restore(); if (u > 0) { var Z = []; for (i = 0; i <= 12; i++) Z.push([x - 30 + i * 5 + sh, Y + (i % 2 ? 5 : -2)]); KIT.trail(c, Z, BA.o, 6.4); KIT.trail(c, Z, FC(), 3.4); } }
    var o = 1 - S(t, 2.3, 2.6); if (t > 0.98 && o > 0) { var A = u > 0 && u < 1 ? [ex, Y] : u <= 0 ? [x - 30, top + 3] : [tp[0] + 30, tp[1] + 90], Q = []; for (i = 0; i <= 14; i++) { f = i / 14; Q.push([tp[0] + (A[0] - tp[0]) * f + 5 * Math.sin(f * 12 + t * 14) * u, tp[1] + (A[1] - tp[1]) * f + 26 * Math.sin(f * 3.14) * (0.2 + 0.8 * u) + 5 * Math.cos(f * 14 + t * 11) * u]); } c.save(); c.globalAlpha = o; [[BA.o, 5.6], [FC(), 3], ["rgba(255,214,190,.8)", 1.1]].forEach(function (q) { if (u < 1) KIT.trail(c, Q, q[0], q[1]); }); ptyarn(c, H[0] + 6, H[1] + 78, 26 * Math.sqrt(u) * o, t * 9 * (1 - S(t, 1.9, 2.1)) + 1, FC()); c.restore(); }
    hand(c, t, 0.62, 2.3, H[0], H[1], 1.05, 66, 1, t < 2.06 ? P.pinch : P.open); ptswirl(c, t, H[0], H[1], 80, 0.3, 0.8); grin(c, t, 0.7, 3.05, p[0] - 8, p[1] - 104, 28, 2.5, { k: 1 }); ptstars(c, t, 1.08, x - 30, top, 6, 40, 0.4); ptstars(c, t, 2.02, x, y + 30, 11, 90, 0.6); ptpetals(c, t, 2.02, x, y + 20, 12, 90, 0.6);
    var g = up(t, 1.95, 2.3), r = up(t, 2.5, 2.95), D = [p[0] + 62, p[1] - 56 + 30 * (1 - g)]; if (g > 0 && t < 3.4) ptdeed(c, D[0], D[1], 1.15 * (0.6 + 0.4 * g), 1, { sign: 1, wax: 1, col: O(), torn: r > 0 ? 0.12 + 0.88 * r : 0, a: Math.min(1, g * 1.6) * (1 - S(t, 3.05, 3.4)), gl: 0.4 }); ptflash(c, t, 2.5, D[0], D[1] + 48, 90, 0.3); ptthorn(c, ycurve([[D[0] - 6, D[1] + 104], [D[0] + 14, D[1] + 74], [D[0] - 8, D[1] + 46], [D[0] + 10, D[1] + 16], [D[0] - 4, D[1] - 14]], 6), 8, up(t, 2.38, 2.7) * (1 - S(t, 3.1, 3.3)));
  },
});
/* ---------- Fae Gold ---------- */
var FL = ["#e08a2e", "#d9562f", "#e6b43a", "#b8642a"];
L.push({
  id: "pact-fae-gold", n: "Fae Gold", k: 1, T: 3.6, hit: 1.7, b: [168, 4, 208, 156], bare: [4, 5, 13],
  w: "The hands scoop up a heap of autumn leaves and throw them high over your capital. On the way down they turn into coins. The very last coin lands, flips over and is a leaf again. The smile finds that extremely funny.",
  cast: [CAP], at: function (t) { return [F(0, 0, 0, 1, { sy: 1 + 0.05 * abump(t, 1.8, 1.9, 2.3, 2.5) })]; }, bk: function (c, t) { dim(c, this, t, 0.1, 2.9, 0.36); var q = cp(0, 0, 0); fglow(c, q[0], q[1] - 10, 120, "255,222,130", 0.8 * abump(t, 1.7, 1.95, 2.3, 2.7)); },
  fx: function (c, t) {
    var q = cp(0, 0, -10), p = cp(0, 34, 44), th = up(t, 0.98, 1.16), l = up(t, 0.62, 0.95), i, y = p[1] - 26 - 26 * l - 46 * th, me = this, lol = S(t, 2.85, 2.95) * 0.35 * Math.abs(Math.sin(t * 13)); ptswirl(c, t, p[0], p[1] - 50, 100, 0.05, 0.6); grin(c, t, 0.42, 3.25, p[0] + 74, p[1] - 118, 27, 2.8, { k: 0, lol: lol });
    [-1, 1].forEach(function (s) { hand(c, t, 0.24, 1.55, p[0] + s * (62 - 26 * l + 34 * th), y + 14, 1, s * (-50 + 26 * th), -s, M(P.rest, P.open, th)); });
    for (i = 0; i < 22; i++) { var T = 1.08 + (i % 11) * 0.022, u = S(t, T, T + 0.95), a = ((i * 0.618) % 1 - 0.5) * 2, g = up(t, 0.3, 0.55); if (u >= 1 || g <= 0) continue; var x0 = p[0] + a * 34, y0 = y + 6 - (1 - a * a) * 22 * KIT.rnd(i) - 4, x1 = q[0] + a * 54, y1 = q[1] + 8 - (i % 3) * 12, k = KIT.arcPos(u, x0, y0, x1, y1, 104 + (i % 5) * 12), sp = Math.sin(u * 14 + i); if (u > 0.42) scoin(c, k[0], k[1], 10.5, Math.cos(u * 15 + i)); else { c.save(); c.translate(k[0], k[1]); c.rotate(i * 1.3 + u * 9); c.scale(1.55 * g, 1.55 * g * (u > 0 ? 0.4 + 0.6 * Math.abs(sp) : 1)); nleaf(c, -8, 0, 1, 0, FL[i % 4]); c.restore(); } if (u > 0.4 && u < 0.5) tastar(c, k[0], k[1], 15, "#fff"); }
    pay(c, t, 1.95, q[0], q[1], "+10g"); var v = S(t, 1.75, 2.5), e = [p[0] - 8, p[1] - 6], w = S(t, 2.5, 2.72), z = 1 - S(t, 3.3, 3.55); if (v > 0 && z > 0) { k = KIT.arcPos(v, q[0] + 40, q[1] - 110, e[0], e[1], 26); if (v < 1) scoin(c, k[0], k[1], 14, Math.cos(v * 16)); else { var b = e[1] - 32 * Math.sin(w * 3.14); if (w < 0.5) scoin(c, e[0], b, 14, Math.cos(w * 9)); else { c.save(); c.translate(e[0], b); c.scale(z, z); nleaf(c, -18, 2, 2.4, -0.25, FL[0]); c.restore(); } } } ptstars(c, t, 2.62, e[0], e[1] - 26, 8, 50, 0.45);
  },
});
/* ---------- Whispering Glass ---------- */
L.push({
  id: "pact-whispering-glass", n: "Whispering Glass", k: 1, T: 3.3, hit: 1.6, b: [14, 386, 196, 147], bare: [64, 63, 50, 65], vs: ["No Demand open", "Demand open"], v1: { T: 3.7 },
  w: ["A crystal ball rises over an enemy capital and the hands circle around it. Fog clears inside the glass, and there are their cards, big and curved. Only you can see them.", "With an open Demand it doesn't stop at looking. A finger taps the glass, reaches one card, and flicks it out: it bursts into petals."],
  cast: [["cap1", "e", "c", { nr: 1 }]], at: function () { return [F(74, 0, 0)]; }, bk: function (c, t, v) { dim(c, this, t, 0.1, v ? 3 : 2.6, 0.42); },
  fx: function (c, t, v) {
    var q = cp(74, 0, -4), E = v ? 3 : 2.55, a = ptin(t, 0.32, E), p = [q[0] + 6, q[1] - 98], R = 47 * a, o = up(t, 1.2, 1.6), f = S(t, 2.12, 2.75), i; ptswirl(c, t, p[0], p[1], 100, 0.05, 0.65); grin(c, t, 0.45, E, p[0] + 116, p[1] - 28, 25, v ? 2.15 : 1.6, { k: v ? 0.9 : 0 }); if (a > 0) { KIT.trail(c, [[p[0], p[1] + 50], [q[0], q[1]]], "rgba(" + PT.c + "," + 0.35 * a + ")", 26); }
    [-1, 1].forEach(function (s) { if (t < 1.95 || !v || s < 0) { var g = t * 4 + (s > 0 ? 0 : 3.14); hand(c, t, 0.3, v && s > 0 ? 1.95 : E, p[0] + s * 78 + 7 * Math.cos(g), p[1] + 12 * Math.sin(g), 0.92, s * -58 + 8 * Math.sin(g), -s, P.rest); } });
    ptball(c, p[0], p[1], R, function () { if (o > 0) for (i = 0; i < 3; i++) { if (v && i === 2 && f > 0) continue; var s = i - 1; scard(c, p[0] + s * 24, p[1] + 4 + Math.abs(s) * 5, 1.12 * (0.5 + 0.5 * o), s * 15, FC(), o); } var m = 1 - 0.85 * o; for (i = 0; i < 5; i++) { c.save(); c.globalAlpha = m; eoval(c, p[0] + 26 * Math.sin(t * 2.6 + i * 1.3), p[1] - 24 + i * 13, 24, 12, i % 2 ? "rgba(240,214,255,.75)" : "rgba(170,116,220,.75)"); c.restore(); } });
    ptstars(c, t, 1.5, p[0], p[1], 9, 90, 0.6); if (v) { var k = up(t, 1.86, 2.06), tx = p[0] + 24, ty = p[1] + 6, hx = tx + 62 + 40 * (1 - k), hy = ty - 12 - 14 * (1 - k); hand(c, t, 1.62, 2.62, hx + 14 * abump(t, 2.1, 2.18, 2.3, 2.5), hy - 20 * abump(t, 2.1, 2.18, 2.3, 2.5), 0.92, -82 + 50 * abump(t, 2.1, 2.18, 2.3, 2.5), -1, P.point); ptflash(c, t, 2.1, tx, ty, 60, 0.3); if (f > 0 && f < 1) { var w = KIT.arcPos(f, tx, ty, tx + 74, ty + 74, 66); scard(c, w[0], w[1], 1.25, 15 + 380 * f, FC(), 1 - S(f, 0.85, 1)); } ptpop(c, t, 2.7, tx + 74, ty + 74, 50); ptpetals(c, t, 2.7, tx + 74, ty + 74, 14, 90, 0.7); abnum(c, t, 2.74, tx + 74, ty + 50, "-1"); }
  },
});
/* the page starts another version without these layers */
L.forEach(function (C) { ["v1", "v2"].forEach(function (v) { if (C[v]) ["bk", "st"].forEach(function (k) { if (C[k] && !C[v][k]) C[v][k] = C[k]; }); }); });
CARDS.pact = { n: "Pact", style: "pact", home: "pact", vibe: "A bargain with the Patron of the enchanted forest: fairy dust swirls, two elegant gloves float out of it, and a smile lights up between them. Charming, polite and full of flowers, until the thorns show and the smile gets too wide.", list: L };
})();
