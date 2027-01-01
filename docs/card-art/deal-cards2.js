/* ===== Drawing and discarding, second part: Beast, Chord, Eclipse, Arcana, Oath. Helpers: deal-kit.js and DEALH of deal-cards.js ===== */
(function () {
var S = KIT.seg, up = fseg, rnd = KIT.rnd, box = DEALH.box, DL = {};
/* a card that falls and lands: height above its place, little bounce */
function land(T, a, b, h) { var u = S(T, a, b); return u < 1 ? -h * (1 - u * u) : -h * 0.07 * Math.sin(S(T, b, b + 0.16) * 3.1416); }
function bar(c, G, col, dark) { if (!G.page) return; var b = G.bar; drr(c, b[0] - 46, b[1] - 9, 92, 18, 9); c.fillStyle = "#1a1016"; c.fill(); c.lineWidth = 2.6; c.strokeStyle = BA.o; c.stroke(); drr(c, b[0] - 42, b[1] - 5, 50, 10, 5); c.fillStyle = col; c.fill(); }

/* ---------- Beast ---------- */
DL.beast = {
  draw: { hit: 0.62, w: "One beat of a war drum. A wolf spirit in glowing war paint leaps through your hand with the cards in its mouth and drops them one after another as it runs past.",
    fx: function (c, t, G) {
      var z = 1.5, x = -210 + 1130 * S(t, 0.1, 1.12), g = t * 13, y = 372 - 26 * Math.abs(Math.sin(g * 0.5)), W = YQ("wolf", { run: 1.2, g: g, nk: -30, hd: 2, jaw: 9, tail: 14 }), m = [x + W.mouth[0] * z, y + W.mouth[1] * z], a = S(t, 0.1, 0.2) * (1 - S(t, 1.02, 1.12)), cx = (box(G, G.N)[0] + box(G, G.N)[1]) / 2;
      ybeat(c, t, 0.01, cx, 376, 300, 0.5); ybeat(c, t, 0.1, cx, 376, 210, 0.45); yspirit(c, W, x, y, z, 1, a, G.own);
      var hang = []; G.N.forEach(function (i, j) {
        var k = G.k[i], T = 0.1 + 1.02 * ((k.x - W.mouth[0] * z + 210) / 1130), u = S(t, T, T + 0.2); if (t < T) { hang.push([i, G.N.length - 1 - j]); return; }
        var my = m[1] + 34, e = u * u; dput(c, G, i, { x: k.x + 10 * (1 - u), y: (k.y - 88) * (1 - e) + k.y * e + (u >= 1 ? land(t, T, T + 0.2, 100) : 0), z: 0.62 + 0.38 * KIT.ez(u), r: 12 * (1 - u), tint: ["#ff9a2e", 0.5 * (1 - S(t, T + 0.1, T + 0.42))] }); cdust(c, t, T + 0.19, k.x, G.B - 12, 6, 74, 0.4);
      });
      if (a > 0) hang.forEach(function (q) { c.save(); c.globalAlpha *= a; dput(c, G, q[0], { x: m[0] + 6 - q[1] * 9, y: m[1] + 46, z: 0.6, r: 12 + q[1] * 15 + 4 * Math.sin(t * 20) }); c.restore(); });
    } },
  disc: { hit: 0.5, w: "A jaguar spirit leaps past and swipes at the card once. The card falls apart in four strips, and three glowing claw marks hang in the air for a moment.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], H = 0.46, v = t - H, n, u = S(t, 0.04, 0.95), x = 830 - 1050 * u, y = 392 - 120 * Math.sin(u * 3.1416), a = S(t, 0.04, 0.14) * (1 - S(t, 0.84, 0.95)), sl = 0.32, B = [-200, -36, 0, 36, 200];
      if (v <= 0) dput(c, G, i, { r: -2.4 * S(t, 0.36, H) });
      else for (n = 0; n < 4; n++) { var f = Math.max(0, v - 0.05 - 0.03 * n), q = n - 1.5; (function (l, r) { dput(c, G, i, { x: k.x + q * 26 * KIT.ez(S(v, 0, 0.3)) + q * 20 * f, y: k.y + (n % 2 ? 1 : -1) * 9 * S(v, 0, 0.12) + 560 * f * f, r: q * 34 * f, o: 1 - S(v, 0.5, 0.72), clip: function (c, w, h) { var p = h / 2 + 2; c.moveTo(l + sl * p, -p); c.lineTo(r + sl * p, -p); c.lineTo(r - sl * p, p); c.lineTo(l - sl * p, p); c.closePath(); } }); })(B[n], B[n + 1]); }
      yspirit(c, YQ("jaguar", { run: 1, g: 1 + u * 7, nk: -14, hd: 4, jaw: 20 * abump(t, 0.24, 0.36, 0.56, 0.7), tail: 10 }), x, y, 1.7, -1, a, G.own);
      if (v > -0.04 && v < 0.62) { c.save(); c.globalAlpha *= 1 - S(v, 0.32, 0.6); for (n = -1; n < 2; n++) { var P = dline([[k.x + n * 36 + 40, k.y - 118], [k.x + n * 36 + 6, k.y - 10], [k.x + n * 36 - 40, k.y + 104]], 7), w = 1 + 0.3 * abump(v, 0, 0.06, 0.1, 0.24); KIT.trail(c, dpre(P, S(v, -0.04 + 0.02 * (n + 1), 0.09)), "rgba(255,150,46,.35)", 24 * w); ypl(c, P, 10 * w, n ? YO : YC, S(v, -0.04 + 0.02 * (n + 1), 0.09)); } c.restore(); }
      fspk(c, t, H, k.x, k.y, 130, 9, 0.5);
    } },
};

/* ---------- Chord ---------- */
DL.chord = {
  draw: { hit: 0.8, w: "A lute starts to play by itself. Its music flows out as a ribbon of five lines with the cards riding on it, and they hop off into your hand on the beat.",
    fx: function (c, t, G) {
      var L = [74, 206], P = dline([[104, 222], [150, 176], [236, 148], [330, 176], [430, 214], [540, 178], [690, 120]], 6), a = S(t, 0, 0.12) * (1 - S(t, 1.28, 1.46)), hd = S(t, 0.12, 0.72), tl = up(t, 0.95, 1.4), n;
      muribbon(c, P, tl, hd, "g", 58, t, { a: 1 - S(t, 1.3, 1.45), amp: 4 }); muin(c, "lute", L[0], L[1] - 6 * Math.abs(Math.sin(t * 11)), 1.5 * akf(t, [0, 0.4, 0.14, 1.08, 0.22, 1]), 16 + 5 * Math.sin(t * 11), { t: t, s: 1 - S(t, 1, 1.2), a: a, o: G.own, g: "g" });
      G.N.slice().reverse().forEach(function (i, j) {
        var k = G.k[i], b = 0, q; for (n = 0; n <= 60; n++) { q = mupath(P, n / 60); if (Math.abs(q[0] - k.x) < Math.abs(mupath(P, b)[0] - k.x)) b = n / 60; }
        var T0 = 0.18 + 0.1 * j, u = S(t, T0, 0.78 + 0.04 * j), h = S(t, 0.8 + 0.09 * j, 1.06 + 0.09 * j); if (t < T0) return; q = mupath(P, 0.04 + (b - 0.04) * KIT.ez(u)); var p = h > 0 ? KIT.arcPos(h, q[0], q[1] - 34, k.x, k.y, 60) : [q[0], q[1] - 34], ld = land(t, 0.7, 1.06 + 0.09 * j, 60);
        dput(c, G, i, { x: p[0], y: p[1] + (h >= 1 ? ld : 0), z: (0.28 + 0.34 * S(u, 0, 0.5)) + 0.38 * KIT.ez(h), r: (1 - h) * 9 * Math.sin(t * 9 + j) }); if (h > 0) { var v = S(t, 1.04 + 0.09 * j, 1.44 + 0.05 * j); if (v > 0 && v < 1) [-1, 1].forEach(function (s) { munote(c, k.x + s * (48 + 34 * v), k.y - 88 - 56 * v, 1.5, j % 3, "g", s * 14, 1 - S(v, 0.6, 1)); }); }
      });
    } },
  disc: { hit: 0.7, w: "A fiddle bow strokes over the card, back and forth from top to bottom. Wherever it has been, the card has turned into big notes that dance away.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], u = S(t, 0.16, 1), H = k.h / 2, y = k.y - H - 8 + (k.h + 16) * u, bx = k.x + 70 * Math.sin(u * 15.7), n, cols = ["g", "b", "r"], a = S(t, 0.02, 0.14) * (1 - S(t, 1.02, 1.16));
      if (u < 1) dput(c, G, i, { x: k.x + 1.6 * Math.sin(t * 70) * S(t, 0.16, 0.2), clip: function (c, w, h) { var q = y - k.y; c.moveTo(-w, q - 5); for (var m = 0; m <= 8; m++) c.lineTo(-w / 2 + (w * m) / 8, q + 5 * Math.sin(m * 2 + t * 24)); c.lineTo(w, q); c.lineTo(w, h); c.lineTo(-w, h); c.closePath(); } });
      for (n = 0; n < 10; n++) { var T = 0.2 + n * 0.078, v = (t - T) / 0.52; if (v <= 0 || v >= 1) continue; var s = n % 2 ? 1 : -1, x0 = k.x + s * (14 + 40 * rnd(n + 2)), y0 = k.y - H + (k.h * (T - 0.16)) / 0.84; munote(c, x0 + s * 66 * v + 12 * Math.sin(v * 9 + n), y0 - 104 * KIT.ez(v), 1.35 + 1.1 * up(v, 0, 0.25), n % 3, cols[n % 3], 14 * Math.sin(v * 8 + n), 1 - S(v, 0.68, 1)); }
      if (a > 0) { c.save(); c.globalAlpha *= a; c.translate(bx, y); c.rotate(-0.16); fglow(c, 0, 0, 90, "232,255,190", 0.6); KIT.trail(c, [[-128, 5], [128, 5]], BA.o, 8); KIT.trail(c, [[-128, 5], [128, 5]], "#fff6dc", 4.4); sfil(c, "M-136 6C-140-4-132-12-122-12C-60-22 60-22 134-9C140-7 140 6 134 8L128 2C60-12-60-12-122-3Z", "#8a4a24", 3.2); KIT.trail(c, [[-110, -11], [110, -11]], "#c98049", 2.6); sfil(c, "M-124-7H-98V9H-120Z", "#2c1b22", 3); eoval(c, -110, 1, 3.6, 3.6, "#f0c24a"); c.restore(); }
    } },
};

