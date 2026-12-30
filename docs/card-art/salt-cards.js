/* ===== Salt: the power of the Faceless One helps you (its eyes, its tentacles, the deep sea), without its mask, and the god itself never shows ===== */
var SG = "#8ff0d0", SDK = "#143a34", SW1 = "#0b2c30", SW2 = "#174a4f";
/* a great eye that opens in the air: w = half its width, u = how far it is open, ly = how far it looks down */
function sgaze(c, x, y, w, u, ly, a) {
  if (a <= 0.02) return; c.save(); c.globalAlpha = a; c.translate(x, y); var G = c.createRadialGradient(0, 0, w * 0.4, 0, 0, w * 1.75), h = Math.max(0.04, u), L = function (k) { c.beginPath(); c.moveTo(-w * k, 0); c.quadraticCurveTo(0, -w * 1.2 * h * k, w * k, 0); c.quadraticCurveTo(0, w * 1.05 * h * k, -w * k, 0); c.closePath(); };
  G.addColorStop(0, "rgba(4,25,27,.8)"); G.addColorStop(1, "rgba(4,25,27,0)"); c.save(); c.scale(1, 0.72); c.fillStyle = G; c.beginPath(); c.arc(0, 0, w * 1.75, 0, 6.283); c.fill(); c.restore();
  c.lineJoin = "round"; L(1.16); c.fillStyle = SDK; c.fill(); c.lineWidth = 3; c.strokeStyle = BA.o; c.stroke(); L(1); c.fillStyle = "#dff5ea"; c.fill(); c.save(); c.clip(); var Y = ly * w * 0.15, R = w * 0.47; eoval(c, 0, Y, R + 2.5, R + 2.5, BA.o); eoval(c, 0, Y, R, R, "#2fbf8f"); eoval(c, 0, Y, R * 0.66, R * 0.66, SG); eoval(c, 0, Y, w * 0.1, R * 0.92, "#04100e"); eoval(c, -R * 0.4, Y - R * 0.42, R * 0.17, R * 0.15, "#fff"); c.restore(); L(1); c.lineWidth = 2.6; c.stroke(); c.restore();
}
/* seaweed that hangs from the helmet and the shoulders of a soldier */
function sweed(c, F, z, a, t) { if (a <= 0) return; c.save(); c.globalAlpha = a; [[[-13, -23], [-17, -14], [-13, -5]], [[8, -29], [16, -22], [14, -11]], [[-12, 0], [-8, 9], [-11, 18]]].forEach(function (L, j) { var P = L.map(function (q, n) { return abp(F, z, "", q[0] + Math.sin(t * 13 + j) * 2 * n, q[1]); }); KIT.trail(c, P, BA.o, 7 * z + 2.6); KIT.trail(c, P, j % 2 ? "#4fa05c" : "#2f7a50", 7 * z); }); c.restore(); }
/* a thick tentacle along points, thin at its end: u = how much of it is there, i0 / n0 = which part of a longer one this is */
function slimb(c, P, w0, w1, sd) { if (P.length < 2) return; var N = P.length - 1; c.lineCap = "round"; [[BA.o, 4.4], ["#2a6a52", 0]].forEach(function (q) { for (var i = 1; i <= N; i++) { c.strokeStyle = q[0]; c.lineWidth = w0 + ((w1 - w0) * i) / N + q[1]; c.beginPath(); c.moveTo(P[i - 1][0], P[i - 1][1]); c.lineTo(P[i][0], P[i][1]); c.stroke(); } }); for (var i = 2; i < N - 1; i += 3) { var x = P[i + 1][0] - P[i - 1][0], y = P[i + 1][1] - P[i - 1][1], l = Math.hypot(x, y) || 1, w = w0 + ((w1 - w0) * i) / N; eoval(c, P[i][0] - (y / l) * w * 0.22 * sd, P[i][1] + (x / l) * w * 0.22 * sd, w * 0.15, w * 0.15, "#a9e2d6"); } }
function ebitsAt(c, t, t0, x, y, n, sp, dur, fn) { c.save(); c.translate(x, y); cbit2(c, t, t0, n, sp, dur, fn); c.restore(); }
function cbit2(c, t, t0, n, sp, dur, fn) { var u = (t - t0) / dur; if (u <= 0 || u >= 1) return; for (var i = 0; i < n; i++) { c.save(); c.globalAlpha = 1 - KIT.seg(u, 0.6, 1); c.translate((KIT.rnd(i + 3) - 0.5) * 2 * sp * u, -(16 + 14 * KIT.rnd(i + 8)) * u + 40 * u * u); c.rotate(u * (i % 2 ? 6 : -7)); fn(i); c.restore(); } }
/* two glowing eyes with a halo */
function sglow(c, p, z, a, f) { if (a <= 0.02) return; f = f || 1; var G = c.createRadialGradient(p[0], p[1], 1, p[0], p[1], 21 * z); G.addColorStop(0, "rgba(143,240,208,.85)"); G.addColorStop(1, "rgba(143,240,208,0)"); c.globalAlpha = a; c.fillStyle = G; c.fillRect(p[0] - 22 * z, p[1] - 22 * z, 44 * z, 44 * z); [-5, 5].forEach(function (x) { eoval(c, p[0] + (x + 1.5 * f) * z, p[1], 3.6 * z, 3.2 * z, "#eafff6"); }); c.globalAlpha = 1; }
/* a tentacle that grows to u of its length: from a over the bend b to d */
function sgrow(c, a, b, d, w, s, u, col) { if (u <= 0.03) return; u = Math.min(1, u); btent(c, a, mix2(a, b, u), mix2(mix2(a, b, u), mix2(b, d, u), u), w * (0.45 + 0.55 * u), s, col || "#2a6a52"); }
/* water that glows from below */
function sunder(c, x, y, w, a) { if (a <= 0) return; c.save(); c.translate(x, y); c.scale(1, 0.42); var G = c.createRadialGradient(0, 0, 2, 0, 0, w); G.addColorStop(0, "rgba(143,240,208," + 0.85 * a + ")"); G.addColorStop(0.5, "rgba(63,190,160," + 0.42 * a + ")"); G.addColorStop(1, "rgba(63,190,160,0)"); c.fillStyle = G; c.beginPath(); c.arc(0, 0, w, 0, 6.283); c.fill(); c.restore(); }
function srip(c, x, y, w, t, a) { if (a <= 0) return; for (var i = 0; i < 2; i++) { var u = (t * 1.2 + i / 2) % 1; c.globalAlpha = a * (1 - u); eoval(c, x, y, w * (0.45 + 0.75 * u), w * 0.26 * (0.45 + 0.75 * u), SG, 2); } c.globalAlpha = 1; }
/* dark ice that has grown around the feet: big shards with an ink line. Behind first, then in front of the figure */
function sice(c, x, y, z, u, back) {
  if (u <= 0.02) return; var L = back ? [[-19, -2, -9, 27], [17, -2, 8, 30]] : [[-25, 4, -10, 20], [-11, 7, -3, 27], [5, 8, 4, 23], [20, 5, 11, 26]];
  c.save(); c.translate(x, y); c.scale(z * 1.05, z * 0.92);
  L.forEach(function (q, i) { var h = q[3] * KIT.ez(KIT.seg(u, i * 0.12, 0.55 + i * 0.14)); if (h < 1) return; c.beginPath(); c.moveTo(q[0] - 8, q[1]); c.lineTo(q[0] - 5 + q[2] * 0.6, q[1] - h * 0.62); c.lineTo(q[0] + q[2], q[1] - h); c.lineTo(q[0] + 6 + q[2] * 0.5, q[1] - h * 0.5); c.lineTo(q[0] + 8, q[1]); c.closePath(); c.fillStyle = i % 2 ? "#2f8f93" : "#1f6b75"; c.fill(); c.lineWidth = 2.6; c.strokeStyle = BA.o; c.stroke(); KIT.trail(c, [[q[0] - 2 + q[2] * 0.5, q[1] - h * 0.62], [q[0] - 2, q[1] - 5]], "#b8fff0", 2.4); });
  c.restore();
}
/* the still sign of a hidden trap, only for its owner: a closed ring of water with an eye */
function strap(c, p, t, t1) { var a = KIT.seg(t, t1, t1 + 0.25); if (a <= 0) return; c.globalAlpha = 0.72 * a; eoval(c, p[0], p[1], 27, 11, "#04191b"); eoval(c, p[0], p[1], 27, 11, SG, 2.4); beye(c, p[0], p[1], 13, 0.62, 0); c.globalAlpha = 1; }
function splace(c, p, t, sea, eyes) {
  if (eyes) { apool(c, p[0], p[1], 40 * abump(t, 0, 0.3, 1, 1.25), 1); var e = abump(t, 0.2, 0.36, 0.78, 0.95); [-14, 14].forEach(function (x) { beye(c, p[0] + x, p[1] - 2, 12, e, Math.sin(t * 7)); }); return srip(c, p[0], p[1], 34, t, abump(t, 0, 0.2, 0.9, 1.2)); }
  apool(c, p[0], p[1], 36 * abump(t, 0, 0.3, 1, 1.25), 1); var u = abump(t, 0.15, 0.45, 0.8, 1.1), w = Math.sin(t * 11) * 6;
  sgrow(c, [p[0] - 9, p[1] + 1], [p[0] - 24, p[1] - 34], [p[0] - 2 + w, p[1] - 52], 11, 1, u); sgrow(c, [p[0] + 11, p[1] + 2], [p[0] + 27, p[1] - 22], [p[0] + 14 + w, p[1] - 34], 9, -1, u);
  c.save(); c.translate(p[0], p[1]); csplash(c, t, 0.14, 0, 30, 10, 9); csplash(c, t, 1, 0, 26, 8, 8); c.restore(); if (!sea) cdust(c, t, 0.12, p[0], p[1], 6, 18, 0.35);
}
/* walks from a to b on its feet between two moments */
function swalk(t, a, b, t0, t1, i, slow) { var u = KIT.seg(t, t0, t1), g = Math.min(KIT.seg(t, t0, t0 + 0.12), 1 - KIT.seg(t, t1 - 0.12, t1)), s = Math.sin(t * (slow || 17) + i * 2) * g; return { p: mix2(a, b, u * u * (3 - 2 * u)), g: g, s: s, P: { y: -Math.abs(s) * 4, r: 5 * s, k: { "k-ll": [s * 30, -7, 24], "k-lr": [-s * 30, 8, 24] } } }; }
/* hands hold the head, weapons sink */
function sdrop(u) { return { "k-spear": [34 * u, 28, 30, 4 * u, 3 * u], "k-shield": [-26 * u, -20, 11, 2 * u, 8 * u], "k-helm": [9 * u, 0, -22] }; }
function sbub(c, t, x, y, w, h, a, n) { if (a <= 0) return; for (var i = 0; i < n; i++) { var u = (t * 0.9 + i / n) % 1; c.globalAlpha = a * (1 - u); eoval(c, x + (KIT.rnd(i + 2) - 0.5) * w * 2, y - h * u, 3.6 - 1.6 * u, 3.6 - 1.6 * u, i % 3 ? SG : "#eafff6"); } c.globalAlpha = 1; }
var SFO = ["foot", "e", "s"], SOW = ["foot", "o", "s"], SDEEP = [111, 93, 110];

