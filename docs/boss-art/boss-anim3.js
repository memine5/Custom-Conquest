/* ===== World bosses, third batch: Crypt Sovereign, The Void Weaver, Packlord Gnarl, The Dread Conductor, The Pale Eclipse, The Sworn Paladin, The Archfey Patron =====
   Same tables and helpers as boss-anim.js and boss-anim2.js. New here: S.night = the attack of the Pale Eclipse on an even turn (nn = its text). */
["undead", "stars", "beast", "chord", "eclipse", "oath", "pact"].forEach(function (id) { BOSSES.push(id); UNITART[id] = { n: BOSSART[id].n.replace(/^The /, ""), bs: 1, m: "" }; });
/* ----- things to draw ----- */
/* a hand of bones that comes out of the ground at x, y: h = how high, lean = to the side at the top, cl = 0 open to 1 closed, s = size */
function bhand(c, x, y, h, lean, cl, s, d) {
  if (h < 2) return;
  var tx = x + lean, ty = y - h, i, a = Math.atan2(lean, h), f;
  eline(c, [[x - 3 * s, y + 2], [tx - 2.4 * s, ty + 6 * s]], "#d8d2b8", 3.4 * s); eline(c, [[x + 3 * s, y + 2], [tx + 2.4 * s, ty + 6 * s]], "#e9e4cf", 3.4 * s);
  c.save(); c.translate(tx, ty); c.rotate(a); c.scale(s * (d || 1), s);
  for (i = 0; i < 4; i++) { f = (i - 1.5) * 0.3 * (1 - 0.6 * cl); var L = 13 - Math.abs(i - 1.3) * 1.6, x1 = (i - 1.5) * 4 + Math.sin(f) * L, y1 = -5 - Math.cos(f) * L, g = f + 0.35 + 2 * cl; eline(c, [[(i - 1.5) * 4, -4], [x1, y1], [x1 + Math.sin(g) * 11, y1 - Math.cos(g) * 11]], "#e9e4cf", 3.6); }
  f = -1.1 + 1.6 * cl; eline(c, [[-7, 2], [-7 + Math.sin(f) * 9, 1 - Math.cos(f) * 9], [-7 + Math.sin(f) * 9 + 6 * cl, -7 - Math.cos(f) * 9]], "#d8d2b8", 3.6);
  eoval(c, 0, 0, 10.5, 8.5, BA.o); eoval(c, 0, 0, 9, 7, "#e9e4cf"); c.restore();
}
/* a gravestone that rises, u = how far */
function btomb(c, x, y, w, h, u) {
  if (u <= 0) return;
  c.save(); c.beginPath(); c.rect(x - w * 2, y - h * 2, w * 4, h * 2 + 3); c.clip(); c.translate(x, y + h * (1 - u));
  var go = function (k) { c.beginPath(); c.moveTo(-w - k, 6); c.lineTo(-w - k, -h * 0.62); c.bezierCurveTo(-w - k, -h - k * 1.2, w + k, -h - k * 1.2, w + k, -h * 0.62); c.lineTo(w + k, 6); c.closePath(); };
  go(2); c.fillStyle = BA.o; c.fill(); go(0); c.fillStyle = "#8d9593"; c.fill(); c.save(); c.clip(); c.fillStyle = "#626a68"; c.fillRect(w * 0.5, -h, w, h + 6); c.restore();
  KIT.trail(c, [[0, -h * 0.72], [0, -h * 0.3]], "#3b403f", 4); KIT.trail(c, [[-w * 0.36, -h * 0.58], [w * 0.36, -h * 0.58]], "#3b403f", 4); c.restore();
}
/* a small green fire of the dead */
function bgreen(c, x, y, h, w, sway) { if (h < 1) return; [["#2f7a2a", 1], ["#8ee04a", 0.74], ["#eaffb0", 0.38]].forEach(function (q) { var H = h * q[1], V = w * q[1]; c.beginPath(); c.moveTo(x - V, y); c.quadraticCurveTo(x - V * 1.1, y - H * 0.5, x + sway * q[1], y - H); c.quadraticCurveTo(x + V * 1.1, y - H * 0.45, x + V, y); c.closePath(); c.fillStyle = q[0]; c.fill(); }); }
/* a star that falls from x0, y0 to x1, y1, u = 0 to 1 */
function bfall(c, x0, y0, x1, y1, u, r, col) {
  if (u <= 0 || u >= 1) return;
  u = u * u * 0.6 + u * 0.4; var X = x0 + (x1 - x0) * u, Y = y0 + (y1 - y0) * u, b = Math.max(0, u - 0.34), A = [x0 + (x1 - x0) * b, y0 + (y1 - y0) * b];
  c.globalAlpha = 0.5; KIT.trail(c, [A, [X, Y]], col, r * 1.5); c.globalAlpha = 0.9; KIT.trail(c, [[(A[0] + X) / 2, (A[1] + Y) / 2], [X, Y]], "#fff3b8", r * 0.7); c.globalAlpha = 1;
  estar(c, X, Y, r * 1.9 + 2.4, BA.o); estar(c, X, Y, r * 1.9, "#ffe27a"); eoval(c, X, Y, r * 0.5, r * 0.5, "#fff");
}
/* a round web, u = how much of it is spun, a = see-through */
function bweb(c, x, y, r, u, a, sq) {
  if (u <= 0 || a <= 0) return;
  c.save(); c.translate(x, y); c.scale(sq || 1, 1); c.globalAlpha = a; var i, j, L = r * Math.min(1, u * 2), W = KIT.seg(u, 0.35, 1);
  [["#5b3fa8", 4], ["#efe9ff", 1.8]].forEach(function (q) {
    for (i = 0; i < 8; i++) KIT.trail(c, [[0, 0], [Math.cos(i * 0.785) * L, Math.sin(i * 0.785) * L]], q[0], q[1]);
    for (j = 1; j < 4; j++) { var p = [], R = (r * j) / 3.4, n = 8 * KIT.cl(W * 3 - j + 1); for (i = 0; i <= Math.floor(n); i++) p.push([Math.cos(i * 0.785) * R, Math.sin(i * 0.785) * R]); if (p.length > 1) KIT.trail(c, p, q[0], q[1]); }
  });
  for (i = 0; i < 8; i++) if (W > i / 8) estar(c, Math.cos(i * 0.785) * r, Math.sin(i * 0.785) * r, 7, "#ffe27a"); c.restore(); c.globalAlpha = 1;
}
/* four claws through the air: from top right to bottom left (f = -1: mirrored) */
function bclaw(c, t, t0, x, y, L, f, col) { for (var i = 0; i < 4; i++) bcut(c, t, t0 + i * 0.012, x + (i - 1.5) * L * 0.3 * f, y + (i - 1.5) * 4, f > 0 ? 2.15 : 0.99, L * (1 - 0.13 * Math.abs(i - 1.5)), col); }
/* a howl: three rings that open */
function bhowl(c, t, t0, x, y, r, col, dir) { for (var i = 0; i < 3; i++) { var u = KIT.seg(t, t0 + i * 0.13, t0 + 0.6 + i * 0.13); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; c.lineWidth = 5 * (1 - u) + 1; c.strokeStyle = col; c.beginPath(); c.arc(x, y, 8 + r * u, dir - 0.8, dir + 0.8); c.stroke(); } } c.globalAlpha = 1; }
function bpaw(c, x, y, r, a, col) { if (a <= 0) return; c.globalAlpha = a; [[0, 0.1, 0.62, 0.4], [-0.72, -0.3, 0.24, 0.2], [-0.27, -0.56, 0.24, 0.2], [0.27, -0.56, 0.24, 0.2], [0.72, -0.3, 0.24, 0.2]].forEach(function (q) { eoval(c, x + q[0] * r, y + q[1] * r, q[2] * r, q[3] * r, col); }); c.globalAlpha = 1; }
function bleaf(c, r, i) { c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r * 0.9, r, 0); c.quadraticCurveTo(0, r * 0.9, -r, 0); c.closePath(); c.fillStyle = ["#7fae4a", "#c9862e", "#5c8a3a"][i % 3]; c.fill(); c.lineWidth = 1.5; c.strokeStyle = BA.o; c.stroke(); }
/* a note, k = 1: two notes with a beam */
function bnote(c, x, y, z, a, k, col) {
  if (a <= 0) return;
  c.save(); c.translate(x, y); c.scale(z, z); c.globalAlpha = a;
  [[BA.o, 1.7, 5], [col || "#8be04e", 0, 2.4]].forEach(function (q) { eoval(c, -3, 6, 4.6 + q[1], 3.5 + q[1], q[0]); KIT.trail(c, k ? [[1, 5], [1, -10], [14, -13], [14, 2]] : [[1, 5], [1, -10], [8, -6], [8, -1]], q[0], q[2]); if (k) eoval(c, 10, 3, 4.6 + q[1], 3.5 + q[1], q[0]); });
  c.restore(); c.globalAlpha = 1;
}
/* five lines of music between x0 and x1 that wave; a0, a1 = height of the wave at both ends */
function bstaff(c, t, x0, x1, y0, y1, gap0, gap1, wv, a, w) {
  if (a <= 0 || x1 - x0 < 6) return;
  var i, j, n = 16, p; [["#17121c", w + 2.6, 0.55 * a], ["#c9f7a4", w, a]].forEach(function (q) { c.globalAlpha = q[2]; for (i = 0; i < 5; i++) { p = []; for (j = 0; j <= n; j++) { var u = j / n; p.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + (i - 2) * (gap0 + (gap1 - gap0) * u) + Math.sin(u * 8 - t * 11) * wv * (0.3 + u)]); } KIT.trail(c, p, q[0], q[1]); } }); c.globalAlpha = 1;
}
/* the sun (night = 0) or the crescent moon */
function bsun(c, x, y, r, turn) { for (var i = 0; i < 9; i++) { var a = turn + i * 0.698; c.beginPath(); c.moveTo(x + Math.cos(a - 0.19) * r * 1.2, y + Math.sin(a - 0.19) * r * 1.2); c.lineTo(x + Math.cos(a) * r * 1.72, y + Math.sin(a) * r * 1.72); c.lineTo(x + Math.cos(a + 0.19) * r * 1.2, y + Math.sin(a + 0.19) * r * 1.2); c.closePath(); c.fillStyle = "#ffcf5a"; c.fill(); c.lineWidth = 1.6; c.strokeStyle = BA.o; c.stroke(); } eoval(c, x, y, r + 1.6, r + 1.6, BA.o); eoval(c, x, y, r, r, "#ffcf5a"); eoval(c, x - r * 0.2, y - r * 0.2, r * 0.6, r * 0.6, "#ffe9a0"); }
function bmoon(c, x, y, r, turn) { var go = function (k) { c.beginPath(); c.arc(0, 0, r + k, 0.75, 5.53); c.quadraticCurveTo(-r * 0.35, 0, Math.cos(0.75) * (r + k), Math.sin(0.75) * (r + k)); c.closePath(); }; c.save(); c.translate(x, y); c.rotate(turn); go(1); c.lineWidth = 3; c.strokeStyle = BA.o; c.stroke(); c.fillStyle = "#e6edff"; c.fill(); c.restore(); }
/* a pillar of light from the sky down to y */
function bpillar(c, x, y, w, a, t) {
  if (a <= 0) return;
  [[1.5, 0.22, "#ffd76a"], [1, 0.4, "#ffe9a0"], [0.45, 0.75, "#fffbe8"]].forEach(function (q) { var W = w * q[0] * (0.5 + 0.5 * Math.min(1, a)); c.globalAlpha = q[1] * a; c.fillStyle = q[2]; c.fillRect(x - W, y - 320, W * 2, 320); eoval(c, x, y, W, W * 0.24, q[2]); });
  for (var i = 0; i < 9; i++) { var u = (t * 0.9 + KIT.rnd(i)) % 1; c.globalAlpha = a * Math.sin(u * 3.14); estar(c, x + (KIT.rnd(i + 4) - 0.5) * w * 2, y - 150 * u, 4, "#fff"); }
  c.globalAlpha = 1;
}
/* light that breaks out of the ground, u = 0 to 1 */
function bdawn(c, x, y, t, t0, w, h) {
  var u = abump(t, t0, t0 + 0.12, t0 + 0.3, t0 + 0.75); if (u <= 0) return;
  for (var i = 0; i < 7; i++) { var s = (i - 3) / 3, H = h * (1 - 0.42 * Math.abs(s)) * u, X = x + s * w; [["#ffc93c", 0.7, 9], ["#fff8d8", 0.9, 4]].forEach(function (q) { c.globalAlpha = q[1] * Math.min(1, u * 1.4); c.beginPath(); c.moveTo(X - q[2], y + 2); c.lineTo(X + s * 26 * u, y - H); c.lineTo(X + q[2], y + 2); c.closePath(); c.fillStyle = q[0]; c.fill(); }); }
  c.globalAlpha = 1;
}
/* a sword with its point down, x, y = the point */
function bsword(c, x, y, z, r, a) {
  if (a <= 0) return;
  c.save(); c.translate(x, y); c.rotate(r); c.scale(z, z); c.globalAlpha = a; c.beginPath(); [[0, 0], [-5, -8], [-5, -50], [5, -50], [5, -8]].forEach(function (q, i) { c[i ? "lineTo" : "moveTo"](q[0], q[1]); }); c.closePath(); c.fillStyle = "#eef6ff"; c.fill(); c.lineWidth = 2.2; c.strokeStyle = BA.o; c.stroke(); KIT.trail(c, [[1.6, -7], [1.6, -48]], "#b4c8de", 2.6);
  eline(c, [[-11, -51], [11, -51]], "#e8b93f", 4); eline(c, [[0, -54], [0, -64]], "#6d4a2a", 4); eoval(c, 0, -67, 4.6, 4.6, BA.o); eoval(c, 0, -67, 3.4, 3.4, "#e8b93f"); c.restore(); c.globalAlpha = 1;
}
/* small things that show up many at a time are drawn once and kept: 48 x 48 around the middle, four times as sharp */
var BSPR = {};
function bspr(c, k, x, y, sx, sy, fn) { var e = BSPR[k]; if (!e) { e = BSPR[k] = document.createElement("canvas"); e.width = e.height = 192; var g = e.getContext("2d"); g.lineCap = g.lineJoin = "round"; g.setTransform(4, 0, 0, 4, 96, 96); fn(g); } c.drawImage(e, x - 24 * sx, y - 24 * sy, 48 * sx, 48 * sy); }
/* a butterfly */
function bfly2(c, x, y, z, flap, a, i) { if (a <= 0) return; var k = (i || 0) % 2; c.save(); c.translate(x, y); c.rotate(((i || 0) % 3 - 1) * 0.35); c.globalAlpha = a; bspr(c, "fly" + k, 0, 0, z * (0.35 + 0.65 * Math.abs(flap)), z, function (c) { [-1, 1].forEach(function (s) { [[7.5, -4, 7, 6], [5.6, 5, 5, 4.4]].forEach(function (q) { eoval(c, s * q[0], q[1], q[2] + 1.3, q[3] + 1.3, BA.o); eoval(c, s * q[0], q[1], q[2], q[3], k ? "#f0c8ff" : "#c88af5"); }); eoval(c, s * 8, -4, 2.4, 2.2, "#6fe0c8"); }); KIT.trail(c, [[0, -6], [0, 8]], BA.o, 3); }); c.restore(); c.globalAlpha = 1; }
/* butterflies that scatter from x, y */
function bflies(c, t, t0, x, y, n, sp, dur) { for (var i = 0; i < n; i++) { var u = KIT.seg(t, t0 + i * 0.02, t0 + dur + i * 0.02), a = i * 2.4; if (u > 0 && u < 1) bfly2(c, x + Math.cos(a) * sp * u + Math.sin(u * 8 + i) * 8, y + Math.sin(a) * sp * 0.5 * u - sp * 0.55 * u * u, 0.7 + 0.4 * KIT.rnd(i), Math.sin(t * 24 + i * 2), Math.min(1, (1 - u) * 3), i); } }
function bshroom(c, x, y, z, u) { if (u <= 0) return; bspr(c, "shroom", x, y, z * u, z * u, function (c) { eline(c, [[0, 0], [0, -7]], "#f3ead8", 5); c.beginPath(); c.moveTo(-10, -7); c.bezierCurveTo(-9, -20, 9, -20, 10, -7); c.closePath(); c.fillStyle = "#e0486a"; c.fill(); c.lineWidth = 2; c.strokeStyle = BA.o; c.stroke(); eoval(c, -4, -11, 1.8, 1.8, "#fff"); eoval(c, 3, -13, 1.6, 1.6, "#fff"); }); }
function bpaper(c, z, i) { c.fillStyle = "#f6ecd0"; c.strokeStyle = BA.o; c.lineWidth = 1.6; c.beginPath(); c.rect(-7 * z, -9 * z, 14 * z, 18 * z); c.fill(); c.stroke(); KIT.trail(c, [[-4 * z, -4 * z], [4 * z, -4 * z]], "#7a6a48", 1.3); KIT.trail(c, [[-4 * z, 0], [4 * z, 0]], "#7a6a48", 1.3); if (i % 2) eoval(c, 3 * z, 5 * z, 2.6 * z, 2.6 * z, "#d8344e"); }
/* legs of the spider: g = how much they move, a = beat; two sets of four take turns */
function bspid(k, a, g) { for (var i = 1; i < 5; i++) [["k-r", 1], ["k-l", -1]].forEach(function (q) { var s = Math.sin(a + ((i + (q[1] > 0 ? 0 : 1)) % 2) * 3.14); k[q[0] + i] = [9 * s * g, q[1] * 10, 4, 0, -5 * Math.max(0, s) * g]; }); return k; }
/* the same turn for all legs of a side: out = away from the body */
function bspread(k, r, dy) { for (var i = 1; i < 5; i++) { k["k-r" + i] = [r, 10, 4, 0, dy || 0]; k["k-l" + i] = [r, 10, 4, 0, dy || 0]; } return k; }

