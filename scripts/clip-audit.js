/* Clip audit (request CA): measures every clip on docs/effect-clips.html.
   For each card clip (card, size, stage) it records the picture timeline (every Element.animate and every setTimeout the clip makes),
   the sound timeline (every sndTone/sndNoise voice), and what is drawn outside the stage box. Writes docs/clip-audit.json and prints the flagged clips.
   usage: node scripts/clip-audit.js [deckName ...]   (needs docs/effect-clips.html; PW_CHROMIUM overrides the browser) */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const page0 = "file://" + path.join(root, "docs/effect-clips.html");
const only = process.argv.slice(2);
const CONC = 4;

async function auditDeck(browser, deckIdx) {
  const ctx = await browser.newContext({ viewport: { width: 1300, height: 1000 } });
  const p = await ctx.newPage();
  await p.addInitScript((keep) => {
    window.__KEEPCUE = keep;
    window.__R = null;
    window.__NOLOOP = true;
    window.__NOCUE = !window.__KEEPCUE; /* measure the recipes as written, before the cue table re-times them (CUES=1 keeps the cues on: the check run) */
    const a0 = Element.prototype.animate;
    Element.prototype.animate = function (kf, o) {
      const r = window.__R;
      if (r && this.closest && this.closest("svg") === r.svg) {
        const d = typeof o === "number" ? o : (o && o.duration) || 0,
          dl = (o && o.delay) || 0,
          it = (o && o.iterations) || 1;
        if (isFinite(it)) {
          const s = performance.now() - r.t0 + dl;
          r.anims.push([Math.round(s), Math.round(s + d * it)]);
        }
      }
      return a0.call(this, kf, o);
    };
    const st0 = window.setTimeout;
    window.setTimeout = function (fn, ms) {
      const r = window.__R;
      if (r && r.on) r.timers.push(Math.round(performance.now() - r.t0 + (ms || 0)));
      return st0.apply(this, arguments);
    };
  }, !!process.env.CUES);
  await p.goto(page0);
  await p.waitForTimeout(400);
  const name = await p.evaluate((i) => {
    const b = document.querySelectorAll("#tabs button")[i];
    b.click();
    return b.textContent;
  }, deckIdx);
  await p.waitForTimeout(300);
  const n = await p.evaluate(() => document.querySelectorAll("#list .card .cell").length);
  const out = [];
  for (let ci = 0; ci < n; ci++) {
    const meta = await p.evaluate((ci) => {
      const cell = document.querySelectorAll("#list .card .cell")[ci];
      if (!cell._card) return null;
      (cell._tm || []).forEach(clearTimeout);
      const r = { svg: cell._svg, t0: performance.now(), anims: [], timers: [], voices: [], on: false, over: 0 };
      window.__R = r;
      const wrap = (fn) =>
        function (o) {
          r.voices.push([Math.round(o.at || 0), Math.round(o.dur || 0), o.gain || 0]);
          return fn.apply(this, arguments);
        };
      window.__t = window.sndTone;
      window.__n = window.sndNoise;
      window.sndTone = wrap(window.sndTone);
      window.sndNoise = wrap(window.sndNoise);
      window.__H = window.HEAR;
      window.HEAR = cell;
      window.SNDST.on = true;
      r.on = true;
      try {
        play(cell);
      } catch (e) {}
      // let the sound start at "now": the voices carry offsets from the start of the clip
      const f = window.FULL[cell._card.id];
      return {
        id: cell._card.id,
        t: cell._t,
        stage: cell._stage || 0,
        dur: Math.max(cell._stage ? (cell._stage === 4 ? 8600 : 3400) : f ? f.dur : 4000, (window.MEAS && window.MEAS[cell._card.id + '|' + cell._t + '|' + (cell._stage || 0)]) || 0),
        hasFull: !!f,
        name: cell._card.name,
      };
    }, ci);
    if (!meta) continue;
    // sample the drawing every 300 ms for overflow, wait until the clip's own length + slack
    const wait = Math.min(meta.dur + 2200, 11000);
    let over = 0;
    for (let w = 0; w < wait; w += 300) {
      await p.waitForTimeout(300);
      over = Math.max(
        over,
        await p.evaluate(() => {
          /* how far anything is drawn outside the base stage area (0..220 x 0..170), in stage units, whatever viewBox the clip has now */
          const r = window.__R,
            inv = r.svg.getScreenCTM().inverse(),
            pt = r.svg.createSVGPoint();
          const vb = r.svg.viewBox.baseVal;
          let m = 0,
            mo = 0;
          r.svg.querySelectorAll("*").forEach((e) => {
            if (e.closest("defs")) return;
            const b = e.getBoundingClientRect();
            if (!b.width && !b.height) return;
            if (b.width > 1500 || b.height > 1500) return; /* full-screen dims */
            [[b.left, b.top], [b.right, b.bottom]].forEach((q) => {
              pt.x = q[0];
              pt.y = q[1];
              const u = pt.matrixTransform(inv);
              m = Math.max(m, -u.x, u.x - 220, -u.y, u.y - 170);
              mo = Math.max(mo, vb.x - u.x, u.x - (vb.x + vb.width), vb.y - u.y, u.y - (vb.y + vb.height));
            });
          });
          r.outside = Math.max(r.outside || 0, Math.round(mo));
          return Math.round(m);
        }),
      );
    }
    const r = await p.evaluate(() => {
      const r = window.__R;
      r.on = false;
      window.sndTone = window.__t;
      window.sndNoise = window.__n;
      window.HEAR = window.__H;
      window.__R = null;
      return { anims: r.anims, timers: r.timers, voices: r.voices, outside: r.outside || 0 };
    });
    const picEnd = Math.max(0, ...r.anims.map((a) => a[1])),
      picStart = r.anims.length ? Math.min(...r.anims.map((a) => a[0])) : null,
      lateTimer = Math.max(0, ...r.timers.filter((t) => t < meta.dur + 2000));
    const vEnd = r.voices.length ? Math.max(...r.voices.map((v) => v[0] + v[1])) : null,
      vStart = r.voices.length ? Math.min(...r.voices.map((v) => v[0])) : null;
    const peak = r.voices.slice().sort((a, b) => b[2] - a[2])[0];
    // the picture's busiest moment: the 150 ms window where most animations start
    let bm = null,
      bc = 0;
    r.anims.forEach((a) => {
      const c = r.anims.filter((b) => Math.abs(b[0] - a[0]) < 75).length;
      if (c > bc) {
        bc = c;
        bm = a[0];
      }
    });
    out.push(
      Object.assign(meta, {
        deck: name,
        picStart,
        picEnd,
        lateTimer,
        end: Math.max(picEnd, vEnd || 0),
        nAnims: r.anims.length,
        vStart,
        vEnd,
        nVoices: r.voices.length,
        peakAt: peak ? peak[0] : null,
        peakGain: peak ? peak[2] : 0,
        medGain: r.voices.length ? r.voices.map((v) => v[2]).sort((a, b) => a - b)[Math.floor(r.voices.length / 2)] : 0,
        burst: bc,
        picPeak: bm,
        overflow: over,
        outside: r.outside,
        _anims: r.anims,
        _voices: r.voices,
      }),
    );
  }
  await ctx.close();
  return out;
}

