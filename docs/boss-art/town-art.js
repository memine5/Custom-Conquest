/* ===== The kingdom spread around a capital: houses, paths and walls that match its castle. In the game (998-castle-look.js) and on the page Map styles =====
   Needs castle-art.js and castle-styles.js. Houses are the pieces of the castle itself (hut, tower, deco of CSTY[style]); TOWNW = path and wall of a style.
   townArt({st, col, lv, x, y, cap, sp: [{poly, c}]}) in map units: lv = step 0 to 7 of the capital, x, y = middle of its space, cap = its outline,
   sp = spaces the town has spread to, lost = its own space belongs to someone else, so no houses there. Gives {form, z, fx, fy = foot of the castle, back, front = SVG behind / in front of the castle, defs = houses and towers they <use>, box}.
   Few, big pieces: small shapes look odd when the map is zoomed out. The same space always gets the same houses, a later step only adds some. */
var TOWNW = {
  /* path; wall: face, shadow, top; post: kind, colour, second colour */
  field: { p: "#c9b088", w: ["#d9cba8", "#a08f6e", "#efe5c9"], k: "m" },
  dead: { p: "#8b8a70", w: ["#7d8a78", "#46523f", "#a8b59c"], k: "s", c: "#59645a" },
  frost: { p: "#a9ccd0", w: ["#cfe3ea", "#7fa8b8", "#eef8fb"], k: "u", c: "#dff1f5" },
  forge: { p: "#8f8580", w: ["#7b7f86", "#4b4e56", "#9da2aa"], k: "m", c: "#e2a93b" },
  mist: { p: "#c3b0dd", w: ["#9a86c4", "#5f4d86", "#e6b84a"], k: "u", c: "#efe3fb", c2: "#9a86c4" },
  gold: { p: "#e8c976", w: ["#f3e4bc", "#c9a863", "#ffd24a"], k: "b", c: "#ffd24a" },
  thorn: { p: "#b18a55", w: ["#5f9a3e", "#457a30", "#8fc65a"], k: "h", c: "#79b34c" },
  blood: { p: "#a35a55", w: ["#8c3a3c", "#4d1a20", "#b05050"], k: "c", c: "#3c3640" },
  wind: { p: "#ddd3b8", w: ["#ece7da", "#aba48f", "#fffdf5"], k: "u", c: "#fffdf5", c2: "#f2a03a" },
  fate: { p: "#cfd6dc", w: ["#f4f1ea", "#bdb7aa", "#2fd0e0"], k: "m", c: "#f4f1ea", c2: "#f0509a" },
  star: { p: "#a59bd6", w: ["#cdc4f0", "#8478b8", "#e8e2ff"], k: "b", c: "#ffe27a", c2: "#8478b8" },
  rock: { p: "#8f897d", w: ["#aaa498", "#6d675c", "#c9c4b8"], k: "m", c: "#c9c4b8", b: 1.25 },
  ember: { p: "#9a7460", w: ["#6a5a54", "#3a2e2c", "#87746c"], k: "f", c: "#ff8a2a", c2: "#ffd04a" },
  haze: { p: "#9c8fb5", w: ["#6d6192", "#3d3358", "#241d38"], k: "u", c: "#8a7cb0", c2: "#ffd27a" },
  beast: { p: "#c19a62", w: ["#b58a56", "#74502c", "#d8b878"], k: "s", c: "#c79a62" },
  chord: { p: "#dfc58f", w: ["#c9853c", "#8a5220", "#f0dcae"], k: "m", c: "#fffaf0", c2: "#2e2018" },
  eclipse: { p: "#a7a9c4", w: ["#8b8fb8", "#4c4f74", "#f3dfae"], k: "s", c: "#f3dfae", c2: "#6a6e98" },
  oath: { p: "#e9dcb0", w: ["#e9dcb8", "#cdbf9a", "#fbf5e4"], k: "b", c: "#f0c24a" },
  pact: { p: "#a58ab5", w: ["#8a62a2", "#553568", "#b58acb"], k: "h", c: "#6d9a62", c2: "#f2b4ff" },
  arcana: { p: "#8b93d2", w: ["#5a60b4", "#33377a", "#f3ead2"], k: "m", c: "#a2434e", c2: "#3f8a7a" },
};
var townArt, townWall;
(function () {
  var O = BA.o, n = function (v) { return Math.round(v * 10) / 10; };
  var rnd = function (a) { a = (a * 2654435761) >>> 0; return function () { a = (a + 0x6d2b79f5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  var P = function (d, f, w, s) { return '<path d="' + d + '" fill="' + (f || "none") + '"' + (w ? ' stroke="' + (s || O) + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"' : "") + "/>"; };
  var inside = function (p, x, y) { var r = false, i, j; for (i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
  var seg = function (a, b, x, y) { var dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y); };
  var edge = function (p, x, y) { return Math.min.apply(null, p.map(function (q, i) { return seg(q, p[(i + 1) % p.length], x, y); })); };
  /* the outline of several spaces together, pulled in by d: loops of points */
  var outline = function (polys, d) {
    var K = function (q) { return q[0].toFixed(1) + "," + q[1].toFixed(1); }, E = {}, next = {}, out = [];
    polys.forEach(function (p) {
      var a = 0, i; p = p.filter(function (q, i) { return K(q) !== K(p[(i + 1) % p.length]); });
      for (i = 0; i < p.length; i++) { var u = p[i], v = p[(i + 1) % p.length]; a += u[0] * v[1] - v[0] * u[1]; }
      if (a < 0) p = p.slice().reverse();
      p.forEach(function (q, i) { E[K(q) + "|" + K(p[(i + 1) % p.length])] = [q, p[(i + 1) % p.length]]; });
    });
    Object.keys(E).forEach(function (k) { var s = k.split("|"); if (!E[s[1] + "|" + s[0]]) next[s[0]] = E[k]; });
    Object.keys(next).forEach(function (s) {
      var L = [], k = s; while (next[k]) { var e = next[k]; delete next[k]; L.push(e[0]); k = K(e[1]); }
      L = L.filter(function (q, i) { var b = L[(i + 1) % L.length]; return Math.hypot(b[0] - q[0], b[1] - q[1]) > 5; });
      if (L.length < 3) return;
      out.push(L.map(function (q, i) {
        var a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length], f = function (u, v) { var l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; }, m = f(a, q), w = f(q, b), t = Math.max(0.55, 1 + m[0] * w[0] + m[1] * w[1]);
        return [q[0] + ((m[0] + w[0]) / t) * d, q[1] + ((m[1] + w[1]) / t) * d];
      }));
    });
    return out;
  };
  /* one post on top of a wall, all of one colour go into one path */
  var POST = {
    m: function (x, y, z) { return "M" + n(x - 2 * z) + " " + n(y) + "v" + n(-3.6 * z) + "h" + n(4 * z) + "v" + n(3.6 * z) + "Z"; },
    s: function (x, y, z) { return "M" + n(x - 1.9 * z) + " " + n(y + 1) + "v" + n(-4 * z) + "L" + n(x) + " " + n(y - 7 * z) + "L" + n(x + 1.9 * z) + " " + n(y + 1 - 4 * z) + "v" + n(4 * z) + "Z"; },
    c: function (x, y, z) { return "M" + n(x - 2.2 * z) + " " + n(y) + "L" + n(x) + " " + n(y - 8 * z) + "L" + n(x + 2.2 * z) + " " + n(y) + "Z"; },
    u: function (x, y, z) { return "M" + n(x - 3 * z) + " " + n(y) + "C" + n(x - 3 * z) + " " + n(y - 5.4 * z) + " " + n(x + 3 * z) + " " + n(y - 5.4 * z) + " " + n(x + 3 * z) + " " + n(y) + "Z"; },
    b: function (x, y, z) { var r = n(2.4 * z); return "M" + n(x - r) + " " + n(y - r) + "a" + r + " " + r + " 0 1 0 " + 2 * r + " 0a" + r + " " + r + " 0 1 0 " + -2 * r + " 0Z"; },
    h: function (x, y, z) { return "M" + n(x - 4.6 * z) + " " + n(y + 1.6) + "C" + n(x - 6 * z) + " " + n(y - 5 * z) + " " + n(x + 6 * z) + " " + n(y - 5.4 * z) + " " + n(x + 4.6 * z) + " " + n(y + 1.6) + "Z"; },
    f: function (x, y, z) { return "M" + n(x) + " " + n(y) + "C" + n(x - 4 * z) + " " + n(y - 1) + " " + n(x - 1.6 * z) + " " + n(y - 4 * z) + " " + n(x) + " " + n(y - 8 * z) + "C" + n(x + 1.6 * z) + " " + n(y - 4 * z) + " " + n(x + 4 * z) + " " + n(y - 1) + " " + n(x) + " " + n(y) + "Z"; },
  };
  /* walls along loops: big = 1 the strong wall with towers. Gives [behind the town, in front of it] */
  townWall = function (st, loops, big, gate) {
    var W = TOWNW[st] || TOWNW.field, T = CSTY[st] || CSTY.field, H = big ? 7.5 : 4.4, B = big ? 3.4 : 2.4, best = null, res = [];
    if (gate) loops.forEach(function (L) { L.forEach(function (a, i) { var b = L[(i + 1) % L.length], w = Math.abs(a[0] - b[0]); if (a[0] > b[0] && Math.abs(a[1] - b[1]) < w * 0.45 && w > 17 && (!best || w - Math.hypot((a[0] + b[0]) / 2 - gate[0], (a[1] + b[1]) / 2 - gate[1]) > best[2])) best = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, w - Math.hypot((a[0] + b[0]) / 2 - gate[0], (a[1] + b[1]) / 2 - gate[1])]; }); });
    /* corner towers: first where the wall turns from the back to the front, then the other corners that are far enough away */
    var TW = [], face = function (a, b) { return (b[0] - a[0]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1) < -0.35 ? 1 : 0; };
    if (big) [1, 0].forEach(function (must) { loops.forEach(function (L) { L.forEach(function (a, i) { var u = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length], f = face(u, a) + face(a, b); if ((f === 1) === !!must && !TW.some(function (z) { return Math.hypot(z[0] - a[0], z[1] - a[1]) < (must ? 8 : 26); })) TW.push([a[0], a[1], f ? 1 : 0]); }); }); });
    [0, 1].forEach(function (front) {
      var q = "", low = "", up = "", pa = "", pb = "", tw = TW.filter(function (a) { return a[2] === front; }), s = "", ni = 0;
      loops.forEach(function (L) {
        L.forEach(function (a, i) {
          var b = L[(i + 1) % L.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, fr = face(a, b);
          if (fr !== front) return;
          var A = n(a[0]) + " " + n(a[1]), Z = n(b[0]) + " " + n(b[1]), A2 = n(a[0]) + " " + n(a[1] - H), Z2 = n(b[0]) + " " + n(b[1] - H);
          q += "M" + A + "L" + Z + "L" + Z2 + "L" + A2 + "Z"; low += "M" + A + "L" + Z; up += "M" + A2 + "L" + Z2;
          var m = Math.max(1, Math.round(l / (big ? 15 : 12))), j; for (j = 0; j < m; j++) { var t = (j + 0.5) / m, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; if (best && fr && Math.hypot(x - best[0], y - best[1]) < 6) continue; var d = POST[W.k](x, y - H - B * 0.2, (big ? 1.3 : 1) * (W.b || 1)); if (W.c2 && ni++ % 2) pb += d; else pa += d; }
        });
      });
      if (q) s += P(q, O, B + 2) + P(q, W.w[0], B, W.w[0]) + P(low, "", B * 0.7, W.w[1]) + P(up, "", B, W.w[2]) + (pa ? P(pa, W.c || W.w[2], 1.1) : "") + (pb ? P(pb, W.c2, 1.1) : "");
      tw.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (a) { s += '<use href="#t5" transform="translate(' + n(a[0]) + "," + n(a[1] + 2) + ') scale(.4)"/>'; });
      if (front && best) s += '<g transform="translate(' + n(best[0]) + "," + n(best[1] + 1.4) + ") scale(" + (big ? 0.52 : 0.4) + ')">' + T.gate() + "</g>";
      res.push(s);
    });
    return res;
  };
  /* where houses stand: evenly, n of them, away from the edge, the paths and what lies in rects */
  var places = function (poly, m, seed, ways, rects) {
    var r = rnd(seed), X = poly.map(function (q) { return q[0]; }), Y = poly.map(function (q) { return q[1]; }), x0 = Math.min.apply(null, X), x1 = Math.max.apply(null, X), y0 = Math.min.apply(null, Y), y1 = Math.max.apply(null, Y), out = [];
    for (var i = 0; i < m; i++) {
      var b = null, t;
      for (t = 0; t < 40; t++) {
        var x = x0 + (x1 - x0) * r(), y = y0 + (y1 - y0) * r(); if (!inside(poly, x, y) || edge(poly, x, y) < 11 || !inside(poly, x, y - 13) || !inside(poly, x, y + 14)) continue;
        if (rects.some(function (q) { return x > q[0] && x < q[2] && y > q[1] && y < q[3]; })) continue;
        if (ways.some(function (w) { for (var j = 1; j < w.length; j++) if (seg(w[j - 1], w[j], x, y - 2) < 7.6) return true; return false; })) continue;
        var d = Math.min.apply(null, out.map(function (q) { return Math.hypot(q[0] - x, (q[1] - y) * 1.25); }).concat(60)); if (d > 11.5 && (!b || d > b[2])) b = [x, y, d];
      }
      if (b) out.push(b);
    }
    return out;
  };
  townArt = function (o) {
    var st = CSTY[o.st] ? o.st : "field", T = CSTY[st], W = TOWNW[st], lv = o.lv | 0, form = lv >= 7 ? "cap3" : lv >= 4 ? "cap2" : "cap1", z = [0.42, 0.38, 0.36][lv >= 7 ? 2 : lv >= 4 ? 1 : 0], fx = o.x, fy = o.y - 1, sp = lv >= 2 ? o.sp || [] : [];
    var back = "", front = "", ways = [], road = "", items = [], cen = [[fx, fy + 3]];
    /* each space is joined to the nearest one the town already has */
    sp.forEach(function (s) {
      var a = cen.reduce(function (m, q) { return Math.hypot(q[0] - s.c[0], q[1] - s.c[1]) < Math.hypot(m[0] - s.c[0], m[1] - s.c[1]) - 1 ? q : m; }), b = s.c, r = rnd(Math.round(b[0] * 7 + b[1] * 131))(), k = (r < 0.5 ? -1 : 1) * 0.12, c = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * k, (a[1] + b[1]) / 2 + (b[0] - a[0]) * k], w = [a], t;
      for (t = 1; t < 7; t++) { var u = t / 6; w.push([a[0] * (1 - u) * (1 - u) + 2 * c[0] * u * (1 - u) + b[0] * u * u, a[1] * (1 - u) * (1 - u) + 2 * c[1] * u * (1 - u) + b[1] * u * u]); }
      ways.push(w); cen.push(b); road += "M" + n(a[0]) + " " + n(a[1]) + "Q" + n(c[0]) + " " + n(c[1]) + " " + n(b[0]) + " " + n(b[1]);
    });
    if (road) back += P(road, "", 7, "rgba(23,18,28,.75)") + P(road, "", 5, W.p);
    var wl = lv >= 3 ? townWall(st, outline([o.cap].concat(sp.map(function (s) { return s.poly; })), 6), lv >= 6, [fx, fy + 30]) : ["", ""];
    back += wl[0];
    var add = function (L, m) { L.slice(0, m).forEach(function (q, i) { items.push([q[0], q[1], [0, 1, 3, 2, 1, 4, 0, 3][i % 8]]); }); };
    if (lv >= 1 && !o.lost) add(places(o.cap, 7, Math.round(o.x * 13 + o.y * 7), [], [[fx - 27, fy - 40, fx + 27, fy + 12]]), lv >= 5 ? 7 : lv >= 2 ? 5 : 3);
    sp.forEach(function (s) { add(places(s.poly, 6, Math.round(s.c[0] * 13 + s.c[1] * 7), ways, []), lv >= 5 ? 6 : 4); });
    var hz = lv >= 5 ? 0.5 : 0.45, use = {};
    items.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (q) { use[q[2]] = 1; var s = '<use href="#t' + q[2] + '" transform="translate(' + n(q[0]) + "," + n(q[1]) + ") scale(" + hz + ')"/>'; if (q[1] <= fy) back += s; else front += s; });
    front += wl[1]; if (lv >= 6) use[5] = 1;
    var defs = Object.keys(use).map(function (k) { return '<g id="t' + k + '">' + (k < 2 ? T.hut(+k ? 1 : -1) : k < 3 ? T.tower(8.4, 21, 1) : k > 4 ? T.tower(9, 25, 1) : T.deco(k < 4 ? -1 : 1, false)) + "</g>"; }).join("");
    var X = [], Y = []; [o.cap].concat(sp.map(function (s) { return s.poly; })).forEach(function (p) { p.forEach(function (q) { X.push(q[0]); Y.push(q[1]); }); });
    var x0 = Math.floor(Math.min.apply(null, X) - 12), y0 = Math.floor(Math.min.apply(null, Y) - 26), col = function (s) { return s.replace(/"@"/g, '"' + o.col + '"'); };
    return { form: form, z: z, fx: fx, fy: fy, bare: lv >= 1, back: col(back), front: col(front), defs: col(defs), box: [x0, y0, Math.ceil(Math.max.apply(null, X) + 12) - x0, Math.ceil(Math.max.apply(null, Y) + 12) - y0] };
  };
  townArt.outline = outline;
})();
