/* ===== Castles, capitals and the Citadel: attack, block, being taken, being built, the capital that grows =====
   Same tables as attack-art.js and come-art.js. The attack is the same for every style; what flies about while they are built is the style's own.
   DIE[id].nw = {id: what stands there afterwards, at(v)}: the castle in the colour of the new owner, drawn over the old one. */
/* rx = how wide its ring is, wd = how much earlier an attacker stops */
[["castle", "Castle", 58, 10], ["cap1", "Small capital", 84, 12], ["cap2", "Big capital", 92, 24], ["cap3", "Grand capital", 104, 38]].forEach(function (a) { UNITART[a[0]] = { n: a[1], ct: 1, rx: a[2], wd: a[3], mk: function (col) { return castleArt(a[0], CASTLE.s, col); } }; });
UNITART.citadel = { n: "The Citadel", e: 1, ct: 1, rx: 74, wd: 28, mk: function (col) { return castleArt("citadel", CASTLE.s, col); } };
var CNEU = "#a39c8d";
/* paths of the bits, made once */
var CBP = {};
function castBit(c, d, f) { var p = CBP[d] || (CBP[d] = new Path2D(d)); c.fillStyle = f; c.fill(p); c.lineWidth = 1.5; c.strokeStyle = BA.o; c.stroke(p); }
/* pieces of the style that fly to all sides: bones, ice, sparks and bolts, glass, coins */
function castBits(c, t, t0, x, y, n, sp, dur) {
  var s = CASTLE.s, B = CSTY[s].bit;
  if (s === "forge") KIT.burst(c, t, t0, x, y, FIRE, n + 4, sp * 0.8, dur * 0.7, 3.4);
  if (s === "mist") apuff(c, t, t0, x, y, 6, 30, "#b48ad0", dur * 0.9);
  if (s === "frost") KIT.burst(c, t, t0, x, y, ["#8ff0d0", "#dff6ff"], n, sp * 0.8, dur * 0.8, 3.4);
  if (s === "dead") KIT.burst(c, t, t0, x, y, ["#9dff8a", "#3f8c3a"], n, sp * 0.6, dur, 3);
  if (CSTY[s].burn) KIT.burst(c, t, t0, x, y, FIRE, n + 4, sp * 0.8, dur * 0.8, 3.6);
  if (CSTY[s].smoke) apuff(c, t, t0, x, y, 7, 32, CSTY[s].smoke, dur);
  if (CSTY[s].fly) return bbits(c, t, t0, x, y, n, sp, dur, function (i) { CSTY[s].fly(c, i, castBit); });
  bbits(c, t, t0, x, y, n, sp, dur, function (i) {
    if (s === "dead") { eline(c, [[-5, 0], [5, 0]], B[0], 3); [-6, 6].forEach(function (q) { eoval(c, q, -1.4, 1.9, 1.9, B[0]); eoval(c, q, 1.4, 1.9, 1.9, B[0]); }); }
    else if (s === "gold") bflat(c, 5.2);
    else if (s === "mist") bshard(c, 5.4, i);
    else if (s === "frost") { c.beginPath(); c.moveTo(-3, 5); c.lineTo(0, -8); c.lineTo(4, 4); c.closePath(); c.fillStyle = B[i % 3]; c.fill(); c.lineWidth = 1.5; c.strokeStyle = BA.o; c.stroke(); }
    else { eoval(c, 0, 0, 4, 4, BA.o); eoval(c, 0, 0, 2.7, 2.7, B[i % 2]); }
  });
}
/* the windows of its towers and the top of its wall, in units of the figure */
function castSpots(id) { var L = castleArt.lay[id]; return L.t.map(function (a) { return [a[2], a[3] - a[5] * 0.55]; }).concat([[0, L.k[1] - L.k[3] * 0.6]]); }

