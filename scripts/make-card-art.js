/* Builds docs/card-art.html, the review page of the card effects with the new figures: docs/card-art/page.tpl.html + the figures (docs/boss-art), the map (docs/map-art) and docs/card-art/*.js.
   node scripts/make-card-art.js (npm run build first: card texts and deck colours are read from the game) */
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "../docs/"), rd = (f) => fs.readFileSync(D + f, "utf8");
const DECKS = ["deal-kit", "salt-cards", "stone-kit", "stone-cards", "smoke-cards", "spark-kit", "spark-cards", "nature-kit", "nature-cards", "beast-kit", "beast-cards", "chord-kit", "chord-cards", "eclipse-kit", "eclipse-cards", "arcana-kit", "arcana-cards", "oath-kit", "oath-cards", "pact-kit", "pact-cards", "blood-kit", "blood-cards", "greed-kit", "greed-cards", "momentum-kit", "momentum-cards", "fate-kit", "fate-cards", "undead-kit", "undead-cards", "stars-kit", "stars-cards", "forge-kit", "forge-cards", "illusion-kit", "illusion-cards", "deal-cards", "deal-cards2", "deal-cards3", "deal-cards4"];
(async () => {
  const { JSDOM } = require("jsdom"), w = new JSDOM(require("../test/lib").html(), { runScripts: "dangerously", url: "http://localhost/", pretendToBeVisual: true }).window;
  await new Promise((r) => setTimeout(r, 300));
  const L = w.RealmCards.get(), col = {}, txt = {}; L.decks.forEach((d) => (col[d.id] = d.color)); L.cards.forEach((c) => (txt[c.id] = c.text)); const tx = JSON.parse(JSON.stringify(txt)); w.close();
  /* the figures and their moves are the script of the page docs/boss-art.html, without its last part */
  const h = rd("boss-art.html"), a = h.indexOf("<script>") + 8, art = h.slice(a, h.indexOf("</script>", a));
  const M = JSON.parse(rd("map-art/sample.json")), KD = { 0: "sleet", 74: "blood", 3: "nature", 79: "arcana" }, OC = Object.keys(KD).map((n) => M.cells[n].o);
  M.cells.forEach((q) => { const i = OC.indexOf(q.o); if (i >= 0) q.o = col[KD[Object.keys(KD)[i]]]; if (q.s) q.o = 0; const s = { 0: "frost", 1: "blood", 2: "thorn", 3: "arcana" }[q.r]; if (q.t === "plains" && s) q.t = "h-" + s; });
  const js = art + rd("boss-art/disguise-art.js") + ["map-art", "rim-art", "home-art", "route-art", "build-art", "effect-art", "cover-art"].map((f) => rd("map-art/" + f + ".js")).join("\n") + rd("card-art/card-kit.js") + DECKS.map((f) => rd("card-art/" + f + ".js")).join("\n") +
    "\nCMAP=" + JSON.stringify({ cells: M.cells }) + ";(function(){var X=" + JSON.stringify(Object.fromEntries(DECKS.flatMap((f) => [...rd("card-art/" + f + ".js").matchAll(/id: "([^"]+)"/g)].map((m) => [m[1], tx[m[1]]])))) + ",C=" + JSON.stringify(col) + ";Object.keys(CARDS).forEach(function(d){CARDS[d].own=C[d]||CARDS[d].own;CARDS[d].foe=d==='blood'?'#3f8fe0':C.blood;CARDS[d].list.forEach(function(c){c.x=X[c.id]||c.x||''})})})();";
  const out = rd("card-art/page.tpl.html").replace("%ART%", () => js); fs.writeFileSync(D + "card-art.html", out); console.log("docs/card-art.html", out.length, tx["sleet-frozen-gaze"]); process.exit(0);
})();
