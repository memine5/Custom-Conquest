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
/* the other ways a library comes in: a game file with its library inside, and the host's library sent to an online guest */
(function () {
  var ig = importGame;
  importGame = function () {
    var r = ig.apply(this, arguments);
    try {
      if (phaseFixLib(LIB)) saveLib();
    } catch (e) {}
    return r;
  };
  var gm = guestMsg;
  guestMsg = function (m) {
    if (m && m.lib && m.lib.cards) phaseFixLib(m.lib);
    return gm.apply(this, arguments);
  };
})();
phaseFixLib(BUILTIN_LIB);
window.RealmPhaseFix = {
  fix: phaseFixLib,
  importGame: function (d) {
    return importGame(d);
  },
  load: function () {
    return loadLib();
  },
};
