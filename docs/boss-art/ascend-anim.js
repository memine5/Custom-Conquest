/* ===== The four stages of the Faceless One: attack, block, death, move and arrival (review page only) =====
   st = stage. Herald and Vessel have the lengths of units, the Incomplete Manifestation those of an elite, the Faceless One
   those of a boss (bs, fg = one version, always in the colour of its owner). */
["abherald", "abvessel", "abmanif", "faceless"].forEach(function (id, i) {
  UNITART[id] = { n: BOSSART[id].n, st: i + 1, m: BOSSART[id].m };
});
UNITART.faceless.bs = UNITART.faceless.fg = 1;
UNITART.faceless.mk = function () { return BOSSART.faceless.m; };
UNITART.abmanif.rx = 48;
var SEA = ["#8ff0d0", "#2f9c94", "#d8fff4"], SLIME = ["#4f9484", "#8ff0d0", "#235048"], BONE = ["#e8dfc8", "#b9ad92", "#22594a"];
/* tentacle in the colour of the four stages */
function stent(c, a, b, d, w, s) { btent(c, a, b, d, w, s, "#2a6a52"); }
/* the pieces of the mask, held by the beard: where each one is, per stage, and the point they are held from */
var MASKP = { 2: { x: 4, y: -13, p: { 4: [21, -18], 5: [13, -1] } }, 3: { x: 3, y: -12, p: { 2: [18, -23], 5: [-9, 4], 4: [12, -3] } }, 4: { x: 0, y: -14, p: { 1: [-21, -23], 2: [21, -23], 3: [-14.6, -10], 4: [14.6, -10], 7: [-8.4, 1.6], 6: [9, 1], 5: [0, 1] } } };
/* u > 0 = the tentacles reach further out with their pieces, u < 0 = they pull them together in front of the face */
function amask(st, u, k) {
  var M = MASKP[st], i; k = k || {};
  for (i in M.p) k["k-p" + i] = [0, M.p[i][0], M.p[i][1], (M.p[i][0] - M.x) * u, (M.p[i][1] - M.y) * u];
  k["k-hold"] = k["k-grip"] = [0, M.x, M.y, 0, 0, 1 + u]; return k;
}
/* the robe of the Faceless One: u = how far it is open (0 = closed, only the glow of the eye), w = sway of the tentacles, lid = eye lid */
function arobe(u, w, lid, k) {
  k = k || {}; var a = 1 - KIT.seg(u, 0.02, 0.3);
  k["k-cl"] = k["k-cr"] = [-21 * u, 27, -41, 0, 0, 1, 1 - 0.5 * u];
  k["k-deco"] = [0, 0, 0, 0, 0, 1, 1, a]; if (!k["k-glow"]) k["k-glow"] = [0, 0, -7, 0, 0, 1]; k["k-glow"][6] = 1; k["k-glow"][7] = (k["k-glow"][7] === undefined ? 1 : k["k-glow"][7]) * a;
  k["k-crown"] = [w || 0, 0, 0, 0, -7, Math.max(0.001, u)]; k["k-eye"] = [0, 0, 0, 0, -7, Math.max(0.001, u), 1, undefined, lid === undefined ? 1 : lid];
  return k;
}
/* still, dark water on the ground */
function apool(c, x, y, w, a, under) { if (a <= 0 || w <= 1) return; var g = c.globalAlpha; c.globalAlpha = g * a; if (!under) eoval(c, x, y, w, w * 0.22, "#5fc4b8"); eoval(c, x, y, w - 3, w * 0.22 - 2, "#0a2a2c"); if (under) eoval(c, x, y, w, w * 0.22, "#5fc4b8"); c.globalAlpha = g; }
/* a breaking wave of dark water that runs to the right: x = its front, h = height, w = length of its back */
function awave(c, x, y, h, w, t) {
  if (h < 2) return;
  [[3, BA.o], [0, "#123f48"]].forEach(function (q) { var k = q[0]; c.beginPath(); c.moveTo(x - w - k, y + 3 + k); c.bezierCurveTo(x - w * 0.55, y - 2, x - w * 0.42, y - h - k, x + h * 0.12, y - h - k); c.bezierCurveTo(x + h * 0.5 + k, y - h - k, x + h * 0.6 + k, y - h * 0.62, x + h * 0.44 + k, y - h * 0.46 + k); c.bezierCurveTo(x + h * 0.3, y - h * 0.72, x + h * 0.02, y - h * 0.62, x + h * 0.1, y + 3 + k); c.closePath(); c.fillStyle = q[1]; c.fill(); });
  c.lineWidth = 3.4; c.strokeStyle = "#2f9c94"; c.beginPath(); c.moveTo(x - w * 0.7, y - 1); c.bezierCurveTo(x - w * 0.4, y - 5, x - w * 0.3, y - h * 0.74, x + h * 0.02, y - h * 0.76); c.stroke();
  for (var i = 0; i < 7; i++) { var u = i / 6; eoval(c, x - h * 0.12 + u * h * 0.72, y - h * (1.02 - u * u * 0.5) + Math.sin(t * 24 + i * 2) * 2, 2.5 + h * 0.05, 2.3 + h * 0.045, i % 2 ? "#d8fff4" : "#8ff0d0"); }
}
/* the glowing lines around the great eye when it looks hard at something */
function arays(c, x, y, r0, r1, a, t, n) { if (a <= 0) return; c.globalAlpha = a; c.strokeStyle = "#8ff0d0"; c.lineWidth = 2.6; for (var i = 0; i < n; i++) { var q = (i / n) * 6.283 + t * 0.8; c.beginPath(); c.moveTo(x + Math.cos(q) * r0, y + Math.sin(q) * r0 * 0.7); c.lineTo(x + Math.cos(q) * r1, y + Math.sin(q) * r1 * 0.7); c.stroke(); } c.globalAlpha = 1; }

