/* ===== Last attacks, endings: the attack itself uses the unit up (his wish: no falling over afterwards) =====
   lend(id, o) changes an entry of LAST. Two ways:
   dt: [t, v, t, v ...] = its own death (DIE) runs during the attack, v = time in DIE at the time t of the scene (mx = seconds of the soft change between both
       poses, nf: 1 = without the effects of DIE, op(t) = fades more, live: 1 = the hidden parts go on moving).
   mod(P, t, S) = changes the pose of the attack: parts fly off, burn away, melt. P.cl = points of an outline, only what lies in it is drawn (lcut).
   more(c, t, S, P) = effects on top, and the one small thing that may stay for a moment.
   rg = when the ring on the ground goes. Nothing but that thing is left about 0.3 s after the hit. */
function lend(id, o, i) { var L = i === undefined ? LAST[id] : LAST[id].vs[i]; Object.keys(o).forEach(function (k) { L[k] = o[k]; }); if (o.dt) L.fall = o.dt[0]; else { L.own = 1; if (!o.fall) L.fall = L.hit; } if (!o.end) L.end = (o.dt ? o.dt[o.dt.length - 2] : L.hit + 1) + 0.1; }
/* the figure behind a jagged line: s = what stays ("r" right of p, "u" above it, "d" below it) */
function lcut(s, p, a) {
  var P = [], i, q;
  for (i = 0; i <= 18; i++) { q = -180 + i * 20; var v = p + (i % 2 ? a : -a) * (0.5 + 0.5 * KIT.rnd(i)); P.push(s === "r" ? [v, q] : [q, v]); }
  return P.concat(s === "r" ? [[240, 180], [240, -180]] : s === "u" ? [[180, -240], [-180, -240]] : [[180, 240], [-180, 240]]);
}
/* change one part: d = {r, x, y, s, o, sx, sy}, px / py = its turning point if the pose has none */
function lpt(P, k, px, py, d) {
  var a = P.k[k] || P.k[k.split(":")[0]] || [0, px, py], n = function (i, v) { return a[i] === undefined ? v : a[i]; };
  P.k[k] = [n(0, 0) + (d.r || 0), n(1, px), n(2, py), n(3, 0) + (d.x || 0), n(4, 0) + (d.y || 0), n(5, 1) * (d.s === undefined ? 1 : d.s), n(6, 1) * (d.sx || 1), n(7, 1) * (d.o === undefined ? 1 : d.o), a[8] === undefined ? 1 : a[8]];
}
function lpo(P, ks, o) { if (o < 1) ks.forEach(function (k) { lpt(P, k, 0, 0, { o: o }); }); }
/* a part flies off: u = seconds since, vx / vy / sp = speed and spin, f = gone after f seconds, fl = how far down the ground is */
function lfl(P, k, px, py, u, vx, vy, sp, f, fl) {
  if (u <= 0) return;
  var y = vy * u + 260 * u * u, g = fl === undefined ? 0 : Math.max(0, (-vy + Math.sqrt(vy * vy + 1040 * fl)) / 520);
  if (g && u > g) { y = fl - 9 * Math.abs(Math.sin(Math.min(1, (u - g) / 0.22) * 3.14)); u = g; }
  lpt(P, k, px, py, { x: vx * u, y: y, r: sp * u, o: 1 });
}
function lgo(P, o) { P.o = (P.o === undefined ? 1 : P.o) * o; }
function lsz(P, x, y) { P.sx = (P.sx || 1) * x; P.sy = (P.sy || 1) * y; }
/* motes of light from a to b; x, y = from, tx, ty = to */
function lmotes(c, t, t0, t1, x, y, tx, ty, n, cols, r) {
  for (var i = 0; i < n; i++) { var s = t0 + ((t1 - t0) * i) / n, u = KIT.seg(t, s, s + 0.42); if (u <= 0 || u >= 1) continue; var p = KIT.arcPos(u * u, x + (KIT.rnd(i) - 0.5) * 40, y + (KIT.rnd(i + 5) - 0.5) * 50, tx, ty, 30 * (KIT.rnd(i + 9) - 0.2)); c.globalAlpha = Math.min(1, u * 5); estar(c, p[0], p[1], r || 6, cols[i % cols.length]); }
  c.globalAlpha = 1;
}
/* sparks that rise along the line where it burns away: p = height or x of the line in the figure */
function ledge(c, t, P, s, p, a, b, n, cols) {
  for (var i = 0; i < n; i++) { var u = (t * 2.2 + KIT.rnd(i)) % 1, v = a + (b - a) * KIT.rnd(i + 11), q = s === "r" ? apt(P, "", p, v) : apt(P, "", v, p); c.globalAlpha = 1 - u; eoval(c, q[0] + 8 * Math.sin(i * 2 + u * 5), q[1] - 34 * u, 4.4 - 3 * u, 4.4 - 3 * u, cols[i % cols.length]); }
  c.globalAlpha = 1;
}
/* something small that is thrown up and comes to rest: fn draws it at 0,0 */
function lrest(c, t, t0, x, y, x1, h, d, f0, f1, fn, sp) {
  var u = KIT.seg(t, t0, t0 + d), v = KIT.seg(t, t0 + d, t0 + d + 0.24), p = KIT.arcPos(u, x, y, x1, ARG, h), a = afade(t, f0, f1);
  if (t < t0 || a <= 0) return;
  c.save(); c.globalAlpha = a; c.translate(p[0], p[1] - 7 * Math.sin(v * 3.14)); c.rotate((sp === undefined ? 9 : sp) * (1 - u) + 0.25 * Math.sin(v * 9) * (1 - v)); fn(); c.restore(); c.globalAlpha = 1;
}

