/* ===== Map events (Request IK): a lobby modifier. A great event reshapes the map for 5 turns, then passes.
   Every game opens with The Calm Before (turns 1-4, no effect). The next event is marked on the map a turn early
   (turns 4, 9, 14...) and starts on turns 5, 10, 15... Everyone sees the current event and the two after it.
   G.mev = {bag, q:[next, after], cur:{id,from,to,cells,at,walls,gates}, nx (marked, not started), d (live data),
   fx:[animation queue], seq (popup counter), n}. This file holds the clock and every event's rules; the drawing is
   998-map-events-ui.js. The "events" lobby key switches it on. ===== */
/* [id, icon, name, rules text] */
var MEVL = [
  ["calm", "\uD83C\uDF3E", "The Calm Before", "Nothing happens yet. The first great event is marked on the map on turn 4."],
  ["frost", "\u2744\uFE0F", "The Long Frost", "Sea spaces along the coast freeze. Land units may cross them and ships there can\u2019t move. When it thaws, units still on the ice move to shore."],
  ["tide", "\uD83C\uDF0A", "The Drowning Tide", "Marked coastal spaces become sea. Land units there move away first. The land returns when the event ends."],
  ["cinder", "\uD83C\uDF0B", "The Cinder Fields", "The marked spaces are ignited. Each of them gives +2g income while you have units there."],
  ["growth", "\uD83C\uDF3F", "The Wildgrowth", "Giant vines cover the marked spaces. Units there are hidden from other players, and entering one costs 1 extra move."],
  ["vaults", "\uD83D\uDDDD\uFE0F", "The Open Vaults", "Guardians walk out up to 2 spaces from their dungeons. Empty dungeons give their reward without a fight. Each defeated guardian is replaced by 2 after a turn, once per dungeon."],
  ["sunder", "\u26F0\uFE0F", "The Sundering", "Long walls of rock split the land. Only Flying units can cross them."],
  ["storm", "\uD83C\uDF2A\uFE0F", "The Encroaching Storm", "A neutral storm moves 3 spaces each turn near the middle of the map. It can\u2019t be attacked. Groups it passes through take 1d6 hits."],
  ["star", "\uD83C\uDF20", "The Fallen Star", "A star lands on the marked space. Groups there take 3d6 hits, groups next to it take 2d6 and groups 2 spaces away take 1d6. When the event ends, the player with units on its space gains 1 artifact and 1 Treasure card."],
  ["winds", "\uD83D\uDCA8", "The Great Winds", "Wind tunnels link the capitals by land and slipstreams link them by sea. Units moving along them get +1 move."],
  ["blood", "\uD83C\uDF11", "The Blood Moon", "Units that die come back a turn later as neutral units. Elites and bosses don\u2019t come back."],
  ["fog", "\uD83C\uDF2B\uFE0F", "The Great Fog", "Fog of war and line of sight are on. If fog of war was already on, units see 1 space less."],
  ["gates", "\uD83C\uDF00", "The Open Gates", "A pair of portals opens for each player, leading to the other side of the map. Anyone can use them."],
  ["goblin", "\uD83D\uDC7A", "The Treasure Goblin", "A neutral goblin appears and runs from units. Defeating it gives 20g and 3 Treasure cards. It leaves when the event ends."],
  ["boss", "\uD83D\uDC51", "A Boss Awakens", "A random boss appears in the middle of the map. It stays until destroyed."],
  ["sky", "\u2604\uFE0F", "The Burning Sky", "Each turn a meteor shower hits one space with units. The space is marked a turn early."],
  ["hoard", "\uD83D\uDCB0", "The Drowned Hoard", "Treasure lies on the marked sea space. When the event ends, the player with units there gains 1 artifact and 1 Treasure card."],
];
var MEVLEN = 5,
  MEVFAST = 3,
  MEVSIZE = 10,
  MEVSPAWN = false; /* true while this module itself spawns guardians */
/* how many turns an event lasts in this game */
function mevLen() {
  return (G && G.mev && G.mev.len) || MEVLEN;
}
function mevDef(id) {
  /* with Fast Map events the first event is marked on turn 2 */
  if (id === "calm" && mevLen() !== MEVLEN) return MEVL[0].slice(0, 3).concat(MEVL[0][3].replace("turn 4", "turn " + (mevLen() - 1)));
  for (var i = 0; i < MEVL.length; i++) if (MEVL[i][0] === id) return MEVL[i];
  return null;
}
function mevName(id) {
  var e = mevDef(id);
  return e ? e[2] : id;
}
/* the event is running now */
function mevOn(id) {
  var M = G && G.mev;
  return !!(M && M.cur && M.cur.id === id && G.turn >= M.cur.from && G.turn <= M.cur.to);
}
function mevLog(t) {
  log("\uD83D\uDDFA\uFE0F " + t);
}
function mevRand(a) {
  return a[Math.floor(Math.random() * a.length)];
}
function mevShuffle(a) {
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)),
      t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}
