/* Builds docs/game-sound-<page>.html, the working page of the sounds of units (later bosses, map, menus): docs/game-sound/ + the sound kit and recordings of docs/card-sound/
   + the scenes of docs/boss-art.html + the game's sounds of today. node scripts/make-game-sound.js units (after make-boss-art.js). The page for him = finished videos: make-game-sound-clips.js */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, ".."), rd = (f) => fs.readFileSync(path.join(R, f), "utf8");
const PAGES = { units: ["Unit sounds", ["unit-sounds", "elite-sounds", "battle-sounds"], ["945-sound-kit", "977-battle-sound", "980-move-sound"]] };
const id = process.argv[2] || "units", [title, files, old] = PAGES[id];
const h = rd("docs/boss-art.html"), a = h.indexOf("<script>") + 8, art = h.slice(a, h.indexOf("</script>", a));
const map = h.match(/data:image\/webp;base64,[^"]+/)[0], D = path.join(R, "docs/card-sound/clips"), C = {};
fs.readdirSync(D).forEach((f) => (C[f.replace(".mp3", "")] = fs.readFileSync(path.join(D, f)).toString("base64")));
const P = { TITLE: title, MAP: map, ART: art, KIT: old.map((f) => rd("src/js/" + f + ".js")).join("\n"), ENGINE: [rd("docs/card-sound/sound-kit.js"), ...["game-kit", ...files, "trim"].map((f) => rd("docs/game-sound/" + f + ".js"))].join("\n"), CLIPS: JSON.stringify(C), LIST: rd("docs/game-sound/list-" + id + ".js") };
const out = rd("docs/game-sound/page.tpl.html").replace(/%(TITLE|MAP|ART|KIT|ENGINE|CLIPS|LIST)%/g, (_, k) => P[k]);
fs.writeFileSync(path.join(R, "docs/game-sound-" + id + ".html"), out); console.log("docs/game-sound-" + id + ".html", out.length);
