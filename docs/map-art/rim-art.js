/* Every region of the map as one raised board tile: rounded corners, a side wall, a dark outline and a light edge; the sea stays open.
   mapRims(c, C, E, poly, stroke) draws foam, shadow and side walls at once and gives {each(f) = f(number) for every space, cut out to
   the shape of its tile (for the ground), done() = lines between spaces, one band in the owner's colour around touching spaces, outline}. The side wall has the colour of
   the kingdom that holds the whole region, else a dark version of the ground. A dungeon joins the region it shares the longest border with. */
function mapRims(c, C, E, poly, stroke, P0) {
  var R = {}, INK = "#231a26", of = [], TL = rimTools(c, C), loops = TL.loops, path = TL.path;
  C.forEach(function (q, n) { if (!q.s && q.t !== "dungeon") of[n] = "r" + q.r; });
  /* dungeons, again and again until those behind another dungeon have found their region too */
  for (var t = 0; t < 4; t++) {
    var near = {}; E.forEach(function (e) { var a = e.c[0], b = e.c[1]; if (b === undefined) return; [[a, b], [b, a]].forEach(function (z) { if (C[z[0]].t !== "dungeon" || of[z[0]] || !of[z[1]]) return; var m = (near[z[0]] = near[z[0]] || {}); m[of[z[1]]] = (m[of[z[1]]] || 0) + Math.hypot(e.a[0] - e.b[0], e.a[1] - e.b[1]); }); });
    Object.keys(near).forEach(function (n) { of[n] = Object.keys(near[n]).sort(function (a, b) { return near[n][b] - near[n][a]; })[0]; });
  }
  C.forEach(function (q, n) { if (q.s) return; var k = (of[n] = of[n] || "d" + n); (R[k] = R[k] || []).push(n); });
  /* only the tiles that reach into the part that is painted */
  var KS = Object.keys(R).filter(function (k) { return R[k].some(function (n) { return cvNear(C[n], P0, 74); }); });
  var LP = {}; KS.forEach(function (k) { LP[k] = loops(R[k]); });
  var shape = function (k, d, dy, r) { c.beginPath(); LP[k].forEach(function (P) { path(P, d, dy, r || 6); }); };
  var D0 = 1.7, UP = -1.4, H = 6, col = function (k) { var L = R[k].filter(function (n) { return C[n].t !== "dungeon"; }), f = L.length && C[L[0]].o; return f && L.every(function (n) { return C[n].o === f; }) ? f : (GROUND[C[L.length ? L[0] : R[k][0]].t] || GROUND.plains)[2]; };
  /* foam, shadow, side wall */
  KS.forEach(function (k) { shape(k, -4.4, 1.6, 9); c.fillStyle = "#8fd3d6"; c.fill(); }); KS.forEach(function (k) { shape(k, -2.6, 1.2, 8); c.fillStyle = "#effcfb"; c.fill(); });
  KS.forEach(function (k) { shape(k, 0, H + 1.6, 7); c.fillStyle = "rgba(12,10,24,.5)"; c.fill(); });
  KS.forEach(function (k) { shape(k, D0, UP + H, 6); stroke(INK, 2.4); });
  KS.forEach(function (k) { var g = col(k); for (var j = 0; j <= 5; j++) { shape(k, D0, UP + H - (j * H) / 5, 6); c.fillStyle = mapMix(g, "#17121c", 0.52 - j * 0.03); c.fill(); } });
  return {
    /* the outline of any set of spaces as a path: d = further in, dy = lower, r = roundness */
    area: TL.area,
    each: function (f) { KS.forEach(function (k) { c.save(); shape(k, D0, UP, 6); c.clip(); R[k].forEach(f); c.restore(); }); },
    done: function () {
      KS.forEach(function (k) {
        c.save(); shape(k, D0, UP, 6); c.clip();
        var own = {}; R[k].forEach(function (n) { if (!cvNear(C[n], P0, 100)) return; var o = C[n].o ? C[n].o + (C[n].o2 ? "|" + C[n].o2 : "") : 0; (own[o] = own[o] || []).push(n); });
        /* thin line between spaces */
        R[k].forEach(function (n) { c.beginPath(); poly(C[n]); stroke("rgba(29,21,32,.6)", 1.3); });
        Object.keys(own).forEach(function (o) { if (o === "0") return; c.save(); c.beginPath(); own[o].forEach(function (n) { poly(C[n]); }); c.clip(); var l = loops(own[o]), ln = function () { c.beginPath(); l.forEach(function (P) { path(P, 0, 0, 5); }); LP[k].forEach(function (P) { path(P, D0, UP, 6); }); }; ln(); stroke("rgba(20,14,30,.32)", 13); ln(); stroke(o.split("|")[0], 11);
          /* shared by two allies: the second colour on the ally's half of every space */
          if (o.indexOf("|") > 0) { c.beginPath(); own[o].forEach(function (n) { var p = C[n].p, z = C[n].side || [1, 0], x = z[0], y = z[1], r = 60; c.moveTo(p[0] - y * r, p[1] + x * r); c.lineTo(p[0] - y * r + x * r, p[1] + x * r + y * r); c.lineTo(p[0] + y * r + x * r, p[1] - x * r + y * r); c.lineTo(p[0] + y * r, p[1] - x * r); c.closePath(); }); c.clip(); ln(); stroke(o.split("|")[1], 11); }
          c.restore(); });
        Object.keys(own).forEach(function (o) { if (o === "0") return; c.beginPath(); loops(own[o]).forEach(function (P) { path(P, 0, 0, 5); }); stroke(INK, 1.6); });
        c.restore();
        c.save(); shape(k, D0 + 0.9, UP, 5); c.clip(); shape(k, D0 + 0.9, UP + 0.4, 5); stroke("rgba(255,255,255,.5)", 2); c.restore();
        shape(k, D0, UP, 6); stroke(INK, 2);
      });
    },
  };
}
/* outlines of sets of spaces, for this canvas: loops(list) = closed lines, path(line, d, dy, r) = one of them with round corners, area(list, d, dy, r) = the whole set */
function rimTools(c, C) {
  var K = function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); };
  var fwd = function (q) { return q.dir > 0 ? q.v : q.v.slice().reverse(); };
  var loops = function (L) {
    var D = {}, st = {}, out = []; L.forEach(function (n) { var v = fwd(C[n]); v.forEach(function (a, i) { var b = v[(i + 1) % v.length]; if (K(a) !== K(b)) D[K(a) + "|" + K(b)] = [a, b]; }); });
    Object.keys(D).forEach(function (k) { var z = k.split("|"); if (!D[z[1] + "|" + z[0]]) (st[z[0]] = st[z[0]] || []).push(D[k]); });
    Object.keys(st).forEach(function (k) { while (st[k].length) { var p = [], e = st[k].pop(), g = 0; while (e && g++ < 999) { p.push(e[0]); var nx = st[K(e[1])]; e = nx && nx.pop(); } if (p.length > 2) out.push(p); } });
    return out;
  };
  var path = function (P, d, dy, r) {
    var n = P.length, N = P.map(function (a, i) { var b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; });
    var V = P.map(function (a, i) { var u = N[(i + n - 1) % n], w = N[i], s = Math.max(0.45, 1 + u[0] * w[0] + u[1] * w[1]); return [a[0] + (d * (u[0] + w[0])) / s, a[1] + (d * (u[1] + w[1])) / s + (dy || 0)]; });
    var m = function (i) { var a = V[i % n], b = V[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, z = m(0); c.moveTo(z[0], z[1]);
    for (var i = 1; i <= n; i++) { var b = V[i % n], e = m(i % n), q = m(i - 1); c.arcTo(b[0], b[1], e[0], e[1], Math.min(r, 0.8 * Math.hypot(b[0] - q[0], b[1] - q[1]), 0.8 * Math.hypot(b[0] - e[0], b[1] - e[1]))); c.lineTo(e[0], e[1]); }
    c.closePath();
  };
  return { loops: loops, path: path, area: function (L, d, dy, r) { c.beginPath(); loops(L).forEach(function (P) { path(P, d, dy, r || 6); }); } };
}
