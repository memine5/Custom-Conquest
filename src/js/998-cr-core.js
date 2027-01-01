/* ===== Corruption (the mode against the Waking God), step 1: rules =====
   Everyone is one team against the god's side, which is the neutral side 9. All state is in G.cr and only the host changes it:
   {n (players at the start), cor {space: turn}, next [spaces that turn next], dead [{n, c, t}],
    hearts [{i, k (seat it was placed for), at, kd (kind), uid, hp, mhp, dead}], god {st: "sleep"|"walk"|"dead", uid, at, hp, mhp, atk},
    fallen [seats], gave {seat: turn}, step (last clock step), mvT (turn the minions moved), mana, omen, fxq (pictures to play)}.
   Spells (998-cr-spells): manT, cast, sp, fed, run ... are explained there.
   Clock (crSteps, called around nextPhase): Draw = the turn starts (rise, spread, gifts, the god wakes), Go = minions and the god
   move, Conquest = cleaning, Recruit = the god's side buys. The alliance of the team is simply every pair in G.ally. */
/* by the number of kingdoms, 1 to 4 */
var CRHHP = [0, 10, 15, 20, 25],
  CRGHP = [0, 30, 50, 70, 90],
  CRWAKE = 10,
  CRCOL = F[CRS].c;
var CRKIND = {
  growth: {
    n: "Heart of Growth",
    ic: "🌱",
    on: "Corruption spreads 1 extra space a turn.",
    off: "Cleaning a space also cleans 1 corrupted space next to it.",
  },
  swarms: {
    n: "Heart of Swarms",
    ic: "🪲",
    on: "Minions cost the god 1 less mana (at least 1).",
    off: "Every player gains 2 free Foot Soldiers at their capital each turn.",
  },
  wrath: {
    n: "Heart of Wrath",
    ic: "💢",
    on: "Spells cost the god 1 less mana (at least 1).",
    off: "Every player draws 1 extra Event card each turn.",
  },
  veils: {
    n: "Heart of Veils",
    ic: "🌫️",
    on: "Fog covers corrupted land and hides the minions on it.",
    off: "The team sees all corrupted land and the spaces next to it.",
  },
  hunger: {
    n: "Heart of Hunger",
    ic: "🍽️",
    on: "Every player loses 10% of their income.",
    off: "Every player gains 10g more income each turn.",
  },
  graves: {
    n: "Heart of Graves",
    ic: "⚰️",
    on: "The dead rise as 2 Shades each instead of 1.",
    off: "The first 3 land units that each player loses in a turn return to their capital. Elites do not.",
  },
  storms: {
    n: "Heart of Storms",
    ic: "🌩️",
    on: "Ships get -1 move. Ships on or next to corruption take 1 hit each turn.",
    off: "Ships and Flying units get +1 move.",
  },
  blood: {
    n: "Heart of Blood",
    ic: "🩸",
    on: "Minions get +1 to attack rolls.",
    off: "Your units get +1 to attack rolls against the god’s side.",
  },
  rot: {
    n: "Heart of Rot",
    ic: "🦠",
    on: "Black Rot and Swallow deal twice as many hits.",
    off: "Swallow deals half as many hits and the god can’t cast Black Rot.",
  },
};
function crOn() {
  return !!(G && G.cr);
}
function crCor(n) {
  return !!(G && G.cr && G.cr.cor[n]);
}
function crCount() {
  return Object.keys(G.cr.cor).length;
}
function crHearts() {
  return G.cr.hearts.filter(function (h) {
    return !h.dead;
  });
}
function crLives(kd) {
  return crOn() && G.cr.hearts.some(function (h) {
    return h.kd === kd && !h.dead;
  });
}
function crBroke(kd) {
  return crOn() && G.cr.hearts.some(function (h) {
    return h.kd === kd && h.dead;
  });
}
function crGod() {
  var g = crOn() && G.cr.god;
  return g && g.st === "walk" ? unitById(g.uid) : null;
}
function crIs(u) {
  return !!u && String(u.def).slice(0, 3) === "cr-";
}
/* a building does not count as a group: it neither cleans land nor draws minions on its own */
function crBld(u) {
  return isCastle(u) || u.def === "fort" || u.def === "citadel";
}
function crTeam(u) {
  return !u.dead && !u.cd && isSeat(u.owner) && !isOff(u.owner);
}
function crCap(k) {
  return cells.findIndex(function (c) {
    return c.cap === k;
  });
}
/* the capitals that still stand */
function crCaps() {
  return actSeats()
    .map(crCap)
    .filter(function (n) {
      return n >= 0;
    });
}
/* how many steps every space is from the nearest of the goals. ok(w) = may be crossed; minions walk over the sea, never into dungeons */
function crDist(goals, ok) {
  var d = {},
    q = [];
  goals.forEach(function (n) {
    if (d[n] === undefined) {
      d[n] = 0;
      q.push(n);
    }
  });
  for (var i = 0; i < q.length; i++)
    cells[q[i]].nb.forEach(function (w) {
      if (d[w] !== undefined || cells[w].dungeon || (ok && !ok(w))) return;
      d[w] = d[q[i]] + 1;
      q.push(w);
    });
  return d;
}
/* the way the god's minions walk: over land whenever there is a land way to a goal, however long (a sea space counts like CRSEA
   steps on land). d = what the rest of the way costs, the space itself included */
