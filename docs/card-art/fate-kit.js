/* ===== Fate: time itself breaks. No clock, no helper: the picture tears, slips into strips and jumps.
   A card has tear: [[from, to, how strong] ...]; ftcard adds it all: ftstrips = the strips of the whole picture at a moment (they jump 14 times a second), the ground, the effects and every figure with cast option gl are cut along them.
   ftpieces(strips, F, z, H) = the pieces of a figure, ftstill = the still sign: the figure stays cut, ftcut = the same for something drawn on the canvas, ftghost = its flat pink and blue copies.
   ftrift = a tear in the air through which something else shows, ftdie = a real die that turns, ftface = a card with one of six pictures, ftborder = broken pieces along the border of a space, fttint = the ground as another world (painted once), ftdrop = dice that fall, change and land. ===== */
var FT = { p: "#ff3f9a", b: "#3fe0ff", d: "#1d1830", w: "#fff6fb" }, FTC = {}, FTT = null;
function ftq(t) { return Math.floor(t * 14); }
function ftamp(C, t) { var a = 0; (C.tear || []).forEach(function (w) { if (t >= w[0] && t < w[1]) a = Math.max(a, w[2]); }); return a; }
/* n strips over the height of B; about every third one stays where it is */
function ftstrips(B, f, amp, n) { var o = [], y = B[1], i, h = B[3] / (n || 7); for (i = 0; i < (n || 7); i++) { var e = i === (n || 7) - 1 ? B[1] + B[3] : B[1] + h * (i + 1) + (KIT.rnd(f * 3 + i) - 0.5) * h * 0.8, r = KIT.rnd(f * 7 + i * 5 + 1); o.push([y, e, r < 0.34 ? 0 : (r - 0.67) * 3 * 34 * amp]); y = e; } return o; }
function ftpieces(L, F, z, H) { var a = F.y - (H || 98) * z, b = F.y + 6, o = L.filter(function (s) { return s[1] > a && s[0] < b; }).map(function (s) { return s.slice(); }); if (!o.length) return null; while (o.length > 4) { o[o.length - 2][1] = o[o.length - 1][1]; o.pop(); } o[0][0] -= 400; o[o.length - 1][1] += 400; return o; }
function ftstill(F, z, i, k, H) { var h = (H || 90) * z, y = F.y - h, w = (k === undefined ? 1 : k) * 9, s = i % 2 ? -1 : 1; return [[y - 400, y + h * 0.36, w * s], [y + h * 0.36, y + h * 0.66, -w * 0.9 * s], [y + h * 0.66, F.y + 400, w * 0.35 * s]]; }
/* something on the canvas between y0 and y1 in n strips, a = how far they slip; o(i) = see-through of a strip */
function ftcut(c, y0, y1, n, f, a, fn, o) { if (a <= 0 && !o) return fn(c); for (var i = 0, h = (y1 - y0) / n; i < n; i++) { var q = o ? o(i) : 1; if (q <= 0) continue; c.save(); c.globalAlpha *= q; c.beginPath(); c.rect(-4000, i ? y0 + h * i : y0 - 400, 8000, i === 0 ? h + 400 : i === n - 1 ? h + 400 : h + 0.4); c.clip(); c.translate((KIT.rnd(f * 5 + i * 3) - 0.5) * 2 * a, 0); fn(c); c.restore(); } }
/* the whole canvas slips along the strips; ground: what is already drawn lies on it */
function ftwarp(c, L, C, ground) {
  var v = c.canvas, w = v.width, h = v.height, k = w / C.B[2]; if (!FTT) FTT = document.createElement("canvas"); if (FTT.width !== w || FTT.height !== h) { FTT.width = w; FTT.height = h; }
  if (ground) { c.save(); c.globalCompositeOperation = "destination-over"; c.drawImage(C.gr, C.B[0], C.B[1], C.B[2], C.B[3]); c.restore(); }
  var g = FTT.getContext("2d"); g.globalCompositeOperation = "copy"; g.drawImage(v, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  L.forEach(function (s) { if (!s[2]) return; var y = Math.round((s[0] - C.B[1]) * k), e = Math.round((s[1] - C.B[1]) * k), x = Math.round(s[2] * k); if (ground) { c.fillStyle = FT.d; c.fillRect(0, y, w, e - y); } else c.clearRect(0, y, w, e - y); c.drawImage(FTT, 0, y, w, e - y, x, y, w, e - y); }); c.restore();
}
/* thick pink and blue edges where two strips slip apart */
function ftedges(c, L, B, f, a) { c.save(); c.globalAlpha *= Math.min(1, a * 1.3); L.forEach(function (s, i) { if (Math.abs(s[2]) < 7) return; var x = B[0] + B[2] * KIT.rnd(f + i * 11) * 0.7, w = B[2] * (0.16 + 0.32 * KIT.rnd(f * 2 + i)), h = 4.5 + 3 * a; c.fillStyle = i % 2 ? FT.p : FT.b; c.fillRect(x, s[0] - h / 2, w, h); c.fillStyle = i % 2 ? FT.b : FT.p; c.fillRect(x + w * 0.35, s[0] + h / 2, w * 0.8, h * 0.6); }); c.restore(); }
/* gives a card its tears */
function ftcard(C) {
  var at = C.at, bk = C.bk, fx = C.fx, L = function (me, t) { var a = ftamp(me, t); return a > 0 ? ftstrips(me.B, ftq(t) + 3, a, me.ns) : null; };
  C.at = function (t, v) { var me = this, R = at.call(this, t, v), Q = L(this, t); if (Q) R.forEach(function (F, i) { var a = me.cast[i]; if (F.gl || F.h || !(a[3] || {}).gl) return; F.gl = ftpieces(Q, F, AZ[a[2]], a[4]); }); return R; };
  C.bk = function (c, t, v) { if (bk) bk.call(this, c, t, v); var Q = L(this, t); if (Q) { c.globalAlpha = 1; ftwarp(c, Q, this, 1); } };
  C.fx = function (c, t, v) { if (fx) fx.call(this, c, t, v); var Q = L(this, t); c.globalAlpha = 1; if (Q) { ftwarp(c, Q, this); ftedges(c, Q, this.B, ftq(t), ftamp(this, t)); } };
  return C;
}
/* a tear in the air: a jagged gap round x, y, w and h = half its size, u = how far it is open; fn draws what shows inside (0, 0 = its middle) */
function ftpath(w, h, u, s) { var P = [], i, n = 9; for (i = 0; i <= n; i++) P.push([-w + (2 * w * i) / n, -h * u * Math.pow(Math.abs(Math.sin((3.1416 * i) / n)), 0.55) * (i % 2 ? 1.05 : 0.74 + 0.2 * KIT.rnd(s + i))]); for (i = n - 1; i > 0; i--) P.push([-w + (2 * w * i) / n + 5, h * u * Math.pow(Math.abs(Math.sin((3.1416 * i) / n)), 0.55) * (i % 2 ? 0.76 + 0.2 * KIT.rnd(s + i + 20) : 1.05)]); return new Path2D("M" + P.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L") + "Z"); }
function ftrift(c, x, y, w, h, u, s, fn, r) { if (u <= 0.02) return; var p = ftpath(w * (0.55 + 0.45 * u), h, u, s || 0); c.save(); c.translate(x, y); if (r) c.rotate(r); c.lineJoin = "miter"; [[-6, -2, FT.p], [6, 2, FT.b]].forEach(function (q) { c.save(); c.translate(q[0], q[1]); c.fillStyle = q[2]; c.strokeStyle = q[2]; c.lineWidth = 7; c.stroke(p); c.fill(p); c.restore(); }); c.fillStyle = FT.d; c.fill(p); c.strokeStyle = BA.o; c.lineWidth = 6; c.stroke(p); c.save(); c.clip(p); if (r) c.rotate(-r); if (fn) fn(c); c.restore(); c.restore(); }
/* one flat colour behind a thing: fn(c, colour) draws its outline filled */
function ftghost(c, a, fn) { if (a <= 0) return; [[-6, FT.p], [6, FT.b]].forEach(function (q) { c.save(); c.globalAlpha *= Math.min(1, a); c.translate(q[0] * Math.min(1.4, 0.5 + a), 0); fn(c, q[1]); c.restore(); }); }
/* a die: r = half an edge, ya / pi = turned and tilted, N = its six numbers (front, right, top, back, left, bottom), col = colour or a flat colour with flat */
var FTF = [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]]];
function ftdie(c, x, y, r, ya, pi, N, col, flat) {
  var ca = Math.cos(ya), sa = Math.sin(ya), cp = Math.cos(pi), sp = Math.sin(pi), R = function (v) { var X = v[0] * ca + v[2] * sa, Z = -v[0] * sa + v[2] * ca, Y = v[1]; return [X, Y * cp + Z * sp, Z * cp - Y * sp]; };
  c.save(); c.translate(x, y); c.lineJoin = "round";
  FTF.forEach(function (f, i) {
    var n = R(f[0]); if (n[2] <= 0.02) return; var a = R(f[1]), b = R(f[2]); c.save(); c.transform(a[0] * r, a[1] * r, b[0] * r, b[1] * r, n[0] * r, n[1] * r); c.beginPath(); c.rect(-1, -1, 2, 2); c.fillStyle = flat || col; c.fill();
    if (!flat) { var l = 0.2 + n[2] * 0.5 - n[1] * 0.45; c.fillStyle = l > 0.6 ? "rgba(255,255,255," + Math.min(0.42, (l - 0.6) * 0.8) + ")" : "rgba(22,10,46," + Math.min(0.5, (0.6 - l) * 0.9) + ")"; c.fill(); c.font = "800 1.55px Alegreya Sans,system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 0.26; c.strokeStyle = BA.o; c.strokeText(N[i], 0, 0.08); c.fillStyle = "#fff"; c.fillText(N[i], 0, 0.08); }
    c.restore(); c.save(); c.transform(a[0] * r, a[1] * r, b[0] * r, b[1] * r, n[0] * r, n[1] * r); c.beginPath(); c.rect(-1, -1, 2, 2); c.restore(); c.lineWidth = flat ? 5 : 3.6; c.strokeStyle = flat || BA.o; c.stroke();
  }); c.restore(); c.textBaseline = "alphabetic";
}
/* a die that is broken by g: ghosts and strips */
function ftdieg(c, x, y, r, ya, pi, N, col, g, f) { ftghost(c, g, function (c, k) { ftdie(c, x, y, r, ya, pi, N, col, k); }); ftcut(c, y - r * 1.75, y + r * 1.75, 4, f, 15 * g * (r / 20), function (c) { ftdie(c, x, y, r, ya, pi, N, col); }); }
/* dice that fall at T and show n0, break from G to G + 0.75 and land on n1; gone at end */
function ftdrop(c, t, o) {
  var u = KIT.seg(t, o.T, o.T + 0.3), a = 1 - KIT.seg(t, o.end, o.end + 0.25), g = abump(t, o.G, o.G + 0.08, o.G + 0.62, o.G + 0.78); if (u <= 0 || a <= 0) return;
  var y = o.y - 90 * (1 - u) * (1 - u) - 16 * Math.abs(Math.sin(KIT.seg(t, o.T + 0.24, o.T + 0.5) * 3.1416)) * (1 - KIT.seg(t, o.T + 0.24, o.T + 0.5)), w = 1 - KIT.ez(KIT.seg(t, o.T, o.T + 0.42)), f = ftq(t) + (o.i || 0) * 5, late = t >= o.G + 0.66, n = g > 0.3 && !late ? 1 + Math.floor(KIT.rnd(f) * 6) : late ? o.n1 : o.n0, pop = abump(t, o.G + 0.68, o.G + 0.78, o.G + 0.84, o.G + 1), ya = 0.62 + w * 7 + (g > 0.3 && !late ? Math.floor(KIT.rnd(f + 2) * 4) * 1.5708 : 0), N = o.all ? [n, n, n, n, n, n] : [n, (n % 6) + 1, ((n + 2) % 6) + 1, 7 - n, ((n + 1) % 6) + 1, 3]; c.save(); c.globalAlpha *= a; var r = o.r * (0.6 + 0.4 * u + 0.18 * pop); if (pop > 0) fglow(c, o.x, y, r * 3, late && o.n1 > 3 ? "255,230,150" : "255,90,170", 0.7 * pop); ftdieg(c, o.x, y, r, 0.42 + (ya - 0.62), 0.42, N, o.col, g, f); c.restore();
}
/* a card: k = its picture 0 to 5, or back: 1; g = broken, f = which moment */
var FTK = [["#ff5fb0", "M0-14L10 0L0 14L-10 0Z"], ["#f2b63e", "M0-15L4.4-5L15-4L7 3.4L9.4 14L0 8.4L-9.4 14L-7 3.4L-15-4L-4.4-5Z"], ["#e2583a", "M0-15C4-6 12-4 10 6C9 13 4 15 0 15C-6 15-11 11-10 4C-9-1-5-1-5-6C-2-5 0-9 0-15Z"], ["#5a6fe0", "M5-14C-8-13-13 3-4 11C1 15 8 14 11 10C1 11-3-4 5-14Z"], ["#3aa873", "M-12 10L-3 10L-3 1L-9 1L0-14L9 1L3 1L3 10L12 10L12 15L-12 15Z"], ["#29b7c9", "M-13-8H13V3C13 11 5 14 0 16C-5 14-13 11-13 3Z"]], FTR = "M-17-24H17C19-24 20-23 20-21V21C20 23 19 24 17 24H-17C-19 24-20 23-20 21V-21C-20-23-19-24-17-24Z";
function ftface(c, x, y, z, r, k, X) {
  X = X || {}; var a = X.a === undefined ? 1 : X.a, g = X.g || 0, s = X.s === undefined ? 1 : Math.max(0.06, Math.abs(X.s)), K = FTK[((k % 6) + 6) % 6]; if (a <= 0 || z <= 0.02) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(r / 57.3); c.scale(z * s, z);
  ftghost(c, g, function (c, q) { sfil(c, FTR, q, 0); }); if (X.glow) fglow(c, 0, 0, 52, "255,214,240", X.glow);
  ftcut(c, -26, 26, 4, X.f || 0, 13 * g, function (c) { sfil(c, FTR, X.back ? "#3a2b63" : "#f8efe0", 3.6); if (X.back) { sfil(c, "M-13-17H13V17H-13Z", "#5a4596", 2.2); sfil(c, "M0-13L9 0L0 13L-9 0Z", "#ff5fb0", 2.2); } else { sfil(c, "M-14.5-18.5H14.5V18.5H-14.5Z", K[0], 2); sfil(c, K[1], "#fff8ea", 2.4); } }); c.restore();
}
/* broken pieces along the border of a space, still. u = how far they are out */
function ftborder(c, n, u, col, f) { if (u <= 0) return; var P = (CMAP.cells[n].d.match(/-?[\d.]+/g) || []).map(Number), Q = [], i, m = CMAP.cells[n].p; for (i = 0; i + 1 < P.length; i += 2) Q.push([P[i] * CK, P[i + 1] * CK]); var k = 0; Q.forEach(function (a, i) { var b = Q[(i + 1) % Q.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 26) return; var N = Math.max(1, Math.round(L / 46)), j; for (j = 0; j < N; j++) { var p = mix2(a, b, (j + 0.12) / N), e = mix2(a, b, (j + 0.88) / N), s = k++ % 2 ? 1 : -1, x = (b[0] - a[0]) / L, y = (b[1] - a[1]) / L, o = (k % 3 ? 7 : 3) * u * s, nx = -y * o, ny = x * o; [[-4, FT.p, 9], [4, FT.b, 9], [0, BA.o, 13], [0, col, 7.5]].forEach(function (q, z) { KIT.trail(c, [[p[0] + nx + q[0] * u, p[1] + ny + (z < 2 ? q[0] * 0.8 : 0)], [e[0] + nx + q[0] * u, e[1] + ny + (z < 2 ? q[0] * 0.8 : 0)]], q[1], q[2]); }); } }); }
/* the ground as another world: 0 snow, 1 lava, 2 night, 3 washed out. Painted once for each card and size */
function fttint(c, C, k, a) {
  if (a <= 0 || !C.gr) return; var w = C.gr.width, h = C.gr.height, id = C.id + w; if (FTC.id !== id) { FTC = { id: id }; } if (!FTC[k]) {
    var v = (FTC[k] = document.createElement("canvas")), i; v.width = w; v.height = h; var g = v.getContext("2d"), z = w / C.B[2]; g.drawImage(C.gr, 0, 0); g.globalCompositeOperation = "saturation"; g.fillStyle = "#808080"; g.fillRect(0, 0, w, h); g.globalCompositeOperation = k === 0 ? "screen" : "multiply"; g.fillStyle = ["#8fb0d8", "#6a2f2a", "#3b3f8f", "#d9c6e6"][k]; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over"; g.setTransform(z, 0, 0, z, -C.B[0] * z, -C.B[1] * z); g.lineJoin = g.lineCap = "round";
    for (i = 0; i < 9 && k < 3; i++) { var x = C.B[0] + C.B[2] * ((i * 0.618 + 0.07) % 1), y = C.B[1] + C.B[3] * ((i * 0.37 + 0.12) % 1), q = 26 + 22 * KIT.rnd(i); if (k === 0) { [[3.4, "#8daed4"], [0, "#ffffff"]].forEach(function (e) { var w = q * 1.7 + e[0], H = q * 0.62 + e[0]; sfil(g, "M" + (x - w) + " " + (y + e[0]) + "C" + (x - w * 0.5) + " " + (y - H * 0.5) + " " + (x - w * 0.35) + " " + (y - H) + " " + x + " " + (y - H) + "C" + (x + w * 0.3) + " " + (y - H) + " " + (x + w * 0.4) + " " + (y - H * 0.35) + " " + (x + w) + " " + (y + e[0]) + "Z", e[1], 0); }); sfil(g, "M" + (x + q * 0.1) + " " + (y - q * 0.5) + "C" + (x + q * 0.5) + " " + (y - q * 0.45) + " " + (x + q * 0.6) + " " + (y - q * 0.1) + " " + (x + q * 1.5) + " " + (y - 1) + "H" + (x + q * 0.3) + "Z", "#c3d8f0", 0); } else if (k === 1) { var P = [[x - q, y], [x - q * 0.4, y - 9], [x + q * 0.2, y + 6], [x + q, y - 5]]; KIT.trail(g, P, "#3a0f0c", 15); KIT.trail(g, P, "#ff6a1f", 9); KIT.trail(g, P, "#ffd65a", 3.5); } else { fglow(g, x, y, 24, "170,190,255", 0.8); sfil(g, "M" + x + " " + (y - 13) + "L" + (x + 4) + " " + (y - 4) + "L" + (x + 13) + " " + y + "L" + (x + 4) + " " + (y + 4) + "L" + x + " " + (y + 13) + "L" + (x - 4) + " " + (y + 4) + "L" + (x - 13) + " " + y + "L" + (x - 4) + " " + (y - 4) + "Z", "#e6ecff", 0); } }
  }
  c.save(); c.globalAlpha *= a; c.drawImage(FTC[k], C.B[0], C.B[1], C.B[2], C.B[3]); c.restore();
}
/* the enemy capital in its own style */
ABART.ftcape = function (col) { var o = CASTLE.s; CASTLE.s = "blood"; var m = unitArt("cap1", col); CASTLE.s = o; return m; };
