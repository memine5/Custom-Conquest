/* ===== Treasure option C: the third option of each Treasure card (Quick march, Shield wall, Lucky charm, Marine deck,
   Plunderer, Squall, Hoard keeper, Garrison, Land tax, Recycler, Reckless raid). Quick march, Iron plating, Gilded chest
   live in 210 (mvOf, tbOf, sellPay); Land tax also changes holdsR there. ===== */
function tcOn(k, key) {
  return !!G && !!G.tr && !!tHas(k, key);
}
/* Shield wall: Fighters that join a battle at once swap places with units of theirs already there; those retreat */
function tcSwapOut(b, o, u) {
  var dest = null;
  cells[b.at].nb.some(function (w) {
    var c = cells[w];
    if (c.dungeon) return false;
    if (G.units.some(function (x) { return x.at === w && !x.dead && !x.cd && foe(x.owner, o); })) return false;
    if (!(ownC(c, o) || c.owner === 0 || allied(c.owner, o))) return false;
    if (!(kw(u, "flying") || isSeaU(u) === c.sea)) return false;
    dest = w;
    return true;
  });
  if (dest === null) return false;
  G.mvseq = (G.mvseq || 0) + 1;
  var mv = { s: G.mvseq, r: [b.at, dest], tp: 0, rf: 1 };
  [u].concat(carriedBy(u.id)).forEach(function (x) {
    x.mv = mv;
    x.at = dest;
    x.moved = true;
  });
  return true;
}
(function () {
  var jf0 = joinFrom;
  joinFrom = function (b, o, list) {
    var before = [];
    try {
      before = G.units.filter(function (u) {
        return u.owner === o && u.at === b.at && !u.dead && !u.cd && !u.on && !u.dice;
      });
    } catch (e) {}
    var r = jf0.apply(this, arguments);
    try {
      var n = list.filter(function (e) {
        return !e.remote && !e.assist && e.u.at === b.at && tType(e.u) === "fighter" && tU(e.u, "fswap");
      }).length;
      if (n && before.length) {
        var ids = list.map(function (e) { return e.u.id; });
        var cand = before
          .filter(function (u) {
            return ids.indexOf(u.id) < 0 && !isCastle(u) && chMove(u) > 0;
          })
          .sort(function (a, c) { return a.hp - c.hp; });
        var out = 0;
        for (var i = 0; i < cand.length && out < n; i++) if (tcSwapOut(b, o, cand[i])) out++;
        if (out) b.log.push(F[o].name + "’s Fighters swap places with " + out + (out === 1 ? " unit" : " units") + ", which retreat.");
      }
    } catch (e) {}
    return r;
  };
})();
/* Lucky charm: once per battle a Wizard rerolls one missed die */
(function () {
  var rs0 = rollSet;
  rollSet = function (b, us) {
    var out = rs0.apply(this, arguments);
    try {
      if (b && !b.ss && G.tr) {
        out.forEach(function (x) {
          if (x.hit || d6v(x.fc, x.r, x.v) >= RULES.hit || !x.u || tType(x.u) !== "wizard" || !x.fc || !tU(x.u, "wizre")) return;
          b.wzr = b.wzr || {};
          if (b.wzr[x.o]) return;
          b.wzr[x.o] = 1;
          var bonus = x.v - x.r;
          x.r = rw(x.u, x.fc);
          x.v = x.r + bonus;
          x.hit = x.v >= RULES.hit;
          if (b.log) b.log.push(F[x.o].name + "’s Wizard rerolls a missed die: " + x.r + (x.hit ? " (hit)." : " (miss)."));
        });
      }
    } catch (e) {}
    return out;
  };
})();
/* Marine deck: units carried by a Warship fight in battles at sea */
(function () {
  var p0 = pres;
  pres = function (b) {
    var out = p0.apply(this, arguments);
    try {
      if (G && G.tr && cells[b.at] && cells[b.at].sea) {
        G.units.forEach(function (u) {
          if (!u.on || u.dead || u.cd || u.at !== b.at || out.indexOf(u) >= 0 || hasSt(u, "Bribed")) return;
          var s = unitById(u.on);
          if (s && !s.dead && s.owner === u.owner && tType(s) === "warship" && tU(s, "shipcg")) out.push(u);
        });
      }
    } catch (e) {}
    return out;
  };
})();
/* Plunderer: a Monster that runs amok steals 1g from each enemy player on the space it runs into */
(function () {
  var ra0 = runAmok;
  runAmok = function () {
    var was = {};
    try {
      G.units.forEach(function (u) {
        if (u.amok && !u.dead) was[u.id] = u.at;
      });
    } catch (e) {}
    var r = ra0.apply(this, arguments);
    try {
      var done = {};
      G.units.forEach(function (u) {
        if (was[u.id] === undefined || u.dead || u.at === was[u.id] || !tU(u, "monloot")) return;
        var seen = {};
        G.units.forEach(function (x) {
          if (x.at !== u.at || x.dead || neut(x) || !foe(x.owner, u.owner) || seen[x.owner]) return;
          seen[x.owner] = 1;
          var key = u.owner + "|" + x.owner + "|" + u.at;
          if (done[key] || (!noSeat(x.owner) && G.gold[x.owner] < 1)) return;
          done[key] = 1;
          if (!noSeat(x.owner)) G.gold[x.owner]--;
          G.gold[u.owner]++;
          log(F[u.owner].name + "’s Monster steals 1g from " + F[x.owner].name + ".");
        });
      });
    } catch (e) {}
    return r;
  };
})();
/* Squall: Storm surge also deals 2 hits to the enemy Warships it reaches */
(function () {
  var ss0 = stormSurge;
  stormSurge = function (n, mo, moved, from) {
    var by = {};
    try {
      if (G.tr) {
        var ships = G.units
          .filter(function (u) {
            return u.at === n && u.owner === mo && !u.dead && u.def === "warship";
          })
          .map(function (u) {
            return u.id;
          });
        if (ships.length)
          G.units.forEach(function (e) {
            if (
              e.owner === mo || neut(e) || allied(e.owner, mo) || e.dead || tType(e) !== "storm" ||
              !tU(e, "stship") || !kw(e, "storm surge") || cells[e.at].nb.indexOf(n) < 0 || cells[e.at].sea !== cells[n].sea
            )
              return;
            by[e.owner] = (by[e.owner] || 0) + 1;
          });
        var r0 = ss0.apply(this, arguments);
        Object.keys(by).forEach(function (o) {
          var alive = G.units.filter(function (u) {
            return ships.indexOf(u.id) >= 0 && !u.dead;
          });
          if (alive.length) {
            log(F[o].name + "’s Squall hits " + F[mo].name + "’s Warships.");
            var on0 = qkMark();
            trapHit({ o: +o, t: "squall" }, n, mo, 2 * by[o], 0, false, alive.map(function (u) { return u.id; }));
            qkMark(on0, n, "surge");
          }
        });
        return r0;
      }
    } catch (e) {}
    return ss0.apply(this, arguments);
  };
})();
/* Hoard keeper and Land tax change income */
(function () {
  var ib0 = incomeBase;
  incomeBase = function (k) {
    var v = ib0.apply(this, arguments);
    try {
      if (tcOn(k, "regsp"))
        v += cells.filter(function (c) {
          return ownC(c, k);
        }).length;
      if (tcOn(k, "dgold"))
        v += Math.min(
          20,
          5 *
            G.units.filter(function (u) {
              return (
                u.owner === k && tType(u) === "dragon" && !u.dead && !u.cd && !u.moved && tU(u, "dgold") &&
                G.units.some(function (c) {
                  return c.at === u.at && c.owner === k && !c.dead && !c.cd && (c.def === "castle" || c.def === "citadel");
                })
              );
            }).length
        );
    } catch (e) {}
    return v;
  };
})();
/* Garrison: 5 Foot Soldiers at each castle at the start of each turn */
(function () {
  var es0 = expireSummons;
  expireSummons = function () {
    var r = es0.apply(this, arguments);
    try {
      if (G.tr)
        G.units.slice().forEach(function (u) {
          if (u.dead || u.cd || noSeat(u.owner) || !isCastle(u) || !tcOn(u.owner, "cslev")) return;
          for (var i = 0; i < 5; i++) addUnit("foot", u.owner, u.at);
          log(F[u.owner].name + "’s Garrison adds 5 Foot Soldiers at " + cells[u.at].name + ".");
        });
    } catch (e) {}
    return r;
  };
})();
/* Recycler: once a turn, discarding an Event card draws one */
(function () {
  var dd0 = doDiscard;
  doDiscard = function (k) {
    var r = dd0.apply(this, arguments);
    try {
      if (!r && tcOn(k, "discdr")) {
        var f = ensureFx();
        f.rec = f.rec || {};
        if (f.rec[k] !== G.turn) {
          f.rec[k] = G.turn;
          if (drawFor(k, 1)) log(F[k].name + "’s Recycler draws an Event card.");
        }
      }
    } catch (e) {}
    return r;
  };
})();
/* Reckless raid: heroes have Rampage in the first combat round of attacking a dungeon */
(function () {
  var k0 = kw;
  kw = function (u, k) {
    var h = k0.apply(this, arguments);
    if (h || k !== "rampage" || !CTX || !G.tr || noSeat(u.owner)) return h;
    try {
      if (CTX.round === 0 && CTX.att && CTX.att[u.owner] && cells[CTX.at] && cells[CTX.at].dungeon && tHas(u.owner, "dramp") && k0(u, "hero"))
        return true;
    } catch (e) {}
    return h;
  };
})();
window.RealmTreasureC = {
  swapOut: tcSwapOut,
  isCastle: function (u) { return isCastle(u); },
  pres: function (b) { return pres(b); },
  rollSet: function (b, us) { return rollSet(b, us); },
  join: function (b, o, l) { return joinFrom(b, o, l); },
  amok: function () { return runAmok(); },
  surge: function (n, mo) { return stormSurge(n, mo, true); },
  summons: function () { return expireSummons(); },
  discard: function (k, i) { return doDiscard(k, i); },
  income: function (k) { return income(k); },
  kw: function (u, k) { return kw(u, k); },
  sellPay: function (k, e) { return sellPay(k, e); },
};
