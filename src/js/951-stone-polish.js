/* ===== Stone effects, reworked per size (request BT) =====
   Stone's map effects are drawn by stoneSpecial (520, 935) with the Stone helpers, not by FXKIT. This module replaces each card's branch:
   it reads the size (1 Small, 2 Medium, 3 Big), draws the card's own picture at a scale for that size (every space gets its own scaled group)
   and adds the size's layers: Small = the picture alone, Medium = + a dust ring and flying chips, Big = + a dim, a ground-crack ring and more dust.
   The four builds and Demolish are Medium (they are not on the sheet). Nothing here shakes the map except Boiling Oil at Big. */
var STPS = [0.8, 1.1, 1.5];
function stpT(cid, fx) {
  return FXT ? FXT.t : fxTier(cid, fx || {}, "play");
}
/* a group that scales around one point, so every helper can be drawn at the size without a scale argument */
function stpG(L, p, sc) {
  var h = mfx(L, "g", { transform: "translate(" + p[0] + " " + p[1] + ") scale(" + sc + ") translate(" + -p[0] + " " + -p[1] + ")" });
  setTimeout(function () {
    try {
      h.remove();
    } catch (e) {}
  }, 6500);
  return h;
}
/* a ring of cracked ground spreading out */
function stpRing(L, p, r, dl) {
  var e = mfx(L, "ellipse", { cx: p[0], cy: p[1] + 6, rx: 8, ry: 4, fill: "none", stroke: "#8a7a5a", "stroke-width": 3, opacity: 0 });
  sAn(e, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 0.85, offset: 0.2 }, { opacity: 0, transform: "scale(" + (r / 8).toFixed(1) + ")" }], { duration: 1300, delay: dl || 0, easing: "ease-out" });
  sRm(e, (dl || 0) + 1500);
}
function stpDim(L, ms) {
  var d = mfx(L, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#120e08", opacity: 0 });
  sAn(d, [{ opacity: 0 }, { opacity: 0.3, offset: 0.2 }, { opacity: 0.3, offset: 0.6 }, { opacity: 0 }], { duration: ms || 2000 });
  sRm(d, (ms || 2000) + 100);
}
/* the size's own layers on one space */
function stpExtras(L, p, i, t, sc) {
  if (t < 2) return;
  var dl = i * 120;
  stDust(L, p[0], p[1] + 6, t === 3 ? 8 : 5, dl + 100, sc * 0.9);
  stpRing(L, p, t === 3 ? 70 : 50, dl + 150);
  if (t === 3) stChips(L, p[0], p[1], 12, dl + 200, sc);
}
/* one scaled group per space */
function stpEach(L, list, t, fn) {
  var sc = STPS[t - 1];
  (list || []).forEach(function (n, i) {
    var p = sP(n);
    if (!p || i >= 10) return;
    fn(stpG(L, p, sc), p, i, sc);
    stpExtras(L, p, i, t, sc);
  });
  if (t === 3 && (list || []).length) stpDim(L, 2200);
}
var STP = {
  "stone-master-builder": function (L, fx, t, kc) {
    var q = fx.q || {},
      p = sP(q.st_own !== undefined ? q.st_own : homeIdx(fx.k));
    if (!p) return;
    var h = stpG(L, p, STPS[t - 1]);
    magicCircle(h, p[0], p[1] + 4, 15, 0, 2200, STONEC, 1);
    stBlocks(h, p[0], p[1] + 4, 150, 1.2, kc);
    stpExtras(L, p, 0, t, STPS[t - 1]);
    if (t === 3) stpDim(L, 2200);
  },
  "stone-stonemasons": function (L, fx, t, kc) {
    var x = fx.x || {},
      a = sP(x.from),
      b = sP(x.to);
    if (!a || !b) return;
    sbMasons(L, a, b, 0, kc);
  },
  "stone-build-road": function (L, fx, t, kc) {
    ((fx.x || {}).paths || []).forEach(function (pt, i) {
      if (
        pt.every(function (n) {
          return !fogged(n);
        })
      )
        stRoad(roadLayer() || L, pt, i * 200, false, kc);
    });
    var first = ((fx.x || {}).paths || [])[0],
      p = first && sP(first[0]);
    if (p && t >= 2) stpExtras(L, p, 0, t, STPS[t - 1]);
    if (t === 3) stpDim(L, 2600);
  },
  "stone-trench-line": function (L, fx, t) {
    stpEach(L, stCasCells(fx.k).slice(0, 8), t, function (h, p, i) {
      stTrenchFx(h, p[0], p[1], i * 150, 1);
    });
  },
  "stone-garrison": function (L, fx, t, kc) {
    stpEach(L, (fx.x || {}).at || fx.at, t, function (h, p, i) {
      var b = bannerG(h, p[0] + 9, p[1] + 2, kc);
      b.style.transformBox = "fill-box";
      b.style.transformOrigin = "50% 100%";
      sAn(b, [{ transform: "scaleY(0)", opacity: 0 }, { transform: "scaleY(1.1)", opacity: 1, offset: 0.2 }, { transform: "scaleY(1)", opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2400, delay: i * 150 });
      sRm(b, i * 150 + 2500);
      stWallFx(h, p[0], p[1], i * 150, 0.8);
    });
  },
  "stone-annexation": function (L, fx, t, kc) {
    stpEach(L, fx.at, t, function (h, p, i) {
      stPillar(h, p[0], p[1] + 4, i * 120, kc);
    });
  },
  "stone-reinforced-walls": function (L, fx, t) {
    stpEach(L, fx.at, t, function (h, p, i) {
      stWallFx(h, p[0], p[1], i * 140, 1.1, "+2");
    });
  },
  "stone-muster": function (L, fx, t, kc) {
    var q = fx.q || {},
      c = sP(q.st_cas);
    if (!c) return;
    var sc = STPS[t - 1];
    stWallFx(stpG(L, c, sc), c[0], c[1], 0, 1);
    ((fx.x || {}).src || []).forEach(function (n, i) {
      var s = sP(n);
      if (s) stArrow(L, s, c, 200 + i * 120, kc);
    });
    stpExtras(L, c, 0, t, sc);
    if (t === 3) stpDim(L, 2200);
  },
  "stone-unyielding": function (L, fx, t) {
    var sc = STPS[t - 1];
    (fx.at || []).forEach(function (n) {
      var s = sP(n);
      if (s) {
        var h = stpG(L, s, sc);
        stWallFx(h, s[0], s[1], 0, 1.4);
        stChips(h, s[0], s[1] - 8, 12, 250, 1.2);
        stpExtras(L, s, 0, t, sc);
      }
    });
    var q = fx.q || {},
      vc = q.vic && cardById(q.vic),
      vd = vc && deckById(vc.deck);
    ctrFx(
      0,
      0,
      function (L2) {
        counterFx(L2, 0, 0, 0, 1.3, vd && vd.color);
        stWallFx(L2, 0, 4, 700, 2.2);
      },
      2600,
      60,
    );
  },
  "stone-dig-in": function (L, fx, t) {
    stpEach(L, fx.at, t, function (h, p, i) {
      stMoundFx(h, p[0], p[1] + 6, i * 120, 1, "🪏");
    });
  },
  "stone-watchtowers": function (L, fx, t) {
    stpEach(L, fx.at, t, function (h, p, i) {
      stTowerFx(h, p[0], p[1] + 4, i * 200, 1);
    });
  },
  "stone-toll-gates": function (L, fx, t) {
    var me = sHome(fx.k);
    stpEach(L, fx.at, t, function (h, p, i) {
      stWallFx(h, p[0], p[1], i * 120, 0.8);
      if (me) coinFlight(L, p, me, 2, 300 + i * 150);
    });
  },
  "stone-boiling-oil": function (L, fx, t) {
    stpEach(L, fx.at, t, function (h, p, i) {
      stOilFx(h, p[0], p[1], i * 150, 1);
    });
    if (t === 3 && fxDeals("stone-boiling-oil")) fxShake(4, 500, 250);
  },
  "stone-high-ground": function (L, fx, t) {
    stpEach(L, fx.at, t, function (h, p, i) {
      stTowerFx(h, p[0], p[1] + 4, i * 150, 0.8);
      eyeFx(h, p[0], p[1] - 32, i * 150 + 500, "#f5d77a");
    });
  },
  "stone-quarry": function (L, fx, t) {
    var me = sHome(fx.k);
    if (!me) return;
    var sc = STPS[t - 1];
    ctrFx(
      me[0],
      me[1] - 18,
      function (L2) {
        stPickFx(L2, me[0], me[1] - 14, 0, 1.6);
        setTimeout(function () {
          var c1 = cardG(L2, me[0], me[1] - 20, STONEC);
          flyArc(c1, [me[0], me[1] - 20], [me[0] - 16, me[1] + 30], 900, 0, 24, -200);
          var c2 = cardG(L2, me[0], me[1] - 20, STONEC);
          flyArc(c2, [me[0], me[1] - 20], [me[0] + 16, me[1] + 30], 900, 150, 24, 200);
        }, 1200);
      },
      3000,
      60,
    );
    stpExtras(L, me, 0, t, sc);
  },
  "stone-razorwire": function (L, fx, t) {
    stpEach(L, stCasCells(fx.k).slice(0, 8), t, function (h, p, i) {
      stWireFx(h, p[0], p[1], i * 150, 1);
    });
  },
  "stone-entrench": function (L, fx, t) {
    var e = sP((fx.q || {}).st_grp);
    if (!e) return;
    var h = stpG(L, e, STPS[t - 1]);
    stMoundFx(h, e[0], e[1] + 6, 0, 1.2, "🪨");
    stWallFx(h, e[0], e[1] - 4, 500, 0.9);
    stpExtras(L, e, 0, t, STPS[t - 1]);
  },
  "stone-build-fort": function (L, fx, t, kc) {
    var p = sP((fx.q || {}).st_own);
    if (!p) return;
    sbFort(stpG(L, p, STPS[t - 1]), p[0], p[1], 0, 1.2, kc);
    stpExtras(L, p, 0, t, STPS[t - 1]);
    if (t === 3) stpDim(L, 2200);
  },
  "stone-build-wall": function (L, fx, t, kc) {
    var q = fx.q || {},
      n = +q.sl_wt,
      d = 0;
    if (!cells[n]) return;
    slWallAt(fx.k, n).forEach(function (x) {
      slEdge(n, x)
        .slice(0, 6)
        .forEach(function (sg) {
          if (fogged(n) && fogged(x)) return;
          sbWallLine(L, sg[0], sg[1], d, kc);
          if (t >= 2) stDust(L, (sg[0][0] + sg[1][0]) / 2, (sg[0][1] + sg[1][1]) / 2, 4, d + 150, 0.9);
          d += 140;
        });
    });
    var p = sP(n);
    if (p) stpExtras(L, p, 0, t, STPS[t - 1]);
    if (t === 3) stpDim(L, 2400);
  },
  "stone-build-shield": function (L, fx, t, kc) {
    var q = fx.q || {},
      c = +q.sl_dom,
      dm = slDomes().filter(function (z) {
        return z.c === c;
      })[0],
      pts = ((dm && dm.cells) || [c])
        .map(sP)
        .filter(function (x) {
          return x;
        });
    if (!pts.length) return;
    sbShield(L, pts, 0, kc);
    pts.forEach(function (p, i) {
      stpExtras(L, p, i, t, STPS[t - 1]);
    });
    if (t === 3) stpDim(L, 2400);
  },
  "stone-build-pontoon": function (L, fx, t) {
    var q = fx.q || {},
      s = sP(q.sl_sea);
    if (!s) return;
    sbPontoon(L, s[0], s[1], 0, +q.sl_sea);
    stpExtras(L, s, 0, t, STPS[t - 1]);
    if (t === 3) stpDim(L, 2400);
  },
  "stone-demolish": function (L, fx, t) {
    stpEach(L, (fx.at || []).slice(0, 8), t, function (h, p, i) {
      sbDemolish(h, p[0], p[1], i * 120, 1.2);
    });
  }
};
/*WRAP*/
(function () {
  var s0 = stoneSpecial;
  stoneSpecial = function (fx) {
    var cid = fx && fx.cid,
      f = cid && STP[cid];
    if (!f || !G) return s0.apply(this, arguments);
    var L = pfxTop() || polLayer();
    if (!L) return;
    try {
      f(L, fx, stpT(cid, fx), F[fx.k] ? F[fx.k].c : STONEC);
    } catch (e) {}
  };
})();
window.RealmStonePolish = { STP: STP, T: stpT };
