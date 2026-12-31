/* ===== Effects that stay on the map for a while, with height (for review, not in the game yet) =====
   More kinds of M.builds (see build-art.js), each with c = its space and o = colour of its owner:
   star {kind} = a star of the Nebula deck floating over a round plate; link {c: [spaces of a constellation], s: [spaces with its stars]};
   worm = one end of a Wormhole; burn = a burning space (nf = without the flames, for scenes that draw them alive); firewall {a, b} = Wall of Fire from space a to space b; burnt {c: [spaces]} = Scorched Earth;
   corrupt {c: [spaces]}, soon {c: [spaces that follow next turn]}, heart {hp, dead} = the god's corruption. The Root Bridge is a way: {k: "roots", c, last: 1 in its last turn}.
   effectGround paints what lies on the ground, effectItems adds what stands on it. Mitch's rule: few big pieces, solid lines. */
/* a round limb (root, tentacle) along points [x, y, radius]: outline, body, light from the upper left */
function limbDraw(c, P, col) {
  var pass = function (f, d, m, x) { c.fillStyle = f; c.beginPath(); P.forEach(function (p) { var r = Math.max(0.2, p[2] * m + d), X = p[0] + x * p[2]; c.moveTo(X + r, p[1] + x * p[2]); c.arc(X, p[1] + x * p[2], r, 0, 6.283); }); c.fill(); };
  pass(MAPINK, 1.3, 1, 0); pass(mapMix(col, "#17121c", 0.3), 0, 1, 0); pass(col, 0, 0.72, -0.24); pass(mapMix(col, "#ffffff", 0.22), 0, 0.26, -0.46);
}
/* from a to b with a bend, thick to thin */
function limbCurve(a, b, bend, w0, w1) { var o = [], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, n = Math.ceil(L / 0.9), i, t; for (i = 0; i <= n; i++) { t = i / n; o.push([a[0] + (b[0] - a[0]) * t + nx * bend * Math.sin(t * 3.14), a[1] + (b[1] - a[1]) * t + ny * bend * Math.sin(t * 3.14), w0 + (w1 - w0) * t]); } return o; }

/* Root Bridge: three thick roots twisted around each other in one arch over the water, holding on to the land with claws */
WAYS.roots = [
  function (c, K, o, W, w) {
    var n = K.length, H = 9, A = w.last ? ["#8c4a30", "#a4583a"] : ["#7d5532", "#96693d"], up = function (i) { return H * Math.pow(Math.sin((3.1416 * i) / (n - 1)), 0.6); }, i, j;
    c.save(); c.translate(3, 7); wayLine(c, K, 0, "rgba(8,26,44,.38)", 15); c.restore();
    /* roots that go down into the water */
    for (i = 14; i < n - 12; i += 19) { var p = K[i]; if (!W.sea(p[0], p[1])) continue; [-1, 1].forEach(function (s) { var x = p[0] - p[3] * 7 * s, y = p[1] + p[2] * 7 * s; c.beginPath(); c.ellipse(x + 1.6 * s, y + 5, 4.8, 2.2, 0, 0, 6.283); c.strokeStyle = "rgba(225,250,252,.75)"; c.lineWidth = 1.3; c.stroke(); limbDraw(c, limbCurve([x - 2 * s, y - up(i) + 2], [x + 1.6 * s, y + 4.6], 2 * s, 2.4, 1.6), A[0]); }); }
    [[0, 1], [n - 1, -1]].forEach(function (e) { var p = K[e[0]], q = Math.atan2(p[3], p[2]) + (e[1] > 0 ? 3.1416 : 0); [-0.95, 0, 0.95].forEach(function (d) { limbDraw(c, limbCurve([p[0], p[1]], [p[0] + Math.cos(q + d) * 13, p[1] + Math.sin(q + d) * 11], 3 * (d || 0.6), 3, 0.9), A[0]); }); });
    for (j = 0; j < 3; j++) { var P = []; for (i = 0; i < n; i++) { var z = (j - 1) * 4.4 + 2.3 * Math.sin(i / 8 + j * 2.1), k = K[i]; P.push([k[0] - k[3] * z, k[1] + k[2] * z - up(i), 3.1]); } limbDraw(c, P, A[j % 2]); }
    for (i = 12, j = 0; i < n - 8; i += 15, j++) { var s = j % 2 ? 1 : -1, k2 = K[i]; c.save(); c.translate(k2[0] - k2[3] * 7 * s, k2[1] + k2[2] * 7 * s - up(i)); c.rotate(Math.atan2(k2[2] * s, -k2[3] * s) + 0.5); MP(c, "M0 0C3-5.4 9-5 12.5 0C9 4 3 4.4 0 0Z", w.last ? "#e08a2c" : "#55a83c", 1.3); ML(c, "M2 0H9", w.last ? "#8f4a16" : "#2f6d25", 1.2); c.restore(); }
  },
];

