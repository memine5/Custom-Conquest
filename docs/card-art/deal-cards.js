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
DL.sleet = {
  draw: { hit: 0.85, w: "Black water seeps along the edge of the screen. A wet green tentacle rises for each card, holds it up dripping, sets it down in your hand and slides back into the deep.",
    fx: function (c, t, G) {
      var b = box(G, G.N), wu = up(t, 0, 0.25) * (1 - up(t, 1.25, 1.5)); pool(c, G, b[0] - 40, b[1] + 40, wu, t, WA);
      G.N.forEach(function (i, j) {
        var k = G.k[i], T = t - 0.06 * j, y = akf(T, [0.1, G.B + k.h * 0.6, 0.62, k.y - 62, 0.78, k.y - 54, 0.96, k.y]), r = 5 * Math.sin(T * 7) * (1 - S(T, 0.7, 0.95)), s = i % 2 ? 1 : -1, hold = 1 - 0.55 * up(T, 0.96, 1.1), dn = 230 * up(T, 1.04, 1.36), X = k.x, W = k.w / 2, H = k.h / 2;
        if (T <= 0.1) return; dput(c, G, i, { y: y, r: r * s }); if (dn >= 229) return;
        var P = dline([[X - s * W * 0.3, G.B + 40], [X - s * (W + 10), y + H + 14 + dn * 0.5], [X - s * (W + 17), y + H * 0.42 + dn], [X - s * W * 0.55, y + H * 0.2 + dn], [X + s * W * 0.1, y + H * 0.36 + dn], [X + s * W * 0.62, y + H * 0.24 + dn], [X + s * W * 0.7, y - H * 0.06 + dn], [X + s * W * 0.4, y - H * 0.1 + dn]], 5); slimb(c, dpre(P, hold), 25, 8, s);
        drops(c, T, 0.5, X, y + H, k.w * 0.8, 6, "#4fb3a8");
      });
      splash(c, t, 0.14, (b[0] + b[1]) / 2, G.B, 130, 9, "#4fb3a8");
    } },
  disc: { hit: 0.62, w: "A tentacle shoots up, winds round the card and squeezes until it bends. Then it drags the card down into the black water. A few bubbles, gone.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], sq = up(t, 0.42, 0.62), dn = 300 * Math.pow(S(t, 0.72, 1.12), 2), y = k.y - 16 * up(t, 0.2, 0.45) + dn, x = k.x + 3 * Math.sin(t * 60) * abump(t, 0.42, 0.5, 0.66, 0.74), W = (k.w / 2) * (1 - 0.26 * sq), H = k.h / 2, u = up(t, 0.03, 0.42), r = -7 * sq, wu = up(t, 0, 0.2) * (1 - up(t, 1.25, 1.5));
      var L = [[0, dline([[x - W * 0.2, G.B + 40], [x - W - 16, y + H + 6], [x - W - 15, y + H * 0.62]], 7)], [1, dline([[x - W - 15, y + H * 0.62], [x - W * 0.6, y + H * 0.36], [x + W * 0.4, y + H * 0.42], [x + W + 13, y + H * 0.16]], 7)], [0, dline([[x + W + 13, y + H * 0.16], [x + W * 0.4, y - H * 0.1], [x - W * 0.5, y - H * 0.04], [x - W - 12, y - H * 0.22]], 6)], [1, dline([[x - W - 12, y - H * 0.22], [x - W * 0.4, y - H * 0.46], [x + W * 0.35, y - H * 0.34], [x + W * 0.72, y - H * 0.6], [x + W * 0.3, y - H * 0.74]], 6)]], fn = function (P, a, b) { slimb(c, P, 27 - 18 * a, 27 - 18 * b, 1); };
      if (dn < 290) { wind(L, u, 0, fn); dput(c, G, i, { x: x, y: y, sx: 1 - 0.26 * sq, r: r, sy: 1 + 0.04 * sq, tint: ["#0b2c30", 0.35 * sq] }); wind(L, u, 1, fn); }
      pool(c, G, k.x - 120, k.x + 120, wu, t, WA); splash(c, t, 0.05, k.x - 20, G.B, 70, 7, "#4fb3a8"); splash(c, t, 1, k.x, G.B, 100, 9, "#4fb3a8");
      for (var n = 0; n < 5; n++) { var v = S(t, 1.02 + n * 0.05, 1.32 + n * 0.04), q = [k.x + (n - 2) * 22, G.B - 10 - 60 * v], R = (6 + 3 * rnd(n)) * Math.sin(v * 3.1); if (v > 0 && v < 1) { eoval(c, q[0], q[1], R + 1.8, R + 1.8, BA.o); eoval(c, q[0], q[1], R, R, "#a9e2d6"); eoval(c, q[0] - R * 0.3, q[1] - R * 0.3, R * 0.3, R * 0.3, "#fff"); } }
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
  disc: { hit: 0.62, w: "One of the little stone golems pops up beside the card, leaps, swings its hammer once, and the card bursts into big chunks of stone and dust.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], T = 0.6, s = 1.75, hop = akf(t, [0.26, 0, 0.44, -56, 0.52, -58, T, -40, 0.74, 0]), gx = k.x - k.w / 2 - 34 + 26 * up(t, 0.28, T), up1 = akf(t, [0, 0, 0.2, 1.1, 0.28, 1]) * (1 - up(t, 1.22, 1.46)), A = t < 0.3 ? 20 + 150 * up(t, 0.14, 0.32) : t < 0.48 ? 178 : 178 - 116 * Math.pow(S(t, 0.48, T), 2), n, g;
      if (t < T) dput(c, G, i, { r: 1.4 * Math.sin(t * 40) * S(t, 0.3, 0.5) });
      else for (n = 0; n < 9; n++) { var b = DBRK[n], v = t - T, dx = (b.m[0] * 330 + 130) * v, dy = (b.m[1] * 210 - 190 - 60 * rnd(n)) * v + 620 * v * v; dpiece(c, G, i, n, dx, dy, (n % 2 ? 1 : -1) * 240 * v, { tint: ["#a19b8d", Math.min(0.86, v * 9)], o: 1 - S(t, 1.3, 1.48) }); }
      sgol(c, gx, G.B - 4 + 100 * (1 - up1), G.own, { s: s, t: t, y: hop, a: [t > 0.3 && t < 0.7 ? A - 14 : 24, A], tool: "hammer", r: -14 * abump(t, 0.2, 0.36, 0.46, 0.56) + 16 * abump(t, 0.5, T, 0.7, 0.8), face: t < 0.8 ? "wide" : "", sit: 0.4 * abump(t, 0.16, 0.24, 0.24, 0.3) + 0.35 * abump(t, 0.7, 0.76, 0.76, 0.86) }); cdust(c, t, 0.74, gx, G.B - 8, 7, 30, 0.35);
      g = S(t, T, T + 0.16); if (g > 0 && g < 1) { c.save(); c.globalAlpha = 1 - g; fstar(c, k.x - 6, k.y - 20, 60 + 60 * g, 10, "#fff3cf", 0, 1); c.restore(); } cdust(c, t, T, k.x, k.y + 30, 11, 92, 0.62); cdust(c, t, T + 0.04, k.x, G.B - 14, 9, 80, 0.6);
    } },
};

