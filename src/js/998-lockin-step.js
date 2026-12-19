/* ===== Lock-in button shows the current step and the next one (Move: Plan, Go; Combat: Plan, Strike) ===== */
function lisStep() {
  if (!G || sbFree()) return null;
  if (PH[G.ph] === "Move" && G.ms) return G.ms === "prep" ? ["Plan", "Go"] : ["Go", PH[G.ph + 1] || "Combat"];
  if (PH[G.ph] === "Combat" && G.cs) return G.cs === "prep" ? ["Plan", "Strike"] : ["Strike", PH[G.ph + 1] || "Conquest"];
  return null;
}
(function () {
  var nl0 = nextLabel;
  nextLabel = function () {
    var r = nl0.apply(this, arguments);
    try {
      var b = document.getElementById("nextph"),
        s = lisStep();
      if (b && s) {
        var t = b.textContent;
        if (/^Ready for /.test(t)) b.textContent = s[0] + " done: Ready for " + s[1] + t.replace(/^Ready for \S+/, "");
        else if (/^Next: /.test(t)) b.textContent = s[0] + ": Next " + s[1];
      }
    } catch (e) {}
    return r;
  };
})();
