/* ===== Smoke: living darkness. The shadows of your units come loose, stand up with pale slit eyes and do the work; quiet, then sudden ===== */
var KSM;
(function () {
var SM = "#36264f", SM2 = "#241636", SML = "#6f5c97", SMP = "#f1e8ff", SIL = { nr: 1, sil: ["#3a2a54", "#1a1026"] }, SILC = { nr: 1, clip: 1, sil: ["#3a2a54", "#1a1026"] };
var OW = ["foot", "o", "s"], FO = ["foot", "e", "s"], CAP = ["cap1", "o", "c", { nr: 1 }], O = function () { return CARDS.smoke.own || "#7b6a9c"; };
var mz = function (x, y) { return [x * CK, y * CK]; }, S = KIT.seg, EZ = KIT.ez, up = function (t, a, b) { return EZ(S(t, a, b)); };
/* pale slit eyes that glow; a = how far they are open */
function meyes(c, p, z, a, f, g) { if (a <= 0.03) return; var G = c.createRadialGradient(p[0], p[1], 1, p[0], p[1], 17 * z); G.addColorStop(0, "rgba(214,190,255," + 0.6 * a + ")"); G.addColorStop(1, "rgba(214,190,255,0)"); c.fillStyle = G; c.fillRect(p[0] - 18 * z, p[1] - 18 * z, 36 * z, 36 * z); g = g || 5; [-1, 1].forEach(function (s) { c.save(); c.translate(p[0] + (s * g + 1.5 * (f || 1)) * z, p[1]); c.rotate(s * 0.32); c.scale(z, z * a); c.beginPath(); c.moveTo(-4.4, 0); c.quadraticCurveTo(0, -4, 4.4, 0); c.quadraticCurveTo(0, 2.6, -4.4, 0); c.fillStyle = SMP; c.fill(); c.restore(); }); }
/* a dark pool on the ground */
function mpool(c, x, y, rx, u, a) { if (u <= 0.02) return; c.globalAlpha *= a === undefined ? 1 : a; eoval(c, x, y, rx * u + 2, rx * 0.36 * u + 1.4, SM2); eoval(c, x, y - 0.6, rx * u, rx * 0.36 * u, SM); eoval(c, x - rx * 0.2 * u, y - rx * 0.08 * u, rx * 0.5 * u, rx * 0.1 * u, "#4b3870"); c.globalAlpha = 1; }
/* a shadow that has stood up: x, y = where it grows out of the ground; p = {u stood up 0 to 1, f side, s size, a [far arm, near arm] 0 hanging 90 forward 180 up, r lean, y lifted, t time, i number, eye, al} */
function mshad(c, x, y, p) {
  var u = p.u === undefined ? 1 : p.u, s = p.s || 1, w = Math.sin((p.t || 0) * 9 + (p.i || 0) * 2); if (u <= 0.03) return; c.save(); c.globalAlpha *= p.al === undefined ? 1 : p.al; if (!p.y) { c.save(); mpool(c, x, y, 17 * s, Math.min(1, u * 1.5)); c.restore(); }
  c.translate(x, y - (p.y || 0)); c.scale((p.f || 1) * s * (1.25 - 0.25 * u), s * u); c.rotate(((p.r || 0) * Math.PI) / 180);
  var a = p.a || [18, 24], arm = function (sx, A, col) { var q = (A * Math.PI) / 180, e = [sx + 13 * Math.sin(q * 0.8), -33 + 13 * Math.cos(q * 0.8)], h = [e[0] + 14 * Math.sin(q), e[1] + 14 * Math.cos(q)]; KIT.trail(c, [[sx, -33], e, h], SM2, 8.4); KIT.trail(c, [[sx, -33], e, h], col, 5); [-0.5, 0, 0.5].forEach(function (d) { var F = [h[0] + 8 * Math.sin(q + d), h[1] + 8 * Math.cos(q + d)]; KIT.trail(c, [h, F], SM2, 5); KIT.trail(c, [h, F], col, 2.4); }); return h; };
  arm(-6, a[0], SM);
  sfil(c, "M-9-36C-13-24-15-12-17 0L-11-4L-6 " + (3 + w).toFixed(1) + "L-1-4L5 " + (3 - w).toFixed(1) + "L10-3L16 1C14-12 12-24 9-36C11-44 10-54 " + (3 - 2 * w).toFixed(1) + "-62C-6-57-12-46-9-36Z", SM, 2.6); sfil(c, "M9-36C11-44 10-54 3-62C5-52 5-44 2-35C2-22 6-10 10-3L16 1C14-12 12-24 9-36Z", SM2, 0); KIT.trail(c, [[-10, -16], [-7, -32], [-7, -44]], SML, 2.6);
  meyes(c, [2, -46], 1, p.eye === undefined ? 1 : p.eye, 1); p.h = arm(5, a[1], "#46335f"); c.restore(); c.globalAlpha = 1;
}
/* smoke of the new map over spaces, as its owner sees it, painted once for each set of spaces */
function mcov(C, c, L) {
  var k = L.join() + "|" + c.canvas.width + "|" + C.B[2]; C.cv = C.cv || {}; if (C.cv[k]) return C.cv[k]; var cv = document.createElement("canvas"), z = c.canvas.width / C.B[2], x; cv.width = c.canvas.width; cv.height = c.canvas.height; x = cv.getContext("2d"); x.setTransform(z * CK, 0, 0, z * CK, -C.B[0] * z, -C.B[1] * z); x.lineCap = x.lineJoin = "round";
  coverPaint(x, { cells: CMAP.cells.map(function (q, n) { return Object.assign({}, q, L.indexOf(n) >= 0 ? { smk: O(), see: 1 } : {}); }) }); return (C.cv[k] = cv);
}
/* the smoke fills the spaces step by step. G = [[spaces, start, length, from x, y in map units]]; every step lies over the ones before */
function msmoke(C, c, t, G) {
  var B = C.B, L = [], q = []; G.forEach(function (g) { L = L.concat(g[0]); if (t > g[1]) q.push([L.slice(), S(t, g[1], g[1] + g[2]), g]); }); var i0 = 0; q.forEach(function (z, i) { if (z[1] >= 1) i0 = i; });
  q.slice(i0).forEach(function (z) { var g = z[2], cv = mcov(C, c, z[0]); if (z[1] >= 1) { c.drawImage(cv, B[0], B[1], B[2], B[3]); return; } var u = EZ(z[1]); c.save(); c.beginPath(); (g[3] !== undefined ? [[g[3], g[4]]] : g[0].map(function (n) { return CMAP.cells[n].p; })).forEach(function (p) { c.moveTo(p[0] * CK + 160 * u, p[1] * CK); c.ellipse(p[0] * CK, p[1] * CK, 160 * u, 125 * u, 0, 0, 6.283); }); c.clip(); c.drawImage(cv, B[0], B[1], B[2], B[3]); c.restore(); });
  /* the clouds that boil up in front of it */
  G.forEach(function (g) { var v = S(t, g[1] - 0.12, g[1] + g[2] + 0.2); if (v <= 0 || v >= 1) return; g[0].forEach(function (n) { var p = CMAP.cells[n].p, Q = [], h = Math.pow(Math.sin(v * 3.14), 0.7); for (var i = 0; i < 9; i++) { var a = i * 0.785 + n, R = i === 8 ? 0 : 15 + 27 * v, k = 0.75 + 0.5 * KIT.rnd(i * 3 + n); Q.push([p[0] * CK + Math.cos(a) * R * 1.35, p[1] * CK + Math.sin(a) * R * 0.95 - 10 * v, 23 * k * h]); } Q.sort(function (x, y) { return x[1] - y[1]; }); mcloud(c, Q, 1 - S(v, 0.72, 1)); }); });
}
function mpuff(c, x, y, r, i, a) { if (r <= 1) return; c.globalAlpha = a === undefined ? 0.92 : a; eoval(c, x, y, r + 1.8, r + 1.8, "#1c1428"); eoval(c, x, y, r, r, "#50435f"); eoval(c, x - r * 0.22, y - r * 0.28, r * 0.66, r * 0.6, i % 2 ? "#7b6d92" : "#6b5d83"); c.globalAlpha = 1; }
/* many puffs that melt into one cloud: Q = [[x, y, r]] */
function mcloud(c, Q, a) { Q = Q.filter(function (q) { return q[2] > 1; }); if (!Q.length) return; c.save(); c.globalAlpha = a === undefined ? 1 : a; [["#1c1428", 2.2, 0], ["#50435f", 0, 0]].forEach(function (k) { Q.forEach(function (q) { eoval(c, q[0], q[1], q[2] + k[1], q[2] * 0.86 + k[1], k[0]); }); }); Q.forEach(function (q) { eoval(c, q[0] - q[2] * 0.12, q[1] - q[2] * 0.2, q[2] * 0.72, q[2] * 0.56, "#66587d"); }); Q.forEach(function (q, i) { if (i % 2) eoval(c, q[0] - q[2] * 0.2, q[1] - q[2] * 0.34, q[2] * 0.4, q[2] * 0.26, "#7f7099"); }); c.restore(); }
function mburst(c, t, t0, x, y, r, n, dur) { var v = S(t, t0, t0 + (dur || 0.45)), Q = []; if (v <= 0 || v >= 1) return; n = n || 7; for (var i = 0; i < n; i++) { var a = i * (6.283 / n) + x, R = r * EZ(v); Q.push([x + Math.cos(a) * R, y + Math.sin(a) * R * 0.6 - 10 * v, r * (0.4 + 0.2 * KIT.rnd(i + 5)) * (1 - v * v)]); } mcloud(c, Q, 1 - S(v, 0.6, 1)); }
/* a wisp of smoke that hangs below a floating figure: legs turned into smoke */
function mtail(c, x, y, z, t, i) { var w = Math.sin(t * 4 + i * 2) * 3; c.save(); c.translate(x, y); c.scale(z, z); sfil(c, "M-17-7C-19 2-12 7-13 14C-9 13-7 11-6 9C-6 16-3 20 " + (3 + w).toFixed(1) + " 25C3 19 5 14 8 10C10 12 12 13 15 12C12 7 19 1 17-7C8-12-8-12-17-7Z", "#50435f", 2.4); c.restore(); KIT.trail(c, [[x - 6 * z, y - 1 * z], [x - 3 * z, y + 7 * z], [x + 1 * z, y + 14 * z]], "#7f7099", 3); }
function mbat(c, x, y, z, w) { c.save(); c.translate(x, y); c.scale(z, z); var h = 9 * w; sfil(c, "M0-3C3-5 5-3 6 0C10 " + (-h).toFixed(1) + " 18 " + (-h - 4).toFixed(1) + " 25 " + (-h).toFixed(1) + "C20 " + (3 - h * 0.4).toFixed(1) + " 17 5 14 4C11 6 8 5 5 7L0 10L-5 7C-8 5-11 6-14 4C-17 5-20 " + (3 - h * 0.4).toFixed(1) + "-25 " + (-h).toFixed(1) + "C-18 " + (-h - 4).toFixed(1) + "-10 " + (-h).toFixed(1) + "-6 0C-5-3-3-5 0-3Z", SM, 2.2); [-2, 2].forEach(function (e) { eoval(c, e, 0, 1.3, 1.1, SMP); }); c.restore(); }
function mbomb(c, x, y, r, z, fuse, t) { c.save(); c.translate(x, y); c.rotate(r); c.scale(z, z); KIT.trail(c, [[5, -14], [9, -21], [15, -22]], BA.o, 4.4); KIT.trail(c, [[5, -14], [9, -21], [15, -22]], "#e8d3a0", 2.2); eoval(c, 0, 0, 15, 15, BA.o); eoval(c, 0, 0, 12.6, 12.6, "#4a3a66"); eoval(c, -4, -5, 5, 4, "#8d7bb4"); sfil(c, "M0-12L8-16L11-10L4-6Z", "#8e98a4", 2); if (fuse) { KIT.orb(c, 15, -22, 4 + 1.5 * Math.sin(t * 50), "#ffd86a"); } c.restore(); }
var L = [];
/* ---------- Shroud of Night ---------- */
L.push({
  id: "smoke-shroud-of-night", n: "Shroud of Night", k: 2, T: 2.5, hit: 1.15, b: [190, 64, 288, 216], R: [0, 1, 4, 5, 6, 12, 13, 14, 15, 26],
  w: "The shadows of houses, trees and units grow longer and longer over the whole region, until they touch and there is only darkness. Eyes blink in it. Then it rises as smoke. You can look through your own smoke; others can't.",
  cast: [CAP, OW, ["wizard", "o", "s"], OW], at: function () { return [[0, 0, 5], [14, 4, 0], [13, -4, 2], [6, 0, 2]].map(function (q) { return abf.apply(null, cp.apply(null, q).concat(1, {})); }); },
  bk: function (c, t) {
    var a = 1 - S(t, 1.55, 2.1), u = S(t, 0.15, 1.05); if (u <= 0 || a <= 0) return; c.save(); cpath(c, this.R); c.clip(); c.globalAlpha = a * 0.9; c.fillStyle = SM2; c.beginPath();
    this.R.forEach(function (n) { var p = CMAP.cells[n].p; [[-24, -14, 5], [18, -18, 6], [-20, 12, 6], [20, 12, 5], [0, -4, 7]].forEach(function (q, i) { var l = 86 * Math.pow(EZ(S(u, i * 0.07, 0.85 + i * 0.03)), 1.4), w = q[2] * (1 + 1.6 * u), x = (p[0] + q[0]) * CK, y = (p[1] + q[1] + 6) * CK; if (l < 1) return; c.moveTo(x - w, y); c.quadraticCurveTo(x + l * 0.5 - w, y + l * 0.2 + w * 1.6, x + l * 1.6, y + l * 0.62 + w); c.quadraticCurveTo(x + l * 1.75, y + l * 0.6, x + l * 1.6 + w * 0.4, y + l * 0.5 - w * 0.6); c.quadraticCurveTo(x + l * 0.6 + w, y + l * 0.1 - w, x + w, y - w * 0.6); c.closePath(); }); }); c.fill();
    c.globalAlpha = a * 0.92 * S(t, 0.8, 1.15); cpath(c, this.R); c.fill(); c.restore(); c.globalAlpha = 1;
  },
  fx: function (c, t) { var E = [[4, 4, 10], [5, 2, 8], [13, 12, -12], [12, 0, 6], [15, -4, 4], [1, 0, 6], [26, 2, 0]]; E.forEach(function (e, i) { var p = cp(e[0], e[1], e[2] - 6), T = 0.98 + (i % 4) * 0.07; meyes(c, p, 1.25, abump(t, T, T + 0.08, T + 0.4, T + 0.5) * (1 - abump(t, T + 0.17, T + 0.2, T + 0.21, T + 0.25)), i % 2 ? 1 : -1); }); },
  st: function (c, t) { if (t > 1.3) msmoke(this, c, t, [[this.R, 1.45, 0.6]]); },
});
/* ---------- Shadow Walk ---------- */
L.push({
  id: "smoke-shadow-walk", n: "Shadow Walk", k: 1, T: 1.9, hit: 0.95, b: [292, 142, 128, 96],
  w: "The legs of your units in the smoke turn into drifting smoke. They rise and float like ghosts, and hover that way for the turn.",
  E: [[-14, -1], [3, -7], [16, 3]], N: ["foot", "wizard", "foot"], cast: [["foot", "o", "s", { clip: 1, nr: 1 }], ["wizard", "o", "s", { clip: 1, nr: 1 }], ["foot", "o", "s", { clip: 1, nr: 1 }]],
  H: function (t, i) { return up(t, 0.35 + i * 0.12, 0.85 + i * 0.12); }, L2: function (t, i) { return this.H(t, i) * (22 + 2.5 * Math.sin(t * 4 + i * 1.6) * (1 - S(t, 1.6, 1.9))); },
  at: function (t) { var me = this; return this.E.map(function (e, i) { var p = cp(14, e[0], e[1]), u = me.H(t, i), h = me.L2(t, i); return abf(p[0], p[1] - h, i === 0 ? -1 : 1, { y: 15 * u, r: 5 * Math.sin(t * 4 + i) * u * (1 - S(t, 1.6, 1.9)) }); }); },
  bk: function (c, t) { var me = this; msmoke(this, c, 9, [[[14, 13], 0, 0.1]]); this.E.forEach(function (e, i) { var p = cp(14, e[0], e[1]); mpool(c, p[0], p[1] + 1, 21 - 7 * me.H(t, i), 1, 0.8); }); },
  fx: function (c, t) { this.E.forEach(function (e, i) { var p = cp(14, e[0], e[1]); mburst(c, t, 0.33 + i * 0.12, p[0], p[1] - 4, 25, 7); }); },
  st: function (c, t) { var me = this; this.E.forEach(function (e, i) { var p = cp(14, e[0], e[1]), u = me.H(t, i); if (u > 0.12) mtail(c, p[0], p[1] - me.L2(t, i), 0.72 * u, t, i); }); },
});
/* ---------- Night Wind ---------- */
L.push({
  id: "smoke-night-wind", n: "Night Wind", k: 1, T: 2.1, hit: 0.95, b: [272, 108, 160, 120],
  w: "A wide ribbon of dark wind with bats in it sweeps over the land. It gets under your flying units and pushes them up. A small swirl stays below them for the turn.",
  cast: [["airship", "o", "e"], ["dragon", "o", "s"]], U: [[5, 6, 6, 0.62], [14, 14, 10, 0.86]],
  H: function (t, i) { var T = this.U[i][3]; return akf(t, [T, 0, T + 0.3, 34, T + 0.55, 22, T + 0.8, 25]); },
  at: function (t) { var me = this; return this.U.map(function (q, i) { var p = cp(q[0], q[1], q[2]), g = abump(t, q[3], q[3] + 0.15, q[3] + 0.3, q[3] + 0.6), s = Math.sin(t * 20); return abf(p[0], p[1], 1, { y: -me.H(t, i) / (i ? AZ.s : AZ.e), x: 12 * g, r: -9 * g, k: i ? {} : { "k-prop": [t * 1500 * S(t, 0.5, 0.6), 0, 0], "k-hull": [6 * g + s * g, 0, -10] } }); }); },
  way: function (u) { return mz(262 + 190 * u, 194 + 23 * Math.sin((u - 0.385) * 6.8)); },
  bk: function (c, t) { var me = this; this.U.forEach(function (q, i) { var p = cp(q[0], q[1], q[2]), u = S(t, q[3], q[3] + 0.3), h = me.H(t, i); if (u <= 0) return; [0, 1, 2].forEach(function (j) { var y = p[1] - h * (0.12 + 0.36 * j), r = (10 + 9 * j) * (i ? 0.9 : 1.25), a0 = 0.6 + j * 1.9 + t * 7 * (1 - S(t, 1.5, 2.1)); [[SM2, 7], [j % 2 ? "#6f5c97" : "#8d7bb4", 4]].forEach(function (k) { c.beginPath(); c.ellipse(p[0], y, r, r * 0.34, 0, a0, a0 + 4.4 * u); c.strokeStyle = k[0]; c.lineWidth = k[1]; c.stroke(); }); }); }); },
  fx: function (c, t) {
    var me = this, h = S(t, 0.12, 1.2) * 1.5, i, j; if (h > 0 && h < 1.5) { [[-13, 13, 0], [0, 19, 0.06], [15, 11, 0.12]].forEach(function (b, k) { var A = []; for (j = 0; j <= 16; j++) { var u = h - b[2] - 0.5 + (j / 16) * 0.5; if (u < -0.05 || u > 1.1) continue; var p = me.way(u); A.push([p[0], p[1] + b[0] + 4 * Math.sin(u * 14 + k)]); } if (A.length > 1) { [[SM2, 4], [k === 1 ? "#50435f" : SM, 0]].forEach(function (q) { for (j = 1; j < A.length; j++) KIT.trail(c, [A[j - 1], A[j]], q[0], b[1] * Math.sin((3.14 * (j + 0.5)) / (A.length + 0.5)) + 1 + q[1]); }); KIT.trail(c, A.slice(3, -2).map(function (p) { return [p[0], p[1] - b[1] * 0.2]; }), SML, 2.6); c.globalAlpha = 1; } });
      for (i = 0; i < 6; i++) { var u = h - 0.04 - i * 0.09; if (u < 0 || u > 1.08) continue; var p = me.way(u); mbat(c, p[0], p[1] - 14 + 30 * ((i * 0.37) % 1), 0.75 + 0.3 * KIT.rnd(i), Math.sin(t * 30 + i * 2)); } }
  },
});
/* ---------- Vanish ---------- */
L.push({
  id: "smoke-vanish", n: "Vanish", k: 1, T: 2, hit: 0.8, b: [292, 142, 128, 96], bare: [14], vs: ["You and your allies", "Everyone else"],
  w: ["Their own shadows reach up, wrap around them and pull them flat into the ground. For you and your allies, dark outlines with pale eyes stay behind.", "Everyone else sees them pulled into the ground, a last pair of eyes that closes, and then an empty space."],
  E: [[-15, 0], [3, -7], [16, 4]], N: ["foot", "wizard", "foot"], cast: ["foot", "wizard", "foot"].map(function (i) { return [i, "o", "s"]; }).concat(["foot", "wizard", "foot"].map(function (i) { return [i, "o", "s", SIL]; })),
  at: function (t, v) { var me = this, P = this.E.map(function (e) { return cp(14, e[0], e[1]); }); return P.map(function (p, i) { var u = up(t, 0.72 + i * 0.1, 1.05 + i * 0.1), s = Math.sin(t * 40) * abump(t, 0.45 + i * 0.1, 0.52 + i * 0.1, 0.7 + i * 0.1, 0.8 + i * 0.1); return abf(p[0], p[1], 1, { x: 2.6 * s, sy: 1 - 0.95 * u, sx: 1 + 0.35 * u, o: 1 - S(u, 0.75, 1) }, { r: 1 - u }); }).concat(P.map(function (p, i) { var u = v ? 0 : up(t, 1.28 + i * 0.08, 1.6 + i * 0.08); return abf(p[0], p[1], 1, { sy: 0.1 + 0.9 * u, o: 0.72 * Math.min(1, u * 2) }); })); },
  bk: function (c, t, v) { this.E.forEach(function (e, i) { var p = cp(14, e[0], e[1]), a = v ? 1 - S(t, 1.5 + i * 0.06, 1.75 + i * 0.06) : 1; mpool(c, p[0], p[1] + 1, 23, up(t, 0.1 + i * 0.1, 0.35 + i * 0.1) * a * (1 - 0.3 * S(t, 1.3, 1.6))); }); },
  arms: function (c, t) { this.E.forEach(function (e, i) { var p = cp(14, e[0], e[1]), T = 0.3 + i * 0.1, u = up(t, T, T + 0.25), d = up(t, T + 0.42, T + 0.75), h = 44 * u * (1 - d); if (u <= 0 || d >= 1) return; [-1, 1].forEach(function (s) { var A = [[p[0] + s * 17, p[1] + 1], [p[0] + s * 21, p[1] - h * 0.55], [p[0] + s * 6, p[1] - h]], B2 = [p[0] - s * 11 * u, p[1] - h * 0.72]; A.push(B2); KIT.trail(c, A, SM2, 8.4); KIT.trail(c, A, "#46335f", 5); [[-0.6, 7], [0.1, 9], [0.8, 7]].forEach(function (f) { var q = [B2[0] - s * f[1] * Math.cos(f[0]), B2[1] + f[1] * Math.sin(f[0])]; KIT.trail(c, [B2, q], SM2, 6); KIT.trail(c, [B2, q], SM, 3); }); }); }); },
  fx: function (c, t, v) { this.arms(c, t); this.E.forEach(function (e, i) { var p = cp(14, e[0], e[1]); meyes(c, [p[0], p[1]], 0.95, v ? abump(t, 1.08 + i * 0.1, 1.16 + i * 0.1, 1.42 + i * 0.06, 1.5 + i * 0.06) : 0); mburst(c, t, 1.02 + i * 0.1, p[0], p[1], 17, 5, 0.35); }); },
  st: function (c, t, v) { if (v) return; var F = this.at(t, 0), me = this; this.E.forEach(function (e, i) { meyes(c, cface(F[3 + i], AZ.s, me.N[i]), 0.72, S(t, 1.55 + i * 0.08, 1.7 + i * 0.08), 1); }); },
});
/* ---------- Backstab ---------- */
L.push({
  id: "smoke-backstab", n: "Backstab", k: 2, T: 2.6, hit: 1.42, b: [262, 238, 156, 117], bare: [39],
  w: "Your units sink into the ground. Dark patches race under the enemy group and stop behind it, between it and its capital. Then they burst out of the ground, all at once, and strike.",
  A: [[-13, 0], [2, -6], [15, 3]], Z: [[-17, 12], [2, 17], [21, 12]], F: [[-13, -7], [3, -13], [17, -6]],
  cast: [FO, FO, ["wizard", "e", "s"], ["foot", "o", "s", { clip: 1, nr: 1 }], ["rogue", "o", "s", { clip: 1, nr: 1 }], ["foot", "o", "s", { clip: 1, nr: 1 }]],
  M: function (t, i) { var a = cp(26, this.A[i][0], this.A[i][1]), z = cp(39, this.Z[i][0], this.Z[i][1]), u = S(t, 0.62 + i * 0.05, 1.12 + i * 0.05); u = u * u * (3 - 2 * u); var m = mix2(a, z, 0.5); m[0] += (i - 1) * 62; return mix2(mix2(a, m, u), mix2(m, z, u), u); },
  at: function (t) {
    var me = this, y = this.Z.map(function (_, i) { var p = me.M(t, i), d = up(t, 0.22 + i * 0.05, 0.55 + i * 0.05), r = up(t, 1.24, 1.36), q = cp(39, me.Z[i][0], me.Z[i][1]), st = abump(t, 1.34, 1.42, 1.6, 1.85), h = r > 0 ? 1 - r : d; return abf(p[0], p[1], r > 0 ? (i === 2 ? -1 : 1) : 1, { y: 92 * h - 26 * abump(t, 1.28, 1.36, 1.4, 1.48) - 7 * st, r: (i === 1 ? 0 : 11) * st, sy: 1 + 0.08 * st, k: i === 1 ? {} : { "k-spear": [-24 * st, 28, 6, 0, -16 * st] } }, { h: d >= 1 && r <= 0 }); });
    return this.F.map(function (f, i) { var p = cp(39, f[0], f[1]), v = t - 1.43 - i * 0.03; return i === 1 ? abf(p[0], p[1], 1, abhurt(v)) : abf(p[0], p[1], i ? -1 : 1, abfall(v), { r: 1 - S(v, 0.6, 1) }); }).concat(y);
  },
  bk: function (c, t) { var me = this; this.A.forEach(function (_, i) { var k, p = me.M(t, i), a = up(t, 0.1 + i * 0.05, 0.3 + i * 0.05) * (1 - S(t, 2, 2.3)); for (k = 4; k > 0; k--) { var q = me.M(t - k * 0.035, i); if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 3) mpool(c, q[0], q[1] + 1, 21 - k * 3, a, 0.75); } mpool(c, p[0], p[1] + 1, 23, a); }); },
  fx: function (c, t) {
    var me = this; this.A.forEach(function (_, i) { var p = me.M(t, i), q = cp(39, me.F[i][0], me.F[i][1]); if (t > 0.5 && t < 1.24) meyes(c, [p[0], p[1]], 0.85, S(t, 0.5, 0.6), 1); mburst(c, t, 1.24, p[0], p[1] - 4, 26, 7); var v = S(t, 1.38 + i * 0.03, 1.62 + i * 0.03); if (v > 0 && v < 1) { c.globalAlpha = 1 - v * v; [[SM2, 11], ["#fff", 4.4]].forEach(function (k) { KIT.trail(c, [[q[0] - 26, q[1] + 6], [q[0] - 26 + 56 * Math.min(1, v * 2.4), q[1] + 6 - 48 * Math.min(1, v * 2.4)]], k[0], k[1]); }); c.globalAlpha = 1; } KIT.flash(c, t, 1.43 + i * 0.03, q[0], q[1] - 18, 32, "#efe4ff", 0.2); });
  },
});
/* ---------- Choking Smoke ---------- */
function mburner(c, x, y, r, len, t) { c.save(); c.translate(x, y); c.rotate(r); KIT.trail(c, [[0, 0], [0, len]], BA.o, 4.6); KIT.trail(c, [[0, 0], [0, len]], "#c9a24a", 2.2); c.translate(0, len); sfil(c, "M-4 0H4L8 6H-8Z", "#c9a24a", 2.2); sfil(c, "M-10 6H10C12 17 5 22 0 22C-5 22-12 17-10 6Z", "#9a7a34", 2.4); [-4.5, 4.5].forEach(function (e) { eoval(c, e, 12, 2.4, 3.2, "#ffb84a"); }); c.restore(); }
L.push({
  id: "smoke-choking-smoke", n: "Choking Smoke", k: 1, T: 2.3, hit: 1.1, b: [212, 72, 148, 111],
  w: "Two shadows swing big smoking burners on chains beside your capital. The smoke grows thicker and covers it, then spreads to the spaces beside it. Enemies inside bend over and cough.",
  cast: [CAP, FO, FO], N: [["", 0, 0], [5, -6, 2], [5, 10, 6]],
  at: function (t) { var me = this; return [abf.apply(null, cp(0, 0, 5).concat(1, {}))].concat([1, 2].map(function (i) { var q = me.N[i], p = cp(q[0], q[1], q[2]), h = up(t, 1.35, 1.55), k = Math.max(0, Math.sin((t - 1.4) * 17 + i * 1.8)) * abump(t, 1.4, 1.5, 2, 2.25); return abf(p[0], p[1], i === 1 ? 1 : -1, { r: 13 * h + 9 * k, y: 2 * h + 3 * k, k: { "k-spear": [22 * h, 28, 30, 2 * h, 2 * h], "k-shield": [-20 * h, -20, 11, 4 * h, -12 * h - 6 * k] } }); })); },
  bur: function (t, i) { var p = cp(0, i ? 25 : -25, 12), w = Math.sin((t - 0.25) * 8.5 + i * 0.4) * abump(t, 0.25, 0.4, 1.15, 1.45); return { p: p, w: w }; },
  bk: function (c, t) { msmoke(this, c, t, [[[0], 0.65, 0.45], [[4, 5], 1.15, 0.45]]); },
  fx: function (c, t) { var me = this; [0, 1].forEach(function (i) { var b = me.bur(t, i), u = up(t, 0.08, 0.3) * (1 - up(t, 1.5, 1.75)), f = i ? -1 : 1, H = [b.p[0] + f * 21, b.p[1] - 58 * u]; mshad(c, b.p[0], b.p[1], { u: u, f: f, t: t, i: i, a: [40, 140], r: -7 * b.w * f }); if (u > 0.5) { mburner(c, H[0], H[1] + 3, 0.95 * b.w, 26, t); var e = [H[0] - Math.sin(0.95 * b.w) * 40, H[1] + Math.cos(0.95 * b.w) * 40]; for (var j = 0; j < 5; j++) { var v = (t * 1.6 + j / 5) % 1; mpuff(c, e[0] - 16 * b.w * v, e[1] - 34 * v, 4 + 9 * v, j, (1 - v) * u); } } });
    [1, 2].forEach(function (i) { var F = me.at(t)[i], p = cface(F, AZ.s, "foot"); for (var j = 0; j < 3; j++) { var T = 1.46 + j * 0.24 + i * 0.09, v = S(t, T, T + 0.32); if (v > 0 && v < 1) { c.globalAlpha = 1 - v; mpuff(c, p[0] + F.f * (8 + 20 * v), p[1] + 5 - 6 * v, 3 + 6 * v, j, 1 - v); } } c.globalAlpha = 1; }); },
  st: function (c, t) { if (t > 1.3) { var F = this.at(t); [1, 2].forEach(function (i) { var p = cface(F[i], AZ.s, "foot"), u = S(t, 1.35, 1.6); [[SM2, 6], ["#5a4a78", 3]].forEach(function (k) { c.beginPath(); c.ellipse(p[0], p[1] + 9, 9, 3.4, 0.15, 0.4, 0.4 + 5.4 * u); c.strokeStyle = k[0]; c.lineWidth = k[1]; c.stroke(); }); }); } },
});
/* ---------- Shadow Step ---------- */
L.push({
  id: "smoke-shadow-step", n: "Shadow Step", k: 1, T: 1.6, hit: 0.75, b: [292, 142, 128, 96], bare: [14], vs: ["When you play it", "When they move"],
  w: ["Your units turn dark, sink down and lie flat on the ground as shadows with pale eyes. They stay like that until they move; enemies see nothing.", "The shadows race over the ground to the new space. There they stand up, and the darkness runs off them: it is your units again."],
  E: [[-15, 0], [3, -7], [16, 4]], N: ["foot", "wizard", "foot"], cast: ["foot", "wizard", "foot"].map(function (i) { return [i, "o", "s"]; }).concat(["foot", "wizard", "foot"].map(function (i) { return [i, "o", "s", SIL]; })),
  at: function (t) { var P = this.E.map(function (e) { return cp(14, e[0], e[1]); }); return P.map(function (p, i) { return abf(p[0], p[1], 1, { o: 1 - S(t, 0.2 + i * 0.1, 0.45 + i * 0.1) }, { r: 1 - S(t, 0.4, 0.7) }); }).concat(P.map(function (p, i) { var u = S(t, 0.2 + i * 0.1, 0.4 + i * 0.1), d = up(t, 0.55 + i * 0.1, 0.85 + i * 0.1); return abf(p[0], p[1], 1, { o: u * (1 - S(d, 0.8, 1)), sy: 1 - 0.92 * d, sx: 1 + 0.3 * d }); })); },
  bk: function (c, t) { this.E.forEach(function (e, i) { var p = cp(14, e[0], e[1]); mpool(c, p[0], p[1], 25, up(t, 0.5 + i * 0.1, 0.8 + i * 0.1)); }); },
  fx: function (c, t) { this.E.forEach(function (e, i) { var p = cp(14, e[0], e[1]); mburst(c, t, 0.75 + i * 0.1, p[0], p[1], 17, 5, 0.35); }); },
  st: function (c, t) { this.E.forEach(function (e, i) { var p = cp(14, e[0], e[1]); meyes(c, [p[0], p[1]], 1, S(t, 0.85 + i * 0.1, 1 + i * 0.1) * (1 - abump(t, 1.2 + i * 0.07, 1.24 + i * 0.07, 1.25 + i * 0.07, 1.3 + i * 0.07)), 1, 6); }); },
  v1: {
    T: 2, hit: 0.72, b: [262, 116, 156, 117], bare: [26, 14, 5], E: [[-15, 0], [3, -7], [16, 4]],
    M: function (t, i) { var e = this.E[i], u = S(t, 0.2 + i * 0.08, 0.95 + i * 0.08); u = u * u * (3 - 2 * u); var a = cp(5, e[0] * 0.8, e[1]), z = cp(14, e[0], e[1] + 6), p = mix2(a, z, u); p[0] += Math.sin(u * 9 + i) * 11 * Math.sin(u * 3.14); return p; },
    at: function (t) { var me = this, R = [0, 1, 2].map(function (i) { return { p: me.M(t, i), u: up(t, 1.02 + i * 0.08, 1.26 + i * 0.08), k: S(t, 1.4 + i * 0.08, 1.7 + i * 0.08) }; }); return R.map(function (r) { return abf(r.p[0], r.p[1], 1, { o: r.k > 0 ? 1 : 0 }, { r: r.k }); }).concat(R.map(function (r) { return abf(r.p[0], r.p[1], 1, { sy: 0.08 + 0.92 * r.u, sx: 1.3 - 0.3 * r.u, o: r.u > 0 ? 1 - r.k : 0 }); })); },
    bk: function (c, t) { var me = this; [0, 1, 2].forEach(function (i) { var p = me.M(t, i), a = 1 - S(t, 1.4, 1.8); for (var k = 5; k > 0; k--) { var q = me.M(t - k * 0.03, i); if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 3) mpool(c, q[0], q[1], 23 - k * 3, a, 0.7); } mpool(c, p[0], p[1], 25, a); }); },
    fx: function (c, t) { var me = this, F = this.at(t); [0, 1, 2].forEach(function (i) { var p = me.M(t, i), u = S(t, 1.02 + i * 0.08, 1.2 + i * 0.08), k = 1 - S(t, 1.45 + i * 0.08, 1.65 + i * 0.08); if (u <= 0) meyes(c, p, 1, 1, 1, 6); else meyes(c, cface(F[3 + i], AZ.s, ["foot", "wizard", "foot"][i]), 0.75, k, 1); mburst(c, t, 1.4 + i * 0.08, p[0], p[1] - 14, 24, 6, 0.4); }); },
  },
});
/* ---------- Smoke Bomb ---------- */
L.push({
  id: "smoke-smoke-bomb", n: "Smoke Bomb", k: 1, T: 2, hit: 0.8, b: [276, 196, 156, 117], bare: [26], vs: ["When you play it", "A turn later"],
  w: ["The shadow of your unit stands up, throws a big round bomb and slips back. It bounces once and bursts into smoke. A glowing fuse in the middle shows that more is coming.", "The fuse burns down, and the smoke bursts outward over all spaces around it."],
  cast: [OW], P: function () { return cp(15, 6, -2); }, at: function () { var p = this.P(); return [abf(p[0], p[1], -1, {})]; }, X: function () { return cp(26, 0, 2); },
  bk: function (c, t) { msmoke(this, c, t, [[[26], 0.95, 0.4]]); },
  fx: function (c, t) {
    var p = this.P(), X = this.X(), H = [p[0] - 32, p[1] - 49], m = [X[0] + 34, X[1] - 12], u = up(t, 0.08, 0.3) * (1 - up(t, 0.85, 1.05)), q, th = S(t, 0.42, 0.52); mshad(c, p[0] - 23, p[1] + 5, { u: u, f: -1, s: 0.85, t: t, a: [40, t < 0.42 ? 176 : 176 - 110 * th], r: -10 * S(t, 0.3, 0.42) + 26 * th });
    if (t > 0.24 && t < 0.98) { if (t < 0.46) q = [H[0] + 14, H[1] - 12]; else if (t < 0.76) q = KIT.arcPos(S(t, 0.46, 0.76), H[0], H[1] - 6, m[0], m[1], 46); else q = KIT.arcPos(S(t, 0.76, 0.95), m[0], m[1], X[0], X[1] - 12, 20); mbomb(c, q[0], q[1], -t * 9 * (t > 0.46), S(t, 0.24, 0.32), 1, t); }
    cdust(c, t, 0.76, m[0], m[1] + 12, 5, 16, 0.3); KIT.flash(c, t, 0.96, X[0], X[1] - 10, 60, "#e8dcff", 0.2);
  },
  fuse: function (c, t, a) { var X = this.X(); if (a <= 0) return; c.save(); c.globalAlpha = a; var A = [[X[0] - 34, X[1] + 6], [X[0] - 14, X[1] - 7], [X[0] + 6, X[1] + 5], [X[0] + 26, X[1] - 8]]; KIT.trail(c, A, BA.o, 8.4); KIT.trail(c, A, "#e8d3a0", 4.4); KIT.orb(c, A[3][0], A[3][1], 9, "#ffb84a"); eoval(c, A[3][0], A[3][1], 3, 3, "#fff6d0"); c.restore(); },
  st: function (c, t) { this.fuse(c, t, S(t, 1.4, 1.65)); },
  v1: {
    T: 1.8, hit: 0.75, b: [212, 156, 244, 183], cast: [], at: function () { return []; }, X: function () { return cp(26, 0, 2); }, fx: function (c, t) { var X = this.X(), u = S(t, 0.12, 0.55), A = [[X[0] - 34, X[1] + 6], [X[0] - 14, X[1] - 7], [X[0] + 6, X[1] + 5], [X[0] + 26, X[1] - 8]], n = (1 - u) * 3, F = A.slice(0, Math.floor(n) + 1); if (n % 1) F.push(mix2(A[Math.floor(n)], A[Math.floor(n) + 1], n % 1)); if (t < 0.58) { KIT.trail(c, F, BA.o, 6.4); KIT.trail(c, F, "#e8d3a0", 3); var e = F[F.length - 1]; KIT.orb(c, e[0], e[1], 7 + 3 * Math.sin(t * 50), "#ffb84a"); } KIT.flash(c, t, 0.57, X[0], X[1], 110, "#e8dcff", 0.3); KIT.ring(c, t, 0.57, X[0], X[1], 190, "#b8a6dc", 0.5, 7); mburst(c, t, 0.57, X[0], X[1], 120, 12, 0.6); },
    bk: function (c, t) { msmoke(this, c, t, [[[26], -1, 0.4], [[13, 14, 15, 25, 38, 39, 40, 27], 0.6, 0.6]]); },
  },
});
/* ---------- Watching Eyes ---------- */
L.push({
  id: "smoke-watching-eyes", n: "Watching Eyes", k: 2, T: 2.5, hit: 1.2, b: [270, 210, 140, 105], bare: [26], vs: ["When it triggers", "When you place it"],
  w: ["It goes dark around the enemies. Big pale eyes open one after another, all around them, all staring. The units press together back to back and tremble. A few eyes stay for the turn.", "One big eye opens in the ground, looks around and shuts. Only you see it."],
  E: [[-14, 2], [0, -7], [14, 3]], cast: [FO, ["wizard", "e", "s"], FO],
  Y: [[-44, -8, 1], [44, -6, 1], [-30, -30, 0.8], [30, -31, 0.8], [0, -38, 1.05], [-36, 17, 0.9], [37, 18, 0.9], [0, 27, 1.05]], O: [0, 4, 6, 1, 5, 2, 7, 3],
  at: function (t) { var h = up(t, 0.62, 0.85), s = Math.sin(t * 60) * 1.7 * S(t, 0.7, 0.9) * (1 - S(t, 2.2, 2.5)); return this.E.map(function (e, i) { var p = cp(26, e[0] * (1 - 0.32 * h), e[1] * (1 - 0.3 * h)), f = i === 0 ? -1 : 1, j = abump(t, 0.5, 0.56, 0.58, 0.68); return abf(p[0], p[1], f, { x: s * (i - 1 || 0.7), y: 3 * h - 11 * j, sy: 1 - 0.07 * h, k: i === 1 ? { "k-staff": [-10 * h, 30, 5] } : { "k-shield": [8 * h, -20, 11, 5 * h, -8 * h], "k-spear": [16 * h, 28, 6] } }); }); },
  eye: function (c, x, y, z, a, lk) { if (a <= 0.03) return; c.save(); c.translate(x, y); c.scale(z, z); var h = 13 * a; c.beginPath(); c.moveTo(-23, 0); c.quadraticCurveTo(0, -h * 1.75, 23, 0); c.quadraticCurveTo(0, h * 1.45, -23, 0); c.closePath(); c.lineWidth = 7; c.strokeStyle = SM2; c.stroke(); c.fillStyle = SMP; c.fill(); c.clip(); eoval(c, lk[0] * 7, lk[1] * 3, 8, 9.6, "#8a6cc4"); eoval(c, lk[0] * 8, lk[1] * 3.4, 3, 8.4, "#140b20"); eoval(c, lk[0] * 7 - 3, lk[1] * 3 - 4, 2, 2, "#fff"); c.restore(); },
  dark: function (t) { return S(t, 0.12, 0.45) * (1 - 0.62 * S(t, 2.05, 2.5)); },
  bk: function (c, t) { var p = cp(26, 0, -4), a = this.dark(t); if (a <= 0) return; var G = c.createRadialGradient(p[0], p[1], 40, p[0], p[1], 150); G.addColorStop(0, "rgba(24,14,38,.12)"); G.addColorStop(0.45, "rgba(24,14,38,.86)"); G.addColorStop(0.75, "rgba(24,14,38,.7)"); G.addColorStop(1, "rgba(24,14,38,0)"); c.save(); c.globalAlpha = a; c.fillStyle = G; c.fillRect(p[0] - 160, p[1] - 160, 320, 320); c.restore(); },
  st: function (c, t) { var me = this, C = cp(26, 0, -4); this.O.forEach(function (k, i) { var y = me.Y[k], T = 0.42 + i * 0.09, stay = k === 0 || k === 1 || k === 4 || k === 7, a = akf(t, [T, 0, T + 0.1, 1.15, T + 0.17, 1]) * (stay ? 1 - 0.2 * S(t, 2.1, 2.4) : 1 - S(t, 1.95, 2.15)) * (1 - abump(t, 1.5 + i * 0.05, 1.55 + i * 0.05, 1.57 + i * 0.05, 1.63 + i * 0.05)); var l = Math.hypot(y[0], y[1]) || 1; me.eye(c, C[0] + y[0] * CK, C[1] + y[1] * CK, y[2], a, [-y[0] / l, -y[1] / l]); }); },
  v1: { T: 1.6, hit: 0.8, cast: [], at: function () { return []; }, fx: function (c, t) { var p = cp(26, 0, 2), a = akf(t, [0.2, 0, 0.4, 1.15, 0.5, 1, 1.15, 1, 1.35, 0]); mpool(c, p[0], p[1], 52, up(t, 0.05, 0.3) * (1 - up(t, 1.3, 1.6))); L.find(function (q) { return q.eye; }).eye(c, p[0], p[1], 1.25, a, [akf(t, [0.5, 0, 0.62, -1, 0.82, -1, 0.95, 1, 1.12, 1]), 0]); } },
});
/* ---------- Jumpscare ---------- */
var JN = ["foot", "rogue", "foot", "wizard", "fighter"];
L.push({
  id: "smoke-jumpscare", n: "Jumpscare", k: 1, T: 2, hit: 0.85, b: [286, 138, 140, 105], bare: [14],
  w: "It is quiet. Two eyes blink in the smoke. Then five shadows leap out with claws raised, land around the space and take the shape of units: five illusions.",
  E: [[-20, -4], [-7, 6], [19, 7], [6, -9], [21, -5]], cast: JN.map(function (i) { return [i, "o", "s", { nr: 0 }]; }).concat(JN.map(function (i) { return [i, "o", "s", SIL]; })),
  TI: function (i) { return 0.55 + i * 0.1; }, K: function (t, i) { return S(t, 1.22 + i * 0.08, 1.45 + i * 0.08); },
  at: function (t) { var me = this, P = this.E.map(function (e) { return cp(14, e[0], e[1]); }); return P.map(function (p, i) { var k = me.K(t, i); return abf(p[0], p[1], i < 2 ? -1 : 1, { o: k > 0 ? 1 : 0, y: -5 * abump(t, 1.4 + i * 0.08, 1.46 + i * 0.08, 1.48 + i * 0.08, 1.58 + i * 0.08) }, { r: k }); }).concat(P.map(function (p, i) { var T = me.TI(i) + 0.42, u = up(t, T, T + 0.22); return abf(p[0], p[1], i < 2 ? -1 : 1, { o: u > 0 ? 1 - me.K(t, i) : 0, sy: 0.25 + 0.75 * u, sx: 1.25 - 0.25 * u }); })); },
  bk: function (c, t) { msmoke(this, c, 9, [[[14], 0, 0.1]]); },
  fx: function (c, t) {
    var me = this, C = cp(14, 0, 0), F = this.at(t); meyes(c, [C[0], C[1] - 12], 1.7, abump(t, 0.1, 0.2, 0.5, 0.55) * (1 - abump(t, 0.3, 0.34, 0.35, 0.4)), 1);
    this.E.forEach(function (e, i) { var T = me.TI(i), v = S(t, T, T + 0.36), p = cp(14, e[0], e[1]), f = i < 2 ? -1 : 1; if (v > 0 && t < T + 0.5) { var q = KIT.arcPos(v, C[0], C[1], p[0], p[1], 52); mshad(c, q[0], q[1], { u: 1 - S(t, T + 0.38, T + 0.5) * 0.8, f: f, t: t, i: i, y: v < 1 ? 1 : 0, s: 0.95 + 0.35 * Math.sin(v * 3.14), a: v < 1 ? [168, 150] : [60, 60], r: v < 1 ? 14 : 0 }); } mburst(c, t, T, C[0], C[1] - 6, 26, 5, 0.3); cdust(c, t, T + 0.36, p[0], p[1], 5, 18, 0.3); if (t > T + 0.44) meyes(c, cface(F[5 + i], AZ.s, JN[i]), 0.75, 1 - me.K(t, i), 1); mburst(c, t, 1.22 + i * 0.08, p[0], p[1] - 14, 22, 5, 0.35); });
  },
});
/* ---------- Assassinate ---------- */
L.push({
  id: "smoke-assassinate", n: "Assassinate", k: 2, T: 2.7, hit: 1.02, b: [270, 246, 144, 108], bare: [39],
  w: "The light goes out. Only the pale eyes of your units show in the dark. One crossed white flash, then it is light again: your units stand behind the enemies, quite calm. A heartbeat later the enemies fall.",
  A: [[-34, -1], [-31, 9], [-24, -11]], Z: [[21, -1], [34, 9], [36, -13]], F: [[-3, -9], [-7, 3], [7, 1]], N: ["rogue", "foot", "foot"], cast: [["rogue", "o", "s"], OW, OW, FO, ["fighter", "e", "s"], FO],
  at: function (t) {
    var me = this, b = t > 0.98; return this.A.map(function (a, i) { var e = b ? me.Z[i] : a, p = cp(39, e[0], e[1]), s = b ? 1 - up(t, 1.5, 1.85) : 0, l = S(t, 0.75, 0.95) * (b ? 0 : 1); return abf(p[0], p[1], 1, { r: 9 * s + 11 * l, y: 5 * s + 4 * l, k: i ? { "k-spear": [66 * s + 20 * l, 28, 6, 4 * s, 0] } : {} }, { r: 1 }); }).concat(this.F.map(function (f, i) { var p = cp(39, f[0], f[1]), v = t - 1.35 - i * 0.09; return i === 1 && 0 ? null : abf(p[0], p[1], -1, i === 1 ? DIE.fighter.at(Math.max(0, Math.min(DIE.fighter.t || 1, v))) : abfall(v), { r: 1 - S(v, 0.6, 1) }); })).map(function (F, i) { if (i === 4 && t - 1.44 >= (DIE.fighter.t || 1)) F.P = { o: 0 }; return F; });
  },
  fx: function (c, t) {
    var B = this.B, d = S(t, 0.3, 0.6) * (1 - S(t, 1.12, 1.3)), F = this.at(t), me = this, C = cp(39, 0, -10), v = S(t, 0.95, 1.2), i; if (d > 0) { c.globalAlpha = 0.95 * d; c.fillStyle = "#130a20"; c.fillRect(B[0], B[1], B[2], B[3]); c.globalAlpha = 1; }
    if (t < 0.98) [0, 1, 2].forEach(function (i) { meyes(c, cface(F[i], AZ.s, me.N[i]), 0.95, S(t, 0.42, 0.56) * (1 - abump(t, 0.68, 0.71, 0.72, 0.76)), 1); });
    if (v > 0 && v < 1) { var w = 15 * (1 - v * v); [[-1, 0], [1, 0.12]].forEach(function (s) { var u = Math.min(1, Math.max(0, (v - s[1]) * 5)); if (u <= 0) return; var a = [C[0] - 104, C[1] - s[0] * 62], b = [C[0] + 104, C[1] + s[0] * 62], e = mix2(a, b, u), n = [s[0] * -0.5, 0.86], m = mix2(a, e, 0.55); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(m[0] + n[0] * w, m[1] - n[1] * w); c.lineTo(e[0], e[1]); c.lineTo(m[0] - n[0] * w, m[1] + n[1] * w); c.closePath(); c.fillStyle = "#fff"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#c9b2f4"; c.stroke(); }); }
    /* the small beat before they fall */
    this.F.forEach(function (f, i) { var p = cp(39, f[0], f[1]); KIT.flash(c, t, 1.34 + i * 0.09, p[0], p[1] - 18, 26, "#fff", 0.16); abnum(c, t, 1.38 + i * 0.09, p[0], p[1] - 44, "2"); });
  },
});
/* ---------- Smoke Trail ---------- */
L.push({
  id: "smoke-smoke-trail", n: "Smoke Trail", k: 2, T: 2.5, hit: 1.25, b: [270, 214, 180, 135], own: [39, 40, 27],
  w: "The shadow of your unit comes loose and runs back along the path of your captures. It drags a tail of smoke behind it, and space after space fills up.",
  cast: [["fighter", "o", "s"], OW], W: [[27, 6, 4], [27, -6, 6], [40, 4, 2], [40, -10, 4], [39, 8, 0], [39, -10, 2]], at: function () { return [abf.apply(null, cp(27, 8, -2).concat(-1, {})), abf.apply(null, cp(40, 14, 5).concat(1, {}))]; },
  M: function (t) { var u = S(t, 0.42, 1.75) * 4.999, n = Math.floor(u), a = this.W[n], b = this.W[n + 1]; return mix2(cp.apply(null, a), cp.apply(null, b), u - n); },
  bk: function (c, t) { msmoke(this, c, t, [[[27], 0.6, 0.45], [[40], 1.08, 0.45], [[39], 1.55, 0.45]]); },
  fx: function (c, t) { var p = this.M(t), e = up(t, 1.8, 2.05), A = [], i; for (i = 9; i >= 0; i--) { var q = this.M(t - i * 0.03); A.push([q[0], q[1] - 12]); } if (t > 0.45 && t < 1.95) mcloud(c, A.slice(0, 9).map(function (q, i) { return [q[0] + 5 * Math.sin(i * 5), q[1] + 5 * Math.sin(i * 2 + t * 9), 20 - i * 1.5 + 4 * KIT.rnd(i)]; })); mshad(c, p[0], p[1], { u: up(t, 0.1, 0.35) * (1 - e), f: -1, t: t * 2, a: [t > 0.42 ? -60 : 20, t > 0.42 ? -75 : 30], r: 17 * abump(t, 0.42, 0.52, 1.65, 1.8), eye: 1 }); },
});
/* ---------- Creeping Shadow ---------- */
L.push({
  id: "smoke-creeping-shadow", n: "Creeping Shadow", k: 1, T: 2, hit: 0.95, b: [268, 216, 148, 111],
  w: "A dark puddle flows out of your smoke and over the border, slowly, with small fingers in front. Then smoke boils up from it and covers the space.",
  cast: [OW], at: function () { return [abf.apply(null, cp(26, 0, -4).concat(1, {}))]; },
  puddle: function (c, t) {
    var u = EZ(S(t, 0.12, 1)), a = 1 - S(t, 1.05, 1.5), C = CMAP.cells[39].p, P = mz(332, 286), i, A = []; if (u <= 0 || a <= 0) return; c.save(); cpath(c, [39, 26]); c.clip(); c.globalAlpha = a;
    for (i = 0; i <= 28; i++) { var g = (i / 28) * 6.283, f = 1 + 0.2 * Math.sin(g * 5 + t * 5) + 0.13 * Math.sin(g * 8 - t * 4), dn = Math.sin(g) > 0 ? 1 : 0.3; A.push([P[0] + Math.cos(g) * 74 * u * f + 10 * u, P[1] + Math.sin(g) * 104 * u * f * dn]); } c.beginPath(); A.forEach(function (p, i) { var n = A[(i + 1) % A.length], m = mix2(p, n, 0.5); i ? c.quadraticCurveTo(p[0], p[1], m[0], m[1]) : c.moveTo(m[0], m[1]); }); c.closePath(); c.fillStyle = SM; c.fill(); c.lineWidth = 5; c.strokeStyle = SM2; c.stroke(); c.lineWidth = 2; c.strokeStyle = SML; c.stroke(); c.restore();
    meyes(c, [P[0] + 8, P[1] + 62 * u], 1.3, abump(t, 0.45, 0.6, 0.95, 1.1), 1, 7);
  },
  bk: function (c, t) { msmoke(this, c, t, [[[26], -1, 0.1], [[39], 1.05, 0.55, 336, 304]]); this.puddle(c, t); },
  fx: function (c, t) { var Q = []; for (var i = 0; i < 10; i++) { var T = 0.78 + i * 0.04, v = S(t, T, T + 0.5), x = 320 + 44 * KIT.rnd(i + 2), y = 298 + 34 * KIT.rnd(i + 20); if (v > 0 && v < 1) Q.push([x * CK, y * CK - 22 * v, 21 * Math.sin(v * 3.14)]); } mcloud(c, Q); },
});
/* ---------- Cloak of Shadows ---------- */
L.push({
  id: "smoke-cloak-of-shadows", n: "Cloak of Shadows", k: 1, T: 2, hit: 1.2, b: [292, 142, 128, 96], bare: [14],
  w: "The smoke winds around each of your units and closes into a hooded cloak. Pale eyes light up under the hoods, and a dark shine runs along the weapons. The cloaks stay for the turn.",
  E: [[-16, 0], [2, -7], [17, 4]], N: ["foot", "wizard", "foot"], cast: [OW, ["wizard", "o", "s"], OW], KU: function (t, i) { return up(t, 0.75 + i * 0.1, 1.05 + i * 0.1); },
  at: function (t) { var me = this; return this.E.map(function (e, i) { var p = cp(14, e[0], e[1]), h = abump(t, 1.15 + i * 0.08, 1.24 + i * 0.08, 1.4 + i * 0.08, 1.6 + i * 0.08); return abf(p[0], p[1], i === 0 ? -1 : 1, { sy: 1 + 0.06 * h, k: i === 1 ? { "k-staff": [0, 30, 5, 0, -9 * h] } : { "k-spear": [0, 28, 6, 0, -10 * h] } }); }); },
  bk: function (c, t) { msmoke(this, c, 9, [[[14, 15], 0, 0.1]]); },
  fx: function (c, t) { this.E.forEach(function (e, i) { var p = cp(14, e[0], e[1]), u = S(t, 0.2 + i * 0.1, 0.95 + i * 0.1); if (u > 0 && u < 1) { var R = []; for (var j = 0; j <= 18; j++) { var v = u * 1.4 - j * 0.022; if (v < 0 || v > 1) continue; var a = v * 11 + i; R.push([p[0] + Math.cos(a) * 25, p[1] - 46 * v + Math.sin(a) * 8]); } [[SM2, 4], ["#50435f", 0], ["#7f7099", -9]].forEach(function (k) { for (var j = 1; j < R.length; j++) { var w = 13 * Math.sin((3.14 * (j + 0.4)) / (R.length + 0.4)) + k[1]; if (w > 0.6) KIT.trail(c, [R[j - 1], R[j]], k[0], w); } }); } var f = i === 0 ? -1 : 1, k = S(t, 1.25 + i * 0.08, 1.5 + i * 0.08), W = [p[0] + f * 15, p[1] - 6]; if (k > 0 && k < 1) { KIT.trail(c, [[W[0], W[1] - 44 * Math.max(0, k - 0.3)], [W[0], W[1] - 44 * k]], "#c9b2f4", 6); KIT.flash(c, t, 1.45 + i * 0.08, W[0], W[1] - 44, 15, "#efe4ff", 0.2); } }); },
  st: function (c, t) {
    var me = this, F = this.at(t); this.E.map(function (e, i) { return i; }).sort(function (a, b) { return me.E[a][1] - me.E[b][1]; }).forEach(function (i) { var u = me.KU(t, i), f = F[i], q = cface(f, AZ.s, me.N[i]), wz = i === 1; if (u <= 0.02) return; c.save(); c.globalAlpha = Math.min(1, u * 1.6); c.translate(f.x, f.y); c.scale(f.f, 1); var x = (q[0] - f.x) * f.f, y = q[1] - f.y, w = 1.5 * Math.sin(t * 5 + i) * (1 - S(t, 1.7, 2));
      sfil(c, "M" + [x - 7, y + 6].join(" ") + "C-16 -18 -18 -8 " + (-17 + w).toFixed(1) + " 1L-11-2L-6 3L0-2L5 3L" + (10 + w).toFixed(1) + " -1C11-8 10-16 " + [x + 6, y + 8].join(" ") + "Z", SM, 2.4); KIT.trail(c, [[-11, -4], [-10, -14]], SML, 2);
      c.translate(x, y - 1); sfil(c, wz ? "M0 11C-10 10-13 1-10-8C-8-16-3-24 5-30C5-22 11-12 11-3C11 5 7 11 0 11Z" : "M0 11C-10 10-14 1-11-7C-8-15-4-18 3-22C4-16 12-12 12-3C12 5 7 11 0 11Z", "#46335f", 2.4); eoval(c, 1.4, 0.6, 7.6, 7.6, "#120a1c"); c.restore(); c.globalAlpha = 1; meyes(c, [q[0] + f.f, q[1]], 0.72, S(t, 1.08 + i * 0.1, 1.2 + i * 0.1), f.f, 4.4); });
  },
});
/* ---------- Shadow Leap ---------- */
L.push({
  id: "smoke-shadow-leap", n: "Shadow Leap", k: 1, T: 2, hit: 0.88, b: [214, 86, 212, 159], bare: [4, 15],
  w: "Your units crouch in the smoke and turn into a flock of shadows. They jump in one great arc over the land, land in your other smoke, and stand there as themselves again.",
  E: [[-14, 0], [-2, -8], [13, -4], [2, 6]], N: ["foot", "wizard", "foot", "foot"], cast: ["foot", "wizard", "foot", "foot"].map(function (i) { return [i, "o", "s"]; }).concat(["foot", "wizard", "foot", "foot"].map(function (i) { return [i, "o", "s", SIL]; })),
  M: function (t, i) { var e = this.E[i], a = cp(4, e[0], e[1]), z = cp(15, e[0], e[1]), v = S(t, 0.5 + i * 0.09, 1.08 + i * 0.09); return { v: v, q: v <= 0 ? a : v >= 1 ? z : KIT.arcPos(v, a[0], a[1], z[0], z[1], 118), g: mix2(a, z, v) }; },
  at: function (t) {
    var me = this, R = [0, 1, 2, 3].map(function (i) { var m = me.M(t, i), cr = abump(t, 0.12, 0.36, 0.44, 0.5 + i * 0.09), ld = abump(t, 1.06 + i * 0.09, 1.14 + i * 0.09, 1.18 + i * 0.09, 1.34 + i * 0.09); return { m: m, q: 1 - 0.3 * cr - 0.3 * ld, k: m.v < 1 ? S(t, 0.28, 0.46) : 1 - S(t, 1.4 + i * 0.09, 1.62 + i * 0.09), r: m.v > 0 && m.v < 1 ? -24 + 52 * m.v : 0 }; });
    return R.map(function (r) { return abf(r.m.q[0], r.m.q[1], 1, { sy: r.q, sx: 2 - r.q, o: r.k >= 1 ? 0 : 1 }, { r: 1 - r.k }); }).concat(R.map(function (r) { return abf(r.m.q[0], r.m.q[1], 1, { sy: r.q, sx: 2 - r.q, o: r.k, r: r.r }); }));
  },
  bk: function (c, t) { var me = this; msmoke(this, c, 9, [[[4, 15], 0, 0.1]]); [0, 1, 2, 3].forEach(function (i) { var m = me.M(t, i); if (m.v > 0 && m.v < 1) mpool(c, m.g[0], m.g[1], 17 - 8 * Math.sin(m.v * 3.14), 1, 0.45); }); },
  fx: function (c, t) {
    var me = this, F = this.at(t); [0, 1, 2, 3].forEach(function (i) { var m = me.M(t, i), a = cp(4, me.E[i][0], me.E[i][1]), z = cp(15, me.E[i][0], me.E[i][1]), k = F[4 + i].P.o; if (m.v > 0 && m.v < 1) for (var j = 1; j < 6; j++) { var q = me.M(t - j * 0.035, i); if (q.v > 0) mpuff(c, q.q[0], q.q[1] - 20, 11 - j * 1.6, j, 0.8 - j * 0.11); } mburst(c, t, 0.5 + i * 0.09, a[0], a[1], 24, 6, 0.4); mburst(c, t, 1.08 + i * 0.09, z[0], z[1], 26, 6, 0.4); meyes(c, cface(F[4 + i], AZ.s, me.N[i]), 0.75, k, 1); });
  },
});
/* ---------- Thieves' Cut ---------- */
L.push({
  id: "smoke-thieves-cut", n: "Thieves' Cut", k: 1, T: 2.1, hit: 0.72, b: [204, 78, 228, 171], G: [[5, -6, 4], [4, 2, 6], [6, 0, 2], [13, 0, 4], [14, 2, 4]],
  w: "In each of your smoke spaces a quick shadow hand pops up, shows a stolen coin, flicks it to your capital and is gone.",
  cast: [CAP], at: function (t) { var h = 0; this.G.forEach(function (_, i) { var T = 1.12 + i * 0.13; h += abump(t, T, T + 0.03, T + 0.04, T + 0.12); }); return [abf.apply(null, cp(0, 0, 5).concat(1, { sx: 1 + 0.03 * h, sy: 1 - 0.035 * h }))]; },
  bk: function (c, t) { msmoke(this, c, 9, [[[4, 5, 6, 13, 14], 0, 0.1]]); },
  fx: function (c, t) {
    var K = cp(0, 0, -4); this.G.forEach(function (g, i) { var p = cp(g[0], g[1], g[2]), T = 0.15 + i * 0.13, u = akf(t, [T, 0, T + 0.14, 1.14, T + 0.2, 1, T + 0.62, 1, T + 0.78, 0]), fl = abump(t, T + 0.42, T + 0.48, T + 0.52, T + 0.62), v = S(t, T + 0.47, T + 0.97), h = [p[0], p[1] - 44 * u], w = 0.14 * Math.sin((t - T) * 22) * abump(t, T + 0.18, T + 0.22, T + 0.36, T + 0.42); mburst(c, t, T, p[0], p[1], 19, 5, 0.3);
      if (u > 0.03) { mpool(c, p[0], p[1], 17, Math.min(1, u * 1.4)); c.save(); c.translate(p[0], p[1]); c.rotate(w - 0.25 * fl); c.translate(-p[0], -p[1]); var A = [[p[0], p[1]], [p[0] + 3, p[1] - 22 * u], h]; KIT.trail(c, A, SM2, 13); KIT.trail(c, A, SM, 8.6); eoval(c, h[0], h[1], 10, 9, SM2); eoval(c, h[0], h[1], 7.8, 6.8, "#46335f"); [[-1.15, 13], [-0.45, 15], [0.2, 15], [0.9, 12]].forEach(function (f) { var a = f[0] - 0.2 + fl * 0.5, m = [h[0] + Math.sin(a) * f[1] * 0.6, h[1] - Math.cos(a) * f[1] * 0.6], q = [h[0] + Math.sin(a * 0.55) * f[1] * 1.25, h[1] - Math.cos(a * 0.55) * f[1] * 1.25]; KIT.trail(c, [h, m, q], SM2, 6.4); KIT.trail(c, [h, m, q], "#46335f", 3.4); }); if (v <= 0) scoin(c, h[0], h[1] - 20, 9.5, Math.cos((t - T) * 9)); c.restore(); }
      if (v > 0 && v < 1) { var q = KIT.arcPos(v, h[0], p[1] - 64, K[0], K[1], 54); scoin(c, q[0], q[1], 9.5, Math.cos(v * 14 + i)); } KIT.flash(c, t, T + 0.97, K[0], K[1], 26, "#ffe28a", 0.16); });
    abnum(c, t, 1.18, K[0], K[1] - 34, "+5g");
  },
});
/* ---------- Twin Shadows ---------- */
L.push({
  id: "smoke-twin-shadows", n: "Twin Shadows", k: 1, T: 2.2, hit: 1.15, b: [206, 56, 128, 96],
  w: "A card floats up over your capital. Its shadow on the ground blinks, pulls itself free, stands up and becomes a second card: your free copy. Both fly to your hand.",
  cast: [CAP], at: function () { return [abf.apply(null, cp(0, 0, 5).concat(1, {}))]; },
  fx: function (c, t) {
    var K = cp(0, 0, 5), A0 = [K[0], K[1] - 40], A = [K[0] - 36, K[1] - 62], Gd = [K[0] + 34, K[1] + 18], B2 = [K[0] + 40, K[1] - 60], u = up(t, 0.08, 0.42), g = up(t, 0.8, 1.1), k = S(t, 1.12, 1.4), f = S(t, 1.62, 2.12), o = O(), w = 3 * Math.sin(t * 5);
    f = f * f; var p = mix2(A0, A, u), q1 = f > 0 ? KIT.arcPos(f, A[0], A[1], K[0] - 14, K[1] + 190, 20) : [p[0], p[1] + w], s = mix2(Gd, B2, g), q2 = f > 0 ? KIT.arcPos(f, B2[0], B2[1], K[0] + 20, K[1] + 190, 20) : [s[0], s[1] - w * g];
    /* the shadow of the card, flat on the ground, then standing up */
    if (k < 1 && u > 0.1) { c.save(); c.globalAlpha = (0.55 + 0.45 * S(t, 0.45, 0.6)) * u * (1 - S(k, 0.4, 1)); c.translate(q2[0], q2[1]); c.transform(1, 0, -0.55 * (1 - g), 0.36 + 0.64 * g, 0, 0); c.scale(1.5, 1.5); sfil(c, "M-13-14Q-13-18-9-18H9Q13-18 13-14V14Q13 18 9 18H-9Q-13 18-13 14Z", SM, 2.4); c.restore(); c.globalAlpha = 1; if (g < 0.4) for (var i = 0; i < 3; i++) mpuff(c, q2[0] - 18 + i * 18, q2[1] + 14, 8 * abump(t, 0.72, 0.85, 0.95, 1.1), i); meyes(c, [q2[0], q2[1] - 4 * g], 1.25, S(t, 0.5, 0.6) * (1 - abump(t, 0.66, 0.69, 0.7, 0.75)) * (1 - S(k, 0.3, 0.8)), 1, 6); }
    scard(c, q1[0], q1[1], 1.5 * u + 0.2 * f, 5 * Math.sin(t * 3) - 20 * f, o, Math.min(1, u * 3)); if (k > 0) { scard(c, q2[0], q2[1], 1.5 + 0.2 * f, -5 * Math.sin(t * 3) + 20 * f, SM, k); c.globalAlpha = k; if (f <= 0) mbomb(c, q2[0], q2[1] - 6, 0, 0.62, 1, t); c.globalAlpha = 1; }
    mburst(c, t, 1.12, B2[0], B2[1], 40, 9, 0.45); KIT.flash(c, t, 1.13, B2[0], B2[1], 44, "#e8dcff", 0.25);
  },
});
CARDS.smoke = { n: "Smoke", style: "haze", home: "haze", vibe: "Living darkness: the shadows of your own units come loose, stand up with pale eyes and do the work. Sneaky and creepy, quiet and then sudden. The smoke is the smoke of the new map, as you see it when it is yours.", list: L };
KSM = { mshad: mshad, mcloud: mcloud, mburst: mburst, meyes: meyes, mpool: mpool };
})();
