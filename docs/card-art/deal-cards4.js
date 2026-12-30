/* ===== Drawing and discarding, last part: Plague, Nebula, Forge, Illusion and the Treasure cards. Helpers: deal-kit.js and DEALH of deal-cards.js ===== */
(function () {
var S = KIT.seg, up = fseg, rnd = KIT.rnd, box = DEALH.box, DL = {};

/* ---------- Plague ---------- */
DL.undead = {
  draw: { hit: 0.62, w: "Sick green mist full of flies creeps in and rises over your hand. The mist forms a skull for a moment. Then it draws away to both sides, and where it was the cards stand.",
    fx: function (c, t, G) {
      var b = box(G, G.N), cx = (b[0] + b[1]) / 2, w = (b[1] - b[0]) / 2, n = G.N.length > 1 ? 8 : 4, Q = [], r, i, a = 1 - S(t, 1.3, 1.48); if (t > 0.6) G.N.forEach(function (i, j) { dput(c, G, i, { tint: ["#5b7440", 0.6 * (1 - S(t, 0.85, 1.35))] }); });
      for (r = 0; r < 4; r++) for (i = 0; i < n; i++) { var k = (i + (r % 2 ? 0.5 : 0)) / (n - 0.5) * 2 - 1, d = Math.abs(k), g = up(t, 0.02 + 0.09 * r + 0.1 * (1 - d) * (r ? 0.4 : 1), 0.3 + 0.09 * r), e = up(t, 0.72 + 0.22 * d + 0.03 * r, 1.06 + 0.26 * d); Q.push([cx + k * (w + 6) + (k < 0 ? -1 : 1) * 60 * e + 5 * Math.sin(t * 5 + i * 2 + r), G.B - 4 - r * 56 + 5 * Math.cos(t * 4 + i) + 26 * e, (36 + 9 * rnd(i + r * 7)) * g * (1 - e)]); }
      pgmist(c, Q, 0.97 * a, null, 1.12); var u = up(t, 0.4, 0.58) * (1 - up(t, 0.8, 0.98)); if (u > 0) pgskull(c, cx, G.k[0].y - 6, 1.55, u, t, { op: 0.9 * abump(t, 0.52, 0.62, 0.74, 0.86) }); pgflies(c, t, cx, G.k[0].y + 40, w, 150, 9, S(t, 0.1, 0.3) * (1 - S(t, 1.15, 1.4)));
    } },
  disc: { hit: 0.7, w: "Black rot eats its way in from the edges and the colours go. The card sags, crumbles and falls apart, and a wisp of green mist rises from what is left.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], u = S(t, 0.04, 0.68), T = 0.66, v = t - T, n, sg = up(t, 0.34, 0.68), rot = function (c, w, h) { if (u <= 0) return; var P = [], n = 16, q; for (q = 0; q < n; q++) { var a = (q / n) * 6.283 + 0.2, m = Math.pow(Math.pow(Math.abs(Math.cos(a)), 6) + Math.pow(Math.abs(Math.sin(a)), 6), -1 / 6), e = 1.04 - (0.95 * u) * (0.75 + 0.5 * rnd(q + 3)); P.push([Math.cos(a) * m * (w / 2) * Math.max(0.02, e), Math.sin(a) * m * (h / 2) * Math.max(0.02, e)]); } var path = function () { c.beginPath(); P.forEach(function (p, i) { var z = P[(i + 1) % n], m = [(p[0] + z[0]) / 2, (p[1] + z[1]) / 2]; i ? c.quadraticCurveTo(p[0], p[1], m[0], m[1]) : c.moveTo(m[0], m[1]); }); var p = P[0], z = P[1]; c.quadraticCurveTo(p[0], p[1], (p[0] + z[0]) / 2, (p[1] + z[1]) / 2); }; c.save(); drr(c, -w / 2, -h / 2, w, h, 8); c.clip(); path(); c.rect(w, -h, -2 * w, 2 * h); c.fillStyle = PGC.k[1]; c.fill("evenodd"); path(); c.lineWidth = 9; c.strokeStyle = PGC.k[0]; c.stroke(); c.lineWidth = 3; c.strokeStyle = "#8f9a52"; c.stroke(); c.restore(); };
      if (v < 0) { dput(c, G, i, { y: k.y + 8 * sg, sy: 1 - 0.07 * sg, sx: 1 + 0.03 * sg, r: -5 * sg, tint: ["#6b6a58", 0.6 * u], in: rot }); for (n = 0; n < 4; n++) { var a = 1.5 * n + 0.6; if (u > 0.2) pgbub(c, t, k.x + Math.cos(a) * k.w * 0.4, k.y + Math.sin(a) * k.h * 0.36, 9, n); } }
      else for (n = 0; n < 9; n++) { var d = DBRK[n].m, f = Math.max(0, v - 0.05 * ((8 - n + (n % 3)) % 9) * 0.6); dpiece(c, G, i, n, d[0] * 60 * f, 8 + 620 * f * f, -5 + d[0] * 240 * f, { tint: [n % 2 ? "#2c2a1c" : "#403d28", 0.94], z: Math.max(0.2, 1 - 0.9 * f), o: 1 - S(f, 0.34, 0.5) }); }
      cdust(c, t, T + 0.22, k.x, G.B - 8, 7, 80, 0.45); var m = up(t, 0.74, 0.98) * (1 - S(t, 1.2, 1.46)); if (m > 0) { var Q = []; for (n = 0; n < 6; n++) Q.push([k.x + 26 * Math.sin(n * 1.1 + t * 3) * (0.5 + n * 0.14), G.B - 14 - n * 34 * up(t, 0.74, 1.3), (25 - 3.4 * n) * m]); pgmist(c, Q, 0.95 * m, null, 1.1); } pgflies(c, t, k.x, k.y + 20, 70, 130, 5, S(t, 0.2, 0.4) * (1 - S(t, 1.1, 1.4)));
    } },
};

/* ---------- Nebula ---------- */
/* a window of night sky behind the cards */
function sky(c, x0, y0, w, h, u, t) { if (u <= 0.01) return; var W = w * u, H = h * (0.3 + 0.7 * u), x = x0 + (w - W) / 2, y = y0 + (h - H) / 2, i; c.save(); drr(c, x, y, W, H, Math.min(W, H) * 0.28); var g = c.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, NQ.d); g.addColorStop(0.6, NQ.n); g.addColorStop(1, NQ.m); c.fillStyle = g; c.fill(); c.save(); c.clip(); [[0.2, 0.3, "183,107,232"], [0.52, 0.72, "90,130,255"], [0.84, 0.34, "255,143,208"]].forEach(function (q) { fglow(c, x0 + w * q[0], y0 + h * q[1], h * 0.62, q[2], 0.5); }); for (i = 0; i < 16; i++) nqtw(c, x0 + w * ((i * 0.618 + 0.1) % 1), y0 + h * rnd(i + 5), 5 + 5 * rnd(i + 2) + 1.6 * Math.sin(t * 5 + i), i % 3 ? NQ.w : NQ.g, 0.85); c.restore(); c.lineWidth = 3.4; c.strokeStyle = BA.o; c.stroke(); c.restore(); }
DL.stars = {
  draw: { hit: 0.85, w: "Your hand becomes a piece of night sky. Stars light up at the corners of each card, glowing threads run from one to the next, and the shape between them fills in and is the card.",
    fx: function (c, t, G) {
      var b = box(G, G.N), k0 = G.k[0], sk = up(t, 0, 0.24) * (1 - up(t, 1.22, 1.46)); sky(c, b[0] - 32, k0.y - k0.h / 2 - 28, b[1] - b[0] + 64, k0.h + 60, sk, t);
      G.N.forEach(function (i, j) {
        var k = G.k[i], T = 0.2 + 0.07 * j, W = k.w / 2, H = k.h / 2, C = [[-W, -H], [W, -H], [W, H], [-W, H]].map(function (q) { return [k.x + q[0], k.y + q[1]]; }), f = S(t, T + 0.44, T + 0.72), e = 1 - S(t, 1.12 + 0.04 * j, 1.36 + 0.04 * j); if (f > 0) { fglow(c, k.x, k.y, 150, "150,170,255", 0.7 * abump(t, T + 0.44, T + 0.6, T + 0.7, T + 0.95)); dput(c, G, i, { o: f, tint: [NQ.l, 0.8 * (1 - S(t, T + 0.62, T + 0.92))] }); }
        C.forEach(function (p, n) { var A = T + 0.06 * n, z = C[(n + 1) % 4], u = up(t, A + 0.1, A + 0.3); if (u > 0 && e > 0) { c.save(); c.globalAlpha *= e; var Q = [p, mix2(p, z, u)]; KIT.trail(c, Q, "rgba(150,170,255,.4)", 13); KIT.trail(c, Q, mapMix(G.own, "#ffffff", 0.35), 5); KIT.trail(c, Q, "#ffffff", 2); c.restore(); } }); C.forEach(function (p, n) { var A = T + 0.06 * n, z = akf(t, [A, 0, A + 0.1, 1.35, A + 0.18, 1]) * e; if (z > 0.03) { fglow(c, p[0], p[1], 34 * z, "255,240,190", 0.9); nqtw(c, p[0], p[1], 21 * z + 2, BA.o); nqtw(c, p[0], p[1], 17 * z, n % 2 ? NQ.g : NQ.w); } });
      });
    } },
  disc: { hit: 0.7, w: "A small black hole opens in the middle of the card. The card bends, twists round it and is swallowed. A ring of light is the last thing you see.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], h = [k.x, k.y - 6], R = 27 * akf(t, [0.04, 0, 0.26, 1, 0.8, 1.25, 1.02, 1.35, 1.12, 0]), n, N = 16, ring = function (a, b) { if (R < 2) return; c.save(); c.translate(h[0], h[1]); c.rotate(-0.32 + 0.1 * Math.sin(t * 3)); [[BA.o, 16], ["#ff8a3c", 11], ["#ffd27a", 6], ["#ffffff", 2]].forEach(function (q) { c.beginPath(); c.ellipse(0, 0, R * 2.05, R * 0.62, 0, a, b); c.lineWidth = (q[1] * R) / 27; c.strokeStyle = q[0]; c.stroke(); }); c.restore(); };
      fglow(c, h[0], h[1], R * 5, "170,120,255", 0.7); if (t < 1.06) for (n = 0; n < N; n++) { var d = Math.abs(n + 0.5 - N / 2) / (N / 2), p = Math.pow(S(t, 0.24 + 0.2 * d, 0.78 + 0.26 * d), 1.7); if (p >= 0.99) continue; (function (a, b) { dput(c, G, i, { x: k.x + (h[0] - k.x) * p, y: k.y + (h[1] - k.y) * p, z: 1 - p, sx: 1 - 0.45 * p, r: 260 * p * (1.25 - d * 0.6), tint: ["#2a1a5e", 0.7 * p], clip: function (c, w, h) { c.rect(-w, -h / 2 + (h * a) / N, 2 * w, h / N + 0.8); } }); })(n, n + 1); }
      ring(3.1416, 6.2832); if (R > 1) { eoval(c, h[0], h[1], R + 3.4, R + 3.4, "#ffd9a0"); eoval(c, h[0], h[1], R, R, "#07040f"); } ring(0, 3.1416);
      for (n = 0; n < 8; n++) { var v = ((t * 1.5 + n * 0.125) % 1), a = n * 0.785 + v * 3.2, r = 130 * (1 - v) + R * 0.6; if (R > 8) nqtw(c, h[0] + Math.cos(a) * r, h[1] + Math.sin(a) * r * 0.8, 9 * (1 - v) + 2, NQ.l, S(t, 0.2, 0.4)); }
      KIT.ring(c, t, 1.06, h[0], h[1], 118, "#cfe0ff", 0.4, 9); KIT.ring(c, t, 1.1, h[0], h[1], 80, "#ffd27a", 0.36, 6); DEALH.glow(c, t, 1.06, h[0], h[1], 90, "255,255,255", 0.24);
    } },
};

