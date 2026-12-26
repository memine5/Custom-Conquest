/* ===== Blood effects, reworked per size (request BY) =====
   Blood draws its map effects in bloodSpecial (370: explosions, cover, gate, Fresh Meat) and the blood pool in mapFx (340).
   This wrapper keeps those pictures and adds the size's layers on top (like Fate): Small = the picture alone, Medium = a blood ring,
   splashing drops and a double heartbeat pulse, Big = + a dim, a turning ritual sigil, a second ring and a rising red mist.
   No Blood card deals damage on the map, so nothing shakes. */
var FXBR = ["#9b111e", "#c0392b", "#7a0a10", "#d9534f"];
function fxbT(cid, fx) {
  return FXT ? FXT.t : fxTier(cid, fx || {}, "play");
}
function fxbFocus(fx) {
  var n = (fx.at || [])[0],
    p = n != null && cells[n] ? cells[n].p : sHome(fx.k);
  return p || null;
}
/* a ritual sigil: a thin circle with spokes that turns slowly */
function fxbSigil(g, x, y, r, an, dl) {
  var s = mfx(g, "g", { opacity: 0 });
  mfx(s, "circle", { cx: x, cy: y, r: r, fill: "none", stroke: "#9b111e", "stroke-width": 1.6 });
  mfx(s, "circle", { cx: x, cy: y, r: r * 0.62, fill: "none", stroke: "#c0392b", "stroke-width": 1 });
  for (var i = 0; i < 6; i++) {
    var a = (i / 6) * 6.2832;
    mfx(s, "line", { x1: x + Math.cos(a) * r * 0.62, y1: y + Math.sin(a) * r * 0.62, x2: x + Math.cos(a + 2.094) * r * 0.62, y2: y + Math.sin(a + 2.094) * r * 0.62, stroke: "#c0392b", "stroke-width": 1 });
  }
  s.style.transformBox = "view-box";
  s.style.transformBox = "view-box";
  s.style.transformOrigin = x + "px " + y + "px";
  an(s, [{ opacity: 0, transform: "rotate(0deg) scale(.5)" }, { opacity: 0.9, transform: "rotate(90deg) scale(1)", offset: 0.25 }, { opacity: 0.8, transform: "rotate(200deg) scale(1)", offset: 0.7 }, { opacity: 0, transform: "rotate(260deg) scale(1.1)" }], { duration: 2200, delay: dl || 0, easing: "ease-out" });
}
/* drops that splash up and fall back */
function fxbDrops(g, x, y, n, an, dl) {
  for (var i = 0; i < n; i++) {
    var a = rnd(-2.5, -0.65),
      d = rnd(16, 34),
      e = mfx(g, "circle", { cx: x, cy: y, r: rnd(1.4, 3), fill: pk(FXBR), opacity: 0 });
    an(e, [{ transform: "translate(0,0)", opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: "translate(" + (Math.cos(a) * d).toFixed(1) + "px," + (Math.sin(a) * d).toFixed(1) + "px)", opacity: 1, offset: 0.5 }, { transform: "translate(" + (Math.cos(a) * d * 1.2).toFixed(1) + "px," + (Math.sin(a) * d + 22).toFixed(1) + "px)", opacity: 0 }], { duration: rnd(900, 1300), delay: (dl || 0) + i * 40, easing: "ease-out" });
  }
}
function fxbExtras(L, p, t) {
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
  fxRing(g, x, y, 8, t === 3 ? 60 : 44, an, 150, "#9b111e", 3, 1100);
  fxbDrops(g, x, y, t === 3 ? 14 : 8, an, 200);
  /* the heartbeat: two quick pulses */
  fxRing(g, x, y, 6, 30, an, 500, "#c0392b", 2, 600);
  fxRing(g, x, y, 6, 34, an, 700, "#c0392b", 2, 600);
  if (t === 3) {
    var dim = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#1a0306", opacity: 0 });
    an(dim, [{ opacity: 0 }, { opacity: 0.34, offset: 0.2 }, { opacity: 0.34, offset: 0.6 }, { opacity: 0 }], { duration: 2600 });
    fxbSigil(g, x, y + 8, 40, an, 100);
    fxRing(g, x, y, 8, 92, an, 450, "#7a0a10", 2, 1400);
    fxWisps(g, x, y, 6, an, 300, 26, 44, ["#5e0910", "#7a0a10", "#3a0508"]);
  }
}
(function () {
  var m0 = mapFx;
  mapFx = function (fx) {
    m0.apply(this, arguments);
    var cid = fx && fx.cid;
    if (!cid || cid.indexOf("blood-") !== 0 || !G || reduceMo()) return;
    try {
      var L = polLayer(),
        p = fxbFocus(fx);
      /* the ritual circle (530) is traced first and the effect starts BPDL later, so the size layers wait for it too */
      var t = fxbT(cid, fx);
      if (L && p)
        setTimeout(function () {
          try {
            fxbExtras(L, p, t);
          } catch (e) {}
        }, typeof BPDL === "number" ? BPDL : 0);
    } catch (e) {}
  };
})();
window.RealmBloodPolish = { T: fxbT, focus: fxbFocus, extras: fxbExtras };
