// Builds the page docs/map-art.html: pictures of docs/map-art/map-art.js with units on it (taken from docs/boss-art.html) and every terrain drawn live.
// node scripts/make-map-art.js   (PW_CHROMIUM = path of the browser)
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const D = path.resolve(__dirname, "../docs") + "/", art = fs.readFileSync(D + "map-art/map-art.js", "utf8"), M = JSON.parse(fs.readFileSync(D + "map-art/sample.json", "utf8"));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined }), p = await b.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1.7 });
  p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.goto("file://" + D + "boss-art.html");
  await p.addScriptTag({ content: art });
  const pics = {};
  for (const [name, box] of [["map", [40, 20, 920, 600]], ["z1", [78, 252, 300, 180]], ["z2", [404, 60, 300, 180]]]) {
    await p.evaluate(([M, box]) => {
      const W = 1200, H = Math.round((W * box[3]) / box[2]), col = (i) => M.cells[i].o || "#8a8f98", L = [];
      document.body.innerHTML = '<div id=w style="position:absolute;left:0;top:0;width:' + W + "px;height:" + H + 'px"><canvas id=c width=' + W * 1.7 + " height=" + H * 1.7 + ' style="display:block;width:' + W + "px;height:" + H + 'px"></canvas></div>';
      mapArt(document.getElementById("c"), Object.assign({}, M, { box }));
      const put = (i, svg, z, x, y) => { const a = M.cells[i].p; L.push([a[1] + y + (z > 0.3 ? -3 : 0), '<g transform="translate(' + (a[0] + x) + " " + (a[1] + y - 8 * (z > 0.3 ? 0 : 0.5)) + ") scale(" + z + ')">' + svg + "</g>"]); };
      const U = (i, id, x, y, z) => put(i, unitArt(id, col(i)), z || 0.25, x || 0, y || 0);
      ["frost:0", "forge:74", "nature:3", "arcana:79"].forEach((q) => { const [st, i] = q.split(":"); put(+i, castleArt(+i === 74 ? "cap2" : "cap1", CSTY[st] ? st : Object.keys(CSTY)[0], col(+i)), 0.36, 0, 0); });
      U(38, "foot", -9, 2); U(38, "foot", 0, 5); U(38, "siege", 10, -2, 0.28); U(24, "fighter"); U(63, "wizard", -5, 1); U(63, "priest", 6, 4);
      U(39, "dragon", 0, 0, 0.31); U(27, "fighter", -6, 0); U(27, "foot", 6, 4); U(16, "rogue"); U(5, "wizard"); U(12, "foot", -6, 0); U(12, "foot", 5, 3);
      U(46, "monster", 0, 0, 0.31); U(33, "foot"); U(9, "general", 0, 0, 0.387); U(57, "fighter"); U(69, "foot", -6, 0); U(69, "priest", 6, 3); U(84, "storm", 0, 0, 0.31);
      put(29, bossArt("stone", true), 0.36, 0, 0); put(61, bossArt("stars", false), 0.36, 0, 0);
      document.getElementById("w").insertAdjacentHTML("beforeend", '<svg viewBox="' + box.join(" ") + '" width=' + W + " height=" + H + ' style="position:absolute;left:0;top:0;overflow:hidden">' + L.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join("") + "</svg>");
    }, [M, box]);
    await p.waitForTimeout(300);
    pics[name] = "data:image/jpeg;base64," + (await p.locator("#w").screenshot({ type: "jpeg", quality: 86 })).toString("base64");
  }
  await b.close();
  let h = fs.readFileSync(D + "map-art/page.tpl.html", "utf8");
  for (const k in pics) h = h.replace("@@" + k + "@@", () => pics[k]);
  h = h.replace("/*@@art@@*/", () => art);
  fs.writeFileSync(D + "map-art.html", h);
  console.log("docs/map-art.html", h.length);
})();
