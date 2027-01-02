/* louder or softer than the rest of its kind, in dB: one die is softer than a box of dice, the Infiltrator is hardly heard */
var GSTRIM = { "infiltrator-mv": -5, "infiltrator-mv1": -5, "infiltrator-mv2": -5, "infiltrator-mv3": -5, "infiltrator-mv4": -5, "rogue-mv": -3, "rogue-mv1": -3, "rogue-mv2": -3, "rogue-mv3": -3, "rogue-mv4": -3 };
[4, 6, 8, 10, 12, 20].forEach(function (s) { [-4, -2, 0, 2].forEach(function (d, v) { GSTRIM["dice-" + s + (v || "")] = d; }); });
/* the kind of a sound in GSVOL */
function gsKind(k) { var w = k.slice(k.lastIndexOf("-") + 1); return /^dice-(hit|miss)/.test(k) ? "ring" : /^dice/.test(k) ? "dice" : /^(battle|retreat)/.test(k) ? "battle" : GSVOL[w] && w !== "ab" ? w : "ab"; }
