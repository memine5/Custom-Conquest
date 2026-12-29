/* ===== Elite rework, stage 1 (Request DA): elites are bought for 50g + 1 artifact (one on the board per player).
   General, Raider, Archmage, Airship, Maelstrom and Hydra are available; all ten elites are available. ===== */
var ELBUY = { general: 1, raider: 1, archmage: 1, airship: 1, maelstrom: 1, hydra: 1, infiltrator: 1, lich: 1, chimera: 1, juggernaut: 1, citadel: 1 };
var MAELON = false;
function eliteBuyErr(d, k) {
  var ph = PH[G.ph];
  if (!G.elites) return "Elites are switched off for this game.";
  if (ph !== "Recruit" && ph !== "Setup") return "Buy elites in the Setup or Recruit phase.";
  if (hasElite(k)) return "You can only have one elite on the board.";
  if (G.art[k] < 1) return "Needs 1 artifact (earned in dungeons).";
  return "";
}
(function () {
  var db0 = doBuy;
  doBuy = function (id, k, z) {
    var d = def(id);
    if (!d || !d.elite) return db0.apply(this, arguments);
    if (!ELBUY[d.id]) return "That elite is not available yet.";
    var e = eliteBuyErr(d, k);
    if (e) return e;
    var r = db0.apply(this, arguments);
    if (!r) {
      G.art[k]--;
      G.annc = { t: allyId(), kind: "elite", a: k, b: 0, el: d.id, at: z };
    }
    return r;
  };
})();
/* The General: summons 5 Foot Soldiers at the start of every turn */
(function () {
  var es0 = expireSummons;
  expireSummons = function () {
    var r = es0.apply(this, arguments);
    try {
      G.units.slice().forEach(function (u) {
        if (u.dead || u.cd || !hasKw(def(u.def), "the general") || hasSt(u, "Silenced")) return;
        for (var i = 0; i < 5; i++) addUnit("foot", u.owner, u.at);
        log(F[u.owner].name + "’s General summons 5 Foot Soldiers at " + cells[u.at].name + ".");
        G.fx = G.fx || {};
        G.fx.rcq = (G.fx.rcq || []).concat([{ id: G.nid++, at: u.at, def: "foot", o: u.owner, ab: abNote("general", { at: u.at, o: u.owner, d: u.def }) }]).slice(-8);
      });
    } catch (e) {}
    return r;
  };
})();
/* The Raider: hidden units and traps within 2 spaces are shown to its owner and allies */
function raiderSees(s, at) {
  if (!G || !cells[at]) return false;
  /* asked for every unit on the map: the cheap question (a Raider at all) comes first, once per unit type */
  var is = {},
    near = null;
  return G.units.some(function (u) {
    var r = is[u.def];
    if (r === undefined) r = is[u.def] = hasKw(def(u.def), "the raider");
    if (!r || u.dead || u.cd || !(u.owner === s || allied(u.owner, s)) || !kw(u, "the raider")) return false;
    if (!near) {
      near = {};
      near[at] = 1;
      cells[at].nb.forEach(function (w) {
        near[w] = 1;
        cells[w].nb.forEach(function (x) {
          near[x] = 1;
        });
      });
    }
    return !!near[u.at];
  });
}
(function () {
  var st0 = shownTo;
  shownTo = function (x, s) {
    return st0(x, s) || (!!x && x.at !== undefined && raiderSees(s, x.at));
  };
})();
/* The Maelstrom: every enemy unit in range of its Storm surge is Silenced */
/* the spaces a Maelstrom's range is centred on: where it stands and where it stood this turn or last turn (m.lg, stamped in commit) */
function maelAnch(m) {
  var out = [m.at];
  (m.lg || []).forEach(function (x) {
    if (x.t >= G.turn - 1 && out.indexOf(x.at) < 0 && cells[x.at]) out.push(x.at);
  });
  return out;
}
function maelSilenced(u) {
  return G.units.some(function (m) {
    return (
      !m.dead &&
      !m.cd &&
      m.def === "maelstrom" &&
      m.owner !== u.owner &&
      !allied(m.owner, u.owner) &&
      cells[m.at] &&
      cells[u.at] &&
      maelAnch(m).some(function (a) {
        return a === u.at || (cells[a].nb.indexOf(u.at) >= 0 && !!cells[a].sea === !!cells[u.at].sea);
      })
    );
  });
}
(function () {
  var kw0 = kw;
  kw = function (u, k) {
    var h = kw0(u, k);
    if (h && MAELON && u && !SILKEEP[k] && u.def !== "maelstrom") {
      try {
        if (maelSilenced(u)) return false;
      } catch (e) {}
    }
    return h;
  };
  function upd() {
    MAELON = !!(G && G.units && G.units.some(function (u) { return u.def === "maelstrom" && !u.dead; }));
  }
  var cm0 = commit;
  commit = function () {
    upd();
    try {
      if (MAELON)
        G.units.forEach(function (m) {
          if (m.def !== "maelstrom" || m.dead) return;
          var lg = (m.lg = (m.lg || []).filter(function (x) {
              return x.t >= G.turn - 1;
            })),
            e = lg.filter(function (x) {
              return x.at === m.at;
            })[0];
          if (e) e.t = G.turn;
          else lg.push({ at: m.at, t: G.turn });
        });
    } catch (e) {}
    return cm0.apply(this, arguments);
  };
  var r0 = render;
  render = function () {
    upd();
    return r0.apply(this, arguments);
  };
})();
/* The Airship: units on board are dropped into any adjacent space without using their move; it moves again in the Conquest phase, away from the enemy */
function airPass(u) {
  if (!u || !u.on || u.dead) return false;
  var c = G.units.filter(function (x) {
    return x.id === u.on && !x.dead;
  })[0];
  return !!(c && kw(c, "the airship"));
}
function airBump(idm) {
  var b = [];
  if (!G || PH[G.ph] !== "Move") return b;
  G.units.forEach(function (u) {
    if (idm[u.id] && airPass(u)) {
      b.push({ u: u, left: u.left, at: u.at });
      if (u.left < 1) u.left = 1;
    }
  });
  return b;
}
function airAway(n, seat) {
  return !G.units.some(function (x) {
    return !x.dead && !x.cd && foe(x.owner, seat) && (x.at === n || cells[n].nb.indexOf(x.at) >= 0);
  });
}
function airSecond(idm) {
  return PH[G.ph] === "Conquest" && G.units.some(function (u) {
    return idm[u.id] && !u.dead && kw(u, "the airship");
  });
}
(function () {
  var cr0 = computeReach;
  computeReach = function (ids, seat) {
    var bump = airBump(ids),
      r;
    try {
      r = cr0.apply(this, arguments);
    } finally {
      bump.forEach(function (x) {
        x.u.left = x.left;
      });
    }
    if (r && airSecond(ids)) {
      var o = { dist: {}, par: {} };
      for (var w in r.dist) if (airAway(+w, seat)) o.dist[w] = r.dist[w];
      for (var w2 in r.par) o.par[w2] = r.par[w2];
      for (var w3 in r) if (w3 !== "dist" && w3 !== "par") o[w3] = r[w3];
      return o;
    }
    return r;
  };
  var dm0 = doMove;
  doMove = function (idm, n, seat, via) {
    if (G && airSecond(idm) && cells[n] && !airAway(n, seat))
      return "In the Conquest phase the Airship can only move to spaces with no enemy units in or next to them.";
    var bump = airBump(idm),
      err;
    try {
      err = dm0.apply(this, arguments);
    } finally {
      if (!err) abDrop(bump, seat);
      bump.forEach(function (x) {
        if (!err && cells[x.at] && cells[x.at].nb.indexOf(x.u.at) >= 0) x.u.left = x.left;
        else if (!err) x.u.left = Math.max(0, Math.min(x.left, x.u.left));
        else x.u.left = x.left;
      });
    }
    return err;
  };
  var np0 = nextPhase;
  nextPhase = function () {
    var r = np0.apply(this, arguments);
    try {
      if (G && PH[G.ph] === "Conquest")
        G.units.forEach(function (u) {
          if (u.dead || u.cd || !hasKw(def(u.def), "the airship") || hasSt(u, "Silenced") || inFight(u)) return;
          u.left = def(u.def).move;
          u.fl = G.turn;
          u.flp = G.ph;
        });
    } catch (e) {}
    return r;
  };
})();
window.RealmElite = {
  turnStart: function () {
    return expireSummons();
  }, buyErr: eliteBuyErr, raiderSees: raiderSees, silenced: maelSilenced, airPass: airPass, buy: ELBUY };

