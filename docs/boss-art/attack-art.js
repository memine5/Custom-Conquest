/* ===== Attacks of the detailed units and the Storm surge (for review, not in the game yet) =====
   Everything is worked out from one number, the time t in seconds, so any moment can be drawn on its own.
   The figures are SVG; their parts (classes k-* in unit-art.js) are turned with the transform attribute.
   Dice hits, fire, sparks, wind and water are drawn on a canvas on top, with the drawing helpers of the game's own battle
   window (KIT: burst, ring, flash, orb, trail, slash, rock from 913-bash-fx.js).
   ATK[id] = {n: what it does, hit: when it lands, at(t) = pose, fx(c, t, S) = effects}; DEFN[id] = {n, at(u, S)} = block or dodge
   (u = 0 to 1 to 0). A pose is {x, y, r, sx, sy, o, k: {part: [turn, pivot x, pivot y, move x, move y, scale,
   x-scale, see-through, y-scale]}}; "k-wheel:1" = the second part of that name. DIE[id] = {n, at(v), fx(c, v)} = how it dies, v = seconds after the hit.
   In the scene the attacker stands left and looks right, the target is mirrored. */
var ARW = 360, ARH = 180, ARG = 152, ARA = 72, ART = 274, ARF = 1;
/* size of the attacker in the scene that is being drawn (guardians: GSIZE in guard-art.js) */
var ARZ = 1;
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
  return [ARA + (P.x || 0) + x * ARF * ARZ, ARG + (P.y || 0) + (y - 42) * ARF * ARZ];
}
/* the round stone that lies in the arm of the Siege Engine (same drawing as k-rock in unit-art.js) */
var ASTONE = null;
function astone(c, x, y, r, rot) {
  ASTONE = ASTONE || new Path2D("M3-10.6A11 11 0 0 1 5 9.6A15 15 0 0 0 3-10.6Z");
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(r / 11, r / 11);
  c.beginPath();
  c.arc(0, 0, 11, 0, 6.283);
  c.fillStyle = "#9aa1a8";
  c.fill();
  c.fillStyle = "#6d747c";
  c.fill(ASTONE);
  c.lineWidth = 2.3;
  c.strokeStyle = BA.o;
  c.stroke();
  c.beginPath();
  c.moveTo(-6, -2);
  c.lineTo(-3, 2);
  c.lineWidth = 2;
  c.strokeStyle = "#d5dade";
  c.stroke();
  c.restore();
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
    n: "lifts its sun staff and calls down a beam of light", hit: 0.95,
    at: function (t) {
      var up = abump(t, 0.2, 0.7, 1.6, 2.1);
      return { y: -4 * up, k: { "k-staff": [0, 0, 0, 0, -12 * up], "k-sun": [t > 0.3 && t < 2 ? (t - 0.3) * 160 * (1 - KIT.seg(t, 1.6, 2)) : 0, 31, -39, 0, 0, 1 + 0.4 * up], "k-hand": [34 * up, -14, -1, 0, -4 * up] } };
    },
    fx: function (c, t, S) {
      var q = apt(this.at(t), "k-staff", 31, -39), g = abump(t, 0.4, 0.8, 1.5, 2), w = abump(t, 0.86, 0.97, 1.35, 1.7), i, top = S.miss ? S.y : ARG + 4;
      if (g > 0) KIT.flash(c, 0.35, 0, q[0], q[1], 34 * g, "#ffe07a", 1);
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
      KIT.burst(c, t, 0.95, S.x, S.y, ["#fff6d0", "#ffe9a8", "#fff"], S.miss ? 8 : 16, 52, 0.6, 4);
      if (!S.miss) KIT.ring(c, t, 0.95, S.x, ARG, 46, "#ffe07a", 0.6);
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
        astone(c, p[0], p[1], 11, 1.1 + u * 8);
      }
      if (t > 1.55) {
        var v = t - 1.55, i;
        if (v < 0.7) for (i = 0; i < 7; i++) {
          var a = -2.7 + i * 0.4, d = 78 * v;
          c.globalAlpha = 1 - v / 0.7;
          astone(c, S.x + Math.cos(a) * d, ty + Math.sin(a) * d + v * v * 190, 4.6 - (i % 3), v * 12 + i);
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
  var ps = b.__k, n = {};
  if (!ps)
    ps = b.__k = [].slice.call(b.querySelectorAll('[class^="k-"]')).map(function (e) {
      var c = e.getAttribute("class");
      n[c] = (n[c] || 0) + 1;
      return [e, n[c] > 1 ? c + ":" + (n[c] - 1) : c, e.getAttribute("transform"), c];
    });
  ps.forEach(function (e) {
    var k = P.k && (P.k[e[1]] || P.k[e[3]]);
    if (!k) {
      e[0].removeAttribute("opacity");
      return e[2] ? e[0].setAttribute("transform", e[2]) : e[0].removeAttribute("transform");
    }
    var z = k[5] === undefined ? 1 : k[5], x = k[1] || 0, y = k[2] || 0;
    e[0].setAttribute("transform", "translate(" + ((k[3] || 0) + x).toFixed(1) + "," + ((k[4] || 0) + y).toFixed(1) + ") rotate(" + (k[0] || 0).toFixed(1) + ") scale(" + (z * (k[6] || 1)).toFixed(3) + "," + (k[8] === undefined ? z : z * k[8]).toFixed(3) + ") translate(" + -x + "," + -y + ")");
    if (k[7] === undefined) e[0].removeAttribute("opacity");
    else e[0].setAttribute("opacity", k[7].toFixed(2));
  });
}
/* ----- how each unit dies: about one second. x runs towards the attacker in the pose, so minus = away ----- */
function afade(v, a, b) {
  return 1 - KIT.seg(v, a, b);
}
/* thrown up and landing: height over time, one small bounce */
function atoss(v, t0, dur, h) {
  var u = KIT.seg(v, t0, t0 + dur), w = KIT.seg(v, t0 + dur, t0 + dur * 1.45);
  return -h * 4 * u * (1 - u) - h * 0.7 * w * (1 - w);
}
var DIE = {
  foot: {
    n: "drops its spear and falls, and its helmet spins away",
    at: function (v) {
      var f = KIT.ez(v / 0.5), u = KIT.seg(v, 0.02, 0.62);
      return { x: 10 * f, r: -84 * f + 5 * abump(v, 0.5, 0.58, 0.6, 0.7), o: afade(v, 0.85, 1.15), k: { "k-ll": [30 * f, -7, 24], "k-lr": [-22 * f, 8, 24], "k-shield": [60 * f, -20, 11, 0, 6 * f], "k-spear": [-14 * f, 28, 6, 4 * f, 0], "k-helm": [-420 * u, 0, -30, -18 * u, 26 * Math.sin(u * 3.14)] } };
    },
    fx: function (c, v) { apuff(c, v, 0.45, ART + 36, ARG, 7, 22, "#cdbfa4", 0.5); },
  },
  fighter: {
    n: "is thrown from the saddle, and the horse bolts",
    at: function (v) {
      var u = KIT.seg(v, 0, 0.5), go = v > 0.3 ? 1 : 0, s = Math.sin(v * 26) * go, x = -190 * Math.pow(KIT.seg(v, 0.3, 1.15), 1.5), fl = akf(v, [0.14, 1, 0.34, -1]), h = [s * 4 - 24 * abump(v, 0, 0.12, 0.18, 0.32), 0, 42, x, -Math.abs(s) * 8, 1, Math.abs(fl) < 0.08 ? 0.08 : fl];
      return {
        k: {
          "k-horse": h, "k-saddle": h, "k-l1": [s * 32, -26, 12], "k-l3": [s * 26, -18, 14], "k-l2": [-s * 30, 12, 12], "k-l4": [-s * 34, 20, 10],
          "k-rider": [96 * KIT.ez(u), -4, -20, 26 * u, 48 * KIT.ez(KIT.seg(v, 0.12, 0.5)) + atoss(v, 0, 0.5, 14), 1, 1, afade(v, 0.8, 1.1)],
          "k-lance": [-120 * u, -26, -8, -8 * u, 44 * KIT.ez(u) + atoss(v, 0, 0.45, 16), 1, 1, afade(v, 0.75, 1.05)],
        },
      };
    },
    fx: function (c, v) {
      apuff(c, v, 0.45, ART - 26, ARG, 7, 20, "#cdbfa4", 0.5);
      for (var i = 0; i < 3; i++) apuff(c, v, 0.45 + i * 0.12, ART + 10 + i * 24, ARG, 4, 13, "#cdbfa4", 0.45);
    },
  },
  wizard: {
    n: "bursts into sparks, and only the hat floats down",
    at: function (v) {
      var u = KIT.seg(v, 0.16, 0.92);
      return { w: 0.9 * KIT.seg(v, 0.02, 0.2) * afade(v, 0.2, 0.3), k: { "k-rest": [0, 0, 0, 0, 0, 1 + 0.25 * KIT.seg(v, 0.05, 0.28), 1, afade(v, 0.16, 0.3)], "k-hat": [Math.sin(u * 9.4) * 17 * (1 - u * 0.7), 0, -30, Math.sin(u * 9.4) * 14 * (1 - u), 66 * u * u * (3 - 2 * u) - 9 * abump(v, 0, 0.14, 0.18, 0.4), 1, 1, afade(v, 1, 1.25)] } };
    },
    fx: function (c, v) {
      KIT.flash(c, v, 0.12, ART, ARG - 44, 54, "#c9f1ff", 0.35);
      KIT.burst(c, v, 0.16, ART, ARG - 40, ["#7de8ff", "#fff3b8", "#c8a8ff", "#fff"], 26, 66, 0.75, 4);
      for (var i = 0; i < 9; i++) {
        var u = (v - 0.2 - i * 0.04) / 0.7;
        if (u <= 0 || u >= 1) continue;
        c.globalAlpha = 1 - u;
        var x = ART + (KIT.rnd(i * 3 + 1) - 0.5) * 70, y = ARG - 14 - KIT.rnd(i * 7 + 2) * 46 - u * 40, z = 4.4 * (1 - u * 0.6);
        KIT.trail(c, [[x, y - z], [x, y + z]], "#fff", 1.8);
        KIT.trail(c, [[x - z, y], [x + z, y]], "#7de8ff", 1.8);
      }
      c.globalAlpha = 1;
    },
  },
  rogue: {
    n: "goes up in smoke, and two daggers drop to the ground",
    at: function (v) { return { y: 4 * KIT.seg(v, 0, 0.3), sx: 1 + 0.25 * KIT.seg(v, 0.05, 0.4), sy: 1 - 0.3 * KIT.seg(v, 0.05, 0.4), o: afade(v, 0.08, 0.32) }; },
    fx: function (c, v) {
      apuff(c, v, 0, ART, ARG - 34, 14, 42, "#5d6274", 0.95);
      apuff(c, v, 0.12, ART, ARG - 56, 9, 32, "#878ca0", 0.85);
      [-1, 1].forEach(function (s) {
        var u = KIT.seg(v, 0.1, 0.55), a = afade(v, 0.95, 1.2);
        if (u <= 0 || a <= 0) return;
        c.save();
        c.globalAlpha = a;
        c.translate(ART + s * (28 - 6 * u), ARG - 36 + 17 * u * u + atoss(v, 0.1, 0.45, 9));
        c.rotate(s * (0.5 + u * 2.4 + (u < 1 ? 0 : 0.05 * Math.sin(v * 50) * KIT.cl(1 - (v - 0.55) * 4))));
        [["M", "#17121c", 1.6], ["m", "#e6edf4", 0]].forEach(function (q) {
          c.fillStyle = q[1];
          c.beginPath();
          c.moveTo(-3 - q[2], 2 + q[2]);
          c.lineTo(-3 - q[2], -16);
          c.lineTo(0, -24 - q[2] * 1.6);
          c.lineTo(3 + q[2], -16);
          c.lineTo(3 + q[2], 2 + q[2]);
          c.fill();
        });
        c.fillStyle = "#edbf45";
        c.fillRect(-6, 0, 12, 3.4);
        c.fillStyle = "#5a3b28";
        c.fillRect(-2, 3.4, 4, 8);
        c.restore();
      });
    },
  },
  priest: {
    n: "turns into light and rises to the sky",
    at: function (v) {
      var u = KIT.seg(v, 0.15, 1);
      return { w: KIT.seg(v, 0.05, 0.4), y: -62 * u * u, sx: 1 - 0.45 * u, sy: 1 + 0.25 * u, o: afade(v, 0.55, 1), k: { "k-hand": [40 * KIT.seg(v, 0, 0.3), -14, -1] } };
    },
    fx: function (c, v) {
      var a = abump(v, 0.05, 0.35, 0.7, 1.1), i, G;
      if (a > 0) {
        G = c.createLinearGradient(ART - 26, 0, ART + 26, 0);
        G.addColorStop(0, "rgba(255,240,190,0)");
        G.addColorStop(0.5, "rgba(255,246,214,.6)");
        G.addColorStop(1, "rgba(255,240,190,0)");
        c.globalAlpha = a;
        c.fillStyle = G;
        c.fillRect(ART - 26, 0, 52, ARG);
      }
      for (i = 0; i < 14; i++) {
        var u = (v - 0.1 - i * 0.045) / 0.65;
        if (u <= 0 || u >= 1) continue;
        c.globalAlpha = 1 - u;
        c.fillStyle = i % 2 ? "#ffe07a" : "#fff";
        c.beginPath();
        c.arc(ART + (KIT.rnd(i) - 0.5) * 50, ARG - 8 - u * 96, 2.6, 0, 6.283);
        c.fill();
      }
      c.globalAlpha = 1;
    },
  },
  warship: {
    n: "breaks in two and sinks", split: 1,
    at: function (v) {
      var u = KIT.ez(KIT.seg(v, 0.05, 0.65)), d = 74 * Math.pow(KIT.seg(v, 0.2, 1.15), 1.5);
      return { k: { "k-half": [-26 * u, -30, 34, -5 * u, d], "k-half:1": [30 * u, 30, 34, 5 * u, d * 1.1] } };
    },
    fx: function (c, v) {
      KIT.burst(c, v, 0.03, ART, ARG - 18, ["#a4703f", "#74492a", "#f6efdc"], 14, 58, 0.7, 4.4);
      for (var i = 0; i < 12; i++) {
        var u = (v - 0.3 - i * 0.055) / 0.42;
        if (u <= 0 || u >= 1) continue;
        c.globalAlpha = 1 - u;
        c.strokeStyle = "#e2fbff";
        c.lineWidth = 1.8;
        c.beginPath();
        c.arc(ART + (KIT.rnd(i) - 0.5) * 84, ARG + 4 - u * 10, 2 + 3.5 * u, 0, 6.283);
        c.stroke();
      }
      c.globalAlpha = 1;
      KIT.ring(c, v, 0.55, ART, ARG + 2, 58, "#e2fbff", 0.7, 3);
      KIT.ring(c, v, 0.75, ART, ARG + 2, 40, "#e2fbff", 0.55, 2);
    },
  },
  monster: {
    n: "staggers, drops its club and crashes down",
    at: function (v) {
      var u = KIT.seg(v, 0.05, 0.5), f = KIT.seg(v, 0.28, 0.62), st = Math.sin(v * 17) * afade(v, 0.1, 0.34);
      return { x: 12 * f, r: 9 * st - 88 * f * f + 7 * abump(v, 0.62, 0.7, 0.72, 0.82), o: afade(v, 0.95, 1.25), k: { "k-club": [120 * u, 23, -3, 4 * u, 10 * u], "k-fist": [70 * u, -23, -3], "k-ll": [14 * st, -11, 24], "k-lr": [-14 * st, 12, 24] } };
    },
    fx: function (c, v) {
      apuff(c, v, 0.6, ART + 30, ARG, 12, 38, "#cdbfa4", 0.65);
      KIT.ring(c, v, 0.6, ART + 26, ARG, 74, "#d9cdb2", 0.5, 4);
      KIT.burst(c, v, 0.6, ART + 26, ARG - 2, ["#8d8674", "#bdb7a6"], 10, 46, 0.5, 3.6);
    },
  },
  siege: {
    n: "falls to pieces and its wheels roll off",
    at: function (v) {
      var u = KIT.seg(v, 0.02, 0.42), d = u * u, b = 4 * abump(v, 0.42, 0.48, 0.5, 0.58), r = KIT.seg(v, 0.08, 1.15), o = afade(v, 0.85, 1.15);
      return {
        k: {
          "k-deck": [-9 * d, 0, 22, 0, 14 * d - b, 1, 1, o], "k-frame": [-64 * d, -6, 20, -4 * d, 16 * d, 1, 1, o], "k-beam": [220 * u, 11, -27, 30 * u, 62 * d + atoss(v, 0, 0.42, 12), 1, 1, o],
          "k-arm": [-34 * d, 28, 12, -6 * d, 22 * d, 1, 1, o], "k-rock": [0, 0, 0, -22 * d, 20 * d, 1, 1, o], "k-flag": [70 * d, 36, 16, 6 * d, 16 * d, 1, 1, o],
          "k-wheel": [-420 * r, 0, 0, -62 * r, 0, 1, 1, o], "k-wheel:1": [380 * r, 0, 0, 56 * r, 0, 1, 1, o],
        },
      };
    },
    fx: function (c, v) {
      KIT.burst(c, v, 0.03, ART, ARG - 30, ["#a4703f", "#74492a", "#c3ccd6"], 16, 60, 0.6, 4);
      apuff(c, v, 0.36, ART, ARG, 11, 36, "#cdbfa4", 0.6);
    },
  },
  storm: {
    n: "is blown apart into rags of cloud and a last bit of rain",
    at: function (v) {
      var u = KIT.seg(v, 0.04, 0.6);
      return { r: 20 * Math.sin(v * 30) * (1 - u), y: -10 * u, sx: 1 + 0.9 * u, sy: 1 - 0.55 * u, o: afade(v, 0.15, 0.55), k: { "k-bl": [-200 * u, -39, 0, -30 * u, 44 * u * u], "k-br": [200 * u, 40, 0, 30 * u, 44 * u * u] } };
    },
    fx: function (c, v) {
      var i, u, a;
      for (i = 0; i < 5; i++) {
        u = (v - 0.05 - i * 0.05) / 0.6;
        if (u <= 0 || u >= 1) continue;
        a = i * 1.3 + v * 9;
        c.globalAlpha = (1 - u) * 0.9;
        c.strokeStyle = "#e6f6ff";
        c.lineWidth = 3.4 * (1 - u) + 0.6;
        c.beginPath();
        c.ellipse(ART, ARG - 18 - i * 13, 22 + u * 62, 6 + u * 15, 0, a, a + 2.4);
        c.stroke();
      }
      for (i = 0; i < 6; i++) {
        u = KIT.seg(v, 0.12, 1.1);
        if (u <= 0 || u >= 1) continue;
        var s = i % 2 ? 1 : -1, x = ART + s * (8 + i * 5 + u * (26 + i * 9)), y = ARG - 66 + (i % 3) * 13 - u * 8;
        c.globalAlpha = (1 - u) * 0.95;
        c.fillStyle = i % 3 ? "#8fa6c4" : "#b9d3ea";
        c.beginPath();
        [[0, 0, 8], [8, 2, 6], [-8, 2, 6], [2, -5, 6]].forEach(function (q) { c.moveTo(x + q[0] + q[2], y + q[1]); c.arc(x + q[0], y + q[1], q[2] * (1 - u * 0.4), 0, 6.283); });
        c.fill();
      }
      for (i = 0; i < 16; i++) {
        u = (v - 0.3 - KIT.rnd(i) * 0.4) / 0.4;
        if (u <= 0 || u >= 1) continue;
        c.globalAlpha = 0.9 * (1 - u * 0.5);
        x = ART + (KIT.rnd(i + 30) - 0.5) * 96;
        y = ARG - 56 + u * 54;
        KIT.trail(c, [[x, y], [x - 1.5, y + 7]], "#9fd4f5", 1.8);
      }
      c.globalAlpha = 1;
      if (v > 0.3 && v < 0.42) abolt(c, ART - 16, ARG - 56, ART + 14, ARG - 8, 7, 1.6);
    },
  },
  dragon: {
    n: "folds its wings, crashes down and burns out to embers",
    at: function (v) {
      var u = KIT.seg(v, 0.05, 0.3), f = KIT.seg(v, 0.26, 0.6), d = f * f;
      return { y: 3 * d, sx: 1 + 0.1 * d, sy: 1 - 0.2 * d + 0.05 * abump(v, 0.6, 0.68, 0.7, 0.8), r: -6 * u + 8 * d, o: afade(v, 0.72, 1.08), k: { "k-head": [-26 * u + 118 * d, 0, 0, 2 * d, 6 * d], "k-jaw": [24 * u * (1 - 0.6 * d), -2, 6], "k-wr": [-26 * u + 86 * d, 13, -6], "k-wl": [26 * u - 86 * d, -13, -6] } };
    },
    fx: function (c, v) {
      apuff(c, v, 0.56, ART, ARG, 12, 42, "#cdbfa4", 0.6);
      KIT.ring(c, v, 0.56, ART, ARG, 66, "#d9cdb2", 0.45, 4);
      for (var i = 0; i < 22; i++) {
        var u = (v - 0.55 - KIT.rnd(i) * 0.3) / 0.6;
        if (u <= 0 || u >= 1) continue;
        c.globalAlpha = 1 - u;
        c.fillStyle = ["#ff7a1a", "#ffc23a", "#ff4a1a"][i % 3];
        c.beginPath();
        c.arc(ART + (KIT.rnd(i + 40) - 0.5) * 84 + Math.sin(u * 6 + i) * 5, ARG - 4 - KIT.rnd(i + 80) * 26 - u * 52, 3.2 * (1 - u) + 0.6, 0, 6.283);
        c.fill();
      }
      c.globalAlpha = 1;
    },
  },
};
/* the target when the hit lands: knocked back and lit up, or its own death */
function ahurt(id, t, h, kill, A, x) {
  var v = t - h, P, bs = UNITART[id].bs;
  A = A || {};
  if (v < 0) {
    /* elites: the target is dragged about, or takes smaller hits first */
    P = A.grab ? A.grab(t) : {};
    if (bs || UNITART[id].ct) P = { x: (P.x || 0) * 0.2, r: (P.r || 0) * 0.15 };
    (A.pre || []).forEach(function (q) {
      P.x = (P.x || 0) - 9 * abump(t, q, q + 0.05, q + 0.06, q + 0.17);
      P.w = Math.max(P.w || 0, t > q ? 0.6 * afade(t, q, q + 0.12) : 0);
    });
    return P;
  }
  if (kill) return (A.slain && !bs && !UNITART[id].ct ? A.slain : DIE[id]).at(v, x);
  /* a castle only shakes */
  if (UNITART[id].ct) return { x: (-3 + 3 * Math.sin(v * 60)) * akf(v, [0, 0, 0.05, 1, 0.45, 0]) };
  /* a boss only sways */
  if (bs) return { x: -8 * akf(v, [0, 0, 0.09, 1, 0.55, 0]), r: -5 * akf(v, [0, 0, 0.1, 1, 0.55, 0]) };
  if (A.hurt) return A.hurt(v);
  return { x: -20 * akf(v, [0, 0, 0.09, 1, 0.5, 0]), r: -13 * akf(v, [0, 0, 0.1, 1, 0.5, 0]) };
}
/* One battle scene. svg = figures, cv = canvas on top; o = {a, d: units, ca, cd: colours, za, zd: sizes (1 when left out), va, vd: school of the Archmage or shape of the Juggernaut, res: "hit" | "kill" | "miss"} */
function atkScene(svg, cv, o) {
  /* elites need more room: the picture shows a little more to the sides and at the top; bosses need much more */
  var A0 = UNITART[o.a], D0 = UNITART[o.d], za = o.za || 1, zd = o.zd || 1, big = (A0.bs && o.va) || (D0.bs && o.vd), wd = A0.bs || D0.bs || A0.wd > 20 || D0.wd > 20 ? (big || (A0.bs && o.n === 3) ? 80 : 56) : A0.st === 3 ? (zd > 1.05 || /^(dragon|warship|siege|monster|storm)$/.test(o.d) ? 88 : 60) : A0.e || D0.e || D0.st === 3 ? 20 : 0;
  wd = Math.max(wd, o.wd || 0);
  svg.setAttribute("viewBox", -wd + " " + -wd + " " + (ARW + 2 * wd) + " " + (ARH + wd));
  var ring = function (c, x, z) {
      return '<ellipse cx="' + x + '" cy="' + (ARG - 1) + '" rx="' + 42 * z + '" ry="' + 8 * z + '" fill="' + c + '" fill-opacity=".3" stroke="' + c + '" stroke-width="2.6"/>';
    }, art = function (id, c, v) { return unitArt(id, c, v ? "tre" : "ram"); };
  var A = o.A || (ATK[o.a].vs ? ATK[o.a].vs[o.va || 0] : ATK[o.a]), D = DEFN[o.d], kill = o.res === "kill", DB = D0.bs || D0.ct, X = kill && (A.slain && !DB ? A.slain : DIE[o.d]), sink = kill && X.split, end = (kill && X.t) || 1.2, c = cv.getContext("2d"), miss = o.res === "miss", dcol = D0.gu ? gcol(o.d, o.cd) : D0.ct ? o.cd : 0;
  /* a boss hits everyone in one go: xs = where they stand, one after another in time (A.lag) */
  var xs = A0.bs && o.n === 3 ? (o.va ? [252, 322, 392] : [232, 302, 372]) : [A0.bs && o.va ? 298 : ART], lag = A.lag === undefined ? 0.16 : A.lag, HT = xs.map(function (x, i) { return A.hit + i * lag; });
  var S = { ca: o.ca, cd: o.cd, x: miss ? ART - 38 : ART, y: ARG - 40 * zd + (o.a === "priest" && miss ? -58 : 0), miss: miss, z: za, zd: zd, col: A0.gu && gcol(o.a, o.ca), big: o.va, xs: xs, ht: HT, tb: DB, kill: kill, night: o.nt };
  /* when something rolling over the ground from x0 (at t0) gets to x: it meets every target at its hit */
  S.tx = function (x, x0, t0) { return x <= xs[0] ? t0 + ((HT[0] - t0) * (x - x0)) / (xs[0] - x0) : HT[0] + ((x - xs[0]) / 70) * lag; };
  /* the beam stops on a block, and hits the empty ground when the target steps away */
  if (miss && (o.a === "priest" || o.a === "gsentry")) {
    var away = /^(fighter|rogue|warship|siege|storm)$/.test(o.d) || D.away;
    S.x = ART - (away ? 26 : 0);
    if (away) S.y = ARG;
  }
  var body = art(o.d, o.cd, o.vd), white = art(o.d, o.cd, o.vd).replace(/fill="(?!none)[^"]*"/g, 'fill="#fff"').replace(/stroke="[^"]*"/g, 'stroke="#fff"');
  /* the ship is there twice, each time only one half shows; the water hides what has sunk */
  if (sink) body = [["L", "M-90-90H4L-5-40L6-10L-6 12L5 28L-3 60H-90Z"], ["R", "M90-90H3L-6-40L5-10L-7 12L4 28L-4 60H90Z"]].map(function (q) {
    return '<g class="k-half"><clipPath id="atk' + q[0] + '"><path d="' + q[1] + '"/></clipPath><g clip-path="url(#atk' + q[0] + ')">' + art(o.d, o.cd) + "</g></g>";
  }).join("");
  /* a boss that slices: the target lies in five slanted strips over a blue and a pink shadow of itself. A boss that copies itself: one more figure for each target */
  var cut = A.cut && !miss && !DB, twin = A.twin ? art(o.a, o.ca, o.va) : "";
  var strips = cut ? ["#3fe0ff", "#ff3f9a"].map(function (q) { return "<g>" + white.replace(/"#fff"/g, '"' + q + '"') + "</g>"; }).join("") + [0, 1, 2, 3, 4].map(function (q) { var y = -96 + q * 30; return '<g><clipPath id="atkC' + q + '"><path d="M-110 ' + (y + 12) + "L110 " + (y - 12) + "V" + (y + 18) + "L-110 " + (y + 42) + 'Z"/></clipPath><g clip-path="url(#atkC' + q + ')">' + body + "</g></g>"; }).join("") : "";
  var nw = X && X.nw; var rz = function (u, z) { return u.rx ? (z * u.rx) / 42 : z; };
  svg.innerHTML = "<g>" + ring(o.ca, ARA, rz(A0, za)) + "</g>" + (twin ? xs.map(function () { return '<g data-t="z" opacity="0">' + twin + "</g>"; }).join("") : "") + xs.map(function (x) {
    return '<g data-t="r">' + ring(o.cd, x, rz(D0, zd)) + "</g>" + (nw ? '<g data-t="q" opacity="0">' + ring(o.ca === "none" ? CNEU : o.ca, x, rz(UNITART[nw.id], zd)) + "</g>" : "") + (sink ? '<clipPath id="atkW"><path d="M-60 0H' + (ARW + 60) + "V" + (ARG + 5) + 'H-60Z"/></clipPath><g data-t="s" clip-path="url(#atkW)"><g>' + body + "</g></g>" : '<g data-t="b">' + body + "</g>") + '<g data-t="w" opacity="0">' + white + "</g>" + (nw ? '<g data-t="n" opacity="0">' + art(nw.id, o.ca === "none" ? CNEU : o.ca) + "</g>" : "") + (cut ? '<g data-t="c" opacity="0">' + strips + "</g>" : "");
  }).join("") + '<g data-t="a">' + art(o.a, o.ca, o.va) + "</g>";
  var all = function (k) { return [].slice.call(svg.querySelectorAll('[data-t="' + k + '"]')); }, ra = svg.firstChild, fa = all("a")[0], R = all("r"), B = sink ? all("s").map(function (e) { return e.firstChild; }) : all("b"), W = all("w"), C = all("c"), Z = all("z"), N = all("n"), Q = all("q");
  var draw = function (t) {
    var P = A.at(t, S);
    ARZ = za;
    /* bigger figures stop earlier; what goes through its target is stopped by a block */
    if (A.over) { if (A.over < 2 && miss && P.x > 118 && !D.away) P.x = 118; }
    else if (P.x > 0) P.x -= (za + zd - 2) * 34 * Math.min(1, P.x / 60);
    /* castles are wide */
    if (P.x > 0 && (A0.wd || D0.wd)) P.x -= ((A0.wd || 0) + (D0.wd || 0)) * (zd || 1) * Math.min(1, P.x / 60);
    if (A.over === 1 && miss && !D.away) P.x = Math.min(P.x, xs[0] - 72 - 84);
    if (miss && P.x > 60 && !A.over) P.x -= 16 * abump(t, A.hit - 0.4, A.hit, A.hit + 0.3, A.hit + 0.7);
    S.px = P.x;
    apose(fa, P, [ARA, ARG, ARF * za]);
    ra.setAttribute("transform", "translate(" + (P.x || 0).toFixed(1) + ",0)");
    var k = cv.width / (ARW + 2 * wd);
    c.setTransform(k, 0, 0, k, wd * k, wd * k);
    c.clearRect(-wd, -wd, ARW + 2 * wd, ARH + wd);
    c.lineCap = c.lineJoin = "round";
    var U = xs.map(function (x, i) {
      var h = HT[i], v = t - i * lag, u = miss ? abump(t, h - 0.3, h - 0.04, h + 0.3, h + 0.75) : 0, T = miss ? D.at(u, t) : ahurt(o.d, v, A.hit, kill, A, x), G;
      if (miss && A.grab && t < h) { G = A.grab(v, 1); T.x = (T.x || 0) + (G.x || 0); T.r = (T.r || 0) + (G.r || 0); }
      apose(B[i], T, [x, ARG, ARF * zd], 1);
      apose(W[i], T, [x, ARG, ARF * zd], 1);
      W[i].setAttribute("opacity", Math.max((T.w || 0) * (T.o === undefined ? 1 : T.o), !miss && t > h && t < h + 0.14 ? 0.85 * (1 - (t - h) / 0.14) : 0));
      R[i].setAttribute("opacity", nw ? 1 - KIT.seg(t, h + 1, h + 1.3) : kill ? 1 - KIT.seg(t, h + end - 0.45, h + end) : 1);
      if (nw) { G = t - h; apose(N[i], G > end ? {} : G < 0 ? { o: 0 } : nw.at(G), [x, ARG, ARF * zd], 1); Q[i].setAttribute("opacity", KIT.seg(G, 1, 1.3)); if (G > end) B[i].setAttribute("opacity", 0); }
      if (cut) {
        var on = v > A.hit && (kill || v < A.hit + A.cut.t);
        C[i].setAttribute("opacity", on ? 1 : 0);
        if (on) {
          B[i].setAttribute("opacity", 0);
          C[i].setAttribute("transform", "translate(" + x + "," + ARG + ") scale(" + -ARF * zd + "," + ARF * zd + ") translate(0,-42)");
          [].forEach.call(C[i].children, function (e, j) { var q = A.cut.at(v - A.hit, j - 2, kill); e.setAttribute("transform", "translate(" + q[0].toFixed(1) + "," + q[1].toFixed(1) + ")"); e.setAttribute("opacity", q[2].toFixed(2)); });
        }
      }
      if (Z[i]) { G = A.twin(v, miss, xs.length > 1, za); apose(Z[i], G, [miss ? x - (za + zd) * 32 : x + 26 + za * 25, ARG, ARF * za * (xs.length > 1 ? 0.8 : 0.92)], !miss); }
      return u;
    });
    var each = function (fn) { xs.forEach(function (x, i) { c.save(); c.translate(x - ART, 0); fn(i); c.restore(); }); };
    if (miss && D.fx) each(function (i) { D.fx(c, U[i], t, HT[i], zd, dcol); });
    A.fx(c, t, S);
    c.globalAlpha = 1;
    if (kill) each(function (i) { if (t > HT[i]) X.fx(c, t - HT[i], zd, dcol, S); });
    c.globalAlpha = 1;
  };
  return { draw: draw, hit: A.hit, len: Math.max(2.7, HT[HT.length - 1] + Math.max(end, A.back || 0) + 0.25, A.end || 0), rest: function () { if (nw) return draw(99); draw(0); if (kill) R.concat(B, W, C).forEach(function (e) { e.setAttribute("opacity", 0); }); } };
}
/* ----- Moves over the map -----
   MOVE[id] = {n, at(m), fx(c, m, at)}: m = {t, T: how long the way takes (as in the game: 0.24 s a space and 0.13 s between two),
   g: 0 to 1 = how much it is moving, o: 0 to 1 to 0 = setting off, b: 0 to 1 to 0 = coming to a stop, d: how far in units of the figure}.
   The stop plays when the unit has already arrived, so it costs no time. at(t) = where it was at that moment.
   Effects are drawn on a canvas under the figure, in units of the figure around the spot on the ground. */
/* the normal speed of a move: Mitch chose the slow one, so 1 space takes 0.7 s, 2 spaces 1.7 s, 4 spaces 3.9 s */
var MVEND = 0.5, MVSPD = 0.35;
function mvTrail(c, m, at, dt, life, fn) {
  for (var i = Math.max(0, Math.ceil((m.t - life) / dt)); i * dt <= Math.min(m.t, m.T); i++) {
    var u = (m.t - i * dt) / life, p;
    if (u <= 0 || u >= 1) continue;
    p = at(i * dt);
    c.save();
    c.translate(p[0], p[1]);
    c.scale(m.z, m.z);
    fn(u, i, p);
    c.restore();
  }
}
/* a puff of dust or foam */
function mvPuff(c, u, x, y, r, col, al) {
  /* a darker edge, so it can be seen on pale ground too */
  r *= 0.65 + u * 0.9;
  c.globalAlpha = (1 - u) * 0.34;
  c.fillStyle = "#4a3826";
  c.beginPath();
  c.arc(x, y - u * 7, r * 1.22, 0, 6.283);
  c.fill();
  c.globalAlpha = Math.min(1, (1 - u) * (al || 0.6) * 1.45);
  c.fillStyle = col;
  c.beginPath();
  c.arc(x, y - u * 7, r, 0, 6.283);
  c.fill();
}
/* dust or spray to both sides on arrival, in the place of the unit */
function mvStop(c, m, n, r, col) {
  c.save();
  c.translate(m.p[0], m.p[1]);
  c.scale(m.z, m.z);
  apuff(c, m.t, m.T - 0.03, 0, 0, n, r, col, 0.45);
  c.restore();
}
var DUST = "#d8caa8", FOAM = "#e2fbff";
var MOVE = {
  foot: {
    n: "marches with its spear forward and stamps to a halt",
    at: function (m) {
      var s = Math.sin(m.t * 27) * m.g;
      return { y: -Math.abs(s) * 6, r: 7 * m.g - 5 * m.b, k: { "k-ll": [s * 36, -7, 24], "k-lr": [-s * 36, 8, 24], "k-spear": [22 * m.g, 28, 6, 0, -9 * m.b], "k-shield": [0, 0, 0, s * 2, -Math.abs(s) * 2] } };
    },
    fx: function (c, m, at) {
      mvTrail(c, m, at, 0.115, 0.42, function (u, i) { mvPuff(c, u, i % 2 ? 7 : -7, 0, 7, DUST, 0.55); });
      mvStop(c, m, 6, 20, DUST);
    },
  },
  fighter: {
    n: "rears up, gallops off and brakes in a cloud of dust",
    at: function (m) {
      var a = m.t * 24, s = Math.sin(a), q = Math.sin(a + 0.7);
      return { y: -Math.max(0, Math.sin(a - 0.6)) * 11 * m.g, r: -16 * m.o + 6 * Math.sin(a + 1.4) * m.g - 9 * m.b, x: 4 * m.b, k: { "k-l1": [q * 44 * m.g - 14 * m.b, -26, 12], "k-l3": [s * 44 * m.g - 14 * m.b, -18, 14], "k-l2": [-s * 44 * m.g - 40 * m.o - 20 * m.b, 12, 12], "k-l4": [-q * 44 * m.g - 50 * m.o - 20 * m.b, 20, 10], "k-lance": [26 * m.g, -26, 0] } };
    },
    fx: function (c, m, at) {
      mvTrail(c, m, at, 0.055, 0.5, function (u, i) { mvPuff(c, u, (KIT.rnd(i) - 0.5) * 34, -2 - KIT.rnd(i + 7) * 5, 10, DUST, 0.55); });
      mvStop(c, m, 11, 36, DUST);
    },
  },
  wizard: {
    n: "glides over the ground on a swirl of magic",
    at: function (m) {
      return { y: -10 * m.g + 2 * Math.sin(m.t * 12) * m.g, r: 9 * m.g - 3 * m.b, k: { "k-staff": [10 * m.g, 13, 0, 0, -5 * m.o + 4 * m.b], "k-hand": [-30 * m.g, -13, 0], "k-hat": [-7 * m.g + 6 * m.b, 0, -30] } };
    },
    fx: function (c, m, at) {
      mvTrail(c, m, at, 0.03, 0.55, function (u, i) {
        var x = (KIT.rnd(i) - 0.5) * 40, y = -4 - KIT.rnd(i + 5) * 22 - u * 10, z = 5 * (1 - u);
        c.globalAlpha = 1 - u;
        KIT.trail(c, [[x - z, y], [x + z, y]], i % 2 ? "#7de8ff" : "#d8c2ff", 2.2);
        KIT.trail(c, [[x, y - z], [x, y + z]], "#fff", 2.2);
      });
      if (m.g + m.b > 0) {
        c.save();
        c.translate(m.p[0], m.p[1]);
        c.scale(m.z, m.z);
        for (var i = 0; i < 3; i++) {
          c.globalAlpha = 0.85 * Math.max(m.g, m.b * 0.8);
          c.strokeStyle = ["#7de8ff", "#fff", "#c8a8ff"][i];
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(0, -1 - i * 3, 34 - i * 8 + 14 * m.b, 9 - i * 2, 0, m.t * 13 + i * 2.1, m.t * 13 + i * 2.1 + 3.4);
          c.stroke();
        }
        c.restore();
      }
    },
  },
  rogue: {
    n: "ducks and dashes, half hidden in smoke",
    at: function (m) {
      var s = Math.sin(m.t * 34) * m.g, h = m.g * m.g;
      return { y: 3 * m.o, sy: 1 - 0.16 * m.g - 0.08 * m.o - 0.1 * m.b, sx: 1 + 0.05 * m.g, r: 20 * m.g, o: 1 - 0.42 * h, k: { "k-ll": [s * 42, -8, 22], "k-lr": [-s * 42, 8, 22], "k-dl": [54 * m.g, -15, -2], "k-dr": [84 * m.g - 24 * m.b, 15, -2] } };
    },
    fx: function (c, m, at) {
      /* its own shadow stays behind for a moment */
      mvTrail(c, m, at, 0.05, 0.34, function (u) {
        c.globalAlpha = 0.4 * (1 - u);
        c.fillStyle = "#23252f";
        c.beginPath();
        c.moveTo(-24, 0);
        c.quadraticCurveTo(-16, -40, 6, -72);
        c.quadraticCurveTo(26, -56, 24, -30);
        c.lineTo(20, 0);
        c.fill();
      });
      mvTrail(c, m, at, 0.045, 0.5, function (u, i) { mvPuff(c, u, (KIT.rnd(i) - 0.5) * 24, -6 - KIT.rnd(i + 3) * 26, 10, i % 2 ? "#5d6274" : "#878ca0", 0.6); });
      mvStop(c, m, 7, 24, "#6d7285");
    },
  },
  priest: {
    n: "walks with its staff, and small lights follow",
    at: function (m) {
      var s = Math.sin(m.t * 20) * m.g, k = Math.max(0, Math.sin(m.t * 20 + 0.8)) * m.g;
      return { y: -Math.abs(s) * 4.5, r: 3 * m.g + 5 * s, k: { "k-staff": [8 * m.g - 13 * k, 14, -1, 5 * k, -9 * k + 3 * m.b], "k-sun": [m.d * 0.5, 31, -39, 0, 0, 1 + 0.25 * Math.max(m.g * 0.5, m.b)], "k-hand": [12 * s, -14, -1] } };
    },
    fx: function (c, m, at) {
      mvTrail(c, m, at, 0.06, 0.7, function (u, i) {
        var x = (KIT.rnd(i) - 0.5) * 34, y = -6 - KIT.rnd(i + 4) * 34 - u * 16;
        c.globalAlpha = 0.3 * (1 - u);
        c.fillStyle = "#ffe07a";
        c.beginPath();
        c.arc(x, y, 8 * (1 - u * 0.5), 0, 6.283);
        c.fill();
        c.globalAlpha = 1 - u;
        c.fillStyle = "#fff6d0";
        c.beginPath();
        c.arc(x, y, 3.4 * (1 - u * 0.6), 0, 6.283);
        c.fill();
      });
      if (m.b > 0) { c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); KIT.ring(c, m.t, m.T, 0, 0, 40, "#ffe07a", 0.4, 3); c.restore(); }
    },
  },
  warship: {
    n: "rides over the waves with a foaming wake", sea: 1,
    at: function (m) {
      var a = m.t * 13;
      return { y: Math.sin(a) * 5 * m.g, r: -9 * m.o - 5 * m.g + 6 * Math.cos(a) * m.g + 9 * m.b, k: {} };
    },
    fx: function (c, m, at) {
      /* the wake: two lines that spread, foam between them */
      [-1, 1].forEach(function (s) {
        for (var i = 0; i < 14; i++) {
          var t0 = m.t - i * 0.045, t1 = t0 - 0.045;
          if (t1 < 0 || t0 > m.T + 0.02) continue;
          var a = at(t0), b = at(t1), dx = a[0] - b[0], dy = a[1] - b[1], L = Math.hypot(dx, dy);
          if (L < 0.05) continue;
          var w0 = (4 + i * 1.5) * s, w1 = (5.5 + i * 1.5) * s;
          c.globalAlpha = 0.85 * (1 - i / 14);
          KIT.trail(c, [[a[0] - (dy / L) * w0, a[1] + (dx / L) * w0], [b[0] - (dy / L) * w1, b[1] + (dx / L) * w1]], FOAM, 2.6);
        }
      });
      mvTrail(c, m, at, 0.04, 0.55, function (u, i) { mvPuff(c, u, (KIT.rnd(i) - 0.5) * 30, 3 + (KIT.rnd(i + 2) - 0.5) * 9, 6.5, FOAM, 0.6); });
      if (m.g > 0) {
        c.save();
        c.translate(m.p[0], m.p[1]);
        c.scale(m.z * m.f, m.z);
        for (var i = 0; i < 7; i++) {
          var u = (m.t * 3 + i / 7) % 1;
          c.globalAlpha = m.g * (1 - u);
          c.fillStyle = "#f4feff";
          c.beginPath();
          c.arc(52 + u * 16, -4 - 34 * u * (1 - u) * (1 + KIT.rnd(i)), 4 * (1 - u * 0.5), 0, 6.283);
          c.fill();
        }
        c.restore();
      }
      if (m.b > 0) { c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); KIT.ring(c, m.t, m.T, 0, 2, 70, FOAM, 0.48, 3); c.restore(); }
    },
  },
  monster: {
    n: "stomps along so the ground shakes",
    at: function (m) {
      var s = Math.sin(m.t * 17), a = s * m.g;
      return { y: -Math.abs(a) * 9 + 3 * m.o, r: 9 * a + 5 * m.g, sy: 1 - 0.09 * m.b - 0.06 * m.o, k: { "k-ll": [a * 40, -11, 24], "k-lr": [-a * 40, 12, 24], "k-club": [-16 * a + 22 * m.g + 14 * m.b, 23, -3], "k-fist": [30 * a, -23, -3] } };
    },
    fx: function (c, m, at) {
      mvTrail(c, m, at, 0.185, 0.46, function (u, i) {
        c.globalAlpha = 0.6 * (1 - u);
        c.strokeStyle = DUST;
        c.lineWidth = 4 * (1 - u) + 1;
        c.beginPath();
        c.ellipse(i % 2 ? 11 : -11, 1, 10 + 30 * u, 3 + 9 * u, 0, 0, 6.283);
        c.stroke();
        for (var j = 0; j < 5; j++) mvPuff(c, u, (i % 2 ? 11 : -11) + Math.cos(j * 1.26) * 30 * Math.sqrt(u), Math.sin(j * 1.26) * 9 * u, 9, DUST, 0.65);
      });
      mvStop(c, m, 12, 38, DUST);
    },
  },
  siege: {
    n: "rolls on turning wheels and leaves tracks",
    at: function (m) {
      var j = Math.sin(m.t * 46) * m.g, w = m.d * 4.4;
      return { x: 5 * m.b, y: -Math.abs(j) * 2.4, r: -4 * m.o + 1.6 * Math.sin(m.t * 31) * m.g + 5 * m.b, k: { "k-wheel": [w, 0, 0], "k-arm": [2.4 * j - 6 * m.o + 9 * m.b, 28, 12], "k-rock": [0, 0, 0, 0, -3 * m.b], "k-flag": [-8 * m.g + 7 * m.b, 36, 16] } };
    },
    fx: function (c, m, at) {
      /* wheel tracks: short dark dashes that fade */
      mvTrail(c, m, at, 0.02, 0.9, function (u, i) {
        c.globalAlpha = 0.34 * (1 - u);
        c.fillStyle = "#2a1c10";
        c.fillRect(-32, 0, 9, 3);
        c.fillRect(24, 0, 9, 3);
      });
      mvTrail(c, m, at, 0.05, 0.45, function (u, i) { mvPuff(c, u, (i % 2 ? 28 : -28) + (KIT.rnd(i) - 0.5) * 10, -2, 8, DUST, 0.5); });
      mvStop(c, m, 8, 34, DUST);
    },
  },
  storm: {
    n: "spins along in its own wind",
    at: function (m) {
      var a = m.t * 24;
      return { x: Math.sin(a * 0.5) * 3 * m.g, y: -5 * m.g, r: 13 * m.g + 5 * Math.sin(a) * m.g - 7 * m.b, sx: 1 + 0.1 * Math.sin(a) * m.g - 0.1 * m.o + 0.12 * m.b, sy: 1 + 0.08 * m.o - 0.06 * m.b, k: { "k-bl": [30 * Math.sin(a * 1.3) * m.g, -39, 0], "k-br": [-30 * Math.sin(a * 1.3) * m.g, 40, 0] } };
    },
    fx: function (c, m, at) {
      mvTrail(c, m, at, 0.05, 0.5, function (u, i) {
        c.globalAlpha = 0.8 * (1 - u);
        c.strokeStyle = i % 2 ? "#fff" : "#cfe8f8";
        c.lineWidth = 3.4 * (1 - u) + 0.8;
        c.beginPath();
        c.ellipse(0, -8 - (i % 3) * 17, 16 + u * 24 + (i % 3) * 8, 5 + u * 7, 0, i * 2.2 + u * 6, i * 2.2 + u * 6 + 2.6);
        c.stroke();
      });
      mvTrail(c, m, at, 0.09, 0.6, function (u, i) { sgLeaf(c, Math.cos(i * 2 + u * 7) * (14 + 26 * u), -10 - 22 * u + Math.sin(i * 2 + u * 7) * 9, i + u * 9, 1 - u, i); });
      if (m.b > 0) { c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); KIT.ring(c, m.t, m.T, 0, 0, 60, "#e6f6ff", 0.45, 4); c.restore(); }
    },
  },
  dragon: {
    n: "takes off, flies there and lands",
    at: function (m) {
      var a = m.t * 19, f = Math.sin(a) * m.g;
      return { y: -46 * m.h - 5 * f, r: 16 * m.g * m.h - 6 * m.b, sy: 1 - 0.12 * m.o - 0.1 * m.b, k: { "k-wr": [-34 * f + 10 * m.g + 26 * m.o - 22 * m.b, 13, -6], "k-wl": [34 * f - 10 * m.g - 26 * m.o + 22 * m.b, -13, -6], "k-head": [16 * m.g - 6 * m.b, 0, 0] } };
    },
    fx: function (c, m, at) {
      c.save();
      c.translate(m.p[0], m.p[1]);
      c.scale(m.z, m.z);
      c.globalAlpha = 0.34 * m.h;
      c.fillStyle = "#000";
      c.beginPath();
      c.ellipse(0, 0, 40 - 10 * m.h, 8, 0, 0, 6.283);
      c.fill();
      c.restore();
      c.save();
      c.translate(at(0)[0], at(0)[1]);
      c.scale(m.z, m.z);
      apuff(c, m.t, 0.02, 0, 0, 9, 42, DUST, 0.5);
      c.restore();
      /* air that streams off the wings */
      mvTrail(c, m, at, 0.06, 0.32, function (u, i) {
        if (m.T < 0.3 && i < 1) return;
        c.globalAlpha = 0.55 * (1 - u) * m.g;
        c.strokeStyle = "#f2fbff";
        c.lineWidth = 2.4;
        c.beginPath();
        c.arc(i % 2 ? 30 : -30, -66 - (i % 3) * 8, 7 + u * 9, 0.4, 2.7);
        c.stroke();
      });
      mvStop(c, m, 10, 44, DUST);
    },
  },
};
/* W = {box, pts: the way over the map}; o = {id, c: colour, n: spaces, z: size of a guardian}. svg holds the figure, cv lies under it. */
function moveScene(svg, cv, W, o) {
  var M = MOVE[o.id], z = (o.z ? 0.27 * o.z : o.big ? 0.31 : 0.25) * (1160 / 540), pts = W.pts.slice(0, o.n + 1), n = pts.length - 1, T = 0.24 * n + 0.13 * (n - 1), c = cv.getContext("2d"), A = Math.min(0.12, T * 0.3), P = [], i, j;
  /* a soft bend in every space instead of a corner */
  for (i = 0; i < n; i++) for (j = 0; j <= 12; j++) {
    if (i && !j) continue;
    var u = j / 12, p = pts[Math.max(0, i - 1)], q = pts[i], r = pts[i + 1], s = pts[Math.min(n, i + 2)], k = 0.28;
    var h = [2 * u * u * u - 3 * u * u + 1, u * u * u - 2 * u * u + u, -2 * u * u * u + 3 * u * u, u * u * u - u * u];
    P.push([0, 1].map(function (d) { return h[0] * q[d] + h[1] * k * (i ? r[d] - p[d] : 2 * (r[d] - q[d])) + h[2] * r[d] + h[3] * k * (i + 2 <= n ? s[d] - q[d] : 2 * (r[d] - q[d])); }));
  }
  var L = [0];
  for (i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  var all = L[L.length - 1], dist = function (t) {
    /* speeds up, runs evenly, slows down */
    t = Math.max(0, Math.min(T, t));
    var v = all / (T - A);
    return t < A ? (v * t * t) / (2 * A) : t > T - A ? all - (v * (T - t) * (T - t)) / (2 * A) : v * (t - A / 2);
  }, at = function (t) {
    var d = dist(t), i = 1;
    while (i < L.length - 1 && L[i] < d) i++;
    var u = (d - L[i - 1]) / (L[i] - L[i - 1] || 1), a = P[i - 1], b = P[i];
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  };
  /* which way it looks: turns only when the way really goes left or right */
  var F = [[0, 1]], f = 1;
  for (i = 0; i < n; i++) {
    var dx = pts[i + 1][0] - pts[i][0], w = Math.abs(dx) < 30 ? f : dx > 0 ? 1 : -1;
    if (!i) { f = w; F[0][1] = w; }
    else if (w !== f) {
      f = w;
      for (j = 0; j < 200 && dist((T * j) / 200) < L[i * 12]; j++);
      F.push([(T * j) / 200, w]);
    }
  }
  var face = function (t) {
    var v = F[0][1];
    for (var i = 1; i < F.length; i++) v = akf(t, [F[i][0] - 0.05, v, F[i][0] + 0.07, F[i][1]]);
    return Math.abs(v) < 0.12 ? (v < 0 ? -0.12 : 0.12) : v;
  };
  svg.innerHTML = '<polyline points="' + P.map(function (q) { return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" ") + '" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 11"/><g' + (UNITART[o.id].bs && !UNITART[o.id].fg ? ' display="none"' : "") + '><ellipse rx="44" ry="8" cy="-1" fill="' + o.c + '" fill-opacity=".3" stroke="' + BA.o + '" stroke-width="5"/><ellipse rx="44" ry="8" cy="-1" fill="none" stroke="' + o.c + '" stroke-width="2.8"/></g><g>' + unitArt(o.id, o.c, o.wb ? "tre" : "ram") + "</g>";
  var g = svg.children;
  var draw = function (t) {
    var p = at(t), m = { t: t, T: T, z: z, col: UNITART[o.id].gu && gcol(o.id, o.c), p: p, f: face(t), d: dist(t) / z / 10, g: Math.min(KIT.seg(t, 0, A), 1 - KIT.seg(t, T - A * 0.7, T)), o: abump(t, 0, A * 0.6, A, A * 2.2), b: abump(t, T - 0.02, T + 0.09, T + 0.14, T + 0.42), h: Math.min(KIT.ez(KIT.seg(t, 0, Math.min(0.3, T * 0.45))), 1 - KIT.ez(KIT.seg(t, T - Math.min(0.3, T * 0.45), T))) }, k = cv.width / W.box[2], e = M.at(m), s = m.f < 0 ? -1 : 1;
    e.x = (e.x || 0) * s;
    e.sx = (e.sx || 1) * m.f;
    apose(g[2], e, [p[0], p[1], z, z]);
    g[1].setAttribute("transform", "translate(" + p[0].toFixed(1) + "," + p[1].toFixed(1) + ") scale(" + z.toFixed(3) + ")");
    c.setTransform(k, 0, 0, k, -W.box[0] * k, -W.box[1] * k);
    c.clearRect(W.box[0], W.box[1], W.box[2], W.box[3]);
    if (t <= 0 || t >= T + MVEND) return;
    c.lineCap = c.lineJoin = "round";
    M.fx(c, m, at);
    c.globalAlpha = 1;
  };
  return { draw: draw, hit: T + MVEND, len: T + MVEND, T: T, rest: function () { draw(T + MVEND); } };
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
  /* a light breeze runs outward over every space in range: one cut-out for all of them, seven of them cost too much on a phone */
  var al = abump(t, 1.0, 1.35, 1.7, 2.1), D = W.dir || (W.dir = W.sp.map(function (p) { var m = sgMid(p); return [m, Math.atan2(m[1] - F[1], m[0] - F[0])]; }));
  if (t > 0.95 && t < 2.4) {
    c.save();
    c.beginPath();
    W.sp.forEach(function (p) { p.forEach(function (q, i) { i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); });
    if (al > 0) {
      c.globalAlpha = al * 0.16;
      c.fillStyle = "#dff4ff";
      c.fill();
    }
    c.clip();
    D.forEach(function (d, k) {
      var m = d[0], a = d[1], hot = k === W.to, L = m[2] + m[3];
      for (i = 0; i < 5; i++) {
        var o = (KIT.rnd(i + k * 7) - 0.5) * 2;
        sgWind(c, m[0] - Math.cos(a) * L * 0.62 - Math.sin(a) * o * m[3] * 0.8, m[1] - Math.sin(a) * L * 0.62 + Math.cos(a) * o * m[3] * 0.8, a, L * 1.2, KIT.seg(t, 1.0 + i * 0.1, 1.95 + i * 0.1), 2.6, 0.8, i % 2);
        var lu = KIT.seg(t, 1.05 + i * 0.09, 2.05 + i * 0.07);
        if (!W.sea && lu > 0 && lu < 1 && !hot) sgLeaf(c, m[0] + Math.cos(a) * (lu - 0.5) * L * 1.1 - Math.sin(a) * o * 24, m[1] + Math.sin(a) * (lu - 0.5) * L * 1.1 + Math.cos(a) * o * 24 + Math.sin(lu * 9) * 6, lu * 9 + i, Math.sin(lu * 3.14), i);
      }
    });
    c.restore();
  }
  if (t > 1.4 && t < 3.7) {
    c.save();
    sgPath(c, W.sp[W.to]);
    c.clip();
    (W.sea ? sgSea : sgLand)(c, t, W, D[W.to][0], F[0] > W.at[0] ? -1 : 1, 0);
    c.restore();
  }
  if (al > 0) {
    c.globalAlpha = al * 0.85;
    c.strokeStyle = "#fff";
    c.lineWidth = 4;
    sgPath(c, W.sp[W.to]);
    c.stroke();
  }
  c.globalAlpha = 1;
  /* lightning lands with the damage and again right after; when the roll misses there is none */
  if (W.miss) { c.globalAlpha = 1; return; }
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
/* ----- the range on the map: a wind line in the owner's colour around the whole range,
   the space of the unit included. u = 0 to 1: it blows in once, then it is a still picture. W.out = the outline of all spaces together. ----- */
/* the outline O with round corners, as n points at even steps; n = 0: one point every 6 units. Each point = [x, y, how far outward is sideways x, y] */
function sgEven(O, n0, raw) {
  var P = [], i, j, k, L = 0, S = [], n = O.length;
  if (raw) S = O.slice();
  else for (i = 0; i < n; i++) {
    var a = O[i], b = O[(i + 1) % n], z = O[(i + n - 1) % n], q = function (w) { var d = Math.hypot(w[0] - a[0], w[1] - a[1]), m = Math.min(0.5, 22 / d); return [a[0] + (w[0] - a[0]) * m, a[1] + (w[1] - a[1]) * m]; }, s = q(z), e = q(b);
    for (j = 0; j <= 5; j++) { var v = j / 5; S.push([(1 - v) * (1 - v) * s[0] + 2 * v * (1 - v) * a[0] + v * v * e[0], (1 - v) * (1 - v) * s[1] + 2 * v * (1 - v) * a[1] + v * v * e[1]]); }
  }
  S.push(S[0]);
  for (i = 1; i < S.length; i++) L += Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]);
  var rest = 0, st = n0 ? L / n0 : 6;
  for (i = 1; i < S.length; i++) {
    var dx = S[i][0] - S[i - 1][0], dy = S[i][1] - S[i - 1][1], d = Math.hypot(dx, dy);
    for (k = rest; k < d && !(n0 && P.length >= n0); k += st) P.push([S[i - 1][0] + (dx * k) / d, S[i - 1][1] + (dy * k) / d, dy / d, -dx / d]);
    rest = k - d;
  }
  P.L = L;
  return P;
}
/* W.n = this many points and W.gn gusts however long the line is (a ring that changes its size must not jump), W.raw = the outline is round already, W.nf = the line alone */
function sgRange(c, W, col, u) {
  var P = sgEven(W.out, W.n, W.raw), O = W.out, i, j, L = P.L;
  var N = P.length, at = function (i, off) { var p = P[((Math.round(i) % N) + N) % N]; return [p[0] + p[2] * off, p[1] + p[3] * off]; };
  if (u <= 0) return;
  /* a breath of colour over the whole range, the space of the unit itself too */
  var A = W.a === undefined ? 1 : W.a; /* see-through as a whole */
  c.globalAlpha = 0.17 * KIT.seg(u, 0.1, 0.8) * A;
  c.fillStyle = col;
  sgPath(c, W.n ? P : O);
  if (!W.nf) c.fill();
  /* the wind line: long gusts that overlap, weave a little and end in a curl */
  var gust = W.gn || Math.max(6, Math.round(L / 118)), len = (N / gust) * 1.22, sh = (1 - KIT.ez(u)) * N * 0.4;
  [["#0f2530", 9, 0.5], [col, 6, 1], ["#ffffff", W.game ? 1 : 2, W.game ? 0.8 : 0.95]].forEach(function (lay) {
    for (i = 0; i < gust; i++) {
      var al = KIT.seg(u, (i / gust) * 0.55, (i / gust) * 0.55 + 0.35);
      if (al <= 0) continue;
      var s0 = (i * N) / gust + sh, pts = [], m = Math.round(len * al), side = i % 2 ? 1 : -1, last;
      for (j = 0; j <= m; j++) pts.push(at(s0 + j, side * (3 - 7 * (j / len)) + Math.sin(j * 0.42 + (W.gn ? i % 2 : i)) * 1.6));
      if (m > 4) {
        last = pts[pts.length - 1];
        var p2 = pts[pts.length - 4], ang = Math.atan2(last[1] - p2[1], last[0] - p2[0]);
        /* the curl turns outward */
        for (j = 1; j <= 9; j++) { ang -= 0.56; last = [last[0] + Math.cos(ang) * (6.4 - j * 0.42), last[1] + Math.sin(ang) * (6.4 - j * 0.42)]; pts.push(last); }
      }
      c.globalAlpha = lay[2] * Math.min(1, al * 2) * A;
      KIT.trail(c, pts, lay[0], lay[1]);
    }
  });
  c.globalAlpha = 1;
}
/* the whole scene; svg shows the map part with the figures, cv the weather on top, cb the weather behind the figures, cr the range (drawn only when it blows in) */
function surgeScene(svg, cv, cb, cr, W, o) {
  var ring = function (c) { return '<ellipse cy="-1" rx="30" ry="6.4" fill="' + c + '" fill-opacity=".35" stroke="#17121c" stroke-width="4"/><ellipse cy="-1" rx="30" ry="6.4" fill="none" stroke="' + c + '" stroke-width="2.2"/>'; };
  var id = W.sea ? "warship" : "foot", fz = W.sea ? 0.72 : 0.6;
  svg.innerHTML = "<g>" + ring(o.cs) + "</g><g>" + unitArt("storm", o.cs) + "</g><g>" + ring(o.ce) + "</g><g>" + unitArt(id, o.ce) + "</g>";
  var g = svg.children, on = [cb.getContext("2d"), cv.getContext("2d")];
  var draw = function (t) {
    var F = W.from, m = akf(t, [0.05, 0, 0.8, 1]), x = W.enter[0] + (W.at[0] - W.enter[0]) * m, y = W.enter[1] + (W.at[1] - W.enter[1]) * m, h = W.miss ? {} : ahurt(id, t, SURGE_HIT, 0), run = m > 0 && m < 1 ? Math.sin(t * 22) : 0;
    /* the wind shakes it, the lightning throws it back */
    var sw = abump(t, 1.6, 2, 2.6, 3.3) * Math.sin(t * 13), P = { x: h.x || 0, r: (h.r || 0) + sw * (W.sea ? 9 : 5), y: -Math.abs(run) * 5 + (W.sea ? sw * 4 : 0), k: { "k-ll": [run * 28, -7, 24], "k-lr": [-run * 28, 8, 24] } }, flip = W.at[0] > W.enter[0] ? 0 : 1;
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
  var range = function (u) {
    if (cr.width !== cv.width) { cr.width = cv.width; cr.height = cv.height; }
    var x = cr.getContext("2d"), k = cr.width / W.box[2];
    x.setTransform(k, 0, 0, k, -W.box[0] * k, -W.box[1] * k);
    x.clearRect(W.box[0], W.box[1], W.box[2], W.box[3]);
    x.lineCap = x.lineJoin = "round";
    sgRange(x, W, o.cs, u);
  };
  return {
    draw: draw, hit: SURGE_HIT, len: SURGE_LEN, rest: function () { draw(SURGE_LEN); },
    range: { draw: function (t) { range(t / 1.5); }, hit: 9, len: 1.5, rest: function () { range(1); } },
  };
}
