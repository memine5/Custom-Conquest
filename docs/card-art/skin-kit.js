/* ===== The look of the cards themselves (with Enhanced visuals): the whole card is made of its deck's material. Page first, later the same code in the game =====
   SKIN[deck] = {f name font, n / p / t colours of name, phase and text, bt colour of the button words, pad [left, top, right, bottom] around the words,
     bg(c, w, h, a, t, X) = everything under the words, bn(c, x, y, w, h, i) = one button (0 Play, 1 Discard) of the material, top(c, w, h, a, t, X) = in front of the words}.
   a = how awake the card is (0 = lying in the hand, 1 = pointed at), t = seconds since then, doze = seconds: the card does its thing once per tap or visit of the pointer (a stays 1), then it is still again, X = {v: 1 = Night (Eclipse), l: [x, y] where it looks, x: the card's text}.
   press = light and shadow of words that are pressed in, skdent = a hollow pressed in. br = room to the right of the buttons, of(X) = other colours for some cards.
   Everything works for any width and height; the drawing may stick out of the card by SKM. */
var SKH = {}; /* drawings of the skins that the draw and discard scenes use too */
var SKIN = {}, SKM = 34, SKQ = 0, SKP = "'Alegreya Sans', sans-serif";
/* points round a card: s = distance, m = how far they jump in and out, k = number for chance, wob(i) = push outwards, cut = corners cut off by */
function skrim(w, h, s, m, k, o) {
  o = o || {}; var P = [], C = o.cut === undefined ? 5 : o.cut, n = 0, side = function (x0, y0, x1, y1, nx, ny, q) { var L = Math.hypot(x1 - x0, y1 - y0), N = Math.max(2, Math.round(L / s)); for (var i = 0; i < N; i++) { var u = i / N, d = (KIT.rnd(k + n * 1.7) - 0.5) * 2 * m * q + (o.wob ? o.wob(n) : 0), j = i ? (KIT.rnd(k + 40 + n) - 0.5) * s * 0.5 * (o.even ? 0 : 1) : 0; P.push([x0 + (x1 - x0) * u + nx * d + (ny ? j : 0), y0 + (y1 - y0) * u + ny * d + (nx ? j : 0)]); n++; } }, S = o.side || [1, 1, 1, 1], e = o.in || 0;
  side(C + e, e, w - C - e, e, 0, -1, S[0]); side(w - e, C + e, w - e, h - C - e, 1, 0, S[1]); side(w - C - e, h - e, C + e, h - e, 0, 1, S[2]); side(e, h - C - e, e, C + e, -1, 0, S[3]); return P;
}
function skpath(c, P, soft) { var n = P.length, i; c.beginPath(); if (!soft) P.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); else { c.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2); for (i = 0; i < n; i++) { var p = P[i], q = P[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } } c.closePath(); }
function skfill(c, P, soft, f, lw, st) { skpath(c, P, soft); if (f) { c.fillStyle = f; c.fill(); } if (lw) { c.lineJoin = "round"; c.lineWidth = lw; c.strokeStyle = st || BA.o; c.stroke(); } }
function skgrad(c, h, L) { var g = c.createLinearGradient(0, 0, 0, h); L.forEach(function (q, i) { g.addColorStop(L.length > 1 ? i / (L.length - 1) : 0, q); }); return g; }
function sksoft(c, x, y, r, col, a) { if (r < 1 || a <= 0 || SKQ) return; var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(" + col + "," + a + ")"); g.addColorStop(0.55, "rgba(" + col + "," + a * 0.55 + ")"); g.addColorStop(1, "rgba(" + col + ",0)"); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
function skline(c, P, col, w) { c.beginPath(); P.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.lineCap = c.lineJoin = "round"; c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
/* a hollow pressed into metal: dark along the top and left, light along the bottom and right */
function skdent(c, x, y, w, h, r) { drr(c, x + 0.9, y + 1.1, w, h, r); c.lineWidth = 1.6; c.strokeStyle = "rgba(255,247,196,.95)"; c.stroke(); drr(c, x, y, w, h, r); c.fillStyle = "#dba52c"; c.fill(); c.save(); c.clip(); c.lineWidth = 3.4; c.strokeStyle = "rgba(122,72,8,.55)"; drr(c, x - 0.4, y - 0.4, w + 8, h + 8, r); c.stroke(); c.restore(); drr(c, x, y, w, h, r); c.lineWidth = 1; c.strokeStyle = "rgba(107,63,8,.7)"; c.stroke(); }
/* the words of a line that fit into the width */
function skwrap(c, s, w) { var L = [], q = ""; s.split(" ").forEach(function (k) { var n = q ? q + " " + k : k; if (q && c.measureText(n).width > w) { L.push(q); q = k; } else q = n; }); if (q) L.push(q); return L; }
/* one card, its corner at 0, 0. k = {w, h, C: {n name, p phase, t text}}, D = deck */
function skcard(c, D, k, a, t, X) {
  if (k.btn) return skreal(c, D, k, a, t, X);
  var K = SKIN[D], w = k.w, h = k.h, C = k.C, P = K.pad, x = P[0], W = w - P[0] - P[2], y = P[1] + 13, s, L, i, N = C.b || ["Play", "Discard"], bw = (W - (K.br || 0) - 6 * (N.length - 1)) / N.length, by = h - P[3] - 20, end = (N.length || K.br ? by - 6 : h - P[3]) - (K.foot || 0); X = Object.assign({ x: C.t, nm: C.n }, X); K = K.of ? K.of(X) : K;
  c.save(); c.lineCap = c.lineJoin = "round"; c.textAlign = "left"; K.bg(c, w, h, a, t, X); c.textBaseline = "alphabetic"; c.textAlign = "left";
  y -= (K.lift || 0) * a; end -= (K.lift || 0) * a; var nx = x + (K.ind || 0), nw = W - (K.ind || 0) - (K.outd || 0), nm = K.name ? K.name(C.n) : C.n; for (s = K.fs || 17; s > 11; s -= 0.5) { c.font = (K.fw || "400") + " " + s + "px " + K.f + ", Alegreya, Georgia, serif"; if (c.measureText(nm).width <= nw) break; }
  /* press = [light on the lower edge, shadow on the upper edge] of letters that are pressed into the card */
  var say = function (s, x, y, W) { if (K.press) { var f = c.fillStyle; c.fillStyle = K.press[0]; c.fillText(s, x + 0.5, y + 1.1, W); c.fillStyle = K.press[1]; c.fillText(s, x - 0.2, y - 0.35, W); c.fillStyle = f; } c.fillText(s, x, y, W); };
  if (K.sh) { c.fillStyle = K.sh; c.fillText(nm, nx + (K.shx === undefined ? 0 : K.shx), y + (K.shy === undefined ? 1.3 : K.shy), nw); } if (K.ln) { c.lineWidth = 3; c.strokeStyle = K.ln; c.strokeText(nm, nx, y, nw); } c.fillStyle = K.n; say(nm, nx, y, nw);
  c.fillStyle = K.p; c.font = "700 8px ui-monospace, monospace"; say(C.p.toUpperCase(), nx, y + 12, nw); y += 15;
  for (s = 12.6; s >= 9; s -= 0.4) { c.font = "500 " + s + "px " + SKP; L = skwrap(c, C.t, W); if (y + L.length * s * 1.17 <= end) break; } c.fillStyle = K.t; for (i = 0; i < L.length; i++) say(L[i], x, y + (i + 1) * s * 1.17 - 1, W);
  N.forEach(function (s, i) { var bx = x + i * (bw + 6); c.save(); K.bn(c, bx, by, bw, 20, i, a, t); c.restore(); c.fillStyle = K.bt; c.font = "700 11.5px " + SKP; c.textAlign = "center"; say(s, bx + bw / 2, by + 14 + (K.by || 0) - (K.lift || 0) * a, bw - 4); c.textAlign = "left"; });
  if (K.top) K.top(c, w, h, a, t, X); c.restore();
}
/* the same for a real card of the game (998-deck-cards.js): its words stand on the page, k.btn = [{x, y, w, h}] where its buttons are, k.say(c, K) = paints the words (only the draw and discard scenes need them),
   X.part = 1 only what lies under the words, 2 only what lies over them */
function skreal(c, D, k, a, t, X) {
  var K = SKIN[D], C = k.C; X = Object.assign({ x: C.t, nm: C.n }, X); if (K.of) K = K.of(X); c.save(); c.lineCap = c.lineJoin = "round"; c.textAlign = "left";
  if (X.part !== 2) { K.bg(c, k.w, k.h, a, t, X); k.btn.forEach(function (b, i) { c.save(); K.bn(c, b.x, b.y, b.w, b.h, i, a, t); c.restore(); }); }
  if (!X.part && k.say) { c.save(); k.say(c, K); c.restore(); } if (X.part !== 1 && K.top) K.top(c, k.w, k.h, a, t, X); c.restore();
}
/* SKQ = 1: no glow, no light, only the solid shape (for the gold rim) */
/* pictures of a card, painted once: X.nop = grey, X.gold = the rim of a Trophy card. The card lies SKM inside the picture */
function skpic(D, k, z, X) {
  X = X || {}; var M = SKM, mk = function () { var v = document.createElement("canvas"); v.width = Math.ceil((k.w + 2 * M) * z); v.height = Math.ceil((k.h + 2 * M) * z); return v; }, v = mk(), c = v.getContext("2d"), q; c.scale(z, z); c.translate(M, M); skcard(c, D, k, 0, 0, X);
  if (X.gold) { q = mk(); c = q.getContext("2d"); c.scale(z, z); c.translate(M, M); SKQ = 1; skcard(c, D, k, 0, 0, X); SKQ = 0; v = skgold(q, z, v); } if (X.nop) v = skgrey(v); return v;
}
/* the grey of a card that can't be played now */
function skgrey(v) { var q = document.createElement("canvas"), c; q.width = v.width; q.height = v.height; c = q.getContext("2d"); c.drawImage(v, 0, 0); c.globalCompositeOperation = "saturation"; c.fillStyle = "#777"; c.fillRect(0, 0, v.width, v.height); c.globalCompositeOperation = "multiply"; c.fillStyle = "#a5a5a5"; c.fillRect(0, 0, v.width, v.height); c.globalCompositeOperation = "destination-in"; c.drawImage(v, 0, 0); return q; }
/* a gold rim round the solid shape v, pic = the card itself on top */
function skgold(v, z, pic, live) {
  var mk = function (k) { var q = live && SKGB[k] ? SKGB[k] : document.createElement("canvas"); if (live) SKGB[k] = q; q.width = v.width; q.height = v.height; return q; }, N = live ? 10 : 16, ring = function (k, R, col) { var q = mk(k), c = q.getContext("2d"), i, b; for (i = 0; i < N; i++) { b = (i * 6.2832) / N; c.drawImage(v, Math.cos(b) * R * z, Math.sin(b) * R * z); } c.globalCompositeOperation = "source-in"; c.fillStyle = col; c.fillRect(0, 0, q.width, q.height); return q; };
  var q = ring(0, 4.4, "#5a3508"), c = q.getContext("2d"); c.globalCompositeOperation = "source-over"; c.drawImage(ring(1, 3, "#f2bf3e"), 0, 0); if (!live) c.drawImage(pic || v, 0, 0); return q;
}
var SKGB = []; /* two canvases that every woken Trophy card uses again */
/* the shape of a picture in one colour */
function sktint(v, col) { var q = document.createElement("canvas"), c; q.width = v.width; q.height = v.height; c = q.getContext("2d"); c.drawImage(v, 0, 0); c.globalCompositeOperation = "source-in"; c.fillStyle = col; c.fillRect(0, 0, q.width, q.height); return q; }

/* ---------- the page: one big card, one in the size of the hand, one that can't be played. They wake up one after another, and when pointed at ---------- */
function skinScene(el, C, v, D, dk) {
  var c = el.fr.getContext("2d"), b = el.bk.getContext("2d"), T = 4.4, L = (D.hand || D.list.filter(function (q) { return !q.deal && !q.skin && !/^What you see/.test(q.x); })).slice().sort(function (a, b) { return a.x.length - b.x.length; }), tro = C.vs && v === C.vs.length - 1, X0 = { v: dk === "eclipse" && v === 1 ? 1 : 0, gold: tro }, w = 134, h = 182, raf = 0, on = -1, lk = [0, 0], A = [0, 0], T0 = [0, 0], last = 0, dz = SKIN[dk].doze || 0, run = [0, 0];
  var pick = L.length > 5 ? [L[Math.floor(L.length / 2)], L[1], L[2]] : L, Q = [[56, 70, 1.78], [346, 150, 1], [494, 150, 1]].map(function (q, i) { return { x: q[0], y: q[1], z: q[2], k: { w: w, h: h, C: tro ? { n: C.tro[0], p: "Trophy card", t: C.tro[1], b: [] } : { n: pick[i].n, p: D.n, t: pick[i].x, b: D.b } }, X: Object.assign({ nop: i === 2 }, X0) }; });
  el.svg.innerHTML = ""; b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, el.bk.width, el.bk.height); cancelAnimationFrame(el.skr);
  var one = function (q, i, a, t, K) { c.save(); c.translate(q.x, q.y); c.scale(q.z, q.z); if (a <= 0.01 || i === 2) { q.pic = q.pic && q.pz === K ? q.pic : skpic(dk, q.k, K * q.z, q.X); q.pz = K; c.drawImage(q.pic, -SKM, -SKM, w + 2 * SKM, h + 2 * SKM); } else if (q.X.gold) { var z = K * q.z * 0.5, v = q.cv, e; /* the rim of a woken card: painted at half size, the card itself lies sharp on top */ if (!v) v = q.cv = document.createElement("canvas"); v.width = Math.ceil((w + 2 * SKM) * z); v.height = Math.ceil((h + 2 * SKM) * z); e = v.getContext("2d"); e.scale(z, z); e.translate(SKM, SKM); SKQ = 1; skcard(e, dk, q.k, a, t, Object.assign({ l: lk }, q.X)); SKQ = 0; c.drawImage(skgold(v, z, 0, 1), -SKM, -SKM, w + 2 * SKM, h + 2 * SKM); skcard(c, dk, q.k, a, t, Object.assign({ l: lk }, q.X)); } else { if (a > 0 && !dz) c.translate(0, -3 * a); skcard(c, dk, q.k, a, t, Object.assign({ l: lk }, q.X)); } c.restore(); };
  var paint = function (S) { var K = el.fr.width / DW; c.setTransform(K, 0, 0, K, 0, 0); c.clearRect(0, 0, DW, DH); c.globalAlpha = 1; Q.forEach(function (q, i) { one(q, i, S[i] ? S[i][0] : 0, S[i] ? S[i][1] : 0, K); }); c.textAlign = "center"; c.fillStyle = "#cdbfa6"; c.font = "500 14px " + SKP; c.fillText("Size in the hand", 413, 366); c.fillText(tro || D.b ? "Greyed out" : "Can't be played", 561, 366); c.textAlign = "left"; };
  var env = function (t, a, b) { return fseg(t, a, a + 0.35) * (1 - fseg(t, b - 0.35, b)); };
  var draw = function (t) { if (on >= 0 || raf) return; lk = [Math.sin(t * 2.2), 0.4 * Math.sin(t * 1.3)]; if (dz) return paint([0.3, 1.2].map(function (s) { return [t > s && t < s + dz ? 1 : 0, t - s]; })); paint([[env(t, 0.3, 4.2), Math.max(0, t - 0.3)], [env(t, 1.2, 4), Math.max(0, t - 1.2)]]); };
  var loop = function (n) { var dt = Math.min(0.05, (n - (last || n)) / 1000), go = 0; last = n; [0, 1].forEach(function (i) { if (dz) { if (run[i] && (T0[i] += dt) >= dz) run[i] = 0; A[i] = run[i]; go = go || run[i]; return; } A[i] = Math.max(0, Math.min(1, A[i] + (on === i ? dt : -dt) * 4)); T0[i] = A[i] > 0 ? T0[i] + dt : 0; if (A[i] > 0 || on === i) go = 1; }); paint([[KIT.ez(A[0]), T0[0]], [KIT.ez(A[1]), T0[1]]]); if (go) el.skr = raf = requestAnimationFrame(loop); else raf = last = 0; };
  var at = function (e) { var r = el.fr.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * DW, y = ((e.clientY - r.top) / r.height) * DH, f = -1; Q.forEach(function (q, i) { if (i < 2 && x > q.x && x < q.x + w * q.z && y > q.y && y < q.y + h * q.z) { f = i; lk = [((x - q.x) / (w * q.z)) * 2 - 1, ((y - q.y) / (h * q.z)) * 2 - 1]; } }); if (dz && f >= 0 && (run[f] ? e.type === "pointerdown" && T0[f] > 0.8 : f !== on || e.type === "pointerdown")) { run[f] = 1; T0[f] = 0; } on = f; if (f >= 0 && !raf && (!dz || run[f])) { if (el.stop) el.stop(); el.skr = raf = requestAnimationFrame(loop); } };
  el.fr.onpointermove = el.fr.onpointerdown = at; el.fr.onpointerleave = function () { on = -1; };
  return { draw: draw, hit: 1.8, len: T, rest: function () { draw(T); }, fresh: function () { Q.forEach(function (q) { q.pic = null; }); if (!raf) paint([]); }, off: function () { cancelAnimationFrame(raf); raf = 0; on = -1; run = [0, 0]; el.fr.onpointermove = el.fr.onpointerdown = el.fr.onpointerleave = null; } };
}
function skinGround(cv) { var c = cv.getContext("2d"), K = cv.width / DW, g; c.setTransform(K, 0, 0, K, 0, 0); g = c.createLinearGradient(0, 0, 0, DH); g.addColorStop(0, "#33201b"); g.addColorStop(1, "#160d0b"); c.fillStyle = g; c.fillRect(0, 0, DW, DH); c.setTransform(1, 0, 0, 1, 0, 0); }
/* the entry at the front of every deck: w = what it says below. The last version is always the Trophy card */
function skadd(L) { Object.keys(L).forEach(function (d) { SKIN[d] = L[d]; var D = CARDS[d], q = { id: "skin-" + d, n: "The card", skin: 1, k: 1, T: 4.4, b: [250, 112, 240, 180], x: "How the cards of this deck look. Point at a card, or tap it, to wake it up.", w: L[d].w }; if (d !== "treasure") q.vs = (d === "eclipse" ? ["Day", "Night"] : ["Deck card"]).concat("Trophy card"); D.list.unshift(q); }); }
