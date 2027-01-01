/* ===== World bosses, second batch: Rust Colossus, Mirror Wraith, The Unwritten, Gale Charger, The Crimson Mass, Gilded Hoarder =====
   Same tables and helpers as boss-anim.js. New here: A.twin(v, miss, many, z) = pose of a copy of the boss behind each target (v = time
   as the target sees it), A.cut = {t, at(v, j, kill)} = the target in five strips (j = -2 to 2: x, y, see-through) after the hit,
   A.slain = the boss's own way to finish a target (instead of DIE of the target; a boss as target still dies its own death),
   A.back = seconds after the last hit until everything is over. */
["forge", "illusion", "fate", "momentum", "blood", "greed"].forEach(function (id) { BOSSES.push(id); UNITART[id] = { n: BOSSART[id].n.replace(/^The /, ""), bs: 1, m: "" }; });
/* ----- things to draw ----- */
function bcog(c, x, y, r, rot, a) {
  c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a === undefined ? 1 : a; c.beginPath();
  for (var i = 0; i < 20; i++) { var q = i * 0.31416, R = r * (i % 2 ? 1 : 0.74); c[i ? "lineTo" : "moveTo"](Math.cos(q - 0.07) * R, Math.sin(q - 0.07) * R); c.lineTo(Math.cos(q + 0.14) * R, Math.sin(q + 0.14) * R); }
  c.closePath(); c.fillStyle = "#aab0b6"; c.fill(); c.lineWidth = 2.6; c.strokeStyle = BA.o; c.stroke(); eoval(c, 0, 0, r * 0.5, r * 0.5, "#6d737a"); eoval(c, 0, 0, r * 0.24, r * 0.24, BA.o);
  c.restore(); c.globalAlpha = 1;
}
/* the top hat of the Mirror Wraith, x, y = the middle of the brim */
function bhat(c, x, y, s, r, a) {
  if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(r); c.scale(s, s); c.lineJoin = "round"; c.lineWidth = 2.2; c.strokeStyle = BA.o;
  c.beginPath(); c.moveTo(-9, 0); c.lineTo(-11, -14); c.lineTo(-13, -28); c.lineTo(12, -29); c.lineTo(9, -14); c.lineTo(9, 0); c.closePath(); c.fillStyle = "#51396f"; c.fill(); c.stroke(); c.fillStyle = "#d58bf0"; c.fillRect(-9, -7, 18, 6); eoval(c, 0, 1, 18, 5, BA.o); eoval(c, 0, 0.6, 16, 3.4, "#51396f"); c.restore();
}
function bcoin(c, x, y, r, turn, a) {
  var w = Math.max(0.16, Math.abs(Math.cos(turn)));
  c.save(); c.globalAlpha = a === undefined ? 1 : a; eoval(c, x, y, r * w + 1.4, r + 1.4, BA.o); eoval(c, x, y, r * w, r, "#ffd24a"); eoval(c, x, y, r * w * 0.62, r * 0.62, "#b98a1e", Math.max(1, r * 0.14)); c.restore();
}
/* a coin that lies flat */
function bflat(c, r) { eoval(c, 0, 0, r + 1.2, r * 0.66 + 1.2, BA.o); eoval(c, 0, 0, r, r * 0.66, "#ffd24a"); eoval(c, 0, -0.5, r * 0.56, r * 0.33, "#b98a1e", 1); }
/* a red tentacle of the Crimson Mass from a over b to d, u = how far it is out; g = lumps that run back along it (0 to 1, or -1 = none) */
function bflesh(c, a, b, d, w, u, g) {
  if (u <= 0.02) return;
  var p = bcurve(a, b, d, 16, Math.min(1, u)), i;
  btaper(c, p, w, BA.o, 4); btaper(c, p, w, "#8e1a2c"); btaper(c, p, w * 0.3, "#d2455a");
  if (g >= 0) for (i = 0; i < 3; i++) { var v = 1 - ((g * 2.4 + i / 3) % 1), q = p[Math.round(v * 16)], r = w * (0.86 - 0.3 * v); eoval(c, q[0], q[1], r + 2, r + 2, BA.o); eoval(c, q[0], q[1], r, r, "#e0324e"); eoval(c, q[0] - r * 0.3, q[1] - r * 0.3, r * 0.3, r * 0.3, "#ff9aa8"); }
}
/* a scrap of flesh, a bone or a tooth */
function bscrap(c, i) {
  if (i % 3 === 1) { KIT.trail(c, [[-8, 0], [8, 0]], BA.o, 7); [[-8, -2], [-8, 2], [8, -2], [8, 2]].forEach(function (q) { eoval(c, q[0], q[1], 4, 4, BA.o); }); KIT.trail(c, [[-8, 0], [8, 0]], "#f0e4c6", 4); [[-8, -2], [-8, 2], [8, -2], [8, 2]].forEach(function (q) { eoval(c, q[0], q[1], 2.6, 2.6, "#f0e4c6"); }); return; }
  var r = 8 + 5 * KIT.rnd(i); eoval(c, 0, 0, r + 2, r * 0.8 + 2, BA.o); eoval(c, 0, 0, r, r * 0.8, i % 2 ? "#a3203a" : "#6b1024"); eoval(c, -r * 0.3, -r * 0.25, r * 0.34, r * 0.2, "#d8596a");
}
/* its mouths, o = how far open, b = chewing */
function bmaws(k, o, b) { [["k-m1", 0.34], ["k-m2", 0.4], ["k-m3", 0.4], ["k-m4", 0.4]].forEach(function (q, i) { var v = 1 + q[1] * o - 0.5 * Math.max(0, b || 0) * (i ? 0.6 : 1); k[q[0]] = [0, 0, 0, 0, 0, 1 + q[1] * 0.6 * o, v / (1 + q[1] * 0.6 * o)]; }); return k; }
/* where the mouth in the middle is, in units of the figure; feet are 0 */
function bshard(c, r, i) { c.beginPath(); c.moveTo(-r * 0.7, r * 0.6); c.lineTo(-r * 0.9, -r * 0.4); c.lineTo(r * 0.15, -r); c.lineTo(r * 0.9, -r * 0.2); c.lineTo(r * 0.3, r * 0.8); c.closePath(); c.fillStyle = i % 3 ? "#bfe9f5" : "#e6b8f7"; c.fill(); c.lineWidth = 1.7; c.strokeStyle = BA.o; c.stroke(); }
/* blue and pink bars: a picture that is broken. They jump 20 times a second */
function bglitch(c, t, x, y, w, h, n, a) {
  if (a <= 0) return;
  var f = Math.floor(t * 20);
  for (var i = 0; i < n; i++) { c.globalAlpha = a * (0.6 + 0.4 * KIT.rnd(f + i)); c.fillStyle = i % 3 === 2 ? "#1d1830" : i % 2 ? "#ff3f9a" : "#3fe0ff"; c.fillRect(x + (KIT.rnd(f * 3 + i * 7) - 0.62) * w, y - KIT.rnd(f * 5 + i * 11) * h, w * (0.16 + 0.26 * KIT.rnd(f + i * 5)), 3.4 + 3 * KIT.rnd(i)); }
  c.globalAlpha = 1;
}
/* a clock face, h = where the big hand is (turns) */
function bclock(c, x, y, r, h, a) {
  if (a <= 0) return;
  c.globalAlpha = 0.86 * a; eoval(c, x, y, r + 2, r + 2, BA.o); eoval(c, x, y, r, r, "#2b2347"); c.globalAlpha = a; eoval(c, x, y, r * 0.88, r * 0.88, "#ffd65a", 1.8);
  for (var i = 0; i < 12; i++) { var q = i * 0.5236; KIT.trail(c, [[x + Math.cos(q) * r * 0.68, y + Math.sin(q) * r * 0.68], [x + Math.cos(q) * r * 0.8, y + Math.sin(q) * r * 0.8]], "#ffd65a", i % 3 ? 1.6 : 3); }
  [[h * 6.283, 0.66, 2.8], [h * 0.524 + 2, 0.42, 3.8]].forEach(function (q) { KIT.trail(c, [[x, y], [x + Math.sin(q[0]) * r * q[1], y - Math.cos(q[0]) * r * q[1]]], "#fff3b8", q[2]); });
  eoval(c, x, y, r * 0.07, r * 0.07, "#ff5fb0"); c.globalAlpha = 1;
}
/* an arrow that lies on the ground and points to where the Charger runs */
function barrow(c, x, y, s, a, f) {
  if (a <= 0) return;
  c.globalAlpha = a; [["#17121c", s * 0.56], ["#5fd6d0", s * 0.34], ["#d5fffb", s * 0.1]].forEach(function (q) { KIT.trail(c, [[x - s * 0.6 * f, y - s * 0.62], [x + s * 0.35 * f, y], [x - s * 0.6 * f, y + s * 0.62]], q[0], q[1]); }); c.globalAlpha = 1;
}
/* a drop of blood with a tail */
function bdrop(c, f, u, r) { if (u <= 0 || u >= 1) return; for (var p = [], i = 5; i >= 0; i--) p.push(f(Math.max(0, u - i * 0.03))); KIT.trail(c, p, "#7a0f22", r * 1.5); KIT.trail(c, p.slice(2), "#e0324e", r); eoval(c, p[5][0], p[5][1], r, r, "#e0324e"); eoval(c, p[5][0] - r * 0.3, p[5][1] - r * 0.3, r * 0.3, r * 0.3, "#ff9aa8"); }
function bpool(c, x, y, w, a) { if (w < 1 || a <= 0) return; c.globalAlpha = a; eoval(c, x, y, w + 1.5, w * 0.17 + 1.5, BA.o); eoval(c, x, y, w, w * 0.17, "#7a0f22"); eoval(c, x - w * 0.15, y - w * 0.02, w * 0.6, w * 0.07, "#c22340"); c.globalAlpha = 1; }
/* evenly spread numbers from 0 to 1 */
function bgold(i, k) { var q = (i + 1) * (k ? 0.7549 : 0.618); return q - Math.floor(q); }
/* a round heap of coins, u = how big */
function bheap(c, x, y, w, h, u) {
  if (u <= 0) return;
  var W = w * u, H = h * u, go = function (k) { c.beginPath(); c.moveTo(x - W - k, y + 3); c.bezierCurveTo(x - W * 0.72, y - H * 0.55 - k, x - W * 0.42, y - H * 1.02 - k, x, y - H * 1.02 - k); c.bezierCurveTo(x + W * 0.42, y - H * 1.02 - k, x + W * 0.72, y - H * 0.55 - k, x + W + k, y + 3); c.closePath(); };
  go(1.8); c.fillStyle = BA.o; c.fill(); go(0); c.fillStyle = "#e8a91e"; c.fill();
  for (var i = 0; i < 16; i++) { var s = bgold(i) * 2 - 1, q = bgold(i, 1) * Math.pow(1 - Math.abs(s) * 0.86, 0.8); c.save(); c.translate(x + s * 0.88 * W, y - q * H * 0.92); c.rotate(s * 0.7); bflat(c, 5.4); c.restore(); }
}
/* legs at a gallop, g = how much */
function bgal(k, a, g) { k["k-l1"] = [40 * Math.sin(a) * g, -20, 10]; k["k-l3"] = [40 * Math.sin(a + 0.9) * g, -16, 12]; k["k-l2"] = [(38 * Math.sin(a + 2.6) + 14) * g, 20, 8]; k["k-l4"] = [(38 * Math.sin(a + 3.5) + 6) * g, 18, 12]; return k; }