/* ---------- Eclipse ---------- */
function tback(c, k, x, y, sx, r, v, z) { z = z || 1; c.save(); c.translate(x, y); c.rotate((r * Math.PI) / 180); c.scale(z * sx, z); tabody(c, k.w, k.h, v, 1, 1); c.restore(); }
DL.eclipse = {
  draw: { hit: 0.85, vs: ["Three cards, by Day", "One card, by Night"], w: ["Tarot cards are dealt face down in a row, a sleeping sun on every back. Golden light falls on them from the sun, and they turn over one after another.", "At Night the backs are silver and blue with a sleeping moon. Silver light falls on the card, and it turns over."],
    fx: function (c, t, G) {
      var v = G.v, b = box(G, G.N), cx = (b[0] + b[1]) / 2, sy = 84, g = up(t, 0.24, 0.52) * (1 - S(t, 1.2, 1.46)), R = 40 * akf(t, [0.2, 0, 0.42, 1.1, 0.52, 1, 1.22, 1, 1.44, 0.2]);
      if (g > 0) { c.save(); var L = c.createLinearGradient(0, sy, 0, G.B); L.addColorStop(0, "rgba(" + TA[v].g + "," + 0.62 * g + ")"); L.addColorStop(1, "rgba(" + TA[v].g + "," + 0.12 * g + ")"); c.fillStyle = L; c.beginPath(); c.moveTo(cx - 30, sy); c.lineTo(cx + 30, sy); c.lineTo(b[1] + 26, G.B); c.lineTo(b[0] - 26, G.B); c.closePath(); c.fill(); c.restore(); }
      if (R > 1) { fglow(c, cx, sy, R * 3, TA[v].g, 0.8 * g); if (v) tamoon(c, cx, sy, R * 1.15, { e: S(t, 0.5, 0.62) * (1 - S(t, 1.15, 1.25)), a: 1 - S(t, 1.36, 1.46) }); else tasun(c, cx, sy, R, { t: t, e: S(t, 0.5, 0.62) * (1 - S(t, 1.15, 1.25)), l: [0, 1], a: 1 - S(t, 1.36, 1.46) }); }
      G.N.forEach(function (i, j) {
        var k = G.k[i], u = up(t, 0.06 * j, 0.24 + 0.06 * j), f = S(t, 0.68 + 0.11 * j, 0.92 + 0.11 * j), q = Math.cos(KIT.ez(f) * Math.PI), lift = -20 * Math.sin(f * 3.1416), x = 760 * (1 - u) + k.x * u, y = (k.y - 190) * (1 - u) + k.y * u + lift, z = 1 + 0.05 * Math.sin(f * 3.1416); if (t < 0.06 * j) return;
        if (q > 0) tback(c, k, x, y, q, 70 * (1 - u), v, z); else dput(c, G, i, { x: x, y: y, sx: -q, z: z, tint: [TA[v].hi, 0.55 * (1 - S(t, 0.84 + 0.11 * j, 1.12 + 0.11 * j))] });
        var w = S(t, 0.84 + 0.11 * j, 1.22 + 0.11 * j); if (w > 0 && w < 1) for (var n = 0; n < 6; n++) { var A = n * 1.047 + 0.5; tastar(c, k.x + Math.cos(A) * (60 + 48 * w), k.y + Math.sin(A) * (84 + 40 * w), 10 * (1 - w), TA[v].hi); }
      });
    } },
  disc: { hit: 0.52, vs: ["By Day", "By Night"], w: ["The little moon climbs up the card and slides over the sun. The card goes dark until only its glowing outline is left, and the outline shrinks to a spark and goes out.", "At Night the little sun sinks down the card behind the moon. The card goes dark, a silver outline is left, and it shrinks to a spark and goes out."],
    fx: function (c, t, G) {
      var i = G.d, v = G.v, k = Object.assign({}, G.k[i]), w = k.w, h = k.h, u = up(t, 0.03, 0.46), ec = S(t, 0.36, 0.5), dk = S(t, 0.4, 0.58), sh = up(t, 0.78, 1.16), lf = (k.y -= v ? 36 * up(t, 0.06, 0.42) : 0), top = k.y - h / 2 + 2, bot = k.y + h / 2 - 1, ey = v ? bot : top, sy = v ? top + (bot - top) * u : top, my = v ? bot : bot + (top - bot) * u, bx = 74 * Math.sin(u * 3.1416), sx = k.x + (v ? bx : 0), mx = k.x + (v ? 0 : bx), gr = 1 + 0.75 * up(t, 0.2, 0.48), ca = v ? "207,222,255" : "255,210,96", R = 19 * gr, ds = S(t, 0.04, 0.4) * (1 - S(t, 1.08, 1.44));
      c.fillStyle = "rgba(8,5,22," + 0.42 * ds + ")"; c.fillRect(0, 0, G.W, G.B);
      if (dk < 1) { dput(c, G, i, { y: k.y, live: { a: 0, t: 0, nh: 1 }, tint: ["#0b0718", dk] }); }
      if (dk > 0) { var z = 1 - sh, cx = k.x, cy = k.y + (ey - k.y) * sh; if (z > 0.03) { c.save(); c.globalAlpha *= dk; c.translate(cx, cy); c.scale(z, z); drr(c, -w / 2, -h / 2, w, h, 9); c.fillStyle = "#0b0718"; c.fill(); [[0.2, 17], [0.4, 9], [1, 3.4]].forEach(function (q) { c.lineWidth = q[1] / Math.max(0.35, z); c.strokeStyle = "rgba(" + ca + "," + q[0] + ")"; c.stroke(); }); c.restore(); } }
      var hd = 1 - sh; if (hd > 0.02) { if (!(v && ec >= 1)) SKH.sun(c, sx, sy, (v ? 11 : 13) * gr * hd, { e: v ? 0 : S(t, 0.03, 0.12) * (1 - ec), l: [0.4, 0.8], t: t, ray: 1 }); if (ec > 0) { fglow(c, k.x, ey, R * (4.2 + 0.5 * Math.sin(t * 9)) * hd, ca, 0.95 * ec); eoval(c, k.x, ey, (R + 4) * hd, (R + 4) * hd, "rgba(" + ca + "," + ec + ")"); } if (ec < 1) SKH.moon(c, mx, my, (v ? 17 : 13) * gr, { e: v ? 1 - ec : S(t, 0.06, 0.16) * (1 - ec), l: [0, v ? -1 : -0.8], a: 1 - ec }); if (ec > 0) { c.save(); c.globalAlpha *= ec; eoval(c, k.x, ey, R * hd, R * hd, "#0b0718"); c.restore(); } }
      var f = abump(t, 0.46, 0.53, 0.56, 0.78); if (f > 0) { fglow(c, k.x + R * 0.72, ey - R * 0.72, 62 * f, "255,255,255", 0.9 * f); tastar(c, k.x + R * 0.72, ey - R * 0.72, 40 * f, "#ffffff"); }
      var sp = abump(t, 1.06, 1.17, 1.2, 1.42); if (sp > 0) { fglow(c, k.x, ey, 90 * sp, ca, 0.95 * sp); tastar(c, k.x, ey, 34 * sp, TA[v].hi); tastar(c, k.x, ey, 17 * sp, "#ffffff"); }
      for (var n = 0; n < 7; n++) { var q = (t - 1.14 - 0.012 * n) / 0.3; if (q > 0 && q < 1) { var A = n * 0.9 + 0.4; tastar(c, k.x + Math.cos(A) * 78 * KIT.ez(q), ey + Math.sin(A) * 62 * KIT.ez(q), 9 * (1 - q), TA[v].hi); } }
    } },
};

