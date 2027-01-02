/* ===== Ways over the map and the income banner (one copy for the review page and the game, see src/js/998-map-look.js) =====
   M.ways = [{k: kind, c: [numbers of the spaces], o: colour of the kingdom}], kinds: pontoon (planks over the sea spaces of the list), road (Stone Road),
   trail (Infiltrator), scent (Scent Trail of the Beast deck), wind (wind tunnel), slip (slipstream). Everything is painted once and stays still.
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
/* a rounded piece, turned with the way */
function wayStone(c, x, y, r, w, h, f, ink) { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) * 0.42); c.fillStyle = f; c.fill(); if (ink) { c.strokeStyle = MAPINK; c.lineWidth = ink; c.stroke(); } c.restore(); }

/* Mitch's rule: no tiny shapes, they look odd when the map is zoomed out. Few big pieces, solid lines, nothing thinner than about 1.5 units. */
/* roads in three passes over all of them, so that they join where they meet: outline, a few big stones of the owner at the edges, two rows of big round cobbles */
WAYS.road = [
  /* flat on the ground, no side and no shadow (his wish) */
  function (c, K) { wayLine(c, K, 0, MAPINK, 13); },
  function (c, K, o) { for (var i = 3, s; i < K.length; i += 11) for (s = -1; s < 2; s += 2) { var p = K[Math.min(K.length - 1, i + (s > 0 ? 5 : 0))]; wayStone(c, p[0] - p[3] * 6.2 * s, p[1] + p[2] * 6.2 * s, Math.atan2(p[3], p[2]), 8.4, 4.6, mapMix(o, "#ffffff", mapRnd(i + s) * 0.14), 1.4); } },
  function (c, K) {
    wayLine(c, K, 0, "#4b454f", 10);
    [-2.45, 2.45].forEach(function (z, j) { for (var i = j ? 6 : 3; i < K.length; i += 6) { var p = K[i], k = mapRnd(i * 7 + j + p[0]); wayStone(c, p[0] - p[3] * z, p[1] + p[2] * z, Math.atan2(p[3], p[2]), 5.3, 4.4, ["#aaa59d", "#c2bcb1", "#96918b"][Math.floor(k * 3)]); } });
  },
];
/* a pontoon bridge: a plank deck over the water, posts with ropes at its sides, nothing under it (his wish: no boats, no floats).
   In passes over all of them, so that neighbouring ones are one bridge without seams; w.pf = points with a raft on four barrels in the owner's colour (a fork, a sharp turn, an open end). */
