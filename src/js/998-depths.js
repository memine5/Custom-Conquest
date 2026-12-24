/* ===== Dungeon depths (lobby modifier, Request IM) =====
   A cleared dungeon can be taken deeper: floor 2 (twice the guardians, buffed), floor 3 (a World boss, whose lair covers the
   dungeon and the spaces next to it) and floor 4 (the First Guardian). Rewards are banked and paid when the units walk out.
   State: G.dd = { s: { [dungeon space]: {f floor, cl floor cleared, owner, bank {seat: {g,a,tc,mc,tr,ids}}, n1 floor-1 guardians,
   lair index, start turn of floor 4, pend seat choosing, ask "clear"|"down", wait turn, dead sealed for good, wiped} },
   fg: null | {id, from, st "dun"|"walk"|"own", tgt seat, kk killer, mhp, n, bfx} }.
   A unit that stayed behind on a higher floor has u.ddw = that floor and u.ddn = the dungeon. */
var DDRAW = false;
var DDFG = "firstguardian";
var DDFGDEF = {
  id: DDFG,
  name: "First Guardian",
  role: "Ancient keeper of the dungeons",
  lvl: 2,
  hp: 50,
  cost: 0,
  move: 2,
  dmg: "7d12",
  elite: true,
  icon: "\uD83D\uDDDD\uFE0F",
  kw: [
    { n: "Bloodfeast", d: "Gains 2 max HP for each unit it destroys, up to 25% over its max HP." },
    { n: "Phantom", d: "Rolls double dice on the first round of combat, and its hits deal 2 damage." },
  ],
};
(function () {
  var d0 = def;
  def = function (id) {
    return id === DDFG ? DDFGDEF : d0.apply(this, arguments);
  };
})();
function ddS(n) {
  return G.dd.s[n] || (G.dd.s[n] = { f: 1, cl: 0, owner: 0, bank: {}, n1: (G.dTok && G.dTok[n]) || 1, lair: -1 });
}
function ddPeek(n) {
  return G && G.dd ? G.dd.s[n] || null : null;
}
/* the seat a unit really belongs to (a Delirious unit fights for the other side for a turn) */
function ddSeat(u) {
  var d = u.st && u.st.Delirious;
  return d && d.o ? d.o : u.owner;
}
function ddUnits(n) {
  return G.units.filter(function (u) {
    return u.at === n && !u.dead && !u.cd;
  });
}
function ddHeroes(n, k) {
  return ddUnits(n).filter(function (u) {
    var o = ddSeat(u);
    return isSeat(o) && (!k || o === k);
  });
}
function ddWaiting(u, n) {
  var s = ddPeek(n);
  return !!s && u.ddn === n && u.ddw > 0 && u.ddw < s.f;
}
/* the units on the floor the dungeon has reached */
function ddDelvers(n, k) {
  return ddHeroes(n, k).filter(function (u) {
    return !ddWaiting(u, n);
  });
}
function ddUnit(id) {
  return (
    G.units.filter(function (u) {
      return u.id === id && !u.dead;
    })[0] || null
  );
}
function ddFg() {
  return G.dd && G.dd.fg ? ddUnit(G.dd.fg.id) : null;
}
function ddFourFree() {
  if (G.dd.fg) return false;
  return !Object.keys(G.dd.s).some(function (n) {
    return G.dd.s[n].f === 4 && !G.dd.s[n].dead;
  });
}
function ddCanDeeper(s) {
  return s.cl && (s.f < 3 || (s.f === 3 && ddFourFree()));
}
function ddName(n) {
  return cells[n].name;
}
function ddBankText(b) {
  if (!b) return "nothing";
  var o = [];
  if (b.g) o.push(b.g + "g");
  if (b.a) o.push(b.a + " artifact");
  if (b.tc) o.push(b.tc + " Treasure card" + (b.tc === 1 ? "" : "s"));
  if (b.tr) o.push("your deck\u2019s Trophy card");
  return o.length ? o.join(", ") : "nothing";
}
function ddBank(s, k) {
  return s.bank[k] || (s.bank[k] = { g: 0, a: 0, tc: 0, mc: 0, tr: 0, ids: [] });
}
/* one artifact at most, held or banked, and none for a player with an elite */
function ddCanArt(k) {
  if (!G.elites || G.art[k] || hasElite(k)) return false;
  return !Object.keys(G.dd.s).some(function (n) {
    var b = G.dd.s[n].bank[k];
    return b && b.a;
  });
}
function ddFx(n, k, gold, art, tx, extra) {
  try {
    G.dfx = (G.dfx || []).filter(function (x) {
      return x.t >= G.turn - 1;
    });
    var e = { at: n, k: k, t: G.turn, s: (G.dfxn = (G.dfxn || 0) + 1), g: gold, a: art, tx: tx };
    for (var q in extra || {}) e[q] = extra[q];
    G.dfx.push(e);
  } catch (e2) {}
}