/* ---------- Forge ---------- */
DL.forge = {
  draw: { hit: 0.46, w: "The great press rises with glowing sheets of steel on its anvil. The hammer comes down once for all of them. They spring into your hand, still red hot, and cool into cards.",
    fx: function (c, t, G) {
      var b = box(G, G.N), cx = (b[0] + b[1]) / 2, z = 1.5, T = 0.44, u = up(t, 0, 0.24) * (1 - Math.pow(S(t, 0.72, 1.08), 2)), h = mfham(t, [T]); if (u > 0) mfmach(c, cx, G.B, z, u, t, { h: h, sm: 0.5, sh: 2 * Math.sin(t * 70) * abump(t, T, T + 0.01, T + 0.05, T + 0.16) });
      if (t < T + 0.02 && u > 0) G.N.forEach(function (i, j) { var y = G.B - 41 * z - j * 7 + 168 * z * (1 - u); sfil(c, "M" + (cx - 34) + " " + (y - 7) + "H" + (cx + 34) + "L" + (cx + 38) + " " + y + "H" + (cx - 38) + "Z", j % 2 ? "#ffb347" : "#ff8a2e", 3); });
      else G.N.forEach(function (i, j) { var k = G.k[i], v = S(t, T + 0.02 + 0.03 * j, T + 0.36 + 0.03 * j), p = KIT.arcPos(v, cx, G.B - 62 * z, k.x, k.y, 90), hot = 1 - S(t, 0.86 + 0.05 * j, 1.36), zz = 0.35 + 0.65 * KIT.ez(v); fglow(c, p[0], p[1], 150 * zz, "255,130,40", 0.8 * hot); dput(c, G, i, { x: p[0], y: p[1], z: zz, sy: 0.35 + 0.65 * v, r: (k.x < cx - 5 ? -1 : k.x > cx + 5 ? 1 : 0) * 180 * (1 - v), tint: [mapMix("#ff6a1e", "#ffd98a", Math.max(0, hot * 1.5 - 0.5)), Math.min(0.96, hot * 1.15)] }); mfsteam(c, t, T + 0.36 + 0.03 * j, k.x, k.y - 70, 46, 0.6); });
      mfblow(c, t, T, cx, G.B - 40 * z, z, 1.4); mfsparks(c, t, T, cx, G.B - 40 * z, 1.7); cdust(c, t, 0.06, cx, G.B - 4, 7, 110, 0.4);
    } },
  disc: { hit: 0.56, w: "Two big gears turn up from below, one on each side. They catch the card and pull it down between their teeth, with sparks and flying scraps.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], g = up(t, 0, 0.24) * (1 - up(t, 1.14, 1.42)), y = G.B - 4 + 130 * (1 - g), p = S(t, 0.3, 1.02), a = t * 4.4, dn = 250 * p, sh = 2 * Math.sin(t * 74) * S(t, 0.3, 0.34) * (1 - p), n, mth = y - 34;
      if (p < 1) { c.save(); c.beginPath(); c.rect(0, 0, G.W, y + 6); c.clip(); dput(c, G, i, { x: k.x + sh, y: k.y + dn, sx: 1 - 0.3 * S(p, 0, 0.5), r: sh * 0.8 }); c.restore(); }
      [-1, 1].forEach(function (s) { mfgear(c, k.x + s * 74, y, 74, s < 0 ? a : -a + 0.28, s < 0 ? MF.b : MF.r, 11); }); if (p > 0 && p < 1) { fglow(c, k.x, mth, 70, "255,150,50", 0.75); [0, 1, 2].forEach(function (n) { mfsparks(c, t, 0.32 + 0.22 * n, k.x, mth, 1.25); }); }
      for (n = 0; n < 11; n++) { var T = 0.36 + n * 0.06, v = t - T; if (v <= 0 || v > 0.55) continue; var s = n % 2 ? 1 : -1; c.save(); c.globalAlpha *= 1 - S(v, 0.4, 0.55); c.translate(k.x + s * (20 + (150 + 120 * rnd(n)) * v), mth - (330 + 120 * rnd(n + 4)) * v + 760 * v * v); c.rotate(v * 12 * s + n); sfil(c, n % 3 ? "M-9-7L8-9L10 5L-6 8Z" : "M-8 6L0-10L9 5Z", n % 3 === 1 ? "#4a464d" : mapMix("#1c120e", G.own, 0.62), 2.8); c.restore(); }
    } },
};

