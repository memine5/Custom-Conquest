/* ===== Abilities of the world bosses (review page only) =====
   Same table as abil-art.js. Every boss has a normal ability (about 2 s) and a Worldbound one (about 3.5 s, size "w", shape "tre").
   A side in cast may be a colour. What a boss leaves on the map (fire, smoke, stones) is drawn behind and stays there when the scene ends. */
AZ.w = 1.396;
var ABG = "#2fbf8f", ABR = [410, 530], ABW = [280, 662], ABX = [404, 742], ABM = [140, 410, 480, 360];
/* a group: S = [[x, y] ...] round a place, fn(i) = pose, or [pose, more] */
function abgrp(x, y, S, f, fn) { return S.map(function (s, i) { var q = fn(i, s) || {}; return Array.isArray(q) ? abf(x + s[0], y + s[1], f, q[0], q[1]) : abf(x + s[0], y + s[1], f, q); }); }
/* hit at v = 0: falls when k, otherwise only flinches */
function abhit(v, k) { return k ? [abfall(v), { r: 1 - KIT.seg(v, 0.7, 1.1) }] : abhurt(v); }
function abcast(n, side, z, o) { for (var a = []; n--; ) a.push(["foot", side || "e", z || "s", o]); return a; }

/* ---------- Mountain Warden (Stone) ---------- */
(function () {
  var CX = 400, CY = 634, R = 204, H = 186, B = [0, 0.36, 0.74, 1.14, 1.57], N = [16, 14, 10, 5], CO = ["#7d848c", "#8b9299", "#999fa6", "#a9aeb4"];
  var pt = function (a, e, k) { k = k || 1; return [CX + R * k * Math.cos(e) * Math.cos(a), CY + 0.46 * R * k * Math.cos(e) * Math.sin(a) - H * k * Math.sin(e)]; };
  /* the dome: up(b, i) = how far a plate is in its place (0 = under the ground), al = how clear it is, cr(b, i) = its crack */
  var dome = function (c, front, al, up, cr) {
    if (al <= 0) return;
    for (var b = 0; b < 4; b++) for (var i = 0; i < N[b]; i++) {
      var da = 6.283 / N[b], a0 = i * da + b * 0.2, m = a0 + da / 2, s = Math.sin(m), u = up(b, i); if (s >= 0 !== !!front || u <= 0) continue;
      var g = 0.05 / (0.4 + Math.cos(B[b])), e0 = B[b] + 0.02, e1 = B[b + 1] - 0.02, q = [pt(a0 + g, e0), pt(m, e0), pt(a0 + da - g, e0), pt(a0 + da - g, e1), pt(m, e1), pt(a0 + g, e1)], dy = (1 - KIT.ez(u)) * (40 + 150 * Math.sin(e1)), k = 1 + 0.12 * abump(u, 0.75, 0.9, 0.92, 1);
      var mx = 0, my = 0; q.forEach(function (p) { mx += p[0] / 6; my += p[1] / 6; });
      c.beginPath(); q.forEach(function (p, j) { c[j ? "lineTo" : "moveTo"](mx + (p[0] - mx) * k, my + (p[1] - my) * k + dy); }); c.closePath();
      c.globalAlpha = al * Math.min(1, u * 4) * (front ? 0.4 : 0.6); c.fillStyle = CO[(b + i * 3) % 4]; c.fill(); c.globalAlpha = al * Math.min(1, u * 4); c.lineWidth = 2; c.strokeStyle = "#2b2430"; c.stroke();
      var w = cr ? cr(b, i) : 0; if (w > 0) { c.globalAlpha = al * Math.min(1, w); KIT.trail(c, [q[5], [mx - 4, my - 5], [mx + 6, my + 3], q[2]], "#17121c", 4.4); KIT.trail(c, [q[5], [mx - 4, my - 5], [mx + 6, my + 3], q[2]], "#ffc04a", 2); }
    }
    c.globalAlpha = 1;
  };
  /* what is left of it on the ground: a ring of small stones */
  var stones = function (c, a) { if (a <= 0) return; for (var i = 0; i < 26; i++) { var p = pt(i * 0.2417, 0); c.globalAlpha = a; astone(c, p[0], p[1], 4.4 + 2.4 * KIT.rnd(i), i); } c.globalAlpha = 1; };
  var light = function (c, t, t0, d) { var u = KIT.seg(t, t0, t0 + d); if (u <= 0 || u >= 1) return; c.globalAlpha = Math.sin(u * 3.14); for (var i = 0; i < 24; i++) { var a = i * 0.2618; if (Math.sin(a) < 0) continue; var p = pt(a, 1.5 * u), q = pt(a + 0.2618, 1.5 * u); KIT.trail(c, [p, q], "#ffd98a", 4); } c.globalAlpha = 1; };
  var OUT = [[-108, 12], [104, 26], [62, -34]];
  ABIL.bulwark = {
    g: "World bosses", b: "Mountain Warden: Bulwark", n: "The Mountain Warden slams the ground. Plates of rock rise and join into a dome over its space and every space next to it. A unit that tries to leave bounces off.", T: 2.6, hit: 1.5, box: ABL,
    cast: [["foot", "e", "s"], ["stone", "o", "b"], ["foot", "e", "s"], ["foot", "e", "s"]],
    at: function (t) {
      var S = OUT, w = function (i) { var j = abump(t, 0.76, 0.84, 0.9, 1.05); return { y: -9 * j, r: -5 * j }; }, g = t > 1.05 && t < 1.42 ? 1 : 0, P = g ? abrun(t, 1, 0) : w(0), v = t - 1.42, d = 100 * KIT.seg(t, 1.05, 1.42);
      if (v > 0) { var b = KIT.seg(v, 0, 0.42), gk = KIT.seg(v, 0.55, 1.05); P = { r: -74 * KIT.ez(b) * (1 - KIT.ez(gk)), y: -34 * 4 * b * (1 - b) * 0.6, k: { "k-helm": [-200 * b * (b < 1 ? 1 : 0), 0, -30, 0, -16 * abump(v, 0, 0.2, 0.24, 0.42)], "k-ll": [30 * abump(v, 0, 0.2, 0.7, 0.95), -7, 24], "k-lr": [-20 * abump(v, 0, 0.2, 0.7, 0.95), 8, 24] } }; d = 100 - 100 * KIT.ez(b); }
      return [abf(CX + S[2][0], CY + S[2][1], -1, w(2)), abf(CX, CY + 14, 1, t < 1.62 ? ATK.stone.at(t * 1.75, {}) : {}, { r: 0 }), abf(CX + S[0][0], CY + S[0][1], 1, w(1)), abf(CX + S[1][0] - 30 + d * 0.98, CY + S[1][1], 1, P)];
    },
    up: function (t) { return function (b, i) { return KIT.seg(t, 0.8 + b * 0.13 + KIT.rnd(i + b * 9) * 0.12, 1.08 + b * 0.13 + KIT.rnd(i + b * 9) * 0.12); }; },
    bk: function (c, t) { stones(c, KIT.seg(t, 1.5, 1.7)); dome(c, 0, 1 - KIT.seg(t, 2.15, 2.55), this.up(t)); if (t < 1.6) { c.globalAlpha = 1 - KIT.seg(t, 1.2, 1.6); abl(c, CX, CY + 14, AZ.b, function (c) { ecrack(c, t, 0.78, 0, 84); }); c.globalAlpha = 1; } },
    fx: function (c, t) {
      abl(c, CX + 12, CY + 14, AZ.b, function (c) { cdust(c, t, 0.78, 0, 0, 13, 66, 0.55); KIT.ring(c, t, 0.78, 0, 0, 90, "#fff3d0", 0.4, 5); });
      for (var i = 0; i < 14; i++) { var p = pt(i * 0.449, 0); cdust(c, t, 0.84 + KIT.rnd(i) * 0.12, p[0], p[1], 5, 20, 0.45); }
      dome(c, 1, 1 - KIT.seg(t, 2.15, 2.55), this.up(t)); light(c, t, 1.36, 0.42);
      var x = CX + 184, y = CY - 4; KIT.flash(c, t, 1.42, x, y, 34, "#ffe0a0", 0.24); KIT.spark(c, t, 1.42, x, y, 12, "#ffd98a"); KIT.ring(c, t, 1.42, x, y, 46, "#ffd98a", 0.4, 3.4); cdust(c, t, 1.84, CX + 74, CY + 26, 6, 20, 0.4);
    },
  };
  var W = [];
  (function () { for (var i = 0; i < 30; i++) { var a = i * 0.2094; W.push([CX + 226 * Math.cos(a), CY + 4 + 116 * Math.sin(a), Math.sin(a), i]); } W.sort(function (p, q) { return p[1] - q[1]; }); })();
  var walls = function (c, t, f) { W.forEach(function (w) { if (w[2] >= 0 !== !!f) return; var T = 1.95 + 0.42 * Math.abs(((w[3] * 0.2094 + 4.71) % 6.283) / 3.1416 - 1), u = KIT.ez(KIT.seg(t, T, T + 0.24)), h = 36 * u * (1 + 0.14 * abump(t, T + 0.12, T + 0.2, T + 0.22, T + 0.34)) * (1 - KIT.seg(t, 3.25, 3.6)); bslab(c, w[0], w[1], 25, h, (w[3] % 3) - 1, w[3] % 4 === 1); }); };
  var HIT = [[0, 1, 0.34], [1, 3, 0.52], [1, 0, 0.7], [0, 6, 0.86]];
  ABIL.immovable = {
    g: "World bosses", b: "Mountain Warden: Immovable", n: "The dome is full of cracks. The Mountain Warden slams the ground: the cracks close, broken plates fly back into their places, and walls push up along the borders of its lair.", T: 3.7, hit: 2.3, box: ABL,
    cast: [["stone", "o", "w", { shape: "tre" }]],
    at: function (t) { return [abf(CX, CY + 20, 1, t < 2.4 ? ATK.stone.at(t * 1.12 - 0.02, { big: 1 }) : {}, { r: 0 })]; },
    up: function (t) { return function (b, i) { var k = HIT.findIndex(function (h) { return h[0] === b && h[1] === i; }); if (k < 0) return KIT.seg(t, 0, 0.14); if (t < HIT[k][2]) return KIT.seg(t, 0, 0.14); return 0.999 * KIT.seg(t, 1.36 + k * 0.1, 1.72 + k * 0.1); }; },
    cr: function (t) { return function (b, i) { var c = (i * 7 + b * 5) % 3 ? 0 : 1; return c * KIT.seg(t, 0.2 + ((i * 3) % 5) * 0.12, 0.3 + ((i * 3) % 5) * 0.12) * (1 - KIT.seg(t, 1.36 + b * 0.12, 1.62 + b * 0.12)) * (1 + (t > 1.2 ? 1 : 0)); }; },
    bk: function (c, t) { var a = KIT.seg(t, 0, 0.14) * (1 - KIT.seg(t, 3.15, 3.55)); walls(c, t, 0); dome(c, 0, a, this.up(t), this.cr(t)); stones(c, KIT.seg(t, 3.2, 3.5)); },
    fx: function (c, t) {
      var a = KIT.seg(t, 0, 0.14) * (1 - KIT.seg(t, 3.15, 3.55));
      abl(c, CX + 16, CY + 20, AZ.w, function (c) { cdust(c, t, 1.23, 0, 0, 14, 72, 0.6); KIT.ring(c, t, 1.23, 0, 0, 96, "#ffc04a", 0.45, 6); });
      dome(c, 1, a, this.up(t), this.cr(t));
      HIT.forEach(function (h, k) { var da = 6.283 / N[h[0]], p = pt((h[1] + 0.5) * da + h[0] * 0.2, (B[h[0]] + B[h[0] + 1]) / 2), q; KIT.flash(c, t, h[2], p[0], p[1], 34, "#ffe0a0", 0.2); ebits(c, t, h[2], p[0], p[1], 6, 50, 0.6, function (i) { astone(c, 0, 0, 5 - (i % 3), 0); }); q = 1.72 + k * 0.1; KIT.spark(c, t, q, p[0], p[1], 9, "#ffd98a"); KIT.flash(c, t, q, p[0], p[1], 22, "#ffd98a", 0.2); });
      light(c, t, 1.4, 0.6); abnum(c, t, 1.75, CX, CY - 168, "+5"); walls(c, t, 1);
      W.forEach(function (w) { if (w[3] % 2) return; var T = 1.95 + 0.42 * Math.abs(((w[3] * 0.2094 + 4.71) % 6.283) / 3.1416 - 1); cdust(c, t, T, w[0], w[1], 5, 22, 0.45); });
    },
  };
})();

