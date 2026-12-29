/* ===== World bosses part 2 (Request DS): boss keywords, boss powers text and hover text ===== */
var BOSSKW = {
  trample: "Moves every phase.",
  siphon: "Heals 1 HP for each hit it deals. This stacks with the end of turn heal.",
  tribute: "Takes 1g from the owner of any unit that dies within its lair, adding it to its reward.",
  salvage: "Gains +1 die for each unit it destroys, up to 3, that are expended on the next attack.",
  scorch: "Ignites adjacent spaces and ones it moves through for three turns.",
  rot: "Enemy units have their dice tier reduced by one while within its lair.",
  vanishing: "Its lair is covered in smoke. It attacks in reverse target priority.",
  "unwritten fate": "Once per combat round, makes one enemy stack roll again and take the lower result.",
  starfall: "Casts Meteor shower on two random spaces in its lair at the start of the combat phase.",
  "maddening melody": "Enemy units entering its lair have a 20% chance to become allied for the turn.",
  bulwark: "This unit is surrounded by a shield that covers its space and every space next to it. Enemy units can\u2019t enter or leave those spaces until the shield is broken. The shield follows the unit as it moves.",
  overgrowth: "Plants a hidden Sinkhole, Brambles or Ambush trap on a free lair space each turn. An Ambush summons dungeon guardians that scale with strength.",
  "star weaving": "Places a random Nebula star on a free lair space each turn, next to its other stars when it can. Three touching stars form a constellation. They work for the boss as Nebula stars work for a player.",
  "pack call": "Spawns two guardians in its lair each turn. All its guardians reinforce it when it is attacked.",
  crescendo: "Gains +1 die after each combat round. The extra dice are lost when the battle ends.",
  "dusk and dawn": "Heals 20% of its max HP at the start of each Day turn and rolls +2 dice on Night turns.",
  vow: "Each turn swears to fight one enemy kingdom that has units in its lair, chosen at random. Gains Powerful attack against that kingdom.",
  "fey glamour": "Each combat round, one random enemy group in the battle is Hexed.",
  reflect: "Creates two illusory copies of itself each turn. The boss has a 50% chance to join a battle where a copy stood.",
};
/* deck -> [normal keywords, unique keyword] */
var BOSSKWS = {
  stone: [[], "bulwark"],
  sleet: [["Amphibious"], "maddening melody"],
  smoke: [["First strike"], "vanishing"],
  spark: [["Draconic breath", "Flying"], "scorch"],
  nature: [[], "overgrowth"],
  arcana: [["Arcane sight"], "starfall"],
  stars: [["Blink"], "star weaving"],
  beast: [["Alert"], "pack call"],
  chord: [["First strike"], "crescendo"],
  eclipse: [[], "dusk and dawn"],
  oath: [["Tough"], "vow"],
  pact: [["Blink"], "fey glamour"],
  forge: [[], "salvage"],
  illusion: [["Alert"], "reflect"],
  fate: [[], "unwritten fate"],
  momentum: [["Run amok", "First strike"], "trample"],
  blood: [[], "siphon"],
  greed: [[], "tribute"],
  undead: [["Storm surge"], "rot"],
};
var BOSSPW = {
  stone: ["Heart of the Mountain", "All your units have Tough and all your constructions have +5 HP."],
  sleet: ["Drowned Veil", "Your units gain Amphibious and are Hidden while on sea spaces."],
  smoke: ["Stalker’s Mark", "Your units ignore target priority and deal 2 HP damage on the first round of combat."],
  spark: ["Tyrant’s Spark", "When your units die they ignite the space they were on for 1 turn and your ignites roll d8s."],
  nature: ["Briar Roots", "A region counts as yours when you own at least one space of it (for cards and bonus purposes)."],
  arcana: ["Astral Tome", "Gain a free Meteor shower or Disintegrate bonus card every turn. You can hold 2 at once and they cost no mana."],
  stars: ["Orrery", "Gain a bonus Star Chart card every turn."],
  beast: ["Alpha’s Mantle", "Gain 2 allied guardians at your capital every turn."],
  chord: ["Encore Baton", "Draw a card whenever you play a card."],
  oath: ["Oathkeeper\u2019s Scales", "When enemy units retreat from a battle against your units, they take one hit."],
  pact: ["Fae Contract", "At the start of every third turn, gain a random Boon. It has no Bane."],
  eclipse: ["Crown of Dusk", "Your units have First strike at Night and Tough by Day."],
  forge: ["Rusty Hammer", "Gain a random bonus Equipment card every Recruit phase."],
  illusion: ["Cracked Mirror", "You always succeed your retreat rolls and your illusory copies deal 1 hit before disappearing."],
  fate: ["Unwritten dice", "All dice you roll are rolled twice, and you take the highest value."],
  momentum: ["Gale force wings", "Your units can move in any phase (they keep their movement cap)."],
  blood: ["Crimson Dagger", "Gain 1g whenever an allied Foot Soldier dies."],
  greed: ["Hoarder’s Ledger", "Steal 10% of the other players’ income, adding the stolen income to yours."],
  undead: ["Crypt Hex", "Your units reduce enemy dice tiers by 1."],
};
function bossCap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
BOSSPOOL.forEach(function (b) {
  var w = BOSSKWS[b.dk],
    d = BOSSDEFS[b.id];
  d.kw = w[0]
    .map(function (n) {
      return { n: n, d: "" };
    })
    .concat([{ n: bossCap(w[1]), d: BOSSKW[w[1]] }]);
  d.bk = w[1];
});
/* does this boss unit have a given unique keyword (only the ones built so far do anything) */
function bkw(u, k) {
  return !!u && isBoss(u) && BOSSDEFS[u.def].bk === k && !hasSt(u, "Silenced");
}
function bossLairOf(n) {
  return G && G.bs && cells[n] && cells[n].lair ? G.bs.lairs[cells[n].lair - 1] : null;
}
function bossAliveAt(n, k) {
  var L = bossLairOf(n),
    u = L && bossUnit(L);
  return u && bkw(u, k) ? u : null;
}
/* hover text of a boss in the unit list */
function bossTipDef(u, d) {
  if (!isBoss(u) || !d) return d;
  var o = {};
  for (var q in d) o[q] = d[q];
  if (!u.bd) return d;
  o.hp = u.mhp;
  o.dmg = u.bd.n + "d" + u.bd.d;
  o.kw = (d.kw || []).concat([
    { n: "Outnumbered", d: "This boss rolls one extra d6 for every enemy unit in the fight, counted every combat round." },
  ]);
  if (u.shm)
    o.kw = o.kw.concat([{ n: "Shield", d: u.sh + "/" + u.shm + " HP. Hits go to the shield first. While it stands, enemy units can\u2019t enter or leave this space or the spaces next to it." }]);
  return o;
}
function bossLairText(n) {
  var L = bossLairOf(n);
  if (!L) return "";
  var u = bossUnit(L);
  return (
    " Lair of " +
    L.nm +
    ": " +
    (u
      ? "it has " +
        u.hp +
        "/" +
        u.mhp +
        " HP and rolls " +
        u.bd.n +
        "d" +
        u.bd.d +
        "."
      : "beaten, it returns on turn " + L.resp + ".") +
    " Beating it now gives " + Math.round(50 * bossStr(G.turn)) + "g, 1 artifact and its Trophy card."
  );
}
/* ---- keyword effects ---- */
(function () {
  var dh = dealHit;
  dealHit = function (x, t, res, amt) {
    var wasD = !!(t && (t.dead || t.cd)),
      r = dh.apply(this, arguments);
    try {
      if (G && G.bs && !wasD) {
        var a = x && x.u;
        if (a && bkw(a, "siphon") && !t.dice) a.hp = Math.min(a.mhp, a.hp + 1);
        if (t.dead || t.cd) {
          if (a && bkw(a, "salvage")) a.sv = Math.min(3, (a.sv || 0) + 1);
          var tb = bossAliveAt(t.at, "tribute"),
            L = bossLairOf(t.at);
          if (tb && L && isSeat(t.owner) && G.gold[t.owner] > 0) {
            G.gold[t.owner]--;
            L.tr = (L.tr || 0) + 1;
            log("💰 " + L.nm + " takes 1g from " + F[t.owner].name + ".");
          }
        }
      }
    } catch (e) {}
    return r;
  };
  /* Tribute is paid with the reward */
  var br = bossRewards;
  bossRewards = function () {
    var tr = {};
    G.bs.lairs.forEach(function (L) {
      if (L.boss && !bossUnit(L) && L.tr) {
        tr[L.boss] = L.tr;
        L.tr = 0;
      }
    });
    var k0 = {};
    G.bs.lairs.forEach(function (L) {
      if (tr[L.boss] && G.bs.lk[L.boss]) k0[L.boss] = G.bs.lk[L.boss];
    });
    br.apply(this, arguments);
    Object.keys(k0).forEach(function (id) {
      G.gold[k0[id]] += tr[id];
      log(F[k0[id]].name + " also takes " + tr[id] + "g of tribute.");
    });
  };
  /* Rot: one die tier lower for enemy units fighting in the lair */
  var mt = madTier;
  madTier = function (b, u, f) {
    f = mt.apply(this, arguments);
    try {
      if (u && b && bossAliveAt(b.at, "rot") && bossFoe(bossSideAt(b.at), u.owner) && !priClean(u)) {
        abB("rot", bossAliveAt(b.at, "rot"), u);
        var i = MADTIERS.indexOf(f);
        if (i >= 0) return MADTIERS[Math.min(MADTIERS.length - 1, i + 1)];
      }
    } catch (e) {}
    return f;
  };
  /* Unwritten fate: once per combat round one enemy side must reroll its hits */
  var rs = rollSet;
  rollSet = function (b, us) {
    var set = null;
    try {
      if (G && G.bs && b && b.at !== undefined && bossAliveAt(b.at, "unwritten fate")) {
        if (b.ufR !== b.round) {
          var os = [];
          inB(b).forEach(function (x) {
            if (bossFoe(bossSideAt(b.at), x.owner) && os.indexOf(x.owner) < 0) os.push(x.owner);
          });
          b.ufR = b.round;
          b.ufO = os.length ? os[Math.floor(Math.random() * os.length)] : 0;
          if (b.ufO) {
            log("🎲 The Unwritten rewrites " + F[b.ufO].name + "’s rolls.");
            inB(b).forEach(function (x) {
              if (x.owner === b.ufO) abB("unwritten", bossAliveAt(b.at, "unwritten fate"), x);
            });
          }
        }
        if (b.ufO && !(b.unl && b.unl[b.ufO])) {
          b.unl = b.unl || {};
          b.unl[b.ufO] = 1;
          set = b.ufO;
        }
      }
    } catch (e) {}
    var r = rs.apply(this, arguments);
    if (set && b.unl) delete b.unl[set];
    return r;
  };
  /* Maddening Melody: a unit that enters the lair may turn neutral for the turn */
  var cm = commit;
  commit = function () {
    try {
      if (G && G.bs && G.units)
        G.units.forEach(function (u) {
          if (u.dead || u.cd || isBoss(u) || !def(u.def)) return;
          var L = bossLairOf(u.at),
            bu = L && bossUnit(L);
          if (!bu || !bkw(bu, "maddening melody") || !bossFoe(bossSide(bu), u.owner)) {
            if (!L && u.mel) delete u.mel;
            return;
          }
          if (u.mel) return;
          u.mel = 1;
          if (Math.random() < 0.2 && def(u.def).role !== "castle" && !isCastle(u) && !lichClean(u)) {
            setSt(u, "Delirious", G.turn, { o: u.owner });
            u.owner = bossSide(bu);
            u.left = 0;
            abNote("melody", { at: bu.at, o: bu.owner, d: bu.def, to: [u.at], tk: [u.owner, u.def], was: getSt(u, "Delirious").o });
            log("🎶 " + L.nm + "’s song turns a " + def(u.def).name + " neutral for the turn.");
            try {
              saSides();
            } catch (e) {}
          }
        });
    } catch (e) {}
    return cm.apply(this, arguments);
  };
  /* Trample moves in Draw and Combat too; Starfall at the start of Combat */
  var np = nextPhase;
  nextPhase = function () {
    var t0 = G && G.turn,
      p0 = G && G.ph;
    var r = np.apply(this, arguments);
    try {
      if (G && G.bs && (G.ph !== p0 || G.turn !== t0)) {
        var ph = PH[G.ph];
        if (ph === "Draw" || ph === "Combat")
          G.bs.lairs.forEach(function (L) {
            var u = bossUnit(L);
            if (!u || !bkw(u, "trample")) return;
            var a0 = u.at;
            bossMoveOne(L);
            if (u.at !== a0 && !u.dead) abNote("trample", { at: u.at, from: a0, o: u.owner, d: u.def });
          });
        if (ph === "Combat") bossStarfall();
      }
    } catch (e) {}
    return r;
  };
  /* Scorch: ignite the spaces it moves through and next to where it ends */
  var mo = bossMoveOne;
  bossMoveOne = function (L) {
    var u = bossUnit(L),
      a = u && u.at;
    mo.apply(this, arguments);
    try {
      if (u && bkw(u, "scorch") && u.at !== a)
        cwAfter("scorch", u, a, function (from) {
          var inb = function (w) {
            return L.cells.indexOf(w) >= 0;
          };
          [from, u.at].concat(cells[u.at].nb.filter(inb)).forEach(function (n) {
            spIgnite(n, bossSide(u), 3);
          });
          abNote("scorch", { at: u.at, from: from, o: u.owner, d: u.def });
        });
    } catch (e) {}
  };
})();
function bossStarfall() {
  G.bs.lairs.forEach(function (L) {
    var u = bossUnit(L);
    if (!u || !bkw(u, "starfall")) return;
    if (typeof wbBig === "function" && wbBig(u) && typeof baiSeerCast === "function") return baiSeerCast(L, u);
    var cs = L.cells.slice(),
      pick = [];
    while (pick.length < 2 && cs.length) pick.push(cs.splice(Math.floor(Math.random() * cs.length), 1)[0]);
    var ab = abNote("starfall", { at: u.at, o: u.owner, d: u.def, to: [] });
    pick.forEach(function (n) {
      var os = [];
      G.units.forEach(function (x) {
        if (x.at === n && !x.dead && !x.cd && bossFoe(bossSide(u), x.owner) && os.indexOf(x.owner) < 0) os.push(x.owner);
      });
      if (!os.length) return;
      var h = 1 + Math.floor(Math.random() * 4);
      log("☄️ " + L.nm + " calls a meteor down on " + cells[n].name + " for " + h + ".");
      try {
        fxQueue("stars-meteor-shower", [n], undefined, { q: { s_hit: n }, x: { h: h, hf: 0, spl: [] }, ab: ab });
      } catch (e) {}
      abHits(ab, n, function () {
        os.forEach(function (o) {
          trapHit({ o: bossSide(u), t: "s-meteor" }, n, o, h);
        });
      });
    });
  });
  try {
    saSides();
  } catch (e) {}
}
/* Vanishing: the lair is covered in smoke from the start */
(function () {
  var bs = bossSetup;
  bossSetup = function () {
    var r = bs.apply(this, arguments);
    try {
      G.bs.lairs.forEach(function (L) {
        if (BOSSDEFS[BOSSPOOL[L.bi].id].bk === "vanishing")
          L.cells.forEach(function (n) {
            smCover(9, n);
          });
      });
    } catch (e) {}
    return r;
  };
  window.RealmBossKw = { kw: BOSSKW, kws: BOSSKWS, pw: BOSSPW, tip: bossTipDef, lairText: bossLairText, starfall: bossStarfall, bkw: bkw, hit: dealHit, madTier: madTier, okT: okT, rollSet: rollSet, kwOf: kw, commit: function () { commit(); }, moveOne: function (L) { bossMoveOne(L); }, rewards: bossRewards, defOf: def };
})();

