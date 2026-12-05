/* ===== Saved card libraries from before the phase rename: those cards still carry the old phase name and never match a phase ===== */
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
      if (phaseFixLib(LIB)) saveLib();
    } catch (e) {}
  };
})();
window.RealmPhaseFix = {
  fix: phaseFixLib,
  load: function () {
    return loadLib();
  },
};