/* ---- fire ---- */
IT.fire = { w: 7, h: 21, f: function (c, o, d, two) {
  c.fillStyle = two ? "rgba(150,110,255,.32)" : "rgba(255,150,40,.28)"; c.beginPath(); c.ellipse(0, 0, 11, 4.4, 0, 0, 6.283); c.fill();
  MP(c, "M-7-3C-9-9-4-11-4.4-17C-1-15.6 1-13 1.4-10.4C3-12 3.4-14.4 2.8-17.4C8-13 9-6.6 6.6-2.4C4 1.8-4.6 1.6-7-3Z", two ? "#4a30c4" : "#e8541c", 1.5); MP(c, "M-4.4-2.6C-5.4-6-2-8-2-11.4C1-9.6 1.6-7.6 2.4-6.6C3.2-7.4 3.6-8.6 3.6-9.6C6-6.6 5.6-3.4 4-1.6C1.8.4-3 .2-4.4-2.6Z", two ? "#9468ff" : "#ff9d2a", 0); MP(c, "M-2-1.8C-2.4-4 0-5 .2-7C2.4-5 3-3 1.8-1.4C.8-.2-1.2-.4-2-1.8Z", two ? "#f1e6ff" : "#ffe48a", 0);
} };
/* the violet fire of an Arcana wall */
IT.vfire = { w: 7, h: 21, f: function (c, o, d) { IT.fire.f(c, o, d, 1); } };
/* a piece of scorched stone at the foot of a Wall of Fire */
IT.firestone = { w: 7, h: 6, f: function (c, o, d) { boxDraw(c, [[-6, -3], [5, -3.6], [6.4, 2.4], [-5, 3]], 0, 3.6, o, "#4a4048"); } };
/* a burnt ruin: two broken walls with thickness, a charred beam, embers in the door */
IT.ruin = { w: 13, h: 17, f: function (c) {
  MS(c, 13); boxDraw(c, [[-10, -7], [8, -7], [8, -4], [-10, -4]], 0, 5, "#8a7a72", "#6b5c56");
  MP(c, "M-11 2V-12L-8-15.5L-5.6-11L-2.6-13.6L-.4-7.4V2Z", "#83736b", 1.5); MP(c, "M-.4-7.4L3-9.4V.4L-.4 2Z", "#5a4d49", 1.3); MP(c, "M5 2V-6L8.4-9.6L11.6-5.4V2Z", "#76675f", 1.5);
  MP(c, "M-7.4 2V-3.4A2.4 2.4 0 0 1-2.8-3.4V2Z", "#ff8a2a", 1.2); MT(c, "M-9.6-13L8.4-3", "#2e2624", 2);
} };

