/* ===== Pact deck (Request HU), part 3: the 16 card effects. ===== */
STATUS.Hexed = { ic: "🌹", kind: "neg", t: "Rolls with -1 (d6 rolls excepted) and units attacking it roll with +1." };
/* pa_mode and pa_pl are tiles, not spaces: only pa_en2 is a click on the map */
SPACEK.push("pa_en2");
OPTPK.pa_en2 = 1;
OPTPK.pa_mode = 0;
OPTPK.pa_pl = 0;
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    if (kind === "pa_en2") {
      if (!paSt(k).split) return true;
      var first = P && P.ch_en !== undefined && P.ch_en !== "" ? +P.ch_en : -1;
      var tmp = [];
      o2(k, "ch_en", id, P, tmp);
      tmp.forEach(function (x) {
        if (x[0] !== first) o.push(x);
      });
      return true;
    }
    if (kind === "pa_mode") {
      o.push(["gold", "Gain 15g", "Gain 15g."]);
      o.push(["draw", "Draw 2 Event cards", "Draw 2 Event cards."]);
      return true;
    }
    if (kind === "pa_pl") {
      seatKs().forEach(function (s) {
        if (s !== k && !noSeat(s) && !isOff(s)) o.push([s, F[s].name, "Look at their hand."]);
      });
      return true;
    }
    return o2(k, kind, id, P, o);
  };
  var w0 = fxWhyNot;
  fxWhyNot = function (kind, id, n) {
    if (kind === "pa_en2") return paSt(typeof acting === "number" ? acting : 0).split ? "Choice (optional, Echoing Bolt): a second space with enemy units." : "Play Echoing Bolt first to pick a second space.";
    if (kind === "pa_mode") return "Choice: gold or cards.";
    if (kind === "pa_pl") return "Choice: another player.";
    return w0(kind, id, n);
  };
})();
function paFxId(n) {
  return paId(n);
}
/* the picture size of a card that grows with its amount: tier 1 Small, 2 Medium, 3 Big; at = the spaces it plays on; x = the amount */
function paSize(id, tier, at, x) {
  if (G && G.cfxNext && G.cfxNext.cid === id) {
    G.cfxNext.tier = tier;
    G.cfxNext.at = at;
    G.cfxNext.x = x;
  }
}
/* the secret Wicked Reflection is shown when it deals its hits back: one picture and sound on the battle's space */
function paReveal(k, rb) {
  G.cfxNext = { cid: paFxId("Wicked Reflection"), at: [rb.at], aff: [], sac: [], q: {}, grp: null, x: { h: rb.n, later: 1 }, tier: 0 };
  annCard(k, paFxId("Wicked Reflection"), true);
}
function paBlastHits(k, s) {
  return Math.min(10, 1 + s.met + (s.pbank || 0));
}
FX[paFxId("Seal the Bargain")] = function (k) {
  var s = paSt(k);
  if (s.on) return "The Pact is already sworn.";
  s.on = 1;
  log("🌹 " + F[k].name + " swears the Pact. The Fae Patron is listening.");
  if (G && PH[G.ph] === "Draw") paStartTurn(k);
  return "";
};
FXSPEC[paFxId("Seal the Bargain")] = [];
FX[paFxId("Eldritch Blast")] = function (k, p) {
  var e = paNeed(k);
  if (e) return e;
  var s = paSt(k),
    n = +p.ch_en,
    n2 = p.pa_en2 !== undefined && p.pa_en2 !== "" ? +p.pa_en2 : -1;
  if (!cells[n] || !chFoes(k, n).length) return "Pick a space with enemy units.";
  if (n2 >= 0) {
    if (!s.split) return "Play Echoing Bolt first to pick a second space.";
    if (n2 === n || !cells[n2] || !chFoes(k, n2).length) return "Pick a different second space with enemy units.";
  }
  var h = paBlastHits(k, s),
    each = n2 >= 0 ? Math.max(1, Math.ceil(h / 2)) : h;
  s.pbank = 0;
  if (n2 >= 0) s.split = 0;
  var lk = csLook();
  chHits(k, n, each, "pa-blast");
  if (n2 >= 0) chHits(k, n2, each, "pa-blast");
  paSize(paFxId("Eldritch Blast"), each >= 6 ? 3 : each >= 3 ? 2 : 1, n2 >= 0 ? [n, n2] : [n], { h: each, later: n2 >= 0 ? 1 : 0 });
  /* the new scene of two bolts at once is that of the Echoing Bolt */
  if (n2 >= 0) csNoteHits(csNote(paFxId("Echoing Bolt"), k, n, { to: n2, x: { h: each } }), lk);
  log("🌹 " + F[k].name + "’s Eldritch Blast hits " + cells[n].name + (n2 >= 0 ? " and " + cells[n2].name : "") + " " + each + " time" + (each === 1 ? "" : "s") + (n2 >= 0 ? " each" : "") + ".");
  return "";
};
FXSPEC[paFxId("Eldritch Blast")] = ["ch_en", "pa_en2"];
FX[paFxId("Hex")] = function (k, p) {
  var e = paNeed(k);
  if (e) return e;
  var n = +p.ch_en,
    us = cells[n] ? chFoes(k, n) : [];
  if (!us.length) return "Pick a space with enemy units.";
  us.forEach(function (u) {
    setSt(u, "Hexed", G.turn + 1);
  });
  log("🌹 " + F[k].name + " hexes the group at " + cells[n].name + " until the end of next turn.");
  return "";
};
FXSPEC[paFxId("Hex")] = ["ch_en"];
FX[paFxId("Honeyed Terms")] = function (k, p) {
  var e = paNeed(k);
  if (e) return e;
  var s = paSt(k);
  if (p.pa_mode !== "gold" && p.pa_mode !== "draw") return "Choose gold or cards.";
  if (p.pa_mode === "gold") {
    G.gold[k] += 15;
    log("🌹 " + F[k].name + " takes Honeyed Terms and gains 15g.");
  } else {
    var n = drawFor(k, 2);
    log("🌹 " + F[k].name + " takes Honeyed Terms and draws " + n + " Event card" + (n === 1 ? "" : "s") + ".");
  }
  s.two = 1;
  return "";
};
FXSPEC[paFxId("Honeyed Terms")] = ["pa_mode"];
FX[paFxId("Wicked Reflection")] = function (k, p) {
  var e = paNeed(k);
  if (e) return e;
  var n = +p.gat;
  if (!cells[n] || !chGrp(k, n).length) return "Pick a space with your units.";
  var s = paSt(k);
  s.reb = (s.reb || []).filter(function (r) {
    return r.t === G.turn && r.at !== n;
  });
  s.reb.push({ at: n, t: G.turn, n: 0 });
  plog(k, "🌹 You mark the group at " + cells[n].name + " with a Wicked Reflection.");
  return "";
};
FXSPEC[paFxId("Wicked Reflection")] = ["gat"];
FX[paFxId("Gift Unbidden")] = function (k) {
  var e = paNeed(k);
  if (e) return e;
  var s = paSt(k),
    d = s.dems.filter(function (x) {
      return x.b && x.b !== "?";
    })[0];
  if (!d) return "You need an open Demand with a chosen Boon.";
  s.dems = s.dems.filter(function (x) {
    return x !== d;
  });
  d.done = 1;
  var b = paBoon(d.b);
  log("🌹 " + F[k].name + " takes the Boon of " + b[1] + " now. The Bane comes next turn.");
  PAIMM = 1;
  try {
    PAEFF[d.b].boon(k);
  } finally {
    PAIMM = 0;
  }
  s.owed = (s.owed || []).concat([{ id: d.b, t: G.turn + 1 }]);
  return "";
};
FXSPEC[paFxId("Gift Unbidden")] = [];
FX[paFxId("Three Wishes")] = function (k) {
  var e = paNeed(k);
  if (e) return e;
  var s = paSt(k);
  if (s.nxt) return "The next Demand is already decided.";
  s.nxt = "pick";
  log("🌹 " + F[k].name + " will pick the Patron’s next Demand.");
  return "";
};
FXSPEC[paFxId("Three Wishes")] = [];
FX[paFxId("Fairy Toll")] = function (k) {
  var e = paNeed(k);
  if (e) return e;
  var s = paSt(k),
    d = s.dems.filter(function (x) {
      return !x.met;
    })[0];
  if (!d) return "You have no open Demand.";
  if (G.gold[k] < 10) return "You need 10g.";
  G.gold[k] -= 10;
  d.met = 1;
  log("🌹 " + F[k].name + " pays 10g. The Demand “" + paDemText(d) + "” counts as met.");
  return "";
};
FXSPEC[paFxId("Fairy Toll")] = [];
FX[paFxId("Unseelie Muster")] = function (k) {
  var e = paNeed(k);
  if (e) return e;
  var s = paSt(k),
    n = Math.min(50, 5 * s.met),
    at = paCapital(k);
  if (!n) return "You have not met a Demand yet.";
  if (at < 0) return "You need a capital.";
  for (var i = 0; i < n; i++) addUnit("foot", k, at);
  paSize(paFxId("Unseelie Muster"), n >= 30 ? 3 : n >= 15 ? 2 : 1, [at], { u: n });
  log("🌹 " + F[k].name + " calls " + n + " Foot Soldiers out of the briars at " + cells[at].name + ".");
  return "";
};
FXSPEC[paFxId("Unseelie Muster")] = [];
FX[paFxId("Bottled Moonlight")] = function (k) {
  var e = paNeed(k);
  if (e) return e;
  var s = paSt(k);
  drawFor(k, 1);
  s.pbank = Math.min(3, Math.floor(s.met / 2));
  log("🌹 " + F[k].name + " draws a card. Their next Eldritch Blast hits " + s.pbank + " more time" + (s.pbank === 1 ? "" : "s") + ".");
  return "";
};
FXSPEC[paFxId("Bottled Moonlight")] = [];
FX[paFxId("Fey Surge")] = function (k, p) {
  var e = paNeed(k);
  if (e) return e;
  var n = +p.gat,
    v = Math.min(5, paSt(k).met);
  if (!cells[n] || !chGrp(k, n).length) return "Pick a space with your units.";
  if (!v) return "You have not met a Demand yet.";
  paFx().pae.push({ k: k, e: "atkgrp", v: v, who: "none", t: G.turn, at: n, c: 1 });
  if (G.cfxNext) G.cfxNext.x = { v: v };
  log("🌹 " + F[k].name + "’s group at " + cells[n].name + " rolls with +" + v + " this turn.");
  return "";
};
FXSPEC[paFxId("Fey Surge")] = ["gat"];
FX[paFxId("Second Dance")] = function (k) {
  var e = paNeed(k);
  if (e) return e;
  var s = paSt(k);
  if (!s.failed) return "You have not failed a Demand yet.";
  if (s.nxt) return "The next Demand is already decided.";
  s.nxt = { id: s.failed.id, x: s.failed.x };
  log("🌹 " + F[k].name + "’s next Demand will be the one they failed.");
  return "";
};
FXSPEC[paFxId("Second Dance")] = [];
FX[paFxId("Echoing Bolt")] = function (k) {
  var e = paNeed(k);
  if (e) return e;
  paSt(k).split = 1;
  log("🌹 " + F[k].name + "’s next Eldritch Blast can pick a second space.");
  return "";
};
FXSPEC[paFxId("Echoing Bolt")] = [];
FX[paFxId("Unweave")] = function () {
  return "Unweave is a Counter. Play it when another player plays an Event card.";
};
FXSPEC[paFxId("Unweave")] = [];
FX[paFxId("Fae Gold")] = function (k) {
  var e = paNeed(k);
  if (e) return e;
  var g = Math.min(20, 2 * paSt(k).met);
  G.gold[k] += g;
  log("🌹 " + F[k].name + " gains " + g + "g from the Patron’s Fae Gold.");
  return "";
};
FXSPEC[paFxId("Fae Gold")] = [];
FX[paFxId("Whispering Glass")] = function (k, p) {
  var e = paNeed(k);
  if (e) return e;
  var o = +p.pa_pl;
  if (!(o > 0) || o === k || isOff(o)) return "Pick another player.";
  var C = ensureCards(),
    names = C.hand[o].map(function (id) {
      var c = cardById(id);
      return c ? c.name : id;
    });
  plog(k, "🌹 " + F[o].name + "’s hand: " + (names.length ? names.join(", ") : "empty") + ".");
  if (paSt(k).dems.length && C.hand[o].length) {
    var j = Math.floor(Math.random() * C.hand[o].length),
      id = C.hand[o].splice(j, 1)[0];
    C.disc[o].push(id);
    if (G.cfxNext) G.cfxNext.x = { d: 1 };
    log("🌹 The Patron’s whispers make " + F[o].name + " discard a card.");
  } else log("🌹 " + F[k].name + " listens to the whispers about " + F[o].name + "’s hand.");
  return "";
};
FXSPEC[paFxId("Whispering Glass")] = ["pa_pl"];
/* ---------- Fey Surge, Wicked Reflection and the owed Banes ---------- */
(function () {
  var r0 = rollSet;
  rollSet = function (b, us) {
    var out = r0.apply(this, arguments);
    try {
      var es = G.fx && G.fx.pae;
      if (es && es.length)
        out.forEach(function (x) {
          if (!x.u || neut(x.u)) return;
          var d = 0;
          es.forEach(function (e) {
            if (e.e === "atkgrp" && e.t === G.turn && e.k === x.o && e.at === x.u.at && !(e.v < 0 && priClean(x.u))) d += e.v;
          });
          if (d) {
            x.v += d;
            x.hit = x.v >= RULES.hit;
          }
        });
    } catch (e) {}
    return out;
  };
  var h0 = dealHit0;
  dealHit0 = function (x, t, res, amt) {
    try {
      if (t && !neut(t) && !t.dice && !t.dead) {
        var s = G.fx && G.fx.pa && G.fx.pa[t.owner];
        if (s && s.on && s.reb)
          s.reb.forEach(function (r) {
            var b = battleAt(t.at);
            if (r.t === G.turn && r.at === t.at && !r.done && b && b.round === 0) r.n++;
          });
      }
    } catch (e) {}
    return h0.apply(this, arguments);
  };
  var f0 = fightRound0;
  fightRound0 = function (b) {
    var r = f0.apply(this, arguments);
    try {
      if (b && !b.parb) {
        b.parb = 1;
        paEachOn(function (k, s) {
          (s.reb || []).forEach(function (rb) {
            if (rb.t !== G.turn || rb.at !== b.at || rb.done) return;
            rb.done = 1;
            if (rb.n > 0 && chFoes(k, rb.at).length) {
              paReveal(k, rb);
              var lk = csLook();
              chHits(k, rb.at, rb.n, "pa-rebuke");
              csNoteHits(csNote(paFxId("Wicked Reflection"), k, rb.at, { af: 1, x: { h: rb.n } }), lk);
              log("🌹 Wicked Reflection deals " + rb.n + " hit" + (rb.n === 1 ? "" : "s") + " back at " + cells[rb.at].name + ".");
            }
          });
        });
      }
    } catch (e) {}
    return r;
  };
  /* Gift Unbidden: its Bane comes at the start of the next turn */
  var sp = paStartTurn;
  paStartTurn = function (k) {
    var s = paSt(k);
    if (s.owed && s.owed.length) {
      var due = s.owed.filter(function (o) {
        return o.t <= G.turn;
      });
      s.owed = s.owed.filter(function (o) {
        return o.t > G.turn;
      });
      due.forEach(function (o) {
        PAIMM = 1;
        try {
          log("🌹 The Bane of " + paBoon(o.id)[1] + " arrives for " + F[k].name + ".");
          PAEFF[o.id].bane(k);
        } finally {
          PAIMM = 0;
        }
      });
    }
    return sp.apply(this, arguments);
  };
})();
/* ---------- Unweave: a Counter, like Counterspell ---------- */
function paHasDispel(s) {
  return paOn(s) && ensureCards().hand[s].indexOf(paId("Unweave")) >= 0;
}
(function () {
  var cn = counterNeeded;
  counterNeeded = function (k) {
    if (cn.apply(this, arguments)) return true;
    return seatKs().some(function (s) {
      return s !== k && paHasDispel(s);
    });
  };
  var dc = doCounter;
  doCounter = function (k, cid0) {
    if (cid0 === paId("Unweave")) return paCounter(k);
    return dc.apply(this, arguments);
  };
})();
function paCounter(k) {
  var id = paId("Unweave"),
    pd = G.pend,
    C0 = ensureCards();
  if (!pd) return "There is nothing to counter.";
  if (k === pd.k) return "You can’t counter your own Event card.";
  if (!paOn(k)) return paNeed(k);
  var hi = C0.hand[k].indexOf(id);
  if (hi < 0) return "You don’t have Unweave in hand.";
  if (Date.now() > pd.until + 250 || !UNDO) {
    G.pend = null;
    UNDO = null;
    return "Too late — the Event card has already resolved.";
  }
  var u = UNDO;
  UNDO = null;
  var pk = pd.k,
    cid = pd.cid,
    src = pd.src,
    nm = pd.name,
    was = ctrAt(cid, pk);
  G = JSON.parse(u.g);
  u.o.forEach(function (o, n) {
    cells[n].owner = o;
  });
  logs = u.logs;
  var C = ensureCards();
  C.lock = C.lock || seatArr(null);
  if (src !== "th") C.lock[pk] = { cid: cid, t: G.turn };
  var j = C.hand[k].indexOf(id);
  if (j >= 0) {
    C.hand[k].splice(j, 1);
    C.disc[k].push(id);
  }
  G.pend = null;
  G.cfxNext = { cid: id, at: was, sac: [], q: { vic: cid, pk: pk } };
  annCard(k, id);
  var s = paSt(k),
    d = s.dems.filter(function (x) {
      return !x.met && !paDef(x.id).chk(x);
    })[0];
  log("🌹 " + F[k].name + "’s Unweave cancels " + F[pk].name + "’s " + nm + " and undoes its effects. It goes back to " + F[pk].name + "’s hand and cannot be played again this turn.");
  if (d) {
    paResolve(k, d, false);
    log("🌹 The Patron is displeased. " + F[k].name + " fails the open Demand.");
  }
  var rl = PENDLOG;
  PENDLOG = [];
  PREPLAY = 1;
  try {
    rl.forEach(function (x) {
      try {
        applyIntent0(x.from, x.it);
      } catch (e2) {}
    });
  } finally {
    PREPLAY = 0;
  }
  return "";
}
Object.assign(window.RealmPact, {
  reveal: paReveal,
  kw: function (u, k) {
    return kw(u, k);
  },
  mv: function (u) {
    return mvOf(u);
  },
  hid: function (u) {
    return autoHid(u);
  },
  opts2: function (k, kind, id, P, o) { return fxOpts2(k, kind, id, P, o); },
  boons: PABOONS, eff: PAEFF, boon: paBoon, pick: PAPICK, act: paAct, post: paStartTurn });
