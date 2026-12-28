/* ===== Attacks, blocks, deaths and moves of the 11 elites and the Abomination (for review, not in the game yet) =====
   Same tables as attack-art.js. Extra here: ATK[id].vs = one attack per school (Archmage: Evocation, Abjuration, Enchantment, Divination,
   the order of k-orb) or shape (Juggernaut: ram, trebuchet); pre = small hits before the real one; grab(t) = the target is dragged about
   before the hit; hurt(v) = its own way to be knocked back; over: 2 = rides or flies past its target, block or not;
   DIE[id].t = how long the death takes. ELZ = size in the battle scene. The Citadel has no MOVE, it is a castle. */
var ELZ = 1.15, FIRE = ["#ff4a1a", "#ff8a1e", "#ffc23a"], SMOKE = "#6d6a72";
/* a point of the dying target in the scene (it looks left) */
function eq(x, y, z) { return [ART - x * z, ARG + (y - 42) * z]; }
function eboom(c, t, t0, x, y, r) {
  if (t < t0 || t > t0 + 1.1) return;
  apuff(c, t, t0 + 0.06, x, y - 6, 9, r * 0.8, SMOKE, 0.95);
  apuff(c, t, t0, x, y, 9, r * 0.75, "#ff7a1a", 0.5);
  apuff(c, t, t0, x, y, 6, r * 0.45, "#ffe08a", 0.36);
  KIT.flash(c, t, t0, x, y, r * 1.3, "#ffd27a", 0.3);
  KIT.burst(c, t, t0, x, y, FIRE, 12, r * 1.4, 0.6, 3.6);
}
function estar(c, x, y, r, col) {
  c.fillStyle = col;
  c.beginPath();
  for (var i = 0; i < 8; i++) { var a = i * 0.785 - 1.571, d = i % 2 ? r * 0.28 : r; c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * d, y + Math.sin(a) * d); }
  c.fill();
}
function eoval(c, x, y, rx, ry, col, w, a0, a1) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, a0 || 0, a1 === undefined ? 6.283 : a1);
  if (w) { c.strokeStyle = col; c.lineWidth = w; c.stroke(); } else { c.fillStyle = col; c.fill(); }
}
/* a line with an outline, for bones, arrows and wood */
function eline(c, p, col, w) { KIT.trail(c, p, BA.o, w + 2.6); KIT.trail(c, p, col, w); }
/* breath out of a mouth q towards x, y: on from t0 to t1, reach grows in 0.22 s */
function ebreath(c, t, t0, t1, q, x, y, cols, seed, n, w) {
  if (t < t0 || t > t1) return;
  var reach = KIT.cl((t - t0) / 0.22), out = 1 - KIT.seg(t, t1 - 0.3, t1), i;
  for (i = 0; i < n; i++) {
    var p = (t * 2.3 + KIT.rnd(i + seed)) % 1;
    if (p > reach) continue;
    c.globalAlpha = (1 - p * 0.55) * 0.85 * out;
    c.fillStyle = p < 0.22 ? cols[3] : cols[i % 3];
    c.beginPath();
    c.arc(q[0] + (x - q[0]) * p, q[1] + (y - q[1]) * p + (KIT.rnd(i + seed + 70) - 0.5) * w * p, 2.2 + p * w * 0.22, 0, 6.283);
    c.fill();
  }
  c.globalAlpha = 1;
}
/* a soldier made of light, x, y = its feet */
var EGH = null;
function eghost(c, x, y, z, col, run, al) {
  EGH = EGH || [new Path2D("M-13-34H13L18 0L10-2L3 2L-6-2L-17 0ZM-13-46A13 13 0 1 1 13-46A13 13 0 1 1-13-46Z"), new Path2D("M-20-52H20V-47H-20ZM-14-52C-14-68 14-68 14-52ZM42-31L58-24L42-19Z")];
  c.save();
  c.translate(x, y - Math.abs(Math.sin(run)) * 5);
  c.scale(z, z);
  c.rotate(0.12);
  var r = Math.sin(run) * 11;
  [[col, 8], ["#eef6ff", 3.6]].forEach(function (q) {
    c.globalAlpha = al * 0.9;
    KIT.trail(c, [[-6, 0], [-6 + r, 9]], q[0], q[1] + 1);
    KIT.trail(c, [[7, 0], [7 - r, 9]], q[0], q[1] + 1);
    KIT.trail(c, [[-6, -27], [44, -25]], q[0], q[1] - 0.6);
  });
  c.fillStyle = "#dcecff";
  c.strokeStyle = col;
  c.lineWidth = 2.8;
  c.fill(EGH[0]);
  c.stroke(EGH[0]);
  c.fill(EGH[1]);
  c.stroke(EGH[1]);
  KIT.trail(c, [[-6, -27], [24, -26]], col, 4);
  c.restore();
  c.globalAlpha = 1;
}
/* a hand of bone that comes out of the ground: h = 0 to 1, grip = 0 open, 1 closed, s = leans to this side */
function ehand(c, x, y, h, z, s, grip, al) {
  if (h <= 0.02 || al <= 0) return;
  var L = 40 * h * z, tx = x + s * 6 * h * z, ty = y - L, F = [], i;
  for (i = -1; i <= 2; i++) { var a = (i - 0.5) * 0.42, b = a + s * grip * 1.25; F.push([[tx, ty], [tx + Math.sin(a) * 9 * z, ty - Math.cos(a) * 9 * z], [tx + (Math.sin(a) * 9 + Math.sin(b) * 9) * z, ty - (Math.cos(a) * 9 + Math.cos(b) * 8) * z]]); }
  c.globalAlpha = al;
  [[BA.o, 3], ["#f6f1e0", 0]].forEach(function (q) {
    KIT.trail(c, [[x, y], [x + s * 5 * h * z, y - L * 0.55], [tx, ty]], q[0], 4.4 * z + q[1]);
    F.forEach(function (f) { KIT.trail(c, f, q[0], 2.8 * z + q[1]); });
  });
  c.globalAlpha = 1;
}
function earrow(c, x, y, a, al) {
  c.save();
  c.globalAlpha = al === undefined ? 1 : al;
  c.translate(x, y);
  c.rotate(a);
  eline(c, [[-13, 0], [5, 0]], "#b98a55", 2);
  c.fillStyle = "#e6edf4";
  c.strokeStyle = BA.o;
  c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(12, 0); c.lineTo(4, -4); c.lineTo(4, 4); c.closePath(); c.fill(); c.stroke();
  KIT.trail(c, [[-13, -3], [-9, 0], [-13, 3]], "#f6efdc", 2);
  c.restore();
}
function eball(c, x, y, r) { eoval(c, x, y, r, r, "#1d1f24"); eoval(c, x - r * 0.3, y - r * 0.35, r * 0.28, r * 0.28, "#7b828c"); }
/* cracks in the ground under the target */
function ecrack(c, t, t0, x, r, col) {
  var u = KIT.seg(t, t0, t0 + 0.9);
  if (u <= 0 || u >= 1) return;
  c.globalAlpha = 1 - u;
  for (var i = 0; i < 6; i++) {
    var a = 0.2 + i * 1.05, L = r * Math.min(1, u * 7);
    KIT.trail(c, [[x, ARG], [x + Math.cos(a) * L * 0.5 + (i % 2 ? 5 : -5), ARG + Math.sin(a) * L * 0.18], [x + Math.cos(a) * L, ARG + Math.sin(a) * L * 0.34]], col || "#1d1512", 3);
  }
  c.globalAlpha = 1;
}
/* parts that fly off: shapes drawn on the canvas, thrown from x, y, landing on the ground */
function ebits(c, v, t0, x, y, n, sp, dur, fn) {
  for (var i = 0; i < n; i++) {
    var u = (v - t0) / dur;
    if (u <= 0 || u >= 1) return;
    var w = Math.min(1, u * 1.7), a = (KIT.rnd(i + 3) - 0.5) * 2, bx = x + a * sp * w, by = Math.min(ARG - 2, y - (50 + 40 * KIT.rnd(i + 8)) * w + 150 * w * w);
    c.save();
    c.globalAlpha = 1 - KIT.seg(u, 0.65, 1);
    c.translate(bx, by);
    c.rotate(w * (i % 2 ? 7 : -8));
    fn(i);
    c.restore();
  }
}

/* ---------- The General ---------- */
ATK.general = {
  n: "raises its sword, and a charge of ghostly soldiers runs over the enemy", hit: 1.52, pre: [1.36],
  at: function (t) {
    var w = Math.sin(t * 13) * abump(t, 0.5, 0.9, 1.9, 2.4);
    return {
      x: akf(t, [0.75, 0, 0.95, 16, 1.95, 13, 2.5, 0]), y: -5 * abump(t, 0.2, 0.55, 0.7, 0.9), r: akf(t, [0.2, 0, 0.6, -6, 0.92, 7, 1.9, 5, 2.4, 0]),
      k: { "k-sword": [akf(t, [0.2, 0, 0.58, -26, 0.74, -30, 0.92, 66, 1.02, 60, 1.95, 60, 2.45, 0]), 27, -4, akf(t, [0.74, 0, 0.92, 7, 1.95, 6, 2.4, 0]), 0], "k-shield": [0, 0, 0, akf(t, [0.2, 0, 0.6, -4, 2.2, 0]), 0], "k-flag": [akf(t, [0.2, 0, 0.6, -5, 0.92, 9, 1.95, 7, 2.4, 0]) + w * 1.5, -40, 42, 0, -5 * abump(t, 0.2, 0.55, 1.9, 2.3)], "k-cape": [w * 3, 0, -12], "k-head": [akf(t, [0.2, 0, 0.6, -5, 0.95, 5, 2, 3, 2.4, 0]), 0, -14] },
    };
  },
  fx: function (c, t, S) {
    var q = apt(this.at(t), "k-sword", 55, -62), g = abump(t, 0.45, 0.62, 0.7, 0.85), i;
    if (g > 0) { KIT.flash(c, 0.3, 0, q[0], q[1], 34 * g, "#fff3b8", 1); estar(c, q[0], q[1], 17 * g, "#fff"); }
    for (i = 0; i < 5; i++) {
      var j = [1, 3, 0, 4, 2][i], t0 = 0.72 + j * 0.13, x = -24 + (t - t0) * 345, y = ARG + [-13, -11, -4, 1, -5][i], end = S.miss ? S.x - 8 : ART + 46, a = KIT.cl((x + 30) / 60) * (1 - KIT.seg(x, end - 26, end));
      if (t < t0 || a <= 0) continue;
      KIT.trail(c, [[x - 58, y - 30], [x - 26, y - 30]], "rgba(242,248,255," + 0.45 * a + ")", 3);
      eghost(c, x, y, 0.92, S.ca, t * 21 + j * 2, a);
    }
    for (i = 0; i < 4; i++) {
      KIT.slash(c, t, 1.36 + i * 0.13, S.x - 6, S.y - 4 + (i % 2) * 16, "#fff", i % 2 ? 0.5 : -0.4, 74, 0.26);
      KIT.burst(c, t, 1.36 + i * 0.13, S.x, S.y, ["#fff", S.ca, "#ffe9a0"], S.miss ? 5 : 9, 50, 0.45, 3.4);
    }
    KIT.flash(c, t, 1.52, S.x, S.y, S.miss ? 34 : 60, "#e9f3ff", 0.35);
    if (!S.miss) KIT.ring(c, t, 1.52, S.x, ARG, 56, "#e9f3ff", 0.5, 4);
  },
};
DEFN.general = { n: "stops it dead with its round shield", at: function (u) { return { x: -4 * u, r: -3 * u, k: { "k-shield": [-20 * u, -27, 14, 58 * u, -12 * u, 1 + 0.35 * u], "k-sword": [-30 * u, 27, -4] } }; } };
DIE.general = {
  n: "sinks to its knees and falls, and its banner is the last thing to go down", t: 1.55,
  at: function (v) {
    var kn = KIT.ez(KIT.seg(v, 0.05, 0.4)), f = KIT.ez(KIT.seg(v, 0.55, 0.9)), b = KIT.seg(v, 0.95, 1.3);
    return { o: afade(v, 1.35, 1.6), k: {
      "k-man": [6 * kn - 86 * f + 4 * abump(v, 0.9, 0.97, 1, 1.08), 0, 42, 6 * f, 12 * kn * (1 - f) - 24 * f], "k-ll": [68 * kn, -8, 24], "k-lr": [-58 * kn, 8, 24],
      "k-sword": [akf(v, [0.1, 0, 0.45, 96, 1, 104]), 27, -4], "k-shield": [-40 * f, -27, 14, 0, 8 * kn], "k-head": [16 * kn, 0, -12],
      "k-flag": [3 * Math.sin(v * 16) * (1 - KIT.seg(v, 0.2, 0.9)) + 88 * b * b - 6 * abump(v, 1.3, 1.36, 1.38, 1.46), -40, 42] } };
  },
  fx: function (c, v, z) { apuff(c, v, 0.34, ART, ARG, 5, 16 * z, DUST, 0.45); apuff(c, v, 0.84, ART + 40, ARG, 9, 26 * z, DUST, 0.55); apuff(c, v, 1.27, ART - 24, ARG, 7, 20 * z, DUST, 0.45); },
};
MOVE.general = {
  n: "strides ahead with its banner high and its cape in the wind",
  at: function (m) {
    var s = Math.sin(m.t * 21) * m.g;
    return { y: -Math.abs(s) * 5, r: 4 * m.g + 2 * s - 4 * m.b, k: { "k-ll": [s * 34, -8, 22], "k-lr": [-s * 34, 8, 22], "k-cape": [16 * m.g + 5 * Math.sin(m.t * 17) * m.g - 8 * m.b, 0, -12], "k-flag": [-5 * m.g + 3 * Math.sin(m.t * 14) * m.g + 5 * m.b, -40, 42, 0, -4 * m.g + 4 * m.b], "k-sword": [-20 * m.g + 10 * s + 34 * m.b, 27, -4], "k-shield": [0, 0, 0, 2 * s, 0] } };
  },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.15, 0.5, function (u, i) { mvPuff(c, u, i % 2 ? 9 : -9, 0, 8, DUST, 0.6); mvPuff(c, u, (i % 2 ? 9 : -9) - 9, -2, 5.5, DUST, 0.5); });
    mvStop(c, m, 8, 26, DUST);
  },
};

