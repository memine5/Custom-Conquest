/* ===== Random events (Request GN): a lobby modifier. From turn 2 a random event starts every turn and lasts that turn.
   G.rev = {bag:[ids not played yet], cur:{id, t}, n}; REVL = the 45 events; reOn(id) = that event is active now. ===== */
/* [id, group, kind, icon, name, rules text]; kinds: units gold cards map danger spawn */
var REVL = [
  ["mvp", "All units", "units", "\u23E9", "Fleet feet", "All units have +1 move this turn."],
  ["mvm", "All units", "units", "\uD83D\uDC0C", "Heavy boots", "All units have -1 move this turn."],
  ["rlp", "All units", "units", "\uD83C\uDFAF", "Sharp edge", "All units get +1 to their rolls this turn."],
  ["rlm", "All units", "units", "\uD83C\uDFB2", "Dull edge", "All units get -1 to their rolls this turn."],
  ["blink", "All units", "units", "\u2728", "Blink storm", "All units have Blink this turn."],
  ["alert", "All units", "units", "\uD83D\uDCEF", "Sounding horns", "All units have Alert this turn."],
  ["fstrike", "All units", "units", "\u26A1", "Quick draw", "All units have First strike this turn."],
  ["power", "All units", "units", "\uD83D\uDCA2", "Blood rush", "All units have Powerful attack this turn. No unit can retreat."],
  ["costl", "All units", "units", "\uD83C\uDFF7\uFE0F", "Sale", "Recruiting costs 10% less this turn, rounded down, and at least 1g."],
  ["costm", "All units", "units", "\uD83D\uDCC8", "Shortage", "Recruiting costs 10% more this turn, rounded up."],
  ["mv2", "All units", "units", "\uD83E\uDD7E", "Forced march", "All units that can move have a move of 2 this turn."],
  ["ret", "All units", "units", "\uD83C\uDFE0", "Homeward bound", "A unit that dies this turn returns to its owner\u2019s capital instead."],
  ["atk6", "All units", "units", "\u2694\uFE0F", "War cry", "Every attacking unit rolls an extra d6 this turn."],
  ["def6", "All units", "units", "\uD83D\uDEE1\uFE0F", "Hold the line", "Every defending unit rolls an extra d6 this turn."],
  ["tier", "All units", "units", "\uD83D\uDD3A", "Power surge", "All units roll one dice tier higher this turn."],
  ["notarget", "All units", "units", "\uD83C\uDF2B\uFE0F", "Veiled", "Event cards can\u2019t damage units this turn."],
  ["sil", "All units", "units", "\uD83D\uDD07", "Dead air", "All units are Silenced this turn."],
  ["hero", "All units", "units", "\uD83D\uDDE1\uFE0F", "Call to adventure", "All units are heroes this turn. They can enter dungeons."],
  ["inc10", "All players", "gold", "\uD83D\uDCB0", "Tax break", "Every player gains +10 income this turn."],
  ["tbonus", "All players", "cards", "\uD83C\uDF81", "Bonus find", "Every player gains a bonus Treasure card. It is lost at the end of this turn."],
  ["draw1", "All players", "cards", "\uD83D\uDCDC", "Inspiration", "Every player draws 1 extra Event card."],
  ["passl", "All players", "cards", "\u2B05\uFE0F", "Pass it on", "Every player passes their left-most Event card to the player on their left."],
  ["passh", "All players", "cards", "\u27A1\uFE0F", "Hand over", "Every player passes their hand to the player on their right."],
  ["nocard", "All players", "cards", "\uD83E\uDD10", "Quiet hands", "No player can play Event cards this turn."],
  ["discdraw", "All players", "cards", "\u267B\uFE0F", "Fresh start", "Every player discards an Event card, then draws an Event card."],
  ["reveal", "All players", "cards", "\uD83D\uDC41\uFE0F", "Open book", "Every player reveals their hand. The cards are listed in the Chronicle."],
  ["tfree", "All players", "cards", "\uD83D\uDC8E", "Found treasure", "Every player gains a free Treasure card."],
  ["art", "All players", "gold", "\uD83D\uDD36", "Spark of power", "Every player with no artifact gains 1 artifact."],
  ["least", "All players", "gold", "\uD83D\uDC3A", "Underdog", "The player with the least land gains 10g."],
  ["perspace", "All players", "gold", "\uD83C\uDFD8\uFE0F", "Landlord", "Every player gains 1g for each space they own."],
  ["g25", "All players", "gold", "\uD83E\uDE99", "Windfall", "Every player gains 25g."],
  ["fog", "Map", "map", "\uD83C\uDF2B\uFE0F", "Heavy fog", "The map is covered in fog this turn."],
  ["guard", "Map", "spawn", "\uD83D\uDEAA", "Dungeons empty", "Every dungeon\u2019s guardians leave and attack the nearest units until they are destroyed."],
  ["sealed", "Map", "map", "\uD83D\uDD12", "Locked doors", "All dungeons are sealed this turn."],
  ["meteor", "Map", "danger", "\u2604\uFE0F", "Meteor shower", "A Meteor Shower hits one group of each player."],
  ["disint", "Map", "danger", "\uD83D\uDCA5", "Disintegrate", "Disintegrate hits one group of each player."],
  ["nobat", "Map", "map", "\uD83D\uDD4A\uFE0F", "Truce day", "No battles start this turn. Units that meet share the space."],
  ["ignite", "Map", "danger", "\uD83D\uDD25", "Wildfire", "5 random land spaces are ignited for 3 turns."],
  ["drew", "Map", "gold", "\uD83C\uDFFA", "Rich dungeons", "Dungeon rewards are doubled this turn."],
  ["monster", "Map", "spawn", "\uD83D\uDC79", "Monster hunt", "A neutral Monster spawns on 3 random empty spaces. They stay until destroyed."],
  ["dragon", "Map", "spawn", "\uD83D\uDC09", "Dragons rise", "A neutral Dragon spawns on 3 random empty spaces. They stay until destroyed."],
  ["storm", "Map", "spawn", "\uD83C\uDF2A\uFE0F", "Storm front", "A neutral Storm Elemental spawns on 3 random empty spaces. They stay until destroyed."],
  ["oneround", "Map", "map", "\u23F1\uFE0F", "Short fights", "Only one combat round happens this turn."],
  ["worm", "Map", "spawn", "\uD83C\uDF00", "Wormholes", "A wormhole opens on the edge of each homeland. They are all linked this turn."],
  ["boss", "Map", "spawn", "\uD83D\uDC51", "A boss awakens", "A random boss spawns in the centre of the map. It stays until destroyed."],
];
function reDef(id) {
  for (var i = 0; i < REVL.length; i++) if (REVL[i][0] === id) return REVL[i];
  return null;
}
function reOn(id) {
  var R = G && G.rev;
  return !!(R && R.cur && R.cur.id === id && R.cur.t === G.turn);
}
function reAny() {
  var R = G && G.rev;
  return !!(R && R.cur && R.cur.t === G.turn);
}
function reSeats() {
  return seatKs().filter(function (k) {
    return !isOff(k);
  });
}
function reRand(a) {
  return a[Math.floor(Math.random() * a.length)];
}
/* land spaces with no units on them */
function reEmpty() {
  return cells
    .map(function (c, n) {
      return n;
    })
    .filter(function (n) {
      return (
        !cells[n].sea &&
        !cells[n].dungeon &&
        !G.units.some(function (u) {
          return u.at === n && !u.dead;
        })
      );
    });
}
function reLog(t) {
  log("\uD83C\uDFB2 " + t);
}
/* ---- one-time effects when an event starts ---- */
function reNeutral(dk, n) {
  var u = addUnit(dk, 9, n);
  u.evr = 1;
  u.left = 0;
  return u;
}
function reSpawn(dk, nm) {
  var free = reEmpty(),
    got = [];
  for (var i = 0; i < 3 && free.length; i++) {
    var n = free.splice(Math.floor(Math.random() * free.length), 1)[0];
    reNeutral(dk, n);
    got.push(n);
  }
  if (got.length) reLog("A neutral " + nm + " appears on " + got.map(function (n) { return cells[n].name; }).join(", ") + ".");
  return got;
}
function reCentre() {
  var sx = 0,
    sy = 0,
    c = 0;
  cells.forEach(function (x) {
    if (!x.sea && x.p) {
      sx += x.p[0];
      sy += x.p[1];
      c++;
    }
  });
  sx /= c || 1;
  sy /= c || 1;
  var best = null;
  cells.forEach(function (x, n) {
    if (x.sea || x.dungeon || x.cap || !x.p) return;
    var d = Math.hypot(x.p[0] - sx, x.p[1] - sy);
    if (!best || d < best.d) best = { n: n, d: d };
  });
  return best ? best.n : 0;
}
function reHits(id) {
  var meteor = id === "meteor",
    seen = [];
  reSeats().forEach(function (k) {
    var sp = {};
    G.units.forEach(function (u) {
      if (!u.dead && !u.cd && u.owner === k && !u.on && !isCastle(u) && cells[u.at] && !cells[u.at].dungeon) sp[u.at] = 1;
    });
    var ns = Object.keys(sp).map(Number);
    if (!ns.length) return;
    var n = reRand(ns);
    seen.push(n);
    var h = meteor ? 2 + Math.floor(Math.random() * 3) : 1;
    reLog(
      (meteor ? "A meteor strikes " : "Disintegrate strikes ") + cells[n].name + " with " + h + " hit" + (h === 1 ? "" : "s") + " on " + F[k].name + "\u2019s group.",
    );
    try {
      fxQueue(meteor ? "stars-meteor-shower" : "stars-shooting-star", [n], undefined, { q: { s_hit: n }, x: { h: h } });
    } catch (e) {}
    try {
      trapHit({ o: 9, t: meteor ? "s-meteor" : "s-star" }, n, k, h, meteor ? 1 : 4);
    } catch (e) {}
  });
  try {
    saSides();
  } catch (e) {}
}
function reHomeEdges() {
  var out = [];
  reSeats().forEach(function (k) {
    var es = [];
    regs.forEach(function (g) {
      if (g.home !== k) return;
      g.cells.forEach(function (n) {
        var c = cells[n];
        if (c.sea || c.dungeon || c.cap) return;
        if (
          c.nb.some(function (w) {
            return !cells[w].sea && cells[w].reg !== c.reg;
          })
        )
          es.push(n);
      });
    });
    if (!es.length)
      regs.forEach(function (g) {
        if (g.home === k) g.cells.forEach(function (n) { if (!cells[n].sea && !cells[n].dungeon) es.push(n); });
      });
    if (es.length) out.push(reRand(es));
  });
  return out;
}
var REAPPLY = {
  inc10: function () {},
  g25: function () {
    reSeats().forEach(function (k) {
      G.gold[k] += 25;
    });
    reLog("Every player gains 25g.");
  },
  perspace: function () {
    reSeats().forEach(function (k) {
      var n = 0;
      cells.forEach(function (c) {
        if (ownC(c, k)) n++;
      });
      G.gold[k] += n;
      reLog(F[k].name + " gains " + n + "g for their spaces.");
    });
  },
  least: function () {
    var ks = reSeats(),
      cnt = {},
      low = 1e9;
    ks.forEach(function (k) {
      var n = 0;
      cells.forEach(function (c) {
        if (ownC(c, k)) n++;
      });
      cnt[k] = n;
      low = Math.min(low, n);
    });
    ks.forEach(function (k) {
      if (cnt[k] === low) {
        G.gold[k] += 10;
        reLog(F[k].name + " has the least land (" + low + ") and gains 10g.");
      }
    });
  },
  art: function () {
    reSeats().forEach(function (k) {
      if (!G.art[k]) {
        G.art[k] = 1;
        reLog(F[k].name + " gains 1 artifact.");
      }
    });
  },
  draw1: function () {
    reSeats().forEach(function (k) {
      drawFor(k, 1);
    });
  },
  tfree: function () {
    reSeats().forEach(function (k) {
      var e = tGain(k);
      if (e) reLog(F[k].name + " gains a free Treasure card.");
    });
  },
  tbonus: function () {
    reSeats().forEach(function (k) {
      var e = tGain(k);
      if (e) {
        e.ev = G.turn;
        reLog(F[k].name + " gains a bonus Treasure card for this turn.");
      }
    });
  },
  passl: function () {
    var C = ensureCards(),
      ks = reSeats(),
      give = {};
    ks.forEach(function (k, i) {
      if (C.hand[k].length) give[ks[(i + 1) % ks.length]] = C.hand[k].shift();
    });
    Object.keys(give).forEach(function (k) {
      C.hand[k].push(give[k]);
    });
    reLog("Every player passes their left-most card to the player on their left.");
  },
  passh: function () {
    var C = ensureCards(),
      ks = reSeats(),
      old = {};
    ks.forEach(function (k) {
      old[k] = C.hand[k].slice();
    });
    ks.forEach(function (k, i) {
      C.hand[ks[(i + ks.length - 1) % ks.length]] = old[k];
    });
    reLog("Every player passes their hand to the player on their right.");
  },
  discdraw: function () {
    var C = ensureCards();
    reSeats().forEach(function (k) {
      if (C.hand[k].length) {
        var c = C.hand[k].splice(Math.floor(Math.random() * C.hand[k].length), 1)[0];
        C.disc[k].push(c);
      }
      drawFor(k, 1);
    });
  },
  reveal: function () {
    var C = ensureCards();
    reSeats().forEach(function (k) {
      var nm = C.hand[k].map(function (id) {
        var c = cardById(id);
        return c ? c.name : id;
      });
      reLog(F[k].name + " reveals their hand: " + (nm.length ? nm.join(", ") : "no cards") + ".");
    });
  },
  fog: function () {
    G.rev.fog0 = !!G.fogOn;
    G.fogOn = true;
  },
  sealed: function () {
    G.dCD = G.dCD || {};
    cells.forEach(function (c, n) {
      if (c.dungeon) G.dCD[n] = Math.max(G.dCD[n] || 0, G.turn);
    });
  },
  guard: function () {
    var k = 0;
    G.units.forEach(function (u) {
      if (!u.dead && u.owner === 9 && u.dice && cells[u.at] && cells[u.at].dungeon) {
        u.evr = 1;
        u.evm = 2;
        k++;
      }
    });
    reLog(k ? "The guardians of every dungeon march out." : "No dungeon has guardians to send out.");
  },
  meteor: function () {
    reHits("meteor");
  },
  disint: function () {
    reHits("disint");
  },
  ignite: function () {
    var ls = cells
      .map(function (c, n) {
        return n;
      })
      .filter(function (n) {
        return !cells[n].sea && !cells[n].dungeon;
      });
    for (var i = 0; i < 5 && ls.length; i++) {
      var n = ls.splice(Math.floor(Math.random() * ls.length), 1)[0];
      try {
        spIgnite(n, 9, 3);
      } catch (e) {}
    }
  },
  monster: function () {
    reSpawn("monster", "Monster");
  },
  dragon: function () {
    reSpawn("dragon", "Dragon");
  },
  storm: function () {
    reSpawn("storm", "Storm Elemental");
  },
  worm: function () {
    var es = reHomeEdges(),
      f = ensureFx();
    f.worm = (f.worm || []).filter(function (e) {
      return !e.ev;
    });
    reSeats().forEach(function (k) {
      for (var i = 0; i < es.length; i++)
        for (var j = i + 1; j < es.length; j++) f.worm.push({ k: k, a: es[i], b: es[j], t: G.turn - 2, ev: 1 });
    });
    reLog("Wormholes open on " + es.map(function (n) { return cells[n].name; }).join(", ") + ".");
  },
  boss: function () {
    var b = reRand(BOSSPOOL),
      n = reCentre(),
      u = {
        id: G.nid++,
        def: b.id,
        owner: 9,
        at: n,
        hp: bossMhp(b, G.turn),
        mhp: bossMhp(b, G.turn),
        left: 0,
        bd: { n: bossDice(b, G.turn), d: b.d },
        evr: 1,
        evm: b.mv || 1,
      };
    G.units.push(u);
    reLog(b.name + " appears at " + cells[n].name + ".");
  },
};
/* undo what only lasts one turn */
function reEnd() {
  var R = G.rev;
  if (!R) return;
  if (R.fog0 !== undefined) {
    G.fogOn = R.fog0;
    delete R.fog0;
  }
  if (G.tr && G.tr.hand) {
    seatKs().forEach(function (k) {
      if (G.tr.hand[k])
        G.tr.hand[k] = G.tr.hand[k].filter(function (e) {
          return !e.ev || e.ev >= G.turn;
        });
    });
    try {
      tSync();
    } catch (e) {}
  }
}
function reStart() {
  var R = G.rev;
  reEnd();
  if (!R.bag.length)
    R.bag = REVL.map(function (e) {
      return e[0];
    });
  var id = R.bag.splice(Math.floor(Math.random() * R.bag.length), 1)[0],
    e = reDef(id);
  R.cur = { id: id, t: G.turn };
  R.n = (R.n || 0) + 1;
  R.seq = R.n;
  reLog("Event: " + e[4] + ". " + e[5]);
  if (REAPPLY[id])
    try {
      REAPPLY[id]();
    } catch (x) {}
}
/* ---- effects that run through existing rules ---- */
(function () {
  var mv0 = mvOf;
  mvOf = function (u) {
    var m = mv0.apply(this, arguments);
    if (m <= 0 || !reAny()) return m;
    if (u && u.evr) return Math.max(m, u.evm || 1);
    if (reOn("mvp")) return m + 1;
    if (reOn("mvm")) return Math.max(0, m - 1);
    if (reOn("mv2")) return 2;
    return m;
  };
  var cm0 = cardMod;
  cardMod = function (b, o) {
    var s = cm0.apply(this, arguments);
    if (reOn("rlp")) s += 1;
    if (reOn("rlm")) s -= 1;
    return s;
  };
  var rs0 = rollSet;
  rollSet = function (b, us) {
    var out = rs0.apply(this, arguments);
    if (reOn("atk6") || reOn("def6")) {
      var atk = reOn("atk6");
      (us || []).forEach(function (u) {
        if (!u || u.dead || isCastle(u) || !!(b && b.att && b.att[u.owner]) !== atk) return;
        var r = rw(u, 6),
          v = r + cardMod(b, u.owner);
        out.push({ u: u, r: r, v: v, hit: v >= RULES.hit, o: u.owner, fc: 6 });
      });
    }
    return out;
  };
  var mt0 = madTier;
  madTier = function (b, u, f) {
    f = mt0.apply(this, arguments);
    if (reOn("tier")) {
      var up = [6, 8, 10, 12, 20],
        i = up.indexOf(f);
      if (i >= 0 && i < up.length - 1) return up[i + 1];
    }
    return f;
  };
  var kw0 = kw;
  var EVKW = { blink: "blink", alert: "alert", fstrike: "first strike", power: "powerful attack", hero: "hero" };
  kw = function (u, k) {
    var r = kw0.apply(this, arguments);
    if (r || !reAny() || !u || u.dead || !u.def) return r;
    var id = G.rev.cur.id;
    if (EVKW[id] === k && !isCastle(u) && !(hasSt(u, "Silenced") && !SILKEEP[k])) return true;
    return r;
  };
  var hs0 = hasSt;
  hasSt = function (u, n) {
    if (n === "Silenced" && reOn("sil") && u && !u.dead && u.def && !isCastle(u)) return true;
    return hs0.apply(this, arguments);
  };
  var pf0 = priceFor;
  priceFor = function (d, k) {
    var c = pf0.apply(this, arguments);
    if (c > 0 && reOn("costl")) c = Math.max(1, Math.floor(c * 0.9));
    else if (c > 0 && reOn("costm")) c = Math.ceil(c * 1.1);
    return c;
  };
  var ib0 = incomeBase;
  incomeBase = function (k) {
    var v = ib0.apply(this, arguments);
    if (reOn("inc10")) v += 10;
    return v;
  };
  var ro0 = retreatOptions;
  retreatOptions = function () {
    if (reOn("power")) return [];
    return ro0.apply(this, arguments);
  };
  var rt0 = rtWhy;
  rtWhy = function (b, o, withRetreat) {
    if (withRetreat && reOn("power")) return "Blood rush: no unit can retreat this turn.";
    return rt0.apply(this, arguments);
  };
  var td0 = trackDead;
  trackDead = function (t) {
    td0.apply(this, arguments);
    if (!t || !reOn("ret") || !isSeat(t.owner) || isCastle(t)) return;
    var cap = -1;
    cells.forEach(function (c, n) {
      if (c.cap === t.owner) cap = n;
    });
    var d = def(t.def);
    if (cap < 0 || !d) return;
    t.dead = false;
    t.hp = d.hp;
    t.at = cap;
    t.left = 0;
    t.on = 0;
    reLog(F[t.owner].name + "\u2019s " + d.name + " falls and returns to their capital.");
  };
  var ok0 = okT;
  okT = function (b, src) {
    var r = ok0.apply(this, arguments);
    if (reOn("notarget") && r && r.length && src && src.id < 0) return [];
    return r;
  };
  var dh0 = dealHit;
  dealHit = function (x, t) {
    if (reOn("notarget") && x && x.u && x.u.id < 0 && t && !t.dice) return;
    return dh0.apply(this, arguments);
  };
  var dp0 = doPlayFx;
  doPlayFx = function () {
    if (reOn("nocard")) return "Quiet hands: no Event cards can be played this turn.";
    return dp0.apply(this, arguments);
  };
  var dg0 = dungeons;
  dungeons = function () {
    if (!reOn("drew")) return dg0.apply(this, arguments);
    var g0 = G.gold.slice(),
      a0 = G.art.slice(),
      n0 = (G.dfx || []).length,
      r = dg0.apply(this, arguments);
    seatKs().forEach(function (k) {
      var dg = G.gold[k] - g0[k],
        da = G.art[k] - a0[k];
      if (dg > 0) G.gold[k] += dg;
      if (da > 0) G.art[k] += da;
    });
    (G.dfx || []).slice(n0).forEach(function (e) {
      if (e.g) e.g *= 2;
      if (e.a) e.a *= 2;
    });
    return r;
  };
  var sb0 = startBattles;
  startBattles = function () {
    if (reOn("nobat")) return;
    return sb0.apply(this, arguments);
  };
  var fr0 = fightRound0;
  fightRound0 = function (b) {
    var r = fr0.apply(this, arguments);
    if (reOn("oneround") && b && !b.done && b.round >= 1) {
      b.log.push("Short fights: the battle ends after one combat round.");
      b.done = true;
      try {
        settle(b);
      } catch (e) {}
    }
    return r;
  };
})();
/* ---- neutral event creatures walk towards the nearest units at the start of the Move phase ---- */
function reRoam() {
  G.units.slice().forEach(function (u) {
    if (u.dead || !u.evr || u.owner !== 9 || u.cd) return;
    var mv = Math.max(1, u.evm || (def(u.def) && def(u.def).move) || 1),
      land = function (w) {
        return !!cells[w] && !cells[w].sea;
      },
      dist = bossHops(u.at, land, false),
      best = null;
    G.units.forEach(function (x) {
      if (x.dead || x.cd || !isSeat(x.owner) || x.on || dist[x.at] === undefined || x.at === u.at) return;
      if (!best || dist[x.at] < best.d) best = { d: dist[x.at], at: x.at };
    });
    if (!best) return;
    var dg = bossHops(best.at, land, false),
      route = [u.at],
      steps = 0;
    while (steps < mv && u.at !== best.at) {
      var nx = cells[u.at].nb
        .filter(function (w) {
          return dg[w] !== undefined && land(w) && !cells[w].dungeon;
        })
        .sort(function (a, b2) {
          return dg[a] - dg[b2] || a - b2;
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
      if (G && G.rev && (G.turn !== t0 || G.ph !== p0)) {
        if (G.turn !== t0 && G.turn >= 2) reStart();
        if (PH[G.ph] === "Move") reRoam();
      }
    } catch (e) {}
    return r;
  };
  var sl0 = startLobby;
  startLobby = function () {
    var L = NET.lobby,
      on = !!(L && L.set && L.set.events);
    sl0.apply(this, arguments);
    if (on && !NET.lobby && G && !G.rev && NET.role !== "guest") {
      G.rev = { bag: [], cur: null, n: 0 };
      commit();
    }
  };
})();
window.RealmEvents = {
  f: {
    mvOf: function (u) { return mvOf(u); },
    cardMod: function (b, o) { return cardMod(b, o); },
    price: function (d, k) { return priceFor(d, k); },
    kw: function (u, k) { return kw(u, k); },
    hasSt: function (u, n) { return hasSt(u, n); },
    retreat: function () { return retreatOptions.apply(this, arguments); },
    play: function () { return doPlayFx.apply(this, arguments); },
    dead: function (t) { return trackDead(t); },
    tier: function (b, u, f) { return madTier(b, u, f); },
    roll: function (b, us) { return rollSet(b, us); },
    income: function (k) { return incomeBase(k); },
    startBattles: function () { return startBattles(); },
  },
  list: REVL, on: reOn, start: reStart, end: reEnd, roam: reRoam, apply: REAPPLY, def: reDef };
