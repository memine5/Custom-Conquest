/* ===== Plague: the sickness itself (prefix pg). Nobody leads it: rot creeps over the ground, mist rises out of it, everything goes quiet =====
   pgrot = the usual start: a dark stain creeps over the ground finger by finger, flowers at its edge wilt, bubbles come up. pgmist = mist as one shape from puffs [[x, y, r]], pgband = low mist around feet
   (front 0 behind, 1 in front), pgskull = the skull of mist, the still sign (op = jaw), pgland = this.fa opens space by space with a living edge, pgbub, pgwilt = a flower (k 0 fresh to 1 dead), pggrave, pgwell with its bucket,
   pgtree (life 0 bare and black to 1 green, with coins), pgcard, pgface = pale face of mist, pgarm = dead arm, pgsign = what a unit can do as a flower. PGC = colours of mist: g green, y yellow gas, k rot, w pale.
   Figures: ABART.pgfoot, pgfighter, pgwizard, pgmonster = drained of life, pgdull = Foot Soldier with a crooked spear, pgcapg / pgcapd = green capital, alive and dead. ===== */
var PGC = { g: ["#26351c", "#6d8f4f", "#8cae66", "#b3cf8a"], y: ["#3f3812", "#a4933a", "#c6b655", "#e4d987"], k: ["#12120b", "#2c2a1c", "#403d28", "#565336"], w: ["#33422a", "#94ad78", "#b4c998", "#d6e4bf"], l: ["#1f3316", "#5f8f3e", "#7fb052", "#a9d277"] };
GROUND.rotland = ["#6a675a", "#7b7868", "#4d4a40", "c"]; GROUND.husk = ["#8d877a", "#a09a8a", "#6b655a", "c"];
(function () { var f = IT.thornhouse && IT.deadhouse; IT.rothouse = { w: 9, h: 20, f: function (c) { MS(c, 9); MP(c, "M-6 0L-7.4-10L5-12L7 0Z", "#77746c"); MP(c, "M2.4 0L1.6-11.4L5-12L7 0Z", "#53514b", 0); MP(c, "M-10-8.4L-4-21L1-19.6L8-12.4Z", "#4b4844"); MP(c, "M-4-19L-1-19.4L-1.6-13.6L-6-12.4Z", "#1d1a1c", 0); MP(c, "M-4.4-3.6L-4.8-7.4L-1.2-7.8L-1-3.8Z", "#1d1a1c", 1.1); } }; })();
SCEN.rotland = ["dead rothouse dead", "dead bones"]; SCEN.husk = ["dead", "bones dead"];
function pgun(c, Q, k, dx, dy, e, col) { c.beginPath(); Q.forEach(function (q) { var x = q[0] + q[2] * dx, y = q[1] + q[2] * dy, r = q[2] * k + e; c.moveTo(x + r, y); c.ellipse(x, y, r, r * 0.86, 0, 0, 6.283); }); c.fillStyle = col; c.fill(); }
function pgmist(c, Q, a, C, b) { Q = Q.filter(function (q) { return q[2] > 1; }); if (!Q.length || a <= 0) return; C = C || PGC.g; b = b || 1.3; c.save(); c.globalAlpha *= a; pgun(c, Q, b, 0, 0, 2.4, C[0]); pgun(c, Q, b, 0, 0, 0, C[1]); pgun(c, Q, b * 0.8, -0.12, -0.2, 0, C[2]); pgun(c, Q.filter(function (q, i) { return i % 3 === 1; }), b * 0.42, -0.2, -0.42, 0, C[3]); c.restore(); }
function pgband(c, t, x, y, w, u, a, front, C, r) { if (u <= 0) return; var Q = [], n = 12; for (var i = 0; i < n; i++) { var b = (i / n) * 6.283 + t * 0.35, s = Math.sin(b); if (front ? s < 0.05 : s >= 0.05) continue; Q.push([x + Math.cos(b) * w * (0.7 + 0.3 * u), y + s * w * 0.36 - 3, (r || 12) * (0.75 + 0.5 * KIT.rnd(i + 3)) * u]); } pgmist(c, Q, a, C, front ? 0.95 : 1.15); }
function pgbub(c, t, x, y, r, i) { var v = (t * 0.62 + i * 0.37) % 1, k = v < 0.78 ? Math.sin((v / 0.78) * 1.57) : 0; if (k > 0.1) { eoval(c, x, y - r * 0.4 * k, r * k + 2, r * 0.9 * k + 2, PGC.k[0]); eoval(c, x, y - r * 0.4 * k, r * k, r * 0.9 * k, "#7f8f4a"); eoval(c, x - r * 0.3 * k, y - r * 0.75 * k, r * 0.3 * k, r * 0.22 * k, "#d3dfa2"); } else if (v >= 0.78) eoval(c, x, y, r * (0.7 + (v - 0.78) * 3), r * 0.4 * (0.7 + (v - 0.78) * 3), "rgba(150,170,90," + (1 - (v - 0.78) / 0.22) + ")", 3); }
function pgwilt(c, x, y, z, k, col) { var b = 16 * k, h = 20 - 11 * k; c.save(); c.translate(x, y); c.scale(z, z); KIT.trail(c, [[0, 1], [1, -h * 0.7], [b * 0.6, -h], [b, -h + 6 * k]], BA.o, 6); KIT.trail(c, [[0, 1], [1, -h * 0.7], [b * 0.6, -h], [b, -h + 6 * k]], mapMix("#6fa648", "#4b4230", k), 3); c.translate(b, -h + 7 * k); c.rotate(k * 2.6); for (var i = 0; i < 5; i++) { var a = (i * 6.283) / 5 - 1.57, R = 6.4 * (1 - 0.3 * k); eoval(c, Math.cos(a) * R, Math.sin(a) * R, 6.4 - 1.4 * k, 6.4 - 1.4 * k, BA.o); } for (i = 0; i < 5; i++) { a = (i * 6.283) / 5 - 1.57; R = 6.4 * (1 - 0.3 * k); eoval(c, Math.cos(a) * R, Math.sin(a) * R, 4.8 - 1.2 * k, 4.8 - 1.2 * k, mapMix(col || "#fff6e4", "#5a4c3a", k)); } eoval(c, 0, 0, 4, 4, mapMix("#ffcf4a", "#3a3024", k)); c.restore(); }
function pgblob(c, P, e, col) { c.beginPath(); for (var i = 0, n = P.length; i <= n; i++) { var a = P[i % n], b = P[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; i ? c.quadraticCurveTo(a[0], a[1], m[0], m[1]) : c.moveTo(m[0], m[1]); } c.closePath(); if (e) { c.lineWidth = e; c.strokeStyle = PGC.k[0]; c.stroke(); } c.fillStyle = col; c.fill(); }
/* X: s = seed, w = number of flowers that wilt, b 0 = no bubbles, a = opacity */
function pgrot(c, t, x, y, R, u, X) {
  X = X || {}; if (u <= 0.01) return; var s = X.s || 0, a = X.a === undefined ? 1 : X.a, n = 18, i, G = function (k) { var P = []; for (i = 0; i < n; i++) { var r = KIT.rnd(i + s), v = Math.max(0.05, Math.min(1, u * 1.5 - 0.5 * KIT.rnd(i + s + 40))), b = (i / n) * 6.283; P.push([x + Math.cos(b) * R * v * k * (i % 2 ? 0.68 + 0.14 * r : 0.86 + 0.24 * r), y + Math.sin(b) * R * 0.46 * v * k * (i % 2 ? 0.68 + 0.14 * r : 0.86 + 0.24 * r)]); } return P; };
  if (a <= 0) return; c.save(); c.globalAlpha *= a; pgblob(c, G(1), 6, "#2c2a1c"); pgblob(c, G(0.76), 0, "#403d28"); pgblob(c, G(0.46), 0, "#575a35");
  if (X.b !== 0 && u > 0.5) [[-0.42, 0.06, 0.1], [0.36, -0.12, 0.085], [0.1, 0.22, 0.075]].forEach(function (q, i) { pgbub(c, t, x + q[0] * R, y + q[1] * R, Math.max(5, q[2] * R), i + s); });
  for (i = 0; i < (X.w || 0); i++) { var b = i * 2.4 + 0.5 + s, k = KIT.seg(u, 0.35 + 0.12 * i, 0.8 + 0.06 * i); pgwilt(c, x + Math.cos(b) * R * 0.92, y + Math.sin(b) * R * 0.42 + 3, 1.05, k, i % 2 ? "#ffd9e6" : "#fff6e4"); } c.restore();
}
/* the skull: op = how far the jaw is down, lean = turn */
function pgskull(c, x, y, z, u, t, X) {
  X = X || {}; if (u <= 0.02) return; var o = X.op || 0, a = (X.a === undefined ? 0.92 : X.a) * Math.min(1, u * 1.3), P = [], i; c.save(); c.globalAlpha *= a; c.translate(x, y + 14 * (1 - u) + 2 * Math.sin(t * 1.6)); c.rotate((X.r || 0) / 57.3); c.scale(z * (0.6 + 0.4 * u), z * (0.6 + 0.4 * u));
  [[-26, -12, 17], [0, -38, 24], [27, -14, 16], [-20, -34, 19], [21, -36, 18], [-18, 14, 17], [19, 13, 16], [-8, 34 + 8 * o, 15], [9, 36 + 8 * o, 13], [-3, 52 + 8 * o, 9], [7, 64 + 8 * o, 5.5]].forEach(function (q, i) { P.push([q[0] + (q[1] > 30 ? 4 : 2) * Math.sin(t * 1.3 + q[1] * 0.06), q[1] + 1.6 * Math.cos(t * 1.1 + i * 2), q[2]]); }); pgmist(c, P, 1, null, 1.02);
  sfil(c, "M-15 " + (12 + 11 * o) + "H15L13 " + (28 + 11 * o) + "C8 " + (34 + 11 * o) + "-8 " + (34 + 11 * o) + "-13 " + (28 + 11 * o) + "Z", PGC.w[2], 3); if (o > 0.1) sfil(c, "M-13 12H13V" + (13 + 11 * o) + "H-13Z", "#1c2613", 0);
  sfil(c, "M-30-14C-36-54 36-54 30-14C31-4 26 2 19 5L17 17H-17L-19 5C-26 2-31-4-30-14Z", PGC.w[2], 3.2); sfil(c, "M8-42C26-40 33-26 29-12C30-4 25 1 18 4L16 16H7C12-2 22-20 8-42Z", PGC.w[1], 0); eoval(c, -11, -33, 9, 5.4, PGC.w[3]);
  [-1, 1].forEach(function (s) { sfil(c, "M" + s * 4 + "-13C" + s * 6 + "-23 " + s * 18 + "-22 " + s * 22 + "-10C" + s * 23 + "-2 " + s * 8 + " 0 " + s * 4 + "-13Z", "#1c2613", 2.4); eoval(c, s * 13, -9, 3, 3, X.eye || "#c9e88f"); });
  sfil(c, "M0-5L-4 4H4Z", "#1c2613", 2); c.lineWidth = 2.6; c.strokeStyle = "#33422a"; c.beginPath(); [-8, 0, 8].forEach(function (q) { c.moveTo(q, 10); c.lineTo(q, 17); c.moveTo(q, 13 + 11 * o); c.lineTo(q * 0.9, 20 + 11 * o); }); c.stroke(); c.restore();
}
/* what stands beside the capital: in the game on the land space beside it (5), wherever that lies */
function pgb(x, y) { if (!cgame() || !chsp(5)) return [x, y]; var a = cp(0), b = cp(5); return [x + (b[0] - a[0]) / CK - 48.8, y + (b[1] - a[1]) / CK - 45.4]; }
function pgcp(x, y) { var q = pgb(x, y); return cp(0, q[0], q[1]); }
/* in the game the land itself stays as it is: the rot creeps over it and dries up again at the end */
function pgstain(C, c, t, L) {
  var z = 1 - KIT.seg(t, C.T - 0.9, C.T - 0.1); if (z <= 0) return;
  L.forEach(function (g) {
    if (!chsp(g[0])) return; var u = KIT.seg(t, g[1], g[1] + g[2]), p = cp(g[0]), i, Q = []; if (u <= 0) return; c.save(); cpath(c, [g[0]]); c.clip(); c.globalAlpha *= z;
    if (u < 1) { c.beginPath(); for (i = 0; i < 24; i++) { var a = (i / 24) * 6.283, r = 125 * Math.pow(u, 0.8) * (0.88 + 0.16 * KIT.rnd(i + g[0])), x = p[0] + Math.cos(a) * r, y = p[1] + Math.sin(a) * r * 0.84; c[i ? "lineTo" : "moveTo"](x, y); if (i % 2) Q.push([x, y, (9 + 12 * u) * (0.8 + 0.5 * KIT.rnd(i))]); } c.closePath(); c.save(); c.clip(); }
    c.fillStyle = C.ink || "rgba(52,46,24,.55)"; c.fillRect(p[0] - 160, p[1] - 150, 320, 300); for (i = 0; i < 5; i++) { a = i * 1.26 + g[0]; eoval(c, p[0] + Math.cos(a) * 52, p[1] + Math.sin(a) * 40, 24 + 6 * (i % 2), 9 + 2 * (i % 2), i % 2 ? "rgba(30,28,16,.4)" : "rgba(84,92,40,.4)"); }
    if (u < 1) { c.restore(); pgmist(c, Q, 1 - KIT.seg(u, 0.75, 1), PGC.k); } c.restore();
  });
}
/* the ground after the card (this.fa) comes space by space, with a dark living edge. L = [[space, start, length, from x, y (map units)]] */
function pgland(C, c, t, L, col) {
  if (cgame()) return pgstain(C, c, t, L);
  if (!C.fa) return; var B = C.B; L.forEach(function (g) {
    var u = KIT.seg(t, g[1], g[1] + g[2]), m = CMAP.cells[g[0]].p, p = g[3] === undefined ? m : [g[3], g[4]], R = g[3] === undefined ? 125 : 205, i, Q = []; if (u <= 0) return; c.save(); cpath(c, [g[0]]); c.clip();
    if (u < 1) { var P = []; for (i = 0; i < 32; i++) { var a = (i / 32) * 6.283, r = R * Math.pow(u, 0.8) * (0.88 + 0.16 * KIT.rnd(i + g[0])); P.push([p[0] * CK + Math.cos(a) * r, p[1] * CK + Math.sin(a) * r * 0.84]); Q.push([P[i][0], P[i][1], (col ? 24 : 9 + 12 * u) * (0.8 + 0.5 * KIT.rnd(i))]); } c.save(); c.beginPath(); P.forEach(function (q, i) { c[i ? "lineTo" : "moveTo"](q[0], q[1]); }); c.closePath(); c.clip(); c.drawImage(C.fa, B[0], B[1], B[2], B[3]); c.restore(); pgmist(c, Q, 1 - KIT.seg(u, 0.75, 1), col || PGC.k); } else c.drawImage(C.fa, B[0], B[1], B[2], B[3]);
    c.restore();
  });
}
function pgcut(c, x, y) { c.beginPath(); c.rect(x - 90, y - 240, 180, 243); c.clip(); }
/* a gravestone: u = how far out of the ground, r = turn */
function pggrave(c, x, y, z, u, r) { if (u <= 0.02) return; c.save(); pgcut(c, x, y); c.translate(x, y + 46 * z * (1 - u)); c.rotate((r || 0) / 57.3); c.scale(z, z); sfil(c, "M-15 4V-24C-15-45 15-45 15-24V4Z", "#8f938c", 3.2); sfil(c, "M4-39C12-37 15-31 15-24V4H6V-22C8-29 8-34 4-39Z", "#676b66", 0); KIT.trail(c, [[-3, -31], [-3, -11]], "#4a4d49", 4); KIT.trail(c, [[-9, -24], [3, -24]], "#4a4d49", 4); sfil(c, "M-15 4V-6C-10-9-7-2-3-4C2-7 7 0 15-3V4Z", "#6f8350", 0); c.restore(); }
function pgmound(c, x, y, w, u) { if (u <= 0.02) return; sfil(c, "M" + (x - w) + " " + (y + 4) + "C" + (x - w * 0.7) + " " + (y - 9 * u) + " " + (x - w * 0.2) + " " + (y - 7 * u) + " " + x + " " + (y - 6 * u) + "C" + (x + w * 0.4) + " " + (y - 11 * u) + " " + (x + w * 0.8) + " " + (y - 5 * u) + " " + (x + w) + " " + (y + 4) + "C" + (x + w * 0.4) + " " + (y + 10) + " " + (x - w * 0.4) + " " + (y + 10) + " " + (x - w) + " " + (y + 4) + "Z", "#4a4430", 3); }
/* the well: k = how rotten, h = height of the bucket above the water (0 to 1), r = how far it tips */
function pgwell(c, x, y, z, k, h, r, t) {
  c.save(); c.translate(x, y); c.scale(z, z); eoval(c, 0, 2, 34, 10, "rgba(16,14,20,.35)"); if (k > 0) fglow(c, 0, -26, 56, "160,230,90", 0.55 * k); [-22, 22].forEach(function (q) { KIT.trail(c, [[q, -20], [q, -66]], BA.o, 9); KIT.trail(c, [[q, -20], [q, -66]], "#7a5a3a", 5); }); eoval(c, 0, -22, 28, 10, BA.o); eoval(c, 0, -22, 25, 8, "#6f736d"); eoval(c, 0, -21, 20, 5.6, mapMix("#3c6f8f", "#9be05a", k));
  var by = -14 - 32 * h; KIT.trail(c, [[-22, -57], [22, -57]], BA.o, 8); KIT.trail(c, [[-22, -57], [22, -57]], "#8f6a42", 4.4); if (h > 0) { c.save(); c.beginPath(); c.rect(-60, -120, 120, 101); c.clip(); KIT.trail(c, [[0, -57], [0, by - 9]], BA.o, 5); KIT.trail(c, [[0, -57], [0, by - 9]], "#d9c08a", 2.4); c.translate(0, by - 4); c.rotate(r / 57.3); if (k > 0) fglow(c, 0, -5, 30, "190,255,120", 0.8 * h); sfil(c, "M-10-7H10L7.6 9H-7.6Z", "#8f6a42", 2.8); sfil(c, "M3-7H10L7.6 9H3Z", "#66482a", 0); eoval(c, 0, -7, 10, 3.6, BA.o); eoval(c, 0, -7, 8, 2.4, "#c8f58a"); c.restore(); }
  sfil(c, "M-28-22C-24-12 24-12 28-22V-3C22 9-22 9-28-3Z", "#8f938c", 3.2); sfil(c, "M10-14.6C18-15.6 25-18 28-22V-3C24 3 18 5 10 6Z", "#676b66", 0); c.strokeStyle = "#4a4d49"; c.lineWidth = 2.4; c.beginPath(); [[-27, -9, -8, -4], [-4, -4, 26, -9], [-12, -14, -12, -4], [6, -4, 6, 5], [18, -14, 17, -6]].forEach(function (q) { c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); }); c.stroke();
  if (k > 0.05) { c.save(); c.globalAlpha *= Math.min(1, k * 1.4); sfil(c, "M-28-22C-24-12 24-12 28-22V-14C24-9 21-2 17-9C13-1 8 " + (4 * k - 4) + " 3-8C-2 " + (6 * k - 4) + "-8 2-12-9C-17-1-22-5-28-13Z", "#4f5d2c", 2.2); c.restore(); }
  sfil(c, "M-33-62L0-86L33-62L27-59H-27Z", "#5c4a44", 3.2); sfil(c, "M0-86L33-62L27-59H9Z", "#3d302e", 0); c.restore();
}
/* the tree: u = grown, k = life, n = coins in it */
function pgtree(c, x, y, z, u, k, n, t, X) {
  if (u <= 0.02) return; X = X || {}; var D = mapMix("#352b2c", "#7d5636", k), H = mapMix("#574a47", "#b98a55", k), W = [[[0, 4], [-3, -22], [1, -44]], [[-2, -20], [-16, -34], [-27, -52]], [[0, -34], [14, -46], [28, -50]], [[1, -42], [-6, -58], [-4, -72]], [[14, -45], [18, -60], [13, -70]]]; c.save(); pgcut(c, x, y + 4); c.translate(x, y + 30 * z * (1 - u)); c.scale(z * (0.5 + 0.5 * u), z * (0.4 + 0.6 * u)); if (X.sh !== 0) eoval(c, 0, 2, 26, 7, "rgba(16,14,20,.3)");
  W.forEach(function (P, i) { KIT.trail(c, P, BA.o, i ? 12 - i : 21); }); W.forEach(function (P, i) { KIT.trail(c, P, D, i ? 7 - i * 0.8 : 15); }); KIT.trail(c, [[-4, 0], [-6, -20], [-3, -40]], H, 3.6);
  if (k > 0.02) pgmist(c, [[-28, -56, 17], [28, -54, 17], [-6, -78, 18], [15, -74, 17], [-17, -70, 16], [3, -58, 18], [22, -66, 13]].map(function (q) { return [q[0], q[1] + Math.sin(t * 1.4 + q[0]) * k, q[2] * k]; }), 1, PGC.l);
  PGN.slice(0, n || 0).forEach(function (q, i) { var v = X.cu === undefined ? 1 : KIT.seg(X.cu, i * 0.1, i * 0.1 + 0.4); if (v > 0) scoin(c, q[0], q[1], 7.6 * v, 1); }); c.restore();
}
var PGN = [[-26, -50], [24, -48], [-4, -72], [10, -58], [-14, -62], [21, -66]];
/* cards: "back", "tree" = Wither, "shroom", "drop"; s = width while it turns, fl = lies flat */
var PGK = "M-16-27H16Q20-27 20-23V23Q20 27 16 27H-16Q-20 27-20 23V-23Q-20-27-16-27Z";
function pgcard(c, x, y, z, r, k, X) {
  X = X || {}; c.save(); c.globalAlpha *= X.a === undefined ? 1 : X.a; c.translate(x, y); c.rotate(r / 57.3); c.scale(z * (X.s === undefined ? 1 : Math.max(0.07, Math.abs(X.s))), z * (X.fl ? 1 - 0.56 * X.fl : 1)); if (X.glow) fglow(c, 0, 0, 56, "170,230,110", X.glow);
  if (X.th) { sfil(c, PGK, "#cfc7ae", 3.2); c.translate(0, -X.th); } sfil(c, PGK, k === "tree" ? "#1b1a1c" : k === "back" ? "#2f4224" : "#f3ecd8", 3.4);
  if (k === "back") { sfil(c, "M-13-19H13V19H-13Z", "#55753c", 2.2); sfil(c, "M-9-4C-10-15 10-15 9-4C9 0 6 2 5 3V8H-5V3C-6 2-9 0-9-4Z", "#cfe0b0", 2.2); eoval(c, -4, -3, 2.7, 3, "#1c2613"); eoval(c, 4, -3, 2.7, 3, "#1c2613"); }
  else if (k === "tree") { sfil(c, "M-14.5-20H14.5V20H-14.5Z", "#6b6858", 2.2); c.save(); c.translate(-0.5, 17); c.scale(0.44, 0.44); [[[0, 4], [-3, -26], [1, -46]], [[-2, -22], [-16, -36], [-24, -58]], [[0, -34], [14, -48], [24, -56]], [[1, -42], [-5, -60], [-2, -72]]].forEach(function (P, i) { KIT.trail(c, P, "#1b1a1c", i ? 9 : 15); }); c.restore(); }
  else { sfil(c, "M-14.5-20H14.5V20H-14.5Z", k === "drop" ? "#6d8f4f" : "#a4933a", 2.2); if (k === "drop") sfil(c, "M0-14C5-5 9 0 9 5C9 16-9 16-9 5C-9 0-5-5 0-14Z", "#e8f4cc", 2.2); else ptshroom(c, 0, 13, 0.72, 1, "#7a5a8c", {}); } c.restore();
}
/* a pale face of mist with a tail, d = side it looks to, op = mouth */
function pgface(c, x, y, z, a, d, op, t) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(z * d, z); pgmist(c, [[-20, 14, 9], [-31, 22 + 3 * Math.sin(t * 3), 7], [-9, 8, 12]], 1, PGC.w); sfil(c, "M-15-2C-17-26 17-26 16-3C15 12 8 20 0 20C-9 20-14 10-15-2Z", PGC.w[3], 3); sfil(c, "M4-20C14-18 17-10 16-3C15 12 8 20 0 20C10 12 14-6 4-20Z", PGC.w[2], 0); [[-4, -5], [9, -5]].forEach(function (q) { eoval(c, q[0], q[1], 3.8, 5.4, "#1c2613"); }); eoval(c, 3, 9, 3.6 + op, 2.6 + 4 * op, "#1c2613"); c.restore(); }
function pgarm(c, x, y, z, h, s, g) { var o = Object.assign({}, BD); Object.assign(BD, { r: "#93a57c", l: "#c0cfa2", h: "#e2ecca", d: "#5d6b4c" }); bdarm(c, x, y, z, h, s, g); Object.assign(BD, o); }
/* what a unit can do, as a flower: k 0 bright to 1 dead */
function pgsign(c, x, y, z, i, k, a) {
  if (a <= 0 || z <= 0.03) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(z, z); if (k < 1) fglow(c, 0, 0, 46, "255,226,130", 0.8 * (1 - k)); var P = [], j; for (j = 0; j < 7; j++) { var b = (j * 6.283) / 7 - 1.57, R = 17 - 3 * k; var w = b - 1.57 < -3.1416 ? b - 1.57 + 6.2832 : b - 1.57; b = 1.57 + w * (1 - 0.62 * k); R += 4 * k; P.push([Math.cos(b) * R, Math.sin(b) * R, b]); }
  [[1.8, BA.o], [0, mapMix("#ffd257", "#5a4a34", k)]].forEach(function (q) { P.forEach(function (p) { c.beginPath(); c.ellipse(p[0], p[1], 10 - 1.5 * k + q[0], 7 - 2.6 * k + q[0], p[2], 0, 6.283); c.fillStyle = q[1]; c.fill(); }); }); eoval(c, 0, 0, 14, 14, BA.o); eoval(c, 0, 0, 11.6, 11.6, mapMix("#fff6da", "#8c8570", k));
  sfil(c, ["M-7-7H7V0C7 5 3 8 0 9C-3 8-7 5-7 0Z", "M2-9L-6 2H-1L-2 9L6-2H1Z", "M-7 7L4-8L8-4L-3 9ZM-8 1L1 9"][i], mapMix(["#4f86c9", "#ff8a2e", "#d8443c"][i], "#4b463c", k), 2.2); c.restore();
}
function pgflies(c, t, x, y, w, h, n, a) { if (a <= 0) return; c.save(); c.globalAlpha *= a; for (var i = 0; i < n; i++) { var p = i * 2.4, X = x + Math.cos(p + t * (2.4 + (i % 3) * 0.7)) * w, Y = y + Math.sin(p * 1.3 + t * (3 + (i % 2))) * h, f = Math.floor(t * 30 + i) % 2; [-1, 1].forEach(function (s) { c.beginPath(); c.ellipse(X + s * 5, Y - 4, 6, f ? 3.6 : 2, s * -0.5, 0, 6.283); c.fillStyle = "rgba(214,228,191,.85)"; c.fill(); }); eoval(c, X, Y, 4.6, 3.8, "#14140d"); } c.restore(); }
/* poses: tired on the spear, sitting on the ground, a fit of coughing */
function pgtired(u, t) { return { r: 6 * u, x: 2 * u, y: 2 * u + 0.8 * u * Math.sin(t * 2.2), sy: 1 - 0.05 * u, k: { "k-helm": [15 * u, 0, -14, 2 * u, 4 * u], "k-shield": [30 * u, -20, 11, 2 * u, 12 * u], "k-spear": [-10 * u, 28, 40, 4 * u, 0] } }; }
function pgsit(u, t) { return { y: 6 * u + 0.6 * u * Math.sin(t * 2), sy: 1 - 0.14 * u, r: -7 * u, k: { "k-ll": [44 * u, -7, 26, -2 * u, -4 * u], "k-lr": [-50 * u, 8, 26, 2 * u, -5 * u], "k-helm": [18 * u, 0, -14, 3 * u, 5 * u], "k-shield": [40 * u, -20, 11, 0, 14 * u], "k-spear": [22 * u, 28, 40, 2 * u, 2 * u] } }; }
function pgcough(v) { var a = Math.max(0, Math.sin(v * 13)) * (v > 0 && v < 0.75 ? 1 : 0); return { r: 13 * a, x: 5 * a, y: 2 * a, k: { "k-helm": [9 * a, 0, -14, 2 * a, 2 * a], "k-shield": [-26 * a, -20, 11, 10 * a, -8 * a] } }; }
(function () {
  var tone = function (m, col, k) { return m.replace(/#[0-9a-f]{6}\b/gi, function (h) { h = h.toLowerCase(); return h === BA.o ? h : mapMix(h, "#8d9a7c", h === String(col).toLowerCase() ? k * 0.45 : k); }); };
  ["foot", "fighter", "wizard", "monster"].forEach(function (id) { ABART["pg" + id] = function (col) { return tone(unitArt(id, col, "ram"), col, 0.62); }; });
  ABART.pgdull = function (col) { var m = unitArt("foot", col), a = m.indexOf('<g class="k-spear">') + 19, b = m.indexOf("</g>", a), P = function (d, w, s) { return '<path d="' + d + '" fill="none" stroke="' + s + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"/>'; }, D = "M28 42L27 14L21-6L30-22L24-40"; return m.slice(0, a) + P(D, 7.4, BA.o) + P(D, 3.2, "#5f4a34") + '<path d="M24-40L18-52L30-56L42-44L32-42Z" fill="#7b5a3c" stroke="' + BA.o + '" stroke-width="2.3" stroke-linejoin="round"/>' + m.slice(b); };
  var cas = function (col) { var o = CASTLE.s; CASTLE.s = "thorn"; var m = unitArt("cap1", col); CASTLE.s = o; return m; }; ABART.pgcapg = cas; ABART.pgcapd = function (col) { return tone(cas(col), col, 0.7).replace(/#ffd[0-9a-f]{3}|#ffe[0-9a-f]{3}/gi, "#1d1a1c"); };
})();
