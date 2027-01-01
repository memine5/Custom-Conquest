/* Builds docs/sound-demo.html (Fireball in four sound versions) from docs/sound-demo/ + the art of docs/card-art.html + the game's own sound modules.
   node scripts/make-sound-demo.js (after make-card-art.js) */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, ".."), rd = (f) => fs.readFileSync(path.join(R, f), "utf8");
const h = rd("docs/card-art.html"), a = h.indexOf("<script>") + 8, art = h.slice(a, h.indexOf("</script>", a)), D = path.join(R, "docs/sound-demo/clips"), C = {};
fs.readdirSync(D).forEach((f) => (C[f.replace(".mp3", "")] = fs.readFileSync(path.join(D, f)).toString("base64")));
const kit = ["945-sound-kit", "946-spark-sound", "972-sound-cues"].map((f) => rd("src/js/" + f + ".js")).join("\n"), P = { ART: art, KIT: kit, ENGINE: rd("docs/sound-demo/engine.js"), CLIPS: JSON.stringify(C) };
const out = rd("docs/sound-demo/page.tpl.html").replace(/%(ART|KIT|ENGINE|CLIPS)%/g, (_, k) => P[k]);
fs.writeFileSync(path.join(R, "docs/sound-demo.html"), out); console.log("docs/sound-demo.html", out.length);
