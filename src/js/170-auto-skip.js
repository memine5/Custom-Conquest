/* ===== Auto-skip phases nobody can act in ===== */
var AUTOSKIP = 0;
function cardsFor(ph) {
  if (G.noCards || !G.cards) return false;
  var C = G.cards;
  return actSeats().some(function (k) {
    return (C.hand[k] || []).concat((C.th && C.th[k]) || []).some(function (id) {
      var c = id && cardById(id);
      return !!c && c.phase === ph;
    });
  });
}
function canMoveAny() {
  return actSeats().some(function (k) {
    var seen = {};
    return G.units.some(function (u) {
      if (u.dead || u.cd || u.owner !== k || !(u.left > 0) || u.on || seen[u.at + ":" + u.def]) return false;
      seen[u.at + ":" + u.def] = 1;
      var m = {};
      m[u.id] = true;
      var r = computeReach(m, k);
      return !!r && Object.keys(r.dist).length > 0;
    });
  });
}
function canBuyAny() {
  var ds = roster().filter(function (d) {
    return !d.elite && d.cost > 0;
  });
  return actSeats().some(function (k) {
    if (
      !castlesOf(k).length &&
      !G.units.some(function (u) {
        return u.owner === k && !u.dead && kw(u, "place pieces");
      })
    )
      return false;
    var lo = Math.min.apply(
      null,
      ds.map(function (d) {
        return priceFor(d, k);
      }),
    );
    if (G.gold[k] >= lo) return true;
    return G.elites && G.art[k] > 0 && G.gold[k] >= RULES.promoGold && !hasElite(k);
  });
}
function phaseIdle() {
  if (!G || G.ph === 0 || G.autoSkip === false) return false;
  if (G.win && G.win.over) return false;
  var ph = PH[G.ph];
  if (cardsFor(ph)) return false;
  if (ph === "Move") return !canMoveAny();
  if (ph === "Combat")
    return !(G.battles || []).some(function (b) {
      return !xDone(b) || b.rs;
    });
  if (ph === "Recruit")
    return (
      !canBuyAny() &&
      !G.units.some(function (u) {
        return u.fl === G.turn && u.left > 0 && !u.dead;
      })
    );
  if (ph === "Draw") {
    var C2 = G.cards;
    return !(
      C2 &&
      !G.noCards &&
      actSeats().some(function (k) {
        return (C2.hand[k] || []).length && !(C2.dsc && C2.dsc[k] === G.turn);
      })
    );
  }
  return ph === "Conquest" || ph === "Income";
}
function autoSkip() {
  if (AUTOSKIP >= 7 || !phaseIdle()) return;
  AUTOSKIP++;
  try {
    log("Nobody can act in the " + PH[G.ph] + " phase, so it ends automatically.");
    nextPhase();
  } finally {
    AUTOSKIP--;
  }
}
