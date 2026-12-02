/* ===== shorter wording for long card descriptions =====
   Cards in your hand and the "plays a card" pop-up show these tighter versions (about 100 characters at most).
   The full rules text stays in the Codex, the library, the card box and the hover tooltip. If a card's text
   has been edited (or imported), that text is shown as written. */
var CARDSHORT = {
  "illusion-stunt-double": "Hide a unit and leave a fake copy in its place. The copy vanishes when hit or when battle starts.",
  "illusion-hall-of-mirrors":
    "Copies of a group appear on 2 adjacent spaces; the real one hides in one. It can’t move this turn.",
  "stone-unyielding": "This turn, enemy cards can’t move or take control of your units.",
  "illusion-pick-a-card":
    "Pick a player’s card face down; they pick one of theirs. Different: steal yours. Same: both gain 5g.",
  "illusion-sleight-of-hand": "Your next 5 bought units are hidden, each with an illusory copy in its place.",
  "blood-transmutation":
    "Sacrifice foot soldiers to create any units there with a total cost equal to the number sacrificed.",
  "stone-stone-roads": "Build roads from each castle and Fortification to your capital: +1 move and sea bridges.",
  "greed-bribe": "Pay an enemy unit’s cost: it leaves the battle for an adjacent space and can’t rejoin this round.",
  "forge-tempering": "Discard a Treasure that gives a keyword or move: eligible units in one group keep it for the game.",
  "illusion-doppelgangers":
    "Create 2 illusory copies of a unit. Only you know which is real; they vanish when hit or at battle.",
  "undead-noxious-gas": "Trap: when triggered, marks the space for 3 turns. Enemies passing through get -1 move.",
  "undead-rot": "Trap: marks the space for 3 turns. Enemies moving through get -1 on their next attack.",
  "nature-ambush": "Trap: buy up to 5 units a round here, unseen. Triggering it reveals every unit in the space.",
  "illusion-banish": "One of your groups vanishes until next turn, then returns. It can’t be attacked or targeted meanwhile.",
  "forge-masterwork-plate": "Attach to a unit: max hp 5 and enemy rolls under 7 miss it. If the unit dies, the card is discarded.",
  "illusion-mind-reader": "Secretly pick 1–6; another player guesses. Right: you both gain that gold. Wrong: you gain double.",
  "stars-counterspell": "Cancel a card another player plays and gain a copy. They get it back but can’t replay it this turn.",
  "stone-trench-line": "This turn, enemies must stop on entering your castle or Fortification spaces or those next to them.",
  "illusion-encore": "Replay your last Illusion card with new targets, in its phase. It stays secret if that card was.",
  "blood-blood-gate": "Sacrifice a foot soldier to teleport a group from its space to one of your own castles.",
  "illusion-glamor": "Your next 5 bought units can wear another unit’s disguise; only you see the real unit.",
  "stars-meteor-shower": "Pick an enemy space: 1d4 hits to it and half (rounded down) to each adjacent enemy space.",
  "illusion-parlour-game": "Rock, paper, scissors with another player: win +10g; lose and you both gain 5g. Draws replay.",
  "stars-constellation": "Pick 2–3 land spaces you control: they count as adjacent until end of round (not for movement).",
  "forge-replica": "Copy an attachment from one unit onto another in the same space. Lost if that unit dies.",
  "stars-moonlit-path": "Teleport a group up to 2 spaces to an enemy-free space. If it was in a battle, it leaves it.",
  "stone-garrison": "Until end of round, your Fortifications gain Place pieces: you can place new units on them.",
  "stars-starlance": "Pick a space with your wizards and a neighbouring enemy space: each wizard attacks it.",
  "forge-champion-s-crown": "Attach to a unit: it becomes a Hero and you gain +2g income while it lives.",
  "stone-watchtowers":
    "Reveal hidden enemy units and destroy enemy traps within 2 spaces of your castles and Fortifications.",
};
/* the short text for a card, but only while the text shown is still the unedited built-in wording */
function cardBlurb(id, text) {
  var sh = CARDSHORT[id];
  if (!sh) return text;
  try {
    var b = BUILTIN_LIB.cards.filter(function (c) {
      return c.id === id;
    })[0];
    if (b && b.text === text && sh.length < text.length) return sh;
  } catch (e) {}
  return text;
}
