/* ===== Abilities of the world bosses, third batch (review page only): Plague, Nebula, Beast, Chord, Eclipse, Oath, Pact =====
   Same table and helpers as abil-boss.js and abil-boss2.js. New: abvoice = a small speech bubble with the keyword of a unit (bad = crossed out: Silenced),
   abmist = a bank of mist that lies on the ground, abghost = a ghost musician, abseal = a golden seal, abthorn = thorns that wind round a unit. */
function abvoice(c, x, y, z, a, k, bad) {
  if (a <= 0 || z <= 0.02) return;
  c.save(); c.translate(x, y); c.scale(z, z); c.globalAlpha = a; var col = bad ? "#8b8794" : "#ffd65a";
  c.beginPath(); c.moveTo(-3, 10); c.lineTo(-1, 18); c.lineTo(5, 10); c.closePath(); c.fillStyle = BA.o; c.fill(); eoval(c, 0, 0, 15, 12, BA.o); eoval(c, 0, 0, 13, 10, bad ? "#d5d1da" : "#fff");
  if (k % 3 === 0) estar(c, 0, 0, 8, col); else if (k % 3 === 1) { c.beginPath(); c.moveTo(-6, -6); c.lineTo(6, -6); c.lineTo(6, 1); c.lineTo(0, 7); c.lineTo(-6, 1); c.closePath(); c.fillStyle = bad ? "#8b8794" : "#4f8fe0"; c.fill(); } else KIT.trail(c, [[-5, 6], [1, -1], [-2, -1], [4, -7]], bad ? "#8b8794" : "#e0523f", 3.4);
  if (bad) KIT.trail(c, [[-9, 8], [9, -8]], "#c23a3a", 3.6); c.restore(); c.globalAlpha = 1;
}
function abmist(c, x, y, rx, ry, a, t, cols) { if (a <= 0) return; for (var i = 0; i < 16; i++) { var q = i * 2.4, d = Math.sqrt((i + 0.5) / 16); c.globalAlpha = a * 0.34; eoval(c, x + Math.cos(q) * rx * d + 7 * Math.sin(t * 2 + i), y + Math.sin(q) * ry * d, rx * 0.34 + 4 * Math.sin(t * 3 + i * 2), ry * 0.42, cols[i % cols.length]); } c.globalAlpha = 1; }
/* a ghost of a musician; k = 0 violin, 1 drum, 2 trumpet, f = where it looks, p = how hard it plays */
function abghost(c, x, y, z, k, f, a, t, p) {
  if (a <= 0) return; var s = Math.sin(t * 20 + k * 2) * p, b = "#e6ffe0", m = "#a9e88a", d = "#4c7a3e";
  c.save(); c.translate(x, y - 3 * Math.abs(s)); c.scale(z * f, z); c.globalAlpha = a * 0.88;
  /* coat that ends in mist */
  c.beginPath(); c.moveTo(-9, -34); c.quadraticCurveTo(-15, -14, -12, 0); c.lineTo(-6, -5); c.lineTo(0, 1); c.lineTo(6, -5); c.lineTo(12, 0); c.quadraticCurveTo(15, -14, 9, -34); c.closePath(); c.fillStyle = m; c.fill(); c.lineWidth = 2.2; c.strokeStyle = d; c.stroke();
  KIT.trail(c, [[-5, -30], [5, -30]], d, 1.6); KIT.trail(c, [[-6, -25], [6, -25]], d, 1.6); KIT.trail(c, [[-5, -20], [5, -20]], d, 1.6);
  eoval(c, 1, -44 - 1.5 * s, 9.6, 10, d); eoval(c, 1, -44 - 1.5 * s, 8, 8.4, b); eoval(c, -1, -45 - 1.5 * s, 2, 2.6, d); eoval(c, 5, -45 - 1.5 * s, 2, 2.6, d); KIT.trail(c, [[0, -39 - 1.5 * s], [6, -39 - 1.5 * s]], d, 1.4);
  if (k === 0) { c.save(); c.translate(10, -31); c.rotate(-0.35); eoval(c, 0, 0, 6, 4.4, d); eoval(c, 0, 0, 4.6, 3, "#e0a050"); KIT.trail(c, [[4, 0], [15, 0]], d, 2.4); c.restore(); KIT.trail(c, [[6 + 6 * s, -42], [15 + 6 * s, -22]], b, 1.8); }
  else if (k === 1) { eoval(c, 13, -11, 11, 5, d); c.fillStyle = "#c4574a"; c.fillRect(3.6, -21, 19, 10); eoval(c, 13, -11, 9.4, 4, "#c4574a"); eoval(c, 13, -21, 11, 5, d); eoval(c, 13, -21, 9.4, 3.8, b); KIT.trail(c, [[4, -32], [11, -25 - 5 * Math.max(0, s)]], b, 2.2); KIT.trail(c, [[9, -34], [17, -25 - 5 * Math.max(0, -s)]], b, 2.2); }
  else { KIT.trail(c, [[8, -40], [22, -42]], d, 5); KIT.trail(c, [[8, -40], [22, -42]], "#ffd24a", 2.8); c.beginPath(); c.moveTo(20, -42); c.lineTo(31, -50 - s); c.lineTo(32, -36 + s); c.closePath(); c.fillStyle = "#ffd24a"; c.fill(); c.lineWidth = 1.6; c.stroke(); KIT.trail(c, [[7, -28], [15, -38]], b, 2.4); }
  c.restore(); c.globalAlpha = 1;
}
/* a golden seal: a ring with a cross in it; h = how bright */
function abseal(c, x, y, r, a, h, turn) {
  if (a <= 0 || r < 1) return; c.globalAlpha = 0.4 * a * h; eoval(c, x, y, r * 1.6, r * 1.6, "#ffd76a"); c.globalAlpha = a; eoval(c, x, y, r + 1.6, r + 1.6, BA.o); eoval(c, x, y, r, r, h > 0.4 ? "#ffd24a" : "#8d8160"); eoval(c, x, y, r * 0.76, r * 0.76, h > 0.4 ? "#fff3b8" : "#b9ae8c");
  c.save(); c.translate(x, y); c.rotate(turn || 0); [[[0, -0.6], [0, 0.6]], [[-0.44, -0.16], [0.44, -0.16]]].forEach(function (q) { KIT.trail(c, q.map(function (p) { return [p[0] * r, p[1] * r]; }), h > 0.4 ? "#b8801c" : "#6f6548", r * 0.22); }); c.restore(); c.globalAlpha = 1;
}
function abthorn(c, x, y, z, u, a) {
  if (u <= 0 || a <= 0) return; var p = [], i, n = Math.round(34 * u); for (i = 0; i <= n; i++) { var q = i * 0.52; p.push([x + Math.cos(q) * (17 - i * 0.16) * z, y - i * 1.06 * z + Math.sin(q) * 4.4 * z]); }
  c.globalAlpha = a; if (p.length > 1) { KIT.trail(c, p, BA.o, 5 * z); KIT.trail(c, p, "#5c8a3a", 2.8 * z); } for (i = 2; i <= n; i += 4) { var s = i % 8 === 2 ? 1 : -1; KIT.trail(c, [p[i], [p[i][0] + 6 * s * z, p[i][1] - 4 * z]], BA.o, 2.6 * z); if (i % 12 === 2) { eoval(c, p[i][0], p[i][1], 4.4 * z, 4.4 * z, BA.o); eoval(c, p[i][0], p[i][1], 3 * z, 3 * z, "#d86bd0"); } } c.globalAlpha = 1;
}