/* ---------- Units ---------- */
LAST.foot = {
  n: "gets up once more, levels its spear and runs at the enemy with all it has left", e: "The spear breaks, and only its helmet is left.", hit: 1.55,
  at: function (t, S) {
    var up = KIT.ez(KIT.seg(t, 0.35, 0.75)), kn = 1 - up, j = ltry(t, 0.8), l = KIT.ez(KIT.seg(t, 0.62, 0.86)), f = KIT.seg(t, 0.88, 1.55), run = f > 0 ? 1 : 0, s = Math.sin(t * 25) * run, X = (S ? S.x : ART) - ARA - 48;
    return { x: j * 1.2 - 6 * abump(t, 0.7, 0.84, 0.86, 0.94) + X * Math.pow(f, 1.6), y: 11 * kn - 5 * Math.abs(s) - 14 * Math.sin(KIT.seg(f, 0.68, 1) * 3.14), r: 15 * kn - 5 * l + 17 * f, o: afade(t, 1.57, 1.66), k: { "k-ll": [60 * kn + 42 * s, -7, 24, 0, -3 * kn], "k-lr": [-56 * kn - 42 * s, 8, 24, 2 * kn, -6 * kn], "k-helm": [-8 * kn, 0, -20], "k-shield": [-12 * l + 4 * s, -20, 11, 6 * l, -3 * l], "k-arm": [-16 * l, 15, -2], "k-spear": [80 * l - 6 * f, 28, 6, -16 * l, 2 * l + 2 * s] } };
  },
  fx: function (c, t, S) {
    var i, x = S.x - 26; for (i = 0; i < 5; i++) apuff(c, t, 0.94 + i * 0.12, ARA - 8 + 150 * Math.pow(i / 5, 1.6), ARG, 5, 18, DUST, 0.4);
    if (t > 1.2 && t < 1.55) { var p = this.at(t, S).x; c.globalAlpha = 0.6; for (i = 0; i < 3; i++) KIT.trail(c, [[ARA + p - 70, ARG - 20 - i * 24], [ARA + p - 30, ARG - 20 - i * 24]], "#fff", 4); c.globalAlpha = 1; }
    KIT.flash(c, t, 1.55, x + 10, S.y, 70, "#fff3d0", 0.26); KIT.slash(c, t, 1.52, x + 12, S.y + 6, "#fff", 0.1, 100, 0.3); KIT.spark(c, t, 1.55, x + 12, S.y + 6, 16); apuff(c, t, 1.55, x - 6, ARG - 10, 14, 50, DUST, 0.75); KIT.ring(c, t, 1.55, x, ARG, 66, "#d9cdb2", 0.5, 5); lbits(c, t, 1.55, x, S.y, 5, 74, 0.9, 11);
    /* the helmet */
    lrest(c, t, 1.57, x - 8, ARG - 56, x - 44, 58, 0.5, 2.35, 2.6, function () { lshape(c, "M-17 0C-17-22 17-22 17 0Z", "#c9ced6", 2.6); lshape(c, "M-23 0H23V4H-23Z", "#aab1bb", 2.4); }, -11);
  },
};
lend("foot", { end: 2.7 });
lend("rogue", {
  n: "rolls forward under the smoke and throws every knife it has hidden. With every throw more of it turns to smoke", e: "With the last knife it is gone.", end: 2.5,
  mod: function (P, t) { lgo(P, akf(t, [1.08, 1, 1.18, 0.74, 1.28, 0.74, 1.38, 0.42, 1.46, 0.42, 1.56, 0])); },
  more: function (c, t, S, P) { [1.1, 1.3, 1.5].forEach(function (h, i) { var q = apt(P, "", 0, 0); apuff(c, t, h, q[0] - 6, q[1] + 6, 8 + 2 * i, 30 + 8 * i, i % 2 ? "#4a4f60" : "#6d7284", 0.75); }); },
});
lend("priest", {
  n: "kneels and prays one last time, and gives all its light to the sun. It comes down on the enemy", e: "Where the Priest knelt, nobody is left.", end: 2.7,
  mod: function (P, t) { P.w = 0.85 * KIT.seg(t, 0.8, 1.4); P.y -= 16 * KIT.ez(KIT.seg(t, 1, 1.7)); lgo(P, 1 - KIT.seg(t, 1.15, 1.68)); },
  more: function (c, t, S) { var u = KIT.seg(t, 0.85, 1.25), x = ARA + 31 + (S.x - ARA - 31) * KIT.ez(u), y = ARG - 82 - 58 * Math.sin(u * 1.57); lmotes(c, t, 0.8, 1.3, ARA, ARG - 36, x, y, 20, ["#fff6d0", "#ffd24a", "#fff"], 6.5); KIT.ring(c, t, 1.5, ARA, ARG, 46, "#ffe07a", 0.5, 4); },
});
lend("storm", {
  n: "pulls itself together into one tight knot of cloud and turns into lightning, bolt by bolt", e: "With the last one it is gone.", end: 2.6,
  mod: function (P, t) { var u = KIT.seg(t, 1.3, 1.74), s = 1 - 0.86 * u; lsz(P, s, s); P.y -= 58 * (1 - s); P.w = Math.max(P.w || 0, 0.8 * u); lgo(P, afade(t, 1.66, 1.76)); },
  more: function (c, t, S) { if (t > 1.7 && t < 1.86) abolt(c, ARA, ARG - 66, S.x, S.y, Math.floor(t * 30), 6.5); KIT.flash(c, t, 1.72, ARA, ARG - 64, 54, "#bfe3ff", 0.25); },
});
lend("dragon", {
  n: "can't fly any more: it lifts its head once more and breathes out all the fire it has. The fire burns white and eats it up from tail to head", e: "Only ash is left.", end: 3,
  mod: function (P, t) { var p = ldrg(t); if (p > -78) P.cl = lcut("r", p, 5); if (t > 2.3) P.o = 0; },
  more: function (c, t, S, P) {
    var p = ldrg(t), i, a = afade(t, 2.55, 2.9);
    if (p > -74) { c.globalAlpha = a; for (i = 0; i < 7; i++) { var X = -62 + i * 15, h = KIT.seg(p, X, X + 24); if (h > 0) { eoval(c, ARA + X * ARF + 12, ARG, 15 * h + 2, 7 * h * (0.7 + 0.5 * KIT.rnd(i)) + 2, BA.o); eoval(c, ARA + X * ARF + 12, ARG, 15 * h, 7 * h * (0.7 + 0.5 * KIT.rnd(i)), i % 2 ? "#4a464c" : "#3a363c"); } } c.globalAlpha = 1; }
    if (p > -76 && t < 2.3) { ledge(c, t, P, "r", p, -46, 38, 18, ["#fff", "#ffc23a", "#ff7a1a"]); [[30, 1], [6, 0.9], [-20, 0.7]].forEach(function (q, k) { var v = apt(P, "", p + 3, q[0]); lburn(c, t + k * 0.3, v[0], v[1] + 8, q[1]); }); }
  },
});
/* how far the fire has come: x in the figure */
function ldrg(t) { return akf(t, [1.25, -80, 1.7, -30, 2.1, 12, 2.3, 46]); }

