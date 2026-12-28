/* Builds docs/boss-art.html, the review page of the boss figures: docs/boss-art/page.tpl.html + boss-art.js, evo-art.js and unit-art.js (the drawings) + map.webp */
const fs = require("fs"),
  path = require("path"),
  D = path.join(__dirname, "../docs/boss-art/");
const rd = (f, e) => fs.readFileSync(D + f, e);
const html = rd("page.tpl.html", "utf8")
  .replace("%MAP%", () => "data:image/webp;base64," + rd("map.webp").toString("base64"))
  .replace("%ART%", () => rd("boss-art.js", "utf8") + rd("evo-art.js", "utf8"))
  .replace("%UNITS%", () => rd("unit-art.js", "utf8"));
fs.writeFileSync(D + "../boss-art.html", html);
console.log("docs/boss-art.html", html.length);
