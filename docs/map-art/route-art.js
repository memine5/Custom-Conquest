/* ===== Ways over the map and the income banner (for review, not in the game yet) =====
   M.ways = [{k: kind, c: [numbers of the spaces], o: colour of the kingdom}], kinds: pontoon (planks over the sea spaces of the list), road (Stone Road),
   trail (Infiltrator), wind (wind tunnel), slip (slipstream). Everything is painted once and stays still.
   Under the scenery: slip, pontoon, road, trail; over it: wind, which blows above the land. Scenery keeps clear of roads and trails. */
var WAYS = {};
/* a soft curve through the middles of the spaces, one point per unit: [x, y, direction x, direction y] */
function wayCurve(P, bend) {
  var out = [], n = P.length, i, t, Q = [];
  /* a little bend halfway, so that nothing looks ruled */
  P.forEach(function (p, i) { Q.push(p); if (bend && i < n - 1) { var q = P[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, b = bend * (mapRnd(p[0] + q[1]) < 0.5 ? -1 : 1); Q.push([(p[0] + q[0]) / 2 - (dy / L) * b, (p[1] + q[1]) / 2 + (dx / L) * b]); } });
  for (i = 0; i < Q.length - 1; i++) {
    var a = Q[Math.max(0, i - 1)], b = Q[i], c = Q[i + 1], d = Q[Math.min(Q.length - 1, i + 2)], L2 = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1])));
    for (var j = 0; j < L2; j++) { t = j / L2; out.push([0, 1].map(function (k) { return 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); })); }
  }
  out.push(Q[Q.length - 1].slice(0, 2));
  out.forEach(function (p, i) { var u = out[Math.max(0, i - 2)], v = out[Math.min(out.length - 1, i + 2)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; p[2] = (v[0] - u[0]) / l; p[3] = (v[1] - u[1]) / l; });
  return out;
}
/* a line beside the curve */
function wayLine(c, K, off, col, w, a, b) { c.beginPath(); for (var i = a || 0, e = b === undefined ? K.length : Math.min(K.length, b), f = 1; i < e; i++) { var p = K[i], o = typeof off === "function" ? off(i) : off; c[f ? "moveTo" : "lineTo"](p[0] - p[3] * o, p[1] + p[2] * o); f = 0; } c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
/* a rounded stone, turned with the way */
function wayStone(c, x, y, r, w, h, f, ink) { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) * 0.42); c.fillStyle = f; c.fill(); if (ink) { c.strokeStyle = MAPINK; c.lineWidth = ink; c.stroke(); } c.restore(); }