/* ---------- Smoke ---------- */
DL.smoke = {
  draw: { hit: 0.62, w: "Tall shadows with pale slit eyes rise from the edge of the screen. Each pulls a card out of its cloak, sets it down before you, and slides back into the dark.",
    fx: function (c, t, G) {
      G.N.forEach(function (i, j) {
        var k = G.k[i], T = t - 0.05 * j, u = up(T, 0, 0.32) * (1 - up(T, 1.12, 1.42)), o = up(T, 0.36, 0.86), z = 0.14 + 0.86 * o, y = G.B - 140 + (k.y - G.B + 140) * o - 24 * Math.sin(o * 3.14), a = akf(T, [0.2, 22, 0.36, -52, 0.5, -44, 0.85, -14, 1.1, 20]), s = 4.4;
        KSM.mshad(c, k.x, G.B + 4, { u: u, s: s, t: T, i: i, a: [-14 - 6 * u, a], eye: S(T, 0.26, 0.36) * (1 - S(T, 1.1, 1.2)), r: 3 * Math.sin(T * 5 + i) });
        if (o > 0) dput(c, G, i, { y: y, z: z, r: 14 * (1 - o) * (j % 2 ? 1 : -1), tint: ["#241636", 1 - o] }); KSM.mburst(c, T, 0.02, k.x, G.B - 6, 74, 8, 0.5); KSM.mburst(c, T, 1.2, k.x, G.B - 4, 70, 8, 0.3);
      });
    } },
  disc: { hit: 0.6, w: "The card’s own shadow comes loose behind it and opens its eyes. It wraps itself round the card, pulls it flat into the ground, and only smoke is left.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], W = k.w / 2, H = k.h / 2, r = up(t, 0, 0.32), cv = up(t, 0.4, 0.68), fl = up(t, 0.82, 1.1), y0 = G.B - 8, sy = 1 - 0.97 * fl, sx = 1 + 0.25 * fl;
      var shape = function (g) { var w = W + 16 * r + 6, h = 2 * H + 46 * r, q = function (n) { return 5 * Math.sin(t * 9 + n * 2); }; return "M" + -w + " 6C" + (-w - 6 + q(1)) + " " + -h * 0.4 + " " + (-w + 2) + " " + -h * 0.7 + " " + (-w * 0.72 + q(2)) + " " + -h + "C" + -w * 0.5 + " " + (-h - 26 - q(3)) + " " + -w * 0.2 + " " + (-h - 10) + " " + (q(4)) + " " + (-h - 34 * r) + "C" + w * 0.26 + " " + (-h - 8) + " " + w * 0.52 + " " + (-h - 24 + q(5)) + " " + (w * 0.74 + q(1)) + " " + -h + "C" + (w + 3) + " " + -h * 0.7 + " " + (w + 6 - q(2)) + " " + -h * 0.4 + " " + w + " 6Z"; };
      if (fl < 1) { c.save(); c.translate(k.x + 10 * r * (1 - cv), y0); c.scale(sx, sy); sfil(c, shape(), "#36264f", 3); c.restore();
        if (cv < 1) dput(c, G, i, { r: 2 * Math.sin(t * 30) * S(t, 0.36, 0.5) });
        if (cv > 0) { c.save(); c.translate(k.x, y0); c.scale(sx, sy); c.beginPath(); [-1, 1].forEach(function (s) { var e = (W + 40) * (1 - cv); c.moveTo(s * (W + 60), 30); c.lineTo(s * (W + 60), -400); c.lineTo(s * e, -400); for (var n = 0; n <= 8; n++) c.lineTo(s * (e + (n % 2 ? 14 : 0)), -400 + n * 54); c.closePath(); }); c.clip("nonzero"); sfil(c, shape(), "#2c1e42", 3); KIT.trail(c, [[-W * 0.7, -40], [-W * 0.62, -120], [-W * 0.7, -180]], "#6f5c97", 5); c.restore(); }
        c.save(); c.translate(k.x, y0); c.scale(sx, sy); KSM.meyes(c, [-2, -2 * H - 18 * r + 70 * cv], 3.3, S(t, 0.2, 0.32) * (1 - fl), 1, 6); c.restore(); }
      if (fl > 0) { c.save(); KSM.mpool(c, k.x, y0, W * 1.5 * (1 - up(t, 1.2, 1.46)), fl); c.restore(); } KSM.mburst(c, t, 0.98, k.x, y0 - 6, 96, 9, 0.5);
    } },
};

