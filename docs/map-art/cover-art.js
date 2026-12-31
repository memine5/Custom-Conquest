/* ===== What lies over the map: fog, smoke of the Smoke deck, and captured sea (one copy for the review page and the game, see src/js/998-map-look.js) =====
   Marks on a space of M.cells: fog 1 = not seen yet, smk = colour of the player whose smoke covers it, see 1 = this player may look through that smoke
   (their own), o on a sea space = who captured it.
   seaPaint = captured sea: one border around all touching sea spaces of a kingdom, a big buoy on every space. mapArt calls it before the scenery.
   coverPaint = fog and smoke, over everything else. In the game it gets a canvas of its own above the map, painted again only when a space changes.
   fogPart(c, q, u) = the clouds of a space that is seen for the first time, u from 0 to 1 (half a second), then nothing moves. */
/* the corners of every space (q.v, q.dir) and all borders: {a, b, c: [numbers of the two spaces]} */
function mapEdges(C) {
  var E = {};
  C.forEach(function (q, n) {
    /* a sea space can have an island in it: its longest line is the outside (q.v), the others are holes (q.hs) */
    var L = q.d.split("M").filter(function (s) { return s.trim(); }).map(function (d) {
      var p = d.replace(/Z/g, "").split("L").map(function (s) { return s.trim().split(" ").map(Number); }), i, l = p[p.length - 1], A = 0;
      if (Math.abs(l[0] - p[0][0]) + Math.abs(l[1] - p[0][1]) < 0.3) p.pop();
      for (i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length], f = a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]), key = f ? a + "|" + b : b + "|" + a; A += a[0] * b[1] - b[0] * a[1]; (E[key] = E[key] || { a: a, b: b, c: [] }).c.push(n); }
      return [p, A];
    }).sort(function (a, b) { return Math.abs(b[1]) - Math.abs(a[1]); });
    q.v = L[0][0]; q.dir = L[0][1]; q.hs = L.length > 1 ? L.slice(1).map(function (z) { return z[0]; }) : null;
  });
  return Object.keys(E).map(function (k) { return E[k]; });
}
var cvPoly = function (c, q) { var one = function (v) { v.forEach(function (z, i) { i ? c.lineTo(z[0], z[1]) : c.moveTo(z[0], z[1]); }); c.closePath(); }; one(q.v); if (q.hs) q.hs.forEach(one); };
/* is a space near the part that is painted (P = [x, y, w, h], nothing = the whole piece of map) */
var cvNear = function (q, P, d) { return !P || (q.p[0] > P[0] - d && q.p[0] < P[0] + P[2] + d && q.p[1] > P[1] - d && q.p[1] < P[1] + P[3] + d); };
/* light, ground, shade, line */
var CLOUD = { land: ["#fbf7f0", "#e9e2db", "#cfc5c1", "#857d8a"], sea: ["#dcebf3", "#bfd5e2", "#9db9cb", "#5f7f97"], veil: ["#a49db4", "#8a839d", "#6b6580", "#39334a"], smoke: ["#7b6d92", "#50435f", "#3a3049", "#1c1428"] };

