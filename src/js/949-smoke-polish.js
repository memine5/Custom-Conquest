/* ===== Smoke effects, reworked per size (request BS): each picture reads its tier (FXT.t: 1 Small, 2 Medium, 3 Big) =====
   The pictures of 929 stay as the base; each size scales them and adds its own smoke layers:
   Small = the base with a few extra puffs, Medium = a second layer of puffs and a dark ring, Big = widest, with a dim,
   a dark wave and lingering haze. Smoke cards are hand-made, so the generic scale and extras (942) skip them.
   Backstab and Assassinate are drawn per size by hand (Small = cast, Medium = the strike). No Smoke card shakes the map. */
var FXSMOKE = {};
function fxsmT() {
  return FXT ? FXT.t : 2;
}
/* layered violet-black puffs rising */
function fxsmPuffs(g, x, y, n, spread, rise, an, dl) {
  fxWisps(g, x, y, n, an, dl || 0, spread, rise, ["#2b2438", "#3c3150", "#6a5a8a", "#1c1726"]);
}
/* a dark ring of smoke that spreads over the ground */
function fxsmRing(g, x, y, r, an, dl) {
  var e = mfx(g, "ellipse", { cx: x, cy: y + 6, rx: 8, ry: 4, fill: "none", stroke: "#6a5a8a", "stroke-width": 3, opacity: 0 });
  an(e, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 0.85, offset: 0.2 }, { opacity: 0, transform: "scale(" + (r / 8).toFixed(1) + ")" }], { duration: 1500, delay: dl || 0, easing: "ease-out" });
}
/* a flat dark wave that rolls out and thins */
function fxsmWave(g, x, y, r, an, dl) {
  var e = mfx(g, "ellipse", { cx: x, cy: y + 4, rx: 10, ry: 6, fill: "#1c1726", opacity: 0 });
  an(e, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 0.6, offset: 0.25 }, { opacity: 0, transform: "scale(" + (r / 10).toFixed(1) + ")" }], { duration: 2000, delay: dl || 0, easing: "ease-out" });
}
/* pale haze left hanging, fading out */
function fxsmHaze(g, x, y, r, an, dl) {
  var e = mfx(g, "ellipse", { cx: x, cy: y + 2, rx: r, ry: r * 0.6, fill: "#6a5a8a", opacity: 0 });
  an(e, [{ opacity: 0, transform: "scale(.5)" }, { opacity: 0.35, transform: "scale(1)", offset: 0.25 }, { opacity: 0.25, offset: 0.7 }, { opacity: 0 }], { duration: 3000, delay: dl || 0, easing: "ease-out" });
}
function fxsmDim(g, an, dur) {
  var dim = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#0a0713", opacity: 0 });
  an(dim, [{ opacity: 0 }, { opacity: 0.3, offset: 0.2 }, { opacity: 0.3, offset: 0.6 }, { opacity: 0 }], { duration: dur || 2000, delay: 0 });
}
/* wrap a base picture: scale it by size and add the size's layers; opt.extra(g,x,y,an,t) adds the card's own parts */
function fxsmWrap(cid, opt) {
  opt = opt || {};
  var base = opt.noBase ? function () {} : FXKIT[cid];
  FXSMOKE[cid] = FXKIT[cid];
  FXNOSC[cid] = 1;
  FXKIT[cid] = function (g, x, y, an, fx, si) {
    var t = fxsmT(),
      S = [0.9, 1.15, 1.45][t - 1],
      h = mfx(g, "g", { transform: "translate(" + x + " " + y + ") scale(" + S + ") translate(" + -x + " " + -y + ")" });
    base(h, x, y, an, fx, si);
    if (opt.extra) opt.extra(g, x, y, an, t, si);
    fxsmPuffs(g, x, y, [3, 7, 12][t - 1], [14, 22, 34][t - 1], [22, 32, 46][t - 1], an, 120);
    if (t >= 2) {
      fxsmRing(g, x, y, [0, 40, 56][t - 1], an, 200);
      fxsmPuffs(g, x, y, 6, 26, 40, an, 500);
    }
    if (t === 3) {
      fxsmWave(g, x, y, 90, an, 100);
      fxsmHaze(g, x, y, 42, an, 500);
      if (si === 0) fxsmDim(g, an, 2000);
    }
  };
}
/* Backstab: cast = a glint in the dark; the strike = the blade slash from behind */
FXSMOKE["smoke-backstab"] = FXKIT["smoke-backstab"];
FXNOSC["smoke-backstab"] = 1;
FXKIT["smoke-backstab"] = function (g, x, y, an) {
  var t = fxsmT();
  fxsmPuffs(g, x, y, t === 1 ? 4 : 8, t === 1 ? 14 : 24, 28, an, 0);
  if (t === 1) {
    fxFlash(g, x, y, 10, an, 250, "#cfc6e8", 500);
    fxBlade(g, x, y - 4, -0.6, an, 300, "#cfc6e8");
    return;
  }
  fxBlade(g, x, y, -0.6, an, 250);
  fxBlade(g, x + 4, y + 2, 0.5, an, 420);
  fxFlash(g, x, y, 22, an, 300, "#ffffff", 350);
  fxsmRing(g, x, y, 44, an, 300);
};
/* Assassinate: cast = a red eye opens in the haze; the strike = quick blade flashes over the hidden units */
FXSMOKE["smoke-assassinate"] = FXKIT["smoke-assassinate"];
FXNOSC["smoke-assassinate"] = 1;
FXKIT["smoke-assassinate"] = function (g, x, y, an) {
  var t = fxsmT();
  fxsmPuffs(g, x, y, t === 1 ? 4 : 8, t === 1 ? 14 : 24, 28, an, 0);
  fxEye(g, x, y - 20, t === 1 ? 0.7 : 0.95, an, 100, "#ff5a6a");
  if (t === 1) return;
  for (var i = 0; i < 5; i++) fxBlade(g, x + rnd(-10, 10), y + rnd(-6, 6), -1.1 + i * 0.6, an, 200 + i * 170);
  fxFlash(g, x, y, 20, an, 1000, "#ffffff", 300);
  fxsmRing(g, x, y, 46, an, 1000);
};
[
  ["smoke-shroud-of-night", { extra: function (g, x, y, an, t) { fxsmWave(g, x, y, [60, 80, 100][t - 1], an, 0); } }],
  ["smoke-smoke-bomb", {}],
  ["smoke-creeping-shadow", {}],
  ["smoke-smoke-trail", { extra: function (g, x, y, an, t) { for (var i = 0; i < t + 2; i++) fxsmPuffs(g, x - 36 + i * 14, y + 6 - Math.sin(i) * 8, 1, 4, 20, an, i * 90); } }],
  ["smoke-choking-smoke", { extra: function (g, x, y, an, t) { fxsmRing(g, x, y, 46, an, 100); fxFlash(g, x, y, 14, an, 100, "#6a7a4a", 700); } }],
  ["smoke-shadow-walk", {}],
  ["smoke-night-wind", {}],
  ["smoke-vanish", {}],
  ["smoke-shadow-step", {}],
  ["smoke-shadow-leap", {}],
  ["smoke-cloak-of-shadows", {}],
  ["smoke-watching-eyes", { noBase: 1, extra: function (g, x, y, an, t) { fxFlash(g, x, y, 16, an, 200, "#9a5ac8", 900); } }],
  ["smoke-jumpscare", { extra: function (g, x, y, an, t) { fxFlash(g, x, y, 18, an, 420, "#ffffff", 250); } }],
  ["smoke-thieves-cut", {}],
  ["smoke-twin-shadows", {}]
].forEach(function (a) {
  fxsmWrap(a[0], a[1]);
});
window.RealmSmokePolish = { T: fxsmT, wrapped: FXSMOKE, puffs: fxsmPuffs };
