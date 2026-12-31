/* ===== Drawing and discarding, third part: Pact, Blood, Greed, Momentum, Fate. Helpers: deal-kit.js and DEALH of deal-cards.js ===== */
(function () {
var S = KIT.seg, up = fseg, rnd = KIT.rnd, box = DEALH.box, DL = {};
function pop(t, a) { return akf(t, [a, 0, a + 0.16, 1.12, a + 0.24, 0.97, a + 0.32, 1]); }

/* ---------- Pact ---------- */
DL.pact = {
  draw: { hit: 0.44, w: "The Archfey's pale hand snaps its fingers. The cards pop out of clouds of lilac glitter, one after another. A smile shows above them for a moment and fades.",
    fx: function (c, t, G) {
      var b = box(G, G.N), cx = (b[0] + b[1]) / 2, H = [cx + 110, 196], a = S(t, 0.02, 0.16) * (1 - S(t, 0.78, 0.98)), T = 0.42, sm = S(t, 0.56, 0.72) * (1 - S(t, 1.2, 1.46));
      if (sm > 0) ptsmile(c, cx - 50, 126, 62, { a: sm, o: 0.42, k: 0.1, e: up(t, 0.6, 0.76), wk: abump(t, 0.92, 1, 1.06, 1.14), r: -4 });
      G.N.forEach(function (i, j) { var k = G.k[i], A = 0.48 + 0.1 * j; ptglit(c, t, k.x, k.y, 58, 150, 10, S(t, 0.4, 0.52) * (1 - S(t, A + 0.34, A + 0.6))); fglow(c, k.x, k.y, 130, PT.c, 0.85 * abump(t, A - 0.08, A + 0.06, A + 0.12, A + 0.4)); if (t > A) dput(c, G, i, { z: pop(t, A), r: 16 * (1 - up(t, A, A + 0.3)) * (j % 2 ? 1 : -1), tint: ["#f6d4ff", 0.7 * (1 - S(t, A + 0.05, A + 0.34))] }); ptstars(c, t, A, k.x, k.y, 8, 130, 0.55); });
      if (a > 0) pthand(c, H[0], H[1] + 60 * (1 - up(t, 0, 0.2)), 2.1, -10 - 9 * abump(t, T - 0.03, T + 0.02, T + 0.08, T + 0.24), 1, ptmix(PTP.snap, PTP.point, up(t, T, T + 0.05)), { a: a }); ptstars(c, t, T, H[0] - 34, H[1] - 84, 7, 70, 0.4); DEALH.glow(c, t, T, H[0] - 34, H[1] - 84, 80, "246,212,255", 0.25);
    } },
  disc: { hit: 0.78, w: "The pale hand takes the card between two fingers, lifts it up and has a look at it. Then it flicks it away, and the card bursts into butterflies.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], z = 2, u = up(t, 0.2, 0.46), F = 0.72, f = S(t, F, F + 0.24), x = k.x - 40 * u, y = k.y - 112 * u, r = 9 * u + 3 * Math.sin(t * 9) * u, P = PTP.pinch, hr = 172 + 14 * u + 46 * up(t, F - 0.02, F + 0.08) - 26 * up(t, F - 0.14, F - 0.04), tp = pttip(0, 0, z, hr, -1, PTT.tip), top = [x + 12 + Math.sin((r * Math.PI) / 180) * k.h * 0.42, y - k.h * 0.42], a = S(t, 0.02, 0.12) * (1 - S(t, 0.98, 1.16)), e = 1 - up(t, 0.02, 0.2), sm = S(t, 0.42, 0.56) * (1 - S(t, 0.92, 1.12)), E = [k.x - 190, 150];
      if (sm > 0) ptsmile(c, k.x + 206, 128, 50, { a: sm, o: 0.3 + 0.3 * up(t, F, F + 0.1), k: 0.15, e: up(t, 0.46, 0.58), r: 5 });
      if (f < 1) { var p = [x + (E[0] - x) * f, y + (E[1] - y) * f - 30 * Math.sin(f * 3.1)]; dput(c, G, i, { x: p[0], y: p[1], r: r - 500 * f, z: 1 - 0.45 * f, sx: 1 - 0.3 * f }); }
      if (a > 0) pthand(c, top[0] - tp[0] + 90 * e, top[1] - tp[1] - 150 * e, z, hr, -1, ptmix(P, PTP.open, up(t, F, F + 0.07)), { a: a });
      var B = F + 0.23; DEALH.glow(c, t, B, E[0], E[1], 100, "246,212,255", 0.28); ptstars(c, t, B, E[0], E[1], 7, 110, 0.5); [0, 1].forEach(function (n) { ptflies(c, t, B + 0.03 * n, E[0] + 16 * n, E[1] + 10 * n, 5, 120 + 60 * n, 0.52); });
    } },
};

/* ---------- Blood ---------- */
function red(u, t, s) { return function (c, w, h) { if (u >= 1) return; var n = 7, i, P = [], y = -h / 2 - 8 + (h + 30) * u; for (i = 0; i <= n; i++) P.push([-w / 2 + (w * i) / n, y + (i % 2 ? 1 : -1) * (3 + 7 * rnd(i + s)) + 3 * Math.sin(t * 9 + i)]); P = dline(P, 5); drr(c, -w / 2, -h / 2, w, h, 8); c.save(); c.clip(); c.beginPath(); c.moveTo(-w, h); P.forEach(function (p) { c.lineTo(p[0], p[1]); }); c.lineTo(w, h); c.closePath(); var g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, "rgba(232,40,46,.94)"); g.addColorStop(0.45, "rgba(200,20,31,.9)"); g.addColorStop(1, "rgba(120,8,18,.96)"); c.fillStyle = g; c.fill(); for (i = 0; i < 3; i++) { var X = -w * 0.3 + i * w * 0.27, Y = y + 26 + 34 * rnd(i + s + 3); KIT.trail(c, [[X, Y], [X, Y + 34 + 26 * rnd(i + s)]], i % 2 ? BD.d : BD.l, 5); } c.lineWidth = 5; c.strokeStyle = BD.d; c.lineWidth = 2; c.strokeStyle = BD.l; c.beginPath(); P.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1] + 7); }); c.stroke(); c.restore(); drr(c, -w / 2 + 1, -h / 2 + 1, w - 2, h - 2, 8); c.save(); c.globalAlpha *= 1 - u; c.lineWidth = 4; c.strokeStyle = BA.o; c.stroke(); c.restore(); }; }
/* an arm of flesh along points, u = how far it is out */
function farm(c, P, u, w) { if (u <= 0.03) return; var Q = dpre(dline(P, 5), u), e = Q[Q.length - 1]; [[BA.o, w + 5.4], ["#a82a38", w]].forEach(function (q, n) { KIT.trail(c, Q, q[0], q[1]); eoval(c, e[0], e[1], w * 0.62 + (n ? 0 : 2.7), w * 0.62 + (n ? 0 : 2.7), q[0]); }); KIT.trail(c, Q.map(function (p) { return [p[0], p[1] - w * 0.2]; }), "#e06a68", w * 0.22); }
/* one card, awake by a; asleep it is its still picture. Its squirming is painted 12 times a second, never more than one card in a frame; where it is moves with every frame */
function flput(c, G, i, a, t, l, q) {
  if (a <= 0.01 || !G.k[i].dk) return dput(c, G, i, q); if (dfar(G, i, q)) return; var k = G.k[i], z = Math.max(1, Math.min(3, G.K)), n = Math.floor(t * 12 + i / 3), L = k.lv || (k.lv = { v: document.createElement("canvas") }), old = k.pic;
  if ((L.n !== n || L.z !== z || L.p !== old) && !(L.n !== undefined && L.p === old && L.z === z && G.lb === t)) { G.lb = t; var W = Math.ceil((k.w + 2 * SKM) * z), H = Math.ceil((k.h + 2 * SKM) * z), x; if (L.v.width !== W || L.v.height !== H) { L.v.width = W; L.v.height = H; } x = L.v.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(z, 0, 0, z, SKM * z, SKM * z); skcard(x, k.dk, k, a, t, { l: l }); L.n = n; L.z = z; L.p = old; }
  dput(c, G, i, Object.assign({}, q, { pic: L.v }));
}
DL.blood = {
  draw: { hit: 0.72, w: "The cards drag themselves in over the edge on their own arms, heave by heave, and leave a wet red trail. They heave into place, shake the blood off, look at you with all their eyes and shut them.",
    fx: function (c, t, G) {
      var L = G.N.map(function (i, j) { var k = G.k[i], s = k.x < G.W / 2 - 60 ? 1 : -1, q = G.N.filter(function (m) { return (G.k[m].x < G.W / 2 - 60 ? 1 : -1) === s && (G.k[m].x - k.x) * s > 0; }).length, x0 = s > 0 ? -k.w * 0.62 - 150 * q : G.W + k.w * 0.62 + 150 * q, D = 0.29, T = t - 0.03 * q, n = Math.max(0, Math.min(2, Math.floor(T / D))), u = Math.max(0, Math.min(1, T / D - n)), e = KIT.ez(Math.max(0, (u - 0.36) / 0.64)), st = (k.x - x0) / 3, x = T >= 3 * D ? k.x : x0 + st * (n + e), hv = T < 3 * D ? Math.sin(Math.max(0, (u - 0.36) / 0.64) * 3.1416) : 0; return { i: i, k: k, s: s, x0: x0, T: T, D: D, n: n, u: u, st: st, x: x, hv: hv, pl: x0 + st * (n + 1) + s * (k.w * 0.5 + 6) }; });
      var fo = 1 - S(t, 1.08, 1.42); if (fo > 0) L.forEach(function (o) { var y = o.k.y + o.k.h * 0.3, P = [], i, x1 = o.x - o.s * 20, m = 9; for (i = 0; i <= m; i++) P.push([o.x0 + ((x1 - o.x0) * i) / m, y + 7 * Math.sin(i * 1.9 + o.i)]); c.save(); c.globalAlpha *= fo; [["#4a0710", 44], ["#96101c", 37], [BD.r, 20]].forEach(function (q) { KIT.trail(c, P, q[0], q[1]); }); for (i = 1; i < m; i += 2) eoval(c, P[i][0], y + (i % 4 === 1 ? 32 : -30), 9, 6, "#96101c"); KIT.trail(c, P.map(function (p) { return [p[0], p[1] - 9]; }), "#ea4a48", 3); c.restore(); });
      L.forEach(function (o) {
        var k = o.k, T = o.T, on = T < 3 * o.D, sk = S(T, 0.94, 0.98) * (1 - S(T, 1.08, 1.18)), a = 1 - up(t, 1.24, 1.44), dn = on ? 1 : 1 - up(T, 3 * o.D, 3 * o.D + 0.08), y = k.y + 16 * dn - 12 * o.hv, r = o.s * (on ? 5 - 11 * o.hv : 0) + 6 * sk * Math.sin(T * 62); if (T < 0) return;
        var ar = on ? (o.u < 0.36 ? KIT.ez(o.u / 0.36) : 1) : 1 - S(T, 3 * o.D, 3 * o.D + 0.1), arm = function (m) { var A = [o.x + o.s * k.w * 0.4, y + m * k.h * 0.24], E = [o.pl + (m > 0 ? -o.s * 12 : o.s * 10), k.y + m * k.h * 0.32 + 8], up1 = on && o.u < 0.36 ? 46 * Math.sin((o.u / 0.36) * 3.1416) : 8; farm(c, [A, [(A[0] + E[0]) / 2, (A[1] + E[1]) / 2 - 16 - up1], E], ar, 13); if (on && o.u > 0.3 && o.u < 0.6) eoval(c, E[0], E[1] + 6, 13, 5, BD.r); };
        arm(-1); flput(c, G, o.i, a, t, on ? [o.s * 0.9, 0.1] : [0, 0], { x: o.x, y: y, r: r, sx: 1 + 0.11 * o.hv * (o.u < 0.7 ? 1 : 0.4) - 0.04 * (on && o.u < 0.36 ? 1 : 0) - 0.05 * abump(T, 0.86, 0.89, 0.9, 0.96), sy: 1 - 0.05 * o.hv }); arm(1);
        bddrops(c, T, 0.96, k.x, k.y, 11, 120, 0.44, 40);
      });
    } },
  disc: { all: 1, solo: 1, vs: ["With neighbours", "The only card"], hit: 0.6, w: ["The cards next to it wake up, grab it with their arms and tear it in half between them. Mouths full of teeth open in their bellies and pull in the twitching scraps. Two bites, and they go back to sleep.", "If it is the only card in your hand, a hungry one without words darts in from the side, tears it in half, eats both halves and slinks off again."],
    fx: function (c, t, G) {
      var d = G.d, k = G.k[d], TR = 0.6, E = [G.k[d - 1] && k.x - G.k[d - 1].x < 260 ? d - 1 : -1, G.k[d + 1] && G.k[d + 1].x - k.x < 260 ? d + 1 : -1], lone = E[0] < 0 && E[1] < 0, one = !lone && (E[0] < 0 || E[1] < 0);
      if (lone) { /* nobody is there to eat it: a hungry stranger without words darts in from the nearer side, eats and slinks off again */
        var sd = k.x < G.W / 2 - 60 ? -1 : 1, gh = G.gh || (G.gh = { w: k.w, h: k.h, dk: k.dk, C: { n: "", p: "", t: "", b: [] } }), away = 1 - up(t, 0, 0.26) + Math.pow(S(t, 1.16, 1.46), 1.6), far = (sd > 0 ? G.W - k.x : k.x) + k.w; gh.x = k.x + sd * (152 + Math.max(0, far - 152) * away); gh.y = k.y + 9 * Math.sin(Math.min(1, away) * 9.42) * (away > 0 ? 1 : 0); G = Object.assign({}, G, { k: sd > 0 ? [k, gh] : [gh, k], d: sd > 0 ? 0 : 1 }); d = G.d; E = sd > 0 ? [-1, 1] : [0, -1]; one = true;
      }
      var tug = up(t, lone ? 0.38 : 0.3, lone ? 0.46 : 0.4) * 0.45 + 0.55 * up(t, 0.46, TR), pull = t < TR ? tug : 1 - up(t, TR, TR + 0.12), wk = S(t, 0, 0.14) * (1 - up(t, 1.26, 1.46)), la = lone ? 0.14 : 0, eat = E.map(function (n, h) { return n < 0 ? E[1 - h] : n; }), dl = [0, one ? 0.16 : 0], h, ends = [0.96, one ? 1.1 : 0.96];
      G.k.forEach(function (q, i) { if (i !== d && E.indexOf(i) < 0) dput(c, G, i); });
      var mo = function (n) { var s = n < d ? -1 : 1, q = G.k[n]; return [q.x - s * (14 - 9 * pull), q.y + 14]; }, op = function (e) { return akf(t, [0.4, 0.05, 0.56, 1, e - 0.06, 1.12, e, 0.05, e + 0.09, 0.6, e + 0.16, 0.05]); };
      E.forEach(function (n) { if (n < 0) return; var s = n < d ? -1 : 1, q = G.k[n], gu = abump(t, 1.12, 1.18, 1.22, 1.32); flput(c, G, n, lone ? 1 : wk, t, t < 1.14 ? [-s * 0.9, 0.1] : [0, 0], { x: q.x + s * 9 * pull, r: s * 5 * pull, sx: 1 + 0.06 * gu, sy: 1 - 0.03 * gu }); });
      var e1 = one ? ends[1] : ends[0], RR = 50 * akf(t, [0.38, 0, 0.52, 1.08, 0.58, 1, e1 + 0.18, 1, Math.min(1.42, e1 + 0.34), 0]); E.forEach(function (n) { if (n >= 0) { var M = mo(n); bdmouth(c, M[0], M[1], RR, op(e1), "b"); } });
      var zg = [[-9, -0.76], [8, -0.42], [-10, -0.22], [9, 0.02], [-8, 0.24], [10, 0.46], [-7, 0.8]], hp = [];
      if (t < TR) flput(c, G, d, S(t, 0.02, 0.14), t, [lone && t < 0.4 ? sd : Math.sin(t * 34), 0.2], { x: k.x + (1.4 + 2 * tug) * Math.sin(t * 66) * S(t, 0.16, 0.24), sx: 1 + 0.2 * tug, sy: 1 - 0.07 * tug, in: function (c, w, h) { if (tug > 0.35) { var u = S(tug, 0.35, 1), P = zg.map(function (q) { return [q[0], q[1] * h * 0.62]; }).slice(0, 2 + Math.round(5 * u)); KIT.trail(c, P, "#4a0710", 3 + 9 * u); KIT.trail(c, P, BD.r, 1 + 5 * u); } } });
      else for (h = 0; h < 2; h++) { var M = mo(eat[h]), v = Math.max(0, t - TR - dl[h]), en = ends[h] - TR - dl[h], u = KIT.ez(Math.min(1, v / en)), s = h ? 1 : -1, z = 1 - 0.76 * u, tw = 9 * Math.sin(t * 52 + h) * (1 - u * 0.4), ox = s * k.w * 0.24 * z, x = k.x + s * 6 + (M[0] - k.x - s * 6) * u - ox * u, y = k.y + (M[1] - k.y) * u - 26 * Math.sin(u * 3.1416); hp[h] = [x + ox, y, z]; if (t < ends[h]) flput(c, G, d, 1, t, [s, Math.sin(t * 40)], { x: x, y: y, z: z, r: tw + s * 16 * u, clip: function (c, w, H) { zg.forEach(function (q, n) { c[n ? "lineTo" : "moveTo"](q[0] - s, q[1] * H); }); c.lineTo(s * w, 0.8 * H); c.lineTo(s * w, -0.8 * H); c.closePath(); }, in: function (c, w, H) { c.beginPath(); KIT.trail(c, zg.map(function (q) { return [q[0], q[1] * H * 0.6]; }), "#7a0b16", 9); KIT.trail(c, zg.map(function (q) { return [q[0] + s * 2, q[1] * H * 0.6]; }), BD.r, 4); } }); }
      for (h = 0; h < 2; h++) { if (E[h] < 0) continue; var s = h ? 1 : -1, q = G.k[E[h]], X = q.x + s * 9 * pull - s * (q.w / 2 - 6); [-0.3, 0.02, 0.33].forEach(function (m, n) { var A = [X, q.y + m * q.h * 0.8], w = up(t, 0.1 + la + 0.035 * n, 0.27 + la * 0.8 + 0.035 * n) * (1 - S(t, 0.84, 0.94)), P = hp[h] ? [hp[h][0] + s * k.w * 0.1 * hp[h][2], hp[h][1] + m * k.h * 0.7 * hp[h][2]] : [k.x + s * k.w * 0.24 * (1 + 0.2 * tug), k.y + m * k.h * 0.86]; farm(c, [A, [(A[0] + P[0]) / 2, (A[1] + P[1]) / 2 - 14 * (1 - tug) * (n - 0.6)], P], w, 12); }); }
      E.forEach(function (n) { if (n >= 0) { var M = mo(n); bdmouth(c, M[0], M[1], RR, op(e1), "f"); } });
      DEALH.glow(c, t, TR, k.x, k.y, 110, "255,90,80", 0.24); [[0, -46, 0], [4, 2, 0.02], [-5, 50, 0.04]].forEach(function (q) { DEALH.drops(c, t, TR + q[2], k.x + q[0], k.y + q[1], 40, 6, "#e01f2a", 0.5); }); bddrops(c, t, TR, k.x, k.y, 18, 170, 0.52, 60); E.forEach(function (n, h) { if (n < 0) return; var M = mo(n); bddrops(c, t, e1, M[0], M[1], 11, 110, 0.4); bddrops(c, t, e1 + 0.16, M[0], M[1], 7, 80, 0.36); });
    } },
};