/* ---------- Illusion ---------- */
DL.illusion = {
  draw: { hit: 0.66, w: "A top hat stands on its head in front of you, and a cane taps it twice. A white glove reaches in, pulls the cards out like a fan and lets them glide into their places.",
    fx: function (c, t, G) {
      var b = box(G, G.N), cx = (b[0] + b[1]) / 2, HY = 366, z = 2.1 * akf(t, [0, 0, 0.12, 1.1, 0.18, 1]) * (1 - S(t, 0.86, 0.94)), tap = abump(t, 0.17, 0.215, 0.22, 0.28) + abump(t, 0.29, 0.335, 0.34, 0.4), ca = S(t, 0.1, 0.16) * (1 - S(t, 0.4, 0.5)), N = G.N.length, zz = 0.62;
      if (z > 0.05) vbhat(c, cx, HY + 3 * tap, z, 0, -1, { glow: up(t, 0.3, 0.42) }); vbpuff(c, t, 0.86, cx, HY + 46, 84); if (ca > 0) vbcane(c, cx + 150 - 18 * tap, HY - 118 + 26 * tap, 1.7, 48 + 22 * tap, ca); [0.215, 0.335].forEach(function (T) { vbtwink(c, t, T, cx + 40, HY - 10, 40); });
      var gd = up(t, 0.34, 0.48), gu = up(t, 0.5, 0.72), hy = -20 + (HY - 30 + 20) * gd - 226 * gu, ga = S(t, 0.34, 0.4) * (1 - S(t, 0.88, 1.02)), piv = [cx, hy + 30];
      if (t > 0.5) G.N.forEach(function (i, j) { var k = G.k[i], f = up(t, 0.76 + 0.05 * j, 1.1 + 0.05 * j), an = (j - (N - 1) / 2) * -24 * up(t, 0.56, 0.76), R = (an * Math.PI) / 180, L = k.h * zz * 0.46, x = piv[0] - Math.sin(R) * L, y = piv[1] + Math.cos(R) * L; c.save(); if (f <= 0) { c.beginPath(); c.rect(0, 0, G.W, HY + 2); c.clip(); } dput(c, G, i, { x: x + (k.x - x) * f, y: y + (k.y - y) * f + 24 * Math.sin(f * 3.1416) * (j % 2 ? -1 : 1), z: zz + (1 - zz) * f, r: an * (1 - f) + 9 * Math.sin(f * 6.283) }); c.restore(); });
      if (ga > 0) { c.save(); if (t < 0.52) { c.beginPath(); c.rect(0, 0, G.W, HY + 2); c.clip(); } vbglove(c, piv[0], hy - 4 - 60 * S(t, 0.86, 1.02), 1.6, 180, 1, ptmix(PTP.hold, PTP.open, up(t, 0.76, 0.86)), { a: ga }); c.restore(); } G.N.forEach(function (i, j) { vbtwink(c, t, 0.98 + 0.035 * j, G.k[i].x + 40, G.k[i].y - 60, 44); });
    } },
  disc: { hit: 0.72, w: "The card turns round and is only a painted piece of cardboard on a wooden stand. It wobbles, tips over flat, and is gone in a puff of purple smoke.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], f = S(t, 0.04, 0.32), q = Math.cos(KIT.ez(f) * 6.283), cut = f > 0.5, T = 0.72, w = 5 * Math.sin((t - 0.32) * 24) * S(t, 0.32, 0.38) * (1 - S(t, 0.5, 0.56)), fl = Math.pow(S(t, 0.52, T), 2), sy = Math.max(0.05, Math.cos(fl * 1.5)), by = k.y + k.h / 2 - 2, a = 1 - S(t, T + 0.08, T + 0.2);
      if (a > 0) { c.save(); c.globalAlpha *= a; c.translate(k.x, by); c.rotate((w * Math.PI) / 180); c.scale(1, sy); if (cut && fl < 0.6) { c.save(); c.scale(Math.max(0.1, Math.abs(q)), 1); vbprop(c, k.w * 0.36, 2, 2); c.restore(); } c.scale(Math.abs(q) < 0.04 ? 0.04 : Math.abs(q), 1); c.translate(0, -k.h / 2); if (cut) { drr(c, -k.w / 2 - 8, -k.h / 2 - 8, k.w + 16, k.h + 12, 15); c.fillStyle = VB.c; c.fill(); c.lineWidth = 3.4; c.strokeStyle = BA.o; c.stroke(); } dput(c, G, i, { x: 0, y: 0, z: cut ? 0.96 : 1 }); c.restore(); }
      cdust(c, t, T, k.x, G.B - 10, 7, 90, 0.35); vbpuff(c, t, T + 0.05, k.x, G.B - 44, 104); vbpuff(c, t, T + 0.1, k.x + 10, G.B - 74, 70); vbtwink(c, t, T + 0.2, k.x + 30, G.B - 100, 60);
    } },
};

