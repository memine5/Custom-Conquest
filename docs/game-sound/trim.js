/* louder or softer than the rest of its kind, in dB: one die is softer than a box of dice, the Infiltrator is hardly heard */
var GSTRIM = { "infiltrator-mv": -5, "infiltrator-mv1": -5, "infiltrator-mv2": -5, "infiltrator-mv3": -5, "infiltrator-mv4": -5, "rogue-mv": -3, "rogue-mv1": -3, "rogue-mv2": -3, "rogue-mv3": -3, "rogue-mv4": -3 };
[4, 6, 8, 10, 12, 20].forEach(function (s) { [-4, -2, 0, 2].forEach(function (d, v) { GSTRIM["dice-" + s + (v || "")] = d; }); });
/* what is heard all the time is softer */
Object.assign(GSTRIM, { "map-select": -5, "map-order": -4, "map-no": -7, "map-attack": -3, "turn-other": -7, "ev-boss": -3, "map-space": -2 });
["income", "draw", "move", "combat", "conquest", "recruit"].forEach(function (k) { GSTRIM["turn-" + k] = -4; });
/* whispers carry far */
["", 1, 2, 3, 4].forEach(function (v) { GSTRIM["gghost-mv" + v] = -3; }); GSTRIM["gghost-come"] = -2;
/* the kind of a sound in GSVOL */
function gsKind(k) { var w = k.slice(k.lastIndexOf("-") + 1); var q = /^(map|ev|mom|turn|gold|ui)-/.exec(k); return q ? q[1] : /^dice-(hit|miss)/.test(k) ? "ring" : /^dice/.test(k) ? "dice" : /^(battle|retreat)/.test(k) ? "battle" : GSVOL[w] && w !== "ab" ? w : "ab"; }

/* nothing rings on: every sound has faded away 0.75 s after the end of its scene (his wish: no lingering sounds) */
(function () { var C = SDECK.units.cards, k, v, E; for (k in C) for (v = 0; v < 5; v++) { E = v ? C[k]["v" + v] : C[k]; if (E && !E.cut) E.cut = [0, E.T + 0.25]; } })();