/* a cloud: three or four big bumps on a flat foot; s = size, k = which one */
function cloudBumps(k, s) { var m = mapRnd(k) < 0.5 ? -1 : 1; return [[-13 * m, 1, 7], [-3 * m, -4, 10.5], [9 * m, -1, 8.6], [17 * m, 3, 5]].map(function (b) { return [b[0] * s, b[1] * s, b[2] * s]; }); }
function cloudDraw(c, x, y, k, s, col) {
  var B = cloudBumps(k, s), go = function (dx, dy, g, f) { c.beginPath(); B.forEach(function (b) { c.moveTo(x + b[0] + dx + b[2] + g, y + b[1] + dy); c.arc(x + b[0] + dx, y + b[1] + dy, Math.max(0.1, b[2] + g), 0, 6.283); }); c.fillStyle = f; c.fill(); };
  go(0.8, 2.8 * s, 0.2, col[2]); go(-0.4, -0.4 * s, -0.3, col[0]);
}
/* the bumps along the outside of a covered area, big and small ones in turn: [x, y, radius, number of the space] */
function coverRim(C, E, is) {
  var R = [];
  E.forEach(function (e) {
    var a = e.c[0], b = e.c[1]; if (b === undefined || !!is(C[a]) === !!is(C[b])) return;
    var dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1], L = Math.hypot(dx, dy) || 1, n0 = is(C[a]) ? a : b, p = C[n0].p, m = -dy * (p[0] - e.a[0]) + dx * (p[1] - e.a[1]) > 0 ? 1 : -1, n = Math.max(1, Math.round(L / 13));
    /* the bigger a bump, the further inside its middle lies: nothing reaches more than about 7 over the border */
    for (var i = 0; i <= n; i++) { var u = i && i < n ? (i + 0.5 * (mapRnd(L * 9 + i) - 0.5)) / n : i / n, x = e.a[0] + dx * u, y = e.a[1] + dy * u, r = i && i < n ? 7 + 7 * mapRnd(x * 3 + y * 7) : 6.5 + 3 * mapRnd(x * 3 + y * 7), k = i && i < n ? Math.max(0, r - 7.5) * m : 0; R.push([x - (dy / L) * k, y + (dx / L) * k, r, n0]); }
  });
  return R;
}
/* one closed blanket over a group of spaces. edge = colour of an extra line around it (smoke) */
function coverBlanket(c, C, E, is, colOf, edge) {
  var R = coverRim(C, E, is), L = C.filter(is), dots = function (g, f) { c.fillStyle = f; c.beginPath(); R.forEach(function (r) { c.moveTo(r[0] + r[2] + g, r[1]); c.arc(r[0], r[1], r[2] + g, 0, 6.283); }); c.fill(); };
  var all = function (g, f) { c.fillStyle = f; c.beginPath(); L.forEach(function (q) { cvPoly(c, q); }); c.fill(); dots(g, f); };
  if (!L.length) return;
  c.save(); c.translate(1.6, 3.8); all(1, "rgba(20,14,30,.28)"); c.restore();
  if (edge) { dots(4.6, MAPINK); dots(3.3, edge); }
  dots(1.3, colOf(L[0])[3]);
  /* every space in its own colour, land warm, sea blue; the bumps are lit from above */
  R.forEach(function (r) { c.beginPath(); c.arc(r[0], r[1], r[2], 0, 6.283); c.fillStyle = colOf(C[r[3]])[2]; c.fill(); });
  R.forEach(function (r) { c.beginPath(); c.arc(r[0] - 0.4, r[1] - 1.7, r[2] - 0.7, 0, 6.283); c.fillStyle = colOf(C[r[3]])[0]; c.fill(); });
  c.save(); c.beginPath(); L.forEach(function (q) { cvPoly(c, q); }); c.clip();
  L.forEach(function (q) { c.beginPath(); cvPoly(c, q); c.fillStyle = c.strokeStyle = colOf(q)[1]; c.fill(); c.lineWidth = 0.8; c.stroke(); });
  /* the inner side of the rim: light bumps roll over into the blanket */
  R.forEach(function (r) { c.beginPath(); c.arc(r[0], r[1], r[2] - 0.6, 0, 6.283); c.fillStyle = colOf(C[r[3]])[0]; c.fill(); });
  c.restore();
}
/* the cloud of a space: [x, y, number, size]; one big one, not on every space and never twice the same */
function cloudSpots(q) { var n = Math.round(q.p[0] * 7 + q.p[1] * 13); if (mapRnd(n + 5) < 0.22) return []; return [[q.p[0] + 16 * (mapRnd(n) - 0.5), q.p[1] + 16 * (mapRnd(n + 3) - 0.5), n + 1, 1.05 + 0.6 * mapRnd(n + 7)]]; }

