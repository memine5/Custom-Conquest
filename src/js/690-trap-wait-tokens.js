/* ===== trap effects wait for moving tokens to arrive ===== */
function glideArrive(n) {
  var now = performance.now(),
    w = 0;
  (GLIDES || []).forEach(function (g) {
    if (!g.r || g.tp || g.mp) return;
    var i = g.r.indexOf(n);
    if (i < 1) return;
    var t = g.t0 + g.dur * (i / Math.max(1, g.r.length - 1)) - now;
    if (t > w) w = t;
  });
  return w;
}
(function () {
  var wb0 = watchBattles,
    pend = 0;
  watchBattles = function () {
    try {
      if (G && UI && UI.screen === "game" && OASEEN >= 0) {
        var oa = G.oa || { n: 0, ev: [] };
        if (oa.n > OASEEN) {
          try {
            startGlides();
          } catch (e) {}
          var w = 0;
          oa.ev.forEach(function (e) {
            if (e.n > OASEEN && !e.q && !abTook(e, "oa")) w = Math.max(w, glideArrive(e.at));
          });
          if (w > 40) {
            if (!pend) {
              pend = 1;
              setTimeout(function () {
                pend = 0;
                watchBattles();
              }, w + 60);
            }
            return;
          }
        }
      }
    } catch (e) {}
    return wb0.apply(this, arguments);
  };
})();
