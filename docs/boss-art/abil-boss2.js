/* ===== Abilities of the world bosses, second batch (review page only): Forge, Illusion, Fate, Momentum, Blood, Greed =====
   Same table and helpers as abil-boss.js. New: abdie = a die with a number on it, abgear = helmet, shield or spear of a Foot Soldier in the air,
   abmirror = a tall mirror, abchain = a golden chain, abdead = a soldier that falls and stays where it lies. */
function abdie(c, x, y, r, rot, n, col, a) {
  if (r < 1 || a <= 0) return;
  var i, p = function (k, R) { var q = -1.5708 + k * 1.0472; return [Math.cos(q) * R, Math.sin(q) * R]; };
  c.save(); c.globalAlpha = a === undefined ? 1 : a; c.translate(x, y); c.rotate(rot || 0);
  c.beginPath(); for (i = 0; i < 6; i++) { var q = p(i, r); c[i ? "lineTo" : "moveTo"](q[0], q[1]); } c.closePath(); c.fillStyle = col || "#f3e7c6"; c.fill(); c.lineWidth = Math.max(2, r * 0.16); c.strokeStyle = BA.o; c.stroke();
  c.lineWidth = Math.max(1, r * 0.06); c.beginPath(); [0, 2, 4, 0].forEach(function (k, j) { var q = p(k, r * 0.7); c[j ? "lineTo" : "moveTo"](q[0], q[1]); }); c.stroke();
  c.fillStyle = BA.o; c.font = "800 " + Math.round(r * 0.84) + "px Alegreya Sans,system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; if (n) c.fillText(n, 0, r * 0.08); c.restore(); c.globalAlpha = 1;
}
function abgear(c, x, y, z, rot, k, a) {
  c.save(); c.globalAlpha = a === undefined ? 1 : a; c.translate(x, y); c.rotate(rot); c.scale(z, z);
  if (k === 0) { eoval(c, 0, 3, 14, 4, BA.o); c.beginPath(); c.arc(0, 1, 10, 3.1416, 0); c.closePath(); c.fillStyle = "#aab0b6"; c.fill(); c.lineWidth = 2.4; c.strokeStyle = BA.o; c.stroke(); eoval(c, 0, 3, 12, 2.4, "#8d9298"); }
  else if (k === 1) { eoval(c, 0, 0, 12.4, 12.4, BA.o); eoval(c, 0, 0, 10.4, 10.4, "#d8493c"); eoval(c, 0, 0, 6, 6, "#e8d6a8", 2.4); eoval(c, 0, 0, 2.4, 2.4, "#ffd24a"); }
  else { KIT.trail(c, [[-24, 0], [20, 0]], BA.o, 6); KIT.trail(c, [[-24, 0], [20, 0]], "#8a6238", 3); c.beginPath(); c.moveTo(18, -5); c.lineTo(32, 0); c.lineTo(18, 5); c.closePath(); c.fillStyle = "#c4c9ce"; c.fill(); c.lineWidth = 2; c.strokeStyle = BA.o; c.stroke(); }
  c.restore(); c.globalAlpha = 1;
}
/* a mirror in a golden frame that stands on x, y; u = how far it is out of the ground, h = how bright its glass is */
function abmirror(c, x, y, z, u, h, crack) {
  if (u <= 0.01) return;
  c.save(); c.beginPath(); c.rect(x - 200, y - 400, 400, 403); c.clip(); c.translate(x, y + 128 * z * (1 - u)); c.scale(z, z);
  [[34, 62, "#17121c"], [31.6, 59.6, "#d9a441"], [25.6, 53.4, "#17121c"], [24, 52, "#5e7fa8"]].forEach(function (q) { eoval(c, 0, -60, q[0], q[1], q[2]); });
  eoval(c, -7, -66, 13, 38, "#8fb4d4"); if (h > 0) { c.globalAlpha = Math.min(1, h); eoval(c, 0, -60, 24, 52, "#f3dcff"); c.globalAlpha = 1; }
  [-24, 24].forEach(function (q) { eoval(c, q, -108, 5, 5, BA.o); eoval(c, q, -108, 3.4, 3.4, "#d58bf0"); });
  if (crack > 0) [[[4, -104], [10, -76], [-6, -58], [8, -30], [0, -12]], [[10, -76], [22, -66]], [[-6, -58], [-22, -50]], [[8, -30], [20, -22]]].forEach(function (q) { c.globalAlpha = crack; KIT.trail(c, q, "#17121c", 2.6); }); c.restore(); c.globalAlpha = 1;
}
function abshards(c, t, t0, x, y, n, sp) { for (var i = 0; i < n; i++) { var u = KIT.seg(t, t0, t0 + 0.62 + 0.2 * KIT.rnd(i)); if (u <= 0 || u >= 1) continue; var a = i * 2.4, r = sp * (0.4 + 0.6 * bgold(i)); c.save(); c.globalAlpha = 1 - KIT.seg(u, 0.6, 1); c.translate(x + (bgold(i) - 0.5) * 46 + Math.cos(a) * r * u, y + (bgold(i, 1) - 0.5) * 70 + Math.sin(a) * r * 0.5 * u + 70 * u * u - 20 * u); c.rotate(u * 6 + i); bshard(c, 5 + 6 * KIT.rnd(i + 4), i); c.restore(); } c.globalAlpha = 1; }
/* a chain along the points p, up to u */
function abchain(c, p, u, z, a) {
  if (u <= 0 || a <= 0) return; var L = 0, i, d, nx = 0, k = 0, tot = 0; for (i = 1; i < p.length; i++) tot += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  for (i = 1; i < p.length; i++) { d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); while (nx <= L + d && nx <= tot * u) { var v = (nx - L) / (d || 1); c.save(); c.globalAlpha = a; c.translate(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * v, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * v); c.rotate(Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0])); var h = k % 2 ? 1.6 : 4; eoval(c, 0, 0, 6.4 * z, h * z, BA.o, 5.4 * z); eoval(c, 0, 0, 6.4 * z, h * z, k % 2 ? "#c98a1c" : "#ffd24a", 2.8 * z); c.restore(); nx += 9.4 * z; k++; } L += d; }
  c.globalAlpha = 1;
}
/* falls when v = 0 and stays there; x of the push */
function abdead(v) { return v < 0 ? {} : Object.assign({ ko: v }, DIE.foot.at(Math.min(v, 0.6))); }

