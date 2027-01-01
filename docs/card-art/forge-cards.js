/* ===== Forge: a machine does the work. The ground cracks open, the great press rises round its glowing anvil, works and sinks back ===== */
(function () {
var S = KIT.seg, up = fseg, L = [], CAP = ["cap1", "o", "c", { nr: 1 }], NR = { nr: 1 }, ZM = AZ.m, Z = 0.82;
var F = function (n, x, y, f, Q, X) { var p = cp(n, x, y); return abf(p[0], p[1], f, Q || {}, X); }, dim = function (c, C, t, A, B, a) { aqdim(c, C.B, a * up(t, A, A + 0.6) * (1 - up(t, B, B + 0.5)), "34,16,10"); };
var mrg = function (a, b) { return Object.assign({}, a, b, { k: Object.assign({}, a.k || {}, b.k || {}) }); }, idle = function (t, i) { return { y: -0.8 * Math.sin(t * 2.4 + i * 2) }; }, kn = function (t, T) { var v = t - T; return v < 0 || v > 0.35 ? {} : { sy: 1 - 0.13 * Math.sin((v / 0.35) * 3.14), sx: 1 + 0.07 * Math.sin((v / 0.35) * 3.14) }; };
/* where a piece sits on a standing figure */
var on = function (f, n, D) { if (D && cgame()) { var z = AZ[D[1]], q = mfdx(D, n); return [f.x + z * f.f * (q[0] + q[2] * MFO[n][0]), f.y + z * (q[1] + q[2] * MFO[n][1] - 42)]; } return [f.x + ZM * MFO[n][0], f.y + ZM * (MFO[n][1] - 42)]; };
/* a piece on a figure: on the page the figure itself wears it and this is only its heat, in the game it is drawn on the real unit */
var wear = function (D, c, F, n, pal, o, heat, a) { if (!cgame()) return mfon(c, F, ZM, n, pal, o, heat, a); mfput(c, F, D || ["foot", "s"], n, pal, o, heat * a); };
var sgWear = function (L, pal, o) { return function (c, t) { var D = this.usz || ["foot", "s"], f = this.at(this.T)[0]; L.forEach(function (n) { mfput(c, f, D, n, pal, o || CARDS.forge.own, 0); }); }; };
/* the machine with its blows H; returns how far it is up */
var mach = function (c, t, p, z, A, B, H, X) { return mfopen(c, t, A, B, p[0], p[1], z, Object.assign({ h: mfham(t, H), sh: mfshake(t, H) }, X)); };
var blows = function (c, t, p, z, H) { H.forEach(function (T) { mfblow(c, t, T, p[0], p[1] - 36 * z, z); mfsparks(c, t, T, p[0], p[1] - 36 * z, z); }); };
/* in the game two units of one group step out of it for the scene */
var two = function (t, C, f) { f.P = Object.assign({}, f.P, { o: S(t, 0.05, 0.35) * (1 - S(t, C.T - 0.35, C.T - 0.05)) }); return f; };
/* a piece that travels on a chain from A until T, hot */
var piece = function (c, t, A, T, n, pal, o, p0, p1, h, yb, heat) { var u = S(t, A, T); if (t < A || t >= T) return; var q = mfway(u, p0, p1, h), w = 4 * Math.sin(t * 7) * S(u, 0.2, 0.5) * (1 - S(u, 0.7, 0.95)); mfhang(c, q[0] + w, q[1] - ZM * 18, yb, 1); mfat(c, q[0] + w, q[1], ZM, n, pal, o, heat === undefined ? 1 : heat, w); };
/* flash when a piece locks */
var lock = function (c, t, T, x, y, z) { mfblow(c, t, T, x, y, z || 0.45); mfsteam(c, t, T, x, y + 8, 36, 0.7); };
/* figures that take over from one another: list of [id index is the place], from times */
var stage = function (t, f, TT, i) { return Object.assign({}, f, { h: cgame() ? 0 : t < TT[i] || (TT[i + 1] !== undefined && t >= TT[i + 1]) ? 1 : 0 }); };
/* a card that flies to the capital from A to B */
var home = function (c, t, A, B, p, z, k, X) { var u = up(t, A, B), h = cp(0, 0, -16), x = p[0] + (h[0] - p[0]) * u, y = p[1] + (h[1] - p[1]) * u - ((X || {}).arc === undefined ? 60 : X.arc) * Math.sin(u * 3.14); if (u < 1) mfcard(c, x, y, z * (1 - 0.6 * u), -14 * Math.sin(u * 3.14), k, X); var v = S(t, B - 0.05, B + 0.4); if (v > 0 && v < 1) fglow(c, h[0], h[1], 90, "255,190,90", 0.8 * (1 - v)); };
var MB = [-14, 0], UB = [15, 14], B1 = [254, 92, 128, 96], TH = [0, 1.5];
/* ---------- Masterwork Plate ---------- */
var PT = [-1, 1.7, 2.25, 2.8];
L.push({
  sg: sgWear(["breast", "shoulders", "helm"], "steel"),
  id: "forge-masterwork-plate", n: "Masterwork Plate", k: 2, T: 4.9, hit: 2.8, b: B1, own: [5], bare: [4, 5, 6, 13, 14],
  w: "The ground cracks open and glows, and a huge iron press rises round its burning anvil. The hammer falls, and glowing plates swing over on chains: breast, shoulders, helmet. They lock round your unit one by one, steam hisses, and there it stands in thick shining armour.",
  cast: [["foot", "o", "m"], ["mfp1", "o", "m"], ["mfp2", "o", "m"], ["mfp3", "o", "m"]],
  at: function (t) { var P = idle(t, 0); PT.slice(1).forEach(function (T) { P = mrg(P, kn(t, T)); }); if (t > 3.2) P = mrg(P, craise("foot", abump(t, 3.2, 3.6, 4, 4.4), t)); return PT.map(function (q, i) { return stage(t, F(5, UB[0], UB[1], 1, P), PT, i); }); },
  bk: function (c, t) { var p = cp(5, MB[0], MB[1]); dim(c, this, t, 0, 3.7, 0.24); mach(c, t, p, Z, 0.05, 3.7, [1.15, 1.7, 2.25]); mfarm(c, p[0], p[1], Z, up(t, 0.85, 1.2) * (1 - up(t, 3.2, 3.55)), 104, 1); },
  fx: function (c, t) { var p = cp(5, MB[0], MB[1]), A = this.at(t), yb = p[1] - 112 * Z, o = CARDS.forge.own, C = this; blows(c, t, p, Z, [1.15, 1.7, 2.25]); ["breast", "shoulders", "helm"].forEach(function (n, i) { var T = PT[i + 1], q = on(A[0], n, C.usz); piece(c, t, T - 0.62, T, n, "steel", o, [p[0], p[1] - 46 * Z], q, yb + 44, yb); if (t >= T) wear(C.usz, c, A[3], n, "steel", o, 1, 1 - S(t, T + 0.1, T + 0.9)); lock(c, t, T, q[0], q[1]); }); var g = S(t, 3.25, 3.9); if (g > 0 && g < 1) KIT.ring(c, t, 3.25, A[0].x, A[0].y - 30, 70, "#ffffff", 0.6, 7); },
});
/* ---------- Berserker Greaves ---------- */
var GT = [-1, 1.65, 2.15];
L.push({
  sg: sgWear(["bootl", "bootr"], "iron"),
  id: "forge-berserker-greaves", n: "Berserker Greaves", k: 2, T: 5, hit: 2.15, b: B1, own: [5], bare: [4, 5, 6, 13, 14],
  w: "The press rises out of the cracked ground. Two red-hot iron boots with pistons and spikes come over on a chain and snap shut round your unit's legs. They start to stamp by themselves, steam shoots out at the back, and the unit snorts with rage and can hardly be held.",
  cast: [["foot", "o", "m"], ["mfg1", "o", "m"], ["mfg2", "o", "m"]],
  at: function (t) { var P = idle(t, 0), a = up(t, 2.35, 2.6) * (1 - up(t, 4.4, 4.8)), s = Math.sin((t - 2.35) * 15), j = Math.sin(t * 60) * 1.4 * a, d = abump(t, 3.5, 3.65, 3.9, 4.2); [1.65, 2.15].forEach(function (T) { P = mrg(P, kn(t, T)); }); P = mrg(P, { x: j + 13 * d, r: 5 * a + 7 * d, y: -Math.abs(s) * 2.5 * a, k: { "k-ll": [s > 0 ? -16 * s * a : 0, -7, 24, 0, Math.min(0, -s) * 11 * a], "k-lr": [s < 0 ? 16 * s * a : 0, 8, 24, 0, Math.min(0, s) * 11 * a], "k-spear": [18 * a + 4 * s * a, 28, 6] } }); return GT.map(function (q, i) { return stage(t, F(5, UB[0], UB[1], 1, P), GT, i); }); },
  bk: function (c, t) { var p = cp(5, MB[0], MB[1]); dim(c, this, t, 0, 3.7, 0.24); mach(c, t, p, Z, 0.05, 3.9, [1.1, 1.6]); mfarm(c, p[0], p[1], Z, up(t, 0.85, 1.2) * (1 - up(t, 2.6, 2.95)), 104, 1); var A = this.at(t)[2], a = up(t, 2.4, 2.7) * (1 - up(t, 4.3, 4.7)); if (a > 0) { fglow(c, A.x, A.y - 34, 74, "255,70,30", 0.55 * a); for (var i = 0; i < 6; i++) mfsteam(c, t, 2.4 + i * 0.36, A.x - 24, A.y - 8, 26, 0.7, -34); } },
  fx: function (c, t) { var p = cp(5, MB[0], MB[1]), A = this.at(t), yb = p[1] - 112 * Z, D = this.usz; blows(c, t, p, Z, [1.1, 1.6]); ["bootl", "bootr"].forEach(function (n, i) { var T = GT[i + 1], q = on(A[0], n, D); piece(c, t, T - 0.62, T, n, "iron", null, [p[0], p[1] - 46 * Z], q, yb + 44, yb); if (t >= T) wear(D, c, A[2], n, "iron", null, 1, 1 - S(t, 3.6, 4.7)); lock(c, t, T, q[0], q[1], 0.4); }); [2.75, 3.35, 3.95].forEach(function (T) { mfsteam(c, t, T, A[2].x + 16, A[2].y - 40, 13, 0.5, 20); }); [2.45, 2.87, 3.29, 3.71, 4.13].forEach(function (T, i) { mfdust(c, t, T, A[2].x + (i % 2 ? 8 : -8), A[2].y, 4, 34, 0.45); }); },
});
/* ---------- War Standard ---------- */
var FR = [[-9, 26, 1], [40, 12, -1]];
L.push({
  sg: sgWear(["pole"], "steel"),
  id: "forge-war-standard", n: "War Standard", k: 2, T: 5.1, hit: 2.4, b: [246, 78, 152, 114], own: [5, 13, 14], bare: [4, 5, 6, 13, 14],
  w: "Three heavy blows shake the ground. The press lifts a tall iron standard out of its fire, still glowing, and swings it over to your unit, which takes it on its back. A cloth in your colour drops down, and everyone round it raises their weapons.",
  cast: [["foot", "o", "m"], ["mfb", "o", "m"], ["foot", "o", "m"], ["foot", "o", "m"]],
  at: function (t) { var P = mrg(idle(t, 0), kn(t, 2.4)), u = up(t, 2.65, 3), w = 0.05 * Math.sin((t - 3) * 9) * (1 - S(t, 3, 4)), c = up(t, 3.1, 3.5) * (1 - up(t, 4.4, 4.9)); if (t > 3) P = mrg(P, craise("foot", c, t)); var Q = mrg(P, { k: { "k-cl": [0, -16, -82, 0, 0, 1, 1, undefined, 0.04 + 0.96 * u + w * u] } }), f = F(5, UB[0], UB[1], 1, P); if (cgame()) return [0, 1, 1, 1].map(function (h) { return Object.assign({}, f, { h: h }); }); return [Object.assign({}, f, { h: t >= 2.4 ? 1 : 0 }), Object.assign({}, f, { P: Q, h: t < 2.4 ? 1 : 0 })].concat(FR.map(function (q, i) { return F(5, q[0], q[1], q[2], mrg(idle(t, i + 1), craise("foot", up(t, 3.2 + i * 0.1, 3.5 + i * 0.1) * (1 - up(t, 4.4, 4.9)), t + i))); })); },
  bk: function (c, t) { var p = cp(5, MB[0], MB[1]), A = this.at(t), yb = p[1] - 112 * Z; dim(c, this, t, 0, 3.8, 0.24); mach(c, t, p, Z, 0.05, 3.8, [1.0, 1.35, 1.7]); mfarm(c, p[0], p[1], Z, up(t, 0.85, 1.2) * (1 - up(t, 3.2, 3.55)), 104, 1); if (t > 1.7 && t < 2.4) { var u = S(t, 1.7, 2.4), a = [p[0], p[1] - 40 * Z], b = on(A[0], "pole", this.usz), e = KIT.ez(u), x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e - 26 * Math.sin(u * 3.14); mfchain(c, [x, yb - 6], [x, y - ZM * 80]); mfat(c, x, y, ZM * (0.75 + 0.25 * e), "pole", "steel", null, 1, 14 * (1 - e)); } if (cgame() && t >= 2.4) mfput(c, A[0], this.usz || ["foot", "s"], "pole", "steel", null, 1 - S(t, 2.5, 3.3), Math.max(0.04, up(t, 2.65, 3))); var k = up(t, 3.1, 3.5) * (1 - up(t, 4.3, 4.9)); if (k > 0) fglow(c, A[0].x - 10, A[0].y - 90, 92, "255,180,90", 0.6 * k); },
  fx: function (c, t) { var p = cp(5, MB[0], MB[1]), A = this.at(t); blows(c, t, p, Z, [1.0, 1.35, 1.7]); if (t >= 2.4 && !cgame()) { mfon(c, A[1], ZM, "pole", "steel", null, 1, 1 - S(t, 2.5, 3.3)); } lock(c, t, 2.4, A[0].x - 10, A[0].y - 26, 0.5); mfdust(c, t, 2.4, A[0].x, A[0].y, 6, 50, 0.6); },
});
/* ---------- Champion's Crown ---------- */
var KT = [-1, 3.05];
L.push({
  sg: sgWear(["crown"], "gold", "#d8443c"),
  id: "forge-champion-s-crown", n: "Champion's Crown", k: 2, T: 5.2, hit: 3.05, b: B1, own: [5], bare: [4, 5, 6, 13, 14],
  w: "Liquid gold runs down a channel into a mould on the anvil. One mighty blow, the mould breaks apart, and a glowing crown lies in it. A chain lowers it onto your unit's head. The unit straightens up: a champion, and gold rolls to its feet.",
  cast: [["foot", "o", "m"], ["mfk", "o", "m"]],
  at: function (t) { var P = mrg(idle(t, 0), kn(t, 3.05)), g = abump(t, 3.4, 3.8, 4.3, 4.8); P = mrg(P, { sy: (P.sy || 1) * (1 + 0.09 * g), sx: (P.sx || 1) * (1 + 0.05 * g) }); if (g > 0) P = mrg(P, { k: craise("foot", g, t).k }); return KT.map(function (q, i) { return stage(t, F(5, UB[0], UB[1], 1, P), KT, i); }); },
  bk: function (c, t) { var p = cp(5, MB[0], MB[1]), m = up(t, 0.75, 1) , y = p[1] - 37 * Z; dim(c, this, t, 0, 3.8, 0.24); mach(c, t, p, Z, 0.05, 3.85, [2.05]); mfarm(c, p[0], p[1], Z, up(t, 1.9, 2.25) * (1 - up(t, 3.3, 3.65)), 104, 1);
    if (t > 0.8 && t < 2.05) { var g = up(t, 1.05, 1.7), W = [[-108, -78], [-74, -74], [-46, -56], [-6, -46]].map(function (q) { return [p[0] + q[0] * Z, p[1] + q[1] * Z]; }), a = up(t, 0.8, 1.05) * (1 - up(t, 1.85, 2.05)), n = Math.round(12 * g), Q = []; c.save(); c.globalAlpha *= a; KIT.trail(c, W, BA.o, 17); KIT.trail(c, W, MF.d, 11); for (var i = 0; i <= n; i++) Q.push(mupath(W, i / 12)); if (n > 0) { KIT.trail(c, Q, "#ffb52e", 8); KIT.trail(c, Q, "#fff0b0", 3); } c.restore(); }
    if (t > 0.8 && t < 2.6) { var b = up(t, 2.05, 2.5), v = up(t, 1.2, 1.9), a2 = m * (1 - S(t, 2.3, 2.6)); [-1, 1].forEach(function (s) { c.save(); c.globalAlpha *= a2; c.translate(p[0] + s * 30 * b, y + 26 * b * b); c.rotate(s * b); c.scale(s * Z, Z); sfil(c, "M0-32H22V0H0Z", "#6d5a50", 3); sfil(c, "M0-24L5-14L11-25L13-7H0Z", mapMix("#241d26", "#ffc23e", v), 2); c.restore(); }); } },
  fx: function (c, t) { var p = cp(5, MB[0], MB[1]), A = this.at(t), yb = p[1] - 112 * Z, q = on(A[0], "crown", this.usz), e = A[1]; mfblow(c, t, 2.05, p[0], p[1] - 42 * Z, Z, 1.25); mfsparks(c, t, 2.05, p[0], p[1] - 40 * Z, Z); if (t > 2.05 && t < 2.4) mfat(c, p[0], p[1] - 48 * Z, ZM, "crown", "gold", "#d8443c", 1); piece(c, t, 2.4, 3.05, "crown", "gold", "#d8443c", [p[0], p[1] - 48 * Z], q, yb + 44, yb); if (t >= 3.05) wear(this.usz, c, e, "crown", "gold", "#d8443c", 1, 1 - S(t, 3.2, 3.9)); lock(c, t, 3.05, q[0], q[1], 0.4); var k = up(t, 3.3, 3.6) * (1 - up(t, 4.5, 5)); if (k > 0) { fglow(c, q[0], q[1], 70, "255,215,110", 0.7 * k); [[-1, 0], [1, 0.12]].forEach(function (r) { var u = S(t, 3.35 + r[1], 3.95 + r[1]), h = Math.abs(Math.cos(u * 4.7)) * (1 - u); if (u > 0) { c.save(); c.globalAlpha *= 1 - S(t, 4.6, 5); scoin(c, e.x + r[0] * (14 + 26 * u), e.y + 2 - 46 * h, 9.5, u < 1 ? Math.cos(u * 12) : 1); c.restore(); } }); } },
});
/* ---------- Tempering ---------- */
var TG = [[-14, -3], [14, 1], [-1, 13]];
L.push({
  sg: function (c) { var m = cp(14, 0, 23); mfmark(c, m[0], m[1], 0.5, 1, 0); },
  id: "forge-tempering", n: "Tempering", k: 1, T: 5.3, hit: 2.2, b: [244, 98, 186, 139.5], own: [5, 14, 13], bare: [4, 5, 6, 13, 14, 15],
  w: "The press rises. A Treasure card drops onto the anvil, one blow presses it flat, the next one crushes it to glowing sparks. They fly over into your group's weapons and shields, which glow orange and cool down with a hiss. The smith's mark stays in the ground in front of them.",
  cast: TG.map(function () { return ["foot", "o", "m"]; }),
  at: function (t) { return TG.map(function (q, i) { return F(14, q[0], q[1], 1, mrg(mrg(idle(t, i), kn(t, 2.75 + i * 0.12)), craise("foot", up(t, 2.8, 3.1) * (1 - up(t, 3.9, 4.4)), t + i))); }); },
  bk: function (c, t) { var p = cp(5, -8, 1), k = up(t, 3.3, 3.9); dim(c, this, t, 0, 3.7, 0.24); mach(c, t, p, 0.88, 0.05, 3.8, [1.6, 2.2]); var m = cp(14, 0, 23); mfmark(c, m[0], m[1], 0.62, k, t); },
  fx: function (c, t) {
    var p = cp(5, -8, 1), z = 0.88, y = p[1] - 37 * z, A = this.at(t); var d = S(t, 0.95, 1.35); if (t > 0.95 && t < 2.2) { var f = t < 1.6 ? 0 : 1; mfcard(c, p[0] + 34 * (1 - d), f ? y - 5 : y - 22 - 150 * (1 - d * d), 0.92, 30 * (1 - d), "sword", { fl: f ? 1.25 : 0, hot: f ? 1 : 0, glow: 0.5 }); } blows(c, t, p, z, [1.6, 2.2]);
    A.forEach(function (a, i) { [0, 1].forEach(function (j) { var T = 2.24 + i * 0.1 + j * 0.06, u = S(t, T, T + 0.5), e = j ? abp(a, ZM, "k-shield", -20, 11) : abp(a, ZM, "k-spear", 28, -50), P = [[p[0], y], [(p[0] + e[0]) / 2 + 20 * j, Math.min(y, e[1]) - 54 - 16 * i], e], h = up(t, T + 0.45, T + 0.6) * (1 - S(t, 3.3, 4.2)); if (u > 0 && u < 1) { var Q = [], n; for (n = 0; n < 6; n++) { var v = Math.max(0, u - n * 0.045), w = 1 - v; Q.push([w * w * P[0][0] + 2 * w * v * P[1][0] + v * v * P[2][0], w * w * P[0][1] + 2 * w * v * P[1][1] + v * v * P[2][1]]); } KIT.trail(c, Q, MF.h, 8); KIT.trail(c, Q.slice(0, 3), "#fff0c0", 5); fglow(c, Q[0][0], Q[0][1], 24, "255,190,90", 1); } if (h > 0) { fglow(c, e[0], e[1], j ? 32 : 28, "255,140,50", 0.9 * h); c.save(); c.globalAlpha *= h; if (j) { c.beginPath(); c.ellipse(e[0], e[1], 12.5 * ZM, 12.5 * ZM, 0, 0, 6.283); c.strokeStyle = "#ffb45a"; c.lineWidth = 5; c.stroke(); } else { var b = abp(a, ZM, "k-spear", 28, -30); KIT.trail(c, [[e[0], e[1] - 6], b], "#ffd27a", 6.5); } c.restore(); } }); mfsteam(c, t, 3.2 + i * 0.12, a.x + 6, a.y - 34, 34, 0.9); });
  },
});
/* ---------- Salvage ---------- */
var BC = [230, 62, 172, 129], SC = [[-50, 36, 2, 0.62], [-26, 44, 0, 0.8], [38, 42, 1, 0.98], [-46, 20, 3, 1.16], [54, 24, 4, 1.34], [6, 48, 1, 1.5]];
L.push({
  id: "forge-salvage", n: "Salvage", k: 1, T: 5, hit: 2.9, b: BC, own: [0, 4, 5, 13, 14], bare: [4, 5, 6, 13, 14, 15],
  w: "All round the press old scrap breaks out of the ground: broken swords, dented helmets, wheels and gears. It tumbles into the machine, which chews on it, shakes, smokes and hammers. Then one clean, shining Treasure card slides out and flies to your capital.",
  cast: [CAP], at: function () { return [F(0, 0, 0, 1)]; },
  bk: function (c, t) { var p = cp(5, 0, 4), j = abump(t, 0.9, 1.3, 2.7, 2.9); dim(c, this, t, 0, 3.9, 0.24); mach(c, t, p, 0.98, 0.05, 3.9, [1.3, 1.7, 2.1, 2.5], { g: t * 1.2 + 9 * S(t, 1.1, 2.9), sh: mfshake(t, [1.3, 1.7, 2.1, 2.5]) + 2.4 * Math.sin(t * 66) * j, sm: 1 }); mfsmoke(c, p[0], p[1] - 126, t + 0.2, j, 1.3); },
  fx: function (c, t) {
    var p = cp(5, 0, 4), z = 0.98; SC.forEach(function (q, i) { var s = cp(5, q[0], q[1]), u = S(t, q[3], q[3] + 0.62), v = S(t, q[3] - 0.18, q[3]); mfdust(c, t, q[3] - 0.12, s[0], s[1], 5, 40, 0.5); if (v <= 0 || u >= 1) return; var e = [p[0], p[1] - 44 * z], x = s[0] + (e[0] - s[0]) * u, y = s[1] + (e[1] - s[1]) * u - 96 * Math.sin(u * 3.14) + 14 * (1 - v); mfscrap(c, x, y, (1.15 - 0.45 * u) * v, u * 7 * (q[0] < 0 ? 1 : -1), q[2]); }); blows(c, t, p, z, [1.3, 1.7, 2.1, 2.5]);
    var o = up(t, 2.75, 3.15), a = [p[0] + 78 * o, p[1] - 40 * z + 10 * o]; if (t > 2.75) { if (t < 3.6) mfcard(c, a[0], a[1], 0.5 + 0.75 * o, 8 * o, "gem", { hot: 1 - S(t, 2.95, 3.3), glow: 0.8 }); else home(c, t, 3.6, 4.3, a, 1.25, "gem", { glow: 0.8 }); mfsteam(c, t, 2.8, p[0] + 44, p[1] - 30, 40, 0.8, 30); }
  },
});
/* ---------- Commission ---------- */
L.push({
  id: "forge-commission", n: "Commission", k: 1, T: 4.9, hit: 2.6, b: BC, own: [0, 4, 5, 13, 14], bare: [4, 5, 6, 13, 14, 15],
  w: "Your capital sends out a blueprint. It slides into a slot of the machine, the gears spin faster and faster, and the great hammer falls three times. On the other side the finished Equip card comes out, still glowing, and flies home to you.",
  cast: [CAP], at: function () { return [F(0, 0, 0, 1)]; },
  bk: function (c, t) { var p = cp(5, 0, 4); dim(c, this, t, 0, 3.8, 0.24); if (t < 1.55) { var u = up(t, 0.3, 1.15), h = cp(0, 6, -20), s = [p[0] - 96, p[1] - 44], x = h[0] + (s[0] - h[0]) * u, y = h[1] + (s[1] - h[1]) * u - 26 * Math.sin(u * 3.14), v = up(t, 1.2, 1.5); if (t > 0.3) mfcard(c, x + 74 * v, y, 1.15 * Math.min(1, 0.4 + u), -8 * (1 - u), "blue", { glow: 0.4, gc: "120,180,255" }); } mach(c, t, p, 0.98, 0.05, 3.8, [1.8, 2.2, 2.6], { g: t * 1.2 + 12 * S(t, 1.4, 2.8) }); },
  fx: function (c, t) { var p = cp(5, 0, 4), z = 0.98; mfsteam(c, t, 1.5, p[0] - 48, p[1] - 30, 34, 0.7, -20); blows(c, t, p, z, [1.8, 2.2, 2.6]); var o = up(t, 2.7, 3.1), a = [p[0] + 80 * o, p[1] - 40 * z + 8 * o]; if (t > 2.7) { if (t < 3.55) mfcard(c, a[0], a[1], 0.5 + 0.8 * o, 6 * o, "plate", { hot: 1 - S(t, 2.95, 3.4), glow: 0.8 }); else home(c, t, 3.55, 4.25, a, 1.3, "plate", { glow: 0.8 }); mfsteam(c, t, 2.75, p[0] + 44, p[1] - 30, 40, 0.8, 30); } },
});
/* ---------- Refit ---------- */
var RA = [-1, 1.25, 1.55, 1.85], RB = [-1, 2.45, 2.85, 3.25], B2 = [242, 90, 152, 114];
L.push({
  id: "forge-refit", n: "Refit", k: 1, T: 5, hit: 3.25, b: B2, own: [4, 5, 13, 14], bare: [4, 5, 6, 13, 14, 15],
  w: "The press rises between two of your units. Hooks on chains loosen the armour from the first one, piece by piece, and swing it over the machine to the other one. There every piece is bolted on with a short, hard blow. The first unit stretches: much lighter.",
  cast: ["mfp3", "mfp2", "mfp1", "foot", "foot", "mfp1", "mfp2", "mfp3"].map(function (q) { return [q, "o", "m"]; }),
  at: function (t) { var P = mrg(idle(t, 0), { sy: 1 + 0.05 * abump(t, 1.95, 2.2, 2.4, 2.7) }), Q = idle(t, 1); RB.slice(1).forEach(function (T) { Q = mrg(Q, kn(t, T)); }); if (t > 3.6) Q = mrg(Q, craise("foot", abump(t, 3.6, 3.9, 4.3, 4.7), t)); var R = RA.map(function (q, i) { return stage(t, F(5, -34, 15, 1, P), RA, i); }).concat(RB.map(function (q, i) { return stage(t, F(5, 34, 15, 1, Q), RB, i); })); return cgame() ? (this.SB ? [R[0], Object.assign({}, R[4], F(this.SB, 0, 12, 1, R[4].P))] : [two(t, this, R[0]), two(t, this, R[4])]) : R; },
  PL: ["helm", "shoulders", "breast"], PP: "steel", PC: 0, M: function () { var a = cp(5, 0, -1), b = this.SB && cp(this.SB, 0, -1); return b ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : a; },
  bk: function (c, t) { var p = this.M(), a = up(t, 0.75, 1.05) * (1 - up(t, 3.5, 3.85)); dim(c, this, t, 0, 3.8, 0.24); mach(c, t, p, Z, 0, 3.9, RB.slice(1)); mfarm(c, p[0], p[1], Z, a, 104, 1); mfarm(c, p[0], p[1], Z, a, 104, -1); },
  fx: function (c, t) {
    var p = this.M(), A = this.at(t), yb = p[1] - 112 * Z, me = this, r = cgame() ? 1 : 4, o = this.PC || CARDS.forge.own; blows(c, t, p, Z, RB.slice(1));
    this.PL.forEach(function (n, i) { var T0 = RA[i + 1], T1 = RB[3 - i], a = on(A[0], n, me.usz), b = on(A[r], n, me.DB), h = yb + 42 + 6 * i, hx = p[0] - 40 + 24 * i, q; c.save(); c.globalAlpha *= A[0].P.o === undefined ? 1 : A[0].P.o; if (cgame() && t < T0) mfput(c, A[0], me.usz, n, me.PP, o, 0); if (cgame() && t > T1) mfput(c, A[r], me.DB, n, me.PP, o, 1 - S(t, T1, T1 + 0.8)); c.restore(); if (t < T0 - 0.35 || t > T1) { lock(c, t, T1, b[0], b[1], 0.42); return; } if (t < T0) { mfhang(c, a[0], a[1] - ZM * 18 - 60 * (1 - up(t, T0 - 0.35, T0)), yb, S(t, T0 - 0.35, T0 - 0.2)); return; } var u = S(t, T0, T0 + 0.45), v = S(t, T1 - 0.55, T1), e = KIT.ez(u); q = [a[0] + (hx - a[0]) * e, a[1] + (h - a[1]) * KIT.ez(Math.min(1, u * 1.5))]; if (v > 0) q = [hx + (b[0] - hx) * KIT.ez(Math.min(1, v * 1.5)), h + (b[1] - h) * Math.pow(S(v, 0.5, 1), 2)]; mfhang(c, q[0], q[1] - ZM * 18, yb, 1); mfat(c, q[0], q[1], ZM, n, me.PP, o, 0.35 * u, 3 * Math.sin(t * 8 + i)); });
    [1, 2, 3].forEach(function (i) { mfsteam(c, t, RA[i], A[0].x, A[0].y - 40, 30, 0.6); });
  },
});
/* ---------- Replica ---------- */
var CT = [-1, 4.0, 4.2, 4.4];
L.push({
  id: "forge-replica", n: "Replica", k: 1, T: 5.6, hit: 3.15, b: B2, own: [4, 5, 13, 14], bare: [4, 5, 6, 13, 14, 15],
  w: "Two iron halves close very gently round your unit in armour and take a mould of it. They swing onto the anvil, glowing metal runs in, and the hammer falls once. The mould breaks open, and a second set of armour, a little coppery, jumps onto the unit next to it.",
  cast: ["mfp3", "foot", "mfc1", "mfc2", "mfc3"].map(function (q) { return [q, "o", "m"]; }),
  at: function (t) { var Q = idle(t, 1); CT.slice(1).forEach(function (T) { Q = mrg(Q, kn(t, T)); }); Q = mrg(Q, craise("foot", abump(t, 4.6, 4.8, 5.1, 5.4), t)); var R = [F(5, -34, 15, 1, idle(t, 0))].concat(CT.map(function (q, i) { return stage(t, F(5, 34, 15, 1, Q), CT, i); })); return cgame() ? [two(t, this, R[0]), two(t, this, R[1])] : R; },
  PL: ["breast", "shoulders", "helm"], PP: "steel", PC: 0,
  bk: function (c, t) {
    var p = cp(5, 0, -1), a = up(t, 0.75, 1.05) * (1 - up(t, 2.2, 2.55)); dim(c, this, t, 0, 4.5, 0.24); mach(c, t, p, Z, 0, 4.5, [3.15]); mfarm(c, p[0], p[1], Z, a, 104, -1);
    if (t >= 2.35 && t < 3.6) { var h = up(t, 2.45, 3), b = up(t, 3.2, 3.6); mfmould(c, p[0], p[1] - 37 * Z, 0.44, 0 + 54 * b, h, 1 - S(t, 3.35, 3.6), 1.1 * b); }
  },
  fx: function (c, t) {
    var p = cp(5, 0, -1), A = this.at(t), a = A[0], yb = p[1] - 112 * Z, me = this, r = cgame() ? 1 : 4, o = this.PC || CARDS.forge.own, z = 0.86; if (cgame()) { c.save(); c.globalAlpha *= a.P.o === undefined ? 1 : a.P.o; this.PL.forEach(function (n) { mfput(c, a, me.usz, n, me.PP, o, 0); }); c.restore(); } if (t > 0.9 && t < 2.35) { var g = 1 - up(t, 1.05, 1.45) + 0.9 * abump(t, 1.62, 1.85, 1.95, 2.1), u = up(t, 1.85, 2.3), x = a.x + (p[0] - a.x) * u, y = a.y + 4 + (p[1] - 37 * Z - a.y - 4) * u - 30 * Math.sin(u * 3.14), k = z + (0.44 - z) * u; [-1, 1].forEach(function (s) { mfhang(c, x + s * (16 + 34 * g) * k, y - 84 * k, yb, S(t, 0.9, 1.05)); }); mfmould(c, x, y, k, 34 * g, 0, S(t, 0.9, 1.05)); }
    if (t > 2.4 && t < 3.0) mfdrip(c, p[0] - 1, p[1] - 106 * Z, p[1] - 70 * Z, S(t, 2.4, 2.55), S(t, 2.85, 3), 9); mfblow(c, t, 3.15, p[0], p[1] - 60 * Z, Z, 1.2); mfsparks(c, t, 3.15, p[0], p[1] - 50 * Z, Z);
    this.PL.forEach(function (n, i) { var T = CT[i + 1], b = on(A[1], n, me.DB), s = [p[0] + ZM * 0.7 * MFO[n][0], p[1] - 62 * Z + ZM * 0.8 * (MFO[n][1] - 6)], v = S(t, T - 0.5, T); if (t > 3.22 && t < T) { var e = KIT.ez(v); mfat(c, s[0] + (b[0] - s[0]) * e, s[1] + (b[1] - s[1]) * e - 56 * Math.sin(v * 3.14), ZM * (0.8 + 0.2 * e), n, "copper", o, 1 - 0.4 * e, 12 * Math.sin(v * 3.14)); } if (t >= T) wear(me.DB, c, A[r], n, "copper", o, 0.8, 1 - S(t, T + 0.1, T + 0.9)); lock(c, t, T, b[0], b[1], 0.4); });
  },
});
/* ---------- Reclaim ---------- */
L.push({
  id: "forge-reclaim", n: "Reclaim", k: 1, T: 4.9, hit: 2.75, b: BC, own: [0, 4, 5, 13, 14], bare: [4, 5, 6, 13, 14, 15],
  w: "Hooks on chains lift the armour off your unit, piece by piece, and lay it on the anvil. One mighty blow, and it is pressed flat into a glowing card, which flies back to your capital. The unit is left standing there in its normal clothes.",
  cast: [CAP].concat(["mfp3", "mfp2", "mfp1", "foot"].map(function (q) { return [q, "o", "m"]; })),
  at: function (t) { var P = mrg(idle(t, 0), { r: 5 * Math.sin((t - 2) * 7) * abump(t, 2, 2.1, 2.3, 2.7) }); return [F(0, 0, 0, 1)].concat(RA.map(function (q, i) { return stage(t, F(5, 26, 16, -1, P), RA, i); })); },
  PL: ["breast", "shoulders", "helm"], PP: "steel", PC: 0, PK: "plate",
  bk: function (c, t) { var p = cp(5, -8, 2); dim(c, this, t, 0, 3.7, 0.24); mach(c, t, p, 0.88, 0, 3.7, [2.75]); mfarm(c, p[0], p[1], 0.88, up(t, 0.75, 1.05) * (1 - up(t, 2.7, 3)), 106, 1); },
  fx: function (c, t) {
    var p = cp(5, -8, 2), z = 0.88, A = this.at(t), yb = p[1] - 112 * z, me = this, o = this.PC || CARDS.forge.own; if (t < 2.75) this.PL.forEach(function (n, j) { var i = me.PL.length - 1 - j, T0 = RA[i + 1], f = A[1], a = cgame() ? on(f, n, me.usz) : [f.x - ZM * MFO[n][0], f.y + ZM * (MFO[n][1] - 42)], b = [p[0], p[1] - 37 * z - 14 - 9 * i], u; if (cgame() && t < T0) mfput(c, f, me.usz, n, me.PP, o, 0); if (t < T0 - 0.35) return; if (t < T0) return mfhang(c, a[0], a[1] - ZM * 18 - 60 * (1 - up(t, T0 - 0.35, T0)), yb, S(t, T0 - 0.35, T0 - 0.2)); u = S(t, T0, T0 + 0.6); var q = mfway(u, a, b, yb + 44); if (u < 1) mfhang(c, q[0], q[1] - ZM * 18, yb, 1); mfat(c, q[0], q[1], ZM * (1 - 0.2 * u), n, me.PP, o, 0.7 * S(t, 2.3, 2.7), 10 * (i - 1) * u); });
    mfblow(c, t, 2.75, p[0], p[1] - 38 * z, z, 1.25); mfsparks(c, t, 2.75, p[0], p[1] - 38 * z, z); var o2 = up(t, 3.05, 3.4), a2 = [p[0], p[1] - 37 * z - 5 - 40 * o2]; if (t > 2.77) { if (t < 3.6) mfcard(c, a2[0], a2[1], 0.95 + 0.3 * o2, 0, this.PK, { fl: 1.25 * (1 - o2), hot: 1 - S(t, 3.1, 3.6), glow: 0.8 }); else home(c, t, 3.6, 4.3, a2, 1.25, this.PK, { glow: 0.8 }); }
    [1, 2, 3].forEach(function (i) { mfsteam(c, t, RA[i], A[1].x, A[1].y - 40, 30, 0.6); });
  },
});
/* ---------- Master's Order ---------- */
var OK = ["potion", "sword", "chest"];
L.push({
  id: "forge-master-s-order", n: "Master's Order", k: 1, T: 5.3, hit: 2, b: BC, own: [0, 4, 5, 13, 14], bare: [4, 5, 6, 13, 14, 15],
  w: "Gold flies from your capital into the fire of the forge, and the flames shoot up high. Three Treasure cards appear in them. Iron tongs reach in and pull one out, which flies home to you. The other two fade in the fire and stay where they were in the pile.",
  cast: [CAP], at: function () { return [F(0, 0, 0, 1)]; },
  bk: function (c, t) { var p = cp(5, 0, 6), z = 0.92; dim(c, this, t, 0, 4, 0.28); mach(c, t, p, z, 0.05, 4.1, [], { h: 1, fire: up(t, 0.8, 1.1) * (1 - up(t, 3.8, 4.2)) }); },
  fx: function (c, t) {
    var p = cp(5, 0, 6), z = 0.92, y = p[1] - 34 * z, h = cp(0, 6, -10), a = up(t, 1.35, 1.8) * (1 - up(t, 3.5, 4)), i; if (a > 0) { fglow(c, p[0], y - 60, 150, "255,140,50", 0.7 * a); mffire(c, p[0], y + 12, 84, 150, t, a); }
    [0, 1, 2, 3].forEach(function (i) { var u = S(t, 0.7 + i * 0.16, 1.3 + i * 0.16); if (u > 0 && u < 1) scoin(c, h[0] + (p[0] - h[0]) * u, h[1] + (y - h[1]) * u - 90 * Math.sin(u * 3.14), 11, Math.cos(u * 11 + i)); });
    for (i = 0; i < 3; i++) { if (i === 1) continue; var v = up(t, 1.75 + i * 0.14, 2.15 + i * 0.14), g = 1 - up(t, 3.3, 3.7); mfcard(c, p[0] + (i - 1) * 56, y - 58 - 10 * v + 3 * Math.sin(t * 4 + i), 0.5 + 0.7 * v, (i - 1) * 9, OK[i], { a: v * g, hot: 1 - v * 0.95, glow: 0.7 }); }
    var v = up(t, 1.89, 2.29), w = up(t, 2.95, 3.45), M = [p[0] + 0, y - 74 - 40 * w], T = up(t, 2.45, 2.85), D = up(t, 3.75, 3.95); if (t < 3.85) mfcard(c, M[0], M[1] + 3 * Math.sin(t * 4 + 1) * (1 - w), (0.5 + 0.7 * v) * (1 + 0.1 * w), 0, OK[1], { a: v, hot: 1 - v * 0.95, glow: 0.8 }); else home(c, t, 3.85, 4.6, M, 1.32, OK[1], { glow: 0.8, arc: 0 }); if (t > 2.45) mftongs(c, M[0], M[1] - 26 - 70 * (1 - T) - 60 * D, 1.15, T * (1 - D), 7 * (1 - up(t, 2.8, 2.95)) + 8 * D);
  },
});
/* ---------- the dungeon cards ---------- */
var DV = [368, 294, 156, 117], DU = [54, 53, 41, 66, 55], GB = [[-13, 5, 1], [13, 8, -1]], lit = function (c, t) { var p = cp(54, 0, -9), a = abump(t, 0.05, 0.4, 0.7, 1.2); if (a > 0) { fglow(c, p[0], p[1] - 20, 130, "255,190,90", 0.9 * a); KIT.ring(c, t, 0.15, p[0], p[1], 110, "#ffd27a", 0.8, 8); } };
/* ---------- Blunted Blades ---------- */
L.push({
  id: "forge-blunted-blades", n: "Blunted Blades", k: 1, T: 5, hit: 2.1, b: DV, bare: DU,
  w: "Every dungeon lights up for you. Beside the one you pick the ground cracks open and a huge grindstone rises out of the heat, spinning. It rolls right through the dungeon, sparks fly, and it grinds every blade and tooth round. The guardians look at what is left, puzzled.",
  cast: [["gskel", GNEU, "s"], ["mfskel", GNEU, "s"], ["ggoblin", GNEU, "s"], ["mfgob", GNEU, "s"]],
  at: function (t) { var o = []; GB.forEach(function (q, i) { var T = 1.95 + i * 0.42, j = abump(t, T - 0.22, T, T + 0.05, T + 0.3), h = Math.sin(t * 60) * 1.6 * abump(t, T - 0.1, T, T + 0.3, T + 0.5), l = up(t, 3.1 + i * 0.2, 3.4 + i * 0.2) * (1 - up(t, 4.4, 4.8)), P = mrg(idle(t, i), { x: h, y: -34 * j, r: 8 * j, k: { "k-head": [12 * l * (i ? 1 : 1), 0, -16], "k-arm": [-10 * l, 18, -9], "k-ar": [-12 * l, 11, -4], "k-ea": [14 * l, -8, -16] } }); var f = F(54, q[0], q[1], q[2], P); o.push(Object.assign({}, f, { h: t >= T ? 1 : 0 }), Object.assign({}, f, { h: t < T ? 1 : 0 })); }); return cgame() ? [Object.assign(o[0], { h: 0 }), Object.assign(o[2], { h: 0 })] : o; },
  bk: function (c, t) { ygate(c, 54, 0); dim(c, this, t, 0, 3.6, 0.22); lit(c, t); var p = cp(54, -44, 12); mfcrack(c, t, p[0], p[1], 62, up(t, 0.55, 0.9) * (1 - up(t, 2.2, 2.7))); },
  fx: function (c, t) {
    var a = cp(54, -44, 14), r = 36, u = up(t, 0.8, 1.35), v = S(t, 1.45, 3.05), e = v * v * (3 - 2 * v), x = a[0] + 218 * e, out = up(t, 2.9, 3.25), y = a[1] + 84 * (1 - u) + 84 * out; if (u > 0 && out < 1) { c.save(); c.beginPath(); c.rect(x - 200, y - 400, 400, 400 - (y - a[1]) + 6); c.clip(); var b = y - r, X = x - 34, Y = b - 34; KIT.trail(c, [[x, b], [X, Y]], BA.o, 15); KIT.trail(c, [[x, b], [X, Y]], MF.i, 9); mfsmoke(c, X - 12, Y - 34, t, 0.8, 0.8); sfil(c, "M" + (X - 18) + " " + (Y - 34) + "H" + (X - 6) + "V" + (Y - 8) + "H" + (X - 18) + "Z", MF.d, 3); sfil(c, "M" + (X - 24) + " " + (Y - 14) + "H" + (X + 16) + "L" + (X + 10) + " " + (Y + 14) + "H" + (X - 24) + "Z", MF.i, 3); mfgear(c, X - 5, Y + 1, 12, -t * 8, MF.b, 7); mfstone(c, x, y, r, 6 * u * u + (x - a[0]) / r + t * 5); c.restore(); if (v > 0 && v < 1) for (var i = 0; i < 6; i++) { var w = (t * 3 + i / 6) % 1, g = -2.6 - 0.22 * i; KIT.trail(c, [[x - r * 0.4 + Math.cos(g) * 70 * w, y - 4 + Math.sin(g) * 34 * w], [x - r * 0.4 + Math.cos(g) * (70 * w + 14), y - 4 + Math.sin(g) * (34 * w + 7)]], i % 2 ? MF.h : MF.hh, 5 * (1 - w) + 1.5); } }
    GB.forEach(function (q, i) { if (!chas(i)) return; var T = 1.95 + i * 0.42, s = cp(54, q[0], q[1]); mfblow(c, t, T, s[0] + 6 * q[2], s[1] - 40, 0.62); mfsparks(c, t, T, s[0] + 6 * q[2], s[1] - 40, 0.85); });
  },
});
/* ---------- Corrode ---------- */
var CG = [[-15, 5, 1, 0], [15, 7, -1, 1]];
L.push({
  id: "forge-corrode", n: "Corrode", k: 1, T: 5.1, hit: 2.7, b: [352, 282, 176, 132], bare: DU,
  w: "Every dungeon lights up for you. Above each guardian of the one you pick hangs an iron sign that shows what makes it special. The machine blows hot brown steam at them. The signs rust, crack, break in two and crash to the ground, and the guardians are nothing special any more.",
  cast: [["gskel", GNEU, "s"], ["gwolf", GNEU, "s"]],
  at: function (t) { return CG.map(function (q, i) { var T = 2.7 + i * 0.35, l = up(t, T + 0.25, T + 0.6), b = abump(t, T + 0.18, T + 0.26, T + 0.32, T + 0.6); return F(54, q[0], q[1], q[2], mrg(idle(t, i), { sy: 1 - 0.1 * b - 0.05 * l, sx: 1 + 0.05 * b, k: { "k-head": [13 * l, i ? 24 : 0, i ? -20 : -16, 0, 3 * l], "k-tail": [-26 * l, -38, 0], "k-arm": [16 * l, 18, -9], "k-shield": [-8 * l, -18, -9] } })); }); },
  bk: function (c, t) { ygate(c, 54, 0); dim(c, this, t, 0, 4, 0.22); lit(c, t); var p = cp(53, 4, 10); mach(c, t, p, 0.74, 0.3, 3.7, [], { h: 1, sh: Math.sin(t * 60) * 1.4 * abump(t, 1.3, 1.5, 2.4, 2.6) }); },
  fx: function (c, t) {
    var p = cp(53, 4, 10), i; for (i = 0; i < 6; i++) { var T = 1.3 + i * 0.2, u = S(t, T, T + 1.15); if (u <= 0 || u >= 1) continue; var x = p[0] + 40 + 170 * KIT.ez(u), y = p[1] - 50 - 30 * u + 10 * Math.sin(i * 2), r = 9 + 17 * u; pgmist(c, [[x, y, r], [x - r, y + 7, r * 0.8], [x - r * 1.9, y + 2, r * 0.6], [x + r * 0.7, y + 8, r * 0.7]], 0.85 * Math.min(1, u * 5) * (1 - S(u, 0.6, 1)), ["#3b2318", "#8a4f2c", "#b5713c", "#e0a05e"], 1); }
    CG.forEach(function (q, i) { if (!chas(i)) return; var e = cp(54, q[0], q[1]), T = 2.7 + i * 0.35, A = 0.75 + i * 0.12, d = S(t, A, A + 0.3), x = e[0] + (i ? 4 : -4), y = e[1] - 92 - 60 * (1 - d) * (1 - d), k = up(t, 1.6 + i * 0.2, 2.5 + i * 0.2), f = S(t, T, T + 0.55), br = f; if (d <= 0) return; if (t < T) [-15, 15].forEach(function (s) { c.save(); c.globalAlpha *= d; mfchain(c, [x + s, y - 62], [x + s, y - 20]); c.restore(); }); var sh = Math.sin(t * 50) * 1.6 * abump(t, T - 0.4, T - 0.1, T - 0.05, T); mfsign(c, x + sh, y + 74 * f * f, 0.95, q[3], k, br, d * (1 - S(t, T + 0.75, T + 1.15))); mfdust(c, t, T + 0.42, e[0], e[1] + 2, 6, 56, 0.6); });
  },
});
/* ---------- Delver's Anvil ---------- */
L.push({
  sg: function (c) { var m = cp(0, -30, 20); mfmark(c, m[0], m[1], 0.62, 1, 0); },
  id: "forge-delver-s-anvil", n: "Delver's Anvil", k: 1, T: 5.2, hit: 2.2, b: BC, own: [0, 4, 5, 13, 14], bare: [4, 5, 6, 13, 14, 15],
  w: "Beside your capital the ground opens and the press rises: it is here to stay. A chest from a dungeon comes flying and lands on the anvil. One mighty blow, and it is a piece of equipment. The machine sinks back, but the smith's mark keeps glowing in the ground for the rest of the game.",
  cast: [CAP], at: function () { return [F(0, 0, 0, 1)]; },
  bk: function (c, t) { var p = cp(5, -6, 6), z = 0.98; dim(c, this, t, 0, 3.8, 0.24); mfmark(c, p[0], p[1] + 8, 0.98, up(t, 4, 4.6), t); mach(c, t, p, z, 0.05, 3.7, [2.2]); },
  fx: function (c, t) { var p = cp(5, -6, 6), z = 0.98, y = p[1] - 36 * z, u = S(t, 1.1, 1.75); if (u > 0 && t < 2.2) aqchest(c, p[0] + 210 * (1 - u), y - 110 * (1 - u) * u * 2.6 - 60 * (1 - u), 0.86, 0); mfdust(c, t, 1.75, p[0], y, 5, 40, 0.5); mfblow(c, t, 2.2, p[0], y, z, 1.25); mfsparks(c, t, 2.2, p[0], y, z); var o = up(t, 2.5, 2.9), a = [p[0], y - 5 - 46 * o]; if (t > 2.22) { if (t < 3.3) mfcard(c, a[0], a[1], 0.95 + 0.4 * o, 0, "boots", { fl: 1.25 * (1 - o), hot: 1 - S(t, 2.55, 3.1), glow: 0.8 }); else home(c, t, 3.3, 4, a, 1.35, "boots", { glow: 0.8 }); } },
});
/* ---------- Prospector's Claim ---------- */
var VN = [[[-4, 6], [-24, 15], [-40, 10], [-60, 20]], [[4, 8], [6, 20], [-8, 29], [-4, 39]], [[8, 6], [26, 14], [40, 8], [60, 16]], [[10, 10], [24, 24], [34, 25], [46, 34]], [[-10, 10], [-24, 26], [-40, 28]], [[0, -14], [14, -26], [34, -25], [48, -34]], [[-6, -14], [-24, -24], [-36, -20], [-54, -30]]];
L.push({
  sg: function (c) { var m = cp(0, 34, 18); mfstake(c, m[0], m[1], 0.7, 1, 0); },
  id: "forge-prospector-s-claim", n: "Prospector's Claim", k: 1, T: 5.2, hit: 2.5, b: [360, 294, 168, 126], bare: DU,
  w: "Every dungeon lights up for you. The machine lets its great hammer crash down in front of the one you pick, and veins of gold light up in the ground all round it. A second blow, and they are twice as thick. Then an iron stake with your colour is driven in: this gold is yours.",
  cast: [], at: function () { return []; },
  bk: function (c, t) {
    var p = cp(53, 6, 4), z = 0.86, h = cp(54, 0, 14); dim(c, this, t, 0, 3.6, 0.22); lit(c, t); var g = up(t, 1.65, 2.25), w = 5 + 5.5 * up(t, 2.5, 2.75) + 2 * abump(t, 2.5, 2.6, 2.7, 3); if (g > 0) { VN.forEach(function (q) { fglow(c, cp(54, q[1][0], q[1][1])[0], cp(54, q[1][0], q[1][1])[1], 46, "255,200,80", 0.45 * g); }); [[BA.o, 5], ["#e0a226", 0], ["#ffe89a", -999]].forEach(function (k) { VN.forEach(function (q) { var P = q.map(function (e) { return cp(54, e[0], e[1]); }), Q = [], i; for (i = 0; i <= 9; i++) Q.push(mupath(P, (i / 9) * g)); KIT.trail(c, Q, k[0], k[1] === -999 ? w * 0.34 : w + k[1]); }); }); }
    if (g > 0.3) VN.forEach(function (q, i) { var j = 1 + (i % 2), v = up(g, j * 0.3, j * 0.3 + 0.3), e = cp(54, q[j][0], q[j][1]); mfnug(c, e[0], e[1], (5 + w * 0.95) * v, i); });
    ygate(c, 54, 0, mfshake(t, [1.6, 2.5])); mach(c, t, p, z, 0.3, 3.3, [], { h: 1 }); var a = up(t, 1.0, 1.35) * (1 - up(t, 2.9, 3.2)); mfarm(c, p[0], p[1], z, a, 104 + (h[0] - p[0]) / z - 100, 1);
  },
  fx: function (c, t) {
    var p = cp(53, 6, 4), z = 0.86, h = cp(54, 0, 14), yb = p[1] - 122 * z, H = mfham(t, [1.6, 2.5]), a = up(t, 1.2, 1.4) * (1 - up(t, 2.8, 3)), y = h[1] - 62 * H * a - (1 - a) * 90; if (a > 0) { c.save(); c.globalAlpha *= a; KIT.trail(c, [[h[0], yb], [h[0], y - 24]], BA.o, 17); KIT.trail(c, [[h[0], yb], [h[0], y - 24]], MF.l, 11); c.translate(h[0], y); sfil(c, "M-27-32H27L31-8L26 0H-26L-31-8Z", MF.i, 3.4); sfil(c, "M10-32H27L31-8L26 0H13Z", MF.d, 0); sfil(c, "M-26-6H26V0H-26Z", MF.l, 2.2); sfil(c, "M-19-26H-5V-20H-19Z", MF.l, 0); c.restore(); }
    [1.6, 2.5].forEach(function (T) { mfblow(c, t, T, h[0], h[1], 0.9, 1.15); mfsparks(c, t, T, h[0], h[1], 0.95); mfdust(c, t, T, h[0], h[1], 8, 90, 0.7); }); var s = cp(54, 27, 20); mfdust(c, t, 3.42, s[0], s[1], 6, 46, 0.6);
  },
  st: function (c, t) { var s = cp(54, 27, 20), u = S(t, 3.1, 3.4); mfstake(c, s[0], s[1], 0.86, u * u, t); },
});
CARDS.forge = { n: "Forge", style: "forge", home: "forge", vibe: "A machine does the work. The ground cracks open, a great iron press rises round its glowing anvil, gears turn, chains swing and the hammer crashes down in embers, smoke and steam. What it makes is really worn by your units.", list: L };
})();
