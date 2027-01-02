// Builds the page docs/map-art.html: pictures of docs/map-art/map-art.js with units on it (taken from docs/boss-art.html) and every terrain drawn live.
// node scripts/make-map-art.js   (PW_CHROMIUM = path of the browser; ONLY=storm,tide OUT=dir = only these pictures as files, to look at while drawing)
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
/* the colour of every deck, read from the game (npm run build first): HOMES has the deck names */
const deckColours = async () => { const { JSDOM } = require("jsdom"), w = new JSDOM(require("../test/lib").html(), { virtualConsole: new (require("jsdom").VirtualConsole)(), runScripts: "dangerously", url: "http://localhost/", pretendToBeVisual: true }).window; await new Promise((r) => setTimeout(r, 300)); const o = {}; w.RealmCards.get().decks.forEach((d) => (o[d.name] = d.color)); w.close(); return o; };
const D = path.resolve(__dirname, "../docs") + "/", art = ["map-art", "rim-art", "home-art", "route-art", "build-art", "effect-art", "mark-art", "event-art", "cover-art"].map((f) => fs.readFileSync(D + "map-art/" + f + ".js", "utf8")).join("\n"), M = JSON.parse(fs.readFileSync(D + "map-art/sample.json", "utf8"));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined }), p = await b.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1.7 });
  const DC = await deckColours(), KD = ["Salt", "Forge", "Nature", "Arcana"];
  p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.goto("file://" + D + "boss-art.html");
  await p.addScriptTag({ content: art });
  /* smaller pictures for phones */
  const small = (buf, w) => q0.evaluate(async ([d, w]) => { const i = new Image(); i.src = "data:image/png;base64," + d; await i.decode(); const c = document.createElement("canvas"), k = Math.min(1, w / i.width); c.width = i.width * k; c.height = i.height * k; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL("image/webp", 0.82); }, [buf.toString("base64"), w]);
  const q0 = await b.newPage(), pics = {};
  /* the four kingdoms of the sample play Salt, Forge, Nature and Arcana, in the colours of these decks */
  const OC = [0, 74, 3, 79].map((n) => M.cells[n].o); M.cells.forEach((q) => { const i = OC.indexOf(q.o); if (i >= 0) q.o = DC[KD[i]]; });
  M.cells.forEach((q) => { const h = { 0: "frost", 1: "forge", 2: "thorn", 3: "arcana" }[q.r]; if (q.t === "plains" && h) q.t = "h-" + h; });
  /* neighbours, shortest ways, incomes and what lies on the sample map */
  const NB = M.cells.map(() => []), ED = {};
  M.cells.forEach((q, n) => { const v = q.d.replace(/[MZ]/g, "").split("L").map((z) => z.trim()); v.forEach((a, i) => { const b = v[(i + 1) % v.length]; if (a !== b) { const k = [a, b].sort().join("|"); (ED[k] = ED[k] || []).push(n); } }); });
  Object.values(ED).forEach((e) => { if (e.length === 2) { NB[e[0]].push(e[1]); NB[e[1]].push(e[0]); } });
  const way = (a, b, sea) => { const from = { [a]: -1 }, Q = [a]; for (let i = 0; i < Q.length; i++) NB[Q[i]].forEach((m) => { if (!(m in from) && !!M.cells[m].s === !!sea && M.cells[m].t !== "dungeon") { from[m] = Q[i]; Q.push(m); } }); const o = []; for (let n = b; n !== -1 && n !== undefined; n = from[n]) o.unshift(n); return o; };
  /* many ways as chains that end where they meet, as stRoadChains does in the game */
  const chains = (L) => { const A = {}, done = {}, out = []; L.forEach((w) => w.forEach((n, i) => { if (i) [[n, w[i - 1]], [w[i - 1], n]].forEach(([x, y]) => (A[x] = A[x] || new Set()).add(y)); })); const key = (x, y) => [x, y].sort().join(); const all = Object.keys(A).map(Number), ends = all.filter((n) => A[n].size !== 2); /* the last ones = closed rings */ ends.concat(all.filter((n) => A[n].size === 2)).forEach((n) => A[n].forEach((m) => { if (done[key(n, m)]) return; const o = [n]; let x = n, y = m; for (;;) { done[key(x, y)] = 1; o.push(y); if (A[y].size !== 2 || y === n) break; const z = [...A[y]].find((q) => q !== x); x = y; y = z; } out.push(o); })); return out; };
  /* spaces with units on them: the banner takes the next space of its region */
  const busy = [38, 24, 63, 39, 27, 16, 5, 12, 46, 33, 9, 57, 69, 84, 29, 61];
  const R = {}; M.cells.forEach((q, n) => { if (!q.s && q.t !== "dungeon") (R[q.r] = R[q.r] || []).push(n); });
  Object.values(R).forEach((L) => { const X = [0, 1].map((k) => L.reduce((a, n) => a + M.cells[n].p[k], 0) / L.length), f = (n) => Math.hypot(M.cells[n].p[0] - X[0], M.cells[n].p[1] - X[1]), b = L.filter((n) => !M.cells[n].cap && !busy.includes(n)).sort((x, y) => f(x) - f(y))[0], o = M.cells[L[0]].o; M.cells[b].inc = /^h-/.test(M.cells[b].t) ? 5 : Math.max(3, L.length); M.cells[b].pay = o && L.every((n) => M.cells[n].o === o) ? o : 0; });
  const col = (i) => M.cells[i].o, CP = [0, 74, 3, 79], pairs = CP.flatMap((a, i) => CP.slice(i + 1).map((b) => [a, b]));
  const ways = [{ k: "road", c: [74, 64, 65, 138, 139, 66], o: col(74) }, { k: "pontoon", c: [65, 138, 139, 66], o: col(74) }, { k: "road", c: way(0, 27), o: col(0) }, { k: "pontoon", c: [71, 135, 72], o: col(71) }, { k: "trail", c: way(70, 41), o: col(70) }];
  /* constructions and effects that stay for a while, one list for each picture; own = spaces a kingdom holds in that picture only */
  const wall = (n, hp) => ({ k: "wall", c: n, n: NB[n].filter((m) => !M.cells[m].s && M.cells[m].o !== col(n)), o: col(n), hp }), PINK = DC.Nebula, MAPB = [{ k: "fort", c: 75, o: col(75), y: 6, hp: 6 }];
  const SEA = [111, 93, 110, 95], TID = [1, 5, 4], RIDGE = [];
  /* a ridge from space to space across the middle of the map: every border between the two halves */
  { const top = new Set([28, 29, 30, 31, 32, 17, 18, 19]), bot = new Set([41, 42, 43, 44, 45, 40]); top.forEach((a) => NB[a].forEach((b) => bot.has(b) && RIDGE.push([a, b]))); }
  const BU = {
    bwall: { b: [wall(57, 10)] }, bfort: { b: MAPB }, bdome: { b: [{ k: "dome", c: [33, ...NB[33]], o: col(33), hp: 15 }] },
    root: { w: [{ k: "roots", c: [65, 137, 66], o: DC.Nature }] }, root2: { w: [{ k: "roots", c: [65, 137, 66], o: DC.Nature, last: 1 }] },
    star: { own: [[30, 31, 43, 42], PINK], b: [{ k: "link", c: [30, 31, 43], s: [30, 31, 43], o: PINK }, { k: "star", c: 30, o: PINK, kind: "red" }, { k: "star", c: 31, o: PINK, kind: "neutron" }, { k: "star", c: 43, o: PINK, kind: "nebula" }, { k: "star", c: 42, o: PINK, kind: "hole" }] },
    worm: { own: [[30, 42], PINK], b: [{ k: "worm", c: 30, o: PINK }, { k: "worm", c: 42, o: PINK }] },
    fire: { b: [{ k: "burn", c: 30 }, { k: "firewall", a: 42, b: 43, o: DC.Spark }] }, burnt: { b: [{ k: "burnt", c: R[7].slice(), o: DC.Spark }] },
    lair1: { lair: 43, b: [{ k: "lair", c: [43, 30, 31, 44, 42, 29], st: "frost", o: DC.Salt, n: "The Drowned Choir" }], boss: [43, "sleet"] },
    lair2: { lair: 43, b: [{ k: "lair", c: [43, 30, 31, 44, 42, 29], st: "forge", o: DC.Forge, n: "Rust Colossus" }], boss: [43, "forge"] },
    war: { b: [{ k: "war", c: 31, o: col(3) }, { k: "war", c: 43, o: col(0), cas: 1 }] },
    trap1: { b: ["sinkhole", "brambles", "ambush"].map((t, i) => ({ k: "trap", c: [31, 30, 43][i], t, o: DC.Nature })) }, trap2: { b: ["seamon", "iceberg", "snare"].map((t, i) => ({ k: "trap", c: [111, 93, 110][i], t, o: DC.Salt })) },
    bio: { bfx: 1 }, chalk1: { b: [{ k: "chalk", s: "growth", c: [29, 30, 31, 43, 42] }, { k: "chalk", s: "star", c: [32] }, { k: "chalk", s: "goblin", c: [54] }] }, chalk2: { b: [{ k: "chalk", s: "frost", c: SEA }, { k: "chalk", s: "gate", c: [5] }] },
    frost: { b: [{ k: "frost", c: SEA }] }, tide: { tide: TID, b: [{ k: "tide", c: TID, o: col(0) }] }, growth: { b: [{ k: "growth", c: [29, 30, 31, 43, 42] }] }, cinder: { b: [{ k: "cinder", c: [29, 30, 31, 43, 42] }] },
    sunder: { b: [{ k: "sunder", e: RIDGE }] }, storm: { b: [{ k: "storm", c: 43 }] }, crater: { b: [{ k: "crater", c: 31 }] }, hoard: { b: [{ k: "hoard", c: 93 }] }, moon: { moon: 1 }, sky: { b: [{ k: "meteor", c: 31 }] },
    gates: { b: [{ k: "gate", c: 30, o: DC.Nature }, { k: "gate", c: 44, o: DC.Arcana }] }, vaults: { open: 1 }, loot: { loot: 43 },
    bwall1: { b: [Object.assign(wall(57, 6), { mx: 10 })] }, bwall2: { b: [Object.assign(wall(57, 2), { mx: 10 })] }, bfort1: { b: [{ ...MAPB[0], hp: 6, mx: 10 }] }, bfort2: { b: [{ ...MAPB[0], hp: 3, mx: 10 }] },
    bdome1: { b: [{ k: "dome", c: [33, ...NB[33]], o: col(33), hp: 9, mx: 15 }] }, bdome2: { b: [{ k: "dome", c: [33, ...NB[33]], o: col(33), hp: 3, mx: 15 }] },
    lair3: { lair: 43, b: [{ k: "lair", c: [43, 30, 31, 44, 42, 29], st: "forge", o: DC.Forge, n: "Rust Colossus", away: 3 }] },
    whisper: { b: [{ k: "whisper", c: R[7].slice() }] }, gas: { b: [{ k: "gas", c: 30, o: DC.Plague }, { k: "rot", c: 43, o: DC.Plague }] }, fstorm: { b: [{ k: "fstorm", c: R[7].slice(), o: DC.Spark }] }, hill: { b: [{ k: "hill", c: 31 }, { k: "stab", c: 43 }] },
    veil: { b: [{ k: "corrupt", c: [44, 31, 32, 46, 57] }], veil: [44, 31, 32, 46, 57] },
    corr: { b: [{ k: "corrupt", c: [44, 31, 32, 46, 57] }, { k: "soon", c: [58] }, { k: "heart", c: 44, hp: 20 }] },
  };
  /* wind tunnels and slipstreams: worked out by the module of the game itself, one main route and a branch per capital */
  const WR = new Function("cells", "stRoadChains", fs.readFileSync(path.join(__dirname, "../src/js/998-wind-routes.js"), "utf8") + ";return {land: mlLandRoute, sea: mlSeaRoute, ways: mlWays};")(M.cells.map((q, n) => ({ sea: !!q.s, dungeon: q.t === "dungeon", nb: NB[n], p: q.p })), (E) => chains(E.map((e) => [e[0], e[1]])));
  const late = [["wind", WR.land(CP)], ["slip", WR.sea(CP)]].flatMap(([k, E]) => WR.ways(E).map((w) => ({ k, c: w.c, b: w.b })));
  const ONLY = process.env.ONLY && process.env.ONLY.split(",");
  for (const [name, box, W2] of [["map", [40, 20, 920, 600], ways], ["z1", [78, 252, 300, 180], ways], ["z2", [404, 60, 300, 180], ways], ["road", [70, 400, 250, 150], ways], ["pon", [214, 400, 210, 126], ways], ["trail", [400, 250, 250, 150], ways], ["bwall", [485, 290, 215, 129], ways], ["bfort", [70, 420, 215, 129], ways], ["bdome", [565, 140, 275, 200], []], ["bwall1", [485, 290, 215, 129], ways], ["bwall2", [485, 290, 215, 129], ways], ["bfort1", [70, 420, 215, 129], ways], ["bfort2", [70, 420, 215, 129], ways], ["bdome1", [565, 140, 275, 200], []], ["bdome2", [565, 140, 275, 200], []], ["lair3", [450, 225, 235, 141], []], ["whisper", [270, 290, 250, 150], []], ["gas", [430, 215, 260, 156], []], ["fstorm", [270, 290, 250, 150], []], ["hill", [430, 215, 260, 156], []], ["veil", [535, 235, 265, 175], []], ["root", [205, 345, 215, 129], []], ["root2", [205, 345, 215, 129], []], ["star", [450, 225, 235, 141], []], ["worm", [430, 235, 215, 129], []], ["fire", [450, 235, 215, 129], []], ["burnt", [270, 290, 250, 150], []], ["corr", [535, 235, 265, 175], []], ["late", [40, 20, 920, 600], late], ["wind", [230, 170, 250, 150], late], ["slip", [560, 420, 250, 150], late], ["lair1", [450, 225, 235, 141], []], ["lair2", [450, 225, 235, 141], []], ["war", [430, 215, 260, 156], []], ["trap1", [430, 215, 260, 156], []], ["trap2", [175, 20, 250, 150], []], ["bio", [430, 215, 260, 156], []], ["chalk1", [440, 210, 275, 165], []], ["chalk2", [80, 25, 300, 180], []], ["frost", [80, 25, 300, 180], []], ["tide", [215, 45, 250, 150], []], ["growth", [430, 215, 260, 156], []], ["cinder", [430, 215, 260, 156], []], ["sunder", [420, 190, 300, 180], []], ["storm", [430, 215, 260, 156], []], ["crater", [500, 215, 200, 120], []], ["hoard", [215, 2, 200, 120], []], ["moon", [40, 20, 920, 600], ways], ["sky", [500, 215, 200, 120], []], ["gates", [430, 215, 260, 156], []], ["vaults", [560, 285, 200, 120], []], ["loot", [430, 215, 260, 156], []], ["fog", [40, 20, 920, 600], ways], ["fogz", [340, 200, 250, 150], ways], ["sea1", [180, 20, 250, 150], []], ["sea2", [590, 395, 250, 150], []], ["smk1", [480, 220, 250, 150], []], ["smk2", [480, 220, 250, 150], []]]) {
    if (ONLY && !ONLY.includes(name)) continue;
    const bu = BU[name] || {}, OLD = M.cells.map((q) => q.o);
    M.ways = bu.w || W2;
    M.moon = bu.moon || 0;
    M.builds = bu.b || (W2 === ways ? MAPB : []);
    /* what covers the map in this picture: fog as Salt sees it, captured sea, smoke of Arcana for others and for themselves */
    M.cells.forEach((q) => { delete q.fog; delete q.smk; delete q.see; delete q.veil; delete q.bfx; q.open = q.t === "dungeon" && bu.open; if (q.s) q.o = 0; });
    if (bu.veil) bu.veil.forEach((n) => (M.cells[n].veil = 1));
    if (bu.own) bu.own[0].forEach((n) => (M.cells[n].o = bu.own[1]));
    if (bu.tide) bu.tide.forEach((n) => (M.cells[n].s = 1));
    if (bu.lair) M.builds[0].c.forEach((n) => (M.cells[n].o = 0));
    if (bu.bfx) M.cells.forEach((q) => { if (q.inc) q.bfx = { plains: "Move +1", desert: "+5g", moor: "+5g", dell: "Calm", heath: "Ignites", forest: "Hidden" }[q.t] || "Slowed"; });
    const salt = col(0), seen = new Set(M.cells.flatMap((q, n) => (q.o === salt ? [n, ...NB[n]] : [])));
    if (/fog|sea/.test(name)) [[[111, 93, 110], 0], [[117, 135], 79], [[137], 74]].forEach(([L, k]) => L.forEach((n) => (M.cells[n].o = col(k))));
    if (/fog/.test(name)) M.cells.forEach((q, n) => { if (!seen.has(n)) q.fog = 1; });
    if (/smk/.test(name)) [56, 57, 70, 69, 43, 30, 31].forEach((n) => { M.cells[n].smk = col(79); if (name === "smk2") M.cells[n].see = 1; });
    await p.evaluate(([M, box, bu]) => {
      const W = 1200, H = Math.round((W * box[3]) / box[2]), col = (i) => M.cells[i].o || "#8a8f98", L = [];
      document.body.innerHTML = '<div id=w style="position:absolute;left:0;top:0;width:' + W + "px;height:" + H + 'px"><canvas id=c width=' + W * 1.7 + " height=" + H * 1.7 + ' style="display:block;width:' + W + "px;height:" + H + 'px"></canvas></div>';
      mapArt(document.getElementById("c"), Object.assign({}, M, { box }));
      const put = (i, svg, z, x, y) => { if (M.cells[i].fog || M.cells[i].veil || (M.cells[i].smk && !M.cells[i].see)) return; const a = M.cells[i].p; L.push([a[1] + y + (z > 0.3 ? -3 : 0), '<g transform="translate(' + (a[0] + x) + " " + (a[1] + y - 8 * (z > 0.3 ? 0 : 0.5)) + ") scale(" + z + ')">' + svg + "</g>"]); };
      const U = (i, id, x, y, z) => (bu.tide || []).includes(i) || (bu.lair && Math.abs(M.cells[i].p[0] - 560) < 110) ? 0 : put(i, unitArt(id, col(i)), z || 0.25, x || 0, y || 0);
      ["frost:0", "forge:74", "thorn:3", "arcana:79"].forEach((q) => { const [st, i] = q.split(":"); put(+i, castleArt(+i === 74 ? "cap2" : "cap1", st, col(+i)), 0.36, 0, 0); });
      put(8, unitArt("gskel", GNEU), 0.28, 0, 9); put(bu.open ? 58 : 45, unitArt("ggolem", GNEU), 0.3, 0, bu.open ? 2 : 9); put(52, unitArt("gslime", GNEU), 0.28, 0, 9); put(54, unitArt("gwolf", GNEU), 0.28, 0, 9);
      U(38, "foot", -9, 2); U(38, "foot", 0, 5); U(38, "siege", 10, -2, 0.28); U(24, "fighter"); U(63, "wizard", -5, 1); U(63, "priest", 6, 4);
      U(39, "dragon", 0, 0, 0.31); U(27, "fighter", -6, 0); U(27, "foot", 6, 4); U(16, "rogue"); U(5, "wizard"); U(12, "foot", -6, 0); U(12, "foot", 5, 3);
      U(46, "monster", 0, 0, 0.31); U(33, "foot"); U(9, "general", 0, 0, 0.387); U(57, "fighter"); U(69, "foot", -6, 0); U(69, "priest", 6, 3); U(84, "storm", 0, 0, 0.31);
      if (M.cells[111].o) { U(111, "warship", 0, 4, 0.31); U(135, "warship", 0, 6, 0.31); }
      if (M.cells[43].see || M.cells[43].smk) U(43, "rogue", 0, 2);
      put(29, bossArt("stone", true), 0.36, 0, 0); if (bu.lair) L.length = 0; else put(61, bossArt("stars", false), 0.36, 0, 0);
      if (bu.boss) put(bu.boss[0], bossArt(bu.boss[1], false), 0.36, 0, 0);
      if (bu.loot) put(bu.loot, lootGoblin(), 0.31, 0, 6);
      if (bu.war) { U(31, "foot", 0, 4); U(43, "fighter", 0, 4); }
      if (bu.frost) { U(111, "foot", 0, 4); U(93, "fighter", 0, 4); }
      if (bu.crater) U(31, "foot", -9, 16);
      if (bu.none) L.length = 0;
      document.getElementById("w").insertAdjacentHTML("beforeend", '<svg viewBox="' + box.join(" ") + '" width=' + W + " height=" + H + ' style="position:absolute;left:0;top:0;overflow:hidden">' + L.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join("") + "</svg>");
    }, [M, box, { open: bu.open, boss: bu.boss, loot: bu.loot, lair: bu.lair, war: /war|sunder|trap|gates|gas|hill/.test(name), frost: name === "frost", tide: bu.tide, crater: name === "crater", growth: name === "growth", none: /storm|chalk1/.test(name) }]);
    await p.waitForTimeout(300);
    OLD.forEach((o, n) => (M.cells[n].o = o)); if (bu.tide) bu.tide.forEach((n) => (M.cells[n].s = 0));
    if (ONLY) { await p.locator("#w").screenshot({ path: process.env.OUT + "/" + name + ".png" }); continue; }
    pics[name] = await small(await p.locator("#w").screenshot(), box[2] > 500 ? 2000 : 1100);
  }
  if (ONLY) return b.close();
  /* every deck: its capital with two spaces of its homeland; then the vault */
  const home = {}, HN = await p.evaluate(() => HOMES);
  const shot = (cells, box, put, W) => p.evaluate(([cells, box, put, W]) => {
    const H = Math.round((W * box[3]) / box[2]);
    document.body.innerHTML = '<div id=w style="position:absolute;left:0;top:0;width:' + W + "px;height:" + H + 'px"><canvas id=c width=' + W * 1.7 + " height=" + H * 1.7 + ' style="display:block;width:' + W + "px;height:" + H + 'px"></canvas></div>';
    mapArt(document.getElementById("c"), { box, cells });
    document.getElementById("w").insertAdjacentHTML("beforeend", '<svg viewBox="' + box.join(" ") + '" width=' + W + " height=" + H + ' style="position:absolute;left:0;top:0;overflow:hidden">' + put.map((q) => '<g transform="translate(' + q[2] + " " + q[3] + ") scale(" + q[4] + ')">' + (q[0] === "castle" ? castleArt("cap2", q[1], q[5]) : unitArt(q[0], q[5] || GNEU)) + "</g>").join("") + "</svg>");
  }, [cells, box, put, W]);
  const snap = async (w) => { await p.waitForTimeout(60); return small(await p.locator("#w").screenshot(), w); };
  const TRI = [["M-31-20L2-33L34-18L31 16L-2 31L-33 15Z", 0, 0], ["M34-18L66-31L95-14L93 18L62 32L31 16Z", 63, 0], ["M31 16L62 32L63 62L33 78L0 63L-2 31Z", 31, 47]];
  for (const k in HN) { const o = DC[HN[k]] || "#8a8f98"; if (!DC[HN[k]]) console.log("no colour for", HN[k]); await shot(TRI.map((q, i) => ({ d: q[0].replace(/(\d)-/g, "$1 -"), p: [q[1], q[2]], t: "h-" + k, s: 0, r: 1, o, cap: i ? 0 : 1 })), [-42, -44, 146, 131], [["castle", k, 0, 0, 0.4, o], ["fighter", "", 63, 3, 0.27, o], ["foot", "", 31, 50, 0.27, o]], 440); home[HN[k]] = await snap(560); }
  await shot([{ d: "M-36 -24L4 -38L40 -20L37 18L-2 36L-39 18Z", p: [0, 0], t: "dungeon", s: 0, r: 1, o: 0 }], [-56, -45, 112, 88], [["gsentry", "", 0, 8, 0.3]], 760); pics.vault = await snap(1100);
  await b.close();
  let h = fs.readFileSync(D + "map-art/page.tpl.html", "utf8");
  h = h.replace("@@homes@@", () => Object.keys(home).map((k) => '<figure><img alt="Homeland and capital of the ' + k + ' deck" src="' + home[k] + '"><figcaption>' + k + "</figcaption></figure>").join(""));
  for (const k in pics) h = h.replace("@@" + k + "@@", () => pics[k]);
  h = h.replace("/*@@art@@*/", () => art + "\nvar DCOL = " + JSON.stringify(Object.fromEntries(Object.keys(HN).map((k) => [k, DC[HN[k]]]))) + ";");
  /* castles and towns are drawn live: the same files as in the game */
  const rd = (f) => fs.readFileSync(D + "boss-art/" + f, "utf8"), SM = JSON.parse(fs.readFileSync(D + "map-art/sample.json", "utf8"));
  /* the piece of map on which the fog can be cleared */
  const FB = [300, 170, 240, 160], near = (q) => { const v = q.d.replace(/[MZ]/g, "").split("L").map((z) => z.trim().split(" ").map(Number)), X = v.map((z) => z[0]), Y = v.map((z) => z[1]); return Math.max(...X) > FB[0] - 5 && Math.min(...X) < FB[0] + FB[2] + 5 && Math.max(...Y) > FB[1] - 5 && Math.min(...Y) < FB[1] + FB[3] + 5; };
  h = h.replace("/*@@fogdata@@*/", () => "var FOGMAP = " + JSON.stringify({ box: FB, cells: M.cells.filter(near).map((q) => ({ d: q.d, p: q.p, t: q.t, s: q.s, r: q.r, o: q.s ? 0 : q.o, cap: q.cap })) }) + ";");
  h = h.replace("/*@@towns@@*/", () => rd("boss-art.js").split("var BOSSART")[0] + rd("castle-art.js") + rd("castle-styles.js") + rd("town-art.js") + "\nvar TOWNCELLS = " + JSON.stringify([74, 64, 75, 65, 51, 50, 49, 63].map((n) => ({ d: SM.cells[n].d, p: SM.cells[n].p }))) + ";");
  fs.writeFileSync(D + "map-art.html", h);
  console.log("docs/map-art.html", h.length);
})();