["castle", "cap1", "cap2", "cap3"].forEach(function (id, lv) {
  var T = castSpots(id), L = castleArt.lay[id], top = 42 - L.h, X = L.w / 2 - 8;
  ATK[id] = {
    n: "sends arrows from its towers and hurls a stone from its wall", hit: 1.5, pre: [0.92, 1.12],
    at: function (t) {
      var k = {}, q = abump(t, 0.98, 1.05, 1.07, 1.24);
      L.t.forEach(function (a, i) { k[a[0]] = [0, 0, 0, 0, -3 * abump(t, 0.2 + i * 0.06, 0.32 + i * 0.06, 0.38 + i * 0.06, 0.54 + i * 0.06)]; });
      k["k-tm"] = [0, 0, 0, 0, -4 * abump(t, 0.24, 0.38, 0.46, 0.62)]; k["k-fl"] = [-7 * q, 0, 42 - L.h - L.k[3]];
      return { x: -4 * q, r: -0.8 * q, k: k };
    },
    fx: function (c, t, S) {
      var i, u, p, q, n = 11 + lv * 3, z = S.z, P = this.at(t);
      for (i = 0; i < n; i++) {
        var w = i % T.length, t0 = 0.34 + (i / n) * 0.62, t1 = t0 + 0.56, a = apt({}, "", T[w][0] + 6, T[w][1]), x1 = S.x + (KIT.rnd(i) - 0.5) * 46, y1 = S.miss ? S.y - 30 + KIT.rnd(i + 9) * 56 : ARG - 6 - KIT.rnd(i + 9) * 60;
        u = KIT.seg(t, t0, t1);
        if (u > 0 && u < 1) { p = KIT.arcPos(u, a[0], a[1], x1, y1, 50); q = KIT.arcPos(Math.min(1, u + 0.03), a[0], a[1], x1, y1, 50); earrow(c, p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0])); }
        else if (t >= t1 && t < t1 + 0.55) { if (S.miss) earrow(c, x1 - (t - t1) * 70, y1 + (t - t1) * (t - t1) * 260, 2 + (t - t1) * 9, afade(t, t1 + 0.2, t1 + 0.5)); else earrow(c, x1, y1, 0.75, afade(t, t1 + 0.3, t1 + 0.55)); }
      }
      /* the catapult on the wall: comes up, throws, goes down again */
      var up = abump(t, 0.36, 0.58, 1.5, 1.75), g = akf(t, [0.56, -48, 0.94, -66, 1.04, 30, 1.14, 20, 1.5, 20]) * 0.01745, m = apt(P, "", X, top - 6), Z = z, s, hx = m[0] + Math.sin(g) * 30 * Z, hy = m[1] - Math.cos(g) * 30 * Z * up;
      if (up > 0) { c.save(); c.beginPath(); c.rect(m[0] - 60 * Z, m[1] - 90 * Z, 120 * Z, (90 + 8) * Z); c.clip(); s = (1 - up) * 30 * Z; KIT.trail(c, [[m[0], m[1] + s], [hx, hy + s]], BA.o, 8 * Z); KIT.trail(c, [[m[0], m[1] + s], [hx, hy + s]], "#a4703f", 4 * Z); KIT.trail(c, [[m[0] - 8 * Z, m[1] + 6 * Z + s], [m[0], m[1] - 4 * Z + s], [m[0] + 8 * Z, m[1] + 6 * Z + s]], BA.o, 7 * Z); KIT.trail(c, [[m[0] - 8 * Z, m[1] + 6 * Z + s], [m[0], m[1] - 4 * Z + s], [m[0] + 8 * Z, m[1] + 6 * Z + s]], "#74492a", 3.4 * Z); if (t < 1.02) astone(c, hx, hy + s, 9 * Z, 0); c.restore(); }
      u = KIT.seg(t, 1.02, 1.5); var tx = S.miss ? S.x : S.x + 4, ty = S.miss ? S.y - 8 : S.y - 4;
      if (u > 0 && u < 1) { p = KIT.arcPos(u, m[0] + 14 * Z, m[1] - 28 * Z, tx, ty, 56); astone(c, p[0], p[1], 9 * Z, u * 7); }
      if (S.miss) { p = KIT.seg(t, 1.5, 2); if (p > 0 && p < 1) { c.globalAlpha = 1 - p * p; astone(c, tx - 46 * p, ty - Math.sin(p * 3.14) * 24 + (ARG - 8 - ty) * p * p, 9 * Z, -p * 6); c.globalAlpha = 1; } KIT.spark(c, t, 1.49, tx, ty, 9, "#fff"); }
      else { KIT.burst(c, t, 1.5, tx, ty, ["#a79f8c", "#6a6558", "#d8d0bc"], 16, 66, 0.6, 5); KIT.flash(c, t, 1.5, tx, ty, 46, "#fff3d0", 0.2); KIT.ring(c, t, 1.5, tx, ARG, 54, "#cfc8b4", 0.45, 4); apuff(c, t, 1.52, tx, ARG - 6, 7, 30, "#a79f8c", 0.6); }
    },
  };
  DEFN[id] = {
    n: "puts up a row of shields on its wall",
    at: function (u) { return { x: -1.5 * u, k: { "k-fl": [6 * u, 0, 42 - L.h - L.k[3]] } }; },
    fx: function (c, u, t, h, z, col) {
      if (u <= 0) return;
      var n = Math.max(3, Math.round(L.w / 21)), i, e = 1 + 0.1 * abump(t, h - 0.02, h + 0.04, h + 0.08, h + 0.24), y = ARG - (L.h + 8) * z;
      c.save(); c.beginPath(); c.rect(ART - 130 * z, ARG - 200, 260 * z, 200 - (L.h - 8) * z); c.clip();
      for (i = 0; i < n; i++) { var v = Math.min(1, Math.max(0, u * 1.5 - i * 0.08)), x = ART + (-L.w / 2 + ((i + 0.5) * L.w) / n) * z, Y = y + (1 - v) * 34 * z, r = 10.4 * z * e; eoval(c, x, Y, r + 1.8, r + 1.8, BA.o); eoval(c, x, Y, r, r, col || CNEU); eoval(c, x, Y, r * 0.72, r * 0.72, "#f5ead0", 2); eoval(c, x, Y, r * 0.3, r * 0.3, "#edbf45"); }
      c.restore(); KIT.spark(c, t, h, ART - (L.w / 2) * z, y, 12, "#fff3c0"); KIT.ring(c, t, h, ART - (L.w / 2 - 6) * z, y, 32, "#fff", 0.3, 3);
    },
  };
  /* taken: the gate breaks, the old flag falls, the colours of the new owner run up the building */
  DIE[id] = {
    n: "loses its gate and its flag, and the colours of the new owner go up", t: 2.45,
    at: function (v) {
      var s = Math.sin(v * 60) * abump(v, 0, 0.05, 0.16, 0.36), d = KIT.seg(v, 0.42, 0.98), y = 42 - L.h;
      return { x: 2.4 * s, k: { "k-gate": [0, 0, 0, 0, 0, 1, 1, v < 0.06 ? 1 : 0], "k-fl": [-24 * abump(v, 0.3, 0.42, 0.43, 0.6) + 110 * d * d, 0, -L.k[3] - 14, 26 * d, (L.k[3] + 20) * d * d, 1, 1, afade(v, 0.86, 1.02)] } };
    },
    nw: { id: id, at: function (v) { var u = KIT.ez(KIT.seg(v, 1.34, 1.78)), g = KIT.ez(KIT.seg(v, 1.72, 1.98)), b = abump(v, 1.94, 2, 2.02, 2.16); return { o: KIT.seg(v, 0.98, 1.3), sy: 1 + 0.025 * abump(v, 1.02, 1.2, 1.3, 1.5), k: { "k-fl": [0, 0, 0, 0, 34 * (1 - u) - 4 * abump(v, 1.7, 1.8, 1.82, 1.96), 1, 1, KIT.seg(v, 1.34, 1.42)], "k-gate": [0, 0, 0, 0, -24 * (1 - g) + 1.5 * b, 1, 1, KIT.seg(v, 1.7, 1.78)] } }; } },
    fx: function (c, v, z, x, S) {
      var col = (S && S.ca) || "none", i, y = ARG - 10 * z, w = L.w * 0.5 * z; if (col === "none") col = CNEU;
      KIT.flash(c, v, 0, ART, y, 44 * z, "#fff3d0", 0.22); c.save(); c.translate(0, ARG); bbits(c, v, 0.04, ART, -11 * z, 10, 62 * z, 0.75, function (i) { c.fillStyle = i % 2 ? "#74492a" : "#a4703f"; c.strokeStyle = BA.o; c.lineWidth = 1.5; c.beginPath(); c.rect(-6, -2, 12, 4); c.fill(); c.stroke(); }); castBits(c, v, 0.06, ART, -16 * z, 6, 54 * z, 0.8); c.restore();
      apuff(c, v, 0.06, ART, y, 8, 40 * z, "#b9b09f", 0.7); cdust(c, v, 0.94, ART + 26 * z, ARG, 5, 22, 0.4);
      /* a wave of colour from the ground to the roofs */
      var u = KIT.seg(v, 0.96, 1.4), h = (L.k[3] + 50) * z, Y = ARG - h * u; if (u > 0 && u < 1) { c.globalAlpha = 0.75 * Math.sin(u * 3.14); eoval(c, ART, Y, w * (1.1 - 0.7 * u), 7 * z, col, 5); eoval(c, ART, Y + 8 * z, w * (1.15 - 0.7 * u), 7 * z, "#fff", 2); c.globalAlpha = 1; }
      KIT.ring(c, v, 0.96, ART, ARG, w * 1.5, col, 0.5, 5); KIT.burst(c, v, 1.76, ART, ARG - (L.k[3] + 36) * z, [col, "#fff"], 13, 40 * z, 0.5, 3.4); chit(c, v, 1.96, ART, ARG - 6 * z);
    },
  };
});

