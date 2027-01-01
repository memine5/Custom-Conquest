/* ===== Last attacks, second batch (for review, not in the game yet): elites, Abomination, dungeon guardians, animal spirits =====
   Same table as last-units.js. Every one does something it never does in a normal attack. S.z = size of the figure. */
/* how far the target is, in units of the figure */
function lfar(S) { return (S.x - ARA) / (S.z || 1); }
/* two rows of teeth that snap shut, in any colour */
function lbite(c, t, t0, x, y, z, col) {
  var u = KIT.seg(t, t0 - 0.12, t0), a = Math.min(1, u * 4) * (1 - KIT.seg(t, t0 + 0.14, t0 + 0.34)), g = 24 * (1 - u * u);
  if (a <= 0) return;
  c.globalAlpha = a;
  [-1, 1].forEach(function (s) { for (var i = 0; i < 5; i++) { var X = x + (i - 2) * 15 * z, Y = y + s * (g + 15 - 2.4 * (i - 2) * (i - 2)) * z; c.beginPath(); c.moveTo(X - 7.5 * z, Y); c.lineTo(X + 7.5 * z, Y); c.lineTo(X, Y - s * 17 * z); c.closePath(); c.fillStyle = i % 2 ? "#fff" : "#f6f1e0"; c.fill(); c.lineWidth = 2.6; c.strokeStyle = col || BA.o; c.stroke(); } });
  c.globalAlpha = 1;
}

/* ---------- The General ---------- */
LAST.general = {
  n: "leaps with its own banner and rams it into the ground under the enemy", e: "It sinks down and falls, and only its banner still stands.", hit: 1.55, fall: 1.95, hide: ["k-flag"], gone: [1.15, 1.45], wd: 36,
  at: function (t, S) {
    var up = KIT.ez(KIT.seg(t, 0.35, 0.72)), j = ltry(t, 0.75), cr = abump(t, 0.8, 0.95, 0.98, 1.06), f = KIT.seg(t, 1.02, 1.52), air = Math.sin(f * 3.14), lift = KIT.ez(KIT.seg(t, 0.6, 0.9)), dn = KIT.seg(t, 1.38, 1.55), q = abump(t, 1.53, 1.6, 1.64, 1.9);
    return {
      x: j * 1.3 + 112 * f, y: 9 * (1 - up) - 40 * air + 5 * cr + 4 * q, r: 13 * (1 - up) - 8 * cr + 9 * dn - 3 * KIT.seg(t, 1.65, 1.9), sy: (0.94 + 0.06 * up) * (1 - 0.1 * cr - 0.08 * q),
      k: {
        "k-ll": [40 * (1 - up) + 30 * air, -8, 24], "k-lr": [-34 * (1 - up) - 26 * air + 16 * q, 8, 24], "k-cape": [26 * air - 8 * q, 0, -12], "k-head": [12 * (1 - up) - 8 * lift + 12 * dn, 0, -14],
        /* both hands on the pole: high over its head, then straight down in front of it */
        "k-flag": [-12 * lift * (1 - dn) + 3 * dn, -40, 42, 42 * lift + 38 * dn, -24 * lift * (1 - dn) - 2 * lift * dn], "k-shield": [0, 0, 0, 20 * lift, -18 * lift * (1 - dn)], "k-sword": [110 * lift, 27, -4],
      },
    };
  },
  fx: function (c, t, S) {
    var z = S.z, x = ARA + 112 + 42 * z, u = KIT.seg(t, 1.55, 2.1), i, G;
    apuff(c, t, 1.02, ARA, ARG, 8, 28, DUST, 0.5);
    if (t > 1.04 && t < 1.6) { c.globalAlpha = 0.55; for (i = 0; i < 4; i++) { var v = Math.max(0, KIT.seg(t, 1.02, 1.52) - 0.1 - i * 0.05); eoval(c, ARA + 112 * v + 30, ARG - 90 * z - 40 * Math.sin(v * 3.14), 8 - i * 1.6, 8 - i * 1.6, S.ca); } c.globalAlpha = 1; }
    /* light of the banner: a pillar where it stands, a wave over the ground */
    if (u > 0 && u < 1) { c.globalAlpha = 1 - u; G = c.createLinearGradient(x - 46, 0, x + 46, 0); G.addColorStop(0, "rgba(255,226,130,0)"); G.addColorStop(0.5, "rgba(255,243,190,.9)"); G.addColorStop(1, "rgba(255,226,130,0)"); c.fillStyle = G; c.fillRect(x - 46, -26, 92, ARG + 26); c.globalAlpha = 1; }
    KIT.flash(c, t, 1.55, x + 10, ARG - 30, 92, "#fff3b8", 0.38); ecrack(c, t, 1.55, x, 78); [0, 0.09, 0.18].forEach(function (d, k) { KIT.ring(c, t, 1.55 + d, x, ARG, 112 - k * 24, k === 1 ? S.ca : "#ffe9a0", 0.6, 7 - k * 1.5); });
    KIT.burst(c, t, 1.55, x, ARG - 8, ["#ffe9a0", "#fff", S.ca, "#bdb7a6"], 30, 104, 0.75, 5.6); apuff(c, t, 1.56, x, ARG, 13, 54, DUST, 0.65);
    KIT.flash(c, t, 1.58, S.x, S.y, 46, "#fff", 0.2); KIT.spark(c, t, 1.58, S.x, S.y, 14, "#ffe9a0");
  },
};

/* ---------- The Raider ---------- */
function lcutlass(c, z) { c.scale(z, z); lshape(c, "M-4-3C14-12 34-12 46 2C32-3 16-1-2 4Z", "#e6edf4", 2.2); lshape(c, "M-20-3H-5V4H-20Z", "#74492a", 1.8); lshape(c, "M-7-9C-1-7-1 8-7 10L-10 8V-7Z", "#edbf45", 1.8); }
LAST.raider = {
  n: "hurls its cutlass, and then its horse comes down on the enemy with both front hooves", hit: 1.72, pre: [1.06], fall: 2, hide: ["k-sword"],
  at: function (t, S) {
    var up = KIT.ez(KIT.seg(t, 0.35, 0.7)), j = ltry(t, 0.7), g = t > 0.92 && t < 1.34 ? 1 : 0, s = Math.sin(t * 25) * g, th = abump(t, 0.86, 0.92, 0.96, 1.15), rear = akf(t, [1.28, 0, 1.52, 1, 1.58, 1.04, 1.72, -0.16, 1.9, 0]), q = abump(t, 1.7, 1.76, 1.8, 2);
    return {
      x: j * 1.4 + akf(t, [0.9, 0, 1.4, 88, 1.58, 92, 1.72, 108]), y: 5 * (1 - up) - 8 * Math.abs(s) - 6 * Math.max(0, rear), r: 9 * (1 - up) - 46 * rear + s * 3, sy: 1 - 0.05 * q,
      k: {
        "k-l1": [s * 36 + 40 * rear, -26, 12], "k-l3": [s * 30 + 34 * rear, -18, 14], "k-l2": [-s * 34 - 66 * Math.max(0, rear) + 34 * abump(t, 1.4, 1.48, 1.5, 1.58), 12, 12], "k-l4": [-s * 38 - 84 * Math.max(0, rear) - 30 * abump(t, 1.4, 1.48, 1.5, 1.58), 20, 10],
        "k-rider": [20 * (1 - up) - 16 * KIT.seg(t, 0.6, 0.86) * (t < 0.86 ? 1 : 0) + 24 * th + 30 * Math.max(0, rear) * 0.6, -4, -4], "k-hat": [10 * (1 - up) - 5 * g, 0, -42, 0, -4 * q], "k-flag": [-14 * g + 6 * s + 12 * rear, -30, 8],
        "k-sword": t > 0.9 ? [0, 5, -18, 0, 0, 0.001] : [akf(t, [0.45, 20, 0.84, -96, 0.9, 20]), 5, -18],
      },
    };
  },
  fx: function (c, t, S) {
    var z = S.z, i;
    lfly(c, t, 0.9, 1.08, [ARA + 26 * z, ARG - 74 * z], [S.x - 4, S.y], 10, function () { c.globalAlpha = 0.5; eoval(c, 0, 0, 42, 42, "#fff", 4, 0, 2.2); eoval(c, 0, 0, 42, 42, "#ffd25a", 4, 3.1, 5.3); c.globalAlpha = 1; lcutlass(c, z); }, 24);
    lfly(c, t, 1.08, 1.62, [S.x - 4, S.y], [S.x + 96, ARG + 2], 60, function () { lcutlass(c, z); }, 15);
    KIT.slash(c, t, 1.03, S.x, S.y, "#fff", 0.5, 92, 0.28); KIT.slash(c, t, 1.06, S.x, S.y + 6, "#ffd25a", 0.5, 74, 0.28); KIT.spark(c, t, 1.06, S.x, S.y, 12);
    for (i = 0; i < 5; i++) apuff(c, t, 0.96 + i * 0.09, ARA - 20 + i * 17, ARG, 4, 15, DUST, 0.45);
    KIT.flash(c, t, 1.72, S.x - 10, S.y + 8, 66, "#ffe9c8", 0.26); KIT.burst(c, t, 1.72, S.x - 10, ARG - 10, ["#ffd25a", "#fff", "#bdb7a6"], 24, 84, 0.65, 5); KIT.ring(c, t, 1.72, S.x - 8, ARG, 80, "#ffe9a0", 0.5, 5); ecrack(c, t, 1.72, S.x - 10, 62); apuff(c, t, 1.72, S.x - 12, ARG, 12, 46, DUST, 0.6);
  },
};

/* ---------- The Infiltrator ---------- */
/* a hooded shadow with three green eyes and two blades, x, y = its feet */
function lshade(c, x, y, z, f, r, al) {
  if (al <= 0) return;
  c.save(); c.globalAlpha = al; c.translate(x, y); c.scale(f * z, z); c.rotate(r);
  eline(c, [[14, -44], [46, -56]], "#dfffe9", 3.4); eline(c, [[12, -34], [42, -28]], "#dfffe9", 3.4);
  lshape(c, "M-22 0C-26-26-20-50-10-58C-14-76-4-86 6-84C18-82 22-70 16-58C24-46 24-22 20 0L8-6L0 2L-10-6Z", "#1d3a2c", 3);
  [[2, -70, 2.9], [12, -70, 2.9], [7, -77, 2.3]].forEach(function (e) { eoval(c, e[0], e[1], e[2] + 2.4, e[2] + 2.4, "rgba(109,255,154,.4)"); eoval(c, e[0], e[1], e[2], e[2], "#a8ffc4"); });
  c.restore(); c.globalAlpha = 1;
}
LAST.infiltrator = {
  n: "fades away, and its shadow strikes from five sides at once", hit: 1.62, pre: [1.06, 1.2, 1.34, 1.48], fall: 2.2,
  at: function (t, S) {
    var j = ltry(t, 0.6), out = KIT.seg(t, 0.55, 0.85), back = KIT.seg(t, 1.8, 2.05);
    return { x: j * 1.3, y: 8 + j * 0.5, sy: 0.88, r: 12 - 8 * out + 10 * back, o: 1 - 0.93 * out * (1 - back), k: { "k-bow": [44, 13, -6, -2, 6], "k-cape": [6 * Math.sin(t * 7), 0, -10], "k-dag": [60 * KIT.seg(t, 0.3, 0.55), -13, -4], "k-tr": [0, 0, 0, 0, 0, 1, 1, out < 1 ? 1 : back] } };
  },
  fx: function (c, t, S) {
    var i, z = S.z, D = [[-1, 0], [1, -6], [-1, -30], [1, -26], [-1, -74]];
    for (i = 0; i < 5; i++) {
      var h = [1.06, 1.2, 1.34, 1.48, 1.62][i], u = KIT.seg(t, h - 0.17, h + 0.2), s = D[i][0], a = Math.min(1, u * 5) * (1 - KIT.seg(u, 0.7, 1)), x = S.x + s * (122 - 244 * u), y = ARG + D[i][1] * (1 - u) * 1.6 + (i > 1 ? 0 : 0), q = i === 4 ? 1.24 : 1;
      if (u > 0 && u < 1) { c.globalAlpha = 0.6 * a; for (var k = 0; k < 3; k++) KIT.trail(c, [[x + s * 30, y - 24 - k * 20], [x + s * (84 + k * 9), y - 26 - k * 20 + D[i][1] * 0.4]], k % 2 ? "#6dff9a" : "#1d3a2c", 5); lshade(c, x, y, 0.76 * z * q, -s, 0.24, a); }
      KIT.slash(c, t, h - 0.03, S.x, S.y + [10, -8, 4, -12, 0][i], "#eafff0", [0.3, 2.7, 0.9, 2.2, 1.57][i], i === 4 ? 128 : 96, 0.3); KIT.slash(c, t, h, S.x, S.y + [14, -4, 8, -8, 0][i], "#6dff9a", [0.3, 2.7, 0.9, 2.2, 1.57][i], i === 4 ? 104 : 76, 0.32);
      KIT.burst(c, t, h, S.x, S.y, ["#6dff9a", "#fff", "#1d3a2c"], i === 4 ? 22 : 8, i === 4 ? 82 : 46, 0.5, 3.8);
    }
    apuff(c, t, 0.6, ARA, ARG - 36, 11, 38, "#31543f", 0.6); apuff(c, t, 1.82, ARA, ARG - 30, 9, 32, "#31543f", 0.5);
    KIT.flash(c, t, 1.62, S.x, S.y, 78, "#b9ffd0", 0.32); KIT.ring(c, t, 1.62, S.x, ARG, 72, "#6dff9a", 0.5, 5);
  },
};

