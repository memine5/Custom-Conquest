/* ===== Stars effects, reworked per size (request BW) =====
   Stars draws its map effects in starSpecial (510) with the deck's own helpers. This wrapper reads the size (1 Small, 2 Medium, 3 Big),
   draws the card's own picture inside a group scaled around the card's focus space (single-space cards) and adds the size's layers:
   Small = the picture alone, Medium = + a twinkle ring and sparkles, Big = + a dim, a second ring and drifting glitter.
   Shooting Star / Meteor Shower scale by the hits rolled; Starfall by the number of spaces. Shake only if a Big card deals damage. */
var STRS = [0.85, 1.1, 1.45];
/* where a card's picture is centred: pts = focus spaces (map points), one = true when the picture is a single spot that can be scaled */
function strFocus(cid, fx) {
  var q = fx.q || {},
    x = fx.x || {},
    me = sHome(fx.k),
    pts = [],
    one = true;
  function add(p) {
    if (p) pts.push(p);
  }
  if (cid === "stars-shooting-star" || cid === "stars-meteor-shower") add(sP(q.s_hit));
  else if (cid === "stars-black-hole") add(sP(q.s_bh));
  else if (cid === "stars-starlance") add(sP(q.s_lt));
  else if (cid === "stars-wormhole") {
    add(sP(q.s_w1));
    add(sP(q.s_w2));
    one = false;
  } else if (cid === "stars-moonlit-path") {
    add(sP(q.s_grp));
    add(sP(q.s_to));
    one = false;
  } else if (cid === "stars-constellation") {
    [q.s_c1, q.s_c2, q.s_c3].forEach(function (v) {
      if (v !== undefined && v !== "") add(sP(v));
    });
    one = false;
  } else if (cid === "stars-supernova" || cid === "stars-starfall") {
    (fx.at || []).slice(0, 8).forEach(function (n) {
      add(sP(n));
    });
    one = false;
  } else add(me);
  return { pts: pts, one: one };
}
function strRing(L, p, r, dl, col) {
  var e = mfx(L, "circle", { cx: p[0], cy: p[1], r: 6, fill: "none", stroke: col || SPK2, "stroke-width": 2, opacity: 0 });
  sAn(e, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 0.9, offset: 0.2 }, { opacity: 0, transform: "scale(" + (r / 6).toFixed(1) + ")" }], { duration: 1400, delay: dl || 0, easing: "ease-out" });
  e.style.transformBox = "fill-box";
  e.style.transformOrigin = "center";
  sRm(e, (dl || 0) + 1500);
}
function strDim(L, ms) {
  var d = mfx(L, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#0a0720", opacity: 0 });
  sAn(d, [{ opacity: 0 }, { opacity: 0.32, offset: 0.2 }, { opacity: 0.32, offset: 0.6 }, { opacity: 0 }], { duration: ms || 2200 });
  sRm(d, (ms || 2200) + 100);
}
/* the size's own layers on one spot */
function strExtras(L, p, i, t) {
  if (t < 2) return;
  var dl = i * 120,
    n = t === 3 ? 10 : 5,
    k;
  strRing(L, p, t === 3 ? 62 : 44, dl + 150);
  for (k = 0; k < n; k++) sTwinkle(L, p[0] + rnd(-34, 34), p[1] + rnd(-30, 20), rnd(1.6, 3), dl + rnd(100, 1100), k % 2 ? SPK2 : "#fff");
  if (t === 3) {
    strRing(L, p, 96, dl + 380, SPK);
    sBurst(L, p[0], p[1], 8, 40, dl + 250, 1);
  }
}
function strT(cid, fx) {
  return FXT ? FXT.t : fxTier(cid, fx || {}, "play");
}
var STRP = {};
(function () {
  var s0 = starSpecial,
    pf0 = pfxTop;
  starSpecial = function (fx) {
    var cid = fx && fx.cid;
    if (!cid || cid.indexOf("stars-") !== 0 || !G) return s0.apply(this, arguments);
    var L = pf0() || polLayer();
    if (!L) return;
    var t = strT(cid, fx),
      fo = strFocus(cid, fx),
      sw = false;
    if (fo.one && fo.pts[0]) {
      var g = stpG(L, fo.pts[0], STRS[t - 1]);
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
        strExtras(L, p, i, t);
      });
      if (t === 3 && fo.pts.length) {
        strDim(L, 2200);
        if (fxDeals(cid)) fxShake(4, 500, 250);
      }
    } catch (e) {}
  };
  /* Shooting Star and Meteor Shower scale by the hits rolled (1, 2-3, 4) */
  var fp0 = fxPlays;
  fxPlays = function (cid) {
    if (cid === "stars-shooting-star" || cid === "stars-meteor-shower") return [1, 2, 3];
    return fp0.apply(this, arguments);
  };
})();
if (window.RealmSparkPolish) window.RealmSparkPolish.plays = fxPlays;
window.RealmStarsPolish = { T: strT, focus: strFocus, special: function (fx) { return starSpecial(fx); } };