/* ---------- Crypt Sovereign (Plague) ---------- */
(function () {
  var BX = 276, BY = 652, GX = 494, GY = 660, S = [[-36, -12], [2, -20], [40, -8], [-14, 16], [24, 18]], D = [-50, 0, 50], DY = GY - 112, SH = [1.36, 1.46, 1.56], GR = ["#8ee04a", "#5fa83a", "#b9d86a"];
  ABIL.rot = {
    g: "World bosses", b: "Crypt Sovereign: Rot", n: "Green mist creeps out of the staff of the Crypt Sovereign and over the enemies in its lair. Their dice go mouldy and shrink.", T: 2.8, hit: 1.46, box: ABM,
    cast: [["undead", "o", "b"]].concat(abcast(5)),
    at: function (t) {
      var a = abump(t, 0.1, 0.36, 1.5, 1.95), s = Math.sin(t * 9) * a;
      return [abf(BX, BY, 1, { y: -5 * a, sy: 1 + 0.02 * s, k: { "k-al": [5 * a, -20, -4, 6 * a, -14 * a + 2 * s], "k-ar": [-66 * a + 6 * s, 20, -4], "k-fire": [0, -42, -34, 0, 0, 1 + 0.8 * a + 0.15 * s], "k-head": [5 * a, 0, -14] } }, { r: 0 })]
        .concat(abgrp(GX, GY, S, -1, function (i) { var h = abump(t, 1.05 + i * 0.05, 1.25 + i * 0.05, 1.9, 2.4), q = Math.max(0, Math.sin(t * 17 + i * 2)) * h; return { y: 2 * h, r: 7 * h + 6 * q, k: { "k-helm": [8 * q, 0, -20, 0, 1.5 * h], "k-spear": [12 * h, 28, 6] } }; }));
    },
    bk: function (c, t) { var u = KIT.ez(KIT.seg(t, 0.35, 1.2)), a = u > 0 ? 1 - KIT.seg(t, 2.1, 2.72) : 0; abmist(c, BX - 30 + 128 * u, BY + 6, 20 + 176 * u, 12 + 40 * u, 1.25 * a, t, GR); },
    fx: function (c, t) {
      var F = this.at(t)[0], m = abp(F, AZ.b, "k-al", -42, -36), u = KIT.ez(KIT.seg(t, 0.55, 1.2)), a = 1 - KIT.seg(t, 1.9, 2.4), i;
      KIT.ring(c, t, 0.36, m[0], m[1], 60, "#8ee04a", 0.5, 5); KIT.burst(c, t, 0.36, m[0], m[1], GR, 14, 66, 0.6, 4); abmist(c, BX + 40 + 172 * u, BY + 24, 20 + 78 * u, 14, 0.75 * u * a, t + 2, GR);
      for (i = 0; i < 14; i++) { var v = KIT.seg(t, 0.4 + i * 0.09, 1.5 + i * 0.09), q = BX + 330 * bgold(i) - 30; if (v > 0 && v < 1) { c.globalAlpha = 0.8 * Math.sin(v * 3.14); eoval(c, q + 9 * Math.sin(v * 7 + i), BY + 24 - 78 * v, 3.4, 3.4, "#d6ff9a", 1.8); } } c.globalAlpha = 1;
      D.forEach(function (d, i) {
        var T = SH[i], o = Math.min(1, KIT.seg(t, 0.5, 0.66) * 1.0), w = KIT.seg(t, 0.95, T), z = 1 - 0.34 * KIT.ez(KIT.seg(t, T, T + 0.16)), e = 1 - KIT.seg(t, 2.35, 2.72), X = GX + 4 + d, sh = Math.sin(t * 50 + i) * 2.4 * w * (t < T ? 1 : 0), s = 22 * z * o * (1 + 0.22 * abump(t, 0.6, 0.7, 0.72, 0.86)); if (o <= 0) return;
        abdie(c, X + sh, DY, s, 0.06 * sh, t < T ? "20" : "12", t < T ? (w > 0.6 ? "#cfd98a" : "#f3e7c6") : "#9fbf62", e);
        /* mould that spreads on it and drips */
        [[-0.5, -0.4], [0.5, -0.2], [-0.3, 0.5], [0.36, 0.5], [0, -0.68]].forEach(function (p, j) { var g = KIT.seg(w, j * 0.14, 0.4 + j * 0.14); if (g > 0) { c.globalAlpha = e; eoval(c, X + sh + p[0] * s, DY + p[1] * s, s * 0.24 * g, s * 0.2 * g, j % 2 ? "#5a7f2e" : "#77a03c"); } }); c.globalAlpha = 1;
        apuff(c, t, T, X, DY, 6, 26, "#8fc257", 0.55); KIT.burst(c, t, T, X, DY, GR, 9, 44, 0.45, 3.6);
      });
    },
  };
  var X0 = 270, Y0 = 654, V = [[150, -62], [198, -50], [140, 4], [188, 10], [238, -8], [170, 52]], SL = 0.66, GRB = function (i) { return 1.12 + i * 0.07; };
  ABIL.withering = {
    g: "World bosses", b: "Crypt Sovereign: Withering", n: "The Crypt Sovereign strikes the ground with its staff. Dead hands reach out of the earth and cover the mouth of every enemy in its lair: all of them are Silenced.", T: 3.8, hit: 1.3, box: ABM,
    cast: [["undead", "o", "w", { shape: "tre" }]].concat(abcast(6)),
    at: function (t) {
      var a = abump(t, 0.12, 0.42, 0.54, SL), b = abump(t, SL - 0.03, SL + 0.05, 0.9, 1.2), g = abump(t, 1.0, 1.3, 2.5, 2.9), l = Math.sin(t * 24) * abump(t, 2.5, 2.7, 3.1, 3.5);
      return [abf(X0, Y0, 1, { y: -7 * a + 2.4 * l, r: -4 * a + 3 * b, k: { "k-al": [8 * a, -20, -4, 4 * a, -22 * a + 7 * b], "k-ar": [-70 * g - 12 * a, 20, -4], "k-fire": [0, -42, -34, 0, 0, 1 + 0.5 * a + 0.9 * b + 0.4 * g], "k-head": [-6 * a + 6 * g + 2.5 * l, 0, -14], "k-xb": [0, 0, 42, 0, 0, 1 + 0.05 * b], "k-xf": [0, 0, 0, 0, -8 * g] } }, { r: 0 })]
        .concat(abgrp(X0, Y0, V, -1, function (i) { var T = GRB(i), j = abump(t, 0.1, 0.2, 0.6, 0.8), q = abump(t, T + 0.08, T + 0.18, 2.6, 2.86), w = Math.sin(t * 36 + i * 2) * q; return { y: -5 * Math.abs(Math.sin(t * 13 + i)) * j + 3 * q, x: 2 * w, r: -7 * q + 4 * w, k: { "k-spear": [-22 * q + 9 * w - 12 * j, 28, 6], "k-shield": [16 * q - 6 * w, -20, 11] } }; }));
    },
    bk: function (c, t) {
      var m = [X0 - 58, Y0], a = 1 - KIT.seg(t, 2.7, 3.3);
      V.forEach(function (v, i) { var u = KIT.ez(KIT.seg(t, SL + 0.02, 1.02 + i * 0.03)), x = X0 + v[0] + 12, y = Y0 + v[1], p = [], j, n = 9; if (u <= 0 || a <= 0) return; for (j = 0; j <= n * u; j++) p.push([m[0] + ((x - m[0]) * j) / n + (j % 2 ? 7 : -7) * (j < n && j ? 1 : 0), m[1] + ((y - m[1]) * j) / n + (j % 2 ? 6 : -5) * (j < n && j ? 1 : 0)]); if (p.length > 1) { c.globalAlpha = a; KIT.trail(c, p, "#22301a", 6); KIT.trail(c, p, "#8ee04a", 2.6); } var h = KIT.seg(t, 0.98 + i * 0.05, 1.14 + i * 0.05); if (h > 0) chole2(c, x, y + 1, 13 * h, a); }); c.globalAlpha = 1;
    },
    fx: function (c, t) {
      var F = this.at(t); KIT.ring(c, t, SL, X0 - 58, Y0, 100, "#8ee04a", 0.5, 6); KIT.burst(c, t, SL, X0 - 58, Y0 - 4, GR, 18, 84, 0.6, 5); cdust(c, t, SL, X0 - 58, Y0, 9, 44, 0.45);
      V.forEach(function (v, i) {
        var T = GRB(i), M = F[1 + i], x = X0 + v[0], y = Y0 + v[1], h = KIT.ez(KIT.seg(t, T - 0.14, T + 0.06)) * (1 - KIT.seg(t, 2.62 + i * 0.03, 2.86 + i * 0.03)), cl = KIT.seg(t, T + 0.02, T + 0.16) * (1 - KIT.seg(t, 2.5, 2.64)), f = abp(M, AZ.s, "", -2, 0), on = KIT.seg(t, 0.14 + i * 0.04, 0.24 + i * 0.04);
        if (h > 0) bhand(c, x + 13, y + 5, (y + 3 - f[1]) * h, (f[0] - x - 12) * Math.max(0, h * 2 - 1), cl, 0.74, -1);
        cdust(c, t, T - 0.12, x + 13, y + 3, 5, 18, 0.36);
        /* what it can do: said aloud, cut off, and crossed out for a moment */
        if (t < T + 0.14) abvoice(c, x + 6, y - 74, 0.85 * on, 1, i); else { KIT.burst(c, t, T + 0.14, x + 6, y - 74, ["#fff", "#ffd65a", "#8ee04a"], 9, 32, 0.4, 3.4); var g = KIT.seg(t, 1.9 + i * 0.05, 2 + i * 0.05); abvoice(c, x + 6, y - 74, 0.85 * g, 1 - KIT.seg(t, 3.25, 3.6), i, 1); }
      });
    },
  };
})();