/* ---------- Elites ---------- */
lend("general", {
  n: "leaps with its own banner, rams it into the ground under the enemy and gives it its last strength", e: "The General turns into light. Only the banner still stands.", rg: 1.75, end: 2.8,
  mod: function (P, t) { var u = KIT.seg(t, 1.6, 1.92); if (u > 0) { lpt(P, "k-man", 0, 42, { o: 1 - u, y: -14 * u }); } lgo(P, afade(t, 2.4, 2.7)); },
  more: function (c, t, S, P) { var q = apt(P, "", 6, 0); KIT.flash(c, t, 1.62, q[0], q[1], 62 * S.z, "#fff3b8", 0.36); for (var i = 0; i < 18; i++) { var u = KIT.seg(t, 1.62 + i * 0.016, 2.14 + i * 0.016); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; estar(c, q[0] + (KIT.rnd(i) - 0.5) * 64, q[1] + 30 - 76 * KIT.rnd(i + 3) - 60 * u, 7 * (1 - u) + 1, i % 3 ? "#ffe9a0" : "#fff"); } } c.globalAlpha = 1; },
});
lend("raider", {
  n: "hurls its cutlass and crashes down on the enemy with horse and all", e: "When the dust is gone, only its cutlass is there.", end: 2.9,
  mod: function (P, t) { lgo(P, afade(t, 1.74, 1.84)); },
  more: function (c, t, S) {
    apuff(c, t, 1.72, S.x - 46, ARG - 20, 15, 66, DUST, 0.8); apuff(c, t, 1.74, S.x - 40, ARG - 44, 11, 54, "#c9b894", 0.7); KIT.burst(c, t, 1.72, S.x - 46, ARG - 30, ["#a4703f", "#ffd25a", "#fff"], 18, 92, 0.75, 5); lbits(c, t, 1.73, S.x - 46, ARG - 34, 5, 80, 0.9, 9);
    /* stuck in the ground */
    var a = afade(t, 2.45, 2.75), w = 0.2 * Math.sin((t - 1.62) * 34) * (1 - KIT.seg(t, 1.62, 2)); if (t >= 1.62 && a > 0) { c.save(); c.globalAlpha = a; c.translate(S.x + 62, ARG - 40 * S.z); c.rotate(1.75 + w); lcutlass(c, S.z); c.restore(); c.globalAlpha = 1; } apuff(c, t, 1.62, S.x + 62, ARG, 5, 16, DUST, 0.4);
  },
});
lend("infiltrator", { n: "falls apart into its own shadows, and they strike from five sides at once", e: "Not one of them comes back.", end: 2.5 });
lend("lich", {
  n: "breaks its own staff, and its soul leaves its body: a giant skull of green fire that bites the enemy", e: "An empty robe stays behind.", end: 2.7,
  mod: function (P, t) { var e = Math.pow(KIT.seg(t, 1.05, 1.5), 2); if (t > 0.98) lpo(P, ["k-skull"], 0); lpo(P, ["k-halo"], afade(t, 1, 1.25)); P.r *= 1 - e; P.y *= 1 - e; lsz(P, 1 + 0.22 * e, 1 - 0.84 * e); lgo(P, afade(t, 2.15, 2.5)); },
  more: function (c, t) { cdust(c, t, 1.46, ARA, ARG, 9, 40, 0.5); },
});
lend("archmage", {
  n: "pours itself into all four schools at once, and where the four rays meet they turn white", e: "When they go out, nothing of it is left.", end: 2.7,
  mod: function (P, t) { var p = akf(t, [1.2, 52, 2.05, -76]); if (p < 50) P.cl = lcut("u", p, 4); if (t > 2.05) P.o = 0; },
  more: function (c, t, S, P) { var p = akf(t, [1.2, 52, 2.05, -76]); if (p < 50 && t < 2.05) ledge(c, t, P, "u", p, -34, 34, 22, ACOL.map(function (a) { return a[0]; }).concat("#fff")); var q = apt(P, "", 0, -60); KIT.flash(c, t, 2.04, q[0], q[1], 44, "#fff", 0.3); },
});
lend("hydra", {
  n: "drags itself up, and its three heads bite one after another. Every head bursts in its own bite", e: "What is left of it sinks into its swamp.", end: 2.8,
  mod: function (P, t) { lpo(P, ["k-h1"], afade(t, 1.24, 1.33)); lpo(P, ["k-h2"], afade(t, 1.46, 1.55)); lpo(P, ["k-h0"], afade(t, 1.68, 1.77)); var e = KIT.seg(t, 1.74, 2.14); e *= e; lsz(P, 1 + 0.18 * e, 1 - 0.9 * e); P.r *= 1 - e; lgo(P, afade(t, 2.05, 2.2)); },
  more: function (c, t, S, P) {
    [[1.24, 1, 0], [1.46, 2, 16], [1.68, 0, -12]].forEach(function (h) { var C = HBR[h[1]], x = S.x - 30, y = S.y + h[2]; KIT.flash(c, t, h[0], x, y, h[1] ? 62 : 90, C[1], 0.3); KIT.burst(c, t, h[0], x, y, C, h[1] ? 18 : 30, h[1] ? 84 : 112, 0.7, 6); KIT.ring(c, t, h[0], x, y, h[1] ? 50 : 76, C[0], 0.4, 5); });
    var q = ARA + (P.x || 0), a = abump(t, 1.72, 1.95, 2.35, 2.75); if (a > 0) { c.globalCompositeOperation = "destination-over"; c.globalAlpha = a; eoval(c, q, ARG + 1, 78 * a, 12 * a, "#3c6a3a"); eoval(c, q, ARG + 1, 74 * a, 10 * a, "#223f2c"); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; } csplashAt(c, t, 2.02, q, 60, 16, 12);
  },
});
lend("juggernaut", {
  n: "lets its boiler run over until it blows up, and the blast shoots its iron head at the enemy", e: "Nothing but splinters comes down.", rg: 1.15, end: 2.5, sm: [["k-top", -8, -14, 1, 1.1]],
  mod: function (P, t) {
    var u = t - 1.11; if (u <= 0) return;
    lfl(P, "k-top", 0, -10, u, -70, -260, -260, 1); lfl(P, "k-frame", 4, -30, u, -130, -170, -330, 1); lfl(P, "k-deck", 0, 15, u, -30, -60, 90, 1); lfl(P, "k-stakes", 0, 30, u, 40, -120, 200, 1); lfl(P, "k-arm", 4, -44, u, -100, -200, -300, 1);
    [-1.5, 0.3, 1.1].forEach(function (s, i) { lfl(P, "k-wheel" + (i ? ":" + i : ""), 0, 0, u, s * 110, -70 - 30 * i, s * 500, 1, 6); });
    lpo(P, ["k-top", "k-frame", "k-stakes", "k-arm"], afade(u, 0.3, 0.55)); lpo(P, ["k-deck"], afade(u, 0.04, 0.16)); lpo(P, ["k-wheel", "k-wheel:1", "k-wheel:2"], afade(u, 0.6, 0.9)); lpo(P, ["k-ram"], afade(t, 1.55, 1.75)); P.sx = P.sy = 1;
  },
  more: function (c, t, S) { var z = S.z, y = ARG - 40 * z; eboom(c, t, 1.1, ARA, y, 84 * z); KIT.ring(c, t, 1.1, ARA, ARG, 100, "#ffd27a", 0.5, 7); lbits(c, t, 1.11, ARA, y, 12, 108, 1, 12); apuff(c, t, 1.2, ARA, y, 13, 60, "#5a5058", 1); ecrack(c, t, 1.1, ARA, 66); },
}, 0);