var CRSEA = 100;
function crWay(goals, ok) {
  var d = {},
    q = [],
    c = function (n) {
      return cells[n].sea ? CRSEA : 1;
    };
  goals.forEach(function (n) {
    if (d[n] === undefined) {
      d[n] = c(n) - 1;
      q.push(n);
    }
  });
  for (var i = 0; i < q.length; i++)
    cells[q[i]].nb.forEach(function (w) {
      if (cells[w].dungeon || (ok && !ok(w))) return;
      var x = d[q[i]] + c(w);
      if (d[w] !== undefined && d[w] <= x) return;
      d[w] = x;
      q.push(w);
    });
  return d;
}
/* every space within r steps, dungeons too */
function crNear(at, r) {
  var d = {},
    q = [at];
  d[at] = 0;
  for (var i = 0; i < q.length; i++)
    if (d[q[i]] < r)
      cells[q[i]].nb.forEach(function (w) {
        if (d[w] === undefined) {
          d[w] = d[q[i]] + 1;
          q.push(w);
        }
      });
  return q;
}
/* a picture and sound for every screen (998-cr-fx plays each one once) */
function crFx(e) {
  var c = G.cr;
  c.fxn = (c.fxn || 0) + 1;
  e.s = c.fxn;
  e.t = G.turn;
  c.fxq = (c.fxq || [])
    .filter(function (x) {
      return x.t >= G.turn - 1;
    })
    .concat([e])
    .slice(-40);
}
/* ---- setup ---- */
function crSetup() {
  var ks = actSeats(),
    n = ks.length,
    kinds = shuffleArr(Object.keys(CRKIND)),
    hp = CRHHP[n];
  G.cr = { n: n, pts: {}, fellT: {}, all: ks.slice(), cor: {}, next: [], hold: {}, dead: [], hearts: [], god: { st: "sleep" }, fallen: [], gave: {}, step: 0, mvT: 0, mana: 0, omen: null, fxq: [], fxn: 0 };
  if (CRGPNEW) G.cr.gp = CRGPNEW;
  G.ally = [];
  ks.forEach(function (a) {
    ks.forEach(function (b) {
      if (a < b) G.ally.push([a, b]);
    });
  });
  /* nobody leads in a team */
  if (G.catchup) G.catchup.cu4 = false;
  G.win = { m: {}, over: null };
  crPlaceHearts(ks).forEach(function (h, i) {
    var u = addUnit("cr-heart", CRS, h.at);
    u.hp = u.mhp = hp;
    u.left = 0;
    G.cr.hearts.push({ i: i, k: h.k, at: h.at, kd: kinds[i % kinds.length], uid: u.id, hp: hp, mhp: hp });
    crNear(h.at, 1).forEach(function (w) {
      crTaint(w, true);
    });
  });
  crSpreadPlan();
  log("The Corruption beats in " + G.cr.hearts.length + (G.cr.hearts.length === 1 ? " Heart" : " Hearts") + ". The god wakes on turn " + CRWAKE + ", or when the last Heart breaks.");
}
/* ---- corruption ---- */
function crMay(n) {
  var c = cells[n];
  return !!c && !crCor(n) && !fatedAt(n) && (!c.cap || G.cr.fallen.indexOf(c.cap) >= 0);
}
function crTaint(n, quiet) {
  if (!crMay(n)) return false;
  G.cr.cor[n] = G.turn || 1;
  if (cells[n].dungeon) crDunLeave(n);
  if (!quiet) crFx({ k: "crack", at: [n] });
  return true;
}
/* the guardians of a corrupted dungeon leave it and hunt */
function crDunLeave(n) {
  var gs = G.units.filter(function (u) {
      return u.at === n && u.def === "guardian" && !u.dead && u.owner === 9;
    }),
    out = cells[n].nb.filter(function (w) {
      return !cells[w].dungeon;
    });
  if (!gs.length || !out.length) return;
  var to = out.sort(function (a, b) {
    return (cells[a].sea ? 1 : 0) - (cells[b].sea ? 1 : 0) || a - b;
  })[0];
  G.cr.dun = G.cr.dun || {};
  G.cr.dun[n] = gs.length;
  G.mvseq = (G.mvseq || 0) + 1;
  gs.forEach(function (u) {
    u.at = to;
    u.rev = true;
    u.owner = CRS;
    u.mv = { s: G.mvseq, r: [n, to], tp: 0 };
  });
  log("🕳️ Corruption reaches " + cells[n].name + ": its " + gs.length + (gs.length === 1 ? " guardian leaves and hunts." : " guardians leave and hunt."));
}
/* a dungeon the minions fought for (Command): 0 = none, 1 = they are in it but somebody else is too, 2 = nobody else is left. It also
   counts as won when the last guardian and the last minion died together */
