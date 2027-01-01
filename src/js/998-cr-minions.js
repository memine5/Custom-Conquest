/* ===== Corruption, step 1: the minions =====
   Units of side 9 with ids "cr-...". They move as stacks when Go starts: one distance map for each goal, shared by all stacks, so a
   hundred Shades cost what ten do. What a Lurker replaced (u.snt) and where hidden Lurkers stand never leaves the host. */
var CRDEFS = {};
/* one free Shade for every this many corrupted spaces */
var CRSH = 3; /* corrupted spaces for one free Shade; alone twice as many, for there are two Hearts then too (crShN) */
var CRMANA = { "cr-lurker": 3, "cr-watcher": 3, "cr-hulk": 5, "cr-wyrm": 8 };
var CRSEQ = 0; /* minions take turns between the Hearts */
var CRWYRM = 5; /* the first turn a Wyrm can appear */
(function () {
  function K(n, d) {
    return { n: n, d: d };
  }
  var amph = K("Amphibious", "Crosses sea spaces like land.");
  [
    { id: "cr-heart", name: "Corrupted Heart", role: "Corruption", lvl: 3, hp: 10, cost: 0, move: 0, dmg: "0", elite: true, icon: "🖤", kw: [K("Rooted", "Cannot move, attack or heal. Damage stays from turn to turn.")] },
    {
      id: "cr-shade",
      name: "Shade",
      role: "Swarm",
      lvl: 1,
      hp: 1,
      cost: 1,
      move: 3,
      dmg: "1d6",
      icon: "🗡️",
      kw: [amph, K("Swarm", "Every 5 Shades in a battle give all of them +1 to attack rolls, up to +3."), K("Goal", "Rushes the nearest group of your team. Up to 10 stay with a Nightmare Wyrm as its brood.")],
    },
    {
      id: "cr-lurker",
      name: "Lurker",
      role: "Hidden threat",
      lvl: 2,
      hp: 1,
      cost: 5,
      move: 2,
      dmg: "1d8",
      icon: "🥷",
      kw: [
        amph,
        K("Blink", "Teleports to a space within its move."),
        K("Rampage", "Rolls 1 extra die in the first combat round when attacking."),
        K("Corrupted Stealth", "Hidden while on corrupted spaces."),
        K("Body Snatcher", "Attacks a group while hidden. If its target dies, it secretly takes that unit’s place and shows itself in the group’s next battle. Never an elite or a Castle."),
        K("Goal", "Slips behind your lines, towards weakly guarded capitals."),
      ],
    },
    {
      id: "cr-watcher",
      name: "Watcher",
      role: "Support",
      lvl: 2,
      hp: 1,
      cost: 5,
      move: 2,
      dmg: "1d10",
      icon: "🧙",
      kw: [
        amph,
        K("Arcane sight", "Its hits can land on units up to 1 level higher than the lowest."),
        K("Dark Blessing", "Other minions on its space are Tough."),
        K("Possess", "Each turn, takes the cheapest unit of a group that stands on corruption next to it, never an elite or a Castle. The units return when the Watcher dies."),
        K("Taint", "Corrupts the space it ends its move on."),
        K("Goal", "Stays near other minions and away from fights."),
      ],
    },
    {
      id: "cr-hulk",
      name: "Dread Hulk",
      role: "Bruiser",
      lvl: 3,
      hp: 5,
      cost: 10,
      move: 1,
      dmg: "2d12",
      icon: "👹",
      kw: [
        amph,
        K("Powerful attack", "Deals 2 hits per attack."),
        K("Tough", "Hits of 6 do not hurt it."),
        K("Run amok", "Charges a random group next to it after winning a battle it attacked in."),
        K("Castle breaker", "Its hits go to castles and Citadels first, whatever their level."),
        K("Goal", "Rushes the nearest capital."),
      ],
    },
    {
      id: "cr-wyrm",
      name: "Nightmare Wyrm",
      role: "Summoner",
      lvl: 3,
      hp: 8,
      cost: 30,
      move: 2,
      dmg: "2d10",
      icon: "🐉",
      kw: [
        K("Flying", "Moves over sea and land."),
        K("Broodmother", "Drops 5 Shades on its space every turn."),
        K("Hatching", "Once a turn, 5 of 10 Shades on its space become a Lurker or a Watcher."),
        K("Shelter", "While it is on or next to a Heart or the god, hits on them land on the Wyrm first."),
        K("Brood Guard", "When a Heart or the god within 3 spaces is attacked, it flies there with up to 10 Shades from its space and joins the battle."),
        K("Heartbound", "Stays within 3 spaces of a living Heart, or of the god when no Heart is left. There can be 1 Wyrm for each living Heart."),
        K("Last Breath", "When it dies, deals 1 hit to all groups on and next to its space."),
        K("Goal", "Guards the weakest Heart in reach, or the god."),
      ],
    },
    {
      id: "cr-god",
      name: "The Waking God",
      role: "God",
      lvl: 3,
      hp: 30,
      cost: 0,
      move: 1,
      dmg: "4d12",
      elite: true,
      icon: "👁️",
      kw: [
        amph,
        K("Eternal", "Loses at most a third of its full HP each turn."),
        K("Heartfed", "Each living Heart gives it 10 more HP and lends it its power until that Heart breaks."),
        K("Corrupting Steps", "Corrupts every space it enters."),
        K("Outnumbered", "Rolls 1 extra d6 for each enemy unit in the battle, like every boss."),
        K("Unbowed", "Cards cannot Silence it, Stun it, move it or take it over."),
        K("Growing", "Picks 1 of 3 parts on turns 3, 6 and 9 while it sleeps. If it wakes early, it keeps the parts it has."),
        K("Goal", "Walks to the nearest capital that still stands."),
      ],
    },
  ].forEach(function (d) {
    CRDEFS[d.id] = d;
  });
  var d0 = def;
  def = function (id) {
    return CRDEFS[id] || d0.apply(this, arguments);
  };
  TRAPT["cr-storm"] = { t: "crstorm", ic: "🌩️", n: "Storms" };
  TRAPT["cr-breath"] = { t: "crbreath", ic: "🐉", n: "Last Breath" };
  var k0 = kw;
  kw = function (u, k) {
    var r = k0.apply(this, arguments);
    if (r || k !== "tough" || !u || !G || !G.cr || u.owner !== CRS || !crIs(u) || u.def === "cr-heart" || u.def === "cr-god") return r;
    return G.units.some(function (w) {
      return w.def === "cr-watcher" && w !== u && w.at === u.at && !w.dead && w.owner === CRS && !hasSt(w, "Silenced");
    });
  };
  /* a Lurker is hidden on corruption, until it stands in a fight */
  var a0 = autoHid;
  autoHid = function (u) {
    if (u && u.def === "cr-lurker" && G && G.cr && !u.dead)
      return (
        !hasSt(u, "Silenced") &&
        crCor(u.at) &&
        !G.units.some(function (x) {
          return x.at === u.at && crTeam(x);
        })
      );
    return a0.apply(this, arguments);
  };
  var s0 = settle;
  settle = function (b) {
    if (crOn() && NET.role !== "guest") crReturn();
    var r = s0.apply(this, arguments);
    if (crOn() && NET.role !== "guest") crCut(b);
    return r;
  };
})();
function crSpawn(id, at, n) {
  var out = [];
  for (var i = 0; i < n; i++) {
    var u = addUnit(id, CRS, at);
    u.left = 0;
    u.bt = G.turn;
    out.push(u);
  }
  return out;
}
/* the units the god's side can see, by space */
function crSeen() {
  var by = {};
  G.units.forEach(function (u) {
    if (!crTeam(u) || crUnseen(u)) return;
    (by[u.at] = by[u.at] || []).push(u);
  });
  return by;
}
function crMen(us) {
  return (us || []).filter(function (u) {
    return !crBld(u);
  });
}
/* a Trap that the corrupted Raider has found: walked around when another way is as short */
function crTrapSeen(n) {
  return (G.traps || []).some(function (t) {
    return t.at === n && t.o !== CRS;
  }) && raiderSees(CRS, n)
    ? 1
    : 0;
}
/* called = a player's card moves them, which also works in the calm first turns (crPen).
   one stack walks down a distance map: stops at walls and in the first space with enemies, and sets off traps and Storm surge */
