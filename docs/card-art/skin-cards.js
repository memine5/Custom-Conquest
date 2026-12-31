/* ===== The cards of the decks, part 1: Blood, Spark, Pact, Salt, Stone, Smoke, Nature (his answers: themes.md, last part) ===== */
(function () {
var S = KIT.seg, up = fseg, rnd = KIT.rnd, L = {};

/* ---------- Blood: flesh with eyes ---------- */
function fleye(c, x, y, r, o, l, r0) {
  eoval(c, x, y, r + 4.6, r + 3.6, BA.o); eoval(c, x, y, r + 2.6, r + 1.8, "#a3303a"); eoval(c, x - r * 0.3, y - r * 0.5, r * 0.8, r * 0.4, "#cf5a5c");
  if (o < 0.08) { c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x, y + r * 0.8, x + r, y); c.lineWidth = 2.4; c.strokeStyle = "#4a0a14"; c.stroke(); return; }
  c.save(); c.beginPath(); c.moveTo(x - r - 1, y); c.quadraticCurveTo(x, y - r * 1.9 * o, x + r + 1, y); c.quadraticCurveTo(x, y + r * 1.9 * o, x - r - 1, y); c.closePath(); c.fillStyle = "#fbe9d2"; c.fill(); c.save(); c.clip(); var X = x + l[0] * r * 0.42, Y = y + l[1] * r * 0.3; eoval(c, X, Y, r * 0.62, r * 0.62, "#d9a521"); eoval(c, X, Y, r * 0.3, r * 0.5, "#1c0508"); eoval(c, X - r * 0.2, Y - r * 0.24, r * 0.15, r * 0.15, "#fff"); c.restore(); c.lineWidth = 2.2; c.strokeStyle = "#4a0a14"; c.stroke(); c.restore();
}
/* a small tendril: root, direction, length, width, how curled up it is (0 = straight), t = it wriggles by u */
function tendril(c, x, y, b, len, wd, curl, u, t) {
  var n = 11, P = [], A = [], B = [], i, X = x, Y = y, q = b; for (i = 0; i <= n; i++) { var s = i / n; P.push([X, Y, q, wd * (1 - 0.8 * s)]); q = b + curl * s * s * 4.4 + u * s * (0.95 * Math.sin(t * 4.6 - s * 3.4) + 0.4 * Math.sin(t * 2.3 + s * 2)); X += (Math.cos(q) * len) / n; Y += (Math.sin(q) * len) / n; }
  P.forEach(function (p) { var k = p[3] / 2, S = Math.sin(p[2]), C = Math.cos(p[2]); A.push([p[0] - S * k, p[1] + C * k]); B.unshift([p[0] + S * k, p[1] - C * k]); }); var Q = A.concat(B); skpath(c, Q, 0); c.lineJoin = "round"; c.lineWidth = 5; c.strokeStyle = BA.o; c.stroke(); c.fillStyle = "#a82a38"; c.fill(); skline(c, P.slice(1, 9).map(function (p) { return [p[0] + Math.sin(p[2]) * p[3] * 0.18, p[1] - Math.cos(p[2]) * p[3] * 0.18]; }), "#e06a68", 1.5);
}
L.blood = { f: "Creepster", fs: 19, n: "#5a0712", p: "#8b3f36", t: "#380a0e", bt: "#ffd9cc", pad: [20, 17, 19, 15], w: "A lump of living flesh. In your hand its eyes are shut. Point at it and it squirms, and all its eyes open and look at you, and the small tendrils round the edge uncurl and reach out.",
  bg: function (c, w, h, a, t) {
    [[0.4, 0, -1.75, 25, 1], [0.6, 0, -1.3, 20, -1], [1, 0.15, -0.45, 24, 1], [1, 0.59, 0.1, 26, -1], [0.96, 0.97, 0.8, 24, 1], [0.76, 1, 1.4, 19, -1], [0.52, 1, 1.7, 26, 1], [0.08, 0.98, 2.4, 23, -1], [0, 0.75, 3.0, 21, 1], [0, 0.27, 3.4, 26, -1]].forEach(function (q, i) { var e = Math.max(0, Math.min(1, a * 1.6 - 0.06 * i)), X = q[0] * w, Y = q[1] * h; tendril(c, X - Math.cos(q[2]) * 5, Y - Math.sin(q[2]) * 5, q[2], 6 + q[3] * (0.72 + 0.38 * e), 8.4, q[4] * (1 - 0.9 * e), e, t + i * 1.3); });
    var P = skrim(w, h, 21, 3.4, 3, { cut: 9, wob: function (i) { return (i % 2 ? 3 : -1) + a * 2.6 * Math.sin(t * 5.4 + i * 1.7); } }), g = skgrad(c, h, ["#b93440", "#8c1f2d", "#64101f"]); skfill(c, P, 1, g, 3.4);
    c.save(); skpath(c, P, 1); c.clip(); P.forEach(function (p, i) { var x = p[0] + (w / 2 - p[0]) * 0.06, y = p[1] + (h / 2 - p[1]) * 0.05; if (i % 2) { eoval(c, x, y, 10, 8, "#d1545a"); eoval(c, x - 2, y - 3, 5, 3, "#ee8f88"); } else eoval(c, x, y, 7, 9, "#6b1220"); }); c.restore();
    var Q = skrim(w, h, 24, 3.6, 9, { in: 12, cut: 9, wob: function (i) { return a * 1.3 * Math.sin(t * 5.4 + i * 1.7 + 1); } }); Q.forEach(function (p, i) { if (i % 2) return; var x = p[0] - w / 2, y = p[1] - h / 2, l = Math.hypot(x, y); skline(c, [[p[0] - (x / l) * 5, p[1] - (y / l) * 5], [p[0] + (x / l) * 7, p[1] + (y / l) * 7]], "#4a0a14", 4.6); }); skfill(c, Q, 1, skgrad(c, h, ["#f0b8a0", "#dd947e"]), 2.4, "#6b1220");
    c.save(); skpath(c, Q, 1); c.clip(); c.globalAlpha = 0.34; skline(c, dline([[w - 12, h * 0.34], [w - 30, h * 0.42], [w - 26, h * 0.56], [w - 52, h * 0.64]], 6), "#a3303a", 2.4); skline(c, dline([[w - 26, h * 0.56], [w - 14, h * 0.66]], 4), "#a3303a", 1.8); skline(c, dline([[12, h * 0.72], [30, h * 0.66], [38, h * 0.74]], 6), "#a3303a", 2); c.restore();
  },
  bn: function (c, x, y, w, h, i) { skfill(c, skrim(w, h, 11, 1.4, 5 + i * 9, { cut: 4 }).map(function (p) { return [p[0] + x, p[1] + y]; }), 1, "#8c1f2d", 2.2, "#3a0710"); c.beginPath(); c.moveTo(x + 6, y + 4); c.lineTo(x + w - 8, y + 3.6); c.lineWidth = 2; c.strokeStyle = "#c9505a"; c.stroke(); },
  top: function (c, w, h, a, t, X) { [[0.2, 0.0, 7.5], [0.8, 0.005, 9], [1.0, 0.38, 7], [0.0, 0.52, 8.5], [0.99, 0.8, 8.5], [0.3, 1.0, 7]].forEach(function (e, i) { var o = Math.max(0, Math.min(1, a * 1.9 - 0.14 * i)) * (Math.sin(t * 1.9 + i * 2.1) > 0.975 ? 0.1 : 1); fleye(c, e[0] * w, e[1] * h, e[2], o, X.l || [0, 0]); }); },
};

/* ---------- Spark: almost burned up ---------- */
L.spark = { f: "'New Rocker'", fs: 18, n: "#ff9a35", sh: "rgba(255,90,10,.35)", p: "#c8713a", t: "#ffd9a0", bt: "#ffc27a", pad: [14, 13, 13, 12], w: "Paper that is almost burned up: black, crumbled at the edge, with embers in its cracks. Point at it and the cracks flare up and embers rise.",
  bg: function (c, w, h, a, t) {
    var P = skrim(w, h, 8, 3.2, 21, { cut: 4 }), f = 0.5 + 0.5 * Math.sin(t * 7), G = a * (0.7 + 0.3 * f), n; P = P.filter(function (p) { return p[0] + (h - p[1]) > 20 && w - p[0] + p[1] > 17; });
    if (a > 0 && !SKQ) { c.save(); c.globalAlpha = G * 0.5; skfill(c, P, 0, null, 15, "#ff6a1e"); c.globalAlpha = G * 0.6; skfill(c, P, 0, null, 9, "#ff8a2e"); c.restore(); }
    skfill(c, P, 0, skgrad(c, h, ["#33241b", "#1f1512", "#120c0b"]), 5, "#0c0707"); skfill(c, P, 0, null, 2 + 0.8 * G, mapMix("#d9541a", "#ffc45a", G));
    c.save(); skpath(c, P, 0); c.clip(); [[0.3, 0.45, 0.42, 0.3], [0.72, 0.6, 0.34, 0.24], [0.5, 0.2, 0.36, 0.14]].forEach(function (q) { sksoft(c, q[0] * w, q[1] * h, q[2] * w, "96,68,48", 0.55); });
    [[[0, 0.3], [0.06, 0.34], [0.045, 0.42], [0.09, 0.47]], [[1, 0.2], [0.93, 0.26], [0.955, 0.34], [0.91, 0.4]], [[1, 0.7], [0.92, 0.66], [0.87, 0.73], [0.77, 0.71]], [[0.42, 0], [0.45, 0.055], [0.55, 0.06], [0.58, 0.1]], [[0, 0.74], [0.08, 0.7], [0.13, 0.76]], [[0.62, 1], [0.6, 0.95], [0.68, 0.92]]].forEach(function (q) { var R = q.map(function (p) { return [p[0] * w, p[1] * h]; }), j = function (k, col) { for (n = 1; n < R.length; n++) skline(c, [R[n - 1], R[n]], col, k * (1 - 0.22 * n)); }; if (a > 0) { c.globalAlpha = G * 0.45; j(15, "#ff6a1e"); c.globalAlpha = 1; } j(6, "#090505"); j(3 + G, mapMix("#c7430f", "#ff8a2e", G)); j(1 + 0.8 * G, mapMix("#ff8a2e", "#fff0b0", G)); }); c.restore(); if (a > 0) femb(c, t, w * 0.5, h * 0.98, w * 0.96, h * 1.06, 11, a);
  },
  bn: function (c, x, y, w, h, i, a) { skfill(c, skrim(w, h, 7, 1.3, 31 + i * 7, { cut: 3 }).map(function (p) { return [p[0] + x, p[1] + y]; }), 0, "#2b1c16", 1.7, mapMix("#a33c12", "#ff9a3a", a)); },
};

/* ---------- Pact: the fae contract ---------- */
function proll(c, w, y, H) { sfil(c, "M-2 " + (y - H / 2) + "H" + (w + 2) + "V" + (y + H / 2) + "H-2Z", "#efdfba", 2.8); sfil(c, "M-2 " + (y + 1) + "H" + (w + 2) + "V" + (y + H / 2 - 1.2) + "H-2Z", "#cfb283", 0); [-2, w + 2].forEach(function (x) { eoval(c, x, y, 5.2, H / 2 + 1.4, BA.o); eoval(c, x, y, 3.4, H / 2 - 0.8, "#b9925c"); eoval(c, x, y, 1.5, H / 5, "#5e3a20"); }); }
var PTK = { c: "#5b2f7c", h: "#a877cf", th: 2.6 }, SIGN = [[0, 0], [4, -8], [7, -3], [5, 3], [10, -2], [14, -7], [16, 1], [21, -3], [24, 1], [29, -5], [31, 2], [38, -1], [46, -3], [55, 0]];
L.pact = { f: "'Berkshire Swash'", fs: 16, n: "#5b2380", p: "#8d6a9c", t: "#3a2440", bt: "#fff0ff", pad: [18, 17, 18, 16], foot: 13, w: "A contract of the Fae with a thorny edge, signed and sealed. Point at it: the seal glows, the signature writes itself anew and a butterfly comes to sit on it.",
  bg: function (c, w, h, a, t) {
    sfil(c, "M3 6H" + (w - 3) + "V" + (h - 6) + "H3Z", skgrad(c, h, ["#fdf3d8", "#f6e6c2", "#ead3a4"]), 2.6); c.save(); c.beginPath(); c.rect(3, 6, w - 6, h - 12); c.clip(); c.globalAlpha = 0.5; sksoft(c, w * 0.8, h * 0.3, 40, "214,178,120", 0.5); sksoft(c, w * 0.2, h * 0.7, 36, "214,178,120", 0.5); c.restore();
    [7, w - 7].forEach(function (x, j) { var P = [], i, n = Math.round(h / 9); for (i = 0; i <= n; i++) P.push([x + 2 * Math.sin(i * 1.15 + j * 2), 14 + ((h - 28) * i) / n]); nvine(c, P, 3.2, PTK, 1); });
    var y = h - 46, u = a > 0.02 ? up(t, 0.25, 1.15) : 1; skline(c, [[w * 0.36, y + 5], [w - 18, y + 5]], "#b79a6e", 1.2); var k = (w - 24 - w * 0.36) / 57, Q = dline(SIGN.map(function (p) { return [w * 0.36 + 2 + p[0] * k, y + p[1]]; }), 5); if (u > 0.02) skline(c, dpre(Q, u), "#6a2a94", 1.9); if (u > 0.02 && u < 1) sksoft(c, dpre(Q, u).pop()[0], dpre(Q, u).pop()[1], 9, "232,150,255", 0.9);
    c.fillStyle = "#8d6a9c"; c.font = "italic 700 9px Alegreya, Georgia, serif"; c.fillText("signed", 17, y + 5);
    proll(c, w, 6, 13); proll(c, w, h - 6, 13); [[6, 21, 0], [w - 6, 21, 1], [6, h - 19, 3], [w - 6, h - 19, 0]].forEach(function (q, i) { ptflow(c, q[0], q[1], 0.46 + 0.05 * a * Math.sin(t * 3 + i), i, 1, PTF[q[2]]); });
  },
  bn: function (c, x, y, w, h, i, a) { [[2, "#3b1650"], [0, "#b153c9"]].forEach(function (q) { skfill(c, skrim(w + 2 * q[0], h + 2 * q[0], 10, 1.1, 60 + i * 5, { cut: 6 }).map(function (p) { return [p[0] + x - q[0], p[1] + y - q[0]]; }), 1, q[1]); }); c.lineWidth = 1.4; c.strokeStyle = "rgba(70,20,95,.55)"; drr(c, x + 3.5, y + 3.5, w - 7, h - 7, 6); c.stroke(); skline(c, [[x + 7, y + 3], [x + w * 0.45, y + 2.6]], "#e8a8f4", 1.8); },
  top: function (c, w, h, a, t) { var x = w / 2; if (a > 0) sksoft(c, x, 5, 34, "232,140,255", a * (0.75 + 0.25 * Math.sin(t * 5))); ptwax(c, x, 5, 11, mapMix("#b153c9", "#ee8cff", a * 0.6)); if (a > 0.05) { var u = up(t, 0.1, 1.1), X = w - 12 + 60 * (1 - u) * Math.cos(t * 5), Y = 3 - 46 * (1 - u) + 8 * Math.sin(t * 9) * (1 - u); c.save(); c.globalAlpha *= Math.min(1, a * 1.5); ptfly(c, X, Y, 0.66, 0.35, u < 1 ? Math.abs(Math.cos(t * 16)) : 0.55 + 0.45 * Math.cos(t * 3.2)); c.restore(); } },
};

/* ---------- Salt: a drowned tablet ---------- */
/* seaweed: a ruffled ribbon along points from its root to its tip, a = how much it sways, k = its own beat */
function weed(c, P, w, col, a, t, k) {
  var Q = dline(P, 6), n = Q.length - 1, A = [], B = [], i, v, m; Q = Q.map(function (p, i) { var v = i / n; return [p[0] + a * 7 * v * Math.sin(t * 2.6 - v * 3 + k), p[1] + a * 2 * v * Math.cos(t * 2.2 - v * 3 + k)]; });
  for (i = 0; i <= n; i++) { v = i / n; var p = Q[Math.max(0, i - 1)], q = Q[Math.min(n, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = -(q[1] - p[1]) / l, y = (q[0] - p[0]) / l; m = w * Math.min(1, 0.55 + v * 2) * Math.pow(1 - v, 0.45) * 0.5; var d = m * (1 + 0.2 * Math.sin(i * 1.5 + k)), e = m * (1 + 0.2 * Math.sin(i * 1.5 + k + 2.4)); A.push([Q[i][0] + x * d, Q[i][1] + y * d]); B.unshift([Q[i][0] - x * e, Q[i][1] - y * e]); }
  skfill(c, A.concat(B), 1, col, 2.8); skline(c, Q.slice(1, Math.round(n * 0.8)), mapMix(col, "#10251c", 0.5), 1.8); skline(c, A.slice(2, Math.round(n * 0.6)).map(function (p, i) { return [p[0] * 0.65 + Q[i + 2][0] * 0.35, p[1] * 0.65 + Q[i + 2][1] * 0.35]; }), mapMix(col, "#f2ffd8", 0.5), 1.5);
}
/* a barnacle: a ribbed cone seen from the front, r = its size, u = how far it is open (its feathers wave) */
function barna(c, x, y, r, u, t, k) {
  if (u > 0.05) for (var j = -2; j <= 2; j++) { var g = j * 0.42 + 0.22 * Math.sin(t * 4 + k), L = r * (1.35 - 0.12 * Math.abs(j)) * u; [[BA.o, 3.6], ["#f6c9b4", 1.8]].forEach(function (q) { c.beginPath(); c.moveTo(x, y - r * 0.55); c.quadraticCurveTo(x + Math.sin(g) * L * 0.5, y - r * 0.6 - L * 0.75, x + Math.sin(g) * L * 1.15, y - r * 0.55 - Math.cos(g) * L); c.lineWidth = q[1]; c.strokeStyle = q[0]; c.stroke(); }); }
  skfill(c, [[x - r, y + r * 0.62], [x - r * 0.82, y + r * 0.1], [x - r * 0.46, y - r * 0.66], [x + r * 0.46, y - r * 0.66], [x + r * 0.82, y + r * 0.1], [x + r, y + r * 0.62], [x + r * 0.4, y + r * 0.86], [x - r * 0.4, y + r * 0.86]], 0, skgrad2(c, y - r, y + r, "#fbf6ea", "#b9b3a4"), 2.6);
  [-0.42, 0, 0.42].forEach(function (d) { skline(c, [[x + d * r * 0.6, y - r * 0.3], [x + d * r * 1.35, y + r * 0.62]], "#8f8a7c", 1.5); }); eoval(c, x, y - r * 0.62, r * 0.52, r * 0.3, BA.o); eoval(c, x, y - r * 0.6, r * 0.34, r * 0.16, u > 0.05 ? "#8a4a48" : "#4a4a48");
}
function skgrad2(c, y0, y1, a, b) { var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
/* algae that creep in from an edge: P = where they reach in to, going along the edge */
function algae(c, P, col) { skfill(c, P.map(function (p) { return [p[0], p[1] + 2.4]; }), 1, "rgba(18,38,30,.45)"); skfill(c, P, 1, col, 1.8, "#1f4a2c"); }
L.sleet = { f: "Metamorphous", fs: 15, n: "#8dffb8", ln: "#1c2b2a", p: "#16282b", t: "#050b0d", bt: "#e4f7ee", pad: [18, 20, 15, 14], outd: 4, w: "An old stone tablet, dark and wet, dredged up from the bottom of the sea, with barnacles, algae and seaweed on it. Its name is carved into the stone and glows with green algae. Point at it: the seaweed sways as in a current, the barnacles open, bubbles rise and the eye in the stone looks at you.",
  bg: function (c, w, h, a, t) {
    weed(c, [[w - 40, h - 14], [w - 38, h + 4], [w - 43, h + 15], [w - 38, h + 29]], 14, "#8a8f2e", a, t, 1); weed(c, [[w - 58, h - 14], [w - 57, h + 3], [w - 53, h + 11], [w - 57, h + 21]], 12, "#3f9a56", a, t, 4); weed(c, [[w - 22, h - 16], [w - 21, h + 4], [w - 16, h + 16], [w - 21, h + 31]], 15, "#3f9a56", a, t, 2.4); weed(c, [[w * 0.3, 10], [w * 0.27, -6], [w * 0.2, -13], [w * 0.13, -22]], 9, "#3f9a56", a, t, 0.6);
    var R = skrim(w, h, 19, 2.8, 77, { cut: 12 }); skfill(c, R, 0, skgrad(c, h, ["#75868a", "#58686c", "#3b494e"]), 3.4); c.save(); skpath(c, R, 0); c.clip(); c.lineWidth = 6; c.strokeStyle = "rgba(48,62,62,.5)"; c.save(); c.translate(-2, -2.4); skpath(c, R, 0); c.stroke(); c.restore(); c.lineWidth = 4.4; c.strokeStyle = "rgba(196,220,222,.6)"; c.save(); c.translate(1.6, 1.8); skpath(c, R, 0); c.stroke(); c.restore();
    skfill(c, skrim(w, h, 22, 1, 5, { in: 9, cut: 9 }), 0, skgrad(c, h, ["#90a1a3", "#82949a", "#74868c"]), 1.6, "#45555a"); /* wet: a soft shine across the stone and bright wet edges */ c.save(); skpath(c, skrim(w, h, 22, 1, 5, { in: 9, cut: 9 }), 0); c.clip(); skfill(c, [[0, 0], [w, 0], [w, h * 0.2], [w * 0.9, h * 0.3], [w * 0.84, h * 0.16], [w * 0.62, h * 0.13], [w * 0.56, h * 0.22], [w * 0.48, h * 0.12], [w * 0.2, h * 0.15], [0, h * 0.24]], 1, "rgba(40,58,66,.2)"); skfill(c, [[0, h], [0, h * 0.8], [w * 0.2, h * 0.72], [w * 0.45, h * 0.79], [w * 0.7, h * 0.68], [w, h * 0.74], [w, h]], 1, "rgba(40,58,66,.26)"); c.restore(); skline(c, [[5, h * 0.44], [4.4, h * 0.56], [5.6, h * 0.66]], "#dcf3f4", 2.6); skline(c, [[w * 0.68, 5], [w * 0.8, 4.6]], "#dcf3f4", 2.6); [[0.935, 0.25, 2.6], [0.925, 0.53, 3], [0.07, 0.72, 2.8]].forEach(function (q) { var x = w * q[0], y = h * q[1], r = q[2]; skfill(c, [[x, y - r * 2.4], [x + r, y], [x + r * 0.7, y + r * 0.9], [x - r * 0.7, y + r * 0.9], [x - r, y]], 1, "#b9d6da", 1.4, "#33464c"); eoval(c, x - r * 0.25, y, r * 0.32, r * 0.4, "#fff"); }); skline(c, [[w * 0.36, h - 5], [w * 0.52, h - 5.4]], "#a9c4c8", 2.2);
    [[[1, 0.33], [0.93, 0.365], [0.955, 0.41], [0.91, 0.46]]].forEach(function (q) { q = q.map(function (p) { return [p[0] * w, p[1] * h]; }); skline(c, q.map(function (p) { return [p[0] + 1.2, p[1] + 1.4]; }), "rgba(205,228,230,.7)", 1.6); skline(c, q, "#28353a", 2); });
    algae(c, [[-6, -6], [w * 0.34, -6], [w * 0.3, 7], [w * 0.2, 6], [w * 0.13, 13], [9, 15], [11, h * 0.2], [5, h * 0.27], [8, h * 0.35], [-6, h * 0.4]], "#5fae58"); algae(c, [[w + 6, h * 0.5], [w - 6, h * 0.56], [w - 10, h * 0.66], [w - 5, h * 0.74], [w - 11, h * 0.84], [w - 9, h - 10], [w * 0.8, h - 8], [w * 0.68, h - 4], [w * 0.6, h + 6], [w + 6, h + 6]], "#4a9a5e"); algae(c, [[-6, h * 0.72], [5, h * 0.77], [8, h * 0.88], [16, h - 8], [w * 0.3, h - 5], [w * 0.38, h + 6], [-6, h + 6]], "#5fae58"); c.restore();
  },
  bn: function (c, x, y, w, h, i) { skfill(c, skrim(w, h, 13, 1, 15 + i * 4, { cut: 4 }).map(function (p) { return [p[0] + x, p[1] + y]; }), 0, "#2b3f44", 2.2, "#18211f"); skline(c, [[x + 5, y + 3], [x + w - 7, y + 3]], "#90aaa7", 1.6); },
  top: function (c, w, h, a, t, X) {
    var x = w * 0.52, y = 5, u = a, i; if (a > 0) sksoft(c, x, y, 30, "120,245,205", 0.75 * a); eoval(c, x, y, 21, 13, BA.o); eoval(c, x, y, 18.4, 10.4, "#687a7e"); eoval(c, x, y + 1, 14.8, 7.8, "#26312f"); if (a > 0.1) beye(c, x, y + 0.6, 13.8, a * (Math.sin(t * 1.7) > 0.98 ? 0.1 : 0.92), (X.l || [0])[0]); else { eoval(c, x, y, 14.6, 7.8, "#56676c"); eoval(c, x, y - 1.4, 11.5, 4.6, "#879a9e"); c.beginPath(); c.moveTo(x - 14, y + 0.5); c.quadraticCurveTo(x, y + 9.5, x + 14, y + 0.5); c.lineWidth = 2.8; c.strokeStyle = "#18211f"; c.stroke(); }
    weed(c, [[13, -7], [3, 1], [-4, h * 0.15], [3, h * 0.29], [-4, h * 0.42], [2, h * 0.54]], 12, "#3f9a56", a, t, 0); weed(c, [[24, -5], [11, -2], [7, h * 0.11], [-1, h * 0.21], [4, h * 0.32]], 10, "#8a8f2e", a, t, 1.7); weed(c, [[w + 2, h * 0.58], [w - 5, h * 0.67], [w + 3, h * 0.77], [w - 3, h * 0.88], [w + 5, h + 2]], 11, "#8a8f2e", a, t, 3);
    [[w - 25, 4, 7.5], [w - 3, 22, 8], [w - 8, 5, 12.5]].forEach(function (q, i) { barna(c, q[0], q[1], q[2], u, t, i * 1.7); }); [[25, h - 1, 7.5], [2, h - 24, 8], [8, h - 5, 13]].forEach(function (q, i) { barna(c, q[0], q[1], q[2], u, t, i * 1.7 + 1); });
    if (a > 0.05) for (i = 0; i < 5; i++) { var v = (t * 0.42 + i * 0.23) % 1, L = i % 2, r = (3 + (i % 3) * 1.3) * Math.min(1, v * 5) * Math.min(1, (1 - v) * 6) * a, bx = (L ? w - 4 : 4) + 5 * Math.sin(v * 9 + i), by = L ? 0 - 26 * v : h - 14 - v * h * 0.62; if (r < 0.5) continue; eoval(c, bx, by, r + 1.6, r + 1.6, BA.o); eoval(c, bx, by, r, r, "#bdeee4"); eoval(c, bx - r * 0.3, by - r * 0.3, r * 0.34, r * 0.34, "#fff"); }
  },
};

/* ---------- Stone: a golem too fat to move ---------- */
/* its body: a big round lump, widest low down */
function gbelly(w, h) { var P = [], i, n = 20; for (i = 0; i < n; i++) { var b = ((i + 0.5) / n) * 6.2832, S = Math.sin(b), C = Math.cos(b), e = 0.56, y = h * 0.51 + (S < 0 ? -1 : 1) * Math.pow(Math.abs(S), e) * (h * 0.5), f = Math.max(0, 1 - Math.pow((y / h - 0.64) / 0.5, 2)), j = (KIT.rnd(i + 3) - 0.5) * 4; P.push([w / 2 + (C < 0 ? -1 : 1) * Math.pow(Math.abs(C), e) * (w / 2 - 3 + 9 * f + j), y + j * 0.4]); } return P; }
/* what the dozing golem does t seconds after he was woken: J arms and feet thrown up, e eyes open, p size of the pupils, l where he looks, y head up or down, m mouth, b brows */
function gstart(a, t, hold) {
  if (hold) return { f: 0.5 * a * Math.sin(t * 9), J: a, e: a, p: 1, l: Math.sin(t * 3), y: 1 - a, r: 0.07 * a * Math.sin(t * 6), m: a, b: a, k: 0 }; if (a <= 0) return { f: 0, J: 0, e: 0, p: 1, l: 0, y: 1, r: 0, m: 0, b: 0, k: 0 };
  var l = akf(t, [0.7, 0, 0.86, -1, 1.2, -1, 1.42, 1, 1.78, 1, 1.96, 0]), J = akf(t, [0, 0, 0.09, 1.25, 0.18, 1, 0.5, 1, 0.92, 0]), sh = J * Math.sin(t * 46);
  return { f: t < 1.7 ? Math.sin(t * 13) * Math.pow(1 - t / 1.7, 2) * 1.15 : 0, J: J + 0.07 * sh, e: a * akf(t, [0, 0, 0.06, 1.35, 0.55, 1.3, 0.75, 1, 1.9, 0.95, 2.16, 0.32, 2.28, 0.72, 2.6, 0.2, 2.7, 0.4, 2.95, 0]), p: akf(t, [0, 0.55, 0.6, 0.55, 0.8, 1]), l: l, y: 1 + akf(t, [0, 0, 0.08, -3, 0.2, -2.4, 0.55, -2.2, 0.8, -1, 1.9, -1, 2.18, 4, 2.3, 0, 2.62, 5, 2.74, 2.6, 3.05, 0]), r: 0.03 * sh + 0.09 * l + akf(t, [1.96, 0, 2.6, 0.1, 3.05, 0]), m: akf(t, [0, 0, 0.07, 1.35, 0.5, 1.2, 0.8, 0.5, 1.7, 0.4, 1.95, 0]), b: akf(t, [0, 0, 0.07, 2, 0.55, 1.8, 0.8, 0.8, 1.9, 0.6, 2.2, 0]), k: Math.sin(t * 24) };
}
/* his apron: a blueprint tied round the belly. f = flutter of the lower edge */
function gapron(c, w, h, f) {
  var O = [[29, 20], [w - 29, 20], [w - 21, 24], [w - 11, 33.5], [w - 8, h * 0.5], [w - 9, h - 9]], i, n = 8, e = function (u) { return h - 7 + (f ? 5.5 * f * Math.sin(u * 9.4 + 0.6) - 3.5 * Math.abs(f) : 0); }; for (i = 0; i <= n; i++) O.push([w - 10 - ((w - 20) * i) / n, e(i / n)]); O.push([9, h - 9], [8, h * 0.5], [11, 33.5], [21, 24]);
  /* strings round the belly and straps over the shoulders */
  [[[-14, h * 0.6 - 3 + 3 * f], [9, h * 0.6]], [[w + 14, h * 0.6 - 3 + 3 * f], [w - 9, h * 0.6]], [[36, 22], [w / 2 - 38, -9]], [[w - 36, 22], [w / 2 + 38, -9]]].forEach(function (q) { skline(c, q, BA.o, 10); skline(c, q, "#2b62ad", 5.2); });
  skpath(c, O, 0); c.fillStyle = "#1f5199"; c.fill(); c.save(); c.clip(); c.lineCap = "butt"; for (i = 0; i < 2; i++) { c.beginPath(); for (var x = 13 + (i ? 0 : 9); x < w; x += i ? 36 : 9) { c.moveTo(x, 0); c.lineTo(x, h); } for (var y = 16 + (i ? 0 : 9); y < h; y += i ? 36 : 9) { c.moveTo(0, y); c.lineTo(w, y); } c.lineWidth = i ? 1 : 0.6; c.strokeStyle = i ? "rgba(190,220,255,.26)" : "rgba(190,220,255,.13)"; c.stroke(); } c.restore();
  var N = O.map(function (p) { return [w / 2 + (p[0] - w / 2) * (1 - 6 / w), h / 2 + (p[1] - h / 2) * (1 - 6 / h)]; }); skpath(c, N, 0); c.lineWidth = 1.3; c.strokeStyle = "rgba(225,240,255,.8)"; c.stroke(); skpath(c, O, 0); c.lineWidth = 2.8; c.strokeStyle = BA.o; c.stroke();
}
L.stone = { doze: 3.1, f: "Allerta Stencil", fw: "400", fs: 16, name: function (s) { return s.toUpperCase(); }, n: "#ffffff", p: "#b9d6f7", t: "#f3f8ff", bt: "#f4efe2", pad: [18, 28, 18, 17], w: "A stone golem that is much too fat to move, in a builder's apron made from a blueprint, with the words on it in white. In your hand it dozes. Tap it and it is startled awake: eyes wide open, arms and feet in the air. It looks left and right, finds nothing, nods twice and is asleep again. Its body never moves, it is far too heavy.",
  bg: function (c, w, h, a, t, X) {
    /* X.hold = carried away: one arm and the feet are held, the other arm waves goodbye */
    var g = gstart(a, t, X.hold);
    /* arms: short and thick, from behind the belly */
    [-1, 1].forEach(function (s) { var y = h * 0.35, b = 0.72 - g.J * (X.hold ? 1.2 + 0.6 * Math.sin(t * 8.5 + (s > 0 ? 1.7 : 0)) : 1.6); if (X.hold && s > 0) b = 0.72 - 2.1 * X.hold; c.save(); var U = X.hold ? 0 : g.J; c.translate(s < 0 ? -4 - 3 * U : w + 4 + 3 * U, y - 11 * U); c.scale(s, 1); c.rotate(b); sfil(c, "M-6 -10L13 -9L15 8L-6 11Z", s < 0 ? STO : STD2, 3.2); sfil(c, "M11 -10L20 -11L26 -3L24 7L15 11L10 5Z", s < 0 ? STO : STD2, 3.2); skline(c, [[14, -7], [20, -7.6]], s < 0 ? STH : "#96917f", 2.6); skline(c, [[24, 1], [18, 1.6]], "#5f5850", 2); c.restore(); });
    /* a tiny head that sinks into its chins */
    c.save(); c.translate(w / 2, 0); c.rotate(g.r); c.translate(0, g.y); c.scale(0.9, 0.9); sfil(c, "M-23 14L-24 -11L-15 -26L13 -27L23 -14L22 14Z", STO, 3.2); sfil(c, "M12 -26L22 -14L21 12L13 12Z", "rgba(70,62,56,.28)", 0); sfil(c, "M-20 -13L-13 -24L-2 -24.6L-12 -14Z", "rgba(246,241,226,.6)", 0);
    sfil(c, "M0 -29C10 -31 22 -28 25 -15C27 -8 22 -5 19 -11Q14 -15 11 -20Q3 -20 0 -29Z", "#6d9a45", 2.6); var o = g.e;
    [-9, 9].forEach(function (x) { if (o < 0.15) { c.beginPath(); c.moveTo(x - 4.4, -8.5); c.quadraticCurveTo(x, -4.4, x + 4.4, -8.5); c.lineWidth = 2.5; c.strokeStyle = BA.o; c.stroke(); } else { var z = Math.max(1, o); eoval(c, x, -8, 5.2 * z, 1 + 4.2 * o, BA.o); eoval(c, x, -8, 3.7 * z, 3.3 * o, "#ffe08a"); eoval(c, x + 1.7 * g.l, -7.8, 1.8 * g.p, Math.min(2.1 * g.p, 2.6 * o), BA.o); } }); skline(c, [[-15, -14 - 2 * g.b], [-3, -12.6 - 2 * g.b]], "#6f685f", 3.4); skline(c, [[3, -12.6 - 2 * g.b], [13, -14 - 2 * g.b]], "#6f685f", 3.4);
    if (g.m > 0.25) eoval(c, 0, 0.4, 5, 2.9 * g.m, BA.o); else skline(c, [[-5, 0], [0, 1], [5, 0]], BA.o, 2.4); c.restore();
    var P = gbelly(w, h); skfill(c, P, 0, skgrad(c, h, ["#cfc9ba", "#b8b2a3", "#9a9386"]), 3.4); c.save(); skpath(c, P, 0); c.clip();
    sfil(c, "M" + (w + 14) + " 10C" + (w - 2) + " " + h * 0.4 + " " + (w + 4) + " " + h * 0.8 + " " + (w - 34) + " " + (h + 4) + "H" + (w + 14) + "Z", "rgba(70,62,56,.26)", 0); sfil(c, "M4 " + h * 0.2 + "C8 4 24 5 40 4C22 9 14 16 11 " + h * 0.26 + "Z", "rgba(246,241,226,.7)", 0);
    /* chins, rolls at the sides, moss */
    c.beginPath(); c.moveTo(w / 2 - 28, 0); c.quadraticCurveTo(w / 2, 13, w / 2 + 28, 0); c.lineWidth = 2.6; c.strokeStyle = "#7a7368"; c.stroke();
    [[-10, 9, h * 0.52, 1], [-11, 8, h * 0.71, 1], [w + 10, w - 9, h * 0.52, 0], [w + 11, w - 8, h * 0.71, 0]].forEach(function (q) { c.beginPath(); c.moveTo(q[0], q[2] - 4); c.quadraticCurveTo((q[0] + q[1]) / 2, q[2] + 5, q[1], q[2] + 1); c.lineWidth = 2.8; c.strokeStyle = "#7a7368"; c.stroke(); }); sfil(c, "M-14 " + h * 0.8 + "C2 " + h * 0.8 + " 4 " + h * 0.9 + " 11 " + h * 0.93 + "C20 " + h * 0.95 + " 22 " + h + " 24 " + (h + 5) + "H-14Z", "#6d9a45", 2.2);
    [[[w + 6, h * 0.2], [w - 6, h * 0.23], [w - 3, h * 0.3], [w - 13, h * 0.36]], [[w + 12, h * 0.8], [w - 8, h * 0.83], [w - 5, h * 0.89], [w - 17, h * 0.94]], [[-12, h * 0.36], [4, h * 0.38], [2, h * 0.43], [10, h * 0.46]]].forEach(function (q) { skline(c, q, "#6f685f", 2.4); }); gapron(c, w, h, g.f); c.restore();
  },
  bn: function (c, x, y, w, h, i) { skfill(c, skrim(w, h, 14, 0.9, 8 + i * 5, { cut: 3.5 }).map(function (p) { return [p[0] + x, p[1] + y]; }), 0, "#6f685f", 2.4); skline(c, [[x + 4, y + 3], [x + w - 5, y + 3]], "#a29a8d", 1.8); },
  /* the soles of its little feet, in front of the belly */
  top: function (c, w, h, a, t, X) { var g = gstart(X.hold ? 0 : a, t); [-1, 1].forEach(function (s) { var J = g.J; c.save(); c.translate(w * (s < 0 ? 0.25 : 0.75), h + 4); c.rotate(s * (0.12 + J * (0.34 + 0.2 * g.k * s))); c.translate(0, -4 * J); sfil(c, "M-15 5L-14 -5L-6 -9H7L14 -5L15 6L8 10H-9Z", s < 0 ? STO : "#a39c8e", 3.2); eoval(c, 0, 1.6, 7.4, 4.4, "#8b8478"); [-8, -0.4, 7.4].forEach(function (x) { skline(c, [[x, -6.2], [x, -4.6]], "#5f5850", 2); }); c.restore(); }); },
};

/* ---------- Smoke: solid smoke ---------- */
function peek(c, x, y, z, a, f) { if (a <= 0.03 || SKQ) return; sksoft(c, x, y, 17 * z, "214,190,255", 0.5 * a); [-1, 1].forEach(function (s) { c.save(); c.translate(x + (s * 5.6 + f) * z, y); c.rotate(s * 0.32); c.scale(z, z * a); c.beginPath(); c.moveTo(-4.6, 0); c.quadraticCurveTo(0, -4.6, 4.6, 0); c.quadraticCurveTo(0, 3, -4.6, 0); c.fillStyle = "#f6f0ff"; c.fill(); c.restore(); }); }
L.smoke = { f: "'IM Fell English SC'", fs: 18, n: "#e6d8ff", sh: "#0d0716", p: "#a792cf", t: "#e9e0fb", bt: "#e6d8ff", pad: [14, 14, 14, 13], w: "Smoke that has gone solid, for now. It has no hard edge. Point at it: the smoke rolls and somebody looks out of it.",
  bg: function (c, w, h, a, t) {
    /* bold outlined smoke like the ball of the draw scene; the words stand on a calm dark ground */
    var P = skrim(w, h, 21, 2, 12, { cut: 10, even: 1, in: 5 }), v = t * a; if (SKQ) skfill(c, skrim(w, h, 24, 2, 12, { cut: 14, in: -2 }), 1, "#1a1028"); else { DEALH.puffs(c, P.map(function (p, i) { return [p[0] + 3 * a * Math.sin(i * 1.7 + v * 2.4), p[1] + 3 * a * Math.cos(i * 1.3 + v * 2.4), 13 + 5 * rnd(i) + 1.6 * a]; }), 1); /* inside the puffs fade away like the smoke on the map */ for (var f = 0; f < 9; f++) skfill(c, skrim(w, h, 26, 1, 5, { in: 1 + f * 1.5, cut: 13 }), 1, "rgba(33,21,50," + (0.16 + 0.05 * f) + ")", 0); }
    c.save(); c.globalAlpha = 0.5; c.lineCap = "round"; [[0.62, 0.1, 13], [0.2, 0.9, 10], [0.9, 0.62, 11]].forEach(function (q, i) { c.beginPath(); for (var n = 0; n <= 18; n++) { var A = n * 0.36 + v * 1.1 + i, R = q[2] * (1 - n / 22); c[n ? "lineTo" : "moveTo"](q[0] * w + Math.cos(A) * R * 1.3, q[1] * h + Math.sin(A) * R); } c.lineWidth = 2.6; c.strokeStyle = "rgba(150,128,190,.42)"; c.stroke(); }); c.restore();
    if (a > 0) peek(c, w * 0.73, h * 0.7 - 4 * a, 1.9, a * (Math.sin(t * 2.1) > 0.97 ? 0.1 : 1), Math.sin(t * 1.4) * 1.4);
  },
  bn: function (c, x, y, w, h, i) { DEALH.puffs(c, [0, 1, 2, 3].map(function (k) { return [x + 7 + ((w - 14) * k) / 3, y + h / 2 + (k % 2 ? 1.4 : -1.4), h * (0.5 + 0.06 * rnd(k + i))]; }), 1); drr(c, x + 6, y + 4, w - 12, h - 8, 6); c.fillStyle = "rgba(38,26,58,.7)"; c.fill(); },
};

/* ---------- Nature: bark and vines ---------- */
L.nature = { f: "Almendra", fw: "700", fs: 18, n: "#3b2207", p: "#8a6636", t: "#38220c", bt: "#fff0cf", pad: [17, 15, 16, 14], w: "A slice of wood with the bark still on it, and it is not dead at all: vines hold on to it. Point at it: they grow on and the bud opens.",
  bg: function (c, w, h, a, t) {
    var P = skrim(w, h, 13, 2.6, 41, { cut: 10 }); skfill(c, P, 1, skgrad(c, h, ["#805631", "#5f3c20"]), 3.4); c.save(); skpath(c, P, 1); c.clip(); P.forEach(function (p, i) { var x = p[0] + (w / 2 - p[0]) * 0.1, y = p[1] + (h / 2 - p[1]) * 0.08; if (i % 2) skline(c, [p, [x, y]], "#3d2412", 2.6); }); c.restore();
    var Q = skrim(w, h, 22, 1.8, 14, { in: 9, cut: 11 }); skfill(c, Q, 1, skgrad(c, h, ["#efd5a4", "#dcb87c"]), 2.4, "#4a2c14"); c.save(); skpath(c, Q, 1); c.clip(); for (var i = 1; i < 7; i++) { c.beginPath(); c.ellipse(w * 0.66, h * 0.7, i * w * 0.115, i * h * 0.108, 0.1, 0, 6.283); c.lineWidth = 1.7; c.strokeStyle = "rgba(160,108,54,.34)"; c.stroke(); } c.restore();
  },
  bn: function (c, x, y, w, h, i) { skfill(c, skrim(w, h, 12, 1.1, 71 + i * 4, { cut: 6 }).map(function (p) { return [p[0] + x, p[1] + y]; }), 1, "#4f7f35", 2.4); skline(c, [[x + 7, y + h - 5], [x + w - 8, y + h - 6]], "#335a22", 1.6); skline(c, [[x + 6, y + 4], [x + w * 0.5, y + 3.6]], "#86bf5e", 1.7); },
  top: function (c, w, h, a, t) {
    var g = 0.74 + 0.26 * a, sw = function (P, s) { return P.map(function (p, i) { return [p[0] + a * 1.6 * Math.sin(t * 3 + i * 0.3 + s), p[1]]; }); }, K = { c: NV.c, h: NV.h, lf: 6.6 };
    nvine(c, sw(dpre(dline([[w * 0.42, h + 3], [w * 0.2, h - 2], [2, h - 7], [-2, h * 0.8], [3, h * 0.66], [-3, h * 0.52], [2, h * 0.38], [-2, h * 0.26], [3, h * 0.16]], 4), g), 0), 5.4, K); nvine(c, sw(dpre(dline([[w * 0.5, 1], [w * 0.72, 5], [w - 10, 3], [w + 1, h * 0.1], [w - 2, h * 0.22], [w + 3, h * 0.36], [w - 1, h * 0.48], [w + 2, h * 0.6]], 4), g), 2), 5.4, K);
    nbud(c, w - 8, 12, 0.62 + 0.24 * a, a * 0.96); if (a > 0) KIT.trail && [0, 1, 2].forEach(function (i) { var v = (t * 0.45 + i / 3) % 1; c.save(); c.globalAlpha *= a * Math.sin(v * 3.14); eoval(c, w - 10 - 46 * v + 6 * Math.sin(v * 9 + i), -2 - 12 * Math.sin(v * 3 + i), 2.4, 2.4, "#ffe88a"); c.restore(); });
  },
};
/* drawings that the deck screens (docs/ui-art) use too */
Object.assign(SKH, { fleye: fleye, tendril: tendril, weed: weed, barna: barna, algae: algae, peek: peek, gstart: gstart });
skadd(L);
})();
