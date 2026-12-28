/* ===== Corruption, step 1: what everyone sees =====
   The team shares its sight: hidden units and Traps of teammates, line of sight and Fog of war. The Heart of Veils covers corrupted land
   while it lives. The host cuts secrets out of what it sends: hidden Lurkers, units a Lurker replaced, and everything under the veil. */
function crVeilOn() {
  return (crLives("veils") || crFogNow()) && acting !== CRS && !rvAll(acting);
}
/* covered: corrupted, no unit of the team on or next to it, and not the space of a Heart */
function crVeilMap() {
  if (PCACHE.on && PCACHE.veil) return PCACHE.veil;
  var m = {};
  var bf = crFogNow();
  if (crLives("veils") || bf) {
    /* the Heart of Veils covers everything, Black Fog one region for a turn */
    (crLives("veils") ? Object.keys(G.cr.cor) : bf).forEach(function (n) {
      if (crCor(n)) m[n] = 1;
    });
    G.units.forEach(function (u) {
      if (!crTeam(u)) return;
      delete m[u.at];
      cells[u.at].nb.forEach(function (w) {
        delete m[w];
      });
    });
    crHearts().forEach(function (h) {
      delete m[h.at];
    });
    var g = crGod();
    if (g) delete m[g.at];
    /* what a card has just uncovered */
    for (var n in m) if (crExposed(+n)) delete m[n];
  }
  if (PCACHE.on) PCACHE.veil = m;
  return m;
}
function crVeiled(n) {
  return !!(G && G.cr && G.cr.cor[n] && crVeilOn() && crVeilMap()[n]);
}
(function () {
  var pc0 = pcClear;
  pcClear = function () {
    pc0();
    PCACHE.veil = PCACHE.los = null;
  };
  var st0 = shownTo;
  shownTo = function (x, s) {
    if (crOn() && x) {
      var o = x.owner !== undefined ? x.owner : x.o;
      if (o !== s && isSeat(o) && isSeat(s) && !isOff(s)) return true;
    }
    return st0.apply(this, arguments);
  };
  var fg0 = fogged;
  fogged = function (n) {
    return fg0.apply(this, arguments) || crVeiled(n);
  };
  var hu0 = hidU;
  hidU = function (u) {
    if (hu0.apply(this, arguments)) return true;
    return !!(u && u.owner === CRS && G.cr && (crIs(u) || u.chm) && crVeiled(u.at));
  };
  /* one look for the whole team */
  var lv0 = losVisFor;
  losVisFor = function (k) {
    if (!crOn() || !isSeat(k)) return lv0.apply(this, arguments);
    if (PCACHE.on && PCACHE.los) return PCACHE.los;
    var v = {},
      q = [];
    function add(n, d) {
      if (v[n] === undefined) {
        v[n] = d;
        q.push(n);
      }
    }
    G.units.forEach(function (u) {
      if (crTeam(u)) add(u.at, 0);
    });
    for (var i = 0; i < q.length; i++)
      if (v[q[i]] < 2)
        cells[q[i]].nb.forEach(function (w) {
          add(w, v[q[i]] + 1);
        });
    if (crBroke("veils"))
      Object.keys(G.cr.cor).forEach(function (n) {
        add(+n, 2);
        cells[n].nb.forEach(function (w) {
          add(w, 2);
        });
      });
    /* Hearts and the god can always be seen */
    crHearts().forEach(function (h) {
      add(h.at, 2);
    });
    var g = crGod();
    if (g) add(g.at, 2);
    if (PCACHE.on) PCACHE.los = v;
    return v;
  };
  var uf0 = updateFog;
  updateFog = function () {
    var r = uf0.apply(this, arguments);
    if (!crOn() || !fogOn() || !G.fog) return r;
    var all = {};
    G.fog.rev.forEach(function (m) {
      for (var n in m || {}) all[n] = 1;
    });
    if (crBroke("veils"))
      Object.keys(G.cr.cor).forEach(function (n) {
        all[n] = 1;
        cells[n].nb.forEach(function (w) {
          all[w] = 1;
        });
      });
    crHearts().forEach(function (h) {
      all[h.at] = 1;
    });
    var g = crGod();
    if (g) all[g.at] = 1;
    G.fog.rev.forEach(function (m) {
      if (m) for (var n in all) m[n] = 1;
    });
    return r;
  };
  var sn0 = snapshot;
  snapshot = function (k) {
    var o = sn0.apply(this, arguments),
      g = o && o.G;
    if (!k || !g || !g.cr) return o;
    if (g === G) g = o.G = JSON.parse(JSON.stringify(G));
    /* what the god is about to do is the host's business */
    if (crCtrOn()) g.cr.cw = G.cr.run.cu - 300 - Date.now();
    delete g.cr.run;
    var see = k === CRS || rvAll(k),
      veil = see ? {} : crVeilMap();
    g.units = g.units.filter(function (u) {
      delete u.snt;
      delete u.cmd;
      return see || u.owner !== CRS || !(crIs(u) || u.chm) || (!veil[u.at] && !autoHid(u));
    });
    (g.cr.fxq || []).forEach(function (e) {
      if (e.k !== "spawn" || see) return;
      var at = [],
        d = [];
      e.d.forEach(function (id, i) {
        if (id === "cr-lurker" || veil[e.at[i]]) return;
        at.push(e.at[i]);
        d.push(id);
      });
      e.at = at;
      e.d = d;
    });
    return o;
  };
})();
