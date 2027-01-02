/* ===== Last attacks, third batch (for review, not in the game yet): world bosses, First Guardian, the four Faceless One stages =====
   Same table as last-units.js. A boss hits one or three targets: everything goes over lxs(S, fn(x, i, h)), x = its place, h = when it is hit.
   S.big = Worldbound: the same move with more and bigger effects. */
function lxs(S, fn) { S.xs.forEach(function (x, i) { fn(x - (S.miss ? 26 : 0), i, S.ht[i]); }); }
/* 1 while it is bent and hurt, 0 once it has pulled itself together */
function lhurt(t, e) { return 1 - KIT.ez(KIT.seg(t, 0.35, e || 0.85)); }
/* the hurt start, laid over a pose */
function lbent(t, P, r) { var h = lhurt(t), j = ltry(t, 0.9); P.x = (P.x || 0) + 1.7 * j; P.y = (P.y || 0) + 3 * h; P.r = (P.r || 0) + (r === undefined ? 7 : r) * h; P.sy = (P.sy || 1) * (1 - 0.07 * h); return P; }
/* darkness with a soft edge around a place */
function ldark(c, x, y, r, a, col) { if (a <= 0) return; var g = c.createRadialGradient(x, y, r * 0.35, x, y, r), q = col || "8,6,18"; g.addColorStop(0, "rgba(" + q + "," + a + ")"); g.addColorStop(1, "rgba(" + q + ",0)"); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
/* middle of all targets */
function lmid(S) { return (S.xs[0] + S.xs[S.xs.length - 1]) / 2 - (S.miss ? 26 : 0); }
/* the blow: flash, ring, pieces, dust */
function lblow(c, t, h, x, y, r, cols, col) { KIT.flash(c, t, h, x, y, r, cols[0], 0.3); KIT.ring(c, t, h, x, ARG, r * 1.1, col || cols[0], 0.55, 6); KIT.burst(c, t, h, x, y, cols, 22, r * 1.15, 0.7, 5.4); apuff(c, t, h, x, ARG, 11, r * 0.62, DUST, 0.65); }
/* a whirl: rings of wind, fire or water from the ground up, wide at the top */
function ltwist(c, x, y, w, h, t, a, cols) {
  if (a <= 0 || h < 2) return;
  for (var n = 11, i = 0; i < n; i++) {
    var v = i / (n - 1), W = w * (0.26 + 0.74 * v), X = x + Math.sin(t * 8 + i * 0.6) * 6 * v, Y = y - h * v, s = t * 13 + i * 1.3;
    c.globalAlpha = a * 0.34; eoval(c, X, Y, W, W * 0.28, cols[i % cols.length]);
    c.globalAlpha = a; eoval(c, X, Y, W, W * 0.28, BA.o, 7, s, s + 3.4); eoval(c, X, Y, W, W * 0.28, cols[i % cols.length], 4.4, s, s + 3.4);
  }
  c.globalAlpha = 1;
}
/* a boulder with glowing cracks */
function lrock(c, r, hot) { KIT.rock(c, 0, 0, r, 0); if (hot) { KIT.trail(c, [[-r * 0.6, -r * 0.2], [0, 0], [r * 0.3, -r * 0.5]], "#ff8a3c", r * 0.2); KIT.trail(c, [[0, 0], [r * 0.15, r * 0.6]], "#ffd25a", r * 0.16); } }

/* ---------- Stone: the Mountain Warden ---------- */
LAST.stone = {
  n: "breaks open at the top like a volcano and rains burning rock on everyone", hit: 2.05, lag: 0.12, fall: 2.5, pre: [1.78, 1.92],
  at: function (t, S) {
    var u = abump(t, 0.85, 1.2, 1.26, 1.36), e = abump(t, 1.28, 1.38, 2.1, 2.4), j = Math.sin(t * 70) * e;
    return lbent(t, { x: 1.6 * j, sy: 1 - 0.13 * u + 0.05 * e, sx: 1 + 0.07 * u, k: { "k-ar": [22 * u - 104 * e, 38, 2], "k-al": [22 * u - 104 * e, 38, 2], "k-core": [0, 0, 8, 0, 0, 1 + 0.4 * u + 0.55 * e], "k-eye": [0, 0, 0, 0, 0, 1, 1, t < 0.35 && Math.sin(t * 40) > 0.3 ? 0.2 : 1], "k-xb": [0, 0, 42, 0, 0, 1 + 0.03 * j], "k-fr": [60 * e, 0, 0, 0, -14 * e] } });
  },
  fx: function (c, t, S) {
    var z = S.z, p = apt(LAST.stone.at(t, S), "", 0, Math.max(-52, Math.min(40, lvol(t)))), p0 = apt(LAST.stone.at(1.33, S), "", 0, -52), i, e = abump(t, 1.3, 1.4, 2.05, 2.35), n = S.big ? 7 : 5;
    /* the crater and its fountain */
    if (e > 0) {
      eoval(c, p[0], p[1], 15 * z * e, 5 * z * e, "#3a2420"); eoval(c, p[0], p[1], 12 * z * e, 3.6 * z * e, "#ff8a1e");
      for (i = 0; i < 20; i++) { var u = (t * 1.7 + KIT.rnd(i)) % 1, s = (KIT.rnd(i + 20) - 0.5) * 2, h = (34 + 24 * KIT.rnd(i + 40)) * z, X = p[0] + s * 44 * z * u, Y = p[1] - h * 4 * u * (1 - u) * (1 - 0.3 * Math.abs(s)) + 26 * u * u; c.globalAlpha = e * (1 - u * u); eoval(c, X, Y, (6 - 3 * u) * z, (6 - 3 * u) * z, ["#ff5a1a", "#ffc23a", "#fff0b0"][i % 3]); }
      c.globalAlpha = 1; bfire(c, p[0], p[1] + 2, 40 * z * e, 11 * z, 4 * Math.sin(t * 20));
      for (i = 0; i < 2; i++) btaper(c, [[p[0] + (i ? 5 : -5) * z, p[1] + 2], [p[0] + (i ? 13 : -12) * z, p[1] + 16 * z * e], [p[0] + (i ? 12 : -17) * z, p[1] + 34 * z * e]], 5 * z * e, "#ff8a1e");
    }
    KIT.flash(c, t, 1.34, p[0], p[1], 80 * z, "#ffd07a", 0.35); apuff(c, t, 1.34, p[0], p[1] - 10, 12, 40 * z, "#5a5048", 0.9); apuff(c, t, 1.7, p[0], p[1] - 34, 10, 40 * z, "#5a5048", 0.9);
    lxs(S, function (x, j, h) {
      for (i = 0; i < n; i++) {
        var l = i === n - 1, d = h - (n - 1 - i) * (0.5 / n), X = x + (l ? 0 : (i % 2 ? 1 : -1) * (12 + 24 * KIT.rnd(i + j * 7))), r = (l ? 17 : 8 + 4 * KIT.rnd(i)) * (S.big ? 1.2 : 1);
        lfly(c, t, d - 0.5, d, [p0[0], p0[1] - 6 + 0.5 * (42 + Math.max(-52, lvol(d - 0.5))) * z * ARF], [X, l && S.miss ? ARG - 50 : ARG - (l ? 40 : 6)], 44 + 26 * KIT.rnd(i + 3), function (u) { for (var k = 1; k < 4; k++) { c.globalAlpha = 0.5 - k * 0.12; eoval(c, -k * r * 0.8, 0, r * (1 - k * 0.18), r * (1 - k * 0.18), k > 1 ? "#ff5a1a" : "#ffc23a"); } c.globalAlpha = 1; c.rotate(u * 9); lrock(c, r, 1); });
        KIT.burst(c, t, d, X, ARG - 6, ["#ff8a1e", "#ffd25a", "#8a8576"], l ? 26 : 9, l ? 96 : 44, 0.55, l ? 6 : 4); apuff(c, t, d, X, ARG, 6, l ? 46 : 22, "#8a7a68", 0.55);
        var b = abump(t, d + 0.03, d + 0.12, h + 0.5, h + 1); if (!l) bfire(c, X, ARG + 2, 17 * b, 5.5, 3 * Math.sin(t * 19 + i));
      }
      KIT.flash(c, t, h, x, ARG - 34, S.big ? 104 : 84, "#ffb04a", 0.34); ecrack(c, t, h, x, 72); KIT.ring(c, t, h, x, ARG, 96, "#ff8a3c", 0.55, 7);
    });
  },
};

/* ---------- Salt: the Drowned Choir ---------- */
LAST.sleet = {
  n: "sings one last note with all its voices, and a whirlpool opens under everyone and throws them up in a pillar of black water", hit: 2.05, lag: 0.1, fall: 2.5,
  grab: function (t) { var a = abump(t, 1.3, 1.8, 2, 2.05); return { x: 4 * Math.sin(t * 17) * a, y: 9 * a, r: 12 * Math.sin(t * 15) * a }; },
  hurt: function (v) { return { y: -58 * Math.sin(3.14 * KIT.seg(v, 0, 0.55)), r: -34 * abump(v, 0, 0.25, 0.3, 0.62), x: -10 * abump(v, 0, 0.3, 0.5, 0.9) }; },
  at: function (t, S) {
    var a = abump(t, 0.75, 1.05, 2, 2.35), w = Math.sin(t * 34) * a, k = { "k-tl": [34 * a + 5 * w, -28, 4], "k-tr": [-34 * a - 5 * w, 30, 4], "k-big": [0, 0, 0, 0, -4 * a + w, 1 + 0.07 * a], "k-eye": [0, 0, 0, 0, 0, 1 + 0.02 * w] }, i;
    for (i = 0; i < 6; i++) k["k-hd" + (i ? ":" + i : "")] = [-9 * a + 2 * w * (i % 2 ? 1 : -1), 0, 6, 0, -3 * a, 1 + 0.07 * a + 0.02 * w * (i % 2 ? 1 : -1)];
    return lbent(t, { sy: 1 + 0.09 * a, sx: 1 - 0.02 * a, k: k }, 5);
  },
  fx: function (c, t, S) {
    var z = S.z, P = LAST.sleet.at(t, S), i, n;
    [[0, -36], [-30, 2], [28, 0], [0, 14]].forEach(function (q, k) { var m = apt(P, "", q[0], q[1]); for (n = 0; n < 3; n++) bhowl(c, t, 0.95 + n * 0.36 + k * 0.06, m[0] + 8, m[1], (S.big ? 110 : 84), k % 2 ? "#8ff0d0" : "#d8fff4", -0.1 + k * 0.05); });
    lxs(S, function (x, j, h) {
      var o = KIT.ez(KIT.seg(t, h - 0.8, h - 0.1)) * afade(t, h + 0.55, h + 0.95), W = (S.big ? 70 : 60) * o, u = KIT.seg(t, h - 0.04, h + 0.14), f = 1 - KIT.seg(t, h + 0.36, h + 0.66), H = (S.big ? 176 : 150) * KIT.ez(u) * (f < 1 ? f : 1);
      apool(c, x, ARG, W, Math.min(1, o * 2));
      for (i = 0; i < 4 && o > 0.05; i++) { for (var p = [], k = 0; k <= 12; k++) { var q = k / 12, a = t * 11 + i * 1.571 + q * 4.6; p.push([x + Math.cos(a) * W * q * 0.95, ARG + Math.sin(a) * W * q * 0.2]); } KIT.trail(c, p, i % 2 ? "#8ff0d0" : "#2f9c94", 3); }
      if (H > 3) {
        ltwist(c, x, ARG, 40, H, t, 0.55, ["#123f48", "#2f9c94", "#8ff0d0"]);
        for (i = 0; i < 5; i++) { var v = (i / 5 + t * 1.5) % 1, b = t * 9 + i * 1.26; bsoul(c, x + Math.cos(b) * 30 * (0.5 + 0.5 * v), ARG - H * v, 0.55 + 0.3 * v, Math.sin(v * 3.14) * f); }
      }
      csplashAt(c, t, h - 0.02, x, 70, S.big ? 62 : 48, 22); csplashAt(c, t, h + 0.5, x, 56, 26, 15); KIT.flash(c, t, h, x, ARG - 50, 96, "#8ff0d0", 0.3); KIT.ring(c, t, h, x, ARG, 104, "#8ff0d0", 0.6, 6);
    });
  },
};

/* ---------- Smoke: the Veiled Stalker ---------- */
LAST.smoke = {
  n: "puts out the light. Only eyes can be seen in the dark, and then its knives come from everywhere", hit: 2.1, lag: 0.1, fall: 2.65, pre: [1.86, 1.98],
  at: function (t, S) {
    var u = abump(t, 0.7, 0.95, 1.1, 1.3), g = t < 2.2 ? 1 - KIT.seg(t, 1.05, 1.25) : KIT.seg(t, 2.22, 2.42), w = Math.sin(t * 20);
    return lbent(t, { y: -5 * u, o: g, k: { "k-al": [-74 * u, -18, -4], "k-ar": [-74 * u, 20, -2], "k-scarf": [(-20 + 9 * w) * u, 15, -14, 0, -3 * u], "k-eye": [0, 0, 0, 0, 0, 1 + 0.3 * u], "k-sm": [0, 0, 40, 0, 0, 1 + 0.5 * u], "k-sh": [0, 0, 42, 0, 0, 1 + 0.06 * u] } });
  },
  fx: function (c, t, S) {
    var a = abump(t, 1, 1.28, 2.12, 2.36), m = (lmid(S) + ARA) / 2 + 20, i, n = S.big ? 11 : 8;
    bsmoke(c, t, 1, ARA, ARG - 30, 13, 64, 0.6);
    ldark(c, m, ARG - 50, 300, 0.95 * a, "10,8,20");
    for (i = 0; i < n + 4; i++) { var b = 1.24 + i * 0.045, o = abump(t, b, b + 0.05, 1.98, 2.06) * (Math.abs(t - b - 0.34) < 0.03 ? 0 : 1); bstalk(c, m - 168 + 336 * KIT.rnd(i * 3 + 1), ARG - 8 - 148 * KIT.rnd(i * 5 + 2), 0.7 + 0.7 * KIT.rnd(i + 9), o, i % 4 === 1 ? "#ff8a9a" : "#f5f2ff"); }
    lxs(S, function (x, j, h) {
      var y = ARG - 40;
      for (i = 0; i < n; i++) {
        var g = (i * 6.283) / n + 0.3 + j, d = h - 0.26 + 0.032 * i * (8 / n), fx = x + Math.cos(g) * 150, fy = y - Math.abs(Math.sin(g)) * 120 - (Math.sin(g) > 0 ? 0 : 10), u = KIT.seg(t, d - 0.16, d);
        if (u <= 0 || u >= 1) { KIT.slash(c, t, d, x + 8 * Math.cos(g), y + 12 * Math.sin(g * 2), i % 2 ? "#fff" : "#c9c0e6", Math.atan2(y - fy, x - fx), 78, 0.26); continue; }
        c.save(); c.translate(fx + (x - fx) * u, fy + (y - fy) * u); c.rotate(Math.atan2(y - fy, x - fx)); KIT.trail(c, [[-54, 0], [-12, 0]], "rgba(245,242,255,.5)", 3); c.scale(1.35, 1.35); lknife(c); c.restore();
      }
      KIT.spark(c, t, h, x, y, 18, "#fff"); KIT.flash(c, t, h, x, y, 76, "#e6dcff", 0.24); KIT.burst(c, t, h, x, y, ["#8f8aa3", "#34304a", "#fff"], 18, 74, 0.55, 5);
    });
  },
};

/* ---------- Spark: the Cinder Tyrant ---------- */
function lheart(c, r, t) { KIT.orb(c, 0, 0, r * 1.25, "#ff7a1a"); var k = 1 + 0.1 * Math.sin(t * 30); c.scale(k, k); [[1.15, BA.o], [1, "#ff7a1a"], [0.62, "#ffd25a"], [0.3, "#fff"]].forEach(function (q) { var w = r * q[0]; c.beginPath(); c.moveTo(0, -w * 1.25); c.lineTo(w * 0.8, 0); c.lineTo(0, w * 1.25); c.lineTo(-w * 0.8, 0); c.closePath(); c.fillStyle = q[1]; c.fill(); }); }
LAST.spark = {
  n: "tears the burning heart out of its own chest and hurls it. Where it lands, a whirl of fire rises", hit: 2.05, lag: 0.13, fall: 2.55, hide: ["k-heart"], gone: [0, 0.01],
  grab: function () { return {}; },
  hurt: function (v) { return { y: -26 * Math.sin(3.14 * KIT.seg(v, 0, 0.5)), r: -26 * abump(v, 0, 0.2, 0.3, 0.6), x: -5 * abump(v, 0, 0.2, 0.5, 0.95) }; },
  at: function (t, S) {
    var g = abump(t, 0.7, 0.88, 0.98, 1.1), u = abump(t, 1, 1.25, 1.52, 1.66), h = abump(t, 1.56, 1.68, 1.85, 2.3), f = Math.sin(t * 16) * (0.35 + u);
    return lbent(t, { y: -10 * u + 3 * h, x: -6 * u + 12 * h, r: -8 * u + 12 * h, k: { "k-heart": [0, 0, 8, 0, -76 * KIT.ez(KIT.seg(t, 0.98, 1.24)), t > 1.58 ? 0.001 : 1 + 0.3 * g + 0.6 * u], "k-ar": [44 * g - 126 * u + 40 * h, 20, -8], "k-al": [44 * g - 126 * u + 40 * h, 20, -8], "k-head": [12 * g - 16 * u + 12 * h, 0, -17], "k-wr": [-26 * u + 22 * h + 6 * f, 10, -6], "k-wl": [-26 * u + 22 * h + 6 * f, 10, -6], "k-tail": [6 * f, 0, 24], "k-halo": [0, 0, -14, 0, 0, 1 + 0.15 * u] } });
  },
  fx: function (c, t, S) {
    var z = S.z, p = apt(LAST.spark.at(Math.min(t, 1.58), S), "", 0, -68), q = apt(LAST.spark.at(t, S), "", 0, 8), i;
    KIT.burst(c, t, 1, q[0], q[1], ["#ffd25a", "#ff7a1a", "#fff"], 18, 54 * z, 0.5, 5); KIT.flash(c, t, 1, q[0], q[1], 50 * z, "#ffb04a", 0.3);
    if (t > 1.02 && t < 1.58) { KIT.trail(c, [[q[0], q[1]], [q[0] + 5 * Math.sin(t * 40), (q[1] + p[1]) / 2], p], "rgba(255,138,30,.45)", 5 * z * (1 - KIT.seg(t, 1.1, 1.4)) + 0.1); for (i = 0; i < 7; i++) { var a = t * 7 + i * 0.9; eoval(c, p[0] + Math.cos(a) * 24 * z, p[1] + Math.sin(a) * 9 * z, 3 * z, 3 * z, i % 2 ? "#ffc23a" : "#ff5a1a"); } }
    lxs(S, function (x, j, h) {
      var d = h - 0.1, H = (S.big ? 190 : 156) * KIT.ez(KIT.seg(t, d, h + 0.16)) * (1 - 0.35 * KIT.seg(t, h + 0.6, h + 1)), f = abump(t, d, d + 0.06, h + 0.55, h + 1);
      lfly(c, t, 1.58, d, p, [x, ARG - 12], 34, function () { for (i = 1; i < 6; i++) { c.globalAlpha = 0.6 - i * 0.1; eoval(c, -i * 11, 0, (15 - i * 2) * z * 0.8, (13 - i * 2) * z * 0.8, i > 2 ? "#e0321e" : "#ff8a1e"); } c.globalAlpha = 1; c.rotate(t * 16); lheart(c, 13 * z, t); });
      if (f > 0) { for (i = 0; i < 7; i++) bfire(c, x + (i - 3) * 15, ARG + 3, (30 + 16 * KIT.rnd(i)) * f, 10, 6 * Math.sin(t * 17 + i)); ltwist(c, x, ARG, S.big ? 58 : 48, H, t, 0.72 * f, ["#e0321e", "#ff8a1e", "#ffd25a"]); }
      lblow(c, t, h, x, ARG - 40, S.big ? 104 : 88, ["#ffd25a", "#ff7a1a", "#e0321e"], "#ff8a1e"); ecrack(c, t, h, x, 66, "#3a1408");
      for (i = 0; i < 14; i++) { var u = KIT.seg(t, h + 0.05 * i, h + 0.6 + 0.05 * i); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; eoval(c, x + Math.cos(i * 2.4 + u * 9) * (20 + 40 * u), ARG - 150 * u, 3.4 * (1 - u) + 1, 3.4 * (1 - u) + 1, i % 2 ? "#ffd25a" : "#ff7a1a"); } } c.globalAlpha = 1;
    });
  },
};

