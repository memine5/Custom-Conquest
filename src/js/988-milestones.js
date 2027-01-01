/* Milestone effects (lobby modifier): turns 1-10 a cleared dungeon also draws a card; from turn 15 wind tunnels
   link all capitals over land and slipstreams link them over sea (+1 move along them, like Stone Roads, no sea bridge) and the buy limit is removed. */
function mlOn() {
  return !!(G && G.milestone);
}
function mlEarly() {
  return mlOn() && G.turn <= 10;
}
function mlLate() {
  return mlOn() && G.turn >= 15;
}
/* one Event card for the kingdom that cleared a dungeon, else a Treasure card; returns a short text or "" */
function mlDungeonCard(k) {
  if (!mlEarly()) return "";
  if (!G.noCards) {
    var C = ensureCards(),
      d = deckById(C.deck[k]);
    if (d && d.kind !== "none" && C.hand[k].length < hmax(k) && drawFor(k, 1)) return "an Event card";
  }
  var T0 = ensureTr();
  if (T0.hand[k].length < tmax(k) && T0.pile[k].length) {
    var te = tGain(k);
    if (te) return "the Treasure card " + tName(te);
  }
  return "";
}
/* shared tunnel network: shortest paths between every pair of capitals still in play, cached per turn */
var MLTUN = { sig: "", edges: [] };
function mlTunnelEdges() {
  if (!mlLate() && !mevOn("winds")) return [];
  var caps = [];
  seatKs().forEach(function (k) {
    if (isOff(k)) return;
    var h = homeIdx(k);
    if (h >= 0 && caps.indexOf(h) < 0) caps.push(h);
  });
  var sig = G.turn + ":" + caps.join(",");
  if (MLTUN.sig === sig && MLTUN.g === G) return MLTUN.edges;
  var E = [],
    seen = {};
  caps.forEach(function (a, i) {
    var par = {},
      q = [a];
    par[a] = -1;
    for (var x = 0; x < q.length; x++) {
      var c = q[x];
      cells[c].nb.forEach(function (w) {
        if (par[w] !== undefined || cells[w].dungeon || cells[w].sea) return;
        par[w] = c;
        q.push(w);
      });
    }
    caps.slice(i + 1).forEach(function (b) {
      if (par[b] === undefined) return;
      for (var z = b; par[z] !== -1; z = par[z]) {
        var y = par[z],
          key = Math.min(z, y) + "-" + Math.max(z, y);
        if (!seen[key]) {
          seen[key] = 1;
          E.push([z, y]);
        }
      }
    });
  });
  MLTUN = { sig: sig, edges: E, g: G };
  return E;
}
/* what it costs a slipstream to cross each sea space: it keeps to open water, so the shore is dear and the deep is cheap */
function mlSeaCost() {
  var far = [],
    q = [];
  cells.forEach(function (c, n) {
    if (
      c.sea &&
      c.nb.some(function (w) {
        return !cells[w].sea;
      })
    ) {
      far[n] = 1;
      q.push(n);
    }
  });
  for (var x = 0; x < q.length; x++)
    cells[q[x]].nb.forEach(function (w) {
      if (cells[w].sea && !far[w]) {
        far[w] = far[q[x]] + 1;
        q.push(w);
      }
    });
  return cells.map(function (c, n) {
    return far[n] === 1 ? 4 : far[n] === 2 ? 1.6 : 1;
  });
}
/* slipstreams: the same idea over the sea. Each capital gets its nearest sea space, and an all-sea path through open water
   links every pair */