/* ---------- attacks ---------- */
ATK.abherald = {
  n: "strikes the ground with its staff, and a dark wave rolls out and breaks over the target", hit: 1.1, end: 2.6,
  at: function (t) {
    var a = abump(t, 0.12, 0.48, 0.52, 0.62), d = abump(t, 0.56, 0.63, 1.1, 1.6);
    return { y: 2 * d, r: -7 * a + 6 * d, sy: 1 - 0.04 * d, k: { "k-ar": [-6 * a + 3 * d, 12, -4, 7 * d, -25 * a], "k-lamp": [Math.sin(t * 17) * 16 * abump(t, 0.2, 0.5, 0.8, 1.9), 45, -32, 0, 0, 1 + 0.35 * abump(t, 0.3, 0.6, 1.1, 1.7)], "k-al": [-46 * a + 30 * d, -12, -4], "k-bd": [9 * Math.sin(t * 21) * abump(t, 0.2, 0.4, 1.1, 1.6), 0, -14], "k-ey": [0, 5, -28.6, 0, 0, 1 + 0.45 * abump(t, 0.3, 0.55, 1.1, 1.6)], "k-head": [3 * d, 0, -12] } };
  },
  fx: function (c, t, S) {
    var q = apt(this.at(t), "k-ar", 45, -17), g = abump(t, 0.25, 0.55, 0.7, 1.2), x0 = ARA + 42, u = KIT.seg(t, 0.64, 1.1), v = KIT.seg(t, 1.1, 1.5), to = S.miss ? S.x - 14 : S.x - 4, x = x0 + (to - x0) * (0.25 * u + 0.75 * u * u) + (S.miss ? -14 : 34) * v, H = akf(t, [0.64, 4, 0.98, 66, 1.1, 62, 1.22, 40, 1.5, 0]);
    if (g > 0) KIT.flash(c, 0.35, 0, q[0], q[1], 40 * g, "#8ff0d0", 1);
    KIT.ring(c, t, 0.62, ARA + 38, ARG, 46, "#8ff0d0", 0.4, 4); csplashAt(c, t, 0.62, ARA + 40, 34, 14, 9);
    if (t > 0.64) apool(c, x - 30, ARG + 2, 20 + 40 * u, afade(t, 1.3, 1.9));
    if (t > 0.64 && t < 1.5) awave(c, x, ARG, H, 74 * u + 12, t);
    if (S.miss) { csplashAt(c, t, 1.08, S.x, 40, 26, 13); return; }
    csplashAt(c, t, 1.1, S.x, 60, 34, 17); csplashAt(c, t, 1.2, S.x + 6, 46, 18, 11);
    KIT.flash(c, t, 1.1, S.x, S.y, 56, "#8ff0d0", 0.24); KIT.burst(c, t, 1.1, S.x, S.y, SEA, 14, 56, 0.55, 4); KIT.ring(c, t, 1.1, S.x, ARG, 58, "#8ff0d0", 0.5, 4);
  },
};
ATK.abvessel = {
  n: "throws the pieces of its mask apart, tears its chest open, grabs the target with the tentacles inside, lifts it up and slams it down", hit: 1.1, end: 2.5,
  grab: function (t, stop) { var a = abump(t, 0.6, 0.86, 0.9, 1.1), s = stop ? 0.12 : 1; return { x: 14 * a * s + Math.sin(t * 60) * 2 * a, y: -46 * a * s, r: 24 * a * s }; },
  hurt: function (v) { return { y: 0, sy: 1 - 0.26 * akf(v, [0, 1, 0.12, 0.3, 0.3, 0]), sx: 1 + 0.2 * akf(v, [0, 1, 0.12, 0.3, 0.3, 0]), r: -10 * akf(v, [0, 0, 0.1, 1, 0.5, 0]) }; },
  at: function (t) {
    var a = abump(t, 0.12, 0.4, 1.12, 1.7), w = Math.sin(t * 23) * a, d = abump(t, 0.98, 1.1, 1.16, 1.5);
    return { x: 6 * d, y: -4 * a + 5 * d, r: -9 * a + 17 * d, k: amask(2, 0.32 * a, { "k-gash": [0, 0, 12, 0, 0, 1 + 0.16 * a, 1 + 0.5 * a], "k-tl": [16 * a + 6 * w, -10, 0], "k-tr": [-30 * a - 6 * w + 34 * d, 10, 0], "k-top": [-14 * a + 9 * w + 20 * d, 4, -44], "k-head": [-10 * a + 14 * d, 0, -14], "k-ft": [0, 0, 36, 0, 0, 1, 1 + 0.22 * a] }) };
  },
  fx: function (c, t, S) {
    var P = this.at(t), o = [apt(P, "", 0, 2), apt(P, "", 3, 12), apt(P, "", -1, 22)], u = akf(t, [0.32, 0, 0.62, 1, 1.18, 1, 1.5, 0]), G = S.miss ? { x: 0, y: 0 } : t < 1.1 ? this.grab(t) : { x: 0, y: 0 }, x = S.x - (G.x || 0), y = S.y + (G.y || 0), i;
    KIT.flash(c, t, 0.3, o[1][0], o[1][1], 34, "#8ff0d0", 0.25); KIT.burst(c, t, 0.32, o[1][0], o[1][1], SEA, 8, 34, 0.4, 3);
    if (u > 0.02) for (i = 0; i < 3; i++) {
      var w = Math.sin(t * 19 + i * 2) * 9 * (1 - KIT.seg(t, 0.55, 0.7)), ex = x + [10, 15, 8][i], ey = y + [-15, 3, 19][i];
      stent(c, o[i], [o[i][0] + (x - o[i][0]) * 0.5 * u, Math.min(o[i][1], y) - [64, 26, -18][i] * u + w], [o[i][0] + (ex - o[i][0]) * u, o[i][1] + (ey - o[i][1]) * u + w], [10, 11, 9][i], i === 1 ? 1 : -1);
    }
    KIT.ring(c, t, 0.62, x, y, 34, "#8ff0d0", 0.25, 3);
    apuff(c, t, 1.1, S.x, ARG, 11, S.miss ? 20 : 42, DUST, 0.55); if (!S.miss) { ecrack(c, t, 1.1, S.x, 44, "#1d3f4c"); KIT.flash(c, t, 1.1, S.x, ARG - 20, 52, "#d8fff4", 0.2); }
    KIT.burst(c, t, 1.1, S.x, S.y + 14, SEA, S.miss ? 7 : 14, 50, 0.5, 4); KIT.ring(c, t, 1.1, S.x, ARG, 58, "#8ff0d0", 0.45, 4);
  },
};
/* the grip: where the target is while the giant hand holds it. H = the palm; gives its middle, how far it is turned (on the picture) and its foot */
function agrip(t, S, H) {
  var a = KIT.ez(KIT.seg(t, 0.93, 1.1)), k = KIT.seg(t, 1.47, 1.65), q = akf(t, [1.1, 0, 1.34, -98, 1.47, -106, 1.65, 82]), h = 40 * S.zd, r = (q * Math.PI) / 180; k = k * k * k;
  var x = S.x + (H[0] - S.x) * a, y = S.y + (H[1] - S.y) * a; x += (S.x - 28 * S.zd + h * 0.99 - x) * k; y += (ARG - alow(S.zd) - h * 0.14 - y) * k;
  return { x: x, y: y, q: q, fx: x - h * Math.sin(r), fy: y + h * Math.cos(r) };
}
/* the target on its back; big ones are wider and lie higher */
function alow(z) { return 12 * z + (z > 1.05 ? 14 : 0); }
function alie(v, up, z) { var u = up ? akf(v, [0, 1, 0.52, 1, 0.9, 0]) : 1; return { x: 28 * u, y: -alow(z || 1) * u - 15 * abump(v, 0.01, 0.09, 0.1, 0.22) - 7 * abump(v, 0.22, 0.28, 0.29, 0.36), r: (-82 + 13 * abump(v, 0.01, 0.09, 0.1, 0.22)) * u }; }
ATK.abmanif = {
  n: "grabs the target with its giant hand, wraps it in tentacles that come out of the palm, lifts it over its head and slams it back into the ground", hit: 1.65, end: 3.2,
  hurt: function (v) { return alie(v, 1, this.S && this.S.zd); },
  /* too big to lift, or it blocks: it is only pulled at */
  small: function () { return this.S && (this.S.tb || this.S.miss); },
  grab: function (t, stop) {
    var S = this.S; if (!S) return {};
    if (stop || S.tb) { var a = abump(t, 0.98, 1.3, 1.5, 1.64); return { x: (stop ? 7 : 34) * a + Math.sin(t * 60) * 1.6 * a, r: 7 * a }; }
    var P = this.at(t); P.x = S.px; var G = agrip(t, S, apt(P, "k-al", -45, 30)); return { x: S.x - G.fx + Math.sin(t * 70) * 1.5 * abump(t, 1.05, 1.15, 1.4, 1.5), y: G.fy - ARG, r: -G.q };
  },
  at: function (t, S) {
    if (S) this.S = S;
    var lo = this.small(), ms = this.S && this.S.miss, run = t > 0.2 && t < 0.72 ? 1 : t > 2.3 && t < 3 ? -0.7 : 0, s = Math.sin(t * 15) * run, o = abump(t, 1.2, 1.36, 1.62, 1.95), j = Math.sin(t * 60) * abump(t, 1.12, 1.2, 1.45, 1.5);
    var w = akf(t, [0.5, 0, 0.76, 38, 0.94, -80, 1.1, -82].concat(lo ? [1.34, -94, 1.5, -97, 1.65, ms ? -112 : -66, 1.85, ms ? 14 : -62, 2.3, 0] : [1.34, -166, 1.47, -174, 1.65, -78, 1.98, -74, 2.35, 0]));
    var r = akf(t, [0.55, 0, 0.76, -8, 0.94, 10, 1.1, 9].concat(lo ? [1.4, -7, 1.52, -8, 1.65, ms ? -14 : 8, 2, 0] : [1.34, -8, 1.47, -11, 1.65, 17, 1.98, 12, 2.35, 0]));
    return { x: akf(t, [0.2, 0, 0.72, 146, 1.1, 148, 1.34, 142, 1.47, 138, 1.65, 150, 2.3, 146, 3, 0]) + j, y: -Math.abs(s) * 6, sy: 1 - 0.05 * abump(t, 0.9, 1.0, 1.08, 1.25) - 0.07 * abump(t, 1.6, 1.68, 1.75, 2), r: r + 4 * s, k: amask(3, 0.35 * o, {
      "k-al": [w + 14 * s, -14, -40], "k-ar": [-10 * s - 18 * o, 32, -17], "k-lamp": [22 * s + 22 * o, 41, 18], "k-lr": [22 * s, 20, 22], "k-ll": [0, -4, 30, 4 * s, 0, 1, 1 + 0.12 * Math.abs(s) + 0.22 * o],
      "k-tl": [16 * o - 8 * s, -20, -36, 0, 0, 1 + 0.12 * o], "k-tr": [-12 * o + 8 * s, 14, -36, 0, 0, 1 + 0.12 * o], "k-glow": [0, -3, -20, 0, 0, 1 + 0.3 * abump(t, 0.9, 1.1, 1.2, 1.3), 1, 1 - KIT.seg(o, 0.05, 0.4)], "k-rip": [0, 0, 0, -3, -20, 1, o > 0 ? 0.6 + 0.4 * o : 1, undefined, Math.max(0.001, o)], "k-head": [-9 * o + 5 * s, 24, -18] }) };
  },
  fx: function (c, t, S) {
    var P = this.at(t), i, z = S.zd, lo = S.tb || S.miss, G; P.x = S.px;
    var H = apt(P, "k-al", -45, 30), E = apt(P, "", -3, -20), u = akf(t, [0.88, 0, 1.08, 1, 1.66, 1, 1.95, 0]);
    G = lo || t >= 1.65 ? { x: S.x + (lo ? 0 : 11 * z), y: lo ? S.y : ARG - 17 * z, q: lo ? 0 : 82 } : agrip(t, S, H);
    for (i = 0; i < 4; i++) apuff(c, t, 0.28 + i * 0.13, ARA + i * 36, ARG, 4, 14, "#4f9484", 0.45);
    arays(c, E[0], E[1], 24, 44, 0.8 * abump(t, 1.24, 1.38, 1.5, 1.66), t, 11);
    KIT.flash(c, t, 0.94, H[0], H[1], 34, "#8ff0d0", 0.22);
    /* tentacles out of the palm, each one goes round the target once */
    if (u > 0.02) {
      var r = (G.q * Math.PI) / 180, ax = Math.sin(r), ay = -Math.cos(r), b = S.tb ? 1.7 : 1;
      [[-25, 1], [-13, -1], [0, 1], [13, -1], [26, 1]].forEach(function (q, i) {
        var a = q[0] * z * b, d = q[1], w = Math.sin(t * 24 + i * 2) * 5 * (1 - KIT.seg(t, 1.02, 1.12)), pt = function (l, n) { return [H[0] + (G.x + ax * l + Math.cos(r) * n - H[0]) * u + ay * w, H[1] + (G.y + ay * l + Math.sin(r) * n - H[1]) * u + ax * w]; };
        stent(c, H, pt(a * 1.25, d * 40 * z * b), pt(a, -d * 17 * z * b), 9 * (0.5 + 0.5 * u), d);
        var e = pt(a, -d * 17 * z * b), m = pt(a + 9 * z, -d * 30 * z * b), f = pt(a + 8 * z, d * 5 * z); stent(c, e, m, f, 5.4 * u, -d);
      });
    }
    KIT.ring(c, t, 1.08, G.x, G.y, 36, "#8ff0d0", 0.22, 3);
    if (S.miss) { KIT.burst(c, t, 1.64, S.x, S.y, SLIME, 14, 54, 0.5, 4); KIT.ring(c, t, 1.64, S.x, S.y, 40, "#8ff0d0", 0.35, 3); apuff(c, t, 1.66, S.x, ARG, 6, 24, DUST, 0.45); return; }
    ecrack(c, t, 1.65, S.x + 6, 62, "#1d3f4c"); KIT.flash(c, t, 1.65, S.x + 6, ARG - 14, 74, "#d8fff4", 0.24); apuff(c, t, 1.65, S.x + 4, ARG, 15, 62, DUST, 0.75);
    KIT.burst(c, t, 1.65, S.x + 6, ARG - 8, ["#6a6558", "#a79f8c", "#8ff0d0"], 20, 74, 0.7, 5.4); KIT.ring(c, t, 1.65, S.x + 6, ARG, 84, "#fff", 0.45, 5); KIT.ring(c, t, 1.75, S.x + 6, ARG, 62, "#8ff0d0", 0.45, 4);
  },
  /* killed: it stays on its back, and the ground swallows it */
  slain: {
    n: "stays down, and tentacles pull it into dark water", t: 1.5,
    at: function (v) { var P = alie(v, 0, ATK.abmanif.S && ATK.abmanif.S.zd), u = KIT.seg(v, 0.55, 1.12); P.y += 12 * u; P.sy = 1 - 0.9 * u * u; P.o = afade(v, 1.02, 1.16); return P; },
    fx: function (c, v, z) {
      var a = abump(v, 0.3, 0.55, 1.12, 1.45), u = abump(v, 0.32, 0.54, 0.62, 1.12), i;
      c.globalCompositeOperation = "destination-over"; apool(c, ART + 11 * z, ARG + 1, 64 * z * a, Math.min(1, a * 2), 1); c.globalCompositeOperation = "source-over";
      if (u > 0.03) for (i = 0; i < 4; i++) { var x = ART + (-32 + i * 28) * z, d = i % 2 ? 1 : -1; stent(c, [x - d * 11, ARG + 4], [x - d * 4, ARG - (62 + 5 * i) * u * z], [x + d * 15, ARG + 6 - 24 * u * z], 8 * z, d); }
      if (v > 1.05) KIT.ring(c, v, 1.06, ART + 11 * z, ARG, 52 * z, "#8ff0d0", 0.36, 3); csplashAt(c, v, 1.04, ART + 11 * z, 40 * z, 16, 10);
    },
  },
};