/* ---------- clearing a floor ---------- */
/* called by dungeons() (110) for every dungeon while the modifier is on */
function ddResolve(n, gs) {
  var s = ddS(n);
  if (s.dead) return;
  if (gs.length) {
    gs.forEach(function (u) {
      if (u.full) {
        u.dice = u.full.slice();
        u.hp = u.dice.length;
      }
    });
    return;
  }
  if (s.cl) return;
  var hs = ddDelvers(n);
  if (!hs.length) return;
  var k = hs.some(function (u) {
    return ddSeat(u) === s.owner;
  })
    ? s.owner
    : ddSeat(hs[0]);
  ddClear(n, s, k);
}
function ddClear(n, s, k) {
  var f = s.f,
    b = ddBank(s, k),
    gold = 0,
    art = 0,
    tc = 0;
  s.cl = 1;
  s.owner = k;
  if (f === 1) {
    var tok = (G.dTok && G.dTok[n]) || 0,
      had = tok + 1;
    s.n1 = had;
    gold = G.dtreas ? 0 : (2 + 2 * had) * foDblTake(k) + (tHas(k, "dun5") ? 5 : 0);
    if (G.dtreas) tc = 1;
    (G.dTok = G.dTok || {})[n] = had;
    try {
      foClear(k, n, gold);
    } catch (e) {}
    if (tHas(k, "dcap")) (G.dcap = G.dcap || {})[n] = k;
    else if (G.dcap) delete G.dcap[n];
  } else if (f === 2) {
    var c = 2 * s.n1;
    gold = (2 + 2 * c) * foDblTake(k) + (tHas(k, "dun5") ? 5 : 0);
    if (ddCanArt(k)) for (var i = 0; i < c && !art; i++) if (Math.random() * 6 >= 5) art = 1;
    tc = 1;
  } else if (f === 3) {
    gold = 50;
    art = ddCanArt(k) ? 1 : 0;
    b.tr = 1;
  } else gold = 250;
  b.g += gold;
  b.a += art;
  b.tc += tc;
  try {
    if (mlEarly()) b.mc++;
  } catch (e) {}
  b.ids = ddDelvers(n, k).map(function (u) {
    return u.id;
  });
  log(F[k].name + " clears floor " + f + " of " + ddName(n) + ". Banked: " + ddBankText(b) + ".");
  ddFx(n, k, 0, 0, "Floor " + f + " cleared", { dd: 1 });
  if (f === 4) {
    ddWin(n, s, k);
    return;
  }
  s.pend = k;
  s.ask = "clear";
}
/* the banked reward is handed over (half: the gold of a retreat) */
function ddPay(n, k, b, half) {
  var gold = half ? Math.floor(b.g / 2) : b.g,
    art = 0,
    cards = [],
    cm0 = dfxCardMark(k),
    tp0 = dfxTrophyMark();
  G.gold[k] += gold;
  if (!half) {
    if (b.a && G.elites && !G.art[k]) {
      G.art[k] += 1;
      art = 1;
    }
    var T0 = ensureTr();
    for (var i = 0; i < b.tc; i++)
      if (T0.hand[k].length < tmax(k) && T0.pile[k].length) {
        var te = tGain(k);
        if (te) cards.push("the Treasure card " + tName(te));
      }
    for (var j = 0; j < b.mc; j++) {
      try {
        var m = mlDungeonCard(k);
        if (m) cards.push(m);
      } catch (e) {}
    }
    if (b.tr) {
      try {
        bbTrophy(k);
      } catch (e) {}
    }
  }
  ddFx(n, k, gold, art, "+" + gold + "g" + (art ? "  \u2728+1 artifact" : "") + (cards.length ? "  \uD83C\uDCCF +card" : ""), {
    ex: 1,
    c: dfxCardGet(cm0),
    tp: dfxTrophyGet(tp0),
  });
  log(
    F[k].name +
      (half ? " gets half the banked gold from " : " walks out of ") +
      ddName(n) +
      ": +" +
      gold +
      "g" +
      (art ? ", +1 artifact" : "") +
      (cards.length ? ", " + cards.join(", ") : "") +
      ".",
  );
}
function ddOut(n, us) {
  us.forEach(function (u) {
    delete u.ddw;
    delete u.ddn;
  });
  dungeonExit(n, us);
}