/* ---------------------------------------------------------------- attacks ---------------------------------------------------------------- */
/* where the saw is */
function bsaw(t, S, late) {
  var x0 = ARA + 74 * S.z, n = S.xs.length - 1, L = S.xs[n], h = S.ht[0] + late, e = S.ht[n] + late, r = 27 * S.z * 0.8, y = ARG - r + 4;
  if (S.miss) { var b = S.xs[0] - 40; if (t < h) return [x0 + (b - x0) * KIT.seg(t, 1.32, h), y, r]; }
  else { if (t < h) return [x0 + (S.xs[0] - x0) * KIT.seg(t, 1.32, h), y, r]; if (t < e) return [S.xs[0] + (L - S.xs[0]) * KIT.seg(t, h, e), y, r]; b = L + 44; if (t < e + 0.14) return [L + 44 * KIT.seg(t, e, e + 0.14), y, r]; e += 0.14; }
  var u = KIT.seg(t, e, 2.72 + late * 0.5), hx = ARA + 48 * S.z, hy = ARG - 24 * S.z; return [b + (hx - b) * u, y + (hy - y) * u - Math.sin(u * 3.14) * 84, r * (1 - 0.32 * u)];
}
ATK.forge = {
  n: "throws its gear, which rolls over the ground as a saw and cuts through everyone", hit: 1.8, end: 3.25, lag: 0.12,
  at: function (t, S) {
    var w = abump(t, 0.25, 0.85, 1.08, 1.28), h = abump(t, 1.12, 1.3, 1.5, 2), q = abump(t, 2.64, 2.72, 2.76, 3.05), a = t > 1.27 && t < 2.72, b = S && S.big ? abump(t, 1.06, 1.12, 1.16, 1.5) : 0;
    return { x: -12 * w + 14 * h - 8 * q, r: -8 * w + 9 * h - 4 * q, sy: 1 - 0.05 * abump(t, 1.2, 1.3, 1.34, 1.55), k: { "k-ar": [-88 * w + 34 * h + 12 * q, 28, -8], "k-cog": [KIT.seg(t, 0.2, 1.27) * 1440, 0, 0, 0, 0, a ? 0.001 : 1 + 0.32 * KIT.seg(t, 0.6, 1.1) * (t < 1.27 ? 1 : 0)], "k-al": [20 * w - 26 * h, -28, -8], "k-fire": [0, 0, 7, 0, 0, 1 + 0.2 * abump(t, 0.4, 0.8, 1.3, 2)], "k-ch": [0, 0, 0, 0, 0, 1 + 0.12 * Math.abs(Math.sin(t * 16)) * w], "k-gr": [0, 0, 0, -10 * b, 6 * b], "k-gl": [0, 0, 0, -10 * b, 6 * b] } };
  },
  fx: function (c, t, S) {
    var P = this.at(t, S), m = apt(P, "k-ar", 48, 18), i, x0 = ARA + 74 * S.z;
    for (i = 0; i < 5; i++) KIT.burst(c, t, 0.5 + i * 0.14, m[0], m[1], FIRE, 6, 40, 0.35, 3);
    for (i = 0; i < 3; i++) apuff(c, t, 0.3 + i * 0.3, ARA + (i - 1) * 22 * S.z, ARG - 104 * S.z, 5, 24 * S.z, "#bdb9c0", 0.7);
    (S.big ? [0.1, 0] : [0]).forEach(function (late) {
      if (t < 1.27 + late || t > 2.72 + late * 0.5) return;
      var p = bsaw(t, S, late), low = p[1] > ARG - p[2] + 2, j;
      if (low) { KIT.trail(c, [[Math.max(x0, p[0] - 90), ARG + 3], [p[0], ARG + 3]], "#2a211c", 5); KIT.trail(c, [[Math.max(x0, p[0] - 42), ARG + 3], [p[0], ARG + 3]], "#ff8a1e", 3); }
      for (j = 4; j > 0; j--) { var q = bsaw(t - j * 0.022, S, late); bcog(c, q[0], q[1], q[2], 0, 0.12); }
      bcog(c, p[0], p[1], p[2], t * 26);
    });
    for (i = 0; i < 9; i++) { var T = 1.36 + i * 0.075, g = bsaw(T, S, 0); if (g[1] > ARG - g[2] + 2) KIT.burst(c, t, T, g[0] - 14, ARG - 2, FIRE, 6, 46, 0.36, 3); }
    S.xs.forEach(function (x, i) {
      var h = S.ht[i];
      if (S.miss) { KIT.spark(c, t, h - 0.03, x - 30, ARG - 26, 13, "#ffe08a"); return; }
      KIT.burst(c, t, h, x, ARG - 34, ["#ffe08a", "#fff", "#ff8a1e"], 16, 84, 0.55, 4); KIT.flash(c, t, h, x, ARG - 34, 58, "#ffe08a", 0.2); bcut(c, t, h - 0.03, x, ARG - 40, -1.2, 56, "#ff8a1e");
    });
    /* the cannons on the shoulders of the Worldbound one */
    if (S.big) { KIT.flash(c, t, 1.08, ARA + 74 * S.z, ARG - 92 * S.z, 54, "#ffd27a", 0.22); apuff(c, t, 1.08, ARA + 74 * S.z, ARG - 92 * S.z, 7, 34, SMOKE, 0.6); S.xs.forEach(function (x, i) { var u = KIT.seg(t, 1.1 + i * 0.03, S.ht[i]), X = ARA + 74 * S.z, Y = ARG - 92 * S.z; if (u > 0 && u < 1) { var q = KIT.arcPos(u, X, Y, x, ARG - 30, 70); eoval(c, q[0], q[1], 9, 9, BA.o); eoval(c, q[0] - 1, q[1] - 1, 7, 7, "#ff7a1e"); } eboom(c, t, S.ht[i], x + 6, ARG - 34, 44); }); }
  },
};
ATK.illusion = {
  n: "tips his hat and steps back into his mirror. His double steps out behind the target, strikes with the cane and is gone in a puff of smoke", hit: 1.8, end: 3.2, lag: 0.13,
  at: function (t, S) {
    var i = KIT.ez(KIT.seg(t, 0.5, 0.86)), b = KIT.ez(KIT.seg(t, 2.42, 2.8)), z = 1 - i + b, a = abump(t, 0.12, 0.42, 0.6, 0.9), q = abump(t, 2.5, 2.8, 2.86, 3.1);
    return { r: 2.4 * Math.sin(t * 15) * abump(t, 0.6, 0.8, 1, 1.5), sy: 1 + 0.03 * a, k: { "k-wr": [14 * i * (1 - b), 0, -6, 0, -8 * a - 6 * q, Math.max(0.05, z), 1, z > 0.12 ? 1 : 0], "k-al": [40 * a + 20 * q, -8, -26], "k-ar": [-40 * a - 20 * q, 10, -26], "k-cane": [-360 * KIT.ez(KIT.seg(t, 0.14, 0.52)), 34, 3], "k-hd": [9 * a - 5 * q, 1, -30], "k-shd": [160 * KIT.ez(KIT.seg(t, 0.2, 2.8)), 0, 0, 0, -6 * a], "k-m2": [0, 0, 0, 0, 0, 1 + 0.06 * a], "k-xf": [0, 0, 0, 0, 0, 1, 1, z > 0.9 ? 1 : 0] } };
  },
  twin: function (v, miss, many, z) {
    var o = akf(v, [1.02, 0, 1.2, 1, 2.08, 1, 2.2, 0]), w = abump(v, 1.24, 1.5, 1.64, 1.78), h = akf(v, [1.66, 0, 1.78, 1, 1.9, 1, 2.08, 0.6]);
    return { x: 26 * h - 7 * w, y: -6 * abump(v, 1.5, 1.68, 1.72, 1.8), r: -9 * w + 13 * h, o: o, sx: 0.4 + 0.6 * akf(v, [1.02, 0, 1.18, 1.15, 1.26, 1]), k: { "k-mir": [0, 0, 0, 0, 0, 1, 1, 0], "k-shd": [0, 0, 0, 0, 0, 1, 1, 0], "k-xb": [0, 0, 0, 0, 0, 1, 1, 0], "k-ar": [-122 * w - 34 * h, 10, -26], "k-cane": [-92 * w - 50 * h, 34, 3], "k-hd": [-8 * w + 10 * h, 1, -30], "k-al": [30 * w, -8, -26] } };
  },
  fx: function (c, t, S) {
    var i, mx = ARA, my = ARG - 54 * S.z;
    KIT.flash(c, t, 0.74, mx, my, 74 * S.z, "#e6b8f7", 0.4); KIT.ring(c, t, 0.76, mx, my, 62 * S.z, "#d58bf0", 0.5, 4); KIT.flash(c, t, 2.44, mx, my, 74 * S.z, "#e6b8f7", 0.36);
    S.xs.forEach(function (x, i) {
      var h = S.ht[i], X = S.miss ? x - (S.z + S.zd) * 32 : x + 26 + S.z * 25, Y = ARG - 40 * S.z, y = ARG - 42;
      if (t < h) { apuff(c, t, h - 0.8, X, Y, 9, 52, "#b48ad0", 0.55); KIT.burst(c, t, h - 0.72, X, Y, ["#e6b8f7", "#fff"], 9, 56, 0.5, 3.4); }
      if (S.miss) { KIT.spark(c, t, h - 0.03, x - 24, y, 12, "#e6b8f7"); bcut(c, t, h - 0.05, x - 22, y, 0.7, 34, "#d58bf0"); }
      else { [-0.5, -0.42].forEach(function (a, j) { bcut(c, t, h - 0.04 + j * 0.03, x + (j - 1) * 11, y, a, 52, "#d58bf0"); }); KIT.flash(c, t, h, x, y, 56, "#f3dcff", 0.2); }
      apuff(c, t, h + 0.24, X, Y, 13, 64, "#b48ad0", 0.75); apuff(c, t, h + 0.28, X, Y - 6, 8, 40, "#efe3fb", 0.6);
      c.save(); c.translate(0, ARG); bbits(c, t, h + 0.24, X, -44 * S.z, S.big ? 15 : 8, S.big ? 92 : 62, 0.75, function (j) { bshard(c, 5 + (j % 3) * 2, j); }); c.restore();
      /* the Worldbound one: splinters of the mirror rain down with the blow */
      if (S.big) for (var j = 0; j < 7; j++) { var u = KIT.seg(t, h - 0.34 + j * 0.03, h + j * 0.03); if (u > 0 && u < 1) { c.save(); c.translate(x + (j - 3) * 13 - 46 * (1 - u), ARG - 24 - 150 * (1 - u)); c.rotate(0.4); c.scale(0.7, 1.5); bshard(c, 9, j); c.restore(); } }
    });
  },
};
ATK.fate = {
  n: "writes another ending, and as the clock stops everyone falls apart into strips", hn: "is put back together", hit: 1.8, end: 3.2, lag: 0.12, back: 1.05,
  cut: { t: 0.86, at: function (v, j, kill) {
    var a = kill ? KIT.ez(KIT.seg(v, 0, 0.18)) * 0.5 + KIT.seg(v, 0.3, 1.5) : akf(v, [0, 0, 0.1, 1, 0.5, 0.8, 0.74, 0]), f = Math.floor(v * 18);
    return [(Math.abs(j) % 2 ? 1 : -1) * (15 + 3 * Math.abs(j)) * a * (kill ? 1.7 : 1) + (KIT.rnd(f + j + 5) - 0.5) * 4 * a, kill ? 16 * j * KIT.seg(v, 0.35, 1.5) : 0, kill ? afade(v, 0.55 + 0.13 * (j + 2), 0.85 + 0.13 * (j + 2)) : 1];
  } },
  hurt: function (v) { return { x: -5 * akf(v, [0.74, 0, 0.8, 1, 0.98, 0]) }; },
  slain: {
    n: "falls apart into strips and is crossed out of the story", t: 1.7,
    at: function () { return { o: 0 }; },
    fx: function (c, v, z) { bglitch(c, v, ART, ARG, 96 * z, 88 * z, 9, abump(v, 0, 0.08, 0.7, 1.3)); bshift(c, v, 0.2, z); },
  },
  at: function (t, S) {
    var w = abump(t, 0.3, 0.5, 1.25, 1.45), a = t * 17, u = abump(t, 1.3, 1.52, 1.62, 1.74), h = abump(t, 1.64, 1.78, 2, 2.5), f = Math.floor(t * 18), j = (KIT.rnd(f) > 0.72 ? 1 : 0) * abump(t, 0.4, 0.6, 2, 2.4);
    return { y: -9 * w - 12 * u, x: (KIT.rnd(f + 3) - 0.5) * 9 * j, r: -7 * u + 8 * h, k: { "k-q": [10 * Math.sin(a) * w - 46 * u + 62 * h, 40, -30, (15 * Math.sin(a * 0.5) + 10) * w + 12 * h, 7 * Math.sin(a) * w - 14 * u + 24 * h], "k-head": [5 * Math.sin(a * 0.4) * w - 8 * u + 7 * h, 0, -16], "k-ar": [-16 * w - 26 * u + 22 * h, 12, -6], "k-al": [10 * w + 24 * u, -12, -6], "k-gl": [0, 0, 0, 12 * (KIT.rnd(f + 8) - 0.5) * w, 0], "k-di": [230 * KIT.ez(KIT.seg(t, 0.3, 1.8)), 0, 0, 0, -10 * w] } };
  },
  fx: function (c, t, S) {
    var P = this.at(t, S), z = S.z, i, a = abump(t, 0.4, 0.6, 1.5, 1.8), n = Math.floor(26 * KIT.seg(t, 0.35, 1.3)), p = [];
    /* the line it writes into the air */
    for (i = 0; i <= n; i++) p.push([ARA + (44 + i * 2.3) * z * 0.9, ARG - (80 + 6 * Math.sin(i * 1.3) + (i % 9 === 4 ? 7 : 0)) * z]);
    if (n > 1 && a > 0) { c.globalAlpha = a; KIT.trail(c, p, "#ff5fb0", 5); KIT.trail(c, p, "#fff", 2); c.globalAlpha = 1; }
    bglitch(c, t, ARA, ARG - 8, 120 * z, 94 * z, 6, 0.8 * abump(t, 0.4, 0.6, 2, 2.4));
    S.xs.forEach(function (x, i) {
      var h = S.ht[i], y = ARG - 44, r = S.big ? 54 : 46, b = abump(t, h - 0.95 + i * 0.04, h - 0.75, h + 0.24, h + 0.6), run = Math.min(t, h);
      bclock(c, x, y - (S.miss ? 0 : 4), r * (0.7 + 0.3 * Math.min(1, b)), run * run * 2.4, b * (t < h ? 0.5 : 0.3));
      if (S.miss) { bglitch(c, t, x - 24, ARG - 8, 34, 70, 6, abump(t, h - 0.06, h, h + 0.1, h + 0.4)); KIT.spark(c, t, h, x - 24, y, 10, "#ffe1f1"); return; }
      /* four cuts, one after another */
      for (var j = 0; j < 4; j++) bcut(c, t, h - 0.14 + j * 0.035, x, ARG - 96 * S.zd * 0.8 + j * 25 * S.zd * 0.8 + 8, -0.21 * (S.tb ? 0 : 1), 62, j % 2 ? "#ff3f9a" : "#3fe0ff");
      KIT.flash(c, t, h, x, y, 60, "#ffe1f1", 0.18); bglitch(c, t, x, ARG, 110, 92, S.big ? 13 : 8, abump(t, h - 0.02, h + 0.04, h + 0.4, h + 0.8));
      if (S.big) for (j = 0; j < 2; j++) { var u = KIT.seg(t, h - 0.6, h - 0.05), s = 10; if (u > 0 && t < h + 0.7) { var q = [x + (j ? 26 : -26) + (1 - u) * -60, ARG - 8 - Math.abs(Math.cos(u * 7.8)) * 66 * (1 - u)]; c.save(); c.globalAlpha = 1 - KIT.seg(t, h + 0.4, h + 0.7); c.translate(q[0], q[1]); c.rotate((1 - u) * 11); c.fillStyle = "#fff"; c.strokeStyle = BA.o; c.lineWidth = 2; c.fillRect(-s, -s, s * 2, s * 2); c.strokeRect(-s, -s, s * 2, s * 2); eoval(c, 0, 0, 3, 3, "#ff3f9a"); c.restore(); } }
    });
  },
};
/* a stroke of the quill through what was there */
function bshift(c, v, t0, z) { var u = KIT.seg(v, t0 + 0.4, t0 + 0.7), a = afade(v, 1.25, 1.65); if (u <= 0 || a <= 0) return; for (var p = [], i = 0; i <= 20 * u; i++) p.push([ART + (-52 + i * 5.2) * z, ARG - (42 + 4 * Math.sin(i * 0.9)) * z]); if (p.length > 1) { c.globalAlpha = a; KIT.trail(c, p, BA.o, 6); KIT.trail(c, p, "#ff5fb0", 3); c.globalAlpha = 1; } }
/* the way of the Gale Charger: [from, to, x, y, x, y] = flashes, each through the targets. Worldbound: five of them from all sides */
function bdash(S) {
  var xs = (S && S.xs) || [ART], a = xs[0] - ARA, e = xs[xs.length - 1] - ARA + 66, m = (a + e - 66) / 2;
  if (S && S.miss) return [[1.7, 1.79, 0, 0, a - 40, 0], [2.02, 2.1, a - 40, 0, 0, 0]];
  if (!S || !S.big) return [[1.1, 1.18, 0, 0, e, 0], [1.44, 1.52, e, 0, 0, 0]];
  return [[1.06, 1.13, 0, 0, e, 0], [1.17, 1.24, e, 0, m - 62, -74], [1.28, 1.35, m - 62, -74, e, -8], [1.39, 1.46, e, -8, m + 34, -96], [1.5, 1.57, m + 34, -96, m - 78, 0], [1.57, 1.62, m - 78, 0, 0, 0]];
}
ATK.momentum = {
  n: "paws the ground, is gone in a flash and stands in its place again. Only then does the target fall", hn: "is thrown into the air a moment later", hit: 1.8, end: 2.9, over: 1, lag: 0.09,
  hurt: function (v) { return { x: -26 * KIT.ez(KIT.seg(v, 0, 0.5)) * (1 - KIT.seg(v, 0.75, 1.1)), y: atoss(v, 0, 0.55, 54), r: 360 * -KIT.ez(KIT.seg(v, 0, 0.55)) }; },
  at: function (t, S) {
    var D = bdash(S), t0 = D[0][0], t1 = D[D.length - 1][1], x = 0, y = 0, f = 1, r = 0, run = 0, out = 0, i, d, u, p = abump(t, 0.18, 0.36, t0 - 0.3, t0 - 0.16), l = abump(t, t0 - 0.24, t0 - 0.08, t0 - 0.02, t0 + 0.03), k = {};
    for (i = 0; i < D.length; i++) { d = D[i]; if (t < d[0]) break; u = KIT.seg(t, d[0], d[1]); x = d[2] + (d[4] - d[2]) * u; y = d[3] + (d[5] - d[3]) * u; f = d[4] < d[2] ? -1 : 1; run = u < 1 ? 1 : 0; r = (Math.atan2(d[5] - d[3], Math.abs(d[4] - d[2])) * 57.3) * (f < 0 ? -1 : 1) * run; out = 1; }
    if (S && S.miss && t < D[1][0]) f = 1;
    if (t >= t1) { out = 0; f = 1; }
    var br = out && !run && !(S && S.big) ? abump(t, D[0][1] - 0.02, D[0][1], D[0][1] + 0.06, D[1][0] - 0.02) : 0, sn = abump(t, t1 + 0.14, t1 + 0.28, t1 + 0.42, t1 + 0.66), w = Math.sin(t * 22), se = abump(t, t1 - 0.01, t1 + 0.02, t1 + 0.06, t1 + 0.4);
    if (run) k = bgal({}, t * 60, 1); if (p > 0) k["k-l2"] = [32 * Math.sin(t * 20) * p, 20, 8]; if (br > 0) { k["k-l2"] = [-20 * br, 20, 8]; k["k-l4"] = [-20 * br, 18, 12]; }
    k["k-head"] = [16 * p - 16 * l + 12 * run + 10 * br - 13 * sn + 3 * w * sn, 20, 2]; k["k-horn"] = k["k-head"]; k["k-mane"] = [-14 * run + 12 * br - 14 * se + 5 * w * se, 34, -44, 0, 0, 1 + 0.2 * run]; k["k-tail"] = [-8 * run + 10 * se + 6 * w * se, -26, 2, 0, 0, 1 + 0.25 * run]; k["k-wing"] = [-16 * l + 12 * run - 8 * se, -2, -10];
    return { x: x - 20 * l, y: y, r: r - 12 * l - 7 * br, sx: f * (run ? 1.55 : 1), sy: run ? 0.72 : 1 + 0.03 * l, o: run ? 0.3 : out && S && S.big ? 0.8 : 1, k: k };
  },
  fx: function (c, t, S) {
    var D = bdash(S), z = S.z, i, h = 40 * z;
    for (i = 0; i < 3; i++) cdust(c, t, 0.34 + i * 0.2, ARA + 20, ARG, 5, 26, 0.35);
    cdust(c, t, D[0][0], ARA - 14, ARG, 13, 66, 0.6); KIT.ring(c, t, D[0][0], ARA + 10, ARG - h, 60 * z, "#d5fffb", 0.35, 5);
    D.forEach(function (d, n) {
      var u = KIT.seg(t, d[0], d[1]), a = 1 - KIT.seg(t, d[1], d[1] + (S.big ? 0.34 : 0.42)); if (u <= 0 || a <= 0) return;
      /* the streak: thick in front, thin where it began, and it thins out from behind */
      var X = function (v) { return ARA + d[2] + (d[4] - d[2]) * v; }, Y = function (v) { return ARG - h + d[3] + (d[5] - d[3]) * v; }, q = 0.7 * KIT.seg(t, d[1], d[1] + 0.42), pt = function (o) { return [9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(function (j) { var v = q + (u - q) * j / 9; return [X(v), Y(v) + o]; }); };
      if (u > q) { c.globalAlpha = 0.45 * a; btaper(c, pt(0), 58 * z, "#5fd6d0"); c.globalAlpha = 0.8 * a; btaper(c, pt(-4), 30 * z, "#d5fffb"); c.globalAlpha = a; btaper(c, pt(-6), 11 * z, "#fff"); [-30, -18, 14, 26].forEach(function (o, j) { btaper(c, pt(o * z), 4.4, j % 2 ? "#d5fffb" : "#5fd6d0"); }); c.globalAlpha = 1; }
      /* the ground tears open under it for a blink, and every target gets a cut */
      if (!S.miss) S.xs.forEach(function (x, j) { var lo = Math.min(d[2], d[4]) + ARA, hi = Math.max(d[2], d[4]) + ARA; if (x < lo || x > hi) return; var T = d[0] + (d[1] - d[0]) * Math.abs((x - ARA - d[2]) / (d[4] - d[2] || 1)); bcut(c, t, T, x, ARG - 40 * S.zd, Math.atan2(d[5] - d[3], d[4] - d[2]) + (n % 2 ? 0.25 : -0.25), 58 * S.zd, "#fff"); KIT.flash(c, t, T, x, ARG - 40 * S.zd, 38, "#d5fffb", 0.12); });
      cdust(c, t, d[1], ARA + d[4], ARG, d[5] < -30 ? 0 : 9, 48, 0.45);
    });
    S.xs.forEach(function (x, i) {
      var h = S.ht[i], y = ARG - 38;
      if (S.miss) { if (!i) { KIT.spark(c, t, h - 0.03, x - 28, y, 15, "#d5fffb"); KIT.ring(c, t, h, x - 28, y, 46, "#8fe6e4", 0.35, 5); } return; }
      KIT.flash(c, t, h, x, y, 62, "#d5fffb", 0.2); KIT.burst(c, t, h, x, y, ["#8fe6e4", "#fff", "#ffe27a"], 14, 82, 0.5, 4); KIT.ring(c, t, h, x, y, 60, "#fff", 0.4, 5); cdust(c, t, h, x, ARG, 8, 44, 0.5);
      if (S.big) { var a = 1 - KIT.seg(t, h + 0.1, h + 0.34); if (t > h && a > 0) { c.globalAlpha = a; [["#5fd6d0", 9], ["#fff", 4]].forEach(function (q) { KIT.trail(c, [[x - 30, ARG - 170], [x + 6, ARG - 118], [x - 14, ARG - 104], [x + 10, ARG - 52], [x - 4, ARG - 44], [x, ARG]], q[0], q[1]); }); c.globalAlpha = 1; } KIT.ring(c, t, h, x, ARG, 84, "#ffe27a", 0.5, 5); }
    });
  },
};
ATK.blood = {
  n: "shoots out its tentacles, grabs everyone, lifts them up and slams them into the ground", hit: 1.8, end: 3.5, lag: 0.1, back: 1.35,
  grab: function (t, stop) { var a = abump(t, 1.05, 1.4, 1.6, 1.8), s = stop ? 0.1 : 1; return { y: -58 * a * s, x: 10 * a * s + Math.sin(t * 48) * 1.6 * a, r: (26 * a + 5 * Math.sin(t * 34) * a) * s }; },
  hurt: function (v) { return { x: 9 * abump(v, 0.05, 0.2, 0.4, 0.8), r: -74 * akf(v, [0, 0.4, 0.05, 1, 0.45, 1, 0.8, 0]), y: -3 * abump(v, 0, 0.05, 0.45, 0.8) }; },
  slain: {
    n: "is dragged over the ground and vanishes in the biggest mouth", t: 1.3,
    at: function (v, x) { var z = ARZ || 1, D = (x || ART) - ARA - 6 * z, u = KIT.seg(v, 0.32, 0.86), e = u * u * (3 - 2 * u), h = KIT.seg(v, 0.72, 0.92); return { x: D * e, y: -3 - 40 * z * h * h, r: -76 - 40 * h + Math.sin(v * 50) * 4 * u, sx: 1 - 0.62 * h, sy: 1 - 0.62 * h, o: 1 - KIT.seg(v, 0.88, 0.94) }; },
    fx: function (c, v, z) { var i; for (i = 0; i < 7; i++) { var u = KIT.seg(v, 0.34 + i * 0.06, 0.84 + i * 0.06); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; eoval(c, ART - 26 * i, ARG + 2, 11, 3, "#7a0f22"); } } c.globalAlpha = 1; },
  },
  at: function (t, S) {
    var n = S ? 0.1 * (S.xs.length - 1) : 0, w = abump(t, 0.15, 0.55, 0.68, 0.84), g = abump(t, 0.7, 0.86, 2.25 + n, 2.6 + n), l = abump(t, 1.1, 1.45, 1.6, 1.78), h = abump(t, 1.72, 1.82, 1.95, 2.3), eat = S && S.kill && !S.tb, o = eat ? abump(t, 2.1, 2.35, 2.66 + n, 2.74 + n) : 0.6 * abump(t, 1.86, 2, 2.2, 2.5), b = eat ? Math.max(abump(t, 2.72 + n, 2.8 + n, 2.82 + n, 2.94 + n), abump(t, 2.98 + n, 3.06 + n, 3.08 + n, 3.24 + n)) : 0, s = Math.sin(t * 22) * g, r = 1 - 0.8 * g;
    return { x: -14 * w + 8 * g + 5 * h, y: 0, r: -6 * w - 5 * l + 6 * h, sx: 1 + 0.08 * w - 0.06 * l + 0.08 * h + 0.06 * b, sy: 1 - 0.1 * w + 0.1 * l - 0.1 * h - 0.05 * b, k: bmaws({ "k-t1": [-30 * w + 3 * s, 18, -14, 0, 0, r], "k-t3": [0, 26, 30, 0, 0, r], "k-t2": [30 * w - 12 * l + 14 * h, -20, -12], "k-t4": [4 * s, -28, 32], "k-al": [24 * w - 30 * l + 26 * h, -24, -4], "k-ar": [-28 * l + 22 * h, 32, 8], "k-rib": [-4 * w + 4 * h, 0, -26, 0, -4 * l], "k-vic": [8 * s, 30, -38], "k-body": [0, 0, 40, 0, 0, 1 + 0.02 * s] }, Math.max(0.7 * w, 0.35 * g, o), b) };
  },
  fx: function (c, t, S) {
    var P = this.at(t, S), z = S.z, n = S.xs.length, i, self = this;
    S.xs.forEach(function (x, j) {
      var lag = 0.1 * j, h = S.ht[j], v = t - lag, u = KIT.ez(KIT.seg(t, 0.74 + lag, 1.02 + lag)), G = v < 1.8 ? self.grab(v, S.miss || S.tb) : S.kill && !S.tb ? self.slain.at(v - 1.8, x) : S.tb || S.miss ? { x: 0, y: 0 } : self.hurt(v - 1.8), eat = S.kill && !S.tb && !S.miss, off = eat ? KIT.seg(v, 2.62, 2.74) : KIT.ez(KIT.seg(v, 2.22, 2.6));
      if (S.miss) { G = { x: 34, y: 0 }; off = KIT.ez(KIT.seg(v, 1.86, 2.3)); }
      var X = x - (G.x || 0) - 4, Y = ARG - 36 * S.zd + (G.y || 0) + (v > 1.84 && !S.miss && !S.tb ? 22 * S.zd * KIT.seg(v, 1.84, 1.9) : 0), k = 1 - off;
      [["", 20, -12, -72, 11], ["", 30, 26, 22, 9]].concat(S.big ? [["", 6, -34, -118, 10]] : []).forEach(function (q, m) {
        var a = apt(P, q[0], q[1], q[2]), e = u * k; if (e <= 0.02) return;
        var sx = Math.sin(t * 17 + m * 2) * 9 * (1 - 0.6 * abump(t, 1.4, 1.7, 1.85, 2)), d = [a[0] + (X - a[0]) * e, a[1] + (Y + (m - 0.5) * 12 - a[1]) * e];
        bflesh(c, a, [(a[0] + d[0]) / 2 - 10, (a[1] + d[1]) / 2 + (q[3] + sx) * e], d, q[4] * Math.min(1.25, z), 1, -1);
        /* the end winds round the target */
        if (u > 0.96 && k > 0.9 && !S.miss) for (i = 0; i < 2; i++) { eoval(c, X, Y + (m - 0.5) * 15 + i * 5, 23 * S.zd, 7, BA.o, 9, -0.4, 3.4); eoval(c, X, Y + (m - 0.5) * 15 + i * 5, 23 * S.zd, 7, i ? "#8e1a2c" : "#a3203a", 5.4, -0.4, 3.4); }
      });
      KIT.flash(c, t, 1.02 + lag, X, Y, 30, "#ff9aa8", 0.18);
      if (S.miss) { KIT.spark(c, t, h - 0.02, x - 26, ARG - 38, 13, "#ff9aa8"); return; }
      KIT.flash(c, t, h, x, ARG - 14, 62, "#ffd0d6", 0.2); KIT.ring(c, t, h, x, ARG, S.big ? 86 : 64, "#fff", 0.42, 5); cdust(c, t, h, x, ARG, S.big ? 13 : 10, 54, 0.55); KIT.burst(c, t, h, x, ARG - 14, ["#e0324e", "#ff9aa8", "#7a0f22"], 14, 70, 0.55, 4.6);
    });
    if (S.kill && !S.tb && !S.miss) S.xs.forEach(function (x, j) { [0.92, 1.18].forEach(function (q, i) { var T = S.ht[j] + q; KIT.burst(c, t, T, ARA + 2, ARG - 40 * z, ["#e0324e", "#7a0f22", "#ff9aa8"], i ? 7 : 13, 62 * z, 0.45, 4.6); }); c.save(); c.translate(ARA, ARG - 46 * z); bbits(c, t, S.ht[j] + 1.0, 0, 0, 4, 62, 0.6, function (i) { bscrap(c, 1); }); c.restore(); });
  },
};
/* the coin that a target turns into: v = time since the hit */
function bgoldcoin(c, v, S, back) {
  var P = ATK.greed.at(S.ht[0] + v, S), z = S.z, mx = ARA + 6 * z, my = ARG - 50 * z, x = ART, y = ARG - 36, u = KIT.ez(KIT.seg(v, 0.34, 0.72)), h = Math.sin(KIT.seg(v, 0, 0.34) * 3.14) * 26, w = back ? KIT.ez(KIT.seg(v, 0.98, 1.3)) : 0, a;
  if (v < 0 || (v > 0.74 && !(w > 0)) || (back && v > 1.34)) return;
  a = w > 0 ? [mx + (x - mx) * w, my + (y - my) * w - Math.sin(w * 3.14) * 46, 9 + 7 * w] : [x + (mx - x) * u, y - h + (my - y) * u - Math.sin(u * 3.14) * 54, 17 - 7 * u];
  bcoin(c, a[0], a[1], a[2], v * 19); estar(c, a[0] - a[2] * 0.5, a[1] - a[2] * 0.6, 6 + 3 * Math.sin(v * 30), "#fff");
}
ATK.greed = {
  n: "turns everyone into gold coins and catches them with its mouth", hn: "tastes bad and is spat out again", hit: 1.8, end: 3.45, lag: 0.1, back: 1.4,
  hurt: function (v) { var a = v < 0.7 ? 1 - KIT.seg(v, 0, 0.07) : KIT.seg(v, 1.3, 1.36), q = abump(v, 1.3, 1.36, 1.38, 1.55); return { o: a, sx: 1 - 0.3 * q, sy: 1 + 0.12 * q, w: 0.8 * afade(v, 1.34, 1.5) * (v > 1 ? 1 : 0) }; },
  slain: { n: "stays a coin and is swallowed", t: 1.6, at: function (v) { return { o: 1 - KIT.seg(v, 0, 0.07) }; }, fx: function (c, v, z, col, S) { if (S && !S.tb) bgoldcoin(c, v, S, 0); } },
  at: function (t, S) {
    var n = S ? 0.1 * (S.xs.length - 1) : 0, a = abump(t, 0.2, 0.6, 1.76 + n, 1.95 + n), eat = !S || (!S.miss && !S.tb), o = eat ? akf(t, [2.02, 0, 2.2, 1, 2.52 + n, 1, 2.6 + n, 0, 2.72, 0, 2.8, S && S.kill ? 0 : 1, 2.98 + n, S && S.kill ? 0 : 1, 3.1 + n, 0]) : 0, g = eat ? abump(t, 2.54 + n, 2.62 + n, 2.66 + n, 2.8 + n) : 0, r = S && S.kill ? abump(t, 2.8 + n, 2.95 + n, 3.05 + n, 3.3 + n) : 0;
    return { x: 5 * o, r: -5 * a + 4 * o, sy: 1 - 0.05 * g + 0.05 * r, sx: 1 + 0.07 * g, k: { "k-ar": [-98 * a, 28, 6, 0, -5 * a], "k-al": [-14 * a, -28, 6], "k-head": [3 * a - 9 * o, 0, -8, 0, -5 * o + 3 * g], "k-mth": [0, 0, -16, 0, 4 * o, 1 + 1.35 * o, 1 / (1 + 1.35 * o)], "k-wr": [-22 * a + 14 * o, 26, -6], "k-wl": [-22 * a + 14 * o, 26, -6], "k-body": [0, 0, 30, 0, 0, 1 + 0.08 * r] } };
  },
  fx: function (c, t, S) {
    var P = this.at(t, S), m = apt(P, "k-ar", 33, 22), i, a = abump(t, 0.7, 1, 1.75, 1.95 + 0.1 * (S.xs.length - 1));
    if (a > 0) { KIT.orb(c, m[0], m[1], 11 * a, "#ffd24a"); estar(c, m[0], m[1], (17 + 4 * Math.sin(t * 25)) * a, "#fff"); }
    S.xs.forEach(function (x, j) {
      var h = S.ht[j], y = ARG - 40, u = KIT.seg(t, h - 0.42, h - 0.14), w = abump(t, h - 0.42, h - 0.36, h, h + 0.12), X = S.miss ? x - 26 : x;
      if (w > 0) { c.globalAlpha = 0.5 * w; KIT.trail(c, [m, [m[0] + (X - m[0]) * u, m[1] + (y - m[1]) * u]], "#ffc93c", 17); c.globalAlpha = w; KIT.trail(c, [m, [m[0] + (X - m[0]) * u, m[1] + (y - m[1]) * u]], "#fff6c8", 6); c.globalAlpha = 1; }
      KIT.flash(c, t, h, X, y, S.miss ? 32 : 66, "#ffe27a", 0.3); KIT.burst(c, t, h, X, y, ["#ffd24a", "#fff6c8", "#fff"], S.miss ? 7 : 14, 62, 0.55, 3.8);
      if (S.miss || S.tb || S.big) { c.save(); c.translate(0, ARG); bbits(c, t, h, X, -40, S.big ? 13 : 6, S.big ? 96 : 52, 0.85, function () { bflat(c, 5.4); }); c.restore(); }
      if (S.big && !S.miss) { a = abump(t, h - 0.02, h + 0.1, h + 0.5, h + 0.95); bheap(c, x, ARG + 2, 40, 28, a); }
      if (!S.miss && !S.tb && !S.kill) { c.save(); c.translate(x - ART, 0); bgoldback(c, t - h, S, x); c.restore(); }
      if (!S.miss && !S.tb) KIT.burst(c, t, h + 0.73, ARA + 6 * S.z, ARG - 50 * S.z, ["#ffd24a", "#fff"], 6, 30, 0.3, 3);
    });
  },
};
/* same coin when it comes back (the picture is shifted to the target at x) */
function bgoldback(c, v, S, x) { var o = ARA; ARA = o - (x - ART); bgoldcoin(c, v, S, 1); ARA = o; }