/* ---------- Rust Colossus (Forge) ---------- */
(function () {
  var BX = 296, BY = 650, S = [[84, 8], [122, -6], [160, 10]], CUT = [0.36, 0.46, 0.56], FLY = [1.02, 1.32, 1.62], hot = "#ffb04a";
  /* gear of soldier i flies up and into the furnace */
  var gear = function (c, t, i, T, F, z, sx, sy) {
    [0, 1, 2].forEach(function (k) { var u = KIT.seg(t, T + k * 0.06, T + 0.34 + k * 0.06), q = abp(F, z, "", 0, 7); if (u <= 0 || u >= 1) return; var e = u * u * (3 - 2 * u); abgear(c, sx + (k - 1) * 12 * (1 - e) + (q[0] - sx) * e, sy - 8 + (q[1] - sy + 8) * e - (92 - 16 * k) * Math.sin(e * 3.14), z * (0.72 - 0.24 * e) , u * 9 + k, k); });
    var Q = abp(F, z, "", 0, 7); KIT.flash(c, t, T + 0.42, Q[0], Q[1], 44 * z, "#ffd27a", 0.26); KIT.burst(c, t, T + 0.42, Q[0], Q[1], FIRE, 13, 60, 0.5, 4);
  };
  var fire = function (t) { var f = 0; FLY.forEach(function (T) { f += abump(t, T + 0.36, T + 0.44, T + 0.5, T + 0.8); }); return f; };
  var spot = function (F, i) { return [BX + (i - 1) * 40, BY - 150 - (i === 1 ? 10 : 0)]; };
  ABIL.salvage = {
    g: "World bosses", b: "Rust Colossus: Salvage", n: "The Rust Colossus throws the gear of every fallen soldier into its furnace. Each one gives it a glowing die for its next attack, up to three.", T: 2.8, hit: 1.45, box: ABL,
    cast: [["forge", "o", "b"]].concat(abcast(3)),
    at: function (t) {
      var w = abump(t, 0.02, 0.18, 0.24, 0.36), h = abump(t, 0.28, 0.42, 0.6, 0.9), f = fire(t), g = abump(t, 0.86, 1.02, 1.9, 2.2), p = 0; FLY.forEach(function (T) { p += abump(t, T - 0.1, T + 0.06, T + 0.1, T + 0.3); });
      return [abf(BX, BY, 1, { x: -8 * w + 16 * h, r: -6 * w + 7 * h, sy: 1 + 0.04 * f, sx: 1 + 0.03 * f, k: { "k-ar": [-70 * w + 22 * h, 28, -8], "k-cog": [1080 * KIT.seg(t, 0, 0.9), 0, 0, 0, 0, 1 + 0.25 * h], "k-al": [-18 * g - 26 * p, -28, -8], "k-fire": [0, 0, 7, 0, 0, 1 + 0.45 * f], "k-ch": [0, 0, 0, 0, 0, 1 + 0.12 * f], "k-head": [0, 0, -20, 0, -3 * f] } }, { r: 0 })]
        .concat(S.map(function (s, i) { var v = t - CUT[i], P = abdead(v), k = KIT.seg(t, FLY[i] - 0.02, FLY[i] + 0.1); P.o = (P.o === undefined ? 1 : P.o) * (1 - k); return abf(BX + s[0], BY + s[1], -1, P, { r: 1 - KIT.seg(v, 0.2, 0.6) }); }));
    },
    bk: function (c, t) { var F = this.at(t)[0], s = this; FLY.forEach(function (T, i) { var u = KIT.seg(t, T + 0.5, T + 0.82), q = spot(F, i), m = abp(F, AZ.b, "", i === 1 ? 0 : i ? 17 : -17, -40), e = KIT.ez(u); if (u <= 0) return; var x = m[0] + (q[0] - m[0]) * e, y = m[1] + (q[1] - m[1]) * e - 26 * Math.sin(u * 3.14); c.globalAlpha = 0.5; eoval(c, x, y, 21, 21, "#ff7a1e"); c.globalAlpha = 1; abdie(c, x, y, 15 * Math.min(1, u * 3), 7 * (1 - e), "20", hot); }); },
    fx: function (c, t) {
      var F = this.at(t)[0], i, z = AZ.b, m = abp(F, z, "k-ar", 48, -24);
      if (t < 0.7) KIT.burst(c, t, 0.3, m[0], m[1], FIRE, 8, 40, 0.4, 3);
      S.forEach(function (s, i) { var x = BX + s[0], y = BY + s[1]; bcut(c, t, CUT[i] - 0.03, x, y - 24, -0.5, 44, "#ffb04a"); KIT.spark(c, t, CUT[i], x, y - 24, 9, "#ffe08a"); if (t > FLY[i] - 0.1) gear(c, t, i, FLY[i], F, z, x + 10, y - 6); KIT.flash(c, t, FLY[i] + 0.82, spot(F, i)[0], spot(F, i)[1], 30, "#ffe0a0", 0.24); for (var k = 0; k < 2; k++) apuff(c, t, FLY[i] + 0.46, BX + (k ? 19 : -19), BY - 118, 5, 24, "#bdb9c0", 0.5); });
    },
  };
  var W = [1.36, 1.68, 2.0], NEW = 2.32, X0 = 282, Y0 = 656;
  ABIL.reforge = {
    g: "World bosses", b: "Rust Colossus: Reforge", n: "The gear of a fallen soldier melts in the furnace. The Rust Colossus hammers itself on the chest three times, and two glowing cannons push out of its back: it has gained a new keyword.", T: 3.8, hit: 2.4, box: ABM,
    cast: [["forge", "o", "w", { shape: "tre" }], ["foot", "e", "s"]],
    at: function (t) {
      var w = abump(t, 0.02, 0.2, 0.26, 0.4), h = abump(t, 0.32, 0.44, 0.56, 0.86), b = 0, f = abump(t, 1.28, 1.42, 2.3, 2.9), n = KIT.seg(t, NEW, NEW + 0.2), l = akf(t, [NEW, 0.001, NEW + 0.2, 1.24, NEW + 0.34, 0.94, NEW + 0.44, 1]), r = abump(t, 2.72, 2.88, 3.06, 3.4), v = t - 0.46, a = t > 1.12 && t < 2.24, P = abdead(v); W.forEach(function (T) { b += abump(t, T - 0.02, T + 0.03, T + 0.06, T + 0.22); }); P.o = 1 - KIT.seg(t, 0.8, 0.92);
      return [abf(X0, Y0, 1, { x: -9 * w + 15 * h - 4 * b + 1.4 * Math.sin(t * 50) * f * (t < NEW ? 1 : 0), r: -6 * w + 7 * h - 3 * b - 3 * r, sy: 1 - 0.05 * b + 0.05 * abump(t, NEW, NEW + 0.18, NEW + 0.24, NEW + 0.46), k: { "k-ar": [-70 * w + 22 * h - 46 * r, 28, -8], "k-al": [40 * r, -28, -8, 0, 0, a ? 0.001 : 1], "k-cog": [1440 * KIT.seg(t, 0, 0.9), 0, 0], "k-fire": [0, 0, 7, 0, 0, 1 + 0.4 * f + 0.25 * b], "k-gr": [0, 24, 2, 0, 0, t < NEW ? 0.001 : l], "k-gl": [0, 24, 2, 0, 0, t < NEW ? 0.001 : l], "k-head": [0, 0, -20, 0, -5 * r - 3 * b], "k-ch": [0, 0, 0, 0, 0, 1 + 0.12 * f] } }, { r: 0 }), abf(X0 + 128, Y0 + 6, -1, P, { r: 1 - KIT.seg(v, 0.2, 0.5) })];
    },
    fx: function (c, t) {
      var F = this.at(t)[0], z = AZ.w, a = t > 1.12 && t < 2.24, q = abp(F, z, "", 0, 7), sX = X0 + 128, sY = Y0 + 6, i;
      bcut(c, t, 0.42, sX, sY - 26, -0.5, 52, "#ffb04a"); KIT.spark(c, t, 0.45, sX, sY - 26, 10, "#ffe08a"); gear(c, t, 0, 0.84, F, z, sX + 10, sY - 6);
      if (a) { /* its fist, drawn in front of the body */
        var up = 0; W.forEach(function (T) { up += akf(t, [T - 0.24, 0, T - 0.1, 1, T, 0]); }); up = Math.max(0, Math.min(1, up)); var o = abump(t, 1.12, 1.26, 2.1, 2.24), s = abp(F, z, "", -28, -8), rest = abp(F, z, "", -44, 24), hit = abp(F, z, "", -8, 7), hi = abp(F, z, "", -50, -30), x = hit[0] + (hi[0] - hit[0]) * up, y = hit[1] + (hi[1] - hit[1]) * up; x = rest[0] + (x - rest[0]) * o; y = rest[1] + (y - rest[1]) * o;
        KIT.trail(c, [s, [Math.min(s[0], x) - 13 * z, (s[1] + y) / 2 + 4], [x, y]], BA.o, 13 * z); KIT.trail(c, [s, [Math.min(s[0], x) - 13 * z, (s[1] + y) / 2 + 4], [x, y]], "#8f8276", 8.5 * z);
        c.save(); c.translate(x, y); c.rotate(-0.3 * up + 0.5 * o * (1 - up)); c.scale(z, z); c.fillStyle = BA.o; c.fillRect(-16.4, -11.4, 32.8, 22.8); c.fillStyle = "#7e848b"; c.fillRect(-14.4, -9.4, 28.8, 18.8); c.fillStyle = "#5a5f66"; c.fillRect(-14.4, 2, 28.8, 7.4); [-10, 10].forEach(function (k) { eoval(c, k, -4, 2, 2, "#c4c9ce"); }); c.restore();
      }
      W.forEach(function (T, i) { KIT.flash(c, t, T, q[0], q[1], 52 + 9 * i, "#ffe08a", 0.2); KIT.burst(c, t, T, q[0], q[1], FIRE, 16, 92, 0.55, 4.6); KIT.ring(c, t, T, q[0], q[1], 60 + 12 * i, "#ffb04a", 0.36, 4); });
      [30, -30].forEach(function (x) { var g = abp(F, z, "", x * 2.06, -38), u = abump(t, NEW, NEW + 0.12, NEW + 0.4, NEW + 0.95); if (u > 0) { c.globalAlpha = 0.75 * u; eoval(c, g[0], g[1], 24, 24, "#ff7a1e"); eoval(c, g[0], g[1], 14, 14, "#ffe08a"); c.globalAlpha = 1; } apuff(c, t, NEW + 0.16, g[0], g[1], 8, 46, "#e4e0e8", 0.6); KIT.burst(c, t, NEW + 0.04, g[0], g[1], FIRE, 11, 62, 0.5, 4); KIT.ring(c, t, NEW + 0.3, g[0], g[1], 34, "#fff", 0.35, 4); });
      for (i = 0; i < 3; i++) [-24, 24].forEach(function (x) { apuff(c, t, 2.8 + i * 0.1, X0 + x, Y0 - 154, 5, 28, "#bdb9c0", 0.5); });
      abnum(c, t, NEW + 0.3, X0, Y0 - 176, "+ Tough");
    },
  };
})();

