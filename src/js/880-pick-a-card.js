/* ===== Pick a Card: you see the target's hand (only you), pick one of their cards =====
   Playing it reveals the hand (C.ilpk[k] = { q, ids }); picking a card starts the usual "they pick one too" challenge. */
FX["illusion-pick-a-card"] = function (k, p) {
  var q = +p.il_pl;
  if (!(q >= 1 && q <= 4) || q === k || isOff(q)) return "Pick another player.";
  var h = (G.cards.hand[q] || []).filter(function (x) {
    return !!x;
  });
  if (!h.length) return F[q].name + " has no Event cards in hand.";
  var C = ensureCards();
  C.ilpk = C.ilpk || [null, null, null, null, null];
  C.ilpk[k] = { q: q, ids: h.slice() };
  sX("illusion-pick-a-card", { q: q });
  log(F[k].name + " looks through " + F[q].name + "’s hand: pick an Event card, any card…");
  return "";
};
FXSPEC["illusion-pick-a-card"] = ["il_pl"];
function doIlPickCard(k, j) {
  var C = ensureCards(),
    pk = C.ilpk && C.ilpk[k];
  if (!pk) return "Nothing to pick from.";
  if (!(j >= 0 && j < pk.ids.length)) return "Pick one of their Event cards.";
  var h = G.cards.hand[pk.q] || [];
  C.ilpk[k] = null;
  if (h.indexOf(pk.ids[j]) < 0) {
    log(F[pk.q].name + " no longer holds the card " + F[k].name + " chose.");
    return "";
  }
  ilQ("pick", k, pk.q, pk.ids[j]);
  log(F[k].name + " has chosen a card from " + F[pk.q].name + "’s hand. Now " + F[pk.q].name + " picks one of their own…");
  return "";
}
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (it && it.a === "ilpickcard") return doIlPickCard(from || +it.as || acting, +it.j);
    return a0.apply(this, arguments);
  };
  var s0 = snapshot;
  snapshot = function (k) {
    var r = s0.apply(this, arguments);
    try {
      var g = r && r.G ? r.G : r;
      if (k && g && g !== G && g.cards && g.cards.ilpk)
        g.cards.ilpk = g.cards.ilpk.map(function (x, q) {
          return q === k ? x : null;
        });
    } catch (e) {}
    return r;
  };
})();