/* ---------------------------------------------------------------- blocks ---------------------------------------------------------------- */
DEFN.forge = {
  n: "holds its spinning gear up as a shield and lets off steam",
  at: function (u, t) { return { x: -3 * u + Math.sin(t * 60) * 0.8 * u, k: { "k-ar": [-34 * u, 28, -8, -10 * u, 6 * u], "k-cog": [t * 500 * u, 0, 0, 0, 0, 1 + 0.35 * u], "k-al": [-50 * u, -28, -8, 10 * u, 0], "k-head": [0, 0, -20, 0, 9 * u] } }; },
  fx: function (c, u, t, h, z) { KIT.spark(c, t, h - 0.02, ART - 46 * z, ARG - 38 * z, 16, "#ffe08a"); [-1, 1].forEach(function (s) { apuff(c, t, h - 0.05, ART + s * 34 * z, ARG - 66 * z, 8, 44 * z, "#d8d4dc", 0.7); }); },
};
DEFN.illusion = {
  n: "ducks behind his mirror, and only the glass takes a scratch",
  at: function (u) { return { x: -4 * u, k: { "k-mir": [0, 0, 0, 0, 0, 1 + 0.1 * u], "k-wr": [0, 0, -6, 8 * u, 8 * u, 1 - 0.42 * u, 1, 1 - 0.55 * u], "k-shd": [150 * u, 0, 0, -10 * u, 0, 1 + 0.5 * u] } }; },
  fx: function (c, u, t, h, z) { var x = ART - 14 * z, y = ARG - 52 * z; if (u > 0) { c.globalAlpha = 0.62 * u; eoval(c, x, y, 25 * z, 47 * z, "#8fb4d4"); c.globalAlpha = u; eoval(c, x, y, 25 * z, 47 * z, "#dff4ff", 3); KIT.trail(c, [[x - 10 * z, y + 18 * z], [x + 8 * z, y - 26 * z]], "#fff", 6); c.globalAlpha = 1; } KIT.flash(c, t, h, x - 20 * z, y, 44, "#e6b8f7", 0.24); KIT.spark(c, t, h, x - 22 * z, y, 12, "#dff4ff"); c.save(); c.translate(0, ARG); bbits(c, t, h, x - 20 * z, -46 * z, 5, 36, 0.6, function (i) { bshard(c, 4.5, i); }); c.restore(); },
};
DEFN.fate = {
  n: "reads the blow before it is written and crosses it out",
  at: function (u, t) { var f = Math.floor(t * 20); return { x: (KIT.rnd(f) - 0.5) * 10 * u, sx: 1 + 0.12 * (KIT.rnd(f + 4) - 0.5) * u, k: { "k-q": [-50 * u, 40, -30, -10 * u, 16 * u], "k-gl": [0, 0, 0, 16 * (KIT.rnd(f + 2) - 0.5) * u, 0], "k-ar": [34 * u, 12, -6] } }; },
  fx: function (c, u, t, h, z) { var x = ART - 44 * z, y = ARG - 44 * z, a = 1 - KIT.seg(t, h + 0.3, h + 0.6); bglitch(c, t, x, ARG - 6, 46 * z, 78 * z, 8, u); [[0, -1], [0.08, 1]].forEach(function (q) { var v = KIT.seg(t, h - 0.08 + q[0], h + 0.06 + q[0]); if (v > 0 && a > 0) { c.globalAlpha = a; [[BA.o, 9], ["#ff5fb0", 5.4]].forEach(function (k) { KIT.trail(c, [[x - 24, y + 24 * q[1]], [x - 24 + 48 * v, y + 24 * q[1] - 48 * q[1] * v]], k[0], k[1]); }); c.globalAlpha = 1; } }); },
};
DEFN.momentum = {
  n: "rears up and kicks a wall of wind at the enemy",
  at: function (u, t) { var s = Math.sin(t * 24) * u; return { x: 4 * u, r: -24 * u, y: -3 * u, k: { "k-l2": [-26 * u + 20 * s, 20, 8], "k-l4": [-30 * u - 20 * s, 18, 12], "k-l1": [22 * u, -20, 10], "k-l3": [22 * u, -16, 12], "k-mane": [-10 * u + 5 * s, 34, -44], "k-wing": [-20 * u, -2, -10] } }; },
  fx: function (c, u, t, h, z) { if (u <= 0) return; var x = ART - 40 * z; c.globalAlpha = u; for (var i = 0; i < 5; i++) { var p = [], j; for (j = 0; j <= 8; j++) { var a = t * 13 + i * 1.3 + j * 0.36; p.push([x + Math.cos(a) * (9 + i * 4) * z, ARG - (6 + i * 18) * z + Math.sin(a) * 4 * z]); } KIT.trail(c, p, i % 2 ? "#d5fffb" : "#5fd6d0", 4.4); } c.globalAlpha = 1; KIT.spark(c, t, h, x - 8, ARG - 40 * z, 12, "#fff"); },
};
DEFN.blood = {
  n: "opens its biggest mouth right there and catches the blow between its teeth",
  at: function (u, t) { var k = bmaws({ "k-ar": [-34 * u, 32, 8], "k-t1": [26 * u, 18, -14], "k-t3": [-18 * u, 26, 30] }, u); k["k-m1"] = [0, 0, 0, 24 * u, -10 * u, 1 + 0.62 * u + 0.05 * Math.sin(t * 40) * u]; return { x: -2 * u, sx: 1 + 0.05 * u, k: k }; },
  fx: function (c, u, t, h, z) { KIT.spark(c, t, h, ART - 40 * z, ARG - 50 * z, 13, "#f6ecd2"); KIT.burst(c, t, h, ART - 38 * z, ARG - 50 * z, ["#e0324e", "#ff9aa8"], 10, 50, 0.5, 4); KIT.ring(c, t, h, ART - 38 * z, ARG - 50 * z, 40, "#ff9aa8", 0.35, 4); },
};
DEFN.greed = {
  n: "ducks behind a wall of its own gold",
  at: function (u) { return { sy: 1 - 0.14 * u, sx: 1 + 0.06 * u, k: { "k-head": [0, 0, -8, 0, 9 * u], "k-ar": [44 * u, 28, 6], "k-al": [-30 * u, -28, 6], "k-wr": [26 * u, 26, -6], "k-wl": [26 * u, 26, -6] } }; },
  fx: function (c, u, t, h, z) { bheap(c, ART - 44 * z, ARG + 2, 30 * z, 66 * z, u); KIT.spark(c, t, h, ART - 54 * z, ARG - 36 * z, 11, "#fff6c8"); c.save(); c.translate(0, ARG); bbits(c, t, h, ART - 48 * z, -46 * z, 9, 50, 0.7, function () { bflat(c, 5); }); c.restore(); },
};

