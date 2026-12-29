// Builds the page docs/map-art.html: pictures of docs/map-art/map-art.js with units on it (taken from docs/boss-art.html) and every terrain drawn live.
// node scripts/make-map-art.js   (PW_CHROMIUM = path of the browser)
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const D = path.resolve(__dirname, "../docs") + "/", art = ["map-art", "home-art"].map((f) => fs.readFileSync(D + "map-art/" + f + ".js", "utf8")).join("\n"), M = JSON.parse(fs.readFileSync(D + "map-art/sample.json", "utf8"));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined }), p = await b.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1.7 });
  p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.goto("file://" + D + "boss-art.html");
  await p.addScriptTag({ content: art });
  const pics = {};
  /* the four kingdoms of the sample play Salt, Forge, Nature and Arcana */
  M.cells.forEach((q) => { const h = { 0: "frost", 1: "forge", 2: "thorn", 3: "arcana" }[q.r]; if (q.t === "plains" && h) q.t = "h-" + h; });
  for (const [name, box] of [["map", [40, 20, 920, 600]], ["z1", [78, 252, 300, 180]], ["z2", [404, 60, 300, 180]]]) {
    await p.evaluate(([M, box]) => {
      const W = 1200, H = Math.round((W * box[3]) / box[2]), col = (i) => M.cells[i].o || "#8a8f98", L = [];
      document.body.innerHTML = '<div id=w style="position:absolute;left:0;top:0;width:' + W + "px;height:" + H + 'px"><canvas id=c width=' + W * 1.7 + " height=" + H * 1.7 + ' style="display:block;width:' + W + "px;height:" + H + 'px"></canvas></div>';
      mapArt(document.getElementById("c"), Object.assign({}, M, { box }));
      const put = (i, svg, z, x, y) => { const a = M.cells[i].p; L.push([a[1] + y + (z > 0.3 ? -3 : 0), '<g transform="translate(' + (a[0] + x) + " " + (a[1] + y - 8 * (z > 0.3 ? 0 : 0.5)) + ") scale(" + z + ')">' + svg + "</g>"]); };
      const U = (i, id, x, y, z) => put(i, unitArt(id, col(i)), z || 0.25, x || 0, y || 0);
      ["frost:0", "forge:74", "thorn:3", "arcana:79"].forEach((q) => { const [st, i] = q.split(":"); put(+i, castleArt(+i === 74 ? "cap2" : "cap1", st, col(+i)), 0.36, 0, 0); });
      put(8, unitArt("gskel", GNEU), 0.28, 0, 9); put(45, unitArt("ggolem", GNEU), 0.3, 0, 9); put(52, unitArt("gslime", GNEU), 0.28, 0, 9); put(54, unitArt("gwolf", GNEU), 0.28, 0, 9);
      U(38, "foot", -9, 2); U(38, "foot", 0, 5); U(38, "siege", 10, -2, 0.28); U(24, "fighter"); U(63, "wizard", -5, 1); U(63, "priest", 6, 4);
      U(39, "dragon", 0, 0, 0.31); U(27, "fighter", -6, 0); U(27, "foot", 6, 4); U(16, "rogue"); U(5, "wizard"); U(12, "foot", -6, 0); U(12, "foot", 5, 3);
      U(46, "monster", 0, 0, 0.31); U(33, "foot"); U(9, "general", 0, 0, 0.387); U(57, "fighter"); U(69, "foot", -6, 0); U(69, "priest", 6, 3); U(84, "storm", 0, 0, 0.31);
      put(29, bossArt("stone", true), 0.36, 0, 0); put(61, bossArt("stars", false), 0.36, 0, 0);
      document.getElementById("w").insertAdjacentHTML("beforeend", '<svg viewBox="' + box.join(" ") + '" width=' + W + " height=" + H + ' style="position:absolute;left:0;top:0;overflow:hidden">' + L.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join("") + "</svg>");
    }, [M, box]);
    await p.waitForTimeout(300);
    pics[name] = "data:image/jpeg;base64," + (await p.locator("#w").screenshot({ type: "jpeg", quality: 86 })).toString("base64");
  }
  /* every deck: its capital with two spaces of its homeland; then the vault */
  const home = {}, HN = await p.evaluate(() => HOMES), HC = ["#d9483f", "#3f8fe0", "#4fae55", "#9a5ed0", "#e0a030", "#2fb5ad", "#e06a9c"];
  const shot = (cells, box, put, W) => p.evaluate(([cells, box, put, W]) => {
    const H = Math.round((W * box[3]) / box[2]);
    document.body.innerHTML = '<div id=w style="position:absolute;left:0;top:0;width:' + W + "px;height:" + H + 'px"><canvas id=c width=' + W * 1.7 + " height=" + H * 1.7 + ' style="display:block;width:' + W + "px;height:" + H + 'px"></canvas></div>';
    mapArt(document.getElementById("c"), { box, cells });
    document.getElementById("w").insertAdjacentHTML("beforeend", '<svg viewBox="' + box.join(" ") + '" width=' + W + " height=" + H + ' style="position:absolute;left:0;top:0;overflow:hidden">' + put.map((q) => '<g transform="translate(' + q[2] + " " + q[3] + ") scale(" + q[4] + ')">' + (q[0] === "castle" ? castleArt("cap2", q[1], q[5]) : unitArt(q[0], q[5] || GNEU)) + "</g>").join("") + "</svg>");
  }, [cells, box, put, W]);
  const snap = async () => { await p.waitForTimeout(60); return "data:image/jpeg;base64," + (await p.locator("#w").screenshot({ type: "jpeg", quality: 84 })).toString("base64"); };
  const TRI = [["M-31-20L2-33L34-18L31 16L-2 31L-33 15Z", 0, 0], ["M34-18L66-31L95-14L93 18L62 32L31 16Z", 63, 0], ["M31 16L62 32L63 62L33 78L0 63L-2 31Z", 31, 47]];
  let hi = 0;
  for (const k in HN) { const o = HC[hi % 7]; hi++; await shot(TRI.map((q, i) => ({ d: q[0].replace(/(\d)-/g, "$1 -"), p: [q[1], q[2]], t: "h-" + k, s: 0, r: 1, o, cap: i ? 0 : 1 })), [-42, -44, 146, 131], [["castle", k, 0, 0, 0.4, o], ["fighter", "", 63, 3, 0.27, o], ["foot", "", 31, 50, 0.27, o]], 440); home[HN[k]] = await snap(); }
  await shot([{ d: "M-36 -24L4 -38L40 -20L37 18L-2 36L-39 18Z", p: [0, 0], t: "dungeon", s: 0, r: 1, o: 0 }], [-56, -45, 112, 88], [["gsentry", "", 0, 8, 0.3]], 760); pics.vault = await snap();
  await b.close();
  let h = fs.readFileSync(D + "map-art/page.tpl.html", "utf8");
  h = h.replace("@@homes@@", () => Object.keys(home).map((k) => '<figure><img alt="Homeland and capital of the ' + k + ' deck" src="' + home[k] + '"><figcaption>' + k + "</figcaption></figure>").join(""));
  for (const k in pics) h = h.replace("@@" + k + "@@", () => pics[k]);
  h = h.replace("/*@@art@@*/", () => art);
  fs.writeFileSync(D + "map-art.html", h);
  console.log("docs/map-art.html", h.length);
})();
