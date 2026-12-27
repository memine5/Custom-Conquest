/* ===== Treasure rework: 13 row cards per player; gaining one opens a pick of option A, B or C (choice bar kind "tpick"),
   and the card becomes that option. Also the Lightning rod option of Storm Elementals. ===== */
function tpFirst(k) {
  var T = G && G.tr;
  if (!T || !T.hand[k]) return null;
  for (var i = 0; i < T.hand[k].length; i++) if (T.hand[k][i] && !T.hand[k][i].k && trow(T.hand[k][i].row)) return T.hand[k][i];
  return null;
}
function tpPick(k, e, key) {
  e.k = key;
  tSync();
  var c = tdef(key);
  log(F[k].name + " picks " + (c ? c.n : key) + " for their " + (c ? c.rn : "") + " Treasure card: " + (c ? c.t : "") );
  if (key === "noflyd") strandFix();
}
function tpOpen(k) {
  if (!G || !G.tr || !trOn()) return;
  var C = ensureCards();
  if (C.chc && C.chc[k]) return;
  var e = tpFirst(k),
    r = e && trow(e.row);
  if (!r) return;
  /* Squall needs enemy ships, and the Waking God has none */
  var sq = crOn() && r.c.k === "stship";
  if (typeof isBot === "function" && isBot(k)) {
    tpPick(k, e, [r.a.k, r.b.k, r.c.k].slice(0, sq ? 2 : 3)[Math.floor(Math.random() * (sq ? 2 : 3))]);
    return tpOpen(k);
  }
  chcOpen(k, "tpick", "💰 " + r.n, "Pick one of the " + (sq ? "two" : "three") + " options. The card becomes that option.", [
    { v: r.a.k, name: "A: " + r.a.n, tag: "Treasure card", text: r.a.t },
    { v: r.b.k, name: "B: " + r.b.n, tag: "Treasure card", text: r.b.t },
    { v: r.c.k, name: "C: " + r.c.n, tag: "Treasure card", text: r.c.t },
  ].slice(0, sq ? 2 : 3));
}
CHCRUN.tpick = function (k, o) {
  var e = tpFirst(k);
  if (!e) return "";
  tpPick(k, e, o.v);
  tpOpen(k);
  return "";
};
(function () {
  /* open the pick for every seat holding an unpicked card; Next and Ready wait for it */
  var cm = commit;
  commit = function () {
    try {
      if (G && G.tr && !G.sandbox) seatKs().forEach(tpOpen);
    } catch (e) {}
    return cm.apply(this, arguments);
  };
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    try {
      if (G && it && (it.a === "ready" || it.a === "next")) {
        var k = from || +it.as || acting,
          C = ensureCards();
        if (k && C.chc && C.chc[k] && C.chc[k].kind === "tpick") return "Pick your Treasure card option first.";
      }
    } catch (e) {}
    return a0.apply(this, arguments);
  };
  /* Lightning rod: the first hit each turn on your units next to your Storm Elemental hits it instead,
     at the end of the round. One hit per space and turn; the Storm Elemental takes it together. */
  function rodOf(t) {
    if (!t || t.dice || t.dead || neut(t) || !G.tr) return null;
    var best = null;
    G.units.forEach(function (e) {
      if (
        tType(e) === "storm" &&
        !e.dead &&
        !e.cd &&
        e.at !== t.at &&
        (e.owner === t.owner || allied(e.owner, t.owner)) &&
        tU(e, "stlr") &&
        cells[e.at].nb.indexOf(t.at) >= 0 &&
        (!best || e.id < best.id)
      )
        best = e;
    });
    return best;
  }
  var dh = dealHit;
  dealHit = function (x, t, res, amt) {
    try {
      var b = CTX;
      if (b && b.round !== undefined && !b.ss && t && amt > 0) {
        var rod = rodOf(t);
        if (rod) {
          if (!G.lrk || G.lrk.t !== G.turn) G.lrk = { t: G.turn, s: {} };
          if (!G.lrk.s[t.at]) {
            G.lrk.s[t.at] = 1;
            (b.lrq = b.lrq || []).push({ e: rod.id, a: amt, o: x && x.o ? x.o : 0 });
            log(F[rod.owner].name + "’s Storm Elemental takes the first hit on " + cells[t.at].name + ".");
            return;
          }
        }
      }
    } catch (e) {}
    return dh.apply(this, arguments);
  };
  function rodPay(b) {
    if (!b || !b.lrq || !b.lrq.length) return;
    var q = b.lrq;
    b.lrq = [];
    var res = { kill: [], cap: [] };
    q.forEach(function (h) {
      var e = G.units.filter(function (u) {
        return u.id === h.e;
      })[0];
      if (!e || e.dead) return;
      var oc = CTX;
      CTX = b;
      try {
        dh({ o: h.o, u: null }, e, res, h.a);
      } finally {
        CTX = oc;
      }
      log(F[e.owner].name + "’s Storm Elemental takes " + h.a + " stored hit" + (h.a === 1 ? "" : "s") + " from the lightning rod.");
    });
    res.kill.forEach(function (n) {
      log(n + " dies from the lightning rod.");
    });
    purge();
  }
  var fr0 = fightRound0;
  fightRound0 = function (b) {
    var r = fr0.apply(this, arguments);
    try {
      rodPay(b);
    } catch (e) {}
    return r;
  };
  var st0 = settle;
  settle = function (b) {
    try {
      rodPay(b);
    } catch (e) {}
    return st0.apply(this, arguments);
  };
})();
window.RealmTreasure = {
  tpOpen: tpOpen,
  tpFirst: tpFirst,
  tpPick: tpPick,
  TROWS: TROWS,
  TDEF: TDEF,
  tGain: tGain,
  tHas: tHas,
  tbOf: tbOf,
  tSync: tSync,
  mvOf: mvOf,
  autoHid: autoHid,
  hmax: hmax,
  tmax: tmax,
  priceFor: priceFor,
  income: income,
  kw: kw,
  rollSet: rollSet,
  fstrike: fstrike,
  holdsR: holdsR,
  sell: doTSell,
  deal: function () {
    return dealHit.apply(this, arguments);
  },
  round: function () {
    return fightRound0.apply(this, arguments);
  },
};