/* ---------- The Raider ---------- */
ATK.raider = {
  n: "gallops past and slashes with its cutlass on the way", hit: 1.2, over: 2, end: 2.75,
  at: function (t) {
    var g = t > 0.5 && t < 2.35 ? 1 : 0, s = Math.sin(t * 24), rear = abump(t, 0.1, 0.36, 0.42, 0.58);
    return {
      x: t < 1.6 ? akf(t, [0.45, 0, 0.6, -10, 1.2, 178, 1.6, 372]) : akf(t, [1.7, -190, 2.4, 0]), y: -Math.abs(s * g) * 9, r: -19 * rear + s * g * 4,
      k: {
        "k-l1": [s * 36 * g, -26, 12], "k-l3": [s * 30 * g, -18, 14], "k-l2": [-s * 34 * g - 45 * rear, 12, 12], "k-l4": [-s * 38 * g - 55 * rear, 20, 10],
        "k-sword": [akf(t, [0.3, 0, 0.8, -84, 1.08, -92, 1.24, 82, 1.45, 70, 2.3, 0]), 5, -18, akf(t, [1.08, 0, 1.24, 8, 1.6, 0]), 0], "k-rider": [akf(t, [0.4, 0, 0.9, -7, 1.08, -9, 1.24, 20, 1.6, 6, 2.3, 0]), -4, -4], "k-hat": [-6 * g + s * 2 * g, 0, -42], "k-flag": [-13 * g + s * 5 * g, -30, 8],
      },
    };
  },
  fx: function (c, t, S) {
    var P = this.at(t), x = ARA + P.x, i, u;
    for (i = 0; i < 9; i++) apuff(c, t, 0.6 + i * 0.1, ARA + akf(0.6 + i * 0.1, [0.45, 0, 0.6, -10, 1.2, 178, 1.6, 372]) - 30, ARG, 4, 14, "#cdbfa4", 0.45);
    if (t > 0.75 && t < 1.55) for (i = 0; i < 6; i++) { var y = ARG - 14 - i * 19, L = 30 + KIT.rnd(i) * 44; c.globalAlpha = 0.6; KIT.trail(c, [[x - 66 - L, y], [x - 66 - KIT.rnd(i + 4) * 16, y]], "#fff", 2.2); }
    c.globalAlpha = 1;
    /* the cut: a crescent from above */
    u = KIT.seg(t, 1.1, 1.52);
    if (u > 0 && u < 1) {
      var a1 = -2.2 + 3.1 * Math.min(1, u * 2.6), a0 = Math.max(-2.2, a1 - 2.3);
      c.globalAlpha = 1 - KIT.seg(u, 0.4, 1);
      eoval(c, S.x - 22, S.y - 4, 54, 50, "#ffd25a", 9, a0, a1);
      eoval(c, S.x - 22, S.y - 4, 54, 50, "#fff", 4, a0 + 0.2, a1);
      c.globalAlpha = 1;
    }
    KIT.flash(c, t, 1.2, S.x, S.y, S.miss ? 30 : 54, "#ffe9a0", 0.3);
    KIT.burst(c, t, 1.2, S.x, S.y, ["#ffd25a", "#fff", "#fff3b0"], S.miss ? 8 : 16, 58, 0.5, 3.4);
    for (i = 0; i < 4; i++) apuff(c, t, 1.85 + i * 0.12, ARA - 90 + i * 24, ARG, 4, 13, "#cdbfa4", 0.45);
  },
};
DEFN.raider = { n: "ducks low in the saddle and hangs on the side of its horse", at: function (u) { return { x: -8 * u, y: 3 * u, k: { "k-rider": [-62 * u, -4, 0, -10 * u, 12 * u], "k-hat": [14 * u, 0, -42], "k-flag": [-34 * u, -30, 8], "k-l2": [-26 * u, 12, 12], "k-l4": [-30 * u, 20, 10] } }; } };
DIE.raider = {
  n: "goes down with its stumbling horse, and its hat sails away", t: 1.5,
  at: function (v) {
    var st = KIT.ez(KIT.seg(v, 0, 0.35)), f = KIT.ez(KIT.seg(v, 0.2, 0.62)), u = KIT.seg(v, 0.12, 0.62), h = [22 * st - 14 * f, 4, 34, 0, 20 * f], w = KIT.seg(v, 0.08, 1.15), fl = KIT.seg(v, 0.1, 0.55);
    return { o: afade(v, 1.25, 1.5), k: {
      "k-horse": h, "k-saddle": h, "k-l2": [-88 * st, 12, 12], "k-l4": [-78 * st, 20, 10], "k-l1": [82 * f, -26, 12], "k-l3": [74 * f, -18, 14],
      "k-rider": [150 * KIT.ez(u) - 58 * KIT.seg(v, 0.55, 0.75), -4, -18, 52 * u, 30 * KIT.ez(KIT.seg(v, 0.25, 0.62)) + atoss(v, 0.12, 0.5, 20)],
      "k-hat": [-150 * w + 30 * Math.sin(v * 9), 0, -46, 34 * w * w - 46 * Math.sin(w * 3.1), 30 * w], "k-sword": [70 * u, 5, -18], "k-flag": [-6 * Math.sin(v * 20) * (1 - fl) + 4 * Math.sin(v * 34) * abump(v, 0.55, 0.57, 0.6, 0.9), -30, 8, -22 * fl, 34 * fl + atoss(v, 0.1, 0.45, 26)] } };
  },
  fx: function (c, v, z) { apuff(c, v, 0.22, ART - 26, ARG, 7, 22 * z, DUST, 0.5); apuff(c, v, 0.55, ART + 8, ARG, 12, 38 * z, DUST, 0.65); apuff(c, v, 0.6, ART - 58, ARG, 6, 18 * z, DUST, 0.5); },
};
MOVE.raider = {
  n: "races off at full gallop with its cutlass in the air",
  at: function (m) {
    var a = m.t * 26, s = Math.sin(a), q = Math.sin(a + 0.7);
    return { y: -Math.max(0, Math.sin(a - 0.6)) * 13 * m.g, r: -14 * m.o + 7 * Math.sin(a + 1.4) * m.g - 11 * m.b, x: 5 * m.b, k: { "k-l1": [q * 48 * m.g - 14 * m.b, -26, 12], "k-l3": [s * 48 * m.g - 14 * m.b, -18, 14], "k-l2": [-s * 48 * m.g - 40 * m.o - 20 * m.b, 12, 12], "k-l4": [-q * 48 * m.g - 50 * m.o - 20 * m.b, 20, 10], "k-rider": [10 * m.g + 4 * s * m.g - 12 * m.b, -4, -4], "k-sword": [-22 * m.g + 24 * Math.sin(a * 0.5) * m.g, 5, -18], "k-flag": [-17 * m.g + 5 * s * m.g + 9 * m.b, -30, 8], "k-hat": [-6 * m.g, 0, -42] } };
  },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.05, 0.55, function (u, i) { mvPuff(c, u, (KIT.rnd(i) - 0.5) * 38, -2 - KIT.rnd(i + 7) * 6, 11, DUST, 0.6); });
    mvTrail(c, m, at, 0.07, 0.24, function (u, i) { var y = -14 - KIT.rnd(i + 2) * 62; c.globalAlpha = 0.7 * (1 - u); KIT.trail(c, [[-24, y], [24, y]], "#fff", 2.6); });
    mvStop(c, m, 13, 42, DUST);
  },
};

/* ---------- The Infiltrator ---------- */
ATK.infiltrator = {
  n: "vanishes, shoots out of nowhere and stabs from behind", hit: 1.55, pre: [1.02], over: 2, end: 2.8,
  at: function (t) {
    var b = t > 1.2 && t < 2.02, away = t > 0.76 && t < 2.3, bolt = away ? 0.001 : Math.max(0.001, KIT.ez(KIT.seg(t, 2.3, 2.6)) || (t < 1 ? 1 : 0.001));
    if (b) return { x: ART - ARA + 48 - 7 * abump(t, 1.42, 1.55, 1.7, 1.85), sx: -1, y: -12 * (1 - KIT.seg(t, 1.24, 1.45)), r: akf(t, [1.24, -10, 1.45, -8, 1.55, 12, 1.8, 8]), o: akf(t, [1.24, 0, 1.36, 1, 1.86, 1, 2.0, 0]), k: { "k-dag": [akf(t, [1.24, 10, 1.44, -16, 1.55, 128, 1.68, 120, 1.9, 100]), -13, -4, akf(t, [1.44, 0, 1.55, 12]), 0], "k-bow": [30, 13, -6], "k-bolt": [0, 0, 0, 0, 0, 0.001], "k-cape": [-12, 0, -10], "k-tr": [0, 0, 0, 0, 0, 1, 1, 0] } };
    return { o: t < 1.2 ? akf(t, [0.12, 1, 0.42, 0.14, 0.72, 0.14, 0.78, 0.4, 0.95, 0.1, 1.15, 0]) : akf(t, [2.08, 0, 2.4, 1]), y: 4 * abump(t, 0.08, 0.35, 0.9, 1.1), sy: 1 - 0.07 * abump(t, 0.08, 0.35, 0.9, 1.1), x: -8 * abump(t, 0.75, 0.8, 0.86, 1.05), k: { "k-bow": [akf(t, [0.35, 0, 0.6, 13, 0.76, 13, 0.8, -6, 1.05, 0]), 13, -6, -4 * abump(t, 0.75, 0.79, 0.84, 1), 0], "k-bolt": [0, 0, 0, 0, 0, bolt] } };
  },
  fx: function (c, t, S) {
    var i, u = KIT.seg(t, 0.76, 1.02);
    for (i = 0; i < 12; i++) {
      /* green glints where it fades out and in */
      [[0.2, ARA], [1.22, ART + 54], [1.9, ART + 54], [2.15, ARA]].forEach(function (g) {
        var v = (t - g[0] - KIT.rnd(i) * 0.16) / 0.34;
        if (v <= 0 || v >= 1) return;
        c.globalAlpha = 1 - v;
        estar(c, g[1] + (KIT.rnd(i + 20) - 0.5) * 74, ARG - 6 - KIT.rnd(i + 40) * 96, 6 * Math.sin(v * 3.14) + 1, i % 3 ? "#6dff9a" : "#e9fff0");
      });
    }
    c.globalAlpha = 1;
    if (u > 0 && u < 1) {
      var x0 = ARA + 84, y0 = ARG - 58, x = x0 + (S.x - 8 - x0) * u, y = y0 + (S.y - y0) * u;
      c.globalAlpha = 0.55; KIT.trail(c, [[Math.max(x0, x - 70), y0 + (S.y - y0) * Math.max(0, u - 0.5)], [x, y]], "#6dff9a", 4); c.globalAlpha = 1;
      earrow(c, x, y, Math.atan2(S.y - y0, S.x - x0));
    }
    if (t > 1.02 && t < 1.7 && !S.miss) earrow(c, S.x - 8, S.y, 0.1, afade(t, 1.5, 1.7));
    if (S.miss && t > 1.02 && t < 1.4) earrow(c, S.x - 10 - (t - 1.02) * 90, S.y - 60 * (t - 1.02) + 420 * (t - 1.02) * (t - 1.02), -2 - (t - 1.02) * 14);
    KIT.spark(c, t, 1.02, S.x - 6, S.y, 8, "#d8ffe4");
    KIT.slash(c, t, 1.5, ART + 14, S.y - 8, "#fff", 2.5, 86, 0.3);
    KIT.slash(c, t, 1.53, ART + 10, S.y - 2, "#6dff9a", 2.5, 70, 0.32);
    KIT.burst(c, t, 1.55, ART + 8, S.y, ["#6dff9a", "#fff"], S.miss ? 7 : 15, 52, 0.45, 3.2);
    if (!S.miss) KIT.flash(c, t, 1.55, ART + 6, S.y, 50, "#b9ffd0", 0.3);
  },
};
DEFN.infiltrator = { n: "is gone before the blow lands", away: 1, at: function (u, t) { return { x: -10 * u, o: 1 - 0.9 * u, y: 3 * u, k: { "k-tr": [0, 0, 0, 0, 0, 1 + 0.5 * u] } }; }, fx: function (c, u, t, h) { for (var i = 0; i < 9; i++) { var v = (t - h + 0.28 - KIT.rnd(i) * 0.2) / 0.36; if (v > 0 && v < 1) { c.globalAlpha = 1 - v; estar(c, ART + (KIT.rnd(i + 20) - 0.5) * 80, ARG - 6 - KIT.rnd(i + 40) * 96, 6 * Math.sin(v * 3.14) + 1, "#6dff9a"); } } c.globalAlpha = 1; } };
DIE.infiltrator = {
  n: "is not there any more, only its cloak drops to the ground and three eyes go out", t: 1.5,
  at: function (v) { var u = KIT.seg(v, 0.18, 0.7); return { sy: 1 - 0.8 * u * u, sx: 1 + 0.22 * u, r: 5 * Math.sin(v * 12) * (1 - u), o: afade(v, 1.2, 1.5), k: { "k-rest": [0, 0, 0, 0, 0, 1, 1, afade(v, 0.05, 0.4)], "k-tr": [0, 0, 0, 0, 0, 1, 1, afade(v, 0.2, 0.6)], "k-cape": [6 * Math.sin(v * 14) * (1 - u), 0, 30, 10 * u, 0, 1 + 0.25 * u] } }; },
  fx: function (c, v, z) {
    var a = afade(v, 0.95, 1.05), k = v > 0.72 && v < 0.8 ? 0.1 : 1;
    if (v > 0.12 && a > 0) [[-5.4, -24, 3.7], [5.4, -24, 3.7], [0, -32.6, 2.9]].forEach(function (e) {
      var q = eq(e[0], e[1], z);
      c.globalAlpha = a; KIT.flash(c, 0.2, 0, q[0], q[1], 11 * z, "#6dff9a", 1); c.globalAlpha = a;
      eoval(c, q[0], q[1], e[2] * z, e[2] * z * k * a, "#6dff9a"); eoval(c, q[0], q[1], e[2] * z * 0.45, e[2] * z * 0.45 * k * a, "#f2fff6");
    });
    c.globalAlpha = 1;
    apuff(c, v, 0.6, ART, ARG, 9, 30 * z, "#6d7284", 0.55);
  },
};
MOVE.infiltrator = {
  n: "goes half unseen and leaves only glowing footprints",
  at: function (m) {
    var s = Math.sin(m.t * 25) * m.g;
    return { y: 3 * m.g, sy: 1 - 0.09 * m.g - 0.05 * m.b, r: 14 * m.g - 4 * m.b, o: 1 - 0.68 * m.g, k: { "k-ll": [s * 38, -7, 20], "k-lr": [-s * 38, 8, 20], "k-cape": [12 * m.g + 5 * Math.sin(m.t * 19) * m.g, 0, -10], "k-bow": [24 * m.g, 13, -6], "k-dag": [-30 * m.g, -13, -4], "k-tr": [0, 0, 0, 0, 0, 1, 1, 1 - m.g] } };
  },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.085, 1.5, function (u, i) {
      var y = i % 2 ? 6 : -6;
      c.globalAlpha = 0.35 * (1 - u); eoval(c, 0, y, 17, 9, "#6dff9a");
      c.globalAlpha = 1 - u * u; eoval(c, 0, y, 10, 4.6, "#2f8a52"); eoval(c, 0, y, 8, 3.2, "#c6ffd8");
    });
  },
};

