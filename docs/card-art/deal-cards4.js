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
/* a face-down playing card, z = size, sx = turned */
function pback(c, k, x, y, z, r, sx) { sx = sx === undefined ? 1 : sx; if (Math.abs(sx) < 0.03) return; c.save(); c.translate(x, y); c.rotate((r * Math.PI) / 180); c.scale(z * sx, z); c.translate(-k.w / 2, -k.h / 2); if (!pback.v) { var v = document.createElement("canvas"); v.width = (k.w + 8) * 1.4; v.height = (k.h + 8) * 1.4; var q = v.getContext("2d"); q.scale(1.4, 1.4); q.translate(4, 4); SKH.pcback(q, k.w, k.h); pback.v = v; } c.drawImage(pback.v, -4, -4, k.w + 8, k.h + 8); c.restore(); }
DL.illusion = {
  draw: { hit: 0.44, w: "Two white gloves riffle a deck of cards together. Then your cards are flicked out one after another: they spin face down through the air and turn over as they land.",
    fx: function (c, t, G) {
      var b = box(G, G.N), cx = (b[0] + b[1]) / 2, K = G.k[0], Y = 128, Z = 0.5, N = G.N.length, i, ga = S(t, 0, 0.1) * (1 - S(t, 0.94, 1.06)), sq = up(t, 0.34, 0.42), out = 1 - S(t, 0.92, 0.98), H = 14;
      var fk = 0; G.N.forEach(function (i, j) { fk = Math.max(fk, abump(t, 0.4 + 0.12 * j, 0.45 + 0.12 * j, 0.46 + 0.12 * j, 0.52 + 0.12 * j)); });
      var gx = 74 - 26 * sq, lift = 60 * (1 - up(t, 0, 0.12)); if (out > 0) { fglow(c, cx, Y, 130, "183,149,240", 0.5 * ga);
        for (i = 0; i < H; i++) { var s = i % 2 ? 1 : -1, u = up(t, 0.13 + 0.013 * i, 0.22 + 0.013 * i), a = u, hx = cx + s * (60 - i * 0.3), hy = Y + 10 - i * 1.3 + lift, ex = cx + s * 5 * (1 - sq), ey = Y + 9 - i * 1.3; if (t < 0.02) continue; pback(c, K, hx + (ex - hx) * a, hy + (ey - hy) * a - 34 * Math.sin(u * 3.1416), Z, s * 16 * (1 - u) + s * 4 * u * (1 - sq), 1); } }
      if (t > 0.02) { vbglove(c, cx - gx, Y + 40 + lift, 1.25, 38, -1, PTP.hold, { a: ga }); vbglove(c, cx + gx + 34 * fk, Y + 40 + lift - 16 * fk, 1.25, -38 + 74 * fk, 1, fk > 0.05 ? ptmix(PTP.hold, PTP.open, fk) : PTP.hold, { a: ga }); }
      G.N.forEach(function (i, j) {
        var k = G.k[i], T0 = 0.44 + 0.12 * j, u = S(t, T0, T0 + 0.46); if (t < T0) return; var e = 1 - Math.pow(1 - u, 1.7), x = cx + (k.x - cx) * e, y = Y + (k.y - Y) * Math.pow(u, 1.5) - 46 * Math.sin(u * 3.1416), z = Z + (1 - Z) * u, r = (1 - e) * (k.x < cx - 5 ? -500 : 500), f = S(u, 0.62, 0.98), q = Math.cos(KIT.ez(f) * 3.1416), sh = u >= 1 ? abump(t, T0 + 0.46, T0 + 0.49, T0 + 0.5, T0 + 0.58) : 0;
        if (u < 0.85) { c.save(); c.globalAlpha *= 0.3 * (1 - u); [0.05, 0.1].forEach(function (d) { var U = Math.max(0, u - d), E = 1 - Math.pow(1 - U, 1.7); pback(c, K, cx + (k.x - cx) * E, Y + (k.y - Y) * Math.pow(U, 1.5) - 46 * Math.sin(U * 3.1416), Z + (1 - Z) * U, (1 - E) * (k.x < cx - 5 ? -500 : 500), 1); }); c.restore(); }
        if (q > 0) pback(c, k, x, y, z, r, q); else dput(c, G, i, { x: x, y: y + 5 * sh, z: z, sx: -q, sy: 1 - 0.03 * sh, r: r }); vbtwink(c, t, T0 + 0.36, k.x + 44, k.y - 66, 40);
      }); vbpuff(c, t, 0.92, cx, Y + 6, 74);
    } },
  disc: { hit: 0.64, w: "A white glove snatches the card, swings back and flicks it away like a dagger. It whirls through the air, sticks in the golden edge above your hand, quivers, and is gone in a puff of purple smoke.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], s = k.x > G.W / 2 + 20 ? -1 : 1, T1 = 0.38, T2 = 0.64, gr = up(t, 0, 0.13), wd = up(t, 0.15, 0.34), fl = S(t, T1, T2), z = 1 - 0.46 * up(t, 0.14, 0.36), px = k.x - s * 74 * wd, py = k.y - 66 * wd, A = -s * 32 * wd, D = [k.x + s * 178, G.E + 9], an = -s * 24, zz = 0.54, H = k.h * zz * 0.5, W = k.w * zz * 0.5, ca = 1 - S(t, 1.02, 1.09), F = function (u, a) { var q = [[px, py], [k.x + s * 40, 70], [D[0], G.E - H + 4]], e = 1 - u; c.save(); c.globalAlpha *= a; dput(c, G, i, { x: e * e * q[0][0] + 2 * e * u * q[1][0] + u * u * q[2][0], y: e * e * q[0][1] + 2 * e * u * q[1][1] + u * u * q[2][1], z: zz, r: A + (s * 1080 + an - A) * u }); c.restore(); };
      if (t < T1) dput(c, G, i, { x: px, y: py, z: z, r: A }); else if (t < T2) { [0.2, 0.13, 0.06].forEach(function (d, n) { if (fl > d) F(fl - d, 0.16 + 0.1 * n); }); F(fl, 1); }
      else if (ca > 0) { var v = t - T2, R = an + 13 * Math.exp(-v * 9) * Math.sin(v * 70), g = (R * Math.PI) / 180, qx = -s * W, qy = H, X = D[0] - (qx * Math.cos(g) - qy * Math.sin(g)), Q = D[1] - (qx * Math.sin(g) + qy * Math.cos(g)); c.save(); c.globalAlpha *= ca; c.beginPath(); c.rect(0, 0, G.W, G.E + 1.2); c.clip(); dput(c, G, i, { x: X, y: Q, z: zz, r: R }); c.restore(); [[-13, -4], [10, -5]].forEach(function (q) { c.save(); c.globalAlpha *= ca; KIT.trail(c, [[D[0], G.E + 1], [D[0] + q[0], G.E + 1 + q[1] * 0.4]], BA.o, 5); KIT.trail(c, [[D[0], G.E + 1], [D[0] + q[0], G.E + 1 + q[1] * 0.4]], VB.gl, 2.2); c.restore(); });
        for (var n = 0; n < 6; n++) { var w = v / 0.42; if (w < 1) { var a = -2.6 + n * 0.42, d = 62 * KIT.ez(w); c.save(); c.globalAlpha *= 1 - w; c.translate(D[0] + Math.cos(a) * d, G.E + Math.sin(a) * d + 60 * w * w); c.rotate(w * 8 + n); sfil(c, "M-9-5L10 0L-9 5Z", VB.gl, 2.4); c.restore(); } } }
      DEALH.glow(c, t, T2, D[0], G.E, 60, "255,236,170", 0.22); vbpuff(c, t, 1.0, D[0] + s * 14, G.E - 42, 66);
      var ho = t < T1 ? 0 : 1, sw = up(t, T1 - 0.03, T1 + 0.09), hx = k.x + 26 * s + (px - k.x) + s * 112 * sw, hy = k.y - k.h / 2 * z + 4 + (py - k.y) - 40 * Math.sin(sw * 3.14) - 170 * (1 - gr) - 190 * S(t, 0.62, 0.84), ha = S(t, 0, 0.06) * (1 - S(t, 0.7, 0.82)); vbglove(c, hx, hy, 1.45, 180 + A * 1.2 - s * (86 * sw), s, ptmix(ho ? PTP.hold : PTP.open, ho ? PTP.open : PTP.hold, ho ? sw : up(t, 0.09, 0.15)), { a: ha });
    } },
};

