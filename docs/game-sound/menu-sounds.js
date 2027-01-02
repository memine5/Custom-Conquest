/* ===== Turns, gold, lobby and menus =====
   turn-... and gold-... sound the same for everyone. ui-... = the war camp (menu, lobby) and what has no material.
   ui-<look>-click / -tab / -open / -close = the material of the deck (looks = the ids in UI, docs/ui-art): short and quiet */
(function () {
var g = gs, D = SDECK.units.cards, bell = function (t, v, n, sp, l) { return [t, "bell", v, { n: n, sp: sp === undefined ? 0.02 : sp, l: l || 0.8 }]; }, dr = function (t, v, n, l) { return [t, "drum", v, { n: n || 62, l: l || 0.5 }]; }, hn = function (t, v, n, l) { return [].concat(n).map(function (f) { return [t, "horn", v, { n: f, l: l || 0.5 }]; }); };
var T = {
  /* the horn: it is your turn */
  horn: { T: 1.7, h: 0.05, hit: [hn(0.05, 0.4, [196, 294], 0.32), dr(0.05, 0.7, 58)], act: [hn(0.42, 0.46, [294, 392], 0.9), dr(0.42, 0.9, 58)], end: [bell(0.5, 0.08, [784, 1175], 0.08)] },
  /* the drum: one small figure for every phase */
  income: { T: 0.9, h: 0.04, hit: [dr(0.04, 0.9, 70)], end: [[0.18, "gold", 0.4]] },
  draw: { T: 0.9, h: 0.04, hit: [dr(0.04, 0.9, 62)], end: [[0.16, "~page", 0.4, { l: 0.3 }], dr(0.3, 0.5, 74)] },
  move: { T: 1, h: 0.04, hit: [dr(0.04, 0.9, 62), dr(0.24, 0.6, 74), dr(0.36, 0.7, 74)], end: [g.step(0.5, 0.5), g.step(0.62, 0.5)] },
  combat: { T: 1.1, h: 0.04, hit: [dr(0.04, 1.1, 50), dr(0.2, 0.9, 50), dr(0.36, 1.1, 50)], end: [g.steel(0.42, 0.7, 1)] },
  conquest: { T: 1, h: 0.04, hit: [dr(0.04, 0.9, 58), dr(0.26, 0.9, 70)], end: [[0.3, "cloth", 0.5, { r: 1.2 }]] },
  recruit: { T: 1, h: 0.04, hit: [dr(0.04, 0.9, 62)], end: [g.ham(0.22, 0.7), g.ham(0.36, 0.6, 1)] },
  unlock: { T: 0.5, h: 0.03, hit: [[0.03, "latch", 0.6, { r: 1.2 }], [0.03, "wood", 0.3, { r: 1.2 }]] },
  other: { T: 0.35, h: 0.02, hit: [[0.02, "tap", 0.5, { r: 1.2 }]] },
  ally: { T: 1.1, h: 0.04, hit: [hn(0.04, 0.24, 294, 0.24), hn(0.28, 0.28, [370, 440], 0.5)], end: [bell(0.3, 0.14, [880, 1109], 0.1)] },
  vote: { T: 0.8, h: 0.03, hit: [[0.03, "gavel", 0, {}], [0.03, "knock", 0.7, { r: 0.8 }], [0.03, "wood", 0.5, { r: 0.8 }]], end: [bell(0.1, 0.12, [587], 0)] },
  latch: { T: 0.4, h: 0.08, in: [[0, "slide", 0, {}], [0.01, "metal", 0.2, { r: 1.6, l: 0.08 }]], hit: [[0.08, "latch", 1, { r: 0.9 }], [0.08, "clunk", 0.4]] },
  unlatch: { T: 0.35, h: 0.03, hit: [[0.03, "latch", 0.6, { r: 1.25 }]] }
};
T.vote.hit.shift(); T.latch.in.shift();
for (var k in T) D["turn-" + k] = T[k];
/* gold: always the ringing coin with the faint chain; more gold = more coins (1 to 2, 3 to 5, 6 to 20, 21 and more) */
var cs = function (n) { var o = []; for (var i = 0; i < n; i++) o.push([0.03 + i * 0.075 * (1 + 0.1 * (i % 2)), i % 3 === 2 ? "coins" : "coin", 0.5 * (1 - 0.05 * i), i % 3 === 2 ? { n: 3, l: 0.3 } : {}]); return o; };
D["gold-up"] = { T: 0.6, h: 0.03, hit: cs(1), v1: { T: 0.7, h: 0.03, hit: cs(2) }, v2: { T: 1, h: 0.03, hit: cs(4) }, v3: { T: 1.3, h: 0.03, hit: cs(7) } };
D["gold-pay"] = { T: 0.6, h: 0.05, hit: [[0.05, "gold", 0.5, { r: 0.72 }], [0.05, "wood", 0.5, { r: 0.9 }], [0.05, "chain2", 0.16]] };
D["gold-bet"] = { T: 0.7, h: 0.05, hit: [[0.05, "coin", 0.5, {}], [0.05, "tap", 0.5]], v1: { T: 0.9, h: 0.05, hit: [[0.05, "coins", 0.6, { n: 4, l: 0.3 }], [0.05, "wood", 0.5]] }, v2: { T: 1.2, h: 0.05, hit: [[0.05, "coins", 0.7, { n: 9, l: 0.5 }], [0.05, "wood", 0.7, { r: 0.8 }], dr(0.05, 0.5, 60)] } };
/* lobby */
var tk = function (i) { return { T: 0.5, h: 0.02, hit: [dr(0.02, 0.8 + 0.08 * i, 52 + 7 * i, 0.4), [0.02, "wood", 0.4, { r: 1 + 0.06 * i }]] }; };
D["ui-tick"] = Object.assign(tk(0), { v1: tk(1), v2: tk(2), v3: tk(3), v4: tk(4) });
D["ui-go"] = { T: 1.8, h: 0.04, hit: [dr(0.04, 1.3, 48, 0.9), hn(0.04, 0.44, [196, 294, 392], 1.1), [0.04, "cym", 0.2, { l: 0.9 }]], end: [bell(0.2, 0.1, [784, 1175], 0.1)] };
D["ui-stop"] = { T: 0.7, h: 0.03, hit: [[0.03, "wood", 0.7, { r: 0.7 }], dr(0.03, 0.5, 48)], end: [[0.14, "creak", 0.2, { r: 1.2, l: 0.25 }]] };
D["ui-join"] = { T: 0.9, h: 0.05, hit: [[0.05, "wood", 0.6, { r: 0.8 }], g.step(0.05, 0.7), g.step(0.2, 0.7)], end: [hn(0.3, 0.2, 392, 0.3)] };
D["ui-leave"] = { T: 0.8, h: 0.05, hit: [g.step(0.05, 0.7), g.step(0.2, 0.5), g.step(0.34, 0.35)], end: [[0.4, "wood", 0.4, { r: 0.7 }]] };
D["ui-intro"] = { T: 2.6, h: 0.1, hit: [dr(0.1, 1, 50, 0.9), hn(0.1, 0.3, [147, 220], 0.9)], act: [dr(0.9, 0.8, 58), hn(1, 0.36, [196, 294], 1.1)], end: [[0.3, "cloth", 0.5, { r: 0.7 }], bell(1.2, 0.1, [587, 880], 0.12)] };
D["ui-enter"] = { T: 1.2, h: 0.2, in: [[0, "~page", 0.7, { l: 0.3 }]], hit: [[0.2, "cloth", 0.6, { r: 1 }], dr(0.2, 0.7, 60)] };
D["ui-pick"] = { T: 0.5, h: 0.03, soft: 1400, hit: [[0.03, "lute", 0.24, { n: [587, 880], l: 0.35 }], [0.03, "tap", 0.3, { r: 1.3 }]] };
D["ui-error"] = { T: 0.4, h: 0.02, hit: [[0.02, "knock", 0.5, { r: 0.66 }], [0.12, "knock", 0.4, { r: 0.58 }]] };

/* the materials: c = a press, t = a tab, o = something opens, x = it closes (same parts, the other way round and softer) */
var c1 = function (n, v, q) { return [0.02, n, v, q || {}]; }, at = function (t, n, v, q) { return [t, n, v, q || {}]; };
var MA = {
  neutral: { c: [c1("wood", 0.5, { r: 1.2 }), c1("tap", 0.5)], t: [c1("wood", 0.4, { r: 1.5 })], o: [at(0.02, "creak", 0.3, { r: 1.3, l: 0.25 }), at(0.2, "wood", 0.5, { r: 0.9 })], x: [at(0.02, "creak", 0.2, { r: 1.5, l: 0.12 }), at(0.12, "wood", 0.6, { r: 0.8 })] },
  corrupt: { c: [c1("slime", 0.4, { r: 1.2, l: 0.14 }), c1("tap", 0.4, { r: 0.6 })], t: [c1("squelch", 0.3, { r: 1.3, l: 0.14 })], o: [at(0.02, "breath", 0.5, { r: 0.6, l: 0.4 }), at(0.18, "slime", 0.4, { r: 0.8 })], x: [at(0.02, "slime", 0.4, { r: 0.7, l: 0.25 }), at(0.16, "thump", 0.5, { r: 0.8 })] },
  arcana: { c: [c1("tap", 0.5, { r: 1.1 }), c1("quill", 0.3, { l: 0.12 })], t: [c1("page", 0.4, { r: 1.3, l: 0.2 })], o: [at(0.02, "~page", 0.5, { l: 0.3 }), at(0.16, "bell", 0.1, { n: [880, 1175], sp: 0.05, l: 0.4 })], x: [at(0.02, "page", 0.4), at(0.14, "thump", 0.5, { r: 1.2 }), at(0.14, "clap", 0.24, { r: 0.7 })] },
  oath: { c: [c1("gold", 0.3, { r: 1.1, l: 0.2 }), c1("tap", 0.4)], t: [c1("bell", 0.1, { n: [1175], l: 0.3 }), c1("tap", 0.3)], o: [at(0.02, "bell", 0.12, { n: [587, 740, 880], sp: 0.05, l: 0.5 }), at(0.02, "choir", 0.1, { l: 0.4, n: [294, 440] })], x: [at(0.02, "metal", 0.3, { r: 1.3, l: 0.2 }), at(0.08, "gold", 0.24, { r: 0.8, l: 0.2 })] },
  pact: { c: [c1("pop", 0.34, { r: 1.4 }), c1("bell", 0.06, { n: [1661], l: 0.25 })], t: [c1("paper", 0.34, { r: 1.3, l: 0.2 })], o: [at(0.02, "paper", 0.4), at(0.1, "bell", 0.1, { n: [1109, 1397, 1661], sp: 0.05, l: 0.4 })], x: [at(0.02, "paper", 0.34, { r: 0.9, l: 0.25 }), at(0.14, "bell", 0.06, { n: [1397, 1109], sp: 0.05, l: 0.3 })] },
  chord: { c: [c1("lute", 0.26, { n: 440, l: 0.25 }), c1("tap", 0.3)], t: [c1("lute", 0.24, { n: 587, l: 0.25 })], o: [at(0.02, "lute", 0.3, { n: [294, 440, 587], l: 0.6 }), at(0.02, "page", 0.24)], x: [at(0.02, "lute", 0.26, { n: [587, 440], l: 0.35, sp: 0.06 })] },
  eclipse: { c: [c1("tap", 0.5, { r: 1.2 }), c1("bell", 0.07, { n: [880], l: 0.3 })], t: [c1("flick", 0.5, { r: 0.9 })], o: [at(0.02, "cloth", 0.4, { r: 1.2, l: 0.3 }), at(0.14, "gong2", 0.16, { r: 1.6, l: 0.4 })], x: [at(0.02, "cloth", 0.4, { r: 1, l: 0.25 }), at(0.14, "tap", 0.5)] },
  greed: { c: [c1("wood", 0.4, { r: 1.1 }), c1("gold", 0.2, { l: 0.18 })], t: [c1("gold", 0.26, { r: 1.05, l: 0.2 }), c1("tap", 0.3)], o: [at(0.02, "wood", 0.4, { r: 0.9 }), at(0.1, "gold", 0.3, { l: 0.25 }), at(0.17, "gold", 0.24, { r: 1, l: 0.25 })], x: [at(0.02, "wood", 0.5, { r: 0.8 }), at(0.08, "latch", 0.3, { r: 1.2 })] },
  sleet: { c: [c1("drop", 0.4, {}), c1("slab", 0.24, { r: 1.5 })], t: [c1("plip", 0.5, { r: 0.9 })], o: [at(0.02, "~bubbles", 0.4, { l: 0.3, r: 1 }), at(0.14, "slab", 0.3, { r: 1.1 })], x: [at(0.02, "slab", 0.4, { r: 1.2 }), at(0.06, "drop", 0.3, {})] },
  stone: { c: [c1("slab", 0.4, { r: 1.5 }), c1("tap", 0.5, { r: 0.8 })], t: [c1("tap", 0.6, { r: 0.8 }), c1("pebbles", 0.16, { l: 0.15 })], o: [at(0.02, "~grind", 0.24, { l: 0.2, r: 1.2 }), at(0.2, "slab", 0.4, { r: 1.1 })], x: [at(0.02, "~grind", 0.18, { l: 0.1, r: 1.3 }), at(0.12, "slab", 0.5, { r: 0.95 })] },
  smoke: { c: [c1("puff", 0.34, { z: 0.3 }), c1("tap", 0.4)], t: [c1("breath", 0.3, { r: 1.4, l: 0.18 })], o: [at(0.02, "puff", 0.5, { z: 0.6 }), at(0.05, "~whisper", 0.14, { l: 0.3 })], x: [at(0.02, "breath", 0.4, { r: 1.1, l: 0.28 })] },
  spark: { c: [c1("crack", 0.2, { r: 1.7, l: 0.12 }), c1("tap", 0.5)], t: [c1("spk", 0.2, { l: 0.14 })], o: [at(0.02, "flame", 0.34, { r: 1.5, l: 0.4 })], x: [at(0.02, "flame", 0.24, { r: 1.2, l: 0.2 }), at(0.08, "steam", 0.06, { l: 0.2 })] },
  nature: { c: [c1("wood", 0.36, { r: 1.4 }), c1("leaf", 0.3, {})], t: [c1("leaf", 0.5, { r: 1.1 })], o: [at(0.02, "leaves", 0.34, { l: 0.3, r: 1.2 }), at(0.08, "creak", 0.2, { r: 1.5, l: 0.2 })], x: [at(0.02, "leaves", 0.3, { l: 0.22 }), at(0.12, "wood", 0.36, { r: 1.1 })] },
  beast: { c: [c1("drum", 0.5, { n: 92, l: 0.18 })], t: [c1("bones", 0.34, { r: 1.4, l: 0.16 })], o: [at(0.02, "drum", 0.5, { n: 80, l: 0.2 }), at(0.13, "drum", 0.6, { n: 66, l: 0.25 })], x: [at(0.02, "drum", 0.5, { n: 66, l: 0.2 }), at(0.1, "bones", 0.24, { r: 1.2, l: 0.2 })] },
  blood: { c: [c1("squelch", 0.4, { r: 1.2, l: 0.16 })], t: [c1("slime", 0.34, { r: 1.5, l: 0.14 }), c1("pop", 0.16, { r: 1.5 })], o: [at(0.02, "slime", 0.5, { r: 0.9, l: 0.3 }), at(0.1, "heart", 0.4, {})], x: [at(0.02, "squelch", 0.5, { r: 0.9, l: 0.24 })] },
  momentum: { c: [c1("woosh", 0.4, { l: 0.12, a: 900, b: 1800 }), c1("tap", 0.4)], t: [c1("swish", 0.3, { r: 1.5 })], o: [at(0.02, "cloth", 0.4, { r: 1.4, l: 0.25 }), at(0.02, "woosh", 0.5, { l: 0.28, a: 400, b: 1700 })], x: [at(0.02, "woosh", 0.5, { l: 0.22, a: 1600, b: 400 }), at(0.16, "cloth", 0.24, { r: 1.5, l: 0.15 })] },
  fate: { c: [c1("tick", 0.6, {}), c1("glit", 0.1, { l: 0.08 })], t: [c1("tick", 0.5, { f: 2300 })], o: [at(0.02, "glit", 0.24, { l: 0.18 }), at(0.16, "tick", 0.5, {})], x: [at(0.02, "glit", 0.2, { l: 0.1 }), at(0.1, "gong", 0.1, { rv: 1, r: 1.4, l: 0.14 })] },
  undead: { c: [c1("wood", 0.4, { r: 0.9, l: 0.16 }), c1("tap", 0.3, { r: 0.7 })], t: [c1("bones", 0.3, { r: 1.1, l: 0.15 })], o: [at(0.02, "creak", 0.4, { r: 0.9, l: 0.3 }), at(0.22, "wood", 0.3, { r: 0.8 })], x: [at(0.02, "wood", 0.5, { r: 0.7, l: 0.3 }), at(0.04, "dirt", 0.2)] },
  stars: { c: [c1("bell", 0.1, { n: [1760], l: 0.3 }), c1("tap", 0.4, { r: 1.3 })], t: [c1("bell", 0.09, { n: [1319], l: 0.3 })], o: [at(0.02, "bell", 0.1, { n: [880, 1175, 1760], sp: 0.06, l: 0.5 }), at(0.02, "beam", 0.1, { l: 0.34, n: 147, up: 1 })], x: [at(0.02, "bell", 0.09, { n: [1760, 1175], sp: 0.06, l: 0.35 })] },
  forge: { c: [c1("clunk", 0.5, { r: 1.2, l: 0.16 }), c1("ping", 0.1, { r: 1.2, l: 0.15 })], t: [c1("latch", 0.5, { r: 1.3 })], o: [at(0.02, "latch", 0.5, { r: 1 }), at(0.07, "steam", 0.09, { l: 0.26 })], x: [at(0.02, "clang", 0.24, { r: 1.2, l: 0.2 }), at(0.02, "clunk", 0.5, { r: 0.9 })] },
  illusion: { c: [c1("fiddle", 0.16, { n: 587, l: 0.08 }), c1("tap", 0.4)], t: [c1("flick", 0.5, { r: 1.1 })], o: [at(0.02, "wood", 0.34, { r: 1.2 }), at(0.08, "cloth", 0.34, { r: 1.3, l: 0.25 }), at(0.2, "bell", 0.07, { n: [1319, 1760], sp: 0.04, l: 0.3 })], x: [at(0.02, "cloth", 0.3, { r: 1.1, l: 0.2 }), at(0.12, "wood", 0.4, { r: 1 })] }
};
var NAM = { c: ["click", 0.25, 950], t: ["tab", 0.25, 1100], o: ["open", 0.5, 1500], x: ["close", 0.4, 1300] };
/* his wish: buttons are soft and dull, no metal and no ringing: what would ring becomes the same touch in wood or leather, bells an octave lower where something opens */
var DULL = { gold: ["wood", 1.2, { r: 0.85, l: 0.16 }], ping: ["thump", 0.6], clang: ["wood", 1.4, { r: 0.6 }], latch: ["clunk", 0.9, { r: 0.8 }], metal: ["wood", 1, { r: 0.8 }], bell: ["tap", 3.4, { r: 0.7 }], crack: ["thump", 1.2], spk: ["puff", 1.4, { z: 0.25 }], glit: ["tap", 2.6, { r: 0.6 }], fiddle: ["pop", 1.3, { r: 0.7 }], flick: ["cloth", 0.8, { r: 1.5, l: 0.14 }] };
function dull(L, j) { return sdFlat(L).map(function (e) { var q = DULL[e[1]]; if (e[1] === "bell" && (j === "o" || j === "x")) return [e[0], "bell", e[2], Object.assign({}, e[3], { n: e[3].n.map(function (f) { return f / 2; }) })]; return q && !((j === "o" || j === "x") && /crack|spk|glit|fiddle|flick/.test(e[1])) ? [e[0], q[0], e[2] * q[1], q[2] || {}] : e; }); }
for (k in MA) for (var j in NAM) D["ui-" + k + "-" + NAM[j][0]] = { T: NAM[j][1], h: 0.02, soft: NAM[j][2], hit: dull(MA[k][j], j) };
SDECK.units.looks = Object.keys(MA);
})();
