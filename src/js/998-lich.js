/* ===== The Lich, elite Priest: raises your dead as Foot Soldiers, and its Cleanse shrugs off every negative status ===== */
function lichClean(u) {
  if (!u || u.at === undefined || u.dice || !G) return false;
  return G.units.some(function (p) {
    return p.def === "lich" && p.at === u.at && !p.dead && !p.cd && priAlly(p.owner, u.owner) && kw(p, "cleanse");
  });
}
(function () {
  var busy = false,
    g0 = getSt;
  getSt = function (u, n) {
    var e = g0.apply(this, arguments);
    /* Primed is the player's own Blaze of Glory, so it stays */
    if (!e || busy || n === "Primed" || !STATUS[n] || STATUS[n].kind !== "neg") return e;
    busy = true;
    try {
      return lichClean(u) ? null : e;
    } finally {
      busy = false;
    }
  };
  var m0 = maelSilenced;
  maelSilenced = function (u) {
    return m0.apply(this, arguments) && !lichClean(u);
  };
})();
/* Raising: dead units keep their dead flag after they leave the board, so every unit is remembered and checked after
   deaths. Sites where a unit leaves without dying (fusing, summons expiring) set u.lrz first. */
var LCH = { g: null, seen: null, list: [], busy: false };
function lichTrack(u) {
  if (LCH.g !== G) {
    LCH.g = G;
    LCH.seen = new WeakSet();
    LCH.list = [];
  }
  if (u && !LCH.seen.has(u)) {
    LCH.seen.add(u);
    LCH.list.push(u);
  }
}
/* where the raised Foot Soldier goes: the Lich's space, or the capital while the Lich is at sea */
function lichHome(l) {
  var c = cells[l.at];
  if (!c.sea || walkSea(l.at, l.owner)) return l.at;
  return myCastleSpaces(l.owner).filter(function (n) {
    return cells[n].cap === l.owner;
  })[0];
}
/* Corruption: a corrupted Lich raises each fallen minion above a Shade, and each champion, as one Shade in its own space */
function lichShade(u) {
  if (!u.chm && ["cr-lurker", "cr-watcher", "cr-hulk", "cr-wyrm"].indexOf(u.def) < 0) return;
  var l = G.units.filter(function (x) {
    return x.def === "lich" && x.owner === CRS && x.chm && !x.dead && !x.cd;
  })[0];
  if (!l) return;
  var s = crSpawn("cr-shade", l.at, 1),
    b = bAt(l.at);
  if (b && !b.done && (b.rs || b.round > 0))
    s.forEach(function (x) {
      x.wait = b.round + 1;
    });
  crFx({ k: "rise", at: [l.at] });
  log("💀 " + crChName(l.chm) + " raises a Shade at " + cells[l.at].name + ".");
}
function lichSweep() {
  if (!G || !G.units || LCH.busy || NET.role === "guest") return;
  LCH.busy = true;
  try {
    lichTrack(null);
    G.units.forEach(lichTrack);
    var dead = LCH.list.filter(function (u) {
      return u.dead;
    });
    LCH.list = LCH.list.filter(function (u) {
      return !u.dead;
    });
    dead.forEach(function (u) {
      if (u.lrz) return;
      u.lrz = 1;
      if (crOn() && u.owner === CRS && !u.ph) {
        lichShade(u);
        return;
      }
      if (u.dice || u.ph || !u.owner || noSeat(u.owner) || u.def === "foot" || u.def === "fort" || isCastle(u)) return;
      var l = G.units.filter(function (x) {
        return x.def === "lich" && x.owner === u.owner && !x.dead && !x.cd;
      })[0];
      if (!l) return;
      var at = lichHome(l);
      if (at === undefined) return;
      var s = addUnit("foot", u.owner, at),
        b = (G.battles || []).filter(function (x) {
          return x.at === at && !x.done && (x.rs || x.round > 0);
        })[0];
      if (b) s.wait = b.round + 1;
      var d = def(u.def);
      log("💀 The Lich raises " + F[u.owner].name + "’s " + (d ? d.name : "unit") + " as a Foot Soldier at " + cells[at].name + ".");
      G.fx = G.fx || {};
      G.fx.rcq = (G.fx.rcq || []).concat([{ id: G.nid++, at: at, def: "foot", o: u.owner, ab: abNote("lich", { at: l.at, o: l.owner, d: l.def, to: [at] }) }]).slice(-8);
    });
  } finally {
    LCH.busy = false;
  }
}
(function () {
  var a0 = addUnit;
  addUnit = function () {
    var u = a0.apply(this, arguments);
    lichTrack(u);
    return u;
  };
  var p0 = purge;
  purge = function () {
    /* anything already on the board is remembered before it can be removed */
    if (G && G.units && NET.role !== "guest") G.units.forEach(lichTrack);
    var r = p0.apply(this, arguments);
    lichSweep();
    return r;
  };
  var c0 = commit;
  commit = function () {
    lichSweep();
    return c0.apply(this, arguments);
  };
  var n0 = nextPhase;
  nextPhase = function () {
    lichSweep();
    var r = n0.apply(this, arguments);
    lichSweep();
    return r;
  };
})();
window.RealmLich = {
  clean: lichClean,
  sweep: lichSweep,
  has: function (u, n) {
    return hasSt(u, n);
  },
};
