/* ===== Ward of Clouds (Treasure): in a space with your Storm Elementals, your units ignore the first hit of the turn,
   plus one more for each extra Storm Elemental. Counted per space and owner, reset every turn. ===== */
function wardLeft(t) {
  if (!G || !t || !tHas(t.owner, "ssh")) return 0;
  var n = G.units.filter(function (s) {
    return !s.dead && !s.cd && s.owner === t.owner && s.at === t.at && hasKw(def(s.def), "storm surge");
  }).length;
  if (!n) return 0;
  var k = t.at + "|" + t.owner,
    w = (G.wcn = G.wcn || {})[k];
  if (!w || w.t !== G.turn) w = G.wcn[k] = { t: G.turn, n: 0 };
  return Math.max(0, n - w.n);
}
(function () {
  var d0 = dealHit;
  dealHit = function (x, t, res, amt) {
    if (t && !t.dice && wardLeft(t) > 0) {
      G.wcn[t.at + "|" + t.owner].n++;
      log(F[t.owner].name + "’s Ward of Clouds turns aside a hit on " + (def(t.def) ? def(t.def).name : "a unit") + ".");
      return;
    }
    return d0.apply(this, arguments);
  };
})();
