/* ===== Corruption, step 2: the god's spells =====
   CRSPELL = the 18 spells: n name, ic icon, c mana, m the steps it can be cast in, d what it does, omen (announced a turn ahead, land = the
   step it lands in), dmg (hurts or takes units), open() = may it be cast at all, list(L) = its valid targets (each {key, at: [spaces],
   ks: [seats it hits], s: how good it is in mana}), run(t) = the effect, answers with a line for the log. These rules hold for every god;
   what the game's own god chooses and the limits only it has are in 998-cr-spell-ai.
   State in G.cr: mana (comes in at Draw, manT), cast {t, n, ids}, run {m: step, p: the spell that was announced and lands next}, held (the
   phase change that waits for the spells), sp (the Omen that is shown: {id, t, ids: its group, at, k}), fed, bf/gd/root (Black Fog, Grasping
   Dark, Deep Root), fT/goT (steps done). On units: gft (Dark Gift), cmd (Command), crm (moved by the Dark Road), pst (Possession, turn).
   A step casts its spells one after another: announced (card), 0.45 s later the effect, then the next. The host's timer (CRT) drives it, and
   a phase change waits (crStay). A page without animations does it all at once. Nothing is lost when the timer dies: commit starts it again. */
var CRSTEP = ["draw", "go", "fight", "conq", "recruit"],
  CRSTEPN = { draw: "Start of Draw", go: "Move, Plan step", fight: "Combat, Plan step", conq: "Conquest", recruit: "Recruit" },
  CRFEDMAX = 15,
  CRT = 0,
  CRDRV = false,
  CRLOOK = null;
