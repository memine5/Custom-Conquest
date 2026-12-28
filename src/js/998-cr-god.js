/* ===== Corruption, step 1: the Hearts' protection and the god =====
   The god wakes on turn 10 or when no Heart is left, walks one space a turn to the nearest standing capital and uses one special attack
   each turn. What it will do is chosen a turn ahead: G.cr.god.atk = {k: crush|gaze|devour|deep, at: [spaces]}, G.cr.god.to = its next step.
   Hearts and the god are put back after every change (crHoldFast), so no card can move, take over or remove them. */
var CRATK = {
  crush: { n: "Crushing Step", ic: "🦶", d: "Deals 1 hit to every unit on the space it enters." },
  gaze: { n: "Gaze", ic: "👁️", d: "Units on the marked line of 3 spaces are Stunned for the turn. It never reaches into a capital." },
  devour: { n: "Devour", ic: "🦷", d: "Eats up to 5 units on the marked spaces, never elites or Castles, and heals 1 HP for each." },
  deep: { n: "Call the Deep", ic: "🌊", d: "A Shade rises on every corrupted space within 3 spaces of it." },
};
function crThird() {
  return Math.ceil(G.cr.god.mhp / 3);
}
function crLostNow() {
  var g = G.cr.god;
  return g.elT === G.turn ? g.elN || 0 : 0;
}
/* a = the arguments of dealHit(x, t, res, amount); false = the hit does nothing */
function crShield(a) {
  var t = a[1],
    g = G.cr.god;
  if (t.def !== "cr-heart" && t.def !== "cr-god") return true;
  if (a[0] && a[0].o === CRS) return false;
  var nb = [t.at].concat(cells[t.at].nb),
    w = G.units.filter(function (u) {
      return u.def === "cr-wyrm" && !u.dead && u.owner === CRS && nb.indexOf(u.at) >= 0;
    })[0];
  if (w) {
    a[1] = w;
    return true;
  }
  if (t.def === "cr-heart") return crHeartSafe(t) === 2 ? false : crHalf(a);
  if (t.def === "cr-god") {
    var left = crThird() - crLostNow();
    if (left <= 0) return false;
    a[3] = Math.min(a[3] || 1, left, t.hp);
    if (crHasPart("blood")) G.cr.bl = (G.cr.bl || 0) + a[3];
    if (crCoreSaves(a[0], t, a[3])) return false;
    g.elN = crLostNow() + a[3];
    g.elT = G.turn;
  }
  return true;
}
/* a battle that cannot go anywhere ends for this turn: three combat rounds against a Heart alone, or the god has lost its third */
function crCut(b) {
  if (!b || b.done || !b.sides || b.sides.indexOf(CRS) < 0) return;
  var us = inB(b).filter(function (u) {
      return u.owner === CRS && !u.dead;
    }),
    why = "";
  if (
    !us.length ||
    G.units.some(function (u) {
      return u.at === b.at && u.cd && !u.dead;
    })
  )
    return;
  if (
    us.every(function (u) {
      return u.def === "cr-heart";
    })
  ) {
    if (b.crs === undefined) b.crs = b.round;
    if (us.every(function (u) { return crHeartSafe(u) === 2; })) why = "The contract protects this Heart. It can’t be attacked now.";
    else if (b.round - b.crs >= 3) why = "The Heart still beats. The attack goes on next turn.";
  } else {
    delete b.crs;
    if (
      us.some(function (u) {
        return u.def === "cr-god";
      }) &&
      crLostNow() >= crThird()
    )
      why = "The god cannot lose more HP this turn. The battle goes on next turn.";
  }
  if (!why) return;
  b.done = true;
  b.log.push(why);
  log("⏸️ " + cells[b.at].name + ": " + why);
}
function crHeartDies(t, x) {
  var C = G.cr,
    h = C.hearts.filter(function (q) {
      return q.uid === t.id;
    })[0];
  if (!h || h.dead) return;
  h.dead = G.turn;
  h.hp = 0;
  var by = x && isSeat(x.o) ? x.o : 0,
    done = crNear(h.at, 2).filter(function (n) {
      return crCor(n);
    });
  h.by = by;
  CRFREE++;
  done.forEach(function (n) {
    crClean(n, by);
  });
  CRFREE--;
  var g = crGod();
  if (g) {
    C.god.mhp -= 10;
    g.mhp = C.god.mhp;
    g.hp = Math.max(1, Math.min(g.hp - 10, g.mhp));
    C.god.hp = g.hp;
  }
  if (C.omen && C.omen.at === h.at) C.omen = null;
  C.next = C.next.filter(function (n) {
    return done.indexOf(n) < 0;
  });
  crFx({ k: "heart", at: [h.at], kd: h.kd, by: by });
  log("💔 The " + CRKIND[h.kd].n + " breaks at " + cells[h.at].name + ". " + CRKIND[h.kd].off);
  if (!crHearts().length && C.god.st === "sleep") log("No Heart is left. The god wakes next turn!");
}
/* Hearts and the god: whatever a card did to them besides damage is undone */
function crHoldFast() {
  var C = G.cr;
  function keep(e, at, id) {
    var u = unitById(e.uid);
    if (!u || (u.dead && e.hp > 0)) {
      if (u) u.dead = false;
      else {
        u = addUnit(id, CRS, at);
        e.uid = u.id;
      }
      u.hp = e.hp;
      u.mhp = e.mhp;
      if (id === "cr-god") u.bd = { n: 4, d: 12 };
    }
    u.def = id;
    u.owner = CRS;
    u.at = at;
    if (u.st) delete u.st;
    if (u.hid) u.hid = false;
    u.hp = Math.min(u.hp, e.mhp);
    e.hp = u.hp;
  }
  C.hearts.forEach(function (h) {
    if (!h.dead) keep(h, h.at, "cr-heart");
  });
  if (C.god.st === "walk") keep(C.god, C.god.at, "cr-god");
  crBleed();
  crReturn();
  crBreath();
}
(function () {
  var s0 = setSt;
  setSt = function (u) {
    if (u && (u.def === "cr-god" || u.def === "cr-heart")) return;
    return s0.apply(this, arguments);
  };
})();
function crWake() {
  var C = G.cr,
    dc = crDist(crCaps()),
    hs = crHearts().sort(function (a, b) {
      return (dc[a.at] || 0) - (dc[b.at] || 0);
    }),
    at = -1;
  if (hs.length) at = hs[0].at;
  else {
    var best = 1e9;
    cells.forEach(function (c, n) {
      if (c.dungeon || c.cap || dc[n] === undefined) return;
      var d = Math.hypot(c.p[0] - W / 2, c.p[1] - H / 2) + (c.sea ? 60 : 0) + (crHeld(n) ? 40 : 0);
      if (d < best) {
        best = d;
        at = n;
      }
    });
  }
  if (at < 0) return;
  var u = addUnit("cr-god", CRS, at),
    hp = CRGHP[C.n] + 10 * hs.length + (C.fed || 0);
  if (crHasPart("hide")) hp = Math.ceil(hp * 1.25);
  u.hp = u.mhp = hp;
  u.left = 0;
  u.bd = { n: 4, d: 12 };
  C.god = { st: "walk", uid: u.id, at: at, hp: hp, mhp: hp, t: G.turn, elN: 0, elT: 0 };
  crTaint(at, true);
  crGodPlan();
  crFx({ k: "wake", at: [at] });
  log("👁️ The god wakes at " + cells[at].name + " with " + hp + " HP!");
}
/* the spaces it walks over next, towards the nearest capital: one, or two with Wings */
function crGodPath() {
  var g = crGod(),
    d = crDist(crCaps()),
    out = [];
  if (!g) return out;
  for (var at = g.at, i = crHasPart("wings") ? 2 : 1; i > 0 && d[at]; i--) {
    at = cells[at].nb
      .filter(function (w) {
        return d[w] !== undefined && d[w] < d[at];
      })
      .sort(function (a, b) {
        return (cells[a].sea ? 1 : 0) - (cells[b].sea ? 1 : 0) || a - b;
      })[0];
    if (at === undefined) break;
    out.push(at);
  }
  return out;
}
function crGodStep() {
  return crGodPath().pop();
}
/* the way to a space it said it would land on, in reach of its walk */
function crGodWay(to) {
  var p = crGodPath(),
    at = crGod().at;
  if (p[p.length - 1] === to) return p;
  if (cells[at].nb.indexOf(to) >= 0) return [to];
  var by = cells[at].nb.filter(function (w) {
    return !cells[w].dungeon && cells[w].nb.indexOf(to) >= 0;
  })[0];
  return by === undefined ? [] : [by, to];
}
/* three spaces in a line from the god, five with Many Eyes */
function crLine(at, a) {
  var o = [a],
    vx = cells[a].p[0] - cells[at].p[0],
    vy = cells[a].p[1] - cells[at].p[1],
    p = at;
  for (var i = 0, more = crHasPart("eyes") ? 4 : 2; i < more; i++) {
    var c = cells[o[o.length - 1]],
      nx = c.nb
        .filter(function (w) {
          return w !== p && w !== at && o.indexOf(w) < 0 && !cells[w].dungeon && !cells[w].cap && cells[at].nb.indexOf(w) < 0;
        })
        .map(function (w) {
          var x = cells[w].p[0] - c.p[0],
            y = cells[w].p[1] - c.p[1];
          return { w: w, s: (x * vx + y * vy) / (Math.hypot(x, y) * Math.hypot(vx, vy) || 1) };
        })
        .sort(function (q, r) {
          return r.s - q.s;
        })[0];
    if (!nx || nx.s < 0.3) break;
    p = o[o.length - 1];
    o.push(nx.w);
  }
  return o;
}
function crDeepAt(at, real) {
  return crNear(at, 3).filter(function (n) {
    return crCor(n) && !cells[n].dungeon && !(real ? crHeld(n) : crHeldSeen(n));
  });
}
/* every attack it could use next turn, with how much the game likes it (w); Gaze once for every line */
function crAtkOpts() {
  var g = crGod(),
    by = crSeen(),
    men = function (n) {
      return crMen(by[n]).length;
    },
    opt = [],
    to = G.cr.god.to;
  /* the attack is used from where it will stand then */
  var pos = to === undefined ? g.at : to;
  if (to !== undefined) opt.push({ k: "crush", at: [to], w: men(to) ? 4 : 0.3 });
  cells[pos].nb
    .filter(function (w) {
      return !cells[w].dungeon && !cells[w].cap && w !== g.at;
    })
    .map(function (w) {
      var l = crLine(pos, w);
      return {
        at: l,
        s: l.reduce(function (a, n) {
          return a + men(n);
        }, 0),
      };
    })
    .sort(function (a, b) {
      return b.s - a.s || b.at.length - a.at.length;
    })
    .forEach(function (ln, i) {
      opt.push({ k: "gaze", at: ln.at, w: i ? 0 : ln.s ? 2.5 : 0.3, n: ln.s });
    });
  var adj = cells[pos].nb.filter(function (w) {
      return !cells[w].dungeon;
    }),
    ad = adj.filter(men);
  opt.push({ k: "devour", at: adj, w: ad.length ? 3 : 0.1 });
  var dp = crDeepAt(pos);
  if (dp.length) opt.push({ k: "deep", at: dp, w: 1 + Math.min(1.5, dp.length / 8) });
  return opt;
}
function crGodPlan() {
  var C = G.cr,
    last = C.god.atk && C.god.atk.k;
  if (!crGod()) return;
  C.god.to = crGodStep();
  var opt = crAtkOpts();
  opt.forEach(function (o) {
    if (o.k === last) o.w *= 0.15;
  });
  var r =
      Math.random() *
      opt.reduce(function (a, o) {
        return a + o.w;
      }, 0),
    p = opt[0];
  opt.some(function (o) {
    r -= o.w;
    if (r <= 0) {
      p = o;
      return true;
    }
  });
  C.god.atk = { k: p.k, at: p.at, t: G.turn + 1 };
}
/* one hit on each of these units, shown as one event on the space */
function crHitAll(n, us, lab, ic, amt, spell) {
  /* a spell counts as a card, so what protects from cards protects from it */
  var g = spell ? null : crGod(),
    fb = { at: n, att: {}, round: 0, log: [], remote: {}, assist: {}, hx: [], rx: [] },
    res = { kill: [], cap: [] },
    /* a spell has no attacker while the god sleeps */
    fk = { id: -1, def: "foot", owner: CRS, at: n, hp: 1, left: 0 },
    oc = CTX,
    hp0 = {};
  us.forEach(function (u) {
    if (!u.dead && !u.cd) hp0[u.id] = Math.max(1, u.hp || 1);
  });
  oocRun(n, lab + " at " + cells[n].name, g || fk, ic, function (cx) {
    fb.hx = cx.hx;
    CTX = fb;
    try {
      us.forEach(function (u) {
        if (u.dead || u.cd) return;
        dealHit({ u: g || fk, o: CRS, r: 6, v: 7, hit: true, nd: 1 }, u, res, amt || 1);
      });
    } finally {
      CTX = oc;
    }
    /* one number for each stack: what it lost, not the force of the blow */
    var by = {};
    us.forEach(function (u) {
      var lost = hp0[u.id] ? (u.dead || u.cd ? hp0[u.id] : hp0[u.id] - u.hp) : 0;
      if (!(lost > 0)) return;
      var q = u.owner + "|" + u.def;
      (by[q] = by[q] || { ao: CRS, ad: (g || fk).def, to: u.owner, td: u.def, a: 0 }).a += lost;
    });
    cx.hx.splice(0, cx.hx.length);
    Object.keys(by).forEach(function (q) {
      cx.hx.push(by[q]);
    });
  });
  purge();
  log(ic + " " + lab + " at " + cells[n].name + ": " + (res.kill.length ? "destroys " + res.kill.length + (res.kill.length === 1 ? " unit" : " units") : us.length + (us.length === 1 ? " hit" : " hits")) + ".");
  return res;
}
function crGodAttack(a, g) {
  var C = G.cr;
  if (a.k === "gaze") {
    var c = 0;
    G.units.forEach(function (u) {
      if (a.at.indexOf(u.at) < 0 || !crTeam(u) || crBld(u)) return;
      setSt(u, "Stunned", G.turn);
      u.left = 0;
      c++;
    });
    log("👁️ Gaze: " + (c ? c + (c === 1 ? " unit is" : " units are") + " Stunned." : "nobody is caught."));
  } else if (a.k === "devour") {
    var us = shuffleArr(
      G.units.filter(function (u) {
        var d = def(u.def);
        return a.at.indexOf(u.at) >= 0 && crTeam(u) && !crBld(u) && d && !d.elite && !u.on;
      }),
    ).slice(0, crHasPart("maw") ? 10 : 5);
    if (!us.length) log("🦷 Devour: nobody is in reach.");
    var by = {};
    us.forEach(function (u) {
      (by[u.at] = by[u.at] || []).push(u);
    });
    Object.keys(by).forEach(function (n) {
      crHitAll(+n, by[n], "Devour", "🦷", 99);
    });
    var ate = us.filter(function (u) {
      return u.dead;
    }).length;
    g.hp = Math.min(g.mhp, g.hp + ate);
    C.god.hp = g.hp;
  } else if (a.k === "deep") {
    var at = crDeepAt(g.at, true);
    at.forEach(function (n) {
      crSpawn("cr-shade", n, 1);
    });
    log("🌊 Call the Deep: " + at.length + (at.length === 1 ? " Shade rises." : " Shades rise."));
    crFx({ k: "rise", at: at });
  }
}
function crGodMove() {
  var C = G.cr,
    g = crGod();
  if (!g || C.god.t === G.turn) return;
  var a = C.god.atk;
  if (a && a.t !== G.turn) a = null;
  var way = a && a.k === "crush" ? crGodWay(a.at[0]) : crGodPath(),
    to = way[way.length - 1];
  if (to !== undefined) {
    var bl = slBlocker(g.at, way[0], CRS, crHasPart("wings"));
    if (bl) crBreakWall([g], bl);
    else {
      var from = g.at,
        was = from;
      crRoute([g], [from].concat(way), 0);
      way.forEach(function (n) {
        g.at = n;
        C.god.at = n;
        trigTraps(n, CRS, [g]);
        stormSurge(n, CRS, true, was);
        was = n;
      });
      crFx({ k: "step", at: [to], from: from, a: a && a.k === "crush" ? "crush" : "" });
      if (a && a.k === "crush") {
        var us = G.units.filter(function (u) {
          return u.at === to && crTeam(u) && !crBld(u);
        });
        if (us.length) crHitAll(to, us, "Crushing Step", "🦶");
      }
      way = way.filter(function (n) {
        return crTaint(n, true);
      });
      if (way.length) crFx({ k: "crack", at: way });
      if (crGod()) crTendrils(g);
    }
  }
  /* the step comes first: a Gaze never stuns the defenders of the capital it walks into */
  if (a && a.k !== "crush") {
    crFx({ k: "atk", a: a.k, at: a.at, from: g.at });
    crGodAttack(a, g);
  }
  if (crGod()) crGodPlan();
}
