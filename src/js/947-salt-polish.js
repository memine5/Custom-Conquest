/* ===== Salt effects, reworked per size (request BR): each picture reads its tier (FXT.t: 1 Small, 2 Medium, 3 Big) =====
   The eyes-and-tentacles pictures of 938/939 stay as the base; each size scales them and adds its own deep-water layers:
   Small = the base alone with a few bubbles, Medium = second layer (ripples, eye ring), Big = largest, with a dark stain,
   drifting motes and a lasting ring of eyes. Salt cards are hand-made, so the generic scale and extras (942) skip them. */
var FXSALT = {};
function fxsaT() {
  return FXT ? FXT.t : 2;
}
/* bubbles rising */
function fxsaBubbles(g, x, y, n, spread, an, dl) {
  for (var i = 0; i < n; i++) {
    var b = mfx(g, "circle", { cx: x + rnd(-spread, spread), cy: y + rnd(0, 10), r: rnd(1.2, 3.2), fill: "none", stroke: "#bff5e6", "stroke-width": 1, opacity: 0 });
    an(b, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 0.85, offset: 0.25 }, { opacity: 0, transform: "translate(" + rnd(-5, 5).toFixed(0) + "px," + -rnd(22, 40).toFixed(0) + "px)" }], { duration: rnd(1200, 1900), delay: (dl || 0) + rnd(0, 600), easing: "ease-out" });
  }
}
/* flat ripples spreading on the water */
function fxsaRipples(g, x, y, n, r, an, dl) {
  for (var i = 0; i < n; i++) {
    var e = mfx(g, "ellipse", { cx: x, cy: y + 6, rx: 6, ry: 3, fill: "none", stroke: "#8fd8e8", "stroke-width": 1.6, opacity: 0 });
    an(e, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 0.8, offset: 0.2 }, { opacity: 0, transform: "scale(" + (r / 6).toFixed(1) + ")" }], { duration: 1600, delay: (dl || 0) + i * 260, easing: "ease-out" });
  }
}
/* a dark stain that spreads on the water and slowly fades */
function fxsaStain(g, x, y, r, an, dl) {
  var e = mfx(g, "ellipse", { cx: x, cy: y + 6, rx: r, ry: r * 0.55, fill: "#06231c", opacity: 0 });
  an(e, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 0.6, transform: "scale(1)", offset: 0.2 }, { opacity: 0.5, offset: 0.7 }, { opacity: 0 }], { duration: 3200, delay: dl || 0, easing: "ease-out" });
}
/* pale motes drifting up through the water */
function fxsaMotes(g, x, y, n, spread, an, dl) {
  for (var i = 0; i < n; i++) {
    var m = mfx(g, "circle", { cx: x + rnd(-spread, spread), cy: y + rnd(-6, 12), r: rnd(0.8, 1.6), fill: pk(["#8ff0d0", "#bff5e6", "#5fb3b3"]), opacity: 0 });
    an(m, [{ opacity: 0, transform: "translate(0,0)" }, { opacity: 0.9, offset: 0.25 }, { opacity: 0, transform: "translate(" + rnd(-12, 12).toFixed(0) + "px," + -rnd(18, 38).toFixed(0) + "px)" }], { duration: rnd(1800, 2800), delay: (dl || 0) + rnd(0, 900), easing: "ease-out" });
  }
}
/* wrap a base picture: scale it by size and add the size's layers */
function fxsaWrap(cid, opt) {
  opt = opt || {};
  var base = FXKIT[cid];
  FXSALT[cid] = base;
  FXNOSC[cid] = 1;
  FXKIT[cid] = function (g, x, y, an, fx, si) {
    var t = fxsaT(),
      S = [0.85, 1.12, 1.45][t - 1],
      h = mfx(g, "g", { transform: "translate(" + x + " " + y + ") scale(" + S + ") translate(" + -x + " " + -y + ")" }),
      k = opt.k || 1;
    base(h, x, y, an, fx, si);
    var dl = opt.dl || 0;
    fxsaBubbles(g, x, y, [3, 7, 12][t - 1] * k, [16, 24, 34][t - 1], an, dl + 100);
    if (t >= 2) {
      fxsaRipples(g, x, y, t === 3 ? 3 : 2, [40, 56][t - 2], an, dl + 200);
      if (!opt.noEyes) sthEyeRing(g, x, y, t === 3 ? 6 : 4, t === 3 ? 44 : 34, an, dl + 500, opt.col || "#8ff0d0");
    }
    if (t === 3) {
      fxsaStain(g, x, y, 40, an, dl + 300);
      fxsaMotes(g, x, y, 12, 40, an, dl + 600);
      fxRing(g, x, y, 12, 92, an, dl + 400, "#8ff0d0", 3, 1300);
      if (si === 0) {
        var dim = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#020807", opacity: 0 });
        an(dim, [{ opacity: 0 }, { opacity: 0.32, offset: 0.2 }, { opacity: 0.32, offset: 0.6 }, { opacity: 0 }], { duration: 2000, delay: 0 });
        if (fxDeals(cid)) fxShake(5, 600, 250);
      }
    }
  };
}
[
  ["sleet-abyssal-aid", {}],
  ["sleet-deep-ones-landing", { noEyes: 1 }],
  ["sleet-tsunami", { noEyes: 1 }],
  ["sleet-tentacle-snare", {}],
  ["sleet-frozen-gaze", { noEyes: 1 }],
  ["sleet-whispering-blizzard", { noEyes: 1 }],
  ["sleet-iceberg", { noEyes: 1 }],
  ["sleet-gift-of-the-deep", { noEyes: 1 }],
  ["sleet-trawl", {}],
  ["sleet-spreading-madness", { col: "#c88cff", noEyes: 1 }],
  ["sleet-siren-song", {}],
  ["sleet-delirium", { col: "#c88cff", noEyes: 1 }],
  ["sleet-drowned-dominion", { noEyes: 1 }],
  ["sleet-sea-monster", { noEyes: 1 }]
].forEach(function (a) {
  fxsaWrap(a[0], a[1]);
});
/* Abyssal Ascension (played) is always Big (Lasting); the evolution stages and the awakening are drawn by 938 */
fxsaWrap("sleet-abyssal-ascension", { noEyes: 1 });
window.RealmSaltPolish = { T: fxsaT, wrapped: FXSALT, bubbles: fxsaBubbles, stain: fxsaStain };