function mevDice(k) {
  var s = 0;
  for (var i = 0; i < k; i++) s += 1 + Math.floor(Math.random() * 6);
  return s;
}
function mevLive(u) {
  return !u.dead && !u.cd;
}
function mevUnitsAt(n) {
  return G.units.filter(function (u) {
    return u.at === n && mevLive(u);
  });
}
/* the kingdoms with units on a space */
function mevOwnersAt(n) {
  var o = {};
  mevUnitsAt(n).forEach(function (u) {
    if (!noSeat(u.owner)) o[u.owner] = 1;
  });
  return Object.keys(o).map(Number);
}
function mevLandCell(n) {
  var c = cells[n];
  return !!c && !c.sea && !c.dungeon;
}
function mevCaps() {
  var r = [];
  cells.forEach(function (c, n) {
    if (c.cap && !isOff(c.cap)) r.push(n);
  });
  return r;
}
function mevCentre() {
  var x = 0,
    y = 0;
  cells.forEach(function (c) {
    x += c.p[0];
    y += c.p[1];
  });
  return [x / cells.length, y / cells.length];
}
/* the cell matching ok() closest to a point (-1 = none) */
function mevNearest(p, ok) {
  var best = -1,
    bd = 1e18;
  cells.forEach(function (c, n) {
    if (ok && !ok(n)) return;
    var d = (c.p[0] - p[0]) * (c.p[0] - p[0]) + (c.p[1] - p[1]) * (c.p[1] - p[1]);
    if (d < bd) {
      bd = d;
      best = n;
    }
  });
  return best;
}
/* space distance from n over every cell, up to max */
function mevDist(n, max) {
  var d = {},
    q = [n];
  d[n] = 0;
  for (var i = 0; i < q.length; i++) {
    if (d[q[i]] >= max) continue;
    cells[q[i]].nb.forEach(function (w) {
      if (d[w] === undefined) {
        d[w] = d[q[i]] + 1;
        q.push(w);
      }
    });
  }
  return d;
}

/* ---------- walls, vines ---------- */
function mevWall(a, b) {
  var M = G && G.mev;
  if (!M || !mevOn("sunder")) return false;
  return (M.cur.walls || []).some(function (w) {
    return (w[0] === a && w[1] === b) || (w[0] === b && w[1] === a);
  });
}
function mevVines(n) {
  return mevOn("growth") && G.mev.cur.cells.indexOf(n) >= 0;
}
/* every capital that could reach another over land still can, with these cells flooded and these borders walled */
function mevCapsOk(blocked, walls) {
  var caps = mevCaps();
  function reach(start, useNew) {
    var seen = {},
      q = [start];
    seen[start] = 1;
    for (var i = 0; i < q.length; i++)
      cells[q[i]].nb.forEach(function (w) {
        if (seen[w] || cells[w].sea || cells[w].dungeon) return;
        if (useNew) {
          if (blocked && blocked[w]) return;
          var a = q[i];
          if (
            walls &&
            walls.some(function (x) {
              return (x[0] === a && x[1] === w) || (x[0] === w && x[1] === a);
            })
          )
            return;
        }
        seen[w] = 1;
        q.push(w);
      });
    return seen;
  }
  return caps.every(function (a) {
    var before = reach(a, false),
      after = reach(a, true);
    return caps.every(function (b) {
      return !before[b] || after[b];
    });
  });
}