/* ---------- The Void Weaver (Nebula) ---------- */
(function () {
  var BX = 284, BY = 650, P = [[440, 540], [548, 596], [454, 690]], N = 0.72, ON = 1.42;
  var star = function (c, p, r, t, a) { c.globalAlpha = 0.28 * a; eoval(c, p[0], p[1], r * 2.1, r * 2.1, "#b79cff"); c.globalAlpha = 0.4 * a; eoval(c, p[0], p[1], r * 1.4, r * 1.4, "#efe9ff"); c.globalAlpha = a; estar(c, p[0], p[1], r * 1.32, BA.o); estar(c, p[0], p[1], r, "#ffe27a"); eoval(c, p[0], p[1], r * 0.28, r * 0.28, "#fff"); c.globalAlpha = 1; };
  var link = function (c, a, b, u, hot) { if (u <= 0) return; var q = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; KIT.trail(c, [a, q], "#3a2a78", 5.4 + 2 * hot); KIT.trail(c, [a, q], hot > 0.5 ? "#fff" : "#cdbcff", 2.4 + 1.6 * hot); };
  ABIL.weaving = {
    g: "World bosses", b: "Void Weaver: Star weaving", n: "The Void Weaver shoots a thread across its lair and hangs a new star on it. With its two older stars it forms a constellation, and all three light up.", T: 2.7, hit: ON, box: ABM,
    cast: [["stars", "o", "b"]],
    at: function (t) { var a = abump(t, 0.06, 0.3, 0.38, 0.48), s = abump(t, 0.4, 0.48, 0.66, 0.9), w = abump(t, 0.8, 0.95, 1.36, 1.6), g = abump(t, ON - 0.04, ON + 0.08, 1.7, 2.1), k = bspread({}, 7 * a - 6 * g, 0), q = Math.sin(t * 26) * w; k["k-r4"] = [-30 * w + 11 * q, 10, -6]; k["k-l4"] = [-30 * w - 11 * q, 10, -6]; k["k-ab"] = [26 * a + 34 * s, 0, -6, 4 * s, -2 * a, 1 - 0.08 * a + 0.1 * s + 0.1 * g]; k["k-head"] = [0, 0, 4, 0, 3 * a - 3 * g]; return [abf(BX, BY, 1, { y: 5 * a - 6 * s - 6 * g, sy: 1 - 0.07 * a + 0.03 * g, k: k }, { r: 1 })]; },
    bk: function (c, t) {
      var hot = abump(t, ON, ON + 0.1, ON + 0.35, ON + 0.9), g = KIT.seg(t, N, N + 0.18), u = KIT.ez(KIT.seg(t, 0.94, 1.18)), v = KIT.ez(KIT.seg(t, 1.12, 1.36)), l = KIT.seg(t, ON - 0.02, ON + 0.14);
      if (l > 0) { c.globalAlpha = 0.24 * l + 0.4 * hot; c.beginPath(); P.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath(); c.fillStyle = "#8a6cff"; c.fill(); c.globalAlpha = 1; }
      link(c, P[0], P[1], 1, hot); link(c, P[2], P[0], u, hot); link(c, P[2], P[1], v, hot); star(c, P[0], 12 + 6 * hot, t, 1); star(c, P[1], 12 + 6 * hot, t, 1); if (g > 0) star(c, P[2], (12 + 6 * hot) * akf(g, [0, 0, 0.6, 1.4, 1, 1]), t, 1);
    },
    fx: function (c, t) {
      var F = this.at(t)[0], a = abp(F, AZ.b, "k-ab", 0, -44), u = KIT.ez(KIT.seg(t, 0.44, N)), d = 1 - KIT.seg(t, 1.36, 1.6), q = P[2], f = function (v) { return KIT.arcPos(v, a[0], a[1], q[0], q[1], 78); }, p = [], i;
      if (u > 0 && d > 0) { for (i = 0; i <= 18; i++) p.push(f((u * i) / 18)); c.globalAlpha = d; KIT.trail(c, p, "#3a2a78", 5); KIT.trail(c, p, "#efe9ff", 2.2); c.globalAlpha = 1; if (u < 1) estar(c, p[18][0], p[18][1], 10, "#ffe27a"); }
      KIT.flash(c, t, N, q[0], q[1], 40, "#efe9ff", 0.26); KIT.burst(c, t, N, q[0], q[1], ["#ffe27a", "#cdbcff", "#fff"], 14, 58, 0.5, 4);
      P.forEach(function (s, i) { KIT.ring(c, t, ON + i * 0.05, s[0], s[1], 58, "#cdbcff", 0.5, 5); KIT.burst(c, t, ON + i * 0.05, s[0], s[1], ["#ffe27a", "#fff"], 9, 46, 0.5, 3.6); });
      for (i = 0; i < 12; i++) { var v = KIT.seg(t, ON + 0.05 + i * 0.03, ON + 0.8 + i * 0.03), w = i % 3, z = bgold(i); if (v > 0 && v < 1) { c.globalAlpha = Math.sin(v * 3.14); estar(c, P[w][0] + (P[(w + 1) % 3][0] - P[w][0]) * z, P[w][1] + (P[(w + 1) % 3][1] - P[w][1]) * z - 22 * v, 6, "#fff"); } } c.globalAlpha = 1;
    },
  };
  var X0 = 416, Y0 = 652, V = [[-142, -26], [-108, 32], [-66, -88], [78, -86], [116, 40], [146, -22], [-6, 64]], B = 1.92;
  ABIL.supernova = {
    g: "World bosses", b: "Void Weaver: Supernova", n: "Under half its HP, the night sky inside the Void Weaver cracks. Everything around it is dragged closer, it grows dark, and then it explodes.", T: 3.8, hit: B, box: ABL,
    cast: [["stars", "o", "w", { shape: "tre" }]].concat(abcast(7)),
    at: function (t) {
      var j = KIT.seg(t, 0.2, 1.6), u = KIT.ez(KIT.seg(t, 1.0, 1.72)), sh = t < B ? Math.sin(t * 58) * 2.6 * j : 0, w = abump(t, 2.3, 2.5, 2.8, 3.3), k, s = t < B ? 1 - 0.5 * u : akf(t, [B, 0.5, B + 0.2, 1.12, B + 0.38, 1]);
      k = bspread({}, t < B ? 30 * u : 9 * w, 0); k["k-ab"] = [0, 0, -6, 0, 0, t < B ? 1 + 0.16 * j : 1 - 0.05 * w]; k["k-xb"] = [t < B ? 90 * u : 0, 0, -26]; k["k-head"] = [0, 0, 4, 0, 5 * w];
      return [abf(X0, Y0, 1, { x: sh, y: t < B ? -26 * u : 4 * w, sx: s, sy: s * (1 - 0.05 * w), k: k }, { r: 0 })]
        .concat(V.map(function (p, i) { var q = KIT.seg(t, 1.0, B), e = 0.26 * q * q, f = p[0] > 0 ? -1 : 1, v = t - B - 0.03 - 0.02 * (i % 3), x = X0 + p[0] * (1 - e), y = Y0 + p[1] * (1 - e); return v > 0 ? i === 1 || i === 5 ? abf(x + (X0 + p[0] - x) * KIT.ez(v / 0.4), y + (Y0 + p[1] - y) * KIT.ez(v / 0.4), f, abhurt(v)) : abf(x, y, f, abtoss(v, -(46 + 5 * i), 96 + 6 * i), { r: 1 - KIT.seg(v, 0.05, 0.4) }) : abf(x, y, f, { r: 15 * q, k: { "k-spear": [22 * q, 28, 6], "k-helm": [6 * q, 0, -20, 4 * q, -2 * q] } }); }));
    },
    bk: function (c, t) { var a = abump(t, 0.9, 1.6, B - 0.04, B + 0.12); if (a > 0) { abdark(c, ABL, a, X0, Y0 - 60, "14,8,36"); } var b = KIT.seg(t, B, B + 0.1) * (1 - KIT.seg(t, 2.7, 3.5)); if (b > 0) { c.globalAlpha = 0.5 * b; eoval(c, X0, Y0, 150, 40, "#2a1c4e"); eoval(c, X0, Y0, 104, 26, "#5b3fa8"); c.globalAlpha = 1; } },
    fx: function (c, t) {
      var F = this.at(t)[0], z = AZ.w, m = abp(F, z, "", 0, -27), i, u, a;
      /* the cracks in its sky */
      u = KIT.seg(t, 0.2, 1.3); if (u > 0 && t < B) [[[0, -27], [-6, -36], [-3, -44], [-9, -50]], [[0, -27], [9, -32], [8, -40], [15, -44]], [[0, -27], [-10, -22], [-17, -25]], [[0, -27], [7, -19], [15, -20]], [[0, -27], [-1, -16], [-5, -10]]].forEach(function (q, j) { var g = KIT.seg(u, j * 0.14, 0.4 + j * 0.14), n = Math.ceil(g * (q.length - 1)); if (n < 1) return; var p = q.slice(0, n + 1).map(function (k) { return abp(F, z, "k-ab", k[0], k[1]); }); KIT.trail(c, p, "#ff9af0", 6); KIT.trail(c, p, "#fff", 2.8); });
      if (t < B && u > 0) { c.globalAlpha = 0.5 * KIT.seg(t, 0.7, 1.8); eoval(c, m[0], m[1], 18 + 34 * KIT.seg(t, 1.1, B), 18 + 34 * KIT.seg(t, 1.1, B), "#fff"); c.globalAlpha = 1; }
      /* everything is drawn in */
      for (i = 0; i < 30; i++) { u = KIT.seg(t, 0.95 + i * 0.022, 1.35 + i * 0.022); if (u <= 0 || u >= 1 || t > B) continue; a = i * 2.4 + 2.4 * u; var R = 200 * (1 - u * u), r2 = 200 * (1 - Math.min(1, u + 0.08) * Math.min(1, u + 0.08)); c.globalAlpha = Math.min(1, u * 3); KIT.trail(c, [[m[0] + Math.cos(a) * R, m[1] + Math.sin(a) * R * 0.7], [m[0] + Math.cos(a + 0.16) * r2, m[1] + Math.sin(a + 0.16) * r2 * 0.7]], i % 3 ? "#cdbcff" : "#ffe27a", 3); } c.globalAlpha = 1;
      /* the blast */
      u = KIT.seg(t, B, B + 0.5); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; eoval(c, m[0], Y0 - 50, 40 + 230 * KIT.ez(u), 34 + 170 * KIT.ez(u), "#b79cff"); c.globalAlpha = Math.min(1, 1.5 * (1 - u)); eoval(c, m[0], Y0 - 50, 30 + 150 * KIT.ez(u), 26 + 116 * KIT.ez(u), "#fff"); c.globalAlpha = 1; }
      KIT.ring(c, t, B, X0, Y0, 250, "#fff", 0.6, 11); KIT.ring(c, t, B + 0.08, X0, Y0, 210, "#ff9af0", 0.6, 7); KIT.ring(c, t, B + 0.16, X0, Y0, 170, "#8a6cff", 0.6, 6); cdust(c, t, B + 0.16, X0 - 120, Y0 + 8, 5, 40, 0.45); cdust(c, t, B + 0.16, X0 + 120, Y0 + 8, 5, 40, 0.45);
      for (i = 0; i < 20; i++) { u = KIT.seg(t, B, B + 0.6 + 0.4 * KIT.rnd(i)); if (u <= 0 || u >= 1) continue; a = i * 2.4; R = 46 + (60 + 150 * bgold(i)) * KIT.ez(u); r2 = R * 0.76; c.globalAlpha = KIT.seg(u, 0, 0.12) * (1 - KIT.seg(u, 0.6, 1)); var x = X0 + Math.cos(a) * R, y = Y0 - 50 + Math.sin(a) * R * 0.7; KIT.trail(c, [[X0 + Math.cos(a) * r2, Y0 - 50 + Math.sin(a) * r2 * 0.7], [x, y]], i % 2 ? "#cdbcff" : "#ffb0f0", 4); estar(c, x, y, 12, BA.o); estar(c, x, y, 9, "#ffe27a"); } c.globalAlpha = 1;
      for (i = 0; i < 4; i++) apuff(c, t, 2.4 + i * 0.16, X0 + (i - 1.5) * 16, Y0 - 96, 4, 22, "#9a86d8", 0.5);
    },
  };
})();

