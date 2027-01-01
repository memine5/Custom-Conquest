/* ===== Marks on the map: lairs of the bosses, battlefields, traps, the ribbon of Biome effects (for review; only the ribbon is in the game yet) =====
   More kinds of M.builds (see build-art.js), each with c = its space and o = colour:
   lair {c: [spaces], st: style of the boss's deck, o: colour of that deck, n: name} = the ground stays, only the scenery changes, a bold outline in that colour, big bones and torn banners stand around the edge;
   war {c, o: colour of the loser, cas: a castle was in it} = broken gear; trap {c, t: kind, o: its owner} = only its owner sees it.
   A space with the banner of its region may have q.bfx = the short text of its Biome effect. Mitch's rule: few big pieces, solid lines. */
/* the scenery of a lair = the things of the deck without its houses */
function lairScen(st) { return (SCEN["h-" + st] || SCEN.obsidian).map(function (z) { return z.split(" ").filter(function (w) { return !/house|chapel|workshop|^tent$|^tree2?$/.test(w); }).join(" ") || "bones"; }); }
IT.bigribs = { w: 13, h: 21, f: function (c) {
  MS(c, 12); [[-9, -1], [-1, 0], [7, 1]].forEach(function (q, i) { var h = [15, 20, 14][i], d = "M" + q[0] + " " + q[1] + "C" + (q[0] - 7) + " " + (-h * 0.6) + " " + (q[0] - 4) + " " + -h + " " + (q[0] + 5) + " " + (-h - 0.6); MT(c, d, "#d8ceb4", 3.2); ML(c, d, "#f6efdc", 1.3); });
} };
IT.bigskull = { w: 11, h: 17, f: function (c) {
  MS(c, 11); MP(c, "M-9-8C-14-9-17-13-16-18C-12-17-8-15-6-13ZM9-8C14-9 17-13 16-18C12-17 8-15 6-13Z", "#b9a98a", 1.5);
  MP(c, "M-9-6C-11-17 11-17 9-6C9-3 6-3 5.4 0H-5.4C-6-3-9-3-9-6Z", "#efe6cf", 1.7); MP(c, "M4-13.6C9-12 10-9 9-6C9-3 6-3 5.4 0H1C5-4 6-9 4-13.6Z", "#c9bb9b", 0);
  MP(c, "M-6.4-7.4L-1.4-6L-3-3.4C-5-2.8-6.8-5-6.4-7.4ZM6.4-7.4L1.4-6L3-3.4C5-2.8 6.8-5 6.4-7.4Z", "#2a1d22", 0); ML(c, "M-2 0V-2M2 0V-2", MAPINK, 1.3);
} };
IT.tornbanner = { w: 8, h: 29, f: function (c, o, d) {
  var D = mapMix(o, "#140e1e", 0.35); MS(c, 5); MT(c, "M0 0L1-28", "#5d4530", 2.2); MT(c, "M-7-25L9-26.4", "#5d4530", 1.9);
  MP(c, "M-6-24.6L8-25.8L7.4-9L4.6-13L3-6L.4-11L-2-4L-4-10L-6.6-8Z", o, 1.6); MP(c, "M4-25.4L8-25.8L7.4-9L4.6-13Z", D, 0); MP(c, "M-3.4-20L-1-20.4L-1.6-15.4L-4-16Z", D, 0.9);
  MP(c, "M1-30.6L-1.8-27H4Z", "#efe6cf", 1.1);
} };
/* the lair while its boss is away: the banner lies on the ground */
IT.fallenbanner = { w: 15, h: 9, f: function (c, o) { c.fillStyle = "rgba(20,14,30,.26)"; c.beginPath(); c.ellipse(1, 2, 15, 5, 0, 0, 6.283); c.fill(); MT(c, "M-15 3L13-6", "#5d4530", 2.3); MP(c, "M-9-1L7-6.4L12-1L8.6 1.4L10 5L4 4L1 7L-3 4L-7 5Z", o, 1.6); MP(c, "M7-6.4L12-1L8.6 1.4L10 5L4 4L5-1Z", mapMix(o, "#140e1e", 0.32), 0); } };
/* the name on a slab of stone */
IT.nameplate = { w: 24, h: 14, f: function (c, o, d) {
  /* back = turns until the boss is back: an hourglass and the number at the end of the slab */
  var t = d.n || d, back = d.back > 0 ? d.back : 0;
  c.font = "700 8.6px Georgia,'Times New Roman',serif"; var w = Math.max(16, c.measureText(t).width / 2 + 6 + (back ? 11 : 0)), m = "M" + -w, x = back ? -11 : 0;
  MS(c, w); MP(c, m + " 0L" + (-w + 1.6) + "-13L" + (-w + 7) + "-14.6H" + (w - 5) + "L" + (w - 0.6) + "-12L" + w + " 0Z", "#8f8992", 1.8); MP(c, m + " 0L" + (-w + 0.4) + "-3H" + (w - 0.2) + "L" + w + " 0Z", "#5f5a66", 0); ML(c, "M" + (-w + 3) + "-12L" + (-w + 7) + "-13H" + (w - 6), "#c9c4cc", 1.2);
  MB(c, [[-w, -7], [w, -7]], 2.6, [o], 1.3); c.textAlign = "center"; c.lineJoin = "round"; c.strokeStyle = MAPINK; c.lineWidth = 2.6; c.strokeText(t, x, -5.2); c.fillStyle = "#fff6e0"; c.fillText(t, x, -5.2);
  if (back) { c.save(); c.translate(w - 12, -4); MP(c, "M-9.6-13H11.4V3H-9.6Z", "#efe6cf", 1.8); MP(c, "M-7.8-11H-1.4L-4.2-5L-1.4 1H-7.8L-5-5Z", "#d18a2e", 1.2); MT(c, "M-8.4-11.2H-.8M-8.4 1.2H-.8", "#7c5434", 1); c.font = "700 12.5px Georgia,'Times New Roman',serif"; c.fillStyle = "#2a1d16"; c.fillText(back, 5, -0.6, 11); c.restore(); }
} };
/* wreckage on the water */
IT.warplanks = { w: 14, h: 9, f: function (c, o) { ML(c, "M-15 5Q-11 2-7 5T1 5T9 5T15 4", "#dff7fb", 1.8); MP(c, "M-14 1L3-6L6-2L-11 5Z", "#8a5f36", 1.6); MP(c, "M0 3L13-1L14 3L2 7Z", "#6f4a29", 1.6); MP(c, "M-6-3L5-7L8-3L4-1L6 2L0 0L-3 2Z", o, 1.5); } };
/* a battlefield: a broken shield of the loser, a bent sword, a torn flag; blocks of the wall if a castle was in it */
IT.warshield = { w: 10, h: 15, f: function (c, o) {
  MS(c, 9); c.save(); c.rotate(-0.22); MP(c, "M-8-13Q0-16.4 8-13V-5L5-2.6L3.4 1L.6-1.6L-2.6 1.6L-4-1.4Q-7.6-3-8-6Z", "#e4dcc8", 1.7); MP(c, "M-5.8-11.2Q0-13.6 5.8-11.2V-5.6L3-4L1.6-1.8L-.6-3.6L-2.6-1.6Q-5.4-3-5.8-6Z", o, 0.9); MP(c, "M8-13L3-9.6L5-7L1.4-4.6L5-2.6L8-5Z", "#2a2028", 0.8); c.restore();
} };
IT.warsword = { w: 6, h: 22, f: function (c) { MS(c, 5); c.save(); c.rotate(0.2); MP(c, "M-1.9 0L-2.2-12.6H2.2L1.9 0Z", "#dfe6ec", 1.4); MP(c, "M.4-12.6H2.2L1.9 0H.4Z", "#9aa7b3", 0); MT(c, "M-5.4-13.2H5.4", "#c89a3c", 2.2); MT(c, "M0-14.6V-19", "#6b4329", 2.2); MB(c, [[0, -20.6]], 2, ["#edbf45"], 1.2); c.restore(); } };
IT.warflag = { w: 9, h: 24, f: function (c, o) { MS(c, 5); c.save(); c.rotate(-0.3); MT(c, "M0 0V-23", "#7c5434", 2); MP(c, "M.6-22.6L13-20L10-16.6L14-13.6L8-13L9.4-9.6L.6-11Z", o, 1.5); MP(c, "M7-21.2L13-20L10-16.6L14-13.6L8-13Z", mapMix(o, "#140e1e", 0.32), 0); c.restore(); } };
IT.wallrubble = { w: 14, h: 11, f: function (c) { MS(c, 14); boxDraw(c, [[-13, -5], [-4, -7], [-2, 0], [-11, 2]], 0, 6, STONE[0], STONE[1]); boxDraw(c, [[0, -3], [9, -5], [12, 1], [3, 3]], 0, 4.4, STONE[0], STONE[1]); boxDraw(c, [[-5, 0], [1, -1], [3, 4], [-3, 5]], 0, 3.2, STONE[0], STONE[1]); } };