/* ---------- The Lich ---------- */
ATK.lich = {
  n: "raises hands of bone that drag the enemy into the ground", hit: 1.5, pre: [1.24], end: 3,
  hurt: function (v) { var u = akf(v, [0, 0, 0.12, 1, 0.55, 0.8, 0.95, 0]); return { y: 15 * u, sy: 1 - 0.13 * u, r: Math.sin(v * 34) * 5 * u }; },
  at: function (t) {
    var u = abump(t, 0.2, 0.75, 1.75, 2.4), w = Math.sin(t * 9) * u;
    return { y: -9 * u + w, r: akf(t, [0.2, 0, 0.75, -4, 1.2, 4, 2.3, 0]), k: { "k-staff": [akf(t, [0.2, 0, 0.75, -9, 1.15, 13, 1.8, 11, 2.4, 0]), 15, -3, 0, akf(t, [0.2, 0, 0.75, -15, 1.12, 5, 2.2, 0])], "k-hand": [akf(t, [0.2, 0, 0.75, -12, 1.12, 16, 1.7, 10, 2.4, 0]), -15, -3, 0, -7 * u], "k-halo": [Math.sin(t * 6) * 10 * u, 0, -30, 0, 0, 1 + 0.16 * u], "k-skull": [5 * w * 0.4, 0, -14, 0, -2 * u], "k-bones": [0, 46, 42, 0, 0, Math.max(0.001, 1 - u)] } };
  },
  fx: function (c, t, S) {
    var q = apt(this.at(t), "k-staff", 34, -40), g = abump(t, 0.3, 0.7, 1.1, 1.4), a = abump(t, 0.75, 1.1, 2, 2.6), i;
    if (g > 0) KIT.flash(c, 0.3, 0, q[0], q[1], 40 * g, "#a8ff5a", 1);
    if (t > 0.72 && t < 1.05) KIT.trail(c, [0, 1, 2, 3, 4, 5].map(function (i) { var u = KIT.cl((t - 0.72) / 0.33 - i * 0.06); return [ARA + 20 + (S.x - ARA - 20) * u, ARG + 2 + Math.sin(u * 14) * 3]; }), "#8ee04a", 5);
    if (a > 0) { c.globalAlpha = 0.5 * a; eoval(c, S.x, ARG + 1, 62 * a, 13 * a, "#4c8a22"); c.globalAlpha = 0.8 * a; eoval(c, S.x, ARG + 1, 44 * a, 8 * a, "#a8ff5a"); c.globalAlpha = 1; }
    for (i = 0; i < 7; i++) {
      var s = i < 3 ? -1 : i > 3 ? 1 : i % 2 ? 1 : -1, x = S.x + [-46, -30, -15, 4, 18, 33, 48][i], h = KIT.ez(KIT.seg(t, 0.98 + (i * 0.37 % 0.2), 1.3 + (i * 0.37 % 0.2))) * (1 - KIT.ez(KIT.seg(t, 1.75 + i * 0.03, 2.35 + i * 0.03)));
      ehand(c, x, ARG + 4 + (i % 2) * 4, h * (S.miss ? 0.62 : 1), [1, 1.35, 1.1, 1.5, 1.15, 1.35, 1][i], -s, KIT.seg(t, 1.36, 1.52), 1);
    }
    KIT.burst(c, t, 1.05, S.x, ARG, ["#5b4a36", "#8ee04a", "#3a2f22"], 12, 54, 0.55, 4);
    KIT.flash(c, t, 1.5, S.x, S.y, S.miss ? 34 : 60, "#b8ff5a", 0.45);
    KIT.burst(c, t, 1.5, S.x, S.y + 10, ["#8ee04a", "#dcffb0", "#f6f1e0"], S.miss ? 7 : 16, 54, 0.6, 3.6);
    if (!S.miss) KIT.ring(c, t, 1.5, S.x, ARG, 60, "#8ee04a", 0.6, 4);
  },
};
DEFN.lich = { n: "lets a wall of bone hands catch it", at: function (u) { return { x: -5 * u, k: { "k-staff": [-12 * u, 15, -3, 0, -8 * u], "k-halo": [12 * u, 0, -30, 0, 0, 1 + 0.12 * u], "k-hand": [14 * u, -15, -3, 0, -5 * u], "k-bones": [0, 46, 42, 0, 0, 1 - 0.999 * u] } }; }, fx: function (c, u, t, h, z) { for (var i = 0; i < 5; i++) ehand(c, ART - 78 + i * 13, ARG + 3 - (i % 2) * 5, u * [0.75, 1.15, 0.9, 1.25, 0.8][i], 1.5, i % 2 ? 1 : -1, 0, 1); } };
DIE.lich = {
  n: "falls to dust, and its skull rolls away", t: 1.6,
  at: function (v) {
    var u = KIT.seg(v, 0.25, 0.85), r = KIT.seg(v, 0.3, 1.3), f = KIT.seg(v, 0.3, 0.66);
    return { o: afade(v, 1.4, 1.65), k: { "k-halo": [40 * v, 0, -30, 0, 0, 1 + 0.5 * KIT.seg(v, 0.05, 0.3), 1, afade(v, 0.1, 0.3)], "k-rest": [Math.sin(v * 40) * 2 * (1 - u), 0, 42, 0, 34 * u * u, 1 - 0.35 * u, 1, afade(v, 0.35, 0.85)], "k-skull": [-430 * r, 0, -26, -50 * r, 58 * f * f + atoss(v, 0.66, 0.24, 9)], "k-staff": [-96 * KIT.ez(KIT.seg(v, 0.35, 0.8)), 34, 42, 0, -13 * KIT.seg(v, 0.35, 0.8)], "k-hand": [40 * u, -15, -3, 0, 40 * u, 1, 1, afade(v, 0.35, 0.7)], "k-bones": [0, 46, 42, 0, 0, Math.max(0.001, 1 - KIT.seg(v, 0.1, 0.4))] } };
  },
  fx: function (c, v, z) {
    var q = eq(0, -30, z), i;
    if (v > 0.12 && v < 0.6) { c.globalAlpha = 1 - KIT.seg(v, 0.12, 0.6); for (i = 0; i < 14; i++) { var a = i * 0.449, d = (30 + 70 * KIT.seg(v, 0.12, 0.6)) * z; KIT.trail(c, [[q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d], [q[0] + Math.cos(a) * (d + 9), q[1] + Math.sin(a) * (d + 9)]], "#8ee04a", 4); } c.globalAlpha = 1; }
    KIT.flash(c, v, 0.12, q[0], q[1], 60 * z, "#b8ff5a", 0.35);
    apuff(c, v, 0.35, ART, ARG - 36 * z, 12, 34 * z, "#cfc6ae", 0.85);
    apuff(c, v, 0.6, ART, ARG - 6, 12, 40 * z, "#b7ad94", 0.8);
    ebits(c, v, 0.36, ART, ARG - 40 * z, 7, 62 * z, 1.2, function () { eline(c, [[-7, 0], [7, 0]], "#f6f1e0", 3.4); eoval(c, -7, 0, 3, 3, "#f6f1e0"); eoval(c, 7, 0, 3, 3, "#f6f1e0"); });
  },
};
MOVE.lich = {
  n: "floats over the ground, and hands of bone reach up behind it",
  at: function (m) { var w = Math.sin(m.t * 12) * m.g; return { y: -11 * m.g + 3 * w, r: 8 * m.g - 5 * m.b, k: { "k-staff": [6 * m.g + 3 * w, 15, -3], "k-halo": [Math.sin(m.t * 8) * 9 * m.g, 0, -30, 0, 0, 1 + 0.12 * m.b], "k-hand": [-14 * m.g + 6 * w, -15, -3], "k-skull": [-4 * m.g + 7 * m.b, 0, -14], "k-bones": [0, 46, 42, 0, 0, Math.max(0.001, 1 - m.g)] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.05, 0.7, function (u, i) { c.globalAlpha = 0.5 * (1 - u); eoval(c, 0, 1, 24 * (1 - u * 0.4), 6, "#6fbf33"); });
    mvTrail(c, m, at, 0.13, 0.85, function (u, i) { ehand(c, (KIT.rnd(i) - 0.5) * 16, 4 + (i % 2) * 5, Math.sin(Math.min(1, u * 1.1) * 3.14), 0.95, m.f > 0 ? 1 : -1, 0.2, 1 - KIT.seg(u, 0.8, 1)); });
    mvStop(c, m, 8, 30, "#8ee04a");
  },
};

/* ---------- The Archmage ---------- */
var ACOL = [["#ff7a3a", "#ffe0a0"], ["#63c7ff", "#e6f8ff"], ["#7fdc6a", "#e6ffd8"], ["#c58bff", "#f1e2ff"]], AOP = [[-48, -30], [48, -30], [-46, 14], [50, 14]];
function amage(n, s, fx, hurt) {
  return {
    n: n, hit: 1.55, hurt: hurt,
    at: function (t) {
      var u = abump(t, 0.15, 0.7, 1.9, 2.4), k = { "k-ring": [t * 150 * u, 0, -14, 0, 0, 1 + 0.12 * u], "k-hat": [akf(t, [0.15, 0, 0.7, -6, 1.05, 8, 2.2, 0]), 0, -30], "k-book": [0, 0, 22, 0, -4 * u, 1 + 0.12 * u] }, i, w = 1 - KIT.seg(t, 0.95, 1.06) + KIT.ez(KIT.seg(t, 2.1, 2.45));
      for (i = 0; i < 4; i++) k["k-orb" + (i ? ":" + i : "")] = i === s ? [0, 0, 0, (38 - AOP[s][0]) * akf(t, [0.15, 0, 0.7, 1, 1.06, 1, 1.5, 0]), (-68 - AOP[s][1]) * akf(t, [0.15, 0, 0.7, 1, 1.06, 1, 1.5, 0]), Math.max(0.001, w) * (1 + 0.9 * abump(t, 0.3, 0.75, 1, 1.06))] : [0, 0, 0, Math.cos(t * 5 + i) * 5 * u, Math.sin(t * 5 + i) * 7 * u, 1 - 0.3 * u];
      return { y: -10 * u + Math.sin(t * 6) * 2 * u, r: akf(t, [0.2, 0, 0.75, -5, 1.05, 7, 1.7, 4, 2.3, 0]), k: k };
    },
    fx: function (c, t, S) {
      var q = apt(this.at(Math.min(t, 1.02)), "", 38, -68), g = abump(t, 0.3, 0.75, 0.98, 1.1), i;
      if (g > 0) {
        KIT.flash(c, 0.3, 0, q[0], q[1], 38 * g, ACOL[s][0], 1);
        for (i = 0; i < 9; i++) { var a = i * 0.7 + t * 6, d = 38 * (1 - ((t * 1.6 + i / 9) % 1)); c.globalAlpha = g; eoval(c, q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d, 2.4, 2.4, ACOL[s][i % 2]); }
        c.globalAlpha = 1;
      }
      fx(c, t, S, q);
    },
  };
}
ATK.archmage = { vs: [
  amage("calls down a rain of fire (Evocation)", 0, function (c, t, S, q) {
    KIT.trail(c, [q, [q[0], q[1] - 160 * KIT.seg(t, 1, 1.16)]], "rgba(255,170,60," + abump(t, 0.99, 1.04, 1.1, 1.24) + ")", 8);
    for (var i = 0; i < 8; i++) {
      var t1 = [1.38, 1.46, 1.55, 1.62, 1.69, 1.76, 1.84, 1.92][i], u = KIT.seg(t, t1 - 0.36, t1), x1 = S.x + [-34, 26, 0, -20, 38, 12, -42, 4][i], y1 = i === 2 ? S.y : ARG - 4 - KIT.rnd(i) * 40, x0 = x1 - 110, y0 = -26, k, ps = [];
      if (u > 0 && u < 1) {
        for (k = 6; k >= 0; k--) { var w = Math.max(0, u - k * 0.055); ps.push([x0 + (x1 - x0) * w, y0 + (y1 - y0) * w]); }
        c.globalAlpha = 0.5; KIT.trail(c, ps, "#ff4a1a", 15); c.globalAlpha = 0.85; KIT.trail(c, ps.slice(3), "#ffb03a", 8); c.globalAlpha = 1;
        KIT.orb(c, ps[6][0], ps[6][1], 8, "#ff8a1e");
      }
      if (i === 2) eboom(c, t, t1, x1, y1, S.miss ? 26 : 48); else { apuff(c, t, t1, x1, y1, 5, 15, i % 2 ? "#ff8a1e" : "#ffc23a", 0.4); KIT.burst(c, t, t1, x1, y1, FIRE, 6, 32, 0.4, 3); }
    }
  }),
  amage("locks the enemy in a barrier and crushes it (Abjuration)", 1, function (c, t, S, q) {
    var u = KIT.seg(t, 1.02, 1.16), a = abump(t, 1.05, 1.2, 1.55, 1.62), r = akf(t, [1.1, 78, 1.3, 70, 1.38, 72, 1.55, S.miss ? 50 : 27]), y = S.miss ? S.y : ARG - 44, i;
    if (u > 0 && u < 1) KIT.orb(c, q[0] + (S.x - q[0]) * u, q[1] + (y - q[1]) * u, 9, "#63c7ff");
    if (a > 0) {
      c.globalAlpha = 0.3 * a; eoval(c, S.x, y, r, r * 0.96, "#63c7ff"); c.globalAlpha = a;
      eoval(c, S.x, y, r, r * 0.96, "#e6f8ff", 4.4); eoval(c, S.x, y, r - 5, (r - 5) * 0.96, "#63c7ff", 2.4);
      /* six-sided plates on it */
      for (i = 0; i < 7; i++) { var an = i * 1.047 + 0.5, d = i ? r * 0.58 : 0, p = [], j; for (j = 0; j <= 6; j++) p.push([S.x + Math.cos(an) * d + Math.cos(j * 1.047) * r * 0.27, y + Math.sin(an) * d + Math.sin(j * 1.047) * r * 0.27]); KIT.trail(c, p, "rgba(230,248,255,.75)", 1.8); }
      c.globalAlpha = 1;
    }
    var v = KIT.seg(t, 1.55, 2.05);
    if (v > 0 && v < 1) for (i = 0; i < 13; i++) { var b = i * 0.483, e = 24 + 62 * v; c.save(); c.globalAlpha = 1 - v; c.translate(S.x + Math.cos(b) * e, y + Math.sin(b) * e * 0.9 + v * v * 26); c.rotate(b + v * 6); c.fillStyle = i % 2 ? "#bfe8ff" : "#63c7ff"; c.beginPath(); c.moveTo(-6, -5); c.lineTo(7, 0); c.lineTo(-4, 6); c.fill(); c.restore(); }
    c.globalAlpha = 1;
    KIT.flash(c, t, 1.55, S.x, y, S.miss ? 40 : 72, "#bfe8ff", 0.35);
    if (!S.miss) KIT.ring(c, t, 1.55, S.x, ARG, 62, "#bfe8ff", 0.5, 4);
  }, function (v) { var u = akf(v, [0, 1, 0.12, 1, 0.55, 0]); return { sx: 1 - 0.28 * u, sy: 1 + 0.1 * u, r: Math.sin(v * 40) * 3 * u }; }),
  amage("wraps the enemy in a storm of wind and lightning (Enchantment)", 2, function (c, t, S, q) {
    var u = KIT.seg(t, 1.02, 1.18), a = abump(t, 1.08, 1.3, 2, 2.4), i;
    if (u > 0 && u < 1) KIT.orb(c, q[0] + (S.x - q[0]) * u, q[1] + (S.y - q[1]) * u, 9, "#7fdc6a");
    if (a > 0) {
      for (i = 0; i < 7; i++) { var y = ARG - 4 - i * 15, r = (22 + i * 5.5) * (0.6 + 0.4 * a), p = t * 13 + i * 1.3; c.globalAlpha = 0.85 * a; eoval(c, S.x + Math.sin(t * 9 + i) * 3, y, r, r * 0.24, i % 2 ? "#d8f8ff" : "#a9f090", 3.4, p, p + 2.4); }
      for (i = 0; i < 11; i++) { var w = t * 8 + i * 2.1, h = ((t * 0.9 + KIT.rnd(i)) % 1); c.save(); c.globalAlpha = a * (1 - h * 0.6); c.translate(S.x + Math.cos(w) * (24 + 32 * h), ARG - 6 - 96 * h + Math.sin(w) * 6); c.rotate(w * 1.7); eoval(c, 0, 0, 6, 2.8, i % 2 ? "#5fae48" : "#a9e08a"); c.restore(); }
      c.globalAlpha = 1;
    }
    [[1.55, 0], [1.74, 26], [1.9, -20]].forEach(function (b, j) {
      if (t > b[0] - 0.03 && t < b[0] + 0.13) abolt(c, S.x + b[1] * 1.6, -4, S.x + b[1] * 0.3, S.y, Math.floor(t * 26) + j * 9, 3.6);
      KIT.flash(c, t, b[0], S.x, S.y, S.miss ? 34 : 56, "#d6ffcf", 0.3);
      KIT.burst(c, t, b[0], S.x, S.y, ["#d6ffcf", "#fff", "#7fdc6a"], 8, 46, 0.45, 2.8);
    });
  }, function (v) { var u = akf(v, [0, 0, 0.1, 1, 0.55, 0.6, 0.85, 0]); return { y: -13 * u, r: Math.sin(v * 16) * 11 * u }; }),
  amage("draws a sign in the stars, and rays of starlight strike (Divination)", 3, function (c, t, S, q) {
    var a = abump(t, 1.02, 1.2, 1.95, 2.4), P = [[-62, 20], [-26, 9], [8, 24], [40, 10], [70, 25]].map(function (p) { return [S.x + p[0] - 8, p[1]]; }), i;
    if (t > 1 && t < 1.2) KIT.trail(c, [q, [q[0] + (P[0][0] - q[0]) * KIT.seg(t, 1, 1.1), q[1] + (P[0][1] - q[1]) * KIT.seg(t, 1, 1.1)]], "#e2c8ff", 5 * (1 - KIT.seg(t, 1.1, 1.2)));
    if (a > 0) {
      var n = 1 + KIT.seg(t, 1.06, 1.34) * 4, L = P.slice(0, Math.floor(n)), f = n % 1;
      if (n < 5) L.push([P[L.length - 1][0] + (P[L.length][0] - P[L.length - 1][0]) * f, P[L.length - 1][1] + (P[L.length][1] - P[L.length - 1][1]) * f]);
      c.globalAlpha = a; KIT.trail(c, L, "rgba(226,200,255,.8)", 2.4);
      P.forEach(function (p, i) { if (n >= i + 1) { estar(c, p[0], p[1], 10 + 3 * Math.sin(t * 14 + i), "#c58bff"); estar(c, p[0], p[1], 6, "#fff"); } });
      c.globalAlpha = 1;
    }
    [[1.55, 2], [1.66, 0], [1.76, 4], [1.86, 1], [1.95, 3]].forEach(function (b) {
      var u = (t - b[0] + 0.04) / 0.3, p = P[b[1]];
      if (u > 0 && u < 1) { c.globalAlpha = 1 - u; KIT.trail(c, [p, [S.x, S.y]], "#c58bff", 13 * (1 - u) + 2); KIT.trail(c, [p, [S.x, S.y]], "#fff", 5 * (1 - u) + 1); c.globalAlpha = 1; }
      KIT.flash(c, t, b[0], S.x, S.y, S.miss ? 28 : 46, "#e2c8ff", 0.26);
      KIT.burst(c, t, b[0], S.x, S.y, ["#e2c8ff", "#fff", "#c58bff"], 6, 48, 0.45, 3);
    });
  }),
] };
DEFN.archmage = {
  n: "holds it off with a shield of four colours",
  at: function (u) { var k = { "k-ring": [90 * u, 0, -14, 0, 0, 1 + 0.1 * u], "k-book": [0, 0, 22, 0, -5 * u] }; AOP.forEach(function (p, i) { k["k-orb" + (i ? ":" + i : "")] = [0, 0, 0, (62 - p[0]) * u, ([-52, -24, 4, 30][[0, 1, 2, 3][i]] - p[1]) * u, 1 + 0.15 * u]; }); return { x: -4 * u, y: -4 * u, k: k }; },
  fx: function (c, u, t, h, z) {
    if (u <= 0) return;
    for (var i = 0; i < 4; i++) { c.globalAlpha = 0.85 * u; eoval(c, ART - 8, ARG - 46, (70 - i * 3) * u, 78 * u, ACOL[i][0], 3, 3.14 - 1.0 + i * 0.5, 3.14 - 1.0 + (i + 1) * 0.5); }
    c.globalAlpha = 0.18 * u; eoval(c, ART - 8, ARG - 46, 66 * u, 74 * u, "#e6f8ff"); c.globalAlpha = 1;
  },
};
DIE.archmage = {
  n: "is pulled into its own book, and the book claps shut", t: 1.6,
  at: function (v) {
    var u = KIT.seg(v, 0.5, 0.88), k = { "k-ring": [300 * v, 0, -14, 0, 0, Math.max(0.001, 1 - KIT.seg(v, 0.35, 0.7))], "k-rest": [340 * u * u, 0, 22, 0, 0, Math.max(0.001, 1 - u * u), 1, afade(v, 0.8, 0.88)] }, i;
    for (i = 0; i < 4; i++) k["k-orb" + (i ? ":" + i : "")] = [0, 0, 0, 0, 0, v < 0.08 + i * 0.12 ? 1 + 0.4 * KIT.seg(v, i * 0.12 - 0.05, 0.08 + i * 0.12) : 0.001];
    return { y: -8 * abump(v, 0.05, 0.3, 0.5, 0.8), k: k };
  },
  fx: function (c, v, z) {
    var i, q, y;
    for (i = 0; i < 4; i++) { q = eq(AOP[i][0], AOP[i][1], z); KIT.flash(c, v, 0.08 + i * 0.12, q[0], q[1], 32, ACOL[i][0], 0.3); KIT.burst(c, v, 0.08 + i * 0.12, q[0], q[1], ACOL[i], 10, 40, 0.5, 3.4); }
    q = eq(0, 22, z);
    if (v > 0.45 && v < 0.92) for (i = 0; i < 12; i++) { var w = 1 - ((v * 2.6 + i / 12) % 1), a = i * 0.9 + v * 9; c.globalAlpha = 1 - w * 0.6; eoval(c, q[0] + Math.cos(a) * 62 * w, q[1] + Math.sin(a) * 50 * w, 2.8, 2.8, ACOL[i % 4][0]); }
    if (v > 0.8) {
      var f = KIT.seg(v, 0.88, 1.1); y = q[1] + (ARG - 5 - q[1]) * f * f + atoss(v, 1.1, 0.2, 4);
      c.save(); c.globalAlpha = afade(v, 1.4, 1.62); c.translate(q[0], y); c.rotate(0.5 * (1 - f)); c.scale(z, z);
      c.lineJoin = "round"; c.lineWidth = 2.4; c.strokeStyle = BA.o; c.fillStyle = "#fff6e0"; c.beginPath(); c.rect(-15, -5, 31, 9); c.fill(); c.stroke();
      c.fillStyle = "#3a5fa8"; c.beginPath(); c.rect(-18, -9, 36, 5); c.rect(-18, 3, 36, 5); c.fill(); c.stroke(); c.fillStyle = "#edbf45"; c.fillRect(-3, -9, 6, 17); c.strokeRect(-3, -9, 6, 17); c.restore();
      KIT.flash(c, v, 0.86, q[0], q[1], 46, "#fff3b8", 0.3); apuff(c, v, 1.08, ART, ARG, 7, 24, DUST, 0.45);
    }
    c.globalAlpha = 1;
  },
};
MOVE.archmage = {
  n: "floats on a ring of light while its four orbs circle around it",
  at: function (m) {
    var k = { "k-ring": [m.d * 0.7, 0, -14, 0, 0, 1 + 0.08 * m.b], "k-hat": [-6 * m.g + 5 * m.b, 0, -30] }, i, a;
    /* the orbs go round in a flat ring */
    for (i = 0; i < 4; i++) { a = m.t * 7 + i * 1.571; k["k-orb" + (i ? ":" + i : "")] = [0, 0, 0, (Math.cos(a) * 54 - AOP[i][0]) * m.h, (Math.sin(a) * 24 - 10 - AOP[i][1]) * m.h, 1 + 0.15 * Math.sin(a) * m.h]; }
    return { y: -13 * m.g + 3 * Math.sin(m.t * 10) * m.g, r: 7 * m.g - 4 * m.b, k: k };
  },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.028, 0.6, function (u, i) { c.globalAlpha = 1 - u; var x = (KIT.rnd(i) - 0.5) * 60, y = -2 - KIT.rnd(i + 5) * 22; eoval(c, x, y, 6 * (1 - u), 6 * (1 - u), ACOL[i % 4][0]); eoval(c, x, y, 2.8 * (1 - u), 2.8 * (1 - u), "#fff"); });
    if (m.g + m.b > 0) { c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); for (var i = 0; i < 4; i++) { var a = m.t * 11 + i * 1.571; c.globalAlpha = 0.9 * Math.max(m.g, m.b); eoval(c, 0, 0, 42 + 16 * m.b, 11 + 4 * m.b, ACOL[i][0], 4, a, a + 1.3); } c.restore(); }
  },
};

