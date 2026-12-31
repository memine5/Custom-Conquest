/* ===== Nature: the forest itself fights, wild and old. Roots, vines, leaves and trees wake up, no people, no faces; calm at first, then sudden and strong ===== */
(function () {
var OW = ["foot", "o", "s"], FO = ["foot", "e", "s"], CAP = ["cap1", "o", "c", { nr: 1 }], O = function () { return CARDS.nature.own || "#2f8f46"; }, S = KIT.seg, up = fseg, L = [], NON = function () { return []; };
GROUND.eaten = ["#a08c5c", "#b5a170", "#85734a", "g"]; SCEN.eaten = ["dead dead", "dead"];
var F = function (n, x, y, f, P, X) { var p = cp(n, x, y); return abf(p[0], p[1], f, P || {}, X); }, hop = function (t, a) { return { y: -13 * abump(t, a, a + 0.09, a + 0.12, a + 0.26) }; }, sprout = function (t, a, b) { return akf(t, [a, 0, a + 0.16, 1.14, a + 0.26, 1]) * (b ? 1 - up(t, b, b + 0.22) : 1); }, add = function (a, b) { return [a[0] + b[0], a[1] + b[1]]; };
/* ---------- Scavenge ---------- */
var SB = [[-32, 34], [2, 40], [36, 34]];
L.push({
  id: "nature-scavenge", n: "Scavenge", k: 1, T: 2, hit: 0.95, b: [204, 68, 136, 102], clear: [[237, 146, 14], [271, 152, 14], [305, 146, 14]],
  w: "Three big buds push out of the ground in front of your capital. They open, and a card stands in each. One card rises into your hand, the other two flowers close over theirs and sink away.",
  cast: [CAP], at: function () { return [F(0, 0, 0)]; },
  op: function (t, i) { return akf(t, [0.42 + i * 0.09, 0, 0.62 + i * 0.09, 1.15, 0.74 + i * 0.09, 1, i === 1 ? 1.55 : 1.15, 1, i === 1 ? 1.75 : 1.32, 0]); }, up: function (t, i) { return sprout(t, 0.06 + i * 0.09, i === 1 ? 1.7 : 1.3); },
  fx: function (c, t) {
    var me = this; [0, 2, 1].forEach(function (i) {
      var p = cp(0, SB[i][0], SB[i][1]), z = 1.45 * me.up(t, i), op = me.op(t, i), k = i === 1 ? S(t, 1.05, 1.7) : 0, e = k * k; if (z <= 0) return; fglow(c, p[0], p[1] - 26, 58 * op + 1, "255,226,130", 0.75 * op); eoval(c, p[0], p[1] + 3, 26 * z, 7 * z, "rgba(16,26,14,.35)");
      [-1, 1].forEach(function (s) { c.save(); c.translate(p[0], p[1] + 2); c.scale(s, 1); nleaf(c, 6, 0, 1.5 * z, -0.25); c.restore(); }); nbud(c, p[0], p[1], z, op, 0);
      if (op > 0.12 && k < 1) scard(c, p[0], p[1] - 16 - 24 * Math.min(1, op) - 150 * e + 2 * Math.sin(t * 6 + i), (0.55 + 0.6 * Math.min(1, op)) * (1 + 0.25 * k), [-7, 0, 7][i], O(), Math.min(1, op * 3) * (1 - S(k, 0.8, 1))); nbud(c, p[0], p[1], z, op, 1); cdust(c, t, 0.08 + i * 0.09, p[0], p[1], 5, 20, 0.35);
      if (i === 1) { KIT.ring(c, t, 1.02, p[0], p[1] - 36, 46, "#fff0b0", 0.4, 4); nbits(c, t, 1.08, p[0], p[1] - 40, 7, 46, 0.7); }
    });
  },
});
/* ---------- Forage ---------- */
L.push({
  id: "nature-forage", n: "Forage", k: 1, T: 2, hit: 1.2, b: [204, 68, 136, 102], clear: [[271, 150, 34]],
  w: "A bush full of red berries grows in front of your capital and starts to rustle. Two branches bend out of it and hold out your two cards like ripe fruit, a Trap card and an Event card.",
  cast: [CAP], at: function () { return [F(0, 0, 0)]; },
  fx: function (c, t) {
    var p = cp(0, 2, 40), u = sprout(t, 0.06, 1.72), w = abump(t, 0.4, 0.5, 0.72, 0.85) + 0.7 * abump(t, 1.28, 1.34, 1.4, 1.55); if (u <= 0) return;
    [-1, 1].forEach(function (s, i) {
      var r = up(t, 0.62 + i * 0.12, 0.98 + i * 0.12) * (1 - up(t, 1.5, 1.7)), f = S(t, 1.32 + i * 0.07, 1.8 + i * 0.07), tip = [p[0] + s * 66, p[1] - 62 + 4 * Math.sin(t * 7 + i) - 12 * abump(t, 1.3, 1.36, 1.4, 1.5)], P = bcurve([p[0] + s * 8, p[1] - 18], [p[0] + s * 74, p[1] - 20], tip, 14, r);
      if (P.length > 1) nvine(c, P, 9, { c: "#5d4426", h: "#8d6a3e", lf: 9 }, 0.45); var q = P[P.length - 1]; if (r > 0.3 && f <= 0) { fglow(c, q[0], q[1] - 6, 46, "255,226,130", 0.6 * r); scard(c, q[0], q[1] - 8, 1.25 * S(t, 0.72 + i * 0.12, 0.98 + i * 0.12), s * 9 + 4 * Math.sin(t * 7 + i), i ? O() : "#8a5a2c", 1); }
      if (f > 0 && f < 1) scard(c, tip[0], tip[1] - 8 - 150 * f * f, 1.25 * (1 + 0.2 * f), s * 9 * (1 - f), i ? O() : "#8a5a2c", 1 - S(f, 0.8, 1));
    });
    nbush(c, p[0], p[1] + 4, 1.95, u, t, 1, w, "#d8344a"); cdust(c, t, 0.1, p[0], p[1] + 4, 8, 46, 0.4); nbits(c, t, 0.46, p[0], p[1] - 40, 7, 60, 0.8); nbits(c, t, 1.3, p[0], p[1] - 40, 6, 70, 0.6);
  },
});
/* ---------- Summon Storm ---------- */
var NCL = ["#4a566c", "#6f7d97", "#8492ab"];
L.push({
  id: "nature-summon-storm", n: "Summon Storm", k: 1, T: 2.3, hit: 1.34, b: [327, 224, 136, 102], bare: [40],
  w: "Leaves lift off the ground and spin faster and faster into a whirlwind. Dark clouds gather on top of it, lightning strikes right into the middle, and the Storm Elemental stands there.",
  cast: [["storm", "o", "m"]], at: function (t) { var v = t - 1.26, u = akf(t, [1.26, 0.3, 1.42, 1.18, 1.56, 0.95, 1.68, 1]); return [v < 0 ? F(40, 0, 0, 1, {}, { h: 1 }) : F(40, 0, 0, 1, Object.assign({ sx: u, sy: u, y: -10 * abump(t, 1.26, 1.4, 1.46, 1.64) }), { r: S(t, 1.3, 1.5) })]; },
  a: function (t) { return abump(t, 0.05, 0.4, 1.5, 1.95); }, h: function (t) { return akf(t, [0.05, 20, 0.7, 126, 1.3, 140]); }, W: function (t) { return akf(t, [0.05, 70, 0.7, 52, 1.24, 40, 1.45, 90, 1.9, 130]); },
  bk: function (c, t) { var p = cp(40, 0, 0); eoval(c, p[0], p[1] + 2, 60, 18, "rgba(20,28,44," + 0.4 * this.a(t) + ")"); nwhirl(c, t, p[0], p[1], this.h(t), this.W(t), this.a(t), 0, 26); },
  fx: function (c, t) {
    var p = cp(40, 0, 0), a = abump(t, 0.5, 0.95, 1.45, 2), b = KIT.ez(S(t, 0.5, 1.05)), y = p[1] - 150, d = S(t, 1.45, 2), i;
    nwhirl(c, t, p[0], p[1], this.h(t), this.W(t), this.a(t), 1, 26); for (i = 0, Q = []; i < 9; i++) { var g = i * 0.7 + t * 2.4, r = (1 - b) * 90 + 44 + 50 * d; Q.push([p[0] + Math.cos(g) * r, y + Math.sin(g) * r * 0.3, (17 + 7 * KIT.rnd(i)) * (0.4 + 0.6 * b) * (1 - 0.5 * d)]);  if (b < 1) [-1, 1].forEach(function (k) { var q = Q[Q.length - (k > 0 ? 2 : 1)]; Q.push([q[0] + k * q[2] * 0.95, q[1] + q[2] * 0.3, q[2] * 0.68 * (1 - b * 0.4)]); }); } Q.push([p[0], y, 30 * b * (1 - d)]); nmass(c, Q, NCL, a);
    [1.24, 1.36].forEach(function (T, i) { var o = abump(t, T, T + 0.02, T + 0.09, T + 0.2), P = [[0, 12], [-16, 48], [10, 64], [-8, 104], [2, 146]].map(function (q) { return [p[0] + q[0] * (i ? -1 : 1), y + q[1]]; }); if (o <= 0) return; c.save(); c.globalAlpha = o; KIT.trail(c, P, BA.o, 17); KIT.trail(c, P, "#ffe04a", 11); KIT.trail(c, P, "#fffbe0", 4.4); c.restore(); });
    fflash(c, t, 1.25, p[0], p[1] - 40, 150, 0.35); KIT.ring(c, t, 1.28, p[0], p[1], 96, "#dff1ff", 0.45, 6); cdust(c, t, 1.28, p[0], p[1], 10, 52, 0.5); nbits(c, t, 1.28, p[0], p[1] - 30, 14, 130, 0.9);
  },
}); var Q;
/* ---------- Root Bridge ---------- */
var RBK, rk = function () { if (CMAP.W) return CMAP.rk || (CMAP.rk = wayCurve(CMAP.W.map(function (n, i, L) { var p = CMAP.cells[n].p, q = CMAP.cells[L[i ? i - 1 : 1]].p, d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return i && i < L.length - 1 ? p : [p[0] + ((q[0] - p[0]) * 9) / d, p[1] + ((q[1] - p[1]) * 9) / d]; }), 3)); return RBK || (RBK = wayCurve([[287, 99], [320, 91], [353, 97]], 3)); }, RBH = function (i, n) { return 9 * Math.pow(Math.max(0, Math.sin((3.1416 * i) / (n - 1))), 0.6); };
/* u = how far the roots reach from both ends (1 = they meet), l = leaves */
var nbridge = function (c, u, l, t) {
  if (u <= 0) return; var K = rk(), n = K.length, A = ["#7d5532", "#96693d"], m = Math.min(1, u) * (n / 2), i, j, side = [[0, 1], [n - 1, -1]]; c.save(); c.scale(CK, CK); c.lineJoin = c.lineCap = "round";
  if (u >= 1) { c.save(); c.translate(3, 7); wayLine(c, K, 0, "rgba(8,26,44,.38)", 15); c.restore(); }
  side.forEach(function (e) { var p = K[e[0]], q = Math.atan2(p[3], p[2]) + (e[1] > 0 ? 3.1416 : 0), g = Math.min(1, u * 3); [-0.95, 0, 0.95].forEach(function (d) { limbDraw(c, limbCurve([p[0], p[1]], [p[0] + Math.cos(q + d) * 13 * g, p[1] + Math.sin(q + d) * 11 * g], 3 * (d || 0.6), 3, 0.9), A[0]); }); });
  for (j = 0; j < 3; j++) side.forEach(function (e) { var P = [], N = Math.floor(Math.min(n / 2 + 1, m * (1 + 0.12 * (j - 1)))); for (i = 0; i < N; i++) { var I = e[1] > 0 ? i : n - 1 - i, free = u < 1 ? (i / N) * (1 - u) : 0, z = (j - 1) * (4.4 + 5 * free) + 2.3 * Math.sin(I / 8 + j * 2.1) + 5 * free * Math.sin(t * 9 + j * 2 + i / 5), k = K[I]; P.push([k[0] - k[3] * z, k[1] + k[2] * z - RBH(I, n) - 7 * free * free * (j + 1), 3.1 * (u < 1 ? 1 - 0.6 * Math.pow(i / N, 3) : 1)]); } if (P.length) limbDraw(c, P, A[j % 2]); });
  if (l > 0) for (i = 6, j = 0; i < n - 4; i += Math.max(4, Math.round(n / 7)), j++) { var s = j % 2 ? 1 : -1, k2 = K[i], z = Math.min(1.2, Math.max(0, l * 2.2 - j * 0.16)); if (z <= 0) continue; c.save(); c.translate(k2[0] - k2[3] * 6 * s, k2[1] + k2[2] * 6 * s - RBH(i, n)); c.rotate(Math.atan2(k2[2] * s, -k2[3] * s) + 0.5); c.scale(z > 1 ? 1 : z, z > 1 ? 1 : z); MP(c, "M0 0C3-5.4 9-5 12.5 0C9 4 3 4.4 0 0Z", "#55a83c", 1.3); ML(c, "M2 0H9", "#2f6d25", 1.2); c.restore(); } c.restore();
};
L.push({
  id: "nature-root-bridge", n: "Root Bridge", k: 1, T: 2.6, hit: 0.75, b: [257, 38, 126, 94.5], clear: [[287, 99, 14], [353, 97, 14]],
  w: "Thick roots burst out of both coasts and reach for each other over the water. They meet in the middle, twist together and grow leaves. Your units can walk across right away. The bridge stays for three turns.",
  cast: [CAP, OW], at: function (t) { var K = rk(), n = K.length, u = S(t, 1.5, 2.3), I = Math.round(u * (n - 1)), w = Math.sin(u * 22) * (u > 0 && u < 1), a = u <= 0 ? cp(0, 13, -2) : [K[I][0] * CK, (K[I][1] - RBH(I, n) - 1) * CK], b = cp(1, -6, -4), p = u < 0.12 ? mix2(cp(0, 13, -2), a, u / 0.12) : u > 0.9 ? mix2(a, b, (u - 0.9) / 0.1) : a; return [F(0, -8, 0), abf(p[0], p[1], 1, { y: -5 * Math.abs(w) - 13 * abump(t, 0.95, 1.04, 1.07, 1.2), r: 5 * (u > 0 && u < 1) })]; },
  bk: function (c, t) { var a = cp(0, 18, -13), b = cp(1, -15, -10); nbridge(c, KIT.ez(S(t, 0.2, 0.95)), up(t, 1, 1.5), t); [a, b].forEach(function (p) { cdust(c, t, 0.18, p[0], p[1], 8, 34, 0.45); ebitsAt(c, t, 0.18, p[0], p[1], 7, 50, 0.6, function (i) { cstone(c, 4 + (i % 3) * 2, "#6b4a2e"); }); }); },
  fx: function (c, t) { var K = rk(), k = K[K.length >> 1], p = [k[0] * CK, (k[1] - 8) * CK]; KIT.ring(c, t, 0.94, p[0], p[1], 46, "#eaffd0", 0.35, 5); nbits(c, t, 0.94, p[0], p[1], 9, 60, 0.8); },
});
/* ---------- Strangling Vines ---------- */
var VG = [[13, "a"], [15, "b"]], VH = [1.02, 1.2, 1.62];
L.push({
  id: "nature-strangling-vines", n: "Strangling Vines", k: 2, T: 2.5, hit: 1.06, b: [255, 134, 164, 123], bare: [13, 15],
  w: "In every space you control with enemies in it, thick thorny vines shoot up on both sides of the group. They lean back, then lash across it, first from the left, then from the right, and slip back into the ground.",
  cast: [FO, FO, ["fighter", "e", "s"], FO], at: function (t) { var h = function (d) { var v = t - 1.03 - d, P = abhurt(t < 1.6 + d ? v : t - 1.63 - d); if (P.x && t > 1.18 && t < 1.6) P.x = -P.x; return P; }, w = hop(t, 0.36); return [F(13, -9, -5, 1, t < 1 ? w : h(0)), F(13, 9, 5, -1, t < 1 ? w : h(0.02)), F(15, -3, -8, -1, t < 1.1 ? w : h(0.06)), F(15, 7, 6, -1, t < 1.1 ? w : h(0.08))]; },
  V: function (c, t, n, k, front) {
    [-1, 1].forEach(function (s, i) {
      if ((s > 0) !== front) return; var T = k * 0.06, a = cp(n, s * 25, front ? 9 : -5), g = up(t, 0.12 + 0.1 * i + T, 0.5 + 0.1 * i + T) * (1 - up(t, 1.95 + T, 2.3 + T)), h = 122 * g; if (g <= 0.03) return;
      /* b = where the tip leans: 1 far back, -1 lashed across the group */
      var b = akf(t, [0.5, 0.1, 0.88 + 0.16 * i, 1, 1.0 + 0.16 * i + T, -1.25, 1.2 + 0.16 * i, -0.8, 1.5, 0.9, 1.62 + T, -1.2, 1.9, 0.1]), low = Math.max(0, -b), sway = 5 * Math.sin(t * 6 + n + i);
      nvine(c, bcurve(a, [a[0] + s * 34 * Math.max(b, 0.25) + sway, a[1] - h * (1.05 - 0.1 * low)], [a[0] + s * 74 * b + sway, a[1] - h * (0.92 - 0.72 * low)], 16, 1), 18 * Math.min(1, g * 1.5), { c: "#2c5a2b", h: "#6fa544", th: 11, lf: g > 0.8 ? 7 : 0 }, 0.24);
    });
  },
  bk: function (c, t) { var me = this; VG.forEach(function (g, k) { me.V(c, t, g[0], k, false); }); },
  fx: function (c, t) { var me = this; VG.forEach(function (g, k) { me.V(c, t, g[0], k, true); var p = cp(g[0], 0, 0), T = k * 0.06; [-1, 1].forEach(function (s, i) { var a = cp(g[0], s * 25, s > 0 ? 9 : -5); cdust(c, t, 0.12 + 0.1 * i + T, a[0], a[1], 6, 22, 0.4); KIT.spark(c, t, VH[i] - 0.02 + T, p[0] - s * 8, p[1] - 26, 26, "#fff3b8"); nbits(c, t, VH[i] - 0.02 + T, p[0], p[1] - 26, 7, 60, 0.7); }); KIT.spark(c, t, 1.62 + T, p[0], p[1] - 24, 34, "#fff3b8"); abnum(c, t, 1.06 + T, p[0], p[1] - 58, "1"); }); },
});
/* ---------- Hunted ---------- */
var HB = [[-31, -9, 1.15], [-15, -19, 1.05], [8, -21, 1.2], [29, -11, 1.1], [-28, 13, 1.1], [-8, 21, 1.15], [15, 20, 1.05], [32, 9, 1.15]];
L.push({
  id: "nature-hunted", n: "Hunted", k: 1, T: 2.4, hit: 1.5, b: [274, 216, 126, 94.5], bare: [26], vs: ["When it triggers", "When you place it"],
  w: ["Bushes grow up all around the enemies. In their dark, amber eyes open, pair after pair. The units move close together. Claws tear the ground in front of them, and that mark stays with the group until the guardian comes.", "A paw print presses into the ground. Only you see it."],
  cast: [FO, FO, FO], P: function (t) { var u = 1 - 0.36 * up(t, 0.7, 1.15); return u; }, at: function (t) { var u = this.P(t), sh = Math.sin(t * 60) * 1.4 * abump(t, 0.9, 1, 1.9, 2.1); return [F(26, -13 * u, -13 * u, -1, Object.assign({ x: sh, r: 3 * (1 - u) }, hop(t, 1.62))), F(26, 14 * u, -11 * u, 1, Object.assign({ x: -sh }, hop(t, 1.64))), F(26, 0, -1 * u - 1, t > 1 && t < 1.4 ? -1 : 1, Object.assign({ x: sh * 0.7 }, hop(t, 1.6)))]; },
  U: function (t, i) { return sprout(t, 0.1 + ((i * 3) % 8) * 0.05, 1.95); },
  BU: function (c, t, back) { var me = this; HB.forEach(function (q, i) { if (q[1] < 0 !== back) return; var p = cp(26, q[0], q[1]), u = me.U(t, i), a = 0.62 + ((i * 5) % 8) * 0.1, e = abump(t, a, a + 0.1, 1.85, 1.95), bl = 1 - abump(t, a + 0.36, a + 0.4, a + 0.42, a + 0.48), w = abump(t, a - 0.14, a - 0.06, a + 0.04, a + 0.16); nbush(c, p[0], p[1], q[2] * 1.25, u, t, i, w); if (e > 0) { eoval(c, p[0], p[1] - 19 * q[2], 16, 10, "rgba(12,20,12," + 0.75 * e + ")"); fglow(c, p[0], p[1] - 19 * q[2], 26, "255,180,50", 0.5 * e); feyes(c, p[0], p[1] - 19 * q[2], 1.05, e * bl, "#ffb52e"); } }); },
  bk: function (c, t) { this.BU(c, t, true); var p = cp(26, 0, 0); nclaw(c, p[0] - 1, p[1] + 21, 0.95, S(t, 1.5, 1.74)); },
  fx: function (c, t) { this.BU(c, t, false); var p = cp(26, 0, 0), a = 1 - up(t, 1.95, 2.15); if (t > 1.42 && a > 0) { nclaw(c, p[0] - 1, p[1] + 21, 0.95, S(t, 1.5, 1.74)); } cdust(c, t, 1.52, p[0], p[1] + 26, 5, 30, 0.3); nbits(c, t, 1.95, p[0], p[1], 8, 90, 0.6); },
  st: null, v1: { T: 1.6, hit: 0.9, cast: [], at: NON, fx: function (c, t) { nplace(c, "paw", cp(26, 0, 0), t); cdust(c, t, 0.5, cp(26, 0, 0)[0], cp(26, 0, 0)[1], 6, 26, 0.35); }, st: function (c, t) { if (t >= 1.6) nplace(c, "paw", cp(26, 0, 0), t, 1); } },
});
/* ---------- Sinkhole ---------- */
/* u = how far it has fallen in, r = roots over it (0 to 1) */
var nhole = function (c, x, y, u, r) { if (u <= 0.02) return; eoval(c, x, y, 66 * u + 5, 31 * u + 4, BA.o); eoval(c, x, y, 66 * u, 31 * u, "#8a6540"); eoval(c, x, y + 3 * u, 59 * u, 26 * u, "#5a3d26"); eoval(c, x, y + 5 * u, 51 * u, 21 * u, "#33211a"); eoval(c, x, y + 8 * u, 40 * u, 15 * u, "#150d10"); };
L.push({
  id: "nature-sinkhole", n: "Sinkhole", k: 1, T: 2.4, hit: 0.95, b: [274, 216, 126, 94.5], bare: [26], vs: ["When it triggers", "When you place it"],
  w: ["Cracks race through the ground under the enemies, then it gives way. Two units tumble into a dark hole, the third jumps back just in time. Thick roots reach over the hole and pull it shut again.", "A fine crack runs through the ground. Only you see it."],
  cast: [["foot", "e", "s", { clip: 1 }], ["foot", "e", "s", { clip: 1 }], FO], at: function (t) {
    var f = function (x, y, s, a) { var v = S(t, a, a + 0.5), p = cp(26, x, y), q = cp(26, x * 0.45, 0), g = v * v, X = p[0] + (q[0] - p[0]) * v, Y = q[1] + 14, lift = 70 * Math.sin(Math.min(1, v * 1.4) * 1.57) * (1 - v); if (v >= 1) return abf(X, Y, s, {}, { h: 1 }); return abf(X, v > 0 ? Y : p[1], s, { x: Math.sin(t * 60) * 1.4 * abump(t, 0.35, 0.42, a - 0.03, a), y: v > 0 ? -(Y - p[1]) / AZ.s * (1 - v) - lift * 0.4 + 150 * g : 0, r: 210 * g * s, k: { "k-spear": [-50 * v, 28, 6], "k-shield": [40 * v, -20, 11] } }, { r: 1 - S(v, 0, 0.2), c: v > 0 ? 1 : 0 }); }, u = up(t, 0.72, 1.02), a = cp(26, 15, 2), b = cp(26, 27, -21), p = mix2(a, b, u);
    return [f(-13, -8, -1, 0.76), f(2, 1, 1, 0.84), abf(p[0], p[1], -1, { x: Math.sin(t * 60) * 1.4 * abump(t, 0.35, 0.42, 0.68, 0.72), y: -44 * Math.sin(u * 3.1416), r: 12 * Math.sin(u * 3.1416) + 16 * abump(t, 1.02, 1.1, 1.2, 1.5) })]; },
  H: function (t) { return akf(t, [0.68, 0, 0.8, 1.06, 0.9, 1, 1.72, 1, 2.1, 0]); },
  R: function (c, t, w) { var p = cp(26, 0, -2), g = KIT.ez(S(t, 1.35, 1.75)), k = this.H(t), o = 1 - up(t, 2.12, 2.34), i; if (g <= 0 || o <= 0) return; c.save(); c.globalAlpha = o; for (i = 0; i < 6; i++) { var a = [0.5, 1.4, 2.6, 3.6, 4.6, 5.7][i], b = a + 2.7, A = [p[0] + Math.cos(a) * 79, p[1] + Math.sin(a) * 36 + 2], Z = [p[0] + Math.cos(b) * 66 * Math.max(k, 0.5), p[1] + Math.sin(b) * 29 * Math.max(k, 0.5)], M = [p[0] + 14 * Math.cos(a + 1.5), p[1] - 18 + 12 * Math.sin(a + 1.5)]; nvine(c, bcurve(A, M, Z, 14, g), 13, { c: NR.c, h: NR.h, lf: 7 }, 0.18); } c.restore(); },
  bk: function (c, t) { var p = cp(26, 0, -2); ncrack(c, p[0], p[1] - 4, 1.6, S(t, 0.1, 0.55), t < 1.4 ? 1 : 0); nhole(c, p[0], p[1], this.H(t)); if (t > 1.95) { c.save(); c.globalAlpha = up(t, 1.95, 2.15); eoval(c, p[0], p[1], 42, 16, "rgba(90,61,38,.5)"); eoval(c, p[0], p[1] - 1, 27, 8, "rgba(138,101,64,.6)"); c.restore(); } this.R(c, t); },
  fx: function (c, t) { var p = cp(26, 0, -2); [-1, 1].forEach(function (s) { cdust(c, t, 0.7, p[0] + s * 62, p[1] + 6, 6, 24, 0.4); }); ebitsAt(c, t, 0.68, p[0], p[1], 9, 120, 0.6, function (i) { cstone(c, 5 + (i % 3) * 2, ["#8a6540", "#6b4a2e", "#a98254"][i % 3]); }); abnum(c, t, 1.12, p[0] - 6, p[1] - 30, "2"); cdust(c, t, 2.02, p[0], p[1], 9, 50, 0.32); },
  st: null, v1: { T: 1.6, hit: 0.9, cast: [], at: NON, fx: function (c, t) { nplace(c, "crack", cp(26, 0, 0), t); }, st: function (c, t) { if (t >= 1.6) nplace(c, "crack", cp(26, 0, 0), t, 1); } },
});
/* ---------- Brambles ---------- */
var BR = [[-36, -4, -14, -30, 8, -15, 0.5], [34, -8, 14, -34, -10, -17, 0.56], [-38, 8, -22, -22, -2, 0, 0.62], [37, 7, 24, -24, 4, 1, 0.55], [-26, 19, -12, -16, 18, 13, 0.66], [28, 19, 10, -14, -18, 15, 0.7]];
L.push({
  id: "nature-brambles", n: "Brambles", k: 1, T: 2.2, hit: 1, b: [274, 216, 126, 94.5], bare: [26], vs: ["When it triggers", "When you place it"],
  w: ["Thick thorn branches burst out of the ground around the enemies and right between them, until nobody can move. They pull the group tight, then sink down to a low ring of thorns that stays as long as the units are Frozen.", "The tips of three thorns poke out of the ground. Only you see it."],
  cast: [FO, FO, FO], at: function (t) { var q = 1 - 0.18 * up(t, 0.9, 1.1), s = Math.sin(t * 46) * 2.4 * abump(t, 0.75, 0.85, 1.3, 1.6), d = function (x, y, f, a) { return F(26, x * q, y * q, f, Object.assign({ r: s * f, x: s * 0.6 }, hop(t, a))); }; return [d(-14, -6, -1, 0.46), d(14, -5, 1, 0.5), d(0, 7, 1, 0.54)]; },
  D: function (c, t, front) { var g2 = 1 - up(t, 1.45, 1.85); BR.forEach(function (b) { if (b[1] > 0 !== front) return; var u = KIT.ez(S(t, b[6] - 0.08, b[6] + 0.24)) * (1 - up(t, 1.45, 1.85)), A = cp(26, b[0], b[1]), M = cp(26, b[2], b[3] - 8 * abump(t, 0.9, 1, 1.05, 1.3)), Z = cp(26, b[4], b[5]); if (u > 0.03 && g2 > 0) nvine(c, bcurve(A, M, Z, 16, u), 14, NT, 0.35); }); this.G(c, t, front); },
  /* the low ring that stays */
  G: function (c, t, front) { var n = 9, p = cp(26, 0, 1), i, L = []; for (i = 0; i < n; i++) { var a = (i * 6.283) / n + 0.2, u = akf(t, [1.4 + (i % 3) * 0.05, 0, 1.62 + (i % 3) * 0.05, 1.15, 1.75 + (i % 3) * 0.05, 1]); if (Math.sin(a) > 0.05 !== front || u <= 0.05) continue; L.push([a, u]); } L.sort(function (a, b) { return Math.sin(a[0]) - Math.sin(b[0]); }).forEach(function (q) { var A = [p[0] + Math.cos(q[0] - 0.5) * 66, p[1] + Math.sin(q[0] - 0.5) * 31], Z = [p[0] + Math.cos(q[0] + 0.5) * 66, p[1] + Math.sin(q[0] + 0.5) * 31], M = [p[0] + Math.cos(q[0]) * 74, p[1] + Math.sin(q[0]) * 35 - 34 * q[1]]; nvine(c, bcurve(A, M, Z, 10, 1), 9 * Math.min(1, q[1]), { c: NT.c, h: NT.h, th: 6 * Math.min(1, q[1]) }, 0.7); }); },
  bk: function (c, t) { this.D(c, t, false); }, fx: function (c, t) { this.D(c, t, true); BR.forEach(function (b) { var A = cp(26, b[0], b[1]); cdust(c, t, b[6] - 0.08, A[0], A[1], 5, 20, 0.35); }); var p = cp(26, 0, 0); ebitsAt(c, t, 0.5, p[0], p[1], 10, 90, 0.7, function (i) { cstone(c, 4 + (i % 3) * 2, "#6b4a2e"); }); }, st: function (c, t) { if (t >= 2.2) this.G(c, t, true); },
  v1: { T: 1.6, hit: 0.9, cast: [], at: NON, fx: function (c, t) { nplace(c, "tip", cp(26, 0, 2), t); }, st: function (c, t) { if (t >= 1.6) nplace(c, "tip", cp(26, 0, 2), t, 1); } },
});
/* ---------- Ambush ---------- */
var AT = [[-39, -17, 1], [40, -17, -1], [-47, 13, 1], [47, 13, -1]];
L.push({
  id: "nature-ambush", n: "Ambush", k: 2, T: 2.6, hit: 1.1, b: [254, 200, 168, 126], bare: [26], vs: ["When it triggers", "When you place it"],
  w: ["The trees around the enemies start to rustle. Vines drop from their crowns and your hidden soldiers slide down on them, on all sides of the group. The enemies are surrounded and the battle begins.", "A leafy bush rustles once and stands still. It is the sign of your hidden units. Only you see it."],
  cast: [FO, FO, OW, OW, OW, OW], at: function (t) {
    var L = [F(26, -7, -2, t > 0.6 && t < 0.8 ? 1 : -1, hop(t, 0.98)), F(26, 8, 3, t > 0.7 && t < 0.9 ? -1 : 1, hop(t, 1.02))]; AT.forEach(function (q, i) { var a = 0.72 + i * 0.1, u = S(t, a, a + 0.36), e = u * u * (0.4 + 0.6 * u), p = cp(26, q[0] * 0.58, q[1] + (q[1] < 0 ? 2 : 3)), l = abump(t, a + 0.35, a + 0.4, a + 0.42, a + 0.56), run = 7 * up(t, 1.55, 1.7); L.push(u <= 0 ? abf(p[0], p[1], q[2], {}, { h: 1 }) : abf(p[0] + q[2] * run, p[1], q[2], { y: -140 * (1 - e), sy: 1 - 0.18 * l, sx: 1 + 0.12 * l, r: (1 - u) * 8 * q[2], o: Math.min(1, u * 5), k: { "k-spear": u < 1 ? [-20, 28, 6, 0, 0] : [18 * up(t, 1.55, 1.7), 28, 6, 4 * up(t, 1.55, 1.7), 0] } }, { r: S(u, 0.7, 1) })); }); return L; },
  W: function (c, t, back) { AT.forEach(function (q, i) { if (q[1] < 0 !== back) return; var p = cp(26, q[0], q[1] - 3), a = 0.72 + i * 0.1, u = sprout(t, 0.04 + i * 0.04, 2.1), v = up(t, a - 0.12, a + 0.08) * (1 - up(t, a + 0.5, a + 0.75)), s = cp(26, q[0] * 0.58, q[1] + (q[1] < 0 ? 2 : 3)); if (v > 0) { var w = 5 * Math.sin(t * 16 + i); nvine(c, bcurve([s[0], s[1] - 82], [s[0] + w * 0.3, s[1] - 50], [s[0] + w, s[1] - 82 + 66 * v], 10, 1), 5.4, { c: NV.c, h: NV.h, lf: 7 }, 0.8); } ntree(c, p[0], p[1], 1.16, u, t, i, abump(t, 0.36, 0.46, 1.1, 1.3)); }); },
  bk: function (c, t) { this.W(c, t, true); }, fx: function (c, t) { this.W(c, t, false); AT.forEach(function (q, i) { var p = cp(26, q[0] * 0.58, q[1]), a = 0.72 + i * 0.1; nbits(c, t, a - 0.2, p[0], p[1] - 66, 6, 60, 0.9); cdust(c, t, a + 0.35, p[0], p[1] + 5, 6, 24, 0.35); }); var m = cp(26, 0, -8), u = abump(t, 1.62, 1.68, 1.95, 2.1); if (u > 0) { c.save(); c.globalAlpha = Math.min(1, u); c.translate(m[0], m[1] - 72); c.scale(u, u); [-1, 1].forEach(function (s) { c.save(); c.rotate(s * 0.75); KIT.trail(c, [[0, 18], [0, -22]], BA.o, 9); KIT.trail(c, [[0, 18], [0, -22]], "#e6edf4", 5); KIT.trail(c, [[-8, 10], [8, 10]], BA.o, 8); KIT.trail(c, [[-8, 10], [8, 10]], "#edbf45", 4.4); c.restore(); }); c.restore(); KIT.spark(c, t, 1.66, m[0], m[1] - 76, 18, "#fff3b8"); } },
  st: null, v1: { T: 1.6, hit: 0.9, cast: [], at: NON, fx: function (c, t) { nplace(c, "bush", cp(26, 0, 0), t); nbits(c, t, 0.55, cp(26, 0, 0)[0], cp(26, 0, 0)[1] - 20, 5, 40, 0.6); }, st: function (c, t) { if (t >= 1.6) nplace(c, "bush", cp(26, 0, 0), t, 1); } },
});
/* ---------- Bountiful harvest ---------- */
var BT = [[14, 0], [25, 0.07], [16, 0.14], [27, 0.21]];
L.push({
  id: "nature-bountiful-harvest", n: "Bountiful harvest", k: 1, T: 2.7, hit: 1.05, b: [206, 56, 296, 222], own: [16, 25, 27], bare: [14, 16, 25, 27],
  w: "In each of your regions a small tree shoots up, heavy with golden fruit. The fruit drops, turns into coins as it bounces and rolls home to your capital. 2g for every region.",
  cast: [CAP], at: function (t) { return [F(0, 0, 0, 1, { sy: 1 + 0.05 * abump(t, 2, 2.06, 2.1, 2.2), sx: 1 + 0.04 * abump(t, 2.05, 2.1, 2.15, 2.25) })]; },
  fx: function (c, t) {
    var K = cp(0, 0, -4); (this.BT || BT).forEach(function (g) { var T = g[1], p = cp(g[0], 0, 2), u = sprout(t, 0.1 + T, 1.75 + T), i; fglow(c, p[0], p[1] - 60, 74 * u + 1, "255,214,90", 0.5 * abump(t, 0.4 + T, 0.62 + T, 0.95 + T, 1.2 + T)); ntree(c, p[0], p[1], 1.2, u, t, g[0], abump(t, 0.78 + T, 0.84 + T, 0.95 + T, 1.1 + T), t < 0.92 + T ? S(t, 0.42 + T, 0.72 + T) : 0); cdust(c, t, 0.1 + T, p[0], p[1], 6, 26, 0.4);
      if (t >= 0.92 + T) for (i = 0; i < 4; i++) { var q = NFR[i], a = [p[0] + q[0] * 1.2, p[1] + q[1] * 1.2], b = [p[0] + (i - 1.5) * 20, p[1] + 6 + (i % 2) * 8], f = S(t, 0.92 + T, 1.1 + T), h = S(t, 1.1 + T, 1.26 + T), r = S(t, 1.3 + T + i * 0.04, 1.86 + T + i * 0.05); if (r >= 1) continue; if (f < 1) nfruit(c, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f * f, 9); else { var e = r * r * (3 - 2 * r), m = r > 0 ? mix2(b, K, e) : b; scoin(c, m[0], m[1] - 13 * Math.sin(h * 3.1416) - 9 * Math.abs(Math.sin(r * 12)), 14 * (1 - 0.3 * e), r > 0 ? Math.cos(r * 20) : Math.cos(h * 6.28)); } } });
    fglow(c, K[0], K[1] - 24, 90, "255,214,90", 0.6 * abump(t, 1.86, 1.98, 2.1, 2.4)); KIT.burst(c, t, 1.9, K[0], K[1] - 20, ["#f2bf3e", "#fff3b8"], 10, 60, 0.5, 5); abnum(c, t, 1.92, K[0], K[1] - 62, "+8g");
  },
});
/* ---------- Locust swarm ---------- */
var LC = [23, 24, 25, 38];
L.push({
  id: "nature-locust-swarm", n: "Locust swarm", k: 2, T: 2.7, hit: 1.15, b: [118, 212, 208, 156], own: [], aft: { eat: LC }, clear: [[262, 286, 15]],
  w: "A dark, humming cloud of locusts rolls over the region. Trees and flowers behind it are bare, only stripped branches are left. The income banner of the region is full of holes and pays nothing this turn.",
  cast: [FO], mx: function (t) { return akf(t, [0.05, 128, 0.45, 158, 1.75, 296, 2.25, 390]); }, at: function (t) { var a = abump(t, 1.05, 1.15, 1.5, 1.6); return [F(38, 8, 4, -1, { r: Math.sin(t * 30) * 7 * a, x: 4 * a, k: { "k-spear": [Math.sin(t * 26) * 30 * a, 28, 6] } })]; },
  /* in the game: the middle of the real region and how much wider it is, and the place of its banner (none = not seen) */ RX: [262, 285, 1], BN: [262, 289],
  X: function (x) { return (this.RX[0] + (x - 262) * this.RX[2]) * CK; },
  bk: function (c, t) { var B = this.B, x = this.X(this.mx(t) - 14); if (CMAP.cut) return CMAP.cut(LC, function (c) { c.beginPath(); c.rect(x - 4e3, B[1] - 400, 4e3, B[3] + 800); }); if (!this.fa) return; c.save(); cpath(c, LC); c.clip(); c.beginPath(); c.rect(B[0] - 9, B[1] - 9, Math.max(0, x - B[0]), B[3] + 18); c.clip(); c.drawImage(this.fa, B[0], B[1], B[2], B[3]); c.restore(); },
  N: function (c, t) { if (!this.BN) return; var p = [this.BN[0] * CK, this.BN[1] * CK], h = S(this.mx(t), 250, 276); smap(c, p[0], p[1], 1.25, function (c) { IT.banner.f(c, 0, 2); }); if (h <= 0) return; [[-6, -20, 3.1], [5, -11, 3.5], [6.4, -21.6, 2.2], [-5.6, -11.4, 2.5], [0.6, -17, 2.7]].forEach(function (q, i) { var r = q[2] * Math.min(1, Math.max(0, h * 3 - i * 0.4)) * 1.25 * CK, x = p[0] + q[0] * 1.25 * CK, y = p[1] + q[1] * 1.25 * CK; if (r < 1) return; eoval(c, x, y, r + 1.6, r * 1.1 + 1.6, BA.o); c.save(); c.globalCompositeOperation = "destination-out"; eoval(c, x, y, r, r * 1.1, "#000"); c.restore(); }); },
  fx: function (c, t) {
    this.N(c, t); var X = this.X(this.mx(t)), y = this.RX[1] * CK, a = 1 - S(t, 2.1, 2.4), Q = [], i; for (i = 0; i < 22; i++) { var v = i / 21, q = (KIT.rnd(i + 4) - 0.5) * 2; Q.push([X + q * 62 + 12 * Math.sin(t * 5 + i), y - 128 + 226 * v + 10 * Math.cos(t * 6 + i * 2), 25 + 11 * KIT.rnd(i + 9)]); }
    [["#2c2a16", 0.5, 1.12, 0], ["#211f10", 0.55, 0.74, 3]].forEach(function (k) { if (a <= 0) return; c.save(); c.globalAlpha = k[1] * a; c.fillStyle = k[0]; c.beginPath(); Q.forEach(function (q) { var R = q[2] * k[2]; c.moveTo(q[0] + k[3] + R, q[1] + k[3]); c.ellipse(q[0] + k[3], q[1] + k[3], R, R * 0.86, 0, 0, 6.283); }); c.fill(); c.restore(); }); nbugs(c, t, X, y - 12, 84, 132, 96, a); nbugs(c, t * 1.2, X - 8, y - 12, 130, 140, 22, a);
    var me = this; LC.forEach(function (n) { var p = cp(n, 0, -8), k = ((p[0] / CK - me.RX[0]) / me.RX[2] + 134) / 180; ebitsAt(c, t, 0.35 + k * 1.3, p[0], p[1], 8, 80, 0.9, function (i) { nleaf(c, 0, 0, 0.8, 0, i % 2 ? "#5fae44" : "#8a9a3a"); }); });
  },
  st: function (c, t) { if (t >= 2.7) this.N(c, t); },
});
/* ---------- Whirlpool ---------- */
var WS = [[95, -4, 6, 1], [96, 6, -27, 1]];
L.push({
  id: "nature-whirlpool", n: "Whirlpool", k: 1, T: 2.4, hit: 1.2, b: [58, 112, 160, 120],
  w: "Around every Warship you own the sea starts to turn. The wind blows into the sails, small lightning runs up the mast, and the ship has Storm surge. A slow ring of turning water stays under it for this turn.",
  cast: [["warship", "o", "m"], ["warship", "o", "m"]], at: function (t) { return WS.map(function (q, i) { var s = t - i * 0.12, a = abump(s, 0.15, 0.6, 1.5, 2.1), w = abump(s, 0.8, 0.95, 1.5, 1.9); return F(q[0], q[1], q[2], q[3], { r: 7 * Math.sin(s * 8) * a, y: -4 * Math.abs(Math.sin(s * 8)) * a - 7 * w, sx: 1 + 0.05 * w, sy: 1 + 0.05 * w }); }); },
  R: function (c, t, side) { WS.forEach(function (q, i) { var p = cp(q[0], q[1], q[2] - 3), s = t - i * 0.12, a = S(s, 0.08, 0.5); nring(c, p[0], p[1], 58 + 22 * a - 6 * S(s, 1.7, 2.2), t * akf(t, [0, 0.9, 1, 1, 2.4, 1]), a * (1 - 0.3 * S(s, 1.7, 2.2)), side); }); },
  bk: function (c, t) { WS.forEach(function (q, i) { var p = cp(q[0], q[1], q[2] - 3), a = S(t - i * 0.12, 0.08, 0.5); eoval(c, p[0], p[1], 84 * a, 31 * a, "rgba(14,62,92,.45)"); }); this.R(c, t, 0); },
  fx: function (c, t) {
    this.R(c, t, 1); var A = this.at(t); WS.forEach(function (q, i) { var p = cp(q[0], q[1], q[2] - 3), s = t - i * 0.12, z = AZ.m; [0, 1, 2].forEach(function (j) { var v = S(s, 0.5 + j * 0.13, 1.1 + j * 0.13), y = p[1] - 46 - j * 22; if (v <= 0 || v >= 1) return; var P = [], k; for (k = 0; k <= 10; k++) P.push([p[0] - 130 + 190 * v - 74 + k * 8, y + 7 * Math.sin(k * 0.55 + t * 6)]); c.save(); c.globalAlpha = Math.sin(v * 3.14); KIT.trail(c, P, "rgba(20,60,80,.45)", 9); KIT.trail(c, P, "#f2ffff", 5); c.restore(); });
      var lo = abp(A[i], z, "", 2, 8), hi = abp(A[i], z, "", 2, -62); [1.12, 1.28, 1.46].forEach(function (T, j) { var o = abump(s, T, T + 0.02, T + 0.08, T + 0.16), P = [], k; if (o <= 0) return; for (k = 0; k <= 4; k++) P.push([lo[0] + ((hi[0] - lo[0]) * k) / 4 + (k % 4 ? (k % 2 ? 9 : -9) * (j % 2 ? -1 : 1) : 0), lo[1] + ((hi[1] - lo[1]) * k) / 4]); c.save(); c.globalAlpha = o; KIT.trail(c, P, BA.o, 9); KIT.trail(c, P, "#ffe04a", 5.6); KIT.trail(c, P, "#fffbe0", 2.2); c.restore(); }); fflash(c, s, 1.28, hi[0], hi[1], 44, 0.4); KIT.ring(c, s, 1.3, p[0], p[1], 96, "#dff9ff", 0.5, 5); c.save(); c.translate(p[0], p[1]); csplash(c, s, 0.2, 0, 70, 18, 12); csplash(c, s, 1.3, 0, 84, 26, 14); c.restore(); });
  },
  st: function (c, t) { if (t >= 2.4) this.R(c, t, 1); },
});
/* ---------- Verdant growth ---------- */
/* the open flower stands still for a moment: painted once */
var VBP = null; function VBUD(c, x, y, z) { if (!VBP) { VBP = document.createElement("canvas"); VBP.width = 360; VBP.height = 240; var g = VBP.getContext("2d"); g.lineCap = g.lineJoin = "round"; g.setTransform(4, 0, 0, 4, 180, 190); nbud(g, 0, 0, 1, 1, 0); KIT.orb(g, 0, -22, 7, "#b7f26a"); nbud(g, 0, 0, 1, 1, 1); } c.drawImage(VBP, x - 45 * z, y - 47.5 * z, 90 * z, 60 * z); }
var VR = [[14, 5, 0.75, 8], [14, 6, 0.8, -8], [14, 13, 0.78, 10], [14, 15, 0.72, -6], [14, 26, 0.82, 8], [5, 0, 1.15, 10], [6, 1, 1.2, 10], [5, 4, 1.18, -10], [13, 12, 1.16, 8]], VB = [0, 1, 4, 5, 6, 12, 13, 14, 15, 26];
L.push({
  id: "nature-verdant-growth", n: "Verdant growth", k: 3, T: 3.3, hit: 1.75, b: [186, 66, 304, 228], bare: [14],
  w: "The ground of your region starts to glow green. From the space of your Trap, thick roots push along under the soil from space to space, you see the earth bulge above them. At every end a flower bud opens for a moment and closes again: the same Trap now lies there too.",
  cast: [CAP, OW], at: function (t) { return [F(0, 0, 0, 1, { sy: 1 + 0.02 * Math.sin(t * 50) * abump(t, 0.9, 1.2, 1.5, 1.7) }), F(6, 14, 0, -1, hop(t, 0.98))]; },
  T0: function (n) { var q = VR.find(function (r) { return r[1] === n; }); return n === 14 ? 0.15 : q[2] + 0.42; },
  bk: function (c, t) {
    var me = this, out = 1 - S(t, 2.6, 3.2), i; if (out <= 0) return; VB.forEach(function (n) { var T = me.T0(n), a = S(t, T - 0.15, T + 0.3) * out, p = cp(n, 0, -9); if (a <= 0) return; var G = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], 90); [[0, 0.85], [0.45, 0.425], [1, 0]].forEach(function (q) { G.addColorStop(q[0], "rgba(120,255,90," + q[1] * a + ")"); }); cpath(c, [n]); c.fillStyle = G; c.fill(); c.fillStyle = "rgba(120,235,90," + 0.22 * a + ")"; c.fill(); });
    VR.forEach(function (r) { var u = KIT.ez(S(t, r[2], r[2] + 0.5)), A = cp(r[0], 0, 0), Z = cp(r[1], 0, 0), m = mix2(A, Z, 0.5), d = [Z[1] - A[1], A[0] - Z[0]], l = Math.hypot(d[0], d[1]) || 1, P = bcurve(A, [m[0] + (d[0] / l) * r[3] * 3, m[1] + (d[1] / l) * r[3] * 3], Z, 18, u); if (P.length < 2 || u <= 0) return; c.save(); c.globalAlpha = out; [["rgba(40,30,18,.55)", 26, 4], ["#6f9a42", 21, 0], ["#5b4426", 13, 0], ["#8a6a3c", 6, -2.4]].forEach(function (q) { KIT.trail(c, P.map(function (p) { return [p[0], p[1] + q[2]]; }), q[0], q[1]); }); var e = P[P.length - 1]; if (u < 1) fglow(c, e[0], e[1], 44, "170,255,120", 0.95); c.restore(); });
  },
  fx: function (c, t) {
    var me = this, o = cp(14, 0, 0); fflash(c, t, 0.4, o[0], o[1], 90, 0.4); KIT.ring(c, t, 0.62, o[0], o[1], 120, "#d8ffb0", 0.6, 7); VB.slice().sort(function (a, b) { return CMAP.cells[a].p[1] - CMAP.cells[b].p[1]; }).forEach(function (n) { var T = me.T0(n), p = cp(n, 0, n ? 0 : 15), big = n === 14 ? 1.5 : 1.12, z = big * sprout(t, T, 2.62), op = akf(t, [T + 0.22, 0, T + 0.4, 1.15, T + 0.5, 1, 2.3, 1, 2.52, 0]); if (z <= 0) return; fglow(c, p[0], p[1] - 18, 60 * op + 1, "210,255,130", 0.85 * op); [-1, 1].forEach(function (s) { c.save(); c.translate(p[0], p[1] + 2); c.scale(s, 1); nleaf(c, 4, 0, 1.3 * z, -0.25); c.restore(); }); if (op === 1) VBUD(c, p[0], p[1], z); else { nbud(c, p[0], p[1], z, op, 0); if (op > 0.2) KIT.orb(c, p[0], p[1] - 22 * z * Math.min(1, op), 7 * z * Math.min(1, op), "#b7f26a"); nbud(c, p[0], p[1], z, op, 1); } cdust(c, t, T, p[0], p[1], 5, 20, 0.4); nbits(c, t, T + 0.3, p[0], p[1] - 26, 5, 44, 0.8); });
  },
});
var ORD = ["nature-verdant-growth", "nature-strangling-vines", "nature-hunted", "nature-sinkhole", "nature-brambles", "nature-ambush", "nature-summon-storm", "nature-root-bridge", "nature-whirlpool", "nature-locust-swarm", "nature-bountiful-harvest", "nature-scavenge", "nature-forage"];
CARDS.nature = { n: "Nature", style: "thorn", home: "thorn", vibe: "The forest itself fights, wild and old: roots, vines, leaves and trees wake up. Calm at first, then sudden and strong. No people and no faces.", list: ORD.map(function (id) { return L.find(function (q) { return q.id === id; }); }) };
})();