/* ---------- The Drowned Choir (Salt) ---------- */
(function () {
  var BX = 286, BY = 646, GX = 470, GY = 646, S = [[-34, -10], [6, -16], [44, -6], [-14, 18], [30, 20]];
  var eyes = function (c, F, a) { if (a <= 0) return; [-7.4, 7.4].forEach(function (x) { var q = abp(F, AZ.s, "", x * 0.62 + 1, -14); KIT.flash(c, 0.35, 0, q[0], q[1], 7 * a, "#8ff0d0", 1); c.globalAlpha = a; eoval(c, q[0], q[1], 1.9, 1.9, "#d8fff0"); c.globalAlpha = 1; }); };
  var note = function (c, x, y, z, a, k) { c.globalAlpha = a; [["#04100e", 2.4], ["#8ff0d0", 0]].forEach(function (q) { eoval(c, x, y, 4.2 * z + q[1], 3 * z + q[1], q[0]); KIT.trail(c, [[x + 3.6 * z, y], [x + 3.6 * z, y - 13 * z], [x + (k ? 9 : 3.6) * z, y - (k ? 9 : 13) * z]], q[0], 1.8 * z + q[1] * 1.6); }); c.globalAlpha = 1; };
  ABIL.melody = {
    g: "World bosses", b: "Drowned Choir: Maddening Melody", n: "All the heads sing. One soldier begins to sway, its eyes glow sea green, and it turns on its own friends for this turn.", T: 2.6, hit: 1.62, box: ABL,
    cast: [["sleet", "o", "b"], ["foot", "e", "s"], ["foot", "e", "s"], ["foot", "e", "s"], ["foot", "e", "s"], ["foot", ABG, "s"], ["foot", "e", "s"]],
    mad: function (t) { var a = abump(t, 0.6, 0.9, 1.15, 1.4), w = Math.sin(t * 9) * a, h = abump(t, 1.52, 1.66, 1.74, 1.96), b = abump(t, 1.36, 1.5, 1.54, 1.62); return abf(GX + S[3][0], GY + S[3][1], t < 1.3 ? -1 : 1, { x: 5 * w - 6 * b + 13 * h, r: 13 * w - 6 * b + 10 * h, k: { "k-helm": [9 * w, 0, -20], "k-spear": [18 * w + 84 * abump(t, 1.4, 1.56, 1.76, 2), 28, 6, 13 * h - 6 * b, 0], "k-ll": [18 * h, -7, 24], "k-lr": [-20 * h, 8, 24] } }); },
    at: function (t) {
      var M = this.mad(t), z = KIT.seg(t, 1.12, 1.4), A = abgrp(GX, GY, S, -1, function (i) { var f = abump(t, 1.55, 1.7, 2, 2.4), v = t - 1.68; if (i === 4) return v > 0 ? { x: -14 * akf(v, [0, 0, 0.1, 1, 0.7, 0]), y: -18 * abump(v, 0, 0.1, 0.12, 0.3), r: -20 * akf(v, [0, 0, 0.1, 1, 0.7, 0]) } : {}; return { x: -8 * f, r: -6 * f, y: -9 * abump(t, 1.6, 1.68, 1.7, 1.84) }; });
      return [abf(BX, BY, 1, t < 2.5 ? ATK.sleet.at(t * 1.14, {}) : {}, { r: 0 }), A[0], A[1], A[2], Object.assign({}, M, { P: Object.assign({}, M.P, { o: 1 - KIT.seg(z, 0.5, 1) }), r: 1 - z }), Object.assign({}, M, { P: Object.assign({}, M.P, { o: KIT.seg(z, 0, 0.5) }), r: z }), A[4]];
    },
    fx: function (c, t) {
      var m = [BX + 4, BY - 74], i, u, M = this.mad(t);
      for (i = 0; i < 7; i++) { u = KIT.seg(t, 0.2 + i * 0.15, 0.95 + i * 0.15); if (u > 0 && u < 1) { c.globalAlpha = 0.85 * Math.sin(u * 3.14); eoval(c, m[0], m[1] + 26 * u, 40 + 170 * u, 34 + 48 * u, i % 2 ? "#ffe27a" : "#8ff0d0", 3.4, -0.42, 0.5); } }
      for (i = 0; i < 8; i++) { u = KIT.seg(t, 0.25 + i * 0.13, 1.05 + i * 0.13); if (u > 0 && u < 1) note(c, m[0] + 34 + 150 * u, m[1] + 30 * u - 22 * Math.sin(u * 5 + i * 1.7) + ((i % 3) - 1) * 14, 1.15, Math.sin(u * 3.14), i % 2); } c.globalAlpha = 1;
      /* the song turns round its head */
      u = abump(t, 0.75, 0.95, 1.2, 1.45); if (u > 0) { var h = abp(M, AZ.s, "", 0, -34); for (i = 0; i < 2; i++) { c.globalAlpha = u; eoval(c, h[0], h[1] - i * 5, 17 - i * 5, 5, i ? "#ffe27a" : "#8ff0d0", 2.2, t * 9 + i * 2, t * 9 + i * 2 + 4.2); } c.globalAlpha = 1; }
      eyes(c, M, KIT.seg(t, 1.02, 1.2) * (1 - KIT.seg(t, 2.3, 2.55))); KIT.flash(c, t, 1.14, M.x, M.y - 30, 34, "#8ff0d0", 0.34); KIT.burst(c, t, 1.18, M.x, M.y - 26, ["#8ff0d0", "#2fbf8f", "#d8fff0"], 10, 34, 0.5, 3);
      var X = GX + S[4][0], Y = GY + S[4][1] - 28; KIT.flash(c, t, 1.66, X - 8, Y, 24, "#fff", 0.18); KIT.spark(c, t, 1.66, X - 8, Y, 9, "#8ff0d0"); KIT.slash(c, t, 1.64, X - 6, Y, "#d8fff0", 0, 44, 0.24);
    },
  };
  var DX = 446, DY = 658, P0 = 0.52;
  ABIL.madness = {
    g: "World bosses", b: "Drowned Choir: Corrupting Madness", n: "A soldier falls to the Drowned Choir. Black water opens under the body, eyes look up out of it and it goes down. Then it climbs out again, dripping, and now fights for the boss.", T: 3.8, hit: 2.6, box: ABM,
    cast: [["sleet", "o", "w", { shape: "tre" }], ["foot", "e", "s"], ["foot", "e", "s"], ["foot", "e", "s"], ["foot", "e", "s", { clip: 1 }], ["foot", ABG, "s", { clip: 1 }]],
    up: function (t) { var u = KIT.seg(t, 2.05, 2.85), h = akf(u, [0, 0, 0.25, 0.42, 0.4, 0.38, 0.72, 0.84, 0.8, 0.82, 1, 1]), j = u > 0 && u < 1 ? Math.sin(t * 40) * 2.4 : 0, a = abump(t, 2.95, 3.12, 3.3, 3.6); return abf(DX, DY, t < 2.95 ? -1 : 1, { x: j, y: 122 * (1 - h), r: j - 14 * (1 - h), o: u > 0 ? 1 : 0, k: { "k-spear": [-16 * (1 - h) + 26 * a, 28, 6, 0, -9 * a], "k-helm": [18 * (1 - h), 0, -20], "k-shield": [0, -20, 11, 4 * a, -6 * a] } }, { r: KIT.seg(t, 2.8, 3.1) }); },
    at: function (t) {
      var v = t - P0, D = v < 0 ? {} : DIE.foot.at(Math.min(v, 0.6)), sk = KIT.seg(t, 1.35, 1.95), R = [[34, -22], [66, 0], [40, 26]]; D.y = (D.y || 0) + 62 * sk * sk; D.r = (D.r || 0) + 22 * sk; if (t > 1.95) D = { o: 0 };
      var B = t < 3.5 ? ATK.sleet.at(akf(t, [0, 0, 0.5, 0.75, 2.9, 2.05, 3.5, 2.85]), { big: 1 }) : {};
      return [abf(BX - 14, BY + 6, 1, B, { r: 0 })].concat(abgrp(DX + 34, DY - 4, R, -1, function (i) { var f = abump(t, 0.95 + i * 0.05, 1.2, 1.5, 1.9), g = abump(t, 2.2 + i * 0.05, 2.45, 3.1, 3.65); return { x: -10 * f - 17 * g, r: -7 * f - 10 * g, y: -7 * Math.abs(Math.sin(t * 17 + i)) * g, k: { "k-shield": [0, -20, 11, 12 * g, -6 * g] } }; }), [abf(DX, DY, -1, D, { r: 1 - KIT.seg(t, 1.2, 1.7) }), this.up(t)]);
    },
    bk: function (c, t) {
      var p = akf(t, [0.95, 0, 1.4, 1, 2.9, 1, 3.4, 0]), x = DX + 14 * (1 - KIT.seg(t, 1.9, 2.1)), i; if (p <= 0) return;
      eoval(c, x, DY, 48 * p + 3, 14 * p + 1.5, "#8ff0d0"); eoval(c, x, DY, 48 * p, 13.4 * p, "#04100e"); eoval(c, x, DY, 34 * p, 8.6 * p, "#2f7f68", 1.8, t * 4, t * 4 + 4); eoval(c, x, DY, 22 * p, 5 * p, "#2f7f68", 1.4, -t * 5, -t * 5 + 3);
      for (i = 0; i < 5; i++) beye(c, x + [-34, 32, -6, 16, -20][i] * p, DY + [2, -3, 8, 7, -6][i] * p, [8, 8, 7, 6, 6][i], abump(t, 1.2 + i * 0.09, 1.34 + i * 0.09, 2.5, 2.8) * 0.8, 0.4);
    },
    fx: function (c, t) {
      var q = abp(this.at(P0)[0], AZ.w, "", 48, -10), a = abump(t, 0.12, 0.44, 0.6, 0.95), h = KIT.ez(KIT.seg(t, 0.38, P0)), X = DX - 4, Y = DY - 28, i, u;
      /* the blow that kills it */
      if (a > 0) btent(c, [q[0], q[1] + 30], [q[0] + 40 + 50 * h, q[1] - 74 * a + 20 * h], [q[0] + (X - q[0]) * (0.35 + 0.65 * h) * a, q[1] + (Y - q[1]) * h - 40 * a * (1 - h)], 13, 1);
      KIT.flash(c, t, P0, X, Y, 36, "#8ff0d0", 0.22); KIT.spark(c, t, P0, X, Y, 11, "#d8fff0"); cdust(c, t, P0 + 0.45, DX + 26, DY, 6, 20, 0.4);
      abl(c, DX, DY, 0.62, function (c) { csplash(c, t, 1.5, 0, 52, 24, 13); csplash(c, t, 1.9, 0, 40, 34, 13); csplash(c, t, 2.08, 0, 48, 46, 15); csplash(c, t, 2.55, 0, 44, 22, 11); });
      for (i = 0; i < 9; i++) { u = KIT.seg(t, 1.6 + i * 0.05, 2 + i * 0.05); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; eoval(c, DX + (KIT.rnd(i) - 0.5) * 50, DY - 4 - 9 * u, 3.4, 3.4, "#8ff0d0", 1.6); } } c.globalAlpha = 1;
      /* the water runs off it */
      var F = this.up(t); if (t > 2.15 && t < 3.6) for (i = 0; i < 14; i++) { u = ((t * 2.1 + KIT.rnd(i)) % 1); var s = abp(F, AZ.s, "", (KIT.rnd(i + 9) - 0.5) * 46, -38 + 62 * KIT.rnd(i + 20)), y = s[1] + 26 * u * u; if (y > DY + 2) continue; c.globalAlpha = (1 - u) * (1 - KIT.seg(t, 3.1, 3.6)); eoval(c, s[0], y, 1.9, 3.2, i % 3 ? "#1d6a58" : "#8ff0d0"); } c.globalAlpha = 1;
      eyes(c, F, KIT.seg(t, 2.45, 2.65) * (1 - KIT.seg(t, 3.45, 3.75))); KIT.ring(c, t, 2.9, DX, DY, 62, "#8ff0d0", 0.5, 4);
    },
  };
  })();