/* ---------- Mirror Wraith (Illusion) ---------- */
(function () {
  var BX = 400, BY = 650, CP = [[-124, 10], [124, 10]], IN = 0.42, OUT = [0.98, 1.08];
  ABIL.reflect = {
    g: "World bosses", b: "Mirror Wraith: Reflect", n: "Two more mirrors rise out of the ground beside the Mirror Wraith. A copy of him appears deep in the glass of each, comes closer and steps out in front of its own mirror.", T: 2.7, hit: 1.2, box: ABL,
    cast: [["illusion", "o", "b"], ["illusion", "o", "b"], ["illusion", "o", "b"]],
    at: function (t) {
      var a = abump(t, 0.1, 0.36, 1.5, 1.95), s = Math.sin(t * 9) * a, F = [abf(BX, BY - 8, 1, { y: -5 * a, k: { "k-wr": [0, 0, 30, 0, -3 * a + s], "k-al": [44 * a + 5 * s, -8, -26], "k-ar": [-44 * a - 5 * s, 10, -26], "k-shd": [180 * KIT.ez(KIT.seg(t, 0.1, 2)) * 2, 0, 0] } }, { r: 1 })];
      return F.concat(CP.map(function (p, i) {
        var t0 = IN + i * 0.08, m = akf(t, [t0, 0, t0 + 0.26, 1.1, t0 + 0.38, 1]), O = OUT[i] + 0.1, z = akf(t, [t0 + 0.3, 0.2, O, 0.46, O + 0.1, 0.44, O + 0.36, 1.08, O + 0.48, 1]), u = KIT.seg(t, O + 0.1, O + 0.36), h = Math.sin(u * 3.1416), l = abump(t, O + 0.34, O + 0.42, O + 0.46, O + 0.66), b = abump(t, O + 0.5, O + 0.68, O + 0.86, O + 1.1);
        /* the feet stand on the lower rim of the glass, then on the ground in front of it */
        return abf(BX + p[0], BY + p[1], 1, { sy: 1 - 0.05 * l, k: { "k-mir": [3 * Math.sin(t * 40) * abump(t, O, O + 0.08, O + 0.2, O + 0.4), 0, 40, 0, 0, Math.max(0.001, m)], "k-wr": [9 * b, 0, 42, 0, -9 * (1 - u) - 11 * h, z, 1, KIT.seg(t, t0 + 0.34, O - 0.02)], "k-al": [40 * h + 22 * b, -8, -26], "k-ar": [-40 * h - 46 * b, 10, -26], "k-cane": [360 * KIT.ez(KIT.seg(t, O + 0.45, O + 1.05)), 34, 3], "k-shd": [-150 * (1 - KIT.ez(KIT.seg(t, O + 0.1, O + 0.9))), 0, 0, 0, 0, Math.max(0.001, KIT.ez(KIT.seg(t, O + 0.1, O + 0.5)))] } }, { r: KIT.seg(t, t0, t0 + 0.2) });
      }));
    },
    fx: function (c, t) { CP.forEach(function (p, i) { var x = BX + p[0], y = BY + p[1], O = OUT[i] + 0.1; cdust(c, t, IN + i * 0.08, x, y - 2, 9, 44, 0.45); estar(c, x - 14, y - 96, 13 * abump(t, IN + 0.34 + i * 0.08, IN + 0.44 + i * 0.08, IN + 0.46 + i * 0.08, IN + 0.6 + i * 0.08), "#fff"); KIT.flash(c, t, O + 0.12, x, y - 50, 54, "#f3dcff", 0.26); [0, 0.1].forEach(function (q) { var u = KIT.seg(t, O + q, O + 0.4 + q); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; eoval(c, x, y - 46, 8 + 26 * u, 14 + 42 * u, "#dff4ff", 3); c.globalAlpha = 1; } }); KIT.ring(c, t, O + 0.36, x, y, 46, "#d58bf0", 0.4, 4); cdust(c, t, O + 0.36, x, y, 5, 28, 0.35); }); },
  };
  var X0 = 278, Y0 = 652, GX = 488, GY = 652, G = [[-30, -16], [8, -20], [-12, 16], [34, 12]], ME = 2, C2 = [[-46, -48], [62, 34]], BR = 0.78, BURST = 2.2, HIT = 2.52, BACK = 3.02;
  ABIL.perfect = {
    g: "World bosses", b: "Mirror Wraith: Perfect reflection", n: "The Mirror Wraith shatters and leaves two copies behind. The real one slips into a group of soldiers: one of them suddenly has no face and wears a top hat. Then the soldier cracks like glass, the boss bursts out, strikes first with his cane and is back in his lair.", T: 3.9, hit: 2.5, box: ABM,
    cast: [["illusion", "o", "b"], ["illusion", "o", "b"]].concat(abcast(4), [["illusion", "o", "w", { shape: "tre" }]]),
    at: function (t) {
      var out = KIT.seg(t, BR, BR + 0.04), c2 = KIT.ez(KIT.seg(t, BR + 0.02, BR + 0.3)), gone = KIT.seg(t, BACK + 0.2, BACK + 0.26), there = t > BURST && t < BACK + 0.04, home = t >= BACK + 0.14, sh = 0, P;
      if (there) { var g = KIT.ez(KIT.seg(t, BURST, BURST + 0.16)), w = abump(t, 2.3, 2.42, 2.46, 2.54), h = abump(t, 2.46, 2.54, 2.7, 2.9); P = { y: -4 * h, x: -6 * w + 8 * h, r: -7 * w + 10 * h, sx: 0.3 + 0.7 * g, sy: 0.6 + 0.4 * g, o: 1 - KIT.seg(t, BACK, BACK + 0.04), k: { "k-al": [60 * w - 46 * h, -8, -26, 14 * h, 0, 1 + 0.25 * h], "k-ar": [-122 * w - 34 * h, 10, -26, 6 * h, 0, 1 + 0.25 * h], "k-cane": [-92 * w - 50 * h, 34, 3], "k-wr": [8 * h, 0, 30] } }; }
      else if (home) { g = KIT.ez(KIT.seg(t, BACK + 0.14, BACK + 0.36)); P = { sx: 0.4 + 0.6 * g, o: g, y: -10 * (1 - g), k: { "k-shd": [240 * (1 - g), 0, 0] } }; }
      else { g = KIT.ez(KIT.seg(t, 0.12, 0.62)); w = Math.sin(t * 60) * 2 * KIT.seg(t, 0.55, BR); P = { x: w, o: 1 - out, k: { "k-wr": [0, 0, 0, 0, -10 * g, 1 - 0.62 * g], "k-xf": [0, 0, 0, 0, -8 * g, 1, 1, 1 - KIT.seg(t, 0.12, 0.26)], "k-shd": [0, 0, 0, 0, 0, 1 + 0.4 * g] } }; }
      return C2.map(function (p, i) { return abf(X0 + p[0], Y0 + p[1], 1, { o: c2 * (1 - gone) * 0.94, x: (i ? -34 : 34) * (1 - c2), sx: 0.4 + 0.6 * c2, k: { "k-al": [8 * Math.sin(t * 7 + i), -8, -26], "k-ar": [8 * Math.sin(t * 7 + i + 1), 10, -26] } }, { r: c2 * (1 - gone) }); })
        .concat(G.map(function (p, i) { if (i === ME) { var q = abump(t, 1.72, 1.8, 2.1, BURST), z = abump(t, 1.2, 1.3, 1.45, 1.6); return abf(GX + p[0], GY + p[1], t > 1.34 && t < 1.7 ? 1 : -1, { x: Math.sin(t * 58) * 2.2 * q, r: 5 * z, o: t < BURST ? 1 : 0 }, { r: t < BURST ? 1 : 0 }); } var v = t - HIT - 0.03 * i, s = abump(t, 2.22, 2.3, 2.4, 2.5); return v > 0 ? abf(GX + p[0], GY + p[1], -1, i === 3 ? abhurt(v) : abfall(v), { r: i === 3 ? 1 : 1 - KIT.seg(v, 0.7, 1.1) }) : abf(GX + p[0], GY + p[1], t > 2.24 && p[0] < -12 ? 1 : -1, { y: -10 * s }); }))
        .concat([abf(there ? GX + G[ME][0] : X0, there ? GY + G[ME][1] : Y0, 1, P, { r: 0 })]);
    },
    fx: function (c, t) {
      var z = AZ.w, cx = X0, cy = Y0 - 92, u, i, mx = GX + G[ME][0], my = GY + G[ME][1], M = this.at(t)[2 + ME];
      KIT.flash(c, t, 0.5, cx, cy, 80, "#f3dcff", 0.34); KIT.flash(c, t, BR, cx, cy, 104, "#e8f6ff", 0.26); abshards(c, t, BR, cx, cy + 6, 24, 130);
      /* a shard of light flies into the group */
      u = KIT.seg(t, BR + 0.06, 1.2); if (u > 0 && u < 1) { var f = function (v) { return KIT.arcPos(v, cx, cy, mx, my - 30, 76); }, p = []; for (i = 9; i >= 0; i--) p.push(f(Math.max(0, u - i * 0.035))); c.globalAlpha = 0.5; KIT.trail(c, p, "#d58bf0", 11); c.globalAlpha = 1; KIT.trail(c, p.slice(4), "#fff", 4); c.save(); c.translate(p[9][0], p[9][1]); c.rotate(t * 14); bshard(c, 10, 0); c.restore(); }
      KIT.flash(c, t, 1.2, mx, my - 30, 36, "#e6b8f7", 0.3);
      /* the soldier has no face any more, and wears a top hat */
      u = KIT.seg(t, 1.36, 1.46); if (u > 0 && t < BURST) { var e = abp(M, AZ.s, "", 0, -16), H = abp(M, AZ.s, "", 1, -27); c.globalAlpha = u; eoval(c, e[0], e[1], 7.4, 7.4, BA.o); eoval(c, e[0], e[1], 6.2, 6.2, "#f3ecf8"); bhat(c, H[0], H[1] - 26 * (1 - u) - 3 * abump(t, 1.62, 1.68, 1.7, 1.78), 0.62, 0.14, u); KIT.ring(c, t, 1.46, e[0], e[1], 24, "#d58bf0", 0.35, 3); c.globalAlpha = 1; }
      /* cracks like glass */
      u = KIT.seg(t, 1.74, 2.12); if (u > 0 && t < BURST) { [[[2, -64], [-6, -48], [5, -36], [-4, -20], [3, -4]], [[-6, -48], [-18, -42]], [[5, -36], [17, -30]], [[-4, -20], [-15, -12]]].forEach(function (q, j) { var g = KIT.seg(u, j * 0.18, 0.4 + j * 0.18), n = Math.max(1, Math.ceil(g * (q.length - 1))); if (g > 0) { var p = q.slice(0, n + 1).map(function (k) { return abp(M, AZ.s, "", k[0], k[1] + 40); }); KIT.trail(c, p, "#17121c", 4); KIT.trail(c, p, "#fff", 1.8); } }); }
      KIT.flash(c, t, BURST, mx, my - 44, 110, "#f3dcff", 0.32); abshards(c, t, BURST, mx, my - 34, 20, 120); KIT.ring(c, t, BURST, mx, my, 86, "#d58bf0", 0.45, 5);
      [[-14, -0.6], [0, -0.5], [14, -0.4]].forEach(function (q, i) { bcut(c, t, HIT - 0.04 + i * 0.02, GX + q[0] + 6, GY - 26 + q[0] * 0.7, q[1], 84, i % 2 ? "#fff" : "#d58bf0"); }); G.forEach(function (p, i) { if (i !== ME) KIT.burst(c, t, HIT + 0.03 * i, GX + p[0], GY + p[1] - 24, ["#fff", "#d58bf0", "#bfe9f5"], 9, 48, 0.45, 3.6); });
      KIT.flash(c, t, BACK, mx, my - 70, 78, "#f3dcff", 0.26); abshards(c, t, BACK, mx, my - 60, 10, 70); KIT.flash(c, t, BACK + 0.14, X0, Y0 - 80, 96, "#f3dcff", 0.34); KIT.ring(c, t, BACK + 0.2, X0, Y0, 88, "#d58bf0", 0.45, 5); C2.forEach(function (p, i) { abshards(c, t, BACK + 0.2, X0 + p[0], Y0 + p[1] - 54, 12, 84); });
    },
  };
})();

