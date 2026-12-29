/* ===== Abilities outside normal attacks, and the evolutions of the Faceless One =====
   ABIL[id] = {g group, b button, n what happens, T length, hit moment for still pictures, box part of the map (picture coordinates),
     vs: names of versions (they get v = 0, 1 ..), cast: [[figure, side o / e, size, {clip: 1 = hidden below its feet}] ...] in drawing order,
     at(t, v) = for each figure {x, y feet on the map, f 1 / -1 way it looks, P pose, h 1 = not there, r = how much of its ring shows},
     bk / fx(c, t, v) = canvas behind / in front, in map coordinates, post(t, v, figures) = more to do with the drawings}.
   The game plays the same tables on real spaces and units (src/js/998-ability-play.js).
   abl(c, x, y, z, fn) = draw in figure units, 0,0 = the feet. Everything is worked out from t, nothing runs at rest, and at T the poses are the resting figures. */
var ABIL = {}, ABART = {}, AZ = { s: 0.537, m: 0.666, e: 0.831, b: 1.074 }, ABO = "#3f8fe0", ABE = "#d8574d";
function abl(c, x, y, z, fn) {
  var g = [ARG, ARA, ART]; ARG = ARA = ART = 0;
  c.save(); c.translate(x, y); c.scale(z, z); fn(c); c.restore(); c.globalAlpha = 1;
  ARG = g[0]; ARA = g[1]; ART = g[2];
}
/* where a point of a figure is on the map; F = its frame, z its size */
function abp(F, z, part, x, y) {
  var g = [ARG, ARA, ARZ, ARF], P = F.P || {}, q; ARG = ARA = 0; ARZ = ARF = 1; q = apt({ r: P.r, k: P.k }, part, x, y);
  ARG = g[0]; ARA = g[1]; ARZ = g[2]; ARF = g[3];
  return [F.x + F.f * z * (q[0] * (P.sx || 1) + (P.x || 0)), F.y + z * (q[1] * (P.sy || 1) + (P.y || 0))];
}
function abf(x, y, f, P, o) { return Object.assign({ x: x, y: y, f: f || 1, P: P || {} }, o); }
/* a Foot Soldier that runs (g = how much), gets hit (v = seconds after it), falls */
function abrun(t, g, i) { var s = Math.sin(t * 25 + (i || 0)) * g; return { y: -Math.abs(s) * 6, r: 7 * g, k: { "k-ll": [s * 36, -7, 24], "k-lr": [-s * 36, 8, 24], "k-spear": [22 * g, 28, 6] } }; }
function abhurt(v) { return v < 0 ? {} : { hu: v, x: -16 * akf(v, [0, 0, 0.1, 1, 0.6, 0]), y: -26 * abump(v, 0, 0.1, 0.12, 0.3), r: -20 * akf(v, [0, 0, 0.1, 1, 0.55, 0]) }; }
/* hu, ko = how long ago it was hit or fell: the game puts the real unit there, and it only falls when it was really destroyed */
function abfall(v) { return v < 0 ? {} : v > 1.15 ? { ko: v, o: 0 } : Object.assign({ ko: v }, DIE.foot.at(v)); }
function abflame(c, x, y, h, a, i, t, cols) { if (a <= 0) return; for (var j = 0; j < 5; j++) { var u = (t * 1.9 + KIT.rnd(i * 5 + j)) % 1; c.globalAlpha = a * (1 - u); eoval(c, x + (KIT.rnd(i * 5 + j + 40) - 0.5) * 12, y - u * h, 4.6 * (1 - u) + 0.8, 5.6 * (1 - u) + 0.8, cols[j % 3]); } c.globalAlpha = 1; }
/* a number that floats up */
function abnum(c, t, t0, x, y, s) { var u = KIT.seg(t, t0, t0 + 0.9); if (u <= 0 || u >= 1) return; c.save(); c.translate(x, y - 20 * KIT.ez(u)); c.scale(Math.min(1, u * 9), Math.min(1, u * 9)); c.globalAlpha = 1 - KIT.seg(u, 0.65, 1); c.font = "800 25px Alegreya Sans,system-ui,sans-serif"; c.textAlign = "center"; c.lineWidth = 5; c.strokeStyle = BA.o; c.strokeText(s, 0, 0); c.fillStyle = "#fff"; c.fillText(s, 0, 0); c.restore(); c.globalAlpha = 1; }
/* it gets dark all over the picture */
function abdark(c, W, a, x, y, col) { if (a <= 0) return; var G = c.createRadialGradient(x, y, 40, x, y, W[2] * 0.62); G.addColorStop(0, "rgba(" + col + ",.15)"); G.addColorStop(1, "rgba(" + col + ",.86)"); c.globalAlpha = a; c.fillStyle = G; c.fillRect(W[0], W[1], W[2], W[3]); c.globalAlpha = 1; }
var ABL = [180, 410, 480, 360], ABS = [690, 0, 480, 360], ABC = [270, 480, 260, 195], ABA = [262, 562], ABB = [400, 640], ABD = [516, 566], ABF = [528, 694];

/* ---------- Hydra ---------- */
(function () {
  var S = [[-46, -10], [-18, -14], [12, -8], [42, -12], [-32, 14], [4, 18], [34, 14]], AT = [0.86, 1.04, 1.22], HX = [-34, 4, 40];
  /* which head reaches a soldier: the one whose breath lands closest */
  var who = S.map(function (s) { var b = 0; HX.forEach(function (h, i) { if (Math.abs(h - s[0]) < Math.abs(HX[b] - s[0])) b = i; }); return b; });
  ABIL.hydra = {
    g: "Elites", b: "Hydra: flyby", n: "The Hydra flies low over an enemy army, and each head breathes down on it in turn: fire, ice and poison.", T: 2.5, hit: 1.1, box: ABL,
    cast: S.map(function () { return ["foot", "e", "s"]; }).concat([["hydra", "o", "e"]]),
    hy: function (t) {
      var u = KIT.seg(t, 0.12, 1.95); u = u * u * (3 - 2 * u) * 0.45 + u * 0.55;
      var h = Math.min(KIT.ez(KIT.seg(t, 0.1, 0.45)), 1 - KIT.ez(KIT.seg(t, 1.7, 2.02))), P = MOVE.hydra.at({ t: t * 0.62, T: 9, g: Math.min(KIT.seg(t, 0.1, 0.35), 1 - KIT.seg(t, 1.75, 1.95)), h: h, o: abump(t, 0, 0.09, 0.12, 0.25), b: abump(t, 1.98, 2.06, 2.12, 2.42) });
      P.y -= 34 * h;
      ["k-h0", "k-h1", "k-h2"].forEach(function (k, i) { var a = AT[i]; P.k[k][0] += akf(t, [a - 0.3, 0, a - 0.08, -20, a + 0.05, [58, 42, 30][i], a + 0.3, [52, 38, 26][i], a + 0.55, 0]); });
      P.k["k-jaw"] = [P.k["k-jaw"][0] + 26 * abump(t, 0.82, 0.88, 1.12, 1.24), -2, 6];
      return abf(ABA[0] + (ABD[0] - ABA[0]) * u, ABA[1] + (ABD[1] - ABA[1]) * u + 74 * Math.sin(u * 3.1416), 1, P);
    },
    at: function (t) { var me = this; return S.map(function (s, i) { var v = t - AT[who[i]] - 0.1 - 0.012 * i; return abf(ABB[0] + s[0], ABB[1] + s[1], -1, i === 1 || i === 5 ? abfall(v) : abhurt(v), { r: i === 1 || i === 5 ? 1 - KIT.seg(v, 0.7, 1.1) : 1 }); }).concat([me.hy(t)]); },
    bk: function (c, t) { var F = this.hy(t), h = Math.min(1, -(F.P.y || 0) / 40); if (h > 0) { c.globalAlpha = 0.34 * h; eoval(c, F.x, F.y, 40, 9, "#0a0a14"); c.globalAlpha = 1; } abl(c, ABA[0], ABA[1], AZ.e, function (c) { cdust(c, t, 0.12, 0, 0, 12, 50, 0.5); }); },
    fx: function (c, t) {
      var me = this, F = this.hy(t), M = [[36, -48], [68, -20], [70, 11]], i;
      for (i = 0; i < 3; i++) {
        var q = abp(F, AZ.e, "k-h" + i, M[i][0], M[i][1]), x = ABB[0] + HX[i], y = ABB[1] + 4;
        if (t > AT[i] - 0.3 && t < AT[i]) KIT.orb(c, q[0], q[1], 1 + 3.4 * KIT.seg(t, AT[i] - 0.3, AT[i]), HBR[i][1]);
        ebreath(c, t, AT[i], AT[i] + 0.5, q, x, y, HBR[i], i * 31, 22, 26);
        KIT.flash(c, t, AT[i] + 0.12, x, y - 14, 42, HBR[i][1], 0.32); KIT.burst(c, t, AT[i] + 0.12, x, y - 10, HBR[i], 13, 40, 0.55, 3.4); KIT.ring(c, t, AT[i] + 0.12, x, y, 40, HBR[i][1], 0.4, 3);
        /* what stays on the ground for a moment: flames, ice, bubbles */
        var a = abump(t, AT[i] + 0.15, AT[i] + 0.28, AT[i] + 0.7, AT[i] + 1.15); if (a > 0) for (var j = 0; j < 3; j++) {
          var X = x + (j - 1) * 15, Y = y + [2, -8, 6][j];
          if (i === 0) abflame(c, X, Y, 24, a, j, t, FIRE);
          else if (i === 1) { c.globalAlpha = a; c.beginPath(); c.moveTo(X - 5, Y); c.lineTo(X - 1 + j * 2, Y - 17 * a); c.lineTo(X + 6, Y); c.closePath(); c.fillStyle = j % 2 ? "#e8f8ff" : "#8ad0ff"; c.fill(); c.lineWidth = 1.4; c.strokeStyle = "#2d5f86"; c.stroke(); c.globalAlpha = 1; }
          else { c.globalAlpha = a * 0.8; eoval(c, X, Y, 10, 3.4, "#4fbf2a"); var u = (t * 1.8 + j * 0.37) % 1; c.globalAlpha = a * (1 - u); eoval(c, X, Y - 3 - 7 * u, 4 * u + 1, 4 * u + 1, "#c6ff8a", 1.6); c.globalAlpha = 1; }
        }
      }
      abl(c, ABD[0], ABD[1], AZ.e, function (c) { cdust(c, t, 2, 0, 0, 14, 58, 0.45); KIT.ring(c, t, 2, 0, 2, 84, "#f6ead0", 0.42, 5); });
    },
  };
})();

/* ---------- Juggernaut ---------- */
(function () {
  var S = [[-40, -10], [-10, -14], [22, -8], [-24, 14], [8, 16], [40, 10]], T0 = 1.06, T1 = 1.9;
  ABIL.jstrike = {
    g: "Elites", b: "Juggernaut: artillery", n: "The Juggernaut winds up its trebuchet and hurls a burning boulder over the next space into an army two spaces away.", T: 3.2, hit: 1.96, box: ABL,
    cast: [["juggernaut", "o", "e", { shape: "tre" }]].concat(S.map(function () { return ["foot", "e", "s"]; })),
    ju: function (t) { return abf(ABA[0] - 14, ABA[1] + 8, 1, t < 2.95 ? ATK.juggernaut.vs[1].at(t) : {}); },
    at: function (t) { return [this.ju(t)].concat(S.map(function (s, i) { var v = t - T1 - 0.01 * i, up = t < T1 ? 0.6 * abump(t, 1.35, 1.6, 1.8, 1.9) : 0, k = i === 1 || i === 4 || i === 2, P = k ? abfall(v) : abhurt(v); if (up) P = { y: -8 * Math.abs(Math.sin(t * 20 + i)) * up, r: -9 * up }; return abf(ABF[0] + s[0], ABF[1] + s[1], -1, P, { r: k ? 1 - KIT.seg(v, 0.7, 1.1) : 1 }); })); },
    bk: function (c, t) {
      var u = KIT.seg(t, T0, T1), x = ABF[0], y = ABF[1] + 2;
      /* the shadow on the target grows */
      if (u > 0.15 && u < 1) { c.globalAlpha = 0.5 * u; eoval(c, x, y, 8 + 30 * u, 3 + 9 * u, "#0a0a14"); c.globalAlpha = 1; }
      var a = afade(t, 2.7, 3.15) * (t > T1 ? 1 : 0); if (a > 0) { c.globalAlpha = a; eoval(c, x, y, 46, 14, "#4a3423"); eoval(c, x, y + 1.5, 36, 10, "#1b120e"); c.globalAlpha = 1; abl(c, x, y, 0.72, function (c) { ecrack(c, t, T1, 0, 86); }); }
    },
    fx: function (c, t) {
      var q = abp(this.ju(T0), AZ.e, "k-arm", -52, -2), u = KIT.seg(t, T0, T1), x = ABF[0], y = ABF[1], i, ps = [], j;
      abl(c, ABA[0] - 14, ABA[1] + 8, AZ.e, function (c) { cdust(c, t, 1.08, 0, 0, 10, 40, 0.6); });
      if (u > 0 && u < 1) {
        for (i = 11; i >= 0; i--) ps.push(KIT.arcPos(Math.max(0, u - i * 0.022), q[0], q[1], x, y - 8, 96));
        var p = ps[11], r = 9 + 7 * Math.sin(u * 3.14);
        for (i = 0; i < 8; i++) { var w = Math.max(0, u - 0.03 - i * 0.045), s = KIT.arcPos(w, q[0], q[1], x, y - 8, 96); if (w > 0) { c.globalAlpha = 0.34 * (1 - i / 8); eoval(c, s[0], s[1] - i * 1.4, 7 + i, 7 + i, "#6d6a72"); } }
        c.globalAlpha = 0.5; KIT.trail(c, ps, "#ff4a1a", r * 1.7); c.globalAlpha = 0.85; KIT.trail(c, ps.slice(5), "#ffb03a", r); c.globalAlpha = 1;
        KIT.flash(c, 0.25, 0, p[0], p[1], r * 2.8, "#ff8a1e", 1); astone(c, p[0], p[1], r, u * 9);
      }
      abl(c, x, y, 0.78, function (c) {
        eboom(c, t, T1, 0, -14, 74); ebits(c, t, T1, 0, -14, 10, 112, 0.95, function (i) { astone(c, 0, 0, 7 - (i % 4), 0); });
        KIT.ring(c, t, T1, 0, 0, 104, "#ffd27a", 0.55, 7); KIT.ring(c, t, T1 + 0.1, 0, 0, 74, "#fff", 0.45, 4); cdust(c, t, T1 + 0.03, 0, 0, 16, 96, 0.8);
        for (j = 0; j < 6; j++) abflame(c, [-46, -24, 0, 22, 44, 8][j], [2, 10, -4, 11, 0, 5][j], 34, abump(t, T1 + 0.08, T1 + 0.25, 2.65, 3.1), j, t, FIRE);
      });
    },
  };
  /* the parts of both shapes are moved here by t, with the same resting places as the rules .ram and .tre of the page */
  var J = { fr: [8, 0], top: [8, 0] }, set = function (e, tr, o) { e.style.transform = tr; e.style.opacity = o; };
  var fold = function (a) { return ["translateY(" + (8 * (1 - a)).toFixed(2) + "px) scaleY(" + (0.02 + 0.98 * a).toFixed(3) + ")", a > 0.04 ? 1 : 0]; };
  ABIL.jswitch = {
    g: "Elites", b: "Juggernaut: switch shape", vs: ["To artillery", "To ram"], n: ["The Juggernaut pulls in its ram, folds down its roof, drives stakes into the ground and puts up the trebuchet.", "The Juggernaut folds up its trebuchet, pulls out the stakes, raises its roof and pushes out the ram."], T: 2, hit: 1, box: ABC,
    cast: [["juggernaut", "o", "e"]],
    at: function (t, v) { var d = v ? 1.62 : 1.0, j = abump(t, d, d + 0.05, d + 0.06, d + 0.2), h = Math.sin(t * 70) * abump(t, 0.1, 0.3, 1.5, 1.75) * 0.8; return [abf(400, 645, 1, { x: h, y: 3 * j, sy: 1 - 0.05 * j, k: { "k-wheel": [t > 0.05 && t < 1.8 ? 10 * h : 0, 0, 0] } })]; },
    post: function (t, v, g) {
      var q = function (a, b) { return KIT.seg(t, a, b); }, e = function (n) { return g[0].querySelector(".j-" + n); }, bk = function (u) { return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2); }, f, r, s, tp, a;
      if (!v) { r = 1 - KIT.ez(q(0.08, 0.42)); tp = 1 - KIT.ez(q(0.34, 0.74)); s = Math.pow(q(0.84, 1), 2); f = bk(q(0.98, 1.4)); a = bk(q(1.3, 1.82)); }
      else { a = 1 - KIT.ez(q(0.08, 0.5)); f = 1 - KIT.ez(q(0.44, 0.8)); s = 1 - KIT.ez(q(0.74, 0.96)); tp = bk(q(0.94, 1.34)); r = bk(q(1.3, 1.64)); }
      var F = fold(f), P = fold(tp); set(e("fr"), F[0], F[1]); set(e("top"), P[0], P[1]);
      set(e("arm"), "translate(4px," + (8 - 52 * a).toFixed(1) + "px) rotate(" + (41 * (1 - a)).toFixed(1) + "deg) scale(" + (0.5 + 0.5 * a).toFixed(3) + ") translate(-4px,44px)", a > 0.04 ? 1 : 0);
      set(e("st"), "translateY(" + (-20 * (1 - s)).toFixed(1) + "px)", s > 0.05 ? 1 : 0); set(e("ram"), "translate(" + (-40 * (1 - r)).toFixed(1) + "px," + (2 * (1 - r)).toFixed(1) + "px) scale(" + (0.7 + 0.3 * r).toFixed(3) + ")", r > 0.05 ? 1 : 0);
    },
    fx: function (c, t, v) {
      abl(c, 400, 645, AZ.e, function (c) {
        (v ? [[0.5, 0, -44], [0.8, -20, -30], [1.34, 0, -46], [1.62, 48, -26]] : [[0.42, 38, -26], [0.74, 0, -36], [1, -50, -4], [1.02, 50, -4], [1.4, 4, -84]]).forEach(function (q) { chit(c, t, q[0], q[1], q[2]); });
        cdust(c, t, v ? 0.8 : 1, -50, 0, 7, 24, 0.45); cdust(c, t, v ? 0.82 : 1.02, 50, 0, 7, 24, 0.45); KIT.ring(c, t, v ? 1.64 : 1.02, 0, 0, 76, DUST, 0.4, 5);
        for (var i = 0; i < 9; i++) apuff(c, t, (v ? 1.25 : 0.1) + i * 0.045, i % 2 ? -34 : -20, (v ? -108 : -100) - i * 4, 4, 15, "#eeebf2", 0.55);
      });
    },
  };
})();

