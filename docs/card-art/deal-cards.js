/* ===== How the cards of every deck are drawn and discarded (his answers: themes.md, last part). Helpers: deal-kit.js ===== */
(function () {
var S = KIT.seg, up = fseg, rnd = KIT.rnd;
/* a strip along the bottom edge of the screen that rises and falls: water, blood */
function pool(c, G, x0, x1, u, t, cols) { if (u <= 0.02) return; var n = 9, P = [], i, h = 30 * u; for (i = 0; i <= n; i++) { var k = i / n; P.push([x0 + (x1 - x0) * k, G.B + 6 - (h + 3.5 * Math.sin(t * 7 + i * 1.7)) * Math.pow(Math.sin(k * 3.1416), 0.45)]); } P = dline(P, 5); [[cols[0], 0], [cols[1], 5]].forEach(function (q) { c.beginPath(); c.moveTo(x0, G.B + 20); P.forEach(function (p) { c.lineTo(p[0], p[1] + q[1]); }); c.lineTo(x1, G.B + 20); c.closePath(); c.fillStyle = q[0]; c.fill(); if (!q[1]) { c.lineWidth = 3; c.strokeStyle = BA.o; c.stroke(); } }); }
function drops(c, t, T, x, y, w, n, col, dur) { for (var i = 0; i < n; i++) { var u = (t - T - i * 0.07) / (dur || 0.4); if (u <= 0 || u >= 1) continue; var X = x + (rnd(i + n) - 0.5) * w, Y = y + 80 * u * u, r = 4.6 * (1 - 0.4 * u); sfil(c, "M" + X + " " + (Y - r * 2.2) + "C" + (X + r * 0.6) + " " + (Y - r) + " " + (X + r) + " " + (Y - r * 0.4) + " " + (X + r) + " " + (Y + r * 0.2) + "A" + r + " " + r + " 0 0 1 " + (X - r) + " " + (Y + r * 0.2) + "C" + (X - r) + " " + (Y - r * 0.4) + " " + (X - r * 0.6) + " " + (Y - r) + " " + X + " " + (Y - r * 2.2) + "Z", col, 2); } }
function splash(c, t, T, x, y, r, n, col) { var u = (t - T) / 0.45; if (u <= 0 || u >= 1) return; for (var i = 0; i < n; i++) { var a = -3 + (i / (n - 1)) * 2.86, d = r * (0.6 + 0.5 * rnd(i + 4)) * KIT.ez(u), s = 7 * (1 - u); eoval(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 1.1 + 70 * u * u, s + 2, s + 2, BA.o); eoval(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 1.1 + 70 * u * u, s, s, col); } }
/* something long that winds round a card: L = [[in front?, points]...] one after another, u = how much of it is there; draws only the parts in front or behind */
function wind(L, u, front, fn) { var n = L.length, w = L.map(function (q) { return q[1].length; }), all = w.reduce(function (a, b) { return a + b; }, 0), done = 0; L.forEach(function (q, i) { var a = done / all, b = (done + w[i]) / all, k = (u - a) / (b - a); done += w[i]; if (k <= 0.02 || !!q[0] !== !!front) return; fn(dpre(q[1], k), a, Math.min(u, b), i); }); }
function box(G, L) { var a = 1e9, b = -1e9; L.forEach(function (i) { a = Math.min(a, G.k[i].x - G.k[i].w / 2); b = Math.max(b, G.k[i].x + G.k[i].w / 2); }); return [a, b]; }
var DL = {};

/* ---------- Salt ---------- */
var WA = ["#0b2c30", "#174a4f"];
/* a tentacle like those of the Faceless One: deep green, thick up to its blunt round tip, one row of glowing mint dots down its middle. w0 = root, w1 = tip, R = [[from, to]] only these parts of it (by point), so that a part can be drawn again in front of a card without a seam */
function tent(c, P, w0, w1, R) {
  var N = P.length - 1, n, i, J = [], d = 0, o = 3.4; if (N < 2) return;
  for (i = 0; i <= N; i++) { var a = P[Math.max(0, i - 2)], b = P[Math.min(N, i + 2)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; if (i) d += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); J.push({ x: P[i][0], y: P[i][1], nx: -y / l, ny: x / l, w: w1 + (w0 - w1) * (1 - i / N), d: d }); }
  (R || [[0, N]]).forEach(function (q) {
    var A = Math.max(0, q[0]), B = Math.min(N, q[1]), tip = J[N], strip = function (col, ex) { c.beginPath(); for (n = A; n <= B; n++) { i = J[n]; c[n === A ? "moveTo" : "lineTo"](i.x + i.nx * (i.w / 2 + ex), i.y + i.ny * (i.w / 2 + ex)); } for (n = B; n >= A; n--) { i = J[n]; c.lineTo(i.x - i.nx * (i.w / 2 + ex), i.y - i.ny * (i.w / 2 + ex)); } c.closePath(); c.fillStyle = col; c.fill(); if (B === N) eoval(c, tip.x, tip.y, tip.w / 2 + ex, tip.w / 2 + ex, col); };
    if (B - A < 1) return; strip(BA.o, o); strip("#2a6a52", 0); var nx = 6; for (n = 0; n <= B; n++) { i = J[n]; if (i.d < nx) continue; nx = i.d + i.w * 0.5 + 6; if (n >= A) eoval(c, i.x, i.y, i.w * 0.14 + 0.7, i.w * 0.14 + 0.7, SG); }
  });
}
/* the hook at the end of a tentacle: points that turn away from x, y in the direction a (degrees) */
function curl(x, y, a, r, dir) { var o = [], i, q = (a * Math.PI) / 180; for (i = 0; i < 4; i++) { q += dir * 0.92; x += Math.cos(q) * r; y += Math.sin(q) * r; o.push([x, y]); r *= 0.92; } return o; }
function wrig(P, t, a, i0) { var N = P.length - 1; return P.map(function (p, i) { var k = Math.max(0, (i - (i0 || 0)) / N), w = Math.sin(t * 9 - i * 0.22) * a * k; return [p[0] + w * 0.6, p[1] + w]; }); }
DL.sleet = {
  draw: { hit: 0.85, w: "Black water seeps along the edge of the screen. For each card two wet tentacles rise out of it, hold the card up by its sides, dripping, set it down in your hand, let go and slide back into the deep.",
    fx: function (c, t, G) {
      var b = box(G, G.N), wu = up(t, 0, 0.25) * (1 - up(t, 1.25, 1.5));
      var one = function (i, j, front) {
        var k = G.k[i], T = t - 0.06 * j, y = akf(T, [0.08, G.B + k.h * 0.62, 0.58, k.y - 60, 0.76, k.y - 52, 0.96, k.y]), r = 4 * Math.sin(T * 7) * (1 - S(T, 0.7, 0.95)) * (j % 2 ? 1 : -1), off = up(T, 0.98, 1.12), dn = 260 * Math.pow(S(T, 1.06, 1.4), 1.6), X = k.x, W = k.w / 2, H = k.h / 2; if (T <= 0.08) return;
        [-1, 1].forEach(function (s) {
          if (dn >= 258) return; var o = 30 * off, yy = y + dn + (s > 0 ? -14 : 12), at = function (a, b) { return [X + s * (W + a + o), yy + b]; }, P = dline([[X + s * 14, G.B + 60 + dn], [X + s * 20, y + H * 0.9 + dn * 0.6 + 20], [X + s * W * 0.72, yy + H * 0.5], at(9, 14), at(10, -20), at(-12, -42), at(-38, -28), at(-38, 0), at(-20, 9)], 5); P = wrig(P, T + s, 3, 22);
          tent(c, P, 25, 14, front ? [[15, 99]] : [[0, 16]]);
        });
        if (!front) dput(c, G, i, { y: y, r: r }); else drops(c, T, 0.45, X, y + H, k.w * 0.8, 7, "#4fb3a8");
      };
      G.N.forEach(function (i, j) { one(i, j, 0); one(i, j, 1); }); pool(c, G, b[0] - 50, b[1] + 50, wu, t, WA); G.N.forEach(function (i, j) { splash(c, t, 0.14 + 0.06 * j, G.k[i].x, G.B, 80, 7, "#4fb3a8"); splash(c, t, 1.18 + 0.05 * j, G.k[i].x, G.B, 46, 5, "#4fb3a8"); });
    } },
  disc: { hit: 0.62, w: "A thick tentacle shoots up, winds round the card twice and squeezes until it bends. Then it drags the card down into the black water. A few bubbles, gone.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], sq = up(t, 0.44, 0.64), dn = 330 * Math.pow(S(t, 0.74, 1.14), 2), y = k.y - 16 * up(t, 0.2, 0.45) + dn, x = k.x + 3 * Math.sin(t * 60) * abump(t, 0.44, 0.52, 0.68, 0.76), W = (k.w / 2) * (1 - 0.3 * sq), H = k.h / 2, u = up(t, 0.03, 0.46), r = -7 * sq, wu = up(t, 0, 0.2) * (1 - up(t, 1.25, 1.5)), n = 6;
      var P = dline([[x - W * 0.1, G.B + 70], [x - W * 0.75, y + H + 16], [x - W - 15, y + H * 0.72], [x - W * 0.5, y + H * 0.5], [x + W * 0.45, y + H * 0.42], [x + W + 14, y + H * 0.2], [x + W * 0.4, y - H * 0.02], [x - W * 0.5, y - H * 0.02], [x - W - 11, y - H * 0.18], [x - W * 0.45, y - H * 0.36], [x + W * 0.3, y - H * 0.42]].concat(curl(x + W * 0.3, y - H * 0.42, -4, 22, -1)), n), g = Math.max(3, Math.round(u * P.length)); P = wrig(dpre(P, u), t, 4 * (1 - sq), 9 * n);
      if (dn < 325) { tent(c, P, 36, 18); dput(c, G, i, { x: x, y: y, sx: 1 - 0.3 * sq, r: r, sy: 1 + 0.05 * sq, tint: ["#0b2c30", 0.35 * sq] }); tent(c, P, 36, 18, [[2 * n, 5 * n], [8 * n, 99 * n]]); }
      pool(c, G, k.x - 130, k.x + 130, wu, t, WA); splash(c, t, 0.05, k.x - 20, G.B, 70, 7, "#4fb3a8"); splash(c, t, 1, k.x, G.B, 100, 9, "#4fb3a8");
      for (var m = 0; m < 5; m++) { var v = S(t, 1.02 + m * 0.05, 1.32 + m * 0.04), q = [k.x + (m - 2) * 22, G.B - 10 - 60 * v], R = (6 + 3 * rnd(m)) * Math.sin(v * 3.1); if (v > 0 && v < 1) { eoval(c, q[0], q[1], R + 1.8, R + 1.8, BA.o); eoval(c, q[0], q[1], R, R, "#a9e2d6"); eoval(c, q[0] - R * 0.3, q[1] - R * 0.3, R * 0.3, R * 0.3, "#fff"); } }
    } },
};

/* ---------- Stone ---------- */
DL.stone = {
  draw: { hit: 0.6, w: "Little stone golems march in with the cards on their heads. They set them down with a thud, wipe their brows and are off again.",
    fx: function (c, t, G) {
      G.N.forEach(function (i, j) {
        var k = G.k[i], s = 1.75, u = S(t, 0, 0.78), x = k.x - (box(G, G.N)[1] + 60) * (1 - u), g = Math.min(1, (1 - S(t, 0.72, 0.8)) * 1.2), w = Math.abs(Math.sin(t * 21 + j * 2.1)) * g, dn = up(t, 0.82, 1), top = G.B - 6 - 47 * s - w * 7, y = (top - k.h / 2 + 4) * (1 - dn) + k.y * dn, out = up(t, 1.24, 1.48), wp = Math.sin(S(t, 1.02, 1.24) * 9), a = dn < 1 ? 168 - 60 * dn : 150 + 14 * wp;
        dput(c, G, i, { x: x, y: y + 4 * abump(t, 0.98, 1, 1, 1.08), r: 3 * Math.sin(t * 21 + j * 2.1) * g + 3 * Math.sin(t * 5 + j) * (1 - dn) });
        sgol(c, x, G.B - 4 + 100 * out, G.own, { s: s, g: g, t: t, i: j, a: [dn < 1 ? 176 - 70 * dn : 20, a], face: dn < 1 ? "wide" : "", y: 0, sit: 0.35 * abump(t, 0.82, 0.96, 1, 1.1) }); cdust(c, t, 0.98, k.x - 40, G.B - 8, 7, 34, 0.42); cdust(c, t, 0.98, k.x + 40, G.B - 8, 7, 34, 0.42);
      });
    } },
  disc: { hit: 0.6, w: "Two of the little stone golems run up to their fat friend. One takes his arm, the other his feet, they tip him over, heave him up and lug him off to the side. He wakes up and waves goodbye.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], s = 1.75, y0 = G.B - 4, tip = akf(t, [0.36, 0, 0.44, -6, 0.6, 97, 0.68, 90]), v = S(t, 0.68, 1.46), go = (G.W - k.x + 185) * Math.pow(v, 1.45), g = Math.min(1, S(t, 0.66, 0.74)), st = Math.abs(Math.sin(t * 21)), hv = abump(t, 0.32, 0.4, 0.44, 0.54), aw = S(t, 0.42, 0.62), x = k.x + go, y = k.y - 16 * abump(t, 0.46, 0.58, 0.6, 0.7) - 5 * st * g;
      dput(c, G, i, { x: x, y: y, r: tip + (t < 0.36 ? 1.2 * Math.sin(t * 60) * S(t, 0.3, 0.34) : 2.4 * Math.sin(t * 21) * g), live: { a: aw, t: t, hold: S(t, 0.36, 0.6) } });
      /* the one at his feet comes from the left, the one at his arm from the right */
      var inn = S(t, 0, 0.32), r0 = Math.min(1, (1 - S(t, 0.27, 0.33)) * 1.2), up1 = up(t, 0.42, 0.6);
      [[-1, k.x - 108, -60], [1, k.x + 74, G.W + 60]].forEach(function (q, n) {
        var X = q[2] + (q[1] - q[2]) * inn + go, run = Math.max(r0, g), back = q[0] > 0 && t < 0.6;
        sgol(c, X, y0, G.own, { s: s, g: run, t: t, i: n, f: back ? -1 : 1, a: t < 0.3 ? undefined : q[0] < 0 ? [88 + 62 * up1, 72 + 56 * up1] : back ? [88 + 40 * up1, 70 + 60 * up1] : [-128, -96], face: t > 0.3 && t < 0.72 ? "grump" : "wide", r: q[0] < 0 || !back ? 7 * g : 0, sit: 0.42 * hv });
      });
      [[0.34, -108], [0.34, 74], [0.72, -108], [0.72, 74]].forEach(function (q) { cdust(c, t, q[0], k.x + q[1], G.B - 8, 7, 34, 0.4); }); [0.86, 1.0, 1.14].forEach(function (q) { cdust(c, t, q, k.x + (G.W - k.x + 185) * Math.pow(S(q, 0.68, 1.46), 1.45) - 108, G.B - 8, 6, 30, 0.35); });
    } },
};

