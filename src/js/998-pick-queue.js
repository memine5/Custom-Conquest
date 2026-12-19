/* ===== Request HJ: Draw-phase picks come one at a time. =====
   The Archmage school bar, the Salt keyword bar, choice bars and the Juggernaut / Chimera bars used to swap in the
   same frame. Now when one goes away the next waits PQGAP ms, so the first can leave before the second pops up. */
var PQGAP = 450,
  PQ = { kind: "", hold: 0, tm: 0 };
function pqKind(bar) {
  return !bar ? "" : bar.__arch ? "arch" : bar.__asc ? "asc" : bar.__chc ? "chc" : bar.__mso ? "mso" : "base";
}
(function () {
  var pb0 = pickBar;
  pickBar = function (k) {
    var pk = PQ.kind,
      r = pb0.apply(this, arguments);
    try {
      var drawPh = G && PH[G.ph] === "Draw",
        bar = document.getElementById("pickbar"),
        kd = pqKind(bar),
        now = performance.now();
      if (drawPh && kd !== pk && pk && !window.__PQOFF) PQ.hold = now + PQGAP;
      if (drawPh && bar && PQ.hold > now) {
        bar.remove();
        bar = null;
        kd = "";
      }
      PQ.kind = kd;
      if (PQ.hold > now) {
        clearTimeout(PQ.tm);
        PQ.tm = setTimeout(function () {
          try {
            render();
          } catch (e) {}
        }, PQ.hold - now + 20);
      }
      document.body.classList.toggle("pqbusy", !!bar || (drawPh && PQ.hold > now));
    } catch (e) {}
    return r;
  };
})();
window.RealmPickQueue = {
  state: function () {
    return { kind: PQ.kind, hold: PQ.hold, now: performance.now() };
  },
  gap: PQGAP,
};
