/* ===== Bots (Request CU): computer-controlled kingdoms, run by the host =====
   G.bot[seat] = "easy" | "normal" | "hard". A bot plays through applyIntent(seat, intent) + commit(), exactly like a
   guest, one action per tick (BOTGAP ms apart). Its decisions live in 990 (maths) and 991 (what to do per phase).
   BOTMEM (not saved, never sent) remembers what each bot did in the current phase step. */
var BOTLV = { easy: "Easy", normal: "Normal", hard: "Hard" };
var BOTNAMES = ["Ada", "Bram", "Cora", "Dax", "Eli", "Fenn", "Gwen", "Hale"];
var BOTGAP = 400;
var BOTSEED = 0;
var BOTMEM = {};
var BOTPEND = false;
var BOTDBG = false;
function botRand() {
  if (!BOTSEED) return Math.random();
  BOTSEED = (BOTSEED + 0x6d2b79f5) | 0;
  var t = Math.imul(BOTSEED ^ (BOTSEED >>> 15), 1 | BOTSEED);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function botLevel(k) {
  return (G && G.bot && G.bot[k]) || "";
}
function isBot(k) {
  return !!botLevel(k) && !isOff(k);
}
function botSeats() {
  return G && G.bot
    ? Object.keys(G.bot)
        .map(Number)
        .filter(isBot)
    : [];
}
function botHumans() {
  return actSeats().filter(function (k) {
    return !isBot(k);
  });
}
function botOn() {
  return !!(
    G &&
    G.bot &&
    NET.role !== "guest" &&
    !NET.lobby &&
    UI.screen === "game" &&
    !(G.win && G.win.over) &&
    botSeats().length
  );
}
function botKey() {
  return G.turn + "|" + G.ph + "|" + (G.ms || "") + "|" + (G.cs || "");
}
function botFresh(k, key) {
  return { key: key, t0: Date.now(), n: 0, fail: 0, bad: {}, g0: G.gold[k], done: !botCanAct(k) };
}
function botBad(it) {
  if (it.a === "buy") return "d" + it.def;
  var f = it.ids ? Object.keys(it.ids)[0] : "";
  return "m" + f + ">" + it.to;
}
/* does this bot have anything to do right now? (the gate below keeps a phase open while it does) */
function botCanAct(k) {
  var ph = PH[G.ph];
  if (botCard(k, BOTMEM[k] && BOTMEM[k].key === botKey() ? BOTMEM[k] : null)) return true;
  if (ph === "Setup" || ph === "Recruit") return botBuyOK(k);
  if (ph === "Move" && G.ms !== "prep")
    return G.units.some(function (u) {
      return u.owner === k && !u.dead && !u.cd && !u.on && u.left > 0;
    });
  return false;
}
function botBusy() {
  if (!G || !botSeats().length) return false;
  var key = botKey();
  if (
    botOwesRound() ||
    (G.amokQ || []).some(function (q) {
      return isBot(q.o);
    })
  )
    return true;
  return botSeats().some(function (k) {
    var m = BOTMEM[k];
    return m && m.key === key ? !m.done : botCanAct(k);
  });
}
function botStep() {
  var key = botKey();
  botSeats().forEach(function (k) {
    var m = BOTMEM[k];
    if (!m || m.key !== key) m = BOTMEM[k] = botFresh(k, key);
  });
}
function botTick() {
  if (!botOn()) return false;
  var key = botKey(),
    did = false,
    me = acting;
  botSeats().forEach(function (k) {
    var m = BOTMEM[k];
    if (!m || m.key !== key) m = BOTMEM[k] = botFresh(k, key);
    if (m.done) return;
    if (Date.now() - m.t0 > 45000 || m.n > 120 || m.fail > 6) {
      m.done = true;
      return;
    }
    var it = null,
      err = "";
    acting = k;
    try {
      it = botBrain(k, m);
      if (it) err = applyIntent(k, it);
    } catch (e) {
      m.fail++;
      it = null;
      err = "";
      if (BOTDBG) {
        acting = me;
        throw e;
      }
    } finally {
      acting = me;
    }
    if (!it) {
      m.done = true;
      return;
    }
    if (err) {
      if (it.a === "playfx" || it.a === "discard") m.bad[botCardBad(k, it)] = 1;
      else {
        m.fail++;
        m.bad[botBad(it)] = 1;
      }
    } else {
      m.n++;
      did = true;
    }
  });
  try {
    if (botAnswers()) did = true;
  } catch (e) {
    if (BOTDBG) throw e;
  }
  if (did) commit();
  var all = botSeats().every(function (k) {
    return BOTMEM[k] && BOTMEM[k].key === key && BOTMEM[k].done;
  });
  if (all && !did) botAdvance();
  return did;
}
/* things other players ask of a bot: alliance offers are declined, Run Amok picks a random space */
function botAnswers() {
  var did = false;
  (G.allyReq || []).slice().forEach(function (r) {
    if (isBot(r.to)) {
      var e = applyIntent(r.to, { a: "allyans", to: r.f, yes: false });
      if (!e) did = true;
    }
  });
  if (botRound()) did = true;
  (G.amokQ || []).slice().forEach(function (q) {
    if (!isBot(q.o) || !q.opts || !q.opts.length) return;
    var e = applyIntent(q.o, { a: "amok", at: q.at, to: q.opts[Math.floor(botRand() * q.opts.length)] });
    if (!e) did = true;
  });
  return did;
}
/* every bot is done with this phase step: move on once the people are ready (or when only bots play) */
function botAdvance() {
  if (G.amokQ && G.amokQ.length) return;
  var ph = PH[G.ph],
    open = (G.battles || []).some(function (b) {
      return !xDone(b) || b.rs;
    });
  if (ph === "Combat" && G.cs === "strike" && open) {
    commit();
    return;
  }
  var humans = botHumans();
  if (!humans.length) {
    nextPhase();
    commit();
    return;
  }
  if (BOTPEND) {
    BOTPEND = false;
    if (multi()) checkReady();
    else nextPhase();
    commit();
  } else if (multi()) checkReady();
}
/* wrappers */
(function () {
  var l0 = localOK;
  localOK = function (k) {
    return isBot(k) ? false : l0.apply(this, arguments);
  };
  var np0 = nextPhase;
  nextPhase = function () {
    if (G && AUTOSKIP <= 0 && botOn() && botBusy()) {
      BOTPEND = true;
      return;
    }
    BOTPEND = false;
    var r = np0.apply(this, arguments);
    try {
      if (G && G.bot) botStep();
    } catch (e) {}
    return r;
  };
  var sl0 = startLobby;
  startLobby = function () {
    var L = NET.lobby,
      cfg = L && L.cfg;
    if (cfg && NET.role !== "guest") {
      var bs = [];
      for (var q = 1; q <= MAXP; q++)
        if (cfg[q] && cfg[q].bot && !cfg[q].off) {
          cfg[q].dk = BOTDECKS[Math.floor(botRand() * BOTDECKS.length)];
          bs.push(q);
        }
      /* twice: a colour that another bot leaves in the first round is free in the second */
      bs.concat(bs).forEach(function (q) {
        ddLook(L, q);
      });
    }
    sl0.apply(this, arguments);
    if (cfg && !NET.lobby && G) {
      var b = {};
      for (var k = 1; k <= MAXP; k++) if (cfg[k] && cfg[k].bot && !isOff(k)) b[k] = cfg[k].bot;
      if (Object.keys(b).length) {
        G.bot = b;
        botStep();
        commit();
      }
    }
  };
  var so0 = seatOpenFor;
  seatOpenFor = function (k) {
    return !isBot(k) && so0.apply(this, arguments);
  };
})();
setInterval(function () {
  try {
    botTick();
  } catch (e) {
    if (BOTDBG) throw e;
  }
}, BOTGAP);
window.RealmBot = {
  tick: botTick,
  mem: function () {
    return BOTMEM;
  },
  seed: function (n) {
    BOTSEED = n | 0;
  },
  debug: function (v) {
    BOTDBG = !!v;
  },
  busy: botBusy,
  get cards() {
    return BOTCARDS;
  },
  get decks() {
    return BOTDECKS;
  },
  brain: function (k) {
    var m = BOTMEM[k] || (BOTMEM[k] = botFresh(k, botKey())),
      me = acting;
    acting = k;
    try {
      return botBrain(k, m);
    } finally {
      acting = me;
    }
  },
  pow: function (us) {
    return botPow(us);
  },
  reset: function () {
    BOTMEM = {};
    BOTPEND = false;
  },
};