/* ---------- The Lich ---------- */
/* a huge skull of green fire that looks to the right; op = open mouth */
function lskull(c, x, y, r, op, a, t) {
  if (a <= 0 || r < 2) return;
  var i, z = r / 30;
  for (i = 0; i < 9; i++) { var u = (t * 1.5 + i / 9) % 1, b = 2.3 + i * 0.22; c.globalAlpha = 0.6 * a * (1 - u); eoval(c, x + Math.cos(b) * r * 1.05 - 46 * z * u, y - 4 * z + Math.sin(b) * r * (i % 2 ? 1 : -1) * 0.9 - 14 * u, (12 - 7 * u) * z, (12 - 7 * u) * z, i % 2 ? "#5fd02a" : "#a8ff5a"); }
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(z, z); c.rotate(-0.24 * op);
  c.save(); c.translate(-6, 14); c.rotate(0.62 * op); lshape(c, "M-4-2L28-2L27 10C18 18 4 16-4 8Z", "#cfeeb0", 2.6); for (i = 0; i < 4; i++) lshape(c, "M" + (4 + i * 6.4) + "-1L" + (7 + i * 6.4) + "-9L" + (10 + i * 6.4) + "-1Z", "#fffbe6", 1.6); c.restore();
  lshape(c, "M-30-6C-32-34 30-38 32-8C32 2 28 6 27 14H2C-8 14-14 12-16 6C-26 6-30 2-30-6Z", "#e9ffd0", 2.8); for (i = 0; i < 4; i++) lshape(c, "M" + (2 + i * 6.4) + " 13L" + (5 + i * 6.4) + " 21L" + (8 + i * 6.4) + " 13Z", "#fffbe6", 1.6);
  eoval(c, 4, -6, 8.4, 9, "#16301a"); eoval(c, 23, -6, 6.6, 8.4, "#16301a"); eoval(c, 5.4, -5, 4, 4.4, "#7dff3a"); eoval(c, 23.6, -5, 3.3, 4, "#7dff3a"); eoval(c, 5.4, -5, 1.7, 1.9, "#fff"); eoval(c, 23.6, -5, 1.5, 1.7, "#fff"); lshape(c, "M15 2L12 9H18Z", "#16301a");
  c.restore(); c.globalAlpha = 1;
}
LAST.lich = {
  n: "breaks its own staff, and the soul in it, a giant skull of green fire, bites the enemy", hit: 1.72, fall: 2.15, hide: ["k-staff"], wd: 34,
  at: function (t, S) {
    var up = KIT.ez(KIT.seg(t, 0.35, 0.75)), j = ltry(t, 0.75) + Math.sin(t * 54) * abump(t, 0.75, 0.9, 0.95, 1), b = t > 0.98, d = KIT.seg(t, 1.72, 2.1);
    return { x: j * 1.4 - 5 * abump(t, 0.96, 1.04, 1.1, 1.5), y: 8 - 13 * up + 8 * d, r: 11 * (1 - up) - 6 * up + 10 * abump(t, 0.96, 1.05, 1.6, 2) + 6 * d, k: { "k-staff": b ? [0, 15, -3, 0, 0, 0.001] : [80 * up, 15, -3, -18 * up, -24 * up], "k-hand": [52 * up - 70 * KIT.seg(t, 0.96, 1.08) * (1 - d), -15, -3, 6 * up, -16 * up], "k-halo": [30 * t, 0, -30, 0, 0, 1 + 0.2 * up - 0.45 * d, 1, 1 - 0.5 * d], "k-skull": [14 * (1 - up) - 10 * up + 10 * d, 0, -14], "k-bones": [0, 46, 42, 0, 0, 0.001] } };
  },
  fx: function (c, t, S) {
    var z = S.z, x0 = ARA + 6, y0 = ARG - 84 * z, i, u = KIT.ez(KIT.seg(t, 0.98, 1.24)), v = KIT.seg(t, 1.36, 1.72), a = t > 1.72 ? 1 - KIT.seg(t, 1.84, 2.05) : Math.min(1, u * 3), x = x0 + (S.x - 8 - x0) * v * v, y = y0 - 22 * u - 20 * Math.sin(v * 3.14) + (S.y - 2 - y0 + 22) * v * v, op = akf(t, [1.1, 0.1, 1.5, 1.15, 1.6, 1.15, 1.72, 0, 1.78, 0.25, 1.86, 0]);
    if (t > 0.6 && t < 1) KIT.flash(c, 0.3, 0, x0, ARG - 62 * z, 42 * KIT.seg(t, 0.6, 0.98), "#a8ff5a", 1);
    KIT.flash(c, t, 0.98, x0, ARG - 62 * z, 66, "#d8ffb0", 0.3); KIT.burst(c, t, 0.98, x0, ARG - 62 * z, ["#8ee04a", "#fff", "#74492a"], 18, 62, 0.55, 4.6);
    ebits(c, t, 0.98, x0, ARG - 62 * z, 4, 50, 0.9, function (i) { eline(c, [[-12, 0], [12, 0]], i % 2 ? "#74492a" : "#8a6a48", 4.4); });
    if (t > 0.98) lskull(c, x, y, (12 + 32 * u + 6 * v) * z * (t > 1.72 ? 1 + 0.35 * KIT.seg(t, 1.72, 2.05) : 1), op, a, t);
    KIT.flash(c, t, 1.72, S.x, S.y, 84, "#b8ff5a", 0.4); KIT.burst(c, t, 1.72, S.x, S.y, ["#8ee04a", "#dcffb0", "#f6f1e0"], 28, 92, 0.75, 5.4); KIT.ring(c, t, 1.72, S.x, ARG, 80, "#8ee04a", 0.6, 6); KIT.ring(c, t, 1.82, S.x, ARG, 56, "#dcffb0", 0.5, 4);
  },
};

/* ---------- The Archmage ---------- */
LAST.archmage = {
  n: "lets all four schools go at once, and where the four rays meet they turn white", hit: 1.5, pre: [1.2, 1.3, 1.4], fall: 2.3,
  at: function (t, S) {
    var up = KIT.ez(KIT.seg(t, 0.35, 0.8)), j = ltry(t, 0.75), f = abump(t, 1.06, 1.14, 2.05, 2.2), s = KIT.ez(KIT.seg(t, 0.65, 1.02)) * (1 - KIT.ez(KIT.seg(t, 2.1, 2.3))), k = { "k-ring": [t * 260 * up, 0, -14, 0, 0, 1 + 0.2 * f], "k-hat": [14 * (1 - up) - 8 * f, 0, -30], "k-book": [0, 0, 22, 0, -5 * up, 1 + 0.2 * f] }, sh = Math.sin(t * 62) * 1.5 * f;
    AOP.forEach(function (p, i) { k["k-orb" + (i ? ":" + i : "")] = [0, 0, 0, ([44, 58, 58, 44][i] - p[0]) * s, ([-62, -30, 2, 32][i] - p[1]) * s, 1 + 0.5 * f - 0.25 * KIT.seg(t, 2.05, 2.3)]; });
    return { x: j * 1.3 + sh - 9 * f, y: 9 * (1 - up) - 12 * up * (1 - KIT.seg(t, 2.1, 2.3)), r: 12 * (1 - up) - 9 * f + 4 * KIT.seg(t, 2.1, 2.3), k: k };
  },
  fx: function (c, t, S) {
    var P = this.at(t, S), i, w, hot = KIT.seg(t, 1.5, 1.9), mx = S.x - 52, e = afade(t, 2, 2.12);
    for (i = 0; i < 4; i++) {
      var q = apt(P, "k-orb" + (i ? ":" + i : ""), AOP[i][0], AOP[i][1]), t0 = 1.1 + i * 0.1, r = KIT.seg(t, t0, t0 + 0.1);
      if (t > 0.6 && t < t0) KIT.flash(c, 0.3, 0, q[0], q[1], 30 * KIT.seg(t, 0.6, t0), ACOL[i][0], 1);
      if (r > 0 && t < 2.12) { w = (7.5 + 1.6 * Math.sin(t * 50 + i * 2)) * e; gbeam(c, q, [q[0] + (mx - q[0]) * r, q[1] + (S.y - q[1]) * r], w, e, [ACOL[i][0], ACOL[i][1], ACOL[i][0]]); }
      if (t < 1.5) KIT.burst(c, t, t0 + 0.1, S.x - 20, S.y, ACOL[i], 9, 48, 0.4, 3.8);
    }
    if (t > 1.42 && t < 2.12) { w = (15 + 9 * hot + 2 * Math.sin(t * 60)) * e; gbeam(c, [mx, S.y], [S.x + 4, S.y], w, e, ["#f6efff", "#fff", ACOL[Math.floor(t * 20) % 4][0]]); eoval(c, mx, S.y, 11 + 5 * hot, 11 + 5 * hot, "#fff"); c.globalAlpha = 0.9 * e; eoval(c, S.x, S.y, 20 + 9 * hot, 20 + 9 * hot, "#fff"); c.globalAlpha = 1; }
    [1.5, 1.72, 1.92].forEach(function (h, k) { KIT.flash(c, t, h, S.x, S.y, 66 + k * 16, "#fff", 0.32); KIT.burst(c, t, h, S.x, S.y, ACOL.map(function (a) { return a[0]; }).concat("#fff"), 16 + k * 6, 72 + k * 14, 0.65, 4.8); KIT.ring(c, t, h, S.x, ARG, 62 + k * 14, ACOL[k][0], 0.5, 5); });
  },
};

/* ---------- The Airship ---------- */
LAST.airship = {
  n: "climbs over the enemy once more, cuts its balloon loose and drops on it with its whole hull", e: "The balloon flies off, and the hull breaks apart.", hit: 1.72, fall: 1.8, own: 1, end: 2.75, wd: 60, sm: [["k-hull", 20, 6, 1, 1.72], ["k-hull", -26, 12, 0.8, 1.72]],
  at: function (t, S) {
    var z = S.z, j = ltry(t, 0.5), g = KIT.seg(t, 0.4, 1.2), w = Math.sin(t * 10) * (1 - KIT.seg(t, 1.2, 1.3)), d = KIT.seg(t, 1.34, 1.72), u = KIT.seg(t, 1.3, 2.3), b = KIT.seg(t, 1.76, 2.1), q = abump(t, 1.7, 1.76, 1.8, 1.95), H = 62 / z;
    return {
      x: (S.x - ARA) * KIT.ez(g) + j * 1.5, y: 6 * (1 - KIT.seg(t, 0.3, 0.6)) - 70 * KIT.ez(KIT.seg(t, 0.4, 1.1)) + 3 * w, r: (7 + 5 * w) * (1 - d) - 8 * KIT.seg(t, 0.3, 0.6) * (1 - g),
      k: {
        "k-bal": [-34 * u + 20 * Math.sin(t * 13) * u, 0, -40, 60 * Math.sin(u * 7) * u - 60 * u, -130 * u * u + 8 * Math.sin(t * 20) * u, 1 - 0.7 * u, 1, afade(u, 0.7, 1)], "k-ropes": [0, 0, 14, 0, 0, 1, 1, afade(t, 1.3, 1.36)],
        "k-hull": [12 * d + 30 * b, 0, 24, -46 * b, H * 0.72 * d * d + H * 0.56 * b * b - 16 * Math.sin(b * 3.14) - 3 * q, 1 - 0.05 * q, 1, afade(t, 2.15, 2.5)], "k-prop": [t < 1.72 ? t * (1100 - 300 * d) : 1900, 0, 0],
      },
    };
  },
  fx: function (c, t, S) {
    var i, z = S.z;
    KIT.flash(c, t, 1.3, S.x, 62, 42, "#fff", 0.2); KIT.spark(c, t, 1.3, S.x - 22, 62, 8); KIT.spark(c, t, 1.3, S.x + 22, 62, 8);
    if (t > 1.32 && t < 1.74) { c.globalAlpha = 0.7; for (i = 0; i < 5; i++) { var x = S.x - 40 + i * 20, y = 60 + 74 * Math.pow(KIT.seg(t, 1.34, 1.72), 2); KIT.trail(c, [[x, y - 30], [x, y - 58 - KIT.rnd(i) * 22]], "#fff", 3); } c.globalAlpha = 1; }
    KIT.flash(c, t, 1.72, S.x, S.y + 6, 78, "#ffe9c8", 0.28); KIT.burst(c, t, 1.72, S.x, ARG - 14, ["#a4703f", "#74492a", "#ffc23a", "#cfc8b4"], 28, 100, 0.75, 5.4); KIT.ring(c, t, 1.72, S.x, ARG, 94, "#e0d6bc", 0.55, 6); ecrack(c, t, 1.72, S.x, 70); apuff(c, t, 1.73, S.x, ARG, 15, 60, DUST, 0.75); lbits(c, t, 1.72, S.x, S.y, 9, 92, 1, 11);
    var a = abump(t, 1.95, 2.1, 2.25, 2.5); if (a > 0) for (i = 0; i < 3; i++) { c.globalAlpha = a; lburn(c, t + i * 0.3, S.x - 62 + i * 20, ARG - 4, 0.9 * a); } c.globalAlpha = 1; apuff(c, t, 2.1, S.x - 50, ARG, 9, 34, "#5a5058", 0.6);
  },
};

