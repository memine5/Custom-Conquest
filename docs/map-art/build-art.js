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
  var x = d[0], y = d[1], dm = d[2] || 0, L = Math.hypot(x, y) * 2, ux = (x * 2) / L, uy = (y * 2) / L, at = function (u, v) { return [-x + ux * u - uy * v, -y + uy * u + ux * v]; }, bar = function (a, b, v0, v1) { return [at(a, v0), at(b, v0), at(b, v1), at(a, v1)]; }, t = 3.1, h = 4, n = Math.max(1, Math.round((L - 7) / 10)), i, m = [], S = dm ? mapMix(STONE[1], "#5a4c46", 0.25 * dm) : STONE[1], g0 = L * 0.34, g1 = L * 0.7;
  c.fillStyle = "rgba(20,14,30,.28)"; c.beginPath(); bar(0, L, -t - 1, t + 1).forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0] + 1.6, p[1] + 2.4); }); c.fill();
  /* below a third of its HP a wall has a gap full of rubble */
  var P = dm > 1 && L > 13 ? [[0, g0], [g1, L]] : [[0, L]]; if (uy < 0) P.reverse(); P.forEach(function (q) { boxDraw(c, bar(q[0], q[1], -t, t), 0, h, o, S); });
  for (i = 0; i < n; i++) m.push(L / 2 + (i - (n - 1) / 2) * 10);
  if (uy < 0) m.reverse(); m.forEach(function (u, i) { if (dm > 1 && (u + 2.9 > g0 && u - 2.9 < g1)) return; boxDraw(c, bar(u - 2.9, u + 2.9, -t, t), h, dm && i % 2 === 0 ? 0.9 : 2.8, STONE[0], S); });
  if (P.length > 1) [[0.42, -1.2, 3.4], [0.62, 1, 3], [0.51, 1.8, 2.2]].forEach(function (q) { var p = at(L * q[0], q[1] * 1.4), r = q[2]; boxDraw(c, [[p[0] - r, p[1] - r * 0.5], [p[0] + r * 0.8, p[1] - r * 0.7], [p[0] + r, p[1] + r * 0.6], [p[0] - r * 0.7, p[1] + r * 0.7]], 0, r * 0.8, STONE[0], S); });
  /* from two thirds on a big crack runs over the walk and down its side */
  if (dm) { var a = at(L * (dm > 1 ? 0.16 : 0.34), -t), z = at(L * (dm > 1 ? 0.2 : 0.44), 0), e = at(L * (dm > 1 ? 0.14 : 0.36), t), s = e[1] > a[1] ? e : a, w = s === e ? a : e; crackLine(c, [[w[0], w[1] - h], [z[0], z[1] - h], [s[0], s[1] - h], [s[0] + 1.6, s[1] - h * 0.4], [s[0] - 0.4, s[1]]]); }
} };
function crackLine(c, P) { c.save(); c.lineJoin = c.lineCap = "round"; c.beginPath(); P.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.strokeStyle = "#1a1016"; c.lineWidth = 1.9; c.stroke(); c.restore(); }
/* a tower with its top broken off */
function stumpDraw(c, x, y, r, h, S) { towerDraw(c, x, y, r, h, "#2b2118", 0, S); MP(c, "M" + (x - r) + " " + (y - h) + "L" + (x - r) + " " + (y - h - 4) + "L" + (x - r * 0.4) + " " + (y - h - 2) + "L" + x + " " + (y - h - 4.6) + "L" + (x + r * 0.2) + " " + (y - h + 1) + "Z", mapMix(S || STONE[1], "#ffffff", 0.12), 1.3); }
/* roof = pointed roof, else a flat top; dm = damage 0 to 2 */
IT.walltower = { w: 5, h: 15, f: function (c, o, d) { var roof = d && d.r !== undefined ? d.r : d, dm = (d && d.dm) || 0; c.fillStyle = "rgba(20,14,30,.28)"; c.beginPath(); c.ellipse(1.4, 1.8, 6.4, 3.8, 0, 0, 6.283); c.fill(); if (dm > 1 && roof) return stumpDraw(c, 0, 0, 4.8, 5, mapMix(STONE[1], "#5a4c46", 0.4)); towerDraw(c, 0, 0, 4.8, roof ? 8.4 : 7.4, o, roof ? 7 : 0); if (dm) crackLine(c, [[-0.6, roof ? -8 : -5], [1.2, -4.6], [-1, -2.4], [0.4, 1.4]]); } };
/* the HP: one big number on a shield of wood with a rim in the owner's colour */
IT.hpsign = { w: 8, h: 15, f: function (c, o, n) {
  MP(c, "M-7.4-14.5Q0-17 7.4-14.5V-6.5Q6.4-1.6 0 1Q-6.4-1.6-7.4-6.5Z", o, 1.5); MP(c, "M-5.2-12.6Q0-14.4 5.2-12.6V-6.8Q4.4-3.4 0-1.4Q-4.4-3.4-5.2-6.8Z", "#fff3d6", 0);
  c.font = "700 " + (n > 9 ? 8.6 : 10) + "px Georgia,'Times New Roman',serif"; c.textAlign = "center"; c.fillStyle = "#2a1d16"; c.fillText(n, 0, n > 9 ? -5.2 : -4.8, 10);
} };
/* a Fortification: a square keep with four towers, a gate and a flag */
IT.fort = { w: 14, h: 27, f: function (c, o, dm) {
  dm = dm || 0; var S = dm ? mapMix(STONE[1], "#5a4c46", 0.2 * dm) : STONE[1];
  MS(c, 14.5);
  [[-9, -6.5], [9, -6.5]].forEach(function (p, i) { if (dm > 1 && i) stumpDraw(c, p[0], p[1], 3.8, 5, S); else towerDraw(c, p[0], p[1], 3.8, 11, o, 6.5, S); });
  boxDraw(c, [[-9, -7], [9, -7], [9, 0], [-9, 0]], 0, 8.6, "#8d877e", S);
  c.beginPath(); c.moveTo(0, -8.4); c.lineTo(dm > 1 ? -2 : 0, dm > 1 ? -20 : -25); c.strokeStyle = MAPINK; c.lineWidth = 1.7; c.stroke(); if (dm > 1) MP(c, "M-1.8-20L6-16.6L3.4-15L5-12.4L-.8-13.6Z", o, 1.3); else MP(c, dm ? "M.4-25L10-21.8L6-20.6L7.6-18.6L.4-18.4Z" : "M.4-25L10-21.8L.4-18.4Z", o, 1.3);
  MP(c, "M-3.1-.2V-3.6A3.1 3.1 0 0 1 3.1-3.6V-.2Z", "#2b2118", 1.2);
  [-6, 6].forEach(function (x, i) { if (dm > 1 && i) return; MP(c, "M" + (x - 1.4) + "-7.2h2.8v4.4l-1.4-1.3l-1.4 1.3Z", o, 1); });
  if (dm > 1) MP(c, "M3.4-8.8L10-8.8V-1.2L7.6-4L6.2-1.4L5-5.4L3.8-6Z", "#241a20", 1.3);
  [[-9, 0.6], [9, 0.6]].forEach(function (p, i) { if (dm > 1 && !i) stumpDraw(c, p[0], p[1], 3.8, 6, S); else towerDraw(c, p[0], p[1], 3.8, 11, o, 6.5, S); });
  if (dm) { crackLine(c, [[-5, -8.4], [-3.6, -6], [-5.4, -4], [-4, -0.4]]); crackLine(c, [[9.6, -9.6], [8, -6.6], [10.4, -4], [8.8, 0.4]]); }
  if (dm > 1) { boxDraw(c, [[3, 2], [7, 1], [8.4, 4.4], [4, 5]], 0, 2.6, STONE[0], S); boxDraw(c, [[-15, 2.6], [-11.4, 2], [-10.6, 5], [-14, 5.4]], 0, 2.2, STONE[0], S); }
} };
/* damage of a construction with b.hp of b.mx: 0 whole, 1 cracked (below two thirds), 2 broken (below a third) */
function buildDm(b) { var s = b.mx ? b.hp / b.mx : 1; return s < 1 / 3 ? 2 : s < 2 / 3 ? 1 : 0; }
function buildItems(M, E, all) {
  var C = M.cells, K = function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); };
  (M.builds || []).forEach(function (b) {
    if (b.k === "fort") { all.push([C[b.c].p[0] + (b.x || 0), C[b.c].p[1] + (b.y || 0), "fort", b.z || 1, b.o, buildDm(b)]); if (b.hp) all.push([C[b.c].p[0] + (b.x || 0) + 13, C[b.c].p[1] + (b.y || 0) + 5.4, "hpsign", 0.8, b.o, b.hp]); return; }
    if (b.k !== "wall") return;
    var J = {}, big = null, dm = buildDm(b); E.forEach(function (e) { var i = e.c.indexOf(b.c), x; if (i < 0 || b.n.indexOf(e.c[1 - i]) < 0) return; x = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]; all.push([x[0], x[1], "wallpiece", 1, b.o, [e.b[0] - x[0], e.b[1] - x[1], dm]]); [e.a, e.b].forEach(function (p) { (J[K(p)] = J[K(p)] || [p, 0])[1]++; }); });
    Object.keys(J).forEach(function (k) { var p = J[k][0]; all.push([p[0], p[1] + 0.4, "walltower", 1, b.o, { r: J[k][1] < 2, dm: dm }]); if (!big || p[1] > big[1]) big = p; });
    if (big && b.hp) all.push([big[0], big[1] + 5.6, "hpsign", 0.86, b.o, b.hp]);
  });
}
/* a Shield is a magic projection: posts with a big gem stand at the corners of all its spaces, a curtain of light with big runes rises from the border between them,
   the spaces inside have a light tint in the owner's colour, their middle stays free */
