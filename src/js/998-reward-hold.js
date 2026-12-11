/* ===== Dungeon rewards show up with their popup (Request DO) =====
   The game pays a dungeon reward the moment its last guardian falls, but players see it arrive when the reward text plays
   after the fight: until then the gold and artifact numbers on screen stay at their old values, and the "Artifact found!"
   popup waits for the text too. G.dfx entries carry the paid gold (g) and artifacts (a). */
var DFXREL = {},
  DFXNOW = 0;
function dfxInQ(s) {
  return (
    DFXNOW === s ||
    AQ.some(function (q) {
      return q.anim && q.anim.dfx && q.anim.dfx.s === s;
    })
  );
}
/* entries whose reward the screen has not shown yet */
function dfxHeld() {
  if (!G || !G.dfx || UI.screen !== "game" || sbFree()) return [];
  return G.dfx.filter(function (x) {
    return (x.g || x.a) && !DFXREL[x.s] && ((DFXSEEN >= 0 && x.s > DFXSEEN) || dfxInQ(x.s));
  });
}
(function () {
  var r0 = render;
  render = function () {
    var held = [],
      saved = [];
    try {
      held = dfxHeld();
      held.forEach(function (x) {
        saved.push([x.k, G.gold[x.k], G.art ? G.art[x.k] : 0]);
      });
      held.forEach(function (x) {
        G.gold[x.k] -= x.g || 0;
        if (G.art) G.art[x.k] -= x.a || 0;
      });
    } catch (e) {
      held = [];
    }
    try {
      return r0.apply(this, arguments);
    } finally {
      try {
        /* put the real numbers back */
        saved.forEach(function (v) {
          G.gold[v[0]] = v[1];
          if (G.art) G.art[v[0]] = v[2];
        });
        /* a reward that will never be played (hidden by fog, first look) is released now */
        var rel = false;
        (G.dfx || []).forEach(function (x) {
          if (!DFXREL[x.s] && (x.g || x.a) && DFXSEEN >= 0 && x.s <= DFXSEEN && !dfxInQ(x.s)) {
            DFXREL[x.s] = true;
            rel = true;
          }
        });
        if (rel && held.length) setTimeout(render, 0);
      } catch (e) {}
    }
  };
  /* the reward text plays: release the numbers, then show the popup (this wrapper sits outside the arena one in 905,
     so it sees the text whichever way it is played) */
  var df0 = dfxShow;
  dfxShow = function (x, cb) {
    try {
      dfxPlayed(x);
    } catch (e) {}
    return df0.apply(this, arguments);
  };
})();
function dfxPlayed(x) {
  DFXNOW = x.s;
  DFXREL[x.s] = true;
  setTimeout(function () {
    if (DFXNOW === x.s) DFXNOW = 0;
  }, 100);
  render();
  if (G && !G.sandbox && UI.screen === "game" && x.k === logViewer() && /artifact/.test(x.tx || "")) artPopup();
}
