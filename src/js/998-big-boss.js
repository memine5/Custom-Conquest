/* ===== Worldbound boss (Request DY) =====
   Lobby modifier "Worldbound boss" (works with or without World bosses). One extra lair of up to 7 spaces in the middle of the map, with a random boss no kingdom
   lair uses (+100% HP, +50% dice, see bossBig in 998-world-bosses.js). Whoever beats it picks a player (choice bar kind "bbtarget"); the boss
   comes back at once at the centre and chases the closest unit of that kingdom (u.ch = seat) with its full move, never healing. When it destroys
   the target's capital castle, or the target is out, it walks back to the centre (u.home). G.bs.bigbi = pool index, G.bs.bt[k] = pending pick. */
function bbLair() {
  return G && G.bs
    ? G.bs.lairs.filter(function (L) {
        return L.big;
      })[0] || null
    : null;
}
function bbSetup() {
  var free = function (n) {
      return !cells[n].sea && !cells[n].dungeon && !cells[n].lair && !cells[n].cap && !cells[n].owner;
    },
    land = cells
      .map(function (c, n) {
        return n;
      })
      .filter(function (n) {
        return !cells[n].sea;
      }),
    mx = 0,
    my = 0;
  land.forEach(function (n) {
    mx += cells[n].p[0];
    my += cells[n].p[1];
  });
  mx /= Math.max(1, land.length);
  my /= Math.max(1, land.length);
  var mid = land
    .filter(free)
    .sort(function (a, b) {
      return Math.hypot(cells[a].p[0] - mx, cells[a].p[1] - my) - Math.hypot(cells[b].p[0] - mx, cells[b].p[1] - my) || a - b;
    })[0];
  if (mid === undefined) return null;
  var used = {};
  G.bs.lairs.forEach(function (L) {
    used[L.bi] = 1;
  });
  var fr = BOSSPOOL.map(function (b, i) {
    return i;
  }).filter(function (i) {
    return !used[i];
  });
  if (!fr.length) return null;
  var bi = fr[Math.floor(Math.random() * fr.length)],
    sea = true /* the Worldbound boss is always Amphibious */,
    nb = cells[mid].nb.filter(free),
    cs = [mid].concat(sea ? nb.slice(0, 5) : nb),
    sc = [];
  if (sea) {
    /* a sea space counts as one of the lair's 7 spaces: 6 land + 1 sea (more land if no free sea touches it) */
    for (var qi = 0; qi < cs.length && !sc.length; qi++)
      cells[cs[qi]].nb.forEach(function (w) {
        if (!sc.length && cells[w].sea && !cells[w].owner && !cells[w].lair) sc.push(w);
      });
    if (!sc.length) cs = [mid].concat(nb);
    else cs = [mid].concat(nb.slice(0, 5));
    /* top the land up to 6 (or 7 without sea) from the next ring when the middle space has too few free neighbours */
    for (var gi = 0; gi < cs.length && cs.length < (sc.length ? 6 : 7); gi++)
      cells[cs[gi]].nb.forEach(function (w) {
        if (cs.length < (sc.length ? 6 : 7) && cs.indexOf(w) < 0 && free(w)) cs.push(w);
      });
  }
  var L = { k: 0, cells: cs.concat(sc), mid: mid, bi: bi, boss: 0, resp: 0, big: 1, nm: BOSSPOOL[bi].name, wt: cs.length + sc.length, sea: sc.length > 0 };
  cs = L.cells;
  G.bs.bigbi = bi;
  G.bs.bt = {};
  G.bs.lairs.push(L);
  cs.forEach(function (n) {
    cells[n].lair = G.bs.lairs.length;
  });
  bossSpawn(L);
  log("The Worldbound boss, " + L.nm + ", waits in the middle of the map.");
  return L;
}
/* the player who beat the Worldbound boss picks who it marches on (bots send it at the strongest other kingdom) */
function bbOffer(k, L) {
  var qs = seatKs().filter(function (q) {
    return q !== k && !isOff(q);
  });
  if (!qs.length) return;
  G.bs.bt = G.bs.bt || {};
  if (typeof isBot === "function" && isBot(k)) {
    var pw = function (q) {
        return botPow(
          G.units.filter(function (u) {
            return u.owner === q && !u.dead;
          }),
        );
      },
      foes = qs.filter(function (q) {
        return foe(k, q);
      });
    bbSend(k, (foes.length ? foes : qs).sort(function (a, b) {
      return pw(b) - pw(a);
    })[0]);
    return;
  }
  G.bs.bt[k] = 1;
  bbOpen(k);
}
function bbOpen(k) {
  var C = ensureCards();
  if (C.chc && C.chc[k]) return;
  var qs = seatKs().filter(function (q) {
    return q !== k && !isOff(q);
  });
  if (!qs.length) {
    delete G.bs.bt[k];
    return;
  }
  chcOpen(
    k,
    "bbtarget",
    "💀 The Worldbound boss",
    "Choose a player. The Worldbound boss marches on their closest unit.",
    qs.map(function (q) {
      var al = allied(k, q);
      return {
        v: q,
        name: F[q].name,
        tag: al ? "Allied" : "Enemy",
        text: al ? "This breaks your alliance." : "The Worldbound boss marches on this kingdom.",
      };
    }),
  );
}
function bbSend(k, q) {
  var L = bbLair();
  if (!L) return;
  if (allied(k, q)) allyBreak(k, q, "break");
  var u = bossUnit(L) || bossSpawn(L);
  u.ch = q;
  u.home = 0;
  L.chs = q;
  L.css = k;
  log("💀 " + F[k].name + " sends the Worldbound boss, " + L.nm + ", after " + F[q].name + ".");
}
CHCRUN.bbtarget = function (k, o) {
  if (G.bs && G.bs.bt) delete G.bs.bt[k];
  var q = +o.v;
  if (!isSeat(q) || isOff(q) || q === k) return "";
  bbSend(k, q);
  return "";
};
function bbCastle(q) {
  var c = cells.findIndex(function (x) {
    return x.cap === q;
  });
  return (
    c >= 0 &&
    G.units.some(function (u) {
      return u.at === c && u.owner === q && !u.dead && isCastle(u);
    })
  );
}
/* one chase (or walk home) step for the Worldbound boss: its full move */
function bbMove(L, u) {
  var q = u.ch;
  if (q) {
    var tg = G.units.filter(function (x) {
      return x.owner === q && !x.dead && !x.cd;
    });
    if (isOff(q) || !tg.length || !bbCastle(q)) {
      log("💀 The Worldbound boss ends its chase and walks back to the middle of the map.");
      u.ch = 0;
      L.chs = 0;
      u.home = 1;
      q = 0;
    }
  }
  var goal;
  if (q) {
    var d0 = bossHops(u.at, null, true),
      best = null,
      capq = cells.findIndex(function (c) {
        return c.cap === q;
      });
    if (d0[capq] === undefined && !G.units.some(function (x) {
      return x.owner === q && !x.dead && !x.cd && d0[x.at] !== undefined;
    })) {
      /* nothing of theirs can be reached over land */
      log("💀 The Worldbound boss cannot reach " + F[q].name + " over land and walks back to the middle of the map.");
      u.ch = 0;
      L.chs = 0;
      u.home = 1;
      return bbMove(L, u);
    }
    G.units.forEach(function (x) {
      if (x.owner !== q || x.dead || x.cd || d0[x.at] === undefined) return;
      if (!best || d0[x.at] < d0[best.at] || (d0[x.at] === d0[best.at] && x.id < best.id)) best = x;
    });
    goal = best ? best.at : cells.findIndex(function (c) {
      return c.cap === q;
    });
  } else if (u.home) goal = L.mid;
  else return false;
  var ai = q && typeof baiChase === "function" ? baiChase(L, u, q, goal) : null,
    mvc = Math.max(1, BOSSPOOL[L.bi].mv);
  if (ai) {
    if (ai.stay) return true;
    if (ai.goal !== undefined) goal = ai.goal;
    if (ai.mv !== undefined) mvc = ai.mv;
  }
  if (goal === undefined || goal < 0) return true;
  if (u.at === goal) {
    if (u.home) u.home = 0;
    return true;
  }
  var dg = bossHops(goal, (ai && ai.ok) || null, true),
    steps = 0,
    route = [u.at],
    mv = cwMv(u, mvc);
  while (steps < mv && u.at !== goal) {
    var nx = cells[u.at].nb
      .filter(function (w) {
        return dg[w] !== undefined;
      })
      .sort(function (a, b) {
        return dg[a] - dg[b] || a - b;
      })[0];
    if (nx === undefined || dg[nx] >= dg[u.at]) break;
    u.at = nx;
    route.push(nx);
    steps++;
    if (ai && ai.pass) ai.pass(nx);
    if (
      !(ai && ai.go) &&
      G.units.some(function (x) {
        return x.at === u.at && x.owner !== 9 && !allied(9, x.owner) && !x.dead && !x.cd;
      })
    ) {
      cwStop(u);
      break;
    }
  }
  if (u.at === goal) cwStop(u);
  if (steps) {
    u.moved = true;
    bossGlide(u, route);
  }
  if (u.home && u.at === L.mid) u.home = 0;
  return true;
}
(function () {
  /* the Worldbound boss is Amphibious */
  var kw0 = kw;
  kw = function (u, k) {
    var h = kw0.apply(this, arguments);
    if (!h && k === "amphibious" && u && !u.dead && u.owner === 9 && u.lair !== undefined && G && G.bs && G.bs.lairs[u.lair] && G.bs.lairs[u.lair].big) return true;
    return h;
  };
  var mo = bossMoveOne;
  bossMoveOne = function (L) {
    if (L && L.big) {
      var u = bossUnit(L);
      if (u && (u.ch || u.home)) {
        var at0 = u.at;
        try {
          if (bbMove(L, u)) {
            cwAfter("stall", u, at0, function (a) {
              if (u.at !== a || !u.ch || u.stallT === G.turn) return;
              u.stallT = G.turn;
              log("💀 The Worldbound boss holds its position at " + cells[u.at].name + " this turn while chasing " + F[u.ch].name + ".");
            });
            return;
          }
        } catch (e) {
          /* never hide a failure: say so in the log and the console, then carry on with the lair walk */
          log("💀 The Worldbound boss could not follow its chase this turn (" + (e && e.message) + "). It walks around its lair instead.");
          try {
            console.error("Worldbound boss chase failed", e);
          } catch (e2) {}
        }
      }
    }
    return mo.apply(this, arguments);
  };
  /* a chasing or returning Worldbound boss never heals */
  var nt = bossNewTurn;
  bossNewTurn = function () {
    try {
      var L = bbLair(),
        u = L && bossUnit(L);
      if (u && (u.ch || u.home)) u.fT = G.turn - 1;
    } catch (e) {}
    return nt.apply(this, arguments);
  };
  /* a pick waits while another choice is open; ready and next wait for it */
  var cm = commit;
  commit = function () {
    try {
      if (G && G.bs && G.bs.bt)
        Object.keys(G.bs.bt).forEach(function (k) {
          bbOpen(+k);
        });
    } catch (e) {}
    return cm.apply(this, arguments);
  };
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    try {
      if (G && G.bs && it && (it.a === "ready" || it.a === "next")) {
        var k = from || +it.as || acting,
          C = ensureCards();
        if (k && ((C.chc && C.chc[k] && C.chc[k].kind === "bbtarget") || (G.bs.bt && G.bs.bt[k])))
          return "Choose who the Worldbound boss marches on first.";
      }
    } catch (e) {}
    return a0.apply(this, arguments);
  };
  /* setup, after the normal lairs */
  var sl = startLobby;
  startLobby = function () {
    var L = NET.lobby,
      on = !!(L && L.set && L.set.bigboss);
    sl.apply(this, arguments);
    if (on && !NET.lobby && G && NET.role !== "guest" && (!G.bs || !bbLair())) {
      var fresh = !G.bs;
      if (fresh) G.bs = { lairs: [], lk: {}, pw: {}, lt: G.turn };
      if (bbSetup()) {
        try {
          netMapAll();
        } catch (e) {}
        commit();
      } else if (fresh) delete G.bs;
    }
  };
  /* the Worldbound boss is never hidden by fog */
  var fg = fogged;
  fogged = function (n) {
    try {
      var L = bbLair(),
        u = L && bossUnit(L);
      if (u && u.at === n) return false;
    } catch (e) {}
    return fg.apply(this, arguments);
  };
  var hu = hidU;
  hidU = function (u) {
    if (u && G && G.bs && u.owner === 9 && u.lair !== undefined && G.bs.lairs[u.lair] && G.bs.lairs[u.lair].big) return false;
    return hu.apply(this, arguments);
  };
  var lt = bossLairText;
  bossLairText = function (n) {
    var r = lt.apply(this, arguments),
      L = bossLairOf(n);
    if (r && L && L.big)
      r =
        r.replace(/ Beating it now gives [^.]*\./, "") +
        " This is the Worldbound boss: beating it now gives " + Math.round(100 * bossStr(G.turn)) + "g and 1 artifact (and the Trophy card of their own deck, unless it was chasing), and the winner sends it after another player.";
    return r;
  };
})();
/* Request EK: while the Worldbound boss chases, it counts as allied to the kingdom that sent it (L.css) and to that kingdom's allies: the two do not fight,
   the sender sees its traps and illusions, and its token wears the sender's colour. Not controllable. */
