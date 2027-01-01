/* ===== Last attacks: what a unit does when it is already lost but still has its attack (on the review page and in the game) =====
   LAST[id] = {n: what it does, hit, fall: when it goes down, at(t) = pose, fx(c, t, S), hide: parts that are gone after the attack (thrown, broken),
   own: 1 = at() plays the fall too, e = the text for it, sm: burning places [part, x, y, size], gone: when the hidden parts fade [from, to],
   wd: room around the picture, pre / grab / hurt as in elite-art.js, vs: one entry per shape}. at and fx get the scene S: S.z = its size, S.x, S.y = where it hits.
   The first half second is the same idea for all: badly hurt (bent, some on fire; no arrows in it and no dark tint, his wish), it pulls itself together.
   lastOf(id) = an entry like ATK[id]: the attack and then its own death (DIE) where it stands at that moment. The unit looks right. */
var LAST = {}, LASTN = 0;
/* a thrown thing turns along its way: fn draws it at 0,0 pointing to the right */
function lfly(c, t, t0, t1, a, b, h, fn, spin) {
  var u = KIT.seg(t, t0, t1);
  if (u <= 0 || u >= 1) return;
  var p = KIT.arcPos(u, a[0], a[1], b[0], b[1], h), q = KIT.arcPos(Math.min(1, u + 0.02), a[0], a[1], b[0], b[1], h);
  c.save(); c.translate(p[0], p[1]); c.rotate(spin ? spin * (t - t0) : Math.atan2(q[1] - p[1], q[0] - p[0])); fn(u); c.restore();
}
function lshape(c, d, f, w) { var p = CBP_L[d] || (CBP_L[d] = new Path2D(d)); c.fillStyle = f; c.fill(p); if (w) { c.lineWidth = w; c.strokeStyle = BA.o; c.lineJoin = "round"; c.stroke(p); } }
var CBP_L = {};
function lspear(c) { eline(c, [[-54, 0], [30, 0]], "#a4703f", 3); lshape(c, "M50 0L34 7L26 0L34-7Z", "#e6edf4", 2.3); }
function lknife(c) { lshape(c, "M-9-2.4H2V2.4H-9Z", "#5a3b28", 1.6); lshape(c, "M1-6H5V6H1Z", "#edbf45", 1.5); lshape(c, "M5-4H19L27 0L19 4H5Z", "#e6edf4", 1.8); }
/* flames and smoke that come out of something burning; z = size */
function lburn(c, t, x, y, z) {
  for (var i = 0; i < 4; i++) { var u = (t * 0.8 + i / 4) % 1; c.globalAlpha = 0.5 * Math.sin(u * 3.14); c.fillStyle = i % 2 ? "#4a4650" : "#6a6570"; c.beginPath(); c.arc(x - u * 16 * z + Math.sin(i * 2 + u * 4) * 4 * z, y - 12 * z - u * 42 * z, (5 + u * 11) * z, 0, 6.283); c.fill(); }
  c.globalAlpha = 1;
  [["#ff5a1a", 1], ["#ffc23a", 0.58]].forEach(function (q, k) {
    c.fillStyle = q[0]; c.beginPath();
    for (var j = -1; j < 2; j++) { var h = (15 - Math.abs(j) * 5 + 4 * Math.sin(t * 17 + j * 2 + k)) * z * q[1], X = x + j * 6 * z * q[1], w = 5.4 * z * q[1]; c.moveTo(X - w, y); c.quadraticCurveTo(X - w, y - h * 0.5, X + Math.sin(t * 13 + j) * 3 * z, y - h); c.quadraticCurveTo(X + w, y - h * 0.5, X + w, y); c.closePath(); }
    c.fill();
  });
}
/* trembling with effort: 1 while it pulls itself together */
function ltry(t, b) { return Math.sin(t * 46) * abump(t, 0.05, 0.25, b - 0.12, b); }
/* between two poses, u = 0 to 1; x stays out (the fall starts where the unit is) */
function lmix(A, B, u) {
  if (u >= 1) return B;
  var m = function (a, b, d) { a = a === undefined ? d : a; b = b === undefined ? d : b; return a + (b - a) * u; }, P = { x: B.x, y: m(A.y, B.y, 0), r: m(A.r, B.r, 0), sx: m(A.sx, B.sx, 1), sy: m(A.sy, B.sy, 1), o: m(A.o, B.o, 1), w: m(A.w, B.w, 0), k: {} }, a = A.k || {}, b = B.k || {};
  Object.keys(Object.assign({}, a, b)).forEach(function (k) {
    var p = a[k] || a[k.split(":")[0]], q = b[k] || b[k.split(":")[0]], V = q || p; p = p || []; q = q || [];
    P.k[k] = [m(p[0], q[0], 0), V[1], V[2], m(p[3], q[3], 0), m(p[4], q[4], 0), m(p[5], q[5], 1), m(p[6], q[6], 1), m(p[7], q[7], 1), m(p[8], q[8], 1)];
  });
  return P;
}
/* splinters: bbits counts its height from the ground */
function lbits(c, t, t0, x, y, n, sp, dur, w) { c.save(); c.translate(0, ARG); bbits(c, t, t0, x, y - ARG, n, sp, dur, function (i) { c.fillStyle = i % 2 ? "#74492a" : "#a4703f"; c.strokeStyle = BA.o; c.lineWidth = 1.8; c.beginPath(); c.rect(-w, -3, w * 2, 6); c.fill(); c.stroke(); }); c.restore(); }
/* v = shape or version for an entry with vs (Juggernaut: ram, trebuchet). S = the scene (S.z = size of the attacker, S.x, S.y = where it hits) */
function lastOf(id, v) {
  var L = LAST[id].vs ? LAST[id].vs[v || 0] : LAST[id], D = DIE[id], F = L.fall, B = null, BS = 0, NOS = { x: ART, y: ARG - 40, z: 1, xs: [ART], ht: [L.hit], ca: "#3f8fe0", cd: "#d8574d" }, last = NOS, hide = L.hide || [];
  /* the pose at the moment of the fall */
  var bp = function (S) { if (!B || BS !== S) { BS = S; B = L.own ? {} : L.at(F, S); } return B; };
  /* time in its own death: it may run during the attack (dt, see last-ends.js) */
  var dv = function (t) { return L.dt ? akf(t, L.dt) : t - F; };
  var me = {
    n: L.n, hit: L.hit, lag: L.lag, over: 2, pre: L.pre, grab: L.grab, hurt: L.hurt, L: L, dv: dv, end: L.end || F + (D.t || 1.2) + 0.2,
    at: function (t, S) {
      last = S = S || last;
      if (L.own || t < F) { var O = L.at(t, S); if (L.mod) { O.k = O.k || {}; L.mod(O, t, S); } return O; }
      /* the last pose turns softly into the fall */
      var B = bp(S), P = lmix(B, D.at(dv(t), ARA), KIT.ez((t - F) / (L.mx || 0.24))), g = L.gone || [0, 0.25]; P.x = (P.x || 0) + (B.x || 0); if (L.op) P.o = (P.o === undefined ? 1 : P.o) * L.op(t);
      var H = L.live ? L.at(t, S) : B;
      hide.forEach(function (k) { var q = H.k[k], a = q[7] === undefined ? 1 : q[7]; P.k[k] = q.slice(0, 5).concat(q[5] === undefined ? 1 : q[5], q[6] === undefined ? 1 : q[6], a * afade(t, F + g[0], F + g[1])); });
      return P;
    },
    fx: function (c, t, S) {
      var P = me.at(t, S), z = S.z || 1;
      if (t < F + 0.12) {
        (L.sm || []).forEach(function (m, i) { if (m[4] === undefined || t < m[4]) { var q = apt(P, m[0], m[1], m[2]); lburn(c, t + i * 0.37, q[0], q[1], m[3] * z); } });
        c.globalAlpha = 1;
      }
      L.fx(c, t, S); c.globalAlpha = 1;
      if (L.more) { L.more(c, t, S, P); c.globalAlpha = 1; }
      if (!L.own && !L.nf && t > F) { c.save(); c.translate(ARA + (bp(S).x || 0), 0); c.scale(-1, 1); c.translate(-ART, 0); D.fx(c, dv(t), z, S.col || S.ca, D.nw ? Object.assign({}, S, { ca: S.cd }) : S); c.restore(); c.globalAlpha = 1; }
    },
  };
  return me;
}

