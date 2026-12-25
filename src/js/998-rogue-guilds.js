/* ===== Explorers' guild (Rogue Treasure card): each Rogue disables the first Trap card it triggers ===== */
(function () {
  var tt0 = trigTraps;
  trigTraps = function (n, seat, moved) {
    var r = (moved || []).filter(function (u) {
      return !u.dead && tType(u) === "rogue" && u.owner === seat && !u.trd && tU(u, "rexp");
    })[0];
    if (r) {
      var t = (G.traps || []).filter(function (x) {
        return x.at === n && foe(x.o, seat) && x.t !== "fumes";
      })[0];
      if (t) {
        r.trd = 1;
        G.traps = G.traps.filter(function (x) {
          return x !== t;
        });
        log(F[seat].name + "’s Rogue disables " + F[t.o].name + "’s " + TRAPT_NAME(t.t) + " at " + cells[n].name + ".");
      }
    }
    return tt0.apply(this, arguments);
  };
})();
window.RealmRogue = {
  trap: function (n, seat, moved) {
    return trigTraps(n, seat, moved);
  },
  mv: function (u) {
    return mvOf(u);
  },
};
