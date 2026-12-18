/* ===== Boss kingdoms (Request GO) =====
   Win condition "Boss kingdoms" (`w_boss`, G.win.m.boss): every kingdom starts with its own friendly boss (the boss of its deck) in its homeland,
   which is its lair. The boss is a unit of that seat (u.owner = seat, u.hb = seat), so allies, smoke and ignite treat it as friendly; it has no
   manual move (mvOf 0) and moves by itself at the start of Move by its mode u.bkm: roam (default, inside the lair), guard (lair middle), chase
   (u.bkt = target seat, leaves the lair, walks home afterwards) or hold. Event and Treasure card damage never reaches it (like neutral bosses).
   When it dies the kingdom is out (like Concede) and nobody gets a reward. Cards option `tro` (G.cardset.tro): everyone starts with the Trophy
   card of their deck. State: G.bk = {} (on), lairs in G.bs.lairs with `home:1`, k = seat. */
function bkLairs() {
  return G && G.bs
    ? G.bs.lairs.filter(function (L) {
        return L.home;
      })
    : [];
}
function bkLair(k) {
  return (
    bkLairs().filter(function (L) {
      return L.k === k;
    })[0] || null
  );
}
function bkIs(u) {
  return !!u && !!u.hb && isBoss(u);
}
function bkModeName(m) {
  return { roam: "Roam homeland", guard: "Guard", chase: "Chase", hold: "Hold position" }[m || "roam"] || "Roam homeland";
}
/* the Trophy card of a deck, given to seat k at the start */
function bkTrophy(k, dk) {
  if (!G || !G.bs || !TROPHY[dk]) return;
  var nm = TROPHY[dk].boss;
  if (G.bs.pw[nm]) return;
  G.bs.pw[nm] = k;
  log("🏆 " + F[k].name + " starts with the Trophy card " + TROPHY[dk].n + ".");
}
function bkSetup() {
  var ks = actSeats(),
    C = ensureCards(),
    used = {};
  if (!G.bs) G.bs = { lairs: [], lk: {}, pw: {}, lt: G.turn };
  G.bk = {};
  ks.forEach(function (k) {
    var cap = cells.findIndex(function (c) {
      return c.cap === k;
    });
    if (cap < 0) return;
    var dk = C && C.deck ? C.deck[k] : "",
      bi = BOSSPOOL.findIndex(function (b) {
        return b.dk === dk;
      });
    if (bi < 0 || used[bi]) {
      var fr = BOSSPOOL.map(function (b, i) {
        return i;
      }).filter(function (i) {
        return !used[i];
      });
      bi = fr[Math.floor(Math.random() * fr.length)];
    }
    used[bi] = 1;
    var cs = cells
      .map(function (c, n) {
        return n;
      })
      .filter(function (n) {
        return cells[n].owner === k && !cells[n].sea && !cells[n].dungeon && !cells[n].lair;
      });
    if (cs.indexOf(cap) < 0) cs.push(cap);
    var L = { k: k, cells: cs, mid: cap, bi: bi, boss: 0, resp: 0, nm: BOSSPOOL[bi].name, home: 1, wt: cs.length, sea: false };
    G.bs.lairs.push(L);
    cs.forEach(function (n) {
      cells[n].lair = G.bs.lairs.length;
    });
    var u = bossSpawn(L);
    u.owner = k;
    u.hb = k;
    u.bkm = "roam";
    bkTrophy(k, BOSSPOOL[bi].dk);
  });
  log("Boss kingdoms: every kingdom has a boss in its homeland. When it dies, the kingdom is out.");
}
/* ---- elimination ---- */
var BKQ = 0;
function bkOut(k) {
  if (isOff(k)) return;
  var L = bkLair(k);
  log("💀 " + F[k].name + "’s boss has fallen. The kingdom is out.");
  if (L) {
    L.cells.forEach(function (n) {
      if (cells[n].lair === G.bs.lairs.indexOf(L) + 1) cells[n].lair = 0;
    });
    L.cells = [];
    L.out = 1;
  }
  if (multi()) {
    BKQ = 1;
    try {
      doConcede(k);
    } finally {
      BKQ = 0;
    }
    return;
  }
  G.off = G.off || seatArr(false);
  G.off[k] = true;
  G.units.forEach(function (u) {
    if (u.owner === k && !u.dead) {
      u.owner = 9;
      u.hid = false;
    }
  });
  cells.forEach(function (c) {
    if (c.owner === k) c.owner = 0;
  });
  G.ally = (G.ally || []).filter(function (p) {
    return p[0] !== k && p[1] !== k;
  });
  G.allyReq = (G.allyReq || []).filter(function (r) {
    return r.f !== k && r.to !== k;
  });
  if (G.ready) delete G.ready[k];
  (G.battles || []).forEach(function (b) {
    if (!b.done)
      try {
        b.sides = sidesOf(b);
      } catch (e) {}
  });
  var left = actSeats();
  if (left.length === 1) {
    if (!G.win) G.win = { m: {}, over: null };
    if (!G.win.over) winEnd(left[0], "is the last kingdom standing.", "last");
  }
  try {
    checkReady();
  } catch (e) {}
}
function bkCheck() {
  if (!G || !G.bk || !G.bs || (G.win && G.win.over)) return;
  var fell = bkLairs().filter(function (L) {
    return !L.out && !isOff(L.k) && (L.fell || (L.boss && !bossUnit(L)));
  });
  if (!fell.length) return;
  if (
    (G.battles || []).some(function (b) {
      return !b.done;
    })
  )
    return;
  fell.forEach(function (L) {
    L.boss = 0;
    L.fell = 1;
  });
  var all = actSeats(),
    alive = all.filter(function (k) {
      return !fell.some(function (L) {
        return L.k === k;
      });
    });
  if (!alive.length) {
    /* every boss fell together: the kingdom with the most points stays in */
    var best = all.slice().sort(function (a, b) {
      return spaceScore(b) - spaceScore(a) || G.gold[b] - G.gold[a] || a - b;
    })[0];
    fell = fell.filter(function (L) {
      if (L.k !== best) return true;
      L.fell = 0;
      L.out = 1;
      return false;
    });
  }
  fell.forEach(function (L) {
    bkOut(L.k);
  });
}
/* ---- movement ---- */
function bkMove(L, u) {
  var k = L.k,
    b = BOSSPOOL[L.bi],
    mode = u.bkm || "roam",
    sea = bossSeaOf(b),
    mv = Math.max(1, b.mv),
    inb = function (w) {
      return L.cells.indexOf(w) >= 0;
    },
    isFoe = function (x) {
      return !x.dead && !x.cd && x.owner !== k && foe(k, x.owner);
    },
    goal = null,
    free = false;
  if (mode === "hold") return;
  if (mode === "chase") {
    var q = u.bkt,
      d0 = bossHops(u.at, null, sea),
      best = null;
    if (q && !isOff(q))
      G.units.forEach(function (x) {
        if (x.owner !== q || x.dead || x.cd || d0[x.at] === undefined) return;
        if (!best || d0[x.at] < d0[best.at] || (d0[x.at] === d0[best.at] && x.id < best.id)) best = x;
      });
    if (!best) {
      log("💀 " + F[k].name + "’s boss ends its chase and walks back to its homeland.");
      u.bkm = mode = "roam";
      u.bkt = 0;
      u.bkh = 1;
    } else {
      goal = best.at;
      free = true;
    }
  }
  if (!goal && mode !== "chase") {
    if (u.bkh && !inb(u.at)) {
      goal = L.mid;
      free = true;
    } else {
      u.bkh = 0;
      if (mode === "guard") goal = L.mid;
      else {
        var dist = bossHops(u.at, inb, sea),
          mine = bossPow(u),
          by = {},
          bb = null;
        G.units.forEach(function (x) {
          if (!isFoe(x) || !inb(x.at)) return;
          (by[x.at] = by[x.at] || []).push(x);
        });
        Object.keys(by).forEach(function (n) {
          n = +n;
          if (dist[n] === undefined) return;
          var ep = botPow(by[n]);
          if (mine < 1.15 * ep) return;
          var sc = ep - 0.05 * dist[n];
          if (!bb || sc > bb.sc) bb = { sc: sc, at: n };
        });
        goal = bb ? bb.at : null;
        if (goal === null) {
          if (!(u.rg !== undefined && u.rg !== u.at && dist[u.rg] !== undefined && inb(u.rg))) {
            var rs = L.cells.filter(function (n) {
              return n !== u.at && dist[n] !== undefined;
            });
            u.rg = rs.length ? rs[Math.floor(Math.random() * rs.length)] : L.mid;
          }
          goal = u.rg;
        }
      }
    }
  }
  if (goal === null || goal === u.at) return;
  var dg = bossHops(goal, free ? null : inb, sea),
    steps = 0,
    from = u.at,
    route = [u.at];
  while (steps < mv && u.at !== goal) {
    var nx = cells[u.at].nb
      .filter(function (w) {
        return dg[w] !== undefined && (free || inb(w));
      })
      .sort(function (a, c) {
        return dg[a] - dg[c] || a - c;
      })[0];
    if (nx === undefined || dg[nx] >= dg[u.at]) break;
    u.at = nx;
    route.push(nx);
    steps++;
    if (
      mode === "chase" &&
      G.units.some(function (x) {
        return x.at === u.at && isFoe(x);
      })
    )
      break;
  }
  if (steps) {
    u.moved = true;
    bossGlide(u, route, from);
  }
  if (u.bkh && inb(u.at)) u.bkh = 0;
}
function doBkMode(k, it) {
  var L = bkLair(k),
    u = L && bossUnit(L);
  if (!u || !u.hb) return "You have no boss.";
  if (PH[G.ph] !== "Move") return "Change your boss’s behaviour in the Move phase.";
  var m = it.mode;
  if (["roam", "guard", "chase", "hold"].indexOf(m) < 0) return "";
  if (m === "chase") {
    var q = +it.target;
    if (!isSeat(q) || q === k || isOff(q)) return "Pick a kingdom to chase.";
    if (allied(k, q)) return "You cannot chase an ally.";
    u.bkt = q;
    u.bkh = 0;
    u.bkm = "chase";
    log("💀 " + F[k].name + "’s boss will chase " + F[q].name + " from the next Move phase.");
    return "";
  }
  u.bkm = m;
  u.bkt = 0;
  if (m === "roam" && !L.cells.some(function (n) { return n === u.at; })) u.bkh = 1;
  log("💀 " + F[k].name + "’s boss will " + { roam: "roam its homeland", guard: "guard the middle of its homeland", hold: "hold its position" }[m] + " from the next Move phase.");
  return "";
}
/* ---- hooks ---- */
(function () {
  var sl = startLobby;
  startLobby = function () {
    var L = NET.lobby,
      troOn = !!(L && L.set && L.set.tro);
    sl.apply(this, arguments);
    if (!G || NET.lobby || NET.role === "guest") return;
    var boss = !!(G.win && G.win.m && G.win.m.boss);
    if (boss && !G.bk) {
      bkSetup();
      try {
        netMapAll();
      } catch (e) {}
      commit();
    } else if (troOn && !G.bk) {
      var C = ensureCards();
      if (!G.bs) G.bs = { lairs: [], lk: {}, pw: {}, lt: G.turn };
      actSeats().forEach(function (k) {
        bkTrophy(k, C && C.deck ? C.deck[k] : "");
      });
      commit();
    }
  };
  var mo = bossMoveOne;
  bossMoveOne = function (L) {
    if (L && L.home) {
      var u = bossUnit(L);
      if (u && u.hb && !isOff(L.k)) {
        try {
          bkMove(L, u);
        } catch (e) {
          try {
            console.error("Boss kingdoms move failed", e);
          } catch (e2) {}
        }
      }
      return;
    }
    return mo.apply(this, arguments);
  };
  var br = bossRewards;
  bossRewards = function () {
    try {
      bkLairs().forEach(function (L) {
        if (L.boss && !bossUnit(L)) {
          delete G.bs.lk[L.boss];
          L.boss = 0;
          L.fell = 1;
        }
      });
    } catch (e) {}
    return br.apply(this, arguments);
  };
  var mv0 = mvOf;
  mvOf = function (u) {
    if (bkIs(u)) return 0;
    return mv0.apply(this, arguments);
  };
  var ok0 = okT;
  okT = function (b, src) {
    var r = ok0.apply(this, arguments);
    if (r && r.length && src && src.id < 0 && G && G.bk)
      return r.filter(function (u) {
        return !bkIs(u);
      });
    return r;
  };
  var dh0 = dealHit;
  dealHit = function (x, t) {
    if (G && G.bk && x && x.u && x.u.id < 0 && bkIs(t)) return;
    return dh0.apply(this, arguments);
  };
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "bkmode") return doBkMode(from || +it.as || acting, it);
    return a0.apply(this, arguments);
  };
  var cm = commit;
  commit = function () {
    try {
      if (NET.role !== "guest") bkCheck();
    } catch (e) {}
    return cm.apply(this, arguments);
  };
  var lg = log;
  log = function (m) {
    if (BKQ && /concedes\./.test(String(m))) return;
    return lg.apply(this, arguments);
  };
})();
/* ---- the behaviour menu: click your own boss ---- */
var BKSEL = 0;
(function () {
  var t0 = tokClick;
  tokClick = function (at, o, did) {
    try {
      if (G && G.bk && !RTSEL && !fxSt && o === acting && ctl(o) && /^boss-/.test(did || "")) {
        var L = bkLair(o),
          u = L && bossUnit(L);
        if (u && u.at === at) {
          BKSEL = BKSEL === u.id ? 0 : u.id;
          render();
          return;
        }
      }
    } catch (e) {}
    return t0.apply(this, arguments);
  };
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && BKSEL) {
      BKSEL = 0;
      render();
    }
  });
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      var bar = document.getElementById("bkbar"),
        L = BKSEL && UI && UI.screen === "game" && G && G.bk ? bkLair(acting) : null,
        u = L && ctl(L.k) ? bossUnit(L) : null;
      if (!u || u.id !== BKSEL) {
        BKSEL = 0;
        if (bar) bar.remove();
        return r;
      }
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "bkbar";
        document.body.appendChild(bar);
      }
      var m = u.bkm || "roam",
        why = PH[G.ph] !== "Move" ? "Change your boss’s behaviour in the Move phase." : "",
        foes = actSeats().filter(function (q) {
          return q !== L.k && !allied(L.k, q);
        }),
        sig = [u.id, m, u.bkt || 0, why, G.ph, foes.join(",")].join("|");
      if (bar.__sig !== sig) {
        bar.__sig = sig;
        bar.innerHTML = "";
        var hd = mk("div", null, "pkhd");
        hd.appendChild(mk("b", (BOSSPOOL[L.bi].icon || "💀") + " " + L.nm));
        hd.appendChild(mk("span", why || "Pick how your boss behaves. It starts at the next Move phase."));
        var x = mk("button", "✕");
        x.type = "button";
        x.setAttribute("aria-label", "Close");
        x.addEventListener("click", function () {
          BKSEL = 0;
          render();
        });
        hd.appendChild(x);
        bar.appendChild(hd);
        var row = mk("div", null, "pkrow");
        bar.appendChild(row);
        var go = function (it) {
          if (why) {
            bmsg = why;
            render();
            return;
          }
          var er = perform(Object.assign({ a: "bkmode", as: L.k }, it));
          if (er) {
            bmsg = er;
            logs.unshift("⚠ " + er);
          }
          BKSEL = 0;
          render();
        };
        [
          ["roam", "🚶 Roam homeland", "Walks around its homeland and attacks the enemy groups there that it can beat."],
          ["guard", "🛡 Guard", "Stays on the middle space of its homeland and fights what comes to it."],
          ["chase", "⚔ Chase", "Leaves the homeland and marches on the closest unit of the kingdom you pick. It walks home when that kingdom cannot be reached."],
          ["hold", "⏸ Hold position", "Does not move."],
        ].forEach(function (c, n) {
          var cur = m === c[0],
            d = mk("div", null, "hcard pkcard" + (cur ? " archon" : ""));
          d.appendChild(mk("b", c[1]));
          d.appendChild(mk("span", cur ? "Current behaviour" : "Behaviour", "hph"));
          d.appendChild(mk("span", c[2], "ht"));
          var hb = mk("div", null, "hb");
          if (c[0] === "chase") {
            foes.forEach(function (q) {
              var b = mk("button", F[q].name);
              b.type = "button";
              if (why) b.className = "dis";
              b.addEventListener("click", function () {
                go({ mode: "chase", target: q });
              });
              hb.appendChild(b);
            });
            if (!foes.length) hb.appendChild(mk("span", "No enemy to chase."));
          } else {
            var b = mk("button", cur ? "Keep" : "Choose");
            b.type = "button";
            if (!cur && why) b.className = "dis";
            b.addEventListener("click", function () {
              if (cur) {
                BKSEL = 0;
                render();
                return;
              }
              go({ mode: c[0] });
            });
            hb.appendChild(b);
          }
          d.appendChild(hb);
          d.style.animationDelay = n * 70 + "ms";
          row.appendChild(d);
        });
      }
      var hbx = document.getElementById("handbar");
      if (hbx && !hbx.hidden) {
        var rr = hbx.getBoundingClientRect();
        if (rr.height) pbPlace(bar, rr);
      }
    } catch (e) {}
    return r;
  };
})();
window.RealmBossKingdoms = { setup: bkSetup, check: bkCheck, move: bkMove, lair: bkLair, out: bkOut, mode: doBkMode, trophy: bkTrophy };
