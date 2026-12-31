/* ===== Beast: animal spirits in glowing war paint. Helpers for beast-cards.js =====
   A spirit is worked out as a set of closed outlines plus paint lines (YQ = on four legs: wolf, jaguar, fox; YBEAR standing; YBIRD: eagle, magpie), feet at 0,0, looks to the right, about 100 units long.
   yspirit(c, G, x, y, z, f, a, col) draws it: see-through body in the colour of the kingdom, cream outline, orange and cream paint. One small canvas (YCV) is used again and again for that.
   ypose = how a guardian walks (its own moves), ypl / ysign = war paint, ydrum, ygate = a dungeon gate that opens, ybeat = ring of a drum beat, ybrush = bushes. */
/* the outlines themselves (yblob, ylimb, YKIND, YQ, YBEAR, YBIRD) and the paint colours YC, YO, YD are in docs/boss-art/spirit-art.js, because the guardians on the map use them too */
var YCV = null, YGL = "255,170,70";
function yspirit(c, G, x, y, z, f, a, col, r) {
  if (a <= 0.01 || z <= 0.02) return; var k = Math.abs(c.getTransform().a), B = G.box, K = k * z, w = Math.ceil(B[2] * K), h = Math.ceil(B[3] * K), i; if (!YCV) YCV = document.createElement("canvas"); if (YCV.width < w || YCV.height < h) { YCV.width = Math.max(YCV.width, w); YCV.height = Math.max(YCV.height, h); }
  var g = YCV.getContext("2d"), all = new Path2D(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, w + 1, h + 1); g.setTransform(K, 0, 0, K, -B[0] * K, -B[1] * K); g.lineJoin = g.lineCap = "round";
  /* all outlines turn the same way, so together they are one shape */
  G.parts.forEach(function (P) { var s = 0; for (i = 0; i < P.length; i++) { var p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } var Q = s < 0 ? P.slice().reverse() : P; Q.forEach(function (p, i) { all[i ? "lineTo" : "moveTo"](p[0], p[1]); }); all.closePath(); });
  g.strokeStyle = YD; g.lineWidth = 9.4; g.stroke(all); g.strokeStyle = YC; g.lineWidth = 6; g.stroke(all); g.globalCompositeOperation = "destination-out"; g.fill(all); g.globalCompositeOperation = "source-over"; g.globalAlpha = 0.6; g.fillStyle = mapMix(col, "#ff8a2a", 0.3); g.fill(all); g.globalAlpha = 1;
  G.lines.forEach(function (l) { if (l[2] < 0.1) return; g.beginPath(); l[0].forEach(function (p, i) { g[i ? "lineTo" : "moveTo"](p[0], p[1]); }); g.strokeStyle = l[1]; g.lineWidth = l[2]; g.stroke(); });
  G.eye.forEach(function (e) { g.save(); g.translate(e[0][0], e[0][1]); g.rotate((e[1] * Math.PI) / 180); g.scale(e[2], e[2]); g.beginPath(); g.moveTo(-5.4, 0); g.quadraticCurveTo(0, -5.6, 5.8, 0); g.quadraticCurveTo(0, 3, -5.4, 0); g.fillStyle = "#fffbe6"; g.strokeStyle = YD; g.lineWidth = 2.6; g.stroke(); g.fill(); g.restore(); });
  c.save(); c.globalAlpha *= a; c.translate(x, y); if (r) c.rotate((r * f * Math.PI) / 180); c.scale(f * z, z); fglow(c, B[0] + B[2] / 2, B[1] * 0.42, B[2] * 0.56, YGL, 0.5); c.drawImage(YCV, 0, 0, w, h, B[0], B[1], w / K, h / K); c.restore();
}
/* the walk of a guardian (its own moves): from a to b (scene points) between t0 and t1; hop = one leap, that high */
function ypose(id, t, t0, t1, a, b, hop) {
  var u = KIT.seg(t, t0, t1), on = u > 0 && u < 1, p = mix2(a, b, hop ? u : u * u * (3 - 2 * u)), g = on ? Math.min(1, u * 7, (1 - u) * 7) : 0, P = MOVE[id].at({ t: Math.max(0, t - t0) * 0.62, T: (t1 - t0) * 0.62 + 0.001, g: g, b: 0, o: 0 }), l = hop ? abump(t, t1 - 0.02, t1 + 0.04, t1 + 0.06, t1 + 0.2) : 0; P = Object.assign({}, P); if (!on) P.y = 0, P.x = 0, P.r = 0; if (hop) P.y = (P.y || 0) * 0.3 - hop * Math.sin(u * 3.1416); P.sy = (P.sy || 1) * (1 - 0.16 * l); P.sx = (P.sx || 1) * (1 + 0.1 * l); return abf(p[0], p[1], b[0] < a[0] ? -1 : 1, P);
}
/* a line of war paint: dark edge, colour; u = how much of it is painted */
function ypl(c, P, w, col, u) { if (u <= 0.01 || P.length < 2) return; var n = (P.length - 1) * Math.min(1, u), Q = P.slice(0, Math.floor(n) + 1), k = n - Math.floor(n); if (k > 0.01 && Q.length < P.length) Q.push(mix2(P[Q.length - 1], P[Q.length], k)); if (Q.length < 2) return; KIT.trail(c, Q, YD, w + 2.6); KIT.trail(c, Q, col || YO, w); }
/* one drum beat: a painted ring runs over the ground */
function ybeat(c, t, t0, x, y, r, dur) { var u = (t - t0) / (dur || 0.5); if (u <= 0 || u >= 1) return; var R = r * (0.15 + 0.85 * KIT.ez(u)), i; c.save(); c.globalAlpha *= 1 - u * u; [[YD, 9], [YO, 5.4]].forEach(function (q) { c.beginPath(); c.ellipse(x, y, R, R * 0.5, 0, 0, 6.283); c.lineWidth = q[1] * (1 - 0.5 * u); c.strokeStyle = q[0]; c.stroke(); }); for (i = 0; i < 12; i++) { var a = i * 0.5236; KIT.trail(c, [[x + Math.cos(a) * R * 0.8, y + Math.sin(a) * R * 0.4], [x + Math.cos(a) * R * 0.9, y + Math.sin(a) * R * 0.45]], YC, 4 * (1 - 0.5 * u)); } c.restore(); }
/* the signs of the five orders: go, hunt, dungeon, defend, scatter */
var YSIGN = [
  [[[-7, 12], [-10, 5], [-4, -1], [4, -1], [10, 5], [7, 12], [0, 9], [-7, 12]], [[-14, -4], [-14, -9]], [[-6, -10], [-6, -16]], [[6, -10], [6, -16]], [[14, -4], [14, -9]]],
  [[[-4, -17], [-9, -2], [-15, 14]], [[7, -17], [3, -1], [-3, 15]], [[17, -14], [14, 0], [8, 14]]],
  [[[-15, 15], [-15, -6], [-9, -15], [0, -18], [9, -15], [15, -6], [15, 15]], [[0, -17], [0, 14]], [[-14, 0], [14, 0]]],
  [[[0, -17], [-15, -11], [-14, 3], [0, 18], [14, 3], [15, -11], [0, -17]], [[-7, -4], [0, 4], [7, -4]]],
  [[[0, 7], [0, -17]], [[-6, -11], [0, -18], [6, -11]], [[-5, 9], [-17, 1]], [[-10, 0], [-18, 0], [-15, 8]], [[5, 9], [17, 1]], [[10, 0], [18, 0], [15, 8]], [[0, 14], [0, 15]]],
];
function ysign(c, k, x, y, z, u, a) { if (u <= 0 || a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); fglow(c, 0, 0, 46 * z, YGL, 0.85 * Math.min(1, u)); c.scale(z, z); [["#4a2412", 9.4], [YC, 6.6], [YO, 3.2]].forEach(function (q) { YSIGN[k].forEach(function (P, i) { var n = YSIGN[k].length, v = Math.min(1, Math.max(0, u * n - i)), m = (P.length - 1) * v, Q = P.slice(0, Math.floor(m) + 1), f = m - Math.floor(m); if (v <= 0) return; if (f > 0.01) Q.push(mix2(P[Q.length - 1], P[Q.length], f)); if (Q.length > 1) KIT.trail(c, Q, q[0], q[1]); }); }); c.restore(); }
/* a war drum: u = how far it is up, hits = moments it is struck, g = 0 solid to 1 only glowing paint lines, a = opacity. Two bones made of light beat it */
function ydrum(c, t, x, y, z, u, hits, g, a, o) {
  if (u <= 0.02 || a <= 0) return; var h = 0, w = 0; hits.forEach(function (T) { h += abump(t, T - 0.01, T + 0.03, T + 0.05, T + 0.2); w += abump(t, T - 0.2, T - 0.07, T - 0.05, T); });
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.save(); c.globalAlpha *= 1 - g; eoval(c, 0, 1, 27 * z, 8 * z, "rgba(40,26,14,.4)"); c.restore(); if (h > 0 || g > 0) fglow(c, 0, -30 * z, 66 * z, YGL, Math.min(1, 0.8 * h + 0.7 * g)); c.scale(z * (1 + 0.07 * h), z * u * (1 - 0.1 * h));
  c.save(); c.globalAlpha *= 1 - g; sfil(c, "M-26-44C-30-28-24-12-17 0C-8 5 8 5 17 0C24-12 30-28 26-44Z", "#a8653a", 3.2); sfil(c, "M10 3C15 2 17 0 17 0C24-12 30-28 26-44H16C19-28 15-10 10 3Z", "rgba(60,28,12,.35)", 0); sfil(c, "M-27.6-29C-10-22 10-22 27.6-29L26-17C10-10-10-10-26-17Z", o, 2.6); eoval(c, 0, -44, 29.5, 11.4, BA.o); eoval(c, 0, -44, 27, 9.2, "#f1dfb8"); c.restore();
  [[[[-24, -20], [-16, -23], [-8, -14.5], [0, -21], [8, -14.5], [16, -23], [24, -20]], YC, 3.2], [[[-17, -4], [-8, -1], [0, 0], [8, -1], [17, -4]], YO, 3], [[[-22, -38], [-16, -31], [-9, -35], [0, -29], [9, -35], [16, -31], [22, -38]], YO, 2.8]].forEach(function (l) { KIT.trail(c, l[0], l[1], l[2]); });
  c.save(); c.translate(0, -44 + 2 * h); c.scale(1.5, 0.62); KIT.trail(c, yspir(0, 0, 1.5, 1), h > 0.1 || g > 0.3 ? YO : "#c8622a", 3); c.restore(); if (g > 0) { c.save(); c.globalAlpha *= g; c.beginPath(); c.ellipse(0, -44, 28, 10, 0, 0, 6.283); c.strokeStyle = YC; c.lineWidth = 3; c.stroke(); KIT.trail(c, ycurve([[-28, -42], [-27, -25], [-17, 0], [0, 4], [17, 0], [27, -25], [28, -42]], 4), YC, 3); c.restore(); }
  if (g < 1) [-1, 1].forEach(function (s) { c.save(); c.globalAlpha *= 1 - g; c.translate(s * 35, -64 - 20 * w); c.scale(s, 1); c.rotate(-0.52 + 0.62 * w); KIT.trail(c, [[-25, 0], [13, 0]], YD, 10); eoval(c, -27, 0, 8, 8, YD); eoval(c, 14, -4, 6, 6, YD); eoval(c, 14, 4, 6, 6, YD); KIT.trail(c, [[-25, 0], [13, 0]], YC, 6); eoval(c, -27, 0, 5.8, 5.8, YO); eoval(c, 14, -4, 4, 4, YC); eoval(c, 14, 4, 4, 4, YC); c.restore(); }); c.restore();
}
/* the gate of a dungeon at cell n: u = doors open 0 to 1, sh = shaking, br = broken */
function ygate(c, n, u, sh, br) {
  var p = cp(n, 0, -13), z = 1.12; smap(c, p[0] + (sh || 0), p[1], z, function (c) {
    if (br > 0) { c.save(); c.clip(new Path2D("M-40 12V-15L-19-19L-14-27L-10-19L-5-24L0-16L6-22L11-15L15-23L20-17L40-13V12Z")); IT.vault.f(c, 0, 0.3); c.restore(); ML(c, "M-19-19L-14-27L-10-19L-5-24L0-16L6-22L11-15L15-23L20-17", "#2c2521", 1.8); } else IT.vault.f(c, 0, 0.3);
    if (u > 0.02 || br > 0) { MP(c, "M-10 0V-13C-10-22 10-22 10-13V0Z", "#1c1420", 1.6); c.save(); c.globalAlpha = Math.min(1, u + (br || 0)); MP(c, "M-6.6 0V-11C-6.6-16 6.6-16 6.6-11V0Z", "rgba(255,170,70,.55)", 0); c.restore(); if (br > 0) { MP(c, "M-10 0L-9-9L-4-5L-2 0Z", "#7d5636", 1.4); MP(c, "M3 0L5-6L9-10L10 0Z", "#53361f", 1.4); ML(c, "M-13-20L-9-14L-12-8M12-21L15-13L11-6", "#2c2521", 1.8); } else [-1, 1].forEach(function (s) { c.save(); c.translate(s * 10, 0); c.scale(s * (1 - 1.62 * Math.min(1.04, u)), 1); MP(c, "M0 0V-13C0-17-5-19.6-10-19.8V0Z", "#7d5636", 1.6); ML(c, "M0-14.4H-9.6M0-3.2H-9.6", "#edbf45", 2.2); c.restore(); }); }
  });
}