/* ---------- areas ---------- */
/* one connected patch of land, grown the same way boss lairs are */
function mevPatch(centre) {
  var free = function (n) {
      return mevLandCell(n) && !cells[n].cap;
    },
    seeds = cells
      .map(function (c, n) {
        return n;
      })
      .filter(free);
  mevShuffle(seeds);
  if (centre) {
    var p = mevCentre(),
      dd = function (n) {
        return Math.hypot(cells[n].p[0] - p[0], cells[n].p[1] - p[1]);
      };
    seeds.sort(function (a, b) {
      return dd(a) - dd(b);
    });
    seeds = mevShuffle(seeds.slice(0, 6)).concat(seeds.slice(6));
  }
  var best = [];
  for (var si = 0; si < seeds.length && best.length < MEVSIZE; si++) {
    var blob = [seeds[si]],
      seen = {};
    seen[seeds[si]] = 1;
    for (var i = 0; i < blob.length && blob.length < MEVSIZE; i++)
      cells[blob[i]].nb.forEach(function (w) {
        if (blob.length >= MEVSIZE || seen[w] || !free(w)) return;
        seen[w] = 1;
        blob.push(w);
      });
    if (blob.length > best.length) best = blob;
  }
  return best;
}
/* scattered coastal sea spaces */
function mevCoastSea() {
  return mevShuffle(
    cells
      .map(function (c, n) {
        return n;
      })
      .filter(function (n) {
        return (
          cells[n].sea &&
          cells[n].nb.some(function (w) {
            return !cells[w].sea;
          })
        );
      }),
  ).slice(0, MEVSIZE);
}
/* a coastal land space the tide may take: never a capital or castle, or next to one */
function mevFloodable(n) {
  var c = cells[n];
  if (!mevLandCell(n) || c.cap) return false;
  if (
    !c.nb.some(function (w) {
      return cells[w].sea;
    })
  )
    return false;
  return [n].concat(c.nb).every(function (m) {
    return (
      !cells[m].cap &&
      !mevUnitsAt(m).some(function (u) {
        return isCastle(u);
      })
    );
  });
}
function mevCoastLand() {
  var all = mevShuffle(
      cells
        .map(function (c, n) {
          return n;
        })
        .filter(mevFloodable),
    ),
    got = [],
    bl = {};
  for (var i = 0; i < all.length && got.length < MEVSIZE; i++) {
    bl[all[i]] = 1;
    if (mevCapsOk(bl, null)) got.push(all[i]);
    else delete bl[all[i]];
  }
  return got;
}
/* two long, roughly straight walls along land borders */
function mevWallLines() {
  var walls = [],
    span = Math.max(W, H);
  for (var line = 0; line < 2; line++) {
    var best = [];
    for (var tries = 0; tries < 24; tries++) {
      var ang = Math.random() * Math.PI,
        ux = Math.cos(ang),
        uy = Math.sin(ang),
        o = cells[mevRand(cells.map(function (c, n) { return n; }).filter(mevLandCell))].p,
        half = span * 0.13,
        got = [];
      cells.forEach(function (c, a) {
        if (!mevLandCell(a)) return;
        c.nb.forEach(function (b) {
          if (b < a || !mevLandCell(b)) return;
          var sa = (cells[a].p[0] - o[0]) * -uy + (cells[a].p[1] - o[1]) * ux,
            sb = (cells[b].p[0] - o[0]) * -uy + (cells[b].p[1] - o[1]) * ux;
          if (sa < 0 === sb < 0) return;
          var mx = (cells[a].p[0] + cells[b].p[0]) / 2 - o[0],
            my = (cells[a].p[1] + cells[b].p[1]) / 2 - o[1],
            t = mx * ux + my * uy;
          if (Math.abs(t) <= half) got.push([a, b, t]);
        });
      });
      got.sort(function (x, y) {
        return x[2] - y[2];
      });
      got = got.map(function (x) {
        return [x[0], x[1]];
      });
      while (got.length && !mevCapsOk(null, walls.concat(got))) got.pop();
      if (got.length > best.length) best = got;
      if (best.length >= 8) break;
    }
    walls = walls.concat(best);
  }
  return walls;
}
/* a pair of portals for each kingdom: one end anywhere, the other across the middle of the map */
function mevPortals() {
  var p = mevCentre(),
    used = {},
    out = [];
  var free = function (n) {
    return mevLandCell(n) && !cells[n].cap && !used[n];
  };
  seatKs()
    .filter(function (k) {
      return !isOff(k);
    })
    .forEach(function (k) {
      var ls = cells
        .map(function (c, n) {
          return n;
        })
        .filter(function (n) {
          return free(n) && Math.hypot(cells[n].p[0] - p[0], cells[n].p[1] - p[1]) > Math.min(W, H) * 0.25;
        });
      if (!ls.length) return;
      var a = mevRand(ls);
      used[a] = 1;
      var b = mevNearest([2 * p[0] - cells[a].p[0], 2 * p[1] - cells[a].p[1]], free);
      if (b < 0) return;
      used[b] = 1;
      out.push({ k: k, a: a, b: b });
    });
  return out;
}
/* what an event marks on the map, worked out when it is announced */
var MEVMARK = {
  frost: function () {
    return { cells: mevCoastSea() };
  },
  tide: function () {
    return { cells: mevCoastLand() };
  },
  cinder: function () {
    return { cells: mevPatch(true) };
  },
  growth: function () {
    return { cells: mevPatch(false) };
  },
  sunder: function () {
    return { walls: mevWallLines() };
  },
  storm: function () {
    return { at: mevNearest(mevCentre()) };
  },
  star: function () {
    return { at: mevNearest(mevCentre(), mevLandCell) };
  },
  gates: function () {
    return { gates: mevPortals() };
  },
  goblin: function () {
    return { at: mevSpawnCell() };
  },
  boss: function () {
    return { at: mevSpawnCell() };
  },
  hoard: function () {
    return {
      at: mevNearest(mevCentre(), function (n) {
        return cells[n].sea;
      }),
    };
  },
  vaults: function () {
    var ds = {};
    cells.forEach(function (c, n) {
      if (c.dungeon) {
        var d = mevDist(n, 2);
        Object.keys(d).forEach(function (w) {
          if (!cells[w].sea) ds[w] = 1;
        });
      }
    });
    return { cells: Object.keys(ds).map(Number) };
  },
};
/* the free land space nearest the middle */
function mevSpawnCell() {
  return mevNearest(mevCentre(), function (n) {
    return mevLandCell(n) && !cells[n].cap && !mevUnitsAt(n).length;
  });
}
function mevAllowed(id) {
  var sea = cells.some(function (c) {
    return c.sea;
  });
  if (id === "frost" || id === "tide" || id === "hoard") return sea;
  if (id === "vaults")
    return cells.some(function (c) {
      return c.dungeon;
    });
  return true;
}
function mevFill() {
  var M = G.mev;
  while (M.q.length < 2) {
    if (!M.bag.length)
      M.bag = MEVL.map(function (e) {
        return e[0];
      }).filter(function (id) {
        return id !== "calm" && M.q.indexOf(id) < 0 && !(M.cur && M.cur.id === id) && mevAllowed(id);
      });
    if (!M.bag.length) return;
    M.q.push(M.bag.splice(Math.floor(Math.random() * M.bag.length), 1)[0]);
  }
}
/* switch the modifier on for this game */
function mevInit(fast) {
  var len = fast ? MEVFAST : MEVLEN;
  G.mev = { bag: [], q: [], cur: { id: "calm", from: 1, to: len - 1 }, len: len, nx: null, d: {}, fx: [], seq: 1, n: 0 };
  mevFill();
  mevLog("Map events are on. " + mevName("calm") + ": " + mevDef("calm")[3]);
  mevAnim("calm", "start", {});
}
/* queue a picture and sound for every screen */
function mevAnim(id, kind, o) {
  var M = G.mev;
  if (!M) return;
  M.n = (M.n || 0) + 1;
  M.fx.push({ s: M.n, id: id, kind: kind, cells: o.cells || [], at: o.at === undefined ? -1 : o.at, walls: o.walls || null });
  if (M.fx.length > 8) M.fx.shift();
}

