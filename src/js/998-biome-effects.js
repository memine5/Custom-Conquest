/* ===== Biome effects (Request GL): a lobby modifier. Every biome has one rule (text in BFXTXT, doc "Region effects").
   G.bfx = {rw: {}} is set at game start when the lobby switch `biomefx` is on. bfxAt(n) = the biome id of space n (or ""). ===== */
var BFXTXT = {
  plains: "Units gain +1 move while inside the region.",
  forest: "Units are hidden from enemies unless an enemy unit is in or next to their space.",
  desert: "Each group that ends its turn in the region costs its owner 1g of income.",
  mountain: "Defenders get +1 on their dice rolls.",
  marsh: "Units that end their turn here are Slowed next turn.",
  tundra: "Units that end their turn in the region have a 20% chance to be Frozen next turn.",
  volcanic: "A neutral Dragon spawns every two turns and roams the region. At most 3 on the map.",
  jungle: "A hidden guardian spawns on a random space of the region every turn and roams it. At most 3 on the map.",
  badlands: "Attackers get +1 on their dice rolls. Defenders get -1.",
  moor: "Each group that ends its turn in the region gives its owner 1g of income.",
  crimson: "Once per turn the first hit on each group is cancelled.",
  steppe: "Retreating from a battle here always succeeds.",
  saltflat: "Nothing is hidden here. All units here are visible to everyone.",
  obsidian: "A neutral Monster spawns on a random space of the region every turn and roams it. At most 1 on the map.",
  spore: "Units that end their turn here have a 10% chance to become neutral for a turn.",
  mire: "Counts as both sea and land. Ships can enter and fight here.",
  savanna: "A guardian spawns on a random space of the region every turn and roams it. At most 3 on the map.",
  heath: "At the start of each turn one random space of the region is ignited for 3 turns.",
  cliffs: "Units with Flying can\u2019t be attacked by ground units.",
  canyon: "Entering the region from outside costs all of a unit\u2019s remaining move.",
  orchard: "Gain 1g of income for each of your spaces in the region.",
  glow: "Units here can\u2019t be damaged by card effects.",
  twilight: "Defenders get +1 on their dice rolls. Attackers get -1.",
  ironwood: "Units here are hidden while inside.",
  barrens: "Units that move here have a 10% chance to slip onto an adjacent space.",
  dell: "Units here are Calm and can\u2019t start a battle.",
};
/* roamers: spawn rule per biome (every n turns, cap on the map) */
var BFXSPAWN = {
  volcanic: { ev: 2, max: 3, def: "dragon" },
  jungle: { ev: 1, max: 3, def: "guardian" },
  savanna: { ev: 1, max: 3, def: "guardian", rev: 1 },
  obsidian: { ev: 1, max: 1, def: "monster" },
};
/* short map labels (5 words or fewer) */
var BFXSHORT = {
  plains: "+1 move inside", forest: "Hidden unless enemy near", desert: "-1g per group", mountain: "Defenders roll +1",
  marsh: "Slowed next turn", tundra: "20% chance Frozen", volcanic: "Dragons roam here", jungle: "Hidden guardians spawn",
  badlands: "Attack +1, defend -1", moor: "+1g per group", crimson: "First hit cancelled", steppe: "Retreats always succeed",
  saltflat: "Nothing hidden here", obsidian: "Monsters spawn here", spore: "10% turn neutral", mire: "Ships can enter",
  savanna: "Guardians spawn here", heath: "Spaces ignite each turn", cliffs: "Fliers safe from ground",
  canyon: "Entering ends move", orchard: "+1g per owned space", glow: "Cards can\u2019t damage",
  twilight: "Defend +1, attack -1", ironwood: "Hidden inside", barrens: "10% chance to slip", dell: "Calm: no attacks",
};
function bfxShort(n) {
  return G && G.bfx && cells[n] && !cells[n].sea && BFXSHORT[cells[n].t] ? BFXSHORT[cells[n].t] : "";
}
function bfxTab(B) {
  var w = mk("div", null, "rgtab");
  w.appendChild(
    mk(
      "p",
      G && G.bfx
        ? "Biome effects are active in this game. Each region follows the rule of its biome."
        : "Only active when Biome effects is switched on in the lobby. Each region then follows the rule of its biome.",
      "hint",
    ),
  );
  Object.keys(BFXTXT).forEach(function (id) {
    var t = TER[id] || {},
      c = mk("div", null, "rgcard"),
      h = mk("h4", t.l || id);
    h.style.borderLeftColor = t.c || "#888";
    c.appendChild(h);
    c.appendChild(mk("div", BFXSHORT[id], "rgshort"));
    c.appendChild(mk("p", BFXTXT[id]));
    w.appendChild(c);
  });
  B.appendChild(w);
}
function bfxAt(n) {
  var c = G && G.bfx && cells[n];
  return c && !c.sea && c.reg >= 0 && BFXTXT[c.t] ? c.t : "";
}
function bfxInfo(n) {
  var t = G && G.bfx && cells[n] && BFXTXT[cells[n].t];
  return t ? " " + (TER[cells[n].t] ? TER[cells[n].t].l : "") + ": " + t : "";
}
function bfxGroups(k, biome) {
  var seen = {};
  G.units.forEach(function (u) {
    if (!u.dead && !u.cd && u.owner === k && !u.on && bfxAt(u.at) === biome) seen[u.at] = 1;
  });
  return Object.keys(seen).length;
}
function bfxMyFoe(n, k) {
  return G.units.some(function (x) {
    return x.at === n && !x.dead && !x.cd && foe(x.owner, k) && !truced(x.owner, k);
  });
}
/* ---- the rules that change numbers ---- */
(function () {
  var mv0 = mvOf;
  mvOf = function (u) {
    var m = mv0.apply(this, arguments);
    if (m > 0 && u && !u.dead && bfxAt(u.at) === "plains") m++;
    return m;
  };
  var ib0 = incomeBase;
  incomeBase = function (k) {
    var v = ib0.apply(this, arguments);
    if (G && G.bfx) {
      v -= bfxGroups(k, "desert");
      v += bfxGroups(k, "moor");
      cells.forEach(function (c, n) {
        if (bfxAt(n) === "orchard" && ownC(c, k)) v++;
      });
    }
    return v;
  };
  var cm0 = cardMod;
  cardMod = function (b, o) {
    var s = cm0.apply(this, arguments);
    if (G && G.bfx && b && b.at !== undefined) {
      var t = bfxAt(b.at),
        att = !!(b.att && b.att[o]);
      if (t === "mountain" && !att) s += 1;
      if (t === "badlands") s += att ? 1 : -1;
      if (t === "twilight") s += att ? -1 : 1;
    }
    return s;
  };
  var ah0 = autoHid;
  autoHid = function (u) {
    if (G && G.bfx && u && !u.dead && u.def !== "guardian") {
      var t = bfxAt(u.at);
      if (t === "saltflat") return false;
      if (t === "ironwood") return true;
      if (t === "forest") {
        var c = cells[u.at];
        return !G.units.some(function (x) {
          return !x.dead && x.owner !== u.owner && (x.at === u.at || c.nb.indexOf(x.at) >= 0);
        });
      }
    }
    return ah0.apply(this, arguments);
  };
  var hu0 = hidU;
  hidU = function (u) {
    if (G && G.bfx && u && !u.dead && u.def !== "guardian" && bfxAt(u.at) === "saltflat") return false;
    return hu0.apply(this, arguments);
  };
})();
/* ---- the rules that block or cancel ---- */
function bfxShield(u, src) {
  if (!u || !src) return false;
  var t = bfxAt(u.at);
  if (t === "glow" && src.id < 0) return true;
  if (t === "cliffs" && src.id > 0 && kw(u, "flying") && !kw(src, "flying")) return true;
  return false;
}
function bfxGrass(b) {
  return !!(G && G.bfx && b && bfxAt(b.at) === "steppe");
}
(function () {
  var ok0 = okT;
  okT = function (b, src) {
    var r = ok0.apply(this, arguments);
    if (G && G.bfx && r && r.length)
      r = r.filter(function (u) {
        return !bfxShield(u, src);
      });
    return r;
  };
  var dh0 = dealHit;
  dealHit = function (x, t, res, amt) {
    if (G && G.bfx && t && !t.dice && !t.dead) {
      var tp = bfxAt(t.at);
      if (tp === "glow" && x && x.u && x.u.id < 0) return;
      if (tp === "crimson" && t.owner !== 9) {
        var key = G.turn + "|" + t.at + "|" + t.owner,
          m = G.bfx.rw || (G.bfx.rw = {});
        if (!m[key]) {
          m[key] = 1;
          if (CTX && CTX.log) CTX.log.push("The Red woods cancel the first hit on " + F[t.owner].name + "\u2019s group this turn.");
          return;
        }
      }
    }
    return dh0.apply(this, arguments);
  };
})();
/* ---- moves: Meadow (Calm), Canyon (all move), Frozen lake (slip) ---- */
(function () {
  var dm0 = doMove;
  doMove = function (idm, n, seat) {
    var pre = null;
    if (G && G.bfx && G.units) {
      var mine = G.units.filter(function (u) {
        return idm[u.id] && u.owner === seat && !u.dead;
      });
      if (
        PH[G.ph] === "Move" &&
        mine.some(function (u) {
          return bfxAt(u.at) === "dell";
        }) &&
        bfxMyFoe(n, seat)
      )
        return "Units in the Meadow are Calm and can\u2019t start a battle.";
      pre = mine.map(function (u) {
        return { u: u, at: u.at };
      });
    }
    var r = dm0.apply(this, arguments);
    try {
      if (pre && !r) {
        var movers = pre.filter(function (p) {
          return p.u.at === n && p.at !== n;
        });
        movers.forEach(function (p) {
          var a = cells[n].reg,
            b = cells[p.at] ? cells[p.at].reg : -2;
          if (bfxAt(n) === "canyon" && a !== b) p.u.left = 0;
        });
        if (movers.length && bfxAt(n) === "barrens" && Math.random() < 0.1) bfxSlip(n, seat, movers);
      }
    } catch (e) {}
    return r;
  };
})();
function bfxSlip(n, seat, movers) {
  var to = cells[n].nb.filter(function (w) {
    return !cells[w].sea && !cells[w].dungeon && !bfxMyFoe(w, seat);
  });
  if (!to.length) return;
  var w = to[Math.floor(Math.random() * to.length)],
    ids = {};
  movers.forEach(function (p) {
    ids[p.u.id] = 1;
  });
  G.units.forEach(function (u) {
    if (ids[u.id] || (u.on && ids[u.on])) {
      u.at = w;
      if (u.mv && u.mv.r) u.mv.r.push(w);
    }
  });
  log("The ice of " + cells[n].name + " throws " + F[seat].name + "\u2019s units onto " + cells[w].name + ".");
}
function bfxBog(w) {
  return !!(G && G.bfx && cells[w] && !cells[w].sea && cells[w].t === "mire");
}
/* ---- turn changes: statuses, spawns, fire; the Move phase: roamers ---- */
function bfxTurnStart() {
  var T = G.turn;
  G.units.forEach(function (u) {
    if (u.dead || u.cd || u.owner === 9 || u.on || !def(u.def) || isCastle(u)) return;
    var t = bfxAt(u.at);
    if (t === "marsh") setSt(u, "Slowed", T);
    else if (t === "tundra" && Math.random() < 0.2) setSt(u, "Frozen", T);
    else if (t === "spore" && Math.random() < 0.1 && isSeat(u.owner) && !lichClean(u)) {
      setSt(u, "Delirious", T, { o: u.owner });
      u.owner = 9;
      u.left = 0;
      try {
        saSides();
      } catch (e) {}
    }
  });
  Object.keys(BFXSPAWN).forEach(function (t) {
    var r = BFXSPAWN[t],
      all = cells
        .map(function (c, n) {
          return n;
        })
        .filter(function (n) {
          return bfxAt(n) === t;
        });
    if (!all.length || (r.ev > 1 && T % r.ev !== 0)) return;
    var live = G.units.filter(function (u) {
      return !u.dead && u.bfk === t;
    }).length;
    if (live >= r.max) return;
    var free = all.filter(function (n) {
      return !G.units.some(function (u) {
        return u.at === n && !u.dead;
      });
    });
    if (!free.length) return;
    var n = free[Math.floor(Math.random() * free.length)],
      u;
    if (r.def === "guardian") {
      spawnGuardians(n, 1);
      u = G.units[G.units.length - 1];
      if (r.rev) u.rev = true;
    } else u = addUnit(r.def, 9, n);
    u.bfk = t;
    u.bfr = cells[n].reg;
    log("A " + (r.def === "guardian" ? "guardian" : def(r.def).name) + " appears in the " + TER[t].l.toLowerCase() + ".");
  });
  var hs = cells
    .map(function (c, n) {
      return n;
    })
    .filter(function (n) {
      return bfxAt(n) === "heath";
    });
  if (hs.length) {
    try {
      spIgnite(hs[Math.floor(Math.random() * hs.length)], 9, 3);
    } catch (e) {}
  }
}
function bfxRoam() {
  G.units.slice().forEach(function (u) {
    if (u.dead || !u.bfk || u.owner !== 9) return;
    var inb = function (w) {
        return !!cells[w] && cells[w].reg === u.bfr && !cells[w].sea;
      },
      dist = bossHops(u.at, inb, false),
      mv = Math.max(1, (def(u.def) && def(u.def).move) || 1),
      mine = 0,
      best = null,
      by = {};
    try {
      mine = botPow([u]);
    } catch (e) {
      mine = u.hp;
    }
    G.units.forEach(function (x) {
      if (x.owner === 9 || x.dead || x.cd || !inb(x.at) || dist[x.at] === undefined) return;
      (by[x.at] = by[x.at] || []).push(x);
    });
    Object.keys(by).forEach(function (n) {
      n = +n;
      var ep = 0;
      try {
        ep = botPow(by[n]);
      } catch (e) {}
      if (mine < 1.15 * ep) return;
      var sc = ep - 0.05 * dist[n];
      if (!best || sc > best.sc) best = { sc: sc, at: n };
    });
    var goal = best ? best.at : null;
    if (goal === null) {
      if (!(u.rg !== undefined && u.rg !== u.at && dist[u.rg] !== undefined)) {
        var rs = Object.keys(dist)
          .map(Number)
          .filter(function (n) {
            return n !== u.at;
          });
        u.rg = rs.length ? rs[Math.floor(Math.random() * rs.length)] : u.at;
      }
      goal = u.rg;
    }
    if (goal === u.at) return;
    var dg = bossHops(goal, inb, false),
      route = [u.at],
      steps = 0;
    while (steps < mv && u.at !== goal) {
      var nx = cells[u.at].nb
        .filter(function (w) {
          return dg[w] !== undefined && inb(w);
        })
        .sort(function (a, b) {
          return dg[a] - dg[b] || a - b;
        })[0];
      if (nx === undefined || dg[nx] >= dg[u.at]) break;
      u.at = nx;
      route.push(nx);
      steps++;
    }
    if (steps) {
      u.moved = true;
      bossGlide(u, route, route[0]);
    }
  });
}
(function () {
  var np0 = nextPhase;
  nextPhase = function () {
    var t0 = G && G.turn,
      p0 = G && G.ph,
      r = np0.apply(this, arguments);
    try {
      if (G && G.bfx && (G.turn !== t0 || G.ph !== p0)) {
        if (G.turn !== t0) bfxTurnStart();
        if (PH[G.ph] === "Move") bfxRoam();
      }
    } catch (e) {}
    return r;
  };
  var sl0 = startLobby;
  startLobby = function () {
    var L = NET.lobby,
      on = !!(L && L.set && L.set.biomefx);
    sl0.apply(this, arguments);
    if (on && !NET.lobby && G && !G.bfx && NET.role !== "guest") {
      G.bfx = { rw: {} };
      commit();
    }
  };
})();
window.RealmBiomeFx = { short: BFXSHORT, tab: bfxTab, shortAt: bfxShort, text: BFXTXT, at: bfxAt, info: bfxInfo, turnStart: bfxTurnStart, roam: bfxRoam, slip: bfxSlip, shield: bfxShield, spawn: BFXSPAWN, f: { cardMod: function (b, o) { return cardMod(b, o); }, mvOf: function (u) { return mvOf(u); }, income: function (k) { return incomeBase(k); }, autoHid: function (u) { return autoHid(u); }, hidU: function (u) { return hidU(u); }, okT: function (b, s) { return okT(b, s); }, dealHit: function (x, t, r, a) { return dealHit(x, t, r, a); }, doMove: function (i, n, s) { return doMove(i, n, s); }, grass: bfxGrass, bog: bfxBog } };