/* ---------- Nature: the Briar Mother ---------- */
/* one petal of the great flower, x, y = its foot, a = how far it leans */
function lpetal(c, x, y, L, w, a, col, dk) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 3); c.bezierCurveTo(-w * 1.15, -L * 0.3, -w, -L * 0.88, 0, -L); c.bezierCurveTo(w, -L * 0.88, w * 1.15, -L * 0.3, 0, 3); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = BA.o; c.stroke(); KIT.trail(c, [[0, -L * 0.12], [0, -L * 0.8]], dk, 3.4); KIT.trail(c, [[-w * 0.3, -L * 0.3], [-w * 0.42, -L * 0.7]], dk, 2.4); KIT.trail(c, [[w * 0.3, -L * 0.3], [w * 0.42, -L * 0.7]], dk, 2.4); c.restore(); }
LAST.nature = {
  n: "opens its rose for the last time and spits out its only seed. It grows into a giant flower that swallows the enemy", hit: 2.1, lag: 0.12, fall: 2.6,
  grab: function (t) { var a = KIT.seg(t, 1.9, 2.1); return { x: 3 * Math.sin(t * 50) * a, r: 5 * Math.sin(t * 24) * a }; },
  hurt: function (v) { return { y: -34 * Math.sin(3.14 * KIT.seg(v, 0.34, 0.72)), x: -16 * abump(v, 0.34, 0.6, 0.72, 1.05), r: -30 * abump(v, 0.34, 0.5, 0.58, 0.85), sx: 1 - 0.3 * abump(v, 0, 0.05, 0.3, 0.38) }; },
  at: function (t, S) {
    var b = abump(t, 0.75, 1.1, 1.22, 1.32), s = abump(t, 1.22, 1.32, 1.42, 1.75), q = abump(t, 1.85, 2.1, 2.15, 2.4);
    return lbent(t, { r: -8 * b + 9 * s, sy: 1 + 0.06 * b - 0.05 * s, k: { "k-rose": [-26 * b + 30 * s, 0, -20, 4 * s, -3 * b, 1 + 0.3 * b - 0.14 * s], "k-crown": [-26 * b + 30 * s, 0, -20], "k-vl": [-40 * b + 20 * s - 46 * q, -14, -4], "k-vr": [34 * b - 30 * s + 46 * q, 14, -4], "k-root": [0, 0, 34, 0, 0, 1 + 0.08 * b], "k-pod": [0, 0, 0, 0, -4 * b] } });
  },
  fx: function (c, t, S) {
    var z = S.z, p = apt(LAST.nature.at(1.28, S), "k-rose", 10, -44), i;
    bpetals(c, t, 1.26, p[0], p[1], 12, 50 * z, 80, 1); KIT.burst(c, t, 1.28, p[0], p[1], ["#ffd65a", "#f7b3c8"], 14, 40 * z, 0.4, 4);
    lxs(S, function (x, j, h) {
      var l = h - 0.5, g = KIT.ez(KIT.seg(t, l, l + 0.24)), o = t < h ? 1 - Math.pow(KIT.seg(t, h - 0.16, h), 2) : KIT.ez(KIT.seg(t, h + 0.34, h + 0.46)), L = (S.big ? 132 : 112) * g * (1 - KIT.seg(t, h + 0.5, h + 0.9)), q = Math.sin(t * 60) * 1.6 * abump(t, h, h + 0.02, h + 0.28, h + 0.34);
      lfly(c, t, 1.28, l, p, [x, ARG - 4], 70, function () { c.rotate(t * 14); eoval(c, 0, 0, 12, 8.6, BA.o); eoval(c, 0, 0, 10, 6.8, "#8a5a2a"); eoval(c, -2, -2, 4, 2, "#d8a860"); });
      apuff(c, t, l, x, ARG, 7, 26, DUST, 0.4);
      if (L > 2) {
        eoval(c, x, ARG + 1, 44 * g, 8 * g, "#2f5a2a");
        /* the outer petals first, the middle one closes over everything */
        [[-1, 1.5, 0.5], [1, 1.5, 0.5], [-1, 1.06, 0.25], [1, 1.06, 0.25]].forEach(function (k, m) { lpetal(c, x + k[0] * (m < 2 ? 15 : 9) * g + q, ARG + 2, L * (m < 2 ? 0.9 : 1), 27 * g, k[0] * (k[1] * o + 0.05 + (m < 2 ? 0.13 : 0)), m < 2 ? "#b83257" : "#e8577e", "#8a1f40"); });
        lpetal(c, x + q, ARG + 3, L * (0.3 + 0.64 * (1 - o)), 25 * g, 0, "#f07a9a", "#b83257"); c.globalAlpha = 1;
        /* teeth along the seam */
        if (o < 0.5) for (i = 0; i < 6; i++) { var Y = ARG - L * (0.28 + i * 0.1), s = i % 2 ? 1 : -1; c.beginPath(); c.moveTo(x + q - s * 3, Y - 5); c.lineTo(x + q - s * 3, Y + 5); c.lineTo(x + q + s * 11, Y); c.closePath(); c.fillStyle = "#fff6dc"; c.fill(); c.lineWidth = 1.8; c.strokeStyle = BA.o; c.stroke(); }
        for (i = 0; i < 4; i++) { var v = i % 2 ? 1 : -1; bvine(c, [x + v * 30, ARG + 2], [x + v * (58 + i * 4), ARG - 16], [x + v * (64 + i * 9), ARG - (30 + i * 6) * g], 7, g * (1 - KIT.seg(t, h + 0.5, h + 0.9))); }
      }
      KIT.ring(c, t, h, x, ARG, 84, "#f7b3c8", 0.5, 5); KIT.flash(c, t, h, x, ARG - 50, 84, "#ffd0de", 0.26);
      bpetals(c, t, h + 0.34, x, ARG - 50, S.big ? 30 : 20, 92, 60, 1.1); KIT.burst(c, t, h + 0.36, x, ARG - 44, ["#e8577e", "#ffd65a", "#86bf5e"], 20, 90, 0.6, 5); apuff(c, t, h + 0.36, x, ARG, 9, 40, DUST, 0.5);
    });
  },
};

/* ---------- Arcana: the Astral Magus ---------- */
LAST.arcana = {
  n: "gives up the stars around its head. They close around the enemy in three rings, pull tight and burst", hit: 2.1, lag: 0.12, fall: 2.55, hide: ["k-ring"], gone: [0, 0.01],
  grab: function (t) { var a = abump(t, 1.35, 1.75, 2.02, 2.1); return { y: -18 * a, r: 7 * Math.sin(t * 9) * a }; },
  hurt: function (v) { return { x: -24 * akf(v, [0, 0, 0.1, 1, 0.6, 0]), r: -20 * akf(v, [0, 0, 0.1, 1, 0.6, 0]), y: -12 * (1 - KIT.seg(v, 0, 0.2)) }; },
  at: function (t, S) {
    var a = abump(t, 0.7, 1.05, 1.25, 1.5), q = abump(t, 1.5, 1.95, 2.08, 2.35), R = KIT.ez(KIT.seg(t, 0.7, 1.15));
    return lbent(t, { y: -16 * a - 9 * q, r: -6 * a + 5 * q, k: { "k-ring": [520 * R, 0, 0, 0, -10 * R, t > 1.18 ? 0.001 : 1 + 0.9 * R, 1, 1 - 0.5 * KIT.seg(t, 1, 1.18)], "k-al": [-12 * a + 8 * q, -20, -6, 0, -10 * a], "k-ar": [-52 * a - 30 * q, 20, -6], "k-comet": [0, 42, -26, 0, 0, 1 + 0.5 * a + 0.3 * q], "k-head": [-8 * a + 6 * q, 0, -16], "k-body": [0, 0, 36, 0, 0, 1, 1 + 0.06 * (a + q)], "k-c1": [200 * R, 0, 0], "k-c2": [-240 * R, 0, 0], "k-bk": [0, 0, 0, 0, -6 * a] } });
  },
  fx: function (c, t, S) {
    var p = apt(LAST.arcana.at(1.15, S), "", 0, -22), i, j0, cols = ["#8fe0ff", "#c9a8ff", "#ffe79a"];
    KIT.flash(c, t, 1.12, p[0], p[1], 64, "#c9a8ff", 0.3); KIT.ring(c, t, 1.12, p[0], p[1], 60, "#8fe0ff", 0.4, 4);
    lxs(S, function (x, j, h) {
      var y = ARG - 46, n = S.big ? 9 : 7;
      for (j0 = 0; j0 < 3; j0++) {
        var go = KIT.ez(KIT.seg(t, 1.14 + j0 * 0.05, h - 0.52 + j0 * 0.05)), sh = Math.pow(KIT.seg(t, h - 0.3, h), 2), r = (20 + 42 * go) * (1 - sh) + 3, X = p[0] + (x - p[0]) * go, Y = p[1] + (y - p[1]) * go - 46 * Math.sin(go * 3.14) + (j0 - 1) * 27 * go * (1 - sh), L = [], til = (j0 - 1) * 0.3;
        if (t < 1.14 || t > h + 0.03) continue;
        for (i = 0; i <= n; i++) { var a = t * (j0 === 1 ? -7 : 7) + (i * 6.283) / n; L.push([X + Math.cos(a) * r * Math.cos(til) - Math.sin(a) * r * 0.3 * Math.sin(til), Y + Math.cos(a) * r * Math.sin(til) + Math.sin(a) * r * 0.3 * Math.cos(til)]); }
        [[0.4, 8], [0.95, 2.6]].forEach(function (q) { c.globalAlpha = q[0]; c.strokeStyle = cols[j0]; c.lineWidth = q[1]; c.beginPath(); c.ellipse(X, Y, r, r * 0.3, til, 0, 6.283); c.stroke(); }); c.globalAlpha = 1;
        L.slice(1).forEach(function (q, k) { estar(c, q[0], q[1], k % 2 ? 7 : 9.5, "#fff"); eoval(c, q[0], q[1], 2.6, 2.6, cols[j0]); });
      }
      KIT.orb(c, x, y, 24 * abump(t, h - 0.14, h, h + 0.02, h + 0.14) + 0.1, "#c9a8ff");
      KIT.flash(c, t, h, x, y, S.big ? 128 : 106, "#e6d8ff", 0.36); for (i = 0; i < 3; i++) KIT.ring(c, t, h + i * 0.07, x, y + 10, 112 - i * 22, cols[i], 0.55, 6 - i); KIT.burst(c, t, h, x, y, ["#fff", "#8fe0ff", "#c9a8ff", "#ffe79a"], 34, 128, 0.8, 5.6);
      for (i = 0; i < 9; i++) { var u = KIT.seg(t, h, h + 0.7); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; estar(c, x + Math.cos(i * 0.7) * 104 * Math.sqrt(u), y + Math.sin(i * 0.7) * 84 * Math.sqrt(u) + 30 * u * u, 12 * (1 - u) + 2, "#fff"); } } c.globalAlpha = 1;
    });
  },
};

