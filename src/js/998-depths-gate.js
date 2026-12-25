/* ===== Dungeon depths: the turn waits for the Leave / Go deeper choice (Request IN) =====
   Last in line, so no other next-step work runs while the choice is open. */
(function () {
  var np0 = nextPhase;
  nextPhase = function () {
    if (G && G.dd && NET.role !== "guest" && !(G.win && G.win.over) && ddHeld()) {
      G.dd.held = G.turn + ":" + G.ph;
      return;
    }
    return np0.apply(this, arguments);
  };
})();