function crRaidAt(n) {
  if (!cells[n].dungeon || crCor(n)) return 0;
  var mine = 0,
    other = 0,
    lk = G.dLK && G.dLK[n];
  G.units.forEach(function (u) {
    if (u.at !== n || u.dead || u.cd) return;
    if (u.owner === CRS) mine++;
    else other++;
  });
  if (other) return mine ? 1 : 0;
  return mine || (lk && lk.k === CRS && lk.t === G.turn) ? 2 : 0;
}
/* Conquest: a dungeon they won is corrupted, without a reward for anyone. Minions that did not win are put out */
function crRaidEnd() {
  cells.forEach(function (c, n) {
    var r = crRaidAt(n);
    if (!r) return;
    if (G.dLK && r > 1) delete G.dLK[n];
    if (r > 1 && crTaint(n)) return log("🕳️ The god’s minions take the dungeon at " + c.name + ". It is corrupted.");
    crDunOut(n);
    if (r > 1) spawnGuardians(n, (G.cr.dun && G.cr.dun[n]) || 1);
    log("🕳️ The god’s minions are driven out of the dungeon at " + c.name + ".");
  });
}
/* a fight between the god's army and neutral units that no player can see is played to its end at once, so nobody waits for it */
function crUnseenFights() {
  if (crGpOn()) return;
  var ks = seatKs().filter(function (k) {
    return !isOff(k);
  });
  (G.battles || []).forEach(function (b) {
    if (
      xDone(b) ||
      inB(b).some(function (u) {
        return !noSeat(u.owner) || u.chm;
      }) ||
      ks.some(function (k) {
        return (!G.fogOn || (G.fog && G.fog.rev && G.fog.rev[k] && G.fog.rev[k][b.at])) && (!G.hideUnits || losVisFor(k)[b.at] !== undefined);
      })
    )
      return;
    for (var i = 0; i < 200 && !xDone(b) && !b.pk; i++) roundAuto(b);
    b.anim = null;
  });
}
/* the god's minions never stay in a dungeon that is not corrupted */
function crDunOut(n) {
  var to = cells[n].nb.filter(function (w) {
    return !cells[w].dungeon;
  })[0];
  G.units.forEach(function (u) {
    if (u.at !== n || u.dead || u.owner !== CRS) return;
    if (to === undefined) u.dead = true;
    else u.at = to;
  });
}
/* Dark bargain Forbidden Pages: nothing is cleaned this turn. A Heart that breaks still frees its land (CRFREE) */
var CRFREE = 0;
/* by = the player whose group cleaned it: they get it when nobody owned it */
function crClean(n, by) {
  if (!crCor(n)) return false;
  var c = cells[n],
    C = G.cr;
  /* Deep Root holds it */
  if (crRooted(n) || (C.ncl === G.turn && !CRFREE)) return false;
  delete C.cor[n];
  /* what was cleaned this turn and the turn before */
  if (!C.cl || C.cl.t !== G.turn) {
    C.clp = C.cl;
    C.cl = { t: G.turn, at: [] };
  }
  C.cl.at.push(n);
  C.dead = C.dead.filter(function (x) {
    return x.n !== n;
  });
  if (c.dungeon) {
    crDunOut(n);
    var cnt = (C.dun && C.dun[n]) || (G.dTok[n] || 0) + 1,
      inn = G.units.filter(function (u) {
        return u.at === n && !u.dead && isSeat(u.owner);
      });
    if (inn.length) dungeonExit(n, inn);
    if (C.dun) delete C.dun[n];
    if (
      G.units.some(function (u) {
        return u.at === n && !u.dead && isSeat(u.owner);
      })
    )
      (G.dRe = G.dRe || {})[n] = cnt;
    else spawnGuardians(n, cnt);
  } else if (!c.owner && by && !c.sea) c.owner = by;
  return true;
}
/* where corruption goes next turn: one space for each living Heart (two with Growth, once), close to it and leaning towards the capitals */
function crSpreadPlan() {
  var C = G.cr,
    dc = crDist(crCaps()),
    pick = {},
    /* what a player god has chosen stays */
    kept = crGlowKeep();
  C.next = [];
  crHearts().forEach(function (h) {
    var dh = {},
      q = [h.at],
      n = h.kd === "growth" ? 2 : 1;
    dh[h.at] = 0;
    /* only over corruption, so the stain stays in one piece */
    for (var i = 0; i < q.length; i++)
      cells[q[i]].nb.forEach(function (w) {
        if (dh[w] !== undefined) return;
        dh[w] = dh[q[i]] + 1;
        if (crCor(w)) q.push(w);
      });
    kept = kept.filter(function (w) {
      if (!n || dh[w] === undefined) return true;
      n--;
      pick[w] = 1;
      C.next.push(w);
    });
    Object.keys(dh)
      .map(Number)
      .filter(function (w) {
        return crMay(w) && !pick[w];
      })
      .map(function (w) {
        return { w: w, s: dh[w] + 0.45 * (dc[w] === undefined ? 12 : dc[w]) + (cells[w].sea ? 0.7 : 0) + (cells[w].dungeon ? 1 : 0) + Math.random() * 1.2 };
      })
      .sort(function (a, b) {
        return a.s - b.s;
      })
      .slice(0, n)
      .forEach(function (x) {
        pick[x.w] = 1;
        C.next.push(x.w);
      });
  });
}
/* ---- the clock ---- */
function crTurn() {
  var C = G.cr;
  if (G.turn < 2) return;
  /* the dead of the turn before last rise */
  var up = [];
  C.dead = C.dead.filter(function (x) {
    if (G.turn < x.t + 2) return true;
    if (crCor(x.n)) {
      var c = x.c * (crLives("graves") ? 2 : 1);
      crSpawn("cr-shade", x.n, c);
      up.push(x.n);
      log("🪦 " + c + (c === 1 ? " Shade rises" : " Shades rise") + " from the dead at " + cells[x.n].name + ".");
    }
    return false;
  });
  if (up.length) crFx({ k: "rise", at: up });
  var got = C.next.filter(function (n) {
    return crTaint(n, true);
  });
  if (crHearts().length) crFx({ k: "beat", at: crHearts().map(function (h) { return h.at; }) });
  if (got.length) {
    crFx({ k: "crack", at: got });
    log("Corruption spreads to " + got.map(function (n) { return cells[n].name; }).join(", ") + ".");
  }
  crGifts();
  if (C.god.st === "sleep" && (G.turn >= CRWAKE || !crHearts().length)) crWake();
  crPartOffer();
  crChTurn();
  crSpreadPlan();
}
function crGifts() {
  var ks = actSeats();
  if (crBroke("swarms"))
    ks.forEach(function (k) {
      var n = crCap(k);
      if (n >= 0) for (var i = 0; i < 2; i++) addUnit("foot", k, n);
    });
  if (crBroke("wrath") && !G.noCards)
    ks.forEach(function (k) {
      if (ensureCards().deck[k]) drawFor(k, 1);
    });
  if (crLives("storms")) {
    var at = {};
    G.units.forEach(function (u) {
      if (!crTeam(u) || u.on || !isSeaU(u)) return;
      if (crCor(u.at) || cells[u.at].nb.some(crCor)) (at[u.at + "|" + u.owner] = at[u.at + "|" + u.owner] || []).push(u.id);
    });
    Object.keys(at).forEach(function (q) {
      var p = q.split("|");
      trapHit({ t: "crstorm", o: CRS }, +p[0], +p[1], 1, 0, false, at[q]);
    });
  }
}
function crConquest() {
  var C = G.cr,
    by = {},
    foes = {},
    done = [];
  crChTaint();
  G.units.forEach(function (u) {
    if (u.dead || u.cd) return;
    if (noSeat(u.owner)) foes[u.at] = 1;
    else if (crTeam(u) && !crBld(u) && !u.ag && !u.ph && crCor(u.at)) (by[u.at] = by[u.at] || []).push(u.owner);
  });
  Object.keys(C.cor).forEach(function (n) {
    n = +n;
    if (C.ncl === G.turn) return;
    if (by[n] && !foes[n] && !crRooted(n)) done.push(n);
  });
  var all = [];
  done.forEach(function (n) {
    if (!crClean(n, by[n][0])) return;
    all.push(n);
    crCleaned(n, by[n]);
    crPt(by[n][0], "c", 1);
    if (crBroke("growth")) {
      var w = cells[n].nb.filter(function (x) {
        return crCor(x) && !foes[x] && done.indexOf(x) < 0;
      })[0];
      if (w !== undefined && crClean(w, by[n][0])) {
        all.push(w);
        crPt(by[n][0], "c", 1);
      }
    }
  });
  if (all.length) {
    crFx({ k: "clean", at: all });
    log("✨ Cleaned: " + all.map(function (n) { return cells[n].name; }).join(", ") + ".");
    crSpreadPlan();
  }
  /* Graves, broken: the first losses of the turn come back */
  if (C.ret) {
    Object.keys(C.ret).forEach(function (k) {
      var n = isOff(+k) ? -1 : crCap(+k);
      if (n < 0) return;
      C.ret[k].forEach(function (d) {
        addUnit(d, +k, n);
      });
      log("⚰️ " + C.ret[k].length + (C.ret[k].length === 1 ? " fallen unit of " : " fallen units of ") + F[k].name + " return to their capital.");
    });
    delete C.ret;
  }
}
/* runs what is due, once: before and after every phase change, so skipped phases never swallow a step */
function crSteps() {
  if (!crOn() || (G.win && G.win.over) || NET.role === "guest" || !G.ph) return;
  var C = G.cr,
    due = [
      ["Draw", crDrawStep],
      ["Conquest", crConqStep],
      ["Recruit", crRecStep],
      ["Income", crIncStep],
    ];
  due.forEach(function (d) {
    var m = G.turn * 10 + PH.indexOf(d[0]);
    if (C.step < m && G.turn * 10 + G.ph >= m) {
      C.step = m;
      /* a turn that was joined late (a loaded game) skips nothing: steps only ever run in order */
      if (PH[G.ph] === d[0]) d[1]();
    }
  });
  crPartGrow();
  /* the Plan steps of Move and Combat: the spells are cast there, once the step is open (a skipped phase has none) */
  if (PH[G.ph] === "Move" && G.ms === "prep" && C.goT !== G.turn && !C.run) {
    C.goT = G.turn;
    crRun("go");
  }
  if (PH[G.ph] === "Combat" && G.cs === "prep" && C.fT !== G.turn && !C.run) {
    C.fT = G.turn;
    crRun("fight");
  }
  /* Bullet time and Time Stop: that player moves first, before the god’s side too */
  if (PH[G.ph] === "Move" && G.ms === "move" && !btCur()) crGoMove();
}
/* spells come first in every step (998-cr-spells); what the step itself does follows in crAfter, once the last spell has played */
function crDrawStep() {
  crTurn();
  crManaIn();
  crRun("draw");
}
function crConqStep() {
  /* an Omen meant for a Combat that a rule skipped */
  if (G.cr.fT !== G.turn) crLand("fight");
  crRun("conq");
}
/* Income: the debts are called. Without debts nothing happens and nothing waits */
function crIncStep() {
  if (!crGpOn() && crDebtors().length) crRun("income");
}
function crRecStep() {
  crRun("recruit");
}
/* Go: the minions walk together with the plans (998-creature-walk), the god steps and attacks after them */
function crGoMove() {
  if (G.cr.mvT === G.turn) return;
  if (G.cwT !== G.turn) cwAlone();
  G.cr.mvT = G.turn;
  crGodMove();
}
function crAfter(m) {
  if (m === "fight") {
    /* no battle, or none that is left: Combat has nothing more to wait for */
    if (PH[G.ph] === "Combat" && G.cs === "prep") autoSkip();
  } else if (m === "income") {
    if (PH[G.ph] === "Income" && !crGpOn()) autoSkip();
  } else if ((m === "conq" || m === "recruit") && crGpOn()) {
    /* a player god casts and chooses during the phase: the rest follows when it ends (crGpLeave) */
    G.cr.late = m;
    if (m === "recruit") crBroods();
    crGpWait();
    if (!G.cr.gp.w) autoSkip();
  } else if (m === "conq") crConquest();
  else if (m === "recruit") crRecruit();
}
(function () {
  var n0 = nextPhase;
  nextPhase = function () {
    crSteps();
    if (crStay()) return;
    var r = n0.apply(this, arguments);
    crSteps();
    return r;
  };
  var s0 = startBattles;
  startBattles = function () {
    if (crOn() && NET.role !== "guest" && !(G.win && G.win.over)) {
      /* the Move phase was skipped: they still move */
      if (!G.cr.run) crGoMove();
      crGuard();
      crUnmask();
      var r = s0.apply(this, arguments);
      crUnseenFights();
      return r;
    }
    return s0.apply(this, arguments);
  };
  var sl0 = startLobby;
  startLobby = function () {
    var L = NET.lobby,
      cr = !!(L && L.set && L.set.cr);
    if (cr) crForce(L);
    /* the map belongs to other players: make it again */
    if (cr && NET.role !== "guest" && !lobPend() && ACT.length !== lobOn()) fresh(S, MT);
    var r = sl0.apply(this, arguments);
    if (cr && !NET.lobby && G && NET.role !== "guest") {
      crSetup();
      commit();
    }
    return r;
  };
  /* the usual ways to end a game are off in this mode */
  var w0 = winEnd;
  winEnd = function (w, why, kind) {
    if (crOn() && kind !== "cr") return;
    var r = w0.apply(this, arguments);
    if (kind === "cr") G.win.over.cr = G.cr.god.st === "dead" ? 1 : 0;
    return r;
  };
  var aw0 = allyWinCheck;
  allyWinCheck = function () {
    if (crOn()) return;
    return aw0.apply(this, arguments);
  };
  var ai0 = allyIntent;
  allyIntent = function (k, it) {
    if (crOn() && /^ally(req|ans|brk|cancel)$/.test(it.a)) return "The whole team is allied in this mode.";
    return ai0.apply(this, arguments);
  };
  /* a corrupted dungeon is empty: nothing to clear until it refills */
  var d0 = dungeons;
  dungeons = function () {
    var off = [];
    if (crOn()) {
      /* right after a battle (one dungeon only) a won raid waits for Conquest */
      if (arguments[0] === undefined) crRaidEnd();
      else if (crRaidAt(+arguments[0]) > 1) return;
    }
    if (crOn())
      cells.forEach(function (c, n) {
        if (c.dungeon && crCor(n)) {
          off.push([c, c.dungeon]);
          c.dungeon = 0;
        }
      });
    try {
      return d0.apply(this, arguments);
    } finally {
      off.forEach(function (x) {
        x[0].dungeon = x[1];
      });
    }
  };
  /* income and regions */
  var h0 = holdsR;
  holdsR = function (r) {
    if (crOn() && regs[r] && regs[r].cells.some(crCor)) return false;
    return h0.apply(this, arguments);
  };
  var in0 = income;
  income = function (k) {
    var v = in0.apply(this, arguments);
    if (!crOn()) return v;
    if (crLives("hunger")) v = Math.floor(v * 0.9);
    if (crBroke("hunger")) v += 10;
    return v;
  };
  var m0 = mvOf;
  mvOf = function (u) {
    var m = m0.apply(this, arguments);
    if (!(m > 0) || !crOn() || noSeat(u.owner)) return m;
    var sea = hasKw(def(u.def), "seaborne");
    if (sea && crLives("storms")) m = Math.max(1, m - 1);
    if (crBroke("storms") && (sea || kw(u, "flying"))) m++;
    return m;
  };
  /* +1 to rolls: Blood, both ways, and the Swarm of Shades. Hearts have no attack. */
  var rs0 = rollSet;
  rollSet = function (b, us) {
    if (!crOn()) return rs0.apply(this, arguments);
    us = us.filter(function (u) {
      return u.def !== "cr-heart";
    });
    var out = rs0.call(this, b, us),
      sh = 0,
      vs = false,
      live = crLives("blood"),
      gift = crBroke("blood");
    inB(b).forEach(function (u) {
      if (u.dead || u.owner !== CRS) return;
      vs = true;
      if (u.def === "cr-shade") sh++;
    });
    sh = Math.min(3, Math.floor(sh / 5));
    out.forEach(function (x) {
      var p = 0;
      if (x.o === CRS) {
        if (live && crIs(x.u)) p++;
        if (x.u.def === "cr-shade") p += sh;
      } else if (gift && vs) p++;
      if (!p) return;
      x.v += p;
      x.hit = x.v >= RULES.hit;
    });
    return out;
  };
  /* losses: who rises, who returns */
  var dh0 = dealHit;
  dealHit = function (x, t) {
    if (!crOn() || !t) return dh0.apply(this, arguments);
    var a = Array.prototype.slice.call(arguments),
      was = !!(t.dead || t.cd),
      o = t.owner;
    if (!was && crIs(t) && crShield(a) === false) return;
    t = a[1];
    was = !!(t.dead || t.cd);
    o = t.owner;
    var hp0 = t.hp,
      r = dh0.apply(this, a);
    if (!was && x) crPtHit(x.o || (x.u && x.u.owner), t, hp0, !!t.dead);
    if (!was && t.dead && !crMadden(x, t, o)) crLost(x, t, o);
    return r;
  };
  var cm0 = commit;
  commit = function () {
    if (G && NET.role !== "guest" && G.cr) {
      try {
        crHoldFast();
        crBargKeep();
        crKeepUp();
        if (G.fx && G.fx.bt && G.fx.bt.t === G.turn && G.fx.bt.done && G.cr.mvT !== G.turn && PH[G.ph] === "Move" && G.ms === "move") crGoMove();
        crFallCheck();
        if (G.cr.ch) crChKeep();
        crGpKeep();
        crEndCheck();
      } catch (e) {
        try {
          console.error("Corruption check failed", e);
        } catch (e2) {}
      }
    }
    return cm0.apply(this, arguments);
  };
  var dc0 = doConcede;
  doConcede = function (k) {
    if (!crOn() || CRFALL || !multi() || !isSeat(k) || isOff(k) || (G.win && G.win.over)) return dc0.apply(this, arguments);
    crFall(k, true);
    crEndCheck();
    return "";
  };
  var ap0 = applyIntent;
  applyIntent = function (from, it) {
    if (it && it.a === "crgold") return crGift(from || +it.as || acting, +it.to, Math.floor(+it.n));
    return ap0.apply(this, arguments);
  };
})();
function crLost(x, t, o) {
  var C = G.cr;
  if (t.def === "cr-heart") return crHeartDies(t, x);
  if (t.def === "cr-god") {
    C.god.st = "dead";
    C.god.t = G.turn;
    crFx({ k: "goddies", at: [t.at] });
    return;
  }
  if (t.def === "cr-wyrm") return (C.breath = C.breath || []).push(t.at);
  if (!isSeat(o)) return;
  if (x && x.o === CRS && crCor(t.at) && !crBld(t)) {
    var e = C.dead.filter(function (d) {
      return d.n === t.at && d.t === G.turn;
    })[0];
    if (e) e.c++;
    else C.dead.push({ n: t.at, c: 1, t: G.turn });
  }
  var d = def(t.def);
  if (crBroke("graves") && d && !d.elite && !crBld(t) && !hasKw(d, "seaborne") && !t.summoned && !t.ph) {
    if (C.retT !== G.turn) {
      C.retT = G.turn;
      C.retN = {};
    }
    if ((C.retN[o] || 0) < 3) {
      C.retN[o] = (C.retN[o] || 0) + 1;
      C.ret = C.ret || {};
      (C.ret[o] = C.ret[o] || []).push(t.def);
    }
  }
}
/* ---- gold between teammates ---- */
function crGift(k, to, n) {
  if (!crOn()) return "Gold can only be given in Corruption.";
  if (!isSeat(to) || to === k || isOff(to) || isOff(k)) return "Pick a teammate.";
  if (!(n > 0)) return "Choose how much gold to give.";
  if (G.cr.gave[k] === G.turn) return "You already gave gold this turn.";
  if (n > G.gold[k]) return "You don’t have that much gold.";
  G.gold[k] -= n;
  G.gold[to] += n;
  G.cr.gave[k] = G.turn;
  log("🤝 " + F[k].name + " gives " + n + "g to " + F[to].name + ".");
  return "";
}
/* ---- a capital falls ---- */
var CRFALL = 0;
function crFallCheck() {
  if (!crOn() || CRFALL || !G.ph || (G.win && G.win.over)) return;
  actSeats().forEach(function (k) {
    var n = crCap(k);
    if (n < 0) return;
    if (
      (G.battles || []).some(function (b) {
        return b.at === n && !b.done;
      })
    )
      return;
    var mine = false,
      foe9 = false,
      cas = false;
    G.units.forEach(function (u) {
      if (u.dead || u.at !== n) return;
      if (u.owner === CRS) {
        foe9 = true;
        if (isCastle(u)) cas = true;
      } else if (isSeat(u.owner)) mine = true;
    });
    /* a castle that is only waiting for its battle to end still has its owner; a capital without a castle falls when it is empty */
    if (cas || (foe9 && !mine && PH[G.ph] === "Conquest")) crFall(k, false);
  });
}
/* the price of a unit decides what it turns into */
function crTurned(d) {
  var c = d ? +d.cost || 0 : 0;
  if (d && d.elite) return ["cr-hulk", "cr-hulk"];
  return [c >= 10 ? "cr-hulk" : c >= 4 ? (Math.random() < 0.5 ? "cr-lurker" : "cr-watcher") : "cr-shade"];
}
function crFall(k, gave) {
  var C = G.cr,
    n = crCap(k);
  if (C.fallen.indexOf(k) >= 0) return;
  C.fallen.push(k);
  C.fellT[k] = G.turn;
  var add = [];
  G.units.forEach(function (u) {
    if (u.dead || u.owner !== k) return;
    if (crBld(u)) {
      u.owner = CRS;
      return;
    }
    crTurned(def(u.def)).forEach(function (d) {
      add.push([d, u.at]);
    });
    u.lrz = 1;
    u.dead = true;
  });
  /* units a Watcher holds stay with it for good */
  G.units.forEach(function (u) {
    if (u.pso === k) {
      delete u.pso;
      delete u.pst;
    }
  });
  purge();
  add.forEach(function (a) {
    if (!cells[a[1]].dungeon) crSpawn(a[0], a[1], 1);
  });
  cells.forEach(function (c, i) {
    if (c.owner === k || i === n) crTaint(i, true);
    if (c.own2 === k) {
      c.own2 = 0;
      c.shp = null;
    }
  });
  log("💀 " + F[k].name + (gave ? " gives up" : "’s capital falls") + ". Their land is corrupted and their units join the god’s side.");
  crChFallen(k);
  CRFALL++;
  try {
    seatOut(k, { kind: "cr", by: CRS, nm: F[CRS].name });
  } finally {
    CRFALL--;
  }
  G.gold[k] = 0;
  crSpreadPlan();
}
function crEndCheck() {
  if (!crOn() || !G.win || G.win.over || !G.ph) return;
  var C = G.cr,
    busy = (G.battles || []).some(function (b) {
      return !b.done;
    });
  if (C.god.st === "dead" && !busy) {
    winEnd(0, "The god is dead and the corruption withers.", "cr");
  } else if (C.fallen.length * 2 > C.n) {
    winEnd(0, C.n === 1 ? "The capital has fallen." : C.fallen.length + " of " + C.n + " capitals have fallen.", "cr");
  }
}