/* ---------------------------------------------------------------- attacks ---------------------------------------------------------------- */
ATK.undead = {
  n: "raises its staff, and hands of bone reach out of the ground and grasp everyone", hn: "tears itself free", hit: 1.8, end: 3.1, lag: 0.12,
  grab: function (t) { var a = abump(t, 1.42, 1.6, 1.8, 1.9); return { x: Math.sin(t * 60) * 2.6 * a, r: Math.sin(t * 47) * 3 * a, y: 4 * a }; },
  slain: {
    n: "is dragged down into the grave", t: 1.6,
    at: function (v) { var u = KIT.seg(v, 0.3, 1.05), s = Math.sin(v * 44) * abump(v, 0, 0.1, 0.8, 1); return { x: 3 * s, r: 5 * s, sy: Math.max(0.02, 1 - u * u), sx: 1 - 0.25 * u, o: v < 1.05 ? 1 : 0 }; },
    fx: function (c, v, z, col, S) { if (S && S.tb) return; chole2(c, ART, ARG + 1, 40 * z, abump(v, 0.05, 0.3, 1.1, 1.5)); KIT.burst(c, v, 1.02, ART, ARG - 4, ["#8ee04a", "#eaffb0"], 12, 50, 0.5, 3.6); cdust(c, v, 0.95, ART, ARG, 8, 42 * z, 0.55); },
  },
  at: function (t, S) {
    var n = S ? 0.12 * (S.xs.length - 1) : 0, a = abump(t, 0.2, 0.62, 0.86, 0.98), g = akf(t, [0.98, 0, 1.3, 0.6, 1.62, 0.7, 1.8, 1.3, 2.3 + n, 1.3, 2.85 + n, 0]), q = abump(t, 0.94, 1, 1.05, 1.25);
    return { y: -7 * a + 3 * q, sy: 1 - 0.04 * q, r: -3 * a + 3 * Math.min(1, g), k: { "k-al": [9 * a, -20, -4, 6 * a, -15 * a + 3 * q], "k-ar": [-62 * Math.min(1, g) - 9 * a, 20, -4], "k-fire": [0, -42, -34, 0, 0, 1 + 0.6 * a + 0.35 * Math.min(1, g)], "k-head": [-6 * a + 5 * Math.min(1, g), 0, -14, 0, -2 * a], "k-crown": [0, 0, 0, 0, -4 * q], "k-xf": [0, 0, 0, 0, -9 * a - 4 * g], "k-xb": [0, 0, 42, 0, 0, 1 + 0.04 * a] } };
  },
  fx: function (c, t, S) {
    var P = this.at(t, S), m = apt(P, "k-al", -42, -52), i, z = S.z;
    KIT.flash(c, t, 0.98, ARA - 40 * z, ARG, 60, "#8ee04a", 0.3); KIT.ring(c, t, 0.98, ARA - 40 * z, ARG, 90, "#8ee04a", 0.5, 5); cdust(c, t, 0.98, ARA - 40 * z, ARG, 6, 30, 0.4);
    KIT.burst(c, t, 0.62, m[0], m[1], ["#8ee04a", "#eaffb0"], 9, 46, 0.45, 3.4);
    S.xs.forEach(function (x, j) {
      var h = S.ht[j], X = S.miss ? x - 34 : x, a = abump(t, h - 0.72, h - 0.42, h + (S.kill ? 0.5 : 0.12), h + (S.kill ? 1 : 0.6)), k = KIT.ez(KIT.seg(t, h - 0.36, h - 0.02)) * (1 - KIT.seg(t, h + 0.14, h + 0.34) * (S.kill ? 0 : 1)), y = ARG + 1, u;
      /* a green light runs through the ground */
      u = KIT.seg(t, 1, h - 0.7); if (u > 0 && u < 1) { var G = ARA - 30 + (X - ARA + 30) * u; for (i = 0; i < 6; i++) if (G - i * 11 > ARA - 30) { c.globalAlpha = 1 - i / 7; eoval(c, G - i * 11, ARG + 2, 11, 3.6, i ? "#5fae35" : "#d8ff9a"); } c.globalAlpha = 1; }
      if (a > 0) { eoval(c, X, y, 46 * Math.min(1, a * 1.4), 7 * a, "#2a211c"); eoval(c, X, y, 38 * Math.min(1, a * 1.4), 4.6 * a, "#8ee04a"); }
      cdust(c, t, h - 0.7, X, ARG, 9, 44, 0.5);
      var hs = S.big ? 1.45 : 1.15, H = (S.big ? 62 : 48) * a, sink = S.kill && !S.tb ? 46 * KIT.ez(KIT.seg(t, h + 0.3, h + 1)) : 0;
      [[-34, 20, 1, 1], [34, -20, 1, -1], [-19, 6, 0.62, 1], [20, -7, 0.66, -1]].concat(S.big ? [[-48, 22, 1.25, 1], [48, -22, 1.25, -1]] : []).forEach(function (q, i) { bhand(c, X + q[0], y, Math.max(0, H * q[2] - sink * q[2]), q[1] * k * (S.miss ? 0.5 : 1), k, hs * (i > 1 && i < 4 ? 0.8 : 1), q[3]); });
      if (S.miss) { KIT.spark(c, t, h, x - 26, ARG - 34, 13, "#e9e4cf"); c.save(); c.translate(0, ARG); bbits(c, t, h, X, -34, 9, 56, 0.7, function () { eline(c, [[-5, 0], [5, 0]], "#e9e4cf", 3.4); }); c.restore(); return; }
      KIT.flash(c, t, h, x, ARG - 38, 62, "#c8ff8a", 0.26); KIT.burst(c, t, h, x, ARG - 38, ["#8ee04a", "#eaffb0", "#5fae35"], 16, 76, 0.55, 4.4); KIT.ring(c, t, h, x, ARG, 66, "#8ee04a", 0.45, 5);
      if (S.big) for (i = 0; i < 5; i++) bgreen(c, x + (i - 2) * 22, ARG + 2, 58 * abump(t, h + i * 0.02, h + 0.12, h + 0.35, h + 0.8), 8, 6 * Math.sin(t * 18 + i));
      if (!S.kill || S.tb) { c.save(); c.translate(0, ARG); bbits(c, t, h + 0.16, x, -34, 9, 66, 0.7, function () { eline(c, [[-5, 0], [5, 0]], "#e9e4cf", 3.4); }); c.restore(); }
    });
  },
};
/* a dark hole in the ground */
function chole2(c, x, y, w, a) { if (a <= 0) return; eoval(c, x, y, w * a + 2, w * 0.2 * a + 2, "#5f4a34"); eoval(c, x, y, w * a, w * 0.17 * a, "#160f12"); }
ATK.stars = {
  n: "pulls at its threads, and stars fall out of the sky", hit: 1.8, end: 3, lag: 0.13, pre: [1.32, 1.56],
  at: function (t, S) {
    var a = abump(t, 0.15, 0.55, 0.95, 1.2), n = S ? 0.13 * (S.xs.length - 1) : 0, p = akf(t, [1.05, 0, 1.24, 1, 1.4, 0.55, 1.6, 0.8, 1.8, 1.25, 2.1 + n, 1, 2.6 + n, 0]), w = Math.sin(t * 22) * a, k = {};
    bspread(k, 0, 0); k["k-r4"] = [-34 * a + 26 * p + 7 * w, 10, -6, 0, -8 * a]; k["k-l4"] = [-34 * a + 26 * p - 7 * w, 10, -6, 0, -8 * a]; k["k-r1"] = [-12 * a + 8 * p, 12, 0]; k["k-l1"] = [-12 * a + 8 * p, 12, 0];
    k["k-ab"] = [0, 0, -6, 0, -3 * a, 1 + 0.1 * a + 0.04 * p]; k["k-head"] = [0, 0, 4, 0, 4 * p]; k["k-fg"] = [0, 0, 18, 0, 2 * p]; k["k-th"] = [0, 0, 22, 0, 0, 1 - 0.35 * a]; k["k-xb"] = [8 * a - 6 * p, 0, -26, 0, 0, 1 + 0.08 * a]; k["k-xf"] = [0, 0, 0, 0, -6 * a];
    return { y: -13 * a + 5 * p, r: -4 * a + 3 * p, k: k };
  },
  fx: function (c, t, S) {
    var P = this.at(t, S), i, z = S.z, m = apt(P, "", 0, -34), a = abump(t, 0.3, 0.6, 1.1, 1.5);
    for (i = 0; i < 9; i++) { var q = i * 2.4, u = (t * 1.1 + KIT.rnd(i)) % 1; c.globalAlpha = a * Math.sin(u * 3.14); estar(c, m[0] + Math.cos(q) * (30 + 40 * u) * z, m[1] + Math.sin(q) * (30 + 40 * u) * z, 6, i % 2 ? "#ffe27a" : "#cfc4ff"); } c.globalAlpha = 1;
    S.xs.forEach(function (x, j) {
      var h = S.ht[j], X = S.miss ? x - 28 : x, y = ARG - 40, up = ARG - 168, b = abump(t, h - 1, h - 0.7, h + 0.1, h + 0.6);
      /* the constellation the stars fall from, with threads to the spider */
      var st = [[-30, 0], [-12, -13], [6, 3], [26, -9], [38, 8]].map(function (q) { return [x + q[0] - 20, up + q[1]]; });
      if (b > 0) { c.globalAlpha = 0.8 * b; KIT.trail(c, st, "#cfc4ff", 2); c.globalAlpha = 0.42 * b; KIT.trail(c, [[m[0] + 20 * z, m[1] - 30 * z], st[0]], "#cfc4ff", 1.8); c.globalAlpha = b; st.forEach(function (q, i) { estar(c, q[0], q[1], 7 + 2 * Math.sin(t * 9 + i), "#ffe27a"); }); c.globalAlpha = 1; }
      [[-0.48, -14, 5], [-0.24, 14, 5.6], [0, 0, S.big ? 12 : 9.4]].forEach(function (q, i) { var T = h + q[0], X1 = X + q[1], Y1 = i < 2 ? y + 6 : y; bfall(c, st[i * 2][0] - 34, st[i * 2][1], X1, Y1, KIT.seg(t, T - 0.36, T), q[2], "#9a7bff"); KIT.burst(c, t, T, X1, Y1, ["#ffe27a", "#fff", "#cfc4ff"], i < 2 ? 7 : 18, i < 2 ? 36 : 90, i < 2 ? 0.35 : 0.6, 4); KIT.flash(c, t, T, X1, Y1, i < 2 ? 24 : 64, "#ffe9a0", 0.24); });
      if (S.miss) { KIT.spark(c, t, h, x - 26, y, 12, "#ffe27a"); return; }
      KIT.ring(c, t, h, x, ARG, 74, "#cfc4ff", 0.5, 5); c.save(); c.translate(0, ARG); bbits(c, t, h, x, -30, 7, 72, 0.75, function () { estar(c, 0, 0, 9, BA.o); estar(c, 0, 0, 7, "#ffe27a"); }); c.restore();
      /* the Worldbound one: more stars, all around */
      if (S.big) for (i = 0; i < 6; i++) { var T = h - 0.3 + i * 0.1, X2 = x + (KIT.rnd(i + j) - 0.5) * 96; bfall(c, X2 - 62, up - 20, X2, ARG, KIT.seg(t, T - 0.32, T), 4.6, i % 2 ? "#e06ad0" : "#9a7bff"); KIT.burst(c, t, T, X2, ARG - 2, ["#ffe27a", "#e06ad0"], 6, 34, 0.35, 3); }
    });
  },
};
ATK.beast = {
  n: "goes on a rampage and claws at everyone three times", hit: 1.8, end: 3, lag: 0.09, pre: [1.16, 1.48],
  at: function (t, S) {
    var far = S && S.xs.length > 1 ? 1 : 0, W = (S ? S.xs[0] : ART) - ARA - 26 + 58 * far, g = akf(t, [0.62, 0, 1.04, 1, 2.2, 1, 2.72, 0]), w = abump(t, 0.12, 0.4, 0.56, 0.72), L = 0, i, s = 0, run = abump(t, 0.6, 0.7, 0.95, 1.06) + abump(t, 2.2, 2.32, 2.58, 2.72);
    [1.16, 1.48, 1.8].forEach(function (h, i) { var q = abump(t, h - 0.17, h - 0.06, h - 0.05, h + 0.02), l = abump(t, h - 0.05, h + 0.02, h + 0.06, h + 0.2); L += l - 0.5 * q; s += (i === 1 ? -1 : 1) * (l - q); });
    var a = Math.sin(t * 26) * Math.min(1, run);
    return { x: W * g + 14 * L * (g > 0.5 ? 1 : 0) - 14 * w, y: -13 * Math.abs(Math.sin(t * 13)) * Math.min(1, run) - 6 * Math.max(0, L), r: 14 * s + 5 * a - 7 * w, sy: 1 - 0.09 * w, sx: 1 + 0.05 * w, k: { "k-jaw": [0, 0, 13, 0, 0, 1 + 0.55 * w + 0.35 * Math.max(0, L) + 0.2 * g], "k-head": [-12 * w + 6 * s, 0, 6, 0, -5 * w + 2 * L], "k-mane": [3 * s, 0, 4, 0, 0, 1 + 0.1 * w + 0.05 * L], "k-lr": [-26 * a, 20, 26], "k-ll": [-26 * a, 20, 26], "k-nk": [5 * s, 0, 14, 0, 2 * L], "k-xb": [-5 * s, 0, 20, 12 * L, -5 * Math.abs(s), 1 + 0.07 * L], "k-xf": [-12 * w + 6 * s, 0, 6, 0, -5 * w + 2 * L] } };
  },
  fx: function (c, t, S) {
    var P = this.at(t, S), m = [ARA, ARG - 20 * S.z], i, big = S.big ? 1 : 0;
    bhowl(c, t, 0.3, ARA + 16 * S.z, ARG - 46 * S.z, 62 * S.z, "#ffe0a8", -0.5);
    for (i = 0; i < 4; i++) cdust(c, t, 0.66 + i * 0.09, ARA + 24 + i * 38, ARG, 6, 26, 0.42);
    S.xs.forEach(function (x, j) {
      var y = ARG - 40, X = S.miss ? x - 24 : x;
      [1.16, 1.48, 1.8].forEach(function (T, i) {
        T += j * 0.09; var last = i === 2, f = i === 1 ? -1 : 1;
        bclaw(c, t, T - 0.05, X, y, (last ? 62 : 46) * (S.miss ? 0.7 : 1), f, "#e8462e"); if (big) bclaw(c, t, T + 0.01, X + 8, y - 6, last ? 66 : 48, -f, "#e8862e");
        KIT.burst(c, t, T, X, y, S.miss ? ["#ffe0a8", "#fff"] : ["#e8462e", "#ffe0a8", "#a32a1c"], last ? 14 : 7, last ? 80 : 48, 0.45, last ? 4.4 : 3.4); KIT.flash(c, t, T, X, y, last ? 60 : 36, "#ffe0a8", 0.18); if (S.miss) KIT.spark(c, t, T, X, y, 8, "#fff");
      });
      if (S.miss) return; var h = S.ht[j]; cdust(c, t, h, x, ARG, 9, 50, 0.5); KIT.ring(c, t, h, x, ARG, 70, "#e8862e", 0.45, 5);
      if (big) { c.save(); c.translate(0, ARG); bbits(c, t, h, x, -20, 10, 86, 0.8, function (i) { cstone(c, 4.4 + (i % 3) * 2, "#8a6a4a"); }); c.restore(); }
    });
    if (t > 2.6) cdust(c, t, 2.7, ARA, ARG, 9, 46, 0.4);
  },
};
ATK.chord = {
  n: "conducts a crescendo that gets louder and louder until everyone is blown over", hit: 1.8, end: 3.05, lag: 0.1, pre: [1.1, 1.45],
  grab: function (t) { var a = akf(t, [0.8, 0, 1.2, 0.35, 1.75, 1, 1.8, 0]); return { x: Math.sin(t * 66) * 3.2 * a - 4 * a, r: -4 * a }; },
  at: function (t, S) {
    var on = abump(t, 0.2, 0.45, 1.62, 1.72), f = akf(t, [0.2, 0.35, 1.1, 0.6, 1.6, 1]), b = Math.sin((t - 0.2) * 17.95), u = abump(t, 1.56, 1.7, 1.73, 1.8), h = abump(t, 1.73, 1.81, 2.25, 2.7);
    return { y: -5 * u - 3 * Math.abs(b) * on * f, x: 8 * h, r: -7 * u + 8 * h + 1.6 * b * on * f, k: { "k-ar": [(26 * b * f - 6) * on - 42 * u + 60 * h, 15, -15], "k-al": [(-22 * b * f + 24) * on + 52 * u - 26 * h, -15, -15], "k-head": [(5 * b * f) * on - 10 * u + 12 * h, 0, -22], "k-pp": [0, 0, -4, 0, -3 * Math.abs(b) * on * f - 5 * h, 1 + 0.12 * on * f + 0.16 * h], "k-n1": [12 * b * on, -46, -38, 0, -8 * on * f, 1 + 0.2 * f * on], "k-n2": [-12 * b * on, 40, 6, 0, -8 * on * f, 1 + 0.2 * f * on], "k-n3": [12 * b * on, -32, 24, 0, -8 * on * f, 1 + 0.2 * f * on], "k-tr": [-10 * h, 6, 20], "k-tl": [10 * h, 6, 20], "k-xb": [0, 0, 42, 0, 0, 1 + 0.03 * Math.abs(b) * on * f + 0.07 * h], "k-xf": [0, 0, 0, 0, -4 * on * f * Math.abs(b)] } };
  },
  fx: function (c, t, S) {
    var z = S.z, x0 = ARA + 50 * z, L = S.miss ? S.xs[0] - 34 : S.xs[S.xs.length - 1], y = ARG - 42, i, r = KIT.ez(KIT.seg(t, 0.55, 1.15)), a = abump(t, 0.5, 0.75, 1.85, 2.4), f = akf(t, [0.6, 0.2, 1.75, 0.9, 1.82, 1.7, 2.3, 0.6]), X = x0 + (L - x0) * r;
    bstaff(c, t, x0, X, ARG - 58 * z, y, 2.5, S.big ? 11 : 8.6, 9 * f, a, 1.8);
    for (i = 0; i < 14; i++) { var T = 0.62 + i * 0.09, u = KIT.seg(t, T, T + 0.62), big = 0.7 + 0.09 * i; if (u > 0 && u < 1 && a > 0) { var N = x0 + (L - x0) * u; bnote(c, N, ARG - 58 * z + (y - ARG + 58 * z) * u + (KIT.rnd(i) - 0.5) * 34 * u + Math.sin(u * 8 - t * 11) * 9 * f * u, big, Math.min(1, u * 6, (1 - u) * 7), i % 3 === 1, i % 4 === 2 ? "#ffe27a" : "#8be04e"); } }
    /* the waves of sound: quiet, loud, very loud */
    [[0.86, 40, 3], [1.12, 58, 4], [1.42, 80, 5], [1.68, 120, 8]].forEach(function (q, k) { var u = KIT.seg(t, q[0], q[0] + 0.42); if (u > 0 && u < 1) { c.globalAlpha = 1 - u * u; [[BA.o, q[2] + 2.6], [k > 2 ? "#eaffd0" : "#8be04e", q[2]]].forEach(function (w) { c.strokeStyle = w[0]; c.lineWidth = w[1]; c.beginPath(); c.ellipse(x0 + (L - x0) * u - 14, y, 12 + q[1] * 0.2 * u, q[1] * (0.4 + 0.6 * u) * 0.8, 0, -1.25, 1.25); c.stroke(); }); c.globalAlpha = 1; } });
    S.xs.forEach(function (x, j) {
      var h = S.ht[j]; if (S.miss) { KIT.spark(c, t, h, x - 30, y, 13, "#eaffd0"); KIT.ring(c, t, h, x - 30, y, 34, "#8be04e", 0.4, 4); return; }
      KIT.flash(c, t, h, x, y, 72, "#eaffd0", 0.26); KIT.ring(c, t, h, x, y, 74, "#eaffd0", 0.45, 7); KIT.ring(c, t, h + 0.07, x, y, 96, "#8be04e", 0.5, 4);
      for (i = 0; i < (S.big ? 13 : 8); i++) { var u = KIT.seg(t, h, h + 0.75), q = i * 2.4; if (u > 0 && u < 1) bnote(c, x + Math.cos(q) * (18 + 70 * KIT.rnd(i)) * u, y - 34 * Math.sin(u * 3) + Math.sin(q) * 34 * u, 1.15, 1 - u * u, i % 3 === 0, i % 4 ? "#8be04e" : "#ffe27a"); }
      cdust(c, t, h, x, ARG, 8, 50, 0.5);
    });
    /* the big organ blows along */
    if (S.big) for (i = 0; i < 8; i++) apuff(c, t, 1.7 + (i % 4) * 0.05, ARA + [-56, -46, -35, -22, 22, 35, 46, 56][i] * z, ARG - [40, 56, 70, 86, 86, 70, 56, 40][i] * z, 4, 26, "#eaffd0", 0.5);
  },
};
ATK.eclipse = {
  n: "lifts the sun and burns a beam of daylight through everyone (day)", nn: "lifts the moon and sends out a beam of shadow, wider and stronger than the one by day (night)", hit: 1.8, end: 3.15, lag: 0.1,
  at: function (t, S) {
    var N = S && S.night, a = akf(t, [0.2, 0, 0.7, 1, 1.35, 1, 1.62, 0]), b = abump(t, 1.62, 1.76, 2.3, 2.75), s = Math.sin(t * 60) * 1.3 * b;
    return { y: -11 * a - 6 * b, x: -7 * b + s, r: -3 * a - 4 * b, k: { "k-al": N ? [24 * b, -19, -6] : [96 * a + 30 * b, -19, -6, 4 * a, -6 * a], "k-sun": [N ? 0 : 150 * a, -48, -14, 0, 0, N ? 1 : 1 + 0.6 * a], "k-ar": N ? [-34 * a - 8 * b, 19, -6, 0, -12 * a] : [10 * b, 19, -6], "k-head": [0, 0, -36, 0, -3 * a, 1 + 0.1 * a + 0.12 * b], "k-ray": [120 * a, 0, -36, 0, -3 * a, 1 + 0.35 * a + 0.4 * b], "k-body": [0, 0, -16, 0, 0, 1, 1 + 0.07 * b], "k-xb": [0, 0, -16, 0, 0, 1 + 0.06 * a + 0.08 * b], "k-xf": [0, 0, 0, 0, -3 * a] } };
  },
  fx: function (c, t, S) {
    var N = S.night, P = this.at(t, S), z = S.z, m = apt(P, "k-head", 0, -36), i, n = S.xs.length - 1, w = abump(t, 1.62, 1.74, 2.25 + 0.1 * n, 2.6 + 0.1 * n), col = N ? "#8f5cff" : "#ffcf5a", hot = N ? "#e6dcff" : "#fffbe0", L = S.miss ? S.xs[0] - 36 : S.xs[n] + 46, y = ARG - 40, e, k;
    /* it gets dark around it by night, the light is drawn in */
    if (N) { k = abump(t, 0.4, 0.9, 1.9, 2.6); if (k > 0) { c.globalAlpha = 0.42 * k; c.fillStyle = "#0b0718"; c.fillRect(-90, -90, ARW + 180, ARH + 100); c.globalAlpha = 1; } }
    for (i = 0; i < 16; i++) { var u = KIT.seg(t, 0.55 + i * 0.05, 1.05 + i * 0.05), a = i * 2.4; if (u > 0 && u < 1) { var R = 88 * z * (1 - u), p = [m[0] + Math.cos(a) * R, m[1] + Math.sin(a) * R]; c.globalAlpha = Math.min(1, u * 3); KIT.trail(c, [p, [m[0] + Math.cos(a) * (R + 16), m[1] + Math.sin(a) * (R + 16)]], i % 2 ? col : hot, 3); } } c.globalAlpha = 1;
    KIT.flash(c, t, 1.6, m[0], m[1], 92 * z, hot, 0.3);
    if (w > 0) {
      e = [m[0] + (L - m[0]) * KIT.ez(KIT.seg(t, 1.64, 1.8 + 0.1 * n)), 0]; e[1] = m[1] + (y - m[1]) * Math.min(1, (e[0] - m[0]) / (S.xs[0] - m[0]));
      var W = (N ? 29 : 18) * (S.big ? 1.3 : 1) * w * (1 + 0.08 * Math.sin(t * 50)), M = [Math.min(e[0], S.xs[0]), e[0] < S.xs[0] ? e[1] : y], line = e[0] > S.xs[0] ? [m, M, e] : [m, e];
      [[N ? "#2a1558" : "#ff8a3c", W * 1.5, 0.45], [col, W, 0.9], [N ? "#120822" : hot, W * 0.48, 1]].forEach(function (q) { c.globalAlpha = q[2]; KIT.trail(c, line, q[0], q[1]); }); if (N) { c.globalAlpha = 0.9; KIT.trail(c, line, hot, 2.4); } c.globalAlpha = 1;
      if (N) for (i = 0; i < 9; i++) { u = (t * 2.6 + i / 9) % 1; var X = m[0] + (e[0] - m[0]) * u, Y = m[1] + (y - m[1]) * Math.min(1, (X - m[0]) / (S.xs[0] - m[0])) + Math.sin(u * 14 + i * 2) * W * 0.8; bmoon(c, X, Y, 4.4, t * 9 + i); }
      else for (i = 0; i < 10; i++) { u = (t * 2.6 + i / 10) % 1; X = m[0] + (e[0] - m[0]) * u; Y = m[1] + (y - m[1]) * Math.min(1, (X - m[0]) / (S.xs[0] - m[0])) + (KIT.rnd(i) - 0.5) * W * 2; estar(c, X, Y, 6, "#fff"); }
      KIT.orb(c, m[0], m[1], 13 * w * z, col);
    }
    S.xs.forEach(function (x, j) {
      var h = S.ht[j]; if (S.miss) { KIT.spark(c, t, h, x - 36, y, 14, hot); KIT.burst(c, t, h + 0.15, x - 36, y, [col, hot], 12, 66, 0.5, 4); return; }
      KIT.flash(c, t, h, x, y, N ? 86 : 64, hot, 0.28); KIT.burst(c, t, h, x, y, N ? ["#8f5cff", "#1a1020", "#e6dcff"] : ["#ffcf5a", "#fff", "#ff8a3c"], N ? 24 : 16, N ? 104 : 78, 0.6, N ? 5.4 : 4.2); KIT.ring(c, t, h, x, ARG, N ? 92 : 68, col, 0.5, 5);
      if (N) { KIT.ring(c, t, h + 0.12, x, ARG, 120, "#e6dcff", 0.5, 4); apuff(c, t, h, x, y, 11, 62, "#3a2170", 0.7); } else for (i = 0; i < 4; i++) apuff(c, t, h + 0.1 + i * 0.08, x + (i - 1.5) * 14, ARG - 30, 3, 20, "#ffe9a0", 0.45);
      if (S.big) { u = KIT.seg(t, h, h + 0.7); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; N ? bmoon(c, x, y - 6, 24 + 34 * u, -0.5) : bsun(c, x, y - 6, 15 + 20 * u, u * 2); c.globalAlpha = 1; } }
    });
  },
};
ATK.oath = {
  n: "raises its sword, a pillar of golden light falls on it, then it smites and light bursts from the ground", hit: 1.8, end: 3.05, lag: 0.13,
  at: function (t, S) {
    var u = akf(t, [0.15, 0, 0.55, 1, 1.42, 1, 1.52, 1.18, 1.7, -0.1, 1.82, -0.18, 2.25, -0.12, 2.75, 0]), g = akf(t, [1.38, 0, 1.76, 1, 2.3, 1, 2.8, 0]), W = (S ? S.xs[0] : ART) - ARA - 76, j = Math.sin(KIT.seg(t, 1.38, 1.76) * 3.14), b = Math.sin(KIT.seg(t, 2.3, 2.8) * 3.14), s = abump(t, 1.76, 1.84, 2, 2.4), p = abump(t, 0.75, 0.92, 1.3, 1.42);
    return { x: W * g, y: -42 * j - 16 * b - 3 * p, r: -8 * Math.max(0, u) + 14 * s, sy: 1 - 0.07 * s, k: { "k-ar": [u > 0 ? -26 * u : -300 * u, 27, -6, 0, -10 * Math.max(0, u)], "k-pr": [-14 * Math.max(0, u), 14, -10], "k-al": [12 * Math.max(0, u) - 18 * s, -20, -14], "k-cape": [6 * j - 10 * s, 0, -16, -6 * j, 0, 1, 1 + 0.22 * j + 0.1 * p], "k-head": [-9 * Math.max(0, u) + 9 * s, 0, -18], "k-halo": [0, 0, -56, 0, -5 * p, 1 + 0.4 * p], "k-lr": [-26 * j + 10 * s, 8, 20], "k-ll": [-18 * j, 8, 20], "k-xb": [-10 * j, 0, 0, 0, 0, 1 + 0.12 * j + 0.06 * p], "k-xf": [0, 0, 0, 0, -10 * p] } };
  },
  fx: function (c, t, S) {
    var P = this.at(t, S), m = apt(P, "k-ar", 54, -52), z = S.z, i, a = abump(t, 0.72, 0.86, 1.28, 1.5), q = abump(t, 0.9, 1.05, 1.86, 2.2), y = ARG - 40, g = apt(P, "k-ar", 42, -4);
    bpillar(c, ARA + 14 * z, ARG + 2, (S.big ? 46 : 38) * a, a, t); KIT.flash(c, t, 0.84, m[0], m[1], 74 * z, "#fff3b8", 0.36); KIT.ring(c, t, 0.86, ARA + 30 * z, ARG, 84, "#ffd76a", 0.5, 5); KIT.burst(c, t, 0.88, m[0], m[1], ["#ffd76a", "#fff"], 14, 70, 0.6, 4);
    if (q > 0) { c.globalAlpha = 0.62 * q; KIT.trail(c, [g, m], "#ffd76a", 15); c.globalAlpha = 0.95 * q; KIT.trail(c, [g, m], "#fffbe8", 6); c.globalAlpha = 1; estar(c, m[0], m[1], 17 * q, "#fff"); }
    /* the blow: a wide golden arc */
    var v = KIT.seg(t, 1.64, 1.8), f = 1 - KIT.seg(t, 1.86, 2.15); if (v > 0 && f > 0) { var cx = ARA + P.x - (S.zd + z - 2) * 20, r = 66 * z; [["#ffd76a", 16], ["#fffbe8", 7]].forEach(function (k) { var p = []; for (i = 0; i <= 12 * v; i++) { var A = -1.75 + i * 0.17; p.push([cx + 10 + Math.cos(A) * r, ARG - 44 * z + Math.sin(A) * r]); } c.globalAlpha = 0.85 * f; if (p.length > 1) KIT.trail(c, p, k[0], k[1] * f); }); c.globalAlpha = 1; }
    S.xs.forEach(function (x, j) {
      var h = S.ht[j], X = S.miss ? x - 32 : x;
      if (S.big && !S.miss) [-24, 0, 24].forEach(function (d, i) { var T = h - 0.05 + i * 0.05, u = KIT.seg(t, T - 0.24, T); if (u > 0) bsword(c, x + d, ARG + 4 - 170 * (1 - u * u), 0.9, 0.1 * (i - 1), 1 - KIT.seg(t, h + 0.55, h + 0.85)); });
      if (S.miss) { KIT.flash(c, t, h, X, y, 46, "#fff3b8", 0.22); KIT.spark(c, t, h, X, y, 14, "#ffe9a0"); bdawn(c, X, ARG, t, h + 0.02, 20, 30); return; }
      KIT.flash(c, t, h, x, y, 76, "#fff3b8", 0.3); bdawn(c, x, ARG + 1, t, h, 34, S.big ? 128 : 100); KIT.burst(c, t, h, x, ARG - 14, ["#ffd76a", "#fff", "#ffe9a0"], 20, 92, 0.65, 4.6); KIT.ring(c, t, h, x, ARG, 82, "#ffd76a", 0.5, 6); ecrack(c, t, h, x, 60, "#ffd76a");
    });
    cdust(c, t, 1.78, ARA + P.x, ARG, 8, 44, 0.45); cdust(c, t, 2.78, ARA, ARG, 7, 40, 0.4);
  },
};
/* the dance: hops from foot to foot and turns around */
function bdance(t, a) { var b = (t - 0.85) * 10.5, s = Math.sin(b), f = Math.sin((t - 0.85) * 5.25); return { x: 9 * f * a, y: -17 * Math.abs(s) * a, r: 15 * f * a, sx: 1 - a + a * (Math.abs(Math.cos((t - 0.85) * 4.4)) < 0.14 ? 0.14 : Math.cos((t - 0.85) * 4.4)), sy: 1 + 0.07 * Math.abs(s) * a - 0.05 * a }; }
ATK.pact = {
  n: "snaps its fingers, and the target dances until it falls over", hn: "falls over and gets up again, dizzy", hit: 1.8, end: 3.2, lag: 0.1, back: 1.2,
  grab: function (t, miss) { var a = abump(t, 0.82, 0.98, 1.62, 1.8); if (miss) return { x: 5 * Math.sin(t * 12) * a, r: 7 * Math.sin(t * 12) * a }; return bdance(t, a); },
  hurt: function (v) { var a = akf(v, [0, 0, 0.22, 1, 0.3, 0.93, 0.38, 1, 0.75, 1, 1.05, 0]); return { r: -84 * a, x: -12 * a, y: -10 * a, k: {} }; },
  slain: {
    n: "drops from exhaustion and turns into butterflies", t: 1.6,
    at: function (v) { var a = akf(v, [0, 0, 0.22, 1, 0.3, 0.93, 0.38, 1]), s = Math.sin(v * 30) * abump(v, 0.38, 0.42, 0.6, 0.8); return { r: -84 * a + 4 * s, x: -12 * a, y: -10 * a, o: afade(v, 0.75, 1.15), w: 0.6 * KIT.seg(v, 0.7, 0.95) }; },
    fx: function (c, v, z, col, S) { if (S && S.tb) return; bflies(c, v, 0.78, ART + 14, ARG - 16, 13, 100 * z, 0.75); KIT.burst(c, v, 0.8, ART + 14, ARG - 14, ["#e8a0ff", "#ffe27a"], 12, 60, 0.5, 3.6); },
  },
  at: function (t, S) {
    var n = S ? 0.1 * (S.xs.length - 1) : 0, a = abump(t, 0.15, 0.42, 0.56, 0.66), q = abump(t, 0.6, 0.68, 0.76, 0.95), on = abump(t, 0.75, 1, 1.6, 1.75), b = Math.sin((t - 0.85) * 10.5), u = abump(t, 1.55, 1.7, 1.72, 1.8), h = abump(t, 1.73, 1.8, 2.05 + n, 2.4 + n), L = abump(t, 2.1 + n, 2.25 + n, 2.6 + n, 2.95 + n), g = Math.sin(t * 40) * L;
    return { y: -7 * a - 5 * on * Math.abs(b) - 2 * Math.abs(g), r: -5 * a + 4 * q + 3 * b * on + 4 * h, k: { "k-ar": [-72 * a - 46 * q - 44 * on - 14 * b * on - 80 * u - 20 * h, 11, -12, 0, -4 * a], "k-star": [0, 37, -22, 0, 0, Math.max(0.05, 1 + 1.5 * q + 1.2 * h - 0.7 * a)], "k-al": [14 * a + 10 * b * on - 12 * h, -11, -12], "k-head": [-8 * a + 8 * b * on + 5 * h - 6 * L, 0, -16, 0, 2 * Math.abs(g)], "k-wr": [-10 * a + 9 * b * on + 6 * g, 8, -6, 0, 0, 1 + 0.06 * a + 0.05 * on], "k-wl": [10 * a - 9 * b * on - 6 * g, -8, -6, 0, 0, 1 + 0.06 * a + 0.05 * on], "k-body": [4 * b * on, 0, -14], "k-mu": [0, 0, 43, 0, 0, 1 + 0.06 * Math.abs(b) * on], "k-xb": [3 * b * on, 0, 0, 0, 0, 1 + 0.04 * on], "k-xf": [-8 * a + 5 * b * on + 5 * h, 0, -16, 0, -3 * on * Math.abs(b)] } };
  },
  fx: function (c, t, S) {
    var P = this.at(t, S), m = apt(P, "k-ar", 37, -18), i, z = S.z;
    [0.68, 1.79].forEach(function (T) { KIT.flash(c, t, T, m[0], m[1], 40, "#fff0b0", 0.22); KIT.burst(c, t, T, m[0], m[1], ["#ffe27a", "#e8a0ff", "#fff"], 11, 46, 0.4, 3.6); KIT.ring(c, t, T, m[0], m[1], 38, "#e8a0ff", 0.4, 4); });
    S.xs.forEach(function (x, j) {
      var h = S.ht[j], d = h - 1.8, a = abump(t, 0.82 + d, 1.05 + d, h + 0.2, h + 0.9), n = S.big ? 9 : 7, X = S.miss ? x - 4 : x, y = ARG - 42;
      bmote(c, function (u) { return KIT.arcPos(u, m[0], m[1], X, y, 40); }, KIT.seg(t, 0.68 + d, 0.94 + d), "#e8a0ff", 5.5); KIT.flash(c, t, 0.93 + d, X, y, 50, "#f0c8ff", 0.26);
      if (a > 0) {
        /* a ring of mushrooms and light turns around the dancer */
        c.globalAlpha = 0.35 * a; eoval(c, X, ARG + 1, 50 * a, 11 * a, "#e8a0ff"); c.globalAlpha = a; eoval(c, X, ARG + 1, 50 * a, 11 * a, "#ffe27a", 2); c.globalAlpha = 1;
        for (i = 0; i < n; i++) { var q = (i / n) * 6.283 + 0.4; bshroom(c, X + Math.cos(q) * 52, ARG + 3 + Math.sin(q) * 11, S.big ? 0.95 : 0.8, a * (1 + 0.12 * Math.sin(t * 21 + i))); }
        for (i = 0; i < (S.big ? 7 : 4); i++) { q = t * 5 + i * (6.283 / (S.big ? 7 : 4)); bfly2(c, X + Math.cos(q) * 46, y - 8 + Math.sin(q) * 15 - 10 * Math.sin(t * 7 + i), 0.72, Math.sin(t * 28 + i), a, i); }
      }
      for (i = 0; i < 5; i++) { var T = 0.98 + d + i * 0.16, u = KIT.seg(t, T, T + 0.5); if (u > 0 && u < 1) bnote(c, X + (i % 2 ? 1 : -1) * (24 + 22 * u), y - 20 - 34 * u, 0.85, 1 - u * u, i % 2, i % 2 ? "#ffe27a" : "#e8a0ff"); }
      if (S.miss) { KIT.spark(c, t, h - 0.02, x - 20, y, 12, "#f0c8ff"); KIT.ring(c, t, h - 0.02, x, y, 46, "#e8a0ff", 0.4, 4); return; }
      cdust(c, t, h + 0.2, x + 16, ARG, 9, 46, 0.5); KIT.burst(c, t, h + 0.02, x, y, ["#e8a0ff", "#ffe27a", "#fff"], 14, 72, 0.55, 4); KIT.flash(c, t, h, x, y, 56, "#f0c8ff", 0.22);
      /* dizzy stars */
      if (!S.kill && !S.tb) { a = abump(t, h + 0.35, h + 0.5, h + 0.9, h + 1.15); for (i = 0; i < 4; i++) { q = t * 9 + i * 1.57; c.globalAlpha = a; estar(c, x + 46 * S.zd * (1 - 0.6 * KIT.seg(t, h + 0.75, h + 1.05)) + Math.cos(q) * 15, ARG - 26 - 46 * KIT.seg(t, h + 0.75, h + 1.05) + Math.sin(q) * 5, 5, "#ffe27a"); } c.globalAlpha = 1; }
      if (S.big) { c.save(); c.translate(0, ARG); bbits(c, t, h, x, -40, 9, 88, 0.95, function (i) { bpaper(c, 0.8, i); }); c.restore(); }
    });
  },
};

