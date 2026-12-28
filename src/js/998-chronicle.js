/* ===== Chronicle (Request IL) =====
   The game writes the story of the war: G.chron = {id, seq, ev [{t,k,x,at,big}], st {seat: counters}, map {turn: owners},
   ban [banners], fight {space: battle in progress}, named {space: count}, prev (what the last look saw)}.
   Moments come from a few hooks (hits, battles, bosses, betrayal) and from comparing the board after every change.
   The page that shows it is 998-chronicle-ui.js; only finished-battle banners show before the game ends. */
var CHBIG = 15;
var CHAWARDS = [
  ["butcher", "Butcher", "Destroyed the most units", "kills"],
  ["stalwart", "Stalwart", "Won the most battles as defender", "wdef"],
  ["wanderer", "Wanderer", "Moved the most spaces", "moved"],
  ["magpie", "Magpie", "Collected the most Treasure and artifacts", "loot"],
  ["phoenix", "Phoenix", "Made the biggest comeback from their lowest number of spaces", "back"],
  ["martyr", "Martyr", "Lost the most units", "lost"],
  ["conqueror", "Conqueror", "Captured the most spaces", "taken"],
  ["siegebreaker", "Siegebreaker", "Captured the most castles", "castles"],
  ["giant", "Giant Slayer", "Destroyed the most elites and bosses", "giants"],
  ["underdog", "Underdog", "Won the most battles while outnumbered", "under"],
  ["delver", "Delver", "Cleared the most dungeons", "delves"],
  ["warlord", "Warlord", "Won the most battles as attacker", "watt"],
  ["treasurer", "Treasurer", "Earned the most gold", "gold"],
  ["tactician", "Tactician", "Played the most Event cards", "cards"],
  ["loyalist", "Loyalist", "Kept an alliance the longest", "loyal"],
  ["turncoat", "Turncoat", "Made the most betrayal attacks", "betray"],
  ["survivor", "Survivor", "Escaped the most battles by retreating", "escapes"],
  ["quartermaster", "Quartermaster", "Recruited the most units", "recruited"],
];
function chOn() {
  return !!(G && G.gold && !(G.sandbox && sbFree()) && NET.role !== "guest");
}
function chr() {
  if (!G.chron)
    G.chron = {
      id: Math.random().toString(36).slice(2, 8),
      seq: 0,
      ev: [],
      st: {},
      map: {},
      ban: [],
      fight: {},
      named: {},
      prev: null,
    };
  return G.chron;
}
function chrSt(k) {
  var C = chr();
  return (C.st[k] = C.st[k] || {});
}
function chAdd(k, key, n) {
  if (!k || noSeat(k) || !isSeat(k)) return;
  var s = chrSt(k);
  s[key] = (s[key] || 0) + (n === undefined ? 1 : n);
}
function chEv(kind, text, at, big) {
  var e = { t: G.turn, k: kind, x: text };
  if (at !== undefined && at !== null) e.at = at;
  if (big) e.big = 1;
  chr().ev.push(e);
  return e;
}
function chCastleAt(n) {
  return G.units.some(function (u) {
    return u.at === n && !u.dead && isCastle(u);
  });
}

