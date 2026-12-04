/* ===== Blood deck effects ===== */
function cardMod(b, o) {
  var s = 0;
  (b.mods || []).forEach(function (m) {
    if (m.o === o) s += m.v;
  });
  return s;
}
function ensureFx() {
  var f = G.fx;
  if (!f) f = G.fx = {};
  if (!f.fresh) f.fresh = [0, 0, 0, 0, 0];
  if (!f.last) f.last = [0, 0, 0, 0, 0];
  if (!f.truce) f.truce = [];
  if (!f.infl) f.infl = [];
  if (!f.bulk) f.bulk = [];
  if (!f.lost) f.lost = [];
  if (!f.kills || f.kills.t !== G.turn) f.kills = { t: G.turn, m: {} };
  return f;
}
function footAt(k, at) {
  return G.units.filter(function (u) {
    return !u.dead && !u.cd && u.owner === k && u.at === at && u.def === "foot";
  });
}
function sacUnits(k) {
  return G.units.filter(function (u) {
    var d = def(u.def);
    return (
      !u.dead &&
      !u.cd &&
      u.owner === k &&
      d &&
      !d.elite &&
      u.def !== "castle" &&
      u.def !== "fort" &&
      u.def !== "guardian"
    );
  });
}
function battleAt(at) {
  return (
    (G.battles || []).filter(function (b) {
      return !b.done && b.at === at;
    })[0] || null
  );
}
function capCastle(u) {
  return u.ofo !== undefined && u.ofo !== u.owner;
}
/* Blood Gate destinations: any space you hold that has no enemy units and is not next to an enemy space */
function bgCastles(k) {
  var s = [];
  cells.forEach(function (c, n) {
    if (c.sea || c.dungeon || !ownC(c, k)) return;
    var enemyAt = function (w) {
      var z = cells[w];
      if (z.owner && z.owner !== 9 && foe(z.owner, k)) return true;
      return G.units.some(function (u) {
        return u.at === w && !u.dead && !u.cd && u.owner !== 9 && foe(u.owner, k);
      });
    };
    if (enemyAt(n) || c.nb.some(enemyAt)) return;
    s.push(n);
  });
  return s;
}
function myCastleSpaces(k) {
  var s = [];
  G.units.forEach(function (u) {
    if (!u.dead && u.owner === k && u.def === "castle" && s.indexOf(u.at) < 0) s.push(u.at);
  });
  return s;
}
function killAll(a) {
  a.forEach(function (u) {
    u.dead = true;
  });
  purge();
}
function getFoot(k, at, n) {
  var a = footAt(k, at);
  return a.length >= n ? a.slice(0, n) : null;
}
function drawBlood(k, n) {
  var C = ensureCards(),
    got = 0,
    bd = C.deck[k];
  for (var i = 0; i < n; i++) {
    if (C.hand[k].length >= hmax(k)) {
      log(F[k].name + "’s hand is full.");
      break;
    }
    var find = function () {
        for (var j = C.pile[k].length - 1; j >= 0; j--) {
          var c = cardById(C.pile[k][j]);
          if (c && c.deck === bd) return j;
        }
        return -1;
      },
      j = find();
    if (j < 0 && C.disc[k].length) {
      C.pile[k] = shuffleArr(C.pile[k].concat(C.disc[k]));
      C.disc[k] = [];
      j = find();
    }
    if (j < 0) {
      log(F[k].name + " has no more Blood cards to draw.");
      break;
    }
    C.hand[k].push(C.pile[k].splice(j, 1)[0]);
    got++;
  }
  return got;
}
function transform(u, to, rounds) {
  var d = def(to);
  u.def = to;
  u.hp = d.hp;
  u.left = d.move;
  if (rounds) u.rv = { r: rounds, t: G.turn + 2 };
}
function unTransform(u) {
  delete u.rv;
  carriedBy(u.id).forEach(function (c) {
    c.on = 0;
    if (cells[c.at].sea && !kw(c, "flying")) {
      c.dead = true;
      log("A unit carried by a transformed unit is lost at sea as it reverts.");
    }
  });
  u.def = "foot";
  u.hp = 1;
  u.left = 0;
  u.on = 0;
  if (cells[u.at] && cells[u.at].sea) {
    var t = G.units.filter(function (x) {
      return !x.dead && x !== u && x.owner === u.owner && x.at === u.at && kw(x, "transportation") && freeCap(x) > 0;
    })[0];
    if (t) u.on = t.id;
    else {
      u.dead = true;
      log("A transformed unit reverts to a foot soldier at sea and drowns.");
      return;
    }
  }
  log("A transformed unit reverts to a foot soldier.");
}
function revertTransforms() {
  G.units.forEach(function (u) {
    if (u.rv && G.turn >= u.rv.t) unTransform(u);
  });
  purge();
}
function tickTransforms(us) {
  us.forEach(function (u) {
    if (u.dead || !u.rv) return;
    u.rv.r--;
    if (u.rv.r <= 0) {
      unTransform(u);
      b_log_hook(u);
    }
  });
}
function b_log_hook(u) {}
function freshMeat() {
  var f = ensureFx(),
    fmat = [];
  [1, 2, 3, 4].forEach(function (k) {
    if (!(f.fresh[k] > 0)) return;
    var n = 0;
    G.units.slice().forEach(function (u) {
      if (!u.dead && u.owner === k && u.def === "castle") {
        addUnit("foot", k, u.at);
        n++;
        if (fmat.indexOf(u.at) < 0) fmat.push(u.at);
      }
    });
    f.fresh[k]--;
    log(
      F[k].name +
        " gains " +
        n +
        " free foot soldier" +
        (n === 1 ? "" : "s") +
        " from Fresh Meat (" +
        f.fresh[k] +
        " draw phase" +
        (f.fresh[k] === 1 ? "" : "s") +
        " left).",
    );
  });
  if (fmat.length)
    G.cfx = {
      t: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      cid: "blood-fresh-meat",
      k: 0,
      at: fmat,
      sac: [],
      spawn: 1,
    };
}
function needFoot(k, p, n) {
  var a = getFoot(k, +p.at, n);
  return a ? "" : "You need " + n + " foot soldier" + (n === 1 ? "" : "s") + " on that space.";
}
function tUnit(k, p) {
  var u = G.units.filter(function (x) {
    return x.id === +p.uid;
  })[0];
  return u && u.owner === k && sacUnits(k).indexOf(u) >= 0 ? u : null;
}
var FX = {
  "blood-offering": function (k, p) {
    var e = needFoot(k, p, 1);
    if (e) return e;
    killAll(getFoot(k, +p.at, 1));
    var n = drawBlood(k, 2);
    log(F[k].name + " sacrifices a foot soldier and draws " + n + " Blood card" + (n === 1 ? "" : "s") + ".");
    return "";
  },
  "blood-blood-gate": function (k, p) {
    var e = needFoot(k, p, 1);
    if (e) return e;
    if (bgCastles(k).indexOf(+p.to) < 0)
      return "Pick one of your spaces that isn\u2019t next to an enemy space.";
    if (+p.to === +p.at) return "Pick a different space.";
    var at = +p.at,
      gone = getFoot(k, at, 1)[0];
    var grp = G.units.filter(function (u) {
      return (
        !u.dead &&
        !u.cd &&
        u.owner === k &&
        u.at === at &&
        u !== gone &&
        u.def !== "castle" &&
        u.def !== "fort" &&
        !isSeaU(u)
      );
    });
    gone.dead = true;
    grp.forEach(function (u) {
      u.at = +p.to;
      u.on = 0;
      u.left = 0;
    });
    purge();
    log(
      F[k].name +
        " opens a Blood Gate: " +
        grp.length +
        " unit" +
        (grp.length === 1 ? "" : "s") +
        " teleport to " +
        cells[+p.to].name +
        ".",
    );
    return "";
  },
  "blood-sacrificial-pact": function (k, p) {
    var at = +p.at,
      b = battleAt(at),
      n = Math.max(1, Math.min(10, Math.floor(+p.n || 0)));
    if (!b) return "There is no unresolved battle on that space.";
    var e = needFoot(k, p, n);
    if (e) return e;
    var fs = getFoot(k, at, n),
      rolls = fs.map(function (u) {
        return { u: u, r: 6, v: 6, hit: true, o: k };
      }),
      oc = CTX;
    CTX = b;
    var res,
      ohx = b.hx,
      orx = b.rx;
    try {
      oocRun(at, "Sacrificial Pact at " + cells[at].name, { id: -1, owner: k, at: at }, "🩸", function (cx) {
        b.hx = cx.hx;
        b.rx = cx.rx;
        res = applyHits(b, rolls);
      });
    } finally {
      b.hx = ohx;
      b.rx = orx;
    }
    if (!res) res = applyHits(b, rolls);
    rep(b, "Sacrificial Pact", rolls, res);
    killAll(fs);
    settle(b);
    CTX = oc;
    log(
      F[k].name +
        " sacrifices " +
        n +
        " foot soldier" +
        (n === 1 ? "" : "s") +
        " for " +
        n +
        " hit" +
        (n === 1 ? "" : "s") +
        " at " +
        cells[at].name +
        ".",
    );
    return "";
  },
  "blood-boiling-blood": function (k, p) {
    var b = battleAt(+p.at);
    if (!b) return "There is no unresolved battle on that space.";
    var e = needFoot(k, p, 1);
    if (e) return e;
    killAll(getFoot(k, +p.at, 1));
    (b.mods = b.mods || []).push({ o: k, v: 1 });
    b.log.push(F[k].name + " sacrifices a foot soldier: allied units get +1 for 1 combat round.");
    log(F[k].name + " casts Boiling Blood at " + cells[+p.at].name + ".");
    return "";
  },
  "blood-blinding-blood": function (k, p) {
    var b = battleAt(+p.at);
    if (!b) return "There is no unresolved battle on that space.";
    var e = needFoot(k, p, 1);
    if (e) return e;
    killAll(getFoot(k, +p.at, 1));
    b.mods = b.mods || [];
    b.sides.forEach(function (o) {
      if (o !== k) b.mods.push({ o: o, v: -1 });
    });
    b.log.push(F[k].name + " sacrifices a foot soldier: enemy units get -1 for 1 combat round.");
    log(F[k].name + " casts Blinding Blood at " + cells[+p.at].name + ".");
    return "";
  },
  "blood-dissolve": function (k, p) {
    var u = tUnit(k, p);
    if (!u) return "Pick a unit to sacrifice.";
    if (u.def === "foot") return "Pick a unit that isn’t a foot soldier.";
    if (cells[u.at].sea) return "The unit must be on land.";
    var c = def(u.def).cost;
    u.dead = true;
    purge();
    for (var i = 0; i < c; i++) addUnit("foot", k, u.at);
    log(
      F[k].name +
        " dissolves a unit into " +
        c +
        " foot soldier" +
        (c === 1 ? "" : "s") +
        " at " +
        cells[u.at].name +
        ".",
    );
    return "";
  },
  "blood-transmutation": function (k, p) {
    var at = +p.at,
      mix = {};
    if (p.mix && typeof p.mix === "object")
      for (var id in p.mix) {
        var c0 = Math.floor(+p.mix[id] || 0);
        if (c0 > 0) mix[id] = c0;
      }
    else mix[String(p.type)] = Math.floor(+p.n || 0);
    var tot = 0,
      cost = 0,
      ids = Object.keys(mix);
    if (!ids.length) return "Pick what to create.";
    for (var q = 0; q < ids.length; q++) {
      var d = def(ids[q]),
        c1 = mix[ids[q]];
      if (!d || d.elite || d.id === "castle" || d.id === "fort" || hasKw(d, "seaborne")) return "Pick land unit types.";
      if (c1 < 1 || c1 > 20) return "Pick how many to create.";
      tot += c1;
      cost += d.cost * c1;
    }
    if (tot > 40) return "Pick how many to create.";
    if (cells[at] && cells[at].sea) return "Pick a land space.";
    var e = needFoot(k, p, cost);
    if (e) return e.replace("You need " + cost, "You need " + cost + " (total cost of the new units) ");
    killAll(getFoot(k, at, cost));
    var parts = [];
    ids.forEach(function (x) {
      for (var i = 0; i < mix[x]; i++) addUnit(def(x).id, k, at);
      parts.push(mix[x] + " " + def(x).name + (mix[x] === 1 ? "" : "s"));
    });
    log(F[k].name + " transmutes " + cost + " foot soldiers into " + parts.join(", ") + " at " + cells[at].name + ".");
    return "";
  },
  "blood-blood-money": function (k, p) {
    var u = tUnit(k, p);
    if (!u) return "Pick a unit to sacrifice.";
    var g = 2 * def(u.def).cost;
    u.dead = true;
    purge();
    G.gold[k] += g;
    log(F[k].name + " sacrifices a unit for " + g + " gold.");
    return "";
  },
  "blood-fresh-meat": function (k, p) {
    ensureFx().fresh[k] += 3;
    log(F[k].name + " plays Fresh Meat: a free foot soldier at each castle for the next 3 draw phases.");
    return "";
  },
  "blood-arcane-awakening": function (k, p) {
    var e = needFoot(k, p, 1);
    if (e) return e;
    transform(getFoot(k, +p.at, 1)[0], "wizard", 0);
    log(F[k].name + " awakens a foot soldier into a Wizard.");
    return "";
  },
  "blood-martial-training": function (k, p) {
    var e = needFoot(k, p, 1);
    if (e) return e;
    transform(getFoot(k, +p.at, 1)[0], "fighter", 0);
    log(F[k].name + " trains a foot soldier into a Fighter.");
    return "";
  },
  "blood-monstrous-transmutation": function (k, p) {
    var e = needFoot(k, p, 1);
    if (e) return e;
    transform(getFoot(k, +p.at, 1)[0], "monster", 2);
    log(F[k].name + " turns a foot soldier into a Monster for 2 turns.");
    return "";
  },
  "blood-vaporous-transmutation": function (k, p) {
    var e = needFoot(k, p, 1);
    if (e) return e;
    if (cells[+p.at].sea) return "Pick a land space.";
    transform(getFoot(k, +p.at, 1)[0], "storm", 2);
    log(F[k].name + " turns a foot soldier into a Storm Elemental for 2 turns.");
    return "";
  },
  "blood-draconic-transmutation": function (k, p) {
    var e = needFoot(k, p, 1);
    if (e) return e;
    transform(getFoot(k, +p.at, 1)[0], "dragon", 1);
    log(F[k].name + " turns a foot soldier into a Dragon this turn.");
    return "";
  },
};
var FXSPEC = {
  "blood-offering": ["at"],
  "blood-blood-gate": ["at", "to"],
  "blood-sacrificial-pact": ["bat", "n"],
  "blood-boiling-blood": ["bat"],
  "blood-blinding-blood": ["bat"],
  "blood-dissolve": ["uid"],
  "blood-transmutation": ["at", "mix"],
  "blood-blood-money": ["uid"],
  "blood-fresh-meat": [],
  "blood-arcane-awakening": ["at"],
  "blood-martial-training": ["at"],
  "blood-monstrous-transmutation": ["at"],
  "blood-vaporous-transmutation": ["at"],
  "blood-draconic-transmutation": ["at"],
};