/* ---- shared looks ---- */
function crWorth(u) {
  var d = def(u.def);
  return !d ? 0.5 : d.elite ? 15 : Math.max(0.5, Math.min(8, (+d.cost || 1) / 2));
}
function crWorths(us) {
  return us.reduce(function (a, u) {
    return a + crWorth(u);
  }, 0);
}
/* land counts by region; sea and spaces without one: the corrupted sea within 2 steps */
function crArea(n) {
  var r = cells[n].reg;
  return (cells[n].sea || !(r >= 0)
    ? crNear(n, 2).filter(function (w) {
        return cells[w].sea;
      })
    : regs[r].cells
  ).filter(crCor);
}
/* the game's look at the map for one choice: player groups the god sees and its own minions, by space */
function crLook() {
  if (CRLOOK) return CRLOOK;
  var L = (CRLOOK = { seen: crSeen(), grp: [], mins: {} });
  Object.keys(L.seen).forEach(function (n) {
    var by = {};
    crMen(L.seen[n]).forEach(function (u) {
      (by[u.owner] = by[u.owner] || []).push(u);
    });
    Object.keys(by).forEach(function (k) {
      L.grp.push({ n: +n, k: +k, us: by[k], w: crWorths(by[k]), cor: crCor(+n) });
    });
  });
  G.units.forEach(function (u) {
    if (u.dead || u.cd || u.owner !== 9 || !(crIs(u) || u.crg) || u.def === "cr-heart" || u.def === "cr-god") return;
    (L.mins[u.at] = L.mins[u.at] || []).push(u);
  });
  L.men = crDist(
    L.grp.map(function (g) {
      return g.n;
    }),
  );
  L.caps = crDist(crCaps());
  return L;
}
/* one target for each region that holds something: f(cells) = its value */
function crRegions(L, from, f) {
  var had = {},
    out = [];
  from.forEach(function (n) {
    var r = cells[n].sea || !(cells[n].reg >= 0) ? "s" + n : "r" + cells[n].reg;
    if (had[r]) return;
    had[r] = 1;
    var a = crArea(n);
    if (!a.length) return;
    var s = f(a);
    if (s > 0) out.push({ key: r, at: a, c: n, s: s, ks: crSeats(L, a) });
  });
  return out;
}
function crSeats(L, a) {
  var k = {};
  L.grp.forEach(function (g) {
    if (a.indexOf(g.n) >= 0) k[g.k] = 1;
  });
  return Object.keys(k).map(Number);
}
function crInArea(L, a) {
  return L.grp.filter(function (g) {
    return g.cor && a.indexOf(g.n) >= 0;
  });
}
function crCorGroups(L) {
  return L.grp.filter(function (g) {
    return g.cor;
  });
}
/* the god's groups that may move: not in a fight, no Wyrm among them (it stays with its Heart) */
function crPacks(L) {
  return Object.keys(L.mins)
    .map(function (n) {
      var us = L.mins[n].filter(crCan);
      return { n: +n, us: us, w: crWorths(us) };
    })
    .filter(function (p) {
      return (
        p.us.length &&
        !crHeld(p.n) &&
        !p.us.some(function (u) {
          return u.def === "cr-wyrm";
        })
      );
    });
}
function crOfAt(id, n) {
  return G.units.filter(function (u) {
    return u.def === id && u.at === n && u.owner === 9 && !u.dead;
  });
}
function crCount1(id) {
  return function (us) {
    return us.filter(function (u) {
      return u.def === id;
    }).length;
  };
}
/* all units of the team on these spaces, hidden ones too */
function crOn1(at) {
  return G.units.filter(function (u) {
    return at.indexOf(u.at) >= 0 && crTeam(u) && !crBld(u);
  });
}
/* hits on one player's units on a space, lowest level first like any other hit */
function crSpellHit(kind, n, k, amt, us) {
  var alive = us.length;
  trapHit({ t: kind, o: 9 }, n, k, amt, 0, false, us.map(function (u) { return u.id; }));
  us.forEach(function (u) {
    if (u.dead) alive--;
  });
  return us.length - alive;
}
function crRotTimes(a) {
  return crLives("rot") ? a * 2 : crBroke("rot") ? Math.floor(a / 2) : a;
}
function crLostTxt(n) {
  return n ? n + (n === 1 ? " unit falls." : " units fall.") : "Nobody falls.";
}
function crCapNear(n) {
  return [n].concat(cells[n].nb).some(function (w) {
    return cells[w].cap && !isOff(cells[w].cap);
  });
}
/* ---- Black Fog, Grasping Dark, Deep Root ---- */
function crFogNow() {
  var b = G && G.cr && G.cr.bf;
  return b && b.t === G.turn ? b.at : null;
}
function crRooted(n) {
  var r = G.cr.root;
  return !!(r && r[n] >= G.turn);
}
/* ---- the spells ---- */
var CRSPELL = {
  creep: {
    n: "Creeping Roots",
    ic: "🌿",
    c: 2,
    m: ["conq"],
    d: "Corrupts 3 spaces next to corruption.",
    list: function (L) {
      var o = crEdge(L);
      return o.length ? [{ key: "x", at: o.slice(0, 3), ks: [], s: Math.min(3, o.length) * (crCount() < crManaMax() ? 1.15 : 0.55) }] : [];
    },
    run: function (t) {
      var got = t.at.filter(function (n) {
        return crTaint(n, true);
      });
      crSpreadPlan();
      return got.length + (got.length === 1 ? " space is" : " spaces are") + " corrupted.";
    },
  },
  fog: {
    n: "Black Fog",
    ic: "🌫️",
    c: 3,
    m: ["draw"],
    d: "Hides the minions on the corruption of one region this turn, until a unit of your team is on or next to their space.",
    open: function () {
      return !crLives("veils");
    },
    list: function (L) {
      return crRegions(L, Object.keys(L.mins).map(Number).filter(crCor), function (a) {
        var w = 0;
        a.forEach(function (n) {
          if (L.mins[n] && L.men[n] <= 5) w += crWorths(L.mins[n]);
        });
        return Math.min(4.6, w * 0.2);
      });
    },
    run: function (t) {
      G.cr.bf = { t: G.turn, at: t.at };
      return "What stands there can’t be seen this turn.";
    },
  },
  root: {
    n: "Deep Root",
    ic: "🌳",
    c: 4,
    m: ["conq"],
    d: "One corrupted space and the corrupted spaces next to it can’t be cleaned for 3 turns.",
    list: function (L) {
      var by = {};
      crCorGroups(L).forEach(function (g) {
        if (L.mins[g.n] || crRooted(g.n)) return;
        by[g.n] = G.cr.hold[g.n] ? 2.7 : 1;
      });
      return Object.keys(by).map(function (n) {
        var a = [+n].concat(cells[n].nb.filter(crCor));
        return {
          key: n,
          at: a,
          ks: crSeats(L, a),
          s: a.reduce(function (s, w) {
            return s + (by[w] || 0.15);
          }, 0),
        };
      });
    },
    run: function (t) {
      var r = (G.cr.root = G.cr.root || {});
      t.at.forEach(function (n) {
        r[n] = G.turn + 2;
        delete G.cr.hold[n];
      });
      return t.at.length + (t.at.length === 1 ? " space" : " spaces") + " can’t be cleaned until turn " + (G.turn + 3) + ".";
    },
  },
  road: {
    n: "Dark Road",
    ic: "🌀",
    c: 4,
    m: ["go"],
    d: "One group of minions moves to any corrupted space.",
    list: function (L) {
      var to = Object.keys(G.cr.cor)
        .map(Number)
        .filter(function (n) {
          return !cells[n].dungeon && L.caps[n] !== undefined;
        })
        .sort(function (a, b) {
          return L.caps[a] - L.caps[b];
        })
        .slice(0, 6);
      return crPacks(L)
        .filter(function (p) {
          return p.w >= 4;
        })
        .map(function (p) {
          var b = null;
          to.forEach(function (n) {
            if (n === p.n) return;
            var win = botPow(p.us) - botPow(crMen(L.seen[n])),
              s = (((L.caps[p.n] === undefined ? 12 : L.caps[p.n]) - L.caps[n]) / 2) * Math.min(2.2, p.w / 6) + (L.seen[n] ? (win > 0 ? 1.5 : -4) : 0);
            if (!b || s > b.s) b = { key: p.n + ">" + n, from: p.n, at: [n], ks: crSeats(L, [n]), s: Math.min(9, s), us: p.us };
          });
          return b;
        })
        .filter(Boolean);
    },
    run: function (t) {
      var us = crPack(t);
      if (!us.length) return "The group is gone.";
      crJump(us, t.at[0]);
      us.forEach(function (u) {
        u.crm = G.turn;
      });
      return us.length + (us.length === 1 ? " minion comes" : " minions come") + " out of the ground there.";
    },
  },
  tide: {
    n: "Black Tide",
    ic: "🌑",
    c: 8,
    m: ["draw"],
    omen: 1,
    land: "conq",
    d: "Corruption spreads to every space next to it.",
    list: function () {
      var a = crTideAt();
      return a.length ? [{ key: "x", at: a, ks: [], s: Math.min(17, a.length * 0.55) }] : [];
    },
    run: function () {
      var got = crTideAt().filter(function (n) {
        return crTaint(n, true);
      });
      crSpreadPlan();
      return got.length + (got.length === 1 ? " space is" : " spaces are") + " corrupted.";
    },
  },
  knit: {
    n: "Knit Flesh",
    ic: "🧵",
    c: 1,
    m: ["go", "recruit"],
    d: "Fuses 5 Shades on one space into a Lurker or a Watcher, or 10 into a Dread Hulk. It appears on any corrupted space.",
    list: function (L) {
      var out = [],
        cnt = crCount1("cr-shade"),
        to = Object.keys(G.cr.cor)
          .map(Number)
          .filter(function (n) {
            return !cells[n].dungeon && !crHeldSeen(n) && L.caps[n] !== undefined;
          })
          .sort(function (a, b) {
            return L.caps[a] - L.caps[b];
          })[0];
      if (to === undefined) return out;
      Object.keys(L.mins).forEach(function (n) {
        var c = cnt(L.mins[n]);
        if (c < 5 || crHeld(+n)) return;
        var far = L.men[n] === undefined ? 9 : L.men[n],
          big = c >= 10;
        out.push({ key: n + (big ? "h" : "l"), from: +n, at: [to], ks: [], d: big ? "cr-hulk" : Math.random() < 0.6 ? "cr-lurker" : "cr-watcher", s: far > 3 ? (big ? 3.4 : 2.1) : 0.4 });
      });
      return out;
    },
    run: function (t) {
      var need = t.d === "cr-hulk" ? 10 : 5,
        sh = crOfAt("cr-shade", t.from).slice(0, need);
      if (sh.length < need) return "Too few Shades are left.";
      sh.forEach(function (u) {
        u.dead = true;
      });
      var to = t.at[0];
      if (crHeld(to)) {
        /* somebody hides there: the closest free space */
        var d = crDist([to]);
        to = Object.keys(G.cr.cor)
          .map(Number)
          .filter(function (n) {
            return !cells[n].dungeon && !crHeld(n) && d[n] !== undefined;
          })
          .sort(function (a, b) {
            return d[a] - d[b] || a - b;
          })[0];
      }
      crSpawn(t.d, to === undefined ? t.from : to, 1);
      purge();
      return need + " Shades become a new minion.";
    },
  },
  burst: {
    n: "Burst",
    ic: "💥",
    c: 1,
    m: ["go", "recruit"],
    d: "Splits a Lurker or a Watcher into 5 Shades, or a Dread Hulk into 10.",
    list: function (L) {
      var out = [];
      Object.keys(L.mins).forEach(function (n) {
        if (cells[n].dungeon) return;
        ["cr-hulk", "cr-watcher", "cr-lurker"].forEach(function (id) {
          var u = L.mins[n].filter(function (x) {
            return x.def === id && !x.cmd;
          })[0];
          if (!u) return;
          var near = L.men[n] <= 2;
          out.push({ key: n + id, uid: u.id, d: id, at: [+n], ks: [], us: [u], s: id === "cr-hulk" ? (near ? (u.hp < 3 ? 3.2 : 1.6) : 0.2) : near ? 1.7 : 0.2 });
        });
      });
      return out;
    },
    run: function (t) {
      var u = unitById(t.uid),
        c = t.d === "cr-hulk" ? 10 : 5;
      if (!u || u.dead) return "Its target is gone.";
      var n = u.at;
      u.dead = true;
      crSpawn("cr-shade", n, c);
      purge();
      return c + " Shades crawl out.";
    },
  },
  feed: {
    n: "Feed the God",
    ic: "🍖",
    c: 2,
    m: ["recruit"],
    d: "Up to 5 Shades on one space die. The god gains 1 HP for each, at most 15 in a game.",
    open: function () {
      return (G.cr.fed || 0) < CRFEDMAX && G.cr.god.st !== "dead";
    },
    list: function (L) {
      var cnt = crCount1("cr-shade"),
        g = G.cr.god,
        low = g.st === "walk" ? (g.hp / g.mhp < 0.6 ? 1.5 : 1) : 0.7;
      return Object.keys(L.mins)
        .map(function (n) {
          var c = Math.min(5, CRFEDMAX - (G.cr.fed || 0), cnt(L.mins[n]));
          return { key: n, from: +n, at: [+n], ks: [], n: c, s: crHeld(+n) ? 0 : c * 0.85 * low - (L.men[n] <= 2 ? 1.5 : 0) };
        })
        .filter(function (t) {
          return t.n > 0;
        });
    },
    run: function (t) {
      var C = G.cr,
        sh = crOfAt("cr-shade", t.from).slice(0, Math.min(5, CRFEDMAX - (C.fed || 0))),
        g = crGod();
      sh.forEach(function (u) {
        u.dead = true;
      });
      purge();
      C.fed = (C.fed || 0) + sh.length;
      if (g) {
        C.god.mhp += sh.length;
        C.god.hp = Math.min(C.god.mhp, g.hp + sh.length);
        g.mhp = C.god.mhp;
        g.hp = C.god.hp;
      }
      return "The god gains " + sh.length + " HP" + (g ? "." : " for when it wakes.");
    },
  },
  grave: {
    n: "Early Grave",
    ic: "🪦",
    c: 4,
    m: ["draw"],
    d: "All dead that wait in one region rise at once.",
    list: function (L) {
      return crRegions(
        L,
        G.cr.dead.map(function (x) {
          return x.n;
        }),
        function (a) {
          var c = 0;
          G.cr.dead.forEach(function (x) {
            if (a.indexOf(x.n) >= 0) c += x.c;
          });
          return Math.min(14, c * 0.6 * (crLives("graves") ? 2 : 1));
        },
      );
    },
    run: function (t) {
      var c = 0;
      G.cr.dead = G.cr.dead.filter(function (x) {
        if (t.at.indexOf(x.n) < 0 || !crCor(x.n)) return true;
        var q = x.c * (crLives("graves") ? 2 : 1);
        crSpawn("cr-shade", x.n, q);
        c += q;
        return false;
      });
      return c + (c === 1 ? " Shade rises." : " Shades rise.");
    },
  },
  command: {
    n: "Command",
    ic: "🎯",
    c: 1,
    m: ["go"],
    d: "Orders one group of minions to go to a space, hunt a group, take a dungeon, guard a space or scatter and hunt a different group each. A dungeon they win is corrupted.",
    list: function (L) {
      var out = [];
      crPacks(L).forEach(function (p) {
        if (
          p.w < 1.5 ||
          p.us.some(function (u) {
            return u.cmd;
          })
        )
          return;
        crOrders(L, p).forEach(function (o) {
          out.push(o);
        });
      });
      return out;
    },
    run: function (t) {
      var us = crPack(t);
      us.forEach(function (u, i) {
        u.cmd = { o: t.o, at: t.to, t: G.turn, ids: t.o === "scatter" ? t.sets[i % t.sets.length] : t.ids };
        if (t.o === "scatter") u.cmd.o = "hunt";
      });
      return { hunt: "A group of minions starts a hunt.", scatter: "A group of minions scatters and hunts.", dun: "A group of minions marches on a dungeon.", def: "A group of minions stands guard.", go: "A group of minions gets a new goal." }[t.o];
    },
  },
  gift: {
    n: "Dark Gift",
    ic: "🎁",
    c: 3,
    m: ["go"],
    d: "One group of minions gets +1 to attack rolls and +1 move this turn.",
    list: function (L) {
      return crPacks(L).map(function (p) {
        var near = L.men[p.n] <= 3 || L.caps[p.n] <= 3;
        return { key: "" + p.n, from: p.n, at: [p.n], ks: [], us: p.us, s: near ? Math.min(6, p.w * 0.22) : 0 };
      });
    },
    run: function (t) {
      var us = crPack(t);
      us.forEach(function (u) {
        u.gft = G.turn;
      });
      return us.length + (us.length === 1 ? " minion is" : " minions are") + " faster and stronger this turn.";
    },
  },
  grasp: {
    n: "Grasping Dark",
    ic: "🖐️",
    c: 3,
    m: ["fight"],
    d: "Your team’s units on the corruption of one region get -1 to attack rolls this turn (d6 rolls excepted).",
    list: function (L) {
      return crRegions(L, crCorGroups(L).map(crGn), function (a) {
        return Math.min(
          8,
          crInArea(L, a).reduce(function (s, g) {
            return (
              s +
              (crFoeAt(g.n)
                ? 0.24 *
                  crWorths(
                    g.us.filter(function (u) {
                      return !/^1?d6$/.test(def(u.def).dmg || "");
                    }),
                  )
                : 0)
            );
          }, 0),
        );
      });
    },
    run: function (t) {
      G.cr.gd = { t: G.turn, at: t.at };
      return "-1 to their attack rolls this turn.";
    },
  },
  sink: {
    n: "Sinking Ground",
    ic: "🕳️",
    c: 3,
    m: ["draw"],
    d: "Your team’s groups on the corruption of one region are Slowed this turn.",
    list: function (L) {
      return crRegions(L, crCorGroups(L).map(crGn), function (a) {
        return Math.min(
          7,
          crInArea(L, a).reduce(function (s, g) {
            return s + Math.min(3, 0.6 + g.w * 0.12);
          }, 0),
        );
      });
    },
    run: function (t) {
      var c = 0;
      crOn1(t.at).forEach(function (u) {
        setSt(u, "Slowed", G.turn);
        c++;
      });
      return c + (c === 1 ? " unit is" : " units are") + " Slowed this turn.";
    },
  },
  rotb: {
    n: "Black Rot",
    ic: "🦠",
    c: 4,
    m: ["fight"],
    dmg: 1,
    d: "Deals 1 hit to every group of your team on corruption.",
    open: function () {
      return crRotTimes(1) > 0;
    },
    list: function (L) {
      var g = crCorGroups(L),
        t = crRotTimes(1);
      return g.length
        ? [
            {
              key: "x",
              at: crUniq(g.map(crGn)),
              ks: crUniq(
                g.map(function (x) {
                  return x.k;
                }),
              ),
              us: crAll(g),
              s: g.reduce(function (a, x) {
                return a + crWorths(crLow(x.us, t)) + 0.6;
              }, 0),
            },
          ]
        : [];
    },
    run: function () {
      var by = {},
        dead = 0;
      crOn1(Object.keys(G.cr.cor).map(Number)).forEach(function (u) {
        var q = u.at + "|" + u.owner;
        (by[q] = by[q] || []).push(u);
      });
      Object.keys(by).forEach(function (q) {
        var p = q.split("|");
        dead += crSpellHit("crrot", +p[0], +p[1], crRotTimes(1), by[q]);
      });
      return crLostTxt(dead);
    },
  },
  swallow: {
    hit: 380,
    n: "Swallow",
    ic: "👄",
    c: 5,
    m: ["fight"],
    dmg: 1,
    d: "Deals 5 hits to one group of your team on corruption.",
    list: function (L) {
      var t = Math.max(1, crRotTimes(5));
      return crCorGroups(L).map(function (g) {
        var l = crLow(g.us, t);
        return { key: g.n + "|" + g.k, at: [g.n], ks: [g.k], us: g.us, s: crWorths(l) + l.length * 0.5 };
      });
    },
    run: function (t) {
      var us = crOn1(t.at).filter(function (u) {
        return u.owner === t.ks[0];
      });
      return us.length ? crLostTxt(crSpellHit("crswallow", t.at[0], t.ks[0], Math.max(1, crRotTimes(5)), us)) : "The group is gone.";
    },
  },
  possess: {
    n: "Possession",
    ic: "🪬",
    c: 6,
    m: ["go"],
    dmg: 1,
    d: "Takes up to 5 of the strongest units of one group on corruption, never an elite, a ship or a Castle. They attack the best target of your team they can reach. The survivors return at the end of the turn.",
    list: function (L) {
      return crCorGroups(L)
        .map(function (g) {
          var us = crTakable(g.us);
          return { key: g.n + "|" + g.k, at: [g.n], ks: [g.k], us: g.us, n: us.length, s: us.length < 2 ? us.length * 0.5 : crWorths(us) * 0.8 + us.length * 0.4 };
        })
        .filter(function (t) {
          return t.n && !stOn("immov", t.ks[0]);
        });
    },
    run: function (t) {
      return crPossession(t.at[0], t.ks[0]);
    },
  },
  star: {
    n: "Falling Star",
    ic: "☄️",
    c: 9,
    m: ["draw"],
    omen: 1,
    land: "fight",
    dmg: 1,
    d: "Follows one group. Destroys half of your team’s units on its space and the spaces next to it, lowest level first, and corrupts its space.",
    list: function (L) {
      return crOmenGroups(L).map(function (g) {
        var a = [g.n].concat(cells[g.n].nb),
          w = 0;
        L.grp.forEach(function (x) {
          if (a.indexOf(x.n) >= 0) w += x.w;
        });
        return { key: g.n + "|" + g.k, at: a, c: g.n, ks: crSeats(L, a), k: g.k, us: g.us, s: Math.min(24, w * 0.42) };
      });
    },
    run: function (t) {
      var us = crOn1(t.at),
        half = Math.ceil(us.length / 2),
        by = {},
        dead = 0;
      crLow(us, half).forEach(function (u) {
        (by[u.at] = by[u.at] || []).push(u);
      });
      Object.keys(by).forEach(function (n) {
        crHitAll(+n, by[n], "Falling Star", "☄️", 99, true);
        dead += by[n].filter(function (u) {
          return u.dead;
        }).length;
      });
      if (crTaint(t.c, true)) crSpreadPlan();
      return crLostTxt(dead);
    },
  },
  judge: {
    hit: 120,
    n: "Judgement",
    ic: "⚖️",
    c: 12,
    m: ["draw"],
    omen: 1,
    land: "fight",
    dmg: 1,
    d: "Follows one group. Destroys everything of your team on its space except a capital.",
    open: function () {
      return !!crGod();
    },
    list: function (L) {
      return crOmenGroups(L).map(function (g) {
        var w = 0;
        L.grp.forEach(function (x) {
          if (x.n === g.n) w += x.w;
        });
        return { key: g.n + "|" + g.k, at: [g.n], c: g.n, ks: crSeats(L, [g.n]), k: g.k, us: g.us, s: Math.min(34, w * 0.9) };
      });
    },
    run: function (t) {
      var us = crOn1(t.at),
        n = t.at[0],
        dead = 0,
        safe = {};
      G.units.forEach(function (u) {
        if (u.at === n && crTeam(u) && crBld(u) && crSafe(u)) safe[u.id] = 1;
      });
      if (us.length) crHitAll(n, us, "Judgement", "⚖️", 99, true);
      us.forEach(function (u) {
        if (u.dead) dead++;
      });
      if (!cells[n].cap)
        G.units.forEach(function (u) {
          if (u.at !== n || !crTeam(u) || !crBld(u) || safe[u.id]) return;
          u.lrz = 1;
          u.dead = true;
          dead++;
        });
      purge();
      return crLostTxt(dead);
    },
  },
};
function crGn(g) {
  return g.n;
}
function crUniq(a) {
  return a.filter(function (x, i) {
    return a.indexOf(x) === i;
  });
}
function crAll(gs) {
  return [].concat.apply(
    [],
    gs.map(function (g) {
      return g.us;
    }),
  );
}
/* the first n units a hit would land on: lowest level, then cheapest */
function crLow(us, n) {
  return us
    .slice()
    .sort(function (a, b) {
      var x = def(a.def) || {},
        y = def(b.def) || {};
      return (x.lvl || 0) - (y.lvl || 0) || (+x.cost || 0) - (+y.cost || 0) || a.id - b.id;
    })
    .slice(0, n);
}
function crFoeAt(n) {
  return G.units.some(function (u) {
    return u.at === n && u.owner === 9 && !u.dead;
  });
}
/* spaces next to corruption, the ones towards the capitals first */
function crEdge(L) {
  var s = {};
  Object.keys(G.cr.cor).forEach(function (n) {
    cells[n].nb.forEach(function (w) {
      if (crMay(w)) s[w] = 1;
    });
  });
  return Object.keys(s)
    .map(function (n) {
      return { n: +n, s: (L.caps[n] === undefined ? 12 : L.caps[n]) + (cells[n].sea ? 1.5 : 0) + (isSeat(cells[n].owner) ? -1 : 0) + Math.random() };
    })
    .sort(function (a, b) {
      return a.s - b.s;
    })
    .map(crGn);
}
function crTideAt() {
  var s = {};
  Object.keys(G.cr.cor).forEach(function (n) {
    cells[n].nb.forEach(function (w) {
      if (crMay(w)) s[w] = 1;
    });
  });
  return Object.keys(s).map(Number);
}
/* the units a spell on a minion group was aimed at, as far as they are still there */
function crPack(t) {
  var m = {};
  (t.ids0 || []).forEach(function (i) {
    m[i] = 1;
  });
  return G.units.filter(function (u) {
    return m[u.id] && !u.dead && u.owner === 9 && u.at === t.from;
  });
}
/* ---- Possession ---- */
function crTakable(us) {
  return us
    .filter(function (u) {
      var d = def(u.def);
      return d && !d.elite && !crBld(u) && !u.dice && !u.on && !u.snt && !hasKw(d, "seaborne");
    })
    .sort(function (a, b) {
      return botPow([b]) - botPow([a]) || crWorth(b) - crWorth(a) || a.id - b.id;
    })
    .slice(0, 5);
}
function crPossession(n, k) {
  if (stOn("immov", k)) return F[k].name + "’s units stand Unyielding. Nobody turns.";
  var us = crTakable(
    crOn1([n]).filter(function (u) {
      return u.owner === k && !autoHid(u);
    }),
  );
  if (!us.length) return "Nobody is left to take.";
  var idm = {},
    lf = us.map(function (u) {
      idm[u.id] = true;
      return u.left;
    }),
    r = null;
  /* the usual rules say how far they get */
  us.forEach(function (u) {
    u.left = mvOf(u);
  });
  try {
    r = computeReach(idm, k);
  } catch (e) {}
  us.forEach(function (u, i) {
    u.left = lf[i];
  });
  var P = botPow(us),
    by = {};
  G.units.forEach(function (u) {
    if (!crTeam(u) || idm[u.id] || cells[u.at].dungeon || (u.at !== n && !crPen(u.at)) || (u.at !== n && !(r && r.dist[u.at] !== undefined))) return;
    (by[u.at] = by[u.at] || []).push(u);
  });
  var to = Object.keys(by)
      .map(function (w) {
        var D = botPow(by[w]),
          v = crWorths(crMen(by[w])) + (cells[w].cap ? 5 : 0);
        return { n: +w, s: v * Math.min(1, P / (D || 0.1)) };
      })
      .sort(function (a, b) {
        return b.s - a.s || a.n - b.n;
      })[0],
    go = to ? to.n : n,
    route = [go];
  while (go !== n && r && r.par && route[0] !== n && r.par[route[0]] !== undefined && route.length < 30) route.unshift(+r.par[route[0]]);
  if (route[0] !== n) route = [n, go];
  /* what a taken unit carried stays behind */
  G.units.forEach(function (c) {
    if (idm[c.on]) c.on = 0;
  });
  us.forEach(function (u) {
    u.pso = k;
    u.pst = G.turn;
    delete u.psw;
    u.owner = 9;
    u.at = go;
    u.moved = true;
    u.left = 0;
  });
  crRoute(us, route, 0);
  return us.length + (us.length === 1 ? " unit of " : " units of ") + F[k].name + (us.length === 1 ? " turns" : " turn") + " on the team" + (go !== n ? " and march on " + cells[go].name : "") + ". The survivors return at the end of the turn.";
}
/* ---- Command ---- */
/* worked out once for each look at the map */
function crGrpPow(g) {
  return g.p === undefined ? (g.p = botPow(g.us)) : g.p;
}
function crOrders(L, p) {
  var out = [],
    P = botPow(p.us),
    d = crDist([p.n]),
    base = { from: p.n, ks: [], us: p.us },
    add = function (o) {
      for (var q in base) if (o[q] === undefined) o[q] = base[q];
      o.key = p.n + o.o + (o.to === undefined ? "" : o.to);
      out.push(o);
    };
  /* weaker groups further off that the minions would not go for by themselves */
  var prey = L.grp
    .filter(function (g) {
      return d[g.n] !== undefined && d[g.n] <= 6 && P > crGrpPow(g) * 1.15;
    })
    .sort(function (a, b) {
      return b.w / (2 + d[b.n]) - a.w / (2 + d[a.n]);
    });
  if (prey[0]) add({ o: "hunt", to: prey[0].n, at: [prey[0].n], ks: [prey[0].k], ids: crIds(prey[0].us), s: Math.min(3, (prey[0].w * 0.8) / (1 + d[prey[0].n] / 2)) });
  if (prey.length > 1 && p.us.length >= 6)
    add({
      o: "scatter",
      at: prey.slice(0, 3).map(crGn),
      ks: crUniq(
        prey.slice(0, 3).map(function (g) {
          return g.k;
        }),
      ),
      sets: prey.slice(0, 3).map(function (g) {
        return crIds(g.us);
      }),
      s: 1.6,
    });
  L.dun =
    L.dun ||
    cells
      .map(function (c, n) {
        return n;
      })
      .filter(function (n) {
        return cells[n].dungeon && !crCor(n) && !crHeld(n);
      })
      .map(function (n) {
        var gs = crGuards(n);
        return { n: n, some: gs.length, p: gs.length ? crGuardPow(gs) : 0 };
      });
  L.dun.forEach(function (q) {
    var n = q.n,
      c = cells[n],
      dd = Math.min.apply(
      null,
      c.nb.map(function (w) {
        return d[w] === undefined ? 99 : d[w] + 1;
      }),
    );
    if (dd > 4) return;
    if (q.some && P > q.p * 1.3) add({ o: "dun", to: n, at: [n], s: 2.4 - dd * 0.2 });
  });
  crHearts().forEach(function (h) {
    if (d[h.at] === undefined || d[h.at] > 4 || h.at === p.n || !(L.men[h.at] <= 2)) return;
    add({ o: "def", to: h.at, at: [h.at], s: (h.hp < h.mhp ? 2.6 : 1.6) - d[h.at] * 0.2 });
  });
  return out;
}
function crIds(us) {
  return us.map(function (u) {
    return u.id;
  });
}
function crGuards(n) {
  return G.units.filter(function (u) {
    return u.def === "guardian" && u.at === n && u.owner === 9 && !u.dead && !u.crg;
  });
}
function crGuardPow(gs) {
  var h = 0,
    hp = 0;
  gs.forEach(function (u) {
    (u.dice || []).forEach(function (f) {
      h += Math.max(0, (f - RULES.hit + 1) / f);
      hp++;
    });
  });
  return Math.sqrt(h * hp);
}
/* groups with an order move first. An order ends when it is done, its prey is gone, or after 4 turns */
function crObey() {
  var by = {};
  G.units.forEach(function (u) {
    if (u.dead || u.owner !== 9 || !u.cmd) return;
    if (G.turn - u.cmd.t > 3 || u.crm === G.turn) {
      if (u.crm !== G.turn) delete u.cmd;
      return;
    }
    var q = u.at + "|" + u.cmd.o + "|" + u.cmd.at + "|" + (u.cmd.ids || [])[0];
    (by[q] = by[q] || []).push(u);
  });
  Object.keys(by).forEach(function (q) {
    var us = by[q].filter(function (u) {
      return !u.dead;
    });
    if (!us.length || crHeld(us[0].at)) return;
    var o = us[0].cmd,
      goal = o.at,
      at = us[0].at,
      free = function () {
        us.forEach(function (u) {
          delete u.cmd;
        });
      };
    if (o.o === "hunt") {
      var c = {},
        m = {};
      (o.ids || []).forEach(function (i) {
        m[i] = 1;
      });
      G.units.forEach(function (u) {
        if (m[u.id] && crTeam(u) && !cells[u.at].dungeon) c[u.at] = (c[u.at] || 0) + 1;
      });
      goal = Object.keys(c).sort(function (a, b) {
        return c[b] - c[a];
      })[0];
      if (goal === undefined) return free();
      goal = +goal;
    } else if (o.o === "dun" && (crCor(goal) || crHeld(goal) || !crGuards(goal).length)) return free();
    us = us.filter(crCan);
    if (!us.length) return;
    if (at !== goal) {
      var d = crDist([goal]);
      if (d[at] === undefined) return free();
      us = crWalk(us, d, crPace(us, us.every(function (u) { return u.def === "cr-lurker"; }) ? 3 : 2) + crFast(us), null, o.o === "dun" ? goal : -1);
      if (!us.length) return;
      at = us[0].at;
      /* still on the way: the next step follows in the next round */
      if (CW && at !== goal) return;
    }
    us.forEach(function (u) {
      u.crm = G.turn;
    });
    if (at !== goal || (CW && CW.dry)) return;
    if (o.o === "dun") crRaid(us, goal);
    if (o.o !== "def") free();
  });
}
/* minions against guardians: they are on the same side for the game, so their fight is rolled here, to the end */
function crRaid(us, n) {
  var gs = crGuards(n),
    cnt = gs.length;
  for (var i = 0; i < 200 && us.length && gs.length; i++) {
    var fb = { at: n, att: {}, round: i, log: [], remote: {}, assist: {} },
      h = rollSet(fb, us).filter(function (x) {
        return x.hit;
      }).length,
      back = 0;
    gs.forEach(function (g) {
      (g.dice || []).forEach(function (f) {
        if (1 + Math.floor(Math.random() * f) >= RULES.hit) back++;
      });
    });
    while (h-- > 0 && gs.length) {
      var g = gs[0];
      g.dice.splice(g.dice.indexOf(Math.min.apply(null, g.dice)), 1);
      g.hp = g.dice.length;
      if (!g.dice.length) {
        g.dead = true;
        gs.shift();
      }
    }
    while (back-- > 0 && us.length) {
      var t = crLow(us, 1)[0];
      if (--t.hp <= 0) t.dead = true;
      us = us.filter(function (u) {
        return !u.dead;
      });
    }
  }
  purge();
  if (gs.length) crDunOut(n);
  if (gs.length) return log("🕳️ The guardians at " + cells[n].name + " beat back the god’s minions.");
  if (!us.length) return;
  G.cr.dun = G.cr.dun || {};
  G.cr.dun[n] = cnt;
  crTaint(n);
  log("🕳️ The god’s minions take the dungeon at " + cells[n].name + ". It is corrupted.");
}
/* ---- Omens ---- */
/* groups an Omen may be aimed at: not on or next to a capital */
function crOmenGroups(L) {
  return L.grp.filter(function (g) {
    return !crCapNear(g.n);
  });
}
/* where the marked group is now: the space with most of its units; -1 = all are gone */
function crOmenAt() {
  var S = G.cr.sp;
  if (!S || !S.ids) return -1;
  var m = {},
    c = {},
    best = -1;
  S.ids.forEach(function (i) {
    m[i] = 1;
  });
  G.units.forEach(function (u) {
    if (m[u.id] && !u.dead && !u.cd) c[u.at] = (c[u.at] || 0) + 1;
  });
  Object.keys(c).forEach(function (n) {
    n = +n;
    if (best < 0 || c[n] > c[best] || (c[n] === c[best] && n === S.at)) best = n;
  });
  return best;
}
function crOmenArea() {
  var S = G.cr.sp;
  if (!S) return [];
  if (S.id === "tide") return crTideAt();
  var n = crOmenAt();
  return n < 0 ? [] : S.id === "star" ? [n].concat(cells[n].nb) : [n];
}
/* after every change: the Omen moves with its group, or fades */
function crOmenKeep() {
  var S = G.cr.sp;
  if (!S || !S.ids) return;
  var n = crOmenAt();
  if (n >= 0) {
    S.at = n;
    return;
  }
  G.cr.sp = null;
  log("🌘 " + CRSPELL[S.id].n + " fades: the group it followed is gone.");
}
function crOmenDue(m) {
  var S = G.cr.sp;
  return !!(S && S.t <= G.turn && CRSPELL[S.id].land === m);
}
/* ---- casting ---- */
function crManaIn() {
  var C = G.cr;
  if (C.manT === G.turn) return;
  C.manT = G.turn;
  C.mana = Math.max(0, Math.min(crManaMax(), crCount()) - (C.wth || 0)) + (C.xm && C.xm.t === G.turn ? C.xm.n : 0);
}
function crCost(id) {
  return Math.max(1, CRSPELL[id].c - (crLives("wrath") ? 1 : 0));
}
/* may this spell be cast in this step? the same for every god */
function crMayCast(id, m) {
  var S = CRSPELL[id],
    C = G.cr;
  if (!S || S.m.indexOf(m) < 0 || C.mana < crCost(id) || C.god.st === "dead") return false;
  /* Silence stops surprise spells, not Omens */
  if (!S.omen && sSilenced(9)) return false;
  if (S.once && C.cast && C.cast.t === G.turn && C.cast.ids[id]) return false;
  if (S.omen && (C.sp || !C.hearts.some(function (h) { return h.dead; }))) return false;
  return !S.open || S.open();
}
/* a target is remembered by its spaces and unit ids, so it survives a save */
function crFix(id, t) {
  var o = { id: id };
  for (var q in t) if (q !== "us" && q !== "s") o[q] = t[q];
  if (t.us) o.ids0 = crIds(t.us);
  return o;
}
/* the card on every screen. Where hidden minions stand stays a secret */
function crShow(id, t, w, o) {
  var hid = !t.land && !t.ks.length && (t.from !== undefined || !!t.ids0) && crSecret(t);
  if (hid) t.hid = 1;
  crFx({ k: "cast", id: id, at: hid ? [] : t.at.slice(0, 60), c: hid ? undefined : t.c, from: hid ? undefined : t.from, ks: t.ks, w: w, o: o || 0 });
}
function crSecret(t) {
  var n = t.from !== undefined ? t.from : t.at[0],
    us = G.units.filter(function (u) {
      return u.at === n && u.owner === 9 && !u.dead && crIs(u);
    });
  return !!crVeilMap()[n] || us.every(autoHid);
}
/* pays and shows it; an Omen is only prepared, everything else lands with crHappen */
function crCastNow(id, t) {
  var S = CRSPELL[id],
    C = G.cr;
  t = crFix(id, t);
  C.mana -= crCost(id);
  if (!C.cast || C.cast.t !== G.turn) C.cast = { t: G.turn, n: 0, ids: {}, hit: [] };
  C.cast.n++;
  C.cnt = (C.cnt || 0) + 1;
  C.cast.ids[id] = 1;
  if (t.ks.length) C.last = t.ks.slice();
  if (S.dmg && !S.omen && t.ids0) C.cast.hit = C.cast.hit.concat(t.ids0);
  if (!S.omen) {
    crShow(id, t, crWhere(t));
    return t;
  }
  C.sp = { id: id, t: G.turn + 1, at: t.c === undefined ? -1 : t.c, k: t.k || 0 };
  if (t.ids0 && t.k) C.sp.ids = t.ids0;
  var w = t.k ? "It follows " + F[t.k].name + "’s group in " + cells[t.c].name + " and lands next turn." : "It lands next turn.";
  crShow(id, t, w, 1);
  log("🌘 Omen: " + S.n + ". " + w);
  chPush({ k: 9, c: "crs-" + id, at: t.c === undefined ? t.at[0] : t.c, y: "p", l: w });
  return null;
}
function crWhere(t) {
  /* no place on the map: a contract, the debts */
  if (!t.at.length) return "";
  /* spells that help the god’s side only say where */
  if (/^(creep|root|grave|tide)$/.test(t.id)) return t.id === "tide" || t.c === undefined ? "" : "Around " + cells[t.c].name + ".";
  if (t.ks.length && t.ks.length < 4)
    return (
      "Hits " +
      t.ks
        .map(function (k) {
          return F[k].name;
        })
        .join(", ") +
      " at " +
      cells[t.c === undefined ? t.at[0] : t.c].name +
      "."
    );
  return "";
}
function crHappen(t) {
  var S = CRSPELL[t.id],
    old = CHREC,
    s = "";
  var on0 = (G.oa && G.oa.n) || 0;
  CHREC = null;
  try {
    s = S.run(t);
  } finally {
    CHREC = old;
  }
  /* all hits show at once when the picture strikes, and never open the action camera */
  spMerge(on0, S.n);
  if (G.oa && G.oa.ev)
    G.oa.ev.forEach(function (ev) {
      if (ev.n <= on0) return;
      ev.nocam = 1;
      ev.dl = S.hit || 0;
    });
  var who = crWhere(t);
  log(S.ic + (t.land ? " " + S.n + " lands. " : " " + (crGpOn() ? crGpName() : "The god") + " casts " + S.n + ". ") + (who ? who + " " : "") + s);
  if (t.id !== "bargain") chPush({ k: 9, c: "crs-" + t.id, at: t.hid || !t.at.length ? -1 : t.c === undefined ? t.at[0] : t.c, y: "p", l: (who ? who + " " : "") + s });
}
/* the prepared Omen lands where its group is now */
function crOmenNow() {
  var S = G.cr.sp,
    a = crOmenArea();
  G.cr.sp = null;
  if (!a.length) return null;
  var ks = {};
  crOn1(a).forEach(function (u) {
    ks[u.owner] = 1;
  });
  return { id: S.id, at: a, c: S.id === "tide" ? undefined : a[0], ks: S.id === "tide" ? [] : Object.keys(ks).map(Number), land: 1 };
}
/* ---- one step: its Omen, then its spells ---- */
function crLive() {
  return !!(document.body && document.body.animate) && UI.screen === "game" && !SIMQUIET;
}
function crRun(m) {
  G.cr.run = { m: m };
  crDrive();
}
function crArm(ms) {
  clearTimeout(CRT);
  CRT = setTimeout(function () {
    CRT = 0;
    if (!G || !G.cr || !G.cr.run || NET.role === "guest") return;
    crDrive();
    /* a spell that is only announced changes nothing on the map yet: show the card without drawing everything again */
    var R = G.cr.run;
    if (R && R.p && !R.p.land) crSayOnly();
    /* still waiting for a battle or a scene: nothing changed */
    else if (R && R.w && R.w < 60) return;
    else commit();
  }, ms);
}
function crSayOnly() {
  var e = G.cr.fxq[G.cr.fxq.length - 1];
  crCheckFx();
  crBar();
  if (NET.role !== "host") return;
  (NET.conns || []).forEach(function (c) {
    try {
      if (c && c.open) c.send({ t: "crcast", e: e, n: G.cr.fxn, m: G.cr.mana });
    } catch (er) {}
  });
}
/* from the host: the card of a spell that comes with the next update */
function crHeard(d) {
  if (!G || !G.cr || !d.e || d.n <= (G.cr.fxn || 0)) return;
  G.cr.fxq = (G.cr.fxq || []).concat([d.e]).slice(-40);
  G.cr.fxn = d.n;
  G.cr.mana = d.m;
  crCheckFx();
  crBar();
}
/* something else is on screen: a battle that still plays, a big moment, a card that can be countered */
function crHoldOn(R) {
  var busy = G.pend || arBusy() || MOM.cur || MOM.q.length;
  if (!busy) R.w = 0;
  return busy && (R.w = (R.w || 0) + 1) < 60;
}
function crDrive() {
  if (CRDRV || !crOn()) return;
  CRDRV = true;
  var m = "",
    timer = false;
  try {
    for (var i = 0; i < 60; i++) {
      var R = G.cr.run,
        live = crLive();
      if (!R) return;
      /* a contract is open: the step goes on after the answer (998-cr-bargain) */
      if (G.cr.barg) return;
      if (live && !R.p && crHoldOn(R)) return crArm(350);
      if (R.p) {
        var p = R.p;
        R.p = null;
        try {
          crHappen(p);
        } catch (e) {
          console.error("Spell failed: " + p.id, e);
        }
        if (live) return crArm((p.land ? 1900 : 1150) * gqK());
        continue;
      }
      var t = null;
      if (!(G.win && G.win.over)) {
        if (crOmenDue(R.m)) {
          R.p = crOmenNow();
          if (R.p) {
            crShow(R.p.id, R.p, "It lands now. " + crWhere(R.p), 2);
            if (live) return crArm(700 * gqK());
          }
          continue;
        }
        t = crPickSpell(R.m);
      }
      if (!t) {
        m = R.m;
        delete G.cr.run;
        break;
      }
      R.p = crCastNow(t.id, t.t);
      if (live) {
        var cw = crCtrOpen(R);
        return crArm(cw || (R.p ? 450 : 1900) * gqK());
      }
    }
    if (!m && G.cr.run) {
      m = G.cr.run.m;
      delete G.cr.run;
    }
  } finally {
    CRDRV = false;
  }
  crAfter(m);
  var key = G.cr && G.cr.held;
  if (key) {
    delete G.cr.held;
    if (key === G.turn + ":" + G.ph) nextPhase();
  }
}
/* a landed Omen without its show: only when a phase was skipped by a rule of the game */
function crLand(m) {
  G.cr.fT = G.turn;
  if (!crOmenDue(m)) return;
  var t = crOmenNow();
  if (!t) return;
  crShow(t.id, t, crWhere(t), 2);
  crHappen(t);
}
/* does the phase have to wait? until the last spell of this step has played */
function crStay() {
  if (!crOn() || NET.role === "guest" || !G.ph || (G.win && G.win.over)) return false;
  var C = G.cr;
  if (C.run) crKeepUp();
  if (!C.run && !C.barg) return false;
  C.held = G.turn + ":" + G.ph;
  return true;
}
/* from commit: start again what a loaded game or a lost timer left lying, and keep the Omen on its group */
function crKeepUp() {
  crOmenKeep();
  if (!G.cr.run || CRDRV || CRT || G.cr.barg) return;
  if (crLive()) crArm(60);
  else crDrive();
}
/* a click on the card: in a game of your own the next spell comes at once */
function crSkip() {
  if (NET.role !== "solo" || !CRT || !G || !G.cr || !G.cr.run) return;
  clearTimeout(CRT);
  CRT = 0;
  crDrive();
  commit();
}
(function () {
  TRAPT["cr-rot"] = { t: "crrot", ic: "🦠", n: "Black Rot" };
  TRAPT["cr-swallow"] = { t: "crswallow", ic: "👄", n: "Swallow" };
  /* Dark Gift +1, Grasping Dark -1. A Priest shakes the dark off */
  var rs0 = rollSet;
  rollSet = function () {
    var out = rs0.apply(this, arguments);
    if (!crOn()) return out;
    var gd = G.cr.gd && G.cr.gd.t === G.turn ? G.cr.gd.at : null;
    out.forEach(function (x) {
      var u = x.u,
        p = 0;
      if (x.o === 9) p = u.gft === G.turn ? 1 : 0;
      else if (gd && gd.indexOf(u.at) >= 0 && crCor(u.at) && isSeat(x.o) && !priClean(u)) p = -1;
      if (!p) return;
      x.v += p;
      x.hit = x.v >= RULES.hit && !x.nil;
    });
    return out;
  };
  /* spells in the card history look like cards */
  var cb0 = cardById;
  cardById = function (id) {
    var S = typeof id === "string" && id.slice(0, 4) === "crs-" && CRSPELL[id.slice(4)];
    return S ? { id: id, name: S.ic + " " + S.n, text: S.d, col: CRCOL, when: "Spell, " + crCost(id.slice(4)) + " mana" } : cb0.apply(this, arguments);
  };
})();
