/* ===== Attacks, blocks, deaths, moves and arrivals of the world bosses (for review, not in the game yet) =====
   Same tables as attack-art.js, elite-art.js and come-art.js, under the boss id (= deck id). Every boss is in UNITART too (bs: 1), so that all
   scenes know it; shape "tre" = the Worldbound version (S.big in an attack). k-xb and k-xf = all extra parts of the Worldbound version
   behind and in front. An attack hits everyone at once: S.xs = where the targets stand, S.ht = when each one is hit, S.tx(x, x0, t0) =
   when something that rolls over the ground gets to x. 1.8 s until the hit, 2.5 s for a death, 2.5 s for an arrival.
   BZ / BZW = size in the battle scene, normal and Worldbound. */
var BZ = 1.35, BZW = 1.62, BOSSES = ["stone", "sleet", "smoke", "spark", "nature", "arcana"];
BOSSES.forEach(function (id) { UNITART[id] = { n: BOSSART[id].n, bs: 1, m: "" }; });
/* ----- things to draw ----- */
/* a slab of rock that sticks out of the ground, x, y = its foot */
function bslab(c, x, y, w, h, lean, hot) {
  if (h < 1) return;
  var q = [[-w, 3], [-w * 0.8 + lean * 0.4, -h * 0.55], [-w * 0.2 + lean, -h], [w * 0.45 + lean, -h * 0.8], [w * 0.85 + lean * 0.4, -h * 0.4], [w, 3]];
  var go = function (l) { c.beginPath(); l.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](x + p[0], y + p[1]); }); c.closePath(); };
  go(q); c.fillStyle = "#9aa1a8"; c.fill();
  go([q[2], q[3], q[4], q[5], [w * 0.2, 3], [w * 0.1 + lean * 0.5, -h * 0.5]]); c.fillStyle = "#666b73"; c.fill();
  go(q); c.lineWidth = 2.4; c.strokeStyle = BA.o; c.stroke();
  if (hot) KIT.trail(c, [[x - w * 0.3 + lean * 0.7, y - h * 0.7], [x - w * 0.05, y - h * 0.42], [x - w * 0.3, y - h * 0.12]], "#ff8a3c", 2.6);
}
/* points on a bent line from a over b to d */
function bcurve(a, b, d, n, to) {
  for (var p = [], i = 0; i <= n; i++) { var u = (i / n) * (to === undefined ? 1 : to), v = 1 - u; p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * d[0], v * v * a[1] + 2 * u * v * b[1] + u * u * d[1]]); }
  return p;
}
/* a line that gets thin to its end */
function btaper(c, p, w, col, grow) {
  for (var i = 1; i < p.length; i++) { c.strokeStyle = col; c.lineWidth = Math.max(1, w * (1 - (i / p.length) * 0.72) + (grow || 0)); c.beginPath(); c.moveTo(p[i - 1][0], p[i - 1][1]); c.lineTo(p[i][0], p[i][1]); c.stroke(); }
}
/* a tentacle with suckers; s = the side with the suckers */
function btent(c, a, b, d, w, s) {
  var p = bcurve(a, b, d, 14), i;
  btaper(c, p, w, BA.o, 4);
  btaper(c, p, w, "#3d6f7a");
  c.fillStyle = "#a9e2d6";
  for (i = 2; i < 12; i += 2) { var x = p[i + 1][0] - p[i - 1][0], y = p[i + 1][1] - p[i - 1][1], L = Math.hypot(x, y) || 1, r = w * 0.17 * (1 - i / 20); c.beginPath(); c.arc(p[i][0] - (y / L) * w * 0.2 * s, p[i][1] + (x / L) * w * 0.2 * s, r, 0, 6.283); c.fill(); }
}
/* an almond eye with a green iris, op = how far it is open */
function beye(c, x, y, w, op, look) {
  if (op <= 0.02) return;
  c.save(); c.translate(x, y); c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(0, -w * 1.05 * op, w, 0); c.quadraticCurveTo(0, w * 1.05 * op, -w, 0); c.closePath();
  c.fillStyle = "#dff5ea"; c.fill(); c.save(); c.clip(); eoval(c, (look || 0) * w * 0.2, 0, w * 0.45, w * 0.45, "#2fbf8f"); eoval(c, (look || 0) * w * 0.2, 0, w * 0.1, w * 0.42, "#04100e"); c.restore();
  c.lineWidth = Math.max(1.6, w * 0.1); c.strokeStyle = BA.o; c.stroke(); c.restore();
}
/* a vine with thorns, u = how far it has grown */
function bvine(c, a, b, d, w, u) {
  if (u <= 0) return;
  var p = bcurve(a, b, d, 16, u), i;
  for (i = 2; i < p.length - 1; i += 2) { var x = p[i + 1][0] - p[i - 1][0], y = p[i + 1][1] - p[i - 1][1], L = Math.hypot(x, y) || 1, s = i % 4 ? 1 : -1, nx = (-y / L) * s, ny = (x / L) * s, h = w * (1.35 - i * 0.045); c.beginPath(); c.moveTo(p[i][0] - (x / L) * w * 0.35, p[i][1] - (y / L) * w * 0.35); c.lineTo(p[i][0] + nx * h, p[i][1] + ny * h); c.lineTo(p[i][0] + (x / L) * w * 0.35, p[i][1] + (y / L) * w * 0.35); c.closePath(); c.fillStyle = "#e9dcae"; c.fill(); c.lineWidth = 1.4; c.strokeStyle = BA.o; c.stroke(); }
  btaper(c, p, w, BA.o, 4);
  btaper(c, p, w, "#4c7d3c");
  c.save(); c.translate(-w * 0.12, -w * 0.12); btaper(c, p, w * 0.3, "#86bf5e"); c.restore();
}
function bflower(c, x, y, r, rot) {
  if (r < 0.5) return;
  for (var i = 0; i < 5; i++) { var a = rot + i * 1.2566; eoval(c, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.46 + 1.2, r * 0.46 + 1.2, BA.o); }
  for (i = 0; i < 5; i++) { a = rot + i * 1.2566; eoval(c, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.46, r * 0.46, "#f7b3c8"); }
  eoval(c, x, y, r * 0.3, r * 0.3, "#ffd65a");
}
/* petals that sail down: from x, y over dur */
function bpetals(c, t, t0, x, y, n, sp, fall, dur) {
  for (var i = 0; i < n; i++) {
    var u = KIT.seg(t, t0 + KIT.rnd(i) * dur * 0.4, t0 + dur * (0.6 + 0.4 * KIT.rnd(i + 3)));
    if (u <= 0 || u >= 1) continue;
    c.save(); c.globalAlpha = 1 - KIT.seg(u, 0.75, 1);
    c.translate(x + (KIT.rnd(i + 7) - 0.5) * 2 * sp * Math.sqrt(u) + Math.sin(u * 9 + i) * 5, y - 20 * Math.sin(Math.min(1, u * 2.4) * 3.14) + fall * u * u); c.rotate(u * 7 + i);
    eoval(c, 0, 0, 6.6, 4.2, BA.o); eoval(c, 0, 0, 5.4, 3, i % 3 ? "#e8577e" : "#f7b3c8"); c.restore();
  }
}
/* a flame that stands on the ground */
function bfire(c, x, y, h, w, sway) {
  if (h < 1) return;
  [["#e0321e", 1], ["#ff8a1e", 0.72], ["#ffe08a", 0.4]].forEach(function (q) { var H = h * q[1], V = w * q[1]; c.beginPath(); c.moveTo(x - V, y); c.quadraticCurveTo(x - V * 1.1, y - H * 0.5, x + sway * q[1], y - H); c.quadraticCurveTo(x + V * 1.1, y - H * 0.45, x + V, y); c.closePath(); c.fillStyle = q[0]; c.fill(); });
}
/* a light with a tail; f(u) = its place, u = 0 to 1 */
function bmote(c, f, u, col, r) {
  if (u <= 0 || u >= 1) return;
  for (var p = [], i = 9; i >= 0; i--) p.push(f(Math.max(0, u - i * 0.035)));
  c.globalAlpha = 0.45; KIT.trail(c, p, col, r * 1.7); c.globalAlpha = 0.9; KIT.trail(c, p.slice(4), "#fff", r * 0.8); c.globalAlpha = 1;
  KIT.orb(c, p[9][0], p[9][1], r, col); estar(c, p[9][0], p[9][1], r * 2, "#fff");
}
/* a circle of magic that lies on the ground */
function bcircle(c, x, y, r, a, turn, col) {
  if (a <= 0) return;
  c.globalAlpha = 0.22 * a; eoval(c, x, y, r, r * 0.27, col); c.globalAlpha = a; eoval(c, x, y, r, r * 0.27, col, 3.4); eoval(c, x, y, r * 0.72, r * 0.195, "#fff", 1.8);
  for (var i = 0; i < 6; i++) { var p = turn + i * 1.047; estar(c, x + Math.cos(p) * r * 0.86, y + Math.sin(p) * r * 0.23, r * 0.11, "#fff3b8"); }
  c.globalAlpha = 1;
}
/* smoke of the Stalker: dark with a lighter core */
function bsmoke(c, t, t0, x, y, n, r, dur) { apuff(c, t, t0, x, y, n, r, "#34304a", dur); apuff(c, t, t0 + 0.04, x + 3, y - 4, Math.ceil(n * 0.7), r * 0.72, "#8f8aa3", dur * 0.9); }
/* two slanted eyes in the dark */
function bstalk(c, x, y, z, a, col) {
  if (a <= 0) return;
  c.globalAlpha = a;
  [-1, 1].forEach(function (s) { c.beginPath(); c.moveTo(x + s * 3 * z, y); c.lineTo(x + s * 11 * z, y - 4.6 * z); c.lineTo(x + s * 10 * z, y + 1.6 * z); c.closePath(); c.fillStyle = col || "#f5f2ff"; c.fill(); });
  c.globalAlpha = 1;
}
/* a pale face that sings */
function bsoul(c, x, y, z, a) {
  if (a <= 0) return;
  c.save(); c.translate(x, y); c.scale(z, z); c.globalAlpha = a * 0.85;
  c.beginPath(); c.moveTo(-10, -2); c.bezierCurveTo(-11, -20, 11, -20, 10, -2); c.bezierCurveTo(9, 10, 5, 12, 2, 24); c.bezierCurveTo(-2, 14, -9, 12, -10, -2); c.closePath(); c.fillStyle = "#c9f5e6"; c.fill(); c.lineWidth = 2; c.strokeStyle = "#3f8f74"; c.stroke();
  eoval(c, -4, -6, 2.2, 3, "#0a2a20"); eoval(c, 4, -6, 2.2, 3, "#0a2a20"); eoval(c, 0, 3, 2.6, 4, "#0a2a20"); c.restore(); c.globalAlpha = 1;
}
/* a cut that crosses a point */
function bcut(c, t, t0, x, y, ang, L, col) {
  var u = KIT.seg(t, t0, t0 + 0.07), v = 1 - KIT.seg(t, t0 + 0.14, t0 + 0.42);
  if (u <= 0 || v <= 0) return;
  c.save(); c.translate(x, y); c.rotate(ang); [[col || "#a33a4d", 9], ["#fff", 5]].forEach(function (q) { var w = q[1] * v; c.beginPath(); c.moveTo(-L, 0); c.quadraticCurveTo(0, -w, -L + 2 * L * u, 0); c.quadraticCurveTo(0, w, -L, 0); c.fillStyle = q[0]; c.fill(); }); c.restore();
}
/* pieces that fly to both sides and stay on the ground for a moment */
function bbits(c, t, t0, x, y, n, sp, dur, fn) {
  var u = (t - t0) / dur, i, w = Math.min(1, u * 1.7);
  if (u <= 0 || u >= 1) return;
  for (i = 0; i < n; i++) {
    var s = ((i + 0.5) / n - 0.5) * 2 + 0.24 * (KIT.rnd(i + 3) - 0.5), h = 30 + 60 * KIT.rnd(i * 3 + 8);
    c.save(); c.globalAlpha = 1 - KIT.seg(u, 0.6, 1); c.translate(x + s * sp * w, y - 4 * h * w * (1 - w) + (3 - y) * w * w); c.rotate(w * (i % 2 ? 7 : -8)); fn(i); c.restore();
  }
}
/* all extra parts of the Worldbound version see-through */
function bextra(k, a) { k["k-xb"] = [0, 0, 0, 0, 0, 1, 1, a]; k["k-xf"] = [0, 0, 0, 0, 0, 1, 1, a]; return k; }