/* ---------- moving units off a space that changed between land and sea ---------- */
function mevSafe(from, u, toSea, avoid) {
  var seen = {},
    q = [from],
    fall = -1;
  seen[from] = 1;
  for (var i = 0; i < q.length; i++) {
    var lvl = q[i],
      nx = cells[lvl].nb;
    for (var j = 0; j < nx.length; j++) {
      var w = nx[j];
      if (seen[w]) continue;
      seen[w] = 1;
      q.push(w);
      var c = cells[w];
      if (c.dungeon || (toSea ? !c.sea : c.sea) || (avoid && avoid[w])) continue;
      if (
        mevUnitsAt(w).some(function (x) {
          return foe(x.owner, u.owner);
        })
      ) {
        if (fall < 0) fall = w;
        continue;
      }
      return w;
    }
  }
  return fall;
}
/* move the units matching pick() off these spaces, carriers together with their passengers */
function mevEvac(ns, pick, toSea, why) {
  var moved = 0,
    set = {};
  ns.forEach(function (n) {
    set[n] = 1;
  });
  G.units.slice().forEach(function (u) {
    if (!mevLive(u) || !set[u.at] || u.on || !pick(u)) return;
    var to = mevSafe(u.at, u, toSea, set);
    if (to < 0) return;
    var from = u.at;
    u.at = to;
    moved++;
    G.units.forEach(function (x) {
      if (x.on === u.id && x.at === from) x.at = to;
    });
  });
  if (moved) mevLog(why);
}
function mevOnFoot(u) {
  return !isSeaU(u) && !kw(u, "flying") && !kw(u, "amphibious") && !isCastle(u);
}

/* ---------- hits ---------- */
function mevHit(type, n, seat, amt) {
  if (amt <= 0) return;
  try {
    trapHit({ o: 9, t: "mev-" + type }, n, seat, amt, 0);
  } catch (e) {}
}
var MEVHITNAME = { "mev-storm": "The Encroaching Storm", "mev-star": "The Fallen Star", "mev-sky": "The Burning Sky" };
function mevSides() {
  try {
    saSides();
  } catch (e) {}
}

/* ---------- prizes ---------- */
function mevArtifact(k) {
  if (!G.elites || G.art[k] || hasElite(k)) return false;
  G.art[k] = 1;
  return true;
}
function mevTreasure(k, count) {
  var got = 0;
  for (var i = 0; i < count; i++) {
    var T = ensureTr();
    if (T.hand[k].length >= tmax(k)) break;
    if (!tGain(k)) break;
    got++;
  }
  return got;
}
function mevPrize(n, what) {
  var ks = mevOwnersAt(n);
  if (ks.length !== 1) {
    mevLog("Nobody holds " + what + ".");
    return;
  }
  var k = ks[0],
    art = mevArtifact(k),
    t = mevTreasure(k, 1);
  mevLog(F[k].name + " holds " + what + " and gains " + (art ? "1 artifact and " : "") + t + " Treasure card" + (t === 1 ? "" : "s") + ".");
}