/* ---------- General and Lich ---------- */
(function () {
  var S = [[-62, 4], [-34, -12], [38, -12], [64, 4], [0, 26]], O = [1, 2, 0, 3, 4];
  ABIL.general = {
    g: "Elites", b: "General: muster", n: "The General lifts the banner and calls. Five Foot Soldiers march in, fall into line and stamp their spears.", T: 1.9, hit: 1.5, box: ABL,
    cast: [["foot", "o", "s"], ["foot", "o", "s"], ["general", "o", "e"], ["foot", "o", "s"], ["foot", "o", "s"], ["foot", "o", "s"]],
    at: function (t) {
      var q = abump(t, 0.08, 0.3, 0.62, 0.95), w = Math.sin(t * 15) * q, st = abump(t, 1.38, 1.46, 1.5, 1.62);
      var G = abf(ABB[0], ABB[1], 1, { y: -4 * q, r: -5 * q, k: { "k-flag": [-7 * q + 3 * w, -40, 42, 0, -15 * q - 4 * st], "k-sword": [-34 * q, 27, -4, 0, -9 * q], "k-cape": [7 * w + 5 * q, 0, -12], "k-head": [-9 * q, 0, -14], "k-shield": [0, 0, 0, -3 * q, 0] } });
      var A = [0, 1, 2, 3, 4].map(function (i) { var s = S[O[i]], a = 0.32 + i * 0.09, u = KIT.seg(t, a, a + 0.85), e = 1 - (1 - u) * (1 - u) * (0.35 + 0.65 * (1 - u)), g = u > 0 && u < 1 ? 1 - KIT.seg(u, 0.8, 1) * 0.6 : 0, P = abrun(t, g, i), x = ABB[0] - 190 + 14 * i, y = ABB[1] + [-26, -8, 6, 14, 24][i]; P.o = KIT.seg(u, 0, 0.12); if (t > 1.3) { var k = abump(t, 1.34, 1.44, 1.46, 1.52); P.k = { "k-spear": [0, 28, 6, 0, -16 * k] }; P.y = 0; P.r = 0; } return abf(x + (ABB[0] + s[0] - x) * e, y + (ABB[1] + s[1] - y) * e, 1, P, { r: P.o }); });
      return [A[0], A[1], G, A[2], A[3], A[4]];
    },
    fx: function (c, t) {
      var F = this.at(t), q = abp(F[2], AZ.e, "k-head", 12, -32), i; bhowl(c, t, 0.22, q[0], q[1], 74, "#ffd877", -0.35); bhowl(c, t, 0.22, q[0], q[1], 74, "#ffd877", 3.5);
      [0, 1, 3, 4, 5].forEach(function (j, n) { var a = F[j]; for (i = 0; i < 4; i++) { var t0 = 0.4 + n * 0.09 + i * 0.17, b = ABIL.general.at(t0)[j]; if (t > t0 && t < t0 + 0.45) mvPuffAt(c, t, t0, b.x, b.y, 6, DUST, 0.42); } abl(c, a.x, a.y, AZ.s, function (c) { cdust(c, t, 1.52, 28, 0, 6, 18, 0.34); }); });
      KIT.ring(c, t, 1.52, ABB[0], ABB[1] + 4, 104, "#ffd877", 0.36, 4); abnum(c, t, 1.0, ABB[0], ABB[1] - 92, "+5");
    },
  };
  var L = [[-56, 20], [2, 30], [58, 18]];
  ABIL.lich = {
    g: "Elites", b: "Lich: raise the dead", n: "The Lich lifts its staff. The ground cracks open in green light, and hands of bone push fallen soldiers back out of their graves.", T: 2.2, hit: 1.2, box: ABL,
    cast: [["lich", "o", "e"], ["foot", "o", "s", { clip: 1 }], ["foot", "o", "s", { clip: 1 }], ["foot", "o", "s", { clip: 1 }]],
    at: function (t) {
      var u = abump(t, 0.05, 0.36, 1.4, 1.95), w = Math.sin(t * 9) * u;
      return [abf(ABB[0], ABB[1] - 12, 1, { y: -10 * u + 1.5 * w, k: { "k-staff": [4 * u, 15, -3, 0, -17 * u], "k-hand": [-34 * u + 4 * w, -15, -3, 0, -10 * u], "k-halo": [Math.sin(t * 6) * 9 * u, 0, -30, 0, 0, 1 + 0.18 * u], "k-skull": [-6 * u, 0, -14, 0, -2 * u], "k-bones": [0, 46, 42, 0, 0, Math.max(0.001, 1 - KIT.seg(t, 0.05, 0.3) + KIT.seg(t, 1.8, 2.1))] } })]
        .concat(L.map(function (s, i) { var a = 0.78 + i * 0.13, h = KIT.seg(t, a, a + 0.72), y = 124 * (1 - akf(h, [0, 0, 0.26, 0.46, 0.36, 0.42, 0.64, 0.8, 0.72, 0.77, 1, 1])), j = h > 0 && h < 1 ? Math.sin(t * 52) * 3 : 0; return abf(ABB[0] + s[0], ABB[1] + s[1], 1, { x: j * 0.6, y: y, r: j + 14 * (1 - h) * (i % 2 ? 1 : -1), o: h > 0 ? 1 : 0, k: { "k-helm": [16 * abump(t, a + 0.68, a + 0.78, a + 0.8, a + 0.95), 0, -30], "k-arm": [0, 0, 0, 0, -12 * (1 - h)] } }, { r: KIT.seg(h, 0.7, 1) }); }));
    },
    bk: function (c, t) {
      var F = this.at(t)[0], q = [ABB[0] + 10, ABB[1] - 12];
      L.forEach(function (s, i) {
        var x = ABB[0] + s[0], y = ABB[1] + s[1], a = 0.42 + i * 0.13, u = KIT.seg(t, a, a + 0.32), g = abump(t, a + 0.26, a + 0.46, 1.6 + i * 0.1, 2 + i * 0.06), P = [], k; if (u > 0 && t < a + 0.7) { for (k = 0; k <= 9; k++) { var w = u * k / 9; P.push([q[0] + (x - q[0]) * w, q[1] + (y - q[1]) * w + Math.sin(w * 15 + i) * 4]); } c.globalAlpha = 1 - KIT.seg(t, a + 0.4, a + 0.7); KIT.trail(c, P, "#2f5a1a", 6); KIT.trail(c, P, "#a8ff5a", 2.8); c.globalAlpha = 1; }
        abl(c, x, y, AZ.s * 1.1, function (c) { if (g > 0) { c.globalAlpha = 0.5 * g; eoval(c, 0, 0, 62 * g, 15 * g, "#6fbf33"); chole(c, g, 46); c.globalAlpha = 0.7 * g; eoval(c, 0, 1, 26 * g, 5 * g, "#a8ff5a"); } ecrack(c, t, a + 0.26, 0, 74, "#2c3a18"); });
      });
    },
    fx: function (c, t) {
      var F = this.at(t), q = abp(F[0], AZ.e, "k-staff", 34, -40), g = abump(t, 0.12, 0.38, 1.2, 1.7), i;
      if (g > 0) { KIT.flash(c, 0.3, 0, q[0], q[1], 34 * g, "#a8ff5a", 1); for (i = 0; i < 7; i++) { var u = (t * 1.3 + i / 7) % 1, w = i * 0.9 + t * 4; c.globalAlpha = g * (1 - u); eoval(c, q[0] + Math.cos(w) * 22 * u, q[1] - 26 * u + Math.sin(w) * 6, 2.4, 2.4, "#c9ff8a"); } c.globalAlpha = 1; }
      L.forEach(function (s, i) {
        var a = 0.78 + i * 0.13, f = F[i + 1], h = KIT.ez(KIT.seg(t, a - 0.16, a + 0.06)) * (1 - KIT.ez(KIT.seg(t, a + 0.62, a + 0.95)));
        abl(c, ABB[0] + s[0], ABB[1] + s[1], AZ.s, function (c) { ehand(c, -30, 6, h, 1.15, 1, KIT.seg(t, a + 0.05, a + 0.2), 1); ehand(c, 32, 7, h * 0.94, 1.1, -1, KIT.seg(t, a + 0.1, a + 0.24), 1); ehand(c, 6, 10, h * 0.5, 0.95, i % 2 ? 1 : -1, 0.3, 1); cbit(c, t, a - 0.1, 0, 0, 7, 58, 0.7, function (k) { cstone(c, 4 + (k % 3), "#5b4a36", "#2c2118"); }); KIT.burst(c, t, a + 0.7, 0, -30, ["#8ee04a", "#dcffb0"], 9, 44, 0.45, 4); });
        /* green light in the eyes, which goes out */
        var e = abump(t, a + 0.3, a + 0.5, 1.75, 2.1), p = abp(f, AZ.s, "", 3, -30); if (e > 0 && f.P.y < 50) KIT.flash(c, 0.2, 0, p[0], p[1], 10 * e, "#b8ff5a", 1);
      });
      abnum(c, t, 1.3, ABB[0], ABB[1] - 100, "+3");
    },
  };
})();

/* ---------- Airship ---------- */
(function () {
  var S = [[-34, 2], [6, 14], [44, -2]];
  /* a parachute in the colour of the owner, x, y = the hands, u = how far open */
  var chute = function (c, x, y, u, a, w) {
    if (u <= 0.02 || a <= 0) return; var R = 25 * u, H = 17 * (0.5 + 0.5 * u), Y = y - 34; c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(w); c.translate(-x, -y);
    [-1, -0.4, 0.4, 1].forEach(function (k) { KIT.trail(c, [[x, y], [x + R * k, Y]], "#17121c", 1.2); });
    c.beginPath(); c.moveTo(x - R, Y); c.bezierCurveTo(x - R, Y - H * 1.35, x + R, Y - H * 1.35, x + R, Y); c.quadraticCurveTo(x + R * 0.7, Y - 4, x + R * 0.36, Y); c.quadraticCurveTo(x, Y - 4, x - R * 0.36, Y); c.quadraticCurveTo(x - R * 0.7, Y - 4, x - R, Y); c.closePath(); c.fillStyle = ABO; c.fill(); c.save(); c.clip(); c.fillStyle = "#f4f7fb"; c.beginPath(); c.moveTo(x - R * 0.36, Y + 1); c.quadraticCurveTo(x - R * 0.3, Y - H, x, Y - H * 1.1); c.quadraticCurveTo(x + R * 0.3, Y - H, x + R * 0.36, Y + 1); c.fill(); c.restore(); c.lineWidth = 2; c.strokeStyle = BA.o; c.stroke(); c.restore(); c.globalAlpha = 1;
  };
  ABIL.airship = {
    g: "Elites", b: "Airship: drop", n: "The Airship leans over the border of the next space, and its soldiers jump off and sail down on parachutes.", T: 2.6, hit: 1.25, box: ABL,
    cast: [["foot", "o", "s"], ["foot", "o", "s"], ["foot", "o", "s"], ["airship", "o", "e"]],
    air: function (t) { var h = abump(t, 0, 0.45, 1.6, 2.45), g = abump(t, 0.05, 0.3, 0.42, 0.62) - abump(t, 1.6, 1.85, 2.1, 2.4), w = Math.sin(t * 5.5) * h, d = abump(t, 0.5, 0.62, 1.1, 1.4); return abf(ABA[0] + 82 * h, ABA[1] + 26 * h, 1, { y: -50 * h + 3 * w, r: 6 * g + 1.6 * w + 5 * d, k: { "k-prop": [t * 1500 * (t < 2.45 ? h : 0), 0, 0], "k-hull": [-5 * g + 2.4 * w + 5 * d, 0, -10], "k-ropes": [-2 * g, 0, -14] } }); },
    /* one soldier: out of the hull, falls a little, the parachute opens, glides down */
    man: function (t, i) {
      var a = 0.56 + i * 0.22, u = KIT.seg(t, a, a + 1.1), o = abp(this.air(a), AZ.e, "k-hull", 14, 12), x1 = ABB[0] + S[i][0], y1 = ABB[1] + S[i][1], h = akf(u, [0, 0, 0.3, 0.36, 1, 1]), e = KIT.seg(t, a + 1.1, a + 1.35), w = Math.sin(t * 6 + i * 2) * 9 * abump(u, 0.2, 0.4, 0.85, 1);
      /* the way over the ground and the height above it */
      return { u: u, a: a, w: w, F: abf(o[0] + (x1 - o[0]) * (0.75 * KIT.ez(Math.min(1, u * 1.7)) + 0.25 * u), o[1] + (y1 - o[1]) * h - 12 * Math.sin(KIT.seg(u, 0, 0.24) * 3.14), 1, { o: t < a ? 0 : KIT.seg(u, 0, 0.05), r: w + 8 * abump(e, 0, 0.2, 0.3, 1), y: 0, sy: 1 - 0.14 * abump(e, 0, 0.2, 0.3, 0.8), k: u > 0 && u < 1 ? { "k-ll": [18 * Math.sin(t * 9 + i), -7, 24], "k-lr": [-18 * Math.sin(t * 9 + i), 8, 24], "k-spear": [10, 28, 6] } : {} }, { r: KIT.seg(u, 0.9, 1) }) };
    },
    at: function (t) { var me = this; return [0, 1, 2].map(function (i) { return me.man(t, i).F; }).concat([this.air(t)]); },
    bk: function (c, t) { var F = this.air(t), h = Math.min(1, -F.P.y / 40), me = this; if (h > 0) { c.globalAlpha = 0.32 * h; eoval(c, F.x, F.y + 3, 38, 8, "#0a0a14"); } [0, 1, 2].forEach(function (i) { var m = me.man(t, i); if (m.u > 0 && m.u < 1) { c.globalAlpha = 0.34 * m.u; eoval(c, m.F.x, ABB[1] + S[i][1], 7 + 11 * m.u, 2 + 3 * m.u, "#0a0a14"); } }); c.globalAlpha = 1; },
    fx: function (c, t) {
      var me = this; [0, 1, 2].forEach(function (i) { var m = me.man(t, i), op = akf(m.u, [0.24, 0, 0.42, 1.12, 0.5, 1]), e = KIT.seg(t, m.a + 1.1, m.a + 1.42), x = m.F.x, y = m.F.y - 36; if (m.u > 0.24 && e < 1) chute(c, x - 10 * e, y + 26 * e, op * (1 + 0.25 * e), 1 - e, (m.w / 57) * 0.8 - 0.9 * e); abl(c, ABB[0] + S[i][0], ABB[1] + S[i][1], AZ.s, function (c) { cdust(c, t, m.a + 1.1, 0, 0, 7, 28, 0.4); }); });
      abl(c, ABA[0], ABA[1], AZ.e, function (c) { cdust(c, t, 0.1, 0, 0, 7, 32, 0.45); });
    },
  };
})();