/* roads in three passes over all of them, so that they join where they meet */
WAYS.road = [
  function (c, K) { c.save(); c.translate(1, 2); wayLine(c, K, 0, "rgba(20,14,30,.25)", 11.6); c.restore(); wayLine(c, K, 0, MAPINK, 10.2); },
  function (c, K, o) { for (var i = 1, s; i < K.length; i += 5) for (s = -1; s < 2; s += 2) { var p = K[i]; wayStone(c, p[0] - p[3] * 4.7 * s, p[1] + p[2] * 4.7 * s, Math.atan2(p[3], p[2]), 4, 2.5, mapMix(o, "#ffffff", mapRnd(i + s) * 0.22), 0.9); } },
  function (c, K) {
    wayLine(c, K, 0, "#57525a", 7);
    for (var i = 1, r = 0; i < K.length; i += 3, r++) { var p = K[i], n = r % 2 ? [-2.3, 0, 2.3] : [-3, -1.15, 1.15, 3]; n.forEach(function (q, j) { var z = mapRnd(i * 7 + j + p[0]), x = p[0] - p[3] * q, y = p[1] + p[2] * q, a = Math.atan2(p[3], p[2]), e = Math.abs(q) > 2.8 ? 1.1 : 2; wayStone(c, x, y, a, 2.4, e, ["#a9a49c", "#c0bab0", "#918c88", "#d0cabd"][Math.floor(z * 4)]); }); }
  },
];
WAYS.pontoon = [
  function (c, K, o, W) {
    /* only over the water, with its ends on the beach */
    var S = [], i, j; K.forEach(function (p, i) { S[i] = W.sea(p[0], p[1]); });
    for (i = 0; i < K.length; i++) { if (!S[i]) continue; for (j = i; j < K.length && S[j]; j++); var a = Math.max(0, i - 6), b = Math.min(K.length, j + 6), n; i = j;
      c.save(); c.translate(1.5, 4); wayLine(c, K, 0, "rgba(8,30,50,.4)", 17, a, b); c.restore();
      wayLine(c, K, 11.5, "rgba(225,250,252,.55)", 1.2, a + 5, b - 5); wayLine(c, K, -11.5, "rgba(225,250,252,.55)", 1.2, a + 5, b - 5);
      /* barrels hold it up */
      for (n = a + 7; n < b - 6; n += 9) [-1, 1].forEach(function (s) { var p = K[n], x = p[0] - p[3] * 8.4 * s, y = p[1] + p[2] * 8.4 * s, r = Math.atan2(p[3], p[2]); wayStone(c, x, y, r, 5.4, 5.6, "#8a5a33", 1.2); c.save(); c.translate(x, y); c.rotate(r); ML(c, "M-1-2.4V2.4M1.4-2.4V2.4", "#c9c2b4", 0.7); c.restore(); });
      for (n = a; n < b; n += 3) { var p = K[n]; wayStone(c, p[0], p[1], Math.atan2(p[3], p[2]) + (mapRnd(n + p[0]) - 0.5) * 0.12, 3, 14.6 + 1.6 * mapRnd(n * 3), ["#c79358", "#b78049", "#d6a56a"][Math.floor(mapRnd(n + 9) * 3)], 0.8); }
      /* ropes and posts, the posts with caps in the owner's colour */
      [-6.6, 6.6].forEach(function (z) { wayLine(c, K, z, MAPINK, 2, a, b); wayLine(c, K, z, "#f0ddae", 0.9, a, b); for (n = a + 1; n < b; n += 11) { var p = K[n]; MP(c, "M" + (p[0] - p[3] * z - 1.6) + " " + (p[1] + p[2] * z) + "a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z", o, 0.9); } });
    }
  },
];
/* footprints, left and right */
WAYS.trail = [
  function (c, K, o) {
    for (var i = 3, s = 1; i < K.length - 2; i += 6.6, s = -s) { var p = K[Math.round(i)]; if (!p) break; c.save(); c.translate(p[0] - p[3] * 2.7 * s, p[1] + p[2] * 2.7 * s); c.rotate(Math.atan2(p[2], -p[3])); [[MAPINK, 2.2], [o, 0]].forEach(function (z) { c.beginPath(); c.ellipse(0, -0.9, 1.6, 2.2, 0, 0, 6.283); c.ellipse(0, 2.5, 1.2, 1.1, 0, 0, 6.283); if (z[1]) { c.strokeStyle = z[0]; c.lineWidth = z[1]; c.stroke(); } else { c.fillStyle = mapMix(z[0], "#ffffff", 0.18); c.fill(); } }); c.restore(); }
  },
];
/* a current in the sea: a bright band with streaks that thin out, foam curls at its sides */
WAYS.slip = [
  function (c, K) { wayLine(c, K, 0, "rgba(120,225,240,.2)", 19); wayLine(c, K, 0, "rgba(140,235,248,.3)", 12); },
  function (c, K) {
    [-6.4, -2.4, 1.6, 5.6].forEach(function (z, j) { for (var i = j * 7; i < K.length; i += 27) { var wv = function (n) { return z + 1.5 * Math.sin(n / 7 + j); }; wayLine(c, K, wv, "rgba(255,255,255,.35)", 2.6, i, i + 17); wayLine(c, K, wv, "rgba(240,254,255,.9)", 1.2, i, i + 15); } });
    for (var i = 12, s = 1; i < K.length - 8; i += 30, s = -s) { var p = K[i]; c.save(); c.translate(p[0] - p[3] * 11 * s, p[1] + p[2] * 11 * s); c.rotate(Math.atan2(p[3], p[2])); ML(c, s > 0 ? "M-6 0C-2 2 4 1 3-2C2-4-1-3 0-1" : "M-6 0C-2-2 4-1 3 2C2 4-1 3 0 1", "rgba(240,254,255,.9)", 1.2); c.restore(); }
  },
];
/* a wind tunnel: long gusts beside each other, curls and leaves */
WAYS.wind = [
  function (c, K) { wayLine(c, K, 0, "rgba(255,255,255,.12)", 19); },
  function (c, K) {
    [-7, -2.4, 2.4, 7].forEach(function (z, j) { for (var i = (j * 17) % 23; i < K.length - 6; i += 44) { var e = Math.min(K.length, i + 32), wv = function (n) { return z + 1.6 * Math.sin(n / 9 + j * 2); }; wayLine(c, K, wv, "rgba(40,60,90,.55)", 3, i, e); wayLine(c, K, wv, "#ffffff", 1.6, i, e);
      if (j === 0 || j === 3) { var p = K[e - 1], o = wv(e - 1), d = (j ? "M0 0C6 0 7 6 3 6C0.4 6 0.6 3 2.6 3.4" : "M0 0C6 0 7-6 3-6C0.4-6 0.6-3 2.6-3.4"); c.save(); c.translate(p[0] - p[3] * o, p[1] + p[2] * o); c.rotate(Math.atan2(p[3], p[2])); ML(c, d, "rgba(40,60,90,.55)", 3); ML(c, d, "#ffffff", 1.6); c.restore(); } } });
    for (var i = 20; i < K.length - 6; i += 37) { var p = K[i], z = (mapRnd(i + p[0]) - 0.5) * 9; c.save(); c.translate(p[0] - p[3] * z, p[1] + p[2] * z); c.rotate(mapRnd(i) * 6); MP(c, "M-3 0C-1-2.6 2-2.4 3.4 0C1.6 2.2-1 2-3 0Z", mapRnd(i + 3) < 0.5 ? "#a5d86a" : "#f0a64a", 0.8); c.restore(); }
  },
];
/* ways = those of one layer; W.sea(x, y) = is this point water */
function wayPaint(c, ways, W) { ["slip", "pontoon", "road", "trail", "wind"].forEach(function (k) { WAYS[k].forEach(function (f) { ways.forEach(function (w) { if (w.k === k) { c.save(); c.lineJoin = c.lineCap = "round"; f(c, w.K, w.o || "#d8d2c4", W); c.restore(); } }); }); }); }