/* ---------- the choice: Leave, Go deeper or Stay ---------- */
function ddGo(k, n, act, keep) {
  var s = ddPeek(n);
  if (!s || s.pend !== k) return "There is nothing to decide there.";
  var mine = ddHeroes(n, k);
  if (act === "stay") {
    s.pend = 0;
    s.wait = G.turn;
    return "";
  }
  var left = Object.assign({}, keep || {}),
    stay = [],
    go = [];
  mine.forEach(function (u) {
    if (left[u.def] > 0) {
      left[u.def]--;
      stay.push(u);
    } else go.push(u);
  });
  if (!go.length) return "Pick at least one unit, or choose Stay.";
  if (act === "leave") {
    if (s.bank[k]) {
      ddPay(n, k, s.bank[k], false);
      delete s.bank[k];
    }
    ddOut(n, go);
  } else if (act === "deeper" && s.ask === "clear") {
    if (!ddCanDeeper(s)) return "There is no deeper floor open.";
    stay.forEach(function (u) {
      if (!u.ddw) {
        u.ddw = s.f;
        u.ddn = n;
      }
    });
    go.forEach(function (u) {
      delete u.ddw;
      delete u.ddn;
    });
    s.f++;
    s.cl = 0;
    s.pend = 0;
    s.wait = G.turn;
    ddSpawnFloor(n, s, k);
    return "";
  } else if (act === "down" && s.ask === "down") {
    go.forEach(function (u) {
      delete u.ddw;
      delete u.ddn;
    });
  } else return "That is not one of the choices.";
  s.pend = 0;
  s.wait = G.turn;
  return "";
}

