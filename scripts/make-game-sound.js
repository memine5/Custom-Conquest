/* Builds docs/game-sound-<page>.html, the working page of the sounds of units (later bosses, map, menus): docs/game-sound/ + the sound kit and recordings of docs/card-sound/
   + the scenes of docs/boss-art.html + the game's sounds of today. node scripts/make-game-sound.js units (after make-boss-art.js). The page for him = finished videos: make-game-sound-clips.js */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, ".."), rd = (f) => fs.readFileSync(path.join(R, f), "utf8");
const PAGES = { units: ["Unit sounds", ["unit-sounds", "elite-sounds", "battle-sounds"], ["945-sound-kit", "977-battle-sound", "980-move-sound"]],
  bosses: ["Boss sounds", ["unit-sounds", "guard-sounds", "boss-kit", "boss-sounds"], ["945-sound-kit", "977-battle-sound", "980-move-sound"]],
  map: ["Map and menu sounds", ["map-sounds", "menu-sounds"], ["945-sound-kit", "977-battle-sound", "980-move-sound", "952-stone-sound", "975-turn-sound", "982-ui-sound", "998-map-events-sound", "998-moments-sound", "998-region-done|function rgnSound(", "984-intro-sound|SNDUIM.intro =", "984-intro-sound|SNDUIM.enter =", "996-lobby-lockin|SNDUIM.cdtick =", "996-lobby-lockin|SNDUIM.cdgo =", "996-lobby-lockin|SNDUIM.cdstop =", "998-greed-bets|SNDUI.bet ="], 1] };
/* "file|start" = only the piece of code that begins like this, up to its closing bracket */
const cut = (f) => { const [n, q] = f.split("|"), s = rd("src/js/" + n + ".js"); if (!q) return s; const i = s.indexOf(q); let j = s.indexOf("{", i), d = 0; if (i < 0) throw Error("not found: " + f); for (; j < s.length; j++) { if (s[j] === "{") d++; else if (s[j] === "}" && !--d) break; } return s.slice(i, j + 1) + ";"; };
const id = process.argv[2] || "units", [title, files, old, more] = PAGES[id];
/* more = the page also needs the map, the cards and the screens of the decks */
const h = rd(more ? "docs/card-art.html" : "docs/boss-art.html"), a = h.indexOf("<script>") + 8, art = h.slice(a, h.indexOf("</script>", a));
const ui = more ? ["ui-kit", "ui-looks", "ui-looks2", "ui-looks3"].map((f) => rd("docs/ui-art/" + f + ".js")).join("\n") + "\nvar MAPSMP=" + rd("docs/map-art/sample.json") + ";" : "";
const map = rd("docs/boss-art.html").match(/data:image\/webp;base64,[^"]+/)[0], D = path.join(R, "docs/card-sound/clips"), C = {};
fs.readdirSync(D).forEach((f) => (C[f.replace(".mp3", "")] = fs.readFileSync(path.join(D, f)).toString("base64")));
const P = { TITLE: title, MAP: map, FONTS: more ? '<link rel="stylesheet" href="' + /https:\/\/fonts\.googleapis[^"]*/.exec(h)[0] + '">' : "", ART: art + ui, KIT: old.map(cut).join("\n"), ENGINE: [rd("docs/card-sound/sound-kit.js"), ...["step-times", "game-kit", ...files, "trim"].map((f) => rd("docs/game-sound/" + f + ".js"))].join("\n"), CLIPS: JSON.stringify(C), LIST: rd("docs/game-sound/list-" + id + ".js") };
const out = rd("docs/game-sound/page.tpl.html").replace(/%(TITLE|FONTS|MAP|ART|KIT|ENGINE|CLIPS|LIST)%/g, (_, k) => P[k]);
fs.writeFileSync(path.join(R, "docs/game-sound-" + id + ".html"), out); console.log("docs/game-sound-" + id + ".html", out.length);