/* ---------- Smoke ---------- */
/* a cloud from puffs [x, y, r]: one dark edge round all of it, one lighter side, few highlights, all melted together */
function puffs(c, Q, a) { Q = Q.filter(function (q) { return q[2] > 1.2; }); if (!Q.length || a <= 0) return; c.save(); c.globalAlpha *= a === undefined ? 1 : a; [["#1c1428", 0, 0, 1, 2.6], ["#4a3c5e", 0, 0, 1, 0], ["#66577f", -0.1, -0.18, 0.76, 0], ["#8676a3", -0.2, -0.36, 0.4, 0]].forEach(function (k, n) { Q.forEach(function (q, i) { if (n === 3 && i % 3) return; eoval(c, q[0] + q[2] * k[1], q[1] + q[2] * k[2], q[2] * k[3] + k[4], q[2] * k[3] * 0.92 + k[4], k[0]); }); }); c.restore(); }
/* a ball of smoke that rolls, with two dark swirls in it */
function sball(c, x, y, r, t, a) { if (r < 2) return; var Q = [[x, y, r * 0.86]], i; for (i = 0; i < 6; i++) { var q = i * 1.047 + t * 8; Q.push([x + Math.cos(q) * r * 0.6, y + Math.sin(q) * r * 0.54, r * (0.46 + 0.1 * (i % 2))]); } puffs(c, Q, a); c.save(); c.globalAlpha *= a; [0, 3.14].forEach(function (o) { var P = [], n; for (n = 0; n < 9; n++) { var w = o + t * 8 + n * 0.42, R = r * (0.12 + 0.085 * n); P.push([x + Math.cos(w) * R, y + Math.sin(w) * R * 0.92]); } KIT.trail(c, P, "#2c2140", r * 0.1); }); c.restore(); }
/* place n of N in a round heap: no rows */
function heap(n, N) { var q = n * 2.4, R = Math.sqrt((n + 0.5) / N); return [Math.cos(q) * R, Math.sin(q) * R]; }
/* the shadow dagger, its tip at 0, 0, pointing down; cut = how deep it sticks */
function dagger(c, cut) {
  c.save(); c.beginPath(); c.rect(-60, -200, 120, 200 - cut); c.clip(); sfil(c, "M0 0L-11-24L-9-76H9L11-24Z", "#4b3870", 3); sfil(c, "M0-3L0-75H7.6L9.4-25Z", "#2c1e42", 0); KIT.trail(c, [[-7.6, -27], [-6, -72]], "#d6beff", 2.6); c.restore();
  sfil(c, "M-6-90H6L5-122H-5Z", "#36264f", 3); [-97, -106, -115].forEach(function (y) { KIT.trail(c, [[-5, y], [5, y - 3]], "#6f5c97", 2.6); }); sfil(c, "M-28-86C-20-78-12-76 0-76C12-76 20-78 28-86C22-92 12-90 0-90C-12-90-22-92-28-86Z", "#5a4584", 3); eoval(c, 0, -129, 10, 10, BA.o); eoval(c, 0, -129, 7.4, 7.4, "#d6beff");
}
DL.smoke = {
  draw: { hit: 0.6, w: "Each card flies in as a rolling ball of smoke with a trail behind it. It comes to a stop over its place, billows out, and the card takes shape inside as the smoke drifts away.",
    fx: function (c, t, G) {
      G.N.forEach(function (i, j) {
        var k = G.k[i], T = t - 0.06 * j, s = G.N.length > 1 && j === 0 ? -1 : 1, at = function (v) { v = Math.max(0, Math.min(1, v)); var e = 1 - Math.pow(1 - v, 1.7), a = [k.x + s * 330, -50], m = [k.x + s * 210, k.y - 20], d = [k.x, k.y]; return mix2(mix2(a, m, e), mix2(m, d, e), e); }, fl = T / 0.55, n, gr = up(T, 0.5, 0.74), out = S(T, 0.74, 1.4), W = k.w / 2, H = k.h / 2, Q = []; if (T <= 0) return;
        for (n = 7; n > 0; n--) { var v = fl - n * 0.085, age = n * 0.085 + Math.max(0, fl - 1); if (v <= 0 || v >= 1) continue; var p = at(v), R = 25 * (1 - age * 0.95); if (R > 2) puffs(c, [[p[0] + 5 * Math.sin(n * 2), p[1] - 14 * age, R], [p[0] + 9, p[1] + 7 - 14 * age, R * 0.6]], 0.92); }
        if (T > 0.7) dput(c, G, i, { z: 0.9 + 0.1 * up(T, 0.7, 1), o: S(T, 0.7, 0.86), tint: ["#36264f", 1 - up(T, 0.72, 1.12)] });
        if (gr < 0.02) { var q = at(fl); sball(c, q[0], q[1], 36, T, 1); return; }
        if (out >= 1) return; var e = KIT.ez(out), N = 20; for (n = 0; n < N; n++) { var z = heap(n, N), w = e * 1.1 * (1.2 - Math.hypot(z[0], z[1])), X = z[0] * Math.cos(w) - z[1] * Math.sin(w), Y = z[0] * Math.sin(w) + z[1] * Math.cos(w), far = Math.hypot(z[0], z[1]), push = 0.2 + e * (1.1 - 0.45 * far); Q.push([k.x + X * (W + 10) * (gr * 0.98 + push * e / Math.max(0.35, far)), k.y + Y * (H + 8) * (gr * 0.98 + push * e * 0.7 / Math.max(0.35, far)) - 26 * e * e, (24 + 16 * gr + 7 * rnd(n)) * (1 - Math.pow(S(out, 0.25 * rnd(n + 9), 0.7 + 0.3 * rnd(n)), 1.4))]); } puffs(c, Q, 1 - 0.5 * S(out, 0.5, 1));
      });
    } },
  disc: { hit: 0.24, w: "A shadow dagger flies in and pins the card. From the hole outward the card turns to smoke, and the dagger goes with it, from its tip up.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], T = 0.22, X = k.x + 4, Y = k.y - 8, u = Math.pow(S(t, 0.42, 1.06), 1.15), R = u * Math.hypot(k.w, k.h) * 0.6, hit = S(t, T, T + 0.3), sh = t > T ? Math.sin((t - T) * 55) * 5 * Math.pow(1 - hit, 2) : 0, n, Q = [], E = function (a) { return R * (1 + 0.13 * Math.sin(a * 3 + 1 + t * 3) + 0.07 * Math.sin(a * 7)); };
      if (u < 1) dput(c, G, i, { r: sh * 0.7, y: k.y + 7 * abump(t, T, T + 0.05, T + 0.06, T + 0.2), rule: "evenodd", tint: ["#36264f", 0.75 * S(t, 0.4, 0.95)], clip: function (c, w, h) { c.rect(-w, -h, 2 * w, 2 * h); if (R < 1) return; for (var a = 0; a <= 24; a++) { var q = (a / 24) * 6.283; c[a ? "lineTo" : "moveTo"](4 + Math.cos(q) * E(q), -8 + Math.sin(q) * E(q)); } c.closePath(); } });
      if (t > 0.42) { var a = S(t, 1.04, 1.42); for (n = 0; n < 18; n++) { var q = (n / 18) * 6.283 + 0.4 * t, x = Math.cos(q) * E(q), y = Math.sin(q) * E(q), ov = Math.max(0, Math.abs(x) - k.w / 2 + 4, Math.abs(y) - k.h / 2 + 4); Q.push([X + x, Y + y - 20 * u, (16 + 11 * rnd(n)) * Math.min(1, u * 6) * Math.max(0, 1 - ov / 26) * (1 - a)]); } for (n = 0; n < 11; n++) { var v = (t * 1.25 + n * 0.618) % 1, z = heap(n, 11); Q.push([X + z[0] * k.w * 0.42 * Math.min(1, u * 1.4) + 9 * Math.sin(t * 6 + n), Y + z[1] * k.h * 0.34 * Math.min(1, u * 1.4) - 70 * v, (15 + 12 * rnd(n + 3)) * Math.sin(v * 3.1) * Math.min(1, u * 2.4) * (1 - S(t, 1.08 + 0.1 * rnd(n), 1.45))]); } puffs(c, Q, 0.94); }
      var gone = S(t, 0.5, 1.04), f = Math.pow(S(t, 0.02, T), 1.4), z = 1.15, rot = 0.65 + sh * 0.022, up0 = 20 + 124 * gone; if (gone < 1) { c.save(); if (f < 1) [0.5, 0.25].forEach(function (g) { c.save(); c.globalAlpha = 0.55 - 0.6 * g; c.translate(X + 250 * (1 - f + g * 0.5), Y - 330 * (1 - f + g * 0.5)); c.rotate(0.65); c.scale(z, z); if (f > g * 0.6) dagger(c, 0); c.restore(); }); c.translate(X + 250 * (1 - f), Y - 330 * (1 - f)); c.rotate(rot); c.scale(z, z); if (f >= 1) { c.beginPath(); c.rect(-70, -220, 140, 220 - up0); c.clip(); } dagger(c, f < 1 ? 0 : 20); c.restore(); }
      /* it turns to smoke from its tip up, together with the card */
      if (gone > 0) { var D = []; for (n = 0; n < 7; n++) { var w = (t * 2.2 + n / 7) % 1, l = up0 * z - 4 + 18 * (rnd(n) - 0.5) - 10 * w; D.push([X + Math.sin(rot) * l + 14 * (rnd(n + 5) - 0.5), Y - Math.cos(rot) * l - 26 * w, (12 + 5 * rnd(n)) * Math.sin(w * 3.1) * Math.min(1, gone * 6) * (1 - S(t, 1.02, 1.34))]); } puffs(c, D, 1); }
      var g = S(t, T, T + 0.14); if (g > 0 && g < 1) { c.save(); c.globalAlpha = 1 - g; fstar(c, X, Y, 26 + 34 * g, 8, "#e9dcff", 0, 0.4); c.restore(); }
    } },
};

