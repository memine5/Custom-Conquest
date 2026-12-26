/* The page's listening corner for the instruments that joined the songs last: each alone, with a small band, or with the instrument it takes turns with. */
/* id, name, what it sounds like, the job it could do, the song it is tried in, its octave, who has that job now */
const TRY = [
  ["whistle", "Tin whistle", "High, breathy and cheerful. Good for dances and calm songs.", "tune", "market", 1, "flute"],
  ["violin", "Solo violin", "Warmer and more singing than the cello.", "tune", "orchard", 0, "viol"],
  ["shawm", "Shawm", "A medieval reed pipe, close to an oboe. A little sad.", "tune", "hearth", 0, "viol"],
  ["voice", "Solo voice", "One singer on an open vowel, no words. Lonely and old.", "tune", "candle", 0, "viol"],
  ["pipes", "Bagpipes", "Loud and proud, with a low held note under it. For victory songs.", "tune", "banners", 0, "horn"],
  ["trumpet", "Herald trumpet", "Brighter and sharper than the horn, like an announcement.", "tune", "gates", 0, "horn"],
  ["guitar", "Nylon guitar", "Round and warm. Takes turns with the lute.", "pattern", "orchard", -1, "lute"],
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
/* the notes of a try: about 14 seconds of a song. how: "alone", "song" (the new one with the band) or "now" (the same bars as they are today) */
function tryNotes(id, how) {
  const T = TRY.find((t) => t[0] === id), [, , , job, song, oct, was] = T, s = SONGS.find((x) => x.id === song), spb = 60 / s.bpm, M = readMel(s.A.mel), n = Math.max(4, Math.min(8, 2 * Math.round(14 / (s.beats * spb) / 2))), S = beatsOf(s), it = how === "now" ? was : id, k = (how === "now" ? 1 : NEWV[id] || 1) * same({ tune: "lead", pattern: "fig" }[job], it, s.mood);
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
  N.forEach(([t, n, k]) => mu.sound(NOTES.get(k.key), t0 + t - (LAG[n[4]] || 0), n[3], lane(n[4])));
  let off = false; const stop = () => { if (off) return; off = true; dry.gain.setTargetAtTime(0, c.currentTime, 0.08); wet.gain.setTargetAtTime(0, c.currentTime, 0.2); setTimeout(() => { dry.disconnect(); wet.disconnect(); }, 1200); };
  return { stop, secs: secs + 1.5 };
}