/* ----- the Citadel: its attack stays, the arrows and cannons start where they are drawn now ----- */
DEFN.citadel.fx = function (c, u, t, h, z) { if (u <= 0) return; var y = ARG - 62 * z; c.globalAlpha = 0.4 * u; eoval(c, ART, y, 73 * z, 71 * z, "#bfeaff"); c.globalAlpha = u; eoval(c, ART, y, 74 * z, 72 * z, "#fff", 4, 2.3, 4.2); for (var i = 0; i < 3; i++) { var v = KIT.seg(t, h + i * 0.09, h + 0.4 + i * 0.09); if (v > 0 && v < 1) { c.globalAlpha = 1 - v; eoval(c, ART - 72 * z, ARG - 40 * z, 6 + 12 * v, 10 + 36 * v, "#fff", 3); } } c.globalAlpha = 1; };
(function () {
  var a = DIE.citadel.at, f = DIE.citadel.fx, D = DIE.citadel;
  D.n = "loses its shield and its outer towers, and only a castle in the enemy's colour is left"; D.t = 2.4;
  D.at = function (v) { var P = a(v), g = function (q) { var u = KIT.seg(v, q, q + 0.4); return u * u; }, l = g(0.22), r = g(0.4); P.k["k-ul"] = [-80 * l, -8, 0, -6 * l, 4 * l, 1, 1, afade(v, 0.58, 0.74)]; P.k["k-ur"] = [80 * r, 8, 0, 6 * r, 4 * r, 1, 1, afade(v, 0.76, 0.92)]; P.k["k-tl"][1] = -9; P.k["k-tl"][2] = 0; P.k["k-tr"][1] = 9; P.k["k-tr"][2] = 0; P.k["k-tm"][2] = 0; return P; };
  D.nw = { id: "castle", at: function (v) { var u = KIT.ez(KIT.seg(v, 1.3, 1.66)), q = abump(v, 1.62, 1.7, 1.72, 1.86), w = KIT.ez(KIT.seg(v, 1.7, 2)); return { o: KIT.seg(v, 1.3, 1.36), sy: 0.06 + 0.94 * u - 0.06 * q, sx: 1 + 0.05 * q, k: { "k-fl": [0, 0, 0, 0, 30 * (1 - w), 1, 1, KIT.seg(v, 1.7, 1.78)] } }; } };
  D.fx = function (c, v, z, x, S) { f(c, v, z); var col = S && S.ca !== "none" ? S.ca : CNEU; c.save(); c.translate(0, ARG); castBits(c, v, 1.02, ART, -24 * z, 12, 100 * z, 0.9); c.restore(); cdust(c, v, 1.32, ART, ARG, 14, 80 * z, 0.6); KIT.ring(c, v, 1.66, ART, ARG, 74 * z, col, 0.5, 5); KIT.burst(c, v, 1.98, ART, ARG - 96 * z, [col, "#fff"], 12, 36 * z, 0.42, 3.4); };
})();

