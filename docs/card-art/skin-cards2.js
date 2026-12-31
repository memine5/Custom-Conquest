/* ===== The cards of the decks, part 2: Beast, Chord, Eclipse, Arcana, Oath, Greed, Momentum ===== */
(function () {
var S = KIT.seg, up = fseg, rnd = KIT.rnd, L = {}, at = function (P, x, y) { return P.map(function (p) { return [p[0] + x, p[1] + y]; }); };

/* ---------- Beast: animal spirits (tothead = the carved mask of the Beast screen) ---------- */
function tothead(c, x, y, z, o, a, t) {
  c.save(); c.translate(x, y); c.scale(z, z); var j = 9 * o;
  [-1, 1].forEach(function (s) { sfil(c, "M" + s * 16 + "-18L" + s * 30 + "-32L" + s * 33 + "-8Z", "#a5662f", 3); sfil(c, "M" + s * 21 + "-17L" + s * 28 + "-25L" + s * 29 + "-11Z", "#d8443a", 1.6); });
  sfil(c, "M-22 " + (6 + j) + "H22L16 " + (19 + j) + "H-16Z", "#84481f", 3); if (o > 0.05) { sfil(c, "M-20 4H20V" + (9 + j) + "H-20Z", "#3a0c0c", 2.6); [-14, -5, 5, 14].forEach(function (q, i) { var l = i % 3 ? 5 : 8; sfil(c, "M" + (q - 3.4) + " " + (9 + j) + "H" + (q + 3.4) + "L" + q + " " + (9 + j - l) + "Z", "#fff3d6", 1.7); }); }
  sfil(c, "M-33-10C-30-24-12-27 0-25C12-27 30-24 33-10L27 4L14 9H-14L-27 4Z", "#b87236", 3.2); sfil(c, "M-8-25H8L5-9H-5Z", "#2f9e92", 2); [-1, 1].forEach(function (s) { sfil(c, "M" + s * 10 + "-20L" + s * 28 + "-19L" + s * 29 + "-14L" + s * 11 + "-12Z", "#f3e3c2", 1.8); });
  [-1, 1].forEach(function (s) { sfil(c, "M" + s * 8 + "-9L" + s * (25 + 1) + "-" + (12 + 2 * o) + "L" + s * 22 + "-3L" + s * 11 + "-3Z", a > 0.05 ? mapMix("#1b1210", "#ffcf3a", a) : "#1b1210", 2.2); if (a > 0.05) eoval(c, s * 16, -7, 1.8, 3.4, "#2a1008"); });
  sfil(c, "M-9-3H9L6 5H-6Z", "#2a1711", 2.4); sfil(c, "M-22 4L-6 6H6L22 4L20 9H-20Z", "#e2b06a", 2.2); [-15, 15].forEach(function (q) { sfil(c, "M" + (q - 4) + " 8H" + (q + 4) + "L" + q + " " + (17 + 3 * o) + "Z", "#fff3d6", 1.9); }); if (o > 0.05) [-7, 0, 7].forEach(function (q) { sfil(c, "M" + (q - 3) + " 8H" + (q + 3) + "L" + q + " 13Z", "#fff3d6", 1.6); });
  c.restore();
}
function zig(c, x, y0, y1, w, col) { var n = Math.max(3, Math.round((y1 - y0) / 11)), P = [], i; for (i = 0; i <= n; i++) P.push([x + (i % 2 ? w : -w), y0 + ((y1 - y0) * i) / n]); skline(c, P, BA.o, 5); skline(c, P, col, 2.6); }
/* Beast cards: an animal spirit leans over the card and holds it. BSAN = the animal of a card, the same as in its animation on the map. The carved head above (tothead) is only the mask of the Beast screen */
var BSAN = { "Pack Instinct": "wolf", "Call of the Wild": "wolf", Prowl: "jaguar", "Trapper’s Cache": "fox", "Tame the Brood": "bear", "Monster Hunter’s Creed": "bear", "Unleash the Pack": "wolf", Beastbreaker: "bear", "Scent Trail": "wolf", "Hidden Nest": "fox", "Trophy Pelts": "magpie", "Tribal Drums": "jaguar", Command: "eagle" }, BSB = ["#f09a45", "#a94e1c"];
/* half outlines (right side) of the heads seen from the front, e = ear, m = muzzle, p = paint */
var BSF = {
  wolf: { h: [[0, -20], [12, -21], [24, -13], [33, 1], [25, 5], [22, 13], [11, 20], [6, 27], [0, 28]], e: [[7, -17], [21, -32], [28, -9]], m: [[0, 0], [7, 4], [13, 13], [7, 24], [0, 26]], eye: [13, -4], nose: 13 },
  fox: { h: [[0, -17], [12, -18], [23, -10], [37, 3], [24, 9], [12, 18], [5, 27], [0, 28]], e: [[6, -14], [22, -34], [30, -5]], m: [[0, 12], [9, 13], [24, 7], [12, 18], [5, 26], [0, 27]], eye: [13, -2], nose: 18 },
  bear: { h: [[0, -22], [14, -22], [27, -13], [31, 1], [27, 14], [15, 24], [0, 27]], r: [23, -20, 10], m: [[0, 0], [10, 2], [15, 11], [10, 21], [0, 24]], eye: [13, -6], nose: 7 },
  jaguar: { h: [[0, -20], [13, -20], [27, -12], [32, 2], [27, 14], [14, 24], [0, 26]], r: [23, -19, 8], m: [[0, 3], [9, 5], [17, 12], [11, 21], [0, 23]], eye: [14, -4], nose: 8 },
  eagle: { h: [[0, -25], [13, -23], [23, -13], [24, 1], [18, 12], [27, 20], [13, 18], [0, 22]], eye: [12, -6], beak: [[0, -4], [8, -2], [9, 8], [4, 15], [0, 25]] },
  magpie: { h: [[0, -24], [12, -22], [21, -12], [21, 1], [13, 12], [0, 17]], eye: [11, -6], beak: [[0, -2], [6, 1], [4, 14], [0, 27]] },
};
function bsm(P) { return P.concat(P.slice(1, -1).reverse().map(function (p) { return [-p[0], p[1]]; })); }
/* shapes with one outline together: dark, cream, then their own colour [points, colour] */
function bsgrp(g, L) { [[BA.o, 8.4], [YC, 4.6]].forEach(function (k) { L.forEach(function (q) { g.lineWidth = k[1]; g.strokeStyle = k[0]; skpath(g, q[0]); g.stroke(); }); }); L.forEach(function (q) { skpath(g, q[0]); g.fillStyle = q[1]; g.fill(); }); }
function bspt(g, P, col, w) { skline(g, P, YD, w + 2.4); skline(g, P, col, w); }
/* a see-through part that sticks out behind the card: the outline only lies outside of it. No extra canvas: copying one cost ten times as much as the drawing */
function bsgho(g, P, f) { if (SKQ) return bsgrp(g, [[P, f]]); var i; g.save(); skpath(g, P); g.rect(-90, -90, 700, 900); g.clip("evenodd"); [[BA.o, 8.4], [YC, 4.6]].forEach(function (k) { skpath(g, P); g.lineWidth = k[1]; g.strokeStyle = k[0]; g.stroke(); }); g.restore(); g.save(); g.globalAlpha *= 0.76; skpath(g, P); g.fillStyle = f; g.fill(); g.restore(); }
function bshead(g, k, x, y, a, t, X) {
  var F = BSF[k], bird = !!F.beak, j = a * (0.6 + 0.4 * Math.sin(t * 7)), l = X.l || [0, 0], f = k === "eagle" ? "#f3d7ae" : k === "magpie" ? "#a94e1c" : BSB[0], d = "#a94e1c", tw = a * 5 * Math.max(0, Math.sin(t * 5.2) - 0.55) * 2; g.save(); g.translate(x, y); g.scale(0.9, 0.9); g.rotate(a * (0.07 * l[0] + 0.03 * Math.sin(t * 2.4)));
  var ear = [], fl = function (P, s) { return P.map(function (p) { return [p[0] * s, p[1]]; }); }; if (F.e) [-1, 1].forEach(function (s) { ear.push([yrot(fl(F.e, s), s * tw, 0, 0), f]); }); if (F.r) [-1, 1].forEach(function (s) { var P = []; for (var i = 0; i < 12; i++) P.push([s * F.r[0] + Math.cos(i * 0.5236) * F.r[2], F.r[1] - tw * 0.4 + Math.sin(i * 0.5236) * F.r[2]]); ear.push([P, f]); });
  if (!bird && a > 0.05) { bsgrp(g, [[bsm([[0, 12], [11, 12], [9, 25 + 3 * j], [0, 28 + 4 * j]]), "#5a1a12"]]); }
  bsgrp(g, ear.concat([[yblob(bsm(F.h), k === "wolf" || k === "fox" || k === "eagle" ? 2 : 4), f]]));
  if (F.e) [-1, 1].forEach(function (s) { var P = F.e, m = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3 + 1]; skpath(g, yrot(fl(P.map(function (p) { return [m[0] + (p[0] - m[0]) * 0.45, m[1] + (p[1] - m[1]) * 0.45]; }), s), s * tw, 0, 0)); g.fillStyle = d; g.fill(); }); if (F.r) [-1, 1].forEach(function (s) { eoval(g, s * F.r[0], F.r[1] - tw * 0.4, F.r[2] * 0.48, F.r[2] * 0.48, d); });
  /* war paint */
  if (k === "wolf") { bspt(g, [[0, -17], [0, -6]], YC, 3.4); [-1, 1].forEach(function (s) { bspt(g, [[s * 6, -16], [s * 9, -11]], "#ffd24a", 3); bspt(g, [[s * 19, 5], [s * 27, 1]], YC, 3); }); }
  if (k === "fox") { bspt(g, [[-6, -14], [0, -7], [6, -14]], YC, 3.2); }
  if (k === "bear") { bspt(g, [[-9, -17], [-4.5, -11], [0, -17], [4.5, -11], [9, -17]], YC, 3.2); [-1, 1].forEach(function (s) { bspt(g, [[s * 20, 6], [s * 26, 4]], "#ffd24a", 3.4); }); }
  if (k === "jaguar") [[0, -14], [-8, -13], [8, -13], [-24, 4], [24, 4], [-21, 11], [21, 11]].forEach(function (p) { eoval(g, p[0], p[1], 3.4, 2.7, "#5a2410"); });
  if (k === "eagle") { bspt(g, [[-8, -19], [0, -14], [8, -19]], "#e8762a", 3.4); [-1, 1].forEach(function (s) { bspt(g, [[s * 14, 4], [s * 18, 10]], "#e8762a", 3); }); }
  if (k === "magpie") { bspt(g, [[0, -19], [0, -11]], YC, 3.2); [-1, 1].forEach(function (s) { bspt(g, [[s * 12, 4], [s * 16, 0]], "#ffd24a", 3); }); }
  if (F.m) { skpath(g, yblob(bsm(F.m), 3)); g.fillStyle = "#fbe6c0"; g.fill(); }
  [-1, 1].forEach(function (s) { var e = F.eye, big = 1 + 0.16 * a; if (a > 0) sksoft(g, s * e[0], e[1], 15, "255,226,120", a); g.save(); g.translate(s * e[0], e[1]); g.scale(s * big, big); skfill(g, k === "magpie" ? yblob([[-5, 0], [0, -5], [5, 0], [0, 4.6]], 4) : [[-7, 2.4], [7.6, -4], [5, 3.4], [-2, 5]], 0, a > 0.05 ? mapMix("#ffe9ad", "#ffffff", a) : "#ffe9ad", 2.6); eoval(g, (k === "magpie" ? 0 : 0.6) + s * l[0] * a * 1.6, 0.8, 1.5, 2.1, BA.o); g.restore(); });
  if (F.beak) { var B = F.beak, o = 5 * j; if (o > 0.4) skfill(g, bsm([[0, 5], [6, 6], [0, 19 + o]]), 0, "#5a1a12", 3); skfill(g, bsm(B.map(function (p) { return [p[0], p[1] - (o > 0.4 ? 1.5 * a : 0)]; })), 0, "#ffb030", 3); [-1, 1].forEach(function (s) { eoval(g, s * 3, 4, 1.1, 1.6, BA.o); }); }
  else { sfil(g, "M-6 " + F.nose + "H6L3 " + (F.nose + 5) + "L0 " + (F.nose + 7) + "L-3 " + (F.nose + 5) + "Z", BA.o, 2); if (a > 0.05) [-1, 1].forEach(function (s) { sfil(g, "M" + s * 4.4 + " 19H" + s * 9.4 + "L" + s * 6.6 + " " + (23 + 5 * j) + "Z", "#fffbe6", 1.8); }); else skline(g, [[-7, F.nose + 9.4], [-3, F.nose + 11], [0, F.nose + 7], [3, F.nose + 11], [7, F.nose + 9.4]], BA.o, 2.4); }
  g.restore();
}
/* a paw that hangs over the edge: s = -1 left, 1 right, up = from below */
function bspaw(g, x, y, s, a, small) { var z = small ? 0.8 : 1; g.save(); g.translate(x, y); g.scale(s * z, z); var P = yblob([[-8, -17], [7, -17], [10, -3], [13, 6], [8, 15], [0, 16], [-8, 15], [-13, 6], [-10, -3]], 3); [-7, 0, 7].forEach(function (q) { sfil(g, "M" + (q - 3) + " 11H" + (q + 3) + "L" + q + " " + (22 + 2 * a) + "Z", "#fffbe6", 2.2); }); bsgrp(g, [[P, BSB[0]]]); skline(g, [[-3.6, 8], [-3.6, 14]], BA.o, 2.2); skline(g, [[3.6, 8], [3.6, 14]], BA.o, 2.2); bspt(g, [[-8, -6], [8, -8]], YC, 3); if (!small) bspt(g, [[-9, 0], [9, -2]], "#ffd24a", 3); g.restore(); }
function bstalon(g, x, y) { [-7, 0, 7].forEach(function (q) { var P = [[x + q * 0.3, y - 3], [x + q, y + 8]]; skline(g, P, BA.o, 9); skline(g, P, "#ffb030", 5); sfil(g, "M" + (x + q - 3) + " " + (y + 8) + "H" + (x + q + 3) + "L" + (x + q) + " " + (y + 17) + "Z", "#3a2016", 1.8); }); }
function bsback(g, k, w, h, a, t) {
  var sw = a * Math.sin(t * 4.2), f = skgrad(g, 40, [BSB[0], BSB[1]]), L = [], i;
  if (BSF[k].beak) {
    var fl = 3.5 * a * (0.5 + 0.5 * Math.sin(t * 9)), E = k === "eagle"; for (i = -2; i <= 2; i++) L.push([[[w / 2 + i * 9 - 7, h - 14], [w / 2 + i * 9 + 7, h - 14], [w / 2 + i * 15 + 6 + 3 * sw, h + (E ? 20 : 26) - Math.abs(i) * (E ? 2 : 6)], [w / 2 + i * 15 + 3 * sw, h + (E ? 25 : 31) - Math.abs(i) * (E ? 2 : 6)], [w / 2 + i * 15 - 6 + 3 * sw, h + (E ? 20 : 26) - Math.abs(i) * (E ? 2 : 6)]], E && i % 2 ? "#f3d7ae" : i % 2 ? "#a94e1c" : BSB[0]]); bsgrp(g, L);
    [-1, 1].forEach(function (s) { var X = function (x) { return s < 0 ? x : w - x; }, P = [[X(w / 2 - 6), -12], [X(20), -17], [X(-6 - fl), -9], [X(-15 - fl), 10]]; for (i = 0; i < 5; i++) { var y = 24 + i * 19; P.push([X(-17 - fl + i * 2.4), y], [X(-6 - fl * 0.6 + i * 2), y + 4]); } P.push([X(14), 112], [X(24), 8]); bsgho(g, P, BSB[0]); for (i = 0; i < 4; i++) bspt(g, [[X(-9 - fl + i * 2.2), 22 + i * 19], [X(2), 12 + i * 19]], i % 2 ? "#ffd24a" : YC, 3); bspt(g, [[X(w / 2 - 20), -9], [X(20), -11], [X(0), -4]], YC, 3.4); }); return;
  }
  var q = w * 0.72, T = { wolf: [[q, h - 16], [q + 5, h + 6], [q + 20, h + 14 + 3 * sw], [q + 36, h + 6 + 7 * sw]], fox: [[q - 10, h - 16], [q - 8, h + 6], [q + 12, h + 13 + 3 * sw], [q + 34, h + 3 + 8 * sw]], jaguar: [[q - 12, h - 16], [q - 10, h + 8], [q + 8, h + 16], [q + 30, h + 14 + 4 * sw], [q + 42, h - 4 + 6 * sw]], bear: [[w / 2, h - 10], [w / 2 + sw, h + 2], [w / 2 + 2 * sw, h + 8]] }[k], W = { wolf: [12, 17, 19, 7], fox: [12, 21, 25, 9], jaguar: [11, 11, 11, 11, 11], bear: [24, 22, 16] }[k], P = ycurve(T, 6), n = P.length - 1, ws = P.map(function (p, i) { var m = (i / n) * (W.length - 1), z = Math.min(W.length - 2, Math.floor(m)); return W[z] + (W[z + 1] - W[z]) * (m - z); });
  bsgho(g, ylimb(P, ws), BSB[0]); if (k === "fox") { i = Math.round(n * 0.66); skpath(g, ylimb(P.slice(i), ws.slice(i))); g.fillStyle = "#fbe6c0"; g.fill(); bspt(g, P.slice(7, i - 2), "#ffd24a", 3.4); } else if (k === "jaguar") [0.5, 0.68, 0.86].forEach(function (u) { var p = P[Math.round(n * u)]; eoval(g, p[0], p[1], 3.4, 3, "#5a2410"); }); else if (k === "wolf") bspt(g, P.slice(8, 15), YC, 3.6);
  /* the back of the animal behind the upper edge */
  bsgho(g, yblob([[-2, 22], [3, -6], [20, -15], [w / 2, -19 - 1.5 * a], [w - 20, -15], [w - 3, -6], [w + 2, 22], [w / 2, 30]], 5), f); [-1, 1].forEach(function (s) { bspt(g, [[w / 2 + s * 38, -10], [w / 2 + s * 44, -4], [w / 2 + s * 50, -9]], YC, 3); });
}
L.beast = { f: "'Caesar Dressing'", fs: 18, n: "#ffc25a", p: "#e0a264", t: "#fbeace", bt: "#fff3d8", pad: [17, 32, 17, 16], w: "An animal spirit in glowing war paint leans over the card and holds it with its paws. Every card has the animal of its animation: wolf, bear, jaguar, fox, eagle or magpie. Point at it: its eyes light up, it bares its teeth or opens its beak, and its tail or wings move.",
  bg: function (c, w, h, a, t, X) {
    var k = BSAN[X.nm] || "wolf"; if (a > 0) { sksoft(c, w / 2, 0, 74, "255,170,70", 0.55 * a); sksoft(c, w * 0.8, h, 50, "255,170,70", 0.4 * a); } bsback(c, k, w, h, a, t);
    var P = skrim(w, h, 24, 1.3, 5, { cut: 7 }); skfill(c, P, 0, skgrad(c, h, ["#4a2917", "#331a10", "#26120c"]), 3.4); var Q = [[7, 13], [13, 7], [w - 13, 7], [w - 7, 13], [w - 7, h - 13], [w - 13, h - 7], [13, h - 7], [7, h - 13]]; skpath(c, Q); c.lineWidth = 2.6; c.strokeStyle = a > 0 ? mapMix("#e07f2c", "#ffc04a", a) : "#e07f2c"; c.stroke();
    var tr = [], n = Math.round((w - 40) / 13), i; for (i = 0; i <= n; i++) tr.push([20 + ((w - 40) * i) / n, h - (i % 2 ? 14 : 8.6)]); skline(c, tr, YC, 2.4);
  },
  bn: function (c, x, y, w, h, i) { y -= 3; var P = [[x + 4, y], [x + w - 5, y + 0.6], [x + w, y + h / 2], [x + w - 4, y + h], [x + 5, y + h - 0.6], [x, y + h / 2]]; skfill(c, P, 0, i ? "#6b2a1c" : "#a8481a", 4.6); skpath(c, P); c.lineWidth = 1.8; c.strokeStyle = i ? "#d99a5a" : "#ffc04a"; c.stroke(); }, by: -3,
  top: function (c, w, h, a, t, X) { var k = BSAN[X.nm] || "wolf", b = !!BSF[k].beak; (function (g) { if (b) { bstalon(g, 21, h - 1); bstalon(g, w - 21, h - 1); } else { bspaw(g, 15, 1 - 1.5 * a, -1, a); bspaw(g, w - 15, 1 - 1.5 * a, 1, a); bspaw(g, 14, h - 2, -1, 0, 1); bspaw(g, w - 14, h - 2, 1, 0, 1); } bshead(g, k, w / 2, 1 - 2 * a, a, t, X); })(c); },
};

/* ---------- Chord: an old sheet of music ---------- */
function clef(c, x, y, z, col) { c.save(); c.translate(x, y); c.scale(z, z); c.beginPath(); c.moveTo(1, 7); c.bezierCurveTo(-7, 8, -8, -3, 1, -4); c.bezierCurveTo(11, -4, 11, 11, 0, 12); c.bezierCurveTo(-15, 12, -14, -7, -2, -15); c.bezierCurveTo(6, -21, 7, -30, 3, -33); c.bezierCurveTo(-3, -30, -3, -20, 0, -8); c.lineTo(4, 17); c.bezierCurveTo(5, 25, -5, 25, -5, 19); c.lineWidth = 3.4; c.strokeStyle = col; c.stroke(); eoval(c, -3.4, 18.6, 2.6, 2.6, col); c.restore(); }
L.chord = { f: "'Elsie Swash Caps'", fw: "900", fs: 16, n: "#43260f", p: "#94744a", t: "#38240f", bt: "#fff6dc", pad: [15, 35, 14, 13], w: "An old sheet of music with a tune at the top. Point at it: the notes jump up and down on their lines.",
  bg: function (c, w, h, a, t) {
    var P = skrim(w, h, 12, 1.7, 33, { cut: 5 }); sfil(c, "M5 5L" + (w + 3) + " 3L" + (w + 4) + " " + (h + 2) + "L8 " + (h + 4) + "Z", "#d3b880", 2.8); skfill(c, P, 0, skgrad(c, h, ["#fcf0cc", "#f3dfae", "#e6ca8c"]), 3); c.save(); skpath(c, P, 0); c.clip(); sksoft(c, w, h * 0.5, 46, "190,140,70", 0.35); sksoft(c, 0, h, 50, "170,116,56", 0.45); sksoft(c, w * 0.4, 0, 36, "190,140,70", 0.3);
    for (var i = 0; i < 5; i++) skline(c, [[7, 9 + i * 4.6], [w - 7, 9 + i * 4.6]], "#7d5a32", 1.1); skline(c, [[w * 0.62, 9], [w * 0.62, 27.4]], "#7d5a32", 1.6); c.restore(); clef(c, 16, 18.5, 0.62, "#43260f");
    c.save(); c.globalAlpha = 0.2; [0, 1, 2, 3, 4].forEach(function (i) { skline(c, [[8, h * 0.62 + i * 5.4], [w - 8, h * 0.62 + i * 5.4]], "#7d5a32", 1); }); c.restore();
  },
  bn: function (c, x, y, w, h, i) { sfil(c, "M" + x + " " + (y + 2) + "Q" + (x + w / 2) + " " + (y - 1.6) + " " + (x + w) + " " + (y + 2) + "V" + (y + h - 1) + "Q" + (x + w / 2) + " " + (y + h - 4.4 + 5) + " " + x + " " + (y + h - 1) + "Z", i ? "#8f3f2a" : "#4f7f2c", 2.4); },
  top: function (c, w, h, a, t) { [[0.32, 1, "b", 1], [0.43, 2, "g", 1], [0.55, 0, "r", 1], [0.74, 2, "g", 2], [0.92, 1, "b", 1]].forEach(function (q, i) { var j = a * Math.max(0, Math.sin(t * 6.4 - i * 1.15)), y = 12 + q[1] * 4.6 - 13 * j; munote(c, q[0] * w, y, (q[3] === 2 ? 0.52 : 0.58) + 0.1 * j, q[3], q[2], 12 * a * Math.sin(t * 5 + i), 1); }); },
};

/* ---------- Eclipse: tarot ---------- */
L.eclipse = { f: "'Cinzel Decorative'", fw: "900", fs: 14.5, pad: [17, 27, 17, 18], bt: "#fff6e0", w: ["A tarot card. As long as it is Day for you it is gold and red. Point at it: the sun opens its eyes.", "At Night the same card is silver and blue. Point at it: the moon opens its eyes.", "Trophy cards look like the deck of their boss, with a rim of solid gold."],
  of: function (X) { var n = X.v; return Object.assign({}, L.eclipse, { n: n ? "#eef3ff" : "#ffe9a8", sh: n ? "#0b0e2e" : "#36081a", p: n ? "#aebcf0" : "#f0b45c", t: n ? "#e8edff" : "#fff0d2" }); },
  bg: function (c, w, h, a, t, X) {
    var A = TA[X.v ? 1 : 0], g = skgrad(c, h, [A.c, A.d]), i; drr(c, 0, 0, w, h, 9); c.fillStyle = g; c.fill(); c.lineWidth = 3.4; c.strokeStyle = BA.o; c.stroke(); drr(c, 3.4, 3.4, w - 6.8, h - 6.8, 7); c.lineWidth = 1.6; c.strokeStyle = A.hi; c.stroke();
    c.beginPath(); c.moveTo(9, h - 9); c.lineTo(9, 32); c.quadraticCurveTo(12, 12, w / 2, 9); c.quadraticCurveTo(w - 12, 12, w - 9, 32); c.lineTo(w - 9, h - 9); c.closePath(); c.fillStyle = skgrad(c, h, [A.bg, A.bg2]); c.fill(); c.lineWidth = 2.6; c.strokeStyle = BA.o; c.stroke(); c.save(); c.clip(); for (i = 0; i < 12; i++) { var b = 0.13 + (i * 2.88) / 11; c.beginPath(); c.moveTo(w / 2, 4); c.lineTo(w / 2 + Math.cos(b - 0.05) * h, 4 + Math.sin(b - 0.05) * h); c.lineTo(w / 2 + Math.cos(b + 0.05) * h, 4 + Math.sin(b + 0.05) * h); c.closePath(); c.fillStyle = "rgba(" + A.g + "," + (0.06 + 0.07 * a) + ")"; c.fill(); } c.restore();
    [[0.1, 0.045], [0.9, 0.045], [0.055, 0.5], [0.945, 0.5]].forEach(function (q, i) { tastar(c, q[0] * w, i < 2 ? 12 : q[1] * h, 5.4 + a * Math.sin(t * 4 + i), A.hi); });
  },
  bn: function (c, x, y, w, h, i) { drr(c, x, y, w, h, 4); c.fillStyle = "rgba(20,8,24,.5)"; c.fill(); c.lineWidth = 2; c.strokeStyle = L.eclipse.cur; c.stroke(); tastar(c, x + 1, y + h / 2, 4, L.eclipse.cur); tastar(c, x + w - 1, y + h / 2, 4, L.eclipse.cur); },
  top: function (c, w, h, a, t, X) { if (X.nh) return; var n = X.v, l = X.l || [0, 0]; if (!SKQ) { sksoft(c, w / 2, n ? h - 2 : 2, 34, TA[n ? 1 : 0].g, 0.25 + 0.45 * a); } tasun0(c, w / 2, 2, n ? 9 : 13, { e: n ? 0 : a, l: l, t: a * t, ray: n ? 0.9 : 1 + 0.12 * a, dk: 0 }); tamoon0(c, w / 2, h - 1, n ? 17 : 12, { e: n ? a : 0, l: l }); },
};
/* the heads without their light, so that nothing hides the words */
function dark(f) { return function () { var g = fglow; fglow = function () {}; try { f.apply(null, arguments); } finally { fglow = g; } }; }
var tasun0 = dark(tasun), tamoon0 = dark(tamoon); SKH.sun = tasun0; SKH.moon = tamoon0; /* X.nh = the card without its two heads */
(function () { var f = L.eclipse.bg; L.eclipse.bg = function (c, w, h, a, t, X) { L.eclipse.cur = TA[X.v ? 1 : 0].c; f(c, w, h, a, t, X); }; })();

/* ---------- Arcana: a page of the spellbook ---------- */
L.arcana = { f: "MedievalSharp", fs: 17, n: "#2c2390", p: "#7a6fc0", t: "#241c55", bt: "#f7f3ff", pad: [18, 15, 25, 14], w: "A page torn out of the spellbook, with metal corners and a row of runes. Point at it: the runes light up one after another.",
  bg: function (c, w, h, a, t) {
    var P = skrim(w, h, 7, 2.6, 52, { cut: 2, side: [0.15, 0.1, 0.15, 1] }), i; skfill(c, P, 0, skgrad(c, h, ["#f7f3ff", "#e6ddff", "#cfc2f5"]), 3.2); c.save(); skpath(c, P, 0); c.clip(); var g = c.createLinearGradient(0, 0, 26, 0); g.addColorStop(0, "rgba(90,70,170,.45)"); g.addColorStop(1, "rgba(90,70,170,0)"); c.fillStyle = g; c.fillRect(0, 0, 26, h); c.fillStyle = "rgba(127,98,242,.16)"; c.fillRect(w - 21, 0, 21, h); c.restore();
    skline(c, [[w - 21, 6], [w - 21, h - 6]], "#7f62f2", 1.5); var n = Math.max(3, Math.floor((h - 44) / 24)); for (i = 0; i < n; i++) { var y = 33 + (i * (h - 66)) / (n - 1), k = Math.max(0, Math.min(1, (t - 0.12 - i * 0.16) / 0.2)) * a; if (k > 0) sksoft(c, w - 10.5, y, 17, "140,112,255", 0.95 * k); aqrune(c, (i * 3 + 1) % 8, w - 10.5, y, 0.66 + 0.1 * k, 1, 1, k > 0.5 ? {} : { c: "#6a58c8", h: "#6a58c8", d: "#e6ddff" }); }
    [[1, 1, w], [1, -1, w]].forEach(function (q) { c.save(); c.translate(w, q[1] > 0 ? 0 : h); c.scale(-1, q[1]); sfil(c, "M-3-3H24L17 6H8V17L-3 24Z", "#5a4fd6", 2.8); sfil(c, "M-1-1H18L14 3H4V12L-1 16Z", "#a99bff", 0); eoval(c, 4.4, 4.4, 2.4, 2.4, "#f7f3ff"); c.restore(); });
  },
  bn: function (c, x, y, w, h, i, a) { sfil(c, "M" + (x + 5) + " " + y + "H" + (x + w - 5) + "L" + (x + w) + " " + (y + 5) + "V" + (y + h - 5) + "L" + (x + w - 5) + " " + (y + h) + "H" + (x + 5) + "L" + x + " " + (y + h - 5) + "V" + (y + 5) + "Z", "#3d35c8", 2.4); skline(c, [[x + 6, y + 3], [x + w - 7, y + 3]], "#8f7ff5", 1.7); },
};

/* ---------- Oath: illuminated scripture ---------- */
L.oath = { f: "'Uncial Antiqua'", fs: 14.5, n: "#5e3804", p: "#b08a3c", t: "#3a2c14", bt: "#fffdf0", pad: [18, 17, 18, 15], ind: 27, w: "A page of holy scripture with a painted golden border and a big first letter. Point at it: light runs over the gold.",
  name: function (n) { return n.slice(1); },
  bg: function (c, w, h, a, t, X) {
    var i, g = skgrad(c, h, ["#ffe9a0", "#f2bf3e", "#d3952a"]), shine = function (k) { if (a <= 0 || SKQ) return; var u = ((t * 0.55 + k) % 1) * (w + h + 90) - 45, G = c.createLinearGradient(u - h * 0.5 - 24, 0, u - h * 0.5 + 24 + 1, 20); G.addColorStop(0, "rgba(255,255,255,0)"); G.addColorStop(0.5, "rgba(255,255,255," + 0.95 * a + ")"); G.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = G; c.fill("evenodd"); };
    drr(c, 0, 0, w, h, 5); c.fillStyle = "#fffdf4"; c.fill(); c.lineWidth = 3.2; c.strokeStyle = BA.o; c.stroke(); c.beginPath(); c.rect(3.6, 3.6, w - 7.2, h - 7.2); c.rect(13, 13, w - 26, h - 26); c.fillStyle = g; c.fill("evenodd"); c.save(); c.beginPath(); c.rect(3.6, 3.6, w - 7.2, h - 7.2); c.rect(13, 13, w - 26, h - 26); c.clip("evenodd"); 
    var leaf = function (x0, y0, x1, y1) { var l = Math.hypot(x1 - x0, y1 - y0), n = Math.round(l / 17), k, P = []; for (k = 0; k <= n * 4; k++) { var u = k / (n * 4), s = Math.sin(u * n * 3.1416) * 2.6; P.push([x0 + (x1 - x0) * u + (y1 !== y0 ? s : 0), y0 + (y1 - y0) * u + (x1 !== x0 ? s : 0)]); } skline(c, P, "#8a5a0c", 1.7); for (k = 0; k < n; k++) { u = (k + 0.5) / n; eoval(c, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 2.9, 2.9, k % 2 ? "#c9302c" : "#2f6fd0", 0); } }; leaf(8.3, 8.3, w - 8.3, 8.3); leaf(8.3, h - 8.3, w - 8.3, h - 8.3); leaf(8.3, 8.3, 8.3, h - 8.3); leaf(w - 8.3, 8.3, w - 8.3, h - 8.3); c.restore();
    c.beginPath(); c.rect(3.6, 3.6, w - 7.2, h - 7.2); c.rect(13, 13, w - 26, h - 26); c.lineWidth = 1.5; c.strokeStyle = "#8a5a0c"; c.stroke(); c.save(); shine(0); c.restore();
    [[8.3, 8.3], [w - 8.3, 8.3], [8.3, h - 8.3], [w - 8.3, h - 8.3]].forEach(function (p) { eoval(c, p[0], p[1], 8.6, 8.6, BA.o); eoval(c, p[0], p[1], 6.4, 6.4, "#ffd65a"); tastar(c, p[0], p[1], 5.6, "#fffdf0"); });
    var x = 17, y = 15; if (a > 0) sksoft(c, x + 12, y + 13, 30, "255,214,90", 0.8 * a); drr(c, x, y, 24, 26, 3); c.fillStyle = "#2353a8"; c.fill(); c.lineWidth = 2.4; c.strokeStyle = BA.o; c.stroke(); drr(c, x + 2.4, y + 2.4, 19.2, 21.2, 2); c.lineWidth = 1.5; c.strokeStyle = "#f2bf3e"; c.stroke(); c.textAlign = "center"; c.font = "400 20px 'Uncial Antiqua', Georgia, serif"; c.lineWidth = 3; c.strokeStyle = "#0f2350"; c.strokeText((X.nm[0] || ""), x + 12, y + 20); c.fillStyle = mapMix("#ffd65a", "#ffffff", 0.7 * a); c.fillText((X.nm[0] || ""), x + 12, y + 20); c.textAlign = "left";
  },
  bn: function (c, x, y, w, h, i) { drr(c, x, y, w, h, 4); c.fillStyle = "#c98e1e"; c.fill(); c.lineWidth = 2.3; c.strokeStyle = BA.o; c.stroke(); skline(c, [[x + 5, y + 3.4], [x + w - 5, y + 3.4]], "#ffe9a0", 1.8); },
};

/* ---------- Greed: an old banknote ---------- */
L.greed = { f: "Rye", fs: 15, n: "#6e420a", p: "#6e420a", t: "#5a3206", bt: "#5a3206", press: ["#fff6c4", "#2e1600"], pad: [19, 18, 19, 18], outd: 27, w: "A solid gold bar. Everything on it is pressed into the metal: the words, the crown of the mint and the buttons. The number under the crown is the gold named on the card. Point at it: light runs over the gold.",
  bg: function (c, w, h, a, t, X) {
    var k = 4, P = [[k, 0], [w - k, 0], [w, k], [w, h - k], [w - k, h], [k, h], [0, h - k], [0, k]], e = 9, m = /(\d+)g\b/.exec(X.x || ""), g, i;
    /* the four sloping sides, then the face */
    skfill(c, P, 0, "#c98a1c", 3.6, BA.o); c.save(); skpath(c, P, 0); c.clip();
    [["M0 0H" + w + "L" + (w - e) + " " + e + "H" + e + "Z", "#fff0a8"], ["M0 0L" + e + " " + e + "V" + (h - e) + "L0 " + h + "Z", "#f7cf55"], ["M" + w + " 0V" + h + "L" + (w - e) + " " + (h - e) + "V" + e + "Z", "#b87a16"], ["M0 " + h + "L" + e + " " + (h - e) + "H" + (w - e) + "L" + w + " " + h + "Z", "#8f5a0e"]].forEach(function (q) { sfil(c, q[0], q[1], 0); });
    g = c.createLinearGradient(0, 0, w * 0.75, h); ["#ffdf70", "#f3bf3c", "#ffd95f", "#eab233", "#f6c84a"].forEach(function (q, i) { g.addColorStop(i / 4, q); }); drr(c, e, e, w - 2 * e, h - 2 * e, 3); c.fillStyle = g; c.fill(); c.lineWidth = 1.4; c.strokeStyle = "rgba(122,72,8,.65)"; c.stroke();
    /* light that runs over the face */
    if (a > 0 && !SKQ) { var u = ((t * 0.62) % 1) * 1.7 - 0.35, x = u * (w + 60) - 30; c.beginPath(); c.rect(0, 0, w, h); c.clip(); [[0, 22, 0.5], [30, 8, 0.38]].forEach(function (q) { sfil(c, "M" + (x + q[0] + 34) + " 0H" + (x + q[0] + q[1] + 34) + "L" + (x + q[0] + q[1] - 34) + " " + h + "H" + (x + q[0] - 34) + "Z", "rgba(255,255,235," + q[2] * a + ")", 0); }); }
    c.restore();
    /* the mint's mark, pressed in */
    i = w - 25; skdent(c, i - 11, 14, 22, m ? 29 : 20, 5); c.save(); c.translate(i, 25); sfil(c, "M-6.6 5V-3.6L-3 0L0-6.4L3 0L6.6-3.6V5Z", "rgba(255,247,196,.9)", 0); c.translate(0, -1); sfil(c, "M-6.6 5V-3.6L-3 0L0-6.4L3 0L6.6-3.6V5Z", "#6b3f08", 0); c.restore();
    if (m) { gdtx(c, m[1], i, 37.4, m[1].length > 2 ? 8.5 : 10, "rgba(255,247,196,.9)"); gdtx(c, m[1], i, 36.5, m[1].length > 2 ? 8.5 : 10, "#4a2703"); } c.textAlign = "left";
  },
  bn: function (c, x, y, w, h) { skdent(c, x, y, w, h, 4); },
  top: function (c, w, h, a, t) { if (a > 0) { var u = (t * 0.62 + 0.35) % 1; nqtw(c, w - 8, 9, 13 * Math.sin(u * 3.14) * a, "#fff"); nqtw(c, 10, h - 12, 9 * Math.sin(((u + 0.5) % 1) * 3.14) * a, "#fff"); } },
};

/* ---------- Momentum: a flag in the wind ---------- */
L.momentum = { f: "'Racing Sans One'", fs: 18, n: "#ffffff", sh: "#0d3a5c", p: "#bfe6ff", t: "#f1faff", bt: "#0f3f63", pad: [17, 16, 19, 16], w: "A long flag with a swallow tail on its pole. Point at it: the wind gets into it and it snaps, while the words stay where they are.",
  bg: function (c, w, h, a, t) {
    var n = 15, i, T = [], B = [], F = function (u) { return (2.4 + 2.6 * a) * (0.25 + 0.75 * u) * Math.sin(u * 7.6 - (a > 0 ? t * 9 * a : 0) - 0.8); }, tail = w + 13 + 2 * a * Math.sin(t * 11), P; for (i = 0; i <= n; i++) { var u = i / n; T.push([4 + (tail - 4) * u, 4 + F(u)]); B.push([4 + (tail - 4) * u, h - 5 + F(u + 0.12)]); } P = T.concat([[w - 3, h * 0.5 + F(0.9)]], B.reverse());
    if (a > 0 && !SKQ) [0.12, 0.4, 0.66, 0.9].forEach(function (y, i) { var v = (t * 1.5 + i * 0.37) % 1; c.save(); c.globalAlpha *= a * Math.sin(v * 3.14); vlzip(c, -20 + (w - 20) * v, h * y - 4 + (i % 2 ? -8 : 8), 40 + (w - 20) * v, h * y - 4 + (i % 2 ? -8 : 8), 3, "#d6fbf1"); c.restore(); });
    skfill(c, P, 0, null, 7); c.save(); skpath(c, P, 0); var g = c.createLinearGradient(0, 0, w + 14, 0); [0, 0.2, 0.42, 0.62, 0.82, 1].forEach(function (q, i) { g.addColorStop(q, ["#1f6fae", "#2e8fd6", "#2378b8", "#2f93da", "#2378b8", "#3aa0e6"][i]); }); c.fillStyle = g; c.fill(); c.clip(); [0, 1].forEach(function (j) { c.beginPath(); for (i = 0; i <= n; i++) { var u = i / n, y = (j ? h - 9 : 8) + F(u + (j ? 0.12 : 0)); c[i ? "lineTo" : "moveTo"](4 + (tail - 4) * u, y); } c.lineWidth = 4; c.strokeStyle = "#ffd257"; c.stroke(); }); sfil(c, "M" + (w - 2) + " " + h * 0.24 + "L" + (w + 13) + " " + h * 0.1 + "V" + h * 0.36 + "Z", "rgba(255,255,255,.28)", 0); c.restore();
    vlpole(c, h);
  },
  bn: function (c, x, y, w, h, i) { sfil(c, "M" + x + " " + y + "H" + (x + w) + "L" + (x + w - 3.6) + " " + (y + h / 2) + "L" + (x + w) + " " + (y + h) + "H" + x + "Z", i ? "#bfe6ff" : "#ffd257", 2.4); },
};
/* drawings that the deck screens (docs/ui-art) use too */
Object.assign(SKH, { tothead: tothead, zig: zig, clef: clef });
skadd(L);
})();