/* ---------------------------------------------------------------- attacks ---------------------------------------------------------------- */
ATK.stone = {
  n: "slams both fists into the ground, and a wave of rock rolls through everyone in front of it", hit: 1.8, end: 3.1, lag: 0.17,
  at: function (t, S) {
    var a = akf(t, [0.15, 0, 0.95, 1, 1.2, 1.06, 1.36, -0.12, 2.2, -0.06, 2.8, 0]), q = abump(t, 1.3, 1.37, 1.42, 1.75), u = abump(t, 0.4, 0.95, 1.2, 1.36), b = S && S.big ? 1 : 0;
    return { x: 16 * abump(t, 1.2, 1.36, 2, 2.7), y: -12 * u, r: akf(t, [0.2, 0, 0.95, -9, 1.2, -10, 1.36, 8, 2, 5, 2.7, 0]), sy: 1 - 0.13 * q, sx: 1 + 0.07 * q, k: { "k-ar": [-122 * a, 38, 2], "k-al": [-122 * a, 38, 2], "k-core": [0, 0, 8, 0, 0, 1 + 0.35 * abump(t, 0.8, 1.2, 1.5, 2.2)], "k-xb": [0, 0, 0, 0, 7 * u + 8 * q], "k-fr": [240 * KIT.ez(KIT.seg(t, 0.3, 2.6)) * b, 0, 0, 0, -16 * u] } };
  },
  fx: function (c, t, S) {
    var x0 = ARA + 60 * S.z, end = S.xs[S.xs.length - 1] + 46, i, x, T, u;
    cdust(c, t, 0.2, ARA, ARG, 8, 50 * S.z, 0.5); cdust(c, t, 1.36, ARA + 16, ARG, 14, 78 * S.z, 0.6);
    KIT.ring(c, t, 1.36, ARA + 30, ARG, 96 * S.z, "#fff3d0", 0.5, 5);
    if (S.big) for (i = 0; i < 4; i++) { u = abump(t, 1.38 + i * 0.05, 1.5 + i * 0.05, 2.1, 2.5); c.globalAlpha = u; KIT.trail(c, [[ARA + 20 + i * 14, ARG - 4], [ARA + 50 + i * 26, ARG + 5 - i * 3], [ARA + 74 + i * 34, ARG - 2 + (i % 2) * 6]], "#ff8a3c", 4); c.globalAlpha = 1; }
    /* back row first, then the front row; highest where it meets a target */
    [0, 1].forEach(function (row) {
      for (x = x0 + row * 8, i = 0; x < end; x += 17, i++) {
        T = S.tx(x, x0, 1.38); u = abump(t, T - 0.05, T + 0.05, T + 0.17, T + 0.5);
        if (u <= 0) continue;
        var near = Math.min.apply(null, S.xs.map(function (q) { return Math.abs(q - x); })), h = (30 + 14 * KIT.rnd(i + row * 9) + 40 * Math.max(0, 1 - near / 36)) * (row ? 0.62 : 1) * (S.big ? 1.25 : 1) * (S.miss && near < 36 ? 0.6 : 1);
        bslab(c, x, ARG + row * 7 - 2, 12.5, h * u, 12 * u, S.big && i % 2);
      }
    });
    S.xs.forEach(function (x, i) { var h = S.ht[i]; cdust(c, t, h - 0.04, x, ARG, 11, 52, 0.6); c.save(); c.translate(0, ARG); bbits(c, t, h - 0.02, x, -26, S.big ? 13 : 9, 78, 0.8, function (j) { cstone(c, 4 + (j % 3) * 2, "#9aa1a8"); }); c.restore(); if (!S.miss) KIT.flash(c, t, h, x, ARG - 34, 58, "#fff3d0", 0.2); if (S.big) KIT.burst(c, t, h, x, ARG - 24, FIRE, 12, 78, 0.6, 4); });
  },
};
ATK.sleet = {
  n: "sings, and in the dark water under its enemies eyes open and tentacles strike", hit: 1.8, end: 3.2, lag: 0.1,
  grab: function (t) { var a = abump(t, 1.05, 1.4, 1.74, 1.8); return { x: Math.sin(t * 46) * 2.4 * a, r: Math.sin(t * 31) * 4 * a }; },
  at: function (t, S) {
    var a = akf(t, [0.15, 0, 0.75, 1, 2.1, 1, 2.8, 0]), s = Math.sin(t * 19) * abump(t, 0.3, 0.6, 1.6, 2), k = { "k-tl": [-74 * a, -28, 4, 0, 6 * a], "k-tr": [74 * a, 30, 4, 0, 6 * a], "k-big": [0, 0, 0, 0, -8 * a, 1 + 0.5 * a] }, i;
    for (i = 0; i < 4; i++) k["k-hd" + (i ? ":" + i : "")] = [6 * s * (i % 2 ? 1 : -1), 0, 6, 0, -4 * a, 1 + (0.13 + 0.05 * (i % 2)) * a * (0.6 + 0.4 * Math.sin(t * 15 + i * 2))];
    return { y: 4 * a, sy: 1 - 0.07 * a + 0.03 * s, sx: 1 + 0.05 * a, r: 4 * abump(t, 1.62, 1.8, 2, 2.5), k: k };
  },
  fx: function (c, t, S) {
    var i, u;
    /* the song */
    for (i = 0; i < 5; i++) { u = KIT.seg(t, 0.4 + i * 0.2, 1.05 + i * 0.2); if (u > 0 && u < 1) { c.globalAlpha = 0.9 * (1 - u); eoval(c, ARA, ARG - 74 * S.z, (26 + 70 * u) * S.z, (20 + 52 * u) * S.z, i % 2 ? "#ffe27a" : "#8ff0d0", 3.4, -0.75, 0.75); } }
    c.globalAlpha = 1;
    S.xs.forEach(function (x, j) {
      var d = S.ht[j] - 1.8, v = t - d, p = akf(v, [0.65, 0, 1.15, 1, 2.35, 1, 2.8, 0]), m = S.big ? 6 : 4, w = S.big ? 13 : 11, hit = KIT.ez(KIT.seg(v, 1.66, 1.8)), up = akf(v, [1.18, 0, 1.55, 1, 2.2, 1, 2.65, 0]);
      if (S.big) { u = akf(v, [0.9, 0, 1.3, 1, 1.42, 1, 1.48, 0.1, 1.55, 1, 2.2, 1, 2.45, 0]); beye(c, x, ARG - 138, 34, u, 0); }
      if (p > 0) { c.globalAlpha = p; eoval(c, x, ARG + 1, 54 * p, 14 * p, "#8ff0d0"); eoval(c, x, ARG + 1, 50 * p, 12.4 * p, "#0a2a20"); c.globalAlpha = 1; eoval(c, x, ARG + 1, 34 * p, 8 * p, "#2f7f68", 1.6, v * 5, v * 5 + 4); }
      [[-34, 0, 8], [31, -4, 9], [4, 6, 10], [-10, -6, 6]].forEach(function (e, i) { beye(c, x + e[0] * p, ARG + 1 + e[1] * p, e[2], abump(v, 0.95 + i * 0.09, 1.08 + i * 0.09, 2.1, 2.3) * 0.85, 0.6); });
      if (up <= 0) return;
      for (i = 0; i < m; i++) {
        var s = i % 2 ? 1 : -1, r = Math.floor(i / 2), bx = x + s * (24 + r * 11), wv = Math.sin(v * 17 + i * 2) * 5 * (1 - hit), H = (108 - r * 22) * up, g = S.miss ? 26 : 4;
        btent(c, [bx, ARG + 3 - r * 2], [bx + s * (34 + 10 * hit), ARG - H * 0.72], [x + s * (30 + wv) * (1 - hit) + s * g * hit, ARG - H * (1 - hit) - (54 - r * 20) * up * hit], w - r * 1.6, s);
      }
      csplashAt(c, t, S.ht[j] - 0.5, x, 48, 20, 11); csplashAt(c, t, S.ht[j], x, 62, 30, 15);
      if (!S.miss) { KIT.flash(c, t, S.ht[j], x, ARG - 44, 62, "#8ff0d0", 0.24); KIT.ring(c, t, S.ht[j], x, ARG, 72, "#8ff0d0", 0.5, 4); }
    });
  },
};
function csplashAt(c, t, t0, x, w, h, n) { c.save(); c.translate(x, ARG); csplash(c, t, t0, 0, w, h, n); c.restore(); }
ATK.smoke = {
  n: "melts into smoke, creeps up and cuts through everyone in half a second", hit: 1.8, end: 3.25, over: 2, lag: 0.06,
  at: function (t, S) {
    var xs = (S && S.xs) || [ART], a = xs[0] - ARA - 92, b = xs[xs.length - 1] - ARA + (xs.length > 1 ? 32 : 66), d = KIT.seg(t, 1.66, 1.8 + 0.06 * (xs.length - 1) + 0.06), q = abump(t, 1.66, 1.71, 1.82, 1.96), r = KIT.ez(KIT.seg(t, 1.9, 2.1)), gone = t < 0.8 || t > 2.62;
    return {
      x: gone ? 0 : a + (b - a) * d, o: t < 0.8 ? 1 - KIT.seg(t, 0.3, 0.72) : t < 2.62 ? akf(t, [1.4, 0, 1.56, 1, 2.25, 1, 2.55, 0]) : KIT.seg(t, 2.66, 3), sx: (1 + 0.55 * q) * (1 + 0.25 * abump(t, 0.2, 0.7, 0.75, 0.9)), sy: 1 - 0.16 * q - 0.12 * abump(t, 1.45, 1.6, 1.64, 1.7), r: 9 * q,
      k: { "k-al": [-62 * abump(t, 1.42, 1.58, 1.66, 1.78) + 70 * abump(t, 1.66, 1.8, 2.1, 2.3), -18, -4], "k-ar": [-70 * abump(t, 1.42, 1.58, 1.64, 1.74) + 40 * abump(t, 1.68, 1.8, 2.1, 2.3), 20, -2], "k-scarf": [-24 * q - 8 * r * (1 - KIT.seg(t, 2.1, 2.3)), 15, -14, 0, 0, 1, t > 1.66 && t < 2.5 ? -1 : 1], "k-sh": [0, 0, 0, 0, 0, 1, 1, S && S.big && t > 1.4 && t < 2.62 ? 0 : 1] },
    };
  },
  fx: function (c, t, S) {
    var x0 = S.xs[0] - 92, i, u;
    bsmoke(c, t, 0.25, ARA, ARG - 34 * S.z, 15, 66 * S.z, 0.85); bsmoke(c, t, 0.4, ARA, ARG - 8, 12, 62 * S.z, 0.8);
    /* only a trail and a pair of eyes on the way */
    for (i = 0; i < 9; i++) bsmoke(c, t, 0.72 + i * 0.08, ARA + (x0 - ARA) * (i / 8), ARG - 10 - 10 * KIT.rnd(i), 6, 24 * S.z, 0.55);
    u = KIT.seg(t, 0.75, 1.42); bstalk(c, ARA + (x0 - ARA) * u, ARG - 54 * S.z + Math.sin(u * 16) * 5, S.z * 1.15, abump(t, 0.72, 0.84, 1.4, 1.52));
    bsmoke(c, t, 1.38, x0, ARG - 30, 11, 48 * S.z, 0.5);
    var end = S.xs[S.xs.length - 1] + (S.xs.length > 1 ? 32 : 66), v = KIT.seg(t, 1.66, 1.86), w = 1 - KIT.seg(t, 1.84, 2.15);
    if (v > 0 && w > 0) [[-54, 20], [-34, 32], [-16, 18]].forEach(function (q) { c.globalAlpha = 0.6 * w; KIT.trail(c, [[x0 + (end - x0) * Math.max(0, v - 0.6), ARG + q[0] * S.z], [x0 + (end - x0) * v, ARG + q[0] * S.z]], "#34304a", q[1] * w * 0.7); });
    c.globalAlpha = 1;
    S.xs.forEach(function (x, i) {
      var h = S.ht[i], y = ARG - 42;
      /* its three shadows cut too */
      if (S.big) [[-0.12, -90, -40, 0.5], [0.1, 96, -30, -0.6], [0.18, 0, -120, 1.5]].forEach(function (q, j) { var T = h + q[0], u = KIT.seg(t, T - 0.14, T + 0.1), a = abump(t, T - 0.2, T - 0.1, T + 0.04, T + 0.22), X = x + q[1] * (1 - 2 * u), Y = y + q[2] * (1 - 2 * u); if (a > 0) { c.globalAlpha = a * 0.7; eoval(c, X, Y, 20, 26, "#4b4664"); bstalk(c, X, Y - 5, 1, a, "#ff8da0"); } bcut(c, t, T, x, y, q[3], 60, "#ff8da0"); });
      if (S.miss) { KIT.spark(c, t, h - 0.03, x - 24, y, 12, "#fff"); bcut(c, t, h - 0.04, x - 22, y, -0.7, 34, "#8f8aa3"); return; }
      bcut(c, t, h - 0.05, x, y, -0.72, 62); bcut(c, t, h + 0.03, x, y, 0.66, 62); KIT.flash(c, t, h, x, y, 52, "#ffd5dd", 0.18); KIT.burst(c, t, h, x, y, ["#a33a4d", "#fff", "#8f8aa3"], 11, 64, 0.5, 3.6);
    });
    bsmoke(c, t, 2.24, end, ARG - 30, 13, 56 * S.z, 0.7); bsmoke(c, t, 2.6, ARA, ARG - 30 * S.z, 14, 60 * S.z, 0.7);
  },
};
ATK.spark = {
  n: "pounces with both claws and then breathes a storm of fire over everyone", hit: 1.8, end: 3.2, lag: 0.08, pre: [1.12, 1.34],
  at: function (t, S) {
    var xs = (S && S.xs) || [ART], X = xs[0] - ARA - 66, fly = abump(t, 0.2, 0.55, 0.85, 1.04), back = abump(t, 2.36, 2.55, 2.75, 3), f = Math.sin(t * 24) * Math.max(fly, back, 0.25 * abump(t, 1.5, 1.7, 2.2, 2.4)), a = abump(t, 0.95, 1.05, 1.12, 1.26), b = abump(t, 1.18, 1.27, 1.34, 1.46), br = abump(t, 1.62, 1.72, 2.2, 2.38), inh = abump(t, 1.4, 1.54, 1.6, 1.7), up = abump(t, 0.2, 0.6, 0.8, 1.02);
    return {
      x: X * akf(t, [0.3, 0, 1.02, 1, 2.36, 1, 2.92, 0]) - 12 * inh, y: -42 * up - 30 * back, r: 12 * fly + 9 * a + 9 * b - 13 * inh + 9 * br - 9 * back, sx: 1 + 0.06 * inh, sy: 1 + 0.05 * inh,
      k: { "k-wr": [-26 * f - 16 * up + 18 * br, 8, -4], "k-wl": [-26 * f - 16 * up + 18 * br, 8, -4], "k-ar": [-118 * abump(t, 0.72, 0.95, 1.04, 1.14) + 30 * a, 20, -8], "k-al": [-118 * abump(t, 1.0, 1.18, 1.26, 1.36) + 30 * b, 20, -8], "k-head": [9 * a - 9 * b, 0, -17, 8 * br, -5 * inh, 1 + 0.12 * br + 0.06 * inh], "k-heart": [0, 0, 8, 0, 0, 1 + 0.45 * Math.max(inh, br)], "k-tail": [18 * f, 0, 24], "k-halo": [0, 0, -14, 0, 0, 1 + 0.25 * br + 0.04 * f] },
    };
  },
  fx: function (c, t, S) {
    var P = this.at(t, S), z = S.z, i, u; P.x -= (S.z + S.zd - 2) * 34;
    var q = apt(P, "k-head", 7, -21), L = S.xs[S.xs.length - 1];
    for (i = 0; i < 10; i++) { u = 0.3 + i * 0.07; var B = this.at(u, S); apuff(c, t, u, ARA + B.x - 14, ARG + B.y - 26 * z, 4, 24, i % 2 ? "#ff8a1e" : "#e0321e", 0.4); }
    cdust(c, t, 1.02, ARA + P.x, ARG, 11, 52, 0.45);
    [[1.12, -0.75], [1.34, 0.75]].forEach(function (k) { [-15, 0, 15].forEach(function (d) { bcut(c, t, k[0] - 0.03, S.xs[0] - (S.miss ? 22 : 0) + d * 0.9, ARG - 44 + d * 0.5 * (k[1] < 0 ? 1 : -1), k[1], 36, "#ff8a1e"); }); KIT.burst(c, t, k[0], S.xs[0] - 8, ARG - 44, FIRE, 8, 48, 0.4, 3.4); });
    KIT.flash(c, t, 1.44, ARA + P.x, ARG - 46 * z, 60 * z, "#ffb52e", 0.3);
    /* the fire opens like a fan and reaches the last one */
    ebreath(c, t, 1.64, 2.4, q, L + (S.miss && S.xs.length < 2 ? -18 : 34), ARG - 34, ["#ff4a1a", "#ff8a1e", "#ffc23a", "#fff0b0"], 3, 62, S.big ? 116 : 92);
    S.xs.forEach(function (x, i) {
      var h = S.ht[i]; if (!S.miss) eboom(c, t, h, x, ARG - 38, S.big ? 58 : 46);
      for (var j = 0; j < 5; j++) { var a = abump(t, h + 0.05 + j * 0.03, h + 0.2, h + 0.6, h + 0.95 - j * 0.04); bfire(c, x - 34 + j * 17, ARG + 2 - (j % 2) * 4, (S.miss ? 18 : 30 + (j % 3) * 9) * a * (S.big ? 1.3 : 1), 9, Math.sin(t * 21 + j * 2) * 5); }
      if (S.big && !S.miss) { a = abump(t, h, h + 0.12, h + 0.3, h + 0.6); bfire(c, x, ARG + 2, 150 * a, 24 * a, Math.sin(t * 24) * 9); }
    });
  },
};
ATK.nature = {
  n: "drives its arms into the soil, and thorny vines burst up under everyone, lift them and strike", hit: 1.8, end: 3.2, lag: 0.1,
  grab: function (t, stop) { var a = abump(t, 1.36, 1.54, 1.68, 1.8); return { x: Math.sin(t * 40) * 1.6 * a, y: stop ? 0 : -34 * a, r: 9 * a }; },
  at: function (t, S) {
    var a = akf(t, [0.15, 0, 0.55, 1, 2.05, 1, 2.75, 0]), p = Math.sin(t * 22) * 0.5 * abump(t, 0.6, 0.8, 1.2, 1.4), h = abump(t, 1.62, 1.78, 2, 2.4), r = abump(t, 1.2, 1.5, 1.6, 1.72);
    return { y: 4 * a, r: 7 * a * (1 - h) - 9 * r + 9 * h, sy: 1 - 0.06 * a, k: { "k-vl": [-64 * a - 6 * p, -14, -4, 0, 12 * a], "k-vr": [64 * a + 6 * p, 14, -4, 0, 12 * a], "k-rose": [16 * a - 34 * r + 14 * h, 0, -20, 0, 0, 1 + 0.16 * h], "k-root": [0, 0, 34, 0, 0, 1 + 0.12 * a], "k-crown": [16 * a - 34 * r + 14 * h, 0, -20], "k-xb": [2.5 * p, 0, 42], "k-pod": [0, 0, 0, 0, -5 * h] } };
  },
  fx: function (c, t, S) {
    var x0 = ARA + 46 * S.z, L = S.xs[S.xs.length - 1], i, x, T, u;
    [-1, 1].forEach(function (s) { cdust(c, t, 0.46, ARA + s * 44 * S.z, ARG, 7, 28, 0.5); });
    /* something crawls under the ground */
    for (x = x0, i = 0; x < L - 20; x += 11, i++) { T = 0.62 + ((x - x0) / (L - x0)) * 0.72; u = abump(t, T, T + 0.08, T + 0.14, T + 0.42); if (u > 0) { eoval(c, x, ARG + 4, 13, 10 * u + 1, "#3b2a1c"); eoval(c, x, ARG + 4, 11, 8 * u, "#7a5a3a"); KIT.trail(c, [[x - 4, ARG - 8 * u + 3], [x, ARG - 11 * u], [x + 5, ARG - 7 * u + 3]], "#4c7d3c", 3); } }
    S.xs.forEach(function (x, j) {
      var d = S.ht[j] - 1.8, v = t - d, hole = akf(v, [1.28, 0, 1.42, 1, 2.5, 1, 2.9, 0]);
      if (hole > 0) { eoval(c, x, ARG + 1, 42 * hole, 9 * hole, "#5f4a34"); eoval(c, x, ARG + 1, 34 * hole, 6 * hole, "#1c1210"); }
      cdust(c, v, 1.36, x, ARG, 11, 46, 0.55);
      var g = akf(v, [1.34, 0, 1.56, 1, 2.3, 1, 2.75, 0]), w = KIT.ez(KIT.seg(v, 1.66, 1.8)), tip = S.miss ? 24 : 0;
      if (g > 0) {
        /* small ones hold the target, the big one swings down */
        [-1, 1].forEach(function (s) { bvine(c, [x + s * 26, ARG + 3], [x + s * 44, ARG - 44], [x + s * (S.miss ? 26 : 8), ARG - (S.miss ? 30 : 48) + 14 * w], 7, g); });
        (S.big ? [1, -1] : [1]).forEach(function (s) {
          var X = x + s * (34 - (40 - tip) * w), Y = ARG - 158 + 118 * w;
          bvine(c, [x + s * 30, ARG + 3], [x + s * (72 + 8 * w), ARG - 96 - 44 * w], [X, Y], 13, g);
          if (g > 0.9) bflower(c, X, Y, 11, v * 3 * s);
        });
        if (S.big) for (i = 0; i < 7; i++) { u = abump(v, 1.74 + i * 0.02, 1.84 + i * 0.02, 2.2, 2.5); c.beginPath(); c.moveTo(x - 48 + i * 16 - 5, ARG + 4); c.lineTo(x - 48 + i * 16 + (i - 3) * 3, ARG - (22 + (i % 2) * 13) * u + 4); c.lineTo(x - 48 + i * 16 + 5, ARG + 4); c.closePath(); c.fillStyle = "#e9dcae"; c.fill(); c.lineWidth = 2; c.strokeStyle = BA.o; if (u > 0.05) c.stroke(); }
      }
      if (!S.miss) { KIT.flash(c, v, 1.8, x, ARG - 40, 56, "#d9f5a0", 0.2); KIT.ring(c, v, 1.8, x, ARG, 70, "#fff", 0.45, 4); }
      bpetals(c, v, 1.8, x, ARG - 52, S.big ? 16 : 10, 74, 48, 1.1);
    });
  },
};
var ORBC = ["#9f7bff", "#7de8ff", "#ffb8f0", "#8fa8ff", "#c9ff9a", "#ffe08a"];
ATK.arcana = {
  n: "calls its stars together and fires them all, then drops a comet on every enemy", hit: 1.8, end: 3.15, lag: 0.09, pre: [1.22, 1.34, 1.46, 1.58],
  at: function (t, S) {
    var a = akf(t, [0.15, 0, 0.6, 1, 2, 1, 2.6, 0]), q = abump(t, 1.42, 1.6, 1.68, 1.8), h = abump(t, 1.68, 1.8, 2, 2.4), s = Math.sin(t * 6) * a, b = S && S.big;
    return { y: -20 * a + 2.5 * s, r: -5 * q + 7 * h, k: { "k-al": [-10 * a + 20 * h, -20, -6, 0, -11 * a + 8 * h], "k-ar": [-46 * q + 14 * h, 20, -6], "k-comet": [0, 42, -26, 0, 0, Math.max(0.001, akf(t, [1.3, 1, 1.46, 1.5, 1.54, 0.001, 2.4, 0.001, 2.75, 1]))], "k-ring": [200 * KIT.ez(KIT.seg(t, 0.2, 2.4)), 0, 0, 0, 0, 1 + 0.45 * a], "k-body": [0, 0, 0, 0, 0, 1, 1 + 0.04 * s], "k-c1": [b ? 120 * KIT.ez(KIT.seg(t, 0.2, 2.6)) : 0, 0, 0], "k-c2": [b ? -180 * KIT.ez(KIT.seg(t, 0.2, 2.6)) : 0, 0, 0], "k-bk": [10 * s, 0, 0, 0, -7 * a] } };
  },
  fx: function (c, t, S) {
    var P = this.at(t, S), z = S.z, m = apt(P, 0, 0, -18), n = S.big ? 12 : 7, i, u, M = S.xs.length;
    bcircle(c, ARA, ARG, 60 * z, abump(t, 0.15, 0.5, 2, 2.5), t * 2, "#6f6bff");
    S.xs.forEach(function (x, i) { bcircle(c, x, ARG, 52, abump(t, 0.6 + i * 0.1, 1, S.ht[i] + 0.1, S.ht[i] + 0.6), -t * 2.4, "#9f7bff"); });
    for (i = 0; i < n; i++) {
      var t0 = 0.88 + (i * 0.48) / (n - 1), a = i * (6.283 / n) + Math.min(t, t0) * 3.4, r = 66 * z * KIT.ez(KIT.seg(t, 0.25 + i * 0.03, 0.6 + i * 0.03)), x1 = S.xs[i % M] + (S.miss ? -24 : 0), y1 = ARG - 30 - 26 * KIT.rnd(i), col = ORBC[i % 6], sx = m[0] + Math.cos(a) * r, sy = m[1] + Math.sin(a) * r * 0.72;
      if (t < t0) { if (t > 0.25 + i * 0.03) KIT.orb(c, sx, sy, 6, col); continue; }
      u = KIT.seg(t, t0, t0 + 0.34);
      bmote(c, (function (sx, sy, x1, y1, h) { return function (u) { var e = u * u * (2 - u); return [sx + (x1 - sx) * e, sy + (y1 - sy) * e - Math.sin(e * 3.14) * h]; }; })(sx, sy, x1, y1, 30 + 46 * KIT.rnd(i + 5)), u, col, 6);
      KIT.burst(c, t, t0 + 0.34, x1, y1, [col, "#fff"], 8, 42, 0.4, 3.6); KIT.flash(c, t, t0 + 0.34, x1, y1, 26, col, 0.2);
    }
    S.xs.forEach(function (x, i) {
      var h = S.ht[i], e = KIT.seg(t, h - 0.34, h), X = x - 150 * (1 - e), Y = ARG - 40 - 210 * (1 - e), r = S.big ? 17 : 13;
      if (e > 0 && e < 1) { for (var j = 14; j > 0; j--) { c.globalAlpha = 0.65 * (1 - j / 15); eoval(c, X - j * 7, Y - j * 9.8, r * (1 - j / 18), r * (1 - j / 18), j % 2 ? "#8fd8ff" : "#6f6bff"); } c.globalAlpha = 1; eoval(c, X, Y, r + 2, r + 2, BA.o); eoval(c, X, Y, r, r, "#fff3b8"); estar(c, X, Y, r * 1.5, "#fff"); }
      KIT.flash(c, t, h, x, ARG - 40, S.big ? 110 : 84, "#cfe0ff", 0.34); KIT.ring(c, t, h, x, ARG, S.big ? 100 : 78, "#8fd8ff", 0.55, 5);
      KIT.burst(c, t, h, x, ARG - 38, ["#fff3b8", "#8fd8ff", "#9f7bff", "#fff"], S.big ? 24 : 16, 92, 0.75, 4.6); apuff(c, t, h, x, ARG - 14, 10, 50, "#6f6bff", 0.7);
    });
  },
};