/* ---------- Dungeon guardians and spirits ---------- */
lend("gskel", { n: "takes off its own skull and throws it, and the skull bites", e: "Without its head the rest falls apart at once.", dt: [1.08, 0, 2.2, 1.2], live: 1, gone: [0.5, 0.68], end: 2.3 });
lend("ggolem", {
  n: "pulls in its arms and legs, rolls into the enemy like a boulder and breaks apart on it", end: 2.6,
  mod: function (P, t) { lgo(P, t < 1.5 ? 1 : 0); },
  more: function (c, t, S) { var z = S.z, x = S.x - 40; KIT.flash(c, t, 1.5, x, ARG - 40 * z, 80 * z, "#fff", 0.2); ebits(c, t, 1.5, x, ARG - 42 * z, 15, 104 * z, 1, function (i) { lrock(c, (7 + (i % 4) * 3) * z, 0); }); cdust(c, t, 1.5, x, ARG - 14, 14, 64 * z, 0.75); },
});
lend("gspider", {
  n: "splits open at the back, and dozens of young spiders come out and run over the enemy", e: "Nothing but an empty skin is left of it.", end: 2.6,
  mod: function (P, t) { var e = KIT.ez(KIT.seg(t, 1, 1.5)); P.r *= 1 - e; P.y *= 1 - e; lsz(P, 1 + 0.1 * e, 1 - 0.76 * e); lgo(P, afade(t, 1.95, 2.25)); },
  more: function () {},
});
lend("gghost", {
  n: "throws its chains round the enemy and puts itself into them, until they are all that is left of it", e: "They tear, and everything is gone.", end: 2.5,
  mod: function (P, t) { lgo(P, 1 - KIT.seg(t, 1.2, 1.64)); },
  more: function (c, t, S) { lmotes(c, t, 1.1, 1.36, ARA + 10, ARG - 50, S.x - 20, S.y, 14, S.col.concat("#fff"), 6); },
});
lend("gmimic", {
  n: "shoots out its tongue, pulls the enemy into its mouth and bites so hard that its own box breaks", e: "Only its coins are left.", rg: 1.75, end: 2.9,
  mod: function (P, t) { var u = t - 1.73; if (u <= 0) return; lfl(P, "k-lid", -2, -12, u, -60, -230, -420, 1); lfl(P, "k-box", 0, 26, u, 10, -40, 60, 1); lpo(P, ["k-lid"], afade(u, 0.35, 0.6)); lpo(P, ["k-box"], afade(u, 0.02, 0.12)); lpo(P, ["k-gap", "k-e", "k-ton", "k-tdn", "k-thr"], afade(u, 0, 0.06)); },
  more: function (c, t, S) { var z = S.z; KIT.flash(c, t, 1.73, ARA, ARG - 30 * z, 70 * z, "#fff3d0", 0.26); lbits(c, t, 1.73, ARA, ARG - 26 * z, 12, 92 * z, 1, 11); cdust(c, t, 1.74, ARA, ARG, 10, 50 * z, 0.6); for (var i = 0; i < 7; i++) lrest(c, t, 1.74, ARA, ARG - 30 * z, ARA + (i - 3) * 15, 40 + 16 * (i % 3), 0.42 + 0.03 * i, 2.5, 2.8, function () { gcoin(c, 0, i); }, 7); },
});
lend("ggoblin", {
  n: "whirls its whole sack round its head, lets it go and forgets to let go of it", e: "All that comes down again are its rocks.", end: 2.7,
  mod: function (P, t, S) { var f = KIT.seg(t, 1.2, 1.5); if (!f) return; lpo(P, ["k-sack"], 0); var p = lgob(f, S, 0.1); P.x = p[0] - ARA; P.y = p[1] - ARG + 34 * S.z; P.r = 66 * Math.min(1, f * 3) + 30 * f; P.k["k-ar"] = [-10, 11, -4, 6, -4, 1.3]; P.k["k-al"] = [-150, -10, -3]; P.k["k-ll"] = [26 + 20 * Math.sin(t * 40), -7, 20]; P.k["k-lr"] = [-10 + 20 * Math.sin(t * 40 + 2), 8, 20]; P.k["k-jaw"] = [0, 0, 0, 0, 5]; lgo(P, t < 1.5 ? 1 : 0); },
  more: function (c, t, S) { var f = KIT.seg(t, 1.2, 1.5), z = S.z; if (f > 0 && f < 1) { var p = lgob(f, S, 0); c.save(); c.translate(p[0] + 30 * z, p[1]); c.rotate(-1.2 + f); c.scale(z * 1.2, z * 1.2); lshape(c, "M-7-16C-24-4-26 18 0 20C26 18 24-4 7-16L11-24H-11Z", "#8a6238", 2.8); lshape(c, "M-9-17H9V-12H-9Z", "#edbf45", 1.8); c.restore(); } cdust(c, t, 1.5, S.x - 14, ARG - 20, 13, 60 * z, 0.7); },
});
/* the way of the sack and of the Goblin behind it */
function lgob(f, S, d) { var v = Math.max(0, f - d); return KIT.arcPos(v, ARA + 10, ARG - 96 * S.z, S.x - 20, S.y, 22); }
lend("gwolf", { n: "runs so fast that it is only a grey streak, and tears past the enemy three times", e: "The third time it doesn't come back.", end: 2.4, mod: function (P, t) { if (t > 1.7) P.o = 0; } });
lend("gsentry", {
  n: "fires off both its fists, and the second shot tears it apart", e: "Its head lies there, and its eye goes out.", rg: 1.35, end: 2.8,
  mod: function (P, t) { var u = t - 1.31; if (u <= 0) return; lfl(P, "k-head", 1, -44, u, -46, -190, -250, 1, 66); lfl(P, "k-ll", -14, 30, u, -110, -90, -300, 1, 4); lfl(P, "k-lr", 14, 30, u, 60, -110, 320, 1, 4); lfl(P, "k-cape", 0, 0, u, -80, -60, -90, 1); lpo(P, ["k-body"], afade(u, 0.03, 0.12)); lpo(P, ["k-cape"], afade(u, 0.1, 0.35)); lpo(P, ["k-ll", "k-lr"], afade(u, 0.5, 0.8)); lpo(P, ["k-eye"], u > 0.95 ? 0 : u > 0.6 ? (Math.sin(u * 50) > 0 ? 1 : 0.15) : 1); lpo(P, ["k-head"], afade(t, 2.4, 2.7)); lpo(P, ["k-al", "k-ar"], afade(t, 1.75, 2)); },
  more: function (c, t, S) { var z = S.z, y = ARG - 42 * z; eboom(c, t, 1.3, ARA, y, 62 * z); KIT.ring(c, t, 1.3, ARA, ARG, 76 * z, S.col[1], 0.5, 5); ebits(c, t, 1.31, ARA, y, 12, 92 * z, 0.95, function (i) { lrock(c, (4 + (i % 3) * 2) * z, 0); }); },
});
lend("swolf", {
  n: "howls, and its light runs off as a pack of three wolf spirits that hunts the enemy down", e: "Nobody is left where it stood.", end: 2.4,
  mod: function (P, t) { P.y -= 8 * KIT.seg(t, 0.85, 1.2); lgo(P, 1 - KIT.seg(t, 0.82, 1.18)); },
  more: function (c, t, S) { smote(c, t, 0.84, ARA, ARG - 40 * S.z, 14, 54 * S.z, 0.7, 60); },
});
lend("sbear", {
  n: "stamps on the ground and turns into one giant paw of light that comes down on the enemy", end: 2.5,
  mod: function (P, t) { var u = KIT.seg(t, 1.05, 1.28); P.y -= 60 * u * u; lgo(P, 1 - u); },
  more: function (c, t, S) { smote(c, t, 1.06, ARA + 14, ARG - 40 * S.z, 13, 52 * S.z, 0.6, 66); var u = KIT.seg(t, 1.06, 1.24); if (u > 0 && u < 1) spaint(c, [0.3, 0.2, 0.1, 0].map(function (d) { var v = Math.max(0, u - d); return KIT.arcPos(v, ARA + 10, ARG - 50, S.x, -6, 40); }), 11, 1); },
});
lend("sjaguar", { n: "turns into one burning line of war paint that runs back and forth through the enemy until it has burned out", end: 2.4, mod: function (P, t) { if (t > 1.4) P.o = 0; } });
lend("seagle", {
  n: "beats its wings three times and sends all its feathers at the enemy like arrows, until none is left", e: "Only one more feather floats down.", end: 2.9,
  mod: function (P, t) { var a = akf(t, [0.9, 1, 1, 0.72, 1.1, 0.72, 1.2, 0.36, 1.3, 0.36, 1.42, 0]); lpo(P, ["k-w1", "k-w2", "k-tail"], a); lgo(P, afade(t, 1.3, 1.5)); },
  more: function (c, t, S) { var u = KIT.seg(t, 1.45, 2.5), a = afade(t, 2.55, 2.8); if (u > 0 && a > 0) sfeather(c, ARA + 24 * Math.sin(u * 9) * (1 - u * 0.5), ARG - 74 * S.z + 72 * S.z * u - 8, 1.1 * S.z, Math.sin(u * 9 + 1.5) * 0.7 * (1 - u), a * Math.min(1, u * 8), YO); smote(c, t, 1.36, ARA, ARG - 50 * S.z, 11, 42 * S.z, 0.6, 50); },
});

