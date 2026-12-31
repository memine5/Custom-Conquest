/* ===== Eclipse deck (Request FG): Day and Night, swung by your battles. =====
   G.fx.ec[seat] = {on, v, wt, lt, ul:{t,n}}:
     on  Twilight Pact was played (nothing is tracked before)      v   the Eclipse track, -4 (Night) to +4 (Day). 0 counts as Day.
     wt  last turn a battle was won     lt  last turn a battle was lost     ul  units lost in battles on turn t
   A won battle is +1, a lost battle -1, and each new turn the track moves 1 towards 0. Every card has a Day effect and a Night effect, the one on your
   side of the track is the active one (shown as two sections under the description, see 998-card-tabs.js).
   Other state in G.fx: ecnb[seat] = turn Watchfire stopped buying (Night). */
var ECC = "#8a1450";
BDECKS.push(["eclipse", "Eclipse", "Day and Night: win battles to rise towards Day, lose them and Night falls.", ECC]);
/* name, copies, phase, pre (a sentence both sides share), Day, Night */
var ECDATA = [
  [1, "Draw", "Twilight Pact", "", "", ""],
  [1, "Draw", "Turning Sky", "", "Play only at Eclipse +2 or higher. Set Eclipse to -2.", "Play only at Eclipse -2 or lower. Set Eclipse to +2."],
  [2, "Move", "Watchfire", "", "Reveal all hidden enemy units and Trap cards within 2 spaces of your units.", "Gain 25g. You cannot buy units this turn."],
  [
    2,
    "Conquest",
    "Harvest Moon",
    "",
    "If you won a battle this turn, look at the top 3 Event cards of your draw pile and draw 1 of them.",
    "If you lost a battle this turn, pick any Event card from your discard pile and draw it.",
  ],
  [2, "Recruit", "Rally at Dusk", "", "The next unit you buy this turn costs 50% less.", "Pick a space you control. Gain 10 free Foot Soldiers there. They cannot move this turn."],
  [2, "Income", "Tithe of Light", "", "Gain 15g.", "Gain 5g for each unit you lost in battle this turn. Maximum 25g."],
  [2, "Any", "Tide of Time", "", "Eclipse moves 1 towards Night. Draw 2 Event cards.", "Eclipse moves 1 towards Day. Gain 15g."],
  [
    2,
    "Combat",
    "Fickle Fate",
    "Pick a battle you are in.",
    "Your side re-rolls any missed hits in the next combat round.",
    "Your side re-rolls any missed hits for the rest of the combat.",
  ],
  [
    2,
    "Any",
    "Solar Flare",
    "Pick an enemy group.",
    "Deal hits to it equal to the Eclipse level.",
    "Deal hits to it and to each enemy group next to it equal to the Eclipse level.",
  ],
  [
    2,
    "Combat",
    "Stand at First Light",
    "Pick a battle you are in.",
    "If you are attacking, your units there gain First strike this turn.",
    "If you are defending, your units there gain Tough this turn.",
  ],
  [
    2,
    "Move",
    "Long Shadow",
    "Pick a group.",
    "It gets +1 move this turn. The extra step must end closer to the nearest enemy group.",
    "It gets +1 move this turn. The extra step must end closer to your capital.",
  ],
];
function ecId(n) {
  return "eclipse-" + slug(n);
}
function ecLow(s) {
  return s.charAt(0).toLowerCase() + s.slice(1);
}
BC.eclipse = ECDATA.map(function (c) {
  if (c[2] === "Twilight Pact")
    return [
      1,
      "Draw",
      "Twilight Pact",
      "Your Eclipse track starts at 0. Win a battle for +1, lose a battle for -1, and each new turn it moves 1 towards 0. At 0 or higher it is Day, lower it is Night, and the Eclipse level is how far it is from 0. The other Eclipse Event cards only work after you play this.",
    ];
  return [c[0], c[1], c[2], (c[3] ? c[3] + " " : "") + "By day, " + ecLow(c[4]) + " By night, " + ecLow(c[5])];
});
/* the Day and Night sections shown under each card's description */
ECDATA.forEach(function (c) {
  if (c[2] === "Twilight Pact") return;
  CARDWORDS[ecId(c[2])] = [BC.eclipse[ECDATA.indexOf(c)][3], BC.eclipse[ECDATA.indexOf(c)][3], BC.eclipse[ECDATA.indexOf(c)][3]];
  CTAB[ecId(c[2])] = {
    t: "Day",
    x: c[4] + " " + c[5],
    pre: c[3],
    s: [
      {
        t: "Day",
        x: c[4],
        on: function (k) {
          return ecOn(k) && ecV(k) >= 0;
        },
      },
      {
        t: "Night",
        x: c[5],
        on: function (k) {
          return ecOn(k) && ecV(k) < 0;
        },
      },
    ],
  };
});
CARDWORDS[ecId("Twilight Pact")] = [BC.eclipse[0][3], BC.eclipse[0][3], BC.eclipse[0][3]];
/* add Eclipse to the built-in library and to saved libraries (same pattern as the Chord deck) */
(function () {
  var bl = builtinLib(),
    sd = bl.decks.filter(function (d) {
      return d.id === "eclipse";
    })[0],
    ci = BUILTIN_LIB.decks.findIndex(function (d) {
      return d.kind;
    });
  if (sd && !BUILTIN_LIB.decks.some(function (d) { return d.id === "eclipse"; })) {
    if (ci < 0) BUILTIN_LIB.decks.push(sd);
    else BUILTIN_LIB.decks.splice(ci, 0, sd);
    bl.cards.forEach(function (c) {
      if (c.deck === "eclipse" && !BUILTIN_LIB.cards.some(function (x) { return x.id === c.id; })) BUILTIN_LIB.cards.push(c);
    });
  }
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      if (LIB && LIB.decks && LIB.cards && !LIB.cleared && !LIB.fixEclipse) {
        if (!LIB.decks.some(function (d) { return d.id === "eclipse"; })) {
          var bd = BUILTIN_LIB.decks.filter(function (d) { return d.id === "eclipse"; })[0],
            c2 = LIB.decks.findIndex(function (d) { return d.kind; });
          if (bd) {
            if (c2 < 0) LIB.decks.push(Object.assign({}, bd));
            else LIB.decks.splice(c2, 0, Object.assign({}, bd));
          }
        }
        BUILTIN_LIB.cards.forEach(function (c) {
          if (c.deck === "eclipse" && !LIB.cards.some(function (x) { return x.id === c.id; })) LIB.cards.push(Object.assign({}, c));
        });
        LIB.fixEclipse = 1;
      }
    } catch (e) {}
  };
})();
Object.assign(FLAV, {
  "eclipse-twilight-pact": "Sign at dusk. The sky keeps its side of the bargain.",
  "eclipse-turning-sky": "Hold on. The whole sky is about to turn over.",
  "eclipse-watchfire": "By day it shows who hides. By night it pays the watch.",
  "eclipse-harvest-moon": "The victor gathers in the light. The loser, in the dark.",
  "eclipse-rally-at-dusk": "A bargain at noon. A whole army at midnight.",
  "eclipse-tithe-of-light": "The sun pays on time. The moon pays in grief.",
  "eclipse-tide-of-time": "Every turn of the sky leaves a coin behind.",
  "eclipse-fickle-fate": "Luck keeps its own hours.",
  "eclipse-solar-flare": "The closer to the edge of the sky, the harder it burns.",
  "eclipse-stand-at-first-light": "Dawn favours the bold. Night favours whoever stayed put.",
  "eclipse-long-shadow": "Walk the shadow. It always leads somewhere.",
});
SEALIDS.lasting.push(ecId("Twilight Pact"));
/* ---- the Eclipse track ---- */
function ecFx() {
  var f = ensureFx();
  if (!f.ec) f.ec = [];
  if (!f.ecnb) f.ecnb = [];
  return f;
}
function ecSt(k) {
  var f = ecFx();
  if (!f.ec[k]) f.ec[k] = { on: 0, v: 0, wt: 0, lt: 0, ul: { t: 0, n: 0 } };
  return f.ec[k];
}
function ecOn(k) {
  var s = G && G.fx && G.fx.ec && G.fx.ec[k];
  return !!(s && s.on);
}
/* the track, -4 (Night) to +4 (Day) */
function ecV(k) {
  var s = G && G.fx && G.fx.ec && G.fx.ec[k];
  return s && s.on ? s.v : 0;
}
function ecLevel(k) {
  return Math.abs(ecV(k));
}
function ecShift(k, d) {
  var s = ecSt(k);
  s.v = Math.max(-4, Math.min(4, s.v + d));
}
function ecNeed(k) {
  return ecOn(k) ? "" : "Play Twilight Pact first. Eclipse cards only work once your Eclipse track has started.";
}
/* each battle that ends with a winner moves the track of every seat in it that has one */
function ecBattle(b) {
  if (!b || !b.done || !b.sum || b.ecd) return;
  b.ecd = 1;
  var sm = b.sum,
    wins = sm.wins || [];
  (sm.all || []).forEach(function (o) {
    if (noSeat(o) || !ecOn(o)) return;
    var s = ecSt(o),
      lost = sm.lost && sm.lost[o],
      n = 0;
    if (lost)
      Object.keys(lost).forEach(function (x) {
        n += lost[x];
      });
    if (n) {
      if (s.ul.t !== G.turn) s.ul = { t: G.turn, n: 0 };
      s.ul.n += n;
    }
    if (!wins.length) return;
    if (wins.indexOf(o) >= 0) {
      s.wt = G.turn;
      ecShift(o, 1);
      log("🌗 " + F[o].name + " wins a battle. Eclipse " + (s.v > 0 ? "+" : "") + s.v + ".");
    } else {
      s.lt = G.turn;
      ecShift(o, -1);
      log("🌗 " + F[o].name + " loses a battle. Eclipse " + (s.v > 0 ? "+" : "") + s.v + ".");
    }
  });
}
(function () {
  var s0 = settle;
  settle = function (b) {
    var r = s0.apply(this, arguments);
    try {
      ecBattle(b);
    } catch (e) {}
    return r;
  };
  /* a new turn moves every track 1 towards 0 */
  var n0 = nextPhase;
  nextPhase = function () {
    var t = G && G.turn,
      r = n0.apply(this, arguments);
    try {
      if (G && G.turn > t && G.fx && G.fx.ec)
        G.fx.ec.forEach(function (s, k) {
          if (s && s.on && s.v) {
            s.v += s.v > 0 ? -1 : 1;
            log("🌗 " + F[k].name + "’s Eclipse drifts to " + (s.v > 0 ? "+" : "") + s.v + ".");
          }
        });
    } catch (e) {}
    return r;
  };
})();
/* ---- helpers ---- */
function ecHops(targets) {
  var d = {},
    q = [];
  targets.forEach(function (n) {
    if (d[n] === undefined) {
      d[n] = 0;
      q.push(n);
    }
  });
  for (var i = 0; i < q.length; i++)
    cells[q[i]].nb.forEach(function (w) {
      if (d[w] === undefined) {
        d[w] = d[q[i]] + 1;
        q.push(w);
      }
    });
  return d;
}
function ecBattleOf(k, p) {
  var b = battleAt(+p.bbat);
  return b && b.sides.indexOf(k) >= 0 ? b : null;
}
/* ---- card effects ---- */
FX[ecId("Twilight Pact")] = function (k) {
  var s = ecSt(k);
  if (s.on) return "Your Eclipse track has already started.";
  s.on = 1;
  s.v = 0;
  log("🌗 " + F[k].name + " seals a Twilight Pact. Their Eclipse track starts.");
  return "";
};
FXSPEC[ecId("Twilight Pact")] = [];
FX[ecId("Turning Sky")] = function (k) {
  var e = ecNeed(k);
  if (e) return e;
  var v = ecV(k);
  if (v >= 2) ecSt(k).v = -2;
  else if (v <= -2) ecSt(k).v = 2;
  else return "Play this at Eclipse +2 or higher, or at -2 or lower.";
  log("🌗 " + F[k].name + "’s sky turns over. Eclipse " + (ecV(k) > 0 ? "+" : "") + ecV(k) + ".");
  return "";
};
FXSPEC[ecId("Turning Sky")] = [];
FX[ecId("Watchfire")] = function (k) {
  var e = ecNeed(k);
  if (e) return e;
  if (ecV(k) >= 0) {
    var area = {};
    G.units.forEach(function (u) {
      if (u.dead || u.cd || u.owner !== k) return;
      area[u.at] = 1;
      sWithin(u.at, 2).forEach(function (w) {
        area[w] = 1;
      });
    });
    var nu = 0,
      nt = 0;
    G.units.forEach(function (u) {
      if (!u.dead && u.owner !== k && !allied(u.owner, k) && area[u.at] && u.hid) {
        u.hid = false;
        nu++;
      }
    });
    nu += crExpose(area);
    (G.traps || []).forEach(function (t) {
      if (t.o !== k && !allied(t.o, k) && area[t.at] && t.hid) {
        t.hid = false;
        nt++;
      }
    });
    log("🔥 " + F[k].name + "’s Watchfire reveals " + nu + " hidden unit" + (nu === 1 ? "" : "s") + " and " + nt + " Trap card" + (nt === 1 ? "" : "s") + ".");
  } else {
    G.gold[k] += 25;
    ecFx().ecnb[k] = G.turn;
    log("🔥 " + F[k].name + "’s Watchfire gains 25g. They cannot buy units this turn.");
  }
  return "";
};
FXSPEC[ecId("Watchfire")] = [];
(function () {
  var db = doBuy;
  doBuy = function (id, k, z) {
    if (G && G.fx && G.fx.ecnb && G.fx.ecnb[k] === G.turn) return "Watchfire: you cannot buy units this turn.";
    return db.apply(this, arguments);
  };
})();
FX[ecId("Harvest Moon")] = function (k) {
  var e = ecNeed(k),
    C = ensureCards(),
    s = ecSt(k),
    day = ecV(k) >= 0;
  if (e) return e;
  var ids = [];
  if (day) {
    if (s.wt !== G.turn) return "You have not won a battle this turn.";
    for (var j = C.pile[k].length - 1; j >= 0 && ids.length < 3; j--) ids.push(C.pile[k][j]);
    if (!ids.length) return "Your draw pile is empty.";
  } else {
    if (s.lt !== G.turn) return "You have not lost a battle this turn.";
    C.disc[k].forEach(function (id) {
      if (ids.indexOf(id) < 0 && cardById(id) && id !== ecId("Harvest Moon")) ids.push(id);
    });
    if (!ids.length) return "Your discard pile has no Event cards.";
  }
  chcOpen(
    k,
    "ecmoon",
    "🌕 Harvest Moon",
    day ? "Pick one of the top 3 cards of your draw pile to draw." : "Pick a card from your discard pile to draw.",
    ids.map(function (id) {
      var c = cardById(id);
      return { v: id, name: c.name, tag: "Event card", text: cardBlurb(c.id, c.text || "") };
    }),
  );
  return "";
};
FXSPEC[ecId("Harvest Moon")] = [];
CHCRUN.ecmoon = function (k, o) {
  var C = ensureCards(),
    day = ecV(k) >= 0,
    L = day ? C.pile[k] : C.disc[k],
    i = L.lastIndexOf(o.v);
  if (i >= 0) {
    L.splice(i, 1);
    C.hand[k].push(o.v);
    log("🌕 " + F[k].name + "’s Harvest Moon draws " + (cardById(o.v) ? cardById(o.v).name : "a card") + ".");
  }
  return "";
};
FX[ecId("Rally at Dusk")] = function (k, p) {
  var e = ecNeed(k);
  if (e) return e;
  if (ecV(k) >= 0) {
    chFx().coa.push({ t: G.turn, k: k, left: 1, free: 0 });
    log("🌅 " + F[k].name + "’s next unit this turn costs 50% less.");
    return "";
  }
  var n = +p.ec_sp;
  if (!cells[n] || !bsLand(n) || !ownC(cells[n], k) || bsFoesAt(k, n).length) return "Pick a space you control with no enemy units.";
  for (var i = 0; i < 10; i++) {
    var u = addUnit("foot", k, n);
    u.left = 0;
    setSt(u, "Frozen", G.turn, { ec: 1 });
  }
  G.fx.rcq = (G.fx.rcq || []).concat([{ id: G.nid++, at: n, def: "foot", o: k }]).slice(-8);
  log("🌅 " + F[k].name + "’s Rally at Dusk raises 10 Foot Soldiers at " + cells[n].name + ".");
  return "";
};
FXSPEC[ecId("Rally at Dusk")] = ["ec_sp"];
SPACEK.push("ec_sp");
OPTPK.ec_sp = 1;
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    if (kind === "ec_sp") {
      if (ecV(k) < 0)
        cells.forEach(function (c, n) {
          if (bsLand(n) && ownC(c, k) && !bsFoesAt(k, n).length) o.push([n, c.name]);
        });
      return true;
    }
    return o2(k, kind, id, P, o);
  };
  var w0 = fxWhyNot;
  fxWhyNot = function (kind, id, n) {
    if (kind === "ec_sp") return "Choice: a land space you control with no enemy units (Night only).";
    return w0(kind, id, n);
  };
})();
FX[ecId("Tithe of Light")] = function (k) {
  var e = ecNeed(k);
  if (e) return e;
  var g;
  if (ecV(k) >= 0) g = 15;
  else {
    var s = ecSt(k);
    g = Math.min(25, 5 * (s.ul.t === G.turn ? s.ul.n : 0));
  }
  G.gold[k] += g;
  log("☀️ " + F[k].name + "’s Tithe of Light gains " + g + "g.");
  return "";
};
FXSPEC[ecId("Tithe of Light")] = [];
FX[ecId("Tide of Time")] = function (k) {
  var e = ecNeed(k);
  if (e) return e;
  if (ecV(k) >= 0) {
    ecShift(k, -1);
    var n = drawFor(k, 2);
    log("🌗 " + F[k].name + "’s Tide of Time draws " + n + " Event card" + (n === 1 ? "" : "s") + ". Eclipse " + (ecV(k) > 0 ? "+" : "") + ecV(k) + ".");
  } else {
    ecShift(k, 1);
    G.gold[k] += 15;
    log("🌗 " + F[k].name + "’s Tide of Time gains 15g. Eclipse " + (ecV(k) > 0 ? "+" : "") + ecV(k) + ".");
  }
  return "";
};
FXSPEC[ecId("Tide of Time")] = [];
FX[ecId("Fickle Fate")] = function (k, p) {
  var e = ecNeed(k);
  if (e) return e;
  var b = ecBattleOf(k, p);
  if (!b) return "Pick a battle you are in.";
  b.fav = b.fav || {};
  b.fav[k] = 1;
  if (ecV(k) < 0) {
    b.efav = b.efav || {};
    b.efav[k] = 1;
  }
  b.log.push(F[k].name + " has Fickle Fate: missed attacks are re-rolled " + (ecV(k) < 0 ? "for the rest of the combat." : "for 1 combat round."));
  log("🎲 " + F[k].name + "’s Fickle Fate turns the dice.");
  return "";
};
FXSPEC[ecId("Fickle Fate")] = ["bbat"];
FX[ecId("Solar Flare")] = function (k, p) {
  var e = ecNeed(k);
  if (e) return e;
  var n = +p.ch_en;
  if (!cells[n] || !chFoes(k, n).length) return "Pick a space with enemy units.";
  var h = ecLevel(k);
  if (!h) return "Your Eclipse is at 0, so Solar Flare would deal no hits.";
  var spots = [n];
  if (ecV(k) < 0)
    cells[n].nb.forEach(function (w) {
      if (chFoes(k, w).length) spots.push(w);
    });
  spots.forEach(function (w) {
    chHits(k, w, h, "ec-flare");
  });
  log("☀️ " + F[k].name + "’s Solar Flare hits " + spots.map(function (w) { return cells[w].name; }).join(", ") + " " + h + " time" + (h === 1 ? "" : "s") + " each.");
  return "";
};
FXSPEC[ecId("Solar Flare")] = ["ch_en"];
STATUS["Granted: Tough"] = { ic: "🛡️", kind: "pos", t: "Has Tough." };
(function () {
  var k0 = kw;
  kw = function (u, n) {
    return k0.apply(this, arguments) || (n === "tough" && !!u && hasSt(u, "Granted: Tough"));
  };
})();
FX[ecId("Stand at First Light")] = function (k, p) {
  var e = ecNeed(k);
  if (e) return e;
  var b = ecBattleOf(k, p),
    day = ecV(k) >= 0;
  if (!b) return "Pick a battle you are in.";
  var att = !!(b.att && b.att[k]);
  if (day && !att) return "You are not attacking in that battle.";
  if (!day && att) return "You are not defending in that battle.";
  var n = 0;
  G.units.forEach(function (u) {
    if (u.owner === k && u.at === b.at && !u.dead && !u.cd && u.def !== "castle" && u.def !== "fort") {
      setSt(u, day ? "Granted: First strike" : "Granted: Tough", G.turn, { ec: 1 });
      n++;
    }
  });
  log("🌅 " + F[k].name + "’s Stand at First Light gives " + n + " unit" + (n === 1 ? "" : "s") + " " + (day ? "First strike" : "Tough") + " this turn.");
  return "";
};
FXSPEC[ecId("Stand at First Light")] = ["bbat"];
FX[ecId("Long Shadow")] = function (k, p) {
  var e = ecNeed(k);
  if (e) return e;
  var g = chGrp(k, +p.gat),
    day = ecV(k) >= 0;
  if (!g.length) return "Pick a space with your units.";
  g.forEach(function (u) {
    u.left += 1;
    u.lsx = G.turn;
    u.lsd = day ? 1 : 0;
  });
  log("🌒 " + F[k].name + "’s Long Shadow gives the group at " + cells[+p.gat].name + " +1 move towards " + (day ? "the enemy." : "their capital."));
  return "";
};
FXSPEC[ecId("Long Shadow")] = ["gat"];
/* Long Shadow: a unit with its extra step may only spend it on a space that ends closer to the nearest enemy group (Day) or the capital (Night) */
(function () {
  var rc = reachCore;
  reachCore = function (idm) {
    var r = rc.apply(this, arguments);
    try {
      if (!r || !r.dist || !G || !idm) return r;
      var us = G.units.filter(function (u) {
        return idm[u.id] && !u.dead && u.lsx === G.turn;
      });
      if (!us.length) return r;
      var u0 = us[0],
        tg = [];
      if (u0.lsd)
        G.units.forEach(function (x) {
          if (!x.dead && !x.cd && !neut(x) && x.owner !== u0.owner && foe(u0.owner, x.owner) && x.def !== "castle" && x.def !== "fort" && tg.indexOf(x.at) < 0) tg.push(x.at);
        });
      else
        cells.forEach(function (c, n) {
          if (c.cap === u0.owner) tg.push(n);
        });
      if (!tg.length) return r;
      var hop = ecHops(tg),
        base =
          Math.min.apply(
            null,
            us.map(function (u) {
              return u.left;
            }),
          ) - 1;
      Object.keys(r.dist).forEach(function (n) {
        if (r.dist[n] > base && !(hop[n] < hop[u0.at])) delete r.dist[n];
      });
    } catch (e) {}
    return r;
  };
})();
/* a battle round re-rolls again for a side with Fickle Fate at Night (the per-round reset in 150 keeps b.efav) */
/* ---- the Eclipse bar by the hand ---- */
(function () {
  var rh = renderHandBar;
  renderHandBar = function () {
    var r = rh.apply(this, arguments);
    try {
      var H = document.getElementById("handbar"),
        k = typeof acting === "number" ? acting : 0,
        s = G && G.fx && G.fx.ec && G.fx.ec[k],
        old = document.getElementById("eclbar");
      if (old) old.remove();
      if (!H || !s || !s.on) return r;
      var cs = "";
      for (var v = 4; v >= -4; v--) cs += '<i class="ecc' + (v >= 0 ? " day" : " night") + (v === s.v ? " now" : "") + '"></i>';
      var b = document.createElement("div");
      b.id = "eclbar";
      b.className = "eclbar " + (s.v >= 0 ? "isday" : "isnight");
      b.title = "Your Eclipse track. Win a battle for +1, lose one for -1, and each new turn it moves 1 towards 0. At 0 or higher it is Day, lower it is Night.";
      b.innerHTML = "<b>" + (s.v >= 0 ? "☀️ Day" : "🌙 Night") + '</b><span class="ecb">' + cs + '</span><span class="ecn">' + (s.v > 0 ? "+" : "") + s.v + "</span>";
      H.appendChild(b);
    } catch (e) {}
    return r;
  };
})();
/* the picture of each card is gold by day and blue by night (x.n, read at play time, before the card changes the track) and Solar Flare's size follows its hits */
(function () {
  ECDATA.forEach(function (c) {
    var id = ecId(c[2]),
      f = FX[id];
    if (!f) return;
    FX[id] = function (k) {
      var night = ecOn(k) && ecV(k) < 0,
        lv = ecLevel(k),
        r = f.apply(this, arguments);
      try {
        if (r === "" && G.cfxNext && G.cfxNext.cid === id) {
          G.cfxNext.x = Object.assign({}, G.cfxNext.x || {}, { n: night ? 1 : 0, l: lv });
          if (id === ecId("Solar Flare")) G.cfxNext.tier = lv >= 4 ? 3 : lv >= 2 ? 2 : 1;
        }
      } catch (e) {}
      return r;
    };
  });
})();
window.RealmEclipse = { hand: function () { renderHandBar(); }, id: ecId, st: ecSt, on: ecOn, v: ecV, level: ecLevel, shift: ecShift, battle: ecBattle, data: ECDATA };