/* ===== Request DT: Bulwark, Overgrowth, Reflect ===== */
/* Bulwark: a shield of 10 HP x strength that takes hits first and stops enemy units leaving the boss's space */
function bossShield(t) {
  return Math.max(1, Math.round(10 * bossStr(t)));
}
/* spaces covered by a standing Bulwark shield that are closed to `seat`: { space: boss } */
function bwCovered(seat) {
  var out = {};
  if (!G || !G.bs) return out;
  G.units.forEach(function (x) {
    if (!isBoss(x) || x.dead || x.cd || !(x.sh > 0) || !bkw(x, "bulwark") || !foe(x.owner, seat)) return;
    out[x.at] = x;
    (cells[x.at].nb || []).forEach(function (w) {
      if (!out[w]) out[w] = x;
    });
  });
  return out;
}
var BOSSTRAPS = ["sinkhole", "brambles", "ambush"];
function bossLiving(k) {
  var out = [];
  if (G && G.bs)
    G.bs.lairs.forEach(function (L) {
      var u = bossUnit(L);
      if (u && bkw(u, k)) out.push([L, u]);
    });
  return out;
}
(function () {
  var sp = bossSpawn;
  bossSpawn = function (L) {
    var u = sp.apply(this, arguments);
    if (bkw(u, "bulwark")) {
      u.shm = bossShield(G.turn);
      u.sh = u.shm;
      abNote(bwk(u, "immovable") ? "immovable" : "bulwark", { at: u.at, o: u.owner, d: u.def });
    }
    return u;
  };
  var d0 = dealHit0;
  dealHit0 = function (x, t, res, amt) {
    if (t && t.sh > 0 && !t.dice) {
      var ab = Math.min(t.sh, amt);
      t.sh -= ab;
      amt -= ab;
      if (res && res.shield !== undefined) res.shield += ab;
      if (amt <= 0) return;
    }
    return d0.call(this, x, t, res, amt);
  };
  /* the shield covers the boss's space and every space next to it: enemy units can't enter or leave those spaces */
  var dm = doMove;
  doMove = function (idm, n, seat) {
    try {
      var hold = null,
        enter = null;
      G.units.forEach(function (u) {
        if (!idm[u.id] || u.dead || hold || enter || n === u.at) return;
        var cv = bwCovered(u.owner);
        if (cv[u.at]) hold = cv[u.at];
        else if (cv[n]) enter = cv[n];
      });
      if (hold) return "The shield of " + def(hold.def).name + " holds this space: units can\u2019t leave it until the shield is broken.";
      if (enter) return "The shield of " + def(enter.def).name + " covers that space: units can\u2019t enter it until the shield is broken.";
    } catch (e) {}
    return dm.apply(this, arguments);
  };
  /* covered spaces are not offered as moves, and a group standing in one has nowhere to go */
  var rc0 = reachCore;
  reachCore = function (idm) {
    var r = rc0.apply(this, arguments);
    try {
      if (!r || !G || !G.bs) return r;
      var cv = bwCovered(acting),
        fr = G.units.filter(function (u) {
          return idm[u.id] && u.owner === acting && !u.dead;
        })[0];
      if (fr && cv[fr.at]) return null;
      Object.keys(cv).forEach(function (z) {
        delete r.dist[z];
        if (r.par) delete r.par[z];
      });
    } catch (e) {}
    return r;
  };
  /* turn start: shield grows with the curve (no healing), Overgrowth plants a trap, Reflect makes a copy */
  var nt = bossNewTurn;
  bossNewTurn = function () {
    nt.apply(this, arguments);
    try {
      var T = G.turn;
      bossLiving("bulwark").forEach(function (e) {
        var u = e[1],
          nm = bossShield(T);
        if (u.shm !== undefined && nm !== u.shm) {
          u.sh += nm - u.shm;
          u.shm = nm;
          if (!bwk(u, "immovable")) abNote("bulwark", { at: u.at, o: u.owner, d: u.def });
        }
      });
      bossLiving("overgrowth").forEach(function (e) {
        var L = e[0],
          sd = bossSide(e[1]),
          free = L.cells.filter(function (n) {
            return (
              !cells[n].sea &&
              !(G.traps || []).some(function (t) {
                return t.at === n && t.o === sd;
              }) &&
              !G.units.some(function (u) {
                return u.at === n && !u.dead && !u.cd && u.owner !== sd && !allied(u.owner, sd);
              })
            );
          });
        if (!free.length) return;
        /* nobody is told where it lands */
        if (!bwk(e[1], "wild growth")) abNote("overgrowth", { at: e[1].at, o: e[1].owner, d: e[1].def });
        G.traps = G.traps || [];
        G.traps.push({
          id: G.nid++,
          t: BOSSTRAPS[Math.floor(Math.random() * BOSSTRAPS.length)],
          o: sd,
          bl: L.nm,
          at: free[Math.floor(Math.random() * free.length)],
          hid: true,
        });
      });
      bossLiving("reflect").forEach(function (e) {
        var L = e[0],
          u = e[1];
        reflectSpread(L, u);
      });
      bossCleanUp();
    } catch (e) {}
  };
  /* Ambush traps of a lair hit the unit that walks in for 1 */
  var tt = trigTraps;
  trigTraps = function (n, seat) {
    try {
      (G.traps || [])
        .filter(function (t) {
          return t.at === n && (t.o === 9 || t.bl) && t.t === "ambush" && foe(t.o, seat);
        })
        .forEach(function (t) {
          G.traps = G.traps.filter(function (x) {
            return x !== t;
          });
          var gn = t.gn || Math.max(1, Math.round(bossStr(G.turn)));
          for (var gi = 0; gi < gn; gi++) {
            var dc = rndDice(),
              g = { id: G.nid++, def: "guardian", owner: t.o, at: n, hp: dc.length, left: 0, dice: dc, full: dc.slice(), moved: true };
            if (t.o !== 9) g.ag = 1;
            if (Math.random() < GKCH) g.gk = GKW[Math.floor(Math.random() * GKW.length)];
            G.units.push(g);
          }
          log("\u26a0 " + F[seat].name + " walks into an ambush at " + cells[n].name + ": " + gn + " dungeon guardian" + (gn === 1 ? "" : "s") + " attack" + (gn === 1 ? "s" : "") + ".");
          try {
            saSides();
          } catch (e) {}
        });
    } catch (e) {}
    return tt.apply(this, arguments);
  };
  /* Reflect: the copies fill out the lair. Each turn the old copies that share a space shimmer to empty lair spaces and two new copies
   step out of the boss into empty spaces; spaces are shared only when every lair space already holds one. */
function reflectSpread(L, u) {
  var copies = function () {
      return G.units.filter(function (x) {
        return x.ph && isBoss(x) && !x.dead && x.lair === u.lair;
      });
    },
    held = {};
  held[u.at] = 1;
  var go = function (c, to) {
    var from = c.at;
    c.at = to;
    if (from !== to) c.mv = { s: (G.mvseq = (G.mvseq || 0) + 1), r: [from, to], tp: 1 };
  };
  var empty = function () {
    return L.cells.filter(function (n) {
      return !held[n];
    });
  };
  copies().forEach(function (c) {
    if (!held[c.at]) held[c.at] = 1;
    else {
      var e = empty();
      if (e.length) {
        go(c, e[Math.floor(Math.random() * e.length)]);
        held[c.at] = 1;
      }
    }
  });
  for (var ci = 0, out = []; ci < 2; ci++) {
    var e = empty(),
      to = e.length ? e[Math.floor(Math.random() * e.length)] : L.cells[Math.floor(Math.random() * L.cells.length)],
      c = ilPhantom(u, u.at);
    c.mhp = u.mhp;
    c.bd = { n: u.bd.n, d: u.bd.d };
    c.lair = u.lair;
    go(c, to);
    held[to] = 1;
    out.push(to);
  }
  abNote("reflect", { at: u.at, o: u.owner, d: u.def, to: out });
}
/* Reflect: before the first attack of a battle where a copy stands, the real boss may reinforce it */
  function reinforce(b) {
    if (!G || !G.bs || !b || b.done) return;
    var cp = G.units.filter(function (u) {
      return u.ph && isBoss(u) && u.at === b.at && !u.dead && u.lair !== undefined;
    })[0];
    if (!cp) return;
    var L = G.bs.lairs[cp.lair],
      bu = L && bossUnit(L);
    if (!bu || bu.at === b.at || bu.ph || L.dd !== undefined) return;
    var en = G.units.filter(function (u) {
      return u.at === b.at && !u.dead && !u.cd && bossFoe(bossSide(cp), u.owner);
    });
    if (!en.length || bossPow(bu) < 1.15 * botPow(en) || Math.random() >= 0.5) return;
    /* a boss hidden as a stowaway (Perfect reflection) reveals itself here */
    if (typeof wbMim === "function" && wbMim(cp.lair)) {
      wbReveal(cp.lair, b.at);
      return;
    }
    /* the boss swaps places with the copy it steps out of: the copy takes the boss's old space */
    var old = bu.at;
    bu.at = b.at;
    bu.moved = true;
    cp.at = old;
    cp.mv = { s: (G.mvseq = (G.mvseq || 0) + 1), r: [b.at, old], tp: 1 };
    log(L.nm + " steps out of the illusion to fight at " + cells[b.at].name + " and swaps places with its copy.");
    try {
      saSides();
    } catch (e) {}
  }
  var f0 = fightRound0;
  fightRound0 = function (b) {
    try {
      reinforce(b);
    } catch (e) {}
    return f0.apply(this, arguments);
  };
  var f1 = fightRound;
  fightRound = function (b) {
    try {
      reinforce(b);
    } catch (e) {}
    return f1.apply(this, arguments);
  };
})();
/* traps and copies of a lair whose boss is gone disappear */
function bossCleanUp() {
  G.bs.lairs.forEach(function (L, i) {
    if (bossUnit(L)) return;
    G.traps = (G.traps || []).filter(function (t) {
      return !((t.o === 9 || t.bl) && cells[t.at] && cells[t.at].lair === i + 1);
    });
    G.units.forEach(function (u) {
      if (u.ph && isBoss(u) && u.lair === i && !u.dead) u.dead = true;
    });
  });
}
(function () {
  var rw = bossRewards;
  bossRewards = function () {
    rw.apply(this, arguments);
    try {
      bossCleanUp();
    } catch (e) {}
  };
  if (window.RealmBossKw) {
    window.RealmBossKw.shield = bossShield;
    window.RealmBossKw.newTurn = function () {
      bossNewTurn();
    };
    window.RealmBossKw.move = function (i, n, seat) {
      var idm = {};
      G.units.forEach(function (u) {
        if (u.at === i && u.owner === seat && !u.dead) idm[u.id] = 1;
      });
      return doMove(idm, n, seat);
    };
    window.RealmBossKw.hit0 = dealHit0;
    window.RealmBossKw.fight = fightRound0;
    window.RealmBossKw.trig = trigTraps;
  }
})();
/* Bulwark: while its shield stands, a stone-grey dome ring is drawn around the boss token, with the shield HP */
(function () {
  var dt = drawTokens;
  drawTokens = function () {
    var r = dt.apply(this, arguments);
    try {
      if (!G || !G.bs || !tokG) return r;
      G.units.forEach(function (u) {
        if (!isBoss(u) || u.dead || !(u.sh > 0) || hidU(u)) return;
        var g = tokG.querySelector('[data-tok="' + u.at + "|9|" + u.def + '"]');
        if (!g) return;
        var x = +g.getAttribute("data-x"),
          y = +g.getAttribute("data-y");
        if (isNaN(x) || isNaN(y)) return;
        if (!abMarksOn()) el("circle", { cx: x, cy: y, r: 22, class: "bwdome", "pointer-events": "none" }, tokG);
        (cells[u.at].nb || []).forEach(function (w) {
          if (!cells[w] || !cells[w].p || fogged(w) || abMarksOn()) return;
          el("circle", { cx: cells[w].p[0], cy: cells[w].p[1], r: 22, class: "bwdome bwadj", "pointer-events": "none" }, tokG);
        });
        var t = el("text", { x: x, y: y - 24, class: "bwnum", "text-anchor": "middle", "pointer-events": "none" }, tokG);
        t.textContent = "🛡 " + u.sh;
      });
    } catch (e) {}
    return r;
  };
})();