/* ---------- Raider and Infiltrator ---------- */
(function () {
  var C = [398, 646], R = [ABD[0] + 6, ABD[1] + 4], TP = [262, 566], dist = function (p) { return Math.hypot(p[0] - C[0], (p[1] - C[1]) / 0.62); }, SW = function (t) { return 246 * KIT.ez(KIT.seg(t, 0.55, 1.25)); };
  var when = function (p) { for (var t = 0.55; t < 1.3; t += 0.01) if (SW(t) >= dist(p)) return t; return 1.3; }, tR = when(R), tT = when(TP);
  ABIL.raider = {
    g: "Elites", b: "Raider: reveal", n: "The Raider rears up and whistles. A ring of golden light runs over the land and shows hidden units and traps.", T: 2, hit: 1.4, box: ABL,
    cast: [["rogue", "e", "s"], ["raider", "o", "e"]],
    at: function (t) {
      var q = abump(t, 0.08, 0.36, 0.72, 1), k = Math.sin(t * 24) * q, v = KIT.seg(t, tR, tR + 0.3), j = abump(t, tR, tR + 0.12, tR + 0.14, tR + 0.34);
      return [abf(R[0], R[1], -1, { o: 0.05 + 0.95 * v, y: -20 * j, r: -8 * j }, { r: v }), abf(C[0], C[1], 1, { r: -28 * q, k: { "k-l2": [-46 * q + 18 * k, 12, 12], "k-l4": [-62 * q - 18 * k, 20, 10], "k-rider": [16 * q, -4, -4], "k-sword": [-52 * q, 5, -18, 0, -9 * q], "k-flag": [-9 * q + 8 * Math.sin(t * 17) * q, -30, 8], "k-hat": [-10 * q, 0, -42, 0, -6 * q] } })];
    },
    bk: function (c, t) {
      var r = SW(t), a = 1 - KIT.seg(t, 1.15, 1.45); if (r > 2 && a > 0) { c.save(); c.translate(C[0], C[1]); c.scale(1, 0.62); var G = c.createRadialGradient(0, 0, r * 0.55, 0, 0, r); G.addColorStop(0, "rgba(255,216,119,0)"); G.addColorStop(1, "rgba(255,216,119,.55)"); c.globalAlpha = a; c.fillStyle = G; c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fill(); eoval(c, 0, 0, r, r, "#17121c", 7); eoval(c, 0, 0, r, r, "#ffd877", 4); c.restore(); c.globalAlpha = 1; }
      /* the trap in the ground */
      var u = KIT.seg(t, tT, tT + 0.25); if (u > 0) { c.globalAlpha = u; eoval(c, TP[0], TP[1], 34, 11, "#5f4a34"); eoval(c, TP[0], TP[1] + 1, 28, 8, "#1c1210"); for (var i = 0; i < 6; i++) { var x = TP[0] - 20 + i * 8, y = TP[1] + 5 - (i % 2) * 3, h = 17 * akf(u, [0, 0.2, 0.7, 1.2, 1, 1]); c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x, y - h); c.lineTo(x + 3, y); c.closePath(); c.fillStyle = "#c9b394"; c.fill(); c.lineWidth = 1.3; c.strokeStyle = BA.o; c.stroke(); } c.globalAlpha = 1; }
    },
    fx: function (c, t) {
      var q = abp(this.at(t)[1], AZ.e, "k-rider", 14, -36); bhowl(c, t, 0.3, q[0], q[1], 40, "#fff3c0", -0.5);
      [[R[0], R[1] - 58, tR], [TP[0], TP[1] - 34, tT]].forEach(function (p) { var u = akf(t, [p[2] + 0.02, 0, p[2] + 0.16, 1.25, p[2] + 0.26, 1]) * (1 - KIT.seg(t, 1.8, 2)); if (u > 0) { c.save(); c.translate(p[0], p[1]); c.scale(u, u); [[BA.o, 8.6], ["#ffd84a", 4.6]].forEach(function (k) { KIT.trail(c, [[0, -13], [0, -3]], k[0], k[1]); KIT.trail(c, [[0, 5], [0, 5.1]], k[0], k[1]); }); c.restore(); } KIT.burst(c, t, p[2], p[0], p[1] + 28, ["#ffd877", "#fff"], 10, 30, 0.45, 2.8); });
      abl(c, C[0], C[1], AZ.e, function (c) { cdust(c, t, 0.98, 24, 0, 9, 30, 0.42); });
    },
  };
  var E = [["foot", -46, -4], ["fighter", 50, -6], ["foot", -26, 24], ["foot", 34, 26]], D = [ABD[0], ABD[1]];
  ABIL.infiltrator = {
    g: "Elites", b: "Infiltrator: slip away", n: "The Infiltrator drops a smoke bomb in the middle of a fight. The enemies strike at smoke, footprints run off, and it steps out of the shadow one space away.", T: 2.2, hit: 0.72, box: ABL,
    cast: [[E[0][0], "e", "s"], [E[1][0], "e", "s"], ["infiltrator", "o", "e"], [E[2][0], "e", "s"], [E[3][0], "e", "s"], ["infiltrator", "o", "e"]],
    at: function (t) {
      var th = abump(t, 0.05, 0.16, 0.2, 0.32), g = 1 - KIT.seg(t, 0.3, 0.42), n = KIT.ez(KIT.seg(t, 1.46, 1.86)), q = KIT.ez(KIT.seg(t, 1.6, 2.02));
      var en = E.map(function (e, i) { var f = e[1] < 0 ? 1 : -1, a = 0.52 + (i % 3) * 0.08, l = abump(t, a, a + 0.1, a + 0.14, a + 0.34), w = t > 1.05 && t < 1.95 ? Math.sin((t - 1.05) * 7 + i * 1.7) : 0, P = i === 1 ? { x: 20 * l, r: 8 * l, k: { "k-lance": [14 * l, -26, -10] } } : { x: 20 * l, r: 9 * l, k: { "k-spear": [84 * abump(t, a - 0.18, a, a + 0.2, a + 0.42), 28, 6, 12 * l] } }; if (Math.abs(w) > 0.1 && i !== 1) P.r = 4 * w; return abf(ABB[0] + e[1], ABB[1] + e[2], w < -0.45 ? -f : f, P); });
      return [en[0], en[1], abf(ABB[0], ABB[1] + 4, 1, { o: g, y: 9 * abump(t, 0.12, 0.26, 0.4, 0.5), sy: 1 - 0.1 * abump(t, 0.12, 0.26, 0.4, 0.5), k: { "k-dag": [-70 * th, -13, -4, 0, -10 * th], "k-cape": [8 * th, 0, -10] } }, { r: g }), en[2], en[3], abf(D[0], D[1], 1, { y: 7 * (1 - n), k: { "k-cape": [6 * Math.sin(t * 11) * (1 - n), 0, -10, 0, 0, 1, 1, n], "k-rest": [0, 0, 0, 0, 0, 1, 1, n], "k-ll": [0, -7, 24, 0, 0, 1, 1, n], "k-lr": [0, 8, 24, 0, 0, 1, 1, n], "k-tr": [0, 0, 0, 0, 0, 1, 1, KIT.seg(t, 1.7, 2)], "k-bow": [360 * q, 13, -6, 0, 0, 1, 1, n], "k-bolt": [0, 0, 0, 0, 0, 1, 1, n], "k-dag": [-26 * abump(t, 1.7, 1.86, 1.92, 2.12), -13, -4, 0, 0, 1, 1, n], }, o: t > 1.44 ? 1 : 0 }, { r: n })];
    },
    bk: function (c, t) {
      /* glowing footprints that its allies can follow */
      for (var i = 0; i < 12; i++) { var u = i / 11, t0 = 0.72 + i * 0.07, a = KIT.seg(t, t0, t0 + 0.06) * (1 - KIT.seg(t, 1.75 + i * 0.02, 2.05 + i * 0.012)), x = ABB[0] + 18 + (D[0] - ABB[0] - 26) * u, y = ABB[1] + (D[1] - ABB[1]) * u + (i % 2 ? 5 : -5) + 20 * Math.sin(u * 3.14); if (a <= 0) continue; c.globalAlpha = 0.42 * a; eoval(c, x, y, 8 + 7 * (1 - KIT.seg(t, t0, t0 + 0.2)), 4.4, "#6dff9a"); c.globalAlpha = a; eoval(c, x, y, 8, 4, "#1d5c36"); eoval(c, x, y, 6.2, 2.7, "#c6ffd8"); } c.globalAlpha = 1;
    },
    fx: function (c, t) {
      abl(c, ABB[0], ABB[1] + 4, 0.8, function (c) { var b = KIT.seg(t, 0.17, 0.26); if (b > 0 && b < 1) eball(c, -22 + 10 * b, -30 + 28 * b, 4.6); KIT.flash(c, t, 0.26, 0, -10, 56, "#e8fff0", 0.2); [0, 1, 2].forEach(function (i) { bsmoke(c, t, 0.26 + i * 0.09, (i - 1) * 14, -18 - i * 16, 13, 50 - i * 6, 0.95); }); KIT.slash(c, t, 0.58, 6, -34, "#fff", 0.3, 60, 0.22); KIT.slash(c, t, 0.68, -4, -26, "#fff", -0.4, 56, 0.22); });
      var e = abump(t, 1.36, 1.46, 1.62, 1.8); if (e > 0) { c.globalAlpha = 0.5 * e; eoval(c, D[0], D[1] - 40, 26, 42, "#12141e"); c.globalAlpha = 1; } abl(c, D[0], D[1], 0.7, function (c) { bsmoke(c, t, 1.42, 0, -20, 9, 40, 0.6); });
    },
  };
})();

