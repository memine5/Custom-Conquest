/* ===== Castles, capitals and the Citadel in the style of a kingdom (for review, not in the game yet). Needs boss-art.js and unit-art.js =====
   CSTY[style] = one style; the ids are those of CITYTH in src/js/570-capital-art-v2.js (dead = Undead deck, frost = Salt, forge, mist = Illusion, gold = Greed; the other 15 are in castle-styles.js).
   Each style draws its own pieces around 0,0 = the middle of the foot: tower(w, h, d) (d = -1 left, 1 right), keep(w, h) gives [picture, top of the roof, x of the top],
   wall(W, H) with the dark doorway, gate(), hut(d), deco(d, big). "@" = the owner's colour, used for roofs, flags and the ring.
   castleArt(form, style, colour): form = castle, cap1, cap2, cap3 (the capital in three sizes) or citadel.
   Parts: k-dl / k-dr things beside it, k-tl / k-tr towers, k-ul / k-ur and k-vl / k-vr outer towers, k-tm keep with k-fl flag, k-wall with k-gate, k-hl / k-hr houses, k-dome. */
var CSTY = {}, CASTLE = { s: "dead" }, CASTKIT;
(function () {
  var o = BA.o, l = BA.l, c = BA.c, e = BA.e, g = BA.g, K = "@", W = 2.2;
  var p = function (d, f, w) { return BA.p(d, f, o, w || W); }, q = function (d, f) { return BA.p(d, f); };
  var sh = function (d, a) { return '<path d="' + d + '" fill="#1a0f28" fill-opacity="' + (a || 0.32) + '"/>'; }, li = function (d) { return '<path d="' + d + '" fill="#fff" fill-opacity=".28"/>'; };
  var n = function (v) { return Math.round(v * 10) / 10; }, mv = function (s, x, y, z) { return '<g transform="translate(' + x + "," + y + ")" + (z ? " scale(" + z + ")" : "") + '">' + s + "</g>"; };
  /* a plain body with a shadow side */
  var body = function (w, h, f, d) { return p("M" + -w + " 0V" + -h + "H" + w + "V0Z", f) + q("M" + w * 0.3 + " -1V" + (-h + 1) + "H" + (w - 1.1) + "V-1Z", d); };
  var door = function (w, h, f) { return "M" + -w + " 0V" + -h * 0.55 + "C" + -w + " " + -h * 1.15 + " " + w + " " + -h * 1.15 + " " + w + " " + -h * 0.55 + "V0Z"; };

  CASTKIT = { p: p, q: q, sh: sh, n: n, mv: mv, body: body, door: door };

  /* ---------- Undead: a crooked crypt with a skull for a keep ---------- */
  var DA = "#7d8a78", DB = "#46523f", DL = "#a8b59c", GL = "#9dff8a", BO = "#e9e2cf";
  var bent = function (w, h, d, r) { return p("M" + (-w - 3.4) + " " + -h + "C" + (-w * 0.3 - d) + " " + (-h - r * 0.45) + " " + d * 1 + " " + (-h - r * 0.8) + " " + d * 8 + " " + (-h - r) + "C" + (d * 4 + 2) + " " + (-h - r * 0.62) + " " + (w * 0.7) + " " + (-h - r * 0.4) + " " + (w + 3.4) + " " + -h + "Z", K) + sh("M1 " + -h + "C1 " + (-h - r * 0.5) + " " + (d * 3 + 1) + " " + (-h - r * 0.7) + " " + d * 8 + " " + (-h - r) + "C" + (d * 4 + 2) + " " + (-h - r * 0.62) + " " + w * 0.7 + " " + (-h - r * 0.4) + " " + (w + 3.4) + " " + -h + "Z"); };
  CSTY.dead = {
    n: "Undead", bit: ["#e9e2cf", "#8d9a84", "#6aa85a"], fx: "#9dff8a",
    tower: function (w, h, d) {
      var t = d * 4;
      return p("M" + -w + " 0L" + (-w + 1 + t) + " " + -h + "H" + (w - 1 + t) + "L" + w + " 0Z", DA) + q("M" + w * 0.3 + " -1L" + (w * 0.3 + t) + " " + (-h + 1) + "H" + (w - 2 + t) + "L" + (w - 1.2) + " -1Z", DB) + l("M" + (-w + 3) + " " + -h * 0.3 + "l3 3l-1 4M" + (-w + 3 + t) + " " + -h * 0.75 + "l2.6-2.4", DB, 1.6) + mv(bent(w, 0, d, h * 0.3 + 15), t, -h) + BA.p("M" + (t * 0.6 - 2.6) + " " + (-h * 0.5 + 5) + "V" + (-h * 0.5 - 2) + "L" + t * 0.6 + " " + (-h * 0.5 - 7) + "L" + (t * 0.6 + 2.6) + " " + (-h * 0.5 - 2) + "V" + (-h * 0.5 + 5) + "Z", GL, o, 1.4);
    },
    keep: function (w, h) {
      var y = -h, s = w / 14;
      /* a skull as big as a house sits on the tower and wears the roof as a hat */
      return [p("M" + -w * 0.8 + " 0L" + -w * 0.72 + " " + (y + 26 * s) + "H" + w * 0.72 + "L" + w * 0.8 + " 0Z", DA) + q("M" + w * 0.2 + " -1V" + (y + 27 * s) + "H" + w * 0.62 + "L" + w * 0.72 + " -1Z", DB) + mv(p("M-16 6C-19-10-13-17 0-17C13-17 19-10 16 6C15 10 11 11 10 12V20H-10V12C-11 11-15 10-16 6Z", BO) + q("M5-16C14-15 18-8 15 6C14 10 10 11 9.4 12V19H4C8 8 10-6 5-16Z", "#c2b795") + BA.p("M-12-1C-12-7-3-7-3-1C-3 5-12 5-12-1ZM3-1C3-7 12-7 12-1C12 5 3 5 3-1Z", "#26331f", o, 1.6) + g("a-eye", c(-7.4, -1, 2.6, GL) + c(7.4, -1, 2.6, GL)) + q("M0 3L-2.4 8H2.4Z", "#26331f") + l("M-5 13V19M0 13V19M5 13V19", o, 1.5), 0, n(y + 12 * s), n(s)) + mv(bent(13 * s, 0, 1, 25 * s), 0, n(y - 1)), n(y - 25 * s), n(8)];
    },
    wall: function (w, h) {
      var s = "", i, m = Math.round(w / 9), a = -w / 2 + 3;
      for (i = 0; i <= m; i++) { var x = n(a + (i * (w - 6)) / m); s += l("M" + x + " " + -h + "V" + (-h - 6), o, 3.6) + p("M" + (x - 2.6) + " " + (-h - 5) + "L" + x + " " + (-h - 12) + "L" + (x + 2.6) + " " + (-h - 5) + "Z", "#59645a", 1.4); }
      return s + p("M" + -w / 2 + " 0L" + (-w / 2 + 2) + " " + -h + "H" + (w / 2 - 2) + "L" + w / 2 + " 0Z", DL) + q("M" + w * 0.2 + " -1.2V" + (-h + 1.2) + "H" + (w / 2 - 3) + "L" + (w / 2 - 1.4) + " -1.2Z", DA) + l("M" + (-w / 2 + 6) + " " + -h * 0.4 + "h7M" + (-w / 2 + 14) + " " + -h * 0.7 + "h6M" + (w / 2 - 15) + " " + -h * 0.35 + "h7M" + (w / 2 - 22) + " " + -h * 0.72 + "h6", DB, 1.8) + p("M-9 0L-11-15L-6-24H6L11-15L9 0Z", "#1c2418");
    },
    /* a coffin lid */
    gate: function () { return p("M-7.6 0L-9.4-14.6L-5-22H5L9.4-14.6L7.6 0Z", "#6b4a32") + sh("M1 0V-22H5L9.4-14.6L7.6 0Z") + l("M0-18V-5M-4-14H4", BO, 2.4); },
    hut: function (d) { return p("M-9 0L-8-13H7L9 0Z", DA) + mv(bent(8, 0, d, 17), 0, -13) + BA.p("M-2.6 0V-6C-2.6-9 2.6-9 2.6-6V0Z", GL, o, 1.4); },
    deco: function (d, big) {
      var st = p("M-6 0V-11C-6-17 6-17 6-11V0Z", "#9a98a4") + sh("M1 0V-15C6-15 6-12 6-11V0Z") + l("M0-12V-5M-2.6-9.6H2.6", "#4b4a55", 1.6);
      return d < 0 ? mv(st, 0, 0) + mv(st, -9, 2, 0.72) : l("M0 1C1-8-1-14-2-22M-1-12L6-20L5-27M-1.4-16L-8-24M5.6-21L11-23", o, 5) + l("M0 1C1-8-1-14-2-22M-1-12L6-20L5-27M-1.4-16L-8-24M5.6-21L11-23", "#6a5646", 2.4);
    },
  };

  /* ---------- Salt: spires of shell and coral, held by the deep ---------- */
  var SA = "#cfe3ea", SB = "#7fa8b8", TE = "#2f8f86", TL = "#7fe0cf";
  var tent = function (d, w) { return l(d, o, w + 4) + l(d, TE, w) + l(d, "#59bfae", w * 0.32); };
  /* a twisted shell: turns that get smaller */
  var shell = function (w, h, f, d, k) { var s = "", i, m = 5, y = 0, x = w; for (i = 0; i < m; i++) { var H = (h * (m - i * 0.62)) / 18.8, X = w * (1 - (i + 1) / (m + 0.4)); s += p("M" + n(-x) + " " + n(y) + "C" + n(-x - 1.6) + " " + n(y - H * 0.6) + " " + n(-X - 1) + " " + n(y - H) + " " + n(-X) + " " + n(y - H * 1.05) + "L" + n(X) + " " + n(y - H * 1.25) + "C" + n(x + 2.4) + " " + n(y - H) + " " + n(x + 1.6) + " " + n(y - H * 0.4) + " " + n(x) + " " + n(y) + "Q0 " + n(y + 4.4) + " " + n(-x) + " " + n(y) + "Z", f, 2) + (k ? sh : function (a) { return q(a, d); })("M" + n(x * 0.3) + " " + n(y + 1) + "C" + n(x * 0.9) + " " + n(y - H * 0.4) + " " + n(X) + " " + n(y - H) + " " + n(X * 0.6) + " " + n(y - H * 1.1) + "L" + n(X) + " " + n(y - H * 1.16) + "C" + n(x + 1.2) + " " + n(y - H) + " " + n(x + 0.6) + " " + n(y - H * 0.4) + " " + n(x - 0.6) + " " + n(y) + "Z"); x = X; y -= H; } return s; };
  CSTY.frost = {
    n: "Salt", bit: ["#dff6ff", "#7fa8b8", "#59bfae"], fx: "#8ff0d0",
    tower: function (w, h, d) { return body(w, h, SA, SB) + l("M" + (-w + 2) + " " + -h * 0.24 + "Q0 " + (-h * 0.24 + 4) + " " + (w - 2) + " " + (-h * 0.24 - 3) + "M" + (-w + 2) + " " + -h * 0.8 + "Q0 " + (-h * 0.8 + 4) + " " + (w - 2) + " " + (-h * 0.8 - 3), SB, 1.8) + c(0, -h * 0.52, 4.2, TL, o, 1.7) + c(-1, -h * 0.52 - 1, 1.3, "#fff") + mv(shell(w + 3, h * 0.42 + 13, K, "", 1), 0, -h + 1); },
    keep: function (w, h) {
      var r = w * 0.78, y = -h + r + 4, H = h * 0.36 + 13;
      return [p("M" + -w * 0.86 + " 0C" + -w * 0.6 + " " + -h * 0.3 + " " + -w * 1.1 + " " + -h * 0.5 + " " + -w + " " + -h + "H" + w + "C" + w * 1.1 + " " + -h * 0.5 + " " + w * 0.6 + " " + -h * 0.3 + " " + w * 0.86 + " 0Z", SA) + q("M" + w * 0.24 + " -1C" + w * 0.2 + " " + -h * 0.4 + " " + w * 0.5 + " " + -h * 0.6 + " " + w * 0.4 + " " + (-h + 1) + "H" + (w - 1.4) + "C" + w * 1 + " " + -h * 0.5 + " " + w * 0.5 + " " + -h * 0.3 + " " + w * 0.72 + " -1Z", SB) + mv(shell(w + 3, H, K, "", 1), 0, -h + 1) +
        /* the eye of the deep looks out of it */
        g("a-eye", BA.p("M" + n(-r) + " " + n(y) + "Q0 " + n(y - r * 1.25) + " " + n(r) + " " + n(y) + "Q0 " + n(y + r * 1.25) + " " + n(-r) + " " + n(y) + "Z", "#f4ead0", o, 2) + c(0, n(y), n(r * 0.56), TE, o, 1.5) + e(0, n(y), n(r * 0.17), n(r * 0.46), o) + c(n(-r * 0.2), n(y - r * 0.2), n(r * 0.11), "#fff")), n(-h - H + 1), 0];
    },
    wall: function (w, h) {
      var s = "", i, m = Math.round(w / 13), x = w / m; for (i = 0; i < m; i++) { var a = n(-w / 2 + i * x), t = i % 2 ? 11 : 7; s += p("M" + a + " " + -h + "Q" + n(a + x * 0.1) + " " + (-h - t) + " " + n(a + x / 2) + " " + (-h - t) + "Q" + n(a + x * 0.9) + " " + (-h - t) + " " + n(a + x) + " " + -h + "Z", i % 2 ? "#f0b3a6" : "#e6d5b8", 2) + l("M" + n(a + x / 2) + " " + (-h - 1) + "V" + (-h - t + 2) + "M" + n(a + x * 0.3) + " " + (-h - 1) + "L" + n(a + x * 0.26) + " " + (-h - t + 4) + "M" + n(a + x * 0.7) + " " + (-h - 1) + "L" + n(a + x * 0.74) + " " + (-h - t + 4), "#a8705f", 1.1); }
      return s + p("M" + -w / 2 + " 0Q" + (-w / 2 - 2) + " " + -h * 0.6 + " " + -w / 2 + " " + -h + "H" + w / 2 + "Q" + (w / 2 + 2) + " " + -h * 0.6 + " " + w / 2 + " 0Z", SA) + q("M" + w * 0.2 + " -1.2V" + (-h + 1.2) + "H" + (w / 2 - 1.4) + "Q" + w / 2 + " " + -h * 0.6 + " " + (w / 2 - 1.4) + " -1.2Z", SB) + c(-w / 2 + 9, -h * 0.4, 2.4, SB) + c(-w / 2 + 15, -h * 0.66, 1.7, SB) + c(w / 2 - 10, -h * 0.42, 2.4, "#5f8798") + c(w / 2 - 16, -h * 0.7, 1.6, "#5f8798") + p("M-12 0C-15-24 15-24 12 0Z", "#0f2a33");
    },
    /* a mouth with teeth */
    gate: function () { return p("M-10 0C-12-20 12-20 10 0Z", "#c56a72") + BA.p("M-9.4-6L-7-1L-4.6-9L-1.6-2L1.4-9L4-2L6.6-9L9.4-5C9-20-9-20-9.4-6Z", "#fff4dd", o, 1.5); },
    hut: function (d) { return mv(shell(10, 30, K, "", 1), 0, 0) + BA.p("M-4 0V-4C-4-9 4-9 4-4V0Z", TL, o, 1.4); },
    deco: function (d, big) { return tent(d < 0 ? "M3 2C-2-10-14-12-11-24C-9-31-1-28-4-23" : "M-3 2C2-10 13-10 10-22C8-29 1-27 3-22", 5) + (big ? tent(d < 0 ? "M-9 2C-14-6-19-6-18-13" : "M9 2C14-6 19-6 18-13", 3.6) : ""); },
  };

  /* ---------- Forge: iron, rivets, chimneys and a furnace ---------- */
  var FA = "#7b7f86", FB = "#4b4e56", FD = "#33353c", FO = "#ff9a2e";
  var riv = function (a) { return a.map(function (v) { return c(n(v[0]), n(v[1]), 1.2, "#c9cdd3"); }).join(""); };
  var cog = function (r, f) { var d = "", i; for (i = 0; i < 20; i++) { var a = i * 0.31416, R = r * (i % 2 ? 1 : 0.76); d += (i ? "L" : "M") + n(Math.cos(a - 0.08) * R) + " " + n(Math.sin(a - 0.08) * R) + "L" + n(Math.cos(a + 0.14) * R) + " " + n(Math.sin(a + 0.14) * R); } return p(d + "Z", f, 1.9) + c(0, 0, n(r * 0.4), FD, o, 1.6); };
  CSTY.forge = {
    n: "Forge", pole: 14, bit: ["#c9cdd3", "#7b7f86", "#ff9a2e"], fx: "#ffb04a",
    tower: function (w, h, d) { return p("M" + (d * 2 - 3.6) + " " + (-h - 4) + "V" + (-h - 19) + "H" + (d * 2 + 3.6) + "V" + (-h - 4) + "Z", FB) + p("M" + (d * 2 - 5) + " " + (-h - 17) + "H" + (d * 2 + 5) + "V" + (-h - 21) + "H" + (d * 2 - 5) + "Z", FD, 1.8) + body(w, h, FA, FB) + p("M" + (-w - 1.6) + " " + -h * 0.4 + "H" + (w + 1.6) + "V" + (-h * 0.4 - 4) + "H" + (-w - 1.6) + "Z", FD, 1.7) + riv([[-w + 2.6, -3], [w - 2.6, -3], [-w + 2.6, -h * 0.4 - 7], [w - 2.6, -h * 0.4 - 7]]) + BA.p("M-4 " + n(-h * 0.7) + "H4V" + n(-h * 0.7 - 4) + "H-4Z", FO, o, 1.5) + p("M" + (-w - 4) + " " + (-h + 1) + "L" + (-w + 1.6) + " " + (-h - 9) + "H" + (w - 1.6) + "L" + (w + 4) + " " + (-h + 1) + "Z", K) + sh("M2 " + (-h + 1) + "V" + (-h - 9) + "H" + (w - 1.6) + "L" + (w + 4) + " " + (-h + 1) + "Z"); },
    keep: function (w, h) {
      var pipe = function (x, t) { return p("M" + (x - 4) + " " + (-h - 6) + "V" + (-h - t) + "H" + (x + 4) + "V" + (-h - 6) + "Z", FB) + p("M" + (x - 5.6) + " " + (-h - t) + "H" + (x + 5.6) + "V" + (-h - t - 5) + "H" + (x - 5.6) + "Z", FD, 1.8) + l("M" + (x - 3) + " " + (-h - t + 7) + "H" + (x + 3), FO, 1.8); };
      return [pipe(-w * 0.62, 25) + pipe(w * 0.62, 20) + body(w, h, FA, FB) + riv([[-w + 3, -4], [w - 3, -4], [-w + 3, -h + 5], [w - 3, -h + 5], [-w + 3, -h * 0.5], [w - 3, -h * 0.5]]) + p("M" + (-w - 5) + " " + (-h + 1) + "L" + (-w + 3) + " " + (-h - 12) + "H" + (w - 3) + "L" + (w + 5) + " " + (-h + 1) + "Z", K) + sh("M3 " + (-h + 1) + "V" + (-h - 12) + "H" + (w - 3) + "L" + (w + 5) + " " + (-h + 1) + "Z") + mv(g("k-cog", cog(w * 0.82, "#b0883e")) + c(0, 0, n(w * 0.26), FO, o, 1.6), 0, n(-h * 0.64)), n(-h - 23), 0];
    },
    wall: function (w, h) {
      var s = "", i, m = Math.round(w / 12); for (i = 0; i < m; i += 1) if (i % 2 === 0) s += p("M" + n(-w / 2 + (i * w) / m) + " " + -h + "V" + (-h - 6) + "H" + n(-w / 2 + ((i + 1) * w) / m) + "V" + -h + "Z", FA);
      s += p("M" + -w / 2 + " 0V" + -h + "H" + w / 2 + "V0Z", FA) + q("M" + w * 0.2 + " -1.2V" + (-h + 1.2) + "H" + (w / 2 - 1.2) + "V-1.2Z", FB) + p("M" + (-w / 2 - 1.6) + " " + (-h + 6) + "H" + (w / 2 + 1.6) + "V" + (-h + 1) + "H" + (-w / 2 - 1.6) + "Z", "#d9a13a", 1.8);
      for (i = -w / 2 + 3; i < w / 2 - 4; i += 9) s += q("M" + n(i) + " " + (-h + 5) + "l3-3h3.6l-3 3z", o); for (i = -w / 2 + 5; i < w / 2 - 2; i += 10) if (Math.abs(i) > 14) s += c(n(i), -4, 1.3, "#c9cdd3");
      return s + p("M-11 0V-17H11V0Z", "#2a1512");
    },
    /* the door of a furnace */
    gate: function () { return p("M-9.4 0V-16H9.4V0Z", FD) + g("a-fl", BA.p("M-6.6-3V-12.6H6.6V-3Z", FO, o, 1.6)) + l("M-3.2-12V-3M0-12V-3M3.2-12V-3", FD, 1.9); },
    hut: function (d) { return p("M" + d * 5 + " -12v-14h6v14z", FB, 1.9) + p("M-9 0V-13H9V0Z", FA) + p("M-12-12L-7-20H7L12-12Z", K) + sh("M2-12V-20H7L12-12Z") + BA.p("M-4 0V-8H4V0Z", FO, o, 1.4); },
    deco: function (d, big) { return d < 0 ? p("M-4 0H8L6-4H-2ZM-9-10L-2-9H9V-14H-9Z", FD, 1.9) + p("M-1-4V-9H5V-4Z", FB, 1.7) + BA.p("M0-15H6V-18H0Z", FO, o, 1.4) : p("M-9 0C-9-8-4-11 0-10C6-14 11-7 11 0Z", "#26262c") + g("a-fl", BA.p("M-4-6C-6-13 0-14 0-20C5-15 8-12 5-6Z", FO, o, 1.6)); },
  };

  /* ---------- Illusion: a theatre whose towers float ---------- */
  var MA = "#9a86c4", MB = "#5f4d86", GO = "#e6b84a", GM = "#a9cde6";
  /* a jester's point that rolls over, with a bell */
  var horn = function (w, r, d) { return p("M" + (-w - 3) + " 0C" + -w * 0.6 + " " + -r * 0.6 + " " + d * -3 + " " + -r * 0.9 + " " + d * 5 + " " + -r + "C" + d * 13 + " " + -r * 1.02 + " " + d * 14 + " " + -r * 0.72 + " " + d * 11 + " " + -r * 0.62 + "C" + d * 8 + " " + -r * 0.78 + " " + (w * 0.8) + " " + -r * 0.5 + " " + (w + 3) + " 0Z", K) + sh("M1 0C2 " + -r * 0.6 + " " + d * 3 + " " + -r * 0.9 + " " + d * 6 + " " + -r + "C" + d * 13 + " " + -r * 1.02 + " " + d * 14 + " " + -r * 0.72 + " " + d * 11 + " " + -r * 0.62 + "C" + d * 8 + " " + -r * 0.78 + " " + w * 0.8 + " " + -r * 0.5 + " " + (w + 3) + " 0Z") + c(d * 11, n(-r * 0.62 + 2.6), 2.8, GO, o, 1.6); };
  CSTY.mist = {
    n: "Illusion", pole: 14, bit: ["#bfe9f5", "#e6b8f7", "#9a86c4"], fx: "#e6b8f7",
    tower: function (w, h, d) { return p("M" + -w + " 0V" + -h * 0.36 + "L" + -w * 0.3 + " " + (-h * 0.36 - 4) + "L" + w * 0.2 + " " + (-h * 0.36 + 2) + "L" + w + " " + (-h * 0.36 - 3) + "V0Z", MA) + q("M" + w * 0.3 + " -1V" + -h * 0.36 + "L" + (w - 1.2) + " " + (-h * 0.36 - 1) + "V-1Z", MB) + g("a-fo", p("M" + -w + " " + -h * 0.54 + "L" + -w * 0.3 + " " + (-h * 0.54 - 4) + "L" + w * 0.2 + " " + (-h * 0.54 + 2) + "L" + w + " " + (-h * 0.54 - 3) + "V" + -h + "H" + -w + "Z", MA) + q("M" + w * 0.3 + " " + -h * 0.54 + "L" + (w - 1.2) + " " + (-h * 0.54 - 3) + "V" + (-h + 1) + "H" + w * 0.3 + "Z", MB) + e(0, n(-h * 0.78), 3, 4.6, "#ffe9a8", o, 1.6) + mv(horn(w, h * 0.36 + 15, d), 0, -h)) + q("M" + (d * 3 - 2) + " " + -h * 0.45 + "l2-3l2 3l-2 3z", "#fff"); },
    keep: function (w, h) {
      var ry = h * 0.4, y = -h * 0.56, z = w / 14;
      return [p("M" + -w * 0.7 + " 0V" + -h + "H" + w * 0.7 + "V0Z", MB) + mv(horn(w * 0.5, 23 * z, -1), n(-w * 0.52), n(-h + 1)) + mv(horn(w * 0.5, 23 * z, 1), n(w * 0.52), n(-h + 1)) +
        /* the mirror */
        e(0, n(y), n(w * 1.02 + 3), n(ry + 3), GO, o, 2.2) + e(0, n(y), n(w * 0.86), n(ry - 1), "#3f5f92", o, 1.8) + e(n(-w * 0.12), n(y - 1), n(w * 0.66), n(ry - 4), GM) + l("M" + n(-w * 0.42) + " " + n(y + ry * 0.3) + "L" + n(w * 0.16) + " " + n(y - ry * 0.66) + "M" + n(-w * 0.1) + " " + n(y + ry * 0.36) + "L" + n(w * 0.3) + " " + n(y - ry * 0.3), "#fff", 2.6) + p("M" + -5 * z + " " + n(y - ry - 1) + "L0 " + n(y - ry - 9 * z) + "L" + 5 * z + " " + n(y - ry - 1) + "L0 " + n(y - ry + 5 * z) + "Z", "#e35fd0", 1.8), n(-h - 25 * z), 0];
    },
    wall: function (w, h) {
      var s = "", i, m = Math.max(5, Math.round(w / 9)), x = w / m; m += 1 - (m % 2); x = w / m;
      for (i = 0; i < m; i++) { var a = n(-w / 2 + i * x), b = n(a + x); s += p("M" + a + " 0V" + -h + "H" + b + "V0Q" + n(a + x / 2) + " 3 " + a + " 0Z", i % 2 ? "#efe3fb" : MA, 1.8) + (i > m * 0.62 ? sh("M" + a + " 0V" + -h + "H" + b + "V0Z", 0.16) : ""); }
      s += p("M" + (-w / 2 - 2) + " " + -h + "V" + (-h - 5) + "H" + (w / 2 + 2) + "V" + -h + "Z", GO, 1.9); for (i = 0; i < m; i++) s += p("M" + n(-w / 2 + i * x) + " " + -h + "Q" + n(-w / 2 + (i + 0.5) * x) + " " + (-h + 7) + " " + n(-w / 2 + (i + 1) * x) + " " + -h + "Z", K, 1.7);
      return s + p(door(12, 21), "#241a3a");
    },
    /* a small mirror that opens like a door */
    gate: function () { return p(door(10, 18.6), GO) + BA.p(door(7.4, 15.4), "#6f8fc0", o, 1.5) + l("M-3.6-4L2.6-13", "#fff", 2.2); },
    hut: function (d) { return p("M-10 0L-6-14H6L10 0Z", "#efe3fb") + p("M-3.4 0L-2-14H2L3.4 0Z", MA, 1.6) + mv(horn(6, 17, d), 0, -13); },
    deco: function (d, big) { return d < 0 ? l("M-5 1L0-6L5 1", o, 4.6) + l("M-5 1L0-6L5 1", GO, 2) + e(0, -16, 6.4, 10.6, GO, o, 1.9) + e(0, -16, 4.2, 8, GM, o, 1.4) + l("M-1.8-12L1.8-20", "#fff", 1.8) : g("a-fo", p("M-7-19C-7-23 7-23 7-19C8-10 3-5 0-5C-3-5-8-10-7-19Z", "#fff") + q("M0-21.6C4-21.6 7-21 7-19C8-10 3-5 0-5Z", "#2b1d3a") + l("M-4.6-16.4Q-3.4-18-2-16.4M-3.4-10.6Q0-7 0-7.6", o, 1.5) + l("M2-16.4Q3.4-18 4.6-16.4M0-7.6Q2-8 3.4-10.6", "#fff", 1.5)); },
  };

  /* ---------- Greed: a palace of domes and coins ---------- */
  var GA = "#f3e4bc", GB = "#c9a863", GC = "#ffd24a", GD = "#a8781c";
  var onion = function (w, r) { return l("M0 " + n(-r * 1.1) + "V" + n(-r * 1.1 - 7), o, 4) + l("M0 " + n(-r * 1.1) + "V" + n(-r * 1.1 - 7), GC, 1.8) + p("M" + -w * 0.8 + " 0C" + -w * 1.7 + " " + -r * 0.42 + " " + -w * 0.9 + " " + -r * 0.86 + " 0 " + -r * 1.16 + "C" + w * 0.9 + " " + -r * 0.86 + " " + w * 1.7 + " " + -r * 0.42 + " " + w * 0.8 + " 0Z", K) + sh("M" + w * 0.2 + " 0C" + w * 0.9 + " " + -r * 0.42 + " " + w * 0.4 + " " + -r * 0.86 + " 0 " + -r * 1.16 + "C" + w * 0.9 + " " + -r * 0.86 + " " + w * 1.7 + " " + -r * 0.42 + " " + w * 0.8 + " 0Z") + l("M" + -w * 0.62 + " " + -r * 0.3 + "C" + -w * 0.74 + " " + -r * 0.56 + " " + -w * 0.5 + " " + -r * 0.72 + " " + -w * 0.3 + " " + -r * 0.82, "#ffffff80", 2); };
  var coins = function (a) { return a.map(function (v) { return e(v[0], v[1], 5, 2.7, GC, o, 1.5) + e(v[0], v[1] - 0.3, 2.6, 1.2, "none", GD, 0.9); }).join(""); };
  CSTY.gold = {
    n: "Greed", bit: ["#ffd24a", "#f3e4bc", "#c9a863"], fx: "#ffe27a",
    /* each tower is a pile of giant coins */
    tower: function (w, h, d) { var s = "", i, m = Math.round(h / 7.4), t = h / m; for (i = 0; i < m; i++) { var x = i % 3 === 1 ? 1.2 * d : i % 3 === 2 ? -0.8 * d : 0, y = n(-i * t); s += p("M" + n(-w + x) + " " + y + "V" + n(y - t) + "H" + n(w + x) + "V" + y + "Q" + x + " " + n(y + 3.4) + " " + n(-w + x) + " " + y + "Z", i % 2 ? "#ffda66" : "#f0b92e", 1.8) + q("M" + n(w * 0.34 + x) + " " + n(y + 0.6) + "V" + n(y - t + 1) + "H" + n(w + x - 1) + "V" + n(y - 0.4) + "Z", i % 2 ? "#d39c26" : "#b98420"); } return s + p("M" + (-w - 2.6) + " " + -h + "V" + (-h - 5) + "H" + (w + 2.6) + "V" + -h + "Z", GA, 1.9) + mv(onion(w * 0.86, h * 0.26 + 13), 0, -h - 5); },
    keep: function (w, h) {
      var r = h * 0.3 + 15, s = w / 14;
      return [body(w, h, GA, GB) + l("M" + (-w + 3.6) + " -3V" + (-h + 3) + "M" + (w - 3.6) + " -3V" + (-h + 3), GC, 2.6) + p("M" + (-w - 4) + " " + -h + "V" + (-h - 6) + "H" + (w + 4) + "V" + -h + "Z", GC, 2) + mv(onion(w * 0.94, r), 0, -h - 6) + mv(p("M-9 0V-9C-9-19 9-19 9-9V0Z", "#5a3410") + BA.p("M-6 0V-8C-6-15 6-15 6-8V0Z", "#ffe27a", o, 1.4) + l("M0-13V0M-6-6H6", GD, 1.5), 0, n(-h * 0.46), n(s)) + mv(BA.p("M0-6L5-1L0 6L-5-1Z", "#4fd0e8", o, 1.7) + q("M0-6L-5-1H-1Z", "#d5f8ff"), 0, n(-h - 6 - r * 0.42), n(s)), n(-h - 6 - r * 1.16 - 4), 0];
    },
    wall: function (w, h) {
      var s = "", i, m = Math.round(w / 12), x = w / m; for (i = 0; i <= m; i++) s += c(n(-w / 2 + i * x), -h - 5, 3.2, GC, o, 1.7);
      s += p("M" + -w / 2 + " 0V" + -h + "H" + w / 2 + "V0Z", GA) + q("M" + w * 0.2 + " -1.2V" + (-h + 1.2) + "H" + (w / 2 - 1.2) + "V-1.2Z", GB) + p("M" + (-w / 2 - 2.4) + " " + -h + "V" + (-h - 4) + "H" + (w / 2 + 2.4) + "V" + -h + "Z", GC, 1.9);
      for (i = -w / 2 + 9; i < w / 2 - 4; i += 11) if (Math.abs(i) > 16) s += mv(BA.p("M-3 0V-6C-3-10 3-10 3-6V0Z", "#8a5a1e", o, 1.4), n(i), -4);
      return s + c(0, -11, 12.4, GB, o, 2) + p("M-12.4 0V-11H12.4V0Z", GB) + c(0, -10.6, 9.6, "#241808", o, 1.6);
    },
    /* the door of a vault with its wheel */
    gate: function () { return c(0, -10.6, 9.4, "#dfe4ea", o, 2) + BA.p("M3-19A9 9 0 0 1 3-2.4A14 14 0 0 0 3-19Z", "#98a3b0") + l("M0-17V-4.4M-6.2-10.6H6.2M-4.4-15L4.4-6.4M4.4-15L-4.4-6.4", "#5f6a78", 1.7) + c(0, -10.6, 3.6, GC, o, 1.6); },
    hut: function (d) { return body(8, 13, GA, GB) + mv(onion(7.6, 15), 0, -13) + BA.p("M-3 0V-5C-3-9 3-9 3-5V0Z", "#8a5a1e", o, 1.4); },
    deco: function (d, big) { return d < 0 ? p("M-13 1C-9-3-6-12 0-12C6-12 9-4 13 1Z", "#e8a91e") + coins([[-7, -1], [6, -1], [0, -4], [-3, -9], [4, -7]]) : p("M-9 0V-9H9V0Z", "#9a5a2b") + p("M-9-9C-9-17 9-17 9-9Z", "#7d4520") + coins([[-4, -10], [4, -10], [0, -11.6]]) + BA.p("M-2-7H2V-3H-2Z", GC, o, 1.4); },
  };

  /* where the pieces stand: [part, side, x, foot, half width, height] */
  var LAY = {
    castle: { w: 74, h: 20, t: [["k-tl", -1, -25, 32, 9, 37], ["k-tr", 1, 25, 32, 9, 37]], k: [0, 28, 13.5, 50], d: 50 },
    cap1: { w: 74, h: 20, t: [["k-tl", -1, -25, 32, 9, 37], ["k-tr", 1, 25, 32, 9, 37]], k: [0, 28, 13.5, 50], d: 74, hut: 56, star: 1 },
    cap2: { w: 98, h: 21, t: [["k-ul", -1, -43, 34, 8, 30], ["k-ur", 1, 43, 34, 8, 30], ["k-tl", -1, -24, 31, 8.6, 45], ["k-tr", 1, 24, 31, 8.6, 45]], k: [0, 28, 14.5, 59], d: 82, hut: 65, star: 1 },
    cap3: { w: 128, h: 22, t: [["k-vl", -1, -58, 36, 8, 27], ["k-vr", 1, 58, 36, 8, 27], ["k-ul", -1, -41, 34, 8.4, 40], ["k-ur", 1, 41, 34, 8.4, 40], ["k-tl", -1, -23, 31, 8.8, 54], ["k-tr", 1, 23, 31, 8.8, 54]], k: [0, 28, 16.5, 68], d: 94, hut: 78, star: 1, gold: 1 },
    citadel: { w: 108, h: 25, t: [["k-ul", -1, -45, 36, 8.6, 25], ["k-ur", 1, 45, 36, 8.6, 25], ["k-tl", -1, -25, 32, 9.6, 38], ["k-tr", 1, 25, 32, 9.6, 38]], k: [0, 28, 13, 46], d: 0, dome: 1, gun: 1 },
  };
  var MEMO = {};
  castleArt = function (form, style, col) {
    var id = form + style, T = CSTY[style], L = LAY[form], s = MEMO[id];
    if (!s) {
      var k = T.keep(L.k[2], L.k[3]), top = k[1] - (L.gold ? 11 : 0), tx = k[2] || 0;
      s = L.d ? g("k-dl", T.deco(-1, form !== "castle"), "translate(" + -L.d + ",42)") + g("k-dr", T.deco(1, form !== "castle"), "translate(" + L.d + ",42)") : "";
      if (L.hut) s += g("k-hl", T.hut(-1), "translate(" + -L.hut + ",42)") + g("k-hr", T.hut(1), "translate(" + L.hut + ",42)");
      if (L.dome) s = g("k-dome", '<path d="M-68 42C-78-44-44-88 0-88C44-88 78-44 68 42Z" fill="#9fe0ff" fill-opacity=".2" stroke="#cdf1ff" stroke-width="2.4"/>' + g("a-fl", l("M-60-8C-56-42-40-65-20-75", "#fff", 3)));
      s += L.t.map(function (a) { return g(a[0], T.tower(a[4], a[5], a[1]), "translate(" + a[2] + "," + a[3] + ")"); }).join("");
      s += g("k-tm", g("k-fl", l("M" + tx + " " + (top + (T.pole || 3) + (L.gold ? 10 : 0)) + "V" + (top - 13), o, 4) + l("M" + tx + " " + (top + (T.pole || 3) + (L.gold ? 10 : 0)) + "V" + (top - 13), "#c9b08a", 1.8) + g("a-sx", BA.p("M" + (tx + 1) + " " + (top - 14) + "C" + (tx + 8) + " " + (top - 17) + " " + (tx + 10) + " " + (top - 10) + " " + (tx + 19) + " " + (top - 13) + "L" + (tx + 15) + " " + (top - 8) + "L" + (tx + 19) + " " + (top - 3) + "C" + (tx + 10) + " " + top + " " + (tx + 8) + " " + (top - 6) + " " + (tx + 1) + " " + (top - 4) + "Z", K, o, 1.9))) + k[0] +
        /* the grand capital wears a crown */
        (L.gold ? g("", BA.p("M-11 0L-13-10L-6-5L0-13L6-5L13-10L11 0Z", "#ffd24a", o, 1.9) + c(0, -3.4, 1.9, "#e0324e"), "translate(" + tx + "," + (top + 14) + ")") : ""), "translate(" + L.k[0] + "," + L.k[1] + ")");
      s += g("k-wall", (L.gun ? [-1, 1].map(function (d) { return p("M" + d * 40 + " -6H" + d * 65 + "V-17H" + d * 40 + "Z", "#5b6270") + p("M" + d * 62 + " -4H" + d * 67 + "V-19H" + d * 62 + "Z", "#8b94a3", 1.8); }).join("") : "") + T.wall(L.w, L.h) + g("k-gate", T.gate()) + (L.star ? g("k-star", c(0, 0, 7.4, K, o, 2) + c(0, 0, 5.6, "none", "#ffd24a", 1.5) + BA.p(BA.star, "#fff3b8"), "translate(0," + (-L.h - 4) + ")") : ""), "translate(0,42)");
      MEMO[id] = s;
    }
    return s.replace(/"@"/g, '"' + col + '"');
  };
  castleArt.lay = LAY;
  /* rx = how wide its ring is, wd = how much earlier an attacker stops */
  [["castle", "Castle", 58, 10], ["cap1", "Small capital", 84, 12], ["cap2", "Big capital", 92, 24], ["cap3", "Grand capital", 104, 38]].forEach(function (a) { UNITART[a[0]] = { n: a[1], ct: 1, rx: a[2], wd: a[3], mk: function (col) { return castleArt(a[0], CASTLE.s, col); } }; });
  UNITART.citadel = { n: "The Citadel", e: 1, ct: 1, rx: 74, wd: 28, mk: function (col) { return castleArt("citadel", CASTLE.s, col); } };
})();
var castleArt;
