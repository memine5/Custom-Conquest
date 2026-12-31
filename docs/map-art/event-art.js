/* ===== Map events (for review, not in the game yet) =====
   Kinds of M.builds: chalk {c: [spaces] or e: [pairs of spaces], s: sign} = announced only, a chalk drawing on the board;
   frost {c}, growth {c}, cinder {c}, tide {c} = lists of spaces that look like other land while the event runs (the spaces of a tide have s: 1);
   sunder {e: [pairs of spaces]} = a ridge of rock on the border between them; storm, crater, hoard, gate {o}, meteor = one space c.
   M.moon = the Blood Moon: dark red sea with the moon in it. A dungeon with q.open = The Open Vaults. lootGoblin() = the Treasure Goblin (needs UNITART).
   Mitch's rule: few big pieces, solid lines. */
/* ---- signs in chalk ---- */
var CHALKS = {
  frost: "M0-14V14M-12-7L12 7M12-7L-12 7M-4-12L0-8L4-12M-4 12L0 8L4 12M-13-1L-8-4.6L-8.6-10.4M13 1L8 4.6L8.6 10.4M13-1L8-4.6L8.6-10.4M-13 1L-8 4.6L-8.6 10.4",
  tide: "M-16 6C-10 6-10-8 0-8C7-8 8 1 2 1C-1 1-1.6-2 .4-3M-16 12C-11 7-7 7-3 11C1 15 6 7 10 10C12 11.4 14 12 16 11", growth: "M0 15C-3 6 4 1 0-6M0-6C-9-6-10-14-4-16C-1-12 0-10 0-6C4-9 9-9 11-15C14-7 7-2 0-6M1 5C-4 6-9 4-11-1C-6-2-1 0 1 5M1 3C6 4 11 2 12-3",
  cinder: "M-9 13C-16 4-7-1-7-9C-2-6 0-3 0 0C3-4 4-10 1-15C10-10 14 5 8 13C4 16-5 16-9 13M-3 12C-6 7 0 6 0 2C4 6 5 9 3 12", sunder: "M-17 11L-9-7L-5 0L1-14L7-1L11-7L17 11M-7 11L-4 5M4 11L6 4",
  storm: "M-14-13C-4-17 6-17 14-13M-12-7C-3-10 5-10 11-7M-8-1C-2-3 4-3 8-1M-4 5C0 4 3 4 6 5M0 10C2 9.6 3 9.6 5 10M2 15H3", star: "M0-15L4-4.6L15-4.4L6 2.6L9.4 13.4L0 7L-9.4 13.4L-6 2.6L-15-4.4L-4-4.6Z",
  gate: "M-11 14V-2C-11-18 11-18 11-2V14M-15 14H15M4-1C4-6-5-6-5 0C-5 5 3 5 2 1", goblin: "M-6-9C-3-7 3-7 6-9M-5-9C-16 0-14 14 0 14C14 14 16 0 5-9M-6-9L-9-15L-3-13L0-16L3-13L9-15L6-9M3-1C-4-4-6 3 0 4C6 5 3 10-4 8M0-4V11",
  boss: "M-13 10L-15-10L-7-2L0-14L7-2L15-10L13 10ZM-13 14H13", hoard: "M-14 14V0H14V14ZM-14 0C-14-12 14-12 14 0M-3-2H3V5H-3Z", meteor: "M-3 5A8 8 0 1 1-3 5.1M1-8L12-15M5-3L16-9M-3-10L4-16",
};
function chalkPaint(c, M, RM) {
  var C = M.cells;
  M.builds.forEach(function (b, n) {
    if (b.k !== "chalk") return;
    var line = function (P, w) { c.lineJoin = c.lineCap = "round"; c.strokeStyle = "rgba(20,14,30,.55)"; c.lineWidth = w + 2.6; c.stroke(P); c.strokeStyle = "rgba(255,252,240,.95)"; c.lineWidth = w; c.stroke(P); c.save(); c.translate(0.7, 0.8); c.setLineDash([1.2, 3.1, 4, 2.2]); c.strokeStyle = "rgba(150,146,150,.28)"; c.lineWidth = w * 0.45; c.stroke(P); c.restore(); };
    var mid = [0, 0], pts = [];
    if (b.e) { var P = new Path2D(); mapEdges(C).forEach(function (e) { if (e.c[1] === undefined || !b.e.some(function (q) { return (q[0] === e.c[0] && q[1] === e.c[1]) || (q[1] === e.c[0] && q[0] === e.c[1]); })) return; P.moveTo(e.a[0], e.a[1]); P.lineTo(e.b[0], e.b[1]); pts.push([(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]); }); line(P, 3.4); }
    else if (b.c.length > 1) { [[0, "rgba(20,14,30,.55)", 6], [0, "rgba(255,252,240,.95)", 3.4]].forEach(function (z) { RM.area(b.c, 3.4, 0, 7); c.strokeStyle = z[1]; c.lineWidth = z[2]; c.stroke(); }); RM.area(b.c, 4.4, 0.8, 7); c.setLineDash([1.4, 3.4, 5, 2.4]); c.strokeStyle = "rgba(150,146,150,.28)"; c.lineWidth = 1.4; c.stroke(); c.setLineDash([]); pts = b.c.map(function (i) { return C[i].p; }); }
    else pts = [C[b.c[0]].p];
    pts.forEach(function (p) { mid[0] += p[0] / pts.length; mid[1] += p[1] / pts.length; });
    var at = pts.slice().sort(function (p, q) { return Math.hypot(p[0] - mid[0], p[1] - mid[1]) - Math.hypot(q[0] - mid[0], q[1] - mid[1]); })[0], z = b.c && b.c.length > 3 ? 1.45 : 1;
    c.save(); c.translate(at[0], at[1]); c.rotate(-0.07); c.scale(z, z); c.fillStyle = "rgba(20,14,30,.34)"; c.beginPath(); c.arc(0, 0, 21, 0, 6.283); c.fill(); line(new Path2D(CHALKS[b.s]), 2.6); if (!b.e && b.c.length === 1) line(new Path2D("M22-1A22 21 0 1 1 20-9"), 2.4); c.restore();
  });
}

/* ---- things that stand ---- */
/* one end of an arch of vines, d = [half its span, height]; leaves as big as a house */
IT.vinearch = { w: 26, h: 34, f: function (c, o, d) {
  var x = d[0], h = d[1], P = [], i, t, leaf = function (a, b, r, s) { c.save(); c.translate(a, b); c.rotate(r); c.scale(s, s); MP(c, "M0 0C3-8 12-9 18-2C12 6 4 6 0 0Z", "#5fb84a", 1.5); MP(c, "M0 0C4 1 12 1 18-2C12 6 4 6 0 0Z", "#3d8a37", 0); ML(c, "M2-.4L14-2", "#2f6d25", 1.1); c.restore(); };
  c.fillStyle = "rgba(20,14,30,.26)"; c.beginPath(); c.ellipse(0, 3, x + 5, 4.6, 0, 0, 6.283); c.fill();
  for (i = 0; i <= 60; i++) { t = i / 60; P.push([-x + 2 * x * t, -h * Math.pow(Math.sin(t * 3.1416), 0.7), 5.4 - 1.7 * Math.sin(t * 3.14)]); } limbDraw(c, P, "#4d8f3f"); for (i = 0, P = []; i <= 60; i++) { t = i / 60; P.push([-x + 2 * x * t + 1, -h * Math.pow(Math.sin(t * 3.1416), 0.7) + 5.4 * Math.sin(t * 12.4), 2.4]); } limbDraw(c, P, "#76b54e");
  leaf(-x * 0.8, -h * 0.55, -2.5, 0.8); leaf(-x * 0.2, -h * 0.97, -0.9, 0.95); leaf(x * 0.5, -h * 0.82, 0.3, 0.85); leaf(x * 0.92, -h * 0.35, -0.3, 0.75);
} };
IT.growbud = { w: 9, h: 18, f: function (c) { MS(c, 8); limbDraw(c, limbCurve([0, 0], [2, -11], 4, 2.8, 1.8), "#4d8f3f"); MP(c, "M-6-10C-8-19-1-21 2-19C6-22 12-17 9-10C5-7-3-7-6-10Z", "#e0568c", 1.5); MP(c, "M2-19C6-22 12-17 9-10C7-8.6 4-8.2 1.6-8.2C4-11 4-16 2-19Z", "#ac3568", 0); MP(c, "M0 0C-8-1-11-5-11-9C-5-8-1-5 0 0Z", "#76b54e", 1.3); } };
IT.floe = { w: 14, h: 9, f: function (c, o, d) { var s = d ? -1 : 1; c.save(); c.scale(s, 1); c.fillStyle = "rgba(20,60,90,.3)"; c.beginPath(); c.ellipse(1, 2, 14, 4.4, 0, 0, 6.283); c.fill(); MP(c, "M-13 1L-10-8L-5-12L-1-7L4-16L9-6L13 1Q0 5-13 1Z", "#e8f7fd", 1.6); MP(c, "M4-16L9-6L13 1Q8 3 4 3L3-5ZM-5-12L-1-7L-3 2L-6 2Z", "#a5cfe4", 0); c.restore(); } };
IT.cinderpeak = { w: 14, h: 23, f: function (c) { c.scale(0.78, 0.78); IT.volcano.f(c); } };
/* what still sticks out of the flood */
IT.drownroof = { w: 14, h: 15, f: function (c, o) { MP(c, "M-13 0L-8-13H7L13 0Q0 3-13 0Z", o || "#b5563f", 1.7); MP(c, "M2-13H7L13 0Q8 2 4 2Z", "rgba(20,14,30,.3)", 0); ML(c, "M-10.4-4H11.4M-9-8.6H9.4", "rgba(20,14,30,.35)", 1.3); MP(c, "M3-12V-18H7.4V-12Z", "#8a7a72", 1.3); c.beginPath(); c.ellipse(0, 1.4, 16.4, 4.4, 0, 0.1, 3.04); c.strokeStyle = "rgba(232,250,252,.9)"; c.lineWidth = 1.7; c.stroke(); } };
IT.drowntree = { w: 10, h: 15, f: function (c) { MP(c, "M-9-1C-12-8-7-11-6-11C-5-18 5-18 6-11C12-10 11-3 8-1Q0 2-9-1Z", "#6aa84a", 1.6); MP(c, "M6-11C12-10 11-3 8-1Q4 .4 0 .4C5-2 7-6 6-11Z", "#467c36", 0); c.beginPath(); c.ellipse(0, 0.6, 13, 3.6, 0, 0.1, 3.04); c.strokeStyle = "rgba(232,250,252,.9)"; c.lineWidth = 1.7; c.stroke(); } };
/* a tooth of the great ridge */
IT.ridge = { w: 11, h: 24, f: function (c, o, d) { var s = d % 2 ? -1 : 1, z = 0.82 + 0.34 * mapRnd(d * 3 + 1); c.scale(s * z, z); MS(c, 12); MP(c, "M-12 2L-9-10L-5-13L0-28L4-17L8-19L12 2Q0 5-12 2Z", "#8a7568", 1.8); MP(c, s > 0 ? "M0-28L4-17L8-19L12 2Q7 4 2 4L3-10Z" : "M0-28L-5-13L-9-10L-12 2Q-8 4-4 4L-3-10Z", "#574a46", 0); ML(c, s > 0 ? "M-8-8L-5-11M-1-22L-4-12" : "M9-14L7-6M1-22L4-12", "#c4ab95", 1.7); } };
/* the storm: a big dark funnel, rings of cloud, things it carries. Standing still here; k = how far it has turned (for the walk later) */
IT.tornado = { w: 26, h: 62, f: function (c, o, k) {
  var i, n = 9, u, x, y, r; k = k || 0; c.fillStyle = "rgba(16,12,28,.45)"; c.beginPath(); c.ellipse(1, 1, 19, 7.4, 0, 0, 6.283); c.fill();
  var S = function (u) { return [4.4 * Math.sin(u * 4 + k), -56 * u, 4.6 + 23 * Math.pow(u, 1.35)]; };
  c.beginPath(); for (i = 0; i <= 24; i++) { u = S(i / 24); c[i ? "lineTo" : "moveTo"](u[0] - u[2], u[1]); } for (i = 24; i >= 0; i--) { u = S(i / 24); c.lineTo(u[0] + u[2], u[1]); } c.closePath(); c.fillStyle = "#4b4a66"; c.fill(); c.strokeStyle = MAPINK; c.lineWidth = 2; c.stroke();
  c.save(); c.clip(); c.fillStyle = "rgba(23,18,34,.45)"; c.beginPath(); for (i = 0; i <= 24; i++) { u = S(i / 24); c[i ? "lineTo" : "moveTo"](u[0] + u[2] * 0.25, u[1]); } c.lineTo(60, -60); c.lineTo(40, 6); c.fill(); c.restore();
  for (i = 0; i < 5; i++) { u = S(0.12 + i * 0.17); x = u[0]; y = u[1]; r = u[2]; c.beginPath(); c.ellipse(x, y, r, r * 0.3, -0.1, 0.25, 2.9); c.strokeStyle = MAPINK; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = i % 2 ? "#a9a8cc" : "#8584a8"; c.lineWidth = 2.6; c.stroke(); }
  u = S(1); [[-20, 2, 9], [20, 1, 9.6], [-9, 5, 10], [9, 5, 10.6], [-12, -7, 9], [12, -7, 9], [0, -9, 10], [0, 3, 9]].forEach(function (q, i, L) { [[MAPINK, 1.7]].forEach(function (z) { c.fillStyle = z[0]; c.beginPath(); c.arc(u[0] + q[0], u[1] + q[1], q[2] + z[1], 0, 6.283); c.fill(); }); });
  [[-20, 2, 9], [20, 1, 9.6], [-9, 5, 10], [9, 5, 10.6], [-12, -7, 9], [12, -7, 9], [0, -9, 10], [0, 3, 9]].forEach(function (q) { c.fillStyle = "#5b5a78"; c.beginPath(); c.arc(u[0] + q[0], u[1] + q[1], q[2], 0, 6.283); c.fill(); }); [[-13, -9, 6.6], [10, -10, 7], [-1, -12, 6.6], [-21, -1, 5]].forEach(function (q) { c.fillStyle = "#8f8eb0"; c.beginPath(); c.arc(u[0] + q[0], u[1] + q[1], q[2], 0, 6.283); c.fill(); });
  MP(c, "M7-46L1-35H6L0-24L12-38H6L12-46Z", "#ffe884", 1.5);
  MB(c, [[-15, -3], [15, -5]], 3.4, ["#8a7568"], 1.4); c.save(); c.translate(-19, -20); c.rotate(-0.5); MP(c, "M-5 0L-2-7H4L6 0Z", "#b5563f", 1.4); c.restore(); c.save(); c.translate(21, -17); c.rotate(0.6); MT(c, "M-6 0H6", "#7a4f30", 2.2); c.restore();
} };
/* the star half buried in its crater */
IT.fallenstar = { w: 14, h: 23, f: function (c) {
  c.save(); c.translate(0, -7); c.rotate(-0.24); [["rgba(255,216,96,.22)", 20], ["rgba(255,236,150,.3)", 14]].forEach(function (z) { c.fillStyle = z[0]; c.beginPath(); c.arc(0, -1, z[1], 0, 6.283); c.fill(); });
  MP(c, "M0-17L4.6-6L16-5L7 2.6L10 11H-10L-7 2.6L-16-5L-4.6-6Z", "#ffcf3e", 1.9); MP(c, "M0-17L4.6-6L16-5L7 2.6L10 11H1Z", "#e79a1e", 0); MP(c, "M-1-9L1.6-4L7-3L1.6 0L-1 6L-3-1L-8-3L-3-4Z", "#fff6c4", 0); c.restore();
  MP(c, "M-15 3L-13-4L-8-1L-4-5L1-1L6-4L10-1L14-3L16 3Q0 9-15 3Z", "#6b4b3a", 1.6);
} };
IT.wreck = { w: 21, h: 36, f: function (c) {
  c.fillStyle = "rgba(8,30,50,.35)"; c.beginPath(); c.ellipse(1, 3, 23, 7, 0, 0, 6.283); c.fill();
  MT(c, "M-3-6L-9-34", "#7c5434", 2.8); MT(c, "M-16-25L-1-29", "#7c5434", 2.2); MP(c, "M-14-25L-3-28L-4-17L-8-20L-10-14L-14-18Z", "#e9dfc6", 1.4);
  MP(c, "M-20 3L-14-9L12-15L22-24L19-9L13 4Q-4 8-20 3Z", "#8a5a34", 1.9); MP(c, "M-14-9L12-15L22-24L21-17L12-10L-16-5Z", "#b9814c", 1.4); ML(c, "M-17-1L15-5M-18 2.6L13 .6", "#5c3a20", 1.5); MP(c, "M-4 5L-2-1L4-2L6 4Z", "#1f1418", 1.3);
  /* the chest on the tilted deck */
  c.save(); c.translate(3, -10); c.rotate(-0.22); MP(c, "M-9 0V-7H8V0Z", "#a5662f", 1.6); MP(c, "M-9-7L-11-13C-6-18 4-18 7-14L8-7Z", "#7d4a22", 1.6); MP(c, "M-8-6.4C-7-11-3-9-1-12C2-9 6-11 7-6.4Z", "#ffd34a", 1.3); MP(c, "M-2-6H1.6V-2H-2Z", "#ffe48a", 1.1); c.restore();
  MB(c, [[-12, 1], [16, -1]], 2.6, ["#ffd34a"], 1.2); c.beginPath(); c.ellipse(0, 4, 24, 6.4, 0, 0.1, 3.04); c.strokeStyle = "rgba(232,250,252,.9)"; c.lineWidth = 1.8; c.stroke();
} };
/* a portal of The Open Gates in the colour of the player it opened for */
IT.portal = { w: 13, h: 31, f: function (c, o) {
  MS(c, 14); c.fillStyle = mapA(o, 0.25); c.beginPath(); c.arc(0, -14, 20, 0, 6.283); c.fill();
  MP(c, "M-13 1V-15C-13-33 13-33 13-15V1H7V-14C7-24-7-24-7-14V1Z", STONE[1], 1.8); MP(c, "M3-28C10-27 13-22 13-15V1H9.6V-14C9.6-21 7-25 3-28Z", "#726c68", 0);
  MP(c, "M-7 1V-14C-7-24 7-24 7-14V1Z", mapMix(o, "#140e1e", 0.55), 1.5); ML(c, "M4.4-9C4.4-15-4.6-15-4.6-9C-4.6-3.6 2.6-3.6 2.2-8.4C2-11-1.6-11-1.4-8.4", mapMix(o, "#ffffff", 0.45), 2.2);
  MB(c, [[0, -27]], 3.2, [o], 1.4);
} };
/* over the closed gate of the vault: both doors open, light and gold inside */
IT.openvault = { w: 21, h: 34, f: function (c, o) { IT.vault.f(c, o); c.fillStyle = "rgba(255,216,96,.3)"; c.beginPath(); c.arc(0, -8, 17, 0, 6.283); c.fill(); MP(c, "M-10 0V-13C-10-22 10-22 10-13V0Z", "#ffe89a", 1.7); MP(c, "M-8 0C-7-7-2-5 0-9C3-5 7-7 8 0Z", "#f2b632", 1.3); [-1, 1].forEach(function (s) { MP(c, "M" + s * 9.4 + " 0V-15L" + s * 17 + "-12V4Z", "#7d5636", 1.7); ML(c, "M" + s * 10 + "-4L" + s * 16 + "-1.4M" + s * 10 + "-11L" + s * 16 + "-8.6", "#edbf45", 1.9); }); } };

/* ---- ground ---- */
function eventGround(c, M, RM) {
  var C = M.cells, st = function (f, w) { c.strokeStyle = f; c.lineWidth = w; c.stroke(); }, one = function (q) { c.beginPath(); q.v.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath(); };
  c.save(); c.lineJoin = c.lineCap = "round";
  M.builds.forEach(function (b) {
    if (b.k === "frost") {
      /* one thick sheet of ice with a side, big cracks */
      RM.area(b.c, 1.6, 5, 7); c.fillStyle = "rgba(8,26,44,.45)"; c.fill(); for (var j = 0; j < 4; j++) { RM.area(b.c, 2, 3 - j, 7); if (!j) st(MAPINK, 2.6); c.fillStyle = "#7db4d0"; c.fill(); }
      c.save(); RM.area(b.c, 2, -1, 7); c.fillStyle = "#d9f1fb"; c.fill(); c.clip(); b.c.forEach(function (n) { var q = C[n]; q.ice = 1; one(q); st("rgba(70,120,155,.75)", 1.8); [0, 2, 4].forEach(function (i) { var v = q.v[(i + Math.floor(mapRnd(n) * 5)) % q.v.length], x = q.p[0], y = q.p[1], X = x + (v[0] - x) * 0.8, Y = y + (v[1] - y) * 0.8; ML(c, "M" + (x + (X - x) * 0.45) + " " + (y + (Y - y) * 0.45) + "L" + (x + (X - x) * 0.7 + 3) + " " + (y + (Y - y) * 0.7 - 2) + "L" + X + " " + Y, "#9fcbe0", 2.2); }); c.beginPath(); c.ellipse(q.p[0] - 8, q.p[1] - 12, 11, 3, -0.2, 0, 6.283); c.fillStyle = "#ffffff"; c.fill(); });
      c.restore(); RM.area(b.c, 2, -1, 7); st(MAPINK, 2); RM.area(b.c, 3.8, -1.2, 7); st("rgba(255,255,255,.9)", 1.5);
    }
    if (b.k === "growth") { c.save(); RM.area(b.c, 1, -1, 6); c.clip(); c.fillStyle = "#3f7d3a"; c.fill(); b.c.forEach(function (n) { var q = C[n], i; q.bare = 1; for (i = 0; i < 6; i++) { c.beginPath(); c.arc(q.p[0] + 26 * Math.cos(i * 1.05 + n), q.p[1] + 21 * Math.sin(i * 1.05 + n), 9, 0, 6.283); c.fillStyle = i % 2 ? "#56994a" : "#2f6330"; c.fill(); } c.beginPath(); c.ellipse(q.p[0], q.p[1] + 3, 17, 12, 0, 0, 6.283); c.fillStyle = "#68a854"; c.fill(); one(q); st("rgba(20,40,20,.7)", 1.5); }); c.restore(); RM.area(b.c, 1.6, -1, 6); st(MAPINK, 4); st("#8fd36a", 1.8); }
    if (b.k === "cinder") {
      c.save(); RM.area(b.c, 1, -1, 6); c.clip(); c.fillStyle = "#33262a"; c.fill();
      b.c.forEach(function (n) { var q = C[n]; q.bare = 1; one(q); st("#1a1115", 5); one(q); st("#ff6a1c", 2.4);
        q.v.forEach(function (v, i) { if ((i + n) % 2) return; var x = q.p[0], y = q.p[1], X = x + (v[0] - x), Y = y + (v[1] - y), d = "M" + (x + (X - x) * 0.42) + " " + (y + (Y - y) * 0.42) + "L" + (x + (X - x) * 0.7 + (i % 3 - 1) * 5) + " " + (y + (Y - y) * 0.7) + "L" + X + " " + Y; ML(c, d, "#ff6a1c", 4.4); ML(c, d, "#ffd66a", 1.7); });
        c.beginPath(); c.ellipse(q.p[0] - 17, q.p[1] + 13, 9, 4.2, 0, 0, 6.283); c.fillStyle = "#ff7a22"; c.fill(); st("#1a1115", 2); c.beginPath(); c.ellipse(q.p[0] - 18, q.p[1] + 12.4, 5, 1.8, 0, 0, 6.283); c.fillStyle = "#ffe07a"; c.fill(); });
      c.restore(); RM.area(b.c, 1.6, -1, 6); st(MAPINK, 4); st("#ff8a3a", 1.8);
    }
    if (b.k === "crater") {
      var q = C[b.c], i, x = q.p[0], y = q.p[1]; q.bare = 1; c.save(); one(q); c.clip(); c.fillStyle = "rgba(48,30,26,.5)"; c.beginPath(); c.ellipse(x, y, 29, 22, 0, 0, 6.283); c.fill();
      q.v.forEach(function (v, i) { var X = x + (v[0] - x) * 0.92, Y = y + (v[1] - y) * 0.92, d = "M" + (x + (X - x) * 0.5) + " " + (y + (Y - y) * 0.5) + "L" + (x + (X - x) * 0.72 + (i % 2 ? 4 : -4)) + " " + (y + (Y - y) * 0.72) + "L" + X + " " + Y; ML(c, d, "#f0a020", 4); ML(c, d, "#fff0a4", 1.7); });
      for (i = 0; i < 22; i++) { var a = i * 0.2856, r = 1 + (i % 2) * 0.09; c[i ? "lineTo" : (c.beginPath(), "moveTo")](x + Math.cos(a) * 23 * r, y + Math.sin(a) * 16 * r); } c.closePath(); c.fillStyle = "#8d6a4e"; c.fill(); st(MAPINK, 1.9); c.beginPath(); c.ellipse(x, y + 1, 17.4, 11, 0, 0, 6.283); c.fillStyle = "#4a3128"; c.fill(); st(MAPINK, 1.5); c.beginPath(); c.ellipse(x, y + 3, 13, 7, 0, 0, 6.283); c.fillStyle = "#c9861e"; c.fill(); c.restore();
    }
    if (b.k === "meteor") {
      /* a shadow that grows and a ring of fire */
      var m = C[b.c].p; c.fillStyle = "rgba(16,8,14,.55)"; c.beginPath(); c.ellipse(m[0], m[1] + 1, 17, 12, 0, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(m[0], m[1] + 1, 24, 18, 0, 0, 6.283); st(MAPINK, 7.4); st("#e8451c", 5); st("#ffb03a", 2);
    }
  });
  c.restore();
}
function eventClear(M) {
  var C = M.cells, out = [], E = null;
  M.builds.forEach(function (b) { if (b.k === "sunder") { E = E || mapEdges(C); ridgeSpots(b, E).forEach(function (q) { out.push([q[0], q[1] - 7, 9]); }); } var p = C[b.c] && C[b.c].p; if (b.k === "storm") out.push([p[0], p[1] - 22, 22]); if (b.k === "gate") out.push([p[0] - 14, p[1] - 14, 12]); if (b.k === "meteor") out.push([p[0], p[1], 20]); });
  return out;
}
function ridgeSpots(b, E) {
  var o = []; E.forEach(function (e, j) { if (e.c[1] === undefined || !b.e.some(function (q) { return (q[0] === e.c[0] && q[1] === e.c[1]) || (q[1] === e.c[0] && q[0] === e.c[1]); })) return; var L = Math.hypot(e.a[0] - e.b[0], e.a[1] - e.b[1]), n = Math.max(1, Math.round(L / 13)), i; for (i = 0; i < n; i++) o.push([e.a[0] + ((e.b[0] - e.a[0]) * (i + 0.5)) / n, e.a[1] + ((e.b[1] - e.a[1]) * (i + 0.5)) / n + 2, j * 5 + i]); });
  return o;
}
function eventItems(M, E, all) {
  var C = M.cells;
  M.builds.forEach(function (b) {
    var p = C[b.c] && C[b.c].p;
    if (b.k === "frost") b.c.forEach(function (n) { var q = C[n].p, s = mapRnd(n) < 0.5 ? -1 : 1; all.push([q[0] + 14 * s, q[1] - 9, "floe", 0.8, 0, s < 0]); if (n % 2) all.push([q[0] - 16 * s, q[1] + 16, "floe", 0.55, 0, s > 0]); });
    if (b.k === "tide") b.c.forEach(function (n) { var q = C[n].p, s = mapRnd(n * 3) < 0.5 ? -1 : 1; all.push([q[0] + 13 * s, q[1] - 9, n % 2 ? "drownroof" : "drowntree", 0.85, b.o || 0]); all.push([q[0] - 15 * s, q[1] + 15, n % 2 ? "drowntree" : "drownroof", 0.62, b.o || 0]); });
    if (b.k === "growth") b.c.forEach(function (n) { var q = C[n].p, s = mapRnd(n) < 0.5 ? -1 : 1; all.push([q[0] - 3 * s, q[1] - 7, "vinearch", 0.95, 0, [19, 23]]); all.push([q[0] + 4 * s, q[1] + 17, "vinearch", 0.62, 0, [24, 13]]); all.push([q[0] - 18 * s, q[1] + 11, "growbud", 0.8]); });
    if (b.k === "cinder") b.c.forEach(function (n) { var q = C[n].p, s = mapRnd(n) < 0.5 ? -1 : 1; all.push([q[0] + 12 * s, q[1] - 10, "cinderpeak", 0.9]); all.push([q[0] - 16 * s, q[1] - 6, "fire", 0.75]); all.push([q[0] + 16, q[1] + 15, "fire", 0.6]); });
    if (b.k === "sunder") ridgeSpots(b, E).forEach(function (q) { all.push([q[0], q[1], "ridge", 0.8, 0, q[2]]); });
    if (b.k === "storm") all.push([p[0], p[1] + 8, "tornado", 0.92]);
    if (b.k === "crater") all.push([p[0], p[1] + 4, "fallenstar", 0.95]);
    if (b.k === "hoard") all.push([p[0], p[1] + 9, "wreck", 0.95]);
    if (b.k === "gate") all.push([p[0] - 13, p[1] - 4, "portal", 0.85, b.o]);
    if (b.k === "meteor") for (var i = 0; i < 6; i++) { var a = i * 1.047 + 0.5; all.push([p[0] + 24 * Math.cos(a), p[1] + 3 + 18 * Math.sin(a), "fire", 0.62]); }
  });
}
/* the Blood Moon over the sea: painted before the land */
function moonPaint(c, M) {
  var B = M.box, C = M.cells; c.fillStyle = "rgba(128,14,16,.72)"; c.fillRect(B[0], B[1], B[2], B[3]);
  /* its mirror image lies where the sea is widest */
  var P = M.moon === 1 ? null : M.moon; if (!P) { var best = -1; C.forEach(function (q) { if (!q.s) return; var d = Math.min(q.p[0] - B[0], B[0] + B[2] - q.p[0], q.p[1] - B[1], B[1] + B[3] - q.p[1]); C.forEach(function (z) { if (!z.s) d = Math.min(d, Math.hypot(z.p[0] - q.p[0], z.p[1] - q.p[1]) - 24); }); if (d > best) { best = d; P = [q.p[0], q.p[1], Math.max(20, Math.min(56, d))]; } }); }
  if (!P) return; var x = P[0], y = P[1], r = P[2]; c.save(); [[1.35, "rgba(255,90,80,.16)"], [1.17, "rgba(255,110,90,.2)"]].forEach(function (z) { c.beginPath(); c.arc(x, y, r * z[0], 0, 6.283); c.fillStyle = z[1]; c.fill(); });
  c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fillStyle = "#e8604e"; c.fill(); c.clip(); [[-0.35, -0.2, 0.26], [0.32, 0.12, 0.2], [-0.05, 0.45, 0.17], [0.25, -0.5, 0.14]].forEach(function (q) { c.beginPath(); c.arc(x + q[0] * r, y + q[1] * r, q[2] * r, 0, 6.283); c.fillStyle = "#bf3f3c"; c.fill(); });
  /* bands of dark water cut through it */
  c.fillStyle = "rgba(74,16,34,.85)"; [[0.42, 0.045], [0.66, 0.06], [0.88, 0.09]].forEach(function (q) { c.fillRect(x - r, y + q[0] * r, 2 * r, q[1] * r); }); c.restore();
}
/* the Treasure Goblin: the Goblin of the dungeons under a huge sack of gold that bursts at its seams, a cup in its hand */
function lootGoblin() {
  var s = UNITART.ggoblin.mk(GNEU), i0 = s.indexOf('<g class="k-sack"'), i1 = s.indexOf('<g class="k-ll"'), r0 = s.indexOf('<g class="k-rock"'), I = MAPINK, O = "#ffcf3e", D = "#c98a17";
  var p = function (d, f, w) { return '<path d="' + d + '" fill="' + f + '"' + (w === 0 ? "" : ' stroke="' + I + '" stroke-width="' + (w || 2.4) + '" stroke-linejoin="round"') + "/>"; }, coin = function (x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + O + '" stroke="' + I + '" stroke-width="2"/><circle cx="' + x + '" cy="' + y + '" r="' + r * 0.5 + '" fill="' + D + '"/>'; };
  var sack = '<g class="k-sack">' + coin(-58, -40, 7) + coin(-20, -62, 7) + p("M-72-30L-60-58L-50-46L-38-66L-28-50L-14-60L-10-36Z", O) + p("M-38-66L-28-50L-14-60L-10-36H-34Z", D, 0) + p("M-40-48L-32-58L-24-48L-32-38Z", "#e0394e") + p("M-70-34C-92-14-90 22-62 34C-42 40-14 34-8 12C-6-8-10-24-12-38C-24-30-56-28-70-34Z", "#b08a58", 2.6) + p("M-30-31C-22-32-16-35-12-38C-10-24-6-8-8 12C-14 34-42 40-62 34C-34 26-24-4-30-31Z", "#83623a", 0) + '<path d="M-73-28C-56-20-28-22-11-32" fill="none" stroke="#6b4526" stroke-width="5"/>' + p("M-70 6L-56 0L-58 14Z", "#6b4526", 1.8) + p("M-64 2L-48-6L-44 10L-58 16Z", "#cba36c", 2) + '<path d="M-64 2L-60 5M-54-3L-52 1M-44 10L-48 8M-55 15L-54 11" stroke="' + I + '" stroke-width="2"/>' + p("M-34 14L-24 10L-20 22L-28 26Z", O, 2) + "</g>" + coin(-74, 38, 6) + coin(-94, 40, 5);
  if (r0 > 0) { var r1 = s.indexOf("</g>", r0) + 4; s = s.slice(0, r0) + '<g class="k-rock">' + p("M22-34H44C44-22 40-18 35-17V-9H42V-5H24V-9H31V-17C26-18 22-22 22-34Z", O) + p("M35-34H44C44-22 40-18 35-17V-9H42V-5H34Z", D, 0) + "</g>" + s.slice(r1); }
  return s.slice(0, i0) + sack + s.slice(i1);
}