/* ---------------------------------------------------------------- blocks ---------------------------------------------------------------- */
DEFN.undead = {
  n: "lets a gravestone rise in front of it",
  at: function (u) { return { x: -5 * u, sy: 1 - 0.05 * u, k: { "k-al": [8 * u, -20, -4, 0, -10 * u], "k-ar": [-54 * u, 20, -4], "k-fire": [0, -42, -34, 0, 0, 1 + 0.4 * u] } }; },
  fx: function (c, u, t, h, z) { var x = ART - 47 * z; btomb(c, x + Math.sin(t * 60) * 1.6 * abump(t, h - 0.02, h, h + 0.1, h + 0.3), ARG + 4, 22 * z, 64 * z, u); cdust(c, t, h - 0.24, x, ARG, 7, 34 * z, 0.45); KIT.spark(c, t, h, x - 20 * z, ARG - 36 * z, 13, "#fff"); c.save(); c.translate(0, ARG); bbits(c, t, h, x - 16 * z, -40 * z, 6, 38, 0.6, function (i) { cstone(c, 4 + (i % 2) * 2, "#8d9593"); }); c.restore(); },
};
DEFN.stars = {
  n: "spins a web of starlight that catches the blow",
  at: function (u, t) { var k = bspread({}, 0, 0), w = Math.sin(t * 30) * u; k["k-r4"] = [34 * u + 5 * w, 10, -6]; k["k-r1"] = [-14 * u - 5 * w, 12, 0]; k["k-r2"] = [-18 * u, 14, 6]; k["k-head"] = [0, 0, 4, 0, 5 * u]; k["k-ab"] = [0, 0, -6, 0, 4 * u]; return { x: -8 * u, r: -5 * u, k: k }; },
  fx: function (c, u, t, h, z) { var x = ART - 48 * z, q = 5 * abump(t, h - 0.03, h + 0.02, h + 0.04, h + 0.3); bweb(c, x + q, ARG - 42 * z, 40 * z, KIT.seg(t, h - 0.28, h - 0.04), Math.min(1, u * 1.6), 0.62); KIT.flash(c, t, h, x, ARG - 40 * z, 42, "#efe9ff", 0.24); KIT.burst(c, t, h, x, ARG - 40 * z, ["#ffe27a", "#cfc4ff"], 9, 46, 0.45, 3.4); },
};
DEFN.beast = {
  n: "catches the blow between its teeth and growls",
  at: function (u, t) { var o = Math.min(1, u * 1.4); return { x: 5 * u + Math.sin(t * 56) * 1.4 * u, y: -2 * u, r: -3 * u, k: { "k-head": [8 * Math.sin(t * 24) * u, 0, 6, 9 * u, -2 * u, 1 + 0.08 * u], "k-jaw": [0, 0, 13, 0, 0, 1 + 0.55 * o], "k-mane": [0, 0, 4, 0, 0, 1 + 0.13 * u], "k-xf": [8 * Math.sin(t * 24) * u, 0, 6, 9 * u, -2 * u], "k-xb": [0, 0, 20, 5 * u, 0, 1 + 0.06 * u] } }; },
  fx: function (c, u, t, h, z) { var x = ART - 26 * z, y = ARG - 24 * z; KIT.spark(c, t, h - 0.02, x, y, 14, "#fff"); KIT.flash(c, t, h - 0.02, x, y, 34, "#ffe0a8", 0.2); [-1, 1].forEach(function (s) { var v = KIT.seg(t, h - 0.12, h - 0.02), a = u; if (v <= 0 || a <= 0) return; c.globalAlpha = a; for (var i = 0; i < 4; i++) { var X = x - 14 + i * 9, Y = y + s * (15 - 13 * v); c.beginPath(); c.moveTo(X - 4.4, Y + s * 8); c.lineTo(X, Y - s * 4); c.lineTo(X + 4.4, Y + s * 8); c.closePath(); c.fillStyle = "#fff8e6"; c.fill(); c.lineWidth = 1.7; c.strokeStyle = BA.o; c.stroke(); } c.globalAlpha = 1; }); },
};
DEFN.chord = {
  n: "raises its hand, and in the silence the blow stops at five lines of music",
  at: function (u) { return { x: -4 * u, k: { "k-ar": [-26 * u, 15, -15], "k-al": [86 * u, -15, -15], "k-head": [-6 * u, 0, -22], "k-pp": [0, 0, -4, 0, -3 * u, 1 + 0.1 * u], "k-n1": [0, 0, 0, 0, 0, 1, 1, 1 - u], "k-n2": [0, 0, 0, 0, 0, 1, 1, 1 - u], "k-n3": [0, 0, 0, 0, 0, 1, 1, 1 - u] } }; },
  fx: function (c, u, t, h, z) { if (u > 0) { var x = ART - 44 * z, b = 9 * abump(t, h - 0.03, h + 0.02, h + 0.05, h + 0.36) * Math.cos((t - h) * 34), i, j; c.globalAlpha = u; [[BA.o, 5], ["#c9f7a4", 2.6]].forEach(function (q) { for (i = 0; i < 5; i++) { var p = []; for (j = 0; j <= 8; j++) p.push([x + (i - 2) * 7 + b * Math.sin((j / 8) * 3.14), ARG - (4 + j * 10.5 * u) * z]); KIT.trail(c, p, q[0], q[1]); } }); c.globalAlpha = 1; } KIT.spark(c, t, h, ART - 58 * z, ARG - 40 * z, 12, "#eaffd0"); bnote(c, ART - 62 * z - 26 * KIT.seg(t, h, h + 0.5), ARG - (60 + 30 * KIT.seg(t, h, h + 0.5)) * z, 1, t > h ? 1 - KIT.seg(t, h + 0.2, h + 0.5) : 0, 1); },
};
DEFN.eclipse = {
  n: "pushes a black moon in front of the blow, and it is swallowed",
  at: function (u, t) { return { x: -5 * u, y: -5 * u, k: { "k-ray": [70 * u, 0, -36, 0, 0, 1 + 0.25 * u], "k-al": [28 * u, -19, -6], "k-ar": [-16 * u, 19, -6, 0, -4 * u] } }; },
  fx: function (c, u, t, h, z) { var x = ART - 48 * z, y = ARG - 42 * z, r = 32 * z * KIT.ez(u), i; if (r > 1) { for (i = 0; i < 10; i++) { var a = t * 1.5 + i * 0.628, L = r * (1.28 + 0.12 * Math.sin(t * 20 + i * 2)); c.beginPath(); c.moveTo(x + Math.cos(a - 0.16) * r, y + Math.sin(a - 0.16) * r); c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); c.lineTo(x + Math.cos(a + 0.16) * r, y + Math.sin(a + 0.16) * r); c.closePath(); c.fillStyle = i % 2 ? "#c9d6f5" : "#ffcf5a"; c.fill(); } eoval(c, x, y, r + 2, r + 2, BA.o); eoval(c, x, y, r, r, "#f7eef2"); eoval(c, x, y, r * 0.88, r * 0.88, "#150c18"); } for (i = 0; i < 7; i++) { var v = KIT.seg(t, h - 0.03 + i * 0.02, h + 0.3 + i * 0.02); if (v > 0 && v < 1) { a = i * 0.9 + v * 4; c.globalAlpha = 1 - v * 0.4; eoval(c, x + Math.cos(a) * r * (1 - v), y + Math.sin(a) * r * (1 - v), 3, 3, i % 2 ? "#fff" : "#ffcf5a"); } } c.globalAlpha = 1; },
};
DEFN.oath = {
  n: "takes it on its shield, which lights up in gold",
  at: function (u) { return { x: -4 * u, r: -3 * u, sy: 1 - 0.04 * u, k: { "k-al": [6 * u, -30, 4, 62 * u, -3 * u, 1 + 0.22 * u], "k-ar": [22 * u, 27, -6, -6 * u, 0], "k-head": [5 * u, 0, -18, 0, 4 * u], "k-cape": [0, 0, -16, 0, 0, 1, 1 + 0.08 * u] } }; },
  fx: function (c, u, t, h, z) { var x = ART - 40 * z, y = ARG - 40 * z; KIT.flash(c, t, h, x, y, 58 * z, "#ffe9a0", 0.32); KIT.ring(c, t, h, x, y, 50 * z, "#ffd76a", 0.45, 5); KIT.spark(c, t, h, x - 10, y, 16, "#fff3b8"); var a = abump(t, h - 0.04, h, h + 0.12, h + 0.45); if (a > 0) { c.globalAlpha = a; estar(c, x + 4, y - 2, 27 * z, "#ffe9a0"); estar(c, x + 4, y - 2, 14 * z, "#fff"); c.globalAlpha = 1; } },
};
DEFN.pact = {
  n: "holds up the contract, and the blow was never allowed",
  at: function (u) { return { x: -5 * u, y: -7 * u, k: { "k-al": [-10 * u, -11, -12, 62 * u, -14 * u, 1 + 0.5 * u], "k-ar": [24 * u, 11, -12], "k-head": [-7 * u, 0, -16], "k-wr": [-9 * u, 8, -6], "k-wl": [9 * u, -8, -6] } }; },
  fx: function (c, u, t, h, z) { var x = ART - 50 * z, y = ARG - 46 * z, v = KIT.seg(t, h - 0.05, h + 0.05), a = v > 0 ? 1 - KIT.seg(t, h + 0.3, h + 0.6) : 0, r = (30 - 12 * v) * z; if (a > 0) { c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(-0.25); for (var i = 0; i < 9; i++) eoval(c, Math.cos(i * 0.698) * r * 0.84, Math.sin(i * 0.698) * r * 0.84, r * 0.34 + 1.6, r * 0.34 + 1.6, BA.o); for (i = 0; i < 9; i++) eoval(c, Math.cos(i * 0.698) * r * 0.84, Math.sin(i * 0.698) * r * 0.84, r * 0.34, r * 0.34, "#d8344e"); eoval(c, 0, 0, r * 0.9, r * 0.9, "#d8344e"); eoval(c, 0, 0, r * 0.66, r * 0.66, "#8f1a30", 2.4); [-1, 1].forEach(function (s) { KIT.trail(c, [[-r * 0.36, -r * 0.36 * s], [r * 0.36, r * 0.36 * s]], "#ffe0e6", 5); }); c.restore(); } KIT.ring(c, t, h, x, y, 46 * z, "#e8a0ff", 0.4, 4); KIT.burst(c, t, h, x, y, ["#e8a0ff", "#ffe27a"], 11, 50, 0.45, 3.4); },
};

