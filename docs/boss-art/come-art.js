/* ===== How each unit arrives when it is recruited (for review, not in the game yet) =====
   COME[id] = {n, t: length in seconds, at(t) = pose, bk(c, t, col) = drawn behind the figure, fx(c, t, col) = in front, clip: 1 = what is
   under the ground is not seen, sea}. Units take 1 s, elites and the Abomination 2 s, guardians 1.3 s. At t = length every pose is at rest.
   On both canvases 0, 0 is the ground under the figure and one unit is one unit of the figure (its feet are at y 42 in the figure).
   comeScene plays one arrival on a space of the map; several bought at once = one figure and then the number. */
/* a part that arrives: t0 to t0 + d, from dx, dy, turned by r around px, py; falls faster and faster, one small bounce at the end */
function cin(t, t0, d, dx, dy, r, px, py) {
  var u = KIT.seg(t, t0, t0 + d), w = u * u, b = KIT.seg(t, t0 + d, t0 + d + 0.12);
  return [(r || 0) * (1 - u), px || 0, py || 0, dx * (1 - u), dy * (1 - w) - (dy < 0 ? 16 * b * (1 - b) : 0), 1, 1, t > t0 ? 1 : 0];
}
/* a part that pops up: 0, a bit too big, then its size */
function cpop(t, t0, d, px, py, r) {
  return [r ? r * (1 - KIT.seg(t, t0, t0 + d)) : 0, px, py, 0, 0, Math.max(0.001, akf(t, [t0, 0, t0 + d * 0.65, 1.18, t0 + d, 1])), 1, t > t0 ? 1 : 0];
}
/* a turn on the spot: n times round, slower and slower; never quite edge-on */
function cspin(t, a, b, n) {
  var s = Math.cos(KIT.ez(KIT.seg(t, a, b)) * n * 6.2832);
  return Math.abs(s) < 0.12 ? 0.12 : s;
}
/* pieces that fly off and land on the ground */
function cbit(c, t, t0, x, y, n, sp, dur, fn) {
  var u = (t - t0) / dur;
  if (u <= 0 || u >= 1) return;
  for (var i = 0; i < n; i++) {
    var w = Math.min(1, u * 1.7);
    c.save();
    c.globalAlpha = 1 - KIT.seg(u, 0.6, 1);
    c.translate(x + (KIT.rnd(i + 3) - 0.5) * 2 * sp * w, Math.min(3, y - (46 + 44 * KIT.rnd(i + 8)) * w + 150 * w * w));
    c.rotate(w * (i % 2 ? 7 : -8));
    fn(i);
    c.restore();
  }
}
function cstone(c, r, a, b) { c.beginPath(); c.moveTo(-r, r * 0.3); c.lineTo(-r * 0.4, -r); c.lineTo(r * 0.7, -r * 0.7); c.lineTo(r, r * 0.4); c.lineTo(0, r); c.closePath(); c.fillStyle = a; c.fill(); c.lineWidth = 2; c.strokeStyle = b || BA.o; c.stroke(); }
/* dust with a darker edge, so it is seen on pale ground too */
function cdust(c, t, t0, x, y, n, r, dur) { apuff(c, t, t0, x, y + 1.5, n, r * 1.08, "#7d6a4c", dur); apuff(c, t, t0, x, y, n, r, DUST, dur); }
function chole(c, a, w) { if (a <= 0) return; c.globalAlpha = Math.min(1, a * 3); eoval(c, 0, 0, w * a, w * 0.2 * a, "#5f4a34"); eoval(c, 0, 1, w * 0.82 * a, w * 0.15 * a, "#1c1210"); c.globalAlpha = 1; }
/* sparks of a hammer blow */
function chit(c, t, t0, x, y) { KIT.spark(c, t, t0, x, y, 8, "#ffd25a"); KIT.flash(c, t, t0, x, y, 15, "#fff3b8", 0.14); }
/* foam and drops at sea */
function csplash(c, t, t0, x, w, h, n) {
  var u = (t - t0) / 0.75;
  if (u <= 0 || u >= 1) return;
  for (var i = 0; i < n; i++) { var a = (i / (n - 1) - 0.5) * 2, s = 0.6 + 0.6 * KIT.rnd(i); c.globalAlpha = 1 - u * u; eoval(c, x + a * w * u * s, -h * s * 4 * u * (1 - u) * (1 - 0.5 * Math.abs(a)) - 2, 4.4 * (1 - u * 0.5), 5.4 * (1 - u * 0.5), i % 3 ? FOAM : "#9fd4f5"); }
  c.globalAlpha = 1;
}
/* the normal speed of the arrivals (Mitch: between the old normal, 1, and slow, .35) */
var CMSPD = 0.65;
var COME = {
  /* ---------- units: one second ---------- */
  foot: {
    n: "runs up, and its helmet lands on its head just in time", t: 1,
    at: function (t) { var g = t < 0.55 ? 1 : 0, s = Math.sin(t * 25) * g; return { x: akf(t, [0, -78, 0.55, 0]), y: -Math.abs(s) * 6 + 3 * abump(t, 0.7, 0.75, 0.77, 0.86), r: 8 * abump(t, 0, 0.1, 0.42, 0.6) - 5 * abump(t, 0.5, 0.58, 0.62, 0.74), o: KIT.seg(t, 0, 0.1), k: { "k-ll": [s * 36, -7, 24], "k-lr": [-s * 36, 8, 24], "k-helm": t < 0.42 ? [0, 0, 0, 0, 0, 1, 1, 0] : cin(t, 0.42, 0.3, 0, -74, 200, 0, -30), "k-spear": [0, 28, 6, 0, -10 * abump(t, 0.72, 0.82, 0.83, 0.9)] } }; },
    fx: function (c, t) { for (var i = 0; i < 4; i++) cdust(c, t, 0.08 + i * 0.12, -72 + i * 22, 0, 4, 12, 0.4); chit(c, t, 0.72, 0, -66); cdust(c, t, 0.9, 28, 0, 5, 13, 0.3); },
  },
  fighter: {
    n: "gallops in and rears up", t: 1,
    at: function (t) { var g = t < 0.5 ? 1 : 0, s = Math.sin(t * 27) * g, q = abump(t, 0.5, 0.66, 0.72, 0.9); return { x: akf(t, [0, -165, 0.5, 4, 0.66, -3, 0.9, 0]), y: -Math.abs(s) * 9, r: s * 4 - 24 * q, o: KIT.seg(t, 0, 0.1), k: { "k-l1": [s * 38, -26, 12], "k-l3": [s * 32, -18, 14], "k-l2": [-s * 38 - 52 * q, 12, 12], "k-l4": [-s * 40 - 66 * q, 20, 10], "k-lance": [-10 * q, -26, -10] } }; },
    fx: function (c, t) { for (var i = 0; i < 6; i++) cdust(c, t, 0.05 + i * 0.08, -140 + i * 26, 0, 4, 14, 0.42); cdust(c, t, 0.5, 14, 0, 8, 24, 0.42); cdust(c, t, 0.88, 18, 0, 6, 18, 0.4); },
  },
  wizard: {
    n: "steps out of a magic circle, and its hat follows", t: 1,
    at: function (t) { var u = akf(t, [0.26, 0.05, 0.48, 1.12, 0.6, 1]); return { sx: u * cspin(t, 0.24, 0.56, 2), sy: u, y: -12 * abump(t, 0.3, 0.45, 0.5, 0.66), o: t < 0.26 ? 0 : 1, k: { "k-hat": t < 0.5 ? [0, 0, 0, 0, 0, 1, 1, 0] : cin(t, 0.5, 0.36, 0, -56, -26, 0, -30), "k-staff": [0, 13, 0, 0, -9 * abump(t, 0.62, 0.72, 0.76, 0.88)] } }; },
    bk: function (c, t) {
      var a = abump(t, 0, 0.22, 0.75, 1), i;
      if (a <= 0) return;
      c.globalAlpha = 0.3 * a; eoval(c, 0, 0, 56 * a, 15 * a, "#ff8a1e"); c.globalAlpha = a;
      eoval(c, 0, 0, 56 * a, 15 * a, "#ffd27a", 4); eoval(c, 0, 0, 42 * a, 11 * a, "#fff3d0", 2.4);
      for (i = 0; i < 8; i++) { var p = i * 0.785 + t * 5; estar(c, Math.cos(p) * 49 * a, Math.sin(p) * 13 * a, 6.4, "#fff"); }
      c.globalAlpha = 1;
    },
    fx: function (c, t) { KIT.flash(c, t, 0.24, 0, -40, 66, "#ffd27a", 0.34); KIT.burst(c, t, 0.26, 0, -40, ["#ffc23a", "#fff", "#ff7a1a"], 16, 72, 0.6, 4); for (var i = 0; i < 9; i++) { var u = (t - 0.3 - KIT.rnd(i) * 0.3) / 0.36; if (u > 0 && u < 1) { c.globalAlpha = 1 - u; estar(c, (KIT.rnd(i + 5) - 0.5) * 86, -14 - KIT.rnd(i + 9) * 92 - 14 * u, 7 * Math.sin(u * 3.14), "#ffe9a0"); } } c.globalAlpha = 1; },
  },
  rogue: {
    n: "drops out of a cloud of smoke and draws both blades", t: 1,
    at: function (t) { var u = KIT.seg(t, 0.2, 0.42), q = abump(t, 0.4, 0.45, 0.56, 0.74); return { y: -92 * (1 - u * u), o: KIT.seg(t, 0.18, 0.26), sy: 1 - 0.3 * q, sx: 1 + 0.12 * q, r: 10 * (1 - u), k: { "k-dl": [akf(t, [0.62, 96, 0.76, -22, 0.9, 0]), -15, -2], "k-dr": [akf(t, [0.68, -96, 0.82, 22, 0.96, 0]), 15, -2] } }; },
    fx: function (c, t) { apuff(c, t, 0, 0, -104, 12, 38, "#59607a", 0.75); apuff(c, t, 0.05, 6, -96, 8, 26, "#8d95ad", 0.65); apuff(c, t, 0.42, 0, 0, 10, 34, "#6d7284", 0.5); KIT.slash(c, t, 0.68, -36, -46, "#fff", -1, 46, 0.2); KIT.slash(c, t, 0.75, 36, -46, "#fff", 1, 46, 0.2); },
  },
  priest: {
    n: "comes down softly in a ray of sunlight", t: 1,
    at: function (t) { var u = KIT.ez(KIT.seg(t, 0.08, 0.72)); return { y: -86 * (1 - u), o: KIT.seg(t, 0.06, 0.24), w: 0.7 * (1 - KIT.seg(t, 0.1, 0.6)), k: { "k-sun": [360 * KIT.seg(t, 0.3, 0.98), 31, -39, 0, 0, 1 + 0.5 * abump(t, 0.6, 0.76, 0.8, 1)], "k-hand": [-18 * (1 - u), -14, -1] } }; },
    bk: function (c, t) { var a = abump(t, 0, 0.16, 0.66, 1); [[60, 0.26], [44, 0.3], [24, 0.34]].forEach(function (q) { c.globalAlpha = q[1] * a; c.fillStyle = "#ffe89a"; c.beginPath(); c.moveTo(-q[0] * 0.45, -210); c.lineTo(q[0] * 0.45, -210); c.lineTo(q[0], 0); c.lineTo(-q[0], 0); c.fill(); }); c.globalAlpha = 0.6 * a; eoval(c, 0, 0, 60, 13, "#fff6cf"); c.globalAlpha = 1; },
    fx: function (c, t) { for (var i = 0; i < 12; i++) { var u = (t * 0.9 + KIT.rnd(i)) % 1; c.globalAlpha = abump(t, 0, 0.2, 0.7, 1) * Math.sin(u * 3.14); estar(c, (KIT.rnd(i + 5) - 0.5) * 82, -150 + 146 * u, 5, "#fffbe0"); } c.globalAlpha = 1; KIT.ring(c, t, 0.7, 0, 0, 62, "#ffe89a", 0.4, 4); KIT.flash(c, t, 0.74, 31, -81, 32, "#fff3b8", 0.26); },
  },
  warship: {
    n: "sails in on a high wave and fires a salute", t: 1, sea: 1,
    at: function (t) { var u = KIT.ez(KIT.seg(t, 0, 0.62)); return { x: -140 * (1 - u), y: -20 * abump(t, 0.05, 0.28, 0.32, 0.6), r: akf(t, [0, -16, 0.3, 4, 0.52, 12, 0.7, -6, 0.85, 3, 1, 0]), o: KIT.seg(t, 0, 0.1), k: { "k-gun": [0, 0, 0, akf(t, [0.4, -24, 0.62, 0, 0.7, 0, 0.73, -8, 0.8, -4, 0.98, -24]), 0] } }; },
    fx: function (c, t) { for (var i = 0; i < 9; i++) mvPuffAt(c, t, 0.04 + i * 0.06, -165 + i * 20, 2 - (i % 3) * 3, 8, FOAM, 0.5); csplash(c, t, 0.46, 34, 52, 24, 13); KIT.ring(c, t, 0.52, 0, 0, 70, FOAM, 0.46, 4); KIT.flash(c, t, 0.7, 74, -23, 26, "#ffd27a", 0.16); apuff(c, t, 0.7, 78, -26, 8, 22, "#eef2f6", 0.5); },
  },
  monster: {
    n: "breaks out of the ground and roars", t: 1, clip: 1,
    at: function (t) { var u = KIT.seg(t, 0.18, 0.46), q = abump(t, 0.52, 0.62, 0.82, 0.98); return { y: 118 * (1 - KIT.ez(u)) - 12 * abump(t, 0.36, 0.46, 0.47, 0.56), x: Math.sin(t * 70) * 1.6 * q, o: t < 0.16 ? 0 : 1, sx: 1 + 0.07 * q, sy: 1 + 0.05 * q - 0.1 * abump(t, 0.54, 0.57, 0.58, 0.64), k: { "k-club": [-34 * q + 60 * (1 - u), 23, -3], "k-fist": [34 * q, -23, -3] } }; },
    bk: function (c, t) { chole(c, akf(t, [0.05, 0, 0.24, 1, 0.75, 1, 1, 0]), 48); },
    fx: function (c, t) { for (var i = 0; i < 3; i++) cdust(c, t, 0.02 + i * 0.07, (i - 1) * 22, 0, 5, 16, 0.36); cbit(c, t, 0.18, 0, -4, 11, 82, 0.75, function (i) { cstone(c, 5 + (i % 3) * 2, i % 2 ? "#8d7455" : "#6b563d"); }); cdust(c, t, 0.2, 0, -8, 12, 42, 0.5); for (i = 0; i < 3; i++) { var u = KIT.seg(t, 0.6 + i * 0.09, 0.92 + i * 0.09); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; eoval(c, 4, -58, 22 + 48 * u, 16 + 38 * u, "#fff3d0", 3.4, -0.7, 0.7); eoval(c, 4, -58, 22 + 48 * u, 16 + 38 * u, "#fff3d0", 3.4, 2.44, 3.84); } } c.globalAlpha = 1; },
  },
  siege: {
    n: "is hammered together from its parts", t: 1,
    at: function (t) { var h = abump(t, 0.24, 0.27, 0.28, 0.36) + abump(t, 0.52, 0.55, 0.56, 0.64), w = KIT.seg(t, 0.02, 0.24); return { y: 2 * h, k: { "k-wheel": [-420 * (1 - w), 0, 0, -84 * (1 - w), 0, 1, 1, KIT.seg(t, 0, 0.08)], "k-wheel:1": [420 * (1 - w), 0, 0, 84 * (1 - w), 0, 1, 1, KIT.seg(t, 0, 0.08)], "k-deck": cin(t, 0.1, 0.16, 0, -70, -10, 0, 22), "k-frame": cin(t, 0.26, 0.15, 0, -70, 14, 0, 0), "k-beam": cin(t, 0.36, 0.13, 0, -64, 0), "k-arm": cin(t, 0.42, 0.15, 0, -72, -30, 0, 0), "k-rock": cin(t, 0.62, 0.17, 0, -72, 0), "k-flag": cin(t, 0.74, 0.14, 0, -60, 20, 36, 16) } }; },
    fx: function (c, t) { [[0.26, -6, -20], [0.41, 8, -40], [0.49, 10, -70], [0.57, 24, -26], [0.88, 36, -26]].forEach(function (q) { chit(c, t, q[0], q[1], q[2]); }); cdust(c, t, 0.05, -52, 0, 5, 15, 0.4); cdust(c, t, 0.05, 52, 0, 5, 15, 0.4); cdust(c, t, 0.26, 0, 0, 8, 30, 0.42); cdust(c, t, 0.79, -46, -70, 5, 14, 0.3); },
  },
  storm: {
    n: "gathers from the wind and strikes the ground with lightning", t: 1,
    at: function (t) { var u = KIT.ez(KIT.seg(t, 0.14, 0.58)), q = abump(t, 0.6, 0.66, 0.7, 0.9), w = Math.sin(t * 34) * (1 - KIT.seg(t, 0.5, 0.95)); return { sx: akf(t, [0.14, 2.1, 0.5, 0.86, 0.7, 1.06, 0.85, 1]), sy: akf(t, [0.14, 0.2, 0.5, 1.14, 0.7, 0.96, 0.85, 1]), r: 7 * w, o: u, y: -8 * q, k: { "k-bl": cpop(t, 0.58, 0.24, -39, 0, 70), "k-br": cpop(t, 0.66, 0.24, 40, 0, -70) } }; },
    fx: function (c, t) {
      var a = abump(t, 0, 0.12, 0.5, 0.78), i;
      for (i = 0; i < 8; i++) { var y = -6 - i * 13, r = (30 + i * 4) + 52 * (1 - KIT.ez(KIT.seg(t, 0, 0.56))), p = t * 15 + i * 1.3; c.globalAlpha = 0.85 * a; eoval(c, 0, y, r, r * 0.22, i % 2 ? "#fff" : "#b9d2ee", 3.2, p, p + 2.2); }
      c.globalAlpha = 1;
      if (t > 0.66 && t < 0.82) { abolt(c, -8, -44, -34, 2, Math.floor(t * 26), 3.4, "#ffe04a"); abolt(c, 10, -44, 38, 3, Math.floor(t * 26) + 30, 3.4, "#ffe04a"); }
      KIT.flash(c, t, 0.66, 0, -20, 70, "#fff6c0", 0.28); KIT.spark(c, t, 0.68, -34, 0, 8, "#ffe04a"); KIT.spark(c, t, 0.68, 38, 0, 8, "#ffe04a");
    },
  },
  dragon: {
    n: "swoops down from the sky and spits fire", t: 1,
    at: function (t) { var u = KIT.seg(t, 0, 0.52), e = KIT.ez(u), f = Math.sin(t * 30) * (1 - KIT.seg(t, 0.4, 0.56)), b = abump(t, 0.5, 0.56, 0.58, 0.74), h = abump(t, 0.62, 0.74, 0.88, 1); return { x: -170 * (1 - e), y: -128 * (1 - u * u), r: akf(t, [0, 26, 0.34, 14, 0.5, -12, 0.7, 0]), sy: 1 - 0.14 * b, sx: 1 + 0.06 * b, o: KIT.seg(t, 0, 0.08), k: { "k-wr": [-34 * f + 20 * b - 18 * h, 13, -6], "k-wl": [34 * f - 20 * b + 18 * h, -13, -6], "k-head": [-22 * h, 0, 0], "k-jaw": [20 * h, -2, 6] } }; },
    bk: function (c, t) { c.globalAlpha = 0.34 * KIT.seg(t, 0.05, 0.5) * (1 - KIT.seg(t, 0.55, 0.8)); eoval(c, 0, 0, 40, 8, "#000"); c.globalAlpha = 1; },
    fx: function (c, t) { cdust(c, t, 0.52, 0, 0, 13, 48, 0.46); KIT.ring(c, t, 0.52, 0, 0, 60, DUST, 0.36, 4); ebreath(c, t, 0.7, 1.0, apt(this.at(0.8), "k-head", 32, -50).map(function (v, i) { return i ? v - ARG : v - ARA; }), 92, -128, HBR[0], 4, 18, 26); },
  },
  /* ---------- elites: two seconds ---------- */
  general: {
    n: "follows its banner onto the field and is saluted by ghostly soldiers", t: 2,
    at: function (t) {
      var u = KIT.seg(t, 0.55, 1.12), g = u > 0 && u < 1 ? 1 : 0, s = Math.sin(t * 17) * g, q = abump(t, 1.2, 1.36, 1.68, 1.92), f = cin(t, 0.04, 0.24, 0, -150, 0, -40, 42);
      f[0] = 13 * Math.sin((t - 0.28) * 26) * (t > 0.28 ? Math.max(0, 1 - (t - 0.28) / 0.55) : 0) - 3 * q;
      return { k: { "k-flag": f, "k-man": [2 * s, 0, 42, -96 * (1 - u), -Math.abs(s) * 5, 1, 1, KIT.seg(t, 0.55, 0.68)], "k-ll": [s * 32, -8, 22], "k-lr": [-s * 32, 8, 22], "k-cape": [13 * g + 4 * s + 7 * Math.sin(t * 13) * q, 0, -12], "k-sword": [-24 * q, 27, -4, 0, -9 * q], "k-head": [-5 * q, 0, -14] } };
    },
    bk: function (c, t, col) { [-66, 66].forEach(function (x, i) { var a = abump(t, 0.95 + i * 0.1, 1.2 + i * 0.1, 1.65, 1.95); if (a > 0) eghost(c, x, -2 - 12 * (1 - KIT.seg(t, 0.95 + i * 0.1, 1.2 + i * 0.1)), 1, col, 0, a); }); },
    fx: function (c, t) { cdust(c, t, 0.27, -40, 0, 8, 24, 0.45); KIT.flash(c, t, 0.27, -40, -4, 28, "#fff3b8", 0.2); for (var i = 0; i < 3; i++) cdust(c, t, 0.64 + i * 0.18, -78 + i * 30, 0, 4, 13, 0.4); var a = abump(t, 1.26, 1.4, 1.5, 1.72); if (a > 0) { KIT.flash(c, 0.3, 0, 40, -122, 40 * a, "#fff3b8", 1); estar(c, 40, -122, 21 * a, "#fff"); } },
  },
  raider: {
    n: "races in, slides to a stop and rears up with its cutlass in the air", t: 2,
    at: function (t) {
      var g = t < 0.66 ? 1 : 0, s = Math.sin(t * 27) * g, sl = abump(t, 0.6, 0.7, 0.84, 0.96), q = abump(t, 0.92, 1.12, 1.34, 1.5), k = Math.sin(t * 24) * q, h = abump(t, 1.56, 1.68, 1.8, 1.96);
      return { x: akf(t, [0, -250, 0.6, -40, 0.92, 0]), y: -Math.abs(s) * 10, r: s * 4 - 9 * sl - 30 * q, o: KIT.seg(t, 0, 0.1), k: { "k-l1": [s * 44 - 20 * sl, -26, 12], "k-l3": [s * 40 - 20 * sl, -18, 14], "k-l2": [-s * 44 - 34 * sl - 50 * q + 20 * k, 12, 12], "k-l4": [-s * 44 - 34 * sl - 66 * q - 20 * k, 20, 10], "k-rider": [7 * g - 9 * sl + 17 * q, -4, -4], "k-sword": [akf(t, [0.92, 0, 1.1, -40, 1.4, 320, 1.52, 360]), 5, -18, 0, -8 * q], "k-flag": [-16 * g + 8 * sl - 8 * q + 5 * Math.sin(t * 17) * (1 - KIT.seg(t, 1.4, 1.9)), -30, 8], "k-hat": [-12 * h, 0, -42, 0, -13 * h] } };
    },
    fx: function (c, t) { var i; for (i = 0; i < 8; i++) cdust(c, t, 0.05 + i * 0.075, -235 + i * 25, 0, 4, 15, 0.45); for (i = 0; i < 5; i++) cdust(c, t, 0.64 + i * 0.05, 4 + i * 11, 0, 5, 19, 0.5); if (t < 0.6) for (i = 0; i < 5; i++) { var x = akf(t, [0, -250, 0.6, -40]) - 60; c.globalAlpha = 0.6; KIT.trail(c, [[x - 34 - 30 * KIT.rnd(i), -18 - i * 20], [x, -18 - i * 20]], "#fff", 2.4); } c.globalAlpha = 1; cdust(c, t, 1.48, 22, 0, 10, 32, 0.45); KIT.ring(c, t, 1.48, 14, 0, 54, DUST, 0.4, 4); var a = abump(t, 1.1, 1.2, 1.24, 1.4); if (a > 0) estar(c, 44, -112, 15 * a, "#fff"); },
  },
  infiltrator: {
    n: "leaves footprints first, then three green eyes light up and it shows itself", t: 2,
    at: function (t) { var o = akf(t, [0.95, 0, 1.45, 1]), q = KIT.ez(KIT.seg(t, 1.4, 1.8)); return { o: 1, y: 5 * (1 - KIT.seg(t, 1.1, 1.5)), k: { "k-cape": [8 * Math.sin(t * 9) * (1 - KIT.seg(t, 1.5, 1.95)), 0, -10, 0, 0, 1, 1, o], "k-rest": [0, 0, 0, 0, 0, 1, 1, o], "k-tr": [0, 0, 0, 0, 0, 1, 1, KIT.seg(t, 1.5, 1.9)], "k-bow": [360 * q, 13, -6], "k-dag": [-30 * abump(t, 1.5, 1.66, 1.72, 1.92), -13, -4] } }; },
    bk: function (c, t) {
      for (var i = 0; i < 9; i++) { var t0 = 0.04 + i * 0.085, u = KIT.seg(t, t0, t0 + 0.08), x = -158 + i * 19, y = i % 2 ? 5 : -5, a = u * (1 - KIT.seg(t, 1.05 + i * 0.05, 1.45 + i * 0.05)); if (a <= 0) continue; c.globalAlpha = 0.4 * a; eoval(c, x, y, 13 + 10 * (1 - KIT.seg(t, t0, t0 + 0.25)), 7, "#6dff9a"); c.globalAlpha = a; eoval(c, x, y, 9, 4.4, "#2f8a52"); eoval(c, x, y, 7, 3, "#c6ffd8"); }
      c.globalAlpha = 0.4 * abump(t, 0.7, 0.95, 1.1, 1.4); eoval(c, 0, -50, 36, 54, "#12141e"); c.globalAlpha = 1;
    },
    fx: function (c, t) {
      for (var i = 0; i < 3; i++) apuff(c, t, 0.66 + i * 0.12, 0, -28 - i * 20, 10, 40, "#3a3f55", 0.75);
      [[-5.4, -66, 3.7, 0.8], [5.4, -66, 3.7, 0.86], [0, -74.6, 2.9, 0.98]].forEach(function (e) { var a = KIT.seg(t, e[3], e[3] + 0.08) * (1 - KIT.seg(t, 1.35, 1.55)), s = t > 1.12 && t < 1.2 ? 0.12 : 1; if (a <= 0) return; KIT.flash(c, 0.2, 0, e[0], e[1], 13 * a, "#6dff9a", 1); c.globalAlpha = a; eoval(c, e[0], e[1], e[2], e[2] * s, "#6dff9a"); eoval(c, e[0], e[1], e[2] * 0.45, e[2] * 0.45 * s, "#f2fff6"); });
      c.globalAlpha = 1; KIT.spark(c, t, 1.78, 60, -58, 8, "#d8ffe4");
    },
  },
  lich: {
    n: "climbs out of its own grave", t: 2, clip: 1,
    at: function (t) { var u = KIT.ez(KIT.seg(t, 0.78, 1.34)), q = abump(t, 1.4, 1.56, 1.76, 1.96), h = cpop(t, 1.36, 0.34, 0, -30, -160); h[0] += 10 * q; return { y: 128 * (1 - u) - 7 * q, x: Math.sin(t * 60) * 1.4 * abump(t, 0.78, 0.86, 1.2, 1.34), o: t < 0.76 ? 0 : 1, k: { "k-halo": h, "k-staff": [-8 * (1 - u), 15, -3, 0, -9 * q], "k-hand": [16 * q, -15, -3, 0, -6 * q], "k-skull": [akf(t, [1.1, -14, 1.3, 10, 1.45, 0]), 0, -14], "k-bones": cpop(t, 1.5, 0.36, 46, 42) } }; },
    bk: function (c, t) {
      var u = KIT.ez(KIT.seg(t, 0.04, 0.3)), d = KIT.seg(t, 1.24, 1.44), a = abump(t, 0.3, 0.6, 1.6, 2);
      c.globalAlpha = 0.55 * a; eoval(c, 0, 0, 62 * a, 14 * a, "#6fbf33"); c.globalAlpha = 1;
      chole(c, akf(t, [0.35, 0, 0.75, 1, 1.45, 1, 1.75, 0]), 44);
      if (u > 0 && d < 1) { c.save(); c.globalAlpha = 1 - d; c.beginPath(); c.rect(-60, -140, 120, 140); c.clip(); c.translate(0, 74 * (1 - u) + 34 * d); c.rotate(0.05 + 0.1 * d); c.beginPath(); c.moveTo(-25, 8); c.lineTo(-25, -44); c.quadraticCurveTo(-25, -70, 0, -70); c.quadraticCurveTo(25, -70, 25, -44); c.lineTo(25, 8); c.closePath(); c.fillStyle = "#8b919e"; c.fill(); c.lineWidth = 3; c.strokeStyle = BA.o; c.stroke(); KIT.trail(c, [[-13, -48], [13, -48]], "#565c69", 3.4); KIT.trail(c, [[-13, -38], [9, -38]], "#565c69", 3.4); KIT.trail(c, [[-13, -28], [12, -28]], "#565c69", 3.4); KIT.trail(c, [[20, -58], [10, -44], [18, -30], [8, -14]], BA.o, 2); c.restore(); }
    },
    fx: function (c, t) { cdust(c, t, 0.08, 0, 0, 9, 32, 0.45); cbit(c, t, 0.42, 0, -2, 8, 56, 0.7, function (i) { cstone(c, 4 + (i % 3), "#6b563d"); }); ehand(c, -20, 3, abump(t, 0.42, 0.56, 0.86, 1.02), 1.1, 1, KIT.seg(t, 0.62, 0.8), 1); ehand(c, 22, 4, abump(t, 0.52, 0.66, 0.9, 1.06), 1, -1, KIT.seg(t, 0.68, 0.86), 1); cbit(c, t, 1.28, 0, -36, 8, 70, 0.62, function (i) { cstone(c, 5 + (i % 3) * 2, "#8b919e"); }); cdust(c, t, 1.24, 0, -4, 10, 38, 0.5); KIT.flash(c, t, 1.5, 0, -72, 74, "#b8ff5a", 0.4); },
  },
  archmage: {
    n: "rises out of an open spell book, with its four orbs ahead of it", t: 2,
    at: function (t) {
      var u = akf(t, [0.92, 0.03, 1.24, 1.1, 1.4, 1]), i, k = { "k-ring": cpop(t, 1.2, 0.4, 0, -14, 200), "k-rest": [0, 0, 36, 0, 0, u, cspin(t, 0.9, 1.4, 2), t < 0.92 ? 0 : 1], "k-hat": [akf(t, [1.24, 0, 1.36, 12, 1.5, -6, 1.62, 0]), 0, -30] };
      for (i = 0; i < 4; i++) { var t0 = 0.36 + i * 0.13, v = KIT.ez(KIT.seg(t, t0, t0 + 0.5)), w = 1 - KIT.seg(t, 1.3, 1.85), a = i * 1.571 + t * 5, X = Math.cos(a) * 44 * w * w, Y = Math.sin(a) * 22 * w * w; k["k-orb" + (i ? ":" + i : "")] = [0, 0, 0, (0 - AOP[i][0]) * (1 - v) + (X - AOP[i][0] * w * 0.4) * v * (w > 0 ? 1 : 0), (34 - AOP[i][1]) * (1 - v) + Y * v, Math.max(0.001, KIT.seg(t, t0, t0 + 0.2)), 1, t > t0 ? 1 : 0]; }
      return { y: -11 * abump(t, 1.2, 1.4, 1.6, 1.95), k: k };
    },
    bk: function (c, t) { var a = abump(t, 0.24, 0.45, 1.2, 1.6), i; for (i = 0; i < 4; i++) { c.globalAlpha = 0.28 * a; c.fillStyle = ACOL[i][0]; c.beginPath(); c.moveTo(-14 + i * 7, -4); c.lineTo(-7 + i * 7, -4); c.lineTo(-16 + i * 26, -150); c.lineTo(-62 + i * 26, -150); c.fill(); } c.globalAlpha = 1; },
    fx: function (c, t) {
      var f = KIT.seg(t, 0, 0.2), o = KIT.ez(KIT.seg(t, 0.22, 0.36)), al = 1 - KIT.seg(t, 1.2, 1.36), i;
      if (al > 0) { c.save(); c.globalAlpha = al; c.translate(0, -5 - 130 * (1 - f * f) + 0); c.rotate((1 - f) * 3); c.lineJoin = "round"; c.lineWidth = 2.6; c.strokeStyle = BA.o; [-1, 1].forEach(function (s) { c.save(); c.scale(s * (0.35 + 0.65 * o), 1); c.fillStyle = "#3a5fa8"; c.beginPath(); c.moveTo(0, 5); c.lineTo(32, 1); c.lineTo(28, -9); c.lineTo(0, -4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#fff6e0"; c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(13, -8, 28, -3); c.lineTo(25, -12); c.quadraticCurveTo(12, -16, 0, -7); c.closePath(); c.fill(); c.stroke(); c.restore(); }); c.restore(); }
      cdust(c, t, 0.2, 0, 0, 7, 26, 0.4);
      for (i = 0; i < 4; i++) KIT.flash(c, t, 0.36 + i * 0.13, 0, -12, 30, ACOL[i][0], 0.26);
      KIT.flash(c, t, 1.18, 0, -44, 82, "#f1e2ff", 0.36);
      for (i = 0; i < 4; i++) KIT.burst(c, t, 1.18, 0, -44, ACOL[i], 6, 84, 0.65, 4);
    },
  },
  airship: {
    n: "blows up its balloon until the ropes pull tight, then lifts off", t: 2,
    at: function (t) {
      var u = KIT.seg(t, 0.12, 1.02), p = u + 0.045 * Math.sin(u * 25) * (1 - u), y = Math.max(0.07, akf(t, [0.12, 0.07, 0.45, 0.4, 0.75, 0.72, 1.02, 1.06, 1.12, 1])) + 0.04 * Math.sin(u * 25) * (1 - u), x = 0.5 + 0.5 * KIT.ez(p), h = abump(t, 1.12, 1.45, 1.6, 1.98), j = abump(t, 1.08, 1.14, 1.16, 1.24);
      return { y: -36 * h - 3 * j, r: 4 * Math.sin(t * 7) * h, k: { "k-hull": [3 * Math.sin(t * 9) * h, 0, -10, 0, -16 * abump(t, 0, 0, 0, 0.1)], "k-bal": [5 * Math.sin(t * 14) * (1 - KIT.seg(t, 0.9, 1.15)), 0, -14, 0, 24 * (1 - KIT.ez(KIT.seg(t, 0.5, 1.02))), y, x / y, KIT.seg(t, 0, 0.08)], "k-ropes": [0, 0, 0, 0, 0, 1, 1, KIT.seg(t, 0.86, 1.02)], "k-prop": [t > 0.9 ? 1440 * KIT.ez(KIT.seg(t, 0.95, 2)) : 0, 0, 0] } };
    },
    bk: function (c, t) { c.globalAlpha = 0.34 * abump(t, 1.12, 1.45, 1.6, 1.98); eoval(c, 0, 1, 46, 9, "#0a0a14"); c.globalAlpha = 1; },
    fx: function (c, t) { for (var i = 0; i < 6; i++) { var f = 0.14 + i * 0.14, a = abump(t, f, f + 0.04, f + 0.07, f + 0.13); if (a > 0) { eoval(c, 0, -47 - 6 * a, 5 * a, 11 * a, "#ff8a1e"); eoval(c, 0, -45 - 4 * a, 2.6 * a, 6 * a, "#ffe08a"); } } [[-26, 1.14], [22, 1.2]].forEach(function (q) { var u = KIT.seg(t, q[1], q[1] + 0.24); if (u > 0 && t < q[1] + 0.6) { c.globalAlpha = 1 - KIT.seg(t, q[1] + 0.4, q[1] + 0.6); eoval(c, q[0], -18 + 16 * u * u, 6, 7, "#c9a26a"); eoval(c, q[0], -18 + 16 * u * u, 6, 7, BA.o, 2); c.globalAlpha = 1; } cdust(c, t, q[1] + 0.22, q[0], 0, 5, 14, 0.36); }); cdust(c, t, 1.12, 0, 0, 10, 42, 0.5); cdust(c, t, 1.92, 0, 0, 6, 26, 0.3); },
  },
  maelstrom: {
    n: "opens as a whirlpool, grows up to the clouds and opens its eye", t: 2, sea: 1,
    at: function (t) {
      var w = Math.sin(t * 24) * abump(t, 0.4, 0.6, 1.2, 1.75), e = Math.max(0.03, akf(t, [1.28, 0.03, 1.4, 0.35, 1.47, 0.1, 1.6, 1.12, 1.72, 1])), f = Math.max(0.02, akf(t, [0.4, 0.02, 0.82, 1.1, 0.95, 1])), k = { "k-pool": [0, 0, 38, 0, 0, Math.max(0.03, KIT.ez(KIT.seg(t, 0.05, 0.5)))], "k-fun": [5 * w, 0, 40, 0, 0, f, Math.min(1, 0.4 + 0.6 * KIT.seg(t, 0.5, 0.95)), t > 0.4 ? 1 : 0], "k-cloud": [4 * w, 0, -40, 0, 0, Math.max(0.03, akf(t, [0.68, 0.03, 1.02, 1.12, 1.16, 1])), 1, t > 0.68 ? 1 : 0], "k-eye": [0, 0, -32, 0, 0, e, 1 / Math.max(e, 0.4) > 2 ? 2 : 1 / Math.max(e, 0.5), t > 1.28 ? 1 : 0], "k-iris": [0, 0, -32, akf(t, [1.6, 0, 1.68, -7, 1.76, -7, 1.84, 7, 1.9, 7, 1.98, 0]), 0] }, i;
      for (i = 0; i < 5; i++) k["k-bolt" + (i ? ":" + i : "")] = cpop(t, 1.12 + i * 0.07, 0.26, 0, 0, 60);
      return { k: k };
    },
    fx: function (c, t) {
      var a = abump(t, 0.02, 0.2, 0.8, 1.2), i;
      for (i = 0; i < 12; i++) { var u = (t * 1.3 + i / 12) % 1, r = 74 * (1 - u) + 4, p = i * 1.9 + u * 6; c.globalAlpha = a * Math.sin(u * 3.14); eoval(c, 0, 0, r, r * 0.24, i % 2 ? FOAM : "#9fd4f5", 3, p, p + 1.2); }
      a = abump(t, 0.5, 0.7, 1.05, 1.3);
      for (i = 0; i < 10; i++) { u = (t * 1.4 + KIT.rnd(i)) % 1; p = i * 0.628; c.globalAlpha = 0.65 * a * Math.sin(u * 3.14); eoval(c, Math.cos(p) * 104 * (1 - u), -84 + Math.sin(p) * 34 * (1 - u), 12, 8, "#7b8ab0"); }
      c.globalAlpha = 1; csplash(c, t, 0.42, 0, 66, 30, 15);
      if (t > 1.14 && t < 1.32) { abolt(c, -20, -78, -54, 2, Math.floor(t * 24), 3.6, "#ffd83a"); abolt(c, 22, -78, 58, 3, Math.floor(t * 24) + 9, 3.6, "#ffd83a"); }
      KIT.flash(c, t, 1.14, 0, -60, 92, "#fff6c0", 0.28); KIT.flash(c, t, 1.58, 0, -74, 48, "#ffe04a", 0.3); KIT.ring(c, t, 1.16, 0, 0, 84, FOAM, 0.6, 4);
    },
  },
  hydra: {
    n: "hatches from a huge egg, one head after another", t: 2, clip: 1,
    at: function (t) {
      var b = t > 1.16, z = b ? akf(t, [1.16, 0.74, 1.36, 1.1, 1.5, 1]) : 0.74, w = Math.sin(t * 40) * abump(t, 0.12, 0.2, 0.36, 0.46), q = abump(t, 1.42, 1.54, 1.76, 1.94), o = b ? 1 : 0, e = 1 - KIT.ez(KIT.seg(t, 1.14, 1.36)), h = function (t0, x, px, py, dx, dy) { var u = KIT.ez(KIT.seg(t, t0, t0 + 0.16)); return [akf(t, [t0, 0, t0 + 0.18, x, t0 + 0.32, -x * 0.6, t0 + 0.46, 0]) - 7 * q, px, py, dx * e, dy * e + 46 * (1 - u), 1, 1, t > t0 ? 1 : 0]; }, k = { "k-h1": h(0.46, -14, 12, 8, -44, -10), "k-h2": h(0.66, 14, 12, 16, -18, -36), "k-h0": h(0.86, 10, 4, 4, -8, -8), "k-jaw": [24 * q + 14 * abump(t, 0.94, 1, 1.04, 1.12), -2, 6], "k-w": [akf(t, [1.16, 96, 1.42, -14, 1.6, 0]) + 8 * Math.sin(t * 20) * q, 8, 4, 0, 0, 1, 1, o], "k-tail": [akf(t, [1.16, 60, 1.4, -16, 1.56, 0]), -36, 20, 0, 0, 1, 1, o], "k-body": [0, 0, 0, 0, 0, 1, 1, o], "k-col": [0, 0, 0, 0, 0, 1, 1, o], "k-fire": [0, 0, 0, 0, 0, Math.max(0.001, KIT.seg(t, 1.86, 1.98))] }, i;
      for (i = 1; i < 5; i++) k["k-l" + i] = [0, 0, 0, 0, 0, 1, 1, o];
      return { sx: z, sy: z * (1 - 0.1 * abump(t, 1.3, 1.36, 1.38, 1.5)), r: 6 * w, y: b ? -14 * abump(t, 1.16, 1.26, 1.27, 1.36) : 0, k: k };
    },
    fx: function (c, t) {
      var g = KIT.ez(KIT.seg(t, 0, 0.14)), w = Math.sin(t * 40) * abump(t, 0.12, 0.2, 0.36, 0.46) + Math.sin(t * 46) * 0.7 * abump(t, 0.9, 1.0, 1.1, 1.16), open = t > 0.46, i;
      if (t < 1.16 && g > 0) {
        c.save(); c.rotate(w * 0.1); c.scale(g * (1 + 0.05 * Math.sin(t * 30) * abump(t, 0.9, 1, 1.1, 1.16)), g); c.lineJoin = "round"; var egg = new Path2D();
        /* a whole egg, later only its lower half with a jagged edge */
        if (open) { egg.moveTo(-39, -46); [[-28, -38], [-20, -50], [-9, -39], [2, -51], [12, -40], [22, -50], [30, -40], [39, -46]].forEach(function (q) { egg.lineTo(q[0], q[1]); }); } else { egg.moveTo(-39, -40); egg.bezierCurveTo(-36, -76, -18, -98, 0, -98); egg.bezierCurveTo(18, -98, 36, -76, 39, -40); }
        egg.bezierCurveTo(42, -10, 24, 3, 0, 3); egg.bezierCurveTo(-24, 3, -42, -10, -39, -46); egg.closePath();
        c.fillStyle = "#cfc2ec"; c.fill(egg); c.save(); c.clip(egg); c.fillStyle = "rgba(58,44,105,.34)"; c.beginPath(); c.ellipse(26, -30, 26, 74, 0.2, 0, 6.283); c.fill();
        [[-20, -28, 8], [2, -14, 9], [20, -30, 7], [-2, -58, 8], [-17, -72, 6], [17, -74, 7], [-28, -8, 6], [25, -8, 6]].forEach(function (q) { if (!open || q[1] > -40) eoval(c, q[0], q[1], q[2], q[2] * 0.8, "#6f57b0"); }); c.restore();
        c.lineWidth = 3; c.strokeStyle = BA.o; c.stroke(egg);
        if (t > 0.24) KIT.trail(c, [[-34, -46], [-22, -38], [-12, -50], [0, -38], [10, -50]].slice(0, 2 + Math.floor((t - 0.24) * 16)), BA.o, 2.4);
        c.restore();
      }
      var shell = function (i) { c.fillStyle = i % 2 ? "#cfc2ec" : "#a893dc"; c.strokeStyle = BA.o; c.lineWidth = 2; c.beginPath(); c.moveTo(-9, 5); c.lineTo(-3, -8); c.lineTo(5, -3); c.lineTo(9, 6); c.closePath(); c.fill(); c.stroke(); };
      cdust(c, t, 0.1, 0, 0, 7, 32, 0.4); cbit(c, t, 0.45, 0, -72, 7, 60, 0.8, shell); cbit(c, t, 1.15, 0, -34, 13, 104, 0.8, shell);
      KIT.flash(c, t, 1.15, 0, -44, 82, "#e6dcff", 0.3); cdust(c, t, 1.34, 0, 0, 13, 52, 0.5); KIT.ring(c, t, 1.34, 0, 0, 74, DUST, 0.42, 4);
      /* a first try at its three breaths */
      [[36, -90, 84, -118], [68, -62, 116, -72], [70, -31, 116, -30]].forEach(function (q, i) { ebreath(c, t, 1.5, 1.86, [q[0], q[1]], q[2], q[3], HBR[i], i * 20, 9, 18); });
    },
  },
  chimera: {
    n: "is made of its animals, which rush in from all sides", t: 2,
    at: function (t) {
      var j = abump(t, 0.9, 0.96, 0.98, 1.14), q = abump(t, 1.24, 1.38, 1.66, 1.88), g = KIT.seg(t, 0.36, 0.9), e = KIT.ez, L = KIT.seg(t, 0.1, 0.9), k = {
        "k-body": cin(t, 0.62, 0.28, 0, -124, 24, 0, 6), "k-lion": [-540 * (1 - e(L)) - 9 * q, 25, -8, 150 * (1 - e(L)) + 5 * q, 40 * (1 - L * L) - 44 * Math.abs(Math.sin(L * 9.42)) * (1 - L), 1 + 0.16 * q, 1, KIT.seg(t, 0.1, 0.18)], "k-goat": [Math.sin(t * 21) * 24 * (1 - g) + 11 * Math.sin(t * 26) * q, -6, -8, -132 * (1 - e(g)), 38 * (1 - g) - 52 * Math.abs(Math.sin(g * 9.42)) * (1 - g), 1, 1, KIT.seg(t, 0.36, 0.44)], "k-wing": [46 * Math.sin(t * 24) * (1 - KIT.seg(t, 0.8, 1.05)) - 24 * q, -4, -2, 60 * (1 - e(KIT.seg(t, 0.22, 0.9))), -132 * (1 - e(KIT.seg(t, 0.22, 0.9))), 1, 1, KIT.seg(t, 0.22, 0.32)], "k-snake": [-84 * (1 - e(KIT.seg(t, 0.6, 0.92))) + 13 * Math.sin(t * 19) * q, -26, 10, -140 * (1 - KIT.seg(t, 0.1, 0.78)), 24 * (1 - KIT.seg(t, 0.62, 0.92)) + 4 * Math.sin(t * 30) * (1 - KIT.seg(t, 0.7, 0.9)), 1, 1, KIT.seg(t, 0.1, 0.2)],
      };
      [["k-l1", -24, 0.5], ["k-l2", -10, 0.56], ["k-l3", 16, 0.62], ["k-l4", 30, 0.68]].forEach(function (a) { k[a[0]] = cin(t, a[2], 0.24, 0, -104, 80, a[1], 28); });
      return { sy: 1 - 0.13 * j, sx: 1 + 0.08 * j, x: 1.5 * Math.sin(t * 62) * q, k: k };
    },
    fx: function (c, t) { var i; for (i = 0; i < 4; i++) { cdust(c, t, 0.16 + i * 0.16, 150 - i * 34, 0, 4, 13, 0.4); cdust(c, t, 0.42 + i * 0.12, -130 + i * 28, 0, 4, 12, 0.4); } KIT.flash(c, t, 0.9, 0, -46, 92, "#fff3d0", 0.34); KIT.burst(c, t, 0.9, 0, -46, ["#ffe9a0", "#fff", "#f0b25e"], 18, 92, 0.6, 4.4); cdust(c, t, 0.9, 0, 0, 12, 50, 0.5); for (i = 0; i < 3; i++) { var u = KIT.seg(t, 1.36 + i * 0.12, 1.7 + i * 0.12); if (u > 0 && u < 1) { c.globalAlpha = 0.9 * (1 - u); eoval(c, 46, -44, 12 + 32 * u, 18 + 40 * u, "#fff0c0", 3.6, -0.9, 0.9); } } c.globalAlpha = 1; },
  },
  juggernaut: {
    n: "is bolted together from heavy parts and blows its whistle", t: 2,
    at: function (t) {
      var r = function (t0, dx) { var u = KIT.ez(KIT.seg(t, t0, t0 + 0.34)); return [dx * 5 * (1 - u) * -1, 0, 0, dx * (1 - u), 0, 1, 1, KIT.seg(t, t0, t0 + 0.08)]; }, h = abump(t, 0.6, 0.63, 0.64, 0.74) + 1.4 * abump(t, 1.06, 1.1, 1.11, 1.24), q = abump(t, 1.38, 1.46, 1.74, 1.94), j = Math.sin(t * 74) * q;
      return { y: 3 * h - Math.abs(j) * 1.6, x: j, sy: 1 - 0.05 * abump(t, 1.28, 1.36, 1.38, 1.46), k: { "k-wheel": r(0.04, -130), "k-wheel:1": r(0.14, -150), "k-wheel:2": r(0.08, 130), "k-deck": cin(t, 0.4, 0.22, 0, -110, -9, 0, 20), "k-ram": [30 * (1 - KIT.seg(t, 0.66, 0.86)), 40, 10, 120 * (1 - KIT.ez(KIT.seg(t, 0.62, 0.86))) + 7 * q, 0, 1, 1, KIT.seg(t, 0.62, 0.7)], "k-top": cin(t, 0.84, 0.25, 0, -128, 12, 0, -10), "k-stakes": [0, 0, 0, 26 * (1 - KIT.seg(t, 1.16, 1.24)), 0, 1, 1, t > 1.16 ? 1 : 0] } };
    },
    fx: function (c, t) { var i; cdust(c, t, 0.08, -90, 0, 6, 18, 0.45); cdust(c, t, 0.12, 90, 0, 6, 18, 0.45); [[0.62, -34, -28], [0.62, 32, -28], [0.86, 42, -36], [1.09, -30, -46], [1.09, 30, -46], [1.22, -50, -42], [1.3, 0, -46], [1.36, 18, -46]].forEach(function (q) { chit(c, t, q[0], q[1], q[2]); }); cdust(c, t, 0.62, 0, 0, 10, 46, 0.45); cdust(c, t, 1.09, 0, 0, 13, 58, 0.5); KIT.ring(c, t, 1.09, 0, 0, 72, DUST, 0.4, 5); for (i = 0; i < 9; i++) apuff(c, t, 1.4 + i * 0.045, i % 2 ? -36 : -22, -116 - i * 5, 5, 17, "#eeebf2", 0.55); },
  },
  citadel: {
    n: "is built tower by tower, then its shield closes", t: 2, clip: 1,
    at: function (t) {
      var up = function (t0, d, h) { var u = KIT.seg(t, t0, t0 + d); return [0, 0, 0, u > 0 && u < 1 ? Math.sin(t * 80) * 0.8 : 0, h * (1 - KIT.ez(u)) - 5 * abump(t, t0 + d - 0.02, t0 + d + 0.04, t0 + d + 0.05, t0 + d + 0.13), 1, 1, t > t0 ? 1 : 0]; }, d = Math.max(0.05, akf(t, [1.4, 0.05, 1.68, 1.07, 1.82, 1]));
      return { k: { "k-wall": up(0.04, 0.38, 34), "k-tl": up(0.36, 0.36, 80), "k-tr": up(0.58, 0.36, 80), "k-tm": up(0.82, 0.42, 112), "k-dome": [0, 0, 42, 0, 0, d, 1, t > 1.4 ? 1 : 0] } };
    },
    fx: function (c, t) { var i; for (i = 0; i < 9; i++) cdust(c, t, 0.04 + i * 0.13, [-46, 40, -30, -38, 34, 24, -8, 12, 0][i], 0, 6, 24, 0.45); [[0.42, 0, -30], [0.72, -26, -52], [0.94, 26, -52], [1.24, 0, -70]].forEach(function (q) { chit(c, t, q[0], q[1], q[2]); }); cbit(c, t, 0.1, 0, -4, 8, 88, 0.7, function (i) { cstone(c, 4 + (i % 3) * 1.6, "#cfc8bb"); }); KIT.flash(c, t, 1.66, 0, -52, 92, "#dff6ff", 0.32); KIT.ring(c, t, 1.66, 0, 0, 84, "#dff6ff", 0.36, 4); },
  },
  abomination: {
    n: "grows together from flying scraps of flesh in a pool of blood", t: 2, clip: 1,
    at: function (t) {
      var j = Math.sin(t * 38) * abump(t, 0.5, 0.65, 1.2, 1.5), q = abump(t, 1.44, 1.56, 1.78, 1.94), b = Math.max(0.03, akf(t, [0.42, 0.03, 0.72, 0.62, 0.84, 0.5, 1.04, 1.14, 1.16, 1]));
      return { x: 1.6 * Math.sin(t * 66) * q, sx: 1 + 0.05 * j + 0.05 * q, sy: 1 - 0.05 * j + 0.04 * q, k: { "k-pool": [0, 0, 41, 0, 0, Math.max(0.02, akf(t, [0.02, 0.02, 0.4, 1.25, 1.2, 1.2, 1.6, 1]))], "k-body": [3 * j, 0, 34, 0, 0, b, 1, t > 0.42 ? 1 : 0], "k-ll": cpop(t, 0.92, 0.24, -12, 26), "k-lr": cpop(t, 0.98, 0.24, 14, 26), "k-al": cpop(t, 1.08, 0.28, -24, -4, 80), "k-ar2": cpop(t, 1.18, 0.26, 26, 8, -80), "k-ar1": cpop(t, 1.28, 0.28, 20, -10, 90), "k-h2": cpop(t, 1.14, 0.28, 14, -10, 40), "k-h1": cpop(t, 1.24, 0.28, -12, -10, -40), "k-jaw": [0, 0, 0, 0, 4 * q] } };
    },
    fx: function (c, t) {
      for (var i = 0; i < 26; i++) { var t0 = 0.02 + i * 0.034, u = KIT.seg(t, t0, t0 + 0.4), a = i * 2.4; if (u <= 0 || u >= 1) continue; var x = Math.cos(a) * 124 * (1 - u), y = -34 * u - (36 + 84 * KIT.rnd(i)) * 4 * u * (1 - u) * 0.6, r = 4 + 4.6 * KIT.rnd(i + 4); if (i % 5 === 2) { c.save(); c.translate(x, y); c.rotate(u * 9); eline(c, [[-8, 0], [8, 0]], "#f6e9d8", 4); c.restore(); continue; } eoval(c, x, y, r + 1.4, r + 1.4, BA.o); eoval(c, x, y, r, r, FLESH[i % 3]); }
      [[1.04, 0, -40], [1.2, -34, -40], [1.3, 38, -36], [1.4, 24, -76]].forEach(function (q) { KIT.burst(c, t, q[0], q[1], q[2], FLESH, 9, 40, 0.4, 4); });
      for (i = 0; i < 3; i++) { u = KIT.seg(t, 1.52 + i * 0.1, 1.84 + i * 0.1); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; eoval(c, -4, -62, 30 + 50 * u, 22 + 40 * u, "#ffd9d0", 3.6, -0.7, 0.7); eoval(c, -4, -62, 30 + 50 * u, 22 + 40 * u, "#ffd9d0", 3.6, 2.44, 3.84); } }
      c.globalAlpha = 1;
    },
  },
  /* ---------- guardians: 1.3 seconds ---------- */
  gskel: {
    n: "is pulled together from loose bones, the skull comes last", t: 1.3,
    at: function (t) { var h = KIT.seg(t, 0.66, 0.98), up = function (t0, d, dx, r, px, py) { var u = KIT.ez(KIT.seg(t, t0, t0 + d)); return [r * (1 - u), px, py, dx * (1 - u), (40 - py) * (1 - u) - 22 * Math.sin(u * 3.14), 1, 1, KIT.seg(t, 0, 0.1)]; }; return { y: -4 * abump(t, 1, 1.05, 1.06, 1.14), k: { "k-ll": up(0.12, 0.22, -52, -90, -7, 34), "k-lr": up(0.18, 0.22, 48, 90, 8, 34), "k-body": up(0.32, 0.26, -16, 88, 0, 10), "k-cape": [0, 0, 0, 0, 0, 1, 1, KIT.seg(t, 0.5, 0.7)], "k-arm": up(0.46, 0.28, 60, 110, 18, -9), "k-shield": up(0.52, 0.28, -60, -120, -26, 7), "k-head": [420 * (1 - KIT.ez(h)), 2, -32, 84 * (1 - h), 66 * (1 - h) - 66 * Math.sin(h * 3.14), 1, 1, KIT.seg(t, 0, 0.1)], "k-jaw": [22 * Math.abs(Math.sin(t * 24)) * (t > 1.02 && t < 1.28 ? 1 : 0), -5, -19] } }; },
    fx: function (c, t, col) { [[0.34, 0], [0.58, 0], [0.98, -40]].forEach(function (q) { cdust(c, t, q[0], 0, q[1], 5, 18, 0.35); }); for (var i = 0; i < 7; i++) { var u = KIT.seg(t, 0.05 + i * 0.05, 0.5 + i * 0.05); if (u > 0 && u < 1) { c.save(); c.translate((i % 2 ? 1 : -1) * (74 + i * 5) * (1 - u), -4 - 34 * u - 24 * Math.sin(u * 3.14)); c.rotate(u * 9 + i); c.globalAlpha = 1 - KIT.seg(u, 0.85, 1); eline(c, [[-6, 0], [6, 0]], "#efe8d4", 3.4); c.restore(); } } c.globalAlpha = 1; KIT.flash(c, t, 1, 6, -70, 24, col[0], 0.26); },
  },
  ggolem: {
    n: "builds itself out of rolling rocks", t: 1.3,
    at: function (t) { var r = function (t0, dx, px, py) { var u = KIT.ez(KIT.seg(t, t0, t0 + 0.28)); return [-dx * 4 * (1 - u), px, py, dx * (1 - u), (26 - py) * (1 - u) * 0.8, 1, 1, KIT.seg(t, t0, t0 + 0.08)]; }, h = abump(t, 0.56, 0.6, 0.61, 0.7); return { y: 2 * h, x: Math.sin(t * 70) * 1.5 * h, sy: 1 - 0.05 * h, k: { "k-ll": r(0.02, -112, -16, 30), "k-lr": r(0.08, 112, 17, 30), "k-body": cin(t, 0.32, 0.26, 0, -120, 40, 0, 0), "k-al": r(0.56, -112, -40, 16), "k-ar": r(0.62, 112, 46, 16), "k-head": cin(t, 0.86, 0.22, 0, -84, -110, 6, -46) } }; },
    fx: function (c, t, col) { cdust(c, t, 0.05, -80, 0, 6, 20, 0.45); cdust(c, t, 0.1, 80, 0, 6, 20, 0.45); cdust(c, t, 0.58, 0, 0, 12, 48, 0.5); KIT.ring(c, t, 0.58, 0, 0, 66, DUST, 0.4, 4); cbit(c, t, 0.58, 0, -30, 8, 72, 0.6, function (i) { cstone(c, 4 + (i % 3) * 1.6, "#a3a595"); }); KIT.flash(c, t, 1.1, 6, -92, 36, col[1], 0.2); KIT.spark(c, t, 1.08, 6, -80, 9, "#fff3d0"); },
  },
  gspider: {
    n: "lets itself down on a thread and spreads its legs", t: 1.3,
    at: function (t) { var u = akf(t, [0, -190, 0.42, -26, 0.54, -46, 0.7, 0]), k = 1 - KIT.seg(t, 0.56, 0.82), j = 7 * Math.sin(t * 34) * (1 - KIT.seg(t, 0.6, 1.25)), b = abump(t, 0.68, 0.73, 0.75, 0.88); return { y: u, r: 7 * Math.sin(t * 9) * (1 - KIT.seg(t, 0.5, 0.7)), sy: 1 - 0.14 * b, sx: 1 + 0.05 * b, k: { "k-s1": [34 * k + j, 14, 9], "k-f1": [42 * k - j, 19, 5], "k-s2": [20 * k - j, 9, 11], "k-f2": [24 * k + j, 14, 5], "k-s3": [-20 * k + j, 2, 11], "k-f3": [-16 * k - j, 6, 5], "k-s4": [-40 * k - j, -3, 9], "k-f4": [-36 * k + j, 2, 5], "k-fa": [14 * Math.abs(Math.sin(t * 22)) * (t > 0.9 && t < 1.25 ? 1 : 0), 30, 12] } }; },
    bk: function (c, t) { var y = this.at(t).y, f = KIT.seg(t, 0.72, 1.05), i, p = []; if (t < 0.72) KIT.trail(c, [[-26, -260], [-26, y - 62]], "#fff", 2.2); else if (f < 1) { for (i = 0; i <= 8; i++) p.push([-26 + Math.sin(i * 1.3 + f * 4) * 16 * f, -250 * (1 - i / 8) * (1 - f) - 62 * (i / 8) * (1 - f)]); c.globalAlpha = 1 - f; KIT.trail(c, p, "#fff", 2.2); } c.globalAlpha = 0.3 * KIT.seg(t, 0.1, 0.6) * (1 - KIT.seg(t, 0.7, 0.9)); eoval(c, 0, 0, 46, 9, "#000"); c.globalAlpha = 1; },
    fx: function (c, t) { cdust(c, t, 0.7, 0, 0, 10, 46, 0.42); },
  },
  gslime: {
    n: "oozes up out of a crack in the ground", t: 1.3,
    at: function (t) { var w = Math.sin(t * 19) * (1 - KIT.seg(t, 0.7, 1.28)), u = Math.max(0.03, akf(t, [0.12, 0.03, 0.5, 0.5, 0.86, 1.1, 1.08, 1])); return { sy: u * (1 + 0.12 * w), sx: Math.max(0.05, akf(t, [0.12, 0.2, 0.5, 0.86, 1, 1])) * (1 - 0.09 * w), o: t < 0.12 ? 0 : 1, k: { "k-flag": cpop(t, 0.86, 0.36, -13, -18, 70), "k-mouth": [0, 16, 6, 0, 0, 1 + 0.35 * abump(t, 0.94, 1.02, 1.1, 1.24)], "k-drip": [0, 0, 42, 0, 0, KIT.seg(t, 0.8, 1.15) || 0.001] } }; },
    bk: function (c, t) { var a = akf(t, [0, 0, 0.16, 1, 0.8, 1, 1.1, 0]), p = [[-46, 1], [-26, -3], [-10, 3], [8, -2], [24, 3], [46, -1]]; if (a > 0) { c.globalAlpha = a; KIT.trail(c, p, "#1c1210", 8 * a); c.globalAlpha = 1; } },
    fx: function (c, t, col) { for (var i = 0; i < 11; i++) { var u = KIT.seg(t, 0.08 + i * 0.06, 0.42 + i * 0.06); if (u <= 0 || u >= 1) continue; var x = (KIT.rnd(i) - 0.5) * 92, y = -44 * KIT.rnd(i + 4) * u - 2; if (u < 0.8) { eoval(c, x, y, 3 + 7 * u, 3 + 7 * u, col[0]); eoval(c, x, y, 3 + 7 * u, 3 + 7 * u, col[2], 2); eoval(c, x - 2, y - 2, 1.6, 1.6, col[1]); } else { c.globalAlpha = (1 - u) * 5; eoval(c, x, y, 12, 12, col[1], 2); c.globalAlpha = 1; } } cdust(c, t, 0.02, 0, 0, 7, 34, 0.4); },
  },
  gghost: {
    n: "fades in from cold mist and rattles its chains", t: 1.3,
    at: function (t) { var o = akf(t, [0.2, 0, 0.55, 0.5, 0.62, 0.22, 0.9, 1]), q = abump(t, 0.84, 0.94, 1.1, 1.26), w = Math.sin(t * 8) * (1 - KIT.seg(t, 0.8, 1.28)); return { o: o, y: 30 * (1 - KIT.ez(KIT.seg(t, 0.2, 0.85))) - 7 * q, x: 9 * w, sx: 1 + 0.06 * q, k: { "k-mouth": [0, 8, -15, 0, 0, 0.6 + 0.4 * KIT.seg(t, 0.5, 1.25) + 0.7 * q], "k-chain": [18 * Math.sin(t * 34) * q, -37, 7], "k-ar": [-22 * q + 4 * Math.sin(t * 30) * q, 18, -8], "k-tail": [-5 * w, 0, 0] } }; },
    bk: function (c, t, col) { for (var i = 0; i < 4; i++) apuff(c, t, i * 0.16, (i % 2 ? 1 : -1) * 16, -6 - i * 8, 9, 44, col[1], 0.8); },
    fx: function (c, t, col) { for (var i = 0; i < 3; i++) { var u = KIT.seg(t, 0.9 + i * 0.1, 1.2 + i * 0.05); if (u > 0 && u < 1) { c.globalAlpha = 0.85 * (1 - u); eoval(c, 8, -58, 12 + 42 * u, 12 + 34 * u, col[0], 2.8); } } c.globalAlpha = 1; for (i = 0; i < 8; i++) { u = KIT.seg(t, i * 0.09, 0.5 + i * 0.09); if (u > 0 && u < 1) { c.globalAlpha = Math.sin(u * 3.14); estar(c, (KIT.rnd(i) - 0.5) * 92, -90 * u * KIT.rnd(i + 3) - 8, 4.4, "#fff"); } } c.globalAlpha = 1; },
  },
};
function mvPuffAt(c, t, t0, x, y, r, col, dur) { var u = (t - t0) / dur; if (u > 0 && u < 1) mvPuff(c, u, x, y, r, col, 0.6); }
/* W = {box: the part of the map that is shown, at: [x, y] of the space}; o = {id, c: colour, n: how many, z: size or 0, big}.
   svg holds the figure, bk lies under it, fr over it. */
function comeScene(svg, bk, fr, W, o) {
  var C = COME[o.id], z = (o.z ? 0.27 * o.z : o.big ? 0.31 : 0.25) * (1160 / 540), p = W.at, B = W.box, q = B[2] / 480, cs = [bk.getContext("2d"), fr.getContext("2d")], col = UNITART[o.id].gu ? gcol(o.id, o.c) : o.c, T = C.t, end = T + (o.n > 1 ? 0.95 : 0.4);
  svg.innerHTML = '<clipPath id="comecl"><rect x="' + B[0] + '" y="' + (B[1] - 200) + '" width="' + B[2] + '" height="' + (p[1] + 3.5 * z - B[1] + 200) + '"/></clipPath><g' + (UNITART[o.id].bs && !UNITART[o.id].fg ? ' display="none"' : "") + '><ellipse rx="' + (UNITART[o.id].rx || 44) + '" ry="8" cy="-1" fill="' + o.c + '" fill-opacity=".3" stroke="' + BA.o + '" stroke-width="5"/><ellipse rx="' + (UNITART[o.id].rx || 44) + '" ry="8" cy="-1" fill="none" stroke="' + o.c + '" stroke-width="2.8"/></g><g><g>' + unitArt(o.id, o.c, o.wb ? "tre" : "ram") + '</g></g><text text-anchor="middle" font-family="Alegreya Sans,system-ui,sans-serif" font-weight="800" font-size="' + 40 * q + '" fill="#fff" stroke="' + BA.o + '" stroke-width="' + 8 * q + '" stroke-linejoin="round" paint-order="stroke">+' + o.n + "</text>";
  var g = svg.children, wrap = g[2], fig = wrap.firstChild, txt = g[3], cl = null;
  var draw = function (t) {
    t = Math.max(0, t);
    var on = t < T, r = KIT.ez(KIT.seg(t, 0, 0.18)), e = on ? C.at(t) : {}, u = KIT.seg(t, T - 0.08, T + 0.14), v = KIT.seg(t, T + 0.5, T + 0.9), k = bk.width / B[2], want = on && C.clip ? 1 : 0;
    apose(fig, e, [p[0], p[1], z, z]);
    if (want !== cl) { cl = want; want ? wrap.setAttribute("clip-path", "url(#comecl)") : wrap.removeAttribute("clip-path"); }
    g[1].setAttribute("transform", "translate(" + p[0] + "," + p[1] + ") scale(" + (z * Math.max(0.01, r)).toFixed(3) + ")");
    txt.setAttribute("opacity", o.n > 1 ? (u * (1 - v)).toFixed(2) : 0);
    txt.setAttribute("transform", "translate(" + p[0] + "," + (p[1] - 128 * z - 22 * q * (1 - Math.pow(1 - KIT.seg(t, T - 0.08, T + 0.9), 2))).toFixed(1) + ") scale(" + (0.5 + 0.5 * u + 0.25 * Math.sin(u * 3.14)).toFixed(3) + ")");
    cs.forEach(function (c, i) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, bk.width, bk.height);
      var f = i ? C.fx : C.bk;
      if (t <= 0 || t >= end || !f) return;
      c.setTransform(k * z, 0, 0, k * z, (p[0] - B[0]) * k, (p[1] - B[1]) * k);
      c.lineCap = c.lineJoin = "round";
      f.call(C, c, t, col);
      c.globalAlpha = 1;
    });
  };
  return { draw: draw, hit: end, len: end, T: T, rest: function () { draw(end + 1); } };
}
