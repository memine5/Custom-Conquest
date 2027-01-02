/* ===== Corruption, step 4: the fallen play a champion of the god =====
   G.cr.ch[seat] = { st, id, uid, back, at, w, pre, last } for every fallen kingdom:
     st   "pick" (chooses, rises on turn `back`) | "on" (on the map) | "dead" (returns on turn `back`) | "watch" (only looks on)
     id   the champion, one of CRCHS, never the same as another player's; at = where it returns (-1 = the game decides)
     w    1 = the team waits for it in Draw (a school, a Chimera to build); pre = a Chimera that is built before it rises
   The champion is an ordinary elite of side 9 with u.chm = seat, so every rule for the god's side holds for it. Only control and sight ask
   for chm. A screen that plays a champion looks at the game as side 9 (acting = 9), and gets the snapshot of side 9. */
var CRCHS = {
    raider: "+1 to attack rolls and +5 to retreat rolls. It shows the whole god’s side hidden units and Traps within 2 spaces.",
    archmage: "First strike and Arcane sight. It attunes to a school each turn, without Divination.",
    hydra: "Flies. Its hits count twice every other combat round, and it attacks spaces it flies over.",
    infiltrator: "Hidden until an enemy unit is in its space. It strikes the strongest enemy first and can slip out of a battle.",
    maelstrom: "Flies. Its storm surge hits enemies that move near it, and enemy units there are Silenced.",
    lich: "Mends and Cleanses the god’s side. Each fallen Lurker, Watcher, Hulk, Wyrm or champion becomes a Shade in its space.",
    chimera: "You build it with 20 points, and again each time it returns.",
  },
  CRLOC = 0, /* the champion this computer plays (local games and the host) */
  CRRT = 0; /* the champion that is retreating: movers() then gives only its unit */
