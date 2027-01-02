/* ===== Sounds of the game itself: units, battles, dice (after docs/card-sound/sound-kit.js, same lists of events) =====
   SDECK.units.cards["<unit>-<what>"], what =
     atk attack (v1 to v3 = school or shape), last = last attack, def = the block or dodge when it is missed (its h = when the blow would land),
     die = falls (starts with the hit), come = arrives, mv = walks over the map (0 = 1 space, v1 = 2 spaces ... v4 = 5 and more), and own names for abilities.
   Times are written in the time of the scene (ATK, LAST, COME ... in docs/boss-art) and brought to the speed of the game here: gsPace (blocks and deaths run at the speed of the attack that causes them, GS.fall = the middle of all).
   A missed attack plays everything but its part "hit"; the block of the target plays then. All are mixed with one channel. GSVOL = how loud each kind is beside the others. */
var GS = { in: 0.26, want: [1, 1.2, 1.5], last: 0.5, fall: 1.4, come: 0.65, mv: 0.35 }, GSVOL = { atk: 1, last: 1.1, def: 0.75, die: 0.7, come: 0.75, mv: 0.4, ab: 0.9, battle: 0.9, dice: 0.5, ring: 0.6, map: 0.65, ev: 1, mom: 1.1, turn: 0.65, gold: 0.5, ui: 0.3 };
/* short names for what happens most */
var gs = {
  /* a boot on the ground; z = weight */
  step: function (t, g, z) { z = z || 1; return [[t, "dirt", 0.3 * g, { r: 1.25 - 0.25 * z, l: 0.2 }], [t, "thump", 0.26 * g * z, { r: 1.35 - 0.3 * z, l: 0.18 }]]; },
  /* n boots from a to b */
  steps: function (a, b, n, g, z) { var o = []; for (var i = 0; i < n; i++) o.push(gs.step(a + ((b - a) * i) / Math.max(1, n - 1), g * (i % 2 ? 0.8 : 1), z)); return o; },
  /* on the beats of the animation: every other foot a little softer; a gallop = three hooves while the horse is down; wings */
  feet: function (B, g, z) { return B.map(function (t, i) { return gs.step(t, g * (i % 2 ? 0.8 : 1), z); }); },
  hooves: function (B, g, c) { return B.map(function (t) { return [0, 0.25, 0.48].map(function (d, j) { return gs.hoof(t + d * (c || 0.45), g * [1, 0.7, 0.8][j], 1 + 0.06 * j); }); }); },
  wings: function (B, g, r) { return B.map(function (t) { return gs.flap(Math.max(0.1, t - 0.03), g, r); }); },
  hoof: function (t, g, r) { return [[t, "knock", 0.3 * g, { r: (r || 1) * 0.95, l: 0.12, lp: 1800 }], [t, "dirt", 0.22 * g, { r: (r || 1) * 1.1, l: 0.16 }]]; },
  /* a gallop: three beats and a breath */
  gallop: function (a, b, g, r) { var o = [], t = a, i = 0, c = 0.3 / (r || 1); while (t < b) { [0, 0.25, 0.48].forEach(function (d, j) { if (t + d * c < b) o.push(gs.hoof(t + d * c, g * [0.7, 0.8, 1][j], 1 + 0.06 * j)); }); t += c; i++; } return o; },
  /* a blade or a spear through the air */
  air: function (t, g, l) { return [[t - (l || 0.16) * 0.7, "woosh", 0.5 * g, { l: l || 0.16, a: 700, b: 1900, k: 0.75 }], [t, "swish", 0.3 * g, { r: 1 }]]; },
  /* steel: z small = a knife, big = a broadsword */
  steel: function (t, g, z) { z = z || 1; return [[t, "ping", 0.24 * g, { r: 1.5 - 0.4 * z, l: 0.3 }], [t, "clang", 0.3 * g, { r: 1.4 - 0.35 * z, l: 0.28 }]]; },
  /* the blow on a body in armour: low and dry */
  blow: function (t, g, z) { z = z || 1; return [[t, "thump", 0.8 * g, { r: 1.15 - 0.2 * z, lo: 3 }], [t, "thud", 0.5 * g, { r: 1.1 - 0.2 * z, l: 0.4 }], [t, "clunk", 0.28 * g, { r: 1.2 }], [t, "sub", 0.38 * g * z, { a: 135, b: 48, l: 0.3 + 0.1 * z }]]; },
  /* the ground is hit hard */
  quake: function (t, g, z) { z = z || 1; return [[t, "slam", 0.8 * g, { r: 1.05 - 0.2 * z, lo: 4 }], [t, "rock2", 0.45 * g, { r: 1 - 0.15 * z }], [t, "sub", 0.7 * g, { a: 120, b: 36, l: 0.45 + 0.2 * z }], [t + 0.05, "pebbles", 0.22 * g, { r: 1 }]]; },
  /* something heavy falls over */
  fall: function (t, g, z) { z = z || 1; return [[t, "thud", 0.6 * g, { r: 1.15 - 0.25 * z }], [t, "thump", 0.5 * g, { r: 1.1 - 0.25 * z }], [t + 0.01, "dirt", 0.25 * g, { r: 0.9 }]]; },
  /* wind of wings */
  flap: function (t, g, r) { return [[t, "cloth", 0.5 * g, { r: r || 0.7, l: 0.35, lp: 1500 }], [t - 0.06, "woosh", 0.45 * g, { l: 0.3, a: 180, b: 520, k: 0.5 }]]; },
  flaps: function (a, n, d, g, r) { var o = []; for (var i = 0; i < n; i++) o.push(gs.flap(a + i * d, g, r)); return o; },
  cannon: function (t, g, z) { z = z || 0.6; return [[t, "blast", 0.5 * g, { z: z }], [t, "boom", 0.5 * g, { r: 1.25 - 0.3 * z }]]; },
  /* lightning that strikes */
  bolt: function (t, g, r) { return [[t, "zap", 0.45 * g, { r: r || 1, l: 0.35 }], [t, "crack", 0.5 * g, { r: 1.3 * (r || 1), l: 0.3 }], [t, "sub", 0.5 * g, { a: 150, b: 40, l: 0.35 }], [t + 0.02, "thunder", 0.45 * g, { r: 1.15, l: 0.9 }]]; },
  arrows: function (t, n, g) { var o = [[t, "flick", 0.3 * g, { r: 0.7 }]]; for (var i = 0; i < n; i++) o.push([t + i * 0.035, "woosh", 0.32 * g, { l: 0.3, a: 900, b: 2100, k: 0.3 }], [t + 0.34 + i * 0.045, "tap", 0.35 * g, { r: 0.9 + 0.1 * (i % 3) }]); return o; },
  /* light from above */
  holy: function (t, g, l) { return [[t, "beam", 0.3 * g, { l: l || 0.8, n: 330, up: 1 }], [t, "choir", 0.16 * g, { l: l || 0.8, n: [330, 415, 494] }], [t, "bell", 0.1 * g, { n: [988, 1319, 1661], sp: 0.05, l: 0.8 }]]; },
  wood: function (t, g, r) { return [[t, "splint", 0.5 * g, { r: r || 1 }], [t, "wood", 0.5 * g, { r: 0.8 * (r || 1) }]]; },
  ham: function (t, g, r) { return [[t, "wood", 0.5 * g, { r: r || 0.9 }], [t, "knock", 0.3 * g, { r: 0.9 * (r || 1) }], [t, "ping", 0.12 * g, { r: 1.2 * (r || 1) }]]; }
};
/* a shout or grunt without words: n = tone or [from, to], o = open mouth (0 = mm, 1 = ah), big = a monster's chest */
SB.grunt = function (c, o, q) { var t = q.at, l = q.l || 0.2, n = Array.isArray(q.n) ? q.n : [q.n || 150, (q.n || 150) * 0.72], m = q.o === undefined ? 0.7 : q.o, k = q.big ? 0.72 : 1, r = sdVar(q.seed)() * 0.1 + 0.95;
  [1, 1.012].forEach(function (d) { sdPlayTone(c, o, { at: t, end: t + l, type: "sawtooth", vib: [q.big ? 24 : 11, n[0] * (q.big ? 0.06 : 0.02)], hz: [[t, n[0] * 0.86 * r * d], [t + l * 0.2, n[0] * r * d], [t + l, n[1] * r * d]], fm: [[(430 + 330 * m) * k, 5], [(1050 + 180 * m) * k, 6], [2500 * k, 7]], g: [[t, 0], [t + 0.018, q.g], [t + l * 0.5, q.g * 0.7], [t + l, 0]], pan: q.p || 0 }); });
  sdPlay(c, o, sdNoise(c, 1, q.seed), { at: t, end: t + l, f: [["bandpass", 1400 * k, 0.8]], g: [[t, 0], [t + 0.015, q.g * 0.35], [t + l, 0]], pan: q.p || 0 }); };
