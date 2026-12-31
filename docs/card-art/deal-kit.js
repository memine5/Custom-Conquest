/* ===== Drawing and discarding cards (with Enhanced visuals): one canvas over the hand. Page first, later the same code in the game =====
   DEAL[deck] = {draw: {T, w, fx(c, t, G), warm() = painted ahead when the scene opens}, disc: {T, w, fx(c, t, G)}}, everything is worked out from t.
   G = {k: [{x, y middle, w, h, C = what the card says}] the hand, N = numbers of the cards that are drawn (one scene brings all of them), d = the card that is discarded, B = bottom edge of the screen, W = width, own = colour of the deck, bar = where the bar of the deck is (mana, Faith), v = version (Eclipse: 1 = Night), page = only on the page: the bar is drawn too}.
   A scene with all: 1 draws every card of the hand itself; solo = the version in which the discarded card is the only one; G.E = upper edge of the hand area.
   dput = a card (or a part of it) at its place; at the end of a draw every card stands exactly at its place, so that the real one can take over. */
var DEAL = {}, DEALH, DW = 640, DH = 480;
function drr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
/* the picture of a card as it looks in the hand; painted once for each card and size */
function dpic(k, K) {
  var z = Math.max(1, Math.min(3, K)), key = z.toFixed(2); if (k.pic && k.key === key) return k.pic; var cv = document.createElement("canvas"), c, w = k.w, h = k.h, C = k.C, y, L; cv.width = Math.ceil(w * z); cv.height = Math.ceil(h * z); c = cv.getContext("2d"); c.scale(cv.width / w, cv.height / h);
  if (k.dk) return (k.key = key), (k.pic = skpic(k.dk, k, z, { v: k.v }));
  drr(c, 1.5, 1.5, w - 3, h - 3, 8); var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, mapMix("#1c120e", C.col, 0.52)); g.addColorStop(1, mapMix("#1c120e", C.col, 0.2)); c.fillStyle = g; c.fill(); c.save(); c.clip(); c.fillStyle = C.col; c.fillRect(0, 0, w, 7); c.restore(); c.lineWidth = 2.4; c.strokeStyle = C.edge || "#d8655c"; c.stroke();
  c.fillStyle = "#f6ecd6"; c.textBaseline = "alphabetic"; c.font = "700 15px Alegreya, Georgia, serif"; c.fillText(C.n, 11, 27, w - 22); c.fillStyle = "#cdbfa6"; c.font = "600 8.6px ui-monospace, monospace"; c.fillText(C.p.toUpperCase(), 11, 41, w - 22);
  c.fillStyle = "#f1e6d0"; c.font = "500 12.4px 'Alegreya Sans', sans-serif"; y = 58; L = ""; C.t.split(" ").concat([""]).forEach(function (q, i, A) { var n = L ? L + " " + q : q; if (i === A.length - 1 || c.measureText(n).width > w - 22) { if (y < h - 36) c.fillText(L, 11, y); y += 14.6; L = q; } else L = n; });
  [0, 1].forEach(function (i) { var bw = (w - 28) / 2; drr(c, 11 + i * (bw + 6), h - 31, bw, 21, 3); c.fillStyle = "rgba(20,12,10,.45)"; c.fill(); c.lineWidth = 1; c.strokeStyle = mapMix("#1c120e", C.col, 0.75); c.stroke(); c.fillStyle = "#d9ccb4"; c.font = "500 11px 'Alegreya Sans', sans-serif"; c.fillText(i ? "Discard" : "Play", 17 + i * (bw + 6), h - 16.5); });
  k.key = key; return (k.pic = cv);
}
/* its shape in one colour, for tints */
function dtint(k, K, col) { var p = dpic(k, K); if (!k.tc || k.tc.p !== p) k.tc = { p: p }; return k.tc[col] || (k.tc[col] = sktint(p, col)); }
/* q = {x, y, r turn in degrees, z size, sx, sy, o see-through, clip(c, w, h) = path of the part that is shown, tint [colour, strength], in(c, w, h) = drawn on the card, pic = another picture of the same size, live {a, t, ...} = drawn fresh, as awake as a (skcard) instead of its still picture} */
/* a card so far beside the view that nothing of it shows (a hand on a phone is longer than the screen) */
function dfar(G, i, q) { var k = G.k[i], x = q && q.x !== undefined ? q.x : k.x; return k.off || G.W && (x < -k.w || x > G.W + k.w); }
function dput(c, G, i, q) { /* off = in the game: a card of the hand that another scene is bringing in */ if (dfar(G, i, q)) return;
  q = q || {}; var k = G.k[i], o = q.o === undefined ? 1 : q.o, z = q.z === undefined ? 1 : q.z, sx = z * (q.sx === undefined ? 1 : q.sx), sy = z * (q.sy === undefined ? 1 : q.sy); if (o <= 0.01 || Math.abs(sx) < 0.01 || Math.abs(sy) < 0.01) return;
  c.save(); c.globalAlpha *= Math.min(1, o); c.translate(q.x === undefined ? k.x : q.x, q.y === undefined ? k.y : q.y); c.rotate(((q.r || 0) * Math.PI) / 180); c.scale(sx, sy); if (q.clip) { c.beginPath(); q.clip(c, k.w, k.h); c.clip(q.rule || "nonzero"); } if (q.live && k.dk) { c.save(); c.translate(-k.w / 2, -k.h / 2); skcard(c, k.dk, k, q.live.a, q.live.t, Object.assign({ v: k.v }, q.live)); c.restore(); } else c.drawImage(q.pic || dpic(k, G.K), -k.w / 2 - SKM, -k.h / 2 - SKM, k.w + 2 * SKM, k.h + 2 * SKM);
  if (q.tint && q.tint[1] > 0) { c.save(); c.globalAlpha *= q.tint[1]; c.drawImage(dtint(k, G.K, q.tint[0]), -k.w / 2 - SKM, -k.h / 2 - SKM, k.w + 2 * SKM, k.h + 2 * SKM); c.restore(); } if (q.in) q.in(c, k.w, k.h); c.restore();
}
/* a soft line through points; dpre = only the first part of it, u = 0 to 1 */
function dline(P, n) { var R = [], N = P.length - 1, i, j, g = function (k) { return P[Math.max(0, Math.min(N, k))]; }; n = n || 7; for (i = 0; i < N; i++) for (j = 0; j < n; j++) { var t = j / n, a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2), f = function (m) { return 0.5 * (2 * b[m] + (d[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * t * t + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * t * t * t); }; R.push([f(0), f(1)]); } R.push(P[N]); return R; }
function dpre(P, u) { u = Math.max(0, Math.min(1, u)); var N = P.length - 1, k = u * N, i = Math.floor(k), R = P.slice(0, i + 1); if (i < N) R.push(mix2(P[i], P[i + 1], k - i)); return R; }
/* a shape falls into pieces: DBRK = the pieces of a card in parts of its size, around their own middle */
var DBRK = (function () { var X = [[-0.5, -0.17, 0.2, 0.5], [-0.5, -0.12, 0.14, 0.5], [-0.5, -0.2, 0.18, 0.5], [-0.5, -0.14, 0.12, 0.5]], Y = [[-0.5, -0.5, -0.5, -0.5], [-0.2, -0.1, -0.22, -0.14], [0.2, 0.12, 0.24, 0.15], [0.5, 0.5, 0.5, 0.5]], o = [], a, b; for (a = 0; a < 3; a++) for (b = 0; b < 3; b++) { var P = [[a, b], [a, b + 1], [a + 1, b + 1], [a + 1, b]].map(function (q) { return [X[q[0]][q[1]], Y[q[0]][q[1]]]; }), m = [0, 1].map(function (j) { return P.reduce(function (s, q) { return s + q[j] / 4; }, 0); }); o.push({ P: P, m: m }); } return o; })();
/* one piece n of a card, moved by dx, dy and turned around its own middle */
function dpiece(c, G, i, n, dx, dy, r, q) {
  var k = G.k[i], b = DBRK[n], X = b.m[0] * k.w, Y = b.m[1] * k.h; q = q || {}; c.save(); c.globalAlpha *= q.o === undefined ? 1 : Math.max(0, q.o); c.translate((q.x === undefined ? k.x : q.x) + X + dx, (q.y === undefined ? k.y : q.y) + Y + dy); c.rotate((r * Math.PI) / 180); c.scale(q.z || 1, q.z || 1); var O = b.P.map(function (p) { return p.map(function (v, m) { var L = m ? k.h : k.w, o = Math.abs(v) > 0.499 ? Math.sign(v) * SKM : 0; return v * L + o - (m ? Y : X); }); }), path = function () { c.beginPath(); O.forEach(function (p, j) { c[j ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath(); };
  path(); c.save(); c.clip(); c.drawImage(dpic(k, G.K), -k.w / 2 - X - SKM, -k.h / 2 - Y - SKM, k.w + 2 * SKM, k.h + 2 * SKM); if (q.tint) { c.globalAlpha *= q.tint[1]; c.drawImage(dtint(k, G.K, q.tint[0]), -k.w / 2 - X - SKM, -k.h / 2 - Y - SKM, k.w + 2 * SKM, k.h + 2 * SKM); } c.restore(); c.lineJoin = "round"; c.lineWidth = q.lw || 3; c.strokeStyle = BA.o; b.P.forEach(function (p, j) { var e = b.P[(j + 1) % 4]; if ([0, 1].some(function (m) { return Math.abs(p[m]) > 0.499 && p[m] === e[m]; })) return; c.beginPath(); c.moveTo(p[0] * k.w - X, p[1] * k.h - Y); c.lineTo(e[0] * k.w - X, e[1] * k.h - Y); c.stroke(); }); c.restore();
}
/* the scenes of the page: the hand with three cards; version 0 = all three are drawn, 1 = the last one only */
function dhand(D, L, v, T) {
  var dk = Object.keys(CARDS).filter(function (d) { return CARDS[d] === D; })[0]; L = L.slice().sort(function (a, b) { return a.x.length - b.x.length; });
  var w = 134, h = 182, gap = 18, x0 = (DW - 3 * w - 2 * gap) / 2; return { k: L.slice(0, 3).map(function (q, i) { return { x: x0 + w / 2 + i * (w + gap), y: DH - 14 - h / 2, w: w, h: h, dk: SKIN[dk] ? dk : null, v: dk === "eclipse" && v === 1 ? 1 : 0, C: { n: q.n, p: D.n, t: q.x, col: D.own, b: D.b } }; }), N: v ? [2] : [0, 1, 2], d: 1, B: DH, E: DH - 224, W: DW, own: D.own, v: v || 0, page: 1, bar: [DW - 96, DH - 236], T: T };
}
function dealScene(el, C, v, D) {
  var all = C.all, G = dhand(D, D.hand || D.list.filter(function (q) { return !q.deal && !q.skin && !/^What you see/.test(q.x); }), v, C.T), c = el.fr.getContext("2d"), b = el.bk.getContext("2d"); if (C.solo && C.solo === v) { G.k = [G.k[1]]; G.d = 0; } el.svg.innerHTML = ""; b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, el.bk.width, el.bk.height);
  var draw = function (t) {
    t = Math.max(0, Math.min(C.T, t)); var K = el.fr.width / DW, dr = C.deal === "draw"; G.K = K; c.setTransform(K, 0, 0, K, 0, 0); c.clearRect(0, 0, DW, DH); c.lineCap = c.lineJoin = "round"; c.globalAlpha = 1;
    if (!all || t <= 0 || t >= C.T) G.k.forEach(function (k, i) { if (dr ? G.N.indexOf(i) < 0 || t >= C.T : i !== G.d || t <= 0) dput(c, G, i); }); if (t <= 0 || t >= C.T) return; C.fx(c, t, G);
  };
  if (C.warm) C.warm(G);
  var at = 0, d0 = draw; draw = function (t) { d0((at = t)); };
  return { draw: draw, hit: C.hit, len: C.T, rest: function () { draw(C.T); }, /* the letters of the names have arrived */ fresh: function () { G.k.forEach(function (k) { k.pic = null; }); draw(at); } };
}
/* the hand area over the ground of the page */
function dealGround(cv) { var c = cv.getContext("2d"), K = cv.width / DW, y = DH - 224, g; c.setTransform(K, 0, 0, K, 0, 0); g = c.createLinearGradient(0, y, 0, DH); g.addColorStop(0, "#2a1613"); g.addColorStop(1, "#120a09"); c.fillStyle = g; c.fillRect(0, y, DW, DH - y); c.fillStyle = "#c9a24a"; c.fillRect(0, y, DW, 2.4); c.setTransform(1, 0, 0, 1, 0, 0); }