/* ---------- the floors ---------- */
function ddUp(f) {
  return GF[Math.min(GF.length - 1, GF.indexOf(f) + 1)];
}
function ddGuards(n, count, buff) {
  var out = [];
  for (var i = 0; i < count; i++) {
    var dc = rndDice();
    if (buff) {
      dc = dc.map(ddUp);
      dc.push(ddUp(GF[Math.floor(Math.random() * GF.length)]));
      dc.sort(function (a, b) {
        return a - b;
      });
    }
    var g = { id: G.nid++, def: "guardian", owner: 9, at: n, hp: dc.length, left: 0, dice: dc, full: dc.slice() };
    if (buff || Math.random() < GKCH) g.gk = GKW[Math.floor(Math.random() * GKW.length)];
    G.units.push(g);
    out.push(g);
  }
  return out;
}
function ddSpawnFloor(n, s, k) {
  if (s.f < 4) ddGuards(n, 2 * s.n1, true);
  if (s.f === 3) ddBossSpawn(n, s);
  if (s.f === 4) ddFirstSpawn(n, s, k);
  log(F[k].name + " goes down to floor " + s.f + " of " + ddName(n) + ".");
}
/* floor 3: a World boss, whose lair is the dungeon and every space next to it */
function ddBossSpawn(n, s) {
  var B = (G.bs = G.bs || { lairs: [], lk: {}, pw: {}, lt: G.turn }),
    used = {};
  B.lairs.forEach(function (L) {
    if (!L.off) used[L.bi] = 1;
  });
  if (B.bigbi !== undefined) used[B.bigbi] = 1;
  var fr = BOSSPOOL.map(function (b, i) {
      return i;
    }).filter(function (i) {
      return !used[i];
    }),
    bi = fr.length ? fr[Math.floor(Math.random() * fr.length)] : Math.floor(Math.random() * BOSSPOOL.length),
    sea = bossSeaOf(BOSSPOOL[bi]),
    cs = [n].concat(
      cells[n].nb.filter(function (w) {
        var c = cells[w];
        return !c.dungeon && !c.cap && !c.lair && (!c.sea || sea);
      }),
    );
  var slot = B.lairs.findIndex(function (L) {
    return L.off;
  });
  if (slot < 0) slot = B.lairs.length;
  var L = {
    k: 0,
    cells: cs,
    mid: n,
    bi: bi,
    boss: 0,
    resp: 0,
    nm: BOSSPOOL[bi].name,
    dd: n,
    wt: cs.length,
    sea: cs.some(function (w) {
      return cells[w].sea;
    }),
  };
  B.lairs[slot] = L;
  cs.forEach(function (w) {
    cells[w].lair = slot + 1;
  });
  bossSpawn(L);
  s.lair = slot;
  try {
    if (BOSSDEFS[BOSSPOOL[bi].id].bk === "vanishing")
      cs.forEach(function (w) {
        smCover(9, w);
      });
  } catch (e) {}
  log(L.nm + " wakes on floor 3. " + ddName(n) + " and the spaces next to it are its lair.");
}
function ddDropLair(n, s) {
  var L = s.lair >= 0 && G.bs ? G.bs.lairs[s.lair] : null;
  s.lair = -1;
  if (!L || L.dd !== n || L.off) return;
  var u = bossUnit(L);
  if (u) u.dead = true;
  L.boss = 0;
  L.resp = 0;
  try {
    bossCleanUp();
  } catch (e) {}
  L.cells.forEach(function (w) {
    cells[w].lair = 0;
  });
  L.cells = [];
  L.off = 1;
}
function ddFgDice(age) {
  return Math.max(1, Math.round(7 * bossDm(G.turn))) + age;
}
function ddFirstSpawn(n, s, k) {
  var u = { id: G.nid++, def: DDFG, owner: 9, at: n, hp: 50, mhp: 50, left: 0, bd: { n: ddFgDice(0), d: 12 } };
  G.units.push(u);
  s.start = G.turn;
  G.dd.fg = { id: u.id, from: n, st: "dun", tgt: k, mhp: u.mhp, n: u.bd.n };
  log("The First Guardian rises. " + F[k].name + " has 3 turns to destroy him before he wakes.");
}
/* +1 die and +10 HP at the start of each turn after the first; HP from growth stops at 80 */
function ddGrow() {
  var fg = G.dd.fg,
    u = ddFg(),
    s = fg && G.dd.s[fg.from];
  if (!u || !s || fg.st === "own") return;
  var age = Math.max(0, G.turn - (s.start + 1)),
    m = Math.min(80, 50 + 10 * age) + (u.bfx || 0);
  if (m > u.mhp) {
    u.hp += m - u.mhp;
    u.mhp = m;
  }
  u.bd.n = ddFgDice(age);
  fg.mhp = u.mhp;
  fg.n = u.bd.n;
}
function ddSeal(n, s) {
  s.dead = 1;
  s.pend = 0;
  s.bank = {};
  (G.dCD = G.dCD || {})[n] = 1e9;
  ddDropLair(n, s);
}
/* floor 4 is won: everyone walks out, paid, and the First Guardian joins the winner */
function ddWin(n, s, k) {
  var fg = G.dd.fg || {},
    mine = ddHeroes(n, k);
  Object.keys(s.bank).forEach(function (q) {
    ddPay(n, +q, s.bank[q], false);
  });
  ddOut(n, mine);
  var u = {
    id: G.nid++,
    def: DDFG,
    owner: k,
    at: n,
    hp: fg.mhp || 50,
    mhp: fg.mhp || 50,
    left: 0,
    bfx: fg.bfx || 0,
    bd: { n: fg.n || 7, d: 12 },
  };
  G.units.push(u);
  if (mine.length) u.at = mine[0].at;
  else dungeonExit(n, [u]);
  ddOut(n, ddHeroes(n));
  G.dd.fg = { id: u.id, st: "own" };
  ddSeal(n, s);
  log("\uD83D\uDDDD\uFE0F The First Guardian bows to " + F[k].name + " and joins their army. " + ddName(n) + " is sealed for good.");
  ddNote("The First Guardian serves " + F[k].name, u.at);
}
/* time ran out, or the delvers fell or fled: the First Guardian climbs out with the guardians of floors 1 and 2 */
function ddWake(n, s, timeout) {
  var fg = G.dd.fg,
    u = ddFg();
  if (!u) return;
  if (timeout) {
    ddHeroes(n).forEach(function (h) {
      h.dead = true;
    });
    log("Time runs out in " + ddName(n) + ": every unit below is destroyed.");
  } else ddOut(n, ddHeroes(n));
  ddSeal(n, s);
  u.hp = u.mhp;
  ddGuards(n, s.n1, false)
    .concat(ddGuards(n, 2 * s.n1, true))
    .forEach(function (g) {
      g.ddm = u.id;
    });
  fg.st = "walk";
  try {
    purge();
  } catch (e) {}
  log("\uD83D\uDDDD\uFE0F The First Guardian wakes and marches on " + F[fg.tgt].name + ". " + ddName(n) + " is sealed for good.");
}
/* 2 spaces a turn towards the capital, stopping to fight whoever is in the way */
function ddMarch() {
  var fg = G.dd.fg,
    u = ddFg();
  if (!fg || fg.st !== "walk" || !u) return;
  if (isOff(fg.tgt) || !bbCastle(fg.tgt)) return;
  var cap = cells.findIndex(function (c) {
    return c.cap === fg.tgt;
  });
  var group = [u].concat(
    G.units.filter(function (x) {
      return x.ddm === u.id && !x.dead && x.at === u.at;
    }),
  );
  var fought = function (at) {
    return ddUnits(at).some(function (x) {
      return foe(x.owner, 9);
    });
  };
  if (cap < 0 || fought(u.at)) return;
  var d = bossHops(cap, null, false),
    at = u.at,
    route = [at];
  /* an island in the way: he wades across */
  if (
    !cells[at].nb.some(function (w) {
      return d[w] !== undefined;
    })
  )
    d = bossHops(cap, null, true);
  for (var i = 0; i < 2; i++) {
    var nx = cells[at].nb
      .filter(function (w) {
        return d[w] !== undefined;
      })
      .sort(function (a, b) {
        return d[a] - d[b] || a - b;
      })[0];
    if (nx === undefined || (d[at] !== undefined && d[nx] >= d[at])) break;
    at = nx;
    route.push(at);
    if (fought(at)) break;
  }
  if (route.length < 2) return;
  group.forEach(function (x) {
    x.at = at;
    x.moved = true;
    bossGlide(x, route);
  });
}
function ddRefill(n, s) {
  ddDropLair(n, s);
  G.dd.s[n] = { f: 1, cl: 0, owner: 0, bank: {}, n1: (G.dTok[n] || 0) + 1, lair: -1 };
  (G.dCD = G.dCD || {})[n] = G.turn + 1;
  if (!ddUnits(n).length) spawnGuardians(n, (G.dTok[n] || 0) + 1);
  log(ddName(n) + " is empty. It is sealed for a turn, then opens again from floor 1.");
}
/* the delvers of seat k are gone: their bank goes to the player who beat them, or half its gold to a retreat, or is lost */
function ddLose(n, s, k) {
  var b = s.bank[k];
  delete s.bank[k];
  if (s.pend === k) s.pend = 0;
  var alive = G.units.some(function (u) {
    return !u.dead && ddSeat(u) === k && b.ids.indexOf(u.id) >= 0;
  });
  if (alive) {
    if (b.g) ddPay(n, k, b, true);
    return;
  }
  var w = ddDelvers(n).filter(function (u) {
    return foe(ddSeat(u), k);
  })[0];
  if (w) {
    var t = ddBank(s, ddSeat(w));
    t.g += b.g;
    t.a = Math.min(1, t.a + b.a);
    t.tc += b.tc;
    t.mc += b.mc;
    t.tr = t.tr || b.tr;
    t.ids = ddDelvers(n, ddSeat(w)).map(function (u) {
      return u.id;
    });
    s.owner = ddSeat(w);
    log(F[ddSeat(w)].name + " takes what " + F[k].name + " had banked in " + ddName(n) + ".");
  } else log(F[k].name + " loses everything banked in " + ddName(n) + ".");
}
function ddNote(text, at) {
  try {
    if (G.chron) chEv("boss", text, at, true);
  } catch (e) {}
}
function ddFighting(n) {
  return (G.battles || []).some(function (b) {
    return b.at === n && !b.done;
  });
}
/* bookkeeping after every change (host and solo) */
function ddTick() {
  if (!G || !G.dd || NET.role === "guest" || (G.win && G.win.over)) return;
  var fg = G.dd.fg;
  if (fg && !ddFg() && !ddFighting(fg.from)) {
    if (fg.st === "walk" && fg.kk) {
      G.gold[fg.kk] += 100;
      log("\uD83D\uDDDD\uFE0F " + F[fg.kk].name + " destroys the First Guardian: +100g and the Trophy card of their deck.");
      ddNote("The End of the First Guardian", null);
      try {
        bbTrophy(fg.kk);
      } catch (e) {}
      G.dd.fg = null;
    } else if (fg.st !== "dun" || !ddDelvers(fg.from).length) G.dd.fg = null;
  }
  var ph = PH[G.ph];
  Object.keys(G.dd.s).forEach(function (key) {
    var n = +key,
      s = G.dd.s[n];
    if (!s || s.dead || ddFighting(n)) return;
    Object.keys(s.bank).forEach(function (q) {
      var k = +q,
        d = ddDelvers(n, k);
      if (d.length)
        s.bank[k].ids = d.map(function (u) {
          return u.id;
        });
      else ddLose(n, s, k);
    });
    if (s.f === 4 && !s.cl && ddFg() && !ddDelvers(n).length) {
      ddWake(n, s, false);
      return;
    }
    if (
      s.lair >= 0 &&
      !(G.bs && G.bs.lairs[s.lair] && bossUnit(G.bs.lairs[s.lair])) /* the floor 3 boss is beaten */
    )
      ddDropLair(n, s);
    if (s.pend && !ddHeroes(n, s.pend).length) s.pend = 0;
    if (!ddUnits(n).length && (s.cl || s.f > 1 || s.wiped)) {
      ddRefill(n, s);
      return;
    }
    s.wiped = 0;
    var hs = ddHeroes(n);
    if (!s.pend && hs.length && ph === "Conquest" && s.wait !== G.turn) {
      if (s.cl) {
        s.pend = ddSeat(hs[0]);
        s.ask = "clear";
      } else if (s.f > 1 && !ddDelvers(n).length) {
        s.pend = ddSeat(hs[0]);
        s.ask = "down";
      }
    }
    if (s.pend && ph !== "Combat" && typeof isBot === "function" && isBot(s.pend)) ddGo(s.pend, n, "leave", {});
  });
}
/* may heroes of seat k walk into dungeon n */
function ddShut(n, k) {
  var s = ddPeek(n);
  if (!s) return false;
  if (s.dead) return true;
  if (s.pend && s.pend !== k) return true;
  if (s.f === 4) return s.owner !== k;
  return s.f > 1 && ddDelvers(n, k).length > 0;
}
function ddPending(k) {
  if (!G || !G.dd) return false;
  return Object.keys(G.dd.s).some(function (n) {
    var s = G.dd.s[n];
    return s.pend && (!k || s.pend === k);
  });
}

