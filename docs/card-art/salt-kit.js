/* ===== Salt and shared helpers: the eye, tentacles, water, bubbles, a coin, a card, a chest (used by other decks too, on the page and in the game) ===== */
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

/* a big coin, sx = how it turns */
function scoin(c, x, y, r, sx) { c.save(); c.translate(x, y); c.scale(Math.max(0.16, Math.abs(sx)), 1); eoval(c, 0, 0, r + 1.6, r + 1.6, BA.o); eoval(c, 0, 0, r, r, "#f2bf3e"); eoval(c, 0, 0, r * 0.62, r * 0.62, "#c88a1e", 2.2); eoval(c, -r * 0.35, -r * 0.4, r * 0.22, r * 0.2, "#fff3b8"); c.restore(); }
function scard(c, x, y, z, r, col, a) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate((r * Math.PI) / 180); c.scale(z, z); var R = function (x, y, w, h, q) { c.beginPath(); c.moveTo(x + q, y); c.arcTo(x + w, y, x + w, y + h, q); c.arcTo(x + w, y + h, x, y + h, q); c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + w, y, q); c.closePath(); }; R(-13, -18, 26, 36, 4); c.fillStyle = BA.o; c.fill(); R(-11, -16, 22, 32, 3); c.fillStyle = "#f4ead6"; c.fill(); c.fillStyle = col; c.fillRect(-8.5, -13, 17, 15); KIT.trail(c, [[-7, 7], [7, 7]], "#7d6a4c", 2.2); KIT.trail(c, [[-7, 12], [3, 12]], "#7d6a4c", 2.2); c.restore(); c.globalAlpha = 1; }
function schest(c, x, y, z, u, a) { c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(z, z); var P = function (d, f) { var p = new Path2D(d); c.fillStyle = f; c.fill(p); c.lineWidth = 2.6; c.strokeStyle = BA.o; c.stroke(p); }; c.save(); c.translate(-18, -4); c.rotate(-1.15 * u); c.translate(18, 4); P("M-19-4C-19-18 19-18 19-4Z", "#8a5a30"); P("M-4-14H4V-4H-4Z", "#e0a83a"); c.restore(); if (u > 0.2) { eoval(c, 0, -5, 15, 5, "#ffdf6b"); } P("M-19-4H19V14H-19Z", "#74492a"); P("M-19-4H19V1H-19Z", "#e0a83a"); P("M-4-5H4V6H-4Z", "#ffdf6b"); c.restore(); c.globalAlpha = 1; }
