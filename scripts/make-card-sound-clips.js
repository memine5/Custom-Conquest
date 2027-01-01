/* Turns the card sounds into finished videos for the listening page, so that nothing is drawn or mixed on the device that plays them.
   node scripts/make-card-sound.js DIR (finished sounds first), then node scripts/make-card-sound-clips.js DIR OUTDIR [part/parts, for example 0/4] (ONLY=3 = just the first 3 entries of every deck, CARDS=spark-3,spark-4 = just these)
   JOIN=1 node scripts/make-card-sound-clips.js DIR_WITH_PAIRS OUTDIR 0/4 = only puts finished pairs into one file each
   OUTDIR: index.html (docs/card-sound/clips.tpl.html) + v/<deck>-<number>-<version>.mp4 */
const fs = require("fs"), path = require("path"), { chromium } = require("playwright"), { spawn, execFileSync } = require("child_process");
const R = path.join(__dirname, ".."), [IN, OUT, PT] = process.argv.slice(2), [part, parts] = (PT || "0/1").split("/").map(Number), FPS = 30, W = 640, H = 480;
const ff = (a) => execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-y", ...a]);
/* an artifact holds 512 files and 256 MB at most, so both sounds are in one file (TWO = decks with two files per card): v/<deck>-<number>-<version>.mp4 = new, then today's, each followed by GAP seconds of still picture */
const TWO = [], GAP = 0.6;
const join = (a, out, end) => { const h = Math.ceil((end + GAP) * FPS) / FPS, one = (i) => `[${i}:v]tpad=stop_mode=clone:stop_duration=3,trim=end=${h.toFixed(4)},setpts=PTS-STARTPTS[v${i}];[${i}:a]apad,atrim=end=${h.toFixed(4)},asetpts=PTS-STARTPTS[a${i}]`; ff(["-i", a + "-n.mp4", "-i", a + "-o.mp4", "-filter_complex", one(0) + ";" + one(1) + ";[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]", "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-threads", "1", "-preset", "medium", "-crf", "28", "-g", "120", "-x264-params", `zones=${Math.round(h * FPS)},99999,b=0.35`, "-force_key_frames", h.toFixed(4), "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out]); };
if (process.env.JOIN) { for (const f of fs.readdirSync(IN).filter((f) => f.endsWith("-n.mp4")).filter((_, i) => i % parts === part)) { const a = path.join(IN, f.replace("-n.mp4", "")); join(a, path.join(OUT, path.basename(a) + ".mp4"), +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a + "-n.mp4"])); } process.exit(0); }
(async () => {
  const V = path.join(OUT, "v"), T = path.join(OUT, "tmp" + part); fs.mkdirSync(V, { recursive: true }); fs.mkdirSync(T, { recursive: true });
  const b = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}), p = await b.newPage({ viewport: { width: 1000, height: 700 } });
  await p.goto("file://" + path.join(R, "docs/card-sound.html")); await p.evaluate(() => window.READY);
  await p.addStyleTag({ content: `#scene{position:fixed!important;left:0;top:0;width:${W}px!important;height:${H}px!important;border-radius:0!important;z-index:9;margin:0!important}` });
  const L = await p.evaluate(() => Object.keys(SDT.IT).flatMap((d) => SDT.IT[d].flatMap((q, i) => Array.from({ length: q.C && !q.C.deal && q.C.vs ? q.C.vs.length : 1 }, (_, v) => ({ d, i, v, pick: !q.C })))));
  if (!part) {
    const M = await p.evaluate((TWO) => Object.keys(SDT.IT).map((d) => ({ d, two: TWO.includes(d) ? 1 : undefined, n: SDECK[d].n, says: SDECK[d].says, c: SDT.IT[d].map((q) => ({ n: q.n, w: q.C ? q.C.w : q.w, vs: (q.C && !q.C.deal && q.C.vs) || undefined, x: q.C ? undefined : 1 })) })), TWO);
    fs.writeFileSync(path.join(OUT, "index.html"), fs.readFileSync(path.join(R, "docs/card-sound/clips.tpl.html"), "utf8").replace("%LIST%", () => JSON.stringify(M)));
  }
  const clip = { x: 0, y: 0, width: W, height: H };
  for (const [k, q] of L.entries()) {
    const CD = process.env.CARDS; if (CD && !CD.split(',').includes(q.d + '-' + q.i)) continue; if (k % parts !== part || (process.env.ONLY && q.i >= +process.env.ONLY)) continue;
    const id = [q.d, q.i, q.v].join("-"), D = JSON.parse(fs.readFileSync(path.join(IN, "s", id + ".json"), "utf8")), au = {};
    for (const [m, z] of [["n", D.n[0]], ["o", D.o]]) {
      const f = Object.keys(z.f); f.forEach((n) => fs.writeFileSync(path.join(T, n + ".mp3"), Buffer.from(z.f[n], "base64"))); au[m] = path.join(T, m + ".wav");
      ff([...f.flatMap((n) => ["-i", path.join(T, n + ".mp3")]), "-filter_complex", f.map((_, i) => `[${i}]`).join("") + `amix=inputs=${f.length}:normalize=0,volume=${(z.g * 0.75).toFixed(4)},alimiter=limit=0.93:attack=1:release=60:level=0`, "-ar", "44100", "-ac", "2", au[m]]);
    }
    const len = await p.evaluate(async (q) => { Object.assign(SDT.S, { d: q.d, i: q.i, v: q.v, m: "new" }); document.body.dataset.d = q.d; document.getElementById("scene").style.cssText = q.pick ? "background:var(--deep)" : ""; for (const c of document.getElementById("scene").children) c.style.visibility = q.pick ? "hidden" : ""; if (q.i < 3 && SDT.IT[q.d][3]) { SDT.S.i = 3; SDT.open(); SDT.S.i = q.i; } SDT.open(); await new Promise((r) => setTimeout(r, 150)); return SDT.open(); }, q);
    const end = Math.max(q.pick ? 1 : len + 0.4, D.n[0].len), n = Math.ceil(end * FPS), vid = path.join(T, "v.mp4"), e = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-threads", "1", "-preset", "medium", "-crf", "25", "-g", "60", "-pix_fmt", "yuv420p", vid], { stdio: ["pipe", "inherit", "inherit"] });
    let s = null, held = false;
    for (let i = 0; i < n; i++) { const t = i / FPS; if (!held) { await p.evaluate((t) => SDT.step(t), t); s = await p.screenshot({ type: "jpeg", quality: 92, clip, caret: "initial" }); held = q.pick || t >= len; } if (!e.stdin.write(s)) await new Promise((r) => e.stdin.once("drain", r)); }
    e.stdin.end(); await new Promise((r) => e.on("close", r));
    for (const m of ["n", "o"]) ff(["-i", vid, "-i", au[m], "-c:v", "copy", "-c:a", "aac", "-b:a", "112k", "-af", "apad", "-t", end.toFixed(2), "-movflags", "+faststart", path.join(TWO.includes(q.d) ? V : T, id + "-" + m + ".mp4")]);
    if (!TWO.includes(q.d)) join(path.join(T, id), path.join(V, id + ".mp4"), end);
  }
  await b.close(); for (const f of fs.readdirSync(T)) fs.unlinkSync(path.join(T, f)); fs.rmdirSync(T); console.log("part", part, "done");
})();
