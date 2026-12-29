/* ===== Art of the map (for review, not in the game yet). mapArt(canvas, M, style, o) paints a piece of map once onto a canvas; nothing moves.
   M = {box:[x,y,w,h], cells:[{d: outline, p: middle, t: terrain, s: 1 = sea, r: region, o: owner colour or 0}]}, style = "paint" | "paper" | "tile".
   All sizes are map units (a space is about 55 wide). GROUND = colours of a terrain, SCEN = what stands along the edges of a space; the middle stays free. */
var GROUND = {
  /* main, light patches, dark patches */
  plains: ["#8fb457", "#a5c76a", "#7aa048"], forest: ["#4f8a48", "#62a056", "#3d7139"], desert: ["#e2c078", "#efd595", "#cfa65c"], mountain: ["#9c9a8c", "#b3b1a2", "#838174"],
  marsh: ["#5f8a6c", "#76a07c", "#4a7059"], dell: ["#83bb6a", "#9bd07e", "#6da457"], dungeon: ["#6d6259", "#81756a", "#564c45"], tundra: ["#dfeaf0", "#f3f9fc", "#c3d5e0"], volcanic: ["#5a4340", "#6e534d", "#453230"],
};
function mapRnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function mapMix(a, b, u) { var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), r = "#"; [16, 8, 0].forEach(function (s) { var v = Math.round(((A >> s) & 255) * (1 - u) + ((B >> s) & 255) * u); r += (v < 16 ? "0" : "") + v.toString(16); }); return r; }
function mapArt(cv, M, style, o) {
  o = o || {};
  var c = cv.getContext("2d"), B = M.box, k = cv.width / B[2], C = M.cells, paper = style === "paper", tile = style === "tile", PAP = "#ead9b4", INK = paper ? "#4a3524" : "#231a26";
  var F = function (q) { return paper ? mapMix(q, PAP, 0.55) : q; };
  c.setTransform(k, 0, 0, k, -B[0] * k, -B[1] * k); c.lineJoin = c.lineCap = "round";
  /* ---- outlines: every edge is bent a little, the same way for both spaces that share it ---- */
  var amp = tile ? 0 : 3.4, E = {}, seed = function (x, y) { return Math.round(x * 10) * 0.137 + Math.round(y * 10) * 0.731; };
  C.forEach(function (q, n) {
    var p = q.d.replace(/[MZ]/g, "").split("L").map(function (s) { return s.trim().split(" ").map(Number); }), i, last = p[p.length - 1];
    if (Math.abs(last[0] - p[0][0]) + Math.abs(last[1] - p[0][1]) < 0.3) p.pop();
    q.v = p; q.e = [];
    for (i = 0; i < p.length; i++) {
      var a = p[i], b = p[(i + 1) % p.length], fw = a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]), u = fw ? a : b, w = fw ? b : a, key = u + "|" + w, e = E[key];
      if (!e) {
        var L = Math.hypot(w[0] - u[0], w[1] - u[1]), m = Math.max(1, Math.round(L / 5)), j, sd = seed((u[0] + w[0]) / 2, (u[1] + w[1]) / 2), pts = [];
        for (j = 0; j <= m; j++) { var t = j / m, h = amp * Math.sin(t * Math.PI) * ((mapRnd(sd + j) - 0.5) * 1.1 + Math.sin(t * 6.3 + sd) * 0.5); pts.push([u[0] + (w[0] - u[0]) * t - ((w[1] - u[1]) / (L || 1)) * h, u[1] + (w[1] - u[1]) * t + ((w[0] - u[0]) / (L || 1)) * h]); }
        e = E[key] = { p: pts, c: [] };
      }
      e.c.push(n); q.e.push([e, fw]);
    }
    q.pts = []; q.e.forEach(function (z) { var s = z[1] ? z[0].p : z[0].p.slice().reverse(); q.pts = q.pts.concat(s.slice(0, -1)); });
  });
  var poly = function (P) { P.forEach(function (z, i) { i ? c.lineTo(z[0], z[1]) : c.moveTo(z[0], z[1]); }); c.closePath(); };
  var line = function (e) { e.p.forEach(function (z, i) { i ? c.lineTo(z[0], z[1]) : c.moveTo(z[0], z[1]); }); };
  var edges = function (fn) { c.beginPath(); Object.keys(E).forEach(function (q) { var e = E[q], a = C[e.c[0]], b = C[e.c[1]]; if (b && fn(a, b)) line(e); }); };
  var stroke = function (col, w, dash) { c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
  var land = function () { c.beginPath(); C.forEach(function (q) { if (!q.s) poly(q.pts); }); };
  var isC = function (a, b) { return a.s !== b.s; };
  var blob = function (x, y, r, col, s) { c.beginPath(); for (var i = 0; i < 9; i++) { var a = (i / 9) * 6.283, R = r * (0.72 + 0.5 * mapRnd(s + i)); c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * R * 1.35, y + Math.sin(a) * R * 0.8); } c.closePath(); c.fillStyle = col; c.fill(); };
  var i, x, y, s;

  /* ---- sea: shallow at the coast, deep further out ---- */
  c.fillStyle = paper ? "#cdbf9c" : tile ? "#143c58" : "#17496b"; c.fillRect(B[0], B[1], B[2], B[3]);
  if (paper) { [[58, "#c3bd9f"], [40, "#b6bba5"], [24, "#a7b7ab"]].forEach(function (q) { edges(isC); stroke(q[1], q[0]); }); [19, 14, 9.6, 5.8].forEach(function (w, j) { edges(isC); stroke("#6b6350", w * 2 + 0.55); edges(isC); stroke(["#a7b7ab", "#adbaaa", "#b3bda9", "#bcc2a8"][j], w * 2 - 0.55); }); }
  else if (!tile) { [[86, "#1a5478"], [64, "#1f6388"], [46, "#287699"], [30, "#378fab"], [17, "#56afbd"]].forEach(function (q) { edges(isC); stroke(q[1], q[0]); }); }
  if (!tile) {
    for (i = 0; i < 1100; i++) { x = B[0] + mapRnd(i) * B[2]; y = B[1] + mapRnd(i + 5000) * B[3]; if (paper) { blob(x, y, 1 + 5 * mapRnd(i + 9), "rgba(110,80,40,.035)", i); } else if (i < 260) { c.beginPath(); c.moveTo(x - 5, y); c.quadraticCurveTo(x - 2.5, y - 2.6, x, y); c.quadraticCurveTo(x + 2.5, y - 2.6, x + 5, y); stroke("rgba(190,232,240,.2)", 0.8); } }
    if (paper) for (i = 0; i < 90; i++) { x = B[0] + mapRnd(i + 77) * B[2]; y = B[1] + mapRnd(i + 177) * B[3]; c.beginPath(); c.moveTo(x - 4, y); c.quadraticCurveTo(x - 2, y - 2.4, x, y); c.quadraticCurveTo(x + 2, y - 2.4, x + 4, y); stroke("rgba(74,53,36,.4)", 0.55); }
    edges(function (a, b) { return a.s && b.s; }); stroke(paper ? "rgba(74,53,36,.32)" : "rgba(206,240,246,.28)", 0.7, paper ? [1, 2.2] : [3, 3]);
  }
  /* ---- one space as a tile: side wall below, top with rounded corners ---- */
  var shrink = function (q, d, dy) { var v = q.v.map(function (a) { var L = Math.hypot(a[0] - q.p[0], a[1] - q.p[1]) || 1; return [a[0] - ((a[0] - q.p[0]) / L) * d, a[1] - ((a[1] - q.p[1]) / L) * d - (dy || 0)]; }), n = v.length; c.beginPath(); for (var j = 0; j < n; j++) { var a = v[j], b = v[(j + 1) % n], z = v[(j + 2) % n], m1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m2 = [(b[0] + z[0]) / 2, (b[1] + z[1]) / 2]; if (!j) c.moveTo(m1[0], m1[1]); c.arcTo(b[0], b[1], m2[0], m2[1], 5); c.lineTo(m2[0], m2[1]); } c.closePath(); };
  var H = 6.5, order = C.slice().sort(function (a, b) { return a.p[1] - b.p[1]; });
  /* how many steps of sea lie between a sea space and the land */
  if (tile) { C.forEach(function (q) { q.dp = q.s ? 9 : 0; }); for (i = 0; i < 4; i++) Object.keys(E).forEach(function (q) { var e = E[q], a = C[e.c[0]], b = C[e.c[1]]; if (!b) return; a.dp = Math.min(a.dp, b.dp + 1); b.dp = Math.min(b.dp, a.dp + 1); }); }

  /* ---- ground ---- */
  var ground = function (q, n) {
    var g = GROUND[q.t] || GROUND.plains, r = 34, j, a;
    c.fillStyle = F(g[0]); c.fill();
    c.save(); c.clip();
    for (j = 0; j < 17; j++) { a = mapRnd(n * 31 + j) * 6.283; var R = r * Math.sqrt(mapRnd(n * 17 + j)); x = q.p[0] + Math.cos(a) * R; y = q.p[1] + Math.sin(a) * R; c.globalAlpha = paper ? 0.4 : 0.5; blob(x, y, 4 + 7 * mapRnd(n + j * 3), F(g[1 + (j % 2)]), n * 7 + j); }
    c.globalAlpha = 1;
    /* little strokes: grass, ripples of sand, cracks, moss */
    for (j = 0; j < 26; j++) {
      x = q.p[0] + (mapRnd(n * 13 + j) - 0.5) * 64; y = q.p[1] + (mapRnd(n * 19 + j) - 0.5) * 60; c.beginPath();
      if (q.t === "desert") { c.moveTo(x - 5, y); c.quadraticCurveTo(x, y - 2.4, x + 6, y - 0.4); }
      else if (q.t === "mountain" || q.t === "dungeon") { c.moveTo(x, y); c.lineTo(x + 2.6, y + 1.2); c.lineTo(x + 4, y + 3.4); }
      else if (q.t === "marsh") { c.moveTo(x - 3.4, y); c.lineTo(x + 3.4, y); }
      else { c.moveTo(x - 1.4, y); c.lineTo(x - 2, y - 2.2); c.moveTo(x, y); c.lineTo(x, y - 3); c.moveTo(x + 1.4, y); c.lineTo(x + 2.2, y - 2); }
      stroke(paper ? "rgba(74,53,36,.34)" : j % 3 ? g[2] : g[1], paper ? 0.45 : 0.75);
    }
    c.restore();
  };
  /* ---- things that stand on the ground: x, y = where they touch it, z = size ---- */
  var P = function (d, f, w) { c.fillStyle = f ? F(f) : "transparent"; var p = new Path2D(d); if (f) c.fill(p); if (w !== 0) { c.strokeStyle = INK; c.lineWidth = w || 1.5; c.stroke(p); } };
  var L = function (d, col, w) { c.strokeStyle = col === INK ? INK : F(col); c.lineWidth = w; c.stroke(new Path2D(d)); };
  var shadow = function (w) { if (!paper) { c.fillStyle = "rgba(20,14,30,.22)"; c.beginPath(); c.ellipse(1.6, 0.4, w, w * 0.3, 0, 0, 6.283); c.fill(); } };
  var IT = {
    tree: function (v) { shadow(8); P("M-1.8 0V-8H1.8V0Z", "#7a4f30"); P("M-9-10C-11-16-6-19-5-19C-4-25 5-25 6-19C11-18 11-10 7-8C3-6-6-6-9-10Z", v ? "#7cb84e" : "#5fa045"); P("M6-19C11-18 11-10 7-8C3-6-3-6-6-7.6C2-8 6-12 6-19Z", v ? "#5a953a" : "#437a35", 0); L("M-5-16C-4-19-2-20.5 0-20.6", "#c9ec92", 1.5); },
    pine: function (v) { shadow(7); P("M-1.5 0V-5H1.5V0Z", "#6b4329"); P("M0-28L6-18H3.4L8-10H4.6L9-3H-9L-4.6-10H-8L-3.4-18H-6Z", v ? "#3c7a44" : "#2f6a3e"); P("M0-28L6-18H3.4L8-10H4.6L9-3H1L3-10L1-18Z", "#23512f", 0); L("M-3-17L-1.4-21M-5-9L-3-12.6", "#7fbf72", 1.3); },
    peak: function () { shadow(17); P("M-18 0L-8-20L-4-17L3-33L9-20L12-22L20 0Z", "#8f8c84", 1.8); P("M3-33L9-20L12-22L20 0H4L8-9L3-18Z", "#67645f", 0); P("M3-33L-3.4-18.4L0-20.6L2.6-16.4L5.4-20L8.8-17.6L9-20Z", "#f7fbff", 1.2); L("M-10-9L-6-14M-4-4L-1-9", "#b9b6ab", 1.2); },
    rock: function () { shadow(7); P("M-7 0L-6-6L-1-9L5-7L8 0Z", "#a09c90"); P("M-1-9L5-7L8 0H1L2-4Z", "#7a766c", 0); },
    dune: function () { P("M-17 0C-10-9-2-12 5-9C10-7 13-3 18 0Z", "#efd18a"); P("M5-9C10-7 13-3 18 0H3C7-3 8-6 5-9Z", "#c99b53", 0); L("M-10-2C-6-5-2-6 2-6", "#fbeab8", 1.2); },
    cactus: function () { shadow(5); L("M0 0V-16M0-6H-5V-11M0-9H5V-13", INK, 6); L("M0 0V-16M0-6H-5V-11M0-9H5V-13", "#5f9a4c", 3.4); L("M-0.8-2V-15", "#96c973", 1); },
    palm: function () { shadow(6); L("M-1 0C1-6 0-12 2-17", INK, 4.4); L("M-1 0C1-6 0-12 2-17", "#9a6a3c", 2.2); P("M2-17C-4-23-9-21-12-15C-7-18-3-17 2-17C-2-27 6-28 11-25C6-24 4-20 2-17C8-22 13-20 15-13C11-17 7-17 2-17Z", "#58a04b"); },
    reed: function () { L("M-3 0C-3-6-5-9-6-12M0 0V-15M3 0C3-6 5-8 6-11", INK, 2.8); L("M-3 0C-3-6-5-9-6-12M0 0V-15M3 0C3-6 5-8 6-11", "#7fae52", 1.4); P("M-1.5-15V-20H1.5V-15Z", "#7a4c2c", 1.1); P("M4.6-11V-15H7.4V-11Z", "#7a4c2c", 1.1); },
    pool: function () { P("M-12 0C-13-4-5-6 0-5C6-7 13-4 12 0C10 4-9 4-12 0Z", "#3f7f86", 1.3); L("M-6-1.4C-3-3 1-3 3-2", "#9fdad6", 1.1); P("M4 1.4C4-0.4 9-0.4 9 1.4C8 2.6 5 2.6 4 1.4Z", "#8bc25c", 0.8); },
    dead: function () { shadow(5); L("M0 0C-1-7 1-11 0-19M0-8L-6-14M-6-14V-18M0-11L6-17M6-17L10-17", INK, 4); L("M0 0C-1-7 1-11 0-19M0-8L-6-14M-6-14V-18M0-11L6-17M6-17L10-17", "#75655a", 1.9); },
    bloom: function (v) { [[-5, -2], [0, -5], [5, -1], [1, 1]].forEach(function (q, j) { L("M" + q[0] + " " + (q[1] + 3) + "V" + q[1], "#4f8a3c", 1.1); P("M" + (q[0] - 2.1) + " " + q[1] + "A2.1 2.1 0 1 1 " + (q[0] + 2.1) + " " + q[1] + "A2.1 2.1 0 1 1 " + (q[0] - 2.1) + " " + q[1] + "Z", [["#ff8fb0", "#ffd84f"], ["#c79bff", "#fff"]][v ? 1 : 0][j % 2], 0.8); }); },
    house: function (v, own) { shadow(9); P("M-7 0V-8H7V0Z", "#ecdcbc"); P("M2 0V-8H7V0Z", "#c7b18a", 0); P("M-9-7L-5-15H5L9-7Z", own || "#b5563f"); P("M1-15H5L9-7H3Z", "rgba(20,14,30,.3)", 0); P("M-2 0V-5H1.6V0Z", "#5f3f2a", 1.1); },
    field: function (v) { P("M-12 2L-8-7L11-8L13 1Z", v ? "#e4bf4e" : "#9c6b3d", 1.1); L("M-7 1L-4.6-6.6M-1.6 1L0-7M4-0.4L4.8-7.4M9 0L8.6-7.4", v ? "#b98a2a" : "#6f4526", 1.4); },
    arch: function () { shadow(14); P("M-13 0V-13C-13-25 13-25 13-13V0Z", "#8f8678", 1.9); P("M4-21.6C10-20 13-17 13-13V0H7V-12C7-16 6-19 4-21.6Z", "#655d52", 0); P("M-7 0V-11C-7-18 7-18 7-11V0Z", 0, 1.4); c.fillStyle = paper ? "#3a2a20" : "#17111c"; c.fill(new Path2D("M-7 0V-11C-7-18 7-18 7-11V0Z")); L("M-13-7H-7M-12-15L-6-13M0-22V-16M12-15L6-13M13-7H7", INK, 1); P("M-10 3L-8 0H8L10 3Z", "#b0a695", 1.2); },
  };
  /* terrain -> [thing, version, size] */
  var SCEN = { forest: [["pine", 0, 1], ["pine", 1, 0.86], ["tree", 0, 0.9], ["pine", 0, 0.74], ["pine", 1, 1.05]], mountain: [["peak", 0, 0.92], ["rock", 0, 0.9], ["peak", 0, 0.66], ["pine", 0, 0.6], ["rock", 0, 0.7]], desert: [["dune", 0, 0.86], ["cactus", 0, 0.8], ["rock", 0, 0.6], ["dune", 0, 0.62], ["palm", 0, 0.8]], marsh: [["reed", 0, 0.85], ["pool", 0, 0.8], ["dead", 0, 0.85], ["reed", 0, 0.7], ["pool", 0, 0.6]], dell: [["tree", 1, 0.8], ["bloom", 0, 0.9], ["bloom", 1, 0.8], ["rock", 0, 0.5], ["bloom", 0, 0.8]], plains: [["field", 0, 0.9], ["house", 0, 0.7], ["tree", 1, 0.7], ["field", 1, 0.85], ["house", 0, 0.6]] };
  var things = [], add = function (q, n, dy) {
    if (q.s) return;
    if (q.t === "dungeon") { things.push([q.p[0], q.p[1] + 9 - dy, "arch", 0, 1.05, 0]); return; }
    var S = SCEN[q.t] || SCEN.plains, m = q.cap ? 5 : 11, j, a, len = q.v.length, last = null;
    for (j = 0; j < m; j++) {
      a = (j / m) * 6.283 + mapRnd(n) * 2; var dx = Math.cos(a), dz = Math.sin(a), best = 99;
      for (var h = 0; h < len; h++) { var u = q.v[h], w = q.v[(h + 1) % len], ex = w[0] - u[0], ey = w[1] - u[1], det = dx * ey - dz * ex; if (Math.abs(det) < 1e-6) continue; var T = ((u[0] - q.p[0]) * ey - (u[1] - q.p[1]) * ex) / det, U = ((u[0] - q.p[0]) * dz - (u[1] - q.p[1]) * dx) / det; if (T > 0 && U >= 0 && U <= 1) best = Math.min(best, T); }
      var it = S[Math.floor(mapRnd(n * 5 + j * 3) * S.length)], up = dz < -0.2, R = best * (tile ? 0.68 : 0.76) + (up ? 2 : -1);
      /* nothing tall in front of the units: low things below, tall things behind */
      if (dz > 0.35 && /peak|pine|tree|dead|palm/.test(it[0])) it = S[(S.indexOf(it) + 1) % S.length];
      if (dz > 0.35 && /peak|dead|palm/.test(it[0])) continue;
      if (mapRnd(n * 7 + j) < 0.16) continue;
      x = q.p[0] + dx * R; y = q.p[1] + dz * R + (up ? 3 : 0); if (last && Math.hypot(x - last[0], y - last[1]) < 7) continue; last = [x, y];
      things.push([x, y - dy, it[0], it[1], it[2] * (dz > 0.35 ? 0.72 : 0.95) * 0.72, q.o && it[0] === "house" ? q.o : 0]);
    }
  };

  if (tile) {
    C.forEach(function (q) { if (!q.s) return; var u = [0.1, 0.55, 0.85, 1][Math.min(3, q.dp - 1)]; shrink(q, 0.9); c.fillStyle = mapMix("#4aa7ba", "#1b5174", u); c.fill(); c.save(); c.clip(); for (i = 0; i < 4; i++) { x = q.p[0] + (mapRnd(q.p[0] + i) - 0.5) * 44; y = q.p[1] + (mapRnd(q.p[1] + i) - 0.5) * 40; c.beginPath(); c.moveTo(x - 5, y); c.quadraticCurveTo(x - 2.5, y - 2.6, x, y); c.quadraticCurveTo(x + 2.5, y - 2.6, x + 5, y); stroke("rgba(214,244,248,.34)", 0.9); } c.restore(); shrink(q, 2); stroke("rgba(220,246,250," + (0.34 - 0.2 * u) + ")", 0.9); });
    /* foam around the raised land */
    C.forEach(function (q) { if (q.s) return; shrink(q, -2.6, -1.5); c.fillStyle = "rgba(200,238,244,.4)"; c.fill(); });
    order.forEach(function (q) {
      if (q.s) return; var n = C.indexOf(q), g = GROUND[q.t] || GROUND.plains;
      shrink(q, 0.7, -2.4); c.fillStyle = "rgba(12,10,24,.45)"; c.fill();
      for (i = 0; i <= 5; i++) { shrink(q, 1.2, i * H / 5 - 1.6); c.fillStyle = i < 5 ? mapMix(q.o || g[2], "#17121c", 0.5 - i * 0.03) : g[0]; c.fill(); if (!i) stroke(INK, 1.5); }
      shrink(q, 1.2, H - 1.6); ground(q, n);
      if (q.o) { shrink(q, 1.2, H - 1.6); c.save(); c.clip(); c.globalAlpha = 0.07; c.fillStyle = q.o; c.fill(); c.globalAlpha = 1; shrink(q, 1.2, H - 1.6); stroke(q.o, 7.4); shrink(q, 5, H - 1.6); stroke("rgba(20,14,30,.35)", 0.8); c.restore(); }
      shrink(q, 1.2, H - 1.6); stroke(INK, 1.3); c.save(); shrink(q, 2.2, H - 1.2); c.clip(); shrink(q, 2.2, H - 2.2); stroke("rgba(255,255,255,.4)", 1); c.restore();
      add(q, n, H - 1.6);
    });
  } else {
    /* beach and shore */
    if (!paper) { land(); c.save(); c.translate(1.4, 3.4); land(); c.fillStyle = "rgba(10,26,44,.4)"; c.fill(); c.restore(); land(); stroke("#e9fbfb", 7.4); land(); stroke("#8fd3d6", 5.2); land(); stroke("#e8cf95", 3.4); }
    else { land(); c.fillStyle = PAP; c.fill(); }
    C.forEach(function (q, n) { if (q.s) return; c.beginPath(); poly(q.pts); c.save(); if (paper) c.globalAlpha = 1; ground(q, n); c.restore(); c.beginPath(); poly(q.pts); stroke(F((GROUND[q.t] || GROUND.plains)[0]), 0.6); });
    if (!paper) { land(); c.save(); c.clip(); edges(isC); stroke("rgba(236,212,152,.85)", 5.4); c.restore(); }
    /* borders: inside a region, then between regions */
    edges(function (a, b) { return !a.s && !b.s && a.r === b.r; }); stroke(paper ? "rgba(74,53,36,.75)" : "rgba(35,26,38,.62)", paper ? 0.8 : 1.1, paper ? [2.4, 2.2] : [4, 2.4]);
    /* the band in the colour of the owner, along the inside of all its land */
    var own = {}; C.forEach(function (q) { if (q.o) own[q.o] = 1; });
    Object.keys(own).forEach(function (col) {
      var mine = function () { c.beginPath(); C.forEach(function (q) { if (q.o === col) poly(q.pts); }); };
      mine(); c.globalAlpha = 0.07; c.fillStyle = col; c.fill(); c.globalAlpha = 1; c.save(); mine(); c.clip();
      edges(function (a, b) { return (a.o === col) !== (b.o === col); }); stroke(paper ? mapMix(col, PAP, 0.2) : col, paper ? 9 : 8.4); if (!paper) { edges(function (a, b) { return (a.o === col) !== (b.o === col); }); stroke("rgba(255,255,255,.28)", 3.8); } c.restore();
    });
    edges(function (a, b) { return !a.s && !b.s && a.r !== b.r; }); stroke(INK, paper ? 1.5 : 2); edges(isC); stroke(INK, paper ? 1.8 : 2.1);
    C.forEach(function (q, n) { add(q, n, 0); });
  }
  things.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (q) { c.save(); c.translate(q[0], q[1]); c.scale(q[4], q[4]); IT[q[2]](q[3], q[5]); c.restore(); });
  if (paper) { var gr = c.createRadialGradient(B[0] + B[2] / 2, B[1] + B[3] / 2, B[2] * 0.3, B[0] + B[2] / 2, B[1] + B[3] / 2, B[2] * 0.62); gr.addColorStop(0, "rgba(90,60,25,0)"); gr.addColorStop(1, "rgba(90,60,25,.38)"); c.fillStyle = gr; c.fillRect(B[0], B[1], B[2], B[3]); }
}