ATK.faceless = {
  n: "hangs in the air with its head and arms dangling, while the light behind its robe grows. Eyes open in the dark all around its targets. Then the robe flies open for a moment and the tentacles strike", hit: 1.8, end: 3.2, lag: 0.1,
  grab: function (t) { var a = abump(t, 1, 1.35, 1.74, 1.8); return { x: Math.sin(t * 52) * 2.4 * a, r: Math.sin(t * 33) * 4 * a }; },
  at: function (t) {
    var a = akf(t, [0.15, 0, 0.8, 1, 2.3, 1, 2.95, 0]), u = akf(t, [1.68, 0, 1.8, 1.1, 1.9, 1, 2.35, 1, 2.75, 0]), w = Math.sin(t * 5) * a, g = akf(t, [0.3, 0, 1.6, 1, 2.8, 0]), T = -7 * a - 6 * w, L = alimp(t, 0.2, 1.7, 9, 6), J = alimp(t, 1.72, 3.2, -62, 8), H = alimp(t, 1.8, 3.2, -70, 8);
    return { k: arobe(u, 7 * Math.sin(t * 13) * u, 1, amask(4, 0.34 * u - 0.1 * a * (1 - u), {
      "k-glow": [0, 0, -7, 0, 0, 1 + 0.34 * g + 0.05 * Math.sin(t * 30) * g], "k-head": [13 * a * (1 - KIT.seg(t, 1.68, 1.8)) + alimp(t, 1.74, 3.1, -26, 8), 0, -30, 0, 3 * a - 6 * u], "k-al": [L + J, 18, -40], "k-ar": [-L + J * 0.8, 18, -40], "k-hl": [1.3 * L + H, 0, -2], "k-hr": [-1.3 * L + H * 0.8, 0, -2], "k-tl": [T, 20, -20, 0, 0, 1 + 0.12 * a + 0.12 * u], "k-tr": [T, 20, -20, 0, 0, 1 + 0.12 * a + 0.12 * u],
      "k-float": [0, 0, 0, 0, -9 * a + 1.6 * Math.sin(t * 6) * a], "k-shade": [0, 0, 42, 0, 0, 1 - 0.16 * a], "k-halo": [30 * a, 0, -50, 0, 0, 1 + 0.06 * a + 0.16 * u], "k-ft": [4 * w, 0, 30, 0, 0, 1, 1 + 0.1 * a] })) };
  },
  fx: function (c, t, S) {
    var d = abump(t, 0.6, 1.1, 2.2, 2.8), q = [ARA, ARG - 67 * S.z], i;
    /* it gets dark at the edges */
    if (d > 0) { var G = c.createRadialGradient(190, 80, 90, 190, 80, 290); G.addColorStop(0, "rgba(2,16,18,0)"); G.addColorStop(1, "rgba(2,16,18,.8)"); c.globalAlpha = d; c.fillStyle = G; c.fillRect(-90, -90, 560, 290); c.globalAlpha = 1; }
    arays(c, q[0], q[1], 40, 58 + 40 * KIT.seg(t, 1.8, 2.1), abump(t, 1.78, 1.82, 1.9, 2.2), t, 14); KIT.flash(c, t, 1.8, q[0], q[1], 66, "#8ff0d0", 0.3);
    S.xs.forEach(function (x, j) {
      var v = t - (S.ht[j] - 1.8), p = akf(v, [0.75, 0, 1.2, 1, 2.3, 1, 2.8, 0]), hit = KIT.ez(KIT.seg(v, 1.68, 1.8)), up = akf(v, [1.2, 0, 1.55, 1, 2.15, 1, 2.6, 0]), n = S.xs.length > 1, i, k;
      apool(c, x, ARG + 1, 58 * p, p);
      /* eyes in the air, all looking at the target */
      [[-44, -62, 13], [42, -76, 14], [-22, -104, 12], [16, -118, 16], [-50, -24, 9], [48, -36, 10]].forEach(function (e, i) { if (n && (i === 0 || i === 5)) return; var op = abump(v, 0.85 + i * 0.09, 0.97 + i * 0.09, 2.12, 2.3) * (v > 1.72 && v < 1.8 ? 0.12 : 0.9), X = x + e[0] * (n ? 0.62 : 1), Y = ARG + e[1]; if (op > 0.02) { c.globalAlpha = 0.75; eoval(c, X, Y, e[2] * 1.5, e[2] * 1.15, "#04100e"); c.globalAlpha = 1; beye(c, X, Y, e[2], op, X < x ? 0.7 : -0.7); } });
      if (up <= 0) return;
      for (i = 0; i < 5; i++) {
        var s = i % 2 ? 1 : -1, r = Math.floor(i / 2), bx = x + (i === 4 ? 6 : s * (22 + r * 14)), wv = Math.sin(v * 16 + i * 2) * 6 * (1 - hit), H = (112 - r * 24) * up, g = S.miss ? 25 : 4;
        stent(c, [bx, ARG + 3 - r * 2], [bx + s * (30 + 12 * hit), ARG - H * 0.75], [x + s * (26 + wv) * (1 - hit) + s * g * hit, ARG - H * (1 - hit) - (56 - r * 20) * up * hit], 11 - r * 1.6, s);
      }
      csplashAt(c, t, S.ht[j] - 0.5, x, 44, 18, 9);
      KIT.burst(c, t, S.ht[j], x, ARG - 42, ["#8ff0d0", "#0a2a20", "#d8fff4"], S.miss ? 8 : n ? 12 : 20, 62, 0.6, 5);
      if (!S.miss) { KIT.flash(c, t, S.ht[j], x, ARG - 44, 66, "#8ff0d0", 0.25); KIT.ring(c, t, S.ht[j], x, ARG, 72, "#8ff0d0", 0.5, 4); }
    });
  },
};