/* ---------- Treasure ---------- */
/* the iron-bound chest: x, y = middle of its bottom edge, o = open; X.m = 1 it is a Mimic (the lid lifts like a jaw), X.lock 0 to 1 = the lock has sprung off */
function chest(c, x, y, z, o, X) {
  X = X || {}; c.save(); c.translate(x, y); c.rotate((X.r || 0) / 57.3); c.scale(z * (X.sx || 1), z * (X.sy || 1)); var W = "#9a6236", D = "#6b3f22", M = "#b9bfca", MD = "#7c8494", i;
  var lid = function () { sfil(c, "M-37-29V-42C-37-58-24-63 0-63C24-63 37-58 37-42V-29Z", W, 3.2); sfil(c, "M12-62C28-61 37-56 37-42V-29H22C24-42 22-54 12-62Z", D, 0); KIT.trail(c, [[-35, -42], [35, -42]], D, 2.4); [-29, 21].forEach(function (s) { sfil(c, "M" + s + "-" + (s < 0 ? 59 : 61) + "L" + (s + 8) + "-" + (s < 0 ? 61 : 59) + "V-29H" + s + "Z", M, 2.6); }); sfil(c, "M-37-35H37V-29H-37Z", M, 2.6); };
  if (X.m && o > 0.02) { var h = 34 * o; sfil(c, "M-34-26V" + (-30 - h) + "H34V-26Z", "#4a0c18", 3); fglow(c, 0, -30 - h / 2, 30, "255,90,60", 0.5); c.save(); c.translate(0, -h); c.rotate(-0.1 * o); for (i = 0; i < 6; i++) sfil(c, "M" + (-31 + i * 10.4) + "-30h9.6l-4.8 " + (i % 2 ? 12 : 16) + "Z", "#f6ecd2", 2.2); lid(); [-13, 13].forEach(function (s) { eoval(c, s, -45, 7.4, 6.4, BA.o); eoval(c, s, -45, 5, 4.4, "#ffd24a"); eoval(c, s + 1, -44, 1.9, 3.4, BA.o); }); c.restore(); for (i = 0; i < 6; i++) sfil(c, "M" + (-31 + i * 10.4) + "-27h9.6l-4.8-" + (i % 2 ? 15 : 11) + "Z", "#f6ecd2", 2.2); }
  else if (o > 0.02) { var L = 34 * o; sfil(c, "M-37-29L-34 " + (-33 - L) + "C-20 " + (-42 - L) + " 20 " + (-42 - L) + " 34 " + (-33 - L) + "L37-29Z", D, 3.2); [-28, 20].forEach(function (s) { sfil(c, "M" + s + " " + (-37 - L) + "H" + (s + 8) + "V-29H" + s + "Z", MD, 2.4); }); fglow(c, 0, -36, 78, "255,214,100", 0.95 * o); sfil(c, "M-33-28C-28-42-14-40-8-44C2-48 10-40 18-42C28-42 32-36 33-28Z", GD.g, 2.8); [[-18, -35], [4, -38], [20, -34]].forEach(function (p) { eoval(c, p[0], p[1], 5, 3, GD.l); }); }
  else { lid(); if (X.e) [-13, 13].forEach(function (s) { eoval(c, s, -45, 7.4 * X.e, 6.4 * X.e, BA.o); eoval(c, s, -45, 5 * X.e, 4.4 * X.e, "#ffd24a"); eoval(c, s + 1, -44, 1.9 * X.e, 3.4 * X.e, BA.o); }); }
  sfil(c, "M-37-29H37L35 0H-35Z", W, 3.2); sfil(c, "M20-28H36L34.4-1H18Z", D, 0); KIT.trail(c, [[-34, -15], [34, -15]], D, 2.4); [-29, 21].forEach(function (s) { sfil(c, "M" + s + "-29H" + (s + 8) + "L" + (s + (s < 0 ? 8.6 : 7)) + " 0H" + (s + (s < 0 ? 1.4 : -0.6)) + "Z", M, 2.6); }); sfil(c, "M-38-31H38V-24H-38Z", M, 2.6);
  if (!X.lock) { sfil(c, "M-8-31H8V-17C8-12-8-12-8-17Z", GD.g, 2.8); eoval(c, 0, -23, 2.6, 2.6, BA.o); KIT.trail(c, [[0, -22], [0, -17]], BA.o, 3); } c.restore();
}
function gem(c, x, y, z, r, i) { var C = [["#e0364a", "#ff9aa2"], ["#2f9be8", "#a8dcff"], ["#2fb566", "#a4f0c0"]][i % 3]; c.save(); c.translate(x, y); c.rotate(r); c.scale(z, z); sfil(c, "M-6-8H6L11-2L0 11L-11-2Z", C[0], 2.8); sfil(c, "M-5-6H1L-2-1H-8Z", C[1], 0); c.restore(); }
function loot(c, t, T, x, y, n, w, h) { for (var i = 0; i < n; i++) { var v = (t - T - 0.018 * i) / 0.62; if (v <= 0 || v >= 1) continue; var X = x + (i % 2 ? 1 : -1) * (0.15 + 0.85 * rnd(i + 3)) * w * v, Y = y - h * (0.7 + 0.6 * rnd(i + 8)) * 4 * v * (1 - v * 0.86), a = 1 - S(v, 0.8, 1); c.save(); c.globalAlpha *= a; if (i % 3 === 2) gem(c, X, Y, 1.25, v * 7 + i, (i - 2) / 3); else gdroll(c, X, Y, 11, v * 9 + i); c.restore(); } }
DL.treasure = {
  draw: { hit: 0.42, w: "An iron-bound chest drops down and lands hard. Its lock springs off, the lid flies open in golden light, and the cards rise out of it with coins and gems.",
    fx: function (c, t, G) {
      var b = box(G, G.N), cx = (b[0] + b[1]) / 2, z = 2.35, f = S(t, 0, 0.18), dn = 200 * Math.pow(S(t, 1.04, 1.36), 2), sq = abump(t, 0.18, 0.2, 0.23, 0.33), y = G.B - 10 - 420 * (1 - f * f) + dn, lk = S(t, 0.32, 0.64), o = akf(t, [0.38, 0, 0.5, 1.12, 0.58, 1]), rim = y - 30 * z, N = G.N.length;
      if (dn < 195) chest(c, cx, y, z, o, { lock: t > 0.32, sx: 1 + 0.1 * sq, sy: 1 - 0.14 * sq }); if (o > 0 && dn < 100) { c.save(); c.globalAlpha *= Math.min(1, o) * (1 - S(t, 0.9, 1.1)); for (var n = 0; n < 5; n++) { var A = -2.4 + n * 0.415 + 0.05 * Math.sin(t * 4 + n), g = c.createLinearGradient(cx, rim, cx + Math.cos(A) * 260, rim + Math.sin(A) * 260); g.addColorStop(0, "rgba(255,226,130,.7)"); g.addColorStop(1, "rgba(255,226,130,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(cx - 20, rim - 14); c.lineTo(cx + Math.cos(A - 0.1) * 260, rim + Math.sin(A - 0.1) * 260); c.lineTo(cx + Math.cos(A + 0.1) * 260, rim + Math.sin(A + 0.1) * 260); c.lineTo(cx + 20, rim - 14); c.fill(); } c.restore(); }
      if (lk > 0 && lk < 1) { c.save(); c.globalAlpha *= 1 - S(lk, 0.75, 1); c.translate(cx + 150 * lk, y - 22 * z - 150 * lk + 320 * lk * lk); c.rotate(lk * 9); c.scale(z, z); sfil(c, "M-8-8H8V6C8 11-8 11-8 6Z", GD.g, 2.8); eoval(c, 0, -1, 2.6, 2.6, BA.o); c.restore(); }
      loot(c, t, 0.44, cx, rim - 10, 13, 210, 130);
      G.N.forEach(function (i, j) { var k = G.k[i], T = 0.46 + 0.05 * j, u = up(t, T, T + 0.24), v = up(t, T + 0.18, T + 0.52); if (t < T) return; var x = cx + (j - (N - 1) / 2) * 46 * u, Y = rim + 60 - 176 * u; c.save(); if (u < 1 && v <= 0) { c.beginPath(); c.rect(0, 0, G.W, G.B - 10 - 30 * z); c.clip(); } dput(c, G, i, { x: x + (k.x - x) * v, y: Y + (k.y - Y) * v, z: 0.42 + 0.58 * v, r: (j - (N - 1) / 2) * 13 * u * (1 - v), tint: ["#ffe9a0", 0.7 * (1 - S(t, T + 0.3, T + 0.66))] }); c.restore(); gdspark(c, t, T + 0.52, k.x + 44, k.y - 66, 30, 0.32); });
      cdust(c, t, 0.17, cx, G.B - 8, 9, 120, 0.45);
    } },
  disc: { hit: 0.52, w: "A chest slides in under the card, opens its eyes and has teeth: it is a Mimic. It snaps the card, chews, burps out a single coin and hops away.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], z = 2.25, T = 0.5, ri = up(t, 0, 0.18), o = t < T ? akf(t, [0.24, 0, 0.36, 1.15, 0.42, 1.05]) : 0, jp = 96 * abump(t, 0.38, T - 0.02, T, 0.66), ch = 0.14 * (abump(t, 0.68, 0.72, 0.74, 0.79) + abump(t, 0.8, 0.84, 0.86, 0.91)), bp = 0.5 * abump(t, 0.95, 0.99, 1.02, 1.1), ex = S(t, 1.12, 1.48), hop = 74 * Math.abs(Math.sin(ex * 6.283)), x = k.x + 560 * ex, y = G.B - 6 + 130 * (1 - ri) - jp - hop, op = Math.max(o, bp), sy = 1 + ch - 0.12 * abump(t, 0.3, 0.36, 0.38, 0.44) + 0.05 * Math.sin(ex * 12.6), rim = y - 46 * z;
      if (t < T) { c.save(); var cl = S(t, 0.38, T); dput(c, G, i, { y: k.y - 80 * up(t, 0.06, 0.26) + 24 * cl, z: 1 - 0.36 * up(t, 0.1, 0.4), r: 4 * Math.sin(t * 40) * S(t, 0.26, 0.3) }); c.restore(); }
      chest(c, x, y, z, op, { m: 1, e: up(t, 0.18, 0.24), lock: 1, sy: sy, sx: 1 - ch * 0.5, r: 8 * Math.sin(ex * 12.6) });
      if (t > T && t < T + 0.12) { KIT.burst(c, t, T, x, rim, ["#f6ecd2", "#ffe08a", "#fff"], 10, 90, 0.3, 5); } if (t > T) for (var n = 0; n < 5; n++) { var v = t - T - 0.02 * n; if (v <= 0 || v > 0.42) continue; var s = n % 2 ? 1 : -1; c.save(); c.globalAlpha *= 1 - S(v, 0.3, 0.42); c.translate(k.x + s * (30 + 260 * v * (0.5 + rnd(n))), G.B - 170 - 180 * v + 800 * v * v); c.rotate(v * 14 * s); sfil(c, "M-10-7L8-9L10 6L-6 8Z", mapMix("#1c120e", G.own, 0.5), 2.8); c.restore(); }
      var u = S(t, 0.99, 1.4); if (u > 0 && u < 1) { var p = KIT.arcPos(u, k.x, G.B - 6 - 40 * z, k.x - 120, G.B - 16, 120); gdroll(c, p[0], p[1], 14, -u * 9); } cdust(c, t, 0.98, k.x + 6, G.B - 6 - 46 * z, 3, 34, 0.3); cdust(c, t, 0.66, k.x, G.B - 6, 6, 80, 0.35);
    } },
};
CARDS.treasure = { n: "Treasure", style: "gold", home: "gold", own: "#c98a2b", b: ["Sell 5g"], vibe: "Treasure cards have their own way into and out of your hand, whatever deck you play. Trophy cards use the scenes of their boss's deck.", list: [], hand: [{ n: "Banner dice", x: "Strength in numbers rolls d8s." }, { n: "Lucky charm", x: "Once per battle, a Wizard rerolls one missed die." }, { n: "Swift sails", x: "Warships lose Manned guns and get +1 move." }] };
DEALH.add(DL); CARDS.treasure.list[0].x = "How Treasure cards come into your hand."; CARDS.treasure.list[1].x = "How a Treasure card leaves your hand.";
})();