/* ---------- creatures ---------- */
var GOBLIN = { id: "goblin", name: "Treasure Goblin", role: "Treasure carrier", lvl: 1, hp: 3, cost: 0, move: 4, dmg: "1d8", elite: false, icon: "\uD83D\uDC51", kw: [] };
(function () {
  var d0 = def;
  def = function (id) {
    if (id !== "goblin") return d0.apply(this, arguments);
    var f = d0("fighter");
    if (f) GOBLIN.dmg = f.dmg;
    return GOBLIN;
  };
})();
function mevUnit(tag) {
  return G.units.filter(function (u) {
    return u.mvk === tag && mevLive(u);
  })[0];
}
/* the neutral creature walks mv steps over land; score(cell) lower is better */
function mevWalk(u, mv, score, ok) {
  var route = [u.at],
    been = CW ? cwRec(u).r : route;
  mv = cwMv(u, mv);
  for (var i = 0; i < mv; i++) {
    var at = u.at,
      here = score(at),
      nx = cells[at].nb.filter(function (w) {
        return mevLandCell(w) && !cells[w].cap && !mevWall(at, w) && (!ok || ok(w)) && been.indexOf(w) < 0;
      });
    nx.sort(function (a, b) {
      return score(a) - score(b) || a - b;
    });
    if (!nx.length || score(nx[0]) >= here) break;
    u.at = nx[0];
    route.push(nx[0]);
    if (mevOwnersAt(u.at).length) break;
  }
  if (route.length > 1) {
    u.moved = true;
    try {
      bossGlide(u, route, route[0]);
    } catch (e) {}
  }
}
/* minus the number of spaces to the nearest kingdom unit: walking downhill on it runs away */
function mevFear(n) {
  var d = mevDist(n, 6),
    best = 7;
  G.units.forEach(function (u) {
    if (mevLive(u) && u.owner !== 9 && d[u.at] !== undefined && d[u.at] < best) best = d[u.at];
  });
  var exits = cells[n].nb.filter(mevLandCell).length;
  return -(best * 10 + exits);
}
function mevRoamGuards() {
  G.units.forEach(function (u) {
    if (!mevLive(u) || u.mvh === undefined) return;
    if (mevOwnersAt(u.at).length) return;
    var near = mevDist(u.mvh, 2),
      tgt = null;
    G.units.forEach(function (x) {
      if (mevLive(x) && x.owner !== 9 && near[x.at] !== undefined && !cells[x.at].dungeon) tgt = x.at;
    });
    var goal = tgt !== null ? mevDist(tgt, 6) : null;
    mevWalk(
      u,
      2,
      function (w) {
        /* towards an intruder, otherwise out to the edge of the watch */
        if (goal) return goal[w] === undefined ? 99 : goal[w];
        return w === u.at ? 0 : -(near[w] || 0);
      },
      function (w) {
        return near[w] !== undefined;
      },
    );
  });
}
function mevGuardsOut() {
  var d = G.mev.d;
  d.home = {};
  G.units.forEach(function (u) {
    if (mevLive(u) && u.owner === 9 && u.dice && !u.ag && cells[u.at] && cells[u.at].dungeon && !(G.dd && G.dd.s[u.at] && G.dd.s[u.at].f > 1)) {
      var h = u.at,
        out = cells[h].nb.filter(function (w) {
          return mevLandCell(w) && !cells[w].cap && !mevOwnersAt(w).length;
        });
      if (!out.length) return;
      u.mvh = h;
      u.at = mevRand(out);
      (d.home[h] = d.home[h] || []).push(u.id);
    }
  });
}
/* each defeated guardian is replaced by 2 after a turn, once per dungeon */
function mevGuardRefill() {
  var d = G.mev.d;
  d.done = d.done || {};
  Object.keys(d.home || {}).forEach(function (h) {
    if (d.done[h]) return;
    var lost = d.home[h].filter(function (id) {
      return !G.units.some(function (u) {
        return u.id === id && mevLive(u);
      });
    }).length;
    if (!lost) return;
    d.done[h] = 1;
    var out = cells[h].nb.filter(function (w) {
      return mevLandCell(w) && !cells[w].cap && !mevOwnersAt(w).length;
    });
    if (!out.length) return;
    var n0 = G.units.length;
    MEVSPAWN = true;
    spawnGuardians(+h, lost * 2);
    MEVSPAWN = false;
    G.units.slice(n0).forEach(function (u) {
      u.mvh = +h;
      u.at = mevRand(out);
    });
    mevLog((lost * 2) + " guardians spawn from " + cells[h].name + ".");
  });
}
function mevGuardsHome() {
  var d = G.mev.d;
  G.units.forEach(function (u) {
    if (!mevLive(u) || u.mvh === undefined) return;
    if (!mevOwnersAt(u.at).length && !mevOwnersAt(u.mvh).length) u.at = u.mvh;
    delete u.mvh;
  });
  /* dungeons emptied by a free claim get new guardians */
  Object.keys(d.claimed || {}).forEach(function (h) {
    MEVSPAWN = true;
    if (!mevUnitsAt(+h).length) spawnGuardians(+h, (G.dTok[h] || 0) + 1);
    MEVSPAWN = false;
    if (G.dCD) G.dCD[h] = G.turn;
  });
}
function mevPayout(u, k) {
  if (u.mvpaid) return;
  u.mvpaid = 1;
  if (!k || noSeat(k) || !G.gold.length) return;
  if (u.mvk === "goblin") {
    G.gold[k] += 20;
    var t = mevTreasure(k, 3);
    mevLog(F[k].name + " catches the Treasure Goblin: 20g and " + t + " Treasure card" + (t === 1 ? "" : "s") + ".");
    mevAnim("goblin", "strike", { at: u.at });
  } else if (u.mvk === "boss") {
    var g = Math.round(50 * bossStr(G.turn)),
      art = mevArtifact(k);
    G.gold[k] += g;
    mevLog(F[k].name + " destroys " + def(u.def).name + " and gains " + g + "g" + (art ? " and 1 artifact" : "") + ".");
  }
}

/* ---------- the burning sky ---------- */
function mevSkyMark() {
  var d = G.mev.d,
    ns = {};
  G.units.forEach(function (u) {
    if (mevLive(u) && !noSeat(u.owner) && !u.on && mevLandCell(u.at) && !cells[u.at].cap) ns[u.at] = 1;
  });
  var l = Object.keys(ns).map(Number);
  d.mark = l.length ? mevRand(l) : mevRand(cells.map(function (c, n) { return n; }).filter(mevLandCell));
  mevLog("The sky reddens over " + cells[d.mark].name + ".");
}
function mevSkyStrike() {
  var d = G.mev.d;
  if (d.mark === undefined) return;
  var n = d.mark;
  delete d.mark;
  mevAnim("sky", "strike", { at: n, cells: [n] });
  mevOwnersAt(n).forEach(function (k) {
    mevHit("sky", n, k, 2 + Math.floor(Math.random() * 3));
  });
  mevSides();
}