/* a horse neighs: a high trembling voice that comes down */
SB.neigh = function (c, o, q) { var t = q.at, l = q.l || 0.55, f = q.n || 900; [1, 1.5].forEach(function (m, i) { sdPlayTone(c, o, { at: t, end: t + l, type: "sawtooth", vib: [15, f * 0.11], hz: [[t, f * 0.75 * m], [t + l * 0.18, f * m], [t + l * 0.6, f * 0.72 * m], [t + l, f * 0.45 * m]], fm: [[950, 3], [1900, 4]], g: [[t, 0], [t + 0.05, q.g * (i ? 0.25 : 0.6)], [t + l * 0.6, q.g * (i ? 0.12 : 0.4)], [t + l, 0]], pan: 0 }); }); };
/* steam whistle: two tones, a breath of steam */
SB.whistle = function (c, o, q) { var t = q.at, l = q.l || 0.5; [[q.n || 740, 1], [(q.n || 740) * 1.26, 0.7]].forEach(function (m) { sdTone(c, o, { at: t, end: t + l, type: "triangle", vib: [9, 8], hz: [[t, m[0] * 0.9], [t + 0.07, m[0]], [t + l, m[0] * 0.97]], g: [[t, 0], [t + 0.05, q.g * 0.35 * m[1]], [t + l * 0.8, q.g * 0.3 * m[1]], [t + l, 0]] }); }); SB.steam(c, o, { at: t, l: l, g: q.g * 0.14, hp: 1600, lp: 3800, k: 0.2, seed: q.seed }); };
/* the blow of a boss: a hard knock, a dry crack, a deep drop (n = its lowest tone) that growls a little so that small speakers carry it too, and the room shaking for l seconds; c = how bright the knock is */
SB.impact = function (c, o, q) { var t = q.at, l = q.l || 1.1, n = q.n || 40, g = q.g, w = sdNoise(c, 2, q.seed), k = q.c === undefined ? 1 : q.c;
  sdPlay(c, o, w, { at: t, end: t + 0.05, hard: 2, f: [["bandpass", 1500, 0.6]], g: [[t, 0], [t + 0.001, 1.5 * g * k], [t + 0.035, 0]] });
  sdPlay(c, o, w, { at: t, end: t + 0.24, off: 0.3, hard: 3, f: [["lowpass", [[t, 2600], [t + 0.07, 900], [t + 0.22, 200]], 0.8]], g: [[t, 0], [t + 0.002, 0.8 * g], [t + 0.06, 0.45 * g], [t + 0.22, 0]] });
  sdTone(c, o, { at: t, end: t + 0.2, hard: 2, hz: [[t, 340], [t + 0.03, 150], [t + 0.19, 80]], g: [[t, 0], [t + 0.002, 0.9 * g], [t + 0.07, 0.4 * g], [t + 0.19, 0]] });
  sdTone(c, o, { at: t, end: t + l, hard: 2.6, hz: [[t, n * 3.4], [t + 0.07, n * 1.5], [t + l * 0.5, n * 1.05], [t + l, n * 0.9]], g: [[t, 0], [t + 0.004, 0.95 * g], [t + l * 0.25, 0.5 * g], [t + l * 0.6, 0.16 * g], [t + l - 0.01, 0]] });
  sdPlay(c, o, sdNoise(c, 2, q.seed + 3, 1), { at: t + 0.02, end: t + 0.02 + l, f: [["lowpass", [[t, 480], [t + l, 110]], 0.7]], g: [[t + 0.02, 0], [t + 0.05, 0.5 * g], [t + l * 0.4, 0.2 * g], [t + l, 0]] }); };