/* ---------- Packlord Gnarl (Beast) ---------- */
(function () {
  var BX = 404, BY = 636, HD = [[-130, 8, -104, 34, 1, 1.32], [134, 8, 108, 36, -1, 1.46]];
  var bush = function (c, x, y, u, t, sh) { if (u <= 0) return; c.save(); c.translate(x + sh, y); c.scale(u, u); var i, B = [[-26, -10, 17], [26, -10, 17], [-13, -24, 19], [13, -25, 19], [0, -11, 21]]; B.forEach(function (b) { eoval(c, b[0], b[1], b[2] + 2.4, b[2] * 0.86 + 2.4, BA.o); }); B.forEach(function (b, i) { eoval(c, b[0], b[1], b[2], b[2] * 0.86, i % 2 ? "#3f6e34" : "#4f8540"); }); for (i = 0; i < 7; i++) { c.save(); c.translate(-28 + i * 9.4, -14 - 13 * bgold(i)); c.rotate(i); bleaf(c, 6, 0); c.restore(); } c.restore(); };
  ABIL.packcall = {
    g: "World bosses", b: "Packlord Gnarl: Pack call", n: "Packlord Gnarl throws back his head and howls. Eyes light up in the bushes, and two Dire Wolves leap out to fight for him.", T: 2.8, hit: 1.4, box: ABL,
    cast: [["beast", "o", "b"], ["gwolf", "o", "m"], ["gwolf", "o", "m"]],
    at: function (t) {
      var w = abump(t, 0.06, 0.24, 0.3, 0.42), h = abump(t, 0.32, 0.5, 1.12, 1.4), s = Math.sin(t * 42) * h, b = abump(t, 1.86, 1.98, 2.1, 2.4);
      return [abf(BX, BY, 1, { sy: 1 - 0.09 * w + 0.05 * h, sx: 1 + 0.05 * w, k: { "k-head": [8 * w - 24 * h + 8 * b, 0, 8, -3 * h, 4 * w - 7 * h], "k-jaw": [0, 0, 13, 0, 0, 1 + 0.6 * h + 0.05 * s + 0.35 * b], "k-mane": [-5 * h, 0, 8, 0, 0, 1 + 0.09 * h + 0.01 * s], "k-nk": [6 * h, 0, 14] } }, { r: 1 })]
        .concat(HD.map(function (g) { var T = g[5], u = KIT.seg(t, T, T + 0.38), l = abump(t, T + 0.36, T + 0.44, T + 0.46, T + 0.62), x = BX + g[0] + (g[2] - g[0]) * u, y = BY + g[1] + (g[3] - g[1]) * u; return abf(x, y, g[4], { y: -84 * 4 * u * (1 - u) * 0.8, r: u < 1 ? -18 + 30 * u : 0, sx: (0.7 + 0.3 * u) * (1 + 0.08 * l), sy: (0.7 + 0.3 * u) * (1 - 0.11 * l), o: t > T ? KIT.seg(t, T, T + 0.05) : 0 }, { r: u }); }));
    },
    bk: function (c, t) { var a = abump(t, 0.3, 0.6, 1.25, 1.7); if (a > 0) { c.globalAlpha = 0.56 * a; c.fillStyle = "#0e1426"; c.fillRect(ABL[0], ABL[1], ABL[2], ABL[3]); c.globalAlpha = 1; bmoon(c, BX + 178, 452, 20 * a, -0.3); } },
    fx: function (c, t) {
      var F = this.at(t)[0], m = abp(F, AZ.b, "k-head", 0, 10); bhowl(c, t, 0.44, m[0], m[1] - 14, 130, "#ffd9b0", -1.57); bhowl(c, t, 0.74, m[0], m[1] - 14, 130, "#ffd9b0", -1.57);
      HD.forEach(function (g, i) { var x = BX + g[0], y = BY + g[1] + 4, T = g[5], u = KIT.ez(KIT.seg(t, 0.28, 0.6)) * (1 - KIT.ez(KIT.seg(t, 2, 2.4))), sh = Math.sin(t * 50) * 3 * abump(t, 0.95, 1.05, T + 0.1, T + 0.3), e = abump(t, 0.78 + i * 0.12, 0.88 + i * 0.12, T - 0.05, T + 0.02); bush(c, x, y, u, t, sh); if (e > 0 && !(t > 1.06 && t < 1.12)) [[-8, 0], [8, 0], [-20, 9], [-30, 9], [18, 11], [27, 11]].forEach(function (q, j) { if (j > 1 && t < 0.98) return; var r = j < 2 ? 4.6 : 2.7; c.globalAlpha = 0.5 * e; eoval(c, x + q[0], y - 24 + q[1], r * 1.9, r * 1.7, "#ffb52e"); c.globalAlpha = e; eoval(c, x + q[0], y - 24 + q[1], r, r * 0.8, "#fff1a0"); eoval(c, x + q[0], y - 24 + q[1], r * 0.26, r * 0.72, BA.o); }); c.globalAlpha = 1; c.save(); c.translate(x, y - 24); bbits(c, t, T, 0, 0, 11, 60, 0.6, function (i) { bleaf(c, 6, i); }); c.restore(); cdust(c, t, T + 0.37, BX + g[2], BY + g[3], 8, 36, 0.4); });
    },
  };
  var X0 = 258, Y0 = 652, GX = 474, GY = 664, V = [[-34, -14], [6, -22], [40, -6], [-12, 18], [28, 20]], GO = 1.42, FAR = 288, HIT = 1.62, D = [[-42, 0.56], [46, 0.76]];
  ABIL.savage = {
    g: "World bosses", b: "Packlord Gnarl: Savage charge", n: "All three heads of Packlord Gnarl roar, and two red dice catch fire above him. In the first round of combat he rushes straight through the enemy group.", T: 3.8, hit: HIT, box: ABM,
    cast: [["beast", "o", "w", { shape: "tre" }]].concat(abcast(5)),
    at: function (t) {
      var h = abump(t, 0.12, 0.32, 0.86, 1.02), s = Math.sin(t * 46) * h, w = abump(t, 1.02, 1.2, GO - 0.06, GO), u = KIT.seg(t, GO, GO + 0.36), g = u * u * (3 - 2 * u), run = u > 0 && u < 1 ? 1 : 0, b = KIT.ez(KIT.seg(t, 2.56, 3.02)), bk = b > 0 && b < 1 ? 1 : 0, x = FAR * g * (1 - b), q = abump(t, 1.8, 1.9, 2.1, 2.4);
      return [abf(X0 + x, Y0 + 6 * Math.sin(b * 3.14), 1, { x: -12 * w + 1.2 * s, y: -24 * Math.sin(u * 3.14) * run - 40 * Math.sin(b * 3.14) * bk, r: -6 * h + 8 * w - 13 * run + 7 * q - 12 * Math.sin(b * 6.28) * bk, sx: 1 + 0.05 * w + 0.14 * run, sy: 1 - 0.12 * w - 0.06 * run + 0.04 * h - 0.06 * q, k: { "k-head": [-15 * h + 8 * w - 7 * run, 0, 8, 0, -5 * h + 4 * w], "k-jaw": [0, 0, 13, 0, 0, 1 + 0.6 * h + 0.04 * s + 0.5 * run + 0.2 * q], "k-mane": [-4 * h, 0, 8, 0, 0, 1 + 0.08 * h + 0.09 * run], "k-lr": [-30 * run, 20, 26], "k-ll": [30 * run, 20, 26], "k-xb": [3 * s, 0, 20, 0, -4 * h, 1 + 0.06 * h], "k-xf": [-15 * h + 8 * w - 7 * run, 0, 8, 0, -5 * h + 4 * w] } }, { r: 0 })]
        .concat(abgrp(GX, GY, V, -1, function (i, p) { var v = t - HIT - p[0] * 0.0014, d = abump(t, 0.9, 1.1, 1.5, HIT); return v > 0 ? i === 1 ? abhurt(v) : [abtoss(v, i % 2 ? 44 : -(52 + 6 * i), 96 - 7 * i), { r: 1 - KIT.seg(v, 0.05, 0.4) }] : { r: -8 * d, x: -5 * d, k: { "k-shield": [0, -20, 11, 8 * d, -7 * d] } }; }));
    },
    bk: function (c, t) { var u = KIT.seg(t, GO, GO + 0.36), a = 1 - KIT.seg(t, 2, 2.6), i; if (u > 0 && a > 0) for (i = -3; i <= 3; i++) { c.globalAlpha = 0.75 * a; KIT.trail(c, [[X0 - 20 + 200 * Math.max(0, u - 0.6), Y0 - 40 + i * 13], [X0 + FAR * u - 30, Y0 - 40 + i * 13]], i % 2 ? "#ff7a5a" : "#c22a22", i % 2 ? 4 : 7); } c.globalAlpha = 1; for (i = 0; i < 6; i++) bpaw(c, X0 + 26 + i * 44, Y0 + (i % 2 ? 9 : -5), 10, abump(t, GO + i * 0.05, GO + 0.04 + i * 0.05, 2.4, 3.1) * 0.7, "#8a1f1a"); },
    fx: function (c, t) {
      var F = this.at(t)[0], z = AZ.w, i; [[0, 8, -1.2], [-34, -2, -2.4], [34, -2, -0.5]].forEach(function (q, i) { var m = abp(F, z, "", q[0], q[1]); bhowl(c, t, 0.26 + i * 0.1, m[0], m[1], 86, "#ff8a6a", q[2]); });
      D.forEach(function (d, i) {
        var T = d[1], h = KIT.seg(t, HIT - 0.12 + 0.07 * i, HIT + 0.02 + 0.07 * i), x = F.x + F.P.x + d[0], y = F.y + (F.P.y || 0) - 164 + 3 * Math.sin(t * 9 + i), r = 20 * akf(t, [T - 0.12, 0, T + 0.04, 1.3, T + 0.16, 1]), H = HIT + 0.02 + 0.07 * i, ex = GX + (i ? 22 : -14), ey = GY - 26; if (t < T - 0.12) return;
        if (h >= 1) { KIT.flash(c, t, H, ex, ey, 58, "#ffb08a", 0.24); KIT.burst(c, t, H, ex, ey, FIRE, 16, 84, 0.55, 5); return; }
        x += (ex - x) * h * h; y += (ey - y) * h * h; abflame(c, x, y + 4, 52, KIT.seg(t, T, T + 0.14), i, t, FIRE); c.globalAlpha = 0.45; eoval(c, x, y, r * 1.4, r * 1.4, "#ff5a2a"); c.globalAlpha = 1; abdie(c, x, y, r, h * 7, "20", "#e8412e"); KIT.burst(c, t, T, x, y, FIRE, 12, 56, 0.5, 4.4); KIT.flash(c, t, T, x, y, 40, "#ffb08a", 0.22);
      });
      cdust(c, t, GO, X0 - 24, Y0, 12, 66, 0.5); bclaw(c, t, HIT - 0.04, GX - 8, GY - 34, 108, 1, "#ff6a4a"); bclaw(c, t, HIT + 0.06, GX + 26, GY - 34, 100, -1, "#fff"); KIT.flash(c, t, HIT, GX, GY - 24, 96, "#ffd0bc", 0.24); KIT.ring(c, t, HIT, GX, GY, 108, "#ff7a5a", 0.5, 7); cdust(c, t, HIT + 0.04, GX, GY, 11, 84, 0.5); cdust(c, t, GO + 0.36, X0 + FAR, Y0, 8, 48, 0.4); cdust(c, t, 3.0, X0, Y0, 8, 48, 0.4);
    },
  };
})();

