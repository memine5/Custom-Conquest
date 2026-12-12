/* ===== World bosses (lobby modifier, Request DR) =====
   Dungeons are replaced by one 10-space lair per kingdom with a roaming boss in it. Bosses are neutral (owner 9)
   units with `u.bd = {n, d}` dice and `u.mhp` max HP that grow every 5 turns. State: G.bs = {lairs, lk, pw, lt}.
   lair = {k (seat), cells, mid (centre cell), bi (BOSSPOOL index), boss (unit id), resp (turn it returns), nm}. */
var BOSSPOOL = [
  { dk: "stone", id: "boss-stone", name: "Mountain Warden", hp: 30, n: 3, d: 12, mv: 1, icon: "🗿" },
  { dk: "sleet", id: "boss-sleet", name: "The Drowned Choir", hp: 22, n: 4, d: 10, mv: 2, icon: "🦜" },
  { dk: "smoke", id: "boss-smoke", name: "Veiled Stalker", hp: 18, n: 4, d: 8, mv: 3, icon: "🥷" },
  { dk: "spark", id: "boss-spark", name: "Cinder Tyrant", hp: 24, n: 4, d: 10, mv: 2, icon: "🔥" },
  { dk: "nature", id: "boss-nature", name: "Briar Mother", hp: 26, n: 3, d: 10, mv: 1, icon: "🌿" },
  { dk: "stars", id: "boss-stars", name: "Comet Seer", hp: 20, n: 3, d: 12, mv: 2, icon: "☄️" },
  { dk: "forge", id: "boss-forge", name: "Rust Colossus", hp: 30, n: 3, d: 10, mv: 1, icon: "⚙️" },
  { dk: "illusion", id: "boss-illusion", name: "Mirror Wraith", hp: 20, n: 3, d: 10, mv: 3, icon: "🪞" },
  { dk: "fate", id: "boss-fate", name: "The Unwritten", hp: 22, n: 3, d: 12, mv: 2, icon: "📜" },
  { dk: "momentum", id: "boss-momentum", name: "Gale Charger", hp: 18, n: 5, d: 8, mv: 1, icon: "🐎" },
  { dk: "blood", id: "boss-blood", name: "The Crimson Sovereign", hp: 24, n: 4, d: 10, mv: 2, icon: "🧛" },
  { dk: "greed", id: "boss-greed", name: "Gilded Hoarder", hp: 22, n: 3, d: 10, mv: 2, icon: "💰" },
  { dk: "undead", id: "boss-undead", name: "Crypt Sovereign", hp: 20, n: 3, d: 10, mv: 2, icon: "☠️" },
];
var BOSSDEFS = {};
BOSSPOOL.forEach(function (b, i) {
  BOSSDEFS[b.id] = {
    id: b.id,
    name: b.name,
    role: "World boss",
    lvl: 3,
    hp: b.hp,
    cost: 0,
    move: b.mv,
    dmg: b.n + "d" + b.d,
    elite: false,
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
/* the Big Boss (Request DY): +100% max HP and +50% dice */
function bossBig(b) {
  return !!(G && G.bs && G.bs.bigbi !== undefined && BOSSPOOL[G.bs.bigbi] === b);
}
function bossMhp(b, t) {
  return Math.max(1, Math.round(b.hp * bossStr(t) * (bossBig(b) ? 2 : 1)));
}
function bossDice(b, t) {
  return Math.max(1, Math.round(b.n * bossDm(t) * (bossBig(b) ? 1.5 : 1)));
}
function bossOn() {
  return !!(G && G.bs);
}
function bossLand(n) {
  return !cells[n].sea;
}
/* ---- setup: lairs and first bosses ---- */
function bossHops(from, ok, sea) {
  var dist = {},
    q = [from];
  dist[from] = 0;
  for (var i = 0; i < q.length; i++)
    cells[q[i]].nb.forEach(function (w) {
      if (dist[w] !== undefined || (!sea && !bossLand(w)) || (ok && !ok(w))) return;
      dist[w] = dist[q[i]] + 1;
      q.push(w);
    });
  return dist;
}
function bossLairsAt(ks, SZ) {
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
    for (var si = 0; si < seeds.length; si++) {
      var blob = [seeds[si]],
        seen = {};
      seen[seeds[si]] = 1;
      for (var bi = 0; bi < blob.length && blob.length < SZ; bi++)
        cells[blob[bi]].nb.forEach(function (w) {
          if (blob.length >= SZ || seen[w] || !free(w)) return;
          seen[w] = 1;
          blob.push(w);
        });
      if (blob.length === SZ) {
        best = blob;
        break;
      }
      if (!best || blob.length > best.length) best = blob;
    }
    if (!best) return;
    best.forEach(function (n) {
      taken[n] = 1;
    });
    var inb = function (w) {
        return best.indexOf(w) >= 0;
      },
      mid = best[0],
      mr = 1e9;
    best.forEach(function (n) {
      var d = bossHops(n, inb),
        m = 0;
      best.forEach(function (x) {
        m = Math.max(m, d[x] === undefined ? 99 : d[x]);
      });
      if (m < mr) {
        mr = m;
        mid = n;
      }
    });
    out.push({ k: k, cells: best.slice(), mid: mid, bi: -1, boss: 0, resp: 0 });
  });
  return out;
}
function bossLairs(ks) {
  var nn = cells.filter(function (c) {
      return !c.sea && !c.cap && !c.owner;
    }).length,
    out = [];
  for (var sz = Math.max(4, Math.min(10, Math.floor((0.75 * nn) / Math.max(1, ks.length)))); sz >= 3; sz--) {
    out = bossLairsAt(ks, sz);
    if (
      out.length === ks.length &&
      out.every(function (L) {
        return L.cells.length === sz;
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
  /* dungeons become plain land and their guardians leave */
  cells.forEach(function (c) {
    if (c.dungeon) {
      c.dungeon = false;
      c.t = "barren";
    }
  });
  G.units = G.units.filter(function (u) {
    return u.def !== "guardian";
  });
  G.bs = { lairs: bossLairs(ks), lk: {}, pw: {}, lt: G.turn };
  var used = {},
    C = ensureCards();
  G.bs.lairs.forEach(function (L) {
    var dk = C && C.deck ? C.deck[L.k] : "",
      i = BOSSPOOL.findIndex(function (b) {
        return b.dk === dk;
      });
    if (i >= 0 && !used[i]) {
      L.bi = i;
      used[i] = 1;
    }
  });
  G.bs.lairs.forEach(function (L) {
    if (L.bi >= 0) return;
    var free = BOSSPOOL.map(function (b, i) {
      return i;
    }).filter(function (i) {
      return !used[i];
    });
    L.bi = free[Math.floor(Math.random() * free.length)];
    used[L.bi] = 1;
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
      (G.bs.lairs[0] ? G.bs.lairs[0].cells.length : 10) +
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
  return L.boss
    ? G.units.filter(function (u) {
        return u.id === L.boss && !u.dead;
      })[0] || null
    : null;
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
/* Hard-bot style move: attack the best enemy stack it can beat at 1.15x, else go back to the middle of the lair */
function bossMoveOne(L) {
  var u = bossUnit(L);
  if (!u) return;
  var inb = function (w) {
      return L.cells.indexOf(w) >= 0;
    },
    dist = bossHops(u.at, inb),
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
  var goal = best ? best.at : L.mid;
  if (goal === u.at) return;
  var dg = bossHops(goal, inb),
    steps = 0;
  while (steps < mv && u.at !== goal) {
    var nx = cells[u.at].nb
      .filter(function (w) {
        return dg[w] !== undefined && inb(w);
      })
      .sort(function (a, b) {
        return dg[a] - dg[b] || a - b;
      })[0];
    if (nx === undefined || dg[nx] >= dg[u.at]) break;
    u.at = nx;
    steps++;
  }
  if (steps) u.moved = true;
}
function bossMoveAll() {
  G.bs.lairs.forEach(bossMoveOne);
}
/* the player who beat a boss gets 50g + 1 artifact + its boss power; the boss returns 5 turns later */
function bossRewards() {
  G.bs.lairs.forEach(function (L) {
    if (!L.boss || bossUnit(L)) return;
    var uid = L.boss,
      k = G.bs.lk[uid];
    L.boss = 0;
    L.resp = G.turn + (L.big ? 10 : 5);
    var chs = L.chs;
    L.chs = 0;
    delete G.bs.lk[uid];
    if (!k) return;
    var gold = Math.round((L.big ? 100 : 50) * bossStr((G.bs.kt && G.bs.kt[uid]) || G.turn)),
      art = G.elites && !G.art[k] && !hasElite(k) ? 1 : 0;
    G.gold[k] += gold;
    G.art[k] += art;
    var msc = "";
    try {
      msc = mlDungeonCard(k);
    } catch (e) {}
    if (L.big && chs) {
      /* beaten while chasing: gold and artifact only */
    } else if (typeof trophyGive === "function") trophyGive(k, L.nm);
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
        (L.big ? "." : ". It returns in 5 turns."),
    );
    if (L.big && typeof bbOffer === "function") bbOffer(k, L);
  });
}
/* ---- hooks ---- */
(function () {
  var np = nextPhase;
  nextPhase = function () {
    var t0 = G && G.turn,
      p0 = G && G.ph;
    var r = np.apply(this, arguments);
    try {
      if (G && G.bs && G.turn !== t0) bossNewTurn();
      if (G && G.bs && PH[G.ph] === "Move" && (G.ph !== p0 || G.turn !== t0)) bossMoveAll();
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
      if (!G || !G.bs) {
        if (old) old.remove();
        BSSIG = "";
        return;
      }
      var sig = G.bs.lairs
        .map(function (L) {
          return L.cells.join(",");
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
        L.cells.forEach(function (n) {
          el(
            "path",
            {
              d: cells[n].d,
              fill: "rgba(160,60,200,.12)",
              stroke: "#a63fd0",
              "stroke-width": 1.6,
              "stroke-dasharray": "5 4",
            },
            g,
          );
        });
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
  rewards: bossRewards,
  unit: bossUnit,
  get state() {
    return G && G.bs;
  },
};
