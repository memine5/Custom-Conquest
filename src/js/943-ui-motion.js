/* ===== Small interface motion: the step tag in the phase bar, popping new tokens (request BO) ===== */
var uiMotionIds = null,
  uiMotionG = null;
(function () {
  var r0 = render;
  render = function () {
    r0.apply(this, arguments);
    try {
      if (!G) return;
      var on = document.querySelector("#phases .ph.on"),
        old = document.querySelectorAll("#phases .phsub");
      Array.prototype.forEach.call(old, function (e) {
        e.remove();
      });
      var nm = PH[G.ph],
        step = nm === "Move" && G.ms ? (G.ms === "prep" ? "Plan" : "Go") : nm === "Combat" && G.cs ? (G.cs === "prep" ? "Plan" : "Strike") : "";
      if (on && step) {
        var t = document.createElement("small");
        t.className = "phsub";
        t.textContent = step;
        on.appendChild(t);
      }
      /* units that appeared since the last render pop in (not on the first render or a new game) */
      var ids = {};
      G.units.forEach(function (u) {
        if (!u.dead) ids[u.id] = u.at;
      });
      if (uiMotionIds && uiMotionG === G && !reduceMo() && tokG) {
        var fresh = {};
        Object.keys(ids).forEach(function (id) {
          if (uiMotionIds[id] === undefined) fresh[ids[id]] = 1;
        });
        Object.keys(fresh).forEach(function (at) {
          Array.prototype.forEach.call(tokG.querySelectorAll('[data-tok^="' + at + '|"]'), function (e) {
            e.classList.add("tokpop");
            setTimeout(function () {
              e.classList.remove("tokpop");
            }, 600);
          });
        });
      }
      uiMotionIds = ids;
      uiMotionG = G;
    } catch (e) {}
  };
})();
