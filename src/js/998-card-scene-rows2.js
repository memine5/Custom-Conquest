/* ===== New card effects, part 3: who plays what in Greed, Momentum, Fate, Plague, Nebula, Forge and Illusion, and their signs that stay (Request KL) =====
   Rows as in 998-card-scene-map.js, signs as in 998-card-signs.js. New: X.foe = the seat whose colour the enemy of the scene has,
   start = a figure belongs to the stack where it stands at the start, not at the end; wait (sign) = it comes after the scene, wherever that plays. */
(function () {
  var A = CSRT.A,
    one = CSRT.one,
    cap = CSRT.cap,
    land = CSRT.land,
    q = CSRT.q,
    mine = CSRT.mine,
    uniq = CSRT.uniq,
    units = CSSL.units,
    gold = function (X) {
      return "+" + Math.max(0, X.cs.g[X.k] || 0) + "g";
    },
    /* spaces with enemy units this screen sees, nearest first */
    foes = function (X, from) {
      return X.find(from, function (n) {
        return X.has(n, false) && !cells[n].dungeon;
      });
    },
    /* the neighbour of a that lies nearest to z */
    step = function (X, a, z) {
      return cells[a].nb
        .filter(function (n) {
          return !cells[n].dungeon && !X.fog(n);
        })
        .sort(X.far(z))[0];
    },
    /* the capitals of the other players this screen sees */
    others = function (X, all) {
      return seatKs()
        .filter(function (k) {
          return !isOff(k) && (all || (k !== X.k && !X.mine(k)));
        })
        .map(homeIdx)
        .filter(function (n) {
          return n >= 0 && !X.fog(n);
        });
    },
    /* any kind of unit in a part that was drawn for another one */
    part = function (d, side, k) {
      var e = def(d);
      return [d, side || "o", e && e.elite ? "e" : FIGMED[d] ? "m" : "s", k || {}];
    },
    /* the pale copies in front of each unit look like it: n copies, g units, from cast number i on */
    copies = function (i, n, g) {
      var o = {},
        a,
        j;
      for (a = 0; a < g; a++) for (j = 0; j < n; j++) o[i + a * (n + 1) + j] = i + a * (n + 1) + n;
      return o;
    },
    /* on the units with a status that came from this deck */
    given = function (n, key) {
      return function (put) {
        units(function (u) {
          var e = getSt(u, n);
          return e && e[key] && !noSeat(u.owner) ? u.owner : 0;
        }, put);
      };
    },
    /* at the capital of each player fn says yes to */
    atCap = function (fn) {
      return function (put) {
        seatKs().forEach(function (k) {
          var n = homeIdx(k),
            v = n >= 0 && !fogged(n) && G.fx && fn(k);
          if (v || v === 0) put(n, v === true ? k : v, k);
        });
      };
    },
    /* spaces that are really there, not two parts in one */
    real = function (Y, m, L) {
      return L.filter(function (n) {
        return m[n] !== undefined && !(Y.dup && Y.dup[n]);
      });
    },
    /* where the player fought last */
    field = function (X) {
      var L = (G.battles || []).filter(function (b) {
        return b.sides && b.sides.indexOf(X.k) >= 0 && !X.fog(b.at);
      });
      return L.length ? L[L.length - 1].at : mine(X)[0];
    };
  /* ---------- Greed ---------- */
  CSROW["greed-truce"] = {
    m: function (X) {
      var p = q(X, "pl"),
        L = mine(X).filter(land),
        h = homeIdx(p),
        m = {},
        z;
      X.foe = p;
      if (!L.length) return null;
      m[40] = h < 0 ? L[0] : L.sort(X.far(h))[0];
      /* the group of the other player that is nearest, in its own space */
      z = X.find(m[40], function (n) {
        return !X.fog(n) && X.far(m[40])(n, m[40]) < 240 && G.units.some(function (u) { return u.at === n && u.owner === p && !u.dead && !u.cd && !isCastle(u) && !hidU(u); });
      })[0];
      if (z !== undefined && z !== m[40]) {
        m[28] = z;
        X.set = { EN: 28 };
      }
      return m;
    },
  };
  CSSIGN["greed-truce"] = {
    wait: 1,
    big: 1,
    s: 40,
    L: atCap(function (k) {
      return (G.fx.truce || []).some(function (x) {
        return x.t === G.turn && (x.a === k || x.b === k);
      });
    }),
  };
  CSROW["greed-bribe"] = function (X) {
    var L = X.cs.m.filter(function (e) { return !X.mine(e.o); });
    if (!L.length) return null;
    return { 40: L[0].from, 28: L[0].at };
  };
  CSROW["greed-hostile-takeover"] = {
    who: [0, 0, 0, 0],
    m: function (X) {
      var by = {},
        T = (X.fx.q || {}).tkn || {};
      Object.keys(T).forEach(function (z) {
        var p = z.split("|");
        if (+T[z] > 0) (by[p[0]] = by[p[0]] || []).push(p[1]);
      });
      return X.parts(Object.keys(by).map(Number), function (n, Y) {
        var K = by[n].slice(0, 4);
        Y.set = {
          N: K.length,
          cast: K.map(function (d) { return part(d, "e"); }).concat(K.map(function (d) { return part(d); })),
        };
        Y.who = {};
        Y.d = {};
        K.forEach(function (d, i) {
          Y.who[i] = 0;
          Y.d[K.length + i] = d;
        });
        return { 40: n };
      });
    },
  };
  CSROW["greed-tribute"] = {
    m: function (X) {
      ((G.fx && G.fx.lost) || []).forEach(function (x) {
        if (x[0] === X.k && x[2] === G.turn) X.foe = x[1];
      });
      X.set = { NUM: gold(X) };
      var n = field(X);
      return n === undefined ? null : { 40: n };
    },
  };
  CSROW["greed-plunder"] = function (X) {
    var n = field(X);
    X.set = { NUM: gold(X) };
    return n === undefined ? null : { 40: n };
  };
  CSROW["greed-inflation"] = function (X) {
    return X.parts(others(X), function (n) {
      return { 74: n };
    });
  };
  CSSIGN["greed-inflation"] = {
    big: 1,
    s: 74,
    L: atCap(function (k) {
      return (G.fx.infl || []).some(function (x) {
        return x.t === G.turn && x.left > 0 && x.by !== k && !allied(x.by, k);
      });
    }),
  };
  CSROW["greed-mercenary"] = {
    who: { 0: 0 },
    as: { 0: 1 },
    m: function (X) {
      X.v = (X.fx.q || {}).mtype === "wizard" ? 1 : 0;
      X.d = { 1: X.v ? "wizard" : "fighter" };
      return { 40: q(X, "own") };
    },
  };
  CSROW["greed-bulk-order"] = cap();
  CSSIGN["greed-bulk-order"] = {
    big: 1,
    s: 0,
    L: atCap(function (k) {
      return (G.fx.bulk || []).some(function (x) {
        return x.t === G.turn && x.k === k && x.left > 0;
      });
    }),
  };
  CSROW["greed-shared-wealth"] = cap(function (X) {
    X.set = { NUM: gold(X) };
  });
  CSROW["greed-treasure-broker"] = function (X) {
    X.foe = +String((X.fx.q || {}).tcard || "").split(":")[0];
    var n = homeIdx(X.foe);
    return n < 0 ? null : { 74: n };
  };
  CSROW["greed-black-market"] = cap();
  CSROW["greed-trade-embargo"] = {
    mir: 0,
    m: function (X) {
      var P = [],
        c = {},
        best,
        a,
        m = {},
        S = [41, 28, 16],
        E,
        w;
      cells.forEach(function (z, n) {
        if (X.fog(n) || !X.owned(n) || cells[n].owner !== X.k) return;
        z.nb.forEach(function (w) {
          if (X.fog(w) || X.owned(w) || !(crOn() ? crCor(w) : isSeat(cells[w].owner))) return;
          P.push([n, w]);
          c[n] = (c[n] || 0) + 1;
        });
      });
      if (!P.length) return null;
      best = Object.keys(c).map(Number).sort(function (x, y) { return c[y] - c[x]; });
      a = best[0];
      m[40] = a;
      w = best.filter(function (n) { return n !== a && cells[a].nb.indexOf(n) >= 0; })[0];
      if (w === undefined) w = cells[a].nb.filter(function (n) { return cells[n].owner === X.k && !X.fog(n); })[0];
      if (w !== undefined) m[27] = w;
      E = uniq(P.filter(function (p) { return p[0] === a || p[0] === w; }).map(function (p) { return p[1]; })).slice(0, 3);
      E.forEach(function (n, i) { m[S[i]] = n; });
      X.foe = crOn() ? CRS : cells[E[0]].owner;
      X.rest = uniq(P.map(function (p) { return p[1]; })).filter(function (n) { return E.indexOf(n) < 0; });
      var num = function (n) { return +Object.keys(m).filter(function (s) { return m[s] === n; })[0]; };
      X.set = {
        NUM: gold(X),
        EF: S.slice(0, E.length),
        EB: P.filter(function (p) { return (p[0] === a || p[0] === w) && E.indexOf(p[1]) >= 0; }).slice(0, 6).map(function (p) { return [num(p[0]), num(p[1])]; }),
      };
      return m;
    },
  };
  /* the offer is only a question; the scene plays when the other player says yes */
  CSROW["greed-land-swap"] = function (X) {
    var p = X.fx.q || {};
    if (!X.fx.acc) return null;
    X.foe = +p.pl;
    return { 40: +p.a, 28: +p.b, 27: X.nb(+p.a, 40, 27) };
  };
  CSROW["greed-embezzlement"] = function (X) {
    var v = X.fx.gl,
      n;
    v = seatKs().filter(function (k) { return k !== X.k && (X.cs.g[k] || 0) < 0; })[0];
    if (v === undefined) return null;
    n = homeIdx(v);
    X.foe = v;
    X.set = { NUM: gold(X), NA: String((G.gold[v] || 0) - X.cs.g[v]), NB: String(G.gold[v] || 0) };
    return n < 0 ? null : { 74: n };
  };
  CSROW["greed-interest"] = cap(function (X) {
    X.set = { NUM: gold(X) };
  });
  CSROW["greed-market-crash"] = function (X) {
    var L = others(X, 1);
    L.sort(function (a) { return a === X.cap ? -1 : 1; });
    return X.parts(L, function (n) {
      return { 0: n };
    });
  };
  CSSIGN["greed-market-crash"] = {
    big: 1,
    s: 0,
    L: atCap(function () {
      return G.fx.crash === G.turn;
    }),
  };
  CSROW["greed-open-the-books"] = cap();
  /* ---------- Momentum ---------- */
  CSROW["momentum-sprint"] = {
    as: copies(0, 3, 6),
    m: function (X) {
      return X.groups([26, 27, 40], mine(X), function (Y, m) {
        Y.set = { GN: real(Y, m, [26, 27, 40]) };
      });
    },
  };
  CSSIGN["momentum-sprint"] = { s: 26, low: 1, L: CSSL.mine("spr") };
  CSROW["momentum-blink"] = function (X) {
    return X.parts(mine(X), function (n, Y) {
      return { 40: n, 28: Y.nb(n, 40, 28, land) || Y.nb(n, 40, 28) };
    });
  };
  CSSIGN["momentum-blink"] = { s: 40, low: 1, L: given("Granted: Blink", "mo") };
  CSROW["momentum-bullet-time"] = {
    who: { 1: 0, 3: 0, 5: 0, 7: 0 },
    as: { 1: 0, 3: 2, 5: 4, 7: 6 },
    m: function (X) {
      var L = mine(X).filter(land),
        S = [28, 27, 41, 29],
        m = {},
        E;
      if (!L.length) return null;
      /* the own group with enemies near it, and the groups of these enemies: each of them freezes where it stands */
      E = L.map(function (n) { return foes(X, n).filter(function (z) { return z !== n && X.far(n)(z, n) < 170; }).slice(0, 4); });
      var b = E.map(function (e, i) { return i; }).sort(function (a, b) { return E[b].length - E[a].length; })[0];
      m[40] = L[b];
      E[b].forEach(function (z, i) { m[S[i]] = z; });
      X.set = { ES: S.slice(0, E[b].length) };
      return m;
    },
  };
  CSSIGN["momentum-bullet-time"] = {
    wait: 1,
    s: 40,
    L: atCap(function (k) {
      var b = G.fx.bt;
      return b && b.k === k && !b.done && b.t >= G.turn && ctl(k);
    }),
  };
  /* through the nearest enemy group and back again */
  function through(X, z, w) {
    var a = q(X, "gat"),
      e = X.nb(a, 40, 28, function (n) { return X.has(n, false); }),
      m = { 40: a };
    X.set = { NS: 1 };
    m[28] = e === undefined ? X.nb(a, 40, 28, land) || X.nb(a, 40, 28) : e;
    if (e === undefined) X.set.E = 0;
    m[z] = X.nb(m[28], 28, z, function (n) { return n !== a; });
    if (w) m[w] = X.nb(m[z], z, w, function (n) { return n !== m[28] && n !== a; });
    return m;
  }
  CSROW["momentum-clean-break"] = {
    start: 1,
    as: copies(3, 3, 3),
    m: function (X) {
      return through(X, 29);
    },
  };
  CSSIGN["momentum-clean-break"] = { s: 29, low: 1, L: given("Slippery", "mo") };
  CSROW["momentum-momentum"] = {
    start: 1,
    as: copies(5, 2, 4),
    m: function (X) {
      return through(X, 29, 30);
    },
  };
  CSSIGN["momentum-momentum"] = { s: 29, low: 1, L: given("Granted: Run amok", "mo") };
  CSROW["momentum-rapid-retreat"] = {
    start: 1,
    as: Object.assign({ 0: 9, 1: 13, 2: 17 }, copies(6, 3, 3)),
    m: function (X) {
      var n = field(X);
      if (n === undefined || !X.has(n, true)) n = mine(X)[0];
      if (n === undefined) return null;
      X.set = { NS: 1 };
      return { 40: n, 26: X.nb(n, 40, 26, land) || X.nb(n, 40, 26) };
    },
  };
  CSSIGN["momentum-rapid-retreat"] = {
    wait: 1,
    s: 26,
    low: 1,
    L: atCap(function (k) {
      return G.fx.rr && G.fx.rr[k];
    }),
  };
  CSROW["momentum-strafe"] = {
    as: copies(2, 4, 3),
    m: function (X) {
      var a = q(X, "gat"),
        z = q(X, "sto"),
        e = X.nb(z, 40, 28, function (n) { return n !== a && X.has(n, false); });
      if (e === undefined) X.set = { E: 0 };
      return { 27: a, 40: z, 28: e };
    },
  };
  CSROW["momentum-preemptive-strike"] = {
    as: copies(3, 2, 3),
    m: function (X) {
      var n = q(X, "gat");
      if (!X.has(n, false)) X.set = { E: 0 };
      return { 40: n };
    },
  };
  CSSIGN["momentum-preemptive-strike"] = { s: 40, low: 1, L: given("Granted: First strike", "mo") };
  CSROW["momentum-flanking-maneuvers"] = {
    must: { 0: 1, 1: 1, 2: 1, 3: 1 },
    as: { 0: 2, 1: 3 },
    m: function (X) {
      var n = q(X, "gat"),
        e = X.nb(n, 40, 28, function (w) { return X.has(w, false); }),
        tr = (G.traps || []).filter(function (t) { return !X.mine(t.o) && cells[n].nb.indexOf(t.at) >= 0 && !X.fog(t.at) && shownTo(t, acting); })[0],
        m = { 40: n, 28: e };
      if (tr && tr.at !== e) m[26] = tr.at;
      X.set = { TP: m[26] === undefined ? 0 : 1, SH: [e === undefined ? -1 : 28, m[26] === undefined ? -1 : 26] };
      return m;
    },
  };
  CSSIGN["momentum-flanking-maneuvers"] = { s: 40, low: 1, L: given("Granted: Arcane sight", "mo") };
  CSROW["momentum-rapid-deployment"] = {
    m: cap(function (X, m) {
      var S = [4, 5, 13, 6, 12, 14];
      if (X.cap < 0) return;
      X.fit(S, X.find(X.cap, function (n) { return cells[n].t === "home" + X.k && n !== X.cap && land(n) && !X.fog(n); }).slice(0, 6), m);
      X.set = { GN: real(X, m, S) };
    }),
  };
  CSROW["momentum-taxes"] = {
    m: cap(function (X, m) {
      var c = G.fx && G.fx.capt,
        L = c && c.t === G.turn && c.by[X.k] ? c.by[X.k].slice() : [],
        S = [];
      if (X.cap < 0) return;
      L = uniq(L).filter(function (n) { return !X.fog(n) && n !== X.cap; });
      L.sort(X.far(X.cap));
      L = L.filter(function (n, i) { return !i || X.far(X.cap)(n, X.cap) < 260; });
      X.rest = L.slice(5);
      L.slice(0, 5).reverse().forEach(function (n, i) {
        m[900 + i] = n;
        S.push(900 + i);
      });
      X.set = { NUM: gold(X) };
      if (S.length) X.set.WN = X.set.TC = S;
      else {
        m[900] = X.nb(X.cap, 0, 5, land);
        X.set.WN = X.set.TC = [900];
      }
    }),
  };
  CSROW["momentum-forced-march"] = {
    start: 1,
    as: copies(0, 4, 1),
    m: function (X) {
      var u = unitById(q(X, "muid"));
      if (!u) return null;
      X.set = { NS: 1, cast: csCard("momentum-forced-march").cast.map(function (a) { return part(u.def, "o", a[3]); }) };
      X.d = { 4: u.def };
      return { 40: u.at, 28: X.nb(u.at, 40, 28) };
    },
  };
  CSSIGN["momentum-forced-march"] = { s: 28, per: 1, low: 1, L: given("Driven", "mo"), ok: function (n, t) { return G.units.some(function (u) { return u.at === n && u.owner === t.o && u.def === t.d && !u.dead && hasSt(u, "Driven"); }); } };
  CSROW["momentum-evasive-maneuvers"] = { as: { 0: 10, 1: 11, 2: 12, 3: 10, 4: 11, 5: 12, 6: 10 }, m: one(40) };
  CSSIGN["momentum-evasive-maneuvers"] = {
    s: 40,
    low: 1,
    L: function (put) {
      (G.battles || []).forEach(function (b) {
        if (b.done || !b.evade || fogged(b.at)) return;
        Object.keys(b.evade).forEach(function (k) {
          if (b.evade[k]) put(b.at, +k, +k);
        });
      });
    },
  };
  /* the postman is no unit */
  CSROW["momentum-change-of-plans"] = { prop: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }, m: cap() };
  /* ---------- Fate ---------- */
  CSROW["fate-reroll"] = cap();
  CSROW["fate-omen"] = cap();
  CSROW["fate-expedite-profit"] = { prop: { 1: 1 }, m: cap() };
  CSROW["fate-favoured"] = one(40);
  CSROW["fate-dimension-hop"] = one(40);
  CSROW["fate-unlucky"] = function (X) {
    X.foe = q(X, "bpl");
    return { 40: A(X) };
  };
  CSROW["fate-scry"] = {
    prop: { 1: 1 },
    m: cap(function (X) {
      X.foe = q(X, "pl");
      X.set = { CAPE: clStyle(X.foe) };
    }),
  };
  /* it happens where the card was played that is undone */
  CSROW["fate-counterspell"] = function (X) {
    if (!X.has(A(X), true)) X.who = { 0: "e", 1: "e", 2: "e" };
    return { 40: A(X) };
  };
  CSROW["fate-unravel"] = function (X) {
    var by = {},
      L = X.cs.m.filter(function (e) { return !X.mine(e.o) && !X.fog(e.at) && !X.fog(e.from); });
    L = L.filter(function (e) {
      var z = e.at + "|" + e.from;
      return by[z] ? 0 : (by[z] = 1);
    });
    return X.parts(L, function (e) {
      var z = cells[e.from].nb.indexOf(e.at) >= 0 ? undefined : step(X, e.from, e.at);
      return { 40: e.from, 29: e.at, 28: z === undefined || z === e.at ? e.from : z };
    });
  };
  CSSIGN["fate-unravel"] = {
    s: 29,
    L: function (put) {
      units(function (u) { return hasSt(u, "Unravelled") ? CSSL.other(u) : 0; }, put);
    },
  };
  CSROW["fate-rewrite"] = function (X) {
    var u = unitById((X.fx.q || {}).auid);
    if (!u) return null;
    X.v = (X.fx.q || {}).hl === "min" ? 1 : 0;
    X.d = { 0: u.def };
    X.who = { 0: X.mine(u.owner) ? "o" : "e" };
    X.set = { cast: [part(u.def, "o", { gl: 1 })] };
    return { 40: u.at };
  };
  CSSIGN["fate-rewrite"] = {
    s: 40,
    L: function (put) {
      ["Favoured", "Jinxed"].forEach(function (n, v) {
        units(function (u) {
          var e = getSt(u, n);
          return e && e.rw ? u.owner : 0;
        }, function (a, k, o) {
          put(a, k, o, v);
        });
      });
    },
  };
  CSROW["fate-fated-ground"] = {
    start: 1,
    m: function (X) {
      var n = q(X, "own"),
        e = foes(X, n)[0];
      X.foe = e === undefined ? undefined : (G.units.filter(function (u) { return u.at === e && !u.dead && !X.mine(u.owner); })[0] || {}).owner;
      if (X.foe === undefined || noSeat(X.foe)) X.foe = seatKs().filter(function (k) { return foe(k, X.k); })[0];
      if (X.foe === undefined) delete X.foe;
      return { 40: n, 28: X.nb(n, 40, 28, function (z) { return X.has(z, false); }) || X.nb(n, 40, 28, function (z) { return land(z) && !X.has(z); }) || X.nb(n, 40, 28) };
    },
  };
  CSSIGN["fate-fated-ground"] = {
    s: 40,
    low: 1,
    big: 84,
    L: function (put) {
      cells.forEach(function (c, n) {
        if (!fogged(n) && fatedAt(n)) put(n, c.owner, c.owner);
      });
    },
  };
  /* who was hidden and is seen now: only on the screen that sees them */
  CSROW["fate-reversal-of-fortune"] = {
    must: { 0: 1, 1: 1, 2: 1, 3: 1 },
    m: function (X) {
      var O = mine(X),
        n = O[0] === undefined ? X.cap : O[0],
        L = ctl(X.k)
          ? uniq(G.units.filter(function (u) { return !u.dead && !X.mine(u.owner) && !neut(u) && (u.hid || autoHid(u)) && !hidU(u) && !X.fog(u.at); }).map(function (u) { return u.at; }))
          : [];
      if (n === undefined || n < 0) return null;
      L.sort(X.far(n));
      if (L.length && O.length) n = O.slice().sort(X.far(L[0]))[0];
      return X.fit([27, 28, 17], L.slice(0, 3), { 40: n });
    },
  };
  CSSIGN["fate-reversal-of-fortune"] = {
    s: 40,
    L: atCap(function (k) {
      var r = G.fx.rvall && G.fx.rvall[k];
      return r && r.t === G.turn;
    }),
  };
  CSROW["fate-future-sight"] = {
    must: { 3: 1, 6: 1, 9: 1, 12: 1 },
    as: { 1: 3, 2: 3, 4: 6, 5: 6, 7: 9, 8: 9, 10: 12, 11: 12 },
    m: cap(function (X, m) {
      if (X.cap < 0) return;
      var L = foes(X, X.cap).filter(function (n) { return n !== X.cap && X.far(X.cap)(n, X.cap) < 230; });
      [[14, 13, 12], [6, 5, 4]].forEach(function (S, i) {
        var a = L[i],
          b = a === undefined ? a : step(X, a, X.cap);
        if (a === undefined) return;
        m[S[0]] = a;
        m[S[1]] = b === undefined ? a : b;
        m[S[2]] = b === undefined || b === X.cap ? m[S[1]] : step(X, b, X.cap);
        if (m[S[2]] === undefined || m[S[2]] === X.cap) m[S[2]] = m[S[1]];
      });
    }),
  };
  CSROW["fate-rewind"] = function (X) {
    var S = [[27, 40], [26, 39], [41, 28]],
      by = {},
      m = {},
      L = X.cs.m.filter(function (e) { return X.mine(e.o) && !X.fog(e.at) && !X.fog(e.from) && e.at !== e.from; });
    L = L.filter(function (e) {
      return by[e.at] ? 0 : (by[e.at] = 1);
    });
    if (L.length)
      L.sort(function (a, b) { return X.far(L[0].at)(a.at, b.at); });
    else
      L = mine(X).slice(0, 2).map(function (n) { return { at: n, from: n }; });
    L.slice(0, 3).forEach(function (e, i) {
      m[S[i][0]] = e.at;
      m[S[i][1]] = e.from;
    });
    X.rest = L.slice(3).map(function (e) { return e.at; });
    return L.length ? m : null;
  };
  CSROW["fate-recall"] = {
    who: { 2: 0, 4: 0, 6: 0 },
    as: { 2: 1, 4: 3, 6: 5 },
    m: function (X) {
      return X.cap < 0 ? null : { 14: q(X, "gat"), 0: X.cap };
    },
  };
  /* ---------- Plague ---------- */
  /* n figures that are drained: the pale twin below, the real one fades above it */
  function twins(n, d, side, from, tint) {
    var o = { cast: [], as: {} },
      i,
      a;
    for (i = 0; i < n; i++) {
      a = part(d || "foot", side || "e");
      o.cast.push([a[0], a[1], a[2], tint ? { tint: tint } : { gray: 2 }], [a[0], a[1], a[2], { nr: 1 }]);
      o.as[(from || 0) + 2 * i] = (from || 0) + 2 * i + 1;
    }
    return o;
  }
  /* one unit that was picked */
  function picked(key) {
    return {
      as: { 0: 1 },
      alone: 1,
      m: function (X) {
        var u = unitById((X.fx.q || {})[key]);
        if (!u) return null;
        X.d = { 1: u.def };
        X.who = { 0: 0, 1: X.mine(u.owner) ? "o" : "e" };
        X.set = { cast: twins(1, u.def).cast };
        return { 40: u.at };
      },
    };
  }
  /* the land around a capital: the sample spaces S on the real ones that lie like them */
  function round(X, S, n, ok) {
    var c = cells[n].p;
    return X.fit(
      S,
      cells
        .map(function (z, i) { return i; })
        .filter(function (i) {
          return i !== n && Math.hypot(cells[i].p[0] - c[0], cells[i].p[1] - c[1]) < 190 && !cells[i].dungeon && (!ok || ok(i));
        })
        .sort(function (a, b) { return Math.hypot(cells[a].p[0] - c[0], cells[a].p[1] - c[1]) - Math.hypot(cells[b].p[0] - c[0], cells[b].p[1] - c[1]); })
        .slice(0, S.length),
      {},
    );
  }
  /* the land space beside the capital n where the scene has room */
  function beside(X, n) {
    return X.nb(n, 0, 5, function (z) { return land(z) && !castleAt(z); });
  }
  var side5 = cap(function (X, m) {
    if (X.cap >= 0) m[5] = beside(X, X.cap);
  });
  CSROW["undead-wither"] = {
    as: { 0: 1 },
    who: { 0: 0 },
    m: function (X) {
      return X.parts(others(X), function (n, Y) {
        Y.set = { cast: [["cap1", "e", "c", { gray: 2, nr: 1 }], ["cap1", "e", "c", { nr: 1 }]] };
        var t = cells[n].t;
        return Object.assign(round(Y, [63, 64, 75, 50, 51, 65, 49, 37, 36], n, function (i) { return cells[i].t === t; }), { 74: n });
      });
    },
  };
  CSROW["undead-enfeeble"] = {
    as: twins(3).as,
    who: { 0: 0, 2: 0, 4: 0 },
    m: one(40, function (X) { X.set = { cast: twins(3).cast }; }),
  };
  CSSIGN["undead-enfeeble"] = { big: 60, s: 40, L: given("Slowed", "pg") };
  CSROW["undead-silence"] = picked("auid");
  CSSIGN["undead-silence"] = { big: 60, s: 40, L: given("Silenced", "pg") };
  CSROW["undead-blight"] = one(40);
  CSSIGN["undead-blight"] = { big: 60, s: 40, L: given("Blighted", "pg") };
  CSROW["undead-noxious-gas"] = CSRT.trap(40);
  CSROW["undead-rot"] = {
    as: twins(3).as,
    who: { 0: 0, 2: 0, 4: 0 },
    m: CSRT.trap(40, function (X) { X.set = { cast: twins(3).cast }; }),
  };
  CSROW["undead-zombie-horde"] = {
    fresh: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1 },
    m: one(40, function (X) {
      X.set = { cast: [0, 0, 0, 0, 0].map(function () { return ["foot", "o", "s", { clip: 1 }]; }) };
    }),
  };
  CSROW["undead-reanimate"] = {
    mir: 0,
    fresh: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 },
    m: function (X) {
      var N = X.cs.n.filter(function (e) { return X.mine(e.o); }).slice(0, 5),
        n = q(X, "to");
      if (!N.length) return null;
      X.set = { N: N.length, cast: [["cap1", "o", "c", { nr: 1 }]].concat(N.map(function (e) { return part(e.d, "o", { clip: 1 }); })) };
      X.d = {};
      N.forEach(function (e, i) { X.d[i + 1] = e.d; });
      return { 0: n, 5: beside(X, n) };
    },
  };
  CSROW["undead-poisoned-wells"] = {
    as: twins(4).as,
    who: { 0: 0, 2: 0, 4: 0, 6: 0 },
    must: { 1: 1, 3: 1, 5: 1, 7: 1 },
    m: function (X) {
      var p = q(X, "pl"),
        L = uniq(
          G.units
            .filter(function (u) { return !u.dead && !u.cd && u.owner === p && u.bt === G.turn && !isCastle(u) && !hidU(u) && !X.fog(u.at); })
            .map(function (u) { return u.at; }),
        ),
        n = L.filter(land)[0];
      if (n === undefined) n = homeIdx(p);
      if (n < 0 || X.fog(n)) return null;
      X.foe = p;
      X.set = { cast: twins(4).cast };
      return { 40: n };
    },
  };
  CSROW["undead-famine"] = {
    must: { 1: 1 },
    m: cap(function (X, m) {
      if (X.cap < 0) return;
      Object.assign(m, round(X, [6, 1, 5, 13, 4, 14, 15, 16, 2, 28, 12, 26, 39, 40, 25, 24, 38, 7, 17, 41], X.cap));
      var z = others(X, 1).filter(function (n) { return n !== X.cap && X.far(X.cap)(n, X.cap) < 320; })[0];
      if (z !== undefined) m[27] = z;
      else X.set = { cast: [["cap1", "o", "c", { nr: 1 }]] };
    }),
  };
  CSROW["undead-cannibalise"] = {
    mir: 0,
    m: cap(function (X, m) {
      if (X.cap >= 0) m[5] = beside(X, X.cap);
      var n = Math.max(1, Math.min(4, X.cs.g[X.k] || 1));
      X.set = { N: n };
    }),
  };
  CSROW["undead-restoring-decay"] = {
    mir: 0,
    m: cap(function (X, m) {
      if (X.cap >= 0) m[5] = beside(X, X.cap);
      if (X.cap >= 0) Object.assign(m, round(X, [6, 1, 15], X.cap, function (i) { return !cells[i].sea && i !== m[5]; }));
    }),
  };
  CSROW["undead-mounting-dread"] = { mir: 0, m: side5 };
  CSROW["undead-decay"] = { mir: 0, m: side5 };
  CSROW["undead-touch-of-death"] = picked("xuid");
  CSROW["undead-pandemic"] = {
    as: { 3: 4, 7: 8, 11: 12 },
    who: { 3: 0, 7: 0, 11: 0 },
    must: { 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 12: 1, 13: 1, 14: 1 },
    m: function (X) {
      var by = {};
      uniq(X.hit.concat(X.at)).forEach(function (n) {
        var a = X.fog(n)
          ? undefined
          : cells[n].nb
              .filter(function (z) { return X.has(z, true); })
              .sort(function (x, y) { return (by[y] || []).length - (by[x] || []).length; })[0];
        if (a !== undefined) (by[a] = by[a] || []).push(n);
      });
      return X.parts(Object.keys(by).map(Number).sort(function (a, b) { return by[b].length - by[a].length; }), function (n, Y) {
        by[n].slice(3).forEach(function (z) { X.rest.push(z); });
        var e = ["foot", "e", "s"],
          C = [["foot", "o", "s"], ["foot", "o", "s"], ["foot", "o", "s"]];
        for (var i = 0; i < 3; i++) C.push(["foot", "e", "s", { gray: 2 }], ["foot", "e", "s", { nr: 1 }], e, e);
        Y.set = { cast: C };
        var R = by[n].slice(0, 3);
        return Y.fit([28, 27, 41].slice(0, R.length), R, { 40: n });
      });
    },
  };
  /* ---------- Nebula ---------- */
  /* the star stands at the same place of its space as on the map, so nothing is mirrored; the scene opens the new ground itself (land 99) */
  var sky = { mir: 0, land: 99 },
    STS = [27, 28, 40, 16, 41, 29, 26, 39, 17, 42, 15, 53, 54, 30, 25, 43, 18, 55, 14, 66, 67],
    near = function (X, n) {
      return X.cap >= 0 && Math.hypot(cells[X.cap].p[0] - cells[n].p[0], cells[X.cap].p[1] - cells[n].p[1]) < 170;
    },
    kindAt = function (X, n) {
      var s = nbRaw(X.k);
      return (s && s.st[n]) || "white";
    },
    inSky = function (m, more) {
      return Object.assign({ m: m }, sky, more || {});
    },
    star = function (n, more) {
      return inSky(one(n, null), more);
    },
    /* which part a real space plays */
    role = function (m) {
      var o = {};
      Object.keys(m).forEach(function (s) {
        o[m[s]] = +s;
      });
      return o;
    },
    /* threads between stars on touching spaces; a line from star to star when they don't touch */
    threads = function (L, o) {
      var out = [],
        done = [L[0]],
        rest = L.slice(1);
      L.forEach(function (a, i) {
        L.slice(i + 1).forEach(function (b) {
          if (cells[a].nb.indexOf(b) >= 0) out.push([o[a], o[b]]);
        });
      });
      if (out.length >= L.length - 1) return out.slice(0, 14);
      out = [];
      while (rest.length) {
        var best = null;
        done.forEach(function (a) {
          rest.forEach(function (b) {
            var d = Math.hypot(cells[a].p[0] - cells[b].p[0], cells[a].p[1] - cells[b].p[1]);
            if (!best || d < best[0]) best = [d, a, b];
          });
        });
        out.push([o[best[1]], o[best[2]]]);
        done.push(best[2]);
        rest.splice(rest.indexOf(best[2]), 1);
      }
      return out;
    };
  CSROW["stars-constellation-lore"] = inSky(
    cap(function (X, m) {
      if (X.cap < 0) return;
      var t = cells[X.cap].t,
        o,
        L;
      Object.assign(m, round(X, [1, 4, 5, 6, 12, 13, 14, 15, 26], X.cap, function (i) { return cells[i].t === t; }));
      o = role(m);
      L = ((X.fx.x || {}).stars || []).filter(function (n) { return o[n]; }).slice(0, 5);
      X.set = {
        HOME: Object.keys(m).map(Number),
        LS: L.map(function (n, i) { return [o[n], kindAt(X, n), 2.5 + 0.2 * i]; }),
        LK: L.length > 2 ? threads(L, o) : [],
      };
    }),
    { land: 0 },
  );
  var hot = twins(3, 0, "o", 0, "rgba(255,106,52,.5)");
  CSROW["stars-red-supergiant"] = star(27, {
    as: hot.as,
    who: { 0: 0, 2: 0, 4: 0 },
    must: { 1: 1, 3: 1, 5: 1 },
    m: one(27, function (X) { X.set = { cast: hot.cast }; }),
  });
  CSROW["stars-white-dwarf"] = star(27);
  CSROW["stars-brown-dwarf"] = star(40, { must: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 } });
  CSROW["stars-neutron-star"] = star(40, { must: { 0: 1, 1: 1, 2: 1 } });
  CSROW["stars-nb-black-hole"] = star(40, { must: { 0: 1, 1: 1, 2: 1 } });
  CSROW["stars-nebula"] = inSky(function (X) {
    var n = X.at[0],
      m = { 5: n };
    if (near(X, n) && n !== X.cap) m[0] = X.cap;
    return m;
  });
  CSROW["stars-star-chart"] = inSky(function (X) {
    var n = q(X, "nb_sp"),
      m = { 4: n };
    if (near(X, n) && n !== X.cap) {
      m[0] = X.cap;
      m[5] = X.nb(X.cap, 0, 5, function (z) { return land(z) && z !== n; });
    }
    X.set = { K: String((X.fx.q || {}).nb_kind) };
    return m;
  });
  CSROW["stars-grand-design"] = inSky(
    function (X) {
      var L = ((X.fx.x || {}).stars || []).filter(function (n) { return !X.fog(n); }).slice(0, 10),
        m,
        o;
      if (!L.length) return null;
      m = X.fit(STS.slice(0, L.length), L);
      o = role(m);
      X.set = { GS: L.map(function (n) { return [o[n], kindAt(X, n)]; }), GK: threads(L, o) };
      return m;
    },
    { land: 0 },
  );
  /* the constellation and the enemies in it */
  function constel(X, hit) {
    var x = X.fx.x || {},
      S = (x.stars || []).filter(function (n) { return !X.fog(n); }).slice(0, 8),
      E = uniq((x.cover || []).filter(function (n) { return X.has(n, false); }).concat(hit ? X.hit : []))
        .filter(function (n) { return !X.fog(n); })
        .slice(0, 5),
      A = uniq(S.concat(E)),
      m,
      o;
    if (!S.length) return null;
    m = X.fit(STS.slice(0, A.length), A);
    o = role(m);
    return {
      m: m,
      e: E.map(function (n) { return o[n]; }),
      set: { TRI: S.map(function (n) { return [o[n], (x.sk || [])[x.stars.indexOf(n)] || kindAt(X, n)]; }), TK: threads(S, o) },
    };
  }
  var ICE = "rgba(150,196,255,.5)";
  CSROW["stars-frozen-sky"] = inSky(
    function (X) {
      var K = constel(X),
        T;
      if (!K) return null;
      var FE = [];
      K.e.forEach(function (n, i) { FE.push([n, 5, -5, 1.3 + 0.1 * i], [n, 17, 9, 1.5 + 0.1 * i]); });
      T = twins(FE.length, 0, "e", 0, ICE);
      X.set = Object.assign(K.set, { FE: FE, VE: K.e, cast: T.cast });
      return K.m;
    },
    {
      land: 0,
      as: twins(10).as,
      who: { 0: 0, 2: 0, 4: 0, 6: 0, 8: 0, 10: 0, 12: 0, 14: 0, 16: 0, 18: 0 },
      must: { 1: 1, 3: 1, 5: 1, 7: 1, 9: 1, 11: 1, 13: 1, 15: 1, 17: 1, 19: 1 },
    },
  );
  CSSIGN["stars-frozen-sky"] = { low: 1, big: 60, s: 40, L: given("Frozen", "nq") };
  CSROW["stars-nb-supernova"] = inSky(
    function (X) {
      var K = constel(X, 1);
      if (!K) return null;
      var SE = [];
      K.e.forEach(function (n, i) { SE.push([n, 6, -5, i % 3], [n, 18, 7, i % 3], [n, 2, 12, i % 3]); });
      X.set = Object.assign(K.set, { SE: SE, cast: SE.map(function () { return ["foot", "e", "m"]; }) });
      return K.m;
    },
    { must: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 1, 13: 1, 14: 1 } },
  );
  CSROW["stars-echo-star"] = inSky(function (X) {
    X.set = { K: (X.fx.x || {}).kind || "white" };
    return { 27: q(X, "nb_st"), 28: q(X, "nb_sp") };
  });
  CSROW["stars-stellar-drift"] = inSky(function (X) {
    X.set = { K: (X.fx.x || {}).kind || "white" };
    return { 27: q(X, "nb_st"), 41: q(X, "nb_to") };
  });
  CSROW["stars-twin-stars"] = inSky(function (X) {
    X.set = { K: kindAt(X, q(X, "nb_s1")) };
    return { 27: q(X, "nb_s1"), 28: q(X, "nb_s2") };
  });
  CSROW["stars-stellar-gift"] = { mir: 0, m: cap(function (X, m) {
    if (X.cap < 0) return;
    m[5] = beside(X, X.cap);
    var K = (X.fx.x || {}).kinds || ["red", "nebula"],
      R = ["red", "white", "brown", "neutron", "nebula", "hole"].filter(function (k) { return k !== K[0] && k !== K[1]; });
    X.set = { KS: [K[0], R[0], R[1], R[2], K[1], R[3] || K[0]] };
  }) };
  CSROW["stars-starfall-sky"] = inSky(function (X) {
    var K = (X.fx.x || {}).kinds || [];
    X.set = { FS: [[27, K[0] || "white", 1.25], [28, K[1] || "white", 1.7], [40, K[2] || "white", 2.15]] };
    return { 27: q(X, "nb_t1"), 28: q(X, "nb_t2"), 40: q(X, "nb_t3") };
  });
  /* ---------- Forge ---------- */
  var GEAR = {
      "forge-masterwork-plate": { PL: ["breast", "shoulders", "helm"], PP: "steel", PK: "plate" },
      "forge-berserker-greaves": { PL: ["bootl", "bootr"], PP: "iron", PK: "boots" },
      "forge-war-standard": { PL: ["pole"], PP: "steel", PK: "banner" },
      "forge-champion-s-crown": { PL: ["crown"], PP: "gold", PC: "#d8443c", PK: "crown" },
    },
    worn = function (d) {
      return d === "castle" ? ["cap1", "o", "c", { nr: 1 }] : part(d);
    };
  Object.keys(GEAR).forEach(function (id) {
    CSROW[id] = {
      alone: 1,
      mir: 0,
      m: function (X) {
        var u = unitById((X.fx.q || {}).fuid);
        if (!u) return null;
        X.d = { 0: u.def };
        X.set = { usz: csSize(u.def), cast: [worn(u.def)] };
        return { 5: u.at };
      },
    };
    CSSIGN[id] = {
      s: 5,
      per: 1,
      big: 70,
      by: ["forge-refit", "forge-replica", "forge-reclaim"],
      low: 0,
      ok: function (n, t) {
        return (G.foA || []).some(function (a) {
          var u = a.c === id && unitById(a.u);
          return u && !u.dead && u.at === n && u.owner === t.o && u.def === t.d;
        });
      },
      L: function (put) {
        if (!G.foA || !G.foA.length) return;
        units(function (u) {
          return !isCastle(u) && !u.cd && foHas(u, id) ? u.owner : 0;
        }, put);
      },
    };
  });
  /* gear = the pieces of an Equip card for the cards that move one */
  function gear(X, r) {
    var x = X.fx.x || {},
      g = GEAR[x.c];
    if (!g || !x.sd) return null;
    X.d = {};
    X.d[r] = x.sd;
    X.set = Object.assign({}, g, { usz: csSize(x.sd) });
    if (x.dd) {
      X.d[r + 1] = x.dd;
      X.set.DB = csSize(x.dd);
    }
    return x;
  }
  /* both units stand in one space, maybe in one stack: two figures step out of the group */
  function pair(X) {
    X.who = { 0: 0, 1: 0 };
    X.set.cast.forEach(function (a) {
      a[3] = { nr: 0 };
    });
    X.d = {};
  }
  CSROW["forge-refit"] = {
    keep: { 0: 1, 1: 1 },
    alone: 1,
    mir: 0,
    m: function (X) {
      var x = gear(X, 0);
      if (!x) return null;
      X.set.PL = X.set.PL.slice().reverse();
      X.set.cast = [worn(x.sd), worn(x.dd)];
      if (x.fr === x.to) {
        pair(X);
        return { 5: x.fr };
      }
      X.set.SB = 6;
      return { 5: x.fr, 6: x.to };
    },
  };
  CSROW["forge-replica"] = {
    keep: { 0: 1, 1: 1 },
    alone: 1,
    mir: 0,
    m: function (X) {
      var x = gear(X, 0);
      if (!x) return null;
      X.set.cast = [worn(x.sd), worn(x.dd)];
      pair(X);
      return { 5: X.at[0] };
    },
  };
  CSROW["forge-reclaim"] = {
    alone: 1,
    mir: 0,
    m: function (X) {
      var x = gear(X, 1),
        n = X.at[0],
        m = { 5: n };
      if (!x) return null;
      X.set.cast = [["cap1", "o", "c", { nr: 1 }], worn(x.sd)];
      if (near(X, n) && n !== X.cap) m[0] = X.cap;
      return m;
    },
  };
  CSROW["forge-tempering"] = {
    mir: 0,
    m: function (X) {
      var n = X.at[0];
      return { 14: n, 5: X.nb(n, 14, 5, function (z) { return land(z) && !X.has(z, false); }) };
    },
  };
  CSSIGN["forge-tempering"] = {
    s: 14,
    low: 1,
    L: function (put) {
      units(function (u) { return u.tmp && u.tmp.length && !u.cd ? u.owner : 0; }, put);
    },
  };
  ["forge-salvage", "forge-commission", "forge-master-s-order", "forge-delver-s-anvil"].forEach(function (id) {
    CSROW[id] = { mir: 0, m: side5 };
  });
  /* a dungeon and a free space beside it for the machine */
  function vault(X, n) {
    return { 54: n, 53: X.nb(n, 54, 53, function (z) { return land(z) && !castleAt(z); }) };
  }
  CSROW["forge-blunted-blades"] = {
    who: { 0: "e", 1: "e" },
    mir: 0,
    m: function (X) {
      X.set = { cast: [["gskel", "#9a9aa4", "s"], ["ggoblin", "#9a9aa4", "s"]] };
      return { 54: q(X, "fo_dun") };
    },
  };
  CSROW["forge-corrode"] = { who: { 0: "e", 1: "e" }, mir: 0, m: function (X) { return vault(X, q(X, "fo_dun")); } };
  CSROW["forge-prospector-s-claim"] = {
    mir: 0,
    m: function (X) {
      var L = cells
        .map(function (c, n) { return n; })
        .filter(function (n) { return cells[n].dungeon && !X.fog(n); });
      if (!L.length) return null;
      return vault(X, X.cap < 0 ? L[0] : L.sort(X.far(X.cap))[0]);
    },
  };
  /* ---------- Illusion ---------- */
  /* The stage belongs to the players of the scene, the real stacks of its space step aside (empty). Which ones are only painted, and who wears a mask,
     is shown on the screen of their owner alone: the others get neither the turn to cardboard (TN) nor the place of the real group (RI). */
  var ZERO = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23].map(function () { return 0; }),
    NEVER = 99,
    /* a unit as this screen sees it */
    seen = function (u) {
      return ilLook(u, acting) || u.def;
    },
    own = function (X) {
      return X.k === acting;
    },
    /* two other kinds of unit for a change of costume */
    masks = function (a, b) {
      return ["priest", "rogue", "fighter", "monster", "wizard"].filter(function (d) { return d !== a && d !== b; }).slice(0, 2);
    },
    morphed = function (X) {
      return X.cs.n.filter(function (e) { return e.was && e.at === X.at[0]; })[0];
    },
    solo = function (m, more) {
      return Object.assign({ who: ZERO, prop: 1, empty: 1, alone: 1, mir: 0, m: m }, more);
    };
  CSROW["illusion-stunt-double"] = solo(function (X) {
    var u = unitById((X.fx.q || {}).il_u);
    if (!u || !own(X)) return null;
    X.set = { cast: [part(u.def, "o", { clip: 1 }), part(u.def, "o", { cut: 1 }), part(u.def), part(u.def, "o", { sil: ["#8a7ab0", "#e9dcff"], nr: 1 })] };
    return { 5: u.at };
  });
  CSROW["illusion-doppelgangers"] = solo(function (X) {
    var d = (X.fx.x || {}).ud || "foot",
      c = part(d, "o", { cut: 1 });
    X.set = { TN: own(X) ? 0 : NEVER, cast: [part(d), part(d), part(d), c, c] };
    return { 5: X.at[0] };
  });
  ["illusion-glamor", "illusion-sleight-of-hand", "illusion-encore"].forEach(function (id) {
    CSROW[id] = { mir: 0, who: [undefined].concat(ZERO), prop: id === "illusion-encore" ? 0 : 1, m: side5 };
  });
  CSROW["illusion-sleight-of-hand"].m = cap(function (X, m) {
    if (X.cap < 0) return;
    m[5] = beside(X, X.cap);
    m[4] = X.nb(X.cap, 0, 4, function (z) { return land(z) && z !== m[5] && !X.has(z, true) && !X.has(z, false); });
  });
  /* a game against another player: at the capital of whoever looks on, when that is one of the two */
  ["illusion-parlour-game", "illusion-pick-a-card", "illusion-mind-reader"].forEach(function (id) {
    CSROW[id] = {
      mir: 0,
      m: function (X) {
        var x = X.fx.x || {},
          n = homeIdx(x.q !== X.k && acting === x.q ? x.q : X.k),
          o = {};
        if (x.v === undefined || n < 0) return null;
        X.foe = x.q;
        X.v = x.v;
        X.set = { NA: x.a, NB: x.b };
        o[5] = beside(X, n);
        if (o[5] === undefined || id === "illusion-pick-a-card") o[o[5] === undefined ? 5 : 0] = n;
        if (id === "illusion-pick-a-card") X.set.cast = [["cap1", n === homeIdx(X.k) ? "o" : "e", "c", { nr: 1 }]];
        return o;
      },
    };
  });
  CSROW["illusion-levitation"] = { mir: 0, m: function (X) { return { 5: q(X, "il_grp") }; } };
  CSSIGN["illusion-levitation"] = {
    s: 5,
    per: 1,
    big: 70,
    L: function (put) {
      units(function (u) { return u.ifly === G.turn && u.owner === acting ? u.owner : 0; }, put);
    },
  };
  CSROW["illusion-banish"] = {
    mir: 0,
    gone: 1,
    m: function (X) {
      var d = X.cs.d[0];
      if (!d) return null;
      var s = X.mine(d.o) ? "o" : "e",
        g = { sil: ["#b9a2e8", "#efe6ff"], nr: 1 };
      X.set = { cast: [0, 0, 0].map(function () { return ["foot", s, "m"]; }).concat([0, 0, 0].map(function () { return ["foot", s, "m", g]; })) };
      return { 28: d.at };
    },
    as: { 3: 0, 4: 1, 5: 2 },
  };
  CSSIGN["illusion-banish"] = {
    s: 28,
    low: 1,
    big: 70,
    L: function (put) {
      var on = {};
      (G.ilban || []).forEach(function (b) {
        if (on[b.at] || fogged(b.at)) return;
        on[b.at] = 1;
        put(b.at, b.k, b.k);
      });
    },
  };
  CSROW["illusion-misdirection"] = {
    mir: 0,
    who: { 2: 0, 3: 0, 4: 0, 5: 0 },
    as: { 2: 0, 3: 1 },
    must: { 0: 1, 1: 1 },
    /* the cardboard looks like the group it stands for */
    prop: { 4: 1, 5: 1 },
    m: function (X) {
      var me = G.units.filter(function (u) { return u.at === X.at[0] && X.mine(u.owner) && !u.dead && !u.cd && !isCastle(u) && !hidU(u); })[0],
        E = ["foot", "e", "m"],
        D = part(me ? seen(me) : "foot", "o", { cut: 1, nr: 1 });
      /* in the battle window it stands behind the enemy */
      var w = csArWant(X, { 28: X.at[0] });
      X.set = { MO: 1, MQ: w ? [28, 58, 4] : [28, 30, -22], MR: w ? [50, 4] : [24, -22], cast: [E, E, ["foot", "e", "m", { nr: 1 }], ["foot", "e", "m", { nr: 1 }], D, D] };
      return { 28: X.at[0] };
    },
  };
  CSROW["illusion-masquerade"] = solo(function (X) {
    var e = morphed(X);
    if (!e) return null;
    var K = masks(e.was, e.d);
    X.set = { cast: [part(e.was), part(K[0]), part(K[1]), part(e.d)] };
    return { 5: e.at };
  });
  CSROW["illusion-polymorph"] = solo(function (X) {
    var e = morphed(X);
    if (!e) return null;
    X.foe = e.o;
    X.set = { cast: [part(e.was, "e", { sil: ["#1c1226", "#1c1226"], nr: 1 }), part(e.was, "e"), part(e.d, "e")] };
    return { 28: e.at };
  });
  /* the strings are seen by the one who holds them and the one who hangs on them */
  function strings(mineToo) {
    return function (put) {
      units(function (u) {
        var o = u.ilo;
        return o && (o.k === u.owner) === mineToo && (o.k === acting || u.owner === acting) ? o.k : 0;
      }, put);
    };
  }
  CSSIGN["illusion-masquerade"] = { s: 5, per: 1, big: 70, L: strings(true) };
  CSSIGN["illusion-polymorph"] = { s: 28, per: 1, big: 70, L: strings(false) };
  CSROW["illusion-smoke-and-mirrors"] = solo(
    function (X) {
      var by = {},
        L,
        m,
        S = [5, 14, 15, 13, 26, 27, 16, 28],
        me = own(X);
      G.units.forEach(function (u) {
        if (u.dead || u.cd || isCastle(u) || u.def === "fort" || neut(u) || u.dice || u.on || hidU(u) || X.fog(u.at) || cells[u.at].dungeon) return;
        if (!by[u.at]) by[u.at] = u;
      });
      L = Object.keys(by).map(Number);
      if (!L.length) return null;
      if (X.cap >= 0) L.sort(X.far(X.cap));
      L = L.slice(0, mobOn() ? 5 : S.length);
      m = X.fit(S.slice(0, L.length), L);
      var A = [],
        B = [],
        R = [];
      Object.keys(m).forEach(function (s, i) {
        var u = by[m[s]],
          side = X.mine(u.owner) ? "o" : "e",
          /* what stood there before the card, what comes out of the smoke, and what it is for the one who played it */
          was = (u.owner !== acting && u.gl) || u.def,
          as = ilRandDef(u) || u.def;
        A.push([+s, [-2, 3, 0, 4][i % 4], [2, 0, 4][i % 3], was, as, side]);
        B.push(part(was, side), part(as, side));
        R.push(part(was, side, u.owner === acting && me ? { mask: as } : {}));
      });
      X.set = { SM: A, TN: me ? 0 : NEVER, cast: B.concat(R) };
      return m;
    },
    { land: 0 },
  );
  CSROW["illusion-hall-of-mirrors"] = solo(function (X) {
    var A = X.at.slice(0, 3),
      me = own(X),
      U = G.units.filter(function (u) { return !u.dead && !u.cd && !u.on && u.owner === X.k && !isCastle(u) && A.indexOf(u.at) >= 0 && !hidU(u) && (me ? !u.ph && u.ilfz === G.turn : u.at === A[1]); }),
      K = uniq2(U.map(seen)),
      /* the group starts in the last place of the list */
      P = A[2] === undefined ? [[13, 0, 2], [14, 0, 2]] : [[5, 0, 2], [13, -1, 2], [14, 3, 4]],
      n = P.length,
      m = {},
      C = [];
    if (A.length < 2 || !U.length) return null;
    var H2 = U.length > 1 ? [[-10, -2], [9, 4]] : [[0, 2]],
      D = H2.map(function (h, i) { return K[i % K.length]; });
    P.forEach(function (p, i) {
      m[p[0]] = A[n - 1 - i];
      D.forEach(function (d) { C.push(part(d)); });
      D.forEach(function (d) { C.push(part(d, "o", { cut: 1 })); });
    });
    X.set = {
      HC: P,
      H2: H2,
      RI: me ? n - 1 - A.indexOf(U[0].at) : -1,
      TN: me ? 0 : NEVER,
      cast: C,
    };
    if (n === 2) X.set.HW = [[1.55, 1.95, 0, 1], [1.98, 2.34, 0, 1], [2.37, 2.68, 0, 1], [2.7, 2.98, 0, 1], [3.0, 3.26, 0, 1]];
    return m;
  });
  function uniq2(L) {
    return L.filter(function (d, i) { return L.indexOf(d) === i; });
  }
})();