/* ---------- Archmage ---------- */
ABIL.archmage = {
  g: "Elites", b: "Archmage: choose a school", vs: ["Evocation", "Abjuration", "Enchantment", "Divination"], n: ["Evocation: the orb of fire rises and bursts, and flames run around the Archmage.", "Abjuration: the orb of ice rises and spreads a barrier over the whole space.", "Enchantment: the orb of wind rises, and a whirl lifts the Archmage off the ground.", "Divination: the orb of stars rises and opens as an eye, and a card falls out of it."], T: 1.6, hit: 0.95, box: ABC, X: 400, Y: 655,
  cast: [["archmage", "o", "e"]],
  at: function (t, v) {
    var u = abump(t, 0.02, 0.32, 1.1, 1.52), k = { "k-ring": [t * 200 * u, 0, -14, 0, 0, 1 + 0.14 * u], "k-hat": [6 * abump(t, 0.5, 0.62, 0.7, 0.95), 0, -30, 0, -9 * abump(t, 0.6, 0.7, 0.76, 0.96)], "k-book": [0, 0, 22, 0, -5 * u, 1 + 0.14 * u] }, i;
    k["k-ring"][0] = t * 200 * u; for (i = 0; i < 4; i++) { var a = i * 1.571 + t * 8, r = u, X = Math.cos(a) * 46, Y = -8 + Math.sin(a) * 15, m = i === v ? KIT.ez(KIT.seg(t, 0.36, 0.6)) : 0, b = i === v ? KIT.seg(t, 0.6, 0.66) : 0, q = i === v ? KIT.seg(t, 1.2, 1.5) : 0, dx = (X - AOP[i][0]) * r * (1 - m) + (0 - AOP[i][0]) * m, dy = (Y - AOP[i][1]) * r * (1 - m) + (-84 - AOP[i][1]) * m; k["k-orb" + (i ? ":" + i : "")] = q > 0 ? [0, 0, 0, 0, 0, Math.max(0.001, akf(q, [0, 0, 0.7, 1.4, 1, 1]))] : [0, 0, 0, dx, dy, Math.max(0.001, (1 + 0.7 * m) * (1 - b) * (i === v ? 1 : 1 - 0.35 * u))]; }
    return [abf(this.X, this.Y, 1, { y: -8 * u - (v === 2 ? 15 * abump(t, 0.6, 0.85, 1.15, 1.5) : 0), r: v === 2 ? 5 * Math.sin(t * 13) * abump(t, 0.6, 0.8, 1.1, 1.4) : 0, k: k })];
  },
  bk: function (c, t, v) { var a = abump(t, 0.62, 0.8, 1.15, 1.5), me = this; abl(c, this.X, this.Y, AZ.e, function (c) { if (a > 0) { c.globalAlpha = 0.5 * a; eoval(c, 0, 0, 66 * a, 15 * a, ACOL[v][0]); c.globalAlpha = 1; } if (v === 0) for (var i = 0; i < 6; i++) abflame(c, -62 + i * 25, -8 - (i % 2) * 5, 42, a, i, t, FIRE); if (v === 1) dome(c, a, t, 1); if (v === 2) for (var j = 0; j < 4; j++) wind(c, j, t, a, 1); }); function dome(c, a) { if (a <= 0) return; c.globalAlpha = 0.3 * a; c.fillStyle = "#63c7ff"; c.beginPath(); c.ellipse(0, 0, 78 * a, 104 * a, 0, 3.1416, 6.2832); c.ellipse(0, 0, 78 * a, 18 * a, 0, 0, 3.1416); c.fill(); c.globalAlpha = 1; } function wind(c, j, t, a) { ABIL.archmage.wind(c, j, t, a, 1); } },
  wind: function (c, j, t, a, back) { if (a <= 0) return; var y = -10 - j * 22, r = (34 + j * 11) * (0.6 + 0.4 * a), s = t * 13 + j * 1.3; c.globalAlpha = 0.85 * a; for (var k = 0; k < 2; k++) { var P = [], i; for (i = 0; i <= 15; i++) { var q = s + k * 3.14 + i * 0.17; if (Math.sin(q) > 0 === !!back) { if (P.length > 1) KIT.trail(c, P, k ? "#e6ffd8" : "#7fdc6a", 4.4); P = []; continue; } P.push([Math.cos(q) * r, y + Math.sin(q) * r * 0.26]); } if (P.length > 1) KIT.trail(c, P, k ? "#e6ffd8" : "#7fdc6a", 4.4); } c.globalAlpha = 1; },
  fx: function (c, t, v) {
    var a = abump(t, 0.62, 0.8, 1.15, 1.5), w = this.wind;
    abl(c, this.X, this.Y, AZ.e, function (c) {
      var g = abump(t, 0.4, 0.58, 0.6, 0.68), i; if (g > 0) KIT.flash(c, 0.25, 0, 0, -92, 40 * g, ACOL[v][0], 1);
      KIT.flash(c, t, 0.62, 0, -92, 74, ACOL[v][1], 0.28); KIT.burst(c, t, 0.62, 0, -92, ACOL[v], 18, 66, 0.55, 4.6); KIT.ring(c, t, 0.68, 0, 0, 84, ACOL[v][0], 0.45, 5);
      if (v === 0) for (i = 0; i < 6; i++) abflame(c, -52 + i * 21, 10 + (i % 2) * 5, 38, a, i + 7, t, FIRE);
      if (v === 1 && a > 0) { c.globalAlpha = a; c.lineWidth = 4; c.strokeStyle = "#63c7ff"; c.beginPath(); c.ellipse(0, 0, 78 * a, 104 * a, 0, 3.1416, 6.2832); c.stroke(); eoval(c, 0, 0, 78 * a, 18 * a, "#63c7ff", 3.4, 0, 3.1416); c.lineWidth = 2; c.strokeStyle = "#e6f8ff"; for (i = 0; i < 9; i++) { var x = [-44, 0, 44, -26, 26, -52, 0, 52, 0][i], y = [-30, -30, -30, -54, -54, -6, -2, -6, -80][i], r = 14; c.globalAlpha = a * (0.25 + 0.75 * Math.max(0, Math.sin(t * 12 - i))); c.beginPath(); for (var k = 0; k < 6; k++) c.lineTo(x * a + Math.cos(k * 1.047) * r, y * a + Math.sin(k * 1.047) * r); c.closePath(); c.stroke(); } c.globalAlpha = 1; }
      if (v === 2) for (i = 0; i < 4; i++) w(c, i, t, a, 0);
      if (v === 3 && a > 0) { arays(c, 0, -126, 26, 40 + 8 * Math.sin(t * 9), 0, t, 10); for (i = 0; i < 8; i++) { var q = i * 0.785 + t, R = 44 + 5 * (i % 2); c.globalAlpha = a; estar(c, Math.cos(q) * R, -126 + Math.sin(q) * R * 0.55, i % 2 ? 5 : 8, ACOL[3][i % 2]); } c.globalAlpha = 1; c.save(); c.translate(0, -126); c.beginPath(); c.moveTo(-30, 0); c.quadraticCurveTo(0, -30 * a, 30, 0); c.quadraticCurveTo(0, 30 * a, -30, 0); c.closePath(); c.fillStyle = "#f1e2ff"; c.fill(); c.lineWidth = 3; c.strokeStyle = BA.o; c.stroke(); eoval(c, 6 * Math.sin(t * 8), 0, 9 * a, 11 * a, "#8a4fd0"); eoval(c, 6 * Math.sin(t * 8), 0, 3.6 * a, 5 * a, "#170a26"); c.restore();
        var f = KIT.seg(t, 0.88, 1.42), o = 1 - KIT.seg(t, 1.38, 1.58); if (f > 0 && o > 0) { c.save(); c.translate(52 * KIT.ez(f), -122 + 104 * f * f); c.rotate(0.5 * Math.sin(f * 9)); c.scale(Math.cos(f * 12) * 0.85 || 0.1, 1); c.globalAlpha = o; c.fillStyle = "#4a2c78"; c.strokeStyle = BA.o; c.lineWidth = 2.4; c.beginPath(); c.rect(-10, -14, 20, 28); c.fill(); c.stroke(); c.strokeStyle = "#ffe08a"; c.lineWidth = 1.6; c.strokeRect(-7, -11, 14, 22); estar(c, 0, 0, 7, "#ffe08a"); c.restore(); c.globalAlpha = 1; } }
    });
  },
};

/* ---------- Maelstrom ---------- */
(function () {
  var M = [1030, 206], S = [[846, 206], [900, 100], [1092, 330]], ds = S.map(function (s) { return Math.hypot(s[0] - M[0], (s[1] - M[1]) / 0.6); }), R = function (t) { return 260 * KIT.seg(t, 0.35, 1.1); }, TT = ds.map(function (d) { return 0.35 + (0.75 * d) / 260; });
  ABIL.maelstrom = {
    g: "Elites", b: "Maelstrom: silence", n: "The Maelstrom sends a dull wave over the water. Cords of water coil around every enemy ship it reaches and silence it.", T: 2.2, hit: 1.35, box: ABS,
    cast: [["warship", "e", "m"], ["warship", "e", "m"], ["maelstrom", "o", "e"], ["warship", "e", "m"]],
    at: function (t) {
      var u = abump(t, 0, 0.3, 0.9, 1.5), w = Math.sin(t * 24) * u, ships = S.map(function (s, i) { var v = t - TT[i], a = v > 0 ? Math.sin(v * 13) * Math.exp(-2.6 * v) * (1 - KIT.seg(v, 0.9, 1.1)) : 0; return abf(s[0], s[1], s[0] < M[0] ? 1 : -1, { r: 11 * a, y: 7 * abump(v, 0.05, 0.25, 0.7, 1.05) }); });
      return [ships[1], ships[0], abf(M[0], M[1], 1, { k: { "k-fun": [5 * w, 0, 40, 0, 0, 1 + 0.1 * u, 1 + 0.08 * u], "k-cloud": [3 * w, 0, -40, 0, 0, 1 + 0.08 * u], "k-pool": [0, 0, 38, 0, 0, 1 + 0.2 * u], "k-eye": [0, 0, -32, 0, 0, 1 + 0.3 * abump(t, 0.12, 0.34, 0.6, 0.9)] } }), ships[2]];
    },
    bk: function (c, t) {
      var r = R(t), i, a = 1 - KIT.seg(t, 0.95, 1.25); if (r > 4 && a > 0) { c.save(); c.translate(M[0], M[1]); c.scale(1, 0.6); for (i = 0; i < 3; i++) { var q = r - i * 26; if (q > 4) { c.globalAlpha = a * (1 - i * 0.28); eoval(c, 0, 0, q, q, "#0a2a3c", 9 - i * 2); eoval(c, 0, 0, q, q, "#8fd4f5", 4 - i); } } c.restore(); c.globalAlpha = 1; }
      S.forEach(function (s, i) { var g = abump(t, TT[i], TT[i] + 0.2, 1.75, 2.15); if (g > 0) { c.save(); c.translate(s[0], s[1] + 2); c.scale(1, 0.32); c.globalAlpha = 0.8 * g; eoval(c, 0, 0, 40 * g, 40 * g, "#0b2333"); for (var k = 0; k < 3; k++) { var b = t * 6 + k * 2.1; eoval(c, 0, 0, (16 + k * 11) * g, (16 + k * 11) * g, "#8fd4f5", 3, b, b + 3.4); } c.restore(); c.globalAlpha = 1; } });
    },
    fx: function (c, t) {
      S.forEach(function (s, i) {
        var g = KIT.ez(KIT.seg(t, TT[i] + 0.06, TT[i] + 0.4)), o = 1 - KIT.seg(t, 1.8, 2.12), y = s[1], k, j; if (g <= 0 || o <= 0) return;
        /* a cord of water that winds up around the ship: only the half in front is drawn */
        for (k = 0; k < 3; k++) { var h = KIT.seg(g, k * 0.25, k * 0.25 + 0.5); if (h <= 0) continue; var P = []; for (j = 0; j <= 9 * h; j++) { var q = 3.14 - (j / 9) * 3.14; P.push([s[0] + Math.cos(q) * (30 - k * 5), y - 8 - k * 14 + Math.sin(q) * 7 - j * 0.9]); } if (P.length > 1) { c.globalAlpha = o; KIT.trail(c, P, "#0a2a3c", 7.4); KIT.trail(c, P, "#5fb8e0", 4.6); KIT.trail(c, P, "#e2fbff", 1.5); } }
        /* the sign for silenced: a closed mouth */
        var u = akf(t, [TT[i] + 0.34, 0, TT[i] + 0.5, 1.2, TT[i] + 0.6, 1]); if (u > 0) { c.save(); c.translate(s[0], y - 74); c.scale(u, u); c.globalAlpha = o; eoval(c, 0, 0, 13.5, 13.5, BA.o); eoval(c, 0, 0, 11.5, 11.5, "#2d6f94"); KIT.trail(c, [[-6.5, 1], [6.5, 1]], "#fff", 2.6); [-4, 0, 4].forEach(function (x) { KIT.trail(c, [[x, -2.4], [x, 4.4]], "#fff", 1.7); }); c.restore(); }
        abl(c, s[0], y, 0.6, function (c) { csplash(c, t, TT[i], 0, 50, 18, 11); }); c.globalAlpha = 1;
      });
    },
  };
})();

/* ---------- Chimera ---------- */
ABIL.chimera = {
  g: "Elites", b: "Chimera: rebuild", n: "After a win the Chimera builds itself anew: its animals pull out of the body one by one, circle around it and grow back on.", T: 2.2, hit: 1, box: ABC, X: 396, Y: 652,
  cast: [["chimera", "o", "e"]],
  at: function (t) {
    var out = function (i, px, py) { var a = 0.2 + i * 0.09, u = KIT.ez(KIT.seg(t, a, a + 0.28)), b = 1.18 + i * 0.13, d = KIT.seg(t, b, b + 0.24), q = u * (1 - d * d), w = i * 1.571 + (t - a) * 6.4, X = Math.cos(w) * 72, Y = -52 + Math.sin(w) * 26; return [q * 360 * KIT.seg(t, a, b), px, py, (X - px) * q, (Y - py) * q, 1 - 0.22 * q + 0.16 * abump(t, b + 0.2, b + 0.26, b + 0.27, b + 0.42)]; };
    var c = abump(t, 0.1, 0.34, 1.5, 1.78), r = abump(t, 1.76, 1.88, 1.94, 2.16), j = Math.sin(t * 58) * 1.6 * c;
    return [abf(this.X, this.Y, 1, { x: j, sy: 1 - 0.1 * c + 0.08 * r, sx: 1 + 0.05 * c, r: -5 * r, k: { "k-lion": out(0, 25, -8), "k-goat": out(1, -6, -8), "k-wing": out(2, -4, -2), "k-snake": out(3, -26, 10) } })];
  },
  bk: function (c, t) { var a = abump(t, 0.1, 0.4, 1.6, 2); abl(c, this.X, this.Y, AZ.e, function (c) { if (a > 0) { c.globalAlpha = 0.45 * a; eoval(c, 0, 0, 84 * a, 18 * a, "#ffb84a"); c.globalAlpha = a; for (var i = 0; i < 3; i++) eoval(c, 0, 0, 84 * a, 18 * a, i ? "#ffe6a8" : "#c9782a", 3.4, t * 4 + i * 2.1, t * 4 + i * 2.1 + 1.4); c.globalAlpha = 1; } }); },
  fx: function (c, t) {
    abl(c, this.X, this.Y, AZ.e, function (c) {
      var a = abump(t, 0.3, 0.5, 1.4, 1.7); if (a > 0) { KIT.flash(c, 0.35, 0, 0, -34, 56 * a, "#ffd27a", 1); for (var i = 0; i < 8; i++) { var u = (t * 1.5 + i / 8) % 1, w = i * 0.8 + t * 5; c.globalAlpha = a * u; eoval(c, Math.cos(w) * 60 * (1 - u), -36 + Math.sin(w) * 34 * (1 - u), 3, 3, i % 2 ? "#fff0c0" : "#ffb84a"); } c.globalAlpha = 1; }
      [[1.42, 25, -50], [1.55, -6, -50], [1.68, -4, -44], [1.81, -26, -32]].forEach(function (q) { KIT.burst(c, t, q[0], q[1], q[2], ["#ffd27a", "#fff"], 9, 34, 0.4, 3.6); KIT.flash(c, t, q[0], q[1], q[2], 26, "#fff0c0", 0.18); });
      bhowl(c, t, 1.86, 52, -62, 58, "#ffd27a", -0.3); KIT.ring(c, t, 1.84, 0, 0, 92, "#ffd27a", 0.34, 5);
    });
  },
};

