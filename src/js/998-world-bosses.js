/* ===== World bosses (lobby modifier, Request DR) =====
   Dungeons are replaced by one 10-space lair per kingdom with a roaming boss in it. Bosses are neutral (owner 9)
   units with `u.bd = {n, d}` dice and `u.mhp` max HP that grow every 5 turns. State: G.bs = {lairs, lk, pw, lt}.
   lair = {k (seat), cells, mid (centre cell), bi (BOSSPOOL index), boss (unit id), resp (turn it returns), nm}. */
var BOSSPOOL = [
  { dk: "stone", id: "boss-stone", name: "Mountain Warden", hp: 30, n: 3, d: 12, mv: 1, icon: "🗿" },
  { dk: "sleet", id: "boss-sleet", name: "The Drowned Choir", hp: 22, n: 4, d: 10, mv: 2, icon: "🧜" },
  { dk: "smoke", id: "boss-smoke", name: "Veiled Stalker", hp: 18, n: 4, d: 8, mv: 3, icon: "👤" },
  { dk: "spark", id: "boss-spark", name: "Cinder Tyrant", hp: 24, n: 4, d: 10, mv: 3, icon: "🔥" },
  { dk: "nature", id: "boss-nature", name: "Briar Mother", hp: 26, n: 3, d: 10, mv: 1, icon: "🌿" },
  { dk: "arcana", id: "boss-arcana", name: "The Astral Magus", hp: 20, n: 3, d: 12, mv: 2, icon: "🔮" },
  { dk: "forge", id: "boss-forge", name: "Rust Colossus", hp: 30, n: 3, d: 10, mv: 1, icon: "⚙️" },
  { dk: "illusion", id: "boss-illusion", name: "Mirror Wraith", hp: 20, n: 3, d: 10, mv: 3, icon: "🪞" },
  { dk: "fate", id: "boss-fate", name: "The Unwritten", hp: 22, n: 3, d: 12, mv: 2, icon: "📜" },
  { dk: "momentum", id: "boss-momentum", name: "Gale Charger", hp: 18, n: 5, d: 8, mv: 1, icon: "🐎" },
  { dk: "blood", id: "boss-blood", name: "The Crimson Mass", hp: 24, n: 4, d: 10, mv: 2, icon: "🧛" },
  { dk: "greed", id: "boss-greed", name: "Gilded Hoarder", hp: 22, n: 3, d: 10, mv: 2, icon: "💰" },
  { dk: "undead", id: "boss-undead", name: "Crypt Sovereign", hp: 20, n: 3, d: 10, mv: 2, icon: "☠️" },
  { dk: "stars", id: "boss-stars", name: "The Void Weaver", hp: 22, n: 3, d: 10, mv: 2, icon: "🌌" },
  { dk: "beast", id: "boss-beast", name: "Packlord Gnarl", hp: 24, n: 4, d: 8, mv: 2, icon: "🐺" },
  { dk: "chord", id: "boss-chord", name: "The Dread Conductor", hp: 20, n: 3, d: 12, mv: 2, icon: "🎼" },
  { dk: "eclipse", id: "boss-eclipse", name: "The Pale Eclipse", hp: 24, n: 3, d: 12, mv: 2, icon: "🌘" },
  { dk: "oath", id: "boss-oath", name: "The Sworn Paladin", hp: 26, n: 3, d: 10, mv: 2, icon: "🛡️" },
  { dk: "pact", id: "boss-pact", name: "The Archfey Patron", hp: 22, n: 3, d: 10, mv: 2, icon: "🧚" },
];
var BOSSDEFS = {};
BOSSPOOL.forEach(function (b, i) {
  BOSSDEFS[b.id] = {
    id: b.id,
    name: b.name,
    role: "World boss",
    lvl: 2,
    hp: b.hp,
    cost: 0,
    move: b.mv,
    dmg: b.n + "d" + b.d,
    elite: true,
    icon: b.icon,
    kw: [],
    bi: i,
  };
});
(function () {
  var d0 = def;
  def = function (id) {
    return BOSSDEFS[id] || d0.apply(this, arguments);
  };
})();
function isBoss(u) {
  return !!u && !!BOSSDEFS[u.def];
}
/* strength multiplier for HP and the dice multiplier, by turn (0.6x / 0.8x until turn 4, then +0.4x / +0.2x every 5 turns) */
function bossStr(t) {
  return t < 5 ? 0.6 : 1 + 0.4 * Math.floor((t - 5) / 5);
}
function bossDm(t) {
  return t < 5 ? 0.8 : 1 + 0.2 * Math.floor((t - 5) / 5);
}
/* the Worldbound boss (Request DY): +100% max HP and +50% dice */
function bossBig(b) {
  return !!(G && G.bs && G.bs.bigbi !== undefined && BOSSPOOL[G.bs.bigbi] === b);
}
function bossMhp(b, t) {
  return Math.max(1, Math.round(b.hp * bossStr(t) * (bossBig(b) ? 2 : 1)));
}
function bossDice(b, t) {
  return Math.max(1, Math.round(b.n * bossDm(t) * (bossBig(b) ? 1.5 : 1)));
}
/* the side a boss acts for: its owner for a Boss kingdoms home boss, else the neutral side 9 */
function bossSide(u) {
  return u && u.hb && isSeat(u.owner) ? u.owner : 9;
}
/* the side of the boss that holds the lair around space n */
function bossSideAt(n) {
  var L = G && G.bs && cells[n] && cells[n].lair ? G.bs.lairs[cells[n].lair - 1] : null;
  return bossSide(L && bossUnit(L));
}
/* is owner o an enemy of this boss side */
function bossFoe(side, o) {
  return isSeat(o) && foe(side, o);
}
function bossLand(n) {
  return !cells[n].sea && !cells[n].dungeon;
}
/* ---- setup: lairs and first bosses ---- */
function bossHops(from, ok, sea) {
  var dist = {},
    q = [from];
  dist[from] = 0;
  for (var i = 0; i < q.length; i++)
    cells[q[i]].nb.forEach(function (w) {
      if (dist[w] !== undefined || cells[w].dungeon || (!sea && !bossLand(w)) || (ok && !ok(w))) return;
      dist[w] = dist[q[i]] + 1;
      q.push(w);
    });
  return dist;
}
function bossSeaOf(b) {
  return (BOSSKWS[b.dk] ? BOSSKWS[b.dk][0] : []).some(function (x) {
    return /^(amphibious|flying)$/i.test(x);
  });
}
function bossLairsAt(ks, SZ, seaK) {
  var taken = {},
    out = [];
  ks.forEach(function (k) {
    var cap = cells.findIndex(function (c) {
        return c.cap === k;
      }),
      free = function (n) {
        return !taken[n] && !cells[n].sea && !cells[n].cap && !cells[n].owner;
      };
    if (cap < 0) return;
    var dist = {},
      cand = [];
    cells.forEach(function (c, n) {
      if (!free(n) || cells[cap].nb.indexOf(n) >= 0) return;
      dist[n] = Math.hypot(c.p[0] - cells[cap].p[0], c.p[1] - cells[cap].p[1]);
      cand.push(n);
    });
    var ds = cand
        .map(function (n) {
          return dist[n];
        })
        .sort(function (a, b) {
          return a - b;
        }),
      tgt = ds.length ? ds[Math.floor(ds.length / 3)] : 0,
      seeds = cand.slice().sort(function (a, b) {
        return Math.abs(dist[a] - tgt) - Math.abs(dist[b] - tgt) || a - b;
      }),
      best = null;
    var ns = seaK && seaK[k] ? Math.floor(SZ / 4) : 0,
      LT = SZ - ns;
    for (var si = 0; si < seeds.length; si++) {
      var blob = [seeds[si]],
        seen = {};
      seen[seeds[si]] = 1;
      for (var bi = 0; bi < blob.length && blob.length < LT; bi++)
        cells[blob[bi]].nb.forEach(function (w) {
          if (blob.length >= LT || seen[w] || !free(w)) return;
          seen[w] = 1;
          blob.push(w);
        });
      if (blob.length === LT) {
        best = blob;
        break;
      }
      if (!best || blob.length > best.length) best = blob;
    }
    if (!best) return;
    var nland = best.length,
      seaC = [];
    if (ns) {
      /* sea spaces touching the lair count as one space each; too few free sea spaces means more land */
      for (var qi = 0; qi < best.length + seaC.length && seaC.length < ns; qi++) {
        var qn = qi < best.length ? best[qi] : seaC[qi - best.length];
        cells[qn].nb.forEach(function (w) {
          if (seaC.length >= ns || !cells[w].sea || cells[w].owner || taken[w] || best.indexOf(w) >= 0 || seaC.indexOf(w) >= 0) return;
          seaC.push(w);
        });
      }
      var more = SZ - nland - seaC.length;
      for (var bj = 0; bj < best.length && more > 0; bj++)
        cells[best[bj]].nb.forEach(function (w) {
          if (more <= 0 || best.indexOf(w) >= 0 || !free(w)) return;
          best.push(w);
          more--;
        });
    }
    var landN = best.slice();
    best = best.concat(seaC);
    best.forEach(function (n) {
      taken[n] = 1;
    });
    var inb = function (w) {
        return best.indexOf(w) >= 0;
      },
      mid = landN[0],
      mr = 1e9;
    landN.forEach(function (n) {
      var d = bossHops(n, inb, seaC.length > 0),
        m = 0;
      best.forEach(function (x) {
        m = Math.max(m, d[x] === undefined ? 99 : d[x]);
      });
      if (m < mr) {
        mr = m;
        mid = n;
      }
    });
    out.push({ k: k, cells: best.slice(), mid: mid, bi: -1, boss: 0, resp: 0, wt: landN.length + seaC.length, sea: seaC.length > 0 });
  });
  return out;
}
function bossLairs(ks, seaK) {
  var nn = cells.filter(function (c) {
      return !c.sea && !c.cap && !c.owner;
    }).length,
    out = [];
  for (var sz = Math.max(4, Math.min(10, Math.floor((0.75 * nn) / Math.max(1, ks.length)))); sz >= 3; sz--) {
    out = bossLairsAt(ks, sz, seaK);
    if (
      out.length === ks.length &&
      out.every(function (L) {
        return L.wt === sz;
      })
    )
      return out;
  }
  return out;
}
function bossSpawn(L) {
  var b = BOSSPOOL[L.bi],
    u = {
      id: G.nid++,
      def: b.id,
      owner: 9,
      at: L.mid,
      hp: bossMhp(b, G.turn),
      mhp: bossMhp(b, G.turn),
      left: 0,
      bd: { n: bossDice(b, G.turn), d: b.d },
      lair: G.bs.lairs.indexOf(L),
    };
  G.units.push(u);
  L.boss = u.id;
  L.resp = 0;
  return u;
}
function bossSetup() {
  var ks = seatKs().filter(function (k) {
    return !isOff(k);
  });
  /* dungeons become normal land (they join the neighbouring region) and their guardians leave */
  cells.forEach(function (c, n) {
    if (!c.dungeon) return;
    c.dungeon = false;
    var cn = {};
    c.nb.forEach(function (w) {
      var z = cells[w];
      if (z && !z.sea && !z.dungeon && z.reg >= 0 && regs[z.reg]) cn[z.reg] = (cn[z.reg] || 0) + 1;
    });
    var r = Object.keys(cn).sort(function (x, y) {
      return cn[y] - cn[x] || x - y;
    })[0];
    if (r !== undefined) {
      c.reg = +r;
      c.t = regs[r].biome || cells[regs[r].cells[0]].t;
      regs[r].cells.push(n);
    } else c.t = "barren";
    try {
      if (CEL[n] && CEL[n].dg) {
        if (CEL[n].dg.parentNode) CEL[n].dg.parentNode.removeChild(CEL[n].dg);
        delete CEL[n].dg;
      }
    } catch (e) {}
  });
  G.units = G.units.filter(function (u) {
    return u.def !== "guardian";
  });
  /* each kingdom's boss first (its own deck's boss, else a random one), then the lairs */
  var used = {},
    C = ensureCards(),
    bik = {};
  ks.forEach(function (k) {
    var dk = C && C.deck ? C.deck[k] : "",
      i = BOSSPOOL.findIndex(function (b) {
        return b.dk === dk;
      });
    if (i >= 0 && !used[i]) {
      bik[k] = i;
      used[i] = 1;
    }
  });
  ks.forEach(function (k) {
    if (bik[k] !== undefined) return;
    var free = BOSSPOOL.map(function (b, i) {
      return i;
    }).filter(function (i) {
      return !used[i];
    });
    bik[k] = free[Math.floor(Math.random() * free.length)];
    used[bik[k]] = 1;
  });
  var seaK = {};
  ks.forEach(function (k) {
    seaK[k] = bossSeaOf(BOSSPOOL[bik[k]]);
  });
  G.bs = { lairs: bossLairs(ks, seaK), lk: {}, pw: {}, lt: G.turn };
  G.bs.lairs.forEach(function (L) {
    L.bi = bik[L.k];
  });
  G.bs.lairs.forEach(function (L, li) {
    L.cells.forEach(function (n) {
      cells[n].lair = li + 1;
    });
    L.nm = BOSSPOOL[L.bi].name;
    bossSpawn(L);
  });
  log(
    "World bosses: every kingdom has a lair of " +
      (G.bs.lairs[0] ? G.bs.lairs[0].wt || G.bs.lairs[0].cells.length : 10) +
      " spaces with a boss in it: " +
      G.bs.lairs
        .map(function (L) {
          return L.nm;
        })
        .join(", ") +
      ".",
  );
}
/* ---- turn flow ---- */
function bossUnit(L) {
  if (!L.boss) return null;
  for (var i = 0, U = G.units; i < U.length; i++) if (U[i].id === L.boss && !U[i].dead) return U[i];
  return null;
}
function bossNewTurn() {
  var T = G.turn;
  bossRewards();
  G.bs.lairs.forEach(function (L) {
    var u = bossUnit(L),
      b = BOSSPOOL[L.bi];
    if (u) {
      /* healing: 10% of max HP, rounded up, after a turn without combat */
      if (u.fT !== T - 1 && u.hp < u.mhp) u.hp = Math.min(u.mhp, u.hp + Math.ceil(u.mhp * 0.1));
      var nm = bossMhp(b, T) + (u.bfx || 0);
      if (nm !== u.mhp) {
        u.hp += nm - u.mhp;
        u.mhp = nm;
      }
      u.bd.n = bossDice(b, T);
    } else if (!L.boss && L.resp && T >= L.resp) {
      bossSpawn(L);
      log(L.nm + " returns to its lair.");
    }
  });
}
function bossPow(u, hp) {
  return Math.sqrt(u.bd.n * botP(u.bd.d) * Math.max(0, hp == null ? u.hp : hp));
}
/* the move animation: a walk glides along its route, a Blink boss teleports (the same u.mv a normal move writes) */
function bossGlide(u, route, from) {
  try {
    if (!G || route.length < 2) return;
    var tp = kw(u, "blink") ? 1 : 0;
    if (CW) {
      cwRec(u).used += route.length - 1;
      return cwAdd(u, route, tp);
    }
    u.mv = { s: (G.mvseq = (G.mvseq || 0) + 1), r: tp ? [route[0], route[route.length - 1]] : route.slice(), tp: tp };
  } catch (e) {}
}
/* Hard-bot style move: attack the best enemy stack it can beat at 1.15x, else go back to the middle of the lair */
function bossMoveOne(L) {
  var u = bossUnit(L);
  if (!u) return;
  var inb = function (w) {
      return L.cells.indexOf(w) >= 0;
    },
    dist = bossHops(u.at, inb, !!L.sea),
    mv = BOSSPOOL[L.bi].mv,
    mine = bossPow(u),
    best = null;
  var by = {};
  G.units.forEach(function (x) {
    if (x.owner === 9 || x.dead || x.cd || !inb(x.at)) return;
    (by[x.at] = by[x.at] || []).push(x);
  });
  Object.keys(by).forEach(function (n) {
    n = +n;
    if (dist[n] === undefined) return;
    var ep = botPow(by[n]);
    if (mine < 1.15 * ep) return;
    var sc = ep - 0.05 * dist[n];
    if (!best || sc > best.sc) best = { sc: sc, at: n };
  });
  var goal = best ? best.at : null,
    walk = inb;
  /* each boss has its own way of acting (998-boss-ai.js) */
  var ai = typeof baiLair === "function" ? baiLair(L, u, { inb: inb, dist: dist, mv: mv, mine: mine }) : null;
  if (ai) {
    goal = ai.goal === undefined ? goal : ai.goal;
    if (ai.mv !== undefined) mv = ai.mv;
    if (ai.free) walk = null;
  }
  if (goal === null) {
    /* no enemy to attack: roam to a random space of the lair, keeping the destination until it is reached */
    if (!(u.rg !== undefined && u.rg !== u.at && dist[u.rg] !== undefined && inb(u.rg))) {
      var rs = L.cells.filter(function (n) {
        return n !== u.at && dist[n] !== undefined;
      });
      u.rg = rs.length ? rs[Math.floor(Math.random() * rs.length)] : L.mid;
    }
    goal = u.rg;
  }
  if (goal === u.at) return;
  mv = cwMv(u, mv);
  var dg = bossHops(goal, walk, !!L.sea || !!(ai && ai.free)),
    steps = 0,
    from = u.at,
    route = [u.at];
  while (steps < mv && u.at !== goal) {
    var nx = cells[u.at].nb
      .filter(function (w) {
        return dg[w] !== undefined && (!walk || inb(w));
      })
      .sort(function (a, b) {
        return dg[a] - dg[b] || a - b;
      })[0];
    if (nx === undefined || dg[nx] >= dg[u.at]) break;
    u.at = nx;
    route.push(nx);
    steps++;
    if (ai && ai.pass) ai.pass(nx);
  }
  if (u.at === goal) cwStop(u);
  if (steps) {
    u.moved = true;
    bossGlide(u, route, from);
  }
}
function bossMoveAll() {
  G.bs.lairs.forEach(bossMoveOne);
}
/* the gold for beating the boss of lair L now, or in the turn when it fell */
function bossGold(L, uid) {
  return Math.round((L.big ? 100 : 50) * bossStr((uid && G.bs.kt && G.bs.kt[uid]) || G.turn));
}
/* the player who beat a boss gets 50g + 1 artifact + its boss power; the boss returns 5 turns later */
function bossRewards() {
  G.bs.lairs.forEach(function (L) {
    if (!L.boss || bossUnit(L)) return;
    var uid = L.boss,
      k = G.bs.lk[uid];
    L.boss = 0;
    L.resp = G.turn + (L.big ? 10 : raceOn() ? RACERET : 5);
    var chs = L.chs;
    L.chs = 0;
    delete G.bs.lk[uid];
    if (!k) return;
    var gold = bossGold(L, uid),
      art = G.elites && !G.art[k] && !hasElite(k) ? 1 : 0;
    var cm0 = dfxCardMark(k),
      tp0 = dfxTrophyMark();
    G.gold[k] += gold;
    G.art[k] += art;
    var msc = "";
    try {
      msc = mlDungeonCard(k);
    } catch (e) {}
    if (L.big && chs) {
      /* beaten while chasing: gold and artifact only */
    } else if (L.big && typeof bbTrophy === "function") bbTrophy(k);
    else if (typeof trophyGive === "function") trophyGive(k, L.nm);
    else G.bs.pw[L.nm] = k;
    try {
      G.dfx = (G.dfx || []).filter(function (x) {
        return x.t >= G.turn - 1;
      });
      G.dfx.push({
        at: L.mid,
        k: k,
        t: G.turn,
        s: (G.dfxn = (G.dfxn || 0) + 1),
        g: gold,
        a: art,
        c: dfxCardGet(cm0),
        tp: dfxTrophyGet(tp0),
        bb: L.big ? 1 : 0,
        tx: "+" + gold + "g" + (msc ? "  🃏 +card" : "") + (art ? "  ✨+1 artifact" : ""),
      });
    } catch (e) {}
    log(
      F[k].name +
        " beats " +
        L.nm +
        ": +" +
        gold +
        "g" +
        (art ? ", +1 artifact" : "") +
        (msc ? ", and draws " + msc : "") +
        (L.big ? "." : ". It returns in " + (raceOn() ? RACERET : 5) + " turns."),
    );
    racePoint(k, L, chs);
    if (L.big && !chs && typeof bbOffer === "function") bbOffer(k, L);
  });
}
/* ---- hooks ---- */
(function () {
  var np = nextPhase;
  nextPhase = function () {
    var t0 = G && G.turn;
    var r = np.apply(this, arguments);
    try {
      if (G && G.bs && G.turn !== t0) bossNewTurn();
    } catch (e) {}
    return r;
  };
  var dg = dungeons;
  dungeons = function () {
    var r = dg.apply(this, arguments);
    try {
      if (G && G.bs) bossRewards();
    } catch (e) {}
    return r;
  };
  var dh = dealHit;
  dealHit = function (x, t) {
    var wasD = !!(t && (t.dead || t.cd)),
      r = dh.apply(this, arguments);
    try {
      if (G && G.bs && isBoss(t) && !wasD && t.dead && x && isSeat(x.o)) {
        G.bs.lk[t.id] = x.o;
        (G.bs.kt = G.bs.kt || {})[t.id] = G.turn;
      }
    } catch (e) {}
    return r;
  };
  var sb = startBattles;
  startBattles = function () {
    var r = sb.apply(this, arguments);
    try {
      if (G && G.bs)
        (G.battles || []).forEach(function (b) {
          G.units.forEach(function (u) {
            if (isBoss(u) && u.at === b.at && !u.dead) u.fT = G.turn;
          });
        });
    } catch (e) {}
    return r;
  };
  var sl = startLobby;
  startLobby = function () {
    var L = NET.lobby,
      on = !!(L && L.set && L.set.bosses);
    sl.apply(this, arguments);
    if (on && !NET.lobby && G && !G.bs && NET.role !== "guest") {
      bossSetup();
      try {
        netMapAll();
      } catch (e) {}
      commit();
    }
  };
})();
/* ---- the lairs on the map ---- */
var BSSIG = "";
(function () {
  var r0 = render;
  render = function () {
    r0.apply(this, arguments);
    try {
      var old = document.getElementById("lairlayer");
      if (!G || !G.bs || mtOn()) {
        if (old) old.remove();
        BSSIG = "";
        return;
      }
      var sig = G.bs.lairs
        .map(function (L) {
          return L.bi + ":" + L.cells.join(",");
        })
        .join("|");
      if (old && old.isConnected && sig === BSSIG) return;
      if (old) old.remove();
      BSSIG = sig;
      var ref = document.getElementById("roadlayer") || (typeof tokG !== "undefined" && tokG);
      if (!ref || !ref.parentNode) return;
      var g = el("g", { id: "lairlayer", "pointer-events": "none" });
      ref.parentNode.insertBefore(g, ref);
      G.bs.lairs.forEach(function (L) {
        if (!L.cells.length) return;
        var b = BOSSPOOL[L.bi],
          dk = typeof deckById === "function" ? deckById(b.dk) : null,
          col = (dk && dk.color) || "#a63fd0";
        L.cells.forEach(function (n) {
          el(
            "path",
            {
              d: cells[n].d,
              fill: col,
              "fill-opacity": 0.24,
              stroke: col,
              "stroke-opacity": 0.55,
              "stroke-width": 1.2,
              "stroke-dasharray": "5 4",
            },
            g,
          );
        });
        /* bold outline round the whole lair: the edges that touch a space outside it */
        var edges = [];
        L.cells.forEach(function (n) {
          cells[n].nb.forEach(function (w) {
            if (L.cells.indexOf(w) >= 0) return;
            try {
              edges = edges.concat(slEdge(n, w));
            } catch (e) {}
          });
        });
        ["#120a04", col].forEach(function (c, i) {
          edges.forEach(function (sg) {
            el(
              "path",
              {
                d: "M" + sg[0][0] + " " + sg[0][1] + "L" + sg[1][0] + " " + sg[1][1],
                stroke: c,
                "stroke-width": i ? 3.2 : 6,
                "stroke-linecap": "round",
                fill: "none",
              },
              g,
            );
          });
        });
        /* name tag over the topmost space of the lair */
        var top = L.cells.slice().sort(function (x, y) {
          return cells[x].p[1] - cells[y].p[1];
        })[0];
        var tg = el("text", { class: "lairtag", x: cells[top].p[0], y: Math.max(12, cells[top].p[1] - 20), fill: col, "text-anchor": "middle" }, g);
        tg.textContent = b.icon + " " + b.name;
      });
    } catch (e) {}
  };
})();
window.RealmBosses = {
  pool: BOSSPOOL,
  str: bossStr,
  dm: bossDm,
  mhp: bossMhp,
  dice: bossDice,
  setup: bossSetup,
  moveAll: bossMoveAll,
  newTurn: bossNewTurn,
  spawn: function (L) { return bossSpawn(L); },
  rewards: bossRewards,
  unit: bossUnit,
  get state() {
    return G && G.bs;
  },
};
