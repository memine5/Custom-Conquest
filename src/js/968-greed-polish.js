/* ===== Greed effects, reworked per size (request BZ) =====
   Greed draws its map effects in mapFx (340: a coin burst), greedSpecial / greedSpecial2 (380, 390: coin flights, graphs, crates).
   This wrapper keeps those pictures and adds the size's layers on top (like Blood): Small = the picture alone, Medium = a gold
   ring, a coin burst and glints, Big = + a dim, golden rays, a second ring and a coin rain. Nothing shakes (no Greed card deals damage). */
var FXGC = ["#f1c40f", "#d4ac0d", "#ffe27a", "#fff3b0"];
function fxgT(cid, fx) {
  return FXT ? FXT.t : fxTier(cid, fx || {}, "play");
}
function fxgFocus(fx) {
  var n = (fx.at || [])[0],
    p = n != null && cells[n] ? cells[n].p : sHome(fx.k);
  return p || null;
}
/* golden rays that flare out */
function fxgRays(g, x, y, n, r, an, dl) {
  for (var i = 0; i < n; i++) {
    var a = (i / n) * 6.2832,
      e = mfx(g, "line", { x1: x + Math.cos(a) * 8, y1: y + Math.sin(a) * 8, x2: x + Math.cos(a) * r, y2: y + Math.sin(a) * r, stroke: pk(FXGC), "stroke-width": 2, "stroke-linecap": "round", opacity: 0 });
    e.style.transformBox = "fill-box";
    e.style.transformOrigin = "center";
    an(e, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 0.9, offset: 0.25 }, { opacity: 0, transform: "scale(1.2)" }], { duration: 1100, delay: (dl || 0) + i * 25, easing: "ease-out" });
  }
}
/* coins falling like rain */
function fxgRain(g, x, y, n, spread, an, dl) {
  for (var i = 0; i < n; i++) {
    var cx = x + rnd(-spread, spread),
      c = mfx(g, "circle", { cx: cx, cy: y - 40, r: rnd(2.6, 3.8), fill: pk(FXGC), stroke: "#9a7d0a", "stroke-width": 0.8, opacity: 0 });
    an(c, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, offset: 0.15 }, { opacity: 1, transform: "translateY(" + rnd(40, 58).toFixed(0) + "px)", offset: 0.8 }, { opacity: 0, transform: "translateY(" + rnd(44, 62).toFixed(0) + "px)" }], { duration: rnd(900, 1300), delay: (dl || 0) + rnd(0, 700), easing: "ease-in" });
  }
}
function fxgExtras(L, p, t) {
  if (t < 2) return;
  var g = mfx(L, "g", { "pointer-events": "none" }),
    an = function (e, kf, o) {
      o.fill = "both";
      o.delay = o.delay || 0;
      if (e.animate) e.animate(kf, o);
    },
    x = p[0],
    y = p[1];
  setTimeout(function () {
    g.remove();
  }, 4200);
  fxRing(g, x, y, 8, t === 3 ? 60 : 44, an, 150, "#f1c40f", 3, 1100);
  fxCoins(g, x, y, t === 3 ? 12 : 7, an, 200);
  fxSparks(g, x, y, t === 3 ? 14 : 8, an, 250, 40, ["#fff3b0", "#ffe27a", "#f1c40f"]);
  if (t === 3) {
    var dim = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#1e1604", opacity: 0 });
    an(dim, [{ opacity: 0 }, { opacity: 0.32, offset: 0.2 }, { opacity: 0.32, offset: 0.6 }, { opacity: 0 }], { duration: 2600 });
    fxgRays(g, x, y, 14, 64, an, 100);
    fxRing(g, x, y, 8, 92, an, 450, "#ffe27a", 2, 1400);
    fxgRain(g, x, y, 16, 46, an, 400);
  }
}
(function () {
  var m0 = mapFx;
  mapFx = function (fx) {
    m0.apply(this, arguments);
    var cid = fx && fx.cid;
    if (!cid || cid.indexOf("greed-") !== 0 || !G || reduceMo()) return;
    try {
      var L = polLayer(),
        p = fxgFocus(fx);
      if (L && p) fxgExtras(L, p, fxgT(cid, fx));
    } catch (e) {}
  };
})();
window.RealmGreedPolish = { T: fxgT, focus: fxgFocus, extras: fxgExtras };