(function () {
  var dc0 = dClosed;
  dClosed = function (n) {
    return dc0.apply(this, arguments) || (!DDRAW && ddShut(n, acting));
  };
  var dt0 = dungeonText;
  dungeonText = function (n) {
    var s = ddPeek(n),
      t;
    DDRAW = true;
    try {
      t = dt0.apply(this, arguments);
    } finally {
      DDRAW = false;
    }
    if (!G || !G.dd) return t;
    if (s && s.dead) return t.replace(/ Sealed: heroes[^.]*\./, "") + " Sealed for good.";
    return t + " Dungeon depths: floor " + ((s && s.f) || 1) + " of 4.";
  };
  /* heroes below the first floor stay where they are */
  var cs0 = canStep;
  canStep = function (u) {
    var s = u && ddPeek(u.at);
    if (s && s.f > 1 && !s.dead && cells[u.at].dungeon) return false;
    return cs0.apply(this, arguments);
  };
  var ro0 = reinfOptions;
  reinfOptions = function (b) {
    var s = b && ddPeek(b.at);
    if (s && (s.f === 2 || s.f === 3) && !s.dead) return {};
    return ro0.apply(this, arguments);
  };
  /* units that stayed higher up take no part; two players below fight each other before the floor */
  var pr0 = pres;
  pres = function (b) {
    var r = pr0.apply(this, arguments),
      s = b && ddPeek(b.at);
    if (!s || s.dead) return r;
    r = r.filter(function (u) {
      return !ddWaiting(u, b.at);
    });
    if (s.f > 1 && s.f < 4) {
      var os = r
        .map(function (u) {
          return u.owner;
        })
        .filter(function (o) {
          return o !== 9;
        });
      if (
        os.some(function (a) {
          return os.some(function (c) {
            return foe(a, c);
          });
        })
      )
        r = r.filter(function (u) {
          return u.owner !== 9;
        });
    }
    return r;
  };
  var ct0 = contested;
  contested = function () {
    var r = ct0.apply(this, arguments);
    if (!G || !G.dd) return r;
    return r.filter(function (n) {
      var s = ddPeek(n);
      if (!s || s.dead || s.f < 2) return true;
      var d = ddDelvers(n);
      return d.length > 0;
    });
  };
  var st0 = settle;
  settle = function (b) {
    var r = st0.apply(this, arguments);
    try {
      var s = b && b.done && ddPeek(b.at);
      if (s && !ddUnits(b.at).length) s.wiped = 1;
    } catch (e) {}
    return r;
  };
  /* the First Guardian: Phantom, Bloodfeast, and who struck the last blow */
  var f0 = fightRound0;
  fightRound0 = function (b) {
    try {
      if (G && G.dd && b && !b.ddph) {
        b.ddph = 1;
        G.units.forEach(function (u) {
          if (u.def === DDFG && !u.dead && u.at === b.at && !hasSt(u, "Silenced")) u.sv = (u.sv || 0) + u.bd.n;
        });
      }
    } catch (e) {}
    return f0.apply(this, arguments);
  };
  var rs0 = rollSet;
  rollSet = function () {
    var out = rs0.apply(this, arguments);
    out.forEach(function (x) {
      if (x.hit && x.u && x.u.def === DDFG && !hasSt(x.u, "Silenced")) x.dm = 2;
    });
    return out;
  };
  var dh0 = dealHit;
  dealHit = function (x, t) {
    var wasD = !!(t && (t.dead || t.cd)),
      r = dh0.apply(this, arguments);
    try {
      if (G && G.dd && t && !wasD && (t.dead || t.cd)) {
        var a = x && x.u,
          fg = G.dd.fg;
        if (a && a.def === DDFG && !t.dice && !hasSt(a, "Silenced")) {
          var cap = Math.floor((a.mhp - (a.bfx || 0)) * 0.25),
            add = Math.min(2, cap - (a.bfx || 0));
          if (add > 0) {
            a.bfx = (a.bfx || 0) + add;
            a.mhp += add;
            a.hp += add;
            if (fg && fg.id === a.id) {
              fg.mhp = a.mhp;
              fg.bfx = a.bfx;
            }
          }
        }
        if (fg && t.def === DDFG && t.id === fg.id && x && isSeat(x.o)) fg.kk = x.o;
      }
    } catch (e) {}
    return r;
  };
  var bt0 = bossTipDef;
  bossTipDef = function (u, d) {
    var o = bt0.apply(this, arguments);
    if (!u || u.def !== DDFG || !o || !u.bd) return o;
    var c = {};
    for (var q in o) c[q] = o[q];
    c.hp = u.mhp;
    c.dmg = u.bd.n + "d" + u.bd.d;
    return c;
  };
  /* the floor 3 boss stays in the dungeon, and pays nothing of its own when it falls */
  var bm0 = bossMoveOne;
  bossMoveOne = function (L) {
    if (L && (L.dd !== undefined || L.off)) return;
    return bm0.apply(this, arguments);
  };
  var br0 = bossRewards;
  bossRewards = function () {
    try {
      G.bs.lairs.forEach(function (L) {
        if (L.dd !== undefined && L.boss && !bossUnit(L)) {
          delete G.bs.lk[L.boss];
          L.boss = 0;
          L.resp = 0;
        }
      });
    } catch (e) {}
    return br0.apply(this, arguments);
  };
  var pi0 = phaseIdle;
  phaseIdle = function () {
    if (PH[G && G.ph] === "Conquest" && ddPending()) return false;
    return pi0.apply(this, arguments);
  };
  var np0 = nextPhase;
  nextPhase = function () {
    var t0 = G && G.turn,
      p0 = G && G.ph;
    var r = np0.apply(this, arguments);
    try {
      if (G && G.dd && NET.role !== "guest") {
        if (G.turn !== t0) {
          var fg = G.dd.fg,
            s = fg && fg.st === "dun" ? G.dd.s[fg.from] : null;
          /* they grow first, so a late waking has the full three turns of strength */
          ddGrow();
          if (s && !s.cl && G.turn - (s.start + 1) >= 3) ddWake(fg.from, s, true);
        }
        if (PH[G.ph] === "Move" && (G.ph !== p0 || G.turn !== t0)) ddMarch();
        ddTick();
      }
    } catch (e) {
      try {
        console.error("Dungeon depths", e);
      } catch (e2) {}
    }
    return r;
  };
  var cm0 = commit;
  commit = function () {
    try {
      ddTick();
    } catch (e) {
      try {
        console.error("Dungeon depths", e);
      } catch (e2) {}
    }
    return cm0.apply(this, arguments);
  };
  var ai0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && G.dd && it) {
      if (it.a === "ddgo") return ddGo(from || +it.as || acting, +it.at, it.act, it.keep);
      if ((it.a === "ready" || it.a === "next") && /^(Conquest|Recruit|Income)$/.test(PH[G.ph])) {
        if (ddPending(it.a === "next" && NET.role === "solo" ? 0 : from || +it.as || acting))
          return "Choose what your units in the dungeon do first.";
      }
    }
    return ai0.apply(this, arguments);
  };
  var sl0 = startLobby;
  startLobby = function () {
    var L = NET.lobby,
      on = !!(L && L.set && L.set.depths && !L.set.bosses);
    sl0.apply(this, arguments);
    if (on && !NET.lobby && G && NET.role !== "guest" && !G.dd) {
      G.dd = { s: {}, fg: null };
      log("Dungeon depths: a cleared dungeon can be taken deeper.");
      commit();
    }
  };
})();

