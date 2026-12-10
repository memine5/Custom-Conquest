/* ===== Bots play Event cards (Request CV) =====
   Only a short list of simple cards (no target to pick) is played. Every other card in a bot's hand is discarded so
   the hand keeps drawing. A card is played through the normal playfx intent, so popups, sounds and Premonition
   work as for a person. BOTCARDS[id] = when it is worth playing. */
var BOTDECKS = ["stone", "greed", "momentum", "stars", "nature", "spark", "smoke", "sleet", "undead"];
function botFight(k) {
  return (G.battles || []).some(function (b) {
    return !b.done && (b.sides || []).indexOf(k) >= 0;
  });
}
function botRich(n) {
  return function (k) {
    return G.gold[k] >= n;
  };
}
function botYes() {
  return true;
}
var BOTCARDS = {
  "momentum-sprint": botYes,
  "momentum-taxes": botYes,
  "momentum-rapid-deployment": botRich(20),
  "greed-interest": botRich(30),
  "greed-bulk-order": botRich(20),
  "greed-embezzlement": botYes,
  "greed-tribute": botYes,
  "greed-plunder": botYes,
  "stars-celestial-alignment": botYes,
  "stars-stardust": botYes,
  "stars-supernova": botFight,
  "forge-salvage": botYes,
  "stone-quarry": botYes,
  "stone-toll-gates": botYes,
  "stone-reinforced-walls": botFight,
  "stone-high-ground": botFight,
  "stone-unyielding": botYes,
  "stone-trench-line": botYes,
  "stone-razorwire": botYes,
  "stone-annexation": botYes,
  "nature-bountiful-harvest": botYes,
  "sleet-gift-of-the-deep": botYes,
  "spark-kindle": botYes,
  "spark-rising-heat": botYes,
  "smoke-thieves-cut": botYes,
  "smoke-cloak-of-shadows": botFight,
  "undead-cannibalise": botYes,
  "momentum-rapid-retreat": botFight,
};
/* the next card step for bot k: a play, or a discard of a card it cannot use; null = nothing to do */
function botCard(k, m) {
  if (!G.ph || G.noCards || !G.cards || !G.cards.hand) return null;
  var hand = G.cards.hand[k] || [],
    ph = PH[G.ph],
    lv = botLevel(k),
    p = lv === "easy" ? 0.33 : 1;
  m = m || { bad: {}, cr: {} };
  m.cr = m.cr || {};
  for (var i = 0; i < hand.length; i++) {
    var id = hand[i],
      c = id && cardById(id);
    if (!c) continue;
    if (!BOTCARDS[id]) {
      if (m.bad["x" + id + i]) continue;
      return { a: "discard", i: i };
    }
    if (c.phase !== "Any" && c.phase !== ph) continue;
    if (m.bad["c" + id] || !BOTCARDS[id](k)) continue;
    if (m.cr[id] === undefined) m.cr[id] = botRand() < p;
    if (!m.cr[id]) continue;
    return { a: "playfx", i: i, p: {}, src: "hand" };
  }
  return null;
}
function botCardBad(k, it) {
  var id = (G.cards.hand[k] || [])[it.i];
  return it.a === "discard" ? "x" + id + it.i : "c" + id;
}