var PONQ = 12.5;
function ponAt(p, r, x, y) { return [p[0] + x * Math.cos(r) - y * Math.sin(r), p[1] + x * Math.sin(r) + y * Math.cos(r)]; }
/* the ways that meet at a raft; every way adds its own in the first pass (the point is shared) */
function ponMeet(w, p) { var K = w.K, D = (p.dr = p.dr || []), a, b; for (var i = 1; i < K.length; i++) { a = Math.hypot(K[i - 1][0] - p[0], K[i - 1][1] - p[1]) < 18; b = Math.hypot(K[i][0] - p[0], K[i][1] - p[1]) < 18; if (a !== b) D.push(Math.atan2(K[i][1] - p[1], K[i][0] - p[0])); } }
/* how a raft is turned: its corners, where the barrels are, point between the ways that meet there */
function ponTurn(w, p) {
  var D = p.dr || [], i, best = 0, B = -1;
  for (i = -4; i < 5; i++) { var r = i * 0.1745, m = 9; D.forEach(function (d) { var a = (((d - r - 0.785) % 1.5708) + 1.5708) % 1.5708; m = Math.min(m, a, 1.5708 - a); }); m -= Math.abs(r) * 0.05; if (m > B) { B = m; best = r; } }
  return best;
}
function ponCorners(w, p) { var r = ponTurn(w, p); return [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(function (e) { return ponAt(p, r, e[0] * (PONQ + 1.5), e[1] * (PONQ + 1.5)); }).sort(function (a, b) { return a[1] - b[1]; }); }
function ponSpans(w, W) {
  /* only over the water, with its ends on the beach */
  if (w.sp) return w.sp;
  var K = w.K, S = K.map(function (p) { return W.sea(p[0], p[1]); }), L = [], i = 0, j;
  for (; i < K.length; i++) { if (!S[i]) continue; for (j = i; j < K.length && S[j]; j++); L.push([Math.max(0, i - 6), Math.min(K.length, j + 6)]); i = j; }
  return (w.sp = L);
}
function ponEach(w, W, f) { ponSpans(w, W).forEach(function (z) { f(z[0], z[1]); }); }
var PONW = ["#c79358", "#b78049", "#d6a56a"], PONR = ["#b9543a", "#a34430", "#cf6a48"];
WAYS.pontoon = [
  function (c, K, o, W, w) {
    ponEach(w, W, function (a, b) { c.save(); c.lineCap = "butt"; c.translate(1.5, 5); wayLine(c, K, 0, "rgba(8,30,50,.38)", 16, a + 6, b - 6); c.restore(); });
    (w.pf || []).forEach(function (p) { ponMeet(w, p); c.beginPath(); c.ellipse(p[0] + 2, p[1] + 8, 20, 18, 0, 0, 6.283); c.fillStyle = "rgba(8,30,50,.34)"; c.fill(); });
  },
  function (c, K, o, W, w) {
    /* the four barrels of a raft, in the owner's colour, standing in the water under its corners */
    (w.pf || []).forEach(function (p) {
      ponCorners(w, p).forEach(function (q) {
        c.save(); c.translate(q[0], q[1]);
        c.beginPath(); c.ellipse(0, 6.5, 9.4, 6.6, 0, 0, 6.283); c.strokeStyle = "rgba(225,250,252,.6)"; c.lineWidth = 1.5; c.stroke();
        MP(c, "M-7 0V6C-7 12 7 12 7 6V0Z", o, 2.2); MP(c, "M2 4H7V6C7 9 5 10.4 2 10.5Z", "rgba(20,10,30,.3)", 0); ML(c, "M-7 3.4C-5 7.4 5 7.4 7 3.4", MAPINK, 1.6);
        MP(c, "M-7 0a7 5.8 0 1 0 14 0a7 5.8 0 1 0 -14 0Z", mapMix(o, "#ffffff", 0.14), 2); c.restore();
      });
    });
  },
  function (c, K, o, W, w) { ponEach(w, W, function (a, b) { c.save(); c.lineCap = "butt"; c.translate(0, 2.6); wayLine(c, K, 0, MAPINK, 15, a, b); wayLine(c, K, 0, "#7a4e2a", 12.4, a, b); c.restore(); }); },
  function (c, K, o, W, w) {
    ponEach(w, W, function (a, b) {
      c.save(); c.lineCap = "butt"; wayLine(c, K, 0, MAPINK, 15, a, b); wayLine(c, K, 0, (w.last ? PONR : PONW)[1], 12.4, a, b);
      /* broad planks: some lighter or darker, a seam between two */
      for (var n = a, i = 0; n < b - 2; n += 7, i++) {
        var e = Math.min(b, n + 8), p = K[Math.min(K.length - 1, e - 1)], k = Math.floor(mapRnd(Math.round(p[0] * 3 + p[1])) * 3);
        if (k !== 1) wayLine(c, K, 0, (w.last ? PONR : PONW)[k], 12.4, n, e);
      }
      for (n = a + 7; n < b - 2; n += 7) { p = K[n]; ML(c, "M" + (p[0] - p[3] * 6).toFixed(1) + " " + (p[1] + p[2] * 6).toFixed(1) + "L" + (p[0] + p[3] * 6).toFixed(1) + " " + (p[1] - p[2] * 6).toFixed(1), w.last ? "#6d2818" : "#77502a", 1.2); }
      c.restore();
    });
  },
  function (c, K, o, W, w) {
    ponEach(w, W, function (a, b) {
      [-6.4, 6.4].forEach(function (z) {
        wayLine(c, K, z, MAPINK, 2, a, b); wayLine(c, K, z, "#f0ddae", 1, a, b);
        var m = Math.max(1, Math.round((b - a - 4) / 26)), q, p;
        for (q = 0; q <= m; q++) { p = K[Math.min(K.length - 1, Math.round(a + 2 + ((b - a - 4) * q) / m))]; MP(c, "M" + (p[0] - p[3] * z - 2.3) + " " + (p[1] + p[2] * z) + "a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0Z", "#a87442", 1.3); }
      });
    });
  },
  function (c, K, o, W, w) {
    /* the raft on them: a square deck of planks with a rope around it */
    (w.pf || []).forEach(function (p) {
      var q = [[-1, -1], [1, -1], [1, 1], [-1, 1]], r = ponTurn(w, p), S = function (z, y) { return q.map(function (e, i) { var v = ponAt(p, r, e[0] * z, e[1] * z); return (i ? "L" : "M") + v[0].toFixed(1) + " " + (v[1] + y).toFixed(1); }).join("") + "Z"; }, L = function (x0, y0, x1, y1) { var a = ponAt(p, r, x0, y0), b = ponAt(p, r, x1, y1); return "M" + a[0].toFixed(1) + " " + a[1].toFixed(1) + "L" + b[0].toFixed(1) + " " + b[1].toFixed(1); }, C = w.last ? PONR : PONW;
      MP(c, S(PONQ, 3), "#7a4e2a", 2.2); MP(c, S(PONQ, 0), C[0], 2.2);
      c.lineCap = "butt"; c.lineWidth = 7; c.strokeStyle = C[2]; c.stroke(new Path2D(L(-PONQ + 1.2, 0, PONQ - 1.2, 0))); c.lineCap = "round";
      ML(c, L(1 - PONQ, -4, PONQ - 1, -4) + L(1 - PONQ, 4, PONQ - 1, 4), w.last ? "#7c2f20" : "#77502a", 1.4);
      q.forEach(function (e) { var v = ponAt(p, r, e[0] * (PONQ - 3), e[1] * (PONQ - 3)); MP(c, "M" + (v[0] - 2.3) + " " + v[1] + "a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0Z", "#a87442", 1.3); });
    });
  },
];
/* few big footprints, left and right */
WAYS.trail = [
  function (c, K, o) {
    for (var i = 6, s = 1; i < K.length - 3; i += 13, s = -s) { var p = K[i]; c.save(); c.translate(p[0] - p[3] * 3.8 * s, p[1] + p[2] * 3.8 * s); c.rotate(Math.atan2(p[2], -p[3])); [[MAPINK, 3], [o, 0]].forEach(function (z) { c.beginPath(); c.ellipse(0, -1.8, 3, 4.2, 0, 0, 6.283); c.ellipse(0, 4.6, 2.3, 2.2, 0, 0, 6.283); if (z[1]) { c.strokeStyle = z[0]; c.lineWidth = z[1]; c.stroke(); } else { c.fillStyle = mapMix(z[0], "#ffffff", 0.18); c.fill(); } }); c.restore(); }
  },
];
/* Scent Trail: the glowing ribbon of its card, one soft wave, with a few broad light strokes; it ends in front of the gate */
WAYS.scent = [["#4a2412", 7.6], ["#ffb552", 5.2], ["#ffe2ae", 1.9]].map(function (q, j) { return function (c, K) { wayLine(c, K, function (i) { return 3.4 * Math.sin(i / 7.5) - (j === 2 ? 1 : 0); }, q[0], q[1], 0, Math.max(8, K.length - 17)); }; });
/* wind and currents run softly: every point moves a little towards the middle of its two neighbours; a ring starts in the middle of a step, so that it closes without a corner.
   J remembers where the main route runs, so that its branches (b) meet it exactly */
function wayFlow(L, C, J, b) {
  var P = L.map(function (i) { return C[i].p; }), n = P.length, ring = n > 4 && L[0] === L[n - 1], i, Q = [];
  if (ring) { P.pop(); n--; }
  for (i = 0; i < n; i++) { var a = P[(i + n - 1) % n], b = P[i], d = P[(i + 1) % n]; Q.push(!ring && (!i || i === n - 1) ? b : [(a[0] + 2 * b[0] + d[0]) / 4, (a[1] + 2 * b[1] + d[1]) / 4]); }
  if (b) [0, n - 1].forEach(function (i) { if (J[L[i]]) Q[i] = J[L[i]]; }); else Q.forEach(function (q, i) { J[L[i]] = q; });
  if (ring) { var m = [(Q[0][0] + Q[n - 1][0]) / 2, (Q[0][1] + Q[n - 1][1]) / 2]; Q.unshift(m); Q.push(m); }
  return Q;
}
/* a current in the sea: a bright band with a few broad, long streaks. w.b = a branch to a capital: thinner, one streak */
WAYS.slip = [
  function (c, K, o, W, w) { var z = w.b ? 0.5 : 1.25; wayLine(c, K, 0, "rgba(120,225,240,.25)", 20 * z); wayLine(c, K, 0, "rgba(140,235,248,.4)", 13 * z); },
  function (c, K, o, W, w) { (w.b ? [0] : [-4.8, 4.8]).forEach(function (z, j) { for (var i = w.b ? 0 : 6 + j * 28; i < K.length - 12; i += w.b ? 42 : 56) wayLine(c, K, function (n) { return z + 1.6 * Math.sin(n / 11 + j * 2); }, "rgba(240,254,255,.92)", w.b ? 2.3 : 3.4, i, i + 34); }); },
];
/* a wind tunnel: two broad gusts beside each other that end in a big curl */
WAYS.wind = [
  function (c, K, o, W, w) { wayLine(c, K, 0, w.b ? "rgba(255,255,255,.16)" : "rgba(255,255,255,.26)", w.b ? 10 : 26); },
  function (c, K, o, W, w) {
    var g = w.b ? 0.8 : 1.25; (w.b ? [0] : [-6, 6]).forEach(function (z, j) { for (var i = w.b ? 0 : 4 + j * 32; i < K.length - 14; i += w.b ? 50 : 64) { var e = Math.min(K.length, i + 42), wv = function (n) { return z + 1.8 * Math.sin(n / 12 + j * 2); }, p = K[e - 1], o = wv(e - 1), d = j ? "M0 0C10 0 12 10 5 10C1 10 1 5.4 4.4 5.4" : "M0 0C10 0 12-10 5-10C1-10 1-5.4 4.4-5.4";
      [["rgba(40,60,90,.6)", 4.8], ["#ffffff", 2.8]].forEach(function (q) { wayLine(c, K, wv, q[0], q[1] * g, i, e); c.save(); c.translate(p[0] - p[3] * o, p[1] + p[2] * o); c.rotate(Math.atan2(p[3], p[2])); c.scale(g, g); ML(c, d, q[0], q[1]); c.restore(); }); } });
  },
];
/* wind and currents are see-through, so that the land, the borders and the sea show behind them */
var WAYA = { wind: 0.6, slip: 0.6 };
/* ways = those of one layer; W.sea(x, y) = is this point water */
function wayPaint(c, ways, W) { ["slip", "pontoon", "road", "trail", "scent", "roots", "wind"].forEach(function (k) { WAYS[k].forEach(function (f) { ways.forEach(function (w) { if (w.k === k) { c.save(); if (WAYA[k]) c.globalAlpha = WAYA[k]; c.lineJoin = c.lineCap = "round"; f(c, w.K, w.o || "#d8d2c4", W, w); c.restore(); } }); }); }); }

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