/* ---------------------------------------------------------------- deaths ---------------------------------------------------------------- */
DIE.forge = {
  n: "overheats, loses its gear and its head and falls into scrap", t: 2.5,
  at: function (v) {
    var q = abump(v, 0.05, 0.4, 0.95, 1.15), d = function (a) { var u = KIT.seg(v, a, a + 0.32); return u * u; }, a = d(0.62), b = d(0.9), h = d(1.16), g = d(1.3);
    return { x: Math.sin(v * 62) * 2.6 * q, r: -3 * g, k: bextra({ "k-cog": [0, 0, 0, 0, 0, v > 0.5 ? 0.001 : 1], "k-ar": [50 * a, 28, -8, 6 * a, 28 * a, 1, 1, afade(v, 1.9, 2.3)], "k-al": [-40 * b, -28, -8, -4 * b, 10 * b, 1, 1, afade(v, 1.9, 2.3)], "k-fire": [0, 0, 7, 0, 0, 1 + 0.42 * q * (0.7 + 0.3 * Math.sin(v * 30)), 1, afade(v, 1.3, 1.6)], "k-head": [-60 * h, 0, -30, -36 * h, 64 * h, 1, 1, afade(v, 1.95, 2.35)], "k-ch": [0, 0, 0, 0, 30 * g, 1, 1, afade(v, 1.15, 1.35)], "k-body": [9 * g, 0, 28, 0, 15 * g, 1, 1 + 0.06 * g, afade(v, 2, 2.4)], "k-sh": [9 * g, 0, 28, 0, 15 * g, 1, 1, afade(v, 1.7, 2.1)], "k-lr": [-50 * g, 16, 40, 6 * g, 0, 1, 1, afade(v, 1.9, 2.3)], "k-ll": [-50 * g, 16, 40, 6 * g, 0, 1, 1, afade(v, 1.9, 2.3)] }, afade(v, 0.4, 0.9)) };
  },
  fx: function (c, v, z) {
    /* the gear rolls away */
    var u = KIT.seg(v, 0.5, 0.66), r = 22 * z, x = ART - 46 * z - 118 * KIT.ez(KIT.seg(v, 0.62, 2)), f = KIT.seg(v, 1.95, 2.15); if (v > 0.5) { c.save(); c.translate(x, ARG); c.scale(1, 1 - 0.72 * f); bcog(c, 0, -r * 0.9 - 6 * z * (1 - u * u), r, -v * 7 * (1 - f), afade(v, 2.2, 2.5)); c.restore(); }
    for (var i = 0; i < 6; i++) { apuff(c, v, 0.1 + i * 0.16, ART + (i % 2 ? 1 : -1) * 18 * z, ARG - 104 * z, 5, 30 * z, i > 3 ? SMOKE : "#e4e0e8", 0.65); KIT.burst(c, v, 0.2 + i * 0.17, ART + (KIT.rnd(i) - 0.5) * 60 * z, ARG - 44 * z, FIRE, 5, 52, 0.4, 3.4); }
    eboom(c, v, 1.18, ART, ARG - 48 * z, 60 * z); c.save(); c.translate(0, ARG); bbits(c, v, 1.2, ART, -50 * z, 12, 100 * z, 1, function (i) { i % 3 ? (eoval(c, 0, 0, 4, 4, BA.o), eoval(c, 0, 0, 2.7, 2.7, "#c4c9ce")) : bcog(c, 0, 0, 8, 0, c.globalAlpha); }); c.restore();
    cdust(c, v, 1.48, ART, ARG, 11, 60 * z, 0.6); for (i = 0; i < 3; i++) apuff(c, v, 1.8 + i * 0.12, ART, ARG - (24 + i * 8) * z, 3, 14 * z, "#bdb9c0", 0.5);
  },
};
DIE.illusion = {
  n: "is pulled back into his own mirror, which cracks and bursts, and only the hat is left", t: 2.5,
  at: function (v) {
    var a = KIT.seg(v, 0.15, 0.95), s = a * a, q = abump(v, 0.95, 1.1, 1.45, 1.5), k = bextra({ "k-wr": [Math.sin(v * 26) * 8 * abump(v, 0, 0.2, 0.7, 0.95) + 70 * s, 0, -8, 0, -6 * s, Math.max(0.03, 1 - s), 1, a < 1 ? 1 : 0], "k-al": [-50 * a, -8, -26], "k-ar": [50 * a, 10, -26], "k-shd": [300 * a, 0, 0, 0, 0, Math.max(0.05, 1 - 0.5 * a), 1, afade(v, 0.8, 1.2)] }, 1);
    k["k-xf"][7] = afade(v, 0.2, 0.6); k["k-xb"][7] = afade(v, 0.9, 1.3);
    return { x: Math.sin(v * 70) * 2.2 * q, sx: 1 + 0.05 * q, o: v < 1.5 ? 1 : 0, w: 0.75 * KIT.seg(v, 1.38, 1.5), k: k };
  },
  fx: function (c, v, z) {
    var y = ARG - 52 * z, i, u = KIT.seg(v, 0.9, 1.4);
    KIT.flash(c, v, 0.9, ART, y, 58 * z, "#e6b8f7", 0.36);
    if (u > 0 && v < 1.5) for (i = 0; i < 9; i++) { var a = i * 0.7 + 0.2, L = Math.min(1, u * 1.6 - KIT.rnd(i) * 0.4); if (L > 0) KIT.trail(c, [[ART, y], [ART + Math.cos(a) * 13 * z * L, y + Math.sin(a) * 20 * z * L], [ART + Math.cos(a + 0.2) * 23 * z * L, y + Math.sin(a + 0.2) * 43 * z * L]], "#fff", 2.4); }
    KIT.flash(c, v, 1.5, ART, y, 100 * z, "#fff", 0.34); KIT.ring(c, v, 1.5, ART, y, 96 * z, "#d58bf0", 0.5, 5);
    c.save(); c.translate(0, ARG); bbits(c, v, 1.49, ART, -56 * z, 18, 110 * z, 1, function (i) { i % 5 ? bshard(c, 5 + (i % 4) * 2.4, i) : (eoval(c, 0, 0, 10, 4.4, BA.o), eoval(c, 0, 0, 8.4, 2.9, "#d9a441")); }); c.restore();
    apuff(c, v, 1.52, ART, y, 11, 62 * z, "#b48ad0", 0.8);
    /* only the top hat is left: it sinks down, tips over and is gone */
    a = afade(v, 2.2, 2.45) * KIT.seg(v, 1.5, 1.58); u = KIT.seg(v, 1.52, 2.02); bhat(c, ART + 10 * Math.sin(u * 7) * (1 - u) * z, ARG - (6 + 92 * (1 - u * u)) * z, 1.05 * z, 0.35 * Math.sin(u * 8) * (1 - u) - 0.5 * abump(v, 2.02, 2.12, 2.2, 2.5), a); cdust(c, v, 2.02, ART, ARG, 5, 28 * z, 0.4);
  },
};
DIE.fate = {
  n: "is erased line by line, until only its quill is left to write the last word", t: 2.5,
  at: function (v) {
    var f = Math.floor(v * 20), j = abump(v, 0, 0.2, 1.2, 1.5), F = function (a) { return v > a + 0.3 ? 0 : v > a ? (KIT.rnd(f * 3 + Math.floor(a * 40)) > KIT.seg(v, a, a + 0.3) ? 1 : 0.12) : 1; }, w = Math.sin(v * 24) * abump(v, 1.35, 1.5, 1.85, 1.95), d = KIT.seg(v, 1.95, 2.2), k;
    k = bextra({ "k-al": [0, 0, 0, 7 * j * (KIT.rnd(f) - 0.5), 0, 1, 1, F(0.3)], "k-ar": [0, 0, 0, 7 * j * (KIT.rnd(f + 1) - 0.5), 0, 1, 1, F(0.55)], "k-body": [0, 0, 0, 12 * j * (KIT.rnd(f + 2) - 0.5), 0, 1, 1, F(0.85)], "k-head": [0, 0, 0, 12 * j * (KIT.rnd(f + 3) - 0.5), 0, 1, 1, F(1.15)], "k-gl": [0, 0, 0, 20 * j * (KIT.rnd(f + 4) - 0.5), 0, 1, 1, v < 1.4 ? 1 : 0], "k-q": [8 * w + 62 * d * d, 32, -20, -44 * KIT.ez(KIT.seg(v, 1.15, 1.4)) + 34 * KIT.seg(v, 1.42, 1.86), 40 * KIT.ez(KIT.seg(v, 1.15, 1.4)) + 3 * w + 14 * d * d, 1, 1, afade(v, 2.25, 2.5)] }, F(0.1));
    return { k: k };
  },
  fx: function (c, v, z) {
    bglitch(c, v, ART, ARG, 104 * z, 104 * z, 11, abump(v, 0, 0.15, 1.2, 1.55));
    var n = Math.floor(24 * KIT.seg(v, 1.42, 1.86)), p = [], a = afade(v, 2.25, 2.5); for (var i = 0; i <= n; i++) p.push([ART + (12 - i * 1.42) * z, ARG - (24 + 4.6 * Math.sin(i * 1.15) + (i % 7 === 2 ? 5 : 0)) * z]);
    if (n > 1) { c.globalAlpha = a; KIT.trail(c, p, BA.o, 5); KIT.trail(c, p, "#ff5fb0", 2.6); c.globalAlpha = 1; } if (v > 1.9) { c.globalAlpha = a; eoval(c, ART - 28 * z, ARG - 21 * z, 3.4, 3.4, "#ff5fb0"); c.globalAlpha = 1; } KIT.ring(c, v, 1.9, ART - 28 * z, ARG - 21 * z, 24, "#ff5fb0", 0.35, 3);
  },
};
DIE.momentum = {
  n: "rears up one last time and becomes wind that gallops away", t: 2.5,
  at: function (v) {
    var r = KIT.ez(KIT.seg(v, 0.1, 0.55)), s = Math.sin(v * 22) * r * afade(v, 0.8, 1.2), g = KIT.seg(v, 0.95, 1.5);
    return { r: -27 * r, y: -5 * r, x: 0, o: afade(v, 1.02, 1.5), sx: 1 + 0.4 * g, k: bextra({ "k-l2": [-20 * r + 22 * s, 20, 8], "k-l4": [-26 * r - 22 * s, 18, 12], "k-l1": [26 * r, -20, 10], "k-l3": [26 * r, -16, 12], "k-tail": [-14 * r, -26, 2, -40 * g, 0, 1 + 0.5 * g, 1, afade(v, 0.6, 1)], "k-mane": [-16 * r + 6 * s, 34, -44, -34 * g, 0, 1 + 0.3 * g, 1, afade(v, 0.75, 1.2)], "k-head": [-12 * r, 20, 2] }, afade(v, 0.3, 0.9)) };
  },
  fx: function (c, v, z) {
    var i, j, u, a = abump(v, 0.8, 1.05, 1.35, 1.7), X, G = KIT.seg(v, 1.4, 2.4);
    if (a > 0) { c.globalAlpha = a; for (i = 0; i < 6; i++) { var p = []; for (j = 0; j <= 9; j++) { u = v * 12 + i * 1.1 + j * 0.34; p.push([ART + Math.cos(u) * (15 + i * 7) * z, ARG - (4 + i * 17) * z + Math.sin(u) * 6 * z]); } KIT.trail(c, p, i % 2 ? "#d5fffb" : "#5fd6d0", 5); } c.globalAlpha = 1; }
    /* a horse of wind runs up into the sky */
    if (G > 0 && G < 1) { X = ART + 96 * z * G; var Y = ARG - (30 + 96 * G * G) * z; c.save(); c.translate(X, Y); c.scale(z * 0.8, z * 0.8); c.rotate(-0.4); c.globalAlpha = 0.9 * Math.min(1, G * 5) * (1 - KIT.seg(G, 0.6, 1)); eoval(c, 0, 0, 23, 9, "#d5fffb"); [[-16, 4, 0], [-11, 5, 1], [13, 5, 2.4], [17, 3, 3.4]].forEach(function (q) { var s = Math.sin(v * 27 + q[2]); KIT.trail(c, [[q[0], q[1]], [q[0] + 8 * s, q[1] + 10], [q[0] + 15 * s, q[1] + 19]], "#d5fffb", 4.4); }); KIT.trail(c, [[15, -3], [25, -20], [36, -17]], "#d5fffb", 8); for (i = 0; i < 4; i++) KIT.trail(c, [[-18 + i * 11, -7 - i * 4], [-44 + i * 7, -13 - i * 5 + 3 * Math.sin(v * 20 + i)]], "#5fd6d0", 3.4); c.restore(); c.globalAlpha = 1; }
    for (i = 0; i < 6; i++) barrow(c, ART + (-34 + i * 19) * z, ARG - 2, 12, abump(v, 1.35 + i * 0.08, 1.42 + i * 0.08, 1.95, 2.45), 1); cdust(c, v, 0.95, ART, ARG, 9, 60 * z, 0.6); KIT.burst(c, v, 1.05, ART, ARG - 40 * z, ["#8fe6e4", "#fff"], 13, 90, 0.6, 4);
  },
};
DIE.blood = {
  n: "swells up with a scream from every mouth and bursts into scraps, bones and teeth", t: 2.5,
  at: function (v) {
    var a = KIT.seg(v, 0.1, 1.16), j = Math.sin(v * 62) * 3 * a, l = Math.sin(v * 15) * a, o = v < 1.18 ? 1 : 0;
    var k = bextra(bmaws({ "k-pool": [0, 0, 41, 0, 0, 1 + 0.5 * KIT.seg(v, 1.1, 1.4), 1, afade(v, 2.15, 2.5)] }, 1.5 * a), o);
    [["k-t1", 18, -14, -34], ["k-t2", -20, -12, 34], ["k-t3", 26, 30, -22], ["k-t4", -28, 32, 22], ["k-al", -24, -4, 30], ["k-ar", 32, 8, -34], ["k-rib", 0, -26, 0], ["k-lg", 26, 22, -14]].forEach(function (q, i) { k[q[0]] = [q[3] * a + 9 * Math.sin(v * 26 + i) * a, q[1], q[2], 0, 0, 1 + 0.12 * a, 1, o]; });
    k["k-body"] = [0, 0, 40, 0, 0, 1 + 0.26 * a * a + 0.05 * l, 1 - 0.1 * l, o]; return { x: v < 1.18 ? j : 0, k: k };
  },
  fx: function (c, v, z) {
    var y = ARG - 40 * z, i; for (i = 0; i < 6; i++) KIT.burst(c, v, 0.36 + i * 0.13, ART + (KIT.rnd(i) - 0.5) * 70 * z, y - 30 * z * KIT.rnd(i + 5), ["#e0324e", "#ff9aa8"], 7, 40 * z, 0.4, 4);
    KIT.flash(c, v, 1.17, ART, y, 104 * z, "#ffd0d6", 0.26); KIT.burst(c, v, 1.18, ART, y, ["#e0324e", "#7a0f22", "#ff9aa8"], 30, 130 * z, 0.8, 7); KIT.ring(c, v, 1.18, ART, ARG, 110 * z, "#ff5a70", 0.5, 6);
    /* the scraps fly, fall down and lie there for a moment */
    for (i = 0; i < 17; i++) { var u = KIT.seg(v, 1.17, 1.72 + 0.12 * KIT.rnd(i)), a = afade(v, 2.1, 2.45), s = (i / 16) * 2 - 1; if (v < 1.17 || a <= 0) continue; c.save(); c.globalAlpha = a; c.translate(ART + s * (30 + (24 + 34 * bgold(i)) * u) * z, y + (bgold(i, 1) - 0.5) * 44 * z * (1 - u) + (ARG - y + 12 * bgold(i, 1) - 5) * u * u - (26 + 80 * bgold(i)) * z * 2.8 * u * (1 - u)); c.rotate(u * (5 + i % 4) * (s < 0 ? -1 : 1)); c.scale(z, z); bscrap(c, i); c.restore(); }
    c.globalAlpha = 1; for (i = 0; i < 5; i++) KIT.burst(c, v, 1.66 + i * 0.03, ART + (i - 2) * 44 * z, ARG, ["#c22340", "#7a0f22"], 6, 28 * z, 0.4, 4);
  },
};
DIE.greed = {
  n: "turns into gold itself, cracks and bursts into a rain of coins", t: 2.5,
  at: function (v) {
    var s = Math.sin(v * 18) * afade(v, 0.3, 0.6), q = abump(v, 0.95, 1.15, 1.36, 1.42), o = v < 1.42 ? 1 : 0, k = bextra({ "k-mth": [0, 0, -16, 0, 3 * abump(v, 0.05, 0.25, 1.4, 1.5), 1 + 1.1 * abump(v, 0.05, 0.25, 1.4, 1.5), 1 / (1 + 1.1 * abump(v, 0.05, 0.25, 1.4, 1.5))], "k-ar": [-80 * KIT.ez(KIT.seg(v, 0.05, 0.4)), 28, 6], "k-al": [-46 * KIT.ez(KIT.seg(v, 0.05, 0.4)), -28, 6], "k-cr": [0, 0, 0, 0, 0, 1, 1, v < 1.42 ? 1 : 0] }, 1);
    return { r: 5 * s, x: Math.sin(v * 66) * 2 * q, sx: 1 + 0.06 * q, sy: 1 + 0.04 * q, o: o, k: k };
  },
  fx: function (c, v, z) {
    var i, a, u = KIT.seg(v, 0.35, 0.95);
    /* the gold climbs up over it */
    if (u > 0 && v < 1.42) { c.globalAlpha = 0.68; c.beginPath(); c.moveTo(ART - 42 * z, ARG); c.lineTo(ART - 42 * z, ARG - 98 * z * u); c.lineTo(ART + 42 * z, ARG - 98 * z * u); c.lineTo(ART + 42 * z, ARG); c.closePath(); c.save(); c.clip(); eoval(c, ART, ARG - 60 * z, 35 * z, 34 * z, "#ffd24a"); eoval(c, ART, ARG - 25 * z, 37 * z, 27 * z, "#ffd24a"); c.restore(); c.globalAlpha = 1; for (i = 0; i < 5; i++) estar(c, ART + (KIT.rnd(i) - 0.5) * 66 * z, ARG - 90 * z * u * KIT.rnd(i + 3), 7 * Math.abs(Math.sin(v * 9 + i)), "#fff"); }
    u = KIT.seg(v, 1, 1.38); if (u > 0 && v < 1.42) [[-8, -88, -14, -58, 6, -34, -4, -8], [16, -76, 24, -48, 10, -24, 20, -4]].forEach(function (q) { var p = [[q[0], q[1]], [q[2], q[3]], [q[4], q[5]], [q[6], q[7]]].slice(0, 1 + Math.ceil(3 * u)).map(function (a) { return [ART + a[0] * z, ARG + a[1] * z]; }); KIT.trail(c, p, BA.o, 4); KIT.trail(c, p, "#fff6c8", 1.6); });
    KIT.flash(c, v, 1.42, ART, ARG - 48 * z, 96 * z, "#fff6c8", 0.32); KIT.burst(c, v, 1.42, ART, ARG - 48 * z, ["#ffd24a", "#fff"], 18, 124, 0.7, 4.4);
    bheap(c, ART, ARG + 2, 62 * z, 26 * z, KIT.ez(KIT.seg(v, 1.5, 1.8)) * (1 - KIT.seg(v, 2.28, 2.5)));
    for (i = 0; i < 22; i++) { u = KIT.seg(v, 1.42, 1.95 + 0.3 * KIT.rnd(i)); if (u > 0 && u < 1) bcoin(c, ART + (bgold(i) - 0.5) * 210 * z * u, ARG - 48 * z * (1 - u) - Math.sin(u * 3.14) * (50 + 74 * bgold(i, 1)) * z, 6.4, v * 16 + i); }
    a = afade(v, 2.25, 2.48); u = KIT.seg(v, 1.42, 1.9); if (v > 1.42 && a > 0) { c.save(); c.globalAlpha = a; c.translate(ART, ARG - (98 * (1 - u) + 30 * u) * z - Math.sin(u * 3.14) * 40 * z); c.scale(z * Math.cos((1 - KIT.seg(v, 1.42, 2.1)) * 12.56), z); c.beginPath(); [[-9, 6], [-12, -8], [-5, -3], [0, -13], [5, -3], [12, -8], [9, 6]].forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath(); c.fillStyle = "#ffe27a"; c.fill(); c.lineWidth = 1.6; c.strokeStyle = BA.o; c.stroke(); c.restore(); }
  },
};

