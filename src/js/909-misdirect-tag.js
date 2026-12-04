/* ===== Misdirection: the misdirected enemy group is tagged in the arena so everyone can see who is affected ===== */
function misdirected(at, o) {
  var h = G && G.fx && G.fx.ilhalf;
  return !!(
    h &&
    h.some(function (x) {
      return x.t === G.turn && x.at === at && x.o === o;
    })
  );
}
(function () {
  var t0 = arTok;
  arTok = function (e, x, y, sc) {
    var T = t0.apply(this, arguments);
    try {
      if (T && ARN && misdirected(ARN.at, e.o)) {
        var es = e.el ? 1.25 : 1,
          ring = T.g.querySelector("circle");
        if (ring) ring.setAttribute("stroke-dasharray", "4 3");
        var tg = arEl(
          "text",
          { x: x, y: y + 16 * sc * es + 13, "text-anchor": "middle", class: "armis", style: "font-size:" + 11 * sc + "px;font-weight:800" },
          T.g,
        );
        tg.textContent = "❓ Misdirected: half roll";
      }
    } catch (er) {}
    return T;
  };
})();