/* ---- traps: half hidden things in the ground, a faint ring in the owner's colour ---- */
var TRAPIT = (function () {
  var pit = function (c, f, x, y) { c.beginPath(); c.ellipse(0, 0, x || 10, y || 5.2, 0, 0, 6.283); c.fillStyle = f; c.fill(); c.strokeStyle = MAPINK; c.lineWidth = 1.6; c.stroke(); };
  var eye = function (c, x, y, r, i) { MP(c, "M" + (x - r) + " " + y + "Q" + x + " " + (y - r * 1.25) + " " + (x + r) + " " + y + "Q" + x + " " + (y + r * 1.25) + " " + (x - r) + " " + y + "Z", "#f4f0dc", 1.4); MP(c, "M" + x + " " + (y - r * 0.6) + "l" + r * 0.26 + " " + r * 0.6 + "l" + -r * 0.26 + " " + r * 0.6 + "l" + -r * 0.26 + " " + -r * 0.6 + "Z", i, 1.6); };
  var tip = function (c, x, y, h, b, col) { limbDraw(c, limbCurve([x, y], [x + b, y - h], b * 0.9, 3.2, 1), col); };
  var ripple = function (c) { [[13, 6.4], [9.4, 4.4]].forEach(function (q) { c.beginPath(); c.ellipse(0, 0, q[0], q[1], 0, 0, 6.283); c.strokeStyle = "rgba(226,248,252,.8)"; c.lineWidth = 1.4; c.stroke(); }); };
  return {
    sinkhole: function (c) { MP(c, "M-12-1L-8-5L-3-4L1-6.4L7-5L12-1L9 3L4 3L0 6L-6 4L-9 4Z", "#7a5636", 1.6); MP(c, "M-8-.6L-4-3.4L2-4L8-.8L4 2L-1 3.4L-5 2Z", "#1b1016", 0); MT(c, "M-12-1L-16-4M12-1L16 2M0 6L1 9", "#3a2418", 1); },
    brambles: function (c) { MT(c, "M-11 2C-8-9-1-10 1 2M-3 3C0-13 9-11 11 1", "#5c3f2a", 2.6); MP(c, "M-8-5L-13-8L-7.6-8.4ZM0-6L-1-12L3-8.6ZM8-7L13-11L11-5.4Z", "#8a6440", 1.1); MB(c, [[-3, 1], [6, 2]], 2.6, ["#4f8a3c", "#6fae52"], 1.1); },
    ambush: function (c) { mbush(c, "#5d9048", "#41703a"); MP(c, "M-1.6-9L1.4-19L4.4-9.4Z", "#dfe6ec", 1.4); MT(c, "M1.4-9V-6", "#7c5434", 1.6); MP(c, "M-6.4-5.4L-2-4.2L-6-2.8ZM6-5.4L1.6-4.2L5.6-2.8Z", "#fff3a8", 0.9); },
    gas: function (c) { pit(c, "#2c3a22", 9, 4.6); [[-4, -4, 4.4], [3, -7, 5.4], [-1, -13, 4.2], [4, -16, 2.8]].forEach(function (q) { MB(c, [[q[0], q[1]]], q[2], ["#a6c93c"], 1.4); MB(c, [[q[0] - q[2] * 0.25, q[1] - q[2] * 0.25]], q[2] * 0.42, ["#d9ee7e"], 0.01); }); },
    rot: function (c) { pit(c, "#4b6a2c", 11, 5.6); MB(c, [[-4, -1.6], [4, -2.6]], 3, ["#8fb83e"], 1.3); MB(c, [[-5, -2.8], [3, -3.8]], 1, ["#e4f59c"], 0.01); MP(c, "M-3-6C-4-14 6-14 5-6C5-4.6 3.6-4.6 3.4-3H-1.4C-1.6-4.6-3-4.6-3-6Z", "#e9ecc8", 1.4); MB(c, [[-0.6, -7.4], [2.8, -7.4]], 1.3, ["#263318"], 0.01); },
    ember: function (c) { pit(c, "#4a4046", 11, 5.4); MP(c, "M-8 0L-5-5L-1-3.6L2-6L7-3L9 1L4 3L-4 3Z", "#2c2428", 1.3); ML(c, "M-6-1L-2 0L1-3L4 0L7-.6", "#ff7a22", 2.4); ML(c, "M-6-1L-2 0L1-3L4 0L7-.6", "#ffe08a", 0.9); MP(c, "M-1-5C-5-10 0-12 0-16C5-12 6-8 3-4.6Z", "#ff8a2a", 1.4); MP(c, "M.4-5C-1-8 1.4-9 1.6-11C4-8.6 3.6-6.4 2.4-5Z", "#ffe48a", 0); },
    fumes: function (c) { MP(c, "M-12 3L-5-8L-2-6.6L2-6.6L5-8L12 3Q0 7-12 3Z", "#5a4540", 1.6); MP(c, "M-5-8L-2-6.6L2-6.6L5-8L3-4L1 1L-1-3L-3-4Z", "#ff8a2a", 1); [[-1, -11, 4], [3, -16, 3.2]].forEach(function (q) { MB(c, [[q[0], q[1]]], q[2], ["#8d8590"], 1.4); MB(c, [[q[0] - 1, q[1] - 1]], q[2] * 0.4, ["#c3bcc6"], 0.01); }); },
    snare: function (c) { ripple(c); tip(c, -6, 1, 13, 5, "#7a4fae"); tip(c, 6, 1, 15, -6, "#8f63c4"); },
    seamon: function (c) { ripple(c); eye(c, 0, -2, 8, "#d8421e"); MP(c, "M-10-4L-7-12L-3-7L0-14L3-7L7-12L10-4Q0-10-10-4Z", "#2f7a74", 1.5); },
    iceberg: function (c) { ripple(c); MP(c, "M-6 1L-2.6-13L1-17L3.6-8L6.6 1Q0 4-6 1Z", "#58767c", 1.6); MP(c, "M1-17L3.6-8L6.6 1Q4 2.4 2 2.6Z", "#38525c", 0); eye(c, -0.4, -4, 3.8, "#1d8f6c"); },
    hunted: function (c) { [[-6, 1.6, -0.3], [6, -3, 0.25]].forEach(function (q) { c.save(); c.translate(q[0], q[1]); c.rotate(q[2]); MP(c, "M-4.4 1.6C-4.4-3 4.4-3 4.4 1.6C4 4.4-4 4.4-4.4 1.6Z", "#5a3a2c", 1.2); MB(c, [[-4.4, -3], [0, -5], [4.4, -3]], 1.7, ["#5a3a2c"], 1.2); c.restore(); }); },
    eyes: function (c) { MP(c, "M-13 0C-15-9-8-10-6-9C-4-14 4-14 6-9C9-10 15-8 13 0C9 5-9 5-13 0Z", "#4a3a66", 1.6); eye(c, -5.4, -2.6, 4.4, "#c23bd8"); eye(c, 5.4, -4, 4.8, "#c23bd8"); },
  };
})();
IT.trap = { w: 13, h: 15, f: function (c, o, t) { c.beginPath(); c.ellipse(0, 1, 16.4, 8.8, 0, 0, 6.283); c.fillStyle = mapA(o, 0.24); c.fill(); c.strokeStyle = "rgba(29,21,32,.7)"; c.lineWidth = 3; c.stroke(); c.strokeStyle = mapMix(o, "#ffffff", 0.2); c.lineWidth = 1.6; c.stroke(); TRAPIT[t](c); } };

