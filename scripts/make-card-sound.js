/* Builds docs/card-sound.html, the listening page of the card sounds: docs/card-sound/ (kit, decks, recordings, page.tpl.html) + the scenes of docs/card-art.html
   + the game's sounds of today for the comparison. node scripts/make-card-sound.js (after make-card-art.js) */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, ".."), rd = (f) => fs.readFileSync(path.join(R, f), "utf8");
const DECKS = ["spark", "salt", "stone", "forge"], OLD = ["945-sound-kit", "946-spark-sound", "948-salt-sound", "952-stone-sound", "955-deck-sound", "959-forge-sound", "972-sound-cues", "973-sound-cue-table", "987-lock-sounds"];
const h = rd("docs/card-art.html"), a = h.indexOf("<script>") + 8, D = path.join(R, "docs/card-sound/clips"), C = {};
fs.readdirSync(D).forEach((f) => (C[f.replace(".mp3", "")] = fs.readFileSync(path.join(D, f)).toString("base64")));
const P = { ART: h.slice(a, h.indexOf("</script>", a)), KIT: "var SNDUI={};var uiSound=function(){};" + OLD.map((f) => rd("src/js/" + f + ".js")).join("\n"), ENGINE: ["sound-kit"].concat(DECKS.map((d) => d + "-sounds")).map((f) => rd("docs/card-sound/" + f + ".js")).join("\n"), CLIPS: JSON.stringify(C) };
const out = rd("docs/card-sound/page.tpl.html").replace(/%(ART|KIT|ENGINE|CLIPS)%/g, (_, k) => P[k]);
fs.writeFileSync(path.join(R, "docs/card-sound.html"), out); console.log("docs/card-sound.html", out.length, "recordings", P.CLIPS.length, "recipes", P.ENGINE.length);
