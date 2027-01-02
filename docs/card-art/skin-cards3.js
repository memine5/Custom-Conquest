/* ===== The cards of the decks, part 3: Fate, Plague, Nebula, Forge, Illusion and Treasure ===== */
(function () {
var S = KIT.seg, up = fseg, rnd = KIT.rnd, L = {};

/* ---------- Fate: a broken picture ---------- */
L.fate = { f: "Orbitron", fw: "800", fs: 14, n: "#241a3e", p: "#8d7fae", t: "#2a2144", bt: "#ffffff", pad: [18, 15, 18, 14], w: "A picture with an error in it: its strips don't line up, with pink and blue edges. Point at it: the strips jump and the die shows another number. The words never move.",
  bg: function (c, w, h, a, t) {
    var q = Math.floor(t * 9), n = 9, H = h / n, i, y = 0, R = [], sc = 0; for (i = 0; i < n; i++) sc += 0.6 + 0.8 * rnd(i + 3); sc = n / sc; for (i = 0; i < n; i++) { var hh = H * (0.6 + 0.8 * rnd(i + 3)) * sc; var j = a > 0 && rnd(q * 7 + i) > 0.5 ? (rnd(q * 3 + i * 5) - 0.5) * 24 * a : 0; R.push([y, hh, (rnd(i + 11) - 0.5) * 9 + j]); y += hh; }
    [["#ff3f9a", -3.4], ["#3fe0ff", 3.4]].forEach(function (k) { R.forEach(function (r) { c.fillStyle = k[0]; c.fillRect(2 + r[2] + k[1] * (1 + a), r[0], w - 4, r[1] + 0.4); }); }); R.forEach(function (r) { c.fillStyle = BA.o; c.fillRect(r[2] - 0.4, r[0] - (r[0] ? 0 : 2.6), w + 0.8, r[1] + (r[0] + r[1] >= h - 0.5 ? 2.6 : 0.6)); });
    R.forEach(function (r, i) { c.save(); c.beginPath(); c.rect(r[2] + 3.6, r[0] + (i ? 0 : 1.6), w - 7.2, r[1] + (i === n - 1 ? -1.6 : 0.6)); c.clip(); c.fillStyle = skgrad(c, h, ["#fbf8ff", "#e8e1f6", "#d6cbea"]); c.fillRect(-20, 0, w + 40, h); c.translate(r[2] * 1.4, 0); c.lineWidth = 6; c.strokeStyle = "rgba(150,130,200,.2)"; c.beginPath(); c.arc(w * 0.62, h * 0.55, w * 0.32, 0, 6.283); c.stroke(); skline(c, [[w * 0.62, h * 0.55], [w * 0.62, h * 0.42]], "rgba(150,130,200,.24)", 6); skline(c, [[w * 0.62, h * 0.55], [w * 0.78, h * 0.6]], "rgba(150,130,200,.24)", 6); c.lineWidth = 3; c.strokeStyle = "#a99bd0"; c.strokeRect(8, 8, w - 16, h - 16); c.restore(); if (i && rnd(i + 30) > 0.45) { c.fillStyle = i % 2 ? "#ff3f9a" : "#3fe0ff"; c.fillRect(i % 2 ? r[2] + 3.6 : w * 0.72 + r[2], r[0] - 1, w * 0.26 - 4, 2); } });
    c.fillStyle = "rgba(248,244,255,.62)"; c.fillRect(13, 14, w - 26, h - 50);
  },
  bn: function (c, x, y, w, h, i) { c.fillStyle = "#ff3f9a"; c.fillRect(x - 2, y, w, h); c.fillStyle = "#3fe0ff"; c.fillRect(x + 2, y, w, h); c.fillStyle = "#2b2148"; c.fillRect(x, y, w, h); },
  top: function (c, w, h, a, t) { var q = a > 0 ? Math.floor(t * 5) : 0, N = [6, 1, 4, 2, 3, 5].map(function (n, i) { return ((n + q * 2) % 6) + 1; }), u = a > 0 ? (t * 5) % 1 : 0, x = w - 7, y = 6; if (a > 0 && !SKQ) { c.save(); c.globalAlpha *= 0.6 * a; ftdie(c, x - 3.6, y, 10, 0.6, 0.5, N, FT.p, FT.p); ftdie(c, x + 3.6, y, 10, 0.6, 0.5, N, FT.b, FT.b); c.restore(); } ftdie(c, x, y - 5 * Math.sin(u * 3.14) * a, 10.5, 0.6 + a * u * 1.57, 0.5, N, "#f2b63e"); c.textAlign = "left"; },
};

/* ---------- Plague: mouldy and rotten ---------- */
function mould(c, x, y, r, k) { [["#14140d", 2.4], ["#4b5a2c", 0]].forEach(function (q) { for (var i = 0; i < 6; i++) { var b = i * 1.05 + k; eoval(c, x + Math.cos(b) * r * 0.62, y + Math.sin(b) * r * 0.5, r * (0.46 + 0.16 * rnd(i + k)) + q[1], r * (0.42 + 0.12 * rnd(i + k)) + q[1], q[0]); } eoval(c, x, y, r * 0.8 + q[1], r * 0.66 + q[1], q[0]); }); eoval(c, x - r * 0.2, y - r * 0.2, r * 0.56, r * 0.42, "#7f9a48"); eoval(c, x + r * 0.42, y + r * 0.16, r * 0.24, r * 0.2, "#a9c46a"); eoval(c, x - r * 0.5, y + r * 0.3, r * 0.18, r * 0.16, "#a9c46a"); }
L.undead = { f: "'Jolly Lodger'", fs: 23, fw: "400", n: "#26351c", p: "#6e6a3c", t: "#2b2a18", bt: "#e4efc0", pad: [18, 15, 18, 15], w: "Paper that has gone off: stained, soft, with black rot at the edge and mould on it. There is a skull in the stains. Point at it: sick mist creeps out, bubbles burst and a fly walks over it.",
  bg: function (c, w, h, a, t) {
    var P = skrim(w, h, 11, 3, 88, { cut: 6, side: [0.7, 1, 1, 1] }).map(function (p) { return [p[0], p[1] + (p[1] > h / 2 ? 5 * Math.sin((p[0] / w) * 3.14) : 1.5 * Math.sin((p[0] / w) * 3.14))]; }); skfill(c, P, 1, skgrad(c, h, ["#d8d2a0", "#c2bb80", "#a09a5c"]), 3.4); c.save(); skpath(c, P, 1); c.clip(); P.forEach(function (p, i) { sksoft(c, p[0], p[1], 15 + 9 * rnd(i + 4), "30,28,14", 0.85); }); P.forEach(function (p, i) { if (i % 2) eoval(c, p[0], p[1], 5 + 4 * rnd(i), 4 + 4 * rnd(i + 9), "#1b1a0f"); });
    c.save(); c.globalAlpha = 0.2 + 0.12 * a; c.translate(w * 0.5, h * 0.58); var z = Math.min(w / 134, h / 182) * 1.3; c.scale(z, z); c.fillStyle = "#4e4a1e"; c.beginPath(); c.ellipse(0, -8, 32, 30, 0, 0, 6.283); c.rect(-17, 12, 34, 24); c.ellipse(-12, -6, 9, 11, 0.3, 0, 6.283); c.ellipse(12, -6, 9, 11, -0.3, 0, 6.283); c.moveTo(0, 5); c.lineTo(-5, 14); c.lineTo(5, 14); c.closePath(); [-9, 0, 9].forEach(function (x) { c.rect(x - 1.2, 24, 2.4, 12); }); c.fill("evenodd"); c.restore(); [[0.8, 0.3, 11], [0.16, 0.5, 9]].forEach(function (q) { c.beginPath(); c.arc(q[0] * w, q[1] * h, q[2], 0, 6.283); c.lineWidth = 2.4; c.strokeStyle = "rgba(94,84,34,.36)"; c.stroke(); }); c.restore();
  },
  bn: function (c, x, y, w, h, i) { skfill(c, skrim(w, h, 9, 1.4, 90 + i * 3, { cut: 5 }).map(function (p) { return [p[0] + x, p[1] + y]; }), 1, "#46552a", 2.4, "#14140d"); skline(c, [[x + 7, y + 4], [x + w * 0.6, y + 3.6]], "#7f9a48", 1.8); },
  top: function (c, w, h, a, t) {
    mould(c, 1, 5, 10, 1); mould(c, w - 5, h * 0.44, 9, 3); mould(c, w - 8, h - 1, 12, 5); if (a <= 0) return; [[8, h * 0.62], [w - 3, h * 0.7], [w * 0.36, h + 3], [3, h * 0.34]].forEach(function (p, i) { c.save(); c.globalAlpha *= a; pgbub(c, t * 1.3, p[0], p[1], 6.5, i); c.restore(); });
    var Q = [], i; for (i = 0; i < 9; i++) Q.push([w * (i / 8) + 4 * Math.sin(t * 1.6 + i), h + 7 + 3 * Math.cos(t * 1.9 + i * 2), (7 + 4 * rnd(i + 2)) * a]); pgmist(c, Q, 0.85 * a, null, 1); var u = (t * 0.24) % 1, x = w * (0.9 - 0.75 * u), y = 27 + 7 * Math.sin(u * 14), f = Math.floor(t * 24) % 2; c.save(); c.globalAlpha *= a; [-1, 1].forEach(function (s) { c.beginPath(); c.ellipse(x + 3, y + s * 2.6 - 1, 5, 2.4, s * 0.4, 0, 6.283); c.fillStyle = "rgba(230,240,214,.9)"; c.fill(); [-2, 0.6, 3].forEach(function (d, i) { skline(c, [[x + d, y], [x + d - 1.6 + ((i + f) % 2 ? 1.4 : -0.6), y + s * 5]], "#14140d", 1.1); }); }); eoval(c, x, y, 5, 3.2, "#14140d"); eoval(c, x - 4.6, y, 2.2, 2.2, "#7a2420"); c.restore();
  },
};

/* ---------- Nebula: a window into the night ---------- */
L.stars = { f: "Philosopher", fw: "700", fs: 16.5, n: "#ffeeb0", sh: "#0b0726", p: "#b6a6ee", t: "#eef0ff", bt: "#ffeeb0", pad: [17, 16, 17, 15], w: "A piece cut out of the night sky, held by a frame of stars and the threads between them. Point at it: the stars twinkle, the clouds drift and a shooting star flies past.",
  bg: function (c, w, h, a, t) {
    var P = skrim(w, h, 60, 0, 1, { cut: 9, even: 1 }), i; skfill(c, P, 0, skgrad(c, h, ["#1b1450", "#130d3a", "#0c0828"]), 3.4); c.save(); skpath(c, P, 0); c.clip(); var d = a * t; [[0.8, 0.2, 0.5, "183,107,232"], [0.16, 0.86, 0.56, "90,120,255"], [0.92, 0.74, 0.46, "255,120,200"], [0.2, 0.36, 0.36, "120,80,220"]].forEach(function (q, i) { sksoft(c, q[0] * w + 9 * Math.sin(d * 0.9 + i * 2), q[1] * h + 7 * Math.cos(d * 0.8 + i), q[2] * w, q[3], 0.5 + 0.14 * a); });
    for (i = 0; i < 17; i++) { var k = 0.55 + 0.45 * (a > 0 ? Math.sin(t * 5 + i * 2.3) * a + (1 - a) * rnd(i) : rnd(i)); nqtw(c, rnd(i + 5) * w, rnd(i + 60) * h, 2.4 + 3.2 * rnd(i + 90) * (0.6 + 0.6 * k), i % 3 ? "#cfe0ff" : "#ffeeb0", 0.35 + 0.45 * k); } if (a > 0) { var u = (t * 0.7 + 0.72) % 1.4; if (u < 1) { var X = w * (1.1 - 1.3 * u), Y = h * (0.08 + 0.62 * u), g = c.createLinearGradient(X, Y, X + 46, Y - 30); g.addColorStop(0, "rgba(255,246,210," + a + ")"); g.addColorStop(1, "rgba(255,246,210,0)"); c.beginPath(); c.moveTo(X, Y); c.lineTo(X + 46, Y - 30); c.lineWidth = 3; c.strokeStyle = g; c.stroke(); nqtw(c, X, Y, 9, "#fff", a); } } c.restore();
  },
  bn: function (c, x, y, w, h, i) { drr(c, x, y, w, h, 10); c.fillStyle = "#33277f"; c.fill(); c.lineWidth = 1.8; c.strokeStyle = "#a99bff"; c.stroke(); nqtw(c, x + 8, y + 4, 4, "#fff", 0.9); },
  top: function (c, w, h, a, t) {
    var P = [[3, 4], [w * 0.4, -1], [w - 4, 5], [w + 1, h * 0.36], [w - 3, h * 0.68], [w - 4, h - 4], [w * 0.62, h + 1], [4, h - 5], [-1, h * 0.6], [2, h * 0.28]], big = [1.25, 0.6, 1, 0.55, 0.7, 1.25, 0.6, 1, 0.55, 0.75]; P.forEach(function (p, i) { var q = P[(i + 1) % P.length]; skline(c, [p, q], BA.o, 4.4); skline(c, [p, q], mapMix("#b9a9ff", "#ffffff", 0.7 * a), 1.9); });
    P.forEach(function (p, i) { var R = 11 * big[i] * (1 + 0.16 * a * Math.sin(t * 5 + i * 1.7)), C = ["#ffd76a", "#cfe0ff", "#ff9fdc", "#ffd76a", "#8fd0ff"][i % 5]; if (a > 0) sksoft(c, p[0], p[1], R * 2, "255,240,190", 0.6 * a); star4(c, p[0], p[1], R + 2.6, BA.o); star4(c, p[0], p[1], R, C); star4(c, p[0], p[1], R * 0.5, "#fff"); });
  },
};
function star4(c, x, y, r, col) { c.beginPath(); for (var i = 0; i < 10; i++) { var R = i % 2 ? r * 0.52 : r, b = -1.571 + (i * 3.1416) / 5; c[i ? "lineTo" : "moveTo"](x + Math.cos(b) * R, y + Math.sin(b) * R); } c.closePath(); c.lineJoin = "round"; c.fillStyle = col; c.fill(); }

/* ---------- Forge: a riveted plate ---------- */
L.forge = { f: "'Stardos Stencil'", fw: "700", fs: 17, n: "#f0cf94", sh: "#17121c", p: "#dedae4", t: "#f4f0ea", bt: "#ffe9c4", pad: [18, 17, 18, 16], w: "A plate of the same dark steel as the great press, with a dull brass edge and big rivets, and a gear that sticks out behind it. Point at it: the gear turns and the edge glows hot.",
  bg: function (c, w, h, a, t) {
    var r = a * t * 1.5; mfgear(c, w - 5, h - 6, 24, r, MF.b, 9); mfgear(c, 3, 10, 15, -r * 1.6 + 0.2, MF.l, 7); var P = [[9, 0], [w - 9, 0], [w, 9], [w, h - 9], [w - 9, h], [9, h], [0, h - 9], [0, 9]], N = function (d) { return P.map(function (p) { return [p[0] + (p[0] < w / 2 ? d : -d), p[1] + (p[1] < h / 2 ? d : -d)]; }); };
    if (a > 0) { var k = a * (0.75 + 0.25 * Math.sin(t * 6)); P.forEach(function (p, i) { sksoft(c, p[0], p[1], 30, "255,120,40", 0.5 * k); }); [[w / 2, 0], [w / 2, h], [0, h * 0.35], [w, h * 0.35], [0, h * 0.7], [w, h * 0.7]].forEach(function (p) { sksoft(c, p[0], p[1], 34, "255,120,40", 0.45 * k); }); }
    skfill(c, P, 0, mapMix(MF.b, MF.h, 0.85 * a), 3.4); skfill(c, N(2.4), 0, null, 1.7, mapMix(MF.bl, "#fff0b0", a)); skfill(c, N(6.4), 0, skgrad(c, h, ["#5b5a63", "#4a4952", "#3a3942"]), 2.6); c.save(); skpath(c, N(6.4), 0); c.clip(); sfil(c, "M0 0H" + w * 0.52 + "L" + w * 0.12 + " " + h + "H0Z", "rgba(255,255,255,.06)", 0); [[0.76, 0.34], [0.24, 0.62], [0.68, 0.66], [0.5, 0.48], [0.86, 0.52]].forEach(function (q) { eoval(c, q[0] * w, q[1] * h, 9, 7, "rgba(20,18,26,.2)"); eoval(c, q[0] * w + 1.5, q[1] * h + 1.8, 7, 5, "rgba(255,255,255,.05)"); }); c.restore();
    [[9.5, 9.5], [w - 9.5, 9.5], [9.5, h - 9.5], [w - 9.5, h - 9.5], [8, h / 2], [w - 8, h / 2]].forEach(function (p) { eoval(c, p[0], p[1], 6, 6, BA.o); eoval(c, p[0], p[1], 4, 4, mapMix(MF.b, "#ff9a4a", 0.6 * a)); eoval(c, p[0] - 1.2, p[1] - 1.3, 1.5, 1.3, "#ffe2b0"); });
  },
  bn: function (c, x, y, w, h, i, a) { drr(c, x, y, w, h, 3); c.fillStyle = i ? "#6b3a2a" : "#2a2931"; c.fill(); c.lineWidth = 2.4; c.strokeStyle = BA.o; c.stroke(); skline(c, [[x + 4, y + 3.2], [x + w - 4, y + 3.2]], i ? "#b5713c" : "#8a8893", 1.7); [x + 4.4, x + w - 4.4].forEach(function (q) { eoval(c, q, y + h / 2 + 1, 1.7, 1.7, "#e0ad5e"); }); },
};

/* ---------- Illusion: a playing card ---------- */
/* which playing card each card is: value and suit (s spades, h hearts, d diamonds, c clubs). A new Illusion card needs one here; the Trophy card is the Joker */
var PCARD = { "Pick a Card": "As", "Stunt Double": "2s", Doppelgangers: "2h", "Parlour Game": "3c", "Hall of Mirrors": "4d", "Sleight of Hand": "5s", Banish: "6c", Misdirection: "7c", Polymorph: "8d", "Mind Reader": "9h", Levitation: "10d", Masquerade: "Jh", "Encore!": "Qh", Glamor: "Qd", "Smoke and Mirrors": "Ks", "Cracked Mirror": "*j" };
var PCR = "#b3202c", PCK = "#2a1f33", PCF = {};
function pcof(n) { var q = PCARD[n] || "As"; return { v: q.slice(0, -1), s: q.slice(-1), c: /[hd]$/.test(q) ? PCR : q === "*j" ? "#7a3aa8" : PCK }; }
/* one suit, r = half its height */
function pcsuit(c, s, x, y, r, col) {
  c.save(); c.translate(x, y); c.scale(r / 10, r / 10); c.fillStyle = col; c.beginPath();
  if (s === "h") { c.moveTo(0, 10); c.bezierCurveTo(-4, 5, -10, 1, -10, -4.5); c.bezierCurveTo(-10, -11, -2, -11.5, 0, -5); c.bezierCurveTo(2, -11.5, 10, -11, 10, -4.5); c.bezierCurveTo(10, 1, 4, 5, 0, 10); }
  else if (s === "d") { c.moveTo(0, -10.5); c.quadraticCurveTo(3, -4, 8, 0); c.quadraticCurveTo(3, 4, 0, 10.5); c.quadraticCurveTo(-3, 4, -8, 0); c.quadraticCurveTo(-3, -4, 0, -10.5); }
  else if (s === "s") { c.moveTo(0, -10.5); c.bezierCurveTo(3, -5, 10, -2, 10, 3); c.bezierCurveTo(10, 8, 3.5, 8.4, 1.4, 4.4); c.quadraticCurveTo(1.6, 8, 4.4, 10); c.lineTo(-4.4, 10); c.quadraticCurveTo(-1.6, 8, -1.4, 4.4); c.bezierCurveTo(-3.5, 8.4, -10, 8, -10, 3); c.bezierCurveTo(-10, -2, -3, -5, 0, -10.5); }
  else if (s === "c") { [[0, -5.4], [-5.2, 2.2], [5.2, 2.2]].forEach(function (p) { c.moveTo(p[0] + 4.9, p[1]); c.arc(p[0], p[1], 4.9, 0, 6.3); }); c.moveTo(-1.6, -2); c.lineTo(1.6, -2); c.quadraticCurveTo(1.6, 7.6, 4.4, 10); c.lineTo(-4.4, 10); c.quadraticCurveTo(-1.6, 7.6, -1.6, -2); }
  else { c.moveTo(-6, 7); c.quadraticCurveTo(-7, -2, -11, -1); c.quadraticCurveTo(-8, -9, -3, -2.4); c.quadraticCurveTo(-3, -8, 0, -11); c.quadraticCurveTo(3, -8, 3, -2.4); c.quadraticCurveTo(8, -9, 11, -1); c.quadraticCurveTo(7, -2, 6, 7); c.closePath(); [[-11, 1], [0, -11.6], [11, 1]].forEach(function (p) { c.moveTo(p[0] + 2, p[1]); c.arc(p[0], p[1], 2, 0, 6.3); }); c.rect(-6.4, 7.8, 12.8, 2.6); }
  c.fill(); c.restore();
}
/* the mark in a corner, x y = its middle and its top; up = 1: upside down (y = its bottom) */
function pcmark(c, q, x, y, up) {
  c.save(); c.translate(x, y); if (up) c.rotate(Math.PI); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = q.c;
  if (q.s === "j") { c.font = "700 7.4px " + SKP; "JOKER".split("").forEach(function (l, i) { c.fillText(l, 0, 6 + i * 6.3); }); } else { c.font = "17px Limelight, Georgia, serif"; c.fillText(q.v, 0, 13, 15); pcsuit(c, q.s, 0, 22.4, 6.2, q.c); } c.restore();
}
/* the empty card; lower edge a little darker, so that it looks like stiff paper */
function pcface(c, w, h, g, lw) { drr(c, 0, 0, w, h, 11); c.fillStyle = "#d8c7a2"; c.fill(); c.lineWidth = lw || 3.4; c.strokeStyle = BA.o; c.stroke(); drr(c, 1.7, 1.7, w - 3.4, h - 6, 9.5); c.fillStyle = g; c.fill(); }
/* the back of the cards, all alike: red with a golden lattice and a mask of light in the middle */
function pcback(c, w, h) { pcface(c, w, h, "#fbf1da"); drr(c, 8, 8, w - 16, h - 18, 6); c.fillStyle = VB.r; c.fill(); c.lineWidth = 2.6; c.strokeStyle = VB.d; c.stroke(); c.save(); c.clip(); var i; c.lineWidth = 3; c.strokeStyle = VB.g; for (i = -5; i < 9; i++) { c.beginPath(); c.moveTo(i * 26, 0); c.lineTo(i * 26 + h * 0.72, h); c.moveTo(i * 26 + 4, 0); c.lineTo(i * 26 + 4 - h * 0.72, h); c.stroke(); } c.restore(); eoval(c, w / 2, h / 2 - 1, 31, 37, BA.o); eoval(c, w / 2, h / 2 - 1, 28, 34, VB.g); eoval(c, w / 2, h / 2 - 1, 23, 29, VB.d); pcsuit(c, "s", w / 2, h / 2 - 1, 17, VB.gl); }
SKH.pcback = pcback;
L.illusion = { f: "Limelight", fs: 14.5, n: PCK, p: "#8a7463", t: "#2a1f33", bt: "#ffe9b0", pad: [11, 9, 10, 10], ind: 16, br: 18, w: "A playing card. Every Illusion card is always the same one: Encore! is the Queen of Hearts and Pick a Card is the Ace of Spades, and the Trophy card is the Joker. Point at it: more cards fan out from behind it.",
  of: function (X) { var q = pcof(X.nm); return PCF[q.c] || (PCF[q.c] = Object.assign({}, L.illusion, { n: q.c })); },
  bg: function (c, w, h, a, t, X) {
    var q = pcof(X.nm), A = Object.keys(PCARD), n = A.indexOf(X.nm) + 1, u, i, g;
    if (a > 0.01) [[-2, 5], [2, 9], [-1, 11], [1, 4]].forEach(function (e, i) { var o = pcof(A[(n + e[1]) % 15]), s = e[0] < 0 ? -1 : 1, d = Math.abs(e[0]); u = KIT.ez(Math.min(1, Math.max(0, (t - (2 - d) * 0.1) / 0.45))) * a; c.save(); c.translate(w / 2, h + 34); c.rotate(((s * (d * 3.7 + 0.35 * Math.sin(t * 2.6 + d)) * Math.PI) / 180) * u); c.translate(-w / 2, -h - 34 - d * 5 * u); pcface(c, w, h, "#efe2c4", 2.4); pcmark(c, o, s < 0 ? 11 : w - 11, 8); c.restore(); });
    g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#fffaf0"); g.addColorStop(1, "#f7ead0"); pcface(c, w, h, g); if (SKQ) return; c.save(); c.globalAlpha *= 0.13; var y = h * 0.55; if (/[JQK]/.test(q.v)) { y += 9; sfil(c, "M" + (w / 2 - 22) + " " + (y - 42) + "l-4 -20l14 9l12 -16l12 16l14 -9l-4 20Z", q.c, 0); } pcsuit(c, q.s, w / 2, y, 38, q.c); c.restore();
    pcmark(c, q, 12, 8); pcmark(c, q, w - 12, h - 10, 1);
  },
  bn: function (c, x, y, w, h, i) { drr(c, x, y, w, h, 5); c.fillStyle = i ? VB.k : VB.r; c.fill(); c.lineWidth = 2.4; c.strokeStyle = BA.o; c.stroke(); drr(c, x + 2.3, y + 2.3, w - 4.6, h - 4.6, 3.4); c.lineWidth = 1.2; c.strokeStyle = VB.g; c.stroke(); },
};

/* ---------- Treasure: the lid of a chest ---------- */
L.treasure = { f: "Cinzel", fw: "900", fs: 15, n: "#ffd97a", sh: "#1a120c", p: "#c9a050", t: "#f7ecd4", bt: "#3a1d08", pad: [21, 27, 21, 18], w: "The vault door of the First Guardian: heavy stone, bands of gold, his runes, and his round lock at the top. Point at it: the lock turns, and golden light shines out of the keyhole and the runes.",
  bg: function (c, w, h, a, t) {
    var e = a * (0.8 + 0.2 * Math.sin(t * 4)), i;
    /* hinges */
    [0.3, 0.72].forEach(function (q) { [-1, 1].forEach(function (s) { c.save(); c.translate(s < 0 ? 0 : w, h * q); c.scale(-s, 1); sfil(c, "M-7-12H9V12H-7Z", VT.gd, 2.8); sfil(c, "M-7-12H9V-4H-7Z", VT.g, 0); c.restore(); }); });
    sfil(c, "M0 " + h + "V24C0 9 11 1 28 0H" + (w - 28) + "C" + (w - 11) + " 1 " + w + " 9 " + w + " 24V" + h + "Z", VT.s, 3.4); sfil(c, "M1.6 " + (h - 2) + "V24C2 11 12 3 28 1.8H" + w * 0.45 + "C18 6 8 14 7 27V" + (h - 2) + "Z", VT.h, 0); sfil(c, "M" + (w - 1.6) + " " + (h - 2) + "V24C" + (w - 2) + " 11 " + (w - 12) + " 3 " + (w - 28) + " 1.8C" + (w - 14) + " 8 " + (w - 9) + " 16 " + (w - 9) + " 27V" + (h - 2) + "Z", VT.d, 0);
    [0.2, 0.42, 0.6, 0.84].forEach(function (q, i) { skline(c, i % 2 ? [[1, h * q], [14, h * q]] : [[w - 14, h * q], [w - 1, h * q]], i % 2 ? VT.d : "#443c33", 2); });
    /* the dark plate with the words, bands of gold above and below */
    [[17, 13], [h - 15, 13]].forEach(function (q) { sfil(c, "M-3 " + q[0] + "H" + (w + 3) + "V" + (q[0] + q[1]) + "H-3Z", VT.g, 2.8); sfil(c, "M-1.6 " + (q[0] + q[1] * 0.6) + "H" + (w + 1.6) + "V" + (q[0] + q[1] - 1.2) + "H-1.6Z", VT.gd, 0); [5, w - 5].forEach(function (x) { eoval(c, x, q[0] + q[1] / 2, 2.4, 2.4, BA.o); }); });
    drr(c, 14, 12, w - 28, h - 24, 7); c.fillStyle = skgrad(c, h, ["#3b3129", "#2a221c"]); c.fill(); c.lineWidth = 3; c.strokeStyle = BA.o; c.stroke(); drr(c, 16.6, 14.6, w - 33.2, h - 29.2, 5); c.lineWidth = 1.5; c.strokeStyle = VT.gd; c.stroke();
    [[7, 0.52, 0, 1], [w - 7, 0.52, 3, 1], [7, 0.86, 3, 1], [w - 7, 0.86, 0, -1]].forEach(function (q) { vtrune(c, q[0], h * q[1] - (q[1] > 0.8 ? 5 : 0), 1, q[2], e, q[3]); });
    vtlock(c, w / 2, 4, 18.5, 45 * a + (t < 0.7 ? 9 * Math.sin(t * 16) * Math.pow(1 - t / 0.7, 2) * a : 0), e);
  },
  bn: function (c, x, y, w, h, i) { drr(c, x, y, w, h, 3); c.fillStyle = "#e3b04a"; c.fill(); c.lineWidth = 2.5; c.strokeStyle = BA.o; c.stroke(); skline(c, [[x + 4, y + 3.2], [x + w - 4, y + 3.2]], "#fff0b0", 1.8); },
};
/* drawings that the deck screens (docs/ui-art) use too */
Object.assign(SKH, { mould: mould, star4: star4, pcsuit: pcsuit, pcface: pcface });
skadd(L);
})();
