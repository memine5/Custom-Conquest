/* ===== Attacks of the detailed units and the Storm surge (for review, not in the game yet) =====
   Everything is worked out from one number, the time t in seconds, so any moment can be drawn on its own.
   The figures are SVG; their parts (classes k-* in unit-art.js) are turned with the transform attribute.
   Dice hits, fire, sparks, wind and water are drawn on a canvas on top, with the drawing helpers of the game's own battle
   window (KIT: burst, ring, flash, orb, trail, slash, rock from 913-bash-fx.js).
   ATK[id] = {n: what it does, hit: when it lands, at(t) = pose, fx(c, t, S) = effects}; DEFN[id] = {n, at(u, S)} = block or dodge
   (u = 0 to 1 to 0). A pose is {x, y, r, sx, sy, o, k: {part: [turn, pivot x, pivot y, move x, move y, scale]}}.
   In the scene the attacker stands left and looks right, the target is mirrored. */
var ARW = 360, ARH = 180, ARG = 152, ARA = 72, ART = 274, ARF = 1;
/* values over time: [time, value, time, value ...], soft in between */
function akf(t, a) {
  if (t <= a[0]) return a[1];
  for (var i = 2; i < a.length; i += 2) if (t < a[i]) return a[i - 1] + (a[i + 1] - a[i - 1]) * KIT.ez((t - a[i - 2]) / (a[i] - a[i - 2]));
  return a[a.length - 1];
}
/* 0 to 1 and back to 0 */
function abump(t, a, b, c, d) {
  return akf(t, [a, 0, b, 1, c, 1, d, 0]);
}
function apuff(c, t, t0, x, y, n, r, col, dur) {
  var u = (t - t0) / dur;
  if (u <= 0 || u >= 1) return;
  c.fillStyle = col;
  for (var i = 0; i < n; i++) {
    var a = (i / n) * 6.283 + KIT.rnd(i) * 0.8, d = r * (0.35 + KIT.rnd(i + 9)) * Math.sqrt(u);
    c.globalAlpha = (1 - u) * 0.75;
    c.beginPath();
    c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6 - u * 8, r * (0.22 + 0.3 * u), 0, 6.283);
    c.fill();
  }
  c.globalAlpha = 1;
}
/* a jagged bolt of lightning, no blur (light on phones) */
function abolt(c, x0, y0, x1, y1, seed, w, col) {
  var p = [[x0, y0]], n = 8, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
  for (var i = 1; i < n; i++) {
    var o = (KIT.rnd(seed + i * 3) - 0.5) * L * 0.16;
    p.push([x0 + (dx * i) / n - (dy / L) * o, y0 + (dy * i) / n + (dx / L) * o]);
  }
  p.push([x1, y1]);
  c.globalAlpha = 0.35;
  KIT.trail(c, p, col || "#8fd0ff", w * 3.4);
  c.globalAlpha = 1;
  KIT.trail(c, p, col || "#8fd0ff", w * 1.7);
  KIT.trail(c, p, "#fff", w * 0.8);
  var m = p[4];
  KIT.trail(c, [m, [m[0] + dy * 0.09 + 6, m[1] + L * 0.1], [m[0] + dy * 0.13 + 2, m[1] + L * 0.2]], "#e6f6ff", w * 0.7);
}
/* where a point of the figure is in the scene, with the pose applied */
function apt(P, part, x, y) {
  var k = part && P.k && P.k[part], R = function (a, px, py) {
    var c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180), dx = x - px, dy = y - py;
    x = px + dx * c - dy * s;
    y = py + dx * s + dy * c;
  };
  if (k) {
    R(k[0] || 0, k[1] || 0, k[2] || 0);
    x += k[3] || 0;
    y += k[4] || 0;
  }
  R(P.r || 0, 0, 42);
  return [ARA + (P.x || 0) + x * ARF, ARG + (P.y || 0) + (y - 42) * ARF];
}
var ATK = {
  foot: {
    n: "charges, levels its spear and thrusts", hit: 1.05,
    at: function (t) {
      var run = t > 0.2 && t < 0.85 ? 1 : t > 1.45 && t < 2.1 ? -1 : 0, s = Math.sin(t * 20) * run;
      return {
        x: akf(t, [0.2, 0, 0.85, 72, 0.95, 66, 1.05, 90, 1.45, 84, 2.1, 0]), y: -Math.abs(s) * 5, r: akf(t, [0.2, 0, 0.4, 6, 0.95, -4, 1.05, 9, 1.45, 0]),
        k: { "k-ll": [s * 30, -7, 24], "k-lr": [-s * 30, 8, 24], "k-arm": [0, 0, 0, akf(t, [0.85, 0, 0.95, -4, 1.05, 3, 1.4, 0]), 0], "k-spear": [akf(t, [0.3, 0, 0.75, 84, 1.5, 84, 1.95, 0]), 28, 6, akf(t, [0.85, 0, 0.95, -8, 1.05, 12, 1.4, 0])] },
      };
    },
    fx: function (c, t, S) {
      apuff(c, t, 0.3, ARA + 6, ARG, 5, 14, "#cdbfa4", 0.5);
      KIT.slash(c, t, 1.0, S.x - 14, S.y + 10, "#fff", 0, 56, 0.25);
      KIT.spark(c, t, 1.05, S.x - 6, S.y + 8, 9);
    },
  },
  fighter: {
    n: "rears up, gallops in and rams its lance home", hit: 1.1,
    at: function (t) {
      var g = t > 0.55 && t < 1.2 ? 1 : t > 1.6 && t < 2.3 ? -0.7 : 0, s = Math.sin(t * 24), rear = abump(t, 0.1, 0.35, 0.45, 0.6);
      return {
        x: akf(t, [0.35, 0, 0.55, -8, 1.1, 122, 1.25, 132, 1.6, 124, 2.3, 0]), y: -Math.abs(s * g) * 8, r: -16 * rear + s * g * 4 + akf(t, [1.1, 0, 1.2, -7, 1.6, 0]),
        k: {
          "k-l1": [s * 32 * g, -26, 12], "k-l3": [s * 26 * g + 6 * g, -18, 14], "k-l2": [-s * 30 * g - 45 * rear, 12, 12], "k-l4": [-s * 34 * g - 55 * rear, 20, 10],
          "k-lance": [akf(t, [0.3, 0, 0.75, 85, 1.6, 85, 2.1, 0]), -26, -10, akf(t, [0.3, 0, 0.75, 34, 1, 32, 1.1, 46, 1.6, 34, 2.1, 0]), akf(t, [0.3, 0, 0.75, 4, 1.6, 4, 2.1, 0])],
          "k-arm": [akf(t, [0.3, 0, 0.75, -105, 1.6, -105, 2.1, 0]), -14, -18],
        },
      };
    },
    fx: function (c, t, S) {
      for (var i = 0; i < 5; i++) apuff(c, t, 0.6 + i * 0.1, ARA - 16 + i * 24, ARG, 4, 13, "#cdbfa4", 0.45);
      KIT.slash(c, t, 1.04, S.x - 6, S.y - 2, "#fff", 0.25, 78, 0.3);
      KIT.spark(c, t, 1.1, S.x - 4, S.y, 12);
      KIT.ring(c, t, 1.1, S.x, ARG, 38, "#cdbfa4", 0.45, 3);
    },
  },
  wizard: {
    n: "gathers fire in its staff and hurls it", hit: 1.4,
    at: function (t) {
      return { y: -abump(t, 0.3, 0.7, 0.85, 1.1) * 5, r: akf(t, [0.2, 0, 0.7, -5, 0.95, 7, 1.5, 0]), k: { "k-staff": [akf(t, [0.2, 0, 0.7, -20, 0.95, 34, 1.4, 34, 1.9, 0]), 13, 0], "k-hand": [akf(t, [0.2, 0, 0.7, 62, 1.0, 70, 1.6, 0]), -13, 0] } };
    },
    fx: function (c, t, S) {
      var q = apt(this.at(Math.min(t, 0.95)), "k-staff", 30, -45), g = KIT.seg(t, 0.2, 0.9), i;
      if (t < 0.95 && g > 0) {
        for (i = 0; i < 8; i++) {
          var a = i * 0.785 + t * 7, d = 30 * (1 - ((t * 1.7 + i / 8) % 1));
          c.fillStyle = i % 2 ? "#ffc23a" : "#ff7a1a";
          c.beginPath();
          c.arc(q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d, 2.2, 0, 6.283);
          c.fill();
        }
        KIT.orb(c, q[0], q[1], 3 + g * 8, "#ff8a1e");
      }
      var u = KIT.seg(t, 0.95, 1.4);
      if (u > 0 && u < 1) {
        var ps = [];
        for (i = 7; i >= 0; i--) ps.push(KIT.arcPos(Math.max(0, u - i * 0.035), q[0], q[1], S.x, S.y, 16));
        c.globalAlpha = 0.45;
        KIT.trail(c, ps, "#ff4a1a", 15);
        c.globalAlpha = 0.8;
        KIT.trail(c, ps.slice(3), "#ff9a2e", 8);
        c.globalAlpha = 1;
        KIT.orb(c, ps[7][0], ps[7][1], 10, "#ff8a1e");
      }
      KIT.flash(c, t, 1.4, S.x, S.y, S.miss ? 34 : 60, "#ffb347", 0.4);
      KIT.burst(c, t, 1.4, S.x, S.y, ["#ff7a1a", "#ffc23a", "#ff4a1a"], S.miss ? 9 : 20, 62, 0.65, 5);
      if (!S.miss) KIT.ring(c, t, 1.4, S.x, ARG, 48, "#ffb347", 0.5);
    },
  },
  rogue: {
    n: "vanishes in smoke, drops in and cuts twice", hit: 1.1,
    at: function (t) {
      var j = t > 0.45 && t < 1.75;
      return {
        x: j ? akf(t, [0.7, 138, 1.0, 150, 1.3, 150, 1.5, 140]) : 0, y: j ? akf(t, [0.7, -46, 1.0, 0]) : akf(t, [0.1, 0, 0.35, 3]), r: j ? akf(t, [0.7, -14, 1.0, 10, 1.3, 4]) : 0,
        sy: akf(t, [0.1, 1, 0.35, 0.86, 0.45, 0.8, 0.7, 1]), o: j ? akf(t, [0.62, 0, 0.76, 1, 1.6, 1, 1.75, 0]) : akf(t, [0.32, 1, 0.45, 0, 1.78, 0, 1.95, 1]),
        k: { "k-dr": [akf(t, [0.7, 0, 0.8, -70, 0.95, -70, 1.06, 62, 1.5, 0]), 15, -2], "k-dl": [akf(t, [0.7, 0, 0.9, 20, 1.06, 10, 1.2, 128, 1.32, 118, 1.55, 0]), -15, -2] },
      };
    },
    fx: function (c, t, S) {
      apuff(c, t, 0.3, ARA, ARG - 40, 11, 34, "#6d7284", 0.6);
      apuff(c, t, 0.64, ART - 62, ARG - 82, 9, 26, "#6d7284", 0.5);
      apuff(c, t, 1.62, ART - 62, ARG - 38, 10, 30, "#6d7284", 0.55);
      apuff(c, t, 1.82, ARA, ARG - 38, 9, 28, "#6d7284", 0.5);
      KIT.slash(c, t, 1.02, S.x - 4, S.y, "#e8eefc", 0.8, 70, 0.3);
      KIT.slash(c, t, 1.17, S.x - 2, S.y + 4, "#c8a8ff", 2.35, 70, 0.3);
      KIT.spark(c, t, 1.1, S.x - 4, S.y, 8, "#e8eefc");
      KIT.spark(c, t, 1.22, S.x - 4, S.y, 8, "#d9c6ff");
    },
  },
  priest: {
    n: "lifts its sun staff and calls down a beam of light", hit: 1.25,
    at: function (t) {
      var up = abump(t, 0.2, 0.7, 1.6, 2.1);
      return { y: -4 * up, k: { "k-staff": [0, 0, 0, 0, -12 * up], "k-sun": [t > 0.3 && t < 2 ? (t - 0.3) * 160 * (1 - KIT.seg(t, 1.6, 2)) : 0, 31, -39, 0, 0, 1 + 0.4 * up], "k-hand": [34 * up, -14, -1, 0, -4 * up] } };
    },
    fx: function (c, t, S) {
      var q = apt(this.at(t), "k-staff", 31, -39), g = abump(t, 0.4, 0.8, 1.5, 2), w = abump(t, 1.19, 1.27, 1.6, 1.95), i, top = S.miss ? S.y : ARG + 4;
      if (g > 0) KIT.flash(c, 0.35, 0, q[0], q[1], 34 * g, "#ffe07a", 1);
      if (t > 0.7 && t < 1.2) {
        var u = KIT.seg(t, 0.7, 1.15), p = KIT.arcPos(u, q[0], q[1] - 8, S.x, 6, 30);
        KIT.orb(c, p[0], p[1], 5, "#ffe07a");
      }
      if (w > 0) {
        var W = 26 * w, G = c.createLinearGradient(S.x - W, 0, S.x + W, 0);
        G.addColorStop(0, "rgba(255,224,122,0)");
        G.addColorStop(0.3, "rgba(255,224,122,.75)");
        G.addColorStop(0.5, "rgba(255,255,240,.95)");
        G.addColorStop(0.7, "rgba(255,224,122,.75)");
        G.addColorStop(1, "rgba(255,224,122,0)");
        c.fillStyle = G;
        c.fillRect(S.x - W, 0, W * 2, top);
        c.fillStyle = "#fff6d0";
        for (i = 0; i < 9; i++) {
          c.globalAlpha = w;
          c.beginPath();
          c.arc(S.x + (KIT.rnd(i) - 0.5) * 40, top - (((t * 1.4 + i / 9) % 1) * top), 1.8, 0, 6.283);
          c.fill();
        }
        c.globalAlpha = 1;
      }
      KIT.burst(c, t, 1.25, S.x, S.y, ["#fff6d0", "#ffe9a8", "#fff"], S.miss ? 8 : 16, 52, 0.6, 4);
      if (!S.miss) KIT.ring(c, t, 1.25, S.x, ARG, 46, "#ffe07a", 0.6);
    },
  },
  warship: {
    n: "runs out its bow gun and fires three times", hit: 1.35, sea: 1,
    at: function (t) {
      var k = 0, i;
      for (i = 0; i < 3; i++) k += abump(t, 0.8 + i * 0.22, 0.85 + i * 0.22, 0.87 + i * 0.22, 1.02 + i * 0.22);
      return { x: -7 * k, y: Math.sin(t * 5) * 1.6 * abump(t, 0, 0.3, 2, 2.5), r: -5 * k + Math.sin(t * 4) * 1.5 * abump(t, 0, 0.3, 2, 2.5), k: { "k-gun": [0, 0, 0, akf(t, [0.2, -24, 0.65, 0, 1.6, 0, 2.1, -24]) - 12 * k, 0] } };
    },
    fx: function (c, t, S) {
      for (var i = 0; i < 3; i++) {
        var t0 = 0.8 + i * 0.22, t1 = 1.35 + i * 0.2, x0 = ARA + 68 * ARF, y0 = ARG - 23 * ARF, u = KIT.seg(t, t0, t1), ty = S.y + (S.miss ? 26 : [0, 16, -12][i]), tx = S.x + (S.miss ? [-10, 26, 60][i] : 0);
        KIT.flash(c, t, t0, x0 + 6, y0, 24, "#ffd27a", 0.16);
        apuff(c, t, t0, x0 + 12, y0 - 2, 6, 17, "#d8dbe0", 0.75);
        if (u > 0 && u < 1) {
          var p = KIT.arcPos(u, x0, y0, tx, ty, 34);
          c.fillStyle = "#1d1f24";
          c.beginPath();
          c.arc(p[0], p[1], 5.4, 0, 6.283);
          c.fill();
          c.fillStyle = "#7b828c";
          c.beginPath();
          c.arc(p[0] - 1.6, p[1] - 1.8, 1.6, 0, 6.283);
          c.fill();
        }
        KIT.burst(c, t, t1, tx, ty, S.miss ? ["#e2fbff", "#9fd4f5"] : ["#ffc23a", "#c9b08a", "#6b4a32"], 9, 44, 0.5, 3.6);
        if (!S.miss) KIT.flash(c, t, t1, tx, ty, 34, "#ffcf7a", 0.25);
      }
    },
  },
  monster: {
    n: "stomps up, lifts its club and smashes it down", hit: 1.2,
    at: function (t) {
      var run = t > 0.15 && t < 0.8 ? 1 : t > 1.7 && t < 2.5 ? -1 : 0, s = Math.sin(t * 15) * run;
      return {
        x: akf(t, [0.15, 0, 0.8, 104, 1.05, 100, 1.2, 126, 1.7, 122, 2.5, 0]), y: -Math.abs(s) * 6 - 20 * abump(t, 0.85, 1.05, 1.08, 1.2), r: s * 4 + akf(t, [0.75, 0, 1.03, -12, 1.2, 12, 1.6, 8, 1.9, 0]),
        k: { "k-ll": [s * 22, -11, 24], "k-lr": [-s * 22, 12, 24], "k-club": [akf(t, [0.6, 0, 1.0, -72, 1.08, -76, 1.2, 40, 1.32, 62, 1.65, 58, 2.1, 0]), 23, -3], "k-fist": [akf(t, [0.6, 0, 1.0, 50, 1.2, -10, 1.9, 0]), -23, -3] },
      };
    },
    fx: function (c, t, S) {
      apuff(c, t, 0.35, ARA + 18, ARG, 5, 15, "#cdbfa4", 0.45);
      apuff(c, t, 0.7, ARA + 80, ARG, 5, 15, "#cdbfa4", 0.45);
      KIT.flash(c, t, 1.2, S.x, S.y - 8, 44, "#ffe0b0", 0.25);
      KIT.burst(c, t, 1.2, S.x, S.miss ? S.y : ARG - 6, ["#bdb7a6", "#8d8674", "#6a6558"], 16, 58, 0.6, 4.4);
      KIT.ring(c, t, 1.2, S.miss ? S.x : ART, ARG, 58, "#d9cdb2", 0.5, 4);
      var u = KIT.seg(t, 1.2, 2);
      if (u > 0 && u < 1 && !S.miss) {
        c.globalAlpha = 1 - u;
        for (var i = 0; i < 5; i++) {
          var a = 0.25 + i * 0.66, L = 40 * Math.min(1, u * 6), cx = ART + Math.cos(a) * L * 0.5 + (i % 2 ? 4 : -4), cy = ARG + Math.sin(a) * L * 0.18;
          KIT.trail(c, [[ART, ARG], [cx, cy], [ART + Math.cos(a) * L, ARG + Math.sin(a) * L * 0.34]], "#1d1512", 2.6);
        }
        c.globalAlpha = 1;
      }
    },
  },
  siege: {
    n: "slings a boulder in a high arc", hit: 1.55,
    at: function (t) {
      var a = akf(t, [0.2, 0, 0.6, -7, 0.72, -7, 0.88, 64, 0.96, 57, 1.05, 61, 1.5, 61, 2.3, 0]), x = akf(t, [0.6, 0, 0.88, 6, 1.05, -12, 1.5, -12, 2.2, 0]);
      return { x: x, y: -abump(t, 0.8, 0.9, 0.91, 1.02) * 7, r: abump(t, 0.76, 0.9, 0.92, 1.1) * 5, k: { "k-arm": [a, 28, 12], "k-rock": [0, 0, 0, 0, 0, t > 0.86 && t < 2.2 ? 0.001 : KIT.ez(KIT.seg(t, 2.2, 2.5)) || 1], "k-wheel": [x * 6, 0, 0] } };
    },
    fx: function (c, t, S) {
      var q = apt(this.at(0.86), "k-arm", -36, -40), u = KIT.seg(t, 0.86, 1.55), ty = S.miss ? S.y + 24 : S.y - 4;
      apuff(c, t, 0.9, ARA - 4, ARG, 7, 20, "#cdbfa4", 0.6);
      if (u > 0 && u < 1) {
        var p = KIT.arcPos(u, q[0], q[1], S.x, ty, 44);
        c.globalAlpha = 0.22 * u;
        c.fillStyle = "#000";
        c.beginPath();
        c.ellipse(p[0], ARG + 2, 14, 4, 0, 0, 6.283);
        c.fill();
        c.globalAlpha = 1;
        KIT.rock(c, p[0], p[1], 12, u * 8);
      }
      if (t > 1.55) {
        var v = t - 1.55, i;
        if (v < 0.7) for (i = 0; i < 7; i++) {
          var a = -2.7 + i * 0.4, d = 78 * v;
          c.globalAlpha = 1 - v / 0.7;
          KIT.rock(c, S.x + Math.cos(a) * d, ty + Math.sin(a) * d + v * v * 190, 4.6 - (i % 3), v * 12 + i);
        }
        c.globalAlpha = 1;
      }
      KIT.flash(c, t, 1.55, S.x, ty, 46, "#ffe9c8", 0.22);
      apuff(c, t, 1.55, S.x, ARG - 8, 10, 32, "#a79f8c", 0.7);
      KIT.ring(c, t, 1.55, S.x, ARG, 54, "#cfc8b4", 0.5, 4);
    },
  },
  storm: {
    n: "swells up, throws its bolts and strikes twice with lightning", hit: 1.15,
    at: function (t) {
      var up = abump(t, 0.1, 0.7, 1.5, 2.1), j = t > 0.95 && t < 1.6 ? Math.sin(t * 60) * 1.4 : 0, b = t > 1.02 && t < 1.9 ? 0.001 : t >= 1.9 ? Math.max(0.001, KIT.ez(KIT.seg(t, 1.9, 2.3))) : 1;
      return {
        x: j + 10 * abump(t, 0.95, 1.1, 1.5, 1.9), y: -15 * up + Math.sin(t * 7) * 2 * up, r: 8 * abump(t, 0.95, 1.1, 1.5, 1.9), sx: 1 + 0.12 * up + Math.sin(t * 22) * 0.05 * up, sy: 1 + 0.06 * up,
        k: { "k-cloud": [Math.sin(t * 18) * 3 * up, 0, -20, 0, 0, 1 + 0.12 * up], "k-bl": [0, -39, 0, akf(t, [0.3, 0, 0.95, 22]), akf(t, [0.3, 0, 0.95, -62]), b], "k-br": [0, 40, 0, akf(t, [0.3, 0, 0.95, -12]), akf(t, [0.3, 0, 0.95, -62]), b] },
      };
    },
    fx: function (c, t, S) {
      var q = apt(this.at(t), "", 12, -56), i, a;
      if (t > 0.2 && t < 1.6) for (i = 0; i < 4; i++) {
        a = t * 9 + i * 1.57;
        c.globalAlpha = 0.6 * abump(t, 0.2, 0.6, 1.2, 1.6);
        c.strokeStyle = "#e6f6ff";
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(ARA, ARG - 28 - i * 16, 26 + i * 7, 6 + i, 0, a, a + 2);
        c.stroke();
      }
      c.globalAlpha = 1;
      if (t > 0.9 && t < 1.02) KIT.orb(c, q[0], q[1] - 6, 10, "#ffe04a");
      if (t > 1.02 && t < 1.28) abolt(c, q[0], q[1] - 6, S.x, S.y, Math.floor(t * 26), 3);
      if (t > 1.36 && t < 1.58) abolt(c, S.x - 24, 0, S.x, S.y, Math.floor(t * 26) + 40, 3.6);
      [1.15, 1.42].forEach(function (h) {
        KIT.flash(c, t, h, S.x, S.y, S.miss ? 36 : 56, "#bfe3ff", 0.35);
        KIT.burst(c, t, h, S.x, S.y, ["#bfe3ff", "#fff", "#ffe04a"], 11, 46, 0.45, 2.6);
      });
    },
  },
  dragon: {
    n: "beats its wings, rises and breathes fire", hit: 1.2,
    at: function (t) {
      var up = abump(t, 0.1, 0.7, 1.9, 2.5), f = Math.sin(t * 13) * up, b = abump(t, 0.95, 1.1, 1.75, 1.95);
      return {
        x: -10 * abump(t, 0.4, 0.85, 0.95, 1.15) + 8 * b, y: -16 * up + f * 3, r: akf(t, [0.4, 0, 0.88, -9, 1.1, 5, 1.8, 4, 2.3, 0]),
        k: { "k-wr": [f * 24, 13, -6], "k-wl": [-f * 24, -13, -6], "k-head": [akf(t, [0.4, 0, 0.9, -24, 1.08, 16, 1.8, 12, 2.2, 0]) + Math.sin(t * 9) * 3 * b, 0, 0], "k-jaw": [26 * b, -2, 6] },
      };
    },
    fx: function (c, t, S) {
      var P = this.at(t), q = apt(P, "k-head", 28, -34), u = KIT.seg(t, 0.98, 1.9), i;
      if (t > 0.5 && t < 0.98) KIT.orb(c, q[0], q[1] + 2, 1 + 6 * KIT.seg(t, 0.5, 0.98), "#ff8a1e");
      apuff(c, t, 0.25, ARA, ARG + 2, 8, 26, "#cdbfa4", 0.5);
      if (u > 0 && u < 1) {
        var reach = KIT.cl((t - 0.98) / 0.22), out = 1 - KIT.seg(t, 1.6, 1.9), dx = S.x - q[0], dy = S.y + 6 - q[1];
        for (i = 0; i < 46; i++) {
          var p = (t * 2.3 + KIT.rnd(i)) % 1;
          if (p > reach) continue;
          var sp = (KIT.rnd(i + 70) - 0.5) * 46 * p;
          c.globalAlpha = (1 - p * 0.55) * 0.85 * out;
          c.fillStyle = p < 0.25 ? "#fff0b0" : ["#ff4a1a", "#ff8a1e", "#ffc23a"][i % 3];
          c.beginPath();
          c.arc(q[0] + dx * p, q[1] + dy * p + sp, 2.5 + p * 11, 0, 6.283);
          c.fill();
        }
        c.globalAlpha = 1;
      }
      KIT.flash(c, t, 1.2, S.x, S.y, S.miss ? 34 : 62, "#ffb347", 0.6);
      KIT.burst(c, t, 1.25, S.x, S.y + 6, ["#ff7a1a", "#ffc23a", "#5a3020"], S.miss ? 8 : 18, 52, 0.8, 5);
    },
  },
};
function adome(c, u, t, x, col, fill) {
  if (u <= 0) return;
  c.globalAlpha = u * 0.9;
  c.fillStyle = fill;
  c.strokeStyle = col;
  c.lineWidth = 3;
  c.beginPath();
  c.ellipse(x, ARG - 42, 48 * (0.7 + 0.3 * u), 56 * (0.7 + 0.3 * u), 0, 0, 6.283);
  c.fill();
  c.stroke();
  c.lineWidth = 2;
  c.strokeStyle = "#fff";
  c.beginPath();
  c.ellipse(x, ARG - 42, 40, 47, 0, 3.4, 4.3);
  c.stroke();
  c.globalAlpha = 1;
}
/* what each unit does when the roll misses it; h = how far in front the attack is stopped */
var DEFN = {
  foot: { n: "catches it on its shield", at: function (u) { return { x: -4 * u, r: -4 * u, k: { "k-shield": [0, 0, 0, 44 * u, -6 * u, 1 + 0.25 * u] } }; } },
  fighter: { n: "rears up out of reach", at: function (u) { return { x: -20 * u, r: -20 * u, k: { "k-l2": [-45 * u, 12, 12], "k-l4": [-55 * u, 20, 10] } }; } },
  wizard: { n: "raises a shield of magic", at: function (u) { return { k: { "k-staff": [-8 * u, 13, 0, 0, -8 * u], "k-hand": [60 * u, -13, 0] } }; }, fx: function (c, u, t) { adome(c, u, t, ART, "#7de8ff", "rgba(90,200,255,.28)"); } },
  rogue: { n: "leaps back out of the way", at: function (u) { return { x: -38 * u, y: -26 * Math.sin(u * 3.1416), r: -10 * u }; }, fx: function (c, u, t, h) { apuff(c, t, h - 0.12, ART, ARG - 30, 8, 26, "#6d7284", 0.5); } },
  priest: { n: "is covered by holy light", at: function (u) { return { k: { "k-staff": [0, 0, 0, 0, -8 * u], "k-sun": [90 * u, 31, -39, 0, 0, 1 + 0.3 * u], "k-hand": [30 * u, -14, -1] } }; }, fx: function (c, u, t) { adome(c, u, t, ART, "#ffe07a", "rgba(255,224,122,.28)"); } },
  warship: { n: "rides away on a wave", at: function (u) { return { x: -26 * u, y: -14 * u, r: -11 * u }; }, fx: function (c, u, t, h) { KIT.burst(c, t, h, ART - 34, ARG, ["#e2fbff", "#9fd4f5"], 14, 52, 0.6, 4); } },
  monster: { n: "bats it aside with its club", at: function (u) { return { x: -6 * u, r: -5 * u, k: { "k-club": [22 * u, 23, -3, 4 * u, -4 * u], "k-fist": [20 * u, -23, -3] } }; } },
  siege: { n: "rolls back out of reach", at: function (u) { return { x: -34 * u, k: { "k-wheel": [-200 * u, 0, 0] } }; }, fx: function (c, u, t, h) { apuff(c, t, h - 0.2, ART + 10, ARG, 7, 18, "#cdbfa4", 0.5); } },
  storm: { n: "thins out and lets it blow through", at: function (u, t) { return { x: Math.sin(t * 40) * 3 * u, sx: 1 - 0.62 * u, sy: 1 + 0.14 * u, o: 1 - 0.45 * u }; } },
  dragon: { n: "folds its wings in front of itself", at: function (u) { return { x: -5 * u, r: -4 * u, k: { "k-wr": [64 * u, 13, -6, -4 * u, 6 * u], "k-head": [-16 * u, 0, 0] } }; } },
};
/* puts a pose on a figure: b = the group of the body */
function apose(b, P, base, flip) {
  P = P || {};
  b.setAttribute("transform", "translate(" + (base[0] + (flip ? -1 : 1) * (P.x || 0) * (base[3] || 1)).toFixed(1) + "," + (base[1] + (P.y || 0) * (base[3] || 1)).toFixed(1) + ") scale(" + ((flip ? -1 : 1) * base[2] * (P.sx || 1)).toFixed(3) + "," + (base[2] * (P.sy || 1)).toFixed(3) + ") rotate(" + (P.r || 0).toFixed(1) + ") translate(0,-42)");
  b.setAttribute("opacity", P.o === undefined ? 1 : P.o.toFixed(2));
  var ps = b.__k || (b.__k = [].slice.call(b.querySelectorAll('[class^="k-"]')).map(function (e) { return [e, e.getAttribute("class"), e.getAttribute("transform")]; }));
  ps.forEach(function (e) {
    var k = P.k && P.k[e[1]];
    if (!k) return e[2] ? e[0].setAttribute("transform", e[2]) : e[0].removeAttribute("transform");
    var s = k[5] === undefined ? 1 : k[5], x = k[1] || 0, y = k[2] || 0;
    e[0].setAttribute("transform", "translate(" + ((k[3] || 0) + x).toFixed(1) + "," + ((k[4] || 0) + y).toFixed(1) + ") rotate(" + (k[0] || 0).toFixed(1) + ") scale(" + s.toFixed(3) + ") translate(" + -x + "," + -y + ")");
  });
}
/* the target when the hit lands: knocked back and lit up; a deadly hit makes it fall. The Warship sinks, the Storm Elemental blows apart */
function ahurt(id, t, h, kill) {
  var v = t - h;
  if (v < 0) return {};
  if (!kill) return { x: -20 * akf(v, [0, 0, 0.09, 1, 0.5, 0]), r: -13 * akf(v, [0, 0, 0.1, 1, 0.5, 0]) };
  var f = KIT.ez(v / 0.5), o = 1 - KIT.seg(v, 0.75, 1.2);
  if (id === "warship") return { x: -8 * f, y: 34 * KIT.seg(v, 0.1, 1.2), r: -26 * f, o: o };
  if (id === "storm") return { y: 6 * f, sx: 1 + 0.9 * KIT.seg(v, 0, 0.8), sy: 1 - 0.7 * KIT.seg(v, 0.05, 0.8), o: 1 - KIT.seg(v, 0.3, 0.9) };
  return { x: 14 * f, r: -86 * f + (v > 0.5 ? 6 * abump(v, 0.5, 0.58, 0.6, 0.7) : 0), y: -4 * f, o: o };
}
/* One battle scene. svg = figures, cv = canvas on top; o = {a, d: units, ca, cd: colours, res: "hit" | "kill" | "miss"} */
function atkScene(svg, cv, o) {
  var ring = function (c, x) {
      return '<ellipse cx="' + x + '" cy="' + (ARG - 1) + '" rx="42" ry="8" fill="' + c + '" fill-opacity=".3" stroke="' + c + '" stroke-width="2.6"/>';
    }, art = function (id, c) { return unitArt(id, c); };
  svg.innerHTML = "<g>" + ring(o.ca, ARA) + "</g><g>" + ring(o.cd, ART) + "</g><g>" + art(o.d, o.cd) + '</g><g opacity="0">' + art(o.d, o.cd).replace(/fill="(?!none)[^"]*"/g, 'fill="#fff"').replace(/stroke="[^"]*"/g, 'stroke="#fff"') + "</g><g>" + art(o.a, o.ca) + "</g>";
  var g = svg.children, A = ATK[o.a], D = DEFN[o.d], c = cv.getContext("2d"), miss = o.res === "miss", S = { x: miss ? ART - 38 : ART, y: ARG - 40 + (o.a === "priest" && miss ? -58 : 0), miss: miss };
  /* the beam stops on a block, and hits the empty ground when the target steps away */
  if (miss && o.a === "priest") {
    var away = /^(fighter|rogue|warship|siege|storm)$/.test(o.d);
    S.x = ART - (away ? 26 : 0);
    if (away) S.y = ARG;
  }
  var draw = function (t) {
    var P = A.at(t), h = A.hit, u = miss ? abump(t, h - 0.3, h - 0.04, h + 0.3, h + 0.75) : 0, T = miss ? D.at(u, t) : ahurt(o.d, t, h, o.res === "kill");
    if (miss && P.x > 60) P.x -= 16 * abump(t, h - 0.4, h, h + 0.3, h + 0.7);
    apose(g[4], P, [ARA, ARG, ARF]);
    apose(g[2], T, [ART, ARG, ARF], 1);
    apose(g[3], T, [ART, ARG, ARF], 1);
    g[3].setAttribute("opacity", !miss && t > h && t < h + 0.14 ? 0.85 * (1 - (t - h) / 0.14) : 0);
    g[0].setAttribute("transform", "translate(" + (P.x || 0).toFixed(1) + ",0)");
    g[1].setAttribute("opacity", o.res === "kill" ? 1 - KIT.seg(t, h + 0.75, h + 1.2) : 1);
    var k = cv.width / ARW;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, ARW, ARH);
    c.lineCap = c.lineJoin = "round";
    if (miss && D.fx) D.fx(c, u, t, h);
    A.fx(c, t, S);
    c.globalAlpha = 1;
  };
  return { draw: draw, hit: A.hit, len: Math.max(2.7, A.hit + 1.35), rest: function () { draw(0); if (o.res === "kill") { [1, 2, 3].forEach(function (i) { g[i].setAttribute("opacity", 0); }); } } };
}
/* ----- Storm surge -----
   W = {box: part of the map, sea, from: [x, y] of the surging unit, own: its space, to: index of the space that is hit, enter: [x, y] the enemy
   comes from, at: [x, y] where it stops, sp: the spaces in range as outlines}. */