/* ---- the stars of the Nebula deck ---- */
var STARK = {
  red: function (c) { c.beginPath(); for (var i = 0; i < 20; i++) { var a = i * 0.314, r = i % 2 ? 8 : 11.4; c[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = "#ff8a3c"; c.fill(); c.strokeStyle = MAPINK; c.lineWidth = 1.5; c.stroke(); starBall(c, 7.4, "#e8483b"); },
  white: function (c) { MP(c, "M0-13L2.6-3.4L12 0L2.6 3.4L0 13L-2.6 3.4L-12 0L-2.6-3.4Z", "#dfe8ff", 1.5); starBall(c, 4.6, "#ffffff"); },
  brown: function (c) { starBall(c, 8.6, "#b07a44"); c.save(); c.beginPath(); c.arc(0, 0, 7.9, 0, 6.283); c.clip(); ML(c, "M-10-3Q0-.4 10-3M-10 3Q0 5.6 10 3", "#7d4f28", 2.4); c.restore(); },
  neutron: function (c) { MP(c, "M-2.6-2L0-16L2.6-2ZM-2.6 2L0 16L2.6 2Z", "#d5f7ff", 1.2); starBall(c, 5.6, "#6fdcff"); c.beginPath(); c.ellipse(0, 0, 11, 3.8, -0.35, 0.2, 2.94); c.strokeStyle = MAPINK; c.lineWidth = 4; c.stroke(); c.strokeStyle = "#9befff"; c.lineWidth = 1.8; c.stroke(); },
  nebula: function (c) { [[MAPINK, 1.5], ["#8b52d6", 0]].forEach(function (z) { c.fillStyle = z[0]; [[-6, 2, 6], [5, 3, 6.4], [0, -4, 7], [8, -2, 4], [-8, -3, 4]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2] + z[1], 0, 6.283); c.fill(); }); }); c.fillStyle = "#c58cff"; [[-4, -1, 4.6], [3, -4, 4.4], [5, 2, 3]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, 6.283); c.fill(); }); MP(c, "M0-5.4L1.4-1.4L5.4 0L1.4 1.4L0 5.4L-1.4 1.4L-5.4 0L-1.4-1.4Z", "#fff6ff", 0); },
  hole: function (c) { var r = function (a, b) { c.beginPath(); c.ellipse(0, 0, 13, 4.6, -0.3, a, b); [[MAPINK, 6.6], ["#ff9a4a", 4], ["#ffe08a", 1.6]].forEach(function (z) { c.strokeStyle = z[0]; c.lineWidth = z[1]; c.stroke(); }); }; r(3.14, 6.28); c.beginPath(); c.arc(0, 0, 7.4, 0, 6.283); c.fillStyle = "#0b0614"; c.fill(); c.strokeStyle = "#ffb86a"; c.lineWidth = 1.6; c.stroke(); r(0, 3.14); },
};
function starBall(c, r, f) { c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fillStyle = mapMix(f, "#17121c", 0.28); c.fill(); c.strokeStyle = MAPINK; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.arc(-r * 0.16, -r * 0.16, r * 0.76, 0, 6.283); c.fillStyle = f; c.fill(); c.beginPath(); c.arc(-r * 0.36, -r * 0.38, r * 0.3, 0, 6.283); c.fillStyle = "rgba(255,255,255,.75)"; c.fill(); }
var STARH = 19;
IT.star = { w: 11, h: 32, f: function (c, o, kind) {
  /* a round plate in the owner's colour, a beam of light, the star above */
  c.fillStyle = "rgba(20,14,30,.28)"; c.beginPath(); c.ellipse(1.6, 2.4, 11, 5, 0, 0, 6.283); c.fill(); towerDraw(c, 0, 0, 9, 2.6, o, -1);
  c.beginPath(); c.ellipse(0, -2.6, 5, 2.6, 0, 0, 6.283); c.fillStyle = "#fff6d8"; c.fill(); c.beginPath(); c.moveTo(-5, -2.6); c.lineTo(5, -2.6); c.lineTo(8, -STARH); c.lineTo(-8, -STARH); c.closePath(); c.fillStyle = "rgba(255,246,216,.4)"; c.fill();
  c.translate(0, -STARH - 3); STARK[kind](c);
} };
/* a Wormhole: a hole flat in the ground (no height, Mitch's wish), a ring in the owner's colour, a spiral turns down into the dark */
IT.worm = { w: 14, h: 9, f: function (c, o) {
  var e = function (x, y, f, w) { c.beginPath(); c.ellipse(0, 0, x, y, 0, 0, 6.283); c.fillStyle = f; c.fill(); if (w) { c.strokeStyle = MAPINK; c.lineWidth = w; c.stroke(); } };
  e(14.4, 8.8, o, 1.6); e(10.8, 6.4, "#1a0f33", 1.5); c.save(); c.clip(); e(9, 5.2, "#3a1f73"); c.beginPath(); for (var i = 0; i < 46; i++) { var a = i * 0.24, r = 1 - i / 48; c[i ? "lineTo" : "moveTo"](Math.cos(a) * 9.4 * r, Math.sin(a) * 5.4 * r); } c.strokeStyle = "#c58cff"; c.lineWidth = 2; c.stroke(); e(1.8, 1.2, "#fff6ff"); c.restore();
} };

/* where it lies in its space: beside the units if there is room, always inside the band of its owner */
function wormSpot(q) {
  var v = q.v, s = q.dir > 0 ? 1 : -1, far = function (x, y) { return v.every(function (a, i) { var b = v[(i + 1) % v.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return L < 0.01 || (s * ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]))) / L > 7; }); };
  return [[-13, -9], [13, -9], [-10, -7], [10, -7], [-10, 9], [10, 9], [-7, -5], [7, -5], [-4, -5], [4, -5]].map(function (o) { return [q.p[0] + o[0], q.p[1] + o[1]]; }).filter(function (o) { return far(o[0] - 12, o[1]) && far(o[0] + 12, o[1]) && far(o[0], o[1] - 7) && far(o[0], o[1] + 7); })[0] || [q.p[0], q.p[1] - 3];
}