/* ---------------------------------------------------------------- moves ---------------------------------------------------------------- */
MOVE.forge = {
  n: "stamps along like a steam engine, puffing with every step",
  at: function (m) { var a = bbeat(m) * 3.1416, s = Math.sin(a) * m.g, h = Math.abs(s); return { y: -4 * h, r: 4 * s, sy: 1 - 0.08 * m.b, sx: 1 + 0.04 * m.b, k: { "k-lr": [0, 0, 0, 0, -11 * Math.max(0, s)], "k-ll": [0, 0, 0, 0, -11 * Math.max(0, -s)], "k-ar": [-20 * s, 28, -8], "k-al": [-20 * s, -28, -8], "k-cog": [m.t * 420 * m.g, 0, 0], "k-head": [0, 0, -20, 0, 3 * (1 - h) * m.g], "k-ch": [0, 0, 0, 0, -3 * h], "k-fire": [0, 0, 7, 0, 0, 1 + 0.15 * h] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.09, 0.95, function (u, i) { c.globalAlpha = 0.75 * (1 - u); eoval(c, (i % 2 ? 14 : -14) + 4 * Math.sin(i), -96 - 26 * u, 8 + 15 * u, 7 + 13 * u, i % 3 ? "#d8d4dc" : "#9a959e"); });
    mvTrail(c, m, at, 0.185, 0.45, function (u, i) { for (var j = 0; j < 4; j++) mvPuff(c, u, (i % 2 ? 18 : -18) + (j - 1.5) * 13 * (0.6 + u), 1, 8, DUST, 0.6); });
    mvStop(c, m, 12, 56, DUST); c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); [-1, 1].forEach(function (s) { apuff(c, m.t, m.T - 0.02, s * 30, -8, 6, 34, "#e4e0e8", 0.48); }); c.restore();
  },
};
MOVE.illusion = {
  n: "slides along with his mirror, arms wide, and leaves pale reflections of himself behind",
  at: function (m) { var s = Math.sin(m.t * 13); return { y: -9 * m.h - 2 * s * m.h, r: (9 + 3 * s) * m.g - 7 * m.b, k: { "k-wr": [-7 * m.g + 4 * s * m.g, 0, 30, -5 * m.g, 0], "k-al": [24 * m.g + 12 * s * m.g, -8, -26], "k-ar": [-14 * m.g + 12 * s * m.g, 10, -26], "k-shd": [m.t * 240 * m.g, 0, 0, -5 * m.g, 0], "k-m2": [6 * s * m.g, 0, 30] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.13, 0.62, function (u, i) { c.globalAlpha = 0.5 * (1 - u); eoval(c, 0, -50, 25, 48, "#c9a0dd"); eoval(c, 0, -50, 20, 41, "#8fb4d4"); KIT.trail(c, [[-5, -6], [-7, -24], [-2, -42], [0, -62]], "#51396f", 9); KIT.trail(c, [[5, -6], [8, -24], [3, -42], [0, -62]], "#51396f", 9); eoval(c, 6, -78, 7, 10, "#f3ecf8"); bhat(c, 7, -88, 0.86, 0.17, 0.5 * (1 - u)); });
    mvTrail(c, m, at, 0.07, 0.6, function (u, i) { c.globalAlpha = 1 - u; c.save(); c.translate((KIT.rnd(i) - 0.5) * 56, -8 - 56 * KIT.rnd(i + 4) + 24 * u * u); c.rotate(u * 5 + i); bshard(c, 5 * (1 - 0.5 * u), i); c.restore(); });
    mvStop(c, m, 9, 42, "#d58bf0"); c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); KIT.flash(c, m.t, m.T, 0, -48, 56, "#f3dcff", 0.32); c.restore();
  },
};
MOVE.fate = {
  n: "jumps ahead in broken pictures and writes a glowing line behind it",
  at: function (m) { var f = Math.floor(m.t * 18), j = KIT.rnd(f) > 0.45 ? 1 : 0, s = Math.sin(m.t * 21); return { x: (KIT.rnd(f + 3) - 0.7) * 26 * m.g * j, y: -10 * m.h, r: 7 * m.g, sx: 1 + 0.28 * m.g * j * KIT.rnd(f + 5), o: j && m.g > 0.3 && KIT.rnd(f + 9) > 0.6 ? 0.45 : 1, k: { "k-q": [12 * s * m.g, 40, -30, -8 * m.g, (18 + 4 * s) * m.g], "k-gl": [0, 0, 0, 22 * (KIT.rnd(f + 1) - 0.5) * m.g, 0], "k-al": [14 * m.g, -12, -6], "k-ar": [18 * m.g, 12, -6], "k-di": [m.t * 260 * m.g, 0, 0] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.012, 1.15, function (u, i) { c.globalAlpha = 1 - KIT.seg(u, 0.5, 1); var y = -6 - 6 * Math.sin(i * 0.95) - (i % 9 === 3 ? 6 : 0); eoval(c, 0, y, 3.4, 3.4, "#17121c"); eoval(c, 0, y, 2.3, 2.3, "#ff5fb0"); });
    c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); bglitch(c, m.t, -26 * (m.f < 0 ? -1 : 1), 0, 100, 94, 8, 0.85 * m.g); bglitch(c, m.t, 0, 0, 100, 60, 7, abump(m.t, m.T - 0.05, m.T, m.T + 0.12, m.T + 0.35)); c.restore();
  },
};
MOVE.momentum = {
  n: "gallops with streaming mane, and arrows light up behind it",
  at: function (m) { var a = m.t * 27, k = bgal({}, a, m.g), s = Math.sin(a) * m.g, w = Math.sin(m.t * 22) * m.g; k["k-head"] = [6 * s + 7 * m.g - 8 * m.b, 20, 2]; k["k-horn"] = k["k-head"]; k["k-mane"] = [-9 * m.g + 7 * w, 34, -44, 0, 0, 1 + 0.12 * m.g]; k["k-tail"] = [-6 * m.g + 9 * w, -26, 2, 0, 0, 1 + 0.18 * m.g]; k["k-wing"] = [16 * w, -2, -10]; return { y: -10 * Math.abs(Math.sin(a * 0.5)) * m.g, r: 5 * s - 11 * m.b, sx: 1 + 0.07 * m.g, k: k }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.1, 1.1, function (u, i) { var a = at(Math.max(0, i * 0.1 - 0.02)), b = at(i * 0.1 + 0.02); c.translate(0, -2); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); barrow(c, 0, 0, 13 * Math.min(1, u * 9), 1 - KIT.seg(u, 0.45, 1), 1); });
    mvTrail(c, m, at, 0.05, 0.4, function (u, i) { mvPuff(c, u, (KIT.rnd(i) - 0.5) * 34, 1, 7, DUST, 0.55); });
    c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z * (m.f < 0 ? -1 : 1), m.z); if (m.g > 0) for (var i = 0; i < 5; i++) { c.globalAlpha = 0.7 * m.g; var w = 26 + 36 * KIT.rnd(i + Math.floor(m.t * 14)); KIT.trail(c, [[-50 - w, -12 - i * 14], [-46, -12 - i * 14]], i % 2 ? "#d5fffb" : "#5fd6d0", 3); } c.restore(); c.globalAlpha = 1; mvStop(c, m, 12, 58, DUST);
  },
};
MOVE.blood = {
  n: "throws its tentacles ahead and pulls itself after them, leaving a wet red trail",
  at: function (m) {
    var a = (m.t / 0.16) * 3.1416, p = (0.5 - 0.5 * Math.cos(a)) * m.g, s = Math.sin(a) * m.g;
    return { y: -7 * p, r: 5 * s + 4 * m.g - 6 * m.b, sx: 1 + 0.2 * p - 0.04 * m.g + 0.08 * m.b, sy: 1 - 0.13 * p + 0.05 * m.g - 0.1 * m.b, k: bmaws({ "k-t1": [38 * m.g + 14 * s, 18, -14, 0, 0, 1 - 0.55 * m.g], "k-t3": [-10 * m.g, 26, 30, 0, 0, 1 - 0.55 * m.g], "k-t2": [-34 * m.g + 16 * s, -20, -12], "k-t4": [10 * s, -28, 32, 0, 0, 1 + 0.25 * m.g], "k-al": [-46 * m.g + 20 * s, -24, -4], "k-ar": [-14 * m.g - 26 * s, 32, 8], "k-lg": [-24 * s, 26, 22], "k-rib": [-6 * m.g, 0, -26], "k-vic": [-20 * m.g + 14 * s, 30, -38], "k-pool": [0, 0, 41, 0, 0, 1, 1, 1 - 0.7 * m.g] }, 0.8 * m.g + 0.5 * m.b, 0) };
  },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.014, 0.95, function (u, i) { c.globalAlpha = 0.3 * (1 - KIT.seg(u, 0.35, 1)); eoval(c, 0, 1, (25 + 12 * KIT.rnd(i)) * (1 - 0.4 * u), 8 * (1 - 0.4 * u), i % 5 ? "#7a0f22" : "#a81f36"); });
    if (m.g <= 0) { mvStop(c, m, 9, 50, "#a81f36"); return; }
    /* each tentacle holds on to a spot ahead until the body has passed it */
    var st = 0.16, n = Math.floor(m.t / st), j;
    for (j = n - 1; j <= n + 1; j++) { if (j < 0) continue; var p = at(j * st + 0.3), s = j % 2 ? 1 : -1, u = KIT.ez(KIT.seg(m.t, j * st - 0.08, j * st + 0.06)) * (1 - KIT.seg(m.t, j * st + 0.22, j * st + 0.34)) * Math.min(1, m.g * 2), d = [p[0] + 26 * m.z * (m.f < 0 ? -1 : 1), p[1] + s * 17 * m.z], a = [m.p[0], m.p[1] - 34 * m.z]; if (u > 0.02) { d = [a[0] + (d[0] - a[0]) * u, a[1] + (d[1] - a[1]) * u]; bflesh(c, a, [(a[0] + d[0]) / 2, Math.min(a[1], d[1]) - (22 - 8 * s) * m.z], d, 10 * m.z, 1, -1); if (u > 0.9) { c.globalAlpha = 0.8; eoval(c, d[0], d[1] + 2, 9 * m.z, 3 * m.z, "#7a0f22"); c.globalAlpha = 1; } } }
    mvStop(c, m, 9, 50, "#a81f36");
  },
};
MOVE.greed = {
  n: "hops like a fat toad, and its coins jingle and fall out",
  at: function (m) { var a = bbeat(m) * 3.1416, h = Math.abs(Math.sin(a)) * m.g, q = (1 - h) * m.g; return { y: -21 * h, sy: 1 + 0.08 * h - 0.13 * q - 0.12 * m.b, sx: 1 - 0.05 * h + 0.1 * q + 0.07 * m.b, r: 5 * Math.cos(a) * m.g * (Math.sin(a) > 0 ? 1 : -1) * 0.7, k: { "k-wr": [-34 * h + 14 * q, 26, -6], "k-wl": [-34 * h + 14 * q, 26, -6], "k-cr": [6 * Math.sin(a) * m.g, 0, -42, 0, -9 * h], "k-al": [12 * h, -28, 6], "k-ar": [-26 * h, 28, 6], "k-pile": [0, 0, 42, 0, 16 * h, 1, 1 - 0.12 * h], "k-mth": [0, 0, -16, 0, 1.5 * h, 1 + 0.35 * h, 1 / (1 + 0.35 * h)] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.055, 1.05, function (u, i) { var e = KIT.seg(u, 0, 0.35), x = (KIT.rnd(i) - 0.5) * (20 + 50 * e); c.globalAlpha = 1 - KIT.seg(u, 0.7, 1); if (e < 1) bcoin(c, x, -26 * (1 - e) - Math.sin(e * 3.14) * 17, 5.4, u * 26 + i, c.globalAlpha); else { c.save(); c.translate(x, 0); bflat(c, 5.4); c.restore(); } });
    mvTrail(c, m, at, 0.185, 0.42, function (u) { for (var j = 0; j < 4; j++) mvPuff(c, u, (j - 1.5) * 19 * (0.6 + u), 1, 8, DUST, 0.6); }); mvStop(c, m, 12, 60, DUST);
    c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); bbits(c, m.t, m.T - 0.02, 0, -10, 8, 62, 0.5, function () { bflat(c, 5); }); c.restore();
  },
};