var SURGE_HIT = 2.05, SURGE_LEN = 4.1;
function sgPath(c, p) {
  c.beginPath();
  p.forEach(function (q, i) { i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); });
  c.closePath();
}
function sgMid(p) {
  var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  p.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
  return [(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2];
}
/* one wind line: a thin curl that runs along its way and fades at both ends */
function sgWind(c, x, y, a, L, u, w, al, curl) {
  if (u <= 0 || u >= 1) return;
  var n = 14, p = [], ca = Math.cos(a), sa = Math.sin(a), i;
  for (i = 0; i <= n; i++) {
    var s = u * 1.5 - 0.5 + (i / n) * 0.5, d = s * L, q = Math.sin(s * 7) * 5;
    if (curl && s > 0.72) { var z = (s - 0.72) * 12; d = 0.72 * L + Math.sin(z) * 9; q = Math.sin(5.04) * 5 - 9 + Math.cos(z) * 9; }
    p.push([x + ca * d - sa * q, y + sa * d + ca * q]);
  }
  c.globalAlpha = al * Math.sin(u * 3.1416) * 0.4;
  KIT.trail(c, p, "#123543", w + 2.6);
  c.globalAlpha = al * Math.sin(u * 3.1416);
  KIT.trail(c, p, "#f2fbff", w);
}
function surgeWeather(c, t, W, back) {
  var F = W.from, i;
  /* the unit gathers wind */
  var g = abump(t, 0.75, 1.1, 1.3, 1.6);
  if (back) {
    if (t > 1.4 && t < 3.7) {
      c.save();
      sgPath(c, W.sp[W.to]);
      c.clip();
      (W.sea ? sgSea : sgLand)(c, t, W, sgMid(W.sp[W.to]), F[0] > W.at[0] ? -1 : 1, 1);
      c.restore();
      c.globalAlpha = 1;
    }
    return;
  }
  if (g > 0) for (i = 0; i < 4; i++) {
    c.globalAlpha = g * 0.85;
    c.strokeStyle = "#f2fbff";
    c.lineWidth = 2.6;
    c.beginPath();
    c.ellipse(F[0], F[1] - 8 - i * 12, 26 + i * 8, 7 + i * 2, 0, t * 9 + i * 1.6, t * 9 + i * 1.6 + 2.2);
    c.stroke();
  }
  /* a light breeze runs outward over every space in range */
  W.sp.forEach(function (p, k) {
    var m = sgMid(p), a = Math.atan2(m[1] - F[1], m[0] - F[0]), hot = k === W.to, al = abump(t, 1.0, 1.35, 1.7, 2.1);
    if (t < 0.95 || t > (hot ? 3.7 : 2.4)) return;
    c.save();
    sgPath(c, p);
    c.clip();
    c.globalAlpha = al * 0.16;
    c.fillStyle = "#dff4ff";
    c.fill();
    for (i = 0; i < 5; i++) {
      var o = (KIT.rnd(i + k * 7) - 0.5) * 2, L = m[2] + m[3];
      sgWind(c, m[0] - Math.cos(a) * L * 0.62 - Math.sin(a) * o * m[3] * 0.8, m[1] - Math.sin(a) * L * 0.62 + Math.cos(a) * o * m[3] * 0.8, a, L * 1.2, KIT.seg(t, 1.0 + i * 0.1, 1.95 + i * 0.1), 2.6, 0.8, i % 2);
      var lu = KIT.seg(t, 1.05 + i * 0.09, 2.05 + i * 0.07);
      if (!W.sea && lu > 0 && lu < 1 && !hot) sgLeaf(c, m[0] + Math.cos(a) * (lu - 0.5) * L * 1.1 - Math.sin(a) * o * 24, m[1] + Math.sin(a) * (lu - 0.5) * L * 1.1 + Math.cos(a) * o * 24 + Math.sin(lu * 9) * 6, lu * 9 + i, Math.sin(lu * 3.14), i);
    }
    if (hot) (W.sea ? sgSea : sgLand)(c, t, W, m, F[0] > W.at[0] ? -1 : 1, 0);
    c.restore();
    c.globalAlpha = al * 0.85;
    c.strokeStyle = hot ? "#fff" : "#cfeeff";
    c.lineWidth = hot ? 4 : 2;
    sgPath(c, p);
    c.stroke();
    c.globalAlpha = 1;
  });
  /* lightning lands with the damage and again right after */
  [[0, 0.2, 5], [0.34, 0.14, 3.6]].forEach(function (q, k) {
    var h = SURGE_HIT + q[0];
    if (t > h - 0.05 && t < h + q[1]) abolt(c, W.at[0] + (k ? 34 : -26), Math.max(W.box[1] - 8, W.at[1] - 190), W.at[0], W.at[1] - 16, Math.floor(t * 22) + k * 30, q[2]);
    KIT.flash(c, t, h, W.at[0], W.at[1] - 14, k ? 46 : 74, "#d6efff", 0.35);
    KIT.burst(c, t, h, W.at[0], W.at[1] - 10, W.sea ? ["#e2fbff", "#9fd4f5", "#fff"] : ["#fff", "#ffe04a", "#bfe3ff"], k ? 8 : 16, 58, 0.55, 4);
  });
  c.globalAlpha = 1;
}
function sgLeaf(c, x, y, r, al, i) {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  c.globalAlpha = Math.max(0, al);
  c.fillStyle = ["#8fc46a", "#d99a3c", "#5f9e4e", "#c9713a"][i % 4];
  c.strokeStyle = "#1c2414";
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(-7, 0);
  c.quadraticCurveTo(0, -5.5, 7, 0);
  c.quadraticCurveTo(0, 5.5, -7, 0);
  c.fill();
  c.stroke();
  c.restore();
}
/* land: a whirl of gusts with leaves and dust; back = the part behind the figures */
function sgLand(c, t, W, m, s, back) {
  var al = abump(t, 1.5, 1.95, 2.8, 3.6), X = W.at[0], Y = W.at[1] - 6, i;
  if (al <= 0) return;
  if (back) {
    c.globalAlpha = al * 0.3;
    c.fillStyle = "#c9b58c";
    c.fillRect(m[0] - m[2], m[1] - m[3], m[2] * 2, m[3] * 2);
    for (i = 0; i < 12; i++) {
      c.globalAlpha = al * 0.4;
      c.fillStyle = i % 2 ? "#e9dcc0" : "#b39c70";
      var b = t * 4.6 + i * 0.55;
      c.beginPath();
      c.arc(X + Math.cos(b) * (20 + i * 4), Y + Math.sin(b) * (14 + i * 2.8), 9 + (i % 3) * 4, 0, 6.283);
      c.fill();
    }
  }
  /* each gust is half behind and half in front of the unit */
  for (i = 0; i < 8; i++) {
    var a = (t * (8.4 - i * 0.5) + i * 2.4) % 6.283, r = 22 + i * 7, hi = Y - 34 + i * 6, k;
    if (Math.sin(a + 0.8) < 0 !== !!back) continue;
    for (k = 0; k < 2; k++) {
      c.globalAlpha = al * (k ? 1 : 0.45);
      c.strokeStyle = k ? "#fff" : "#123543";
      c.lineWidth = (k ? 3.4 : 6.4) - i * 0.12;
      c.beginPath();
      c.ellipse(X, hi, r, r * 0.42, 0, a, a + 1.7);
      c.stroke();
    }
  }
  for (i = 0; i < 14; i++) {
    var q = (t * (5.4 - (i % 4) * 0.5) + i * 1.13) % 6.283, d = 26 + (i % 5) * 11;
    if (Math.sin(q) < 0 === !!back) sgLeaf(c, X + Math.cos(q) * d, Y - 12 + Math.sin(q) * d * 0.62 - 8 * Math.sin(t * 5 + i), q * 1.8, al, i);
  }
}
/* sea: rows of waves roll in from the storm; the rows below the ship are in front of it */
function sgSea(c, t, W, m, s, back) {
  var al = abump(t, 1.45, 1.9, 2.8, 3.6), Y = W.at[1], i, j, h = 30, y0 = m[1] - m[3], n = Math.ceil((m[3] * 2) / h) + 1, x0 = m[0] - s * (m[2] + 90);
  if (al <= 0) return;
  for (j = 0; j < n; j++) {
    var y = y0 + j * h + 16;
    if (y < Y - 4 !== !!back) continue;
    var st = 58, sh = ((t * 78 + j * 25) % st) * s, N = Math.ceil((m[2] * 2 + 180) / st), foam = [], x;
    c.beginPath();
    c.moveTo(x0, y + h * 2);
    for (i = 0; i < N; i++) {
      x = x0 + i * st * s + sh;
      var H = 15 + 6 * Math.sin(t * 5 + i * 1.7 + j);
      if (!i) c.lineTo(x, y + 6);
      c.quadraticCurveTo(x + 20 * s, y + 7, x + 30 * s, y - H);
      c.quadraticCurveTo(x + 47 * s, y - H - 6, x + 49 * s, y - H + 10);
      c.quadraticCurveTo(x + 38 * s, y - H + 7, x + 41 * s, y);
      c.quadraticCurveTo(x + 46 * s, y + 6, x + st * s, y + 6);
      foam.push([x, H, i]);
    }
    c.lineTo(x + st * s, y + h * 2);
    c.closePath();
    c.globalAlpha = al * (y > Y && y < Y + 34 ? 0.9 : 1);
    c.fillStyle = ["#1d6690", "#2478a6"][j % 2];
    c.fill();
    foam.forEach(function (q) {
      c.globalAlpha = al;
      c.strokeStyle = "#f0fdff";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(q[0] + 21 * s, y - q[1] * 0.35);
      c.quadraticCurveTo(q[0] + 26 * s, y - q[1] + 3, q[0] + 30 * s, y - q[1]);
      c.quadraticCurveTo(q[0] + 47 * s, y - q[1] - 6, q[0] + 49 * s, y - q[1] + 10);
      c.stroke();
      var u = (t * 1.6 + KIT.rnd(q[2] * 5 + j)) % 1;
      c.globalAlpha = al * (1 - u);
      c.fillStyle = "#f4feff";
      c.beginPath();
      c.arc(q[0] + (36 + u * 30) * s, y - q[1] - u * 16 + u * u * 18, 3 - u, 0, 6.283);
      c.fill();
    });
  }
  if (!back) for (i = 0; i < 7; i++) sgWind(c, m[0] - s * (m[2] + 10), y0 + 14 + i * 28, s > 0 ? 0 : Math.PI, m[2] * 2, (t * 1.2 + i * 0.37) % 1, 3, al * 0.9, i % 2);
}
/* the whole scene; svg shows the map part with the figures, cv the weather on top, cb the weather behind the figures */
function surgeScene(svg, cv, cb, W, o) {
  var ring = function (c) { return '<ellipse cy="-1" rx="30" ry="6.4" fill="' + c + '" fill-opacity=".35" stroke="#17121c" stroke-width="4"/><ellipse cy="-1" rx="30" ry="6.4" fill="none" stroke="' + c + '" stroke-width="2.2"/>'; };
  var id = W.sea ? "warship" : "foot", fz = W.sea ? 0.72 : 0.6;
  svg.innerHTML = "<g>" + ring(o.cs) + "</g><g>" + unitArt("storm", o.cs) + "</g><g>" + ring(o.ce) + "</g><g>" + unitArt(id, o.ce) + "</g>";
  var g = svg.children, on = [cb.getContext("2d"), cv.getContext("2d")];
  var draw = function (t) {
    var F = W.from, m = akf(t, [0.05, 0, 0.8, 1]), x = W.enter[0] + (W.at[0] - W.enter[0]) * m, y = W.enter[1] + (W.at[1] - W.enter[1]) * m, h = ahurt(id, t, SURGE_HIT, 0), run = m > 0 && m < 1 ? Math.sin(t * 22) : 0;
    /* the wind shakes it, the lightning throws it back */
    var sw = abump(t, 1.6, 2, 2.6, 3.3) * Math.sin(t * 13), P = { x: h.x, r: (h.r || 0) + sw * (W.sea ? 9 : 5), y: -Math.abs(run) * 5 + (W.sea ? sw * 4 : 0), k: { "k-ll": [run * 28, -7, 24], "k-lr": [-run * 28, 8, 24] } }, flip = W.at[0] > W.enter[0] ? 0 : 1;
    var q = ATK.storm.at(akf(t, [0.7, 0, 1.0, 0.68, 1.75, 0.94, 2.05, 1.12, 2.5, 1.5, 3.2, 2.3])), fl = W.at[0] < F[0];
    apose(g[1], q, [F[0], F[1], 0.62, 0.62], fl);
    g[0].setAttribute("transform", "translate(" + F[0] + "," + F[1] + ")");
    apose(g[3], P, [x, y, fz, fz], flip);
    g[2].setAttribute("transform", "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ")");
    if (cb.width !== cv.width) { cb.width = cv.width; cb.height = cv.height; }
    on.forEach(function (c, i) {
      var k = cv.width / W.box[2];
      c.setTransform(k, 0, 0, k, -W.box[0] * k, -W.box[1] * k);
      c.clearRect(W.box[0], W.box[1], W.box[2], W.box[3]);
      c.lineCap = c.lineJoin = "round";
      surgeWeather(c, t, W, !i);
    });
  };
  return { draw: draw, hit: SURGE_HIT, len: SURGE_LEN, rest: function () { draw(SURGE_LEN); } };
}
