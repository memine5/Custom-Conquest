/* Builds docs/boss-art.html, the review page of the boss figures: docs/boss-art/page.tpl.html + boss-art.js, unit-art.js, castle-art.js, castle-styles.js, attack-art.js, guard-art.js, elite-art.js, come-art.js, boss-anim.js, abil-art.js, abil-boss.js last-units.js, last-elites.js and last-bosses.js (the drawings and attacks) + map.webp */
const fs = require("fs"),
  path = require("path"),
  D = path.join(__dirname, "../docs/boss-art/");
const rd = (f, e) => fs.readFileSync(D + f, e);
/* the drawing helpers of the battle window, taken from the game so both look the same */
const bash = fs.readFileSync(path.join(__dirname, "../src/js/913-bash-fx.js"), "utf8").split("\n");
const kit = ["cl", "ez", "rnd", "seg", "burst", "ring", "flash", "arcPos", "orb", "trail", "slash", "rock", "spark"].map((n) => {
  const i = bash.findIndex((l) => l.trim().startsWith("function " + n + "("));
  if (i < 0) throw new Error("no helper " + n + " in 913-bash-fx.js");
  let j = i;
  while (!/}\s*$/.test(bash[j]) || bash.slice(i, j + 1).join("").split("{").length !== bash.slice(i, j + 1).join("").split("}").length) j++;
  return { n, s: bash.slice(i, j + 1).join("\n") };
});
const KIT = "var KIT=(function(){" + kit.map((k) => k.s).join("\n") + "\nreturn {" + kit.map((k) => k.n + ":" + k.n).join(",") + "}})();\n";
const html = rd("page.tpl.html", "utf8")
  .replace("%MAP%", () => "data:image/webp;base64," + rd("map.webp").toString("base64"))
  .replace("%ART%", () => rd("boss-art.js", "utf8"))
  .replace("%UNITS%", () => rd("unit-art.js", "utf8") + rd("castle-art.js", "utf8") + rd("castle-styles.js", "utf8") + KIT + rd("attack-art.js", "utf8") + rd("guard-art.js", "utf8") + rd("elite-art.js", "utf8") + rd("come-art.js", "utf8") + rd("guard-more.js", "utf8") + rd("boss-anim.js", "utf8") + rd("boss-anim2.js", "utf8") + rd("boss-anim3.js", "utf8") + rd("spirit-art.js", "utf8") + rd("first-guardian.js", "utf8") + rd("ascend-anim.js", "utf8") + rd("castle-anim.js", "utf8") + rd("abil-art.js", "utf8") + rd("abil-boss.js", "utf8") + rd("abil-boss2.js", "utf8") + rd("abil-boss3.js", "utf8") + rd("last-units.js", "utf8") + rd("last-elites.js", "utf8") + rd("last-bosses.js", "utf8") + rd("last-ends.js", "utf8"));
fs.writeFileSync(D + "../boss-art.html", html);
console.log("docs/boss-art.html", html.length);
