/* ===== Constructions on the map with height, like the region tiles (for review, not in the game yet) =====
   M.builds = [{k: "wall", c: number of the space, n: [numbers of the spaces behind the blocked borders], o: colour, hp}, {k: "fort", c, o}, {k: "dome", c: [spaces it covers], o}].
   Stone Road and pontoon are ways, see route-art.js. buildItems adds walls, towers and forts to the things of the map, which are painted from back to front,
   domePaint draws a Shield over them. Mitch's rule holds here too: few big pieces. */
/* a block: corners P of its foot (clockwise on screen), height h, foot z above the ground; T, S = colour of top and side */
function boxDraw(c, P, z, h, T, S, w) {
  var n = P.length, i, a = 0; for (i = 0; i < n; i++) a += P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1]; if (a < 0) P = P.slice().reverse();
  c.lineJoin = "round"; c.strokeStyle = MAPINK; c.lineWidth = w || 1.3;
  for (i = 0; i < n; i++) { var p = P[i], q = P[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ny = -(q[0] - p[0]) / L, nx = (q[1] - p[1]) / L; if (ny < 0.02) { if (ny > -0.02 || q[0] >= p[0]) continue; } if (q[0] >= p[0]) continue;
    c.beginPath(); c.moveTo(p[0], p[1] - z); c.lineTo(q[0], q[1] - z); c.lineTo(q[0], q[1] - z - h); c.lineTo(p[0], p[1] - z - h); c.closePath(); c.fillStyle = mapMix(S, "#17121c", 0.1 + 0.22 * Math.max(0, nx)); c.fill(); c.stroke(); }
  c.beginPath(); P.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1] - z - h); }); c.closePath(); c.fillStyle = T; c.fill(); c.stroke();
}
/* a round tower: radius r, height h, roof = height of its pointed roof in colour o, 0: flat top of stone with that colour inside, or -1: whole top in that colour */
function towerDraw(c, x, y, r, h, o, roof, S) {
  var f = 0.55; S = S || "#a39d93"; c.lineJoin = "round"; c.strokeStyle = MAPINK; c.lineWidth = 1.3;
  c.beginPath(); c.moveTo(x - r, y); c.ellipse(x, y, r, r * f, 0, Math.PI, 0, true); c.lineTo(x + r, y - h); c.lineTo(x - r, y - h); c.closePath(); c.fillStyle = S; c.fill(); c.save(); c.clip(); c.fillStyle = "rgba(23,18,28,.28)"; c.fillRect(x + r * 0.25, y - h - 2, r, h + r + 2); c.restore(); c.stroke();
  c.beginPath(); c.ellipse(x, y - h, r + 0.9, (r + 0.9) * f, 0, 0, 6.283); c.fillStyle = roof < 0 ? o : mapMix(S, "#ffffff", 0.25); c.fill(); c.stroke(); if (!roof) { c.beginPath(); c.ellipse(x, y - h, r * 0.62, r * 0.62 * f, 0, 0, 6.283); c.fillStyle = o; c.fill(); c.stroke(); }
  if (roof > 0) { c.beginPath(); c.moveTo(x - r - 1.6, y - h); c.ellipse(x, y - h, r + 1.6, (r + 1.6) * f, 0, Math.PI, 0, true); c.lineTo(x, y - h - roof); c.closePath(); c.fillStyle = o; c.fill(); c.stroke(); c.save(); c.clip(); c.fillStyle = "rgba(23,18,28,.25)"; c.beginPath(); c.moveTo(x, y - h - roof); c.lineTo(x + r + 4, y - h + r); c.lineTo(x + r * 0.2, y - h + r); c.fill(); c.restore(); }
}
var STONE = ["#c4beb3", "#a39d93"];
/* one straight piece of a wall, from (-x, -y) to (x, y) around its middle: the walk on top has the owner's colour, big battlements */
IT.wallpiece = { w: 14, h: 14, f: function (c, o, d) {
  var x = d[0], y = d[1], L = Math.hypot(x, y) * 2, ux = (x * 2) / L, uy = (y * 2) / L, at = function (u, v) { return [-x + ux * u - uy * v, -y + uy * u + ux * v]; }, bar = function (a, b, v0, v1) { return [at(a, v0), at(b, v0), at(b, v1), at(a, v1)]; }, t = 3.1, h = 4, n = Math.max(1, Math.round((L - 7) / 10)), i, m = [];
  c.fillStyle = "rgba(20,14,30,.28)"; c.beginPath(); bar(0, L, -t - 1, t + 1).forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0] + 1.6, p[1] + 2.4); }); c.fill();
  boxDraw(c, bar(0, L, -t, t), 0, h, o, STONE[1]);
  for (i = 0; i < n; i++) m.push(L / 2 + (i - (n - 1) / 2) * 10);
  if (uy < 0) m.reverse(); m.forEach(function (u) { boxDraw(c, bar(u - 2.9, u + 2.9, -t, t), h, 2.8, STONE[0], STONE[1]); });
} };
IT.walltower = { w: 5, h: 15, f: function (c, o, roof) { c.fillStyle = "rgba(20,14,30,.28)"; c.beginPath(); c.ellipse(1.4, 1.8, 6.4, 3.8, 0, 0, 6.283); c.fill(); towerDraw(c, 0, 0, 4.8, roof ? 8.4 : 7.4, o, roof ? 7 : 0); } };
/* the HP: one big number on a shield of wood with a rim in the owner's colour */
IT.hpsign = { w: 8, h: 15, f: function (c, o, n) {
  MP(c, "M-7.4-14.5Q0-17 7.4-14.5V-6.5Q6.4-1.6 0 1Q-6.4-1.6-7.4-6.5Z", o, 1.5); MP(c, "M-5.2-12.6Q0-14.4 5.2-12.6V-6.8Q4.4-3.4 0-1.4Q-4.4-3.4-5.2-6.8Z", "#fff3d6", 0);
  c.font = "700 " + (n > 9 ? 8.6 : 10) + "px Georgia,'Times New Roman',serif"; c.textAlign = "center"; c.fillStyle = "#2a1d16"; c.fillText(n, 0, n > 9 ? -5.2 : -4.8, 10);
} };
/* a Fortification: a square keep with four towers, a gate and a flag */
IT.fort = { w: 14, h: 27, f: function (c, o) {
  MS(c, 14.5);
  [[-9, -6.5], [9, -6.5]].forEach(function (p) { towerDraw(c, p[0], p[1], 3.8, 11, o, 6.5); });
  boxDraw(c, [[-9, -7], [9, -7], [9, 0], [-9, 0]], 0, 8.6, "#8d877e", STONE[1]);
  c.beginPath(); c.moveTo(0, -8.4); c.lineTo(0, -25); c.strokeStyle = MAPINK; c.lineWidth = 1.7; c.stroke(); MP(c, "M.4-25L10-21.8L.4-18.4Z", o, 1.3);
  MP(c, "M-3.1-.2V-3.6A3.1 3.1 0 0 1 3.1-3.6V-.2Z", "#2b2118", 1.2);
  [-6, 6].forEach(function (x) { MP(c, "M" + (x - 1.4) + "-7.2h2.8v4.4l-1.4-1.3l-1.4 1.3Z", o, 1); });
  [[-9, 0.6], [9, 0.6]].forEach(function (p) { towerDraw(c, p[0], p[1], 3.8, 11, o, 6.5); });
} };
function buildItems(M, E, all) {
  var C = M.cells, K = function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); };
  (M.builds || []).forEach(function (b) {
    if (b.k === "fort") { all.push([C[b.c].p[0] + (b.x || 0), C[b.c].p[1] + (b.y || 0), "fort", b.z || 1, b.o]); if (b.hp) all.push([C[b.c].p[0] + (b.x || 0) + 13, C[b.c].p[1] + (b.y || 0) + 5.4, "hpsign", 0.8, b.o, b.hp]); return; }
    if (b.k !== "wall") return;
    var J = {}, big = null; E.forEach(function (e) { var i = e.c.indexOf(b.c), x; if (i < 0 || b.n.indexOf(e.c[1 - i]) < 0) return; x = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]; all.push([x[0], x[1], "wallpiece", 1, b.o, [e.b[0] - x[0], e.b[1] - x[1]]]); [e.a, e.b].forEach(function (p) { (J[K(p)] = J[K(p)] || [p, 0])[1]++; }); });
    Object.keys(J).forEach(function (k) { var p = J[k][0]; all.push([p[0], p[1] + 0.4, "walltower", 1, b.o, J[k][1] < 2]); if (!big || p[1] > big[1]) big = p; });
    if (big && b.hp) all.push([big[0], big[1] + 5.6, "hpsign", 0.86, b.o, b.hp]);
  });
}
/* a Shield is a magic projection: posts with a big gem stand at the corners of all its spaces, a curtain of light with big runes rises from the border between them,
   the spaces inside have a light tint in the owner's colour, their middle stays free */