/* ---------- Veiled Stalker (Smoke) ---------- */
(function () {
  /* a bank of smoke: it spreads from (x, y), u = how far, a = how thick; still when u stays the same */
  var bank = function (c, x, y, rx, ry, t, t0, dur, a, n) {
    if (a <= 0) return;
    var q = [], i; for (i = 0; i < n; i++) { var r = Math.sqrt((i + 0.5) / n), w = i * 2.4; q.push([Math.cos(w) * r, Math.sin(w) * r, i, r]); }
    q.sort(function (a, b) { return a[1] - b[1]; });
    [["#2a2640", 1, 0], ["#4b4664", 0.8, -7], ["#8f8aa3", 0.45, -14]].forEach(function (l, k) {
      q.forEach(function (p) { var u = KIT.ez(KIT.seg(t, t0 + p[3] * dur * 0.6, t0 + dur * (0.55 + 0.45 * p[3]) + 0.12)); if (u <= 0) return; var R = (24 + 13 * KIT.rnd(p[2])) * u * l[1]; c.globalAlpha = a * [0.62, 0.5, 0.34][k] * Math.min(1, u * 2); eoval(c, x + p[0] * rx * u + (k ? 5 * (KIT.rnd(p[2] + k) - 0.5) : 0), y + p[1] * ry * u + l[2] * u - 8 * u, R, R * 0.74, l[0]); });
    }); c.globalAlpha = 1;
  };
  var BX = 400, BY = 640;
  ABIL.vanishing = {
    g: "World bosses", b: "Veiled Stalker: Vanishing", n: "The Veiled Stalker breathes out smoke that rolls over its whole lair, until nothing is left of it but two eyes, and then those close too.", T: 2.4, hit: 1.35, box: ABL,
    cast: [["smoke", "o", "b"]],
    at: function (t) { var i = abump(t, 0.08, 0.34, 0.4, 0.55), o = abump(t, 0.42, 0.6, 1, 1.4), g = KIT.seg(t, 0.85, 1.3); return [abf(BX, BY, 1, t >= 2.4 ? { o: 0 } : { y: -5 * i, r: -7 * i + 8 * o, sx: 1 + 0.05 * i + 0.1 * g, sy: 1 + 0.05 * i - 0.05 * o, o: 1 - g, k: { "k-al": [-52 * o + 10 * i, -18, -4], "k-ar": [52 * o - 10 * i, 20, -2], "k-scarf": [14 * Math.sin(t * 12) * o, 15, -14] } }, { r: 0 })]; },
    bk: function (c, t) { bank(c, BX, BY - 2, 196, 92, t, 0.42, 1.1, 0.95, 46); },
    fx: function (c, t) {
      var F = this.at(Math.min(t, 1.2))[0], q = abp(F, AZ.b, "", 1, -14), i, f = 1 - KIT.seg(t, 1.7, 2.35);
      for (i = 0; i < 12; i++) { var u = KIT.seg(t, 0.42 + i * 0.05, 0.95 + i * 0.05); if (u <= 0 || u >= 1) continue; var a = (i % 6) / 5 * 3.14, r = 12 + 128 * u; c.globalAlpha = 0.75 * (1 - u); eoval(c, q[0] + Math.cos(a) * r, q[1] + 14 + Math.sin(a) * r * 0.42 + 30 * u, 9 + 24 * u, 8 + 18 * u, i % 2 ? "#4b4664" : "#8f8aa3"); } c.globalAlpha = 1;
      abl(c, BX, BY, AZ.b, function (c) { bsmoke(c, t, 0.66, 0, -26, 13, 56, 0.9); bsmoke(c, t, 0.9, 0, -44, 11, 50, 0.9); });
      /* smoke in front of it, gone when only the bank behind is left */
      bank(c, BX, BY + 26, 120, 34, t, 0.6, 0.7, 0.7 * f, 14);
      var b = 1 - abump(t, 1.62, 1.68, 1.7, 1.76); bstalk(c, q[0], q[1] - 4, 1.35, KIT.seg(t, 0.7, 0.95) * (1 - KIT.seg(t, 2.12, 2.36)) * b);
    },
  };
  var GX = 478, GY = 650, S = [[-32, -14], [10, -20], [46, -8], [-14, 14], [28, 18]], TC = [1.42, 1.72];
  /* a blade as long as a unit is high */
  var blade = function (c, x, y, ang, z, a) {
    if (a <= 0) return; c.save(); c.translate(x, y); c.rotate(ang); c.scale(z, z); c.globalAlpha = a;
    var go = function () { c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(-14, -52, 26, -104); c.quadraticCurveTo(24, -52, 11, 0); c.closePath(); };
    go(); c.lineWidth = 11; c.strokeStyle = "rgba(255,141,160,.45)"; c.stroke(); go(); c.fillStyle = "#d9d3ee"; c.fill(); c.beginPath(); c.moveTo(6, 0); c.quadraticCurveTo(12, -52, 26, -104); c.quadraticCurveTo(24, -52, 11, 0); c.closePath(); c.fillStyle = "#8f87b4"; c.fill(); go(); c.lineWidth = 3; c.strokeStyle = "#221f33"; c.stroke();
    KIT.trail(c, [[-12, 1], [20, 1]], "#221f33", 9); KIT.trail(c, [[-12, 1], [20, 1]], "#a33a4d", 5); KIT.trail(c, [[4, 4], [4, 26]], "#221f33", 9); KIT.trail(c, [[4, 4], [4, 25]], "#46415f", 5.4); c.restore(); c.globalAlpha = 1;
  };
  ABIL.phantom = {
    g: "World bosses", b: "Veiled Stalker: Phantom", n: "The Veiled Stalker turns into smoke that swallows its enemies. Two ghostly blades strike out of it at the same moment, each cuts twice, and every cut goes deep.", T: 3.4, hit: 1.5, box: ABM,
    cast: abcast(5).concat([["smoke", "o", "w", { shape: "tre" }]]),
    at: function (t) {
      var g = KIT.seg(t, 0.25, 0.7), n = KIT.ez(KIT.seg(t, 2.45, 2.95)), o = t < 1.5 ? 1 - g : n, r = abump(t, 2.5, 2.8, 2.95, 3.3);
      return abgrp(GX, GY, S, -1, function (i) { var w = abump(t, 0.7, 0.9, 1.3, 1.42), v = t - TC[i % 2] - 0.02 * i; return v > 0 ? abhit(v, i !== 3) : { r: 5 * Math.sin(t * 9 + i * 2) * w, x: -3 * w, k: { "k-shield": [0, -20, 11, 10 * w, -5 * w] } }; })
        .concat([abf(278, 648, 1, { o: o, sx: 1 + 0.3 * (t < 1.5 ? g : 1 - n), sy: 1 - 0.1 * (t < 1.5 ? g : 1 - n), k: { "k-al": [-46 * r, -18, -4], "k-ar": [46 * r, 20, -2], "k-scarf": [-12 * r, 15, -14] } }, { r: 0 })]);
    },
    bk: function (c, t) { bank(c, GX, GY - 4, 104, 48, t, 0.62, 0.5, 0.9 * (1 - KIT.seg(t, 2.3, 3.1)), 26); },
    fx: function (c, t) {
      var i, u, x0 = 278, k;
      abl(c, x0, 648, AZ.w, function (c) { bsmoke(c, t, 0.2, 0, -34, 15, 60, 0.8); bsmoke(c, t, 0.36, 0, -10, 12, 56, 0.7); bsmoke(c, t, 2.36, 0, -30, 14, 58, 0.8); });
      for (i = 0; i < 9; i++) bsmoke(c, t, 0.45 + i * 0.05, x0 + (GX - x0) * (i / 8), 640 - 14 * KIT.rnd(i), 7, 34, 0.6);
      bank(c, GX, GY + 20, 92, 20, t, 0.75, 0.4, 0.72 * (1 - KIT.seg(t, 1.9, 2.5)), 13);
      bstalk(c, GX, GY - 88, 1.9, abump(t, 0.85, 1, 1.9, 2.2), "#ff8da0"); if (t > 0.85 && t < 2.2) { c.globalAlpha = 0.5 * abump(t, 0.85, 1, 1.9, 2.2); KIT.flash(c, 0.35, 0, GX, GY - 88, 40, "#a33a4d", 0.6); c.globalAlpha = 1; }
      /* both blades: out of the smoke, down, and back again */
      [-1, 1].forEach(function (s) {
        var a = abump(t, 1.02, 1.2, 1.86, 2.1), g = akf(t, [1.1, -0.95, 1.34, -1.15, TC[0] + 0.03, 1.1, 1.56, 1.25, TC[1] + 0.03, -0.75, 2.1, -1]);
        blade(c, GX + s * (74 - 26 * abump(t, 1.34, TC[0], TC[1], 1.9)), GY - 24, s * -g, 0.92, 0.9 * a);
      });
      TC.forEach(function (T, j) { [-1, 1].forEach(function (s) { bcut(c, t, T - 0.03, GX + s * 14, GY - 26, s * (j ? -0.55 : 0.55), 92, "#ff8da0"); }); KIT.flash(c, t, T, GX, GY - 26, 78, "#ffd5dd", 0.18); KIT.burst(c, t, T, GX, GY - 26, ["#a33a4d", "#fff", "#8f8aa3"], 15, 84, 0.5, 3.8); });
      S.forEach(function (s, i) { if (i === 3) return; abnum(c, t, TC[i % 2] + 0.02 * i, GX + s[0], GY + s[1] - 62, "-2"); });
    },
  };
})();

