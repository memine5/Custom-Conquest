/* ===== Small interface motion: the step tag in the phase bar, token entrances (request BO) ===== */
var PHSUBKEY = "";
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
        /* the fade-in plays when the step starts, not on every re-render of the same step */
        var key = G.turn + ":" + G.ph + ":" + step,
          again = PHSUBKEY === key;
        PHSUBKEY = key;
        t.className = again ? "phsub phsubstill" : "phsub";
        t.textContent = step;
        on.appendChild(t);
      }
    } catch (e) {}
  };
})();
