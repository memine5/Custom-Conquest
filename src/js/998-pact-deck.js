/* ===== Pact deck (Request HU): a fae Patron posts Demands, you pick a Boon to go with each one. =====
   G.fx.pa[seat] = {on, dems:[{id, x, t0, end, n, b, fail}], bag:{d:[]}, bb:[boon ids still unseen], met, failed (last failed demand {id,x}),
   c (turn marker), seq (pop-up counter), pop (what the pop-up shows), nxt (forced next demand: {id,x} or "pick"), two (post a second demand), pq (queued picks)}
   Timed Boons and Banes live in G.fx.pae = [{k, id, kind:"boon"|"bane", t (the turn they are active), ...}] (see 998-pact-boons.js).
   A Demand is posted at the start of a turn when none is open. Its deadline is the end of its last turn (1 to 3 turns). Meeting it gains the chosen Boon, failing it suffers the Bane. */
var PAC = "#e8a0ff";
BDECKS.push([
  "pact",
  "Pact",
  "Fae bargains: a Patron posts Demands. Meet them to earn Boons, fail and it collects its Banes.",
  PAC,
]);
/* copies, phase, name, text */
var PADATA = [
  [1, "Draw", "Seal the Bargain", "Bind yourself to the Fae Patron. When none is open, it posts a Demand and you pick one of three Boons to go with it. Meet the Demand by its deadline to gain the Boon. Fail it and suffer the Bane."],
  [2, "Combat", "Eldritch Blast", "Pick a space with enemy units. Deal 1 hit to that group, plus 1 more hit for each Demand you have met. Maximum 10 hits."],
  [2, "Move", "Hex", "Pick an enemy group. It is Hexed until the end of next turn. It rolls with -1 (d6 rolls excepted) and units attacking it roll with +1."],
  [1, "Any", "Honeyed Terms", "Pick one. Gain 15g, or draw 2 Event cards. Then the next Demand is joined by a second Demand with its own Boon and Bane."],
  [1, "Any", "Wicked Reflection", "Pick a group. The hits it takes in the first combat round of its next battle this turn are dealt back to the enemy."],
  [1, "Any", "Gift Unbidden", "Gain your open Demand’s chosen Boon now without meeting the Demand. You suffer its Bane next turn."],
  [2, "Any", "Three Wishes", "The next Demand is picked by you from three Demands."],
  [1, "Any", "Fairy Toll", "Pay 10g. Your open Demand counts as met."],
  [1, "Recruit", "Unseelie Muster", "Gain 5 Foot Soldiers at your capital for each Demand you have met. Maximum 50 Foot Soldiers."],
  [1, "Draw", "Bottled Moonlight", "Draw 1 Event card. Your next Eldritch Blast deals 1 more hit for every 2 Demands you have met. Maximum 3 more hits."],
  [1, "Combat", "Fey Surge", "Pick a group. It rolls with +1 this turn for each Demand you have met. Maximum +5."],
  [1, "Recruit", "Second Dance", "The next Demand is the last Demand you failed."],
  [2, "Any", "Echoing Bolt", "Your next Eldritch Blast this turn can pick a second space. It deals half the hits to each (rounded up, minimum 1 hit)."],
  [1, "Any", "Unweave", "Counter. Cancel the effect of the Event card another player just played. If your open Demand is not yet met, you fail it."],
  [1, "Income", "Fae Gold", "Gain 2g for each Demand you have met. Maximum 20g."],
  [1, "Draw", "Whispering Glass", "Look at another player’s hand. If a Demand is open, they discard 1 Event card at random."],
];
function paId(n) {
  return "pact-" + slug(n);
}
BC.pact = PADATA.map(function (c) {
  return [c[0], c[1], c[2], c[3]];
});
PADATA.forEach(function (c) {
  CARDWORDS[paId(c[2])] = [c[3], c[3], c[3]];
});
(function () {
  var bl = builtinLib(),
    sd = bl.decks.filter(function (d) {
      return d.id === "pact";
    })[0],
    ci = BUILTIN_LIB.decks.findIndex(function (d) {
      return d.kind;
    });
  if (sd && !BUILTIN_LIB.decks.some(function (d) { return d.id === "pact"; })) {
    if (ci < 0) BUILTIN_LIB.decks.push(sd);
    else BUILTIN_LIB.decks.splice(ci, 0, sd);
    bl.cards.forEach(function (c) {
      if (c.deck === "pact" && !BUILTIN_LIB.cards.some(function (x) { return x.id === c.id; })) BUILTIN_LIB.cards.push(c);
    });
  }
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      if (LIB && LIB.decks && LIB.cards && !LIB.cleared && !LIB.fixPact) {
        if (!LIB.decks.some(function (d) { return d.id === "pact"; })) {
          var bd = BUILTIN_LIB.decks.filter(function (d) { return d.id === "pact"; })[0],
            c2 = LIB.decks.findIndex(function (d) { return d.kind; });
          if (bd) {
            if (c2 < 0) LIB.decks.push(Object.assign({}, bd));
            else LIB.decks.splice(c2, 0, Object.assign({}, bd));
          }
        }
        BUILTIN_LIB.cards.forEach(function (c) {
          if (c.deck === "pact" && !LIB.cards.some(function (x) { return x.id === c.id; })) LIB.cards.push(Object.assign({}, c));
        });
        LIB.fixPact = 1;
      }
    } catch (e) {}
  };
})();
Object.assign(FLAV, {
  "pact-seal-the-bargain": "Never thank them. Never lie to them. Never say no.",
  "pact-eldritch-blast": "The hedge rows remember every hunter.",
  "pact-hex": "A small gift: you will always trip on the stair.",
  "pact-honeyed-terms": "Gifts are only loans with prettier words.",
  "pact-wicked-reflection": "Whatever you give them, they return with interest.",
  "pact-gift-unbidden": "Take it now. The bill comes later, and it smiles.",
  "pact-three-wishes": "Three doors, three smiles, and all of them know your name.",
  "pact-fairy-toll": "Leave a coin on the mushroom ring. Leave nothing else.",
  "pact-unseelie-muster": "They come out of the briars, and they do not blink.",
  "pact-bottled-moonlight": "Every kept promise is a spark you can spend.",
  "pact-fey-surge": "The fruit is sweet. The price is not.",
  "pact-second-dance": "They will give you the same chance again, exactly the same.",
  "pact-echoing-bolt": "Two bright thorns where there was one.",
  "pact-unweave": "Ask nicely, and the spell unlearns itself.",
  "pact-fae-gold": "A coin for every promise. Count them in the moonlight.",
  "pact-whispering-glass": "Something in the wall tells them what you are holding.",
});
SEALIDS.lasting.push(paId("Seal the Bargain"));
SEALIDS.secret.push(paId("Wicked Reflection"));
(function () {
  var sc = secretCard;
  secretCard = function (cid) {
    return cid === paId("Wicked Reflection") || sc(cid);
  };
})();
/* ---------- state ---------- */
function paFx() {
  var f = ensureFx();
  if (!f.pa) f.pa = [];
  if (!f.pae) f.pae = [];
  return f;
}
function paSt(k) {
  var f = paFx();
  if (!f.pa[k])
    f.pa[k] = { on: 0, dems: [], bag: { d: [] }, bb: [], met: 0, failed: null, c: 0, seq: 0, pop: null, nxt: null, two: 0, pq: [] };
  return f.pa[k];
}
function paOn(k) {
  var s = G && G.fx && G.fx.pa && G.fx.pa[k];
  return !!(s && s.on);
}
function paEachOn(fn) {
  if (!G || !G.fx || !G.fx.pa) return;
  G.fx.pa.forEach(function (s, k) {
    if (s && s.on) fn(k, s);
  });
}
function paMet(k) {
  var s = G && G.fx && G.fx.pa && G.fx.pa[k];
  return s && s.on ? s.met : 0;
}
function paNeed(k) {
  return paOn(k) ? "" : "Play Seal the Bargain first. Pact cards only work once the Fae Patron is bound to you.";
}
function paShuffle(a) {
  a = a.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)),
      t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}