(async () => {
  const b = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  const probe = await b.newPage();
  await probe.goto(page0);
  const names = await probe.evaluate(() => [...document.querySelectorAll("#tabs button")].map((x) => x.textContent));
  await probe.close();
  const todo = names.map((x, i) => [x, i]).filter((x) => !only.length || only.includes(x[0]));
  const res = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: CONC }, async () => {
      while (next < todo.length) {
        const [nm, i] = todo[next++];
        const t0 = Date.now();
        const r = await auditDeck(b, i);
        res.push(...r);
        console.log(nm, r.length, "clips", Math.round((Date.now() - t0) / 1000) + "s");
      }
    }),
  );
  await b.close();
  const flags = (r) => {
    const f = [];
    const end = r.picEnd;
    if (end > r.dur + 200) f.push("cut off: picture ends " + end + " > clip " + r.dur);
    if (!r.nAnims) f.push("no picture");
    if (r.nVoices && end && r.vEnd < end - 1500) f.push("sound ends " + (end - r.vEnd) + " ms before the picture");
    if (r.nVoices && end && r.vEnd > end + 400) f.push("sound ends " + (r.vEnd - end) + " ms after the picture");
    if (r.nVoices && r.picStart != null && Math.abs(r.vStart - r.picStart) > 150) f.push("first sound " + (r.vStart - r.picStart) + " ms off the picture start");
    if (!r.nVoices) f.push("no sound");
    if (r.outside > 14) f.push("drawn " + r.outside + " units outside the stage");
    return f;
  };
  res.forEach((r) => (r.flags = flags(r)));
  if (!process.env.CUES) fs.writeFileSync(path.join(root, "docs/clip-audit.json"), JSON.stringify(res.map((r) => Object.assign({}, r, { _anims: undefined })), null, 1));
  fs.writeFileSync("/tmp/claude-0/clip-audit-full.json", JSON.stringify(res));
  const bad = res.filter((r) => r.flags.length);
  bad.sort((a, b) => (a.deck + a.id).localeCompare(b.deck + b.id));
  bad.forEach((r) => console.log(r.deck + " | " + r.id + " s" + r.t + (r.stage ? " stage" + r.stage : "") + " | " + r.flags.join("; ")));
  console.log(res.length + " clips, " + bad.length + " flagged");
})();