/* ---- the income of a region: a cloth banner at the back of its middle space. o = colour of the kingdom that gets the gold, or 0: plain linen ---- */
IT.banner = { w: 13, h: 30, f: function (c, o, n) {
  var A = o || "#e9dfc6", D = mapMix(A, "#140e1e", o ? 0.3 : 0.2);
  MS(c, 6); MT(c, "M-11.6 0V-27M11.6 0V-27", "#8a5f36", 1.9); MT(c, "M-13.6-26H13.6", "#a87442", 2);
  MP(c, "M-10-25H10V-7L5-10L0-6.4L-5-10L-10-7Z", A, 1.6); MP(c, "M6.6-25H10V-7L6.6-9Z", D, 0); MP(c, "M-10-25H10V-22.8H-10Z", D, 0);
  ML(c, "M-9.2-9.4L-5-12L0-8.4L5-12L9.2-9.4", o ? "#ffe08a" : "#b99b5a", 1.2); MB(c, [[-13.6, -26], [13.6, -26]], 1.7, ["#edbf45"], 1);
  c.font = "700 12.5px Georgia,'Times New Roman',serif"; c.textAlign = "center"; c.lineJoin = "round"; c.strokeStyle = MAPINK; c.lineWidth = 3; var t = "+" + n;
  if (o) { c.strokeText(t, 0, -12.4, 18); c.fillStyle = "#fff6d8"; } else c.fillStyle = "#33261c";
  c.fillText(t, 0, -12.4, 18);
} };