/* ---------- Cinder Tyrant (Spark) ---------- */
/* fire that burns on a space: h = how high, t = flicker */
function abburn(c, x, y, h, t, n, w) {
  if (h <= 0.02) return;
  c.globalAlpha = 0.55 * Math.min(1, h); eoval(c, x, y + 3, (w || 40), (w || 40) * 0.36, "#5a2414"); c.globalAlpha = 0.5 * Math.min(1, h); eoval(c, x, y + 3, (w || 40) * 0.72, (w || 40) * 0.24, "#ff7a1e"); c.globalAlpha = 1;
  for (var q = [], i = 0; i < n; i++) { var a = i * 2.4, r = Math.sqrt((i + 0.4) / n); q.push([x + Math.cos(a) * r * (w || 40) * 0.86, y + 3 + Math.sin(a) * r * (w || 40) * 0.3, i]); }
  q.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (p) { bfire(c, p[0], p[1], (19 + 11 * KIT.rnd(p[2] + n)) * h * (1 + 0.16 * Math.sin(t * 19 + p[2] * 2.1)), 7.4 * Math.min(1, h + 0.2), 4 * Math.sin(t * 15 + p[2] * 1.7)); });
}
(function () {
  var WAY = [[250, 568], [338, 610], [404, 646], [470, 672], [536, 700]], LIT = [[ABA[0], ABA[1], 0.5], [ABW[0], ABW[1], 0.78], [ABB[0], ABB[1], 0.98], [ABR[0], ABR[1], 0.9], [ABF[0], ABF[1], 1.5], [ABD[0], ABD[1], 1.3], [ABX[0], ABX[1], 1.24]];
  var wing = function (t, a, sp) { var f = Math.sin(t * sp); return { "k-wr": [-28 * f * a - 14 * a, 8, -4], "k-wl": [-28 * f * a - 14 * a, 8, -4], "k-tail": [16 * f * a, 0, 24] }; };
  ABIL.scorch = {
    g: "World bosses", b: "Cinder Tyrant: Scorch", n: "The Cinder Tyrant flies low over the land. Embers rain from its burning wings, and every space below it and next to it catches fire.", T: 2.5, hit: 1.25, box: ABL,
    cast: [["spark", "o", "b"]],
    fl: function (t) { var u = KIT.seg(t, 0.25, 1.75), e = u * u * (3 - 2 * u), h = Math.min(KIT.ez(KIT.seg(t, 0.12, 0.45)), 1 - KIT.ez(KIT.seg(t, 1.62, 1.95))), k = wing(t, Math.max(h, 0.5 * abump(t, 0, 0.1, 0.2, 0.4)), 19), c = abump(t, 0, 0.1, 0.12, 0.25), l = abump(t, 1.92, 2, 2.05, 2.35); k["k-head"] = [6 * h, 0, -17]; k["k-ar"] = [-34 * h, 20, -8]; k["k-al"] = [-34 * h, 20, -8]; return abf(WAY[0][0] + (WAY[4][0] - WAY[0][0]) * e, WAY[0][1] + (WAY[4][1] - WAY[0][1]) * e, 1, { y: -46 * h - 5 * Math.cos(t * 19) * h, r: 13 * h, sy: 1 - 0.09 * c - 0.1 * l, sx: 1 + 0.05 * l, k: k }, { r: 0 }); },
    at: function (t) { return [this.fl(t)]; },
    bk: function (c, t) {
      var F = this.fl(t), h = Math.min(1, -F.P.y / 46);
      LIT.slice().sort(function (a, b) { return a[1] - b[1]; }).forEach(function (s) { abburn(c, s[0], s[1], KIT.ez(KIT.seg(t, s[2], s[2] + 0.3)) * (1 + 0.5 * abump(t, s[2] + 0.1, s[2] + 0.22, s[2] + 0.26, s[2] + 0.55)), t, 7); });
      if (h > 0) { c.globalAlpha = 0.36 * h; eoval(c, F.x, F.y, 48, 11, "#0a0a14"); c.globalAlpha = 1; }
    },
    fx: function (c, t) {
      var i, u, q;
      for (i = 0; i < 90; i++) { var t0 = 0.3 + i * 0.0158; u = KIT.seg(t, t0, t0 + 0.42); if (u <= 0 || u >= 1) continue; var F = this.fl(t0); q = abp(F, AZ.b, i % 2 ? "k-wr" : "", (i % 2 ? 1 : -1) * (26 + 34 * KIT.rnd(i)), -26 + 12 * KIT.rnd(i + 4)); var x = q[0] + (KIT.rnd(i + 8) - 0.5) * 60 * u, y = q[1] + (F.y + (KIT.rnd(i + 2) - 0.5) * 74 - q[1]) * u * u; c.globalAlpha = 1 - 0.5 * u; eoval(c, x, y, 4.8 - 1.8 * u, 6.4 - 2.4 * u, "#e0321e"); eoval(c, x, y, 2.8, 3.9, i % 3 ? "#ffb52e" : "#fff0b0"); } c.globalAlpha = 1;
      LIT.forEach(function (s) { KIT.flash(c, t, s[2], s[0], s[1] - 8, 42, "#ff9a2e", 0.3); KIT.burst(c, t, s[2], s[0], s[1] - 6, FIRE, 10, 44, 0.55, 3.4); });
      cdust(c, t, 0.12, WAY[0][0], WAY[0][1], 9, 40, 0.45); cdust(c, t, 1.94, WAY[4][0], WAY[4][1], 11, 50, 0.5);
    },
  };
  var BEAT = [0.62, 1.12, 1.62], ALL = [[ABB[0] - 34, ABB[1] + 14, 0, 0], [ABB[0] + 38, ABB[1] + 14, 0, 0], [ABR[0], ABR[1], 1, 0], [ABW[0] - 8, ABW[1], 1, 0], [ABA[0], ABA[1], 1, 0], [ABD[0], ABD[1], 1, 0], [ABX[0], ABX[1] - 4, 1, 0], [ABF[0], ABF[1], 1, 0], [210, 628, 2, 0], [206, 712, 2, 0], [318, 724, 2, 0], [614, 640, 2, 0], [606, 730, 2, 0], [334, 494, 2, 0], [500, 494, 2, 0], [614, 550, 2, 0], [200, 508, 2, 0]].sort(function (a, b) { return a[1] - b[1]; });
  var FO = [[ABA[0] - 8, ABA[1] + 8, 1], [ABD[0] + 14, ABD[1] + 10, -1], [ABF[0] + 24, ABF[1] + 10, -1], [ABW[0] - 34, ABW[1] + 14, 1]];
  ABIL.inferno = {
    g: "World bosses", b: "Cinder Tyrant: Inferno", n: "The Cinder Tyrant rises over its lair and beats its burning wings. Every beat fans the fire further, until the whole lair is in flames.", T: 3.8, hit: 1.95, box: ABL,
    cast: FO.map(function () { return ["foot", "e", "s"]; }).concat([["spark", "o", "w", { shape: "tre" }]]),
    at: function (t) {
      var h = Math.min(KIT.ez(KIT.seg(t, 0.08, 0.42)), 1 - KIT.ez(KIT.seg(t, 2.35, 2.75))), d = 0, l = 0, land = abump(t, 2.72, 2.8, 2.86, 3.15), roar = abump(t, 2.85, 3, 3.2, 3.6); BEAT.forEach(function (b) { l += abump(t, b - 0.32, b - 0.1, b - 0.08, b); d += abump(t, b - 0.06, b + 0.04, b + 0.08, b + 0.24); });
      var a = -52 * l + 44 * d - (t > 1.9 && t < 2.7 ? 18 * Math.sin(t * 19) * h : 0), k = { "k-wr": [a, 8, -4], "k-wl": [a, 8, -4], "k-tail": [-14 * d, 0, 24], "k-heart": [0, 0, 8, 0, 0, 1 + 0.4 * l + 0.3 * roar], "k-head": [-12 * l + 8 * d - 12 * roar, 0, -17, 0, 0, 1 + 0.08 * roar], "k-halo": [0, 0, -14, 0, 0, 1 + 0.18 * d], "k-ar": [-30 * l - 34 * roar, 20, -8], "k-al": [-30 * l - 34 * roar, 20, -8] };
      return FO.map(function (f, i) { var v = t - (1.46 + 0.05 * i), j = Math.abs(Math.sin(t * 18 + i * 2)) * abump(t, 1.95, 2.1, 3.1, 3.6); return v > 0 && v < 0.62 ? abf(f[0], f[1], f[2], abhurt(v)) : abf(f[0], f[1], f[2], { y: -11 * j, r: 5 * Math.sin(t * 18 + i * 2) * (j > 0 ? abump(t, 1.95, 2.1, 3.1, 3.6) : 0) }); })
        .concat([abf(ABB[0], ABB[1] + 14, 1, { y: -34 * h - 10 * l + 9 * d, sy: 1 - 0.1 * land + 0.04 * roar, sx: 1 + 0.05 * land, k: k }, { r: 0 })]);
    },
    bk: function (c, t) {
      var end = 1 - 0.35 * KIT.seg(t, 2.6, 3.7), gu = 0; BEAT.forEach(function (b) { gu += 0.34 * abump(t, b, b + 0.12, b + 0.18, b + 0.5); });
      var g = KIT.seg(t, 0.6, 2); if (g > 0) { c.globalAlpha = 0.3 * g * end; eoval(c, 400, 620, 262, 150, "#c23a12"); c.globalAlpha = 1; }
      ALL.forEach(function (s) { var t0 = BEAT[s[2]] + 0.05 + 0.1 * KIT.rnd(s[0]); abburn(c, s[0], s[1], KIT.ez(KIT.seg(t, t0, t0 + 0.32)) * (1.12 + gu) * end, t, 6, 42); });
    },
    fx: function (c, t) {
      var x = ABB[0], y = ABB[1] + 14, i, u;
      BEAT.forEach(function (b, j) { for (i = 0; i < 3; i++) { u = KIT.seg(t, b + i * 0.07, b + 0.5 + i * 0.07); if (u > 0 && u < 1) { c.globalAlpha = (1 - u) * 0.9; eoval(c, x, y - 6, 40 + (90 + 85 * j) * u, 14 + (42 + 48 * j) * u, ["#fff0b0", "#ff9a2e", "#ff4a1a"][i], 9 * (1 - u) + 2); } } c.globalAlpha = 1; KIT.flash(c, t, b, x, y - 40, 96, "#ffb52e", 0.24); cdust(c, t, b + 0.03, x, y, 7, 50 + 16 * j, 0.36);
        for (i = 0; i < 16; i++) { var a = i * 0.3927 + j, r = KIT.seg(t, b + 0.02, b + 0.6); if (r > 0 && r < 1) { c.globalAlpha = 1 - r; eoval(c, x + Math.cos(a) * (50 + (130 + 60 * j) * r), y - 20 - 26 * Math.sin(r * 3.14) + Math.sin(a) * (20 + (70 + 30 * j) * r), 4 * (1 - r) + 1.4, 4 * (1 - r) + 1.4, FIRE[i % FIRE.length]); } } c.globalAlpha = 1; });
      /* sparks that rise out of the fire */
      var a2 = abump(t, 1.2, 1.8, 2.9, 3.6); if (a2 > 0) for (i = 0; i < 34; i++) { u = (t * (0.7 + 0.5 * KIT.rnd(i)) + KIT.rnd(i + 40)) % 1; c.globalAlpha = a2 * (1 - u); eoval(c, 190 + 460 * KIT.rnd(i + 80) + 8 * Math.sin(t * 4 + i), 750 - 200 * KIT.rnd(i + 60) - 90 * u, 2.1, 2.1, i % 3 ? "#ffb52e" : "#fff0b0"); } c.globalAlpha = 1;
      abl(c, x, y, AZ.w, function (c) { cdust(c, t, 2.74, 0, 0, 9, 46, 0.4); KIT.ring(c, t, 2.74, 0, 0, 92, "#ffd27a", 0.5, 6); }); bhowl(c, t, 2.9, x + 8, y - 86, 110, "#ff9a2e", 0); bhowl(c, t, 2.9, x - 8, y - 86, 110, "#ff9a2e", 3.1416);
    },
  };
})();

