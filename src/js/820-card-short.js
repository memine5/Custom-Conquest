/* ===== shorter wording for long card descriptions =====
   Cards in your hand and the "plays a card" pop-up show these tighter versions (about 100 characters at most).
   The full rules text stays in the Codex, the library, the card box and the hover tooltip. If a card's text
   has been edited (or imported), that text is shown as written. */
var CARDSHORT = {
  "nature-root-bridge": "Link 2 allied land spaces across 1 or 2 sea spaces for 3 turns. Units on it drown when it ends.",
  "sleet-rime-of-r-lyeh": "Freeze a sea space next to yours or to ice for 5 turns. Land units cross it, then drown if it melts.",
  "sleet-ice-wall": "Ice wall (10 HP) over 2 adjacent spaces, or restore it. Enemies without Flying must smash it to enter.",
  "sleet-tentacle-snare": "Place a hidden Trap and pick an adjacent space. Units that step on the trap are moved to it.",
  "sleet-snowglobe": "An ice dome (15 HP) covers an allied space, or is restored: it stops all enemies and absorbs card damage.",
  "sleet-iceberg": "Place a hidden Trap on a sea space. When triggered, enemy ships there cannot move this turn.",
  "sleet-shatter": "Remove one of your ice walls or domes. Deal 2 hits to each enemy group in it and next to it.",
  "nature-hunted": "Place a hidden Trap. The group that triggers it is Hunted: a dungeon guardian attacks it next Move phase.",
  "spark-wall-of-fire": "A wall of fire joins a space next to yours and one nearby. Units entering either take a 1d10 attack.",
  "spark-blaze-of-glory": "A Wizard gets +1 move and Flying, then explodes at Combat start: 5 hits to its space and each next to it.",
  "spark-volcanic-fumes": "Place 2 hidden Traps. Each lights its own space when an adjacent space ignites.",
  "spark-firestorm": "A region burns: units moving within it, yours included, take a 1d6 attack.",
  "illusion-stunt-double": "Hide a unit and leave an illusory copy in its place. The copy vanishes when hit or when a battle starts.",
  "illusion-hall-of-mirrors":
    "Illusory copies of a group appear on 2 adjacent spaces and the real one hides. It can’t move this turn.",
  "stone-unyielding": "Enemy Event cards can’t move or take control of your units this turn.",
  "illusion-pick-a-card":
    "See a player’s hand and pick an Event card. If they pick another, steal yours. If the same, both gain 5g.",
  "illusion-sleight-of-hand": "Your next 5 bought units are hidden, each with an illusory copy in its place.",
  "blood-transmutation":
    "Sacrifice Foot Soldiers. Create any units there with a total cost equal to the number sacrificed.",
  "stone-stone-roads":
    "Build roads from every castle and Fortification to your capital: +1 move for you, sea bridges for all.",
  "greed-bribe": "Pay enemy units’ cost. They leave their battles for adjacent spaces and can’t rejoin this turn.",
  "forge-tempering":
    "Discard 1 Treasure card that grants a keyword or move. One group’s eligible units keep it for good.",
  "illusion-doppelgangers":
    "Create 2 illusory copies of a unit. Only you know which is real. They vanish when hit or at battle.",
  "undead-noxious-gas": "Place a Trap that marks the space for 3 turns when triggered. Enemies passing through get -1 move.",
  "undead-rot": "Place a Trap that marks the space for 3 turns. Enemies moving through get -1 to their next attack.",
  "nature-ambush": "Place a Trap where you can buy up to 5 hidden units a turn. Triggering it reveals every unit there.",
  "illusion-banish": "One group of any kingdom vanishes until next turn, then returns. It can’t be attacked or targeted.",
  "forge-masterwork-plate": "Equip a unit. Its max HP becomes 5 and enemy rolls below 7 miss it. If it dies, the card is discarded.",
  "illusion-mind-reader": "Secretly pick 1 to 6; another player guesses. If right, you both gain that much. If not, you gain double.",
  "stars-counterspell": "Cancel another player’s Event card and gain a copy. They get theirs back but can’t replay it this turn.",
  "stone-trench-line": "Enemies must stop when they enter your castle or Fortification spaces, or those next to them, this turn.",
  "illusion-encore": "Replay your last played Event card with new targets. In your hand it becomes a copy of it.",
  "blood-blood-gate": "Sacrifice 1 Foot Soldier. Teleport a group to a friendly space not next to enemies. It loses its move.",
  "illusion-glamor": "Your next 5 bought units can wear another unit’s disguise. Only you see the real unit.",
  "stars-meteor-shower": "Pick an enemy space. Deal 1d4 hits to it and half that many to each adjacent enemy space.",
  "illusion-parlour-game": "Rock, paper, scissors with another player. Win: gain 10g. Lose: you both gain 5g. Draws replay.",
  "stars-constellation": "Pick 2 or 3 land spaces you control. They count as adjacent this turn (not for movement).",
  "forge-replica": "Copy equipment from one unit onto another in the same space. It is lost if that unit dies.",
  "stars-moonlit-path": "Teleport a group up to 2 spaces to an enemy-free space. If it was in a battle, it leaves it.",
  "stone-garrison": "Your Fortifications gain Place pieces this turn, so you can place new units on them.",
  "stars-starlance": "Pick a space with your Wizards and a neighbouring enemy space. Each Wizard attacks it.",
  "forge-champion-s-crown": "Equip a unit. It becomes a Hero and you gain +2g income while it lives.",
  "stone-watchtowers":
    "Reveal hidden enemy units and destroy enemy Traps within 2 spaces of your castles and Fortifications.",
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
