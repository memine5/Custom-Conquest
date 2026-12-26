/* ===== Fate effects, reworked per size (request BX) =====
   Fate's pictures are spread over mfsSpecial (440), the 350 card effects and the generic glitch burst, mostly token and cell glitches
   that follow the game state. So the size is added as a layer on top of the card's own picture (wrapper on mfsSpecial):
   Small = the picture alone, Medium = + a pink/cyan glitch ring, glitch slices and clock ticks, Big (Rewind) = + a dim,
   a clock face whose hand sweeps backwards and more glitch slices. Nothing shakes (no Fate card deals damage). */
function ftFocus(cid, fx) {
  var q = fx.q || {},
    n = q.bbat !== undefined ? q.bbat : q.dun !== undefined ? q.dun : q.own !== undefined ? q.own : (fx.at || [])[0],
    p = cells[+n] && !fogged(+n) ? sP(+n) : null;
  return p || sHome(fx.k) || null;
}
function ftRing(L, p, r, dl) {
  [["#ff00c8", -3], ["#00ffff", 3]].forEach(function (c, i) {
    var e = mfx(L, "circle", { cx: p[0] + c[1], cy: p[1], r: 6, fill: "none", stroke: c[0], "stroke-width": 2, opacity: 0 });
    sAn(e, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 0.8, offset: 0.2 }, { opacity: 0, transform: "scale(" + (r / 6).toFixed(1) + ")" }], { duration: 1200, delay: (dl || 0) + i * 60, easing: "steps(8,end)" });
    e.style.transformBox = "fill-box";
    e.style.transformOrigin = "center";
    sRm(e, (dl || 0) + 1400);
  });
}
/* a clock face whose hand sweeps backwards */
function ftClock(L, p, sc, dl) {
  var g = mfx(L, "g", { opacity: 0 });
  mfx(g, "circle", { cx: p[0], cy: p[1], r: 22 * sc, fill: "rgba(10,10,30,.55)", stroke: "#f2f2f2", "stroke-width": 1.6 });
  for (var i = 0; i < 12; i++) {
    var a = (i * Math.PI) / 6;
    mfx(g, "line", { x1: p[0] + Math.sin(a) * 18 * sc, y1: p[1] - Math.cos(a) * 18 * sc, x2: p[0] + Math.sin(a) * 21 * sc, y2: p[1] - Math.cos(a) * 21 * sc, stroke: "#f2f2f2", "stroke-width": 1.2 });
  }
  var hand = mfx(g, "line", { x1: p[0], y1: p[1], x2: p[0], y2: p[1] - 16 * sc, stroke: "#ff00c8", "stroke-width": 2, "stroke-linecap": "round" });
  hand.style.transformBox = "view-box";
  hand.style.transformBox = "view-box";
  hand.style.transformOrigin = p[0] + "px " + p[1] + "px";
  sAn(g, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 2200, delay: dl || 0 });
  sAn(hand, [{ transform: "rotate(0deg)" }, { transform: "rotate(-720deg)" }], { duration: 2000, delay: (dl || 0) + 100, easing: "ease-in-out" });
  sRm(g, (dl || 0) + 2400);
}
function ftDim(L, ms) {
  var d = mfx(L, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#0a0a1e", opacity: 0 });
  sAn(d, [{ opacity: 0 }, { opacity: 0.34, offset: 0.2 }, { opacity: 0.34, offset: 0.65 }, { opacity: 0 }], { duration: ms || 2400 });
  sRm(d, (ms || 2400) + 100);
}
function ftExtras(L, p, t) {
  if (t < 2) return;
  ftRing(L, p, t === 3 ? 66 : 46, 150);
  glitchBurst(L, p[0], p[1], 200);
  if (t === 3) {
    ftRing(L, p, 100, 450);
    glitchBurst(L, p[0], p[1], 650);
    glitchBurst(L, p[0] + 14, p[1] - 10, 900);
    ftDim(L, 2400);
    ftClock(L, p, 1.3, 200);
  }
}
function ftT(cid, fx) {
  return FXT ? FXT.t : fxTier(cid, fx || {}, "play");
}
(function () {
  var m0 = mfsSpecial;
  mfsSpecial = function (fx) {
    m0.apply(this, arguments);
    var cid = fx && fx.cid;
    if (!cid || cid.indexOf("fate-") !== 0 || !G || reduceMo()) return;
    try {
      var L = pfxTop() || polLayer(),
        p = ftFocus(cid, fx),
        t = ftT(cid, fx);
      if (L && p) ftExtras(L, p, t);
    } catch (e) {}
  };
})();
window.RealmFatePolish = { T: ftT, focus: ftFocus, special: function (fx) { return mfsSpecial(fx); } };