/* the Elites section of the Recruit card: under the Build row, only while you hold an artifact */
(function () {
  var rb = renderBuy;
  renderBuy = function () {
    var r = rb.apply(this, arguments);
    try {
      var o1 = document.getElementById("eliterow"),
        o2 = document.getElementById("eliterow-t");
      if (o1) o1.remove();
      if (o2) o2.remove();
      var k = acting,
        bx = document.getElementById("buy");
      if (!G || !bx || !G.elites || !(G.art && G.art[k] > 0)) return r;
      var can = PH[G.ph] === "Recruit" || PH[G.ph] === "Setup",
        row = mk("div", null, "pick"),
        ttl = mk("div", "★ Elites", "buildhd");
      row.id = "eliterow";
      ttl.id = "eliterow-t";
      var ELORD = ["general", "raider", "infiltrator", "lich", "chimera", "juggernaut", "archmage", "airship", "maelstrom", "hydra", "citadel"];
      roster()
        .filter(function (d) {
          return d.elite && ELBUY[d.id];
        })
        .sort(function (a, b) {
          return ELORD.indexOf(a.id) - ELORD.indexOf(b.id);
        })
        .forEach(function (d) {
          var b = mk(
              "button",
              (d.icon || "\u2694\ufe0f") + " " + d.name + " \u00b7 \u2764" + d.hp + " \u00b7 " + priceFor(d, k) + "g + \u2728",
            ),
            err = can ? eliteBuyErr(d, k) : "",
            off = !can || G.gold[k] < priceFor(d, k) || !!err;
          b.type = "button";
          b.setAttribute("aria-disabled", String(off));
          if (off) b.className = "dis";
          b.addEventListener("click", function () {
            hideTip();
            if (off) {
              bmsg = can ? err || F[k].name + " can\u2019t afford " + d.name + "." : "Buy elites in the Setup or Recruit phase.";
              render();
              return;
            }
            buy(d.id);
          });
          tipOn(b, uTipBuy(d));
          row.appendChild(b);
        });
      var anchor = document.getElementById("buildrow") || bx;
      anchor.parentNode.insertBefore(ttl, anchor.nextSibling);
      ttl.parentNode.insertBefore(row, ttl.nextSibling);
    } catch (e) {}
    return r;
  };
})();