/* ---------- blocks ---------- */
DEFN.abherald = {
  n: "lifts its lantern, and a wall of dark water catches the blow", at: function (u) { return { r: -4 * u, k: { "k-ar": [-5 * u, 12, -4, 4 * u, -13 * u], "k-lamp": [0, 45, -32, 0, 0, 1 + 0.3 * u], "k-al": [-28 * u, -12, -4], "k-ey": [0, 5, -28.6, 0, 0, 1 + 0.4 * u] } }; },
  fx: function (c, u, t, h) { var x = ART - 48, H = 92 * u, i; if (u > 0.03) { c.globalAlpha = 0.88; [[13, BA.o], [10.5, "#1b5660"], [6, "#2f9c94"]].forEach(function (q) { c.strokeStyle = q[1]; c.lineWidth = q[0]; c.beginPath(); for (i = 0; i <= 8; i++) { var y = ARG + 1 - (H * i) / 8, w = Math.sin(i * 1.1 - t * 22) * 3 - Math.sin((i / 8) * 3.14) * 9; i ? c.lineTo(x + w, y) : c.moveTo(x + w, y); } c.stroke(); }); c.globalAlpha = 1; for (i = 0; i < 4; i++) eoval(c, x - 5 + i * 4, ARG - H - 2 + Math.sin(t * 28 + i * 2) * 2, 4.4, 4, i % 2 ? "#d8fff4" : "#8ff0d0"); } csplashAt(c, t, h, x, 40, 22, 11); KIT.ring(c, t, h, x, ARG - 44, 34, "#8ff0d0", 0.35, 3); },
};
DEFN.abvessel = {
  n: "pulls its mask together and crosses its tentacles in front of itself", at: function (u) { return { r: 5 * u, sy: 1 - 0.05 * u, k: amask(2, -0.42 * u, { "k-tr": [18 * u, 10, 0, -4 * u, 6 * u, 1 - 0.12 * u], "k-tl": [-14 * u, -10, 0], "k-gash": [0, 0, 12, 0, 0, 1, 1 - 0.45 * u], "k-top": [16 * u, 4, -44], "k-head": [7 * u, 0, -14, 0, 4 * u] }) }; },
  fx: function (c, u, t, h) { if (u > 0.03) [[4, -30, -46, -78, 1], [6, -24, -52, -22, -1], [2, -46, -40, -96, 1]].forEach(function (q, i) { var w = Math.sin(t * 40 + i) * 1.6; stent(c, [ART + q[0], ARG + q[1]], [ART - 66 * u, ARG - 50 + (i - 1) * 26], [ART + (q[2] + (i % 2 ? 18 : 4)) * u + w, ARG + q[1] + (q[3] - q[1]) * u], 9.5, q[4]); }); KIT.burst(c, t, h, ART - 46, ARG - 44, SEA, 9, 36, 0.45, 3.4); },
};
DEFN.abmanif = {
  n: "ducks behind its giant arm, and its light goes dim", at: function (u, t) { return { x: Math.sin(t * 50) * 1.2 * u, r: 5 * u, sy: 1 - 0.07 * u, k: amask(3, -0.4 * u, { "k-al": [-62 * u, -14, -40, 20 * u, 12 * u], "k-glow": [0, -3, -20, 0, 0, 1 - 0.1 * u, 1, 1 - 0.75 * u], "k-ar": [16 * u, 32, -17], "k-lamp": [-24 * u, 41, 18], "k-head": [12 * u, 24, -18, -4 * u, 6 * u], "k-tr": [22 * u, 14, -36], "k-tl": [-10 * u, -20, -36] }) }; },
  fx: function (c, u, t, h) { KIT.burst(c, t, h, ART - 46, ARG - 52, SLIME, 11, 40, 0.5, 3.8); KIT.ring(c, t, h, ART - 44, ARG - 54, 34, "#8ff0d0", 0.35, 3); },
};
DEFN.faceless = {
  n: "pulls its mask together, puts out its light and is not there: the blow goes through the dark, and small eyes watch it pass", away: 1, at: function (u, t) { return { x: Math.sin(t * 90) * 3 * u * (1 - u) * 4, o: 1 - 0.84 * u, k: amask(4, -0.5 * u, { "k-glow": [0, 0, -7, 0, 0, 1 - 0.3 * u, 1, 1 - KIT.seg(u, 0, 0.6)], "k-al": [-9 * u, 18, -40], "k-ar": [9 * u, 18, -40], "k-hl": [-14 * u, 0, -2], "k-hr": [14 * u, 0, -2], "k-head": [-12 * u, 0, -30], "k-halo": [0, 0, -50, 0, 0, 1 - 0.3 * u, 1, 1 - u], "k-float": [0, 0, 0, 0, -5 * u] }) }; },
  fx: function (c, u, t, h, z) { if (u <= 0.02) return; var y = ARG - 62 * z, i; [[1, 0.34], [0.8, 0.4], [0.58, 0.5]].forEach(function (q) { c.globalAlpha = q[1] * u; eoval(c, ART, y, 46 * z * q[0], 74 * z * q[0], "#04100e"); }); c.globalAlpha = 1; for (i = 0; i < 6; i++) beye(c, ART + [-28, 26, -8, 14, -22, 30][i] * z, y + [-34, -24, 6, -56, 36, 26][i] * z, (6 + (i % 3) * 2.4) * z, KIT.seg(u, 0.2 + i * 0.09, 0.45 + i * 0.09) * 0.9, 0.9 - 1.8 * KIT.seg(t, h - 0.06, h + 0.2)); },
};

