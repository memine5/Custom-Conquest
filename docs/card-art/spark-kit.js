/* ===== Spark: living fire. Helpers for spark-cards.js, all in scene units (map units x CK) =====
   fflame = one flame of the map, alive (same shape as IT.fire); fburn = the five flames of a burning space, fr = 1 those in front of the units;
   fmass = a cloud of fire that cools to smoke (h 1 to 0); fblast = an explosion of it; fglow = a soft glow, fflash = one that fades; fshow = opens the second ground (this.fa) piece by piece;
   fbird = a bird of fire; ftorch, fchain, fwhip, ftwist (whirl of fire), fjaw (row of burning teeth), fsky (red light), feyes. */
var FF = { d: "#7a1c10", r: "#e8541c", o: "#ff9d2a", y: "#ffe48a", G: ["#c98a14", "#f6c22e", "#fff0b0"] };
function fseg(t, a, b) { return KIT.ez(KIT.seg(t, a, b)); }
function fflame(c, x, y, z, t, i, h, gold) {
  if (z <= 0.03 || h <= 0.03) return; h = h === undefined ? 1 : h; var w = Math.sin(t * 11 + i * 2) * 1.5, u = Math.sin(t * 15 + i * 3.3) * 1.2, C = gold > 0 ? [mapMix(FF.r, FF.G[0], gold), mapMix(FF.o, FF.G[1], gold), mapMix(FF.y, FF.G[2], gold)] : [FF.r, FF.o, FF.y], n = function (v) { return " " + v.toFixed(2) + " "; };
  c.save(); c.translate(x, y); c.scale(z * CK, z * CK * h); c.fillStyle = "rgba(255,150,40,.28)"; c.beginPath(); c.ellipse(0, 0, 11, 4.4, 0, 0, 6.283); c.fill();
  sfil(c, "M-7-3C-9-9-4-11" + n(-4.4 + w) + n(-17 - u) + "C-1-15.6 1-13 1.4-10.4C3-12 3.4-14.4" + n(2.8 + w) + n(-17.4 + u) + "C8-13 9-6.6 6.6-2.4C4 1.8-4.6 1.6-7-3Z", C[0], 1.5); sfil(c, "M-4.4-2.6C-5.4-6-2-8" + n(-2 + w * 0.7) + n(-11.4 - u * 0.6) + "C1-9.6 1.6-7.6 2.4-6.6C3.2-7.4 3.6-8.6" + n(3.6 + w * 0.6) + "-9.6C6-6.6 5.6-3.4 4-1.6C1.8.4-3 .2-4.4-2.6Z", C[1], 0); sfil(c, "M-2-1.8C-2.4-4 0-5 .2-7C2.4-5 3-3 1.8-1.4C.8-.2-1.2-.4-2-1.8Z", C[2], 0); c.restore();
}
var FSPOT = [[-17, -4, 0.95], [16, -7, 1.05], [-1, -14, 0.8], [-13, 15, 0.7], [14, 14, 0.75]];
/* Q = {h: height of the flames, g: gold 0 to 1} */
function fburn(c, n, t, t0, fr, Q) {
  Q = Q || {}; var p = CMAP.cells[n].p; FSPOT.map(function (f, i) { return [f, i]; }).filter(function (q) { return (q[0][1] > 9) === !!fr; }).sort(function (a, b) { return a[0][1] - b[0][1]; }).forEach(function (q) { var f = q[0], i = q[1], a = t0 + i * 0.045, h = t0 < 0 ? 1 : akf(t, [a, 0, a + 0.13, 1.75, a + 0.32, 1]); fflame(c, (p[0] + f[0]) * CK, (p[1] + f[1]) * CK, f[2] * Math.min(1, h * 1.4), t, i + n, h * (Q.h === undefined ? 1 : Q.h), Q.g || 0); });
}
/* L = [[spaces, start, length, from x, y in map units]] */
function fshow(C, c, t, L) { if (!C.fa) return; var B = C.B; L.forEach(function (g) { var u = fseg(t, g[1], g[1] + g[2]), p = g[3] === undefined ? CMAP.cells[g[0][0]].p : [g[3], g[4]], R = g[0].length > 1 ? 480 : 120; if (u <= 0) return; c.save(); cpath(c, g[0]); c.clip(); if (u < 1) { c.beginPath(); c.ellipse(p[0] * CK, p[1] * CK, R * u, R * 0.8 * u, 0, 0, 6.283); c.clip(); } c.drawImage(C.fa, B[0], B[1], B[2], B[3]); c.restore(); }); }
function fmass(c, Q, h, a) {
  Q = Q.filter(function (q) { return q[2] > 1; }); if (!Q.length || a <= 0) return; c.save(); c.globalAlpha *= a === undefined ? 1 : a; var k = Math.max(0, Math.min(1, h)), A = [BA.o, mapMix("#40343a", "#c93c16", Math.min(1, k * 1.5)), mapMix("#5b4c50", "#ff8a22", Math.min(1, k * 1.2)), "#ffe48a"];
  Q.forEach(function (q) { eoval(c, q[0], q[1], q[2] + 2, q[2] * 0.9 + 2, A[0]); }); Q.forEach(function (q) { eoval(c, q[0], q[1], q[2], q[2] * 0.9, A[1]); }); Q.forEach(function (q) { eoval(c, q[0] - q[2] * 0.1, q[1] - q[2] * 0.16, q[2] * 0.7, q[2] * 0.58, A[2]); }); if (k > 0.35) Q.forEach(function (q) { var r = q[2] * 0.6 * (k - 0.35) * 1.5; eoval(c, q[0], q[1] - q[2] * 0.1, r, r * 0.85, A[3]); }); c.restore();
}
/* a soft glow, col = "r,g,b" */
function fglow(c, x, y, r, col, a) { if (r <= 1 || a <= 0) return; var G = c.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, "rgba(" + col + "," + a + ")"); G.addColorStop(0.45, "rgba(" + col + "," + a * 0.5 + ")"); G.addColorStop(1, "rgba(" + col + ",0)"); c.fillStyle = G; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
function fflash(c, t, t0, x, y, r, dur) { var u = (t - t0) / dur; if (u >= 0 && u < 1) fglow(c, x, y, r * (0.75 + 0.35 * u), "255,240,190", 1 - u); }
function fstar(c, x, y, R, n, f, w, sd) { c.beginPath(); for (var i = 0; i < n * 2; i++) { var a = (i * 3.1416) / n + sd, q = i % 2 ? R * 0.58 : R * (0.85 + 0.35 * KIT.rnd(i + 5)); c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q * 0.86); } c.closePath(); c.fillStyle = f; c.fill(); if (w) { c.lineWidth = w; c.strokeStyle = BA.o; c.stroke(); } }
/* an explosion: a jagged star of fire, then clouds that roll outward, rise and cool to smoke */
function fblast(c, t, t0, x, y, R, dur) {
  var v = KIT.seg(t, t0, t0 + dur), Q = [], i, n = 9; fflash(c, t, t0, x, y - R * 0.2, R * 2.3, dur * 0.45); KIT.ring(c, t, t0, x, y, R * 1.7, "#ffcf7a", dur * 0.6, 5); if (v <= 0 || v >= 1) return; var Y = y - R * 0.25;
  if (v > 0.14) { var e = 0.45 + 0.55 * KIT.ez(Math.min(1, v * 1.7)); for (i = 0; i < n + 3; i++) { var a = i * 0.698 + x, d = i >= n ? 0.3 : 0.8; if (i >= n) a = i * 2.1; Q.push([x + Math.cos(a) * R * d * e, Y + Math.sin(a) * R * d * 0.66 * e - R * 0.8 * v * v, R * (0.3 + 0.13 * KIT.rnd(i + 3)) * Math.min(1, v * 4) * (1 - Math.pow(v, 3))]); } Q.sort(function (p, q) { return p[1] - q[1]; }); fmass(c, Q, 1.15 - v * 1.5, 1 - KIT.seg(v, 0.72, 1)); }
  var g = KIT.seg(v, 0, 0.13), o = 1 - KIT.seg(v, 0.22, 0.38); if (o > 0) { c.save(); c.globalAlpha *= o; var k = R * (0.5 + 0.62 * KIT.ez(g)); fstar(c, x, Y, k, 11, FF.r, 3, x); fstar(c, x, Y, k * 0.76, 11, FF.o, 0, x); fstar(c, x, Y, k * 0.5, 11, "#fff3b8", 0, x); c.restore(); }
  fspk(c, t, t0, x, y - R * 0.3, R * 1.9, 9, dur);
}
/* glowing bits that fly out and fall */
function fspk(c, t, t0, x, y, r, n, dur) { var v = KIT.seg(t, t0, t0 + dur); if (v <= 0 || v >= 1) return; for (var i = 0; i < n; i++) { var a = (i / n) * 6.283 + KIT.rnd(i + n), d = r * (0.55 + 0.45 * KIT.rnd(i * 3)) * (0.35 + 0.65 * KIT.ez(v)), q = [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 + 60 * v * v - 26 * v], s = 4.4 * (1 - v); eoval(c, q[0], q[1], s + 1.4, s + 1.4, "#a32a10"); eoval(c, q[0], q[1], s, s, i % 2 ? FF.y : FF.o); } }
/* embers that rise over a place */
function femb(c, t, x, y, w, h, n, a) { if (a <= 0) return; c.globalAlpha = a; for (var i = 0; i < n; i++) { var v = (t * (0.7 + 0.4 * KIT.rnd(i)) + KIT.rnd(i + 7)) % 1, r = 3.2 * Math.sin(v * 3.14); eoval(c, x + (KIT.rnd(i + 20) - 0.5) * w + 7 * Math.sin(v * 7 + i), y - h * v, r, r, i % 2 ? FF.y : FF.o); } c.globalAlpha = 1; }
function fsky(c, B, a, col) { if (a <= 0) return; var G = c.createLinearGradient(0, B[1], 0, B[1] + B[3]); G.addColorStop(0, "rgba(" + (col || "255,70,20") + "," + 0.62 * a + ")"); G.addColorStop(0.75, "rgba(" + (col || "120,20,20") + "," + 0.3 * a + ")"); G.addColorStop(1, "rgba(60,10,20," + 0.24 * a + ")"); c.fillStyle = G; c.fillRect(B[0], B[1], B[2], B[3]); }
/* angry eyes */
function feyes(c, x, y, z, a, col) { if (a <= 0.03) return; [-1, 1].forEach(function (s) { c.save(); c.translate(x + s * 6 * z, y); c.rotate(s * -0.45); c.scale(z, z * a); sfil(c, "M-5 0Q0-5 5 0Q0 3-5 0Z", col || "#fff6d0", 1.6); c.restore(); }); }
function ftorch(c, x, y, r, z, t, lit) { c.save(); c.translate(x, y); c.rotate(r); c.scale(z, z); KIT.trail(c, [[0, 14], [0, -6]], BA.o, 7.6); KIT.trail(c, [[0, 14], [0, -6]], "#8a5a30", 4.4); KIT.trail(c, [[0, -4], [0, -9]], BA.o, 11); KIT.trail(c, [[0, -4], [0, -9]], "#d9c49a", 7.4); c.restore(); if (lit > 0) { var q = [x + Math.sin(r) * 9 * z, y - Math.cos(r) * 9 * z]; fglow(c, q[0], q[1], 34 * z * lit, "255,170,60", 0.55); fflame(c, q[0], q[1] + 2, 0.62 * z * lit, t, 1); } }
/* a thing of the new map (house, ruin...) at a place of the scene; r = turn, sy = pressed flat */
function fitem(c, id, x, y, z, o, r, sy, d) { c.save(); c.translate(x, y); c.rotate(r || 0); c.scale(z * CK, z * CK * (sy === undefined ? 1 : sy)); IT[id].f(c, o, d || 0.3); c.restore(); }
/* points on a bent line from a over m to b */
function fbend(a, m, b) { var P = []; for (var i = 0; i <= 14; i++) P.push(mix2(mix2(a, m, i / 14), mix2(m, b, i / 14), i / 14)); return P; }
/* a burning line: P = points, w = thickness, thin at the end */
function fline(c, P, w, hot) { if (P.length < 2) return; [[BA.o, 4], [FF.r, 0], [FF.o, -0.36], [hot ? "#fff6d0" : FF.y, -0.7]].forEach(function (k) { for (var j = 1; j < P.length; j++) { var W = w * (1 - (0.75 * j) / P.length); KIT.trail(c, [P[j - 1], P[j]], k[0], Math.max(0.8, k[1] >= 0 ? W + k[1] : W * (1 + k[1]))); } }); }
function fchain(c, P, hot) {
  var d = 0, st = 9, L = [], i; for (i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (d <= l) { L.push([a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l, Math.atan2(b[1] - a[1], b[0] - a[0])]); d += st; } d -= l; }
  L.forEach(function (q, i) { c.save(); c.translate(q[0], q[1]); c.rotate(q[2]); [[BA.o, 6.4], [mapMix("#5e2a20", "#ff6a1c", hot), 3.4], [mapMix("#a8482c", "#ffcf7a", hot), 1.3]].forEach(function (k) { c.beginPath(); c.ellipse(0, 0, 6.6, i % 2 ? 0.9 : 3.8, 0, 0, 6.283); c.strokeStyle = k[0]; c.lineWidth = k[1]; c.stroke(); }); c.restore(); });
}
/* a whirl of fire on its foot x, y; h = height, w = width at the top */
function ftwist(c, x, y, h, w, t, a) {
  if (h < 3 || a <= 0) return; c.save(); c.globalAlpha *= a === undefined ? 1 : a; var n = Math.max(5, Math.round(h / 11)), i, S = []; for (i = 0; i <= n; i++) { var u = i / n; S.push([x + Math.sin(t * 7 + u * 5) * w * 0.16 * u, y - h * u, w * (0.16 + 0.84 * Math.pow(u, 1.3)) * 0.5]); }
  eoval(c, x, y + 1, w * 0.3, w * 0.12, "rgba(40,16,12,.5)"); S.forEach(function (q) { eoval(c, q[0], q[1], q[2] + 2.4, q[2] * 0.42 + 4.6, BA.o); }); S.forEach(function (q) { eoval(c, q[0], q[1], q[2], q[2] * 0.42 + 2.6, FF.r); }); S.forEach(function (q, i) { if (i % 2) return; var a0 = t * 13 + i * 1.7; [[FF.o, 6], [FF.y, 2.6]].forEach(function (k) { c.beginPath(); c.ellipse(q[0], q[1], q[2] * 0.86, q[2] * 0.36 + 1, 0, a0 % 6.283, (a0 % 6.283) + 2.5); c.strokeStyle = k[0]; c.lineWidth = k[1] * Math.min(1, h / 90 + 0.35); c.stroke(); }); });
  var q = S[n]; eoval(c, q[0], q[1], q[2] * 0.72, q[2] * 0.27, "#8c2410"); c.restore();
}
/* a bird of fire seen from the front, w = beat of the wings -1 to 1 */
function fbird(c, x, y, z, w, r) {
  c.save(); c.translate(x, y); c.rotate(r || 0); c.scale(z, z); var n = function (v) { return v.toFixed(1) + " "; }, W = function (k) { return "M2-6C" + n(20 * k) + n(-20 - 14 * w) + n(44 * k) + n(-26 - 26 * w) + n(76 * k) + n(-14 - 34 * w) + "C" + n(66 * k) + n(-8 - 22 * w) + n(64 * k) + n(2 - 18 * w) + n(70 * k) + n(8 - 20 * w) + "C" + n(56 * k) + n(6 - 12 * w) + n(52 * k) + n(14 - 10 * w) + n(54 * k) + n(24 - 10 * w) + "C" + n(42 * k) + n(14 - 6 * w) + n(36 * k) + n(20 - 4 * w) + n(36 * k) + n(32 - 4 * w) + "C" + n(26 * k) + "18 16 16 4 18Z"; };
  sfil(c, "M-7 8C-10 24-18 30-16 46C-8 40-8 34-4 30C-4 42 0 50 2 58C6 48 8 40 6 30C10 34 12 40 18 44C18 30 10 22 7 8Z", FF.r, 3);
  [-1, 1].forEach(function (s) { c.save(); c.scale(s, 1); sfil(c, W(1), FF.r, 3.4); c.save(); c.translate(3, 0); c.scale(0.8, 0.74); sfil(c, W(1), FF.o, 0); c.restore(); c.save(); c.translate(3, 1); c.scale(0.52, 0.44); sfil(c, W(1), FF.y, 0); c.restore(); c.restore(); });
  sfil(c, "M0 16C-13 12-13-8-8-14C-10-22-6-27-3-34C0-28 2-28 3-36C8-28 10-22 8-14C13-8 13 12 0 16Z", FF.o, 3); eoval(c, 0, 0, 5, 9, FF.y); sfil(c, "M-3.4-13L0-4L3.4-13Z", "#ffe48a", 1.8); feyes(c, 0, -17, 0.78, 1); c.restore();
}
/* a row of burning teeth along the ground: s = side, u = risen, b = closed 0 to 1 */
function fjaw(c, x, y, s, w, u, b, t) { if (u <= 0.02) return; for (var i = 0; i < 5; i++) { var k = (i - 2) / 2, X = x + k * w, Y = y + s * 13 - s * 7 * k * k, h = (30 + 9 * (1 - k * k)) * u, l = -s * 11 * b + 8 * k * b * -1; c.save(); c.translate(X, Y - (s > 0 ? 0 : 0)); c.scale(1, 1); var q = function (m, f, lw) { sfil(c, "M" + (-9 * m) + " 2C" + (-9 * m) + " " + -h * 0.5 * m + " " + (l - 3) + " " + -h * 0.8 * m + " " + (l + Math.sin(t * 14 + i) * 1.6) + " " + -h * m + "C" + (l + 4 * m) + " " + -h * 0.7 * m + " " + 9 * m + " " + -h * 0.45 * m + " " + 9 * m + " 2C5 5-5 5 " + -9 * m + " 2Z", f, lw); }; q(1, FF.r, 2.6); q(0.68, FF.o, 0); q(0.36, FF.y, 0); c.restore(); } }
/* the outline of a set of spaces as one line of points */
function fout(L) { var E = mapEdges(CMAP.cells).filter(function (e) { return L.indexOf(e.c[0]) >= 0 !== L.indexOf(e.c[1]) >= 0; }).map(function (e) { return [e.a, e.b]; }), P = [E[0][0], E[0][1]], q = 1; E[0] = null; while (q) { q = 0; for (var i = 0; i < E.length; i++) { var e = E[i], z = P[P.length - 1]; if (!e) continue; var A = Math.hypot(e[0][0] - z[0], e[0][1] - z[1]) < 0.6, B = Math.hypot(e[1][0] - z[0], e[1][1] - z[1]) < 0.6; if (A || B) { P.push(A ? e[1] : e[0]); E[i] = null; q = 1; } } } P.pop(); return P.map(function (p) { return [p[0] * CK, p[1] * CK]; }); }