/* ---------- on screen ---------- */
var DDKEEP = {};
function ddBarBuild(bar, n, s, k) {
  bar.innerHTML = "";
  var hd = mk("div", null, "pkhd");
  hd.appendChild(mk("b", "\uD83D\uDDDD\uFE0F " + F[k].name + ", " + ddName(n) + (s.ask === "down" ? ": floor " + s.f + " is open" : ": floor " + s.f + " cleared")));
  hd.appendChild(mk("span", "Banked: " + ddBankText(s.bank[k]) + ". Choose how many units stay behind."));
  bar.appendChild(hd);
  var rows = {};
  ddHeroes(n, k).forEach(function (u) {
    rows[u.def] = (rows[u.def] || 0) + 1;
  });
  var list = mk("div", null, "ddrows");
  Object.keys(rows).forEach(function (id) {
    DDKEEP[id] = Math.min(DDKEEP[id] || 0, rows[id]);
    var row = mk("div", null, "ddrow"),
      val = mk("b", ""),
      paint = function () {
        val.textContent = DDKEEP[id] + " of " + rows[id] + " stay";
      };
    row.appendChild(mk("span", (def(id) || {}).name || id));
    [-1, 1].forEach(function (d, i) {
      if (i) row.appendChild(val);
      var bt = mk("button", d < 0 ? "\u2212" : "+");
      bt.type = "button";
      bt.setAttribute("aria-label", (d < 0 ? "One fewer " : "One more ") + ((def(id) || {}).name || id) + " stays");
      bt.addEventListener("click", function () {
        DDKEEP[id] = Math.max(0, Math.min(rows[id], DDKEEP[id] + d));
        paint();
      });
      row.appendChild(bt);
    });
    paint();
    list.appendChild(row);
  });
  bar.appendChild(list);
  var acts = mk("div", null, "ddacts");
  var add = function (label, act, tip) {
    var bt = mk("button", label);
    bt.type = "button";
    bt.title = tip;
    bt.setAttribute("data-dd", act);
    bt.addEventListener("click", function () {
      var er = perform({ a: "ddgo", as: k, at: n, act: act, keep: Object.assign({}, DDKEEP) });
      if (er) {
        bmsg = er;
        logs.unshift("\u26a0 " + er);
        render();
      }
    });
    acts.appendChild(bt);
  };
  add("Leave", "leave", "Walk out with everything banked.");
  if (s.ask === "down") add("Go down", "down", "Join the fight on floor " + s.f + ".");
  else if (ddCanDeeper(s)) add("Go deeper", "deeper", "Fight floor " + (s.f + 1) + " in the next Combat phase.");
  add("Stay", "stay", "Everyone waits here. You are asked again next turn.");
  bar.appendChild(acts);
}
function ddBar() {
  var bar = document.getElementById("ddbar"),
    n = -1;
  if (G && G.dd && UI && UI.screen === "game" && PH[G.ph] !== "Combat" && !(G.win && G.win.over)) {
    /* the acting kingdom's own choice first, then any other this screen controls (one shared screen) */
    var open = Object.keys(G.dd.s).filter(function (x) {
        var s = G.dd.s[x];
        return s.pend && ctl(s.pend);
      }),
      hit = open.filter(function (x) {
        return G.dd.s[x].pend === acting;
      })[0];
    if (hit === undefined) hit = open[0];
    if (hit !== undefined) n = +hit;
  }
  if (n < 0) {
    if (bar) bar.remove();
    DDKEEP = {};
    return;
  }
  var s = G.dd.s[n],
    k = s.pend,
    sig = JSON.stringify([n, k, s.f, s.ask, s.bank[k], ddCanDeeper(s), ddHeroes(n, k).length]);
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "ddbar";
    document.body.appendChild(bar);
  }
  if (bar.__sig !== sig) {
    bar.__sig = sig;
    ddBarBuild(bar, n, s, k);
  }
  var h = document.getElementById("handbar");
  if (h && !h.hidden) {
    var rr = h.getBoundingClientRect();
    if (rr.height) pbPlace(bar, rr);
  }
}
/* the floor number on each dungeon arch; the floor 3 lair is map state every screen rebuilds from G.bs */
function ddMap() {
  if (!G) return;
  if (G.dd && G.bs && NET.role === "guest") {
    G.bs.lairs.forEach(function (L, i) {
      if (L.dd !== undefined)
        L.cells.forEach(function (w) {
          cells[w].lair = i + 1;
        });
    });
    cells.forEach(function (c) {
      var L = c.lair ? G.bs.lairs[c.lair - 1] : null;
      if (L && L.off) c.lair = 0;
    });
  }
  cells.forEach(function (c, n) {
    if (!c.dungeon || !CEL[n] || !CEL[n].dg) return;
    var s = ddPeek(n),
      want = s ? (s.dead ? "\u2715" : s.f > 1 ? "Floor " + s.f : "") : "",
      t = CEL[n].ddt;
    if (t && !t.isConnected) t = null;
    if (!want) {
      if (t) t.remove();
      CEL[n].ddt = null;
      return;
    }
    if (!t) {
      t = CEL[n].ddt = el("text", { class: "lbl ddfloor", x: c.p[0], y: c.p[1] - 14, "text-anchor": "middle", "pointer-events": "none" }, CEL[n].dg.parentNode);
    }
    if (t.textContent !== want) t.textContent = want;
  });
}
(function () {
  var r0 = render;
  render = function () {
    try {
      ddMap();
    } catch (e) {}
    r0.apply(this, arguments);
    try {
      ddBar();
    } catch (e) {}
  };
})();
window.RealmDepths = {
  get state() {
    return G && G.dd;
  },
  s: ddS,
  go: ddGo,
  tick: ddTick,
  delvers: ddDelvers,
  resolve: function (n) {
    dungeons(n);
  },
  shut: ddShut,
  march: ddMarch,
  fg: ddFg,
  pending: ddPending,
};
