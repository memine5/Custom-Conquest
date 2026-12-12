/* ===== Worldbound keywords (Request DZ): the Big Boss gains one on top of its unique keyword =====
   BOSSWB[deck] = [name, key, rules text]. All thirteen. */
var BOSSWB = {
  fate: ["Preordained", "preordained", "Its dice always roll their highest face."],
  blood: ["Bloodfeast", "bloodfeast", "Gains 2 max HP for each unit it destroys, up to 25% over its max HP."],
  greed: ["Tithe", "tithe", "Each enemy kingdom loses 1g income for every unit it has in its lair, up to 10g each."],
  undead: ["Withering", "withering", "All enemy units in its lair are Silenced."],
  spark: ["Inferno", "inferno", "Its whole lair stays ignited."],
  stars: ["Falling sky", "falling sky", "Casts Shooting Star on three random spaces in its lair at the start of the Combat phase."],
  stone: ["Immovable", "immovable", "Its shield heals 5 HP every turn until destroyed, and walls stand along the borders of its lair."],
  sleet: ["Corrupting Madness", "corrupting madness", "A unit it destroys joins it, also during combat, until it is beaten."],
  smoke: ["Phantom", "phantom", "Rolls double dice on the first round of combat, and its hits deal 2 damage."],
  nature: ["Wild growth", "wild growth", "Hides 2 traps from any deck in its lair every turn. Its Ambush traps release 3 dungeon guardians."],
  forge: ["Reforge", "reforge", "Gains one random Chimera keyword for each unit it destroys."],
  illusion: ["Perfect reflection", "perfect reflection", "Copies the two strongest enemy units in a battle in its space, and the copies fight with their dice."],
  momentum: ["Stampede", "stampede", "Gains +1 die for each space it moved before attacking. The extra dice are lost after it attacks."],
};
function wbBig(u) {
  return !!u && !u.dead && isBoss(u) && u.lair !== undefined && !!G && !!G.bs && !!G.bs.lairs[u.lair] && !!G.bs.lairs[u.lair].big;
}
/* does this unit have the given Worldbound keyword (only the Big Boss can) */
function bwk(u, k) {
  if (!wbBig(u)) return false;
  var w = BOSSWB[BOSSPOOL[BOSSDEFS[u.def].bi].dk];
  return !!w && w[1] === k && !(u.st && u.st.Silenced);
}
function wbUnit(k) {
  var L = typeof bbLair === "function" ? bbLair() : null,
    u = L && bossUnit(L);
  return u && bwk(u, k) ? u : null;
}
function wbInferno(L) {
  var f = ensureFx();
  f.ign = f.ign || [];
  L.cells.forEach(function (n) {
    if (cells[n].sea) return;
    var ex = f.ign.filter(function (x) {
      return x.at === n && x.o === 9 && G.turn <= x.u;
    })[0];
    if (ex) ex.u = Math.max(ex.u, G.turn + 1);
    else f.ign.push({ at: n, o: 9, u: G.turn + 1 });
  });
}
(function () {
  /* Preordained */
  var rw0 = rw;
  rw = function (u, f) {
    if (G && G.bs && u && u.owner === 9 && bwk(u, "preordained")) return f;
    return rw0.apply(this, arguments);
  };
  /* Bloodfeast */
  var dh = dealHit;
  dealHit = function (x, t) {
    var wasD = !!(t && (t.dead || t.cd)),
      r = dh.apply(this, arguments);
    try {
      var u = x && x.u;
      if (G && G.bs && !wasD && t && (t.dead || t.cd) && !t.dice && bwk(u, "bloodfeast")) {
        var cap = Math.floor(bossMhp(BOSSPOOL[BOSSDEFS[u.def].bi], G.turn) * 0.25),
          add = Math.min(2, cap - (u.bfx || 0));
        if (add > 0) {
          u.bfx = (u.bfx || 0) + add;
          u.mhp += add;
          u.hp += add;
          log("🩸 Bloodfeast: " + BOSSPOOL[BOSSDEFS[u.def].bi].name + " grows by " + add + " max HP.");
        }
      }
    } catch (e) {}
    return r;
  };
  /* Tithe */
  var inc0 = income;
  income = function (k) {
    var v = inc0.apply(this, arguments);
    try {
      var u = G && G.bs && isSeat(k) ? wbUnit("tithe") : null;
      if (u) {
        var L = G.bs.lairs[u.lair],
          n = G.units.filter(function (x) {
            return x.owner === k && !x.dead && !x.cd && L.cells.indexOf(x.at) >= 0;
          }).length;
        v = Math.max(0, v - Math.min(10, n));
      }
    } catch (e) {}
    return v;
  };
  /* Withering */
  var hs = hasSt;
  hasSt = function (u, n) {
    var r = hs.apply(this, arguments);
    if (r || n !== "Silenced" || !G || !G.bs || !u || u.owner === 9 || u.dead) return r;
    try {
      var b = wbUnit("withering");
      return !!b && G.bs.lairs[b.lair].cells.indexOf(u.at) >= 0;
    } catch (e) {
      return r;
    }
  };
  /* Inferno: the lair is re-lit every turn and when the boss appears */
  var nt = bossNewTurn;
  bossNewTurn = function () {
    var r = nt.apply(this, arguments);
    try {
      var b = wbUnit("inferno");
      if (b) wbInferno(G.bs.lairs[b.lair]);
    } catch (e) {}
    return r;
  };
  var sp = bossSpawn;
  bossSpawn = function (L) {
    var u = sp.apply(this, arguments);
    try {
      if (bwk(u, "inferno")) wbInferno(L);
    } catch (e) {}
    return u;
  };
  /* Falling sky: three Shooting Stars on top of Starfall */
  var sf = bossStarfall;
  bossStarfall = function () {
    sf.apply(this, arguments);
    try {
      var u = wbUnit("falling sky");
      if (!u) return;
      var cs = G.bs.lairs[u.lair].cells.slice(),
        pick = [];
      while (pick.length < 3 && cs.length) pick.push(cs.splice(Math.floor(Math.random() * cs.length), 1)[0]);
      pick.forEach(function (n) {
        var os = [];
        G.units.forEach(function (x) {
          if (x.at === n && !x.dead && !x.cd && isSeat(x.owner) && os.indexOf(x.owner) < 0) os.push(x.owner);
        });
        if (!os.length) return;
        var h = 1 + Math.floor(Math.random() * 4);
        log("🌠 Falling sky: a star strikes " + cells[n].name + " with " + h + " hit" + (h === 1 ? "" : "s") + " of 2 damage.");
        os.forEach(function (o) {
          trapHit({ o: 9, t: "s-star" }, n, o, h, 2);
        });
      });
    } catch (e) {}
  };
  /* Stampede: every space it moves adds a die for its next attack */
  var mo = bossMoveOne;
  bossMoveOne = function (L) {
    var u = L && bossUnit(L),
      from = u ? u.at : -1;
    var r = mo.apply(this, arguments);
    try {
      if (u && bwk(u, "stampede") && u.at !== from) {
        var d = bossHops(from, null, true)[u.at];
        if (d) u.sv = (u.sv || 0) + d;
      }
    } catch (e) {}
    return r;
  };
  /* hover text of the Big Boss */
  var td = bossTipDef;
  bossTipDef = function (u, d) {
    var o = td.apply(this, arguments);
    try {
      if (o && wbBig(u)) {
        var w = BOSSWB[BOSSPOOL[BOSSDEFS[u.def].bi].dk];
        if (w) o.kw = (o.kw || []).concat([{ n: "Worldbound: " + w[0], d: w[2] }]);
      }
    } catch (e) {}
    return o;
  };
})();