/* ---------- Treasure ---------- */
function gem(c, x, y, z, r, i) { var C = [["#e0364a", "#ff9aa2"], ["#2f9be8", "#a8dcff"], ["#2fb566", "#a4f0c0"]][i % 3]; c.save(); c.translate(x, y); c.rotate(r); c.scale(z, z); sfil(c, "M-6-8H6L11-2L0 11L-11-2Z", C[0], 2.8); sfil(c, "M-5-6H1L-2-1H-8Z", C[1], 0); c.restore(); }
function loot(c, t, T, x, y, n, w, h) { for (var i = 0; i < n; i++) { var v = (t - T - 0.018 * i) / 0.62; if (v <= 0 || v >= 1) continue; var X = x + (i % 2 ? 1 : -1) * (0.15 + 0.85 * rnd(i + 3)) * w * v, Y = y - h * (0.7 + 0.6 * rnd(i + 8)) * 4 * v * (1 - v * 0.86), a = 1 - S(v, 0.8, 1); c.save(); c.globalAlpha *= a; if (i % 3 === 2) gem(c, X, Y, 1.25, v * 7 + i, (i - 2) / 3); else gdroll(c, X, Y, 11, v * 9 + i); c.restore(); } }
DL.treasure = {
  draw: { hit: 0.52, w: "The gate of the First Guardian's vault rises behind your hand. His key turns in the lock, the two doors swing open in golden light, and the cards come out with coins and gems.",
    fx: function (c, t, G) {
      var b = box(G, G.N), cx = (b[0] + b[1]) / 2, N = G.N.length, w = N > 1 ? 118 : 84, h = 196, r = up(t, 0, 0.22), dn = Math.pow(S(t, 1.1, 1.42), 2), y = G.B + 6 + 275 * (1 - r) + 275 * dn - 7 * abump(t, 0.2, 0.23, 0.23, 0.29), ky = y - h * 0.46, op = akf(t, [0.52, 0, 0.7, 1.06, 0.78, 1]), tu = 90 * KIT.ez(S(t, 0.38, 0.5)), lit = S(t, 0.42, 0.52), lt = Math.min(1, op) * (1 - S(t, 1.02, 1.3));
      if (dn < 1) vtgate(c, cx, y, w, h, { op: Math.max(0, op), turn: tu, lit: lit });
      if (lt > 0) { c.save(); c.globalAlpha *= lt; for (var n = 0; n < 5; n++) { var A = -2.5 + n * 0.46 + 0.05 * Math.sin(t * 4 + n), g = c.createLinearGradient(cx, ky, cx + Math.cos(A) * 270, ky + Math.sin(A) * 270); g.addColorStop(0, "rgba(255,226,130,.62)"); g.addColorStop(1, "rgba(255,226,130,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(cx - 16, ky); c.lineTo(cx + Math.cos(A - 0.1) * 270, ky + Math.sin(A - 0.1) * 270); c.lineTo(cx + Math.cos(A + 0.1) * 270, ky + Math.sin(A + 0.1) * 270); c.lineTo(cx + 16, ky); c.fill(); } c.restore(); }
      /* the cards that are in the hand already stay in front of the gate */
      G.k.forEach(function (k, i) { if (G.N.indexOf(i) < 0) dput(c, G, i); });
      var kf = up(t, 0.14, 0.34); if (t > 0.14 && t < 0.56) { c.save(); c.globalAlpha *= 1 - S(t, 0.51, 0.56); vtkey(c, cx + 150 * (1 - kf), ky + 3 - 190 * (1 - kf), 1.25, 45 * (1 - kf) + tu, 1 - 0.8 * S(t, 0.28, 0.38)); c.restore(); }
      gdspark(c, t, 0.5, cx, ky, 60, 0.3); loot(c, t, 0.62, cx, G.B - 70, 13, 210, 90);
      G.N.forEach(function (i, j) { var k = G.k[i], T = 0.62 + 0.05 * j, v = up(t, T, T + 0.4); if (t < T) return; dput(c, G, i, { x: cx + (k.x - cx) * v, y: ky + 24 + (k.y - ky - 24) * v - 46 * Math.sin(Math.min(1, v) * 3.14), z: 0.3 + 0.7 * v, r: (j - (N - 1) / 2) * 9 * Math.sin(Math.min(1, v) * 3.14), o: S(t, T, T + 0.06), tint: ["#ffe9a0", 0.8 * (1 - S(t, T + 0.16, T + 0.5))] }); gdspark(c, t, T + 0.4, k.x + 44, k.y - 66, 30, 0.32); });
      [-1, 1].forEach(function (s) { cdust(c, t, 0.2, cx + s * w, G.B - 8, 8, 60, 0.42); });
    } },
  disc: { hit: 0.98, w: "A vault opens in the floor under the card. The big stone hand of the First Guardian reaches up, takes the card and pulls it down. The doors slam shut and the lock turns.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], w = 104, H = 46, r = up(t, 0, 0.16), out = 90 * Math.pow(S(t, 1.26, 1.47), 2), sh = t > 0.98 && t < 1.12 ? 4 * Math.sin(t * 90) * (1 - (t - 0.98) / 0.14) : 0, y = G.B - H + 80 * (1 - r) + out + sh, op = t < 0.6 ? akf(t, [0.1, 0, 0.28, 1.08, 0.36, 1]) : akf(t, [0.84, 1, 0.98, 0, 1.03, 0.07, 1.08, 0]), top = k.y - k.h / 2, pl = Math.pow(S(t, 0.6, 0.86), 1.8), d = -13 * abump(t, 0.48, 0.58, 0.6, 0.68) + 255 * pl, hu = up(t, 0.18, 0.42), g = KIT.ez(S(t, 0.42, 0.52)), hy = top - 12 + 260 * (1 - hu) + d, lt = Math.min(1, op) * (1 - S(t, 0.84, 0.96)), sk = 2.2 * Math.sin(t * 50) * S(t, 0.5, 0.54) * (1 - pl);
      vthatch(c, k.x, y, w, H, op, 0); if (lt > 0) { var L = c.createLinearGradient(0, y, 0, y - 150); L.addColorStop(0, "rgba(255,214,100," + 0.8 * lt + ")"); L.addColorStop(1, "rgba(255,214,100,0)"); c.fillStyle = L; c.beginPath(); c.moveTo(k.x - w + 14, y); c.lineTo(k.x + w - 14, y); c.lineTo(k.x + w + 16, y - 150); c.lineTo(k.x - w - 16, y - 150); c.fill(); }
      c.save(); c.beginPath(); c.rect(0, 0, G.W, t < 0.16 ? G.B : y); c.clip(); if (t < 0.88) { if (t > 0.18) vthand(c, k.x, hy, g, 0); dput(c, G, i, { y: k.y + d, r: sk + 1.4 * Math.sin(t * 60) * S(t, 0.08, 0.1) * (1 - S(t, 0.2, 0.26)) }); if (t > 0.18) vthand(c, k.x, hy, g, 1); } c.restore();
      vthatch(c, k.x, y, w, H, op, 1, { turn: 90 * KIT.ez(S(t, 1.06, 1.18)), lit: Math.max(lt * 0.6, abump(t, 1.06, 1.16, 1.2, 1.36)) });
      [-1, 1].forEach(function (s) { cdust(c, t, 0.14, k.x + s * w, G.B - 6, 6, 40, 0.35); cdust(c, t, 0.98, k.x + s * 84, y - 20, 5, 34, 0.3); }); loot(c, t, 0.98, k.x, y - 10, 5, 110, 50);
    } },
};
CARDS.treasure = { n: "Treasure", style: "gold", home: "gold", own: "#c98a2b", b: ["Sell 5g"], vibe: "Treasure cards have their own way into and out of your hand, whatever deck you play. Trophy cards use the scenes of their boss's deck.", list: [], hand: [{ n: "Banner dice", x: "Strength in numbers rolls d8s." }, { n: "Lucky charm", x: "Once per battle, a Wizard rerolls one missed die." }, { n: "Swift sails", x: "Warships lose Manned guns and get +1 move." }] };
DEALH.add(DL); CARDS.treasure.list[0].x = "How Treasure cards come into your hand."; CARDS.treasure.list[1].x = "How a Treasure card leaves your hand.";
})();