function crWalk(us, d, steps, may, dun, called) {
  var dry = CW && CW.dry,
    left = 0;
  if (CW) {
    us = us.filter(function (u) {
      return cwMv(u, steps);
    });
    if (!us.length) return us;
    steps = us.reduce(function (m, u) {
      return Math.min(m, steps - cwRec(u).used);
    }, 99);
    left = steps;
  }
  var halt = function () {
    us.forEach(cwStop);
  };
  var at = us[0].at,
    route = [at];
  while (steps-- > 0) {
    var nx = cells[at].nb
      .filter(function (w) {
        return d[w] !== undefined && (!cells[w].dungeon || w === dun) && (!may || may(w)) && (called || crPen(w)) && !crTruce(w);
      })
      .sort(function (a, b) {
        return d[a] - d[b] || crTrapSeen(a) - crTrapSeen(b) || a - b;
      })[0];
    if (nx === undefined || d[nx] >= (d[at] === undefined ? 1e9 : d[at])) break;
    var bl = slBlocker(at, nx, CRS, kw(us[0], "flying"));
    if (bl) {
      if (!dry) crBreakWall(us, bl);
      halt();
      break;
    }
    steps -= blzCost(at, nx);
    if (steps < 0) {
      halt();
      break;
    }
    var prev = at;
    at = nx;
    route.push(at);
    us.forEach(function (u) {
      u.at = at;
      u.moved = true;
    });
    if (!dry) {
      trigTraps(at, CRS, us);
      stormSurge(at, CRS, us, prev);
    }
    var all = us;
    us = us.filter(function (u) {
      return !u.dead && u.at === at && u.owner === CRS && crCan(u);
    });
    if (us.length < all.length)
      crRoute(
        all.filter(function (u) {
          return !u.dead && us.indexOf(u) < 0;
        }),
        route,
        0,
      );
    if (!us.length) return us;
    if (gasAt(at, CRS)) steps--;
    if (trenchStop(at, CRS) || crHeld(at)) {
      halt();
      break;
    }
    if (CW) break;
  }
  if (CW && route.length > 1)
    us.forEach(function (u) {
      cwRec(u).used += left - steps;
    });
  crRoute(us, route, 0);
  return us;
}
function crRoute(us, route, tp) {
  if (route.length < 2 || !us.length) return;
  if (CW)
    return us.forEach(function (u) {
      cwAdd(u, route, tp);
      u.moved = true;
      u.left = 0;
    });
  var mv = { s: (G.mvseq = (G.mvseq || 0) + 1), r: route.slice(), tp: tp };
  us.forEach(function (u) {
    u.mv = mv;
    u.moved = true;
    u.left = 0;
  });
}
function crJump(us, n) {
  var from = us[0].at;
  if (n === from) return;
  us.forEach(function (u) {
    u.at = n;
  });
  crRoute(us, [from, n], 1);
  if (CW && CW.dry) return;
  trigTraps(n, CRS, us);
  stormSurge(n, CRS, us, from);
}
function crBreakWall(us, bl) {
  var fb = { at: us[0].at, att: {}, round: 0, log: [], remote: {}, assist: {} },
    hits = rollSet(fb, us).filter(function (x) {
      return x.hit;
    }).length;
  bl.ref.hp -= hits;
  slHitPush(bl, hits, bl.ref.hp <= 0);
  if (bl.ref.hp <= 0) slRemove(bl);
  log("The god’s side attacks " + slBlockName(bl) + ": " + hits + (hits === 1 ? " hit" : " hits") + (bl.ref.hp > 0 ? " (" + bl.ref.hp + " HP left)." : ". It breaks."));
}
function crStacks(id) {
  var by = {};
  G.units.forEach(function (u) {
    if (u.dead || u.cd || u.owner !== CRS || u.def !== id) return;
    (by[u.at] = by[u.at] || []).push(u);
  });
  return Object.keys(by).map(function (n) {
    return by[n];
  });
}
function crHeld(n) {
  return G.units.some(function (u) {
    return u.at === n && crTeam(u);
  });
}
/* the same for what the god's player is shown: only units its side can see count */
function crHeldSeen(n) {
  return G.units.some(function (u) {
    return u.at === n && crTeam(u) && !crUnseen(u);
  });
}
/* one Go of all the minions. Groups under a Command go first (crObey), a group that took the Dark Road has moved already */
function crMinionsMove() {
  var seen = crSeen(),
    at = Object.keys(seen).map(Number),
    caps = crDist(crCaps()),
    wgrp = crWay(at),
    wcaps = crWay(crCaps());
  if (CW && !CW.brood) {
    /* the Shades that go with a Wyrm: those that stand with it when the walk begins */
    CW.brood = {};
    crStacks("cr-wyrm").forEach(function (ws) {
      crEscort(ws[0].at).forEach(function (u) {
        CW.brood[u.id] = 1;
      });
    });
  }
  crObey();
  function each(id, fn) {
    crStacks(id).forEach(function (us) {
      us = us.filter(function (u) {
        return u.crm !== G.turn && u.crb !== G.turn && crCan(u) && !(CW && u.cmd);
      });
      if (us.length) fn(us);
    });
  }
  crWyrms();
  var brood = {};
  if (!CW)
    crStacks("cr-wyrm").forEach(function (w) {
      brood[w[0].at] = 1;
    });
  each("cr-hulk", function (us) {
    if (!crHeld(us[0].at)) crWalk(us, wcaps, crPace(us) + crFast(us));
  });
  each("cr-shade", function (us) {
    if (crHeld(us[0].at)) return;
    if (CW)
      us = us.filter(function (u) {
        return !CW.brood[u.id];
      });
    if (!us.length) return;
    if (brood[us[0].at]) us = us.slice(10);
    if (us.length) crWalk(us, wgrp, crPace(us) + crFast(us));
  });
  each("guardian", function (us) {
    if (!crHeld(us[0].at)) crWalk(us, wgrp, crPace(us) + crFast(us));
  });
  each("cr-lurker", function (us) {
    /* Atrophy: a Lurker without its powers walks like the others */
    var pl = us.filter(function (u) {
      return hasSt(u, "Silenced");
    });
    us = us.filter(function (u) {
      return pl.indexOf(u) < 0;
    });
    if (us.length) crLurk(us, seen, caps);
    if (pl.length && !crHeld(pl[0].at)) crWalk(pl, wcaps, crPace(pl) + crFast(pl));
  });
  each("cr-watcher", function (us) {
    crWatch(us, seen, wcaps);
  });
  if (!CW) purge();
}
/* Dark Gift: 1 more move this turn */
function crFast(us) {
  return us.length &&
    us.every(function (u) {
      return u.gft === G.turn;
    })
    ? 1
    : 0;
}
/* the capital that is easiest to take: few defenders, and not too far */
function crWeakCap(seen, at) {
  var d = crDist([at]);
  return crCaps().sort(function (a, b) {
    return botPow(crMen(seen[a])) + (d[a] || 0) * 0.7 - botPow(crMen(seen[b])) - (d[b] || 0) * 0.7;
  })[0];
}
function crLurk(us, seen, caps) {
  var at = us[0].at,
    hid = crCor(at) && !crHeld(at);
  if (crHeld(at)) return;
  if (CW) {
    /* a jump is one step: a Lurker chooses once, in the first round */
    us = us.filter(function (u) {
      return cwMv(u, 1);
    });
    if (!us.length) return;
    us.forEach(cwStop);
  }
  var near = crNear(at, crPace(us) + crFast(us)).filter(function (n) {
      return !cells[n].dungeon && !crTruce(n) && crPen(n);
    }),
    cap = near.filter(function (n) {
      return cells[n].cap && caps[n] === 0 && botPow(us) >= botPow(crMen(seen[n]));
    })[0];
  if (cap !== undefined) return crJump(us, cap);
  if (hid && !(CW && CW.dry))
    us.slice().forEach(function (u) {
      if (crSnatch(u, near, seen))
        us = us.filter(function (x) {
          return x !== u;
        });
    });
  if (!us.length) return;
  var goal = crWeakCap(seen, at);
  if (goal === undefined) return;
  var dg = crWay([goal]),
    best = near
      .filter(function (n) {
        return !crHeld(n);
      })
      .map(function (n) {
        var by = cells[n].nb.some(crHeld);
        return { n: n, s: (dg[n] === undefined ? 9999 : dg[n]) + (crCor(n) ? 0 : 1.6 + (by ? 2.5 : 0)) };
      })
      .sort(function (a, b) {
        return a.s - b.s || a.n - b.n;
      })[0];
  if (best) crJump(us, best.n);
}
function crSnatch(u, near, seen) {
  var opts = near
    .map(function (n) {
      var g = crMen(seen[n]);
      /* one stranger in a group is enough */
      if (
        G.units.some(function (x) {
          return x.at === n && x.snt && !x.dead;
        })
      )
        return null;
      g = g.filter(function (x) {
        var d = def(x.def);
        return d && !d.elite && x.hp === 1 && !x.on && !x.dice && !hasKw(d, "seaborne");
      });
      return g.length
        ? g.sort(function (a, b) {
            return def(b.def).cost - def(a.def).cost;
          })[0]
        : null;
    })
    .filter(Boolean);
  if (!opts.length) return false;
  var t = opts.sort(function (a, b) {
      return def(b.def).cost - def(a.def).cost;
    })[0],
    /* 1d8, and 1 more for Rampage */
    p = crLives("blood") ? 1 : 0,
    top = Math.max(1 + Math.floor(Math.random() * 8), 1 + Math.floor(Math.random() * 8)) + p;
  if (top < RULES.hit + (kw(t, "tough") ? 1 : 0)) return false;
  t.snt = 1;
  u.dead = true;
  return true;
}
/* before a battle: strangers in the players' groups show themselves */
function crUnmask(at) {
  var foes = at || {};
  if (!at)
    G.units.forEach(function (u) {
      if (!u.dead && u.owner === CRS) foes[u.at] = 1;
    });
  G.units.slice().forEach(function (u) {
    if (!u.snt || !crTeam(u) || !foes[u.at]) return;
    var nm = F[u.owner] ? F[u.owner].name : "",
      n = u.at,
      dn = def(u.def).name;
    u.lrz = 1;
    u.dead = true;
    var l = crSpawn("cr-lurker", n, 1)[0];
    l.moved = true;
    crFx({ k: "unmask", at: [n] });
    log("🥷 One of " + nm + "’s units at " + cells[n].name + " (" + dn + ") was a Lurker all along!");
  });
  purge();
}
function crWatch(us, seen, caps) {
  var at = us[0].at,
    pc = crPace(us) + crFast(us),
    mine = us;
  if (CW)
    us = us.filter(function (u) {
      return cwMv(u, pc);
    });
  if (us.length && !crHeld(at)) {
    var d = {},
      q = [at],
      pace = CW ? pc - cwRec(us[0]).used : pc,
      mates = {};
    d[at] = 0;
    for (var i = 0; i < q.length; i++)
      if (d[q[i]] < pace)
        cells[q[i]].nb.forEach(function (w) {
          if (d[w] !== undefined || cells[w].dungeon || !crPen(w) || crHeld(w) || slBlocker(q[i], w, CRS)) return;
          d[w] = d[q[i]] + 1;
          q.push(w);
        });
    G.units.forEach(function (u) {
      if (!u.dead && u.owner === CRS && crIs(u) && u.def !== "cr-heart" && u.def !== "cr-watcher") mates[u.at] = 1;
    });
    var best = q
      .map(function (n) {
        var prey = 0,
          risk = 0;
        cells[n].nb.forEach(function (w) {
          if (!crMen(seen[w]).length) return;
          if (crCor(w)) prey = 1;
          risk++;
        });
        return {
          n: n,
          s: prey * 6 + (crMay(n) ? 3 : 0) + (mates[n] ? 1.5 : 0) - risk * 2 - (caps[n] === undefined ? 999 : caps[n]) * 0.3 - d[n] * 0.1,
        };
      })
      .sort(function (a, b) {
        return b.s - a.s || a.n - b.n;
      })[0];
    if (best.n !== at) {
      var held = G.units.filter(function (u) {
        return u.pso && !u.dead && u.at === at;
      });
      us = crWalk(us, crWay([best.n], function (w) { return d[w] !== undefined; }), pc);
      if (!us.length) return;
      held.forEach(function (u) {
        if (CW) {
          u.at = us[0].at;
          cwAdd(u, [at, u.at], 0);
        } else {
          u.at = us[0].at;
          u.mv = us[0].mv;
        }
        u.moved = true;
      });
      at = us[0].at;
    }
  }
  /* what it does where it ends */
  if (CW)
    return mine.forEach(function (w) {
      cwAfter("watch", w, 0, function () {
        crWatchEnd([w], w.at);
      });
    });
  crWatchEnd(us, at);
}
function crWatchEnd(us, at) {
  us = us.filter(function (w) {
    return !w.dead && !hasSt(w, "Silenced");
  });
  if (!us.length) return;
  if (crTaint(at)) crFx({ k: "taint", at: [at] });
  us.forEach(function (w) {
    if (!w.dead) crPossess(w);
  });
}
function crPossess(w) {
  var opts = [];
  cells[w.at].nb.forEach(function (n) {
    if (!crCor(n)) return;
    G.units.forEach(function (u) {
      var d = def(u.def);
      if (u.at !== n || !crTeam(u) || crBld(u) || u.dice || u.on || !d || d.elite || crUnseen(u) || (hasKw(d, "seaborne") && !cells[w.at].sea)) return;
      opts.push(u);
    });
  });
  if (!opts.length) return;
  var t = opts.sort(function (a, b) {
      return def(a.def).cost - def(b.def).cost || a.id - b.id;
    })[0],
    from = t.at;
  t.pso = t.owner;
  t.psw = w.id;
  t.owner = CRS;
  /* what it carried stays behind */
  G.units.forEach(function (c) {
    if (c.on === t.id) c.on = 0;
  });
  t.at = w.at;
  t.moved = true;
  t.left = 0;
  t.mv = { s: (G.mvseq = (G.mvseq || 0) + 1), r: [from, w.at], tp: 0 };
  crFx({ k: "possess", at: [w.at], from: from });
  log("🧙 A Watcher at " + cells[w.at].name + " takes a " + def(t.def).name + " from " + F[t.pso].name + ".");
}
/* a dead Watcher lets go of what it took, in the middle of a battle too */
function crReturn() {
  var n = 0;
  G.units.forEach(function (u) {
    if (!u.pso || u.dead) return;
    /* Possession lasts until the turn ends, a Watcher's hold until it dies */
    if (u.pst) {
      if (G.turn <= u.pst) return;
    } else {
      var w = unitById(u.psw);
      if (w && !w.dead && w.owner === CRS) return;
    }
    if (isOff(u.pso)) {
      delete u.pso;
      delete u.pst;
      return;
    }
    u.owner = u.pso;
    delete u.pst;
    delete u.pso;
    delete u.psw;
    n++;
    log("A " + def(u.def).name + " returns to " + F[u.owner].name + ".");
  });
  return n;
}
/* ---- the Wyrm ---- */
/* what it guards: living Hearts, else the god */
function crNests() {
  var hs = crHearts();
  if (hs.length)
    return hs.map(function (h) {
      return { at: h.at, w: h.hp / h.mhp, id: h.uid };
    });
  var g = crGod();
  return g ? [{ at: g.at, w: 0, id: g.id }] : [];
}
/* up to 10 Shades go with a Wyrm */
function crEscort(at) {
  return G.units
    .filter(function (u) {
      return u.def === "cr-shade" && u.at === at && !u.dead && u.owner === CRS && (!CW || !CW.n || CW.n === 1 || CW.brood[u.id]);
    })
    .slice(0, 10);
}
function crWyrms() {
  var nests = crNests();
  if (!nests.length) return;
  var leash = crDist(nests.map(function (x) { return x.at; }));
  crStacks("cr-wyrm").forEach(function (ws) {
    ws.forEach(function (w) {
      if (crHeld(w.at) || !crCan(w)) return;
      var d = crDist([w.at]),
        far = leash[w.at] > 3,
        pc = def("cr-wyrm").move,
        t = nests
          .filter(function (x) {
            return d[x.at] !== undefined && (far || d[x.at] <= 6);
          })
          .sort(function (a, b) {
            return (far ? d[a.at] - d[b.at] : 0) || a.w - b.w || d[a.at] - d[b.at];
          })[0];
      if (!t || d[t.at] <= 1 || !cwMv(w, pc)) return;
      crWalk([w].concat(crEscort(w.at)), crDist([t.at]), CW ? pc : Math.min(pc, d[t.at] - 1), function (n) {
        return !crHeld(n) && (far || leash[n] <= 3);
      });
    });
  });
}
/* before the battles: Wyrms fly to an attacked Heart or god */
function crGuard() {
  crNests()
    .concat(
      crHearts().length && crGod() ? [{ at: crGod().at }] : [],
    )
    .forEach(function (x) {
      if (!crHeld(x.at)) return;
      var near = crNear(x.at, 3);
      crStacks("cr-wyrm").forEach(function (ws) {
        ws.forEach(function (w) {
          if (w.at === x.at || crHeld(w.at) || near.indexOf(w.at) < 0) return;
          var from = w.at,
            us = [w].concat(
              G.units
                .filter(function (u) {
                  return u.def === "cr-shade" && u.at === from && !u.dead && u.owner === CRS;
                })
                .slice(0, 10),
            );
          us.forEach(function (u) {
            u.at = x.at;
          });
          /* they join the defence: not attackers */
          var mv = { s: (G.mvseq = (G.mvseq || 0) + 1), r: [from, x.at], tp: 0 };
          us.forEach(function (u) {
            u.mv = mv;
            u.moved = false;
          });
          log("🐉 A Nightmare Wyrm flies to " + cells[x.at].name + " to guard it.");
        });
      });
    });
}
/* Last Breath waits until no battle is running, so it never breaks into another fight */
function crBreath() {
  var C = G.cr;
  if (
    !C.breath ||
    (G.battles || []).some(function (b) {
      return !b.done;
    })
  )
    return;
  var q = C.breath;
  delete C.breath;
  q.forEach(function (n) {
    crFx({ k: "breath", at: [n] });
    [n].concat(cells[n].nb).forEach(function (w) {
      actSeats().forEach(function (k) {
        if (
          G.units.some(function (u) {
            return u.at === w && u.owner === k && !u.dead && !crBld(u);
          })
        )
          trapHit({ t: "crbreath", o: CRS }, w, k, 1);
      });
    });
  });
}
/* ---- Recruit: free Shades, the Wyrms' broods, then mana ---- */
function crManaMax() {
  return (G.cr.god.st === "walk" ? 20 : 12 + G.cr.hearts.length - crHearts().length);
}
function crPrice(id) {
  return Math.max(1, CRMANA[id] - (crLives("swarms") ? 1 : 0));
}
/* where new minions appear: on a living Heart or on the walking god, unless the team stands there */
function crSpots(shown) {
  var src = crHearts().map(function (h) {
      return h.at;
    }),
    g = crGod();
  if (g) src.push(g.at);
  return src
    .map(function (n) {
      return {
        at: n,
        c: (shown ? crHeldSeen(n) : crHeld(n)) ? [] : [n],
      };
    })
    .filter(function (x) {
      return x.c.length;
    });
}
function crNewFx(l) {
  if (l.length) crFx({ k: "spawn", at: l.map(function (x) { return x[0]; }), d: l.map(function (x) { return x[1]; }) });
}
function crRecruit() {
  crRaise(crBroods(true));
}
/* 5 Shades follow every Wyrm, and 5 that were there become something bigger. Answers with what appeared */
function crBroods(more) {
  var new0 = [];
  /* once a turn, also when the game takes over from a player in the middle of Recruit */
  if (G.cr.brT === G.turn) return new0;
  G.cr.brT = G.turn;
  crStacks("cr-wyrm").forEach(function (ws) {
    ws.forEach(function (w) {
      var sh = G.units.filter(function (u) {
        return u.def === "cr-shade" && u.at === w.at && !u.dead && u.owner === CRS;
      });
      crSpawn("cr-shade", w.at, 5);
      new0.push([w.at, "cr-shade"]);
      if (sh.length >= 5) {
        sh.slice(0, 5).forEach(function (u) {
          u.dead = true;
        });
        var h = Math.random() < 0.5 ? "cr-lurker" : "cr-watcher";
        crSpawn(h, w.at, 1);
        new0.push([w.at, h]);
      }
    });
  });
  purge();
  crManaIn();
  if (!more) crNewFx(new0);
  return new0;
}
function crMenDist(seen) {
  return crDist(
    Object.keys(seen)
      .map(Number)
      .filter(function (n) {
        return crMen(seen[n]).length;
      }),
  );
}
/* n free Shades, spread over the Hearts and the god, close to the team. Answers with their spaces */
function crShades(n) {
  var sp = crSpots(),
    men = crMenDist(crSeen()),
    part = Math.ceil(n / sp.length),
    out = [];
  if (sp.length) for (var left = n; left > 0; left -= part) out.push(crPutAt(sp, "cr-shade", Math.min(part, left), men));
  return out;
}
function crPutAt(sp, id, n, near) {
  var c = sp[CRSEQ++ % sp.length].c.slice().sort(function (a, b) {
    return near[a] - near[b] || a - b;
  })[0];
  crSpawn(id, c, n);
  return c;
}
/* the game's own god: free Shades, then what its mana buys */
function crRaise(new0) {
  var sp = crSpots();
  new0 = new0 || [];
  if (sp.length) {
    var seen = crSeen(),
      men = crMenDist(seen);
    crShades(crFreeSh()).forEach(function (n) {
      new0.push([n, "cr-shade"]);
    });
    crBuy(
      seen,
      function (id, n, near) {
        var c = crPutAt(sp, id, n, near);
        new0.push([c, id]);
        return c;
      },
      men,
      crDist(crCaps()),
    );
  }
  crNewFx(new0);
}
/* the log names what was bought, never the Lurkers: nobody sees those come */
function crSayGain(got) {
  var say = Object.keys(got)
    .filter(function (id) {
      return id !== "cr-lurker";
    })
    .map(function (id) {
      return got[id] + " " + def(id).name + (got[id] === 1 ? "" : "s");
    });
  if (say.length) log("The god’s side gains " + say.join(" and ") + ".");
}
function crBuy(seen, put, men, caps) {
  var C = G.cr,
    /* what it keeps to call the debts in Income */
    kp = Math.min(C.mana, crDebtKeep()),
    m = C.mana - kp,
    got = {},
    nw = crStacks("cr-wyrm").reduce(function (a, s) {
      return a + s.length;
    }, 0),
    buy = function (id, near) {
      m -= crPrice(id);
      got[id] = (got[id] || 0) + 1;
      return put(id, 1, near);
    };
  /* the Wyrm that was shown last turn */
  if (C.omen) {
    var h = crHearts().filter(function (x) {
      return x.at === C.omen.at;
    })[0];
    if (h && m >= crPrice("cr-wyrm")) {
      var c = h.at;
      if (!crHeld(c)) {
        m -= crPrice("cr-wyrm");
        crSpawn("cr-wyrm", c, 1);
        nw++;
        crFx({ k: "wyrm", at: [c] });
        log("🐉 A Nightmare Wyrm appears at " + cells[c].name + ".");
      }
    }
    C.omen = null;
  }
  /* what the players show decides the rest: weak capitals, groups on corruption, strong armies */
  var weak = 0,
    onc = 0,
    top = 0;
  crCaps().forEach(function (n) {
    if (botPow(crMen(seen[n])) < 2.5) weak++;
  });
  Object.keys(seen).forEach(function (n) {
    var us = crMen(seen[n]);
    if (!us.length) return;
    if (crCor(+n)) onc++;
    top = Math.max(top, botPow(us));
  });
  var wat = crStacks("cr-watcher").reduce(function (a, s) {
    return a + s.length;
  }, 0);
  for (var i = 0; i < 12; i++) {
    var opt = [
        ["cr-lurker", 1 + weak * 1.4],
        ["cr-watcher", ((onc * 1.5 + (wat + (got["cr-watcher"] || 0) < G.cr.hearts.length ? 1.2 : 0.1)) * 3) / (3 + Math.max(0, wat - G.cr.n))],
        ["cr-hulk", 0.8 + Math.min(4, top / 5)],
      ].filter(function (o) {
        return m >= crPrice(o[0]);
      }),
      sum = opt.reduce(function (a, o) {
        return a + o[1];
      }, 0);
    if (!opt.length) break;
    var r = Math.random() * sum,
      p = opt[opt.length - 1][0];
    opt.some(function (o) {
      r -= o[1];
      if (r <= 0) {
        p = o[0];
        return true;
      }
    });
    buy(p, p === "cr-watcher" ? men : caps);
  }
  C.mana = m + kp;
  crSayGain(got);
  /* the next Wyrm is announced a turn ahead, at the Heart that needs it most */
  var hs = crHearts();
  if (G.turn + 1 >= CRWYRM && nw < hs.length && crManaMax() >= crPrice("cr-wyrm") && crCount() + hs.length >= crPrice("cr-wyrm")) {
    var hh = hs.slice().sort(function (a, b) {
      return a.hp / a.mhp - b.hp / b.mhp || Math.random() - 0.5;
    })[0];
    C.omen = { at: hh.at, t: G.turn + 1 };
  }
}
/* in-place hook of conquest(): corrupted spaces and a teammate's land never change hands */
function crKeep(c, n) {
  return crOn() && (crCor(n) || (isSeat(c.owner) && !isOff(c.owner)));
}
