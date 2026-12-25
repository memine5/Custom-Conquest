/* ===== dungeon cooldown + guardian counts ===== */
function dClosed(n) {
  return !!(G && G.dCD && G.dCD[n] && G.turn <= G.dCD[n]);
}
function dgCount(n) {
  if (!G) return 0;
  var c = G.units.filter(function (u) {
    return u.at === n && u.owner === 9 && !u.dead;
  }).length;
  if (G.dgc && G.dgc[n] != null) c = Math.max(c, G.dgc[n]);
  return c;
}
(function () {
  var s0 = snapshot;
  snapshot = function (k) {
    var r = s0.apply(this, arguments);
    try {
      var gg = r && r.G ? r.G : r;
      if (gg && G) {
        var m = {};
        cells.forEach(function (c, n) {
          if (c.dungeon)
            m[n] = G.units.filter(function (u) {
              return u.at === n && u.owner === 9 && !u.dead;
            }).length;
        });
        gg.dgc = m;
      }
    } catch (e) {}
    return r;
  };
})();
var DGSTATE = {};
function dgDecor() {
  if (!G) return;
  cells.forEach(function (c, n) {
    if (!c.dungeon) return;
    var ce = CEL[n];
    if (!ce || !ce.dg) return;
    var par = ce.dg.parentNode,
      cl = dClosed(n) && !fogged(n),
      was = DGSTATE[n];
    if (!cl) {
      if (ce.dgx) {
        ce.dgx.remove();
        ce.dgx = null;
      }
      DGSTATE[n] = 0;
      return;
    }
    var left = G.dCD[n] - G.turn,
      /* a dungeon sealed for good (Dungeon depths) has no turn to count down to */
      txt =
        left > 999
          ? "Sealed"
          : left >= 1
            ? "Sealed · " + left + " turn" + (left === 1 ? "" : "s")
            : "Sealed · reopens next turn";
    if (ce.dgx && ce.dgx.isConnected) {
      var tx = ce.dgx.querySelector("text.dgsealt");
      if (tx && tx.textContent !== txt) tx.textContent = txt;
      return;
    }
    var x = c.p[0],
      y = c.p[1] - 3,
      svgm = document.getElementById("map"),
      g = el("g", { class: "dgseal", "pointer-events": "none" }, svgm || par);
    ce.dgx = g;
    var door = el("g", { transform: "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") scale(1.35)" }, g),
      dp = el("g", {}, door);
    el(
      "path",
      { d: "M-6.4 6.6V-1A6.4 6.4 0 0 1 6.4 -1V6.6Z", fill: "#8a5a2c", stroke: "#3a220e", "stroke-width": 0.9 },
      dp,
    );
    el("path", { d: "M-2.2 6.6V-6.9M2.2 6.6V-6.9", stroke: "#5a3818", "stroke-width": 0.7, fill: "none" }, dp);
    el("path", { d: "M-7.2 1.6H7.2", stroke: "#2b2b2b", "stroke-width": 1.8 }, dp);
    el("circle", { cx: 0, cy: 1.6, r: 1.6, fill: "#d8b25a", stroke: "#2b2b2b", "stroke-width": 0.5 }, dp);
    if (!was && dp.animate) {
      dp.style.transformBox = "fill-box";
      dp.style.transformOrigin = "50% 50%";
      dp.animate(
        [
          { transform: "scaleX(0)", opacity: 0.4 },
          { transform: "scaleX(1.08)", opacity: 1, offset: 0.75 },
          { transform: "scaleX(1)", opacity: 1 },
        ],
        { duration: 650, easing: "cubic-bezier(.3,.9,.4,1)" },
      );
    }
    var t = el(
      "text",
      {
        class: "dgsealt",
        x: x,
        y: Math.max(12, y - 16),
        "text-anchor": "middle",
        style: "font:700 9.5px Cinzel,Georgia,serif;fill:#ffe3a8;stroke:#140c04;stroke-width:3px;paint-order:stroke",
      },
      g,
    );
    t.textContent = txt;
    DGSTATE[n] = 1;
  });
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      dgDecor();
    } catch (e) {}
    return r;
  };
})();
