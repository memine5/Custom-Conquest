/* ===== Illusion effects, reworked per size (request BX) =====
   Illusion draws its map effects in illusionSpecial (550). This wrapper reads the size (1 Small, 2 Medium, 3 Big), draws the card's own
   picture inside a group scaled around the card's focus space (single-spot cards) and adds the size's layers:
   Small = the picture alone, Medium = + a violet ring, sparkles and a puff pop, Big = + a dim, a second ring and a curtain of puffs.
   Encore! plays the copied card's own picture, so it is passed through. No Illusion card deals damage, so nothing shakes. */
var ILS = [0.85, 1.1, 1.45];
function ilpFocus(cid, fx) {
  var pts = [],
    me = sHome(fx.k),
    one = true;
  if (cid === "illusion-glamor" || cid === "illusion-parlour-game" || cid === "illusion-pick-a-card" || cid === "illusion-mind-reader") {
    if (me) pts.push(me);
  } else if (cid === "illusion-smoke-and-mirrors") {
    (fx.at || []).slice(0, 8).forEach(function (n) {
      var p = sP(n);
      if (p) pts.push(p);
    });
    one = false;
  } else {
    var list = cid === "illusion-hall-of-mirrors" && fx.x && fx.x.sp ? fx.x.sp : fx.at;
    (list || []).slice(0, 8).forEach(function (n) {
      var p = sP(n);
      if (p) pts.push(p);
    });
  }
  return { pts: pts, one: one && pts.length === 1 };
}
function ilpRing(L, p, r, dl, col) {
  var e = mfx(L, "circle", { cx: p[0], cy: p[1], r: 6, fill: "none", stroke: col || ILV, "stroke-width": 2, opacity: 0 });
  sAn(e, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 0.9, offset: 0.2 }, { opacity: 0, transform: "scale(" + (r / 6).toFixed(1) + ")" }], { duration: 1300, delay: dl || 0, easing: "ease-out" });
  e.style.transformBox = "fill-box";
  e.style.transformOrigin = "center";
  sRm(e, (dl || 0) + 1400);
}
function ilpDim(L, ms) {
  var d = mfx(L, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#120c1e", opacity: 0 });
  sAn(d, [{ opacity: 0 }, { opacity: 0.32, offset: 0.2 }, { opacity: 0.32, offset: 0.6 }, { opacity: 0 }], { duration: ms || 2200 });
  sRm(d, (ms || 2200) + 100);
}
function ilpExtras(L, p, i, t) {
  if (t < 2) return;
  var dl = i * 120,
    n = t === 3 ? 9 : 5,
    k;
  ilpRing(L, p, t === 3 ? 60 : 42, dl + 150);
  for (k = 0; k < n; k++) sTwinkle(L, p[0] + rnd(-30, 30), p[1] + rnd(-28, 16), rnd(1.6, 2.8), dl + rnd(100, 1000), pk(["#fff", ILV, "#ffe9a8"]));
  ilPuff(L, p[0] + 14, p[1] - 4, dl + 500, t === 3 ? 1.2 : 0.8);
  if (t === 3) {
    ilpRing(L, p, 92, dl + 380, "#ffe9a8");
    ilPuff(L, p[0] - 16, p[1] + 2, dl + 650, 1.1);
  }
}
function ilpT(cid, fx) {
  return FXT ? FXT.t : fxTier(cid, fx || {}, "play");
}
(function () {
  var s0 = illusionSpecial,
    pf0 = pfxTop;
  illusionSpecial = function (fx) {
    var cid = fx && fx.cid;
    if (!cid || cid.indexOf("illusion-") !== 0 || cid === "illusion-encore" || !G) return s0.apply(this, arguments);
    var L = pf0() || polLayer();
    if (!L) return;
    var t = ilpT(cid, fx),
      fo = ilpFocus(cid, fx),
      sw = false;
    if (fo.one) {
      var g = stpG(L, fo.pts[0], ILS[t - 1]);
      pfxTop = function () {
        return g;
      };
      sw = true;
    }
    try {
      s0.apply(this, arguments);
    } finally {
      if (sw) pfxTop = pf0;
    }
    try {
      fo.pts.slice(0, 8).forEach(function (p, i) {
        ilpExtras(L, p, i, t);
      });
      if (t === 3 && fo.pts.length) ilpDim(L, 2400);
    } catch (e) {}
  };
})();
window.RealmIllusionPolish = { T: ilpT, focus: ilpFocus, special: function (fx) { return illusionSpecial(fx); } };
