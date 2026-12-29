/* ===== The Priest (Mend, Cleanse) and the guardian keyword Scary ===== */
function priAlly(a, b) {
  return a === b || (allied(a, b));
}
function priHas(x, k) {
  return !x.dead && !x.cd && kw(x, k);
}
/* Cleanse: an allied unit with Cleanse in the unit's space keeps its move and rolls from being lowered */
function priClean(u) {
  if (!u || u.at === undefined || !G) return false;
  for (var i = 0; i < G.units.length; i++) {
    var p = G.units[i];
    if (p.at === u.at && !p.dice && priAlly(p.owner, u.owner) && priHas(p, "cleanse")) {
      /* asked during a roll only when something would lower it: the ability works (998-ability-battle) */
      if (ABROLL) abB("cleanse", p, u);
      return true;
    }
  }
  return false;
}
/* Mend: one d6 per side and combat round (five on a d10 with the Lich, one more with Field medics), on the first other allied units that would die */
function priMend(t) {
  var b = CTX;
  if (!b || (G.battles || []).indexOf(b) < 0 || noSeat(t.owner)) return false;
  var ps = inB(b).filter(function (p) {
    return p !== t && !p.dice && p.hp > 0 && priAlly(p.owner, t.owner) && priHas(p, "mend");
  });
  if (!ps.length) return false;
  var lich = ps.some(function (p) {
      return p.def === "lich";
    }),
    side = ps[0].owner,
    key = G.turn + ":" + b.round,
    max =
      (lich ? 5 : 1) +
      (ps.some(function (p) {
        return tType(p) === "priest" && tU(p, "pmed");
      })
        ? 1
        : 0);
  b.mend = b.mend || {};
  var m = b.mend[side] && b.mend[side].k === key ? b.mend[side] : (b.mend[side] = { k: key, n: 0 });
  if (m.n >= max) return false;
  m.n++;
  var roll = 1 + Math.floor(Math.random() * (lich ? 10 : 6)),
    bonus = Math.min(5, ps.length - 1),
    ok = roll + bonus >= 6;
  var msg =
    F[side].name +
    (lich ? "’s Lich tries to Mend a " : "’s Priest tries to Mend a ") +
    def(t.def).name +
    ": rolls " +
    roll +
    (bonus ? " +" + bonus : "") +
    (ok ? ". It survives." : ". It dies.");
  (b.log = b.log || []).push(msg);
  log("✨ " + msg);
  abB("mend", ps[0], t, 2, ok ? 0 : 1);
  return ok;
}
/* Warding prayer: all hits of the first damage from outside a battle on a Priest's group each turn are stopped.
   Every card, trap and surge deals its damage inside oocRun, so that call marks one attack. */
var PRIOOC = 0;
function priWard(t) {
  if (!PRIOOC || !t || t.at === undefined) return false;
  var at = t.at,
    w = (G.pward = G.pward || {});
  var side = null;
  G.units.forEach(function (p) {
    if (side !== null || p.at !== at || p.dice || !priAlly(p.owner, t.owner) || p.dead || p.cd) return;
    if (tType(p) !== "priest" || !tU(p, "pward") || hasSt(p, "Silenced")) return;
    side = p.owner;
  });
  if (side === null) return false;
  var key = at + ":" + side,
    e = w[key];
  if (e && e.t === G.turn) return e.a === PRIOOC;
  w[key] = { t: G.turn, a: PRIOOC };
  log("🛡️ " + F[side].name + "’s Priest wards the group at " + cells[at].name + ".");
  return true;
}
(function () {
  var o0 = oocRun;
  oocRun = function () {
    var was = PRIOOC;
    PRIOOC = G.pwn = (G.pwn || 0) + 1;
    try {
      return o0.apply(this, arguments);
    } finally {
      PRIOOC = was;
    }
  };
  var h0 = dealHit0;
  dealHit0 = function (x, t, res, amt) {
    if (priWard(t)) return;
    return h0.apply(this, arguments);
  };
})();
/* Scary: enemy units in a battle with a Scary guardian get -1 to attack rolls (once, however many guardians) */
(function () {
  var r0 = rollSet;
  rollSet = function (b, us) {
    var out = r0.apply(this, arguments);
    try {
      var sc = inB(b).filter(function (g) {
        return g.hp > 0 && !g.dead && kw(g, "scary");
      });
      if (sc.length)
        out.forEach(function (x) {
          if (!x.u) return;
          var hit = sc.some(function (g) {
            return g !== x.u && foe(g.owner, x.u.owner);
          });
          if (hit && !priClean(x.u)) {
            x.v -= 1;
            x.hit = x.v >= RULES.hit;
          }
        });
    } catch (e) {}
    return out;
  };
})();
window.RealmPriest = {
  clean: priClean,
  mend: priMend,
  ooc: function (fn) {
    oocRun(0, "test", { id: -1, owner: 9, at: 0 }, null, fn);
  },
  setCtx: function (b) {
    CTX = b;
  },
  roll: function (b, us) {
    return rollSet(b, us);
  },
  die: function (b, u, f) {
    return madTier(b, u, f);
  },
  mv: function (u) {
    return mvOf(u);
  },
  hit: function (b, src, t) {
    var c = CTX;
    CTX = b;
    dealHit0({ u: src, o: src.owner, v: 9 }, t, { kill: [], cap: [] }, 1);
    CTX = c;
  },
};