/* ---------- The Dread Conductor (Chord) ---------- */
(function () {
  var BX = 280, BY = 652, G = [[410, 622, 0], [476, 660, 1], [544, 618, 2]], BT = [0.56, 1.0, 1.44], END = 2.12;
  var spot = function (i) { return [BX - 40 + i * 40, BY - 134 - (i === 1 ? 9 : 0)]; };
  ABIL.crescendo = {
    g: "World bosses", b: "Dread Conductor: Crescendo", n: "With every combat round the Dread Conductor calls another ghost to its orchestra. Each one joins the song, louder than the last, and brings a die.", T: 2.8, hit: 1.5, box: ABM,
    cast: [["chord", "o", "b"]],
    at: function (t) { var on = abump(t, 0.2, 0.36, END - 0.1, END + 0.3), b = Math.sin((t - BT[0]) * 7.14 + 1.57), h = 0, f = 0.55 + 0.45 * KIT.seg(t, 0.5, 1.6); BT.forEach(function (T) { h += abump(t, T - 0.1, T, T + 0.05, T + 0.24); }); return [abf(BX, BY, 1, { y: -5 * h, r: 3 * b * on * f, k: { "k-ar": [(24 * b * f - 8) * on + 16 * h, 15, -15], "k-al": [(-22 * b * f + 22) * on, -15, -15], "k-head": [5 * b * on * f - 6 * h, 0, -22], "k-pp": [0, 0, -4, 0, -3 * h, 1 + 0.1 * h], "k-n1": [12 * b * on, -46, -38, 0, -6 * h, 1 + 0.25 * h], "k-n2": [-12 * b * on, 40, 6, 0, -6 * h, 1 + 0.25 * h], "k-n3": [12 * b * on, -32, 24, 0, -6 * h, 1 + 0.25 * h] } }, { r: 1 })]; },
    bk: function (c, t) { BT.forEach(function (T, i) { var g = G[i], u = KIT.ez(KIT.seg(t, T + 0.1, T + 0.46)), q = spot(i), x = g[0] + (q[0] - g[0]) * u, y = g[1] - 78 + (q[1] - g[1] + 78) * u - 46 * Math.sin(u * 3.14), r = 15 * akf(t, [T - 0.02, 0, T + 0.08, 1.4, T + 0.18, 1]); if (t < T - 0.02) return; c.globalAlpha = 0.45; eoval(c, x, y, r * 1.42, r * 1.42, "#8be04e"); c.globalAlpha = 1; abdie(c, x, y, r, 7 * (1 - u) * (u > 0 ? 1 : 0), "20", "#d9ffb8"); }); },
    fx: function (c, t) {
      G.forEach(function (g, i) {
        var T = BT[i], u = KIT.ez(KIT.seg(t, T - 0.24, T)), o = 1 - KIT.seg(t, END + i * 0.05, END + 0.4 + i * 0.05), p = KIT.seg(t, T, T + 0.1) * o, k;
        for (k = 0; k < 7; k++) { var v = KIT.seg(t, T - 0.3 + k * 0.03, T + 0.24 + k * 0.03); if (v > 0 && v < 1) { c.globalAlpha = 0.5 * (1 - v); eoval(c, g[0] + (k - 3) * 9 * (0.5 + v), g[1] - 6 - 26 * v * bgold(k), 12 * (0.5 + v), 8, "#c9f7a4"); } } c.globalAlpha = 1;
        abghost(c, g[0], g[1] + 16 * (1 - u) - 12 * (1 - o), 1.18, g[2], -1, u * o, t, p);
        for (k = 0; k < 3; k++) KIT.ring(c, t, T + k * 0.05, g[0], g[1] - 26, 34 + 20 * i + 14 * k, k % 2 ? "#fff" : "#8be04e", 0.45, 3 + i);
        for (k = 0; k < 4 + 2 * i; k++) { v = KIT.seg(t, T + k * 0.1, T + 0.62 + k * 0.1); if (v > 0 && v < 1) bnote(c, g[0] - 14 - 46 * v + 12 * Math.sin(v * 6 + k), g[1] - 40 - (26 + 34 * bgold(k)) * v, 0.8 + 0.14 * i, Math.sin(v * 3.14), k % 2, k % 3 ? 0 : "#fff"); }
        KIT.flash(c, t, T + 0.46, spot(i)[0], spot(i)[1], 30, "#d9ffb8", 0.24); KIT.burst(c, t, T + 0.46, spot(i)[0], spot(i)[1], ["#8be04e", "#fff"], 8, 36, 0.4, 3.4);
      });
    },
  };
  var X0 = 262, Y0 = 646, O = [[372, 606, 0], [394, 658, 1], [370, 712, 2], [300, 712, 0]], GX = 526, GY = 664, V = [[-34, -14], [4, -22], [40, -8], [-14, 16], [24, 20]], D = [-46, 0, 46], TI = ["20", "12", "10", "8", "6"], DN = [1.3, 1.68, 2.06, 2.44], DY = GY - 122;
  ABIL.resonance = {
    g: "World bosses", b: "Dread Conductor: Resonance", n: "The whole ghost orchestra plays with the organ of the Dread Conductor. The enemies cover their ears, and their dice shrink with every combat round, down to a d6.", T: 3.8, hit: 1.68, box: ABM,
    cast: [["chord", "o", "w", { shape: "tre" }]].concat(abcast(5)),
    at: function (t) {
      var on = abump(t, 0.3, 0.6, 2.7, 3.2), b = Math.sin((t - DN[0]) * 8.27 + 1.57), h = 0; DN.forEach(function (T) { h += abump(t, T - 0.09, T, T + 0.05, T + 0.24); });
      return [abf(X0, Y0, 1, { y: -5 * h, r: 3 * b * on, k: { "k-ar": [(30 * b - 6) * on + 12 * h, 15, -15], "k-al": [(-30 * b + 24) * on, -15, -15], "k-head": [6 * b * on - 7 * h, 0, -22], "k-pp": [0, 0, -4, 0, -3 * h, 1 + 0.12 * h], "k-n1": [12 * b * on, -46, -38, 0, -7 * h, 1 + 0.25 * h], "k-n2": [-12 * b * on, 40, 6, 0, -7 * h, 1 + 0.25 * h], "k-n3": [12 * b * on, -32, 24, 0, -7 * h, 1 + 0.25 * h], "k-xb": [0, 0, 42, 0, 0, 1 + 0.06 * h], "k-xf": [0, 0, 0, 0, -5 * h] } }, { r: 0 })]
        .concat(abgrp(GX, GY, V, -1, function (i) { var e = abump(t, 1.0 + i * 0.04, 1.2 + i * 0.04, 2.8, 3.2), w = Math.sin(t * 40 + i * 2) * e; return { y: 4 * e, x: -6 * h * e + w, r: -4 * e - 6 * h * e + 2 * w, sy: 1 - 0.05 * e, k: { "k-spear": [44 * e + 3 * w, 28, 6, 2 * e, 5 * e], "k-shield": [30 * e, -20, 11, -2 * e, 6 * e], "k-helm": [3 * w, 0, -20, 0, -2 * h * e] } }; }));
    },
    bk: function (c, t) { var a = abump(t, 0.7, 1.05, 2.6, 3.1), h = 0; DN.forEach(function (T) { h += abump(t, T - 0.09, T, T + 0.05, T + 0.24); }); bstaff(c, t, 392, 392 + (GX + 60 - 392) * KIT.ez(KIT.seg(t, 0.7, 1.15)), 640, GY - 30, 5, 13, 9 + 8 * h, 0.85 * a, 2.6); },
    fx: function (c, t) {
      var F = this.at(t), i;
      O.forEach(function (g, i) { var T = 0.24 + i * 0.12, u = KIT.ez(KIT.seg(t, T, T + 0.28)), o = 1 - KIT.seg(t, 2.8 + i * 0.05, 3.3 + i * 0.05), k; for (k = 0; k < 6; k++) { var v = KIT.seg(t, T - 0.06 + k * 0.03, T + 0.44 + k * 0.03); if (v > 0 && v < 1) { c.globalAlpha = 0.5 * (1 - v); eoval(c, g[0] + (k - 2.5) * 9 * (0.5 + v), g[1] - 6 - 24 * v * bgold(k), 12 * (0.5 + v), 8, "#c9f7a4"); } } c.globalAlpha = 1; abghost(c, g[0], g[1] + 16 * (1 - u) - 12 * (1 - o), 1.12, g[2], 1, u * o, t, KIT.seg(t, 0.8, 1) * o); });
      /* notes ride on the lines */
      for (i = 0; i < 16; i++) { var v = KIT.seg(t, 0.8 + i * 0.11, 1.5 + i * 0.11); if (v > 0 && v < 1) bnote(c, 396 + (GX - 370) * v, 640 - 14 * v + (bgold(i) - 0.5) * 48 + 7 * Math.sin(v * 8 - t * 9), 0.95, Math.min(1, 4 * v, 4 * (1 - v)), i % 2, i % 3 ? 0 : "#fff"); }
      /* they cover their ears */
      F.slice(1).forEach(function (M, i) { var e = abump(t, 1.04 + i * 0.04, 1.2 + i * 0.04, 2.8, 3.04); if (e <= 0) return; [-11, 11].forEach(function (x) { var q = abp(M, AZ.s, "", x * (1.5 - 0.5 * e), 4 - 16 * e), s = abp(M, AZ.s, "", x * 1.1, 8); eline(c, [s, [s[0] + (x < 0 ? 3 : -3), (s[1] + q[1]) / 2], q], "#d8493c", 3.4); eoval(c, q[0], q[1], 4.4, 4.4, BA.o); eoval(c, q[0], q[1], 3.1, 3.1, "#e8b48a"); }); });
      DN.forEach(function (T, i) { KIT.ring(c, t, T, GX, GY - 24, 78 + 10 * i, "#8be04e", 0.45, 6); KIT.ring(c, t, T + 0.05, GX, GY - 24, 58 + 10 * i, "#fff", 0.4, 4); });
      D.forEach(function (d, i) {
        var g = i * 0.04, o = KIT.seg(t, 0.62 + g, 0.8 + g), e = 1 - KIT.seg(t, 3.25, 3.65), k = 0, s = 23, x = GX + d, l = 9; if (o <= 0) return; DN.forEach(function (T) { if (t >= T + g) k++; l = Math.min(l, Math.abs(t - T - g - 0.02)); s -= 2.9 * KIT.ez(KIT.seg(t, T + g, T + g + 0.1)); });
        var q = KIT.seg(t, 1, 1.2) * (1 - KIT.seg(t, 2.5, 2.7)); x += Math.sin(t * 64 + i * 2) * 2.6 * q; s *= akf(o, [0, 0, 0.6, 1.25, 1, 1]) * (1 + 0.26 * Math.max(0, 1 - l * 12)); abdie(c, x, DY, s, 0.07 * Math.sin(t * 54 + i) * q, TI[k], k === 4 ? "#a9a3b8" : ["#f3e7c6", "#e6ddc0", "#d5cfb8", "#c2bcb6"][k], e);
        DN.forEach(function (T) { KIT.flash(c, t, T + g, GX + d, DY, 30, "#e8ffd8", 0.18); KIT.burst(c, t, T + g, GX + d, DY, ["#f3e7c6", "#8be04e", "#fff"], 9, 44, 0.4, 3.6); });
      });
    },
  };
})();

