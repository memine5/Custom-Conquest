/* Dungeon Deed: a dungeon you beat is marked; the mark is also lost when its owner fights there and fails to beat it */
(function () {
  var st = settle;
  settle = function (b) {
    var was = !!(b && b.done),
      r = st.apply(this, arguments);
    try {
      if (b && !was && b.done && cells[b.at] && cells[b.at].dungeon && G.dcap && G.dcap[b.at] && !sbFree()) {
        var m = G.dcap[b.at];
        if (
          (b.all || []).indexOf(m) >= 0 &&
          G.units.some(function (u) {
            return u.at === b.at && u.owner === 9 && !u.dead && !u.cd;
          })
        ) {
          delete G.dcap[b.at];
          log(F[m].name + " failed to beat " + cells[b.at].name + ", so its Dungeon Deed mark is lost.");
        }
      }
    } catch (e) {}
    return r;
  };
})();
window.RealmDeed = {
  settle: function (b) {
    return settle(b);
  },
};
window.RealmPoints = { spaceScore: spaceScore };