/* ---------- Briar Mother (Nature) ---------- */
/* a seed lands at x, y at t0: thorns grow, leaves close over them, nothing is left to see. v = t - t0 */
function abseed(c, v, x, y, z) {
  if (v < 0 || v > 1.35) return;
  abl(c, x, y, z, function (c) {
    var g = akf(v, [0.06, 0, 0.42, 1, 0.8, 1, 1.05, 0]), i, u, a = afade(v, 1.0, 1.3);
    c.globalAlpha = a; eoval(c, 0, 1, 34 * KIT.seg(v, 0, 0.12), 8 * KIT.seg(v, 0, 0.12), "#5f4a34"); eoval(c, 0, 1.5, 26 * KIT.seg(v, 0, 0.12), 5.6 * KIT.seg(v, 0, 0.12), "#2a1d14"); c.globalAlpha = 1;
    [[-1, 40, 44], [1, 38, 52], [-0.35, 14, 66], [0.5, 20, 34]].forEach(function (q) { bvine(c, [q[0] * 9, 2], [q[0] * 34, -q[2]], [q[0] * q[1] + 6 * Math.sin(v * 9), -q[2] * 0.62], 6.4, g); });
    /* the leaves */
    for (i = 0; i < 16; i++) { u = KIT.ez(KIT.seg(v, 0.52 + (i % 5) * 0.045, 0.82 + (i % 5) * 0.045)); if (u <= 0) continue; var s = i % 2 ? 1 : -1, r = 1 - (i / 16) * 0.8, dn = KIT.seg(v, 0.98, 1.3); c.save(); c.globalAlpha = 1 - KIT.seg(v, 1.12, 1.35); c.translate(s * (58 - 34 * u) * r, (-34 * (1 - r) - 3) * (1 - dn * 0.9) - 34 * (1 - u)); c.rotate(s * (0.9 - 0.5 * u) + i); c.scale(u, u * (1 - 0.6 * dn)); eoval(c, 0, 0, 16, 8.6, BA.o); eoval(c, 0, 0, 14, 6.8, ["#4c7d3c", "#5f9a48", "#3c6a30"][i % 3]); KIT.trail(c, [[-10, 0], [10, 0]], "#86bf5e", 1.6); c.restore(); } c.globalAlpha = 1;
  });
}
(function () {
  var BX = 292, BY = 650;
  /* spits at t0 */
  var spit = function (t, t0) { var a = abump(t, t0 - 0.36, t0 - 0.1, t0 - 0.07, t0), b = abump(t, t0 - 0.03, t0 + 0.04, t0 + 0.08, t0 + 0.34); return [a, b]; };
  var pose = function (t, T0) { var a = 0, b = 0; T0.forEach(function (x) { var q = spit(t, x); a += q[0]; b += q[1]; }); var r = -30 * a + 26 * b, z = 1 - 0.14 * a + 0.24 * b; return { r: -6 * a + 8 * b, y: 3 * a, sy: 1 - 0.04 * a, k: { "k-rose": [r, 0, -20, -4 * a + 8 * b, 0, z], "k-crown": [r, 0, -20, -4 * a + 8 * b, 0], "k-vl": [24 * a - 34 * b, -14, -4, 0, 4 * b], "k-vr": [-24 * a + 34 * b, 14, -4, 0, 4 * b], "k-xb": [2 * a - 3 * b, 0, 42], "k-pod": [0, 0, 0, 0, -6 * b] } }; };
  var seed = function (c, t, t0, fl, F, z, x, y) {
    var q = abp(F, z, "k-rose", 4, -42), u = KIT.seg(t, t0, t0 + fl), i, ps = [], g = KIT.seg(t, t0 - 0.34, t0 - 0.02);
    if (g > 0 && g < 1) KIT.orb(c, q[0], q[1], 2 + 6 * g, "#b8f06a");
    if (u > 0 && u < 1) { for (i = 9; i >= 0; i--) ps.push(KIT.arcPos(Math.max(0, u - i * 0.03), q[0], q[1], x, y, 74)); c.globalAlpha = 0.45; KIT.trail(c, ps, "#86d04a", 10); c.globalAlpha = 0.9; KIT.trail(c, ps.slice(4), "#e8ffb8", 4.6); c.globalAlpha = 1; var p = ps[9]; KIT.flash(c, 0.35, 0, p[0], p[1], 22, "#b8f06a", 1); c.save(); c.translate(p[0], p[1]); c.rotate(t * 11); eoval(c, 0, 0, 8.4, 6, BA.o); eoval(c, 0, 0, 6.8, 4.4, "#8a6238"); eoval(c, -1.5, -1.2, 2.8, 1.5, "#e8ffb8"); c.restore(); }
    KIT.flash(c, t, t0 + fl, x, y - 4, 30, "#b8f06a", 0.24); cdust(c, t, t0 + fl, x, y, 7, 26, 0.42); KIT.ring(c, t, t0 + fl, x, y, 36, "#d8ff9a", 0.4, 3); bpetals(c, t, t0, q[0], q[1], 6, 40, 60, 0.9);
  };
  ABIL.overgrowth = {
    g: "World bosses", b: "Briar Mother: Overgrowth", n: "The rose on her shoulders spits out a glowing seed. Where it lands thorns shoot up, leaves close over them, and then there is nothing left to see.", T: 2.3, hit: 1.5, box: ABL,
    cast: [["nature", "o", "b"]],
    at: function (t) { return [abf(BX, BY, 1, pose(t, [0.46]), { r: 0 })]; },
    fx: function (c, t) { seed(c, t, 0.46, 0.42, this.at(0.46)[0], AZ.b, ABD[0], ABD[1] + 6); abseed(c, t - 0.88, ABD[0], ABD[1] + 6, 0.86); },
  };
  var TH = [[-34, -2], [0, 12], [36, 0]], GU = ["gskel", "gspider", "gslime"], X2 = 500, Y2 = 690, TB = 2.06;
  ABIL.wildgrowth = {
    g: "World bosses", b: "Briar Mother: Wild growth", n: "She spits two seeds at once. One trap hides under its leaves. The other swells and bursts open, and three dungeon guardians climb out.", T: 3.8, hit: 2.45, box: ABM,
    cast: [["nature", "o", "w", { shape: "tre" }]].concat(GU.map(function (g) { return [g, GNEU, "s", { clip: 1 }]; })),
    at: function (t) { return [abf(BX - 10, BY + 8, 1, pose(t, [0.6]), { r: 0 })].concat(TH.map(function (s, i) { var a = TB + 0.06 + i * 0.14, u = KIT.seg(t, a, a + 0.7), h = akf(u, [0, 0, 0.3, 0.5, 0.44, 0.45, 0.78, 1.08, 1, 1]), j = u > 0 && u < 1 ? Math.sin(t * 46 + i) * 2 : 0, w = abump(t, 3.0 + i * 0.05, 3.16 + i * 0.05, 3.24 + i * 0.05, 3.5 + i * 0.05); return abf(X2 + s[0] * (0.4 + 0.6 * KIT.ez(u)), Y2 + s[1] + 6, i === 0 ? -1 : 1, { x: j, y: 124 * (1 - h) - 12 * w, r: j, o: u > 0 ? 1 : 0 }, { r: KIT.seg(t, a + 0.6, a + 0.9) }); })); },
    bk: function (c, t) {
      var v = t - 1.04, p = abump(t, TB, TB + 0.12, 3.1, 3.55); if (p > 0) abl(c, X2, Y2 + 4, 1, function (c) { chole(c, p, 62); });
      /* the pod swells */
      if (v > 0 && t < TB) { var g = KIT.ez(KIT.seg(v, 0.1, 0.95)), s = 1 + 0.06 * Math.sin(t * 26) * KIT.seg(v, 0.55, 1); abl(c, X2, Y2 + 4, 1, function (c) {
        c.globalAlpha = 1; eoval(c, 0, 0, 58 * g, 14 * g, "#2a1d14"); [-1, 1].forEach(function (q) { bvine(c, [q * 46 * g, 3], [q * 62 * g, -46 * g], [q * 12, -78 * g], 6, KIT.seg(v, 0.12, 0.6)); });
        eoval(c, 0, -30 * g * s, 40 * g * s + 2.4, 36 * g * s + 2.4, BA.o); eoval(c, 0, -30 * g * s, 40 * g * s, 36 * g * s, "#4c7d3c"); eoval(c, 9 * g, -26 * g * s, 27 * g * s, 29 * g * s, "#3c6a30");
        [-24, -9, 9, 24].forEach(function (x) { KIT.trail(c, bcurve([x * 0.3 * g, -65 * g * s], [x * 1.9 * g, -34 * g], [x * 0.7 * g, 3], 8), "#86bf5e", 2.4); }); var gl = KIT.seg(v, 0.5, 1); if (gl > 0) { c.globalAlpha = gl * (0.6 + 0.3 * Math.sin(t * 26)); eoval(c, 0, -30 * g, 17 * g * s, 20 * g * s, "#d8ff9a"); c.globalAlpha = 1; } }); }
    },
    fx: function (c, t) {
      var F = this.at(0.6)[0]; seed(c, t, 0.6, 0.44, F, AZ.w, ABD[0], ABD[1] + 6); seed(c, t, 0.6, 0.44, F, AZ.w, X2, Y2); abseed(c, t - 1.04, ABD[0], ABD[1] + 6, 0.86);
      abl(c, X2, Y2, 0.9, function (c) { KIT.flash(c, t, TB, 0, -30, 84, "#d8ff9a", 0.32); KIT.burst(c, t, TB, 0, -30, ["#86bf5e", "#d8ff9a", "#4c7d3c"], 20, 96, 0.7, 5); KIT.ring(c, t, TB, 0, 0, 98, "#d8ff9a", 0.5, 5); cdust(c, t, TB + 0.03, 0, 0, 14, 66, 0.6);
        for (var i = 0; i < 9; i++) { var u = KIT.seg(t, TB, TB + 0.9); if (u > 0 && u < 1) { c.save(); c.globalAlpha = 1 - KIT.seg(u, 0.7, 1); c.translate(((i - 4) * 24 + 14 * KIT.rnd(i)) * Math.sqrt(u), -30 - [90, 260, 170, 380, 130, 330, 210, 290, 60][i] * u * (1 - u) + 40 * u * u); c.rotate(u * (5 + 5 * KIT.rnd(i)) + i * 1.9); eoval(c, 0, 0, 15, 8, BA.o); eoval(c, 0, 0, 13, 6.2, i % 2 ? "#5f9a48" : "#4c7d3c"); c.restore(); } } c.globalAlpha = 1; });
      TH.forEach(function (s, i) { cdust(c, t, TB + 0.6 + i * 0.14, X2 + s[0], Y2 + s[1] + 6, 6, 22, 0.4); });
    },
  };
})();