/* ---------- deaths ---------- */
DIE.abherald = {
  n: "turns to water inside its robe, and its lantern falls and goes out",
  at: function (v) {
    var d = KIT.seg(v, 0.12, 0.55), e = d * d, k = KIT.seg(v, 0.05, 0.4);
    return { r: -7 * abump(v, 0, 0.1, 0.2, 0.5), o: afade(v, 0.82, 1), k: { "k-body": [0, 0, 42, 0, 0, 1, 1 + 0.42 * e, undefined, 1 - 0.86 * e], "k-head": [-16 * e, 0, -12, -4 * e, 44 * e, 1, 1 + 0.12 * e, undefined, 1 - 0.42 * KIT.seg(v, 0.4, 0.62)], "k-ey": [0, 5, -28.6, 0, 0, 1, 1, afade(v, 0.05, 0.25)], "k-bd": [0, 0, -15, 0, 0, 1 - 0.99 * KIT.seg(v, 0.12, 0.4)], "k-al": [30 * e, -12, -4, 0, 44 * e, 1, 1, afade(v, 0.3, 0.5)], "k-ar": [88 * k * k, 31, 42, 0, -3 * k], "k-lamp": [-40 * k, 45, -32, 0, 0, 1, 1, afade(v, 0.37, 0.42)], "k-sl": [0, 0, 0, 0, 0, 1, 1, afade(v, 0.14, 0.28)] } };
  },
  fx: function (c, v, z) { var p = KIT.ez(KIT.seg(v, 0.16, 0.62)); c.globalCompositeOperation = "destination-over"; apool(c, ART, ARG + 1, 56 * z * p, afade(v, 0.75, 1), 1); c.globalCompositeOperation = "source-over"; csplashAt(c, v, 0.12, ART, 46 * z, 22, 13); csplashAt(c, v, 0.4, ART, 54 * z, 13, 11); var x = ART - 92 * z; KIT.burst(c, v, 0.42, x, ARG - 14, ["#8ff5e0", "#1c4a55", "#d8fff4"], 9, 26, 0.45, 3.2); KIT.flash(c, v, 0.42, x, ARG - 14, 30, "#8ff5e0", 0.22); },
};
DIE.abvessel = {
  n: "bursts open: its tentacles slip away into the ground and the mask falls and breaks",
  at: function (v) {
    var b = KIT.seg(v, 0.05, 0.2), d = KIT.ez(KIT.seg(v, 0.22, 0.6)), k = [0, 0, 12, 0, 0, 1 + 0.35 * b, (1 + 0.9 * b) * (1 - 0.5 * d), afade(v, 0.42, 0.62)], q = Math.max(0.01, 1 - KIT.ez(KIT.seg(v, 0.12, 0.42)));
    return { r: -8 * abump(v, 0, 0.08, 0.2, 0.4), o: afade(v, 0.8, 0.98), k: { "k-gash": k, "k-tl": [40 * b, -10, 0, 0, 24 * b, q], "k-tr": [-40 * b, 10, 0, 0, 24 * b, q], "k-ft": [0, 0, 36, 0, 0, 1, q], "k-top": [30 * b, 4, -44, 0, 0, q], "k-hold": [0, 4, -13, 0, 0, q], "k-grip": [0, 4, -13, 0, 0, q], "k-body": [0, 0, 42, 0, 0, 1, 1 + 0.35 * d, undefined, 1 - 0.84 * d], "k-head": [-88 * KIT.seg(v, 0.14, 0.52), 0, -24, -20 * KIT.seg(v, 0.14, 0.52), 56 * KIT.seg(v, 0.14, 0.52) * KIT.seg(v, 0.14, 0.52), 1, 1, afade(v, 0.6, 0.78)] } };
  },
  fx: function (c, v, z) {
    var p = KIT.ez(KIT.seg(v, 0.1, 0.5)), i; c.globalCompositeOperation = "destination-over"; apool(c, ART, ARG + 1, 54 * z * p, afade(v, 0.75, 1), 1); c.globalCompositeOperation = "source-over";
    KIT.burst(c, v, 0.05, ART, ARG - 34 * z, SEA, 16, 58, 0.5, 4.4); KIT.flash(c, v, 0.04, ART, ARG - 34 * z, 48, "#8ff0d0", 0.22);
    for (i = 0; i < 4; i++) { var u = abump(v, 0.12 + i * 0.05, 0.3 + i * 0.05, 0.42 + i * 0.04, 0.82), s = i % 2 ? 1 : -1; if (u > 0.03) stent(c, [ART + s * (12 + i * 9), ARG + 2], [ART + s * (30 + i * 11), ARG - 40 * u], [ART + s * (22 + i * 9 + 16 * u), ARG + 6 - 46 * u + Math.sin(v * 26 + i) * 3], 8 * z, s); }
    KIT.burst(c, v, 0.6, ART + 28 * z, ARG - 6, BONE, 9, 30, 0.4, 4);
  },
};
DIE.abmanif = {
  n: "loses its giant arm, its light flickers out, the mask falls apart, and what is left melts into the ground", t: 1.6,
  at: function (v) {
    var k = KIT.ez(KIT.seg(v, 0.3, 0.62)), m = KIT.ez(KIT.seg(v, 0.7, 1.35)), f = KIT.seg(v, 0.1, 0.5), q = Math.max(0.01, 1 - KIT.seg(v, 0.2, 0.45)), fl = v < 0.12 || (v > 0.2 && v < 0.27) || (v > 0.36 && v < 0.42) ? 1 : 0.25, d = function (i) { var w = KIT.seg(v, 0.32 + i * 0.09, 0.62 + i * 0.09); return w * w; };
    return { r: -9 * abump(v, 0, 0.1, 0.25, 0.55) + 7 * k, sy: 1 - 0.13 * k - 0.8 * m, sx: 1 + 0.5 * m, o: afade(v, 1.3, 1.5), k: { "k-al": [58 * f, -14, -40, -16 * f, 40 * f * f, 1, 1, afade(v, 0.55, 0.8)], "k-glow": [0, -3, -20, 0, 0, 1 - 0.2 * k, 1, fl * afade(v, 0.42, 0.6)], "k-ar": [14 * k, 32, -17, 0, 6 * k], "k-lamp": [-30 * k, 41, 18, 0, 0, 1, 1, afade(v, 0.5, 0.7)], "k-head": [16 * k, 24, -18, 2 * k, 8 * k], "k-tl": [-36 * k, -20, -36, 0, 0, 1 - 0.4 * k], "k-tr": [40 * k, 14, -36, 0, 0, 1 - 0.4 * k], "k-hold": [0, 3, -12, 0, 0, q], "k-grip": [0, 3, -12, 0, 0, q], "k-ey": [0, 0, -30, 0, 0, 1, 1, afade(v, 0.4, 0.6)], "k-p2": [90 * d(0), 18, -23, 8 * d(0), 78 * d(0)], "k-p5": [-70 * d(1), -9, 4, -6 * d(1), 52 * d(1)], "k-p4": [60 * d(2), 12, -3, 12 * d(2), 58 * d(2)] } };
  },
  fx: function (c, v, z) {
    var p = KIT.ez(KIT.seg(v, 0.55, 1.3)), i, u; c.globalCompositeOperation = "destination-over"; if (p > 0) { c.globalAlpha = afade(v, 1.3, 1.6); eoval(c, ART, ARG + 1, 70 * z * p, 13 * z * p, "#235048"); eoval(c, ART, ARG + 1, 70 * z * p + 3, 13 * z * p + 3, BA.o); c.globalAlpha = 1; } c.globalCompositeOperation = "source-over";
    KIT.burst(c, v, 0.08, ART + 20 * z, ARG - 66 * z, SLIME, 12, 44, 0.5, 4.4); KIT.burst(c, v, 0.44, ART + 40 * z, ARG - 8, SLIME, 8, 28, 0.4, 3.6);
    for (i = 0; i < 12; i++) { u = KIT.seg(v, 0.6 + i * 0.05, 1 + i * 0.05); if (u > 0 && u < 1) eoval(c, ART + (KIT.rnd(i) - 0.5) * 70 * z, ARG - (30 + 60 * KIT.rnd(i + 3)) * z * (1 - u * u), 3.6, 6.4, i % 2 ? "#4f9484" : "#235048"); }
    for (i = 0; i < 6; i++) { u = KIT.seg(v, 1 + i * 0.07, 1.22 + i * 0.07); if (u > 0 && u < 1) { c.globalAlpha = 1 - u * u; eoval(c, ART + (KIT.rnd(i + 7) - 0.5) * 96 * z, ARG - 2 - 5 * u, 7 * u, 6 * u, "#8ff0d0", 2); } } c.globalAlpha = 1;
  },
};
/* something limp that got a jolt at t0: swings out by a, back, and is still at t1 */
function alimp(t, t0, t1, a, w) { var u = t - t0; return u <= 0 || t >= t1 ? 0 : a * Math.sin(u * (w || 9)) * Math.exp(-2.2 * u) * (1 - KIT.seg(t, t1 - 0.4, t1)); }
/* the whole figure at size s, held at the eye */
function ainto(s, k) { return { y: -58 * (1 - s), sx: s, sy: s, k: k }; }
/* where each piece of the mask lands, in the head's own units: [piece, start, sideways, turn] */
var MFALL = [[1, 0.42, -19, -160], [6, 0.56, 16, 130], [3, 0.7, -8, -95], [2, 0.84, 24, 170], [7, 0.98, -13, 100], [4, 1.1, 5, -120], [5, 1.24, 2, 8]];
DIE.faceless = {
  n: "drops out of the air and goes dark. The pieces of its mask drop one by one, and the robe sinks down with nothing in it. The eye looks out of the heap once more and is gone", t: 2.5,
  at: function (v) {
    var j = Math.sin(v * 74) * abump(v, 0, 0.08, 0.3, 0.7), dr = Math.pow(KIT.seg(v, 0.18, 0.42), 2), d = KIT.seg(v, 0.75, 1.42), e = d * d, q = Math.max(0.01, 1 - KIT.ez(KIT.seg(v, 0.3, 0.7))), sq = [0, 0, 42, 0, 0, 1, 1 + 0.22 * e, undefined, 1 - 0.86 * e], fl = v < 0.1 || (v > 0.18 && v < 0.26) || (v > 0.34 && v < 0.4) ? 1 : 0.3, end = afade(v, 2.1, 2.4), k = {
      "k-cl": sq, "k-cr": sq, "k-in": sq, "k-float": [0, 0, 0, 0, 13 * dr - 3 * Math.sin(3.14 * KIT.seg(v, 0.42, 0.56))], "k-shade": [0, 0, 42, 0, 0, 1 + 0.2 * dr], "k-ft": [0, 0, 32, 0, 0, 1, 1 + 0.2 * dr, afade(v, 0.7, 1), 1 - 0.6 * dr], "k-deco": [0, 0, 0, 0, 0, 1, 1, afade(v, 0.1, 0.35)], "k-glow": [0, 0, -7, 0, 0, 1 - 0.2 * KIT.seg(v, 0, 0.5), 1, fl * afade(v, 0.4, 0.62)],
      "k-tl": [34 * (1 - q), 20, -20, 0, 0, q], "k-tr": [34 * (1 - q), 20, -20, 0, 0, q], "k-hold": [0, 0, -14, 0, 0, q, 1, q > 0.02 ? 1 : 0], "k-grip": [0, 0, -14, 0, 0, q, 1, q > 0.02 ? 1 : 0], "k-ey": [0, 0, -28, 0, 0, 1, 1, afade(v, 0.62, 0.84)],
      "k-hood": [0, 0, -5, 0, 62 * e, 1, 1 + 0.25 * e, undefined, 1 - 0.8 * e], "k-halo": [26 * v, 0, -50, 0, 10 * d, 1 + 0.25 * KIT.seg(v, 0.2, 0.7), 1, afade(v, 0.2, 0.7)] };
    k["k-al"] = [-3 * d + alimp(v, 0.4, 1.4, 16, 11), 18, -40, 0, 50 * e, 1, 1, afade(v, 1.05, 1.35)]; k["k-ar"] = [alimp(v, 0.4, 1.4, -14, 11), 18, -40, 0, 50 * e, 1, 1, afade(v, 1.05, 1.35)]; k["k-hl"] = k["k-hr"] = [60 * dr * d, 0, -2];
    MFALL.forEach(function (m, i) { var M = MASKP[4].p[m[0]], w = KIT.seg(v, m[1], m[1] + 0.34), H = (i < 4 ? 70 : 63) - M[1]; k["k-p" + m[0]] = [m[3] * w, M[0], M[1], (m[2] - M[0]) * w, H * w * w - 7 * Math.sin(3.14 * KIT.seg(v, m[1] + 0.34, m[1] + 0.52))]; });
    return { x: 2 * j, y: 16 * KIT.seg(v, 2.05, 2.45), o: end, k: k };
  },
  fx: function (c, v, z) {
    var x = ART, p = KIT.ez(KIT.seg(v, 1.9, 2.2)), op = akf(v, [1.62, 0, 1.76, 0.75, 1.98, 0.75, 2.08, 0]);
    c.globalCompositeOperation = "destination-over"; apool(c, x, ARG + 1, 62 * z * p, afade(v, 2.25, 2.5), 1); c.globalCompositeOperation = "source-over";
    apuff(c, v, 0.42, x, ARG, 10, 44 * z, DUST, 0.45); apuff(c, v, 1.36, x, ARG, 13, 54 * z, "#22594a", 0.55); KIT.ring(c, v, 1.4, x, ARG, 64 * z, "#8ff0d0", 0.45, 4);
    MFALL.forEach(function (m) { KIT.burst(c, v, m[1] + 0.34, x - m[2] * z * 0.95, ARG - 6 * z, BONE, 4, 13 * z, 0.3, 2.4); });
    /* one last look out of the heap */
    if (op > 0.02) { KIT.flash(c, 0.35, 0, x, ARG - 13 * z, 34 * z * op, "#8ff0d0", 1); beye(c, x, ARG - 13 * z, 19 * z, op, 0.9 * Math.sin((v - 1.76) * 17)); }
    csplashAt(c, v, 2.1, x, 46 * z, 16, 11);
  },
};

