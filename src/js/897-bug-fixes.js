/* ===== Bug fixes layered on top of the main game (see docs/KNOWN-ISSUES.md) ===== */
/* remember who killed the last guardian of a dungeon, so a dungeon where every hero also died is still cleared */
(function () {
  var dh = dealHit;
  dealHit = function (x, t) {
    var wasD = !!(t && (t.dead || t.cd)),
      r = dh.apply(this, arguments);
    try {
      if (t && t.owner === 9 && !wasD && t.dead && cells[t.at] && cells[t.at].dungeon && x && (isSeat(x.o) || x.o === CRS)) {
        (G.dLK = G.dLK || {})[t.at] = { k: x.o, t: G.turn };
      }
    } catch (e) {}
    return r;
  };
})();
/* Airship: land units that move onto a land space holding their own Airship can climb aboard (they choose to when they move) */
var MVBOARD = false,
  MVBOARDNOW = false;
(function () {
  var ai = applyIntent;
  applyIntent = function (seat, it) {
    MVBOARDNOW = !!(it && it.a === "move" && it.board);
    try {
      return ai.apply(this, arguments);
    } finally {
      MVBOARDNOW = false;
    }
  };
  var dm = doMove;
  doMove = function (idm, n, seat) {
    var wantBoard = MVBOARDNOW;
    var r = dm.apply(this, arguments);
    if (r || !wantBoard || !cells[n] || cells[n].sea) return r;
    G.units.forEach(function (u) {
      if (!idm[u.id] || u.owner !== seat || u.at !== n || u.on || u.dead || isSeaU(u) || kw(u, "flying")) return;
      var t = G.units.filter(function (x) {
        return x.at === n && x.owner === seat && !x.on && !x.dead && kw(x, "transportation") && kw(x, "flying") && freeCap(x) > 0;
      })[0];
      if (t) u.on = t.id;
    });
    return r;
  };
})();
/* Shooting Star, Meteor Shower and Starlance: the damage plays when the strike lands, not before it */
(function () {
  function wrap(id, delays) {
    var f0 = FX[id];
    if (!f0) return;
    FX[id] = function (k, p) {
      var on0 = G.oa ? G.oa.n : 0,
        r = f0.apply(this, arguments);
      if (r || !G.oa || !G.oa.ev) return r;
      var seen = {},
        order = [];
      G.oa.ev.forEach(function (ev) {
        if (ev.n <= on0 || ev.dl !== undefined) return;
        var key = ev.at;
        if (seen[key] === undefined) seen[key] = order.push(key) - 1;
        ev.dl = delays(seen[key], ev, p);
      });
      return r;
    };
  }
  wrap("stars-shooting-star", function () {
    return 800;
  });
  wrap("stars-meteor-shower", function (i) {
    /* the first space is the target, the others are the splash around it */
    return i === 0 ? 800 : 350 + (i - 1) * 140 + 520;
  });
  wrap("stars-starlance", function () {
    return 950;
  });
})();
/* a dungeon is cleared (reward paid, guardians back, heroes out) the moment its last guardian falls, not at Conquest */
(function () {
  var st = settle;
  settle = function (b) {
    var was = !!(b && b.done),
      r = st.apply(this, arguments);
    try {
      if (b && !was && b.done && cells[b.at] && cells[b.at].dungeon && !sbFree()) dungeons(b.at);
    } catch (e) {}
    return r;
  };
})();
/* Reinforcements that have to wait a combat round stop next to the battle first and glide in when their round comes */
function stagingFor(u, b) {
  if (adj(u.at, b.at)) return u.at;
  var best = u.at,
    bd = 1e18;
  cells[b.at].nb.forEach(function (w) {
    var c = cells[w];
    if (!c || c.sea !== cells[u.at].sea || c.dungeon) return;
    if (
      G.units.some(function (x) {
        return x.at === w && !x.dead && !x.cd && foe(x.owner, u.owner);
      })
    )
      return;
    var d = Math.pow(c.p[0] - cells[u.at].p[0], 2) + Math.pow(c.p[1] - cells[u.at].p[1], 2);
    if (d < bd) {
      bd = d;
      best = w;
    }
  });
  return best;
}
function joinPending(b) {
  if (!b || !b.pend) return;
  var mvs = {};
  Object.keys(b.pend).forEach(function (id) {
    var p = b.pend[id],
      u = unitById(+id);
    if (!u || u.dead || u.cd) {
      delete b.pend[id];
      return;
    }
    if (b.round < p.round) return;
    delete b.pend[id];
    if (u.at !== b.at) {
      var src = u.at;
      if (!mvs[src]) {
        G.mvseq = (G.mvseq || 0) + 1;
        mvs[src] = { s: G.mvseq, r: [src, b.at], tp: 0, rf: 1 };
      }
      u.mv = mvs[src];
      u.at = b.at;
      carriedBy(u.id).forEach(function (c) {
        c.at = b.at;
        c.mv = mvs[src];
      });
    }
    u.wait = 0;
    u.moved = true;
  });
  b.sides = sidesOf(b);
}
(function () {
  var fr = fightRound0;
  fightRound0 = function (b) {
    try {
      joinPending(b);
    } catch (e) {}
    return fr.apply(this, arguments);
  };
})();
