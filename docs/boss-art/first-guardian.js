/* ===== The First Guardian (Dungeon depths, floor 4): figure, attack, block, death, move and arrival =====
   Fights and moves like a world boss (bs), but has one version only (fg): mk(col) = GNEU for the neutral one in his dungeon,
   any other colour = he serves that kingdom and wears its cape and tabard. His attack is the vault door slam of the game (998-depths-fx.js). */
(function () {
  var o = BA.o, l = BA.l, c = BA.c, e = BA.e, g = BA.g, W = 2.3, GO = "#edbf45", GD = "#a87a1f", S = "#94897a", D = "#5f564a", H = "#c0b6a2", L = "#ffe79a";
  var p = function (d, f, w) { return BA.p(d, f, o, w || W); };
  var q = function (d, f, a) { return '<path d="' + d + '" fill="' + f + '"' + (a ? ' fill-opacity="' + a + '"' : "") + "/>"; };
  var limb = function (d, f, w) { return l(d, o, w + 4.4) + l(d, f, w); };
  var sh = function (d) { return q(d, "#1a0f28", 0.34); };
  var rune = function (d) { return l(d, "#6a4a10", 4.6) + l(d, L, 2); };
  UNITART.firstguardian = { n: "First Guardian", bs: 1, fg: 1, own: "cape and tabard", mk: function (col) {
    var n = col === GNEU, M = "#6f8f4a";
    return (n ? "" : g("k-cape", g("a-sw", p("M-26-30C-44-6-50 20-56 40C-46 36-40 43-30 39C-18 44-8 38 0 41C12 38 20 43 30 38L24-30Z", col) + sh("M-10-30L24-30L30 38C20 43 12 38 0 41C6 14 4-8-10-30Z") + l("M-54 34C-45 31-40 37-30 33C-18 38-8 32 0 35C12 32 20 37 28 33", GO, 2)))) +
      g("k-ll", p("M-25 18H-7L-5 34H-26Z", D) + p("M-30 33H-3V42H-30Z", S) + l("M-28 36H-5", GO, 2.4)) +
      g("k-lr", p("M7 18H25L26 34H5Z", S) + sh("M17 18H25L26 34H18Z") + p("M3 33H31V42H3Z", S) + sh("M20 33H31V42H20Z") + l("M5 36H29", GO, 2.4)) +
      g("k-body", g("a-br", p("M-33-29L-14-35H14L33-29L35-2L25 23H-25L-35-2Z", S) + q("M12-35H14L33-29L35-2L25 23H8C20 8 22-14 12-35Z", D) + q("M-33-29L-14-35H4L-10-29L-25-25L-28-6L-35-2Z", H) + l("M-34-10H-22M23-10H34M-28 10H-18M18 12H28", D, 2) +
        (n ? p("M-34-14C-37-31-24-37-13-35C-15-29-20-31-21-25C-25-28-27-20-30-21C-31-16-33-16-34-14Z", M, 1.8) : "") +
        /* the lock of the vault */
        c(0, -7, 19, GD, o, W) + c(0, -7, 15.6, GO, o, 1.6) + g("k-lock", [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { return '<path d="M-2.4-24.5H2.4V-18.5H-2.4Z" transform="translate(0,-7) rotate(' + a + ')" fill="' + H + '" stroke="' + o + '" stroke-width="1.5"/>'; }).join("") + c(0, -7, 11.4, "#3a3128", o, 1.6) + g("k-glow", c(0, -10, 4.6, L) + q("M-2.6-8H2.6L4.6 1.4H-4.6Z", L) + c(0, -10, 2.2, "#fff"))) +
        l("M-26 18H26", o, 8) + l("M-26 18H26", GO, 4)) +
        (n ? l("M-20 20L-23 30M-14 21L-15 27", o, 3) : g("k-tab", p("M-10 19H10L9 37L0 33L-9 37Z", col) + sh("M2 19H10L9 37L2 34Z") + rune("M0 23V29M-3 26H3")))) +
      g("k-head", p("M-15-31L-19-51L-13-63H13L19-51L15-31Z", S) + q("M8-63H13L19-51L15-31H4C13-40 14-52 8-63Z", D) + q("M-19-51L-13-63H-3L-11-52L-13-40L-16.4-38Z", H) +
        /* battlements of gold */
        p("M-18-58V-73H-11V-67H-4V-76H4V-67H11V-73H18V-58Z", GO) + q("M8-67H11V-73H18V-58H10Z", GD) + l("M-15-62H15", "#fff0b0", 1.6) + c(0, -65, 2.8, "#d8344e", o, 1.4) +
        BA.p("M-11-54H12L9-37H-8Z", "#241c20", o, 1.8) + g("a-eye", g("k-eye", c(1, -49, 4.8, "#c2831e") + c(1, -49, 3.4, L) + q("M-1.4-48H3.4L5-39.6H-3Z", L) + c(1, -49.4, 1.5, "#fff"))) + rune("M-15.6-46L-13.6-40") + l("M-7-33.6H9", o, 2)) +
      /* on his left arm one half of a gate */
      g("k-al", limb("M-30-20C-40-14-42-6-40 2", S, 11) + g("k-door", p("M-66 32V-12C-64-30-50-36-34-38V32Z", "#7d5636") + q("M-42-36L-34-38V32H-43Z", "#53361f") + l("M-58-22V31M-50-30V31", "#53361f", 2) + p("M-66-8H-34V0H-66ZM-66 17H-34V25H-66Z", GO, 1.8) + sh("M-43-8H-34V0H-43ZM-43 17H-34V25H-43Z") + c(-62, -4, 1.6, o) + c(-38, -4, 1.6, o) + c(-62, 21, 1.6, o) + c(-38, 21, 1.6, o) + c(-41, 9, 4, "none", o, 4.6) + c(-41, 9, 4, "none", GO, 2.2) + rune("M-55 3L-49 8L-55 14"))) +
      g("k-pl", p("M-49-17L-46-36L-24-40L-18-22L-27-13Z", S) + q("M-46-36L-24-40L-27-34L-41-31L-43-21L-49-17Z", H) + l("M-45-20L-23-22", GO, 2.6)) +
      g("k-ar", g("k-key", l("M47-38V41", o, 9) + l("M47-38V41", GO, 4.8) + l("M48.6-36V40", GD, 1.6) + p("M49 23H62V28H57V32H62V38H49Z", GO, 1.9) + c(47, -51, 13, GO, o, W) + c(47, -51, 7, "#2a2530", o, 2) + c(38, -55, 1.7, "#fff3c0") + p("M40-37H54V-32H40Z", GO, 1.8) + c(47, -51, 2.6, "#d8344e", o, 1.3)) + limb("M30-20C42-18 48-10 47 0", S, 11) + c(47, 2, 7.6, H, o, W) + l("M42 1H52M42 5H51", o, 1.4)) +
      g("k-pr", p("M49-17L46-36L24-40L18-22L27-13Z", S) + q("M46-36L49-17L27-13L30-17L41-20L39-37Z", D) + l("M45-20L23-22", GO, 2.6));
  } };
})();
/* the gate of the vault: two doors around x, y = the ground. w, h = one door, r = how far it has risen, gap = open to the sides, gl = light of the runes, a = see-through */
function bgate(c, x, y, w, h, r, gap, gl, a) {
  if (r <= 0 || a <= 0) return;
  c.save(); c.beginPath(); c.rect(x - 400, y - 600, 800, 604); c.clip(); c.globalAlpha = a; var R = Math.min(w * 0.85, h * 0.3);
  [-1, 1].forEach(function (s) {
    c.save(); c.translate(x + s * gap, y + 3 + h * (1 - r)); c.scale(s, 1);
    var sh = function (k) { c.beginPath(); c.moveTo(-k, k); c.lineTo(-k, -h - k); c.quadraticCurveTo(w * 0.86 + k, -h + R * 0.1 - k, w + k, -h + R + 4); c.lineTo(w + k, k); c.closePath(); };
    sh(1.6); c.fillStyle = BA.o; c.fill(); sh(0); c.fillStyle = "#8a7f6e"; c.fill(); c.save(); c.clip(); c.fillStyle = "#5f564a"; c.fillRect(w * 0.72, -h, w, h + 4); for (var i = 1; i < 5; i++) KIT.trail(c, [[0, (-h * i) / 5], [w, (-h * i) / 5]], "#5f564a", 1.8);
    KIT.trail(c, [[-2, -h * 0.7], [w + 2, -h * 0.7]], BA.o, h * 0.075 + 3); KIT.trail(c, [[-2, -h * 0.7], [w + 2, -h * 0.7]], "#edbf45", h * 0.075); KIT.trail(c, [[-2, -h * 0.2], [w + 2, -h * 0.2]], BA.o, h * 0.075 + 3); KIT.trail(c, [[-2, -h * 0.2], [w + 2, -h * 0.2]], "#edbf45", h * 0.075); c.restore();
    [0, 1].forEach(function (k) { var X = w * 0.52, Y = -h * (0.56 - k * 0.2), q = Math.min(7, w * 0.2), P = k ? [[X - q, Y - q], [X + q * 0.4, Y], [X - q, Y + q]] : [[X, Y - q], [X, Y + q], [X, Y], [X + q, Y - q * 0.8]]; c.globalAlpha = a * (0.25 + 0.75 * gl); KIT.trail(c, P, "#c2831e", 5 + 4 * gl); KIT.trail(c, P, gl > 0.4 ? "#fffbe0" : "#ffe79a", 2.2); c.globalAlpha = a; });
    /* half of the lock sits on the edge */
    c.beginPath(); c.arc(0, -h * 0.45, h * 0.09, -1.57, 1.57); c.closePath(); c.fillStyle = "#edbf45"; c.fill(); c.lineWidth = 2; c.strokeStyle = BA.o; c.stroke(); c.restore();
  });
  c.restore(); c.globalAlpha = 1;
}
/* a floating keyhole of light */
function bkeyh(c, x, y, z, a) { if (a <= 0 || z <= 0) return; c.globalAlpha = 0.35 * a; eoval(c, x, y, 15 * z, 19 * z, "#ffd877"); c.globalAlpha = a; eoval(c, x, y - 5 * z, 7 * z, 7 * z, "#ffe79a"); c.beginPath(); c.moveTo(x - 3.6 * z, y - 2 * z); c.lineTo(x + 3.6 * z, y - 2 * z); c.lineTo(x + 7 * z, y + 13 * z); c.lineTo(x - 7 * z, y + 13 * z); c.closePath(); c.fillStyle = "#ffe79a"; c.fill(); eoval(c, x, y - 5 * z, 3.4 * z, 3.4 * z, "#fff"); c.globalAlpha = 1; }
ATK.firstguardian = {
  n: "drives his key into the ground and turns it, and two vault doors rise and slam shut on everyone", hn: "is crushed between them and stumbles out", hit: 1.8, end: 3.15, lag: 0.12,
  grab: function (t) { var a = abump(t, 1.05, 1.2, 1.7, 1.8); return { x: Math.sin(t * 60) * 2 * a, y: 0, r: Math.sin(t * 20) * 3 * a }; },
  hurt: function (v) { var a = akf(v, [0, 0, 0.03, 1, 0.36, 1, 0.5, -0.25, 0.7, 0]); return { sx: 1 - 0.62 * Math.max(0, a), sy: 1 + 0.14 * Math.max(0, a) + 0.1 * a, r: 9 * Math.sin(v * 13) * abump(v, 0.45, 0.6, 0.8, 1.15) }; },
  slain: {
    n: "is locked away and sinks into the ground with the doors", t: 1.7,
    at: function (v) { return { sx: 0.4, o: v < 0.05 ? 1 : 0 }; },
    fx: function () {},
  },
  at: function (t, S) {
    var n = S ? 0.12 * (S.xs.length - 1) : 0, u = akf(t, [0.12, 0, 0.5, 1, 0.66, 1, 0.78, -0.22, 0.95, 0]), s = KIT.ez(KIT.seg(t, 0.95, 1.45)), q = abump(t, 0.76, 0.8, 0.86, 1.05), w = abump(t, 0.95, 1.1, 1.4, 1.55), b = abump(t, 1.76, 1.82, 1.9, 2.2 + n);
    return { y: -9 * Math.max(0, u) + 2 * q, r: -5 * Math.max(0, u) + 4 * q + 3 * b, sy: 1 - 0.04 * q - 0.03 * b, k: { "k-ar": [0, 30, -20, 0, -20 * Math.max(0, u) - 4 * Math.min(0, u) + 3 * q], "k-key": [0, 47, 0, 0, 0, 1, Math.cos(s * 6.2832)], "k-lock": [360 * s, 0, -7], "k-glow": [0, 0, -7, 0, 0, 1 + 0.4 * w + 0.4 * b], "k-eye": [0, 1, -47, 0, 0, 1 + 0.35 * w + 0.4 * b], "k-head": [-6 * Math.max(0, u) + 5 * q + 5 * b, 0, -32], "k-al": [8 * Math.max(0, u) - 6 * b, -30, -20, 0, -5 * Math.max(0, u)], "k-pr": [0, 30, -28, 0, -7 * Math.max(0, u)], "k-pl": [0, -30, -28, 0, -3 * Math.max(0, u)], "k-cape": [0, 0, -30, 0, 0, 1, 1 + 0.1 * b + 0.06 * q] } };
  },
  fx: function (c, t, S) {
    var P = this.at(t, S), z = S.z, kx = ARA + 47 * z, i, zd = S.zd, W = S.tb ? 38 * zd : 27 * Math.max(1, zd), H = S.tb ? 118 * zd : 96 * Math.max(1, zd), lk = apt(P, "", 0, -7);
    KIT.flash(c, t, 0.78, kx, ARG, 62, "#ffe79a", 0.3); KIT.ring(c, t, 0.78, kx, ARG, 74, "#ffd877", 0.45, 5); cdust(c, t, 0.78, kx, ARG, 8, 40, 0.45); ecrack(c, t, 0.78, kx, 44, "#ffd877");
    KIT.burst(c, t, 1.2, lk[0], lk[1], ["#ffe79a", "#edbf45"], 9, 44, 0.4, 3.4);
    S.xs.forEach(function (x, j) {
      var h = S.ht[j], d = h - 1.8, u = KIT.seg(t, 0.8, 1.08 + d), r = KIT.ez(KIT.seg(t, 1 + d, 1.34 + d)), g = KIT.seg(t, h - 0.24, h), G, a, op;
      /* a line of light runs from the key to the place */
      if (u > 0 && t < h + 0.3) { c.globalAlpha = 0.9 * (1 - KIT.seg(t, h, h + 0.3)); KIT.trail(c, [[kx, ARG + 3], [kx + (x - kx) * u, ARG + 3]], "#c2831e", 5); KIT.trail(c, [[kx, ARG + 3], [kx + (x - kx) * u, ARG + 3]], "#ffe79a", 2.2); c.globalAlpha = 1; }
      var J = t > 1.34 + d && t < h - 0.24 ? Math.sin(t * 90) * 1.5 : 0, gl = t < h ? KIT.seg(t, 1.2 + d, h) : 1 - KIT.seg(t, h + 0.1, h + 0.7), O = (S.tb ? 36 : 31) * Math.max(1, zd);
      if (S.miss) { G = O - (O - 25 * Math.max(1, zd)) * g * g + 9 * KIT.ez(KIT.seg(t, h + 0.12, h + 0.35)); op = 1 - KIT.seg(t, h + 0.35, h + 0.75); bgate(c, x, ARG, W, H, r * op, G + J, gl, 1); KIT.spark(c, t, h, x - 25 * zd, ARG - 34, 12, "#ffe79a"); KIT.spark(c, t, h, x + 25 * zd, ARG - 34, 12, "#ffe79a"); cdust(c, t, 1.02 + d, x, ARG, 8, 56, 0.45); return; }
      /* shut; then they open again, or sink with what is inside */
      if (S.kill && !S.tb) { G = O * (1 - g * g); op = 1 - KIT.seg(t, h + 0.6, h + 1.4) * KIT.seg(t, h + 0.6, h + 1.4); J += Math.sin(t * 70) * 1.2 * abump(t, h + 0.55, h + 0.7, h + 1.2, h + 1.4); bgate(c, x + J, ARG, W, H, r * op, G, Math.max(gl, 0.5 * op), 1); cdust(c, t, h + 0.7, x, ARG, 7, 44, 0.5); cdust(c, t, h + 1.3, x, ARG, 9, 52, 0.4); if (t > h + 0.12) bkeyh(c, x, ARG + 3 - H * 0.45 + H * (1 - op), 0.8, abump(t, h + 0.12, h + 0.25, h + 0.9, h + 1.25)); }
      else { G = O * (1 - g * g) + (O + 6) * KIT.ez(KIT.seg(t, h + 0.32, h + 0.55)); op = 1 - KIT.seg(t, h + 0.55, h + 0.95); bgate(c, x + J, ARG, W, H, r * op, G, gl, 1); }
      cdust(c, t, 1.02 + d, x - O - W / 2, ARG, 6, 30, 0.45); cdust(c, t, 1.02 + d, x + O + W / 2, ARG, 6, 30, 0.45);
      /* the slam: a golden seam, a wave through the ground, stones */
      a = t > h ? 1 - KIT.seg(t, h, h + 0.4) : 0; if (a > 0) { c.globalAlpha = a; KIT.trail(c, [[x, ARG], [x, ARG - H - 8]], "#ffd877", 13); KIT.trail(c, [[x, ARG], [x, ARG - H - 8]], "#fffbe0", 6); c.globalAlpha = 1; }
      KIT.flash(c, t, h, x, ARG - H * 0.45, 86, "#ffe79a", 0.24); KIT.ring(c, t, h, x, ARG, 96, "#ffd877", 0.5, 6); KIT.ring(c, t, h + 0.1, x, ARG, 70, "#fff", 0.42, 3); cdust(c, t, h, x, ARG, 11, 74, 0.55);
      c.save(); c.translate(0, ARG); bbits(c, t, h, x, -H * 0.5, 10, 92, 0.75, function (i) { cstone(c, 4 + (i % 3) * 2, i % 4 ? "#8a7f6e" : "#edbf45"); }); c.restore();
    });
  },
};
DEFN.firstguardian = {
  n: "shuts his half of the gate in front of him",
  at: function (u) { return { x: -4 * u, sy: 1 - 0.03 * u, k: { "k-al": [0, -30, -20, 78 * u, 5 * u, 1 + 0.18 * u], "k-head": [4 * u, 0, -32, 0, 3 * u], "k-ar": [-10 * u, 30, -20, 4 * u, -5 * u], "k-glow": [0, 0, -7, 0, 0, 1 + 0.3 * u] } }; },
  fx: function (c, u, t, h, z) { var x = ART - 34 * z, y = ARG - 38 * z; KIT.flash(c, t, h, x, y, 50 * z, "#ffe79a", 0.28); KIT.ring(c, t, h, x, y, 48 * z, "#ffd877", 0.42, 5); KIT.spark(c, t, h, x - 16 * z, y, 16, "#fff3c0"); cdust(c, t, h - 0.05, x, ARG, 7, 36 * z, 0.45); bkeyh(c, x - 4 * z, y, 1.2 * z, abump(t, h, h + 0.07, h + 0.25, h + 0.6)); },
};
DIE.firstguardian = {
  n: "goes dark and falls to rubble, and only his key is left standing until it turns to dust", t: 2.5,
  at: function (v) {
    var sh = Math.sin(v * 56) * abump(v, 0, 0.12, 0.7, 0.95), D = function (a, d) { var u = KIT.seg(v, a, a + (d || 0.36)); return u * u; }, F = afade(v, 2, 2.4), h = D(0.8, 0.42), b = D(0.98), dr = D(0.62, 0.5), a = D(0.86), l = D(1.1), eo = v < 0.5 ? (Math.sin(v * 50) > -0.4 ? 1 : 0.15) : 0.01;
    return { x: 2.4 * sh, k: { "k-eye": [0, 1, -47, 0, 0, Math.max(0.01, eo)], "k-glow": [0, 0, -7, 0, 0, Math.max(0.01, 1 + 0.6 * abump(v, 0.3, 0.6, 0.75, 0.95) - KIT.seg(v, 0.75, 0.98))], "k-head": [-66 * h, 0, -40, 26 * h, 70 * h, 1, 1, F], "k-al": [-84 * dr, -66, 38, 24 * dr, 0, 1, 1, F], "k-pl": [-70 * a, -34, -26, -16 * a, 58 * a, 1, 1, F], "k-pr": [80 * a, 34, -26, 6 * a, 58 * a, 1, 1, F], "k-body": [8 * b, 0, 24, 0, 15 * b, 1 - 0.36 * b, 1 + 0.12 * b, F], "k-ll": [-20 * l, -16, 40, -4 * l, 0, 1 - 0.3 * l, 1, F], "k-lr": [20 * l, 16, 40, 4 * l, 0, 1 - 0.3 * l, 1, F], "k-cape": [0, 0, 40, 0, 0, Math.max(0.05, 1 - 0.9 * b), 1 + 0.15 * b, F], "k-ar": [0, 0, 0, 0, 0, 1, 1, v < 0.86 ? 1 : 0] } };
  },
  fx: function (c, v, z) {
    /* the key stays: flipped like the figure */
    var x = ART - 47 * z, i, k = v < 0.86 ? 0 : 1, y = ARG + 3 * z * KIT.seg(v, 0.86, 0.95), up = KIT.seg(v, 2, 2.42);
    for (i = 0; i < 5; i++) { var u = KIT.seg(v, 0.15 + i * 0.13, 0.32 + i * 0.13), f = 1 - KIT.seg(v, 0.85, 1); if (u > 0 && f > 0) { var a = i * 1.26 + 0.4, X = ART, Y = ARG - 50 * z; c.globalAlpha = f; var P = [[X + Math.cos(a) * 17 * z, Y + Math.sin(a) * 17 * z], [X + Math.cos(a + 0.2) * (17 + 11 * u) * z, Y + Math.sin(a + 0.2) * (17 + 13 * u) * z], [X + Math.cos(a) * (17 + 20 * u) * z, Y + Math.sin(a) * (17 + 24 * u) * z]]; KIT.trail(c, P, BA.o, 5.5); KIT.trail(c, P, "#ffe79a", 2.4); } } c.globalAlpha = 1;
    if (k && up < 1) { c.save(); c.beginPath(); c.rect(-100, ARG + 3 - 110 * z * (1 - up), 700, 400); c.clip(); c.translate(x, y); c.scale(-z, z); eline(c, [[0, 0], [0, -80]], "#edbf45", 5); c.fillStyle = "#edbf45"; c.strokeStyle = BA.o; c.lineWidth = 2; c.fillRect(3, -19, 12, 14); c.strokeRect(3, -19, 12, 14); eoval(c, 0, -93, 14, 14, BA.o); eoval(c, 0, -93, 12, 12, "#edbf45"); eoval(c, 0, -93, 7.6, 7.6, BA.o); c.restore(); KIT.flash(c, v, 1.62, x, ARG - 93 * z, 32 * z, "#fff3c0", 0.4); }
    for (i = 0; i < 16; i++) { u = KIT.seg(v, 1.96 + i * 0.016, 2.34 + i * 0.01); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; eoval(c, x + (KIT.rnd(i) - 0.5) * 12 * z + 34 * u, ARG - (106 - i * 6.4) * z - 26 * u, 2.6, 2.6, i % 3 ? "#edbf45" : "#fff3c0"); } } c.globalAlpha = 1;
    cdust(c, v, 0.06, ART, ARG - 10, 5, 44 * z, 0.5); cdust(c, v, 1.1, ART + 40 * z, ARG, 9, 44 * z, 0.5); cdust(c, v, 1.24, ART, ARG, 15, 86 * z, 0.75); KIT.flash(c, v, 0.94, ART, ARG - 50 * z, 74 * z, "#ffe79a", 0.34);
    c.save(); c.translate(0, ARG); bbits(c, v, 0.96, ART, -44 * z, 18, 104 * z, 1.05, function (i) { cstone(c, (4 + (i % 4) * 2) * z, i % 5 ? "#8a7f6e" : "#edbf45"); }); c.restore(); bkeyh(c, ART, ARG - (50 + 76 * KIT.seg(v, 1, 2)) * z, 1.1 * z, abump(v, 0.98, 1.15, 1.5, 2));
  },
};
MOVE.firstguardian = {
  n: "strides along on his key, and every step presses a glowing rune into the ground",
  at: function (m) { var a = bbeat(m) * 3.1416, s = Math.sin(a) * m.g, h = Math.abs(s), k = Math.max(0, Math.cos(a)) * m.g; return { y: -4 * h + 2 * m.b, r: 3.4 * s + 2 * m.g, sy: 1 - 0.06 * m.b - 0.02 * (1 - h) * m.g, k: { "k-lr": [-20 * s, 16, 20, 0, -8 * Math.max(0, s)], "k-ll": [-20 * s, -16, 20, 0, -8 * Math.max(0, -s)], "k-ar": [-11 * s, 30, -20, 5 * s, -9 * k], "k-al": [4 * s, -30, -20, 0, -4 * h], "k-pr": [0, 30, -28, 0, -3 * k], "k-pl": [0, -30, -28, 0, -2 * h], "k-head": [-2.6 * s + 5 * m.b, 0, -32], "k-glow": [0, 0, -7, 0, 0, 1 + 0.2 * h], "k-cape": [6 * m.g + 2 * s, 0, -30, -5 * m.g, 0, 1, 1 + 0.08 * m.g], "k-tab": [-8 * m.g + 5 * s, 0, 19] } }; },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.185, 1.4, function (u, i) { var s = i % 2 ? 16 : -16, a = 1 - KIT.seg(u, 0.5, 1), k = i % 3; c.globalAlpha = 0.55 * a; eoval(c, s, 1, 17, 6.4, "#4a3b20"); c.globalAlpha = a; var P = k === 0 ? [[s - 7, -1], [s + 6, 1], [s - 7, 4]] : k === 1 ? [[s, -3], [s, 5], [s, 1], [s + 8, -2]] : [[s - 7, 4], [s, -3], [s + 7, 4]]; KIT.trail(c, P, "#c2831e", 5); KIT.trail(c, P, "#ffe79a", 2.4); });
    mvTrail(c, m, at, 0.185, 0.5, function (u, i) { for (var j = 0; j < 5; j++) mvPuff(c, u, (i % 2 ? 16 : -16) + (j - 2) * 13 * (0.6 + u), 1, 9, DUST, 0.6); });
    mvStop(c, m, 14, 66, DUST); c.save(); c.translate(m.p[0], m.p[1]); c.scale(m.z, m.z); KIT.ring(c, m.t, m.T, 0, 0, 90, "#ffd877", 0.46, 6); c.restore();
  },
};
COME.firstguardian = {
  n: "steps out of a vault gate that rises from the ground, and bows to the one who beat him", t: 2.5,
  at: function (t) {
    var u = KIT.ez(KIT.seg(t, 1.05, 1.6)), b = abump(t, 1.92, 2.1, 2.2, 2.44), s = Math.sin(KIT.seg(t, 1.05, 1.6) * 6.283), h = abump(t, 1.56, 1.62, 1.64, 1.8);
    return { o: t > 0.92 ? 1 : 0, y: -8 * (1 - u) + 3 * h, sx: 0.62 + 0.38 * u, sy: (0.62 + 0.38 * u) * (1 - 0.05 * h), r: 3 * s + 11 * b, k: { "k-lr": [-14 * s, 16, 20, 0, -6 * Math.max(0, s)], "k-ll": [-14 * s, -16, 20, 0, -6 * Math.max(0, -s)], "k-head": [17 * b, 0, -32, 0, 2 * b], "k-ar": [-11 * b, 30, -20, 0, -5 * abump(t, 1.5, 1.56, 1.56, 1.63)], "k-al": [-9 * b, -30, -20], "k-eye": [0, 1, -47, 0, 0, Math.max(0.01, akf(t, [1.3, 0, 1.42, 1.6, 1.6, 1]))], "k-glow": [0, 0, -7, 0, 0, 1 + 0.4 * b], "k-cape": [-6 * b, 0, -30] } };
  },
  bk: function (c, t) {
    var r = KIT.ez(KIT.seg(t, 0.05, 0.5)) * (1 - KIT.ez(KIT.seg(t, 1.75, 2.2))), H = 138, a = KIT.seg(t, 0.85, 1.05) * (1 - KIT.seg(t, 1.6, 1.95));
    if (r <= 0) return; c.save(); c.beginPath(); c.rect(-200, -400, 400, 404); c.clip(); c.translate(0, 3 + H * (1 - r)); var go = function (k) { c.beginPath(); c.moveTo(-52 - k, 4); c.lineTo(-52 - k, -H * 0.66); c.bezierCurveTo(-52 - k, -H * 1.1 - k, 52 + k, -H * 1.1 - k, 52 + k, -H * 0.66); c.lineTo(52 + k, 4); c.closePath(); };
    go(11); c.fillStyle = BA.o; c.fill(); go(8.6); c.fillStyle = "#a89c88"; c.fill(); go(2); c.fillStyle = "#edbf45"; c.fill(); go(0); c.fillStyle = "#1c1510"; c.fill(); if (a > 0) { c.globalAlpha = a; c.save(); go(0); c.clip(); eoval(c, 0, -50, 62, 90, "#c2831e"); eoval(c, 0, -46, 44, 68, "#ffd877"); eoval(c, 0, -40, 26, 46, "#fffbe0"); c.restore(); } c.restore(); c.globalAlpha = 1;
  },
  fx: function (c, t, col) {
    var r = KIT.ez(KIT.seg(t, 0.05, 0.5)), o = KIT.ez(KIT.seg(t, 0.86, 1.12)), i, k = abump(t, 0.5, 0.58, 0.85, 0.92), J = Math.sin(t * 80) * 1.2 * abump(t, 0.05, 0.12, 0.4, 0.5);
    /* the doors stay in the arch: they swing open like in a hinge */
    if (t < 1.12) { c.save(); c.translate(J, 0); [-1, 1].forEach(function (s) { c.save(); c.translate(s * 52, 0); c.scale(Math.max(0.04, 1 - o), 1); c.beginPath(); c.rect(s > 0 ? -60 : 0, -200, 60, 206); c.clip(); c.translate(-s * 52, 0); c.beginPath(); c.moveTo(-52, 4); c.lineTo(-52, 3 + 138 * (1 - r) - 91); c.bezierCurveTo(-52, 3 + 138 * (1 - r) - 152, 52, 3 + 138 * (1 - r) - 152, 52, 3 + 138 * (1 - r) - 91); c.lineTo(52, 4); c.closePath(); c.clip(); bgate(c, 0, 0, 56, 138, r, 0, KIT.seg(t, 0.55, 0.85), 1); c.restore(); }); c.restore(); }
    bkeyh(c, 0, -62, 1.1, k); KIT.burst(c, t, 0.86, 0, -60, ["#ffe79a", "#edbf45", "#fff"], 16, 88, 0.55, 4.4); KIT.flash(c, t, 0.88, 0, -56, 92, "#ffe79a", 0.34);
    cdust(c, t, 0.06, 0, 0, 14, 84, 0.6); cdust(c, t, 1.58, 0, 0, 10, 62, 0.5); KIT.ring(c, t, 1.58, 0, 0, 86, "#ffd877", 0.45, 6); cdust(c, t, 1.85, 0, 0, 9, 78, 0.45); if (col !== GNEU) KIT.ring(c, t, 2.08, 0, 0, 74, col, 0.4, 5);
  },
};
