/* ===== The five dungeon guardians (for review, not in the game yet). Needs unit-art.js and attack-art.js =====
   Every guardian gets one of the five looks at random when it appears and keeps it; its highest die only sets the size (GSIZE).
   UNITART[id] = {n, gu: 1, mk(col)}: the figure depends on whose it is. GNEU = neutral (no kingdom piece), GCOR = corrupted
   (dark, violet cracks and eyes), any other colour = a friendly guardian (Beast deck) with its kingdom piece in that colour.
   Attack, block, death and move stand in the same tables as those of the units. */
var GKIT, GNEU = "#8b8478", GCOR = "#a640ff";
var GSIZE = { 6: 0.82, 8: 0.92, 10: 1.04, 12: 1.18, 20: 1.36 }, GUARD = ["gskel", "ggolem", "gspider", "gslime", "gghost"];
(function () {
  var o = BA.o, l = BA.l, c = BA.c, e = BA.e, g = BA.g, W = 2.3, GO = "#edbf45", V = "#c77bff";
  var p = function (d, f, w) { return BA.p(d, f, o, w || W); };
  var q = function (d, f, a) { return '<path d="' + d + '" fill="' + f + '"' + (a ? ' fill-opacity="' + a + '"' : "") + "/>"; };
  var limb = function (d, f, w) { return l(d, o, w + 4.4) + l(d, f, w); };
  var sh = function (d) { return q(d, "#1a0f28", 0.34); };
  /* cracks that glow: a wide dark line, violet, a light core */
  var crack = function (d) { return l(d, "#4b1580", 4.6) + l(d, V, 2.6) + l(d, "#f3e2ff", 0.9); };
  /* v = {n: neutral, c: corrupted, k: kingdom colour, own(s): only for a friendly one, cor(s): only for a corrupted one, eye: glow of the eyes} */
  var mode = function (col, f) {
    var n = col === GNEU, x = col === GCOR;
    return f({ c: x, n: n, k: col, own: function (s) { return n || x ? "" : s; }, cor: function (s) { return x ? s : ""; }, eye: x ? "#e2b0ff" : "#ffcf5a" });
  };
  var glow = function (x, y, r, v) { return c(x, y, r * 1.9, v.c ? "#8a2be2" : "#c26a1e") + c(x, y, r, v.eye) + c(x - r * 0.25, y - r * 0.25, r * 0.4, "#fff"); };

  GKIT = { p: p, q: q, limb: limb, sh: sh, crack: crack, mode: mode, glow: glow };

  /* ---- Skeleton Knight ---- */
  UNITART.gskel = { n: "Skeleton Knight", gu: 1, own: "cape, plume and shield", mk: function (col) { return mode(col, function (v) {
    var B = v.c ? "#978dab" : "#ece5d2", BD = v.c ? "#62587a" : "#b9ad92", A = v.c ? "#534b66" : "#93989e", AD = v.c ? "#363047" : "#62676f", SH = v.c ? "#3f3654" : v.n ? "#80603f" : v.k;
    return v.own(g("k-cape", g("a-sw", p("M-12-15C-28-2-32 18-38 36C-31 33-27 41-20 36C-14 41-8 36-3 39L8-14Z", v.k) + sh("M-3-14L8-14L-3 39C-8 36-12 39-16 38C-10 22-8 4-3-14Z")))) +
      g("k-ll", limb("M-7 20V35", B, 5) + c(-7, 27, 4.4, B, o, 1.8) + p("M-13 35H3V42H-13Z", A)) + g("k-lr", limb("M8 20V35", B, 5) + c(8, 27, 4.4, B, o, 1.8) + p("M2 35H18V42H2Z", A)) +
      g("k-body", p("M-13 12H13L10 23H-10Z", AD) + g("a-br", p("M-16-14C-19 0-14 12-8 14H8C14 12 19 0 16-14Z", "#33272e") + l("M0-13V13", B, 4) + l("M-14-8C-8-4 8-4 14-8M-14-1C-8 3 8 3 14-1M-11 6C-6 9 6 9 11 6", B, 3.6) + v.cor(crack("M-9-10L-3-2L-8 5"))) + p("M-25-5C-25-18-12-20-9-12L-13-5Z", A) + p("M25-5C25-18 12-20 9-12L13-5Z", AD)) +
      g("k-head", v.own(g("a-sw", p("M-1-51C-14-70-34-62-38-42C-28-50-16-48-6-46Z", v.k) + sh("M-1-51C-14-56-30-52-38-42C-28-50-16-48-6-46Z"))) +
        g("k-jaw", p("M-6-19H10L8-11H-4Z", B) + l("M-1-18V-14M3-18V-14M7-18V-14", o, 1.4)) + p("M-13-31C-15-50 17-50 16-31C16-25 12-25 11-18H-5C-6-24-12-25-13-31Z", B) + q("M7-44C13-41 15-37 15-31C15-25 11-25 10-19H5C10-26 11-36 7-44Z", BD) +
        g("a-eye", c(-3, -30, 4.8, "#241a20") + c(9, -30, 4.8, "#241a20") + glow(-2.6, -30, 1.7, v) + glow(9.4, -30, 1.7, v)) + BA.p("M3.4-26L1.6-22.4H5.4Z", "#241a20") + l("M-2-20V-17.6M2-20V-17.6M6-20V-17.6", o, 1.4) +
        g("k-helm", p("M-16-34C-17-57 19-57 19-34L16-31L12-37H-9L-13-31Z", A) + q("M8-51C16-48 18-41 18-34L15.6-32L12-37H9C11-42 11-47 8-51Z", AD) + l("M-15-38H18", v.n ? "#a0683c" : v.c ? "#7a4bb0" : GO, 3) + BA.p("M-10-52L-5-45L-8-42", "none", o, 1.6)) + v.cor(crack("M12-47L8-40L13-35"))) +
      g("k-arm", limb("M18-9L29 5", B, 5) + g("k-sword", p("M25 0L24.4-22L27-24L24-28L24-48L29.5-59L35-48V0Z", v.c ? "#7d7494" : "#d5dbe2") + q("M29.5-57L34-47.6V-1H29.5Z", v.c ? "#544b69" : "#9ea9b6") + v.cor(crack("M29-44L31-34L28-25L31-14")) + l("M20 0H39", o, 8) + l("M20 0H39", v.n ? "#a0683c" : v.c ? "#6d43a0" : GO, 4) + limb("M29.5 4V11", "#74492a", 3.4)) + c(29.5, 6, 4.6, B, o, 1.8)) +
      g("k-shield", limb("M-18-9L-24 5", B, 5) + p("M-40-9C-32-7-22-9-15-14C-10 2-14 22-26 31C-38 23-43 7-40-9Z", SH) + sh("M-15-14C-10 2-14 22-26 31L-27-9C-22-10-18-12-15-14Z") + l("M-36-4C-30-3-23-4.4-18-8C-15 4-18 18-26 25C-34 18-38 6-36-4Z", v.n ? "#5d432a" : v.c ? "#6b5a88" : "#f5ead0", 1.8) + c(-26, 7, 4.6, v.n ? AD : v.c ? AD : GO, o, 1.8) + l("M-17-1L-22 3L-19 7", o, 1.8) + v.cor(crack("M-35 1L-30 8L-33 14")));
  }); } };

  /* ---- Stone Golem ---- */
  UNITART.ggolem = { n: "Stone Golem", gu: 1, own: "painted band and glowing runes", mk: function (col) { return mode(col, function (v) {
    var S = v.c ? "#625b74" : "#a3a498", D = v.c ? "#403950" : "#75766c", H = v.c ? "#837a99" : "#c9cabd", M = v.c ? "#3a2c52" : "#73954c";
    var rune = function (d) { return v.own(l(d, o, 6) + l(d, v.k, 4) + l(d, "#fff", 1.4)); };
    return g("k-ll", p("M-26 18L-5 16L-3 42H-29Z", S) + q("M-11 17L-6 17L-4 41H-13Z", D) + l("M-24 32L-17 30", D, 2)) + g("k-lr", p("M6 16L26 18L29 42H4Z", S) + q("M19 18L25 19L28 41H18Z", D)) +
      g("k-al", p("M-41-22L-24-20L-26 6L-45 4Z", D) + p("M-52 4L-44-1L-27 3L-24 23L-35 32L-52 27L-56 14Z", S) + q("M-34 2L-27 3L-24 23L-35 32L-39 29L-31 20Z", D) + l("M-50 13L-42 15M-48 21L-41 22", D, 2) + rune("M-45 7L-40 14L-46 20") + v.cor(crack("M-50 10L-42 14L-45 23"))) +
      g("k-body", g("a-br", p("M-29-28L-8-37L23-33L36-13L25 21L-21 24L-37-5Z", S) + q("M9-35L23-33L36-13L25 21L6 22L18 2L20-17Z", D) + q("M-29-28L-8-37L4-35L-10-26L-27-20Z", H) + l("M-13-12L-6-3L-12 7M2 6L9 13L5 20", D, 2.4) +
        v.own(p("M-35.6-9L34-18L35.4-13L32.6-4.6L-34.8 3L-37-5Z", v.k) + sh("M18-16L34-18L35.4-13L32.6-4.6L15-2.6Z") + l("M-34-7L34-15.6M-33.6 .8L32.4-6.4", "#f5ead0", 1.6)) +
        p("M-37-14C-38-30-22-36-12-34C-14-28-20-29-21-23C-26-25-27-17-30-18C-32-14-35-15-37-14Z", M, 1.9) + v.cor(crack("M-22-20L-12-11L-16-2L-6 7L-9 18") + crack("M10-29L16-18L11-9L19 0")))) +
      g("k-head", p("M-7-36L-11-52L3-61L21-57L25-42L17-32L2-31Z", S) + q("M14-58L21-57L25-42L17-32L8-31L17-43Z", D) + q("M-11-52L3-61L9-60L-3-51L-9-46Z", H) + p("M-3-49L22-50L21-45L-3-43Z", "#241c20", 1.6) + g("a-eye", glow(3, -46.4, 2.3, v) + glow(15, -47, 2.3, v)) + l("M4-37L16-38", o, 2.2) + rune("M1-53.6L6-58L11-54.6") + v.cor(crack("M-6-54L-2-48L-6-40"))) +
      g("k-ar", p("M26-23L43-18L47 6L30 8Z", S) + q("M37-20L43-18L47 6L40 7Z", D) + p("M29 5L47 1L58 9L60 23L47 33L30 27Z", S) + q("M47 1L58 9L60 23L47 33L42 30L51 20Z", D) + l("M33 14L41 15M33 21L41 22", D, 2) + rune("M36 9L42 15L36 22") + v.cor(crack("M33 9L41 15L37 25")));
  }); } };

  /* ---- Giant Spider: walks to the right, near legs k-s*, far legs k-f* ---- */
  UNITART.gspider = { n: "Giant Spider", gu: 1, own: "saddle cloth", mk: function (col) { return mode(col, function (v) {
    var B = v.c ? "#4a3d63" : "#7b5a47", D = v.c ? "#2e2544" : "#523a2e", H = v.c ? "#6a5b88" : "#a37d62", X = v.c ? "#8a55c8" : "#e08a3c";
    var leg = function (d, f, w) { return limb(d, f, w) + ""; };
    var far = [["k-f1", "M19 5L42-20L60 38"], ["k-f2", "M14 5L30-20L40 38"], ["k-f3", "M6 5L-2-20L-10 38"], ["k-f4", "M2 5L-20-30L-38 38"]], near = [["k-s1", "M14 9L33-17L50 41"], ["k-s2", "M9 11L20-10L25 41"], ["k-s3", "M2 11L-9-8L-21 41"], ["k-s4", "M-3 9L-27-20L-53 41"]];
    return far.map(function (f) { return g(f[0], leg(f[1], D, 3.4)); }).join("") +
      g("k-ab", g("a-br", BA.p("M-55-12C-54-36-20-40-8-20C-2-8-6 8-20 14C-38 20-56 8-55-12Z", B, o, W) + q("M-15-27C-6-20-2-8-7 2C-10 10-18 14-26 15C-14 4-9-10-15-27Z", D) + q("M-49-14C-47-26-37-31-29-31C-39-26-43-20-44-11Z", H) + BA.p("M-41-14L-33-20L-26-13L-19-19L-14-12L-20-5L-27-10L-34-4Z", X, o, 1.6) + BA.p("M-35 5L-29 0L-23 5L-29 9Z", X, o, 1.6) + l("M-54-5L-60-3M-51 4L-57 8", o, 2.4)) +
        v.own(p("M-47-25C-38-37-18-36-9-22L-4-5L-11 2L-17-3L-24 4L-31-1L-38 5L-45-3L-53-3C-54-12-52-19-47-25Z", v.k) + sh("M-17-32C-14-30-11-26-9-22L-4-5L-11 2L-15-1C-11-12-12-24-17-32Z") + l("M-51-6L-45-7L-38 .6L-31-5L-24 0L-17-7L-11-2L-6-7", GO, 2.2) + BA.p("M-31-29L-25-21L-31-13L-37-21Z", "#f5ead0", o, 1.6)) + v.cor(crack("M-46 2L-38 5L-33 13") + crack("M-20-32L-14-24L-19-18"))) +
      near.map(function (f) { return g(f[0], leg(f[1], B, 4.2)); }).join("") +
      g("k-head", e(8, 6, 17, 12.5, B, o, W) + q("M12-5C22-2 27 6 22 13C17 18 8 19 2 18C14 13 17 4 12-5Z", D) + g("k-fa", p("M33 14C39 18 39 25 34 30C35 24 31 22 28 18Z", "#f0e6cc", 1.8) + p("M24 16C28 21 27 27 22 31C23 25 20 23 18 20Z", "#f0e6cc", 1.8)) +
        c(28, 7, 12, B, o, W) + q("M33-3C39 1 41 8 38 13C35 18 29 19 25 19C33 14 36 6 33-3Z", D) + g("a-eye", glow(26, 5, 3, v) + glow(35, 4, 2.6, v) + glow(21, -1, 1.7, v) + glow(30, -2.4, 1.7, v)) + v.cor(crack("M2-4L7 3L3 10")));
  }); } };

  /* ---- Slime: see-through, with the remains of its last meals ---- */
  UNITART.gslime = { n: "Slime", gu: 1, own: "a flag stuck in it", mk: function (col) { return mode(col, function (v) {
    var B = v.c ? "#6d49a8" : "#7fcf57", D = v.c ? "#3f2870" : "#3f8c3a", H = v.c ? "#b48be8" : "#d3f5a6", bone = "#efe8d4";
    var body = "M-42 42C-50 24-42-8-22-22C-6-34 18-33 31-18C44-2 50 24 43 42Z";
    return v.own(g("k-flag", limb("M-13-18L-20-65", "#a4703f", 3) + g("a-sw", p("M-20-64C-30-68-38-58-50-61L-46-51L-50-41C-38-40-30-48-17-45Z", v.k) + sh("M-18.6-54C-30-56-38-48-48-50L-50-41C-38-40-30-48-17-45Z")))) +
      g("k-blob", g("a-br", BA.p(body, D) +
        g("k-bits", BA.p("M-30 26L-12-10L-7-7L-25 29Z", "#c3ccd6", o, 1.6) + l("M-33 20L-21 26", o, 5.4) + l("M-33 20L-21 26", GO, 2.6) + BA.p("M-8 20C-10 8 10 8 9 20C9 24 6 24 6 28H-4C-4 24-8 24-8 20Z", bone, o, 1.8) + c(-2.6, 19, 2.5, o) + c(4, 19, 2.5, o) + l("M20 32L33 26", o, 6.4) + l("M20 32L33 26", bone, 3.2)) +
        q(body, B, 0.62) + l(body, o, W) + q("M20-25C36-14 46 14 41 40H26C38 18 34-8 20-25Z", D, 0.5) + q("M-34 8C-32-8-22-18-10-22C-20-12-26-4-27 10C-28 15-34 15-34 8Z", H, 0.85) + c(-27, 20, 3, H) + c(-6, -23, 2.4, H) + c(-16, 34, 3.4, "none", H, 1.8) + c(29, 8, 2.8, "none", H, 1.6) + v.cor(crack("M-24-6L-15 0L-19 9L-10 14") + crack("M32 12L25 20L31 30"))) +
        g("a-eye", c(6, -8, 7.4, "#fbfff0", o, 2) + c(24, -7, 6.6, "#fbfff0", o, 2) + c(8.6, -7, 3.6, v.c ? "#7a1fd0" : o) + c(26, -6, 3.3, v.c ? "#7a1fd0" : o) + c(7.6, -8.6, 1.2, "#fff") + c(25, -7.4, 1.1, "#fff")) + l("M-1-18L11-15M31-15L20-14.4", o, 2.8) +
        g("k-mouth", BA.p("M4 5C11 8 21 8 29 4C29 15 6 17 4 5Z", "#1f3317", o, 2) + BA.p("M8 6.6L11 11L14 7.4ZM19 7.2L22 11L25 6Z", "#fbfff0"))) +
      g("k-drip", BA.p("M-42 42C-52 43-54 37-46 36ZM43 42C53 43 55 37 47 36Z", B, o, 1.8));
  }); } };

  /* ---- Ghost ---- */
  UNITART.gghost = { n: "Ghost", gu: 1, own: "scarf", mk: function (col) { return mode(col, function (v) {
    var B = v.c ? "#8a78b4" : "#e3eef5", D = v.c ? "#574783" : "#a3bbd0", ST = v.c ? "#4a4458" : "#7d858e";
    return g("k-al", p("M-15-14C-28-14-38-6-42 6C-44 9-41 12-38 9L-38 15C-36 18-33 16-33 12L-30 15C-27 16-26 12-28 8C-26 2-20 0-13-1Z", D) + g("k-chain", c(-37, 7, 5.6, "none", o, 5) + c(-37, 7, 5.6, "none", ST, 2.4) + [[-39, 17], [-37, 25], [-40, 33]].map(function (a) { return e(a[0], a[1], 3, 4.6, "none", o, 4) + e(a[0], a[1], 3, 4.6, "none", ST, 1.8); }).join(""))) +
      g("k-tail", g("a-br", '<g opacity=".93">' + p("M-17-34C-10-54 17-54 22-34C28-16 25 2 28 18C23 14 20 24 14 19C11 28 4 22 0 29C-8 24-14 36-28 34C-20 28-24 8-22-8C-21-18-20-26-17-34Z", B) + "</g>" + q("M12-48C22-42 22-32 24-20C26-4 24 6 26 15C22 13 19 21 14 18C16 0 18-30 12-48Z", D, 0.8) + l("M-14 6C-13 14-14 20-17 26M-2 8C-1 14-2 20-4 24M10 8V16", D, 2.2) + v.cor(crack("M-15-20L-8-12L-13-3L-6 5")))) +
      g("k-face", g("a-eye", e(-1, -31, 5.6, 7.4, "#1d2436") + e(14, -31, 5, 7, "#1d2436") + glow(.4, -30, 2, v) + glow(15, -30, 1.9, v)) + l("M-9-42L2-39M22-41L13-39", o, 2.4)) + g("k-mouth", BA.e(8, -15, 5.4, 6.4, "#1d2436", o, 1.6)) +
      v.own(g("k-scarf", g("a-sw", p("M-17-7C-32-13-40 0-56-7C-54 0-56 4-51 8C-40 12-30 6-15 2Z", v.k) + sh("M-16-2C-30-6-40 6-54 1L-51 8C-40 12-30 6-15 2Z")) + p("M-23-11C-10-1 14-1 25-10L26-1C14 8-11 8-23-1Z", v.k) + l("M-20-5C-8 4 13 4 23-4", "#f5ead0", 1.6))) +
      g("k-ar", p("M18-14C32-16 42-10 48 0C51 2 49 6 45 4L47 10C46 13 42 12 41 8L39 12C36 13 34 10 35 6C31 2 24 1 17 0Z", B) + q("M30-4C34-2 38 2 40 7L39 11C36 12 35 9 35.6 6C31 2 24 1 18 0L18-3Z", D, 0.8) + g("k-ch2", c(39, 0, 5.4, "none", o, 5) + c(39, 0, 5.4, "none", ST, 2.4)));
  }); } };
})();