/* ---------- The Astral Magus (Arcana) ---------- */
(function () {
  var BX = 266, BY = 648, D = [[-30, -4], [4, -12], [34, 2], [0, 16]], A1 = [508, 582], A2 = [516, 706], C3 = ["#fff3b8", "#8fd8ff", "#9f7bff", "#fff"];
  var star = function (c, x, y, r, a, rot) { if (a <= 0 || r <= 0) return; c.globalAlpha = a; KIT.flash(c, 0.35, 0, x, y, r * 2.4, "#8fa8ff", 1); c.globalAlpha = a; c.save(); c.translate(x, y); c.rotate(rot || 0); estar(c, 0, 0, r + 2.4, "#17121c"); estar(c, 0, 0, r, "#fff3b8"); estar(c, 0, 0, r * 0.5, "#fff"); c.restore(); c.globalAlpha = 1; };
  /* a thread of light from the hand to a star, slack until it is pulled */
  var thread = function (c, q, x, y, u, a, w, sl) { if (a <= 0 || u <= 0) return; var p = bcurve(q, [(q[0] + x) / 2, (q[1] + y) / 2 + sl], [x, y], 14, u); c.globalAlpha = 0.35 * a; KIT.trail(c, p, "#6f6bff", w * 3); c.globalAlpha = a; KIT.trail(c, p, "#cfe0ff", w); c.globalAlpha = 1; };
  var SF = []; [A1, A2].forEach(function (g, k) { for (var i = 0; i < 6; i++) SF.push({ x: g[0] - 44 + (i % 3) * 42 + 10 * KIT.rnd(i + k), y: g[1] - 10 + (i % 2) * 18, sx: 390 + k * 118 + (i % 3) * 38 + 14 * KIT.rnd(i + 5), sy: 436 + 24 * KIT.rnd(i + k * 7) + (i > 2 ? 20 : 0), t: 1.02 + i * 0.085 + k * 0.045 }); });
  var pull = function (t, ups, pulls, end) { var a = akf(t, ups), p = 0; pulls.forEach(function (x) { p += abump(t, x - 0.04, x + 0.12, x + 0.18, x + 0.42); }); return [a, Math.min(1, p)]; };
  var mage = function (t, q, T, big) { var a = q[0], p = q[1], s = Math.sin(t * 6) * a; return { y: -18 * a + 9 * p + 2 * s, r: -6 * a + 13 * p, k: { "k-ar": [-86 * a + 96 * p, 20, -6, 0, -4 * a], "k-al": [-8 * a + 12 * p, -20, -6, 0, -9 * a], "k-comet": [0, 42, -26, 0, 0, Math.max(0.001, 1 - KIT.seg(t, 0.08, 0.3) + KIT.seg(t, T - 0.4, T - 0.12))], "k-ring": [360 * KIT.ez(KIT.seg(t, 0.1, T - 0.2)), 0, 0, 0, 0, 1 + 0.4 * a], "k-c1": [big ? 360 * KIT.ez(KIT.seg(t, 0.1, T - 0.15)) : 0, 0, 0], "k-c2": [big ? -360 * KIT.ez(KIT.seg(t, 0.1, T - 0.15)) : 0, 0, 0], "k-head": [-8 * a + 12 * p, 0, -16], "k-bk": [8 * s, 0, 0, 0, -7 * a] } }; };
  ABIL.starfall = {
    g: "World bosses", b: "Astral Magus: Starfall", n: "The Astral Magus reaches up, catches a handful of stars with threads of light and pulls. They rain down on two spaces of its lair.", T: 2.7, hit: 1.42, box: ABL,
    cast: [["arcana", "o", "b"]].concat(abcast(8)),
    mg: function (t) { return abf(BX, BY, 1, mage(t, pull(t, [0.08, 0, 0.42, 1, 1.7, 1, 2.3, 0], [0.98]), 2.7), { r: 0 }); },
    at: function (t) { var f = function (k) { return function (i) { var v = t - 1.36 - 0.05 * k - 0.09 * i, w = abump(t, 0.8, 1, 1.2, 1.36); return v > 0 ? abhit(v, i < 2) : { r: -8 * w, x: -3 * w, k: { "k-shield": [0, -20, 11, 8 * w, -9 * w] } }; }; }; return [this.mg(t)].concat(abgrp(A1[0], A1[1], D, -1, f(0)), abgrp(A2[0], A2[1], D, -1, f(1))); },
    bk: function (c, t) { bcircle(c, BX, BY, 62, abump(t, 0.1, 0.4, 1.7, 2.2), t * 2, "#6f6bff"); [A1, A2].forEach(function (g, k) { bcircle(c, g[0], g[1] + 2, 64, abump(t, 0.45 + k * 0.08, 0.8, 1.9, 2.3), -t * 2, "#9f7bff"); }); },
    fx: function (c, t) {
      var q = abp(this.mg(t), AZ.b, "k-ar", 42, -13), i; KIT.flash(c, 0.35, 0, q[0], q[1], 24 * abump(t, 0.3, 0.5, 1.2, 1.6), "#cfe0ff", 1);
      SF.forEach(function (s, i) {
        var a = KIT.seg(t, 0.12 + (i % 6) * 0.03, 0.34 + (i % 6) * 0.03), u = KIT.seg(t, s.t, s.t + 0.34), e = u * u, x = s.sx + (s.x - s.sx) * e, y = s.sy + (s.y - s.sy) * e, j;
        if (u < 1) { thread(c, q, x, y, KIT.ez(KIT.seg(t, 0.36 + (i % 6) * 0.03, 0.72 + (i % 6) * 0.03)), 1 - KIT.seg(t, s.t + 0.02, s.t + 0.16), 1.5, 30 * (1 - KIT.seg(t, 0.92, 1.04))); if (u > 0) for (j = 9; j > 0; j--) { var w = Math.max(0, u - j * 0.045), z = w * w; c.globalAlpha = 0.6 * (1 - j / 10); eoval(c, s.sx + (s.x - s.sx) * z, s.sy + (s.y - s.sy) * z, 6.4 * (1 - j / 12), 6.4 * (1 - j / 12), j % 2 ? "#8fd8ff" : "#6f6bff"); } star(c, x, y, 8.6 * a * (1 + 0.15 * Math.sin(t * 14 + i)), 1, t * 2 + i); }
        KIT.flash(c, t, s.t + 0.34, s.x, s.y - 6, 32, "#cfe0ff", 0.24); KIT.burst(c, t, s.t + 0.34, s.x, s.y - 4, C3, 9, 40, 0.5, 3.2); KIT.ring(c, t, s.t + 0.34, s.x, s.y, 30, "#8fd8ff", 0.38, 3);
      });
    },
  };
  var BIG = [{ x: A1[0], y: A1[1], sx: 424, sy: 452, t: 1.2 }, { x: 404, y: 660, sx: 340, sy: 436, t: 1.72 }, { x: A2[0], y: A2[1], sx: 530, sy: 440, t: 2.24 }], E3 = [[-24, -4], [16, -8], [2, 14]], FL = 0.4;
  ABIL.fallingsky = {
    g: "World bosses", b: "Astral Magus: Falling sky", n: "Night falls over the whole land. The Astral Magus ties three huge stars to its hand and pulls them out of the sky, one after another.", T: 3.9, hit: 1.64, box: ABM,
    cast: [["arcana", "o", "w", { shape: "tre" }]].concat(abcast(9)),
    mg: function (t) { return abf(BX - 14, BY + 6, 1, mage(t, pull(t, [0.08, 0, 0.5, 1, 2.8, 1, 3.5, 0], [1.16, 1.68, 2.2]), 3.9, 1), { r: 0 }); },
    at: function (t) { var o = [this.mg(t)]; BIG.forEach(function (b, k) { o = o.concat(abgrp(b.x, b.y, E3, -1, function (i, s) { var v = t - b.t - FL, w = abump(t, 0.7, 1, b.t + 0.2, b.t + FL); if (v > 0) return i < 2 ? [abtoss(v, s[0] < 0 ? 46 : -46, 58 + 12 * i), { r: 1 - KIT.seg(v, 0.05, 0.4) }] : abhurt(v); return { r: -8 * w + 2 * Math.sin(t * 30 + i) * w, x: -3 * w, k: { "k-shield": [0, -20, 11, 8 * w, -9 * w] } }; })); }); return o; },
    bk: function (c, t) {
      var n = abump(t, 0.1, 0.7, 2.9, 3.6), i; if (n > 0) { c.globalAlpha = 0.72 * n; c.fillStyle = "#0b0a2c"; c.fillRect(ABM[0], ABM[1], ABM[2], ABM[3]); for (i = 0; i < 46; i++) { c.globalAlpha = n * (0.5 + 0.4 * Math.sin(t * 5 + i * 2)); eoval(c, ABM[0] + ABM[2] * KIT.rnd(i), ABM[1] + ABM[3] * 0.62 * KIT.rnd(i + 60), 1.3, 1.3, "#fff"); } c.globalAlpha = 1; }
      bcircle(c, BX - 14, BY + 6, 82, abump(t, 0.15, 0.5, 2.8, 3.4), t * 2, "#6f6bff");
      BIG.forEach(function (b) { bcircle(c, b.x, b.y + 2, 62, abump(t, 0.7, 1.05, b.t + FL, b.t + FL + 0.3), -t * 2.4, "#9f7bff"); var a = t > b.t + FL ? 1 - KIT.seg(t, 3.1, 3.6) : 0; if (a > 0) { c.globalAlpha = a; eoval(c, b.x, b.y + 2, 40, 12, "#4a3f6a"); eoval(c, b.x, b.y + 3, 31, 8.4, "#17142e"); c.globalAlpha = 1; } });
    },
    fx: function (c, t) {
      var q = abp(this.mg(t), AZ.w, "k-ar", 42, -13); KIT.flash(c, 0.35, 0, q[0], q[1], 34 * abump(t, 0.4, 0.6, 2.5, 2.9), "#cfe0ff", 1);
      BIG.forEach(function (b, k) {
        var a = KIT.ez(KIT.seg(t, 0.3 + k * 0.12, 0.62 + k * 0.12)), u = KIT.seg(t, b.t, b.t + FL), e = u * u, x = b.sx + (b.x - b.sx) * e, y = b.sy + (b.y - 14 - b.sy) * e, j, h = b.t + FL, sh = t > b.t - 0.2 && u <= 0 ? Math.sin(t * 60) * 2 : 0;
        if (u < 1) { thread(c, q, x, y, KIT.ez(KIT.seg(t, 0.62 + k * 0.1, 0.95 + k * 0.1)), 1 - KIT.seg(t, b.t + 0.04, b.t + 0.24), 2.6, 40 * (1 - KIT.seg(t, b.t - 0.12, b.t))); if (u > 0) for (j = 13; j > 0; j--) { var w = Math.max(0, u - j * 0.04), z = w * w; c.globalAlpha = 0.6 * (1 - j / 14); eoval(c, b.sx + (b.x - b.sx) * z, b.sy + (b.y - 14 - b.sy) * z, 20 * (1 - j / 16), 20 * (1 - j / 16), j % 2 ? "#8fd8ff" : "#6f6bff"); } star(c, x + sh, y, 25 * a, 1, t * (u > 0 ? 7 : 0.6) + k); }
        KIT.flash(c, t, h, b.x, b.y - 14, 92, "#cfe0ff", 0.36); KIT.ring(c, t, h, b.x, b.y, 104, "#8fd8ff", 0.55, 7); KIT.ring(c, t, h + 0.08, b.x, b.y, 74, "#fff3b8", 0.45, 4); KIT.burst(c, t, h, b.x, b.y - 12, C3, 24, 98, 0.75, 5); cdust(c, t, h + 0.03, b.x, b.y, 11, 54, 0.55); ebits(c, t, h, b.x, b.y - 8, 7, 80, 0.8, function (i) { estar(c, 0, 0, 7 - (i % 3), "#fff3b8"); });
      });
    },
  };
})();