/* ---------- World bosses ---------- */
lend("stone", {
  n: "breaks open at the top like a volcano and throws itself at everyone, stone by stone", e: "Then there is no mountain any more.", end: 3.1,
  mod: function (P, t) { var p = lvol(t); if (p > -66) P.cl = lcut("d", p, 7); if (t > 2.24) P.o = 0; },
  more: function (c, t, S, P) {
    var z = S.z, i, p = lvol(t), a = afade(t, 2.65, 3);
    if (p > -62 && t < 2.24) for (i = 0; i < 9; i++) { var u = (t * 2.3 + KIT.rnd(i)) % 1, q = apt(P, "", (KIT.rnd(i + 5) - 0.5) * 96, p), s = (KIT.rnd(i + 2) - 0.5) * 2; c.save(); c.globalAlpha = 1 - u * u; c.translate(q[0] + s * 70 * u, q[1] - 70 * u + 110 * u * u); c.rotate(u * 7 * s); lrock(c, (5 + 5 * KIT.rnd(i + 1)) * z, i % 3 === 0); c.restore(); } c.globalAlpha = 1;
    if (p > 20 && a > 0) { c.globalAlpha = a * KIT.seg(p, 20, 44); for (i = 0; i < 6; i++) { c.save(); c.translate(ARA + (i - 2.5) * 20 * z, ARG - 3); lrock(c, (7 + 4 * KIT.rnd(i)) * z, i % 2 ? 1 : 0); c.restore(); } c.globalAlpha = 1; } cdust(c, t, 2.08, ARA, ARG, 13, 74 * z, 0.75);
  },
});
/* the edge of the crater: height in the figure */
function lvol(t) { return akf(t, [1.34, -66, 1.5, -44, 1.95, 12, 2.2, 48]); }
lend("sleet", { n: "sings one last note, and every voice leaves it with the note. They open a whirlpool under everyone and throw them up in a pillar of black water", e: "The body without voices melts.", dt: [1.4, 0.12, 2.05, 1.5, 2.5, 2.05, 2.85, 2.5] });
lend("smoke", {
  n: "puts out the light and turns into the dark itself. Only eyes can be seen in it, and then the knives come from everywhere", e: "When it gets light again, only its scarf is there.", end: 3.1,
  mod: function (P, t) { if (t > 1.3) P.o = 0; },
  more: function (c, t, S) { var u = KIT.seg(t, 2.14, 2.66), a = afade(t, 2.75, 3.05) * KIT.seg(t, 2.14, 2.24), z = S.z, i, L = []; if (a <= 0) return; var w = 7.5 * z; for (i = 0; i <= 12; i++) L.push([ARA + (-30 + i * 6) * z * (0.8 + 0.2 * u), ARG - 6 - 74 * z * (1 - u * u) + Math.sin(i * 0.62 + t * 9 * (1 - u)) * (11 * (1 - u) + 1.6) * z]); c.beginPath(); L.forEach(function (q, i) { c[i ? "lineTo" : "moveTo"](q[0], q[1] - w * (0.7 + 0.03 * i)); }); var q = L[12]; c.lineTo(q[0] - 9 * z, q[1]); c.lineTo(q[0] + 4 * z, q[1] + w); for (i = 12; i >= 0; i--) c.lineTo(L[i][0], L[i][1] + w * (0.7 + 0.03 * i)); c.closePath(); c.globalAlpha = a; c.fillStyle = "#b23a4a"; c.fill(); c.lineWidth = 2.8; c.strokeStyle = BA.o; c.stroke(); KIT.trail(c, L.slice(1, 11).map(function (q) { return [q[0], q[1] + 2 * z]; }), "#7d2433", 2.6); c.globalAlpha = 1; },
});
lend("spark", { n: "tears the burning heart out of its own chest and hurls it. Where it lands, a whirl of fire rises", e: "In the same moment the body goes up in flames.", dt: [1.45, 0.2, 2.05, 1.27, 2.7, 2.15, 3, 2.5] });
lend("nature", { n: "puts its whole life into its only seed and spits it out. It withers, and the seed grows into a giant flower that swallows the enemy", e: "A new sprout comes up where it stood.", dt: [1.42, 0.15, 2.1, 1.55, 2.7, 2.15, 3, 2.5] });
lend("arcana", { n: "is made of stars and gives them all away. They close around the enemy in three rings, pull tight and burst", e: "Its empty robe falls down.", dt: [1.25, 0.1, 2.1, 1.45, 2.6, 2, 2.95, 2.5] });
lend("forge", { n: "opens its furnace and lets everything out: a river of molten iron that covers the enemy and hardens", e: "Then both burst.", dt: [1.72, 0.3, 2.15, 1.18, 2.85, 2.05, 3.15, 2.5], sm: [["", 0, -30, 1.1, 1.9]] });
lend("illusion", { n: "performs his last trick: a magic box drops over the enemy, he steps back into his own mirror, and seven swords go through the box", e: "With the last one the mirror bursts. Only his hat is left.", dt: [1.6, 0.12, 2.1, 1.5, 2.65, 2.05, 3, 2.5] });
lend("fate", { n: "rolls its last die, and while it falls out of the sky as big as a house, the Unwritten is erased line by line", e: "Its quill writes the last word.", dt: [1.3, 0.05, 2.05, 1.42, 2.5, 1.9, 2.95, 2.5] });
lend("momentum", {
  n: "gallops in circles around the enemy, faster and faster, until it is nothing but wind. The storm tears everyone off the ground", e: "When it calms down, no horse is there.", end: 3,
  mod: function (P, t) { lgo(P, 1 - KIT.seg(t, 1.6, 1.98)); if (t > 1.98) P.o = 0; },
  more: function () {},
});
lend("blood", {
  n: "pours itself out over the ground to the last drop, and its own giant ribs rise around the enemy and snap shut like a jaw", e: "Then only a puddle is left.", end: 3.4,
  mod: function (P, t) { var e = KIT.ez(KIT.seg(t, 1.2, 1.95)); P.r *= 1 - e; lsz(P, 1 + 0.28 * e, 1 - 0.9 * e); lgo(P, afade(t, 1.9, 2.1)); },
  more: function (c, t, S) { var a = KIT.seg(t, 1.5, 1.9) * afade(t, 2.8, 3.25); if (a > 0) { c.globalCompositeOperation = "destination-over"; c.globalAlpha = a; eoval(c, ARA, ARG + 2, 76 * S.z, 11 * S.z, "#8a1226"); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; } },
});
lend("greed", {
  n: "spits out everything it ever swallowed, and gets smaller with every piece: gold, crowns, swords and chests bury the enemy", e: "In the end only its crown is left.", end: 3.4,
  mod: function (P, t, S) { var k = lfat(t), e = S.ht[S.ht.length - 1]; lsz(P, k, k); lgo(P, afade(t, e, e + 0.06)); },
  more: function (c, t, S) { var z = S.z, e = S.ht[S.ht.length - 1], y = ARG - 46 * z * lfat(e); KIT.flash(c, t, e, ARA, y, 44 * z, "#ffe79a", 0.25); KIT.burst(c, t, e, ARA, y, ["#ffd24a", "#fff"], 16, 70 * z, 0.6, 5); lrest(c, t, e, ARA, y, ARA + 16, 62, 0.5, 3.05, 3.35, function () { c.scale(1.3, 1.3); lshape(c, "M-13 0V-15L-6-8L0-18L6-8L13-15V0Z", "#ffd24a", 2.4); eoval(c, 0, -4, 2.6, 2.6, "#d8344e"); }, 7); },
});
/* how big it still is */
function lfat(t) { return 1 - 0.74 * KIT.seg(t, 1.25, 2.05); }
lend("undead", { n: "calls all who ever died for it, and an army of the dead runs the enemy down", e: "They take their king with them into the grave.", dt: [1.35, 0.15, 2.05, 1.45, 2.55, 2.1, 2.9, 2.5] });
lend("stars", {
  n: "gives up its stars, and there is nothing else in it. They join into a giant spider of light that comes down from the sky and bites", e: "Then the stars go out.", end: 3.2,
  mod: function (P, t) { var u = KIT.seg(t, 1.16, 1.6); P.w = 0.5 * u; lgo(P, 1 - u); },
  more: function () {},
});
lend("beast", { n: "bites hold of the enemy and doesn't let go: it shakes it from side to side and throws itself to the ground with it", e: "Its paw prints lead away into the wild.", dt: [2.1, 1.3, 2.3, 1.55, 2.8, 2.1, 3.15, 2.5], mx: 0.14 });
lend("chord", { n: "plays one last chord with its full power, and giant organ pipes shoot out of the ground under the enemy", e: "With the last tone the curtain falls.", dt: [1.62, 0.5, 2.1, 1.38, 2.5, 1.78, 2.95, 2.48] });
lend("eclipse", {
  n: "comes apart into sun and moon, and they crash into each other right above the enemy: day and night end at once", e: "Nothing was ever inside its robe.", end: 3,
  mod: function (P, t) { lpo(P, ["k-head", "k-ray", "k-al", "k-ar", "k-xb", "k-xf"], afade(t, 1.1, 1.3)); var e = Math.pow(KIT.seg(t, 1.25, 1.7), 2); P.y *= 1 - e; P.r *= 1 - e; lsz(P, 1 + 0.25 * e, 1 - 0.88 * e); lgo(P, afade(t, 2.15, 2.5)); },
  more: function (c, t, S) { cdust(c, t, 1.66, ARA, ARG, 9, 48 * S.z, 0.5); },
});
lend("oath", {
  n: "raises its sword one last time and turns into light. The blade grows to the sky and comes down on everyone", e: "Only the halo is left, and it goes out.", end: 3.1,
  mod: function (P, t) { var p = lsun(t); if (p < 50) P.cl = lcut("u", p, 4); P.w = 0.45 * KIT.seg(t, 1.3, 1.9); if (t > 2.12) lpo(P, ["k-halo"], 0); lgo(P, afade(t, 2.1, 2.2)); },
  more: function (c, t, S, P) {
    var z = S.z, p = lsun(t), h = KIT.seg(t, 2.12, 2.62), a = afade(t, 2.7, 3.05), i; if (p < 50 && t < 2.15) ledge(c, t, P, "u", p, -36, 36, 22, ["#fff3b8", "#ffd24a", "#fff"]);
    if (t > 2.12 && a > 0) { var y = ARG - 4 - 96 * z * (1 - h * h); c.globalAlpha = a; for (i = 0; i < 2; i++) eoval(c, ARA + 8 * (1 - h), y, 19 * z, 5.4 * z, i ? "#fff3b8" : "#e2b64a", i ? 2.6 : 6); c.globalAlpha = 1; } KIT.ring(c, t, 2.62, ARA, ARG, 44 * z, "#ffe79a", 0.4, 4);
  },
});
function lsun(t) { return akf(t, [1.25, 52, 1.95, -2, 2.1, -14]); }
lend("pact", { n: "smiles wider and wider, until the smile leaves its face, grows above the enemy and bites", e: "The rest of it scatters into butterflies.", dt: [1.35, 0.32, 2.02, 1.5, 2.6, 2.1, 3, 2.5], end: 3.5 });
lend("firstguardian", { n: "turns the lock in his own chest as far as it goes, and with it opens everything that held him together. Everything he guarded shoots up under the enemy in one pillar of gold", e: "Only his key is left standing for a moment.", dt: [1.7, 0.3, 2.1, 0.98, 2.75, 1.96, 3.15, 2.5] });