/* ---------------------------------------------------------------- deaths: 2.5 seconds ---------------------------------------------------------------- */
DIE.undead = {
  n: "loses its crown and falls to bones, and its own dead pull it back into the grave", t: 2.5,
  at: function (v) {
    var a = KIT.seg(v, 0.45, 0.95), h = a * a, b = KIT.seg(v, 0.6, 1.1), r = b * b, s = KIT.ez(KIT.seg(v, 1.45, 2.25)), sh = Math.sin(v * 58) * abump(v, 0, 0.1, 0.4, 0.6), hop = 9 * Math.abs(Math.sin(KIT.seg(v, 0.95, 1.35) * 6.28)) * (1 - KIT.seg(v, 0.95, 1.35)), c0 = KIT.seg(v, 0.2, 0.75), sq = Math.max(0.02, 1 - s);
    return { x: 2 * sh, k: bextra({ "k-head": [-24 * h, 0, -14, -10 * h, (52 - 22) * h + 12 * h - hop + 14 * s, 1, 1, afade(v, 1.95, 2.2)], "k-crown": [-250 * c0, 0, -48, -46 * c0, -34 * Math.sin(c0 * 3.14) + 80 * c0 * c0, 1, 1, afade(v, 2.15, 2.45)], "k-body": [0, 0, 42, 0, 0, Math.max(0.02, (1 - 0.8 * r) * sq), 1 / Math.max(0.02, (1 - 0.8 * r) * sq) * (1 + 0.15 * r), v < 2.2 ? 1 : 0], "k-ar": [80 * h, 20, -4, 6 * h, 38 * h, 1, 1, afade(v, 1.8, 2.15)], "k-al": [-72 * r, -42, 40, -4 * r, 0, 1, 1, afade(v, 1.9, 2.25)], "k-fire": [0, -42, -34, 0, 0, Math.max(0.01, 1 - KIT.seg(v, 0.7, 1.15))], "k-tomb": [-5 * sh * 0.3 + 4 * s, 0, 42, 0, 0, sq, 1 / sq, v < 2.22 ? 1 : 0] }, afade(v, 0.3, 0.9)) };
  },
  fx: function (c, v, z) {
    var i, a = abump(v, 1.05, 1.35, 1.95, 2.3), k = KIT.ez(KIT.seg(v, 1.3, 1.55)), s = KIT.ez(KIT.seg(v, 1.55, 2.25));
    KIT.burst(c, v, 0.12, ART, ARG - 66 * z, ["#e9e4cf", "#8ee04a"], 12, 66 * z, 0.5, 4); cdust(c, v, 0.94, ART, ARG, 10, 58 * z, 0.55); c.save(); c.translate(0, ARG); bbits(c, v, 0.75, ART, -36 * z, 13, 76 * z, 1, function () { eline(c, [[-6, 0], [6, 0]], "#e9e4cf", 3.6); }); c.restore();
    if (a > 0) { c.globalAlpha = 0.8 * Math.min(1, a * 1.5); eoval(c, ART, ARG + 3, 52 * z * a, 5 * z * a, "#8ee04a"); c.globalAlpha = 1; }
    [[-40, 26, 1.1, 1], [38, -24, 1.05, -1], [-20, 8, 0.8, 1], [18, -8, 0.8, -1]].forEach(function (q) { bhand(c, ART + q[0] * z, ARG + 4, 62 * z * q[2] * a * (1 - 0.8 * s), q[1] * k * z, k, 1.15 * z, q[3]); });
    cdust(c, v, 2.1, ART, ARG, 9, 50 * z, 0.4); bgreen(c, ART, ARG + 2, 40 * z * abump(v, 2, 2.15, 2.2, 2.48), 9 * z, 4 * Math.sin(v * 20)); bsoul(c, ART + 6 * Math.sin(v * 7), ARG - (40 + 74 * KIT.seg(v, 1.1, 2.3)) * z, 0.8 * z, abump(v, 1.1, 1.4, 1.8, 2.3));
  },
};
DIE.stars = {
  n: "curls up and collapses into a black hole, and only a constellation of it is left", t: 2.5,
  at: function (v) {
    var a = KIT.ez(KIT.seg(v, 0.1, 0.6)), u = KIT.seg(v, 0.75, 1.4), q = u * u, w = Math.sin(v * 46) * abump(v, 0, 0.1, 0.6, 0.8), k = {}, i;
    for (i = 1; i < 5; i++) { k["k-r" + i] = [[42, 30, 22, 74][i - 1] * a + 2 * w, 10, 4, -5 * a, 0]; k["k-l" + i] = [[42, 30, 22, 74][i - 1] * a - 2 * w, 10, 4, -5 * a, 0]; }
    k["k-ab"] = [0, 0, -6, 0, 10 * a, 1 - 0.25 * q]; k["k-th"] = [0, 0, 22, 0, 0, 1, 1, 1 - a]; k["k-fg"] = [0, 0, 18, 0, 3 * a]; bextra(k, afade(v, 0.3, 0.8));
    return { x: 2.4 * w, y: 5 * a - 40 * q, r: 500 * q, sx: Math.max(0.01, 1 - q), sy: Math.max(0.01, 1 - q), o: v < 1.38 ? 1 : 0, k: k };
  },
  fx: function (c, v, z) {
    var x = ART, y = ARG - 46 * z, r = 26 * z * akf(v, [0.55, 0, 0.95, 1, 1.38, 1.15, 1.52, 0]), i, u, a;
    if (r > 0.6) { c.globalAlpha = 0.5; eoval(c, x, y, r * 1.9, r * 0.62, "#9a7bff"); c.globalAlpha = 1; eoval(c, x, y, r + 2, r + 2, "#ffe27a"); eoval(c, x, y, r, r, "#0a0616"); eoval(c, x, y, r * 1.75, r * 0.44, "#e06ad0", 3, 0.2, 2.94); }
    for (i = 0; i < 18; i++) { u = KIT.seg(v, 0.55 + i * 0.035, 1.05 + i * 0.035); if (u > 0 && u < 1) { a = i * 2.4 + u * 3; var R = 105 * z * (1 - u); c.globalAlpha = Math.min(1, u * 4); estar(c, x + Math.cos(a) * R, y + Math.sin(a) * R * 0.7, 6, i % 2 ? "#ffe27a" : "#cfc4ff"); } } c.globalAlpha = 1;
    KIT.flash(c, v, 1.52, x, y, 126 * z, "#fff", 0.36); KIT.ring(c, v, 1.52, x, y, 120 * z, "#cfc4ff", 0.55, 7); KIT.ring(c, v, 1.6, x, y, 86 * z, "#e06ad0", 0.55, 4); KIT.burst(c, v, 1.52, x, y, ["#ffe27a", "#fff", "#9a7bff"], 26, 128 * z, 0.75, 5);
    a = abump(v, 1.6, 1.8, 2.15, 2.48); if (a > 0) { c.globalAlpha = a; var P = [[-40, 22], [-30, -10], [-10, 2], [0, -30], [10, 2], [30, -10], [40, 22]].map(function (q) { return [x + q[0] * z, y + q[1] * z - 10 * z]; }); KIT.trail(c, P, "#cfc4ff", 2); KIT.trail(c, [[x - 22 * z, y + 24 * z], P[2], P[4], [x + 22 * z, y + 24 * z]], "#cfc4ff", 2); P.concat([[x - 22 * z, y + 24 * z], [x + 22 * z, y + 24 * z]]).forEach(function (q, i) { estar(c, q[0], q[1], 8 + 2 * Math.sin(v * 12 + i), "#ffe27a"); }); c.globalAlpha = 1; }
  },
};
DIE.beast = {
  n: "howls one last time and falls, and its paw prints lead away into the wild", t: 2.5,
  at: function (v) {
    var h = abump(v, 0.12, 0.35, 0.95, 1.1), f = KIT.seg(v, 1.08, 1.4), a = f * f, b = abump(v, 1.4, 1.47, 1.49, 1.6), o = afade(v, 1.75, 2.15);
    return { y: 6 * a - 5 * b, x: 30 * a, r: -4 * h - 78 * a, o: o, k: bextra({ "k-head": [-26 * h, 0, 8, -4 * h, -7 * h], "k-jaw": [0, 0, 13, 0, 0, 1 + 0.6 * h], "k-mane": [-6 * h, 0, 8, 0, 0, 1 + 0.08 * h], "k-nk": [4 * h, 0, 14], "k-lr": [24 * a, 20, 26], "k-ll": [10 * a, 20, 26] }, afade(v, 0.5, 1)) };
  },
  fx: function (c, v, z) {
    bhowl(c, v, 0.32, ART - 14 * z, ARG - 72 * z, 66 * z, "#ffe0a8", -2.2); bhowl(c, v, 0.6, ART - 14 * z, ARG - 72 * z, 82 * z, "#e8862e", -2.2); cdust(c, v, 1.38, ART + 20 * z, ARG, 12, 66 * z, 0.6);
    c.save(); c.translate(0, ARG); bbits(c, v, 1.4, ART + 10 * z, -20 * z, 9, 76 * z, 0.9, function (i) { bleaf(c, 6, i); }); c.restore();
    for (var i = 0; i < 14; i++) { var u = KIT.seg(v, 1.72 + i * 0.02, 2.3 + i * 0.02); if (u > 0 && u < 1) { c.save(); c.globalAlpha = 1 - u * u; c.translate(ART + 22 * z + (KIT.rnd(i) - 0.5) * 84 * z + 40 * u, ARG - (10 + 34 * KIT.rnd(i + 4)) * z - 50 * u); c.rotate(u * 7 + i); bleaf(c, 6, i); c.restore(); } } c.globalAlpha = 1;
    for (i = 0; i < 6; i++) bpaw(c, ART + (24 - i * 17) * z, ARG - 3 + (i % 2 ? 4 : -4) - i * 1.5, 9 * z, abump(v, 1.7 + i * 0.09, 1.78 + i * 0.09, 2.2, 2.48), i % 2 ? "#e8862e" : "#ffe0a8");
  },
};
DIE.chord = {
  n: "breaks its baton, takes a last bow, and the curtain falls", t: 2.5,
  at: function (v) {
    var q = abump(v, 0.05, 0.15, 0.4, 0.5), b = KIT.ez(KIT.seg(v, 0.55, 0.95)), d = KIT.seg(v, 0.15, 0.6);
    return { x: Math.sin(v * 60) * 2.4 * q, r: 26 * b, y: 2 * b, o: v < 1.5 ? 1 : 0, k: bextra({ "k-head": [-8 * q + 26 * b, 0, -22], "k-ar": [-40 * q + 74 * b, 15, -15], "k-al": [54 * b, -15, -15], "k-pp": [0, 0, -4, 0, 0, 1 - 0.3 * b], "k-lr": [-26 * b, 5, 24], "k-ll": [-26 * b, 5, 24], "k-n1": [160 * d, -46, -38, 0, 74 * d * d, 1, 1, afade(v, 0.7, 1)], "k-n2": [-160 * d, 40, 6, 0, 32 * d * d, 1, 1, afade(v, 0.7, 1)], "k-n3": [160 * d, -32, 24, 0, 14 * d * d, 1, 1, afade(v, 0.7, 1)] }, v < 1.5 ? 1 : 0) };
  },
  fx: function (c, v, z) {
    var u = KIT.seg(v, 0.14, 0.7), i; if (u > 0 && u < 1) [-1, 1].forEach(function (s) { c.save(); c.translate(ART - 44 * z + s * 22 * u, ARG - 92 * z - 30 * Math.sin(u * 3.14) + 84 * z * u * u); c.rotate(s * u * 11); eline(c, [[-9, 0], [9, 0]], "#f7f3e6", 3); c.restore(); }); KIT.spark(c, v, 0.14, ART - 44 * z, ARG - 92 * z, 11, "#eaffd0");
    /* the curtain comes down, and when it goes up nobody is there */
    var d = akf(v, [0.98, 0, 1.38, 1, 1.75, 1, 2.35, 0]), H = 138 * z, W = 66 * z, top = ARG + 5 - H, y = top + H * d + 3 * abump(v, 1.38, 1.43, 1.45, 1.55);
    if (d > 0) {
      var a = v > 2.1 ? 1 - KIT.seg(v, 2.25, 2.45) : KIT.seg(v, 0.98, 1.06); c.globalAlpha = a; c.fillStyle = BA.o; c.fillRect(ART - W - 2, top, W * 2 + 4, y - top + 2);
      for (i = 0; i < 9; i++) { var X = ART - W + (i * W * 2) / 9; c.fillStyle = i % 2 ? "#7a1226" : "#b8243c"; c.fillRect(X, top, (W * 2) / 9 + 0.6, y - top - 4); eoval(c, X + W / 9, y - 4, W / 9 - 0.4, 5, i % 2 ? "#7a1226" : "#b8243c"); }
      KIT.trail(c, [[ART - W, y - 10], [ART + W, y - 10]], "#e2b64a", 4); for (i = 0; i < 10; i++) { X = ART - W + (i * W * 2) / 9; c.beginPath(); c.arc(X, top, W / 8, 0, 3.15); c.fillStyle = "#7a1226"; c.fill(); } eline(c, [[ART - W - 7, top], [ART + W + 7, top]], "#e2b64a", 6); c.globalAlpha = 1;
    }
    cdust(c, v, 1.38, ART, ARG, 10, 66 * z, 0.5); for (i = 0; i < 9; i++) { u = KIT.seg(v, 1.85 + i * 0.03, 2.4); if (u > 0 && u < 1) bnote(c, ART + (KIT.rnd(i) - 0.5) * 90 * z, ARG - 12 - 56 * u * z, 0.9, Math.min(1, u * 5, (1 - u) * 3), i % 2); }
  },
};
DIE.eclipse = {
  n: "tears in two as sun and moon part, and both set below the horizon", t: 2.5,
  at: function (v) {
    var q = abump(v, 0.05, 0.25, 0.8, 0.95), d = KIT.ez(KIT.seg(v, 0.95, 1.5)), o = v < 0.98 ? 1 : 0;
    return { x: Math.sin(v * 64) * 2.6 * q, y: -8 * q, k: bextra({ "k-head": [0, 0, -36, 0, 0, 1 + 0.16 * q, 1, o], "k-ray": [160 * v, 0, -36, 0, 0, 1 + 0.4 * q, 1, o], "k-body": [0, 0, 42, 0, 0, Math.max(0.03, 1 - 0.94 * d), 1 + 0.2 * d, afade(v, 1.35, 1.6)], "k-al": [40 * q - 70 * d, -19, -6, 0, 40 * d, 1, 1, afade(v, 1.15, 1.5)], "k-ar": [-20 * q + 74 * d, 19, -6, 0, 30 * d, 1, 1, afade(v, 1.2, 1.6)] }, afade(v, 0.5, 0.95)) };
  },
  fx: function (c, v, z) {
    var x = ART, y = ARG - 80 * z, i, u = KIT.seg(v, 0.96, 2.35), e = u * u * 0.6 + u * 0.4;
    for (i = 0; i < 7; i++) { var a = i * 0.9 + 0.3, L = 54 * z * KIT.seg(v, 0.3 + i * 0.07, 0.95); if (L > 0 && v < 1) { c.globalAlpha = 0.8; KIT.trail(c, [[x, y], [x + Math.cos(a) * L, y + Math.sin(a) * L]], i % 2 ? "#ffcf5a" : "#c9d6f5", 4); } } c.globalAlpha = 1;
    KIT.flash(c, v, 0.96, x, y, 128 * z, "#fff", 0.4); KIT.ring(c, v, 0.96, x, y, 116 * z, "#ff9ac0", 0.55, 6); KIT.burst(c, v, 0.96, x, y, ["#ffcf5a", "#c9d6f5", "#c8364e", "#2c3568"], 24, 120 * z, 0.8, 5);
    /* both go down in an arc, the ground hides them */
    if (u > 0 && u < 1) { c.save(); c.beginPath(); c.rect(-100, -100, ARW + 220, ARG + 103); c.clip(); var X = 70 * z * Math.sin(u * 1.57), Y = y - 26 * z * Math.sin(Math.min(1, u * 2.2) * 3.14) * (u < 0.46 ? 1 : 0) + (ARG + 34 * z - y) * e; c.globalAlpha = 0.3 * (1 - u); KIT.trail(c, [[x, y], [x + X, Y]], "#ffcf5a", 12); KIT.trail(c, [[x, y], [x - X, Y]], "#c9d6f5", 12); c.globalAlpha = 1; bsun(c, x + X, Y, 15 * z, v * 1.4); bmoon(c, x - X, Y, 17 * z, 0.3); c.restore(); }
    KIT.flash(c, v, 2.12, x + 70 * z, ARG, 44 * z, "#ff8a3c", 0.38); KIT.flash(c, v, 2.12, x - 70 * z, ARG, 44 * z, "#9fb0dd", 0.38);
  },
};
DIE.oath = {
  n: "kneels on its sword and rises as light, and its empty armour falls apart", t: 2.5,
  at: function (v) {
    var n = KIT.ez(KIT.seg(v, 0.12, 0.6)), D = function (a) { var u = KIT.seg(v, a, a + 0.34); return u * u; }, F = afade(v, 2.05, 2.42), h = D(1.4), b = D(1.52), s = D(1.46), p = D(1.42), l = D(1.62), w = 0.7 * abump(v, 0.75, 1.15, 1.25, 1.45);
    return { y: 13 * n * (1 - KIT.seg(v, 1.4, 1.7)), w: w, k: bextra({ "k-head": [12 * n - 70 * h, 0, -28, -14 * h, 62 * h, 1, 1, F], "k-body": [4 * n + 6 * b, 0, 28, 0, 14 * b, 1 - 0.2 * b, 1 + 0.1 * b, F], "k-pr": [60 * p, 24, -14, 12 * p, 48 * p, 1, 1, F], "k-pl": [60 * p, 24, -14, 12 * p, 48 * p, 1, 1, F], "k-lr": [-30 * n + 74 * l, 8, 24, 5 * l, -12 * n + 13 * l, 1, 1, F], "k-ll": [-30 * n + 74 * l, 8, 24, 5 * l, -12 * n + 13 * l, 1, 1, F], "k-cape": [0, 0, 40, 0, 0, Math.max(0.05, 1 - 0.92 * D(1.4)), 1 + 0.2 * D(1.4), F], "k-ar": [0, 0, 0, 0, 0, 1, 1, v < 0.45 ? 1 : 0], "k-al": [-10 * n - 66 * s, -30, 34, -10 * s, 5 * s, 1, 1, F], "k-halo": [0, 0, -56, 0, -80 * KIT.ez(KIT.seg(v, 1.2, 2.2)), 1 + 0.5 * KIT.seg(v, 1.2, 2.2), 1, afade(v, 1.8, 2.3)] }, afade(v, 0.4, 1)) };
  },
  fx: function (c, v, z) {
    var a = KIT.seg(v, 0.4, 0.46), i, u; bsword(c, ART - 40 * z, ARG + 6, 1.12 * z, 0.05 + 0.02 * Math.sin(v * 40) * afade(v, 0.5, 0.9), a * afade(v, 2.15, 2.48)); KIT.spark(c, v, 0.46, ART - 40 * z, ARG, 9, "#fff3b8"); cdust(c, v, 0.55, ART, ARG, 8, 46 * z, 0.45);
    bpillar(c, ART, ARG + 2, 36 * z, abump(v, 0.75, 1.1, 1.5, 2.1), v);
    /* what was inside goes up */
    u = KIT.seg(v, 1.22, 2.3); if (u > 0 && u < 1) { var y = ARG - (54 + 120 * u * u) * z; KIT.orb(c, ART, y, 13 * z * (1 - 0.5 * u), "#ffe9a0"); [-1, 1].forEach(function (s) { c.globalAlpha = (1 - u) * 0.9; var f = 9 * Math.sin(v * 16); c.beginPath(); c.moveTo(ART + s * 6 * z, y + 4 * z); c.quadraticCurveTo(ART + s * 20 * z, y - 34 * z - f, ART + s * 50 * z, y - 30 * z - f); c.quadraticCurveTo(ART + s * 47 * z, y - 12 * z - f * 0.6, ART + s * 36 * z, y - 5 * z - f * 0.5); c.quadraticCurveTo(ART + s * 34 * z, y + 6 * z, ART + s * 22 * z, y + 6 * z); c.quadraticCurveTo(ART + s * 18 * z, y + 14 * z, ART + s * 6 * z, y + 4 * z); c.fillStyle = "#fff3c0"; c.fill(); }); c.globalAlpha = 1; }
    for (i = 0; i < 12; i++) { u = KIT.seg(v, 1 + i * 0.06, 1.7 + i * 0.06); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; estar(c, ART + (KIT.rnd(i) - 0.5) * 90 * z, ARG - 100 * u * z, 6, i % 2 ? "#fff" : "#ffd76a"); } } c.globalAlpha = 1;
    [1.74, 1.8, 1.86].forEach(function (T, i) { cdust(c, v, T, ART + (i - 1) * 24 * z, ARG, 5, 28 * z, 0.35); KIT.spark(c, v, T, ART + (i - 1) * 24 * z, ARG - 4, 6, "#fff"); });
  },
};
DIE.pact = {
  n: "sees its contract tear, shrieks and scatters into a cloud of butterflies", t: 2.5,
  at: function (v) {
    var q = abump(v, 0.3, 0.45, 0.95, 1.15), s = Math.sin(v * 52) * q, u = KIT.seg(v, 0.95, 1.5), e = u * u, w = Math.sin(v * 40) * q, o = afade(v, 1.2, 1.5);
    return { x: 2 * s, y: -6 * q, r: 3 * s, k: bextra({ "k-al": [40 * abump(v, 0, 0.15, 0.4, 0.8), -11, -12, 0, -8 * q, 1, 1, v < 0.32 ? 1 : 0], "k-ar": [-90 * q, 11, -12, 0, 0, 1, 1, o], "k-star": [0, 37, -22, 0, 0, Math.max(0.01, 1 - KIT.seg(v, 0.3, 0.6))], "k-head": [-10 * q + 6 * s, 0, -16, 0, -2 * q, 1 - 0.6 * e, 1, o], "k-body": [6 * s, 0, 40, 0, 0, Math.max(0.05, 1 - 0.85 * e), 1 - 0.3 * e, afade(v, 1.35, 1.6)], "k-wr": [14 * w - 40 * e, 8, -6, 0, 0, Math.max(0.05, 1 - 0.8 * e), 1, o], "k-wl": [-14 * w + 40 * e, -8, -6, 0, 0, Math.max(0.05, 1 - 0.8 * e), 1, o], "k-mu": [0, 0, 43, 0, 0, Math.max(0.01, 1 + 0.5 * abump(v, 1.5, 1.7, 1.8, 2) - KIT.seg(v, 2.2, 2.45))] }, afade(v, 0.5, 1)) };
  },
  fx: function (c, v, z) {
    var u = KIT.seg(v, 0.3, 1.1), i, x = ART + 38 * z, y = ARG - 34 * z; if (u > 0 && u < 1) [-1, 1].forEach(function (s) { c.save(); c.globalAlpha = 1 - KIT.seg(u, 0.75, 1); c.translate(x + s * 30 * u * z, y - 18 * Math.sin(u * 3.14) * z + 26 * u * z); c.rotate(s * (0.2 + u * 1.6)); c.scale(z, z); c.beginPath(); c.moveTo(0, -15); c.lineTo(s * 10, -15); c.lineTo(s * 10, 15); c.lineTo(0, 15); c.lineTo(s * 4, 8); c.lineTo(-s * 2, 2); c.lineTo(s * 4, -6); c.closePath(); c.fillStyle = "#f6ecd0"; c.fill(); c.lineWidth = 2; c.strokeStyle = BA.o; c.stroke(); c.restore(); });
    KIT.flash(c, v, 0.3, x, y, 46 * z, "#ff9aa8", 0.25); KIT.burst(c, v, 0.32, x, y, ["#d8344e", "#f6ecd0"], 10, 54 * z, 0.5, 4); bhowl(c, v, 0.42, ART, ARG - 72 * z, 52 * z, "#f0c8ff", -1.57);
    bflies(c, v, 1.02, ART, ARG - 48 * z, 26, 150 * z, 1.1); KIT.flash(c, v, 1.12, ART, ARG - 46 * z, 84 * z, "#f0c8ff", 0.35); KIT.burst(c, v, 1.15, ART, ARG - 46 * z, ["#e8a0ff", "#ffe27a", "#fff"], 20, 104 * z, 0.75, 4.4);
    for (i = 0; i < 7; i++) { var a = i * 0.898 + 0.4; bshroom(c, ART + Math.cos(a) * 46 * z, ARG + 2 + Math.sin(a) * 9 * z, 0.8 * z, akf(v, [1.45 + i * 0.05, 0, 1.6 + i * 0.05, 1.2, 1.7 + i * 0.05, 1, 2.2, 1, 2.45, 0])); }
  },
};

