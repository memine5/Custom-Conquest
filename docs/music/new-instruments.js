/* Ideas for more instruments, to listen to on the music page. None of them plays in a song until Mitch picks it.
   To put one in: move its recipe to INST in music-engine.js, its place and echo to PAN and WET, and its name to the leads, arps or perc of a song. */
const peaks = (c, out, list) => { const i = c.createGain(); list.forEach(([f, q, a]) => { const g = c.createGain(); g.gain.value = a; g.connect(out); i.connect(filt(c, "bandpass", f, q, g)); }); return i; };
/* raises some tones of a sound, like a wooden body does */
const body = (c, out, list) => list.reduceRight((to, [f, q, db]) => { const b = filt(c, "peaking", f, q, to); b.gain.value = db; return b; }, out);
Object.assign(INST, {
  whistle(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.12, f = hz(m); env(g.gain, t, 0.03, d - 0.02, 0.1, v * 0.3); g.connect(out);
    const os = [[1, 1], [2, 0.22], [3, 0.1], [4, 0.03]].map(([r, a]) => { const x = c.createGain(); x.gain.value = a; x.connect(g); return osc(c, x, "sine", f * r, t, e); });
    os.forEach((o) => { o.detune.setValueAtTime(-70, t); o.detune.linearRampToValueAtTime(0, t + 0.05); });
    if (d > 0.35) wob(c, os, t, e, 5.6, 18, Math.min(0.5, d * 0.6));
    hiss(c, K, out, t, 0.07, v * 0.09, "bandpass", f * 2, 1.2, 0.01); hiss(c, K, out, t, d + 0.1, v * 0.03, "highpass", 3500, 0.7, 0.05);
  },
  shawm(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.15; env(g.gain, t, 0.045, d, 0.12, v * 0.2); g.connect(out);
    const p = peaks(c, g, [[620, 1.2, 0.6], [1150, 3, 1], [2700, 4, 0.55]]), os = [osc(c, p, "sawtooth", hz(m), t, e), osc(c, p, "square", hz(m), t, e, 3)];
    if (d > 0.3) wob(c, os, t, e, 5.3, 14, Math.min(0.6, d * 0.6));
  },
  violin(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.3; env(g.gain, t, 0.09, d, 0.24, v * 0.13); g.connect(out);
    const lp = filt(c, "lowpass", 4200, 0.5, body(c, g, [[290, 1.4, 5], [480, 1.6, 4], [1500, 1, -5], [2700, 1.4, 4]])), os = [osc(c, lp, "sawtooth", hz(m), t, e)];
    os[0].detune.setValueAtTime(-25, t); os[0].detune.linearRampToValueAtTime(0, t + 0.08); wob(c, os, t, e, 5.8, 20, Math.min(0.55, 0.2 + d * 0.4));
    hiss(c, K, out, t, 0.12, v * 0.02, "bandpass", 3000, 1, 0.02);
  },
  pipes(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.03, p = peaks(c, g, [[900, 1.5, 0.8], [1700, 3, 0.9], [3100, 4, 0.4]]); env(g.gain, t, 0.012, d, 0.03, v * 0.2); g.connect(out);
    /* a quick higher note opens each longer one, as pipers do */
    [osc(c, p, "sawtooth", hz(m), t, e, -3), osc(c, p, "square", hz(m), t, e, 4)].forEach((o) => { if (d > 0.4) { o.detune.setValueAtTime(400, t); o.detune.setValueAtTime(0, t + 0.045); } });
  },
  pipedrone(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.3, lp = filt(c, "lowpass", 1100, 0.7, g); env(g.gain, t, 0.15, d, 0.25, v * 0.12); g.connect(out);
    osc(c, lp, "sawtooth", hz(m), t, e, -4); osc(c, lp, "sawtooth", hz(m) * 2, t, e, 5);
  },
  voice(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.45; env(g.gain, t, 0.16, d, 0.4, v * 0.2); g.connect(out);
    const p = peaks(c, g, [[760, 5, 1], [1180, 7, 0.6], [2800, 9, 0.22], [350, 1, 0.35]]), o = osc(c, p, "sawtooth", hz(m), t, e);
    o.detune.setValueAtTime(-60, t); o.detune.linearRampToValueAtTime(0, t + 0.12); wob(c, [o], t, e, 5.2, 28, Math.min(0.8, 0.25 + d * 0.5));
    hiss(c, K, out, t, d + 0.2, v * 0.02, "bandpass", 1800, 1, 0.1);
  },
  trumpet(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.18, f = hz(m), lp = filt(c, "lowpass", 400, 1, g); env(g.gain, t, 0.035, d, 0.14, v * 0.13); g.connect(out);
    lp.frequency.setValueAtTime(f * 1.5, t); lp.frequency.linearRampToValueAtTime(f * 7, t + 0.07); lp.frequency.linearRampToValueAtTime(f * 4.5, t + Math.max(0.2, d));
    const os = [osc(c, lp, "sawtooth", f, t, e, -2), osc(c, lp, "sawtooth", f, t, e, 3)]; if (d > 0.5) wob(c, os, t, e, 5.4, 9, d * 0.7);
  },
  guitar(c, K, out, t, d, m, v) {
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = pluckBuf(c, K, m, 0.62, 2.6, 110); g.gain.value = v * 0.3; s.connect(filt(c, "lowpass", 3200, 0.5, body(c, g, [[115, 1.5, 4], [230, 1.5, 5], [1600, 0.8, -4]]))); g.connect(out); s.start(t);
  },
  dulcimer(c, K, out, t, d, m, v) {
    partials([[1, 1, 1], [1.004, 0.8, 0.95], [2.004, 0.55, 0.7], [3.01, 0.35, 0.5], [4.03, 0.22, 0.35], [6.1, 0.1, 0.2]], 2.1, 0.13, 0.002)(c, K, out, t, d, m, v); hiss(c, K, out, t, 0.03, v * 0.06, "bandpass", 2600, 1);
  },
  gurdy(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.1, p = peaks(c, g, [[480, 1.4, 0.8], [1300, 2.5, 0.9], [2500, 4, 0.45]]), l = c.createOscillator(), a = c.createGain(); env(g.gain, t, 0.05, d, 0.09, v * 0.15); g.connect(out);
    osc(c, p, "sawtooth", hz(m), t, e, -5); osc(c, p, "sawtooth", hz(m), t, e, 6); l.type = "triangle"; l.frequency.value = 9; a.gain.value = v * 0.035; l.connect(a); a.connect(g.gain); l.start(t); l.stop(t + d);
  },
  marimba(c, K, out, t, d, m, v) { partials([[1, 1, 1], [3.95, 0.28, 0.35], [9.6, 0.09, 0.12]], 1.1, 0.32, 0.003)(c, K, out, t, d, m, v); hiss(c, K, out, t, 0.02, v * 0.07, "bandpass", 1400, 1); },
  handpan: partials([[1, 1, 1], [1.004, 0.4, 1], [2.002, 0.5, 0.75], [3.0, 0.3, 0.5], [5.1, 0.05, 0.15]], 3, 0.24, 0.008),
  dbass(c, K, out, t, d, m, v) {
    const g = c.createGain(), e = t + d + 0.3, lp = filt(c, "lowpass", 620, 0.7, body(c, g, [[100, 1.2, 3], [240, 1.3, 3]])); env(g.gain, t, 0.12, d, 0.26, v * 0.26); g.connect(out);
    wob(c, [osc(c, lp, "sawtooth", hz(m), t, e, -3), osc(c, lp, "sawtooth", hz(m), t, e, 4)], t, e, 4.6, 7, 0.5);
  },
  /* drums: a stronger hit is also a deeper one, m picks the tone */
  bodhran(c, K, out, t, d, m, v) { thump(c, out, t, m > 40 ? 175 : 118, m > 40 ? 120 : 68, m > 40 ? 0.16 : 0.34, v * 0.6); hiss(c, K, out, t, 0.035, v * 0.16, "bandpass", m > 40 ? 1900 : 900, 0.9); },
  timpani(c, K, out, t, d, m, v) { const f = hz(m); thump(c, out, t, f * 1.06, f, 1.5, v * 0.5); [[1.5, 0.2, 1], [1.98, 0.13, 0.7]].forEach(([r, a, l]) => thump(c, out, t, f * r, f * r * 0.995, l, v * a)); hiss(c, K, out, t, 0.06, v * 0.14, "lowpass", 700, 0.7); },
  claps(c, K, out, t, d, m, v) { [0, 0.011, 0.019, 0.032].forEach((x, i) => hiss(c, K, out, t + x, i === 3 ? 0.13 : 0.03, v * (i === 3 ? 0.4 : 0.26), "bandpass", 1150 + i * 170, 1.1)); },
});
Object.assign(PAN, { whistle: 0.12, shawm: -0.12, violin: -0.15, pipes: 0.1, pipedrone: 0, voice: 0, trumpet: -0.2, guitar: -0.3, dulcimer: 0.3, gurdy: -0.2, marimba: 0.3, handpan: 0.25, dbass: 0, bodhran: 0, timpani: 0, claps: 0.25 });
Object.assign(WET, { whistle: 0.4, shawm: 0.3, violin: 0.4, pipes: 0.25, pipedrone: 0.2, voice: 0.6, trumpet: 0.45, guitar: 0.25, dulcimer: 0.35, gurdy: 0.25, marimba: 0.3, handpan: 0.5, dbass: 0.2, bodhran: 0.2, timpani: 0.45, claps: 0.3 });
SHORT.push("guitar", "dulcimer", "marimba", "handpan", "bodhran", "timpani", "claps");
/* id, name, what it sounds like, the job it could do, the song it is tried in, its octave, who has that job now */
const TRY = [
  ["whistle", "Tin whistle", "High, breathy and cheerful. Good for dances and calm songs.", "tune", "market", 1, "flute"],
  ["violin", "Solo violin", "Warmer and more singing than the fiddle you have now.", "tune", "orchard", 0, "viol"],
  ["shawm", "Shawm", "A medieval reed pipe, close to an oboe. A little sad.", "tune", "hearth", 0, "viol"],
  ["voice", "Solo voice", "One singer on an open vowel, no words. Lonely and old.", "tune", "candle", 0, "viol"],
  ["pipes", "Bagpipes", "Loud and proud, with a low held note under it. For victory songs.", "tune", "banners", 0, "horn"],
  ["trumpet", "Herald trumpet", "Brighter and sharper than the horn, like an announcement.", "tune", "gates", 0, "horn"],
  ["guitar", "Nylon guitar", "Round and warm. Could take turns with the lute.", "pattern", "orchard", -1, "lute"],
  ["dulcimer", "Hammered dulcimer", "Ringing metal strings struck with small hammers.", "pattern", "market", 0, "lute"],
  ["marimba", "Marimba", "Soft wooden bars, short and light.", "pattern", "hearth", 0, "lute"],
  ["handpan", "Handpan", "A steel drum with a round, dreamy ring.", "pattern", "candle", 0, "harp"],
  ["gurdy", "Hurdy-gurdy", "A cranked, buzzing fiddle. Rough and folky, for danger songs.", "tune", "noway", 0, "viol"],
  ["dbass", "Bowed double bass", "A long, dark bass in place of the plucked one.", "bass", "banners", 0, "bass"],
  ["bodhran", "Bodhrán", "An Irish frame drum with a deep and a high tone.", "drums", "market", 0, "drum"],
  ["timpani", "Timpani", "Big tuned kettle drums, for slow and grand songs.", "drums", "crown", 0, "war"],
  ["claps", "Hand claps", "A crowd clapping along, for dances.", "drums", "feast", 0, "tamb"],
];
const JOBS = { tune: "plays the tune", pattern: "plays the running notes", bass: "plays the bass", drums: "plays the drums" };
/* how strong each one plays, measured so that it is as loud as the one that has the job now */
const TRYV = { whistle: 0.83, violin: 0.88, shawm: 0.74, voice: 1.75, pipes: 0.69, trumpet: 1.06, guitar: 0.92, dulcimer: 0.73, marimba: 0.66, handpan: 0.66, gurdy: 0.94, dbass: 0.5, bodhran: 1.2, timpani: 0.9, claps: 0.9 };
TRY.forEach((t) => t[3] === "pattern" && (HIT[t[0]] = HIT[t[6]] / TRYV[t[0]]));
/* the notes of a try: about 14 seconds of a song. how: "alone", "song" (the new one with the band) or "now" (the same bars as they are today) */
function tryNotes(id, how) {
  const T = TRY.find((t) => t[0] === id), [, , , job, song, oct, was] = T, s = SONGS.find((x) => x.id === song), spb = 60 / s.bpm, M = readMel(s.A.mel), n = Math.max(4, Math.min(8, 2 * Math.round(14 / (s.beats * spb) / 2))), S = beatsOf(s), it = how === "now" ? was : id, k = how === "now" ? 1 : TRYV[id] || 1;
  const own = [], rest = [], base = { flute: 0.55, viol: 0.62, horn: 0.55, lute: 0.45, harp: 0.45, bass: 0.42 };
  if (job === "tune") { own.push({ i: it, k: "mel", oct: how === "now" ? (was === "horn" ? -1 : was === "flute" ? 0 : s.mood === "danger" ? -1 : 0) : id === "whistle" ? 1 : oct, v: base[was] * k }); if (it === "pipes") own.push({ i: "pipedrone", k: "drone", v: 0.5 }); }
  if (job === "pattern") own.push({ i: it, k: "arp", pat: s.arps.find((a) => a[0] === was)[1], oct: how === "now" ? -1 : oct, v: 0.45 * k });
  if (job === "bass") own.push({ i: it, k: "bass", pat: [[0, 0], [2, 1]], len: how === "now" ? 1 : 1.9, v: 0.42 * k });
  if (job === "drums") own.push({ i: it, k: "perc", v: k, pat: id === "bodhran" ? [[0, 0.5], [0.5, 0.18], [1, 0.24], [1.5, 0.42], [2, 0.18], [2.5, 0.28]] : id === "timpani" ? [[0, 0.6], [2, 0.4], [3.5, 0.25]] : S.weak.map((t) => [t, 0.45]) });
  if (job !== "tune") rest.push({ i: s.mood === "victory" ? "horn" : "flute", k: "mel", oct: s.mood === "victory" ? -1 : 1, v: 0.55 });
  if (job !== "pattern") rest.push({ i: s.arps[0][0], k: "arp", pat: s.arps[0][1], oct: -1, v: s.arps[0][0] === "bass" ? 0.5 : 0.45 });
  rest.push({ i: "strings", k: "pad", oct: -1, v: 0.5 });
  if (job !== "bass" && s.arps[0][0] !== "bass") rest.push({ i: "bass", k: "bass", pat: [[0, 0]], v: 0.4 });
  if (job !== "drums" && s.mood !== "neutral") rest.push({ i: s.mood === "danger" ? "war" : "drum", k: "perc", pat: S.strong.concat(S.weak).map((t) => [t, S.strong.includes(t) ? 0.45 : 0.2]) });
  const N = [];
  for (let b = 0; b < n; b++) {
    const bar = { c: s.A.ch[b], n: b, mel: M[b] }, B = barNotes(own, bar, s.mode, s.beats);
    /* tuned drums play the chord's low note, the frame drum its two tones */
    if (how !== "now" && id === "timpani") B.forEach((x) => (x[2] = HOME - 24 + MODES[s.mode][(x[0] ? 4 : 0)] - (x[0] ? 12 : 0)));
    if (how !== "now" && id === "bodhran") B.forEach((x) => (x[2] = x[3] < 0.3 * k ? 48 : 36));
    for (const x of how === "alone" ? B : even(B.concat(barNotes(rest, bar, s.mode, s.beats)))) N.push([(b * s.beats + x[0]) * spb, x, noteOf(x, spb)]);
  }
  return { N, secs: n * s.beats * spb };
}
/* plays a try through the music player's own mixer and echo. Resolves to a function that stops it. */
async function playTry(mu, id, how) {
  const c = mu.c, { N, secs } = tryNotes(id, how); await makeNotes([...new Map(N.map((x) => [x[2].key, x[2]])).values()]);
  const dry = c.createGain(), wet = c.createGain(), lanes = {}; dry.gain.value = wet.gain.value = 1.1; dry.connect(mu.mix); wet.connect(mu.rev);
  const lane = (i) => { if (lanes[i]) return lanes[i]; const g = c.createGain(), p = c.createStereoPanner(), w = c.createGain(); p.pan.value = PAN[i]; w.gain.value = WET[i]; g.connect(p); p.connect(dry); g.connect(w); w.connect(wet); return (lanes[i] = g); }, t0 = c.currentTime + 0.1;
  N.forEach(([t, n, k]) => mu.sound(NOTES.get(k.key), t0 + t, n[3], lane(n[4])));
  let off = false; const stop = () => { if (off) return; off = true; dry.gain.setTargetAtTime(0, c.currentTime, 0.08); wet.gain.setTargetAtTime(0, c.currentTime, 0.2); setTimeout(() => { dry.disconnect(); wet.disconnect(); }, 1200); };
  return { stop, secs: secs + 1.5 };
}