/* a ribbon that hangs under the banner of a region: the short text of its Biome effect */
IT.ribbon = { w: 17, h: 10, f: function (c, o, t) {
  var A = o || "#f3ead2", w; c.font = "700 7.6px Georgia,'Times New Roman',serif"; w = Math.max(11, c.measureText(t).width / 2 + 3.6);
  [-1, 1].forEach(function (s) { MP(c, "M" + s * (w - 2) + "-6.4L" + s * (w + 5) + "-5L" + s * (w + 2) + "-.8L" + s * (w + 5) + " 3.4L" + s * (w - 2) + " 2Z", mapMix(A, "#140e1e", 0.35), 1.3); });
  MP(c, "M" + -w + "-8Q0-6.4 " + w + "-8V.6Q0 2.2 " + -w + " .6Z", A, 1.5); c.textAlign = "center"; c.lineJoin = "round"; if (o) { c.strokeStyle = MAPINK; c.lineWidth = 2.6; c.strokeText(t, 0, -0.9); } c.fillStyle = o ? "#fff6d8" : "#33261c"; c.fillText(t, 0, -0.9);
} };

function lairPale(o) { return mapMix(mapMix(o, "#8f8992", 0.55), "#ffffff", 0.18); }
/* the outline of a lair (b.away = its boss is not there: pale; b.away > 0 = turns until it is back): one bold line in the deck colour around all its spaces */
function markGround(c, M, RM) {
  M.builds.forEach(function (b) { if (b.k !== "lair") return; c.save(); c.lineJoin = "round"; (b.away === undefined ? [[MAPINK, 8.4], [b.o, 5.4], [mapMix(b.o, "#ffffff", 0.5), 1.4]] : [["rgba(35,26,38,.75)", 6.4], [lairPale(b.o), 3.8]]).forEach(function (z) { RM.area(b.c, 3.2, -1, 6); c.strokeStyle = z[0]; c.lineWidth = z[1]; c.stroke(); }); c.restore(); });
}
/* where a trap lies; b.i = the how manieth of its space */
function trapSpot(b) { return [[-14, 14], [15, 15], [-17, -5], [17, -5]][(b.i || 0) % 4]; }
/* places that scenery keeps away from: [x, y, radius] */
function markClear(M) {
  var C = M.cells, out = [];
  M.builds.forEach(function (b) { var p = C[b.c] && C[b.c].p; if (b.k === "war") out.push([p[0] - 13, p[1] - 10, 9], [p[0] + 14, p[1] - 9, 9], [p[0] + 13, p[1] + 14, 8]); if (b.k === "trap") { var z = trapSpot(b); out.push([p[0] + z[0], p[1] + z[1] - 1, 11]); } if (b.k === "lair") lairRim(M, b).forEach(function (q) { out.push([q[0], q[1] - 6, 9]); }); });
  return out;
}
/* bones and banners along the outer edge of a lair, well apart from each other */
function lairRim(M, b) {
  if (b.rim) return b.rim;
  var C = M.cells, out = [], low = null, k = 0;
  (M.edges || mapEdges(C)).forEach(function (e, i) {
    var a = b.c.indexOf(e.c[0]) >= 0, z = e.c[1] !== undefined && b.c.indexOf(e.c[1]) >= 0; if (a === z || Math.hypot(e.a[0] - e.b[0], e.a[1] - e.b[1]) < 15) return;
    var q = C[a ? e.c[0] : e.c[1]], m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], L = Math.hypot(q.p[0] - m[0], q.p[1] - m[1]) || 1, x = m[0] + ((q.p[0] - m[0]) / L) * 8, y = m[1] + ((q.p[1] - m[1]) / L) * 6 + 3;
    if (!low || m[1] > low[1]) low = [m[0], m[1] + 3]; if (out.some(function (o) { return Math.hypot(o[0] - x, o[1] - y) < 27; })) return;
    out.push([x, y, ["tornbanner", "bigribs", "tornbanner", "bigskull"][k++ % 4]]);
  });
  out = out.filter(function (o) { return !C.some(function (q) { return q.inc !== undefined && Math.abs(q.p[0] - o[0]) < 30 && o[1] < q.p[1] + 14 && o[1] > q.p[1] - 40; }) && (!low || Math.abs(o[0] - low[0]) > 30 || Math.abs(o[1] - low[1]) > 12); }); if (low) out.push([low[0], low[1], "nameplate"]);
  return (b.rim = out);
}
function markItems(M, all) {
  var C = M.cells;
  M.builds.forEach(function (b) {
    var p = C[b.c] && C[b.c].p;
    if (b.k === "lair") lairRim(M, b).forEach(function (q) { var A = b.away !== undefined, o = A ? lairPale(b.o) : b.o; all.push([q[0], q[1] + (A && q[2] === "tornbanner" ? -2 : 0), A && q[2] === "tornbanner" ? "fallenbanner" : q[2], q[2] === "nameplate" ? 1 : 0.86, o, { n: b.n, back: b.away }]); });
    /* b.age = turns since then: there is less and less left of it */
    if (b.k === "war" && (b.sea || b.age)) { all.push([p[0] + 13, p[1] + 16, b.sea ? "warplanks" : "warshield", 0.9, b.o]); if (b.age < 2 || !b.age) all.push(b.sea ? [p[0] - 15, p[1] - 2, "warplanks", 0.75, b.o] : [p[0] + 15, p[1] - 6, b.cas ? "wallrubble" : "warsword", 0.85, b.o]); }
    else if (b.k === "war") { all.push([p[0] - 14, p[1] - 5, "warflag", 0.9, b.o], [p[0] + 15, p[1] - 6, b.cas ? "wallrubble" : "warsword", b.cas ? 0.85 : 0.95, b.o], [p[0] + 13, p[1] + 17, "warshield", 0.9, b.o]); if (b.cas) all.push([p[0] - 14, p[1] + 14, "warsword", 0.85, b.o]); }
    if (b.k === "trap") { var z = trapSpot(b); all.push([p[0] + z[0], p[1] + z[1], "trap", 0.84, b.o, b.t]); }
  });
}