/* ---------- The Unwritten (Fate) ---------- */
(function () {
  var BX = 276, BY = 652, GX = 494, GY = 664, S = [[-34, -12], [4, -18], [40, -8], [-12, 16], [24, 18]], D = [[-52, 17, 4], [0, 19, 2], [52, 15, 6]], DY = GY - 122, L1 = 0.5, ST = 0.86, RW = 1.24, L2 = 1.72;
  ABIL.unwritten = {
    g: "World bosses", b: "The Unwritten: Unwritten fate", n: "The enemies roll high. The Unwritten crosses it out: a clock runs backwards, the dice fly back up, and this time they land low.", T: 2.8, hit: 1.72, box: ABM,
    cast: [["fate", "o", "b"]].concat(abcast(5)),
    at: function (t) {
      var a = abump(t, 0.62, 0.84, 1.24, 1.6), s = Math.sin(t * 30) * abump(t, 0.72, 0.86, 1.12, 1.24), j = abump(t, 0.46, 0.56, 0.7, 0.84), f = abump(t, 1.74, 1.9, 2.15, 2.6), b = abump(t, ST, 0.92, 1.2, 1.28);
      return [abf(BX, BY, 1, { y: -7 * a, r: 4 * a, x: b * (KIT.rnd(Math.floor(t * 18)) - 0.5) * 7, k: { "k-q": [-22 * a + 13 * s, 40, -30, 12 * a + 6 * s, 14 * a], "k-ar": [-16 * a + 5 * s, 12, -6], "k-al": [18 * a, -12, -6], "k-head": [5 * a, 0, -18] } }, { r: 0 })]
        .concat(abgrp(GX, GY, S, -1, function (i) { return { y: -13 * Math.abs(Math.sin(t * 15 + i)) * j, x: -7 * f, r: 9 * f, k: { "k-spear": [-14 * j + 18 * f, 28, 6, 0, -9 * j], "k-helm": [10 * f, 0, -20, 0, 2 * f] } }; }));
    },
    fx: function (c, t) {
      var a = abump(t, ST - 0.06, ST + 0.08, L2 - 0.12, L2 + 0.12), X = GX + 2, i, e = 1 - KIT.seg(t, 2.45, 2.76);
      bclock(c, X, DY - 4, 74 * (0.7 + 0.3 * a), 1 - 2.6 * KIT.ez(KIT.seg(t, ST, L2 - 0.1)), a * 0.94);
      if (a > 0.3) for (i = 0; i < 3; i++) { c.globalAlpha = 0.7 * a; eoval(c, X, DY - 4, 82 + i * 7, 82 + i * 7, i % 2 ? "#ff3f9a" : "#3fe0ff", 3, -t * 9 + i * 2, -t * 9 + i * 2 + 1.5); } c.globalAlpha = 1;
      bglitch(c, t, X, DY + 46, 190, 104, 9, 0.8 * abump(t, ST, ST + 0.06, RW - 0.06, RW + 0.06)); bglitch(c, t, GX, GY + 14, 130, 76, 6, 0.6 * abump(t, ST, ST + 0.06, RW - 0.06, RW + 0.04));
      D.forEach(function (d, i) {
        /* v = its own time: forwards, back again, forwards with another end */
        var g = i * 0.05, v = t < ST ? t : t < RW ? ST - (ST - 0.06) * KIT.seg(t, ST, RW) : t - RW + 0.03, lo = t >= RW - 0.05, T = lo ? 0.42 : L1 - 0.06, u = KIT.seg(v, 0.02 + g, T + g), b = 1 - u, x = X + d[0] * (0.5 + 0.5 * u), y = DY - 74 * b * b * (1 + 0.4 * i) - 20 * Math.abs(Math.sin(u * 9.4)) * b, n = u < 1 ? 1 + Math.floor(KIT.rnd(Math.floor(t * 22) + i * 7) * 20) : lo ? d[2] : d[1], p = lo ? 0 : abump(t, L1 + g, L1 + 0.08 + g, L1 + 0.14 + g, L1 + 0.3 + g);
        if (u > 0) abdie(c, x, y, 21 * (1 + 0.22 * p) * Math.min(1, u * 8) * (0.6 + 0.4 * e), (1 - u) * 11, "" + n, u < 1 ? "#f3e7c6" : lo ? "#a9a3b8" : "#ffd65a", e);
        KIT.flash(c, t, L1 + g, X + d[0], DY, 34, "#fff3b8", 0.22); KIT.burst(c, t, L1 + g, X + d[0], DY, ["#ffd65a", "#fff"], 8, 36, 0.36, 3); KIT.flash(c, t, L2 - 0.03 + g, X + d[0], DY, 30, "#ff3f9a", 0.2); KIT.ring(c, t, L2 - 0.03 + g, X + d[0], DY, 34, "#8a7fb0", 0.4, 3);
      });
      /* the line it draws through the first roll */
      i = KIT.seg(t, 0.66, 0.84); if (i > 0 && t < ST + 0.2) { c.globalAlpha = 1 - KIT.seg(t, ST + 0.02, ST + 0.2); [["#17121c", 10], ["#ff5fb0", 5.4]].forEach(function (q) { KIT.trail(c, [[X - 84, DY + 8], [X - 84 + 168 * i, DY + 8 - 16 * i]], q[0], q[1]); }); c.globalAlpha = 1; }
    },
  };
  var X0 = 272, Y0 = 660, N = 5, FR = 1.18, SN = function (i) { return 1.36 + i * 0.1; }, AT = function (i) { return 1.98 + i * 0.08; }, E = [[-40, -14], [-4, -20], [34, -12], [-22, 14], [16, 18]], EX = 500;
  var pos = function (i) { var a = -2.62 + (i / (N - 1)) * 2.1; return [X0 + 40 + Math.cos(a) * 142, Y0 - 66 + Math.sin(a) * 128]; };
  ABIL.preordained = {
    g: "World bosses", b: "The Unwritten: Preordained", n: "The Unwritten throws its dice into the air and stops time. One after another they turn to their highest face, and then all of them come down on the enemy.", T: 3.8, hit: 2.24, box: ABM,
    cast: [["fate", "o", "w", { shape: "tre" }]].concat(abcast(5)),
    at: function (t) {
      var a = abump(t, 0.1, 0.4, 1.84, 2.02), h = abump(t, 1.88, 2.04, 2.5, 3), q = t > FR && t < SN(4) + 0.3 ? 0 : 1, s = Math.sin(t * 10) * a * q;
      return [abf(X0, Y0, 1, { y: -9 * a + 2 * s, r: -4 * a + 8 * h, k: { "k-q": [-34 * a + 30 * h, 40, -30, 0, 12 * a], "k-ar": [-26 * a + 22 * h + 4 * s, 12, -6], "k-al": [26 * a - 10 * h, -12, -6], "k-di": [360 * KIT.ez(KIT.seg(t, 0.1, 3.4)), 0, 0], "k-head": [-6 * a + 9 * h, 0, -18] } }, { r: 0 })]
        .concat(abgrp(EX, GY, E, -1, function (i) { var v = t - AT(i) - 0.26, w = abump(t, 1.3, 1.6, 2, 2.24); return v > 0 ? (i === 1 ? abhurt(v) : [abfall(v), { r: 1 - KIT.seg(v, 0.7, 1.1) }]) : { r: -7 * w, x: -3 * w, k: { "k-shield": [0, -20, 11, 8 * w, -11 * w] } }; }));
    },
    bk: function (c, t) { var a = abump(t, FR - 0.04, FR + 0.06, 1.9, 2.24); if (a > 0) { c.globalAlpha = 0.5 * a; c.fillStyle = "#1d1830"; c.fillRect(ABM[0], ABM[1], ABM[2], ABM[3]); c.globalAlpha = 1; } },
    fx: function (c, t) {
      var i, m = [X0 + 40, Y0 - 70]; KIT.ring(c, t, FR, m[0], m[1], 170, "#ffd65a", 0.5, 5); KIT.flash(c, t, FR, m[0], m[1], 130, "#fff3b8", 0.2);
      for (i = 0; i < N; i++) {
        var p = pos(i), u = KIT.ez(KIT.seg(t, 0.14 + i * 0.04, 0.6 + i * 0.04)), T = SN(i), A = AT(i), n = "" + (1 + Math.floor(KIT.rnd(Math.floor(Math.min(t, FR) * 20) + i * 9) * 19)), done = t >= T + 0.07, x, y, r = 24, rot = Math.min(t, FR) * 9 + i, col = "#f3e7c6", s = abump(t, T - 0.07, T, T + 0.03, T + 0.07);
        if (t < 0.14 + i * 0.04) continue; x = m[0] + (p[0] - m[0]) * u; y = m[1] + 34 + (p[1] - m[1] - 34) * u + (t < FR ? 4 * Math.sin(t * 9 + i) : 0);
        if (t > T) { rot = 0; r *= 1 + 0.4 * abump(t, T + 0.06, T + 0.12, T + 0.15, T + 0.34); } else if (t > T - 0.07) rot *= 1 - KIT.seg(t, T - 0.07, T);
        if (done) { n = "20"; col = "#ffd65a"; }
        var v = KIT.seg(t, A, A + 0.26), ex = EX + E[i][0], ey = GY + E[i][1] - 24;
        if (v > 0) { if (v >= 1) { KIT.flash(c, t, A + 0.26, ex, ey, 54, "#fff3b8", 0.24); KIT.burst(c, t, A + 0.26, ex, ey, ["#ffd65a", "#fff", "#ff5fb0"], 13, 64, 0.5, 4.4); KIT.ring(c, t, A + 0.26, ex, ey + 24, 44, "#ffd65a", 0.4, 4); continue; } var e = v * v, tr = [], k; for (k = 6; k >= 0; k--) { var w = Math.max(0, v - k * 0.06), q = w * w; tr.push([x + (ex - x) * q, y + (ey - y) * q - 46 * Math.sin(q * 3.14)]); } c.globalAlpha = 0.6; KIT.trail(c, tr, "#ffd65a", 13); c.globalAlpha = 1; x = tr[6][0]; y = tr[6][1]; rot = v * 9; }
        if (done) { c.globalAlpha = 0.4; eoval(c, x, y, r * 1.42, r * 1.42, "#ffd65a"); c.globalAlpha = 1; }
        c.save(); c.translate(x, y); c.scale(s > 0 ? Math.max(0.08, 1 - s) : 1, 1); abdie(c, 0, 0, r * Math.min(1, u * 2), rot, n, col); c.restore();
        KIT.flash(c, t, T + 0.07, x, y, 46, "#fff3b8", 0.24); if (v <= 0) KIT.burst(c, t, T + 0.07, x, y, ["#ffd65a", "#fff"], 10, 46, 0.42, 3.6);
      }
    },
  };
})();

