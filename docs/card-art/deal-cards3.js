/* ===== Drawing and discarding, third part: Pact, Blood, Greed, Momentum, Fate. Helpers: deal-kit.js and DEALH of deal-cards.js ===== */
(function () {
var S = KIT.seg, up = fseg, rnd = KIT.rnd, box = DEALH.box, DL = {};
function pop(t, a) { return akf(t, [a, 0, a + 0.16, 1.12, a + 0.24, 0.97, a + 0.32, 1]); }

/* ---------- Pact ---------- */
DL.pact = {
  draw: { hit: 0.44, w: "The Archfey's pale hand snaps its fingers. The cards pop out of clouds of lilac glitter, one after another. A smile shows above them for a moment and fades.",
    fx: function (c, t, G) {
      var b = box(G, G.N), cx = (b[0] + b[1]) / 2, H = [cx + 110, 196], a = S(t, 0.02, 0.16) * (1 - S(t, 0.78, 0.98)), T = 0.42, sm = S(t, 0.56, 0.72) * (1 - S(t, 1.2, 1.46));
      if (sm > 0) ptsmile(c, cx - 50, 126, 62, { a: sm, o: 0.42, k: 0.1, e: up(t, 0.6, 0.76), wk: abump(t, 0.92, 1, 1.06, 1.14), r: -4 });
      G.N.forEach(function (i, j) { var k = G.k[i], A = 0.48 + 0.1 * j; ptglit(c, t, k.x, k.y, 58, 150, 10, S(t, 0.4, 0.52) * (1 - S(t, A + 0.34, A + 0.6))); fglow(c, k.x, k.y, 130, PT.c, 0.85 * abump(t, A - 0.08, A + 0.06, A + 0.12, A + 0.4)); if (t > A) dput(c, G, i, { z: pop(t, A), r: 16 * (1 - up(t, A, A + 0.3)) * (j % 2 ? 1 : -1), tint: ["#f6d4ff", 0.7 * (1 - S(t, A + 0.05, A + 0.34))] }); ptstars(c, t, A, k.x, k.y, 8, 130, 0.55); });
      if (a > 0) pthand(c, H[0], H[1] + 60 * (1 - up(t, 0, 0.2)), 2.1, -10 - 9 * abump(t, T - 0.03, T + 0.02, T + 0.08, T + 0.24), 1, ptmix(PTP.snap, PTP.point, up(t, T, T + 0.05)), { a: a }); ptstars(c, t, T, H[0] - 34, H[1] - 84, 7, 70, 0.4); DEALH.glow(c, t, T, H[0] - 34, H[1] - 84, 80, "246,212,255", 0.25);
    } },
  disc: { hit: 0.78, w: "The pale hand takes the card between two fingers, lifts it up and has a look at it. Then it flicks it away, and the card bursts into butterflies.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], z = 2, u = up(t, 0.2, 0.46), F = 0.72, f = S(t, F, F + 0.24), x = k.x - 40 * u, y = k.y - 112 * u, r = 9 * u + 3 * Math.sin(t * 9) * u, P = PTP.pinch, hr = 172 + 14 * u + 46 * up(t, F - 0.02, F + 0.08) - 26 * up(t, F - 0.14, F - 0.04), tp = pttip(0, 0, z, hr, -1, PTT.tip), top = [x + 12 + Math.sin((r * Math.PI) / 180) * k.h * 0.42, y - k.h * 0.42], a = S(t, 0.02, 0.12) * (1 - S(t, 0.98, 1.16)), e = 1 - up(t, 0.02, 0.2), sm = S(t, 0.42, 0.56) * (1 - S(t, 0.92, 1.12)), E = [k.x - 190, 150];
      if (sm > 0) ptsmile(c, k.x + 206, 128, 50, { a: sm, o: 0.3 + 0.3 * up(t, F, F + 0.1), k: 0.15, e: up(t, 0.46, 0.58), r: 5 });
      if (f < 1) { var p = [x + (E[0] - x) * f, y + (E[1] - y) * f - 30 * Math.sin(f * 3.1)]; dput(c, G, i, { x: p[0], y: p[1], r: r - 500 * f, z: 1 - 0.45 * f, sx: 1 - 0.3 * f }); }
      if (a > 0) pthand(c, top[0] - tp[0] + 90 * e, top[1] - tp[1] - 150 * e, z, hr, -1, ptmix(P, PTP.open, up(t, F, F + 0.07)), { a: a });
      var B = F + 0.23; DEALH.glow(c, t, B, E[0], E[1], 100, "246,212,255", 0.28); ptstars(c, t, B, E[0], E[1], 7, 110, 0.5); [0, 1].forEach(function (n) { ptflies(c, t, B + 0.03 * n, E[0] + 16 * n, E[1] + 10 * n, 5, 120 + 60 * n, 0.52); });
    } },
};

/* ---------- Blood ---------- */
function red(u, t, s) { return function (c, w, h) { if (u >= 1) return; var n = 7, i, P = [], y = -h / 2 - 8 + (h + 30) * u; for (i = 0; i <= n; i++) P.push([-w / 2 + (w * i) / n, y + (i % 2 ? 1 : -1) * (3 + 7 * rnd(i + s)) + 3 * Math.sin(t * 9 + i)]); P = dline(P, 5); drr(c, -w / 2, -h / 2, w, h, 8); c.save(); c.clip(); c.beginPath(); c.moveTo(-w, h); P.forEach(function (p) { c.lineTo(p[0], p[1]); }); c.lineTo(w, h); c.closePath(); var g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, "rgba(232,40,46,.94)"); g.addColorStop(0.45, "rgba(200,20,31,.9)"); g.addColorStop(1, "rgba(120,8,18,.96)"); c.fillStyle = g; c.fill(); for (i = 0; i < 3; i++) { var X = -w * 0.3 + i * w * 0.27, Y = y + 26 + 34 * rnd(i + s + 3); KIT.trail(c, [[X, Y], [X, Y + 34 + 26 * rnd(i + s)]], i % 2 ? BD.d : BD.l, 5); } c.lineWidth = 5; c.strokeStyle = BD.d; c.lineWidth = 2; c.strokeStyle = BD.l; c.beginPath(); P.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1] + 7); }); c.stroke(); c.restore(); drr(c, -w / 2 + 1, -h / 2 + 1, w - 2, h - 2, 8); c.save(); c.globalAlpha *= 1 - u; c.lineWidth = 4; c.strokeStyle = BA.o; c.stroke(); c.restore(); }; }
DL.blood = {
  draw: { hit: 0.7, w: "A pool of blood spreads along the bottom of the screen. The cards climb out of it, dripping red all over, and the blood runs off them.",
    fx: function (c, t, G) {
      var b = box(G, G.N), m = up(t, 0, 0.26) * (1 - up(t, 1.14, 1.42)); fglow(c, (b[0] + b[1]) / 2, G.B, (b[1] - b[0]) * 0.7, BD.c, 0.5 * m);
      G.N.forEach(function (i, j) { var k = G.k[i], T = t - 0.07 * j, y = akf(T, [0.14, G.B + k.h * 0.6, 0.34, G.B + 10, 0.42, G.B + 20, 0.68, k.y - 16, 0.82, k.y]); if (T < 0.14) return; dput(c, G, i, { y: y, r: 7 * Math.sin(T * 15) * (1 - S(T, 0.5, 0.74)), in: red(S(T, 0.6, 1.16), t, j * 9) }); DEALH.drops(c, T, 0.46, k.x, y + k.h * 0.3, k.w * 0.8, 9, "#ff4a44", 0.42); });
      DEALH.pool(c, G, b[0] - 60, b[1] + 60, m * 1.15, t, [BD.d, BD.r]); G.N.forEach(function (i, j) { DEALH.splash(c, t, 0.18 + 0.07 * j, G.k[i].x, G.B - 6, 90, 8, "#ff5a50"); });
    } },
  disc: { hit: 0.6, w: "A toothy mouth opens right below the card. Its long tongue shoots up, wraps the card and pulls it in. The mouth snaps shut and is gone.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], R = 86 * akf(t, [0, 0, 0.16, 1.08, 0.24, 1, 1.18, 1, 1.4, 0]), M = [k.x, G.B - 26], o = akf(t, [0.06, 0.05, 0.3, 1, 0.94, 1.1, 1.04, 0.05, 1.12, 0.22, 1.2, 0.05]), u = up(t, 0.24, 0.54), sq = up(t, 0.52, 0.66), d = Math.pow(S(t, 0.66, 0.98), 1.8), z = 1 - 0.42 * d, x = k.x + 2.4 * Math.sin(t * 60) * abump(t, 0.5, 0.56, 0.62, 0.68), y = k.y - 34 * up(t, 0.1, 0.3) + 270 * d, W = (k.w / 2) * z * (1 - 0.2 * sq), H = (k.h / 2) * z;
      var L = [[1, dline([[M[0], M[1] + 6], [x + 20, y + H * 0.95], [x + W * 1.12, y + H * 0.55]], 7)], [0, dline([[x + W * 1.12, y + H * 0.55], [x, y + H * 0.3], [x - W * 1.14, y + H * 0.16]], 6)], [1, dline([[x - W * 1.14, y + H * 0.16], [x - W * 0.3, y + H * 0.06], [x + W * 0.5, y - H * 0.16], [x + W * 1.12, y - H * 0.24]], 7)], [0, dline([[x + W * 1.12, y - H * 0.24], [x, y - H * 0.5], [x - W * 1.1, y - H * 0.5]], 6)], [1, dline([[x - W * 1.1, y - H * 0.5], [x - W * 0.4, y - H * 0.62], [x + W * 0.24, y - H * 0.56], [x + W * 0.36, y - H * 0.38]], 6)]], tg = function (P, a, e, n) { [[BA.o, 33], ["#d8495a", 26], ["#a92a3e", 8]].forEach(function (q, m) { KIT.trail(c, m > 1 ? P.map(function (p) { return [p[0], p[1] + 5]; }) : P, q[0], q[1] * (1 - 0.16 * a)); }); if (n === 4 && e > 0.96) eoval(c, P[P.length - 1][0], P[P.length - 1][1], 5, 5, "#f58e98"); };
      if (R > 4) bdmouth(c, M[0], M[1], R, o, "b"); c.save(); c.beginPath(); c.rect(0, 0, G.W, t < 0.6 ? G.B + 40 : M[1] + 16); c.clip(); if (t < 1) { DEALH.wind(L, u, 0, tg); dput(c, G, i, { x: x, y: y, z: z, sx: 1 - 0.2 * sq, r: -6 * sq, tint: ["#7d0812", 0.4 * d] }); DEALH.wind(L, u, 1, tg); } c.restore(); if (R > 4) bdmouth(c, M[0], M[1], R, o, "f"); DEALH.splash(c, t, 1.02, M[0], M[1], 90, 8, "#ff5a50");
    } },
};

