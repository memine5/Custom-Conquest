/* ===== Forge effects, reworked per size (request BW) =====
   Forge draws its map effects in forgeSpecial (540). This wrapper reads the size (1 Small, 2 Medium, 3 Big), draws the card's own
   picture inside a group scaled around the card's focus space and adds the size's layers: Small = the picture alone,
   Medium = + a spark shower and a heat ring, Big = + a dim, a molten glow and flying embers. Attachments (Plate, Greaves, Standard,
   Crown) play at the attached group's space and never scale by unit count. */
var FGS = [0.85, 1.1, 1.45];
function fgFocus(cid, fx) {
  var q = fx.q || {},
    x = fx.x || {},
    me = sHome(fx.k),
    pts = [],
    one = true;
  function add(p) {
    if (p) pts.push(p);
  }
  if (FOATT[cid] || cid === "forge-replica" || cid === "forge-reclaim") add(sP((fx.at || [])[0]));
  else if (cid === "forge-tempering") add(sP(q.fo_grp));
  else if (cid === "forge-blunted-blades" || cid === "forge-corrode") add(sP(q.fo_dun));
  else if (cid === "forge-refit") {
    add(sP(x.fr));
    add(sP(x.to));
    one = false;
  } else add(me);
  return { pts: pts, one: one };
}
function fgRing(L, p, r, dl) {
  var e = mfx(L, "ellipse", { cx: p[0], cy: p[1] + 8, rx: 8, ry: 3.4, fill: "none", stroke: "#ff9a3c", "stroke-width": 2.4, opacity: 0 });
  sAn(e, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 0.9, offset: 0.2 }, { opacity: 0, transform: "scale(" + (r / 8).toFixed(1) + ")" }], { duration: 1200, delay: dl || 0, easing: "ease-out" });
  e.style.transformBox = "fill-box";
  e.style.transformOrigin = "center";
  sRm(e, (dl || 0) + 1300);
}
function fgDim(L, ms) {
  var d = mfx(L, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#1a0a02", opacity: 0 });
  sAn(d, [{ opacity: 0 }, { opacity: 0.34, offset: 0.2 }, { opacity: 0.34, offset: 0.6 }, { opacity: 0 }], { duration: ms || 2200 });
  sRm(d, (ms || 2200) + 100);
}
function fgExtras(L, p, i, t) {
  if (t < 2) return;
  var dl = i * 120;
  foSparks(L, p[0], p[1], t === 3 ? 16 : 8, dl + 120, t === 3 ? 1.4 : 1);
  fgRing(L, p, t === 3 ? 66 : 46, dl + 150);
  if (t === 3) {
    foMolten(L, p[0], p[1] + 8, dl + 250, 1.2);
    fgRing(L, p, 100, dl + 400);
    stDust(L, p[0], p[1] + 6, 6, dl + 300, 1);
  }
}
function fgT(cid, fx) {
  return FXT ? FXT.t : fxTier(cid, fx || {}, "play");
}
(function () {
  var s0 = forgeSpecial,
    pf0 = pfxTop;
  forgeSpecial = function (fx) {
    var cid = fx && fx.cid;
    if (!cid || cid.indexOf("forge-") !== 0 || !G) return s0.apply(this, arguments);
    var L = pf0() || polLayer();
    if (!L) return;
    var t = fgT(cid, fx),
      fo = fgFocus(cid, fx),
      sw = false;
    if (fo.one && fo.pts[0]) {
      var g = stpG(L, fo.pts[0], FGS[t - 1]);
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
      fo.pts.slice(0, 4).forEach(function (p, i) {
        fgExtras(L, p, i, t);
      });
      if (t === 3 && fo.pts.length) {
        fgDim(L, 2200);
        if (fxDeals(cid)) fxShake(4, 500, 250);
      }
    } catch (e) {}
  };
})();
window.RealmForgePolish = { T: fgT, focus: fgFocus, special: function (fx) { return forgeSpecial(fx); } };
