/* ===== The vault of the First Guardian, for Treasure cards: the same stone, gold, lock and runes as the figure (docs/boss-art/first-guardian.js).
   vtlock = the round lock (turn = degrees, lit = light in the keyhole), vtrune = one bold rune, vtgate = the gate with two doors that swing open, vtkey = his key, vthand = his stone hand, vthatch = the vault in the floor ===== */
var VT = { g: "#edbf45", gd: "#a87a1f", s: "#94897a", d: "#5f564a", h: "#c0b6a2", l: "#ffe79a", k: "#2e2620" };
function vtlock(c, x, y, r, turn, lit) {
  c.save(); c.translate(x, y); c.scale(r / 19, r / 19); c.save(); c.rotate((turn * Math.PI) / 180); for (var i = 0; i < 8; i++) { sfil(c, "M-3-25H3V-17H-3Z", VT.h, 2); c.rotate(Math.PI / 4); } c.restore();
  eoval(c, 0, 0, 20.2, 20.2, BA.o); eoval(c, 0, 0, 18, 18, VT.gd); eoval(c, 0, 0, 15.6, 15.6, BA.o); eoval(c, 0, 0, 14.4, 14.4, VT.g); eoval(c, 0, 0, 11.4, 11.4, BA.o); eoval(c, 0, 0, 10, 10, "#3a3128");
  if (lit > 0) sksoft(c, 0, 0, 10 + 34 * lit, "255,214,100", 0.85 * lit); var L = mapMix("#c08a2c", "#fff6cf", lit); eoval(c, 0, -3, 4.4, 4.4, L); sfil(c, "M-2.6-1H2.6L4.6 7.6H-4.6Z", L, 0); c.restore();
}
/* k: 0 arrow, 1 cross, 2 ring, 3 bolt */
function vtrune(c, x, y, z, k, lit, f) { var P = [[[-3, -6], [3, 0], [-3, 6]], [[0, -6], [0, 6]], null, [[2, -7], [-3, 0], [3, 0], [-2, 7]]][k]; c.save(); c.translate(x, y); c.scale(z * (f || 1), z); if (lit > 0) sksoft(c, 0, 0, 14, "255,214,100", 0.6 * lit); [["#4a3510", 5], [mapMix("#c9a050", "#fff0b0", lit), 2.4]].forEach(function (q) { if (P) skline(c, P, q[0], q[1]); if (k === 1) skline(c, [[-4, 0], [4, 0]], q[0], q[1]); if (k === 2) { c.beginPath(); c.arc(0, 0, 4, 0, 7); c.lineWidth = q[1]; c.strokeStyle = q[0]; c.stroke(); } }); c.restore(); }
/* the arch: half width w, height h, middle of the ground at 0, 0 */
function vtarch(w, h) { var r = Math.min(w * 0.8, h * 0.4); return "M" + -w + " 0V" + (r - h) + "C" + -w + " " + (r * 0.35 - h) + " " + -w * 0.5 + " " + -h + " 0 " + -h + "C" + w * 0.5 + " " + -h + " " + w + " " + (r * 0.35 - h) + " " + w + " " + (r - h) + "V0Z"; }
/* X = {op 0 shut to 1 wide open, turn, lit} */
function vtgate(c, x, y, w, h, X) {
  var F = 17, a = X.op * 1.95, f = Math.cos(a), i; c.save(); c.translate(x, y);
  sfil(c, vtarch(w + F, h + F), skgrad(c, 1, [VT.s]), 3.4); [[-1, 0.2], [-1, 0.52], [1, 0.34], [1, 0.62]].forEach(function (q) { skline(c, [[q[0] * w, -h * q[1]], [q[0] * (w + F - 2), -h * q[1]]], VT.d, 2.6); });
  /* battlements of gold */
  c.save(); c.translate(0, -h - F + 4); sfil(c, "M-36 2V-20H-22V-11H-9V-26H9V-11H22V-20H36V2Z", VT.g, 3); sfil(c, "M23-19H34.6V.6H20Z", VT.gd, 0); eoval(c, 0, -10, 5.4, 5.4, BA.o); eoval(c, 0, -10, 3.6, 3.6, "#d8344e"); c.restore();
  if (X.op > 0) {
    c.save(); c.clip(new Path2D(vtarch(w, h))); c.fillStyle = "#2a1c10"; c.fillRect(-w, -h, 2 * w, h); sksoft(c, 0, -h * 0.34, h * 0.95, "255,200,80", 0.95); sfil(c, "M" + -w + " 4V-26C" + -w * 0.6 + "-62 " + -w * 0.3 + "-44 0-70C" + w * 0.3 + "-46 " + w * 0.6 + "-60 " + w + "-24V4Z", VT.g, 3); for (i = 0; i < 9; i++) { var X0 = (((i * 0.37) % 1) * 2 - 1) * w * 0.86, Y0 = -8 - 34 * ((i * 0.61) % 1) * (1.2 - Math.abs(X0 / w)); eoval(c, X0, Y0, 10, 6.4, VT.gd); eoval(c, X0, Y0 - 2, 8.6, 5, "#fff0b0"); } c.restore();
  }
  sfil(c, vtarch(w, h), "rgba(0,0,0,0)", 3.4);
  [-1, 1].forEach(function (s) {
    if (Math.abs(f) < 0.03) return; c.save(); c.translate(s * w, 0); c.scale(-s * f, 1); c.beginPath(); c.rect(-4, -h - 4, w + 4, h + 8); c.clip(); c.translate(w, 0);
    sfil(c, vtarch(w, h), f > 0 ? "#7a7062" : "#4f463b", 3.4); if (f > 0) { sfil(c, "M" + (-w + 5) + " 0V" + -h * 0.55 + "L" + -w * 0.78 + " " + -h * 0.76 + "L" + -w * 0.82 + " 0Z", VT.s, 0); }
    [0.16, 0.74].forEach(function (q) { sfil(c, "M" + -w + " " + -h * q + "H4V" + (-h * q - 17) + "H" + -w + "Z", f > 0 ? VT.g : VT.gd, 3); [0.86, 0.5].forEach(function (m) { eoval(c, -w * m, -h * q - 8.5, 3, 3, BA.o); }); });
    if (f > 0) { vtrune(c, -w * 0.72, -h * 0.5, 1.9, s < 0 ? 0 : 3, X.lit, s < 0 ? 1 : 1); vtlock(c, 0, -h * 0.46, Math.min(38, w * 0.4), s * -X.turn * (s < 0 ? 1 : -1), X.lit); }
    skline(c, [[0, 0], [0, -h]], BA.o, 5); c.restore();
  }); c.restore();
}
/* his key, its tip at x, y; len = how much of it is seen (it points away from us when short) */
function vtkey(c, x, y, z, r, len) { c.save(); c.translate(x, y); c.rotate((r * Math.PI) / 180); c.scale(z, z); var H = -62 * len; skline(c, [[0, 0], [0, H]], BA.o, 10); skline(c, [[0, 0], [0, H]], VT.g, 5.4); if (len > 0.4) sfil(c, "M2 " + H * 0.02 + "H16V" + H * 0.12 + "H10V" + H * 0.2 + "H16V" + H * 0.32 + "H2Z", VT.g, 2.2); sfil(c, "M-9 " + (H + 2) + "H9V" + (H - 5) + "H-9Z", VT.g, 2.2); eoval(c, 0, H - 18, 16.4, 16.4, BA.o); eoval(c, 0, H - 18, 14.2, 14.2, VT.g); eoval(c, 0, H - 18, 9, 9, BA.o); eoval(c, 0, H - 18, 7, 7, "#2a2530"); eoval(c, 0, H - 18, 3.4, 3.4, "#d8344e"); c.restore(); }
/* his hand from below: x, y = middle of the knuckles, g = 0 open to 1 closed over the edge of a card. n 0 = arm and palm, 1 = fingers in front */
function vthand(c, x, y, g, n) {
  /* a finger = two hewn blocks, the front one with a gold ring on one of them */
  var seg = function (a, b, w, col, tip) { var L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 2) return; c.save(); c.translate(a[0], a[1]); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); var e = tip ? 6 : 2; sfil(c, "M-4 " + -w + "H" + (L - e) + "L" + L + " " + (-w + e) + "V" + (w - e) + "L" + (L - e) + " " + w + "H-4Z", col, 2.8); c.restore(); };
  c.save(); c.translate(x, y); c.scale(1.16, 1.16); var fin = function () { [-35, -12, 12, 35].forEach(function (X, i) { var a = Math.PI * g, L = 42 - 4 * Math.abs(i - 1.4), sp = (i - 1.5) * 9 * (1 - g), T = [X + sp, -L * Math.cos(a) + 4], m = [X + sp * 0.5, 3 - 16 * Math.sin(a) - L * 0.45 * Math.cos(a)], q = i % 2 ? VT.s : "#a39884"; seg([X, 8], m, 10.6, VT.h); seg(m, T, 10, q, 1); if (g > 0.6) { skline(c, [[X - 6, m[1] + 5], [X + 4, m[1] + 5]], VT.h, 3); if (i === 1) sfil(c, "M" + (X - 11.5) + " " + (m[1] + 15) + "h23v9h-23Z", VT.g, 2.4); } }); };
  if (!n) { skline(c, [[0, 70], [0, 330]], BA.o, 62); skline(c, [[0, 70], [0, 330]], VT.s, 56); skline(c, [[16, 80], [16, 330]], VT.d, 18); if (g < 0.55) { seg([-34, 46], [-58, 22], 10.6, VT.h); seg([-58, 22], [-65, -6], 10, VT.s, 1); } sfil(c, "M-46 2L-40-6H42L47 4L38 66H-36Z", VT.s, 3); sfil(c, "M24-5H42L46 4L37 64H18Z", VT.d, 0); sfil(c, "M-39 62H40V84H-39Z", VT.g, 3); sfil(c, "M22 63.4H38.6V82.6H22Z", VT.gd, 0); vtrune(c, -2, 30, 1.8, 2, 0.6); if (g < 0.5) fin(); } else if (g >= 0.5) fin(); c.restore();
}
/* the vault in the floor, seen from the side: y = its upper edge, w = half width, op 0 shut to 1 open. n 0 = the two doors, 1 = the wall in front with the lock */
function vthatch(c, x, y, w, H, op, n, X) {
  c.save(); c.translate(x, y);
  if (!n) [-1, 1].forEach(function (s) { c.save(); c.translate(s * w, 0); c.scale(-s, 1); c.rotate(-1.85 * op); sfil(c, "M-4 0V-17H" + w + "V0Z", "#7a7062", 3); sfil(c, "M-2-10V-15.6H" + (w - 2) + "V-10Z", VT.h, 0); [0.2, 0.7].forEach(function (q) { sfil(c, "M" + w * q + " 1V-18.5H" + (w * q + 15) + "V1Z", VT.g, 2.6); }); c.restore(); });
  else { sfil(c, "M" + (-w - 14) + " " + (H + 6) + "V-4H" + (w + 14) + "V" + (H + 6) + "Z", VT.s, 3.4); sfil(c, "M" + w * 0.55 + " " + (H + 4) + "L" + w * 0.7 + " 8H" + (w + 12) + "V" + (H + 4) + "Z", VT.d, 0); sfil(c, "M" + (-w - 18) + " 8V-7H" + (w + 18) + "V8Z", VT.g, 3); skline(c, [[-w - 14, -3], [w + 14, -3]], "#fff0b0", 2); [-0.62, 0.62].forEach(function (q, i) { vtrune(c, w * q, H * 0.56, 1.5, i ? 3 : 0, X.lit); }); vtlock(c, 0, H * 0.42, 25, X.turn, X.lit); }
  c.restore();
}