/* ----- being built: 2 seconds, on screen 3 ----- */
function castRise(t, t0, d, h) { var u = KIT.seg(t, t0, t0 + d); return [0, 0, 0, u > 0 && u < 1 ? Math.sin(t * 80) * 0.8 : 0, h * (1 - KIT.ez(u)) - 5 * abump(t, t0 + d - 0.02, t0 + d + 0.04, t0 + d + 0.05, t0 + d + 0.13), 1, 1, t > t0 ? 1 : 0]; }
[["castle", "is built tower by tower, and its flag goes up"], ["citadel", "is built tower by tower, then its shield closes"]].forEach(function (a) {
  var L = castleArt.lay[a[0]], cit = a[0] === "citadel", n = L.t.length, T = L.t.map(function (q, i) { return [q[0], 0.34 + (i * 0.62) / n, q[2], q[3] - q[5], q[5] + 48]; }), K = cit ? 0.92 : 0.86;
  COME[a[0]] = {
    n: a[1], t: 2, clip: 1,
    at: function (t) {
      var k = { "k-wall": castRise(t, 0.04, 0.34, 40), "k-tm": castRise(t, K, 0.4, L.k[3] + 70), "k-dome": [0, 0, 42, 0, 0, Math.max(0.05, akf(t, [1.5, 0.05, 1.74, 1.06, 1.86, 1])), 1, t > 1.5 ? 1 : 0], "k-dl": cpop(t, 1.3, 0.26, 0, 0), "k-dr": cpop(t, 1.42, 0.26, 0, 0), "k-fl": [0, 0, 0, 0, 30 * (1 - KIT.ez(KIT.seg(t, 1.3, 1.55))), 1, 1, KIT.seg(t, 1.3, 1.36)] };
      T.forEach(function (q) { k[q[0]] = castRise(t, q[1], 0.34, q[4]); });
      return { k: k, sy: 1 - 0.03 * abump(t, 1.24, 1.3, 1.32, 1.44) };
    },
    fx: function (c, t) {
      for (var i = 0; i < 8; i++) cdust(c, t, 0.04 + i * 0.13, [-40, 34, -26, 30, -34, 20, -8, 12][i], 0, 5, 24, 0.45);
      castBits(c, t, 0.36, 0, -20, 6, 66, 0.7);
      T.forEach(function (q) { chit(c, t, q[1] + 0.34, q[2], q[3] - 42); castBits(c, t, q[1] + 0.32, q[2], q[3] - 46, 5, 40, 0.62); });
      castBits(c, t, K + 0.4, 0, -L.k[3] - 16, 9, 74, 0.7); cdust(c, t, K + 0.4, 0, 0, 10, 60, 0.5); KIT.ring(c, t, K + 0.4, 0, 0, 72, CSTY[CASTLE.s].fx, 0.5, 4);
      if (cit) { KIT.flash(c, t, 1.72, 0, -60, 94, "#dff6ff", 0.27); KIT.ring(c, t, 1.72, 0, 0, 84, "#dff6ff", 0.27, 4); }
    },
  };
});

