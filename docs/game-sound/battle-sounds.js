/* ===== Around the fight: dice, battle start and end, retreat ===== (times in real seconds)
   dice-<sides> = real dice on a wooden table: v0 = one die, v1 = two or three, v2 = a handful, v3 = a whole box; they lie still after 0.75 s, the same as in the battle window */
(function () {
var D = SDECK.units.cards, g = gs;
/* one die: jumps that come closer and closer; z = how heavy (d4 light, d20 heavy) */
function die(t0, T, z, v, s) { var o = [], r = sdRand(s * 77 + 5), t = t0, d = (T * (0.26 + 0.1 * r())), i = 0; while (t < t0 + T - 0.02 && i < 9) { var u = (t - t0) / T, k = v * (1 - 0.62 * u) * (0.8 + 0.4 * r()); o.push([t, "tap", 0.5 * k, { r: (1.75 - 0.75 * z) * (0.93 + 0.14 * r()), l: 0.09 }], [t, "wood", 0.34 * k * (0.5 + z), { r: (1.35 - 0.5 * z) * (0.95 + 0.1 * r()), l: 0.12 }]); if (!i) o.push([t, "thump", 0.3 * k * z, { r: 1.1, l: 0.16 }]); t += d; d *= 0.66; i++; } o.push([t0 + T, "tap", 0.36 * v, { r: 1.5 - 0.6 * z, l: 0.09 }]); return o; }
[4, 6, 8, 10, 12, 20].forEach(function (q, j) {
  var z = 0.3 + 0.14 * j, E = [1, 3, 7, 13].map(function (n, k) { var L = []; for (var i = 0; i < n; i++) L.push(die(0.02 + 0.03 * ((i * 7) % 5), 0.5 + 0.045 * ((i * 3) % 5), z, 1 / Math.pow(n, 0.36), i + 20 * j + 3 * k)); return { T: 0.95, h: 0.75, in: k ? [[0.01, "~bones", 0.14 * k, { l: 0.18, r: 1.7 }]] : [], hit: [L] }; });
  E.slice(1).forEach(function (x, i) { E[0]["v" + (i + 1)] = x; }); D["dice-" + q] = E[0];
});
/* a die that hits: short, bright; v1 to v3 = two, three, four and more, one after another */
var ring = function (n) { var o = []; for (var i = 0; i < n; i++) o.push([0.02 + i * 0.07, "bell", 0.5 - 0.05 * i, { n: [[1568, 1760, 2093, 2349][i]], l: 0.34 }], [0.02 + i * 0.07, "ping", 0.2, { r: 1.5 + 0.1 * i, l: 0.16 }]); return { T: 0.4 + 0.07 * n, h: 0.02, hit: [o] }; };
D["dice-hit"] = Object.assign(ring(1), { v1: ring(2), v2: ring(3), v3: ring(4) });
D["dice-miss"] = { T: 0.4, h: 0.02, hit: [[0.02, "wood", 0.5, { r: 0.55, l: 0.16 }], [0.02, "thump", 0.3, { r: 0.9, l: 0.16 }]] };
D["battle-open"] = { T: 1.5, h: 0.02, hit: [[0.02, "drum", 1, { n: 58, l: 0.9 }], [0.02, "slam", 0.35, { r: 0.9 }]], act: [[0.3, "drum", 0.7, { n: 64, l: 0.6 }], [0.45, "drum", 0.9, { n: 58, l: 0.8 }], [0.1, "metal", 0.3, { r: 1.5, l: 0.6 }], [0.2, "metal", 0.25, { r: 1.2, l: 0.5 }]], end: [[0.5, "horn", 0.3, { n: 147, l: 0.8 }], [0.5, "horn", 0.24, { n: 220, l: 0.8 }]] };
D["battle-big"] = { T: 2.4, h: 0.02, hit: [[0.02, "drum", 1, { n: 50, l: 1.1 }], [0.02, "gong", 0.5, { r: 0.7 }], [0.02, "slam", 0.5, { r: 0.75 }]], act: [[0.4, "drum", 0.8, { n: 60 }], [0.58, "drum", 0.8, { n: 60 }], [0.76, "drum", 1, { n: 50, l: 1 }], [0.1, "~metal", 0.24, { l: 1.2, r: 1.3 }], g.steps(0.2, 1, 8, 0.7, 1.4)], end: [[0.8, "horn", 0.4, { n: 147, l: 0.4 }], [1.15, "horn", 0.5, { n: 220, l: 1.1 }], [1.15, "horn", 0.4, { n: 294, l: 1.1 }], [1.2, "choir", 0.24, { l: 1, n: [147, 220, 294] }]] };
D["battle-round"] = { T: 0.8, h: 0.02, hit: [[0.02, "drum", 0.7, { n: 62, l: 0.6 }], [0.2, "drum", 0.5, { n: 70, l: 0.4 }]] };
D["battle-menu"] = { T: 0.9, h: 0.02, hit: [[0.02, "horn", 0.34, { n: 196, l: 0.24 }], [0.24, "horn", 0.4, { n: 262, l: 0.5 }]] };
D["battle-won"] = { T: 1.8, h: 0.32, in: [[0.02, "horn", 0.34, { n: 262, l: 0.16 }], [0.17, "horn", 0.34, { n: 330, l: 0.16 }]], hit: [[0.32, "horn", 0.5, { n: 392, l: 0.9 }], [0.32, "horn", 0.34, { n: 523, l: 0.9 }], [0.32, "drum", 0.8, { n: 65 }], [0.32, "cym", 0.14, { l: 1 }]], end: [[0.45, "grunt", 0.3, { n: [170, 230], l: 0.45, o: 1 }], [0.48, "grunt", 0.26, { n: [210, 280], l: 0.42, o: 1 }], [0.5, "grunt", 0.26, { n: [140, 190], l: 0.48, o: 1 }], [0.55, "metal", 0.24, { r: 1.5, l: 0.6 }]] };
D["battle-lost"] = { T: 1.8, h: 0.05, hit: [[0.05, "drum", 0.8, { n: 46, l: 1 }], [0.05, "horn", 0.34, { n: 196, l: 0.5 }]], end: [[0.5, "horn", 0.34, { n: 156, l: 0.9 }], [0.5, "horn", 0.24, { n: 117, l: 0.9 }], [0.7, "drum", 0.5, { n: 42, l: 0.9 }], [0.8, "cloth", 0.3, { r: 0.6 }]] };
D["battle-none"] = { T: 1.2, h: 0.05, hit: [[0.05, "drum", 0.7, { n: 50, l: 0.9 }], [0.1, "~wind", 0.9, { l: 1, r: 0.8 }]], end: [[0.5, "ping", 0.2, { r: 0.8 }]] };
D["retreat-go"] = { T: 1.5, h: 0.1, in: [[0.02, "horn", 0.3, { n: 294, l: 0.14 }], [0.16, "horn", 0.3, { n: 294, l: 0.14 }]], hit: [[0.3, "horn", 0.36, { n: 220, l: 0.5 }]], act: [g.steps(0.2, 1.25, 14, 0.9, 0.9), g.steps(0.28, 1.2, 11, 0.6, 1.1), [0.2, "~metal", 0.14, { l: 1, r: 1.3 }]] };
D["retreat-no"] = { T: 1.1, h: 0.05, hit: [[0.05, "clang", 0.6, { r: 0.8 }], [0.05, "drum", 0.7, { n: 52, l: 0.7 }]], end: [[0.15, "horn", 0.34, { n: [165], l: 0.6 }], [0.1, "grunt", 0.24, { n: [170, 120], l: 0.25, o: 0.4 }]] };
})();
