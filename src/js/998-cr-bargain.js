/* ===== Corruption, step 6: dark bargains and debts =====
   Dark Bargain (CRSPELL.bargain) can be cast while the god is losing (crLosing, measured against G.cr.peak = the most spaces it ever held).
   CRBARG = the bargains: gift g to the player, full price p for the god, l what it gets when everyone refuses, may() = possible and useful
   now, s() how much the game's god wants it, give(k, at), full(h), less(h). The contract is G.cr.barg = {id, hp: chosen Heart, ask: [seats in
   order], i: whose turn it is, n, ts}. The first yes ends it (intent {a: "crbarg", y: 1, at: spaces}), a no passes it on. While it is open the
   step stays open (G.cr.run is kept, crStay). Everyone else plays on.
   Other state: bof {t, ids} = the 3 that came up this turn, debt[k] = [ids] for good, bgm[k] = last turn of the +1, hsh {i, t, tough} = the
   protected Heart, ncl = turn without cleaning, cl {t, at} = spaces cleaned that turn, xm {t, n} = extra mana.
   Call the Debt (CRSPELL.debt) gives one Bane of the Patron (998-pact-boons) for each bargain a player ever took. */
var CRBWAIT = 15000;
function crWorst() {
  return crHearts()
    .filter(function (h) {
      return h.hp < h.mhp;
    })
    .sort(function (a, b) {
      return a.hp / a.mhp - b.hp / b.mhp || a.i - b.i;
    })[0];
}
function crHeartHeal(h, n) {
  var u = h && unitById(h.uid);
  if (!h || h.dead || !u) return 0;
  var was = h.hp;
  h.hp = u.hp = Math.min(h.mhp, h.hp + n);
  return h.hp - was;
}
function crGodHeal(n) {
  var g = crGod();
  if (g) {
    var was = g.hp;
    g.hp = G.cr.god.hp = Math.min(g.mhp, g.hp + n);
    return "The god heals " + (g.hp - was) + " HP.";
  }
  G.cr.fed = (G.cr.fed || 0) + n;
  return "The god will wake with " + n + " more HP.";
}
/* Shades that rise at a Heart or at the god */
function crShadesAt(n, c) {
  var at = [n].concat(cells[n].nb).filter(function (w) {
    return !cells[w].dungeon && !crHeld(w) && !(cells[w].cap && G.cr.fallen.indexOf(cells[w].cap) < 0);
  })[0];
  if (at === undefined) return 0;
  crSpawn("cr-shade", at, c);
  crFx({ k: "rise", at: [at] });
  return c;
}
function crHomes() {
  var g = crGod(),
    h = crHearts().map(function (x) {
      return x.at;
    });
  return h.length ? h : g ? [g.at] : [];
}
/* corrupted spaces a player may clean by contract */
function crBargSpots() {
  var no = crHomes().concat(crGod() ? [crGod().at] : []);
  return Object.keys(G.cr.cor)
    .map(Number)
    .filter(function (n) {
      return no.indexOf(n) < 0 && !crRooted(n) && !cells[n].dungeon;
    });
}
function crBargNeed() {
  return Math.min(3, crBargSpots().length);
}
function crCleanSoon() {
  var m = PH.indexOf("Conquest"),
    C = G.cr;
  if (G.ph > m || (G.ph === m && C.step >= G.turn * 10 + m && !C.late && !(C.run && C.run.m === "conq"))) return 0;
  var o = {},
    foes = {};
  G.units.forEach(function (u) {
    if (u.dead || u.cd) return;
    if (noSeat(u.owner)) foes[u.at] = 1;
    else if (crTeam(u) && !crBld(u) && !u.ag && !u.ph && crCor(u.at) && !crRooted(u.at)) o[u.at] = 1;
  });
  return Object.keys(o).filter(function (n) {
    return !foes[n];
  }).length;
}
function crCleanLast() {
  var c = [G.cr.cl, G.cr.clp].filter(function (x) {
    return x && x.t === G.turn - 1;
  })[0];
  return c
    ? c.at.filter(function (n) {
        return crMay(n) && !crHeld(n);
      })
    : [];
}
var CRBARG = {
  gold: {
    ic: "🪙",
    n: "Blood Money",
    g: "Gain 20g.",
    p: "The most damaged Heart returns to full HP.",
    l: "The most damaged Heart regains a quarter of its full HP.",
    may: function () {
      return !!crWorst();
    },
    s: function () {
      var h = crWorst();
      return 5 + (7 * (h.mhp - h.hp)) / h.mhp;
    },
    give: function (k) {
      G.gold[k] += 20;
    },
    full: function () {
      var h = crWorst();
      return h ? "The " + CRKIND[h.kd].n + " regains " + crHeartHeal(h, h.mhp) + " HP." : "No Heart needs it.";
    },
    less: function () {
      var h = crWorst();
      return h ? "The " + CRKIND[h.kd].n + " regains " + crHeartHeal(h, Math.ceil(h.mhp / 4)) + " HP." : "No Heart needs it.";
    },
  },
  might: {
    ic: "⚔️",
    n: "Borrowed Strength",
    g: "Your units get +1 to attack rolls this turn and next turn.",
    p: "One Heart can’t be attacked until the end of next turn.",
    l: "One Heart is Tough until the end of next turn.",
    may: function () {
      return crHearts().length > 0 && !(G.cr.hsh && G.cr.hsh.t > G.turn);
    },
    s: function () {
      var h = G.cr.hearts[crBargHeart()];
      return h && crNear(h.at, 2).some(crHeld) ? 10 : 5.5;
    },
    give: function (k) {
      G.cr.bgm = G.cr.bgm || {};
      G.cr.bgm[k] = G.turn + 1;
    },
    full: function (h) {
      return crHeartHold(h, 0);
    },
    less: function (h) {
      return crHeartHold(h, 1);
    },
  },
  cards: {
    ic: "🃏",
    n: "Forbidden Pages",
    g: "Draw 3 Event cards.",
    p: "Nobody can clean corruption this turn, and spaces cleaned last turn become corrupted again.",
    l: "Nobody can clean corruption this turn.",
    may: function () {
      return !G.noCards && !G.dtreas && crCleanSoon() + crCleanLast().length > 0;
    },
    s: function () {
      return 4 + 1.6 * (crCleanSoon() + crCleanLast().length);
    },
    give: function (k) {
      drawFor(k, 3);
    },
    full: function () {
      var a = crCleanLast().filter(function (n) {
        return crTaint(n, true);
      });
      G.cr.ncl = G.turn;
      if (a.length) crFx({ k: "crack", at: a });
      return "Nothing can be cleaned this turn." + (a.length ? " " + a.length + (a.length === 1 ? " space is" : " spaces are") + " corrupted again." : "");
    },
    less: function () {
      G.cr.ncl = G.turn;
      return "Nothing can be cleaned this turn.";
    },
  },
  men: {
    ic: "🪖",
    n: "Hollow Army",
    g: "10 free Foot Soldiers appear at your capital.",
    p: "5 Shades rise at each living Heart, or at the walking god.",
    l: "5 Shades rise at one Heart, or at the walking god.",
    may: function () {
      return crHomes().length > 0;
    },
    s: function () {
      return 4 + 2.2 * crHomes().length;
    },
    give: function (k) {
      var n = crCap(k);
      for (var i = 0; i < 10 && n >= 0; i++) addUnit("foot", k, n);
    },
    full: function () {
      return crBargShades(crHomes());
    },
    less: function () {
      return crBargShades(crHomes().slice(0, 1));
    },
  },
  clean: {
    ic: "✨",
    n: "False Dawn",
    g: "Clean 3 corrupted spaces of your choice.",
    p: "The god gets 8 extra mana next turn, even above its limit.",
    l: "The god gets 3 extra mana next turn, even above its limit.",
    may: function () {
      return crBargSpots().length >= 3;
    },
    s: function () {
      return 7;
    },
    give: function (k, at) {
      var a = at.filter(function (n) {
        return crClean(n, k);
      });
      a.forEach(function (n) {
        crCleaned(n, [k]);
      });
      if (a.length) crFx({ k: "clean", at: a });
    },
    full: function () {
      return crExtra(8);
    },
    less: function () {
      return crExtra(3);
    },
  },
  loot: {
    ic: "💎",
    n: "Cursed Treasure",
    g: "Draw 1 Treasure card.",
    p: "The god heals 10 HP, or wakes with 10 more.",
    l: "The god heals 3 HP, or wakes with 3 more.",
    may: function () {
      var g = crGod();
      return !(G.noCards && !G.dtreas) && (g ? g.hp < g.mhp : G.cr.god.st === "sleep");
    },
    s: function () {
      var g = crGod();
      return g ? 4 + Math.min(10, g.mhp - g.hp) * 0.7 : 7;
    },
    give: function (k) {
      tGain(k);
    },
    full: function () {
      return crGodHeal(10);
    },
    less: function () {
      return crGodHeal(3);
    },
  },
};
function crExtra(n) {
  G.cr.xm = { t: G.turn + 1, n: n };
  return "The god gets " + n + " extra mana next turn.";
}
function crBargShades(at) {
  var n = at.reduce(function (a, w) {
    return a + crShadesAt(w, 5);
  }, 0);
  return n ? n + " Shades rise." : "There is no room for the Shades.";
}
function crHeartHold(i, tough) {
  var h = G.cr.hearts[i];
  if (!h || h.dead) h = G.cr.hearts[crBargHeart()];
  if (!h) return "No Heart is left to protect.";
  G.cr.hsh = { i: h.i, t: G.turn + 1, tough: tough };
  return "The " + CRKIND[h.kd].n + (tough ? " is Tough" : " can’t be attacked") + " until the end of next turn.";
}
/* the Heart that needs protection most: the one with the most of the team close to it */
function crBargHeart() {
  var b = -1,
    s = -1;
  crHearts().forEach(function (h) {
    var v = 2 * (1 - h.hp / h.mhp);
    crNear(h.at, 2).forEach(function (n) {
      if (crHeldSeen(n)) v += 1;
    });
    if (v > s) {
      s = v;
      b = h.i;
    }
  });
  return b;
}
/* is this Heart protected by a contract now? 0 no, 1 Tough, 2 it can't be attacked */
function crHeartSafe(u) {
  var h = crOn() && G.cr.hsh;
  if (!h || h.t < G.turn || !u || u.def !== "cr-heart") return 0;
  var x = G.cr.hearts[h.i];
  return x && x.uid === u.id && !x.dead ? (h.tough ? 1 : 2) : 0;
}
/* ---- when it can be cast ---- */
function crLosing() {
  var C = G.cr,
    g = crGod();
  return (
    (!!g && g.hp * 2 < g.mhp) ||
    crHearts().some(function (h) {
      return h.hp * 2 < h.mhp;
    }) ||
    crCount() <= 0.75 * (C.peak || 0)
  );
}
/* who can be asked: nobody who fell, the computer refuses anyway */
function crBargSeats() {
  return actSeats().filter(function (k) {
    return !crGpSeat(k);
  });
}
function crBargHere(k) {
  if (isOff(k) || isBot(k)) return false;
  return !multi() || (humanSeats().indexOf(k) >= 0 && !(NET.away && NET.away[k]));
}
function crBargMay() {
  return Object.keys(CRBARG).filter(function (id) {
    return CRBARG[id].may();
  });
}
/* the three that came up this turn; what became impossible drops out */
function crBargOffer() {
  var C = G.cr,
    ok = crBargMay();
  if (!C.bof || C.bof.t !== G.turn) C.bof = { t: G.turn, ids: shuffleArr(ok.slice()).slice(0, 3) };
  var l = C.bof.ids.filter(function (id) {
    return ok.indexOf(id) >= 0;
  });
  return l.length ? l : (C.bof.ids = shuffleArr(ok).slice(0, 3));
}
/* the game's god asks whoever needs the gift most */
function crBargFirst(id) {
  var ks = crBargSeats().filter(crBargHere);
  if (!ks.length) return crBargSeats()[0];
  var v = {};
  ks.forEach(function (k) {
    v[k] = Math.random() + (id === "cards" ? ensureCards().hand[k].length : id === "gold" ? G.gold[k] / 5 : id === "men" ? paPlain(k).length / 3 : 0);
  });
  return ks.sort(function (a, b) {
    return v[a] - v[b];
  })[0];
}
/* ---- the contract ---- */
function crBargOpen(id, hp, first) {
  var C = G.cr,
    ks = crBargSeats(),
    i = Math.max(0, ks.indexOf(first));
  C.bn = (C.bn || 0) + 1;
  C.barg = { id: id, hp: hp, ask: ks.slice(i).concat(ks.slice(0, i)), i: 0, n: C.bn, ts: Date.now() };
  crBargKeep();
  return "“" + CRBARG[id].n + "” is offered.";
}
function crBargWho() {
  var B = crOn() && G.cr.barg;
  return B ? B.ask[B.i] : 0;
}
/* a no: the next one is asked, or the god takes the weaker effect */
function crBargNo(gone) {
  var B = G.cr.barg,
    k = B.ask[B.i];
  if (!gone) log("📜 " + F[k].name + " refuses the contract.");
  B.i++;
  B.ts = Date.now();
  if (B.i >= B.ask.length) crBargEnd(0);
}
function crBargEnd(k, at) {
  var C = G.cr,
    B = C.barg,
    D = CRBARG[B.id],
    s = "";
  C.barg = null;
  crFx({ k: k ? "bsign" : "bash", id: B.id, by: k, at: [] });
  if (k) {
    C.debt = C.debt || {};
    (C.debt[k] = C.debt[k] || []).push(B.id);
    D.give(k, at || []);
    s = D.full(B.hp);
    log("📜 " + F[k].name + " signs “" + D.n + "”. " + D.g + " " + s);
  } else {
    s = D.less(B.hp);
    log("📜 Everyone refuses “" + D.n + "”. " + s);
  }
  chPush({ k: k || CRS, c: "crs-bargain", at: -1, y: "p", l: (k ? F[k].name + " signs “" + D.n + "”. " : "Everyone refuses “" + D.n + "”. ") + s });
  /* the step goes on where the contract held it (crKeepUp) */
}
/* from commit: whoever can't answer is passed over; the most corruption the god ever had */
function crBargKeep() {
  var C = G.cr;
  C.peak = Math.max(C.peak || 0, crCount());
  if (C.barg && (C.god.st === "dead" || (G.win && G.win.over))) C.barg = null;
  while (C.barg && !crBargHere(crBargWho())) crBargNo(true);
}
function crBargAnswer(k, it) {
  var B = G.cr.barg;
  if (!B) return "The contract is closed.";
  if (crBargWho() !== k) return "The contract is not for you.";
  if (!it.y) {
    crBargNo();
    crBargKeep();
    return "";
  }
  var at = [];
  if (B.id === "clean") {
    var ok = crBargSpots();
    at = crUniq((Array.isArray(it.at) ? it.at : []).map(Number)).filter(function (n) {
      return ok.indexOf(n) >= 0;
    });
    if (at.length !== crBargNeed()) return "Pick " + crBargNeed() + " corrupted spaces to clean.";
  }
  crBargEnd(k, at);
  return "";
}
/* ---- debts ---- */
/* Banes that would help the team or do nothing here are left out */
var CRBANEOUT = ["gift", "tithe"];
/* some Banes need something to take */
var CRBANEIF = {
  gold: function (k) {
    return G.gold[k] > 0;
  },
  cards: function (k) {
    return ensureCards().hand[k].length > 0;
  },
  gems: function (k) {
    return ensureTr().hand[k].length > 0;
  },
  fortune: function (k) {
    return ensureCards().pile[k].length > 0;
  },
  echo: function () {
    return !G.noCards;
  },
  ward: function () {
    return !G.noCards;
  },
  wings: function (k) {
    return paPlain(k).some(function (u) {
      return kw(u, "flying");
    });
  },
  blaze: function (k) {
    return paPlain(k).length > 0;
  },
  turn: function (k) {
    return paGroups(k).some(function (n) {
      return !G.units.some(function (u) {
        return u.at === n && !u.dead && u.owner === k && u.def === "castle";
      });
    });
  },
  beast: function (k) {
    return cells.some(function (c, n) {
      return (
        c.dungeon &&
        G.units.some(function (u) {
          return u.at === n && !u.dead && u.owner === 9 && u.def === "guardian";
        }) &&
        c.nb.some(function (w) {
          return !cells[w].dungeon && !cells[w].sea && ownC(cells[w], k);
        })
      );
    });
  },
};
["step", "tier", "horror", "veil", "vines"].forEach(function (id) {
  CRBANEIF[id] = function (k) {
    return paGroups(k).length > 0;
  };
});
["meteor", "ray", "hedge"].forEach(function (id) {
  CRBANEIF[id] = function (k) {
    return paCapital(k) >= 0;
  };
});
CRBANEIF.steel = CRBANEIF.blaze;
function crBanes(k) {
  return PABOONS.map(function (b) {
    return b[0];
  }).filter(function (id) {
    return CRBANEOUT.indexOf(id) < 0 && (!k || !CRBANEIF[id] || CRBANEIF[id](k));
  });
}
function crDebts(k) {
  return (crOn() && G.cr.debt && G.cr.debt[k]) || [];
}
function crDebtors() {
  return actSeats().filter(function (k) {
    return crDebts(k).length > 0;
  });
}
function crDebtAll() {
  return crDebtors().reduce(function (a, k) {
    return a + crDebts(k).length;
  }, 0);
}
function crCallDebt() {
  var say = [];
  crDebtors().forEach(function (k) {
    var had = {},
      got = [];
    crDebts(k).forEach(function () {
      var l = crBanes(k).filter(function (id) {
        return !had[id];
      });
      if (!l.length) return;
      var id = shuffleArr(l)[0];
      had[id] = 1;
      PAEFF[id].bane(k);
      got.push(paBoon(id)[1] + " (" + paBoon(id)[3].replace(/\.$/, "") + ")");
    });
    if (got.length) say.push(F[k].name + " pays with " + got.join(", ") + ".");
  });
  purge();
  return say.join(" ") || "Nobody has anything left to take.";
}
/* mana the game's god keeps in Recruit to call the debts after it */
function crDebtKeep() {
  var n = crDebtAll();
  if (crGpOn() || window.__NOSPELL || !n || sSilenced(CRS)) return 0;
  return n > 1 || Math.random() < 0.4 ? crCost("debt") : 0;
}
/* ---- the two spells ---- */
Object.assign(CRSPELL, {
  bargain: {
    n: "Dark Bargain",
    ic: "📜",
    c: 5,
    m: ["draw", "go", "fight", "conq", "recruit", "income"],
    nc: 1,
    once: 1,
    d: "Offers the players a contract: a gift for one of them and a price for all. Whoever signs first ends it. When everyone refuses, the god gets a weaker effect. It can’t be countered.",
    open: function () {
      return !G.cr.barg && crLosing() && crBargMay().length > 0;
    },
    list: function () {
      return crBargOffer().map(function (id) {
        return { key: id, at: [], ks: [], s: CRBARG[id].s(), b: id, hp: crBargHeart(), k0: crBargFirst(id) };
      });
    },
    run: function (t) {
      return crBargOpen(t.b, t.hp, t.k0);
    },
  },
  debt: {
    n: "Call the Debt",
    ic: "⛓️",
    c: 5,
    m: ["income"],
    once: 1,
    d: "Every player who took dark bargains gets a random Bane for each of them. Most Banes last for the next turn. The debts stay.",
    open: function () {
      return crDebtors().length > 0;
    },
    list: function () {
      return [{ key: "debt", at: [], ks: crDebtors(), s: 5 + 3 * crDebtAll() }];
    },
    run: crCallDebt,
  },
});
CRSTEP.push("income");
CRSTEPN.income = "Income";
/* the god's player: which bargain, which Heart, who is asked first */
CRASK.bargain = {
  q: [
    {
      t: "Which bargain do you offer?",
      op: function () {
        return crBargOffer().map(function (id) {
          var B = CRBARG[id];
          return { v: id, n: B.n, ic: B.ic, d: "For them: " + B.g + " For you: " + B.p + " If all refuse: " + B.l };
        });
      },
    },
    {
      t: "Which Heart is protected?",
      if: function (v) {
        return v[0] === "might";
      },
      sp: function () {
        return crHearts().map(function (h) {
          return h.at;
        });
      },
    },
    {
      t: "Who is asked first?",
      if: function () {
        return crBargSeats().length > 1;
      },
      op: function () {
        return crBargSeats().map(function (k) {
          return { v: k, n: F[k].name, d: crDebts(k).length ? crDebts(k).length + (crDebts(k).length === 1 ? " bargain so far" : " bargains so far") : "" };
        });
      },
    },
  ],
  go: function (L, v) {
    var h = -1,
      j = 1;
    if (v[0] === "might") {
      G.cr.hearts.forEach(function (x) {
        if (x.at === v[1] && !x.dead) h = x.i;
      });
      j = 2;
    }
    return { at: [], ks: [], b: v[0], hp: h, k0: v[j] || crBargSeats()[0] };
  },
};
CRASK.debt = {
  q: [],
  go: function () {
    return { at: [], ks: crDebtors() };
  },
};
(function () {
  /* the +1 that was bought */
  var rs0 = rollSet;
  rollSet = function () {
    var out = rs0.apply(this, arguments),
      m = crOn() && G.cr.bgm;
    if (!m) return out;
    out.forEach(function (x) {
      if (!(m[x.o] >= G.turn) || !isSeat(x.o)) return;
      x.v += 1;
      x.hit = x.v >= RULES.hit;
    });
    return out;
  };
  var k0 = kw;
  kw = function (u, k) {
    return k0.apply(this, arguments) || (k === "tough" && crHeartSafe(u) === 1);
  };
  /* a protected Heart starts no battle of its own */
  var ct0 = contested;
  contested = function () {
    var l = ct0.apply(this, arguments);
    if (!crOn() || !G.cr.hsh || G.cr.hsh.t < G.turn || G.cr.hsh.tough) return l;
    return l.filter(function (n) {
      var us = G.units.filter(function (u) {
        return u.at === n && !u.dead && !u.cd && u.owner === CRS;
      });
      return !(us.length && us.every(function (u) { return crHeartSafe(u) === 2; }));
    });
  };
  var ap0 = applyIntent;
  applyIntent = function (from, it) {
    if (!it || !crOn()) return ap0.apply(this, arguments);
    var me = from || +it.as || acting;
    if (it.a === "crbarg") {
      if (NET.role === "guest") return ap0.apply(this, arguments);
      if (!from && multi() && !ctl(me)) return "The contract is not for you.";
      return crBargAnswer(me, it);
    }
    if (it.a === "next" && G.cr.barg) {
      if (!multi()) return "Answer the contract first.";
      if (from && from !== 1) return ap0.apply(this, arguments);
      if (Date.now() - G.cr.barg.ts < CRBWAIT) return "The contract waits for " + F[crBargWho()].name + ". You can skip ahead in a few seconds.";
      crBargNo();
      crBargKeep();
      return "";
    }
    return ap0.apply(this, arguments);
  };
  /* the turn timer: whoever is asked gets at least 15 seconds, then it counts as a no */
  var gq0 = gqExpire;
  gqExpire = function () {
    var B = crOn() && G.cr.barg;
    if (!B) return gq0.apply(this, arguments);
    var left = B.ts + CRBWAIT - Date.now();
    if (left <= 0) {
      crBargNo();
      crBargKeep();
      left = CRBWAIT;
      try {
        commit();
      } catch (e) {}
    }
    GQLOC.end = Date.now() + (G.cr && G.cr.barg ? left : 1500);
  };
  /* the bargains that came up are the god's secret */
  var sn0 = snapshot;
  snapshot = function (k) {
    var o = sn0.apply(this, arguments),
      g = o && o.G;
    if (!k || !g || !g.cr || !g.cr.bof || crNine(k)) return o;
    if (g === G) g = o.G = JSON.parse(JSON.stringify(G));
    delete g.cr.bof;
    return o;
  };
})();
window.RealmBargain = {
  list: CRBARG,
  offer: crBargOffer,
  open: crBargOpen,
  answer: crBargAnswer,
  who: crBargWho,
  losing: crLosing,
  spots: crBargSpots,
  need: crBargNeed,
  banes: crBanes,
  call: crCallDebt,
  safe: crHeartSafe,
};