/* ----- attacks. S.z = size of the attacker, S.zd = size of the target; over = it goes right through or over the target ----- */
ATK.gskel = {
  n: "rattles up and brings its sword down", hit: 1.12,
  at: function (t) {
    var run = t > 0.2 && t < 0.85 ? 1 : t > 1.6 && t < 2.3 ? -1 : 0, s = Math.sin(t * 21) * run, r = Math.sin(t * 46) * run;
    return {
      x: akf(t, [0.2, 0, 0.85, 104, 1, 100, 1.12, 120, 1.6, 116, 2.3, 0]), y: -Math.abs(s) * 5, r: akf(t, [0.2, 0, 0.4, 6, 0.85, 2, 1, -11, 1.12, 13, 1.6, 4, 1.9, 0]),
      k: { "k-ll": [s * 32, -7, 20], "k-lr": [-s * 32, 8, 20], "k-head": [r * 4, 2, -16, 0, -Math.abs(r)], "k-jaw": [abump(t, 0.75, 0.95, 1.15, 1.5) * 16 + Math.abs(r) * 8, -5, -19], "k-body": [r * 1.6, 0, 20], "k-arm": [akf(t, [0.6, 0, 1, -64, 1.12, 48, 1.55, 44, 2, 0]), 18, -9], "k-sword": [akf(t, [0.6, 0, 1, -34, 1.12, 44, 1.55, 40, 2, 0]), 29, 6], "k-shield": [0, 0, 0, akf(t, [0.6, 0, 1, 7, 1.12, -6, 1.8, 0]), r * 2], "k-cape": [16 * Math.abs(run) + 6 * s, -2, -14] },
    };
  },
  fx: function (c, t, S) {
    apuff(c, t, 0.35, ARA + 10, ARG, 5, 14 * S.z, "#cdbfa4", 0.5);
    apuff(c, t, 0.62, ARA + 55, ARG, 5, 14 * S.z, "#cdbfa4", 0.5);
    KIT.slash(c, t, 1.05, S.x - 6, S.y - 2, "#fff", 1.15, 92 * S.z, 0.32);
    KIT.spark(c, t, 1.12, S.x - 4, S.y, Math.round(8 * S.z));
    if (S.z > 1.1 && !S.miss) KIT.ring(c, t, 1.12, S.x, ARG, 40 * S.z, "#cdbfa4", 0.45, 3);
  },
};
ATK.ggolem = {
  n: "stomps up and hammers down with both fists", hit: 1.3,
  at: function (t) {
    var run = t > 0.1 && t < 0.85 ? 1 : t > 1.85 && t < 2.65 ? -1 : 0, s = Math.sin(t * 13) * run, a = akf(t, [0.7, 0, 1.12, 1, 1.18, 1.04, 1.3, -0.36, 1.75, -0.3, 2.2, 0]);
    return {
      x: akf(t, [0.1, 0, 0.85, 98, 1.12, 94, 1.3, 116, 1.85, 112, 2.65, 0]), y: -Math.abs(s) * 6, r: s * 4 + akf(t, [0.8, 0, 1.14, -10, 1.3, 11, 1.75, 7, 2.1, 0]),
      k: { "k-ll": [s * 20, -14, 18], "k-lr": [-s * 20, 16, 18], "k-ar": [-150 * a + s * 14, 34, -16, -4 * Math.max(0, a), -6 * Math.max(0, a)], "k-al": [-205 * Math.max(0, a) + 30 * Math.min(0, a) - s * 14, -32, -16, 14 * Math.max(0, a), -8 * Math.max(0, a)], "k-head": [akf(t, [0.8, 0, 1.14, -9, 1.3, 9, 1.9, 0]), 5, -34] },
    };
  },
  fx: function (c, t, S) {
    var Z = S.z, X = S.miss ? S.x : ART;
    apuff(c, t, 0.36, ARA + 22, ARG, 6, 17 * Z, "#cdbfa4", 0.45);
    apuff(c, t, 0.62, ARA + 60, ARG, 6, 17 * Z, "#cdbfa4", 0.45);
    KIT.flash(c, t, 1.3, S.x, S.y, 46 * Z, "#ffe9c8", 0.24);
    KIT.burst(c, t, 1.3, S.x, S.miss ? S.y : ARG - 6, ["#c2c3b8", "#8d8e84", "#6a6b62"], Math.round(15 * Z), 60 * Z, 0.6, 4.6);
    KIT.ring(c, t, 1.3, X, ARG, 56 * Z, "#d9cdb2", 0.5, 4);
    if (Z > 1.1) KIT.ring(c, t, 1.38, X, ARG, 76 * Z, "#d9cdb2", 0.55, 3);
    var u = KIT.seg(t, 1.3, 2.2);
    if (u > 0 && u < 1 && !S.miss) {
      c.globalAlpha = 1 - u;
      for (var i = 0; i < 6; i++) {
        var a = 0.1 + i * 0.58, L = 42 * Z * Math.min(1, u * 6);
        KIT.trail(c, [[ART, ARG], [ART + Math.cos(a) * L * 0.5 + (i % 2 ? 5 : -5), ARG + Math.sin(a) * L * 0.18], [ART + Math.cos(a) * L, ARG + Math.sin(a) * L * 0.34]], "#1d1512", 2.6);
      }
      c.globalAlpha = 1;
    }
  },
};
ATK.gspider = {
  n: "crouches, leaps at its target and sinks its fangs in", hit: 0.98,
  at: function (t) {
    var cr = abump(t, 0.1, 0.4, 0.46, 0.56), u = KIT.seg(t, 0.5, 0.98), w = KIT.seg(t, 1.5, 2.05), air = Math.max(Math.sin(u * 3.1416), Math.sin(w * 3.1416)), b = abump(t, 0.9, 0.98, 1.35, 1.55), j = b * Math.sin(t * 48) * 1.6, tw = Math.sin(t * 30) * cr;
    return {
      x: 134 * u - 134 * KIT.ez(w) + j, y: 7 * cr - 62 * Math.sin(u * 3.1416) - 44 * Math.sin(w * 3.1416) - 22 * b, r: -24 * Math.sin(Math.min(1, u * 1.6) * 3.1416) * (u < 1 ? 1 : 0) + 19 * b,
      k: { "k-s1": [-38 * air - 34 * b + tw * 4, 14, 9], "k-f1": [-34 * air - 30 * b, 19, 5], "k-s2": [-22 * air - 14 * b, 9, 11], "k-f2": [-22 * air - 12 * b, 14, 5], "k-s3": [22 * air + tw * 3, 2, 11], "k-f3": [22 * air, 6, 5], "k-s4": [30 * air + 8 * b, -3, 9], "k-f4": [28 * air + 8 * b, 2, 5], "k-fa": [-30 * abump(t, 0.6, 0.85, 0.92, 1.02) + 12 * b, 27, 16], "k-ab": [-9 * cr + 6 * air, 0, 5] },
    };
  },
  fx: function (c, t, S) {
    apuff(c, t, 0.5, ARA - 8, ARG, 6, 20 * S.z, "#cdbfa4", 0.5);
    KIT.slash(c, t, 0.95, S.x - 10, S.y - 8, "#fff", 1.2, 44 * S.z, 0.25);
    KIT.slash(c, t, 1.0, S.x + 4, S.y - 6, "#fff", 1.2, 44 * S.z, 0.25);
    KIT.burst(c, t, 0.98, S.x, S.y - 4, ["#a6e04a", "#d8f58a", "#5f9a2a"], Math.round(13 * S.z), 48 * S.z, 0.6, 4);
    /* venom drips */
    if (!S.miss) for (var i = 0; i < 7; i++) {
      var u = (t - 1.05 - i * 0.07) / 0.5;
      if (u <= 0 || u >= 1) continue;
      c.globalAlpha = 1 - u * 0.6;
      c.fillStyle = "#a6e04a";
      c.beginPath();
      c.arc(S.x + (KIT.rnd(i) - 0.5) * 34, S.y + u * u * (ARG - S.y), 3.2, 0, 6.283);
      c.fill();
    }
    c.globalAlpha = 1;
    apuff(c, t, 2.03, ARA, ARG, 6, 20 * S.z, "#cdbfa4", 0.5);
  },
};
ATK.gslime = {
  n: "leaps, swallows its target whole and spits it out again", hit: 1.2, over: 1,
  at: function (t) {
    var cr = abump(t, 0.1, 0.42, 0.48, 0.58), u = KIT.seg(t, 0.52, 0.95), w = KIT.seg(t, 1.75, 2.25), up = Math.sin(u * 3.1416) + Math.sin(w * 3.1416), inn = abump(t, 0.88, 0.98, 1.62, 1.78), j = Math.sin(t * 27) * inn * akf(t, [0.95, 1, 1.65, 0.4]), bk = abump(t, 1.62, 1.72, 1.74, 1.85), ld = abump(t, 2.2, 2.27, 2.3, 2.5);
    return {
      x: 202 * u - 202 * KIT.ez(w), y: -52 * up, r: 10 * Math.sin(u * 6.283) * (u < 1 ? 1 : 0), o: 1 - 0.3 * inn, sx: 1 + 0.2 * cr - 0.13 * up + inn * 0.2 + 0.09 * j + 0.2 * bk + 0.2 * ld, sy: 1 - 0.28 * cr + 0.2 * up + inn * 0.24 - 0.09 * j - 0.3 * bk - 0.24 * ld,
      k: { "k-mouth": [0, 16, 6, 0, 0, 1 + 1.5 * abump(t, 0.5, 0.75, 0.9, 1.02) + 0.4 * bk], "k-flag": [14 * Math.sin(t * 24) * Math.max(inn, up), -13, -18], "k-bits": [j * 8, 0, 20] },
    };
  },
  fx: function (c, t, S) {
    var col = S.col, i, Z = S.z;
    KIT.burst(c, t, 0.93, S.x, ARG - 8, col, Math.round(12 * Z), 54 * Z, 0.55, 4.4);
    if (!S.miss) [1.2, 1.42].forEach(function (h) { KIT.ring(c, t, h, S.x, S.y, 52 * Z, col[1], 0.35, 4); });
    /* bubbles while the target is inside */
    if (!S.miss) for (i = 0; i < 10; i++) {
      var u = (t - 1 - i * 0.06) / 0.4;
      if (u <= 0 || u >= 1) continue;
      c.globalAlpha = 0.9 * Math.sin(u * 3.14);
      c.strokeStyle = "#f4ffe0";
      c.lineWidth = 1.8;
      c.beginPath();
      c.arc(S.x + (KIT.rnd(i) - 0.5) * 56 * Z, ARG - 12 - u * 50 * Z, 2.4 + KIT.rnd(i + 5) * 3, 0, 6.283);
      c.stroke();
    }
    c.globalAlpha = 1;
    KIT.burst(c, t, 1.74, S.x, S.y, col, 12, 50 * Z, 0.5, 4);
    KIT.burst(c, t, 2.24, ARA, ARG - 4, col, 7, 34 * Z, 0.45, 3.4);
  },
};
ATK.gghost = {
  n: "wails and rushes right through its target", hit: 0.98, over: 1,
  at: function (t) {
    var w = abump(t, 0.1, 0.38, 0.55, 0.75), u = KIT.seg(t, 0.62, 1.22), out = t > 1.4, f = Math.sin(t * 7) * 2;
    return {
      x: out ? 0 : akf(t, [0.2, 0, 0.55, -14, 0.62, -14]) + 262 * Math.pow(u, 1.25), y: -8 * abump(t, 0.1, 0.4, 2.4, 2.8) + f * abump(t, 0, 0.3, 2.3, 2.7), r: out ? 0 : 20 * abump(t, 0.55, 0.72, 1.2, 1.3), sx: 1 + 0.18 * abump(t, 0.6, 0.8, 1.1, 1.3),
      o: out ? akf(t, [1.75, 0, 2.25, 1]) : akf(t, [0.62, 1, 0.8, 0.8, 1.12, 0.75, 1.36, 0]),
      k: { "k-mouth": [0, 8, -15, 0, 0, 1 + 1 * Math.max(w, abump(t, 0.6, 0.7, 1.2, 1.3))], "k-ar": [-46 * w - 26 * abump(t, 0.6, 0.8, 1.2, 1.3), 18, -8], "k-al": [64 * w - 20 * abump(t, 0.6, 0.8, 1.2, 1.3), -14, -8], "k-chain": [Math.sin(t * 16) * 14 * w, -37, 7], "k-scarf": [6 * Math.sin(t * 14), 0, -6] },
    };
  },
  fx: function (c, t, S) {
    var Z = S.z, i, u, P = this.at(t), col = S.col, x = ARA + P.x, y = ARG - 48 * Z;
    /* the wail */
    for (i = 0; i < 3; i++) {
      u = (t - 0.22 - i * 0.11) / 0.4;
      if (u <= 0 || u >= 1) continue;
      c.globalAlpha = 0.8 * (1 - u);
      c.strokeStyle = col[1];
      c.lineWidth = 3 * (1 - u) + 1;
      c.beginPath();
      c.arc(ARA + 8 * Z, ARG - 58 * Z, (12 + 46 * u) * Z, -0.75, 0.75);
      c.stroke();
    }
    /* streaks it pulls behind it */
    var s = abump(t, 0.62, 0.78, 1.15, 1.38);
    if (s > 0) for (i = 0; i < 6; i++) {
      c.globalAlpha = 0.6 * s;
      KIT.trail(c, [[x - 18, y + (i - 2.5) * 13 * Z], [x - 50 - KIT.rnd(i) * 26, y + (i - 2.5) * 14 * Z + Math.sin(t * 20 + i) * 4], [x - 84 - KIT.rnd(i + 4) * 40, y + (i - 2.5) * 12 * Z]], i % 2 ? "#fff" : col[1], 3);
    }
    c.globalAlpha = 1;
    KIT.flash(c, t, 0.98, S.x, S.y, 50 * Z, col[1], 0.4);
    KIT.burst(c, t, 0.98, S.x, S.y, col, Math.round(12 * Z), 52 * Z, 0.65, 3.6);
    if (!S.miss) KIT.ring(c, t, 0.98, S.x, ARG, 46 * Z, col[1], 0.55, 3);
    if (t > 1.7) apuff(c, t, 1.75, ARA, ARG - 40 * Z, 9, 30 * Z, col[1], 0.6);
  },
};
/* ----- on a miss; away = it isn't there any more, so a beam hits the ground ----- */
DEFN.gskel = { n: "hides behind its shield, bones rattling", at: function (u, t) { return { x: -5 * u, r: -4 * u, k: { "k-shield": [0, 0, 0, 44 * u, -4 * u + Math.sin(t * 50) * 1.4 * u, 1 + 0.2 * u], "k-head": [0, 0, 0, -3 * u, 5 * u], "k-jaw": [Math.abs(Math.sin(t * 40)) * 14 * u, -5, -19] } }; } };
DEFN.ggolem = { n: "crosses its arms and doesn't even feel it", at: function (u) { return { r: 3 * u, k: { "k-ar": [-72 * u, 34, -16, -10 * u, 2 * u], "k-al": [-118 * u, -32, -16, 26 * u, 0], "k-head": [0, 0, 0, 0, 5 * u] } }; }, fx: function (c, u, t, h) { KIT.burst(c, t, h, ART - 36, ARG - 44, ["#c2c3b8", "#8d8e84"], 8, 34, 0.45, 3); } };
DEFN.gspider = {
  n: "shoots up on a thread", away: 1,
  at: function (u) { return { x: -34 * u, y: -74 * u, k: { "k-s1": [-26 * u, 14, 9], "k-f1": [-26 * u, 19, 5], "k-s2": [-24 * u, 9, 11], "k-s3": [24 * u, 2, 11], "k-s4": [24 * u, -3, 9], "k-f4": [24 * u, 2, 5] } }; },
  fx: function (c, u) { if (u > 0.02) { c.globalAlpha = Math.min(1, u * 3); KIT.trail(c, [[ART + 10 + 34 * u, 0], [ART + 14 + 34 * u, ARG - 50 - 74 * u]], "#f2f6fa", 1.8); c.globalAlpha = 1; } },
};
DEFN.gslime = { n: "melts flat and lets it pass over", away: 1, at: function (u) { return { sx: 1 + 0.42 * u, sy: 1 - 0.66 * u, k: { "k-flag": [40 * u, -13, -18] } }; } };
DEFN.gghost = { n: "turns to mist and lets it pass through", away: 1, at: function (u, t) { return { o: 1 - 0.8 * u, x: Math.sin(t * 9) * 5 * u, k: { "k-mouth": [0, 8, -15, 0, 0, 1 - 0.5 * u] } }; }, fx: function (c, u, t, h, z, col) { apuff(c, t, h - 0.2, ART, ARG - 44, 9, 34, col[1], 0.7); } };
/* ----- how each one falls: about a second. z = its size, col = colours of its effects ----- */
DIE.gskel = {
  n: "falls apart into a heap of bones",
  at: function (v) {
    var o = afade(v, 0.9, 1.2), f = function (a, b) { var u = KIT.seg(v, a, b); return u * u; }, a = f(0.02, 0.36), b = f(0.08, 0.4), h = f(0.1, 0.46), hb = atoss(v, 0.1, 0.36, 5), roll = KIT.seg(v, 0.44, 0.9);
    return { k: {
      "k-ll": [-78 * a, -7, 40, -6 * a, 0, 1, 1, o], "k-lr": [80 * a, 8, 40, 6 * a, 0, 1, 1, o], "k-body": [-14 * b, 0, 20, 0, 23 * b, 1, 1, o], "k-head": [-30 * h - 150 * roll, 2, -32, -8 * h - 26 * roll, 58 * h + hb - 9 * abump(v, 0.46, 0.56, 0.58, 0.7), 1, 1, o], "k-jaw": [26 * h, -5, -19],
      "k-arm": [74 * b, 18, -9, 10 * b, 42 * b, 1, 1, o], "k-sword": [30 * b, 29, 6], "k-shield": [-66 * b, -26, 7, -10 * b, 27 * b, 1, 1, o], "k-cape": [-10 * b, 0, 36, 0, 2 * b, 1, 1, o * (1 - 0.3 * b)],
    } };
  },
  fx: function (c, v, z) {
    KIT.burst(c, v, 0.04, ART, ARG - 40 * z, ["#ece5d2", "#b9ad92"], 10, 42 * z, 0.5, 3.4);
    apuff(c, v, 0.34, ART, ARG, 9, 30 * z, "#cdbfa4", 0.55);
  },
};
DIE.ggolem = {
  n: "cracks open and crumbles into rubble",
  at: function (v) {
    var o = afade(v, 0.95, 1.25), f = function (a, b) { var u = KIT.seg(v, a, b); return u * u; }, sh = Math.sin(v * 70) * 2 * abump(v, 0, 0.04, 0.2, 0.3), a = f(0.2, 0.52), b = f(0.28, 0.6), d = f(0.32, 0.66);
    return { x: sh, k: {
      "k-al": [-50 * a, -40, 16, -8 * a, 16 * a, 1, 1, o], "k-ar": [44 * a, 46, 16, 8 * a, 14 * a, 1, 1, o], "k-head": [120 * d, 6, -46, 22 * d, 68 * d - 9 * abump(v, 0.66, 0.73, 0.75, 0.86), 1, 1, o],
      "k-body": [13 * b, 0, 20, -3 * b, 20 * b, 1, 1, o], "k-ll": [-34 * b, -16, 40, -8 * b, 0, 1, 1, o], "k-lr": [36 * b, 17, 40, 8 * b, 0, 1, 1, o],
    } };
  },
  fx: function (c, v, z) {
    /* light out of the cracks, then stones and dust */
    var g = abump(v, 0, 0.08, 0.2, 0.34), i;
    if (g > 0) for (i = 0; i < 5; i++) { var a = -2.6 + i * 0.55; c.globalAlpha = g; KIT.trail(c, [[ART + Math.cos(a) * 8, ARG - 42 * z + Math.sin(a) * 8], [ART + Math.cos(a) * 40 * z * g, ARG - 42 * z + Math.sin(a) * 40 * z * g]], "#ffe9b0", 3.4); }
    c.globalAlpha = 1;
    if (v > 0.28 && v < 1.05) for (i = 0; i < 9; i++) {
      var w = v - 0.28, b = -2.9 + i * 0.34, d = (46 + KIT.rnd(i) * 50) * w * z, sx = (KIT.rnd(i + 11) - 0.5) * 52 * z, y = Math.min(ARG - 2 - (i % 3) * 3, ARG - (24 + KIT.rnd(i + 17) * 46) * z + Math.sin(b) * d + w * w * 260);
      c.globalAlpha = 1 - KIT.seg(v, 0.8, 1.05);
      astone(c, ART + sx + Math.cos(b) * d * 0.8, y, (3 + KIT.rnd(i + 3) * 4) * z, w * 9 + i);
    }
    c.globalAlpha = 1;
    apuff(c, v, 0.5, ART, ARG, 13, 46 * z, "#c4bda8", 0.65);
    KIT.ring(c, v, 0.55, ART, ARG, 66 * z, "#d9cdb2", 0.45, 4);
  },
};
DIE.gspider = {
  n: "tips onto its back and curls up its legs",
  at: function (v) {
    var u = KIT.ez(KIT.seg(v, 0.02, 0.42)), k = KIT.ez(KIT.seg(v, 0.4, 0.72)), t = Math.sin(v * 46) * 5 * abump(v, 0.32, 0.42, 0.6, 0.78);
    return { r: -180 * u, y: -56 * u - 26 * Math.sin(u * 3.1416) - 5 * abump(v, 0.42, 0.48, 0.5, 0.58), x: -6 * u, o: afade(v, 0.88, 1.15), k: { "k-s1": [34 * k + t, 14, 9], "k-f1": [42 * k - t, 19, 5], "k-s2": [20 * k - t, 9, 11], "k-f2": [24 * k + t, 14, 5], "k-s3": [-20 * k + t, 2, 11], "k-f3": [-16 * k - t, 6, 5], "k-s4": [-40 * k - t, -3, 9], "k-f4": [-36 * k + t, 2, 5] } };
  },
  fx: function (c, v, z) {
    KIT.burst(c, v, 0.03, ART, ARG - 34 * z, ["#a6e04a", "#5f9a2a"], 10, 40 * z, 0.5, 3.6);
    apuff(c, v, 0.4, ART, ARG, 8, 30 * z, "#cdbfa4", 0.5);
  },
};
DIE.gslime = {
  n: "swells up, bursts and leaves only its last meals",
  at: function (v) {
    var s = KIT.seg(v, 0, 0.2), b = v > 0.2, d = KIT.seg(v, 0.2, 0.42), o = afade(v, 0.85, 1.15), f = d * d;
    return { sx: b ? 1 + 0.35 * d : 1 + 0.26 * s + 0.05 * Math.sin(v * 60) * s, sy: b ? 1.2 - 1.03 * d : 1 + 0.2 * s, o: o * (b ? 0.95 : 1), k: { "k-flag": [-96 * f, -13, -18, -12 * f, 0], "k-mouth": [0, 16, 6, 0, 0, 1 + 0.7 * s] } };
  },
  fx: function (c, v, z, col) {
    KIT.burst(c, v, 0.2, ART, ARG - 34 * z, col, 22, 84 * z, 0.7, 6);
    KIT.flash(c, v, 0.2, ART, ARG - 34 * z, 54 * z, col[1], 0.22);
    var w = v - 0.2, i, a = 1 - KIT.seg(v, 0.9, 1.15);
    if (w <= 0) return;
    /* a skull and two bones fly out and land */
    for (i = 0; i < 3; i++) {
      var x = ART + [-46, 14, 52][i] * Math.min(1, w * 2.2) * z, y = Math.min(ARG - 5, ARG - 30 * z - 170 * w + 520 * w * w);
      c.save(); c.translate(x, y); c.rotate(y < ARG - 5 ? w * 11 : [0.3, 0, -0.4][i]); c.globalAlpha = a; c.lineWidth = 1.8; c.strokeStyle = BA.o; c.fillStyle = "#efe8d4"; c.beginPath();
      if (i === 1) { c.arc(0, -2, 7, 0, 6.283); c.fill(); c.stroke(); c.fillStyle = BA.o; c.beginPath(); c.arc(-2.6, -2, 1.9, 0, 6.283); c.arc(2.8, -2, 1.9, 0, 6.283); c.fill(); }
      else { KIT.trail(c, [[-8, 0], [8, 0]], BA.o, 6.4); KIT.trail(c, [[-8, 0], [8, 0]], "#efe8d4", 3.2); }
      c.restore();
    }
    c.globalAlpha = 1;
  },
};
DIE.gghost = {
  n: "is torn to wisps, and its chains drop to the ground",
  at: function (v) {
    var u = KIT.seg(v, 0.04, 0.75), o = afade(v, 0.12, 0.7), f = KIT.seg(v, 0.12, 0.5), d = f * f, q = afade(v, 0.85, 1.15);
    return { k: { "k-tail": [16 * Math.sin(v * 16) * (1 - u), 0, 0, 0, -34 * u, 1 + 0.35 * u, 1 - 0.6 * u, o], "k-face": [0, 0, 0, 0, -34 * u, 1 + 0.2 * u, 1, o], "k-mouth": [0, 8, -15, 0, -30 * u, 1 + 1.2 * u, 1, o], "k-ar": [-90 * u, 18, -8, 12 * u, -18 * u, 1, 1, o], "k-chain": [40 * d, -37, 7, 0, 22 * d, 1, 1, 1], "k-ch2": [0, 39, 0, 0, 0, 1, 1, 1], "k-scarf": [-14 * d, 0, 0, -4 * d, 37 * d, 1, 1, 1] }, o: v < 0.5 ? 1 : q };
  },
  fx: function (c, v, z, col) {
    for (var i = 0; i < 12; i++) {
      var u = (v - 0.05 - KIT.rnd(i) * 0.3) / 0.7;
      if (u <= 0 || u >= 1) continue;
      var x = ART + (KIT.rnd(i + 20) - 0.5) * 60 * z, y = ARG - 24 * z - KIT.rnd(i + 40) * 56 * z - u * 46;
      c.globalAlpha = 0.85 * (1 - u);
      KIT.trail(c, [[x, y], [x + Math.sin(u * 7 + i) * 9, y - 13], [x + Math.sin(u * 7 + i + 1.4) * 9, y - 25]], i % 3 ? col[1] : "#fff", 5 * (1 - u) + 1);
    }
    c.globalAlpha = 1;
  },
};
/* ----- moves over the map ----- */
MOVE.gskel = {
  n: "marches off with rattling bones",
  at: function (m) {
    var s = Math.sin(m.t * 25) * m.g, r = Math.sin(m.t * 57) * m.g;
    return { y: -Math.abs(s) * 6, r: 6 * m.g - 5 * m.b, k: { "k-ll": [s * 38, -7, 20], "k-lr": [-s * 38, 8, 20], "k-head": [r * 5 + 8 * m.b, 2, -16, 0, -Math.abs(r) * 2], "k-jaw": [Math.abs(r) * 14 + 16 * m.b, -5, -19], "k-body": [r * 2, 0, 20], "k-arm": [14 * m.g + 10 * s, 18, -9], "k-shield": [0, 0, 0, s * 3, -Math.abs(s) * 3], "k-cape": [16 * m.g + 6 * s, -2, -14] } };
  },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.125, 0.42, function (u, i) { mvPuff(c, u, i % 2 ? 8 : -8, 0, 7, DUST, 0.55); });
    mvStop(c, m, 6, 20, DUST);
  },
};
MOVE.ggolem = {
  n: "trudges along, and every step shakes the ground",
  at: function (m) {
    var a = Math.sin(m.t * 15) * m.g;
    return { y: -Math.abs(a) * 7 + 2 * m.o, r: 8 * a + 4 * m.g, sy: 1 - 0.05 * m.b, k: { "k-ll": [a * 32, -14, 18], "k-lr": [-a * 32, 16, 18], "k-ar": [-a * 26, 34, -16], "k-al": [a * 26, -32, -16], "k-head": [-6 * a + 6 * m.b, 5, -34] } };
  },
  fx: function (c, m, at) {
    mvTrail(c, m, at, 0.21, 0.5, function (u, i) {
      var x = i % 2 ? 15 : -15, j;
      c.globalAlpha = 0.65 * (1 - u);
      c.strokeStyle = DUST;
      c.lineWidth = 4 * (1 - u) + 1;
      c.beginPath();
      c.ellipse(x, 1, 12 + 32 * u, 3 + 10 * u, 0, 0, 6.283);
      c.stroke();
      for (j = 0; j < 4; j++) { c.globalAlpha = 1 - u; astone(c, x + Math.cos(j * 1.7 + i) * 34 * u, Math.sin(j * 1.7 + i) * 9 * u - 34 * u * (1 - u), 3.6, u * 6 + j); }
      for (j = 0; j < 4; j++) mvPuff(c, u, x + Math.cos(j * 1.57) * 30 * Math.sqrt(u), Math.sin(j * 1.57) * 9 * u, 9, DUST, 0.6);
    });
    mvStop(c, m, 12, 42, DUST);
  },
};
MOVE.gspider = {
  n: "scuttles along on eight quick legs",
  at: function (m) {
    var a = m.t * 40, L = function (i) { return Math.sin(a + i * 2.1) * 17 * m.g; };
    return { y: 5 * m.o + 5 * m.b - 2 * Math.abs(Math.sin(a)) * m.g, r: 3 * m.g, k: { "k-s1": [L(0) - 10 * m.b, 14, 9], "k-s2": [L(1), 9, 11], "k-s3": [L(2), 2, 11], "k-s4": [L(3) + 8 * m.b, -3, 9], "k-f1": [L(1.5) - 10 * m.b, 19, 5], "k-f2": [L(2.5), 14, 5], "k-f3": [L(3.5), 6, 5], "k-f4": [L(4.5), 2, 5], "k-ab": [4 * Math.sin(a * 0.5) * m.g - 6 * m.b, 0, 5], "k-fa": [-22 * m.b, 27, 16] } };
  },
  fx: function (c, m, at) {
    /* a thread of silk stays behind for a moment, small dust under the feet */
    for (var i = 0; i < 22; i++) {
      var a = m.t - i * 0.045, b = a - 0.045;
      if (b < 0 || a > m.T + 0.02) continue;
      c.globalAlpha = 0.85 * (1 - i / 22);
      var p = at(a), q = at(b);
      KIT.trail(c, [[p[0], p[1] - 3], [q[0], q[1] - 3]], "#fff", 1.6);
    }
    mvTrail(c, m, at, 0.05, 0.34, function (u, i) { mvPuff(c, u, (i % 4) * 26 - 40, 0, 5, DUST, 0.55); });
    mvStop(c, m, 6, 26, DUST);
  },
};
MOVE.gslime = {
  n: "hops along and leaves puddles of slime",
  at: function (m) {
    var n = Math.max(1, Math.round(m.T / 0.3)), u = ((m.t / m.T) * n) % 1, on = m.t < m.T ? 1 : 0, h = Math.sin(u * 3.1416) * on, q = on * (KIT.seg(1 - u, 0.8, 1) + KIT.seg(u, 0.84, 1)) * 0.8;
    return { y: -30 * h, sx: 1 - 0.13 * h + 0.2 * q + 0.24 * m.b, sy: 1 + 0.17 * h - 0.24 * q - 0.26 * m.b, r: 7 * Math.cos(u * 3.1416) * -h, k: { "k-flag": [16 * Math.sin(m.t * 20) * m.g + 12 * m.b, -13, -18], "k-bits": [8 * Math.sin(m.t * 18) * m.g, 0, 20], "k-mouth": [0, 16, 6, 0, 0, 1 + 0.5 * h] } };
  },
  fx: function (c, m, at) {
    var n = Math.max(1, Math.round(m.T / 0.3)), col = m.col, i;
    for (i = 0; i <= n; i++) {
      var t0 = (m.T * i) / n, u = (m.t - t0) / 0.95, p;
      if (u <= 0 || u >= 1) continue;
      p = at(t0);
      c.save(); c.translate(p[0], p[1]); c.scale(m.z, m.z);
      c.globalAlpha = 0.75 * (1 - u);
      c.fillStyle = col[2];
      c.beginPath(); c.ellipse(0, 1, 34, 8, 0, 0, 6.283); c.fill();
      c.fillStyle = col[0];
      c.beginPath(); c.ellipse(-3, 0, 25, 5, 0, 0, 6.283); c.fill();
      KIT.burst(c, m.t, t0, 0, -4, col, 9, 42, 0.42, 5);
      c.restore();
    }
  },
};
MOVE.gghost = {
  n: "drifts along, half gone, and trails cold mist",
  at: function (m) {
    var a = m.t * 11;
    return { y: -8 * m.g + 4 * Math.sin(a) * m.g, r: 15 * m.g - 6 * m.b, o: 1 - 0.3 * m.g, k: { "k-ar": [-30 * m.g + 7 * Math.sin(a) + 12 * m.b, 18, -8], "k-al": [34 * m.g + 7 * Math.sin(a + 1), -14, -8], "k-chain": [30 * m.g - 16 * m.b, -37, 7], "k-tail": [5 * Math.sin(a + 2) * m.g, 0, -30], "k-scarf": [6 * Math.sin(m.t * 19) * m.g, 0, -6], "k-mouth": [0, 8, -15, 0, 0, 1 + 0.5 * m.b] } };
  },
  fx: function (c, m, at) {
    var col = m.col;
    mvTrail(c, m, at, 0.06, 0.55, function (u, i) {
      /* wisps of its robe */
      c.globalAlpha = 0.5 * (1 - u);
      c.fillStyle = i % 2 ? col[0] : col[1];
      c.beginPath();
      c.ellipse(Math.sin(i * 1.9) * 9, -30 + Math.cos(i * 2.3) * 14 - u * 8, 17 * (1 - u * 0.5), 23 * (1 - u * 0.6), 0, 0, 6.283);
      c.fill();
    });
    mvTrail(c, m, at, 0.05, 0.6, function (u, i) { mvPuff(c, u, (KIT.rnd(i) - 0.5) * 44, -3, 7, col[1], 0.45); });
    mvStop(c, m, 8, 32, col[1]);
  },
};
/* colours of the effects: main, light, dark */
function gcol(id, col) {
  return col === GCOR ? ["#a05be8", "#d9b0ff", "#4a2a80"] : id === "gslime" ? ["#7fcf57", "#d3f5a6", "#3f8c3a"] : id === "gsentry" ? ["#ffc93c", "#ffe79a", "#c2831e"] : ["#e3eef5", "#cfe4f5", "#a3bbd0"];
}