/* ---------------------------------------------------------------- arrivals: 2.5 seconds ---------------------------------------------------------------- */
COME.forge = {
  n: "falls from the sky in pieces, builds itself up and lights its furnace", t: 2.5,
  at: function (t) {
    var S = function (a) { return KIT.seg(t, a, a + 0.03); }, D = function (a, d, r, px, py) { var u = KIT.seg(t, a, a + 0.22), q = abump(t, a + 0.22, a + 0.27, a + 0.28, a + 0.4); return [r * (1 - u), px, py, d * (1 - u), -170 * (1 - u * u) + 3 * q, 1, 1, S(a)]; }, f = akf(t, [1.6, 0.05, 1.76, 1.3, 1.95, 1]), r = abump(t, 1.72, 1.92, 2.1, 2.36), k = { "k-lr": D(0, 0, 20, 16, 34), "k-ll": D(0.12, 0, 20, 16, 34), "k-body": D(0.36, 0, -30, 0, 5), "k-sh": D(0.52, 0, 0, 0, -16), "k-ar": D(0.78, 60, 90, 36, 0), "k-al": D(0.92, -60, -90, -44, 8), "k-ch": D(0.64, 0, 0, 0, 0), "k-head": D(1.18, 0, 160, 0, -32), "k-fire": [0, 0, 7, 0, 0, f, 1, S(1.6)] };
    if (r > 0) { k["k-ar"] = [-46 * r, 28, -8]; k["k-al"] = [46 * r, -28, -8]; k["k-head"] = [0, 0, -20, 0, -4 * r]; } k["k-cog"] = [1080 * KIT.seg(t, 1.7, 2.4), 0, 0];
    return { x: Math.sin(t * 64) * 1.5 * abump(t, 1.58, 1.66, 1.8, 2), k: blate(k, t) };
  },
  fx: function (c, t) {
    [[0.22, -16], [0.34, 16], [0.58, 0], [1, 42], [1.14, -42]].forEach(function (q, i) { cdust(c, t, q[0], q[1], 0, 6, 34, 0.4); if (i > 1) KIT.burst(c, t, q[0], q[1] * 0.7, -44, FIRE, 9, 50, 0.4, 3.4); });
    KIT.burst(c, t, 1.4, 0, -64, FIRE, 14, 66, 0.5, 4); KIT.flash(c, t, 1.4, 0, -64, 40, "#ffe08a", 0.2); KIT.flash(c, t, 1.64, 0, -35, 74, "#ff9a3c", 0.45); KIT.burst(c, t, 1.66, 0, -35, FIRE, 14, 80, 0.6, 4);
    for (var i = 0; i < 4; i++) [-17, 17].forEach(function (x) { apuff(c, t, 1.72 + i * 0.13, x, -100, 5, 24 + i * 4, i % 2 ? "#bdb9c0" : "#e4e0e8", 0.38); }); [-1, 1].forEach(function (s) { apuff(c, t, 1.86, s * 34, -14, 8, 48, "#e4e0e8", 0.55); });
  },
};
COME.illusion = {
  n: "stands behind the glass of an empty mirror, presses his long hands against it and steps through", t: 2.5,
  at: function (t) {
    var u = KIT.ez(KIT.seg(t, 0, 0.3)), i = akf(t, [0.5, 0, 0.95, 0.42, 1.5, 0.46, 1.78, 1.12, 1.95, 1]), h = abump(t, 1, 1.12, 1.45, 1.6), b = abump(t, 1.78, 1.95, 2.1, 2.36), s = Math.sin(t * 22) * h;
    return { sx: t < 0.4 ? cspin(t, 0, 0.4, 1) : 1, y: -110 * (1 - u) * (t < 0.3 ? 1 : 0), x: 1.6 * Math.sin(t * 58) * abump(t, 1.3, 1.45, 1.5, 1.62), k: blate({ "k-wr": [3 * s, 0, -8, 0, -9 * (1 - KIT.seg(t, 1.5, 1.78)), Math.max(0.05, i), 1, akf(t, [0.5, 0, 0.85, 0.75, 1.5, 0.85, 1.6, 1])], "k-al": [64 * h + 26 * b, -8, -26], "k-ar": [-64 * h - 26 * b, 10, -26], "k-shd": [200 * (1 - KIT.ez(KIT.seg(t, 1.6, 2.4))), 0, 0, 0, 0, Math.max(0.05, KIT.ez(KIT.seg(t, 1.6, 2))), 1, KIT.seg(t, 1.58, 1.66)] }, t) };
  },
  fx: function (c, t) {
    cdust(c, t, 0.28, 0, 0, 8, 44, 0.45); var u = KIT.seg(t, 1.05, 1.5), i; estar(c, -11, -78, 13 * abump(t, 0.36, 0.5, 0.52, 0.75), "#fff");
    if (u > 0 && t < 1.62) for (i = 0; i < 8; i++) { var a = i * 0.79 + 0.3, L = Math.min(1, u * 1.7 - KIT.rnd(i) * 0.6); if (L > 0) KIT.trail(c, [[0, -48], [Math.cos(a) * 10 * L, -48 + Math.sin(a) * 20 * L], [Math.cos(a + 0.25) * 18 * L, -48 + Math.sin(a + 0.25) * 37 * L]], "#fff", 1.8); }
    KIT.ring(c, t, 1.12, 0, -48, 34, "#e6b8f7", 0.4, 3); KIT.flash(c, t, 1.6, 0, -48, 84, "#f3dcff", 0.34); bbits(c, t, 1.58, 0, -50, 13, 86, 0.85, function (i) { bshard(c, 4.5 + (i % 3) * 2, i); }); apuff(c, t, 1.6, 0, -30, 9, 56, "#b48ad0", 0.7);
  },
};
COME.fate = {
  n: "is written into the world by its own quill, line by line", t: 2.5,
  at: function (t) {
    var f = Math.floor(t * 20), O = function (a) { return t < a ? 0 : t > a + 0.3 ? 1 : KIT.rnd(f * 3 + Math.floor(a * 50)) < KIT.seg(t, a, a + 0.24) ? 1 : 0.15; }, J = function (a, i) { return 14 * (KIT.rnd(f + i) - 0.5) * (1 - KIT.seg(t, a + 0.1, a + 0.5)); }, w = 1 - KIT.ez(KIT.seg(t, 1.5, 1.9)), s = Math.sin(t * 25) * w, u = KIT.seg(t, 0.2, 1.5), h = abump(t, 1.86, 2, 2.1, 2.36), q = KIT.seg(t, 0, 0.2);
    return { k: blate({ "k-body": [0, 0, 0, J(0.5, 1), 0, 1, 1, O(0.5)], "k-al": [20 * h, -12, -6, J(0.85, 2), 0, 1, 1, O(0.85)], "k-ar": [-20 * h, 12, -6, J(1, 3), 0, 1, 1, O(1)], "k-head": [5 * h, 0, -16, J(1.25, 4), 0, 1, 1, O(1.25)], "k-gl": [0, 0, 0, 24 * (KIT.rnd(f + 6) - 0.5) * (1 - KIT.seg(t, 1.8, 2.2)), 0, 1, 1, O(1.5)], "k-q": [9 * s - 14 * h, 32, -20, (-30 + 26 * Math.sin(t * 13)) * w, (56 - 72 * u) * w - 130 * (1 - q) + 3 * s, 1, 1, q] }, t) };
  },
  bk: function (c, t) { var a = afade(t, 1.3, 1.7), n = 6, i, j; if (a <= 0) return; c.globalAlpha = a; for (i = 0; i < n; i++) { var u = KIT.seg(t, 0.2 + i * 0.2, 0.42 + i * 0.2), p = []; for (j = 0; j <= 22 * u; j++) p.push([(i % 2 ? -1 : 1) * (-27 + j * 2.45), -7 - i * 13 - 3 * Math.sin(j * 1.2 + i)]); if (p.length > 1) { KIT.trail(c, p, "#17121c", 4.4); KIT.trail(c, p, "#ff5fb0", 2.4); } } c.globalAlpha = 1; },
  fx: function (c, t) { bglitch(c, t, 0, 0, 96, 96, 8, abump(t, 0.5, 0.65, 1.5, 1.85)); KIT.flash(c, t, 1.84, 0, -48, 70, "#ffe1f1", 0.3); KIT.ring(c, t, 1.84, 0, -48, 66, "#ff5fb0", 0.45, 4); KIT.ring(c, t, 1.92, 0, -48, 66, "#3fe0ff", 0.45, 3); bglitch(c, t, 0, 0, 130, 100, 7, abump(t, 1.84, 1.88, 1.95, 2.2)); },
};
COME.momentum = {
  n: "storms in out of nowhere, brakes hard and rears up", t: 2.5,
  at: function (t) {
    var u = KIT.seg(t, 0.3, 1.02), x = -250 * (1 - u) * (1 - u * 0.25), run = 1 - KIT.seg(t, 0.86, 1.08), b = abump(t, 0.92, 1.05, 1.18, 1.4), r = abump(t, 1.35, 1.68, 1.98, 2.22), s = Math.sin(t * 22) * r, w = Math.sin(t * 24), l = abump(t, 2.18, 2.24, 2.26, 2.42), k = bgal({}, t * 29, run);
    if (b > 0 && run <= 0.02) { k["k-l2"] = [-24 * b, 20, 8]; k["k-l4"] = [-24 * b, 18, 12]; } if (r > 0) { k["k-l2"] = [-22 * r + 22 * s, 20, 8]; k["k-l4"] = [-28 * r - 22 * s, 18, 12]; k["k-l1"] = [25 * r, -20, 10]; k["k-l3"] = [25 * r, -16, 12]; }
    k["k-head"] = [10 * run + 12 * b - 14 * r, 20, 2]; k["k-horn"] = [k["k-head"][0], 20, 2, 0, 0, 1, 1, KIT.seg(t, 2, 2.2)]; k["k-mane"] = [(-9 + 7 * w) * run + 14 * b + 6 * s, 34, -44, 0, 0, 1 + 0.15 * run]; k["k-tail"] = [8 * w * run + 8 * s, -26, 2, 0, 0, 1 + 0.2 * run]; k["k-wing"] = [-22 * r, -2, -10];
    k = blate(k, t); return { x: x, y: -7 * Math.abs(Math.sin(t * 14)) * run - 5 * r, r: 5 * run - 12 * b - 27 * r + 4 * l, sy: 1 - 0.06 * l, sx: 1 + 0.12 * run, o: KIT.seg(t, 0.3, 0.42), k: k };
  },
  bk: function (c, t) { for (var i = 0; i < 9; i++) { var x = -208 + i * 24, T = 0.34 + i * 0.065; barrow(c, x, -2, 12, abump(t, T, T + 0.06, T + 0.6, T + 1.1), 1); } },
  fx: function (c, t) {
    var P = COME.momentum.at(t), a = abump(t, 0.32, 0.45, 0.85, 1.05), i; if (a > 0) { c.globalAlpha = 0.75 * a; for (i = 0; i < 6; i++) { var w = 40 + 50 * KIT.rnd(i + Math.floor(t * 14)); KIT.trail(c, [[P.x - 48 - w, -10 - i * 14], [P.x - 44, -10 - i * 14]], i % 2 ? "#d5fffb" : "#5fd6d0", 3); } c.globalAlpha = 1; }
    for (i = 0; i < 4; i++) cdust(c, t, 0.94 + i * 0.05, 30 + i * 7, 0, 8, 46, 0.55); KIT.ring(c, t, 1.72, 34, -58, 70, "#8fe6e4", 0.5, 4); KIT.ring(c, t, 1.84, 34, -58, 90, "#d5fffb", 0.5, 3); cdust(c, t, 2.2, 16, 0, 9, 54, 0.29); KIT.ring(c, t, 2.2, 16, 0, 70, "#5fd6d0", 0.29, 4);
  },
};
COME.blood = {
  n: "pushes its tentacles through a crack in the ground and squeezes its whole body out", t: 2.5, clip: 1,
  at: function (t) {
    var u = KIT.seg(t, 0.95, 1.55), h = akf(u, [0, 0, 0.3, 0.42, 0.45, 0.42, 0.85, 1.06, 1, 1]), q = abump(t, 1.5, 1.6, 1.62, 1.8), j = u > 0 && u < 1 ? Math.sin(t * 54) * 2.4 : 0, r = abump(t, 1.78, 1.96, 2.12, 2.36), f = akf(t, [1.4, 0.001, 1.72, 1.12, 1.86, 1]), s = Math.sin(t * 30) * r;
    var k = blate(bmaws({ "k-pool": [0, 0, 41, 0, 0, 1, 1, KIT.seg(t, 1.6, 1.9)], "k-t1": [-14 * r + 4 * s, 18, -14, 0, 0, f], "k-t2": [14 * r - 4 * s, -20, -12, 0, 0, f], "k-t3": [0, 26, 30, 0, 0, f], "k-t4": [0, -28, 32, 0, 0, f], "k-al": [28 * r, -24, -4, 0, 0, f], "k-ar": [-28 * r, 32, 8, 0, 0, f], "k-lg": [0, 26, 22, 0, 0, f], "k-rib": [0, 0, -26, 0, 0, f] }, 1.25 * r + 0.4 * (u < 1 ? u : 0)), t);
    return { x: j, y: 132 * (1 - h), sx: 0.56 + 0.44 * KIT.ez(KIT.seg(t, 1.25, 1.6)) + 0.12 * q, sy: 1.16 - 0.16 * KIT.ez(KIT.seg(t, 1.3, 1.6)) - 0.12 * q + 0.05 * r, o: t > 0.94 ? 1 : 0, k: k };
  },
  bk: function (c, t) {
    ecrackAt0(c, t);
    var a = akf(t, [0.1, 0, 0.4, 0.55, 0.95, 0.6, 1.3, 1, 1.7, 1, 2.3, 0]); if (a > 0) { chole(c, a, 60); c.globalAlpha = 0.85 * Math.min(1, a * 2); eoval(c, 0, 1, 42 * a, 7 * a, "#5e0c1c"); c.globalAlpha = 1; }
  },
  fx: function (c, t) {
    /* the tentacles feel their way out, hook in and pull */
    [[-1, 92, 0.36, 96], [1, 88, 0.46, 88], [-1, 58, 0.58, 128], [1, 52, 0.66, 134]].forEach(function (q, i) { var u = KIT.ez(KIT.seg(t, q[2], q[2] + 0.34)) * (1 - KIT.seg(t, 1.5, 1.78)), w = Math.sin(t * 13 + i * 2) * 8 * (1 - KIT.seg(t, 0.85, 1)); if (u > 0) bflesh(c, [q[0] * 10, 2], [q[0] * q[1] * 0.55 + w, -q[3] * (1 - 0.35 * KIT.seg(t, 0.95, 1.5))], [q[0] * q[1] + w, 1], 11, u, -1); if (t > q[2]) cdust(c, t, q[2] + 0.32, q[0] * q[1], 0, 5, 20, 0.4); });
    cdust(c, t, 0.3, 0, 0, 10, 56, 0.5); KIT.burst(c, t, 0.34, 0, -2, ["#c22340", "#7a0f22"], 11, 52, 0.5, 5); KIT.burst(c, t, 1.12, 0, -4, ["#e0324e", "#7a0f22", "#ff9aa8"], 18, 92, 0.6, 6); KIT.burst(c, t, 1.56, 0, -10, ["#e0324e", "#7a0f22"], 14, 88, 0.5, 5); cdust(c, t, 1.57, 0, 0, 11, 62, 0.5); KIT.ring(c, t, 1.57, 0, 0, 84, "#ff5a70", 0.45, 5);
    bhowl(c, t, 1.86, 14, -44, 96, "#ff5a70", 0); bhowl(c, t, 1.86, -14, -44, 96, "#ff5a70", 3.1416);
  },
};
/* cracks around the place where it comes up */
function ecrackAt0(c, t) { var a = KIT.ez(KIT.seg(t, 0.04, 0.3)) * afade(t, 1.6, 2.1); if (a <= 0) return; c.globalAlpha = afade(t, 1.6, 2.1); [[-70, 5], [-44, -9], [-30, 13], [36, 13], [50, -8], [74, 6]].forEach(function (q) { var g = KIT.seg(t, 0.04, 0.3); KIT.trail(c, [[0, 0], [q[0] * 0.4 * g, q[1] * 0.9 * g], [q[0] * 0.65 * g, q[1] * 0.4 * g], [q[0] * g, q[1] * g]], "#2a1112", 3.4); }); c.globalAlpha = 1; }
COME.greed = {
  n: "hides under a rain of coins, looks out of the heap and jumps up", t: 2.5, clip: 1,
  at: function (t) {
    var p = KIT.ez(KIT.seg(t, 0.72, 0.9)), l = Math.sin(t * 13) * abump(t, 0.9, 1, 1.25, 1.4), u = KIT.ez(KIT.seg(t, 1.44, 1.66)), h = Math.sin(KIT.seg(t, 1.44, 1.94) * 3.14), q = abump(t, 1.92, 1.98, 2, 2.18), y = abump(t, 2, 2.12, 2.22, 2.4);
    return { y: 96 - 45 * p - 51 * u - 40 * h, x: 6 * l * (1 - u), sy: 1 - 0.14 * q + 0.06 * h, sx: 1 + 0.12 * q, o: t > 0.68 ? 1 : 0, k: blate({ "k-pile": [0, 0, 42, 0, 0, Math.max(0.05, KIT.ez(KIT.seg(t, 1.9, 2.15))), 1, KIT.seg(t, 1.9, 2)], "k-wr": [-34 * h + 12 * q, 26, -6], "k-wl": [-34 * h + 12 * q, 26, -6], "k-ar": [-70 * h - 30 * y, 28, 6], "k-al": [40 * h, -28, 6], "k-mth": [0, 0, -16, 0, 3 * y, 1 + 0.8 * Math.max(y, h * 0.6), 1 / (1 + 0.8 * Math.max(y, h * 0.6))], "k-cr": [9 * l, 0, -42, 0, -12 * h] }, t) };
  },
  fx: function (c, t) {
    var i, u, s = Math.sin(t * 50) * 1.6 * abump(t, 0.6, 0.7, 0.8, 0.9), g = akf(t, [0.08, 0, 0.62, 1, 1.44, 1, 1.62, 0]);
    for (i = 0; i < 26; i++) { u = KIT.seg(t, i * 0.02, 0.24 + i * 0.02); if (u > 0 && u < 1) bcoin(c, (bgold(i) - 0.5) * 96, -190 * (1 - u * u) - 6, 6.6, t * 17 + i); }
    bheap(c, s, 2, 66, 40, g); for (i = 0; i < 4; i++) cdust(c, t, 0.14 + i * 0.13, (i - 1.5) * 26, 0, 4, 28, 0.4);
    for (i = 0; i < 24; i++) { u = KIT.seg(t, 1.45, 1.95 + 0.25 * KIT.rnd(i)); if (u > 0 && u < 1) bcoin(c, (bgold(i) - 0.5) * 230 * u, -26 * (1 - u) - Math.sin(u * 3.14) * (44 + 84 * bgold(i, 1)), 6.4, t * 18 + i); } KIT.flash(c, t, 1.45, 0, -30, 74, "#fff6c8", 0.3); cdust(c, t, 1.94, 0, 0, 12, 66, 0.5); KIT.ring(c, t, 1.94, 0, 0, 86, "#ffd24a", 0.48, 5);
  },
};