/* ---------- battles ---------- */
function chFight(at) {
  var C = chr(),
    f = C.fight[at];
  if (f) return f;
  f = C.fight[at] = { n: {}, lost: {}, att: {}, castle: chCastleAt(at) ? 1 : 0 };
  G.units.forEach(function (u) {
    if (u.at === at && !u.dead && !noSeat(u.owner) && u.owner) f.n[u.owner] = (f.n[u.owner] || 0) + 1;
  });
  return f;
}
function chOrdinal(n) {
  var w = ["", "", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth"];
  return w[n] || n + "th";
}
/* one word that fits how it ended */
function chBattleName(at, f, wins) {
  var C = chr(),
    lost = Object.keys(f.lost).map(function (k) {
      return f.lost[k];
    }),
    heavy = lost.filter(function (v) {
      return v >= CHBIG;
    }).length,
    held = wins.some(function (w) {
      return !f.att[w];
    }),
    wiped = Object.keys(f.lost).some(function (k) {
      return f.n[k] && f.lost[k] >= f.n[k];
    }),
    word = f.castle ? "Siege" : heavy >= 2 ? "Slaughter" : wins.length && held ? "Stand" : wiped ? "Rout" : "Slaughter",
    prep = word === "Siege" ? " of " : " at ",
    name = cells[at].name,
    n = (C.named[at] = (C.named[at] || 0) + 1);
  if (n > 1) return "The " + chOrdinal(n) + " Battle of " + name;
  return "The " + word + prep + name;
}
function chFinish(at, b) {
  var C = chr(),
    f = C.fight[at];
  if (!f) return;
  delete C.fight[at];
  if (b)
    Object.keys(b.att || {}).forEach(function (k) {
      f.att[k] = 1;
    });
  if (chCastleAt(at)) f.castle = 1;
  var wins = (b && b.sum && b.sum.wins) || [];
  wins.forEach(function (w) {
    chAdd(w, f.att[w] ? "watt" : "wdef");
    var foes = 0;
    Object.keys(f.n).forEach(function (o) {
      if (foe(w, +o)) foes += f.n[o];
    });
    if ((f.n[w] || 0) < foes) chAdd(w, "under");
  });
  var most = 0,
    total = 0,
    part = {};
  Object.keys(f.lost).forEach(function (k) {
    most = Math.max(most, f.lost[k]);
    total += f.lost[k];
    part[k] = 1;
  });
  Object.keys(f.n).forEach(function (k) {
    part[k] = 1;
  });
  if (most < CHBIG) return;
  var name = chBattleName(at, f, wins),
    e = chEv("battle", name, at);
  e.n = total;
  C.seq++;
  C.ban.push({ s: C.seq, at: at, x: name, part: Object.keys(part).map(Number) });
  if (C.ban.length > 4) C.ban.shift();
  log("\ud83d\udcdc " + name + " is written into the Chronicle.");
}

(function () {
  var dh0 = dealHit;
  dealHit = function (x, t) {
    var was = !t || t.dead || t.cd,
      o = t && t.owner,
      f = null;
    /* the fight is noted before anyone falls, so the starting numbers are whole */
    try {
      if (chOn() && CTX && (G.battles || []).indexOf(CTX) >= 0) f = chFight(CTX.at);
    } catch (e) {}
    var r = dh0.apply(this, arguments);
    try {
      if (chOn() && !was && t.dead) {
        var k = x && x.o;
        if (k !== o) chAdd(k, "kills");
        chAdd(o, "lost");
        var d = def(t.def);
        if (d && d.elite && !(typeof isBoss === "function" && isBoss(t)) && k !== o) chAdd(k, "giants");
        if (f && o && !noSeat(o)) f.lost[o] = (f.lost[o] || 0) + 1;
      }
    } catch (e) {}
    return r;
  };
  var sb0 = startBattles;
  startBattles = function () {
    var r = sb0.apply(this, arguments);
    try {
      if (chOn()) {
        var live = {};
        (G.battles || []).forEach(function (b) {
          live[b.at] = 1;
          var f = chFight(b.at);
          Object.keys(b.att || {}).forEach(function (k) {
            f.att[k] = 1;
          });
        });
        Object.keys(chr().fight).forEach(function (at) {
          if (!live[at]) chFinish(+at, null);
        });
      }
    } catch (e) {}
    return r;
  };
  var se0 = settle;
  settle = function (b) {
    var was = b.done;
    var r = se0.apply(this, arguments);
    try {
      if (chOn() && !was && b.done) chFinish(b.at, b);
    } catch (e) {}
    return r;
  };
  var br0 = bossRewards;
  bossRewards = function () {
    var live = [];
    try {
      if (chOn() && G.bs)
        G.bs.lairs.forEach(function (L) {
          if (L.boss && !bossUnit(L)) live.push({ L: L, k: G.bs.lk[L.boss] });
        });
    } catch (e) {}
    var r = br0.apply(this, arguments);
    try {
      live.forEach(function (x) {
        if (x.L.boss || !x.k) return;
        chAdd(x.k, "giants");
        chEv("boss", "The Silencing of " + String(x.L.nm).replace(/^The /, "the "), x.L.mid, true);
      });
    } catch (e) {}
    return r;
  };
  var rb0 = runBetray;
  runBetray = function () {
    var L = [];
    try {
      if (chOn())
        L = (G.betray || []).filter(function (x) {
          return allied(x.by, x.o);
        });
    } catch (e) {}
    var r = rb0.apply(this, arguments);
    try {
      var done = {};
      L.forEach(function (x) {
        var key = x.by + "-" + x.o;
        if (allied(x.by, x.o) || done[key]) return;
        done[key] = 1;
        chAdd(x.by, "betray");
        chEv("betray", "The Betrayal at " + cells[x.at].name, x.at, true);
      });
    } catch (e) {}
    return r;
  };
  var mv0 = doMove;
  doMove = function () {
    var at = {};
    try {
      if (chOn())
        G.units.forEach(function (u) {
          at[u.id] = u.at;
        });
    } catch (e) {}
    var r = mv0.apply(this, arguments);
    try {
      if (chOn() && !r) {
        var seen = {};
        G.units.forEach(function (u) {
          if (at[u.id] === undefined || at[u.id] === u.at || seen[at[u.id] + "-" + u.at]) return;
          seen[at[u.id] + "-" + u.at] = 1;
          var rt = u.mv && u.mv.r;
          chAdd(u.owner, "moved", rt && !u.mv.tp && rt.length > 1 ? rt.length - 1 : 1);
        });
      }
    } catch (e) {}
    return r;
  };
  var bu0 = doBuy;
  doBuy = function (id, k) {
    var n0 = chOn() ? G.units.length : 0,
      top = chOn() ? G.nid : 0;
    var r = bu0.apply(this, arguments);
    try {
      if (chOn() && !r && G.units.length >= n0)
        chAdd(
          k,
          "recruited",
          G.units.filter(function (u) {
            return u.id >= top && u.owner === k;
          }).length,
        );
    } catch (e) {}
    return r;
  };
  var pf0 = doPlayFx;
  doPlayFx = function (k) {
    var r = pf0.apply(this, arguments);
    try {
      if (chOn() && !r) chAdd(k, "cards");
    } catch (e) {}
    return r;
  };
  var rt0 = doRetreat;
  doRetreat = function (b, o) {
    var r = rt0.apply(this, arguments);
    try {
      if (chOn() && !r) chAdd(o, "escapes");
    } catch (e) {}
    return r;
  };
})();

/* ---------- what changed on the board ---------- */
function chOwners() {
  return cells
    .map(function (c) {
      return String(c.owner || 0);
    })
    .join("");
}
function chLook() {
  var p = { cap: {}, castle: {}, elite: {}, own: chOwners(), gold: {}, tr: {}, art: {}, dfx: G.dfxn || 0, ev: "" };
  cells.forEach(function (c, n) {
    if (c.cap) p.cap[n] = c.owner;
  });
  G.units.forEach(function (u) {
    if (u.dead) return;
    if (isCastle(u)) p.castle[u.id] = [u.owner, u.at];
    var d = def(u.def);
    if (d && d.elite && !noSeat(u.owner) && !(typeof isBoss === "function" && isBoss(u))) p.elite[u.id] = [u.owner, u.def, u.at];
  });
  actSeats().forEach(function (k) {
    p.gold[k] = G.gold[k] || 0;
    p.tr[k] = (G.tr && G.tr.hand && G.tr.hand[k] && G.tr.hand[k].length) || 0;
    p.art[k] = (G.art && G.art[k]) || 0;
  });
  if (G.mev && G.mev.cur && G.mev.cur.id !== "calm") p.ev = G.mev.cur.id + "@" + G.mev.cur.from;
  return p;
}
function chScan() {
  if (!chOn()) return;
  var C = chr(),
    p = chLook(),
    o = C.prev;
  C.prev = p;
  if (!o) {
    C.map[0] = p.own;
    return;
  }
  Object.keys(p.cap).forEach(function (n) {
    var home = cells[n].cap,
      now = p.cap[n];
    if (o.cap[n] === home && now && now !== home && !allied(now, home))
      chEv("capital", "The Fall of " + (F[home].name === DEFN[home] ? "the " : "") + F[home].name + "\u2019s Seat", +n, true);
  });
  Object.keys(p.castle).forEach(function (id) {
    var was = o.castle[id],
      now = p.castle[id];
    if (!was || was[0] === now[0] || !isSeat(now[0]) || noSeat(was[0])) return;
    chAdd(now[0], "castles");
    chEv("castle", "The Taking of " + cells[now[1]].name, now[1]);
  });
  Object.keys(o.elite).forEach(function (id) {
    var u = G.units.filter(function (x) {
      return String(x.id) === id;
    })[0];
    if (u && !u.dead) return;
    var e = o.elite[id],
      d = def(e[1]);
    if (!d) return;
    chEv("elite", "The last " + (hasKw(d, "flying") ? "flight" : "stand") + " of the " + String(d.name).replace(/^The /, ""), e[2]);
  });
  for (var n = 0; n < p.own.length; n++)
    if (p.own[n] !== o.own[n] && p.own[n] !== "0" && !cells[n].sea) chAdd(+p.own[n], "taken");
  actSeats().forEach(function (k) {
    if (p.gold[k] > (o.gold[k] || 0)) chAdd(k, "gold", p.gold[k] - (o.gold[k] || 0));
    var loot = Math.max(0, p.tr[k] - (o.tr[k] || 0)) + Math.max(0, p.art[k] - (o.art[k] || 0));
    if (loot) chAdd(k, "loot", loot);
    /* comeback: the most spaces gained back since the lowest point */
    var s = chrSt(k),
      land = 0;
    for (var i = 0; i < p.own.length; i++) if (+p.own[i] === k && !cells[i].sea) land++;
    s.low = s.low === undefined ? land : Math.min(s.low, land);
    s.back = Math.max(s.back || 0, land - s.low);
  });
  (G.dfx || []).forEach(function (d) {
    if (d.s > o.dfx && !d.ex && cells[d.at] && cells[d.at].dungeon) chAdd(d.k, "delves");
  });
  if (p.ev && p.ev !== o.ev)
    chEv("event", mevName(G.mev.cur.id) + " of turn " + G.mev.cur.from, null);
}
/* once a turn: the map as it stood, and how long each kingdom has kept an ally */
function chTurnEnd(t) {
  if (!chOn()) return;
  var C = chr();
  C.map[t] = chOwners();
  actSeats().forEach(function (k) {
    var has = actSeats().some(function (q) {
        return q !== k && allied(k, q);
      }),
      s = chrSt(k);
    s.run = has ? (s.run || 0) + 1 : 0;
    s.loyal = Math.max(s.loyal || 0, s.run);
  });
}
(function () {
  var np0 = nextPhase;
  nextPhase = function () {
    var t = G && G.turn;
    var r = np0.apply(this, arguments);
    try {
      chScan();
      if (G && t && G.turn !== t) chTurnEnd(t);
    } catch (e) {}
    return r;
  };
  var cm0 = commit;
  commit = function () {
    try {
      chScan();
    } catch (e) {}
    return cm0.apply(this, arguments);
  };
  var we0 = winEnd;
  winEnd = function () {
    var r = we0.apply(this, arguments);
    try {
      if (chOn()) {
        Object.keys(chr().fight).forEach(function (at) {
          chFinish(+at, null);
        });
        chScan();
        chr().map[G.turn] = chOwners();
      }
    } catch (e) {}
    return r;
  };
})();

/* ---------- awards: every player gets one, no award twice ---------- */
function chAwards(st, ks) {
  var total = {},
    pairs = [],
    got = {},
    used = {},
    out = [];
  CHAWARDS.forEach(function (a) {
    total[a[3]] = ks.reduce(function (s, k) {
      return s + ((st[k] && st[k][a[3]]) || 0);
    }, 0);
  });
  ks.forEach(function (k) {
    CHAWARDS.forEach(function (a, i) {
      var v = (st[k] && st[k][a[3]]) || 0;
      pairs.push({ k: k, a: a, v: v, share: total[a[3]] ? v / total[a[3]] : 0, i: i });
    });
  });
  pairs.sort(function (x, y) {
    return y.share - x.share || y.v - x.v || x.i - y.i || x.k - y.k;
  });
  pairs.forEach(function (p) {
    if (got[p.k] || used[p.a[0]]) return;
    got[p.k] = 1;
    used[p.a[0]] = 1;
    out.push({ k: p.k, id: p.a[0], name: p.a[1], why: p.a[2], v: p.v });
  });
  return out.sort(function (a, b) {
    return a.k - b.k;
  });
}

/* ---------- the banner when a named battle ends ---------- */
function chSees(g, b, k) {
  if (b.part.indexOf(k) >= 0) return true;
  if (g.fogOn && !(g.fog && g.fog.rev && g.fog.rev[k] && g.fog.rev[k][b.at])) return false;
  if (g.hideUnits && losVisFor(k)[b.at] === undefined) return false;
  return true;
}
var CHSEEN = { id: "", s: 0, shown: [] };
function chBanner() {
  var C = G && G.chron;
  if (!C) return;
  var max = C.ban.reduce(function (m, b) {
    return Math.max(m, b.s);
  }, 0);
  if (CHSEEN.id !== C.id) {
    /* a game seen for the first time stays quiet about what already happened */
    CHSEEN = { id: C.id, s: max, shown: [] };
    return;
  }
  var fresh = C.ban.filter(function (b) {
    return b.s > CHSEEN.s;
  });
  CHSEEN.s = Math.max(CHSEEN.s, max);
  fresh = fresh.filter(function (b) {
    return chSees(G, b, acting);
  });
  if (!fresh.length) return;
  var box = document.getElementById("chrban");
  if (!box) {
    box = document.createElement("div");
    box.id = "chrban";
    box.setAttribute("role", "status");
    document.body.appendChild(box);
  }
  fresh.forEach(function (b) {
    var p = document.createElement("p");
    p.textContent = "\ud83d\udcdc " + b.x;
    box.appendChild(p);
    CHSEEN.shown.push(b.x);
    setTimeout(function () {
      p.remove();
    }, 4200);
  });
}
(function () {
  var r0 = render;
  render = function () {
    r0.apply(this, arguments);
    try {
      chBanner();
    } catch (e) {}
  };
  /* guests get only the banners they can see until the game is over */
  var sn0 = snapshot;
  snapshot = function (forSeat) {
    var s = sn0.apply(this, arguments);
    var g = s && s.G;
    if (forSeat && g && g.chron && !(g.win && g.win.over)) {
      if (g === G) {
        g = s.G = Object.assign({}, G);
      }
      g.chron = {
        id: g.chron.id,
        seq: g.chron.seq,
        ev: [],
        st: {},
        map: {},
        fight: {},
        named: {},
        prev: null,
        ban: g.chron.ban.filter(function (b) {
          return chSees(G, b, forSeat);
        }),
      };
    }
    return s;
  };
})();
window.RealmChronicle = {
  awards: chAwards,
  list: CHAWARDS,
  scan: chScan,
  turnEnd: chTurnEnd,
  seen: function () {
    return CHSEEN;
  },
  sees: chSees,
  name: chBattleName,
  fight: chFight,
  finish: chFinish,
  banner: chBanner,
  run: function (name, a, b) {
    return { startBattles: startBattles, fightRound: fightRound, runBetray: runBetray, snapshot: snapshot, polWin: polWin, actSeats: actSeats }[name](a, b);
  },
};