/* ---------- Greed ---------- */
function sold(c, x, y, z, a, r) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(r / 57.3); c.scale(z, z); drr(c, -58, -25, 116, 50, 8); c.lineWidth = 11; c.strokeStyle = BA.o; c.stroke(); c.lineWidth = 5.4; c.strokeStyle = GD.g; c.stroke(); c.font = "900 38px Alegreya, Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 8; c.strokeStyle = BA.o; c.strokeText("SOLD", 0, 2); c.fillStyle = GD.g; c.fillText("SOLD", 0, 2); c.restore(); }
/* the same bar as a lump of lead, painted once */
function glead(k, K) { var p = dpic(k, K), v, c; if (k.lead && k.lead.p === p) return k.lead.v; v = document.createElement("canvas"); v.width = p.width; v.height = p.height; c = v.getContext("2d"); c.drawImage(p, 0, 0); [["saturation", "#777"], ["multiply", "#8790a3"]].forEach(function (q) { c.globalCompositeOperation = q[0]; c.fillStyle = q[1]; c.fillRect(0, 0, v.width, v.height); }); c.globalCompositeOperation = "destination-in"; c.drawImage(p, 0, 0); k.lead = { p: p, v: v }; return v; }
/* a wide painter's brush without a hand; x, y = tips of the bristles, H = width of the brush, e = how far the bristles bend */
function gbrush(c, x, y, H, z, r, e) {
  c.save(); c.translate(x, y); c.rotate(r / 57.3); c.scale(z, z); var i, n = 8, s = H / n, B = -8 - 16 * e;
  var tip = function () { c.beginPath(); c.moveTo(48, -H * 0.42); c.quadraticCurveTo(18, -H / 2, B, -H / 2 + 4); for (i = 0; i < n; i++) { c.lineTo(B - 7 * KIT.rnd(i * 2.3), -H / 2 + (i + 0.55) * s); c.lineTo(B + 6, -H / 2 + (i + 1) * s - 2); } c.quadraticCurveTo(18, H / 2, 48, H * 0.42); c.closePath(); }; tip(); c.fillStyle = "#e9d3a0"; c.fill(); c.save(); c.clip(); c.fillStyle = GD.g; c.fillRect(-40, -H, 58, 2 * H); c.fillStyle = "#fff0a8"; c.fillRect(-40, -H, 26, 2 * H); [-0.3, -0.1, 0.12, 0.31].forEach(function (q) { KIT.trail(c, [[4, q * H * 1.1], [52, q * H]], "rgba(90,50,10,.45)", 3); }); c.restore(); tip(); c.lineWidth = 4; c.strokeStyle = BA.o; c.stroke();
  drr(c, 44, -H * 0.45, 26, H * 0.9, 5); c.fillStyle = "#aeb6c4"; c.fill(); c.lineWidth = 4; c.stroke(); c.fillStyle = "#e4e9f0"; c.fillRect(50, -H * 0.42, 5, H * 0.84);
  c.beginPath(); c.moveTo(70, -H * 0.3); c.quadraticCurveTo(92, -H * 0.26, 100, -15); c.lineTo(188, -11); c.quadraticCurveTo(206, 0, 188, 11); c.lineTo(100, 15); c.quadraticCurveTo(92, H * 0.26, 70, H * 0.3); c.closePath(); c.fillStyle = GD.r; c.fill(); c.lineWidth = 4; c.stroke(); KIT.trail(c, [[104, -6], [180, -4]], "rgba(255,255,255,.4)", 4); eoval(c, 184, 0, 4.5, 4.5, BA.o); c.restore();
}
DL.greed = {
  draw: { hit: 0.7, w: "Fool's gold: dull bars of lead thud into your hand. A brush paints itself across them in one stroke, and they shine like solid gold. It missed a corner, so it darts back and dabs it. Nobody saw that.",
    fx: function (c, t, G) {
      var b = box(G, G.N), x0 = b[0], x1 = b[1], last = G.k[G.N[G.N.length - 1]], y = last.y, h = last.h, A = 0.44, Z = 0.94, D = 1.1, u = S(t, A, Z), X = x0 - 24 + (x1 - x0 + 56) * u, cor = [last.x + last.w / 2, y + h / 2], dab = up(t, D, D + 0.05);
      G.N.forEach(function (i, j) {
        var k = G.k[i], T = 0.06 + 0.07 * j, H = T + 0.17, f = S(t, T, H), o = t - H, q = { y: k.y - 330 * (1 - f * f), r: (j % 2 ? 5 : -6) * (1 - f) }; if (t < T) return;
        if (o > 0) { q.y += 9 * Math.exp(-o * 16) * Math.cos(o * 34); q.sy = 1 - 0.05 * Math.exp(-o * 18); }
        var X0 = X - k.x, all = X0 > k.w / 2 + 30, own = i === G.N[G.N.length - 1] && dab < 1, cx = k.w / 2, cy = k.h / 2;
        if (!all) dput(c, G, i, Object.assign({ pic: glead(k, G.K) }, q));
        if (X0 > -k.w / 2 - 14) {
          q.clip = function (c, w, H) { var n = 9, m; c.moveTo(-w, -H); for (m = 0; m <= n; m++) { var yy = -H / 2 - 14 + ((H + 28) * m) / n; c.lineTo(X0 - (all ? 0 : 4 + 15 * KIT.rnd(m * 3.1)), yy); c.lineTo(X0 - (all ? 0 : 4 + 15 * KIT.rnd(m * 3.1)), yy + (H + 28) / n); } c.lineTo(-w, H); c.closePath();};
          /* fresh paint is bright and wet, then it dries */
          q.tint = ["#fff2a6", 0.62 * (1 - S(t, A + (Z - A) * (k.x - x0) / (x1 - x0), A + 0.34 + (Z - A) * (k.x - x0) / (x1 - x0)))]; dput(c, G, i, q);
          /* the corner it missed */
          if (own) { var s = 1 - dab; dput(c, G, i, { pic: glead(k, G.K), clip: function (c) { c.rect(-k.w, -k.h, k.w + X0, 2 * k.h); c.clip(); c.beginPath(); c.moveTo(cx + 9, cy + 9); c.lineTo(cx + 9, cy - 58 * s); c.quadraticCurveTo(cx - 8 * s, cy - 30 * s, cx - 24 * s, cy - 30 * s); c.quadraticCurveTo(cx - 38 * s, cy - 16 * s, cx - 62 * s, cy + 9); c.closePath(); } }); }
        }
        cdust(c, t, H, k.x, G.B - 10, 7, 74, 0.42);
      });
      /* light runs over the finished gold */
      var g = S(t, 1.2, 1.42); if (g > 0 && g < 1) G.N.forEach(function (i, j) { var k = G.k[i], v = Math.max(0, Math.min(1, g * 1.5 - 0.22 * j)), w = -k.w + 2 * k.w * v; c.save(); c.translate(k.x, k.y); c.beginPath(); c.rect(-k.w / 2, -k.h / 2, k.w, k.h); c.clip(); sfil(c, "M" + (w + 34) + " " + -k.h / 2 + "h24L" + (w - 10) + " " + k.h / 2 + "h-24Z", "rgba(255,255,238,.7)", 0); c.restore(); });
      G.N.forEach(function (i, j) { var k = G.k[i]; gdspark(c, t, 1.2 + 0.05 * j, k.x + k.w / 2 - 10, k.y - k.h / 2 + 10, 26, 0.28); });
      /* one drop too many */
      var d = t - D - 0.05; if (d > 0 && d < 0.34) { var l = 30 * S(d, 0, 0.13), fy = d > 0.13 ? 900 * (d - 0.13) * (d - 0.13) : 0; c.beginPath(); c.moveTo(cor[0] - 20, cor[1] - 14 + fy); c.quadraticCurveTo(cor[0] - 23, cor[1] - 14 + l + fy, cor[0] - 16, cor[1] - 14 + l + fy); c.quadraticCurveTo(cor[0] - 9, cor[1] - 14 + l + fy, cor[0] - 12, cor[1] - 14 + fy); c.closePath(); c.fillStyle = GD.g; c.fill(); c.lineWidth = 2.6; c.strokeStyle = BA.o; c.stroke(); }
      /* the brush: one stroke, a short stop, back for the corner, gone */
      if (t > 0.32 && t < 1.42) { var back = up(t, 0.97, D), out = S(t, 1.17, 1.4), q, r, z; q = t < A ? [X - 190 * (1 - up(t, 0.32, A)), y - 60 * (1 - up(t, 0.32, A))] : [X + (cor[0] + 2 - X) * back, y + (cor[1] - 20 - y) * back - 34 * abump(t, 0.95, 1.0, 1.02, 1.09)]; r = 5 * Math.sin(u * 6.28) + 34 * back; z = 1 - 0.56 * back; gbrush(c, q[0] + 330 * out * out, q[1] - 330 * out * out, h + 22, z, r - 20 * out, t > A && t < Z ? 1 : 0.35); }
      for (var n = 0; n < 4; n++) { var T = A + 0.1 + 0.1 * n, o = t - T; if (o > 0 && o < 0.4) { var dx = x0 + (x1 - x0) * (0.18 + 0.21 * n), dy = y - h / 2 - 4 - 150 * o + 620 * o * o; eoval(c, dx + 60 * o, dy, 5.6, 6.4, BA.o); eoval(c, dx + 60 * o, dy, 3.6, 4.4, GD.g); } }
    } },
  disc: { hit: 0.36, w: "A heavy golden stamp marks the card SOLD. The card snaps into a strongbox, the lid slams shut, and the box drops away with a clink.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], T = 0.32, bu = up(t, 0.46, 0.66), dn = 220 * Math.pow(S(t, 1.14, 1.42), 2), z = 2.05, bx = k.x, by = G.B - 12 + 130 * (1 - bu) + dn, o = up(t, 0.62, 0.72) * (1 - S(t, 0.96, 1.03)), f = S(t, 0.7, 0.98), sh = 4 * abump(t, 1.02, 1.04, 1.06, 1.14), sq = 6 * abump(t, T, T + 0.02, T + 0.05, T + 0.14);
      if (bu > 0 && dn < 215) gdbox(c, bx, by + sh, z, o); var y = k.y + sq - 150 * up(t, 0.42, 0.7) + 268 * f * f, zz = 1 - 0.56 * up(t, 0.42, 0.72); if (f < 1) { c.save(); if (bu > 0.5) { c.beginPath(); c.rect(0, 0, G.W, by - 31 * z); c.clip(); } dput(c, G, i, { y: y, z: zz, r: -5 * up(t, 0.42, 0.6) }); if (t > T) sold(c, k.x, y, zz * (1 + 0.16 * (1 - S(t, T, T + 0.14))), 1, -16 - 5 * up(t, 0.42, 0.6)); c.restore(); }
      gdblow(c, t, T, k.x, k.y + 14, 2.1); gdburst(c, t, 1.03, bx, by - 70, 8, 110, 34, 0.42); cdust(c, t, 1.02, bx, G.B - 10, 8, 90, 0.4);
    } },
};