/* ---------- The Airship ---------- */
ATK.airship = {
  n: "climbs, flies over the enemy and drops its bombs", hit: 1.52, pre: [1.4], over: 2, end: 3,
  at: function (t) {
    var out = t < 1.85, s = out ? akf(t, [0.1, 1, 0.65, 0.52]) : akf(t, [1.95, 0.6, 2.75, 1]), w = Math.sin(t * 5);
    return { x: out ? akf(t, [0.35, 0, 0.6, -12, 1.8, 405]) : akf(t, [1.9, -170, 2.75, 0]), y: out ? akf(t, [0.1, 0, 0.7, -88]) + w * 2 : akf(t, [1.95, -78, 2.75, 0]), sx: s, sy: s, r: akf(t, [0.1, 0, 0.4, -9, 0.75, 4, 1.8, 2, 2.75, 0]), k: { "k-prop": [t * 1100 * (t < 2.75 ? 1 : 0), 0, 0], "k-hull": [w * 3, 0, -10] } };
  },
  fx: function (c, t, S) {
    for (var i = 0; i < 4; i++) {
      var t0 = 0.95 + i * 0.115, t1 = t0 + 0.34, P = this.at(t0), x0 = ARA + P.x, u = KIT.seg(t, t0, t1), x1 = i === 2 ? S.x : x0 + 14, y1 = i === 2 ? S.y - 8 : ARG - 2;
      if (S.miss && i > 2) continue;
      if (u > 0 && u < 1) { var y = 66 + (y1 - 66) * u * u; c.globalAlpha = 0.2 * u; eoval(c, x1, ARG + 2, 12, 3.6, "#000"); c.globalAlpha = 1; eball(c, x0 + (x1 - x0) * u, y, 7.4); KIT.trail(c, [[x0 + (x1 - x0) * u - 5, y - 8], [x0 + (x1 - x0) * u + 5, y - 8]], "#8b97a6", 3); }
      eboom(c, t, t1, x1, y1, i === 2 ? (S.miss ? 26 : 46) : 26);
    }
    if (!S.miss) { KIT.ring(c, t, 1.52, S.x, ARG, 60, "#ffd27a", 0.5, 4); ecrack(c, t, 1.52, ART, 46); }
  },
};
DEFN.airship = { n: "climbs out of reach", away: 1, at: function (u) { return { y: -34 * u, x: -14 * u, r: -8 * u, sx: 1 - 0.18 * u, sy: 1 - 0.18 * u, k: { "k-prop": [700 * u, 0, 0] } }; }, fx: function (c, u) { c.globalAlpha = 0.25 * u; eoval(c, ART + 12, ARG, 40, 7, "#000"); c.globalAlpha = 1; } };
DIE.airship = {
  n: "crashes in flames while its balloon shoots off, hissing", t: 1.6,
  at: function (v) {
    var u = KIT.seg(v, 0.18, 0.95), f = KIT.seg(v, 0.2, 0.55), h = [34 * KIT.ez(f), 0, 34, -4 * f, 6 * f - 12 * abump(v, 0.08, 0.2, 0.22, 0.4) + atoss(v, 0.55, 0.25, 7), 1, 1, afade(v, 1.25, 1.55)];
    return { r: 5 * Math.sin(v * 38) * afade(v, 0.05, 0.25), k: { "k-bal": [-28 * Math.sin(v * 15) * KIT.seg(v, 0.18, 0.35) - 40 * u, 0, -40, 70 * Math.sin(v * 9) * u - 110 * u * u, -120 * u * u + 22 * Math.sin(v * 17) * u, 1 - 0.75 * u, 1, afade(v, 0.8, 0.95)], "k-ropes": [0, 0, 14, 0, 0, 1, 1, afade(v, 0.14, 0.24)], "k-hull": h, "k-prop": [v < 0.55 ? v * 900 : 495 + 40 * Math.sin(v * 30) * afade(v, 0.55, 0.9), 0, 0] } };
  },
  fx: function (c, v, z) {
    var i, a;
    KIT.flash(c, v, 0.08, ART, ARG - 86 * z, 52, "#fff", 0.25);
    ebits(c, v, 0.1, ART, ARG - 90 * z, 6, 74, 1.1, function (i) { c.fillStyle = i % 2 ? "#f6efdc" : "#d8574d"; c.fillRect(-7, -4, 14, 8); });
    eboom(c, v, 0.52, ART + 4, ARG - 12, 44);
    a = abump(v, 0.55, 0.7, 1.15, 1.45);
    if (a > 0) for (i = 0; i < 16; i++) { var p = (v * 1.9 + KIT.rnd(i)) % 1; c.globalAlpha = a * (1 - p); eoval(c, ART + (KIT.rnd(i + 5) - 0.5) * 78 * z, ARG - 8 - p * 48, 8 * (1 - p) + 2, 9 * (1 - p) + 2, p < 0.3 ? "#ffe08a" : FIRE[i % 3]); }
    c.globalAlpha = 1;
    ebits(c, v, 0.54, ART, ARG - 16, 7, 70, 0.95, function (i) { eline(c, [[-8, 0], [8, 0]], i % 2 ? "#a4703f" : "#74492a", 4); });
  },
};
MOVE.airship = {
  n: "lifts off, sails over the land and comes down softly",
  at: function (m) { var w = Math.sin(m.t * 6); return { y: -26 * m.h + 3 * w * m.h, r: 6 * m.g + 2.5 * w * m.g - 7 * m.b - 5 * m.o, k: { "k-prop": [m.t * 1000 * Math.min(1, m.h + m.g), 0, 0], "k-hull": [-5 * m.g + 3 * Math.sin(m.t * 6 - 0.8) * m.g + 8 * m.b, 0, -10], "k-ropes": [-2 * m.g, 0, -14] } }; },
  fx: function (c, m, at) {
    c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); c.globalAlpha = 0.34 * m.h; eoval(c, 0, 4, 46, 9, "#0a0a14"); c.restore();
    mvTrail(c, m, at, 0.06, 0.8, function (u, i) { mvPuff(c, u, -48 * m.f + (KIT.rnd(i) - 0.5) * 12, -44 + (KIT.rnd(i + 4) - 0.5) * 14, 8, "#eef2f6", 0.5); });
    mvStop(c, m, 10, 40, DUST);
  },
};

