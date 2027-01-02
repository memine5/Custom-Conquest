/* Wind tunnels and slipstreams (Request KS): one main route instead of a web.
   Land: every landmass with two or more capitals gets one main line that stays inland; each capital joins it with its own branch.
   Sea: one ring out in open water around the land; the sea space nearest to each capital joins it with a branch. No room for a
   ring: a smaller one, and where no loop fits that is worth it an open line like the one on land.
   mlTunnelEdges / mlSlipEdges give [a, b, 1 = main route], the same on every screen (no random numbers), once per turn.
   mlWays(E) = the same as lists of spaces to draw: {c, b: 1 = a branch}. */
var MLRT = { land: { sig: "", edges: [] }, sea: { sig: "", edges: [] } },
  MLRB = 3; /* how much a step on a branch counts against one on the main route */
function mlCaps() {
  var caps = [];
  seatKs().forEach(function (k) {
    if (isOff(k)) return;
    var h = homeIdx(k);
    if (h >= 0 && caps.indexOf(h) < 0) caps.push(h);
  });
  return caps;
}
function mlTunnelEdges() {
  return mlRoute("land");
}
function mlSlipEdges() {
  return mlRoute("sea");
}
function mlRoute(kind) {
  if (!mlLate() && !mevOn("winds")) return [];
  var caps = mlCaps(),
    R = MLRT[kind],
    flood = cells.reduce(function (s, c) {
      return s + (c.sea ? 1 : 0);
    }, 0),
    sig = G.turn + ":" + flood + ":" + caps.join(",");
  if (R.sig === sig && R.g === G && R.c === cells) return R.edges;
  var E = [];
  try {
    E = (kind === "sea" ? mlSeaRoute : mlLandRoute)(caps);
  } catch (e) {
    R.err = e;
  }
  MLRT[kind] = { sig: sig, edges: E, g: G, c: cells, err: R.err };
  return E;
}
/* which spaces belong to this kind of route, how far each is from the coast, and what a step onto it costs */
function mlGround(sea) {
  var ok = cells.map(function (c) {
      return !c.dungeon && !!c.sea === sea;
    }),
    far = [],
    q = [];
  cells.forEach(function (c, n) {
    if (
      ok[n] &&
      c.nb.some(function (w) {
        return !!cells[w].sea !== sea;
      })
    ) {
      far[n] = 1;
      q.push(n);
    }
  });
  for (var x = 0; x < q.length; x++)
    cells[q[x]].nb.forEach(function (w) {
      if (ok[w] && !far[w]) {
        far[w] = far[q[x]] + 1;
        q.push(w);
      }
    });
  /* the touching groups of spaces, biggest first */
  var grp = [],
    parts = [];
  ok.forEach(function (o, n) {
    if (!o || grp[n] !== undefined) return;
    var L = [n];
    grp[n] = parts.length;
    for (var i = 0; i < L.length; i++)
      cells[L[i]].nb.forEach(function (w) {
        if (ok[w] && grp[w] === undefined) {
          grp[w] = parts.length;
          L.push(w);
        }
      });
    parts.push(L);
  });
  return {
    ok: ok,
    far: far,
    grp: grp,
    parts: parts,
    cost: ok.map(function (o, n) {
      return far[n] === 1 ? (sea ? 90 : 50) : far[n] === 2 ? (sea ? 22 : 12) : 10;
    }),
  };
}
/* cheapest ways from a list of spaces: {d: cost, p: the space before} */
function mlWalk(from, M, plain) {
  var d = [],
    p = [],
    done = [],
    B = [[]],
    b = 0;
  from.forEach(function (n) {
    d[n] = 0;
    p[n] = -1;
    B[0].push(n);
  });
  for (; b < B.length; b++) {
    var L = B[b];
    for (var i = 0; L && i < L.length; i++) {
      var n = L[i];
      if (done[n]) continue;
      done[n] = 1;
      cells[n].nb.forEach(function (w) {
        if (!M.ok[w] || done[w]) return;
        var v = b + (plain ? 10 : M.cost[w]);
        if (d[w] !== undefined && d[w] <= v) return;
        d[w] = v;
        p[w] = n;
        (B[v] = B[v] || []).push(w);
      });
    }
  }
  return { d: d, p: p };
}
function mlPath(W, to) {
  var L = [];
  for (var n = to; n !== -1 && n !== undefined; n = W.p[n]) L.push(n);
  return L.reverse();
}
/* the main route as a list of spaces (closed: the first one again at its end) plus a branch for every other target */
function mlJoin(main, T, M) {
  var E = [],
    net = main.slice(),
    left = T.slice(),
    step = function (L, m) {
      for (var i = 1; i < L.length; i++) E.push([L[i - 1], L[i], m]);
    };
  step(main, 1);
  while (left.length) {
    var W = mlWalk(net, M),
      best = -1;
    left.forEach(function (t, i) {
      if (W.d[t] !== undefined && (best < 0 || W.d[t] < W.d[left[best]])) best = i;
    });
    if (best < 0) break;
    var L = mlPath(W, left[best]);
    left.splice(best, 1);
    step(L, 0);
    net = net.concat(L);
  }
  return E;
}
function mlSum(T, W) {
  return T.reduce(function (s, t) {
    return s + (W.d[t] === undefined ? 1e6 : W.d[t]);
  }, 0);
}
/* where the main route may begin or pass near a capital: the nearest space away from the coast, at most three steps off */
function mlNear(t, M) {
  var W = mlWalk([t], M, true),
    b = t;
  M.parts[M.grp[t]].forEach(function (n) {
    if (W.d[n] > 30 || n === t) return;
    var x = Math.min(2, M.far[n] || 2),
      y = Math.min(2, M.far[b] || 2);
    if (x > y || (x === y && W.d[n] < W.d[b])) b = n;
  });
  return b;
}
/* one open line for these targets: between two spaces away from the coast, so that line and branches together are short */
function mlLine(T, M) {
  var best = null,
    run = function (ends) {
      var top = Infinity;
      best = null;
      ends.forEach(function (a, i) {
        var W = mlWalk([a], M);
        ends.slice(i + 1).forEach(function (b) {
          if (W.d[b] === undefined || a === b) return;
          var L = mlPath(W, b),
            v = W.d[b] + MLRB * mlSum(T, mlWalk(L, M));
          if (v < top) {
            top = v;
            best = L;
          }
        });
      });
    };
  run(
    T.map(function (t) {
      return mlNear(t, M);
    }),
  );
  /* too short to be a main route (narrow land): then it runs from capital to capital */
  if (!best || best.length < 5) run(T);
  return mlJoin(best || T.slice(0, 1), T, M);
}
/* a ring that passes every target in turn, for maps full of islands */
function mlTour(T, at, M) {
  var P = [];
  T.slice()
    .sort(function (a, b) {
      var A = cells[a].p,
        B = cells[b].p,
        u = A[1] > at[1],
        v = B[1] > at[1];
      if (u !== v) return u ? 1 : -1;
      var x = (A[0] - at[0]) * (B[1] - at[1]) - (A[1] - at[1]) * (B[0] - at[0]);
      return x > 0 ? -1 : x < 0 ? 1 : a - b;
    })
    .forEach(function (t) {
      var n = mlNear(t, M);
      if (P.indexOf(n) < 0) P.push(n);
    });
  if (P.length < 3) return null;
  var N = { ok: M.ok.slice(), cost: M.cost },
    L = [P[0]],
    v = 0;
  P.forEach(function (n) {
    N.ok[n] = false;
  });
  P.slice(1)
    .concat([P[0]])
    .forEach(function (to) {
      if (!L.length || (to !== P[0] && L.indexOf(to) >= 0)) return;
      N.ok[to] = true;
      var W = mlWalk([L[L.length - 1]], N);
      if (W.d[to] === undefined) {
        /* no way there without crossing the ring: it gets a branch. No way back to the start: no ring */
        N.ok[to] = false;
        if (to === P[0]) L = [];
        return;
      }
      v += W.d[to];
      mlPath(W, to)
        .slice(1)
        .forEach(function (n) {
          L.push(n);
          N.ok[n] = false;
        });
    });
  if (L.length < 8) return null;
  /* a little dearer than a plain ring, which runs smoother */
  return { L: L, v: v + 200, tour: 1 };
}
function mlLandRoute(caps) {
  var M = mlGround(false),
    E = [];
  M.parts.forEach(function (P, g) {
    var T = caps.filter(function (n) {
      return M.grp[n] === g;
    });
    if (T.length > 1) E = E.concat(mlLine(T, M));
  });
  return E;
}
/* the cheapest closed way once around a point: every step that crosses the line from that point to the right counts */
function mlLoop(at, M, top) {
  var cross = function (a, b) {
      var p = cells[a].p,
        q = cells[b].p,
        u = p[1] > at[1],
        v = q[1] > at[1];
      if (u === v) return 0;
      return p[0] + ((q[0] - p[0]) * (at[1] - p[1])) / (q[1] - p[1]) > at[0] ? (v ? 1 : -1) : 0;
    },
    best = null,
    starts = [];
  cells.forEach(function (c, n) {
    if (
      M.ok[n] &&
      c.nb.some(function (w) {
        return M.ok[w] && cross(n, w) === 1;
      })
    )
      starts.push(n);
  });
  starts.forEach(function (s) {
    /* states: space * 3 + times around + 1 */
    var d = [],
      p = [],
      done = [],
      B = [[s * 3 + 1]],
      end = s * 3 + 2;
    d[s * 3 + 1] = 0;
    p[s * 3 + 1] = -1;
    for (var b = 0; b < B.length && b < top; b++) {
      var L = B[b];
      for (var i = 0; L && i < L.length; i++) {
        var x = L[i];
        if (done[x]) continue;
        done[x] = 1;
        if (x === end) {
          top = b;
          best = [];
          for (var y = x; y !== -1; y = p[y]) best.push(Math.floor(y / 3));
          return;
        }
        var n = Math.floor(x / 3),
          k = (x % 3) - 1;
        cells[n].nb.forEach(function (w) {
          if (!M.ok[w]) return;
          var t = k + cross(n, w);
          if (t < -1 || t > 1) return;
          var z = w * 3 + t + 1,
            v = b + M.cost[w];
          if (done[z] || (d[z] !== undefined && d[z] <= v)) return;
          d[z] = v;
          p[z] = x;
          (B[v] = B[v] || []).push(z);
        });
      }
    }
  });
  if (!best) return null;
  /* a way that touches itself is no ring */
  var seen = {};
  return best.slice(1).every(function (n) {
    return seen[n] ? false : (seen[n] = 1);
  })
    ? { L: best, v: top }
    : null;
}
/* how far the capitals lie from the middle, left and right or up and down */
function mlWide(caps, at, i) {
  return caps.reduce(function (m, n) {
    return Math.max(m, Math.abs(cells[n].p[i] - at[i]));
  }, 60);
}
/* how many capitals lie inside a ring */
function mlHeld(L, caps) {
  return caps.filter(function (n) {
    var p = cells[n].p,
      on = false;
    for (var i = 1; i < L.length; i++) {
      var a = cells[L[i - 1]].p,
        b = cells[L[i]].p;
      if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) on = !on;
    }
    return on;
  }).length;
}
function mlSeaRoute(caps) {
  var M = mlGround(true),
    g = -1;
  M.parts.forEach(function (P, i) {
    if (g < 0 || P.length > M.parts[g].length) g = i;
  });
  if (g < 0 || caps.length < 2) return [];
  /* the nearest space of the open sea for each capital */
  var T = [];
  caps.forEach(function (a) {
    var seen = {},
      q = [a];
    seen[a] = 1;
    for (var x = 0; x < q.length; x++) {
      if (M.grp[q[x]] === g) {
        if (T.indexOf(q[x]) < 0) T.push(q[x]);
        return;
      }
      cells[q[x]].nb.forEach(function (w) {
        if (!seen[w]) {
          seen[w] = 1;
          q.push(w);
        }
      });
    }
  });
  if (T.length < 2) return [];
  M.ok = M.ok.map(function (o, n) {
    return o && M.grp[n] === g;
  });
  /* points to go around: the middle of all capitals, and the middle of every island */
  var mid = function (L) {
      return [0, 1].map(function (i) {
        return (
          L.reduce(function (s, n) {
            return s + cells[n].p[i];
          }, 0) /
            L.length +
          0.013
        );
      });
    },
    pts = [mid(caps)],
    used = {};
  cells.forEach(function (c, n) {
    if (c.sea || used[n]) return;
    var L = [n];
    used[n] = 1;
    for (var i = 0; i < L.length; i++)
      cells[L[i]].nb.forEach(function (w) {
        if (!cells[w].sea && !used[w]) {
          used[w] = 1;
          L.push(w);
        }
      });
    if (L.length > 2) pts.push(mid(L));
  });
  var best = null,
    top = Infinity;
  pts
    .map(function (at) {
      return mlLoop(at, M, Infinity);
    })
    .concat(
      /* wider rings around the middle: nothing within this share of the way to the capitals may be used */
      [0.35, 0.5, 0.65, 0.8, 0.95].map(function (f) {
        var at = pts[0],
          rx = f * mlWide(caps, at, 0),
          ry = f * mlWide(caps, at, 1);
        return mlLoop(
          at,
          {
            ok: M.ok.map(function (o, n) {
              var x = (cells[n].p[0] - at[0]) / rx,
                y = (cells[n].p[1] - at[1]) / ry;
              return o && x * x + y * y > 1;
            }),
            cost: M.cost,
          },
          Infinity,
        );
      }),
      [mlTour(T, pts[0], M)],
    )
    .forEach(function (R) {
    if (!R || R.L.length < 8) return;
    var v = R.v + MLRB * mlSum(T, mlWalk(R.L, M)) + (mlHeld(R.L, caps) === 1 ? 2500 : 0); /* a ring around a single kingdom would be all theirs */
    if (v < top) {
      top = v;
      best = R.L;
    }
  });
  /* a small ring with far longer branches is no main route: then the open line, which passes the kingdoms itself */
  var E = best ? mlJoin(best, T, M) : [];
  return best && E.length <= (best.length - 1) * 2.5 ? E : mlLine(T, M);
}
function mlWays(E) {
  return [1, 0].reduce(function (o, m) {
    return o.concat(
      stRoadChains(
        E.filter(function (e) {
          return e[2] === m;
        }),
      ).map(function (c) {
        return { c: c, b: m ? 0 : 1 };
      }),
    );
  }, []);
}
