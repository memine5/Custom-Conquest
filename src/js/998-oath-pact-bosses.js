/* ===== Request ID: bosses for the Oath and Pact decks =====
   The tables (BOSSPOOL, BOSSKWS/BOSSKW/BOSSPW, BOSSWB, BAIDESC) hold the text. This module holds the behaviour:
   Vow (u.vw = the kingdom it fights), Fey glamour (Hexed group each combat round), Dawn's judgement (Divine Intervention's strike at round 5),
   Patron's demand (G.bs.pd = Demands with a Bane only), the AI, and the Trophy cards Oathkeeper's Scales and Fae Contract. */
function opSeatsIn(L, side) {
  var s = [];
  side = side || 9;
  G.units.forEach(function (x) {
    if (x.dead || x.cd || x.ph || x.stow || !bossFoe(side, x.owner)) return;
    if (L.cells.indexOf(x.at) >= 0 && s.indexOf(x.owner) < 0) s.push(x.owner);
  });
  return s;
}
/* ---- Vow: each turn the boss swears to fight one kingdom ---- */
(function () {
  var nt = bossNewTurn;
  bossNewTurn = function () {
    nt.apply(this, arguments);
    try {
      bossLiving("vow").forEach(function (e) {
        var L = e[0],
          u = e[1],
          q = u.ch || 0;
        if (!q) {
          var ss = opSeatsIn(L, bossSide(u));
          q = ss.length ? ss[Math.floor(Math.random() * ss.length)] : 0;
        }
        u.vw = q;
        if (q) log("🛡️ " + L.nm + " vows to fight " + F[q].name + ".");
        if (q) abNote("vow", { at: u.at, o: u.owner, d: u.def, q: q });
      });
      opDemands();
    } catch (e) {}
  };
  var k0 = kw;
  kw = function (u, k) {
    var r = k0.apply(this, arguments);
    if (r || k !== "powerful attack" || !u || !u.vw || !isBoss(u) || !CTX || CTX.at !== u.at) return r;
    try {
      return G.units.some(function (x) {
        return x.owner === u.vw && x.at === u.at && !x.dead && !x.cd;
      });
    } catch (e) {}
    return r;
  };
})();
/* ---- Fey glamour and Dawn's judgement ---- */
(function () {
  function glamour(b) {
    if (!G || !G.bs || !b || b.fgr === b.round) return;
    var u = bossAliveAt(b.at, "fey glamour");
    if (!u) return;
    b.fgr = b.round;
    var by = {};
    G.units.forEach(function (x) {
      if (x.at === b.at && !x.dead && !x.cd && bossFoe(bossSide(u), x.owner) && !x.dice) (by[x.owner] = by[x.owner] || []).push(x);
    });
    var ks = Object.keys(by);
    if (!ks.length) return;
    var q = +ks[Math.floor(Math.random() * ks.length)];
    by[q].forEach(function (x) {
      setSt(x, "Hexed", G.turn);
      abB("glamour", u, x, 0, 0, b);
    });
    log("🧚 " + BOSSPOOL[BOSSDEFS[u.def].bi].name + " hexes " + F[q].name + "’s group at " + cells[b.at].name + ".");
  }
  var f0 = fightRound0;
  fightRound0 = function (b) {
    try {
      glamour(b);
    } catch (e) {}
    return f0.apply(this, arguments);
  };
  var f1 = fightRound;
  fightRound = function (b) {
    try {
      glamour(b);
    } catch (e) {}
    var r = f1.apply(this, arguments);
    try {
      if (b && b.round >= 5 && !b.dj) {
        var u = G.units.filter(function (x) {
          return x.at === b.at && !x.dead && !x.cd && isBoss(x) && bwk(x, "dawn's judgement");
        })[0];
        if (u) {
          b.dj = 1;
          var ss = [];
          G.units.forEach(function (x) {
            if (x.at === b.at && !x.dead && !x.cd && bossFoe(bossSide(u), x.owner) && ss.indexOf(x.owner) < 0) ss.push(x.owner);
          });
          if (ss.length) {
            log("🛡️ Dawn’s judgement falls on " + cells[b.at].name + ".");
            var each = Math.ceil(20 / ss.length);
            ss.forEach(function (q) {
              abOoc({ a: "judgement", w: 1, o: u.owner, d: u.def }, function () {
                trapHit({ o: bossSide(u), t: "s-star" }, b.at, q, each);
              });
            });
          }
        }
      }
    } catch (e) {}
    return r;
  };
})();
/* ---- Patron's demand: G.bs.pd = [{k, id, x, t0, end, n, ch}], counted by the Pact counters (paEv), a Bane only when failed ---- */
function opPd() {
  G.bs.pd = G.bs.pd || [];
  return G.bs.pd;
}
function opHasDem(k) {
  return opPd().some(function (d) {
    return d.k === k;
  });
}
function opPost(k, why) {
  if (!k || opHasDem(k)) return null;
  var ids = paShuffle(
      PADEMANDS.map(function (x) {
        return x.id;
      }),
    ),
    d = null;
  for (var i = 0; i < ids.length && !d; i++) {
    var df = paDef(ids[i]),
      x = df.roll(k);
    if (x) d = { k: k, id: df.id, x: x, t0: G.turn, end: G.turn + df.turns - 1, n: 0, ch: why };
  }
  if (!d) return null;
  opPd().push(d);
  paTurnMark(k);
  log("🧚 The Archfey Patron makes a Demand of " + F[k].name + ": " + paDemText(d) + " (failing it brings a Bane, meeting it gains nothing).");
  return d;
}
function opDemands() {
  bossLiving("fey glamour").forEach(function (e) {
    var L = e[0],
      u = e[1];
    if (u.ch && G.turn % 2 === 0) opPost(u.ch, "chase");
    if (bwk(u, "patron's demand")) {
      var qs = opSeatsIn(L, bossSide(u)).filter(function (q) {
        return opPost(q, "lair");
      });
      if (qs.length) abNote("demand", { at: u.at, o: u.owner, d: u.def, qs: qs });
    }
  });
}
(function () {
  var po = paOn;
  paOn = function (k) {
    return po.apply(this, arguments) || !!(G && G.bs && G.bs.pd && G.bs.pd.some(function (d) {
      return d.k === k;
    }));
  };
  var pe = paEv;
  paEv = function (k, type, by, extra) {
    var r = pe.apply(this, arguments);
    try {
      if (G && G.bs && G.bs.pd)
        G.bs.pd.forEach(function (d) {
          var df = d.k === k && paDef(d.id);
          if (df && df.on) df.on(d, type, by === undefined ? 1 : by, extra);
        });
    } catch (e) {}
    return r;
  };
  var np = nextPhase;
  nextPhase = function () {
    try {
      if (G && G.bs && G.bs.pd && G.bs.pd.length && PH[G.ph] === "Income") opSettle();
    } catch (e) {}
    return np.apply(this, arguments);
  };
})();
function opSettle() {
  var left = [];
  opPd().forEach(function (d) {
    var k = d.k,
      df = paDef(d.id);
    paTurnMark(k);
    if (df && df.chk(d)) {
      log("🧚 " + F[k].name + " meets the Archfey Patron’s Demand (" + paDemText(d) + "). It is satisfied.");
      return;
    }
    if (G.turn < d.end) {
      left.push(d);
      return;
    }
    var b = PABOONS[Math.floor(Math.random() * PABOONS.length)];
    log("🧚 " + F[k].name + " fails the Archfey Patron’s Demand (" + paDemText(d) + ") and suffers the Bane of " + b[1] + ".");
    PAEFF[b[0]].bane(k);
  });
  G.bs.pd = left;
}
/* ---- Trophy cards ---- */
/* Oathkeeper's Scales: units of o that retreated from a battle against the holder's units take one hit */
function opScales(b, o, mv) {
  if (!G || !G.bs || !mv.length || mv[0].at === b.at) return;
  var hold = seatKs().filter(function (k) {
    return (
      trophyHas(k, "oath") &&
      foe(k, o) &&
      G.units.some(function (x) {
        return x.owner === k && x.at === b.at && !x.dead && !x.cd;
      })
    );
  })[0];
  if (!hold) return;
  log("🏆 Oathkeeper’s Scales: " + F[o].name + "’s retreating units take a hit.");
  trapHit({ o: hold, t: "s-star" }, mv[0].at, o, 1);
}
(function () {
  var dr = doRetreat;
  doRetreat = function (b, o) {
    var mv = [];
    try {
      mv = movers(b, o).slice();
    } catch (e) {}
    var r = dr.apply(this, arguments);
    try {
      if (!r) opScales(b, o, mv);
    } catch (e) {}
    return r;
  };
  var ASK = { step: 1, tier: 1, gift: 1, hedge: 1, turn: 1, veil: 1, fortune: 1, hush: 1 };
  var dp = drawPhase;
  drawPhase = function () {
    var r = dp.apply(this, arguments);
    try {
      if (G && G.bs && G.turn >= 3 && G.turn % 3 === 0)
        seatKs().forEach(function (k) {
          if (isOff(k) || !trophyHas(k, "pact")) return;
          var ids = PABOONS.filter(function (b) {
            return !ASK[b[0]];
          });
          var b = ids[Math.floor(Math.random() * ids.length)],
            old = PAIMM;
          PAIMM = 1;
          try {
            PAEFF[b[0]].boon(k);
          } finally {
            PAIMM = old;
          }
          log("🏆 Fae Contract: " + F[k].name + " gains the Boon of " + b[1] + ".");
        });
    } catch (e) {}
    return r;
  };
})();
/* ---- the AI ---- */
(function () {
  BAI.oath = {
    lair: function (L, u, c) {
      var t = u.vw ? baiPick(baiGroups(c.inb, u.vw), c, "near") : null;
      return t ? { goal: t.at } : { goal: u.at };
    },
    chase: function (L, u, q, goal) {
      u.vw = q;
      var foeAt = {};
      baiGroups(null, null).forEach(function (g) {
        if (g.us[0].owner !== q) foeAt[g.at] = 1;
      });
      return {
        go: true,
        ok: function (n) {
          return !foeAt[n] || n === goal;
        },
      };
    },
  };
  BAI.pact = {
    lair: function (L, u, c) {
      var t = baiPick(baiGroups(c.inb), c, "weak");
      return { goal: t ? t.at : L.mid };
    },
    chase: function () {
      return null;
    },
  };
})();
/* the Demand the Archfey Patron made of the viewer, shown by the hand */
(function () {
  var rh = renderHandBar;
  renderHandBar = function () {
    var r = rh.apply(this, arguments);
    try {
      var H = document.getElementById("handbar"),
        old = document.getElementById("bossdem");
      if (old) old.remove();
      var k = typeof acting === "number" ? acting : 0,
        d = G && G.bs && G.bs.pd && G.bs.pd.filter(function (x) {
          return x.k === k;
        })[0];
      if (!H || !d) return r;
      var b = document.createElement("div");
      b.id = "bossdem";
      b.className = "bossdem";
      b.textContent = "🧚 Patron’s Demand: " + paDemText(d) + " Fail it and suffer a Bane. Meeting it gains nothing.";
      H.appendChild(b);
    } catch (e) {}
    return r;
  };
})();
window.RealmOathPactBosses = {
  newTurn: function () { return bossNewTurn(); },
  post: opPost,
  settle: opSettle,
  demands: opDemands,
  pd: function () { return opPd(); },
  fight: function (b) { return fightRound(b); },
  scales: opScales,
  draw: function () { return drawPhase(); },
  logs: function () { return logs; },
};