/* ---------- Gale Charger (Momentum) ---------- */
(function () {
  var W = [[262, 574], [404, 640], [516, 574], [530, 702]], G = [0.24, 0.98, 1.72], L = 0.4;
  /* where it is: leg = which part of the way, g = how much it runs */
  var way = function (P, T, D, t) { for (var i = T.length - 1; i >= 0; i--) if (t >= T[i]) { var u = KIT.seg(t, T[i], T[i] + D[i]), e = u * u * (3 - 2 * u); return { x: P[i][0] + (P[i + 1][0] - P[i][0]) * e, y: P[i][1] + (P[i + 1][1] - P[i][1]) * e, u: u, i: i, g: u < 1 ? Math.min(1, u * 6, (1 - u) * 6 + 0.05) : 0 }; } return { x: P[0][0], y: P[0][1], u: 0, i: -1, g: 0 }; };
  var ride = function (t, g, l, b, big) { var a = t * 30, k = bgal({}, a, g), w = Math.sin(t * 24); k["k-head"] = [10 * g - 15 * l - 8 * b, 20, 2]; k["k-horn"] = k["k-head"]; k["k-mane"] = [-11 * g + 7 * w * g, 34, -44, 0, 0, 1 + 0.16 * g]; k["k-tail"] = [-7 * g + 9 * w * g, -26, 2, 0, 0, 1 + 0.22 * g]; k["k-wing"] = [14 * w * g - 12 * l, -2, -10]; return { y: -8 * Math.abs(Math.sin(a * 0.5)) * g, r: 6 * g - 12 * l - 11 * b, sx: 1 + 0.1 * g, k: k }; };
  /* wind and hoofprints along the way it has run */
  var trail = function (c, P, T, D, t, z, life) {
    T.forEach(function (q, i) {
      var a = P[i], b = P[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(d / 24), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), j, nx = -Math.sin(ang), ny = Math.cos(ang), al = 1 - KIT.seg(t, q + D[i] * 0.6 + 0.1, q + D[i] + life * 0.7), u = KIT.seg(t, q, q + D[i]), e = u * u * (3 - 2 * u);
      if (al > 0 && u > 0) for (j = -2; j <= 2; j++) { c.globalAlpha = 0.72 * al; var s = 12 * z * j, h = Math.max(0, e - 0.5 - 0.1 * (j & 1)); KIT.trail(c, [[a[0] + (b[0] - a[0]) * h + nx * s, a[1] + (b[1] - a[1]) * h + ny * s * 0.7 - 30 * z], [a[0] + (b[0] - a[0]) * e + nx * s, a[1] + (b[1] - a[1]) * e + ny * s * 0.7 - 30 * z]], j % 2 ? "#5fd6d0" : "#d5fffb", (j % 2 ? 3.4 : 5) * z); }
      for (j = 1; j <= n; j++) { var v = j / (n + 1), t0 = q + D[i] * (0.14 + 0.72 * v), o = abump(t, t0, t0 + 0.05, t0 + life * 0.55, t0 + life); if (o > 0) { c.save(); c.translate(a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v - 2); c.rotate(ang); barrow(c, 0, 0, 13 * z, o, 1); c.restore(); } }
    }); c.globalAlpha = 1;
  };
  var D3 = [L, L, L];
  ABIL.trample = {
    g: "World bosses", b: "Gale Charger: Trample", n: "The Gale Charger can't stand still. It dashes from space to space in every phase, and leaves only wind and glowing hoofprints behind.", T: 2.7, hit: 1.15, box: [160, 410, 480, 360],
    cast: [["momentum", "o", "b"]],
    at: function (t) { var q = way(W, G, D3, t), l = 0, b = 0; G.forEach(function (T) { l += abump(t, T - 0.2, T - 0.07, T - 0.02, T + 0.06); b += abump(t, T + L - 0.05, T + L + 0.04, T + L + 0.08, T + L + 0.24); }); return [abf(q.x, q.y, 1, ride(t, q.g, l, b), { r: 0 })]; },
    bk: function (c, t) { trail(c, W, G, D3, t, 1, 0.95); },
    fx: function (c, t) { G.forEach(function (T, i) { cdust(c, t, T, W[i][0] - 12, W[i][1], 9, 44, 0.45); KIT.ring(c, t, T + 0.02, W[i][0], W[i][1] - 34, 54, "#d5fffb", 0.36, 4); cdust(c, t, T + L - 0.02, W[i + 1][0] + 14, W[i + 1][1], 8, 36, 0.42); }); },
  };
  var V = [[524, 566], [404, 536], [266, 576], [286, 668], [486, 690]], T4 = [0.3, 0.84, 1.3, 1.72], D4 = [0.46, 0.38, 0.32, 0.36], E = [[-32, -12], [6, -18], [42, -6], [-10, 16], [28, 18]], EX = 532, HIT = 2.02;
  var back = function (t) { return way(V, T4, D4, t); };
  ABIL.stampede = {
    g: "World bosses", b: "Gale Charger: Stampede", n: "The Gale Charger gallops through its lair, faster with every space. Each space adds a die to the storm behind it, and all of it crashes into the enemy at once.", T: 3.8, hit: HIT, box: [170, 372, 480, 360],
    cast: [["momentum", "o", "w", { shape: "tre" }]].concat(abcast(5)),
    at: function (t) {
      var q = back(t), l = abump(t, 0.02, 0.16, 0.24, 0.34) + abump(t, 1.6, 1.68, 1.72, 1.78), b = abump(t, 2.04, 2.14, 2.22, 2.5), r = abump(t, 2.52, 2.8, 3.06, 3.46), f = akf(t, [0, -1, 1.2, -1, 1.32, 1]), g = t > 0.3 && t < 2.08 ? Math.max(0.55, q.g) : 0, P = ride(t, g, l, b), s = Math.sin(t * 22) * r;
      if (r > 0) { P.r -= 22 * r; P.y -= 4 * r; P.k["k-l2"] = [-22 * r + 20 * s, 20, 8]; P.k["k-l4"] = [-26 * r - 20 * s, 18, 12]; P.k["k-l1"] = [22 * r, -20, 10]; P.k["k-l3"] = [22 * r, -16, 12]; P.k["k-wing"] = [-24 * r, -2, -10]; }
      if (t < 0.05) f = -1; f = Math.abs(f) < 0.14 ? (f < 0 ? -0.14 : 0.14) : f; P.sx = (P.sx || 1) * Math.abs(f);
      return [abf(q.x, q.y, f < 0 ? -1 : 1, P, { r: 0 })].concat(abgrp(EX, 700, E, -1, function (i, s) { var v = t - HIT - 0.035 * i, w = abump(t, 1.62, 1.76, 1.9, HIT); return v > 0 ? [abtoss(v, s[0] < 0 ? 60 : -(40 + s[0] * 0.4), 92 - 9 * i), { r: 1 - KIT.seg(v, 0.05, 0.4) }] : { r: -8 * w, x: -4 * w, k: { "k-shield": [0, -20, 11, 8 * w, -8 * w] } }; }));
    },
    bk: function (c, t) { trail(c, V, T4, D4, t, 1.15, 0.9); },
    fx: function (c, t) {
      var i, j, n = 0, q = back(t); cdust(c, t, 0.3, V[0][0] + 14, V[0][1], 10, 50, 0.45);
      T4.forEach(function (T, i) { if (i) { KIT.ring(c, t, T, V[i][0], V[i][1] - 40, 58 + 8 * i, "#d5fffb", 0.36, 4); KIT.flash(c, t, T, V[i][0], V[i][1] - 40, 50, "#fff", 0.16); } });
      for (i = 0; i < 4; i++) {
        /* one die for each space, it falls in behind the others */
        var T = i < 3 ? T4[i + 1] : 1.86, u = KIT.ez(KIT.seg(t, T - 0.02, T + 0.16)); if (u <= 0) continue; var h = KIT.seg(t, HIT - 0.12 + i * 0.05, HIT + 0.04 + i * 0.05), p = back(t - 0.07 * (i + 1)), a = t * 9 + i * 1.57, x = p.x + Math.cos(a) * 13, y = p.y - 66 + Math.sin(a) * 20, ex = EX + E[i][0], ey = 700 + E[i][1] - 26;
        if (h >= 1) { var H = HIT + 0.04 + i * 0.05; KIT.flash(c, t, H, ex, ey, 50, "#fff3b8", 0.22); KIT.burst(c, t, H, ex, ey, ["#8fe6e4", "#fff", "#ffe27a"], 12, 74, 0.5, 4.4); continue; }
        x += (ex - x) * h * h; y += (ey - y) * h * h; c.globalAlpha = 0.45; eoval(c, x, y, 21 * u, 21 * u, "#8fe6e4"); c.globalAlpha = 1; abdie(c, x, y, 16 * u, t * 12 + i, "20", "#d5fffb");
      }
      i = 1 - KIT.seg(t, HIT, HIT + 0.26); if (t > HIT && i > 0) { c.globalAlpha = i; [["#5fd6d0", 11], ["#fff", 4.6]].forEach(function (k) { KIT.trail(c, [[EX - 34, 520], [EX + 10, 582], [EX - 16, 602], [EX + 14, 658], [EX - 2, 668], [EX, 704]], k[0], k[1]); }); c.globalAlpha = 1; }
      KIT.flash(c, t, HIT, EX, 676, 118, "#d5fffb", 0.28); KIT.ring(c, t, HIT, EX, 700, 124, "#fff", 0.5, 7); KIT.ring(c, t, HIT + 0.07, EX, 700, 92, "#ffe27a", 0.45, 5); cdust(c, t, HIT, EX, 702, 15, 88, 0.6); cdust(c, t, 3.44, 494, 690, 7, 36, 0.3);
    },
  };
})();