/* ---------- The Maelstrom ---------- */
/* a wave that rolls to the right: x = its front, h = its height, al = see-through */
function lwave(c, x, h, w, al, t) {
  if (h < 2 || al <= 0) return;
  var y = ARG + 6, q = function (s, f, k) { c.beginPath(); c.moveTo(x - w * 1.25, y); c.bezierCurveTo(x - w * 0.8, y - h * 0.1, x - w * 0.72, y - h * s, x - w * 0.12, y - h * s); c.bezierCurveTo(x + w * 0.24, y - h * s, x + w * 0.3, y - h * (s - 0.34), x + w * 0.14, y - h * (s - 0.44)); c.bezierCurveTo(x + w * 0.12, y - h * (s - 0.24), x - w * 0.12, y - h * (s - 0.3), x - w * 0.16, y - h * 0.34); c.bezierCurveTo(x - w * 0.16, y - h * 0.14, x, y - h * 0.02, x + w * 0.2, y); c.closePath(); c.fillStyle = f; c.fill(); if (k) { c.lineWidth = 3; c.strokeStyle = BA.o; c.stroke(); } }, i;
  c.globalAlpha = al; q(1, "#2f78b4", 1); c.save(); c.clip(); for (i = 0; i < 4; i++) KIT.trail(c, [[x - w * (1.1 - i * 0.09), y - 2], [x - w * (0.72 - i * 0.07), y - h * (0.3 + i * 0.03)], [x - w * (0.42 - i * 0.08), y - h * (0.74 - i * 0.07)], [x - w * 0.02, y - h * (0.86 - i * 0.1)]], i % 2 ? "#7cc4ee" : "#1f5a8e", 5); c.restore();
  /* foam on the crest and in front of it */
  for (i = 0; i < 9; i++) { var a = i / 8, X = x - w * 0.3 + w * 0.54 * a, Y = y - h * (1 - 0.46 * a * a) + Math.sin(t * 20 + i) * 2; eoval(c, X, Y, 8.4 - 2 * a, 7.4 - 2 * a, BA.o); } for (i = 0; i < 9; i++) { a = i / 8; X = x - w * 0.3 + w * 0.54 * a; Y = y - h * (1 - 0.46 * a * a) + Math.sin(t * 20 + i) * 2; eoval(c, X, Y, 6.4 - 2 * a, 5.6 - 2 * a, i % 3 ? "#f4fdff" : "#bfe9ff"); }
  for (i = 0; i < 6; i++) eoval(c, x + w * (0.02 + 0.06 * i), y - 2 - Math.abs(Math.sin(t * 17 + i * 1.3)) * 7, 6, 5, i % 2 ? "#f4fdff" : "#bfe9ff");
  c.globalAlpha = 1;
}
LAST.maelstrom = {
  n: "falls back into the sea, and the sea rises and rolls over the enemy as one giant wave", e: "Then the water is calm again.", hit: 1.66, fall: 1.7, own: 1, end: 2.95, sea: 1,
  at: function (t, S) {
    var w = Math.sin(t * 24) * (1 - KIT.seg(t, 0.5, 0.95)), u = KIT.seg(t, 0.55, 0.98), e = u * u, k = { "k-fun": [w * 6, 0, 40, 0, 34 * e, Math.max(0.05, 1 - 0.8 * e), 1, afade(t, 0.84, 0.98)], "k-cloud": [w * 5, 0, -40, 0, 62 * e, 1 - 0.3 * u, 1, afade(t, 0.84, 1)], "k-eye": [0, 0, -32, 5, 66 * e, 1 - 0.3 * u, 1, afade(t, 0.86, 0.98)], "k-iris": [0, 0, -32, 6, 0, 1], "k-pool": [0, 0, 38, 0, 0, 1 + 0.5 * KIT.seg(t, 0.9, 1.15), 1, afade(t, 1, 1.25)] }, i;
    for (i = 0; i < 5; i++) k["k-bolt" + (i ? ":" + i : "")] = [w * 9, 0, 0, 0, 0, 1, 1, Math.sin(t * 31 + i * 1.9) > 0.1 ? afade(t, 0.55, 0.75) : 0];
    return { x: w * 2, r: 5 * w, k: k };
  },
  fx: function (c, t, S) {
    var i, g = KIT.ez(KIT.seg(t, 0.96, 1.36)), m = KIT.seg(t, 1.14, 1.66), o = KIT.seg(t, 1.66, 2.1), x = ARA + 14 + (S.x - 16 - ARA - 14) * m * m * (1.5 - 0.5 * m) + 96 * o, h = 112 * g * (1 - 0.82 * o);
    for (i = 0; i < 3; i++) KIT.ring(c, t, 0.9 + i * 0.1, ARA, ARG, 82 - i * 16, "#e2fbff", 0.5, 5); KIT.burst(c, t, 0.94, ARA, ARG, ["#9fd4f5", "#e2fbff"], 20, 62, 0.55, 5);
    lwave(c, x, h, 92 + 20 * o, 1 - KIT.seg(t, 1.9, 2.12), t);
    for (i = 0; i < 26; i++) { var u = (t - 1.64 - KIT.rnd(i) * 0.14) / 0.85; if (u <= 0 || u >= 1) continue; var a = -2.7 + (i / 25) * 2.5, s = 74 + 70 * KIT.rnd(i + 4); c.globalAlpha = 1 - u * u; eoval(c, S.x - 10 + Math.cos(a) * s * u, ARG - 26 + Math.sin(a) * s * 1.35 * u + 150 * u * u, 7 * (1 - u * 0.5), 9 * (1 - u * 0.5), i % 3 ? "#9fd4f5" : "#f4fdff"); } c.globalAlpha = 1;
    KIT.flash(c, t, 1.66, S.x, S.y, 74, "#e2fbff", 0.28); for (i = 0; i < 3; i++) KIT.ring(c, t, 1.68 + i * 0.16, S.x + 10, ARG + 2, 98 - i * 18, "#e2fbff", 0.75, 6 - i); apuff(c, t, 1.7, S.x, ARG - 10, 12, 58, "#d8f2ff", 0.75);
  },
};

/* ---------- The Hydra ---------- */
LAST.hydra = {
  n: "drags itself up, and its three heads bite the enemy one after another", hit: 1.66, pre: [1.2, 1.42], fall: 2.1,
  at: function (t, S) {
    var j = ltry(t, 0.9), W = function (a) { return KIT.ez(KIT.seg(t, a, a + 0.3)); }, a = W(0.5), b = W(0.38), d = W(0.64), B = function (h) { return [akf(t, [h - 0.24, 0, h - 0.08, -24, h, 12, h + 0.12, 8, h + 0.32, 0]), akf(t, [h - 0.2, 0, h - 0.08, -12, h, 27, h + 0.1, 25, h + 0.32, 0])]; }, q = B(1.2), p = B(1.42), r = B(1.66), run = KIT.seg(t, 0.82, 1.12), s = Math.sin(t * 20) * (run > 0 && run < 1 ? 1 : 0), e = KIT.seg(t, 1.8, 2.1);
    return {
      x: j * 1.4 + 90 * KIT.ez(run) + 10 * abump(t, 1.56, 1.66, 1.72, 1.95), y: 6 * (1 - a) - 5 * Math.abs(s), r: 5 * (1 - a) + 2 * s, sy: 0.93 + 0.07 * a,
      k: {
        "k-h0": [66 * (1 - b) + r[0] * 1.3 + 26 * e, 4, 4, r[1], -2 * r[1] * 0.1], "k-h1": [44 * (1 - a) + q[0] + 16 * e, 12, 8, q[1], 0], "k-h2": [20 * (1 - d) + p[0] - 4 + 8 * e, 12, 16, p[1], -p[1] * 0.3],
        "k-jaw": [30 * (abump(t, 1.06, 1.14, 1.16, 1.2) + abump(t, 1.3, 1.36, 1.38, 1.42) + abump(t, 1.48, 1.6, 1.61, 1.66)) + 8, -2, 6], "k-fire": [0, 0, 0, 0, 0, Math.max(0.001, b)], "k-w": [30 - 20 * a + 8 * s, 8, 0], "k-tail": [-14 * (1 - a) + 6 * s, -36, 20], "k-l1": [s * 26, -33, 20], "k-l2": [-s * 26, 9, 20], "k-l3": [-s * 22, -20, 20], "k-l4": [s * 22, 20, 20],
      },
    };
  },
  fx: function (c, t, S) {
    [[1.2, 1, 2, 0.86], [1.42, 2, 20, 0.92], [1.66, 0, -8, 1.34]].forEach(function (h) { var C = HBR[h[1]]; lbite(c, t, h[0], S.x, S.y + h[2], h[3], C[0]); KIT.flash(c, t, h[0], S.x, S.y + h[2], 46 * h[3], C[1], 0.26); KIT.burst(c, t, h[0], S.x, S.y + h[2], C, Math.round(13 * h[3]), 66 * h[3], 0.55, 5); });
    for (var i = 0; i < 4; i++) apuff(c, t, 0.86 + i * 0.08, ARA - 20 + i * 24, ARG, 5, 18, DUST, 0.45);
    KIT.ring(c, t, 1.66, S.x, ARG, 76, "#ff8a1e", 0.55, 6); ecrack(c, t, 1.66, S.x, 58); apuff(c, t, 1.68, S.x, ARG, 10, 42, DUST, 0.6);
  },
};

/* ---------- The Chimera ---------- */
LAST.chimera = {
  n: "tears itself apart: the goat, the snake and the lion each fall upon the enemy on their own", e: "None of them gets up again.", hit: 1.72, pre: [1.24, 1.46], fall: 1.75, own: 1, end: 2.9,
  at: function (t, S) {
    var far = lfar(S), j = ltry(t, 0.86) + Math.sin(t * 64) * 1.4 * abump(t, 0.6, 0.84, 0.88, 0.92), f = KIT.seg(t, 0.94, 1.3), ff = f * f, o = afade(t, 2.3, 2.65), on = t > 0.88;
    /* a = sets off, h = hits, mx, my = middle of the head, gy = how far down it lies in the end, sp = turns */
    var jump = function (a, h, mx, my, gy, H, sp, bk) { var u = KIT.seg(t, a, h), v = KIT.seg(t, h, h + 0.5), L = far - mx - 24; return [u < 1 ? sp * u : sp + 70 * v * (bk > 0 ? 1 : -1), mx, my, L * u - bk * KIT.ez(v), -H * Math.sin(u * 3.14) + (-2 - my) * 0.3 * u * (1 - v) + gy * v * v - 16 * Math.sin(v * 3.14), 1, 1, o]; };
    var k = { "k-goat": jump(0.94, 1.24, -6, -34, 62, 40, 42, 34), "k-snake": jump(1.08, 1.46, -40, -12, 34, 54, 30, -22), "k-lion": jump(1.26, 1.72, 30, -20, 42, 62, 22, 46) };
    if (!on) k = { "k-lion": [18 * (1 - KIT.seg(t, 0.35, 0.7)) + 3 * j, 20, 0], "k-goat": [-10 + 4 * j, -6, -8], "k-snake": [10 * Math.sin(t * 20), -26, 10] };
    k["k-wing"] = [40 * ff + 20 * Math.sin(t * 16) * f, -24, -20, -46 * f, 26 * ff - 30 * Math.sin(f * 3), 1, 1, afade(t, 1.7, 2.1)]; k["k-body"] = [-12 * ff, 0, 20, 0, 19 * ff, 1, 1, o]; [[1, 80, -24, -8], [2, 66, -10, -4], [3, -70, 16, 4], [4, -84, 30, 10]].forEach(function (q) { k["k-l" + q[0]] = [q[1] * ff, q[2], 30, q[3] * ff, 6 * ff, 1, 1, o]; });
    return { x: on ? 0 : j * 1.6, y: on ? 0 : 5 * (1 - KIT.seg(t, 0.35, 0.7)), r: on ? 0 : 6 * (1 - KIT.seg(t, 0.35, 0.7)), k: k };
  },
  fx: function (c, t, S) {
    var z = S.z, y = ARG - 50 * z, me = this;
    KIT.flash(c, t, 0.9, ARA, y, 72, "#fff3d0", 0.32); KIT.burst(c, t, 0.9, ARA, y, ["#f4efe4", "#ffb347", "#8aff4a"], 20, 70, 0.55, 5); apuff(c, t, 1.28, ARA, ARG, 10, 42, DUST, 0.55);
    [["k-goat", -6, -34, 0.96, 1.24, "#f4efe4"], ["k-snake", -40, -12, 1.1, 1.46, "#8aff4a"], ["k-lion", 30, -20, 1.28, 1.72, "#ff8a1e"]].forEach(function (q) { if (t < q[3] || t > q[4]) return; var L = [0.12, 0.09, 0.06, 0.03].map(function (d) { return apt(me.at(Math.max(q[3], t - d), S), q[0], q[1], q[2]); }); c.globalAlpha = 0.55; KIT.trail(c, L, q[5], 13); c.globalAlpha = 1; });
    KIT.flash(c, t, 1.24, S.x - 8, S.y - 12, 44, "#fff3d0", 0.24); KIT.burst(c, t, 1.24, S.x - 8, S.y - 12, ["#f4efe4", "#ffe9a0"], 12, 54, 0.45, 4.4); lbite(c, t, 1.46, S.x + 4, S.y - 6, 0.72, "#4fbf2a"); KIT.burst(c, t, 1.46, S.x + 4, S.y - 4, HBR[2], 13, 54, 0.5, 4.4);
    lbite(c, t, 1.72, S.x, S.y, 1.4, "#c2531a"); KIT.flash(c, t, 1.72, S.x, S.y, 82, "#ffb347", 0.36); KIT.burst(c, t, 1.72, S.x, S.y, FIRE.concat("#fff"), 26, 88, 0.7, 5.6); KIT.ring(c, t, 1.72, S.x, ARG, 78, "#ffb347", 0.55, 6); apuff(c, t, 2.2, S.x - 30, ARG, 10, 44, DUST, 0.5);
  },
};

