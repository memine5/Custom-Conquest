/* ===== Marks of war (Request JB) =====
   A big battle leaves its field behind: G.fx.wmk = [{at, t: turn, o: loser, c: a castle was in it}], added when the battle is settled
   (host or solo), at most WMMAX, one per space, gone after WMT turns. Drawn under the units as still pictures by a drawTrapIcons wrapper;
   players only get the marks of spaces they can see. */
var WMT = 3,
  WMMAX = 12;
function wmLost(b) {
  var L = {},
    n = 0,
    list = [];
  Object.keys(b.lost || {}).forEach(function (o) {
    L[o] = 0;
    var x = b.lost[o];
    if (typeof x === "number") {
      L[o] = x;
      n += x;
      list.push({ n: x, d: "" });
    } else
      Object.keys(x || {}).forEach(function (d) {
        var q = +x[d] || 0;
        L[o] += q;
        n += q;
        list.push({ n: q, d: d });
      });
  });
  return { by: L, n: n, list: list };
}
function wmAdd(b, cas) {
  var c = cells[b.at];
  if (!c || c.dungeon || !G || G.sandbox) return;
  var X = wmLost(b),
    list = X.list.slice();
  if (!X.n && !cas) return;
  G.units.forEach(function (u) {
    if (u.at === b.at && !u.dead && !u.cd) list.push({ n: 1, d: u.def, el: isBoss(u) });
  });
  if (!cas && !bigFight(list)) return;
  var win = (b.sum && b.sum.wins) || [],
    who = Object.keys(X.by)
      .map(Number)
      .sort(function (p, q) {
        return (win.indexOf(p) >= 0) - (win.indexOf(q) >= 0) || X.by[q] - X.by[p];
      });
  G.fx = G.fx || {};
  G.fx.wmk = (G.fx.wmk || [])
    .filter(function (m) {
      return m.at !== b.at && G.turn < m.t + WMT;
    })
    .concat([{ at: b.at, t: G.turn, o: cas || who[0] || 9, c: cas ? 1 : 0 }])
    .slice(-WMMAX);
}
function wmAt(n) {
  return ((G && G.fx && G.fx.wmk) || []).filter(function (m) {
    return m.at === n && G.turn >= m.t && G.turn < m.t + WMT;
  })[0];
}
function wmText(m) {
  return "Battlefield, turn " + m.t;
}
function wmDraw(m) {
  var c = cells[m.at],
    o = fxHouseAt(m.at + 900),
    /* beside the units: always in the lower half of the space */
    x = c.p[0] + (o[0] < 0 ? -1 : 1) * Math.max(15, Math.abs(o[0])),
    y = c.p[1] + Math.max(9, Math.abs(o[1])),
    col = (F[m.o] || F[9]).c,
    g = el("g", { class: "wmark", transform: "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ")", opacity: [1, 0.75, 0.45][G.turn - m.t] }, tokG);
  tokG.insertBefore(g, tokG.firstChild);
  el("title", {}, g).textContent = wmText(m) + " (" + (F[m.o] || F[9]).name + " lost here)";
  if (c.sea) {
    /* wreckage: planks on the water */
    el("path", { d: "M-15 5q4 -3 8 0t8 0t8 0t6 0M-12 9q4 -3 8 0t8 0t7 0", fill: "none", stroke: "#bfe3ec", "stroke-width": 1, "stroke-opacity": 0.6 }, g);
    el("path", { d: "M-13 3l12 -3l1 3l-12 3zM2 5l11 1l-1 3l-11 -1zM-6 8l9 2l-1 2l-9 -2z", fill: "#6b4a2a", stroke: "#24170b", "stroke-width": 0.8 }, g);
  } else {
    el("path", { d: "M-19 3q2 -7 9 -6q3 -4 9 -2q7 -3 11 2q8 0 8 5q1 5 -8 6q-5 4 -11 2q-7 3 -11 -1q-8 0 -7 -6z", fill: "#17110c", "fill-opacity": 0.55 }, g);
    el("path", { d: "M-9 -1l-3 -3M8 4l5 1M-3 6l-3 4M-13 5l-5 2", stroke: "#17110c", "stroke-width": 1.4, "stroke-opacity": 0.6, "stroke-linecap": "round" }, g);
    /* a broken sword, a snapped spear and an arrow */
    el("path", { d: "M-13 7L-6 0M7 7L13 1M-1 8l4 -7", stroke: "#1a1208", "stroke-width": 3, "stroke-linecap": "round" }, g);
    el("path", { d: "M-13 7L-6 0", stroke: "#d6dbe0", "stroke-width": 1.7, "stroke-linecap": "round" }, g);
    el("path", { d: "M-14.5 3.5l4.5 4.5M7 7L13 1M-1 8l4 -7", stroke: "#a3763f", "stroke-width": 1.5, "stroke-linecap": "round" }, g);
    el("path", { d: "M13 1l3.5 -3.5l-1 5z", fill: "#c9ced3" }, g);
  }
  /* the loser's torn banner, leaning */
  var b = el("g", { transform: "translate(1,4) rotate(" + (o[0] < 0 ? -14 : 14) + ")" }, g);
  el("path", { d: "M0 2V-22", stroke: "#1a1208", "stroke-width": 2.8, "stroke-linecap": "round" }, b);
  el("path", { d: "M0 2V-22", stroke: "#a3763f", "stroke-width": 1.4, "stroke-linecap": "round" }, b);
  el("path", { d: "M0 -22l13 1l-3 3l4 2l-5 1l3 4l-5 -1l-1 4l-3 -3l-3 1z", fill: col, stroke: "#1a1208", "stroke-width": 0.8, "stroke-linejoin": "round" }, b);
}
(function () {
  var st0 = settle;
  settle = function (b) {
    var was = b.done,
      cas = 0;
    if (!was)
      G.units.forEach(function (u) {
        if (u.at === b.at && u.cd && (u.def === "castle" || u.def === "citadel")) cas = u.cd;
      });
    var r = st0.apply(this, arguments);
    try {
      if (!was && b.done) wmAdd(b, cas);
    } catch (e) {}
    return r;
  };
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    d0.apply(this, arguments);
    try {
      if (!tokG || !G || !G.fx || !G.fx.wmk || mtOn()) return;
      G.fx.wmk.forEach(function (m) {
        /* it appears when the fight has been shown */
        if (!cells[m.at] || !wmAt(m.at) || fogged(m.at) || BLAY[m.at]) return;
        wmDraw(m);
      });
    } catch (e) {}
  };
  var m0 = markTxt;
  markTxt = function (n) {
    var r = m0.apply(this, arguments),
      m = !fogged(n) && wmAt(n);
    return m ? r + " ⚔️ " + wmText(m) + "." : r;
  };
  var sn0 = snapshot;
  snapshot = function (k) {
    var s = sn0.apply(this, arguments),
      g = s && s.G;
    if (!k || !isSeat(k) || !g || !g.fx || !g.fx.wmk || !g.fx.wmk.length) return s;
    var a0 = acting;
    acting = k;
    try {
      var keep = g.fx.wmk.filter(function (m) {
        return !fogged(m.at);
      });
      if (keep.length !== g.fx.wmk.length) {
        if (g === G) g = s.G = Object.assign({}, G);
        g.fx = Object.assign({}, g.fx, { wmk: keep });
      }
    } catch (e) {
    } finally {
      acting = a0;
    }
    return s;
  };
})();
window.RealmWarMarks = { at: wmAt, add: wmAdd, text: wmText, max: WMMAX, turns: WMT };