/* ----- one castle alone: "take" = an enemy takes it, "grow" = the capital grows to its next size ----- */
function castScene(svg, cv, o) {
  var nx = { cap1: "cap2", cap2: "cap3" }[o.id], grow = o.act === "grow" && nx, id2 = grow ? nx : o.id === "citadel" ? "castle" : o.id, col2 = grow ? o.c : o.c2, D = DIE[o.id], T = grow ? 2.5 : D.t, V = [-124, -142, 248, 186], G = 34, c = cv.getContext("2d");
  svg.setAttribute("viewBox", V.join(" "));
  var ring = function (id, col) { return '<ellipse cy="' + (G - 1) + '" rx="' + UNITART[id].rx + '" ry="10" fill="' + col + '" fill-opacity=".3" stroke="' + BA.o + '" stroke-width="5"/><ellipse cy="' + (G - 1) + '" rx="' + UNITART[id].rx + '" ry="10" fill="none" stroke="' + col + '" stroke-width="2.8"/>'; };
  svg.innerHTML = '<clipPath id="castcl"><rect x="-140" y="-160" width="280" height="' + (160 + G + 3.5) + '"/></clipPath><g>' + ring(o.id, o.c) + "</g><g>" + ring(id2, col2) + "</g><g>" + castleArt(o.id, CASTLE.s, o.c) + "</g><g><g>" + castleArt(id2, CASTLE.s, col2) + "</g></g>";
  var g = svg.children, A = g[3], Bw = g[4], B = Bw.firstChild, L = castleArt.lay[id2], old = castleArt.lay[o.id].t.map(function (q) { return q[0]; }), s0 = grow ? castleArt.lay[o.id].k[3] / L.k[3] : 1;
  /* new outer towers come out of the ground, what was there gets bigger */
  var fresh = L.t.filter(function (q) { return old.indexOf(q[0]) < 0; });
  var gAt = function (t) {
    var u = KIT.ez(KIT.seg(t, 0.72, 1.15)), k = { "k-tm": [0, 0, 0, 0, -4 * abump(t, 1.12, 1.2, 1.24, 1.4), s0 + (1 - s0) * u], "k-star": [360 * KIT.ez(KIT.seg(t, 1.7, 2.1)), 0, 0, 0, 0, 1 + 0.5 * abump(t, 1.7, 1.86, 1.94, 2.15)], "k-fl": [0, 0, 0, 0, 30 * (1 - KIT.ez(KIT.seg(t, 1.6, 1.9))), 1, 1, KIT.seg(t, 1.6, 1.68)] };
    L.t.forEach(function (q) { k[q[0]] = [0, 0, 0, 0, 0, s0 + (1 - s0) * u]; }); fresh.forEach(function (q, i) { k[q[0]] = castRise(t, 0.98 + i * 0.16, 0.34, q[5] + 48); });
    k["k-wall"] = [0, 0, 0, 0, 0, 1, castleArt.lay[o.id].w / L.w + (1 - castleArt.lay[o.id].w / L.w) * u]; ["k-hl", "k-hr", "k-dl", "k-dr"].forEach(function (q, i) { k[q] = [0, 0, 0, (i % 2 ? -1 : 1) * 14 * (1 - u), 0]; });
    return { o: t > 0.72 ? 1 : 0, k: k };
  };
  var draw = function (t) {
    var on = t > 0 && t < T, b = grow ? 0.72 : 0.98;
    apose(A, on ? (grow ? { x: 1.6 * Math.sin(t * 60) * abump(t, 0.3, 0.45, 0.65, 0.72), sy: 1 - 0.05 * abump(t, 0.1, 0.4, 0.6, 0.72), o: t < 0.72 ? 1 : 0 } : D.at(t)) : { o: t >= T ? 0 : 1 }, [0, G, 1]);
    apose(B, t >= T ? {} : !on ? { o: 0 } : grow ? gAt(t) : D.nw.at(t), [0, G, 1]);
    if (grow && on) Bw.setAttribute("clip-path", "url(#castcl)"); else Bw.removeAttribute("clip-path");
    g[1].setAttribute("opacity", 1 - KIT.seg(t, b, b + 0.3)); g[2].setAttribute("opacity", KIT.seg(t, b, b + 0.3));
    var k = cv.width / V[2]; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); if (!on) return;
    c.lineCap = c.lineJoin = "round";
    if (grow) {
      c.setTransform(k, 0, 0, k, -V[0] * k, (G - V[1]) * k);
      for (var i = 0; i < 6; i++) { chit(c, t, 0.12 + i * 0.09, [-24, 18, -6, 30, -30, 8][i], -[30, 44, 62, 22, 40, 16][i]); cdust(c, t, 0.1 + i * 0.1, [-40, 34, -16, 24, -30, 40][i], 0, 5, 26, 0.45); }
      cdust(c, t, 0.66, 0, 0, 16, L.w * 0.7, 0.65); KIT.flash(c, t, 0.72, 0, -40, L.w * 0.8, "#fff3c0", 0.3); castBits(c, t, 0.74, 0, -40, 14, L.w, 0.95);
      fresh.forEach(function (q, i) { chit(c, t, 1.32 + i * 0.16, q[2], q[3] - q[5] - 42); castBits(c, t, 1.3 + i * 0.16, q[2], q[3] - q[5] - 46, 5, 40, 0.6); });
      KIT.ring(c, t, 1.74, 0, 0, L.w * 0.95, "#ffd24a", 0.6, 5); KIT.burst(c, t, 1.9, 0, -L.k[3] - 40, ["#ffd24a", "#fff", o.c], 16, 54, 0.55, 3.6);
    } else { ARZ = 1; c.setTransform(k, 0, 0, k, (-V[0] - ART) * k, (G - ARG - V[1]) * k); D.fx(c, t, 1, null, { ca: o.c2 }); }
    c.globalAlpha = 1;
  };
  return { draw: draw, hit: T, len: T + 0.05, rest: function () { draw(T + 1); }, t: T };
}
