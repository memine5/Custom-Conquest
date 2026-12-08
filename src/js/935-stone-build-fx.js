/* ===== Stone build effects: Fortification, Wall, Shield, Causeway and Demolish (map effects; the drawing helpers are shared with the Codex previews) ===== */
var SBWOOD = "#7a5a34",
  SBWOOD2 = "#5a4026";
/* a hammer that swings a few times */
function sbHammer(L, x, y, dl, n) {
  var h = mfx(L, "text", { x: x, y: y, "text-anchor": "middle", style: "font-size:15px" }, "🔨");
  h.style.transformBox = "fill-box";
  h.style.transformOrigin = "80% 90%";
  var kf = [{ opacity: 0, transform: "rotate(-60deg)" }];
  for (var i = 0; i < (n || 3); i++) kf.push({ opacity: 1, transform: i % 2 ? "rotate(-60deg)" : "rotate(25deg)" });
  kf.push({ opacity: 0, transform: "rotate(25deg)" });
  sAn(h, kf, { duration: 1400, delay: dl || 0, easing: "ease-in-out" });
  sRm(h, (dl || 0) + 1500);
}
/* Fortification: blocks drop into a stack, a hammer taps them in place */
function sbFort(L, x, y, dl, sc, col) {
  sc = sc || 1.2;
  stBlocks(L, x, y + 6, dl || 0, sc, col);
  sbHammer(L, x + 12 * sc, y - 12 * sc, (dl || 0) + 900, 3);
  stChips(L, x, y - 4, 6, (dl || 0) + 1000, sc);
}
/* Wall: stone blocks are laid one by one along a border line */
function sbWallLine(L, a, b, dl, col) {
  dl = dl || 0;
  var len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = Math.max(2, Math.round(len / 8)),
    ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  for (var i = 0; i < n; i++) {
    var t = (i + 0.5) / n,
      x = a[0] + (b[0] - a[0]) * t,
      y = a[1] + (b[1] - a[1]) * t,
      r = mfx(L, "rect", {
        x: x - 4.5,
        y: y - 3,
        width: 9,
        height: 6,
        rx: 0.8,
        fill: i % 2 ? STG : "#9c9384",
        stroke: STD,
        "stroke-width": 0.6,
      });
    r.style.transformBox = "fill-box";
    r.style.transformOrigin = "center";
    sAn(
      r,
      [
        { transform: "rotate(" + ang + "deg) translateY(-22px) scale(1.3)", opacity: 0 },
        { transform: "rotate(" + ang + "deg) translateY(0) scale(1)", opacity: 1, offset: 0.3 },
        { transform: "rotate(" + ang + "deg) translateY(0) scale(1)", opacity: 1, offset: 0.9 },
        { transform: "rotate(" + ang + "deg) translateY(0) scale(1)", opacity: 0 },
      ],
      { duration: 2200, delay: dl + i * 70, easing: "ease-in" },
    );
    if (i % 3 === 0) stDust(L, x, y + 2, 2, dl + i * 70 + 260, 0.5);
    sRm(r, dl + i * 70 + 2300);
  }
  sbHammer(L, a[0], a[1] - 8, dl + 200, 3);
}
/* Shield: a stone-plated dome closes over the covered spaces, with a shield crest */
function sbShield(L, pts, dl, col) {
  dl = dl || 0;
  pts.forEach(function (p, i) {
    var d = dl + i * 90,
      ring = stRing(L, p[0], p[1] + 4, 26, col || STONEC, 2.4, "5 4");
    ring.style.transformBox = "fill-box";
    ring.style.transformOrigin = "center";
    sAn(
      ring,
      [
        { transform: "scale(.3)", opacity: 0 },
        { transform: "scale(1.05)", opacity: 1, offset: 0.35 },
        { transform: "scale(1)", opacity: 1, offset: 0.8 },
        { transform: "scale(1)", opacity: 0 },
      ],
      { duration: 2200, delay: d, easing: "ease-out" },
    );
    sRm(ring, d + 2300);
    stChips(L, p[0], p[1], 4, d + 300, 0.8);
  });
  stWallFx(L, pts[0][0], pts[0][1], dl, 1.5);
}
/* Causeway: timber piles rise out of the water and stone slabs are set on top */
function sbPontoon(L, x, y, dl) {
  dl = dl || 0;
  [-14, 0, 14].forEach(function (dx, i) {
    var pile = mfx(L, "rect", { x: x + dx - 2, y: y - 2, width: 4, height: 16, rx: 1, fill: i % 2 ? SBWOOD : SBWOOD2, stroke: "#2a1c0e", "stroke-width": 0.5 });
    pile.style.transformBox = "fill-box";
    pile.style.transformOrigin = "50% 100%";
    sAn(
      pile,
      [
        { transform: "scaleY(0)", opacity: 1 },
        { transform: "scaleY(1)", opacity: 1, offset: 0.3 },
        { transform: "scaleY(1)", opacity: 1, offset: 0.9 },
        { transform: "scaleY(1)", opacity: 0 },
      ],
      { duration: 2400, delay: dl + i * 120, easing: "ease-out" },
    );
    sRm(pile, dl + i * 120 + 2500);
    var ring = mfx(L, "ellipse", { cx: x + dx, cy: y + 14, rx: 3, ry: 1.5, fill: "none", stroke: "#cfe9f2", "stroke-width": 1 });
    sAn(ring, [{ transform: "scale(.4)", opacity: 0.9 }, { transform: "scale(3)", opacity: 0 }], { duration: 900, delay: dl + i * 120 + 250, easing: "ease-out" });
    sRm(ring, dl + i * 120 + 1300);
  });
  [-10, 10].forEach(function (dx, i) {
    var slab = mfx(L, "rect", { x: x + dx - 11, y: y - 6, width: 22, height: 6, rx: 1, fill: i ? STG : "#9c9384", stroke: STD, "stroke-width": 0.7 });
    sAn(
      slab,
      [
        { transform: "translateY(-30px)", opacity: 0 },
        { transform: "translateY(0)", opacity: 1, offset: 0.2 },
        { transform: "translateY(0)", opacity: 1, offset: 0.9 },
        { transform: "translateY(0)", opacity: 0 },
      ],
      { duration: 2200, delay: dl + 500 + i * 220, easing: "ease-in" },
    );
    stDust(L, x + dx, y - 6, 3, dl + 700 + i * 220, 0.6);
    sRm(slab, dl + 500 + i * 220 + 2300);
  });
  sbHammer(L, x + 18, y - 14, dl + 900, 2);
}
/* Demolish: a stack of blocks cracks and tumbles apart in a cloud of dust */
function sbDemolish(L, x, y, dl, sc) {
  sc = sc || 1.2;
  dl = dl || 0;
  var bw = 7 * sc,
    bh = 4.2 * sc,
    k = 0;
  [[-1.5, -0.5, 0.5], [-1, 0], [-0.5]].forEach(function (r, ri) {
    r.forEach(function (cx) {
      var bx = x + cx * bw,
        by = y - ri * bh - bh,
        a = (k % 2 ? 1 : -1) * rnd(0.4, 1.4),
        b = mfx(L, "rect", { x: bx - bw / 2, y: by, width: bw - 0.6, height: bh - 0.5, rx: 0.6, fill: k % 2 ? STG : "#9c9384", stroke: STD, "stroke-width": 0.5 });
      sAn(
        b,
        [
          { transform: "translate(0,0) rotate(0)", opacity: 1 },
          { transform: "translate(0,0) rotate(0)", opacity: 1, offset: 0.3 },
          { transform: "translate(" + (a * 22).toFixed(1) + "px," + (14 + ri * 4) + "px) rotate(" + (a * 160).toFixed(0) + "deg)", opacity: 0 },
        ],
        { duration: 1600, delay: dl + ri * 90, easing: "ease-in" },
      );
      sRm(b, dl + ri * 90 + 1700);
      k++;
    });
  });
  stDust(L, x, y + 2, 10, dl + 450, sc * 1.2);
  stChips(L, x, y - 4, 12, dl + 450, sc * 1.2);
  var bm = mfx(L, "text", { x: x, y: y - 14 * sc, "text-anchor": "middle", style: "font-size:18px" }, "💥");
  bm.style.transformBox = "fill-box";
  bm.style.transformOrigin = "center";
  sAn(bm, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1.2)", offset: 0.3 }, { opacity: 0, transform: "scale(1.6)" }], { duration: 900, delay: dl + 400 });
  sRm(bm, dl + 1400);
}
/* the map effects of the four builds and of Demolish (played through stoneSpecial) */
(function () {
  var s0 = stoneSpecial;
  stoneSpecial = function (fx) {
    s0.apply(this, arguments);
    var cid = fx && fx.cid;
    if (!cid || !G || (cid.indexOf("stone-build-") !== 0 && cid !== "stone-demolish")) return;
    var L = pfxTop() || polLayer();
    if (!L) return;
    var q = fx.q || {},
      kc = F[fx.k] ? F[fx.k].c : STONEC;
    if (cid === "stone-build-fort") {
      var p = sP(q.st_own);
      if (p) sbFort(L, p[0], p[1], 0, 1.2, kc);
    } else if (cid === "stone-build-wall") {
      var n = +q.sl_wt;
      if (cells[n]) {
        var d = 0;
        slWallNs(fx.k, n).forEach(function (x) {
          slEdge(n, x)
            .slice(0, 6)
            .forEach(function (sg) {
              if (fogged(n) && fogged(x)) return;
              sbWallLine(L, sg[0], sg[1], d, kc);
              d += 140;
            });
        });
      }
    } else if (cid === "stone-build-shield") {
      var c = +q.sl_dom,
        dm = slDomes().filter(function (z) {
          return z.c === c;
        })[0],
        pts = ((dm && dm.cells) || [c])
          .map(sP)
          .filter(function (x) {
            return x;
          });
      if (pts.length) sbShield(L, pts, 0, kc);
    } else if (cid === "stone-build-pontoon") {
      var s = sP(q.sl_sea);
      if (s) sbPontoon(L, s[0], s[1], 0);
    } else if (cid === "stone-demolish") {
      (fx.at || []).slice(0, 8).forEach(function (n, i) {
        var pp = sP(n);
        if (pp) sbDemolish(L, pp[0], pp[1], i * 120, 1.2);
      });
    }
  };
})();