/* ---------- Arcana ---------- */
DL.arcana = {
  draw: { hit: 0.9, w: "The old spellbook opens above your hand. One page for each card tears loose, sails down, turns over and is the card.",
    fx: function (c, t, G) {
      var b = box(G, G.N), cx = (b[0] + b[1]) / 2, B = [cx, 170], o = up(t, 0.12, 0.36), e = up(t, 1.08, 1.36), z = 1.75 * akf(t, [0, 0, 0.14, 1.1, 0.2, 1]) * (1 - 0.4 * e);
      if (e < 1) aqbook(c, B[0], B[1] + 4 * Math.sin(t * 5) + 26 * e, z, { u: o, turn: S(t, 0.28, 0.78), a: 1 - e, r: -3, g: up(t, 0.3, 0.5) });
      G.N.forEach(function (i, j) {
        var k = G.k[i], T = 0.42 + 0.11 * j, u = up(t, T, T + 0.42), f = S(t, T + 0.3, T + 0.56), q = Math.cos(KIT.ez(f) * Math.PI); if (t < T) return; var p = KIT.arcPos(u, B[0] + 30, B[1] - 20, k.x, k.y, 60), s = 1.4 + (k.h / 45 - 1.4) * u, r = 26 * Math.sin(u * 3.1416) * (k.x < cx ? 1 : -1);
        if (q > 0) aqpage(c, p[0], p[1], s, r, q, j * 2 + 1, S(t, T, T + 0.06)); else dput(c, G, i, { x: p[0], y: p[1], sx: -q, r: r * 0.4, tint: ["#c6b8ff", 0.7 * (1 - S(t, T + 0.44, T + 0.68))] }); var w = S(t, T + 0.42, T + 0.74); if (w > 0 && w < 1) for (var n = 0; n < 6; n++) { var A = n * 1.047 + 0.4; tastar(c, k.x + Math.cos(A) * (62 + 44 * w), k.y + Math.sin(A) * (86 + 36 * w), 11 * (1 - w), n % 2 ? AQ.l : AQ.w); }
      });
    } },
  disc: { hit: 0.7, w: "The writing on the card melts into glowing ink that flows in a wide curve into your mana bar. The empty page that is left crumbles.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], b = G.bar, m = S(t, 0.08, 0.4), P = dline([[k.x - 20, k.y + 30], [k.x + 14, k.y - 60], [k.x + 60, k.y - 176], [b[0] - 60, b[1] - 90], [b[0], b[1]]], 9), h = up(t, 0.26, 0.74), q = up(t, 0.66, 1.12), n, v = t - 0.78;
      var par = function (c, w, hh) { if (m <= 0) return; c.save(); c.globalAlpha *= m; drr(c, -w / 2, -hh / 2, w, hh, 7); c.fillStyle = AQ.p; c.fill(); c.restore(); c.lineWidth = 3; c.strokeStyle = BA.o; drr(c, -w / 2, -hh / 2, w, hh, 7); c.stroke(); [-58, -34, -14, 6, 26].forEach(function (y, n) { var s = S(t, 0.1 + 0.05 * n, 0.34 + 0.06 * n); if (s < 1) { var L = [[-46, y], [-16, y + 2], [14, y - 1], [(n ? 40 : 20), y + 1]].map(function (p, a) { return [p[0] * (1 - s) - 20 * s, p[1] + (30 - p[1]) * s * s + (a % 2 ? 26 : 12) * s]; }); aqink(c, dline(L, 4), 1, n ? 5 : 8, 1); } }); };
      if (v <= 0) dput(c, G, i, { in: par }); else for (n = 0; n < 9; n++) { var f = Math.max(0, v - 0.045 * ((n * 5) % 9)), d = DBRK[n].m; dpiece(c, G, i, n, d[0] * 90 * f, 520 * f * f, d[0] * 210 * f, { tint: [AQ.p, 1], z: Math.max(0.15, 1 - 1.1 * f), o: 1 - S(f, 0.36, 0.5) }); }
      bar(c, G, AQ.v); fglow(c, b[0], b[1], 84, AQ.g, 0.95 * abump(t, 0.68, 0.84, 1.08, 1.34)); if (h > 0 && q < 1) { aqink(c, P, h, 15, 1, { u0: q }); var p = mupath(P, h); if (h < 1) aqdrop(c, p[0], p[1], 2.4); }
    } },
};