/* ---------- The Juggernaut: ram and trebuchet ---------- */
LAST.juggernaut = { vs: [{
  n: "lets its boiler run over and shoots its own iron head at the enemy", hit: 1.42, fall: 1.72, hide: ["k-ram"], sm: [["k-top", -8, -14, 1]],
  at: function (t, S) {
    var j = ltry(t, 0.5) + Math.sin(t * 66) * 1.5 * abump(t, 0.5, 1, 1.08, 1.14), b = KIT.seg(t, 0.4, 1.08) * (t < 1.12 ? 1 : 0), f = KIT.seg(t, 1.1, 1.42), v = KIT.seg(t, 1.42, 1.8), R = lfar(S) - 84;
    return { x: j + akf(t, [0.6, 0, 1.08, 6, 1.12, 6, 1.2, -26, 1.7, -18]), y: -3 * abump(t, 1.1, 1.16, 1.2, 1.34), r: 3 - 11 * abump(t, 1.1, 1.18, 1.22, 1.42), sx: 1 + 0.07 * b, sy: 1 + 0.05 * b, k: { "k-wheel": [akf(t, [1.12, 0, 1.24, -80]), 0, 0], "k-ram": [40 * v, 56, 2, -15 * b + (R + 24) * f - 30 * v, 26 * v * v - 14 * Math.sin(v * 3.14)], "k-top": [0, 0, 0, 0, -6 * b + j] } };
  },
  fx: function (c, t, S) {
    var z = S.z, y = ARG - 40 * z, i, me = this;
    esteam(c, t, 0.3, 1.1, function (q) { return me.at(q, S); }); if (t > 0.7 && t < 1.1) KIT.flash(c, 0.3, 0, ARA + 26 * z, y + 8, 46 * KIT.seg(t, 0.7, 1.1), "#ff8a1e", 1);
    KIT.flash(c, t, 1.1, ARA + 60 * z, y, 84, "#fff0c8", 0.3); for (i = 0; i < 6; i++) apuff(c, t, 1.1 + i * 0.03, ARA + 52 * z + i * 20, y + 2, 5, 24, "#e4e2e8", 0.6);
    if (t > 1.12 && t < 1.43) { var x = ARA + 50 * z + (S.x - 50 - ARA - 50 * z) * KIT.seg(t, 1.1, 1.42); c.globalAlpha = 0.8; for (i = 0; i < 4; i++) KIT.trail(c, [[x - 56 - i * 8, y - 18 + i * 12], [x - 6, y - 14 + i * 10]], i % 2 ? "#ffc23a" : "#fff", 5); c.globalAlpha = 1; }
    KIT.flash(c, t, 1.42, S.x, S.y, 88, "#fff0c8", 0.3); KIT.burst(c, t, 1.42, S.x, S.y, ["#ffe9a0", "#cfc8b4", "#8a8576", "#fff"], 30, 96, 0.7, 5.8); KIT.ring(c, t, 1.42, S.x, ARG, 88, "#e0d6bc", 0.55, 6); KIT.spark(c, t, 1.42, S.x - 20, S.y, 18); ecrack(c, t, 1.42, S.x, 68); apuff(c, t, 1.82, S.x - 34, ARG, 7, 28, DUST, 0.5);
  },
}, {
  n: "tips over forwards and brings its whole arm down on the enemy, with the burning boulder still in it", e: "It bursts where it lies.", hit: 1.6, fall: 1.66, own: 1, end: 2.95, wd: 40, sm: [["", -14, 10, 1, 1.9]],
  at: function (t, S) {
    var z = S.z, j = ltry(t, 0.6), r = akf(t, [0.6, 0, 0.98, -9, 1.04, -9]) * (t < 1.04 ? 1 : 0) + (t >= 1.04 ? -9 + 81 * Math.pow(KIT.seg(t, 1.04, 1.6), 1.7) - 5 * abump(t, 1.6, 1.66, 1.68, 1.78) : 0), a = (r * Math.PI) / 180, px = (r > 0 ? 44 : -44) * z, o = t > 2.02 ? 0 : 1, b = KIT.seg(t, 2.02, 2.7);
    var w = function (s) { return [s * 500 * b, 0, 0, s * 26 * b, 0]; };
    return { x: j + px * (1 - Math.cos(a)), y: -px * Math.sin(a), r: r, o: o, k: { "k-arm": [akf(t, [0.5, 0, 0.98, -20, 1.06, -20, 1.56, 156, 1.62, 150]), 4, -44], "k-shot": [0, -52, -2, 0, 0, t > 1.6 ? 0.001 : 1 + 0.35 * KIT.seg(t, 0.5, 1)], "k-frame": [3 * j, 4, 6], "k-stakes": [0, 0, 0, 0, 0, 1, 1, afade(t, 0.9, 1.05)], "k-wheel": w(-1), "k-wheel:2": w(1) } };
  },
  fx: function (c, t, S) {
    var z = S.z, i, P = this.at(t, S);
    if (t > 1.1 && t < 1.62) { var L = []; for (i = 7; i >= 0; i--) L.push(apt(this.at(Math.max(1.06, t - i * 0.025), S), "k-arm", -52, -2)); c.globalAlpha = 0.45; KIT.trail(c, L, "#ff4a1a", 24); c.globalAlpha = 0.8; KIT.trail(c, L.slice(3), "#ffb03a", 14); c.globalAlpha = 1; }
    apuff(c, t, 1.06, ARA + 50, ARG, 8, 28, DUST, 0.5); eboom(c, t, 1.6, S.x, S.y, 62); KIT.flash(c, t, 1.6, S.x, S.y, 92, "#ffe9a8", 0.34); KIT.ring(c, t, 1.6, S.x, ARG, 92, "#ffd27a", 0.55, 6); ecrack(c, t, 1.6, S.x - 10, 74); KIT.burst(c, t, 1.6, S.x, S.y, FIRE.concat("#8a8576"), 26, 94, 0.75, 5.8); apuff(c, t, 1.62, ARA + 92, ARG, 12, 48, DUST, 0.65);
    var x = ARA + 92; eboom(c, t, 2, x, ARG - 34 * z, 64); KIT.ring(c, t, 2, x, ARG, 88, "#ffd27a", 0.5, 6); lbits(c, t, 2, x, ARG - 34 * z, 11, 100, 0.9, 12);
    /* two wheels roll away */
    [-1, 1].forEach(function (s, k) { var v = (t - 2.02) / 0.85; if (v <= 0 || v >= 1) return; c.save(); c.globalAlpha = 1 - KIT.seg(v, 0.65, 1); c.translate(x + s * 96 * KIT.ez(v), ARG - 12 * z); c.rotate(s * 7 * v); eoval(c, 0, 0, 13 * z, 13 * z, BA.o); eoval(c, 0, 0, 11 * z, 11 * z, "#a4703f"); eoval(c, 0, 0, 7 * z, 7 * z, "#74492a"); KIT.trail(c, [[-9 * z, 0], [9 * z, 0]], "#d8b27a", 2.6); KIT.trail(c, [[0, -9 * z], [0, 9 * z]], "#d8b27a", 2.6); c.restore(); });
  },
}] };

/* ---------- The Citadel ---------- */
LAST.citadel = {
  n: "draws its whole shield together over its highest tower and burns the enemy with it", hit: 1.45, fall: 2.3, sm: [["", -44, 0, 1], ["", 40, 4, 0.9]],
  at: function (t, S) {
    var j = Math.sin(t * 56) * (0.5 * abump(t, 0.05, 0.3, 0.5, 0.65) + 1.1 * abump(t, 0.75, 1.15, 1.9, 2.1)), u = KIT.ez(KIT.seg(t, 0.5, 0.95)), b = KIT.seg(t, 2.02, 2.28), top = -castleArt.lay.citadel.k[3], f = abump(t, 1.18, 1.26, 1.9, 2.05);
    return { x: j * 1.6 - 4 * f, r: -0.7 * f, k: { "k-dome": b > 0 ? [0, 0, 40, 0, 0, 0.8 + 0.2 * KIT.ez(b), 1, 0.7 * b] : [0, 0, 40, 0, (top - 46) * u, Math.max(0.001, 1 - u), 1, 1], "k-tm": [0, 0, 24, 0, -3 * f] } };
  },
  fx: function (c, t, S) {
    var z = S.z, L = castleArt.lay.citadel, q = apt(this.at(t, S), "", 2, L.k[1] - L.k[3] - 34), g = KIT.seg(t, 0.72, 1.18), f = abump(t, 1.18, 1.26, 1.85, 2.05), C = ["#9fe0ff", "#e6f8ff", "#4aa8ff"], i, y = S.y + (S.miss ? 0 : -16 + 34 * KIT.seg(t, 1.26, 1.9)), R = (6 + 11 * g + 1.4 * Math.sin(t * 44)) * (1 - KIT.seg(t, 1.95, 2.08));
    if (t > 0.7 && t < 2.08) {
      if (t < 1.2) for (i = 0; i < 14; i++) { var u = (t * 1.9 + i / 14) % 1, a = i * 2.4; c.globalAlpha = Math.sin(u * 3.14) * g; KIT.trail(c, [[q[0] + Math.cos(a) * 66 * (1 - u), q[1] + Math.sin(a) * 52 * (1 - u)], [q[0] + Math.cos(a) * 52 * (1 - u), q[1] + Math.sin(a) * 41 * (1 - u)]], i % 2 ? "#fff" : "#9fe0ff", 4); }
      c.globalAlpha = 1; KIT.flash(c, 0.3, 0, q[0], q[1], R * 3.1, "#9fe0ff", 1); eoval(c, q[0], q[1], R + 2.4, R + 2.4, "#4aa8ff"); eoval(c, q[0], q[1], R, R, "#e6f8ff"); eoval(c, q[0], q[1], R * 0.6, R * 0.6, "#fff");
    }
    if (f > 0) { gbeam(c, q, [S.x, y], (19 + 3 * Math.sin(t * 60)) * f * z, f, C); c.globalAlpha = 0.9 * f; eoval(c, S.x, y, 25 * f, 25 * f, "#fff"); c.globalAlpha = 1; }
    for (i = 0; i < 4; i++) { var h = 1.28 + i * 0.17; KIT.flash(c, t, h, S.x, y, 76, "#bfeaff", 0.3); KIT.burst(c, t, h, S.x, y, C.concat("#fff"), 15, 84, 0.6, 5.2); KIT.ring(c, t, h, S.x, ARG, 70 + i * 8, "#9fe0ff", 0.5, 5); }
    apuff(c, t, 1.95, S.x, ARG - 16, 11, 48, "#cfe4ee", 0.7);
  },
};

/* ---------- The Abomination ---------- */
LAST.abomination = {
  n: "jumps at the enemy, clings to it with all its arms, swells up and bursts", e: "Nothing of it is left but the pool.", hit: 1.9, fall: 1.2, end: 3,
  at: function (t, S) {
    var up = KIT.ez(KIT.seg(t, 0.35, 0.68)), j = ltry(t, 0.72), cr = abump(t, 0.68, 0.8, 0.82, 0.9), f = KIT.seg(t, 0.84, 1.18), air = Math.sin(f * 3.14), q = abump(t, 1.14, 1.19, 1.2, 1.3);
    return { x: j * 1.5 + (S.x - ARA - 22) * f, y: 7 * (1 - up) - 62 * air - 10 * f, r: 11 * (1 - up) - 10 * cr + 14 * f, sy: (0.93 + 0.07 * up) * (1 - 0.14 * cr), sx: 1 + 0.06 * q, k: { "k-pool": [0, 0, 41, 0, 0, 0.001], "k-al": [20 * (1 - up) - 150 * f, -24, -4, 20 * f, 0], "k-ar1": [60 * (1 - up) - 20 * cr + 46 * f, 20, -10, 8 * f, 0], "k-ar2": [-70 * f, 26, 8, 10 * f, 0], "k-ll": [24 * air, -12, 26], "k-lr": [-26 * air, 14, 26], "k-h1": [10 * f, -12, -10, 4 * f, 0], "k-jaw": [0, 0, 0, 0, 4 * KIT.seg(t, 0.7, 0.9)] } };
  },
  fx: function (c, t, S) {
    var h = this.hit, y = S.y;
    apuff(c, t, 0.85, ARA, ARG, 9, 32, DUST, 0.5); KIT.flash(c, t, 1.18, S.x, y, 40, "#ffd9d0", 0.2); KIT.burst(c, t, 1.18, S.x - 10, y, FLESH, 11, 46, 0.45, 4.4);
    [1.38, 1.56, 1.72].forEach(function (b, i) { KIT.ring(c, t, b, S.x - 14, y, 44 + i * 9, "#ff7b82", 0.26, 4); });
    KIT.flash(c, t, h, S.x - 8, y, 104, "#ffc4b8", 0.36); KIT.burst(c, t, h, S.x - 10, y, FLESH.concat("#f6e9d8"), 40, 116, 0.85, 7); KIT.ring(c, t, h, S.x, ARG, 94, "#e8606c", 0.6, 7); ecrack(c, t, h, S.x, 66, "#5e1020");
  },
};

