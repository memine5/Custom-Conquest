/* How loud every sound of docs/card-sound/ must be played so that all are equally loud: measured once here, so that the game never has to.
   node scripts/make-sound-gains.js (after make-card-sound.js, takes about two minutes) writes docs/card-sound/gains.js = SDGAIN["deck/id+version"]. Run it after every change of a sound.
   OLD=1 also prints how loud the sounds of before are */
const fs = require("fs"), path = require("path"), { chromium } = require("playwright"), R = path.join(__dirname, "..");
(async () => {
  const b = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}), N = 3, pages = [];
  for (let i = 0; i < N; i++) { const p = await b.newPage(); await p.goto("file://" + path.join(R, "docs/card-sound.html")); await p.evaluate(() => window.READY); pages.push(p); }
  const L = await pages[0].evaluate(() => Object.keys(SDECK).flatMap((d) => { const D = SDECK[d], o = []; for (const k of [...Object.keys(D.cards), "draw", "disc", "pick"]) { const E = D.cards[k] || D[k]; if (E) for (let v = 0; v < 4; v++) if (!v || E["v" + v]) o.push([d, k, v]); } return o; }));
  const G = {};
  if (process.env.GAME) Object.assign(G, new Function(fs.readFileSync(path.join(R, "docs/card-sound/gains.js"), "utf8") + ";return SDGAIN")());
  else await Promise.all(pages.map(async (p, i) => { for (let k = i; k < L.length; k += N) { const [d, id, v] = L[k]; G[d + "/" + id + (v || "")] = await p.evaluate(async ([d, id, v]) => { SD.v = 0; const E = sdEntry(d, id, v), P = await sdMix(E, d), q = sdLoud(P); return +(Math.min(0.2 / Math.max(0.001, q.rms), 1.4 / q.pk) * sdTrim(d, E)).toFixed(3); }, L[k]); } }));
  /* the sounds of the game itself (docs/game-sound/): the loudness of their kind on top; their working pages must be built (make-game-sound.js units, bosses, map).
     GAME=1 = only these, the cards stay as they are; ONLY=^ui-|^map-select = only sounds with such a name (with GAME=1, PAGE=map = only that working page). Every 60 sounds the page is opened afresh, else the browser runs out of memory */
  const seen = {}, Q = [];
  for (const pg of process.env.PAGE ? [process.env.PAGE] : ["units", "bosses", "map"]) { const p = await b.newPage(); await p.goto("file://" + path.join(R, "docs/game-sound-" + pg + ".html")); await p.evaluate(() => window.READY); const q = (await p.evaluate(() => Object.keys(SDECK.units.cards).flatMap((k) => [0, 1, 2, 3, 4].filter((v) => !v || SDECK.units.cards[k]["v" + v]).map((v) => ["units", k, v])))).filter((x) => !seen[x] && (seen[x] = 1) && (!process.env.ONLY || new RegExp(process.env.ONLY).test(x[1]))); for (let i = 0; i < q.length; i += 60) Q.push([pg, q.slice(i, i + 60)]); L.push(...q); await p.close(); }
  await Promise.all([0, 1, 2, 3].map(async () => { let x; while ((x = Q.shift())) { const p = await b.newPage(); await p.goto("file://" + path.join(R, "docs/game-sound-" + x[0] + ".html")); await p.evaluate(() => window.READY);
    for (const [d, k, v] of x[1]) G[d + "/" + k + (v || "")] = await p.evaluate(async ([d, k, v]) => { SD.v = 0; const E = sdEntry(d, k, v), P = await sdMix(E, d), q = sdLoud(P); return +(Math.min(0.2 / Math.max(0.001, q.rms), 1.4 / q.pk) * sdTrim(d, E) * GSVOL[gsKind(k)] * Math.pow(10, (GSTRIM[k + (v || "")] || 0) / 20)).toFixed(3); }, [d, k, v]).catch((e) => { console.log("FAIL", d, k, v, e.message.slice(0, 160)); process.exitCode = 1; return 1; });
    await p.close(); } }));
  const out = {}; L.forEach(([d, id, v]) => { const k = d + "/" + id + (v || ""); out[k] = G[k]; }); if (process.env.ONLY) for (const k in G) if (!(k in out)) out[k] = G[k];
  fs.writeFileSync(path.join(R, "docs/card-sound/gains.js"), "/* written by scripts/make-sound-gains.js, never by hand */\nvar SDGAIN = " + JSON.stringify(out).replace(/,"/g, ',\n"') + ";\n");
  console.log(L.length, "sounds", "from", Math.min(...Object.values(out)), "to", Math.max(...Object.values(out)));
  if (process.env.OLD) { const o = await pages[0].evaluate(async () => { const o = []; for (const d in SDT.IT) for (let i = 0; i < SDT.IT[d].length; i += 4) { SDT.set({ d, i, v: 0, m: "old" }); try { const q = await SDT.make(); o.push([d + i, +q.L.rms.toFixed(4), +q.L.pk.toFixed(2)]); } catch (e) {} } return o; }); const r = o.map((x) => x[1]).filter((x) => x > 0.001).sort((a, b) => a - b); console.log("before: loudness", r[r.length >> 2], r[r.length >> 1], r[(r.length * 3) >> 2]); }
  await b.close();
})();
