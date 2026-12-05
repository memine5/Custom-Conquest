/* ===== One-time fix: a saved card library from before the phase rename still has cards with the old phase name (they never match a phase) ===== */
function phaseFixLib(lib) {
  var n = 0;
  ((lib && lib.cards) || []).forEach(function (c) {
    if (c && typeof c.phase === "string" && /^\s*reinforce/i.test(c.phase)) {
      c.phase = "Recruit";
      n++;
    }
  });
  return n;
}
(function () {
  var ll = loadLib;
  loadLib = function () {
    ll.apply(this, arguments);
    try {
      if (LIB && LIB.cards && !LIB.cleared && !LIB.fix26) {
        phaseFixLib(LIB);
        LIB.fix26 = 1;
        saveLib();
      }
    } catch (e) {}
  };
})();
window.RealmPhaseFix = {
  fix: phaseFixLib,
  load: function () {
    return loadLib();
  },
};
