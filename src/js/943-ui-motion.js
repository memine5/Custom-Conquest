/* ===== Small interface motion: the step tag in the phase bar, token entrances (request BO) ===== */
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
    } catch (e) {}
  };
})();