/* ---------- Forge: the Rust Colossus ---------- */
LAST.forge = {
  n: "opens its furnace and lets everything out: a river of molten iron that covers the enemy, hardens and bursts", hit: 2.15, lag: 0.13, fall: 2.6, sm: [["", -14, -34, 1, 1.9], ["", 22, -18, 0.8, 1.9]],
  hurt: function (v) { return { x: -14 * abump(v, 0, 0.1, 0.3, 0.7), r: 9 * Math.sin(v * 20) * afade(v, 0.1, 0.8) }; },
  at: function (t, S) {
    var b = abump(t, 0.75, 1.1, 1.2, 1.34), o = abump(t, 1.24, 1.36, 1.85, 2.2), j = Math.sin(t * 66) * (b + 0.5 * o);
    return lbent(t, { x: -7 * b + 6 * o + j, r: -9 * b + 11 * o, k: { "k-fire": [0, 0, 7, 0, 0, 1 + 0.16 * b + 0.34 * o], "k-ar": [-44 * b + 30 * o, 28, -8], "k-al": [44 * b - 26 * o, -28, -8], "k-cog": [t * 300, 0, 0], "k-head": [-6 * b + 7 * o, 0, -20, 0, -5 * b + 2 * j], "k-ch": [0, 0, 0, 0, -6 * b, 1 + 0.2 * b], "k-gr": [0, 0, 0, 0, -3 * b], "k-gl": [0, 0, 0, 0, -3 * b] } });
  },
  fx: function (c, t, S) {
    var z = S.z, p = apt(LAST.forge.at(t, S), "", 0, 8), g = ARA + 52 * z, o = abump(t, 1.26, 1.36, 1.8, 2.05), i, n = S.xs.length, X = S.xs[n - 1] - (S.miss ? 26 : 0), run = KIT.seg(t, 1.42, 1.86 + 0.13 * (n - 1)), fr = g + (X + 44 - g) * run, cold = KIT.seg(t, S.ht[n - 1] - 0.1, S.ht[n - 1] + 0.6), al = afade(t, S.ht[n - 1] + 0.6, S.ht[n - 1] + 1.1);
    for (i = 0; i < 3; i++) apuff(c, t, 0.85 + i * 0.16, p[0] + (i % 2 ? 24 : -24) * z, p[1] - 58 * z, 8, 26 * z, "#d8d4cc", 0.6);
    /* the river */
    if (run > 0 && al > 0) {
      c.globalAlpha = al; [[3, BA.o], [0, cold > 0.5 ? "#4a4648" : "#ff6a1a"]].forEach(function (q) { c.beginPath(); c.moveTo(g - 22 - q[0], ARG + 2); c.quadraticCurveTo(g, ARG - 9 - q[0], g + 20, ARG - 7 - q[0]); for (var x = g + 26; x < fr - 12; x += 14) c.lineTo(x, ARG - 7 - q[0] + 2 * Math.sin(x * 0.2 + t * 12 * (1 - cold))); c.quadraticCurveTo(fr + 6 + q[0], ARG - 8 - q[0], fr + 8 + q[0], ARG + 2); c.quadraticCurveTo((g + fr) / 2, ARG + 13 + q[0], g - 22 - q[0], ARG + 2); c.fillStyle = q[1]; c.fill(); });
      c.globalAlpha = al * (1 - cold); KIT.trail(c, [[g - 4, ARG + 1], [Math.max(g, fr - 8), ARG + 1]], "#ffd25a", 6); for (i = 0; i < 9; i++) { var q0 = (t * 1.4 + KIT.rnd(i)) % 1; eoval(c, g + (fr - g) * KIT.rnd(i + 4), ARG - 4 - 18 * q0, 3 * (1 - q0) + 0.5, 3 * (1 - q0) + 0.5, "#ffc23a"); } c.globalAlpha = 1;
    }
    /* out of the furnace */
    if (o > 0) { var P = bcurve(p, [p[0] + 34 * z, p[1] - 6], [g, ARG], 10, KIT.seg(t, 1.26, 1.44)); c.globalAlpha = 1; btaper(c, P, 30 * z * o, BA.o, 5); btaper(c, P, 30 * z * o, "#ff6a1a", 1); btaper(c, P, 15 * z * o, "#ffd25a"); KIT.orb(c, p[0], p[1], 15 * z * o, "#ffb04a"); }
    lxs(S, function (x, j, h) {
      var u = KIT.ez(KIT.seg(t, h - 0.36, h - 0.1)), k = KIT.seg(t, h - 0.12, h), e = t < h + 0.02, H = (S.big ? 124 : 108) * u, W = (S.big ? 56 : 50) * u;
      if (u > 0 && e) {
        [[3, BA.o], [0, k > 0.5 ? "#55504f" : "#ff6a1a"]].forEach(function (q) { c.beginPath(); c.moveTo(x - W - q[0], ARG + 3); c.bezierCurveTo(x - W - q[0], ARG - H * 0.6, x - W * 0.6, ARG - H - q[0], x, ARG - H - q[0]); c.bezierCurveTo(x + W * 0.6, ARG - H - q[0], x + W + q[0], ARG - H * 0.6, x + W + q[0], ARG + 3); c.closePath(); c.fillStyle = q[1]; c.fill(); });
        c.globalAlpha = 1 - k; for (i = 0; i < 4; i++) KIT.trail(c, [[x + (i - 1.5) * 15 * u, ARG - H * (0.9 - 0.12 * Math.abs(i - 1.5))], [x + (i - 1.5) * 19 * u, ARG - H * 0.2]], "#ffd25a", 6); c.globalAlpha = k; [[[-8, 0.92], [4, 0.62], [-9, 0.3]], [[14, 0.75], [4, 0.62]], [[-26, 0.5], [-9, 0.3], [6, 0.06]], [[24, 0.4], [6, 0.06]]].forEach(function (q) { KIT.trail(c, q.map(function (v) { return [x + v[0], ARG - H * v[1]]; }), "#ffb04a", 3); }); c.globalAlpha = 1;
      }
      c.save(); c.translate(0, ARG); bbits(c, t, h, x, -44, S.big ? 20 : 15, 96, 1, function (i) { c.fillStyle = i % 2 ? "#55504f" : "#6d6664"; c.lineWidth = 2.2; c.strokeStyle = BA.o; c.beginPath(); c.moveTo(-9, 5); c.lineTo(-6, -8); c.lineTo(7, -6); c.lineTo(10, 6); c.closePath(); c.fill(); c.stroke(); KIT.trail(c, [[-3, -3], [3, 3]], "#ff8a1e", 2); }); c.restore();
      KIT.flash(c, t, h, x, ARG - 44, S.big ? 110 : 94, "#ffb04a", 0.32); KIT.burst(c, t, h, x, ARG - 40, ["#ffd25a", "#ff6a1a", "#fff"], 24, 100, 0.6, 5); KIT.ring(c, t, h, x, ARG, 94, "#ff8a1e", 0.5, 6); apuff(c, t, h, x, ARG - 20, 12, 52, "#b9b2aa", 0.8);
    });
  },
};

/* ---------- Illusion: the Mirror Wraith ---------- */
/* the magic box, x, y = the middle of its foot */
function lbox(c, x, y, w, h, r, door) {
  c.save(); c.translate(x, y); c.rotate(r || 0); c.lineWidth = 3; c.strokeStyle = BA.o;
  var R = function (X, Y, W, H, f) { c.fillStyle = f; c.beginPath(); c.rect(X, Y, W, H); c.fill(); c.stroke(); };
  R(-w, -h, w * 2, h, "#4a2a6e"); for (var i = 0; i < 3; i++) { c.fillStyle = "#6a3f9a"; c.fillRect(-w + 6 + (i * (w * 2 - 4)) / 3, -h + 6, (w * 2) / 6, h - 12); }
  R(-w - 6, -h - 9, w * 2 + 12, 12, "#e8b93f"); R(-w - 6, -8, w * 2 + 12, 11, "#e8b93f"); eoval(c, 0, -h / 2, 17, 17, BA.o); eoval(c, 0, -h / 2, 14.6, 14.6, "#e8b93f"); estar(c, 0, -h / 2, 15, "#fff8d8"); c.restore();
}
LAST.illusion = {
  n: "performs its last trick: a magic box drops over the enemy, and seven swords go right through it", hit: 2.1, lag: 0.12, fall: 2.75, pre: [1.72, 1.79, 1.86, 1.93, 2],
  hurt: function (v) { return { r: 13 * Math.sin(v * 13) * abump(v, 0.3, 0.45, 0.6, 1), x: -8 * abump(v, 0.3, 0.45, 0.6, 1) }; },
  at: function (t, S) {
    var b = abump(t, 0.65, 0.85, 0.98, 1.12), a = abump(t, 1.05, 1.22, 1.3, 1.44), q = abump(t, 1.5, 1.66, 2.1, 2.24), d = Math.sin(t * 42) * q, f = abump(t, 2.3, 2.42, 2.52, 2.72);
    return lbent(t, { r: 9 * b - 4 * a, y: -3 * a, k: { "k-hd": [16 * b - 11 * a + 3 * d, 1, -30], "k-al": [34 * b + 56 * a + 20 * q + 50 * f, -8, -26], "k-ar": [-20 * b - 74 * a - 20 * q - 7 * d - 40 * f, 10, -26], "k-cane": [-50 * a - 60 * q - 14 * d, 34, 3], "k-wr": [3 * b - 2 * a, 0, 30, 0, -4 * a], "k-shd": [200 * KIT.ez(KIT.seg(t, 0.9, 2.5)), 0, 0], "k-m2": [0, 0, 0, 0, 0, 1 + 0.05 * (a + q)] } });
  },
  fx: function (c, t, S) {
    var i; estar(c, ARA + 44 * S.z, ARG - 66 * S.z, 20 * abump(t, 1.2, 1.28, 1.3, 1.42), "#fff");
    lxs(S, function (x, j, h) {
      var d = h - 0.72, u = KIT.seg(t, d, d + 0.2), y = ARG + 3 - (1 - u * u) * 230, w = S.big ? 58 : 52, H = S.big ? 124 : 110, e = h + 0.34, v = KIT.seg(t, e, e + 0.6), s = 3 * Math.sin(t * 70) * abump(t, h - 0.42, h - 0.38, h + 0.02, h + 0.1), k;
      if (u > 0 && v <= 0) {
        lbox(c, x + s, y, w, H, 0);
        for (i = 0; i < 7; i++) {
          var l = i === 6, st = l ? h - 0.09 : h - 0.44 + i * 0.07, g = KIT.seg(t, st, st + 0.07), a = l ? 1.571 : (i % 2 ? 3.142 : 0) + [0.3, -0.25, -0.1, 0.16, 0.42, -0.4][i], cx = x + s, cy = ARG - H * (l ? 0.5 : 0.22 + i * 0.105);
          if (g <= 0) continue;
          k = 120 * (1 - g); c.save(); c.translate(cx, cy); c.rotate(a); c.translate(-k, 0);
          /* the blade is hidden inside the box: only the handle and the point can be seen */
          var I = Math.abs(l ? H / 2 : w / Math.cos(a));
          c.fillStyle = "#e6edf4"; c.strokeStyle = BA.o; c.lineWidth = 2.2;
          c.beginPath(); c.rect(-I - 20, -4, 20, 8); c.fill(); c.stroke(); if (g >= 1) { c.beginPath(); c.moveTo(I, -4); c.lineTo(I + 18, -4); c.lineTo(I + 28, 0); c.lineTo(I + 18, 4); c.lineTo(I, 4); c.closePath(); c.fill(); c.stroke(); }
          c.fillStyle = "#e8b93f"; c.beginPath(); c.rect(-I - 25, -11, 6, 22); c.fill(); c.stroke(); c.fillStyle = "#6d2a8a"; c.beginPath(); c.rect(-I - 40, -3.4, 15, 6.8); c.fill(); c.stroke(); c.restore();
          KIT.spark(c, t, st + 0.06, cx + Math.cos(a) * I, cy + Math.sin(a) * I, 7, "#fff");
        }
      }
      apuff(c, t, d + 0.19, x, ARG, 11, 50, DUST, 0.5); KIT.ring(c, t, d + 0.19, x, ARG, 70, "#d8c8ff", 0.4, 4);
      KIT.flash(c, t, h, x, ARG - 52, 90, "#e6d0ff", 0.28); KIT.burst(c, t, h, x, ARG - 50, ["#fff", "#e8b93f", "#c9a8ff"], 20, 92, 0.6, 5);
      /* the box falls open */
      if (v > 0 && v < 1) { c.globalAlpha = 1 - KIT.seg(v, 0.35, 0.75); [-1, 1].forEach(function (q) { c.save(); c.translate(x + q * w, ARG + 2); c.rotate(q * 1.5 * KIT.ez(Math.min(1, v * 1.8))); c.scale(1, 1 - 0.5 * KIT.seg(v, 0, 0.5)); c.fillStyle = "#4a2a6e"; c.strokeStyle = BA.o; c.lineWidth = 3; c.beginPath(); c.rect(q > 0 ? -w : 0, -H, w, H); c.fill(); c.stroke(); c.fillStyle = "#e8b93f"; c.fillRect(q > 0 ? -w + 8 : 8, -H + 8, w - 16, 7); c.restore(); }); c.globalAlpha = 1; }
      apuff(c, t, e, x, ARG - 44, 14, 62, "#efe6ff", 0.6); KIT.burst(c, t, e, x, ARG - 50, ["#ff8ad0", "#8fe0ff", "#ffe27a", "#fff"], 26, 110, 0.8, 4.6);
    });
  },
};