/* ---------- The Maelstrom ---------- */
ATK.maelstrom = {
  n: "sucks the enemy in, whirls it around and strikes it with lightning from its eye", hit: 1.72, sea: 1, end: 3.1,
  grab: function (t, miss) {
    if (miss) return { x: 16 * abump(t, 0.7, 1.1, 1.3, 1.5), r: 7 * abump(t, 0.7, 1.1, 1.3, 1.5) };
    var u = akf(t, [0.6, 0, 1.12, 1, 1.4, 1, 1.68, 0]), s = Math.cos(KIT.ez(KIT.seg(t, 0.75, 1.68)) * 18.85);
    return { x: 98 * u, y: -44 * u, r: 16 * u, sx: Math.abs(s) < 0.12 ? 0.12 : s };
  },
  at: function (t) {
    var u = abump(t, 0.15, 0.65, 1.45, 2.3), w = Math.sin(t * 24) * u, b = t > 1.66 && t < 2.5 ? Math.max(0.001, KIT.ez(KIT.seg(t, 2.2, 2.5))) : 1, k = { "k-fun": [w * 3, 0, 40, w * 3, 0, 1 + 0.05 * u], "k-pool": [0, 0, 38, 0, 0, 1 + 0.12 * u], "k-cloud": [Math.sin(t * 15) * 4 * u, 0, -40, 0, 0, 1 + 0.08 * u], "k-eye": [0, 0, -32, 6 * u, -2 * u, 1 + 0.16 * abump(t, 1.3, 1.65, 1.9, 2.3)], "k-iris": [0, 0, -32, 7 * u, 0, 1 + 0.25 * abump(t, 1.35, 1.66, 1.85, 2.2)] }, i;
    for (i = 0; i < 5; i++) k["k-bolt" + (i ? ":" + i : "")] = [Math.sin(t * 30 + i) * 9 * u, 0, 0, 0, 0, b * (1 + 0.25 * u)];
    return { x: w * 1.5, sx: 1 + 0.09 * u, y: -3 * u, k: k };
  },
  fx: function (c, t, S) {
    var a = abump(t, 0.35, 0.7, 1.35, 1.65), i, q = apt(this.at(t), "k-eye", 6, -32);
    if (a > 0) for (i = 0; i < 16; i++) {
      /* wind and spray run from the target into the funnel */
      var u = (t * 1.5 + KIT.rnd(i)) % 1, X = function (v) { return ART + 60 + (ARA + 44 - ART - 60) * v; }, h = 12 + KIT.rnd(i + 9) * 104, Y = function (v) { return ARG - h - (54 - h) * v * v + Math.sin(v * 7 + i) * 7; };
      c.globalAlpha = a * 0.75 * Math.sin(u * 3.14);
      KIT.trail(c, [X(u), X(Math.min(1, u + 0.07)), X(Math.min(1, u + 0.14))].map(function (x, j) { return [x, Y(Math.min(1, u + j * 0.07))]; }), i % 3 ? "#e6f6ff" : "#8ad0ff", 3);
    }
    c.globalAlpha = 1;
    if (t > 1.45 && t < 1.7) KIT.orb(c, q[0] + 8, q[1], 4 + 9 * KIT.seg(t, 1.45, 1.68), "#ffe04a");
    if (t > 1.68 && t < 2.02) { abolt(c, q[0] + 8, q[1], S.x, S.y, Math.floor(t * 24), 4.6, "#ffd83a"); abolt(c, q[0] + 8, q[1], S.x, S.y + 14, Math.floor(t * 24) + 50, 3); }
    [1.72, 1.88].forEach(function (h) { KIT.flash(c, t, h, S.x, S.y, S.miss ? 36 : 64, "#fff0a0", 0.35); KIT.burst(c, t, h, S.x, S.y, ["#ffe04a", "#fff", "#8ad0ff"], S.miss ? 7 : 14, 56, 0.5, 3); });
    if (!S.miss) for (i = 0; i < 2; i++) KIT.ring(c, t, 1.72 + i * 0.12, S.x, ARG, 60, "#bfe3ff", 0.55, 4);
  },
};
DEFN.maelstrom = { n: "spins faster and throws it off", at: function (u, t) { return { x: Math.sin(t * 46) * 2.4 * u, sx: 1 + 0.16 * u, k: { "k-fun": [Math.sin(t * 40) * 5 * u, 0, 40], "k-cloud": [Math.sin(t * 31) * 6 * u, 0, -40, 0, 0, 1 + 0.08 * u], "k-iris": [0, 0, -32, 6 * u, 0] } }; }, fx: function (c, u, t) { for (var i = 0; i < 6; i++) { var p = t * 17 + i * 1.1; c.globalAlpha = 0.85 * u; eoval(c, ART, ARG - 10 - i * 17, 34 + i * 7, 7 + i, i % 2 ? "#fff" : "#8ad0ff", 3.4, p, p + 2.2); } c.globalAlpha = 1; } };
DIE.maelstrom = {
  n: "runs out of wind, shuts its eye and collapses in one great splash", t: 1.6,
  at: function (v) {
    var u = KIT.seg(v, 0.35, 0.72), k = { "k-fun": [Math.sin(v * 22) * 9 * afade(v, 0.2, 0.7), 0, 40, 0, 30 * u * u, Math.max(0.05, 1 - 0.8 * u * u), 1, afade(v, 0.6, 0.76)], "k-cloud": [Math.sin(v * 15) * 6, 0, -40, 0, 58 * u * u, 1 - 0.45 * u, 1, afade(v, 0.62, 0.8)], "k-eye": [0, 0, -32, 0, 62 * u * u, 1 - 0.4 * u, 1, afade(v, 0.66, 0.78)], "k-iris": [0, 0, -32, 0, 0, Math.max(0.05, 1 - KIT.seg(v, 0.1, 0.45))], "k-pool": [0, 0, 38, 0, 0, 1 + 0.3 * KIT.seg(v, 0.6, 1.2), 1, afade(v, 1.1, 1.55)] }, i;
    for (i = 0; i < 5; i++) k["k-bolt" + (i ? ":" + i : "")] = [60 * KIT.seg(v, 0, 0.35), 0, 0, 0, 24 * KIT.seg(v, 0, 0.35), 1, 1, afade(v, 0.1, 0.35)];
    return { k: k };
  },
  fx: function (c, v, z) {
    var i, u = KIT.seg(v, 0.66, 1.3);
    if (u > 0 && u < 1) for (i = 0; i < 22; i++) { var a = -2.75 + (i / 21) * 2.36, s = (60 + 74 * KIT.rnd(i)) * z; c.globalAlpha = 1 - u * u; eoval(c, ART + Math.cos(a) * s * u, ARG - 4 + Math.sin(a) * s * 1.5 * u + 150 * u * u, 5 * (1 - u * 0.6), 6.5 * (1 - u * 0.6), i % 3 ? "#9fd4f5" : "#e2fbff"); }
    c.globalAlpha = 1;
    apuff(c, v, 0.62, ART, ARG - 30, 9, 36 * z, "#8fa6c4", 0.8);
    for (i = 0; i < 3; i++) KIT.ring(c, v, 0.68 + i * 0.14, ART, ARG, (76 - i * 14) * z, "#e2fbff", 0.65, 4 - i);
  },
};
MOVE.maelstrom = {
  n: "spins across the sea, flickers with lightning and tears up a wake", sea: 1,
  at: function (m) {
    var w = Math.sin(m.t * 26) * m.g, k = { "k-fun": [-10 * m.g + 3 * w + 7 * m.b, 0, 40], "k-cloud": [7 * m.g + 3 * Math.sin(m.t * 17) * m.g - 5 * m.b, 0, -40, 5 * m.g, 0], "k-eye": [0, 0, -32, 5 * m.g, 0], "k-iris": [0, 0, -32, 6 * m.g, 0], "k-pool": [0, 0, 38, 0, 0, 1 + 0.1 * Math.sin(m.t * 19) * m.g] }, i;
    for (i = 0; i < 5; i++) k["k-bolt" + (i ? ":" + i : "")] = [w * 9, 0, 0, 0, 0, 1 + 0.2 * m.g, 1, Math.sin(m.t * 31 + i * 1.9) > -0.2 || !m.g ? 1 : 0.15];
    return { y: -3 * m.g, sx: 1 + 0.05 * Math.sin(m.t * 22) * m.g, k: k };
  },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.05, 0.9, function (u, i) { c.globalAlpha = 0.85 * (1 - u); eoval(c, 0, 0, 30 + 32 * u, 8 + 9 * u, i % 2 ? FOAM : "#9fd4f5", 3 * (1 - u) + 0.8, i, i + 3.6); });
    mvTrail(c, m, at, 0.03, 0.55, function (u, i) { mvPuff(c, u, (KIT.rnd(i) - 0.5) * 60, (KIT.rnd(i + 2) - 0.5) * 12, 6, FOAM, 0.65); });
    if (m.b > 0) { c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); KIT.ring(c, m.t, m.T, 0, 2, 84, FOAM, 0.48, 4); c.restore(); }
  },
};

