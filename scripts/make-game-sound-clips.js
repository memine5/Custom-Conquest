/* Turns the sounds of a game sound page into finished videos, so that nothing is drawn or mixed on the device that plays them (like make-card-sound-clips.js).
   node scripts/make-game-sound-clips.js PAGE OUTDIR i/n (after make-game-sound.js PAGE; n parts side by side; CARDS=foot-atk0,dice-d60 = only these; ONLYSOUND=DIR_WITH_VIDEOS = the pictures of finished videos stay)
   node scripts/make-game-sound-clips.js PAGE OUTDIR pack = afterwards: OUTDIR/page/ = index.html + p/<group>.mp4 (all videos of a group one after the other), this is what goes online (few files)
   OUTDIR: index.html (docs/game-sound/clips.tpl.html) + v/<group>-<sound>.mp4 = new sound, then today's, each followed by GAP seconds of still picture */
const fs = require("fs"), path = require("path"), { chromium } = require("playwright"), { spawn, execFileSync } = require("child_process");
const R = path.join(__dirname, ".."), [PAGE, OUT, PT] = process.argv.slice(2), [part, parts] = (PT || "0/1").split("/").map(Number), FPS = 30, GAP = 0.5, CRF = process.env.CRF || "27";
const ff = (a) => execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-y", ...a]), V = path.join(OUT, "v"), T = path.join(OUT, "tmp" + part);
(async () => {
  fs.mkdirSync(V, { recursive: true }); fs.mkdirSync(T, { recursive: true });
  const b = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}), p = await b.newPage({ viewport: { width: 700, height: 500 } });
  await p.goto("file://" + path.join(R, "docs/game-sound-" + PAGE + ".html")); await p.evaluate(() => window.READY);
  const L = await p.evaluate(() => GT.L.flatMap((g, d) => g.c.map((q, i) => ({ d, i, id: g.d + "-" + q.id }))));
  if (PT === "pack") { const M = await p.evaluate(() => GT.L.map((g) => ({ d: g.d, n: g.n, c: g.c.map((q) => ({ i: q.id, n: q.n, w: q.w, x: q.o ? undefined : 1 })) }))), Q = path.join(OUT, "page"); fs.mkdirSync(path.join(Q, "p"), { recursive: true });
    M.forEach((g) => { const F = g.c.map((q) => { const f = fs.readFileSync(path.join(V, g.d + "-" + q.i + ".mp4")); q.b = f.length; return f; }); fs.writeFileSync(path.join(Q, "p", g.d + ".mp4"), Buffer.concat(F)); });
    fs.writeFileSync(path.join(Q, "index.html"), fs.readFileSync(path.join(R, "docs/game-sound/clips.tpl.html"), "utf8").replace(/%TITLE%/g, await p.title()).replace("%LIST%", () => JSON.stringify(M))); fs.rmdirSync(T); return b.close(); }
  const clip = { x: 0, y: 0, width: 640, height: 480 }, CD = (process.env.CARDS || "").split(",").filter(Boolean);
  for (const [k, q] of L.entries()) {
    const out = path.join(V, q.id + ".mp4"); if (k % parts !== part || (CD.length ? !CD.includes(q.id) : fs.existsSync(out))) continue;
    const au = {}; let end = 0, len = 0;
    len = await p.evaluate(([d, i]) => { Object.assign(GT.S, { d, i }); return GT.open(); }, [q.d, q.i]);
    for (const m of ["new", "old"]) { const z = await p.evaluate((m) => GT.wav(m), m); fs.writeFileSync(path.join(T, m + ".raw"), Buffer.from(z.s, "base64")); au[m] = z.len; }
    end = Math.max(len, au.new, au.old > 4 ? 0 : au.old) + GAP; const old = process.env.ONLYSOUND && path.join(process.env.ONLYSOUND, q.id + ".mp4"), raw = (m) => ["-f", "s16le", "-ar", "44100", "-ac", "2", "-i", path.join(T, m + ".raw")];
    if (old && fs.existsSync(old)) end = +execFileSync("ffprobe", ["-v", "error", "-select_streams", "v", "-show_entries", "stream=duration", "-of", "csv=p=0", old]) / 2;
    const n = Math.round(end * FPS), h = (n / FPS).toFixed(4), one = (i) => `[${i}:a]apad,atrim=end=${h},afade=t=out:st=${(h - 0.08).toFixed(4)}:d=0.08,asetpts=PTS-STARTPTS[a${i}]`, snd = (i) => one(i) + ";" + one(i + 1) + `;[a${i}][a${i + 1}]concat=n=2:v=0:a=1[a]`, aac = ["-c:a", "aac", "-b:a", "112k", "-movflags", "+faststart"];
    if (old && fs.existsSync(old)) { ff(["-i", old, ...raw("new"), ...raw("old"), "-filter_complex", snd(1), "-map", "0:v", "-map", "[a]", "-c:v", "copy", ...aac, out]); continue; }
    const vid = path.join(T, "v.mp4"), e = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-threads", "1", "-preset", "medium", "-crf", CRF, "-g", "150", "-pix_fmt", "yuv420p", vid], { stdio: ["pipe", "inherit", "inherit"] });
    let s = null, held = false; for (let i = 0; i < n; i++) { const t = i / FPS; if (!held) { await p.evaluate((t) => GT.step(t), t); s = await p.screenshot({ type: "jpeg", quality: 92, clip, caret: "initial" }); held = t >= len; } if (!e.stdin.write(s)) await new Promise((r) => e.stdin.once("drain", r)); }
    e.stdin.end(); await new Promise((r) => e.on("close", r));
    /* the same picture twice, not coded again */
    fs.writeFileSync(path.join(T, "l.txt"), "file 'v.mp4'\nfile 'v.mp4'\n"); ff(["-f", "concat", "-safe", "0", "-i", path.join(T, "l.txt"), ...raw("new"), ...raw("old"), "-filter_complex", snd(1), "-map", "0:v", "-map", "[a]", "-c:v", "copy", ...aac, out]);
  }
  await b.close(); for (const f of fs.readdirSync(T)) fs.unlinkSync(path.join(T, f)); fs.rmdirSync(T); console.log("part", part, "done");
})();