function domePaint(c, M, E, RM) {
  var C = M.cells;
  (M.builds || []).forEach(function (b) {
    if (b.k !== "dome") return;
    var L = mapMix(b.o, "#ffffff", 0.6), h = 13, dm = buildDm(b), nr = 0, ru = [], st = function (f, w) { c.strokeStyle = f; c.lineWidth = w; c.stroke(); };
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
      for (n = 0; n < m; n++) { if (dm > 1 && mapRnd(i * 5 + n) < 0.45) continue; var A = pt(n / m, 0), B2 = pt((n + 1) / m, 0), up = T * (0.7 + 0.3 * mapRnd(i * 9 + n)), G = c.createLinearGradient(0, Math.max(A[1], B2[1]), 0, Math.min(A[1], B2[1]) - up); G.addColorStop(0, mapA(b.o, 0.75)); G.addColorStop(0.35, mapA(L, 0.42)); G.addColorStop(1, mapA(L, 0)); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B2[0], B2[1]); c.lineTo(B2[0], B2[1] - up); c.lineTo(A[0], A[1] - up); c.closePath(); c.fillStyle = G; c.fill(); }
      if (!(b.hp && i === bm[3]) && Math.hypot(q[0] - p[0], q[1] - p[1]) > 15) { ru.push([pt(0.5, 11), i]); } });
    /* the runes go out one after the other */
    nr = Math.ceil(ru.length * (b.mx ? Math.min(1, b.hp / b.mx) : 1)); ru.forEach(function (z, i) { if (i < nr) domeRune(c, z[0][0], z[0][1], z[1], 1.25, b.o, W2); });
    line(0); st(mapA(b.o, 0.9), 5); st(W2, 2);
    var last = []; P.slice().sort(function (a, b) { return a[1] - b[1]; }).filter(function (p) { return last.every(function (q) { return Math.hypot(q[0] - p[0], q[1] - p[1]) > 26; }) && last.push(p); }).forEach(function (p, i) { if (dm > 1 && i % 2) return stumpDraw(c, p[0], p[1] + 1, 3.8, 5); towerDraw(c, p[0], p[1] + 1, 3.8, 11, b.o, 0); if (dm) crackLine(c, [[p[0] - 1, p[1] - 9], [p[0] + 1, p[1] - 6], [p[0] - 1, p[1] - 3], [p[0] + 0.6, p[1] + 2]]); c.save(); c.translate(p[0], p[1] - 12); var gl = c.createRadialGradient(0, -5, 2, 0, -5, 12); gl.addColorStop(0, mapA(W2, 0.85)); gl.addColorStop(1, mapA(L, 0)); c.fillStyle = gl; c.fillRect(-12, -17, 24, 24); MP(c, "M0 0L-4.2-5.4L0-11L4.2-5.4Z", b.o, 1.3); MP(c, "M0-9.4L-2.8-5.4L0-5.4Z", L, 0); c.restore(); });
    b.posts = last; b.rim = P;
    if (b.hp) { c.save(); c.translate(bm[0], bm[1] + 1.4); c.scale(0.95, 0.95); IT.hpsign.f(c, b.o, b.hp); c.restore(); }
    c.restore();
  });
}
/* a big glowing rune */
var DRUNE = ["M0-5V5M0-4L4-1L0 2", "M-3-5V5M3-5V5M-3-2L3 2", "M-3 5L0-5L3 5M-2 1H2", "M0-5L4 0L0 5L-4 0Z", "M-3-5L3 0L-3 5", "M0-5V5M-4-2L0-5L4-2", "M-3-5V5M-3-5L3-1L-3 1", "M-3-4L3 4M3-4L-3 4"];
function domeRune(c, x, y, i, s, o, w) { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = "round"; ML(c, DRUNE[i % 8], mapA(o, 0.8), 4); ML(c, DRUNE[i % 8], w, 1.7); c.restore(); }
function mapA(h, a) { var n = parseInt(h.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }
