/* ===== Illusion: a stage show without a showman. A crooked little theatre pops out of the ground, white gloves do the trick, a hat and a cane help ===== */
(function () {
var S = KIT.seg, up = fseg, L = [], CAP = ["cap1", "o", "c", { nr: 1 }], NR = { nr: 1 }, ZM = AZ.m, FT = ["foot", "o", "m"], CT = ["vbcut", "o", "m"], EN = ["foot", "e", "m"];
var F = function (n, x, y, f, Q, X) { var p = cp(n, x, y); return abf(p[0], p[1], f, Q || {}, X); }, dim = function (c, C, t, A, B, a) { aqdim(c, C.B, a * up(t, A, A + 0.6) * (1 - up(t, B, B + 0.5)), "22,10,30"); };
var mrg = function (a, b) { return Object.assign({}, a, b, { k: Object.assign({}, a.k || {}, b.k || {}) }); }, idle = function (t, i) { return { y: -0.8 * Math.sin(t * 2.4 + i * 2) }; }, sq = function (t, T) { var v = t - T; return v < 0 || v > 0.35 ? {} : { sy: 1 - 0.14 * Math.sin((v / 0.35) * 3.14), sx: 1 + 0.08 * Math.sin((v / 0.35) * 3.14) }; };
var ties = function (f) { return vbtie(f, ZM); }, ES = function (t, a, b) { return KIT.ez(S(t, a, b)); };
/* coins out of x0 y0 to x1 y1, n of them from time T */
var coins = function (c, t, T, x0, y0, x1, y1, n, h) { for (var i = 0; i < n; i++) { var u = S(t, T + i * 0.09, T + 0.62 + i * 0.09), a = 1 - S(t, T + 1.3 + i * 0.05, T + 1.65 + i * 0.05), dx = (i - (n - 1) / 2) * 15; if (u <= 0 || a <= 0) continue; c.save(); c.globalAlpha *= a; scoin(c, x0 + (x1 + dx - x0) * u, y0 + (y1 + (i % 2) * 7 - y0) * u - (h || 60) * Math.sin(u * 3.14), 9.5, u < 1 ? Math.cos(u * 10 + i) : 1); c.restore(); } };
/* a card that flies to the capital */
var home = function (c, t, A, B, p, z, k, X) { var u = up(t, A, B), h = cp(0, 0, -16); if (u < 1) vbcard(c, p[0] + (h[0] - p[0]) * u, p[1] + (h[1] - p[1]) * u - 40 * Math.sin(u * 3.14), z * (1 - 0.6 * u), -14 * Math.sin(u * 3.14), k, X); };
var B1 = [258, 86, 124, 93], BW = [242, 64, 152, 114], BR = [4, 5, 6, 13, 14, 15], Y0 = 10, ON = 12;
/* ---------- Stunt Double ---------- */
L.push({
  id: "illusion-stunt-double", n: "Stunt Double", k: 1, T: 5.4, hit: 3, b: B1, own: [5], bare: BR,
  w: "A crooked little theatre pops up out of the ground round your unit. A white glove pulls a lever, and the unit drops through a trapdoor. In the same spot a flat painted copy of it flips up. The glove taps it, and it looks quite real. When the theatre is gone, only you still see that it is cardboard, and the pale shadow of the real unit beside it.",
  cast: [["foot", "o", "m", { clip: 1 }], CT, FT, ["foot", "o", "m", { sil: ["#8a7ab0", "#e9dcff"], nr: 1 }]],
  at: function (t) { var f = ES(t, 1.75, 2.15), y = 118 * f * f, g = vbbo(S(t, 2.3, 2.65)), k = 5 * Math.sin((t - 2.6) * 16) * (1 - S(t, 2.6, 3.1)) * (t > 2.6 ? 1 : 0), P = { sy: Math.max(0.03, g), r: k }, tn = vbturn(t, 4.55), e = up(t, 4.7, 5.2); return [F(5, 0, Y0 - 6, 1, mrg(idle(t, 0), { y: y, r: 0, k: t > 1.7 ? { "k-spear": [-26 * f, 28, 6], "k-shield": [-30 * f, -20, 11] } : {} }), { r: 1 - S(t, 1.7, 1.9), h: t >= 2.2 ? 1 : 0, c: 1 }), F(5, 0, Y0 - 6, 1, t < 3.5 ? P : { sx: tn.w }, { h: t < 2.3 || (t > 3.05 && !tn.k) ? 1 : 0, r: S(t, 3.4, 3.6) }), F(5, 0, Y0 - 6, 1, mrg(mrg(sq(t, 3.05), idle(t - 3.4, 0)), t > 4.5 ? { sx: tn.w } : {}), { h: t <= 3.05 || tn.k ? 1 : 0, r: S(t, 3.1, 3.4) }), F(5, -17, Y0 - 9, 1, mrg(idle(t, 1), { o: 0.5 * e, x: 8 * (1 - e) }), { h: e <= 0 ? 1 : 0 })]; },
  bk: function (c, t) { var p = cp(5, 0, Y0), u = vbu(t, 0.1, 4.2), tr = S(t, 1.66, 1.76) * (1 - S(t, 2.22, 2.32)); dim(c, this, t, 0, 4.3, 0.26); vbback(c, p[0], p[1], 1, u, t, { trap: tr }); },
  fx: function (c, t) {
    var p = cp(5, 0, Y0), l = up(t, 1.45, 1.66), lx = p[0] + 56, u = S(t, 0.95, 1.15) * (1 - S(t, 2.6, 2.8)), r = -0.6 + 1.2 * l, h = [lx + Math.sin(r) * 30, p[1] - 8 - Math.cos(r) * 30]; if (u > 0) { c.save(); c.globalAlpha *= u; KIT.trail(c, [[lx, p[1] - 6], h], BA.o, 9); KIT.trail(c, [[lx, p[1] - 6], h], VB.g, 4.6); sfil(c, "M" + (lx - 12) + " " + (p[1] - 1) + "L" + (lx - 8) + " " + (p[1] - 11) + "H" + (lx + 8) + "L" + (lx + 12) + " " + (p[1] - 1) + "Z", VB.wd, 3); eoval(c, h[0], h[1], 7.4, 7.4, BA.o); eoval(c, h[0], h[1], 5, 5, VB.r); c.restore(); }
    vbfront(c, p[0], p[1], 1, vbu(t, 0.1, 4.2), t); vbcoin(c, t, 1.05, 2.25, h[0] + 20, h[1] - 4, 0.62, -78, 1, PTP.hold); var a = S(t, 2.75, 3), y = p[1] - 66 - 26 * (1 - a) + 20 * abump(t, 2.92, 3.05, 3.08, 3.25); vbcoin(c, t, 2.6, 3.6, p[0] + 26, y - 26, 0.62, 206, 1, PTP.point); vbtwink(c, t, 3.05, p[0] + 6, p[1] - 52, 34); vbpuff(c, t, 2.26, p[0], p[1] - 18, 40);
  },
});
/* ---------- Doppelgangers ---------- */
L.push({
  id: "illusion-doppelgangers", n: "Doppelgangers", k: 1, T: 5.2, hit: 2.6, b: BW, own: [5], bare: BR,
  w: "The little theatre pops up. Two gloves let a giant top hat drop over your unit. It wobbles, something bumps inside, and when the gloves lift it, three of them stand there and look at one another in surprise. Then two of them turn, and only you see it: they are painted cardboard.",
  cast: [FT, FT, FT, CT, CT],
  at: function (t) { var N = this.TN || 4.35, tn = vbturn(t, N), s = vbbo(S(t, 2.55, 3)), l = t > 2.95 && t < 4.2; return [0, -1, 1, -1, 1].map(function (q, i) { var cut = i > 2; if (cut) return F(5, 21 * q * s, Y0 - 6, 1, { sx: tn.w }, { h: tn.k ? 0 : 1 }); var j = i ? 7 * abump(t, 2.95 + i * 0.12, 3.05 + i * 0.12, 3.08 + i * 0.12, 3.2 + i * 0.12) : 6 * abump(t, 3.35, 3.45, 3.48, 3.6), f = i ? (l && t < 3.7 ? -q : 1) : l && t > 3.3 && t < 3.75 ? -1 : 1; return F(5, 21 * q * s, Y0 - 6 + (i ? 0 : 2) * s, f || 1, mrg(idle(t, i), { y: -j * 1.6, k: l ? { "k-spear": [-12 * (i ? 1 : 0.4), 28, 6] } : {} }, i && t > N - 0.05 ? { sx: tn.w } : {}), { h: (i && (t < 2.5 || tn.k)) || (t > 1.6 && t < 2.45) ? 1 : 0 }); }); },
  bk: function (c, t) { var p = cp(5, 0, Y0); dim(c, this, t, 0, 4, 0.26); vbback(c, p[0], p[1], 1.2, vbu(t, 0.1, 4), t); },
  fx: function (c, t) {
    var p = cp(5, 0, Y0), d = S(t, 1.25, 1.55), g = up(t, 2.45, 2.95), y = p[1] - 11 - 130 * (1 - d * d) - 140 * g, w = 8 * Math.sin(t * 22) * abump(t, 1.6, 1.75, 2.2, 2.45), a = S(t, 1.0, 1.2) * (1 - S(t, 3.05, 3.3)); if (a > 0) { vbhat(c, p[0], y - 4 * Math.abs(Math.sin(t * 22)) * abump(t, 1.6, 1.75, 2.2, 2.4), 1.72, w, 1, { a: a }); [-1, 1].forEach(function (s) { vbglove(c, p[0] + s * 72, y - 6, 0.6, s * -62, -s, PTP.hold, { a: a * (1 - 0) }); }); }
    vbpuff(c, t, 1.52, p[0], p[1] - 8, 58); vbpuff(c, t, 2.48, p[0], p[1] - 34, 74); vbfront(c, p[0], p[1], 1.2, vbu(t, 0.1, 4), t); [-1, 1].forEach(function (s) { vbtwink(c, t, 2.75 + (s > 0 ? 0.12 : 0), p[0] + s * 48, p[1] - 70, 26); });
  },
});
/* ---------- Glamor ---------- */
var BC = [234, 62, 168, 126], GW = [["wizard", 1.35, 1.95], ["fighter", 2.0, 2.6], ["dragon", 2.65, 9]], GX = [-52, -20, 0];
L.push({
  id: "illusion-glamor", n: "Glamor", k: 1, T: 5.6, hit: 3.2, b: BC, own: [0, 4, 5, 13, 14], bare: BR,
  w: "The theatre pops up beside your capital, and a costume rack rolls onto the stage. The gloves hold one costume after another in front of a small Foot Soldier: Wizard, Fighter, Dragon. The last one snaps shut round it. Now a Dragon stands there, with soldier's boots showing for a moment. Then it turns, and only you see the truth: a Foot Soldier with a cardboard Dragon mask.",
  cast: [CAP, FT, ["wizard", "o", "m", NR], ["fighter", "o", "m", NR], ["dragon", "o", "m", NR], ["vbfd", "o", "m"]],
  at: function (t) { var p = 17, tn = vbturn(t, 4.6), o = [F(0, 0, 0, 1), F(5, p + 17, Y0 - 1, 1, mrg(idle(t, 0), t > 1.35 && t < 2.7 ? { r: 4 * Math.sin(t * 6) } : {}), { h: t >= 3.1 || t < 0.8 ? 1 : 0, r: S(t, 0.8, 1.1) })]; GW.forEach(function (q, i) { var u = up(t, q[1], q[1] + 0.25) * (i < 2 ? 1 - up(t, q[2] - 0.25, q[2]) : 1), r = up(t, 0.95, 1.3), x0 = -29 + i * 11 - 40 * (1 - r), a = S(t, 0.95, 1.15) * (i < 2 ? 1 - S(t, 3.7, 4) : 1), z = i === 2 ? 0.62 + 0.38 * u : 0.62 + 0.38 * u, sw = 5 * Math.sin(t * 5 + i) * (1 - u) + (i < 2 ? 0 : 0), snap = i === 2 && t > 3.1; o.push(F(5, 17 + x0 + (p - x0) * u, Y0 - 1 + (-14) * (1 - u), 1, mrg({ sx: z * (snap ? 1 : 0.55 + 0.45 * u * (i === 2 ? S(t, 2.9, 3.1) : 0.5)), sy: z, r: sw, o: a }, snap ? mrg(mrg(sq(t, 3.1), idle(t, 1)), t > 4.5 ? { sx: tn.w } : {}) : {}), { h: a <= 0 || (snap && tn.k) ? 1 : 0, r: snap ? 1 : 0 })); }); o.push(F(5, p + 17, Y0 - 1, 1, mrg(idle(t, 0), { sx: tn.w }), { h: tn.k ? 0 : 1 })); return o; },
  bk: function (c, t) { var p = cp(5, 17, Y0 + 5); dim(c, this, t, 0, 4.3, 0.26); vbback(c, p[0], p[1], 1.28, vbu(t, 0.05, 4.2), t); var r = up(t, 0.95, 1.3), a = S(t, 0.95, 1.1) * (1 - S(t, 3.7, 4)), x = p[0] - 66 - 86 * (1 - r), y = p[1] - 12; if (a > 0) { c.save(); c.globalAlpha *= a; [["#17121c", 9], [VB.g, 4.6]].forEach(function (q) { KIT.trail(c, [[x - 22, y], [x - 22, y - 84], [x + 62, y - 88], [x + 62, y]], q[0], q[1]); }); [-22, 62].forEach(function (q) { eoval(c, x + q, y + 2, 6, 6, BA.o); eoval(c, x + q, y + 2, 3.6, 3.6, VB.gl); }); c.restore(); } },
  fx: function (c, t) { var p = cp(5, 17, Y0 + 5), A = this.at(t), e = A[1]; vbfront(c, p[0], p[1], 1.28, vbu(t, 0.05, 4.2), t); vbcoin(c, t, 1.25, 3.05, e.x - 34 - 4 * Math.sin(t * 10), e.y - 46, 0.62, 58, -1, PTP.hold); vbcoin(c, t, 1.25, 3.05, e.x + 36 + 4 * Math.sin(t * 10), e.y - 46, 0.62, -58, 1, PTP.hold); vbpuff(c, t, 3.02, e.x, e.y - 30, 64); var b = S(t, 3.1, 3.2) * (1 - S(t, 4.1, 4.4)); if (b > 0) { c.save(); c.globalAlpha *= b; [-9, 9].forEach(function (q, i) { var s = 3 * Math.max(0, Math.sin(t * 9 + i * 3.14)) * (t < 4 ? 1 : 0); sfil(c, "M" + (e.x + q - 7) + " " + (e.y + 3 - s) + "V" + (e.y - 9 - s) + "H" + (e.x + q + 4) + "V" + (e.y - 4 - s) + "L" + (e.x + q + 10) + " " + (e.y + 3 - s) + "Z", "#6b4a32", 3); }); c.restore(); } vbtwink(c, t, 3.6, e.x + 18, e.y - 66, 28); },
});
/* ---------- Parlour Game ---------- */
var PG = [["scissors", "paper"], ["rock", "paper"], ["scissors", "scissors"]];
L.push({
  id: "illusion-parlour-game", n: "Parlour Game", k: 2, T: 5, hit: 2.8, b: BW, bare: BR, own: [5], vs: ["You win", "They win", "Draw"],
  w: ["The theatre pops up, with a hat full of gold on its stage. Two gloves face each other, one yours, one the other player's. They shake three times and show their signs. Your scissors cut their paper, and all the gold jumps out of the hat to you.", "Two gloves face each other over a hat full of gold and shake three times. Their paper wraps up your rock. The hat shares its gold: some for them and some for you.", "Two gloves face each other and shake three times. Scissors against scissors: a draw. The gloves shrug, and play once more."],
  cast: [], at: function () { return []; },
  bk: function (c, t) { var p = cp(5, 0, Y0); dim(c, this, t, 0, 4.2, 0.26); vbback(c, p[0], p[1], 1.22, vbu(t, 0.05, 4.2), t); },
  fx: function (c, t, v) {
    var p = cp(5, 0, Y0), G = PG[v || 0], H = S(t, 0.9, 1.1) * (1 - S(t, 4.15, 4.35)), D = v === 2, k = function (T) { return Math.abs(Math.sin(S(t, T, T + 1.05) * 9.42)); }, T0 = 1.45, r = D && t > 3.5 ? 1 : 0, b = -26 * (k(T0) + (D ? k(3.45) : 0)), op = r ? 0 : up(t, 2.5, 2.62), win = [18 * abump(t, 2.9, 3.05, 3.1, 3.3) * (v ? 0 : 1), 18 * abump(t, 2.9, 3.05, 3.1, 3.3) * (v === 1 ? 1 : 0)], lose = [v === 1 ? up(t, 3, 3.3) : 0, v === 0 ? up(t, 3, 3.3) : 0], shr = D ? 18 * Math.sin(S(t, 2.85, 3.4) * 3.14) : 0;
    if (H > 0) { vbhat(c, p[0], p[1] - 50, 0.86, 3 * Math.sin(t * 4), -1, { a: H, glow: 0.9 * (D ? 1 : 1 - S(t, 3.1, 3.6)) }); if (D || t < 3.2) { c.save(); c.globalAlpha *= H; [[-10, -1], [8, -3], [-1, -8]].forEach(function (q) { scoin(c, p[0] + q[0], p[1] - 52 + q[1], 8.5, 1); }); c.restore(); } }
    vbfront(c, p[0], p[1], 1.22, vbu(t, 0.05, 4.2), t); var sn = v === 0 ? 0.5 + 0.5 * Math.sin(t * 24) : 0, sg = G[0] === "scissors" ? ptmix(VBP.scissors, { f: [[-5, 0, 0], [5, 0, 0], [1, 1, 0], [3, 1, 0]], th: [38, 0, 52] }, sn * abump(t, 2.85, 2.95, 3.4, 3.5)) : VBP[G[0]];
    [[-1, sg, 0], [1, VBP[G[1]], 1]].forEach(function (q, i) { var s = q[0]; vbcoin(c, t, 0.95, 4.1, p[0] + s * (64 - win[i] + 10 * lose[i]), p[1] - 66 + b - shr, 0.86 * (1 - 0.12 * lose[i]), -s * (82 + 22 * lose[i] + shr) + s * b * 0.5, s, ptmix(VBP.rock, q[1], op), { foe: q[2] }); });
    [2.55].forEach(function (T) { vbtwink(c, t, T, p[0], p[1] - 70, 36); }); if (v === 0) coins(c, t, 3.1, p[0], p[1] - 56, p[0] - 70, p[1] + 20, 6, 70); if (v === 1) { coins(c, t, 3.1, p[0], p[1] - 56, p[0] - 78, p[1] + 20, 3, 60); coins(c, t, 3.15, p[0], p[1] - 56, p[0] + 78, p[1] + 20, 3, 60); }
  },
});
/* ---------- Sleight of Hand ---------- */
L.push({
  id: "illusion-sleight-of-hand", n: "Sleight of Hand", k: 1, T: 5.4, hit: 2.4, b: BC, own: [0, 4, 5, 13, 14], bare: BR,
  w: "Beside your capital the theatre pops up. One glove fans out five cards with little soldiers on them. The other glove passes over them, and one after another they slip up its cuff. The fan still shows five soldiers, but they are only painted. One of them winks. Then a cardboard soldier pops up beside your capital: only you see that it is not real.",
  cast: [CAP, CT], at: function (t) { return [F(0, 0, 0, 1), F(4, 6, 0, 1, { sy: Math.max(0.03, vbbo(S(t, 4.65, 5))) }, { h: t < 4.65 || !chsp(4) ? 1 : 0 })]; },
  bk: function (c, t) { var p = cp(5, 17, Y0 + 5); dim(c, this, t, 0, 4.4, 0.26); vbback(c, p[0], p[1], 1.28, vbu(t, 0.05, 4.4), t); },
  fx: function (c, t) {
    var p = cp(5, 17, Y0 + 5), f = up(t, 1.0, 1.4) * (1 - up(t, 4.05, 4.35)), g = [p[0] - 2, p[1] - 30], m = S(t, 1.65, 3.1), hx = p[0] + 92 - 184 * m, hy = p[1] - 104 - 14 * Math.sin(m * 3.14), i; vbfront(c, p[0], p[1], 1.28, vbu(t, 0.05, 4.4), t); var k = cp(4, 6, 0); if (chsp(4)) vbpuff(c, t, 4.6, k[0], k[1] - 8, 34);
    if (f > 0) { for (i = 0; i < 5; i++) { var a = (i - 2) * 27 * f, r = a / 57.3, x = g[0] + Math.sin(r) * 62, y = g[1] - Math.cos(r) * 54, d = hx < x + 4; vbcard(c, x, y, 0.92 * (0.4 + 0.6 * f), a, d ? "flat" : "soldier", { wink: i === 1 && t > 3.3 ? (abump(t, 3.45, 3.55, 3.85, 3.95) > 0.4 ? 1 : 0.1) : 0 }); } vbglove(c, g[0], g[1] + 8, 0.74, 4, 1, ptmix(PTP.hold, PTP.hold, 0), { a: Math.min(1, f * 1.5) }); }
    var h = S(t, 1.35, 1.6) * (1 - S(t, 3.25, 3.5)); if (h > 0) vbglove(c, hx, hy, 0.78, 158, 1, VBP.paper, { a: h });
    for (i = 0; i < 5; i++) { var a2 = (i - 2) * 27 / 57.3, x2 = g[0] + Math.sin(a2) * 62, y2 = g[1] - Math.cos(a2) * 54, T = 1.65 + 1.45 * (p[0] + 88 - x2) / 184, u = S(t, T, T + 0.4); if (u > 0 && u < 1) vbcard(c, x2 + (hx - 16 - x2) * u, y2 + (hy - 44 - y2) * u, 0.9 * (1 - 0.62 * u), a2 * 57.3 * (1 - u) - 30 * u, "soldier", { glow: 0.6 }); }
  },
});
/* ---------- Levitation ---------- */
var LG = [[-20, 0], [20, 0], [0, 3]];
L.push({
  id: "illusion-levitation", n: "Levitation", k: 1, T: 5.4, hit: 2.6, b: BW, own: [5], bare: BR,
  w: "The theatre pops up behind your group. A glove holds a wooden cross, and strings come down from it and tie themselves to the units. Up they go! They dangle and kick, get used to it, and then float quite calmly. The theatre folds up, and the group flies on by itself.",
  cast: [FT, FT, FT],
  at: function (t) { var h = up(t, 1.75, 2.5), j = abump(t, 1.8, 2, 2.9, 3.4), r = up(t, 3.1, 3.7); return LG.map(function (q, i) { var w = Math.sin(t * 13 + i * 2) * j; return F(5, q[0], Y0 - 6 + q[1], 1, mrg(idle(t, i), { y: -(50 * h + 5 * Math.sin(t * 2.6 + i * 1.4) * h), r: 7 * w + 5 * r * Math.sin(t * 1.7 + i), k: { "k-ll": [(26 * w + 12 * h) * h, -7, 24], "k-lr": [(-26 * w + 14 * h) * h, 8, 24], "k-spear": [18 * w * h, 28, 6], "k-shield": [-16 * w * h, -20, 11] } }), { r: 1 - 0.75 * h }); }); },
  bk: function (c, t) { var p = cp(5, 0, Y0); dim(c, this, t, 0, 4.2, 0.26); vbback(c, p[0], p[1], 1.22, vbu(t, 0.05, 4.1), t); var h = up(t, 1.75, 2.5); if (h > 0) this.at(t).forEach(function (f, i) { if (!chas(i)) return; eoval(c, f.x, f.y - 2, 24 - 8 * h, 6.5 - 2 * h, "rgba(16,8,20,.5)"); }); },
  fx: function (c, t) {
    var p = cp(5, 0, Y0), A = this.at(t), h = up(t, 1.75, 2.5), a = S(t, 0.95, 1.15) * (1 - S(t, 3.3, 3.6)), y = p[1] - 118 - 26 * h + 5 * Math.sin(t * 5), d = up(t, 1.2, 1.65); if (a > 0) { c.save(); c.globalAlpha *= a; A.forEach(function (f, i) { if (!chas(i)) return; ties(f).forEach(function (q, j) { var s = [p[0] + (i === 0 ? -56 : i === 1 ? 56 : 0) + (j - 1) * 5, y], e = mix2(s, q, d); KIT.trail(c, [s, e], BA.o, 4.4); KIT.trail(c, [s, e], "#f3dfb0", 2.2); }); }); c.restore(); }
    vbfront(c, p[0], p[1], 1.22, vbu(t, 0.05, 4.1), t); if (a > 0) { vbcross(c, p[0], y, 1.12, 5 * Math.sin(t * 6) * abump(t, 1.7, 2, 3, 3.3), a); vbglove(c, p[0] + 2, y - 26, 0.72, 180, 1, PTP.hold, { a: a }); } A.forEach(function (f, i) { if (chas(i)) vbtwink(c, t, 1.62 + i * 0.05, f.x, f.y - 60, 20); });
  },
  sg: function (c, t) { var f = this.at(t)[2]; vbstr(c, ties(f), t, up(t, 3.3, 3.8), 70, 0); },
  st: function (c, t) { var u = up(t, 3.3, 3.8); this.at(t).forEach(function (f, i) { if (chas(i)) vbstr(c, ties(f), t, u, 70, i); }); },
});
/* ---------- Banish ---------- */
var BN = [[-13, 0], [13, 1], [0, 8]], BV = [392, 206, 132, 99], CK2 = [1.75, 2.0, 2.25];
L.push({
  id: "illusion-banish", n: "Banish", k: 2, T: 5.4, hit: 2.9, b: BV, bare: [27, 28, 29, 40, 41],
  w: "A tall crooked cabinet unfolds round the group, and its doors fall shut. A cane knocks three times. The doors swing open: empty! The glove points inside, very pleased with itself. Then the cabinet folds up, smaller and smaller, and only a faint outline is left on the ground.",
  cast: [EN, EN, EN].concat(BN.map(function () { return ["foot", "e", "m", { sil: ["#b9a2e8", "#efe6ff"], nr: 1 }]; })),
  at: function (t) { var o = BN.map(function (q, i) { return F(28, q[0], q[1], i === 1 ? -1 : 1, mrg(idle(t, i), t > 0.5 && t < 1.4 ? { r: 5 * Math.sin(t * 9 + i) } : {}), { h: t >= 1.5 ? 1 : 0 }); }), a = up(t, 4.5, 5); BN.forEach(function (q, i) { o.push(F(28, q[0], q[1], i === 1 ? -1 : 1, { o: 0.26 * a }, { h: a <= 0 ? 1 : 0 })); }); return o; },
  bk: function (c, t) { var p = cp(28, 0, 11), u = vbbo(S(t, 0.25, 0.8)), k = 1 - 0.34 * up(t, 3.7, 3.85) - 0.33 * up(t, 3.95, 4.1) - 0.33 * up(t, 4.2, 4.35), sh = 3 * Math.sin(t * 70) * CK2.reduce(function (a, T) { return a + abump(t, T, T + 0.03, T + 0.06, T + 0.16); }, 0); dim(c, this, t, 0, 4.3, 0.28); if (k > 0.02) vbcabin(c, p[0] + sh, p[1], 1.12 * k, u, 1); if (t > 2.6 && t < 3.7) fglow(c, p[0], p[1] - 56, 50, "170,120,255", 0.5 * S(t, 2.6, 2.9)); },
  fx: function (c, t) {
    var p = cp(28, 0, 11), u = vbbo(S(t, 0.25, 0.8)), k = 1 - 0.34 * up(t, 3.7, 3.85) - 0.33 * up(t, 3.95, 4.1) - 0.33 * up(t, 4.2, 4.35), sh = 3 * Math.sin(t * 70) * CK2.reduce(function (a, T) { return a + abump(t, T, T + 0.03, T + 0.06, T + 0.16); }, 0), o = Math.max(1 - ES(t, 1.15, 1.45), ES(t, 2.55, 2.85) * (1 - ES(t, 3.5, 3.7))); if (k > 0.02) vbdoors(c, p[0] + sh, p[1], 1.12 * k, u, o, 1); vbpuff(c, t, 1.4, p[0], p[1] - 6, 62); vbpuff(c, t, 2.55, p[0], p[1] - 50, 58); [3.72, 3.97, 4.22].forEach(function (T, i) { vbpuff(c, t, T, p[0], p[1] - 40 + i * 14, 58 - i * 14); });
    var a = S(t, 1.4, 1.6) * (1 - S(t, 2.45, 2.65)), n = CK2.reduce(function (a, T) { return a + abump(t, T - 0.14, T, T + 0.02, T + 0.12); }, 0); if (a > 0) { vbcane(c, p[0] + 92, p[1] - 92, 0.9, 38 + 26 * n, a); vbglove(c, p[0] + 78, p[1] - 66, 0.66, -34 + 26 * n, 1, PTP.hold, { a: a }); } CK2.forEach(function (T) { vbtwink(c, t, T, p[0] + 46, p[1] - 58, 22); });
    vbcoin(c, t, 2.7, 3.6, p[0] + 80, p[1] - 58 + 3 * Math.sin(t * 8), 0.76, -84, 1, PTP.open); vbcoin(c, t, 2.8, 3.6, p[0] - 82, p[1] - 58 + 3 * Math.sin(t * 8 + 1), 0.76, 84, -1, PTP.open);
  },
  st: function (c, t) { var u = up(t, 4.4, 5), p = cp(28, 0, 0), i; if (u <= 0) return; c.save(); c.globalAlpha *= 0.85 * u; for (i = 0; i < 12; i++) { var a = i * 0.5236 + 0.1, b = a + 0.3; [[BA.o, 6.4], ["#e6d8ff", 3.2]].forEach(function (q) { c.beginPath(); c.ellipse(p[0], p[1] + 2, 62, 25, 0, a, b); c.strokeStyle = q[0]; c.lineWidth = q[1]; c.stroke(); }); } c.restore(); },
});
/* ---------- Misdirection ---------- */
var MU2 = [[-14, -8], [-16, 9]], ME = [[-16, -9, 0], [-14, 10, 0], [5, -5, 1], [8, 9, 1]], MS = [2.1, 2.3];
L.push({
  id: "illusion-misdirection", n: "Misdirection", k: 2, T: 5.2, hit: 2.7, b: [382, 192, 176, 132], own: [27], foes: [28], bare: [27, 28, 29, 40, 41],
  w: "Behind the enemy's back the little theatre pops up, and on it stands your group: painted on cardboard. A glove rings a bell. Half of the enemies turn round, roar and charge at it, straight through the cardboard, and end up in a heap. They won't be hitting anyone this time.",
  cast: [FT, FT].concat(ME.map(function () { return EN; }), [["vbcut", "o", "m", NR], ["vbcut", "o", "m", NR]]),
  at: function (t) {
    var C = this, Q = C.MQ || [29, 0, 0], W = C.MR || [57, 3], o = C.MO ? [] : MU2.map(function (q, i) { return F(27, q[0], q[1], 1, idle(t, i)); }); ME.forEach(function (q, i) { if (!q[2]) return o.push(F(28, q[0], q[1], t > 3 && t < 4 ? 1 : -1, idle(t, i))); var T = MS[i - 2], u = S(t, T, T + 0.75), e = u * u * (3 - 2 * u), d = up(t, T + 0.75, T + 0.95), b = up(t, 4.15 + i * 0.1, 4.45 + i * 0.1), w = t > 1.5; o.push(F(28, q[0] + W[0] * e, q[1] + W[1] * e, w ? 1 : -1, mrg(mrg(idle(t, i), u > 0 && u < 1 ? abrun(t, 1, i) : {}), { y: u > 0 && u < 1 ? abrun(t, 1, i).y : -8 * abump(t, 1.5, 1.6, 1.62, 1.75) + 9 * d * (1 - b), r: 78 * d * (1 - b) + (u > 0 && u < 1 ? 7 : 0) + 5 * Math.sin(t * 9) * b * (1 - S(t, 4.6, 5)), o: C.MO ? S(t, 0.1, 0.4) * (1 - S(t, 4.7, 5.1)) : 1 }))); });
    [[-8, -1], [12, 2]].forEach(function (q, i) { var T = MS[i] + 0.5, g = vbbo(S(t, 0.95 + i * 0.1, 1.25 + i * 0.1)), k = S(t, T, T + 0.45), w = 4 * Math.sin(t * 9 + i) * (k > 0 ? 0 : 1) * abump(t, 1.2, 1.3, 1.5, 2), P = { r: w + 88 * k * (i ? 1 : 1), o: 1 - S(k, 0.75, 1), y: -14 * Math.sin(k * 3.14), x: 26 * k }, h = g <= 0 || k >= 1 ? 1 : 0; o.push(F(Q[0], Q[1] + q[0], Q[2] + q[1], -1, mrg(P, { sy: Math.max(0.03, g), x: -P.x }), { h: h })); }); return o;
  },
  bk: function (c, t) { var Q = this.MQ || [29, 0, 0], p = cp(Q[0], Q[1] + 2, Q[2] + 7); dim(c, this, t, 0, 4, 0.22); vbback(c, p[0], p[1], 0.92, vbu(t, 0.05, 2.75), t); },
  fx: function (c, t) {
    var Q = this.MQ || [29, 0, 0], p = cp(Q[0], Q[1] + 2, Q[2] + 7), u = S(t, 0.05, 0.9) * (1 - S(t, 2.75, 3.4)); vbfront(c, p[0], p[1], 0.92, vbu(t, 0.05, 2.75), t); var r = 24 * Math.sin(t * 24) * abump(t, 1.3, 1.4, 1.95, 2.05); vbcoin(c, t, 1.05, 2.1, p[0] - 4, p[1] - 128, 0.6, 186 + r, 1, PTP.hold); var b = S(t, 1.05, 1.3) * (1 - S(t, 2.1, 2.35)); if (b > 0) { c.save(); c.globalAlpha *= b; c.translate(p[0] - 4, p[1] - 118); c.rotate(r / 57.3); sfil(c, "M-4 0H4V10C14 13 15 24 19 32H-19C-15 24-14 13-4 10Z", VB.g, 3.2); eoval(c, 0, 34, 6, 6, BA.o); eoval(c, 0, 34, 3.8, 3.8, VB.gl); c.restore(); }
    MS.forEach(function (T, i) { var e = cp(Q[0], Q[1] + (i ? 14 : -6), Q[2]); vbtwink(c, t, T + 0.5, e[0], e[1] - 30, 34); KIT.burst(c, t, T + 0.5, e[0], e[1] - 34, ["#f4ead2", "#d9cdb4"], 7, 56, 0.6, 9); vbpuff(c, t, T + 0.74, e[0] + 18, e[1] + 2, 38); });
    var A = this.at(t); (this.MO ? [0, 1] : [2, 3]).forEach(function (i) { var a = abump(t, 3.0, 3.2, 3.7, 3.9); if (a > 0 && chas(i)) vbnum(c, A[i].x + 4, A[i].y - 72 - 5 * a, 24 * a, "?", VB.gl); });
  },
});
/* ---------- Masquerade ---------- */
var MQ = [["monster", -9], ["priest", 1.5], ["rogue", 2.3], ["wizard", 3.1]];
L.push({
  id: "illusion-masquerade", n: "Masquerade", k: 1, T: 5, hit: 3.3, b: [252, 76, 132, 99], own: [5], bare: BR,
  w: "The theatre pops up round your unit. The gloves hold a golden ring with a curtain over it. Swish, down and up again, very fast, three times: a Priest, a Rogue, a Wizard! The last costume stays on for this turn, and only you see the strings.",
  cast: MQ.map(function (q) { return [q[0], "o", "m"]; }),
  at: function (t) { return MQ.map(function (q, i) { return F(5, 0, Y0 - 6, 1, mrg(mrg(idle(t, i), sq(t, q[1] + 0.2)), i === 3 ? { r: 6 * Math.sin((t - 3.5) * 8) * abump(t, 3.5, 3.6, 3.9, 4.2) } : {}), { h: t < q[1] || (MQ[i + 1] && t >= MQ[i + 1][1]) ? 1 : 0 }); }); },
  bk: function (c, t) { var p = cp(5, 0, Y0); dim(c, this, t, 0, 4, 0.26); vbback(c, p[0], p[1], 1.08, vbu(t, 0.05, 3.9), t); },
  fx: function (c, t) { var p = cp(5, 0, Y0), a = S(t, 0.95, 1.15) * (1 - S(t, 3.45, 3.65)), l = 0; MQ.slice(1).forEach(function (q) { l = Math.max(l, abump(t, q[1] - 0.2, q[1] - 0.05, q[1] + 0.05, q[1] + 0.22)); }); vbhoop(c, p[0], p[1] - 10, 42, 88, l, t, a); if (a > 0) [-1, 1].forEach(function (s) { vbglove(c, p[0] + s * 58, p[1] - 98 + 6 * l, 0.56, -s * 66, -s, PTP.hold, { a: a }); }); vbfront(c, p[0], p[1], 1.08, vbu(t, 0.05, 3.9), t); MQ.slice(1).forEach(function (q, i) { vbtwink(c, t, q[1] + 0.12, p[0] + (i % 2 ? 26 : -26), p[1] - 66, 26); }); vbpuff(c, t, 3.0, p[0], p[1] - 4, 34); },
  st: function (c, t) { var A = this.at(t)[3]; vbstr(c, [[A.x - 17, A.y - 32], [A.x, A.y - 66], [A.x + 19, A.y - 36]], t, up(t, 4.3, 4.8)); },
});
/* ---------- Encore! ---------- */
/* a value that goes through [time, value] steps, soft in between */
var esteps = function (t, Q) { var i, v = Q[0][1]; for (i = 1; i < Q.length; i++) v += (Q[i][1] - Q[i - 1][1]) * up(t, Q[i - 1][0], Q[i][0]); return v; };
L.push({
  id: "illusion-encore", n: "Encore!", k: 1, T: 5.8, hit: 3.7, b: BC, own: [0, 4, 5, 13, 14], bare: BR,
  w: "The theatre pops up and two gloves hold up the card you have just played. They tear it in half, lay the halves on top of each other and tear them again. The four pieces go between the gloves, which squeeze tight, and light breaks out between the fingers. They open: the card is whole again, like new. It turns round once and flies back to your capital.",
  cast: [CAP], at: function () { return [F(0, 0, 0, 1)]; },
  bk: function (c, t) { var p = cp(5, 17, Y0 + 5); dim(c, this, t, 0, 4.9, 0.26); vbback(c, p[0], p[1], 1.28, vbu(t, 0.05, 4.85), t); },
  fx: function (c, t) {
    var p = cp(5, 17, Y0 + 5), Z = 1.45, x = p[0] + 1, y = p[1] - 72 + 34 * (1 - up(t, 0.75, 1.1)), i, on = S(t, 0.75, 0.95), G = [-1, 1];
    var a = up(t, 1.45, 1.65), b = up(t, 1.8, 2.15), d = up(t, 2.4, 2.6), e = up(t, 2.62, 2.85), g = up(t, 3, 3.25), q = abump(t, 3.2, 3.35, 3.55, 3.72), o = up(t, 3.68, 3.95), tug = 2.6 * Math.sin(t * 46) * (abump(t, 1.22, 1.3, 1.42, 1.47) + abump(t, 2.18, 2.25, 2.36, 2.42) + 0.8 * q);
    vbfront(c, p[0], p[1], 1.28, vbu(t, 0.05, 4.85), t); if (on <= 0) return;
    /* the card, its halves, its quarters */
    if (t < 1.45) { c.save(); c.globalAlpha *= on; vbcard(c, x + tug, y, Z, tug * 0.6, "star", { glow: 0.5 }); c.restore(); }
    else if (t < 2.4) G.forEach(function (s) { var w = a * (1 - b); vbpiece(c, x + s * (10 * Z * (1 - b) + 27 * w) + (b >= 1 ? tug : 0), y + 7 * w + s * 4 * b, Z, s * 13 * w + 90 * b, "star", s, 0); });
    else if (t < 3.3) G.forEach(function (h) { G.forEach(function (s) { var k = 1 - g, l = s * h; vbpiece(c, x + h * ((14 * Z + 20 * d) * (1 - e) + (31 + 4 * l) * e) * k, y + (s * 4 * (1 - e) + (l * 19 - 6) * e) * k, Z * (1 - 0.3 * g), 90 - 90 * e + 11 * l * h * e + 40 * g * s, "star", s, -h); }); });
    /* bits of paper fly off at both tears */
    [1.47, 2.42].forEach(function (T, n) { var u = S(t, T, T + 0.6); if (u > 0 && u < 1) for (var i = 0; i < 4; i++) { c.save(); c.globalAlpha *= 1 - S(u, 0.7, 1); c.translate(x + (i - 1.5) * 26 * KIT.ez(u), y - 22 + (i % 2) * 26 - 26 * Math.sin(u * 3) + 40 * u * u); c.rotate(u * (i % 2 ? -5 : 4) + i * 1.9 + n); c.scale(1.2 + (i % 3) * 0.25, 1.2 + (i % 3) * 0.25); sfil(c, "M-5-4L6-2L0 6Z", "#ffffff", 2.4); c.restore(); } });
    if (t > 3.3) { var W = Math.cos(6.283 * up(t, 4, 4.45)), z = Z * (0.7 + 0.3 * o) * (1 + 0.1 * abump(t, 3.7, 3.85, 3.9, 4.1)), sh = S(t, 3.68, 3.8); if (sh > 0) { c.save(); c.translate(x, y); for (i = 0; i < 8; i++) { var A = i * 0.785 + 0.3 + t * 0.25, r1 = 52 + 40 * o, l = 1 - S(t, 4.1, 4.5); if (l > 0) KIT.trail(c, [[Math.cos(A) * r1 * 0.72, Math.sin(A) * r1 * 0.72], [Math.cos(A) * (r1 + 14), Math.sin(A) * (r1 + 14)]], "rgba(255,226,130," + 0.9 * l + ")", 7 * l); } c.restore(); if (t < 4.5) vbcard(c, x, y - 5 * o, z, 0, W < 0 ? "back" : "star", { glow: 0.9, s: W }); } }
    /* light between the fingers */
    if (q > 0) { fglow(c, x, y, 100 * q, "255,226,130", 0.95 * q); for (i = 0; i < 7; i++) { var B = -2.9 + i * 0.44 + 0.06 * Math.sin(t * 13 + i), R = (62 + 16 * Math.sin(t * 19 + i * 2)) * q; KIT.trail(c, [[x, y], [x + Math.cos(B) * R, y + Math.sin(B) * R]], "rgba(255,240,170," + 0.9 * q + ")", 8); } }
    /* the gloves: where the finger tips are, how the hand is turned, its pose */
    var ga = on * (1 - S(t, 3.95, 4.2)); if (ga > 0) G.forEach(function (s) {
      var tx = esteps(t, [[1.45, 17 * Z], [1.65, 17 * Z + 28], [1.8, 17 * Z + 28], [2.15, 25 * Z], [2.4, 25 * Z], [2.6, 25 * Z + 20], [2.85, 25 * Z + 21]]), ty = 8 + 6 * a * (1 - b), r = -38, k = pttip(0, 0, 0.8, r, 1, PTT.tip), hx = (tx - k[0]) * (1 - g) + 21 * g + 58 * o, hy = (ty - k[1]) * (1 - g) + 20 * g - 8 * o, P = t < 3 ? PTP.pinch : t < 3.68 ? ptmix(PTP.pinch, PTP.hold, g) : ptmix(PTP.hold, PTP.open, o);
      vbglove(c, x + s * hx + tug, y + hy, 0.8 + 0.12 * g * (1 - o), s * (r + 12 * g + 34 * o), s, P, { a: ga });
    });
    vbtwink(c, t, 3.72, x, y, 64); if (t >= 4.5) home(c, t, 4.5, 5.15, [x, y - 5], Z, "star", { glow: 0.9 });
  },
});
/* ---------- Polymorph ---------- */
L.push({
  id: "illusion-polymorph", n: "Polymorph", k: 2, T: 5.4, hit: 3.2, b: [373, 180, 164, 123], foes: [28], bare: [27, 28, 29, 40, 41],
  w: "The theatre pops up behind an enemy Dragon. Two gloves throw a cloth with stars over it, and the cane taps it. The cloth sinks down, smaller and smaller, and is whipped away: a small, confused Foot Soldier. For a moment its shadow is still that of a Dragon.",
  cast: [["dragon", "e", "e", { sil: ["#1c1226", "#1c1226"], nr: 1 }], ["dragon", "e", "e"], EN],
  at: function (t) { var a = 0.45 * S(t, 3.2, 3.3) * (1 - up(t, 4.2, 4.7)), l = abump(t, 3.5, 3.6, 4.4, 4.6); return [F(28, 20, 2, 1, { sy: 0.34, sx: 0.8, r: 0, o: a, x: 3 * Math.sin(t * 3) }, { h: a <= 0 ? 1 : 0 }), F(28, 0, 6, 1, mrg(idle(t, 0), t > 0.6 && t < 1.5 ? { r: 3 * Math.sin(t * 8) } : {}), { h: t >= 1.55 ? 1 : 0 }), F(28, 0, 6, l > 0 && Math.sin((t - 3.5) * 7) < 0 ? -1 : 1, mrg(mrg(idle(t, 1), sq(t, 3.25)), {}), { h: t < 2.95 ? 1 : 0, r: S(t, 3.2, 3.3) })]; },
  bk: function (c, t) { var p = cp(28, 0, 10); dim(c, this, t, 0, 4.2, 0.26); vbback(c, p[0], p[1], 1.32, vbu(t, 0.05, 4), t); },
  fx: function (c, t) {
    var p = cp(28, 0, 6), q = cp(28, 0, 10), d = S(t, 1.1, 1.5), s = up(t, 2.25, 3), o = S(t, 3.1, 3.45), w = 62 - 34 * s, h = 98 - 46 * s, wb = 1 + 0.06 * Math.sin(t * 24) * abump(t, 1.6, 1.8, 2.9, 3.1); if (t > 0.95 && t < 3.5) { vbcloth(c, p[0] + 150 * o, p[1] - 88 * (1 - d * d) - 70 * o, w * wb * (1 - 0.3 * o), Math.max(18, h * (0.35 + 0.65 * d)) * (2 - wb), t, S(t, 0.95, 1.1) * (1 - S(o, 0.6, 1)), 30 * o); var a = S(t, 0.95, 1.1) * (1 - S(t, 1.5, 1.7)); if (a > 0) [-1, 1].forEach(function (g) { vbglove(c, p[0] + g * 70, p[1] - 88 * (1 - d * d) - 20 - 20 * (1 - d), 0.66, -g * 58, -g, PTP.hold, { a: a }); }); }
    vbfront(c, q[0], q[1], 1.32, vbu(t, 0.05, 4), t); var k = S(t, 1.7, 1.9) * (1 - S(t, 2.6, 2.8)), n = abump(t, 2.02, 2.16, 2.2, 2.4); if (k > 0) { vbcane(c, p[0] + 84, p[1] - 134, 0.92, 34 + 26 * n, k); vbglove(c, p[0] + 72, p[1] - 110, 0.66, -30 + 26 * n, 1, PTP.hold, { a: k }); } vbtwink(c, t, 2.16, p[0] + 26, p[1] - 92, 40); vbcoin(c, t, 2.85, 3.35, p[0] + 34 + 140 * o, p[1] - 44 - 70 * o, 0.66, -60, 1, PTP.hold); vbpuff(c, t, 3.1, p[0], p[1] - 14, 50); var f = this.at(t)[2], v = abump(t, 3.6, 3.75, 4.3, 4.5); if (v > 0) vbnum(c, f.x + 6, f.y - 74 - 4 * v, 26 * v, "?", VB.gl);
  },
  st: function (c, t) { vbstr(c, ties(this.at(t)[2]), t, up(t, 4.6, 5.1)); },
});
/* ---------- Smoke and Mirrors ---------- */
var SM = [[5, -2, 2, "foot", "wizard", "o"], [14, 0, 0, "wizard", "monster", "o"], [15, 3, 2, "fighter", "foot", "o"], [13, -3, -2, "monster", "priest", "o"], [26, 0, 4, "priest", "rogue", "o"], [27, 6, 0, "rogue", "foot", "e"], [16, 0, 4, "foot", "fighter", "e"], [28, 4, 2, "dragon", "wizard", "e"]], SB = [250, 112, 240, 180], ST = 2.35, SMT = function (q) { return ST + 0.02 + 0.02 * (Math.abs(q[1] * 3) % 7); }; /* in the game C.SM = the real ones */ /* the cane taps at ST, SMT = when the cloud of a unit goes up */
SM.forEach(function (q) { ABART["vbw-" + q[3] + "-" + q[4]] = function (col) { return vbworn(q[3], q[4], col); }; });
L.push({
  id: "illusion-smoke-and-mirrors", n: "Smoke and Mirrors", k: 3, T: 6.4, hit: 3, b: SB, own: [5, 13, 14, 15, 26], foes: [16, 27, 28], bare: [4, 5, 6, 7, 13, 14, 15, 16, 17, 25, 26, 27, 28, 29, 39, 40, 41],
  w: "A pale light runs over the land, and the whole map is suddenly one giant mirror. A glove lifts its cane and taps the glass. Cracks shoot out, and at that moment every unit goes up in a puff of white smoke and comes out as something else. The mirror bursts, the pieces fall, and nobody is who they seem to be. Only you see them all as they really are, and your own units hold up the masks that the others see.",
  cast: [].concat.apply([], SM.map(function (q) { return [q[3], q[4]].map(function (id) { return [id, q[5], "s"]; }); }).concat([SM.map(function (q) { return [q[5] === "o" ? "vbw-" + q[3] + "-" + q[4] : q[3], q[5], "s"]; })])),
  at: function (t) { var o = [], L = this.SM || SM, N = this.TN || 5.15; L.forEach(function (q, i) { var T = SMT(q) + 0.17, n = vbturn(t, N + 0.05 * i), d = q[5] === "o" ? 1 : -1; o.push(F(q[0], q[1], q[2], d, idle(t, i), { h: t < T ? 0 : 1 }), F(q[0], q[1], q[2], d, mrg(t > N - 0.05 ? { sx: n.w } : idle(t, i), sq(t, SMT(q) + 0.5)), { h: t >= T && !n.k ? 0 : 1 })); }); L.forEach(function (q, i) { var n = vbturn(t, N + 0.05 * i); o.push(F(q[0], q[1], q[2], q[5] === "o" ? 1 : -1, { sx: n.w }, { h: n.k ? 0 : 1 })); }); return o; },
  bk: function (c, t) { dim(c, this, t, 0, 4.4, 0.3); },
  fx: function (c, t) {
    var B = this.B, x = B[0] + B[2] * 0.52, y = B[1] + B[3] * 0.5, a = up(t, 0.2, 1.1), v = S(t, 3.35, 4.9), k = S(t, ST, ST + 0.25), i; if (v < 1 && a > 0) {
      if (a < 1) { c.save(); c.beginPath(); var e = B[0] - 160 + (B[2] + 320) * a; c.moveTo(B[0] - 300, B[1] - 10); c.lineTo(e + 90, B[1] - 10); c.lineTo(e - 90, B[1] + B[3] + 10); c.lineTo(B[0] - 300, B[1] + B[3] + 10); c.closePath(); c.clip(); vbshards(c, B, x, y, 0, 0, t); c.restore(); [["rgba(255,255,255,.35)", 44], ["rgba(255,255,255,.8)", 12]].forEach(function (q) { KIT.trail(c, [[e + 90, B[1] - 20], [e - 90, B[1] + B[3] + 20]], q[0], q[1]); }); }
      else { if (v <= 0) for (i = 0; i < 3; i++) { var g = B[0] + ((t * 0.16 + i * 0.37) % 1.3) * B[2] * 1.2 - 60; KIT.trail(c, [[g + 80, B[1] - 20], [g - 80, B[1] + B[3] + 20]], "rgba(255,255,255," + 0.16 * (1 - k) + ")", i % 2 ? 14 : 34); } vbshards(c, B, x, y, k, v, t); } }
    var m = up(t, 0.9, 1.3) * (1 - up(t, 3, 3.3)); if (m > 0) { [["#17121c", 26], [VB.g, 19], [VB.gd, 6]].forEach(function (q) { c.save(); c.globalAlpha *= m; c.lineJoin = "round"; c.strokeStyle = q[0]; c.lineWidth = q[1]; c.strokeRect(B[0] + 5 - 16 * (1 - m), B[1] + 5 - 16 * (1 - m), B[2] - 10 + 32 * (1 - m), B[3] - 10 + 32 * (1 - m)); c.restore(); }); }
    var h = S(t, 1.2, 1.45) * (1 - S(t, 3, 3.3)), n = -26 * abump(t, 1.7, 2.05, 2.15, ST) + 10 * abump(t, ST - 0.05, ST, ST + 0.05, ST + 0.4); if (h > 0) { vbcane(c, x + 106, y - 118, 1.62, 45 + n, h); vbglove(c, x + 90, y - 84, 1.2, -30 + n, 1, PTP.hold, { a: h }); } vbtwink(c, t, ST, x, y, 90); if (t > ST) KIT.ring(c, t, ST, x, y, 170, "#ffffff", 0.7, 8); if (t > ST && t < ST + 1.2) { var P = this.at(t); (this.SM || SM).forEach(function (q, i) { var f = P[2 * i], big = /dragon|monster/.test(q[3] + q[4]); vbpuff(c, t, SMT(q), f.x, f.y - (big ? 30 : 22), big ? 58 : 46, 1.6, 1.15); }); }
  },
});
/* ---------- Pick a Card ---------- */
var PK = ["sun", "drop", "star", "sword", "rose"];
L.push({
  id: "illusion-pick-a-card", n: "Pick a Card", k: 2, T: 5.6, hit: 3, b: BC, own: [0, 4, 5, 13, 14], bare: BR, vs: ["Different cards", "The same card"],
  w: ["The theatre pops up. A glove of the other player holds out a fan of cards. Your glove runs along it, stops, goes back one, and pulls: the card slips up its cuff. The other glove counts its cards again, and your new one flies home.", "The theatre pops up. A glove of the other player holds out a fan of cards. Your glove takes hold of one, but the other glove wants the very same one! Both pull, the card tears in two, and gold falls out for both of you."],
  cast: [CAP], at: function () { return [F(0, 0, 0, 1)]; },
  bk: function (c, t) { var p = cp(5, 17, Y0 + 5); dim(c, this, t, 0, 4.6, 0.26); vbback(c, p[0], p[1], 1.28, vbu(t, 0.05, 4.6), t); },
  fx: function (c, t, v) {
    var p = cp(5, 17, Y0 + 5), f = up(t, 1, 1.4) * (1 - up(t, 4.3, 4.6)), g = [p[0] - 20, p[1] - 28], ix = 3 - 2.6 * up(t, 1.5, 2.1) + 1.6 * up(t, 2.2, 2.5), pl = up(t, 2.75, 3.15), i, K = 2; vbfront(c, p[0], p[1], 1.28, vbu(t, 0.05, 4.6), t); var at = function (i, r) { var a = (i - 2) * 24 * f; return [g[0] + Math.sin(a / 57.3) * r, g[1] - Math.cos(a / 57.3) * (r - 8), a]; }, C = at(K, 64), E = [C[0] + 34 * pl, C[1] - 40 * pl], tear = v === 1 ? S(t, 3.6, 3.75) : 0, tug = v === 1 ? 5 * Math.sin(t * 34) * abump(t, 3.1, 3.2, 3.55, 3.62) : 0;
    if (f > 0) { for (i = 0; i < 5; i++) { if (i === K && pl > 0) continue; var q = at(i, 64 + 12 * Math.max(0, 1 - Math.abs(ix - i)) * (pl > 0 ? 0 : 1)); vbcard(c, q[0], q[1], 0.9 * (0.4 + 0.6 * f), q[2], PK[i]); } vbglove(c, g[0], g[1] + 8, 0.74, 0, -1, PTP.hold, { foe: 1, a: Math.min(1, f * 1.5) }); }
    if (v !== 1) { var sl = up(t, 3.25, 3.65); if (pl > 0 && sl < 1) vbcard(c, E[0] + 26 * sl, E[1] - 34 * sl, 0.95 * (1 - 0.6 * sl), 20 * pl + 20 * sl, PK[K], { glow: pl }); var z = at(ix, 104), hh = pl > 0 ? [E[0] + 14, E[1] - 30] : [z[0] + 8, z[1] - 22]; vbcoin(c, t, 1.35, 3.95, hh[0], hh[1], 0.7, 204, 1, pl > 0 && t < 3.4 ? PTP.pinch : PTP.point); if (t > 3.9) home(c, t, 3.95, 4.6, [E[0] + 40, E[1] - 20], 0.95, PK[K], { glow: 0.9 }); }
    else { if (pl > 0 && t < 4.6) { var a2 = 1 - S(t, 4.3, 4.6); if (tear <= 0) vbcard(c, E[0] - 34 * pl + tug, E[1] - 6, 0.95 + 0.25 * pl, 0, PK[K], { glow: pl }); else [-1, 1].forEach(function (s) { vbcard(c, E[0] - 34 + s * (26 * tear + 6), E[1] - 6 + 10 * tear, 1.2, s * 16 * tear, PK[K], { half: s, a: a2 }); }); } var z2 = at(ix, 104), h2 = pl > 0 ? [E[0] - 34 + 46 * pl + tug + 26 * tear, E[1] - 12] : [z2[0] + 8, z2[1] - 22]; vbcoin(c, t, 1.35, 4.25, h2[0], h2[1], 0.7, 204 + 76 * pl, 1, pl > 0 ? PTP.pinch : PTP.point); vbcoin(c, t, 2.7, 4.25, C[0] - 46 * pl + tug - 26 * tear, E[1] - 12, 0.7, 80, 1, PTP.pinch, { foe: 1 }); vbtwink(c, t, 3.6, C[0], E[1], 60); coins(c, t, 3.85, C[0], E[1], p[0] - 74, p[1] + 22, 3, 40); coins(c, t, 3.9, C[0], E[1], p[0] + 74, p[1] + 22, 3, 40); }
  },
});
/* ---------- Mind Reader ---------- */
L.push({
  id: "illusion-mind-reader", n: "Mind Reader", k: 2, T: 5.8, hit: 3.8, b: BW, own: [5], bare: BR, vs: ["Guessed right", "Guessed wrong"],
  w: ["The theatre pops up. Your glove slips a number under the top hat. The other player's glove circles over a crystal ball, until a number lights up in it. The hat is lifted: it's the same number! Gold for both of you.", "The theatre pops up. Your glove slips a number under the top hat. The other player's glove circles over a crystal ball, until a number lights up in it. The hat is lifted: wrong! The hat pours out gold, and all of it is yours."],
  cast: [], at: function () { return []; },
  bk: function (c, t) { var p = cp(5, 0, Y0); dim(c, this, t, 0, 4.8, 0.26); vbback(c, p[0], p[1], 1.22, vbu(t, 0.05, 4.9), t); },
  fx: function (c, t, v) {
    var p = cp(5, 0, Y0), a = S(t, 0.9, 1.1) * (1 - S(t, 4.75, 4.95)), hx = p[0] - 36, y = p[1] - 13, bx = p[0] + 42, l = up(t, 3.4, 3.8), n = this.NB || (v === 1 ? 2 : 4), na = this.NA || 4, sl = up(t, 1.15, 1.65), tip = v === 1 ? up(t, 4.0, 4.2) : 0, i; if (a > 0) { c.save(); c.globalAlpha *= a; vbball(c, bx, y, 1, up(t, 2.7, 3.05), n); c.restore();
      if (t < 1.7 || t > 3.35) vbcard(c, hx - 60 * (1 - sl), y - 22 - 30 * Math.sin(sl * 3.14), 0.78 + 0.22 * S(t, 3.5, 3.8), 0, na, { a: a * S(t, 1, 1.2), glow: S(t, 3.5, 3.9) }); var H = [hx + 4 * Math.sin(l * 3), y - 72 * l - 22 * Math.sin(S(t, 1.35, 1.75) * 3.14)]; vbhat(c, H[0] - 14 * tip, H[1] - 8 * tip, 1, -18 * Math.sin(S(t, 1.35, 1.75) * 3.14) + 10 * l - 128 * tip, 1, { a: a }); vbcoin(c, t, 3.2, 4.7, H[0] + 4, H[1] - 58 + 8 * tip, 0.62, 180, 1, PTP.hold); }
    vbfront(c, p[0], p[1], 1.22, vbu(t, 0.05, 4.9), t); vbcoin(c, t, 1.0, 1.75, hx - 66 * (1 - sl) - 18, y - 26 - 30 * Math.sin(sl * 3.14), 0.62, 74, -1, PTP.pinch); var g = t * 5; vbcoin(c, t, 1.75, 3.15, bx + 18 * Math.cos(g), y - 88 + 6 * Math.sin(g), 0.66, 176 + 8 * Math.sin(g), -1, PTP.open, { foe: 1 }); vbcoin(c, t, 1.85, 3.15, bx + 46 + 6 * Math.sin(g), y - 34 + 14 * Math.cos(g), 0.6, -70, 1, PTP.open, { foe: 1 }); vbtwink(c, t, 2.95, bx, y - 30, 40); vbtwink(c, t, 3.7, hx, y - 24, 34);
    if (v !== 1) { coins(c, t, 3.9, hx, y - 40, p[0] - 74, p[1] + 20, 4, 50); coins(c, t, 3.95, hx + 10, y - 40, p[0] + 74, p[1] + 20, 4, 70); } else for (i = 0; i < 12; i++) { var T = 4.05 + i * 0.05, u = S(t, T, T + 0.45), x1 = p[0] - 84 + (i % 6) * 15, y1 = p[1] + 14 + (i > 5 ? 12 : 0), e = 1 - S(t, 5.3, 5.7); if (u > 0 && e > 0) { c.save(); c.globalAlpha *= e; scoin(c, hx - 26 + (x1 - hx + 26) * u, y - 84 + (y1 - y + 84) * u * u, 9.5, u < 1 ? Math.cos(u * 9 + i) : 1); c.restore(); } }
  },
});
/* ---------- Hall of Mirrors ---------- */
var HC = [[5, 0, 2], [13, -1, 2], [14, 3, 4]], HW2 = [[1.55, 1.95, 1, 2], [1.98, 2.34, 0, 1], [2.37, 2.68, 1, 2], [2.7, 2.98, 0, 2], [3.0, 3.26, 0, 1]], H2 = [[-10, -2], [9, 4]];
/* which place a cup is at, with its way: cup i at t */
/* in the game: where the cups stand (HC), which way they go (HW2), who stands in the group (H2); RI = the real group, TN = when the others turn to cardboard, both only for their owner */
var HC0 = HC, HW0 = HW2, H20 = H2, halls = function (C) { HC = C.HC || HC0; HW2 = C.HW || HW0; H2 = C.H2 || H20; };
var cupAt = function (t, i) { var at = HC.map(function (q, j) { return j; }), P = HC.map(function (q) { return cp(q[0], q[1], q[2]); }), r = P[i]; HW2.some(function (w) { var a = at.indexOf(w[2]), b = at.indexOf(w[3]), u = S(t, w[0], w[1]); if (u < 1) { if (u > 0 && (i === a || i === b)) { var s = i === a ? 1 : -1, x = P[i === a ? w[2] : w[3]], y = P[i === a ? w[3] : w[2]], e = u * u * (3 - 2 * u), h = Math.sin(u * 3.14), m = Math.hypot(y[0] - x[0], y[1] - x[1]); r = [x[0] + (y[0] - x[0]) * e - ((y[1] - x[1]) / m) * 26 * h * s, x[1] + (y[1] - x[1]) * e + ((y[0] - x[0]) / m) * 26 * h * s]; } else r = P[at[i]]; return true; } at[a] = w[3]; at[b] = w[2]; r = P[at[i]]; }); return r; };
L.push({
  id: "illusion-hall-of-mirrors", n: "Hall of Mirrors", k: 2, T: 5.9, hit: 3.7, b: [238, 104, 176, 132], own: [5, 13, 14], bare: [4, 5, 6, 13, 14, 15, 24, 25, 26, 27],
  w: "The gloves drop a giant cup over your group, and two empty ones on the spaces next to it. Now watch closely! The cups change places, faster and faster, until nobody knows where the group is. Up they go, and there it stands: under every one of the three. Two of the groups turn, and only you see it: they are painted cardboard.",
  cast: [].concat.apply([], HC.map(function () { return [FT, FT, CT, CT]; })),
  at: function (t) { halls(this); var N = this.TN || 4.85, RI = this.RI === undefined ? 1 : this.RI, o = [], tn = vbturn(t, N); HC.forEach(function (q, i) { var cp2 = i !== RI; H2.forEach(function (d, j) { var on = t < 1.12 ? i === HC.length - 1 : t > 3.55, l = t > 3.7 && t < 4.6; o.push(F(q[0], q[1] + d[0], q[2] + d[1], l && Math.sin((t - 3.7) * 7 + i * 2 + j) > 0.3 ? -1 : 1, mrg(idle(t, i + j), t > 3.55 ? sq(t, 3.6 + i * 0.08) : { r: t > 0.6 && t < 1.1 ? 4 * Math.sin(t * 9) : 0 }, cp2 && t > N - 0.05 ? { sx: tn.w } : {}), { h: on && !(cp2 && tn.k) ? 0 : 1 })); }); H2.forEach(function (d) { o.push(F(q[0], q[1] + d[0], q[2] + d[1], 1, { sx: tn.w }, { h: cp2 && tn.k ? 0 : 1 })); }); }); return o; },
  bk: function (c, t) { dim(c, this, t, 0, 4.5, 0.26); },
  fx: function (c, t) {
    halls(this); var ID = HC.map(function (q, i) { return i; }), Q = ID.map(function (i) { var p = cupAt(t, i), d = S(t, 0.75 + (2 - i) * 0.12, 1.08 + (2 - i) * 0.12), g = up(t, 3.55 + i * 0.08, 4.0 + i * 0.08); return { i: i, x: p[0], y: p[1] + 4, h: 150 * (1 - d * d) + 150 * g, a: S(t, 0.7 + (2 - i) * 0.12, 0.85 + (2 - i) * 0.12) * (1 - S(g, 0.65, 1)) }; }).sort(function (a, b) { return a.y - b.y; }), w = HW2.filter(function (q) { return t >= q[0] - 0.05 && t < q[1]; })[0], mv = w ? S(t, w[0], w[1]) : 0; Q.forEach(function (q) { if (q.a <= 0) return; c.save(); c.globalAlpha *= q.a; vbcup(c, q.x, q.y - q.h, 0.98, 0); c.restore(); });
    ID.forEach(function (i) { var p = cp(HC[i][0], HC[i][1], HC[i][2]); vbpuff(c, t, 1.06 + (2 - i) * 0.12, p[0], p[1], 52); vbpuff(c, t, 3.55 + i * 0.08, p[0], p[1] - 20, 62); }); var a = S(t, 1.3, 1.5) * (1 - S(t, 4.0, 4.25)), at = ID.slice(), me = [0, 1]; HW2.forEach(function (q) { if (t >= q[1]) { var x = at.indexOf(q[2]), y = at.indexOf(q[3]); at[x] = q[3]; at[y] = q[2]; } else if (q === w) me = [at.indexOf(q[2]), at.indexOf(q[3])]; });
    if (a > 0) { if (!w) me = t < 2 && HC[2] ? [1, 2] : [1, 0]; me.map(function (i) { return Q.filter(function (q) { return q.i === i; })[0]; }).sort(function (a, b) { return a.x - b.x; }).forEach(function (q, j) { var s = j ? 1 : -1; vbglove(c, q.x + s * 8, q.y - q.h - 104, 0.7, 180 - s * 14, s, PTP.hold, { a: a }); }); }
  },
});
CARDS.illusion = { n: "Illusion", style: "mist", home: "mist", vibe: "A stage show without a showman. A crooked little theatre pops out of the ground, and white gloves with nobody in them do the trick, with a top hat and a cane. It is playful, and a little bit wrong. Your illusory copies are painted cardboard, your disguised units wear a cardboard mask, and puppet strings show every other effect that lasts. Only you see that.", list: L };
})();
