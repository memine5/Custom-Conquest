/* Request CX: five more map styles (Twin continents, Spine, Ring of isles, Fjords, Mirror).
   genGeo0 / elev0 / seedStart / addDungeons in 110 call the helpers below; the lobby menu text is added by a renderLobby wrapper. */
var MSTYLES = {
  twin: {
    c: "t",
    n: "Twin continents",
    h: "Two big lands joined by a narrow land bridge, with two kingdoms on each.",
  },
  spine: {
    c: "s",
    n: "Spine",
    h: "One long winding strip of land. Kingdoms are spread along it, so each has two neighbours.",
  },
  cring: {
    c: "o",
    n: "Ring of isles",
    h: "A big centre island holds every dungeon. Each kingdom starts on its own island around it.",
  },
  fjord: {
    c: "f",
    n: "Fjords",
    h: "One land cut by deep sea inlets. Spaces that look close can be far apart by land.",
  },
  mirror: {
    c: "m",
    n: "Mirror",
    h: "The same land for every kingdom. 2 kingdoms get a left and right copy, 3 or more get a four-way copy.",
  },
};
var MSTRY = 0;
function msSeg(x, y, ax, ay, bx, by) {
  var dx = bx - ax,
    dy = by - ay,
    t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}
function msEdge(e, x, y) {
  /* open sea along the map edge, like the continent map */
  var de = Math.min(x, W0 - x, y, H0 - y);
  if (de < 72) return e - 6;
  if (de < 95) return e - 6 * (1 - (de - 72) / 23);
  return e;
}
function msGeo() {
  var g = { type: MT, mst: 1, m: [W / 2, H / 2], isl: [], lake: [0, 0, 0] },
    CB = W / 17;
  if (MT === "twin") {
    g.a = [W * (0.24 + R() * 0.03), H * (0.5 + (R() - 0.5) * 0.08)];
    g.b = [W * (0.76 - R() * 0.03), H * (0.5 + (R() - 0.5) * 0.08)];
    g.rx = 225;
    g.ry = 300;
    g.br = [H * (0.38 + R() * 0.24)];
    if (R() < 0.4) g.br.push(g.br[0] + (R() < 0.5 ? -1 : 1) * H * (0.17 + R() * 0.06));
  } else if (MT === "spine") {
    var xs = [0.1, 0.3, 0.5, 0.7, 0.9],
      up = R() < 0.5;
    g.pl = xs.map(function (x, i) {
      return [W * (x + (R() - 0.5) * 0.05), H * (0.5 + (i % 2 ? 1 : -1) * (up ? 1 : -1) * (0.17 + R() * 0.1))];
    });
    g.hw = 145;
  } else if (MT === "fjord") {
    g.hw = 1.1 * CB;
    g.inl = [];
    var ni = 5,
      a0 = R() * 6.283;
    for (var i = 0; i < ni; i++) {
      var an = a0 + (i * 6.283) / ni + (R() - 0.5) * 0.5,
        len = 0.52 + R() * 0.14;
      g.inl.push([
        W / 2 + Math.cos(an) * W * 0.62,
        H / 2 + Math.sin(an) * H * 0.62,
        W / 2 + Math.cos(an) * W * 0.5 * (1 - len),
        H / 2 + Math.sin(an) * H * 0.5 * (1 - len),
      ]);
    }
  } else if (MT === "cring") {
    /* against the Waking God every Heart gets an isle of its own too */
    var N = Math.max(4, ACT.length + (crMapOn() ? crHeartN(ACT.length) : 0)),
      sc = Math.sqrt(4 / N) * (MSZ === "s" ? 1.12 : 1),
      b0 = (N === 4 ? Math.PI / 4 : N === 8 ? Math.PI / 8 : 0) + (R() - 0.5) * 0.4,
      ir = [160 * sc, 135 * sc];
    var cf = Math.max(0.55, 1 - 0.035 * MSTRY);
    g.c = MSZ === "s" ? [W / 2, H / 2, 260 * cf, 175 * cf] : [W / 2, H / 2, 300 * cf, 200 * cf];
    for (var j = 0; j < N; j++) {
      var q = b0 + (j * 6.283) / N;
      g.isl.push([
        Math.max(ir[0] + 15, Math.min(W - ir[0] - 15, W / 2 + Math.cos(q) * 470 + (R() - 0.5) * 14)),
        Math.max(ir[1] + 15, Math.min(H - ir[1] - 15, H / 2 + Math.sin(q) * 285 + (R() - 0.5) * 12)),
        ir[0],
        ir[1],
      ]);
    }
  } else if (MT === "mirror") {
    g.four = ACT.length > 2;
  }
  return g;
}
function msFold(p) {
  if (GEO && GEO.type === "mirror") return [Math.min(p[0], W - p[0]), GEO.four ? Math.min(p[1], H - p[1]) : p[1]];
  return p;
}
function msElev(x, y) {
  var g = GEO,
    CB = W0 / (17 * MSF),
    e,
    d;
  if (g.type === "mirror") {
    var fx = Math.min(x, W0 - x),
      fy = g.four ? Math.min(y, H0 - y) : y,
      nm = 0.5 * fbm(fx, fy, 190);
    function bl(cx, cy, rx, ry) {
      return 1 - Math.hypot((fx - cx) / rx, (fy - cy) / ry);
    }
    if (g.four) {
      e = Math.max(nm + 0.62 * bl(500, 320, 100, 80), nm + 0.62 * bl(240, 160, 215, 155));
      e = Math.max(e, nm + 0.62 * (1 - msSeg(fx, fy, 240, 160, 500, 320) / 80));
    } else {
      e = Math.max(nm + 0.62 * bl(500, 320, 110, 190), nm + 0.62 * bl(250, 320, 210, 270));
      e = Math.max(e, nm + 0.62 * (1 - msSeg(fx, fy, 250, 320, 500, 320) / 100));
    }
    return msEdge(e, x, y);
  }
  var n = 0.5 * fbm(x, y, 190);
  if (g.type === "twin") {
    e = Math.max(
      n + 0.62 * (1 - Math.hypot((x - g.a[0]) / g.rx, (y - g.a[1]) / g.ry)),
      n + 0.62 * (1 - Math.hypot((x - g.b[0]) / g.rx, (y - g.b[1]) / g.ry)),
    );
    g.br.forEach(function (yy) {
      d = msSeg(x, y, g.a[0], yy, g.b[0], yy);
      e = Math.max(e, n + 0.14 + 0.62 * (1 - d / (0.9 * CB)));
      if (d < 0.7 * CB) e = Math.max(e, 0.56);
    });
    return msEdge(e, x, y);
  }
  if (g.type === "spine") {
    d = 1e9;
    for (var i = 0; i < g.pl.length - 1; i++)
      d = Math.min(d, msSeg(x, y, g.pl[i][0], g.pl[i][1], g.pl[i + 1][0], g.pl[i + 1][1]));
    return msEdge(n + 0.05 + 0.62 * (1 - d / g.hw), x, y);
  }
  if (g.type === "fjord") {
    e = n + 0.2 + 0.62 * (1 - Math.hypot((x - W0 / 2) / (W0 * 0.5), (y - H0 / 2) / (H0 * 0.52)));
    g.inl.forEach(function (s) {
      var dd = msSeg(x, y, s[0], s[1], s[2], s[3]);
      if (dd < g.hw) e -= 1.8 * (1 - dd / g.hw);
    });
    return msEdge(e, x, y);
  }
  /* ring of isles: a big centre island and one island per kingdom around it; where two islands almost touch the sea cuts between them */
  var ms = [1 - Math.hypot((x - g.c[0]) / g.c[2], (y - g.c[1]) / g.c[3])];
  g.isl.forEach(function (q) {
    ms.push(0.13 + 1 - Math.hypot((x - q[0]) / q[2], (y - q[1]) / q[3]));
  });
  ms.sort(function (a, c) {
    return c - a;
  });
  return n + 0.62 * ms[0] - 1.3 * Math.max(0, ms[1] + 0.12);
}
function msLandComps() {
  var comps = [],
    seen = {};
  cells.forEach(function (c, n) {
    if (c.sea || seen[n]) return;
    var cq = [n],
      i = 0;
    seen[n] = 1;
    while (i < cq.length)
      cells[cq[i++]].nb.forEach(function (w) {
        if (!cells[w].sea && !seen[w]) {
          seen[w] = 1;
          cq.push(w);
        }
      });
    comps.push(cq);
  });
  return comps;
}
function msTooFew() {
  if (GEO.type !== "arch" && GEO.type !== "cring") return false;
  var n = msLandComps().length;
  /* below this no number of tries helps (a very small map with many players): the centre island is a homeland too then */
  return n < ACT.length;
}
/* Ring of isles: every home island is exactly one homeland big; spaces an island would have over go to the centre island */
function msFixIsles(pts, isSea) {
  var HN = homeN(),
    seen = {},
    comps = [];
  pts.forEach(function (p, n) {
    if (isSea[n] || seen[n]) return;
    var cq = [n],
      i = 0;
    seen[n] = 1;
    while (i < cq.length)
      for (var w of SNB[cq[i++]])
        if (!isSea[w] && !seen[w]) {
          seen[w] = 1;
          cq.push(w);
        }
    comps.push(cq);
  });
  var ci = -1,
    bd = 1e9;
  comps.forEach(function (cq, k) {
    cq.forEach(function (q) {
      var d = Math.hypot(pts[q][0] - W / 2, pts[q][1] - H / 2);
      if (d < bd) {
        bd = d;
        ci = k;
      }
    });
  });
  var owner = {};
  comps.forEach(function (cq, k) {
    cq.forEach(function (q) {
      owner[q] = k;
    });
  });
  function cen(cq) {
    var x = 0,
      y = 0;
    cq.forEach(function (q) {
      x += pts[q][0];
      y += pts[q][1];
    });
    return [x / cq.length, y / cq.length];
  }
  function grow(k, cnt) {
    /* turn up to cnt sea points that only touch comp k into land, nearest to its middle first */
    var cq = comps[k],
      c = cen(cq),
      added = 0;
    while (added < cnt) {
      var best = -1,
        bs = 1e9;
      cq.forEach(function (q) {
        for (var w of SNB[q]) {
          if (!isSea[w] || pts[w][0] < 40 || pts[w][0] > W - 40 || pts[w][1] < 40 || pts[w][1] > H - 40) continue;
          if (
            SNB[w].some(function (x) {
              return !isSea[x] && owner[x] !== k;
            })
          )
            continue;
          var d = Math.hypot(pts[w][0] - c[0], pts[w][1] - c[1]);
          if (d < bs) {
            bs = d;
            best = w;
          }
        }
      });
      if (best < 0) break;
      isSea[best] = false;
      owner[best] = k;
      cq.push(best);
      added++;
    }
    return added;
  }
  var extras = 0;
  comps.forEach(function (cq, k) {
    if (k === ci) return;
    if (cq.length < 4) {
      cq.forEach(function (q) {
        isSea[q] = true;
        delete owner[q];
      });
      cq.length = 0;
      return;
    }
    if (cq.length > HN) {
      /* keep the H points nearest the middle by walking out from it, so the island stays in one piece */
      var c = cen(cq),
        st = cq[0],
        sd = 1e9;
      cq.forEach(function (q) {
        var d = Math.hypot(pts[q][0] - c[0], pts[q][1] - c[1]);
        if (d < sd) {
          sd = d;
          st = q;
        }
      });
      var keep = {},
        order = [st];
      keep[st] = 1;
      for (var i = 0; i < order.length && order.length < HN; i++) {
        var nx = SNB[order[i]]
          .filter(function (w) {
            return !isSea[w] && owner[w] === k && !keep[w];
          })
          .sort(function (a, b) {
            return (
              Math.hypot(pts[a][0] - c[0], pts[a][1] - c[1]) - Math.hypot(pts[b][0] - c[0], pts[b][1] - c[1])
            );
          });
        for (var j = 0; j < nx.length && order.length < HN; j++) {
          keep[nx[j]] = 1;
          order.push(nx[j]);
        }
      }
      cq.slice().forEach(function (q) {
        if (keep[q]) return;
        isSea[q] = true;
        delete owner[q];
        extras++;
      });
      comps[k] = order;
    } else if (cq.length < HN) grow(k, HN - cq.length);
  });
  if (ci >= 0 && extras) grow(ci, extras);
}
function msSeedIsles() {
  /* every island but the centre one is a possible homeland; the centre island holds all the dungeons */
  var comps = msLandComps(),
    best = -1,
    bd = 1e9;
  comps.forEach(function (cq, i) {
    cq.forEach(function (q) {
      var d = Math.hypot(cells[q].p[0] - W / 2, cells[q].p[1] - H / 2);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
  });
  var ctr = best >= 0 && comps.length - 1 >= ACT.length ? comps[best] : [];
  ctr.forEach(function (q) {
    cells[q].sea = true;
  });
  try {
    seedArch();
  } finally {
    ctr.forEach(function (q) {
      cells[q].sea = false;
      cells[q].ctr = true;
    });
  }
  mainLand = [];
  cells.forEach(function (c, n) {
    if (!c.sea) mainLand.push(n);
  });
}
function msSeedMirror() {
  cells.forEach(function (c) {
    c.cap = 0;
    c.owner = 0;
    c.keep = false;
  });
  mainLand = [];
  cells.forEach(function (c, n) {
    if (!c.sea) mainLand.push(n);
  });
  function dist(a, b) {
    return Math.hypot(cells[a].p[0] - cells[b].p[0], cells[a].p[1] - cells[b].p[1]);
  }
  function near(px, py, coast) {
    var b = -1,
      bd = 1e9;
    mainLand.forEach(function (q) {
      if (cells[q].cap) return;
      if (coast && !cells[q].nb.some(function (w) { return cells[w].sea; })) return;
      var d = Math.hypot(cells[q].p[0] - px, cells[q].p[1] - py);
      if (d < bd) {
        bd = d;
        b = q;
      }
    });
    return b;
  }
  var four = GEO.four,
    a0 = near(four ? W * 0.24 : W * 0.25, four ? H * 0.25 : H * 0.5, true);
  if (a0 < 0) a0 = mainLand[0];
  var p0 = cells[a0].p,
    caps = [a0];
  cells[a0].cap = ACT[0];
  var mir = four
    ? [
        [W - p0[0], p0[1]],
        [p0[0], H - p0[1]],
        [W - p0[0], H - p0[1]],
      ]
    : [[W - p0[0], p0[1]]];
  mir.forEach(function (m) {
    if (caps.length >= ACT.length) return;
    var q = near(m[0], m[1], true);
    if (q < 0) return;
    cells[q].cap = ACT[caps.length];
    caps.push(q);
  });
  while (caps.length < ACT.length) {
    var bq = -1,
      bs = -1;
    mainLand.forEach(function (q) {
      if (cells[q].cap || !cells[q].nb.some(function (w) { return cells[w].sea; })) return;
      var mn = 1e9;
      caps.forEach(function (c) {
        mn = Math.min(mn, dist(q, c));
      });
      if (mn > bs) {
        bs = mn;
        bq = q;
      }
    });
    if (bq < 0) break;
    cells[bq].cap = ACT[caps.length];
    caps.push(bq);
  }
  var own = caps.map(function (q, k) {
    cells[q].owner = ACT[k];
    cells[q].nb.forEach(function (w) {
      if (cells[w].sea) cells[w].keep = true;
    });
    return [q];
  });
  for (var r = 1; r < homeN(); r++)
    for (var f = 0; f < caps.length; f++) {
      var opts = [];
      own[f].forEach(function (q) {
        cells[q].nb.forEach(function (w) {
          if (!cells[w].owner && !cells[w].sea && opts.indexOf(w) < 0) opts.push(w);
        });
      });
      if (!opts.length) continue;
      var pick = opts[0],
        ps = 1e9;
      opts.forEach(function (w) {
        var v = dist(w, caps[f]);
        if (v < ps) {
          ps = v;
          pick = w;
        }
      });
      cells[pick].owner = ACT[f];
      own[f].push(pick);
    }
}
/* lobby: the menu gets the five new entries and a one-line note about the chosen style */
(function () {
  var rl0 = renderLobby;
  renderLobby = function () {
    var r = rl0.apply(this, arguments),
      sel = document.getElementById("l-mtype");
    if (sel) {
      Object.keys(MSTYLES).forEach(function (k) {
        if (!sel.querySelector('option[value="' + k + '"]')) {
          var o = document.createElement("option");
          o.value = k;
          o.textContent = MSTYLES[k].n;
          sel.appendChild(o);
        }
      });
      var L = NET.lobby,
        v = (L && L.mt) || "random";
      sel.value = v;
      var h = document.getElementById("l-mhint");
      if (!h) {
        h = document.createElement("small");
        h.id = "l-mhint";
        h.className = "hint2";
        sel.parentNode.appendChild(h);
      }
      h.textContent = MSTYLES[v] ? MSTYLES[v].h : "";
    }
    return r;
  };
})();
/* test hook: build one map and report what it looks like */
window.RealmMapStyles = {
  build: function (type, size, players, seed) {
    var a = [];
    for (var i = 1; i <= players; i++) a.push(i);
    ACT = a;
    build(seed, null, type, size);
    var comps = msLandComps(),
      land = 0,
      own = {},
      caps = [],
      dg = [],
      dgCtr = 0,
      ctrN = 0,
      regSz = [];
    cells.forEach(function (c, n) {
      if (c.sea) return;
      land++;
      if (c.ctr) {
        ctrN++;
      }
      if (c.owner) own[c.owner] = (own[c.owner] || 0) + 1;
      if (c.cap) caps.push(n);
      if (c.dungeon) {
        dg.push(n);
        if (c.ctr) dgCtr++;
      }
    });
    return {
      code: mapCode(),
      cells: cells.length,
      land: land,
      comps: comps
        .map(function (c) {
          return c.length;
        })
        .sort(function (x, y) {
          return y - x;
        }),
      own: own,
      caps: caps,
      ctrN: ctrN,
      regSz: regSz.join(' '),
      dungeons: dg.length,
      dungeonsCentre: dgCtr,
      isles: msIsleInfo(),
      type: GEO.type,
      W: W,
      H: H,
      capPos: caps.map(function (q) {
        return cells[q].p;
      }),
    };
  },
  ascii: function (type, size, players, seed) {
    var a = [];
    for (var i = 1; i <= players; i++) a.push(i);
    ACT = a;
    setSize(size);
    S = seed;
    R = mb(seed);
    MT = type;
    GEO = genGeo();
    var o = [];
    for (var y = 0; y < 32; y++) {
      var r = "";
      for (var x = 0; x < 80; x++) r += elev(((x + 0.5) * W) / 80, ((y + 0.5) * H) / 32) >= 0.47 ? "#" : ".";
      o.push(r);
    }
    return o.join("\n");
  },
  cells: function () {
    return cells;
  },
};

function msIsleInfo() {
  /* for every capital: how many land spaces its island has and how many of them belong to the kingdom */
  var seen = {},
    out = [];
  cells.forEach(function (c, n) {
    if (!c.cap || seen[n]) return;
    var cq = [n],
      i = 0,
      own = 0;
    seen[n] = 1;
    while (i < cq.length) {
      var q = cq[i++];
      if (cells[q].owner === c.cap) own++;
      cells[q].nb.forEach(function (w) {
        if (!cells[w].sea && !seen[w]) {
          seen[w] = 1;
          cq.push(w);
        }
      });
    }
    out.push({ size: cq.length, owned: own });
  });
  return out;
}