function coverPaint(c, M, E) {
  var C = M.cells; E = E || mapEdges(C);
  /* M.open = the map, M.box = the picture: at the edge of the map the clouds go on over the open sea and get dark with it */
  if (M.open) {
    var A = M.open, B = M.box, X0 = A[0] + 0.5, Y0 = A[1] + 0.5, X1 = A[0] + A[2] - 0.5, Y1 = A[1] + A[3] - 0.5;
    C = C.map(function (q) { return Object.assign({}, q, { v: q.v.map(function (z) { return [z[0] < X0 ? B[0] : z[0] > X1 ? B[0] + B[2] : z[0], z[1] < Y0 ? B[1] : z[1] > Y1 ? B[1] + B[3] : z[1]]; }) }); });
  }
  var fog = function (q) { return !!q.fog; }, kind = function (q) { return CLOUD[q.s ? "sea" : "land"]; }, lines = function (is, col, w) { c.beginPath(); E.forEach(function (e) { if (e.c.length > 1 && is(C[e.c[0]]) && is(C[e.c[1]])) { c.moveTo(e.a[0], e.a[1]); c.lineTo(e.b[0], e.b[1]); } }); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  /* smoke lies on the ground, fog above it */
  var K = {}; C.forEach(function (q) { if (q.smk && !q.fog) K[q.smk + (q.see ? "|" : "")] = 1; });
  Object.keys(K).forEach(function (k) {
    var see = /\|$/.test(k), o = k.replace("|", ""), is = function (q) { return !q.fog && q.smk === o && !!q.see === see; }, L = C.filter(is);
    if (!see) { coverBlanket(c, C, E, is, function () { return CLOUD.smoke; }, o); L.forEach(function (q) { cloudSpots(q).forEach(function (z) { cloudDraw(c, z[0], z[1], z[2], z[3], CLOUD.smoke); }); }); lines(is, "rgba(20,12,30,.45)", 1.5); return; }
    /* your own smoke: the same smoke on a sheet of its own, open in the middle of every space, so that you see what stands there */
    var T = c.getTransform(), cv = document.createElement("canvas"), t = cv.getContext("2d"); cv.width = c.canvas.width; cv.height = c.canvas.height; t.setTransform(T);
    coverBlanket(t, C, E, is, function () { return CLOUD.smoke; }, o);
    t.globalCompositeOperation = "destination-out";
    L.forEach(function (q) { t.save(); t.beginPath(); cvPoly(t, q); t.clip(); var G = t.createRadialGradient(q.p[0], q.p[1], 9, q.p[0], q.p[1], 31); G.addColorStop(0, "rgba(0,0,0,.94)"); G.addColorStop(0.55, "rgba(0,0,0,.8)"); G.addColorStop(1, "rgba(0,0,0,.12)"); t.fillStyle = G; t.fillRect(q.p[0] - 60, q.p[1] - 60, 120, 120); t.restore(); });
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 0.9; c.drawImage(cv, 0, 0); c.restore();
  });
  /* the grey mist of the Heart of Veils: thin enough to see the ground, no one can see who stands in it */
  if (C.some(function (q) { return q.veil && !q.fog; })) {
    var vl = function (q) { return !!q.veil && !q.fog; }, T2 = c.getTransform(), v2 = document.createElement("canvas"), u = v2.getContext("2d"); v2.width = c.canvas.width; v2.height = c.canvas.height; u.setTransform(T2);
    coverBlanket(u, C, E, vl, function () { return CLOUD.veil; }); C.filter(vl).forEach(function (q) { var n = Math.round(q.p[0] * 3 + q.p[1] * 5), s = mapRnd(n) < 0.5 ? -1 : 1; [[-9 * s, -7, 1.25], [10 * s, 11, 1.05]].forEach(function (z, i) { cloudDraw(u, q.p[0] + z[0], q.p[1] + z[1], n + i, z[2], CLOUD.veil); }); });
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 0.66; c.drawImage(v2, 0, 0); c.restore();
  }
  if (C.some(fog)) {
  coverBlanket(c, C, E, fog, kind);
  C.forEach(function (q) { if (q.fog) cloudSpots(q).forEach(function (z) { cloudDraw(c, z[0], z[1], z[2], z[3], kind(q)); }); });
  lines(fog, "rgba(62,66,92,.42)", 1.5);
  }
  if (M.open) { c.save(); c.globalCompositeOperation = "source-atop"; seaEdge(c, M.open, M.box); c.restore(); }
}
/* what everybody knows stays readable above the clouds: M.over = those of M.builds that are lairs and map events, only on the spaces that are covered.
   Afterwards the other painters may go on: nothing in M is changed for good. */
function overPaint(c, M, E) {
  var C = M.cells, B = M.over || [], H = C.filter(function (q) { return q.fog || (q.smk && !q.see) || q.veil; }); if (!B.length || !H.length) return;
  var D = { cells: C.map(function (q) { return Object.assign({}, q, { o: 0, inc: undefined }); }), builds: B, edges: E }, RM = rimTools(c, D.cells), all = [];
  c.save(); c.lineJoin = c.lineCap = "round"; c.beginPath(); H.forEach(function (q) { cvPoly(c, q); }); c.clip();
  eventGround(c, D, RM); markGround(c, D, RM); effectGround(c, D, E, RM); markItems(D, all); eventItems(D, E, all); effectItems(D, all, []); itemsPaint(c, all); chalkPaint(c, D, RM); c.restore();
}
/* the clouds of a space drift apart, grow a little thinner and are gone */
function fogPart(c, q, u) {
  var k = CLOUD[q.veil ? "veil" : q.s ? "sea" : "land"], e = 1 - (1 - u) * (1 - u), i;
  c.save();
  if (u < 0.5) { c.globalAlpha = 1 - u * 2; c.beginPath(); cvPoly(c, q); c.fillStyle = k[1]; c.fill(); }
  c.globalAlpha = Math.min(1, 1.9 * (1 - u));
  for (i = 0; i < 6; i++) { var a = i * 1.047 + mapRnd(q.p[0] + i) * 0.5, R = 11 + 24 * e; cloudDraw(c, q.p[0] + Math.cos(a) * R * 1.1, q.p[1] + Math.sin(a) * R * 0.85, i + q.p[0], 0.9 - 0.45 * e, k); }
  c.restore();
}

/* ---- captured sea ---- */
IT.buoy = { w: 9, h: 25, f: function (c, o) {
  var d = mapMix(o, "#1a1024", 0.35), l = mapMix(o, "#ffffff", 0.55);
  c.fillStyle = "rgba(6,30,50,.35)"; c.beginPath(); c.ellipse(1.5, 1.4, 12, 4, 0, 0, 6.283); c.fill();
  MP(c, "M-3.4-8L-1.6-19H1.6L3.4-8Z", "#f4ead6", 1.6); MP(c, "M-2.8-12L-2.2-15.6H2.2L2.8-12Z", o, 0);
  MP(c, "M-9-6C-9-10 9-10 9-6L7 0C4 2.6-4 2.6-7 0Z", o, 1.8); MP(c, "M3-8.7C6-8.4 9-7.6 9-6L7 0C5.6 1.4 3 2 1 2C3-1 4-5 3-8.7Z", d, 0); ML(c, "M-6.4-6.4C-4-7.6-1-7.8 1-7.7", l, 1.6);
  MP(c, "M-2.8-22a2.8 2.8 0 1 1 5.6 0a2.8 2.8 0 1 1-5.6 0Z", "#ffdf6b", 1.5);
  ML(c, "M-13 1.8C-10 0-8 3.6-5 2.6M5 3C8 4 10 0.4 13 2", "#dff7fb", 1.8);
} };
function seaPaint(c, M, E, k) {
  var C = M.cells, O = {}; C.forEach(function (q) { if (q.s && q.o) O[q.o] = 1; });
  Object.keys(O).forEach(function (o) {
    var is = function (n) { return n !== undefined && C[n].s && C[n].o === o; };
    /* the border runs into the border of the own land. Painted solid on a sheet of its own, then laid over the water a little see-through, so that corners do not get darker */
    var cv = document.createElement("canvas"), s = cv.getContext("2d"), X = [1e9, 1e9, -1e9, -1e9], P0 = M.part, B = M.box;
    /* the sheet is only as big as the captured water in the part that is painted */
    C.forEach(function (q, n) { if (is(n)) q.v.forEach(function (z) { X = [Math.min(X[0], z[0]), Math.min(X[1], z[1]), Math.max(X[2], z[0]), Math.max(X[3], z[1])]; }); });
    X = [Math.max(X[0] - 1, B[0], P0 ? P0[0] : -1e9), Math.max(X[1] - 1, B[1], P0 ? P0[1] : -1e9), Math.min(X[2] + 1, B[0] + B[2], P0 ? P0[0] + P0[2] : 1e9), Math.min(X[3] + 1, B[1] + B[3], P0 ? P0[1] + P0[3] : 1e9)]; if (X[2] <= X[0] || X[3] <= X[1]) return;
    var ox = Math.floor((X[0] - B[0]) * k), oy = Math.floor((X[1] - B[1]) * k); cv.width = Math.ceil((X[2] - X[0]) * k) + 1; cv.height = Math.ceil((X[3] - X[1]) * k) + 1; s.setTransform(k, 0, 0, k, -B[0] * k - ox, -B[1] * k - oy); s.lineJoin = s.lineCap = "round";
    s.beginPath(); C.forEach(function (q, n) { if (is(n)) cvPoly(s, q); }); s.clip();
    var P = new Path2D(); E.forEach(function (e) { if (is(e.c[0]) !== is(e.c[1]) && !e.c.some(function (n) { return !C[n].s && C[n].o === o; })) { P.moveTo(e.a[0], e.a[1]); P.lineTo(e.b[0], e.b[1]); } });
    [["#1d1520", 13], [mapMix(o, "#ffffff", 0.62), 11.2], [o, 8.4]].forEach(function (z) { s.strokeStyle = z[0]; s.lineWidth = z[1]; s.stroke(P); });
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 0.68; c.drawImage(cv, ox, oy); c.restore();
  });
}
/* one buoy on every space, so that they can be counted */
function seaBuoys(C, inside, n0) {
  var out = [];
  C.forEach(function (q, n) {
    if (!q.s || !q.o) return; if (n0 !== undefined) n = n0;
    var m = mapRnd(n * 3 + 1) < 0.5 ? -1 : 1;
    [[-m, -1]].forEach(function (d) {
      /* beside the ship in the middle if there is room for it, on one side or the other */
      for (var i = 0; i < 40; i++) { var z = [0.9, 0.78, 0.66, 0.6][Math.floor(i / 10)], g = i % 10 < 5 ? 1 : -1; for (var r = 40; r > (i < 39 ? 15 : 4); r -= 2) { var x = q.p[0] + d[0] * g * r, y = q.p[1] + 8 + d[1] * [6, -6, 14, -16, 22][i % 5]; if (inside(q, x - 9 * z, y, 6) && inside(q, x + 9 * z, y, 6) && inside(q, x, y - 25 * z, 4) && inside(q, x, y + 3, 4)) { out.push([x, y, "buoy", z, q.o]); return; } } }
    });
  });
  return out;
}