/* ---------- Spark ---------- */
/* a card that burns from its corner (sx, sy): u = how much is gone */
function burn(c, t, G, i, u, q, sx, sy) {
  var k = G.k[i], R = 1.13 * Math.hypot(k.w, k.h) * u, X = (sx * k.w) / 2, Y = (sy * k.h) / 2, n = 13, E = [], j; for (j = 0; j <= n; j++) { var a = (j / n) * 1.5708, rr = R * (1 + 0.1 * Math.sin(j * 2.3 + i) + 0.06 * Math.sin(j * 5.1 + 2)); E.push([X - sx * Math.cos(a) * rr, Y - sy * Math.sin(a) * rr]); }
  dput(c, G, i, Object.assign({ rule: "evenodd", clip: function (c, w, h) { c.rect(-w, -h, 2 * w, 2 * h); if (u > 0) { c.moveTo(X + sx * 40, Y + sy * 40); c.lineTo(X + sx * 40, E[n][1] - 0); E.slice().reverse().forEach(function (p) { c.lineTo(p[0], p[1]); }); c.lineTo(E[0][0], Y + sy * 40); c.closePath(); } }, in: function (c, w, h) { if (u <= 0 || u >= 1) return; c.save(); drr(c, -w / 2, -h / 2, w, h, 8); c.clip(); [["#1d0f0c", 22], ["#a32a10", 13], ["#ff9d2a", 8], ["#fff0b0", 3.4]].forEach(function (z) { KIT.trail(c, E, z[0], z[1]); }); c.restore(); } }, q));
  if (u <= 0.01 || u >= 0.98) return; var x0 = q.x === undefined ? k.x : q.x, y0 = q.y === undefined ? k.y : q.y, F = []; E.forEach(function (p, j) { if (j % 2 || Math.abs(p[0]) > k.w / 2 + 2 || Math.abs(p[1]) > k.h / 2 + 2) return; F.push([x0 + p[0], y0 + p[1] + 5, (0.62 + 0.3 * rnd(j + i)) * Math.min(1, 0.35 + R / 150), j]); }); [1, 2, 3].forEach(function (z) { F.forEach(function (f) { fflame(c, f[0], f[1], f[2], t, f[3] + i, 1, 0, z); }); });
}
function ash(c, x, y, w, h, hot) { if (h < 1) return; var n = 12, P = [], i, k; for (i = 0; i <= n; i++) { k = i / n; P.push([x + (k - 0.5) * w, y - h * 1.35 * Math.pow(Math.sin(k * 3.1416), 0.7) * (0.86 + 0.24 * rnd(i + 2))]); } P = dline(P, 4); [[mapMix("#3a3234", "#a32a10", hot), 0], [mapMix("#574c50", "#e8541c", hot), 9], [mapMix("#6e6366", "#ffb03a", hot * hot), 21]].forEach(function (q) { c.beginPath(); c.moveTo(P[0][0] + q[1] * 2.4, y + 30); P.forEach(function (p) { c.lineTo(x + (p[0] - x) * (1 - q[1] / 90), p[1] + q[1]); }); c.lineTo(P[P.length - 1][0] - q[1] * 2.4, y + 30); c.closePath(); c.fillStyle = q[0]; c.fill(); if (!q[1]) { c.lineWidth = 3; c.strokeStyle = BA.o; c.stroke(); } }); }
DL.spark = {
  draw: { hit: 0.66, w: "A heap of ash glows and bursts open. The cards shoot up out of it, burning backwards: the fire runs over them and leaves them whole, with glowing edges that cool down.",
    fx: function (c, t, G) {
      var b = box(G, G.N), m = (b[0] + b[1]) / 2, w = b[1] - b[0], hot = up(t, 0.05, 0.32), gone = up(t, 1.02, 1.4); fglow(c, m, G.B - 20, w * 0.7, "255,130,40", 0.5 * hot * (1 - gone));
      G.N.forEach(function (i, j) { var k = G.k[i], T = t - 0.05 * j; if (T < 0.34) return; var y = akf(T, [0.34, G.B + k.h * 0.4, 0.64, k.y - 66, 0.74, k.y - 62, 0.98, k.y]), u = 1 - up(T, 0.38, 0.96), h = (1 - S(T, 1, 1.42)) * S(T, 0.8, 0.95); if (h > 0) { c.save(); c.globalAlpha = 0.9 * h * (1 - u); drr(c, k.x - k.w / 2 - 3, y - k.h / 2 - 3, k.w + 6, k.h + 6, 10); c.lineWidth = 9; c.strokeStyle = "#ff8a22"; c.stroke(); c.restore(); } burn(c, t, G, i, u, { y: y, r: (j % 2 ? 1 : -1) * 9 * (1 - up(T, 0.4, 0.9)), tint: ["#ff9d2a", 0.55 * (1 - up(T, 0.6, 1.2))] }, j % 2 ? 1 : -1, 1); });
      if (gone < 1) ash(c, m, G.B + 14 + 50 * gone, w * 0.92 + 40, (34 + 8 * abump(t, 0.2, 0.3, 0.32, 0.36)) * up(t, 0, 0.14), 0.75 * hot * (1 - S(t, 0.5, 0.95)));
      G.N.forEach(function (i, j) { var T = 0.34 + 0.05 * j; fspk(c, t, T, G.k[i].x, G.B - 26, 120, 10, 0.6); var g = S(t, T, T + 0.16); if (g > 0 && g < 1) { c.save(); c.globalAlpha = 1 - g; fstar(c, G.k[i].x, G.B - 20, 40 + 44 * g, 9, FF.o, 0, i); fstar(c, G.k[i].x, G.B - 20, 24 + 30 * g, 9, "#fff3b8", 0, i); c.restore(); } });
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

Object.keys(DL).forEach(function (d) { var D = CARDS[d], M = function (q, n, k) { return Object.assign({ id: "deal-" + k + "-" + d, n: n, deal: k, k: 1, T: 1.5, b: [250, 112, 240, 180], x: k === "draw" ? "How cards of this deck come into your hand." : "How a card of this deck leaves your hand." }, q); }; DEAL[d] = DL[d]; D.list.unshift(M(Object.assign({ vs: ["Three cards", "One card"] }, DL[d].draw), "Draw", "draw"), M(DL[d].disc, "Discard", "disc")); });
})();
