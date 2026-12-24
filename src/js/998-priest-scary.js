/* ===== The Priest (Mend, Cleanse) and the guardian keyword Scary ===== */
function priAlly(a, b) {
  return a === b || (a !== 9 && b !== 9 && allied(a, b));
}
function priHas(x, k) {
  return !x.dead && !x.cd && hasKw(def(x.def), k) && !hasSt(x, "Silenced");
}
/* Cleanse: an allied Priest in the unit's space keeps its move and rolls from being lowered */
function priClean(u) {
  if (!u || u.at === undefined || !G) return false;
  return G.units.some(function (p) {
    return p.at === u.at && p.def === "priest" && priAlly(p.owner, u.owner) && priHas(p, "cleanse");
  });
}
/* Mend: one d6 per side and combat round, on the first other allied unit that would die */
function priMend(t) {
  var b = CTX;
  if (!b || (G.battles || []).indexOf(b) < 0 || t.owner === 9) return false;
  var ps = inB(b).filter(function (p) {
    return p !== t && p.def === "priest" && p.hp > 0 && priAlly(p.owner, t.owner) && priHas(p, "mend");
  });
  if (!ps.length) return false;
  var side = ps[0].owner,
    key = G.turn + ":" + b.round;
  b.mend = b.mend || {};
  if (b.mend[side] === key) return false;
  b.mend[side] = key;
  var roll = 1 + Math.floor(Math.random() * 6),
    bonus = Math.min(5, ps.length - 1),
    ok = roll + bonus >= 6;
  var msg =
    F[side].name +
    "’s Priest tries to Mend a " +
    def(t.def).name +
    ": rolls " +
    roll +
    (bonus ? " +" + bonus : "") +
    (ok ? ". It survives." : ". It dies.");
  (b.log = b.log || []).push(msg);
  log("✨ " + msg);
  return ok;
}
/* Scary: enemy units in a battle with a Scary guardian get -1 to attack rolls (once, however many guardians) */
(function () {
  var r0 = rollSet;
  rollSet = function (b, us) {
    var out = r0.apply(this, arguments);
    try {
      var sc = inB(b).filter(function (g) {
        return g.gk === "scary" && g.hp > 0 && !g.dead && !hasSt(g, "Silenced");
      });
      if (sc.length)
        out.forEach(function (x) {
          if (!x.u || priClean(x.u)) return;
          var hit = sc.some(function (g) {
            return g !== x.u && foe(g.owner, x.u.owner);
          });
          if (hit) {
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
