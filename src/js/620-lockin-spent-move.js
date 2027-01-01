/* ===== lock-in + spent movement indicators ===== */
var LOCKSEEN = {};
function spentMark() {
  if (!G || !tokG) return;
  var on = moveOn();
  Array.prototype.forEach.call(tokG.querySelectorAll("[data-tok]"), function (t) {
    var p = t.getAttribute("data-tok").split("|"),
      at = +p[0],
      o = +p[1],
      d = p[2],
      old = t.querySelector(".spentb");
    var sp = false;
    if (on && o === acting) {
      var us = G.units.filter(function (u) {
          return u.at === at && u.owner === o && u.def === d && !u.dead;
        }),
        dd = def(d);
      sp =
        us.length > 0 &&
        !!dd &&
        dd.move > 0 &&
        us.every(function (u) {
          return (u.left || 0) <= 0 && !u.on;
        });
    }
    t.classList.toggle("spent", sp);
    if (sp && !old) {
      var x = +t.getAttribute("data-x"),
        y = +t.getAttribute("data-y"),
        fg = t.classList.contains("figtok");
      if (fg) {
        /* a figure has its number at the bottom right: the badge goes to the left foot */
        x -= 7.5 + 42 * t.__fig.z;
        y = +t.getAttribute("data-ft") - 9;
      }
      var g = el("g", { class: "spentb", "pointer-events": "none" }, t);
      el("circle", { cx: x + 7.5, cy: y + 7.5, r: 4.6, fill: "#1d1a16", stroke: "#8d8576", "stroke-width": 0.8 }, g);
      var tx = el("text", { x: x + 7.5, y: y + 9.6, "text-anchor": "middle", style: "font-size:6px" }, g);
      tx.textContent = "⌛";
      var tt = el("title", {}, g);
      tt.textContent = "No movement left this turn";
    } else if (!sp && old) old.remove();
  });
}
(function () {
  var dt = drawTokens;
  drawTokens = function () {
    var r = dt.apply(this, arguments);
    try {
      spentMark();
    } catch (e) {}
    return r;
  };
})();
