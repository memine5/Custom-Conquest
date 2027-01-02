/* ===== New card effects, part 2: who plays what in Beast, Chord, Eclipse, Arcana, Oath, Pact and Blood, and their signs that stay (Request KK) =====
   Rows as in 998-card-scene-map.js, signs as in 998-card-signs.js. */
(function () {
  var A = CSRT.A,
    one = CSRT.one,
    cap = CSRT.cap,
    land = CSRT.land,
    q = CSRT.q,
    mine = CSRT.mine,
    uniq = CSRT.uniq,
    units = CSSL.units,
    /* spaces of the new units of the player (or of anybody) */
    news = function (X, all) {
      return uniq(
        X.cs.n
          .filter(function (u) {
            return all || X.mine(u.o);
          })
          .map(function (u) {
            return u.at;
          }),
      );
    },
    dungeon = function (X, from, ok) {
      return X.find(from, function (n) {
        return cells[n].dungeon && !X.fog(n) && (!ok || ok(n));
      })[0];
    };
  /* ---------- Beast ---------- */
  CSROW["beast-pack-instinct"] = {
    m: cap(function (X, m) {
      var L = X.cap < 0 ? [] : X.find(X.cap, function (n) { return cells[n].dungeon && !X.fog(n); }).slice(0, 3),
        D = [];
      L.forEach(function (n, i) {
        m[i ? 899 + i : 8] = n;
        D.push(i ? 899 + i : 8);
      });
      X.set = { DG: D };
    }),
  };
  CSROW["beast-call-of-the-wild"] = one(26);
  CSROW["beast-prowl"] = {
    who: { 4: "e", 5: "e" },
    m: function (X) {
      return X.groups([39, 40], news(X, 1), function (Y, m) {
        Y.set = { N: Y.dup ? 1 : 2 };
      });
    },
  };
  CSROW["beast-trapper-s-cache"] = cap();
  CSROW["beast-tame-the-brood"] = one(26);
  CSROW["beast-monster-hunter-s-creed"] = function (X) {
    return X.groups([13, 14, 26, 15], mine(X, function (u) { return !u.ag && u.def !== "guardian"; }));
  };
  CSROW["beast-unleash-the-pack"] = {
    mir: 0,
    m: function (X) {
      var D = X.at.filter(function (n) { return !X.fog(n); }),
        N = news(X),
        I = [52, 54, 8],
        O = [38, 53, 17],
        m = {},
        U = csCard("beast-unleash-the-pack").UD;
      if (!D.length) return null;
      X.rest = D.slice(3);
      D = D.slice(0, 3).sort(function (a, b) {
        return cells[a].p[0] - cells[b].p[0];
      });
      D.forEach(function (n, i) {
        m[I[i]] = n;
        m[O[i]] = N.filter(function (w) { return cells[n].nb.indexOf(w) >= 0; })[0];
        if (m[O[i]] === undefined) m[O[i]] = X.nb(n, I[i], O[i], land);
      });
      X.set = { UD: U.slice(0, D.length) };
      return m;
    },
  };
  CSROW["beast-beastbreaker"] = {
    who: { 0: "e", 1: "e" },
    m: function (X) {
      var n = q(X, "bt_dna");
      return { 54: n, 53: X.by(n, 54, 53) };
    },
  };
  /* the way of the nearest own group to a dungeon */
  function trail(X, from) {
    var best = null;
    (from || mine(X)).filter(land).slice(0, 8).forEach(function (a) {
      var par = {},
        Q = [a],
        i,
        w,
        P;
      par[a] = -1;
      for (i = 0; i < Q.length; i++) {
        w = Q[i];
        if (cells[w].dungeon) {
          for (P = []; w >= 0; w = par[w]) P.unshift(w);
          if (!best || P.length < best.length) best = P;
          return;
        }
        cells[w].nb.forEach(function (n) {
          if (par[n] !== undefined || cells[n].sea || X.fog(n)) return;
          par[n] = w;
          Q.push(n);
        });
      }
    });
    return best && best.length > 1 ? best : null;
  }
  CSROW["beast-scent-trail"] = function (X) {
    var P = trail(X),
      m = {};
    if (!P) return null;
    m[26] = P[0];
    m[54] = P[P.length - 1];
    X.set = {
      SP: P.slice(1, -1).map(function (n, i) {
        m[900 + i] = n;
        return 900 + i;
      }),
    };
    return m;
  };
  CSROW["beast-hidden-nest"] = {
    who: { 0: "e", 2: 0, 3: "e", 5: 0 },
    as: { 1: 0, 2: 0, 4: 3, 5: 3 },
    m: function (X) {
      return { 54: q(X, "bt_dn") };
    },
  };
  CSROW["beast-trophy-pelts"] = cap(function (X, m) {
    var L = uniq(bsAllies(X.k).map(function (u) { return u.at; })).filter(function (n) { return !X.fog(n); });
    L.sort(X.far(X.cap)).slice(0, 3).forEach(function (n, i) {
      m[[1, 6, 5][i]] = n;
    });
    X.set = { N: Math.min(3, L.length), NUM: "+" + (X.cs.g[X.k] || 0) + "g" };
  });
  CSROW["beast-tribal-drums"] = function (X) {
    X.set = { N: Math.max(1, Math.min(3, X.cs.n.filter(function (u) { return X.mine(u.o); }).length)) };
    return { 26: A(X) };
  };
  CSROW["beast-command"] = {
    m: function (X) {
      var g = q(X, "bt_gr"),
        o = { go: 0, hunt: 1, dun: 2, def: 3, scat: 4 }[(X.fx.q || {}).bt_od] || 0,
        t = q(X, "bt_tg"),
        n = [39, 40, 54, 39][o],
        m = { 53: g };
      X.v = o;
      if (o === 4)
        X.fit(
          [40, 39, 41],
          X.find(g, function (w) {
            return land(w) && w !== g && X.has(w, false);
          }).slice(0, 3),
          m,
        );
      else if (t !== g) m[n] = t;
      X.set = {
        GO: 1,
        TS: Object.keys(m)
          .map(Number)
          .filter(function (z) {
            return z !== 53 && !(X.dup && X.dup[z]);
          }),
      };
      if (!X.set.TS.length) X.set.TS = [53];
      return m;
    },
  };
  CSSIGN["beast-monster-hunter-s-creed"] = {
    per: 1,
    s: 13,
    L: function (put) {
      units(function (u) {
        return !u.ag && u.def !== "guardian" && G.fx && G.fx.hero && G.fx.hero[u.owner] === G.turn ? u.owner : 0;
      }, put);
    },
  };
  /* the trail lies at the nearest dungeon as long as the scent lasts */
  CSSIGN["beast-scent-trail"] = {
    s: 54,
    low: 1,
    L: function (put) {
      var T = (G.fx && G.fx.scent) || [];
      seatKs().forEach(function (k) {
        if (!(T[k] >= G.turn)) return;
        var P = trail(csX({ t: "s", cid: "beast-scent-trail", k: k, at: [], q: {}, x: {} }));
        if (P) put(P[P.length - 1], k, k);
      });
    },
  };
  CSSIGN["beast-tame-the-brood"] = {
    per: 1,
    s: 26,
    L: function (put) {
      units(function (u) {
        return u.ag && u.gx && u.gx.length ? u.owner : 0;
      }, put);
    },
    ok: function (n, t) {
      return t.d === "guardian";
    },
  };
  /* ---------- Chord: x.sg = played with a Song, x.c = chords in it ---------- */
  var song = function (X) {
      return (X.v = (X.fx.x || {}).sg ? 1 : 0);
    },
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
    /* the ones that are really there, not two parts in one space */
    real = function (Y, m, L) {
      return L.filter(function (n) {
        return m[n] !== undefined && !(Y.dup && Y.dup[n]);
      });
    };
  CSROW["chord-take-the-stage"] = cap();
  CSROW["chord-tuning-fork"] = cap();
  CSROW["chord-war-drums"] = function (X) {
    var m = X.fit([39, 40, 27], X.cs.c, {}),
      N;
    if (m[39] === undefined) return null;
    m[26] = X.by(m[39], 39, 26);
    N = real(X, m, [39, 40, 27]);
    X.v = N.length > 1 ? 1 : 0;
    X.set = { N: N, after: N };
    return m;
  };
  CSROW["chord-scout-s-ballad"] = function (X) {
    song(X);
    return { 40: A(X) };
  };
  CSROW["chord-march"] = function (X) {
    var to = [39, 16, 24],
      ahead = function (Y, m, a, i) {
        m[to[i]] = Y.nb(m[a], a, to[i], land) || Y.nb(m[a], a, to[i]);
      };
    if (!song(X)) {
      var m = { 26: q(X, "gat") };
      ahead(X, m, 26, 0);
      return m;
    }
    return X.groups([26, 15, 12], mine(X), function (Y, m) {
      var L = real(Y, m, [26, 15, 12]);
      Y.set = { GN: L.length };
      L.forEach(function (a) {
        ahead(Y, m, a, [26, 15, 12].indexOf(a));
      });
    });
  };
  CSROW["chord-key-change"] = function (X) {
    var a = q(X, "gat"),
      z = q(X, "ch_kc");
    X.v = cells[a] && cells[a].nb.indexOf(z) >= 0 ? 0 : 1;
    return X.v ? { 26: a, 28: z } : { 26: a, 27: z };
  };
  CSROW["chord-crescendo"] = function (X) {
    song(X);
    return { 40: A(X), 26: X.by(A(X), 40, 26) };
  };
  function bard(S) {
    return function (X) {
      if (!song(X)) return { 26: q(X, "gat") };
      return X.groups(S, mine(X));
    };
  }
  CSROW["chord-bardic-inspiration"] = bard([26, 14, 13, 15, 39]);
  CSROW["chord-harmony"] = bard([26, 14, 15, 13, 39]);
  CSROW["chord-dissonance"] = function (X) {
    if (!song(X)) return { 40: q(X, "ch_en") };
    return X.groups([40, 28, 39], foes(X, Math.max(0, X.cap)), function (Y, m) {
      Y.set = { N: real(Y, m, [40, 28, 39]) };
    });
  };
  CSROW["chord-busker-s-purse"] = cap(function (X) {
    X.set = { NUM: gold(X) };
  });
  CSROW["chord-verse"] = cap(function (X) {
    X.set = { N: Math.min(3, (X.fx.x || {}).c || 0) };
  });
  CSROW["chord-call-to-arms"] = {
    m: cap(function (X, m) {
      song(X);
      m[5] = X.nb(X.cap, 0, 5, land);
    }),
  };
  CSROW["chord-tune"] = cap(song);
  CSSIGN["chord-scout-s-ballad"] = { s: 40, L: CSSL.status("Stunned") };
  CSSIGN["chord-dissonance"] = {
    s: 40,
    L: function (put) {
      ((G.fx && G.fx.chm) || []).forEach(function (e) {
        if (e.t !== G.turn || !e.foe || e.ar) return;
        units(function (u) {
          return foe(e.k, u.owner) && (e.at < 0 || u.at === e.at) ? e.k : 0;
        }, put);
      });
    },
  };
  /* ---------- Eclipse: x.n = Night, x.l = level ---------- */
  var night = function (X) {
      return (X.v = (X.fx.x || {}).n ? 1 : 0);
    },
    capN = function (more) {
      return cap(function (X, m) {
        night(X);
        if (more) more(X, m);
      });
    };
  CSROW["eclipse-twilight-pact"] = cap();
  CSROW["eclipse-turning-sky"] = function (X) {
    night(X);
    return X.cap < 0 ? null : { 13: X.cap };
  };
  CSROW["eclipse-watchfire"] = function (X) {
    if (night(X)) return { 0: X.cap };
    var near = function (n) {
        return X.owned(n) || cells[n].nb.some(X.owned);
      },
      T = (G.traps || [])
        .filter(function (t) {
          return !t.hid && !X.mine(t.o) && near(t.at) && !X.fog(t.at);
        })
        .map(function (t) {
          return t.at;
        }),
      E = foes(X, Math.max(0, X.cap)).filter(near),
      a = X.find(E[0] !== undefined ? E[0] : T[0] !== undefined ? T[0] : Math.max(0, X.cap), function (n) {
        return X.owned(n) && land(n) && !X.fog(n);
      })[0],
      m = { 26: a };
    if (a === undefined) return null;
    E = E.concat(T).filter(function (n) {
      return Math.hypot(cells[n].p[0] - cells[a].p[0], cells[n].p[1] - cells[a].p[1]) < 150;
    });
    X.fit([40, 27], E.filter(function (n) { return X.has(n, false); }).slice(0, 6), m);
    if (T.length && E.indexOf(T[0]) >= 0) m[39] = T[0];
    else X.set = { TR: 0 };
    return m;
  };
  CSROW["eclipse-harvest-moon"] = capN();
  CSROW["eclipse-rally-at-dusk"] = function (X) {
    if (night(X)) return { 26: X.cs.n.length ? X.cs.n[0].at : A(X) };
    X.who = { 0: 0 };
    return { 0: X.cap, 5: X.nb(X.cap, 0, 5, land) };
  };
  CSROW["eclipse-tithe-of-light"] = capN(function (X, m) {
    if (X.v) X.fit([14, 15, 13], cells[X.cap].nb.filter(land), m);
    X.set = { NUM: gold(X), N: Math.min(4, Math.round((X.cs.g[X.k] || 0) / 5)) };
  });
  CSROW["eclipse-tide-of-time"] = capN();
  CSROW["eclipse-fickle-fate"] = function (X) {
    night(X);
    return { 40: A(X) };
  };
  CSROW["eclipse-solar-flare"] = function (X) {
    var n = q(X, "ch_en"),
      m = { 40: n };
    X.set = { NUM: String((X.fx.x || {}).l || 1) };
    if (night(X)) {
      X.fit([28, 39], X.hit.filter(function (w) { return w !== n; }), m);
      X.set.NB = real(X, m, [28, 39]);
    } else m[26] = X.by(n, 40, 26);
    return m;
  };
  CSROW["eclipse-stand-at-first-light"] = function (X) {
    night(X);
    return { 40: A(X) };
  };
  CSROW["eclipse-long-shadow"] = function (X) {
    var a = q(X, "gat"),
      m,
      e;
    if (night(X)) {
      m = { 14: a, 0: X.cap };
      if (a !== X.cap) m[5] = step(X, a, X.cap);
      if (m[5] === X.cap) delete m[5];
      return m;
    }
    e = foes(X, a)[0];
    m = { 26: a, 40: e === undefined ? X.nb(a, 26, 40) : step(X, a, e) };
    if (e !== undefined && e !== m[40] && X.far(a)(e, m[40]) < 70) m[28] = e;
    else X.set = { E: 0 };
    return m;
  };
  CSSIGN["eclipse-watchfire"] = {
    s: 0,
    L: function (put) {
      var e = (G.fx && G.fx.ecnb) || {};
      seatKs().forEach(function (k) {
        var n = homeIdx(k);
        if (e[k] === G.turn && n >= 0 && !fogged(n)) put(n, k, k, 1);
      });
    },
  };
  CSSIGN["eclipse-rally-at-dusk"] = {
    s: 26,
    L: function (put) {
      units(function (u) {
        var e = getSt(u, "Frozen");
        return e && e.ec ? u.owner : 0;
      }, function (n, k, o) {
        put(n, k, o, 1);
      });
    },
  };
  CSSIGN["eclipse-fickle-fate"] = {
    s: 40,
    L: function (put) {
      (G.battles || []).forEach(function (b) {
        if (b.done || !b.fav || fogged(b.at)) return;
        Object.keys(b.fav).forEach(function (k) {
          if (b.fav[k] && ecOn(+k)) put(b.at, +k, +k, b.efav && b.efav[k] ? 1 : 0);
        });
      });
    },
  };
  CSSIGN["eclipse-stand-at-first-light"] = {
    s: 40,
    L: function (put) {
      ["First strike", "Tough"].forEach(function (n, v) {
        units(function (u) {
          var e = getSt(u, "Granted: " + n);
          return e && e.ec ? u.owner : 0;
        }, function (a, k, o) {
          put(a, k, o, v);
        });
      });
    },
  };
  /* ---------- Oath: x.f = Faith spent, x.p = what one pick of a card does ---------- */
  CSROW["oath-sworn-oath"] = cap();
  CSROW["oath-penance"] = {
    m: cap(function (X) {
      var n = oaSt(X.k).pen || 0;
      X.set = { NUM: n ? "+" + n : "" };
    }),
  };
  CSROW["oath-lay-on-hands"] = function (X) {
    X.d = { 0: (X.fx.x || {}).d };
    return { 40: A(X) };
  };
  CSROW["oath-smite"] = function (X) {
    var p = (X.fx.x || {}).p || 1;
    X.d = { 0: (X.fx.x || {}).d };
    X.v = p > 3 ? 2 : p > 1 ? 1 : 0;
    X.set = { SN: [1, 1, 1], NUM: String(p), T: 2.5 };
    return { 40: A(X) };
  };
  CSROW["oath-revivify"] = {
    fresh: { 0: 1 },
    who: { 1: "o", 2: "o" },
    m: function (X) {
      X.d = { 0: (X.fx.x || {}).d };
      return { 40: A(X) };
    },
  };
  CSROW["oath-booming-blade"] = function (X) {
    var n = Math.min(5, 1 + ((X.fx.x || {}).f || 0));
    X.v = n > 3 ? 2 : n > 1 ? 1 : 0;
    X.set = { SN: [n, n, n], T: 1.9 + 0.4 * n };
    return { 40: q(X, "ch_en") };
  };
  CSROW["oath-blade-ward"] = function (X) {
    X.v = (X.fx.x || {}).f ? 1 : 0;
    X.set = { T: 2, hit: 0.8 };
    return { 40: q(X, "gat") };
  };
  CSROW["oath-consecrate"] = function (X) {
    var n = A(X);
    return {
      40: n,
      28: X.nb(n, 40, 28, function (w) {
        return X.has(w, false);
      }),
    };
  };
  CSROW["oath-blessing-of-might"] = function (X) {
    X.v = (X.fx.x || {}).f ? 1 : 0;
    return { 40: A(X) };
  };
  CSROW["oath-sanctuary"] = one(40);
  CSROW["oath-shield-of-faith"] = one(40);
  CSROW["oath-remove-curse"] = one(40);
  CSROW["oath-martyr-s-stand"] = {
    who: { 7: 0 },
    m: function (X) {
      X.v = X.trig ? 0 : 3;
      return { 40: A(X) };
    },
  };
  CSROW["oath-divine-intervention"] = function (X) {
    var x = (X.fx.x || {}).m;
    X.v = x === "hit" ? 0 : x === "bless" ? 2 : 1;
    if (X.v === 2) return X.cap < 0 ? null : { 0: X.cap };
    if (!X.v) return { 40: +(X.fx.q || {}).oa_en };
    /* one sky over all of them, every unit comes down in its own space */
    return X.groups([40, 26, 28, 27, 41, 53], uniq(news(X).concat(X.at)), function (Y, m) {
      var L = [];
      [40, 26, 28, 27, 41, 53].forEach(function (s) {
        if (Y.dup && Y.dup[s]) return void delete m[s];
        X.cs.n.forEach(function (e) {
          if (e.at === m[s] && X.mine(e.o)) L.push(s);
        });
      });
      Y.set = { AT: L.slice(0, 8), N: Math.min(8, L.length) };
    });
  };
  CSROW["oath-pilgrimage"] = function (X) {
    var a = q(X, "gat"),
      m = { 26: a },
      z = X.find(a, function (n) {
        return n !== a && !X.fog(n) && (cells[n].dungeon || (X.owned(n) && (cells[n].cap || castleAt(n))));
      })[0];
    if (z === undefined) z = X.nb(a, 26, 40, land);
    if (cells[a].nb.indexOf(z) >= 0) {
      m[54] = z;
      return m;
    }
    m[40] = step(X, a, z);
    if (m[40] !== undefined) m[54] = cells[m[40]].nb.indexOf(z) >= 0 ? z : step(X, m[40], z);
    if (m[54] === a) delete m[54];
    return m;
  };
  CSROW["oath-radiant-aura"] = function (X) {
    var u = unitById(q(X, "fuid")),
      n = u ? u.at : A(X),
      m = { 40: n };
    X.d = u && { 0: u.def };
    X.fit([26, 28, 39, 27, 53, 41], cells[n].nb.filter(function (w) { return !cells[w].dungeon; }), m);
    X.set = { GL: real(X, m, [40, 26, 28, 39, 27, 53, 41]) };
    return m;
  };
  /* what a card noted for a group this turn */
  function noted(key, ok, ver) {
    return function (put) {
      ((G.fx && G.fx[key]) || []).forEach(function (e) {
        if (e.t !== G.turn || (ok && !ok(e))) return;
        units(function (u) {
          return u.at === e.at && u.owner === e.k ? e.k : 0;
        }, function (n, k, o) {
          put(n, k, o, ver ? ver(e) : 0);
        });
      });
    };
  }
  CSSIGN["oath-blade-ward"] = { s: 40, L: noted("oaw", function (e) { return e.n > 0; }, function (e) { return Math.min(3, e.n); }) };
  CSSIGN["oath-sanctuary"] = { s: 40, big: 1, L: noted("osn") };
  CSSIGN["oath-shield-of-faith"] = { s: 40, L: noted("osf") };
  CSSIGN["oath-blessing-of-might"] = { s: 40, L: noted("oam", function (e) { return e.bat && e.all; }, function () { return 1; }) };
  CSSIGN["oath-martyr-s-stand"] = { s: 40, L: noted("oams", function (e) { return !e.done && ctl(e.k); }, function () { return 3; }) };
  CSSIGN["oath-consecrate"] = {
    s: 40,
    low: 1,
    L: function (put) {
      ((G.fx && G.fx.oam) || []).forEach(function (e) {
        if (!(e.once && (e.bt === undefined || e.bt === G.turn)) && !(e.foe && e.t === G.turn)) return;
        if (cells[e.at] && !fogged(e.at)) put(e.at, e.k, e.k);
      });
    },
  };
  function wears(id) {
    return function (n, t) {
      return (G.foA || []).some(function (a) {
        var u = a.c === id && unitById(a.u);
        return u && !u.dead && u.at === n && u.owner === t.o && u.def === t.d;
      });
    };
  }
  CSSIGN["oath-radiant-aura"] = {
    s: 40,
    low: 1,
    per: 1,
    ok: wears("oath-radiant-aura"),
    L: function (put) {
      units(function (u) {
        return (G.foA || []).some(function (a) { return a.c === "oath-radiant-aura" && a.u === u.id; }) ? u.owner : 0;
      }, put);
    },
  };
  /* ---------- Arcana ---------- */
  CSROW["arcana-arcane-pact"] = cap();
  CSROW["arcana-silence"] = function (X) {
    var n = homeIdx(q(X, "pl"));
    return n < 0 ? null : { 74: n };
  };
  CSROW["arcana-time-stop"] = {
    who: { 7: 0, 8: 0, 9: 0, 10: 0 },
    as: { 7: 3, 8: 4, 9: 5, 10: 6 },
    m: function (X) {
      var E = foes(X, X.cap),
        O = mine(X).filter(land),
        m = {},
        best = 1e9;
      if (!O.length) O = [X.cap];
      O.forEach(function (a) {
        E.slice(0, 12).forEach(function (e) {
          var d = Math.hypot(cells[a].p[0] - cells[e].p[0], cells[a].p[1] - cells[e].p[1]);
          if (d < best) {
            best = d;
            m = { 26: a, 28: e };
          }
        });
      });
      if (m[26] === undefined) return { 26: O[0] };
      m[39] = E.filter(function (n) { return n !== m[28] && X.far(m[28])(n, m[28]) < 90; }).sort(X.far(m[28]))[0];
      if (m[39] === undefined) delete m[39];
      return m;
    },
  };
  CSROW["arcana-wall-of-fire"] = function (X) {
    var a = q(X, "sp_w1"),
      z = q(X, "sp_w2");
    return cells[a] && cells[z] ? { 39: a, 27: z } : null;
  };
  CSROW["arcana-arcane-gate"] = function (X) {
    var a = q(X, "s_w1"),
      z = q(X, "s_w2");
    if (!cells[a] || !cells[z]) return null;
    return X.has(z, true) && !X.has(a, true) ? { 12: z, 15: a } : { 12: a, 15: z };
  };
  CSROW["arcana-misty-step"] = function (X) {
    return { 28: q(X, "s_grp"), 26: q(X, "s_to") };
  };
  CSROW["arcana-blessing"] = function (X) {
    return { 40: q(X, "gat") };
  };
  CSROW["arcana-ray-of-sickness"] = function (X) {
    var n = q(X, "ch_en");
    return { 40: n, 26: X.by(n, 40, 26) };
  };
  CSROW["arcana-magic-missile"] = function (X) {
    return { 26: q(X, "s_wz"), 40: q(X, "s_lt") };
  };
  CSROW["arcana-siphon-mana"] = function (X) {
    var x = X.fx.x || {},
      L = uniq(x.l || []).filter(function (n) { return !X.fog(n); }).sort(X.far(Math.max(0, X.cap))),
      N,
      m;
    if (!L.length) {
      X.set = { SI: [], NUM: "+" + (x.g || 0) };
      return X.cap < 0 ? null : { 26: X.cap };
    }
    N = L.filter(function (n) { return X.far(L[0])(n, L[0]) < 130; }).slice(0, 3);
    m = X.fit([28, 39, 40], N, {});
    X.rest = L.filter(function (n) { return N.indexOf(n) < 0; });
    X.set = { SI: real(X, m, [28, 39, 40]), NUM: "+" + x.g };
    return m;
  };
  CSROW["arcana-soul-harvest"] = function (X) {
    var x = X.fx.x || {},
      L = uniq(x.l || []).filter(function (n) { return !X.fog(n); }),
      m = {};
    if (!L.length) {
      X.set = { SP: [], NUM: "+" + x.g };
      return X.cap < 0 ? null : { 27: X.cap };
    }
    m[40] = L[L.length - 1];
    var z = L.filter(function (n) { return n !== m[40] && X.far(m[40])(n, m[40]) < 100; })[0];
    if (z !== undefined) m[28] = z;
    X.set = { SP: z === undefined ? [40] : [40, 28], NUM: "+" + x.g };
    return m;
  };
  CSROW["arcana-shield"] = {
    mir: 0,
    up: 26,
    m: function (X) {
      var n = A(X),
        m = { 13: n },
        d = slDomes().filter(function (x) { return x.o === X.k && x.c === n; })[0],
        L = (d ? d.cells : []).filter(function (z) { return z !== n && !X.fog(z); }),
        U = [5, 14];
      L.sort(function (a, b) { return X.has(b, true) - X.has(a, true); });
      X.set = {
        cells: [13].concat(
          L.map(function (z, i) {
            var s = i < 2 && X.has(z, true) ? U[i] : 900 + i;
            m[s] = z;
            return s;
          }),
        ),
      };
      return m;
    },
  };
  CSROW["arcana-conjure-army"] = {
    m: cap(function (X, m) {
      m[14] = X.nb(X.cap, 0, 5, land);
      if (m[14] === undefined) {
        m[14] = X.cap;
        delete m[0];
      }
    }),
  };
  CSROW["arcana-alchemy"] = cap();
  CSROW["arcana-conjure-treasure"] = cap();
  CSROW["arcana-dispel"] = function (X) {
    var x = X.fx.x || {},
      n = q(X, "anyat"),
      m = { 40: n },
      r = x.r || "";
    X.set = {
      HAD: (/ignite|wall/.test(r) ? "i" : "") + (/smoke/.test(r) ? "s" : "") + (/Shield/.test(r) ? "d" : ""),
      cells: [40].concat(
        (x.d || []).filter(function (z) { return z !== n && !X.fog(z); }).map(function (z, i) {
          m[900 + i] = z;
          return 900 + i;
        }),
      ),
    };
    return m;
  };
  CSROW["arcana-disintegrate"] = function (X) {
    var n = q(X, "s_hit");
    X.v = Math.max(1, Math.min(4, (X.fx.x || {}).h || 1)) - 1;
    return { 40: n, 26: X.by(n, 40, 26) };
  };
  CSROW["arcana-meteor-shower"] = function (X) {
    var x = X.fx.x || {},
      n = q(X, "s_hit"),
      m = { 40: n },
      L = (x.spl || []).filter(function (z) { return !X.fog(z); });
    X.v = Math.max(1, Math.min(4, x.h || 1)) - 1;
    if (L.length) X.fit([28, 39], L, m);
    X.set = { SP: real(X, m, [40, 28, 39]) };
    return m;
  };
  CSROW["arcana-counterspell"] = one(40);
  CSROW["arcana-gravity-well"] = function (X) {
    var m = { 40: q(X, "s_bh") };
    return X.fit([28, 27, 26, 39], (X.fx.x || {}).src || X.at, m);
  };
  CSROW["arcana-truesight"] = {
    must: { 2: 1, 3: 1, 4: 1 },
    as: { 5: 2, 6: 3, 7: 4 },
    m: function (X) {
      var me = ctl(X.k),
        /* what the eye finds is only for the one who cast it */
        L = me ? uniq(G.units.filter(function (u) { return !u.dead && !X.mine(u.owner) && !neut(u) && (u.hid || autoHid(u)) && !hidU(u) && !X.fog(u.at); }).map(function (u) { return u.at; })) : [],
        O = mine(X),
        n,
        m,
        tr;
      if (!O.length) O = [X.cap];
      tr = me ? (G.traps || []).filter(function (t) { return t.hid && !X.mine(t.o) && !X.fog(t.at) && shownTo(t, acting); }).map(function (t) { return t.at; }) : [];
      n = L.length ? O.sort(X.far(L[0]))[0] : tr.length ? O.sort(X.far(tr[0]))[0] : O[0];
      m = { 26: n };
      L = L.filter(function (z) { return X.far(n)(z, n) < 130; });
      if (L[0] !== undefined) m[40] = L[0];
      if (L[1] !== undefined) m[28] = L[1];
      tr = tr.filter(function (z) { return X.far(n)(z, n) < 130 && L.indexOf(z) < 0; })[0];
      if (tr !== undefined) m[39] = tr;
      X.set = { TR: tr === undefined ? 0 : 1 };
      return m;
    },
  };
  function chmSign(want) {
    return function (put) {
      ((G.fx && G.fx.chm) || []).forEach(function (e) {
        if (e.t !== G.turn || !e.ar || !e.foe !== !want) return;
        units(function (u) {
          return u.at === e.at && (e.foe ? foe(e.k, u.owner) : u.owner === e.k) ? e.k : 0;
        }, put);
      });
    };
  }
  CSSIGN["arcana-blessing"] = { s: 40, L: chmSign(0) };
  CSSIGN["arcana-ray-of-sickness"] = { s: 40, L: chmSign(1) };
  CSSIGN["arcana-silence"] = {
    s: 74,
    big: 1,
    L: function (put) {
      ((G.fx && G.fx.arsil) || []).forEach(function (t, k) {
        var n = homeIdx(k);
        if (t === G.turn && n >= 0 && !fogged(n)) put(n, k, k);
      });
    },
  };
  /* ---------- Pact ---------- */
  CSROW["pact-seal-the-bargain"] = cap();
  CSROW["pact-eldritch-blast"] = function (X) {
    var h = (X.fx.x || {}).h || 1;
    X.v = h >= 6 ? 2 : h >= 3 ? 1 : 0;
    return { 40: A(X) };
  };
  CSROW["pact-echoing-bolt"] = function (X) {
    if (X.to !== undefined) return { 40: A(X), 28: X.to };
    X.set = { E: 0, T: 2.5 };
    return X.cap < 0 ? null : { 40: X.cap };
  };
  CSROW["pact-hex"] = one(40);
  CSROW["pact-honeyed-terms"] = cap(function (X) {
    X.v = (X.fx.q || {}).pa_mode === "draw" ? 1 : 0;
  });
  CSROW["pact-wicked-reflection"] = { as: { 3: 6, 4: 7, 5: 8 }, m: one(40) };
  CSROW["pact-gift-unbidden"] = cap();
  CSROW["pact-three-wishes"] = cap();
  CSROW["pact-fairy-toll"] = cap();
  CSROW["pact-unseelie-muster"] = cap(function (X) {
    var u = (X.fx.x || {}).u || 5;
    X.v = u >= 30 ? 2 : u >= 15 ? 1 : 0;
    X.set = { NUM: "+" + u };
  });
  CSROW["pact-bottled-moonlight"] = cap();
  CSROW["pact-fey-surge"] = function (X) {
    X.set = { NUM: "+" + ((X.fx.x || {}).v || 1) };
    return { 40: q(X, "gat") };
  };
  CSROW["pact-second-dance"] = cap();
  CSROW["pact-unweave"] = one(40);
  CSROW["pact-fae-gold"] = cap(function (X) {
    X.set = { NUM: "+" + (X.cs.g[X.k] || 0) + "g" };
  });
  CSROW["pact-whispering-glass"] = function (X) {
    var n = homeIdx(q(X, "pa_pl"));
    X.v = (X.fx.x || {}).d ? 1 : 0;
    return n < 0 ? null : { 74: n };
  };
  CSSIGN["pact-hex"] = { s: 40, L: CSSL.status("Hexed") };
  CSSIGN["pact-fey-surge"] = {
    s: 40,
    big: 1,
    L: function (put) {
      ((G.fx && G.fx.pae) || []).forEach(function (e) {
        if (!e.c || e.t !== G.turn) return;
        units(function (u) {
          return u.at === e.at && u.owner === e.k ? e.k : 0;
        }, put);
      });
    },
  };
  /* the gift with the thorn stands by the capital until its Bane has come */
  CSSIGN["pact-gift-unbidden"] = {
    s: 0,
    big: 1,
    L: function (put) {
      seatKs().forEach(function (k) {
        var s = G.fx && G.fx.pa && G.fx.pa[k],
          n = homeIdx(k);
        if (s && s.owed && s.owed.length && n >= 0 && !fogged(n)) put(n, k, k);
      });
    },
  };
  /* ---------- Blood ---------- */
  /* any kind of unit in a part that was drawn for another one; k = a second look (dark blood) */
  function part(d, k) {
    var e = def(d);
    return [d, "o", e && e.elite ? "e" : FIGMED[d] ? "m" : "s", k || {}];
  }
  /* every kind of unit in a list of card facts once */
  function kinds(L) {
    return L.map(function (e) {
      return e.d;
    }).filter(function (d, i, a) {
      return a.indexOf(d) === i;
    });
  }
  /* the units that were given, one entry each */
  function given(X, n) {
    return X.cs.d.filter(function (e) {
      return X.mine(e.o) && (n === undefined || e.at === n);
    });
  }
  /* n units that are given, each drawn twice: itself and the red shape it turns into */
  function pairs(n) {
    var o = {},
      i;
    for (i = 0; i < 2 * n; i++) o[i] = i >> 1;
    return o;
  }
  function fed(num) {
    return function (X) {
      var n = q(X, "at"),
        g = given(X)[0];
      if (n === undefined || isNaN(n)) n = g ? g.at : A(X);
      if (n === undefined || X.fog(n)) return null;
      if (X.cap < 0 || X.fog(X.cap)) return null;
      X.set = { HM: n === X.cap ? 1 : 0, cast: csCard(X.fx.cid).cast.slice(0, 1).concat([part(g ? g.d : "foot", { clip: 1 })]) };
      if (num) X.set.NUM = "+" + (X.cs.g[X.k] || 0) + "g";
      return n === X.cap ? { 0: n } : { 0: X.cap, 40: n };
    };
  }
  var FED = { 1: 0 };
  CSROW["blood-offering"] = { gave: FED, m: fed() };
  CSROW["blood-blood-money"] = { gave: FED, m: fed(1) };
  CSROW["blood-blood-gate"] = {
    gave: { 0: 0, 1: 0 },
    m: function (X) {
      return { 40: q(X, "at"), 14: q(X, "to") };
    },
  };
  CSROW["blood-sacrificial-pact"] = {
    gave: pairs(10),
    m: function (X) {
      var n = Math.max(1, Math.min(10, Math.floor(+(X.fx.q || {}).n || given(X).length || 1)));
      X.v = n > 7 ? 2 : n > 3 ? 1 : 0;
      X.set = { NN: n };
      return { 40: A(X) };
    },
  };
  CSROW["blood-boiling-blood"] = { gave: { 0: 0, 1: 0 }, m: one(40) };
  CSROW["blood-blinding-blood"] = { gave: { 1: 0, 2: 0 }, m: one(40) };
  CSROW["blood-dissolve"] = {
    gave: { 0: 0, 1: 0 },
    m: function (X) {
      var g = given(X)[0],
        N = X.cs.n.length || 1,
        C = csCard("blood-dissolve").cast;
      if (!g || X.fog(g.at)) return null;
      N = Math.max(N, def(g.d).cost || 1);
      X.set = { N: Math.min(10, N), NUM: "+" + N, cast: [part(g.d), part(g.d, C[1][3])].concat(C.slice(2)) };
      return { 40: g.at };
    },
  };
  CSROW["blood-transmutation"] = {
    gave: pairs(11),
    as: { 22: 24, 23: 24, 25: 27, 26: 27, 28: 30, 29: 30 },
    m: function (X) {
      var C = csCard("blood-transmutation").cast.slice(),
        K = kinds(X.cs.n).slice(0, 3),
        P = K.length === 1 ? [1] : K.length === 2 ? [0, 2] : [0, 1, 2];
      if (!K.length) return null;
      X.d = {};
      K.forEach(function (d, j) {
        var i = 22 + 3 * P[j];
        [0, 1, 2].forEach(function (z) { C[i + z] = part(d, C[i + z][3]); });
        X.d[i + 2] = d;
      });
      X.set = { N: Math.max(1, Math.min(11, given(X).length)), KD: P, cast: C };
      return { 40: q(X, "at") };
    },
  };
  CSROW["blood-fresh-meat"] = { as: { 1: 2, 3: 4, 5: 6, 7: 8, 9: 10 }, m: cap() };
  CSROW["blood-create-abomination"] = {
    gave: [0, 1, 2, 3, 4, 5],
    m: function (X) {
      var L = given(X, q(X, "at")),
        K = kinds(L),
        C = csCard("blood-create-abomination").cast.slice(),
        P = [],
        i;
      if (!L.length) return null;
      /* every kind once, then more of them */
      for (i = 0; i < 60 && P.length < Math.min(6, L.length); i++) {
        var d = K[i % K.length];
        if (P.filter(function (x) { return x === d; }).length < L.filter(function (e) { return e.d === d; }).length) P.push(d);
      }
      P.forEach(function (d, i) { C[i] = part(d); });
      X.give = P.map(function (d, i) {
        return L.filter(function (e) { return e.d === d; })[P.slice(0, i).filter(function (x) { return x === d; }).length];
      });
      X.set = { N: P.length, cast: C };
      return { 40: q(X, "at") };
    },
  };
  CSROW["blood-monstrous-transmutation"] = {
    gave: { 0: 0, 1: 0 },
    m: function (X) {
      X.d = { 2: "monster" };
      return { 40: q(X, "at") };
    },
  };
  CSROW["blood-draconic-transmutation"] = {
    gave: { 0: 0 },
    m: function (X) {
      X.d = { 1: "dragon" };
      return { 40: q(X, "at") };
    },
  };
  /* the ritual stays while the battle round or the borrowed shape lasts */
  function mods(cid) {
    return function (put) {
      (G.battles || []).forEach(function (b) {
        if (b.done || fogged(b.at)) return;
        (b.mods || []).some(function (e) {
          if (e.c === cid) put(b.at, e.k, e.o);
          return e.c === cid;
        });
      });
    };
  }
  function shape(d) {
    return function (put) {
      units(function (u) {
        return u.rv && u.def === d && !noSeat(u.owner) ? u.owner : 0;
      }, put);
    };
  }
  CSSIGN["blood-boiling-blood"] = { s: 40, low: 1, big: 1, L: mods("blood-boiling-blood") };
  CSSIGN["blood-blinding-blood"] = { s: 40, low: 1, big: 1, L: mods("blood-blinding-blood") };
  CSSIGN["blood-monstrous-transmutation"] = { s: 40, low: 1, big: 1, L: shape("monster") };
  CSSIGN["blood-draconic-transmutation"] = { s: 40, low: 1, big: 1, L: shape("dragon") };
})();
