/* ===== Four more dungeon guardians (review page only): Chest Mimic, Goblin, Dire Wolf, Vault Sentry. Needs guard-art.js and come-art.js =====
   Same rules as guard-art.js: mk(col) = neutral, corrupted or friendly with a kingdom piece; attack, block, death, move and arrival in the same tables.
   The Beast boss only calls Dire Wolves (Pack call); dungeons can roll any of the nine looks. */
GUARD.push("gmimic", "ggoblin", "gwolf", "gsentry");
(function () {
  var o = BA.o, l = BA.l, c = BA.c, e = BA.e, g = BA.g, H = GKIT, p = H.p, q = H.q, limb = H.limb, sh = H.sh, crack = H.crack, mode = H.mode, glow = H.glow, GO = "#edbf45", GD = "#a87a1f";

  /* ---- Chest Mimic: opens like a mouth that looks to the right; hinge at -33, 2 ---- */
  UNITART.gmimic = { n: "Chest Mimic", gu: 1, own: "cloth over the lid", mk: function (col) { return mode(col, function (v) {
    var B = v.c ? "#4a3d63" : "#9a6236", D = v.c ? "#2e2544" : "#6b3f22", L = v.c ? "#6a5b88" : "#bd8450", M = v.c ? "#7d7494" : GO, MD = v.c ? "#544b69" : GD, T = "#f6ecd2";
    var up = "", dn = "", i; for (i = 0; i < 6; i++) { var x = -23 + i * 8.6; up += BA.p("M" + x + "-3L" + (x + 4.4) + " " + (i % 2 ? 9 : 12) + "L" + (x + 8.8) + "-3Z", T, o, 1.5); dn += BA.p("M" + (x + 3) + " 11L" + (x + 7.4) + " " + (i % 2 ? -3 : -1) + "L" + (x + 11.6) + " 11Z", T, o, 1.5); }
    return g("k-thr", p("M-33 9L-31-22C-8-34 22-24 32 9Z", "#7a1626", 1.8) + q("M-31 9L-27-14C-8-24 14-16 24 9Z", "#4a0c18")) + g("k-ton", limb("M-22 22C-10 16 6 18 24 24", "#d8506a", 8) + l("M-18 21C-8 17 6 19 20 23", "#f08ba0", 2)) + g("k-tdn", dn) +
      g("k-lid", up + p("M-37 2V-13C-37-30-22-36 0-36C22-36 37-30 37-13V2Z", B) + q("M10-35C28-33 36-27 36-13V1H20C22-14 20-28 10-35Z", D) + q("M-34-13C-34-26-20-33-4-33C-18-28-26-22-27-10Z", L) + l("M-35-13H36", D, 2) +
        v.own(p("M-13-36.4C-6-37 6-37 13-36.4L16-8L9-13L2-6L-5-13L-14-7Z", v.k) + sh("M5-36.8L13-36.4L16-8L9-13L2-6C6-16 7-28 5-36.8Z") + l("M-14-12L-5-18L2-11L9-18L15-13", "#f5ead0", 1.8)) +
        p("M-29-33.6L-21-35.4V2H-29Z", M, 1.9) + p("M21-35.4L29-33.6V2H21Z", M, 1.9) + q("M25.6-34.4L28-33.8V1H25.6Z", MD) + p("M-37-3H37V3H-37Z", M, 1.9) + c(-25, -16, 1.5, o) + c(25, -16, 1.5, o) + v.cor(crack("M-14-30L-8-22L-13-12") + crack("M8-26L14-18L10-8"))) +
      g("k-gap", q("M-33 2.6H34V11H-33Z", "#1a0f14") + g("a-eye", g("k-e", glow(6, 6.6, 2.9, v) + glow(20, 6.6, 2.9, v)))) +
      g("k-box", g("a-br", p("M-35 10H35L33 42H-33Z", B) + q("M16 11H34L32.4 41H17Z", D) + l("M-33 21H33M-32 31H32", D, 2) + p("M-29 10H-21L-20 42H-28Z", M, 1.9) + p("M21 10H29L28 42H20Z", M, 1.9) + q("M26 11H28.4L27.4 41H25.4Z", MD) + p("M-36 8.6H36V14.6H-36Z", M, 1.9)) +
        g("k-lock", p("M-8 10H9V24C9 28-8 28-8 24Z", M, 1.9) + q("M4 11H8V24C8 26 5 26.6 3 26.8Z", MD) + c(.5, 16.6, 2.6, o) + q("M-1 17H2L3 23H-2Z", o)) + v.cor(crack("M-16 16L-12 24L-17 34") + crack("M14 20L18 29L12 37")));
  }); } };

  /* ---- Goblin: throws rocks out of the sack on its back ---- */
  UNITART.ggoblin = { n: "Goblin", gu: 1, own: "hood", mk: function (col) { return mode(col, function (v) {
    var B = v.c ? "#75689a" : "#7fb04a", D = v.c ? "#4a3d6b" : "#517a2c", LE = v.c ? "#3a3050" : "#7a5230", LD = v.c ? "#251d38" : "#523420", R = v.c ? "#6b637c" : "#a7a294", RD = v.c ? "#463f57" : "#757063";
    var rock = function (x, y, r) { return p("M" + (x - r) + " " + (y + r * .4) + "L" + (x - r * .6) + " " + (y - r * .7) + "L" + (x + r * .4) + " " + (y - r) + "L" + (x + r) + " " + (y - r * .1) + "L" + (x + r * .6) + " " + (y + r * .8) + "L" + (x - r * .4) + " " + (y + r) + "Z", R, 1.9) + q("M" + (x + r * .4) + " " + (y - r) + "L" + (x + r) + " " + (y - r * .1) + "L" + (x + r * .6) + " " + (y + r * .8) + "L" + x + " " + (y + r * .2) + "Z", RD); };
    return g("k-sack", rock(-29, -27, 7) + rock(-18, -31, 7.4) + p("M-34-24C-46-10-46 14-34 20C-22 24-10 18-10 2C-10-12-14-22-16-26C-22-22-28-22-34-24Z", v.c ? "#4c4260" : "#b08a58") + sh("M-22-23L-16-26C-14-22-10-12-10 2C-10 18-22 24-34 20C-20 14-16-4-22-23Z") + l("M-35-20C-28-17-21-18-15-22", v.c ? "#7a4bb0" : "#6b4526", 3)) +
      g("k-ll", limb("M-7 20L-10 30L-7 37", B, 6) + p("M-15 42C-16 35-7 34 2 38V42Z", LD)) + g("k-lr", limb("M8 20L12 29L9 37", B, 6) + p("M1 42C0 35 9 34 19 38V42Z", LD)) +
      g("k-al", limb("M-10-3L-17 8L-8 14", D, 5.6) + c(-7, 14, 4, D, o, 1.8)) +
      g("k-body", g("a-br", p("M-13-8C-17 4-16 16-15 24L-8 21L-3 27L3 22L9 27L16 23C16 12 16 2 12-8Z", LE) + q("M4-8H12C16 2 16 12 16 23L9 27L6 24C10 12 8 2 4-8Z", LD) + l("M-15 13H16", o, 6) + l("M-15 13H16", v.c ? "#6b5a88" : "#caa15a", 2.6) + l("M-12-8L10 12", o, 5.4) + l("M-12-8L10 12", v.c ? "#7a4bb0" : "#6b4526", 2.6)) + v.cor(crack("M-8 0L-3 6L-9 12"))) +
      g("k-head", v.own(g("a-sw", p("M-8-34C-24-34-32-24-42-28C-38-18-30-14-18-15Z", v.k) + sh("M-10-22C-20-20-30-20-40-25C-36-17-28-14-18-15Z"))) +
        g("k-ea", p("M-6-20C-20-32-34-32-43-26C-34-16-20-9-6-12Z", B) + q("M-10-19C-20-26-30-27-37-25C-29-19-19-15-9-15Z", v.c ? "#a78bd0" : "#d59a8a")) + p("M21-23C30-34 40-36 48-34C44-24 34-15 22-14Z", D) +
        g("k-jaw", p("M-6-12C0 0 18 1 23-11Z", D, 2) + BA.p("M14-8L17-15L20-9Z", "#f6ecd2", o, 1.4) + BA.p("M0-8L3-14L6-7.6Z", "#f6ecd2", o, 1.4)) +
        p("M-13-20C-14-38-2-44 9-44C20-44 28-34 26-20C25-12 18-10 8-10C-4-9-12-11-13-20Z", B) + q("M12-44C22-42 28-33 26-20C25-12 18-10 10-10C20-18 20-34 12-44Z", D) +
        g("a-eye", e(2, -26, 5.6, 5, "#241a20") + e(17, -26, 5, 4.8, "#241a20") + glow(3, -26, 2.5, v) + glow(17.6, -26, 2.4, v)) + l("M-5-34L7-30M24-34L14-30", o, 2.8) + p("M8-24C12-22 20-20 27-13C20-10 11-13 8-24Z", B, 1.9) + l("M-2-14C4-11 12-12 17-14", o, 2) +
        v.own(p("M-14-22C-17-42-4-52 10-51C22-50 29-41 27-31C18-37 0-38-6-30C-9-26-10-22-9-15C-12-16-14-18-14-22Z", v.k) + sh("M10-51C22-50 29-41 27-31C24-34 20-35 16-35.6C18-42 15-48 10-51Z") + l("M-9-17C-10-26-6-32 0-34C10-37 20-35 26-31", "#f5ead0", 1.7)) + v.cor(crack("M-6-38L0-33L-4-27"))) +
      g("k-ar", limb("M11-4L23 4L31-7", B, 5.8) + g("k-rock", rock(33, -17, 10)) + c(31, -7, 4.6, B, o, 1.8) + l("M28-10L26-14M34-9L37-13", o, 4.4) + l("M28-10L26-14M34-9L37-13", B, 2.2));
  }); } };

  /* ---- Dire Wolf: runs to the right, near legs k-l*, far legs k-f* ---- */
  UNITART.gwolf = { n: "Dire Wolf", gu: 1, own: "collar and harness cloth", mk: function (col) { return mode(col, function (v) {
    var B = v.c ? "#4d4268" : "#6f7480", D = v.c ? "#2c2342" : "#42464f", H = v.c ? "#75689a" : "#a9afb9", N = "#efe6cf";
    var leg = function (d, f, x) { return limb(d, f, 7.6) + p("M" + (x - 5) + " 42C" + (x - 6) + " 36 " + (x + 4) + " 35 " + (x + 9) + " 39V42Z", f, 2) + l("M" + (x + 4) + " 42V39.6M" + (x + 7) + " 42V40", o, 1.3); };
    return g("k-tail", g("a-sw", p("M-38-6C-52-14-56-2-70-6C-66 8-52 12-36 6Z", B) + q("M-37 5C-52 11-64 6-69-5C-60 2-50 0-38-1Z", D))) + g("k-f1", leg("M-22 8L-30 22L-22 37", D, -22)) + g("k-f2", leg("M22 8L26 22L24 37", D, 24)) +
      g("k-body", g("a-br", p("M-42 2C-44-14-28-18-14-16L-6-27L-1-19L8-32L12-22L24-34L25-20C36-14 38 4 28 14C16 21-8 14-22 17C-34 19-41 12-42 2Z", B) + q("M-41 5C-28 12-8 6 8 8C22 9 32 4 35-6C37 4 34 10 28 14C16 21-8 14-22 17C-34 19-40 13-41 5Z", D) + q("M-36-6C-30-14-20-14-8-13C-16-9-28-8-36-1Z", H) + BA.p("M-6-27L-1-19L-10-17ZM8-32L12-22L3-19ZM24-34L25-20L16-21Z", N, o, 1.8) + l("M-26 2L-20 6M-14 0L-8 4M0 2L5 6", D, 2.2)) +
        v.own(p("M-24-16.6C-14-17 0-19 10-22L13 10C6 7 2 14-4 10C-10 14-16 9-22 13Z", v.k) + sh("M2-20L10-22L13 10C6 7 2 14-4 10C0 0 4-10 2-20Z") + l("M-22 8C-16 5-10 10-4 6C2 10 6 3 12 6", GO, 2.2)) + v.cor(crack("M-30-8L-22-2L-27 6") + crack("M18-8L24 0L18 8"))) +
      g("k-l1", p("M-40-2C-34-12-18-8-18 4C-19 14-28 18-34 14C-40 12-42 4-40-2Z", B) + leg("M-30 8L-38 23L-31 37", B, -31)) + g("k-l2", p("M10-8C18-16 32-10 31 4C30 14 20 18 14 14C8 9 6 0 10-8Z", B) + leg("M20 6L18 22L15 37", B, 15)) +
      g("k-head", p("M16-24C12-38 22-48 34-46L42-40C40-24 32-10 22-8Z", B) + q("M18-14C26-16 34-28 38-42L42-40C40-24 32-10 22-8Z", D) + p("M24-42L20-62L35-50Z", D) +
        g("k-jaw", p("M34-24L60-20C60-14 50-13 42-15L32-18Z", D, 2) + BA.p("M44-21.6L46.6-27L49-21ZM52-20.8L54.4-26L57-20Z", N, o, 1.2)) +
        p("M22-36C24-50 38-54 48-46L68-36C72-32 70-26 64-25L44-24C34-20 24-24 22-36Z", B) + q("M46-30L70-31C69-27 67-25.4 64-25L44-24C36-21 28-23 25-28C32-26 40-28 46-30Z", D) + q("M28-42C32-48 40-49 46-44L40-40C36-42 32-42 28-38Z", H) + p("M34-48L36-68L46-48Z", B) + q("M38-50L38-61L43-49Z", v.c ? "#a78bd0" : "#c98f86") + e(68, -33, 4, 3.4, o) + BA.p("M46-25L48.6-18L51.4-25ZM56-25.6L58.4-19.6L61-25.4Z", N, o, 1.3) +
        g("a-eye", BA.p("M41-40L51-37L45-34Z", "#241a20") + glow(46, -37.2, 2, v)) + l("M39-43L51-38", o, 2.6) + v.cor(crack("M26-34L32-30L28-24")) +
        v.own(limb("M18-25C24-19 31-15 37-16", v.k, 6) + c(31, -13, 3.8, GO, o, 1.7)));
  }); } };

  /* ---- Vault Sentry: made by the same hands as the First Guardian ---- */
  UNITART.gsentry = { n: "Vault Sentry", gu: 1, own: "cape and pennant", mk: function (col) { return mode(col, function (v) {
    var S = v.c ? "#625b74" : "#94897a", D = v.c ? "#403950" : "#5f564a", HI = v.c ? "#837a99" : "#c0b6a2", M = v.c ? "#7d5fb0" : GO, MD = v.c ? "#4d3578" : GD, L = v.c ? "#e2b0ff" : "#ffe79a";
    return v.own(g("k-cape", g("a-sw", p("M-20-16C-34 0-40 18-46 34C-36 31-32 38-24 35C-14 39-4 35 2 37L18-14Z", v.k) + sh("M-4-16L18-14L2 37C-4 35-8 36-12 37C-4 20-2 2-4-16Z") + l("M-44 29C-35 27-31 33-23 30C-14 34-6 31 1 32", GO, 2)))) +
      g("k-ll", p("M-20 20H-6V33H-20Z", D) + p("M-25 32H-2V42H-25Z", S) + l("M-23 35.4H-4", M, 2.2)) + g("k-lr", p("M7 20H21V33H7Z", D) + p("M4 32H28V42H4Z", S) + sh("M18 32H28V42H18Z") + l("M6 35.4H26", M, 2.2)) +
      g("k-al", limb("M-24-8L-36-2", D, 6) + limb("M-37-3L-40 9", HI, 4) + p("M-51 7H-31L-29 23L-36 28H-47L-53 21Z", S) + l("M-50 12H-31", M, 2.4) + l("M-44 28V20M-38 28V20", o, 1.6)) +
      g("k-body", g("a-br", p("M-28-14L-18-22H20L30-14L29 14L20 25H-19L-28 14Z", S) + q("M14-22H20L30-14L29 14L20 25H8C20 12 22-8 14-22Z", D) + q("M-28-14L-18-22H2L-14-16L-22-10L-24 2L-28 4Z", HI)) +
        c(1, 2, 19, MD, o, 2.3) + c(1, 2, 15.8, M, o, 1.6) + [0, 60, 120, 180, 240, 300].map(function (a) { return '<circle r="1.7" cy="-17.4" transform="translate(1,2) rotate(' + a + ')" fill="' + o + '"/>'; }).join("") +
        g("k-lock", c(1, 2, 11.6, "#3a3128", o, 1.6) + l("M1-7V11M-8 2H10M-5.4-4.4L7.4 8.4M7.4-4.4L-5.4 8.4", o, 5) + l("M1-7V11M-8 2H10M-5.4-4.4L7.4 8.4M7.4-4.4L-5.4 8.4", HI, 2.2) + c(1, 2, 4, M, o, 1.6)) + v.cor(crack("M-24-10L-19-3L-24 6") + crack("M22 6L26 12L20 20"))) +
      g("k-head", v.own(l("M-13-52V-76", o, 4.4) + l("M-13-52V-76", GO, 2) + g("a-sw", p("M-14-76L-34-71L-26-66L-33-60L-14-61Z", v.k) + sh("M-14-66L-28-65L-33-60L-14-61Z"))) +
        p("M-10-28H12V-18H-10Z", D) + p("M-20-26C-22-46-12-54 2-54C16-54 25-45 23-26Z", S) + q("M8-54C19-51 25-43 23-26H12C17-38 15-48 8-54Z", D) + q("M-17-30C-17-43-10-50-1-51C-9-45-12-38-12-29Z", HI) +
        p("M-14-50V-60H-7V-55H-2V-62H7V-55H12V-60H18V-49Z", M, 1.9) + p("M-22-31H25V-24H-22Z", M, 1.9) + c(7, -40, 11, MD, o, 2) + c(7, -40, 8.6, "#241c20", o, 1.4) + g("k-eye", g("a-eye", c(8, -40, 6.4, v.c ? "#8a2be2" : "#c2831e") + c(8, -40, 4.6, L) + c(8.4, -40.4, 2, "#fff"))) + l("M-15-40H-9M-15-36H-9", o, 1.6) + v.cor(crack("M-12-46L-8-40L-12-34"))) +
      g("k-ar", limb("M25-8L37 0", D, 6) + limb("M38-1L41 10", HI, 4) + p("M31 8H52L54 22L47 29H36L30 23Z", S) + sh("M44 8H52L54 22L47 29H42L46 18Z") + l("M32 13H53", M, 2.4) + l("M39 29V21M46 28V20", o, 1.6));
  }); } };
})();
function gcoin(c, t0, i) { eoval(c, 0, 0, 6, 6, BA.o); eoval(c, 0, 0, 4.6, 4.6, "#edbf45"); eoval(c, -1, -1, 2, 2, "#fff3c0"); }
/* a thick beam from a to b; w = width, a0 = how strong */
function gbeam(c, a, b, w, al, cols) { if (al <= 0 || w <= 0) return; c.globalAlpha = 0.4 * al; KIT.trail(c, [a, b], cols[2], w * 2.3); c.globalAlpha = al; KIT.trail(c, [a, b], cols[0], w * 1.25); KIT.trail(c, [a, b], "#fff", w * 0.5); c.globalAlpha = 1; }