/* ---------- Greed ---------- */
function sold(c, x, y, z, a, r) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(r / 57.3); c.scale(z, z); drr(c, -58, -25, 116, 50, 8); c.lineWidth = 11; c.strokeStyle = BA.o; c.stroke(); c.lineWidth = 5.4; c.strokeStyle = GD.g; c.stroke(); c.font = "900 38px Alegreya, Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 8; c.strokeStyle = BA.o; c.strokeText("SOLD", 0, 2); c.fillStyle = GD.g; c.fillText("SOLD", 0, 2); c.restore(); }
DL.greed = {
  draw: { hit: 0.62, w: "A striped market stall folds out over your hand. The cards drop down on strings with price tags on them, coins stack up on the counter. The tags snap off, the cards are yours, and the stall folds away.",
    fx: function (c, t, G) {
      var b = box(G, G.N), x0 = b[0] - 34, x1 = b[1] + 34, cx = (x0 + x1) / 2, u = up(t, 0.02, 0.26) * (1 - up(t, 1.16, 1.42)), top = G.k[0].y - G.k[0].h / 2 - 52, w = ((x1 - x0) / 2) * u, n = G.N.length > 1 ? 12 : 6, i, sw = function (T) { return 9 * Math.sin(T * 13) * Math.exp(-T * 5); }; if (u <= 0) { G.N.forEach(function (i) { if (t > 1) dput(c, G, i); }); return; }
      [-1, 1].forEach(function (s) { var X = cx + s * (w - 9); KIT.trail(c, [[X, top], [X, G.B + 8]], BA.o, 15); KIT.trail(c, [[X, top], [X, G.B + 8]], GD.w, 9); });
      G.N.forEach(function (i, j) { var k = G.k[i], A = 0.24 + 0.07 * j, v = S(t, A, A + 0.18), y = (top - 110) * (1 - v * v) + k.y * v * v, r = v < 1 ? 0 : sw(t - A - 0.18), off = up(t, 0.86 + 0.06 * j, 0.96 + 0.06 * j); if (t < A) return; c.save(); c.beginPath(); c.rect(0, top, G.W, G.B); c.clip(); if (off < 1) [-1, 1].forEach(function (s) { KIT.trail(c, [[k.x + s * 44, Math.min(top, y - k.h / 2)], [k.x + s * 44, y - k.h / 2 + 6 - 50 * off]], "#f3e3bd", 3); }); dput(c, G, i, { y: y, r: r }); c.restore(); });
      for (i = 0; i < 2; i++) { var q = Math.floor(6 * S(t, 0.34, 0.74)) * (1 - S(t, 1.1, 1.16)); if (q >= 1) gdstack(c, cx + (i ? 1 : -1) * (w + 20), G.B - 8, q + (i ? 0 : 1), 17); }
      G.N.forEach(function (i, j) { var k = G.k[i], A = 0.46 + 0.07 * j, f = Math.max(0, t - 0.86 - 0.06 * j); gdtag(c, k.x + 40 + 90 * f, k.y + 34 + 900 * f * f - 60 * f, 0.98 * akf(t, [A, 0, A + 0.12, 1.15, A + 0.2, 1]), 1, ["10g", "20g", "5g"][j % 3], 1 - S(f, 0.3, 0.42), 12 * Math.sin((t - A) * 11) * Math.exp(-3 * Math.max(0, t - A)) + 300 * f); gdspark(c, t, 0.88 + 0.06 * j, k.x + 40, k.y - 20, 26, 0.3); });
      c.save(); c.translate(cx, top); c.scale(1, 0.25 + 0.75 * up(t, 0.12, 0.3) * (1 - 0.6 * up(t, 1.16, 1.36))); var g = (2 * w) / n; for (i = 0; i < n; i++) { var X = -w + i * g; c.beginPath(); c.moveTo(X * 0.9, -46); c.lineTo((X + g) * 0.9, -46); c.lineTo(X + g, 0); c.arc(X + g / 2, 0, g / 2, 0, 3.1416); c.closePath(); c.fillStyle = i % 2 ? "#fff3d6" : GD.r; c.fill(); c.lineWidth = 3; c.strokeStyle = BA.o; c.stroke(); } sfil(c, "M" + -w * 0.93 + "-56H" + w * 0.93 + "V-44H" + -w * 0.93 + "Z", GD.g, 3.4); c.restore();
      gdburst(c, t, 0.36, cx, G.B - 40, 9, (x1 - x0) * 0.5, 46, 0.6);
    } },
  disc: { hit: 0.36, w: "A heavy golden stamp marks the card SOLD. The card snaps into a strongbox, the lid slams shut, and the box drops away with a clink.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], T = 0.32, bu = up(t, 0.46, 0.66), dn = 220 * Math.pow(S(t, 1.14, 1.42), 2), z = 2.05, bx = k.x, by = G.B - 12 + 130 * (1 - bu) + dn, o = up(t, 0.62, 0.72) * (1 - S(t, 0.96, 1.03)), f = S(t, 0.7, 0.98), sh = 4 * abump(t, 1.02, 1.04, 1.06, 1.14), sq = 6 * abump(t, T, T + 0.02, T + 0.05, T + 0.14);
      if (bu > 0 && dn < 215) gdbox(c, bx, by + sh, z, o); var y = k.y + sq - 150 * up(t, 0.42, 0.7) + 268 * f * f, zz = 1 - 0.56 * up(t, 0.42, 0.72); if (f < 1) { c.save(); if (bu > 0.5) { c.beginPath(); c.rect(0, 0, G.W, by - 31 * z); c.clip(); } dput(c, G, i, { y: y, z: zz, r: -5 * up(t, 0.42, 0.6) }); if (t > T) sold(c, k.x, y, zz * (1 + 0.16 * (1 - S(t, T, T + 0.14))), 1, -16 - 5 * up(t, 0.42, 0.6)); c.restore(); }
      gdblow(c, t, T, k.x, k.y + 14, 2.1); gdburst(c, t, 1.03, bx, by - 70, 8, 110, 34, 0.42); cdust(c, t, 1.02, bx, G.B - 10, 8, 90, 0.4);
    } },
};

