/* ===== movement path preview while dragging, and a fading trail for every move ===== */
var MVPATH = null;
/* the spaces a drag passed over between its start and the target n */
function dragVia(D, n) {
  return (D.vp || []).filter(function (c) {
    return c !== D.at && c !== n;
  });
}
function mvPathDraw(from, to, via) {
  var L = tokG && tokG.parentNode;
  if (!L) return;
  if (!MVPATH || !MVPATH.isConnected) {
    MVPATH = el("g", { class: "mvpath", "pointer-events": "none" });
    L.insertBefore(MVPATH, tokG);
  }
  MVPATH.innerHTML = "";
  if (to === null || to === undefined || to === from || !reach || !(reach[to] > 0)) return;
  var rt = [to],
    z = reachPar[to],
    g = 0,
    rv = via && via.length ? routeVia(moveSel, acting, via, to) : null;
  if (rv) rt = [from].concat(rv.mid, [to]);
  else {
    while (z !== undefined && z !== from && g++ < 60) {
      rt.push(z);
      z = reachPar[z];
    }
    rt.push(from);
    rt.reverse();
  }
  /* start the line where the moving token really sits (tokens are offset inside their space), not at the space's centre */
  var p0 = null,
    mu = G.units.filter(function (u) {
      return moveSel[u.id] && u.at === from && !u.dead;
    })[0],
    tk = mu && tokAt(from, mu.owner, mu.def);
  if (tk && tk.getAttribute("data-x") !== null) p0 = [+tk.getAttribute("data-x"), +tk.getAttribute("data-y")];
  mvPathShape(MVPATH, rt, (PAL[FC[acting]] || PAL[0]).c, true, p0);
  if (rv && rv.used) mvStopDots(MVPATH, rv.used, (PAL[FC[acting]] || PAL[0]).c);
  /* how many units the move carries, at the end of the line */
  var cnt = G.units.filter(function (u) {
    return moveSel[u.id] && u.at === from && !u.dead;
  }).length;
  if (cnt > 1 && cells[to]) {
    var cg = el("g", { class: "mvcount", "pointer-events": "none" }, MVPATH),
      cx = cells[to].p[0],
      cy = cells[to].p[1] - 20;
    el("rect", { x: cx - 13, y: cy - 8, width: 26, height: 14, rx: 7, fill: "#1a1206", stroke: (PAL[FC[acting]] || PAL[0]).c, "stroke-width": 1.6 }, cg);
    var ct = el("text", { x: cx, y: cy + 3, "text-anchor": "middle", style: "font:800 10px system-ui,sans-serif;fill:#fff6c8" }, cg);
    ct.textContent = cnt + "\u00d7";
  }
}
/* numbered dots on the stops of a queue */
function mvStopDots(par, used, col) {
  used.forEach(function (n, i) {
    var c = cells[n];
    if (!c) return;
    var g = el("g", { class: "mvstop", "pointer-events": "none" }, par);
    el("circle", { cx: c.p[0], cy: c.p[1] - 14, r: 7, fill: "#1a1206", stroke: col, "stroke-width": 2 }, g);
    var t = el(
      "text",
      {
        x: c.p[0],
        y: c.p[1] - 10.8,
        "text-anchor": "middle",
        style: "font:800 9px system-ui,sans-serif;fill:#fff6c8",
      },
      g,
    );
    t.textContent = String(i + 1);
  });
}
function mvPathShape(par, rt, col, live, p0) {
  var pts = rt.map(function (n) {
    return cells[n].p;
  });
  if (p0 && p0[0] === p0[0] && p0[1] === p0[1]) pts[0] = p0;
  if (pts.length < 2) return null;
  var d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
  for (var i = 1; i < pts.length; i++) {
    if (i < pts.length - 1) {
      var mx = (pts[i][0] + pts[i + 1][0]) / 2,
        my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += " Q" + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1) + " " + mx.toFixed(1) + " " + my.toFixed(1);
    } else d += " L" + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1);
  }
  var g = el("g", {}, par);
  el(
    "path",
    {
      d: d,
      fill: "none",
      stroke: "rgba(0,0,0,.55)",
      "stroke-width": live ? 5.5 : 4.5,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    },
    g,
  );
  var p = el(
    "path",
    {
      d: d,
      fill: "none",
      stroke: col,
      "stroke-width": live ? 2.8 : 2.2,
      "stroke-dasharray": "7 6",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      class: live ? "mvdash" : "",
    },
    g,
  );
  for (var j = 1; j < pts.length - 1; j++)
    el(
      "circle",
      {
        cx: pts[j][0].toFixed(1),
        cy: pts[j][1].toFixed(1),
        r: live ? 3.2 : 2.6,
        fill: col,
        stroke: "#000",
        "stroke-width": 1,
      },
      g,
    );
  var a = pts[pts.length - 1],
    b = pts[pts.length - 2],
    ang = Math.atan2(a[1] - b[1], a[0] - b[0]),
    s = live ? 8 : 6.5;
  el(
    "path",
    {
      d:
        "M" +
        (a[0] - Math.cos(ang) * 14).toFixed(1) +
        " " +
        (a[1] - Math.sin(ang) * 14).toFixed(1) +
        " l" +
        (-Math.cos(ang - 0.5) * s).toFixed(1) +
        " " +
        (-Math.sin(ang - 0.5) * s).toFixed(1) +
        " M" +
        (a[0] - Math.cos(ang) * 14).toFixed(1) +
        " " +
        (a[1] - Math.sin(ang) * 14).toFixed(1) +
        " l" +
        (-Math.cos(ang + 0.5) * s).toFixed(1) +
        " " +
        (-Math.sin(ang + 0.5) * s).toFixed(1),
      stroke: col,
      "stroke-width": live ? 3 : 2.4,
      fill: "none",
      "stroke-linecap": "round",
    },
    g,
  );
  if (live && rt.length > 1) {
    var n = rt.length - 1,
      t = el(
        "text",
        {
          x: a[0].toFixed(1),
          y: (a[1] + 24).toFixed(1),
          "text-anchor": "middle",
          style: "font:800 11px system-ui,sans-serif;fill:#fff;stroke:#000;stroke-width:3px;paint-order:stroke",
        },
        g,
      );
    t.textContent = n + (n === 1 ? " step" : " steps");
  }
  return g;
}
(function () {
  var dm0 = dragMove;
  dragMove = function (ev) {
    var r = dm0.apply(this, arguments);
    try {
      var D = DRAG;
      if (D && D.on) {
        var n = cellUnder(ev),
          now = Date.now();
        /* the spaces you linger on (about 0.1 s) become numbered stops, in order; going back to an earlier stop drops the ones after it */
        if (n >= 0 && n !== D.vl) {
          D.vp = D.vp || [D.at];
          if (D.vl !== undefined && D.vl >= 0 && D.vl !== D.at && now - D.vt >= 100 && D.vp.indexOf(D.vl) < 0) D.vp.push(D.vl);
          var vi = D.vp.indexOf(n);
          if (vi >= 0) D.vp.length = vi + 1;
          D.vl = n;
          D.vt = now;
        }
        if (n !== D.pn) {
          D.pn = n;
          mvPathDraw(D.at, n, dragVia(D, n));
        }
      }
    } catch (e) {}
    return r;
  };
})();
(function () {
  var de0 = dragEnd;
  dragEnd = function () {
    if (MVPATH) MVPATH.innerHTML = "";
    return de0.apply(this, arguments);
  };
})();
(function () {
  var sg0 = startGlides;
  startGlides = function () {
    var before = GLIDES.length,
      keep = GLIDES.slice();
    var r = sg0.apply(this, arguments);
    try {
      if (reduceMo()) return r;
      var L = tokG && tokG.parentNode;
      GLIDES.forEach(function (g) {
        if (keep.indexOf(g) >= 0 || g.tp || g.mp || g.ug || !g.r || g.r.length < 2 || g.trail) return;
        g.trail = 1;
        if (
          g.r.every(function (n) {
            return fogged(n);
          })
        )
          return;
        var o = +String(g.key).split("|")[1];
        if (noSeat(o)) return;
        var tg = el("g", { class: "mvtrail", "pointer-events": "none" });
        L.insertBefore(tg, tokG);
        mvPathShape(tg, g.r, (PAL[FC[o]] || PAL[0]).c, false);
        if (tg.animate)
          tg.animate([{ opacity: 0 }, { opacity: 0.85, offset: 0.1 }, { opacity: 0.85, offset: 0.7 }, { opacity: 0 }], {
            duration: g.dur + 1400,
            fill: "forwards",
          });
        setTimeout(function () {
          tg.remove();
        }, g.dur + 1500);
      });
    } catch (e) {}
    return r;
  };
})();