/* ---------- The Hydra: today's three breaths, out of its three mouths ---------- */
var HBR = [["#ff4a1a", "#ff8a1e", "#ffc23a", "#fff0b0"], ["#6ac0ff", "#bfe9ff", "#8ad0ff", "#fff"], ["#4fbf2a", "#8aff4a", "#2a8a1a", "#e2ffb0"]];
ATK.hydra = {
  n: "breathes fire, ice and poison out of its three mouths at once", hit: 1.32, end: 2.9,
  at: function (t) {
    var u = abump(t, 0.12, 0.6, 1.95, 2.6), b = abump(t, 0.88, 1, 1.85, 2.05), w = Math.sin(t * 10) * u, back = 1 - 2 * akf(t, [0.15, 0, 0.6, 1, 2.05, 1, 2.6, 0]), j = Math.sin(t * 44) * 1.2 * b;
    return { x: -10 * abump(t, 0.4, 0.82, 0.9, 1.05) + 8 * b + j, y: -5 * u, r: akf(t, [0.4, 0, 0.85, -7, 1, 5, 1.9, 4, 2.5, 0]), k: {
      "k-h0": [akf(t, [0.3, 0, 0.82, -20, 1, 8, 1.9, 5, 2.5, 0]) + 2.5 * w, 0, 2], "k-h1": [akf(t, [0.3, 0, 0.82, -14, 1, -3, 1.9, -5, 2.5, 0]) - 2.5 * w, -6, 6, 15 * u, -5 * u, 1, Math.abs(back) < 0.1 ? 0.1 : back], "k-h2": [akf(t, [0.3, 0, 0.82, -8, 1, 38, 1.9, 35, 2.5, 0]) + 2 * w, 6, 6, 5 * u, 3 * u],
      "k-jaw": [26 * b, -2, 6], "k-fire": [0, 0, 0, 0, 0, Math.max(0.001, 1 - KIT.seg(t, 0.3, 0.5) + KIT.seg(t, 2.4, 2.7))], "k-w": [-16 * u - 10 * w, 8, 0], "k-tail": [8 * w, -32, 20] } };
  },
  fx: function (c, t, S) {
    var P = this.at(t), q = [apt(P, "k-h0", 33, -48), apt(P, "k-h1", 44, -26), apt(P, "k-h2", 56, -26)], y = [-26, 0, 24], i;
    for (i = 0; i < 3; i++) {
      if (t > 0.45 && t < 0.98) KIT.orb(c, q[i][0], q[i][1], 1 + 5 * KIT.seg(t, 0.45, 0.98), HBR[i][1]);
      ebreath(c, t, 0.98 + i * 0.05, 1.98, q[i], S.x, S.y + y[i], HBR[i], i * 31, 24, 34);
    }
    for (i = 0; i < 3; i++) { KIT.flash(c, t, 1.32 + i * 0.12, S.x, S.y + y[i], S.miss ? 30 : 50, HBR[i][1], 0.4); KIT.burst(c, t, 1.32 + i * 0.12, S.x, S.y + y[i], HBR[i], S.miss ? 5 : 12, 58, 0.65, 4.4); }
    if (!S.miss) KIT.ring(c, t, 1.32, S.x, ARG, 62, "#fff", 0.5, 4);
    if (!S.miss) apuff(c, t, 1.9, S.x, ARG - 20, 8, 28, "#8f98a5", 0.7);
  },
};
DEFN.hydra = { n: "folds its wings, and all three heads snap at it", at: function (u, t) { var s = Math.sin(t * 30) * u; return { x: -6 * u, r: -3 * u, k: { "k-w": [70 * u, 8, 0, -8 * u, 10 * u], "k-h0": [-14 * u + 6 * s, 0, 2], "k-h1": [-10 * u - 6 * s, -6, 6], "k-h2": [-16 * u + 5 * s, 6, 6], "k-jaw": [20 * Math.max(0, s), -2, 6] } }; } };
DIE.hydra = {
  n: "loses one head after another, then its whole body gives way", t: 1.65,
  at: function (v) {
    var d = function (a) { var u = KIT.seg(v, a, a + 0.34); return u * u; }, f = KIT.ez(KIT.seg(v, 0.72, 1.12));
    return { sy: 1 - 0.34 * f + 0.05 * abump(v, 1.12, 1.18, 1.2, 1.3), sx: 1 + 0.1 * f, r: 2.5 * Math.sin(v * 22) * afade(v, 0.3, 0.8), o: afade(v, 1.4, 1.65), k: { "k-h1": [-80 * d(0.02), -6, 6, 0, 5 * d(0.02)], "k-h2": [82 * d(0.24), 6, 6, 0, 5 * d(0.24)], "k-h0": [-8 * abump(v, 0.3, 0.42, 0.46, 0.6) + 112 * d(0.48), 0, 0, 0, 8 * d(0.48)], "k-jaw": [22, -2, 6], "k-fire": [0, 0, 0, 0, 0, Math.max(0.001, 1 - KIT.seg(v, 0, 0.2))], "k-w": [80 * f, 8, 0, 0, 8 * f], "k-tail": [-22 * f, -32, 20] } };
  },
  fx: function (c, v, z) { apuff(c, v, 0.33, ART + 46, ARG, 5, 16 * z, DUST, 0.4); apuff(c, v, 0.55, ART - 46, ARG, 5, 16 * z, DUST, 0.4); apuff(c, v, 0.8, ART - 36, ARG, 6, 20 * z, DUST, 0.45); apuff(c, v, 1.05, ART, ARG, 14, 48 * z, DUST, 0.6); KIT.ring(c, v, 1.05, ART, ARG, 66 * z, DUST, 0.45, 4); if (v > 0.95) for (var i = 0; i < 3; i++) apuff(c, v, 0.98 + i * 0.07, ART + (i - 1) * 40, ARG - 10, 4, 14, HBR[i][1], 0.5); },
};
MOVE.hydra = {
  n: "jumps into the air, flies low with slow, heavy wing beats and lands with a thud",
  at: function (m) {
    /* a heavy beat a second at normal speed: a quick stroke down, a slow one up; the body drops between them */
    var a = m.t * 21, f = Math.sin(a + 0.5 * Math.sin(a)) * m.h, q = Math.sin(a - 1.1) * m.h, r = Math.sin(a - 1.9) * m.h, L = 26 * m.h;
    return {
      y: -27 * m.h - 8 * q + 4 * m.o, r: 9 * m.g * m.h - 5 * m.b, sx: 1 + 0.05 * m.b, sy: 1 - 0.13 * m.o - 0.15 * m.b,
      k: {
        "k-w": [30 * f + 12 * m.o - 8 * m.h + 24 * m.b, 8, 4, 2 * m.h, -7 * m.h, 1 + 0.32 * m.h], "k-tail": [-24 * m.h + 9 * r, -32, 20], "k-l1": [L + 5 * r, -29, 20, 0, -3 * m.h], "k-l2": [L + 5 * q, 29, 20, 0, -3 * m.h], "k-l3": [L + 5 * q, -20, 20], "k-l4": [L + 5 * r, 20, 20],
        "k-h0": [-13 * m.g + 5 * q + 14 * m.b, 0, 2], "k-h1": [-17 * m.g + 7 * r + 10 * m.b, -6, 6], "k-h2": [-10 * m.g + 7 * f + 14 * m.b, 6, 6], "k-jaw": [18 * m.b, -2, 6], "k-fire": [0, 0, 0, -10 * m.g, 0],
      },
    };
  },
  fx: function (c, m, at) {
    c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); c.globalAlpha = 0.4 * m.h; eoval(c, 0, 1, 54 - 5 * m.h, 10, "#0a0a14"); c.restore();
    /* the set-off, and wind that the wings press onto the ground */
    c.save(); c.translate(at(0)[0], at(0)[1]); c.scale(m.z, m.z); apuff(c, m.t, 0.02, 0, 0, 12, 50, DUST, 0.5); c.restore();
    mvTrail(c, m, at, 0.15, 0.4, function (u, i) { if (m.g <= 0 && u < 0.3) return; c.globalAlpha = 0.6 * (1 - u); eoval(c, 0, 2, 30 + 34 * u, 7 + 9 * u, "#f6ead0", 3.4 * (1 - u) + 0.8); for (var j = 0; j < 6; j++) mvPuff(c, u, Math.cos(j * 1.05) * (26 + 30 * u), Math.sin(j * 1.05) * (6 + 8 * u), 7, DUST, 0.5); });
    mvStop(c, m, 17, 60, DUST);
    if (m.b > 0) { c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); KIT.ring(c, m.t, m.T, 0, 2, 92, "#f6ead0", 0.45, 5); c.restore(); }
  },
};

