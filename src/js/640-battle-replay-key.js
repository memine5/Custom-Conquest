/* ===== battle replay key: creation turn ===== */
(function () {
  var sb0 = startBattles;
  startBattles = function () {
    var r = sb0.apply(this, arguments);
    try {
      (G.battles || []).forEach(function (b) {
        if (b.ct == null) b.ct = G.turn;
      });
    } catch (e) {}
    return r;
  };
})();
function battleCt() {
  try {
    ((G && G.battles) || []).forEach(function (b) {
      if (b.ct == null) b.ct = G.turn;
      if (b.bid == null) b.bid = G.bseq = (G.bseq || 0) + 1;
    });
  } catch (e) {}
}
(function () {
  var c0 = commit;
  commit = function () {
    battleCt();
    return c0.apply(this, arguments);
  };
})();
(function () {
  var r0 = render;
  render = function () {
    if (NET.role !== "guest") battleCt();
    return r0.apply(this, arguments);
  };
})();