/* ---------- the evolutions ---------- */
/* a Worshipper: a hooded figure in the Salt green (review page only, in the game Worshippers are a number on the token) */
ABART.worship = function () {
  var o = BA.o, P = function (d, f, w) { return '<path d="' + d + '" fill="' + f + '" stroke="' + o + '" stroke-width="' + (w || 2.4) + '" stroke-linejoin="round"/>'; };
  return '<g class="k-body">' + P("M-22 42C-22 18-16-6-2-10C13-8 21 16 22 42C14 37 8 43 0 40C-8 43-15 37-22 42Z", "#22594a") + P("M8-7C16 2 21 20 22 42C17 38 12 41 9 41C12 24 11 6 8-7Z", "#0f372d", 0.01) + P("M-20 17C-8 22 8 22 21 16L21.6 22C8 28-8 28-20.6 23Z", "#6f3fa0", 1.8) + '</g><g class="k-hd">' + P("M-14-4C-20-26-8-40 3-46C15-36 19-18 14-4C7 2-7 2-14-4Z", "#2b7060") + P("M-3-6C-7-20 0-30 8-29C14-20 13-10 9-6C5-3 0-3-3-6Z", "#04100e", 1.5) + '<ellipse cx="2" cy="-17" rx="1.9" ry="2.5" fill="#8ff0d0"/><ellipse cx="8.6" cy="-17" rx="1.7" ry="2.4" fill="#8ff0d0"/></g><g class="k-ha">' + P("M2 4C8 2 14 0 17-6L22-4C20 5 13 11 4 12Z", "#2b7060", 2) + P("M17-6L20-14L24-13L22-4Z", "#93ae9f", 1.7) + "</g>";
};
var EVX = 400, EVY = 652;
/* a lump of flesh with eyes that grows; u = size */
function ablump(c, x, y, r, u, t, n, col) { if (u <= 0.02) return; var i, R = r * u; for (var k = 0; k < 2; k++) for (i = 0; i < n; i++) { var a = i * 2.4, d = R * 0.52 * Math.sqrt(i / n), q = R * (0.62 - 0.03 * i) * (1 + 0.09 * Math.sin(t * 15 + i * 1.7)); eoval(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.86, q + (k ? 0 : 2.6), q + (k ? 0 : 2.6), k ? (i % 3 === 1 ? "#2b7060" : col || "#235048") : BA.o); } }
ABIL.evo1 = {
  g: "The Faceless One", b: "1: The Herald", n: "The Worshippers kneel and sing. Dark water rises around them, they melt into one another, and the Herald gets up in their place and puts on the mask.", T: 2.6, hit: 1.4, box: [270, 495, 260, 195],
  W: [[-34, -16], [36, -14], [-56, 8], [56, 10], [0, 24]],
  cast: [["worship", "o", "s"], ["worship", "o", "s"], ["worship", "o", "s"], ["abherald", "o", "m", { clip: 1 }], ["worship", "o", "s"], ["worship", "o", "s"]],
  at: function (t) {
    var W = this.W.map(function (w, i) {
      var k = KIT.ez(KIT.seg(t, 0.12 + i * 0.05, 0.42 + i * 0.05)), m = KIT.ez(KIT.seg(t, 0.78 + i * 0.05, 1.32 + i * 0.03)), f = w[0] < -1 ? 1 : w[0] > 1 ? -1 : 1, s = Math.sin(t * 8 + i) * k * (1 - m);
      return abf(EVX + w[0] * (1 - 0.92 * m), EVY + w[1] * (1 - 0.9 * m), f, { y: 0, r: 5 * s, sy: (1 - 0.2 * k) * (1 - 0.93 * m), sx: 1 + 0.35 * m, o: 1 - KIT.seg(t, 1.26 + i * 0.03, 1.36 + i * 0.03), k: { "k-hd": [17 * k + 3 * s, 0, 0, 3 * k, 4 * k], "k-ha": [-30 * k + 5 * s, 4, 8, 0, -4 * k] } }, { r: 1 - m });
    }), u = KIT.seg(t, 1.2, 2.52), H = t < 1.2 ? { o: 0 } : COME.abherald.at(u);
    if (t >= 1.2) { H.k["k-head"] = [-10 * abump(t, 1.95, 2.1, 2.2, 2.45), 0, -12]; }
    return [W[0], W[1], W[2], abf(EVX, EVY, 1, H, { r: KIT.seg(t, 1.3, 1.7) }), W[3], W[4]];
  },
  bk: function (c, t) {
    abdark(c, this.box, 0.8 * abump(t, 0.2, 0.7, 1.7, 2.35), EVX, EVY - 30, "2,16,18"); var a = abump(t, 0.3, 1.1, 1.75, 2.5);
    abl(c, EVX, EVY, AZ.m, function (c) { apool(c, 0, 2, 112 * a, Math.min(1, a * 2)); if (a > 0) for (var i = 0; i < 3; i++) { var u = (t * 1.3 + i / 3) % 1; c.globalAlpha = (1 - u) * a; eoval(c, 0, 2, 40 + 74 * u, 8 + 17 * u, "#8ff0d0", 2.4); } c.globalAlpha = 1; });
  },
  fx: function (c, t) {
    var F = this.at(t), a = abump(t, 0.35, 0.6, 1, 1.3), i; if (a > 0) for (i = 0; i < 14; i++) { var u = (t * 1.1 + i / 14) % 1, x = EVX + (KIT.rnd(i) - 0.5) * 140; c.globalAlpha = a * (1 - u); eoval(c, x + Math.sin(u * 8 + i) * 4, EVY - 6 - 66 * u, 2, 2.6, i % 3 ? "#8ff0d0" : "#d8fff4"); } c.globalAlpha = 1;
    abl(c, EVX, EVY, AZ.m, function (c) { [0.92, 1.12].forEach(function (q, i) { csplash(c, t, q, 0, 52 + i * 14, 16, 11); }); for (i = 0; i < 4; i++) { var s = i % 2 ? 1 : -1, u = abump(t, 0.95 + i * 0.05, 1.2 + i * 0.05, 1.4, 1.8); if (u > 0.03) stent(c, [s * (56 + i * 8), 5], [s * (76 + i * 6), -46 * u], [s * (44 - 10 * u), 4 - (62 + i * 9) * u], 9, s); } csplash(c, t, 1.34, 0, 74, 30, 16); KIT.flash(c, t, 1.3, 0, -30, 80, "#8ff0d0", 0.34); KIT.flash(c, t, 2.1, 45, -59, 52, "#8ff0d0", 0.32); KIT.ring(c, t, 2.1, 45, -59, 40, "#d8fff4", 0.32, 3); KIT.ring(c, t, 2.12, 0, 0, 80, "#8ff0d0", 0.42, 5); });
  },
};
ABIL.evo2 = {
  g: "The Faceless One", b: "2: The Vessel", n: "The Herald shakes, and a crack runs through its mask. Half of it breaks off, its chest tears open from the inside and tentacles burst out.", T: 3, hit: 1.35, box: ABC,
  cast: [["abherald", "o", "m"], ["abvessel", "o", "m"]], B: 1.24,
  at: function (t) {
    var B = this.B, j = Math.sin(t * 66) * KIT.seg(t, 0.15, 1.1), b = KIT.seg(t, 0.75, B), g = abump(t, 0.3, 0.55, 0.8, 1.1);
    var A = { h: t >= B, x: EVX, y: EVY, f: 1, r: t < B ? 1 : 0, P: { x: 1.7 * j, r: 12 * abump(t, 0.2, 0.5, 0.8, 1.05) - 12 * b, sx: 1 + 0.13 * b, sy: 1 + 0.05 * b, k: { "k-al": [-62 * g + 6 * j, -12, -4], "k-head": [9 * g + 3 * j - 16 * b, 0, -12], "k-ar": [18 * g, 12, -4, 0, 4 * g], "k-lamp": [22 * Math.sin(t * 21) * KIT.seg(t, 0.2, 0.6), 45, -32, 0, 0, 1 - 0.4 * b], "k-ey": [0, 5, -28.6, 0, 0, 1 + 0.6 * b], "k-bd": [10 * j, 0, -15, 0, 0, 1 + 0.25 * b] } } };
    var q = abump(t, B, B + 0.14, 1.95, 2.5), w = Math.sin(t * 15) * q, s = akf(t, [B, 1.12, B + 0.2, 0.97, B + 0.34, 1]);
    var V = { h: t < B, x: EVX, y: EVY, f: 1, r: t < B ? 0 : 1, P: { r: -12 * q + 4 * abump(t, 2.4, 2.52, 2.56, 2.8), sx: s, sy: 2 - s, k: amask(2, 0.5 * q, { "k-gash": [0, 0, 12, 0, 0, Math.max(0.01, akf(t, [B, 0.2, B + 0.14, 1.5, 2, 1.25, 2.6, 1])), 1 + 0.3 * q], "k-tl": cpop(t, B + 0.02, 0.3, -10, 0, 70), "k-tr": cpop(t, B + 0.09, 0.3, 10, 0, -70), "k-top": cpop(t, B + 0.2, 0.3, 4, -44, 50), "k-ft": cpop(t, B + 0.3, 0.3, 0, 36), "k-head": [-20 * q + 3 * w, 0, -14] }) } };
    if (t > B + 0.4) { V.P.k["k-tl"] = [16 * q + 9 * w, -10, 0]; V.P.k["k-tr"] = [-20 * q - 9 * w, 10, 0]; V.P.k["k-top"] = t > B + 0.52 ? [11 * w, 4, -44] : V.P.k["k-top"]; }
    return [A, V];
  },
  bk: function (c, t) { abdark(c, this.box, 0.85 * abump(t, 0.3, 1, 1.9, 2.7), EVX, EVY - 30, "2,16,18"); var a = abump(t, 0.9, 1.4, 2.1, 2.8); abl(c, EVX, EVY, AZ.m, function (c) { apool(c, 0, 2, 76 * a, Math.min(1, a * 2)); }); },
  fx: function (c, t) {
    var B = this.B, F = this.at(t)[0], h = AZ.m, i;
    /* the crack in the mask, with light behind it */
    if (t > 0.42 && t < B) { var u = KIT.seg(t, 0.42, 1.05), L = [[1, -40], [5, -34], [0, -29], [6, -23], [2, -17], [5, -10]].map(function (q) { return abp(F, h, "k-head", q[0], q[1]); }), n = Math.max(2, Math.ceil(u * 6)); KIT.trail(c, L.slice(0, n), BA.o, 3.2); KIT.trail(c, L.slice(0, n), "#8ff0d0", 1.5); if (u > 0.5) KIT.flash(c, 0.4, 0, L[2][0], L[2][1], 26 * u, "#8ff0d0", 1); var g = abp(F, h, "", 0, 10), z = KIT.seg(t, 0.75, B); KIT.flash(c, 0.35, 0, g[0], g[1], 34 * z * (0.8 + 0.2 * Math.sin(t * 40)), "#8ff0d0", 1); }
    abl(c, EVX, EVY, h, function (c) {
      [0.45, 0.72, 0.95].forEach(function (q) { KIT.burst(c, t, q, 6, -70, BONE, 6, 24, 0.4, 3); });
      KIT.flash(c, t, B, 0, -34, 104, "#d8fff4", 0.32); KIT.burst(c, t, B, 0, -34, SEA, 22, 92, 0.65, 6); KIT.burst(c, t, B + 0.03, 0, -34, SLIME, 16, 70, 0.7, 6.4); KIT.ring(c, t, B, 0, 0, 104, "#8ff0d0", 0.5, 6);
      /* the broken half falls down */
      cbit(c, t, B, -4, -62, 6, 46, 1, function (i) { cstone(c, i ? 4.6 : 8, i % 2 ? BONE[1] : BONE[0]); });
      /* long tentacles that feel around and pull back in */
      for (i = 0; i < 5; i++) { var u = abump(t, B + 0.02 + i * 0.03, B + 0.26 + i * 0.03, 1.8, 2.3), a = [-2.7, -0.4, -2.15, -0.95, -1.57][i], w = Math.sin(t * 11 + i * 1.9) * 0.24, D = 84 * u; if (u > 0.03) stent(c, [0, -30], [Math.cos(a) * D * 0.5 + 14 * Math.sin(t * 9 + i), -30 + Math.sin(a) * D * 0.7], [Math.cos(a + w) * D, -30 + Math.sin(a + w) * D * 0.86], 10, i % 2 ? 1 : -1); }
      KIT.ring(c, t, 2.52, 0, 0, 66, "#8ff0d0", 0.36, 4);
    });
  },
};
ABIL.evo3 = {
  g: "The Faceless One", b: "3: The Manifestation", n: "The Vessel bends over. Something swells up on its back until it bursts, and a body far too big with one giant arm grows out of it and slams its hand on the ground.", T: 3.5, hit: 1.9, box: ABC,
  cast: [["abvessel", "o", "m"], ["abmanif", "o", "e"]], B: 1.42,
  at: function (t) {
    var B = this.B, b = KIT.ez(KIT.seg(t, 0.1, 0.7)), j = Math.sin(t * 60) * KIT.seg(t, 0.4, 1.3), w = Math.sin(t * 13) * b;
    var A = { h: t >= B, x: EVX, y: EVY, f: 1, r: t < B ? 1 : 0, P: { x: 1.5 * j, r: 24 * b + 2 * j, sy: 1 - 0.13 * b, k: amask(2, -0.3 * b, { "k-tl": [30 * b + 8 * w, -10, 0], "k-tr": [34 * b + 7 * w, 10, 0], "k-top": [24 * b + 9 * w, 4, -44], "k-head": [20 * b + 4 * j, 0, -14, 2 * b, 5 * b], "k-gash": [0, 0, 12, 0, 0, 1 - 0.3 * b, 1 - 0.4 * b] }) } };
    var s = akf(t, [B, 0.62, B + 0.34, 1.08, B + 0.52, 1]), sl = akf(t, [1.75, 0, 2.02, -128, 2.1, -136, 2.24, -48, 2.5, -44, 2.86, 0]), q = abump(t, 2.5, 2.7, 2.95, 3.35), k = amask(3, 0.7 * (1 - KIT.ez(KIT.seg(t, 2.3, 2.85))), { "k-tl": cpop(t, B + 0.3, 0.32, -20, -36, 60), "k-tr": cpop(t, B + 0.38, 0.32, 14, -36, -60), "k-head": [26 * (1 - KIT.ez(KIT.seg(t, 1.9, 2.5))) - 7 * q, 24, -18], "k-ar": [30 * (1 - KIT.ez(KIT.seg(t, 1.9, 2.4))), 32, -17], "k-lamp": [-30 * (1 - KIT.ez(KIT.seg(t, 1.9, 2.5))) + 12 * Math.sin(t * 15) * (1 - KIT.seg(t, 2.6, 3.3)), 41, 18], "k-glow": [0, -3, -20, 0, 0, Math.max(0.01, akf(t, [2.46, 0.2, 2.62, 1.45, 3.1, 1])), 1, KIT.seg(t, 2.46, 2.58)] }), a = cpop(t, B + 0.14, 0.4, -14, -40, 0); a[0] = sl; k["k-al"] = a;
    return [A, { h: t < B, x: EVX, y: EVY, f: 1, r: t < B ? 0 : 1, P: { sx: s, sy: s, r: akf(t, [B, 10, B + 0.34, -7, 2.08, -11, 2.24, 12, 2.6, 6, 3, 0]), y: 4 * abump(t, 2.2, 2.26, 2.3, 2.5), k: k } }];
  },
  bk: function (c, t) {
    abdark(c, this.box, 0.9 * abump(t, 0.3, 1.1, 2.4, 3.2), EVX, EVY - 36, "2,16,18"); var a = abump(t, 0.7, 1.4, 2.4, 3.2); abl(c, EVX, EVY, AZ.e, function (c) { apool(c, 0, 2, 84 * a, Math.min(1, a * 2)); ecrack(c, t, 2.24, -14, 84, "#0f372d"); });
  },
  fx: function (c, t) {
    var B = this.B, F = this.at(t)[0], i;
    if (t > 0.3 && t < B + 0.12) {
      var u = akf(t, [0.3, 0, 0.6, 0.4, 0.72, 0.34, 1, 0.72, 1.1, 0.66, B, 1.12, B + 0.12, 0]), q = abp(F, AZ.m, "", -12, -22); ablump(c, q[0], q[1], 40, u, t, 9);
      [[-8, -8, 0.5], [9, -14, 0.8], [2, 7, 1.05], [-17, 6, 1.2]].forEach(function (e) { beye(c, q[0] + e[0] * u, q[1] + e[1] * u, 6.4 * Math.min(1, u), KIT.seg(t, e[2], e[2] + 0.14) * (t < B ? 1 : 0), Math.sin(t * 9)); });
      for (i = 0; i < 4; i++) { var w = Math.sin(t * 14 + i * 2) * 7, a = [-2.8, -2.2, -1.5, -0.8][i], h = u * 34; if (u > 0.4) stent(c, [q[0] + Math.cos(a) * h * 0.6, q[1] + Math.sin(a) * h * 0.6], [q[0] + Math.cos(a) * h * 1.2, q[1] + Math.sin(a) * h * 1.4], [q[0] + Math.cos(a) * h * 1.4 + w, q[1] + Math.sin(a) * h * 1.2 - 6], 5 * u, i % 2 ? 1 : -1); }
    }
    abl(c, EVX, EVY, AZ.e, function (c) {
      KIT.flash(c, t, B, -6, -44, 112, "#d8fff4", 0.34); KIT.burst(c, t, B, -8, -46, SLIME, 26, 112, 0.75, 8); KIT.burst(c, t, B + 0.04, -8, -46, SEA, 16, 88, 0.6, 5); KIT.ring(c, t, B, 0, 0, 112, "#8ff0d0", 0.5, 6); cbit(c, t, B, -8, -50, 7, 62, 0.95, function (k) { eoval(c, 0, 0, 7 - (k % 3), 4.4, BA.o); eoval(c, 0, 0, 5.6 - (k % 3), 3, k % 2 ? "#4f9484" : "#235048"); });
      cdust(c, t, 2.24, -26, 0, 14, 56, 0.4); KIT.ring(c, t, 2.24, -22, 0, 104, "#d8fff4", 0.45, 6); KIT.burst(c, t, 2.24, -30, -4, ["#6a6558", "#a79f8c", "#8ff0d0"], 16, 66, 0.6, 5);
      KIT.flash(c, t, 2.58, 0, -61, 74, "#8ff0d0", 0.3); arays(c, 0, -61, 30, 50 + 42 * KIT.seg(t, 2.56, 2.9), abump(t, 2.54, 2.62, 2.72, 3.05), t, 13);
    });
  },
};
ABIL.evo4 = {
  g: "The Faceless One", b: "4: The Faceless One", n: "The robe itself comes alive, climbs up the host and swallows it. The hand sinks and goes limp. The god lifts the dead body off the ground, and the great eye opens for the first time.", T: 4.5, hit: 2.9, box: ABC,
  cast: [["abmanif", "o", "e"], ["faceless", "o", "b"]], B: 1.86,
  at: function (t) {
    var B = this.B, b = KIT.seg(t, 0.2, 1.4), j = Math.sin(t * 50) * abump(t, 0.2, 0.5, 1.2, 1.4), d = KIT.ez(KIT.seg(t, 1.28, 1.6)), s = 1 - 0.18 * KIT.seg(t, 1.3, B);
    var A = { h: t >= B, x: EVX, y: EVY, f: 1, r: t < B ? 1 : 0, P: { x: 2 * j, r: -8 * abump(t, 0.3, 0.7, 1.1, 1.4) + 2 * j, sx: s, sy: s, k: amask(3, 0.5 * b, { "k-al": [akf(t, [0.25, 0, 0.7, -128, 1.2, -140, 1.55, -8]) + 7 * j, -14, -40, 0, 0, 1 - 0.3 * d], "k-ar": [-44 * abump(t, 0.4, 0.7, 1.1, 1.45) + 5 * j, 32, -17], "k-lamp": [30 * Math.sin(t * 17) * b, 41, 18, 0, 0, 1 - 0.99 * KIT.seg(t, 1.1, 1.3)], "k-head": [-15 * abump(t, 0.35, 0.7, 1.15, 1.4) + 26 * d, 24, -18], "k-tl": [20 * b + 8 * j, -20, -36, 0, 0, 1 - 0.5 * d], "k-tr": [-20 * b - 8 * j, 14, -36, 0, 0, 1 - 0.5 * d], "k-glow": [0, -3, -20, 0, 0, 1 + 0.5 * b, 1, 0.7 + 0.3 * Math.sin(t * 28)] }) } };
    /* the cocoon opens; the eye looks; the robe closes */
    var g = KIT.ez(KIT.seg(t, B, 2.5)), u = akf(t, [2.3, 0, 2.62, 1.14, 2.76, 1, 3.5, 1, 3.95, 0]), lid = akf(t, [2.62, 0.05, 2.9, 1.1, 3, 1, 3.24, 1, 3.29, 0.08, 3.36, 1]), z = akf(t, [B, 0.8, 2.4, 1.04, 2.6, 1]), l = alimp(t, B, 4.4, 26, 5), m = 1 - KIT.ez(KIT.seg(t, 3.1, 3.8)), H = (1 - g) * 26 + 7 * abump(t, 2.3, 2.6, 3.5, 4.2), w = Math.sin(t * 5) * abump(t, 2, 2.5, 3.5, 4.3);
    var k = arobe(u, 8 * Math.sin(t * 11) * u, lid, amask(4, 0.9 * m, { "k-float": [0, 0, 0, 0, H - 18 * abump(t, 2.3, 2.6, 3.5, 4.2) + 1.5 * w], "k-shade": [0, 0, 42, 0, 0, 1, 1, KIT.seg(t, 2.2, 2.6)], "k-al": [l, 18, -40], "k-ar": [-l, 18, -40], "k-hl": [1.3 * l, 0, -2], "k-hr": [-1.3 * l, 0, -2], "k-head": [20 * (1 - KIT.seg(t, 2.9, 3.7)) + alimp(t, 2.62, 4.4, -24, 7), 0, -30, 0, 5 * (1 - KIT.seg(t, 2.9, 3.7))], "k-halo": cpop(t, 2.84, 0.5, 0, -50, -160), "k-tl": cpop(t, 2.2, 0.5, 20, -20, 60), "k-tr": cpop(t, 2.26, 0.5, 20, -20, 60), "k-glow": [0, 0, -7, 0, 0, 1 + 0.4 * abump(t, 3.8, 3.98, 4.05, 4.4)] }));
    if (t > 2.8) k["k-tl"] = k["k-tr"] = [-7 * w, 20, -20];
    return [A, { h: t < B, x: EVX, y: EVY, f: 1, r: KIT.seg(t, B, 2.3), P: { sx: z, sy: z, k: k } }];
  },
  /* how high the dark robe has climbed, and how much of it is there */
  shroud: function (t) { return [akf(t, [0.25, 0, 0.6, 0.3, 0.72, 0.26, 1.05, 0.66, 1.15, 0.62, 1.6, 1.08]), 1 - KIT.ez(KIT.seg(t, 2, 2.42))]; },
  bk: function (c, t) {
    abdark(c, this.box, abump(t, 0.2, 1.2, 3.4, 4.3), EVX, EVY - 50, "1,10,14"); var a = abump(t, 0.15, 0.8, 3.2, 4.2);
    abl(c, EVX, EVY, AZ.b, function (c) { apool(c, 0, 2, 96 * a, Math.min(1, a * 2)); [[-88, -92, 9], [86, -106, 10], [-64, -132, 8], [58, -138, 9], [-96, -44, 7], [98, -54, 8]].forEach(function (e, i) { var op = abump(t, 1.2 + i * 0.1, 1.36 + i * 0.1, 3.3 + i * 0.05, 3.6 + i * 0.05); if (op > 0.14) beye(c, e[0], e[1], e[2], op * 0.9, e[0] < 0 ? 0.7 : -0.7); }); arays(c, 0, -64, 46, 78 + 30 * KIT.seg(t, 2.8, 3.2), abump(t, 2.8, 2.96, 3.3, 3.7), t, 18); });
  },
  fx: function (c, t) {
    var S = this.shroud(t), i, B = this.B;
    abl(c, EVX, EVY, AZ.b, function (c) {
      var a = S[1], h = S[0] * 104 * (0.45 + 0.55 * a), lift = 10 * KIT.ez(KIT.seg(t, 1.6, 2.2)), k;
      /* the robe: a dark, living cloth with a torn upper edge that climbs */
      if (h > 2 && a > 0.01) {
        c.save(); c.globalAlpha = Math.min(1, a * 1.6); var W = 46 * (0.8 + 0.2 * a) * (1 - 0.16 * KIT.seg(t, 1.3, 1.8)), top = function (x) { return -h - lift + 9 * Math.sin(x * 9 + t * 9) * (1 - KIT.seg(t, 1.5, 1.8)) + Math.abs(x) * h * 0.16; };
        c.beginPath(); c.moveTo(-W, 6 - lift); for (i = 0; i <= 12; i++) { var x = i / 6 - 1; k = 1 - 0.42 * Math.pow(S[0], 3); c.lineTo(x * W * k, top(x) + (i % 2 ? 7 : -5) * (1 - KIT.seg(t, 1.5, 1.8))); } c.lineTo(W, 6 - lift); for (i = 6; i >= 0; i--) c.lineTo(-W + (i / 6) * 2 * W, (i % 2 ? 11 : 2) - lift); c.closePath(); c.fillStyle = "#22594a"; c.fill(); c.lineWidth = 3; c.strokeStyle = BA.o; c.stroke(); c.save(); c.clip();
        for (i = 0; i < 5; i++) { x = (i - 2) * W * 0.4; c.beginPath(); c.moveTo(x - 4, 8); c.quadraticCurveTo(x + 6 * Math.sin(t * 7 + i), -h * 0.5, x * 0.6, -h - lift); c.lineWidth = 5; c.strokeStyle = i % 2 ? "#0f372d" : "#2b7060"; c.stroke(); } c.restore();
        var e = KIT.seg(t, 1.5, 1.8) * (1 - KIT.seg(t, 2.05, 2.3)); if (e > 0) { KIT.flash(c, 0.35, 0, 0, -64, 46 * e * (0.85 + 0.15 * Math.sin(t * 30)), "#8ff0d0", 1); KIT.trail(c, [[-15 * e, -64], [15 * e, -64]], "#d8fff4", 3.4); } c.restore(); c.globalAlpha = 1;
      }
      /* tentacles out of the water hold on to it */
      for (i = 0; i < 6; i++) { var s = i % 2 ? 1 : -1, r = Math.floor(i / 2), u = abump(t, 0.5 + r * 0.16, 0.86 + r * 0.16, 1.9, 2.4), w = Math.sin(t * 9 + i * 2) * 5; if (u > 0.03) stent(c, [s * (54 - r * 9), 6 + r * 2], [s * (84 - r * 12), -(40 + r * 16) * u], [-s * (22 - r * 8) + w, -(20 + r * 27 + (i % 2) * 11) * u], 10 - r, s); }
      csplash(c, t, 0.5, 0, 66, 16, 12);
      KIT.flash(c, t, 2.34, 0, -58, 84, "#8ff0d0", 0.36); KIT.burst(c, t, 2.36, 0, -58, ["#8ff0d0", "#22594a", "#0f372d"], 24, 104, 0.8, 6.4); KIT.ring(c, t, 2.36, 0, 0, 104, "#8ff0d0", 0.5, 6);
      KIT.flash(c, t, 2.86, 0, -70, 124, "#d8fff4", 0.36); KIT.ring(c, t, 2.88, 0, -70, 132, "#8ff0d0", 0.5, 5); KIT.ring(c, t, 3.0, 0, 0, 122, "#8ff0d0", 0.55, 6);
      /* the seven pieces of the mask come flying in */
      if (t > 2.5 && t < 3.2) for (i = 0; i < 7; i++) { var q = KIT.seg(t, 2.5 + i * 0.04, 3.05 + i * 0.02), an = i * 0.9; if (q > 0 && q < 1) { c.save(); c.translate(Math.cos(an) * 110 * (1 - q * q), -96 + Math.sin(an) * 70 * (1 - q * q)); c.rotate(q * 8 + i); c.globalAlpha = Math.min(1, q * 4) * (1 - KIT.seg(q, 0.86, 1)); cstone(c, 6, i % 2 ? BONE[1] : BONE[0]); c.restore(); } } c.globalAlpha = 1;
      KIT.ring(c, t, 3.96, 0, 0, 84, ABO, 0.4, 5);
    });
  },
};