var MLSLIP = { sig: "", edges: [] };
function mlSlipEdges() {
  if (!mlLate() && !mevOn("winds")) return [];
  var caps = [];
  seatKs().forEach(function (k) {
    if (isOff(k)) return;
    var h = homeIdx(k);
    if (h >= 0 && caps.indexOf(h) < 0) caps.push(h);
  });
  var sig = G.turn + ":" + caps.join(",");
  if (MLSLIP.sig === sig && MLSLIP.g === G) return MLSLIP.edges;
  var ports = caps.map(function (a) {
    var seen = {},
      q = [a];
    seen[a] = 1;
    for (var x = 0; x < q.length; x++) {
      if (cells[q[x]].sea) return q[x];
      cells[q[x]].nb.forEach(function (w) {
        if (!seen[w]) {
          seen[w] = 1;
          q.push(w);
        }
      });
    }
    return -1;
  });
  var E = [],
    seenE = {},
    cost = mlSeaCost();
  ports.forEach(function (a, i) {
    if (a < 0) return;
    var par = {},
      best = {},
      done = {},
      q = [a];
    par[a] = -1;
    best[a] = 0;
    while (q.length) {
      var at = 0;
      for (var x = 1; x < q.length; x++) if (best[q[x]] < best[q[at]]) at = x;
      var c = q.splice(at, 1)[0];
      if (done[c]) continue;
      done[c] = 1;
      cells[c].nb.forEach(function (w) {
        if (!cells[w].sea || done[w]) return;
        var d = best[c] + cost[w];
        if (best[w] !== undefined && best[w] <= d) return;
        best[w] = d;
        par[w] = c;
        q.push(w);
      });
    }
    ports.slice(i + 1).forEach(function (b) {
      if (b < 0 || par[b] === undefined) return;
      for (var z = b; par[z] !== -1; z = par[z]) {
        var y = par[z],
          key = Math.min(z, y) + "-" + Math.max(z, y);
        if (!seenE[key]) {
          seenE[key] = 1;
          E.push([z, y]);
        }
      }
    });
  });
  MLSLIP = { sig: sig, edges: E, g: G };
  return E;
}
/* +1 move along a slipstream for ships and Flying units that start on it (land units cannot use it) */
(function () {
  var rc = reachCore;
  reachCore = function (idm) {
    var r = rc.apply(this, arguments);
    try {
      var E = r && mlSlipEdges();
      if (!E || !E.length) return r;
      var k = acting,
        sl = G.units.filter(function (u) {
          return idm[u.id] && u.owner === k && canStep(u) && !(u.on && idm[u.on]);
        });
      if (!sl.length) return r;
      if (
        !sl.every(function (u) {
          return isSeaU(u) || kw(u, "flying");
        })
      )
        return r;
      var from = sl[0].at,
        fly = sl.every(function (u) {
          return kw(u, "flying");
        }),
        mv = Math.min.apply(
          null,
          sl.map(function (u) {
            return u.left;
          })
        ),
        nb = {};
      E.forEach(function (e) {
        (nb[e[0]] = nb[e[0]] || []).push(e[1]);
        (nb[e[1]] = nb[e[1]] || []).push(e[0]);
      });
      if (!nb[from]) return r;
      var rd = {},
        q = [from];
      rd[from] = 0;
      for (var i = 0; i < q.length; i++) {
        var c = q[i];
        if (rd[c] >= mv + 1) continue;
        if (c !== from && (fly ? enemyFlyAt(c, 1) : enemyAt(c, 1))) continue;
        (nb[c] || []).forEach(function (w) {
          if (rd[w] !== undefined || (!fly && pontoonAt(w, acting))) return; /* enemy pontoons cost ships extra: left to the normal move */
          rd[w] = rd[c] + 1;
          q.push(w);
          if (r.dist[w] === undefined || r.dist[w] > rd[w]) {
            r.dist[w] = rd[w];
            r.par[w] = c;
          }
        });
      }
    } catch (e) {}
    return r;
  };
})();
(function () {
  var rm = room;
  room = function (k, src, cs) {
    if (mlLate()) return true;
    return rm.apply(this, arguments);
  };
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      mlDraw();
    } catch (e) {}
    return r;
  };
  var np = nextPhase;
  nextPhase = function () {
    var t0 = G && G.turn,
      r = np.apply(this, arguments);
    try {
      if (mlOn() && t0 < 15 && G.turn >= 15 && !G.msLog) {
        G.msLog = 1;
        log("Wind tunnels and slipstreams open: tunnels link all capitals over land, slipstreams link them over sea, and the buy limit is gone.");
      }
    } catch (e) {}
    return r;
  };
})();
/* ----- the look (Request IN): tunnels are pale ribbons of wind with curling gusts, slipstreams are deep blue currents with
   foam crests. Both are still pictures; one streak of light runs along them when they first open. ----- */
