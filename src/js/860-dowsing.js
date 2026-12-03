/* ===== Dowsing: a permanent buff for event card draws =====
   Once you have played Dowsing (C.dws[k]), every time you would draw an event card you look at the top 3 cards of
   your deck, pick 1 to draw, and the other cards are shuffled back into the deck. The pick is private (C.dpk[k]). */
function dowsDeal(k, n) {
  var C = ensureCards();
  C.dpk = C.dpk || [null, null, null, null, null];
  while (n > 0) {
    if (C.hand[k].length >= hmax(k)) {
      log(F[k].name + "’s hand is full.");
      C.dpk[k] = null;
      return;
    }
    if (!C.pile[k].length && C.disc[k].length) {
      C.pile[k] = shuffleArr(C.disc[k].slice());
      C.disc[k] = [];
      log(F[k].name + " reshuffles their discard pile.");
    }
    var m = Math.min(3, C.pile[k].length);
    if (!m) {
      log(F[k].name + " has no Event cards left to draw.");
      C.dpk[k] = null;
      return;
    }
    if (m === 1) {
      C.hand[k].push(C.pile[k].pop());
      n--;
      continue;
    }
    var ids = [];
    for (var j = 0; j < m; j++) ids.push(C.pile[k][C.pile[k].length - 1 - j]);
    C.dpk[k] = { ids: ids, left: n };
    return;
  }
  C.dpk[k] = null;
}
function doDowsePick(k, j) {
  var C = ensureCards(),
    dp = C.dpk && C.dpk[k];
  if (!dp) return "Nothing to pick from.";
  if (!(j >= 0 && j < dp.ids.length)) return "Pick one of the Event cards.";
  var m = dp.ids.length,
    top = C.pile[k].splice(C.pile[k].length - m, m),
    pick = dp.ids[j],
    keep = [];
  /* the m cards were the top of the deck; take the chosen one, shuffle the others back in */
  var used = false;
  top.forEach(function (id) {
    if (id === pick && !used) used = true;
    else keep.push(id);
  });
  C.hand[k].push(pick);
  shuffleArr(keep).forEach(function (id) {
    C.pile[k].splice(Math.floor(Math.random() * (C.pile[k].length + 1)), 0, id);
  });
  log(F[k].name + " draws an Event card chosen with Dowsing; the others are shuffled back.");
  var left = dp.left - 1;
  C.dpk[k] = null;
  if (left > 0) dowsDeal(k, left);
  return "";
}
(function () {
  var df0 = drawFor;
  drawFor = function (k, n) {
    var C = ensureCards();
    if (!(C.dws && C.dws[k]) || n < 1) return df0.apply(this, arguments);
    var had = C.hand[k].length;
    if (C.dpk && C.dpk[k]) {
      C.dpk[k].left += n;
      return 0;
    }
    dowsDeal(k, n);
    return C.hand[k].length - had;
  };
})();
FX["fate-future-sight"] = function (k, p) {
  var C = ensureCards();
  C.dws = C.dws || [0, 0, 0, 0, 0];
  if (C.dws[k]) return "You already have Dowsing.";
  C.dws[k] = 1;
  log(F[k].name + " takes up Dowsing: from now on they pick each drawn Event card from the top 3 of their deck.");
  return "";
};
FXSPEC["fate-future-sight"] = [];
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (it && it.a === "dowsepick") return doDowsePick(from || +it.as || acting, +it.j);
    return a0.apply(this, arguments);
  };
  var s0 = snapshot;
  snapshot = function (k) {
    var r = s0.apply(this, arguments);
    try {
      var g = r && r.G ? r.G : r;
      if (k && g && g !== G && g.cards && g.cards.dpk)
        g.cards.dpk = g.cards.dpk.map(function (x, q) {
          return q === k ? x : null;
        });
    } catch (e) {}
    return r;
  };
})();
