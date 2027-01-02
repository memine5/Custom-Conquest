/* ===== New card effects: which real space plays which part (Request KJ) =====
   CSROW[card id] = function (X) or {m: function (X), ...}. It answers {number of a space on the sample map: real space}; null = the older picture.
   More than one place at once: X.parts / X.groups answer a list, the first ones play the scene (csParts), at the others the hit just lands.
   X (998-card-scenes.js): at = the spaces of the play, cap = capital of the player, k, fx.q = what was picked, cs = what the card changed
   (c captured, n new units, d destroyed, m moved, g gold), trig = a trap or a later part of the card, X.v = version, X.set = values of the scene
   that are different here, X.cover = the card lays smoke, X.dur = seconds.
   Other fields: mir 0 = never mirrored, land 0 = the ground isn't held back, a number = uncovered at that second, buoy, gr = picture of the ground,
   who {cast number: "e" / "o"} = an enemy's / an own stack plays it, as {cast number: other one} = looks like the one of that number, keep {cast number: 1} = drawn although no real stack plays it, who {cast number: 0} = never a real stack, order = drawn in the order of the cast,
   snd = second of the hit in the older sound. */
var CSROW = {},
  /* the small tools of this file for the rows in 998-card-scene-rows.js */
  CSRT = null;
(function () {
  var A = function (X) {
      return X.at[0];
    },
    one = function (n, more) {
      return function (X) {
        var m = {};
        m[n] = A(X);
        if (more) more(X, m);
        return m;
      };
    },
    cap = function (more) {
      return function (X) {
        var m = X.cap < 0 ? {} : { 0: X.cap };
        if (more) more(X, m);
        return m;
      };
    },
    land = function (n) {
      return !cells[n].sea && !cells[n].dungeon;
    },
    q = function (X, k) {
      return +(X.fx.q || {})[k];
    },
    /* the strongholds of the player, the nearest to an enemy first */
    holds = function (X) {
      var L = stCasCells(X.k).filter(function (n) {
          return !X.fog(n);
        }),
        E = cells
          .map(function (c, n) {
            return n;
          })
          .filter(function (n) {
            return isSeat(cells[n].owner) && !X.owned(n);
          }),
        d = {};
      L.forEach(function (n) {
        d[n] = Math.min.apply(
          null,
          E.map(function (e) {
            return Math.hypot(cells[e].p[0] - cells[n].p[0], cells[e].p[1] - cells[n].p[1]);
          }).concat(999),
        );
      });
      return L.sort(function (a, b) {
        return d[a] - d[b];
      });
    },
    castles = function (X) {
      var L = holds(X),
        C = L.filter(function (n) {
          return cells[n].cap || castleAt(n);
        });
      return C.length ? C : L;
    },
    /* spaces with own units, the biggest groups first */
    mine = function (X, ok) {
      var c = {};
      G.units.forEach(function (u) {
        if (u.dead || u.cd || isCastle(u) || u.owner !== X.k || X.fog(u.at) || hidU(u) || (ok && !ok(u))) return;
        c[u.at] = (c[u.at] || 0) + 1;
      });
      return Object.keys(c)
        .map(Number)
        .sort(function (a, b) {
          return c[b] - c[a];
        });
    },
    smoke = function (X, near) {
      return X.find(near === undefined ? Math.max(0, X.cap) : near, function (n) {
        return smkMine(X.k, n) && !X.fog(n);
      });
    },
    seas = function (X, near) {
      return X.find(near === undefined ? Math.max(0, X.cap) : near, function (n) {
        return cells[n].sea && X.owned(n) && !X.fog(n);
      });
    },
    uniq = function (L) {
      return L.filter(function (n, i) {
        return n !== undefined && cells[n] && L.indexOf(n) === i;
      });
    };
  /* a Trap card: version 0 when it is sprung, 1 when it is placed (only its owner sees that) */
  function trap(n, more) {
    return function (X) {
      var m = {};
      m[n] = A(X);
      X.v = X.trig ? 0 : 1;
      if (more) more(X, m);
      return m;
    };
  }
  CSRT = { A: A, one: one, cap: cap, land: land, q: q, holds: holds, castles: castles, mine: mine, uniq: uniq, trap: trap };
  /* ---------- Salt ---------- */
  CSROW["sleet-frozen-gaze"] = function (X) {
    return { 25: A(X), 26: X.by(A(X), 25, 26) };
  };
  CSROW["sleet-abyssal-aid"] = function (X) {
    var n = X.cs.n.length ? X.cs.n[0].at : A(X);
    return cells[n] && cells[n].sea ? { 111: n } : null;
  };
  CSROW["sleet-deep-ones-landing"] = function (X) {
    var R = uniq(X.cs.n.map(function (u) { return u.at; }));
    return X.groups([1, 5, 4, 12], R, function (Y, m) {
      m[111] = Y.nb(m[1], 1, 111, Y.owned) || Y.nb(m[5], 5, 111, Y.owned);
      m[110] = m[4] !== undefined ? Y.nb(m[4], 4, 110, Y.owned) : undefined;
      if (m[110] === m[111]) delete m[110];
    });
  };
  CSROW["sleet-tsunami"] = function (X) {
    return X.groups([66, 65, 53], X.hit, function (Y, m) {
      m[137] = Y.nb(m[66], 66, 137, Y.owned) || Y.nb(m[65], 65, 137, Y.owned);
    });
  };
  CSROW["sleet-tentacle-snare"] = trap(40, function (X, m) {
    m[39] = X.to;
  });
  CSROW["sleet-whispering-blizzard"] = function (X) {
    return X.fit([39, 53, 66], X.region(A(X)));
  };
  CSROW["sleet-iceberg"] = trap(88);
  CSROW["sleet-gift-of-the-deep"] = cap(function (X, m) {
    X.fit([111, 110, 93, 112, 92], seas(X).slice(0, 10), m);
  });
  CSROW["sleet-trawl"] = cap(function (X, m) {
    m[111] = X.nb(X.cap, 0, 111);
    if (m[111] === undefined) m[111] = X.find(X.cap, function (n) { return cells[n].sea; })[0];
  });
  CSROW["sleet-spreading-madness"] = one(25);
  CSROW["sleet-siren-song"] = function (X) {
    var L = X.cs.m.filter(function (u) { return !X.mine(u.o); }),
      sea = q(X, "sl_sgs"),
      a = L.length ? L[0].from : A(X),
      z = L.length ? L[0].at : undefined;
    return { 24: a, 23: z, 96: cells[sea] && sea !== z ? sea : undefined };
  };
  CSROW["sleet-delirium"] = {
    who: { 4: 0, 5: 0, 6: 0, 7: 0 },
    as: { 4: 0, 5: 1, 6: 2, 7: 3 },
    m: one(28, function (X) {
      var C = csCard("sleet-delirium").cast;
      X.set = { cast: C.slice(0, 4).concat(C.slice(0, 4).map(function (a) { return [a[0], a[1], a[2], { gray: 1 }]; })) };
    }),
  };
  CSROW["sleet-drowned-dominion"] = {
    buoy: 1,
    m: function (X) {
      return X.groups([111, 110, 93, 112, 92], X.cs.c);
    },
  };
  CSROW["sleet-sea-monster"] = trap(1, function (X, m) {
    m[111] = X.nb(m[1], 1, 111);
  });
  CSROW["sleet-abyssal-ascension"] = cap(function (X, m) {
    X.fit([1, 4, 5, 6, 12], cells[X.cap].nb.filter(land), m);
  });
  /* ---------- Stone ---------- */
  CSROW["stone-master-builder"] = cap();
  /* a Wall stands on the real borders of its space: its three towers are the ends and the middle of them */
  CSROW["stone-build-wall"] = {
    mir: 0,
    m: function (X) {
      var n = A(X),
        w = slWallAt(X.k, n),
        P = w ? wallLine(n, w) : null;
      if (!P) return null;
      X.set = { SW: P, PL: [P[0], mid(P[0], P[1]), P[1], mid(P[1], P[2]), P[2]] };
      return { 26: n };
    },
  };
  function mid(a, b) {
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  }
  function wallLine(n, ns) {
    var E = [];
    (ns || []).forEach(function (b) {
      slEdge(n, b).forEach(function (e) {
        E.push(e);
      });
    });
    if (!E.length) return null;
    var P = [];
    E.forEach(function (e) {
      P.push([+e[0][0], +e[0][1]], [+e[1][0], +e[1][1]]);
    });
    if (
      P.some(function (p) {
        return isNaN(p[0]) || isNaN(p[1]);
      })
    )
      return null;
    /* around the space, starting behind the biggest gap */
    var c = cells[n].p,
      g = function (p) {
        return Math.atan2(p[1] - c[1], p[0] - c[0]);
      };
    P.sort(function (a, b) {
      return g(a) - g(b);
    });
    var bi = 0,
      bg = -1;
    P.forEach(function (p, i) {
      var z = i ? g(p) - g(P[i - 1]) : g(p) + 6.2832 - g(P[P.length - 1]);
      if (z > bg) {
        bg = z;
        bi = i;
      }
    });
    P = P.slice(bi).concat(P.slice(0, bi));
    return [P[0], P[P.length >> 1], P[P.length - 1]];
  }
  CSROW["stone-build-fort"] = one(14);
  CSROW["stone-build-road"] = function (X) {
    var P = stRoadPath(X.k, A(X)),
      m = {};
    if (!P || P.length < 2) return null;
    if (P[0] !== X.cap) P = P.slice().reverse();
    X.set = {
      W: P.map(function (n, i) {
        m[900 + i] = n;
        return 900 + i;
      }),
    };
    return m;
  };
  CSROW["stone-build-pontoon"] = function (X) {
    var n = A(X),
      L = cells[n].nb.filter(land),
      a = L.filter(X.owned)[0],
      z;
    if (a === undefined) a = L[0];
    if (a === undefined) return null;
    z = L.filter(function (w) {
      return w !== a;
    }).sort(function (x, y) {
      return X.far(a)(y, x);
    })[0];
    return { 0: a, 111: n, 1: z };
  };
  CSROW["stone-build-shield"] = {
    mir: 0,
    up: 26,
    m: function (X) {
      var n = A(X);
var m = { 14: n },
        d = slDomes().filter(function (x) { return x.o === X.k && x.c === n; })[0];
      X.set = {
        DC: [14].concat(
          (d ? d.cells : []).filter(function (z) { return z !== n && !X.fog(z); }).map(function (z, i) {
            m[900 + i] = z;
            return 900 + i;
          }),
        ),
      };
      return m;
    },
  };
  CSROW["stone-demolish"] = function (X) {
    var n = A(X),
      m = { 26: n };
    if (X.hit.length) X.fit([39, 25], X.hit.filter(function (h) { return h !== n; }), m);
    return m;
  };
  CSROW["stone-trench-line"] = function (X) {
    return X.parts(holds(X), one14);
  };
  function one14(n) {
    return { 14: n };
  }
  CSROW["stone-garrison"] = function (X) {
    var L = holds(X).filter(function (n) {
      return G.units.some(function (u) {
        return u.def === "fort" && u.at === n && !u.dead;
      });
    });
    return X.parts(L.length ? L : holds(X), one14);
  };
  CSROW["stone-annexation"] = function (X) {
    return X.groups([39, 25, 40, 27], X.cs.c, function (Y, m) {
      m[26] = Y.nb(m[39], 39, 26, function (n) {
        return stCasCells(X.k).indexOf(n) >= 0;
      });
    });
  };
  CSROW["stone-reinforced-walls"] = function (X) {
    var C = castles(X),
      F = holds(X).filter(function (n) {
        return C.indexOf(n) < 0;
      });
    return X.parts(C, function (n, Y) {
      return { 13: n, 14: F.sort(Y.far(n))[0] };
    });
  };
  CSROW["stone-muster"] = {
    who: { 0: 0, 1: 0, 2: 0 },
    as: { 0: 4, 1: 6, 2: 5 },
    m: function (X) {
      return X.fit([5, 13, 15, 6], uniq(X.cs.m.map(function (u) { return u.from; })), { 14: A(X) });
    },
  };
  /* secret until it stops a card: then where that card was aimed */
  CSROW["stone-unyielding"] = function (X) {
    var L = X.at.filter(function (n) { return X.has(n, 1); });
    return X.parts(L.length ? L : mine(X), function (n) {
      return { 26: n };
    });
  };
  CSROW["stone-dig-in"] = function (X) {
    return X.parts(mine(X), function (n) {
      return { 6: n };
    });
  };
  CSROW["stone-watchtowers"] = function (X) {
    var L = holds(X);
    if (!L.length) return null;
    var E = X.find(L[0], function (n) {
      return !X.fog(n) && X.has(n, false);
    }).slice(0, 3);
    return X.fit([25, 40, 39], E, { 26: L[0] });
  };
  CSROW["stone-toll-gates"] = cap(function (X, m) {
    m[5] = X.nb(X.cap, 0, 5, land);
  });
  CSROW["stone-boiling-oil"] = function (X) {
    var L = uniq(
        G.units
          .filter(function (u) {
            return !u.dead && !X.mine(u.owner) && /^(siege|juggernaut)$/.test(u.def) && !X.fog(u.at) && !hidU(u);
          })
          .map(function (u) {
            return u.at;
          }),
      ),
      H = holds(X);
    if (!L.length) return H.length ? { 26: H[0] } : null;
    return X.parts(L, function (n, Y) {
      return { 39: n, 26: Y.nb(n, 39, 26, land) };
    });
  };
  CSROW["stone-high-ground"] = {
    gr: 1,
    m: function (X) {
      var H = stCasCells(X.k),
        L = mine(X).filter(function (n) {
          return !cells[n].sea && !cells[n].cap && !castleAt(n) && (H.indexOf(n) >= 0 || cells[n].nb.some(function (w) { return H.indexOf(w) >= 0; }));
        });
      return L.length ? { 14: L[0] } : null;
    },
  };
  CSROW["stone-quarry"] = cap(function (X, m) {
    m[4] = X.nb(X.cap, 0, 4, land);
  });
  CSROW["stone-razorwire"] = function (X) {
    var C = castles(X),
      H = stCasCells(X.k);
    return X.parts(C, function (n, Y) {
      return { 14: n, 15: Y.nb(n, 14, 15, function (w) { return land(w) && H.indexOf(w) >= 0; }) };
    });
  };
  CSROW["stone-stonemasons"] = {
    mir: 0,
    m: function (X) {
      var a = q(X, "st_mv"),
        z = q(X, "st_to"),
        w = cells[z] && slWallAt(X.k, z),
        P = w ? wallLine(z, w) : null;
      if (!cells[z]) return null;
      if (!cells[a]) a = cells[z].nb.filter(land)[0];
      if (!P) P = [[cells[z].p[0] - 18, cells[z].p[1] + 10], cells[z].p, [cells[z].p[0] + 20, cells[z].p[1] + 8]];
      var d = [cells[a].p[0] - cells[z].p[0], cells[a].p[1] - cells[z].p[1]],
        I = P[0][0] < P[2][0] ? [0, 2] : [2, 0];
      X.set = {
        Z: [P[I[0]], P[I[1]]],
        A: I.map(function (i) {
          return [P[i][0] + d[0], P[i][1] + d[1]];
        }),
      };
      return { 26: a, 15: z };
    },
  };
  CSROW["stone-entrench"] = one(26);
  /* ---------- Smoke ---------- */
  CSROW["smoke-shroud-of-night"] = function (X) {
    X.cover = 1;
    return X.fit([14, 0, 1, 4, 5, 6, 12, 13, 15, 26], X.region(A(X)));
  };
  CSROW["smoke-shadow-walk"] = function (X) {
    return X.parts(mine(X, function (u) { return smkMine(X.k, u.at); }), one14);
  };
  CSROW["smoke-night-wind"] = function (X) {
    var L = mine(X, function (u) { return kw(u, "flying"); });
    return L.length ? X.fit([5, 14], L.slice(0, 2)) : null;
  };
  /* one shadow for every real group, in its shape */
  var SHADE = { 3: 0, 4: 1, 5: 2 };
  CSROW["smoke-vanish"] = {
    as: SHADE,
    m: function (X) {
      X.v = X.mine(acting) ? 0 : 1;
      return { 14: A(X) };
    },
  };
  CSROW["smoke-backstab"] = function (X) {
    if (!X.trig) return null;
    var n = A(X),
      u = G.units.filter(function (u) {
        return u.at === n && u.owner === X.k && u.mv && u.mv.r && u.mv.r.length > 1;
      })[0];
    return { 39: n, 26: u ? u.mv.r[u.mv.r.length - 2] : X.by(n, 39, 26) };
  };
  CSROW["smoke-assassinate"] = function (X) {
    return X.trig ? { 39: A(X) } : null;
  };
  CSROW["smoke-choking-smoke"] = cap(function (X, m) {
    X.cover = 1;
    m[5] = X.nb(X.cap, 0, 5, land);
  });
  CSROW["smoke-shadow-step"] = {
    as: SHADE,
    m: function (X) {
      if (!X.trig) return { 14: A(X) };
      X.v = 1;
      return { 14: A(X), 5: X.to };
    },
  };
  CSROW["smoke-smoke-bomb"] = function (X) {
    X.cover = 1;
    if (X.trig) {
      X.v = 1;
      return X.fit([15, 14, 25, 27, 38, 39], cells[A(X)].nb.filter(function (n) { return smkHid(n) || !fogged(n); }), { 26: A(X) });
    }
    return { 26: A(X), 15: X.by(A(X), 26, 15) };
  };
  CSROW["smoke-watching-eyes"] = trap(26);
  CSROW["smoke-jumpscare"] = { as: { 5: 0, 6: 1, 7: 2, 8: 3, 9: 4 }, m: one(14) };
  CSROW["smoke-smoke-trail"] = function (X) {
    var c = G.fx && G.fx.capt,
      L = ((c && c.t === G.turn && c.by[X.k]) || X.at).filter(function (n) {
        return smkMine(X.k, n);
      });
    X.cover = 1;
    return X.groups([39, 40, 27], L);
  };
  CSROW["smoke-creeping-shadow"] = function (X) {
    X.cover = 1;
    return {
      39: A(X),
      26: X.nb(A(X), 39, 26, function (n) {
        return smkMine(X.k, n);
      }),
    };
  };
  CSROW["smoke-cloak-of-shadows"] = CSROW["smoke-shadow-walk"];
  CSROW["smoke-shadow-leap"] = function (X) {
    return { 4: q(X, "gat"), 15: q(X, "sm_dst") };
  };
  CSROW["smoke-thieves-cut"] = cap(function (X, m) {
    X.fit([5, 4, 6, 13, 14], smoke(X).slice(0, 5), m);
  });
  CSROW["smoke-twin-shadows"] = cap();
  /* ---------- Spark ---------- */
  CSROW["spark-ignite"] = function (X) {
    return { 14: A(X), 15: X.by(A(X), 14, 15) };
  };
  CSROW["spark-hurl-torch"] = function (X) {
    return { 39: A(X), 26: X.by(A(X), 39, 26) };
  };
  CSROW["spark-wildfire"] = function (X) {
    return X.fit([5, 6, 13, 15, 26], cells[A(X)].nb.filter(land), { 14: A(X) });
  };
  /* the corners of a region, for a fire that rolls over it */
  function box(L) {
    var x = L.map(function (n) { return cells[n].p[0]; }),
      y = L.map(function (n) { return cells[n].p[1]; });
    return [Math.min.apply(null, x) - 26, Math.max.apply(null, x) + 26, Math.min.apply(null, y) - 24, Math.max.apply(null, y) + 24];
  }
  CSROW["spark-scorched-earth"] = {
    mir: 0,
    m: function (X) {
      var L = X.region(A(X)).filter(land),
        m = {};
      X.set = { BX: box(L) };
      return X.fit([28, 17, 27, 29, 30, 31, 40, 41, 43], L, m);
    },
  };
  CSROW["spark-wall-of-fire"] = function (X) {
    var a = q(X, "sp_w1"),
      z = q(X, "sp_w2");
    if (!cells[a] || !cells[z]) return null;
    return { 39: a, 27: z };
  };
  CSROW["spark-fireball"] = function (X) {
    return X.fit([40, 26, 38], cells[A(X)].nb.filter(function (n) { return X.has(n, false) || X.hit.indexOf(n) >= 0; }), { 39: A(X) });
  };
  CSROW["spark-firestorm"] = function (X) {
    return X.fit([28, 27, 17, 40, 29, 41], X.region(A(X)).filter(land));
  };
  CSROW["spark-ember-trap"] = trap(26);
  CSROW["spark-rising-heat"] = function (X) {
    var L = mine(X, function (u) { return kw(u, "storm surge"); });
    return L.length ? { 14: L[0] } : null;
  };
  CSROW["spark-kindle"] = cap(function (X, m) {
    X.fit([5, 13, 14, 15, 26], X.find(X.cap, function (n) { return spBurns(n, X.k) && !X.fog(n); }).slice(0, 5), m);
  });
  CSROW["spark-blaze-of-glory"] = function (X) {
    if (!X.trig) return { 14: A(X) };
    X.v = 1;
    return X.fit([40, 38, 26, 27], cells[A(X)].nb.filter(function (n) { return !cells[n].dungeon; }), { 39: A(X) });
  };
  CSROW["spark-volcanic-fumes"] = function (X) {
    X.v = X.trig ? 0 : 1;
    if (X.trig)
      return {
        39: A(X),
        26: X.nb(A(X), 39, 26, function (n) {
          return spBurns(n);
        }),
      };
    return { 39: A(X), 40: cells[q(X, "sp_t2")] ? q(X, "sp_t2") : undefined };
  };
  CSROW["spark-smouldering-ruins"] = function (X) {
    var c = G.fx && G.fx.capt,
      L = ((c && c.t === G.turn && c.by[X.k]) || []).filter(function (n) {
        return spBurns(n, X.k);
      });
    return X.groups([39, 40], L);
  };
  CSROW["spark-backflash"] = function (X) {
    var F = X.find(X.hit[0] === undefined ? 0 : X.hit[0], function (n) {
      return spBurns(n) && !X.fog(n) && cells[n].nb.some(function (w) { return X.hit.indexOf(w) >= 0; });
    });
    return X.parts(F, function (n, Y) {
      return Y.fit([39, 25, 40], cells[n].nb.filter(function (w) { return X.hit.indexOf(w) >= 0; }), { 26: n });
    });
  };
  CSROW["spark-napalm"] = one(39);
  /* ---------- Nature ---------- */
  CSROW["nature-scavenge"] = cap();
  CSROW["nature-forage"] = cap();
  CSROW["nature-summon-storm"] = one(40);
  CSROW["nature-root-bridge"] = function (X) {
    var a = q(X, "sp_rb1"),
      z = q(X, "sp_rb2"),
      L = cells[a] && cells[z] ? rbChain(a, z) : [],
      m = { 0: a, 1: z };
    if (!L.length) return null;
    X.set = {
      W: [0]
        .concat(
          L.map(function (n, i) {
            m[900 + i] = n;
            return 900 + i;
          }),
        )
        .concat(1),
    };
    return m;
  };
  CSROW["nature-strangling-vines"] = function (X) {
    return X.groups([15, 13], X.hit);
  };
  CSROW["nature-hunted"] = trap(26);
  CSROW["nature-sinkhole"] = trap(26);
  CSROW["nature-brambles"] = trap(26);
  CSROW["nature-ambush"] = trap(26);
  CSROW["nature-bountiful-harvest"] = cap(function (X, m) {
    var L = [];
    regs.forEach(function (g, r) {
      if (g.cells.length && holder(r) === X.k)
        L.push(
          g.cells.filter(land).sort(X.far(X.cap))[0],
        );
    });
    X.fit([14, 16, 25, 27], uniq(L).filter(function (n) { return n !== X.cap && !X.fog(n); }).slice(0, 4), m);
    X.set = {
      BT: [14, 25, 16, 27]
        .filter(function (n) { return m[n] !== undefined && !(X.dup && X.dup[n]); })
        .map(function (n, i) { return [n, i * 0.07]; }),
    };
  });
  CSROW["nature-locust-swarm"] = { mir: 0, m: function (X) {
    var o = q(X, "pl"),
      L = null,
      h = homeIdx(o);
    regs.forEach(function (g, r) {
      if (!g.cells.length || holder(r) !== o || g.cells.every(X.fog)) return;
      if (!L || (g.cells.indexOf(h) < 0 && g.bonus > L.bonus)) L = g;
    });
    if (!L) return null;
    var R = L.cells.filter(land),
      b = box(R);
    X.set = { RX: [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2, Math.max(1, (b[1] - b[0]) / 125)], BN: null };
    return X.fit([38, 24, 23, 25], R);
  } };
  CSROW["nature-whirlpool"] = function (X) {
    return X.groups([95, 96], mine(X, function (u) { return hasKw(def(u.def), "seaborne"); }));
  };
  CSROW["nature-verdant-growth"] = cap(function (X, m) {
    X.fit([6, 14, 5, 4, 1, 12, 13, 15, 26], X.find(X.cap, function (n) {
      return n !== X.cap && land(n) && cells[n].owner === X.k && cells[n].reg === cells[X.cap].reg;
    }), m);
  });
})();
/* is this space ignited (by this player)? */
function spBurns(n, k) {
  return ((G.fx && G.fx.ign) || []).some(function (e) {
    return e.at === n && G.turn <= e.u && (!k || e.o === k);
  });
}