/* ---------------------------------------------------------------- blocks ---------------------------------------------------------------- */
DEFN.stone = {
  n: "crosses its arms of rock and does not move an inch",
  at: function (u) { return { sy: 1 - 0.04 * u, k: { "k-ar": [66 * u, 38, 2, -24 * u, -6 * u], "k-al": [66 * u, 38, 2, -24 * u, -6 * u] } }; },
  fx: function (c, u, t, h, z) { KIT.spark(c, t, h - 0.02, ART - 46 * z, ARG - 36 * z, 12, "#ffe9a0"); c.save(); c.translate(ART - 40 * z, ARG); bbits(c, t, h, 0, -40, 6, 34, 0.6, function () { cstone(c, 4, "#9aa1a8"); }); c.restore(); },
};
DEFN.sleet = {
  n: "folds its tentacles in front of its faces like a wall",
  at: function (u, t) { return { x: -3 * u, sx: 1 - 0.05 * u, sy: 1 + 0.03 * u, k: { "k-tl": [68 * u + 3 * Math.sin(t * 24) * u, -28, 4], "k-tr": [-68 * u, 30, 4], "k-eye": [0, 0, 0, 0, 0, 1, 1, 1] } }; },
  fx: function (c, u, t, h, z) { var x = ART - 44 * z; [0, 1].forEach(function (i) { if (u > 0.05) btent(c, [x - 6 + i * 16, ARG + 3], [x - 26 + i * 14, ARG - 60 * z * u], [x + 12 + i * 12, ARG - (92 - i * 16) * z * u], 12, 1); }); csplashAt(c, t, h, x, 34, 16, 9); },
};
DEFN.smoke = {
  n: "turns to smoke, and the blow goes right through", away: 1,
  at: function (u, t) { return { o: 1 - 0.82 * u, x: 5 * Math.sin(t * 20) * u, sx: 1 + 0.24 * u, sy: 1 - 0.05 * u }; },
  fx: function (c, u, t, h, z) { bsmoke(c, t, h - 0.28, ART, ARG - 34 * z, 14, 58 * z, 0.9); bstalk(c, ART - 4, ARG - 66 * z, z * 1.1, u); },
};
DEFN.spark = {
  n: "wraps itself in its burning wings",
  at: function (u, t) { var f = Math.sin(t * 28) * u; return { x: -3 * u, k: { "k-wr": [84 * u + 3 * f, 10, -6, -16 * u, 0], "k-wl": [84 * u - 3 * f, 10, -6, -16 * u, 0], "k-head": [8 * u, 0, -17, 0, 6 * u] } }; },
  fx: function (c, u, t, h, z) { for (var i = 0; i < 5; i++) bfire(c, ART - (62 - i * 9) * z, ARG + 1 - (i % 2) * 4, (34 + (i % 3) * 12) * u * z, 9, Math.sin(t * 22 + i) * 6); KIT.burst(c, t, h, ART - 48 * z, ARG - 44 * z, FIRE, 12, 48, 0.5, 3.6); },
};
DEFN.nature = {
  n: "pulls up a hedge of thorns and closes its rose",
  at: function (u) { return { x: -3 * u, k: { "k-vl": [-26 * u, -14, -4, 18 * u, 0], "k-vr": [-20 * u, 14, -4], "k-rose": [-12 * u, 0, -20, 0, 8 * u, 1 - 0.3 * u], "k-crown": [-12 * u, 0, -20, 0, 14 * u] } }; },
  fx: function (c, u, t, h, z) { var x = ART - 50 * z; [[-10, 8, 74], [4, -14, 92], [16, 6, 66]].forEach(function (q) { bvine(c, [x + q[0], ARG + 3], [x + q[0] * 2 - 14, ARG - q[2] * 0.6 * z], [x + q[1], ARG - q[2] * z], 9, u); }); bpetals(c, t, h, x, ARG - 50 * z, 7, 36, 44, 0.9); },
};
DEFN.arcana = {
  n: "raises a shield of starlight",
  at: function (u, t) { return { y: -8 * u, k: { "k-al": [8 * u, -20, -6, 0, -9 * u], "k-ring": [90 * u, 0, 0, 0, 0, 1 + 0.5 * u], "k-comet": [0, 42, -26, 0, 0, 1 + 0.3 * u + 0.1 * Math.sin(t * 26) * u] } }; },
  fx: function (c, u, t, h, z) { if (u <= 0) return; var x = ART, y = ARG - 44 * z; c.globalAlpha = 0.2 * u; eoval(c, x, y, 66 * z, 66 * z, "#8fa8ff"); c.globalAlpha = u; eoval(c, x, y, 66 * z, 66 * z, "#cfe0ff", 4); for (var i = 0; i < 9; i++) estar(c, x + Math.cos(i * 0.698 + t * 1.6) * 66 * z, y + Math.sin(i * 0.698 + t * 1.6) * 66 * z, 7, "#fff"); c.globalAlpha = 1; KIT.flash(c, t, h, x - 62 * z, y, 44, "#fff", 0.24); KIT.spark(c, t, h, x - 62 * z, y, 12, "#cfe0ff"); },
};