function paRand(a) {
  return a[Math.floor(Math.random() * a.length)];
}
/* the seats still in the game that the Patron can name */
function paOthers(k) {
  if (crOn()) return [CRS];
  return seatKs().filter(function (o) {
    return o !== k && !noSeat(o) && G.units.some(function (u) { return u.owner === o && !u.dead; });
  });
}
/* ---------- Demands ----------
   roll(k) returns the option object x (or null when the Demand cannot be done now); text(x); on(d, type, by, extra) counts events; chk(d) says if it is met at the deadline */
var PAPHASES = ["Draw", "Move", "Combat", "Conquest", "Recruit", "Income"];
var PABUY = [["foot", 20, "Foot Soldiers"], ["wizard", 6, "Wizards"], ["fighter", 6, "Fighters"], ["warship", 6, "Warships"], ["monster", 4, "Monsters"], ["siege", 4, "Siege engines"], ["storm", 4, "Storm elementals"], ["dragon", 1, "Dragon"]];
function paBuyOk(k, id) {
  var d = def(id);
  if (!d) return false;
  if (d.elite) return false;
  return true;
}
var PADEMANDS = [
  {
    id: "spend",
    turns: 1,
    roll: function () {
      return { m: Math.random() < 0.5 ? "ge" : "le", n: 20 };
    },
    text: function (x) {
      return "Spend " + (x.m === "ge" ? "at least " : "at most ") + x.n + "g.";
    },
    on: function (d, t, by) {
      if (t === "gs") d.n += by;
    },
    chk: function (d) {
      return d.x.m === "ge" ? d.n >= d.x.n : d.n <= d.x.n;
    },
  },
  {
    id: "capture",
    turns: 1,
    roll: function (k) {
      return paOthers(k).length ? {} : null;
    },
    text: function () {
      return crOn() ? "Clean a corrupted space." : "Capture an enemy space.";
    },
    on: function (d, t, by) {
      if (t === (crOn() ? "cln" : "cap")) d.n += by;
    },
    chk: function (d) {
      return d.n >= 1;
    },
  },
  {
    id: "discard",
    turns: 1,
    roll: function () {
      return {};
    },
    text: function () {
      return "Discard or sell 2 cards.";
    },
    on: function (d, t, by) {
      if (t === "dsc") d.n += by;
    },
    chk: function (d) {
      return d.n >= 2;
    },
  },
  {
    id: "events",
    turns: 1,
    roll: function () {
      return {};
    },
    text: function () {
      return "Play 2 Event cards.";
    },
    on: function (d, t, by) {
      if (t === "ev") d.n += by;
    },
    chk: function (d) {
      return d.n >= 2;
    },
  },
  {
    id: "dungeon",
    turns: 2,
    roll: function () {
      return cells.some(function (c) { return c.dungeon; }) ? {} : null;
    },
    text: function () {
      return "Defeat a dungeon.";
    },
    on: function (d, t, by) {
      if (t === "dun") d.n += by;
    },
    chk: function (d) {
      return d.n >= 1;
    },
  },
  {
    id: "retreat",
    turns: 1,
    roll: function () {
      return {};
    },
    text: function () {
      return "Successfully retreat from a battle.";
    },
    on: function (d, t, by) {
      if (t === "rt") d.n += by;
    },
    chk: function (d) {
      return d.n >= 1;
    },
  },
  {
    id: "battle",
    turns: 2,
    roll: function () {
      return { m: Math.random() < 0.5 ? "win" : "lose" };
    },
    text: function (x) {
      return (x.m === "win" ? "Win" : "Lose") + " a battle.";
    },
    on: function (d, t, by) {
      if (t === (d.x.m === "win" ? "bw" : "bl")) d.n += by;
    },
    chk: function (d) {
      return d.n >= 1;
    },
  },
  {
    id: "phase",
    turns: 2,
    roll: function () {
      return { p: paRand(PAPHASES) };
    },
    text: function (x) {
      return "Play an Event card in the " + x.p + " phase.";
    },
    on: function (d, t, by, ex) {
      if (t === "ev" && ex === d.x.p) d.n += by;
    },
    chk: function (d) {
      return d.n >= 1;
    },
  },
  {
    id: "buy",
    turns: 1,
    roll: function (k) {
      var o = paShuffle(PABUY).filter(function (b) {
        return paBuyOk(k, b[0]);
      })[0];
      return o ? { d: o[0], n: o[1], nm: o[2] } : null;
    },
    text: function (x) {
      return "Buy " + x.n + " " + x.nm + ".";
    },
    on: function (d, t, by, ex) {
      if (t === "buy" && ex === d.x.d) d.n += by;
    },
    chk: function (d) {
      return d.n >= d.x.n;
    },
  },
  {
    id: "nomove",
    turns: 1,
    roll: function () {
      return {};
    },
    text: function () {
      return "Make no moves.";
    },
    on: function (d, t, by) {
      if (t === "mv") d.n += by;
    },
    chk: function (d) {
      return d.n === 0;
    },
  },
  {
    id: "nobuy",
    turns: 1,
    roll: function () {
      return {};
    },
    text: function () {
      return "Buy no units.";
    },
    on: function (d, t, by) {
      if (t === "buy") d.n += by;
    },
    chk: function (d) {
      return d.n === 0;
    },
  },
  {
    id: "noevent",
    turns: 1,
    roll: function () {
      return {};
    },
    text: function () {
      return "Play no Event cards.";
    },
    on: function (d, t, by) {
      if (t === "ev") d.n += by;
    },
    chk: function (d) {
      return d.n === 0;
    },
  },
  {
    id: "against",
    turns: 3,
    roll: function (k) {
      var o = paOthers(k);
      return o.length ? { o: paRand(o) } : null;
    },
    text: function (x) {
      return "Start a battle against " + (x.o === CRS && crOn() ? "the god’s side" : F[x.o] ? F[x.o].name : "another player") + ".";
    },
    on: function (d, t, by, ex) {
      if (t === "bat" && ex === d.x.o) d.n += by;
    },
    chk: function (d) {
      return d.n >= 1;
    },
  },
  {
    id: "firstround",
    turns: 1,
    roll: function () {
      return {};
    },
    text: function () {
      return "Win a battle in the first combat round.";
    },
    on: function (d, t, by) {
      if (t === "fr") d.n += by;
    },
    chk: function (d) {
      return d.n >= 1;
    },
  },
];
/* cleaning a space takes two Conquest phases */
function paTurns(df) {
  return df.id === "capture" && crOn() ? 2 : df.turns;
}
function paDef(id) {
  return PADEMANDS.filter(function (d) {
    return d.id === id;
  })[0];
}
function paDemText(d) {
  var df = paDef(d.id);
  return df ? df.text(d.x) : "";
}
/* the next Demand: from the bag, never twice before all have been shown, only ones that can be done now */
function paRollDemand(k, forceId) {
  var s = paSt(k);
  if (forceId) {
    var fd = paDef(forceId.id);
    return fd ? { id: fd.id, x: forceId.x } : null;
  }
  var tries = 0;
  while (tries++ < 3) {
    if (!s.bag.d.length) s.bag.d = paShuffle(PADEMANDS.map(function (x) { return x.id; }));
    for (var i = s.bag.d.length - 1; i >= 0; i--) {
      var df = paDef(s.bag.d[i]),
        x = df.roll(k);
      if (x) {
        s.bag.d.splice(i, 1);
        return { id: df.id, x: x };
      }
    }
    s.bag.d = [];
  }
  return null;
}
function paPostOne(k, forced) {
  var s = paSt(k),
    r = paRollDemand(k, forced);
  if (!r) return null;
  var df = paDef(r.id),
    d = { id: r.id, x: r.x, t0: G.turn, end: G.turn + paTurns(df) - 1, n: 0, b: null, fail: 0 };
  s.dems.push(d);
  return d;
}
/* ---------- counters: every event goes through paEv ---------- */
function paEv(k, type, by, extra) {
  if (!paOn(k)) return;
  paSt(k).dems.forEach(function (d) {
    if (d.done) return;
    var df = paDef(d.id);
    if (df && df.on) df.on(d, type, by === undefined ? 1 : by, extra);
  });
}
function paTurnMark(k) {
  var s = paSt(k);
  if (s.c !== G.turn) {
    s.c = G.turn;
    s.o0 = cells.map(function (c) {
      return c.owner;
    });
    s.g0 = G.gold[k];
    s.dl = (G.dfx || []).length;
  }
  return s;
}
(function () {
  var s0 = settle;
  settle = function (b) {
    var r = s0.apply(this, arguments);
    try {
      if (b && b.done && b.sum && !b.pad) {
        b.pad = 1;
        var sm = b.sum;
        (sm.all || []).forEach(function (o) {
          if (noSeat(o) || !paOn(o)) return;
          var won = (sm.wins || []).indexOf(o) >= 0;
          paEv(o, won ? "bw" : "bl", 1);
          if (won && b.pfr && b.pfr[o]) paEv(o, "fr", 1);
        });
      }
    } catch (e) {}
    return r;
  };
  /* a win in the first combat round: the side that has no enemy left after round 0 */
  var fr0 = typeof fightRound0 === "function" ? fightRound0 : null;
  if (fr0)
    fightRound0 = function (b) {
      var r = fr0.apply(this, arguments);
      try {
        if (b && !b.pfrd) {
          b.pfrd = 1;
          b.pfr = b.pfr || {};
          (b.sides || []).forEach(function (o) {
            if (noSeat(o)) return;
            var foes = G.units.some(function (u) {
              return u.at === b.at && !u.dead && !u.cd && u.owner !== o && foe(o, u.owner) && u.def !== "castle" && u.def !== "fort" && !u.stow;
            });
            var mine = G.units.some(function (u) {
              return u.at === b.at && !u.dead && !u.cd && u.owner === o;
            });
            if (!foes && mine) b.pfr[o] = 1;
          });
        }
      } catch (e) {}
      return r;
    };
  var sb = startBattles;
  startBattles = function () {
    var r = sb.apply(this, arguments);
    try {
      (G.battles || []).forEach(function (b) {
        if (b.pab) return;
        b.pab = 1;
        (b.sides || []).forEach(function (o) {
          if (noSeat(o) || !paOn(o) || !(b.att && b.att[o])) return;
          (b.sides || []).forEach(function (x) {
            if (x !== o) paEv(o, "bat", 1, x);
          });
        });
      });
    } catch (e) {}
    return r;
  };
  var dm = doMove;
  doMove = function (idm, n, seat) {
    var r = dm.apply(this, arguments);
    try {
      if (r === "" && paOn(seat)) paEv(seat, "mv", 1);
    } catch (e) {}
    return r;
  };
  var db = doBuy;
  doBuy = function (id, k, z) {
    var r = db.apply(this, arguments);
    try {
      if (r === "" && paOn(k) && id !== "castle") paEv(k, "buy", 1, id);
    } catch (e) {}
    return r;
  };
  var pf = doPlayFx;
  doPlayFx = function (k, i, p, src) {
    var ph = G && PH[G.ph],
      r = pf.apply(this, arguments);
    try {
      if (!r && paOn(k) && src !== "th") paEv(k, "ev", 1, ph);
    } catch (e) {}
    return r;
  };
  var dr = doRetreat;
  doRetreat = function (b, o) {
    var r = dr.apply(this, arguments);
    try {
      if (paOn(o) && !r) paEv(o, "rt", 1);
    } catch (e) {}
    return r;
  };
  var dd = doDiscard;
  doDiscard = function (k) {
    var r = dd.apply(this, arguments);
    try {
      if (r === "" && paOn(k)) paEv(k, "dsc", 1);
    } catch (e) {}
    return r;
  };
  var ts = doTSell;
  doTSell = function (k) {
    var r = ts.apply(this, arguments);
    try {
      if (r === "" && paOn(k)) paEv(k, "dsc", 1);
    } catch (e) {}
    return r;
  };
  var cm = commit;
  commit = function () {
    try {
      paEachOn(function (k, s) {
        paTurnMark(k);
        if (G.gold[k] < s.g0) paEv(k, "gs", s.g0 - G.gold[k]);
        s.g0 = G.gold[k];
        var dl = G.dfx || [];
        if (dl.length > s.dl || (dl.length && s.dl > dl.length))
          dl.slice(Math.min(s.dl, dl.length)).forEach(function (e) {
            if (e.k === k && e.t === G.turn) paEv(k, "dun", 1);
          });
        s.dl = dl.length;
      });
    } catch (e) {}
    return cm.apply(this, arguments);
  };
})();
/* ---------- posting a Demand and offering the Boons ---------- */
function paBoonIds() {
  return PABOONS.map(function (b) {
    return b[0];
  }).filter(function (id) {
    return !crOn() || (id !== "gift" && id !== "mask");
  });
}
function paOfferBoons(k, d) {
  var s = paSt(k),
    ids = [];
  for (var i = 0; i < 3; i++) {
    if (!s.bb || !s.bb.length) s.bb = paShuffle(paBoonIds());
    var j = s.bb.length - 1;
    while (j > 0 && ids.indexOf(s.bb[j]) >= 0) j--;
    ids.push(s.bb.splice(j, 1)[0]);
  }
  return ids;
}
function paQueue(k, item) {
  paSt(k).pq.push(item);
}
/* open the next queued pick when the choice bar is free */
function paNext(k) {
  var s = paSt(k),
    C = ensureCards();
  if (C.chc && C.chc[k]) return;
  var it = s.pq.shift();
  if (!it) return;
  s.cur = it;
  chcOpen(k, "pact", it.title, it.hint, it.opts);
}
CHCRUN.pact = function (k, o) {
  var s = paSt(k),
    it = s.cur;
  s.cur = null;
  if (!it) return "";
  var e = "";
  try {
    if (it.t === "boon") e = paPickBoon(k, it, o.v);
    else if (it.t === "dem") e = paPickDemand(k, it, o.v);
    else if (it.t === "eff" && PAPICK[it.eff]) e = PAPICK[it.eff](k, it, o.v) || "";
  } catch (er) {}
  paNext(k);
  return e;
};
var PAPICK = {};
function paPickBoon(k, it, v) {
  var s = paSt(k),
    d = s.dems.filter(function (x) {
      return x.id === it.dem;
    })[0];
  if (!d) return "";
  d.b = v;
  var b = paBoon(v);
  if (b) log("🌹 " + F[k].name + " chooses the Boon of " + b[1] + " for the Demand: " + paDemText(d));
  return "";
}
function paPickDemand(k, it, v) {
  var s = paSt(k),
    sel = it.list.filter(function (x) {
      return x.id === v;
    })[0];
  if (!sel) return "";
  s.nxt = null;
  var d = paPostOne(k, { id: sel.id, x: sel.x });
  if (d) paAfterPost(k, d);
  return "";
}
function paAfterPost(k, d) {
  var s = paSt(k),
    ids = paOfferBoons(k, d);
  s.seq++;
  s.pop = { seq: s.seq, t: G.turn, dems: s.dems.map(function (x) { return paDemText(x) + " " + paLeftText(x); }) };
  log("🌹 The Fae Patron asks " + F[k].name + ": " + paDemText(d) + " " + paLeftText(d));
  if (isBot(k)) {
    d.b = ids[0];
    return;
  }
  paQueue(k, {
    t: "boon",
    dem: d.id,
    title: "🌹 Pick a Boon",
    hint: "Demand: " + paDemText(d) + " " + paLeftText(d) + " Meet it to gain the Boon. Fail it and suffer the Bane.",
    opts: ids.map(function (id) {
      var b = paBoon(id);
      return { v: id, name: b[1], tag: "Boon", text: "Boon: " + b[2] + " Bane: " + b[3] };
    }),
  });
  paNext(k);
}
function paLeftText(d) {
  var n = d.end - G.turn + 1;
  return n <= 1 ? "Meet it this turn." : "Meet it within " + n + " turns.";
}
/* the Patron speaks at the start of a turn when no Demand is open */
function paStartTurn(k) {
  var s = paSt(k);
  paTurnMark(k);
  if (s.dems.length) return;
  var count = s.two ? 2 : 1;
  s.two = 0;
  if (s.nxt === "pick") {
    var list = [],
      bag = [];
    for (var i = 0; i < 12 && list.length < 3; i++) {
      var r = paRollDemand(k);
      if (r && !list.some(function (x) { return x.id === r.id; })) list.push(r);
    }
    s.nxt = null;
    if (list.length && !isBot(k)) {
      paQueue(k, {
        t: "dem",
        list: list,
        title: "🌹 Pick a Demand",
        hint: "Three Wishes: you choose the Patron’s next Demand.",
        opts: list.map(function (x) {
          return { v: x.id, name: paDef(x.id).text(x.x), tag: "Demand", text: paTurns(paDef(x.id)) > 1 ? "Lasts " + paTurns(paDef(x.id)) + " turns." : "Lasts this turn." };
        }),
      });
      paNext(k);
      return;
    }
  }
  for (var j = 0; j < count; j++) {
    var forced = null;
    if (s.nxt && s.nxt.id) {
      forced = s.nxt;
      s.nxt = null;
    }
    var d = paPostOne(k, forced);
    if (d) paAfterPost(k, d);
  }
}
(function () {
  var dp = drawPhase;
  drawPhase = function () {
    var r = dp.apply(this, arguments);
    try {
      paEachOn(function (k) {
        paStartTurn(k);
      });
    } catch (e) {}
    return r;
  };
  var np = nextPhase;
  nextPhase = function () {
    try {
      if (G && PH[G.ph] === "Income") paSettleAll();
    } catch (e) {}
    return np.apply(this, arguments);
  };
  /* a pick left over from the settle (Boons that ask) opens once the bar is free */
  var cm = commit;
  commit = function () {
    try {
      paEachOn(function (k, s) {
        if (!isBot(k) && s.pq.length) paNext(k);
      });
    } catch (e) {}
    return cm.apply(this, arguments);
  };
})();
/* ---------- settle: meet = gain the Boon, fail = suffer the Bane ---------- */
function paSettleAll() {
  paEachOn(function (k, s) {
    paTurnMark(k);
    var capN = 0;
    if (s.o0)
      cells.forEach(function (c, n) {
        if (ownC(c, k) && s.o0[n] && s.o0[n] !== k && !allied(s.o0[n], k)) capN++;
      });
    if (capN) paEv(k, "cap", capN);
    s.dems.slice().forEach(function (d) {
      var df = paDef(d.id);
      if (!d.met && !d.fail && df && df.chk(d) && !(df.turns > 1 && false)) d.met = 1;
      if (d.met) {
        paResolve(k, d, true);
        return;
      }
      if (G.turn >= d.end) paResolve(k, d, false);
    });
  });
}
function paResolve(k, d, met) {
  var s = paSt(k),
    b = paBoon(d.b || paBoonIds()[0]);
  s.dems = s.dems.filter(function (x) {
    return x !== d;
  });
  d.done = 1;
  if (met) {
    s.met++;
    log("🌹 " + F[k].name + " meets the Patron’s Demand (" + paDemText(d) + ") and gains the Boon of " + b[1] + ".");
    PAEFF[b[0]].boon(k);
  } else {
    s.failed = { id: d.id, x: d.x };
    log("🌹 " + F[k].name + " fails the Patron’s Demand (" + paDemText(d) + ") and suffers the Bane of " + b[1] + ".");
    PAEFF[b[0]].bane(k);
  }
  s.pop = { seq: ++s.seq, t: G.turn, ok: met ? 1 : 0, res: (met ? "Met: " : "Failed: ") + paDemText(d) + " " + (met ? "Boon" : "Bane") + ": " + b[1], dem: paDemText(d), kind: met ? "Boon" : "Bane", bn: b[1], bt: met ? b[2] : b[3] };
}
/* ---------- snapshot: other seats do not see a pending pick or the Boon a player chose ---------- */
(function () {
  var s0 = snapshot;
  snapshot = function (k) {
    var r = s0.apply(this, arguments);
    try {
      var g = r && r.G ? r.G : r;
      if (k && g && g !== G && g.fx && g.fx.pa)
        g.fx.pa = g.fx.pa.map(function (s, q) {
          if (!s || q === k) return s;
          var c = Object.assign({}, s);
          c.pq = [];
          c.cur = null;
          c.bb = [];
          c.bag = { d: [] };
          c.dems = (s.dems || []).map(function (d) {
            return Object.assign({}, d, { b: d.b ? "?" : null });
          });
          return c;
        });
    } catch (e) {}
    return r;
  };
})();
/* ---------- the Patron bar by the hand and the Demand pop-up ---------- */
(function () {
  var rh = renderHandBar;
  renderHandBar = function () {
    var r = rh.apply(this, arguments);
    try {
      var H = document.getElementById("handbar"),
        k = typeof acting === "number" ? acting : 0,
        s = G && G.fx && G.fx.pa && G.fx.pa[k],
        old = document.getElementById("patronbar");
      if (old) old.remove();
      if (!H || !s || !s.on) {
        var ob = document.getElementById("pabook");
        if (ob) ob.remove();
        return r;
      }
      var b = document.createElement("div");
      b.id = "patronbar";
      b.className = "patronbar";
      b.title = "The Fae Patron. Meet a Demand by its deadline to gain the Boon you picked. Fail it and suffer the Bane.";
      var h = "<b>🌹 Patron</b>";
      s.dems.forEach(function (d) {
        var bn = d.b && d.b !== "?" ? paBoon(d.b) : null;
        h +=
          '<span class="pad' +
          (paDef(d.id) && paDef(d.id).chk(d) ? " ok" : "") +
          '" title="' +
          (bn ? "Boon: " + bn[2] + " Bane: " + bn[3] : "Pick a Boon") +
          '">' +
          paDemText(d) +
          " <i>" +
          (d.end - G.turn + 1) +
          (d.end - G.turn + 1 === 1 ? " turn" : " turns") +
          "</i>" +
          (bn ? " · " + bn[1] : "") +
          "</span>";
      });
      if (!s.dems.length) h += '<span class="pad idle">No Demand now</span>';
      h += '<span class="pan">Met ' + s.met + "</span>";
      b.innerHTML = h;
      H.appendChild(b);
      var tabs = H.querySelector(".pvtabs");
      if (tabs) {
        var tb = document.createElement("button");
        tb.type = "button";
        tb.className = "pvtab papvtab" + (document.getElementById("pabook") ? " on" : "");
        tb.textContent = "Boons";
        tb.title = "Your Demands with the Boon and Bane you picked for each.";
        tb.addEventListener("click", paBookToggle);
        tabs.insertBefore(tb, tabs.firstChild);
      }
      if (document.getElementById("pabook")) paBookBuild(k);
    } catch (e) {}
    return r;
  };
  var PASEEN = {};
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      var k = typeof acting === "number" ? acting : 0,
        s = G && G.fx && G.fx.pa && G.fx.pa[k];
      if (G && s && s.on && s.pop) {
        var key = (G.id || "g") + ":" + s.pop.seq;
        if (PASEEN.first === undefined) {
          PASEEN.first = 1;
          PASEEN.k = s.pop.seq;
        } else if (PASEEN.k !== s.pop.seq && document.body) {
          PASEEN.k = s.pop.seq;
          paPop(s.pop);
        }
      }
    } catch (e) {}
    return r;
  };
})();
/* the small result animation on the judgement pop-up: sparkles when met, a flash and cracks when failed; one-shot, the sound plays even under reduced motion */
function paResultFx(d, ok) {
  try {
    if (window.RealmPactSound) window.RealmPactSound.result(!!ok);
    if (typeof reduceMo === "function" && reduceMo()) return;
    var h = "";
    if (ok) {
      for (var i = 0; i < 12; i++) {
        var a = (i / 12) * 6.283 + (i % 2) * 0.2,
          r = 70 + (i % 3) * 22;
        h +=
          '<i class="pasp" style="--dx:' +
          Math.round(Math.cos(a) * r * 1.8) +
          "px;--dy:" +
          Math.round(Math.sin(a) * r * 0.8) +
          "px;animation-delay:" +
          i * 25 +
          'ms"></i>';
      }
    } else {
      h +=
        '<svg class="pacr" viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M18 0 L26 14 L20 22 L30 40 M62 0 L55 12 L66 20 L58 40 M86 4 L80 18 L90 30" fill="none" stroke="#e8a0ff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg><i class="paflash"></i>';
    }
    var f = document.createElement("div");
    f.className = "paresfx";
    f.innerHTML = h;
    d.appendChild(f);
  } catch (e) {}
}
function paEsc(t) {
  return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
/* the Patron pop-ups sit in the middle of the map area, not of the whole screen (CSS keeps the old place when there is no map) */
function paPlace(d) {
  try {
    var mw = document.querySelector(".mapwrap"),
      r = mw && mw.getBoundingClientRect();
    if (r && r.width > 40 && r.height > 40) {
      d.style.left = (r.left + r.width / 2).toFixed(0) + "px";
      d.style.top = (r.top + r.height * 0.18).toFixed(0) + "px";
    }
  } catch (e) {}
}
/* one pop-up for both: the Demand just posted, or the Demand judged with the Boon gained or the Bane suffered */
function paPop(p) {
  var old = document.getElementById("papop"),
    bk = document.getElementById("pabook");
  if (old) old.remove();
  if (bk) bk.remove();
  var d = document.createElement("div");
  d.id = "papop";
  d.className = "papop" + (p.res ? (p.ok ? " ok" : " bad") : "");
  var h = '<div class="pat">🌹 ' + (p.res ? "The Patron has judged" : "The Fae Patron asks") + "</div>";
  if (p.res && p.bn) {
    h +=
      '<div class="pal">' +
      (p.ok ? "Met: " : "Failed: ") +
      paEsc(p.dem) +
      '</div><div class="pabn ' +
      (p.ok ? "ok" : "bad") +
      '"><b>' +
      p.kind +
      ": " +
      paEsc(p.bn) +
      "</b><span>" +
      paEsc(p.bt) +
      "</span></div>";
  } else {
    h += (p.res ? [p.res] : p.dems || [])
      .map(function (t) {
        return '<div class="pal">' + paEsc(t) + "</div>";
      })
      .join("");
  }
  d.innerHTML = h;
  if (p.res) paResultFx(d, p.ok);
  paPlace(d);
  document.body.appendChild(d);
  setTimeout(function () {
    if (d.parentNode) d.remove();
  }, 5200);
}
/* the Boons tab on the hand: your open Demands with the Boon and Bane picked for each */
function paBookBuild(k) {
  var s = paSt(k),
    old = document.getElementById("pabook");
  if (!old) return;
  var h = '<div class="pat">🌹 Your Boons and Banes</div>';
  s.dems.forEach(function (x) {
    var b = x.b && x.b !== "?" ? paBoon(x.b) : null;
    h +=
      '<div class="pbd"><div class="pal">' +
      paEsc(paDemText(x)) +
      " <i>" +
      paEsc(paLeftText(x)) +
      "</i></div>" +
      (b
        ? '<div class="pabn ok"><b>Boon: ' + paEsc(b[1]) + "</b><span>" + paEsc(b[2]) + '</span></div><div class="pabn bad"><b>Bane: ' + paEsc(b[1]) + "</b><span>" + paEsc(b[3]) + "</span></div>"
        : '<div class="pabn"><span>No Boon picked yet.</span></div>') +
      "</div>";
  });
  if (!s.dems.length) h += '<div class="pal">No Demand now.</div>';
  h += '<div class="pat pafoot">Demands met: ' + s.met + "</div>";
  old.innerHTML = h;
  paPlace(old);
}
function paBookToggle() {
  var k = typeof acting === "number" ? acting : 0,
    old = document.getElementById("pabook");
  if (old) {
    old.remove();
    render();
    return;
  }
  var po = document.getElementById("papop");
  if (po) po.remove();
  var d = document.createElement("div");
  d.id = "pabook";
  d.className = "papop pabook";
  document.body.appendChild(d);
  paBookBuild(k);
  render();
}
window.RealmPact = {
  bonus: function (k, cid) {
    return paBonus(k, cid);
  },
  id: paId,
  st: paSt,
  on: paOn,
  met: paMet,
  demands: PADEMANDS,
  data: PADATA,
  ev: paEv,
  post: paStartTurn,
  settle: paSettleAll,
  resolve: paResolve,
  pop: paPop,
  book: paBookToggle,
  text: paDemText,
};