/* ---------- The Crimson Mass (Blood) ---------- */
(function () {
  var BX = 286, BY = 652, GX = 494, GY = 652, S = [[-34, -14], [18, -22], [-10, 16], [46, 10]], ST = [0.5, 0.58, 0.66, 0.74], END = 1.94, FROM = [[24, -12, -70], [14, -30, -104], [30, 24, 30], [32, 6, -36]], WD = [[-20, -24, 0.5, 26], [22, -2, -0.7, 22], [-24, 18, 0.2, 24], [4, 30, -0.35, 22]];
  var pump = function (t, i) { return t > ST[i] + 0.1 && t < END ? (t - ST[i]) * 0.95 : -1; };
  ABIL.siphon = {
    g: "World bosses", b: "Crimson Mass: Siphon", n: "The wounded Crimson Mass sticks its tentacles into the enemies and drinks. Red lumps run back into its body, and with each one a wound closes.", T: 2.8, hit: 1.2, box: ABM,
    cast: [["blood", "o", "b"]].concat(abcast(4)),
    at: function (t) {
      var w = abump(t, 0.06, 0.28, 0.4, 0.54), g = abump(t, 0.44, 0.62, END, END + 0.3), p = Math.sin(t * 15) * g, r = 1 - 0.85 * g;
      return [abf(BX, BY, 1, { x: -9 * w + 5 * g, r: -5 * w + 2 * g, k: bmaws({ "k-t1": [-26 * w, 18, -14, 0, 0, r], "k-t3": [0, 26, 30, 0, 0, r], "k-t2": [18 * w + 7 * p, -20, -12], "k-al": [18 * w - 12 * g + 8 * p, -24, -4], "k-ar": [-20 * g + 9 * p, 32, 8], "k-body": [0, 0, 40, 0, 0, 1 + 0.035 * p + 0.03 * g, 1 - 0.03 * p] }, 0.7 * w + 0.3 * g + 0.2 * p) }, { r: 0 })]
        .concat(abgrp(GX, GY, S, -1, function (i) { var a = t - ST[i], h = abump(t, ST[i], ST[i] + 0.1, END, END + 0.12), v = t - END - 0.03 * i; if (v > 0) return abhurt(v * 1.2); return a > 0 ? { x: -5 * h + Math.sin(t * 46 + i) * 1.8 * h, r: -9 * h, sx: 1 - 0.07 * KIT.seg(a, 0, 1.2), k: { "k-spear": [-34 * h, 28, 6], "k-shield": [30 * h, -20, 11], "k-helm": [-7 * h, 0, -20] } } : {}; }));
    },
    fx: function (c, t) {
      var F = this.at(t), i, B = F[0];
      /* open wounds that close one by one */
      WD.forEach(function (q, i) { var a = 1 - KIT.seg(t, 0.98 + i * 0.27, 1.16 + i * 0.27); if (a <= 0) return; var m = abp(B, AZ.b, "", q[0], q[1]), dx = Math.cos(q[2]) * q[3] * 0.5 * AZ.b, dy = Math.sin(q[2]) * q[3] * 0.5 * AZ.b; [["#ff9aa8", 11], ["#2a0610", 6.4]].forEach(function (k) { KIT.trail(c, [[m[0] - dx, m[1] - dy], [m[0], m[1] + 3], [m[0] + dx, m[1] + dy]], k[0], k[1] * a); }); });
      [1, 0, 3, 2].forEach(function (i) {
        var u = KIT.ez(KIT.seg(t, ST[i] - 0.18, ST[i])) * (1 - KIT.ez(KIT.seg(t, END, END + 0.32))), q = FROM[i], a = abp(B, AZ.b, "", q[0], q[1]), M = F[1 + i], X = M.x - 7 + (M.P.x ? -M.P.x * AZ.s * 0.5 : 0), Y = M.y - 25; if (u <= 0.02) return;
        var d = [a[0] + (X - a[0]) * u, a[1] + (Y - a[1]) * u]; bflesh(c, a, [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2 + (q[2] + 7 * Math.sin(t * 12 + i)) * u], d, 9, 1, pump(t, i));
      });
      S.forEach(function (s, i) { var x = GX + s[0], y = GY + s[1] - 25; KIT.flash(c, t, ST[i], x, y, 26, "#ff9aa8", 0.18); KIT.burst(c, t, ST[i], x, y, ["#e0324e", "#ff9aa8"], 8, 34, 0.4, 3.4); KIT.burst(c, t, END, x, y, ["#e0324e", "#7a0f22"], 6, 28, 0.36, 3); var T = 1.02 + i * 0.27; abnum(c, t, T, BX - 34 + i * 26, BY - 104, "+1"); var m = abp(B, AZ.b, "", WD[i][0], WD[i][1]); KIT.flash(c, t, T, m[0], m[1], 30, "#ffd0d6", 0.26); });
    },
  };
  var X0 = 290, Y0 = 664, E = [[116, 4], [152, -22], [186, 10]], KO = [0.42, 0.52, 0.62], DR = [1.02, 1.2, 1.38], EAT = [1.44, 1.62, 1.8], GR = [2.04, 2.34, 2.64];
  ABIL.bloodfeast = {
    g: "World bosses", b: "Crimson Mass: Bloodfeast", n: "The Crimson Mass strikes the enemies down, pulls them in and swallows them one after another. Then it swells, and new flesh, bones and the gear of its victims break out of it.", T: 3.9, hit: 2.4, box: ABM,
    cast: [["blood", "o", "w", { shape: "tre" }]].concat(abcast(3)),
    at: function (t) {
      var w = abump(t, 0.04, 0.24, 0.3, 0.42), h = abump(t, 0.34, 0.48, 0.66, 0.92), z = 0.76 + 0.08 * (KIT.ez(KIT.seg(t, GR[0], GR[0] + 0.2)) + KIT.ez(KIT.seg(t, GR[1], GR[1] + 0.2)) + KIT.ez(KIT.seg(t, GR[2], GR[2] + 0.2))), g = 0, b = 0, o = abump(t, 0.96, 1.2, 1.76, 1.86), r = abump(t, 2.78, 2.96, 3.16, 3.56), s = Math.sin(t * 28) * r, j = abump(t, 1.9, 2, 2.6, 2.76);
      GR.forEach(function (T) { g += abump(t, T, T + 0.13, T + 0.17, T + 0.34); }); EAT.forEach(function (T) { b += abump(t, T, T + 0.05, T + 0.07, T + 0.16); }); var up = function (T) { return Math.max(0.001, akf(t, [T, 0.001, T + 0.18, 1.14, T + 0.34, 1])); };
      return [abf(X0, Y0, 1, { x: -9 * w + 13 * h + Math.sin(t * 56) * 1.8 * j, r: -5 * w + 6 * h, sx: z * (1 + 0.1 * g + 0.05 * b), sy: z * (1 + 0.07 * g - 0.05 * b + 0.04 * r), k: bmaws({ "k-xb": [0, 0, 30, 0, 0, up(GR[0])], "k-xf": [0, 0, 10, 0, 0, up(GR[1])], "k-vic": [12 * s, 30, -38, 0, 0, up(GR[2])], "k-rib": [0, 0, -26, 0, 0, 0.55 + 0.45 * up(GR[1])], "k-t1": [-22 * w - 12 * r + 5 * s, 18, -14, 0, 0, 1 - 0.8 * h], "k-t3": [0, 26, 30, 0, 0, 1 - 0.8 * h], "k-t2": [16 * r - 5 * s, -20, -12], "k-al": [22 * r + 5 * s, -24, -4], "k-ar": [-26 * r - 5 * s, 32, 8] }, Math.max(0.6 * w, o, 1.3 * r), b) }, { r: 0 })]
        .concat(E.map(function (e, i) { var v = t - KO[i], u = KIT.seg(t, DR[i], EAT[i]), q = u * u * (3 - 2 * u), l = KIT.seg(u, 0.72, 1), P = abdead(v), tx = X0 - 2, ty = Y0 - 42; if (t > EAT[i]) P = { o: 0 }; else if (u > 0) { P.r = (P.r || 0) + 40 * l + Math.sin(t * 46) * 4; P.sx = P.sy = 1 - 0.5 * l; } return abf(X0 + e[0] + (tx - X0 - e[0]) * q, Y0 + e[1] + (ty - Y0 - e[1]) * l * l + (8 - e[1]) * q * (1 - l), -1, P, { r: 1 - KIT.seg(v, 0.2, 0.5) }); }));
    },
    bk: function (c, t) { E.forEach(function (e, i) { var u = KIT.seg(t, DR[i], EAT[i]), a = 0.75 * (1 - KIT.seg(t, 2.3, 3.2)); if (u > 0 && a > 0) { c.globalAlpha = a; KIT.trail(c, [[X0 + e[0], Y0 + e[1]], [X0 + e[0] * (1 - u * 0.8), Y0 + e[1] * (1 - u) + 6 * u]], "#7a0f22", 11); c.globalAlpha = 1; } }); },
    fx: function (c, t) {
      var F = this.at(t), B = F[0], m = [X0 - 3, Y0 - 44], i;
      [2, 1, 0].forEach(function (i) {
        /* it strikes, holds on and pulls */
        var u = KIT.ez(KIT.seg(t, KO[i] - 0.2, KO[i])) * (1 - KIT.seg(t, KO[i] + 0.16, KO[i] + 0.4)), g = KIT.ez(KIT.seg(t, DR[i] - 0.22, DR[i])), M = F[1 + i], a = abp(B, AZ.w, "", 22 - 4 * i, -14 - 10 * i), e = t < DR[i] - 0.22 ? u : g, d; if (t > EAT[i] || e <= 0.02) return; d = [M.x - 8, M.y - (t < DR[i] - 0.22 ? 26 : 8)]; d = [a[0] + (d[0] - a[0]) * e, a[1] + (d[1] - a[1]) * e]; bflesh(c, a, [(a[0] + d[0]) / 2, Math.min(a[1], d[1]) - (56 - 12 * i) * e * (1 - 0.6 * KIT.seg(t, DR[i], EAT[i]))], d, 11, 1, -1);
      });
      E.forEach(function (e, i) { var x = X0 + e[0], y = Y0 + e[1]; bcut(c, t, KO[i] - 0.03, x, y - 26, 0.5, 46, "#ff9aa8"); KIT.burst(c, t, KO[i], x, y - 26, ["#e0324e", "#ff9aa8"], 10, 46, 0.42, 4); KIT.burst(c, t, EAT[i], m[0], m[1], ["#e0324e", "#7a0f22", "#ff9aa8"], 14, 80, 0.5, 5); KIT.flash(c, t, EAT[i], m[0], m[1], 36, "#ffd0d6", 0.16); abnum(c, t, GR[i] + 0.08, X0 - 40 + i * 40, Y0 - 146, "+2"); });
      GR.forEach(function (T, i) { KIT.ring(c, t, T + 0.08, X0, Y0, 90 + 14 * i, "#ff5a70", 0.45, 6); KIT.burst(c, t, T + 0.06, X0, Y0 - 62, ["#e0324e", "#7a0f22", "#ff9aa8"], 18, 116 + 10 * i, 0.55, 5.4); cdust(c, t, T + 0.06, X0, Y0, 6, 84 + 9 * i, 0.34); });
      bhowl(c, t, 2.88, X0 + 14, Y0 - 58, 124, "#ff5a70", 0); bhowl(c, t, 2.88, X0 - 14, Y0 - 58, 124, "#ff5a70", 3.1416);
    },
  };
})();