/* ---------- attacks ---------- */
ATK.gmimic = {
  n: "hops closer, springs open and bites with all its teeth", hit: 1.2,
  at: function (t) {
    var out = t < 1, u = KIT.seg(t, 0.12, 0.42), w = KIT.seg(t, 0.46, 0.76), z = KIT.seg(t, 1.02, 1.2), b = KIT.seg(t, 1.75, 2.02), b2 = KIT.seg(t, 2.06, 2.34), h = Math.sin(u * 3.1416) + Math.sin(w * 3.1416) + 0.8 * Math.sin(b * 3.1416) + 0.8 * Math.sin(b2 * 3.1416), q = abump(t, 0.4, 0.44, 0.46, 0.54) + abump(t, 0.74, 0.8, 0.9, 1.02) + abump(t, 2.32, 2.36, 2.4, 2.55);
    var op = akf(t, [0.74, 0, 0.95, 1, 1.12, 1.15, 1.2, 0.1, 1.27, 0.34, 1.34, 0.08, 1.42, 0.3, 1.5, 0.05, 1.7, 0.05, 1.8, 0]) + 0.13 * (u > 0 && u < 1 ? Math.sin(u * 6.28) : 0), s = abump(t, 1.2, 1.24, 1.44, 1.6) * Math.sin(t * 52), tn = abump(t, 0.78, 0.94, 1.08, 1.2);
    return { x: out ? 38 * u + 40 * w : 78 + 48 * z - 63 * b - 63 * b2, y: -26 * h - 14 * Math.sin(z * 3.1416), r: -9 * abump(t, 0.76, 0.94, 1.02, 1.12) + 9 * abump(t, 1.1, 1.2, 1.5, 1.7) + 3 * s, sx: 1 + 0.08 * q, sy: 1 - 0.12 * q,
      k: { "k-lid": [-62 * op, -33, 2], "k-e": [0, 0, 0, 0, -3 * op, 1 + 0.3 * op], "k-gap": [-20 * op, -33, 6, 0, 0], "k-ton": [-22 * tn + 9 * Math.sin(t * 30) * tn, -22, 20, 4 * tn, -14 * tn, 1 + 0.7 * tn], "k-tdn": [0, 0, 0, 0, 0] } };
  },
  fx: function (c, t, S) {
    [0.42, 0.76, 2.03, 2.34].forEach(function (T, i) { cdust(c, t, T, ARA + [38, 78, 63, 0][i], ARG, 6, 26 * S.z, 0.36); });
    KIT.slash(c, t, 1.14, S.x, S.y - 10, "#fff", 1.2, 62 * S.z, 0.24); KIT.slash(c, t, 1.16, S.x, S.y + 8, "#fff", -1.2, 62 * S.z, 0.24); KIT.spark(c, t, 1.2, S.x - 4, S.y, Math.round(11 * S.z)); KIT.flash(c, t, 1.2, S.x, S.y, 42 * S.z, "#fff3d0", 0.2);
    c.save(); c.translate(0, ARG); bbits(c, t, 1.2, S.x - 16, S.y - ARG, 9, 62, 0.7, function (i) { gcoin(c, 0, i); }); c.restore();
  },
};
ATK.ggoblin = {
  n: "winds up and hurls a rock", hit: 1.25,
  at: function (t) {
    var w = abump(t, 0.2, 0.62, 0.76, 0.88), h = abump(t, 0.8, 0.88, 1.02, 1.35), l = abump(t, 1.32, 1.42, 1.62, 1.8), g = abump(t, 1.72, 1.9, 2, 2.3), s = Math.sin(t * 34) * l;
    return { x: -9 * w + 14 * h, y: -3 * Math.abs(s) - 4 * h, r: -13 * w + 13 * h, k: { "k-ar": [-86 * w + 78 * h - 96 * g, 11, -4, 0, -3 * w], "k-rock": [0, 0, 0, 0, 0, t > 0.86 && t < 1.94 ? 0.001 : KIT.ez(KIT.seg(t, 1.94, 2.1)) || 1], "k-al": [44 * w - 40 * h, -10, -3], "k-head": [-6 * w + 9 * h - 7 * l + 2 * s, 5, -12], "k-ea": [10 * w - 12 * h + 5 * s, -6, -16], "k-jaw": [0, 0, 0, 0, 2 * h + 4 * l + s], "k-lr": [-26 * w + 6 * h, 8, 20], "k-ll": [8 * w - 16 * h, -7, 20], "k-sack": [6 * w - 8 * h, -22, 10] } };
  },
  fx: function (c, t, S) {
    var a = apt(this.at(0.86), "k-ar", 33, -17), u = KIT.seg(t, 0.86, 1.25), ty = S.y - 2, f = function (v) { return KIT.arcPos(v, a[0], a[1], S.x, ty, 26); }, i;
    if (u > 0 && u < 1) { var p = f(u), tr = []; for (i = 5; i >= 0; i--) tr.push(f(Math.max(0, u - i * 0.05))); c.globalAlpha = 0.6; KIT.trail(c, tr, "#fff", 6 * S.z); c.globalAlpha = 0.2; eoval(c, p[0], ARG + 1, 11 * S.z, 3, "#000"); c.globalAlpha = 1; astone(c, p[0], p[1], 9 * S.z, u * 11); }
    KIT.flash(c, t, 1.25, S.x, ty, 34 * S.z, "#ffe9c8", 0.2); KIT.spark(c, t, 1.25, S.x - 4, ty, Math.round(9 * S.z)); KIT.burst(c, t, 1.25, S.x, ty, ["#c2c3b8", "#8d8e84"], Math.round(9 * S.z), 46 * S.z, 0.5, 4);
    /* the rock bounces off and rolls away */
    var v = t - 1.25; if (v > 0 && v < 0.85) { var y = Math.min(ARG - 6, ty - 110 * v + 420 * v * v); c.globalAlpha = 1 - KIT.seg(v, 0.6, 0.85); astone(c, S.x - 58 * KIT.ez(KIT.seg(v, 0, 0.8)), y, 8 * S.z, 11 - v * 8); c.globalAlpha = 1; }
  },
};
function wgal(k, a, g) { k["k-l1"] = [36 * Math.sin(a) * g, -29, 2]; k["k-f1"] = [36 * Math.sin(a + 0.7) * g, -22, 8]; k["k-l2"] = [36 * Math.sin(a + 2.7) * g, 20, 2]; k["k-f2"] = [36 * Math.sin(a + 3.4) * g, 22, 8]; return k; }
ATK.gwolf = {
  n: "races in, leaps at its target and shakes it in its jaws", hit: 1.05,
  at: function (t) {
    var l = abump(t, 0.08, 0.26, 0.34, 0.44), u = KIT.seg(t, 0.36, 0.78), z = KIT.seg(t, 0.78, 1.05), b = abump(t, 1, 1.05, 1.5, 1.62), s = Math.sin(t * 40) * b, w = KIT.seg(t, 1.62, 2.12), run = u > 0 && u < 1 ? 1 : 0, air = Math.sin(z * 3.1416) + Math.sin(w * 3.1416), k = wgal({}, t * 26, run);
    if (air > 0.02) { k["k-l1"] = [34 * air, -29, 2]; k["k-f1"] = [28 * air, -22, 8]; k["k-l2"] = [-52 * air, 20, 2]; k["k-f2"] = [-44 * air, 22, 8]; } if (b > 0) { k["k-l2"] = [-30 * b, 20, 2]; k["k-f2"] = [-38 * b, 22, 8]; }
    k["k-head"] = [-12 * l + 8 * run - 14 * abump(t, 0.78, 0.9, 0.95, 1.05) + 6 * b + 11 * s, 24, -20]; k["k-jaw"] = [28 * abump(t, 0.7, 0.9, 0.99, 1.05) + 12 * l + 5 * Math.abs(s), 34, -22]; k["k-tail"] = [14 * Math.sin(t * 24) * run - 12 * b, -38, 0];
    return { x: -8 * l + 70 * u * u + 58 * z - 128 * KIT.ez(w) + (t < 0.4 ? 0 : 0), y: 6 * l - 4 * Math.abs(Math.sin(t * 13)) * run - 24 * Math.sin(z * 3.1416) - 36 * Math.sin(w * 3.1416) - 10 * b, r: 5 * l - 16 * Math.sin(Math.min(1, z * 1.5) * 3.1416) * (z < 1 ? 1 : 0) - 9 * b + 2 * s, sy: 1 - 0.07 * l, k: k };
  },
  fx: function (c, t, S) {
    for (var i = 0; i < 4; i++) cdust(c, t, 0.42 + i * 0.1, ARA + 4 + i * 16, ARG, 4, 22 * S.z, 0.34); cdust(c, t, 2.1, ARA, ARG, 7, 30 * S.z, 0.4);
    KIT.slash(c, t, 1.0, S.x - 8, S.y - 6, "#fff", 1.2, 50 * S.z, 0.24); KIT.slash(c, t, 1.04, S.x + 6, S.y - 4, "#fff", 1.2, 50 * S.z, 0.24); KIT.spark(c, t, 1.05, S.x - 4, S.y, Math.round(9 * S.z));
    if (!S.miss) [1.2, 1.36].forEach(function (T) { KIT.burst(c, t, T, S.x, S.y, ["#e0523f", "#ff9a8a"], 6, 40 * S.z, 0.4, 3.4); });
  },
};
ATK.gsentry = {
  n: "turns the lock on its chest and fires a beam out of its eye", hit: 1.2,
  at: function (t) {
    var a = abump(t, 0.12, 0.4, 1.1, 1.24), f = abump(t, 1.12, 1.18, 1.62, 1.86), s = Math.sin(t * 70) * (0.6 * a + 1.1 * f);
    return { x: -5 * a - 9 * f + s * 0.8, y: 5 * a + 3 * f, r: 3 * a - 4 * f, sy: 1 - 0.05 * a, k: { "k-lock": [540 * KIT.ez(KIT.seg(t, 0.12, 1.15)) + 180 * KIT.seg(t, 1.7, 2.3), 1, 2], "k-eye": [0, 8, -40, 0, 0, 1 - 0.35 * a + 0.55 * f], "k-head": [5 * a - 3 * f, 1, -24, 0, 3 * a], "k-al": [24 * a + 12 * f, -24, -8], "k-ar": [-24 * a - 12 * f, 25, -8], "k-cape": [8 * f + 3 * Math.sin(t * 30) * f, 0, -16] } };
  },
  fx: function (c, t, S) {
    var P = this.at(t), e = apt(P, "k-head", 9, -40), cl = S.col, a = abump(t, 0.3, 0.6, 1.1, 1.18), f = abump(t, 1.14, 1.19, 1.55, 1.72), i, u, v;
    for (i = 0; i < 12; i++) { u = KIT.seg(t, 0.3 + i * 0.055, 0.6 + i * 0.055); if (u > 0 && u < 1) { v = i * 2.4; var R = 40 * (1 - u) * S.z; c.globalAlpha = u; KIT.trail(c, [[e[0] + Math.cos(v) * R, e[1] + Math.sin(v) * R], [e[0] + Math.cos(v) * R * 0.6, e[1] + Math.sin(v) * R * 0.6]], cl[1], 3); } } c.globalAlpha = 1;
    if (a > 0) { c.globalAlpha = 0.5 * a; eoval(c, e[0], e[1], (6 + 8 * a) * S.z, (6 + 8 * a) * S.z, cl[1]); c.globalAlpha = 1; }
    if (f > 0) { var y = S.y + (S.miss ? 0 : -14 + 26 * KIT.seg(t, 1.2, 1.6)); gbeam(c, e, [S.x, y], (8 + 2 * Math.sin(t * 60)) * f * S.z, f, cl); c.globalAlpha = 0.8 * f; eoval(c, S.x, y, 13 * S.z, 13 * S.z, "#fff"); c.globalAlpha = 1; for (i = 0; i < 4; i++) KIT.spark(c, t, 1.2 + i * 0.1, S.x - 4, y, 8); }
    KIT.flash(c, t, 1.17, e[0], e[1], 34 * S.z, cl[1], 0.24); KIT.ring(c, t, 1.2, S.x, S.y, 44 * S.z, cl[0], 0.4, 4); for (i = 0; i < 3; i++) apuff(c, t, 1.66 + i * 0.12, e[0], e[1] - 6, 3, 15 * S.z, "#cfcac2", 0.5);
  },
};
/* ---------- on a miss ---------- */
DEFN.gmimic = { n: "snaps shut and pretends to be an ordinary chest", at: function (u, t) { return { y: 0, x: Math.sin(t * 60) * 1.4 * u, sy: 1 - 0.06 * u, k: { "k-lid": [0, 0, 0, 0, 8 * u], "k-gap": [0, 0, 0, 0, 0, 1, 1, 1 - u] } }; }, fx: function (c, u, t, h, z) { KIT.spark(c, t, h, ART - 34 * z, ARG - 36 * z, 10, "#ffe08a"); } };
DEFN.ggoblin = { n: "throws itself flat on the ground, sack on top", away: 1, at: function (u) { return { r: 62 * u, y: -9 * u, x: -20 * u, sy: 1 - 0.12 * u, k: { "k-ea": [-24 * u, -6, -16], "k-ar": [-50 * u, 11, -4], "k-sack": [-14 * u, -22, 10, 4 * u, 0] } }; }, fx: function (c, u, t, h) { cdust(c, t, h - 0.08, ART, ARG, 7, 32, 0.4); } };
DEFN.gwolf = { n: "jumps back with bristling fur and bares its teeth", away: 1, at: function (u, t) { return { x: -40 * u, y: -26 * u * (1 - u) * 4 + 5 * u, r: 5 * u, k: { "k-l2": [-14 * u, 20, 2], "k-f2": [-14 * u, 22, 8], "k-head": [6 * u, 24, -20, -3 * u, 5 * u], "k-jaw": [(13 + 4 * Math.sin(t * 40)) * u, 34, -22], "k-tail": [-18 * u, -38, 0] } }; }, fx: function (c, u, t, h) { cdust(c, t, h - 0.24, ART + 8, ARG, 6, 26, 0.4); } };
DEFN.gsentry = {
  n: "pulls in its head and arms, and only the armour gets a scratch", at: function (u) { return { x: -3 * u, y: 3 * u, k: { "k-head": [0, 0, 0, 0, 23 * u], "k-al": [0, 0, 0, 16 * u, -4 * u], "k-ar": [0, 0, 0, -16 * u, -4 * u], "k-lock": [120 * u, 1, 2] } }; },
  fx: function (c, u, t, h, z, col) { KIT.spark(c, t, h, ART - 28 * z, ARG - 40 * z, 13, "#ffe08a"); KIT.ring(c, t, h, ART - 24 * z, ARG - 40 * z, 34 * z, col[1], 0.35, 3); },
};
/* ---------- deaths ---------- */
DIE.gmimic = {
  n: "bursts open, spits out all its gold and falls apart",
  at: function (v) {
    var a = KIT.ez(KIT.seg(v, 0.02, 0.2)), f = KIT.seg(v, 0.3, 0.6), o = afade(v, 0.9, 1.2), s = Math.sin(v * 60) * 2 * abump(v, 0, 0.04, 0.26, 0.34), d = f * f;
    return { x: s, sy: 1 - 0.1 * abump(v, 0.56, 0.6, 0.62, 0.72), k: { "k-lid": [-104 * a - 40 * d, -33, 2, -14 * d, 36 * d, 1, 1, o], "k-gap": [0, 0, 0, 0, 0, 1, 1, 1 - a], "k-box": [8 * d, 33, 42, 0, 3 * d, 1, 1, o], "k-thr": [0, 0, 0, 0, 24 * d, 1, 1, 1 - KIT.seg(v, 0.3, 0.6)], "k-ton": [46 * abump(v, 0.05, 0.2, 0.3, 0.6), -22, 20, 10 * a, -16 * a + 8 * d, 1 + 0.3 * a, 1, o], "k-tdn": [0, 0, 0, 0, 6 * d, 1, 1, o] } };
  },
  fx: function (c, v, z) {
    c.save(); c.translate(0, ARG); bbits(c, v, 0.12, ART, -26 * z, 18, 88 * z, 0.95, function (i) { if (i % 5 === 4) { c.fillStyle = "#f6ecd2"; c.strokeStyle = BA.o; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-3.4, -4); c.lineTo(3.4, -4); c.lineTo(0, 6); c.closePath(); c.fill(); c.stroke(); } else gcoin(c, 0, i); }); c.restore();
    KIT.flash(c, v, 0.12, ART, ARG - 40 * z, 46 * z, "#ffe9a0", 0.26); cdust(c, v, 0.58, ART, ARG, 10, 44 * z, 0.5);
  },
};
DIE.ggoblin = {
  n: "falls over, and its own rocks come down on top of it",
  at: function (v) { var u = KIT.ez(KIT.seg(v, 0, 0.32)), o = afade(v, 0.95, 1.2), q = abump(v, 0.5, 0.54, 0.56, 0.68) + abump(v, 0.62, 0.66, 0.68, 0.8); return { r: -86 * u, y: -25 * u + atoss(v, 0, 0.32, 12), x: 32 * u, sy: 1 - 0.1 * q, o: o, k: { "k-ar": [-60 * u + 40 * q, 11, -4], "k-rock": [0, 0, 0, 0, 0, v > 0.04 ? 0.001 : 1], "k-lr": [-30 * u - 22 * q, 8, 20], "k-ll": [-10 * u - 18 * q, -7, 20], "k-ea": [22 * u, -6, -16], "k-jaw": [0, 0, 0, 0, 5 * u] } }; },
  fx: function (c, v, z) { for (var i = 0; i < 6; i++) { var t0 = 0.04 + i * 0.02, w = v - t0, L = 0.5 + i * 0.07, a = 1 - KIT.seg(v, 0.95, 1.2); if (w < 0) continue; var x = ART + [-4, 14, -20, 26, 2, -30][i] * z, u = Math.min(1, w / (L - t0)), y = ARG - (i > 3 ? 20 : 6) * z - (1 - u) * 20 * z - 78 * z * Math.sin(u * 3.1416) * (1 - 0.1 * i); c.globalAlpha = a; astone(c, x, y, (6 + (i % 3) * 1.6) * z, i + u * 7); c.globalAlpha = 1; cdust(c, v, L, x, ARG, 4, 18 * z, 0.35); } },
};
DIE.gwolf = {
  n: "howls once, stumbles and drops onto its side",
  at: function (v) { var h = abump(v, 0.02, 0.14, 0.26, 0.36), u = KIT.ez(KIT.seg(v, 0.3, 0.6)), q = abump(v, 0.58, 0.62, 0.64, 0.74), s = Math.sin(v * 40) * abump(v, 0.62, 0.68, 0.78, 0.86); return { y: 9 * u, sy: 1 - 0.36 * u - 0.05 * q, r: 5 * u, x: 6 * u, o: afade(v, 0.95, 1.2), k: { "k-head": [-38 * h + 26 * u, 24, -20, 4 * u, 12 * u], "k-jaw": [18 * h + 8 * u, 34, -22], "k-l1": [62 * u + 6 * s, -29, 2], "k-f1": [50 * u, -22, 8], "k-l2": [-62 * u - 6 * s, 20, 2], "k-f2": [-52 * u, 22, 8], "k-tail": [-22 * h + 22 * u, -38, 0] } }; },
  fx: function (c, v, z) { for (var i = 0; i < 2; i++) { var u = KIT.seg(v, 0.1 + i * 0.09, 0.42 + i * 0.09); if (u > 0 && u < 1) { c.globalAlpha = 0.8 * (1 - u); eoval(c, ART - 40 * z, ARG - 84 * z, (10 + 34 * u) * z, (10 + 34 * u) * z, "#fff", 2.8, -2.9, -1.1); c.globalAlpha = 1; } } cdust(c, v, 0.58, ART, ARG, 10, 46 * z, 0.5); },
};
DIE.gsentry = {
  n: "sees its lock spin out of control, blows its door off and goes dark",
  at: function (v) {
    var s = Math.sin(v * 76) * 2.4 * abump(v, 0, 0.06, 0.34, 0.4), f = KIT.seg(v, 0.4, 0.68), d = f * f, o = afade(v, 0.98, 1.25), q = abump(v, 0.68, 0.72, 0.74, 0.84);
    return { x: s, k: { "k-lock": [900 * v * v, 1, 2, 0, 0, v > 0.4 ? 0.001 : 1], "k-eye": [0, 8, -40, 0, 0, v > 0.4 ? 0.001 : 1 + 0.4 * Math.sin(v * 50)], "k-head": [58 * d, 12, -24, 16 * d, 44 * d - 4 * q, 1, 1, o], "k-body": [-7 * d, -20, 24, 0, 15 * d, 1, 1, o], "k-al": [-34 * d, -36, 0, -10 * d, 14 * d, 1, 1, o], "k-ar": [34 * d, 38, 0, 10 * d, 13 * d, 1, 1, o], "k-ll": [-20 * d, -14, 40, -6 * d, 0, 1, 1, o], "k-lr": [20 * d, 14, 40, 6 * d, 0, 1, 1, o], "k-cape": [0, 0, 36, 0, 8 * d, 1, 1, o] } };
  },
  fx: function (c, v, z, col) {
    var y = ARG - 40 * z, i, w = v - 0.4; for (i = 0; i < 4; i++) KIT.spark(c, v, 0.06 + i * 0.09, ART + (i % 2 ? 12 : -12) * z, y, 8, "#ffe08a");
    KIT.flash(c, v, 0.4, ART, y, 62 * z, col[1], 0.28); KIT.ring(c, v, 0.4, ART, y, 60 * z, col[0], 0.4, 4); bsmoke(c, v, 0.42, ART, y, 8, 40 * z, 0.7); cdust(c, v, 0.68, ART, ARG, 10, 42 * z, 0.5);
    /* the door of its chest flies off and rolls away */
    if (w > 0) { var x = ART - 74 * KIT.ez(KIT.seg(w, 0, 0.7)) * z, Y = Math.min(ARG - 15 * z, y - 120 * w * z + 420 * w * w); c.save(); c.translate(x, Y); c.rotate(-w * 9); c.scale(z, z); c.globalAlpha = 1 - KIT.seg(v, 0.98, 1.25); eoval(c, 0, 0, 17, 17, BA.o); eoval(c, 0, 0, 15, 15, "#edbf45"); eoval(c, 0, 0, 10, 10, "#3a3128"); KIT.trail(c, [[-8, 0], [8, 0]], "#c0b6a2", 3); KIT.trail(c, [[0, -8], [0, 8]], "#c0b6a2", 3); c.restore(); }
  },
};
/* ---------- moves over the map ---------- */
MOVE.gmimic = {
  n: "hops along on its corners and claps its lid",
  at: function (m) { var n = Math.max(1, Math.round(m.T / 0.26)), u = ((m.t / m.T) * n) % 1, on = m.t < m.T ? 1 : 0, h = Math.sin(u * 3.1416) * on; return { y: -27 * h, r: (Math.floor((m.t / m.T) * n) % 2 ? 9 : -7) * h, sy: 1 - 0.13 * m.b - 0.08 * on * KIT.seg(1 - u, 0.84, 1), sx: 1 + 0.08 * m.b, k: { "k-lid": [-24 * h - 12 * m.b, -33, 2], "k-gap": [-8 * h, -33, 6], "k-e": [0, 0, 0, 0, 0, 1 + 0.25 * h], "k-ton": [-16 * h, -22, 20, 6 * h, -9 * h, 1 + 0.25 * h] } }; },
  fx: function (c, m, at) { var n = Math.max(1, Math.round(m.T / 0.26)), i; for (i = 1; i <= n; i++) { var t0 = (m.T * i) / n, p = at(Math.min(t0, m.T)); if (m.t < t0 || m.t > t0 + 0.6) continue; c.save(); c.translate(p[0], p[1]); c.scale(m.z, m.z); cdust(c, m.t, t0, 0, 0, 5, 28, 0.36); if (i % 2) bbits(c, m.t, t0, 0, -10, 2, 34, 0.55, function (j) { gcoin(c, 0, j); }); c.restore(); } },
};
MOVE.ggoblin = {
  n: "scurries off bent over, and pebbles drop out of its sack",
  at: function (m) { var s = Math.sin(m.t * 38) * m.g; return { y: -5 * Math.abs(s) + 4 * m.b, r: 15 * m.g - 5 * m.b, k: { "k-ll": [42 * s, -7, 20], "k-lr": [-42 * s, 8, 20], "k-ar": [-24 * m.g + 10 * s, 11, -4], "k-al": [30 * s, -10, -3], "k-ea": [14 * m.g + 7 * s, -6, -16], "k-head": [-9 * m.g + 7 * m.b, 5, -12], "k-sack": [5 * s, -22, 10, 0, -2 * Math.abs(s)] } }; },
  fx: function (c, m, at) { mvTrail(c, m, at, 0.08, 0.34, function (u, i) { mvPuff(c, u, i % 2 ? 8 : -8, 0, 5, DUST, 0.55); }); mvTrail(c, m, at, 0.19, 0.6, function (u, i) { c.globalAlpha = 1 - KIT.seg(u, 0.6, 1); astone(c, -24 * m.f + (i % 2 ? 5 : -4), Math.min(-2, -34 + 130 * u * u), 3.4, u * 6 + i); c.globalAlpha = 1; }); mvStop(c, m, 5, 18, DUST); },
};
MOVE.gwolf = {
  n: "lopes along in long bounds",
  at: function (m) { var a = m.t * 21, k = wgal({}, a, m.g); k["k-head"] = [8 * m.g + 4 * Math.sin(a) * m.g - 5 * m.b, 24, -20]; k["k-jaw"] = [(7 + 3 * Math.sin(a)) * m.g, 34, -22]; k["k-tail"] = [-8 * m.g + 9 * Math.sin(a + 1) * m.g, -38, 0]; return { y: -13 * Math.abs(Math.sin(a * 0.5 + 0.6)) * m.g + 3 * m.b, r: 7 * Math.sin(a) * m.g - 4 * m.b, k: k }; },
  fx: function (c, m, at) { mvTrail(c, m, at, 0.09, 0.4, function (u, i) { mvPuff(c, u, i % 2 ? 24 : -26, 0, 7, DUST, 0.6); }); mvTrail(c, m, at, 0.16, 0.9, function (u, i) { bpaw(c, 0, i % 2 ? 4 : -3, 6, 0.5 * (1 - u), "#3a3028"); }); mvStop(c, m, 7, 28, DUST); },
};
MOVE.gsentry = {
  n: "marches off like clockwork and puffs steam",
  at: function (m) { var a = Math.sin(m.t * 19) * m.g; return { y: -5 * Math.abs(a) + 2 * m.b, r: 5 * a, sy: 1 - 0.04 * m.b, k: { "k-ll": [0, 0, 0, 7 * a, -9 * Math.max(0, a)], "k-lr": [0, 0, 0, -7 * a, -9 * Math.max(0, -a)], "k-al": [24 * a, -24, -8], "k-ar": [24 * a, 25, -8], "k-lock": [m.t * 300 * m.g, 1, 2], "k-head": [-4 * a, 1, -24, 0, 2 * m.b], "k-cape": [10 * m.g + 4 * a, 0, -16] } }; },
  fx: function (c, m, at) { mvTrail(c, m, at, 0.165, 0.4, function (u, i) { for (var j = 0; j < 3; j++) mvPuff(c, u, (i % 2 ? 14 : -14) + (j - 1) * 13 * u, 0, 7, DUST, 0.6); }); mvTrail(c, m, at, 0.12, 0.6, function (u, i) { mvPuff(c, u, -20 * m.f, -60 - 26 * u, 7, "#e6e2da", 0.6); }); mvStop(c, m, 9, 32, DUST); },
};
/* ---------- arrivals: 1.3 seconds ---------- */
COME.gmimic = {
  n: "drops down like a gift of treasure, waits a moment, and then the chest opens its eyes", t: 1.3,
  at: function (t) { var u = KIT.seg(t, 0, 0.3), b = abump(t, 0.29, 0.34, 0.36, 0.46), o = abump(t, 0.84, 0.94, 1.02, 1.14), e = KIT.seg(t, 0.62, 0.7); return { y: -190 * (1 - u * u), sx: 1 + 0.1 * b, sy: 1 - 0.14 * b, r: 3 * Math.sin(t * 40) * abump(t, 0.76, 0.82, 0.86, 0.94) - 5 * o, k: { "k-lid": [-56 * o, -33, 2], "k-gap": [-18 * o, -33, 6], "k-e": [0, 13, 6.6, 0, -2 * o, 1 + 0.3 * o, 1, 1, Math.max(0.02, e * (t > 0.74 && t < 0.78 ? 0.1 : 1))], "k-ton": [-20 * o, -22, 20, 4 * o, -13 * o, 1 + 0.5 * o] } }; },
  bk: function (c, t) { c.globalAlpha = 0.3 * KIT.seg(t, 0, 0.3) * (1 - KIT.seg(t, 0.3, 0.5)); eoval(c, 0, 0, 38, 8, "#000"); c.globalAlpha = 1; },
  fx: function (c, t) { cdust(c, t, 0.3, 0, 0, 10, 46, 0.42); KIT.flash(c, t, 0.94, 10, -46, 40, "#ffe9a0", 0.24); bbits(c, t, 0.92, 12, -40, 8, 60, 0.38, function (i) { gcoin(c, 0, i); }); estar(c, 2, -26, 13 * abump(t, 0.44, 0.5, 0.52, 0.62), "#fff"); },
};
COME.ggoblin = {
  n: "digs itself out of the ground, sack and all", t: 1.3, clip: 1,
  at: function (t) { var u = akf(t, [0.2, 112, 0.42, 74, 0.52, 80, 0.8, -22, 0.98, 0]), s = Math.sin(t * 42) * (1 - KIT.seg(t, 0.5, 0.7)), b = abump(t, 0.96, 1.01, 1.03, 1.14), h = abump(t, 1.04, 1.12, 1.18, 1.28); return { y: u, x: 2 * s, sy: 1 - 0.13 * b, r: 5 * s, k: { "k-ar": [-50 * h - 30 * (1 - KIT.seg(t, 0.6, 0.95)), 11, -4], "k-ea": [12 * s - 10 * h, -6, -16], "k-jaw": [0, 0, 0, 0, 4 * h] } }; },
  bk: function (c, t) { chole(c, akf(t, [0.06, 0, 0.24, 1, 0.98, 1, 1.24, 0]), 40); },
  fx: function (c, t) { [0.08, 0.24, 0.42, 0.62].forEach(function (T, i) { cdust(c, t, T, i % 2 ? 16 : -16, 0, 6, 28, 0.4); bbits(c, t, T, 0, -2, 5, 54, 0.42, function (j) { cstone(c, 3 + (j % 3), j % 2 ? "#a3795a" : "#7d5a3c"); }); }); cdust(c, t, 0.98, 0, 0, 8, 34, 0.3); },
};
COME.gwolf = {
  n: "lights up two eyes in the dark, then leaps out", t: 1.3,
  at: function (t) { var u = KIT.seg(t, 0.62, 0.94), b = abump(t, 0.92, 0.98, 1, 1.12), h = abump(t, 1.02, 1.1, 1.18, 1.28), a = Math.sin(u * 3.1416), k = { "k-l1": [36 * a, -29, 2], "k-f1": [30 * a, -22, 8], "k-l2": [-54 * a, 20, 2], "k-f2": [-46 * a, 22, 8], "k-head": [-8 * a + 5 * b - 9 * h, 24, -20], "k-jaw": [20 * a + 14 * h, 34, -22], "k-tail": [12 * a, -38, 0] }; return { x: -76 * (1 - u), y: -46 * a, r: -16 * Math.cos(u * 3.1416) * a, sy: 1 - 0.13 * b, o: KIT.seg(t, 0.6, 0.68), k: k }; },
  bk: function (c, t) { var a = akf(t, [0, 0, 0.24, 1, 0.7, 1, 1.05, 0]); for (var i = 0; i < 12 && a > 0; i++) { c.globalAlpha = 0.5 * a; eoval(c, -74 + 34 * Math.cos(i * 2.4) + 4 * Math.sin(t * 5 + i), -32 + 24 * Math.sin(i * 2.4), 20, 17, i % 3 ? "#1d1a26" : "#38334a"); } c.globalAlpha = 1; },
  fx: function (c, t, col) { var e = abump(t, 0.24, 0.32, 0.6, 0.66); if (e > 0 && !(t > 0.42 && t < 0.47)) [-74, -58].forEach(function (x) { c.globalAlpha = 0.45 * e; eoval(c, x, -44, 9, 7, "#ffb52e"); c.globalAlpha = e; eoval(c, x, -44, 4.6, 3, "#fff1a0"); }); c.globalAlpha = 1; cdust(c, t, 0.64, -72, 0, 7, 36, 0.4); cdust(c, t, 0.94, 0, 0, 9, 40, 0.34); },
};
COME.gsentry = {
  n: "rises out of the floor like a pillar, unfolds its arms and switches on its eye", t: 1.3, clip: 1,
  at: function (t) { var u = KIT.ez(KIT.seg(t, 0.06, 0.62)), s = Math.sin(t * 74) * 1.6 * (1 - KIT.seg(t, 0.54, 0.64)), a = 1 - KIT.ez(KIT.seg(t, 0.66, 0.86)), h = 1 - KIT.ez(KIT.seg(t, 0.8, 0.98)), e = t < 1 ? 0.001 : t < 1.05 ? 1.3 : t < 1.09 ? 0.3 : 1 + 0.3 * abump(t, 1.09, 1.12, 1.14, 1.26); return { x: s, y: 112 * (1 - u), k: { "k-al": [-10 * a, -24, -8, 19 * a, -3 * a], "k-ar": [10 * a, 25, -8, -19 * a, -3 * a], "k-head": [0, 0, 0, 0, 23 * h], "k-lock": [-360 * (1 - KIT.ez(KIT.seg(t, 0.62, 1.1))), 1, 2], "k-eye": [0, 8, -40, 0, 0, e], "k-cape": [0, 0, -16, 0, 0, 1, 1, KIT.seg(t, 0.66, 0.84)] } }; },
  bk: function (c, t, col) { var a = akf(t, [0, 0, 0.14, 1, 0.6, 1, 0.95, 0]); if (a > 0) { c.globalAlpha = 0.9 * a; eoval(c, 0, 0, 50, 10, "#2a2530"); eoval(c, 0, 0, 50, 10, col[0], 3); c.globalAlpha = 0.26 * a; c.fillStyle = col[1]; c.fillRect(-42, -110, 84, 110); c.globalAlpha = 1; } },
  fx: function (c, t, col) { for (var i = 0; i < 5; i++) cdust(c, t, 0.06 + i * 0.11, i % 2 ? 42 : -42, 0, 4, 22, 0.4); cdust(c, t, 0.62, 0, 0, 9, 46, 0.42); KIT.flash(c, t, 1.02, 9, -84, 34, col[1], 0.24); KIT.ring(c, t, 1.02, 9, -84, 34, col[0], 0.26, 3); },
};
/* the Treasure Goblin: the Goblin of the dungeons under a huge sack of gold that bursts at its seams, a cup in its hand */
function lootGoblin() {
  var s = UNITART.ggoblin.mk(GNEU), i0 = s.indexOf('<g class="k-sack"'), i1 = s.indexOf('<g class="k-ll"'), r0 = s.indexOf('<g class="k-rock"'), I = "#17121c", O = "#ffcf3e", D = "#c98a17";
  var p = function (d, f, w) { return '<path d="' + d + '" fill="' + f + '"' + (w === 0 ? "" : ' stroke="' + I + '" stroke-width="' + (w || 2.4) + '" stroke-linejoin="round"') + "/>"; }, coin = function (x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + O + '" stroke="' + I + '" stroke-width="2"/><circle cx="' + x + '" cy="' + y + '" r="' + r * 0.5 + '" fill="' + D + '"/>'; };
  var sack = '<g class="k-sack">' + coin(-58, -40, 7) + coin(-20, -62, 7) + p("M-72-30L-60-58L-50-46L-38-66L-28-50L-14-60L-10-36Z", O) + p("M-38-66L-28-50L-14-60L-10-36H-34Z", D, 0) + p("M-40-48L-32-58L-24-48L-32-38Z", "#e0394e") + p("M-70-34C-92-14-90 22-62 34C-42 40-14 34-8 12C-6-8-10-24-12-38C-24-30-56-28-70-34Z", "#b08a58", 2.6) + p("M-30-31C-22-32-16-35-12-38C-10-24-6-8-8 12C-14 34-42 40-62 34C-34 26-24-4-30-31Z", "#83623a", 0) + '<path d="M-73-28C-56-20-28-22-11-32" fill="none" stroke="#6b4526" stroke-width="5"/>' + p("M-70 6L-56 0L-58 14Z", "#6b4526", 1.8) + p("M-64 2L-48-6L-44 10L-58 16Z", "#cba36c", 2) + '<path d="M-64 2L-60 5M-54-3L-52 1M-44 10L-48 8M-55 15L-54 11" stroke="' + I + '" stroke-width="2"/>' + p("M-34 14L-24 10L-20 22L-28 26Z", O, 2) + "</g>" + coin(-74, 38, 6) + coin(-94, 40, 5);
  if (r0 > 0) { var r1 = s.indexOf("</g>", r0) + 4; s = s.slice(0, r0) + '<g class="k-rock">' + p("M22-34H44C44-22 40-18 35-17V-9H42V-5H24V-9H31V-17C26-18 22-22 22-34Z", O) + p("M35-34H44C44-22 40-18 35-17V-9H42V-5H34Z", D, 0) + "</g>" + s.slice(r1); }
  return s.slice(0, i0) + sack + s.slice(i1);
}
/* it walks, dodges, hits and falls like the Goblin of the dungeons */
UNITART.goblin = { n: "Treasure Goblin", gu: 1, loot: 1, mk: lootGoblin };
[ATK, DEFN, DIE, MOVE, COME].forEach(function (T) { T.goblin = T.ggoblin; });