CARDS.sleet = { n: "Salt", style: "frost", home: "frost", vibe: "The power of the Faceless One helps you for a moment: watching eyes, tentacles and the deep sea. The god itself never shows.", list: [
  {
    id: "sleet-frozen-gaze", n: "Gaze of the Deep", k: 1, T: 1.7, hit: 1.05, b: [234, 208, 140, 105],
    w: "A great eye opens in the air above the enemy group and stares down in pale green light. They shiver and stiffen while dark ice climbs up their legs. The eye closes, the ice stays as long as they are Frozen.",
    E: [[-21, -1], [14, -7], [-3, 8]],
    cast: [["fighter", "o", "s"], SOW, SFO, ["fighter", "e", "s"], SFO],
    at: function (t) {
      var O = [abf.apply(null, cp(26, 7, -7).concat(-1, {})), abf.apply(null, cp(26, -9, 2).concat(-1, {}))];
      return O.concat(this.E.map(function (e, i) {
        var q = cp(25, e[0], e[1]), v = t - 0.48 - i * 0.07, s = Math.sin(t * 58 + i) * 2.4 * abump(v, 0, 0.12, 0.42, 0.62), f = i === 2 ? -1 : 1, h = KIT.seg(v, 0.1, 0.5);
        return abf(q[0], q[1], f, { x: s, y: -7 * abump(t, 0.36 + i * 0.07, 0.42 + i * 0.07, 0.43 + i * 0.07, 0.5 + i * 0.07), r: -7 * h, k: i === 1 ? { "k-lance": [-12 * h, -26, 10], "k-l2": [-14 * h, 12, 12] } : { "k-spear": [-15 * h, 28, 6], "k-shield": [22 * h, -20, 11, 5 * h, -5 * h], "k-ll": [18 * h, -7, 24] } });
      }));
    },
    bk: function (c, t) { this.E.forEach(function (e, i) { var q = cp(25, e[0], e[1]); sice(c, q[0], q[1], AZ.s * (i === 1 ? 1.2 : 1), KIT.seg(t, 0.62 + i * 0.07, 1.12 + i * 0.07), 1); }); },
    fx: function (c, t) {
      var q = cp(25, -1, -4), x = q[0], y = q[1] - 88, o = akf(t, [0.08, 0, 0.3, 1, 0.42, 0.8, 0.5, 1.12, 1.1, 1.05, 1.36, 0]), a = abump(t, 0.38, 0.5, 1.02, 1.22), z = abump(t, 0.02, 0.16, 1.32, 1.5);
      /* the stare falls down on them */
      if (a > 0) { var G = c.createLinearGradient(0, y, 0, q[1] + 24); G.addColorStop(0, "rgba(200,255,236,.72)"); G.addColorStop(1, "rgba(143,240,208,.2)"); c.globalAlpha = a; c.fillStyle = G; c.beginPath(); c.moveTo(x - 15, y); c.lineTo(x + 15, y); c.lineTo(x + 66, q[1] + 16); c.quadraticCurveTo(x, q[1] + 42, x - 66, q[1] + 16); c.closePath(); c.fill(); c.globalAlpha = 1; }
      sgaze(c, x, y, 38, Math.max(0, o), 1, z);
    },
    st: function (c, t) { this.E.forEach(function (e, i) { var q = cp(25, e[0], e[1]); sice(c, q[0], q[1], AZ.s * (i === 1 ? 1.2 : 1), KIT.seg(t, 0.62 + i * 0.07, 1.12 + i * 0.07)); }); },
  },
  {
    id: "sleet-abyssal-aid", n: "Abyssal Aid", k: 1, T: 2, hit: 0.85, b: [254, 12, 152, 114], own: SDEEP,
    w: "The sea glows. One huge tentacle, wound around the hull, heaves a dripping Warship out of the deep, sets it down on the water with a splash, lets go and sinks.",
    cast: [["cap1", "o", "c", { nr: 1 }], ["warship", "o", "m", { clip: 1 }]],
    at: function (t) {
      var y = akf(t, [0.42, 108, 0.85, -30, 1.02, -26, 1.2, 5, 1.4, 0]), S = cp(111, 3, -13);
      return [abf.apply(null, cp(0, 0, 5).concat(1, {})), abf(S[0], S[1], 1, { y: y, r: akf(t, [0.42, -24, 0.85, -10, 1.02, -8, 1.2, 6, 1.45, 0]), o: t < 0.42 ? 0 : 1, k: { "k-gun": [0, 0, 0, -24, 0] } }, { r: KIT.seg(t, 1.25, 1.5), c: y <= 0 ? 0 : 1 })];
    },
    /* the tentacle: out of the sea on the left, behind the ship, around its bow and across the hull in front */
    W: function (t) {
      var S = cp(111, 3, -13), F = this.at(t)[1], z = AZ.m, q = function (x, y) { return abp(F, z, "", x, y); }, out = KIT.ez(KIT.seg(t, 1.24, 1.5)), dn = 130 * KIT.ez(KIT.seg(t, 1.34, 1.7)), a = q(-48, 16), b = q(47, 14), m = q(6, 38), e = q(-35, 19), h = Math.min(0, a[1] - S[1]), A = [S[0] - 63, S[1] + 10 + dn], C = [S[0] - 80, S[1] + 1.35 * h + dn], cut = function (P, u) { return P.slice(0, Math.max(0, Math.round(P.length * u))); };
      return { back: bcurve(A, C, [a[0], a[1] + dn], 16).concat(cut(bcurve([a[0], a[1] + dn], q(0, 2), b, 12).slice(1), 1 - KIT.seg(out, 0.5, 1))), front: cut(bcurve(b, m, e, 16).concat(bcurve(e, q(-50, 12), q(-44, -4), 7).slice(1)), 1 - KIT.seg(out, 0, 0.55)) };
    },
    sea: function (c) { var S = cp(111, 3, -13); c.beginPath(); c.rect(S[0] - 200, S[1] - 300, 400, 312); c.clip(); },
    bk: function (c, t) {
      var S = cp(111, 3, -13), a = abump(t, 0.02, 0.35, 0.8, 1.4); sunder(c, S[0], S[1], 70, a); apool(c, S[0], S[1], 70 * abump(t, 0.12, 0.42, 1.1, 1.75), 1); srip(c, S[0], S[1], 52, t, abump(t, 0, 0.2, 0.4, 0.6)); if (t < 0.42 || t > 1.72) return; c.save(); this.sea(c); slimb(c, this.W(t).back, 25, 17, 1); c.restore();
    },
    fx: function (c, t) {
      var S = cp(111, 3, -13), i; if (t > 0.42 && t < 1.55) { c.save(); this.sea(c); slimb(c, this.W(t).front, 17, 7, 1); c.restore(); }
      /* foam where it comes out of the water */
      var w = abump(t, 0.45, 0.55, 1.5, 1.7); if (w > 0) { c.globalAlpha = w; for (i = 0; i < 5; i++) eoval(c, S[0] - 81 + i * 9, S[1] + 13 + (i % 2) * 3 + Math.sin(t * 14 + i), 8, 4.6, i % 2 ? "#bff3ea" : FOAM); c.globalAlpha = 1; }
      c.save(); c.translate(S[0], S[1]); csplash(c, t, 0.5, 0, 68, 30, 16); csplash(c, t, 1.18, 0, 78, 24, 17); KIT.ring(c, t, 1.2, 0, 0, 72, FOAM, 0.42, 4); c.translate(-63, 8); csplash(c, t, 1.6, 0, 26, 10, 8); c.restore();
      var a = abump(t, 0.66, 0.8, 1.25, 1.55); if (a > 0) for (i = 0; i < 7; i++) { var u = (t * 2.4 + i / 7) % 1; c.globalAlpha = a * (1 - u); eoval(c, S[0] - 36 + i * 12, S[1] - 22 + 30 * u, 2.6, 4, FOAM); } c.globalAlpha = 1;
    },
  },
  {
    id: "sleet-deep-ones-landing", n: "Deep Ones' Landing", k: 2, T: 2.4, hit: 1.15, b: [164, 44, 256, 192], own: SDEEP,
    w: "Green eyes glow under the water. Then soldiers, covered in seaweed, leap out of the sea in a high arc and land on every land space beside it. They shake the seaweed off, and the green in their eyes goes out.",
    /* from sea place, to land place */
    W: [[[111, 14, -4], [1, 0, 2], -1], [[111, -4, 13], [5, 2, 0], 1], [[111, -18, 4], [0, 23, 6], -1], [[110, 17, 4], [4, -4, 3], 1], [[110, 5, 22], [12, 0, -2], 1]],
    cast: [["cap1", "o", "c", { nr: 1 }]].concat([0, 1, 2, 3, 4].map(function () { return ["foot", "o", "s", { clip: 1 }]; })),
    T0: function (i) { return 0.62 + i * 0.09; },
    at: function (t) {
      var me = this; return [abf.apply(null, cp(0, 0, 5).concat(1, {}))].concat(this.W.map(function (q, i) {
        var a = cp.apply(null, q[0]), b = cp.apply(null, q[1]), T0 = me.T0(i), v = t - T0, u = KIT.seg(v, 0, 0.6), p = mix2(a, b, u), g = u > 0 && u < 1 ? 1 : 0, d = b[0] < a[0] ? -1 : 1, q2 = abump(v, 0.59, 0.64, 0.68, 0.85), sh = Math.sin(t * 52) * 8 * abump(v, 0.92, 0.98, 1.14, 1.26);
        return abf(p[0], p[1], d, { y: u <= 0 ? 92 : 92 * (1 - KIT.ez(KIT.seg(v, 0, 0.16))) - 92 * Math.sin(u * 3.1416), r: d * akf(v, [0, -24, 0.3, 4, 0.6, 14, 0.85, 0]) + sh, sx: 1 + 0.14 * q2, sy: 1 - 0.2 * q2, o: u <= 0 ? 0 : 1, k: { "k-spear": [akf(v, [0, 0, 0.2, -34, 0.6, 24, 0.9, 0]), 28, 6, 0, -8 * g], "k-shield": [26 * g, -20, 11, -4 * g, -6 * g], "k-ll": [34 * g, -7, 24], "k-lr": [-30 * g, 8, 24] } }, { r: KIT.seg(v, 0.55, 0.7), c: u > 0.4 ? 0 : 1 });
      }));
    },
    bk: function (c, t) { var me = this; this.W.forEach(function (q, i) { var a = cp.apply(null, q[0]), T0 = me.T0(i), e = abump(t, 0.03 + i * 0.05, 0.25 + i * 0.05, T0, T0 + 0.3); sunder(c, a[0], a[1], 36, e); srip(c, a[0], a[1], 26, t + i * 0.2, e); if (e > 0 && t < T0 + 0.05) { c.globalAlpha = e; [-7, 7].forEach(function (x) { eoval(c, a[0] + x, a[1] - 2, 4.4, 3.2, "#eafff6"); }); c.globalAlpha = 1; } }); },
    fx: function (c, t) {
      var F = this.at(t), me = this; this.W.forEach(function (q, i) {
        var f = F[i + 1], a = cp.apply(null, q[0]), b = cp.apply(null, q[1]), v = t - me.T0(i), k; c.save(); c.translate(a[0], a[1]); csplash(c, t, me.T0(i) + 0.04, 0, 36, 24, 12); KIT.ring(c, t, me.T0(i) + 0.05, 0, 0, 34, FOAM, 0.4, 3); c.restore(); cdust(c, t, me.T0(i) + 0.6, b[0], b[1], 7, 24, 0.4); if (v < 0.1) return;
        sweed(c, f, AZ.s, 1 - KIT.seg(v, 1, 1.06), t); sglow(c, cface(f, AZ.s, "foot"), 0.85, abump(v, 0.08, 0.14, 1, 1.35), f.f);
        /* seaweed and drops they shake off */
        ebitsAt(c, t, me.T0(i) + 1.02, f.x, f.y - 24, 6, 30, 0.55, function (j) { KIT.trail(c, [[0, -5], [3, 0], [0, 5]], BA.o, 6.4); KIT.trail(c, [[0, -5], [3, 0], [0, 5]], j % 2 ? "#4fa05c" : "#2f7a50", 3.8); }); ebitsAt(c, t, me.T0(i) + 0.98, f.x, f.y - 20, 8, 34, 0.45, function () { eoval(c, 0, 0, 2.6, 3.2, FOAM); });
      });
    },
  },
  {
    id: "sleet-tsunami", n: "Tsunami", k: 2, T: 2.5, hit: 1.35, b: [196, 322, 226, 169.5], own: [137],
    w: "Green eyes open in the sea. A dark, high wave rises above them, splits and breaks over every enemy space next to it. Units tumble in the foam, and those that are hit are washed out to sea.",
    E: [[65, -9, -4], [65, 7, -6], [65, 0, 5], [66, -7, -5], [66, 9, -1], [53, -5, 0], [53, 8, 3]],
    cast: [SFO, ["fighter", "e", "s"], SFO, SFO, ["wizard", "e", "s"], SFO, SFO],
    dead: { 2: 1, 3: 1, 5: 1 },
    at: function (t) {
      var S = cp(137, 0, -4), me = this; return this.E.map(function (e, i) {
        var p = cp.apply(null, e), d = p[0] < S[0] ? -1 : 1, v = t - 1.32 - 0.05 * (i % 3), f = -d, back = KIT.ez(KIT.seg(t, 0.75, 1.1)) * (v < 0 ? 1 : 1 - KIT.seg(v, 0.5, 0.8));
        if (me.dead[i]) { if (v < 0) return abf(p[0], p[1], f, { x: -7 * back, r: -10 * back }); var u = KIT.ez(KIT.seg(v, 0.32, 0.95)), q = mix2(p, [S[0] + d * 30, S[1] + 8], u); return abf(q[0], q[1], f, { y: -16 * abump(v, 0, 0.12, 0.2, 0.4) + 14 * u, r: -90 * KIT.ez(KIT.seg(v, 0, 0.3)) - 40 * u, o: 1 - KIT.seg(v, 0.75, 1), k: DIE.foot.at(Math.min(v, 0.5)).k }, { r: 1 - KIT.seg(v, 0, 0.3) }); }
        return abf(p[0], p[1], f, v < 0 ? { x: -7 * back, r: -10 * back } : { x: -15 * akf(v, [0, 0, 0.14, 1, 0.45, 1, 0.85, 0]), y: -12 * abump(v, 0, 0.12, 0.14, 0.32), r: -24 * akf(v, [0, 0, 0.12, 1, 0.45, 0.7, 0.8, 0]) + 3 * Math.sin(v * 30) * abump(v, 0.8, 0.85, 1, 1.1) });
      });
    },
    bk: function (c, t) {
      var S = cp(137, 0, -4); sunder(c, S[0], S[1] + 14, 104, 0.8 * abump(t, 0, 0.35, 2, 2.4)); if (t > 0.6 && t < 1.7) { c.globalAlpha = 0.5 * abump(t, 0.6, 0.9, 1.3, 1.7); eoval(c, S[0], S[1] + 22, 96, 26, SW1); c.globalAlpha = 1; }
    },
    fx: function (c, t) {
      var S = cp(137, 0, -4), up = KIT.ez(KIT.seg(t, 0.72, 1.06)), go = KIT.seg(t, 1.02, 1.42), fall = KIT.seg(t, 1.36, 1.56), H = 124 * up * (1 - fall), i;
      /* a wall of water that splits and runs both ways */
      if (H > 24) [-1, 1].forEach(function (d) { c.save(); c.translate(S[0], S[1] + 18); c.scale(d, 1); awave(c, 14 + 158 * go * go, 0, H, 92 + 60 * go, t); awave(c, 4 + 122 * go * go, 15, H * 0.66, 74 + 60 * go, t + 0.3); c.restore(); });
      /* the eyes in the sea below it */
      [[-47, 36, 15], [-13, 52, 19], [27, 40, 16], [54, 58, 12], [-50, 66, 11]].forEach(function (q, k) { beye(c, S[0] + q[0], S[1] + q[1], q[2], abump(t, 0.08 + k * 0.08, 0.28 + k * 0.08, 2 + k * 0.05, 2.25 + k * 0.05) * (1 - 0.9 * abump(t, 0.62 + k * 0.03, 0.66 + k * 0.03, 0.67 + k * 0.03, 0.73 + k * 0.03)), 0.7 * Math.sin(t * 2.6 + k)); });
      this.E.forEach(function (e, i) { var p = cp.apply(null, e), t0 = 1.32 + 0.05 * (i % 3); c.save(); c.translate(p[0], p[1]); csplash(c, t, t0, 0, 34, 32, 11); c.restore(); });
      [65, 66, 53].forEach(function (n, j) { var p = cp(n), d = p[0] < S[0] ? -1 : 1, a = abump(t, 1.34, 1.46, 1.62, 2.2), b = KIT.ez(KIT.seg(t, 1.6, 2.2)); apuff(c, t, 1.34, p[0], p[1] - 6, 11, 42, "#e6fbff", 0.6); if (a > 0) { c.globalAlpha = 0.75 * a; for (i = 0; i < 4; i++) eoval(c, p[0] - d * 60 * b + (i - 1.5) * 20, p[1] + (i % 2) * 9 - 4, 22 * a, 6 * a, i % 2 ? "#bff3ea" : "#2f7f8c"); c.globalAlpha = 1; } });
    },
  },
  {
    id: "sleet-tentacle-snare", n: "Tentacle Snare", k: 1, T: 2, hit: 0.95, b: [296, 238, 150, 112.5], vs: ["When it triggers", "When you place it"],
    w: ["One big tentacle bursts out of the ground, wraps itself around the whole group and throws it onto the next space.", "The tip of a tentacle comes up, looks around and hides again. Only you see the still sign that stays on the space."],
    E: [[-10, -4], [9, -6], [0, 5]],
    cast: [SFO, ["fighter", "e", "s"], SFO],
    /* the middle of the group */
    G: function (t) { var a = cp(40), b = cp(39), u = KIT.seg(t, 0.92, 1.3); return t < 0.92 ? [a[0], a[1] - 54 * KIT.ez(KIT.seg(t, 0.52, 0.82)) - 6 * Math.sin(t * 26) * abump(t, 0.6, 0.7, 0.85, 0.92) + 0] : [a[0] + (b[0] - a[0]) * u, a[1] - 54 + (b[1] - a[1] + 54) * u * u - 34 * Math.sin(u * 3.14)]; },
    at: function (t, v) {
      var me = this; if (v) return this.E.map(function () { return { h: 1 }; }); var g = this.G(t), sq = abump(t, 0.4, 0.58, 0.92, 1.05), end = cp(39);
      return this.E.map(function (e, i) {
        var l = KIT.seg(t, 1.3, 1.36), z = t - 1.3 - 0.03 * i, x = e[0] * CK * (1 - 0.55 * sq), y = e[1] * CK * (1 - 0.35 * sq), air = t > 0.92 && t < 1.3 ? (t - 0.92) / 0.38 : 0, w = Math.sin(t * 34 + i * 2) * sq;
        var P = t < 1.3 ? { r: 9 * w + (air ? -380 * air * (i % 2 ? 1 : -1) * 0.9 : 0), k: i === 1 ? { "k-l1": [28 * w, -26, 12], "k-l4": [-28 * w, 20, 10], "k-lance": [-20 * sq, -26, 10] } : { "k-ll": [30 * w, -7, 24], "k-lr": [-30 * w, 8, 24], "k-spear": [26 * w, 28, 6], "k-shield": [-30 * sq, -20, 11] } } : { r: (i % 2 ? 78 : -82) * akf(z, [0, 1, 0.32, 1, 0.55, 0]), y: -9 * abump(z, 0, 0.06, 0.07, 0.16) };
        return abf(g[0] + x, g[1] + y, -1, P, { r: t < 0.5 || l ? 1 : 0 });
      });
    },
    bk: function (c, t, v) { if (v) return splace(c, cp(40), t); var p = cp(40), a = abump(t, 0.1, 0.32, 1.1, 1.5); apool(c, p[0], p[1] + 4, 62 * a, 1); },
    fx: function (c, t, v) {
      if (v) return; var p = cp(40), g = this.G(Math.min(t, 0.94)), u = abump(t, 0.24, 0.5, 1, 1.42), w = Math.sin(t * 9) * 5, whip = KIT.ez(KIT.seg(t, 0.88, 1.02)), q = cp(39);
      cdust(c, t, 0.24, p[0], p[1], 10, 40, 0.5); ebitsAt(c, t, 0.26, p[0], p[1], 9, 60, 0.6, function (i) { cstone(c, 4 + (i % 3) * 2, i % 2 ? "#7a6a5a" : "#5a4c40"); });
      /* stem behind the group, then the coil around it, tip on top */
      if (u > 0.03) { var X = g[0] - 46 * whip, Y = g[1] - 16 - 10 * whip; sgrow(c, [p[0] + 40, p[1] + 8], [p[0] + 66 + w, g[1] - 14], [X + 38, Y + 8], 24, -1, u); if (t > 0.42 && t < 1.02) { var o = KIT.seg(t, 0.42, 0.56) * (1 - KIT.seg(t, 0.94, 1.02)); sgrow(c, [g[0] + 40, g[1] - 4], [g[0] - 6, g[1] + 22], [g[0] - 44, g[1] - 12], 17, 1, o); sgrow(c, [g[0] - 40, g[1] - 20], [g[0] + 4, g[1] - 2], [g[0] + 34, g[1] - 34], 12, -1, o); } }
      cdust(c, t, 1.3, q[0], q[1], 13, 48, 0.55); KIT.ring(c, t, 1.3, q[0], q[1], 58, "#e8dcc0", 0.4, 4);
    },
    st: function (c, t, v) { if (v) strap(c, cp(40), t, 1.05); },
  },
  {
    id: "sleet-whispering-blizzard", n: "Whispering Tide", k: 2, T: 2.3, hit: 1.2, b: [282, 276, 192, 144],
    w: "Shallow black water seeps out of the ground over the whole region. Units stand ankle-deep and can hardly lift their feet. The water stays along the border of the region while it lasts.",
    R: [39, 53, 66], E: [[53, -8, -2], [53, 7, 2], [39, 0, 2]],
    cast: [SFO, SFO, ["monster", "e", "m"]],
    at: function (t) {
      return this.E.map(function (e, i) { var p = cp.apply(null, e), g = abump(t, 0.75, 1, 1.75, 2.1), s = Math.sin(t * 7.5 + i * 1.6) * g, up = Math.max(0, s); return abf(p[0], p[1], i === 2 ? 1 : -1, i === 2 ? { r: 5 * s, y: 5 * g, k: { "k-ll": [-26 * up, -11, 24, 0, -7 * up], "k-lr": [26 * Math.max(0, -s), 12, 24, 0, -7 * Math.max(0, -s)], "k-club": [10 * s, 23, -3] } } : { r: 7 * s, y: 5 * g, k: { "k-ll": [-30 * up, -7, 24, 0, -8 * up], "k-lr": [30 * Math.max(0, -s), 8, 24, 0, -8 * Math.max(0, -s)], "k-spear": [-9 * s, 28, 6], "k-shield": [-20 * g, -20, 11, 0, -6 * g] } }); });
    },
    bk: function (c, t) {
      var a = KIT.seg(t, 0.15, 0.6), open = KIT.ez(KIT.seg(t, 1.75, 2.25)), R = this.R, u = KIT.ez(KIT.seg(t, 0.15, 1)); if (a <= 0) return;
      c.save(); cpath(c, R); c.clip(); var X = cp(53)[0] - 14, Y = cp(53)[1] - 20;
      /* a stain that grows over the whole region, then it gets thin in the middle and stays at the border */
      c.save(); if (u < 1) { c.beginPath(); R.forEach(function (n, i) { var p = cp(n); c.moveTo(p[0] + 130, p[1]); c.ellipse(p[0], p[1], 130 * KIT.ez(KIT.seg(t, 0.12 + i * 0.12, 0.85 + i * 0.12)), 100 * KIT.ez(KIT.seg(t, 0.12 + i * 0.12, 0.85 + i * 0.12)), 0, 0, 6.283); }); c.clip(); }
      c.globalAlpha = 0.74 * (1 - open); c.fillStyle = SW1; c.fillRect(X - 300, Y - 300, 600, 600);
      c.globalAlpha = 0.9 * (1 - open); for (var i = 0; i < 16; i++) { var x = X - 130 + ((i * 71) % 270), y = Y - 130 + ((i * 97) % 290), w = 15 + (i % 3) * 5; KIT.trail(c, [[x - w, y], [x - w / 3, y - 3 + Math.sin(t * 5 + i)], [x + w / 3, y + 2], [x + w, y - 1]], "#3f9c98", 2.4); }
      c.restore();
      /* the band that stays */
      c.save(); cpath(c, R); c.restore(); c.globalAlpha = KIT.seg(t, 0.7, 1.2); c.strokeStyle = SG; c.lineWidth = 36; c.stroke(); c.strokeStyle = "#1d5a60"; c.lineWidth = 32; c.stroke(); c.strokeStyle = SW1; c.lineWidth = 24; c.stroke(); c.restore();
      this.E.forEach(function (e, i) { var p = cp.apply(null, e); srip(c, p[0], p[1], i === 2 ? 36 : 25, t, abump(t, 0.7, 0.9, 1.7, 2)); });
      c.globalAlpha = 1;
    },
    fx: function (c, t) {
      var me = this, a = abump(t, 0.6, 0.85, 1.75, 2.05); if (a > 0) this.E.forEach(function (e, i) { var p = cp.apply(null, e), w = i === 2 ? 30 : 20; c.globalAlpha = 0.86 * a; eoval(c, p[0], p[1] + 2, w, 5.5, SW2); c.globalAlpha = a; eoval(c, p[0], p[1] + 1, w, 5.5, "#8fe0d4", 2, 3.3, 6.1); }); c.globalAlpha = 1;
      [[39, -18, 10], [66, 12, 6], [53, 18, -14], [66, -10, -14], [39, 16, -16]].forEach(function (q, i) { var p = cp.apply(null, q), u = abump(t, 0.75 + i * 0.09, 0.95 + i * 0.09, 1.5, 1.8); if (i % 2) beye(c, p[0], p[1], 14, u, Math.sin(t * 3 + i)); else sgrow(c, p, [p[0] - 14, p[1] - 20], [p[0] + 5 + 5 * Math.sin(t * 8 + i), p[1] - 34], 10, 1, u); });
    },
  },
  {
    id: "sleet-iceberg", n: "Sunken Spire", k: 1, T: 1.8, hit: 1.15, b: [448, 78, 138, 103.5], vs: ["When it triggers", "When you place it"],
    w: ["Tentacles shoot up around the ship, wrap it from below and turn to dark stone. The stone claw stays as long as the ship is Frozen.", "Something moves under the water and is still again. Only you see the sign that stays."],
    cast: [["warship", "e", "m"]],
    L: [[-46, 6, -66, -34, -26, -56, 14], [46, 6, 70, -30, 30, -50, 14], [-18, 14, -34, -22, 4, -24, 12], [22, 14, 44, -10, 10, -14, 11]],
    at: function (t, v) { if (v) return [{ h: 1 }]; var p = cp(88, 0, -3), s = Math.sin(t * 50) * abump(t, 0.4, 0.5, 0.8, 0.95), l = KIT.ez(KIT.seg(t, 0.38, 0.8)); return [abf(p[0], p[1], 1, { x: 2 * s, y: -9 * l + 2 * Math.sin(t * 5) * (1 - l), r: -8 * l + 2 * s, k: { "k-gun": [0, 0, 0, -24, 0] } })]; },
    cl: function (c, t, back) {
      var p = cp(88, 0, -3), st = KIT.seg(t, 0.8, 1.2); c.save(); c.translate(p[0], p[1]);
      this.L.forEach(function (q, i) {
        if (back !== (i < 1)) return; var u = KIT.ez(KIT.seg(t, 0.12 + i * 0.06, 0.52 + i * 0.06)), w = 5 * Math.sin(t * 16 + i) * (1 - st), s = i % 2 ? -1 : 1; if (u <= 0.03) return;
        var a = [q[0], q[1]], b = [q[2] + w, q[3]], d = [q[4], q[5] + w]; sgrow(c, a, b, d, q[6], s, u);
        if (st > 0) { c.globalAlpha = st; var P = bcurve(a, b, d, 14); btaper(c, P, q[6], BA.o, 4); btaper(c, P, q[6], i % 2 ? "#5a6470" : "#6b7682"); btaper(c, P.map(function (z) { return [z[0] - 1.6, z[1] - 2]; }), q[6] * 0.42, "#98a5ae"); [3, 6, 9].forEach(function (j) { KIT.trail(c, [[P[j][0] - 4, P[j][1] - 2], [P[j][0], P[j][1] + 1], [P[j][0] + 3, P[j][1] - 3]], "#23282f", 1.8); }); c.globalAlpha = 1; }
      }); c.restore();
    },
    bk: function (c, t, v) { var p = cp(88, 0, -3); if (v) return splace(c, p, t, 1); apool(c, p[0], p[1] + 2, 74 * KIT.seg(t, 0, 0.3), 0.9 - 0.4 * KIT.seg(t, 1.2, 1.7)); this.cl(c, t, true); },
    fx: function (c, t, v) { if (v) return; var p = cp(88, 0, -3); c.save(); c.translate(p[0], p[1]); csplash(c, t, 0.12, 0, 78, 32, 17); KIT.flash(c, t, 1, 0, -20, 66, "#cfe6e8", 0.25); KIT.ring(c, t, 1.02, 0, 0, 74, "#cfe6e8", 0.4, 4); c.restore(); cdust(c, t, 1.02, p[0], p[1] - 18, 9, 44, 0.45); },
    st: function (c, t, v) { if (v) return strap(c, cp(88, 0, -3), t, 1.05); this.cl(c, t, false); },
  },
  {
    id: "sleet-gift-of-the-deep", n: "Gift of the Deep", k: 1, T: 1.9, hit: 0.75, b: [164, 14, 262, 196.5], own: [111, 93, 110, 92, 112],
    w: "In each of your sea spaces the water glows, and a small tentacle holds up a big wet gold coin and tosses it to your capital. One coin for each space.",
    S: [[111, 9, -2], [93, -14, 0], [110, 6, -2], [92, 0, 4], [112, 0, 4]],
    cast: [["cap1", "o", "c", { nr: 1 }]],
    at: function (t) { var h = 0; for (var i = 0; i < 5; i++) h += abump(t, 1.22 + i * 0.08, 1.25 + i * 0.08, 1.26 + i * 0.08, 1.33 + i * 0.08); return [abf.apply(null, cp(0, 0, 5).concat(1, { sx: 1 + 0.03 * h, sy: 1 - 0.035 * h }))]; },
    bk: function (c, t) { this.S.forEach(function (s, i) { var p = cp.apply(null, s), d = i * 0.08; sunder(c, p[0], p[1], 40, abump(t, d, 0.2 + d, 0.8 + d, 1.2 + d)); }); },
    fx: function (c, t) {
      var K = cp(0, 0, -6); this.S.forEach(function (s, i) {
        var p = cp.apply(null, s), d = i * 0.08, u = abump(t, 0.1 + d, 0.42 + d, 0.78 + d, 1.1 + d), w = 5 * Math.sin(t * 9 + i) * (1 - KIT.seg(t, 0.5, 0.7)), th = abump(t, 0.6 + d, 0.7 + d, 0.76 + d, 0.9 + d), tip = [p[0] + 2 + w - (p[0] < K[0] ? -1 : 1) * 12 * KIT.seg(t, 0.72 + d, 0.8 + d), p[1] - 46 + 9 * th];
        sgrow(c, [p[0] - 5, p[1]], [p[0] - 24, p[1] - 26], tip, 12, 1, u); c.save(); c.translate(p[0], p[1]); csplash(c, t, 0.14 + d, 0, 22, 10, 7); c.restore();
        var f = KIT.seg(t, 0.77 + d, 1.22 + d), q = f <= 0 ? [mix2([p[0] - 5, p[1]], tip, Math.min(1, u * u * 1.05))[0], mix2([p[0] - 5, p[1]], tip, u * u)[1] - 10] : KIT.arcPos(f, tip[0], tip[1] - 10, K[0], K[1], 40);
        if (u > 0.3 || (f > 0 && f < 1)) if (f < 1) scoin(c, q[0], q[1], 11, f > 0 ? Math.cos(f * 12) : 1);
      });
      for (var i = 0; i < 5; i++) KIT.flash(c, t, 1.22 + i * 0.08, K[0], K[1], 26, "#ffe28a", 0.16);
      abnum(c, t, 1.2, K[0], K[1] - 34, "+5g");
    },
  },
  {
    id: "sleet-trawl", n: "Trawl", k: 1, T: 1.8, hit: 0.9, b: [258, 20, 130, 97.5], own: [111, 93], vs: ["2 Event cards", "1 Treasure card"],
    w: ["Two tentacles rise out of the glowing water, each with a card in its grip. The cards fly to your hand.", "Two tentacles lift a dripping treasure chest together. It springs open, and the card inside flies to your hand."],
    cast: [["cap1", "o", "c", { nr: 1 }]],
    at: function () { return [abf.apply(null, cp(0, 0, 5).concat(1, {}))]; },
    bk: function (c, t) { var p = cp(111, 0, -5); sunder(c, p[0], p[1], 78, abump(t, 0, 0.3, 1.1, 1.6)); apool(c, p[0], p[1], 56 * abump(t, 0.05, 0.35, 1.2, 1.6), 1); },
    fx: function (c, t, v) {
      var p = cp(111, 0, -5), u = abump(t, 0.12, 0.6, 1.12, 1.5), w = 3 * Math.sin(t * 8), out = KIT.seg(t, 1.05, 1.6), k; out *= out; c.save(); c.translate(p[0], p[1]); csplash(c, t, 0.2, 0, 56, 22, 14);
      [-1, 1].forEach(function (s) { sgrow(c, [s * 24, 3], [s * 62, -34], v ? [s * 25, -40 + w] : [s * 33, -62 + w * s], 17, s, u); });
      if (v) { if (u > 0.25 && t < 1.5) schest(c, 0, -30 * u + w, 1.25, KIT.ez(KIT.seg(t, 0.72, 0.95)), 1 - KIT.seg(t, 1.3, 1.5)); if (t > 0.8) { k = KIT.ez(KIT.seg(t, 0.8, 1)); scard(c, 0, -40 - 34 * k + 240 * out, 0.62 + 0.38 * k + 0.4 * out, 0, "#e9b44c", 1 - KIT.seg(out, 0.8, 1)); } }
      else [-1, 1].forEach(function (s) { if (u > 0.2) scard(c, s * (40 - 6 * out), -76 * u + w * s + 240 * out, 1 + 0.4 * out, s * 9 * (1 - out), "#2f8f86", (t < 1.05 ? 1 : 1) * (1 - KIT.seg(out, 0.8, 1))); });
      if (u > 0.5) for (var i = 0; i < 6; i++) { var d = (t * 2.2 + i / 6) % 1; c.globalAlpha = (1 - d) * u; eoval(c, -45 + i * 18, -42 + 40 * d, 2.4, 3.8, FOAM); } c.globalAlpha = 1; KIT.flash(c, t, v ? 0.8 : 0.6, 0, -56, 58, v ? "#ffe28a" : SG, 0.28); c.restore();
    },
  },
  {
    id: "sleet-spreading-madness", n: "Spreading Madness", k: 2, T: 2.3, hit: 1.2, b: [212, 200, 122, 91.5],
    w: "The eyes of one enemy start to glow. It grabs its neighbour, and the madness jumps from one to the next through the whole group. Their dice shrink. A small eye above each head stays for the battle.",
    E: [[21, -8], [5, -9], [-1, 6], [16, 7]], O: [[-23, -5], [-17, 8]],
    cast: [SOW, SOW, SFO, SFO, SFO, SFO],
    T0: function (i) { return 0.3 + i * 0.3; },
    at: function (t) {
      var me = this; return this.O.map(function (o) { var p = cp(25, o[0], o[1]); return abf(p[0], p[1], 1, { r: 5, k: { "k-spear": [18, 28, 6] } }); }).concat(this.E.map(function (e, i) {
        var p = cp(25, e[0], e[1]), v = t - me.T0(i), nx = me.E[i + 1], d = nx ? (nx[0] < e[0] ? -1 : 1) : -1, m = KIT.seg(v, 0, 0.2) * (1 - KIT.seg(t, 1.95, 2.25)), g = nx ? abump(v, 0.12, 0.26, 0.32, 0.5) : 0, s = Math.sin(t * 38 + i * 2) * m, f = g > 0.01 ? d : -1;
        return abf(p[0] + d * 9 * g, p[1], f, { x: 2.4 * s, r: 9 * Math.sin(t * 13 + i) * m + f * 0 + 13 * g, y: -3 * Math.abs(s), k: { "k-spear": [30 * m, 28, 30, 3 * m, 0], "k-shield": [(24 + 40 * g) * m, -20, 11, 12 * g, -12 * m], "k-helm": [12 * Math.sin(t * 17 + i) * m, 0, -22] } });
      }));
    },
    fx: function (c, t) {
      var F = this.at(t), me = this; this.E.forEach(function (e, i) { var v = t - me.T0(i), p = cface(F[i + 2], AZ.s, "foot"); sglow(c, p, 0.95, abump(v, 0, 0.14, 1.95 - me.T0(i), 2.2 - me.T0(i)), F[i + 2].f); KIT.ring(c, t, me.T0(i), p[0], p[1], 26, SG, 0.3, 3); if (me.E[i + 1]) { var q = cface(F[i + 3], AZ.s, "foot"), u = KIT.seg(v, 0.12, 0.27), h = abump(v, 0.12, 0.2, 0.28, 0.42); if (h > 0) for (var j = 0; j < 3; j++) { var a = mix2(p, q, Math.max(0, u - 0.24)), b = mix2(p, q, u); c.globalAlpha = h; KIT.trail(c, [a, [(a[0] + b[0]) / 2 + (j - 1) * 3, (a[1] + b[1]) / 2 - 8 + j * 6], b], j === 1 ? "#eafff6" : SG, 3); c.globalAlpha = 1; } } });
      /* the die gets smaller */
      var a = abump(t, 1.35, 1.5, 2, 2.25), G = cp(25, 5, -47), k = KIT.ez(KIT.seg(t, 1.62, 1.78)); if (a > 0) { c.save(); c.translate(G[0], G[1]); c.rotate(0.5 * abump(t, 1.58, 1.68, 1.7, 1.8)); var z = (1.25 - 0.35 * k) * a; c.scale(z, z); c.beginPath(); c.moveTo(0, -20); c.lineTo(17, -7); c.lineTo(14, 13); c.lineTo(0, 21); c.lineTo(-14, 13); c.lineTo(-17, -7); c.closePath(); c.fillStyle = k > 0.5 ? "#1f6b5c" : "#d8574d"; c.fill(); c.lineWidth = 3; c.strokeStyle = BA.o; c.stroke(); c.font = "800 15px Alegreya Sans,system-ui,sans-serif"; c.textAlign = "center"; c.fillStyle = "#fff"; c.fillText(k > 0.5 ? "d8" : "d10", 0, 5); c.restore(); }
    },
    st: function (c, t) { var me = this; this.E.forEach(function (e, i) { var u = KIT.seg(t, me.T0(i) + 0.1, me.T0(i) + 0.3), p = cp(25, e[0], e[1]); if (u > 0) { c.globalAlpha = u; beye(c, p[0], p[1] - 56, 10, u, -0.3); c.globalAlpha = 1; } }); },
  },
  {
    id: "sleet-siren-song", n: "Siren Song", k: 1, T: 2.4, hit: 1.2, b: [96, 206, 142, 106.5], own: [96],
    w: "Green ribbons of sound float out of the sea to an enemy group. Their eyes glow, their weapons sink, and they sleepwalk one after another towards the song.",
    E: [[-8, -6], [6, -4], [0, 5]],
    cast: [SFO, SFO, ["wizard", "e", "s"]],
    at: function (t) {
      return this.E.map(function (e, i) { var h = KIT.ez(KIT.seg(t, 0.5, 0.75)) * (1 - KIT.seg(t, 2.05, 2.3)), w = swalk(t, cp(24, e[0], e[1]), cp(23, e[0] + 3, e[1]), 0.75 + i * 0.14, 1.85 + i * 0.14, i, 11), P = w.P; P.r = 7 * w.s + 5 * h * Math.sin(t * 5 + i); P.k = Object.assign({ "k-ll": [w.s * 24, -7, 24], "k-lr": [-w.s * 24, 8, 24] }, i === 2 ? { "k-staff": [30 * h, 30, 30, 3 * h, 2 * h], "k-hand": [-50 * h, -12, 8] } : sdrop(h)); return abf(w.p[0], w.p[1], -1, P); });
    },
    bk: function (c, t) { var S = cp(96, 8, -4); sunder(c, S[0], S[1], 60, abump(t, 0, 0.3, 1.9, 2.3)); srip(c, S[0], S[1], 40, t, abump(t, 0, 0.2, 1.9, 2.3)); },
    fx: function (c, t) {
      var F = this.at(t), S = cp(96, 8, -6), a = abump(t, 0.15, 0.4, 1.8, 2.2), me = this, G = [(F[0].x + F[1].x) / 2, F[0].y - 28], n = KIT.ez(KIT.seg(t, 0.15, 0.6));
      /* three broad ribbons that wave from the sea to their ears */
      if (a > 0) for (var j = 0; j < 3; j++) { var P = [], i; for (i = 0; i <= 18; i++) { var u = (i / 18) * n, q = mix2(S, G, u); P.push([q[0], q[1] - 34 * Math.sin(u * 3.14) + (j - 1) * 13 * Math.sin(u * 3.14) + 7 * Math.sin(u * 13 - t * 9 + j * 2) * Math.sin(u * 3.14)]); } c.globalAlpha = a * 0.95; KIT.trail(c, P, "#0f3d38", 7.5); KIT.trail(c, P, j === 1 ? "#d8fff4" : j ? "#5fd6b4" : SG, 4.4); }
      c.globalAlpha = 1; F.forEach(function (f, i) { sglow(c, cface(f, AZ.s, me.cast[i][0]), 0.85, abump(t, 0.52 + i * 0.05, 0.7 + i * 0.05, 2, 2.25), -1); }); beye(c, S[0], S[1] + 4, 17, abump(t, 0.1, 0.3, 1.9, 2.2), 0.8);
    },
  },
  {
    id: "sleet-delirium", n: "Delirium", k: 2, T: 2.2, hit: 1.2, b: [394, 226, 126, 94.5],
    w: "A green light flares up in the eyes of the whole enemy group. They sway and hold their heads, their colour drains away, their arms drop, and they stand still and belong to nobody. Their eyes glow for as long as they are Delirious.",
    E: [["foot", -17, -4], ["fighter", 4, -9], ["foot", -5, 7], ["wizard", 16, 5]],
    cast: ["foot", "fighter", "foot", "wizard"].map(function (i) { return [i, "e", "s"]; }).concat(["foot", "fighter", "foot", "wizard"].map(function (i) { return [i, CGREY, "s"]; })),
    P: function (t, i) {
      var e = this.E[i], p = cp(28, e[1], e[2]), v = t - 0.3 - i * 0.1, m = abump(v, 0, 0.12, 0.5, 0.75), h = KIT.ez(KIT.seg(v, 0.62, 0.95)), s = Math.sin(t * 34 + i) * m, j = abump(v, 0.92, 1, 1.02, 1.2);
      return abf(p[0], p[1], 1, { x: 3 * s, r: 7 * Math.sin(t * 15 + i) * m + 6 * h, y: 3 * h - 3 * j, k: e[0] === "foot" ? { "k-spear": [30 * h - 20 * m, 28, 30, 3 * h, 2 * h], "k-shield": [44 * m - 24 * h, -20, 11, 9 * m, -16 * m + 9 * h] } : e[0] === "fighter" ? { "k-lance": [42 * h, -26, 10, 0, 6 * h], "k-l2": [-24 * Math.abs(s), 12, 12] } : { "k-staff": [24 * h - 14 * m, 30, 30, 2 * h, 0], "k-hand": [-80 * m, -12, 8, 4 * m, -10 * m] } });
    },
    at: function (t) { var o = [], i, g; for (i = 0; i < 4; i++) { var F = this.P(t, i); F.P.o = 1; o.push(Object.assign(F, { r: 1 - KIT.seg(t, 0.9 + i * 0.1, 1.3 + i * 0.1) })); } for (i = 0; i < 4; i++) { var H = this.P(t, i); g = KIT.seg(t, 0.9 + i * 0.1, 1.4 + i * 0.1); H.P.o = g; H.r = g; if (g >= 1) o[i].P.o = 0; o.push(H); } return o; },
    fx: function (c, t) {
      var me = this; this.E.forEach(function (e, i) { var F = me.P(t, i), p = cface(F, AZ.s, e[0]), a = abump(t, 0.95 + i * 0.1, 1.1 + i * 0.1, 1.3 + i * 0.1, 1.7 + i * 0.1); KIT.flash(c, t, 0.72 + i * 0.1, p[0], p[1], 26, "#eafff6", 0.18);
        /* the colour runs out of them */
        if (a > 0) for (var j = 0; j < 5; j++) { var u = (t * 1.7 + j / 5) % 1; c.globalAlpha = a * (1 - u * u); eoval(c, F.x + (j - 2) * 7, F.y - 34 + 36 * u, 3.2, 5.4, "#d8574d"); } c.globalAlpha = 1; });
    },
    st: function (c, t) { var me = this; this.E.forEach(function (e, i) { var F = me.P(t, i), v = t - 0.3 - i * 0.1; sglow(c, cface(F, AZ.s, e[0]), 1, akf(v, [0, 0, 0.12, 1, 0.9, 1, 1.3, 0.8]), 1); }); },
  },
  {
    id: "sleet-drowned-dominion", n: "Drowned Dominion", k: 2, T: 2.4, hit: 1.35, b: [128, 4, 310, 232.5], after: [111, 110, 93, 112, 92], ta: 0.85, td: 0.2,
    w: "Dark water spreads from your coast. In every empty sea space next to your land a tentacle rises, holds up a buoy in your colour and plants it, and your border closes around the sea.",
    cast: [["cap1", "o", "c", { nr: 1 }]],
    at: function () { return [abf.apply(null, cp(0, 0, 5).concat(1, {}))]; },
    bk: function (c, t) { var me = this; this.after.forEach(function (n, i) { var d = i * 0.2, a = abump(t, 0.1 + d, 0.4 + d, 0.8 + d, 1.5 + d), p = CMAP.cells[n].p; if (a <= 0) return; c.save(); cpath(c, [n]); c.clip(); c.globalAlpha = 0.62 * a; eoval(c, p[0] * CK, p[1] * CK, 150 * KIT.seg(t, 0.1 + d, 0.6 + d), 110 * KIT.seg(t, 0.1 + d, 0.6 + d), SW1); c.restore(); c.globalAlpha = 1; }); },
    fx: function (c, t) {
      var B = CMAP.buoys || [], me = this, own = CARDS.sleet.own; this.after.forEach(function (n, i) {
        var q = B[i]; if (!q) return; var p = [q[0] * CK, q[1] * CK], d = 0.35 + i * 0.2, u = abump(t, d, d + 0.32, d + 0.75, d + 1.05), h = akf(t, [d + 0.32, 1, d + 0.42, 1.12, d + 0.58, 0]), tip = [p[0] + 3, p[1] - 12 - 42 * h];
        sgrow(c, [p[0] - 15, p[1] + 4], [p[0] - 40, p[1] - 30 - 20 * h], tip, 13, 1, u); if (t > d + 0.12 && t < d + 0.58) { c.save(); c.translate(p[0], p[1] - 46 * h * KIT.seg(t, d + 0.12, d + 0.3)); c.scale(q[3] * CK, q[3] * CK); IT.buoy.f(c, own); c.restore(); }
        c.save(); c.translate(p[0], p[1]); csplash(c, t, d + 0.05, 0, 26, 12, 9); csplash(c, t, d + 0.58, 0, 34, 14, 11); KIT.ring(c, t, d + 0.58, 0, 0, 40, FOAM, 0.35, 3); c.restore();
      });
    },
  },
  {
    id: "sleet-sea-monster", n: "Sea Monster", k: 1, T: 2.2, hit: 1.05, b: [274, 28, 142, 106.5], own: [111, 93], vs: ["When it triggers", "When you place it"],
    w: ["Two green eyes glow in the water. A drowned Monster, covered in seaweed and barnacles, leaps out in a huge arc and lands with its club in the middle of the group.", "Two eyes open under the water and close again. Only you see the sign that stays on the space."],
    E: [[7, -7], [15, 2], [1, 5]],
    cast: [SFO, ["fighter", "e", "s"], SFO, ["monster", "o", "m", { clip: 1 }]],
    M: function (t) {
      var a = cp(111, 0, -3), b = cp(1, -13, 1), u = KIT.seg(t, 0.52, 1), q = abump(t, 1, 1.05, 1.1, 1.3), r = abump(t, 1.45, 1.6, 1.85, 2.1), g = u > 0 && u < 1 ? 1 : 0;
      return abf(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 1, { y: t < 0.52 ? 100 - 34 * KIT.ez(KIT.seg(t, 0.36, 0.5)) : (1 - KIT.ez(KIT.seg(t, 0.52, 0.66))) * 66 - 112 * Math.sin(u * 3.1416), r: akf(t, [0.52, -16, 0.8, -4, 1, 16, 1.25, 6, 1.5, 0]), sx: 1 + 0.12 * q, sy: 1 - 0.16 * q + 0.05 * r, o: t < 0.36 ? 0 : 1, k: { "k-club": [akf(t, [0.5, 0, 0.78, -78, 0.93, -80, 1.03, 46, 1.35, 40, 1.65, 0]), 23, -3], "k-fist": [40 * g + 34 * r, -23, -3], "k-ll": [24 * g, -11, 24], "k-lr": [-28 * g, 12, 24] } }, { r: KIT.seg(t, 1, 1.1), c: u > 0.45 ? 0 : 1 });
    },
    at: function (t, v) { if (v) return [0, 1, 2, 3].map(function () { return { h: 1 }; }); return this.E.map(function (e, i) { var p = cp(1, e[0], e[1]), z = t - 1.03 - 0.03 * i; return abf(p[0], p[1], -1, i === 2 ? abfall(z) : i === 1 && z < 0 ? { k: { "k-l1": [-20 * abump(t, 0.6, 0.75, 0.9, 1.03), -26, 12] }, r: -8 * abump(t, 0.6, 0.75, 0.9, 1.03) } : abhurt(z), { r: i === 2 ? 1 - KIT.seg(z, 0.7, 1.1) : 1 }); }).concat([this.M(t)]); },
    bk: function (c, t, v) { var p = cp(111, 0, -3); if (v) return splace(c, cp(1, 0, 0), t, 0, 1); var a = abump(t, 0.02, 0.2, 0.5, 0.8); sunder(c, p[0], p[1], 56, a); apool(c, p[0], p[1], 50 * abump(t, 0.1, 0.35, 0.6, 1), 1); if (t < 0.5) { c.globalAlpha = a; [-11, 11].forEach(function (x) { eoval(c, p[0] + x, p[1] - 3, 6, 4, "#eafff6"); }); c.globalAlpha = 1; } },
    fx: function (c, t, v) {
      if (v) return; var a = cp(111, 0, -3), b = cp(1, 2, 3); c.save(); c.translate(a[0], a[1]); csplash(c, t, 0.52, 0, 64, 40, 17); KIT.ring(c, t, 0.54, 0, 0, 60, FOAM, 0.4, 4); c.restore();
      KIT.flash(c, t, 1.03, b[0], b[1] - 8, 46, "#ffe0b0", 0.2); KIT.ring(c, t, 1.03, b[0], b[1], 66, "#e8dcc0", 0.42, 5); cdust(c, t, 1.03, b[0], b[1], 12, 46, 0.5); ebitsAt(c, t, 1.03, b[0], b[1] - 4, 9, 58, 0.6, function (i) { cstone(c, 4 + (i % 3) * 2, i % 2 ? "#8d8674" : "#6a6558"); });
      var r = abump(t, 1.5, 1.62, 1.8, 2.05); if (r > 0) { var M = this.M(t), q = abp(M, AZ.m, "", 4, -14); c.globalAlpha = r; for (var i = 0; i < 2; i++) { var u = (t * 3 + i / 2) % 1; eoval(c, q[0], q[1], 18 + 26 * u, 14 + 22 * u, "#d8fff4", 3, -0.7, 0.7); } c.globalAlpha = 1; }
    },
    st: function (c, t, v) { if (v) return strap(c, cp(1), t, 1.05); if (t < 0.6) return; var F = this.M(t), z = AZ.m, M = function (x, y) { return abp(F, z, "", x, y); }, s = Math.sin(t * 14) * 4 * (t < 1.4 ? 1 : 0), i;
      /* seaweed over the shoulders, barnacles, its glowing eyes */
      [[[-27, -4], [-31, 9], [-25, 24]], [[-17, -1], [-20, 12], [-13, 21]], [[18, -2], [23, 9], [18, 21]]].forEach(function (L, j) { var P = L.map(function (q, n) { return M(q[0] + s * n * 0.5, q[1]); }); KIT.trail(c, P, BA.o, 9 * z + 2.4); KIT.trail(c, P, j % 2 ? "#3f8f5a" : "#2c6e4c", 9 * z); });
      [[-8, 8], [6, 14], [-18, -8]].forEach(function (q) { var p = M(q[0], q[1]); eoval(c, p[0], p[1], 6.2 * z, 5.4 * z, "#d9d2bd"); eoval(c, p[0], p[1], 6.2 * z, 5.4 * z, BA.o, 1.6); eoval(c, p[0], p[1], 2.2 * z, 2 * z, "#3d3a36"); });
      sglow(c, cface(F, z, "monster"), 1.15, 0.95, 1); },
  },
  {
    id: "sleet-abyssal-ascension", n: "Abyssal Ascension", k: 3, T: 3.1, hit: 1.75, b: [172, 52, 246, 184.5], vs: ["When you play it", "Your units cross the sea"], own: SDEEP,
    w: ["It gets dark. All your units on the map lift their heads, and their eyes glow. A ring of runes opens at your capital and the Abyssal Herald rises out of dark water. Then the light in their eyes goes out.", "Your land units wade into the sea and are gone. Only a trail of green light shows where they are, until they walk out on the other side."],
    U: [["wizard", 5, -5, 0], ["foot", 5, 7, 3], ["fighter", 1, 0, 0], ["foot", 4, 0, 2], ["foot", 12, -5, 0], ["priest", 12, 7, 2], ["foot", 6, -3, 0]],
    cast: [["cap1", "o", "c", { nr: 1 }]].concat(["wizard", "foot", "fighter", "foot", "foot", "priest", "foot"].map(function (i) { return [i, "o", "s"]; }), [["abherald", "o", "m", { clip: 1 }]]),
    H: function () { return cp(0, 15, 13); },
    at: function (t) {
      var a = abump(t, 0.25, 0.6, 2.35, 2.8), H = this.H(), u = KIT.seg(t, 1.25, 2.55);
      return [abf.apply(null, cp(0, 0, 5).concat(1, {}))].concat(this.U.map(function (q) { var p = cp(q[1], q[2], q[3]), P = craise(q[0] === "fighter" ? "foot" : q[0], 0.8 * a, t); if (q[0] === "fighter") P = { y: -3 * a, r: -7 * a, k: { "k-lance": [0, -26, 10, 0, -9 * a] } }; return abf(p[0], p[1], p[0] > H[0] ? -1 : 1, P); }), [abf(H[0], H[1], 1, t < 1.25 ? { o: 0 } : COME.abherald.at(u), { r: KIT.seg(t, 1.6, 2) })]);
    },
    bk: function (c, t) {
      var H = this.H(), a = abump(t, 0.1, 0.7, 2.2, 2.9), r = abump(t, 0.7, 1.15, 2.1, 2.7), B = this.b.map(function (x) { return x * CK; }), i; abdark(c, B, 0.92 * a, H[0], H[1] - 20, "2,16,18");
      if (r > 0) { apool(c, H[0], H[1], 62 * r, 1); c.save(); c.translate(H[0], H[1]); c.scale(1, 0.4); c.rotate(t * 0.7); c.globalAlpha = r; [78, 60].forEach(function (R, j) { c.beginPath(); c.arc(0, 0, R * KIT.ez(KIT.seg(t, 0.7, 1.1)), 0, 6.283); c.lineWidth = j ? 2.6 : 5; c.strokeStyle = SG; c.stroke(); }); for (i = 0; i < 8; i++) { c.save(); c.rotate(i * 0.7854); c.translate(69, 0); c.strokeStyle = "#eafff6"; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-5, -7); c.lineTo(4, 0); c.lineTo(-5, 7); if (i % 2) { c.moveTo(4, -7); c.lineTo(4, 7); } c.stroke(); c.restore(); } c.restore(); c.globalAlpha = 1; }
    },
    fx: function (c, t) {
      var F = this.at(t), H = this.H(), me = this; this.U.forEach(function (q, i) { sglow(c, cface(F[i + 1], AZ.s, q[0]), 1.05, abump(t, 0.35 + i * 0.05, 0.6 + i * 0.05, 2.35, 2.75), F[i + 1].f); });
      c.save(); c.translate(H[0], H[1]); csplash(c, t, 1.3, 0, 56, 26, 13); KIT.flash(c, t, 1.75, 0, -30, 66, SG, 0.3); KIT.ring(c, t, 2.1, 0, 0, 96, SG, 0.55, 5); c.restore(); sbub(c, t, H[0], H[1] - 4, 48, 60, abump(t, 0.9, 1.2, 1.9, 2.4), 9);
    },
    v1: {
      T: 2.8, hit: 1.3, b: [196, 332, 226, 169.5], own: [137],
      U: [["foot", -8, -3], ["fighter", 6, -5], ["foot", 1, 5]], cast: [["foot", "o", "s", { clip: 1 }], ["fighter", "o", "s", { clip: 1 }], ["foot", "o", "s", { clip: 1 }]],
      X: [[65, 0, 0], [137, -42, 12], [137, 0, 6], [137, 44, 2], [66, 0, 0]],
      way: function (u) { var L = this.X.map(function (q) { return cp.apply(null, q); }), k = Math.min(3.999, Math.max(0, u * 4)), i = Math.floor(k), f = k - i, a = L[Math.max(0, i - 1)], b = L[i], c = L[i + 1], d = L[Math.min(4, i + 2)]; return [0, 1].map(function (j) { return 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f); }); },
      u: function (t, i) { return KIT.seg(t, 0.15 + i * 0.12, 2.15 + i * 0.12); }, deep: function (u) { return KIT.ez(KIT.seg(u, 0.17, 0.33)) * (1 - KIT.ez(KIT.seg(u, 0.67, 0.83))); },
      at: function (t) { var me = this; return this.U.map(function (q, i) { var u = me.u(t, i), p = me.way(u), d = me.deep(u), g = Math.min(KIT.seg(u, 0, 0.05), 1 - KIT.seg(u, 0.95, 1)), s = Math.sin(t * 19 + i * 2) * g; return abf(p[0] + q[1] * CK, p[1] + q[2] * CK, 1, { y: 108 * d - Math.abs(s) * 4, r: 5 * s, o: d > 0.98 ? 0 : 1, k: i === 1 ? { "k-l1": [s * 30, -26, 12], "k-l3": [s * 26, -18, 14], "k-l2": [-s * 30, 12, 12], "k-l4": [-s * 34, 20, 10] } : { "k-ll": [s * 32, -7, 24], "k-lr": [-s * 32, 8, 24], "k-spear": [10 * s, 28, 6] } }, { r: 1 - Math.min(1, d * 3), c: d > 0 ? 1 : 0 }); }); },
      bk: function (c, t) { var me = this; this.U.forEach(function (q, i) { for (var j = 9; j >= 0; j--) { var u = me.u(t - j * 0.045, i), d = me.deep(u), p = me.way(u); if (d <= 0.05) continue; sunder(c, p[0] + q[1] * CK * 0.8, p[1] + q[2] * CK * 0.8, 24 - j * 1.4, d * (1 - j / 11) * 0.8); } var U = me.u(t, i), D = me.deep(U), P = me.way(U); if (D > 0.4) { c.globalAlpha = D; [-5, 5].forEach(function (x) { eoval(c, P[0] + q[1] * CK * 0.8 + x, P[1] + q[2] * CK * 0.8, 3.2, 2.4, "#eafff6"); }); c.globalAlpha = 1; } }); },
      fx: function (c, t) { var me = this, F = this.at(t); this.U.forEach(function (q, i) { var u = me.u(t, i), d = me.deep(u); if (d > 0.03 && d < 0.97) { srip(c, F[i].x, F[i].y, 27, t, 1); c.globalAlpha = 1; eoval(c, F[i].x, F[i].y, 22, 6, "#bff3ea", 2.6); } [0.24, 0.72].forEach(function (z, j) { var t0 = 0.15 + i * 0.12 + 2 * z, p = me.way(z); c.save(); c.translate(p[0] + q[1] * CK, p[1] + q[2] * CK); csplash(c, t, t0, 0, 30, 15, 10); c.restore(); }); sglow(c, cface(F[i], AZ.s, q[0]), 0.8, d > 0.7 ? 0 : abump(t, 0.05, 0.25, 2.3, 2.6), 1); }); },
    },
  },
] };
/* a big coin, sx = how it turns */
function scoin(c, x, y, r, sx) { c.save(); c.translate(x, y); c.scale(Math.max(0.16, Math.abs(sx)), 1); eoval(c, 0, 0, r + 1.6, r + 1.6, BA.o); eoval(c, 0, 0, r, r, "#f2bf3e"); eoval(c, 0, 0, r * 0.62, r * 0.62, "#c88a1e", 2.2); eoval(c, -r * 0.35, -r * 0.4, r * 0.22, r * 0.2, "#fff3b8"); c.restore(); }
function scard(c, x, y, z, r, col, a) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate((r * Math.PI) / 180); c.scale(z, z); var R = function (x, y, w, h, q) { c.beginPath(); c.moveTo(x + q, y); c.arcTo(x + w, y, x + w, y + h, q); c.arcTo(x + w, y + h, x, y + h, q); c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + w, y, q); c.closePath(); }; R(-13, -18, 26, 36, 4); c.fillStyle = BA.o; c.fill(); R(-11, -16, 22, 32, 3); c.fillStyle = "#f4ead6"; c.fill(); c.fillStyle = col; c.fillRect(-8.5, -13, 17, 15); KIT.trail(c, [[-7, 7], [7, 7]], "#7d6a4c", 2.2); KIT.trail(c, [[-7, 12], [3, 12]], "#7d6a4c", 2.2); c.restore(); c.globalAlpha = 1; }
function schest(c, x, y, z, u, a) { c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(z, z); var P = function (d, f) { var p = new Path2D(d); c.fillStyle = f; c.fill(p); c.lineWidth = 2.6; c.strokeStyle = BA.o; c.stroke(p); }; c.save(); c.translate(-18, -4); c.rotate(-1.15 * u); c.translate(18, 4); P("M-19-4C-19-18 19-18 19-4Z", "#8a5a30"); P("M-4-14H4V-4H-4Z", "#e0a83a"); c.restore(); if (u > 0.2) { eoval(c, 0, -5, 15, 5, "#ffdf6b"); } P("M-19-4H19V14H-19Z", "#74492a"); P("M-19-4H19V1H-19Z", "#e0a83a"); P("M-4-5H4V6H-4Z", "#ffdf6b"); c.restore(); c.globalAlpha = 1; }