/* ---------- The Pale Eclipse (Eclipse) ---------- */
(function () {
  var BX = 416, BY = 668, WD = [[-15, 12, 0.6, 20], [12, 22, -0.5, 20], [-6, 30, 0.2, 16]], NI = 1.62, D = [[-46, NI + 0.16], [46, NI + 0.3]];
  /* how wide it is while it turns like a coin: n turns between a and b */
  var coin = function (t, a, b, n) { var u = KIT.seg(t, a, b), w = Math.cos((u * u * (3 - 2 * u)) * n * 6.2832); return u <= 0 || u >= 1 ? 1 : Math.abs(w) < 0.1 ? (w < 0 ? -0.1 : 0.1) : w; };
  ABIL.dusk = {
    g: "World bosses", b: "Pale Eclipse: Dusk and dawn", n: "The Pale Eclipse turns like a coin. On its day side the sun closes its wounds. On its night side the moon gives it two more dice.", T: 2.8, hit: NI + 0.16, box: ABL,
    cast: [["eclipse", "o", "b"]],
    at: function (t) { var d = abump(t, 0.6, 0.8, 1.2, 1.4), n = abump(t, NI, NI + 0.18, 2.1, 2.5), s = abump(t, 0.12, 0.28, 0.5, 0.66) + abump(t, 1.24, 1.36, 1.54, 1.72); return [abf(BX, BY, 1, { y: -15 * s - 5 * d - 5 * n, sx: coin(t, 0.16, 0.64, 2) * coin(t, 1.26, 1.7, 2), k: { "k-al": [58 * d - 8 * n, -19, -6, 3 * d, -5 * d], "k-sun": [120 * KIT.ez(KIT.seg(t, 0.6, 1.3)) * 3, -48, -14, 0, 0, 1 + 0.6 * d], "k-ar": [-24 * n + 8 * d, 19, -6, 0, -10 * n], "k-head": [0, 0, -36, 0, 0, 1 + 0.1 * d + 0.1 * n], "k-ray": [360 * KIT.ez(KIT.seg(t, 0.1, 2.5)), 0, -36, 0, 0, 1 + 0.3 * d + 0.3 * n] } }, { r: 1 })]; },
    bk: function (c, t) {
      var d = KIT.ez(KIT.seg(t, 0.44, 0.74)) * (1 - KIT.seg(t, 1.2, 1.46)), n = KIT.ez(KIT.seg(t, 1.42, 1.74)) * (1 - KIT.seg(t, 2.2, 2.6)), y = BY - 92, i;
      if (n > 0) { c.globalAlpha = 0.6 * n; c.fillStyle = "#141a3c"; c.fillRect(ABL[0], ABL[1], ABL[2], ABL[3]); c.globalAlpha = 1; for (i = 0; i < 12; i++) { c.globalAlpha = n; estar(c, ABL[0] + 30 + 420 * bgold(i), ABL[1] + 24 + 130 * bgold(i, 1), 4 + 2 * (i % 2), "#fff"); } c.globalAlpha = 1; bmoon(c, BX, y + 60 * (1 - n), 78, -0.35 + 0.3 * (1 - n)); }
      if (d > 0) { c.globalAlpha = 0.3 * d; c.fillStyle = "#ffe9a0"; c.fillRect(ABL[0], ABL[1], ABL[2], ABL[3]); c.globalAlpha = d; bsun(c, BX, y + 60 * (1 - d), 72, t * 0.9); c.globalAlpha = 1; }
      D.forEach(function (q, i) { var r = 17 * akf(t, [q[1] - 0.06, 0, q[1] + 0.06, 1.35, q[1] + 0.18, 1]); if (t > q[1] - 0.06) { c.globalAlpha = 0.45; eoval(c, BX + q[0], BY - 140, r * 1.42, r * 1.42, "#b9c8ff"); c.globalAlpha = 1; abdie(c, BX + q[0], BY - 140, r, 6 * (1 - KIT.ez(KIT.seg(t, q[1] - 0.06, q[1] + 0.3))), "20", "#dfe7ff"); } });
    },
    fx: function (c, t) {
      var F = this.at(t)[0], w = Math.abs(F.P.sx); WD.forEach(function (q, i) { var a = 1 - KIT.seg(t, 0.84 + i * 0.13, 1.0 + i * 0.13); if (a <= 0) return; var m = abp(F, AZ.b, "", q[0], q[1]), dx = Math.cos(q[2]) * q[3] * 0.5 * w, dy = Math.sin(q[2]) * q[3] * 0.5; [["#ff9a9a", 9], ["#2a0a14", 5]].forEach(function (k) { KIT.trail(c, [[m[0] - dx, m[1] - dy], [m[0], m[1] + 2], [m[0] + dx, m[1] + dy]], k[0], k[1] * a); }); });
      WD.forEach(function (q, i) { var m = abp(F, AZ.b, "", q[0], q[1]); KIT.flash(c, t, 0.98 + i * 0.13, m[0], m[1], 24, "#fff3b8", 0.24); KIT.burst(c, t, 0.98 + i * 0.13, m[0], m[1], ["#ffcf5a", "#fff"], 8, 32, 0.42, 3.4); });
      for (var i = 0; i < 14; i++) { var u = KIT.seg(t, 0.62 + i * 0.035, 1.12 + i * 0.035); if (u > 0 && u < 1) { c.globalAlpha = Math.sin(u * 3.14); estar(c, BX + (bgold(i) - 0.5) * 100, BY + 4 - 110 * u, 6, i % 2 ? "#ffcf5a" : "#fff"); } } c.globalAlpha = 1; abnum(c, t, 0.98, BX + 50, BY - 96, "+20%");
      KIT.ring(c, t, 0.64, BX, BY, 72, "#ffcf5a", 0.45, 5); KIT.ring(c, t, 1.7, BX, BY, 72, "#b9c8ff", 0.45, 5); D.forEach(function (q) { KIT.flash(c, t, q[1], BX + q[0], BY - 140, 36, "#e6edff", 0.24); KIT.burst(c, t, q[1], BX + q[0], BY - 140, ["#b9c8ff", "#fff"], 10, 44, 0.45, 3.6); });
    },
  };
  var X0 = 264, Y0 = 656, GX = 496, GY = 660, V = [[-46, -18], [-6, -28], [36, -16], [-28, 14], [12, 20], [52, 12]], HIT = 2.16, IN = 0.56;
  var eat = function (i) { return 1.0 + i * 0.05; };
  ABIL.longnight = {
    g: "World bosses", b: "Pale Eclipse: Long night", n: "The night side of the Pale Eclipse runs out over its lair like ink and swallows every voice. Only its eyes are left. Then it strikes first, out of the dark.", T: 3.8, hit: HIT, box: ABM,
    cast: [["eclipse", "o", "w", { shape: "tre" }]].concat(abcast(6)),
    at: function (t) {
      var s = abump(t, 0.06, 0.22, 0.42, IN), a = abump(t, IN - 0.04, 0.8, 1.3, 1.6), o = 1 - KIT.seg(t, 1.4, 1.66) * (1 - KIT.seg(t, 2.62, 2.84));
      return [abf(X0, Y0, 1, { y: -15 * s - 6 * a, sx: coin(t, 0.08, IN, 2), o: o, k: { "k-al": [14 * a, -19, -6], "k-ar": [-34 * a, 19, -6, 0, -10 * a], "k-head": [0, 0, -36, 0, -2 * a, 1 + 0.1 * a], "k-ray": [360 * KIT.ez(KIT.seg(t, 0.05, 3.4)), 0, -36, 0, 0, 1 + 0.2 * a], "k-xb": [0, 0, -16, 0, 0, 1 + 0.08 * a] } }, { r: 0 })]
        .concat(abgrp(GX, GY, V, -1, function (i) { var v = t - HIT - 0.03 * i, j = abump(t, 0.1, 0.2, 0.8, 0.95), q = abump(t, eat(i), eat(i) + 0.2, HIT - 0.1, HIT); return v > 0 ? i % 2 ? abhurt(v) : [abfall(v), { r: 1 - KIT.seg(v, 0.7, 1.1) }] : { y: -5 * Math.abs(Math.sin(t * 13 + i)) * j, x: 4 * Math.sin(t * 7 + i) * q, r: 5 * Math.sin(t * 6 + i * 2) * q, k: { "k-spear": [10 * Math.sin(t * 9 + i) * q, 28, 6] } }; }));
    },
    fx: function (c, t) {
      var F = this.at(t), g = KIT.ez(KIT.seg(t, IN, 1.3)), a = 1 - KIT.seg(t, 2.7, 3.35), i, m = abp(F[0], AZ.w, "", 0, -36), gl = abump(t, 1.3, 1.55, 2.62, 2.82), u = KIT.seg(t, 1.7, 2.04), e = u * u * (3 - 2 * u);
      F.slice(1).forEach(function (M, i) { var on = KIT.seg(t, 0.12 + i * 0.04, 0.22 + i * 0.04), T = eat(i) + 0.12, v = KIT.seg(t, T - 0.1, T + 0.12); if (v < 1) abvoice(c, GX + V[i][0] + 6 * v, GY + V[i][1] - 74 + 26 * v, 0.85 * on * (1 - v), 1, i); });
      /* the ink runs over the lair */
      if (g > 0 && a > 0) { c.save(); c.beginPath(); c.rect(ABM[0], ABM[1], ABM[2], ABM[3]); c.clip(); c.globalAlpha = 0.78 * a; c.fillStyle = "#0b0d24"; c.beginPath(); for (i = 0; i <= 44; i++) { var q = (i / 44) * 6.2832, R = g * (c.game ? 0.62 : 1) * (430 + 34 * Math.sin(q * 7 + 1) + 22 * Math.sin(q * 11 + t * 3)); c[i ? "lineTo" : "moveTo"](X0 + 26 + Math.cos(q) * R, Y0 - 30 + Math.sin(q) * R * 0.66); } c.fill(); c.lineWidth = 5; c.strokeStyle = "#5a48a8"; c.stroke(); for (i = 0; i < 18; i++) { var x = ABM[0] + 470 * bgold(i), y = ABM[1] + 350 * bgold(i, 1); if (Math.hypot(x - X0, (y - Y0 + 30) * 1.5) < (c.game ? 240 : 400) * g) { c.globalAlpha = 0.8 * a * (0.5 + 0.5 * Math.sin(t * 6 + i)); eoval(c, x, y, 1.8, 1.8, "#dfe7ff"); } } c.restore(); c.globalAlpha = 1; }
      F.slice(1).forEach(function (M, i) { var k = KIT.seg(t, 1.45 + i * 0.05, 1.55 + i * 0.05); abvoice(c, GX + V[i][0], GY + V[i][1] - 74, 0.8 * k, Math.min(1, a * 1.4) * (t < HIT ? 1 : 1 - KIT.seg(t, HIT, HIT + 0.2)), i, 1); });
      /* only its eyes */
      if (gl > 0) { var ex = m[0] + (GX - 4 - m[0]) * e, ey = m[1] + (GY - 92 - m[1]) * e - 24 * Math.sin(e * 3.14), z = 1 + 0.55 * e, bl = t > 1.6 && t < 1.67 ? 0.14 : 1; if (t > 2.5) { ex = m[0]; ey = m[1]; z = 1; gl *= KIT.seg(t, 2.56, 2.68); } else gl *= 1 - KIT.seg(t, 2.38, 2.48); if (u > 0 && u < 1) for (i = 5; i > 0; i--) { c.globalAlpha = 0.13 * gl; eoval(c, ex - 13 * i, ey + 1, 22, 7, "#b9a0ff"); } [[-9, "#ffcf5a", 0.3], [9, "#cfd9ff", -0.3]].forEach(function (q) { c.save(); c.translate(ex + q[0] * z, ey); c.rotate(q[2]); c.globalAlpha = 0.4 * gl; eoval(c, 0, 0, 12 * z, 8 * z * bl, q[1]); c.globalAlpha = gl; eoval(c, 0, 0, 7 * z, 3.8 * z * bl, q[1]); eoval(c, 0, 0, 3 * z, 2.2 * z * bl, "#fff"); c.restore(); }); c.globalAlpha = 1; }
      /* the strike of the crescent blade */
      u = KIT.seg(t, HIT - 0.1, HIT + 0.08); if (u > 0 && t < HIT + 0.36) { c.globalAlpha = 1 - KIT.seg(t, HIT + 0.1, HIT + 0.36); [[86, 21, "#8f5cff"], [82, 10, "#fff"]].forEach(function (q) { var p = [], k, A = -2.7, E = -2.7 + 4.4 * u; for (k = 0; k <= 16; k++) { var w = A + ((E - A) * k) / 16; p.push([GX + Math.cos(w) * q[0], GY - 30 + Math.sin(w) * q[0] * 0.52]); } btaper(c, p.reverse(), q[1], q[2]); }); c.globalAlpha = 1; }
      KIT.flash(c, t, HIT, GX, GY - 24, 62, "#e6dcff", 0.2); KIT.ring(c, t, HIT, GX, GY, 104, "#b9a0ff", 0.5, 6); V.forEach(function (p, i) { KIT.burst(c, t, HIT + 0.03 * i, GX + p[0], GY + p[1] - 24, ["#fff", "#b9a0ff", "#8f5cff"], 7, 44, 0.45, 3.8); });
    },
  };
})();