/* ===== The dungeon guardians. S.z = their size (highest die), S.col = colours of their effects ===== */
LAST.gskel = {
  n: "takes off its own skull and throws it, and the skull bites", e: "Without its head the rest falls apart into bones.", hit: 1.45, fall: 1.8, hide: ["k-head"], gone: [0.5, 0.8],
  at: function (t, S) {
    var z = S.z, j = ltry(t, 0.6), up = KIT.ez(KIT.seg(t, 0.3, 0.6)), l = KIT.ez(KIT.seg(t, 0.55, 0.8)), w = abump(t, 0.78, 0.95, 0.98, 1.06), th = KIT.seg(t, 1, 1.12), f = KIT.seg(t, 1.04, 1.45), v = KIT.seg(t, 1.45, 1.8), L = lfar(S) - 22, r2 = Math.sin(t * 40) * (t > 1.1 ? 1 : 0.5);
    return {
      x: j * 1.5 - 7 * w + 9 * th, y: 7 * (1 - up) + Math.abs(j), r: 10 * (1 - up) - 9 * w + 9 * th,
      k: {
        "k-head": [f > 0 ? 1080 * f - 130 * v : -16 * l - 20 * w, 2, -34, (f > 0 ? 14 + (L - 14) * f : 14 * l - 18 * w * l) - 46 * KIT.ez(v), (f > 0 ? 0 : 0) - 22 * l * (1 - f) - 24 * Math.sin(f * 3.14) * (v > 0 ? 0 : 1) - 16 * Math.sin(v * 3.14) + (32 / z - 6) * 0.3 * f * (1 - v) + 62 * v * v],
        "k-jaw": [f > 0 && v <= 0 ? 34 : v > 0 ? 24 * v : 12 * Math.abs(j) + 4, -5, -19], "k-arm": [akf(t, [0.5, 0, 0.8, -70, 0.98, -92, 1.1, 30, 1.7, 46]), 18, -9], "k-sword": [60 * l, 29, 6], "k-shield": [-10 * w, -26, 7, 14 * l * (1 - th), -22 * l * (1 - th)], "k-body": [r2, 0, 20], "k-cape": [8 * th, -2, -14],
      },
    };
  },
  fx: function (c, t, S) {
    var i, me = this; if (t > 1.06 && t < 1.45) { var L = [0.12, 0.08, 0.04, 0].map(function (d) { return apt(me.at(Math.max(1.05, t - d), S), "k-head", 2, -34); }); c.globalAlpha = 0.5; KIT.trail(c, L, S.col[1], 15 * S.z); c.globalAlpha = 1; }
    lbite(c, t, 1.45, S.x, S.y, 0.95 * S.z, "#8d8674"); KIT.flash(c, t, 1.45, S.x, S.y, 56 * S.z, "#fff6e0", 0.26); KIT.burst(c, t, 1.45, S.x, S.y, ["#ece5d2", "#fff", "#b9ad92"], 18, 68 * S.z, 0.6, 4.6); KIT.ring(c, t, 1.45, S.x, ARG, 52 * S.z, "#ece5d2", 0.45, 4); cdust(c, t, 1.8, S.x - 58, ARG, 5, 22, 0.4);
  },
};
LAST.ggolem = {
  n: "pulls in its arms and legs and rolls over the enemy like a boulder", hit: 1.5, fall: 2.15,
  at: function (t, S) {
    var z = S.z, j = ltry(t, 0.5), q = KIT.ez(KIT.seg(t, 0.45, 0.8)) * (1 - KIT.ez(KIT.seg(t, 1.85, 2.12))), f = KIT.seg(t, 0.8, 1.5), b = KIT.seg(t, 1.5, 1.95), r = -34 * abump(t, 0.6, 0.8, 0.8, 0.86) + 720 * Math.pow(f, 1.5) - 130 * KIT.ez(b), back = KIT.seg(t, 1.85, 2.1);
    /* it ends upright: the last bit of the way back is a full turn short */
    r = t > 1.5 ? 720 - 90 * KIT.ez(b) * (1 - back) : r; if (t >= 2.1) r = 0;
    return sspin({ x: j * 1.4 - 12 * abump(t, 0.55, 0.78, 0.8, 0.9) + (S.x - ARA - 38 * z) * Math.pow(f, 1.5) - 42 * KIT.ez(b), y: 4 * (1 - KIT.seg(t, 0.3, 0.5)) - 20 * abump(t, 1.5, 1.6, 1.62, 1.78), r: 7 * (1 - KIT.seg(t, 0.3, 0.5)) * (t < 0.5 ? 1 : 0) + r, k: { "k-al": [-40 * q, -32, -16, 26 * q, 4 * q, 1 - 0.1 * q], "k-ar": [40 * q, 34, -16, -24 * q, 2 * q, 1 - 0.1 * q], "k-ll": [0, 0, 0, 8 * q, -20 * q], "k-lr": [0, 0, 0, -8 * q, -20 * q], "k-head": [0, 0, 0, -4 * q, 24 * q] } }, 42 * z);
  },
  fx: function (c, t, S) {
    var z = S.z, i, P = this.at(t, S), f = KIT.seg(t, 0.8, 1.5), x = ARA + (S.x - ARA - 38 * z) * Math.pow(f, 1.5), a = abump(t, 0.9, 1.1, 1.46, 1.54);
    if (a > 0) { for (i = 0; i < 4; i++) { var p = t * 17 + i * 1.57; c.globalAlpha = 0.8 * a; eoval(c, x, ARG - 42 * z, 50 * z, 48 * z, i % 2 ? "#fff" : "#c9cabd", 4, p, p + 0.9); } c.globalAlpha = 1; }
    for (i = 0; i < 9; i++) { var t0 = 0.86 + i * 0.07; cdust(c, t, t0, ARA + (S.x - ARA - 38 * z) * Math.pow(KIT.seg(t0, 0.8, 1.5), 1.5) - 24, ARG, 5, 24 * z, 0.4); }
    KIT.flash(c, t, 1.5, S.x - 8, S.y, 72 * z, "#ffe9c8", 0.28); KIT.burst(c, t, 1.5, S.x - 8, ARG - 16, ["#c2c3b8", "#8d8e84", "#6a6b62", "#fff"], 26, 90 * z, 0.7, 5.6); KIT.ring(c, t, 1.5, S.x, ARG, 82 * z, "#d9cdb2", 0.55, 6); ecrack(c, t, 1.5, S.x, 64 * z); cdust(c, t, 1.52, S.x, ARG, 12, 54 * z, 0.6);
    ebits(c, t, 1.5, S.x - 16, S.y, 6, 72 * z, 0.9, function (i) { astone(c, 0, 0, 5 + (i % 3) * 1.5, 0); });
  },
};
/* a small spider seen from the side, runs to the right */
function lspider(c, x, y, z, a, col) { c.save(); c.translate(x, y); c.scale(z, z); c.rotate(a * 0.05); for (var i = 0; i < 4; i++) { var s = Math.sin(a + i * 1.7) * 3, X = -6 + i * 4; KIT.trail(c, [[X, -6], [X + (i - 1.5) * 4, -13], [X + (i - 1.5) * 7 + s, 0]], BA.o, 2.8); } eoval(c, -5, -7, 8, 6.4, BA.o); eoval(c, -5, -7, 6, 4.6, col); eoval(c, 5, -6, 5.4, 4.6, BA.o); eoval(c, 5, -6, 3.8, 3.2, col); eoval(c, 7, -7, 1.5, 1.5, "#ffcf5a"); c.restore(); }
LAST.gspider = {
  n: "splits open at the back, and dozens of young spiders run over the enemy", hit: 1.62, pre: [1.44], fall: 2.2,
  at: function (t, S) {
    var j = ltry(t, 0.5), u = KIT.seg(t, 0.4, 0.92), on = t > 0.94, d = KIT.ez(KIT.seg(t, 0.94, 1.2)), w = Math.sin(t * 34) * u * (on ? 0 : 1), h = on ? 0.72 : 1 + 0.26 * u + 0.05 * w;
    return { x: j * 1.5 - 7 * abump(t, 0.9, 0.97, 1, 1.3), y: 10 - 3 * d + 1.4 * w, r: 4 + 7 * d, k: { "k-ab": [-9 * u * (on ? 0 : 1) + 3 * w + 7 * d, -8, 2, 0, on ? 5 : -2 * u, h], "k-s1": [12 + 2 * j, 14, 9], "k-f1": [10, 19, 5], "k-s4": [-12 - 2 * j, -3, 9], "k-f4": [-10, 2, 5], "k-fa": [14 * Math.sin(t * 30) * 0.5, 27, 16], "k-head": [5 * (1 - u) + 6 * d, 8, 6] } };
  },
  fx: function (c, t, S) {
    var z = S.z, x0 = ARA - 30 * z, y0 = ARG - 52 * z, cor = S.ca === GCOR, col = cor ? "#6a5b88" : "#a37d62", i, a, u;
    KIT.flash(c, t, 0.94, x0, y0, 52 * z, "#eaffb0", 0.26); KIT.burst(c, t, 0.94, x0, y0, ["#a6e04a", "#d8f58a", col], 20, 66 * z, 0.6, 5);
    for (i = 0; i < 22; i++) {
      var t0 = 0.94 + i * 0.015, j = KIT.seg(t, t0, t0 + 0.15), g = KIT.seg(t, t0 + 0.13, t0 + 0.44), cl = KIT.seg(t, t0 + 0.42, t0 + 0.58), o = afade(t, 2.05 + (i % 5) * 0.06, 2.3 + (i % 5) * 0.06); if (j <= 0 || o <= 0) continue;
      var xs = x0 + (KIT.rnd(i) - 0.35) * 84, gy = ARG + 4 - (i % 3) * 5, ex = S.x + (KIT.rnd(i + 30) - 0.5) * 52, ey = S.miss ? gy : gy - (8 + 66 * KIT.rnd(i + 50)) * S.zd;
      c.globalAlpha = o; lspider(c, x0 + (xs - x0) * j + (ex - xs) * g, y0 + (gy - y0) * j * j - 34 * Math.sin(j * 3.14) + (ey - gy) * cl - Math.abs(Math.sin(t * 38 + i)) * 2, (0.78 + 0.3 * KIT.rnd(i + 7)) * (0.5 + 0.5 * z), t * 46 + i, i % 2 ? col : cor ? "#8a78b4" : "#7b5a47"); c.globalAlpha = 1;
    }
    [1.44, 1.62, 1.8].forEach(function (h, k) { KIT.flash(c, t, h, S.x, S.y, (40 + 10 * (k === 1 ? 2 : 0)) * z, "#d8f58a", 0.22); KIT.burst(c, t, h, S.x + (k - 1) * 12, S.y + (k - 1) * 8, ["#a6e04a", "#d8f58a", "#fff"], k === 1 ? 20 : 11, (k === 1 ? 70 : 46) * z, 0.5, 4.4); }); KIT.ring(c, t, 1.62, S.x, ARG, 62 * z, "#a6e04a", 0.5, 5);
  },
};
/* a small slime: sq = pressed flat, x, y = its foot */
function lslime(c, x, y, z, sq, col, al) { c.save(); c.globalAlpha = al; c.translate(x, y); c.scale(z * (1 + 0.5 * sq), z * (1 - 0.55 * sq)); lshape(c, "M-20 0C-26-10-20-26-8-30C4-34 18-26 21-12C24-4 24 0 20 0Z", col[0], 2.8); lshape(c, "M-14-12C-13-20-8-25-2-26C-8-20-10-14-10-9Z", col[1]); eoval(c, 2, -17, 4.4, 4.6, BA.o); eoval(c, 13, -16, 4, 4.2, BA.o); eoval(c, 2, -17, 2.9, 3.1, "#fbfff0"); eoval(c, 13, -16, 2.6, 2.8, "#fbfff0"); eoval(c, 3, -16.6, 1.4, 1.5, BA.o); eoval(c, 14, -15.6, 1.3, 1.4, BA.o); c.restore(); c.globalAlpha = 1; }
LAST.gslime = {
  n: "breaks up into five small slimes, and every one of them jumps at the enemy", e: "Only puddles are left.", hit: 1.86, pre: [1.3, 1.44, 1.58, 1.72], fall: 1.9, own: 1, end: 2.95,
  at: function (t, S) {
    var j = Math.sin(t * 40) * abump(t, 0.05, 0.4, 0.78, 0.86), s = KIT.seg(t, 0.35, 0.82), b = KIT.seg(t, 0.82, 0.96), e = abump(t, 0.5, 0.8, 0.8, 0.84);
    return { x: 2 * j, sx: 1 + 0.16 * s + 0.07 * j + 0.5 * b, sy: 1 - 0.18 * s + 0.24 * e - 0.07 * j - 0.7 * b, o: t > 0.94 ? 1 : 1, k: { "k-blob": [0, 0, 42, 0, 0, Math.max(0.001, 1 - b)], "k-drip": [0, 0, 42, 0, 0, Math.max(0.001, 1 - b)], "k-mouth": [0, 16, 6, 0, 0, 1 + 0.9 * e], "k-flag": [90 * KIT.ez(KIT.seg(t, 0.84, 1.25)), -13, 40, -6 * b, 0, 1, 1, afade(t, 1.9, 2.3)] } };
  },
  fx: function (c, t, S) {
    var z = S.z, col = S.col, i, u, h, x0, x1, y1, t0;
    KIT.burst(c, t, 0.84, ARA, ARG - 30 * z, col, 20, 62 * z, 0.5, 5.4);
    for (i = 0; i < 5; i++) {
      t0 = [1.02, 1.16, 1.3, 1.44, 1.54][i]; h = [1.3, 1.44, 1.58, 1.72, 1.86][i]; x0 = ARA + [34, 12, -12, 24, -6][i] * z; x1 = S.x + [-20, 12, -4, 18, -2][i]; y1 = S.miss ? ARG : ARG - [14, 30, 52, 20, 62][i] * S.zd; u = KIT.seg(t, t0, h); var q = (i === 4 ? 0.95 : 0.66 + 0.06 * (i % 2)) * z, sz = KIT.ez(KIT.seg(t, 0.82, 0.96)) * q;
      if (t > 0.82 && t < h) lslime(c, x0 + (x1 - x0) * u, ARG + (i % 2 ? 2 : -2) + (y1 - ARG) * u - 66 * Math.sin(u * 3.14), sz, u > 0 ? -0.18 : abump(t, t0 - 0.16, t0 - 0.05, t0 - 0.03, t0) + 0.14 * Math.sin(t * 20 + i * 2), col, 1);
      /* splat: it runs down the enemy */
      var v = KIT.seg(t, h, h + 0.6), al = afade(t, 2.2, 2.7); if (v > 0 && al > 0) { var yy = y1 + (ARG - y1) * v * v; c.globalAlpha = al; eoval(c, x1, yy, (17 + 8 * v) * q + 2, (13 * (1 - v) + 4) * q + 2, BA.o); eoval(c, x1, yy, (17 + 8 * v) * q, (13 * (1 - v) + 4) * q, col[0]); eoval(c, x1 - 5 * q, yy - 2, 6 * q, 2.6 * q, col[1]); c.globalAlpha = 1; }
      KIT.burst(c, t, h, x1, y1, col, i === 4 ? 24 : 11, (i === 4 ? 86 : 50) * z, 0.55, 5); KIT.flash(c, t, h, x1, y1, (i === 4 ? 60 : 32) * z, col[1], 0.22);
    }
    KIT.ring(c, t, 1.86, S.x, ARG, 66 * z, col[1], 0.5, 5);
    var w = KIT.seg(t, 0.84, 1) * afade(t, 2.2, 2.7); if (w > 0) { c.globalAlpha = w; eoval(c, ARA, ARG + 1, 36 * z, 6 * z, BA.o); eoval(c, ARA, ARG + 1, 34 * z, 4.6 * z, col[0]); eoval(c, ARA - 9 * z, ARG, 13 * z, 1.8 * z, col[1]); c.globalAlpha = 1; }
  },
};
/* an iron chain along points */
function lchain(c, P, a) { var i, j, L = 0, d, nx = 0, k = 0; c.globalAlpha = a; for (i = 1; i < P.length; i++) { d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); while (nx <= L + d && k < 90) { j = (nx - L) / d; c.save(); c.translate(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * j, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * j); c.rotate(Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0])); eoval(c, 0, 0, 7, k % 2 ? 2 : 4.4, BA.o, 5.6); eoval(c, 0, 0, 7, k % 2 ? 2 : 4.4, "#a9b3bd", 2.6); c.restore(); nx += 10; k++; } L += d; } c.globalAlpha = 1; }
LAST.gghost = {
  n: "throws its chains round the enemy and pulls them tight with its last strength", hit: 1.66, pre: [1.32], fall: 2.15,
  grab: function (t, miss) { var u = miss ? 0 : abump(t, 1.06, 1.3, 1.6, 1.66); return { x: 20 * u + Math.sin(t * 46) * 2 * u, sx: 1 - 0.14 * u, r: Math.sin(t * 30) * 3 * u }; },
  hurt: function (v) { var u = akf(v, [0, 1, 0.14, 1, 0.55, 0]); return { sx: 1 - 0.3 * u, sy: 1 + 0.1 * u, r: Math.sin(v * 40) * 4 * u }; },
  at: function (t, S) {
    var j = ltry(t, 0.55), w = abump(t, 0.5, 0.8, 0.84, 0.96), p = abump(t, 1.16, 1.34, 1.66, 2), h = abump(t, 1.56, 1.64, 1.72, 1.95), f = Math.sin(t * 8) * 3;
    return { x: j * 1.4 - 10 * w - 13 * p - 9 * h + Math.sin(t * 60) * 1.4 * p, y: -7 * KIT.seg(t, 0.4, 0.7) + f, r: -8 * w + 9 * abump(t, 0.86, 0.96, 1.02, 1.2) - 13 * p - 7 * h, o: 0.78 + 0.22 * Math.sin(t * 15), sx: 1 + 0.06 * h, k: { "k-mouth": [0, 8, -15, 0, 0, 1 + 0.6 * w + 0.7 * p + 0.6 * h], "k-ar": [akf(t, [0.5, 0, 0.8, -96, 0.94, 8, 1.2, 0]) - 10 * p, 18, -8, 6 * KIT.seg(t, 0.86, 0.96), 0], "k-al": [akf(t, [0.5, 0, 0.8, 60, 0.96, -40]) - 12 * p, -14, -8], "k-chain": [Math.sin(t * 14) * 16, -37, 7], "k-scarf": [6 * Math.sin(t * 14), 0, -6] } };
  },
  fx: function (c, t, S) {
    var z = S.z, q = apt(this.at(t, S), "k-ar", 45, 2), u = KIT.seg(t, 0.9, 1.16), b = KIT.seg(t, 1.1, 1.34), sl = 1 - KIT.seg(t, 1.3, 1.64), a = afade(t, 1.9, 2.1), i, L, tx = S.x - 30, ty = S.y + 6, P = [];
    if (t > 0.9 && a > 0) {
      for (i = 0; i <= 10; i++) { L = i / 10; if (L > u) break; P.push([q[0] + (tx - q[0]) * L, q[1] + (ty - q[1]) * L + Math.sin(L * 3.14) * 26 * sl * (u < 1 ? -1 : 1) + Math.sin(L * 9 + t * 22) * 5 * sl]); }
      if (P.length > 1) lchain(c, P, a);
      /* three turns round the enemy */
      if (!S.miss) for (i = 0; i < 3; i++) { var g = KIT.seg(b, i * 0.25, i * 0.25 + 0.5), R = (38 - 12 * KIT.seg(t, 1.56, 1.66)) * S.zd; if (g <= 0) continue; L = []; for (var k = 0; k <= 12 * g; k++) { var an = 3.3 - (k / 12) * 3.5; L.push([S.x - 5 + Math.cos(an) * R, S.y + (i - 1) * 20 * S.zd + Math.sin(an) * 9 + (k - 6) * 0.9]); } if (L.length > 1) lchain(c, L, a); }
    }
    [1.32, 1.66].forEach(function (h, k) { KIT.flash(c, t, h, S.x, S.y, (44 + k * 30) * z, S.col[1], 0.3); KIT.burst(c, t, h, S.x, S.y, S.col.concat("#fff"), 10 + k * 14, (48 + k * 30) * z, 0.6, 4.6); KIT.spark(c, t, h, S.x - 20, S.y, 10); }); KIT.ring(c, t, 1.66, S.x, S.y, 70 * z, S.col[1], 0.45, 5); KIT.ring(c, t, 1.66, S.x, ARG, 62 * z, S.col[1], 0.5, 5);
    for (i = 0; i < 3; i++) { var v = KIT.seg(t, 1.5 + i * 0.1, 1.9 + i * 0.1); if (v > 0 && v < 1) { c.globalAlpha = 1 - v; eoval(c, ARA + 2, ARG - 62 * z, (12 + 50 * v) * z, (12 + 50 * v) * z, S.col[1], 4, -0.8, 0.8); } } c.globalAlpha = 1;
  },
};
LAST.gmimic = {
  n: "shoots out its tongue, pulls the enemy into its mouth, chews and spits it out", hit: 1.95, pre: [1.1], fall: 2.3,
  /* drawn in, small between the teeth, and out again */
  grab: function (t, miss) { var u = miss ? 0.22 * abump(t, 1.12, 1.25, 1.3, 1.45) : akf(t, [1.14, 0, 1.34, 1, 1.72, 1, 1.93, 0]), v = miss ? 0 : abump(t, 1.24, 1.34, 1.72, 1.84), i = v > 0.9 ? Math.sin(t * 50) * 3 : 0; return { x: 176 * u + i, y: -34 * v - 50 * abump(t, 1.72, 1.8, 1.84, 1.93) * (miss ? 0 : 1), sx: 1 - 0.55 * v, sy: 1 - 0.55 * v, r: 330 * v * (t < 1.5 ? 1 : 1) * (miss ? 0 : 1) }; },
  at: function (t, S) {
    var j = ltry(t, 0.6), op = akf(t, [0.55, 0.12, 0.9, 1.25, 1.36, 1.25, 1.44, 0.28, 1.5, 0.5, 1.56, 0.26, 1.62, 0.5, 1.68, 0.26, 1.74, 1.3, 2, 1, 2.25, 0.25]), ch = abump(t, 1.4, 1.44, 1.68, 1.72), s = Math.sin(t * 52) * ch, sp = abump(t, 1.7, 1.76, 1.8, 1.95), tg = t > 0.94 && t < 1.38 ? 0.001 : 1;
    if (S.miss || S.tb) { ch = 0; s = 0; op = akf(t, [0.55, 0.12, 0.9, 1.25, 1.5, 1.1, 1.58, 0.05, 1.7, 0.3, 2.2, 0.25]); sp = 0; }
    return { x: j * 1.5 - 6 * abump(t, 0.7, 0.88, 0.92, 1) + 7 * sp - 5 * abump(t, 1.12, 1.2, 1.3, 1.4), y: -4 * Math.abs(s) * 0.5, r: 4 * j - 7 * abump(t, 0.6, 0.9, 1.3, 1.4) + 9 * sp + 2 * s, sx: 1 + 0.07 * ch, sy: 1 - 0.06 * ch + 0.04 * s, k: { "k-lid": [-62 * op, -33, 2], "k-e": [0, 0, 0, 0, -3 * op, 1 + 0.3 * op], "k-gap": [-20 * op, -33, 6], "k-ton": [-16 * op, -22, 20, 0, -6, tg], "k-tdn": [0, 0, 0, 0, 0] } };
  },
  fx: function (c, t, S) {
    var z = S.z, a = ARA + 6 * z, b = ARG - 32 * z, u = akf(t, [0.94, 0, 1.1, 1, 1.15, 1, 1.35, 0]), i, P = [], tx = S.x - 12, ty = S.y + 6;
    if (u > 0) { for (i = 0; i <= 12; i++) { var q = (i / 12) * u; P.push([a + (tx - a) * q, b + (ty - b) * q + Math.sin(q * 8 + t * 26) * 6 * (1 - q)]); } KIT.trail(c, P, BA.o, 17 * z); KIT.trail(c, P, "#d8506a", 12.4 * z); KIT.trail(c, P, "#f08ba0", 4 * z); i = P[12]; eoval(c, i[0], i[1], 12 * z, 11 * z, BA.o); eoval(c, i[0], i[1], 9.8 * z, 8.8 * z, "#d8506a"); eoval(c, i[0] - 2, i[1] - 3, 5 * z, 3 * z, "#f08ba0"); }
    KIT.flash(c, t, 1.1, tx, ty, 34 * z, "#ffd0d8", 0.2); KIT.burst(c, t, 1.1, tx, ty, ["#f08ba0", "#fff"], 9, 40 * z, 0.4, 4);
    if (!S.miss && !S.tb) [1.44, 1.56, 1.68].forEach(function (h) { KIT.flash(c, t, h, ARA + 8 * z, ARG - 38 * z, 44 * z, "#fff3d0", 0.16); KIT.spark(c, t, h, ARA + 20 * z, ARG - 38 * z, 11); KIT.burst(c, t, h, ARA + 14 * z, ARG - 40 * z, ["#fff", "#ffe9a0"], 8, 44 * z, 0.35, 4); });
    c.save(); c.translate(0, ARG); bbits(c, t, 1.72, ARA + 24 * z, -40 * z, 9, 70, 0.8, function (i) { gcoin(c, 0, i); }); c.restore();
    KIT.flash(c, t, 1.95, S.x, S.y, 66 * z, "#ffe9a0", 0.28); KIT.burst(c, t, 1.95, S.x, S.y, ["#edbf45", "#fff", "#f08ba0"], 22, 78 * z, 0.65, 5); KIT.ring(c, t, 1.95, S.x, ARG, 68 * z, "#ffe9a0", 0.5, 5); ecrack(c, t, 1.95, S.x, 52); cdust(c, t, 1.96, S.x, ARG, 10, 44 * z, 0.5);
  },
};
LAST.ggoblin = {
  n: "whirls its whole sack round its head and lets go", hit: 1.5, fall: 1.95, wd: 38, hide: ["k-sack"], e: "It falls over, and a few of its rocks come back down on it.",
  at: function (t, S) {
    var z = S.z, j = ltry(t, 0.45), l = KIT.ez(KIT.seg(t, 0.4, 0.62)), g = KIT.seg(t, 0.55, 1.2), an = -2.2 + 18.85 * g * g * 1.12, f = KIT.seg(t, 1.2, 1.5), R = 30, cx = 6 - -22, cy = -64 - 0, sx = cx + Math.cos(an) * R * 1.25, sy = cy + Math.sin(an) * R * 0.42, L = lfar(S), on = t > 0.55 && t < 1.2 ? 1 : 0, w = Math.sin(an), th = abump(t, 1.18, 1.26, 1.4, 1.7), h = l * (1 - KIT.seg(t, 1.18, 1.28));
    return { x: j * 1.3 + on * 3 * Math.cos(an) * g + 12 * th, y: 7 * (1 - l) - 3 * th, r: 12 * (1 - l) - 7 * on * Math.cos(an) * g + 17 * th, k: { "k-sack": f >= 1 ? [0, 0, 0, 0, 0, 0.001] : [on ? 20 * Math.cos(an) : 420 * f, -24, 0, (f > 0 ? cx + R + (L - cx - R + 24) * f : sx * l), (f > 0 ? cy + (34 - cy - (42 - 40 * S.zd / z) * 0 - 40) * f * f - 12 * Math.sin(f * 3.14) : sy * l), 1 - 0.04 * g], "k-ar": [(-80 + 8 * on * w) * h + 20 * th, 11, -4, 13 * h, -9 * h, 1 + 0.65 * h], "k-rock": [0, 0, 0, 0, 0, t > 0.5 ? 0.001 : 1], "k-al": [150 * l * (1 - th), -10, -3, 0, 0], "k-ll": [-10 * on * w, -7, 20], "k-lr": [10 * on * w - 16 * th, 8, 20], "k-ea": [14 * on * Math.cos(an) - 16 * th, -6, -16], "k-head": [5 * (1 - l) + 6 * th, 5, -12], "k-jaw": [0, 0, 0, 0, 4 * th + 2 * g] } };
  },
  fx: function (c, t, S) {
    var z = S.z, g = KIT.seg(t, 0.55, 1.2), a = abump(t, 0.75, 1.05, 1.16, 1.24), an = -2.2 + 18.85 * g * g * 1.12, i;
    if (a > 0) { c.globalAlpha = 0.7 * a; eoval(c, ARA + 6 * z, ARG - 108 * z, 42 * z, 15 * z, "#fff", 5, an - 2.3, an - 0.3); eoval(c, ARA + 6 * z, ARG - 108 * z, 50 * z, 19 * z, "#d9cdb2", 3.4, an - 1.9, an - 0.3); c.globalAlpha = 1; }
    /* the cord between its hand and the sack */
    if (t > 0.5 && t < 1.2) { var P = this.at(t, S), q = apt(P, "k-ar", 31, -7), e = apt(P, "k-sack", -24, -20); eline(c, [q, [(q[0] + e[0]) / 2, (q[1] + e[1]) / 2 + 4], e], "#6b4526", 3.4); }
    for (i = 0; i < 3; i++) cdust(c, t, 0.75 + i * 0.16, ARA + (i - 1) * 16, ARG, 5, 24 * z, 0.4);
    if (t > 1.2 && t < 1.5) { var x = ARA + 50 * z + (S.x - ARA - 50 * z) * KIT.seg(t, 1.2, 1.5); c.globalAlpha = 0.7; for (i = 0; i < 3; i++) KIT.trail(c, [[x - 74, ARG - (96 - i * 14) * z], [x - 30, ARG - (84 - i * 14) * z]], "#fff", 4); c.globalAlpha = 1; }
    KIT.flash(c, t, 1.5, S.x, S.y, 66 * z, "#ffe9c8", 0.26); KIT.burst(c, t, 1.5, S.x, S.y, ["#b08a58", "#a7a294", "#fff", "#757063"], 24, 82 * z, 0.65, 5.4); KIT.ring(c, t, 1.5, S.x, ARG, 70 * z, "#d9cdb2", 0.5, 5); ecrack(c, t, 1.5, S.x, 54);
    ebits(c, t, 1.5, S.x, S.y, 11, 88 * z, 1, function (i) { astone(c, 0, 0, (6 + (i % 3) * 2) * (0.5 + 0.5 * z), 0); });
  },
};
LAST.gwolf = {
  n: "runs so fast that it is only a grey streak, and tears past the enemy three times", hit: 1.58, pre: [0.86, 1.22], fall: 2.2, wd: 30,
  at: function (t, S) {
    var j = ltry(t, 0.5), c0 = abump(t, 0.4, 0.56, 0.6, 0.66), P = [[0.62, 0.96, 0], [1, 1.34, -190], [1.36, 1.72, -190]], x = 0, run = 0, i, u, o = 1, sk = KIT.seg(t, 1.78, 2.12);
    for (i = 0; i < 3; i++) if (t >= P[i][0] && t < P[i][1]) { u = (t - P[i][0]) / (P[i][1] - P[i][0]); x = P[i][2] + (360 - P[i][2]) * (i ? u : u * (0.5 + 0.5 * u)); run = 1; }
    if ((t >= 0.96 && t < 1) || (t >= 1.34 && t < 1.36) || (t >= 1.72 && t < 1.78)) o = 0; if (t >= 1.78) { x = -190 + 190 * (1 - (1 - sk) * (1 - sk)); run = 1 - sk; }
    var k = wgal({}, t * 34, run); k["k-head"] = [14 * (1 - KIT.seg(t, 0.3, 0.5)) + 12 * run - 12 * c0 + 15 * sk, 24, -20]; k["k-jaw"] = [24 * run + 9 + 6 * Math.abs(j), 34, -22]; k["k-tail"] = [14 * run, -38, 0]; if (sk > 0) { k["k-l2"] = [-34 * abump(sk, 0.2, 0.6, 0.8, 1), 20, 2]; k["k-f2"] = [-40 * abump(sk, 0.2, 0.6, 0.8, 1), 22, 8]; }
    return { x: x + j * 1.4 - 12 * c0, y: 6 * (1 - KIT.seg(t, 0.3, 0.5)) + 7 * c0 + 4 * sk, r: 5 * (1 - KIT.seg(t, 0.3, 0.5)) + 4 * Math.sin(t * 34) * run + 5 * sk, sx: 1 + 0.2 * run * (t < 1.78 ? 1 : 0.3), sy: 1 - 0.1 * c0 - 0.12 * run - 0.05 * sk, o: o, k: k };
  },
  fx: function (c, t, S) {
    var z = S.z, x = ARA + this.at(t, S).x, i, k, on = (t > 0.66 && t < 0.97) || (t > 1 && t < 1.35) || (t > 1.36 && t < 1.73);
    if (on) for (i = 0; i < 7; i++) { var y = ARG - 8 - i * 12 * z, L = 90 + KIT.rnd(i + Math.floor(t * 30)) * 90; c.globalAlpha = 0.66; KIT.trail(c, [[x - 30 * z, y], [x - 30 * z - L, y]], ["#a9afb9", "#fff", "#6f7480"][i % 3], 7 - (i % 3) * 1.6); } c.globalAlpha = 1;
    for (i = 0; i < 3; i++) { var h = [0.86, 1.22, 1.58][i], big = i === 2 ? 1.35 : 1, d = i % 2 ? -1 : 1; for (k = -1; k < 2; k++) { KIT.slash(c, t, h - 0.03 + k * 0.02, S.x + k * 15 * big, S.y, BA.o, d * 1.1, 96 * big * z, 0.36); KIT.slash(c, t, h - 0.03 + k * 0.02, S.x + k * 15 * big - 2, S.y, "#fff", d * 1.1, 88 * big * z, 0.34); } KIT.flash(c, t, h, S.x, S.y, 46 * big * z, "#fff", 0.2); KIT.burst(c, t, h, S.x, S.y, ["#e0523f", "#ff9a8a", "#fff"], i === 2 ? 22 : 9, (i === 2 ? 78 : 46) * z, 0.5, 4.4); cdust(c, t, h - 0.1, S.x - 40, ARG, 6, 30 * z, 0.4); }
    KIT.ring(c, t, 1.58, S.x, ARG, 68 * z, "#e6e9ef", 0.5, 5); for (i = 0; i < 4; i++) cdust(c, t, 1.84 + i * 0.07, ARA - 60 + i * 24, ARG, 5, 26 * z, 0.4);
  },
};
LAST.gsentry = {
  n: "fires off both its fists, one after the other", hit: 1.56, pre: [1.28], fall: 1.95, hide: ["k-al", "k-ar"],
  at: function (t, S) {
    var z = S.z, L = lfar(S), j = ltry(t, 0.55), u = KIT.ez(KIT.seg(t, 0.5, 0.82)), h = -(S.zd * 40) / z + 42 - 18, A = function (t0, x0, d) { var f = KIT.seg(t, t0, t0 + 0.28), v = KIT.seg(t, t0 + 0.28, t0 + 0.8), sh = Math.sin(t * 70) * 1.2 * u * (t < t0 ? 1 : 0); return [-90 * u * (f > 0 ? 1 : 1) + 70 * v, x0, 18, (x0 < 0 ? 40 : 6) * u + (L - x0 - 26 - (x0 < 0 ? 40 : 6)) * f - 34 * KIT.ez(v), sh + (-26 + d) * u + (h + 26 - d) * f + (24 - h) * v * v - 15 * Math.sin(v * 3.14)]; }, r1 = abump(t, 1, 1.05, 1.08, 1.26), r2 = abump(t, 1.28, 1.33, 1.36, 1.56);
    return { x: j * 1.4 - 12 * r1 - 15 * r2, y: 5 * (1 - u) + 2 * (r1 + r2), r: 8 * (1 - u) - 6 * r1 - 9 * r2, k: { "k-ar": A(1, 42, 0), "k-al": A(1.28, -41, 4), "k-lock": [-500 * KIT.ez(KIT.seg(t, 0.3, 1)), 1, 2], "k-eye": [0, 8, -40, 0, 0, 0.8 + 0.5 * u + 0.25 * (r1 + r2)], "k-head": [8 * (1 - u) - 4 * (r1 + r2), 1, -24], "k-cape": [12 * (r1 + r2), 0, -16] } };
  },
  fx: function (c, t, S) {
    var z = S.z, me = this, C = S.col;
    [[1, "k-ar", 42, 0], [1.28, "k-al", -41, 1]].forEach(function (q) {
      var t0 = q[0], h = t0 + 0.28, x0 = ARA + 58 * z, y0 = ARG - 50 * z, i, big = q[3] ? 1.3 : 1;
      KIT.flash(c, t, t0, x0, y0, 46 * z, C[1], 0.22); for (i = 0; i < 6; i++) { var p = apt(me.at(t0 + 0.02 + i * 0.045, S), q[1], q[2] , 30); apuff(c, t, t0 + 0.02 + i * 0.045, p[0] - 12, p[1], 4, 16 * z, i % 2 ? "#e6e2da" : "#ffc93c", 0.5); }
      if (t > t0 && t < h) { p = apt(me.at(t, S), q[1], q[2], 8); c.globalAlpha = 0.95; KIT.trail(c, [[p[0] - 46 * z, p[1]], [p[0] - 8 * z, p[1]]], "#ff8a1e", 15 * z); KIT.trail(c, [[p[0] - 32 * z, p[1]], [p[0] - 8 * z, p[1]]], "#fff3b8", 8 * z); c.globalAlpha = 1; }
      KIT.flash(c, t, h, S.x, S.y, 56 * big * z, "#ffe9a8", 0.26); KIT.burst(c, t, h, S.x, S.y, [C[0], "#fff", "#94897a"], q[3] ? 26 : 13, 62 * big * z, 0.6, 5); KIT.spark(c, t, h, S.x - 10, S.y, 14); KIT.ring(c, t, h, S.x, ARG, 54 * big * z, C[1], 0.5, 5); cdust(c, t, h + 0.52, S.x - 50, ARG, 5, 24 * z, 0.4);
    }); ecrack(c, t, 1.56, S.x, 56);
  },
};