/* ---------- the normal units ---------- */
/* thrown through the air: dx = how far, h = how high; lies there, then fades */
function abtoss(v, dx, h) {
  if (v < 0) return {};
  if (v > 1.2) return { o: 0, to: v };
  var u = KIT.seg(v, 0, 0.6), w = KIT.seg(v, 0.6, 0.8), f = KIT.ez(v / 0.3), s = dx < 0 ? -1 : 1;
  return { to: v, x: dx * u + 0.12 * dx * w, y: -4 * h * u * (1 - u) - 14 * 4 * w * (1 - w), r: s * 444 * u, o: afade(v, 0.9, 1.18), k: { "k-ll": [36 * f, -7, 24], "k-lr": [-30 * f, 8, 24], "k-spear": [-40 * f, 28, 6], "k-shield": [40 * f, -20, 11, 0, 6 * f] } };
}
(function () {
  var PX = 334, PY = 652, FX = 446, FY = 652;
  ABIL.mend = {
    g: "Units", b: "Priest: Mend", vs: ["Saved", "Roll fails"], n: ["A unit falls. The Priest calls down a beam of light that lifts it off the ground and puts it back on its feet, weak but alive.", "The Priest calls for light, but the beam flickers and goes out. The unit stays down."], T: 2.4, hit: 1.32, box: ABC,
    cast: [["foot", "o", "s"], ["priest", "o", "s"]],
    un: function (t, v) {
      if (v) { var P = t < 0.15 ? {} : t > 2.3 ? { o: 0 } : DIE.foot.at(Math.min(t - 0.15, 0.72)); if (t > 0.15 && t < 2.3) { P.y = -9 * abump(t, 1, 1.16, 1.18, 1.32); P.o = 1 - KIT.seg(t, 1.85, 2.28); } return abf(FX, FY, 1, P, { r: 1 - KIT.seg(t, 1.8, 2.25) }); }
      var b = akf(t, [0.15, 0, 0.72, 0.57, 1.02, 0.57, 1.5, 0]), Q = b > 0 ? DIE.foot.at(b) : { k: {} }, k = abump(t, 1.74, 1.84, 1.92, 2.3), w = Math.sin(t * 13) * k;
      Q.y = (Q.y || 0) - 40 * abump(t, 0.98, 1.38, 1.46, 1.76) + 3 * k; Q.r = (Q.r || 0) + 5 * w; Q.sy = 1 - 0.09 * k; if (k > 0) Q.k = { "k-spear": [10 * k, 28, 6], "k-helm": [9 * w, 0, -20], "k-shield": [12 * k, -20, 11, 0, 3 * k] };
      return abf(FX, FY, 1, Q);
    },
    at: function (t, v) {
      var u = v ? abump(t, 0.45, 0.8, 1.28, 1.5) : abump(t, 0.45, 0.8, 1.6, 2), s = v ? abump(t, 1.4, 1.6, 1.9, 2.3) : 0;
      return [this.un(t, v), abf(PX, PY, 1, { y: -5 * u, r: 3 * s, k: { "k-staff": [5 * u, 31, 42, 0, -13 * u], "k-sun": [t > 0.45 && t < 2 ? 200 * u : 0, 31, -39, 0, 0, 1 + 0.45 * u - 0.12 * s], "k-hand": [36 * u - 26 * s, -14, -1, 0, -4 * u] } })];
    },
    bk: function (c, t, v) { var a = (v ? 0.35 : 0.6) * abump(t, 0.82, 1, v ? 1.2 : 1.6, v ? 1.3 : 1.95); if (a > 0) { c.globalAlpha = a; eoval(c, FX - 8, FY, 40, 9, "#ffe58a"); c.globalAlpha = a * 0.8; eoval(c, FX - 8, FY, 26, 5.6, "#fff8dc"); c.globalAlpha = 1; } },
    fx: function (c, t, v) {
      var F = this.at(t, v)[1], q = abp(F, AZ.s, "k-staff", 31, -39), g = abump(t, 0.5, 0.8, 1.2, v ? 1.45 : 1.9), x = FX - 8, i;
      KIT.slash(c, t, 0.13, FX + 3, FY - 32, "#fff", 0.7, 46, 0.24); KIT.spark(c, t, 0.17, FX + 3, FY - 32, 7, "#ffd25a"); cdust(c, t, 0.6, FX - 20, FY, 7, 20, 0.45);
      if (g > 0) KIT.flash(c, 0.35, 0, q[0], q[1], 30 * g, "#ffe07a", 1);
      var w = v ? (t > 0.84 && t < 1.32 ? [1, 0.25, 0.9, 0.1, 0.7, 0.05, 0.4, 0.12][Math.min(7, Math.floor((t - 0.84) / 0.06))] * 0.7 : 0) : abump(t, 0.82, 0.98, 1.6, 1.95);
      if (w > 0) {
        var W = (v ? 20 : 34) * (0.5 + 0.5 * w), top = ABC[1], G = c.createLinearGradient(x - W, 0, x + W, 0);
        [[0, "255,224,122,0"], [0.28, "255,224,122,.42"], [0.5, "255,255,240,.62"], [0.72, "255,224,122,.42"], [1, "255,224,122,0"]].forEach(function (s) { G.addColorStop(s[0], "rgba(" + s[1] + ")"); });
        c.globalAlpha = w; c.fillStyle = G; c.fillRect(x - W, top, W * 2, FY + 3 - top);
        if (!v) { c.fillStyle = "#fffbe6"; for (i = 0; i < 14; i++) { var u = (t * 0.9 + i / 14) % 1; c.globalAlpha = w * (1 - u); c.beginPath(); c.arc(x + (KIT.rnd(i) - 0.5) * 50, FY - u * 120, 1.9, 0, 6.283); c.fill(); }
          /* rings of light that climb round it */
          for (i = 0; i < 3; i++) { var h = (t * 1.1 + i / 3) % 1; c.globalAlpha = w * (1 - h) * 0.9; eoval(c, x, FY - 6 - 74 * h, 25 - 6 * h, 6 - h, "#ffe58a", 2); } }
        c.globalAlpha = 1;
      }
      if (!v) { KIT.ring(c, t, 1.74, FX, FY, 40, "#ffe07a", 0.45, 3); KIT.burst(c, t, 1.74, FX, FY - 8, ["#fff6d0", "#ffe9a8", "#fff"], 12, 34, 0.55, 3); cdust(c, t, 1.74, FX, FY, 6, 18, 0.4); }
      else KIT.burst(c, t, 1.3, q[0], q[1], ["#ffe9a8", "#b9a66a"], 7, 20, 0.4, 2.4);
    },
  };

  /* Cleanse: what would slow the group down burns up in the light */
  var S = [[-48, -12], [46, -14], [-56, 20], [54, 20]], CX = 400, CY = 640;
  ABIL.cleanse = {
    g: "Units", b: "Priest: Cleanse", n: "A curse creeps towards the group. The Priest sets down its staff, and a circle of light burns the curse away before it can touch anyone.", T: 1.7, hit: 0.84, box: ABC,
    cast: [["foot", "o", "s"], ["foot", "o", "s"], ["priest", "o", "s"], ["foot", "o", "s"], ["foot", "o", "s"]],
    at: function (t) {
      var d = abump(t, 0.3, 0.52, 0.54, 0.62), h = abump(t, 0.6, 0.72, 1.1, 1.45), fear = abump(t, 0.12, 0.3, 0.5, 0.7);
      var A = S.map(function (s, i) { var j = abump(t, 0.95 + i * 0.05, 1.08 + i * 0.05, 1.12 + i * 0.05, 1.3 + i * 0.05); return abf(CX + s[0], CY + s[1], s[0] < 0 ? -1 : 1, { x: -5 * fear, r: -7 * fear, y: -7 * j, k: { "k-spear": [0, 28, 6, 0, -14 * j], "k-shield": [0, -20, 11, 12 * fear, -5 * fear] } }); });
      return [A[0], A[1], abf(CX, CY, 1, { y: -7 * d, k: { "k-staff": [0, 0, 0, 0, -20 * d], "k-sun": [180 * h, 31, -39, 0, 0, 1 + 0.5 * h], "k-hand": [30 * h, -14, -1, 0, -3 * h] } }), A[2], A[3]];
    },
    bk: function (c, t) {
      var i, j;
      /* the curse: dark tongues along the ground, from all sides */
      for (i = 0; i < 8; i++) {
        var r = i * 0.785 + 0.3, k = KIT.ez(KIT.seg(t, 0.02, 0.6)), b = KIT.seg(t, 0.78 + (i % 3) * 0.04, 1.08 + (i % 3) * 0.04); if (b >= 1 || t <= 0) continue;
        var ps = [];
        for (j = 0; j < 10; j++) { var d = 1.95 - 0.92 * k * (j / 9), w = r + 0.075 * Math.sin(t * 7 + j * 1.05 + i) * (1 - j / 14); ps.push([CX + Math.cos(w) * 104 * d, CY + 4 + Math.sin(w) * 34 * d - 5 * b]); }
        c.globalAlpha = (1 - b) * KIT.seg(t, 0, 0.16) * 0.85; KIT.trail(c, ps, "#1c1029", 10); KIT.trail(c, ps, "#7a45ad", 5); eoval(c, ps[9][0], ps[9][1], 4.4, 3.6, "#1c1029"); eoval(c, ps[9][0], ps[9][1] - 0.6, 1.8, 1.5, "#d9a8ff");
      }
      c.globalAlpha = 1;
      var u = KIT.ez(KIT.seg(t, 0.6, 0.98)), a = u * (1 - KIT.seg(t, 1.25, 1.65)); if (a <= 0) return;
      c.globalAlpha = 0.34 * a; eoval(c, CX, CY + 6, 100 * u, 27 * u, "#ffe58a"); c.globalAlpha = a; eoval(c, CX, CY + 6, 100 * u, 27 * u, "#fff3b8", 3);
      for (i = 0; i < 12; i++) { var r = i * 0.5236 + t * 0.5, x = CX + Math.cos(r) * 88 * u, y = CY + 6 + Math.sin(r) * 22 * u; eoval(c, x, y, 2.6, 1.7, "#fff"); } c.globalAlpha = 1;
    },
    fx: function (c, t) {
      var F = this.at(t)[2], q = abp(F, AZ.s, "k-staff", 31, -39), i;
      for (i = 0; i < 8; i++) {
        var r = i * 0.785 + 0.3;
        c.globalAlpha = 1; var ex = CX + Math.cos(r) * 108, ey = CY + 6 + Math.sin(r) * 28; KIT.spark(c, t, 0.82 + (i % 3) * 0.04, ex, ey, 6, "#ffe58a"); KIT.flash(c, t, 0.8 + (i % 3) * 0.04, ex, ey, 17, "#fff3b8", 0.24);
      }
      KIT.flash(c, t, 0.58, q[0], q[1], 46, "#ffe07a", 0.36); KIT.ring(c, t, 0.6, CX, CY + 6, 112, "#ffe07a", 0.42, 5); cdust(c, t, 0.6, CX + 17, CY, 6, 16, 0.35);
      for (i = 0; i < 16; i++) { var m = KIT.seg(t, 0.75 + KIT.rnd(i) * 0.3, 1.35 + KIT.rnd(i) * 0.3); if (m > 0 && m < 1) { c.globalAlpha = 1 - m; eoval(c, CX + (KIT.rnd(i + 20) - 0.5) * 180, CY + 20 + (KIT.rnd(i + 50) - 0.5) * 40 - 46 * m, 1.9, 1.9, "#fffbe6"); } } c.globalAlpha = 1;
    },
  };
})();
(function () {
  var X = 400, Y = 640, FX = 474;
  var shade = function (c, x, y, w, a) { if (a <= 0 || w <= 0) return; c.globalAlpha = 0.5 * a; eoval(c, x, y, w + 4, w * 0.24 + 2, "#1a1826"); c.globalAlpha = 0.9 * a; eoval(c, x, y, w, w * 0.22, "#0b0a13"); c.globalAlpha = 1; };
  ABIL.stealth = {
    g: "Units", b: "Rogue: Stealth", vs: ["Hides", "Is found"], n: ["The Rogue crosses its daggers and sinks into its own shadow. The shadow shrinks to a thin line and is gone.", "An enemy comes too close. A shadow stretches out towards it, and the Rogue leaps out with both daggers drawn."], T: 1.6, hit: 0.72, box: ABC,
    cast: [["foot", "e", "s"], ["rogue", "o", "s", { clip: 1 }]],
    at: function (t, v) {
      if (!v) {
        var a = abump(t, 0.05, 0.28, 0.9, 1), u = KIT.seg(t, 0.36, 1.02); u = u * u * (3 - 2 * u);
        return [abf(FX, Y, -1, {}, { h: 1 }), t > 1.04 ? abf(X, Y, 1, { o: 0 }, { r: 0 }) : abf(X, Y, 1, { y: 5 * a + 112 * u, sx: 1 - 0.14 * u, sy: 1 - 0.07 * a, k: { "k-dl": [-92 * a, -15, -2], "k-dr": [92 * a, 15, -2] } }, { r: 1 - KIT.seg(t, 0.7, 1) })];
      }
      var g = 1 - KIT.seg(t, 0.4, 0.5), st = abump(t, 0.6, 0.7, 0.8, 1.15), E = abrun(t, t > 0 && t < 0.5 ? g : 0, 0); E.x = -64 * (1 - KIT.seg(t, 0, 0.48)); E.x = E.x || 0;
      if (st > 0) E = { x: -20 * st, y: -24 * abump(t, 0.6, 0.7, 0.72, 0.88), r: -16 * st, k: { "k-spear": [-26 * st, 28, 6, 0, -8 * st], "k-helm": [0, 0, -30, 0, -13 * abump(t, 0.62, 0.74, 0.76, 0.94)], "k-shield": [0, -20, 11, 8 * st, -6 * st] } };
      var up = KIT.seg(t, 0.5, 0.74), h = 40 * abump(t, 0.6, 0.76, 0.8, 1.0), sp = abump(t, 0.6, 0.76, 0.86, 1.04), l = abump(t, 0.98, 1.04, 1.08, 1.3), s = akf(t, [1.0, 0, 1.12, 1, 1.32, 1, 1.56, 0]);
      return [abf(FX, Y, -1, E), t < 0.48 ? abf(X, Y, 1, { o: 0 }, { r: 0 }) : abf(X, Y, 1, { x: -10 * (1 - KIT.ez(up)), y: 112 * (1 - KIT.ez(up)) - h, r: 7 * sp, sy: 1 - 0.13 * l, k: { "k-dl": [100 * sp - 34 * s, -15, -2], "k-dr": [-112 * sp - 62 * s, 15, -2], "k-ll": [44 * sp + 14 * s, -8, 22], "k-lr": [-38 * sp - 14 * s, 8, 22] } }, { r: KIT.seg(t, 0.7, 1) })];
    },
    bk: function (c, t, v) {
      if (!v) {
        var w = akf(t, [0.05, 0, 0.36, 29, 0.95, 26, 1.38, 34]), f = 1 - KIT.seg(t, 1, 1.5), a = KIT.seg(t, 0.05, 0.2) * f; if (a <= 0) return;
        if (t < 1) shade(c, X, Y, w, a); else { c.globalAlpha = 0.85 * a; eoval(c, X, Y, w, 5.5 * f + 0.4, "#0b0a13"); c.globalAlpha = 1; } return;
      }
      /* the shadow runs over the ground and stops in front of the enemy */
      var q = KIT.ez(KIT.seg(t, 0.1, 0.5)), b = KIT.seg(t, 0.08, 0.2) * (1 - KIT.seg(t, 0.85, 1.25)), i; if (b <= 0) return;
      for (i = 5; i > 0; i--) { c.globalAlpha = 0.34 * b * (1 - i / 6) * (1 - KIT.seg(t, 0.5, 0.75)); eoval(c, 300 + (X - 300) * q - i * 11 * (1 - 0.5 * q), Y, 15, 3.6, "#0b0a13"); }
      shade(c, 300 + (X - 300) * q, Y, 14 + 15 * KIT.seg(t, 0.4, 0.58), b);
    },
    fx: function (c, t, v) {
      var e = v ? abump(t, 0.2, 0.28, 0.42, 0.5) : abump(t, 1.0, 1.1, 1.18, 1.32), x = v ? 300 + (X - 300) * KIT.ez(KIT.seg(t, 0.1, 0.5)) : X;
      /* two eyes look out of the shadow */
      if (e > 0) [-1, 1].forEach(function (s) { c.globalAlpha = 0.4 * e; eoval(c, x + s * 5.5, Y - 0.5, 5, 3.4 * e, "#8fd0ff"); c.globalAlpha = e; eoval(c, x + s * 5.5, Y - 0.5, 2.8, 1.9 * e, "#e8f6ff"); }); c.globalAlpha = 1;
      if (!v) { for (var i = 0; i < 12; i++) { var u = KIT.seg(t, 0.4 + i * 0.045, 0.85 + i * 0.045); if (u > 0 && u < 1) { c.globalAlpha = 0.75 * (1 - u); var r = i * 2.4; eoval(c, X + Math.cos(r) * (30 + 9 * u), Y - 2 - 22 * u, 5 * (1 - u) + 1.4, 6 * (1 - u) + 1.4, i % 2 ? "#23212f" : "#4a4660"); } } c.globalAlpha = 1; return; }
      KIT.burst(c, t, 0.52, X, Y - 2, ["#0b0a13", "#2b2838", "#5d5878"], 18, 46, 0.6, 5); abl(c, X, Y, AZ.s, function (c) { bsmoke(c, t, 0.54, 0, -4, 9, 40, 0.55); });
      var F = this.at(t, 1)[1], a = abp(F, AZ.s, "k-dl", -37, 24), b = abp(F, AZ.s, "k-dr", 37, 24); KIT.spark(c, t, 0.76, a[0], a[1], 7, "#e8eefc"); KIT.spark(c, t, 0.78, b[0], b[1], 7, "#e8eefc"); KIT.flash(c, t, 0.76, a[0], a[1], 14, "#fff", 0.2); KIT.flash(c, t, 0.78, b[0], b[1], 14, "#fff", 0.2);
      cdust(c, t, 1.0, X, Y, 8, 22, 0.42);
    },
  };
})();
(function () {
  /* Warship: broadside at the land. Its side is towards us and the coast, the guns are along the hull */
  var SX = 892, SY = 148, PT = [-30, -14, 2, 18, 34], T0 = [1.06, 1.18, 1.3, 1.42, 1.54], FL = 0.5, G = [[-44, -6], [-24, 12], [0, -9], [22, 12], [42, -6]], BX = 754, BY = 292, KO = { 1: 1, 3: 1 };
  AZ.t = 0.25;
  ABIL.broadside = {
    g: "Units", b: "Warship: Manned guns", n: "Five Foot Soldiers climb on deck and man the cannons. The Warship swings its side to the coast and fires them one after another at an army on land.", T: 3.2, hit: 1.62, box: [684, 68, 340, 255],
    cast: G.map(function () { return ["foot", "e", "s"]; }).concat([["warship", "o", "m"]], PT.map(function () { return ["foot", "o", "t", { clip: 1 }]; })),
    sh: function (t) {
      var k = 0, tu = abump(t, 0.08, 0.26, 0.3, 0.56), b = abump(t, 0, 0.3, 2.4, 2.95); T0.forEach(function (a) { k += abump(t, a, a + 0.04, a + 0.06, a + 0.24); });
      return abf(SX, SY, 1, { x: 10 * tu, y: -7 * k + 2.2 * Math.sin(t * 5) * b, r: 1.7 * Math.sin(t * 3.7) * b + 4 * tu, sx: 1 - 0.36 * tu });
    },
    at: function (t) {
      var F = this.sh(t);
      return G.map(function (s, i) { var v = t - T0[i] - FL, up = t < T0[i] + FL ? 0.6 * abump(t, 1.12, 1.3, 1.9, 2) : 0, P = KO[i] ? abfall(v) : abhurt(v); if (up) P = { y: -7 * Math.abs(Math.sin(t * 19 + i)) * up, r: -8 * up }; return abf(BX + s[0], BY + s[1], 1, P, { r: KO[i] ? 1 - KIT.seg(v, 0.7, 1.1) : 1 }); })
        .concat([F], PT.map(function (x, i) { var a = 0.42 + i * 0.05, h = KIT.ez(KIT.seg(t, a, a + 0.26)) * (1 - KIT.ez(KIT.seg(t, 2.4 + i * 0.04, 2.64 + i * 0.04))), d = abump(t, T0[i] - 0.12, T0[i] - 0.02, T0[i] + 0.06, T0[i] + 0.24), q = abp(F, AZ.m, "", x, 9); return abf(q[0], q[1], 1, h > 0 ? { y: 116 - 92 * h + 17 * d, r: 5 * d, o: 1, k: { "k-helm": [0, 0, -30, 0, 5 * d], "k-spear": [0, 28, 6, 0, 0, 0.001] } } : { o: 0 }, { r: 0 }); }));
    },
    bk: function (c, t) {
      abl(c, SX, SY, AZ.m, function (c) { var a = abump(t, 0.06, 0.24, 0.42, 0.72), i, u; if (a > 0) { c.globalAlpha = a; for (i = 0; i < 3; i++) eoval(c, 0, 0, 66 + i * 13, 12 + i * 4, FOAM, 3.4 - i); } for (i = 0; i < 5; i++) { u = KIT.seg(t, T0[i], T0[i] + 0.7); if (u > 0 && u < 1) { c.globalAlpha = 0.7 * (1 - u); eoval(c, 0, 0, 58 + 38 * u, 11 + 9 * u, FOAM, 2.6); } } c.globalAlpha = 1; });
      G.forEach(function (s, i) { var a = t > T0[i] + FL ? 1 - KIT.seg(t, 2.6, 2.95) : 0; if (a > 0) { c.globalAlpha = a; eoval(c, BX + s[0], BY + s[1] + 3, 14, 4.6, "#6b5236"); eoval(c, BX + s[0], BY + s[1] + 3.6, 10.5, 3.2, "#2a1d14"); c.globalAlpha = 1; } });
    },
    fx: function (c, t) {
      var F = this.sh(t), z = AZ.m, i;
      for (i = 0; i < 5; i++) {
        var o = KIT.ez(KIT.seg(t, 0.72 + i * 0.05, 0.92 + i * 0.05)) * (1 - KIT.ez(KIT.seg(t, 2.2 + i * 0.04, 2.42 + i * 0.04))), k = abump(t, T0[i], T0[i] + 0.03, T0[i] + 0.06, T0[i] + 0.26), q = abp(F, z, "", PT[i], 24), L = 11 * o * (1 - 0.6 * k), mx = q[0] - 0.42 * L, my = q[1] + L;
        /* the barrel points at us and down to the coast */
        if (o > 0) { c.globalAlpha = Math.min(1, o * 4); eline(c, [[q[0], q[1]], [mx, my]], "#17121c", 9.6); eline(c, [[q[0], q[1]], [mx, my]], "#59616b", 6.6); eoval(c, mx, my, 4.9, 4.4, "#17121c"); eoval(c, mx, my, 4, 3.5, "#89919b"); eoval(c, mx, my, 2.3, 2, "#0d0a10"); c.globalAlpha = 1; }
        /* the fuse */
        var f = KIT.seg(t, T0[i] - 0.16, T0[i]); if (f > 0 && f < 1) { eoval(c, q[0] + 2, q[1] - 7 + 4 * f, 2 + 1.6 * Math.sin(t * 90), 2, "#ffe58a"); KIT.flash(c, 0.35, 0, q[0] + 2, q[1] - 6, 7, "#ffb03a", 1); }
        var F0 = this.sh(T0[i]), p0 = abp(F0, z, "", PT[i], 24), x0 = p0[0] - 5, y0 = p0[1] + 12, tx = BX + G[i][0], ty = BY + G[i][1] - 6, u = KIT.seg(t, T0[i], T0[i] + FL), th = T0[i] + FL;
        KIT.flash(c, t, T0[i], x0, y0 + 4, 30, "#ffd27a", 0.17); apuff(c, t, T0[i], x0 - 5, y0 + 8, 8, 25, "#e2e4ea", 0.8);
        if (u > 0 && u < 1) { var ps = [], j; for (j = 6; j >= 0; j--) ps.push(KIT.arcPos(Math.max(0, u - j * 0.035), x0, y0, tx, ty, 30)); c.globalAlpha = 0.45; KIT.trail(c, ps, "#f0ead8", 5); c.globalAlpha = 1; var b = ps[6], r = 4.6 + 1.6 * Math.sin(u * 3.14); eoval(c, b[0], b[1], r, r, "#15161b"); eoval(c, b[0] - 1.5, b[1] - 1.7, 1.5, 1.4, "#8a919b"); }
        KIT.flash(c, t, th, tx, ty, 32, "#ffcf7a", 0.22); KIT.burst(c, t, th, tx, ty, ["#ffc23a", "#d8c49a", "#6b4a32", "#a98d62"], 13, 42, 0.6, 3.8); cdust(c, t, th + 0.02, tx, ty + 6, 8, 27, 0.55); KIT.ring(c, t, th, tx, ty + 6, 32, "#ffe0a8", 0.36, 3);
      }
    },
  };
})();
(function () {
  /* Monster: Run amok. M = its way over the border, S = who stands there */
  var M0 = [258, 570], M1 = [408, 642], TC = 0.98, TB = 1.3, S = [[-52, -8, 1.24, -52, 74], [-28, 22, 1.36, -34, 60], [4, -16, 1.42, 26, 96], [34, 20, 1.66, 56, 70], [48, -10, 1.5, 84, 82], [76, 12, 0, 0, 0]];
  ABIL.amok = {
    g: "Units", b: "Monster: Run amok", n: "The Monster's eyes glow red. It beats its chest, roars and smashes through the border into the next space, where it throws everyone about with its club.", T: 2.9, hit: 1.46, box: [205, 462, 340, 255],
    cast: [["foot", "e", "s"], ["foot", "e", "s"], ["foot", "e", "s"], ["monster", "o", "m"], ["foot", "e", "s"], ["foot", "e", "s"], ["foot", "e", "s"]],
    mo: function (t) {
      var u = KIT.seg(t, TC, 1.44), e = u * u * 0.4 + u * 0.6, run = t > TC && t < 1.46 ? 1 : 0, s = Math.sin((t - TC) * 27) * run, q = abump(t, 0.06, 0.16, 0.5, 0.58), bt = Math.sin((t - 0.1) * 28) * q, ro = abump(t, 0.52, 0.64, 0.84, 0.96), cr = abump(t, 0.9, 0.97, 0.99, 1.06), sw = KIT.ez(KIT.seg(t, 1.42, 1.86)), fin = abump(t, 1.84, 1.98, 2.0, 2.1), pant = Math.sin(t * 11) * abump(t, 2.12, 2.25, 2.5, 2.85);
      var club = akf(t, [0.06, 0, 0.16, -20, 0.5, -20, 0.64, -96, 0.84, -96, 0.98, -40, 1.24, -64, 1.32, 74, 1.42, 40, 1.52, 96, 1.84, 96, 1.98, -84, 2.1, 66, 2.3, 58, 2.7, 0]);
      return abf(M0[0] + (M1[0] - M0[0]) * e, M0[1] + (M1[1] - M0[1]) * e, sw > 0 && sw < 1 && Math.floor(sw * 4 + 0.5) % 2 ? -1 : 1, {
        y: -Math.abs(s) * 9 - 16 * ro * Math.abs(Math.sin(t * 34)) * 0.2 + 5 * cr - 22 * fin + 1.5 * pant, r: 3 * bt - 9 * ro + 14 * run + 5 * s + 7 * abump(t, 2.06, 2.12, 2.2, 2.4), sx: (1 + 0.05 * ro) * (sw > 0 && sw < 1 ? 0.35 + 0.65 * Math.abs(Math.cos(sw * 12.566)) : 1), sy: 1 - 0.1 * cr + 0.06 * ro + 0.02 * pant,
        k: { "k-club": [club + 14 * bt * (q > 0 ? 1 : 0), 23, -3, 0, -5 * ro], "k-fist": [akf(t, [0.06, 0, 0.16, -74, 0.5, -74, 0.64, 96, 0.84, 96, 1.0, 20, 1.9, 40, 2.4, 0]) - 26 * bt, -23, -3, 0, -5 * ro], "k-ll": [44 * s + 12 * ro, -11, 24], "k-lr": [-44 * s - 12 * ro, 12, 24] },
      });
    },
    at: function (t) {
      var A = S.map(function (s, i) { var v = t - s[2], P = {}, f = -1, o = {}; if (s[2] && v > 0) { P = abtoss(v, -s[3], s[4]); o.r = 1 - KIT.seg(v, 0.05, 0.4); } else if (!s[2]) { var j = abump(t, 1.12, 1.24, 2.3, 2.75), h = abump(t, 2.06, 2.16, 2.2, 2.42); P = { x: -20 * j, r: -10 * j, y: -22 * h - 3 * Math.abs(Math.sin(t * 21)) * j, k: { "k-shield": [0, -20, 11, 12 * j, -6 * j] } }; } else { var w = abump(t, 0.62, 0.78, 1.2, 1.3); P = { x: -5 * w, r: -7 * w + 2 * Math.sin(t * 40) * w }; } return abf(ABB[0] + s[0], ABB[1] + s[1], f, P, o); });
      return [A[0], A[2], A[4], this.mo(t), A[1], A[3], A[5]];
    },
    bk: function (c, t) {
      var a = 1 - KIT.seg(t, 2.4, 2.85), i; if (a <= 0) return;
      /* its feet break the ground, and the ground breaks at the border */
      for (i = 0; i < 5; i++) { var t0 = 1.0 + i * 0.09; if (t > t0) { var F = this.mo(t0); c.globalAlpha = 0.6 * a; eoval(c, F.x + (i % 2 ? 9 : -9), F.y, 11, 4, "#3a2a1c"); } } c.globalAlpha = 1;
      c.globalAlpha = a; abl(c, 326, 602, 0.6, function (c) { ecrack(c, t, 1.18, 0, 80); }); if (t > 2.1) abl(c, M1[0] + 26, M1[1], 0.6, function (c) { ecrack(c, t, 2.1, 0, 90); }); c.globalAlpha = 1;
    },
    fx: function (c, t) {
      var me = this, F = this.mo(t), z = AZ.m, g = abump(t, 0.02, 0.2, 2.2, 2.7), i;
      if (g > 0) [-8, 8].forEach(function (x) { var q = abp(F, z, "", x, -26); KIT.flash(c, 0.35, 0, q[0], q[1], 13 * g, "#ff2a1a", 1); c.globalAlpha = g; eoval(c, q[0], q[1], 2.9, 2.9, "#ff3a24"); eoval(c, q[0], q[1], 1.2, 1.2, "#ffe9a8"); c.globalAlpha = 1; });
      /* fists on its chest, then the roar */
      for (i = 0; i < 4; i++) { var h0 = 0.18 + i * 0.1, q = abp(F, z, "", i % 2 ? 9 : -9, 4); KIT.flash(c, t, h0, q[0], q[1], 13, "#ffe0b0", 0.13); KIT.ring(c, t, h0, q[0], q[1], 24, "#ffd9a0", 0.26, 2.4); }
      var m = abp(this.mo(0.7), z, "", 0, -14); bhowl(c, t, 0.58, m[0], m[1], 92, "#ff9a6a", 0.35); bhowl(c, t, 0.58, m[0], m[1], 70, "#ff9a6a", 3.6);
      cdust(c, t, TC, M0[0], M0[1], 10, 34, 0.45);
      for (i = 0; i < 6; i++) { var t0 = 1.0 + i * 0.075, b = this.mo(t0); cdust(c, t, t0, b.x - 8, b.y, 6, 20, 0.42); }
      /* the border bursts */
      KIT.ring(c, t, 1.18, 326, 602, 58, "#f6ead0", 0.4, 5); ebits(c, t, 1.18, 326, 598, 9, 74, 0.75, function (i) { astone(c, 0, 0, 6 - (i % 3), 0); });
      S.forEach(function (s) { if (!s[2]) return; var x = ABB[0] + s[0], y = ABB[1] + s[1] - 26; KIT.flash(c, t, s[2], x, y, 28, "#ffe0b0", 0.2); KIT.spark(c, t, s[2], x, y, 8, "#ffd25a"); KIT.burst(c, t, s[2], x, y, ["#fff3d8", "#ffb06a"], 6, 32, 0.35, 3); cdust(c, t, s[2] + 0.6, x + s[3] * AZ.s, y + 26, 6, 18, 0.4); });
      /* the club goes round and round */
      var w = KIT.seg(t, 1.42, 1.86); if (w > 0 && w < 1) { var a0 = KIT.ez(w) * 12.566; for (i = 0; i < 10; i++) { c.globalAlpha = 0.6 * (1 - i / 10) * Math.min(1, (1 - w) * 5); c.lineWidth = 9 * (1 - i / 11); c.strokeStyle = i < 3 ? "#fff6e0" : "#e9c79a"; c.beginPath(); c.ellipse(F.x, F.y - 26, 54, 19, 0, a0 - (i + 1) * 0.17, a0 - i * 0.17); c.stroke(); } c.globalAlpha = 1; }
      var X = M1[0] + 26; KIT.flash(c, t, 2.1, X, M1[1] - 4, 36, "#ffe0b0", 0.22); KIT.ring(c, t, 2.1, X, M1[1], 82, "#f6ead0", 0.5, 6); cdust(c, t, 2.1, X, M1[1], 9, 34, 0.45); ebits(c, t, 2.1, X, M1[1] - 4, 8, 60, 0.7, function (i) { astone(c, 0, 0, 5 - (i % 3), 0); });
    },
  };
})();

