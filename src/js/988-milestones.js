/* Milestone effects (lobby modifier): turns 1-10 a cleared dungeon also draws a card; from turn 15 wind tunnels
   link all capitals (+1 move along them, like Stone Roads, no sea bridge) and the buy limit is removed. */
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
  if (T0.hand[k].length < tmax(k) && T0.pile.length) {
    var te = tPop(k);
    if (te) {
      T0.hand[k].push(te);
      return "the Treasure " + tName(te);
    }
  }
  return "";
}
/* shared tunnel network: shortest paths between every pair of capitals still in play, cached per turn */
var MLTUN = { sig: "", edges: [] };
function mlTunnelEdges() {
  if (!mlLate()) return [];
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
        if (par[w] !== undefined || cells[w].dungeon) return;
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
        log("Wind tunnels open: they link all capitals, and the buy limit is gone.");
      }
    } catch (e) {}
    return r;
  };
})();
var MLSIG = "";
function mlDraw() {
  var old = document.getElementById("windlayer");
  var E = mlTunnelEdges();
  if (!E.length) {
    if (old) old.remove();
    MLSIG = "";
    return;
  }
  var ref = document.getElementById("roadlayer") || (typeof tokG !== "undefined" && tokG);
  if (!ref || !ref.parentNode) return;
  var sig = E.map(function (e) {
    return e[0] + "-" + e[1];
  }).join(",");
  if (old && old.isConnected && sig === MLSIG) return;
  if (old) old.remove();
  MLSIG = sig;
  var g = el("g", { id: "windlayer", "pointer-events": "none" });
  ref.parentNode.insertBefore(g, ref);
  var chains = stRoadChains(E).filter(function (ch) {
    return !ch.every(function (n) {
      return fogged(n);
    });
  });
  if (!chains.length) return;
  var line = stRoadLine(el("g", { class: "windtun" }, g), chains, "#bfe6f5");
  try {
    line.paths.forEach(function (p) {
      if (p && p.setAttribute) p.setAttribute("stroke-dasharray", "10 8");
    });
  } catch (e) {}
}
window.RealmMS = {
  edges: function () {
    return mlTunnelEdges();
  },
  card: mlDungeonCard,
  room: function (k, s, c) {
    return room(k, s, c);
  },
  on: mlOn,
};