/* ---------- Spark ---------- */
/* a card that burns from its corner (sx, sy): u = how much is gone */
function burn(c, t, G, i, u, q, sx, sy) {
  var k = G.k[i], R = 1.13 * Math.hypot(k.w, k.h) * u, X = (sx * k.w) / 2, Y = (sy * k.h) / 2, n = 13, E = [], j; for (j = 0; j <= n; j++) { var a = (j / n) * 1.5708, rr = R * (1 + 0.1 * Math.sin(j * 2.3 + i) + 0.06 * Math.sin(j * 5.1 + 2)); E.push([X - sx * Math.cos(a) * rr, Y - sy * Math.sin(a) * rr]); }
  dput(c, G, i, Object.assign({ rule: "evenodd", clip: function (c, w, h) { c.rect(-w, -h, 2 * w, 2 * h); if (u > 0) { c.moveTo(X + sx * 40, Y + sy * 40); c.lineTo(X + sx * 40, E[n][1] - 0); E.slice().reverse().forEach(function (p) { c.lineTo(p[0], p[1]); }); c.lineTo(E[0][0], Y + sy * 40); c.closePath(); } }, in: function (c, w, h) { if (u <= 0 || u >= 1) return; c.save(); drr(c, -w / 2, -h / 2, w, h, 8); c.clip(); [["#1d0f0c", 22], ["#a32a10", 13], ["#ff9d2a", 8], ["#fff0b0", 3.4]].forEach(function (z) { KIT.trail(c, E, z[0], z[1]); }); c.restore(); } }, q));
  if (u <= 0.01 || u >= 0.98) return; var x0 = q.x === undefined ? k.x : q.x, y0 = q.y === undefined ? k.y : q.y, F = []; E.forEach(function (p, j) { if (j % 2 || Math.abs(p[0]) > k.w / 2 + 2 || Math.abs(p[1]) > k.h / 2 + 2) return; F.push([x0 + p[0], y0 + p[1] + 5, (0.62 + 0.3 * rnd(j + i)) * Math.min(1, 0.35 + R / 150), j]); }); [1, 2, 3].forEach(function (z) { F.forEach(function (f) { fflame(c, f[0], f[1], f[2], t, f[3] + i, 1, 0, z); }); });
}
/* a fireball with a burning tail; r = the way it flies (radians) */
function fball(c, x, y, R, r, t, i) {
  fglow(c, x, y, R * 3.4, "255,140,40", 0.75); c.save(); c.translate(x, y); c.rotate(r + Math.PI);
  [[1.12, 5.2, BA.o, 2.6], [1.12, 5.2, FF.r, 0], [0.8, 3.9, FF.o, 0], [0.46, 2.5, FF.y, 0]].forEach(function (q) { var w = R * q[0] + q[3], l = R * q[1] + q[3], f = function (n) { return R * 0.3 * Math.sin(t * 26 + n * 2.1 + i); }; c.beginPath(); c.moveTo(0, -w); c.bezierCurveTo(l * 0.3, -w * 1.02, l * 0.42, -w * 0.5 + f(1), l * 0.66, -w * 0.72 + f(2)); c.quadraticCurveTo(l * 0.52, -w * 0.22, l + f(3), f(4) * 0.8); c.quadraticCurveTo(l * 0.5, w * 0.24, l * 0.72, w * 0.66 + f(5)); c.bezierCurveTo(l * 0.42, w * 0.52 + f(6), l * 0.3, w * 1.02, 0, w); c.arc(0, 0, w, Math.PI / 2, Math.PI * 1.5); c.closePath(); c.fillStyle = q[2]; c.fill(); });
  eoval(c, -R * 0.12, 0, R * 0.36, R * 0.36, "#fffbe6"); c.restore();
}
DL.spark = {
  draw: { hit: 0.5, w: "Each card falls from the sky as a fireball with a burning tail and slams into its place with a small blast. The flames burn away and leave the card, its glowing edges cooling down.",
    fx: function (c, t, G) {
      G.N.forEach(function (i, j) {
        var k = G.k[i], T = t - 0.1 * j, H = 0.42, W = k.w / 2, h = k.h / 2, a = [k.x + 250, -90], d = [k.x, k.y], n; if (T <= 0) return;
        if (T < H) { var u = Math.pow(T / H, 1.35), p = mix2(a, d, u); fball(c, p[0], p[1], 27, Math.atan2(d[1] - a[1], d[0] - a[0]), T, i); return; }
        var v = T - H, hot = 1 - up(v, 0.1, 0.62), g = 1 - S(v, 0.5, 0.92), dip = 11 * abump(v, 0, 0.05, 0.06, 0.2), fl = 1 - S(v, 0.2, 0.62), F = [];
        if (g > 0) { c.save(); c.globalAlpha = 0.9 * g * S(v, 0.08, 0.16); drr(c, k.x - W - 3, k.y + dip - h - 3, k.w + 6, k.h + 6, 10); c.lineWidth = 9; c.strokeStyle = "#ff8a22"; c.stroke(); c.restore(); }
        dput(c, G, i, { y: k.y + dip, z: 0.8 + 0.2 * up(v, 0, 0.1), r: 4 * Math.sin(v * 38) * Math.pow(1 - S(v, 0, 0.3), 2), tint: [v < 0.12 ? "#fff0b0" : "#ff9d2a", 0.9 * hot] });
        if (fl > 0.03) { for (n = 0; n < 11; n++) { var X = ((n % 4) / 3 - 0.5) * k.w * (n > 7 ? 0.9 : 1), Y = n < 4 ? -h + 6 : n < 8 ? h - 2 : (n - 9) * 40; if (n > 7) X = (n % 2 ? 1 : -1) * W; F.push([k.x + X, k.y + dip + Y + 6, (0.95 + 0.4 * rnd(n + i)) * Math.min(1, v * 14), n]); } F.sort(function (a, b) { return a[1] - b[1]; }); [1, 2, 3].forEach(function (z) { F.forEach(function (f) { fflame(c, f[0], f[1], f[2] * fl, T, f[3] + i, 1.1, 0, z); }); }); }
        var b = S(v, 0, 0.24), o = 1 - S(v, 0.1, 0.26), R = 50 + 56 * KIT.ez(b); fflash(c, T, H, k.x, k.y, 190, 0.3); if (o > 0) { c.save(); c.globalAlpha = o; fstar(c, k.x, k.y, R, 11, FF.r, 3, i); fstar(c, k.x, k.y, R * 0.76, 11, FF.o, 0, i); fstar(c, k.x, k.y, R * 0.5, 11, "#fff3b8", 0, i); c.restore(); } fspk(c, T, H, k.x, k.y, 150, 12, 0.6);
      });
    } },
  disc: { hit: 0.72, w: "A single spark sails down and lands on a corner of the card. The fire eats its way across with a glowing edge, and black ash falls.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], u = 0.03 * S(t, 0.22, 0.3) + 0.97 * Math.pow(S(t, 0.28, 1.2), 1.25), X = k.x + k.w / 2, Y = k.y - k.h / 2, a = S(t, 0, 0.22), n; if (u < 1) burn(c, t, G, i, t < 0.22 ? 0 : u, { r: 1.5 * Math.sin(t * 13) * S(t, 0.4, 0.8) }, 1, -1);
      if (a < 1) { var p = [X + 70 * (1 - a) - 6, Y - 120 * (1 - a) + 26 * Math.sin(a * 3.1) + 6]; fglow(c, p[0], p[1], 40, "255,170,60", 0.9); fflame(c, p[0], p[1] + 6, 0.5, t, 1); } fflash(c, t, 0.22, X, Y, 70, 0.25);
      for (n = 0; n < 11; n++) { var T = 0.42 + n * 0.075, v = (t - T) / 0.55; if (v <= 0 || v >= 1) continue; c.save(); c.globalAlpha = 1 - S(v, 0.7, 1); c.translate(X - ((n / 11) * 0.6 + 0.4 * rnd(n * 7 + 3)) * k.w * 0.95 + 14 * Math.sin(v * 7 + n), Y + ((n / 11) * 0.4 + 0.35 * rnd(n * 5 + 1)) * k.h + 130 * v * v + 20 * v); c.rotate(v * (n % 2 ? 4 : -5) + n); c.scale(1.5, 1.5); sfil(c, "M-9-5L4-8L10 2L-2 8Z", "#574a4d", 2); if (v < 0.6) KIT.trail(c, [[-9, -5], [4, -8], [10, 2]], FF.o, 2.6); c.restore(); }
      femb(c, t, k.x, G.B - 6, k.w, 90, 6, S(t, 0.9, 1.1) * (1 - S(t, 1.25, 1.48)));
    } },
};