/* ---------- The Sworn Paladin (Oath) ---------- */
(function () {
  var BX = 402, BY = 652, A = [252, 664], E = [554, 664], S = [[-24, -8], [20, -12], [0, 16]], PT = 1.3;
  ABIL.vow = {
    g: "World bosses", b: "Sworn Paladin: Vow", n: "The Sworn Paladin kneels and swears on its sword. Then it stands up and points at one kingdom in its lair: a golden mark burns above those units, and from now on it fights them with Powerful attack.", T: 2.8, hit: PT, box: ABL,
    cast: [["oath", "o", "b"]].concat(abcast(3, "#9a5fe0"), abcast(3)),
    at: function (t) {
      var n = abump(t, 0.1, 0.32, 0.88, 1.08), p = abump(t, 1.08, 1.26, 1.85, 2.25), hold = t > 0.3 && t < 0.94;
      return [abf(BX, BY, 1, { y: 10 * n - 3 * p, r: 4 * n + 2 * p, k: { "k-lr": [-32 * n, 8, 22, 0, -10 * n], "k-ll": [-32 * n - 6 * p, 8, 22, 0, -10 * n], "k-head": [15 * n, 0, -18], "k-ar": [48 * p, 27, -6, 0, -6 * p, hold ? 0.001 : 1], "k-al": [-8 * n + 7 * p, -30, 4], "k-halo": [0, 0, -56, 0, 6 * n - 3 * p, 1 + 0.25 * abump(t, 0.5, 0.66, 0.86, 1.05) + 0.35 * p], "k-cape": [0, 0, -16, 0, 0, 1 + 0.06 * n, 1 + 0.16 * p] } }, { r: 1 })]
        .concat(abgrp(A[0], A[1], S, 1, function (i) { var h = abump(t, 1.5 + i * 0.08, 1.62 + i * 0.08, 1.7 + i * 0.08, 1.95 + i * 0.08); return { y: -9 * h }; }), abgrp(E[0], E[1], S, -1, function (i) { var h = abump(t, PT + 0.1, PT + 0.24, 2, 2.4), s = Math.sin(t * 38 + i) * h; return { x: -5 * h + s, r: -8 * h, k: { "k-shield": [0, -20, 11, 8 * h, -9 * h] } }; }));
    },
    bk: function (c, t) { var u = KIT.seg(t, PT + 0.12, PT + 0.34); if (u > 0) { var r = 21 * akf(u, [0, 0, 0.6, 1.35, 1, 1]), y = E[1] - 104; c.globalAlpha = 0.34 * u; eoval(c, E[0], E[1], 62, 21, "#ffd76a"); c.globalAlpha = 0.9 * u; eoval(c, E[0], E[1], 62, 21, "#ffc93c", 4); c.globalAlpha = 1; if (t < this.T) abflame(c, E[0], y - 6, 46, u * (1 - KIT.seg(t, 2.4, 2.75)), 3, t, ["#ffc93c", "#fff3b8", "#ff9a3c"]); abseal(c, E[0], y, r, 1, 1); } },
    fx: function (c, t) {
      var F = this.at(t)[0], h = abump(t, 0.28, 0.36, 0.9, 0.98), i, u; if (h > 0) { bpillar(c, BX, BY, 26, 0.6 * abump(t, 0.4, 0.6, 0.85, 1.1), t); bsword(c, BX + 22, BY + 3, 1.06, 0, h); eoval(c, BX + 22, BY - 66, 6.6, 6, BA.o); eoval(c, BX + 22, BY - 66, 5, 4.6, "#e8e4da"); }
      /* the words of the oath rise around it */
      for (i = 0; i < 16; i++) { u = KIT.seg(t, 0.42 + i * 0.022, 1.02 + i * 0.022); if (u <= 0 || u >= 1) continue; var a = i * 0.393 + t * 2.6, x = BX + Math.cos(a) * 64, y = BY - 18 + Math.sin(a) * 17 - 50 * u; c.globalAlpha = Math.sin(u * 3.14); [["#8a5a10", 4.6], ["#ffe08a", 2.6]].forEach(function (q) { KIT.trail(c, [[x - 4, y], [x + 4, y]], q[0], q[1]); KIT.trail(c, i % 2 ? [[x, y - 5], [x, y + 5]] : [[x - 3, y - 5], [x + 3, y - 5]], q[0], q[1]); }); } c.globalAlpha = 1;
      /* a line of light from the sword to the kingdom */
      var m = abp(F, AZ.b, "k-ar", 54, -52); u = KIT.ez(KIT.seg(t, PT - 0.06, PT + 0.14)); a = 1 - KIT.seg(t, 1.7, 2); if (u > 0 && a > 0) { var d = [m[0] + (E[0] - m[0]) * u, m[1] + (E[1] - 104 - m[1]) * u]; c.globalAlpha = 0.5 * a; KIT.trail(c, [m, d], "#ffc93c", 12); c.globalAlpha = a; KIT.trail(c, [m, d], "#fffbe8", 4); c.globalAlpha = 1; }
      KIT.flash(c, t, PT, m[0], m[1], 34, "#fff3b8", 0.24); KIT.flash(c, t, PT + 0.16, E[0], E[1] - 104, 58, "#fff3b8", 0.3); KIT.burst(c, t, PT + 0.16, E[0], E[1] - 104, ["#ffc93c", "#fff"], 16, 72, 0.6, 4.6); KIT.ring(c, t, PT + 0.18, E[0], E[1], 82, "#ffc93c", 0.5, 5);
    },
  };
  var X0 = 260, Y0 = 654, GX = 500, GY = 668, V = [[-46, -14], [-6, -26], [36, -14], [-26, 14], [14, 20], [54, 10]], SE = function (i) { return 0.24 + i * 0.2; }, HIT = 2.12;
  var spot = function (i) { var a = -2.62 + i * 0.524; return [X0 + Math.cos(a) * 128, Y0 - 84 + Math.sin(a) * 104]; };
  ABIL.judgement = {
    g: "World bosses", b: "Sworn Paladin: Dawn's judgement", n: "With every combat round another golden seal lights up. When all five burn, the Sworn Paladin lifts its sword, and a giant blade of light falls from the sky onto the enemy.", T: 3.8, hit: HIT, box: ABM,
    cast: [["oath", "o", "w", { shape: "tre" }]].concat(abcast(6)),
    at: function (t) {
      var u = abump(t, 1.24, 1.44, 1.92, HIT - 0.02), d = abump(t, HIT - 0.06, HIT + 0.04, 2.5, 3), p = 0, i; for (i = 0; i < 5; i++) p += abump(t, SE(i) - 0.03, SE(i) + 0.04, SE(i) + 0.06, SE(i) + 0.18);
      return [abf(X0, Y0, 1, { y: -9 * u - 2.5 * p, r: -5 * u + 7 * d, sy: 1 - 0.04 * d, k: { "k-ar": [-28 * u + 66 * d, 27, -6, 0, -10 * u], "k-al": [12 * u - 8 * d, -20, -14], "k-head": [-9 * u + 6 * d, 0, -18], "k-halo": [0, 0, -56, 0, -4 * u, 1 + 0.4 * u + 0.1 * p], "k-cape": [0, 0, -16, 0, 0, 1, 1 + 0.18 * u], "k-xb": [0, 0, 0, 0, 0, 1 + 0.1 * u + 0.03 * p], "k-xf": [0, 0, 0, 0, -11 * u + 5 * d] } }, { r: 0 })]
        .concat(abgrp(GX, GY, V, -1, function (i) { var v = t - HIT - 0.02 - 0.02 * i, w = abump(t, 1.6, 1.8, 2, HIT); return v > 0 ? [abtoss(v, V[i][0] < 4 ? 30 + i * 6 : -(30 + i * 5), 84 + 5 * i), { r: 1 - KIT.seg(v, 0.05, 0.4) }] : { r: 9 * w, k: { "k-helm": [10 * w, 0, -20], "k-spear": [16 * w, 28, 6], "k-shield": [24 * w, -20, 11, 3 * w, -14 * w] } }; }));
    },
    bk: function (c, t) { var a = abump(t, 1.4, 1.7, 2.2, 2.7); if (a > 0) { c.globalAlpha = 0.42 * a; c.fillStyle = "#2a2140"; c.fillRect(ABM[0], ABM[1], ABM[2], ABM[3]); c.globalAlpha = 1; } var h = KIT.seg(t, HIT, HIT + 0.08) * (1 - KIT.seg(t, 3, 3.6)); if (h > 0) { c.globalAlpha = 0.5 * h; eoval(c, GX, GY, 98, 30, "#ffd76a"); c.globalAlpha = h; [[-80, 8], [-48, -18], [-34, 22], [44, 24], [62, -16], [88, 6]].forEach(function (q) { KIT.trail(c, [[GX, GY], [GX + q[0] * 0.5, GY + q[1] * 0.8], [GX + q[0], GY + q[1]]], "#ffc93c", 4); }); c.globalAlpha = 1; } },
    fx: function (c, t) {
      var i, sky = [GX, ABM[1] + 38], w = KIT.seg(t, 1.72, 1.8);
      for (i = 0; i < 5; i++) {
        var T = SE(i), p = spot(i), u = KIT.seg(t, 1.42 + i * 0.04, 1.74 + i * 0.02), e = u * u, r = 17 * akf(t, [T - 0.06, 0, T + 0.05, 1.4, T + 0.16, 1]), x = p[0] + (sky[0] - p[0]) * e, y = p[1] + (sky[1] - p[1]) * e - 20 * Math.sin(u * 3.14);
        if (t > 0.08 && t < T) { c.globalAlpha = 0.7 * KIT.seg(t, 0.08, 0.2); eoval(c, p[0], p[1], 15, 15, "#e9d9a4", 2.4); c.globalAlpha = 1; } if (t >= T - 0.06 && u < 1) abseal(c, x, y, r * (1 - 0.3 * e), 1, 1, u * 6);
        KIT.flash(c, t, T, p[0], p[1], 36, "#fff3b8", 0.24); KIT.burst(c, t, T, p[0], p[1], ["#ffc93c", "#fff"], 10, 44, 0.45, 3.8); KIT.ring(c, t, T, p[0], p[1], 34, "#ffc93c", 0.36, 4);
      }
      KIT.flash(c, t, 1.76, sky[0], sky[1], 74, "#fffbe8", 0.36); KIT.ring(c, t, 1.76, sky[0], sky[1], 96, "#ffc93c", 0.5, 6);
      /* the sword of light */
      var f = KIT.seg(t, 1.9, HIT), a = Math.min(1, KIT.seg(t, 1.74, 1.86)) * (1 - KIT.seg(t, 2.72, 3.1)), Y = t < 1.9 ? GY - 170 : GY - 170 * (1 - f * f) + 9 * f, z = 3.5; if (a > 0) { bpillar(c, GX, GY, 34, 0.75 * a * (t < HIT ? 0.6 : 1), t); c.globalAlpha = 0.36 * a; KIT.trail(c, [[GX, Y - 14], [GX, Y - 180]], "#ffe08a", 58); c.globalAlpha = 1; bsword(c, GX, Y, z, 0, a); }
      bdawn(c, GX, GY, t, HIT, 100, 124); KIT.flash(c, t, HIT, GX, GY - 20, 140, "#fffbe8", 0.3); KIT.ring(c, t, HIT, GX, GY, 156, "#fff", 0.55, 9); KIT.ring(c, t, HIT + 0.08, GX, GY, 124, "#ffc93c", 0.55, 6); cdust(c, t, HIT + 0.02, GX, GY, 12, 100, 0.55); KIT.burst(c, t, HIT, GX, GY - 16, ["#ffc93c", "#fff", "#ffe08a"], 26, 140, 0.7, 6); abnum(c, t, HIT + 0.14, GX, GY - 124, "20 hits");
    },
  };
})();

