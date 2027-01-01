/* ===== Plague: the sickness itself. The ground goes rotten, and out of it comes the effect. Slow, patient and quiet ===== */
(function () {
var S = KIT.seg, up = fseg, L = [], CAP = ["cap1", "o", "c", { nr: 1 }], NR = { nr: 1 };
var F = function (n, x, y, f, Q, X) { var p = cp(n, x, y); return abf(p[0], p[1], f, Q || {}, X); }, dim = function (c, C, t, A, B, a) { aqdim(c, C.B, a * up(t, A, A + 0.6) * (1 - up(t, B, B + 0.5)), "18,26,14"); };
var mrg = function (a, b) { return Object.assign({}, a, b, { k: Object.assign({}, a.k || {}, b.k || {}) }); }, idle = function (t, i) { return { y: -0.8 * Math.sin(t * 2.4 + i * 2) }; };
/* a figure that loses its colour: the drained one below, the healthy one fades above it */
var two = function (n, x, y, f, P, s, X) { return [F(n, x, y, f, P, X), F(n, x, y, f, Object.assign({}, P, { o: (P.o === undefined ? 1 : P.o) * (1 - s) }), { h: s >= 1 || (X || {}).h, r: 0 })]; };
var skull = function (c, t, T, x, y, z, X) { pgskull(c, x, y, z, up(t, T, T + 0.9), t, X); };
/* ---------- Wither ---------- */
var WL = [[36, 0.35, 153, 318], [37, 0.5, 198, 305], [49, 0.95, 120, 350], [50, 1.15, 172, 365], [51, 1.05, 222, 340], [63, 1.75, 118, 398], [64, 1.95, 176, 435], [65, 1.8, 224, 392], [75, 2.6, 160, 492], [74, 2.55, 118, 462]], WC = WL.map(function (q) { return q[0]; });
L.push({
  id: "undead-wither", n: "Wither", k: 3, T: 5.4, hit: 2.6, b: [58, 312, 272, 204], foes: WC, ter: { "h-thorn": WC }, aft: { foes: WC, ter: { rotland: WC } },
  sg: function (c) { var h = cp(74); skull(c, 99, 0, h[0] + 118, h[1] - 84, 1.1); },
  w: "Dark rot creeps out of the ground at the edge of an enemy homeland. It moves on slowly, space by space. Trees lose their leaves, houses fall grey and empty, every colour fades. At the capital the last coin turns black and crumbles to dust, and a skull of mist stays over the dead land.",
  cast: [["pgcapd", "e", "c", NR], ["pgcapg", "e", "c", NR]],
  at: function (t) { return two(74, 0, 0, 1, {}, up(t, 2.9, 3.9)); },
  bk: function (c, t) { pgland(this, c, t, WL.map(function (q) { return [q[0], q[1], 1.15, q[2], q[3]]; })); dim(c, this, t, 0.2, 4.4, 0.3); var h = cp(74); skull(c, t, 4, h[0] + 118, h[1] - 84, 1.25); },
  fx: function (c, t) {
    WL.forEach(function (g, i) { for (var j = 0; j < 2; j++) { var T = g[1] + 0.35 + 0.25 * j, v = (t - T) / 1.3; if (v <= 0 || v >= 1) continue; var p = cp(g[0], (j ? 16 : -18), -24), w = Math.sin(v * 7 + i) * 14; c.save(); c.globalAlpha *= 1 - S(v, 0.75, 1); nleaf(c, p[0] + w, p[1] + 52 * v, 1.25, w * 0.08 + v * 3, mapMix("#7fb052", "#7a5a32", Math.min(1, v * 1.6))); c.restore(); } });
    var h = cp(74, 48, -30), a = up(t, 0.3, 0.7), k = S(t, 3.1, 3.7), d = S(t, 3.75, 4.5), y = h[1] - 6 + 3 * Math.sin(t * 2.4) * (1 - k) + 26 * d; if (d < 1 && a > 0) { fglow(c, h[0], y, 58, "255,214,100", 0.8 * a * (1 - k)); c.save(); c.globalAlpha *= 1 - S(d, 0.35, 0.8); scoin(c, h[0], y, 21 * a, 1 - 0.1 * d); c.globalAlpha *= k; eoval(c, h[0], y, 21, 21, "#3a372a"); eoval(c, h[0], y, 13, 13, "#25231a", 3); if (k > 0.5) { c.strokeStyle = "#0f0e0a"; c.lineWidth = 3; c.beginPath(); c.moveTo(h[0] - 8, y - 18); c.lineTo(h[0] + 1, y - 5); c.lineTo(h[0] - 5, y + 5); c.lineTo(h[0] + 6, y + 18); c.stroke(); } c.restore(); } apuff(c, t, 3.8, h[0], h[1] + 10, 7, 34, "#6b6653", 1.1); apuff(c, t, 4, h[0], h[1] + 24, 6, 28, "#8a8470", 1);
  },
});
/* ---------- Enfeeble ---------- */
var EN = [[-14, -13], [12, -4], [-10, 11]];
L.push({
  id: "undead-enfeeble", n: "Enfeeble", k: 1, T: 4, hit: 2.7, b: [294, 190, 196, 147], bare: [40, 39, 28, 27, 41, 26],
  sg: function (c) { var p = cp(40); skull(c, 99, 0, p[0] - 2, p[1] - 88, 0.92); },
  w: "A group of enemies marches on. The ground under them goes rotten, and mist creeps up their legs. Every step gets heavier, their colour fades, their shoulders drop, and they lean on their spears. A skull of mist stays behind them.",
  cast: [["pgfoot", "e", "s"], ["foot", "e", "s", NR], ["pgfoot", "e", "s"], ["foot", "e", "s", NR], ["pgfoot", "e", "s"], ["foot", "e", "s", NR]],
  at: function (t) { var R = []; EN.forEach(function (q, i) { var v = Math.min(1, t / 2.5), x = 62 * (1 - v) * (1 - v), g = Math.pow(1 - v, 1.1), s = up(t, 1.2 + 0.14 * i, 2.7 + 0.14 * i); R = R.concat(two(40, q[0] + x, q[1], -1, mrg(abrun(t * (0.35 + 0.3 * g), g, i), s > 0 ? pgtired(s, t) : {}), s)); }); return R; },
  bk: function (c, t) { var p = cp(40), u = up(t, 0.5, 1.9), z = 1 - up(t, 3.3, 3.9); pgrot(c, t, p[0] + 6, p[1] + 2, 118, u, { w: 4, a: z }); dim(c, this, t, 0.4, 3.2, 0.24); skull(c, t, 2.7, p[0] - 2, p[1] - 88, 0.92); EN.forEach(function (q, i) { var f = cp(40, q[0], q[1]), a = up(t, 1.3 + 0.12 * i, 2 + 0.12 * i) * z; pgband(c, t, f[0], f[1], 27, a, 0.8 * a, 0); }); },
  fx: function (c, t) { var z = 1 - up(t, 3.3, 3.9); EN.forEach(function (q, i) { var f = cp(40, q[0], q[1]), a = up(t, 1.3 + 0.12 * i, 2 + 0.12 * i) * z; pgband(c, t, f[0], f[1] - 8 * up(t, 1.8, 2.8), 25, a, 0.72 * a, 1, null, 10); }); },
});
/* ---------- Atrophy ---------- */
L.push({
  id: "undead-silence", n: "Atrophy", k: 2, T: 4.4, hit: 1.9, b: [326, 219, 148, 111], bare: [40, 39, 28, 27, 41, 26],
  sg: function (c) { var p = cp(40, 0, 8); skull(c, 99, 0, p[0] + 4, p[1] - 92, 0.8); },
  w: "A proud Fighter stands on ground that is going rotten. Everything it can do drifts out of it as three bright flowers. They wilt, hang their heads and fall to dust. What is left is a pale, tired figure without any of its gifts, and a skull of mist behind it.",
  cast: [["pgfighter", "e", "m"], ["fighter", "e", "m", NR]],
  at: function (t) { var s = up(t, 1.3, 3.2), d = up(t, 1.9, 3.1); return two(40, 0, 8, -1, { y: -1 * Math.sin(t * 2.2), k: { "k-rider": [14 * d, -3, -14, 2 * d, 4 * d], "k-lance": [34 * d, 24, -16, 2 * d, 8 * d] } }, s); },
  bk: function (c, t) { var p = cp(40, 0, 8), z = 1 - up(t, 3.7, 4.3); pgrot(c, t, p[0], p[1] + 2, 92, up(t, 0.2, 1.5), { w: 4, a: z }); dim(c, this, t, 0.2, 3.5, 0.24); skull(c, t, 3, p[0] + 4, p[1] - 92, 0.8); },
  fx: function (c, t) { [[-37, -62, 0], [3, -84, 0.16], [40, -58, 0.32]].forEach(function (q, i) { var p = cp(40, 0, 8), T = 0.8 + q[2], u = up(t, T, T + 0.7), k = up(t, T + 0.75, T + 1.75), d = S(t, T + 1.7, T + 2.5), x = p[0] + q[0] * 1.45 * u, y = p[1] - 40 + (q[1] + 34) * u * 1.0 + 3 * Math.sin(t * 2 + i) + 74 * d * d; if (u > 0 && d < 1) pgsign(c, x, y, (0.3 + 0.7 * u) * 0.98 * (1 - 0.25 * d), i, k, 1 - S(d, 0.6, 1)); apuff(c, t, T + 2.25, x, p[1] + q[1] * 0.1, 5, 22, "#7a6d54", 0.7); }); },
});
/* ---------- Blight ---------- */
L.push({
  id: "undead-blight", n: "Blight", k: 1, T: 4, hit: 2.4, b: [326, 222, 144, 108], bare: [40, 39, 28, 27, 41, 26],
  sg: function (c) { var p = cp(40, 0, 9); skull(c, 99, 0, p[0], p[1] - 96, 0.8); },
  w: "A wounded Monster glows warmly and begins to heal. Black rot creeps up its body and over the wound. The warm light flickers and goes out. The wound stays open, and a skull of mist watches from behind.",
  cast: [["monster", "e", "e"]],
  q: function (t) { var h = abump(t, 0.7, 1.2, 1.3, 1.7), d = up(t, 1.9, 2.8); return { y: -1.2 * Math.sin(t * 2.2) - 3 * h + 2 * d, r: -3 * h + 5 * d, sy: 1 - 0.04 * d, k: { "k-club": [-14 * h + 34 * d, 23, -3], "k-fist": [-20 * h + 8 * d, -20, 0] } }; },
  at: function (t) { return [F(40, 0, 9, -1, this.q(t))]; },
  wnd: function (c, t) {
    var f = F(40, 0, 9, -1, this.q(t)), p = abp(f, AZ.e, "", -4, 9), h = S(t, 0.4, 1.1) * (1 - 0.5 * up(t, 1.75, 2.1) + 0.2 * Math.sin(t * 34) * abump(t, 1.7, 1.8, 2.1, 2.2)) * (1 - up(t, 2, 2.35)), s = 1 - 0.38 * up(t, 0.8, 1.5) + 0.38 * up(t, 2, 2.6), b = up(t, 1.4, 2.5), i; if (h > 0) fglow(c, p[0], p[1], 78, "255,214,110", h);
    c.save(); c.translate(p[0], p[1]); c.rotate(-0.5); if (b > 0) [[-17, -8, 9], [15, 8, 10], [0, 12, 9], [-9, 9, 8], [13, -7, 8], [-1, -11, 8]].forEach(function (q) { eoval(c, q[0] * b, q[1] * b, q[2] * b + 2, q[2] * 0.8 * b + 2, "#12120b"); }); if (b > 0) [[-17, -8, 9], [15, 8, 10], [0, 12, 9], [-9, 9, 8], [13, -7, 8], [-1, -11, 8]].forEach(function (q) { eoval(c, q[0] * b, q[1] * b, q[2] * b, q[2] * 0.8 * b, "#33311f"); });
    c.scale(1, s); sfil(c, "M-22-1C-10-9 10-9 22 1C10 9-10 9-22-1Z", mapMix("#8f1f22", "#1c1a12", b), 3); sfil(c, "M-14-1C-6-5 6-5 14 0C6 4-6 4-14-1Z", mapMix("#ff6a5a", "#5c6230", b), 0); c.restore();
  },
  bk: function (c, t) { var p = cp(40, 0, 9), z = 1 - up(t, 3.4, 3.9); pgrot(c, t, p[0], p[1] + 2, 90, up(t, 0.6, 1.9), { w: 3, a: z, s: 3 }); dim(c, this, t, 0.3, 3.2, 0.24); skull(c, t, 2.6, p[0], p[1] - 106, 0.8); },
  fx: function (c, t) { var p = cp(40, 0, 9), a = abump(t, 1.2, 1.7, 2.3, 2.9); for (var i = 0; i < 3; i++) { var u = up(t, 1.15 + 0.12 * i, 1.9 + 0.12 * i), x = p[0] - 26 + 24 * i, P = []; if (a <= 0 || u <= 0) continue; for (var j = 0; j < 5; j++) P.push([x + Math.sin(j * 1.3 + t * 2 + i) * 6 + (p[0] + 5 - x) * 0.16 * j, p[1] + 2 - 13 * j * u, (11 - j) * u]); pgmist(c, P, a, PGC.k); } [0.75, 1.05].forEach(function (T, i) { KIT.ring(c, t, T, p[0], p[1] - 10, 44, "#ffe08a", 0.6, 5); }); },
  st: function (c, t) { this.wnd(c, t); },
});
/* ---------- the two traps ---------- */
var TR = [[-13, -13], [14, -5], [-6, 11]], sink = function (c, t, s) { var p = cp(40), u = up(t, 0.05, 0.6), d = up(t, 0.72, 1.15); if (d < 1) pgrot(c, t, p[0], p[1], 78 * (1 - 0.6 * d), u, { w: 3, a: 1 - d, s: s }); };
var walkin = function (t, q, i, T) { var u = S(t, 1.05 + 0.1 * i, T + 0.1 * i), e = 1 - (1 - u) * (1 - u); return [q[0] + 74 * (1 - e), 1 - e]; };
L.push({
  id: "undead-noxious-gas", n: "Noxious gas", k: 2, T: 4.8, hit: 3.1, b: [294, 190, 196, 147], bare: [40, 39, 28, 27, 41, 26],
  w: "Rot sinks into the ground and hides. Enemies walk in, and fat toadstools swell up around them until they burst. Heavy yellow gas pours out, fills the space and stays there. The enemies cough and stagger on slowly.",
  cast: [["foot", "e", "s"], ["foot", "e", "s"], ["foot", "e", "s"]],
  at: function (t) { return TR.map(function (q, i) { var w = walkin(t, q, i, 1.95), v = t - 2.95 - 0.16 * i, s = up(t, 3.5, 4.2); return F(40, w[0] + (v > 0 ? Math.sin(v * 5) * 2.4 * (1 - s) : 0), q[1], -1, t < 2 + 0.1 * i ? abrun(t, w[1] > 0.02 ? Math.min(1, w[1] * 2) : 0, i) : v > 0 ? mrg(pgcough(v), s > 0 ? pgtired(0.7 * s, t) : {}) : idle(t, i)); }); },
  gas: function (c, t, front) { var p = cp(40), u = up(t, 2.72, 3.9), Q = []; if (u <= 0) return; c.save(); cpath(c, [40]); c.clip(); for (var i = 0; i < 26; i++) { var b = i * 2.4, r = Math.sqrt((i + 0.5) / 26), y = p[1] - 14 + Math.sin(b) * 80 * r * (0.5 + 0.5 * u); if (front ? y < p[1] + 12 : y >= p[1] + 30) continue; Q.push([p[0] + Math.cos(b) * 88 * r * (0.5 + 0.5 * u) + 3 * Math.sin(t * 1.2 + i), y + (front ? 9 : 0), (front ? 15 : 22) * u * (0.8 + 0.4 * KIT.rnd(i))]); } pgmist(c, Q, front ? 0.66 : 0.92, PGC.y); c.restore(); },
  bk: function (c, t) { if (cgame()) fshow(this, c, t, [[[40], 2.75, 0.9]]); sink(c, t, 0); dim(c, this, t, 1.9, 4, 0.2); this.gas(c, t, 0); this.sh(c, t, 0); },
  sh: function (c, t, front) { [[-31, -14, 1.2], [30, -20, 1.05], [-27, 13, 1.1], [27, 15, 1.3], [2, 25, 1]].forEach(function (q, i) { if (front !== (q[1] > 0 ? 1 : 0)) return; var T = 2 + 0.07 * i, p = cp(40, q[0], q[1]), u = up(t, T, T + 0.55), s = 1 + 0.35 * S(t, T + 0.4, 2.72 + 0.05 * i) + 0.05 * Math.sin(t * 22 + i) * S(t, 2.4, 2.7), b = 2.72 + 0.05 * i; if (t < b) ptshroom(c, p[0], p[1], 1.35 * q[2] * s, u, "#b9a63c", {}); else if (t < b + 0.7) { KIT.burst(c, t, b, p[0], p[1] - 30, ["#e4d987", "#b9a63c"], 7, 46, 0.5, 7); } }); },
  fx: function (c, t) { this.sh(c, t, 1); },
  st: function (c, t) { this.gas(c, t, 1); },
});
L.push({
  id: "undead-rot", n: "Miasma", k: 2, T: 4.8, hit: 3, b: [294, 190, 196, 147], bare: [40, 39, 28, 27, 41, 26],
  w: "Rot sinks into the ground and hides. Enemies walk in, and the space turns into a dark bog. Pale faces of mist rise out of it, drift around them and breathe on their weapons. The spears go dull and crooked.",
  cast: [["pgdull", "e", "s"], ["foot", "e", "s", NR], ["pgdull", "e", "s"], ["foot", "e", "s", NR], ["pgdull", "e", "s"], ["foot", "e", "s", NR]],
  at: function (t) { var R = []; TR.forEach(function (q, i) { var w = walkin(t, q, i, 1.95), T = 2.9 + 0.2 * i, v = abump(t, T - 0.3, T, T + 0.3, T + 0.7), k = up(t, T + 0.1, T + 0.6); R = R.concat(two(40, w[0], q[1] + 3 * up(t, 2.2, 2.8), -1, mrg(abrun(t, w[1] > 0.02 && t < 2 + 0.1 * i ? Math.min(1, w[1] * 2) : 0, i), { r: -8 * v + 3 * k, y: idle(t, i).y, k: { "k-spear": [10 * v, 28, 6, 0, -5 * v], "k-helm": [8 * k, 0, -14, 0, 2 * k] } }), k)); }); return R; },
  bk: function (c, t) {
    if (cgame()) fshow(this, c, t, [[[40], 2, 0.8]]); sink(c, t, 5); var p = cp(40), u = up(t, 2, 2.9), i; if (u > 0) { c.save(); cpath(c, [40]); c.clip(); if (u < 1) { c.beginPath(); c.ellipse(p[0], p[1] - 6, 118 * u, 104 * u, 0, 0, 6.283); c.clip(); } aqdim(c, this.B, 1, "58,74,42"); [[-46, -52, 34], [40, -34, 30], [-30, 26, 38], [46, 34, 28], [0, -12, 40]].forEach(function (q, i) { eoval(c, p[0] + q[0] + 3 * Math.sin(t + i), p[1] + q[1], q[2], q[2] * 0.36, i % 2 ? "#6b8748" : "#50683a"); }); [[-52, -20], [54, 2], [-6, 44], [16, -58]].forEach(function (q, i) { pgbub(c, t >= 4.8 ? 0.9 : t, p[0] + q[0], p[1] + q[1], 11, i); }); c.restore(); c.save(); cpath(c, [40]); c.lineWidth = 6; c.strokeStyle = "rgba(18,18,11," + 0.85 * u + ")"; c.stroke(); c.restore(); }
    dim(c, this, t, 1.9, 4.1, 0.2); this.fc(c, t, 0);
  },
  fc: function (c, t, front) { for (var i = 0; i < 3; i++) { var u = up(t, 2.35 + 0.16 * i, 2.95 + 0.16 * i), a = u * (1 - S(t, 4, 4.6)), b = i * 2.094 + 0.6 + (t - 2.3) * 1.15, p = cp(40), s = Math.sin(b), T = 2.9 + 0.2 * i; if (front !== (s > 0 ? 1 : 0)) continue; pgface(c, p[0] + Math.cos(b) * 84, p[1] - 34 + s * 30 + 46 * (1 - u), 1.15 * (0.6 + 0.4 * u), a, Math.cos(b) > 0 ? -1 : 1, abump(t, T - 0.15, T + 0.05, T + 0.4, T + 0.6), t); } },
  fx: function (c, t) { this.fc(c, t, 1); TR.forEach(function (q, i) { var T = 2.9 + 0.2 * i, v = S(t, T - 0.1, T + 0.8); if (v > 0 && v < 1) { var p = cp(40, q[0] - 8, q[1] - 26); pgmist(c, [[p[0] - 10, p[1] + 8, 12], [p[0] + 4, p[1] - 2, 14], [p[0] + 12, p[1] + 10, 10]].map(function (z) { return [z[0], z[1] - 16 * v, z[2] * Math.sin(v * 3.14)]; }), 0.85, PGC.w); } }); },
});
/* ---------- Zombie horde ---------- */
var ZO = [[-22, -12], [12, -15], [-6, 1], [-28, 10], [20, 9]];
L.push({
  id: "undead-zombie-horde", n: "Zombie horde", k: 1, T: 4.4, hit: 1.75, b: [294, 188, 196, 147], own: [], bare: [40, 39, 28, 27, 41, 26],
  w: "The battlefield is quiet. The ground goes rotten, and pale hands break through it. Five soldiers pull themselves out of the earth, slowly, one after another. They stand there bent and grey, and they are yours.",
  cast: ZO.map(function () { return ["pgfoot", "o", "s", { clip: 1 }]; }),
  at: function (t) { return ZO.map(function (q, i) { var T = 1.45 + 0.24 * i, u = 0.42 * up(t, T, T + 0.5) + 0.58 * up(t, T + 0.6, T + 1.15), s = t > T && u < 1 ? Math.sin(t * 13 + i) * 5 * (1 - u) : 0; return F(40, q[0], q[1], i % 2 ? -1 : 1, mrg(pgtired(0.75, t + i), { y: 92 * (1 - u) + 2, r: s + 5 }), { h: u <= 0, r: S(u, 0.9, 1), c: u < 1 ? undefined : 0 }); }); },
  bk: function (c, t) { var p = cp(40), z = 1 - up(t, 3.8, 4.35); dim(c, this, t, 0.2, 3.7, 0.3); pgrot(c, t, p[0] - 4, p[1] + 2, 122, up(t, 0.15, 1.2), { w: 4, a: z, s: 2 }); pgband(c, t, p[0] - 4, p[1], 92, up(t, 0.9, 1.8) * z, 0.7 * z, 0, null, 17); },
  fx: function (c, t) { var z = 1 - up(t, 3.8, 4.35); ZO.forEach(function (q, i) { var T = 0.85 + 0.2 * i, G = 1.45 + 0.24 * i, p = cp(40, q[0], q[1]), h = up(t, T, T + 0.3) * (1 - up(t, G + 0.1, G + 0.5)); pgarm(c, p[0] - 8, p[1], 0.92, h, i % 2 ? -1 : 1, 0.5 + 0.5 * Math.sin(t * 8 + i)); pgmound(c, p[0], p[1] + 1, 25, up(t, T - 0.05, T + 0.2) * z * (t < 3.9 ? 1 : 0.99)); cdust(c, t, T, p[0], p[1], 5, 26, 0.6); cdust(c, t, G + 0.6, p[0], p[1], 4, 24, 0.6); }); },
});
/* ---------- Reanimate ---------- */
var RE = [["pgfoot", 36, 36], ["pgfighter", 72, 34], ["pgfoot", 4, 62], ["pgwizard", 41, 68], ["pgfoot", 80, 66]];
L.push({
  id: "undead-reanimate", n: "Reanimate", k: 1, T: 4.6, hit: 2.55, b: [212, 50, 208, 156], bare: [4, 5, 13, 1, 6, 14],
  w: "Beside your castle the ground goes rotten, and gravestones push up out of it. They tip over, one after another, and your fallen units climb out: Foot Soldiers, a Fighter, a Wizard. They are back, but grey and frail, and you can almost see through them.",
  cast: [CAP].concat(RE.map(function (q) { return [q[0], "o", "s", { clip: 1 }]; })),
  at: function (t) { return [F(0, 0, 0)].concat(RE.slice(0, this.N || 5).map(function (q, i) { var T = 1.8 + 0.2 * i, u = up(t, T, T + 1); var B = pgb(q[1], q[2]); return F(0, B[0], B[1], i % 2 ? -1 : 1, { y: 104 * (1 - u) + idle(t, i).y, r: (1 - u) * Math.sin(t * 11 + i) * 5, o: 0.86, k: q[0] === "pgfoot" ? pgtired(0.55, t + i).k : {} }, { h: u <= 0, r: S(u, 0.9, 1), c: u < 1 ? undefined : 0 }); })); },
  bk: function (c, t) { dim(c, this, t, 0.2, 3.9, 0.3); var z = 1 - up(t, 3.9, 4.5); [[0, 58, 34, 82], [3, 42, 64, 106]].forEach(function (q, i) { var p = pgcp(q[1], q[2]); pgrot(c, t, p[0], p[1], q[3], up(t, 0.15 + 0.15 * i, 1.1 + 0.15 * i), { w: i ? 2 : 1, a: z, s: q[0], b: i ? 1 : 0 }); }); RE.slice(0, this.N || 5).forEach(function (q, i) { var p = cp(0, q[1], q[2] - 6), u = up(t, 0.7 + 0.14 * i, 1.35 + 0.14 * i), r = akf(t, [1.55 + 0.2 * i, 0, 1.72 + 0.2 * i, -5, 2.05 + 0.2 * i, 72, 2.14 + 0.2 * i, 64, 2.2 + 0.2 * i, 68]); c.save(); c.globalAlpha *= z; pggrave(c, p[0] + 15, p[1] + 2, 1.02, u, r); c.restore(); }); },
  fx: function (c, t) { var z = 1 - up(t, 3.9, 4.5); RE.slice(0, this.N || 5).forEach(function (q, i) { var p = pgcp(q[1], q[2]), T = 1.8 + 0.2 * i; c.save(); c.globalAlpha *= z; pgmound(c, p[0], p[1] + 2, 27, up(t, 0.6 + 0.14 * i, 1 + 0.14 * i)); c.restore(); cdust(c, t, 0.75 + 0.14 * i, p[0], p[1], 4, 24, 0.6); cdust(c, t, T + 0.22, p[0] + 26, p[1], 4, 24, 0.5); }); },
});
/* ---------- Poisoned wells ---------- */
var PW = [[-10, -14], [16, -9], [0, 6], [28, 11]];
L.push({
  id: "undead-poisoned-wells", n: "Poisoned wells", k: 1, T: 4.6, hit: 2.75, b: [296, 186, 200, 150], foes: [40, 28, 27], bare: [40, 39, 28, 27, 41, 26],
  w: "New enemy units stand around their well. Rot creeps up its wall and into the water. The bucket comes up by itself, full of green light. It tips over, mist flows out over the ground, and one after another the units sit down and fall asleep. A skull of mist stays above them.",
  cast: [["pgfoot", "e", "s"], ["foot", "e", "s", NR], ["pgfoot", "e", "s"], ["foot", "e", "s", NR], ["pgfoot", "e", "s"], ["foot", "e", "s", NR], ["pgfoot", "e", "s"], ["foot", "e", "s", NR]],
  at: function (t) { var R = []; PW.forEach(function (q, i) { var T = 2.35 + 0.2 * i, s = up(t, T, T + 0.7), l = abump(t, 1.3, 1.5, 1.9, 2.2); R = R.concat(two(40, q[0] + 4, q[1], -1, s > 0 ? pgsit(s, t + i) : mrg(idle(t, i), { r: -4 * l, k: { "k-helm": [-6 * l, 0, -14] } }), 0.85 * s)); }); return R; },
  bk: function (c, t) { var w = cp(40, -33, 1), p = cp(40, 10, 0), z = 1 - up(t, 3.9, 4.5), h = up(t, 1.2, 1.85), r = akf(t, [1.95, 0, 2.05, -10, 2.4, 118, 3.2, 112, 3.6, 0]), k = up(t, 0.4, 1.3), f = up(t, 2.2, 3); pgrot(c, t, w[0], w[1] + 4, 62, up(t, 0.1, 0.9), { a: z, b: 0, w: 2 }); dim(c, this, t, 0.3, 3.8, 0.26); skull(c, t, 3.2, p[0] + 10, p[1] - 100, 0.9); pgwell(c, w[0], w[1], 1.12, k, h, r, t); if (f > 0) this.mi(c, t, 0, f, z); },
  mi: function (c, t, front, f, z) { var w = cp(40, -33, 1), Q = []; for (var i = 0; i < 15; i++) { var u = S(f, i * 0.045, 0.4 + i * 0.045), x = w[0] + 20 + i * 11.5, y = w[1] + Math.sin(i * 2.4) * 30; if (u <= 0 || (front ? Math.sin(i * 2.4) < 0.2 : Math.sin(i * 2.4) >= 0.2)) continue; Q.push([x + 3 * Math.sin(t * 1.4 + i), y, (front ? 12 : 15) * u * (0.8 + 0.4 * KIT.rnd(i))]); } pgmist(c, Q, 0.8 * z); if (front) { var d = abump(t, 2.12, 2.4, 2.9, 3.3); if (d > 0) pgmist(c, [0, 1, 2, 3, 4].map(function (j) { return [w[0] + 14 + j * 5, w[1] - 60 + j * 14 + 3 * Math.sin(t * 6 + j), (7 + j * 1.6) * d]; }), 0.92); } },
  fx: function (c, t) { var z = 1 - up(t, 3.9, 4.5), f = up(t, 2.2, 3); if (f > 0) this.mi(c, t, 1, f, z); },
});
/* ---------- Famine ---------- */
var FA = [[24, 0.7], [145, 2.25], [25, 0.75], [38, 0.8], [26, 0.95], [12, 1.05], [13, 1.15], [39, 1.1], [4, 1.35], [14, 1.4], [5, 1.5], [40, 1.35], [0, 1.6], [15, 1.6], [27, 1.65], [6, 1.75], [1, 1.95], [28, 1.95], [41, 1.6], [16, 2], [17, 2.15], [7, 2.2], [53, 1.35], [8, 2.4], [18, 2.4], [9, 2.4], [42, 2], [29, 2.2], [54, 1.7], [2, 2.5]], FAC = FA.map(function (q) { return q[0]; });
L.push({
  id: "undead-famine", n: "Famine", k: 3, T: 5.4, hit: 1.75, b: [212, 48, 296, 222], foes: [27, 28], bare: [27], aft: { foes: [27, 28], ter: { husk: FAC } },
  ink: "rgba(132,104,34,.5)",
  w: "A dark cloud rises out of the rotten ground, thick with wings. It sweeps slowly over all the land, yours and everyone else's. Behind it nothing is left: bare grey earth, dead trees, and the gold beside every castle has turned to dust.",
  cast: [CAP, ["castle", "e", "c", NR]],
  at: function () { return [F(0, 0, 0), F(27, 0, 0)]; },
  way: function (t) { var u = S(t, 0.7, 3.5), a = cp(25, 0, 10), b = cp(7, 90, -80); return [mix2(a, b, u), u]; },
  bk: function (c, t) { pgland(this, c, t, FA.filter(function (q) { return FAC.indexOf(q[0]) >= 0; }).map(function (q) { return [q[0], q[1] + 0.12, 0.5]; })); dim(c, this, t, 0.2, 4.6, 0.3); var p = cp(25, 0, 0); pgrot(c, t, p[0], p[1], 92, up(t, 0.05, 0.8), { a: 1 - up(t, 1.3, 1.9), w: 3 }); [[0, 38, 7, 1.75], [27, -40, 4, 1.95]].forEach(function (q) { var g = cp(q[0], q[1], q[2]), k = S(t, q[3], q[3] + 0.8), s = 1 - up(t, q[3] + 0.8, q[3] + 1.7); if (s <= 0) return; gdheap(c, g[0], g[1], 30, 25 * s); if (k > 0) { c.save(); c.globalAlpha *= k * 0.86; c.beginPath(); c.ellipse(g[0], g[1] - 10 * s, 31, 21 * s + 3, 0, 0, 6.283); c.fillStyle = "#3a372a"; c.fill(); c.restore(); } apuff(c, t, q[3] + 1, g[0], g[1] - 8, 6, 34, "#7f7a68", 1.2); }); },
  fx: function (c, t) {
    var w = this.way(t), g = up(t, 0.35, 1), z = g * (1 - up(t, 3.3, 3.9)), x = w[0][0], y = w[0][1], i, Q = [], R = []; if (z <= 0) return; var dx = 0.62, dy = 0.78;
    /* the swarm: a long dark front across its way */
    for (i = 0; i < 34; i++) { var s = ((i + 0.5) / 34) * 2 - 1, r = KIT.rnd(i * 7 + 4), X = x + s * 300 * dy * g - (r - 0.4) * 130 * g + 10 * Math.sin(t * 3 + i), Y = y + s * 300 * dx * g + (KIT.rnd(i * 5 + 1) - 0.5) * 90 * g + 8 * Math.cos(t * 2.6 + i * 2); (i % 4 ? Q : R).push([X, Y, (17 + 20 * KIT.rnd(i + 11)) * z]); }
    pgmist(c, Q, 0.92, PGC.k, 1.6); pgmist(c, R.map(function (q) { return [q[0], q[1] - 6, q[2] * 0.8]; }), 0.8, ["#1b1f10", "#3f4727", "#525c31", "#6a753f"]); c.save(); c.globalAlpha *= z;
    for (i = 0; i < 18; i++) { s = ((i + 0.5) / 18) * 2 - 1; r = i % 3; X = x + s * 290 * dy * g + Math.sin(t * 7 + i * 2) * 16 + (r - 0.8) * 54 * g; Y = y + s * 290 * dx * g + Math.cos(t * 8 + i) * 12 - 8 - (r - 1) * 26 * g; var f = Math.floor(t * 24 + i) % 2; c.save(); c.translate(X, Y); c.rotate(-0.6 + 0.5 * Math.sin(t * 5 + i)); c.scale(1.5, 1.5); [-1, 1].forEach(function (k) { c.beginPath(); c.ellipse(-2 + k, -4.5, 9, f ? 4.4 : 2, k * 0.5, 0, 6.283); c.fillStyle = "#cfdcb4"; c.fill(); c.lineWidth = 1.6; c.strokeStyle = "#14140d"; c.stroke(); }); eoval(c, 0, 0, 9, 3.8, "#14140d"); eoval(c, 0, 0, 7, 2.2, "#7c8a3e"); eoval(c, 7, -0.6, 2, 2, "#e05a3a"); c.restore(); } c.restore();
  },
});
/* ---------- Cannibalise ---------- */
var CN = [[42, 38], [80, 36], [14, 64], [54, 72]];
L.push({
  id: "undead-cannibalise", n: "Cannibalise", k: 1, T: 4.6, hit: 2.6, b: [212, 50, 208, 156], bare: [4, 5, 13, 1, 6, 14],
  w: "Your fallen units lie in the field. Rot spreads under them and closes over them slowly, until nothing is left. Where each one lay a pale mushroom grows. It opens, a gold coin lies in it, and the coins drift home to your capital in a quiet row.",
  cast: [CAP].concat(CN.map(function () { return ["foot", "o", "s", { clip: 1, nr: 1 }]; })),
  at: function (t) { return [F(0, 0, 0)].concat(CN.slice(0, this.N || 4).map(function (q, i) { var T = 0.95 + 0.14 * i, s = up(t, T, T + 0.8), P = abfall(0.5); P.y = (P.y || 0) + 40 * s; var B = pgb(q[0], q[1]); return F(0, B[0], B[1], i % 2 ? -1 : 1, P, { h: s >= 1, r: 0 }); })); },
  bk: function (c, t) { dim(c, this, t, 0.1, 3.9, 0.28); CN.slice(0, this.N || 4).forEach(function (q, i) { var p = pgcp(q[0], q[1]); pgrot(c, t, p[0] + (i % 2 ? -8 : 8), p[1], 46, up(t, 0.25 + 0.14 * i, 1.1 + 0.14 * i), { a: 1 - up(t, 3.7, 4.3), s: i * 5, b: 0, w: i < 2 ? 1 : 0 }); }); },
  fx: function (c, t) {
    var h = cp(0, 0, -20); CN.slice(0, this.N || 4).forEach(function (q, i) {
      var T = 1.65 + 0.16 * i, p = pgcp(q[0], q[1]), u = up(t, T, T + 0.55), o = up(t, T + 0.6, T + 0.95), d = up(t, 3.8, 4.3), v = up(t, T + 1.05, T + 1.95), z = 1.3 * (1 - d); if (u <= 0) return;
      if (d < 1) { ptshroom(c, p[0], p[1], z, u, "", { cap: 0 }); var y = p[1] - 25 * z * u; if (o > 0) { fglow(c, p[0], y - 12, 40, "255,220,120", o * (1 - v)); eoval(c, p[0], y, 25 * z * u, 9 * z, BA.o); eoval(c, p[0], y, 22 * z * u, 7 * z, "#8f7f86"); } if (v <= 0 && o > 0) scoin(c, p[0], y - 9 * o - 2 * Math.sin(t * 4), 12 * o, 1); if (o < 1) ptshroom(c, p[0], p[1], z, u, "#ded6c4", { st: 0, up: 20 * o, r: -70 * o * (i % 2 ? -1 : 1) }); if (o >= 1) { sfil(c, "M" + (p[0] - 24 * z) + " " + y + "C" + (p[0] - 14 * z) + " " + (y + 11 * z) + " " + (p[0] + 14 * z) + " " + (y + 11 * z) + " " + (p[0] + 24 * z) + " " + y + "C" + (p[0] + 12 * z) + " " + (y + 5 * z) + " " + (p[0] - 12 * z) + " " + (y + 5 * z) + " " + (p[0] - 24 * z) + " " + y + "Z", "#ded6c4", 2.8); } }
      if (v > 0 && v < 1) { var m = mix2([p[0], p[1] - 44], h, v); scoin(c, m[0], m[1] - 50 * Math.sin(v * 3.14), 12, Math.cos(t * 5 + i)); }
    }); gdspark(c, t, 3.72, h[0], h[1] - 20, 40, 0.5);
  },
});
/* ---------- Restoring Decay ---------- */
var RD = [[1, -20, 34], [6, -24, -4], [15, -34, -14]], RT = [47, 42];
L.push({
  id: "undead-restoring-decay", n: "Restoring Decay", k: 1, T: 4.8, hit: 2.9, b: [214, 40, 232, 174], foes: [1, 6, 15], ter: { rotland: [1, 6, 15] }, bare: [4, 5, 13, 14],
  w: "Your neighbour's land is already dead. Dark roots reach out from under it and pump something golden through the ground to you. In front of your capital a dead tree drinks it, turns green and bears gold coins. They fall and roll home.",
  cast: [CAP],
  at: function () { return [F(0, 0, 0)]; },
  P: function (i) { var a = cp(RD[i][0], 6 - 2 * i, i === 2 ? -4 : 4), e = pgcp(RT[0], RT[1]), P = [], k; for (k = 0; k <= 12; k++) { var u = k / 12, m = mix2(a, e, u); P.push([m[0] + Math.sin(u * 9 + i) * 7 * Math.sin(u * 3.14), m[1] + (i - 1) * 26 * Math.sin(u * 3.14)]); } return P; },
  bk: function (c, t) {
    dim(c, this, t, 0.1, 4.1, 0.26); var e = pgcp(RT[0], RT[1]), z = 1 - up(t, 4.05, 4.6), i, me = this; c.save(); c.globalAlpha *= z; for (i = 0; i < 3; i++) { if (!chsp(RD[i][0])) continue; var P = me.P(i); if (cgame()) pgrot(c, t, P[0][0], P[0][1], 54, up(t, 0.05 + 0.12 * i, 0.7 + 0.12 * i), { w: 2, a: 1, s: i }); var u = up(t, 0.2 + 0.12 * i, 1.25 + 0.12 * i); if (u <= 0) continue; var Q = bdcut(P, u); KIT.trail(c, Q, BA.o, 17); KIT.trail(c, Q, "#40382a", 12); KIT.trail(c, Q, "#5c5138", 5); for (var j = 0; j < 4; j++) { var v = (t - 1.3 - 0.12 * i - j * 0.42) / 1; if (v <= 0 || v >= 1) continue; var n = v * 12, k = Math.floor(n), p = mix2(P[k], P[Math.min(12, k + 1)], n - k); fglow(c, p[0], p[1], 34, "255,210,90", 0.9); eoval(c, p[0], p[1], 9.5, 8, BA.o); eoval(c, p[0], p[1], 7.4, 6, "#ffd65a"); } } pgrot(c, t, e[0], e[1] + 2, 48, up(t, 0.1, 1), { b: 0, s: 7 }); c.restore();
    var l = up(t, 2.1, 3.1), cu = S(t, 2.8, 3.6); pgtree(c, e[0], e[1] + 2, 1.05 * (0.9 + 0.1 * l) * (0.4 + 0.6 * z), up(t, 0.3, 1.1) * z, l, t > 2.8 && t < 3.55 ? 6 : 0, t, { cu: cu });
  },
  fx: function (c, t) { var e = pgcp(RT[0], RT[1]), h = cp(0, 0, -10); if (t >= 3.55) PGN.forEach(function (q, i) { var T = 3.55 + 0.06 * i, v = S(t, T, T + 0.32), r = up(t, T + 0.34, T + 0.85), x = e[0] + q[0] * 1.05, y0 = e[1] + q[1] * 1.05, y1 = e[1] + 8 + (i % 3) * 7; if (r >= 1) return; var p = mix2([x, y0 + (y1 - y0) * v * v], [h[0] + 10, h[1] + 8], r); scoin(c, p[0], p[1] - 10 * Math.sin(r * 3.14), 9.5 * (1 - 0.4 * r), r > 0 ? Math.cos(r * 12) : 1); }); gdspark(c, t, 4.2, h[0], h[1] - 34, 40, 0.5); },
});
/* ---------- Mounting dread ---------- */
var MD = [66, 34];
L.push({
  id: "undead-mounting-dread", n: "Mounting dread", k: 1, T: 4.6, hit: 2, b: [212, 40, 208, 156], bare: [4, 5, 13, 1, 6, 14],
  w: "Behind your pile of cards the ground goes rotten and bulges. A black card pushes slowly out of the earth, with a dead tree on it: Wither. It rises higher and higher, then lies down on top of your pile. Two cards slide out from under it and come to you.",
  cast: [CAP],
  at: function () { return [F(0, 0, 0)]; },
  bk: function (c, t) {
    var p = pgcp(MD[0], MD[1]), z = 1 - up(t, 4, 4.5), a = up(t, 0.05, 0.35) * z, g = pgcp(MD[0], MD[1] - 21), r = up(t, 0.8, 2), d = up(t, 2.45, 2.95); dim(c, this, t, 0.1, 3.9, 0.32); pgrot(c, t, g[0], g[1], 76, up(t, 0.2, 1), { w: 3, a: z, s: 9 });
    if (d <= 0 && r > 0) { fglow(c, g[0], g[1] - 60 * r, 120 * r, "150,210,90", 0.5 * r); c.save(); pgcut(c, g[0], g[1]); pgcard(c, g[0], g[1] + 62 - 136 * r + 2 * Math.sin(t * 2), 2.05, 3 * Math.sin(t * 5) * (1 - r), "tree"); c.restore(); }
    pgmound(c, g[0], g[1] + 1, 56, up(t, 0.55, 1.2) * z);
    for (var i = 0; i < 4 && a > 0; i++) pgcard(c, p[0], p[1] + 22 - 7 * i, 1.5, 0, "back", { fl: 1, a: a });
    if (d > 0 && z > 0) { var y0 = g[1] - 74, y = y0 + (p[1] - 8 - y0) * d; pgcard(c, g[0] + (p[0] - g[0]) * d, y - 24 * Math.sin(d * 3.14), 2.05 - 0.45 * d, 0, "tree", { fl: d, a: z }); }
  },
  fx: function (c, t) { var p = pgcp(MD[0], MD[1]), h = cp(0, 0, -24); cdust(c, t, 2.9, p[0], p[1] + 18, 6, 50, 0.5); [-1, 1].forEach(function (s, i) { var T = 3.05 + 0.18 * i, u = up(t, T, T + 0.45), v = up(t, T + 0.65, T + 1.05); if (u <= 0 || v >= 1) return; var q = mix2([p[0], p[1] + 14], [p[0] - 38 + 66 * i, p[1] + 34], u); q = mix2(q, h, v); pgcard(c, q[0], q[1] - 26 * Math.sin(v * 3.14), 1.5 * (1 - 0.6 * v), s * 5 * u, u < 0.5 ? "back" : i ? "drop" : "shroom", { fl: 1 - u, s: Math.cos(u * 3.14), a: 1 - S(v, 0.8, 1), glow: 0.7 * u * (1 - v) }); }); gdspark(c, t, 4.15, h[0], h[1] - 12, 38, 0.4); },
});
/* ---------- Decay ---------- */
L.push({
  id: "undead-decay", n: "Decay", k: 2, T: 4.4, hit: 2.2, b: [218, 44, 200, 150], bare: [4, 5, 13, 1, 6, 14],
  sg: function (c) { var p = pgcp(58, 38); this.bk(c, this.T); skull(c, 99, 0, p[0], p[1] - 100, 0.6); },
  w: "In the rotten ground in front of your capital lies a black seed, and it beats like a heart. It swells, tears down the middle, and now two seeds beat side by side. They wait there for the next Wither, and a skull of mist watches over them.",
  cast: [CAP],
  at: function () { return [F(0, 0, 0)]; },
  seed: function (c, x, y, z, b, cr) { if (z <= 0.03) return; c.save(); c.translate(x, y); c.scale(z * (1 + 0.1 * b), z * (1 - 0.05 * b)); fglow(c, 0, -16, 54, "170,240,90", 0.25 + 0.55 * b); eoval(c, 0, 4, 24, 7, "rgba(12,12,8,.5)"); sfil(c, "M0-46C16-36 24-22 23-10C22 2 12 7 0 7C-12 7-22 2-23-10C-24-22-16-36 0-46Z", "#26241b", 3.6); sfil(c, "M4-40C15-31 21-20 20-10C19 0 11 4 3 5C12-8 13-24 4-40Z", "#14130e", 0); [[[-2, -38], [-9, -22], [-5, -8], [-10, 3]], [[6, -30], [4, -16], [11, -6]], [[-14, -20], [-9, -22]]].forEach(function (P) { KIT.trail(c, P, mapMix("#5d7a2c", "#d8ff8a", b), 3.4); }); if (cr > 0) { var P = [[-3, -46], [4, -34], [-4, -22], [4, -8], [-2, 7]]; KIT.trail(c, bdcut(P, cr), "#efffc4", 6); } c.restore(); },
  beat: function (t) { var v = (t * 1.15) % 1; return Math.max(0, Math.sin(v * 9.4)) * (v < 0.67 ? 1 : 0) * (v < 0.34 ? 1 : 0.6); },
  bk: function (c, t) { var p = pgcp(58, 38), a = up(t, 3, 3.6), me = this, s = up(t, 2.1, 2.7), g = up(t, 0.7, 1.4), cr = S(t, 1.6, 2.08), b = t >= this.T ? 0.55 : me.beat(t), q = 28 * s; dim(c, this, t, 0.1, 3.6, 0.3); skull(c, t, 2.7, p[0], p[1] - 100, 1.02); pgrot(c, t, p[0], p[1] + 2, 84, up(t, 0.1, 1), { w: 4, s: 4 }); if (s <= 0) me.seed(c, p[0], p[1] + 2 + 14 * (1 - g), 1.3 * g * (1 + 0.16 * cr), b, cr); else [-1, 1].forEach(function (k) { me.seed(c, p[0] + k * q, p[1] + 2 - 14 * Math.sin(s * 3.14), 0.86 + 0.24 * s, t >= me.T ? 0.55 : me.beat(t + (k > 0 ? 0.1 : 0)), 0); }); },
  fx: function (c, t) { var p = pgcp(58, 38); KIT.burst(c, t, 2.1, p[0], p[1] - 20, ["#d8ff8a", "#5d7a2c"], 9, 74, 0.6, 7); KIT.ring(c, t, 2.1, p[0], p[1] + 2, 104, "#b3cf8a", 0.7, 7); },
});
/* ---------- Touch of death ---------- */
L.push({
  id: "undead-touch-of-death", n: "Touch of death", k: 1, T: 4.6, hit: 2.35, b: [320, 206, 160, 120], bare: [40, 39, 28, 27, 41, 26],
  w: "A strong Fighter stands guard. A skull of mist sinks down over it without a sound, opens its jaw and breathes in. The life leaves the Fighter as a thin stream of warm light. The skull floats away, and a grey figure is left that can hardly hold itself up.",
  cast: [["pgfighter", "e", "m"], ["fighter", "e", "m", NR]],
  sk: function (t) { var d = up(t, 0.3, 1.4), g = up(t, 3.1, 4.4), p = cp(40, 0, 12); return [p[0] + 16 + 30 * (1 - d) * Math.sin(t * 2) + 74 * g, p[1] - 176 - 60 * (1 - d) + 40 * d - 150 * g * g, d, g]; },
  at: function (t) { var s = up(t, 1.8, 3), b = abump(t, 1.6, 2, 2.7, 3.2), d = up(t, 2.5, 3.4); return two(40, 0, 12, -1, { y: -1 * Math.sin(t * 2.2) - 4 * b, r: 3 * d, k: { "k-rider": [-10 * b + 20 * d, -3, -14, 2 * d, 5 * d], "k-lance": [42 * d, 24, -16, 2 * d, 9 * d], "k-hd": [16 * d, 0, 0] } }, s); },
  bk: function (c, t) { var p = cp(40, 0, 12); pgrot(c, t, p[0], p[1] + 2, 88, up(t, 0.1, 1.1), { w: 4, a: 1 - up(t, 3.8, 4.4), s: 6 }); dim(c, this, t, 0.1, 3.7, 0.32); },
  fx: function (c, t) {
    var k = this.sk(t), o = abump(t, 1.4, 1.75, 2.8, 3.15), p = cp(40, 0, 12), i, m = [k[0] - 2, k[1] + 28]; if (k[2] <= 0) return; if (o > 0) for (i = 0; i < 9; i++) { var v = ((t - 1.6) * 1.1 + i / 9) % 1; if (t < 1.6 || t > 3.05) break; var a = mix2([p[0] + 2 + Math.sin(i * 2) * 12, p[1] - 34], m, v); a[0] += Math.sin(v * 6 + i) * 9 * (1 - v); fglow(c, a[0], a[1], 24, "255,226,150", 0.95 * Math.sin(v * 3.14)); eoval(c, a[0], a[1], 6.6 * Math.sin(v * 3.14) + 1, 6.6 * Math.sin(v * 3.14) + 1, "#fff3c4"); }
    pgskull(c, k[0], k[1], 0.98, k[2], t, { op: o * 1.25, a: 0.95 * (1 - S(k[3], 0.5, 1)), r: 6 * k[3], eye: o > 0.3 ? "#fff0b0" : "" });
  },
});
/* ---------- Pandemic ---------- */
var PD = [[27, [[-9, -10], [13, 0], [-7, 10]], 1.15], [28, [[-11, -4], [12, -8], [4, 11]], 1.95], [41, [[-14, -8], [10, -12], [-2, 6]], 2.75]], PO = [[-13, -8], [9, -1], [-10, 11]];
L.push({
  id: "undead-pandemic", n: "Pandemic", k: 1, T: 4.8, hit: 3.1, b: [340, 208, 192, 144], bare: [40, 27, 28, 41, 17, 29, 39],
  w: "The rot creeps out from under your units to the enemies beside them. One of them goes green and starts to cough, and it falls. The mist jumps on to the next group, and to the next. In each of them one goes down, and the others step back.",
  cast: PO.map(function () { return ["foot", "o", "s"]; }).concat([].concat.apply([], PD.map(function () { return [["pgfoot", "e", "s"], ["foot", "e", "s", NR], ["foot", "e", "s"], ["foot", "e", "s"]]; }))),
  at: function (t) { var R = PO.map(function (q, i) { return F(40, q[0], q[1], 1, idle(t, i)); }); PD.forEach(function (g) { var T = g[2], s = up(t, T, T + 0.3), v = t - T - 0.95, a = g[1][0]; R = R.concat(two(g[0], a[0], a[1], -1, v > 0 ? abfall(v) : mrg(idle(t, g[0]), pgcough(t - T - 0.2)), s, { r: 1 - S(v, 0.5, 1) })); [1, 2].forEach(function (i) { var b = abump(t, T + 0.85, T + 1.05, 4, 4.5); R.push(F(g[0], g[1][i][0] + 4 * b, g[1][i][1], -1, mrg(idle(t, i + g[0]), { r: -7 * b, k: { "k-shield": [10 * b, -20, 11, 8 * b, -8 * b] } }))); }); }); return R; },
  bk: function (c, t) { var p = cp(40), z = 1 - up(t, 3.9, 4.6); dim(c, this, t, 0.1, 3.9, 0.24); pgrot(c, t, p[0], p[1] + 2, 92, up(t, 0.1, 1), { w: 2, a: z, s: 8 }); PD.forEach(function (g, i) { if (!chsp(g[0])) return; var q = cp(g[0], g[1][0][0], g[1][0][1]); pgrot(c, t, q[0] + 6, q[1] + 1, 52, up(t, g[2] - 0.15, g[2] + 0.6), { a: z, s: i * 3, b: 0 }); }); },
  fx: function (c, t) {
    var W = [cp(40, 8, 0)].concat(PD.map(function (g) { return cp(g[0], g[1][0][0], g[1][0][1]); })); PD.forEach(function (g, i) { if (!chsp(g[0])) return; var T = g[2], a = W[i], b = W[i + 1], u = S(t, T - 0.5, T), Q = [], j; if (t > T - 0.5 && t < T + 0.25) { for (j = 0; j < 7; j++) { var v = Math.max(0, Math.min(1, u * 1.25 - j * 0.05)), m = mix2(a, b, KIT.ez(v)); Q.push([m[0] + Math.sin(j * 2 + t * 5) * 5, m[1] - 14 - 40 * Math.sin(v * 3.14) + Math.cos(j * 2) * 5, (15 - j * 1.3) * Math.min(1, u * 5) * (1 - S(t, T, T + 0.25))]); } pgmist(c, Q, 0.92); }
      var k = abump(t, T, T + 0.3, T + 1, T + 1.5); if (k > 0) { pgband(c, t, b[0], b[1], 25, k, 0.8 * k, 1, null, 10); pgflies(c, t, b[0] + 2, b[1] - 44, 24, 10, 3, k); } cdust(c, t, T + 1.35, b[0], b[1], 4, 26, 0.5); });
  },
});
CARDS.undead = { n: "Plague", style: "dead", home: "dead", vibe: "The sickness itself. Nobody leads it: the ground goes rotten, and out of it creep mist and decay, slow, patient and quiet. When an effect lasts, a skull of mist floats still behind the group.", list: L };
})();