function domePaint(c, M, E, RM) {
  var C = M.cells;
  (M.builds || []).forEach(function (b) {
    if (b.k !== "dome") return;
    var L = mapMix(b.o, "#ffffff", 0.6), h = 13, st = function (f, w) { c.strokeStyle = f; c.lineWidth = w; c.stroke(); };
    c.save(); c.lineJoin = c.lineCap = "round";
    var out = E.filter(function (e) { return (b.c.indexOf(e.c[0]) >= 0) !== (b.c.indexOf(e.c[1]) >= 0); }), S = {}; out.forEach(function (e) { [[e.a, e.b], [e.b, e.a]].forEach(function (z) { var k = z[0].join(); (S[k] = S[k] || []).push(z[1]); }); });
    var P = [], k = out[0].a, pr = null; do { P.push(k); var nx = S[k.join()].filter(function (z) { return !pr || z.join() !== pr.join(); })[0]; pr = k; k = nx; } while (k.join() !== P[0].join() && P.length < 99);
    var X = P.map(function (p) { return p[0]; }), Y = P.map(function (p) { return p[1]; }), x0 = Math.min.apply(0, X), x1 = Math.max.apply(0, X), y0 = Math.min.apply(0, Y) - h, y1 = Math.max.apply(0, Y), line = function (dy) { c.beginPath(); P.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1] + dy); }); c.closePath(); };
    var cx = (x0 + x1) / 2, cy = (y0 + y1 + h) / 2, W2 = mapMix(b.o, "#ffffff", 0.82);
    /* light on the ground: a soft tint, stronger towards the border */
    c.save(); line(0); c.clip(); var g = c.createRadialGradient(cx, cy, 12, cx, cy, Math.max(x1 - x0, y1 - y0) * 0.56); g.addColorStop(0, mapA(L, 0.06)); g.addColorStop(0.6, mapA(L, 0.12)); g.addColorStop(1, mapA(L, 0.42)); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0 + h);
    c.restore();
    /* curtains of light rise from the border and fade upwards */
    var T = 24, bm = null; P.forEach(function (p, i) { var q = P[(i + 1) % P.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[1] + q[1]) / 2 + Math.hypot(p[0] - q[0], p[1] - q[1]) * 0.8, i]; if (!bm || m[2] > bm[2]) bm = m; });
    P.forEach(function (p, i) { var q = P[(i + 1) % P.length], n, m = Math.max(2, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 7)), pt = function (t, up) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - up]; };
      for (n = 0; n < m; n++) { var A = pt(n / m, 0), B2 = pt((n + 1) / m, 0), up = T * (0.7 + 0.3 * mapRnd(i * 9 + n)), G = c.createLinearGradient(0, Math.max(A[1], B2[1]), 0, Math.min(A[1], B2[1]) - up); G.addColorStop(0, mapA(b.o, 0.75)); G.addColorStop(0.35, mapA(L, 0.42)); G.addColorStop(1, mapA(L, 0)); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B2[0], B2[1]); c.lineTo(B2[0], B2[1] - up); c.lineTo(A[0], A[1] - up); c.closePath(); c.fillStyle = G; c.fill(); }
      if (!(b.hp && i === bm[3]) && Math.hypot(q[0] - p[0], q[1] - p[1]) > 15) { var M2 = pt(0.5, 11); domeRune(c, M2[0], M2[1], i, 1.25, b.o, W2); } });
    line(0); st(mapA(b.o, 0.9), 5); st(W2, 2);
    var last = []; P.slice().sort(function (a, b) { return a[1] - b[1]; }).filter(function (p) { return last.every(function (q) { return Math.hypot(q[0] - p[0], q[1] - p[1]) > 26; }) && last.push(p); }).forEach(function (p) { towerDraw(c, p[0], p[1] + 1, 3.8, 11, b.o, 0); c.save(); c.translate(p[0], p[1] - 12); var gl = c.createRadialGradient(0, -5, 2, 0, -5, 12); gl.addColorStop(0, mapA(W2, 0.85)); gl.addColorStop(1, mapA(L, 0)); c.fillStyle = gl; c.fillRect(-12, -17, 24, 24); MP(c, "M0 0L-4.2-5.4L0-11L4.2-5.4Z", b.o, 1.3); MP(c, "M0-9.4L-2.8-5.4L0-5.4Z", L, 0); c.restore(); });
    b.posts = last; b.rim = P;
    if (b.hp) { c.save(); c.translate(bm[0], bm[1] + 1.4); c.scale(0.95, 0.95); IT.hpsign.f(c, b.o, b.hp); c.restore(); }
    c.restore();
  });
}
/* a big glowing rune */
var DRUNE = ["M0-5V5M0-4L4-1L0 2", "M-3-5V5M3-5V5M-3-2L3 2", "M-3 5L0-5L3 5M-2 1H2", "M0-5L4 0L0 5L-4 0Z", "M-3-5L3 0L-3 5", "M0-5V5M-4-2L0-5L4-2", "M-3-5V5M-3-5L3-1L-3 1", "M-3-4L3 4M3-4L-3 4"];
function domeRune(c, x, y, i, s, o, w) { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = "round"; ML(c, DRUNE[i % 8], mapA(o, 0.8), 4); ML(c, DRUNE[i % 8], w, 1.7); c.restore(); }
function mapA(h, a) { var n = parseInt(h.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }
