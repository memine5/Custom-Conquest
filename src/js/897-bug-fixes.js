/* ===== Bug fixes layered on top of the main game (see docs/KNOWN-ISSUES.md) ===== */
/* remember who killed the last guardian of a dungeon, so a dungeon where every hero also died is still cleared */
(function () {
  var dh = dealHit;
  dealHit = function (x, t) {
    var wasD = !!(t && (t.dead || t.cd)),
      r = dh.apply(this, arguments);
    try {
      if (t && t.owner === 9 && !wasD && t.dead && cells[t.at] && cells[t.at].dungeon && x && x.o >= 1 && x.o <= 4) {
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