/* ---------------------------------------------------------------- deaths ---------------------------------------------------------------- */
DIE.stone = {
  n: "cracks, loses both arms and crumbles into a heap of rock", t: 2.5,
  at: function (v) {
    var q = abump(v, 0, 0.1, 1, 1.35), fall = function (a) { var u = KIT.seg(v, a, a + 0.34); return u * u; }, a = fall(0.45), b = fall(0.75), f = KIT.seg(v, 1.15, 1.6), g = f * f;
    return { x: Math.sin(v * 58) * 2.4 * q, r: 5 * abump(v, 0.7, 0.95, 1.1, 1.3) * -1, sy: 1 - 0.78 * g, sx: 1 + 0.2 * g, o: afade(v, 1.52, 1.66), k: bextra({ "k-al": [38 * a, 50, 30, 9 * a, 6 * a, 1, 1, afade(v, 1.1, 1.4)], "k-ar": [38 * b, 50, 30, 9 * b, 6 * b, 1, 1, afade(v, 1.2, 1.5)], "k-core": [0, 0, 8, 0, 0, 1 + 0.5 * abump(v, 0, 0.5, 1, 1.4)], "k-eye": [0, 0, 0, 0, 0, 1, 1, v > 0.9 && v < 0.98 ? 0.9 : afade(v, 0.82, 1.1)] }, afade(v, 0.6, 1.2)) };
  },
  fx: function (c, v, z) {
    [[0.78, 48], [1.08, -48]].forEach(function (q) { cdust(c, v, q[0], ART + q[1] * z, ARG, 9, 34 * z, 0.5); });
    var u = KIT.seg(v, 1.28, 1.5) * afade(v, 2.15, 2.5), i;
    c.globalAlpha = afade(v, 2.15, 2.5);
    [[-52, 14, 20], [44, 15, 23], [-26, 17, 36], [22, 18, 40], [0, 20, 50], [-40, 11, 14], [36, 12, 15], [8, 14, 22]].forEach(function (q, i) { if (u > 0) bslab(c, ART + q[0] * z, ARG + (i > 4 ? 5 : 0), q[1] * z, q[2] * z * Math.min(1, u * 1.5), (i % 2 ? 5 : -5) * z, 0); });
    c.globalAlpha = 1;
    c.save(); c.translate(ART, ARG); bbits(c, v, 0.3, 0, -70 * z, 6, 50, 0.7, function () { cstone(c, 5, "#9aa1a8"); }); bbits(c, v, 1.24, 0, -60 * z, 16, 104 * z, 0.9, function (i) { cstone(c, 5 + (i % 3) * 3, "#8b9198"); }); c.restore();
    for (i = 0; i < 3; i++) cdust(c, v, 1.3 + i * 0.09, ART + (i - 1) * 34 * z, ARG - 6, 12, 52 * z, 0.75); KIT.ring(c, v, 1.44, ART, ARG, 100 * z, DUST, 0.5, 5);
  },
};
DIE.sleet = {
  n: "falls silent voice by voice and melts, and the singers are free", t: 2.5,
  at: function (v) {
    var m = KIT.ez(KIT.seg(v, 0.85, 1.85)), k = bextra({ "k-tl": [-88 * KIT.ez(KIT.seg(v, 0.1, 0.7)), -28, 4, 0, 6], "k-tr": [88 * KIT.ez(KIT.seg(v, 0.3, 0.95)), 30, 4, 0, 6], "k-eye": [0, 0, 0, 0, 0, 1, 1, afade(v, 0.5, 0.95)] }, afade(v, 0.3, 1)), i;
    for (i = 0; i < 4; i++) k["k-hd" + (i ? ":" + i : "")] = [(i % 2 ? 24 : -24) * KIT.seg(v, i * 0.18, i * 0.18 + 0.3), 0, 6, 0, 3 * KIT.seg(v, i * 0.18, i * 0.18 + 0.3), 1 - 0.14 * KIT.seg(v, i * 0.18, i * 0.18 + 0.3)];
    return { r: 3 * Math.sin(v * 16) * afade(v, 0.4, 0.9), sy: 1 - 0.88 * m, sx: 1 + 0.34 * m, o: afade(v, 1.7, 2), k: k };
  },
  fx: function (c, v, z) {
    var p = akf(v, [0.7, 0, 1.7, 1, 2, 1, 2.45, 0.2]), a = afade(v, 2.05, 2.45), i;
    if (p > 0) { c.globalCompositeOperation = "destination-over"; c.globalAlpha = a; eoval(c, ART, ARG + 1, 84 * z * p, 14 * z * p, "#2f7f68", 3); eoval(c, ART, ARG + 1, 84 * z * p, 14 * z * p, "#173c3a"); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
    for (i = 0; i < 12; i++) { var u = KIT.seg(v, 0.8 + i * 0.07, 1.3 + i * 0.07); if (u > 0 && u < 1) eoval(c, ART + (KIT.rnd(i) - 0.5) * 96 * z, ARG - 60 * z * (1 - u * u) * KIT.rnd(i + 4), 4, 6, "#4f9484"); }
    for (i = 0; i < 6; i++) { u = KIT.seg(v, 0.75 + i * 0.13, 1.8 + i * 0.13); if (u > 0 && u < 1) bsoul(c, ART + [-34, 34, 0, 8, -40, 42][i] * z * (1 + 0.5 * u) + Math.sin(u * 7 + i) * 7, ARG - [50, 48, 76, 34, 16, 16][i] * z - 96 * KIT.ez(u), z * (0.8 + 0.25 * u), Math.sin(u * 3.14)); }
    csplashAt(c, v, 1.62, ART, 70 * z, 14, 13);
  },
};
DIE.smoke = {
  n: "drops its knives, and the wind carries away what was under the cloak", t: 2.5,
  at: function (v) {
    var d = function (a) { var u = KIT.seg(v, a, a + 0.35); return u * u; }, u = KIT.seg(v, 0.95, 1.7), w = Math.sin(v * 13) * KIT.seg(v, 0.4, 1);
    return { y: -8 * KIT.ez(u), k: bextra({ "k-al": [-50 * d(0.12), -40, 30, 4 * d(0.12), 20 * d(0.12), 1, 1, afade(v, 1.3, 1.7)], "k-ar": [50 * d(0.34), 40, 34, -2 * d(0.34), 14 * d(0.34), 1, 1, afade(v, 1.4, 1.8)], "k-scarf": [-30 * u + 9 * w, 15, -14, 60 * u, -70 * u, 1, 1, afade(v, 1.3, 1.8)], "k-body": [4 * w, 0, 34, 0, 0, 1 + 0.2 * u, 1 - 0.4 * u, 1 - u], "k-bnd": [0, 0, 0, 0, 0, 1, 1, afade(v, 0.9, 1.3)], "k-sm": [0, 0, 40, 0, 0, 1 + 0.3 * KIT.seg(v, 0.8, 2), 1, afade(v, 1.4, 2)], "k-eye": [0, 0, 0, 0, 0, 1, 1, v > 1.9 ? 0 : v > 1.62 && v < 1.72 ? 0 : 1] }, afade(v, 0.2, 0.8)) };
  },
  fx: function (c, v, z) { for (var i = 0; i < 9; i++) bsmoke(c, v, 0.7 + i * 0.13, ART + (KIT.rnd(i) - 0.5) * 50 * z - 12 * i * 0.4, ARG - (14 + 60 * KIT.rnd(i + 3)) * z, 8, 44 * z, 0.75); KIT.spark(c, v, 0.46, ART + 42 * z, ARG - 2, 6, "#fff"); KIT.spark(c, v, 0.68, ART - 42 * z, ARG - 2, 6, "#fff"); bstalk(c, ART - 1 * z, ARG - 64 * z, z, abump(v, 1.96, 2.02, 2.14, 2.24)); bsmoke(c, v, 2.1, ART, ARG - 60 * z, 7, 26 * z, 0.4); },
};
DIE.spark = {
  n: "burns up its own wings, bursts and goes out like a coal", t: 2.5,
  at: function (v) {
    var w = KIT.seg(v, 0.15, 0.95), q = abump(v, 0.3, 1.1, 1.2, 1.3), h = Math.sin(v * 30);
    return { x: 2 * h * q, y: -10 * q, r: 5 * Math.sin(v * 9) * afade(v, 0.5, 1), o: v < 1.28 ? 1 : 0, w: 0.8 * KIT.seg(v, 1.12, 1.28), k: bextra({ "k-wr": [40 * w, 10, -6, 0, 0, Math.max(0.05, 1 - 0.85 * w), 1, afade(v, 0.7, 0.95)], "k-wl": [30 * w, 10, -6, 0, 0, Math.max(0.05, 1 - 0.85 * w), 1, afade(v, 0.6, 0.9)], "k-heart": [0, 0, 8, 0, 0, 1 + 0.7 * q + 0.15 * h * q], "k-head": [-16 * q, 0, -17], "k-ar": [-90 * q, 20, -8], "k-al": [-90 * q, 20, -8], "k-tail": [0, 0, 24, 0, 0, 1 - 0.8 * w] }, afade(v, 0.6, 1.1)) };
  },
  fx: function (c, v, z) {
    var i, u = KIT.seg(v, 1.3, 1.45), a = afade(v, 2.25, 2.5);
    for (i = 0; i < 9; i++) apuff(c, v, 0.15 + i * 0.09, ART + (i % 2 ? 1 : -1) * (54 - i * 3) * z, ARG - (66 - i * 3) * z, 4, 24 * z, i % 3 ? "#ff8a1e" : "#8a4a3a", 0.45);
    if (u > 0) { c.globalAlpha = a; [[-28, 9], [24, 10], [0, 17], [-12, 13], [13, 14]].forEach(function (q, i) { eoval(c, ART + q[0] * z, ARG - 2, 19 * z, q[1] * u * z + 2, BA.o); eoval(c, ART + q[0] * z, ARG - 2, 17 * z, q[1] * u * z, i % 2 ? "#4a3a3e" : "#38292e"); }); for (i = 0; i < 6; i++) { c.globalAlpha = a * afade(v, 1.6 + i * 0.1, 2 + i * 0.07); eoval(c, ART + (i * 12 - 30) * z, ARG - (4 + 8 * KIT.rnd(i)) * z, 4 * z, 2.6 * z, "#ff8a1e"); } c.globalAlpha = 1; bfire(c, ART, ARG - 14 * z, 24 * z * abump(v, 1.5, 1.65, 1.85, 2.05), 7 * z, 4 * Math.sin(v * 20)); }
    eboom(c, v, 1.27, ART, ARG - 48 * z, 88 * z); KIT.ring(c, v, 1.27, ART, ARG, 120 * z, "#ffb52e", 0.55, 6); KIT.burst(c, v, 1.27, ART, ARG - 48 * z, FIRE, 24, 130 * z, 0.9, 5);
    for (i = 0; i < 4; i++) apuff(c, v, 2 + i * 0.05, ART, ARG - (20 + i * 9) * z, 3, 12 * z, SMOKE, 0.5);
  },
};
DIE.nature = {
  n: "drops its petals and withers, and a new sprout comes up where it stood", t: 2.5,
  at: function (v) {
    var a = KIT.ez(KIT.seg(v, 0.2, 0.95)), b = KIT.ez(KIT.seg(v, 0.95, 1.65));
    return { r: 3 * Math.sin(v * 11) * afade(v, 0.5, 1), sx: 1 - 0.22 * b, sy: 1 - 0.72 * b, o: afade(v, 1.5, 1.85), k: bextra({ "k-rose": [48 * a, 0, -20, 0, 8 * a, 1 - 0.42 * a], "k-crown": [48 * a, 0, -20], "k-vl": [-88 * a, -14, -4, 2, 8 * a], "k-vr": [88 * a, 14, -4, -2, 8 * a], "k-root": [0, 0, 38, 0, 0, 1 + 0.15 * b] }, afade(v, 0.5, 1.3)) };
  },
  fx: function (c, v, z) {
    bpetals(c, v, 0.05, ART, ARG - 82 * z, 20, 76 * z, 78 * z, 1.7); cdust(c, v, 1.5, ART, ARG, 10, 50 * z, 0.6);
    var u = KIT.ez(KIT.seg(v, 1.6, 2)), a = afade(v, 2.3, 2.5);
    if (u > 0) { c.globalAlpha = a; eoval(c, ART, ARG + 1, 18 * u, 4 * u, "#5f4a34"); eline(c, bcurve([ART, ARG], [ART + 7, ARG - 14], [ART, ARG - 28 * u], 6), "#6fae4e", 4); [-1, 1].forEach(function (s) { c.save(); c.translate(ART + 2, ARG - 15 * u); c.rotate(s * 0.6); eoval(c, s * 8 * u, 0, 8 * u + 1.4, 4.6 * u + 1.4, BA.o); eoval(c, s * 8 * u, 0, 8 * u, 4.6 * u, "#8fd05e"); c.restore(); }); bflower(c, ART, ARG - 31 * u, 9 * KIT.seg(v, 1.9, 2.1), 0.3); c.globalAlpha = 1; }
  },
};
DIE.arcana = {
  n: "lets its stars go, and its robe falls down empty", t: 2.5,
  at: function (v) {
    var f = KIT.seg(v, 1, 1.42), g = f * f, h = KIT.seg(v, 1.05, 1.5), s = KIT.seg(v, 0.55, 1.15);
    return { y: -16 * abump(v, 0, 0.35, 0.95, 1.3), o: afade(v, 2, 2.4), k: bextra({ "k-body": [0, 0, 36, 0, 0, 1 - 0.72 * g, 1 + 1.6 * g], "k-head": [-16 * h, 0, -16, 0, 40 * h * h, 1 - 0.2 * h], "k-al": [-80 * s * s, -38, 40, 0, 4 * s], "k-ar": [70 * g, 20, -6, -4 * g, 30 * g, 1, 1, afade(v, 1.2, 1.4)], "k-ring": [160 * v, 0, 0, 0, 0, 1 + v * 0.7, 1, afade(v, 0.5, 1)], "k-comet": [0, 42, -26, 0, 0, Math.max(0.001, afade(v, 0.3, 0.42))] }, afade(v, 0.4, 1)) };
  },
  fx: function (c, v, z) {
    var i, u;
    for (i = 0; i < 16; i++) { u = KIT.seg(v, 0.1 + i * 0.07, 0.95 + i * 0.075); if (u > 0 && u < 1) { var a = i * 2.4 + u * 3, r = (8 + 58 * u) * z; c.globalAlpha = Math.min(1, (1 - u) * 2.4); estar(c, ART + Math.cos(a) * r, ARG - 70 * z - 78 * u * z + Math.sin(a) * r * 0.36, (5 + 4 * KIT.rnd(i)) * (1 - 0.3 * u), i % 3 ? "#fff" : "#9ff0ff"); } }
    c.globalAlpha = 1;
    bmote(c, function (u) { return [ART - 42 * z - 50 * u, ARG - 68 * z - 190 * u * u]; }, KIT.seg(v, 0.34, 1), "#ffe08a", 8);
    cdust(c, v, 1.4, ART, ARG, 9, 46 * z, 0.5); cdust(c, v, 1.12, ART + 60 * z, ARG, 5, 20 * z, 0.4);
    /* they stay in the sky as a new constellation for a moment */
    var P = [[-46, -96], [-20, -122], [4, -104], [30, -128], [52, -100]], w = abump(v, 1.35, 1.7, 2.1, 2.45);
    if (w > 0) { c.globalAlpha = 0.6 * w; KIT.trail(c, P.map(function (q) { return [ART + q[0] * z, ARG + q[1] * z]; }), "#9ff0ff", 1.6); c.globalAlpha = w; P.forEach(function (q, i) { estar(c, ART + q[0] * z, ARG + q[1] * z, 8 + 2 * Math.sin(v * 14 + i), "#fff"); }); c.globalAlpha = 1; }
  },
};

/* ---------------------------------------------------------------- moves ---------------------------------------------------------------- */
/* a step every 0.185 s (half a space with its pause), the feet touch the ground at every full beat */
function bbeat(m) { return m.t / 0.185; }
MOVE.stone = {
  n: "stomps along with swinging fists, and the ground jumps under every step",
  at: function (m) { var a = bbeat(m) * 3.1416, h = Math.abs(Math.sin(a)) * m.g, s = Math.cos(a) * m.g, q = Math.max(0, 1 - h * 3.4) * m.g; return { y: -11 * h, r: 8 * s, sy: 1 - 0.07 * q - 0.12 * m.b, sx: 1 + 0.05 * m.b, k: { "k-ar": [-34 * s + 12 * m.b, 38, 2, 0, 3 * q], "k-al": [34 * s + 12 * m.b, 38, 2, 0, 3 * q], "k-xb": [-2.5 * s, 0, 42], "k-fr": [20 * s, 0, 0, 0, -6 * h] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.185, 0.5, function (u, i) { var s = i % 2 ? 1 : -1; c.globalAlpha = 0.5 * (1 - u); eoval(c, s * 18, 2, 22, 5, "#3b2f26"); c.globalAlpha = 1 - u; KIT.trail(c, [[s * 18 - 20, 1], [s * 18 - 6, 5], [s * 18 + 4, 0], [s * 18 + 20, 5]], "#3b2f26", 2.4); for (var j = 0; j < 5; j++) mvPuff(c, u, s * 18 + (j - 2) * 15 * (0.6 + u), 1, 9, DUST, 0.6); });
    mvStop(c, m, 14, 66, DUST); c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); KIT.ring(c, m.t, m.T - 0.02, 0, 0, 90, DUST, 0.42, 5); c.restore();
  },
};
MOVE.sleet = {
  n: "glides along on a wave that it brings with it, singing",
  at: function (m) { var w = Math.sin(m.t * 15), k = { "k-tl": [(-24 + 12 * w) * m.g, -28, 4], "k-tr": [(26 + 12 * Math.sin(m.t * 15 + 2)) * m.g, 30, 4], "k-big": [0, 0, 0, 0, 2 * w * m.g] }, i; for (i = 0; i < 4; i++) k["k-hd" + (i ? ":" + i : "")] = [5 * Math.sin(m.t * 15 + i * 2) * m.g, 0, 6]; return { y: -15 * m.h - 3 * w * m.g, r: 5 * w * m.g + 4 * m.g, sy: 1 - 0.1 * m.b, sx: 1 + 0.07 * m.b, k: k }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.05, 0.85, function (u, i) { c.globalAlpha = 0.6 * (1 - u); eoval(c, 0, 1, 40 * (1 - 0.3 * u), 8 * (1 - 0.3 * u), "#2f7f8c"); if (i % 2) mvPuff(c, u, (KIT.rnd(i) - 0.5) * 66, 1, 7, FOAM, 0.6); });
    c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z * (m.f < 0 ? -1 : 1), m.z); var h = m.h, w = Math.sin(m.t * 19) * 3;
    if (h > 0) { [[62, 26, "#17121c", 3], [59, 23, "#2f7f8c", 0], [54, 15, "#6fd3dc", 0]].forEach(function (q) { c.beginPath(); c.moveTo(-q[0], 7); c.quadraticCurveTo(-q[0] * 0.4, -q[1] * 0.4 * h, q[0] * 0.5, (-q[1] - w) * h); c.quadraticCurveTo(q[0] * 1.25, (-q[1] * 1.1 - w) * h, q[0] * 1.2, (-q[1] * 0.3) * h); c.quadraticCurveTo(q[0] * 0.95, -q[1] * 0.5 * h, q[0] * 1.05, 7); c.closePath(); c.fillStyle = q[2]; c.fill(); }); for (var i = 0; i < 6; i++) eoval(c, 46 + i * 5, (-24 - w) * h + i * i * 0.8, 5, 4.4, FOAM); }
    c.restore(); mvStop(c, m, 13, 58, FOAM);
  },
};
MOVE.smoke = {
  n: "melts into smoke and takes shape again on every space",
  at: function (m) { var q = Math.abs(Math.cos((m.t / 0.37) * 3.1416)), a = 1 - (1 - q * q) * 0.95 * Math.min(1, m.h * 1.6); return { o: a, y: -4 * (1 - a), r: 9 * m.g, sx: 1 + 0.3 * (1 - a), k: { "k-scarf": [(-14 + 9 * Math.sin(m.t * 26)) * m.g, 15, -14, 0, 0, 1, m.g > 0.3 ? -1 : 1], "k-al": [30 * m.g - 40 * m.b, -18, -4], "k-ar": [26 * m.g - 40 * m.b, 20, -2] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.028, 0.62, function (u, i) { c.globalAlpha = 0.62 * (1 - u); eoval(c, (KIT.rnd(i) - 0.5) * 30, -8 - 46 * KIT.rnd(i + 5) - 8 * u, 12 + 13 * u, 10 + 11 * u, i % 3 ? "#34304a" : "#8f8aa3"); });
    c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); var q = Math.abs(Math.cos((m.t / 0.37) * 3.1416)); bstalk(c, 0, -63, 1.1, (1 - q * q) * Math.min(1, m.h * 1.6)); c.restore(); mvStop(c, m, 11, 46, "#6d6880");
  },
};
MOVE.spark = {
  n: "flies low over the land with its wings of fire and leaves a burning trail",
  at: function (m) { var a = m.t * 23, f = Math.sin(a + 0.5 * Math.sin(a)) * m.h, q = Math.sin(a - 1.1) * m.h; return { y: -26 * m.h - 7 * q + 4 * m.o, r: 15 * m.g * m.h - 7 * m.b, sy: 1 - 0.1 * m.o - 0.13 * m.b, sx: 1 + 0.05 * m.b, k: { "k-wr": [-26 * f + 20 * m.b, 8, -4], "k-wl": [-26 * f + 20 * m.b, 8, -4], "k-tail": [28 * m.h + 8 * q, 0, 24, 0, 0, 1 + 0.4 * m.h], "k-ar": [34 * m.h, 20, -8], "k-al": [-20 * m.h, 20, -8], "k-head": [-9 * m.g, 0, -17], "k-halo": [0, 0, -14, 0, 0, 1 + 0.05 * f] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.075, 0.95, function (u, i) { c.globalAlpha = 0.4 * (1 - u); eoval(c, 0, 1, 22, 5, "#2a1a16"); c.globalAlpha = 1; bfire(c, (KIT.rnd(i) - 0.5) * 24, 1, 30 * Math.min(1, u * 9) * (1 - u) * (0.7 + 0.6 * KIT.rnd(i + 2)), 9 * (1 - u * 0.5), 6 * Math.sin(m.t * 22 + i)); });
    c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); c.globalAlpha = 0.36 * m.h; eoval(c, 0, 1, 42, 8, "#0a0a14"); c.globalAlpha = 1; KIT.burst(c, m.t, m.T, 0, -6, FIRE, 14, 72, 0.45, 5); KIT.ring(c, m.t, m.T, 0, 0, 74, "#ffb52e", 0.4, 4); c.restore(); mvStop(c, m, 9, 46, SMOKE);
  },
};
MOVE.nature = {
  n: "creeps over the ground on its roots, and flowers open and wither behind it",
  at: function (m) { var a = m.t * 17, s = Math.sin(a) * m.g, q = Math.cos(a) * m.g; return { y: -3 * Math.abs(s), r: 5 * s, sx: 1 + 0.05 * q, sy: 1 - 0.05 * q - 0.09 * m.b, k: { "k-root": [6 * s, 0, 30, 5 * q, 0, 1 + 0.12 * q], "k-vl": [-46 * m.g + 34 * s, -14, -4], "k-vr": [40 * m.g + 34 * s, 14, -4], "k-rose": [9 * m.g - 9 * s - 12 * m.b, 0, -20], "k-crown": [9 * m.g - 9 * s - 12 * m.b, 0, -20], "k-xb": [-4 * s, 0, 42], "k-pod": [0, 0, 0, 0, -3 * Math.abs(q)] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.06, 1.15, function (u, i) { var x = (i % 2 ? 1 : -1) * (12 + 24 * KIT.rnd(i)), y = 5 * (KIT.rnd(i + 4) - 0.4), g = Math.min(1, u * 5) * (1 - KIT.seg(u, 0.65, 1)); c.globalAlpha = 1 - KIT.seg(u, 0.8, 1); if (i % 3) [-1, 0, 1].forEach(function (s) { KIT.trail(c, [[x, y], [x + s * 6 * g, y - 12 * g]], "#2f5228", 4); KIT.trail(c, [[x, y], [x + s * 6 * g, y - 12 * g]], u > 0.6 ? "#a8954a" : "#6fae4e", 2.2); }); else { KIT.trail(c, [[x, y], [x, y - 13 * g]], "#4c7d3c", 2.4); bflower(c, x, y - 15 * g, 8 * g, i); } });
    mvStop(c, m, 9, 48, DUST); c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); bpetals(c, m.t, m.T, 0, -60, 7, 50, 44, 0.48); c.restore();
  },
};
MOVE.arcana = {
  n: "floats over the ground on a circle of magic and trails stars",
  at: function (m) { var s = Math.sin(m.t * 11); return { y: -20 * m.h - 3 * s * m.h, r: 9 * m.g - 6 * m.b, k: { "k-body": [0, 0, 0, 0, 0, 1, 1 + 0.05 * s * m.h], "k-al": [-9 * m.g + 6 * m.b, -20, -6, 0, -5 * m.h], "k-ar": [-12 * m.g, 20, -6], "k-comet": [0, 0, 0, 4 * m.g, -5 * m.g, 1], "k-ring": [m.t * 90 * m.h, 0, 0, 0, 0, 1 + 0.2 * m.h], "k-c1": [m.t * 60 * m.h, 0, 0], "k-c2": [-m.t * 90 * m.h, 0, 0], "k-bk": [8 * s * m.h, 0, 0, 0, -4 * m.h] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.035, 0.9, function (u, i) { c.globalAlpha = 1 - u; estar(c, (KIT.rnd(i) - 0.5) * 48, -4 - 52 * KIT.rnd(i + 6) + 10 * u, (5 + 5 * KIT.rnd(i + 2)) * (1 - u), i % 3 ? "#fff" : "#9ff0ff"); });
    c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); bcircle(c, 0, 1, 50, m.h, m.t * 5, "#6f6bff"); KIT.ring(c, m.t, m.T - 0.02, 0, 0, 74, "#8fd8ff", 0.45, 4); KIT.burst(c, m.t, m.T, 0, -10, ["#fff", "#9ff0ff", "#9f7bff"], 11, 56, 0.45, 3.6); c.restore();
  },
};