/* plays one ability: svg = figures, bk / fr = canvases behind and in front, v = version */
function abilScene(svg, bk, fr, id, v) {
  var A = ABIL[id], B = A.box, cs = [bk.getContext("2d"), fr.getContext("2d")];
  svg.setAttribute("viewBox", B.join(" "));
  svg.innerHTML = A.cast.map(function (a, i) {
    var o = a[3] || {}, c = a[1] === "o" ? ABO : a[1] === "e" ? ABE : a[1], z = AZ[a[2]], rx = ((UNITART[a[0]] || {}).rx || 44) * z, m = ABART[a[0]] ? ABART[a[0]](c) : unitArt(a[0], c, o.shape || "ram");
    return '<g><ellipse rx="' + rx + '" ry="' + 8 * z + '" cy="' + -z + '" fill="' + c + '" fill-opacity=".3" stroke="' + BA.o + '" stroke-width="' + 5 * z + '"/><ellipse rx="' + rx + '" ry="' + 8 * z + '" cy="' + -z + '" fill="none" stroke="' + c + '" stroke-width="' + 2.8 * z + '"/></g>' + (o.clip ? '<clipPath id="abcl' + i + '"><rect x="' + B[0] + '" y="' + (B[1] - 200) + '" width="' + B[2] + '" height="10"/></clipPath><g clip-path="url(#abcl' + i + ')"><g>' + m + "</g></g>" : "<g>" + m + "</g>");
  }).join("");
  var ring = [], fig = [], cl = [], n = 0;
  A.cast.forEach(function (a, i) { ring[i] = svg.children[n++]; if ((a[3] || {}).clip) { cl[i] = svg.children[n++].firstChild; fig[i] = svg.children[n++].firstChild; } else fig[i] = svg.children[n++]; });
  /* all rings lie on the ground, under every figure */
  ring.slice().reverse().forEach(function (r) { svg.insertBefore(r, svg.firstChild); });
  var draw = function (t) {
    t = Math.max(0, Math.min(A.T, t)); var end = t >= A.T, k = bk.width / B[2];
    A.at(t, v).forEach(function (F, i) {
      var z = AZ[A.cast[i][2]], P = F.P;
      fig[i].style.display = F.h ? "none" : ""; if (F.h) { ring[i].setAttribute("opacity", 0); return; }
      apose(fig[i], Object.assign({}, P, { x: F.f * (P.x || 0), sx: F.f * (P.sx || 1), r: P.r || 0 }), [F.x, F.y, z, z]);
      ring[i].setAttribute("transform", "translate(" + F.x.toFixed(1) + "," + F.y.toFixed(1) + ")"); ring[i].setAttribute("opacity", (F.r === undefined ? 1 : Math.max(0, F.r)).toFixed(2));
      if (cl[i]) cl[i].setAttribute("height", (F.y + 3 * z - B[1] + 200 + (end ? 40 : 0)).toFixed(1));
    });
    if (A.post) A.post(t, v, fig);
    cs.forEach(function (c, i) {
      c.setTransform(k, 0, 0, k, -B[0] * k, -B[1] * k); c.clearRect(B[0], B[1], B[2], B[3]);
      var f = i ? A.fx : A.bk; if (!f || t <= 0) return;
      /* what stays behind (a trap that was found) is drawn at the end too */
      if (end && i) return; c.lineCap = c.lineJoin = "round"; f.call(A, c, t, v); c.globalAlpha = 1;
    });
  };
  return { draw: draw, hit: A.hit, len: A.T, T: A.T, rest: function () { draw(A.T); } };
}
