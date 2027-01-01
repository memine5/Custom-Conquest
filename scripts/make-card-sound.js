/* Builds docs/card-sound.html, the listening page of the card sounds: docs/card-sound/ (kit, decks, recordings, page.tpl.html) + the scenes of docs/card-art.html
   + the game's sounds of today for the comparison. node scripts/make-card-sound.js (after make-card-art.js)
   docs/card-sound.html mixes the sounds itself and is for working on them. The page for the artifact: node scripts/make-card-sound.js OUTDIR [deck] (CARDS=spark-3,spark-4 = just these) = index.html
   without mixer and recordings + s/<deck>-<number>-<version>.json with finished sounds (the four parts twice, and today's sound), so that nothing is mixed on the device */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, ".."), rd = (f) => fs.readFileSync(path.join(R, f), "utf8");
const DECKS = ["spark", "salt", "stone", "forge", "smoke", "nature", "beast", "blood", "chord", "oath", "pact", "illusion", "eclipse", "arcana", "stars", "fate", "undead", "greed", "momentum", "treasure"], OLD = ["945-sound-kit", "946-spark-sound", "948-salt-sound", "952-stone-sound", "950-smoke-sound", "954-nature-sound", "967-blood-sound", "955-deck-sound", "959-forge-sound", "972-sound-cues", "973-sound-cue-table", "961-illusion-sound", "987-lock-sounds", "998-chord-sound", "998-oath-sound", "998-pact-sound", "998-eclipse-sound", "998-arcana-sound", "957-stars-sound", "998-nebula-sound", "963-fate-sound", "971-undead-sound", "969-greed-sound", "965-momentum-sound", "998-beast-sound"];
const h = rd("docs/card-art.html"), a = h.indexOf("<script>") + 8, D = path.join(R, "docs/card-sound/clips"), C = {};
fs.readdirSync(D).forEach((f) => (C[f.replace(".mp3", "")] = fs.readFileSync(path.join(D, f)).toString("base64")));
const P = { ART: h.slice(a, h.indexOf("</script>", a)), KIT: "var SNDUI={};var uiSound=function(){};var NBCARD={red:'stars-red-supergiant',white:'stars-white-dwarf',brown:'stars-brown-dwarf',neutron:'stars-neutron-star',nebula:'stars-nebula',hole:'stars-nb-black-hole'},NBKINDS=Object.keys(NBCARD);" + OLD.map((f) => rd("src/js/" + f + ".js")).join("\n"), ENGINE: ["sound-kit"].concat(DECKS.map((d) => d + "-sounds")).map((f) => rd("docs/card-sound/" + f + ".js")).join("\n"), CLIPS: JSON.stringify(C) };
const out = rd("docs/card-sound/page.tpl.html").replace(/%(ART|KIT|ENGINE|CLIPS)%/g, (_, k) => P[k]);
fs.writeFileSync(path.join(R, "docs/card-sound.html"), out); console.log("docs/card-sound.html", out.length, "recordings", P.CLIPS.length, "recipes", P.ENGINE.length);

const OUT = process.argv[2], ONE = process.argv[3];
if (OUT) (async () => {
  const { chromium } = require("playwright"), { execFileSync } = require("child_process");
  fs.mkdirSync(path.join(OUT, "s"), { recursive: true });
  const b = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}), p = await b.newPage();
  await p.goto("file://" + path.join(R, "docs/card-sound.html")); await p.evaluate(() => window.READY);
  if (!ONE || ONE === DECKS[0]) {
    const M = await p.evaluate(() => { const c = (E) => ({ T: E.T, h: E.h, v1: E.v1 && c(E.v1) }), o = {}; for (const d in SDECK) { const D = SDECK[d]; o[d] = { n: D.n, says: D.says, cards: {}, draw: c(D.draw), disc: c(D.disc), pick: D.pick && c(D.pick) }; for (const k in D.cards) o[d].cards[k] = c(D.cards[k]); } return o; });
    const kit = rd("docs/card-sound/sound-kit.js"), fn = (n) => kit.match(new RegExp("^function " + n + "\\(.*$", "m"))[0];
    const V = { ART: P.ART, KIT: "var PACK=1,SD={SR:44100,v:0,parts:['in','act','hit','end']},SDECK=" + JSON.stringify(M) + ";", ENGINE: fn("sdOff") + "\n" + fn("sdEntry"), CLIPS: "{}" };
    fs.writeFileSync(path.join(OUT, "index.html"), rd("docs/card-sound/page.tpl.html").replace(/%(ART|KIT|ENGINE|CLIPS)%/g, (_, k) => V[k]));
  }
  let size = 0, files = 0;
  for (const d of DECKS.map((x) => (x === "salt" ? "sleet" : x))) {
    if (ONE && ONE !== d && !(ONE === "salt" && d === "sleet")) continue;
    for (const [i, vs] of (await p.evaluate((d) => SDT.IT[d].map((q) => (q.C && !q.C.deal && q.C.vs ? q.C.vs.length : 1)), d)).entries()) for (let v = 0; v < vs; v++) {
      if (process.env.CARDS && !process.env.CARDS.split(",").includes(d + "-" + i)) continue;
      const q = await p.evaluate(async ([d, i, v]) => {
        const one = async (m, x) => { SDT.set({ d, i, v, m }); SD.v = x; const q = await SDT.make(), f = {}; let g = q.g;
          const pk = Math.max(...Object.values(q.P).map((b) => { let t = 0; for (let c = 0; c < b.numberOfChannels; c++) for (const s of b.getChannelData(c)) t = Math.max(t, Math.abs(s)); return t; })), k = 0.89 / Math.max(1e-4, pk);
          for (const n in q.P) { const B = q.P[n], L = B.getChannelData(0), A = B.numberOfChannels > 1 ? B.getChannelData(1) : L, w = new Int16Array(B.length * 2); for (let j = 0; j < B.length; j++) { w[j * 2] = L[j] * k * 32767; w[j * 2 + 1] = A[j] * k * 32767; } const u = new Uint8Array(w.buffer); let s = ""; for (let j = 0; j < u.length; j += 32768) s += String.fromCharCode.apply(null, u.subarray(j, j + 32768)); f[n] = btoa(s); }
          return { f, g: +(g / k).toFixed(4), len: +q.len.toFixed(2), sr: SD.SR }; };
        return { n: [await one("new", 0), await one("new", 1)], o: await one("old", 0) };
      }, [d, i, v]);
      for (const z of [...q.n, q.o]) { for (const n in z.f) z.f[n] = execFileSync("ffmpeg", ["-v", "error", "-f", "s16le", "-ar", String(z.sr), "-ac", "2", "-i", "-", "-q:a", "5", "-f", "mp3", "-"], { input: Buffer.from(z.f[n], "base64"), maxBuffer: 1e8 }).toString("base64"); delete z.sr; }
      const t = JSON.stringify(q); size += t.length; files++; fs.writeFileSync(path.join(OUT, "s", [d, i, v].join("-") + ".json"), t);
    }
  }
  await b.close(); console.log(OUT, files, "sound files", (size / 1e6).toFixed(1), "MB");
})();
