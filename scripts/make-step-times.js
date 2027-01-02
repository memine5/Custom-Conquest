/* Reads from the move animations (MOVE in docs/boss-art/) when feet, hooves and hops touch the ground and when wings beat down, and writes
   docs/game-sound/step-times.js = GSSTEP[id] = one list per number of spaces (1 to 5), in real seconds (0.35 of the scene's speed).
   node scripts/make-step-times.js after make-boss-art.js, whenever a move animation changes; then make-game-sound.js.
   RULE[id]: y = the body is at its lowest point | land = it comes down from a leap and stays down for a while | legs:a,b = a leg is furthest ahead
   | ends:a = a leg is furthest ahead or behind | cross:a = the legs pass each other | down:a = a wing moves fastest (its stroke down; down-:a when its turn goes the other way) | sink = a bird's wings fold down
   | y2 = every second one of them | r = it leans furthest forward | jump = the picture jumps | dt:x = something appears behind it every x s | six = six tentacle legs
   Units without an entry glide: their sound is one long sound. */
const RULE = { foot: "y", fighter: "land", rogue: "legs:k-ll,k-lr", priest: "y", warship: "r", monster: "y", siege: "y2", dragon: "down:k-wr", general: "y", raider: "land", infiltrator: "legs:k-ll,k-lr", lich: "dt:0.13", hydra: "down:k-w", chimera: "land", juggernaut: "y2", abomination: "cross:k-ll",
  gskel: "y", ggolem: "y", gspider: "legs:k-s1,k-s2,k-s3,k-s4,k-f1,k-f2,k-f3,k-f4", gghost: "ends:k-ar", gslime: "y", gmimic: "y", ggoblin: "y", goblin: "y", gwolf: "y", gsentry: "y", swolf: "y", sbear: "y", sjaguar: "y", seagle: "sink", firstguardian: "y", abvessel: "legs:k-tr,k-tl", abmanif: "six",
  stone: "y", sleet: "r", spark: "down-:k-wr", nature: "y", forge: "y", illusion: "dt:0.13", fate: "jump", momentum: "y", blood: "y", greed: "y", undead: "cross:k-head", stars: "legs:k-l1,k-l2,k-l3,k-l4,k-r1,k-r2,k-r3,k-r4", beast: "y", chord: "ends:k-ll", eclipse: "dt:0.2", oath: "y", pact: "y" };
const fs = require("fs"), path = require("path"), { chromium } = require("playwright"), R = path.join(__dirname, "..");
(async () => {
  const b = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}), p = await b.newPage(); await p.goto("file://" + path.join(R, "docs/boss-art.html"));
  const out = await p.evaluate((RULE) => {
    const o = {}, D = 0.001, SP = MVSPD, W = {};
    for (const id in RULE) { o[id] = []; for (let n = 5; n > 0; n--) {
      const T = 0.24 * n + 0.13 * (n - 1), A = Math.min(0.12, T * 0.3), H = Math.min(0.3, T * 0.45), S = [], rule = RULE[id].split(":"), B = [];
      for (let t = 0; t <= T; t += D) S.push(MOVE[id].at({ t, T, z: 1, f: 1, p: [0, 0], d: t * 40, col: "#4a8fe0", g: Math.min(KIT.seg(t, 0, A), 1 - KIT.seg(t, T - A * 0.7, T)), o: abump(t, 0, A * 0.6, A, A * 2.2), b: 0, h: Math.min(KIT.ez(KIT.seg(t, 0, H)), 1 - KIT.ez(KIT.seg(t, T - H, T))) }));
      /* peaks of a signal: at least 0.3 of its swing in the middle of a long way above the valleys on both sides */
      let pc = 0; const peaks = (v, flat) => { const M = v.slice(v.length * 0.35 | 0, v.length * 0.65 | 0), key = id + pc++, w = n === 5 ? (W[key] = (Math.max(...M) - Math.min(...M)) * 0.3) : W[key]; let min = v[0], best = -1; if (w < 1e-6) return; for (let i = 1; i < v.length; i++) { if (best < 0) { if (v[i] < min) min = v[i]; if (v[i] - min > w) best = i; } if (best >= 0) { if (v[i] > v[best] + 1e-9) best = i; else if (v[best] - v[i] > w) { B.push(best * D); min = v[i]; best = -1; } } } if (flat && best >= 0) B.push(best * D); };
      const part = (k, j) => S.map((q) => ((q.k || {})[k] || [])[j || 0] || 0), fast = (v) => v.map((x, i) => (i ? x - v[i - 1] : 0)), y = S.map((q) => q.y || 0), r = S.map((q) => q.r || 0);
      if (rule[0] === "y") peaks(y); else if (rule[0] === "y2") { peaks(y); B.splice(0, B.length, ...B.filter((t, i) => i % 2)); } else if (rule[0] === "land") peaks(y, 1); else if (rule[0] === "r") peaks(r);
      else if (rule[0] === "legs") rule[1].split(",").forEach((k) => peaks(part(k)));
      else if (rule[0] === "ends") { const v = part(rule[1]); peaks(v); peaks(v.map((x) => -x)); }
      else if (rule[0] === "cross") { const v = part(rule[1]); for (let i = 20; i < v.length; i++) if (v[i - 1] * v[i] < 0) B.push(i * D); }
      else if (rule[0] === "down") peaks(fast(part(rule[1]))); else if (rule[0] === "down-") peaks(fast(part(rule[1])).map((x) => -x));
      else if (rule[0] === "sink") { const v = S.map((q) => q.k["k-w1"][8]); peaks(fast(v).map((x) => -x)); }
      else if (rule[0] === "jump") { const v = S.map((q) => q.x || 0); for (let i = 1; i < v.length; i++) if (Math.abs(v[i] - v[i - 1]) > 4) B.push(i * D); }
      else if (rule[0] === "dt") for (let t = +rule[1]; t < T; t += +rule[1]) B.push(t);
      else if (rule[0] === "six") for (let i = 0; i < 6; i++) { const q = (i % 3) * 2.1 + (i < 3 ? 0 : 1.05); for (let k = 0; k < 9; k++) B.push((Math.PI * (2 * k + 1) - q) / 15); }
      /* the last tenth of a second belongs to the sound of stopping */
      B.sort((a, c) => a - c); const L = []; B.forEach((t) => { t /= SP; if (t > 0.06 && t < T / SP - 0.1 && (!L.length || t - L[L.length - 1] > 0.045)) L.push(+t.toFixed(3)); }); o[id].unshift(L); } }
    return o; }, RULE);
  fs.writeFileSync(path.join(R, "docs/game-sound/step-times.js"), "/* made by scripts/make-step-times.js from the move animations: when something touches the ground or a wing beats down, per number of spaces */\nvar GSSTEP = {\n" + Object.entries(out).map(([k, v]) => "  " + k + ": " + JSON.stringify(v)).join(",\n") + "\n};\n");
  for (const k in out) console.log(k, out[k].map((l) => l.length).join("/"), out[k][2].slice(0, 9).join(" ")); await b.close();
})();