/* ---------- Fate: the Unwritten ---------- */
/* a die with twenty sides that tumbles; n = the number on its front side */
function ld20(c, x, y, r, rot, n) {
  var P = function (k, R, a0) { return [Math.cos(a0 + k) * R, Math.sin(a0 + k) * R]; }, o = [], q = [], i, go = function (l, f) { c.beginPath(); l.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath(); c.fillStyle = f; c.fill(); c.lineWidth = r * 0.06; c.lineJoin = "round"; c.strokeStyle = BA.o; c.stroke(); };
  for (i = 0; i < 6; i++) o.push(P((i * 6.283) / 6, r, -1.571)); for (i = 0; i < 3; i++) q.push(P((i * 6.283) / 3, r * 0.6, -1.571));
  c.save(); c.translate(x, y); c.rotate(rot); go(o, "#c22c72");
  [[o[0], o[1], q[0], "#e85a9e"], [o[5], o[0], q[0], "#ff8ac2"], [o[1], q[0], q[1], "#d83a84"], [o[1], o[2], q[1], "#b82a70"], [o[2], o[3], q[1], "#8a1850"], [o[3], q[1], q[2], "#7a1446"], [o[3], o[4], q[2], "#9a1c5a"], [o[4], o[5], q[2], "#d83a84"], [o[5], q[2], q[0], "#f868a8"], [q[0], q[1], q[2], "#f04a94"]].forEach(function (f) { go(f.slice(0, 3), f[3]); });
  if (n) { c.fillStyle = "#fff"; c.strokeStyle = BA.o; c.lineWidth = r * 0.1; c.font = "800 " + r * 0.5 + "px Alegreya Sans,system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.strokeText(n, 0, r * 0.06); c.fillText(n, 0, r * 0.06); }
  c.restore();
}
LAST.fate = {
  n: "rolls its last die, and it comes out of the sky as big as a house", hit: 2.05, lag: 0.16, fall: 2.6,
  hurt: function (v) { return { sy: 1 - 0.5 * abump(v, 0, 0.03, 0.42, 0.62), sx: 1 + 0.3 * abump(v, 0, 0.03, 0.42, 0.62), y: -12 * abump(v, 0.5, 0.64, 0.66, 0.8) }; },
  at: function (t, S) {
    var w = abump(t, 0.75, 0.9, 1.05, 1.18), u = abump(t, 1.08, 1.2, 1.26, 1.42), f = Math.floor(t * 20), g = (KIT.rnd(f) - 0.5) * (lhurt(t) + 0.6 * abump(t, 1.9, 2.05, 2.2, 2.4)), p = abump(t, 1.5, 1.7, 2.05, 2.3);
    return lbent(t, { x: 8 * g, r: 5 * w - 10 * u, y: -8 * p, k: { "k-ar": [26 * w - 66 * u - 46 * p, 12, -6], "k-al": [-30 * w + 30 * u + 30 * p, -12, -6], "k-head": [8 * w - 12 * u - 9 * p, 0, -16], "k-q": [30 * w - 50 * u - 30 * p, 40, -30, -6 * w, 10 * w - 18 * u - 10 * p], "k-gl": [0, 0, 0, 24 * g, 0], "k-di": [300 * KIT.ez(KIT.seg(t, 0.9, 2)), 0, 0, 0, -12 * p] } });
  },
  fx: function (c, t, S) {
    var z = S.z, p = apt(LAST.fate.at(1.2, S), "k-ar", 46, -16), i;
    /* the small die goes up */
    if (t > 1.16 && t < 1.5) { var u = KIT.seg(t, 1.16, 1.5), X = p[0] + 30 * u, Y = p[1] - 200 * u; KIT.trail(c, [[X - 5, Y + 34], [X, Y]], "rgba(255,63,154,.5)", 7); ld20(c, X, Y, 11 * z, t * 20, 0); }
    bglitch(c, t, ARA, ARG - 20, 100 * z, 90 * z, 7, lhurt(t) * 0.8);
    lxs(S, function (x, j, h) {
      var d = KIT.seg(t, h - 0.34, h), R = S.big ? 58 : 48, up = abump(t, h + 0.02, h + 0.16, h + 0.17, h + 0.3), e = KIT.seg(t, h + 0.56, h + 0.86), y = ARG - R * 0.84 - (1 - d * d) * 250 - 16 * up, r = (1 - d) * -7, sq = abump(t, h, h + 0.03, h + 0.05, h + 0.14), sh = KIT.ez(KIT.seg(t, h - 0.9, h));
      if (t < h && sh > 0) { c.globalAlpha = 0.5 * sh; eoval(c, x, ARG, 52 * sh, 10 * sh, "#14101f"); c.globalAlpha = 1; }
      if (d > 0 && e < 1) { c.save(); c.globalAlpha = 1 - e; c.translate(x, ARG); c.scale(1 + 0.12 * sq, 1 - 0.14 * sq); c.translate(-x, -ARG); ld20(c, x + (e > 0 ? (KIT.rnd(Math.floor(t * 30)) - 0.5) * 34 : 0), y, R, r, t > h - 0.06 ? (S.miss ? "1" : S.kill ? "20" : "17") : Math.ceil(KIT.rnd(Math.floor(t * 24)) * 20)); c.restore(); c.globalAlpha = 1; }
      lblow(c, t, h, x, ARG - 22, S.big ? 118 : 100, ["#ffd0e8", "#ff3f9a", "#3fe0ff"], "#ff7ab8"); ecrack(c, t, h, x, 92); apuff(c, t, h + 0.3, x, ARG, 8, 40, DUST, 0.45);
      bglitch(c, t, x, ARG - 4, 130, 110, 13, abump(t, h + 0.5, h + 0.6, h + 0.75, h + 1));
    });
  },
};

/* ---------- Momentum: the Gale Charger ---------- */
function lcirc(t, S) { var u = KIT.seg(t, 1.12, 2), a = 3.1416 + 6.283 * 3 * u * u * (0.4 + 0.6 * u), m = lmid(S) - ARA, R = 88 + (S.xs.length - 1) * 42; return { x: m + Math.cos(a) * R, y: Math.sin(a) * 17, f: Math.sin(a) > 0.001 ? -1 : 1, R: R, m: m }; }
LAST.momentum = {
  n: "gallops in circles around the enemy, faster and faster, until a storm rises and tears them off the ground", hit: 2.1, lag: 0.06, fall: 2.6,
  grab: function (t) { var a = KIT.seg(t, 1.5, 2.1); return { y: -24 * a * a, r: 22 * Math.sin(t * 19) * a, x: 7 * Math.sin(t * 15) * a }; },
  hurt: function (v) { return { y: -62 * (1 - Math.pow(KIT.seg(v, 0.1, 0.5), 2)) + 38 * (1 - KIT.seg(v, 0, 0.1)), r: 720 * KIT.ez(KIT.seg(v, 0, 0.5)) * (v < 0.5 ? 1 : 0) + 9 * Math.sin(v * 16) * abump(v, 0.5, 0.56, 0.7, 1) }; },
  at: function (t, S) {
    var h = lhurt(t), g = abump(t, 0.86, 0.95, 2.05, 2.3), C = lcirc(t, S), a = t * 30, k = bgal({}, a, g), b = KIT.seg(t, 0.88, 1.12), c2 = t > 1.12 && t < 2, x, y = 0, f = 1, fast = KIT.seg(t, 1.3, 1.6) * (t < 2 ? 1 : 0), st = Math.sin(t * 16) * abump(t, 0.5, 0.6, 0.8, 0.9);
    x = b * b * (C.m - C.R); if (c2) { x = C.x; y = C.y; f = C.f; } else if (t >= 2) { x = C.m - C.R - 40 * KIT.ez(KIT.seg(t, 2, 2.3)); }
    k["k-l2"] = [(k["k-l2"][0] || 0) - 30 * Math.max(0, st), 20, 8]; k["k-head"] = [16 * h + 7 * g, 20, 2]; k["k-horn"] = k["k-head"]; k["k-mane"] = [-9 * g, 34, -44, 0, 0, 1 + 0.15 * g]; k["k-tail"] = [10 * h - 6 * g, -26, 2, 0, 0, 1 + 0.25 * g]; k["k-wing"] = [14 * Math.sin(t * 22) * g, -2, -10];
    return lbent(t, { x: x, y: y - 7 * Math.abs(Math.sin(a * 0.5)) * g, sx: f * (1 + 0.45 * fast), sy: 1 - 0.1 * fast, r: f * 4 * g, o: 1 - 0.62 * fast, k: k }, 6);
  },
  fx: function (c, t, S) {
    var i, j, p, C, m = lmid(S), H0 = KIT.ez(KIT.seg(t, 1.45, 2.05)), f = afade(t, 2.4, 2.9), R = 88 + (S.xs.length - 1) * 42;
    for (i = 0; i < 5; i++) apuff(c, t, 0.9 + i * 0.05, ARA + i * 30, ARG, 5, 20, DUST, 0.45);
    /* the track of its hooves */
    if (t > 1.15 && t < 2.35) { var a0 = abump(t, 1.15, 1.35, 2, 2.35); for (j = 0; j < 3; j++) { p = []; for (i = 0; i < 16; i++) { C = lcirc(Math.min(2, Math.max(1.12, t - i * 0.011)), S); p.push([ARA + C.x, ARG - 8 - j * 24 + C.y * 1.1]); } c.globalAlpha = a0 * 0.4; KIT.trail(c, p, "#5fd6d0", 13 - j * 2); c.globalAlpha = a0 * 0.9; KIT.trail(c, p.slice(0, 10), "#e8fffc", 4); } c.globalAlpha = 1; eoval(c, m, ARG, R, 17, "#d5fffb", 2.6 * a0 + 0.1); }
    lxs(S, function (x, q, h) {
      var e = abump(t, h - 0.55, h - 0.2, h + 0.3, h + 0.75);
      ltwist(c, x, ARG, (S.big ? 74 : 62) * (0.6 + 0.4 * H0), (S.big ? 200 : 172) * H0, t * 1.25, 0.62 * e, ["#5fd6d0", "#d5fffb", "#8fb8c8"]);
      for (i = 0; i < 12 && e > 0; i++) { var v = (t * 1.3 + KIT.rnd(i)) % 1, a = t * 12 + i * 1.7, w = (20 + 46 * v) * H0; c.save(); c.globalAlpha = e * (1 - v); c.translate(x + Math.cos(a) * w, ARG - 165 * v * H0 + Math.sin(a) * w * 0.25); c.rotate(a); if (i % 3) bleaf(c, 5, i); else KIT.rock(c, 0, 0, 5, 0); c.restore(); } c.globalAlpha = 1;
      KIT.flash(c, t, h, x, ARG - 50, 96, "#e8fffc", 0.3); KIT.ring(c, t, h, x, ARG, 110, "#8ff0ea", 0.55, 7); KIT.ring(c, t, h + 0.08, x, ARG - 60, 92, "#fff", 0.5, 4); apuff(c, t, h, x, ARG, 13, 58, DUST, 0.7); KIT.burst(c, t, h, x, ARG - 40, ["#fff", "#5fd6d0"], 20, 100, 0.6, 5); apuff(c, t, h + 0.5, x, ARG, 8, 34, DUST, 0.45);
    });
  },
};

/* ---------- Blood: the Crimson Mass ---------- */
LAST.blood = {
  n: "pours out over the ground, and its own giant ribs rise around the enemy and snap shut like a jaw", hit: 2.1, lag: 0.11, fall: 2.6,
  grab: function (t) { var a = abump(t, 1.5, 1.7, 2, 2.1); return { x: 3 * Math.sin(t * 44) * a, y: 3 * a }; },
  hurt: function (v) { var a = abump(v, 0, 0.03, 0.34, 0.46); return { sx: 1 - 0.3 * a, sy: 1 + 0.08 * a, r: 12 * Math.sin(v * 15) * abump(v, 0.4, 0.5, 0.65, 1), y: -14 * abump(v, 0.42, 0.54, 0.56, 0.7) }; },
  at: function (t, S) {
    var b = abump(t, 0.75, 1.05, 1.14, 1.28), o = abump(t, 1.18, 1.34, 1.9, 2.3), q = abump(t, 2.04, 2.1, 2.16, 2.4), s = Math.sin(t * 24) * (o + 0.4);
    return lbent(t, { r: -6 * b + 4 * o, sx: 1 - 0.07 * b + 0.16 * o, sy: 1 + 0.1 * b - 0.17 * o + 0.05 * q, k: bmaws({ "k-t1": [-26 * b + 5 * s, 18, -14, 0, 0, 1 - 0.2 * o], "k-t3": [6 * s, 26, 30], "k-t2": [22 * b - 5 * s, -20, -12, 0, 0, 1 - 0.2 * o], "k-t4": [5 * s, -28, 32], "k-al": [-40 * b + 14 * o + 4 * s, -24, -4], "k-ar": [-40 * b + 20 * o, 32, 8], "k-rib": [0, 0, -26, 0, 26 * o, 1 - 0.5 * o], "k-pool": [0, 0, 41, 0, 0, 1 + 0.3 * o], "k-vic": [6 * s, 30, -38] }, 0.3 + 1.1 * o + 0.5 * q, 0) });
  },
  fx: function (c, t, S) {
    var z = S.z, n = S.xs.length, X = S.xs[n - 1] - (S.miss ? 26 : 0) + 50, g = ARA + 34 * z, run = KIT.ez(KIT.seg(t, 1.22, 1.62)), al = afade(t, S.ht[n - 1] + 0.7, S.ht[n - 1] + 1.15), i;
    /* blood runs over the ground */
    if (run > 0 && al > 0) { c.globalAlpha = al; var f = g + (X - g) * run; [[2.4, BA.o], [0, "#8a1226"]].forEach(function (q) { c.beginPath(); c.ellipse((g + f) / 2, ARG + 2, (f - g) / 2 + 22 + q[0], 9 + q[0], 0, 0, 6.283); c.fillStyle = q[1]; c.fill(); }); for (i = 0; i < 6; i++) { var v = (t * 1.1 + KIT.rnd(i)) % 1; eoval(c, g + (f - g) * KIT.rnd(i + 3), ARG + 1, 7 * v + 1, 2 * v + 0.6, "#e0324e", 1.8 * (1 - v) + 0.2); } c.globalAlpha = 1; }
    for (i = 0; i < 9; i++) { var p = apt(LAST.blood.at(1.3, S), "", -18 + 9 * (i % 5), (i % 3) * 14 - 10), u = KIT.seg(t, 1.2 + i * 0.03, 1.62 + i * 0.03); bdrop(c, (function (p, i) { return function (w) { return KIT.arcPos(w, p[0], p[1], p[0] + 60 + 26 * KIT.rnd(i), ARG, 40 + 20 * KIT.rnd(i + 4)); }; })(p, i), u, 4.4); }
    lxs(S, function (x, j, h) {
      var up = KIT.ez(KIT.seg(t, h - 0.52, h - 0.2)), cl = Math.pow(KIT.seg(t, h - 0.13, h), 2) * (1 - KIT.ez(KIT.seg(t, h + 0.36, h + 0.6))), dn = KIT.seg(t, h + 0.55, h + 0.9), H = (S.big ? 136 : 116) * up * (1 - dn), sh = Math.sin(t * 66) * 1.6 * abump(t, h, h + 0.02, h + 0.24, h + 0.34), m = S.big ? 4 : 3, k;
      if (H > 3) for (i = m - 1; i >= 0; i--) for (k = -1; k < 2; k += 2) {
        var bx = x + k * (20 + i * 15) + sh, hh = H * (1 - i * 0.14), gap = (26 + i * 8) * (1 - cl) - 5 * cl + i * 2, P = bcurve([bx, ARG + 4], [bx + k * (34 - 8 * cl), ARG - hh * 0.62], [x + k * gap + sh, ARG - hh * (1 - 0.1 * cl) + i * 4], 12);
        btaper(c, P, 15 - i * 1.6, BA.o, 4.4); btaper(c, P, 15 - i * 1.6, "#efe4c8"); c.save(); c.translate(-k * 2, 0); btaper(c, P.slice(0, 9), 4, "#c9b48c"); c.restore(); eoval(c, bx, ARG + 3, 11, 4, "#8a1226");
      }
      KIT.flash(c, t, h, x, ARG - 50, 88, "#ff9aa8", 0.26); KIT.burst(c, t, h, x, ARG - 46, ["#e0324e", "#8a1226", "#ff9aa8"], 28, 104, 0.7, 6); KIT.ring(c, t, h, x, ARG, 92, "#e0324e", 0.5, 6); KIT.slash(c, t, h - 0.02, x - 20, ARG - 66, "#fff", 0.6, 60, 0.2); KIT.slash(c, t, h - 0.02, x + 20, ARG - 66, "#fff", 2.5, 60, 0.2);
      apuff(c, t, h - 0.5, x, ARG, 8, 40, "#8a3a44", 0.5);
    });
  },
};

/* ---------- Greed: the Gilded Hoarder ---------- */
LAST.greed = {
  n: "spits out everything it ever swallowed: gold, crowns, swords and chests bury the enemy", hit: 2.05, lag: 0.13, fall: 2.65,
  hurt: function (v) { return { r: 14 * Math.sin(v * 14) * abump(v, 0.3, 0.45, 0.6, 1), y: -16 * abump(v, 0.5, 0.62, 0.64, 0.78), sy: 1 - 0.2 * abump(v, 0, 0.05, 0.4, 0.55) }; },
  at: function (t, S) {
    var b = abump(t, 0.7, 1.08, 1.16, 1.28), o = abump(t, 1.2, 1.3, 2.1 + 0.13 * ((S ? S.xs.length : 1) - 1), 2.45), j = Math.sin(t * 58) * (0.5 * b + o);
    return lbent(t, { x: -6 * b + 7 * o + 1.2 * j, r: -12 * b + 9 * o, sx: 1 + 0.14 * b - 0.05 * o, sy: 1 + 0.05 * b - 0.03 * o, k: { "k-head": [-8 * b + 4 * o, 0, -8, 0, -3 * b - 5 * o], "k-mth": [0, 0, -16, 0, 3 * o, 1 + 1.2 * o, 1 / (1 + 1.2 * o)], "k-body": [0, 0, 30, 0, 0, 1 + 0.15 * b + 0.03 * j], "k-wr": [-30 * b + 26 * o + 3 * j, 26, -6], "k-wl": [-30 * b + 26 * o + 3 * j, 26, -6], "k-ar": [-50 * b - 20 * o, 28, 6], "k-al": [30 * b + 20 * o, -28, 6], "k-pile": [0, 0, 42, 0, 0, 1 - 0.2 * o], "k-cr": [5 * j, 0, -42, 0, -4 * o] } });
  },
  fx: function (c, t, S) {
    var z = S.z, p = apt(LAST.greed.at(1.5, S), "", 8, -18), i, k, n = S.xs.length, N = S.big ? 44 : 34;
    lxs(S, function (x, j, h) {
      var g = KIT.ez(KIT.seg(t, h - 0.42, h)), d = KIT.ez(KIT.seg(t, h + 0.42, h + 0.72)), a = afade(t, h + 0.8, h + 1.2);
      if (a > 0) { c.globalAlpha = a; bheap(c, x, ARG, (S.big ? 74 : 62) * (1 + 0.25 * d), (S.big ? 116 : 98) * (1 - 0.82 * d), g); c.globalAlpha = 1; }
      /* treasure in the heap */
      if (g > 0.7 && a > 0) { c.globalAlpha = a; c.save(); c.translate(0, 62 * d); bsword(c, x + 26, ARG - 20, 0.72 * g, 0.5, a * (1 - 0.5 * d)); c.restore(); c.globalAlpha = 1; }
      for (i = 0; i < N; i++) {
        var s = h - 0.82 + (0.76 * i) / N + 0.03 * j, big = i % 9 === 4, l = [x + (KIT.rnd(i + j) - 0.5) * 74, ARG - 70 * KIT.rnd(i + 8) * KIT.seg(t, h - 0.4, h)];
        lfly(c, t, s, s + 0.4, [ARA + (p[0] - ARA) * lfat(s), ARG + (p[1] - ARG) * lfat(s) + 8 * (KIT.rnd(i + 2) - 0.5)], l, 34 + 44 * KIT.rnd(i + 5), function () {
          if (!big) { bcoin(c, 0, 0, 7 + 2.4 * KIT.rnd(i), t * 15 + i, i); return; }
          c.rotate(t * 9); k = Math.floor(i / 9) % 3;
          if (k === 0) { lshape(c, "M-13 8V-7L-6 0L0-10L6 0L13-7V8Z", "#ffd24a", 2.4); eoval(c, 0, 4, 2.4, 2.4, "#d8344e"); } else if (k === 1) { lshape(c, "M-15-4H15V11H-15Z", "#8a5a2a", 2.4); lshape(c, "M-15-4C-15-14 15-14 15-4Z", "#a8703a", 2.4); lshape(c, "M-3-6H3V3H-3Z", "#ffd24a", 1.6); } else { lshape(c, "M-9-6H9L0 11Z", "#5fd6f0", 2.2); lshape(c, "M-9-6L-4-12H4L9-6Z", "#c8f6ff", 2.2); }
        });
      }
      KIT.flash(c, t, h, x, ARG - 50, S.big ? 110 : 92, "#ffe79a", 0.3); KIT.ring(c, t, h, x, ARG, 104, "#ffd24a", 0.55, 7); apuff(c, t, h, x, ARG, 12, 54, DUST, 0.6);
      for (i = 0; i < 12; i++) { var u = KIT.seg(t, h, h + 0.62 + 0.2 * KIT.rnd(i)), v = KIT.arcPos(u, x, ARG - 60, x + (i - 5.5) * 17, ARG + 2, 30 + 50 * KIT.rnd(i + 4)); if (u > 0 && u < 1) bcoin(c, v[0], v[1], 7, t * 14 + i, i); }
      for (i = 0; i < 6; i++) { var w = abump(t, h + 0.1 * i, h + 0.1 + 0.1 * i, h + 0.12 + 0.1 * i, h + 0.26 + 0.1 * i); if (w > 0) estar(c, x + (KIT.rnd(i) - 0.5) * 96, ARG - 14 - 66 * KIT.rnd(i + 3), 12 * w, "#fff"); }
    });
    if (t > 1.24 && t < 2.1 + 0.13 * (n - 1)) KIT.orb(c, ARA + (p[0] - ARA) * lfat(t), ARG + (p[1] - ARG) * lfat(t), 8 * z * lfat(t), "#ffd24a");
  },
};

/* ---------- Plague: the Crypt Sovereign ---------- */
/* a dead soldier of green light that runs to the right, x, y = its feet, k = what it carries */
function lhost(c, x, y, z, a, s, k) {
  if (a <= 0) return;
  c.save(); c.translate(x, y); c.scale(z, z); c.globalAlpha = a; c.rotate(0.16);
  for (var i = 1; i < 4; i++) { c.globalAlpha = a * (0.3 - i * 0.07); eoval(c, -14 * i - 8, -30, 20 - i * 3, 13 - i * 2, "#8ee04a"); } c.globalAlpha = a;
  eline(c, [[-3, -20], [-3 + 13 * s, 0]], "#c9f7a4", 4.4); eline(c, [[3, -20], [3 - 13 * s, 0]], "#c9f7a4", 4.4);
  lshape(c, "M-12-20C-14-34-9-44 0-45C10-44 13-34 11-20L5-24L0-17L-6-24Z", "#3f7a2e", 2.4); KIT.trail(c, [[-6, -32], [7, -32]], "#c9f7a4", 2.4); KIT.trail(c, [[-6, -27], [6, -27]], "#c9f7a4", 2.4);
  if (k === 0) { eline(c, [[-14, -30], [48, -36]], "#a8c98a", 3); lshape(c, "M62-37L46-43V-30Z", "#eaffd0", 2); } else if (k === 1) lshape(c, "M12-34L44-52L46-46L16-28Z", "#eaffd0", 2.2); else { eline(c, [[8, -30], [22, -58]], "#a8c98a", 3); lshape(c, "M12-60L34-68L30-48Z", "#eaffd0", 2.2); }
  eoval(c, 3, -54, 11.4, 11, BA.o); eoval(c, 3, -54, 9.6, 9.2, "#eaffd0"); lshape(c, "M-3-48H9V-41H-3Z", "#eaffd0", 1.8); eoval(c, 0, -54, 2.5, 3, "#1f4a14"); eoval(c, 7.4, -54, 2.5, 3, "#1f4a14");
  if (k !== 2) lshape(c, "M-10-58C-9-70 14-70 15-58Z", "#5f9a48", 2.2);
  c.restore(); c.globalAlpha = 1;
}
LAST.undead = {
  n: "calls all who ever died for it, and an army of the dead runs the enemy down", hit: 2.05, lag: 0.17, fall: 2.6, pre: [1.93],
  hurt: function (v) { return { r: 620 * KIT.ez(KIT.seg(v, 0, 0.5)) * 0 - 76 * abump(v, 0, 0.16, 0.46, 0.8), y: -10 * abump(v, 0, 0.14, 0.46, 0.7) + 2.5 * Math.sin(v * 50) * afade(v, 0.3, 0.5), x: -24 * abump(v, 0, 0.2, 0.5, 0.95) }; },
  at: function (t, S) {
    var u = abump(t, 0.75, 1.02, 1.1, 1.2), g = abump(t, 1.14, 1.22, 1.3, 1.6), p = abump(t, 1.5, 1.72, 2.2, 2.5);
    return lbent(t, { y: -9 * u + 3 * g, r: -5 * u + 5 * g + 2 * p, k: { "k-al": [4 * u, -20, -4, 0, -22 * u + 4 * g], "k-ar": [-90 * u - 20 * g - 62 * p, 20, -4], "k-fire": [0, -42, -34, 0, 0, 1 + 0.5 * u + 1.1 * g + 0.5 * p], "k-head": [-9 * u + 6 * g + 4 * p, 0, -14], "k-crown": [0, 0, 0, 0, -3 * u], "k-tomb": [1.6 * Math.sin(t * 60) * g, 0, 42], "k-xf": [0, 0, 0, 0, -8 * p], "k-xb": [0, 0, 42, 0, 0, 1 + 0.05 * (g + p)] } });
  },
  fx: function (c, t, S) {
    var z = S.z, p = apt(LAST.undead.at(1.2, S), "k-al", -42, -40), i, n = S.big ? 12 : 9, V = (S.xs[0] - 20) / 0.85, L = S.xs[S.xs.length - 1];
    KIT.flash(c, t, 1.18, p[0], p[1], 70 * z, "#c9f7a4", 0.35); for (i = 0; i < 3; i++) KIT.ring(c, t, 1.18 + i * 0.1, ARA, ARG, 120, "#8ee04a", 0.6, 6 - i);
    for (i = 0; i < 8; i++) bgreen(c, -46 + i * 34, ARG + 2, 26 * abump(t, 1.2 + i * 0.03, 1.32 + i * 0.03, 1.5, 1.9) * (0.6 + 0.6 * KIT.rnd(i)), 8, 4 * Math.sin(t * 18 + i));
    /* they come out of the ground behind it and run through everybody */
    for (i = n - 1; i >= 0; i--) { var row = i % 3, d = 1.2 + i * 0.078, X = -42 + (t - d) * V * (1.0 + 0.1 * KIT.rnd(i)), s = Math.sin(t * 25 + i * 1.9), up = KIT.seg(t, d - 0.1, d + 0.12); if (t < d - 0.1 || X > L + 130) continue; c.save(); c.beginPath(); c.rect(-90, -120, 620, ARG + 128 + row * 4); c.clip(); lhost(c, Math.max(-42, X), ARG + row * 7 - 6 - 7 * Math.abs(s) + 60 * (1 - up), (0.92 + row * 0.09) * (S.big ? 1.15 : 1), 0.86 * (1 - KIT.seg(X, L + 50, L + 125)), s, i % 3); c.restore(); }
    lxs(S, function (x, j, h) {
      for (i = 0; i < 5; i++) { var k = h - 0.06 + i * 0.07; KIT.slash(c, t, k, x + (i % 2 ? 10 : -8), ARG - 30 - i * 9, i % 2 ? "#eaffd0" : "#8ee04a", 0.3 + i * 0.5, 80, 0.24); KIT.spark(c, t, k, x, ARG - 36, 6, "#eaffd0"); apuff(c, t, k, x - 10 + i * 5, ARG, 4, 26, "#7fae5a", 0.5); }
      KIT.flash(c, t, h, x, ARG - 40, 88, "#c9f7a4", 0.28); KIT.ring(c, t, h, x, ARG, 92, "#8ee04a", 0.5, 6); KIT.burst(c, t, h, x, ARG - 30, ["#8ee04a", "#eaffb0", "#d8caa8"], 24, 96, 0.65, 5);
    });
  },
};

/* ---------- Nebula: the Void Weaver ---------- */
LAST.stars = {
  n: "lets its stars out, and they join into a giant spider of light that comes down from the sky and bites", hit: 2.1, lag: 0.14, fall: 2.6,
  at: function (t, S) {
    var a = abump(t, 0.75, 1.05, 1.5, 1.72), p = abump(t, 1.86, 2.04, 2.12, 2.4), w = Math.sin(t * 24) * a, k = {};
    bspread(k, 0, 0); [1, 2, 3, 4].forEach(function (i) { var b = [0, -14, -20, -28, -36][i] * a + 16 * p; k["k-r" + i] = [b + 3 * w * (i % 2 ? 1 : -1), 11, -2, 0, -4 * a]; k["k-l" + i] = [b - 3 * w * (i % 2 ? 1 : -1), 11, -2, 0, -4 * a]; });
    k["k-ab"] = [0, 0, -6, 0, -6 * a, 1 + 0.2 * a - 0.12 * KIT.seg(t, 1.3, 1.6)]; k["k-head"] = [0, 0, 4, 0, 3 * a]; k["k-fg"] = [0, 0, 18, 0, 5 * p]; k["k-th"] = [0, 0, 22, 0, 0, 1 - 0.4 * a]; k["k-xb"] = [6 * a, 0, -26, 0, 0, 1 + 0.1 * a]; k["k-xf"] = [0, 0, 0, 0, -8 * a];
    return lbent(t, { y: -8 * a + 4 * p, r: -6 * a + 6 * p, k: k });
  },
  fx: function (c, t, S) {
    var q = apt(LAST.stars.at(1.2, S), "", 0, -26), i, m = lmid(S);
    ldark(c, m - 20, ARG - 80, 290, 0.72 * abump(t, 1, 1.35, 2.1, 2.5), "16,8,44");
    lxs(S, function (x, j, h) {
      var z = (S.big ? 1.25 : 1.05) * (S.xs.length > 1 ? 0.8 : 1), dn = Math.pow(KIT.seg(t, h - 0.2, h), 2), rise = KIT.ez(KIT.seg(t, h + 0.3, h + 0.5)), Y = ARG - 136 + 62 * dn, a = KIT.seg(t, 1.5, 1.62) * afade(t, h + 0.3, h + 0.62), w = Math.sin(t * 15), pts = [], leg, L = [];
      /* body, head, eight legs with two joints each */
      var at = function (u, v) { return [x + u * z, Y + v * z]; };
      var B = [[0, -34], [22, -28], [30, -8], [17, 12], [-17, 12], [-30, -8], [-22, -28]], H = [[-11, 18], [-9, 33], [9, 33], [11, 18]], cl = KIT.seg(t, h - 0.08, h) * (1 - rise);
      for (i = 0; i < 8; i++) { var s = i < 4 ? -1 : 1, n = i % 4, lift = (n - 1.5) * 20; leg = [[s * 20, 6 - n * 7], [s * (54 + n * 5 - 10 * cl), -34 + lift * 0.9 + 3 * w * (n % 2 ? 1 : -1)], [s * (74 + n * 3 - 44 * cl), 26 + lift * 0.8 + 16 * cl + 4 * w * (n % 2 ? -1 : 1)]]; L.push(leg); }
      var T = L.concat([B.concat([B[0]]), H.concat([H[0]]), [[-5, 33], [-9, 42 + 5 * cl], [-3 + 2 * cl, 52 + 6 * cl]], [[5, 33], [9, 42 + 5 * cl], [3 - 2 * cl, 52 + 6 * cl]]]);
      T.forEach(function (l) { l.forEach(function (v) { pts.push(v); }); });
      /* the stars fly to their places */
      pts.forEach(function (v, k) { var e = at(v[0], v[1]), f = 1.14 + 0.24 * KIT.rnd(k), u = KIT.ez(KIT.seg(t, f, f + 0.26)); if (t < f || a <= 0 && t > 1.7) return; var g = KIT.arcPos(u, q[0], q[1], e[0], e[1], 50); if (u < 1) { c.globalAlpha = 0.5; KIT.trail(c, [KIT.arcPos(Math.max(0, u - 0.14), q[0], q[1], e[0], e[1], 50), g], "#c9a8ff", 3.4); } c.globalAlpha = t > 1.6 ? a : 1; estar(c, g[0], g[1], (k % 3 ? 5.4 : 8.4) * z * 0.8, k % 4 ? "#fff" : "#ffe79a"); });
      if (a > 0) { c.globalAlpha = a * 0.3; c.fillStyle = "#8a5cff"; [B, H].forEach(function (l) { c.beginPath(); l.forEach(function (v, k) { var e = at(v[0], v[1]); c[k ? "lineTo" : "moveTo"](e[0], e[1]); }); c.closePath(); c.fill(); }); T.forEach(function (l) { var P = l.map(function (v) { return at(v[0], v[1]); }); c.globalAlpha = a * 0.35; KIT.trail(c, P, "#a98aff", 8); c.globalAlpha = a; KIT.trail(c, P, "#efe6ff", 2.8); }); [[-4.5, 24], [4.5, 24]].forEach(function (v) { var e = at(v[0], v[1]); KIT.orb(c, e[0], e[1], 4.6, "#ff8ad0"); }); c.globalAlpha = 1; }
      var y = ARG - 42; KIT.flash(c, t, h, x, y, S.big ? 116 : 96, "#e6d8ff", 0.32); lbite(c, t, h, x, y, 1, "#8a5cff"); KIT.ring(c, t, h, x, ARG, 104, "#c9a8ff", 0.55, 6); KIT.burst(c, t, h, x, y, ["#fff", "#c9a8ff", "#ff8ad0", "#ffe79a"], 26, 108, 0.7, 5);
      for (i = 0; i < 14; i++) { var f = KIT.seg(t, h + 0.34, h + 0.95); if (f > 0 && f < 1) { c.globalAlpha = 1 - f; estar(c, x + (KIT.rnd(i) - 0.5) * 150, ARG - 120 * KIT.rnd(i + 4) + 50 * f * f, 8 * (1 - f) + 1, "#fff"); } } c.globalAlpha = 1;
    });
  },
};

/* ---------- Beast: Packlord Gnarl ---------- */
LAST.beast = {
  n: "bites hold of the enemy and doesn't let go: it shakes it from side to side and slams it into the ground", hit: 2.15, lag: 0.09, fall: 2.6, pre: [1.28],
  grab: function (t, miss) { var a = abump(t, 1.28, 1.36, 1.98, 2.15), s = Math.sin((t - 1.28) * 17), up = abump(t, 1.28, 1.42, 1.9, 2.08) + 1.1 * abump(t, 1.86, 2, 2.03, 2.15); return miss ? { x: 6 * s * a } : { x: -15 * s * a, y: -20 * up, r: -34 * s * a }; },
  hurt: function (v) { var a = akf(v, [0, 0.6, 0.06, 1, 0.42, 1, 0.85, 0]); return { r: -82 * a, x: -14 * a, y: -11 * a - 13 * abump(v, 0.06, 0.16, 0.18, 0.3) }; },
  at: function (t, S) {
    var X = (S ? S.xs[0] : ART) - ARA - 58 * (S ? S.z : 1.35) + 8, b = abump(t, 0.72, 0.96, 1, 1.08), g = KIT.seg(t, 1.02, 1.28), air = Math.sin(3.14 * g), on = abump(t, 1.26, 1.34, 1.9, 2), s = Math.sin((t - 1.28) * 17) * on, up = abump(t, 1.88, 2, 2.03, 2.13), dn = abump(t, 2.08, 2.17, 2.26, 2.5), jaw = abump(t, 1.06, 1.18, 1.2, 1.28);
    return lbent(t, { x: -12 * b + X * KIT.ez(g) + 8 * s + 9 * dn, y: -46 * air - 5 * up + 2 * dn, r: -8 * b + 8 * air + 8 * s - 14 * up + 17 * dn, sy: 1 - 0.1 * b - 0.06 * dn, sx: 1 + 0.06 * b, k: { "k-jaw": [0, 0, 13, 0, 0, 1 + 0.3 * b + 0.8 * jaw + 0.25 * on], "k-head": [-8 * b + 20 * s - 16 * up + 14 * dn, 0, 6, 9 * s, -5 * b], "k-mane": [-12 * s, 0, 4, 0, 0, 1 + 0.12 * b + 0.07 * Math.abs(s)], "k-lr": [-38 * air + 7 * s, 20, 26], "k-ll": [-38 * air + 7 * s, 20, 26], "k-nk": [-16 * s, 0, 14], "k-xb": [-7 * s, 0, 20, 0, 0, 1 + 0.06 * on], "k-xf": [-8 * b + 20 * s - 16 * up + 14 * dn, 0, 6, 9 * s, -5 * b] } });
  },
  fx: function (c, t, S) {
    var x = S.xs[0] - (S.miss ? 26 : 0), i; apuff(c, t, 1.03, ARA, ARG, 10, 36, DUST, 0.5);
    for (i = 0; i < 8; i++) { var u = KIT.seg(t, 1.05 + i * 0.03, 1.5 + i * 0.03); if (u > 0 && u < 1) { c.save(); c.globalAlpha = 1 - u; c.translate(ARA + 30 + i * 13 - 20 * u, ARG - 20 - 40 * KIT.rnd(i) + 30 * u); c.rotate(u * 8 + i); bleaf(c, 6, i); c.restore(); } } c.globalAlpha = 1;
    lbite(c, t, 1.28, x, ARG - 46, 1.1 * (S.big ? 1.2 : 1), "#7a3a14"); KIT.spark(c, t, 1.28, x, ARG - 46, 16, "#fff");
    for (i = 0; i < 4; i++) { var h0 = 1.37 + i * 0.16, v = i % 2 ? 1 : -1, a = KIT.seg(t, h0, h0 + 0.16), e = 1 - Math.abs(a * 2 - 1); if (e > 0) { c.globalAlpha = 0.7 * e; eoval(c, x - 10, ARG - 50, 62 + i * 3, 40, i % 2 ? "#ffe0a8" : "#fff", 5, v > 0 ? -0.5 : 2.5, v > 0 ? 0.7 : 3.7); c.globalAlpha = 1; } KIT.burst(c, t, h0 + 0.05, x + v * 26, ARG - 46, ["#ffe0a8", "#e8862e", "#c98a5a"], 8, 52, 0.4, 4); apuff(c, t, h0 + 0.06, x - 30, ARG, 5, 24, DUST, 0.4); }
    lxs(S, function (x, j, h) { lblow(c, t, h, x, ARG - 14, S.big ? 112 : 94, ["#ffe0a8", "#e8862e", "#fff", "#c98a5a"], "#ffc27a"); ecrack(c, t, h, x, 80); KIT.ring(c, t, h + 0.08, x, ARG, 70, "#fff", 0.45, 4); });
  },
};

/* ---------- Chord: the Dread Conductor ---------- */
LAST.chord = {
  n: "plays one last chord with its full power, and giant organ pipes shoot out of the ground under the enemy", hit: 2.1, lag: 0.12, fall: 2.6, pre: [1.84, 1.93, 2.02],
  hurt: function (v) { return { y: -66 * Math.sin(3.14 * KIT.seg(v, 0, 0.56)), r: -40 * abump(v, 0, 0.25, 0.32, 0.62) + 8 * Math.sin(v * 16) * abump(v, 0.56, 0.62, 0.75, 1), x: -12 * abump(v, 0, 0.3, 0.5, 1) }; },
  at: function (t, S) {
    var u = abump(t, 0.75, 1.1, 1.45, 1.6), h = abump(t, 1.5, 1.62, 1.68, 1.84), b = Math.sin(t * 24) * u, q = abump(t, 1.84, 2.08, 2.2, 2.46);
    return lbent(t, { y: -12 * u - 7 * q, x: 5 * h, r: -9 * u + 11 * h - 4 * q, k: { "k-ar": [-62 * u + 84 * h - 74 * q, 15, -15], "k-al": [72 * u - 50 * h + 78 * q, -15, -15], "k-head": [-15 * u + 18 * h - 12 * q, 0, -22], "k-pp": [0, 0, -4, 0, -6 * u - 4 * q, 1 + 0.16 * u + 0.25 * q], "k-n1": [16 * b, -46, -38, 0, -14 * u - 20 * q, 1 + 0.3 * u], "k-n2": [-16 * b, 40, 6, 0, -14 * u - 20 * q, 1 + 0.3 * u], "k-n3": [16 * b, -32, 24, 0, -14 * u - 20 * q, 1 + 0.3 * u], "k-tr": [-16 * u + 8 * h, 6, 20], "k-tl": [16 * u - 8 * h, 6, 20], "k-xb": [0, 0, 42, 0, 0, 1 + 0.05 * (u + q)], "k-xf": [0, 0, 0, 0, -8 * (u + q)] } });
  },
  fx: function (c, t, S) {
    var z = S.z, i, X = S.xs[0];
    /* five lines run over the ground to the enemy */
    var r = KIT.seg(t, 1.6, 1.86); if (r > 0) bstaff(c, t, ARA + 30 * z, ARA + 30 * z + (X - ARA - 30 * z) * r, ARG - 2, ARG - 2, 2.6, 2.6, 2, afade(t, 1.9, 2.2), 2);
    KIT.ring(c, t, 1.62, ARA + 30 * z, ARG, 60, "#8be04e", 0.45, 5);
    lxs(S, function (x, j, h) {
      var T = [-44, -27, -10, 8, 26, 44], HH = [62, 84, 112, 126, 92, 66], n = 6;
      for (i = 0; i < n; i++) {
        var d = h - 0.3 + [0, 0.1, 0.2, 0.3, 0.16, 0.05][i], u = KIT.seg(t, d, d + 0.09), e = KIT.ez(KIT.seg(t, h + 0.5 + i * 0.02, h + 0.78 + i * 0.02)), H = HH[i] * (S.big ? 1.25 : 1) * (u < 1 ? u * (2 - u) : 1 + 0.05 * Math.sin((t - d) * 40) * afade(t, d + 0.1, d + 0.4)) * (1 - e), px = x + T[i], w = 7.6, f;
        if (H < 2) continue;
        [[2.6, BA.o], [0, "#b8c4cf"]].forEach(function (q) { c.fillStyle = q[1]; c.beginPath(); c.moveTo(px - w - q[0], ARG + 3); c.lineTo(px - w - q[0], ARG - H + 5); c.quadraticCurveTo(px, ARG - H - 8 - q[0], px + w + q[0], ARG - H + 5); c.lineTo(px + w + q[0], ARG + 3); c.closePath(); c.fill(); });
        c.fillStyle = "#eef4fa"; c.fillRect(px - w + 2, ARG - H + 7, 3.6, H - 6); c.fillStyle = "#7d8b98"; c.fillRect(px + w - 4, ARG - H + 7, 4, H - 6);
        if (H > 30) { c.fillStyle = BA.o; c.beginPath(); c.moveTo(px - 4.6, ARG - 20); c.lineTo(px + 4.6, ARG - 20); c.lineTo(px, ARG - 31); c.closePath(); c.fill(); c.fillStyle = "#8be04e"; c.fillRect(px - w, ARG - 15, w * 2, 3.4); }
        apuff(c, t, d, px, ARG, 5, 20, DUST, 0.45);
        for (f = 0; f < 3; f++) { var g = KIT.seg(t, h + f * 0.1, h + 0.6 + f * 0.1); if (g > 0 && g < 1) { c.globalAlpha = (1 - g) * 0.8; c.strokeStyle = f % 2 ? "#8be04e" : "#e6ffd0"; c.lineWidth = 3.4 * (1 - g) + 0.6; c.beginPath(); c.arc(px, ARG - H - 4, 5 + 26 * g, 3.5, 5.9); c.stroke(); c.globalAlpha = 1; } }
      }
      KIT.flash(c, t, h, x, ARG - 64, S.big ? 128 : 108, "#dcffc0", 0.32); [0, 0.08, 0.16].forEach(function (d, k) { KIT.ring(c, t, h + d, x, ARG - 50, 128 - k * 26, k % 2 ? "#fff" : "#8be04e", 0.55, 7 - k * 1.6); }); ecrack(c, t, h, x, 70); KIT.burst(c, t, h, x, ARG - 60, ["#8be04e", "#fff", "#c9f7a4"], 20, 110, 0.6, 5);
      for (i = 0; i < (S.big ? 12 : 9); i++) { var v = KIT.seg(t, h + i * 0.02, h + 0.85 + i * 0.02), a = -2.9 + i * (2.6 / 8); if (v > 0 && v < 1) bnote(c, x + Math.cos(a) * 128 * Math.sqrt(v), ARG - 66 + Math.sin(a) * 92 * Math.sqrt(v) + 26 * v * v, 1.05, 1 - v * v, i % 2); }
    });
  },
};

/* ---------- Eclipse: the Pale Eclipse ---------- */
LAST.eclipse = {
  n: "lets go of sun and moon, and they crash into each other right above the enemy: day and night end at once", hit: 2.1, lag: 0.12, fall: 2.6, hide: ["k-sun"], gone: [0, 0.01],
  at: function (t, S) {
    var u = abump(t, 0.72, 1, 1.12, 1.4), q = abump(t, 1.46, 1.66, 2, 2.1), c = abump(t, 2.02, 2.1, 2.2, 2.46);
    return lbent(t, { y: -14 * u - 10 * q + 2 * c, r: -4 * u + 4 * c, k: { "k-sun": [200 * u, -48, -14, 0, 0, t > 1.1 ? 0.001 : 1 + 0.5 * u], "k-al": [92 * u + 54 * q - 20 * c, -19, -6], "k-ar": [-62 * u - 44 * q + 20 * c, 19, -6], "k-head": [0, 0, -36, 0, -4 * u - 4 * q, 1 + 0.08 * u + 0.16 * q], "k-ray": [160 * KIT.ez(KIT.seg(t, 0.8, 2.3)), 0, -36, 0, -4 * u - 4 * q, 1 + 0.3 * u + 0.5 * q], "k-body": [0, 0, -16, 0, 0, 1, 1 + 0.05 * q], "k-xb": [0, 0, -16, 0, 0, 1 + 0.07 * (u + q)], "k-xf": [0, 0, 0, 0, -5 * q] } });
  },
  fx: function (c, t, S) {
    var z = S.z, P = LAST.eclipse.at(1.09, S), a = apt(P, "k-al", -48, -14), b = apt(P, "k-ar", 48, -40), i, m = lmid(S);
    ldark(c, m, ARG - 90, 280, 0.82 * abump(t, 1.5, 1.95, 2.25, 2.7), "14,6,26");
    KIT.flash(c, t, 1.1, a[0], a[1], 50 * z, "#ffcf5a", 0.3); KIT.flash(c, t, 1.1, b[0], b[1], 50 * z, "#c8d4ff", 0.3);
    lxs(S, function (x, j, h) {
      var C = [x, ARG - 128], k = h - 0.34, u = KIT.seg(t, 1.1, k), R = (S.big ? 32 : 27) * (S.xs.length > 1 ? 0.8 : 1), v = u * u * (3 - 2 * u), w, n;
      if (t > 1.1 && u < 1) {
        /* the sun rises on one side, the moon comes round on the other */
        for (n = 5; n >= 0; n--) { w = Math.max(0, v - n * 0.035); var s = KIT.arcPos(w, a[0], a[1], C[0] - R * 0.5, C[1], 34), o = KIT.arcPos(w, b[0], b[1], C[0] + R * 0.5, C[1], -10); o[0] += Math.sin(w * 3.14) * (x - b[0]) * 0.8; o[1] -= Math.sin(w * 3.14) * 26; if (n) { c.globalAlpha = 0.28 - n * 0.04; eoval(c, s[0], s[1], R * (0.5 + 0.5 * w), R * (0.5 + 0.5 * w), "#ffcf5a"); eoval(c, o[0], o[1], R * (0.5 + 0.5 * w), R * (0.5 + 0.5 * w), "#a9b8ff"); c.globalAlpha = 1; } else { bsun(c, s[0], s[1], R * (0.45 + 0.55 * w), t * 3); bmoon(c, o[0], o[1], R * (0.45 + 0.55 * w), t * -3); } }
      }
      /* they are one: a black disc with a burning rim that falls on the enemy */
      var f = KIT.seg(t, h - 0.14, h), y = C[1] + (ARG - 46 - C[1]) * f * f, g = abump(t, k - 0.02, k + 0.08, h, h + 0.1), i2;
      KIT.flash(c, t, k, C[0], C[1], 96, "#fff", 0.28); KIT.ring(c, t, k, C[0], C[1] + 6, 92, "#ffcf5a", 0.4, 5);
      if (g > 0) { c.globalAlpha = g; KIT.orb(c, x, y, R * 1.35, "#ffb04a"); for (i = 0; i < 12; i++) { var q = i * 0.5236 + t * 4, L = R * (1.5 + 0.4 * Math.sin(t * 20 + i * 2)); KIT.trail(c, [[x + Math.cos(q) * R, y + Math.sin(q) * R], [x + Math.cos(q) * L, y + Math.sin(q) * L]], i % 2 ? "#ffcf5a" : "#c8d4ff", 4); } eoval(c, x, y, R * 1.06, R * 1.06, "#fff6d8"); eoval(c, x, y, R, R, "#120a1c"); c.globalAlpha = 1; }
      var e = abump(t, h - 0.02, h + 0.05, h + 0.3, h + 0.75), W = S.big ? 54 : 44;
      if (e > 0) { c.globalAlpha = 0.85 * e; c.fillStyle = "#1c0f30"; c.fillRect(x - W * e, -110, W * 2 * e, ARG + 110); eoval(c, x, ARG, W * e, W * 0.2 * e, "#1c0f30"); c.fillStyle = "#ffcf5a"; c.fillRect(x - W * e - 5, -110, 6, ARG + 110); c.fillStyle = "#a9b8ff"; c.fillRect(x + W * e - 1, -110, 6, ARG + 110); c.globalAlpha = 0.9 * e; c.fillStyle = "#fff"; c.fillRect(x - 7 * e, -110, 14 * e, ARG + 110); c.globalAlpha = 1; }
      KIT.ring(c, t, h, x, ARG, 124, "#ffcf5a", 0.6, 8); KIT.ring(c, t, h + 0.09, x, ARG, 104, "#a9b8ff", 0.6, 6); KIT.burst(c, t, h, x, ARG - 30, ["#ffcf5a", "#fff", "#a9b8ff", "#3a2060"], 32, 126, 0.75, 6); apuff(c, t, h, x, ARG, 12, 56, "#8a7aa0", 0.7); ecrack(c, t, h, x, 84, "#2a1840");
    });
  },
};

/* ---------- Oath: the Sworn Paladin ---------- */
LAST.oath = {
  n: "raises its sword one last time, and the blade grows to the sky as a beam of light. It comes down on everyone", hit: 2.1, lag: 0.05, fall: 2.6,
  at: function (t, S) {
    var u = KIT.ez(KIT.seg(t, 0.8, 1.15)), d = Math.pow(KIT.seg(t, 1.94, 2.1), 2), b = KIT.ez(KIT.seg(t, 2.32, 2.58)), q = abump(t, 2.08, 2.14, 2.24, 2.5), w = Math.sin(t * 50) * abump(t, 1.2, 1.4, 1.9, 1.96), s = KIT.seg(t, 0.62, 0.95);
    return lbent(t, { x: -5 * u + 15 * d - 10 * b, r: -7 * u + 17 * d - 10 * b + 0.7 * w, y: -5 * u + 7 * d - 2 * b, sy: 1 - 0.06 * q, k: { "k-ar": [(-14 * u + 82 * d - 68 * b) + w, 27, -6, -7 * u * (1 - b), -11 * u * (1 - d)], "k-pr": [-18 * u * (1 - d), 14, -10], "k-al": [-60 * s * (1 - b), -20, -14, 7 * s * (1 - b), 0], "k-cape": [-9 * u + 24 * d - 15 * b, 0, -16, 0, 0, 1, 1 + 0.2 * (u - b)], "k-head": [-15 * u + 22 * d - 7 * b, 0, -18], "k-halo": [0, 0, -56, 0, -8 * (u - b), 1 + 0.5 * (u - b)], "k-lr": [14 * d * (1 - b), 8, 20], "k-ll": [-14 * d * (1 - b), 8, 20], "k-xb": [-10 * (u - d), 0, 0, 0, 0, 1 + 0.16 * (u - b)], "k-xf": [0, 0, 0, 0, -10 * (u - b)] } });
  },
  fx: function (c, t, S) {
    var P = LAST.oath.at(t, S), A = apt(P, "k-ar", 37, -14), B = apt(P, "k-ar", 56, -58), L0 = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, dx = (B[0] - A[0]) / L0, dy = (B[1] - A[1]) / L0, far = S.xs[S.xs.length - 1] + 60 - ARA, L = L0 + Math.max(160, far - 40 * S.z) * KIT.ez(KIT.seg(t, 1.14, 1.5)) * (1 - KIT.ez(KIT.seg(t, 2.14, 2.34))), g = abump(t, 1.12, 1.25, 2.14, 2.32), i, W = (S.big ? 17 : 13);
    for (i = 0; i < 12; i++) { var v = (t * 1.5 + KIT.rnd(i)) % 1, a = i * 2.1; if (g > 0 && t < 1.9) { c.globalAlpha = g * v; estar(c, A[0] + Math.cos(a) * 90 * (1 - v), A[1] - 20 + Math.sin(a) * 66 * (1 - v), 6 * v, "#fff3b8"); } } c.globalAlpha = 1;
    if (g > 0) {
      /* the way of the blade as it comes down */
      if (t > 1.94 && t < 2.3) { for (i = 1; i < 7; i++) { var Q = LAST.oath.at(t - i * 0.014, S), a0 = apt(Q, "k-ar", 37, -14), b0 = apt(Q, "k-ar", 56, -58), l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1; c.globalAlpha = (0.3 - i * 0.04) * afade(t, 2.1, 2.2); KIT.trail(c, [a0, [a0[0] + ((b0[0] - a0[0]) / l) * L, a0[1] + ((b0[1] - a0[1]) / l) * L]], "#ffe08a", 22); } c.globalAlpha = 1; }
      var blade = function (w, col, k) { c.beginPath(); c.moveTo(A[0] - dy * w, A[1] + dx * w); c.lineTo(A[0] + dx * (L - w * 2.4) - dy * w, A[1] + dy * (L - w * 2.4) + dx * w); c.lineTo(A[0] + dx * (L + k), A[1] + dy * (L + k)); c.lineTo(A[0] + dx * (L - w * 2.4) + dy * w, A[1] + dy * (L - w * 2.4) - dx * w); c.lineTo(A[0] + dy * w, A[1] - dx * w); c.closePath(); c.fillStyle = col; c.fill(); };
      c.globalAlpha = 0.3 * g; blade(W * 1.9 * g, "#ffd76a", 16); c.globalAlpha = 0.95 * g; blade(W * g, "#ffd25a", 5); blade(W * 0.62 * g, "#fffbe8", 0); c.globalAlpha = 1;
    }
    lxs(S, function (x, j, h) {
      bdawn(c, x, ARG, t, h, S.big ? 62 : 50, S.big ? 128 : 104); lblow(c, t, h, x, ARG - 24, S.big ? 118 : 98, ["#fff3b8", "#ffd25a", "#fff"], "#ffe08a"); ecrack(c, t, h, x, 84, "#8a6a20"); KIT.slash(c, t, h, x, ARG - 50, "#fff", 1.35, 110, 0.3);
    });
    for (i = 0; i < 7; i++) { var X = ARA + 50 + i * 30; if (X < S.xs[0] - 30) { apuff(c, t, 2.1, X, ARG, 4, 20, DUST, 0.45); KIT.burst(c, t, 2.1, X, ARG - 3, ["#fff3b8", "#ffd25a"], 6, 34, 0.45, 4); } }
  },
};

/* ---------- Pact: the Archfey Patron ---------- */
/* the smile of the Patron without the Patron: eyes, antlers and far too many teeth; o = how far it is open */
function lgrin(c, x, y, z, o, a, t) {
  if (a <= 0) return;
  c.save(); c.translate(x, y); c.scale(z, z); c.globalAlpha = a; var i, s, T = 8;
  [-1, 1].forEach(function (s) { KIT.trail(c, [[s * 13, -46], [s * 24, -66], [s * 22, -88]], BA.o, 7); KIT.trail(c, [[s * 24, -66], [s * 40, -80]], BA.o, 6.4); KIT.trail(c, [[s * 13, -46], [s * 24, -66], [s * 22, -88]], "#d8a860", 4); KIT.trail(c, [[s * 24, -66], [s * 40, -80]], "#d8a860", 3.6);
    c.save(); c.translate(s * 23, -28); c.rotate(s * -0.26); c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(0, -14, 14, 0); c.quadraticCurveTo(0, 8, -14, 0); c.closePath(); c.fillStyle = "#a8ffe4"; c.fill(); c.lineWidth = 2.6; c.strokeStyle = BA.o; c.stroke(); eoval(c, 0, -2, 2.6, 6, "#1a0e2a"); c.restore(); });
  var top = function (u) { return -8 + 26 * (1 - u * u) * 0.55 - 6 * o; }, bot = function (u) { return -8 + 26 * (1 - u * u) * (1 + 0.75 * o) + 4 * o; };
  c.beginPath(); for (i = -T; i <= T; i++) c[i > -T ? "lineTo" : "moveTo"]((i / T) * 46, top(i / T)); for (i = T; i >= -T; i--) c.lineTo((i / T) * 46, bot(i / T)); c.closePath(); c.fillStyle = "#3a0f3a"; c.fill(); c.lineWidth = 7; c.strokeStyle = BA.o; c.stroke(); c.lineWidth = 4; c.strokeStyle = "#e8a0ff"; c.stroke();
  for (i = -T + 1; i < T; i++) for (s = -1; s < 2; s += 2) { var u = i / T, X = u * 46, Y = s < 0 ? top(u) : bot(u), L = (bot(u) - top(u)) * (0.56 - 0.2 * o) * -s; c.beginPath(); c.moveTo(X - 3.2, Y); c.lineTo(X + 3.2, Y); c.lineTo(X, Y + L); c.closePath(); c.fillStyle = "#fff"; c.fill(); }
  c.restore(); c.globalAlpha = 1;
}
LAST.pact = {
  n: "smiles wider and wider, until the smile leaves its face, grows above the enemy and bites", hit: 2.1, lag: 0.14, fall: 2.6,
  at: function (t, S) {
    var b = abump(t, 0.7, 0.92, 1.12, 1.3), g = Math.sin(t * 34) * abump(t, 0.7, 0.85, 1.1, 1.3), q = abump(t, 1.36, 1.6, 1.98, 2.1), s = abump(t, 2.04, 2.1, 2.2, 2.45), f = Math.sin(t * 13);
    return lbent(t, { y: -6 * b + 1.5 * g - 10 * q, r: -7 * b + 5 * s, k: { "k-head": [12 * b + 3 * g - 9 * q + 9 * s, 0, -16, 0, 0, 1 + 0.16 * b], "k-ar": [-26 * b - 92 * q + 30 * s, 11, -12], "k-al": [36 * b + 62 * q - 20 * s, -11, -12], "k-star": [0, 37, -22, 0, 0, Math.max(0.05, 1 + q - 0.6 * b)], "k-wr": [-12 * q + 7 * f * (b + q), 8, -6, 0, 0, 1 + 0.12 * q], "k-wl": [12 * q - 7 * f * (b + q), -8, -6, 0, 0, 1 + 0.12 * q], "k-body": [3 * g, 0, 40], "k-mu": [0, 0, 43, 0, 0, 1 + 0.12 * q], "k-xb": [0, 0, 42, 0, 0, 1 + 0.05 * q], "k-xf": [0, 0, 0, 0, -8 * q] } });
  },
  fx: function (c, t, S) {
    var z = S.z, p = apt(LAST.pact.at(1.2, S), "k-head", 0, -24);
    ldark(c, lmid(S), ARG - 70, 260, 0.7 * abump(t, 1.2, 1.6, 2.1, 2.45), "36,10,48");
    bflies(c, t, 1.1, p[0], p[1], 6, 90, 0.8);
    lxs(S, function (x, j, h) {
      var u = KIT.ez(KIT.seg(t, 1.14, 1.56)), Z = (0.34 * z + ((S.big ? 1.75 : 1.45) * (S.xs.length > 1 ? 0.72 : 1) - 0.34 * z) * u), o = abump(t, 1.62, h - 0.18, h - 0.1, h), dn = Math.pow(KIT.seg(t, h - 0.14, h), 2), X = p[0] + (x - p[0]) * u, Y = p[1] + 16 * z + (ARG - 102 - p[1] - 16 * z) * u - 20 * Math.sin(u * 3.14) + 54 * dn - 5 * o, a = Math.min(1, KIT.seg(t, 1.14, 1.22)) * afade(t, h + 0.34, h + 0.7), ch = Math.sin(t * 52) * 2.4 * abump(t, h, h + 0.02, h + 0.3, h + 0.36);
      lgrin(c, X + ch, Y, Z, 1.5 * o, a, t);
      lbite(c, t, h, x, ARG - 46, S.big ? 1.7 : 1.4, "#8a3aa8"); KIT.flash(c, t, h, x, ARG - 46, S.big ? 118 : 98, "#f0c8ff", 0.3); KIT.ring(c, t, h, x, ARG, 104, "#e8a0ff", 0.55, 6); KIT.burst(c, t, h, x, ARG - 46, ["#e8a0ff", "#6fe0c8", "#fff", "#c060e0"], 26, 108, 0.7, 5.4);
      bflies(c, t, h + 0.3, x, ARG - 60, S.big ? 15 : 11, 110, 0.9);
    });
  },
};

/* ---------- The First Guardian ---------- */
LAST.firstguardian = {
  n: "turns the lock in his own chest as far as it goes. The vault opens under the enemy, and everything he guarded shoots up in one pillar of gold", hit: 2.1, lag: 0.13, fall: 2.6,
  grab: function (t) { var a = abump(t, 1.72, 1.9, 2.02, 2.1); return { y: 13 * a, r: 9 * Math.sin(t * 17) * a, sy: 1 - 0.05 * a }; },
  hurt: function (v) { return { y: -74 * Math.sin(3.14 * KIT.seg(v, 0, 0.6)), r: -38 * abump(v, 0, 0.28, 0.34, 0.66) + 8 * Math.sin(v * 15) * abump(v, 0.6, 0.66, 0.8, 1), x: -12 * abump(v, 0, 0.3, 0.55, 1) }; },
  at: function (t, S) {
    var a = abump(t, 0.72, 0.95, 1.6, 1.82), s = 3 * KIT.ez(KIT.seg(t, 0.98, 1.66)), q = abump(t, 1.64, 1.76, 2.3, 2.5), b = abump(t, 2.05, 2.12, 2.2, 2.4), j = Math.sin(t * 50) * abump(t, 1, 1.2, 1.5, 1.7);
    return lbent(t, { y: 1.5 * b - 3 * q, r: 3 * a - 4 * q + 3 * b + 0.8 * j, k: { "k-al": [-26 * a - 16 * q, -30, -20, 9 * a, -6 * a - 5 * q], "k-ar": [0, 30, -20, 0, -12 * q + 3 * b], "k-pr": [0, 30, -28, 0, -4 * q], "k-pl": [0, -30, -28, 0, -4 * q], "k-lock": [360 * s, 0, -7, 0, 0, 1 + 0.16 * a], "k-glow": [0, 0, -7, 0, 0, 1 + 0.5 * a + 0.9 * q], "k-eye": [0, 1, -47, 0, 0, 1 + 0.3 * a + 0.5 * q], "k-head": [12 * a - 12 * q + 6 * b, 0, -32], "k-cape": [0, 0, -30, 0, 0, 1, 1 + 0.1 * q] } });
  },
  fx: function (c, t, S) {
    var z = S.z, p = apt(LAST.firstguardian.at(t, S), "", 0, -7), i;
    for (i = 0; i < 3; i++) KIT.spark(c, t, 1.1 + i * 0.18, p[0], p[1], 9, "#ffe79a"); KIT.flash(c, t, 1.68, p[0], p[1], 90 * z, "#ffe79a", 0.4); KIT.orb(c, p[0], p[1], 15 * z * abump(t, 1.64, 1.76, 2.2, 2.5) + 0.1, "#ffd25a");
    /* the light of the lock runs over the ground */
    var r = KIT.seg(t, 1.66, 1.8), X = S.xs[0] - (S.miss ? 26 : 0) - 46; if (r > 0) { var g = ARA + 40 * z, al = afade(t, 2.2, 2.6); c.globalAlpha = al; [["#c2831e", 7], ["#fff3b8", 3]].forEach(function (q) { KIT.trail(c, [[g, ARG + 2], [g + (X - g) * Math.min(1, r * 1.2), ARG + 2]], q[0], q[1]); }); c.globalAlpha = 1; }
    lxs(S, function (x, j, h) {
      var o = KIT.ez(KIT.seg(t, h - 0.42, h - 0.24)) * (1 - Math.pow(KIT.seg(t, h + 0.62, h + 0.74), 2)), W = S.big ? 56 : 50, f = abump(t, h - 0.03, h + 0.05, h + 0.42, h + 0.66), in0 = KIT.seg(t, h - 0.66, h - 0.5) * afade(t, h + 0.85, h + 1.15);
      if (in0 > 0) {
        /* the hatch in the ground with its two doors */
        c.globalAlpha = in0; eoval(c, x, ARG + 2, W + 9, 15, BA.o); eoval(c, x, ARG + 2, W + 6.6, 13, "#8a7f6e"); eoval(c, x, ARG + 2, W, 10, "#3a2a10"); if (o > 0) { c.globalAlpha = in0 * o; eoval(c, x, ARG + 2, W - 3, 8.6, "#ffc93c"); eoval(c, x, ARG + 2, W * 0.6, 5, "#fff3b8"); c.globalAlpha = in0; }
        [-1, 1].forEach(function (s) { var a = o * 2.3, q = Math.cos(a), v = Math.sin(a); c.beginPath(); c.moveTo(x + s * W, ARG - 6); c.lineTo(x + s * W, ARG + 10); c.lineTo(x + s * (W - W * q), ARG + 12 - 44 * v); c.lineTo(x + s * (W - W * q), ARG - 8 - 44 * v); c.closePath(); c.fillStyle = o > 0.5 ? "#5f564a" : "#8a7f6e"; c.fill(); c.lineWidth = 2.6; c.strokeStyle = BA.o; c.stroke(); KIT.trail(c, [[x + s * (W - W * q * 0.5), ARG - 6 - 22 * v], [x + s * (W - W * q * 0.5), ARG + 10 - 22 * v]], "#edbf45", 4); });
        if (o < 0.3) { bkeyh(c, x, ARG - 1, 0.5, in0); } c.globalAlpha = 1;
      }
      bpillar(c, x, ARG, (S.big ? 46 : 38), f, t);
      for (i = 0; i < 26; i++) { var u = KIT.seg(t, h - 0.02 + i * 0.016, h + 0.62 + i * 0.016), s = (KIT.rnd(i) - 0.5) * 2; if (u <= 0 || u >= 1) continue; var P = [x + s * 82 * u, ARG - 4 * (88 + 66 * KIT.rnd(i + 7)) * u * (1 - u)]; if (i % 7 === 3) { c.save(); c.translate(P[0], P[1]); c.rotate(t * 9 + i); lshape(c, "M-11 7V-6L-5 0L0-9L5 0L11-6V7Z", "#ffd24a", 2.2); c.restore(); } else if (i % 7 === 5) { c.save(); c.translate(P[0], P[1]); c.rotate(t * 7 + i); lshape(c, "M-7-5H7L0 9Z", i % 2 ? "#5fd6f0" : "#ff6a8a", 2); c.restore(); } else bcoin(c, P[0], P[1], 7, t * 14 + i, i); }
      KIT.flash(c, t, h, x, ARG - 50, 110, "#fff3b8", 0.34); KIT.ring(c, t, h, x, ARG, 112, "#ffd25a", 0.6, 7); KIT.burst(c, t, h, x, ARG - 20, ["#ffe79a", "#fff", "#edbf45"], 24, 110, 0.7, 5); apuff(c, t, h + 0.72, x, ARG, 11, 48, DUST, 0.5); KIT.ring(c, t, h + 0.73, x, ARG, 70, "#d9cdb2", 0.4, 4);
    });
  },
};

/* ---------- The Faceless One: Abyssal Herald ---------- */
function llamp(c, z) { c.scale(z, z); lshape(c, "M-7-8H7L10 8H-10Z", "#173f38", 2.4); eoval(c, 0, 0, 6.4, 5, "#8ff0d0"); eoval(c, 0, 0, 1.8, 4.6, "#04100e"); c.lineWidth = 2; c.strokeStyle = BA.o; c.beginPath(); c.arc(0, -11, 4, 3.14, 6.28); c.stroke(); }
LAST.abherald = {
  n: "swings its lantern and throws it. It breaks, and what lived in its light comes out and strikes", e: "Then it turns to water inside its robe.", hit: 1.62, fall: 1.95, hide: ["k-lamp"], gone: [0, 0.01], wd: 30,
  at: function (t) {
    var up = KIT.ez(KIT.seg(t, 0.35, 0.72)), j = ltry(t, 0.75), b = abump(t, 0.72, 0.92, 0.96, 1.06), th = abump(t, 0.96, 1.06, 1.12, 1.4), w = Math.sin(t * 15) * abump(t, 0.55, 0.7, 0.85, 0.95), q = abump(t, 1.36, 1.5, 1.66, 1.9);
    return { x: 1.3 * j + 7 * th, y: 4 * (1 - up), r: 12 * (1 - up) - 11 * b + 15 * th, sy: 0.94 + 0.06 * up, k: { "k-ar": [-14 * b + 10 * w + 20 * th, 12, -4, 6 * th, -10 * b], "k-lamp": [-70 * b + 40 * w, 45, -32, 0, 0, t > 1.04 ? 0.001 : 1 + 0.35 * b], "k-al": [-52 * b + 24 * th - 70 * q, -12, -4], "k-head": [8 * (1 - up) - 6 * b + 7 * th, 0, -12], "k-bd": [9 * Math.sin(t * 21) * (b + q), 0, -14], "k-ey": [0, 5, -28.6, 0, 0, 1 + 0.5 * (b + q)] } };
  },
  fx: function (c, t, S) {
    var z = S.z, p = apt(LAST.abherald.at(1.03), "", 52, -40), x = S.x, h = 1.62, i, o = abump(t, 1.28, 1.42, 2, 2.3), s;
    lfly(c, t, 1.04, 1.27, p, [x, ARG - 6], 34, function () { KIT.orb(c, 0, 0, 11, "#8ff0d0"); llamp(c, 1.15 * z); }, 13);
    KIT.flash(c, t, 1.27, x, ARG - 8, 52, "#8ff0d0", 0.3); KIT.burst(c, t, 1.27, x, ARG - 8, ["#d8fff4", "#8ff0d0", "#173f38"], 16, 56, 0.5, 4); csplashAt(c, t, 1.27, x, 46, 22, 13);
    apool(c, x, ARG, 50 * o, o);
    for (i = 0; i < 4; i++) { s = i % 2 ? 1 : -1; var up = KIT.ez(KIT.seg(t, 1.3 + i * 0.03, 1.5)) * (1 - KIT.ez(KIT.seg(t, 2, 2.26))), hit = KIT.ez(KIT.seg(t, h - 0.1, h)), H = (i < 2 ? 104 : 76) * up, bx = x + s * (i < 2 ? 20 : 36); if (up > 0.03) stent(c, [bx, ARG + 3], [bx + s * (34 + 10 * hit), ARG - H * 0.7], [x + s * (34 * (1 - hit) + (S.miss ? 26 : 3) * hit) + 4 * Math.sin(t * 18 + i) * (1 - hit), ARG - H * (1 - hit) - (i < 2 ? 48 : 26) * up * hit], i < 2 ? 13 : 10, s); }
    /* the eye that lived in the lantern */
    var e = abump(t, 1.34, 1.46, 1.95, 2.15); if (e > 0) { KIT.orb(c, x, ARG - 104, 17 * e, "#2fbf8f"); beye(c, x, ARG - 104, 21, e * (1 - 0.6 * abump(t, h - 0.04, h, h + 0.02, h + 0.12)), 0); }
    KIT.flash(c, t, h, x, S.y, 68, "#d8fff4", 0.26); KIT.ring(c, t, h, x, ARG, 78, "#8ff0d0", 0.5, 5); KIT.burst(c, t, h, x, S.y, SEA, 20, 80, 0.6, 5); csplashAt(c, t, h, x, 52, 28, 16);
  },
};

/* ---------- Abyssal Vessel ---------- */
LAST.abvessel = {
  n: "tears its robe open, and the thing inside shoots out of its chest and bites", hit: 1.6, fall: 2.05, wd: 34,
  grab: function () { return {}; },
  at: function (t, S) {
    var up = KIT.ez(KIT.seg(t, 0.35, 0.75)), j = ltry(t, 0.8), b = abump(t, 0.75, 1.02, 1.26, 1.4), o = abump(t, 1.3, 1.42, 1.85, 2.02), w = Math.sin(t * 32) * b;
    return { x: 1.4 * j - 5 * b - 5 * o + w, y: 4 * (1 - up) - 2 * b, r: 11 * (1 - up) - 7 * b - 9 * o, k: amask(2, 0.3 * b + 0.42 * o, { "k-gash": [0, 0, 12, 0, 0, 1 + 0.14 * b + 0.22 * o, 1 + 0.5 * b + 0.9 * o], "k-tl": [18 * b + 24 * o + 5 * w, -10, 0], "k-tr": [-26 * b - 34 * o - 5 * w, 10, 0], "k-top": [-10 * b - 20 * o + 4 * w, 4, -44], "k-head": [-8 * b - 22 * o, 0, -14, 0, -2 * o], "k-ft": [0, 0, 36, 0, 0, 1, 1 + 0.2 * o] }) };
  },
  fx: function (c, t, S) {
    var z = S.z, p = apt(LAST.abvessel.at(t, S), "", 3, 12), h = 1.6, g = t > 1.85 ? 0 : KIT.ez(KIT.seg(t, 1.32, h)), pull = KIT.ez(KIT.seg(t, 1.52, 1.84)), i, op = abump(t, 1.34, 1.5, h - 0.05, h + 0.01) + 0.25 * KIT.seg(t, h + 0.18, h + 0.3);
    KIT.flash(c, t, 1.32, p[0], p[1], 46 * z, "#8ff0d0", 0.28); KIT.burst(c, t, 1.32, p[0], p[1], SLIME, 16, 50, 0.5, 4.6);
    if (g > 0.02) {
      var e = [p[0] + (S.x - 24 - p[0]) * g, p[1] + (S.y - p[1]) * g]; p = [p[0] + (e[0] - 30 - p[0]) * pull, p[1] + (e[1] - p[1]) * pull]; var m = [(p[0] + e[0]) / 2, Math.min(p[1], e[1]) - 56 * g * (1 - pull) + 10 * Math.sin(t * 20)], P = bcurve(p, m, e, 16), a = Math.atan2(e[1] - P[13][1], e[0] - P[13][0]);
      for (i = 1; i < P.length; i++) { var w = (12 + 9 * (i / P.length)) * z; c.strokeStyle = BA.o; c.lineWidth = w + 5; c.beginPath(); c.moveTo(P[i - 1][0], P[i - 1][1]); c.lineTo(P[i][0], P[i][1]); c.stroke(); } for (i = 1; i < P.length; i++) { w = (12 + 9 * (i / P.length)) * z; c.strokeStyle = i % 2 ? "#2a6a52" : "#347a60"; c.lineWidth = w; c.beginPath(); c.moveTo(P[i - 1][0], P[i - 1][1]); c.lineTo(P[i][0], P[i][1]); c.stroke(); } for (i = 3; i < 15; i += 3) eoval(c, P[i][0], P[i][1] + 2, 3.2, 3.2, "#8ff0d0");
      /* the head: a round mouth full of teeth that opens towards the enemy */
      c.save(); c.translate(e[0], e[1]); c.rotate(a); c.scale(z * 1.12, z * 1.12); [-1, 1].forEach(function (s) { c.save(); c.rotate(s * 0.62 * op); lshape(c, s < 0 ? "M-15 3C-17-19 6-25 32-7C24-2 10 2-4 3Z" : "M-15-3C-17 19 6 25 32 7C24 2 10-2-4-3Z", "#2a6a52", 3); lshape(c, s < 0 ? "M-3 1C4-9 16-10 28-6C20-2 10 1-3 1Z" : "M-3-1C4 9 16 10 28 6C20 2 10-1-3-1Z", "#8a2a4a", 0); for (i = 0; i < 4; i++) { var X = 5 + i * 7, y = s * (1.6 + i * 1.2); c.beginPath(); c.moveTo(X - 3, y + s * 2); c.lineTo(X + 3, y + s * 2); c.lineTo(X + 1, y - s * 7); c.closePath(); c.fillStyle = "#fff6dc"; c.fill(); c.lineWidth = 1.5; c.strokeStyle = BA.o; c.stroke(); } if (s < 0) { eoval(c, 2, -13, 4.6, 4.6, BA.o); eoval(c, 2, -13, 3.2, 3.2, "#ffd25a"); eoval(c, 11, -14, 3.4, 3.4, BA.o); eoval(c, 11, -14, 2.2, 2.2, "#ffd25a"); } c.restore(); }); c.restore();
    }
    lbite(c, t, h, S.x, S.y, 0.9, "#22594a"); KIT.flash(c, t, h, S.x, S.y, 66, "#d8fff4", 0.25); KIT.burst(c, t, h, S.x, S.y, SLIME, 20, 80, 0.6, 5); KIT.ring(c, t, h, S.x, ARG, 74, "#8ff0d0", 0.5, 5);
  },
};

/* ---------- Incomplete Manifestation ---------- */
LAST.abmanif = {
  n: "throws its whole body into the air and comes down on the enemy, and tentacles break out of the ground all around", hit: 1.8, fall: 2.3, wd: 74,
  hurt: function (v) { var a = abump(v, 0, 0.04, 0.35, 0.7); return { sy: 1 - 0.45 * a, sx: 1 + 0.25 * a, x: -12 * abump(v, 0.1, 0.3, 0.5, 0.95) }; },
  at: function (t, S) {
    var up = KIT.ez(KIT.seg(t, 0.35, 0.8)), j = ltry(t, 0.85), b = abump(t, 0.85, 1.08, 1.14, 1.24), f = KIT.seg(t, 1.18, 1.8), air = 4 * f * (1 - f), q = abump(t, 1.78, 1.84, 1.9, 2.15), X = (S ? S.x : ART) - ARA - 14 - (S && S.miss ? 30 : 0), s = Math.sin(t * 28);
    return { x: 1.5 * j + X * f, y: 5 * (1 - up) + 4 * b - 88 * air + 3 * q, r: 9 * (1 - up) - 7 * b - 10 * KIT.seg(f, 0, 0.3) * (1 - KIT.seg(f, 0.5, 1)) + 12 * KIT.seg(f, 0.5, 0.9) * (1 - KIT.seg(t, 1.8, 2)), sy: (1 - 0.14 * b - 0.17 * q) * (1 + 0.08 * air), sx: 1 + 0.07 * b + 0.12 * q, k: amask(3, 0.3 * air + 0.25 * q, { "k-al": [30 * b - 88 * air + 30 * q, -14, -40], "k-ar": [-20 * air, 32, -17], "k-glow": [0, -3, -20, 0, 0, 1 + 0.16 * b + 0.2 * air], "k-head": [-8 * b + 9 * air + 8 * q, 24, -18], "k-tl": [-26 * b + (26 + 9 * s) * air, -20, -36], "k-tr": [26 * b - (26 + 9 * s) * air, 14, -36], "k-lamp": [26 * s * air, 41, 18] }) };
  },
  fx: function (c, t, S) {
    var x = S.x - (S.miss ? 30 : 0), h = 1.8, i, sh = KIT.seg(t, 1.2, 1.8) * (t < 1.8 ? 1 : 0);
    if (sh) { c.globalAlpha = 0.4 * sh; eoval(c, x, ARG, 30 + 34 * sh, 6 + 7 * sh, "#04100e"); c.globalAlpha = 1; } apuff(c, t, 1.2, ARA, ARG, 13, 54, DUST, 0.6); ecrack(c, t, 1.2, ARA, 46, "#1d3f4c");
    for (i = 0; i < 6; i++) { var s = i % 2 ? 1 : -1, n = Math.floor(i / 2), u = KIT.ez(KIT.seg(t, h + 0.02 + n * 0.05, h + 0.2 + n * 0.05)) * (1 - KIT.ez(KIT.seg(t, h + 0.55 + n * 0.04, h + 0.85 + n * 0.04))), bx = x + s * (56 + n * 22), H = (112 - n * 20) * u, w = Math.sin(t * 15 + i * 2) * 9; if (u > 0.03) stent(c, [bx, ARG + 4], [bx + s * 22, ARG - H * 0.75], [bx - s * (14 + 12 * u) + w, ARG - H], 15 - n * 2, -s); apuff(c, t, h + 0.02 + n * 0.05, bx, ARG, 5, 22, DUST, 0.45); }
    KIT.flash(c, t, h, x, ARG - 20, 110, "#8ff0d0", 0.3); ecrack(c, t, h, x, 104, "#1d3f4c"); [0, 0.08, 0.16].forEach(function (d, k) { KIT.ring(c, t, h + d, x, ARG, 130 - k * 26, k === 1 ? "#d8fff4" : "#8ff0d0", 0.6, 7 - k); }); KIT.burst(c, t, h, x, ARG - 12, SEA.concat(["#bdb7a6"]), 30, 118, 0.75, 6); apuff(c, t, h, x, ARG, 17, 74, DUST, 0.75); csplashAt(c, t, h, x, 84, 36, 18);
  },
};

/* ---------- The Faceless One ---------- */
LAST.faceless = {
  n: "lets go of its mask. An eye as wide as the sky opens over the enemy, and whatever it looks at is pressed into the ground", hit: 2.15, lag: 0.09, fall: 2.65,
  grab: function (t) { var a = KIT.seg(t, 1.72, 2.15); return { x: 2.5 * Math.sin(t * 60) * a, sy: 1 - 0.14 * a, y: 2 * a }; },
  hurt: function (v) { var a = abump(v, 0, 0.03, 0.4, 0.75); return { sy: 1 - 0.56 * a, sx: 1 + 0.34 * a, x: 2 * Math.sin(v * 70) * a }; },
  at: function (t, S) {
    var h = lhurt(t), u = abump(t, 0.8, 1.2, 2.05, 2.45), q = abump(t, 2.1, 2.16, 2.24, 2.5), fl = t < 0.5 && Math.sin(t * 50) > 0.2 ? 0.35 : 1, s = Math.sin(t * 9);
    return lbent(t, { y: 4 * h - 13 * u + 5 * q, r: 0, k: amask(4, 0.5 * u + 0.25 * q + 0.03 * s * u, { "k-glow": [0, 0, -7, 0, 0, 1 + 0.3 * u, 1, fl], "k-al": [7 * Math.sin(t * 5) * u + 12 * q, 18, -40], "k-ar": [-7 * Math.sin(t * 5) * u - 12 * q, 18, -40], "k-hl": [-9 * q, 0, -2], "k-hr": [9 * q, 0, -2], "k-halo": [150 * KIT.ez(KIT.seg(t, 0.8, 2.3)), 0, -50, 0, -4 * u, 1 + 0.22 * u], "k-tl": [(-16 + 7 * s) * u, 20, -20], "k-tr": [(16 - 7 * s) * u, 20, -20], "k-ey": [0, 0, -28, 0, 0, 1 + 0.16 * u] }) }, 4);
  },
  fx: function (c, t, S) {
    var m = lmid(S), y = ARG - 152, W = 104 + 26 * (S.xs.length - 1), o = akf(t, [1.1, 0, 1.3, 0.12, 1.42, 0.12, 1.62, 1, 2.08, 0.92, 2.15, 0.62, 2.3, 1, 2.6, 0.9, 2.85, 0]), i, g;
    ldark(c, m, ARG - 90, 300, 0.8 * abump(t, 0.95, 1.3, 2.5, 2.95), "4,18,20");
    if (o > 0) {
      var L = KIT.seg(t, 1.62, 1.78) * afade(t, 2.5, 2.75);
      /* what it looks at lies in its light */
      if (L > 0) lxs(S, function (x, j, h) { var w = 46 * (S.big ? 1.2 : 1), p = KIT.seg(t, h - 0.02, h + 0.06) * afade(t, h + 0.3, h + 0.7); g = c.createLinearGradient(0, y, 0, ARG); g.addColorStop(0, "rgba(143,240,208,0)"); g.addColorStop(0.3, "rgba(143,240,208,.5)"); g.addColorStop(1, "rgba(216,255,244,.75)"); c.fillStyle = g; c.globalAlpha = L * (0.55 + 0.45 * p); c.beginPath(); c.moveTo(m - 13, y + 14); c.lineTo(m + 13, y + 14); c.lineTo(x + w, ARG + 2); c.lineTo(x - w, ARG + 2); c.closePath(); c.fill(); eoval(c, x, ARG + 2, w, 9, "#d8fff4"); c.globalAlpha = 1; });
      arays(c, m, y, W * 0.7, W * (0.86 + 0.12 * Math.sin(t * 9)), 0.7 * o, t * 0.5, 22);
      c.save(); c.translate(m, y);
      var lid = function (k) { c.beginPath(); c.moveTo(-W - k, 0); c.quadraticCurveTo(0, -W * 0.72 * o - k * 1.6, W + k, 0); c.quadraticCurveTo(0, W * 0.72 * o + k * 1.6, -W - k, 0); c.closePath(); };
      lid(9); c.fillStyle = "#123f38"; c.fill(); lid(4); c.fillStyle = BA.o; c.fill(); lid(0); c.fillStyle = "#dff5ea"; c.fill(); c.save(); c.clip();
      for (i = 0; i < 12; i++) { var s = i % 2 ? 1 : -1, v = (i - 5.5) * 5; KIT.trail(c, [[s * W, v], [s * W * 0.72, v * 0.8 + 3 * Math.sin(i)], [s * W * 0.5, v * 0.5]], "#8fbfae", 1.6); }
      var ly = 5 * KIT.seg(t, 1.62, 1.75), r = W * 0.36; eoval(c, 0, ly, r + 3, r + 3, BA.o); eoval(c, 0, ly, r, r, "#1f9a72"); eoval(c, 0, ly, r * 0.78, r * 0.78, "#2fbf8f"); for (i = 0; i < 18; i++) { var q = i * 0.349 + t * 0.4; KIT.trail(c, [[Math.cos(q) * r * 0.42, ly + Math.sin(q) * r * 0.42], [Math.cos(q) * r * 0.92, ly + Math.sin(q) * r * 0.92]], "#8ff0d0", 2); }
      eoval(c, 0, ly, r * (0.34 - 0.2 * KIT.seg(t, 1.9, 2.12)), r * 0.86, "#04100e"); eoval(c, -r * 0.4, ly - r * 0.4, r * 0.16, r * 0.16, "#fff"); c.restore(); c.restore();
      /* tears of dark water from the rim */
      for (i = 0; i < 6; i++) { var d = (t * 1.3 + KIT.rnd(i)) % 1, X = m + (i - 2.5) * W * 0.3; if (o > 0.5) { c.globalAlpha = 1 - d; eoval(c, X, y + W * 0.3 * (1 - Math.pow((X - m) / W, 2)) + 60 * d * d, 2.6, 5, "#5fc4b8"); } } c.globalAlpha = 1;
    }
    lxs(S, function (x, j, h) {
      KIT.flash(c, t, h, x, ARG - 24, S.big ? 116 : 100, "#d8fff4", 0.34); ecrack(c, t, h, x, 96, "#0d3a34"); [0, 0.07, 0.14].forEach(function (d, k) { KIT.ring(c, t, h + d, x, ARG, 124 - k * 28, k === 1 ? "#d8fff4" : "#8ff0d0", 0.6, 7 - k); }); KIT.burst(c, t, h, x, ARG - 6, SEA, 24, 110, 0.65, 5.4); apuff(c, t, h, x, ARG, 14, 62, "#4f9484", 0.75);
      if (t > h - 0.4 && t < h) for (i = 0; i < 5; i++) { var a = (t * 5 + i / 5) % 1; c.globalAlpha = 0.7 * a; KIT.trail(c, [[x + (i - 2) * 17, ARG - 120 + 70 * a], [x + (i - 2) * 17, ARG - 96 + 74 * a]], "#d8fff4", 3.4); } c.globalAlpha = 1;
    });
  },
};