/* ---------- The Archfey Patron (Pact) ---------- */
(function () {
  var BX = 282, BY = 652, GX = 500, GY = 660, S = [[-38, -14], [2, -22], [42, -8], [-16, 16], [24, 20]], BL = 0.56, PK = ["#ff9ae8", "#fff", "#e8a0ff", "#ffe27a"], H = function (i) { return 1.12 + i * 0.05; }, E = 2.3;
  ABIL.glamour = {
    g: "World bosses", b: "Archfey Patron: Fey glamour", n: "The Archfey Patron blows glitter out of its hand. The enemy group breathes it in, their eyes turn pink, and Hexed they stagger into one another.", T: 2.8, hit: 1.2, box: ABM,
    cast: [["pact", "o", "b"]].concat(abcast(5)),
    at: function (t) {
      var a = abump(t, 0.08, 0.34, 0.5, BL), b = abump(t, BL - 0.03, BL + 0.08, 0.9, 1.2), l = Math.sin(t * 25) * abump(t, 1.4, 1.6, 2.1, 2.45), f = Math.sin(t * 13) * abump(t, 0.1, 0.3, 2.1, 2.5);
      return [abf(BX, BY, 1, { x: -5 * a + 8 * b, y: -3 * Math.abs(f) + 2 * l, r: -7 * a + 9 * b, k: { "k-ar": [-46 * a - 56 * b, 11, -12], "k-star": [0, 37, -22, 0, 0, Math.max(0.05, 1 + 1.2 * a - 0.95 * b)], "k-al": [12 * a - 14 * b, -11, -12], "k-head": [-9 * a + 12 * b + 2.5 * l, 0, -16, 3 * b, 0], "k-wr": [-9 * a + 9 * f, 8, -6], "k-wl": [9 * a - 9 * f, -8, -6] } }, { r: 0 })]
        .concat(abgrp(GX, GY, S, -1, function (i) { var h = abump(t, H(i), H(i) + 0.2, E, E + 0.36), q = t * 7 + i * 2.1, s = Math.sin(q), v = Math.cos(q * 0.7); return { x: 11 * s * h, y: -4 * Math.abs(v) * h, r: 15 * s * h, k: { "k-spear": [26 * v * h, 28, 6], "k-shield": [-22 * s * h, -20, 11], "k-helm": [-13 * s * h, 0, -20, 3 * v * h, -3 * h], "k-ll": [18 * s * h, -7, 24], "k-lr": [-18 * s * h, 8, 24] } }; }));
    },
    fx: function (c, t) {
      var F = this.at(t), z = AZ.b, m = abp(F[0], z, "k-ar", 37, -18), i, u, x, y; u = abump(t, 0.1, 0.3, 0.5, 0.64); if (u > 0) for (i = 0; i < 8; i++) estar(c, m[0] + Math.cos(i * 0.785 + t * 5) * 14 * u, m[1] + Math.sin(i * 0.785 + t * 5) * 9 * u, 4.6 * u, PK[i % 4]);
      for (i = 0; i < 46; i++) { u = KIT.seg(t, BL + 0.012 * (i % 20), 1.24 + 0.4 * bgold(i)); if (u <= 0 || u >= 1) continue; var e = KIT.ez(u); var w = Math.sqrt(e); x = BX + 46 + (GX - BX - 46) * e + (bgold(i) - 0.5) * 132 * w; y = BY - 74 + (GY - 30 - BY + 74) * e + (bgold(i, 1) - 0.5) * 84 * w - 34 * Math.sin(u * 3.14) + 6 * Math.sin(t * 11 + i); c.globalAlpha = Math.min(1, 5 * u, 3.4 * (1 - u)) * (i % 5 ? 1 : 0.5); if (i % 5) estar(c, x, y, 4 + 3 * (i % 3), PK[i % 4]); else eoval(c, x, y, 12 + 13 * u, 9 + 8 * u, i % 2 ? "#ffc4f2" : "#e8c8ff"); }
      c.globalAlpha = 1; KIT.ring(c, t, BL + 0.02, BX + 48, BY - 74, 40, "#ff9ae8", 0.4, 4); KIT.ring(c, t, 1.2, GX, GY, 92, "#ff9ae8", 0.55, 5);
      F.slice(1).forEach(function (M, i) { var h = abump(t, H(i), H(i) + 0.12, E, E + 0.3), k; if (h <= 0) return; [-4.6, 4.6].forEach(function (x) { var q = abp(M, AZ.s, "", x, -9); c.globalAlpha = 0.6 * h; eoval(c, q[0], q[1], 5.4, 5.4, "#ff6ad8"); c.globalAlpha = h; eoval(c, q[0], q[1], 3, 3, "#fff"); eoval(c, q[0], q[1], 1.7, 1.7, "#e02aa8"); }); c.globalAlpha = 1; var o = abp(M, AZ.s, "", 0, -42); for (k = 0; k < 3; k++) { var a = t * 6 + k * 2.09 + i; estar(c, o[0] + Math.cos(a) * 15, o[1] + Math.sin(a) * 5, 5.4 * h, k ? "#ffe27a" : "#ff9ae8"); } });
      for (i = 0; i < 4; i++) bflies(c, t, 1.3 + i * 0.09, GX - 48 + i * 32, GY - 62 - 9 * (i % 2), 1, 50, 1);
    },
  };
  var X0 = 262, Y0 = 654, K = [[438, 556, "e"], [552, 618, "#9a5fe0"], [446, 700, "#e8b93f"]], V = [[-16, -6], [18, 2], [-2, 16]], FL = function (i) { return 0.36 + i * 0.1; }, OK = [1.42, 1.66], BU = 1.86, TH = 2.12, GO = 3.12, PY = -98;
  ABIL.demand = {
    g: "World bosses", b: "Archfey Patron: Patron's demand", n: "The Archfey Patron sends a contract to every kingdom in its lair. Two of them do what it asks in time. The third fails: its contract burns, and thorns wind round its units.", T: 3.8, hit: TH, box: ABM,
    cast: [["pact", "o", "w", { shape: "tre" }]].concat(abcast(3, K[0][2]), abcast(3, K[1][2]), abcast(3, K[2][2])),
    at: function (t) {
      var a = abump(t, 0.06, 0.26, 0.34, 0.5), b = abump(t, 0.4, 0.52, 0.76, 1.05), w = abump(t, 1.0, 1.2, 1.8, 2.0), s = abump(t, 1.86, 1.98, 2.1, 2.3), l = Math.sin(t * 25) * abump(t, 2.3, 2.45, 3.1, 3.5), f = Math.sin(t * 9) * abump(t, 0.1, 0.3, 3.1, 3.6), F;
      F = [abf(X0, Y0, 1, { y: -5 * b + 2.6 * l, r: -5 * a + 5 * b - 3 * Math.abs(l), k: { "k-ar": [-40 * a + 14 * b - 30 * w - 66 * s, 11, -12], "k-star": [0, 37, -22, 0, 0, 1 + 0.8 * a + 1.3 * s], "k-al": [34 * a - 30 * b, -11, -12], "k-head": [-6 * a + 6 * b + 7 * w + 4 * l, 0, -16], "k-wr": [8 * f - 8 * b, 8, -6, 0, 0, 1 + 0.05 * b], "k-wl": [-8 * f + 8 * b, -8, -6, 0, 0, 1 + 0.05 * b], "k-xf": [-6 * a + 6 * b + 4 * l, 0, -16], "k-xb": [2 * f, 0, 0] } }, { r: 0 })];
      K.forEach(function (k, g) { F = F.concat(abgrp(k[0], k[1], V, -1, function (i) { var r = abump(t, FL(g) + 0.4, FL(g) + 0.5, 1.2, 1.4), h, s; if (g < 2) { h = abump(t, OK[g], OK[g] + 0.1, OK[g] + 0.14, OK[g] + 0.32); return { r: 6 * r, y: -15 * h, k: { "k-spear": [-14 * h, 28, 6, 0, -8 * h] } }; } h = abump(t, TH + i * 0.05, TH + 0.2 + i * 0.05, GO, GO + 0.3); s = Math.sin(t * 40 + i * 2) * h; r = Math.max(r, abump(t, 1.4, 1.5, 1.9, TH)); return { r: 6 * r - 5 * h + 3 * s, x: 1.6 * s, y: 3 * h, k: { "k-spear": [-20 * h, 28, 6], "k-shield": [18 * h, -20, 11] } }; })); });
      return F;
    },
    fx: function (c, t) {
      var F = this.at(t), i, m = abp(F[0], AZ.w, "k-al", -37, 6);
      K.forEach(function (k, g) {
        var T = FL(g), u = KIT.seg(t, T, T + 0.42), e = KIT.ez(u), y = k[1] + PY, x = m[0] + (k[0] - m[0]) * e, Y = m[1] + (y - m[1]) * e - 56 * Math.sin(u * 3.14), end = g < 2 ? OK[g] : BU, o = KIT.seg(t, T + 0.4, T + 0.56), out = g < 2 ? KIT.seg(t, end + 0.3, end + 0.56) : 0, b = g === 2 ? KIT.seg(t, BU, BU + 0.42) : 0, j;
        if (u <= 0) return; for (j = 1; j < 6 && u < 1; j++) { var q = Math.max(0, u - j * 0.05), w = KIT.ez(q); c.globalAlpha = 0.7 * (1 - j / 6); estar(c, m[0] + (k[0] - m[0]) * w, m[1] + (y - m[1]) * w - 56 * Math.sin(q * 3.14), 6, PK[j % 4]); } c.globalAlpha = 1;
        /* its paper, the time that runs out around it, the answer */
        if (b < 1 && out < 1) { c.save(); c.translate(x, Y + 2.4 * Math.sin(t * 5 + g) * o); c.rotate((1 - e) * 9 + 0.05 * Math.sin(t * 6 + g)); c.globalAlpha = (1 - out) * (1 - KIT.seg(b, 0.75, 1)); c.scale(1 + 0.25 * out, 0.4 + 0.6 * o); if (b > 0) { c.beginPath(); c.rect(-40, -40, 80, 40 + 24 - 46 * b); c.clip(); } bpaper(c, 2.1, g); c.restore(); c.globalAlpha = 1; }
        if (o > 0 && t < end + 0.06) { var r = 1 - KIT.seg(t, T + 0.5, BU); eoval(c, k[0], y, 29, 29, BA.o, 6.4, -1.57, 4.71); eoval(c, k[0], y, 29, 29, "#5a4a6a", 3.6, -1.57, 4.71); if (r > 0.01) eoval(c, k[0], y, 29, 29, r > 0.35 ? "#ff9ae8" : "#ff4a5a", 4, -1.57, -1.57 + 6.28 * r); }
        KIT.flash(c, t, T + 0.42, k[0], y, 34, "#ffd6f6", 0.24);
        if (g < 2) { var h = akf(t, [end, 0, end + 0.1, 1.35, end + 0.18, 1]) * (1 - out); if (t > end && h > 0) { eline(c, [[k[0] - 12 * h, y], [k[0] - 3 * h, y + 9 * h], [k[0] + 14 * h, y - 12 * h]], "#6fdc5a", 6.4); } KIT.burst(c, t, end, k[0], y, ["#6fdc5a", "#fff"], 12, 48, 0.5, 4); KIT.burst(c, t, end + 0.36, k[0], y, PK, 12, 44, 0.5, 4); }
        else { if (b > 0 && b < 1) { abflame(c, k[0], y + 20 - 44 * b, 46, 1, 2, t, ["#ff6ad8", "#ffd0f4", "#b04ae0"]); abflame(c, k[0] + 7, y + 20 - 44 * b, 40, 1, 5, t, ["#ff6ad8", "#ffd0f4", "#b04ae0"]); } KIT.flash(c, t, BU, k[0], y, 44, "#ff9ab0", 0.24); KIT.ring(c, t, BU, k[0], y, 60, "#ff4a5a", 0.45, 5); for (j = 0; j < 9; j++) { q = KIT.seg(t, BU + 0.1 + j * 0.03, BU + 0.8 + j * 0.03); if (q > 0 && q < 1) { c.globalAlpha = 1 - q; eoval(c, k[0] + (bgold(j) - 0.5) * 60 + 6 * Math.sin(q * 8), y + 10 + 50 * q, 3.2, 2.2, "#3a2f40"); } } c.globalAlpha = 1; }
      });
      V.forEach(function (v, i) { var T = TH - 0.06 + i * 0.05, x = K[2][0] + v[0], y = K[2][1] + v[1]; cdust(c, t, T, x, y, 5, 24, 0.36); abthorn(c, x, y + 1, 1.12, KIT.ez(KIT.seg(t, T, T + 0.4)), 1 - KIT.seg(t, GO, GO + 0.36)); KIT.burst(c, t, T + 0.36, x, y - 22, ["#d86bd0", "#5c8a3a", "#fff"], 8, 38, 0.45, 3.6); });
      KIT.ring(c, t, TH, K[2][0], K[2][1], 74, "#d86bd0", 0.5, 5); abnum(c, t, TH + 0.2, K[2][0], K[2][1] - 72, "Bane"); for (i = 0; i < 6; i++) bflies(c, t, 2.36 + i * 0.05, X0 + (i % 2 ? 78 : -78) + 8 * (i - 3), Y0 - 60 - 22 * Math.floor(i / 2), 1, 64, 1);
    },
  };
})();
