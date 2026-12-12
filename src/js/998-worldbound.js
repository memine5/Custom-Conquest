/* ===== Worldbound keywords (Request DZ): the Big Boss gains one on top of its unique keyword =====
   BOSSWB[deck] = [name, key, rules text]. Built so far: seven of the thirteen. */
var BOSSWB = {
  fate: ["Preordained", "preordained", "Its dice always roll their highest face."],
  blood: ["Bloodfeast", "bloodfeast", "Gains 2 max HP for each unit it destroys, up to 25% over its max HP."],
  greed: ["Tithe", "tithe", "Each enemy kingdom loses 1g income for every unit it has in its lair, up to 10g each."],
  undead: ["Withering", "withering", "All enemy units in its lair are Silenced."],
  spark: ["Inferno", "inferno", "Its whole lair stays ignited."],
  stars: ["Falling sky", "falling sky", "Casts Shooting Star on three random spaces in its lair at the start of the Combat phase."],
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
window.RealmWorldbound = { wb: BOSSWB, bwk: bwk, rw: function (u, f) { return rw(u, f); }, hit: function (x, t, r, a) { return dealHit(x, t, r, a); }, income: function (k) { return income(k); }, hasSt: function (u, n) { return hasSt(u, n); }, newTurn: function () { return bossNewTurn(); }, starfall: function () { return bossStarfall(); }, moveOne: function (L) { return bossMoveOne(L); }, tip: function (u, d) { return bossTipDef(u, d); } };
