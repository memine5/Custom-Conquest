/* ===== Elites and bosses can't be Silenced (the First Guardian and the Faceless One are elites too) ===== */
function silImmune(u) {
  var d = u && def(u.def);
  return !!(d && d.elite);
}
(function () {
  var ss0 = setSt;
  setSt = function (u, n) {
    if (n === "Silenced" && silImmune(u)) return;
    return ss0.apply(this, arguments);
  };
  var hs0 = hasSt;
  hasSt = function (u, n) {
    if (n === "Silenced" && silImmune(u)) return false;
    return hs0.apply(this, arguments);
  };
  var ms0 = maelSilenced;
  maelSilenced = function (u) {
    return !silImmune(u) && ms0.apply(this, arguments);
  };
})();
window.RealmSilence = {
  immune: silImmune,
  set: function (u) {
    setSt(u, "Silenced", 0);
  },
  has: function (u) {
    return hasSt(u, "Silenced");
  },
  mael: function (u) {
    return maelSilenced(u);
  },
  kw: function (u, k) {
    return kw(u, k);
  },
};