/* ---------- The Chimera ---------- */
ATK.chimera = {
  n: "rams with the goat, bites with the snake and roars fire with the lion", hit: 1.68, pre: [1.08, 1.34], end: 3.1,
  at: function (t) {
    var run = t > 0.2 && t < 0.95 ? 1 : t > 2.25 && t < 3 ? -0.7 : 0, s = Math.sin(t * 22) * run, f = abump(t, 1.56, 1.68, 2.05, 2.25), j = Math.sin(t * 46) * f;
    return { x: akf(t, [0.2, 0, 0.95, 112, 1.08, 126, 1.2, 112, 1.34, 112, 1.52, 78, 1.68, 86, 2.2, 82, 3, 0]) + j, y: -Math.abs(s) * 9, r: s * 4 + akf(t, [0.9, 0, 0.98, -8, 1.08, 9, 1.24, 0, 1.5, -7, 1.68, 3, 2.2, 0]), k: {
      "k-l1": [s * 32, -22, 16], "k-l2": [s * 26, -10, 18], "k-l3": [-s * 32, 14, 16], "k-l4": [-s * 26, 26, 14], "k-wing": [-20 * abump(t, 0.2, 0.5, 2.2, 2.8) + Math.sin(t * 17) * 16 * abump(t, 0.2, 0.5, 2.2, 2.8), -4, -2],
      "k-goat": [akf(t, [0.6, 0, 0.98, -24, 1.08, 56, 1.18, 48, 1.4, 0]), -6, -8, akf(t, [0.98, 0, 1.08, 16, 1.4, 0]), 0],
      "k-snake": [akf(t, [1.05, 0, 1.22, -18, 1.34, 70, 1.42, 66, 1.65, 0]), -26, 10, akf(t, [1.2, 0, 1.34, 34, 1.42, 32, 1.65, 0]), akf(t, [1.2, 0, 1.34, -12, 1.65, 0]), akf(t, [1.05, 1, 1.34, 1.6, 1.42, 1.6, 1.65, 1])],
      "k-lion": [akf(t, [1.4, 0, 1.56, -16, 1.68, 6, 2.1, 4, 2.3, 0]), 20, 0, 6 * f, 0, 1 + 0.2 * f] } };
  },
  fx: function (c, t, S) {
    var q = [S.x - 58, ARG - 52];
    for (var i = 0; i < 4; i++) apuff(c, t, 0.35 + i * 0.16, ARA + 4 + i * 28, ARG, 4, 14, "#cdbfa4", 0.45);
    KIT.flash(c, t, 1.08, S.x - 8, S.y - 14, 34, "#fff3d0", 0.22); KIT.burst(c, t, 1.08, S.x - 10, S.y - 12, ["#f4efe4", "#ffe9a0"], 9, 42, 0.4, 3.2);
    KIT.slash(c, t, 1.32, S.x - 4, S.y - 22, "#d8ffb0", 1.2, 52, 0.26); KIT.burst(c, t, 1.34, S.x - 4, S.y - 18, ["#8aff4a", "#6fb04a", "#e2ffb0"], 10, 40, 0.45, 3.2);
    if (t > 1.45 && t < 1.66) KIT.orb(c, q[0] - 8, q[1], 2 + 7 * KIT.seg(t, 1.45, 1.66), "#ff8a1e");
    ebreath(c, t, 1.62, 2.18, q, S.x + 10, S.y + 4, HBR[0], 5, 34, 58);
    for (i = 0; i < 3; i++) if (t > 1.62) { var u = KIT.seg(t, 1.62 + i * 0.11, 1.95 + i * 0.11); if (u > 0 && u < 1) { c.globalAlpha = 0.8 * (1 - u); eoval(c, q[0] + 26 * u, q[1], 12 + 26 * u, 20 + 42 * u, "#fff0c0", 3.4, -0.9, 0.9); } }
    c.globalAlpha = 1;
    KIT.flash(c, t, 1.68, S.x, S.y, S.miss ? 36 : 68, "#ffb347", 0.45);
    KIT.burst(c, t, 1.68, S.x, S.y, FIRE, S.miss ? 8 : 18, 62, 0.65, 5);
    if (!S.miss) KIT.ring(c, t, 1.68, S.x, ARG, 60, "#ffb347", 0.5, 4);
  },
};
DEFN.chimera = { n: "beats its wing and jumps back", away: 1, at: function (u, t) { return { x: -34 * u, y: -22 * Math.sin(u * 3.14) * 0.9, r: -7 * u, k: { "k-wing": [-46 * u + 20 * Math.sin(t * 26) * u, -4, -2], "k-l3": [-24 * u, 14, 16], "k-l4": [-30 * u, 26, 14], "k-goat": [-14 * u, -6, -8], "k-snake": [16 * u, -26, 10] } }; }, fx: function (c, u, t, h) { apuff(c, t, h - 0.14, ART - 10, ARG, 8, 24, DUST, 0.5); } };
DIE.chimera = {
  n: "falls apart into its animals: the snake slips off, the wing flutters away and the heads roll", t: 1.6,
  at: function (v) {
    var u = KIT.seg(v, 0.12, 0.62), f = KIT.seg(v, 0.35, 0.72), w = KIT.seg(v, 0.12, 1.45), r = KIT.seg(v, 0.12, 1.1);
    return { r: Math.sin(v * 50) * 3 * afade(v, 0.1, 0.2), k: {
      "k-lion": [430 * r, 25, -8, 40 * r, 34 * f * f + atoss(v, 0.12, 0.55, 30) + atoss(v, 0.75, 0.2, 5), 1, 1, afade(v, 1.25, 1.55)], "k-goat": [-200 * KIT.ez(u), -4, -36, -20 * u, 60 * u * u + atoss(v, 0.12, 0.5, 26), 1, 1, afade(v, 1.2, 1.5)],
      "k-wing": [50 * Math.sin(v * 13) * KIT.seg(v, 0.1, 0.3) + 20, -24, -20, -46 * w, -58 * Math.sin(w * 2.2) + 26 * w, 1, 1, afade(v, 1.1, 1.45)],
      "k-snake": [-104 * KIT.ez(KIT.seg(v, 0.12, 0.5)), -30, 8, -14 * u - 110 * KIT.seg(v, 0.5, 1.5) + 5 * Math.sin(v * 24) * u, 26 * KIT.ez(u), 1, 1, afade(v, 1.15, 1.5)],
      "k-body": [-14 * f, 0, 20, 0, 19 * f * f, 1, 1, afade(v, 1.2, 1.5)], "k-l1": [80 * f, -24, 30, -8 * f, 6 * f, 1, 1, afade(v, 1.1, 1.4)], "k-l2": [66 * f, -10, 30, -4 * f, 6 * f, 1, 1, afade(v, 1.1, 1.4)], "k-l3": [-70 * f, 16, 30, 4 * f, 6 * f, 1, 1, afade(v, 1.1, 1.4)], "k-l4": [-84 * f, 30, 30, 10 * f, 6 * f, 1, 1, afade(v, 1.1, 1.4)] } };
  },
  fx: function (c, v, z) { KIT.flash(c, v, 0.1, ART, ARG - 50 * z, 52 * z, "#fff3d0", 0.3); apuff(c, v, 0.1, ART, ARG - 46 * z, 12, 38 * z, "#e9dcc0", 0.6); apuff(c, v, 0.66, ART, ARG, 11, 40 * z, DUST, 0.6); },
};
MOVE.chimera = {
  n: "bounds ahead and helps with its wing, and the snake looks back",
  at: function (m) { var a = m.t * 21, s = Math.sin(a), q = Math.sin(a + 0.8); return { y: -Math.max(0, Math.sin(a - 0.5)) * 15 * m.g + 3 * m.o, r: 7 * Math.sin(a + 1.3) * m.g - 9 * m.b, x: 4 * m.b, k: { "k-l1": [q * 44 * m.g, -22, 16], "k-l2": [s * 44 * m.g, -10, 18], "k-l3": [-s * 44 * m.g - 18 * m.b, 14, 16], "k-l4": [-q * 44 * m.g - 18 * m.b, 26, 14], "k-wing": [-24 * m.g - 30 * s * m.g, -4, -2], "k-snake": [-14 * m.g + 9 * q * m.g + 10 * m.b, -26, 10], "k-goat": [7 * q * m.g - 7 * m.b, -6, -8], "k-lion": [-5 * s * m.g, 24, -8] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.075, 0.55, function (u, i) { mvPuff(c, u, (KIT.rnd(i) - 0.5) * 44, -2 - KIT.rnd(i + 7) * 4, 10, DUST, 0.6); });
    mvStop(c, m, 12, 40, DUST);
  },
};

/* ---------- The Juggernaut ---------- */
function esteam(c, t, a, b, P) { for (var i = 0; i < 9; i++) { var t0 = a + (b - a) * (i / 9), q; if (t < t0 || t > t0 + 0.7) continue; q = apt(P(t0), "k-top", i % 2 ? -34 : -20, -48); apuff(c, t, t0, q[0], q[1] - 26 * (t - t0), 3, 13, "#d5d2da", 0.7); } }
ATK.juggernaut = { vs: [{
  n: "gets up steam, thunders in and rams with its iron head", hit: 1.42, end: 3.1,
  hurt: function (v) { return { x: -40 * akf(v, [0, 0, 0.12, 1, 0.5, 0.85, 0.95, 0]), y: -14 * abump(v, 0, 0.12, 0.14, 0.34), r: -26 * akf(v, [0, 0, 0.12, 1, 0.45, 0.6, 0.9, 0]) }; },
  at: function (t) {
    var x = akf(t, [0.35, 0, 0.98, -26, 1.12, -20, 1.42, 154, 1.55, 146, 2, 146, 3, 0]), j = Math.sin(t * 60) * abump(t, 0.2, 0.8, 1.35, 1.5), w = x * 2.6 + akf(t, [0.4, 0, 1.12, -520]) * (t < 1.12 ? 1 : 0);
    return { x: x + j, y: -Math.abs(j) * 1.2, r: akf(t, [0.95, 0, 1.12, -4, 1.42, 5, 1.55, -3, 1.8, 0]), k: { "k-wheel": [w, 0, 0], "k-ram": [0, 0, 0, akf(t, [0.4, 0, 1, -10, 1.3, -6, 1.42, 12, 1.9, 0]), 0], "k-top": [0, 0, 0, 0, -1.4 * Math.abs(j)] } };
  },
  fx: function (c, t, S) {
    var me = this, i;
    esteam(c, t, 0.2, 1.5, function (q) { return me.at(q); });
    for (i = 0; i < 7; i++) apuff(c, t, 0.5 + i * 0.09, ARA - 62 - KIT.rnd(i) * 10, ARG, 4, 15, DUST, 0.5);
    for (i = 0; i < 5; i++) apuff(c, t, 1.18 + i * 0.05, ARA - 10 + i * 36, ARG, 5, 18, DUST, 0.55);
    KIT.flash(c, t, 1.42, S.x, S.y, S.miss ? 40 : 76, "#fff0c8", 0.32);
    KIT.burst(c, t, 1.42, S.x, S.y, ["#ffe9a0", "#cfc8b4", "#8a8576"], S.miss ? 10 : 24, 78, 0.65, 5);
    KIT.ring(c, t, 1.42, S.x, ARG, 72, "#e0d6bc", 0.55, 5);
    if (!S.miss) { KIT.ring(c, t, 1.52, S.x, ARG, 52, "#fff", 0.45, 3); ecrack(c, t, 1.42, ART, 60); }
  },
}, {
  n: "hurls a burning boulder with its trebuchet", hit: 1.85, end: 3.25,
  at: function (t) {
    var a = akf(t, [0.25, 0, 0.75, -9, 0.88, -9, 1.12, 122, 1.22, 108, 1.34, 115, 2, 115, 2.85, 0]);
    return { x: akf(t, [0.88, 0, 1.08, 7, 1.25, -7, 1.6, 0]), r: 5 * abump(t, 0.95, 1.1, 1.12, 1.35), y: -3 * abump(t, 1, 1.1, 1.12, 1.25), k: { "k-arm": [a, 4, -44], "k-shot": [0, -52, -2, 0, 0, t > 1.05 && t < 2.7 ? 0.001 : 1 + 0.12 * Math.sin(t * 26) * abump(t, 0.3, 0.6, 1, 1.1)], "k-frame": [akf(t, [0.88, 0, 1.12, 5, 1.3, -2, 1.6, 0]), 4, 6] } };
  },
  fx: function (c, t, S) {
    var q = apt(this.at(1.05), "k-arm", -52, -2), u = KIT.seg(t, 1.05, 1.85), y = S.miss ? S.y + 10 : S.y - 6, i, ps = [];
    apuff(c, t, 1.08, ARA, ARG, 9, 28, DUST, 0.6);
    if (u > 0 && u < 1) {
      for (i = 9; i >= 0; i--) ps.push(KIT.arcPos(Math.max(0, u - i * 0.03), q[0], q[1], S.x, y, 14));
      c.globalAlpha = 0.24 * u; eoval(c, ps[9][0], ARG + 2, 17, 5, "#000");
      c.globalAlpha = 0.45; KIT.trail(c, ps, "#ff4a1a", 22); c.globalAlpha = 0.8; KIT.trail(c, ps.slice(4), "#ffb03a", 13); c.globalAlpha = 1;
      KIT.flash(c, 0.25, 0, ps[9][0], ps[9][1], 34, "#ff8a1e", 1);
      astone(c, ps[9][0], ps[9][1], 13, u * 9);
    }
    eboom(c, t, 1.85, S.x, y, S.miss ? 34 : 60);
    ebits(c, t, 1.85, S.x, y, 7, 84, 0.85, function (i) { astone(c, 0, 0, 5 - (i % 3), 0); });
    KIT.ring(c, t, 1.85, S.x, ARG, 72, "#ffd27a", 0.55, 5);
    if (!S.miss) { ecrack(c, t, 1.85, ART, 58); if (t > 1.95 && t < 2.8) for (i = 0; i < 12; i++) { var p = (t * 1.8 + KIT.rnd(i)) % 1; c.globalAlpha = (1 - p) * afade(t, 2.3, 2.8); eoval(c, S.x + (KIT.rnd(i + 5) - 0.5) * 74, ARG - p * 30, 6 * (1 - p) + 1, 7 * (1 - p) + 1, FIRE[i % 3]); } c.globalAlpha = 1; }
  },
}] };
DEFN.juggernaut = { n: "takes it on its iron plates and doesn't budge", at: function (u, t) { return { x: Math.sin(t * 60) * 1.2 * u, sy: 1 - 0.05 * u, k: { "k-ram": [0, 0, 0, -6 * u, 4 * u], "k-top": [0, 0, 0, 0, 3 * u] } }; }, fx: function (c, u, t, h, z) { KIT.spark(c, t, h, ART - 52 * z, ARG - 40 * z, 14); KIT.spark(c, t, h + 0.08, ART - 48 * z, ARG - 30 * z, 10, "#fff"); } };
DIE.juggernaut = {
  n: "boils over, blows up and loses its wheels", t: 1.65,
  at: function (v) {
    var j = Math.sin(v * 70) * KIT.seg(v, 0, 0.4) * (v < 0.46 ? 1 : 0), b = KIT.seg(v, 0.46, 1.15), up = function (h) { return -h * 4 * Math.min(1, b * 1.1) * (1 - Math.min(1, b * 1.1)) + 24 * b; }, a = afade(v, 1.2, 1.55), w = function (s) { var u = KIT.seg(v, 0.5, 1.5); return [s * 420 * u, 0, 0, s * 74 * u, 1 * u, 1, 1, afade(v, 1.25, 1.6)]; };
    return { x: j * 2, sx: 1 + 0.06 * KIT.seg(v, 0.1, 0.45) * (v < 0.46 ? 1 : 0), sy: 1 + 0.06 * KIT.seg(v, 0.1, 0.45) * (v < 0.46 ? 1 : 0), k: { "k-top": [-170 * b, 0, -10, -26 * b, up(62), 1, 1, afade(v, 0.95, 1.2)], "k-frame": [-120 * b, 4, -30, -24 * b, up(50), 1, 1, afade(v, 0.95, 1.2)], "k-arm": [200 * b, 4, -44, 34 * b, up(66), 1, 1, afade(v, 0.95, 1.2)], "k-shot": [0, -52, -2, 0, 0, v < 0.46 ? 1 : 0.001], "k-ram": [96 * KIT.seg(v, 0.48, 0.85), 40, 10, 16 * KIT.seg(v, 0.48, 0.85), 10 * KIT.ez(KIT.seg(v, 0.48, 0.8)), 1, 1, a], "k-deck": [9 * KIT.seg(v, 0.5, 0.75), 0, 20, 0, 15 * KIT.ez(KIT.seg(v, 0.5, 0.75)), 1, 1, a], "k-stakes": [0, 0, 0, 0, 0, 1, 1, afade(v, 0.46, 0.6)], "k-wheel": w(-1), "k-wheel:1": [30 * b, 0, 0, 0, 0, 1, 1, a], "k-wheel:2": w(1) } };
  },
  fx: function (c, v, z) {
    var i;
    for (i = 0; i < 7; i++) apuff(c, v, i * 0.065, ART + 30 - i * 11, ARG - (70 + KIT.rnd(i) * 30) * z, 4, 15, "#e4e2e8", 0.5);
    eboom(c, v, 0.46, ART, ARG - 40 * z, 72);
    eboom(c, v, 0.6, ART + 30, ARG - 22, 34);
    KIT.ring(c, v, 0.46, ART, ARG, 88, "#ffd27a", 0.55, 6);
    ebits(c, v, 0.46, ART, ARG - 40 * z, 10, 104, 1.15, function (i) { eline(c, [[-9, 0], [9, 0]], ["#a4703f", "#8f98a5", "#74492a"][i % 3], 5); });
  },
};
MOVE.juggernaut = {
  n: "rolls on under steam and crushes the ground, only in its ram shape",
  at: function (m) { var j = Math.sin(m.t * 42) * m.g; return { x: 6 * m.b, y: -Math.abs(j) * 2.6, r: -4 * m.o + 1.5 * Math.sin(m.t * 27) * m.g + 6 * m.b, k: { "k-wheel": [m.d * 4, 0, 0], "k-ram": [2 * j + 7 * m.b, 28, 12, 6 * m.g + 6 * m.b, 0], "k-top": [1.4 * j - 4 * m.b, 0, 6, 0, -Math.abs(j)] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.02, 1.1, function (u, i) { c.globalAlpha = 0.5 * (1 - u); eoval(c, 0, -5, 5, 2.2, "#3a2a1c"); eoval(c, 0, 6, 5, 2.2, "#3a2a1c"); });
    mvTrail(c, m, at, 0.06, 0.55, function (u, i) { mvPuff(c, u, -34 * m.f + (KIT.rnd(i) - 0.5) * 26, 0, 12, DUST, 0.6); });
    mvTrail(c, m, at, 0.09, 0.8, function (u, i) { mvPuff(c, u, (i % 2 ? -32 : -20) * m.f, -104 - 22 * u, 11, "#dcd8e0", 0.55); });
    mvStop(c, m, 14, 48, DUST);
  },
};

/* ---------- The Citadel: a castle, so it never walks ---------- */
ATK.citadel = {
  n: "sends volleys of arrows from its towers and fires its cannons", hit: 1.55, pre: [1.06, 1.26],
  at: function (t) {
    var k = 0, i; for (i = 0; i < 3; i++) k += abump(t, 1.05 + i * 0.13, 1.09 + i * 0.13, 1.1 + i * 0.13, 1.24 + i * 0.13);
    return { x: -3 * k, r: -0.8 * k, k: { "k-tl": [0, -26, 28, 0, -3 * abump(t, 0.25, 0.4, 0.5, 0.7)], "k-tm": [0, 0, 24, 0, -4 * abump(t, 0.35, 0.5, 0.6, 0.8)], "k-tr": [0, 26, 28, 0, -3 * abump(t, 0.45, 0.6, 0.7, 0.9)], "k-dome": [0, 0, 40, 0, 0, 1, 1, 1 - 0.65 * abump(t, 0.1, 0.35, 1.7, 2.3)] } };
  },
  fx: function (c, t, S) {
    var i, u, p, q, T = [[-26, -22], [0, -38], [26, -22]];
    for (i = 0; i < 15; i++) {
      var w = i % 3, t0 = 0.38 + Math.floor(i / 3) * 0.1 + w * 0.05, t1 = t0 + 0.62, a = apt({}, "", T[w][0] + 8, T[w][1]), x1 = S.x + (KIT.rnd(i) - 0.5) * 50, y1 = S.miss ? S.y - 30 + KIT.rnd(i + 9) * 60 : ARG - 6 - KIT.rnd(i + 9) * 66;
      u = KIT.seg(t, t0, t1);
      if (u > 0 && u < 1) { p = KIT.arcPos(u, a[0], a[1], x1, y1, 46); q = KIT.arcPos(Math.min(1, u + 0.03), a[0], a[1], x1, y1, 46); earrow(c, p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0])); }
      else if (t >= t1 && t < t1 + 0.55) { if (S.miss) earrow(c, x1 - (t - t1) * 70, y1 + (t - t1) * (t - t1) * 260, 2 + (t - t1) * 9, afade(t, t1 + 0.2, t1 + 0.5)); else earrow(c, x1, y1, 0.75, afade(t, t1 + 0.3, t1 + 0.55)); }
    }
    for (i = 0; i < 3; i++) {
      var f = 1.05 + i * 0.13, h = f + 0.37, m = apt({}, "", 46, 20 - i * 3), ty = S.miss ? S.y - 10 + i * 12 : S.y + [14, 0, -14][i];
      KIT.flash(c, t, f, m[0] + 6, m[1], 26, "#ffd27a", 0.18); apuff(c, t, f, m[0] + 12, m[1] - 2, 7, 20, "#d8dbe0", 0.75);
      u = KIT.seg(t, f, h);
      if (u > 0 && u < 1) { p = KIT.arcPos(u, m[0], m[1], S.x, ty, 20); eball(c, p[0], p[1], 7); }
      KIT.flash(c, t, h, S.x, ty, S.miss ? 28 : 48, "#ffcf7a", 0.26); KIT.burst(c, t, h, S.x, ty, S.miss ? ["#fff", "#cfe0f0"] : ["#ffc23a", "#c9b08a", "#6b4a32"], S.miss ? 7 : 13, 58, 0.55, 4.2);
    }
    if (!S.miss) { KIT.ring(c, t, 1.55, S.x, ARG, 62, "#e0d6bc", 0.5, 4); apuff(c, t, 1.6, S.x, ARG - 6, 9, 30, "#a79f8c", 0.7); }
  },
};
DEFN.citadel = { n: "lights up its shield, and the blow bounces off", at: function (u) { return { k: { "k-dome": [0, 0, 40, 0, 0, 1 + 0.06 * u] } }; }, fx: function (c, u, t, h, z) { if (u <= 0) return; c.globalAlpha = 0.4 * u; eoval(c, ART, ARG - 46 * z, 66 * z, 72 * z, "#bfeaff"); c.globalAlpha = u; eoval(c, ART, ARG - 46 * z, 67 * z, 73 * z, "#fff", 4, 2.3, 4.2); for (var i = 0; i < 3; i++) { var v = KIT.seg(t, h + i * 0.09, h + 0.4 + i * 0.09); if (v > 0 && v < 1) { c.globalAlpha = 1 - v; eoval(c, ART - 62 * z, ARG - 40 * z, 6 + 12 * v, 10 + 36 * v, "#fff", 3); } } c.globalAlpha = 1; } };
DIE.citadel = {
  n: "loses its shield, and its towers crash down one after another", t: 1.75,
  at: function (v) {
    var f = function (a) { var u = KIT.seg(v, a, a + 0.42); return u * u; }, l = f(0.3), r = f(0.5), m = f(0.72), w = KIT.ez(KIT.seg(v, 0.95, 1.35));
    return { x: Math.sin(v * 60) * 1.6 * abump(v, 0.05, 0.2, 1, 1.3), k: { "k-dome": [0, 0, 40, 0, 0, 1, 1, v < 0.1 ? 1 : 0], "k-tl": [-88 * l, -36, 26, -14 * l, 6 * l, 1, 1, afade(v, 0.68, 0.86)], "k-tr": [88 * r, 36, 26, 14 * r, 6 * r, 1, 1, afade(v, 0.88, 1.06)], "k-tm": [14 * m, 0, 24, 3 * m, 52 * m, 1 - 0.2 * m, 1, afade(v, 1, 1.14)], "k-wall": [0, 0, 42, 0, 0, 1, 1, afade(v, 1.0, 1.3)] } };
  },
  fx: function (c, v, z) {
    var i, u = KIT.seg(v, 0.1, 0.7), y = ARG - 46 * z;
    if (u > 0 && u < 1) for (i = 0; i < 18; i++) { var a = i * 0.349, d = 66 * z + 40 * u; c.save(); c.globalAlpha = 1 - u; c.translate(ART + Math.cos(a) * d, y + Math.sin(a) * d + 40 * u * u); c.rotate(a + u * 5); c.fillStyle = i % 2 ? "#e6f8ff" : "#9fe0ff"; c.beginPath(); c.moveTo(-7, -6); c.lineTo(9, 1); c.lineTo(-5, 7); c.fill(); c.restore(); }
    c.globalAlpha = 1;
    KIT.flash(c, v, 0.1, ART, y, 84, "#dff6ff", 0.3);
    apuff(c, v, 0.68, ART + 62 * z, ARG - 4, 9, 32, "#b9b09f", 0.7); apuff(c, v, 0.88, ART - 62 * z, ARG - 4, 9, 32, "#b9b09f", 0.7);
    apuff(c, v, 1.0, ART, ARG - 12, 15, 56, "#cfc8bb", 0.75); KIT.ring(c, v, 1.05, ART, ARG, 88, "#cfc8bb", 0.55, 5);
    /* what is left: a heap of stones */
    var h = KIT.ez(KIT.seg(v, 1.0, 1.25)), al = afade(v, 1.55, 1.78);
    if (h > 0 && al > 0) { c.globalAlpha = al; for (i = 0; i < 15; i++) { var x = (KIT.rnd(i + 2) - 0.5) * 108, top = 26 * (1 - Math.abs(x) / 62); KIT.rock(c, ART + x * z, ARG + 2 - top * KIT.rnd(i + 30) * h, (6 + 5 * KIT.rnd(i + 12)) * h * z, i); } c.globalAlpha = 1; }
  },
};