LAST.foot = {
  n: "gets up on one knee, lets its shield fall and throws its spear with all it has left", hit: 1.62, fall: 1.85, hide: ["k-spear", "k-shield"],
  at: function (t) {
    var up = KIT.ez(KIT.seg(t, 0.35, 0.95)), kn = 1 - 0.55 * up, j = ltry(t, 0.95), w = akf(t, [0.7, 0, 1.08, 1, 1.16, 1, 1.3, -1.25, 1.85, -1.1]), sh = KIT.seg(t, 0.5, 0.85);
    return {
      x: j * 1.2 + 10 * KIT.seg(t, 1.16, 1.34), y: 11 * kn, r: 15 * (1 - up) - 15 * w + j * 1.5,
      k: { "k-ll": [64 * kn, -7, 24, 0, -3 * kn], "k-lr": [-58 * kn, 8, 24, 2 * kn, -6 * kn], "k-helm": [-8, 0, -20, -2, 1], "k-shield": [-50 * sh, -20, 11, -12 * sh, (26 + 11 * (1 - kn)) * sh * sh + atoss(t, 0.5, 0.35, 5), 1, 1 - 0.55 * sh, 1], "k-arm": [-34 * Math.max(0, w) + 10 * Math.min(0, w), 15, -2], "k-spear": t > 1.26 ? [0, 0, 0, 0, 0, 0.001] : [akf(t, [0.7, 0, 1.05, 70]), 28, 6, akf(t, [0.7, 0, 1.08, -12]), akf(t, [0.7, 0, 1.08, -12])] },
    };
  },
  fx: function (c, t, S) {
    lfly(c, t, 1.26, 1.62, [ARA + 46, ARG - 50], [S.x - 30, S.y + 6], 26, function () { c.globalAlpha = 0.5; KIT.trail(c, [[-110, 0], [-50, 0]], "#fff", 5); c.globalAlpha = 1; lspear(c); });
    KIT.ring(c, t, 1.28, ARA + 20, ARG, 40, "#fff3c0", 0.3, 3); apuff(c, t, 0.84, ARA - 34, ARG, 5, 15, DUST, 0.45);
    if (t > 1.62 && t < 1.95) { c.save(); c.globalAlpha = afade(t, 1.8, 1.95); c.translate(S.x - 30 - (t - 1.62) * 30, S.y + 6); c.rotate(0.18); lspear(c); c.restore(); }
    KIT.flash(c, t, 1.62, S.x, S.y, 48, "#fff3d0", 0.22); KIT.slash(c, t, 1.58, S.x - 6, S.y + 6, "#fff", 0.15, 86, 0.3); KIT.spark(c, t, 1.62, S.x - 6, S.y + 6, 14);
  },
};
LAST.fighter = {
  n: "rides its dying horse into the enemy: the horse goes down, and it flies out of the saddle with its lance", e: "Both stay where they fall.", hit: 1.7, fall: 2, own: 1, end: 3,
  at: function (t) {
    var g = t > 0.6 && t < 1.42 ? 1 : 0, j = ltry(t, 0.62), s = Math.sin(t * 25) * g, x = akf(t, [0.35, 0, 0.6, -10, 1.38, 76]), d = KIT.ez(KIT.seg(t, 1.36, 1.66)), sk = 20 * KIT.seg(t, 1.38, 1.9), f = KIT.seg(t, 1.42, 1.7), m = KIT.seg(t, 1.7, 2.05), o = afade(t, 2.55, 2.9), h = [24 * d + s * 4 + 5 * (1 - KIT.seg(t, 0.4, 0.7)), 24, 34, sk, -Math.abs(s) * 7 + 15 * d, 1, 1, o];
    /* the rider: in the saddle, then through the air, then on the ground */
    var rx = 92 * f - 26 * m, ry = -34 * Math.sin(f * 3.14 * 0.72) + 77 * m * m, rr = 22 * (1 - KIT.seg(t, 0.5, 0.8)) + 58 * f + 36 * m;
    return {
      x: x + j * 1.3, y: 5 * (1 - KIT.seg(t, 0.4, 0.7)),
      k: {
        "k-horse": h, "k-saddle": h.slice(), "k-l1": [s * 34 - 30 * d, -26, 12], "k-l3": [s * 28 - 44 * d, -18, 14], "k-l2": [-s * 32 + 62 * d, 12, 12], "k-l4": [-s * 36 + 78 * d, 20, 10],
        "k-rider": [rr, -4, -20, rx, ry, 1, 1, o],
        "k-lance": [akf(t, [0.5, 24, 0.95, 88, 1.5, 88, 1.7, 97, 2, 128]), -26, -10, akf(t, [0.5, 0, 0.95, 32]) + rx + (t < 1.7 ? 14 * f : 14), akf(t, [0.5, 0, 0.95, 5]) + ry * 0.9, 1, 1, o],
        "k-arm": [akf(t, [0.5, 0, 0.95, -100]), -14, -18],
      },
    };
  },
  fx: function (c, t, S) {
    for (var i = 0; i < 6; i++) apuff(c, t, 0.66 + i * 0.12, ARA - 14 + i * 14, ARG, 4, 14, DUST, 0.45);
    apuff(c, t, 1.5, ARA + 120, ARG, 10, 34, DUST, 0.6); apuff(c, t, 2.0, ARA + 182, ARG, 8, 26, DUST, 0.55);
    KIT.slash(c, t, 1.62, S.x - 6, S.y - 2, "#fff", 0.3, 96, 0.32); KIT.flash(c, t, 1.7, S.x, S.y, 54, "#fff3d0", 0.24); KIT.spark(c, t, 1.7, S.x - 4, S.y, 18); KIT.ring(c, t, 1.7, S.x, ARG, 52, "#fff3c0", 0.45, 4);
  },
};
LAST.wizard = {
  n: "pulls all its fire into itself until it glows, leaps at the enemy and explodes", e: "Only its hat floats down.", hit: 1.5, fall: 1.5, own: 1, end: 2.95,
  at: function (t) {
    var up = KIT.ez(KIT.seg(t, 0.35, 0.7)), g = KIT.seg(t, 0.55, 1.05), j = Math.sin(t * 52) * (0.5 * abump(t, 0.05, 0.2, 0.3, 0.45) + 1.5 * g) * (t < 1.1 ? 1 : 0), cr = abump(t, 0.92, 1.05, 1.08, 1.16), f = KIT.seg(t, 1.1, 1.5), d = KIT.seg(t, 1.5, 1.62), v = t - 1.5, u = KIT.seg(v, 0.1, 1.05), on = t < 1.5;
    return {
      x: 158 * f + j, y: 7 * (1 - up) - (66 * Math.sin(f * 2.75) + 0) * (1 - d), sy: (0.93 + 0.07 * up) * (1 - 0.17 * cr), r: (14 * (1 - up) - 6 * cr + 44 * KIT.ez(f)) * (1 - d), w: on ? 0.2 * g + 0.75 * f : 0,
      k: {
        "k-rest": [0, 0, 0, 0, 0, 1 + 0.16 * f, 1, on ? 1 : 0],
        /* both arms up in the leap */
        "k-staff": [-20 * g - 34 * f, 13, 0, 0, -8 * g], "k-hand": [60 * g + 60 * f, -13, 0],
        "k-hat": on ? [6 * (1 - up) - 10 * f, 0, -30, 0, 2 * up + j * 0.6] : [Math.sin(u * 11) * 20 * (1 - u * 0.7) + 300 * KIT.ez(KIT.seg(v, 0, 0.3)) - 300 * (v > 0.3 ? 1 : 0) + 60 * KIT.seg(v, 0, 0.3) * (v < 0.3 ? 1 : 0), 0, -30, Math.sin(u * 9.4) * 16 * (1 - u) - 10 * u, -62 * KIT.ez(KIT.seg(v, 0, 0.22)) + 128 * u * u * (3 - 2 * u), 1, 1, afade(v, 1.15, 1.4)],
      },
    };
  },
  fx: function (c, t, S) {
    var P = this.at(t), q = apt(P, "", 0, 4), i, a, u, g = KIT.seg(t, 0.5, 1.05), x = S.x - 22, y = S.y - 2;
    if (t > 0.5 && t < 1.5) {
      /* fire runs into it from all sides, then it drags a tail of fire behind it */
      if (t < 1.1) for (i = 0; i < 14; i++) { u = (t * 1.7 + i / 14) % 1; a = i * 2.4; c.globalAlpha = Math.sin(u * 3.14) * g; c.fillStyle = i % 2 ? "#ffc23a" : "#ff7a1a"; c.beginPath(); c.arc(q[0] + Math.cos(a) * 62 * (1 - u), q[1] + Math.sin(a) * 48 * (1 - u), 3.4, 0, 6.283); c.fill(); }
      if (t > 1.12) for (i = 7; i > 0; i--) { a = apt(this.at(Math.max(1.1, t - i * 0.032)), "", 0, 4); c.globalAlpha = 0.6 - i * 0.07; c.fillStyle = FIRE[i % 3]; c.beginPath(); c.arc(a[0], a[1], 19 - i * 1.8, 0, 6.283); c.fill(); }
      c.globalAlpha = 0.85; KIT.orb(c, q[0], q[1], 3 + 8 * g + 1.4 * Math.sin(t * 34), "#ff8a1e"); c.globalAlpha = 1;
    }
    apuff(c, t, 1.1, ARA, ARG, 7, 22, DUST, 0.45);
    KIT.flash(c, t, 1.5, x, y, 112, "#ffe9a8", 0.45); eboom(c, t, 1.5, x, y, 58); KIT.burst(c, t, 1.5, x, y, FIRE.concat("#7de8ff", "#fff"), 36, 112, 0.85, 6.4); KIT.ring(c, t, 1.5, x, ARG, 92, "#ffb347", 0.55, 6); KIT.ring(c, t, 1.58, x, ARG, 62, "#7de8ff", 0.5, 4); ecrack(c, t, 1.5, x, 54); apuff(c, t, 1.62, x, ARG - 24, 10, 52, "#5a5058", 0.9);
  },
};
LAST.rogue = {
  n: "rolls forward under the smoke and throws every knife it has hidden", hit: 1.5, fall: 2,
  at: function (t) {
    var ro = KIT.seg(t, 0.5, 0.92), up = KIT.ez(KIT.seg(t, 0.86, 1.05)), j = ltry(t, 0.55), k = 0, i;
    for (i = 0; i < 3; i++) k += abump(t, 1.02 + i * 0.2, 1.08 + i * 0.2, 1.1 + i * 0.2, 1.22 + i * 0.2);
    return { x: 64 * KIT.ez(ro) + j * 1.3, y: 9 - 4 * up - 16 * Math.sin(ro * 3.14), r: ro > 0 && ro < 1 ? 14 + 360 * ro : 14 - 4 * up + 6 * k, sy: 0.9, k: { "k-ll": [44 - 10 * up, -8, 22, 0, -4], "k-lr": [-46 + 6 * up, 8, 22, 0, -4], "k-dr": [akf(t, [0.95, 0, 1.02, -84, 1.12, 20, 1.2, -84, 1.32, 20, 1.4, -84, 1.52, 24]), 15, -2], "k-dl": [30 * k, -15, -2] } };
  },
  fx: function (c, t, S) {
    apuff(c, t, 0.48, ARA, ARG - 30, 11, 34, "#6d7284", 0.7); apuff(c, t, 0.78, ARA + 50, ARG - 10, 7, 22, "#6d7284", 0.55);
    for (var i = 0; i < 6; i++) { var w = Math.floor(i / 2), t0 = 1.1 + w * 0.2, y = S.y + [-16, 12, 22, -4, -24, 6][i]; lfly(c, t, t0, t0 + 0.2, [ARA + 92, ARG - 30 - (i % 2) * 14], [S.x - 8, y], 4, function () { c.globalAlpha = 0.45; KIT.trail(c, [[-44, 0], [-10, 0]], "#e8eefc", 4); c.globalAlpha = 1; lknife(c); }); KIT.spark(c, t, t0 + 0.2, S.x - 8, y, 6, "#e8eefc"); }
    KIT.flash(c, t, 1.5, S.x, S.y, 44, "#e8eefc", 0.2); KIT.slash(c, t, 1.48, S.x, S.y, "#c8a8ff", 0.7, 84, 0.3); KIT.slash(c, t, 1.5, S.x, S.y + 4, "#e8eefc", 2.4, 84, 0.3);
  },
};
LAST.priest = {
  n: "kneels and prays one last time, and the sun itself comes down on the enemy", hit: 1.75, fall: 2.05,
  at: function (t) {
    var up = KIT.ez(KIT.seg(t, 0.45, 0.85)), j = ltry(t, 0.85), s = KIT.seg(t, 0.8, 1.2);
    return { x: j, y: 8 + j * 0.6, sy: 0.84, r: 13 - 15 * up, k: { "k-staff": [8 * (1 - up), 30, 30, 0, -8 * up], "k-sun": [200 * s, 31, -39, 0, 0, 1 + 0.7 * abump(t, 0.6, 0.85, 0.9, 1.05), 1, 1 - 0.75 * s], "k-hand": [44 * up, -14, -1, 2 * up, -5 * up] } };
  },
  fx: function (c, t, S) {
    var u = KIT.seg(t, 0.85, 1.25), d = KIT.seg(t, 1.45, 1.75), x = ARA + 31 + (S.x - ARA - 31) * KIT.ez(u), y = ARG - 82 - 58 * Math.sin(u * 1.57) + (S.y - ARG + 140) * d * d, R = 9 + 17 * u + 4 * d, i, a, G, w;
    if (t > 0.85 && t < 1.78) {
      KIT.flash(c, 0.35, 0, x, y, R * 3, "#ffe07a", 1); c.save(); c.translate(x, y); c.rotate(t * 2.4);
      for (i = 0; i < 8; i++) { c.rotate(0.7854); c.fillStyle = "#ffd24a"; c.beginPath(); c.moveTo(-R * 0.3, -R * 1.05); c.lineTo(0, -R * 1.75); c.lineTo(R * 0.3, -R * 1.05); c.closePath(); c.fill(); c.lineWidth = 1.8; c.strokeStyle = BA.o; c.stroke(); }
      c.restore(); eoval(c, x, y, R + 2, R + 2, BA.o); eoval(c, x, y, R, R, "#ffe07a"); eoval(c, x - R * 0.2, y - R * 0.25, R * 0.55, R * 0.5, "#fff6d0");
    }
    w = abump(t, 1.68, 1.78, 2, 2.3); if (w > 0) { G = c.createLinearGradient(S.x - 44 * w, 0, S.x + 44 * w, 0); [[0, 0], [0.3, 0.7], [0.5, 0.95], [0.7, 0.7], [1, 0]].forEach(function (q) { G.addColorStop(q[0], "rgba(255,232,150," + q[1] + ")"); }); c.fillStyle = G; c.fillRect(S.x - 44 * w, -20, 88 * w, ARG + 24); }
    KIT.flash(c, t, 1.75, S.x, S.y, 88, "#fff3c0", 0.4); KIT.burst(c, t, 1.75, S.x, S.y, ["#fff6d0", "#ffd24a", "#fff"], 26, 84, 0.7, 5); KIT.ring(c, t, 1.75, S.x, ARG, 72, "#ffe07a", 0.6, 5);
  },
};
LAST.warship = {
  n: "burns and takes water, sets every sail and rams the enemy, and its powder blows up", e: "It goes down bow first.", hit: 1.55, fall: 1.6, own: 1, end: 2.9, sea: 1, sm: [["", -20, 8, 1, 1.56], ["", 14, -30, 0.9, 1.56]],
  at: function (t) {
    var go = KIT.seg(t, 0.55, 1.55), j = ltry(t, 0.6), s = KIT.seg(t, 1.6, 2.7), h = abump(t, 1.52, 1.58, 1.62, 1.85);
    return { x: 118 * go * go + 6 * KIT.seg(t, 1.55, 1.7) + j, y: 5 + 2 * Math.sin(t * 9) * (1 - s) + 66 * s * s - 10 * h, r: -7 * (1 - KIT.seg(t, 0.5, 0.8)) - 5 * abump(t, 0.6, 0.9, 1.3, 1.5) + 10 * h + 46 * KIT.ez(s), o: afade(t, 2.2, 2.65), k: { "k-gun": [0, 0, 0, -24, 0] } };
  },
  fx: function (c, t, S) {
    for (var i = 0; i < 9; i++) KIT.burst(c, t, 0.66 + i * 0.1, ARA + 40 + 118 * Math.pow(i / 9, 2), ARG + 2, ["#e2fbff", "#9fd4f5"], 6, 34, 0.45, 3.6);
    eboom(c, t, 1.56, S.x - 30, S.y + 6, 44); KIT.flash(c, t, 1.55, S.x - 20, S.y, 96, "#ffd27a", 0.4); KIT.burst(c, t, 1.56, S.x - 30, S.y + 8, ["#a4703f", "#74492a", "#ffc23a", "#ff7a1a"], 30, 104, 0.85, 5.4); KIT.ring(c, t, 1.56, S.x - 20, ARG + 2, 84, "#e2fbff", 0.6, 5);
    lbits(c, t, 1.58, S.x - 30, S.y, 7, 90, 1, 11);
    apuff(c, t, 1.7, S.x - 34, S.y - 14, 11, 50, "#5a5058", 1); KIT.ring(c, t, 2.15, ARA + 128, ARG + 3, 60, "#e2fbff", 0.7, 3);
  },
};
LAST.monster = {
  n: "drops its club, roars and throws its whole body on the enemy", e: "It doesn't get up again.", hit: 1.55, fall: 1.6, own: 1, end: 2.75,
  at: function (t) {
    var up = KIT.ez(KIT.seg(t, 0.4, 0.72)), j = ltry(t, 0.72) + Math.sin(t * 50) * abump(t, 0.72, 0.78, 0.95, 1), f = KIT.seg(t, 1.08, 1.55), cr = abump(t, 0.96, 1.05, 1.07, 1.12), d = KIT.seg(t, 0.3, 0.55), b = abump(t, 1.55, 1.62, 1.64, 1.78);
    return { x: 150 * f + j * 1.4, y: 9 * (1 - up) - 74 * Math.sin(f * 3.14) + 2 * cr - 17 * f - 5 * b, sy: (1 - 0.14 * cr) * (1 - 0.1 * b), r: 16 * (1 - up) - 12 * abump(t, 0.72, 0.8, 0.94, 1.02) + 84 * KIT.ez(f), o: afade(t, 2.15, 2.5), k: { "k-club": [110 * d, 23, -3, 6 * d, 30 * d * d, 1, 1, afade(t, 0.8, 1)], "k-fist": [-70 * abump(t, 0.7, 0.8, 1.9, 2.1) - 50 * f, -23, -3], "k-ll": [28 * (1 - up) + 26 * f, -11, 24], "k-lr": [-22 * (1 - up) + 12 * f, 12, 24] } };
  },
  fx: function (c, t, S) {
    for (var i = 0; i < 3; i++) { var u = KIT.seg(t, 0.74 + i * 0.08, 1.02 + i * 0.08); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; eoval(c, ARA + 26 + 34 * u, ARG - 66, 8 + 16 * u, 12 + 22 * u, "#fff3d0", 3.4, -0.9, 0.9); } } c.globalAlpha = 1;
    apuff(c, t, 1.1, ARA, ARG, 8, 26, DUST, 0.5); ecrack(c, t, 1.55, S.x, 62); apuff(c, t, 1.55, S.x - 10, ARG, 15, 58, DUST, 0.8); KIT.flash(c, t, 1.55, S.x, ARG - 20, 64, "#ffe0b0", 0.25); KIT.ring(c, t, 1.55, S.x, ARG, 96, "#d9cdb2", 0.55, 6); KIT.burst(c, t, 1.55, S.x, ARG - 6, ["#bdb7a6", "#8d8674", "#6a6558"], 24, 84, 0.7, 5);
  },
};
LAST.siege = {
  n: "is wound up far too tight: it throws its stone, and then its own arm after it", hit: 1.5, fall: 1.75, hide: ["k-arm"], sm: [["", 18, 14, 0.9]],
  at: function (t) {
    var j = ltry(t, 0.86), a = akf(t, [0.35, 0, 0.84, -16, 0.9, -16, 1.02, 72]), f = KIT.seg(t, 1.06, 1.5), x = akf(t, [0.84, 0, 1.02, 10, 1.2, -14]);
    return { x: x + j * 1.3, y: -abump(t, 0.94, 1.03, 1.05, 1.16) * 12, r: -4 + abump(t, 0.9, 1.04, 1.08, 1.3) * 11 + j, k: { "k-arm": f >= 1 ? [0, 0, 0, 0, 0, 0.001] : [a + 560 * f, f > 0 ? -4 : 28, f > 0 ? -12 : 12, 178 * f, -96 * Math.sin(f * 3.14) + 2 * f], "k-rock": [0, 0, 0, 0, 0, t > 0.99 ? 0.001 : 1], "k-wheel": [x * 6, 0, 0], "k-flag": [18 + 6 * j, 36, 16] } };
  },
  fx: function (c, t, S) {
    lfly(c, t, 0.99, 1.42, [ARA + 14, ARG - 84], [S.x - 8, S.y - 6], 40, function () { astone(c, 0, 0, 12, 0); }, 9);
    KIT.burst(c, t, 1.04, ARA + 20, ARG - 34, ["#a4703f", "#74492a"], 14, 54, 0.55, 4.4); KIT.flash(c, t, 1.42, S.x - 8, S.y - 6, 40, "#ffe9c8", 0.2); KIT.burst(c, t, 1.42, S.x - 8, S.y - 6, ["#9aa1a8", "#6d747c"], 12, 60, 0.5, 4.4);
    KIT.flash(c, t, 1.5, S.x, S.y + 4, 62, "#ffe9c8", 0.25); KIT.ring(c, t, 1.5, S.x, ARG, 70, "#cfc8b4", 0.5, 5); apuff(c, t, 1.5, S.x, ARG - 8, 12, 44, "#a79f8c", 0.75);
    lbits(c, t, 1.5, S.x, S.y + 4, 8, 76, 0.85, 10);
  },
};
LAST.storm = {
  n: "pulls itself together into one tight knot of cloud and lets every bolt go at once", hit: 1.5, fall: 1.95, hide: ["k-bl", "k-br"],
  at: function (t) {
    var p = KIT.ez(KIT.seg(t, 0.35, 1.1)), j = Math.sin(t * 58) * (0.6 + 2.2 * p) * afade(t, 1.8, 1.95), o = KIT.seg(t, 1.3, 1.5);
    return { x: j, y: -14 * p + 6 * o, r: 7 * (1 - p), sx: 1 - 0.34 * p + 0.3 * o, sy: 0.94 - 0.16 * p + 0.1 * o, w: 0.3 * abump(t, 1.26, 1.3, 1.7, 1.9), o: t < 0.5 ? 0.8 + 0.2 * Math.sin(t * 24) : 1, k: { "k-cloud": [j * 2, 0, -20, 0, 8 * p, 1 + 0.16 * p], "k-bl": [300 * p, -39, 0, 38 * p, -30 * p, Math.max(0.001, 1 - p)], "k-br": [-300 * p, 40, 0, -38 * p, -30 * p, Math.max(0.001, 1 - p)] } };
  },
  fx: function (c, t, S) {
    var i, u, a, x = ARA, y = ARG - 62;
    if (t > 0.3 && t < 1.3) for (i = 0; i < 14; i++) { u = (t * 1.6 + i / 14) % 1; a = i * 2.4 + t * 2; c.globalAlpha = Math.sin(u * 3.14) * 0.9; c.fillStyle = i % 3 ? "#5f7596" : "#33405e"; c.beginPath(); c.arc(x + Math.cos(a) * 66 * (1 - u), y + Math.sin(a) * 46 * (1 - u), 7 - 3 * u, 0, 6.283); c.fill(); }
    c.globalAlpha = 1; if (t > 0.8 && t < 1.34) KIT.orb(c, x + 8, y, 4 + 11 * KIT.seg(t, 0.8, 1.3), "#ffe04a");
    for (i = 0; i < 5; i++) { a = 1.3 + i * 0.1; if (t > a && t < a + 0.17) abolt(c, x + 12, y - 4 + i * 3, S.x + [0, -18, 16, -6, 4][i], S.y + [0, 20, -18, -26, 10][i], Math.floor(t * 30) + i * 17, 3.4 + i * 0.3); }
    if (t > 1.72 && t < 1.94) { abolt(c, S.x - 40, -20, S.x, S.y, Math.floor(t * 26) + 3, 5); abolt(c, S.x + 30, -20, S.x, S.y, Math.floor(t * 26) + 60, 4); }
    [1.5, 1.74].forEach(function (h, k) { KIT.flash(c, t, h, S.x, S.y, 70 + k * 24, "#bfe3ff", 0.4); KIT.burst(c, t, h, S.x, S.y, ["#bfe3ff", "#fff", "#ffe04a"], 20, 74, 0.55, 3.6); KIT.ring(c, t, h, S.x, ARG, 60 + k * 20, "#bfe3ff", 0.45, 4); });
  },
};
LAST.dragon = {
  n: "can't fly any more: it lifts its head once more and breathes until its fire burns white and is gone", hit: 1.45, fall: 2.35,
  at: function (t) {
    var up = KIT.ez(KIT.seg(t, 0.4, 0.95)), j = ltry(t, 0.9), b = abump(t, 1.14, 1.24, 2.1, 2.3), dn = KIT.seg(t, 2.05, 2.35);
    return { x: j * 1.3 - 7 * b + Math.sin(t * 60) * 1.1 * b, y: 5, sy: 0.93 + 0.05 * up, r: 9 * (1 - up) - 9 * abump(t, 0.7, 1, 1.05, 1.2) + 4 * b + 4 * dn, k: { "k-wr": [66 - 20 * up + 5 * j, 13, -6, -2, 6], "k-wl": [-58 + 30 * up, -13, -6, 2, 6], "k-head": [34 * (1 - up) + akf(t, [0.6, 0, 1.02, -34, 1.2, 14, 2.1, 10, 2.35, 34]) + 3 * Math.sin(t * 10) * b, 0, 0], "k-jaw": [30 * b + 8 * (1 - up), -2, 6] } };
  },
  fx: function (c, t, S) {
    var q = apt(this.at(t), "k-head", 28, -34), u = KIT.seg(t, 1.16, 2.3), hot = KIT.seg(t, 1.5, 2), i, cols = hot > 0.75 ? ["#fff", "#dff6ff", "#9fe0ff"] : hot > 0.3 ? ["#ffe9a8", "#fff", "#9fe0ff"] : FIRE;
    if (t > 0.6 && t < 1.16) KIT.orb(c, q[0], q[1] + 2, 1 + 9 * KIT.seg(t, 0.6, 1.16), "#ff8a1e");
    if (u > 0 && u < 1) {
      var reach = KIT.cl((t - 1.16) / 0.28), out = afade(t, 2.05, 2.3), dx = S.x + 26 - q[0], dy = S.y + 10 - q[1];
      for (i = 0; i < 64; i++) { var p = (t * 2.5 + KIT.rnd(i)) % 1; if (p > reach) continue; c.globalAlpha = (1 - p * 0.45) * 0.88 * out; c.fillStyle = p < 0.22 ? "#fff" : cols[i % cols.length]; c.beginPath(); c.arc(q[0] + dx * p, q[1] + dy * p + (KIT.rnd(i + 70) - 0.5) * 74 * p, 3 + p * (13 + 4 * hot), 0, 6.283); c.fill(); }
      c.globalAlpha = 1;
    }
    KIT.flash(c, t, 1.45, S.x, S.y, 76, "#ffb347", 0.5); KIT.flash(c, t, 1.9, S.x, S.y, 96, "#dff6ff", 0.45); KIT.burst(c, t, 1.5, S.x, S.y + 6, FIRE, 22, 70, 0.8, 5.4); KIT.burst(c, t, 1.9, S.x, S.y, ["#fff", "#9fe0ff", "#ffe9a8"], 22, 86, 0.75, 5); KIT.ring(c, t, 1.9, S.x, ARG, 80, "#dff6ff", 0.55, 5);
    apuff(c, t, 2.3, q[0], q[1], 6, 22, "#5a5058", 0.7);
  },
};
["castle", "cap1", "cap2", "cap3"].forEach(function (id, lv) {
  var T = castSpots(id), L = castleArt.lay[id], top = 42 - L.h, X = L.w / 2 - 8, N = 14 + lv * 4;
  LAST[id] = {
    n: "burns already: it shoots every burning arrow it has left and throws three stones at once", hit: 1.55, fall: 1.95, end: 3.1,
    sm: [["", -L.w * 0.3, top + 6, 1.1 + lv * 0.15], ["", L.w * 0.22, top + 2, 1 + lv * 0.15], ["", 0, top - L.k[3] * 0.35, 0.9 + lv * 0.15]],
    at: function (t) {
      var k = {}, q = abump(t, 1.02, 1.1, 1.12, 1.32), j = Math.sin(t * 52) * abump(t, 0.05, 0.3, 0.5, 0.65);
      L.t.forEach(function (a, i) { k[a[0]] = [(i % 2 ? 2 : -2), a[2], 42, 0, 1 - 4 * abump(t, 0.5 + i * 0.05, 0.62 + i * 0.05, 1.1, 1.3)]; });
      k["k-tm"] = [0, 0, 0, 0, -5 * abump(t, 0.5, 0.62, 1.1, 1.3)]; k["k-fl"] = [-10 * q + 8 * Math.sin(t * 7), 0, 42 - L.h - L.k[3]];
      return { x: j * 1.6 - 5 * q, r: -1.2 * q, k: k };
    },
    fx: function (c, t, S) {
      var i, u, p, a;
      for (i = 0; i < N; i++) {
        var w = i % T.length, t0 = 0.66 + (i / N) * 0.66; a = apt({}, "", T[w][0] + 6, T[w][1]);
        var x1 = S.x + (KIT.rnd(i) - 0.5) * 50, y1 = ARG - 8 - KIT.rnd(i + 9) * 60;
        lfly(c, t, t0, t0 + 0.5, a, [x1, y1], 56, function () { earrow(c, 0, 0, 0); eoval(c, -1, 0, 6, 4.4, "#ff6a1a"); eoval(c, 1, 0, 3.2, 2.4, "#ffe9a8"); });
        if (t > t0 + 0.5 && t < t0 + 1) { c.globalAlpha = afade(t, t0 + 0.75, t0 + 1); lburn(c, t + i, x1, y1 + 4, 0.34); c.globalAlpha = 1; }
      }
      for (i = 0; i < 3; i++) { var h = 1.55 + i * 0.1; a = apt({}, "", [X, -X * 0.3, X * 0.4][i], top - 22 - i * 6); p = [S.x + [0, -20, 18][i], S.y + [0, 16, -14][i]]; lfly(c, t, 1.06 + i * 0.1, h, a, p, 62, function () { eoval(c, 0, 0, 15, 15, "rgba(255,110,26,.6)"); astone(c, 0, 0, 10, 0); }, 8); apuff(c, t, 1.06 + i * 0.1, a[0], a[1], 5, 18, "#8a8078", 0.4); eboom(c, t, h, p[0], p[1], 26); }
      KIT.flash(c, t, 1.55, S.x, S.y, 78, "#ffd27a", 0.35); KIT.burst(c, t, 1.56, S.x, S.y, FIRE.concat("#8d8674"), 26, 88, 0.75, 5.4); KIT.ring(c, t, 1.56, S.x, ARG, 76, "#ffcf7a", 0.55, 5); apuff(c, t, 1.72, S.x, ARG - 12, 10, 44, "#5a5058", 0.8);
    },
  };
});
/* the scene: atkScene with this attack. A castle is taken in the end: the one of the enemy stands there */
function lastScene(svg, cv, o) {
  var A = lastOf(o.a, o.va), L = A.L, F = L.fall, D = DIE[o.a], nw = D.nw, z = o.za || 1, s = atkScene(svg, cv, Object.assign({}, o, { A: A, wd: L.wd || 26 })), f = svg.querySelector('[data-t="a"]'), m = unitArt(o.a, o.ca, o.va ? "tre" : "ram"), add = function (h) { f.insertAdjacentHTML("afterend", '<g opacity="0">' + h + "</g>"); return f.nextSibling; };
  var W = add(m.replace(/fill="(?!none)[^"]*"/g, 'fill="#fff"').replace(/stroke="[^"]*"/g, 'stroke="#fff"')), N = nw && add(unitArt(nw.id, o.cd)), ra = svg.firstChild, cp = null;
  var draw = function (t) {
    s.draw(t);
    var P = A.at(t), v = t - F;
    W.setAttribute("opacity", 0); if (P.w) { apose(W, P, [ARA, ARG, ARF * z]); W.setAttribute("opacity", (P.w * (P.o === undefined ? 1 : P.o)).toFixed(2)); }
    ra.setAttribute("opacity", (L.rg ? afade(t, L.rg, L.rg + 0.3) : afade(v, 0.5, 1)) * (P.o === undefined ? 1 : P.o));
    /* only a part of the figure is left (P.cl) */
    if (P.cl && !cp) { svg.insertAdjacentHTML("beforeend", '<clipPath id="lastC' + ++LASTN + '"><path/></clipPath>'); cp = svg.lastChild.firstChild; }
    if (cp) { if (P.cl) cp.setAttribute("d", "M" + P.cl.map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join("L") + "Z"); [f, W].forEach(function (e) { P.cl ? e.setAttribute("clip-path", "url(#" + cp.parentNode.id + ")") : e.removeAttribute("clip-path"); }); }
     if (N) { apose(N, v < 0 ? { o: 0 } : v > D.t ? {} : nw.at(v), [ARA, ARG, ARF * z]); if (v > D.t) f.setAttribute("opacity", 0); }
  };
  return { draw: draw, hit: A.hit, fall: F, len: Math.max(A.end, L.hit + 1.3) + 0.3, rest: function () { draw(0); } };
}