/* ---------------------------------------------------------------- arrivals: 2.5 seconds ---------------------------------------------------------------- */
/* the extra parts of the Worldbound version come last */
function blate(k, t) { var a = KIT.seg(t, 2, 2.3), z = akf(t, [2, 0.6, 2.24, 1.06, 2.38, 1]); k["k-xb"] = [0, 0, 0, 0, 0, z, 1, a]; k["k-xf"] = [0, 0, 0, 0, 0, z, 1, a]; return k; }
COME.stone = {
  n: "was only a hill with pines on it, until the hill opened its eyes and stood up", t: 2.5, clip: 1,
  at: function (t) {
    var u = KIT.seg(t, 1.05, 1.55), e = KIT.ez(u), j = abump(t, 0.95, 1.05, 1.45, 1.6), h = abump(t, 1.98, 2.06, 2.08, 2.24), r = abump(t, 1.72, 1.92, 1.96, 2.06), a = KIT.ez(KIT.seg(t, 1.42, 1.72));
    return { y: 33 * (1 - e) + 60 * (1 - KIT.ez(KIT.seg(t, 0, 0.34))), x: Math.sin(t * 64) * 1.8 * j, sy: 1 - 0.09 * h, sx: 1 + 0.05 * h, k: blate({ "k-ar": [100 * (1 - a) - 96 * r, 38, 2, -14 * (1 - a), 24 * (1 - a), 1, 1, KIT.seg(t, 1.36, 1.44)], "k-al": [100 * (1 - a) - 96 * r, 38, 2, -14 * (1 - a), 24 * (1 - a), 1, 1, KIT.seg(t, 1.36, 1.44)], "k-eye": [0, 0, 0, 0, 0, 1, 1, akf(t, [0.62, 0, 0.7, 1, 0.8, 1, 0.84, 0.1, 0.88, 1])], "k-core": [0, 0, 8, 0, 0, 1 + 0.4 * abump(t, 1, 1.3, 1.7, 2.3), 1, KIT.seg(t, 0.85, 1.15)] }, t) };
  },
  fx: function (c, t) {
    cdust(c, t, 0.02, 0, 0, 12, 52, 0.6);
    var a = 1 - KIT.seg(t, 1.02, 1.3), g = KIT.seg(t, 0.08, 0.36);
    /* grass around the foot of the hill */
    if (a > 0) { c.globalAlpha = a * g; [[-40, 26, 12], [40, 26, 11], [-14, 24, 8], [17, 24, 9]].forEach(function (q, i) { c.beginPath(); c.ellipse(q[0], 3, q[1], q[2] * g, 0, Math.PI, 0); c.closePath(); c.fillStyle = i % 2 ? "#5f9148" : "#6da052"; c.fill(); c.lineWidth = 2.2; c.strokeStyle = BA.o; c.stroke(); }); c.globalAlpha = a * g; [-52, -38, -26, 26, 40, 54].forEach(function (x, i) { [-1, 0, 1].forEach(function (s) { KIT.trail(c, [[x, 1], [x + s * 5, -12 - (i % 2) * 4]], "#4c7d3c", 3); }); }); c.globalAlpha = 1; }
    for (var i = 0; i < 4; i++) cdust(c, t, 1.02 + i * 0.14, (i - 1.5) * 24, 0, 9, 42, 0.55);
    bbits(c, t, 1.1, 0, -30, 11, 92, 0.85, function (i) { cstone(c, 4 + (i % 3) * 2, i % 2 ? "#8b9198" : "#7a6248"); }); bbits(c, t, 1.42, 0, -20, 9, 96, 0.8, function () { cstone(c, 6, "#8b9198"); });
    cdust(c, t, 2.05, 0, 0, 15, 74, 0.5); KIT.ring(c, t, 2.05, 0, 0, 100, DUST, 0.42, 6);
  },
};
COME.sleet = {
  n: "rises singing out of a black pool, tentacles first", t: 2.5, clip: 1,
  at: function (t) {
    var u = KIT.ez(KIT.seg(t, 0.95, 1.55)), w = Math.sin(t * 13) * (1 - KIT.seg(t, 1.5, 2)), s = abump(t, 1.72, 1.85, 2.2, 2.42), T = function (a) { return KIT.ez(KIT.seg(t, a, a + 0.42)); }, k = { "k-tl": [10 * w, -28, 24, 0, 84 * (1 - T(0.42)) - 112 * (1 - u) * T(0.42), 1, 1, KIT.seg(t, 0.4, 0.44)], "k-tr": [-10 * w, 30, 24, 0, 84 * (1 - T(0.6)) - 112 * (1 - u) * T(0.6), 1, 1, KIT.seg(t, 0.58, 0.62)], "k-big": [0, 0, 0, 0, 0, 1 + 0.3 * s] }, i;
    for (i = 0; i < 4; i++) k["k-hd" + (i ? ":" + i : "")] = [7 * Math.sin(t * 17 + i * 2) * s, 0, 6, 0, -3 * s, 1 + 0.14 * s];
    return { y: 116 * (1 - u), sy: 1 + 0.05 * abump(t, 1.4, 1.55, 1.6, 1.8), k: blate(k, t) };
  },
  bk: function (c, t) { var p = akf(t, [0, 0, 0.42, 1, 1.9, 1, 2.45, 0]), a = 1 - KIT.seg(t, 2.1, 2.45); if (p <= 0) return; c.globalAlpha = a; eoval(c, 0, 0, 74 * p, 17 * p, "#8ff0d0"); eoval(c, 0, 0, 70 * p, 15 * p, "#0a2a20"); eoval(c, 0, 0, 48 * p, 10 * p, "#2f7f68", 2, t * 4, t * 4 + 4); c.globalAlpha = 1; },
  fx: function (c, t) {
    [[-40, 3, 8, 0.24], [36, -3, 9, 0.32], [0, 7, 9, 0.4]].forEach(function (e) { beye(c, e[0], e[1], e[2], 0.85 * abump(t, e[3], e[3] + 0.1, 0.9, 1), 0); });
    csplash(c, t, 0.44, -26, 34, 16, 9); csplash(c, t, 0.62, 28, 34, 16, 9); csplash(c, t, 0.98, 0, 74, 30, 17);
    for (var i = 0; i < 12; i++) { var u = KIT.seg(t, 1.1 + i * 0.05, 1.6 + i * 0.05); if (u > 0 && u < 1) eoval(c, (KIT.rnd(i) - 0.5) * 82, -90 * KIT.rnd(i + 3) * (1 - u * u), 3, 5.4, "#9fe6e0"); }
    for (i = 0; i < 4; i++) { u = KIT.seg(t, 1.74 + i * 0.13, 2.2 + i * 0.1); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; [[-0.7, 0.7], [2.44, 3.84]].forEach(function (q) { eoval(c, 0, -62, 32 + 62 * u, 24 + 46 * u, i % 2 ? "#ffe27a" : "#8ff0d0", 3.6, q[0], q[1]); }); } } c.globalAlpha = 1;
  },
};
COME.smoke = {
  n: "is only smoke with two eyes, then two knives cut it open from inside", t: 2.5,
  at: function (t) {
    var o = KIT.seg(t, 1.42, 1.72), q = abump(t, 1.42, 1.5, 1.6, 1.95), e = Math.sin(t * 9) * (1 - KIT.seg(t, 1.8, 2.4));
    var P = { "k-body": [0, 0, 0, 0, 0, 1, 1, o], "k-bnd": [0, 0, 0, 0, 0, 1, 1, o], "k-scarf": [-20 * (1 - KIT.ez(KIT.seg(t, 1.6, 2.1))) + 8 * e, 15, -14, 0, 0, Math.max(0.05, KIT.ez(KIT.seg(t, 1.6, 1.95))), 1, KIT.seg(t, 1.6, 1.7)], "k-al": [-110 * q, -18, -4, 0, 0, 1, 1, KIT.seg(t, 1.36, 1.44)], "k-ar": [110 * q, 20, -2, 0, 0, 1, 1, KIT.seg(t, 1.36, 1.44)], "k-sm": [0, 0, 40, 0, 0, Math.max(0.05, KIT.ez(KIT.seg(t, 0.1, 0.8))), 1, KIT.seg(t, 0.05, 0.4)], "k-eye": [0, 0, 0, 3 * Math.sin(t * 5) * (1 - KIT.seg(t, 1, 1.3)), 0, 1, 1, akf(t, [0.62, 0, 0.7, 1, 0.98, 1, 1.02, 0, 1.06, 1])] };
    return { k: blate(P, t) };
  },
  bk: function (c, t) { var a = abump(t, 0.35, 0.85, 1.4, 1.8), w = Math.sin(t * 8) * 3; c.globalAlpha = 0.86 * a; [[0, -30, 34, 34], [w, -58, 27, 26], [-15, -14, 26, 18], [17, -14, 26, 18]].forEach(function (q) { eoval(c, q[0], q[1], q[2] * (0.6 + 0.4 * a), q[3] * (0.6 + 0.4 * a), "#26223a"); }); c.globalAlpha = 1; },
  fx: function (c, t) {
    for (var i = 0; i < 9; i++) { var u = KIT.seg(t, i * 0.05, 0.55 + i * 0.05); if (u > 0 && u < 1) { var a = i * 0.7; c.globalAlpha = Math.sin(u * 3.14) * 0.8; eoval(c, Math.cos(a) * 112 * (1 - u), -10 + Math.sin(a) * 26 * (1 - u), 13, 10, i % 2 ? "#4b4664" : "#8f8aa3"); } } c.globalAlpha = 1;
    bcut(c, t, 1.4, 0, -44, -0.7, 66); bcut(c, t, 1.5, 0, -44, 0.7, 66); KIT.flash(c, t, 1.42, 0, -44, 74, "#e6dcff", 0.24); bsmoke(c, t, 1.46, 0, -38, 18, 88, 0.85); KIT.spark(c, t, 1.94, -46, -40, 8, "#fff"); KIT.spark(c, t, 1.94, 46, -32, 8, "#fff");
  },
};
COME.spark = {
  n: "climbs out of a crack full of lava and spreads its wings", t: 2.5, clip: 1,
  at: function (t) {
    var u = KIT.ez(KIT.seg(t, 0.62, 1.25)), w = akf(t, [1.35, 0, 1.62, 1.12, 1.8, 1]), h = abump(t, 1.72, 1.86, 2.1, 2.36), f = Math.sin(t * 22) * abump(t, 1.6, 1.7, 2, 2.3);
    return { y: 122 * (1 - u) - 14 * abump(t, 1.35, 1.6, 1.75, 1.95), x: Math.sin(t * 60) * 1.5 * abump(t, 0.62, 0.7, 1.1, 1.25), sy: 1 - 0.1 * abump(t, 1.9, 1.96, 1.98, 2.1), k: { "k-wr": [70 * (1 - Math.min(1, w)) - 11 * f, 10, -6, 0, 0, Math.max(0.12, w), 1, KIT.seg(t, 1.3, 1.36)], "k-wl": [70 * (1 - Math.min(1, w)) - 11 * f, 10, -6, 0, 0, Math.max(0.12, w), 1, KIT.seg(t, 1.3, 1.36)], "k-head": [-13 * h, 0, -17, 0, -2 * h, 1 + 0.09 * h], "k-ar": [-86 * h, 20, -8], "k-al": [-86 * h, 20, -8], "k-heart": [0, 0, 8, 0, 0, 1 + 0.35 * Math.abs(Math.sin(t * 9)) * (1 - KIT.seg(t, 1.8, 2.3))], "k-halo": [0, 0, -14, 0, 0, Math.max(0.05, KIT.ez(KIT.seg(t, 1.95, 2.35)))], "k-crown": [0, 0, 0, 0, -60 * (1 - KIT.seg(t, 2, 2.3)), 1, 1, KIT.seg(t, 2, 2.08)], "k-xf": [0, 0, 0, 0, 0, 1, 1, KIT.seg(t, 1.95, 2.1)] } };
  },
  bk: function (c, t) { var a = akf(t, [0, 0, 0.35, 1, 1.6, 1, 2.35, 0]); if (a <= 0) return; c.globalAlpha = Math.min(1, a * 1.5); var p = [[-66, 2], [-44, -4], [-28, 4], [-8, -3], [12, 5], [30, -3], [48, 3], [68, -2]].map(function (q) { return [q[0] * a, q[1]]; }); KIT.trail(c, p, BA.o, 20 * a); KIT.trail(c, p, "#e0321e", 14 * a); KIT.trail(c, p, "#ffb52e", 7 * a); c.globalAlpha = 1; },
  fx: function (c, t) {
    for (var i = 0; i < 9; i++) bfire(c, -56 + i * 14, 3 - (i % 2) * 4, (22 + 24 * KIT.rnd(i)) * abump(t, 0.2 + KIT.rnd(i + 2) * 0.2, 0.55, 1.2, 1.7), 8, 5 * Math.sin(t * 20 + i * 2));
    KIT.burst(c, t, 0.3, 0, -4, FIRE, 12, 70, 0.6, 4); KIT.burst(c, t, 0.64, 0, -10, FIRE, 18, 110, 0.8, 5); bbits(c, t, 0.62, 0, -6, 9, 86, 0.8, function (i) { cstone(c, 5 + (i % 2) * 2, "#4a3538"); });
    KIT.flash(c, t, 1.44, 0, -58, 120, "#ffb52e", 0.4); KIT.burst(c, t, 1.5, 0, -58, FIRE, 20, 130, 0.7, 5); KIT.ring(c, t, 1.92, 0, 0, 96, "#ffb52e", 0.5, 6); apuff(c, t, 1.92, 0, 0, 10, 56, SMOKE, 0.55);
  },
};
COME.nature = {
  n: "grows out of a single seed and opens its rose", t: 2.5,
  at: function (t) {
    var u = akf(t, [0.78, 0.04, 1.4, 1.08, 1.56, 1]), b = akf(t, [1.5, 0.42, 1.82, 1.2, 2, 1]), a = KIT.ez(KIT.seg(t, 1.2, 1.7)), s = Math.sin(t * 20) * abump(t, 0.8, 1, 1.4, 1.8);
    return { sx: u, sy: u, r: 3 * s, o: t > 0.78 ? 1 : 0, k: blate({ "k-vl": [-80 * (1 - a) + 4 * s, -14, -4, 0, 6 * (1 - a), 0.5 + 0.5 * a], "k-vr": [80 * (1 - a) + 4 * s, 14, -4, 0, 6 * (1 - a), 0.5 + 0.5 * a], "k-rose": [40 * (1 - KIT.ez(KIT.seg(t, 1.45, 1.85))), 0, -20, 0, 0, b], "k-root": [0, 0, 36, 0, 0, 0.6 + 0.4 * KIT.ez(KIT.seg(t, 0.95, 1.5))] }, t) };
  },
  fx: function (c, t) {
    var u = KIT.seg(t, 0, 0.26), g = KIT.ez(KIT.seg(t, 0.36, 0.78)), a = 1 - KIT.seg(t, 0.82, 0.98), i;
    if (t < 0.36) { c.save(); c.translate(0, -150 * (1 - u * u) - 3); c.rotate(u * 5); eoval(c, 0, 0, 8, 11, BA.o); eoval(c, 0, 0, 6, 9, "#8a5a34"); eoval(c, -2, -3, 2, 3.4, "#c9925a"); c.restore(); }
    cdust(c, t, 0.25, 0, 0, 6, 22, 0.4);
    if (g > 0 && a > 0) { c.globalAlpha = a; eoval(c, 0, 1, 26 * g, 5 * g, "#5f4a34"); eline(c, bcurve([0, 0], [12, -20 * g], [0, -48 * g], 8), "#6fae4e", 5); [[-1, 16], [1, 28]].forEach(function (q) { c.save(); c.translate(4, -q[1] * g); c.rotate(q[0] * 0.5); eoval(c, q[0] * 11 * g, 0, 11 * g + 1.5, 5.6 * g + 1.5, BA.o); eoval(c, q[0] * 11 * g, 0, 11 * g, 5.6 * g, "#8fd05e"); c.restore(); }); eoval(c, 0, -50 * g, 7 * g + 1.6, 9 * g + 1.6, BA.o); eoval(c, 0, -50 * g, 7 * g, 9 * g, "#e8577e"); c.globalAlpha = 1; }
    KIT.flash(c, t, 0.8, 0, -36, 64, "#d9f5a0", 0.34); for (i = 0; i < 3; i++) cdust(c, t, 0.86 + i * 0.14, (i - 1) * 30, 0, 7, 32, 0.45);
    [-46, -30, 32, 48].forEach(function (x, i) { var q = abump(t, 1.3 + i * 0.07, 1.46 + i * 0.07, 2.2, 2.46); KIT.trail(c, [[x, 2], [x, 2 - 13 * q]], "#4c7d3c", 2.8 * q + 0.01); bflower(c, x, 2 - 15 * q, 9 * q, i); });
    KIT.flash(c, t, 1.72, 0, -80, 60, "#ffd0de", 0.32); bpetals(c, t, 1.7, 0, -82, 14, 78, 74, 0.78);
  },
};
COME.arcana = {
  n: "falls to the ground as a comet and puts itself together from stars", t: 2.5,
  at: function (t) {
    var u = akf(t, [0.78, 0.04, 1.18, 1.05, 1.3, 1]), s = KIT.ez(KIT.seg(t, 1.5, 1.82)), h = abump(t, 1.8, 1.98, 2.1, 2.42), y = -26 * akf(t, [0.8, 0, 1.2, 1, 1.7, 1, 2.3, 0]);
    return { y: y, sx: cspin(t, 0.76, 1.3, 2) * Math.min(1, u + 0.2), sy: u, o: t > 0.78 ? 1 : 0, k: blate({ "k-al": [70 * (1 - s) - 7 * h, -20, -6, -70 * (1 - s), -60 * (1 - s) - 7 * h, 1, 1, KIT.seg(t, 1.5, 1.6)], "k-ring": [240 * (1 - KIT.ez(KIT.seg(t, 1.2, 2.3))), 0, 0, 0, 0, Math.max(0.05, KIT.ez(KIT.seg(t, 1.25, 1.6)))], "k-comet": [0, 42, -26, 0, 0, Math.max(0.001, akf(t, [1.8, 0.001, 2.02, 1.5, 2.2, 1]))], "k-c1": [120 * (1 - KIT.ez(KIT.seg(t, 1.9, 2.42))), 0, 0], "k-c2": [-160 * (1 - KIT.ez(KIT.seg(t, 1.9, 2.42))), 0, 0] }, t) };
  },
  bk: function (c, t) { bcircle(c, 0, 0, 66, akf(t, [0.56, 0, 0.85, 1, 2, 1, 2.45, 0]), t * 2.4, "#6f6bff"); },
  fx: function (c, t) {
    var e = KIT.seg(t, 0.05, 0.55), X = -170 * (1 - e), Y = -8 - 240 * (1 - e), i, u;
    if (e > 0 && e < 1) { for (i = 14; i > 0; i--) { c.globalAlpha = 0.7 * (1 - i / 15); eoval(c, X - i * 7, Y - i * 9.9, 13 * (1 - i / 18), 13 * (1 - i / 18), i % 2 ? "#8fd8ff" : "#6f6bff"); } c.globalAlpha = 1; eoval(c, X, Y, 14, 14, BA.o); eoval(c, X, Y, 12, 12, "#fff3b8"); estar(c, X, Y, 19, "#fff"); }
    KIT.flash(c, t, 0.55, 0, -14, 120, "#cfe0ff", 0.4); KIT.ring(c, t, 0.55, 0, 0, 104, "#8fd8ff", 0.55, 6); KIT.burst(c, t, 0.55, 0, -10, ["#fff3b8", "#8fd8ff", "#9f7bff"], 22, 110, 0.8, 5); cdust(c, t, 0.55, 0, 0, 10, 50, 0.5);
    /* stars fly in and become the face under the hood */
    for (i = 0; i < 15; i++) { u = KIT.seg(t, 0.95 + i * 0.045, 1.42 + i * 0.045); if (u > 0 && u < 1) { var a = i * 2.4 + u * 4, r = 104 * (1 - u) + 4; c.globalAlpha = Math.min(1, u * 3); estar(c, Math.cos(a) * r, -92 + Math.sin(a) * r * 0.6, 8 - 3 * u, i % 3 ? "#fff" : "#9ff0ff"); } } c.globalAlpha = 1;
    KIT.flash(c, t, 1.82, -40, -124, 46, "#7de8ff", 0.3); KIT.spark(c, t, 1.82, -40, -124, 10, "#fff"); KIT.burst(c, t, 2, 42, -92, ["#ffe08a", "#fff"], 9, 40, 0.4, 3.4);
  },
};
