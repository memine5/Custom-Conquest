/* ===== Stone: little stone golems and what they build with. Coordinates are map units x CK, like all card scenes ===== */
var STO = "#aaa598", STD2 = "#7d786f", STH = "#d3cec2", SWO = "#a4703f", SWD = "#74492a", SIR = "#8e98a4";
function sfil(c, d, f, w) { var p = typeof d === "string" ? new Path2D(d) : d; c.fillStyle = f; c.fill(p); if (w !== 0) { c.lineJoin = "round"; c.lineWidth = w || 2.2; c.strokeStyle = BA.o; c.stroke(p); } }
/* a golem on its feet at x, y. p = {f side it looks to, s size, g how fast it runs 0 to 1, t time, i number, r lean, y lifted, a [far arm, near arm] 0 hanging, 90 forward, 180 up,
   tool hammer / spade / horn, face grump / wide, sit squashed 0 to 1, o see-through}; stone body, belt in the owner's colour */
function sgol(c, x, y, o, p) {
  p = p || {}; var al = p.o === undefined ? 1 : p.o, s = p.s === undefined ? 1 : p.s, g = p.g || 0, w = Math.sin((p.t || 0) * 21 + (p.i || 0) * 2.1) * g, a = p.a || [16 + 42 * w, 16 - 42 * w]; if (al <= 0.02 || s <= 0.03) return;
  c.save(); c.globalAlpha *= al; c.translate(x, y); c.scale((p.f || 1) * s, s); eoval(c, 0, 0, 15, 4.4, "rgba(20,14,30,.3)"); c.translate(0, (p.y || 0) - Math.abs(w) * 4); c.rotate(((p.r || 0) * Math.PI) / 180 + w * 0.07 + 0.08 * g); if (p.sit) c.scale(1 + 0.3 * p.sit, 1 - 0.55 * p.sit);
  var arm = function (sx, A, col, tool) {
    var q = (A * Math.PI) / 180, hx = sx + 14 * Math.sin(q), hy = -25 + 14 * Math.cos(q);
    if (tool) { c.save(); c.translate(hx, hy); if (tool === "horn") { c.rotate(-0.35); sfil(c, "M-5-2C4-3 12-8 17-15L24-3C17-1 6 4-5 3Z", "#e3c078"); } else { c.rotate(Math.PI - q - 0.75); KIT.trail(c, [[0, 6], [0, -17]], BA.o, 5.4); KIT.trail(c, [[0, 6], [0, -17]], SWO, 2.8); sfil(c, tool === "hammer" ? "M-8-25H8V-14H-8Z" : "M-6-17H6V-26Q0-33-6-26Z", tool === "hammer" ? "#6e7682" : "#b7c0ca"); } c.restore(); }
    KIT.trail(c, [[sx, -25], [hx, hy]], BA.o, 11); KIT.trail(c, [[sx, -25], [hx, hy]], col, 7); c.save(); c.translate(hx, hy); c.rotate(-q); sfil(c, "M-6-4L5-5L7 4L2 7L-5 6Z", col); c.restore();
  };
  arm(-6, a[0], STD2);
  [[-5.4, w], [5.4, -w]].forEach(function (l) { c.save(); c.translate(l[0], -11); c.rotate(-l[1] * 0.75); sfil(c, "M-4.6-1H4.6L6 11H-5.4Z", l[0] < 0 ? STD2 : STO); c.restore(); });
  sfil(c, "M-12-8L-15-21L-9-31L9-32L15-22L12-8Z", STO); sfil(c, "M5-31L9-32L15-22L12-8H4L9-20Z", STD2, 0); sfil(c, "M-9-31L4-32L-2-28L-12-23Z", STH, 0); sfil(c, "M-13.8-17L14-18L12.8-11L-12.4-10Z", o, 1.8);
  sfil(c, "M-6-30L-9-39L-4-46L7-47L12-39L10-30Z", STO); sfil(c, "M7-47L12-39L10-30H6L8-39Z", STD2, 0); sfil(c, "M-4-46L5-47L-1-43L-8-39Z", STH, 0);
  sfil(c, "M-10-41C-10-50 9-53 11-43C6-46 4-42 1-44C-2-41-5-44-10-41Z", "#73954c", 1.8);
  sfil(c, "M-3-40H11V-35H-3Z", "#241c20", 0); [1, 8].forEach(function (e) { eoval(c, e, -37.5, p.face === "wide" ? 2.7 : 2, p.face === "wide" ? 3 : p.face === "grump" ? 1.3 : 2, "#ffe9a0"); });
  if (p.face === "grump") { sfil(c, "M4-34C9-37 15-33 16-28C11-30 8-29 4-31C0-29-3-30-7-28C-6-33-1-37 4-34Z", "#5e5a54", 1.8); KIT.trail(c, [[-3, -43], [3, -40.5]], BA.o, 2.4); KIT.trail(c, [[12, -43], [6, -40.5]], BA.o, 2.4); }
  arm(7, a[1], STO, p.tool); c.restore();
}
/* comes up out of the ground at a, goes back at b (0 = never) */
function sgup(t, a, b) { return akf(t, [a, 0, a + 0.13, 1.12, a + 0.2, 1]) * (b ? 1 - KIT.ez(KIT.seg(t, b, b + 0.18)) : 1); }
function sgdust(c, t, x, y, a, b) { cdust(c, t, a, x, y, 7, 17, 0.35); if (b) cdust(c, t, b + 0.08, x, y, 7, 17, 0.35); }
/* the arm of a hammering golem: a blow lands at t0, t0 + per, ... */
function sham(t, t0, per) { var u = (((t - t0) / per) % 1 + 1) % 1; return u < 0.12 ? 62 : u < 0.72 ? 62 + 108 * KIT.ez((u - 0.12) / 0.6) : 170 - 108 * KIT.ez((u - 0.72) / 0.28); }
/* runs from a to b: [x, y, how fast, side] */
function sgrun(t, a, b, t0, t1) { var u = KIT.seg(t, t0, t1), q = mix2(a, b, u * u * (3 - 2 * u)); return { x: q[0], y: q[1], g: Math.min(KIT.seg(t, t0, t0 + 0.08), 1 - KIT.seg(t, t1 - 0.08, t1)), f: b[0] < a[0] ? -1 : 1 }; }
/* a stone block standing on x, y: w wide, d deep, h high */
function sblk(c, x, y, w, d, h, T, S) { boxDraw(c, [[x - w / 2, y - d / 2], [x + w / 2, y - d / 2], [x + w / 2, y + d / 2], [x - w / 2, y + d / 2]], 0, h, T || STONE[0], S || STONE[1], 2.4); }
/* a drawing of the map kit (IT) at a place of the scene */
function smap(c, x, y, z, fn) { c.save(); c.translate(x, y); c.scale(CK * z, CK * z); c.lineJoin = c.lineCap = "round"; fn(c); c.restore(); }
function ssign(c, x, y, o, hp, u) { if (u <= 0.02) return; smap(c, x, y, 0.86 * u, function (c) { IT.hpsign.f(c, o, hp); }); }
/* a wooden crane: mast at x, y, hook over X, hanging down to Y; up = how far it has been raised */
function scrane(c, x, y, o, X, Y, z, load) {
  z = z || 1; var H = 92 * z, ty = y - H - 6 * z, L = function (a, b, w) { KIT.trail(c, [a, b], BA.o, w + 3.6); KIT.trail(c, [a, b], w > 6 ? SWO : SWD, w); };
  eoval(c, x, y, 24 * z, 7 * z, "rgba(20,14,30,.3)"); L([x - 17 * z, y], [x, y - 40 * z], 5 * z); L([x + 17 * z, y], [x, y - 40 * z], 5 * z); L([x, y + 2 * z], [x, y - H], 7 * z); L([x, y - H * 0.62], [x + (X - x) * 0.6, ty + (y - H * 0.92 - ty) * 0.4], 4.5 * z); L([x - (X < x ? -1 : 1) * 15 * z, y - H * 0.9], [X, ty], 7 * z);
  if (load) load(c, X, Y); KIT.trail(c, [[X, ty], [X, Y]], BA.o, 4.2); KIT.trail(c, [[X, ty], [X, Y]], "#e8d3a0", 2);
  [[x, y - 13 * z, 10 * z]].forEach(function (q) { eoval(c, q[0], q[1], q[2] + 1.5, q[2] + 1.5, BA.o); eoval(c, q[0], q[1], q[2], q[2], SWO); eoval(c, q[0], q[1], q[2] * 0.4, q[2] * 0.4, BA.o); }); eoval(c, X, ty, 5 * z, 5 * z, BA.o); eoval(c, X, ty, 3 * z, 3 * z, SIR);
  c.save(); c.translate(x, y - H); c.scale(z, z); sfil(c, "M0 0V-16L17-10L0-4Z", o); c.restore();
}
/* a Fortification in parts: d = how high above its place [back towers, keep, front towers], g = gate open 0 to 1, b = long banners 0 to 1 */
function sfort(c, x, y, z, o, d, g, b, fl) {
  d = d || [0, 0, 0]; g = g || 0; smap(c, x, y, z, function (c) {
    var off = function (h, fn) { if (h > 60) return; c.save(); c.translate(0, -h); fn(); c.restore(); }; MS(c, 14.5);
    off(d[0], function () { [[-9, -6.5], [9, -6.5]].forEach(function (p) { towerDraw(c, p[0], p[1], 3.8, 11, o, 6.5); }); });
    off(d[1], function () {
      boxDraw(c, [[-9, -7], [9, -7], [9, 0], [-9, 0]], 0, 8.6, "#8d877e", STONE[1]); if (fl !== 0) { c.beginPath(); c.moveTo(0, -8.4); c.lineTo(0, -25); c.strokeStyle = MAPINK; c.lineWidth = 1.7; c.stroke(); MP(c, "M.4-25L10-21.8L.4-18.4Z", o, 1.3); }
      MP(c, "M-3.1-.2V-3.6A3.1 3.1 0 0 1 3.1-3.6V-.2Z", g > 0 ? mapMix("#2b2118", "#ffd86a", g) : "#2b2118", 1.2); if (g > 0) [-1, 1].forEach(function (s) { c.save(); c.translate(s * 3.1, 0); c.scale(-s * (1 - 1.35 * g), 1); MP(c, "M0-.2V-4.4L3-6.2V-.2Z", SWO, 1); c.restore(); });
      [-6, 6].forEach(function (x) { MP(c, "M" + (x - 1.4) + "-7.2h2.8v4.4l-1.4-1.3l-1.4 1.3Z", o, 1); });
    });
    off(d[2], function () { [[-9, 0.6], [9, 0.6]].forEach(function (p) { towerDraw(c, p[0], p[1], 3.8, 11, o, 6.5); if (b > 0.03) { var l = 9 * b; MP(c, "M" + (p[0] - 2) + "-9.6h4v" + l + "l-2-1.8l-2 1.8Z", o, 1); MP(c, "M" + (p[0] - 0.7) + "-9h1.4v" + l * 0.6 + "h-1.4Z", "#fff3d6", 0); } }); });
  });
}
/* Walls: a straight piece between two corners a and b (map units), lifted by h; towers at its ends */
function sseg(c, a, b, o, h, t0, t1) { var x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, D = b[0] < a[0] ? [a, b] : [b, a]; h = h || 0; smap(c, x * CK, y * CK - h, 1, function (c) { IT.wallpiece.f(c, o, [D[0][0] - x, D[0][1] - y]); }); }
function stow(c, a, o, h, roof) { smap(c, a[0] * CK, (a[1] + 0.4) * CK - (h || 0), 1, function (c) { IT.walltower.f(c, o, roof); }); }
/* the three towers of the sample Wall; in the game the card hands over those of the real one (SW) */
var SWALL = [[304.3, 246], [304.6, 292], [363, 289]];
var SW0 = SWALL;
function swall(c, o, h, W) { var SWALL = W || SW0; h = h || [0, 0, 0, 0, 0]; if (h[0] < 200) stow(c, SWALL[0], o, h[0], 1); if (h[1] < 200) sseg(c, SWALL[0], SWALL[1], o, h[1]); if (h[3] < 200) sseg(c, SWALL[1], SWALL[2], o, h[3]); if (h[4] < 200) stow(c, SWALL[2], o, h[4], 1); if (h[2] < 200) stow(c, SWALL[1], o, h[2]); }
/* a way of the map kit that grows: u = how much of it is there */
var SWAY = {}, SSEA = {};
function sway(c, k, L, o, u) {
  var id = k + L.join() + (CMAP.id || ""), K = SWAY[id] || (SWAY[id] = wayCurve(L.map(function (n) { return CMAP.cells[n].p; }), 3.5)), n = Math.round(K.length * u), W = { sea: function (x, y) { var i = x.toFixed(1) + "|" + y.toFixed(1) + (CMAP.id || ""); if (SSEA[i] === undefined) { var x2 = document.createElement("canvas").getContext("2d"); SSEA[i] = !CMAP.cells.some(function (q) { return !q.s && x2.isPointInPath(new Path2D(q.d), x, y); }); } return SSEA[i]; } };
  if (n > 3) smap(c, 0, 0, 1, function (c) { wayPaint(c, [{ k: k, K: K.slice(0, n), o: o }], W); }); var q = K[Math.min(K.length - 1, n)]; return [q[0] * CK, q[1] * CK, q[2]];
}
/* eyes that light up */
function seyes(c, p, z, a, f) { if (a <= 0.02) return; f = f || 1; var G = c.createRadialGradient(p[0], p[1], 1, p[0], p[1], 21 * z); G.addColorStop(0, "rgba(255,226,130,.9)"); G.addColorStop(1, "rgba(255,190,60,0)"); c.globalAlpha = a; c.fillStyle = G; c.fillRect(p[0] - 22 * z, p[1] - 22 * z, 44 * z, 44 * z); [-5, 5].forEach(function (x) { eoval(c, p[0] + (x + 1.5 * f) * z, p[1], 3.4 * z, 3.2 * z, "#fffbe6"); }); c.globalAlpha = 1; }
/* an iron spike from a to b */
function sspike(c, a, b, w, col) { var L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / L) * w, ny = ((b[0] - a[0]) / L) * w; c.beginPath(); c.moveTo(a[0] - nx, a[1] - ny); c.lineTo(b[0], b[1]); c.lineTo(a[0] + nx, a[1] + ny); c.closePath(); c.fillStyle = col || SIR; c.fill(); c.lineWidth = 2.2; c.lineJoin = "round"; c.strokeStyle = BA.o; c.stroke(); KIT.trail(c, [mix2([a[0] - nx * 0.4, a[1] - ny * 0.4], b, 0.12), mix2(a, b, 0.6)], "#fff6dc", 1.6); }
function sbag(c, x, y, z) { c.save(); c.translate(x, y); c.scale(z, z); sfil(c, "M-5-9C-14-2-13 9 0 9C13 9 14-2 5-9L8-14H-8Z", "#b98a4e"); KIT.trail(c, [[-6, -8.5], [6, -8.5]], "#5d3d1e", 2.8); eoval(c, 0, 1, 4.6, 4.6, "#f2bf3e"); c.restore(); }
function srocks(c, t, t0, x, y, n, sp, dur) { ebitsAt(c, t, t0, x, y, n, sp, dur, function (i) { cstone(c, 4 + (i % 3) * 2, [STO, STD2, STH][i % 3]); }); }