/* a smooth line through the space centres, sampled with its direction at each step */
function mlCurve(pts) {
  var out = [],
    len = 0;
  for (var i = 0; i < pts.length - 1; i++) {
    var p0 = pts[i ? i - 1 : 0],
      p1 = pts[i],
      p2 = pts[i + 1],
      p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];
    for (var j = i ? 1 : 0; j <= 14; j++) {
      var t = j / 14,
        t2 = t * t,
        t3 = t2 * t,
        q = [0, 1].map(function (c) {
          return (
            0.5 *
            (2 * p1[c] +
              (p2[c] - p0[c]) * t +
              (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 +
              (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t3)
          );
        }),
        last = out[out.length - 1];
      if (last) len += Math.hypot(q[0] - last.x, q[1] - last.y);
      out.push({ x: q[0], y: q[1], s: len });
    }
  }
  out.forEach(function (o, i) {
    var a = out[Math.max(0, i - 1)],
      b = out[Math.min(out.length - 1, i + 1)],
      d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    o.tx = (b.x - a.x) / d;
    o.ty = (b.y - a.y) / d;
  });
  return out;
}
/* "x y" at a sample, moved `along` the line and `side` away from it */
function mlPt(o, along, side) {
  return (o.x + o.tx * along - o.ty * side).toFixed(1) + " " + (o.y + o.ty * along + o.tx * side).toFixed(1);
}
function mlLineD(cv, side) {
  return cv
    .map(function (o, i) {
      return (i ? "L" : "M") + mlPt(o, 0, side ? side(o.s) : 0);
    })
    .join("");
}
/* one shape every `gap` along the line, on alternating sides */
function mlEvery(cv, first, gap, fn) {
  var d = "",
    next = first,
    side = 1;
  cv.forEach(function (o) {
    if (o.s < next) return;
    d += fn(o, side);
    side = -side;
    next += gap;
  });
  return d;
}
function mlStroke(g, d, col, w, op) {
  if (!d) return null;
  return el(
    "path",
    {
      d: d,
      fill: "none",
      stroke: col,
      "stroke-width": w,
      "stroke-opacity": op,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    },
    g,
  );
}
function mlGusts(g, curves) {
  var mid = "",
    wisps = "",
    curls = "";
  curves.forEach(function (cv) {
    mid += mlLineD(cv);
    wisps +=
      mlLineD(cv, function (s) {
        return 4 + 1.6 * Math.sin(s / 6.5);
      }) +
      mlLineD(cv, function (s) {
        return -4 + 1.6 * Math.sin(s / 8 + 2);
      });
    curls += mlEvery(cv, 14, 27, function (o, d) {
      return (
        "M" +
        mlPt(o, -11, d * 1.5) +
        "C" +
        mlPt(o, -2, d * 1) +
        " " +
        mlPt(o, 6, d * 4) +
        " " +
        mlPt(o, 4, d * 8) +
        "C" +
        mlPt(o, 2, d * 11) +
        " " +
        mlPt(o, -3, d * 9) +
        " " +
        mlPt(o, -1, d * 6.2)
      );
    });
  });
  mlStroke(g, mid, "#cfeeff", 14, 0.2);
  mlStroke(g, mid, "#e9f8ff", 8, 0.34);
  mlStroke(g, wisps, "#ffffff", 1.1, 0.75);
  mlStroke(g, curls, "#3d6273", 2.8, 0.45);
  mlStroke(g, curls, "#ffffff", 1.4, 0.95);
}
function mlCurrents(g, curves) {
  var mid = "",
    flow = "",
    crest = "",
    spray = "";
  curves.forEach(function (cv) {
    mid += mlLineD(cv);
    flow +=
      mlLineD(cv, function (s) {
        return 3 + 1.8 * Math.sin(s / 5);
      }) +
      mlLineD(cv, function (s) {
        return -3 + 1.8 * Math.sin(s / 5 + 1.6);
      });
    crest += mlEvery(cv, 9, 19, function (o, d) {
      return "M" + mlPt(o, -5, d * 1) + "Q" + mlPt(o, 3, d * 2) + " " + mlPt(o, 2, d * 6) + "Q" + mlPt(o, 0, d * 4) + " " + mlPt(o, -2, d * 4.5);
    });
    spray += mlEvery(cv, 12, 19, function (o, d) {
      return "M" + mlPt(o, 4, d * 7.5) + "h.1M" + mlPt(o, 7, d * 5) + "h.1";
    });
  });
  mlStroke(g, mid, "#0d3d78", 14, 0.5);
  mlStroke(g, mid, "#2275c9", 9.5, 0.85);
  mlStroke(g, mid, "#55abe8", 4, 0.8);
  mlStroke(g, flow, "#b5e2ff", 1, 0.85);
  mlStroke(g, crest, "#ffffff", 1.6, 0.95);
  mlStroke(g, spray, "#e4f6ff", 1.8, 0.85);
}
/* the streak of light on opening: plays once and is removed */
function mlSweep(g, curves) {
  if (reduceMo()) return;
  curves.forEach(function (cv) {
    var len = cv[cv.length - 1].s,
      p = mlStroke(g, mlLineD(cv), "#ffffff", 5, 0.9);
    if (!p || !p.animate) {
      if (p) p.remove();
      return;
    }
    p.setAttribute("stroke-dasharray", "46 " + Math.ceil(len + 60));
    p.animate([{ strokeDashoffset: 46 }, { strokeDashoffset: -len }], { duration: 1500, easing: "ease-in-out" }).onfinish =
      function () {
        p.remove();
      };
  });
}
var MLSIG = "",
  MLSEEN = { g: null };
function mlDraw() {
  var old = document.getElementById("windlayer");
  var E = mlTunnelEdges(),
    S = mlSlipEdges();
  if (mtOn() || (!E.length && !S.length)) {
    if (old) old.remove();
    MLSIG = "";
    if (MLSEEN.g === G) MLSEEN = { g: null };
    return;
  }
  var ref = document.getElementById("roadlayer") || (typeof tokG !== "undefined" && tokG);
  if (!ref || !ref.parentNode) return;
  var chains = [E, S].map(function (L) {
    return stRoadChains(L).filter(function (ch) {
      return !ch.every(function (n) {
        return fogged(n);
      });
    });
  });
  var sig = chains
    .map(function (L) {
      return L.join(";");
    })
    .join("|");
  if (old && old.isConnected && sig === MLSIG) return;
  if (old) old.remove();
  MLSIG = sig;
  var fresh = MLSEEN.g !== G;
  MLSEEN = { g: G };
  var g = el("g", { id: "windlayer", "pointer-events": "none" });
  ref.parentNode.insertBefore(g, ref);
  [
    [chains[1], "windslip", mlCurrents],
    [chains[0], "windtun", mlGusts],
  ].forEach(function (a) {
    var curves = a[0]
      .map(function (ch) {
        return mlCurve(
          ch.map(function (n) {
            return cells[n].p;
          }),
        );
      })
      .filter(function (cv) {
        return cv.length > 1;
      });
    if (!curves.length) return;
    var gg = el("g", { class: a[1] }, g);
    a[2](gg, curves);
    if (fresh) mlSweep(gg, curves);
  });
}
window.RealmMS = {
  edges: function () {
    return mlTunnelEdges();
  },
  slip: function () {
    return mlSlipEdges();
  },
  card: mlDungeonCard,
  room: function (k, s, c) {
    return room(k, s, c);
  },
  on: mlOn,
};