/* ===== Request EA: the other six ===== */
var WBTRAPS = ["sinkhole", "brambles", "ambush", "gas", "rot", "ember", "snare", "iceberg", "hunted"];
function wbBoss(b) {
  return G.units.filter(function (u) {
    return u.at === b.at && !u.dead && wbBig(u);
  });
}
(function () {
  /* Immovable: walls along the lair borders, placed when the boss appears; its shield heals 5 each turn */
  function wbWalls(L, u) {
    var f = ensureFx();
    f.iwall = f.iwall || [];
    L.cells.forEach(function (n) {
      var ns = cells[n].nb.filter(function (w) {
        return L.cells.indexOf(w) < 0 && !cells[w].dungeon;
      });
      if (ns.length) f.iwall.push({ id: G.nid++, a: n, ns: ns, hp: 10, o: 9, bw: u.lair });
    });
  }
  var sp = bossSpawn;
  bossSpawn = function (L) {
    var u = sp.apply(this, arguments);
    try {
      if (bwk(u, "immovable")) wbWalls(L, u);
    } catch (e) {}
    return u;
  };
  var nt = bossNewTurn;
  bossNewTurn = function () {
    var r = nt.apply(this, arguments);
    try {
      var u = wbUnit("immovable");
      if (u && u.sh > 0 && u.shm) u.sh = Math.min(u.shm, u.sh + 5);
      /* Wild growth: two hidden traps a turn */
      var w = wbUnit("wild growth");
      if (w) {
        var L = G.bs.lairs[w.lair];
        for (var i = 0; i < 2; i++) {
          var free = L.cells.filter(function (n) {
            return (
              !cells[n].sea &&
              !(G.traps || []).some(function (t) {
                return t.at === n && t.o === 9;
              }) &&
              !G.units.some(function (x) {
                return x.at === n && !x.dead && !x.cd && x.owner !== 9;
              })
            );
          });
          if (!free.length) break;
          G.traps = G.traps || [];
          var t = { id: G.nid++, t: WBTRAPS[Math.floor(Math.random() * WBTRAPS.length)], o: 9, at: free[Math.floor(Math.random() * free.length)], hid: true, ww: 1 };
          if (t.t === "ambush") t.gn = 3;
          G.traps.push(t);
        }
      }
      /* leftover copies of Perfect reflection */
      G.units.forEach(function (x) {
        if (x.pr && !x.dead) x.dead = true;
      });
    } catch (e) {}
    return r;
  };
  /* Corrupting Madness + Reforge: on a kill */
  var dh = dealHit;
  dealHit = function (x, t, res, amt) {
    var wasD = !!(t && (t.dead || t.cd)),
      r = dh.apply(this, arguments);
    try {
      var a = x && x.u;
      if (G && G.bs && !wasD && t && t.dead && !t.dice && a && wbBig(a)) {
        if (bwk(a, "reforge")) {
          var have = a.rf || [],
            pool = chKws().filter(function (k) {
              return have.indexOf(k.n) < 0 && !kw(a, k.n);
            });
          if (pool.length) {
            var k = pool[Math.floor(Math.random() * pool.length)];
            a.rf = have.concat([k.n]);
            log("\u2699 Reforge: " + BOSSPOOL[BOSSDEFS[a.def].bi].name + " gains " + k.t + ".");
          }
        }
        if (bwk(a, "corrupting madness") && isSeat(t.owner) && !t.ph && !t.pr && !isBoss(t) && !isCastle(t) && def(t.def) && def(t.def).role !== "castle") {
          t.dead = false;
          t.hp = Math.max(1, t.mhp || def(t.def).hp);
          t.cmo = t.owner;
          t.cml = a.lair;
          t.owner = 9;
          t.left = 0;
          t.moved = true;
          log("\u2620 Corrupting Madness: a " + def(t.def).name + " joins " + BOSSPOOL[BOSSDEFS[a.def].bi].name + ".");
          try {
            saSides();
          } catch (e) {}
        }
      }
    } catch (e) {}
    return r;
  };
  var kw0 = kw;
  kw = function (u, k) {
    if (u && u.rf && u.rf.indexOf(k) >= 0 && !u.dead && !hasSt(u, "Silenced")) return true;
    return kw0.apply(this, arguments);
  };
  /* Phantom: double dice in round 1, hits deal 2 */
  var rs = rollSet;
  rollSet = function (b, us) {
    var out = rs.apply(this, arguments);
    try {
      out.forEach(function (x) {
        if (x.hit && x.u && x.u.owner === 9 && bwk(x.u, "phantom")) x.dm = 2;
      });
    } catch (e) {}
    return out;
  };
  /* Phantom dice and Perfect reflection copies: at the start of a battle */
  var f0 = fightRound0;
  fightRound0 = function (b) {
    try {
      if (G && G.bs && b && !b.wbd) {
        b.wbd = 1;
        wbBoss(b).forEach(function (u) {
          if (bwk(u, "phantom")) u.sv = (u.sv || 0) + u.bd.n;
          if (bwk(u, "perfect reflection")) {
            var en = G.units
              .filter(function (x) {
                return x.at === b.at && !x.dead && !x.cd && isSeat(x.owner) && !x.dice && !x.ph && !isCastle(x) && def(x.def);
              })
              .sort(function (p, q) {
                return botPow([q]) - botPow([p]);
              })
              .slice(0, 2);
            en.forEach(function (src) {
              var c = addUnit(src.def, 9, b.at);
              c.hp = src.hp;
              c.pr = 1;
              c.left = 0;
              c.moved = true;
            });
            if (en.length) {
              log("\ud83e\ude9e Perfect reflection: " + BOSSPOOL[BOSSDEFS[u.def].bi].name + " copies " + en.length + " enemy unit" + (en.length === 1 ? "" : "s") + ".");
              try {
                saSides();
              } catch (e) {}
            }
          }
        });
      }
    } catch (e) {}
    return f0.apply(this, arguments);
  };
  var st0 = settle;
  settle = function (b) {
    var was = b.done,
      r = st0.apply(this, arguments);
    try {
      if (!was && b.done)
        G.units.forEach(function (u) {
          if (u.pr && u.at === b.at && !u.dead) u.dead = true;
        });
    } catch (e) {}
    return r;
  };
  /* when the Big Boss falls: converted units go home, its walls fall */
  var br = bossRewards;
  bossRewards = function () {
    try {
      G.bs.lairs.forEach(function (L, i) {
        if (!L.boss || bossUnit(L)) return;
        G.units.forEach(function (u) {
          if (u.cml === i && u.cmo !== undefined) {
            if (!u.dead && u.owner === 9) u.owner = u.cmo;
            delete u.cmo;
            delete u.cml;
          }
        });
        if (G.fx && G.fx.iwall)
          G.fx.iwall = G.fx.iwall.filter(function (w) {
            return w.bw !== i;
          });
      });
    } catch (e) {}
    return br.apply(this, arguments);
  };
  var td2 = bossTipDef;
  bossTipDef = function (u, d) {
    var o = td2.apply(this, arguments);
    try {
      if (o && u && u.rf && u.rf.length)
        u.rf.forEach(function (n) {
          var k = chKws().filter(function (z) {
            return z.n === n;
          })[0];
          if (k) o.kw = (o.kw || []).concat([{ n: "Reforged: " + k.t, d: k.d }]);
        });
    } catch (e) {}
    return o;
  };
})();
window.RealmWorldbound = { wb: BOSSWB, bwk: bwk, rw: function (u, f) { return rw(u, f); }, hit: function (x, t, r, a) { return dealHit(x, t, r, a); }, income: function (k) { return income(k); }, hasSt: function (u, n) { return hasSt(u, n); }, newTurn: function () { return bossNewTurn(); }, starfall: function () { return bossStarfall(); }, moveOne: function (L) { return bossMoveOne(L); }, tip: function (u, d) { return bossTipDef(u, d); }, spawn: function (L) { return bossSpawn(L); }, fight0: function (b) { return fightRound0(b); }, rollSet: function (b, u) { return rollSet(b, u); }, rewards: function () { return bossRewards(); }, settle: function (b) { return settle(b); }, kw: function (u, k) { return kw(u, k); }, block: function (a, b, s) { return slBlocker(a, b, s); } };
