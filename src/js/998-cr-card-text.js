/* ===== Corruption, step 3: what cards say in this mode =====
   CRTXT[card id] = the text while a Corruption game (or its lobby) is open. The library and Classic texts stay as they are: mk() looks the
   text up as it is written on the page, so the hand, pop-ups, picking bars, Codex, history and spellbook all follow. A new card that plays
   differently here needs an entry; one that can't be played needs a reason in CROUT (998-cr-cards). */
var CRSTOP = "Play when the god casts a surprise spell. Cancel it. The god loses its mana and cannot cast that spell again this turn. Omens cannot be cancelled.",
  CRTXT = {
    "greed-truce": "There are no battles between you and the god’s side this turn. The god still walks, corrupts and casts spells.",
    "greed-bribe": "Pay the price of any minions in battles. Send them to adjacent corrupted or empty spaces. They can’t rejoin the battle this turn. Not Nightmare Wyrms.",
    "greed-tribute": "If the god’s side lost a battle to you this turn, gain 5g.",
    "greed-plunder": "Gain 1g for each unit of the god’s side you destroyed last phase (max 10g).",
    "greed-shared-wealth": "Gain 10g. Each of your teammates gains 2g.",
    "greed-black-market": "Look at the top 3 Event cards of a teammate’s deck. Pick 1 and gain a bonus copy of it. Their deck stays as it is.",
    "greed-trade-embargo": "Gain 1g for each corrupted space next to yours.",
    "greed-land-swap": "Trade 2 empty land spaces with a willing teammate (not capitals, castles or dungeons).",
    "greed-hostile-takeover": "Pay 2x their price. Convert up to 10 minions, in any spaces, to your side (not Nightmare Wyrms).",
    "greed-embezzlement": "Gain 5g.",
    "stone-annexation": "Take control of every empty clean land space next to your castles and constructions.",
    "stone-unyielding": "Spells of the god can’t move or take control of your units this turn (such as Possession).",
    "stone-watchtowers": "Reveal all hidden minions within 2 spaces of your castles and constructions. Also finds Lurkers that took the place of a unit. Also reveals dungeon guardians in range.",
    "sleet-delirium": "Pick a group of minions. It cannot move for 2 turns. Not Nightmare Wyrms.",
    "sleet-drowned-dominion": "Capture every empty clean sea space next to your allied land spaces.",
    "smoke-smoke-trail": "Cover each space you captured or cleaned this turn in smoke.",
    "spark-smouldering-ruins": "Spaces you captured or cleaned this turn ignite for 2 turns.",
    "spark-scorched-earth": "Pick a region next to your spaces. Gain 1g for each unit of the god’s side that moves through a space in it, up to 10g.",
    "momentum-bullet-time": "Take your next Move phase first. Your teammates and the god’s side can’t move until you end your move.",
    "momentum-taxes": "Gain 1g for each space you captured or cleaned this turn (max 20g).",
    "fate-counterspell": CRSTOP.replace(/cannot/g, "can’t"),
    "fate-fated-ground": "Pick an allied space. It can’t be corrupted until the end of next turn.",
    "fate-future-sight": "Whenever you draw an Event card, look at the top 3 Event cards of your deck and pick 1 to draw. Shuffle the others back. For the rest of the game.",
    "undead-wither": "The god gets 1 less mana each turn for the rest of the game. All Withers of your team together take at most 3.",
    "undead-poisoned-wells": "Minions that appear this turn can’t move next turn.",
    "undead-restoring-decay": "Gain 3g for each Wither you played (max 10g).",
    "arcana-silence": "The god cannot cast surprise spells this turn. Omens still come. You can cast it once each turn.",
    "arcana-time-stop": "Take your next Move phase first. Your teammates and the god’s side cannot move until you end your move.",
    "arcana-siphon-mana": "Gain 5 mana for each space you captured or cleaned this turn. Maximum 20 mana.",
    "arcana-counterspell": CRSTOP,
    "arcana-truesight": "Reveal every hidden minion within 2 spaces of your units. Also finds Lurkers that took the place of a unit. Also reveals dungeon guardians in range.",
    "pact-unweave": "Counter. Cancel the surprise spell the god is casting. If your open Demand is not yet met, you fail it.",
  },
  /* the same for texts that are not cards: Treasure options, Oaths, Boons and Banes */
  CRTXO = [
    ["Each time a Rogue destroys an enemy unit, gain 1g, taken from its owner.", "Each time a Rogue destroys an enemy unit, gain 1g."],
    ["Monsters steal 1g from each enemy player they run amok into.", "Monsters gain 1g each time they run amok into the god’s side."],
    ["You capture at least one space this turn.", "You capture or clean at least one space this turn."],
    ["Take 10g from the richest other player.", "Gain 10g."],
    ["Give 10g to the poorest other player.", "Lose 10g."],
    ["Pick an enemy group. It becomes neutral.", "Pick a group of minions. It never moves again."],
  ],
  CRTM = null;
/* is this page showing a Corruption game or its lobby? */
function crMode() {
  if (UI.screen === "lobby") return !!(NET.lobby && NET.lobby.set && NET.lobby.set.cr);
  return UI.screen === "game" && crOn();
}
/* shown text -> [old piece, new piece]; made once */
function crTMap() {
  if (CRTM) return CRTM;
  CRTM = new Map();
  Object.keys(CRTXT).forEach(function (id) {
    var nw = CRTXT[id],
      sp = ARSP[id],
      b = BUILTIN_LIB.cards.filter(function (c) {
        return c.id === id;
      })[0];
    if (!nw || !b) return;
    var old = sp ? sp.text : b.text;
    CRTM.set(b.text, [old, nw]);
    if (sp) CRTM.set(sp.text, [old, nw]);
    if (CARDSHORT[id]) CRTM.set(CARDSHORT[id], [CARDSHORT[id], nw]);
  });
  CRTXO.forEach(function (o) {
    CRTM.set(o[0], o);
  });
  return CRTM;
}
function crTx(t) {
  if (!t || typeof t !== "string" || !crMode()) return t;
  var m = crTMap().get(t);
  return m ? t.split(m[0]).join(m[1]) : t;
}
(function () {
  var m0 = mk;
  mk = function (t, tx, cls) {
    var e = m0.apply(this, arguments);
    if (typeof tx !== "string" || tx.length < 20 || !crMode()) return e;
    var m = crTMap().get(tx);
    /* only the text itself: a tab under it (998-card-tabs) stays */
    if (m && e.firstChild && e.firstChild.nodeType === 3) e.firstChild.nodeValue = e.firstChild.nodeValue.split(m[0]).join(m[1]);
    return e;
  };
})();
/* ---- the lists of a deck (Codex and lobby): cards that are not in this mode stand last, greyed out, with the reason ---- */
function crSolo() {
  if (UI.screen === "lobby" && NET.lobby)
    return (
      seatKs().filter(function (k) {
        return !offSeat(NET.lobby, k);
      }).length < 2
    );
  return !!(G && G.cr && G.cr.n === 1);
}
function crOutOf(id) {
  return crMode() ? crWhyOut(id, crSolo()) : "";
}
window.RealmCr.text = {
  t: CRTXT,
  o: CRTXO,
  mode: crMode,
  tx: crTx,
  out: crOutOf,
  tab: function () {
    var d = document.createElement("div");
    crTab(d);
    return d.textContent;
  },
};