/* ---------- moves ---------- */
MOVE.abherald = {
  n: "glides over a thin film of dark water, its lantern in front",
  at: function (m) { var s = Math.sin(m.t * 13) * m.g; return { y: -4 * m.h + 1.5 * s, r: 7 * m.g - 6 * m.b, k: { "k-ar": [5 * m.g + 2 * s, 12, -4, 0, -5 * m.g], "k-lamp": [22 * m.g + 9 * s - 26 * m.b, 45, -32], "k-bd": [16 * m.g + 7 * s, 0, -15], "k-al": [16 * m.g, -12, -4], "k-body": [0, 0, 42, 0, 0, 1, 1 + 0.08 * m.g] } }; },
  fx: function (c, m, at) { mvTrail(c, m, at, 0.045, 0.7, function (u, i) { c.globalAlpha = 0.6 * (1 - u); eoval(c, 0, 1, 34 * (1 - 0.35 * u), 7 * (1 - 0.35 * u), "#1b5660"); if (i % 2) mvPuff(c, u, (KIT.rnd(i) - 0.5) * 50, 1, 5, "#8ff0d0", 0.5); }); mvStop(c, m, 9, 40, "#8ff0d0"); },
};
MOVE.abvessel = {
  n: "is dragged along by its own tentacles, and the body only follows",
  at: function (m) { var s = Math.sin(m.t * 17), p = Math.max(0, s) * m.g; return { x: -5 * p, y: -7 * p, r: -11 * m.g + 6 * p + 8 * m.b, sx: 1 + 0.07 * p, k: { "k-tr": [18 * m.g + 34 * s * m.g, 10, 0, 6 * m.g, 0, 1 + 0.14 * m.g], "k-tl": [-20 * m.g - 26 * s * m.g, -10, 0], "k-ft": [0, 0, 36, 5 * s * m.g, 0, 1, 1 + 0.25 * p], "k-head": [-13 * m.g + 10 * s * m.g, 0, -14], "k-top": [-18 * m.g + 14 * s * m.g, 4, -44] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.06, 0.65, function (u, i) { c.globalAlpha = 0.55 * (1 - u); eoval(c, (i % 2 ? 9 : -9), 1, 13 * (1 - 0.3 * u), 4 * (1 - 0.3 * u), "#1d4f4c"); if (i % 3 === 0) mvPuff(c, u, 0, 0, 7, DUST, 0.5); });
    if (m.g > 0.05) { c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z * (m.f < 0 ? -1 : 1), m.z); for (var i = 0; i < 2; i++) { var s = Math.sin(m.t * 17 + i * 3.14), e = 62 + 20 * s; stent(c, [6, -26], [42 + 12 * s, -58 - 20 * Math.max(0, -s)], [e * m.g, -14 * Math.max(0, -s) + 2], 7.5, 1); } c.restore(); }
    mvStop(c, m, 9, 36, DUST);
  },
};
MOVE.abmanif = {
  n: "is carried by its tentacles like a spider by its legs, while its giant arm and its human leg only dangle",
  at: function (m) { var s = Math.sin(m.t * 15), g = m.g; return { y: (-25 + 2.6 * s) * m.h, r: 7 * g + 2.4 * Math.sin(m.t * 7.5) * g - 6 * m.b, sy: 1 - 0.07 * m.b, k: { "k-al": [17 * g + 6 * Math.sin(m.t * 7.5) * g - 10 * m.b, -14, -40], "k-ll": [0, -4, 30, 0, 0, Math.max(0.01, 1 - m.h)], "k-lr": [24 * g + 10 * Math.sin(m.t * 7.5 + 1) * g, 20, 22], "k-ar": [12 * g - 5 * s * g, 32, -17], "k-lamp": [15 * g + 11 * s * g - 16 * m.b, 41, 18], "k-head": [5 * g - 4 * s * g, 24, -18], "k-tl": [-10 * g + 5 * s * g, -20, -36], "k-tr": [-7 * g - 5 * s * g, 14, -36] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.07, 0.85, function (u, i) { c.globalAlpha = 0.65 * (1 - u * u); eoval(c, [-34, 40, -8, 26, -46][i % 5], [2, -3, 5, 3, -2][i % 5], 6.4, 2.6, "#17403a"); if (i % 3 === 0) mvPuff(c, u, [-34, 40, -8][i % 3], 0, 6, DUST, 0.45); });
    /* six legs: three on each side, two always stand while one steps */
    var h = m.h, i; if (h > 0.02) {
      c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z * (m.f < 0 ? -1 : 1), m.z); var by = -46 - 25 * h;
      for (i = 0; i < 6; i++) { var d = i < 3 ? -1 : 1, j = i % 3, w = m.t * 15 + j * 2.1 + (d > 0 ? 1.05 : 0), up = Math.max(0, Math.sin(w)) * m.g, x = d * (38 + j * 19) + 14 * Math.cos(w) * m.g; stent(c, [d * 10, by + j * 7], [d * (40 + j * 18), by - 42 + j * 15 - 9 * up], [x * h + d * 10 * (1 - h), (by + 30) * (1 - h) + (3 - 16 * up) * h - j * 3], 8.6, d); }
      c.restore();
    }
    mvStop(c, m, 11, 54, "#4f9484");
  },
};