/* ---------- Gilded Hoarder (Greed) ---------- */
(function () {
  var BX = 296, BY = 654, U = [[204, -30, "e"], [246, -22, "#3f8fe0"], [176, 18, "e"], [222, 24, "#3f8fe0"]], KO = [0, 0, 0.42, 0.86], PILE = [58, 8];
  var heap = function (c, x, y, w, h, u) { bheap(c, x, y, w, h, u); };
  var fly = function (c, t, T, d, a, b, h, r) { var u = KIT.seg(t, T, T + d), i, q; if (u <= 0 || u >= 1) return; for (i = 5; i > 0; i--) { q = KIT.arcPos(Math.max(0, u - i * 0.035), a[0], a[1], b[0], b[1], h); c.globalAlpha = 0.4 * (1 - i / 6); eoval(c, q[0], q[1], r * (1 - i * 0.1), r * (1 - i * 0.1), "#ffe27a"); } c.globalAlpha = 1; q = KIT.arcPos(u, a[0], a[1], b[0], b[1], h); bcoin(c, q[0], q[1], r, u * 16); };
  ABIL.tribute = {
    g: "World bosses", b: "Gilded Hoarder: Tribute", n: "Two armies fight in the lair of the Gilded Hoarder. A coin jumps out of every unit that falls and flies onto its hoard, which keeps growing.", T: 2.8, hit: 1.5, box: ABL,
    cast: [["greed", "o", "b"]].concat(U.map(function (u) { return ["foot", u[2], "s"]; })),
    at: function (t) {
      var a = abump(t, 0.5, 0.72, 1.9, 2.3), c = abump(t, 1.34, 1.42, 1.5, 1.68) + abump(t, 1.78, 1.86, 1.94, 2.14), l = Math.sin(t * 24) * abump(t, 1.96, 2.06, 2.3, 2.6);
      return [abf(BX, BY, 1, { sx: 1 + 0.04 * c, sy: 1 - 0.05 * c + 0.02 * l, y: 2.4 * l, k: { "k-head": [5 * a + 3 * l, 0, -8, 3 * a, -4 * a], "k-mth": [0, 0, -16, 0, 2 * a, 1 + 0.5 * a, 1 / (1 + 0.5 * a)], "k-ar": [-52 * a + 26 * c, 28, 6, 4 * a, -6 * a], "k-al": [-10 * a, -28, 6], "k-wr": [-18 * a + 14 * c, 26, -6], "k-wl": [-18 * a + 14 * c, 26, -6], "k-cr": [0, 0, -42, 0, -6 * c] } }, { r: 0 })]
        .concat(U.map(function (u, i) { var f = i % 2 ? -1 : 1, X = BX + u[0], Y = BY + u[1], v = KO[i] ? t - KO[i] : -1; if (v > 0) return abf(X, Y, f, abfall(v), { r: 1 - KIT.seg(v, 0.7, 1.1) }); var T = i === 3 ? 0.42 : i === 0 ? 0.86 : 9, s = abump(t, T - 0.2, T - 0.02, T + 0.06, T + 0.3); return abf(X, Y, f, { x: 14 * s, r: 9 * s, k: { "k-spear": [80 * s, 28, 6, 12 * s, 0] } }); }));
    },
    bk: function (c, t) { heap(c, BX + PILE[0] - 4, BY + 6, 40, 25, 0.5 + 0.2 * KIT.ez(KIT.seg(t, 1.36, 1.56)) + 0.2 * KIT.ez(KIT.seg(t, 1.8, 2))); },
    fx: function (c, t) { [[2, 0.42], [3, 0.86]].forEach(function (q, i) { var x = BX + U[q[0]][0], y = BY + U[q[0]][1], T = q[1], hop = KIT.seg(t, T + 0.2, T + 0.5), e = [BX + PILE[0], BY - 12 - 5 * i]; KIT.spark(c, t, T, x, y - 26, 10, "#fff"); KIT.flash(c, t, T, x, y - 26, 28, "#fff", 0.16); if (hop > 0 && hop < 1) { KIT.flash(c, 0.35, 0, x, y - 66 * KIT.ez(hop), 24, "#ffe27a", 0.7); bcoin(c, x, y - 12 - 54 * KIT.ez(hop), 9, hop * 13); } fly(c, t, T + 0.5, 0.44, [x, y - 66], e, 46, 9); KIT.burst(c, t, T + 0.94, e[0], e[1], ["#ffe27a", "#fff", "#ffc93c"], 12, 50, 0.45, 3.8); KIT.flash(c, t, T + 0.94, e[0], e[1], 36, "#fff3b8", 0.24); abnum(c, t, T + 0.3, x, y - 74, "-1g"); }); },
  };
  var X0 = 278, Y0 = 662, V = [[148, -66, "e"], [186, -46, "e"], [150, -4, "#3f8fe0"], [196, 4, "#3f8fe0"], [232, -24, "#e8b93f"], [170, 48, "e"], [218, 52, "#e8b93f"]], UP = 0.62, PULL = 1.5;
  V[4][2] = V[6][2] = "#9a5fe0";
  ABIL.tithe = {
    g: "World bosses", b: "Gilded Hoarder: Tithe", n: "Golden chains break out of the ground and wind round every unit in the lair, whoever it belongs to. The Gilded Hoarder pulls once, and a coin flies out of each of them.", T: 3.8, hit: 1.6, box: ABM,
    cast: [["greed", "o", "w", { shape: "tre" }]].concat(V.map(function (u) { return ["foot", u[2], "s"]; })),
    at: function (t) {
      var a = abump(t, 0.1, 0.42, 1.2, 1.4), p = abump(t, PULL - 0.14, PULL + 0.04, 1.8, 2.2), l = Math.sin(t * 22) * abump(t, 2.3, 2.5, 3.1, 3.5), o = abump(t, 2.2, 2.44, 3.1, 3.5), b = abump(t, 1.24, 1.36, 1.4, PULL);
      return [abf(X0, Y0, 1, { x: 7 * b - 9 * p, r: 4 * b - 7 * p, sy: 1 - 0.04 * p + 0.025 * l, y: 3 * l, k: { "k-ar": [-66 * a - 40 * b + 28 * p, 28, 6, 6 * b - 5 * p, -5 * a], "k-al": [-24 * a + 20 * p, -28, 6], "k-head": [6 * b - 9 * p - 5 * o + 2 * l, 0, -8], "k-mth": [0, 0, -16, 0, 4 * o, 1 + 0.8 * o, 1 / (1 + 0.8 * o)], "k-wr": [-24 * a - 14 * o, 26, -6], "k-wl": [-24 * a - 14 * o, 26, -6], "k-cr": [4 * l, 0, -42, 0, -5 * o] } }, { r: 0 })]
        .concat(V.map(function (u, i) { var h = abump(t, UP + 0.24 + i * 0.03, UP + 0.4 + i * 0.03, PULL + 0.2, PULL + 0.6), v = t - PULL, k = v > 0 ? akf(v, [0, 0, 0.1, 1, 0.5, 0]) : 0; return abf(X0 + u[0], Y0 + u[1], -1, { x: 15 * k + Math.sin(t * 40 + i * 2) * 1.4 * h * (v < 0 ? 1 : 0), y: -13 * abump(v, 0, 0.1, 0.13, 0.34), r: 13 * k - 4 * h, k: { "k-spear": [-22 * h, 28, 6], "k-shield": [12 * h, -20, 11] } }); }));
    },
    bk: function (c, t) { heap(c, X0 + 62, Y0 + 12, 58, 40, 0.42 + 0.5 * KIT.ez(KIT.seg(t, 2.02, 2.7))); },
    fx: function (c, t) {
      var F = this.at(t), B = F[0], q = abp(B, AZ.w, "k-ar", 44, 4), pull = KIT.seg(t, PULL - 0.1, PULL + 0.05), a = 1 - KIT.seg(t, 1.86, 2.06), z = 0.72;
      V.forEach(function (u, i) {
        var x = X0 + u[0], y = Y0 + u[1], T = UP + i * 0.03, g = KIT.ez(KIT.seg(t, T, T + 0.3)), M = F[1 + i], cx = M.x - (M.P.x || 0) * AZ.s, cy = M.y + (M.P.y || 0) * AZ.s - 22, r = KIT.ez(KIT.seg(t, 0.92 + i * 0.02, 1.26 + i * 0.02)), j;
        cdust(c, t, T, x - 18, y + 4, 5, 18, 0.36);
        /* out of the ground, round the unit, and along the ground to its hand */
        if (a > 0) { if (g > 0) { abchain(c, [[x - 24, y + 5], [x - 25, y - 12 * g], [cx - 14, cy + 2]], g, z, a); if (g > 0.7) for (j = 0; j < 2; j++) abchain(c, [[-15, 1], [-9, 5], [0, 7], [9, 5], [15, 1]].map(function (k) { return [cx + k[0], cy + k[1] + j * 9 - 3]; }), KIT.seg(g, 0.7, 1), z * 0.9, a); }
          if (r > 0) { var A = [x - 24, y + 5], sag = 26 * (1 - pull); abchain(c, bcurve(A, [(A[0] + q[0]) / 2, (A[1] + q[1]) / 2 + sag], q, 8), r, z, a); } }
        if (t > 1.86) { c.save(); c.translate(x, y - 20); bbits(c, t, 1.87, 0, 0, 4, 34, 0.42, function () { eoval(c, 0, 0, 4.4, 2.8, BA.o, 4); eoval(c, 0, 0, 4.4, 2.8, "#ffd24a", 2); }); c.restore(); }
        KIT.flash(c, t, PULL, x, y - 26, 34, "#fff3b8", 0.24); KIT.burst(c, t, PULL, x, y - 26, ["#ffe27a", "#fff"], 8, 38, 0.4, 3.4);
        var h = KIT.seg(t, PULL, PULL + 0.34), up = y - 26 - 46 * KIT.ez(h), t2 = PULL + 0.34 + i * 0.05; if (t > PULL && t <= t2) bcoin(c, x, up, 9.4, t * 14 + i); fly(c, t, t2, 0.42, [x, y - 72], [X0 + 62 + (i - 3) * 5, Y0 - 16], 44, 9.4); KIT.burst(c, t, t2 + 0.42, X0 + 62 + (i - 3) * 5, Y0 - 18, ["#ffe27a", "#fff", "#ffc93c"], 7, 44, 0.4, 3.6); abnum(c, t, PULL + 0.12, x + 4, y - 74, "-1g");
      });
      KIT.flash(c, t, 2.66, X0 + 62, Y0 - 16, 70, "#fff3b8", 0.4); KIT.ring(c, t, 2.66, X0 + 62, Y0, 80, "#ffd24a", 0.5, 5);
      for (var i = 0; i < 7; i++) { var s = abump(t, 2.5 + i * 0.09, 2.6 + i * 0.09, 2.7 + i * 0.09, 2.95 + i * 0.08); if (s > 0) estar(c, X0 + 24 + 78 * bgold(i), Y0 - 6 - 40 * bgold(i, 1), 9 * s, "#fff"); }
    },
  };
})();
