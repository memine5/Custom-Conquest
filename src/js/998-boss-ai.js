/* ===== Request EU: boss behaviours =====
   Each boss moves in its own way. baiLair(L,u,c) is called by bossMoveOne (998-world-bosses.js) and picks the boss's goal in its lair;
   baiChase(L,u,q,goal) is called by bbMove (998-big-boss.js) while the Worldbound boss chases seat q. Both return null (= the old rule)
   or { goal, mv, free, ok, go, pass }. The Worldbound mechanics (smoke trail, traps next to it, Seer casts, Hoarder gold, Rot range,
   copies) and the Crypt Sovereign's minions are wrappers at the end. */
/* player-facing text: how each boss acts in its lair, and what it does as the Worldbound boss */
var BAIDESC = {
  stone: ["Sits where its shield holds the most enemy units in place. Once the shield is broken, it charges the nearest group.", "Heads for the capital and halts while enemy units are within its shield range, so they cannot leave."],
  sleet: ["Stays away from the edges of its lair and lets its converted units do the damage.", "Moves over sea spaces and halts while enemy units are within 2 spaces, so its converted units strike first."],
  smoke: ["Stays within 3 moves of the edge of its lair and attacks the weakest group inside.", "Covers every space it moves through, and the spaces next to them, with smoke. Attacks the weakest group of its target."],
  spark: ["Only attacks units on an ignited space. With none, it flies over the nearest group to ignite its space and attacks on the next move.", "Flies over the nearest group to ignite its space, then attacks it on the next move."],
  nature: ["Does not move unless units trigger one of its traps, then attacks them.", "Plants a trap on a space next to it each turn. Walks around the target\u2019s homeland to trap it before attacking."],
  stars: ["Weaves around its lair, walking from star to star and placing a new star each turn.", "Walks towards the capital, placing a star on each space it leaves to form a constellation trail."],
  beast: ["Hunts the weakest group near its lair with its guardians beside it.", "Chases the closest group of its target and attacks on arrival."],
  chord: ["Waits on an edge space and strikes the nearest group.", "Dances around the units in its way, sidestepping them while it chases its target."],
  oath: ["Holds its lair and attacks only the kingdom it has vowed to fight.", "Walks to the closest unit of its target and attacks on arrival. Ignores units from other kingdoms. Its target is also its Vow."],
  pact: ["Waits on the middle of its lair and attacks the weakest group.", "Blinks next to the closest unit of its target, then attacks. Every 2 turns it gives the target a Demand with no Boon, only a Bane if failed."],
  eclipse: ["Waits in its lair by Day and advances on enemy groups at Night.", "Only moves at Night."],
  arcana: ["Stays as far from enemy units as it can.", "Casts twice at the start of Combat on enemy units within 2 spaces: one Meteor shower, and a second Meteor shower or a Shooting star on a durable unit. Keeps enemies at 2 spaces while it creeps towards their capital."],
  forge: ["Patrols a loop around the edge of its lair.", "Patrols a path chosen by the player who sent it."],
  fate: ["Moves to a random space of its lair every turn.", "Reads its target\u2019s move plans and moves to the capital while avoiding the spaces they plan to enter."],
  illusion: ["Backs away from enemy units but stays within reinforce range of its copies. It joins fights only through Reflect.", "Two copies stand on different spaces next to it. Each turn it has a 25% chance to hide in a nearby group, leaving a copy behind."],
  momentum: ["Beelines for the nearest enemy group.", "Goes straight for the capital, dodging around enemy units."],
  blood: ["Only attacks groups it can beat, starting with the weakest.", "Hunts the weakest groups until it is fully healed, then heads for the capital. Hunts again when its HP is low."],
  greed: ["Only attacks groups it can beat and flees from stronger ones. It can retreat from a battle when outnumbered.", "Enemy players pay 1g for every unit it destroys, and it steals 5g a turn from the owner of its space. The gold goes to the player who sent it. Only attacks when it can win, and holds enemy spaces."],
  undead: ["Stays in the middle and sends its minions out first. It raises a Wizard and a Fighter each Recruit phase and joins only to finish survivors.", "Raises 1 Wizard, 1 Fighter and 5 Foot Soldiers each Recruit phase and sends them ahead. Rot works in its space and the spaces next to it."],
};
var BAIUNSET;
/* enemy groups (units of seats that fight the boss), by space */
function baiGroups(ok, seat) {
  var by = {};
  G.units.forEach(function (x) {
    if (x.owner === 9 || x.dead || x.cd || x.ph || x.stow || !isSeat(x.owner) || !foe(9, x.owner)) return;
    if (seat && x.owner !== seat) return;
    if (ok && !ok(x.at)) return;
    (by[x.at] = by[x.at] || []).push(x);
  });
  return Object.keys(by).map(function (n) {
    return { at: +n, us: by[n], pow: botPow(by[n]) };
  });
}
function baiDeck(u) {
  return isBoss(u) ? BOSSPOOL[BOSSDEFS[u.def].bi].dk : "";
}
/* hop distance from the nearest of several spaces */
function baiFrom(srcs, ok, sea) {
  var d = {},
    q = [];
  srcs.forEach(function (s) {
    if (d[s] === undefined) {
      d[s] = 0;
      q.push(s);
    }
  });
  for (var i = 0; i < q.length; i++)
    cells[q[i]].nb.forEach(function (w) {
      if (d[w] !== undefined || (ok && !ok(w)) || (!sea && cells[w].sea)) return;
      d[w] = d[q[i]] + 1;
      q.push(w);
    });
  return d;
}
/* the reachable space farthest from every given enemy space (within the boss's move) */
function baiFlee(c, u, foes, keep) {
  var fd = baiFrom(foes, c.free ? null : c.inb, true),
    best = u.at,
    bs = fd[u.at] === undefined ? 99 : fd[u.at];
  Object.keys(c.dist).forEach(function (n) {
    n = +n;
    if (c.dist[n] > c.mv || (keep && !keep(n))) return;
    var s = fd[n] === undefined ? 99 : fd[n];
    if (s > bs || (s === bs && c.dist[n] < c.dist[best])) {
      bs = s;
      best = n;
    }
  });
  return best;
}
function baiEdge(L) {
  return L.cells.filter(function (n) {
    return cells[n].nb.some(function (w) {
      return L.cells.indexOf(w) < 0;
    });
  });
}
function baiIgnited(n) {
  var f = G.fx;
  return !!(f && f.ign && f.ign.some(function (x) {
    return x.at === n && G.turn <= x.u;
  }));
}
function baiLight(n) {
  if (!cells[n].sea && typeof spIgnite === "function" && !baiIgnited(n)) spIgnite(n, 9, 3);
}
/* lair of seat's group: the weakest, strongest, nearest */
function baiPick(gs, c, how) {
  var best = null;
  gs.forEach(function (g) {
    if (c.dist[g.at] === undefined && !c.free) return;
    var s = how === "weak" ? -g.pow : how === "near" ? -(c.dist[g.at] === undefined ? 99 : c.dist[g.at]) : g.pow;
    if (!best || s > best.s) best = { s: s, g: g };
  });
  return best && best.g;
}
/* fly over a group: light its space and stop next to it, so the attack comes next move */
function baiFly(u, g) {
  /* once per move */
  if (cwFirst(u)) baiLight(g.at);
  var fd = bossHops(u.at, null, true),
    near = cells[g.at].nb
      .filter(function (n) {
        return fd[n] !== undefined && !cells[n].dungeon && !G.units.some(function (x) {
          return x.at === n && !x.dead && !x.cd && isSeat(x.owner) && foe(9, x.owner);
        });
      })
      .sort(function (a, b) {
        return fd[a] - fd[b] || a - b;
      });
  return { goal: near.length ? near[0] : u.at, free: true, pass: baiLight };
}
var BAI = {
  stone: {
    lair: function (L, u, c) {
      var gs = baiGroups(c.inb);
      if (!(u.sh > 0)) {
        var t = baiPick(gs, c, "near");
        return t ? { goal: t.at } : null;
      }
      /* sit where the shield (its space and the spaces next to it) holds the most units */
      var best = u.at,
        bn = -1;
      Object.keys(c.dist).forEach(function (n) {
        n = +n;
        var cov = [n].concat(cells[n].nb),
          cnt = 0;
        gs.forEach(function (g) {
          if (cov.indexOf(g.at) >= 0) cnt += g.us.length;
        });
        if (cnt > bn || (cnt === bn && c.dist[n] < c.dist[best])) {
          bn = cnt;
          best = n;
        }
      });
      return { goal: bn > 0 ? best : u.at };
    },
    chase: function (L, u, q, goal) {
      var cov = [u.at].concat(cells[u.at].nb),
        held = baiGroups(null, q).some(function (g) {
          return cov.indexOf(g.at) >= 0;
        });
      return u.sh > 0 && held ? { stay: true } : null;
    },
  },
  sleet: {
    lair: function (L, u, c) {
      /* far from the edges: the deepest lair space */
      var ed = baiFrom(baiEdge(L), function (w) {
          return L.cells.indexOf(w) >= 0;
        }, true),
        best = u.at;
      Object.keys(c.dist).forEach(function (n) {
        n = +n;
        if ((ed[n] || 0) > (ed[best] || 0) || ((ed[n] || 0) === (ed[best] || 0) && c.dist[n] < c.dist[best])) best = n;
      });
      return { goal: best };
    },
    chase: function (L, u, q, goal) {
      /* over the sea, and halts while enemy units are within 2 spaces so the converted units strike first */
      var near = baiFrom([u.at], null, true),
        close = baiGroups(null, q).some(function (g) {
          return near[g.at] !== undefined && near[g.at] <= 2;
        });
      if (close) return { stay: true };
      return { ok: function (n) {
        return cells[n].sea || n === goal;
      } };
    },
  },
  smoke: {
    lair: function (L, u, c) {
      var t = baiPick(baiGroups(c.inb), c, "weak");
      if (t) return { goal: t.at };
      var ed = baiEdge(L),
        fd = baiFrom(ed, function (w) {
          return L.cells.indexOf(w) >= 0;
        }, true);
      return (fd[u.at] || 0) > 3 ? { goal: ed[0] } : { goal: u.at };
    },
    chase: function (L, u, q) {
      var gs = baiGroups(null, q),
        fd = bossHops(u.at, null, true),
        t = null;
      gs.forEach(function (g) {
        if (fd[g.at] === undefined) return;
        if (!t || g.pow < t.pow) t = g;
      });
      return t ? { goal: t.at } : null;
    },
  },
  spark: {
    /* only attacks units standing on an ignited space; otherwise it flies over the group (lighting its space) and attacks on the next move */
    lair: function (L, u, c) {
      var gs = baiGroups(c.inb).filter(function (g) {
          return c.mine >= 1.15 * g.pow;
        }),
        lit = gs.filter(function (g) {
          return baiIgnited(g.at);
        }),
        t = baiPick(lit, c, "strong");
      if (t) return { goal: t.at, free: true, pass: baiLight };
      t = baiPick(gs, c, "near");
      return t ? baiFly(u, t) : { goal: u.at };
    },
    chase: function (L, u, q) {
      var fd = bossHops(u.at, null, true),
        t = null;
      baiGroups(null, q).forEach(function (g) {
        if (fd[g.at] !== undefined && (!t || fd[g.at] < fd[t.at])) t = g;
      });
      if (!t) return null;
      return baiIgnited(t.at) ? { goal: t.at, free: true, pass: baiLight } : baiFly(u, t);
    },
  },
  nature: {
    lair: function (L, u, c) {
      var tg = L.trg;
      if (!tg || G.turn - tg.turn > 1) return { goal: u.at };
      var hit = baiGroups(null).some(function (g) {
        return g.at === tg.at;
      });
      return { goal: hit && c.dist[tg.at] !== undefined ? tg.at : u.at };
    },
    chase: function (L, u, q) {
      var cap = cells.findIndex(function (x) {
          return x.cap === q;
        }),
        home = [cap].concat(cells[cap].nb),
        border = [];
      home.forEach(function (h) {
        cells[h].nb.forEach(function (w) {
          if (home.indexOf(w) < 0 && border.indexOf(w) < 0 && !cells[w].sea && !cells[w].dungeon) border.push(w);
        });
      });
      var open = border.filter(function (n) {
          return !(G.traps || []).some(function (t) {
            return t.o === 9 && t.at === n;
          });
        }),
        fd = bossHops(u.at, null, true);
      if (!open.length) return { goal: cap };
      open.sort(function (a, b) {
        return (fd[a] === undefined ? 99 : fd[a]) - (fd[b] === undefined ? 99 : fd[b]) || a - b;
      });
      return { goal: open[0], go: true };
    },
  },
  arcana: {
    lair: function (L, u, c) {
      var gs = baiGroups(c.inb);
      if (!gs.length) return { goal: u.at };
      return { goal: baiFlee(c, u, gs.map(function (g) {
        return g.at;
      }), function (n) {
        return L.cells.indexOf(n) >= 0;
      }) };
    },
    chase: function (L, u, q, goal) {
      var gs = baiGroups(null, q).map(function (g) {
          return g.at;
        }),
        fd = baiFrom(gs, null, true),
        mine = fd[u.at] === undefined ? 99 : fd[u.at];
      if (mine <= 2) {
        /* too close: step back, keeping the enemies at 2 spaces */
        var d0 = bossHops(u.at, null, true),
          best = u.at;
        cells[u.at].nb.forEach(function (n) {
          if (d0[n] !== undefined && (fd[n] === undefined ? 99 : fd[n]) > (fd[best] === undefined ? 99 : fd[best])) best = n;
        });
        return { goal: best, mv: 1 };
      }
      return { mv: 1 };
    },
  },
  forge: {
    lair: function (L, u, c) {
      var ring = baiEdge(L)
          .filter(function (n) {
            return !cells[n].sea || L.sea;
          })
          .sort(function (a, b) {
            var m = L.cells.reduce(function (s, n) {
                return [s[0] + cells[n].p[0] / L.cells.length, s[1] + cells[n].p[1] / L.cells.length];
              }, [0, 0]),
              an = function (n) {
                return Math.atan2(cells[n].p[1] - m[1], cells[n].p[0] - m[0]);
              };
            return an(a) - an(b);
          });
      if (!ring.length) return null;
      return baiPatrol(u, ring, c);
    },
    chase: function (L, u, q) {
      var p = G.bs && G.bs.path;
      if (!p || !p.length) return null;
      return baiPatrol(u, p, null, true);
    },
  },
  fate: {
    lair: function (L, u, c) {
      var rs = Object.keys(c.dist)
        .map(Number)
        .filter(function (n) {
          return n !== u.at;
        });
      /* one random space per move, chosen when Plan starts */
      if (u.rgT !== G.turn || u.rg === u.at || c.dist[u.rg] === undefined) u.rg = rs.length ? rs[Math.floor(Math.random() * rs.length)] : u.at;
      u.rgT = G.turn;
      return { goal: u.rg };
    },
    chase: function (L, u, q, goal) {
      /* reads the target's plans and keeps off the spaces they mean to enter and the spaces they stand on */
      var avoid = {};
      (G.plans || []).forEach(function (p) {
        if (p.o !== q) return;
        planStepsOf(p).forEach(function (n) {
          avoid[n] = 1;
        });
      });
      G.units.forEach(function (x) {
        if (x.owner === q && !x.dead && !x.cd) avoid[x.at] = 1;
      });
      return { ok: function (n) {
        return !avoid[n] || n === goal;
      } };
    },
  },
  momentum: {
    lair: function (L, u, c) {
      var t = baiPick(baiGroups(c.inb), c, "near");
      return t ? { goal: t.at } : null;
    },
    chase: function (L, u, q, goal) {
      var foe = {};
      baiGroups().forEach(function (g) {
        foe[g.at] = 1;
      });
      return { go: true, ok: function (n) {
        return !foe[n] || n === goal;
      } };
    },
  },
  blood: {
    lair: function (L, u, c) {
      var t = baiPick(baiGroups(c.inb).filter(function (g) {
        return c.mine >= 1.15 * g.pow;
      }), c, "weak");
      return t ? { goal: t.at } : null;
    },
    chase: function (L, u, q, goal) {
      var full = u.hp >= (u.mhp || 0),
        low = u.hp < 0.5 * (u.mhp || 1);
      if (low) u.hunt = 1;
      else if (full) u.hunt = 0;
      if (!u.hunt) return null;
      var fd = bossHops(u.at, null, true),
        t = null;
      baiGroups(null, q).forEach(function (g) {
        if (fd[g.at] === undefined) return;
        if (!t || g.pow < t.pow) t = g;
      });
      return t ? { goal: t.at } : null;
    },
  },
  greed: {
    lair: function (L, u, c) {
      var gs = baiGroups(c.inb),
        near = baiFrom([u.at], null, true),
        threat = gs.filter(function (g) {
          return near[g.at] !== undefined && near[g.at] <= 2 && g.pow > c.mine;
        });
      if (threat.length)
        return { goal: baiFlee(c, u, threat.map(function (g) {
          return g.at;
        }), function (n) {
          return L.cells.indexOf(n) >= 0;
        }) };
      var t = baiPick(gs.filter(function (g) {
        return c.mine >= 1.15 * g.pow;
      }), c, "weak");
      return t ? { goal: t.at } : null;
    },
    chase: function (L, u, q, goal) {
      var mine = bossPow(u),
        gs = baiGroups(null, q),
        near = baiFrom([u.at], null, true),
        threat = gs.filter(function (g) {
          return near[g.at] !== undefined && near[g.at] <= 2 && g.pow > mine;
        });
      if (threat.length) {
        var fd = baiFrom(threat.map(function (g) {
            return g.at;
          }), null, true),
          best = u.at;
        cells[u.at].nb.forEach(function (n) {
          if ((fd[n] || 0) > (fd[best] || 0)) best = n;
        });
        return { goal: best };
      }
      var t = null,
        d0 = bossHops(u.at, null, true);
      gs.forEach(function (g) {
        if (d0[g.at] === undefined || mine < 1.15 * g.pow) return;
        if (!t || g.pow < t.pow) t = g;
      });
      /* stays in enemy spaces: with nothing to attack it holds a space the target owns */
      if (t) return { goal: t.at };
      if (cells[u.at].owner === q) return { stay: true };
      return null;
    },
  },
  undead: {
    lair: function (L, u, c) {
      var mn = baiMinions(L);
      if (mn.length) return { goal: L.mid };
      return null;
    },
    chase: function (L, u, q, goal) {
      var i = G.bs.lairs.indexOf(L);
      if (!baiMinions(L).length) return null;
      var foe = {};
      baiGroups().forEach(function (g) {
        foe[g.at] = 1;
      });
      /* the minions go in first: the boss halts before a group until they have fought */
      return { ok: function (n) {
        return !foe[n];
      } };
    },
  },
  illusion: {
    lair: function (L, u, c) {
      var gs = baiGroups(c.inb);
      if (!gs.length) return { goal: u.at };
      var cps = G.units.filter(function (x) {
          return x.ph && isBoss(x) && !x.dead && x.lair === u.lair;
        }),
        cd = baiFrom(cps.map(function (x) {
          return x.at;
        }), function (w) {
          return L.cells.indexOf(w) >= 0;
        }, true);
      return { goal: baiFlee(c, u, gs.map(function (g) {
        return g.at;
      }), function (n) {
        return cps.length ? cd[n] !== undefined && cd[n] <= 2 : true;
      })};
    },
    chase: function (L, u, q) {
      return null;
    },
  },
};
/* a patrol: u.pi is the index of the next space of the loop */
function baiPatrol(u, ring, c, free) {
  var i = u.pi || 0;
  if (u.at === ring[i % ring.length]) i++;
  u.pi = i % ring.length;
  return { goal: ring[u.pi], free: !!free };
}
function baiLair(L, u, c) {
  var dk = baiDeck(u),
    a = BAI[dk];
  if (!a || !a.lair) return null;
  try {
    return a.lair(L, u, c) || null;
  } catch (e) {
    return null;
  }
}
function baiChase(L, u, q, goal) {
  var a = BAI[baiDeck(u)];
  if (!a || !a.chase) return null;
  try {
    return a.chase(L, u, q, goal) || null;
  } catch (e) {
    return null;
  }
}
/* ---- Crypt Sovereign: minions (a Wizard and a Fighter each Recruit phase, plus 5 Foot Soldiers while it is the Worldbound boss) ---- */
function baiMinions(L) {
  var i = G.bs.lairs.indexOf(L);
  return G.units.filter(function (x) {
    return x.mn === i && !x.dead && !x.cd;
  });
}
function baiSummon() {
  if (!G || !G.bs) return;
  G.bs.lairs.forEach(function (L, i) {
    var u = bossUnit(L);
    if (!u || baiDeck(u) !== "undead" || u.dead) return;
    var big = typeof wbBig === "function" && wbBig(u),
      list = ["wizard", "fighter"].concat(big ? ["foot", "foot", "foot", "foot", "foot"] : []);
    if (baiMinions(L).length > 40) return;
    list.forEach(function (id) {
      var d = def(id);
      if (!d) return;
      var m = addUnit(id, bossSide(u), u.at);
      if (bossSide(u) !== 9) m.ag = 1;
      m.hp = d.hp;
      m.left = 0;
      m.mn = i;
    });
    log("☠️ " + L.nm + " raises " + list.length + " minions at " + cells[u.at].name + ".");
  });
}
function baiMinionMove(L, chasing, q) {
  var u = bossUnit(L),
    i = G.bs.lairs.indexOf(L);
  if (!u) return;
  var inb = function (w) {
      return chasing || L.cells.indexOf(w) >= 0;
    },
    gs = baiGroups(inb, chasing ? q : 0);
  baiMinions(L).forEach(function (m) {
    var d = def(m.def),
      mv = Math.max(1, d ? d.move : 1),
      fd = bossHops(m.at, chasing ? null : inb, false),
      t = null;
    gs.forEach(function (g) {
      if (fd[g.at] === undefined) return;
      if (!t || fd[g.at] < fd[t.at]) t = g;
    });
    if (!t || t.at === m.at) return;
    var dg = bossHops(t.at, chasing ? null : inb, false),
      route = [m.at];
    mv = cwMv(m, mv);
    for (var s = 0; s < mv && m.at !== t.at; s++) {
      var nx = cells[m.at].nb
        .filter(function (w) {
          return dg[w] !== undefined && inb(w);
        })
        .sort(function (a, b) {
          return dg[a] - dg[b] || a - b;
        })[0];
      if (nx === undefined || dg[nx] >= dg[m.at]) break;
      m.at = nx;
      route.push(nx);
      if (gs.some(function (g) {
        return g.at === nx;
      })) {
        cwStop(m);
        break;
      }
    }
    if (route.length > 1) bossGlide(m, route);
  });
}
/* ---- Gilded Hoarder: retreats from a battle where it is outnumbered ---- */
function baiRetreat(b) {
  if (!G || !G.bs || !b || b.done || b.round < 1) return;
  var inb = inB(b),
    h = inb.filter(function (x) {
      return isBoss(x) && !x.dead && baiDeck(x) === "greed" && !x.ph;
    })[0];
  if (!h) return;
  var mine = inb.filter(function (x) {
      return x.owner === 9;
    }),
    foes = inb.filter(function (x) {
      return foe(9, x.owner) && isSeat(x.owner);
    });
  if (!foes.length || !(botPow(mine) < 0.75 * botPow(foes))) return;
  var L = G.bs.lairs[h.lair],
    big = L && L.big,
    op = cells[h.at].nb.filter(function (n) {
      if (cells[n].dungeon || (cells[n].sea && !kw(h, "amphibious") && !kw(h, "flying"))) return false;
      if (!big && L && L.cells.indexOf(n) < 0) return false;
      return !G.units.some(function (x) {
        return x.at === n && !x.dead && !x.cd && foe(9, x.owner);
      });
    });
  if (!op.length) return;
  var r = 1 + Math.floor(Math.random() * 6);
  if (r < 4) {
    log("🪙 " + L.nm + " tries to retreat but fails (rolled " + r + ").");
    return;
  }
  var to = op[Math.floor(Math.random() * op.length)],
    from = h.at;
  h.at = to;
  h.moved = true;
  bossGlide(h, [from, to]);
  log("🪙 " + L.nm + " retreats from " + cells[from].name + " to " + cells[to].name + " (rolled " + r + ").");
}
/* ---- Comet Seer as the Worldbound boss: two casts at the start of Combat on enemy units within 2 spaces ---- */
function baiSeerCast(L, u) {
  /* with figures all its meteors and stars of this moment are one scene (998-ability-hooks) */
  var ab = (ABSKY = abNote("fallingsky", { at: u.at, o: u.owner, d: u.def, to: [] }));
  var fd = bossHops(u.at, null, true),
    tg = function (dur) {
      var ns = [];
      Object.keys(fd).forEach(function (n) {
        n = +n;
        if (fd[n] > 2) return;
        var us = G.units.filter(function (x) {
          return x.at === n && !x.dead && !x.cd && bossFoe(bossSide(u), x.owner) && !isCastle(x) && (!dur || x.hp > 1);
        });
        if (us.length) ns.push([n, us]);
      });
      return ns.length ? ns[Math.floor(Math.random() * ns.length)] : null;
    },
    meteor = function () {
      var p = tg(false);
      if (!p) return;
      var n = p[0],
        h = 1 + Math.floor(Math.random() * 4);
      log("☄️ " + L.nm + " calls a meteor shower down on " + cells[n].name + " for " + h + ".");
      try {
        fxQueue("stars-meteor-shower", [n], undefined, { q: { s_hit: n }, x: { h: h, hf: 0, spl: [] }, ab: ab });
      } catch (e) {}
      var os = [];
      p[1].forEach(function (x) {
        if (os.indexOf(x.owner) < 0) os.push(x.owner);
      });
      abHits(ab, n, function () {
        os.forEach(function (o) {
          trapHit({ o: bossSide(u), t: "s-meteor" }, n, o, h);
        });
      });
    },
    star = function () {
      var p = tg(true);
      if (!p) return false;
      var n = p[0],
        h = 1 + Math.floor(Math.random() * 4);
      log("🌠 " + L.nm + " calls a shooting star down on " + cells[n].name + " for " + h + ".");
      try {
        fxQueue("stars-shooting-star", [n], undefined, { q: { s_hit: n }, x: { h: h }, ab: ab });
      } catch (e) {}
      var ids = p[1].filter(function (x) {
          return x.hp > 1;
        }),
        os = [];
      ids.forEach(function (x) {
        if (os.indexOf(x.owner) < 0) os.push(x.owner);
      });
      abHits(ab, n, function () {
        os.forEach(function (o) {
          trapHit({ o: bossSide(u), t: "s-star" }, n, o, h, 2, false, ids.filter(function (x) {
            return x.owner === o;
          }).map(function (x) {
            return x.id;
          }));
        });
      });
      return true;
    };
  meteor();
  if (Math.random() < 0.5 || !star()) meteor();
  try {
    saSides();
  } catch (e) {}
}