/* ---------- The Faceless One ---------- */
lend("abherald", {
  n: "swings its lantern and throws it. It breaks, and what lived in its light comes out and strikes", e: "Without it there is only water in the robe.", dt: [1.12, 0, 1.62, 0.62, 2.05, 1], nf: 1, end: 2.5,
  more: function (c, t, S) { var p = KIT.ez(KIT.seg(t, 1.25, 1.62)); c.globalCompositeOperation = "destination-over"; if (p > 0) apool(c, ARA, ARG + 1, 50 * S.z * p, afade(t, 1.95, 2.3), 1); c.globalCompositeOperation = "source-over"; csplashAt(c, t, 1.56, ARA, 46 * S.z, 16, 11); },
});
lend("abvessel", {
  n: "tears its robe open. The thing inside shoots out of its chest, bites and pulls the rest of the body along", e: "Then there is nothing but water.", end: 2.5,
  mod: function (P, t, S) { var g = KIT.ez(KIT.seg(t, 1.52, 1.84)), k = 1 - 0.72 * g; P.x += (S.x - 40 - ARA) * g; P.y -= 26 * Math.sin(g * 3.14) + 26 * g; P.r += 60 * g; lsz(P, k, k); lgo(P, afade(t, 1.78, 1.86)); },
  more: function (c, t, S) { var x = S.x - 22; KIT.flash(c, t, 1.84, x, S.y, 74, "#8ff0d0", 0.3); KIT.burst(c, t, 1.84, x, S.y, SEA, 24, 92, 0.7, 6); csplashAt(c, t, 1.86, x, 62, 26, 16); },
});
lend("abmanif", {
  n: "throws its whole body into the air and bursts on the enemy, and the tentacles that were in it break out of the ground all around", end: 2.9,
  mod: function (P, t) { var e = KIT.seg(t, 1.83, 2.04); lsz(P, 1 + 0.35 * e, 1 - 0.86 * e); lgo(P, afade(t, 1.96, 2.08)); },
  more: function (c, t, S) { var x = S.x - (S.miss ? 30 : 0) - 14, a = abump(t, 1.82, 2.02, 2.3, 2.75); c.globalCompositeOperation = "destination-over"; if (a > 0) apool(c, x, ARG + 1, 92 * a, a, 1); c.globalCompositeOperation = "source-over"; KIT.burst(c, t, 1.84, x, ARG - 30, SLIME, 26, 120, 0.8, 6.4); csplashAt(c, t, 1.84, x, 90, 30, 18); },
});
lend("faceless", { n: "leaves its body. Its eye opens in the sky, as wide as the sky, and whatever it looks at is pressed into the ground", e: "The robe was empty long before.", dt: [1.12, 0.1, 1.85, 1.42, 2.1, 2, 2.4, 2.02], nf: 1, op: function (t) { return afade(t, 2.15, 2.5); }, end: 3.1 });