/* ---------- Oath ---------- */
/* one wing painted once per picture and used for all cards (a wing has many feathers) */
var OW, owing = function (fl) { var z = 1.7, g; if (!OW) { OW = document.createElement("canvas"); OW.width = 200; OW.height = 240; } g = OW.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 200, 240); ohwing(g, 40, 130, z, 1, fl, 1); return function (c, x, y, k, s, a) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale((k * s) / z, k / z); c.drawImage(OW, -40, -130); c.restore(); }; };
DL.oath = {
  draw: { hit: 0.95, w: "A round hole of golden light opens in the clouds above. The cards sink down in its light on small golden wings, and the wings fold away.",
    fx: function (c, t, G) {
      var b = box(G, G.N), cx = (b[0] + b[1]) / 2, w = (b[1] - b[0]) / 2; ohstart(c, t, [cx, G.B - 26], { S: [cx, 74], R: G.N.length > 1 ? 104 : 74, w: w + 24, end: 1.02 });
      var wing = owing((0.72 + 0.28 * Math.sin(t * 19)) * (1 - up(t, 1, 1.2))); [0, 1].forEach(function (F) { G.N.forEach(function (i, j) {
        var k = G.k[i], T = t - 0.05 * j, u = S(T, 0.26, 1.02); if (u <= 0) return; var e = 1 - Math.pow(1 - u, 1.7), y = 100 + (k.y - 100) * e, x = cx + (k.x - cx) * (0.25 + 0.75 * up(u, 0, 0.7)), z = 0.4 + 0.6 * up(u, 0, 0.75), a = 1 - S(T, 1.16, 1.34), r = 4 * Math.sin(T * 6 + j) * (1 - e);
        if (!F) { [-1, 1].forEach(function (s) { wing(c, x + s * (k.w / 2 - 6) * z, y - k.h * 0.2 * z, 1.12 * z, s, a * S(u, 0, 0.12)); }); return; } dput(c, G, i, { x: x, y: y, z: z, r: r, o: S(u, 0, 0.12), tint: ["#fff3c4", 0.7 * (1 - S(T, 0.5, 1.1))] }); ohbits(c, t, 1.02 + 0.05 * j, k.x, k.y - 20, 8, 96);
      }); });
    } },
  disc: { hit: 0.6, w: "Two great wings close round the card and lift it up into the light. One golden feather floats down to your Faith bar.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], u = up(t, 0.02, 0.2) * (1 - up(t, 0.2, 0.56)), l = Math.pow(S(t, 0.6, 1.12), 1.7), y = k.y - (k.y - 62) * l, z = 1 - 0.72 * l, b = G.bar; ohstart(c, t - 0.1, [k.x, G.B - 26], { S: [k.x, 62], R: 72, w: 74, end: 0.98 });
      var a = 1 - S(l, 0.84, 1), sh = up(t, 0.36, 0.56); if (a > 0) { dput(c, G, i, { y: y, z: z * (1 - 0.14 * sh), o: a, tint: ["#fff3c4", 0.4 * sh] }); [-1, 1].forEach(function (s) { ohwing(c, k.x + s * (k.w * 0.5 + 2) * z, y - k.h * 0.36 * z, 2.45 * z, s * Math.cos(up(t, 0.16, 0.52) * 3.1416), Math.max(0.05, u), S(t, 0.02, 0.12) * a); }); }
      bar(c, G, OH.g); var f = S(t, 0.72, 1.34); if (f > 0) { var x = k.x + 20 + (b[0] - k.x - 20) * KIT.ez(f) + 26 * Math.sin(f * 9) * (1 - f), Y = k.y - 170 + (b[1] - k.y + 170) * f * f; ohfeather(c, x, Y + 20, 0.95, 60 + 34 * Math.sin(f * 9), 1, 1 - S(t, 1.32, 1.42)); } ohbits(c, t, 1.3, b[0], b[1], 7, 50); fglow(c, b[0], b[1], 80, OH.c, 0.9 * abump(t, 1.26, 1.34, 1.38, 1.5));
    } },
};
DEALH.add(DL);
})();