/* ---------- the storm ---------- */
function mevStormMove() {
  var d = G.mev.d,
    mid = mevCentre(),
    far = Math.min(W, H) * 0.3,
    hit = {},
    path = [d.at];
  for (var i = 0; i < 3; i++) {
    var nb = cells[d.at].nb.filter(function (w) {
        return path.indexOf(w) < 0 && Math.hypot(cells[w].p[0] - mid[0], cells[w].p[1] - mid[1]) <= far;
      }),
      next = nb.length
        ? mevRand(nb)
        : cells[d.at].nb.slice().sort(function (a, b) {
            return Math.hypot(cells[a].p[0] - mid[0], cells[a].p[1] - mid[1]) - Math.hypot(cells[b].p[0] - mid[0], cells[b].p[1] - mid[1]);
          })[0];
    d.at = next;
    path.push(next);
  }
  d.path = path;
  mevAnim("storm", "strike", { at: d.at, cells: path });
  path.slice(1).forEach(function (n) {
    mevOwnersAt(n).forEach(function (k) {
      if (hit[n + ":" + k]) return;
      hit[n + ":" + k] = 1;
      mevHit("storm", n, k, mevDice(1));
    });
  });
  mevSides();
}

/* ---------- start, each turn, end ---------- */
var MEVSTART = {
  frost: function (c) {
    var f = ensureFx();
    f.wsea = (f.wsea || []).concat([{ cells: c.cells.slice(), o: 0, u: c.to + 1, kind: "mevice" }]);
  },
  tide: function (c) {
    /* a castle may have been built next to a marked space since it was announced */
    c.cells = c.cells.filter(function (n) {
      return mevFloodable(n);
    });
    mevEvac(c.cells, mevOnFoot, false, "Land units move away from the rising water.");
    G.mev.d.flood = c.cells.map(function (n) {
      var z = cells[n],
        e = { n: n, o: z.owner, o2: z.own2 };
      z.owner = 0;
      z.own2 = 0;
      z.shp = null;
      return e;
    });
    mevSync();
  },
  cinder: function (c) {
    var f = ensureFx();
    f.ign = f.ign || [];
    c.cells.forEach(function (n) {
      f.ign.push({ at: n, o: 9, u: c.to });
    });
  },
  vaults: function () {
    mevGuardsOut();
  },
  sunder: function () {},
  storm: function (c) {
    G.mev.d.at = c.at;
  },
  star: function (c) {
    var dist = mevDist(c.at, 2);
    Object.keys(dist).forEach(function (w) {
      var n = +w;
      mevOwnersAt(n).forEach(function (k) {
        mevHit("star", n, k, mevDice(3 - dist[w]));
      });
    });
    mevSides();
  },
  fog: function () {
    var d = G.mev.d;
    d.fog = !!G.fogOn;
    d.hide = !!G.hideUnits;
    d.dim = !!G.fogOn;
    G.fogOn = true;
    G.hideUnits = true;
  },
  goblin: function (c) {
    var u = addUnit("goblin", 9, mevUnits0(c.at));
    u.mvk = "goblin";
    u.left = 0;
  },
  boss: function (c) {
    var b = mevRand(BOSSPOOL),
      n = mevUnits0(c.at),
      u = {
        id: G.nid++,
        def: b.id,
        owner: 9,
        at: n,
        hp: bossMhp(b, G.turn),
        mhp: bossMhp(b, G.turn),
        left: 0,
        bd: { n: bossDice(b, G.turn), d: b.d },
        mvk: "boss",
      };
    G.units.push(u);
    mevLog(b.name + " appears at " + cells[n].name + ".");
  },
  sky: function () {
    mevSkyMark();
  },
};
/* the announced space, or another free one if somebody is standing on it by now */
function mevUnits0(at) {
  return at >= 0 && !mevUnitsAt(at).length ? at : mevSpawnCell();
}
var MEVTURN = {
  vaults: mevGuardRefill,
  storm: mevStormMove,
  sky: function () {
    mevSkyStrike();
    mevSkyMark();
  },
};
var MEVEND = {
  frost: function (c) {
    var f = ensureFx();
    f.wsea = (f.wsea || []).filter(function (e) {
      return e.kind !== "mevice";
    });
    mevEvac(c.cells, mevOnFoot, false, "The ice thaws and units move to shore.");
  },
  tide: function () {
    var d = G.mev.d,
      fl = d.flood || [],
      ns = fl.map(function (e) {
        return e.n;
      });
    delete d.flood;
    mevSync();
    fl.forEach(function (e) {
      cells[e.n].owner = e.o;
      cells[e.n].own2 = e.o2;
    });
    mevEvac(
      ns,
      function (u) {
        return isSeaU(u);
      },
      true,
      "The land returns and ships move out to sea.",
    );
  },
  cinder: function () {},
  vaults: mevGuardsHome,
  star: function (c) {
    mevPrize(c.at, "the fallen star");
  },
  hoard: function (c) {
    mevPrize(c.at, "the drowned hoard");
  },
  fog: function () {
    var d = G.mev.d;
    G.fogOn = d.fog;
    G.hideUnits = d.hide;
  },
  goblin: function () {
    var u = mevUnit("goblin");
    if (!u) return;
    G.units = G.units.filter(function (x) {
      return x !== u;
    });
    mevLog("The Treasure Goblin slips away.");
  },
  sky: function () {
    mevSkyStrike();
  },
};
function mevRun(table, id, c) {
  if (!table[id]) return;
  try {
    table[id](c);
  } catch (e) {
    try {
      console.error(e);
    } catch (x) {}
  }
}
/* called once when a new turn begins */
function mevTurn() {
  var M = G.mev;
  if (!M) return;
  mevBloodRise();
  if (M.nx && G.turn >= M.nx.from) {
    mevRun(MEVEND, M.cur.id, M.cur);
    M.cur = M.nx;
    M.nx = null;
    M.d = {};
    M.q.shift();
    mevFill();
    M.seq++;
    mevLog(mevName(M.cur.id) + " begins. " + mevDef(M.cur.id)[3]);
    mevAnim(M.cur.id, "start", M.cur);
    mevRun(MEVSTART, M.cur.id, M.cur);
  } else {
    if (mevOn(M.cur.id)) mevRun(MEVTURN, M.cur.id, M.cur);
    if (!M.nx && M.q.length && G.turn >= M.cur.to && G.turn % mevLen() === mevLen() - 1) {
      var id = M.q[0],
        nx = { id: id, from: G.turn + 1, to: G.turn + mevLen() };
      if (MEVMARK[id]) {
        try {
          var m = MEVMARK[id]();
          for (var k in m) nx[k] = m[k];
        } catch (e) {}
      }
      M.nx = nx;
      M.seq++;
      mevLog("Next turn: " + mevName(id) + ". " + mevDef(id)[3]);
    }
  }
}
/* the goblin runs to the safest space within its move */
function mevFlee(u, mv) {
  var par = {},
    dist = {},
    q = [u.at],
    best = u.at,
    bv = mevFear(u.at);
  dist[u.at] = 0;
  for (var i = 0; i < q.length; i++) {
    var c = q[i];
    if (dist[c] >= mv) continue;
    cells[c].nb.forEach(function (w) {
      if (dist[w] !== undefined || !mevLandCell(w) || cells[w].cap || mevWall(c, w) || mevOwnersAt(w).length) return;
      dist[w] = dist[c] + 1;
      par[w] = c;
      q.push(w);
      var v = mevFear(w);
      if (v < bv) {
        bv = v;
        best = w;
      }
    });
  }
  if (best === u.at) return;
  var route = [best];
  while (route[0] !== u.at) route.unshift(par[route[0]]);
  /* one step now, and a new look around before the next one */
  if (CW) route = route.slice(0, 2);
  u.at = route[route.length - 1];
  u.moved = true;
  try {
    bossGlide(u, route, route[0]);
  } catch (e) {}
}
/* creatures move when Go starts */
function mevMovePhase() {
  if (mevOn("vaults")) mevRoamGuards();
  if (mevOn("goblin")) {
    var g = mevUnit("goblin");
    if (g && !mevOwnersAt(g.at).length && cwMv(g, 4)) mevFlee(g, CW ? 4 - cwRec(g).used : 4);
  }
}
/* ---------- the blood moon ---------- */
function mevBloodRise() {
  var M = G.mev,
    l = M.blood || [];
  if (!l.length) return;
  M.blood = l.filter(function (e) {
    return e.t >= G.turn;
  });
  var n = 0;
  l.forEach(function (e) {
    if (e.t >= G.turn || !def(e.def) || !cells[e.at]) return;
    var u = addUnit(e.def, 9, e.at);
    u.left = 0;
    u.mvb = 1;
    n++;
  });
  if (n) mevLog(n + " fallen unit" + (n === 1 ? " rises" : "s rise") + " again as neutral.");
}