/* ---------- Momentum ---------- */
DL.momentum = {
  draw: { hit: 0.3, w: "One clean white line cuts across your hand. A moment of silence, and the cards simply stand there. Only then does the wind catch up with them.",
    fx: function (c, t, G) {
      var b = box(G, G.N), y = G.k[0].y, hd = Math.pow(S(t, 0.04, 0.2), 0.7), tl = up(t, 0.14, 0.34), a = 1 - S(t, 0.3, 0.46), X0 = b[0] - 150, X1 = b[1] + 150, L = X1 - X0, W = S(t, 0.62, 1.4), n;
      if (hd > 0 && a > 0) { c.save(); c.globalAlpha *= a; fglow(c, X0 + L * hd, y, 60, VL.c, 0.9); vlzip(c, X0 + L * tl, y, X0 + L * hd, y, 17, VL.g); vlzip(c, X0 + L * tl, y, X0 + L * hd, y, 9, VL.w); c.restore(); }
      if (t > 0.34) G.N.forEach(function (i, j) { var k = G.k[i], T = 0.68 + ((k.x - b[0]) / L) * 0.3, s = Math.sin((t - T) * 17) * Math.exp(-Math.max(0, t - T) * 6) * S(t, T, T + 0.05) * (1 - S(t, 1.3, 1.46)); dput(c, G, i, { x: k.x + 9 * s, r: 5 * s, tint: ["#ffffff", 0.95 * (1 - S(t, 0.36, 0.56))] }); });
      if (W > 0 && W < 1) [[-74, 24, 0], [-20, 34, 0.1], [52, 26, 0.05], [84, 16, 0.16]].forEach(function (q, m) { var h = S(W, q[2], q[2] + 0.66), l = S(W, q[2] + 0.2, q[2] + 0.84), P = [], v; if (h - l < 0.03) return; for (n = 0; n <= 20; n++) { v = l + ((h - l) * n) / 20; P.push([X0 + L * v, y + q[0] + 13 * Math.sin(v * 8 + m * 2)]); } vlband(c, P, q[1]); });
      if (W > 0) G.N.forEach(function (i, j) { cdust(c, t, 0.76 + 0.1 * j, G.k[i].x + 30, G.B - 8, 5, 70, 0.4); });
    } },
  disc: { hit: 0.42, w: "The card leans back, gathers strength, and shoots off. Pale copies of it hang in the air and fade one after another.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], l = up(t, 0, 0.3), T = 0.38, u = S(t, T, T + 0.16), x = k.x - 26 * l, n, at = function (v) { return [x + 640 * v * v, k.y - 90 * v * v]; };
      for (n = 0; n < 6; n++) { var v = n / 6.5, a = 0.5 * (1 - S(t, 0.62 + 0.11 * n, 0.8 + 0.11 * n)); if (u > v && a > 0) dput(c, G, i, { x: at(v)[0], y: at(v)[1], r: -13 + 30 * Math.min(1, v * 2.4), sx: 1 + 0.2 * v, o: a, tint: [VL.l, 0.72] }); }
      if (u < 1) { var p = at(u); dput(c, G, i, { x: p[0], y: p[1], r: -13 * l + 30 * Math.min(1, u * 2.4), sx: 1 - 0.1 * l + 0.4 * u, sy: 1 + 0.03 * l - 0.12 * u }); }
      if (t > T) [[-50, 26, 0], [0, 38, 0.05], [48, 24, 0.09]].forEach(function (q, m) { var h = S(t, T + q[2], T + q[2] + 0.2), e = up(t, T + 0.16 + q[2], T + 0.66 + q[2]), P = [], w; if (h - e < 0.04) return; for (n = 0; n <= 18; n++) { w = e + ((h - e) * n) / 18; P.push([x - 50 + 620 * w, k.y + q[0] - 90 * w * w + 9 * Math.sin(w * 9 + m)]); } vlband(c, P, q[1]); });
      if (t > T) vlskid(c, t, T, k.x - 10, G.B - 10, -1, 1.5);
    } },
};