/* ---- the god's corruption ---- */
var CORC = { top: "#1d1129", side: "#0c0712", glow: "#a45cff", hot: "#e0c0ff", root: "#3f2560" };
/* a big thorn that stands on corrupted land */
IT.corthorn = { w: 8, h: 17, f: function (c, o, k) { MS(c, 8); c.save(); if (k > 0.5) c.scale(-1, 1); MP(c, "M-7 1C-6-6-7-9-10-13C-4-11-1.6-7-1 1Z", CORC.root, 1.4); MP(c, "M-3 1C-2-8 0-13 6-18C5-10 7-5 5.4 1Z", mapMix(CORC.root, "#ffffff", 0.08), 1.5); ML(c, "M1-1C1-6 2-9 3.6-12", CORC.glow, 1.5); c.restore(); } };
/* a Heart: thick, alive, with glowing cracks; dead = grey stone */
IT.corheart = { w: 17, h: 34, f: function (c, o, dead) {
  var A = dead ? "#77717c" : "#5a3594", R = dead ? "#5a5560" : CORC.root;
  MS(c, 17); [[[-6, -4], [-21, 1], -4], [[6, -4], [21, 0], 4], [[-4, -3], [-11, 7], -2], [[4, -3], [12, 7], 2]].forEach(function (q) { limbDraw(c, limbCurve(q[0], q[1], q[2], 3.4, 0.9), R); });
  [[[-5, -24], [-8, -34], 2], [[5, -25], [11, -33], -2]].forEach(function (q) { limbDraw(c, limbCurve(q[0], q[1], q[2], 3.2, 2), R); });
  MP(c, "M0 0C-13-7-18-15-15.4-23C-13-30-4-30 0-23C4-30 13-30 15.4-23C18-15 13-7 0 0Z", mapMix(A, "#17121c", 0.3), 1.7); MP(c, "M-2-3C-12-9-15.6-16-13.4-22.4C-11-28-4-28-1-21C2-26.6 8-28 11-24C13-16 6-8-2-3Z", A, 0);
  ML(c, "M-11.4-20.4C-10.6-24-7.6-25.6-5-24.4", mapMix(A, "#ffffff", 0.45), 2.4); c.lineJoin = "round"; [[dead ? "#3d3843" : "#6b2fc0", 3.6], [dead ? "#565060" : CORC.hot, 1.6]].forEach(function (z) { ML(c, "M0-22L-3-16L3-11.6L-1.4-5M-11-15L-3-16M11-18L3-11.6", z[0], z[1]); });
} };
/* two big glowing cracks from the middle of a space to its corners */
function corCracks(c, q, n, w) {
  var V = q.v, i0 = Math.floor(mapRnd(n * 7) * V.length), d = "", G = [i0, i0 + Math.floor(V.length / 2)]; G.forEach(function (i, j) { var v = V[i % V.length], x = q.p[0], y = q.p[1], X = x + (v[0] - x) * 0.86, Y = y + (v[1] - y) * 0.86, b = 5 * (mapRnd(n + j) < 0.5 ? -1 : 1), L = Math.hypot(X - x, Y - y) || 1, nx = -(Y - y) / L, ny = (X - x) / L; d += "M" + x + " " + y; [0.3, 0.58, 1].forEach(function (t, k) { var o = k === 2 ? 0 : k ? -b : b; d += "L" + (x + (X - x) * t + nx * o) + " " + (y + (Y - y) * t + ny * o); }); });
  c.lineJoin = c.lineCap = "round"; ML(c, d, "#5a25a6", 4.4 * w); ML(c, d, CORC.glow, 2.4 * w); ML(c, d, CORC.hot, 1 * w);
}
/* ---- small effects of a turn or two: gas {c, o}, rot {c, o} (Miasma), fstorm {c: [spaces], o} (Firestorm), whisper {c: [spaces]} (Whispering Tide), hill {c} (King of the hill) ---- */
/* low clouds that creep around the units; the skull floats in the Miasma */
var GASC = { gas: ["#dcef86", "#a9c944", "#7d9a2a", "#33431a"], rot: ["#cdaedd", "#9068aa", "#634380", "#2a183c"] };
IT.gascloud = { w: 22, h: 18, f: function (c, o, d) {
  var K = GASC[d.k], B = d.b; [[MAPINK, 1.5, 0, 0], [K[2], 0, 0, 0], [K[1], -0.6, -0.6, -1.4]].forEach(function (z) { c.fillStyle = z[0]; c.beginPath(); B.forEach(function (b) { c.moveTo(b[0] + b[2], b[1]); c.arc(b[0] + z[2], b[1] + z[3], b[2] + z[1], 0, 6.283); }); c.fill(); });
  c.fillStyle = K[0]; c.beginPath(); B.forEach(function (b) { var r = b[2] * 0.42; c.moveTo(b[0], b[1]); c.arc(b[0] - b[2] * 0.3, b[1] - b[2] * 0.42, r, 0, 6.283); }); c.fill();
  if (d.k === "gas") [[-6, -13, 2.6], [5, -16, 3.4]].forEach(function (b) { if (d.s) MB(c, [[b[0], b[1]]], b[2], [K[1]], 1.3); }); else if (d.s) { c.save(); c.translate(0, -4); c.scale(0.85, 0.85); MP(c, "M-7.4-5C-9-16 9-16 7.4-5C7.4-2.6 5-2.4 4.6.6H-4.6C-5-2.4-7.4-2.6-7.4-5Z", "#f0e6f6", 1.6); MP(c, "M-5-6.4L-1-5L-2.6-2.4C-4.4-2-5.4-4.4-5-6.4ZM5-6.4L1-5L2.6-2.4C4.4-2 5.4-4.4 5-6.4Z", "#3a1f52", 0); ML(c, "M-1.6 0V-1.8M1.6 0V-1.8", MAPINK, 1.2); c.restore(); }
} };
/* a whirl of fire */
IT.firetwist = { w: 11, h: 29, f: function (c) {
  c.fillStyle = "rgba(255,150,40,.3)"; c.beginPath(); c.ellipse(0, 0, 13, 5, 0, 0, 6.283); c.fill();
  MP(c, "M-3 1C-9-2-7-7-4-8C-11-11-11-17-7-19C-13-22-11-28-4-27C2-31 13-28 10-21C14-19 11-13 6-12C10-9 7-4 4-3C5-1 3 2-3 1Z", "#e8541c", 1.7); MP(c, "M-2-1C-5-3-3-6 0-7C-6-10-6-14-3-16C-8-19-6-24-1-23C5-26 9-22 6-19C9-17 6-13 2-11C5-9 4-5 1.6-3.6C2-2 0-.4-2-1Z", "#ff9d2a", 0); ML(c, "M-4-20Q2-17 7-20M-3-13Q1-11 4-13M-1-7Q1-6 2.4-7", "#ffe48a", 2);
} };
/* dark eyes and wet tips of tentacles that come out of the ground */
IT.deepeyes = { w: 15, h: 13, f: function (c, o, k) {
  var e = function (x, y, r) { MP(c, "M" + (x - r) + " " + y + "Q" + x + " " + (y - r * 1.3) + " " + (x + r) + " " + y + "Q" + x + " " + (y + r * 1.3) + " " + (x - r) + " " + y + "Z", "#7ef0c4", 1.6); MP(c, "M" + x + " " + (y - r * 0.62) + "l" + r * 0.24 + " " + r * 0.62 + "l" + -r * 0.24 + " " + r * 0.62 + "l" + -r * 0.24 + " " + -r * 0.62 + "Z", "#06211c", 1); };
  c.save(); if (k > 0.5) c.scale(-1, 1); MP(c, "M-15 0C-15-9-7-13 0-11C8-14 16-9 15-1C11 5-10 6-15 0Z", "#0b2a26", 1.6); e(-5.6, -4, 5.4); e(6.6, -5.4, 4.4); c.restore();
} };
IT.wettip = { w: 9, h: 21, f: function (c, o, k) { c.save(); if (k > 0.5) c.scale(-1, 1); c.beginPath(); c.ellipse(0, 1, 10, 3.6, 0, 0, 6.283); c.fillStyle = "#0b2a26"; c.fill(); c.strokeStyle = MAPINK; c.lineWidth = 1.5; c.stroke(); var P = limbCurve([-2, 0], [1, -15], 5, 4.2, 2.4).concat(limbCurve([1, -15], [7, -18], 2.6, 2.4, 1.1)); limbDraw(c, P, "#1f7f6c"); [0.18, 0.4, 0.62].forEach(function (t) { var p = P[Math.floor(P.length * t)]; c.beginPath(); c.arc(p[0] + p[2] * 0.5, p[1], 1.25, 0, 6.283); c.fillStyle = "#b9f5dc"; c.fill(); }); c.restore(); } };
/* King of the hill: a crowned golden flag on a small mound */
IT.hillflag = { w: 14, h: 36, f: function (c) {
  MS(c, 13); MP(c, "M-13 1C-10-6-4-8 0-8C5-8 10-6 13 1Q0 4-13 1Z", "#a08b6a", 1.7); MP(c, "M0-8C5-8 10-6 13 1Q7 3 3 3C6-1 4-6 0-8Z", "#79664c", 0);
  MT(c, "M0-6V-34", "#8a5f36", 2.6); MP(c, "M1.4-32L17-29L13-23.6L17-18L1.4-15Z", "#ffcf3e", 1.8); MP(c, "M10-30.4L17-29L13-23.6L17-18L10-16.6Z", "#d99a1c", 0); MP(c, "M4-20.6V-27L6.4-24.4L8.4-28L10.4-24.4L12.6-27V-20.6Z", "#8f2f3c", 1.1); MB(c, [[0, -35.4]], 2.6, ["#fff0a8"], 1.4);
} };
/* "can be backstabbed": a curved dagger that points down, pieces [path, colour, line]; the game draws the same pieces over the map */
var DAGGER = [["M-4.4-20C-7-10-5 2 1.6 11C6.4 1 7-10 4-20Z", "#dfe6ec", 1.9], ["M.4-20C2-10 2-1 1.6 11C6.4 1 7-10 4-20Z", "#96a4b2", 0], ["M-10.4-23.4L10-24.6L10.4-20.4L-10-19Z", "#d99a1c", 1.7], ["M-3-23.8L-2.6-34H2.8L3-24.2Z", "#8f2f3c", 1.7], ["M-3.8-37A3.8 3.8 0 1 1 3.8-37A3.8 3.8 0 1 1-3.8-37Z", "#ffcf3e", 1.7]];
IT.dagger = { w: 11, h: 42, f: function (c) { DAGGER.forEach(function (z) { MP(c, z[0], z[1], z[2]); }); } };
/* where the clouds of a space lie: low, left and right of the units */
function gasSpots(q, k) { var p = q.p; return [[p[0] - 17, p[1] - 4, { k: k, b: [[-5, -2, 6], [4, -4, 7.4], [11, 0, 4.6]], s: 0 }], [p[0] + 15, p[1] - 8, { k: k, b: [[-9, 0, 5.4], [0, -4, 8], [9, -1, 6.4]], s: 1 }], [p[0] - 8, p[1] + 21, { k: k, b: [[-12, -2, 5], [-3, -4, 6.8], [7, -2, 6]], s: 0 }]]; }
/* everything that lies flat or raised on the ground */
function effectGround(c, M, E, RM) {
  var C = M.cells, B = M.builds, st = function (f, w) { c.strokeStyle = f; c.lineWidth = w; c.stroke(); };
  c.save(); c.lineJoin = c.lineCap = "round";
  var near = function (n) { return cvNear(C[n], M.part, 60); };
  B.forEach(function (b) {
    if (b.k === "burnt") { c.save(); RM.area(b.c, 2, -1, 5); c.clip(); c.fillStyle = "rgba(38,24,24,.62)"; c.fill(); b.c.forEach(function (n) { C[n].bare = 1; var q = C[n]; c.save(); c.beginPath(); q.v.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath(); st("rgba(16,10,12,.8)", 1.8); c.restore(); var v = q.v[Math.floor(mapRnd(n * 3) * q.v.length)], x = q.p[0], y = q.p[1], X = x + (v[0] - x) * 0.82, Y = y + (v[1] - y) * 0.82, d = "M" + (2 * x - X) + " " + (2 * y - Y) + "L" + (x + (y - Y) * 0.2) + " " + (y + (X - x) * 0.2) + "L" + X + " " + Y; ML(c, d, "#8c2c10", 4); ML(c, d, "#ff8a2a", 1.8); }); c.restore(); RM.area(b.c, 3, -1, 5); st(MAPINK, 5); st(b.o, 2.6); }
    if (b.k === "stab") { RM.area([b.c], 3, -1, 6); c.fillStyle = "rgba(255,90,40,.16)"; c.fill(); st(MAPINK, 6); st("#ff5a28", 3.6); }
    if (b.k === "gas" || b.k === "rot") { var g = C[b.c].p; c.beginPath(); c.ellipse(g[0], g[1] + 4, 25, 17, 0, 0, 6.283); c.fillStyle = mapA(GASC[b.k][1], 0.4); c.fill(); st(MAPINK, 4); st(b.o, 2.2); }
    if (b.k === "fstorm") { c.save(); RM.area(b.c, 2, -1, 5); c.clip(); c.fillStyle = "rgba(255,120,30,.16)"; c.fill(); c.restore(); RM.area(b.c, 3, -1, 5); st(MAPINK, 6); st("#ff7a22", 3.8); st("#ffe08a", 1.2); }
    if (b.k === "whisper") { c.save(); RM.area(b.c, 1, -1, 6); c.clip(); c.fillStyle = "rgba(6,38,36,.5)"; c.fill(); b.c.forEach(function (n) { var q = C[n].p; [[-14, 12, 15], [13, -10, 13]].forEach(function (z) { c.beginPath(); c.ellipse(q[0] + z[0], q[1] + z[1], z[2], z[2] * 0.46, 0, 0, 6.283); c.fillStyle = "rgba(8,54,50,.75)"; c.fill(); st("rgba(126,240,196,.5)", 1.5); }); }); c.restore(); RM.area(b.c, 2.4, -1, 6); st(MAPINK, 5.4); st("#2aa58a", 3); }
    if (b.k === "burn") { var q = C[b.c]; c.save(); c.beginPath(); for (var i = 0; i < 16; i++) { var a = i * 0.3927, r = (i % 2 ? 22 : 26) + 4 * mapRnd(b.c + i); c[i ? "lineTo" : "moveTo"](q.p[0] + Math.cos(a) * r, q.p[1] + 2 + Math.sin(a) * r * 0.74); } c.closePath(); st(MAPINK, 2.6); c.fillStyle = "#3a2a2a"; c.fill(); st("#ff7a22", 1.4); c.restore(); q.bare = 1; }
    if (b.k === "link") {
      c.save(); RM.area(b.c, 0, 0, 6); c.fillStyle = mapA(mapMix(b.o, "#ffffff", 0.35), 0.2); c.fill(); c.translate(0, 2.6); RM.area(b.c, 2.4, 0, 6); st("rgba(12,8,24,.55)", 6.4); c.restore();
      RM.area(b.c, 2.4, -2.4, 6); st(MAPINK, 6.4); st(b.o, 4);
    }
    if (b.k === "corrupt") {
      /* a slab of its own that lies on the land */
      RM.area(b.c, 0.6, 1.4, 6); st("rgba(12,8,24,.5)", 5); for (var j = 0; j < 4; j++) { RM.area(b.c, 1.6, -j * 1.4 + 0.6, 6); if (!j) st(MAPINK, 2.6); c.fillStyle = CORC.side; c.fill(); }
      c.save(); c.translate(0, -4.4); RM.area(b.c, 1.6, 0, 6); c.fillStyle = CORC.top; c.fill(); c.save(); c.clip();
      b.c.filter(near).forEach(function (n) { c.beginPath(); C[n].v.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath(); st("#09050e", 2.4); });
      b.c.filter(near).forEach(function (n) { corCracks(c, C[n], n, 1); }); c.restore();
      /* the kingdom the land belongs to underneath */
      var own = {}; b.c.forEach(function (n) { if (C[n].o) (own[C[n].o] = own[C[n].o] || []).push(n); }); Object.keys(own).forEach(function (o) { c.save(); RM.area(b.c, 1.6, 0, 6); c.clip(); RM.area(own[o], 4.4, 0, 6); st(o, 2.4); c.restore(); });
      RM.area(b.c, 1.6, 0, 6); st(MAPINK, 3.4); st(CORC.glow, 1.7); c.restore();
      /* roots creep over the edge into the land next to it */
      E.forEach(function (e, i) { var a = b.c.indexOf(e.c[0]) >= 0, z = b.c.indexOf(e.c[1]) >= 0; if (a === z || e.c[1] === undefined || !near(e.c[0]) || Math.hypot(e.a[0] - e.b[0], e.a[1] - e.b[1]) < 18) return; var q = C[a ? e.c[0] : e.c[1]], m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], L = Math.hypot(m[0] - q.p[0], m[1] - q.p[1]) || 1, ux = (m[0] - q.p[0]) / L, uy = (m[1] - q.p[1]) / L; limbDraw(c, limbCurve([m[0] - ux * 13, m[1] - uy * 13 - 3], [m[0] + ux * 11, m[1] + uy * 11 + 1], (mapRnd(i) < 0.5 ? -1 : 1) * 4, 3.2, 0.8), CORC.root); });
    }
    if (b.k === "soon") b.c.filter(near).forEach(function (n) { RM.area([n], 5, -1, 6); c.fillStyle = "rgba(120,60,200,.25)"; c.fill(); st(MAPINK, 3.6); st(CORC.glow, 1.8); corCracks(c, C[n], n, 0.6); });
  });
  c.restore();
}
/* places that scenery keeps away from: [x, y, radius] */
function effectClear(M) {
  var C = M.cells, out = [], side = function (n) { return mapRnd(n * 11) < 0.5 ? -1 : 1; };
  M.builds.forEach(function (b) {
    var p = C[b.c] && C[b.c].p;
    if (b.k === "hill") out.push([p[0], p[1] - 14, 12], [p[0] + 6, p[1] - 30, 12]);
    if (b.k === "gas" || b.k === "rot") out.push([p[0] - 17, p[1] - 6, 11], [p[0] + 15, p[1] - 10, 13], [p[0] - 8, p[1] + 18, 13]);
    if (b.k === "fstorm") b.c.forEach(function (n) { var q = C[n].p, s = side(n); out.push([q[0] + 15 * s, q[1] - 14, 13], [q[0] - 16 * s, q[1] + 7, 7]); });
    if (b.k === "whisper") b.c.forEach(function (n) { var q = C[n].p, s = side(n); out.push([q[0] + 14 * s, q[1] - 11, 13], [q[0] - 15 * s, q[1] - 13, 9], [q[0] - 12 * s, q[1] + 12, 8]); });
  });
  return out;
}
/* what stands on the map, painted with the scenery from back to front */
function effectItems(M, all, ways) {
  var C = M.cells;
  M.builds.forEach(function (b) {
    var p = C[b.c] && C[b.c].p;
    if (b.k === "star") all.push([p[0] - 15, p[1] - 6, "star", 0.82, b.o, b.kind]);
    if (b.k === "worm") { var w = wormSpot(C[b.c]); all.push([w[0], w[1], "worm", 0.86, b.o]); }
    if (b.k === "burn" && !b.nf) [[-17, -4, 0.95], [16, -7, 1.05], [-1, -14, 0.8], [-13, 15, 0.7], [14, 14, 0.75]].forEach(function (f) { all.push([p[0] + f[0], p[1] + f[1], "fire", f[2]]); });
    if (b.k === "firewall") { var a = C[b.a].p, z = C[b.b].p, L = Math.hypot(z[0] - a[0], z[1] - a[1]), n = Math.max(3, Math.round(L / 11)), i; for (i = 0; i <= n; i++) { var x = a[0] + ((z[0] - a[0]) * i) / n, y = a[1] + ((z[1] - a[1]) * i) / n; all.push([x, y, "firestone", 1, b.o]); all.push([x, y + 0.1, b.q ? "vfire" : "fire", i % 2 ? 0.72 : 0.92]); } }
    if (b.k === "gas" || b.k === "rot") gasSpots(C[b.c], b.k).forEach(function (z) { all.push([z[0], z[1], "gascloud", 0.92, b.o, z[2]]); });
    if (b.k === "fstorm") b.c.forEach(function (n) { var s = mapRnd(n * 11) < 0.5 ? -1 : 1; all.push([C[n].p[0] + 15 * s, C[n].p[1] - 6, "firetwist", 0.95]); all.push([C[n].p[0] - 16 * s, C[n].p[1] + 13, "fire", 0.7]); });
    if (b.k === "whisper") b.c.forEach(function (n) { var s = mapRnd(n * 11) < 0.5 ? -1 : 1; all.push([C[n].p[0] + 14 * s, C[n].p[1] - 7, "deepeyes", 0.85, 0, mapRnd(n)]); all.push([C[n].p[0] - 15 * s, C[n].p[1] - 5, "wettip", 1, 0, mapRnd(n + 1)]); all.push([C[n].p[0] - 12 * s, C[n].p[1] + 18, "wettip", 0.75, 0, mapRnd(n + 2)]); });
    if (b.k === "stab") all.push([p[0], p[1] - 14, "dagger", 0.62]);
    if (b.k === "hill") all.push([p[0], p[1] - 7, "hillflag", 0.95]);
    if (b.k === "burnt") b.c.forEach(function (n) { var s = mapRnd(n) < 0.5 ? -1 : 1; all.push([C[n].p[0] + 15 * s, C[n].p[1] - 8, "ruin", 0.95]); var x = C[n].p[0] - 17 * s, y = C[n].p[1] + 12; if (!b.nf && !(ways || []).some(function (w) { return w.k !== "wind" && w.K.some(function (z) { return Math.abs(z[0] - x) < 11 && Math.abs(z[1] - y) < 13; }); })) all.push([x, y, "fire", 0.5]); });
    if (b.k === "corrupt") b.c.forEach(function (n) { if (C[n].cap || M.builds.some(function (h) { return h.k === "heart" && h.c === n; })) return; var s = mapRnd(n * 5) < 0.5 ? -1 : 1; all.push([C[n].p[0] + 17 * s, C[n].p[1] - 9, "corthorn", 1, 0, mapRnd(n)]); all.push([C[n].p[0] - 18 * s, C[n].p[1] + 10, "corthorn", 0.7, 0, mapRnd(n + 3)]); });
    if (b.k === "heart") { all.push([p[0], p[1] + 9, "corheart", 1, 0, b.dead]); if (b.hp) all.push([p[0], p[1] + 13, "hpsign", 0.95, CORC.glow, b.hp]); }
    /* light from star to star */
    if (b.k === "link") { var D = [b.s[0]], R = b.s.slice(1); while (R.length) { var m = null; R.forEach(function (x) { D.forEach(function (y) { var l = Math.hypot(C[x].p[0] - C[y].p[0], C[x].p[1] - C[y].p[1]); if (!m || l < m[0]) m = [l, x, y]; }); }); all.push([0, Math.min(C[m[1]].p[1], C[m[2]].p[1]) - 7, "starlink", 1, b.o, [C[m[1]].p, C[m[2]].p]]); D.push(m[1]); R.splice(R.indexOf(m[1]), 1); } }
  });
}
IT.starlink = { w: 1, h: 1, f: function (c, o, d) { var y0 = Math.min(d[0][1], d[1][1]) - 7, h = 6 + (STARH + 3) * 0.82, a = [d[0][0] - 15, d[0][1] - h - y0], z = [d[1][0] - 15, d[1][1] - h - y0], m = "M" + a[0] + " " + a[1] + "Q" + (a[0] + z[0]) / 2 + " " + ((a[1] + z[1]) / 2 - 10) + " " + z[0] + " " + z[1]; ML(c, m, MAPINK, 5.6); ML(c, m, o, 3.8); ML(c, m, mapMix(o, "#ffffff", 0.72), 1.3); } };