/* ---------------------------------------------------------------- moves ---------------------------------------------------------------- */
MOVE.undead = {
  n: "is carried along by hands of bone that come out of the ground",
  at: function (m) { var a = bbeat(m) * 3.1416, s = Math.sin(a) * m.g; return { y: -9 * m.h - 3 * Math.abs(s), r: 4 * s + 2 * m.g, k: { "k-al": [-5 * s, -20, -4, 0, -3 * m.g], "k-ar": [-24 * m.g + 8 * s, 20, -4], "k-fire": [-14 * m.g, -42, -34, 0, 0, 1 + 0.15 * m.g], "k-head": [-3 * s, 0, -14], "k-crown": [3 * s, 0, -46, 0, -2 * Math.abs(s)], "k-tomb": [-2.4 * s, 0, 42], "k-xf": [0, 0, 0, 0, -4 * Math.abs(s)] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.09, 1, function (u, i) { var a = abump(u, 0, 0.14, 0.35, 0.85), s = i % 2 ? 1 : -1; if (a <= 0) return; eoval(c, s * 15, 2, 12 * a, 3 * a, "#3b2f26"); bhand(c, s * 15, 2, 25 * a, 0, KIT.seg(u, 0.25, 0.6), 0.8, s); });
    mvTrail(c, m, at, 0.05, 0.6, function (u, i) { c.globalAlpha = 1 - u; eoval(c, (KIT.rnd(i) - 0.5) * 50, -3 - 18 * u, 3.4 * (1 - u) + 1, 3.4 * (1 - u) + 1, "#8ee04a"); });
    c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); if (m.h > 0) [-24, -8, 8, 24].forEach(function (x, i) { bhand(c, x, 6, 15 * m.h + 3 * Math.sin(m.t * 17 + i * 2), 0, 0.25, 0.75, i % 2 ? 1 : -1); }); KIT.ring(c, m.t, m.T, 0, 0, 74, "#8ee04a", 0.42, 5); c.restore(); mvStop(c, m, 10, 52, DUST);
  },
};
MOVE.stars = {
  n: "scuttles on eight legs and leaves a thread of stars behind",
  at: function (m) { var a = m.t * 32, k = bspid({}, a, 1.5 * m.g), s = Math.sin(a) * m.g; if (m.b > 0) bspread(k, 0, 0), k["k-r1"] = [-9 * m.b, 12, 0], k["k-l1"] = [-9 * m.b, 12, 0], k["k-r4"] = [9 * m.b, 10, -6], k["k-l4"] = [9 * m.b, 10, -6]; k["k-ab"] = [-6 * m.g + 2 * s, 0, -6, -4 * m.g, 2 * Math.abs(s)]; k["k-head"] = [2 * s, 0, 4]; k["k-th"] = [24 * m.g + 6 * s, 0, 22]; k["k-xb"] = [-4 * m.g, 0, -26, -4 * m.g, 0]; return { y: -3 * Math.abs(s) + 7 * m.b, r: 5 * m.g, k: k }; },
  fx: function (c, m, at) {
    var p = [], i, T = Math.min(m.t, m.T), a = 1 - KIT.seg(m.t, m.T + 0.05, m.T + 0.45); for (i = Math.max(0, m.t - 1.3); i < T; i += 0.03) p.push(at(i)); p.push(at(T)); if (p.length > 1) { c.globalAlpha = a; KIT.trail(c, p, "#5b3fa8", 5); KIT.trail(c, p, "#efe9ff", 2); }
    mvTrail(c, m, at, 0.13, 1.25, function (u, i) { c.globalAlpha = 1 - KIT.seg(u, 0.6, 1); estar(c, 0, (i % 2 ? 5 : -5), 12 * Math.min(1, u * 8), BA.o); estar(c, 0, (i % 2 ? 5 : -5), 9.6 * Math.min(1, u * 8), "#ffe27a"); });
    mvTrail(c, m, at, 0.06, 0.32, function (u, i) { mvPuff(c, u, i % 2 ? 42 : -42, 1, 6, DUST, 0.5); }); c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); KIT.burst(c, m.t, m.T, 0, -8, ["#ffe27a", "#cfc4ff"], 12, 72, 0.45, 4.4); c.restore(); mvStop(c, m, 9, 54, DUST);
  },
};
MOVE.beast = {
  n: "bounds along with its tongue out and skids to a halt",
  at: function (m) { var a = bbeat(m) * 3.1416, h = Math.abs(Math.sin(a)) * m.g, s = Math.cos(a) * m.g * (Math.sin(a) >= 0 ? 1 : -1); return { y: -21 * h, r: -9 * s + 5 * m.g - 12 * m.b, sy: 1 - 0.09 * (1 - h) * m.g - 0.08 * m.b, sx: 1 + 0.07 * h, k: { "k-lr": [42 * h - 14 * m.b, 22, 20, 0, 0], "k-ll": [-42 * h + 14 * m.b, 22, 20, 0, 0], "k-head": [6 * s - 6 * m.b, 0, 6, 3 * m.g, 3 * h], "k-mane": [-4 * s, 0, 4, -4 * m.g, 0, 1 + 0.06 * h], "k-jaw": [0, 0, 13, 0, 0, 1 + 0.3 * h], "k-nk": [-8 * s, 0, 14, 0, -4 * h], "k-xb": [4 * s, 0, 20, -5 * m.g, 9 * h], "k-xf": [6 * s, 0, 6, 3 * m.g, 3 * h] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.0925, 1.25, function (u, i) { bpaw(c, i % 2 ? 12 : -12, i % 2 ? 4 : -3, 9.5, 0.85 * (1 - KIT.seg(u, 0.5, 1)), "#4a3020"); });
    mvTrail(c, m, at, 0.185, 0.5, function (u) { for (var j = 0; j < 5; j++) mvPuff(c, u, (j - 2) * 15 * (0.6 + u), 1, 9, DUST, 0.6); });
    mvTrail(c, m, at, 0.14, 0.7, function (u, i) { c.globalAlpha = 1 - u; c.translate((KIT.rnd(i) - 0.5) * 60, -8 - 40 * Math.sin(u * 2.6) * KIT.rnd(i + 3)); c.rotate(u * 8 + i); bleaf(c, 5, i); }); mvStop(c, m, 14, 66, DUST);
  },
};
MOVE.chord = {
  n: "strides along on five lines of music and conducts",
  at: function (m) { var a = bbeat(m) * 3.1416 * 0.5, s = Math.sin(a) * m.g, h = Math.abs(Math.cos(a)) * m.g; return { y: -9 * m.h - 5 * h, r: 5 * m.g - 6 * m.b, k: { "k-lr": [-34 * s, 5, 24], "k-ll": [-34 * s, 5, 24], "k-ar": [-22 * m.g + 30 * s + 26 * m.b, 15, -15], "k-al": [22 * m.g + 26 * s, -15, -15], "k-tr": [8 * s - 12 * m.g, 6, 20], "k-tl": [8 * s + 12 * m.g, 6, 20], "k-head": [4 * s + 8 * m.b, 0, -22], "k-n1": [16 * s, -46, -38, -9 * m.g, -4 * h], "k-n2": [-16 * s, 40, 6, -9 * m.g, -4 * h], "k-n3": [16 * s, -32, 24, -9 * m.g, -4 * h], "k-xb": [-2 * s, 0, 42], "k-pp": [0, 0, -4, 0, -2 * h, 1 + 0.06 * h] } }; },
  fx: function (c, m, at) {
    var i, j, t0 = Math.max(0, m.t - 1.4), T = Math.min(m.t, m.T), a = 1 - KIT.seg(m.t, m.T + 0.1, m.T + 0.48); if (T > t0 + 0.02 && a > 0) for (i = 0; i < 5; i++) { var p = []; for (j = 0; j <= 18; j++) { var t = t0 + ((T - t0) * j) / 18, q = at(t); p.push([q[0], q[1] + ((i - 2) * 6.5 + 3 * Math.sin(t * 9 + i * 0.4)) * m.z]); } c.globalAlpha = 0.5 * a; KIT.trail(c, p, BA.o, 4); c.globalAlpha = a; KIT.trail(c, p, "#c9f7a4", 1.9); } c.globalAlpha = 1;
    mvTrail(c, m, at, 0.15, 1.2, function (u, i) { bnote(c, 0, [-10, 4, -3, 9][i % 4] - 6 * Math.sin(u * 3), 1.15 * Math.min(1, u * 9), 1 - KIT.seg(u, 0.6, 1), i % 3 === 1, i % 4 === 2 ? "#ffe27a" : "#8be04e"); });
    c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); KIT.ring(c, m.t, m.T, 0, 0, 76, "#8be04e", 0.42, 5); for (i = 0; i < 6; i++) { var u = KIT.seg(m.t, m.T, m.T + 0.45); if (u > 0 && u < 1) bnote(c, (i - 2.5) * 22 * (0.5 + u), -8 - 26 * Math.sin(u * 3.14), 1, 1 - u, i % 2); } c.restore();
  },
};
MOVE.eclipse = {
  n: "floats along between a trail of daylight and a trail of night",
  at: function (m) { var s = Math.sin(m.t * 9); return { y: -15 * m.h + 2.4 * s * m.h, r: 5 * m.g - 4 * m.b, k: { "k-ray": [m.t * 130 * m.g, 0, -36, 0, 0, 1 + 0.12 * m.h], "k-al": [20 * m.g + 6 * s * m.g, -19, -6], "k-ar": [-10 * m.g + 5 * s * m.g, 19, -6], "k-sun": [m.t * 200 * m.g, -48, -14], "k-body": [7 * m.g + 2 * s * m.g, 0, -16, 0, 0, 1, 1 + 0.06 * m.g], "k-xb": [0, 0, -16, 0, 0, 1 + 0.04 * s * m.h] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.022, 1, function (u, i) { c.globalAlpha = 0.85 * (1 - u); var r = 9 * (1 - u) + 1, w = 5 * Math.sin(i * 0.3); eoval(c, -4 + w, -7, r * 1.5, r * 0.8, i % 2 ? "#ffcf5a" : "#ff8a3c"); eoval(c, 4 - w, 6, r * 1.5, r * 0.8, i % 2 ? "#3b478c" : "#6d7fc4"); });
    /* the phases of the moon */
    mvTrail(c, m, at, 0.2, 1.3, function (u, i) { var r = 9 * Math.min(1, u * 7), k = i % 4; c.globalAlpha = 1 - KIT.seg(u, 0.6, 1); eoval(c, 0, -2, r + 2, r + 2, BA.o); eoval(c, 0, -2, r, r, "#f7eef2"); if (k) { c.beginPath(); c.arc(0, -2, r, -1.57, 1.57); c.ellipse(0, -2, r * [0, 0.4, 0, 0.7][k], r, 0, 1.57, 4.71, k !== 3); c.closePath(); c.fillStyle = "#150c18"; c.fill(); } });
    c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); if (m.h > 0) { c.globalAlpha = 0.4 * m.h; eoval(c, 0, 1, 36, 8, "#150c18"); c.globalAlpha = 1; } KIT.ring(c, m.t, m.T, 0, 0, 84, "#ffcf5a", 0.44, 5); KIT.ring(c, m.t, m.T + 0.06, 0, 0, 60, "#9fb0dd", 0.42, 5); c.restore();
  },
};
MOVE.oath = {
  n: "marches in full armour, and its footprints glow in gold",
  at: function (m) { var a = bbeat(m) * 3.1416, s = Math.sin(a) * m.g, h = Math.abs(s), w = Math.sin(m.t * 14) * m.g; return { y: -5 * h, r: 3 * s + 3 * m.g, sy: 1 - 0.06 * m.b, k: { "k-lr": [-22 * s, 8, 20, 0, -7 * Math.max(0, s)], "k-ll": [-22 * s, 8, 20, 0, -7 * Math.max(0, -s)], "k-ar": [-16 * m.g + 6 * s - 20 * m.b, 27, -6], "k-al": [5 * s, -30, 4, 0, -3 * h], "k-cape": [6 * m.g + 2 * w, 0, -16, -6 * m.g, 0, 1, 1 + 0.12 * m.g + 0.03 * w], "k-head": [-2 * s, 0, -18], "k-pr": [4 * s, 20, -14, 0, -2 * h], "k-pl": [-4 * s, 20, -14, 0, -2 * h], "k-halo": [2 * s, 0, -56, 0, -2 * h], "k-xb": [-4 * h, 0, 0, 0, 0, 1 + 0.05 * h], "k-xf": [0, 0, 0, 0, -3 * h] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.185, 1.35, function (u, i) { var s = i % 2 ? 12 : -12, a = 1 - KIT.seg(u, 0.5, 1); c.globalAlpha = 0.5 * a; eoval(c, s, 1, 17, 6, "#ffd76a"); c.globalAlpha = a; eoval(c, s, 1, 11, 4.2, BA.o); eoval(c, s, 1, 9.6, 3.2, "#fff3b8"); if (u < 0.35) { c.globalAlpha = 1 - u / 0.35; c.fillStyle = "#ffe9a0"; c.beginPath(); c.moveTo(s - 9, 1); c.lineTo(s - 5, -30 * (0.4 + u)); c.lineTo(s + 5, -30 * (0.4 + u)); c.lineTo(s + 9, 1); c.fill(); } });
    mvTrail(c, m, at, 0.185, 0.45, function (u, i) { for (var j = 0; j < 4; j++) mvPuff(c, u, (i % 2 ? 14 : -14) + (j - 1.5) * 13 * (0.6 + u), 1, 8, DUST, 0.55); });
    mvStop(c, m, 11, 54, DUST); c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); KIT.ring(c, m.t, m.T, 0, 0, 82, "#ffd76a", 0.44, 6); KIT.burst(c, m.t, m.T, 0, -6, ["#ffd76a", "#fff"], 9, 56, 0.42, 4); c.restore();
  },
};
MOVE.pact = {
  n: "flutters along in long hops, and mushrooms sprout behind it",
  at: function (m) { var a = bbeat(m) * 1.5708, h = Math.abs(Math.sin(a)) * m.g, f = Math.sin(m.t * 25) * m.h; return { y: -9 * m.h - 24 * h, r: 7 * m.g + 5 * Math.cos(a) * m.g - 6 * m.b, k: { "k-wr": [15 * f, 8, -6, 0, 0, 1 + 0.05 * m.h, 1 - 0.16 * Math.abs(f)], "k-wl": [-15 * f, -8, -6, 0, 0, 1 + 0.05 * m.h, 1 - 0.16 * Math.abs(f)], "k-body": [9 * m.g, 0, -14, 0, 0, 1 + 0.03 * h], "k-ar": [-30 * m.g - 10 * h, 11, -12], "k-al": [24 * m.g + 8 * h, -11, -12], "k-head": [-6 * m.g, 0, -16], "k-mu": [0, 0, 43, 0, 0, Math.max(0.02, 1 - m.h)], "k-xf": [-4 * m.g, 0, -16, 0, -3 * h] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.13, 1.3, function (u, i) { bshroom(c, (i % 2 ? 13 : -13) + 5 * KIT.rnd(i), 3, 0.75 + 0.3 * KIT.rnd(i + 2), akf(u, [0, 0, 0.12, 1.2, 0.2, 1, 0.75, 1, 1, 0])); });
    mvTrail(c, m, at, 0.035, 0.75, function (u, i) { c.globalAlpha = 1 - u; estar(c, (KIT.rnd(i) - 0.5) * 60, -14 - 50 * KIT.rnd(i + 5) + 26 * u, 6 * (1 - 0.5 * u), i % 2 ? "#ffe27a" : "#e8a0ff"); });
    c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); if (m.h > 0) for (var i = 0; i < 3; i++) { var a = m.t * 5 + i * 2.1; bfly2(c, Math.cos(a) * 58, -52 + Math.sin(a * 1.4) * 24, 0.8, Math.sin(m.t * 30 + i), m.h, i); } KIT.burst(c, m.t, m.T, 0, -6, ["#e8a0ff", "#ffe27a", "#fff"], 13, 66, 0.45, 4); c.restore();
  },
};

