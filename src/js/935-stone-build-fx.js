/* ===== Stone build effects: Fortification, Wall, Shield, Pontoon and Demolish (map effects; the drawing helpers are shared with the Codex previews) ===== */
var SBWOOD2 = "#5a4026";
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
/* a pontoon seen from above: a small plank deck with floats at its corners (an icon) */
function sbPontoonIcon(g, x, y, last, an, dl) {
  var q = el("g", {}, g),
    plank = last ? "#a85c48" : "#9a7a4a";
  [[-12, -8], [12, -8], [-12, 8], [12, 8]].forEach(function (o) {
    el("ellipse", { cx: x + o[0], cy: y + o[1], rx: 5.5, ry: 3.4, fill: "#d8c9a6", stroke: "#3a2a14", "stroke-width": 0.9 }, q);
    el("ellipse", { cx: x + o[0], cy: y + o[1] + 1.6, rx: 7.5, ry: 3.6, fill: "none", stroke: "#cfe9f2", "stroke-width": 0.8, opacity: 0.8 }, q);
  });
  el("rect", { x: x - 15, y: y - 9, width: 30, height: 18, rx: 1.5, fill: plank, stroke: "#3a2a14", "stroke-width": 1.2 }, q);
  for (var i = 1; i < 5; i++) el("line", { x1: x - 15 + i * 6, y1: y - 9, x2: x - 15 + i * 6, y2: y + 9, stroke: "#4a3418", "stroke-width": 0.9 }, q);
  if (last) el("rect", { x: x - 15, y: y - 9, width: 30, height: 18, rx: 1.5, fill: "none", stroke: "#d94b3a", "stroke-width": 1.6 }, q);
  if (an && q.animate) {
    q.style.transformBox = "fill-box";
    q.style.transformOrigin = "center";
    q.animate([{ opacity: 0, transform: "translateY(10px) scale(.4)" }, { opacity: 1, transform: "none", offset: 0.5 }, { opacity: 1, transform: "none" }], { duration: 2000, delay: dl || 0, fill: "both", easing: "ease-out" });
  }
  return q;
}
/* a plank bridge strip from a to b */
function sbBridge(g, a, b, last, an, dl) {
  var d = "M" + a[0].toFixed(1) + " " + a[1].toFixed(1) + "L" + b[0].toFixed(1) + " " + b[1].toFixed(1),
    q = el("g", { "pointer-events": "none" }, g);
  el("path", { d: d, fill: "none", stroke: "#3a2a14", "stroke-width": 10, "stroke-linecap": "butt" }, q);
  el("path", { d: d, fill: "none", stroke: last ? "#a85c48" : "#9a7a4a", "stroke-width": 7.5, "stroke-linecap": "butt" }, q);
  el("path", { d: d, fill: "none", stroke: "#4a3418", "stroke-width": 7.5, "stroke-dasharray": "0.9 4.6", "stroke-linecap": "butt" }, q);
  if (an && q.animate) q.animate([{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 1 }], { duration: 1800, delay: (dl || 0) + 500, fill: "both" });
  return q;
}
/* is this sea space part of an active Pontoon */
function sbIsPontoon(n) {
  return wsEntries().some(function (e) {
    return e.kind === "ice" && G.turn <= e.u && e.cells.indexOf(n) >= 0;
  });
}
/* a Pontoon in the middle of its space, with bridges to the land spaces and the Pontoons next to it */
function sbPontoonDraw(parent, n, an, last, dl) {
  var c = cells[n],
    g = el("g", {}, parent);
  if (!c) return g;
  var p = c.p;
  c.nb.forEach(function (w) {
    var cw = cells[w];
    if (!cw || cw.dungeon || fogged(w)) return;
    if (!cw.sea) sbBridge(g, p, [p[0] + (cw.p[0] - p[0]) * 0.55, p[1] + (cw.p[1] - p[1]) * 0.55], last, an, dl);
    else if (sbIsPontoon(w)) sbBridge(g, p, [(p[0] + cw.p[0]) / 2, (p[1] + cw.p[1]) / 2], last, an, dl);
  });
  sbPontoonIcon(g, p[0], p[1], last, an, dl);
  return g;
}
/* Pontoon build effect: the pontoon floats up and the bridges are laid; without a real space (Codex preview) a small one is drawn at x,y */
function sbPontoon(L, x, y, dl, n) {
  dl = dl || 0;
  var g = mfx(L, "g", {});
  if (n !== undefined && cells[n]) sbPontoonDraw(g, n, true, false, dl);
  else {
    sbBridge(g, [x - 46, y], [x, y], false, true, dl);
    sbBridge(g, [x, y], [x + 46, y], false, true, dl);
    sbPontoonIcon(g, x, y, false, true, dl);
  }
  sAn(g, [{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 2800, delay: dl });
  sRm(g, dl + 2900);
  stDust(L, x, y, 6, dl + 700, 0.8);
  sbHammer(L, x + 18, y - 12, dl + 800, 3);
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
/* Stonemasons: the old stones lift out in dust, hop across in an arc and are set down again with two taps */
function sbMasons(L, a, b, dl, col) {
  dl = dl || 0;
  stDust(L, a[0], a[1] + 4, 7, dl, 1);
  stChips(L, a[0], a[1], 5, dl + 100, 0.8);
  var dx = b[0] - a[0],
    dy = b[1] - a[1],
    up = 34 + Math.hypot(dx, dy) * 0.16;
  for (var i = 0; i < 5; i++) {
    var off = [-7, 0, 7, -3.5, 3.5][i],
      lift = i > 2 ? -5 : 0,
      r = mfx(L, "rect", {
        x: a[0] + off - 3.5,
        y: a[1] + lift - 2.5,
        width: 7,
        height: 5,
        rx: 0.7,
        fill: i === 4 && col ? col : i % 2 ? STG : "#9c9384",
        stroke: STD,
        "stroke-width": 0.6,
        opacity: 0,
      }),
      kf = [{ transform: "translate(0px,0px)", opacity: 0 }];
    for (var s = 0; s <= 8; s++) {
      var t = s / 8;
      kf.push({
        transform: "translate(" + (dx * t).toFixed(1) + "px," + (dy * t - up * 4 * t * (1 - t)).toFixed(1) + "px)",
        opacity: 1,
        offset: 0.08 + t * 0.52,
      });
    }
    kf.push({ transform: "translate(" + dx + "px," + dy + "px)", opacity: 1, offset: 0.88 });
    kf.push({ transform: "translate(" + dx + "px," + dy + "px)", opacity: 0 });
    sAn(r, kf, { duration: 2200, delay: dl + 150 + i * 120, easing: "linear" });
    sRm(r, dl + 150 + i * 120 + 2300);
  }
  stDust(L, b[0], b[1] + 4, 7, dl + 1500, 1);
  sbHammer(L, b[0] + 12, b[1] - 10, dl + 1550, 2);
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
      if (s) sbPontoon(L, s[0], s[1], 0, +q.sl_sea);
    } else if (cid === "stone-demolish") {
      (fx.at || []).slice(0, 8).forEach(function (n, i) {
        var pp = sP(n);
        if (pp) sbDemolish(L, pp[0], pp[1], i * 120, 1.2);
      });
    }
  };
})();