function crChStat(id) {
  var d = def(id);
  return id === "chimera" ? "20 points for HP, dice, move and keywords" : "HP " + d.hp + " · Move " + d.move + " · " + d.dmg;
}
function crCh(k) {
  return (crOn() && G.cr.ch && G.cr.ch[k]) || null;
}
/* does this fallen kingdom play a champion (or is about to)? */
function crChSeat(k) {
  var c = crCh(k);
  return !!c && c.st !== "watch";
}
function crChUnit(k) {
  var c = crCh(k);
  if (!c || c.st !== "on") return null;
  return (
    G.units.filter(function (u) {
      return u.id === c.uid && !u.dead;
    })[0] || null
  );
}
/* a player sits behind it; otherwise the game plays it */
function crChHere(k) {
  if (!crChSeat(k)) return false;
  if (NET.role === "guest") return true;
  if (multi()) return !!NET.seats[k] && !(NET.away && NET.away[k]);
  return !botLevel(k);
}
/* the fallen kingdom whose champion this screen plays right now, 0 = none */
function crMe() {
  if (!crOn() || NET.spec) return 0;
  var k = NET.role === "guest" ? NET.seat : CRLOC;
  return crNine(k) ? k : 0;
}
/* a unit this screen moves: a champion's screen looks from side 9, but only the champion is its own */
function crOwn(u) {
  return u.owner === acting && (acting !== CRS || (!!u.chm && u.chm === crMe()));
}
/* fallen kingdoms this computer controls: a local game and the host */
function crLocals() {
  if (!crOn()) return [];
  if (NET.role === "guest") return crNine(NET.seat) ? [NET.seat] : [];
  var gp = crGp();
  return (gp && !gp.out && (NET.role === "solo" || gp.loc) ? [gp.k] : []).concat(
    G.cr.fallen.filter(function (k) {
      return crChSeat(k) && !seatTaken(k) && !botLevel(k);
    }),
  );
}
function crChName(k) {
  if (crGpSeat(k)) return "The Waking God";
  var c = crCh(k),
    d = c && c.id && def(c.id);
  return F[k].name + "’s " + (d ? d.name.replace(/^The /, "") : "champion");
}
function crChTaken(id, but) {
  return G.cr.fallen.filter(function (q) {
    return q !== but && crChSeat(q) && crCh(q).id === id;
  })[0] || 0;
}
function crChFree(k) {
  return Object.keys(CRCHS).filter(function (id) {
    return !crChTaken(id, k) && def(id);
  });
}
/* where a champion can come back: living Hearts and the god */
function crChDoors() {
  var g = crGod();
  return crHearts()
    .map(function (h) {
      return h.at;
    })
    .concat(g ? [g.at] : []);
}
function crChChoose(k, id) {
  var c = crCh(k);
  if (c.id === id && (id !== "chimera" || c.pre)) return;
  c.id = id;
  delete c.pre;
  if (id === "chimera") c.pre = { id: -k, def: "chimera", owner: CRS, chm: k, at: Math.max(0, crCap(k)), hp: 1, left: 0, cbn: "new", cb: { hp: 1, dice: 1, mv: 1, kws: [] } };
}
function doChamp(k, it) {
  var c = crCh(k);
  if (!c || c.st === "watch") return "You have no champion.";
  if (it.watch) {
    if (c.st !== "pick") return "Your champion fights on.";
    c.st = "watch";
    c.id = "";
    delete c.pre;
    log("👁 " + F[k].name + " only watches from now on.");
    if (multi()) crToSpec(k);
    return "";
  }
  if (c.st === "on") return "Your champion is on the map.";
  if (it.id) {
    if (!CRCHS[it.id] || !def(it.id)) return "Pick a champion.";
    var by = crChTaken(it.id, k);
    if (by) return F[by].name + " already plays that champion.";
    if (c.id !== it.id) log("🖤 " + F[k].name + (c.st === "pick" ? " will rise as " : " will return as ") + def(it.id).name + ".");
    crChChoose(k, it.id);
  }
  if (it.at !== undefined) {
    if (c.st !== "dead") return "Your champion rises at your old capital.";
    if (crChDoors().indexOf(+it.at) < 0) return "Pick a living Heart or the god.";
    c.at = +it.at;
  }
  return "";
}
/* ---- falling ---- */
/* called from crFall, before the kingdom leaves the game */
function crChFallen(k) {
  var C = G.cr;
  C.ch = C.ch || {};
  if (C.fallen.length * 2 > C.n) return;
  /* what it marked for the team is not for the god */
  if (G.marks) delete G.marks[k];
  C.ch[k] = { st: "pick", id: "", uid: 0, back: G.turn + 1, at: -1, w: 0 };
}
/* the kingdom keeps its player online instead of turning them into a watcher (doConcede asks) */
function crChKeeps(k) {
  return crOn() && CRFALL > 0 && !!crCh(k);
}
/* the player only wants to look on: from here the same as conceding in any other game */
function crToSpec(k) {
  if (k === 1) {
    if (CRLOC === 1) CRLOC = 0;
    if (NET.role === "host") NET.spec = true;
  } else seatToSpec(k);
  try {
    seatsChanged();
  } catch (e) {}
}
/* ---- rising, dying, returning ---- */
function crChAuto(k) {
  var c = crCh(k),
    l = crChFree(k);
  if (!c.id && l.length) crChChoose(k, l[Math.floor(Math.random() * l.length)]);
}
var CRCHB = { hp: 5, dice: 3, mv: 3, kws: ["flying", "first strike"] };
function crChBuilt(u) {
  if (!u || u.cbn !== "new") return;
  u.cb = JSON.parse(JSON.stringify(CRCHB));
  u.mhp = u.hp = u.cb.hp;
  delete u.cbn;
}
function crChRise(k) {
  var c = crCh(k),
    first = c.st === "pick",
    doors = crChDoors(),
    at = first ? crCap(k) : doors.indexOf(c.at) >= 0 ? c.at : -1;
  crChAuto(k);
  if (!c.id) return;
  if (at < 0) {
    /* nothing was picked, or that Heart is gone: the closest door to a standing capital */
    var d = crDist(crCaps());
    at = doors.sort(function (a, b) {
      return (d[a] === undefined ? 99 : d[a]) - (d[b] === undefined ? 99 : d[b]) || a - b;
    })[0];
    if (at === undefined) at = crCap(k);
  }
  if (at < 0) return;
  var u = addUnit(c.id, CRS, at);
  u.chm = k;
  if (c.pre) {
    u.cb = c.pre.cb;
    if (c.pre.cbn) u.cbn = c.pre.cbn;
    else u.mhp = u.hp = u.cb.hp;
    delete c.pre;
  }
  if (u.cbn && !crChHere(k)) crChBuilt(u);
  if (u.def === "archmage" && !crChHere(k)) u.el = "evo";
  u.left = mvOf(u);
  c.st = "on";
  c.uid = u.id;
  c.at = -1;
  c.last = at;
  crFx({ k: first ? "chrise" : "chback", at: [at], ch: k, id: c.id });
  log("🖤 " + crChName(k) + (first ? " rises from the ruins of " + cells[at].name : c.id === "infiltrator" ? " returns, unseen" : " returns at " + cells[at].name) + ".");
}
/* from crTurn, after the god may have woken */
function crChTurn() {
  G.cr.fallen.forEach(function (k) {
    var c = crCh(k);
    if (c && (c.st === "pick" || c.st === "dead") && G.turn >= c.back) crChRise(k);
  });
}
/* from commit and the clock: who died, who is still being waited for */
function crChKeep() {
  G.cr.fallen.forEach(function (k) {
    var c = crCh(k);
    if (!c || c.st === "watch") return;
    var u = null;
    if (c.uid)
      u = G.units.filter(function (x) {
        return x.id === c.uid && !x.dead;
      })[0];
    if (c.st === "on" && !u) {
      c.st = "dead";
      c.back = G.turn + 2;
      c.at = -1;
      c.w = 0;
      if (c.id === "chimera") {
        c.id = "";
        crChChoose(k, "chimera");
      }
      crFx({ k: "chdie", at: [c.last], ch: k, id: c.id, back: c.back });
      log("💀 " + crChName(k) + " falls at " + cells[c.last].name + ". It returns on turn " + c.back + ".");
    } else if (c.st === "dead" && u) {
      /* a card had only put it aside */
      c.st = "on";
      delete c.pre;
    }
    if (c.st === "on" && u) {
      c.last = u.at;
      c.w = PH[G.ph] === "Draw" && ((u.def === "archmage" && !u.el) || u.cbn) ? 1 : 0;
    }
  });
}
/* Conquest: it corrupts the space it stands on, unless the team is there too */
function crChTaint() {
  var got = [];
  G.cr.fallen.forEach(function (k) {
    var u = crChUnit(k);
    if (!u || u.cd || crCor(u.at) || crHeld(u.at)) return;
    if (crTaint(u.at, true)) got.push(u.at);
  });
  if (!got.length) return;
  crFx({ k: "crack", at: got });
  log("Champions corrupt " + got.map(function (n) { return cells[n].name; }).join(", ") + ".");
  crSpreadPlan();
}
/* ---- playing it ---- */
/* does the team wait for this fallen player now? Only from what every screen knows */
function crChWaits(k) {
  var c = crCh(k);
  if (!c || c.st !== "on" || !crChHere(k)) return false;
  return PH[G.ph] === "Move" || (PH[G.ph] === "Draw" && !!c.w);
}
function crChIds(k, ids) {
  var u = crChUnit(k),
    o = {};
  if (u && ids && ids[u.id]) o[u.id] = true;
  return o;
}
function crChMove(k, it) {
  var ids = crChIds(k, it.ids),
    via = Array.isArray(it.via) ? it.via.slice(0, 40).map(Number) : null,
    to = +it.to;
  if (!Object.keys(ids).length) return "You only move your champion.";
  if (!cells[to] || cells[to].dungeon) return "Champions never enter dungeons.";
  if (msOn()) {
    var e = planMove(ids, to, CRS, via);
    if (!e)
      (G.plans || []).forEach(function (p) {
        if (p.o === CRS && ids[p.ids[0]]) p.chm = k;
      });
    return e;
  }
  return doMove(ids, to, CRS, via);
}
function crChRetreat(k, it) {
  var b = bAt(+it.at);
  if (!b || b.done) return "There is no such battle.";
  if (retreatOptions(b, k).indexOf(+it.dest) < 0) return "That retreat isn’t possible.";
  CRRT = k;
  try {
    doRetreat(b, CRS, +it.dest);
  } finally {
    CRRT = 0;
  }
  return "";
}
function crChIntent(k, it, go) {
  var c = crCh(k),
    e;
  switch (it.a) {
    case "crchamp":
      return doChamp(k, it);
    case "move":
      return crChMove(k, it);
    case "planx":
      G.plans = (G.plans || []).filter(function (p) {
        return !(p.id === +it.id && p.chm === k);
      });
      return "";
    case "retreat":
      if (G.rwin && +it.at !== G.rwin.at) return "Another battle is being fought. Wait for it to finish.";
      e = crChRetreat(k, it);
      if (!e && G.rwin) G.rwin.ok[k] = 1;
      return e;
    case "slip":
      var b = bAt(+it.at);
      if (!b || b.done) return "There is no such battle.";
      e = ifSlip(b, k, +it.dest);
      if (!e && G.rwin && G.rwin.at === b.at) G.rwin.ok[k] = 1;
      return e;
    case "school":
      if (it.s === "div") return "Champions can’t choose Divination.";
      e = doSchool(CRS, crChUnit(k) ? c.uid : -1, it.s);
      if (!e) crChDone();
      return e;
    case "chimera":
      e = doChimera(k, it);
      if (!e) crChDone();
      return e;
    case "ready":
      if (!multi()) return go();
      if (!crChWaits(k)) return "The team plays now. You lock in during Move.";
      G.ready = G.ready || {};
      G.ready[k] = !G.ready[k];
      checkReady();
      return "";
    case "next":
      return k === 1 || !multi() ? go() : "Only the host can skip ahead.";
    case "rwgo":
    case "fte":
    case "rln":
    case "march":
    case "autoq":
    case "autolock":
      return go();
  }
  return "Champions only move and fight.";
}
/* a school or a build is done: nobody waits for it any more */
function crChDone() {
  crChKeep();
  if (multi() && PH[G.ph] === "Draw") checkReady();
}
/* ---- the game plays a champion without a player: it hunts the nearest group it can beat, else it corrupts clean land ---- */
function crChPlay(k) {
  var u = crChUnit(k);
  if (!u || u.crm === G.turn || !crCan(u) || inFight(u)) return;
  u.crm = G.turn;
  var seen = crSeen(),
    pw = botPow([u]),
    prey = Object.keys(seen)
      .map(Number)
      .filter(function (n) {
        return !cells[n].dungeon && !crTruce(n) && pw >= botPow(seen[n]) * 1.1;
      }),
    d = prey.length ? crDist(prey) : {},
    ids = {};
  if (d[u.at] === undefined) {
    prey = [];
    cells.forEach(function (c, n) {
      if (crMay(n) && !c.dungeon && !c.sea && !seen[n]) prey.push(n);
    });
    d = crDist(prey);
  }
  if (d[u.at] === undefined || !d[u.at]) return;
  ids[u.id] = true;
  var r = computeReach(ids, CRS);
  if (!r) return;
  var to = Object.keys(r.dist)
    .map(Number)
    .filter(function (n) {
      return d[n] !== undefined && d[n] < d[u.at] && !cells[n].dungeon && (!seen[n] || prey.indexOf(n) >= 0);
    })
    .sort(function (a, b) {
      return d[a] - d[b] || r.dist[a] - r.dist[b] || a - b;
    })[0];
  if (to === undefined) return;
  /* it walks with everyone else */
  var pl = G.plans || [];
  if (!planMove(ids, to, CRS, null))
    G.plans.forEach(function (p) {
      if (pl.indexOf(p) < 0 || p.ids[0] === u.id) {
        p.chm = k;
        p.auto = 1;
      }
    });
}
/* the log says whose champion it is */
function crAs(k, fn) {
  var n = F[CRS].name;
  F[CRS].name = crChName(k);
  try {
    return fn();
  } finally {
    F[CRS].name = n;
  }
}
function crChGo() {
  G.cr.fallen.forEach(function (k) {
    if (crChSeat(k) && !crChHere(k))
      crAs(k, function () {
        crChPlay(k);
      });
  });
}
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (!crOn() || !it || (G.win && G.win.over)) return a0.apply(this, arguments);
    var k = from || +it.as || (acting === CRS ? crMe() : 0),
      me = this,
      ar = arguments;
    if (!k || !crChSeat(k)) return it.a === "crchamp" ? "You have no champion." : a0.apply(this, arguments);
    if (!from && seatTaken(k)) return "That champion is played by someone else.";
    return crAs(k, function () {
      return crChIntent(k, it, function () {
        /* a local game: Next belongs to nobody in particular */
        if (it.a === "next" || it.a === "ready") return a0.call(me, from, { a: it.a, as: actSeats()[0] });
        return a0.apply(me, ar);
      });
    });
  };
  var p0 = perform;
  perform = function (it) {
    if (it && !it.as && crMe()) it.as = crMe();
    return p0.apply(this, arguments);
  };
  var hs0 = humanSeats;
  humanSeats = function () {
    var r = hs0.apply(this, arguments);
    if (!crOn()) return r;
    return r.concat(G.cr.fallen.filter(crChWaits)).sort(function (a, b) {
      return a - b;
    });
  };
  var ct0 = ctl;
  ctl = function (o) {
    return ct0.apply(this, arguments) || (crOn() && NET.role !== "guest" && crNine(o) && !seatTaken(o));
  };
  /* phases wait for it */
  var pi0 = phaseIdle;
  phaseIdle = function () {
    var r = pi0.apply(this, arguments);
    if (!r || !crOn()) return r;
    var ph = PH[G.ph];
    /* Combat without a battle still opens for the god's spells */
    if (ph === "Combat" && G.cr.fT !== G.turn && !(G.win && G.win.over) && (crOmenDue("fight") || crPickSpell("fight"))) return false;
    return !G.cr.fallen.some(function (k) {
      var u = crChUnit(k);
      if (!u || !crChHere(k)) return false;
      if (ph === "Draw") return (u.def === "archmage" && !u.el) || !!u.cbn;
      if (ph !== "Move" || !(u.left > 0)) return false;
      var m = {};
      m[u.id] = true;
      var z = computeReach(m, CRS);
      return !!z && Object.keys(z.dist).length > 0;
    });
  };
  var n0 = nextPhase;
  nextPhase = function () {
    /* a build that was not finished in Draw */
    if (crOn() && PH[G.ph] === "Draw")
      G.cr.fallen.forEach(function (k) {
        crChBuilt(crChUnit(k));
      });
    var r = n0.apply(this, arguments);
    if (crOn() && G.cr.ch) crChKeep();
    if (crOn()) crGpKeep();
    return r;
  };
  /* ---- battles: the round menu, retreating, slipping away ---- */
  function its(b, k) {
    var u = crChUnit(k);
    return u && u.at === b.at && !u.cd && u.owner === CRS ? u : null;
  }
  var rn0 = rwNeed;
  rwNeed = function (b) {
    var r = rn0.apply(this, arguments);
    if (!crOn() || b.done || xDone(b) || b.rs) return r;
    return r.concat(
      G.cr.fallen.filter(function (k) {
        return crChHere(k) && its(b, k);
      }),
    );
  };
  var mv0 = movers;
  movers = function (b, o) {
    if (o === CRS && CRRT) o = CRRT;
    if (!crChSeat(o)) return mv0.apply(this, arguments);
    var u = its(b, o);
    return u && chMove(u) > 0 ? [u] : [];
  };
  var ro0 = retreatOptions;
  retreatOptions = function (b, o) {
    if (!crChSeat(o)) return ro0.apply(this, arguments);
    var u = movers(b, o)[0];
    if (!u) return [];
    return cells[b.at].nb.filter(function (w) {
      var c = cells[w];
      return (
        !c.dungeon &&
        (crCor(w) || !c.owner) &&
        (kw(u, "flying") || !mevWall(b.at, w)) &&
        !G.units.some(function (x) {
          return x.at === w && !x.dead && foe(x.owner, CRS);
        })
      );
    });
  };
  var iw0 = ifWho;
  ifWho = function (b, o) {
    if (!crChSeat(o)) return iw0.apply(this, arguments);
    var u = its(b, o);
    return u && ifUnit(u) ? [u] : [];
  };
  var io0 = ifOpts;
  ifOpts = function (b, o) {
    if (!crChSeat(o)) return io0.apply(this, arguments);
    return b && !b.done && b.round && ifWho(b, o).length ? retreatOptions(b, o) : [];
  };
  /* ---- the Chimera and the school ---- */
  var cm0 = chimeras;
  chimeras = function (k) {
    var r = cm0.apply(this, arguments);
    if (!crOn() || !G.cr.ch) return r;
    if (k === undefined)
      return r.concat(
        G.cr.fallen
          .map(function (q) {
            return crChSeat(q) && crCh(q).pre;
          })
          .filter(Boolean),
      );
    if (!crChSeat(k)) return r;
    var u = crChUnit(k);
    return crCh(k).pre ? [crCh(k).pre] : u && u.def === "chimera" ? [u] : [];
  };
  /* dungeons are not part of its range */
  var cr0 = computeReach;
  computeReach = function (ids) {
    var r = cr0.apply(this, arguments);
    if (r && r.dist && crOn() && G.cr.ch && G.units.some(function (u) { return u.chm && ids && ids[u.id]; }))
      Object.keys(r.dist).forEach(function (n) {
        if (cells[n].dungeon) delete r.dist[n];
      });
    return r;
  };
  /* ---- what every champion has ---- */
  var kw0 = kw;
  kw = function (u, k) {
    if (k === "amphibious" && u && u.chm) return true;
    return kw0.apply(this, arguments);
  };
  /* ---- sight ---- */
  var ps0 = planSeen;
  planSeen = function (p, v) {
    if (!crOn()) return ps0.apply(this, arguments);
    var nine = v === CRS || crNine(v);
    if (p.o === CRS || nine) return p.o === CRS && nine;
    return ps0.apply(this, arguments);
  };
  var lw0 = logViewer;
  logViewer = function () {
    return crMe() && (NET.role === "guest" || acting === CRS) ? CRS : lw0.apply(this, arguments);
  };
  /* the whole map is open to it */
  var fg0 = fogged;
  fogged = function () {
    if (acting === CRS && crOn()) return false;
    return fg0.apply(this, arguments);
  };
  var lv0 = losVisFor;
  losVisFor = function (k) {
    if (k !== CRS || !crOn()) return lv0.apply(this, arguments);
    var v = {};
    cells.forEach(function (c, n) {
      v[n] = 0;
    });
    return v;
  };
  var sn0 = snapshot;
  snapshot = function (k) {
    var o;
    if (k && crNine(k)) {
      var f = G.fogOn,
        h = G.hideUnits;
      G.fogOn = false;
      G.hideUnits = false;
      try {
        o = sn0.call(this, CRS);
      } finally {
        G.fogOn = f;
        G.hideUnits = h;
      }
    } else o = sn0.apply(this, arguments);
    var g = o && o.G;
    /* where a hidden Infiltrator comes back */
    if (k && !crNine(k) && g && g !== G && g.cr && g.cr.fxq)
      g.cr.fxq = g.cr.fxq.filter(function (e) {
        return e.k !== "chback" || e.id !== "infiltrator";
      });
    if (k && g && g !== G && g.cr && g.cr.ch)
      Object.keys(g.cr.ch).forEach(function (q) {
        if (+q === k) return;
        delete g.cr.ch[q].pre;
        delete g.cr.ch[q].last;
        if (!crNine(k)) delete g.cr.ch[q].at;
      });
    return o;
  };
  var rr0 = render;
  render = function () {
    crChLook();
    return rr0.apply(this, arguments);
  };
  /* a champion's player can come back to it like to a kingdom */
  var so0 = seatOpenFor;
  seatOpenFor = function (k) {
    return so0.apply(this, arguments) || (isSeat(k) && k >= 2 && !NET.lobby && crChSeat(k) && !seatLive(k) && !botLevel(k));
  };
})();
/* which side this screen looks from */
function crChLook() {
  if (!G) return;
  if (!crOn()) {
    if (acting === CRS) acting = 1;
    CRLOC = 0;
    return;
  }
  if (NET.role === "guest") {
    if (crMe()) acting = CRS;
    else if (acting === CRS) acting = NET.seat || 1;
    return;
  }
  var l = crLocals();
  if (CRLOC && l.indexOf(CRLOC) < 0) CRLOC = 0;
  /* nothing else left to play here: the champion it is */
  if (!CRLOC && l.length && !actSeats().some(localOK)) CRLOC = l[0];
  if (CRLOC) acting = CRS;
  else if (acting === CRS)
    acting =
      actSeats().filter(function (k) {
        return localOK(k);
      })[0] || 1;
}
