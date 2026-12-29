/* ===== Worldbound keywords (Request DZ): the Worldbound boss gains one on top of its unique keyword =====
   BOSSWB[deck] = [name, key, rules text]. All thirteen. */
var BOSSWB = {
  fate: ["Preordained", "preordained", "Its dice always roll their highest face."],
  blood: ["Bloodfeast", "bloodfeast", "Gains 2 max HP for each unit it destroys, up to 25% over its max HP."],
  greed: ["Tithe", "tithe", "Each enemy kingdom loses 1g income for every unit it has in its lair, up to 10g each."],
  undead: ["Withering", "withering", "All enemy units in its lair are Silenced."],
  spark: ["Inferno", "inferno", "Its whole lair stays ignited."],
  stars: ["Supernova", "supernova", "The first time it drops below half its HP it explodes, hitting each unit on its space and on each space next to it once, with the hits split at random."],
  beast: ["Savage charge", "savage charge", "Rolls +2 dice in the first round of combat."],
  chord: ["Resonance", "resonance", "Enemy units roll one die tier lower for every combat round fought, down to a d6. The effect ends with the battle."],
  eclipse: ["Long night", "long night", "Has First strike on Night turns, and all enemy units in its lair are Silenced at Night."],
  arcana: ["Falling sky", "falling sky", "Casts Shooting Star on three random spaces in its lair at the start of the Combat phase."],
  stone: ["Immovable", "immovable", "Its shield heals 5 HP every turn until destroyed, and walls stand along the borders of its lair."],
  sleet: ["Corrupting Madness", "corrupting madness", "A unit it destroys joins it, also during combat, until it is beaten."],
  smoke: ["Phantom", "phantom", "Rolls double dice on the first round of combat, and its hits deal 2 damage."],
  nature: ["Wild growth", "wild growth", "Hides 2 traps from any deck in its lair every turn. Its Ambush traps release 3 dungeon guardians."],
  forge: ["Reforge", "reforge", "Gains one random Chimera keyword for each unit it destroys."],
  illusion: ["Perfect reflection", "perfect reflection", "Hides as a unit in a group, leaves two copies of itself behind, and reveals itself in a full combat with First strike in the first round. Then it teleports back to its lair."],
  oath: ["Dawn\u2019s judgement", "dawn's judgement", "After 5 combat rounds in one battle, casts the Strike of Divine Intervention against the enemy group. It deals 20 hits and works once a battle."],
  pact: ["Patron\u2019s demand", "patron's demand", "Makes a Demand of each kingdom with units in its lair. Meeting it gives nothing. Failing it gives that kingdom the Bane and no Boon."],
  momentum: ["Stampede", "stampede", "Gains +1 die for each space it moved before attacking. The extra dice are lost after it attacks."],
};
function wbBig(u) {
  return !!u && !u.dead && isBoss(u) && u.lair !== undefined && !!G && !!G.bs && !!G.bs.lairs[u.lair] && (!!G.bs.lairs[u.lair].big || !!u.hb);
}
/* does this unit have the given Worldbound keyword (only the Worldbound boss can) */
function bwk(u, k) {
  if (!wbBig(u)) return false;
  var w = BOSSWB[BOSSPOOL[BOSSDEFS[u.def].bi].dk];
  return !!w && w[1] === k && !(u.st && u.st.Silenced);
}
function wbUnit(k) {
  var L = typeof bbLair === "function" ? bbLair() : null,
    u = L && bossUnit(L);
  if (u && bwk(u, k)) return u;
  /* a Boss kingdoms home boss is Worldbound too */
  var h = G && G.bs ? G.bs.lairs.map(bossUnit).filter(function (x) {
    return x && x.hb && bwk(x, k);
  })[0] : null;
  return h || null;
}
function wbInferno(L) {
  var f = ensureFx(),
    sd = bossSide(bossUnit(L));
  f.ign = f.ign || [];
  L.cells.forEach(function (n) {
    var ex = f.ign.filter(function (x) {
      return x.at === n && x.o === sd && G.turn <= x.u;
    })[0];
    if (ex) ex.u = Math.max(ex.u, G.turn + 1);
    else f.ign.push({ at: n, o: sd, u: G.turn + 1 });
  });
  var u = bossUnit(L);
  if (u) abNote("inferno", { at: u.at, o: u.owner, d: u.def, to: L.cells.slice() });
}
(function () {
  /* Preordained */
  var rw0 = rw;
  rw = function (u, f) {
    if (G && G.bs && u && isBoss(u) && bwk(u, "preordained")) return f;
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
    if (r || n !== "Silenced" || !G || !G.bs || !u || u.dead) return r;
    try {
      var b = wbUnit("withering");
      return !!b && bossFoe(bossSide(b), u.owner) && G.bs.lairs[b.lair].cells.indexOf(u.at) >= 0;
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
      var ab = ABSKY || abNote("fallingsky", { at: u.at, o: u.owner, d: u.def, to: [] });
      ABSKY = 0;
      pick.forEach(function (n) {
        var os = [];
        G.units.forEach(function (x) {
          if (x.at === n && !x.dead && !x.cd && bossFoe(bossSide(u), x.owner) && os.indexOf(x.owner) < 0) os.push(x.owner);
        });
        if (!os.length) return;
        var h = 1 + Math.floor(Math.random() * 4);
        log("🌠 Falling sky: a star strikes " + cells[n].name + " with " + h + " hit" + (h === 1 ? "" : "s") + " of 2 damage.");
        try {
          fxQueue("stars-shooting-star", [n], undefined, { q: { s_hit: n }, x: { h: h }, ab: ab });
        } catch (e) {}
        abHits(ab, n, function () {
          os.forEach(function (o) {
            trapHit({ o: bossSide(u), t: "s-star" }, n, o, h, 2);
          });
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
        if (d) {
          u.sv = (u.sv || 0) + d;
          abNote("stampede", { at: u.at, from: from, o: u.owner, d: u.def });
        }
      }
    } catch (e) {}
    return r;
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
      if (ns.length) f.iwall.push({ id: G.nid++, a: n, ns: ns, hp: 10, o: bossSide(u), bw: u.lair });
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
      if (u && u.sh > 0 && u.shm) {
        if (u.sh < u.shm) abNote("immovable", { at: u.at, o: u.owner, d: u.def });
        u.sh = Math.min(u.shm, u.sh + 5);
      }
      /* Wild growth: two hidden traps a turn */
      var w = wbUnit("wild growth");
      if (w) {
        var L = G.bs.lairs[w.lair],
          sd = bossSide(w);
        abNote("wildgrowth", { at: w.at, o: w.owner, d: w.def });
        for (var i = 0; i < 2; i++) {
          var free = L.cells.filter(function (n) {
            return (
              !cells[n].sea &&
              !(G.traps || []).some(function (t) {
                return t.at === n && t.o === sd;
              }) &&
              !G.units.some(function (x) {
                return x.at === n && !x.dead && !x.cd && x.owner !== sd && !allied(x.owner, sd);
              })
            );
          });
          if (!free.length) break;
          G.traps = G.traps || [];
          var t = { id: G.nid++, t: WBTRAPS[Math.floor(Math.random() * WBTRAPS.length)], o: sd, bl: L.nm, at: free[Math.floor(Math.random() * free.length)], hid: true, ww: 1 };
          if (t.t === "ambush") t.gn = 3;
          G.traps.push(t);
        }
      }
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
        if (bwk(a, "corrupting madness") && bossFoe(bossSide(a), t.owner) && !t.ph && !t.stow && !isBoss(t) && !isCastle(t) && def(t.def) && def(t.def).role !== "castle" && !lichClean(t)) {
          t.dead = false;
          t.hp = Math.max(1, t.mhp || def(t.def).hp);
          t.cmo = t.owner;
          t.cml = a.lair;
          t.cms = bossSide(a);
          t.owner = t.cms;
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
        if (x.hit && x.u && isBoss(x.u) && bwk(x.u, "phantom")) x.dm = 2;
      });
    } catch (e) {}
    return out;
  };
  /* Phantom dice: at the start of a battle */
  var f0 = fightRound0;
  fightRound0 = function (b) {
    try {
      if (G && G.bs && b && !b.wbd) {
        b.wbd = 1;
        wbBoss(b).forEach(function (u) {
          if (bwk(u, "phantom")) u.sv = (u.sv || 0) + u.bd.n;
        });
      }
    } catch (e) {}
    return f0.apply(this, arguments);
  };
  /* when the Worldbound boss falls: converted units go home, its walls fall */
  var br = bossRewards;
  bossRewards = function () {
    try {
      G.bs.lairs.forEach(function (L, i) {
        if (!L.boss || bossUnit(L)) return;
        G.units.forEach(function (u) {
          if (u.cml === i && u.cmo !== undefined) {
            if (!u.dead && u.owner === (u.cms || 9)) u.owner = u.cmo;
            delete u.cms;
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
})();

/* ===== Request EB: Perfect reflection = the stowaway mimic ===== */
function wbMim(i) {
  return (G && G.bs && G.bs.mim && G.bs.mim[i]) || null;
}
function wbCopies(i) {
  var L = G.bs.lairs[i],
    m = wbMim(i),
    u = m ? m.u : bossUnit(L);
  G.units.forEach(function (x) {
    if (x.pc === i && !x.dead) x.dead = true;
  });
  if (!u || !bwk(u, "perfect reflection")) return;
  var spots = [];
  if (m) spots = L.cells.filter(function (n) { return !cells[n].sea; });
  else if (u.ch) spots = cells[u.at].nb.filter(function (n) { return !cells[n].sea && !cells[n].dungeon; });
  /* it breaks into copies; which one is real, or that none is, nobody is told */
  for (var ci = 0, cs = []; ci < 2 && spots.length; ci++) {
    var c = ilPhantom(u, spots.splice(Math.floor(Math.random() * spots.length), 1)[0]);
    c.mhp = u.mhp;
    c.bd = { n: u.bd.n, d: u.bd.d };
    c.lair = u.lair;
    c.pc = i;
    cs.push(c.at);
  }
  if (cs.length) abNote("reflect", { at: cs[0], o: u.owner, d: u.def, to: cs.slice(1) });
}
/* the boss sends the stowaway home: back to the middle of its lair, chase over */
function wbHome(u) {
  var L = G.bs.lairs[u.lair];
  if (u.at !== L.mid) {
    G.mvseq = (G.mvseq || 0) + 1;
    u.mv = { s: G.mvseq, r: [u.at, L.mid], tp: 1 };
  }
  u.at = L.mid;
  u.wr = 0;
  u.ch = 0;
  u.home = 0;
  L.chs = 0;
  u.mc = G.turn + 3;
  try {
    clrSt(u, "Granted: First strike");
  } catch (e) {}
  G.units.forEach(function (x) {
    if (x.pc === u.lair && !x.dead) x.dead = true;
  });
}
function wbHide(L, u, cell, owner) {
  var grp = G.units.filter(function (x) {
    return x.at === cell && x.owner === owner && !x.dead && !x.cd && !x.dice && !x.ph && !x.stow && !isCastle(x) && def(x.def) && def(x.def).role !== "castle";
  });
  if (!grp.length) return false;
  var src = grp[Math.floor(Math.random() * grp.length)],
    i = G.bs.lairs.indexOf(L),
    dec = addUnit(src.def, owner, cell);
  dec.hp = src.hp;
  dec.left = src.left || 0;
  dec.stow = i;
  G.units = G.units.filter(function (x) {
    return x !== u;
  });
  u.at = L.mid;
  u.ch = 0;
  u.home = 0;
  u.moved = false;
  L.chs = 0;
  G.bs.mim = G.bs.mim || {};
  G.bs.mim[i] = { u: u, dec: dec.id, t: G.turn + 1 + Math.floor(Math.random() * 3), w: owner };
  wbCopies(i);
  return true;
}
function wbReveal(i, at) {
  var m = wbMim(i);
  if (!m) return;
  var L = G.bs.lairs[i],
    u = m.u,
    dec = G.units.filter(function (x) {
      return x.id === m.dec && !x.dead;
    })[0];
  if (at === undefined) at = dec ? dec.at : L.mid;
  if (dec) dec.dead = true;
  delete G.bs.mim[i];
  G.units.push(u);
  u.owner = 9;
  u.left = 0;
  if (!dec && at === L.mid) {
    u.at = L.mid;
    u.mc = G.turn + 3;
    G.units.forEach(function (x) {
      if (x.pc === i && !x.dead) x.dead = true;
    });
    return;
  }
  u.at = at;
  u.moved = true;
  u.wr = 1;
  setSt(u, "Granted: First strike", G.turn);
  abNote("perfect", { at: at, o: u.owner, d: u.def });
  log("🪞 Perfect reflection: one of " + F[m.w].name + "’s units at " + cells[at].name + " was the " + BOSSPOOL[L.bi].name + " all along!");
  try {
    saSides();
  } catch (e) {}
}
(function () {
  var bu0 = bossUnit;
  bossUnit = function (L) {
    var r = bu0.apply(this, arguments);
    if (r || !L || !G || !G.bs || !G.bs.mim) return r;
    var m = G.bs.mim[G.bs.lairs.indexOf(L)];
    return m && m.u && L.boss === m.u.id && !m.u.dead ? m.u : null;
  };
  /* hiding: from the lair when Go starts, from a chase in bbMove */
  var mo = bossMoveOne;
  bossMoveOne = function (L) {
    try {
      var i = G.bs.lairs.indexOf(L);
      if (wbMim(i)) return;
      var u = bossUnit(L);
      if (cwFirst(u) && u && L.big && bwk(u, "perfect reflection") && !u.ch && !u.home && !u.wr && (u.mc || 0) <= G.turn && L.cells.indexOf(u.at) >= 0) {
        var spots = [];
        L.cells.forEach(function (n) {
          if (n === u.at) return;
          var os = [];
          G.units.forEach(function (x) {
            if (x.at === n && !x.dead && !x.cd && isSeat(x.owner) && !isCastle(x) && os.indexOf(x.owner) < 0) os.push(x.owner);
          });
          os.forEach(function (o) {
            spots.push([n, o]);
          });
        });
        if (spots.length) {
          var pk = spots[Math.floor(Math.random() * spots.length)];
          if (wbHide(L, u, pk[0], pk[1])) return;
        }
      }
    } catch (e) {}
    return mo.apply(this, arguments);
  };
  var bm = bbMove;
  bbMove = function (L, u) {
    try {
      if (u && u.ch && cwFirst(u) && bwk(u, "perfect reflection") && (u.mc || 0) <= G.turn && Math.random() < 0.25) {
        var spots = [];
        cells[u.at].nb.forEach(function (n) {
          G.units.forEach(function (x) {
            if (x.at === n && !x.dead && !x.cd && isSeat(x.owner) && !isCastle(x) && !spots.some(function (z) { return z[0] === n && z[1] === x.owner; })) spots.push([n, x.owner]);
          });
        });
        var pref = spots.filter(function (z) {
          return z[1] === u.ch;
        });
        if (pref.length) spots = pref;
        if (spots.length) {
          var pk = spots[Math.floor(Math.random() * spots.length)];
          if (wbHide(L, u, pk[0], pk[1])) return true;
        }
      }
    } catch (e) {}
    return bm.apply(this, arguments);
  };
  /* copies each turn; a stowaway that has left the map for good goes home */
  var nt = bossNewTurn;
  bossNewTurn = function () {
    var r = nt.apply(this, arguments);
    try {
      G.bs.lairs.forEach(function (L, i) {
        var u = bossUnit(L);
        if (u && u.wr && !wbMim(i)) wbHome(u);
        if (u && L.big) wbCopies(i);
      });
    } catch (e) {}
    return r;
  };
  /* the reveal: at the start of Combat */
  var np = nextPhase;
  nextPhase = function () {
    var t0 = G && G.turn,
      p0 = G && G.ph;
    var r = np.apply(this, arguments);
    try {
      if (G && G.bs && G.bs.mim && (G.ph !== p0 || G.turn !== t0) && PH[G.ph] === "Combat")
        Object.keys(G.bs.mim).forEach(function (i) {
          var m = G.bs.mim[i];
          if (m && G.turn >= m.t) wbReveal(+i);
        });
    } catch (e) {}
    return r;
  };
  /* the extra unit dies: the boss steps out at once */
  var dh2 = dealHit;
  dealHit = function (x, t, res, amt) {
    var wasD = !!(t && (t.dead || t.cd)),
      r = dh2.apply(this, arguments);
    try {
      if (G && G.bs && t && t.stow !== undefined && !wasD && (t.dead || t.cd) && wbMim(t.stow)) {
        t.dead = true;
        wbReveal(t.stow, t.at);
      }
    } catch (e) {}
    return r;
  };
  /* after its combat the boss teleports back to its lair */
  var st2 = settle;
  settle = function (b) {
    var was = b.done,
      r = st2.apply(this, arguments);
    try {
      if (!was && b.done)
        G.units.forEach(function (u) {
          if (u.wr && !u.dead && isBoss(u) && u.at === b.at) {
            wbHome(u);
            log("🪞 " + BOSSPOOL[BOSSDEFS[u.def].bi].name + " slips back to its lair.");
          }
        });
    } catch (e) {}
    return r;
  };
  /* guests see a boss that never left, and no stowaway marks */
  var sn = snapshot;
  snapshot = function (k) {
    var o = sn.apply(this, arguments);
    try {
      var g = o && o.G;
      if (g && g !== G && g.bs && g.bs.mim) {
        Object.keys(g.bs.mim).forEach(function (i) {
          var m = g.bs.mim[i],
            L = g.bs.lairs[i];
          g.bs.mim[i] = { u: Object.assign({}, m.u, { at: L.mid, ch: 0, wr: 0 }) };
        });
        g.units.forEach(function (x) {
          delete x.stow;
        });
      }
    } catch (e) {}
    return o;
  };
})();
window.RealmWorldbound = { wb: BOSSWB, bwk: bwk, rw: function (u, f) { return rw(u, f); }, hit: function (x, t, r, a) { return dealHit(x, t, r, a); }, income: function (k) { return income(k); }, hasSt: function (u, n) { return hasSt(u, n); }, newTurn: function () { return bossNewTurn(); }, starfall: function () { return bossStarfall(); }, moveOne: function (L) { return bossMoveOne(L); }, tip: function (u, d) { return bossTipDef(u, d); }, np: function () { return nextPhase(); }, home: wbHome, bbMove: function (L, u) { return bbMove(L, u); }, hide: wbHide, reveal: wbReveal, mim: wbMim, copies: wbCopies, snap: function (k) { return snapshot(k); }, bossUnit: function (L) { return bossUnit(L); }, spawn: function (L) { return bossSpawn(L); }, fight0: function (b) { return fightRound0(b); }, rollSet: function (b, u) { return rollSet(b, u); }, rewards: function () { return bossRewards(); }, settle: function (b) { return settle(b); }, kw: function (u, k) { return kw(u, k); }, block: function (a, b, s) { return slBlocker(a, b, s); } };
