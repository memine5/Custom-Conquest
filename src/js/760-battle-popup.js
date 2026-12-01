/* ===== One battle popup (replaces the Battles card in the Game tab) =====
   renderBattles() still writes the battle list into #battles and rwUI() still draws the
   "round is over: Fight on / Retreat" box (#rwbar); both now live inside #bpop on the map.
   This module only decides when the popup shows, and handles minimise. */
var BPMIN = false,
  BPSIG = "";
function bpSync() {
  var P = document.getElementById("bpop");
  if (!P || !G) return;
  var C = document.getElementById("battles"),
    rw = document.getElementById("rwbar"),
    busy = false;
  try {
    busy = !!(ABUSY || AQ.length || RTSEL || RSEL || (fxSt && fxSt.pick));
  } catch (e) {}
  var n = (G.battles || []).filter(function (b) {
      return !b.done;
    }).length;
  /* shown while a battle is still open (finished ones just stay in the Chronicle and summary) */
  var has = !!(C && C.querySelector(".btl")) && (n > 0 || !!(rw && !rw.hidden));
  if (!has || busy || !UI || UI.screen !== "game") {
    P.hidden = true;
    return;
  }
  var sig = (G.rwin ? G.rwin.t : "") + "|" + (rw && !rw.hidden && rw.querySelector("button") ? 1 : 0);
  /* a decision for you (fight on / retreat) opens a minimised popup */
  if (sig !== BPSIG) {
    BPSIG = sig;
    if (/\|1$/.test(sig)) BPMIN = false;
  }
  var t = document.getElementById("bptitle");
  if (t) t.textContent = "⚔️ Battles" + (n ? " (" + n + ")" : "");
  P.classList.toggle("min", BPMIN);
  var b = document.getElementById("bpmin");
  if (b) {
    b.textContent = BPMIN ? "+" : "–";
    b.setAttribute("aria-label", BPMIN ? "Show battles" : "Minimise battles");
  }
  P.hidden = false;
}
(function () {
  var b = document.getElementById("bpmin");
  if (b)
    b.addEventListener("click", function () {
      BPMIN = !BPMIN;
      bpSync();
    });
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      bpSync();
    } catch (e) {}
    return r;
  };
  setInterval(function () {
    try {
      if (G) bpSync();
    } catch (e) {}
  }, 400);
})();