/* ---------- Nature ---------- */
DL.nature = {
  draw: { hit: 0.72, w: "Thick vines grow up from below with a big bud at the end of each. The buds open, the cards stand inside them, and the vines sink back and leave the cards in your hand.",
    fx: function (c, t, G) {
      G.N.forEach(function (i, j) {
        var k = G.k[i], T = t - 0.05 * j, s = i % 2 ? 1 : -1, H = k.h / 2, g = up(T, 0, 0.42), op = up(T, 0.38, 0.66), dn = up(T, 0.8, 1.06), out = up(T, 1.04, 1.42), y = G.B - 150 * g + 134 * dn + 150 * out, x = k.x + 9 * s * Math.sin(T * 5) * (1 - dn), z = 3 * Math.min(1, g * 1.3), cz = 0.12 + 0.88 * up(T, 0.42, 0.76);
        var P = dline([[k.x - s * 34, G.B + 60], [k.x - s * 44, G.B - (G.B - y) * 0.36], [x + s * 26, y + (G.B - y) * 0.36 + 8], [x, y]], 5); if (out < 1) { nbud(c, x, y, z, op, 0, 2.6); }
        if (T > 0.42) dput(c, G, i, { x: x + (k.x - x) * dn, y: (y - 14 - (H - 6) * cz) * (1 - dn) + k.y * dn, z: cz, r: 5 * s * (1 - dn) * Math.sin(T * 6) }); if (out < 1) { nvine(c, P, 17, NV, 0.7); nbud(c, x, y, z, op, 1, 2.6); }
        var v = S(T, 0.42, 0.95); if (v > 0 && v < 1) for (var n = 0; n < 5; n++) { var a = -2.9 + n * 0.68, d = 120 * KIT.ez(v); c.save(); c.globalAlpha = 1 - S(v, 0.7, 1); nleaf(c, x + Math.cos(a) * d, G.B - 180 + Math.sin(a) * d * 0.7 + 110 * v * v, 1.3, v * 6 + n, n % 2 ? "#a3c94e" : "#5fae44"); c.restore(); }
      });
      cdust(c, t, 0.02, (box(G, G.N)[0] + box(G, G.N)[1]) / 2, G.B - 4, 9, 60, 0.4);
    } },
  disc: { hit: 0.62, w: "Thorny vines grow over the card from both sides. They pull tight, crush it, and drag it down into the ground.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], sq = up(t, 0.48, 0.68), dn = 290 * Math.pow(S(t, 0.76, 1.14), 2), x = k.x + 2.6 * Math.sin(t * 58) * abump(t, 0.46, 0.54, 0.7, 0.76), y = k.y + dn, W = (k.w / 2) * (1 - 0.42 * sq), H = k.h / 2, u = up(t, 0, 0.48), L = [];
      [-1, 1].forEach(function (s) { var m = function (a, b) { return [x + s * W * a, y + H * b]; }, o = s > 0 ? 0.16 : 0; L.push([[0, dline([[x + s * W * 0.9, G.B + 50], m(1.28, 1), m(1.17, 0.7 - o)], 5)], [1, dline([m(1.17, 0.7 - o), m(0.3, 0.42 - o), m(-0.5, 0.2 - o), m(-1.13, 0.02 - o)], 7)], [0, dline([m(-1.13, 0.02 - o), m(-0.3, -0.2 - o), m(0.6, -0.26 - o), m(1.12, -0.36 - o)], 5)], [1, dline([m(1.12, -0.36 - o), m(0.4, -0.6 - o), m(-0.3, -0.66 - o), m(-0.72, -0.84 - o * 0.4)], 6)]]); });
      var fn = function (n) { return function (P, a, b) { nvine(c, P, 18 - 9 * a, n ? NT : NV, (18 - 9 * b) / (18 - 9 * a)); }; };
      if (dn < 280) { L.forEach(function (q, n) { wind(q, u, 0, fn(n)); }); dput(c, G, i, { x: x, y: y, sx: 1 - 0.42 * sq, r: 5 * sq, tint: ["#1d2a14", 0.3 * sq] }); L.forEach(function (q, n) { wind(q, u, 1, fn(n)); }); }
      var m = up(t, 0.7, 0.86) * (1 - up(t, 1.24, 1.48)); if (m > 0) nmass(c, [-88, -58, -28, 4, 34, 62, 90].map(function (q, n) { return [k.x + q, G.B + 12 - (n % 2 ? 8 : 0), (20 + 6 * Math.sin((n / 6) * 3.1)) * m]; }), ["#4a3524", "#6d4e33", "#8a6844"]); cdust(c, t, 0.98, k.x, G.B - 14, 9, 84, 0.45);
      var v = S(t, 0.6, 1.2); if (v > 0 && v < 1) for (var n = 0; n < 7; n++) { var a = n * 0.9, d = 130 * KIT.ez(v); c.save(); c.globalAlpha = 1 - S(v, 0.7, 1); nleaf(c, k.x + Math.cos(a) * d, k.y + Math.sin(a) * d * 0.8 + 90 * v * v, 1.3, v * 7 + n, ["#5fae44", "#3f8a38", "#a3c94e"][n % 3]); c.restore(); }
    } },
};

/* puts the two scenes of each deck of L at the front of its list; the other deal-cards files use it too */
function add(L) { Object.keys(L).forEach(function (d) { var D = CARDS[d], M = function (q, n, k) { return Object.assign({ id: "deal-" + k + "-" + d, n: n, deal: k, k: 1, T: 1.5, b: [250, 112, 240, 180], x: k === "draw" ? "How cards of this deck come into your hand." : "How a card of this deck leaves your hand." }, q); }; DEAL[d] = L[d]; D.list.unshift(M(Object.assign({ vs: ["Three cards", "One card"] }, L[d].draw), "Draw", "draw"), M(L[d].disc, "Discard", "disc")); }); }
add(DL); /* a soft flash without a hard edge */
var glow = function (c, t, T, x, y, r, col, d) { var u = (t - T) / d; if (u > 0 && u < 1) fglow(c, x, y, r * (0.75 + 0.55 * u), col, 0.95 * (1 - u) * (1 - u)); };
DEALH = { pool: pool, drops: drops, splash: splash, wind: wind, box: box, add: add, glow: glow, tent: tent };
})();