/* ---------- terrain: flooded spaces are sea on every screen ---------- */
function mevSync() {
  if (typeof cells === "undefined") return;
  var M = G && G.mev,
    want = {};
  ((M && M.d && M.d.flood) || []).forEach(function (e) {
    want[e.n] = 1;
  });
  cells.forEach(function (c, n) {
    if (want[n] && !c.msea) {
      c.sea = true;
      c.msea = 1;
    } else if (!want[n] && c.msea) {
      c.sea = false;
      delete c.msea;
    }
  });
}

/* ---------- hooks into the rules ---------- */
(function () {
  var mv0 = mvOf;
  mvOf = function (u) {
    var m = mv0.apply(this, arguments);
    if (m > 0 && u && mevOn("frost") && G.mev.cur.cells.indexOf(u.at) >= 0 && isSeaU(u)) return 0;
    return m;
  };
  var bz0 = blzCost;
  blzCost = function (c, w) {
    return bz0.apply(this, arguments) + (mevVines(w) ? 1 : 0);
  };
  var ib0 = incomeBase;
  incomeBase = function (k) {
    var v = ib0.apply(this, arguments);
    if (mevOn("cinder"))
      G.mev.cur.cells.forEach(function (n) {
        if (
          mevUnitsAt(n).some(function (u) {
            return u.owner === k;
          })
        )
          v += 2;
      });
    return v;
  };
  var ro0 = retreatOptions;
  retreatOptions = function (b) {
    var r = ro0.apply(this, arguments);
    if (b && mevOn("sunder")) {
      var o = arguments[1],
        fly = movers(b, o).every(function (u) {
          return kw(u, "flying");
        });
      if (!fly)
        r = r.filter(function (w) {
          return !mevWall(b.at, w);
        });
    }
    return r;
  };
  var sw0 = sWorms;
  sWorms = function (k) {
    var r = sw0.apply(this, arguments);
    if (mevOn("gates"))
      r = r.concat(
        (G.mev.cur.gates || []).map(function (e) {
          return { k: e.k, a: e.a, b: e.b, t: G.turn };
        }),
      );
    return r;
  };
  var fv0 = fogVisFor;
  fogVisFor = function (k) {
    if (!(mevOn("fog") && G.mev.d.dim)) return fv0.apply(this, arguments);
    var v = {};
    homeCells(k).forEach(function (q) {
      v[q] = 1;
    });
    G.units.forEach(function (u) {
      if (!u.dead && u.owner === k) v[u.at] = 1;
    });
    return v;
  };
  var lv0 = losVisFor;
  losVisFor = function () {
    var v = lv0.apply(this, arguments);
    if (mevOn("fog") && G.mev.d.dim)
      Object.keys(v).forEach(function (n) {
        if (v[n] > 1) delete v[n];
      });
    return v;
  };
  var hu0 = hidU;
  hidU = function (u) {
    if (hu0.apply(this, arguments)) return true;
    return mevVines(u.at) && u.owner !== acting && !allied(u.owner, acting) && !rvAll(acting);
  };
  var sn0 = snapshot;
  snapshot = function (k) {
    var out = sn0.apply(this, arguments);
    if (k && mevOn("growth") && !rvAll(k)) {
      var mine = {};
      G.units.forEach(function (u) {
        if (u.owner === k && !u.dead) mine[u.at] = 1;
      });
      out.G.units = out.G.units.filter(function (u) {
        return !mevVines(u.at) || mine[u.at] || u.owner === k || allied(u.owner, k);
      });
    }
    return out;
  };
  var tn0 = TRAPT_NAME;
  TRAPT_NAME = function (t) {
    return MEVHITNAME[t] || tn0.apply(this, arguments);
  };
  var dg0 = dungeons;
  dungeons = function () {
    if (!mevOn("vaults")) return dg0.apply(this, arguments);
    var n0 = G.dfxn || 0,
      r = dg0.apply(this, arguments);
    /* one free reward per dungeon: it stays shut until the event ends, and no new guardians wait inside */
    (G.dfx || []).forEach(function (e) {
      if (e.s <= n0) return;
      var d = G.mev.d;
      (d.claimed = d.claimed || {})[e.at] = 1;
      (G.dCD = G.dCD || {})[e.at] = G.mev.cur.to;
    });
    return r;
  };
  var sg0 = spawnGuardians;
  spawnGuardians = function (n) {
    /* while the vaults are open no new guardians wait inside: a claimed dungeon is filled again when the event ends */
    if (mevOn("vaults") && !MEVSPAWN && G.mev.d.home && cells[n] && cells[n].dungeon) return;
    return sg0.apply(this, arguments);
  };
  var dh0 = dealHit;
  dealHit = function (x, t) {
    var r = dh0.apply(this, arguments);
    if (G.mev && t && t.mvk && (t.dead || t.cd) && x && x.u) mevPayout(t, x.o || x.u.owner);
    return r;
  };
  var td0 = trackDead;
  trackDead = function (t) {
    td0.apply(this, arguments);
    if (!t || !mevOn("blood") || !t.owner || noSeat(t.owner) || isCastle(t)) return;
    var d = def(t.def);
    if (!d || d.elite || cells[t.at].dungeon) return;
    (G.mev.blood = G.mev.blood || []).push({ def: t.def, at: t.at, t: G.turn });
  };
  /* the goblin slips out of a battle once a turn */
  var fr0 = fightRound0;
  fightRound0 = function (b) {
    var r = fr0.apply(this, arguments);
    if (mevOn("goblin") && b) {
      var g = mevUnit("goblin");
      if (g && g.at === b.at && g.mvr !== G.turn) {
        var to = cells[g.at].nb.filter(function (w) {
          return mevLandCell(w) && !cells[w].cap && !mevUnitsAt(w).length && !mevWall(g.at, w);
        });
        if (to.length) {
          g.mvr = G.turn;
          g.at = mevRand(to);
          b.log.push("The Treasure Goblin slips away from the battle.");
          mevLog("The Treasure Goblin slips away to " + cells[g.at].name + ".");
        }
      }
    }
    return r;
  };
  var np0 = nextPhase;
  nextPhase = function () {
    var t0 = G && G.turn,
      r = np0.apply(this, arguments);
    try {
      if (G && G.mev && G.turn !== t0) mevTurn();
    } catch (e) {
      try {
        console.error(e);
      } catch (x) {}
    }
    return r;
  };
  var sl0 = startLobby;
  startLobby = function () {
    var L = NET.lobby,
      on = !!(L && L.set && L.set.events),
      fast = !!(on && L.set.evfast);
    sl0.apply(this, arguments);
    if (on && !NET.lobby && G && !G.mev && NET.role !== "guest") {
      mevInit(fast);
      commit();
    }
  };
  var rd0 = render;
  render = function () {
    try {
      mevSync();
    } catch (e) {}
    return rd0.apply(this, arguments);
  };
})();
window.RealmMapEvents = {
  list: MEVL,
  on: mevOn,
  def: mevDef,
  init: mevInit,
  turn: mevTurn,
  movePhase: mevMovePhase,
  mark: MEVMARK,
  start: MEVSTART,
  end: MEVEND,
  each: MEVTURN,
  wall: mevWall,
  capsOk: mevCapsOk,
  next: function () {
    nextPhase();
    commit();
  },
  sync: mevSync,
  allowed: mevAllowed,
  dead: function (t) {
    return trackDead(t);
  },
  f: {
    mvOf: function (u) {
      return mvOf(u);
    },
    income: function (k) {
      return incomeBase(k);
    },
    hid: function (u) {
      return hidU(u);
    },
    worms: function (k) {
      return sWorms(k);
    },
    hit: function (x, t, res, amt) {
      return dealHit(x, t, res, amt);
    },
    dungeons: function () {
      return dungeons();
    },
  },
};