/* ---------- The Abomination ---------- */
var FLESH = ["#c22c44", "#e8606c", "#7a0f22"];
ATK.abomination = {
  n: "stumbles up and pounds with all its arms", hit: 1.62, pre: [1.1, 1.3], end: 3.1,
  at: function (t) {
    var run = t > 0.15 && t < 0.95 ? 1 : t > 2.2 && t < 3 ? -1 : 0, s = Math.sin(t * 14) * run, up = abump(t, 1.32, 1.52, 1.54, 1.62), h = abump(t, 1.56, 1.64, 1.7, 1.95);
    return { x: akf(t, [0.15, 0, 0.95, 110, 1.1, 118, 1.3, 116, 1.5, 106, 1.62, 128, 2.2, 122, 3, 0]), y: -Math.abs(s) * 6 - 15 * up, r: 9 * s + akf(t, [0.95, 0, 1.1, 6, 1.3, 2, 1.52, -15, 1.62, 14, 2, 8, 2.3, 0]), sx: 1 + 0.08 * h, sy: 1 - 0.1 * h, k: {
      "k-ll": [22 * s, -12, 26], "k-lr": [-22 * s, 14, 26], "k-pool": [0, 0, 41, 0, 0, Math.max(0.001, 1 - abump(t, 0.1, 0.3, 2.7, 3))],
      "k-al": [akf(t, [0.7, 0, 0.98, 46, 1.1, -112, 1.2, -100, 1.34, -20, 1.52, 40, 1.62, -118, 1.9, -104, 2.3, 0]), -24, -4, akf(t, [0.98, 0, 1.1, 34, 1.34, 8, 1.52, 0, 1.62, 40, 1.95, 34, 2.3, 0]), 0],
      "k-ar2": [akf(t, [1.05, 0, 1.2, 50, 1.3, -74, 1.4, -62, 1.52, 20, 1.62, -80, 1.95, -66, 2.3, 0]), 26, 8, akf(t, [1.2, 0, 1.3, 12, 1.5, 0, 1.62, 12, 2.2, 0]), 0],
      "k-ar1": [akf(t, [0.6, 0, 0.95, -20, 1.5, -44, 1.54, -46, 1.62, 82, 1.74, 74, 1.95, 72, 2.4, 0]), 20, -10, akf(t, [1.54, 0, 1.62, 12, 2.2, 0]), 0],
      "k-h1": [8 * Math.sin(t * 17) * abump(t, 0.2, 0.5, 2, 2.5), -12, -10], "k-h2": [-9 * Math.sin(t * 15) * abump(t, 0.2, 0.5, 2, 2.5), 14, -10], "k-jaw": [0, 0, 0, 0, 3.4 * abump(t, 0.9, 1.05, 1.9, 2.3)] } };
  },
  fx: function (c, t, S) {
    for (var i = 0; i < 4; i++) apuff(c, t, 0.3 + i * 0.19, ARA + 10 + i * 28, ARG, 4, 14, "#cdbfa4", 0.45);
    [[1.1, 0, -8], [1.3, -4, 14]].forEach(function (h) { KIT.flash(c, t, h[0], S.x + h[1], S.y + h[2], 34, "#ffd9d0", 0.22); KIT.burst(c, t, h[0], S.x + h[1], S.y + h[2], ["#ffe9a0", "#e8606c", "#fff"], 9, 42, 0.4, 3.4); });
    KIT.flash(c, t, 1.62, S.x, S.y, S.miss ? 38 : 68, "#ffc4b8", 0.32);
    KIT.burst(c, t, 1.62, S.x, S.y, ["#e8606c", "#fff", "#cfc8b4"], S.miss ? 9 : 22, 72, 0.6, 5);
    KIT.ring(c, t, 1.62, S.x, ARG, 66, "#e0c4b8", 0.55, 5);
    if (!S.miss) ecrack(c, t, 1.62, ART, 56);
  },
};
DEFN.abomination = { n: "lets the blow sink into its flesh and bounce back", at: function (u, t) { var j = Math.sin(t * 34) * u; return { x: -6 * u, sx: 1 - 0.2 * u + 0.08 * j, sy: 1 + 0.12 * u - 0.06 * j, k: { "k-ar1": [14 * j, 20, -10], "k-al": [-12 * j, -24, -4], "k-h1": [9 * j, -12, -10], "k-h2": [-9 * j, 14, -10], "k-jaw": [0, 0, 0, 0, 3 * u] } }; } };
DIE.abomination = {
  n: "swells up, wobbles and bursts", t: 1.6,
  at: function (v) {
    var u = KIT.seg(v, 0.05, 0.68), j = Math.sin(v * 34) * u, a = v < 0.7 ? 1 : 0;
    return { sx: 1 + 0.3 * u * u + 0.07 * j, sy: 1 + 0.16 * u * u - 0.07 * j, r: 2.6 * j, o: a, k: { "k-body": [0, 0, 20, 0, 0, 1 + 0.16 * u * u + 0.03 * j], "k-ar1": [20 * j, 20, -10], "k-ar2": [-18 * j, 26, 8], "k-al": [-16 * j + 24 * u, -24, -4], "k-h1": [-12 * u + 7 * j, -12, -10, -5 * u, -4 * u], "k-h2": [14 * u - 7 * j, 14, -10, 6 * u, -4 * u], "k-jaw": [0, 0, 0, 0, 4 * u] } };
  },
  fx: function (c, v, z) {
    var i, u = v - 0.7, y = ARG - 44 * z;
    if (u < 0) return;
    /* a pool grows where the drops land */
    var g = KIT.ez(KIT.seg(u, 0.12, 0.6)), al = afade(v, 1.35, 1.62);
    if (g > 0) { c.globalAlpha = al; eoval(c, ART, ARG + 1, 64 * g * z, 11 * g * z, "#5e1020"); eoval(c, ART - 6, ARG, 48 * g * z, 7 * g * z, "#a81f36"); }
    for (i = 0; i < 30; i++) {
      var a = i * 0.7 + KIT.rnd(i), s = (54 + 110 * KIT.rnd(i + 11)) * z, w = Math.min(u, 0.62), x = ART + Math.cos(a) * s * w * 1.5, yy = y + Math.sin(a) * s * w * 1.2 - 60 * w + 330 * w * w, gr = ARG + (KIT.rnd(i + 5) - 0.5) * 12, r = (3 + 5 * KIT.rnd(i + 21)) * z;
      c.globalAlpha = al;
      if (yy >= gr) eoval(c, x, gr, r * 1.7, r * 0.55, FLESH[i % 3]); else { eoval(c, x, yy, r + 1.3, r + 1.3, BA.o); eoval(c, x, yy, r, r, FLESH[i % 3]); }
    }
    c.globalAlpha = 1;
    KIT.flash(c, v, 0.7, ART, y, 80 * z, "#ffb0b0", 0.28);
    apuff(c, v, 0.7, ART, y, 11, 46 * z, "#c22c44", 0.4);
    ebits(c, v, 0.7, ART, y, 6, 90 * z, 0.92, function () { eline(c, [[-8, 0], [8, 0]], "#f6e9d8", 4); eoval(c, -8, 0, 3.6, 3.6, "#f6e9d8"); eoval(c, 8, 0, 3.6, 3.6, "#f6e9d8"); });
  },
};
MOVE.abomination = {
  n: "lurches along, drags one arm and leaves red drops behind",
  at: function (m) { var s = Math.sin(m.t * 15), a = s * m.g, q = Math.sin(m.t * 15 + 0.9) * m.g; return { y: -Math.max(0, s) * 8 * m.g, r: 11 * a + 4 * m.g - 4 * m.b, sx: 1 + 0.05 * q + 0.05 * m.b, sy: 1 - 0.05 * q - 0.07 * m.b, k: { "k-ll": [34 * a, -12, 26], "k-lr": [-18 * a, 14, 26], "k-al": [20 * m.g + 9 * q, -24, -4], "k-ar1": [18 * q, 20, -10], "k-ar2": [-22 * a, 26, 8], "k-h1": [-11 * q, -12, -10], "k-h2": [12 * a, 14, -10], "k-jaw": [0, 0, 0, 0, 2 * Math.abs(q)], "k-pool": [0, 0, 41, 0, 0, Math.max(0.001, 1 - m.g)] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.055, 1.3, function (u, i) { c.globalAlpha = 0.95 * (1 - u * u); var r = 3 + 5 * KIT.rnd(i); eoval(c, (KIT.rnd(i + 3) - 0.5) * 34, (KIT.rnd(i + 8) - 0.5) * 11, r * 1.7 + 1, r * 0.75 + 1, "#4a0b18"); eoval(c, (KIT.rnd(i + 3) - 0.5) * 34, (KIT.rnd(i + 8) - 0.5) * 11, r * 1.7, r * 0.75, i % 3 ? "#a81f36" : "#c8324a"); });
    mvTrail(c, m, at, 0.2, 0.45, function (u, i) { for (var j = 0; j < 4; j++) mvPuff(c, u, Math.cos(j * 1.57) * 26 * Math.sqrt(u), Math.sin(j * 1.57) * 8 * u, 8, DUST, 0.6); });
    mvStop(c, m, 9, 32, DUST);
  },
};