/* ---------- Fate ---------- */
/* the card in strips that stand out of line by jumps; q.on(n) = is this strip still there, q.e = coloured edges */
function strips(c, G, i, f, amp, q) { var k = G.k[i], L = ftstrips([0, -k.h / 2, 0, k.h], f, amp, q.n || 8), z = q.z || 1; L.forEach(function (s, n) { if (q.on && !q.on(n)) return; dput(c, G, i, { x: k.x + (q.x || 0) + s[2] * (q.k ? q.k(n) : 1) * (Math.abs(s[2]) < 1 && q.k ? 0 : 1) + (q.k ? (n % 2 ? 1 : -1) * 16 * q.k(n) : 0), z: z, clip: function (c, w) { c.rect(-w / 2 - 9, s[0], w + 18, s[1] - s[0] + 0.6); }, in: function (c, w) { if (!q.e) return; c.save(); c.globalAlpha *= q.e; c.fillStyle = FT.p; c.fillRect(-w / 2 - 8, s[0], 8, s[1] - s[0]); c.fillStyle = FT.b; c.fillRect(w / 2, s[0], 8, s[1] - s[0]); c.restore(); } }); }); }
DL.fate = {
  draw: { hit: 0.95, w: "In each place wrong cards flicker by, faster than you can read. One sticks, time jumps back, and it runs again until it stops at the right card.",
    fx: function (c, t, G) {
      var f = Math.floor(t * 14);
      G.N.forEach(function (i, j) {
        var k = G.k[i], E = 0.92 + 0.12 * j, st = t > 0.44 + 0.03 * j && t < 0.62 + 0.03 * j, bk = t > 0.62 + 0.03 * j && t < 0.72 + 0.03 * j, a = S(t, 0.02 * j, 0.06 + 0.02 * j); if (t < 0.02 * j) return;
        if (t < E) { var K = st ? 3 + j : bk ? f * 5 + j + 2 : f * 7 + j * 3; c.save(); c.translate(k.x, k.y); c.scale(k.w / 45, k.h / 57); ftface(c, bk ? (f % 2 ? 2 : -2) : 0, 0, 1, 0, Math.abs(K), { a: a, g: st ? 0.12 + 0.5 * S(t, 0.56 + 0.03 * j, 0.62 + 0.03 * j) : bk ? 0.5 : 0.22, f: f + i * 3 }); c.restore(); if (bk) { c.save(); c.globalAlpha *= 0.85; [-1, 1].forEach(function (s) { sfil(c, "M" + (k.x + 4 + s * 17 + 14) + " " + (k.y - 20) + "L" + (k.x + 4 + s * 17 - 16) + " " + k.y + "L" + (k.x + 4 + s * 17 + 14) + " " + (k.y + 20) + "Z", FT.w, 4); }); c.restore(); } }
        else { var v = S(t, E, E + 0.3); if (v < 1) strips(c, G, i, f + i * 4, 0.8 * (1 - v), { e: 1 - v }); else dput(c, G, i); DEALH.glow(c, t, E, k.x, k.y, 130, "255,208,234", 0.22); }
      });
    } },
  disc: { hit: 0.6, w: "The card slips apart in strips with pink and blue edges. They jump further and further out of line and switch off one by one, like a bad picture.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], f = Math.floor(t * 14), A = S(t, 0.06, 0.95), ord = [3, 6, 1, 7, 4, 0, 5, 2], n; if (t < 0.06) { dput(c, G, i); return; }
      strips(c, G, i, f, 0.35 + 2.1 * A, { e: Math.min(1, A * 4), k: function (n) { return 0.3 + 1.5 * A; }, on: function (n) { var T = 0.56 + ord[n] * 0.09; return t < T || (t < T + 0.1 && f % 2); } });
      for (n = 0; n < 8; n++) { var T = 0.56 + ord[n] * 0.09 + 0.06, u = S(t, T, T + 0.14); if (u > 0 && u < 1) { var y = k.y - k.h / 2 + (k.h * (n + 0.5)) / 8, w = k.w * (1 - u) * 0.9; c.save(); c.globalAlpha *= 1 - u * 0.5; c.fillStyle = n % 2 ? FT.b : FT.p; c.fillRect(k.x - w / 2, y - 3.4 * (1 - u), w, 6.8 * (1 - u)); c.fillStyle = "#fff"; c.fillRect(k.x - w / 2, y - 1.4, w, 2.8); c.restore(); } }
    } },
};
DEALH.add(DL);
})();