/* ===== The animal spirits: everything they do is war paint and light ===== */
/* a spirit animal made of light, drawn from the outlines of spirit-art.js; x, y = its feet */
function lbeast(c, kind, P, x, y, z, f, col, a) {
  if (a <= 0) return;
  var G = YQ(kind, P), T = new Path2D(); G.parts.forEach(function (p) { p.forEach(function (q, i) { i ? T.lineTo(q[0], q[1]) : T.moveTo(q[0], q[1]); }); T.closePath(); });
  c.save(); c.translate(x, y); c.scale(f * z, z); c.globalAlpha = a; c.lineJoin = "round"; c.lineWidth = 9; c.strokeStyle = YD; c.stroke(T); c.lineWidth = 5; c.strokeStyle = YC; c.stroke(T); c.fillStyle = col; c.fill(T); G.lines.forEach(function (l) { KIT.trail(c, l[0], l[1], l[2]); }); eoval(c, G.eye[0][0][0], G.eye[0][0][1], 4, 3, "#fffbe6"); c.restore(); c.globalAlpha = 1;
}
LAST.swolf = {
  n: "howls for its pack, and three more wolf spirits run the enemy down", hit: 1.66, pre: [1.3, 1.48], fall: 2.1, wd: 34,
  at: function (t, S) { var j = ltry(t, 0.45), h = abump(t, 0.42, 0.6, 1, 1.16), g = KIT.seg(t, 1.15, 1.3); return spose("swolf", { x: j * 1.4, y: 6 * (1 - 0.6 * h), sy: 0.94, r: 4 * (1 - KIT.seg(t, 0.3, 0.5)) - 6 * h, o: 0.85 + 0.15 * Math.sin(t * 13) }, { head: [16 * (1 - KIT.seg(t, 0.3, 0.5)) - 50 * h + 8 * g, 0, 0], jaw: [26 * h + 2 * Math.sin(t * 50) * h], l1: [18], f1: [14], l2: [-6], tail: [-16 * h] }); },
  fx: function (c, t, S) {
    var z = S.z, i, u, col = spglow(S.ca === GNEU ? "#3f8fe0" : S.ca);
    for (i = 0; i < 4; i++) { u = KIT.seg(t, 0.5 + i * 0.12, 0.92 + i * 0.12); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; eoval(c, ARA + 30 * z, ARG - 116 * z, (12 + 46 * u) * z, (12 + 46 * u) * z, i % 2 ? YC : YO, 4.4, -2.6, -0.5); c.globalAlpha = 1; } }
    for (i = 0; i < 3; i++) {
      var h = [1.3, 1.48, 1.66][i], t0 = h - 0.5, e = S.miss ? afade(t, h + 0.06, h + 0.24) : 1 - KIT.seg(t, h + 0.12, h + 0.3), v = (t - t0) / 0.5, x = -70 + (S.x - 40 + 70) * v, big = i === 2 ? 1.06 : 0.84, lp = Math.max(0, Math.min(1.3, (v - 0.66) / 0.34));
      if (v <= 0 || e <= 0) continue;
      spaint(c, [[x - 130, ARG - 20 - i * 9], [x - 40, ARG - 26 - i * 9]], 5, 0.5 * e); lbeast(c, "wolf", { g: t * 26 + i * 2, run: 1 - 0.5 * Math.min(1, lp), jaw: 30 * abump(v, 0.6, 0.85, 0.94, 1), nk: -22, hd: -4, tail: 12, t: t }, x, ARG + [3, -5, 0][i] - 30 * Math.sin(Math.min(1, lp) * 3.14 * 0.75), big * (0.35 + 0.5 * z), 1, col, 0.9 * e);
      sbite(c, t, h, S.x, S.y + [10, -12, 0][i], (i === 2 ? 1.2 : 0.8) * z); KIT.flash(c, t, h, S.x, S.y, (i === 2 ? 66 : 42) * z, YO, 0.24); smote(c, t, h + 0.02, S.x, S.y, i === 2 ? 11 : 5, 44 * z, 0.6, 76); cdust(c, t, h - 0.2, S.x - 74, ARG, 5, 26, 0.35);
    }
    c.save(); c.translate(S.x, ARG); sbeat(c, t, 1.66, 74 * z); c.restore();
  },
};
LAST.sbear = {
  n: "stamps on the ground, and a giant paw of light comes down on the enemy", hit: 1.62, fall: 2.1, wd: 34,
  at: function (t, S) { var j = ltry(t, 0.5), r = akf(t, [0.45, 0, 0.8, 1, 0.9, 1.06, 1.04, 0]), q = abump(t, 1.02, 1.07, 1.12, 1.34), k = { l1: [46 * r + 8], f1: [40 * r + 6], l2: [-52 * r - 30 * abump(t, 0.7, 0.84, 0.92, 1.04)], f2: [-64 * r - 26 * abump(t, 0.7, 0.84, 0.92, 1.04)], head: [14 * (1 - KIT.seg(t, 0.3, 0.6)) + 20 * r + 14 * q], jaw: [28 * abump(t, 0.56, 0.74, 0.95, 1.1)] }; return spose("sbear", { x: j * 1.5 + 7 * KIT.seg(t, 0.9, 1.04), y: 6 * (1 - KIT.seg(t, 0.3, 0.6)) - 22 * r, r: -50 * r + 6 * q, sy: 1 - 0.1 * q, sx: 1 + 0.05 * q }, k); },
  fx: function (c, t, S) {
    var z = S.z, a = Math.min(1, KIT.seg(t, 1.16, 1.3) * 1.2) * (1 - KIT.seg(t, 1.86, 2.1)), f = KIT.seg(t, 1.34, 1.62), y = -6 - 10 * Math.sin(KIT.seg(t, 1.16, 1.36) * 3.14) + (ARG - 44 + 6) * f * f, R = (46 + 8 * f) * (0.55 + 0.45 * z), q = abump(t, 1.6, 1.66, 1.7, 1.86), i;
    c.save(); c.translate(ARA + 34 * z, ARG); [1.04, 1.14].forEach(function (b, k) { sbeat(c, t, b, (76 + 26 * k) * z); }); c.restore(); cdust(c, t, 1.05, ARA + 34 * z, ARG, 11, 52 * z, 0.5);
    spaint(c, [[ARA + 50, ARG + 2], [ARA + 50 + (S.x - ARA - 50) * KIT.seg(t, 1.04, 1.2), ARG + 2]], 6, abump(t, 1.04, 1.1, 1.2, 1.4));
    if (t > 1.1 && t < 1.62) { c.globalAlpha = 0.45 * KIT.seg(t, 1.1, 1.5); eoval(c, S.x, ARG + 1, 56, 11, YD); c.globalAlpha = 1; }
    if (a > 0) {
      c.save(); c.translate(S.x, y); c.scale(1 + 0.12 * q, 1 - 0.16 * q); if (f > 0 && f < 1) for (i = -1; i < 2; i++) spaint(c, [[i * R * 0.6, -R * 1.1], [i * R * 0.6, -R * 1.1 - 46 * f]], 5, 0.7);
      bpaw(c, 0, 0, R + 6, a, YD); bpaw(c, 0, 0, R, a, YC); bpaw(c, 0, 1, R * 0.9, a, YO); c.globalAlpha = a; [-0.72, -0.27, 0.27, 0.72].forEach(function (k, n) { var X = k * R, Y = (n % 3 ? -0.78 : -0.52) * R; c.beginPath(); c.moveTo(X - 6, Y); c.lineTo(X, Y - 17); c.lineTo(X + 6, Y); c.closePath(); c.fillStyle = YC; c.fill(); c.lineWidth = 3; c.strokeStyle = YD; c.stroke(); }); c.restore(); c.globalAlpha = 1;
    }
    KIT.flash(c, t, 1.62, S.x, ARG - 24, 94 * z, YO, 0.3); ecrack(c, t, 1.62, S.x, 82 * z, YO); c.save(); c.translate(S.x, ARG); [0, 0.1, 0.2].forEach(function (d, k) { sbeat(c, t, 1.62 + d, (116 - 20 * k) * z); }); c.restore(); cdust(c, t, 1.63, S.x, ARG, 15, 74 * z, 0.65); smote(c, t, 1.66, S.x, ARG - 14, 13, 70 * z, 0.7, 86);
  },
};
LAST.sjaguar = {
  n: "turns into one burning line of war paint that runs back and forth through the enemy", hit: 1.62, pre: [1.12, 1.29, 1.46], fall: 2.25, wd: 34,
  at: function (t, S) { var j = ltry(t, 0.5), c0 = KIT.seg(t, 0.35, 0.7), out = KIT.seg(t, 0.72, 0.86), b = KIT.seg(t, 1.92, 2.1), o = t < 1.5 ? 1 - out : b; return spose("sjaguar", { x: j * 1.4 + 16 * out * (t < 1.5 ? 1 : 0), y: 5 * (1 - c0) + 3 * b, sy: 1 - 0.18 * c0 * (t < 1.5 ? 1 : 0.7), sx: 1 + 0.25 * out * (t < 1.5 ? 1 : 0), o: o, r: 3 * (1 - c0) }, { head: [18 * (1 - c0) + 12 * b], l1: [16 * c0], f1: [12 * c0], l2: [-20 * c0], f2: [-14 * c0], jaw: [18 * out], tail: [12 * Math.sin(t * 9)] }); },
  fx: function (c, t, S) {
    var z = S.z, W = [[ARA, ARG - 44 * z], [S.x - 60, ARG - 70], [S.x + 66, S.y + 26], [S.x + 60, S.y - 44], [S.x - 66, S.y + 10], [S.x - 54, S.y + 40], [S.x + 66, S.y - 22], [S.x + 40, -8], [S.x - 6, -16], [S.x - 2, ARG - 4], [S.x - 70, ARG + 4], [ARA + 30, ARG - 6], [ARA, ARG - 40 * z]], C = ycurve(W, 7), T = [[0.78, 0], [1.02, 1], [1.16, 2], [1.22, 3], [1.34, 4], [1.38, 5], [1.5, 6], [1.55, 8], [1.66, 9], [1.76, 10], [1.92, 12]], hd = function (t) { for (var i = 1; i < T.length; i++) if (t < T[i][0]) return (T[i - 1][1] + (T[i][1] - T[i - 1][1]) * Math.max(0, (t - T[i - 1][0]) / (T[i][0] - T[i - 1][0]))) * 7; return 84; }, a = afade(t, 1.92, 2.08), i, A = Math.floor(hd(t - 0.2)), B = Math.floor(hd(t));
    smote(c, t, 0.74, ARA, ARG - 36 * z, 9, 40 * z, 0.5, 50);
    if (t > 0.78 && a > 0) { var P = C.slice(A, B + 1), n = P.length; if (n > 1) { spaint(c, P, 6 * z, a); spaint(c, P.slice(Math.floor(n * 0.45)), 12 * z, a); var h = P[n - 1]; eoval(c, h[0], h[1], 14 * z, 14 * z, YD); eoval(c, h[0], h[1], 11 * z, 11 * z, YO); eoval(c, h[0], h[1], 6 * z, 6 * z, "#fffbe6"); } }
    [1.12, 1.29, 1.46, 1.62].forEach(function (h, k) { var big = k === 3; sclaw(c, t, h, S.x + (k - 1.5) * 5, S.y, (big ? 1.5 : 0.9) * z, 3, k % 2 ? -1 : 1); KIT.flash(c, t, h, S.x, S.y, (big ? 76 : 40) * z, YO, 0.22); smote(c, t, h + 0.02, S.x, S.y, big ? 13 : 4, (big ? 52 : 32) * z, 0.6, 74); });
    c.save(); c.translate(S.x, ARG); sbeat(c, t, 1.62, 92 * z); c.restore(); ecrack(c, t, 1.62, S.x, 60 * z, YO);
  },
};
LAST.seagle = {
  n: "beats its wings three times and sends all its feathers at the enemy like arrows", hit: 1.52, pre: [1.12, 1.32], fall: 2,
  at: function (t, S) {
    var j = ltry(t, 0.5), u = KIT.seg(t, 0.35, 0.6), b = 0, i, f = 1; for (i = 0; i < 3; i++) b += abump(t, 0.84 + i * 0.2, 0.9 + i * 0.2, 0.92 + i * 0.2, 1.02 + i * 0.2); f = t < 0.62 ? 0.8 + 0.2 * Math.cos(t * 30) : 1.08 - 1.7 * b; var wn = 1 - 0.1 * KIT.seg(t, 0.9, 1.5);
    return spose("seagle", sspin({ x: j * 1.5 - 12 * KIT.seg(t, 0.55, 0.85) * (1 - KIT.seg(t, 1.5, 1.8)) + 5 * b, y: 16 * (1 - u) - 10 * KIT.seg(t, 0.5, 0.85) - 10 * b + 10 * KIT.seg(t, 1.5, 2), r: 12 * (1 - u) - 30 * KIT.seg(t, 0.55, 0.85) * (1 - KIT.seg(t, 1.5, 1.8)) + 9 * b }, 44), (function (k) { k.w1[5] = wn; k.w2[5] = wn; k.head = [22 * KIT.seg(t, 0.55, 0.85) * (1 - KIT.seg(t, 1.5, 1.8))]; k.jaw = [22 * b]; k.claw = [-20]; k.tail = [14 * b]; return k; })(sflap({}, f)));
  },
  fx: function (c, t, S) {
    var z = S.z, i, w, n, col = spglow(S.ca === GNEU ? "#3f8fe0" : S.ca);
    for (w = 0; w < 3; w++) { var h = 1.12 + w * 0.2; KIT.ring(c, t, 0.9 + w * 0.2, ARA + 18, ARG - 66 * z, 52 * z, YC, 0.3, 4);
      for (i = 0; i < 7; i++) { n = w * 7 + i; var t0 = 0.89 + w * 0.2 + (i % 3) * 0.012, a = [ARA + 10 + KIT.rnd(n) * 24, ARG - (30 + i * 15) * z], b = [S.x + (KIT.rnd(n + 9) - 0.5) * 34, S.y + (i - 3) * 11 * S.zd]; lfly(c, t, t0, h + (i % 3) * 0.012, a, b, 8 - i * 2, function () { spaint(c, [[-52, 0], [-16, 0]], 3.6, 0.55); sfeather(c, 0, 0, 0.8 * z, 0, 1, i % 2 ? YO : col); });
        /* they stay in the ground or the air for a moment as light, never in the enemy */
        KIT.burst(c, t, h + (i % 3) * 0.012, b[0], b[1], [YO, YC], 3, 24, 0.35, 3.6); }
      KIT.flash(c, t, h, S.x, S.y, (w === 2 ? 1 : 42 / 46) * 46 * z, YO, 0.22); smote(c, t, h + 0.02, S.x, S.y, w === 2 ? 12 : 5, 42 * z, 0.6, 76); }
    KIT.flash(c, t, 1.52, S.x, S.y, 74 * z, YO, 0.3); c.save(); c.translate(S.x, ARG); sbeat(c, t, 1.52, 84 * z); c.restore();
  },
};