/* low brass and strings at once, as in a film: n = root, l = length */
SB.braam = function (c, o, q) { var t = q.at, l = q.l || 0.9, n = q.n || 55; [[1, 1, 0], [1.007, 0.8, -0.5], [1.498, 0.55, 0.5], [2.01, 0.5, 0.3], [2.985, 0.22, -0.3]].forEach(function (m) { sdPlayTone(c, o, { at: t, end: t + l, type: "sawtooth", hz: [[t, n * m[0] * 1.03], [t + 0.06, n * m[0]], [t + l, n * m[0] * 0.97]], lp: [[t, 260], [t + 0.05, 1500], [t + l * 0.45, 620], [t + l, 160]], g: [[t, 0], [t + 0.025, q.g * 0.5 * m[1]], [t + l * 0.35, q.g * 0.34 * m[1]], [t + l, 0]], pan: m[2] }); }); };
/* what swells before it and breaks off: ends at its time, l seconds long */
SB.rise = function (c, o, q) { var e = q.at, l = Math.min(q.l || 0.8, e - 0.01), t = e - l, n = q.n || 55, g = q.g;
  sdPlay(c, o, sdNoise(c, 2, q.seed), { at: t, end: e, f: [["lowpass", [[t, 140], [t + l * 0.6, 320], [e, 1100]], 1.2]], g: [[t, 0], [t + l * 0.5, 0.18 * g], [t + l * 0.8, 0.5 * g], [e - 0.03, g], [e, 0]] });
  [1, 1.01, 2.02].forEach(function (m, i) { sdPlayTone(c, o, { at: t, end: e, type: "sawtooth", hz: [[t, n * m], [e, n * m * 1.9]], lp: [[t, 150], [e, 800]], g: [[t, 0], [t + l * 0.6, 0.12 * g], [e - 0.03, 0.4 * g], [e, 0]], pan: [0, -0.5, 0.5][i] }); }); };