/* ---------- Momentum ---------- */
/* everything in the frame of the card, turned by r degrees round the foot of its pole */
function mast(c, k, r, x, y, fn) { c.save(); c.translate(k.x - k.w / 2 + (x || 0), k.y + k.h / 2 + 11 + (y || 0)); c.rotate((r * Math.PI) / 180); c.translate(0, -k.h - 11); fn(); c.restore(); }
/* a ribbon of wind that blows from x0 to x1 */
function blow(c, t, T, D, x0, x1, y, w, m) { var h = S(t, T, T + D), l = S(t, T + D * 0.34, T + D * 1.3), P = [], n, v; if (h - l < 0.05) return; for (n = 0; n <= 20; n++) { v = l + ((h - l) * n) / 20; P.push([x0 + (x1 - x0) * v, y + 13 * Math.sin(v * 9 + m * 2)]); } vlband(c, P, w); }
DL.momentum = {
  draw: { hit: 0.82, w: "Bare flag poles shoot in like spears and stick in their places, quivering. A gust sweeps through, and one flag after another snaps open. The wave runs out through its tail, and it hangs still.",
    fx: function (c, t, G) {
      var b = box(G, G.N), X0 = b[0] - 190, X1 = b[1] + 190, y = G.k[0].y;
      [[-66, 25, 0.44], [58, 22, 0.52]].forEach(function (q, m) { blow(c, t, q[2], 0.44, X0, X1, y + q[0], q[1], m); });
      G.N.forEach(function (i, j) {
        var k = G.k[i], A = 0.05 + 0.08 * j, H = A + 0.15, T = 0.58 + 0.12 * j, f = S(t, A, H), v = t - H, o = t - T, q = 0, fly = 1 - f; if (t < A) return;
        if (v > 0) q = 7 * Math.sin(v * 46) * Math.exp(-v * 8); if (o > 0) q += 5 * Math.sin(o * 15) * Math.exp(-o * 7); q *= 1 - S(t, 1.3, 1.45);
        mast(c, k, fly > 0 ? 24 : q, -150 * fly, -330 * fly, function () {
          if (fly > 0) { [-7, 6].forEach(function (s, n) { vlzip(c, s, -190 + 40 * n, s, 40, 5, n ? VL.g : VL.w); }); }
          if (o > 0) { var on = o / 0.2, out = S(o, 0.22, 0.62), am = 15 * Math.exp(-o * 2.2) * (1 - S(t, 1.26, 1.44));
            vlcloth(c, G, i, { e: function (u) { var w = up(on, 0.55 * u, 0.55 * u + 0.45); return w + 0.09 * abump(o, 0.12 + 0.08 * u, 0.2 + 0.08 * u, 0.22 + 0.08 * u, 0.36 + 0.08 * u); }, y: function (u) { var g = Math.max(0, Math.min(1, (u - out * 1.25) / 0.25 + 1)); return am * u * g * Math.sin(u * 8.5 - o * 24); } }); }
          vlpole(c, k.h);
        });
        if (t > H) vlskid(c, t, H, k.x - k.w / 2 + 4, G.B - 4, -1, 0.85);
      });
      [[-14, 30, 0.5], [92, 18, 0.62]].forEach(function (q, m) { blow(c, t, q[2], 0.4, X0, X1, y + q[0], q[1], m + 3); });
    } },
  disc: { hit: 0.6, w: "The wind picks up and the flag flaps harder and harder, until it rips off its pole and whirls away. The bare pole quivers for a moment, then tips over and drops.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], R = 0.6, o = t - R, g = S(t, 0, R), fall = S(t, 1.06, 1.46), l = k.x - k.w / 2, lean = 9 * g * g + 1.6 * g * Math.sin(t * 40), am = 13 * g * g, ph = 15 * t + 14 * t * t;
      if (o > 0) lean = 9 * Math.cos(o * 34) * Math.exp(-o * 6);
      blow(c, t, 0.04, 0.5, l - 170, l + 420, k.y - 52, 17, 0); blow(c, t, 0.3, 0.42, l - 190, l + 520, k.y + 46, 26, 1);
      mast(c, k, lean + 62 * fall * fall, 0, 190 * fall * fall, function () {
        if (o <= 0) vlcloth(c, G, i, { e: function (u) { return 1 - 0.07 * g * u; }, y: function (u) { return am * Math.pow(u, 0.7) * Math.sin(u * 7.5 - ph) - 7 * g * u; } });
        else [16, k.h - 18].forEach(function (y, n) { var w = 4 * Math.sin(t * 30 + n); skfill(c, [[3, y - 5], [15, y - 7 + w * 0.4], [13, y - 1 + w * 0.6], [22, y + 2 + w], [12, y + 6 + w * 0.5], [14, y + 12 + w * 0.6], [3, y + 11]], 0, "#2e8fd6", 2.6); });
        vlpole(c, k.h);
      });
      if (o > 0 && o < 0.62) {
        var n;
        for (n = 0; n < 5; n++) { var q = S(o, 0, 0.3 + 0.05 * n), a = -0.9 + 0.4 * n; if (q >= 1) continue; c.save(); c.translate(l + 14 + (70 + 26 * n) * q, k.y - 70 + 34 * n + 60 * Math.sin(a) * q); c.rotate(q * 9 + n); c.scale(1 - 0.5 * q, 1 - 0.5 * q); skfill(c, [[-8, -5], [7, -7], [3, 1], [9, 6], [-6, 7]], 0, n % 2 ? "#ffd257" : "#3aa0e6", 2.4); c.restore(); }
        var u = o / 0.62, x = 30 * S(o, 0, 0.1) + 620 * u * u, y = -34 * u - 210 * u * u; c.save(); c.translate(k.x + x, k.y + y); c.rotate(0.16 + 1.1 * u + 1.9 * u * u); c.scale(1 - 0.2 * u, (1 - 0.2 * u) * Math.cos(2.2 * u * u)); c.translate(-k.w / 2, -k.h / 2);
        var yy = function (v) { return (13 + 9 * u) * Math.sin(v * 6.4 - ph) * (0.45 + 0.55 * v); };
        vlcloth(c, G, i, { x0: 10, sh: 0.6, e: function (v) { return 0.93 - 0.24 * u * (0.5 + 0.5 * Math.sin(v * 8 - t * 20)); }, y: yy });
        /* the torn edge */ var P = []; for (n = 0; n <= 10; n++) P.push([(n % 2 ? 2 : 11) + 3 * rnd(n + 4), 2 + ((k.h - 6) * n) / 10 + yy(0)]); P = P.concat([[14, k.h - 4 + yy(0)], [14, 2 + yy(0)]]); c.beginPath(); P.forEach(function (p, m) { c[m ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath(); c.fillStyle = "#2378b8"; c.fill(); skline(c, P.slice(0, 11), BA.o, 3); c.restore();
      }
      blow(c, t, 0.44, 0.4, l - 190, l + 620, k.y - 4, 34, 2); if (t > R) DEALH.glow(c, t, R, l + 20, k.y, 90, "214,251,241", 0.18);
    } },
};

/* ---------- Fate ---------- */
/* the card in strips that stand out of line by jumps; q.on(n) = is this strip still there, q.e = coloured edges */
function strips(c, G, i, f, amp, q) { var k = G.k[i], L = ftstrips([0, -k.h / 2, 0, k.h], f, amp, q.n || 8), z = q.z || 1; L.forEach(function (s, n) { if (q.on && !q.on(n)) return; dput(c, G, i, { x: k.x + (q.x || 0) + s[2] * (q.k ? q.k(n) : 1) * (Math.abs(s[2]) < 1 && q.k ? 0 : 1) + (q.k ? (n % 2 ? 1 : -1) * 16 * q.k(n) : 0), z: z, clip: function (c, w) { var m = q.m || 0, y0 = s[0] - (n ? 0 : m); c.rect(-w / 2 - 9 - m, y0, w + 18 + 2 * m, s[1] - y0 + (n === L.length - 1 ? m : 0.6)); }, in: function (c, w) { if (!q.e) return; c.save(); c.globalAlpha *= q.e; c.fillStyle = FT.p; c.fillRect(-w / 2 - 8, s[0], 8, s[1] - s[0]); c.fillStyle = FT.b; c.fillRect(w / 2, s[0], 8, s[1] - s[0]); c.restore(); } }); }); }
/* the wrong cards of the draw: the card of every other deck and a Treasure card, without words (his wish), each a small still picture that is painted once and kept (about half a MB each).
   They are painted one by one when the scene opens (warm), so that nothing has to be painted while they flip by. */
var FQ = [], FQZ = 1.6;
function fqlist() { if (!FQ.length) Object.keys(SKIN).forEach(function (d) { if (d !== "fate" && CARDS[d]) FQ.push({ dk: d, w: 134, h: 182, x: 0, y: 0, C: { n: "", p: "", t: "", col: CARDS[d].own, b: CARDS[d].b ? [""] : ["", ""] } }); }); return FQ; }
function fqwarm() { var L = fqlist().filter(function (k) { return !k.pic; }), go = function () { var k = L.shift(); if (!k) return; dpic(k, FQZ); setTimeout(go, 30); }; go(); }
DL.fate = {
  draw: { hit: 0.95, w: "In each place the cards of all the other decks and a Treasure card flicker by, without words and broken into strips. One sticks as if you had drawn it, time jumps back through the cards before it, and it runs again until it stops at your Fate card.",
    warm: fqwarm,
    fx: function (c, t, G) {
      var f = Math.floor(t * 14), L = fqlist(), n = L.length, one = 0;
      /* a new order for every draw */ if (!G.fo || t < G.ft) G.fo = L.map(function (q, i) { return [Math.random(), i]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (q) { return q[1]; }); G.ft = t;
      G.N.forEach(function (i, j) {
        var k = G.k[i], E = 0.92 + 0.12 * j, st = t > 0.44 + 0.03 * j && t < 0.62 + 0.03 * j, bk = t > 0.62 + 0.03 * j && t < 0.72 + 0.03 * j, a = S(t, 0.02 * j, 0.06 + 0.02 * j); if (t < 0.02 * j) return;
        if (t < E) {
          var b0 = 0.44 + 0.03 * j, b1 = b0 + 0.18, f0 = Math.floor(b0 * 14), m = t < b0 ? f : st ? f0 : bk ? f0 - 1 - Math.floor((t - b1) * 28) : f, q = L[G.fo[(m + j * 6 + n) % n]];
          /* at most one picture is painted in a frame; until its own is there a place shows one that is ready */ if (!q.pic && one++) q = L.filter(function (z) { return z.pic; })[j] || q;
          q.x = k.x; q.y = k.y; c.save(); c.globalAlpha *= a; if (Math.abs(k.w - q.w) > 1 || Math.abs(k.h - q.h) > 1) { c.translate(k.x, k.y); c.scale(k.w / q.w, k.h / q.h); c.translate(-k.x, -k.y); }
          strips(c, { k: [q], K: FQZ }, 0, f + i * 3, st ? 0.12 + 0.5 * S(t, b1 - 0.06, b1) : bk ? 0.5 : 0.22, { n: 5, e: st ? 0.5 : 0.9, m: SKM }); c.restore();
          if (bk) { c.save(); c.globalAlpha *= 0.85; [-1, 1].forEach(function (s) { sfil(c, "M" + (k.x + 4 + s * 17 + 14) + " " + (k.y - 20) + "L" + (k.x + 4 + s * 17 - 16) + " " + k.y + "L" + (k.x + 4 + s * 17 + 14) + " " + (k.y + 20) + "Z", FT.w, 4); }); c.restore(); } }
        else { var v = S(t, E, E + 0.3); if (v < 1) strips(c, G, i, f + i * 4, 0.8 * (1 - v), { e: 1 - v }); else dput(c, G, i); DEALH.glow(c, t, E, k.x, k.y, 130, "255,208,234", 0.22); }
      });
    } },
  disc: { hit: 0.6, w: "The card slips apart in strips with pink and blue edges. They jump further and further out of line and switch off one by one, like a bad picture.",
    fx: function (c, t, G) {
      var i = G.d, k = G.k[i], f = Math.floor(t * 14), A = S(t, 0.06, 0.95), ord = [3, 6, 1, 7, 4, 0, 5, 2], n; if (t < 0.06) { dput(c, G, i); return; }
      strips(c, G, i, f, 0.35 + 2.1 * A, { e: Math.min(1, A * 4), k: function (n) { return 0.3 + 1.5 * A; }, on: function (n) { var T = 0.56 + ord[n] * 0.09; return t < T || (t < T + 0.1 && f % 2); } });
      for (n = 0; n < 8; n++) { var T = 0.56 + ord[n] * 0.09 + 0.06, u = S(t, T, T + 0.14); if (u > 0 && u < 1) { var y = k.y - k.h / 2 + (k.h * (n + 0.5)) / 8, w = k.w * (1 - u) * 0.9; c.save(); c.globalAlpha *= 1 - u * 0.5; c.fillStyle = n % 2 ? FT.b : FT.p; c.fillRect(k.x - w / 2, y - 3.4 * (1 - u), w, 6.8 * (1 - u)); c.fillStyle = "#fff"; c.fillRect(k.x - w / 2, y - 1.4, w, 2.8); c.restore(); } }
    } },
};
DEALH.add(DL);
})();
