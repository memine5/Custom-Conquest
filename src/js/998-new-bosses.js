/* ===== Request GF: bosses for Nebula, Beast, Chord and Eclipse, and the new Trophy cards =====
   The tables (BOSSPOOL, BOSSKWS/BOSSKW/BOSSPW, BOSSWB, BAIDESC) hold the text. This module holds the behaviour:
   Star weaving (real Nebula stars in G.fx.nb[9], G.bs.sto = {space: lair index}), Pack call (guardians with u.pk = lair index), Crescendo, Dusk and dawn,
   Supernova, Savage charge, Resonance, Long night, the AI, and the Trophy cards Astral Tome, Orrery, Alpha's Mantle,
   Encore Baton and Crown of Dusk. Night = an even turn, Day = an odd turn. */
function gfNight() {
  return !!G && G.turn % 2 === 0;
}
var GFSTARS = ["red", "white", "brown", "neutron", "hole"];
/* the boss's stars are real Nebula stars owned by seat 9 (G.fx.nb[9]); G.bs.sto = {space: lair index} says which boss placed each */
function gfStars() {
  var s = nbSt(9);
  s.on = 1;
  G.bs.sto = G.bs.sto || {};
  return s.st;
}
function gfPlaceStar(L, n) {
  var kind = GFSTARS[Math.floor(Math.random() * GFSTARS.length)];
  gfStars()[n] = kind;
  G.bs.sto[n] = G.bs.lairs.indexOf(L);
  nbTouch();
  log("✨ " + L.nm + " places a " + NBNAME[kind] + " star at " + cells[n].name + ".");
}
function gfPack(L) {
  var i = G.bs.lairs.indexOf(L);
  return G.units.filter(function (x) {
    return x.pk === i && !x.dead && !x.cd;
  });
}
function gfGuardian(owner, at, extra) {
  var dc = rndDice(),
    g = { id: G.nid++, def: "guardian", owner: owner, at: at, hp: dc.length, left: 0, dice: dc, full: dc.slice() };
  if (Math.random() < GKCH) g.gk = GKW[Math.floor(Math.random() * GKW.length)];
  if (isSeat(owner)) g.ag = 1;
  if (extra) for (var x in extra) g[x] = extra[x];
  G.units.push(g);
  return g;
}
/* ---- new turn: Star weaving, Pack call, Dusk and dawn, stars and the pack go with the boss ---- */
(function () {
  var nt = bossNewTurn;
  bossNewTurn = function () {
    nt.apply(this, arguments);
    try {
      var T = G.turn;
      bossLiving("star weaving").forEach(function (e) {
        var L = e[0],
          st = gfStars(),
          li = G.bs.lairs.indexOf(L),
          free = L.cells.filter(function (n) {
            return !cells[n].sea && !st[n];
          }),
          /* next to a star of this lair, so the stars grow into a constellation */
          nextTo = free.filter(function (n) {
            return cells[n].nb.some(function (w) {
              return st[w] && G.bs.sto[w] === li;
            });
          });
        if (nextTo.length) free = nextTo;
        if (free.length) {
          var sn = free[Math.floor(Math.random() * free.length)];
          gfPlaceStar(L, sn);
          abNote("weaving", {
            at: e[1].at,
            o: e[1].owner,
            d: e[1].def,
            to: Object.keys(G.bs.sto)
              .map(Number)
              .filter(function (n) {
                return n !== sn && G.bs.sto[n] === li;
              })
              .sort(function (a, b) {
                return Math.hypot(cells[a].p[0] - cells[sn].p[0], cells[a].p[1] - cells[sn].p[1]) - Math.hypot(cells[b].p[0] - cells[sn].p[0], cells[b].p[1] - cells[sn].p[1]);
              })
              .slice(0, 2)
              .concat([sn]),
          });
        }
      });
      bossLiving("pack call").forEach(function (e) {
        var L = e[0],
          u = e[1],
          i = G.bs.lairs.indexOf(L);
        if (gfPack(L).length > 24) return;
        for (var g = 0, gt = []; g < 2; g++) {
          var at = L.cells.filter(function (n) {
            return !cells[n].sea;
          });
          gt.push(gfGuardian(bossSide(u), g ? u.at : at[Math.floor(Math.random() * at.length)] || u.at, { pk: i }).at);
        }
        abNote("packcall", { at: u.at, o: u.owner, d: u.def, to: gt });
        log("🐺 " + L.nm + " calls two guardians to its lair.");
      });
      bossLiving("dusk and dawn").forEach(function (e) {
        var u = e[1];
        if (!gfNight() && u.hp < u.mhp) {
          u.hp = Math.min(u.mhp, u.hp + Math.ceil(u.mhp * 0.2));
          log("🌘 " + e[0].nm + " heals in the daylight.");
          abNote("dusk", { at: u.at, o: u.owner, d: u.def });
        }
      });
    } catch (e) {}
  };
  var cu = bossCleanUp;
  bossCleanUp = function () {
    cu.apply(this, arguments);
    try {
      G.bs.lairs.forEach(function (L, i) {
        if (bossUnit(L)) return;
        G.units.forEach(function (u) {
          if (u.pk === i && !u.dead) u.dead = true;
        });
        var st = gfStars();
        Object.keys(G.bs.sto).forEach(function (n) {
          if (G.bs.sto[n] !== i) return;
          delete st[n];
          delete G.bs.sto[n];
          nbTouch();
        });
      });
    } catch (e) {}
  };
})();
/* ---- battles: the pack joins, Crescendo, Dusk and dawn, Savage charge ---- */
(function () {
  function pack(b) {
    if (!G || !G.bs || !b || b.pkd) return;
    var u = bossAliveAt(b.at, "pack call");
    if (!u) return;
    b.pkd = 1;
    var L = G.bs.lairs[u.lair],
      n = 0;
    gfPack(L).forEach(function (x) {
      if (x.at === b.at) return;
      var from = x.at;
      x.at = b.at;
      x.moved = true;
      x.mv = { s: (G.mvseq = (G.mvseq || 0) + 1), r: [b.at, from], tp: 1 };
      n++;
    });
    if (n) log("🐺 " + n + " guardian" + (n === 1 ? "" : "s") + " rush to defend " + L.nm + " at " + cells[b.at].name + ".");
  }
  var f0 = fightRound0;
  fightRound0 = function (b) {
    try {
      pack(b);
    } catch (e) {}
    return f0.apply(this, arguments);
  };
  var f1 = fightRound;
  fightRound = function (b) {
    try {
      pack(b);
    } catch (e) {}
    var r = f1.apply(this, arguments);
    try {
      /* Crescendo: one more die for each combat round fought */
      G.units.forEach(function (u) {
        if (u.at === b.at && !u.dead && isBoss(u) && bkw(u, "crescendo")) u.cres = (u.cres || 0) + 1;
      });
    } catch (e) {}
    return r;
  };
  var rs = rollSet;
  rollSet = function (b, us) {
    try {
      us.forEach(function (u) {
        if (!u.bd || !isBoss(u)) return;
        if (bkw(u, "crescendo")) u.sv = (u.sv || 0) + (u.cres || 0);
        if (u.cres && bkw(u, "crescendo")) abB("crescendo", u);
        if (bkw(u, "dusk and dawn") && gfNight()) abB("dusk", u);
        if (bkw(u, "dusk and dawn") && gfNight()) u.sv = (u.sv || 0) + 2;
        if (bwk(u, "savage charge") && b.round === 0) u.sv = (u.sv || 0) + 2;
      });
    } catch (e) {}
    return rs.apply(this, arguments);
  };
  var st = settle;
  settle = function (b) {
    try {
      G.units.forEach(function (u) {
        if (u.at === b.at && u.cres) u.cres = 0;
      });
    } catch (e) {}
    return st.apply(this, arguments);
  };
  /* Resonance: one die tier lower for every combat round fought (back to normal when the battle ends) */
  var mt = madTier;
  madTier = function (b, u, f) {
    var r = mt.apply(this, arguments);
    try {
      if (u && b && b.round > 0 && G.bs && !priClean(u) && wbUnit("resonance") && bossFoe(bossSide(wbUnit("resonance")), u.owner)) {
        abB("resonance", wbUnit("resonance"), u);
        var i = MADTIERS.indexOf(r);
        if (i >= 0) return MADTIERS[Math.min(MADTIERS.length - 1, i + b.round)];
      }
    } catch (e) {}
    return r;
  };
  /* Long night: First strike at Night, and the enemies in its lair are Silenced */
  var kw0 = kw;
  kw = function (u, k) {
    var r = kw0.apply(this, arguments);
    if (r || k !== "first strike" || !u || !G || !G.bs) return r;
    try {
      if (gfNight() && isBoss(u) && bwk(u, "long night")) return true;
      if (gfNight() && !noSeat(u.owner) && trophyHas(u.owner, "eclipse")) return true;
    } catch (e) {}
    return r;
  };
  var hs = hasSt;
  hasSt = function (u, n) {
    var r = hs.apply(this, arguments);
    if (r || n !== "Silenced" || !G || !G.bs || !u || u.dead) return r;
    try {
      var b = gfNight() && wbUnit("long night");
      return !!b && bossFoe(bossSide(b), u.owner) && G.bs.lairs[b.lair].cells.indexOf(u.at) >= 0;
    } catch (e) {
      return r;
    }
  };
  var kw1 = kw;
  kw = function (u, k) {
    var r = kw1.apply(this, arguments);
    if (r || k !== "tough" || !u || !G || !G.bs || noSeat(u.owner)) return r;
    try {
      return !gfNight() && trophyHas(u.owner, "eclipse");
    } catch (e) {}
    return r;
  };
  /* Supernova: the first time the Worldbound Void Weaver is under half HP, everything next to it is hit */
  var dh = dealHit;
  dealHit = function (x, t) {
    var r = dh.apply(this, arguments);
    try {
      if (t && !t.dead && t.hp > 0 && isBoss(t) && !t.sn && bwk(t, "supernova") && t.hp < t.mhp / 2) {
        t.sn = 1;
        log("🌌 " + BOSSPOOL[BOSSDEFS[t.def].bi].name + " goes supernova.");
        [t.at].concat(cells[t.at].nb).forEach(function (n) {
          var by = {};
          G.units.forEach(function (w) {
            if (w.at === n && !w.dead && !w.cd && bossFoe(bossSide(t), w.owner)) by[w.owner] = (by[w.owner] || 0) + 1;
          });
          Object.keys(by).forEach(function (o) {
            abOoc(n === t.at && { a: "supernova", w: 1, o: t.owner, d: t.def }, function () {
              trapHit({ o: bossSide(t), t: "s-star" }, n, +o, by[o]);
            });
          });
        });
      }
    } catch (e) {}
    return r;
  };
})();
/* ---- the AI ---- */
(function () {
  function near(c, gs) {
    return baiPick(gs, c, "near");
  }
  BAI.stars = {
    lair: function (L, u, c) {
      var st = gfStars(),
        spots = L.cells.filter(function (n) {
          return st[n] && n !== u.at;
        });
      if (!spots.length) return { goal: u.at };
      spots.sort(function (a, b) {
        return (c.dist[a] === undefined ? 99 : c.dist[a]) - (c.dist[b] === undefined ? 99 : c.dist[b]) || a - b;
      });
      /* walk from star to star: the nearest one it is not standing on, in turn */
      return { goal: spots[(u.wv = ((u.wv || 0) + 1) % spots.length)] };
    },
    chase: function () {
      return null;
    },
  };
  BAI.beast = {
    lair: function (L, u, c) {
      var t = baiPick(baiGroups(c.inb), c, "weak");
      return t ? { goal: t.at } : { goal: u.at };
    },
    chase: function () {
      return null;
    },
  };
  BAI.chord = {
    lair: function (L, u, c) {
      var t = near(c, baiGroups(c.inb));
      if (t) return { goal: t.at };
      var e = baiEdge(L).filter(function (n) {
        return !cells[n].sea || L.sea;
      });
      return { goal: e.indexOf(u.at) >= 0 || !e.length ? u.at : e[0] };
    },
    chase: function (L, u, q, goal) {
      /* dancing: it sidesteps every space that holds enemy units on the way to its target */
      var foeAt = {};
      baiGroups().forEach(function (g) {
        foeAt[g.at] = 1;
      });
      return {
        go: true,
        ok: function (n) {
          return !foeAt[n] || n === goal;
        },
      };
    },
  };
  BAI.eclipse = {
    lair: function (L, u, c) {
      if (!gfNight()) return { goal: u.at };
      var t = near(c, baiGroups(c.inb));
      return t ? { goal: t.at } : { goal: u.at };
    },
    chase: function () {
      return gfNight() ? null : { stay: true };
    },
  };
  /* the Void Weaver leaves a trail of stars behind it while it chases */
  var bm = bbMove;
  bbMove = function (L, u) {
    var from = u.at,
      r = bm.apply(this, arguments);
    try {
      if (u.ch && bkw(u, "star weaving") && u.at !== from && u.mv && u.mv.r) {
        var st = gfStars();
        u.mv.r.slice(0, -1).forEach(function (n) {
          if (!cells[n].sea && !st[n]) gfPlaceStar(L, n);
        });
      }
    } catch (e) {}
    return r;
  };
})();
/* ---- Trophy cards that give bonus cards: Astral Tome (Arcana), Orrery (Nebula) ---- */
(function () {
  var dp = drawPhase;
  drawPhase = function () {
    var r = dp.apply(this, arguments);
    try {
      if (G && G.bs)
        seatKs().forEach(function (k) {
          if (isOff(k)) return;
          var C = ensureCards();
          C.th = C.th || seatArr(newList);
          if (trophyHas(k, "arcana")) {
            var have = C.th[k].filter(function (x) {
              return x === arId("Meteor Shower") || x === arId("Disintegrate");
            }).length;
            if (have < 2) {
              var id = Math.random() < 0.5 ? arId("Meteor Shower") : arId("Disintegrate");
              C.th[k].push(id);
              log("🏆 Astral Tome: " + F[k].name + " gains " + cardById(id).name + " (free, and it doesn’t count towards your hand size).");
            }
          }
          if (trophyHas(k, "stars")) {
            C.th[k].push(nbId("Star Chart"));
            log("🏆 Orrery: " + F[k].name + " gains a Star Chart card (it doesn’t count towards your hand size).");
          }
          if (trophyHas(k, "beast")) {
            var cap = cells.findIndex(function (c) {
              return c.cap === k;
            });
            if (cap >= 0) {
              bsSpawn(k, cap);
              bsSpawn(k, cap);
              log("🏆 Alpha’s Mantle: " + F[k].name + " gains 2 allied guardians at their capital.");
            }
          }
        });
    } catch (e) {}
    return r;
  };
  /* Encore Baton: draw a card whenever you play a card */
  var pf = doPlayFx;
  doPlayFx = function (k, i, p, src) {
    var r = pf.apply(this, arguments);
    try {
      if (r === "" && G && G.bs && trophyHas(k, "chord")) {
        drawFor(k, 1);
        log("🏆 Encore Baton: " + F[k].name + " draws a card.");
      }
    } catch (e) {}
    return r;
  };
})();
window.RealmNewBosses = {
  night: gfNight,
  clean: function () { return bossCleanUp(); },
  stars: gfStars,
  pack: gfPack,
  mt: function (b, u, f) { return madTier(b, u, f); },
  kw: function (u, k) { return kw(u, k); },
  roll: function (b, us) { return rollSet(b, us); },
  hit: function (x, t, r, a) { return dealHit(x, t, r, a); },
  draw: function () { return drawPhase(); },
  play: function (k, i, p, src) { return doPlayFx(k, i, p, src); },
  fight0: function (b) { return fightRound0(b); },
  ai: BAI,
};
