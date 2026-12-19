/* ===== Deck complexity (request CG): every Event deck is tagged Simple, Moderate or Complex =====
   DECKCPLX[deckId] = {l: level, w: one sentence on why}. The chip shows in the Codex Decks tab, the lobby deck menu and the
   "Decks to start with" card on the How to play tab. Simple = what the cards do is obvious when you read them, Complex = needs
   hidden information, timing or combos. Change a pick by editing its line. */
var DECKCPLX = {
  none: { l: "Simple", w: "No Event cards to learn: you hold Treasure instead." },
  stone: { l: "Simple", w: "Build walls and defend. Your cards strengthen what you already have." },
  spark: { l: "Simple", w: "Set spaces on fire and burn enemies that stand in them." },
  greed: { l: "Simple", w: "Gold-based cards: take gold, spend gold, make others pay." },
  forge: { l: "Moderate", w: "Equip upgrades on your units and plan which ones carry them." },
  nature: { l: "Moderate", w: "Hidden traps and the weather: you need to guess where enemies walk." },
  stars: { l: "Moderate", w: "Strong cards that depend on rolls, positions and timing." },
  momentum: { l: "Moderate", w: "Extra moves and surprise reactions: timing matters." },
  blood: { l: "Moderate", w: "Sacrifice your own units for power, so you must count the cost." },
  undead: { l: "Moderate", w: "Plague and statuses that wear enemies down over several turns." },
  fate: { l: "Complex", w: "Dice, rewinds and counter-cards: you play around what others might do." },
  illusion: { l: "Complex", w: "Disguises and hidden units: tricks only work if you read your rivals." },
  sleet: { l: "Complex", w: "Sea tricks, frozen water, drowning and the Abyssal Ascension unit." },
  arcana: { l: "Complex", w: "You track mana instead of drawing cards, and choose from a spellbook of 20 spells every turn." },
  pact: { l: "Complex", w: "A Patron posts Demands. Meet them in time and pick which Boon you earn, or pay the Bane." },
  oath: { l: "Moderate", w: "Each turn you swear an Oath and plan your moves to keep it, then spend the Faith it earns on your cards." },
  eclipse: { l: "Moderate", w: "Day and Night effects swing with your battle results, so you plan your fights around the Eclipse track." },
  chord: { l: "Complex", w: "A combo deck: the order you play cards in decides whether your Song starts and keeps going." },
  beast: { l: "Moderate", w: "Allied guardians hunt on their own: you steer them with cards and track the dungeons." },
  smoke: { l: "Complex", w: "Hidden spaces and units: you must track what each side can see." },
  chaos: { l: "Complex", w: "One of every card from every deck. Experienced players only." },
};
function deckCplx(d) {
  return (d && DECKCPLX[d.kind === "chaos" ? "chaos" : d.kind === "none" ? "none" : d.id]) || null;
}
function deckCplxChip(d) {
  var c = deckCplx(d);
  if (!c) return null;
  var s = document.createElement("span");
  s.className = "cplx cplx-" + c.l.toLowerCase();
  s.textContent = c.l;
  s.title = "Complexity: " + c.l + ". " + c.w;
  return s;
}
/* the "Decks to start with" card at the top of How to play */
function deckStartCard() {
  var box = document.createElement("section");
  box.className = "hwcard hwdecks";
  var h = document.createElement("h3");
  h.textContent = "🃏 Decks to start with";
  box.appendChild(h);
  var p = document.createElement("p");
  p.textContent =
    "Each deck is tagged by complexity: how much you need to track to use it well. New players should pick a Simple deck. Moderate decks suit your second or third game. Complex decks are for players who know the rules.";
  box.appendChild(p);
  (LIB.decks || []).forEach(function (d) {
    var c = deckCplx(d);
    if (!c || c.l !== "Simple") return;
    var r = document.createElement("div");
    r.className = "hwdk";
    var dot = document.createElement("span");
    dot.className = "cpsw";
    dot.style.background = typeof deckBg === "function" ? deckBg(d) : d.color || "#888";
    r.appendChild(dot);
    var b = document.createElement("b");
    b.textContent = d.name;
    r.appendChild(b);
    r.appendChild(deckCplxChip(d));
    var w = document.createElement("span");
    w.className = "hwwhy";
    w.textContent = c.w;
    r.appendChild(w);
    box.appendChild(r);
  });
  var all = document.createElement("p");
  all.className = "hwtip";
  all.textContent = "See every deck and its tag in the Decks tab.";
  box.appendChild(all);
  return box;
}
window.RealmComplexity = { map: DECKCPLX, chip: deckCplxChip };