function bbSender() {
  if (!G || !G.bs || !G.bs.lairs) return 0;
  for (var i = 0; i < G.bs.lairs.length; i++) {
    var L = G.bs.lairs[i];
    if (L.big && L.chs && L.css) return L.css;
  }
  return 0;
}
function bbInDungeon(o) {
  return G.units.some(function (x) {
    return x.owner === o && !x.dead && !x.cd && cells[x.at] && cells[x.at].dungeon;
  });
}
(function () {
  var al0 = allied;
  allied = function (a, b) {
    if ((a === 9 || b === 9) && a !== b) {
      var s = bbSender(),
        o = a === 9 ? b : a;
      /* the sender and its allies; not a seat with units in a dungeon, where owner 9 means the guardians */
      if (s && o && o !== 9 && (o === s || al0.call(this, o, s)) && !bbInDungeon(o)) return true;
    }
    return al0.apply(this, arguments);
  };
  var sh0 = shownTo;
  shownTo = function (x, s) {
    var o = x ? (x.owner !== undefined ? x.owner : x.o) : 0;
    if (o === 9 && s && bbSender() === s) return true;
    return sh0.apply(this, arguments);
  };
  var dt0 = drawTokens;
  drawTokens = function () {
    var r = dt0.apply(this, arguments),
      s = bbSender();
    if (s && F[s] && typeof tokG !== "undefined" && tokG)
      tokG.querySelectorAll('[data-tok*="|9|boss-"]').forEach(function (g) {
        g.querySelectorAll("[fill]").forEach(function (e) {
          if (e.getAttribute("fill") === F[9].c) e.setAttribute("fill", F[s].c);
        });
      });
    return r;
  };
})();
window.RealmBigBoss = { kw: function (u, k) { return kw(u, k); }, newTurn: function () { return bossNewTurn(); }, lair: bbLair, setup: bbSetup, offer: bbOffer, send: bbSend, move: bbMove, allied: function (a, b) { return allied(a, b); }, foe: function (a, b) { return foe(a, b); }, shown: function (x, s) { return shownTo(x, s); }, sender: bbSender, tokens: function () { return drawTokens(); } };