/* makes an attack great: P = {n: root of the brass, w: weight, b: brass, r: how much swells before, c: brightness of the knock}; last = the last attack, with a far echo of the blow */
function gsPunch(E, P, last) { var h = E.h, w = P.w * (last ? 1.15 : 1), o = Object.assign({}, E, { gap: 1 });
  o.act = [E.act || [], [h - 0.13, "rise", 0.9 * P.r, { n: P.n, l: last ? 1 : 0.75 }]];
  o.hit = [E.hit, [[h, "impact", 1.5 * w, { n: P.n * 0.72, l: last ? 1.5 : 1.15, c: P.c }], [h, "braam", 0.62 * P.b * (last ? 1.15 : 1), { n: P.n, l: last ? 1.3 : 0.95 }]]];
  if (last) o.end = [E.end || [], [h + 0.34, "thunder", 0.34 * w, { r: 0.7, lp: 800, l: 0.9 }]]; return o; }
/* brings a list to another speed: times, and how long the long ones are */
function gsPace(L, k) { return sdFlat(L).map(function (e) { var o = e[3], x = o && o.l && (e[1][0] === "~" || /woosh|roll|beam|choir|fire|steam|slide|eye|horn|trem|buzz|rise/.test(e[1])); return [Math.max(0, e[0] * k), e[1], e[2], x ? Object.assign({}, o, { l: Math.max(0.08, o.l * k) }) : o]; }); }
function gsAll(E, k) { var o = Object.assign({}, E, { T: E.T * k, h: (E.h || 0) * k }); ["in", "act", "hit", "end"].forEach(function (p) { if (E[p]) o[p] = gsPace(E[p], k); }); for (var i = 1; i < 5; i++) if (E["v" + i]) o["v" + i] = gsAll(E["v" + i], k); return o; }
/* how fast a scene plays in a battle: want = index of GS.want (0 units, 1 elites and castles, 2 bosses); castles have no way to go; a last attack has GS.last more time */
function gsQuick(hit, want, still, last) { return Math.max(1, ((still ? 0 : GS.in) + hit) / (GS.want[want] + (last ? GS.last : 0))); }
/* the walk of a unit over n spaces: M = {go, run: fn(from, to, B) in real seconds, stop: fn(t)}; B = when its feet touch the ground or its wings beat down in the animation (step-times.js) */
function gsWalk(M, n, id) { var L = (0.24 * n + 0.13 * (n - 1)) / GS.mv; L = Math.min(5, L); return { T: L + 0.4, h: 0, in: M.go || [], act: [M.run(0.05, L - 0.08, (GSSTEP[id] || [])[n - 1] || [])], end: [M.stop ? M.stop(L) : []] }; }
/* adds one unit: w = index of GS.want, U = {atk: entry or list of entries, last, def, die, come, mv, ...abilities as in ABIL} */
function gsUnit(id, w, U) {
  var D = SDECK.units.cards, still = U.still;
  ["atk", "last"].forEach(function (k) { if (!U[k]) return; var L = [].concat(U[k]).map(function (E) { return gsAll(E, 1 / gsQuick(E.h, w, still, k === "last")); }), E = L[0]; L.slice(1).forEach(function (q, i) { E["v" + (i + 1)] = q; }); D[id + "-" + k] = E; });
  if (U.def) D[id + "-def"] = gsAll(U.def, 1 / GS.fall); if (U.die) D[id + "-die"] = gsAll(U.die, 1 / GS.fall); if (U.come) D[id + "-come"] = gsAll(U.come, 1 / GS.come);
  if (U.mv) { var M = gsWalk(U.mv, 1, id); for (var i = 2; i < 6; i++) M["v" + (i - 1)] = gsWalk(U.mv, i, id); D[id + "-mv"] = M; }
  for (var k in U.ab || {}) { var A = [].concat(U.ab[k]), E = A[0]; A.slice(1).forEach(function (q, i) { E["v" + (i + 1)] = q; }); D[id + "-" + k] = E; }
}
SDECK.units = { n: "Units", wet: { in: 0.16, act: 0.16, hit: 0.24, end: 0.2 }, cards: {} };