/* ---------------------------------------------------------------- arrivals: 2.5 seconds ---------------------------------------------------------------- */
COME.undead = {
  n: "breaks out of its grave, puts on its crown and lights its staff", t: 2.5, clip: 1,
  at: function (t) {
    var s = KIT.ez(KIT.seg(t, 0.1, 0.5)), u = akf(t, [0.95, 0, 1.45, 1.06, 1.58, 1]), h = abump(t, 1.95, 2.08, 2.2, 2.42), w = Math.sin(t * 50) * abump(t, 0.85, 0.95, 1.3, 1.45), d = 104 * (1 - u), on = t > 0.95 ? 1 : 0;
    return { x: 1.5 * w, k: blate({ "k-tomb": [1.4 * w, 0, 42, 0, 100 * (1 - s)], "k-body": [0, 0, 0, 0, d, 1, 1, on], "k-head": [-8 * h, 0, -14, 0, d - 2 * h, 1, 1, on], "k-al": [-12 * (1 - KIT.seg(t, 1.45, 1.6)) + 7 * h, -20, -4, 0, d - 10 * h, 1, 1, on], "k-ar": [-104 * akf(t, [0.95, 1, 1.45, 1, 1.75, 0]) - 60 * h, 20, -4, 0, d, 1, 1, on], "k-fire": [0, -42, -34, 0, 0, Math.max(0.01, akf(t, [1.95, 0, 2.08, 1.7, 2.25, 1]))], "k-crown": t < 1.52 ? [0, 0, 0, 0, 0, 1, 1, 0] : cin(t, 1.52, 0.32, 26, -84, 260, 0, -48) }, t) };
  },
  bk: function (c, t) { chole(c, akf(t, [0.6, 0, 0.95, 1, 1.5, 1, 2.3, 0]), 60); },
  fx: function (c, t) {
    cdust(c, t, 0.14, 0, 0, 9, 52, 0.5); var i, a = abump(t, 0.52, 0.75, 1.05, 1.35); [[-34, 1, 0], [30, -1, 0.1], [-14, 1, 0.16]].forEach(function (q, i) { bhand(c, q[0], 4, 34 * abump(t, 0.52 + q[2], 0.74 + q[2], 1.05, 1.32), 0, KIT.seg(t, 0.8 + q[2], 0.95 + q[2]), 1, q[1]); if (t < 1.35) cdust(c, t, 0.52 + q[2], q[0], 0, 5, 22, 0.35); });
    c.save(); bbits(c, t, 0.98, 0, -6, 12, 80, 0.8, function (i) { cstone(c, 4 + (i % 3) * 2, "#6a5038"); }); c.restore(); cdust(c, t, 0.98, 0, 0, 12, 70, 0.6); chit(c, t, 1.84, 0, -92);
    KIT.flash(c, t, 1.98, -42, -96, 54, "#8ee04a", 0.36); KIT.burst(c, t, 1.98, -42, -96, ["#8ee04a", "#eaffb0"], 14, 60, 0.5, 4); KIT.ring(c, t, 2.02, 0, 0, 88, "#8ee04a", 0.45, 5);
  },
};
COME.stars = {
  n: "lets itself down from the sky on a thread, and the stars light up around it", t: 2.5,
  at: function (t) {
    var d = akf(t, [0.35, 0, 1.15, 1.08, 1.32, 0.94, 1.48, 1]), l = akf(t, [1.4, 0, 1.6, 1]), w = Math.sin(t * 6) * (1 - l), b = abump(t, 1.58, 1.66, 1.7, 1.88), k = {}, i, f = 1 - l, h = abump(t, 1.9, 2.04, 2.16, 2.4);
    for (i = 1; i < 5; i++) { k["k-r" + i] = [[34, 24, 16, 50][i - 1] * f + 4 * Math.sin(t * 13 + i) * f - (i === 4 ? 22 * h : 0), 10, 4, -3 * f, 0]; k["k-l" + i] = [[34, 24, 16, 50][i - 1] * f + 4 * Math.cos(t * 13 + i) * f - (i === 4 ? 22 * h : 0), 10, 4, -3 * f, 0]; }
    k["k-ab"] = [0, 0, -6, 0, 0, 1 + 0.08 * h]; k["k-head"] = [0, 0, 4, 0, 4 * b]; k["k-th"] = [0, 0, 22, 0, 0, Math.max(0.01, akf(t, [1.9, 0, 2.2, 1.15, 2.35, 1]))]; k["k-xb"] = [0, 0, -26, 0, 0, Math.max(0.05, KIT.ez(KIT.seg(t, 1.7, 2.2)))]; k["k-xf"] = [0, 0, 0, 0, -20 * (1 - KIT.seg(t, 1.85, 2.2)), 1, 1, KIT.seg(t, 1.85, 2.1)];
    return { y: -260 * (1 - d) - 24 * (1 - l) + 5 * b, r: 7 * w, sy: 1 - 0.07 * b, o: t > 0.35 ? 1 : 0, k: k };
  },
  bk: function (c, t) {
    /* the thread and the star it hangs on; then its sign in the sky */
    var P = COME.stars.at(t), a = akf(t, [0, 0, 0.15, 1, 1.45, 1, 1.75, 0]), e = t < 0.35 ? -96 - 400 * (1 - KIT.seg(t, 0.05, 0.35)) : P.y - 98; if (a > 0) { c.globalAlpha = a; KIT.trail(c, [[0, -520], [0, e]], "#5b3fa8", 4.4); KIT.trail(c, [[0, -520], [0, e]], "#efe9ff", 1.9); c.globalAlpha = 1; }
    bweb(c, 0, -48, 76, KIT.seg(t, 1.5, 2.05), 0.75 * (1 - KIT.seg(t, 2.1, 2.45)));
  },
  fx: function (c, t) { cdust(c, t, 1.6, 0, 0, 11, 66, 0.5); [-1, 1].forEach(function (s) { cdust(c, t, 1.58, s * 52, 0, 5, 24, 0.4); }); KIT.burst(c, t, 1.92, 0, -76, ["#ffe27a", "#cfc4ff", "#fff"], 18, 104, 0.55, 5); KIT.flash(c, t, 1.92, 0, -70, 70, "#cfc4ff", 0.32); for (var i = 0; i < 8; i++) { var a = abump(t, 1.5 + i * 0.06, 1.62 + i * 0.06, 1.95, 2.42), q = i * 0.785 + 0.39; c.globalAlpha = a; estar(c, Math.cos(q) * 84, -50 + Math.sin(q) * 68, 9, "#ffe27a"); } c.globalAlpha = 1; },
};
COME.beast = {
  n: "is a pair of eyes in the dark, then it leaps out of the bushes and howls", t: 2.5,
  at: function (t) {
    var u = KIT.seg(t, 0.95, 1.42), h = abump(t, 1.62, 1.8, 2.12, 2.4), b = abump(t, 1.4, 1.47, 1.5, 1.66);
    return { x: -112 * (1 - u), y: -74 * Math.sin(u * 3.14) * (u < 1 ? 1 : 0), r: u < 1 ? -26 + 42 * u : 16 * (1 - KIT.seg(t, 1.42, 1.6)), sy: 1 - 0.15 * b, sx: 1 + 0.09 * b, o: t > 0.95 ? 1 : 0, k: { "k-head": [-24 * h, 0, 8, -3 * h, -6 * h], "k-jaw": [0, 0, 13, 0, 0, 1 + 0.6 * h + 0.4 * (u < 1 ? 1 : 0)], "k-mane": [-5 * h, 0, 8, 0, 0, 1 + 0.09 * h + 0.08 * b], "k-lr": [u < 1 ? 44 : 0, 22, 20], "k-ll": [u < 1 ? -44 : 0, 22, 20], "k-nk": [6 * h, 0, 14, 0, -5 * b], "k-xb": [0, 0, 40, 0, 34 * (1 - KIT.ez(KIT.seg(t, 1.6, 1.95))), 1, 1, KIT.seg(t, 1.6, 1.8)], "k-xf": [-24 * h, 0, 8, -3 * h, -6 * h] } };
  },
  fx: function (c, t) {
    /* bushes with eyes in the dark; they shake and burst */
    var a = akf(t, [0, 0, 0.22, 1, 0.95, 1, 1.2, 0]), i, s = Math.sin(t * 50) * abump(t, 0.6, 0.72, 0.9, 1) * 3, e = abump(t, 0.3, 0.38, 0.88, 0.95) * (t > 0.56 && t < 0.63 ? 0 : 1);
    if (a > 0) { c.save(); c.translate(-112 + s, 2); c.scale(a, a); [[-26, -16, 21], [24, -15, 21], [0, -28, 25], [-12, -9, 20], [13, -8, 20]].forEach(function (q, i) { eoval(c, q[0], q[1], q[2] + 2, q[2] * 0.86 + 2, BA.o); }); [[-26, -16, 21], [24, -15, 21], [0, -28, 25], [-12, -9, 20], [13, -8, 20]].forEach(function (q, i) { eoval(c, q[0], q[1], q[2], q[2] * 0.86, i % 2 ? "#3f6b34" : "#4f8040"); }); eoval(c, 0, -20, 23, 13, "#16211a"); [-9, 9].forEach(function (x) { if (e > 0) { eoval(c, x, -21, 6 * e, 4 * e, "#ffd03a"); eoval(c, x, -21, 1.5, 3.4 * e, BA.o); } }); c.restore(); }
    c.save(); bbits(c, t, 0.95, -112, -24, 14, 84, 0.85, function (i) { bleaf(c, 6, i); }); c.restore(); cdust(c, t, 0.95, -104, 0, 8, 42, 0.45); cdust(c, t, 1.42, 0, 0, 13, 78, 0.6); KIT.ring(c, t, 1.42, 0, 0, 80, "#ffe0a8", 0.4, 5);
    bhowl(c, t, 1.74, 12, -72, 82, "#ffe0a8", -1.1); bhowl(c, t, 1.92, 12, -72, 96, "#e8862e", -1.1);
  },
};
COME.chord = {
  n: "is put together by a swirl of notes, taps its baton twice and bows", t: 2.5,
  at: function (t) {
    var T = abump(t, 1.42, 1.48, 1.49, 1.56) + abump(t, 1.62, 1.68, 1.69, 1.76), b = abump(t, 1.82, 2.02, 2.14, 2.42), p = function (a, x, y) { return cpop(t, a, 0.3, x, y); };
    var hd = p(0.98, 0, -24), ar = p(1.1, 15, -15), al = p(1.04, -15, -15); hd[0] = 22 * b; if (t > 1.4) { ar = [-20 * KIT.seg(t, 1.4, 1.46) * (1 - KIT.seg(t, 1.76, 1.86)) + 24 * T + 58 * b, 15, -15]; al = [44 * b, -15, -15]; }
    return { r: 16 * b, k: blate({ "k-lr": p(0.55, 5, 42), "k-ll": p(0.6, 5, 42), "k-tr": p(0.7, 8, 16), "k-tl": p(0.74, 8, 16), "k-body": p(0.8, 0, 26), "k-pp": p(1.2, 0, -8), "k-head": hd, "k-ar": ar, "k-al": al, "k-n1": p(1.45, -46, -38), "k-n2": p(1.65, 40, 6), "k-n3": p(1.55, -32, 24) }, t) };
  },
  bk: function (c, t) { var u = KIT.seg(t, 0, 0.5), a = akf(t, [0, 0, 0.12, 1, 1.05, 1, 1.4, 0]), i, j; if (a <= 0) return; for (i = 0; i < 5; i++) { var p = [], n = Math.floor(30 * u); for (j = 0; j <= n; j++) { var q = j / 30, A = q * 12 + t * 3, R = 96 - 64 * q; p.push([Math.cos(A) * R, -104 * q - 4 + Math.sin(A) * R * 0.2 - (i - 2) * 4.6]); } if (p.length > 1) { c.globalAlpha = 0.5 * a; KIT.trail(c, p, BA.o, 3.6); c.globalAlpha = a; KIT.trail(c, p, "#c9f7a4", 1.7); } } c.globalAlpha = 1; },
  fx: function (c, t) {
    for (var i = 0; i < 16; i++) { var u = KIT.seg(t, 0.1 + i * 0.05, 0.75 + i * 0.05); if (u > 0 && u < 1) { var A = i * 2.4 + u * 6, R = 118 * (1 - u) + 6; bnote(c, Math.cos(A) * R, -48 + Math.sin(A) * R * 0.55, 1.1, Math.min(1, u * 5, (1 - u) * 5), i % 3 === 0, i % 4 ? "#8be04e" : "#ffe27a"); } }
    [0.62, 0.86, 1.08, 1.2].forEach(function (T, i) { KIT.burst(c, t, T, 0, [-10, -40, -78, -50][i], ["#8be04e", "#eaffd0"], 8, 46, 0.35, 3.4); }); [1.48, 1.68].forEach(function (T) { chit(c, t, T, 62, -76); KIT.ring(c, t, T, 62, -76, 26, "#eaffd0", 0.3, 3); });
    for (i = 0; i < 9; i++) { u = KIT.seg(t, 1.95 + i * 0.012, 2.45); if (u > 0 && u < 1) bnote(c, (i - 4) * 19 * (0.6 + 0.6 * u), -96 - 40 * Math.sin(u * 2.4), 1, 1 - u * u, i % 2, i % 3 ? "#8be04e" : "#ffe27a"); } cdust(c, t, 0.58, 0, 0, 6, 32, 0.4);
  },
};
COME.eclipse = {
  n: "is born when the sun and the moon meet in the sky", t: 2.5,
  at: function (t) {
    var u = akf(t, [1.02, 0.02, 1.32, 1.06, 1.45, 1]), y = -34 * akf(t, [1.02, 1, 1.5, 0.8, 1.95, 0]), h = abump(t, 1.62, 1.8, 2.02, 2.38), s = KIT.ez(KIT.seg(t, 1.3, 1.65));
    return { y: y, o: t > 1.02 ? 1 : 0, k: blate({ "k-head": [0, 0, -36, 0, 0, akf(t, [1.02, 0.7, 1.16, 1.2, 1.32, 1])], "k-ray": [220 * (1 - KIT.ez(KIT.seg(t, 1.05, 2.2))), 0, -36, 0, 0, Math.max(0.05, akf(t, [1.02, 0.2, 1.2, 1.5, 1.45, 1]) + 0.22 * h)], "k-body": [0, 0, -16, 0, 0, Math.max(0.03, u)], "k-al": [70 * (1 - s) + 26 * h, -19, -6, 14 * (1 - s), 0, Math.max(0.05, s)], "k-ar": [-70 * (1 - s) - 20 * h, 19, -6, -14 * (1 - s), 0, Math.max(0.05, s)], "k-sun": [200 * (1 - s), -48, -14] }, t) };
  },
  bk: function (c, t) { var a = abump(t, 0.7, 1, 1.3, 2); if (a > 0) { var g = c.createRadialGradient(0, -90, 20, 0, -90, 130); g.addColorStop(0, "rgba(21,12,36,.62)"); g.addColorStop(1, "rgba(21,12,36,0)"); c.globalAlpha = a; c.fillStyle = g; c.fillRect(-130, -220, 260, 260); c.globalAlpha = 1; } },
  fx: function (c, t) {
    var u = KIT.ez(KIT.seg(t, 0.05, 1)), X = 128 * (1 - u), Y = -112 - 34 * Math.sin(u * 1.57) + 34 * (1 - u) * 0, a = KIT.seg(t, 0.05, 0.15); if (t < 1.03) { c.globalAlpha = a; bsun(c, -X, Y + 34 * (1 - u), 19, t * 2); if (u > 0.55) { c.globalAlpha = KIT.seg(u, 0.75, 0.98); eoval(c, X * 0.4, Y, 18, 18, "#150c18"); c.globalAlpha = a; } if (u < 0.97) bmoon(c, X, Y + 34 * (1 - u), 21, 0.4); c.globalAlpha = 1; }
    for (var i = 0; i < 6; i++) { var v = KIT.seg(t, 0.15 + i * 0.12, 0.6 + i * 0.12); if (v > 0 && v < 1 && t < 1) { var w = KIT.ez(KIT.seg(0.15 + i * 0.12, 0.05, 1)), x = 128 * (1 - w); c.globalAlpha = 1 - v; estar(c, -x, -112, 7, "#ffcf5a"); estar(c, x, -112, 7, "#c9d6f5"); } } c.globalAlpha = 1;
    KIT.flash(c, t, 1, 0, -128, 150, "#fff", 0.4); KIT.ring(c, t, 1, 0, -116, 120, "#ffcf5a", 0.55, 6); KIT.ring(c, t, 1.08, 0, -116, 90, "#9fb0dd", 0.55, 5); KIT.burst(c, t, 1.02, 0, -116, ["#ffcf5a", "#c9d6f5", "#ff9ac0"], 22, 120, 0.75, 5);
    KIT.ring(c, t, 1.94, 0, 0, 92, "#ffcf5a", 0.45, 5); KIT.ring(c, t, 2, 0, 0, 66, "#9fb0dd", 0.42, 5);
  },
};
COME.oath = {
  n: "comes down in a pillar of light, lands on one knee and raises its sword", t: 2.5,
  at: function (t) {
    var u = KIT.seg(t, 0.5, 1.05), d = u * u, n = akf(t, [1.02, 0, 1.08, 1, 1.42, 1, 1.68, 0]), h = abump(t, 1.72, 1.9, 2.12, 2.4), f = 1 - KIT.seg(t, 1.02, 1.1);
    return { y: -230 * (1 - d) + 10 * n, o: t > 0.5 ? KIT.seg(t, 0.5, 0.62) : 0, sy: 1 - 0.05 * n, r: 5 * n, k: blate({ "k-lr": [-32 * n + 9 * f, 8, 22, 0, -10 * n], "k-ll": [-32 * n - 9 * f, 8, 22, 0, -10 * n], "k-cape": [0, 0, -16, 0, 0, 1 - 0.14 * f, 1 + 0.32 * f + 0.1 * n], "k-ar": [26 * n - 34 * h, 27, -6, 0, -9 * h], "k-al": [-8 * n + 8 * h, -30, 4], "k-head": [16 * n - 8 * h, 0, -18], "k-halo": [0, 0, -56, 0, -46 * (1 - KIT.ez(KIT.seg(t, 1.3, 1.7))), 1 + 0.35 * h, 1, KIT.seg(t, 1.3, 1.45)], "k-pr": [-10 * h, 14, -10] }, t) };
  },
  bk: function (c, t) { bpillar(c, 0, 4, 46, akf(t, [0.05, 0, 0.4, 1, 1.2, 1, 1.75, 0]), t); },
  fx: function (c, t) {
    KIT.flash(c, t, 1.04, 0, -20, 116, "#fff3b8", 0.36); KIT.ring(c, t, 1.04, 0, 0, 112, "#ffd76a", 0.55, 7); cdust(c, t, 1.05, 0, 0, 13, 78, 0.6); bbits(c, t, 1.04, 0, -4, 9, 78, 0.75, function (i) { cstone(c, 4 + (i % 3) * 2, "#b8a888"); }); bdawn(c, 0, 2, t, 1.05, 52, 56);
    KIT.flash(c, t, 1.92, 40, -112, 58, "#fff3b8", 0.34); KIT.burst(c, t, 1.92, 40, -112, ["#ffd76a", "#fff"], 13, 60, 0.5, 4); estar(c, 40, -110, 24 * abump(t, 1.84, 1.96, 2.04, 2.3), "#fff");
    for (var i = 0; i < 9; i++) { var u = KIT.seg(t, 1.1 + i * 0.07, 2 + i * 0.05); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; estar(c, (KIT.rnd(i) - 0.5) * 120, -110 * u, 6, "#ffe9a0"); } } c.globalAlpha = 1;
  },
};
COME.pact = {
  n: "dances out of a ring of mushrooms as a cloud of butterflies and curtsies", t: 2.5,
  at: function (t) {
    var u = akf(t, [1.05, 0.05, 1.35, 1.08, 1.48, 1]), w = akf(t, [1.35, 0.1, 1.65, 1.14, 1.8, 1]), b = abump(t, 1.86, 2.04, 2.16, 2.42), f = Math.sin(t * 25) * abump(t, 1.4, 1.5, 1.7, 1.9), y = -26 * akf(t, [1.05, 1, 1.5, 0.8, 1.86, 0]);
    return { y: y, sx: cspin(t, 1.05, 1.5, 1) * u, sy: u, o: t > 1.05 ? 1 : 0, k: blate({ "k-wr": [40 * (1 - Math.min(1, w)) + 9 * f, 8, -6, 0, 0, Math.max(0.05, w)], "k-wl": [-40 * (1 - Math.min(1, w)) - 9 * f, -8, -6, 0, 0, Math.max(0.05, w)], "k-head": [15 * b, 0, -16, 0, 4 * b], "k-body": [0, 0, 40, 0, 0, 1 - 0.08 * b, 1 + 0.08 * b], "k-ar": [-26 * b, 11, -12, 0, 4 * b], "k-al": [34 * b, -11, -12, 0, 4 * b], "k-star": [0, 37, -22, 0, 0, Math.max(0.01, akf(t, [2, 0, 2.16, 1.7, 2.34, 1]))], "k-mu": [0, 0, 43, 0, 0, Math.max(0.01, akf(t, [1.75, 0, 1.95, 1.2, 2.08, 1]))] }, t) };
  },
  fx: function (c, t) {
    var i, a, u; for (i = 0; i < 9; i++) { a = i * 0.698 + 0.2; bshroom(c, Math.cos(a) * 62, 3 + Math.sin(a) * 14, 0.95, akf(t, [0.05 + i * 0.05, 0, 0.17 + i * 0.05, 1.25, 0.26 + i * 0.05, 1, 1.9, 1, 2.35, 0])); }
    a = abump(t, 0.45, 0.65, 1, 1.4); if (a > 0) { c.globalAlpha = 0.4 * a; eoval(c, 0, 3, 58, 13, "#e8a0ff"); c.globalAlpha = 1; }
    for (i = 0; i < 22; i++) { u = KIT.seg(t, 0.3 + i * 0.02, 1.12 + i * 0.008); if (u > 0 && u < 1) { var q = i * 2.4 + u * 7, R = 132 * (1 - u) + 12; bfly2(c, Math.cos(q) * R, -48 + Math.sin(q) * R * 0.5, 0.85 + 0.35 * KIT.rnd(i), Math.sin(t * 28 + i), Math.min(1, u * 5), i); } }
    KIT.flash(c, t, 1.08, 0, -48, 92, "#f0c8ff", 0.36); KIT.burst(c, t, 1.08, 0, -48, ["#e8a0ff", "#ffe27a", "#fff"], 20, 104, 0.65, 4.6); bflies(c, t, 1.4, 0, -50, 7, 120, 0.85); KIT.burst(c, t, 2.08, 37, -64, ["#ffe27a", "#fff"], 9, 36, 0.36, 3.4);
  },
};