/* Rust Colossus: the player who sends it picks the loop it patrols */
function baiPathOpen(k, q) {
  var cap = cells.findIndex(function (x) {
    return x.cap === q;
  });
  if (cap < 0) return;
  chcOpen(k, "bbpath", "⚙️ Rust Colossus", "Choose the path the Worldbound boss patrols along.", [
    { v: 1, name: "Ring around their capital", tag: "Patrol", text: "It circles the spaces next to " + F[q].name + "’s capital." },
    { v: 2, name: "Line to their capital", tag: "Patrol", text: "It walks to " + F[q].name + "’s capital and back, again and again." },
  ]);
}
CHCRUN.bbpath = function (k, o) {
  var L = bbLair(),
    u = L && bossUnit(L),
    q = L && L.chs;
  if (!u || !q) return "";
  var cap = cells.findIndex(function (x) {
    return x.cap === q;
  });
  if (cap < 0) return "";
  if (+o.v === 1) {
    var mid = cells[cap].p,
      ring = cells[cap].nb
        .filter(function (n) {
          return !cells[n].sea && !cells[n].dungeon;
        })
        .sort(function (a, b) {
          return Math.atan2(cells[a].p[1] - mid[1], cells[a].p[0] - mid[0]) - Math.atan2(cells[b].p[1] - mid[1], cells[b].p[0] - mid[0]);
        });
    G.bs.path = ring.length ? ring : null;
  } else {
    var d = bossHops(cap, null, true),
      route = [u.at],
      at = u.at;
    for (var i = 0; i < 40 && at !== cap && d[at] !== undefined; i++) {
      var nx = cells[at].nb
        .filter(function (w) {
          return d[w] !== undefined;
        })
        .sort(function (a, b) {
          return d[a] - d[b] || a - b;
        })[0];
      if (nx === undefined || d[nx] >= d[at]) break;
      at = nx;
      route.push(nx);
    }
    G.bs.path = route.concat(route.slice(0, -1).reverse().slice(0, -1));
  }
  u.pi = 0;
  return "";
};
(function () {
  /* lair walk of the minions and the boss's goal are handled in bossMoveOne; here: the minions' own move */
  var mo = bossMoveOne;
  bossMoveOne = function (L) {
    var r = mo.apply(this, arguments);
    try {
      var u = bossUnit(L);
      if (u && baiDeck(u) === "undead") baiMinionMove(L, !!(L.big && u.ch), u.ch);
    } catch (e) {}
    return r;
  };
  /* Recruit phase: Crypt Sovereign raises minions */
  var np = nextPhase;
  nextPhase = function () {
    var p0 = G && G.ph,
      t0 = G && G.turn,
      r = np.apply(this, arguments);
    try {
      if (G && G.bs && (G.ph !== p0 || G.turn !== t0) && PH[G.ph] === "Recruit") baiSummon();
    } catch (e) {}
    return r;
  };
  /* which lair a trap sprung in: Briar Mother only moves to units that trigger its traps */
  var tt = trigTraps;
  trigTraps = function (n, seat) {
    try {
      (G.traps || []).forEach(function (t) {
        if (t.at === n && (t.o === 9 || t.bl) && cells[n].lair && foe(t.o, seat)) G.bs.lairs[cells[n].lair - 1].trg = { at: n, turn: G.turn };
      });
    } catch (e) {}
    return tt.apply(this, arguments);
  };
  /* the boss minions go with the boss */
  var cu = bossCleanUp;
  bossCleanUp = function () {
    cu.apply(this, arguments);
    try {
      G.bs.lairs.forEach(function (L, i) {
        if (bossUnit(L)) return;
        G.units.forEach(function (x) {
          if (x.mn === i) x.dead = true;
        });
      });
    } catch (e) {}
  };
  var bs0 = bbSend;
  bbSend = function (k, q) {
    bs0.apply(this, arguments);
    try {
      var L = bbLair(),
        u = L && bossUnit(L);
      G.bs.path = null;
      if (u && baiDeck(u) === "forge" && !isBot(k)) baiPathOpen(k, q);
    } catch (e) {}
  };
  /* hover text */
  var bt = bossTipDef;
  bossTipDef = function (u, d) {
    var o = bt.apply(this, arguments);
    try {
      if (o && isBoss(u) && BAIDESC[baiDeck(u)]) {
        var t = BAIDESC[baiDeck(u)];
        var bl = G.bs && u.lair !== undefined ? G.bs.lairs[u.lair] : null;
        /* a home boss follows its owner's choice (998-boss-tips), a dungeon boss never moves */
        if (bl && bl.home) return o;
        o = Object.assign({}, o);
        o.kw = (o.kw || []).concat([{ n: "Behaviour", d: bl && bl.dd !== undefined ? "Never leaves its dungeon space." : bl && bl.chs ? t[1] : t[0] }]);
      }
    } catch (e) {}
    return o;
  };
  /* Gilded Hoarder retreats */
  var fr = fightRound;
  fightRound = function (b) {
    try {
      baiRetreat(b);
    } catch (e) {}
    return fr.apply(this, arguments);
  };
  /* ---- Worldbound mechanics ---- */
  var gl = bossGlide;
  bossGlide = function (u, route, from) {
    gl.apply(this, arguments);
    try {
      /* Veiled Stalker: covers every space it moves through and the spaces next to them with smoke */
      if (!(CW && CW.dry) && typeof wbBig === "function" && wbBig(u) && baiDeck(u) === "smoke")
        route.forEach(function (n) {
          smCover(bossSide(u), n);
          cells[n].nb.forEach(function (w) {
            smCover(bossSide(u), w);
          });
        });
    } catch (e) {}
  };
  var nt = bossNewTurn;
  bossNewTurn = function () {
    var r = nt.apply(this, arguments);
    try {
      var L = typeof bbLair === "function" ? bbLair() : null,
        u = L && bossUnit(L);
      if (u && wbBig(u)) {
        var dk = baiDeck(u);
        if (dk === "smoke") {
          smCover(bossSide(u), u.at);
          cells[u.at].nb.forEach(function (w) {
            smCover(bossSide(u), w);
          });
        }
        if (dk === "nature") {
          /* Briar Mother plants a trap on a space next to it as well */
          var free = cells[u.at].nb.filter(function (n) {
            return !cells[n].sea && !cells[n].dungeon && !(G.traps || []).some(function (t) {
              return t.at === n && t.o === bossSide(u);
            });
          });
          if (free.length) {
            G.traps = G.traps || [];
            G.traps.push({ id: G.nid++, t: BOSSTRAPS[Math.floor(Math.random() * BOSSTRAPS.length)], o: bossSide(u), bl: L.nm, at: free[Math.floor(Math.random() * free.length)], hid: true });
          }
        }
        if (dk === "greed" && L.css) {
          /* it steals 5g from the kingdom that holds its space and gives it to the kingdom that sent it */
          var ow = cells[u.at].owner;
          if (ow && ow !== L.css && isSeat(ow) && !isOff(ow)) {
            var s = Math.min(5, G.gold[ow] || 0);
            if (s > 0) {
              G.gold[ow] -= s;
              G.gold[L.css] += s;
              log("🪙 " + L.nm + " steals " + s + "g from " + F[ow].name + " and gives it to " + F[L.css].name + ".");
            }
          }
        }
      }
    } catch (e) {}
    return r;
  };
  /* Gilded Hoarder (Worldbound): enemy players pay 1g for every unit of theirs it destroys; the gold goes to the kingdom that sent it */
  var dh = dealHit;
  dealHit = function (x, t) {
    var hp0 = t ? t.hp : 0,
      r = dh.apply(this, arguments);
    try {
      if (x && t && isBoss(x) && bossFoe(bossSide(x), t.owner) && hp0 > 0 && (t.hp <= 0 || t.dead) && typeof wbBig === "function" && wbBig(x) && baiDeck(x) === "greed") {
        var L = G.bs.lairs[x.lair],
          pay = Math.min(1, G.gold[t.owner] || 0);
        if (pay > 0) {
          G.gold[t.owner] -= pay;
          var rc = L && L.css ? L.css : x.hb ? x.owner : 0;
          if (isSeat(rc)) G.gold[rc] += pay;
        }
      }
    } catch (e) {}
    return r;
  };
  /* Crypt Sovereign (Worldbound): Rot works in its space and the spaces next to it */
  var mt = madTier;
  madTier = function (b, u, f) {
    var r = mt.apply(this, arguments);
    try {
      if (u && isSeat(u.owner) && b && r === f && G && G.bs) {
        var bu = G.bs.lairs.map(function (L) {
          return bossUnit(L);
        }).filter(function (x) {
          return x && wbBig(x) && baiDeck(x) === "undead" && bossFoe(bossSide(x), u.owner) && !hasSt(x, "Silenced") && (x.at === b.at || cells[x.at].nb.indexOf(b.at) >= 0);
        })[0];
        if (bu && !priClean(u)) {
          abB("rot", bu, u);
          var i = MADTIERS.indexOf(f);
          if (i >= 0) return MADTIERS[Math.min(MADTIERS.length - 1, i + 1)];
        }
      }
    } catch (e) {}
    return r;
  };
})();
window.RealmBossAI = { BAI: BAI, lair: baiLair, chase: baiChase, summon: baiSummon, retreat: baiRetreat, seer: baiSeerCast, groups: baiGroups, minions: baiMinions, minionMove: baiMinionMove };
