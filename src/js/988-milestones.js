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
/* slipstreams: the same idea over the sea. Each capital gets its nearest sea space, and the shortest all-sea path links every pair */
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
    seenE = {};
  ports.forEach(function (a, i) {
    if (a < 0) return;
    var par = {},
      q = [a];
    par[a] = -1;
    for (var x = 0; x < q.length; x++) {
      var c = q[x];
      cells[c].nb.forEach(function (w) {
        if (par[w] !== undefined || !cells[w].sea) return;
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
          if (rd[w] !== undefined) return;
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
var MLSIG = "";
function mlDraw() {
  var old = document.getElementById("windlayer");
  var E = mlTunnelEdges(),
    S = mlSlipEdges();
  if (!E.length && !S.length) {
    if (old) old.remove();
    MLSIG = "";
    return;
  }
  var ref = document.getElementById("roadlayer") || (typeof tokG !== "undefined" && tokG);
  if (!ref || !ref.parentNode) return;
  var sg = function (L) {
    return L.map(function (e) {
      return e[0] + "-" + e[1];
    }).join(",");
  };
  var sig = sg(E) + "|" + sg(S);
  if (old && old.isConnected && sig === MLSIG) return;
  if (old) old.remove();
  MLSIG = sig;
  var g = el("g", { id: "windlayer", "pointer-events": "none" });
  ref.parentNode.insertBefore(g, ref);
  [
    [E, "windtun", "#bfe6f5"],
    [S, "windslip", "#5fb4ff"],
  ].forEach(function (a) {
    if (!a[0].length) return;
    var chains = stRoadChains(a[0]).filter(function (ch) {
      return !ch.every(function (n) {
        return fogged(n);
      });
    });
    if (!chains.length) return;
    var line = stRoadLine(el("g", { class: a[1] }, g), chains, a[2]);
    try {
      line.paths.forEach(function (p) {
        if (p && p.setAttribute) p.setAttribute("stroke-dasharray", "10 8");
      });
    } catch (e) {}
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