MOVE.faceless = {
  n: "rises a little higher and drifts through the air, its tentacles trailing behind. Eyes open on the ground where its shadow passed and look after it",
  at: function (m) { var s = Math.sin(m.t * 6), T = Math.sin(m.t * 6 - 1), f = 6 * m.g + 2 * T * m.g; return { r: 7 * m.g - 4 * m.b, k: { "k-float": [0, 0, 0, 0, (-11 + 2.6 * s) * m.h], "k-shade": [0, 0, 42, 0, 0, 1 - 0.18 * m.h], "k-cl": [f, 27, -41], "k-cr": [-0.4 * f, 27, -41], "k-ft": [20 * m.g + 7 * T * m.g - 9 * m.b, 0, 28, 0, 0, 1, 1, undefined, 1 + 0.12 * m.g], "k-tl": [-12 * m.g + 5 * T * m.g, 20, -20], "k-tr": [18 * m.g + 5 * T * m.g, 20, -20], "k-al": [-15 * m.g + 4 * T * m.g + 12 * m.b, 18, -40], "k-ar": [17 * m.g - 4 * T * m.g - 12 * m.b, 18, -40], "k-hl": [-20 * m.g + 9 * s * m.g + 14 * m.b, 0, -2], "k-hr": [20 * m.g - 9 * s * m.g - 14 * m.b, 0, -2], "k-head": [-9 * m.g + 5 * T * m.g + 9 * m.b, 0, -30, 0, 3 * m.b], "k-halo": [0, 0, -50, -5 * m.g, 0], "k-glow": [0, 0, -7, 0, 0, 1 + 0.1 * m.h] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.17, 1.05, function (u, i) { var y = i % 2 ? 9 : -7; c.globalAlpha = 0.6 * (1 - u); eoval(c, 0, y, 15, 6.4, "#04100e"); c.globalAlpha = 1; beye(c, 0, y, 10, abump(u, 0.06, 0.24, 0.66, 0.92) * 0.85, m.f < 0 ? -0.9 : 0.9); });
    mvStop(c, m, 6, 50, "#2f7f68");
  },
};

/* ---------- arrivals ---------- */
COME.abherald = {
  n: "rises out of a dark puddle and lights its lantern", t: 1, clip: 1,
  at: function (t) { var u = KIT.ez(KIT.seg(t, 0.1, 0.62)); return { y: 118 * (1 - u) - 5 * abump(t, 0.55, 0.64, 0.66, 0.8), r: 5 * Math.sin(t * 15) * (1 - u), k: { "k-lamp": [22 * Math.sin(t * 19) * (1 - KIT.seg(t, 0.5, 0.98)), 45, -32, 0, 0, 1 + 0.5 * abump(t, 0.66, 0.74, 0.78, 0.96)], "k-ar": [0, 12, -4, 0, -10 * abump(t, 0.58, 0.7, 0.78, 0.96)], "k-ey": [0, 5, -28.6, 0, 0, akf(t, [0.6, 0.01, 0.72, 1.6, 0.88, 1])] } }; },
  bk: function (c, t) { var a = abump(t, 0, 0.16, 0.66, 1); apool(c, 6, 0, 58 * a, Math.min(1, a * 2)); if (a > 0) for (var i = 0; i < 3; i++) { var u = (t * 1.9 + i / 3) % 1; c.globalAlpha = (1 - u) * a; eoval(c, 6, 0, 26 + 40 * u, 5 + 9 * u, "#8ff0d0", 2); } c.globalAlpha = 1; },
  fx: function (c, t) { csplash(c, t, 0.14, 0, 44, 20, 12); csplash(c, t, 0.4, 4, 50, 13, 10); KIT.flash(c, t, 0.68, 45, -59, 44, "#8ff0d0", 0.28); KIT.ring(c, t, 0.68, 45, -59, 34, "#d8fff4", 0.3, 3); KIT.ring(c, t, 0.62, 0, 0, 56, "#8ff0d0", 0.35, 4); },
};
COME.abvessel = {
  n: "is an empty robe that drops from the sky, until something inside it tears it open", t: 1,
  at: function (t) { var u = KIT.seg(t, 0, 0.3), f = 1 - u * u, sq = abump(t, 0.28, 0.35, 0.37, 0.52), j = Math.sin(t * 80) * 2.4 * abump(t, 0.38, 0.44, 0.54, 0.6); return { x: j, y: -150 * f, r: 14 * f, sx: 1 + 0.2 * sq, sy: 1 - 0.24 * sq, o: KIT.seg(t, 0, 0.06), k: { "k-gash": [0, 0, 12, 0, 0, 1, akf(t, [0.5, 0.01, 0.6, 1.5, 0.78, 1]), t > 0.5 ? 1 : 0], "k-tl": cpop(t, 0.55, 0.3, -10, 0, 50), "k-tr": cpop(t, 0.6, 0.3, 10, 0, -50), "k-top": cpop(t, 0.7, 0.26, 4, -44, 30), "k-ft": cpop(t, 0.62, 0.26, 0, 36), "k-head": [16 * abump(t, 0.3, 0.4, 0.5, 0.66), 0, -14, 0, 5 * abump(t, 0.3, 0.4, 0.5, 0.66)] } }; },
  bk: function (c, t) { apool(c, 0, 1, 50 * KIT.seg(t, 0.54, 0.7), 1 - KIT.seg(t, 0.75, 1)); },
  fx: function (c, t) { cdust(c, t, 0.29, 0, 0, 10, 46, 0.45); KIT.flash(c, t, 0.53, 0, -30, 48, "#8ff0d0", 0.24); KIT.burst(c, t, 0.54, 0, -32, SEA, 15, 58, 0.45, 4.4); KIT.ring(c, t, 0.54, 0, 0, 58, "#8ff0d0", 0.4, 4); },
};
COME.abmanif = {
  n: "boils up out of a pool of flesh, pushes out its limbs one by one, catches the pieces of its mask, and its eye lights up behind the robe", t: 2, clip: 1,
  at: function (t) { var w = Math.sin(t * 19) * abump(t, 0.2, 0.4, 1, 1.3), e = abump(t, 1.44, 1.56, 1.6, 1.86); return { y: akf(t, [0.15, 130, 0.42, 84, 0.52, 92, 0.78, 38, 0.88, 46, 1.12, 0]), r: 5 * w - 4 * e, sx: 1 + 0.08 * w, sy: 1 - 0.07 * w, k: amask(3, 0.9 * (1 - KIT.ez(KIT.seg(t, 1.35, 1.75))), { "k-head": cpop(t, 0.96, 0.32, 24, -18, 60), "k-ar": cpop(t, 1.04, 0.34, 32, -17, -70), "k-al": cpop(t, 1.12, 0.36, -14, -40, 80), "k-tl": cpop(t, 1.22, 0.32, -20, -36, 50), "k-tr": cpop(t, 1.28, 0.32, 14, -36, -50), "k-glow": [0, -3, -20, 0, 0, Math.max(0.01, akf(t, [1.42, 0.2, 1.56, 1.35, 1.86, 1])), 1, KIT.seg(t, 1.42, 1.54)] }) }; },
  bk: function (c, t) { var a = abump(t, 0, 0.3, 1.35, 1.95), i; if (a <= 0) return; eoval(c, 0, 1, 72 * a + 3, 15 * a + 3, BA.o); eoval(c, 0, 1, 72 * a, 15 * a, "#235048"); eoval(c, -4, 0, 52 * a, 9 * a, "#173a35"); for (i = 0; i < 7; i++) { var u = (t * 2.3 + KIT.rnd(i)) % 1; c.globalAlpha = a * (1 - u * u); eoval(c, (KIT.rnd(i + 3) - 0.5) * 104 * a, -3 * u, 9 * u, 8 * u, "#8ff0d0", 2.2); } c.globalAlpha = 1; },
  fx: function (c, t) { [0.3, 0.68, 1.02].forEach(function (q, i) { c.save(); c.translate(0, -12); KIT.burst(c, t, q, (i - 1) * 16, 0, SLIME, 10, 50, 0.5, 5); c.restore(); }); KIT.flash(c, t, 1.52, 0, -61, 74, "#8ff0d0", 0.3); arays(c, 0, -61, 30, 50 + 42 * KIT.seg(t, 1.5, 1.8), abump(t, 1.48, 1.56, 1.62, 1.86), t, 13); KIT.ring(c, t, 1.52, 0, 0, 84, "#8ff0d0", 0.42, 5); },
};
COME.faceless = {
  n: "opens as a great eye in the air. The rest of it unfolds out of the pupil, and the robe closes over it", t: 2.5,
  at: function (t) {
    var s = akf(t, [1, 0.04, 1.42, 1.07, 1.58, 1]), u = 1 - KIT.ez(KIT.seg(t, 1.8, 2.12)), b = 1 - KIT.ez(KIT.seg(t, 1.46, 2.1)), h = cpop(t, 1.95, 0.36, 0, -50, -120);
    var P = ainto(s, arobe(u, 8 * Math.sin(t * 12) * u, 1, amask(4, 0.8 * (1 - KIT.ez(KIT.seg(t, 1.6, 2.2))), { "k-al": [-34 * b + alimp(t, 1.5, 2.5, 26, 10), 18, -40], "k-ar": [-26 * b + alimp(t, 1.54, 2.5, 22, 10), 18, -40], "k-hl": [-30 * b + alimp(t, 1.6, 2.5, 34, 10), 0, -2], "k-hr": [-30 * b + alimp(t, 1.62, 2.5, 34, 10), 0, -2], "k-tl": cpop(t, 1.5, 0.42, 20, -20, 50), "k-tr": cpop(t, 1.5, 0.42, 20, -20, 50), "k-halo": h, "k-shade": [0, 0, 42, 0, 0, 1, 1, KIT.seg(t, 1.5, 1.9)], "k-ft": cpop(t, 1.62, 0.4, 0, 30), "k-head": [16 * b, 0, -30, 0, 8 * b], "k-glow": [0, 0, -7, 0, 0, 1 + 0.4 * abump(t, 2.02, 2.14, 2.18, 2.42)] })));
    P.o = t > 1.02 ? 1 : 0; return P;
  },
  bk: function (c, t) {
    var W = akf(t, [0, 0, 0.32, 92, 1.1, 96, 1.5, 0]), op = akf(t, [0.32, 0.02, 0.62, 1, 0.78, 1, 0.83, 0.06, 0.9, 1, 1.5, 1]), y = -58, i, a; if (W < 1) return;
    a = abump(t, 0.1, 0.5, 1.15, 1.6); c.save(); c.translate(0, y); c.fillStyle = "#04100e"; c.globalAlpha = 0.9; c.beginPath(); for (i = 0; i < 28; i++) { var r = (i % 2 ? 0.74 : 1.04 + 0.1 * Math.sin(t * 9 + i)) * W * (0.35 + 0.65 * a), q = (i / 28) * 6.283; c.lineTo(Math.cos(q) * r * 1.12, Math.sin(q) * r * (0.12 + 0.62 * Math.max(op, 0.1))); } c.closePath(); c.fill(); c.globalAlpha = 1; c.restore();
    if (op < 0.05) KIT.trail(c, [[-W, y], [W, y]], "#8ff0d0", 4); else beye(c, 0, y, W * 0.8, op * 0.95, t < 0.78 ? 0.75 * Math.sin((t - 0.55) * 17) : 0);
    arays(c, 0, y, W * 0.4, W * 0.62, abump(t, 0.55, 0.7, 1, 1.2) * 0.8, t * 2, 16);
  },
  fx: function (c, t, col) { KIT.ring(c, t, 0.9, 0, -58, 110, "#8ff0d0", 0.45, 5); KIT.flash(c, t, 1.4, 0, -58, 90, "#8ff0d0", 0.32); KIT.burst(c, t, 1.42, 0, -58, ["#8ff0d0", "#0a2a20", "#d8fff4"], 18, 98, 0.6, 5); KIT.ring(c, t, 1.56, 0, 0, 84, "#8ff0d0", 0.45, 6); KIT.ring(c, t, 2.22, 0, 0, 72, col, 0.26, 5); arays(c, 0, -58, 34, 62, abump(t, 2.2, 2.26, 2.3, 2.46), t, 14); },
};
