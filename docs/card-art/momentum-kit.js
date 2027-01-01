/* ===== Momentum: pure speed. No helpers, the units themselves are the speed. Wind = a few thick ribbons with dark outlines and curled ends, plus straight sharp speed streaks.
   vlband = a ribbon of wind along points (w = how thick, X.flat = no pointed ends), vlswirl = points of a ribbon with a curled end, vlgust = the usual start: a gust races from A to B; vlzip = one sharp streak;
   vldash = the streak a unit leaves when it is gone in a flash, vlskid = two furrows and a wall of dust, vlline = the clean white line of a unit that vanishes or appears;
   vlsign = the still sign: a thick ribbon curled once around the group (front 0 in bk, 1 in st). vlgrey = the ground without its colour, vlspear, vlleaf.
   Copies of a unit: vlcast(n) = n pale copies and the unit itself for `cast`, vlunit(n, H, t, d) = their frames, H(t) = the frame of the unit at a moment.
   ABART.vlpost = the postman. ===== */
var VL = { w: "#ffffff", l: "#d6fbf1", g: "#79dcc8", d: "#3fa99c", c: "200,255,240" }, VLG = {};
function vlband(c, P, w, X) {
  var n = P.length, i, N = [], H = []; if (n < 4) return; X = X || {};
  for (i = 0; i < n; i++) { var a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], L = Math.hypot(x, y) || 1; N.push([-y / L, x / L]); H.push(X.h ? X.h(i / (n - 1)) : X.flat ? 1 : Math.sqrt(Math.min(1, i / (n * 0.5))) * Math.sqrt(Math.min(1, (n - 1 - i) / (n * 0.16)))); }
  var go = function (e, off, k, col) { c.beginPath(); for (i = 0; i < n; i++) { var h = (w / 2) * H[i], q = h * off + h * k + e; c.lineTo(P[i][0] + N[i][0] * q, P[i][1] + N[i][1] * q); } for (i = n - 1; i >= 0; i--) { h = (w / 2) * H[i]; q = h * off - h * k - e; c.lineTo(P[i][0] + N[i][0] * q, P[i][1] + N[i][1] * q); } c.closePath(); c.fillStyle = col; c.fill(); };
  go(2.8, 0, 1, BA.o); go(0, 0, 1, VL.l); go(0, 0.62, 0.38, VL.g); go(0, -0.42, 0.2, VL.w);
}
/* the head is at 0, 0 and looks to the right, L = length, r = size of the curl, s = 1 curls up, -1 down */
function vlswirl(L, r, s, k) { var P = [], i, m; for (i = 0; i <= 14; i++) P.push([-L + (L * i) / 14, 5 * Math.sin(i * 0.5 + (k || 0)) * (1 - i / 14)]); for (i = 1; i <= 16; i++) { m = i / 16; var a = 1.571 - 5.1 * m, R = r * (1 - 0.6 * m); P.push([R * Math.cos(a) + r * 0.1 * m, s * (-r + R * Math.sin(a))]); } return P; }
function vlzip(c, x0, y0, x1, y1, w, col) { var x = x1 - x0, y = y1 - y0, L = Math.hypot(x, y) || 1, nx = (-y / L) * w, ny = (x / L) * w, mx = x0 + x * 0.72, my = y0 + y * 0.72; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx + nx, my + ny, x1, y1); c.quadraticCurveTo(mx - nx, my - ny, x0, y0); c.closePath(); c.fillStyle = col; c.fill(); }
function vlgust(c, t, T, D, A, B, X) {
  X = X || {}; var n = X.n || 4, w = X.w || 15, sp = X.sp || 27, an = Math.atan2(B[1] - A[1], B[0] - A[0]), f = Math.cos(an) < 0 ? -1 : 1, i, u, p; if (t < T || t > T + D + 0.24) return;
  c.save(); if (X.a !== undefined) c.globalAlpha *= X.a;
  for (i = 0; i < n + 4; i++) { u = KIT.seg(t, T + 0.034 * ((i * 3) % 7), T + 0.034 * ((i * 3) % 7) + D * 0.8); if (u <= 0 || u >= 1) continue; p = mix2(A, B, u); c.save(); c.translate(p[0], p[1] + ((i * 5) % (n + 4) - (n + 3) / 2) * sp * 0.56); c.rotate(an); vlzip(c, -170, 0, 40, 0, 5.4, VL.d); vlzip(c, -150, 0, 38, 0, 3.2, VL.w); c.restore(); }
  for (i = 0; i < n; i++) { u = KIT.seg(t, T + [0, 0.07, 0.03, 0.11, 0.05][i % 5], T + [0, 0.07, 0.03, 0.11, 0.05][i % 5] + D); if (u <= 0 || u >= 1) continue; p = mix2(A, B, u); c.save(); c.translate(p[0], p[1] + (i - (n - 1) / 2) * sp); c.rotate(an); vlband(c, vlswirl(150 + 34 * ((i * 2) % 3), 17 + 5 * ((i + 1) % 3), (i % 2 ? 1 : -1) * f, i + t * 9), w * (0.86 + 0.24 * ((i + 1) % 2))); c.restore(); }
  c.restore();
}
/* a bolt: a point where it began, wide and round in front */
function vlbolt(c, x0, y0, x1, y1, w, col) { var L = Math.hypot(x1 - x0, y1 - y0) || 1, a = Math.atan2(y1 - y0, x1 - x0); w = Math.min(w, L * 0.4); c.save(); c.translate(x1, y1); c.rotate(a); c.beginPath(); c.moveTo(-L, 0); c.quadraticCurveTo(-L * 0.35, -w * 0.9, 0, -w); c.quadraticCurveTo(w * 0.7, 0, 0, w); c.quadraticCurveTo(-L * 0.35, w * 0.9, -L, 0); c.closePath(); c.fillStyle = col; c.fill(); c.restore(); }
/* gone in a flash from A to B (at chest height): thick in front, thin where it began, thins out from behind */
function vldash(c, t, T, D, A, B, w, col, life) {
  var u = KIT.seg(t, T, T + D), a = 1 - KIT.seg(t, T + D, T + D + (life || 0.32)), q = 0.75 * KIT.seg(t, T + D, T + D + (life || 0.32)); if (u <= q || a <= 0) return;
  var p = mix2(A, B, q), e = mix2(A, B, u), x = e[0] - p[0], y = e[1] - p[1], L = Math.hypot(x, y) || 1, nx = -y / L, ny = x / L; c.save();
  c.globalAlpha *= 0.55 * a; vlbolt(c, p[0], p[1], e[0], e[1], w, col); c.globalAlpha *= 1.7; vlbolt(c, p[0], p[1], e[0], e[1], w * 0.62, VL.l); vlbolt(c, p[0], p[1], e[0], e[1], w * 0.26, VL.w);
  [-0.95, -0.55, 0.5, 0.9].forEach(function (o, i) { vlzip(c, p[0] + nx * o * w - x * 0.06 * i, p[1] + ny * o * w - y * 0.06 * i, e[0] + nx * o * w, e[1] + ny * o * w, 3, i % 2 ? VL.w : VL.g); }); c.restore();
}
function vlline(c, t, T, x, y, h, D) { var u = KIT.seg(t, T, T + (D || 0.26)); if (u <= 0 || u >= 1) return; var a = 1 - u, w = 17 * a * a; fglow(c, x, y - h / 2, 60 * a + 10, VL.c, 0.7 * a); [[VL.g, 1.7], [VL.w, 0.9]].forEach(function (q) { vlzip(c, x, y - h * (1.15 + 0.3 * u), x, y + 8, w * q[1], q[0]); vlzip(c, x, y + 8, x, y - h * (1.15 + 0.3 * u), w * q[1], q[0]); }); }
/* furrows from A to B while the unit slides, end = gone again */
function vlfurrow(c, t, T, D, A, B, end) { var u = KIT.ez(KIT.seg(t, T, T + D)), a = 1 - KIT.seg(t, end, end + 0.4); if (u <= 0 || a <= 0) return; var e = mix2(A, B, u), x = B[0] - A[0], y = B[1] - A[1], L = Math.hypot(x, y) || 1; c.save(); c.globalAlpha *= 0.62 * a; [-6, 6].forEach(function (o) { var nx = (-y / L) * o, ny = (x / L) * o * 0.8; vlzip(c, A[0] + nx, A[1] + ny, e[0] + nx, e[1] + ny, 5, "#4a3826"); }); c.restore(); }
function vlskid(c, t, T, x, y, f, z) { z = z || 1; for (var i = 0; i < 3; i++) cdust(c, t, T + i * 0.05, x + f * (10 + 13 * i) * z, y - 4 * i, 6, (34 + 9 * i) * z, 0.5); }
function vlhelix(R, k, u) { var P = [], n = 64, i, m = Math.floor(n * u); for (i = 0; i <= m; i++) { var v = i / n, a = 2.3 - 7.7 * v, r = R * (1 + 0.14 * Math.max(0, v - 0.75) * 4); P.push([r * Math.cos(a), k * r * Math.sin(a) + (v > 0.7 ? 4 + 34 * (v - 0.7) : 4 - 9 * Math.sin(v * 4.49)), Math.sin(a)]); } return P; }
/* the ribbon that stays: R = how wide, front = the half before the units */
function vlsign(c, t, T, x, y, R, front, w) {
  var u = KIT.ez(KIT.seg(t, T, T + 0.42)); if (u <= 0.06) return; var P = vlhelix(R, 0.42, u), n = P.length - 1, W = w || 17, run = [], i, me = function () { if (run.length > 3) { var a = run[0], b = run[run.length - 1]; vlband(c, run.map(function (j) { return P[j]; }), W, { h: function (v) { var j = a + (b - a) * v; return Math.sqrt(Math.min(1, j / 20 + 0.02)) * Math.sqrt(Math.min(1, (n - j) / 11 + 0.02)); } }); } run = []; };
  c.save(); c.translate(x, y); if (!front) fglow(c, 0, 0, R * 1.25, VL.c, 0.34 * u);
  for (i = 0; i <= n; i++) { if (P[i][2] >= 0 === !!front) run.push(i); else { if (run.length) run.push(i); me(); if (i < n && P[i + 1][2] >= 0 === !!front) run.push(i); } } me(); c.restore();
}
/* the ground without colour, once per card and size */
function vlgrey(c, C, a) {
  if (a <= 0 || !C.gr) return; var w = C.gr.width, h = C.gr.height, k = C.id + w; if (VLG.k !== k) { VLG.k = k; var v = VLG.c = VLG.c || document.createElement("canvas"); v.width = w; v.height = h; var g = v.getContext("2d"); g.drawImage(C.gr, 0, 0); g.globalCompositeOperation = "saturation"; g.fillStyle = "#808080"; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over"; g.fillStyle = "rgba(20,30,40,.2)"; g.fillRect(0, 0, w, h); }
  c.save(); c.globalAlpha *= a; c.drawImage(VLG.c, C.B[0], C.B[1], C.B[2], C.B[3]); c.restore();
}
function vlspear(c, x, y, r, z, a) { if (a <= 0) return; c.save(); if (a !== undefined) c.globalAlpha *= a; c.translate(x, y); c.rotate(r); c.scale(z, z); KIT.trail(c, [[-52, 0], [0, 0]], BA.o, 7.6); KIT.trail(c, [[-52, 0], [0, 0]], "#a4703f", 4); sfil(c, "M-4 0L3-8L20 0L3 8Z", "#e6edf4", 3); sfil(c, "M-4 0L20 0L3 8Z", "#a9b5c3", 0); c.restore(); }
function vlleaf(c, x, y, r, z, col) { c.save(); c.translate(x, y); c.rotate(r); c.scale(z, z); sfil(c, "M-12 0C-6-9 6-9 13 0C6 9-6 9-12 0Z", col || "#8ac84a", 2.8); KIT.trail(c, [[-9, 0], [8, 0]], BA.o, 1.8); c.restore(); }
function vlcast(n, id, side, z) { for (var o = [], i = 0; i <= n; i++) o.push([id || "foot", side || "o", z || "s", i < n ? { nr: 1 } : {}]); return o; }
function vlunit(n, H, t, d, a) { var R = [], g, p = H(t); for (g = n; g > 0; g--) { var q = H(t - g * d), k = Math.hypot(q.x - p.x, q.y - p.y); R.push(k < 10 || q.h ? abf(q.x, q.y, q.f, {}, { h: 1 }) : abf(q.x, q.y, q.f, Object.assign({}, q.P, { o: (a || 0.62) * (1 - g / (n + 1.6)) * ((q.P || {}).o === undefined ? 1 : q.P.o) }), { r: 0 })); } R.push(p); return R; }
/* running: g = how much, faster than abrun and leaning far forward */
function vlrun(t, g, i) { var s = Math.sin(t * 34 + (i || 0) * 1.7) * g; return { y: -Math.abs(s) * 5, r: 17 * g, sx: 1 + 0.08 * g, k: { "k-ll": [s * 52, -7, 24], "k-lr": [-s * 52, 8, 24], "k-spear": [42 * g, 28, 6], "k-shield": [-10 * g, -20, 11, -4 * g, 0] } }; }
/* braking: heels in, body back */
function vlbrake(u) { return { r: -19 * u, y: 2 * u, k: { "k-ll": [-26 * u, -7, 24], "k-lr": [-34 * u, 8, 24], "k-spear": [-10 * u, 28, 6], "k-shield": [10 * u, -20, 11] } }; }
ABART.vlpost = function (col) {
  var o = BA.o, p = function (d, f, w) { return '<path d="' + d + '" fill="' + f + '"' + (w === 0 ? "" : ' stroke="' + o + '" stroke-width="' + (w || 2.3) + '" stroke-linejoin="round"') + "/>"; }, l = function (d, f, w) { return '<path d="' + d + '" fill="none" stroke="' + f + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }, limb = function (d, f, w) { return l(d, o, w + 4.4) + l(d, f, w); }, g = function (k, s) { return '<g class="' + k + '">' + s + "</g>"; }, e = function (x, y, r, f, s) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (s ? ' stroke="' + o + '" stroke-width="' + s + '"' : "") + "/>"; };
  return g("k-ll", limb("M-6 22V35", "#33405a", 8) + p("M-12 33H0L3 41H-12Z", "#4a2f22")) + g("k-lr", limb("M8 22V35", "#33405a", 8) + p("M2 33H14L18 41H2Z", "#4a2f22")) +
    g("k-la", limb("M-12-2L-22 12", col, 7) + e(-23, 14, 4.4, "#f0c9a0", 2)) +
    p("M-14-8H15L18 27H-17Z", col) + p("M5-8H15L18 27H8Z", "rgba(26,15,40,.34)", 0) + l("M1-5V25", "#f5ead0", 2) + e(-3, 4, 2.2, "#edbf45", 1.3) + e(-3, 14, 2.2, "#edbf45", 1.3) +
    l("M-13-8L17 16", o, 8) + l("M-13-8L17 16", "#a4703f", 4.4) +
    g("k-bag", p("M4 10H34V32C34 35 32 36 30 36H8C5 36 4 35 4 32Z", "#a4703f", 2.6) + p("M9 5H29V14H9Z", "#f8f2e2", 2.2) + p("M4 10H34V18L19 26L4 18Z", "#8a5a30", 2.6) + e(19, 23, 3, "#edbf45", 1.6)) +
    g("k-head", e(0, -20, 13, "#f0c9a0", 2.3) + e(4, -20, 1.9, o) + e(11, -20, 1.9, o) + p("M-1-12C3-17 7-16 8-14C9-16 14-16 17-11C13-9 10-10 8-12C6-9 2-8-1-12Z", "#6b4a32", 1.8) + g("k-helm", p("M-15-25C-19-42 14-44 15-27Z", col) + p("M-15-25C-15-30 15-31 15-26V-23H-15Z", "#22304a", 2) + p("M10-26C18-27 24-24 25-20C20-21 14-22 9-22Z", "#22304a", 2.2) + p("M1-38L9-36L8-29L1-30Z", "#edbf45", 1.8))) +
    g("k-arm", limb("M13-2L25 8", col, 7) + e(27, 9, 4.6, "#f0c9a0", 2));
};
/* the flag pole of a Momentum card, its corner at 0, 0; h = height of the card */
function vlpole(c, h) { drr(c, -5, -9, 9, h + 20, 4); c.fillStyle = "#a4703f"; c.fill(); c.lineWidth = 3; c.strokeStyle = BA.o; c.stroke(); sfil(c, "M-3-6H-0.6V" + (h + 8) + "H-3Z", "#d9a066", 0); eoval(c, -0.5, -11, 8, 8, BA.o); eoval(c, -0.5, -11, 5.8, 5.8, "#ffd257"); eoval(c, -2.4, -13, 2, 1.7, "#fff6d0"); [16, h - 18].forEach(function (y) { drr(c, -7, y, 15, 7, 2); c.fillStyle = "#e8eef2"; c.fill(); c.lineWidth = 2.2; c.stroke(); }); }
/* the cloth of such a card (deal-kit.js) in upright strips, words and all, drawn in the frame of the card. e(u) = how far a strip is unfolded, y(u) = how far it is lifted, u = 0 at the pole to 1 at the tail, x0 = where the cloth begins, sh = strength of its folds. At e = 1 and y = 0 it is exactly the still card */
function vlcloth(c, G, i, q) {
  var k = G.k[i], M = SKM, p = dpic(k, G.K), z = p.width / (k.w + 2 * M), x0 = q.x0 || 4, W = k.w + 20 - x0, n = 18, d = W / n, x = x0, y = q.y(0), j, X, Y, H = k.h + 2 * M;
  for (j = 0; j < n; j++) {
    var u = (j + 1) / n, e = q.e(u), f = (Y = q.y(u)) - y, r = d * e; X = x + r; if (r > 0.3) { var L = Math.min(d + 0.7, k.w + M - x0 - d * j), sx = (x0 + d * j + M) * z, a = Math.max(-0.5, Math.min(0.5, (f / d) * (q.sh || 0.5))); c.save(); c.transform(r / d, f / d, 0, 1, x, y);
      c.drawImage(p, sx, 0, L * z, p.height, 0, -M, L, H); if (a < 0) a *= 0.4; if (Math.abs(a) > 0.03) { c.globalAlpha *= Math.abs(a); c.drawImage(dtint(k, G.K, a > 0 ? "#06263f" : "#e8f7ff"), sx, 0, L * z, p.height, 0, -M, L, H); } c.restore(); } x = X; y = Y;
  }
}
