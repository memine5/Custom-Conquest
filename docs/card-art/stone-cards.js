/* ===== Stone: master builders. Little stone golems do the work; heavy things have weight and dust, with a little humour ===== */
(function () {
var CAP = ["cap1", "o", "c", { nr: 1 }], CAS = ["castle", "o", "c", { nr: 1 }], OW = ["foot", "o", "s"], FO = ["foot", "e", "s"], OK = "#e67e22";
var O = function () { return CARDS.stone.own || OK; }, capf = function () { return abf.apply(null, cp(0, 0, 5).concat(1, {})); }, at2 = function (x, y) { return [x * CK, y * CK]; };
var idle = function (n, x, y, f) { return abf.apply(null, cp(n, x, y).concat(f || 1, {})); };
/* the ring of a ditch around a castle; h = 0 back half, 1 front half; u = how far it is dug */
function ditch(c, p, rx, ry, u) { if (u <= 0.02) return; [[-1.5708, 1], [-1.5708, -1]].forEach(function (z) { [["#5b4630", 19, 3], [BA.o, 15.5, 0], ["#3a2a1e", 11.5, 0], ["#241a14", 6, -2]].forEach(function (q) { c.beginPath(); c.ellipse(p[0], p[1] + q[2], rx, ry, 0, z[0], z[0] + z[1] * 3.17 * u, z[1] < 0); c.strokeStyle = q[0]; c.lineWidth = q[1]; c.lineCap = "round"; c.stroke(); }); }); }
function around(p, rx, ry, i, n, off) { var a = ((i + (off || 0)) / n) * 6.283 - 1.5708; return [p[0] + rx * Math.cos(a), p[1] + ry * Math.sin(a), Math.cos(a), Math.sin(a)]; }
var L = [];
/* ---------- Master Builder ---------- */
L.push({
  id: "stone-master-builder", n: "Master Builder", k: 3, T: 3.3, hit: 1.75, b: [206, 64, 224, 168],
  w: "A huge plan rolls out over your land. Lines of light draw a fort, a wall and a road on it and sink into the ground. Golems bring a crane, which stays beside your capital.",
  cast: [CAP], at: function () { return [capf()]; },
  Q: [[240, 134], [394, 134], [410, 220], [224, 220]],
  bk: function (c, t) {
    var u = KIT.ez(KIT.seg(t, 0.3, 0.85)), a = 1 - KIT.seg(t, 1.95, 2.35), Q = this.Q.map(function (q) { return at2(q[0], q[1]); }), P = function (x, y) { return mix2(mix2(Q[0], Q[1], x), mix2(Q[3], Q[2], x), y); }; if (u <= 0) return;
    var way = function (A, col, w) { c.beginPath(); A.forEach(function (q, i) { var p = P(q[0], q[1]); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
    if (a > 0) {
      c.globalAlpha = a; c.save(); c.beginPath(); [[0, 0], [u, 0], [u, 1], [0, 1]].forEach(function (q, i) { var p = P(q[0], q[1]); c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath(); c.save(); c.translate(4, 7); c.fillStyle = "rgba(20,14,30,.3)"; c.fill(); c.restore(); c.fillStyle = "#23609c"; c.fill(); c.lineWidth = 7; c.strokeStyle = BA.o; c.stroke(); c.lineWidth = 3.4; c.strokeStyle = "#f2e6c8"; c.stroke(); c.clip();
      for (var i = 1; i < 8; i++) way([[i / 8, 0], [i / 8, 1]], "rgba(190,224,255,.24)", 2); for (i = 1; i < 5; i++) way([[0, i / 5], [1, i / 5]], "rgba(190,224,255,.24)", 2);
      c.restore(); c.globalAlpha = 1;
    }
    /* the drawing: fort, wall, road; at the end only the lines are left and sink into the ground */
    var S = [
      [[0.08, 0.76], [0.08, 0.4], [0.05, 0.4], [0.11, 0.18], [0.17, 0.4], [0.14, 0.4], [0.14, 0.52], [0.25, 0.52], [0.25, 0.4], [0.22, 0.4], [0.28, 0.18], [0.34, 0.4], [0.31, 0.4], [0.31, 0.76], [0.225, 0.76], [0.225, 0.62], [0.165, 0.62], [0.165, 0.76], [0.08, 0.76]],
      [[0.42, 0.42], [0.42, 0.2], [0.5, 0.2], [0.5, 0.28], [0.58, 0.28], [0.58, 0.2], [0.66, 0.2], [0.66, 0.28], [0.74, 0.28], [0.74, 0.2], [0.82, 0.2], [0.82, 0.28], [0.9, 0.28], [0.9, 0.42], [0.42, 0.42]],
      [[0.4, 0.9], [0.5, 0.78], [0.62, 0.74], [0.74, 0.7], [0.92, 0.56]], [[0.46, 0.98], [0.56, 0.87], [0.66, 0.84], [0.78, 0.8], [0.96, 0.67]]], b = 1 - KIT.seg(t, 2.35, 2.8);
    S.forEach(function (A, i) { var v = KIT.seg(t, 0.85 + i * 0.13, 1.45 + i * 0.13) * (A.length - 1), n = Math.floor(v), q = A.slice(0, n + 1); if (v <= 0 || b <= 0) return; if (n < A.length - 1) q.push(mix2(A[n], A[n + 1], v - n)); c.globalAlpha = b; way(q, "rgba(130,214,255,.45)", 13); way(q, "#eafaff", 4.4); if (n < A.length - 1) { var e = P(q[q.length - 1][0], q[q.length - 1][1]); KIT.orb(c, e[0], e[1], 6, "#bfe9ff"); } c.globalAlpha = 1; });
    /* the roll that is still closed */
    if (u < 1) { var e1 = P(u, -0.04), e2 = P(u, 1.04), w = 15 * (1 - u) + 6; KIT.trail(c, [e1, e2], BA.o, w * 2 + 4); KIT.trail(c, [e1, e2], "#e9dcb8", w * 2); KIT.trail(c, [[e1[0] - w * 0.4, e1[1]], [e2[0] - w * 0.4, e2[1]]], "#fff6dc", w * 0.6); }
  },
  fx: function (c, t) {
    var o = O(), Q = this.Q, u = KIT.ez(KIT.seg(t, 0.3, 0.85)), z = sgup(t, 0.05, 1.2), g = abump(t, 0.28, 0.34, 0.78, 0.86);
    [[Q[0], Q[1], -4], [Q[3], Q[2], 5]].forEach(function (q, i) { var a = at2(q[0][0], q[0][1]), b = at2(q[1][0], q[1][1]), p = mix2(a, b, u); sgdust(c, t, a[0], a[1], 0.05); sgol(c, p[0] - 9, p[1] + q[2] + (i ? 8 : 0), o, { s: z, t: t, i: i, g: g, r: 12 * g, a: t < 0.9 ? [92, 84] : [150, 168 + 9 * Math.sin(t * 22)] }); });
    var C = this.cr(t), wg = C.g; [[26, 2, 3], [38, 7, 4]].forEach(function (q, i) { var s = sgup(t, 1.3, 0); sgol(c, C.x + q[0], C.y + q[1], o, { s: s, f: -1, t: t, i: i + 3, g: wg, r: 14 * wg, a: wg > 0.05 ? [90, 84] : i ? [20, 20] : [30, akf(t, [2.5, 20, 2.75, 168, 3.05, 168, 3.3, 20])], face: "" }); });
    cdust(c, t, 2.26, C.x, C.y, 11, 40, 0.5); KIT.ring(c, t, 2.26, C.x, C.y, 46, "#f0e0b8", 0.35, 4);
  },
  cr: function (t) { var a = at2(384, 140), b = at2(303, 129), r = sgrun(t, a, b, 1.45, 2.25); return r; },
  st: function (c, t) { var z = sgup(t, 1.28, 0); if (z <= 0.02) return; var C = this.cr(t), s = Math.sin(t * 18) * C.g, k = 1.0 - 0.0 * z; c.save(); c.translate(C.x, C.y); c.scale(z, z); c.rotate(-0.05 * C.g + 0.02 * s); c.translate(-C.x, -C.y); scrane(c, C.x, C.y, O(), C.x + 30, C.y - 40 + 3 * s, 0.68 * k, function (c, X, Y) { sblk(c, X, Y + 15, 17, 9, 11); }); c.restore(); if (t >= 3.29) sgol(c, C.x + 38, C.y + 7, O(), { f: -1, a: [20, 20] }); if (t >= 3.29) sgol(c, C.x + 26, C.y + 2, O(), { f: -1, a: [30, 20] }); },
});
/* ---------- the five constructions ---------- */
var B = "What you see when you buy it with Master Builder.";
L.push({
  id: "stone-build-wall", n: "Building a Wall", x: B, k: 2, T: 2.5, hit: 1.1, b: [262, 198, 152, 114], bare: [],
  w: "A crane sets the towers and pieces of the Wall down one after another, each with a thud. Golems knock them tight, and the sign with its HP goes up.",
  cast: [OW], at: function () { return [idle(26, 17, -10)]; },
  H: function (t) { return [0, 1, 2, 3, 4].map(function (i) { var a = 0.32 + i * 0.27; return t < a ? 999 : 84 * (1 - Math.pow(KIT.seg(t, a, a + 0.24), 1.6)); }); },
  PL: [SWALL[0], [304, 269], SWALL[1], [334, 290.5], SWALL[2]],
  bk: function (c, t) { swall(c, O(), this.H(t)); },
  fx: function (c, t) {
    var o = O(), H = this.H(t), i = Math.max(0, Math.min(4, Math.floor((t - 0.32) / 0.27))), a = this.PL[i], b = this.PL[Math.min(4, i + 1)], v = KIT.ez(KIT.seg(t, 0.32 + i * 0.27 + 0.2, 0.32 + i * 0.27 + 0.27)), q = mix2(a, b, v), h = H[i] > 90 ? 60 : H[i] * (1 - v) + 60 * v, z = sgup(t, 0.05, 1.95), K = cp(26, -6, -14);
    this.PL.forEach(function (p, j) { var T = 0.56 + j * 0.27, X = p[0] * CK, Y = p[1] * CK; cdust(c, t, T, X, Y, 8, 26, 0.4); });
    if (z > 0.02) { c.save(); c.translate(K[0], K[1]); c.scale(z, z); c.translate(-K[0], -K[1]); scrane(c, K[0], K[1], o, q[0] * CK, Math.min(q[1] * CK - h - 16, K[1] + 40), 1.05); c.restore(); }
    [[cp(26, -20, -2), 1, 0], [cp(26, 6, 6), 1, 1], [cp(26, -13, 9), -1, 2]].forEach(function (g, j) { var s = sgup(t, 0.1 + j * 0.05, 2.1 + j * 0.05); sgdust(c, t, g[0][0], g[0][1], 0.1, 2.1); var w = t > 0.7 && t < 2; sgol(c, g[0][0], g[0][1], o, { s: s, f: j === 1 ? 1 : -1, t: t, tool: "hammer", a: [w ? 50 : 20, w ? sham(t, 0.8 + j * 0.09, 0.33) : j === 2 ? akf(t, [2, 60, 2.1, 175]) : 30], y: t > 1.8 ? 0 : 0 }); if (w) for (var n = 0; n < 4; n++) KIT.spark(c, t, 0.8 + j * 0.09 + n * 0.33, g[0][0] + (j === 1 ? 20 : -20), g[0][1] - 14, 5); });
  },
  st: function (c, t) { ssign(c, 304.6 * CK, 297.6 * CK, O(), 10, sgup(t, 1.75, 0)); },
});
L.push({
  id: "stone-build-fort", n: "Building a Fortification", x: B, k: 2, T: 2.3, hit: 1, b: [282, 134, 140, 105], bare: [14],
  w: "A crane swings in and sets the keep and its towers down from the air. Every part lands with a thud, then the flag shoots up.",
  cast: [], at: function () { return []; }, P: function () { return cp(14, 0, -2); },
  D: function (t) { return [0.62, 0.3, 0.94].map(function (a) { return t < a ? 999 : 34 * (1 - Math.pow(KIT.seg(t, a, a + 0.26), 1.7)); }); },
  bk: function (c, t) { var p = this.P(); if (t > 0.3) sfort(c, p[0], p[1], 1.5, O(), this.D(t), 0, 0, t > 1.42 ? 1 : 0); },
  fx: function (c, t) {
    var o = O(), p = this.P(), K = [p[0] + 78, p[1] + 10], z = sgup(t, 0.05, 1.75), D = this.D(t), T = [[0.3, D[1], 0], [0.62, D[0], -26], [0.94, D[2], 4]], i = t < 0.58 ? 0 : t < 0.9 ? 1 : 2, h = D[[1, 0, 2][i]]; h = h > 90 ? 34 : h;
    [0.56, 0.88, 1.2].forEach(function (a, j) { cdust(c, t, a, p[0], p[1], 13, 52, 0.5); KIT.ring(c, t, a, p[0], p[1], 58, "#f0e0b8", 0.35, 4); });
    if (z > 0.02) { c.save(); c.translate(K[0], K[1]); c.scale(z, z); c.translate(-K[0], -K[1]); scrane(c, K[0], K[1], o, p[0] + (t > 1.25 ? 30 * KIT.seg(t, 1.25, 1.6) : 0), p[1] - 62 - h * 0.9, 1.35); c.restore(); }
    KIT.flash(c, t, 1.42, p[0], p[1] - 72, 34, "#fff3c0", 0.3); KIT.burst(c, t, 1.42, p[0] + 10, p[1] - 74, [o, "#fff3c0"], 12, 34, 0.5, 3.4);
    [[-66, 8, 1], [-46, 24, 1], [56, 28, -1]].forEach(function (g, j) { var s = sgup(t, 0.08 + j * 0.05, 1.95 + j * 0.05), w = t > 0.6 && t < 1.4; sgdust(c, t, p[0] + g[0], p[1] + g[1], 0.08, 1.95); sgol(c, p[0] + g[0], p[1] + g[1], o, { s: s, f: g[2], t: t, tool: j < 2 ? "hammer" : 0, y: -7 * abump(t, 1.44 + j * 0.05, 1.52 + j * 0.05, 1.54 + j * 0.05, 1.64 + j * 0.05), a: t > 1.4 ? [165, 170] : j === 2 ? [150 + 12 * Math.sin(t * 9), 165 - 12 * Math.sin(t * 9)] : [40, w ? sham(t, 0.7 + j * 0.1, 0.32) : 30] }); });
  },
  st: function (c, t) { var p = this.P(); ssign(c, p[0] + 45, p[1] + 20, O(), 6, sgup(t, 1.55, 0)); },
});
L.push({
  id: "stone-build-road", n: "Building a Stone Road", x: B, k: 2, T: 2.5, hit: 1.2, b: [240, 84, 168, 126], clear: [[287, 124, 11], [297, 131, 11], [308, 139, 11], [317, 148, 11], [326, 160, 11], [333, 171, 11], [340, 183, 11], [347, 195, 11]],
  w: "Golems lay the road stone by stone: the first one carries a slab, the second one throws it down, the third one knocks it flat. The road grows behind them to your capital's next space.",
  cast: [CAP], at: function () { return [capf()]; }, W: [0, 5, 14], U: function (t) { return 0.24 + 0.76 * KIT.seg(t, 0.4, 1.95); },
  bk: function (c, t) { if (t > 0.3) sway(c, "road", this.W, O(), this.U(t)); },
  fx: function (c, t) {
    var o = O(), K = wayCurve(this.W.map(function (n) { return CMAP.cells[n].p; }), 3.5), u = this.U(t), at = function (d) { var q = K[Math.max(0, Math.min(K.length - 1, Math.round(K.length * u + d)))]; return [q[0] * CK, q[1] * CK - 3, q[2]]; }, e = at(1), mv = abump(t, 0.38, 0.46, 1.9, 2);
    /* chips and dust where the next slab lands */
    for (var i = 0; i < 6; i++) { var T = 0.55 + i * 0.24, q = K[Math.min(K.length - 1, Math.round(K.length * this.U(T)))]; cdust(c, t, T, q[0] * CK, q[1] * CK, 6, 22, 0.35); srocks(c, t, T, q[0] * CK, q[1] * CK - 4, 3, 26, 0.35); }
    var ph = ((t - 0.4) / 0.24) % 1; if (mv > 0.5) sblk(c, e[0] + 6, e[1] - 26 * (1 - ph) * (1 - ph) + 4, 21, 14, 8);
    [[-24, "hammer", 0], [-7, 0, 1], [18, 0, 2]].forEach(function (g, j) { var p = at(g[0]), s = sgup(t, 0.08 + j * 0.05, 2.15 + j * 0.06), carry = j === 2; if (g[0] > 0 && u > 0.86) p[0] += 0; sgdust(c, t, p[0], p[1], 0.08, 2.15);
      sgol(c, p[0], p[1], o, { s: s, f: carry ? -1 : 1, t: t, i: j, g: 0.45 * mv, tool: g[1], a: j === 0 ? [40, mv > 0.3 ? sham(t, 0.6, 0.24) : 30] : t > 2 ? [160, 170] : [95 + 40 * (1 - ph), 95 + 50 * (1 - ph)] }); if (carry && mv > 0.5) sblk(c, p[0], p[1] - 52, 23, 12, 9); });
  },
});
L.push({
  id: "stone-build-pontoon", n: "Building a Pontoon", x: B, k: 2, T: 2.7, hit: 1.3, b: [238, 42, 160, 120], clear: [],
  w: "Golems push the bridge out onto the water, plank by plank on its barrels. The first one doesn't stop in time: splash. It sinks like a stone and climbs out again on the shore, dripping.",
  cast: [CAP], at: function () { return [capf()]; }, W: [0, 111, 1], U: function (t) { return 0.24 + 0.76 * KIT.ez(KIT.seg(t, 0.35, 1.75)); },
  bk: function (c, t) { if (t > 0.3) { c.save(); if (t < 0.45) c.globalAlpha = KIT.seg(t, 0.3, 0.45); sway(c, "pontoon", this.W, O(), this.U(t)); c.restore(); } },
  fx: function (c, t) {
    var o = O(), K = wayCurve(this.W.map(function (n) { return CMAP.cells[n].p; }), 3.5), U = this.U.bind(this), pt = function (u) { var q = K[Math.max(0, Math.min(K.length - 1, Math.round(K.length * u)))]; return [q[0] * CK, q[1] * CK]; }, u = U(t), e = pt(u), mv = abump(t, 0.35, 0.45, 1.6, 1.75), i;
    if (mv > 0) for (i = 0; i < 3; i++) { c.globalAlpha = mv; eoval(c, e[0] + 4, e[1] + (i - 1) * 13, 10 + 3 * Math.sin(t * 20 + i), 5, FOAM); c.globalAlpha = 1; }
    [0.6, 0.9, 1.2, 1.5].forEach(function (T) { var q = pt(U(T)); c.save(); c.translate(q[0], q[1]); csplash(c, t, T, 0, 22, 9, 6); c.restore(); });
    [[-0.1, 1], [-0.17, 2]].forEach(function (g, j) { var p = pt(Math.max(0.1, u + g[0])), s = sgup(t, 0.06 + j * 0.05, 2.3 + j * 0.05), look = t > 1.35 && t < 2.2; sgol(c, p[0], p[1] + (j ? 6 : -2), o, { s: s, f: 1, t: t, i: j, g: 0.9 * mv, r: 12 * mv, a: look ? [150, 158] : [90, 86], face: look ? "wide" : "" }); });
    /* the first one: over the edge it goes */
    var fall = KIT.seg(t, 1.02, 1.32), T0 = pt(U(1.02)), D = at2(327, 98), Z = at2(343, 122), s0 = sgup(t, 0.02, 0);
    if (t < 1.02) { var p = pt(u + 0.02); sgol(c, p[0], p[1], o, { s: s0, f: -1, t: t, i: 3, g: 0.8 * mv, a: [60, 170 + 10 * Math.sin(t * 14)] }); }
    else if (fall < 1) { var q = KIT.arcPos(fall, T0[0], T0[1], T0[0] + 18, T0[1] - 2, 24); sgol(c, q[0], q[1], o, { f: -1, r: -70 * fall, a: [150 + 30 * Math.sin(t * 40), 150 - 30 * Math.sin(t * 40)], face: "wide" }); }
    c.save(); c.translate(T0[0] + 18, T0[1]); csplash(c, t, 1.3, 0, 48, 24, 14); KIT.ring(c, t, 1.32, 0, 0, 40, FOAM, 0.5, 4); c.restore(); if (t > 1.45 && t < 2) for (i = 0; i < 5; i++) { var v = (t * 1.8 + i / 5) % 1, b = mix2([T0[0] + 18, T0[1]], Z, KIT.seg(t, 1.45, 1.95)); c.globalAlpha = 1 - v; eoval(c, b[0] + (KIT.rnd(i) - 0.5) * 14, b[1] - 12 * v, 3.4, 3.4, "#e9fbff", 2); c.globalAlpha = 1; }
    if (t > 1.95) { var up = KIT.ez(KIT.seg(t, 1.95, 2.15)), sh = Math.sin(t * 55) * 9 * abump(t, 2.2, 2.25, 2.42, 2.5); c.save(); c.beginPath(); c.rect(Z[0] - 40, Z[1] - 90, 80, 94); c.clip(); sgol(c, Z[0], Z[1] + 46 * (1 - up), o, { f: -1, r: sh, a: [20, 20], o: 1 - KIT.seg(t, 2.58, 2.7) }); c.restore(); c.save(); c.translate(Z[0], Z[1]); csplash(c, t, 1.97, 0, 24, 10, 8); c.restore(); ebitsAt(c, t, 2.2, Z[0], Z[1] - 22, 10, 32, 0.4, function () { eoval(c, 0, 0, 2.8, 3.4, FOAM); }); }
  },
});
/* the finished Shield is painted once on a canvas of its own */
function domeOf(C, c, cells) {
  var k = c.canvas.width + "|" + C.B[2]; if (C.dk === k) return C.dc; var cv = document.createElement("canvas"), x, z = c.canvas.width / C.B[2]; cv.width = c.canvas.width; cv.height = c.canvas.height; x = cv.getContext("2d"); x.setTransform(z * CK, 0, 0, z * CK, -C.B[0] * z, -C.B[1] * z);
  var Q = CMAP.cells.map(function (q) { return Object.assign({}, q); }), E = mapEdges(Q), b = { k: "dome", c: cells, o: O(), hp: 15 }; domePaint(x, { cells: Q, builds: [b] }, E, null); C.dk = k; C.bd = b; return (C.dc = cv);
}
L.push({
  id: "stone-build-shield", n: "Building a Shield", x: B, k: 2, T: 2.6, hit: 1.35, b: [214, 98, 212, 159], bare: [],
  w: "Stone posts push up out of the ground and golems set the gems on top. The last gem clicks in, light runs along the borders from post to post, and the curtain of runes stands. The golem that touched it learns not to.",
  cast: [["wizard", "o", "s"]], at: function () { return [idle(5, 0, 6)]; },
  fx: function (c, t) {
    var o = O(), D = domeOf(this, c, [5, 13, 14]), b = this.bd, B = this.B, P = b.rim.map(function (p) { return at2(p[0], p[1]); }), S = b.posts.map(function (p) { return at2(p[0], p[1]); }), on = KIT.ez(KIT.seg(t, 1.32, 1.6)), i;
    S.forEach(function (p, i) { var a = 0.1 + i * 0.045, u = KIT.ez(KIT.seg(t, a, a + 0.22)); if (u <= 0 || on >= 1) return; c.save(); c.beginPath(); c.rect(p[0] - 22, p[1] - 70, 44, 79); c.clip(); smap(c, p[0], p[1] + 32 * (1 - u), 1, function (c) { towerDraw(c, 0, 1, 3.8, 11, o, 0); }); c.restore();
      var g = 0.62 + i * 0.06, h = KIT.seg(t, g, g + 0.16); if (h > 0) { smap(c, p[0], p[1] - 24 * (1 - h), 1, function (c) { c.translate(0, -12); MP(c, "M0 0L-4.2-5.4L0-11L4.2-5.4Z", o, 1.3); MP(c, "M0-9.4L-2.8-5.4L0-5.4Z", "#fff0d8", 0); }); } KIT.flash(c, t, g + 0.16, p[0], p[1] - 38, 22, "#fff3d0", 0.25); cdust(c, t, a, p[0], p[1], 5, 16, 0.35); });
    if (on > 0 && on < 1) { c.globalAlpha = on; c.drawImage(D, B[0], B[1], B[2], B[3]); c.globalAlpha = 1; }
    /* the light that runs around */
    var r = KIT.seg(t, 1.24, 1.62) * P.length, W = []; if (r > 0 && r < P.length) { for (i = Math.max(0, Math.floor(r) - 4); i <= Math.floor(r); i++) W.push(P[i % P.length]); W.push(mix2(P[Math.floor(r) % P.length], P[(Math.floor(r) + 1) % P.length], r % 1)); KIT.trail(c, W, "rgba(255,226,170,.6)", 13); KIT.trail(c, W, "#fff", 5); KIT.orb(c, W[W.length - 1][0], W[W.length - 1][1], 8, "#fff3d0"); }
    S.forEach(function (p) { KIT.flash(c, t, 1.34, p[0], p[1] - 36, 40, "#fff0c8", 0.4); });
    /* two golems; the curious one gets a shock */
    var F = S[S.length - 1], z = sgup(t, 0.2, 2.35), k = KIT.seg(t, 1.86, 2.08), q = KIT.arcPos(k, F[0] + 25, F[1] + 5, F[0] + 58, F[1] + 9, 22); if (t < 1.86) q = [F[0] + 25, F[1] + 5];
    sgol(c, q[0], q[1], o, { s: z, f: -1, t: t, r: k > 0 ? 95 * k * (1 - KIT.ez(KIT.seg(t, 2.18, 2.32))) : 0, a: t < 1.2 ? [150, 165] : k > 0 ? [140, 60] : [20, akf(t, [1.62, 20, 1.84, 92])], face: k > 0 ? "wide" : "" }); KIT.flash(c, t, 1.85, F[0] + 8, F[1] - 18, 34, "#fff", 0.2); KIT.burst(c, t, 1.85, F[0] + 10, F[1] - 18, ["#fff", o], 10, 32, 0.4, 3.2);
    var G = S[S.length - 2]; sgol(c, G[0] - 26, G[1] + 6, o, { s: sgup(t, 0.26, 2.3), f: 1, t: t, a: t < 1.2 ? [150, 160] : [20, 24], r: t > 1.95 ? 6 * Math.sin(t * 30) : 0 });
  },
  st: function (c, t) { if (t >= 1.6) { var D = domeOf(this, c, [5, 13, 14]), B = this.B; c.drawImage(D, B[0], B[1], B[2], B[3]); } },
});
/* ---------- Demolish ---------- */
L.push({
  id: "stone-demolish", n: "Demolish", k: 2, T: 2.75, hit: 1.15, b: [252, 214, 160, 120], bare: [39],
  w: "A golem lights the fuse on two powder barrels and runs for its life. The Wall bursts, and big blocks fly at every enemy group beside it.",
  E: [[25, 10, -5, 1.36], [25, -6, 3, 1.42], [39, -10, 1, 1.4], [39, 6, -5, 1.34], [39, 16, 5, 1.45]],
  cast: [FO, FO, FO, ["fighter", "e", "s"], FO], X: at2(311, 286),
  at: function (t) { var me = this; return this.E.map(function (e, i) { var p = cp(e[0], e[1], e[2]), v = t - e[3], P = i === 0 || i === 2 ? abfall(v) : abhurt(v), f = e[0] === 25 ? 1 : -1; return abf(p[0], p[1], f, P, { r: i === 0 || i === 2 ? 1 - KIT.seg(v, 0.6, 1) : 1 }); }); },
  bk: function (c, t) { if (t < 1.13) { var s = t > 1.05 ? 2 * Math.sin(t * 90) : 0; c.save(); c.translate(s, 0); swall(c, O()); c.restore(); ssign(c, 304.6 * CK, 297.6 * CK, O(), 10, 1); } else { eoval(c, this.X[0], this.X[1], 60, 24, "rgba(30,20,18," + 0.5 * (1 - KIT.seg(t, 1.9, 2.4)) + ")"); } },
  fx: function (c, t) {
    var o = O(), X = this.X, me = this, i;
    if (t < 1.13) [[-4, 10], [15, 13]].forEach(function (b, j) { var x = X[0] + b[0] + 8, y = X[1] + b[1] - 22, z = sgup(t, 0.04 + j * 0.05, 0); c.save(); c.translate(x, y); c.scale(z, z); sfil(c, "M-9-19H9C13-12 13-6 9 0H-9C-13-6-13-12-9-19Z", "#9a3f34"); KIT.trail(c, [[-11, -14], [11, -14]], BA.o, 3); KIT.trail(c, [[-11, -5], [11, -5]], BA.o, 3); c.restore(); });
    /* the fuse */
    var A = [[X[0] + 22, X[1] - 28], [X[0] + 34, X[1] - 48], [X[0] + 58, X[1] - 44], [X[0] + 72, X[1] - 60]], u = KIT.seg(t, 0.48, 1.12), n = (1 - u) * 3, F = []; if (t > 0.1 && t < 1.13) { for (i = 0; i <= Math.floor(n); i++) F.push(A[i]); if (n % 1) F.push(mix2(A[Math.floor(n)], A[Math.floor(n) + 1], n % 1)); KIT.trail(c, F, BA.o, 5); KIT.trail(c, F, "#e8d3a0", 2.4); if (t > 0.48) { var q = F[F.length - 1]; KIT.orb(c, q[0], q[1], 5 + 2 * Math.sin(t * 60), "#ffd86a"); for (i = 0; i < 4; i++) { var a = t * 40 + i * 1.6; KIT.trail(c, [[q[0], q[1]], [q[0] + 11 * Math.cos(a), q[1] + 11 * Math.sin(a)]], "#fff0a8", 2.4); } } }
    var g0 = [A[3][0] + 14, A[3][1] + 8], r = sgrun(t, g0, at2(394, 240), 0.56, 1.05), hide = t > 1.05; sgol(c, r.x, r.y, o, { s: sgup(t, 0.04, 2.05), f: t < 0.55 ? -1 : hide ? -1 : 1, t: t, g: 1.3 * r.g, a: hide && t < 1.8 ? [160, 150] : r.g > 0.1 ? [150 + 25 * Math.sin(t * 30), 150 - 25 * Math.sin(t * 30)] : [20, akf(t, [0.25, 30, 0.45, 80])], sit: hide ? 0.45 * (1 - KIT.seg(t, 1.6, 1.8)) : 0, face: t > 0.52 ? "wide" : "" });
    /* boom */
    KIT.flash(c, t, 1.12, X[0], X[1] - 14, 120, "#fff3c0", 0.4); KIT.flash(c, t, 1.12, X[0], X[1] - 14, 76, "#ff9a3a", 0.5); [0, 1, 2].forEach(function (j) { apuff(c, t, 1.13 + j * 0.06, X[0] + (j - 1) * 34, X[1] - 16, 11, 58, ["#ffb347", "#6d6672", "#cfc6b8"][j], 0.85); }); KIT.ring(c, t, 1.13, X[0], X[1], 116, "#ffe9b0", 0.45, 6);
    this.E.forEach(function (e, j) { var p = cp(e[0], e[1], e[2]), v = KIT.seg(t, 1.13, e[3]); if (v > 0 && v < 1) { var q = KIT.arcPos(v, X[0], X[1] - 16, p[0], p[1] - 18, 52); c.save(); c.translate(q[0], q[1]); c.rotate(v * 9 + j); cstone(c, 12, j % 2 ? STO : STH); c.restore(); } cdust(c, t, e[3], p[0], p[1], 7, 26, 0.4); srocks(c, t, e[3], p[0], p[1] - 12, 5, 34, 0.5); });
    srocks(c, t, 1.13, X[0], X[1] - 10, 12, 100, 0.8);
  },
});
/* ---------- Trench Line ---------- */
L.push({
  id: "stone-trench-line", n: "Trench Line", k: 1, T: 2.2, hit: 1.2, b: [280, 138, 136, 102], bare: [14],
  w: "Two golems dig a deep ditch all around your castle, earth flying behind them. When they meet, big pointed stakes shoot up. Ditch and stakes stay for the turn.",
  cast: [CAS], at: function () { return [idle(14, 0, 1)]; }, P: function () { var p = cp(14, 0, 1); return [p[0], p[1] - 8]; }, U: function (t) { return KIT.seg(t, 0.25, 1.2); },
  stk: function (c, t, front) { var p = this.P(); for (var i = 0; i < 14; i++) { var q = around(p, 64, 35, i, 14, 0.5); if ((q[3] > 0.05) !== front) continue; var u = akf(t, [1.24 + i * 0.012, 0, 1.36 + i * 0.012, 1.15, 1.44 + i * 0.012, 1]); if (u > 0.03) sspike(c, [q[0], q[1] + 2], [q[0] + q[2] * 13 * u, q[1] + 2 + q[3] * 6 * u - 27 * u], 5.4, "#c08a50"); } },
  bk: function (c, t) { var p = this.P(); ditch(c, p, 60, 32, this.U(t)); this.stk(c, t, false); },
  fx: function (c, t) {
    var o = O(), p = this.P(), u = this.U(t), z = sgup(t, 0.05, 1.75), dig = t > 0.2 && t < 1.25;
    [1, -1].forEach(function (d, j) { var a = -1.5708 + d * 3.05 * u, x = p[0] + 60 * Math.cos(a), y = p[1] + 32 * Math.sin(a) + 3, s = Math.sin(t * 24 + j * 2), f = u < 0.5 ? d : -d; if (dig) for (var i = 0; i < 5; i++) { var v = (t * 2.6 + i / 5) % 1; c.globalAlpha = 1 - v; var q = KIT.arcPos(v, x, y, x - f * 26 + (KIT.rnd(i) - 0.5) * 12, y + 4, 34); cstone(c, 3.4 + KIT.rnd(i + 3) * 2.4, "#7a5b3c"); c.save(); c.translate(q[0], q[1]); cstone(c, 4 + KIT.rnd(i + 3) * 2.4, "#7a5b3c"); c.restore(); c.globalAlpha = 1; }
      sgdust(c, t, x, y, 0.05, 1.75); var end = t > 1.25; sgol(c, x + (end ? d * 8 : 0), y + (end ? 12 : 4), o, { s: z, f: f, t: t, tool: "spade", a: dig ? [60 + 26 * s, 70 + 34 * s] : [20, j ? akf(t, [1.35, 40, 1.5, 172, 1.62, 172]) : 40], r: dig ? 9 + 8 * s : 0 }); });
    for (var i = 0; i < 14; i += 2) { var q = around(p, 64, 35, i, 14, 0.5); cdust(c, t, 1.25, q[0], q[1], 4, 14, 0.35); }
  },
  st: function (c, t) { this.stk(c, t, true); },
});
/* ---------- Garrison ---------- */
L.push({
  id: "stone-garrison", n: "Garrison", k: 1, T: 2.1, hit: 1.25, b: [292, 148, 112, 84], bare: [14],
  w: "A golem blows the horn. The gate of your Fortification opens on warm light, long banners drop from the towers, and soldiers step out and salute. The gate stays open for the turn.",
  P: function () { return cp(14, 0, -5); }, S: [[-2, 34, 0.55], [-33, 27, 0.72], [30, 28, 0.86]],
  cast: [OW, OW, OW],
  at: function (t) { var p = this.P(); return this.S.map(function (s, i) { var u = KIT.seg(t, s[2], s[2] + 0.5), z = 0.4 + 0.6 * u, w = Math.sin(t * 20 + i) * abump(t, s[2], s[2] + 0.06, s[2] + 0.44, s[2] + 0.52), h = KIT.ez(KIT.seg(t, 1.45 + i * 0.05, 1.6 + i * 0.05)) * (1 - KIT.seg(t, 1.9, 2.08)); return abf(p[0] + s[0] * u, p[1] + s[1] * u, i === 2 ? -1 : 1, { sx: z, sy: z, o: u > 0 ? 1 : 0, y: -Math.abs(w) * 4, k: { "k-ll": [w * 28, -7, 24], "k-lr": [-w * 28, 8, 24], "k-spear": [-6 * h, 28, 6, 0, -14 * h], "k-shield": [10 * h, -20, 11, 5 * h, -6 * h] } }, { r: KIT.seg(u, 0.6, 1) }); }); },
  bk: function (c, t) { var p = this.P(), g = KIT.ez(KIT.seg(t, 0.35, 0.65)), a = 0.55 * g; if (a > 0) { var G = c.createLinearGradient(0, p[1], 0, p[1] + 52); G.addColorStop(0, "rgba(255,220,120," + a + ")"); G.addColorStop(1, "rgba(255,220,120,0)"); c.fillStyle = G; c.beginPath(); c.moveTo(p[0] - 12, p[1]); c.lineTo(p[0] + 12, p[1]); c.lineTo(p[0] + 46, p[1] + 52); c.lineTo(p[0] - 46, p[1] + 52); c.closePath(); c.fill(); } sfort(c, p[0], p[1], 1.75, O(), 0, g, akf(t, [0.6, 0, 0.8, 1.12, 0.9, 1])); },
  fx: function (c, t) { var o = O(), p = this.P(), q = [p[0] - 74, p[1] + 14], b = abump(t, 0.18, 0.28, 0.75, 0.9); sgdust(c, t, q[0], q[1], 0.03, 1.75); sgol(c, q[0], q[1], o, { s: sgup(t, 0.03, 1.75), f: 1, t: t, tool: "horn", a: [40, 20 + 72 * b], r: -9 * b }); for (var i = 0; i < 3; i++) { var u = (t * 2.6 + i / 3) % 1; if (b > 0.5) { c.globalAlpha = 1 - u; c.beginPath(); c.arc(q[0] + 36, q[1] - 40, 8 + 26 * u, -1.1, 0.5); c.strokeStyle = "#ffe9a0"; c.lineWidth = 4; c.stroke(); c.globalAlpha = 1; } } KIT.flash(c, t, 0.42, p[0], p[1] - 8, 46, "#ffe28a", 0.4); this.S.forEach(function (s) { cdust(c, t, s[2] + 0.48, p[0] + s[0], p[1] + s[1], 5, 16, 0.3); }); },
});
/* ---------- Annexation ---------- */
L.push({
  id: "stone-annexation", n: "Annexation", k: 2, T: 2.4, hit: 1.2, b: [234, 192, 216, 162], after: [25, 39, 40, 27], ta: 1.05, td: 0.14, bare: [26],
  w: "Golems ram big border stones into the ground around your castle. Your border runs as light from stone to stone, and the spaces inside become yours. Then the stones sink away.",
  cast: [CAS], at: function () { return [idle(26, 0, 1)]; },
  R: [[239, 249], [243, 294], [304, 292], [309, 342], [353, 351], [373, 325], [409, 328], [429, 295], [421, 278], [443, 239], [409, 215]], J: [0, 1, 3, 4, 6, 7, 9],
  fx: function (c, t) {
    var o = O(), R = this.R.map(function (q) { return at2(q[0], q[1]); }), r = KIT.seg(t, 0.9, 1.6) * (R.length - 1), a = 1 - KIT.seg(t, 1.8, 2.2), W, n = Math.floor(r);
    if (r > 0 && a > 0) { W = R.slice(0, n + 1); if (r % 1) W.push(mix2(R[n], R[n + 1], r % 1)); c.globalAlpha = a; KIT.trail(c, W, "rgba(255,190,110,.55)", 15); KIT.trail(c, W, "#fff3dc", 5); c.globalAlpha = 1; if (r < R.length - 1) KIT.orb(c, W[W.length - 1][0], W[W.length - 1][1], 9, "#ffe0a8"); }
    this.J.map(function (j, i) { return [R[j], i]; }).sort(function (a, b) { return a[0][1] - b[0][1]; }).forEach(function (z) {
      var p = z[0], i = z[1], T = 0.36 + i * 0.075, u = KIT.seg(t, T, T + 0.14), k = KIT.ez(KIT.seg(t, 1.95 + i * 0.03, 2.2 + i * 0.03)), d = p[0] < 338 * CK ? 1 : -1, gx = p[0] + d * 31, s = sgup(t, 0.08 + i * 0.04, 1.6 + i * 0.05);
      if (u > 0 && k < 1) { c.save(); c.beginPath(); c.rect(p[0] - 30, p[1] - 160, 60, 166); c.clip(); c.translate(p[0], p[1] - 60 * (1 - u * u) + 42 * k); c.scale(1.2, 1.2); sfil(c, "M-10 4L-11-24L-5-34L5-34L11-24L10 4Z", STO); sfil(c, "M4-34H5L11-24L10 4H2L5-22Z", STD2, 0); sfil(c, "M-10.6-20L10.8-20L10.6-9L-10.4-9Z", o, 1.8); c.restore(); }
      cdust(c, t, T + 0.14, p[0], p[1], 9, 28, 0.45); KIT.ring(c, t, T + 0.14, p[0], p[1], 30, "#f0e0b8", 0.3, 3.4);
      sgol(c, gx, p[1] + 3, o, { s: s, f: -d, t: t, a: t < T ? [165, 172] : t < T + 0.25 ? [70, 62] : [24, 30], r: t < T ? -6 : 8 * (1 - KIT.seg(t, T + 0.1, T + 0.3)) });
    });
  },
});
/* ---------- Reinforced Walls ---------- */
function bands(c, x, y, z, hot, u) { if (u <= 0.02) return; c.save(); c.translate(x, y); c.scale(z, z); var col = mapMix(SIR, "#ff8a2a", hot), B = function (a, b, w) { var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], p = [mix2(m, a, u), mix2(m, b, u)]; if (hot > 0.05) { c.globalAlpha = 0.45 * hot; KIT.trail(c, p, "#ffb347", w + 12); c.globalAlpha = 1; } c.lineCap = "butt"; [[BA.o, w + 3.6], [col, w], [mapMix(col, "#ffffff", 0.45), w * 0.3]].forEach(function (q) { c.beginPath(); c.moveTo(p[0][0], p[0][1]); c.lineTo(p[1][0], p[1][1]); c.strokeStyle = q[0]; c.lineWidth = q[1]; c.stroke(); }); };
  [[-19, -24], [19, -24], [0, -37]].forEach(function (q) { B([q[0] - 9.4, q[1]], [q[0] + 9.4, q[1]], 5); }); B([-30, -10], [30, -10], 5.4); [-22, 22].forEach(function (q) { B([q, 1], [q, -17], 5.4); });
  [-1, 1].forEach(function (s) { c.beginPath(); c.moveTo(s * 28, 3); c.lineTo(s * (28 + 13 * u), 3); c.lineTo(s * 29, -17 * u); c.closePath(); c.fillStyle = STO; c.fill(); c.lineWidth = 2.2; c.strokeStyle = BA.o; c.stroke(); }); c.restore(); }
L.push({
  id: "stone-reinforced-walls", n: "Reinforced Walls", k: 1, T: 2.1, hit: 1, b: [250, 150, 136, 102], bare: [13, 14],
  w: "Golems hammer glowing iron bands around your castle and Fortification and prop the walls up. The iron hisses, cools down to steel and stays for the turn.",
  cast: [CAS], P: function () { return cp(13, 0, 2); }, Q: function () { return cp(14, 0, 4); },
  at: function (t) { var p = this.P(), h = 0; [0.62, 0.86, 1.1].forEach(function (a) { h += abump(t, a, a + 0.03, a + 0.04, a + 0.12); }); return [abf(p[0], p[1], 1, { sx: 1 + 0.02 * h, sy: 1 - 0.03 * h })]; },
  bk: function (c, t) { var q = this.Q(); sfort(c, q[0], q[1], 1.25, O()); },
  fx: function (c, t) {
    var o = O(), p = this.P(), q = this.Q(); [[p[0] - 44, p[1] + 14, 1], [p[0] + 44, p[1] + 17, -1], [q[0] + 46, q[1] + 14, -1]].forEach(function (g, j) { var w = t > 0.4 && t < 1.35; sgdust(c, t, g[0], g[1], 0.04 + j * 0.05, 1.8); sgol(c, g[0], g[1], o, { s: sgup(t, 0.04 + j * 0.05, 1.8 + j * 0.05), f: g[2], t: t, tool: "hammer", a: [w ? 50 : 24, w ? sham(t, 0.62 + j * 0.08, 0.24) : t > 1.4 && j === 1 ? akf(t, [1.4, 60, 1.52, 150, 1.6, 135, 1.68, 150, 1.76, 135]) : 34], r: w ? 5 : 0 }); [0, 1, 2].forEach(function (n) { KIT.burst(c, t, 0.62 + j * 0.08 + n * 0.24, g[0] + g[2] * 20, g[1] - 16, ["#ffe28a", "#ff9a3a", "#fff"], 8, 28, 0.3, 3); }); });
    [[p, 1], [q, 0.8]].forEach(function (z) { for (var i = 0; i < 4; i++) apuff(c, t, 1.38 + i * 0.05, z[0][0] - 24 + i * 16, z[0][1] - 18 - (i % 2) * 14, 6, 17, "#f2f4f6", 0.5); abnum(c, t, 1.15, z[0][0], z[0][1] - 52 * z[1], "+2 HP"); });
  },
  st: function (c, t) { var p = this.P(), q = this.Q(), u = KIT.ez(KIT.seg(t, 0.35, 0.6)), h = 1 - KIT.seg(t, 1.3, 1.85); bands(c, p[0], p[1], 1, h, u); if (u > 0.02) { c.save(); c.translate(q[0], q[1]); c.scale(1.06, 1.06); var col = mapMix(SIR, "#ff8a2a", h); [[-22, -15, 10], [22, -15, 10], [0, -12, 13]].forEach(function (b) { if (h > 0.05) { c.globalAlpha = 0.45 * h; KIT.trail(c, [[b[0] - b[2] * u, b[1]], [b[0] + b[2] * u, b[1]]], "#ffb347", 15); c.globalAlpha = 1; } c.lineCap = "butt"; [[BA.o, 8], [col, 4.8], [mapMix(col, "#ffffff", 0.45), 1.5]].forEach(function (z) { c.beginPath(); c.moveTo(b[0] - b[2] * u, b[1]); c.lineTo(b[0] + b[2] * u, b[1]); c.strokeStyle = z[0]; c.lineWidth = z[1]; c.stroke(); }); }); c.restore(); } },
});
/* ---------- Muster ---------- */
L.push({
  id: "stone-muster", n: "Muster", k: 1, T: 2.4, hit: 1.1, b: [268, 118, 160, 120], bare: [14],
  w: "A golem swings a big bell above your castle, and its rings of sound reach your units all around. They turn, run in through the gate, and it falls shut behind the last one. Then their heads show over the wall.",
  W: [["foot", 5, 4, 2], ["wizard", 13, 4, -6], ["foot", 15, 2, 0], ["foot", 6, -4, 0]],
  P: function () { return cp(14, 0, 4); }, H: [[-15, 0], [15, 1], [-4, 2], [6, 3]],
  cast: [["foot", "o", "s", { nr: 1 }], ["foot", "o", "s", { nr: 1 }], ["wizard", "o", "s", { nr: 1 }], CAS, OW, ["wizard", "o", "s"], OW, OW],
  at: function (t) {
    var p = this.P(), me = this, h = abump(t, 1.72, 1.75, 1.76, 1.86), up = KIT.ez(KIT.seg(t, 1.86, 2.08));
    return [[-15, -27], [16, -27], [0, -34]].map(function (q, i) { return abf(p[0] + q[0], p[1] + q[1] + 24 * (1 - up), i === 1 ? -1 : 1, { o: up > 0.05 ? 1 : 0, y: -5 * abump(t, 2.08, 2.14, 2.16, 2.26) }); }).concat([abf(p[0], p[1], 1, { sx: 1 + 0.03 * h, sy: 1 - 0.04 * h })], this.W.map(function (w, i) {
      var a = cp(w[1], w[2], w[3]), g = [p[0], p[1] + 6], T = 0.62 + i * 0.1, m = mix2([p[0] + (a[0] < p[0] ? -34 : 34), p[1] + 20], a, 0.12), s = t < T + 0.5 ? swalk(t, a, m, T, T + 0.5, i, 24) : swalk(t, m, g, T + 0.5, T + 0.8, i, 24), k = KIT.seg(t, T + 0.6, T + 0.8), P = s.P, j = abump(t, 0.4 + i * 0.03, 0.46 + i * 0.03, 0.48 + i * 0.03, 0.58 + i * 0.03);
      if (w[0] === "wizard") P.k = { "k-staff": [8 * s.s, 30, 5] }; P.y -= 7 * j; P.sx = P.sy = 1 - 0.55 * k; P.o = 1 - KIT.seg(k, 0.75, 1); return abf(s.p[0], s.p[1], (t < T + 0.5 ? m[0] < a[0] : g[0] < m[0]) ? -1 : 1, P, { r: 1 - k });
    }));
  },
  fx: function (c, t) {
    var p = this.P(), B = [p[0], p[1] - 64], u = akf(t, [0.05, 0, 0.18, 1.12, 0.26, 1]) * (1 - KIT.seg(t, 1.75, 1.95)), sw = Math.sin((t - 0.3) * 12) * abump(t, 0.28, 0.36, 1.35, 1.65), i;
    [0.4, 0.66, 0.92, 1.18].forEach(function (a) { var v = KIT.seg(t, a, a + 0.6); if (v > 0 && v < 1) { c.globalAlpha = 0.9 * (1 - v); c.beginPath(); c.ellipse(B[0], B[1] + 26, 150 * v + 14, 105 * v + 10, 0, 0, 6.283); c.lineWidth = 6; c.strokeStyle = "#ffe28a"; c.stroke(); c.globalAlpha = 1; } });
    if (u > 0.02) { c.save(); c.translate(B[0], B[1] + 14); c.scale(u, u); [[-22, 6, -22, -34], [22, 6, 22, -34], [-28, -35, 28, -35]].forEach(function (q) { KIT.trail(c, [[q[0], q[1]], [q[2], q[3]]], BA.o, 9); KIT.trail(c, [[q[0], q[1]], [q[2], q[3]]], SWO, 5.2); }); c.save(); c.translate(0, -33); c.rotate(0.6 * sw); eoval(c, -9 * sw, 31, 4.4, 4.4, "#5d3d1e"); sfil(c, "M-4 0C-13 5-10 16-17 26H17C10 16 13 5 4 0Z", "#edbf45", 2.6); sfil(c, "M4 1C12 6 9 16 16 25H8C5 16 6 6 2 1Z", "#b98420", 0); KIT.trail(c, [[-13, 20], [13, 20]], O(), 3.4); c.restore(); c.restore(); }
    /* the ringer hangs on the rope */
    var g = [p[0] + 46, p[1] + 12], pull = 0.5 + 0.5 * Math.sin((t - 0.3) * 12), z = sgup(t, 0.05, 1.8); if (z > 0.6 && t < 1.8) KIT.trail(c, [[B[0] + 25, B[1] - 18], [g[0] + 4, g[1] - 44 - 8 * pull]], "#e8d3a0", 2.6); sgol(c, g[0], g[1], O(), { s: z, f: -1, y: -9 * pull * abump(t, 0.28, 0.36, 1.35, 1.6), a: [160, 172], t: t });
    /* the gate falls shut */
    KIT.flash(c, t, 1.72, p[0], p[1] - 8, 30, "#fff3c0", 0.2); cdust(c, t, 1.74, p[0], p[1] + 3, 11, 36, 0.45); this.W.forEach(function (w, i) { var a = cp(w[1], w[2], w[3]); cdust(c, t, 0.66 + i * 0.1, a[0], a[1], 5, 15, 0.3); });
  },
  st: function (c, t) { var p = this.P(), u = KIT.seg(t, 1.6, 1.73); if (u <= 0) return; c.save(); c.beginPath(); c.rect(p[0] - 9, p[1] - 13, 18, 14); c.clip(); c.translate(p[0], p[1] - 14 * (1 - u * u)); c.fillStyle = SWD; c.fillRect(-8, -12, 16, 12); [-5, 0, 5].forEach(function (x) { KIT.trail(c, [[x, -12], [x, 0]], SIR, 2.4); }); KIT.trail(c, [[-8, -5], [8, -5]], SIR, 2.4); c.restore(); },
});
/* ---------- Unyielding ---------- */
function shand(c, x, y, z, gr, a) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(z, z); var P = "#b48cff", I = "#5a3a9c"; c.lineCap = "round"; [[I, 5], [P, 0]].forEach(function (q) { var L2 = function (A, w) { KIT.trail(c, A, q[0], w + q[1]); }; L2([[44, -62], [26, -30], [12, -14]], 22); L2([[-6, -20], [-20 + 6 * gr, -2], [-16 + 10 * gr, 18 - 4 * gr]], 11); L2([[2, -14], [-6 + 5 * gr, 6], [-2 + 6 * gr, 24 - 5 * gr]], 11); L2([[12, -12], [12, 8], [14 - 5 * gr, 26 - 6 * gr]], 11); L2([[20, -16], [32 - 4 * gr, 0], [30 - 10 * gr, 16 - 2 * gr]], 11); }); eoval(c, 8, -18, 15, 13, P); KIT.trail(c, [[-2, -26], [10, -30], [18, -26]], "#e6d8ff", 4); KIT.trail(c, [[33, -52], [26, -40]], "#e6d8ff", 5); c.restore(); c.globalAlpha = 1; }
L.push({
  id: "stone-unyielding", n: "Unyielding", k: 2, T: 2.4, hit: 0.75, b: [282, 206, 112, 84], bare: [26],
  w: "Stone grows out of the ground over the feet of your units. A magic hand grabs one of them and pulls with all its might, but it doesn't give an inch, and the hand slips off. The stone feet stay for the turn.",
  E: [[-18, 1], [0, -4], [18, 2]], cast: [OW, ["wizard", "o", "s"], OW],
  PU: function (t) { return akf(t, [1.02, 0, 1.2, 1, 1.3, 0.55, 1.48, 1.25, 1.56, 1.2, 1.6, 0]); },
  at: function (t) { var u = this.PU(t), j = Math.sin(t * 70) * (u > 0.9 ? 1 : 0); return this.E.map(function (e, i) { var p = cp(26, e[0], e[1]), h = abump(t, 0.35 + i * 0.05, 0.42 + i * 0.05, 0.44 + i * 0.05, 0.55 + i * 0.05), after = 9 * Math.sin((t - 1.6) * 20) * (t > 1.6 ? 1 - KIT.seg(t, 1.6, 2) : 0); return abf(p[0], p[1], 1, i === 2 ? { sx: 1 - 0.06 * u, sy: 1 + 0.15 * u, r: 11 * u + after, x: j, k: { "k-shield": [70 * u, -20, 11], "k-spear": [-20 * u, 28, 6] } } : { y: -4 * h, r: i === 0 ? 4 * u : 0 }); }); },
  fx: function (c, t) {
    var p = cp(26, 18, 2), u = this.PU(t), come = KIT.ez(KIT.seg(t, 0.72, 1)), slip = KIT.seg(t, 1.57, 1.95), k = KIT.seg(t, 0.95, 1.03) * (1 - KIT.seg(t, 1.56, 1.62)); shand(c, p[0] + 2 + 90 * (1 - come) + 9 * u + 110 * slip, p[1] - 50 - 96 * (1 - come) - 13 * u - 100 * slip, 0.78, k, (0.92 * KIT.seg(t, 0.72, 0.85)) * (1 - KIT.seg(slip, 0.55, 1)));
    KIT.flash(c, t, 1.57, p[0] + 8, p[1] - 44, 36, "#e6d8ff", 0.3); KIT.burst(c, t, 1.57, p[0] + 8, p[1] - 44, ["#b48cff", "#fff"], 14, 44, 0.5, 3.4); this.E.forEach(function (e, i) { var q = cp(26, e[0], e[1]); cdust(c, t, 0.35 + i * 0.05, q[0], q[1], 6, 18, 0.4); }); srocks(c, t, 1.2, p[0], p[1] - 4, 4, 22, 0.4); srocks(c, t, 1.48, p[0], p[1] - 4, 5, 26, 0.4);
  },
  st: function (c, t) { this.E.map(function (e, i) { return [e, i]; }).sort(function (a, b) { return a[0][1] - b[0][1]; }).forEach(function (z) { var e = z[0], i = z[1], p = cp(26, e[0], e[1]), u = KIT.ez(KIT.seg(t, 0.28 + i * 0.05, 0.62 + i * 0.05)), w = i === 3 ? 1.55 : 1; if (u <= 0.02) return; c.save(); c.translate(p[0], p[1] + 3); c.scale(w, u); sfil(c, "M-18 3L-16-4L-11-5L-8-10L-2-7L3-11L8-6L14-5L18 3Z", STO); sfil(c, "M3-11L8-6L14-5L18 3H7L8-3Z", STD2, 0); KIT.trail(c, [[-10, -1], [-7, -5]], STH, 2.4); c.restore(); }); },
});
/* ---------- Dig In ---------- */
L.push({
  id: "stone-dig-in", n: "Dig In", k: 1, T: 2, hit: 1, b: [324, 112, 116, 87], bare: [6],
  w: "Your units dig like mad, earth flies, and they sink into the ground up to their waists. Only heads, shields and spears look out over the mound. They stay down for the turn.",
  E: [[-21, 1], [0, -3], [21, 1]], cast: [["foot", "o", "s", { clip: 1, nr: 1 }], ["fighter", "o", "s", { clip: 1, nr: 1 }], ["foot", "o", "s", { clip: 1, nr: 1 }]],
  D: function (t, i) { return KIT.ez(KIT.seg(t, 0.25 + i * 0.05, 1.25 + i * 0.05)); },
  at: function (t) { var me = this; return this.E.map(function (e, i) { var p = cp(6, e[0], e[1]), u = me.D(t, i), g = abump(t, 0.15, 0.28, 1.15, 1.3), s = Math.sin(t * 26 + i * 1.7) * g, duck = 14 * abump(t, 1.5, 1.58, 1.66, 1.8); return abf(p[0], p[1], i === 0 ? -1 : 1, { y: (i === 1 ? 33 : 27) * u + duck, r: 9 * s, k: i === 1 ? { "k-lance": [10 * s, -26, 10] } : { "k-spear": [20 * s, 28, 6], "k-shield": [22 * s, -20, 11, 3 * u, -13 * u] } }); }); },
  bk: function (c, t) { var me = this; this.E.forEach(function (e, i) { var p = cp(6, e[0], e[1]), u = me.D(t, i), w = i === 1 ? 33 : 24; if (u <= 0.02) return; eoval(c, p[0], p[1] - 1, w * u + 4, 11.5 * u + 2, "#7a5b3c"); eoval(c, p[0], p[1] - 1, w * u + 1, 9.5 * u, BA.o); eoval(c, p[0], p[1], w * u - 1, 8 * u, "#2a1e16"); }); },
  fx: function (c, t) { this.E.forEach(function (e, i) { var p = cp(6, e[0], e[1]); if (t < 0.2 || t > 1.25) return; for (var j = 0; j < 5; j++) { var v = (t * 2.4 + j / 5 + i * 0.13) % 1, q = KIT.arcPos(v, p[0], p[1], p[0] + (j % 2 ? 1 : -1) * (20 + 12 * KIT.rnd(j + i)), p[1] + 5, 36); c.globalAlpha = 1 - v * v; c.save(); c.translate(q[0], q[1]); cstone(c, 3.6 + 2 * KIT.rnd(j + 7), "#7a5b3c"); c.restore(); c.globalAlpha = 1; } }); var g = cp(6, 0, 0); abnum(c, t, 1.25, g[0], g[1] - 44, "+1 HP"); },
  st: function (c, t) { var me = this; this.E.map(function (e, i) { return [e, i]; }).sort(function (a, b) { return a[0][1] - b[0][1]; }).forEach(function (z) { var p = cp(6, z[0][0], z[0][1]), u = KIT.ez(KIT.seg(me.D(t, z[1]), 0.25, 1)), w = z[1] === 1 ? 1.35 : 1; if (u <= 0.02) return; c.save(); c.translate(p[0], p[1] + 5); c.scale(w, u); sfil(c, "M-27 4C-26-5-19-8-13-5C-9-11 0-10 3-5C9-10 17-8 18-3C24-4 27 0 27 4C14 9-14 9-27 4Z", "#8a6a47"); KIT.trail(c, [[-19, -1], [-13, -2]], "#b4926a", 2.6); KIT.trail(c, [[2, -1], [9, -2]], "#b4926a", 2.6); [[-6, 1, 5], [15, 2, 4]].forEach(function (s) { c.save(); c.translate(s[0], s[1]); cstone(c, s[2], STO); c.restore(); }); c.restore(); }); },
});
/* ---------- Watchtowers ---------- */
function stower(c, o) { [-1, 1].forEach(function (s) { KIT.trail(c, [[s * 17, 0], [s * 10, -78]], BA.o, 9); KIT.trail(c, [[s * 17, 0], [s * 10, -78]], SWO, 5.4); }); [[-15, -18, 12, -44], [15, -18, -12, -44], [-12, -48, 10, -72], [12, -48, -10, -72]].forEach(function (q) { KIT.trail(c, [[q[0], q[1]], [q[2], q[3]]], BA.o, 6.4); KIT.trail(c, [[q[0], q[1]], [q[2], q[3]]], SWD, 3.4); }); sfil(c, "M-19-78H19V-94H-19Z", STO, 2.6); sfil(c, "M7-78H19V-94H7Z", STD2, 0); sfil(c, "M-13-91H13V-81L0-85L-13-81Z", o, 1.8); }
function stowroof(c, o) { [-15, 15].forEach(function (x) { KIT.trail(c, [[x, -94], [x, -114]], BA.o, 6); KIT.trail(c, [[x, -94], [x, -114]], SWO, 3); }); sfil(c, "M-24-112L0-136L24-112Z", o, 2.8); sfil(c, "M4-132L24-112H8Z", "rgba(23,18,28,.25)", 0); }
L.push({
  id: "stone-watchtowers", n: "Watchtowers", k: 2, T: 2.7, hit: 1.7, b: [240, 192, 192, 144], bare: [26],
  w: "Golems pull a tall watchtower up on ropes. Its big mirror lamp sweeps a beam over the land: hidden enemies stand caught in the light, and Traps burst.",
  cast: [["rogue", "e", "s"], ["rogue", "e", "s"], ["rogue", "e", "s"]], V: [[25, 2, 0, 1.16], [40, -5, -4, 1.86], [40, 9, 3, 1.95]], TR: [39, 0, 0, 1.52],
  P: function () { return cp(26, 0, -12); }, LA: function () { var p = this.P(); return [p[0], p[1] - 103]; },
  Z: function (t) { var a = cp(25, 0, 0), m = cp(39, 0, 2), b = cp(40, 2, 0), u = KIT.ez(KIT.seg(t, 1.05, 2)); return u < 0.5 ? mix2(a, m, u * 2) : mix2(m, b, u * 2 - 1); },
  at: function (t) { return this.V.map(function (v, i) { var p = cp(v[0], v[1], v[2]), u = KIT.seg(t, v[3], v[3] + 0.1), h = abump(t, v[3], v[3] + 0.06, v[3] + 0.08, v[3] + 0.24); return abf(p[0], p[1], i ? -1 : 1, { o: u, y: -13 * h, r: -8 * h, sx: 1 + 0.1 * h }, { r: u }); }); },
  bk: function (c, t) { var q = cp.apply(null, this.TR.slice(0, 3)), T = this.TR[3]; if (t < T + 0.02) { c.globalAlpha = 0.25 + 0.75 * KIT.seg(t, T - 0.12, T); eoval(c, q[0], q[1], 27, 11, "#241c20"); eoval(c, q[0], q[1], 24, 9, "#b0483e", 3); for (var i = 0; i < 8; i++) { var a = i * 0.785; sspike(c, [q[0] + 22 * Math.cos(a), q[1] + 8 * Math.sin(a)], [q[0] + 15 * Math.cos(a), q[1] + 6 * Math.sin(a) - 11], 3.4, "#c3ccd6"); } c.globalAlpha = 1; } },
  fx: function (c, t) {
    var o = O(), p = this.P(), q = cp.apply(null, this.TR.slice(0, 3)), T = this.TR[3], on = KIT.seg(t, 0.9, 1.02) * (1 - KIT.seg(t, 2.3, 2.5)), A = this.LA(), Z = this.Z(t), up = KIT.seg(t, 0.25, 0.68), r = -82 * (1 - up * up), z = sgup(t, 0.06, 2.4);
    if (on > 0) { c.save(); c.globalAlpha = on; var dx = 30, G = c.createLinearGradient(A[0], A[1], Z[0], Z[1]); G.addColorStop(0, "rgba(255,244,190,.85)"); G.addColorStop(1, "rgba(255,232,140,.3)"); c.fillStyle = G; c.beginPath(); c.moveTo(A[0] - 6, A[1]); c.lineTo(Z[0] - dx - 8, Z[1] - 4); c.lineTo(Z[0] + dx + 8, Z[1] + 4); c.lineTo(A[0] + 6, A[1]); c.closePath(); c.fill(); eoval(c, Z[0], Z[1], dx + 10, 16, "rgba(255,240,170,.5)"); c.restore(); c.globalAlpha = 1; }
    if (z > 0.03) { c.save(); c.translate(p[0], p[1]); if (t > 1) c.scale(z, z); else if (t < 0.25) { c.globalAlpha = KIT.seg(t, 0.06, 0.2); } c.rotate((r * Math.PI) / 180 + 0.05 * Math.sin((t - 0.68) * 30) * abump(t, 0.68, 0.7, 0.72, 0.95)); stower(c, o); if (on > 0 || t < 2.5) { var d = Z[0] < A[0] ? -1 : 1; eoval(c, 0, -104, 12, 12, BA.o); eoval(c, 0, -104, 9.4, 9.4, on > 0 ? "#fff6c8" : SIR); if (on > 0) KIT.flash(c, 0.05, 0, 0, -104, 34, "#fff3c0", 0.5); } stowroof(c, o); c.restore(); }
    cdust(c, t, 0.68, p[0], p[1], 14, 46, 0.5); KIT.ring(c, t, 0.68, p[0], p[1], 48, "#f0e0b8", 0.35, 4);
    [[62, 16], [80, 9]].forEach(function (g, i) { var x = p[0] + g[0] + 12 * up, y = p[1] + g[1], w = t < 0.72, R = (r * Math.PI) / 180, s = sgup(t, 0.05 + i * 0.05, 2.05 + i * 0.05); if (w && t > 0.15) KIT.trail(c, [[p[0] + 92 * Math.sin(R), p[1] - 92 * Math.cos(R)], [x - 12, y - 26]], "#e8d3a0", 2.6); sgdust(c, t, x, y, 0.05 + i * 0.05, 2.05); sgol(c, x, y, o, { s: s, f: -1, t: t, i: i, g: w ? 0.5 : 0, r: w ? -20 : 0, a: w ? [92, 86] : i ? [20, akf(t, [0.95, 30, 1.1, 96, 2, 96, 2.1, 30])] : [22, 22] }); });
    this.V.forEach(function (v, i) { var a = abump(t, v[3], v[3] + 0.07, v[3] + 0.4, v[3] + 0.55), P = cp(v[0], v[1], v[2]); if (a > 0) { c.save(); c.translate(P[0], P[1] - 66 - 6 * a); c.scale(a, a); c.font = "800 34px Alegreya Sans,system-ui,sans-serif"; c.textAlign = "center"; c.lineWidth = 7; c.strokeStyle = BA.o; c.lineJoin = "round"; c.strokeText("!", 0, 10); c.fillStyle = "#ffd86a"; c.fillText("!", 0, 10); c.restore(); } });
    KIT.flash(c, t, T, q[0], q[1] - 8, 62, "#fff3c0", 0.35); KIT.burst(c, t, T, q[0], q[1] - 8, ["#ffd86a", "#ff8a3a", "#fff"], 18, 60, 0.6, 4); ebitsAt(c, t, T, q[0], q[1] - 6, 9, 52, 0.7, function (i) { c.fillStyle = i % 2 ? "#c3ccd6" : "#b0483e"; c.strokeStyle = BA.o; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-5, 4); c.lineTo(0, -8); c.lineTo(5, 4); c.closePath(); c.fill(); c.stroke(); }); apuff(c, t, T + 0.04, q[0], q[1] - 6, 9, 36, "#6d6672", 0.6);
  },
});
/* ---------- Toll Gates ---------- */
L.push({
  id: "stone-toll-gates", n: "Toll Gates", k: 1, T: 2.8, hit: 1.35, b: [236, 84, 152, 114], bare: [5],
  w: "A grumpy toll keeper stomps out of its little hut and drops the barrier in front of a traveller. It holds out its hand until it gets a bag of gold. The coins fly to your capital, 2g for each castle and construction.",
  cast: [CAP, ["rogue", "#8d8576", "s"]],
  at: function (t) { var a = cp(5, 34, 0), b = cp(5, 15, 0), w = swalk(t, a, b, 0.15, 0.7, 0, 18), g = abump(t, 1.18, 1.32, 1.42, 1.6), go = KIT.seg(t, 2, 2.7), h = 0; [1.98, 2.06, 2.14].forEach(function (T) { h += abump(t, T, T + 0.03, T + 0.04, T + 0.12); }); if (t > 2) { w = swalk(t, b, cp(5, 34, 2), 2.05, 2.75, 1, 18); } w.P.y -= 8 * abump(t, 0.62, 0.68, 0.7, 0.8); w.P.r += 8 * g - 7 * abump(t, 0.62, 0.68, 0.8, 0.95); w.P.o = 1 - KIT.seg(t, 2.55, 2.75); return [abf.apply(null, cp(0, 0, 5).concat(1, { sx: 1 + 0.03 * h, sy: 1 - 0.035 * h })), abf(w.p[0], w.p[1], t > 2.05 ? 1 : -1, w.P, { r: w.P.o })]; },
  bk: function (c, t) { var o = O(), p = cp(5, -13, -8), z = akf(t, [0, 0, 0.14, 1.1, 0.22, 1]) * (1 - KIT.seg(t, 2.6, 2.78)); if (z <= 0.02) return; c.save(); c.translate(p[0], p[1]); c.scale(z * 1.2, z * 1.2); eoval(c, 0, 0, 27, 7, "rgba(20,14,30,.3)"); sfil(c, "M-19 0V-27H19V0Z", STO); sfil(c, "M8 0V-27H19V0Z", STD2, 0); sfil(c, "M-8 0V-17Q0-25 8-17V0Z", "#2b2118"); sfil(c, "M-26-25L-15-44H15L26-25Z", o, 2.6); sfil(c, "M6-44H15L26-25H12Z", "rgba(23,18,28,.25)", 0); eoval(c, 0, -34, 7.4, 7.4, BA.o); eoval(c, 0, -34, 5.4, 5.4, "#f2bf3e"); c.restore(); },
  fx: function (c, t) {
    var o = O(), h = cp(5, -13, -8), k = cp(5, -4, 1), B = cp(5, 5, 3), K = cp(0, 0, -6), out = KIT.seg(t, 0.28, 0.58), off = KIT.seg(t, 2.1, 2.45), p = mix2(mix2([h[0], h[1] + 2], k, out), [h[0], h[1] + 2], off), g = Math.max(abump(t, 0.28, 0.34, 0.52, 0.6), abump(t, 2.1, 2.16, 2.38, 2.45)), tap = 6 * Math.abs(Math.sin(t * 14)) * abump(t, 0.9, 0.95, 1.12, 1.18), hand = KIT.seg(t, 0.78, 0.92) * (1 - KIT.seg(t, 1.75, 1.95)), i;
    /* the barrier */
    var bar = (akf(t, [0.05, -78, 0.52, -78, 0.66, 4, 0.71, -7, 0.76, 0, 1.95, 0, 2.15, -78]) * Math.PI) / 180, bz = akf(t, [0, 0, 0.14, 1.1, 0.22, 1]) * (1 - KIT.seg(t, 2.6, 2.78)); if (bz > 0.02) { c.save(); c.translate(B[0], B[1]); c.scale(bz, bz); sfil(c, "M-5 2V-24H5V2Z", STO); c.translate(0, -19); c.rotate(bar - 0.12); sfil(c, "M-9-4H46V4H-9Z", "#fff3dc", 2.6); [2, 18, 34].forEach(function (x) { sfil(c, "M" + x + "-4h8v8h-8Z", o, 0); }); c.beginPath(); c.rect(-9, -4, 55, 8); c.lineWidth = 2.4; c.strokeStyle = BA.o; c.stroke(); eoval(c, 0, 0, 3, 3, BA.o); c.restore(); }
    cdust(c, t, 0.66, B[0] + 40, B[1] + 2, 5, 16, 0.3);
    if (t > 0.28 && t < 2.46) sgol(c, p[0], p[1], o, { f: off > 0 ? -1 : 1, t: t, g: g, y: 0, s: 1.12, face: "grump", a: [hand > 0 ? 18 : 24, hand > 0.05 ? 24 + 66 * hand : 22], r: 3 * tap / 6 });
    /* the bag: from the traveller into the hand, then the coins */
    var bg = KIT.seg(t, 1.35, 1.55), T0 = cp(5, 12, -8), H = [k[0] + 27, k[1] - 34]; if (t > 1.2 && t < 1.85) { var q = KIT.arcPos(bg, T0[0], T0[1], H[0], H[1], 16); sbag(c, q[0], q[1] - 6, 0.85 * KIT.seg(t, 1.2, 1.3) * (1 - KIT.seg(t, 1.72, 1.85))); } KIT.flash(c, t, 1.55, H[0], H[1] - 6, 24, "#ffe28a", 0.2);
    var from = [H, H, cp(14, 0, -10), cp(14, 0, -10)]; from.forEach(function (a, j) { var T = 1.6 + j * 0.08, v = KIT.seg(t, T, T + 0.45); if (v > 0 && v < 1) { var q = KIT.arcPos(v, a[0], a[1], K[0], K[1], 46); scoin(c, q[0], q[1], 9, Math.cos(v * 12)); } }); var F = cp(14, 0, -26); abnum(c, t, 1.55, H[0], H[1] - 22, "+2g"); abnum(c, t, 1.68, F[0], F[1], "+2g"); for (i = 0; i < 3; i++) KIT.flash(c, t, 2 + i * 0.08, K[0], K[1], 26, "#ffe28a", 0.16);
  },
});
/* ---------- Boiling Oil ---------- */
function scaul(c, x, y, r, full) { c.save(); c.translate(x, y); c.rotate(r); KIT.trail(c, [[-19, -6], [0, -32], [19, -6]], BA.o, 4.6); KIT.trail(c, [[-19, -6], [0, -32], [19, -6]], SIR, 2.2); sfil(c, "M-22-8C-25 14-13 24 0 24C13 24 25 14 22-8Z", "#4a4650", 2.8); sfil(c, "M8 22C20 18 24 8 22-8H12C14 6 13 16 8 22Z", "#2f2b35", 0); eoval(c, 0, -8, 23, 7, BA.o); eoval(c, 0, -8, 19.5, 4.8, full ? "#241208" : "#1a1518"); if (full) eoval(c, -6, -9, 7, 1.8, "#a8703a"); KIT.trail(c, [[-17, 4], [-12, 13]], "#7b7684", 3); c.restore(); }
L.push({
  id: "stone-boiling-oil", n: "Boiling Oil", k: 1, T: 2.3, hit: 1.15, b: [280, 226, 144, 108], bare: [39, 26],
  w: "Golems swing a steaming cauldron over an enemy Siege Engine and tip it. The machine is covered in oil, sags and gives up. It stays dripping for the turn.",
  cast: [["siege", "e", "m"], FO], at: function (t) { var p = cp(39, 2, 2), q = cp(39, 20, -3), u = KIT.ez(KIT.seg(t, 1.2, 1.6)), s = Math.sin(t * 45) * abump(t, 1.1, 1.15, 1.35, 1.55); return [abf(p[0], p[1], -1, { x: 2 * s, sy: 1 - 0.09 * u, r: -4 * u, k: { "k-arm": [-16 * u, 28, 12], "k-flag": [-46 * u, 36, 16] } }), abf(q[0], q[1], -1, { y: -14 * abump(t, 1.1, 1.18, 1.2, 1.32), x: -26 * KIT.ez(KIT.seg(t, 1.12, 1.4)), r: 9 * abump(t, 1.12, 1.2, 1.5, 1.8) })]; },
  bk: function (c, t) { var p = cp(39, 2, 2), u = KIT.ez(KIT.seg(t, 1.12, 1.6)); if (u > 0) { eoval(c, p[0], p[1] + 4, 52 * u, 14 * u, "#1c0f08"); eoval(c, p[0] - 14, p[1] + 6, 16 * u, 2.6 * u, "#7a4a22"); } },
  coat: function (c, t) { var p = cp(39, 2, 2), u = KIT.ez(KIT.seg(t, 1.08, 1.45)); if (u <= 0) return; c.save(); c.translate(p[0], p[1]); var f = function (d, col) { sfil(c, d, col, col === "#24130a" ? 2.2 : 0); }; c.beginPath(); c.rect(-50, -60, 100, 60 * u + 6); c.clip(); f("M-22-27C-14-32 12-32 20-26C22-22 21-15 18-15C15-15 16-21 13-21C10-21 11-10 7-10C3-10 5-20 1-20C-3-20-2-13-6-13C-10-13-8-20-12-20C-15-20-14-16-17-16C-21-16-24-23-22-27Z", "#24130a"); KIT.trail(c, [[-15, -26], [-3, -28]], "#a8703a", 2.6); KIT.trail(c, [[7, -18], [7.4, -13.5]], "#a8703a", 2); c.restore(); },
  fx: function (c, t) {
    var o = O(), p = cp(39, 2, 2), K = cp(26, -8, 8), u = KIT.ez(KIT.seg(t, 0.45, 0.88)), back = KIT.ez(KIT.seg(t, 1.6, 1.95)), X0 = K[0] - 46, X = X0 + (p[0] + 10 - X0) * u * (1 - 0.6 * back), Y = K[1] - 34 + (p[1] - 88 - K[1] + 34) * u, tip = -1.75 * KIT.ez(KIT.seg(t, 0.95, 1.12)) * (1 - KIT.ez(KIT.seg(t, 1.5, 1.7))), z = sgup(t, 0.04, 1.95), sw = 0.12 * Math.sin(t * 9) * (1 - KIT.seg(t, 0.85, 0.95)), a = abump(t, 1, 1.08, 1.42, 1.55), i;
    if (a > 0) { var A = [X - 26, Y + 6], G = [p[0] - 2, p[1] - 28]; KIT.trail(c, [A, [A[0] - 1, (A[1] + G[1]) / 2], G], BA.o, 22 * a); KIT.trail(c, [A, [A[0] - 1, (A[1] + G[1]) / 2], G], "#2e190c", 17 * a); KIT.trail(c, [[A[0] - 4, A[1] + 4], [G[0] - 4, G[1] - 2]], "#a8703a", 4 * a); csplash2(c, t, G); }
    if (t < 1.1 && t > 0.15) for (i = 0; i < 4; i++) { var v = (t * 1.5 + i / 4) % 1; c.globalAlpha = 0.75 * (1 - v); eoval(c, X - 12 + i * 8, Y - 14 - 26 * v, 5 + 6 * v, 5 + 6 * v, "#f2f4f6"); c.globalAlpha = 1; }
    [0, 1, 2].forEach(function (j) { apuff(c, t, 1.14 + j * 0.16, p[0] + (j - 1) * 20, p[1] - 24, 9, 34, "#eef0f2", 0.7); });
    [[44, 4], [62, -2]].forEach(function (g, j) { var w = t > 0.45 && t < 1.1; sgdust(c, t, K[0] + g[0], K[1] + g[1], 0.04, 1.95); sgol(c, K[0] + g[0], K[1] + g[1], o, { s: sgup(t, 0.04 + j * 0.05, 1.95 + j * 0.05), f: -1, t: t, i: j, g: w ? 0.35 : 0, r: w ? 13 : 0, a: w ? [92, 84] : t > 1.2 ? (j ? [166, 172] : [24, 130]) : [30, 30], y: t > 1.2 && j ? -5 * Math.abs(Math.sin(t * 14)) * (1 - KIT.seg(t, 1.7, 1.8)) : 0 }); });
    if (z > 0.03) { c.save(); c.translate(K[0], K[1]); c.scale(z, z); c.translate(-K[0], -K[1]); scrane(c, K[0], K[1], o, X, Y - 32, 1.2); scaul(c, X, Y, tip + sw, t < 1.42); c.restore(); }
  },
  st: function (c, t) { this.coat(c, t); },
});
function csplash2(c, t, G) { for (var i = 0; i < 8; i++) { var v = (t * 3 + i / 8) % 1, q = KIT.arcPos(v, G[0], G[1], G[0] + (i - 3.5) * 11, G[1] + 14, 14); c.globalAlpha = 1 - v; eoval(c, q[0], q[1], 3.6, 3.6, "#2e190c"); } c.globalAlpha = 1; }
/* ---------- High Ground ---------- */
L.push({
  id: "stone-high-ground", n: "High Ground", k: 1, T: 2.2, hit: 1, b: [276, 128, 144, 108], bare: [14],
  w: "The ground rumbles, and the whole space rises as a block of stone with your units on it. They look out over the land, and their eyes light up. Then it settles to a low step that stays for the turn.",
  E: [[-13, -3], [4, -7], [12, 4]], cast: [OW, ["fighter", "o", "s"], ["wizard", "o", "s"]], H: function (t) { return akf(t, [0.3, 0, 0.62, 46, 0.7, 42, 1.6, 42, 1.95, 13]); },
  at: function (t) { var h = this.H(t), s = 2.4 * Math.sin(t * 60) * abump(t, 0.1, 0.25, 0.5, 0.65); return this.E.map(function (e, i) { var p = cp(14, e[0], e[1]), l = abump(t, 0.75, 0.88, 1.45, 1.6); return abf(p[0], p[1] - h, i === 0 ? -1 : 1, { x: s, r: -4 * l, y: -5 * abump(t, 0.6, 0.66, 0.67, 0.76) }); }); },
  bk: function (c, t) {
    var h = this.H(t), B = this.B, s = 1.6 * Math.sin(t * 60) * abump(t, 0.1, 0.25, 0.5, 0.65), i; if (h < 0.5) return; c.save(); c.translate(s, 0); cpath(c, [14]); c.lineWidth = 8; c.lineJoin = "round"; c.strokeStyle = BA.o; c.stroke();
    for (i = 0; i < h; i += 3) { c.save(); c.translate(0, -i); cpath(c, [14]); c.fillStyle = i < h * 0.35 ? "#5f5a56" : "#77716a"; c.fill(); c.lineWidth = 1.6; c.strokeStyle = c.fillStyle; c.stroke(); c.restore(); }
    /* cracks down the side */
    [[327, 228], [335, 229], [344, 230], [356, 215], [368, 200], [322, 208]].forEach(function (q) { KIT.trail(c, [at2(q[0], q[1]), [q[0] * CK + 2, q[1] * CK - h * 0.9]], "#4b4642", 2.4); });
    c.translate(0, -h); c.save(); cpath(c, [14]); c.clip(); c.drawImage(this.gr, B[0], B[1], B[2], B[3]); c.fillStyle = "rgba(255,246,214,.16)"; c.fillRect(B[0], B[1], B[2], B[3]); c.restore(); cpath(c, [14]); c.lineWidth = 3; c.strokeStyle = BA.o; c.stroke(); c.restore();
  },
  fx: function (c, t) {
    var F = this.at(t), me = this, a = abump(t, 0.75, 0.92, 1.45, 1.65); [[315, 183], [327, 228], [344, 230], [379, 187]].forEach(function (q, i) { cdust(c, t, 0.3 + i * 0.05, q[0] * CK, q[1] * CK, 8, 26, 0.5); srocks(c, t, 0.36 + i * 0.04, q[0] * CK, q[1] * CK - 6, 4, 30, 0.5); });
    F.forEach(function (f, i) { var id = ["foot", "fighter", "wizard"][i], p = cface(f, AZ.s, id), d = f.f; if (a > 0) { var G = c.createLinearGradient(p[0], 0, p[0] + d * 120, 0); G.addColorStop(0, "rgba(255,236,150,.8)"); G.addColorStop(1, "rgba(255,236,150,0)"); c.globalAlpha = a; c.fillStyle = G; c.beginPath(); c.moveTo(p[0], p[1] - 2); c.lineTo(p[0] + d * 120, p[1] - 14 + 8 * Math.sin(t * 3)); c.lineTo(p[0] + d * 120, p[1] + 40); c.lineTo(p[0], p[1] + 2); c.closePath(); c.fill(); c.globalAlpha = 1; } seyes(c, p, 0.75, abump(t, 0.7, 0.85, 1.7, 1.95), d); });
    [[327, 228], [344, 230]].forEach(function (q) { cdust(c, t, 1.9, q[0] * CK, q[1] * CK, 7, 24, 0.3); });
  },
});
/* ---------- Quarry ---------- */
L.push({
  id: "stone-quarry", n: "Quarry", k: 1, T: 2.4, hit: 1.15, b: [214, 82, 128, 96], bare: [4],
  w: "Golems drive wedges into a big rock. It splits, and a glowing card stands inside and flies to your hand. A ready-cut block waits on a cart beside your capital until you build for free.",
  cast: [CAP], at: function () { return [capf()]; }, clear: [[308, 134, 15]], P: function () { return cp(4, 5, 2); }, C: function () { return cp(0, 22, 12); },
  fx: function (c, t) {
    var o = O(), p = this.P(), K = this.C(), u = KIT.ez(KIT.seg(t, 1.12, 1.32)), z = akf(t, [0, 0, 0.14, 1.08, 0.22, 1]), gone = KIT.seg(t, 2.05, 2.3), sh = Math.sin(t * 70) * (abump(t, 0.45, 0.47, 0.5, 0.56) + abump(t, 0.75, 0.77, 0.8, 0.86) + abump(t, 1.05, 1.07, 1.1, 1.14)), i, out = KIT.seg(t, 1.6, 2.15);
    if (u > 0 && gone < 1) { var a = u * (1 - KIT.seg(t, 1.8, 2.1)); KIT.flash(c, 0.1, 0, p[0], p[1] - 26, 62 * a, "#fff0b0", 0.6); if (a > 0) for (i = 0; i < 7; i++) { var A = -2.7 + i * 0.38 + 0.1 * Math.sin(t * 3); c.globalAlpha = 0.45 * a; KIT.trail(c, [[p[0] + 14 * Math.cos(A), p[1] - 24 + 14 * Math.sin(A)], [p[0] + 74 * Math.cos(A), p[1] - 24 + 74 * Math.sin(A)]], "#ffe9a0", 7); c.globalAlpha = 1; } }
    c.save(); c.translate(p[0] + 2 * sh, p[1]); c.scale(z, z); c.globalAlpha = 1 - gone; eoval(c, 0, 1, 42 + 14 * u, 9, "rgba(20,14,30,.3)"); c.save(); c.translate(-18 * u, 0); c.rotate(-0.36 * u); sfil(c, "M0 0H-36L-41-20L-28-44L-10-55L0-52L-5-38L3-24L-4-12Z", STO, 2.8); sfil(c, "M-28-44L-10-55L0-52L-14-42L-34-24Z", STH, 0); c.restore(); c.save(); c.translate(18 * u, 0); c.rotate(0.36 * u); sfil(c, "M0 0H36L42-16L31-41L12-54L0-52L-5-38L3-24L-4-12Z", u > 0 ? "#948e84" : STO, 2.8); sfil(c, "M36 0L42-16L31-41L12-54L22-34L20-12L26 0Z", STD2, 0); c.restore();
    if (t < 1.14) { KIT.trail(c, [[0, -52], [-5, -38], [3, -24], [-4, -12]].slice(0, t > 0.75 ? 4 : t > 0.45 ? 3 : 2), BA.o, 4.4); sfil(c, "M-6-" + (74 - 6 * (t > 0.45) - 7 * (t > 0.75)) + "h12l-6 22Z", SIR, 2.4); } c.restore(); c.globalAlpha = 1;
    /* the card */
    if (t > 1.16 && t < 2.2) { var q = KIT.arcPos(out * out, p[0], p[1] - 30 - 22 * KIT.ez(KIT.seg(t, 1.2, 1.5)), p[0] + 10, p[1] + 170, 26); scard(c, q[0], q[1], (0.7 + 0.35 * u) * (1 + 0.4 * out), 6 * Math.sin(t * 4), o, 1); }
    [0.45, 0.75, 1.05].forEach(function (T, j) { KIT.burst(c, t, T, p[0], p[1] - 66 + j * 6, ["#fff", "#ffe28a"], 9, 32, 0.3, 3); srocks(c, t, T, p[0], p[1] - 40, 4, 34, 0.4); }); cdust(c, t, 1.14, p[0], p[1], 14, 56, 0.6); srocks(c, t, 1.13, p[0], p[1] - 24, 9, 60, 0.6);
    [[-52, 5, 1, 0], [52, 6, -1, 0.0]].forEach(function (g, j) { var w = t > 0.25 && t < 1.12, y = p[1] + g[1], x = p[0] + g[0]; sgdust(c, t, x, y, 0.05, 1.95); sgol(c, x, y, o, { s: sgup(t, 0.05 + j * 0.04, 1.95 + j * 0.05), f: g[2], t: t, tool: "hammer", y: w ? -14 * abump(((t - 0.45) % 0.3 + 0.3) % 0.3, 0.12, 0.22, 0.24, 0.3) : 0, a: [w ? 90 : 24, w ? 30 + sham(t, 0.45, 0.3) : akf(t, [1.3, 40, 1.42, 170, 1.7, 170, 1.8, 40])] }); });
    /* pushed to the capital */
    var r = sgrun(t, [K[0] + 74, K[1] + 16], K, 0.75, 1.5); if (t > 0.7 && t < 2.35) sgol(c, r.x + 40, r.y + 3, o, { s: sgup(t, 0.7, 2.1), f: -1, t: t, g: 0.8 * r.g, r: 12 * r.g, a: r.g > 0.05 ? [90, 84] : t > 1.6 ? [24, akf(t, [1.55, 40, 1.72, 176, 1.8, 160, 1.88, 176, 1.96, 60])] : [30, 30] });
  },
  st: function (c, t) { var K = this.C(), z = sgup(t, 0.7, 0); if (z <= 0.03) return; var r = sgrun(t, [K[0] + 74, K[1] + 16], K, 0.75, 1.5); c.save(); c.translate(r.x, r.y); c.scale(z, z); c.translate(0, -1.6 * Math.abs(Math.sin(t * 24)) * r.g); eoval(c, 0, 2, 26, 6, "rgba(20,14,30,.3)"); sblk(c, 0, -10, 34, 15, 18); c.translate(0, 0); sfil(c, "M-9-23H9V-15H-9Z", O(), 1.8); sfil(c, "M-23-10H25V-3H-23Z", SWO, 2.4); [-13, 14].forEach(function (x) { eoval(c, x, -2, 8, 8, BA.o); eoval(c, x, -2, 5.6, 5.6, SWD); eoval(c, x, -2, 2, 2, "#e8d3a0"); }); KIT.trail(c, [[25, -8], [36, -17]], BA.o, 5.4); KIT.trail(c, [[25, -8], [36, -17]], SWO, 2.6); c.restore(); },
});
/* ---------- Razorwire: spikes ---------- */
L.push({
  id: "stone-razorwire", n: "Razorwire", k: 1, T: 1.9, hit: 0.85, b: [280, 134, 144, 108], bare: [14, 15],
  w: "A golem pulls a big lever. With a loud clang, long iron spikes shoot out of the walls of your castle and Fortification on all sides. They stay out for the turn.",
  cast: [CAS], P: function () { return cp(14, -4, 2); }, Q: function () { return cp(15, 0, 4); }, at: function (t) { var p = this.P(), h = abump(t, 0.8, 0.84, 0.86, 1); return [abf(p[0], p[1], 1, { x: 1.6 * Math.sin(t * 75) * abump(t, 0.5, 0.6, 0.78, 0.82), sx: 1 - 0.05 * h, sy: 1 + 0.06 * h })]; },
  sp: function (c, t, front) {
    var me = this, u = akf(t, [0.8, 0, 0.88, 1.28, 0.96, 0.93, 1.04, 1.04, 1.1, 1]); if (u <= 0.02) return;
    [[this.P(), 31, 12, 1, 14], [this.Q(), 27, 11, 0.85, 12]].forEach(function (z) { for (var i = 0; i < z[4]; i++) { var q = around([z[0][0], z[0][1] - 10], z[1], z[2], i, z[4], 0.5); if ((q[3] > 0.1) !== front) continue; var L2 = (i % 2 ? 24 : 32) * z[3] * u; sspike(c, [q[0], q[1]], [q[0] + q[2] * L2, q[1] + q[3] * L2 * 0.62 - (front ? 2 : 11 * u)], 4.6 * z[3]); } });
  },
  bk: function (c, t) { this.sp(c, t, false); var q = this.Q(); sfort(c, q[0], q[1], 1.3, O()); },
  fx: function (c, t) {
    var o = O(), p = this.P(), g = [p[0] - 58, p[1] + 22], T = 0.8, z = sgup(t, 0.05, 1.6), l = akf(t, [0.5, -0.75, 0.78, 0.75]); if (z > 0.03) { c.save(); c.translate(g[0] + 22, g[1] + 3); c.scale(z, z); sfil(c, "M-11 1L-7-9H7L11 1Z", STD2); c.translate(0, -6); c.rotate(l); KIT.trail(c, [[0, 0], [0, -28]], BA.o, 6.4); KIT.trail(c, [[0, 0], [0, -28]], SIR, 3.2); eoval(c, 0, -29, 6, 6, BA.o); eoval(c, 0, -29, 4, 4, o); c.restore(); }
    sgdust(c, t, g[0], g[1], 0.05, 1.6); sgol(c, g[0], g[1], o, { s: z, f: 1, t: t, a: [t < 0.5 ? 130 : 100, t < 0.5 ? 122 : t < 0.8 ? 100 - 20 * KIT.seg(t, 0.5, 0.78) : akf(t, [1, 80, 1.12, 30])], r: t < 0.5 ? -8 : t < 0.85 ? 14 * KIT.seg(t, 0.5, 0.78) : -9 * abump(t, 0.84, 0.88, 1, 1.15), y: -9 * abump(t, 0.82, 0.87, 0.88, 1), face: t > 0.82 && t < 1.3 ? "wide" : "" });
    [this.P(), this.Q()].forEach(function (q, j) { KIT.ring(c, t, T, q[0], q[1] - 6, 72 - 10 * j, "#fff3dc", 0.35, 5); KIT.flash(c, t, T, q[0], q[1] - 14, 60, "#fff3dc", 0.2); for (var i = 0; i < 6; i++) { var a = around([q[0], q[1] - 12], 52, 24, i, 6, 0.3); KIT.burst(c, t, T + 0.06, a[0], a[1], ["#fff", "#ffe28a"], 5, 18, 0.35, 2.8); } cdust(c, t, T, q[0], q[1], 10, 40, 0.4); });
  },
  st: function (c, t) { this.sp(c, t, true); },
});
/* ---------- Stonemasons ---------- */
L.push({
  id: "stone-stonemasons", n: "Stonemasons", k: 1, T: 2.9, hit: 1.6, b: [282, 186, 148, 111], bare: [26, 15],
  w: "Golems heave a whole Wall onto their shoulders with a groan, run across the land with it, set it down at the border and knock it straight. It is as good as new.",
  cast: [], at: function () { return []; }, A: [[306, 292], [363, 289]], Z: [[373, 256], [409, 215.5]],
  L: function (t) { var u = KIT.seg(t, 0.85, 1.75); u = u * u * (3 - 2 * u); return [mix2(this.A[0], this.Z[0], u), mix2(this.A[1], this.Z[1], u)]; }, H: function (t) { return akf(t, [0.42, 0, 0.55, 13, 0.6, 10, 0.82, 47]) * (1 - Math.pow(KIT.seg(t, 1.78, 1.95), 2)) + 3 * Math.sin(t * 26) * abump(t, 0.85, 0.95, 1.65, 1.75); },
  bk: function (c, t) { if (t <= 0.42) this.wall(c, t); else if (t >= 1.95) this.wall(c, t); },
  wall: function (c, t) { var l = this.L(t), h = this.H(t), o = O(), T = l[0][1] < l[1][1] ? [0, 1] : [1, 0]; stow(c, l[T[0]], o, h, 1); sseg(c, l[0], l[1], o, h); stow(c, l[T[1]], o, h, 1); },
  fx: function (c, t) {
    var o = O(), l = this.L(t), h = this.H(t), run = abump(t, 0.85, 0.95, 1.65, 1.75), hold = t > 0.4 && t < 1.92, me = this, G = [0.08, 0.36, 0.64, 0.92].map(function (u, i) { var q = mix2(l[0], l[1], u); return [q[0] * CK + (t > 1.95 ? -16 : 0), q[1] * CK + (t < 0.85 ? -4 : 2) - (t > 1.95 ? 9 : 0), i]; }).sort(function (a, b) { return a[1] - b[1]; });
    G.forEach(function (g) { var i = g[2], w = t > 2.02 && t < 2.5, s = sgup(t, 0.06 + i * 0.04, 2.6 + i * 0.04); sgdust(c, t, g[0], g[1], 0.06, 2.6); sgol(c, g[0], g[1], o, { s: s, f: 1, t: t, i: i, g: run, sit: 0.7 * abump(t, 0.34, 0.42, 0.55, 0.78), a: hold ? [168, 174] : [w ? 60 : 24, w ? sham(t, 2.1 + i * 0.07, 0.26) : 30], tool: w ? "hammer" : 0, face: hold && t < 0.85 ? "wide" : "" }); });
    if (t > 0.42 && t < 1.95) this.wall(c, t);
    [[0.45, this.A], [1.95, this.Z]].forEach(function (z) { [0, 0.5, 1].forEach(function (u) { var q = mix2(z[1][0], z[1][1], u); cdust(c, t, z[0], q[0] * CK, q[1] * CK, 9, 32, 0.5); }); srocks(c, t, z[0], (z[1][0][0] + z[1][1][0]) / 2 * CK, (z[1][0][1] + z[1][1][1]) / 2 * CK, 7, 60, 0.5); });
    /* sweat, and one that comes last */
    if (run > 0.5) { var q = l[0]; for (var i = 0; i < 3; i++) { var v = (t * 3 + i / 3) % 1; c.globalAlpha = 1 - v; eoval(c, q[0] * CK - 12 - 14 * v, q[1] * CK - 44 - 8 * v + 14 * v * v, 2.6, 3.6, "#bfe9ff"); c.globalAlpha = 1; } for (i = 0; i < 4; i++) cdust(c, t, 0.95 + i * 0.18, me.L(0.95 + i * 0.18)[0][0] * CK, me.L(0.95 + i * 0.18)[0][1] * CK, 6, 20, 0.4); }
    KIT.flash(c, t, 2.55, 391 * CK, 230 * CK, 60, "#fff3dc", 0.35);
  },
  st: function (c, t) { var l = this.L(t); if (t < 0.36) ssign(c, l[0][0] * CK, (l[0][1] + 5.6) * CK, O(), 4, 1); else ssign(c, this.Z[0][0] * CK, (this.Z[0][1] + 5.6) * CK, O(), 10, sgup(t, 2.45, 0)); },
});
/* ---------- Entrench ---------- */
L.push({
  id: "stone-entrench", n: "Entrench", k: 1, T: 2.2, hit: 1.1, b: [280, 204, 116, 87], bare: [26],
  w: "Golems pop up around the group, each with a block over its head, and slam a ring of stone walls together. The little fort stays until the group moves.",
  E: [[-10, -3], [4, -8], [12, 1]], cast: [OW, ["wizard", "o", "s"], OW], P: function () { return cp(26, 1, -3); }, N: 14,
  at: function (t) { return this.E.map(function (e, i) { var p = cp(26, e[0], e[1]), h = abump(t, 1.42, 1.5, 1.7, 1.85); return abf(p[0], p[1], i === 0 ? -1 : 1, { y: -5 * abump(t, 0.4 + i * 0.12, 0.46 + i * 0.12, 0.48 + i * 0.12, 0.56 + i * 0.12), k: i === 1 ? { "k-staff": [-6 * h, 30, 5, 0, -10 * h] } : { "k-spear": [-8 * h, 28, 6, 0, -14 * h] } }); }); },
  ti: function (i) { return 0.42 + ((i * 5) % 14) * 0.052; },
  ring: function (c, t, front) {
    var p = this.P(), me = this, o = O(), L2 = []; for (var i = 0; i < 14; i++) { var q = around(p, 58, 28, i, 14, 0.5); if ((q[3] > -0.12) === front) L2.push([q, i]); } L2.sort(function (a, b) { return a[0][1] - b[0][1]; }).forEach(function (z) {
      var q = z[0], i = z[1], T = me.ti(i), u = KIT.seg(t, T, T + 0.13), b = around(p, 58, 28, i + 0.5, 14, 0.5), a = around(p, 58, 28, i - 0.5, 14, 0.5), n = [q[2] * 6.5, q[3] * 5]; if (u <= 0) return; c.save(); c.translate(0, -46 * (1 - u * u)); c.globalAlpha = Math.min(1, u * 4);
      boxDraw(c, [[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]], 0, 13, o, STONE[1], 2.3); if (i % 2) { var A = mix2(a, b, 0.18), B2 = mix2(a, b, 0.82); boxDraw(c, [[A[0] - n[0], A[1] - n[1]], [B2[0] - n[0], B2[1] - n[1]], [B2[0] + n[0], B2[1] + n[1]], [A[0] + n[0], A[1] + n[1]]], 13, 8, STONE[0], STONE[1], 2.3); } c.restore(); c.globalAlpha = 1; });
  },
  bk: function (c, t) { this.ring(c, t, false); },
  fx: function (c, t) {
    var o = O(), p = this.P(), me = this; for (var i = 0; i < 14; i++) { var q = around(p, 58, 28, i, 14, 0.5); cdust(c, t, this.ti(i) + 0.13, q[0], q[1], 5, 16, 0.35); }
    [[-86, -8, 1], [86, -4, -1], [-52, 38, 1], [56, 40, -1]].forEach(function (g, j) { var x = p[0] + g[0], y = p[1] + g[1], th = 0.42 + j * 0.06, k = ((t - th) / 0.24) % 1, w = t > th && t < 1.18; sgdust(c, t, x, y, 0.05 + j * 0.05, 1.7); sgol(c, x, y, o, { s: sgup(t, 0.05 + j * 0.05, 1.7 + j * 0.05), f: g[2], t: t, a: t < th ? [168, 174] : w ? [170 - 80 * abump(k, 0, 0.2, 0.3, 0.7), 176 - 90 * abump(k, 0, 0.2, 0.3, 0.7)] : [24, j === 3 ? akf(t, [1.25, 30, 1.38, 172, 1.6, 172]) : 28] }); if ((t < th && t > 0.2 + j * 0.05) || (w && k > 0.45)) sblk(c, x + g[2] * 2, y - 50, 20, 11, 11); });
    KIT.ring(c, t, 1.24, p[0], p[1] + 6, 84, "#f0e0b8", 0.4, 5); KIT.flash(c, t, 1.24, p[0], p[1] - 10, 70, "#fff3dc", 0.25);
  },
  st: function (c, t) { this.ring(c, t, true); },
});
CARDS.stone = { n: "Stone", style: "rock", home: "rock", vibe: "Master builders: little stone golems dig, hammer and haul for you. Heavy blocks, dust and proud craft, with a small joke here and there. Everything uses the look of the new Walls, roads, forts and Shields.", list: L };
})();
