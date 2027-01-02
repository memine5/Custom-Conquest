/* ===== Arcana deck (Request FI): mana and a spellbook. =====
   The deck holds one real card, the Arcane Pact (Lasting, any phase). Once it is played the player draws no Event cards: every card they
   would draw gives 10 mana instead (max 20 x hand size) and the 20 spells of the spellbook can be cast with mana.
   G.fx.ar[seat] = {on, mana, bank, cap:{t,n}, kil:{t,n}}
     on    the Pact was played      bank  cards drawn before the Pact (turned into mana when it is played)
     cap   spaces captured on turn t  kil   enemy units killed on turn t (read by Siphon Mana and Soul Harvest)
   A spell is a library card `arcana-<name>` that never sits in a pile. Casting = intent {a:"arcast", id, p}: the spell is put in the
   hand for one moment and goes through doPlayFx (so pictures, announcements, Silence and Counterspell all treat it as a card), then
   it is removed again and the mana is paid only if the effect worked. A spell with a reference card runs that card's effect.
   Other state in G.fx: arsil[seat] = turn Silence disabled the seat's Treasure cards, arcoa = next unit free. */
var ARC = "#3d35c8";
BDECKS.push(["arcana", "Arcana", "Spend mana to cast spells from a spellbook.", ARC]);
/* name, phase, mana cost, text, reference card (its effect and its picks), picks (when there is no reference) */
var ARSPELLS = [
  ["Silence", "Draw", 10, "Pick a player. They cannot play Event cards or use their Treasure cards this turn. You can cast it once each turn.", "stars-silence"],
  ["Time Stop", "Draw", 20, "Take your next Move phase before everyone else. Other kingdoms cannot move until you end your move.", "momentum-bullet-time"],
  [
    "Wall of Fire",
    "Move",
    10,
    "Pick a space next to an allied space, and a second space within two spaces of it. Create a wall of fire between them. Units that enter either space take a 1d10 attack.",
    "spark-wall-of-fire",
  ],
  ["Arcane Gate", "Move", 10, "Pick 2 land spaces you control. For 3 turns, your units can move between them as if they were adjacent.", "stars-wormhole"],
  [
    "Misty Step",
    "Move",
    5,
    "Teleport one of your groups to a space up to 2 away with no enemies on it. If it was in a battle, it leaves the battle.",
    "stars-moonlit-path",
  ],
  ["Blessing", "Combat", 5, "Pick a space with your units. They get +1 to their attack rolls this turn.", "", ["gat"]],
  ["Ray of Sickness", "Combat", 5, "Pick a space with enemy units. They get -1 to their attack rolls this turn (d6 rolls excepted).", "", ["ch_en"]],
  [
    "Magic Missile",
    "Combat",
    20,
    "Pick a space with your Wizards and an enemy space next to it. Each of those Wizards rolls an attack against it.",
    "stars-starlance",
  ],
  ["Siphon Mana", "Conquest", 5, "Gain 5 mana for each space you captured this turn. Maximum 20 mana.", "", []],
  ["Soul Harvest", "Conquest", 10, "Gain 1 mana for each enemy unit you destroyed this turn, rounded down to a multiple of 5. Maximum 20 mana.", "", []],
  ["Shield", "Recruit", 10, "Pick a space you or an ally control. Place a Shield over it and the spaces next to it that blocks damaging effects.", "sleet-snowglobe"],
  ["Conjure Army", "Recruit", 5, "The next unit you buy this turn is free and can be placed on any space you control.", "", []],
  ["Alchemy", "Income", 5, "Gain 5g.", "", []],
  ["Conjure Treasure", "Income", 20, "Draw a Treasure card.", "", []],
  [
    "Dispel",
    "Any",
    10,
    "Pick a space. Remove every ongoing effect there, such as ignite, smoke, a wall of fire or a Shield.",
    "",
    ["anyat"],
  ],
  ["Disintegrate", "Any", 10, "Pick a space with enemy units. Deal 1d4 hits of 2 damage each to it.", "stars-shooting-star"],
  [
    "Meteor Shower",
    "Any",
    10,
    "Pick a space with enemy units. Deal 1d4 hits to it and half that many (rounded down) to each adjacent space with enemy units.",
    "stars-meteor-shower",
  ],
  [
    "Counterspell",
    "Any",
    10,
    "Play when another player plays an Event card or casts a spell. Cancel it. An Event card goes back to their hand, and neither can be played again this turn.",
    "",
    [],
  ],
  ["Gravity Well", "Any", 10, "Pick a space. Every unit on the spaces next to it is pulled into it. This can start battles.", "stars-black-hole"],
  [
    "Truesight",
    "Any",
    5,
    "Reveal every hidden enemy unit and hidden Trap card within 2 spaces of your units (only you can see them). Also reveals dungeon guardians in range.",
    "stars-starlight",
  ],
];
function arId(n) {
  return "arcana-" + slug(n);
}
var ARPACT = arId("Arcane Pact"),
  ARSP = {},
  ARIDS = [];
ARSPELLS.forEach(function (s) {
  var id = arId(s[0]);
  ARSP[id] = { id: id, name: s[0], ph: s[1], cost: s[2], text: s[3], ref: s[4], pk: s[5] };
  ARIDS.push(id);
});
var ARPACTTEXT =
  "Open your spellbook. From now on every Event card you would draw gives you 10 mana instead, up to 20 mana for each Event card your hand can hold. Gain the mana for the Event cards you drew before playing this, including your starting hand. Cast the spells of your spellbook by paying mana.";
BC.arcana = [[1, "Any", "Arcane Pact", ARPACTTEXT]].concat(
  ARSPELLS.map(function (s) {
    return [1, s[1], s[0], "Pay " + s[2] + " mana. " + s[3]];
  }),
);
CARDWORDS[ARPACT] = [ARPACTTEXT, ARPACTTEXT, ARPACTTEXT];
ARIDS.forEach(function (id) {
  var t = "Pay " + ARSP[id].cost + " mana. " + ARSP[id].text;
  CARDWORDS[id] = [t, t, t];
});
/* add Arcana to the built-in library and to saved libraries (same pattern as the Eclipse deck) */
(function () {
  var bl = builtinLib(),
    sd = bl.decks.filter(function (d) {
      return d.id === "arcana";
    })[0],
    ci = BUILTIN_LIB.decks.findIndex(function (d) {
      return d.kind;
    });
  if (sd && !BUILTIN_LIB.decks.some(function (d) { return d.id === "arcana"; })) {
    if (ci < 0) BUILTIN_LIB.decks.push(sd);
    else BUILTIN_LIB.decks.splice(ci, 0, sd);
    bl.cards.forEach(function (c) {
      if (c.deck === "arcana" && !BUILTIN_LIB.cards.some(function (x) { return x.id === c.id; })) BUILTIN_LIB.cards.push(c);
    });
  }
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      if (LIB && LIB.decks && LIB.cards && !LIB.cleared && !LIB.fixArcana) {
        if (!LIB.decks.some(function (d) { return d.id === "arcana"; })) {
          var bd = BUILTIN_LIB.decks.filter(function (d) { return d.id === "arcana"; })[0],
            c2 = LIB.decks.findIndex(function (d) { return d.kind; });
          if (bd) {
            if (c2 < 0) LIB.decks.push(Object.assign({}, bd));
            else LIB.decks.splice(c2, 0, Object.assign({}, bd));
          }
        }
        BUILTIN_LIB.cards.forEach(function (c) {
          if (c.deck === "arcana" && !LIB.cards.some(function (x) { return x.id === c.id; })) LIB.cards.push(Object.assign({}, c));
        });
        LIB.fixArcana = 1;
      }
    } catch (e) {}
  };
})();
Object.assign(FLAV, {
  "arcana-arcane-pact": "Every page was already written. You only have to pay for the ink.",
  "arcana-silence": "Some doors close from the inside.",
  "arcana-time-stop": "Take all the time you like. They have none.",
  "arcana-wall-of-fire": "A line, drawn in light and a little regret.",
  "arcana-arcane-gate": "Two doors, one hallway, no distance at all.",
  "arcana-misty-step": "Here, then there, and a little wet in between.",
  "arcana-blessing": "A small kindness, aimed with great care.",
  "arcana-ray-of-sickness": "A small unkindness, aimed with greater care.",
  "arcana-magic-missile": "It never misses. It only arrives.",
  "arcana-siphon-mana": "A taken field is a full well.",
  "arcana-soul-harvest": "The fallen leave their change behind.",
  "arcana-shield": "Not a wall. A rule that nothing may pass.",
  "arcana-conjure-army": "They were never anywhere else. They simply were not yet.",
  "arcana-alchemy": "Lead is only gold that has not been asked nicely.",
  "arcana-conjure-treasure": "Reach into the air. It has been holding something for you.",
  "arcana-dispel": "Every working has an end. This is the end.",
  "arcana-disintegrate": "A small word and a smaller pile of dust.",
  "arcana-meteor-shower": "The sky has opinions, and now it shares them.",
  "arcana-counterspell": "I know the ending. Allow me to edit it.",
  "arcana-gravity-well": "Everything wants to be closer. Help it.",
  "arcana-truesight": "Nothing is hidden. It is only not yet looked at.",
});
SEALIDS.lasting.push(ARPACT);
/* ---- mana ---- */
function arFx() {
  var f = ensureFx();
  if (!f.ar) f.ar = [];
  if (!f.arsil) f.arsil = [];
  return f;
}
function arSt(k) {
  var f = arFx();
  if (!f.ar[k]) f.ar[k] = { on: 0, mana: 0, bank: 0, cap: { t: 0, n: 0 }, kil: { t: 0, n: 0 } };
  return f.ar[k];
}
function arOn(k) {
  var s = G && G.fx && G.fx.ar && G.fx.ar[k];
  return !!(s && s.on);
}
function arMana(k) {
  var s = G && G.fx && G.fx.ar && G.fx.ar[k];
  return s && s.on ? s.mana : 0;
}
function arMax(k) {
  return 20 * hmax(k);
}
function arGain(k, n) {
  var s = arSt(k),
    b = s.mana;
  s.mana = Math.max(0, Math.min(arMax(k), s.mana + n));
  return s.mana - b;
}
function arIsSpell(id) {
  return !!ARSP[id];
}
/* every card a player would draw is 10 mana instead (the opening hand gives nothing) */
var AROPEN = false,
  AROCNT = {};
(function () {
  var d0 = drawFor;
  drawFor = function (k, n) {
    var C = ensureCards();
    if (C.deck[k] !== "arcana") return d0.apply(this, arguments);
    if (AROPEN && n > 0) {
      /* the starting cards and that turn's draw are counted, and turned into the Pact's mana when the opening Draw phase ends */
      AROCNT[k] = (AROCNT[k] || 0) + n;
      return 0;
    }
    if (!(n > 0)) return 0;
    if (arOn(k)) {
      var g = arGain(k, 10 * n);
      log("🔮 " + F[k].name + " gains " + g + " mana (" + arSt(k).mana + "/" + arMax(k) + ").");
    } else arSt(k).bank += n;
    return 0;
  };
  var dp = drawPhase;
  drawPhase = function () {
    var opening = !ensureCards().opened;
    AROPEN = opening;
    if (opening) AROCNT = {};
    try {
      return dp.apply(this, arguments);
    } finally {
      AROPEN = false;
      /* the starting hand (the Pact counts as one of its cards) and the first draw are worth 10 mana a card, held until the Pact is played */
      if (opening && G && !G.noCards)
        seatKs().forEach(function (k) {
          if (ensureCards().deck[k] === "arcana" && !isOff(k))
            arSt(k).bank = (AROCNT[k] || 0) + (ensureCards().hand[k].indexOf(ARPACT) >= 0 ? 1 : 0);
        });
    }
  };
  /* the deck is the Pact only (the spells are never drawn) */
  var bp = buildPile;
  buildPile = function (id) {
    var out = bp.apply(this, arguments);
    if (id === "arcana") return out.filter(function (c) { return c === ARPACT; });
    /* Chaos holds one of every card: the spells that can be played from a hand come too (not the Pact or Counterspell) */
    var ch = deckById(id);
    var keep = ch && ch.kind === "chaos";
    return out.filter(function (c) {
      return c.indexOf("arcana-") !== 0 || (keep && arIsSpell(c) && c !== arId("Counterspell"));
    });
  };
})();
/* no spell card stays in a pile, hand or discard pile */
function arClean() {
  var C = G && G.cards;
  if (!C) return;
  ["hand", "disc", "pile"].forEach(function (w) {
    (C[w] || []).forEach(function (L, i) {
      if (C.deck && C.deck[i] !== "arcana") return; /* other decks may hold spell cards (Chaos) */
      if (L && L.some(arIsSpell)) C[w][i] = L.filter(function (x) { return !arIsSpell(x); });
    });
  });
}
(function () {
  var cm = commit;
  commit = function () {
    try {
      arClean();
    } catch (e) {}
    return cm.apply(this, arguments);
  };
})();
/* ---- Siphon Mana and Soul Harvest read what happened this turn ---- */
(function () {
  var cq = conquest;
  conquest = function () {
    var before = cells.map(function (c) { return c.owner; }),
      r = cq.apply(this, arguments);
    try {
      if (G && G.fx && G.fx.ar)
        G.fx.ar.forEach(function (s, k) {
          if (!s) return;
          var n = 0,
            L = [];
          cells.forEach(function (c, i) {
            if (!c.sea && !c.dungeon && c.owner === k && before[i] !== k) {
              n++;
              L.push(i);
            }
          });
          if (s.cap.t !== G.turn) s.cap = { t: G.turn, n: 0 };
          s.cap.n += n;
          s.cap.at = (s.cap.at || []).concat(L);
        });
    } catch (e) {}
    return r;
  };
  var s0 = settle;
  settle = function (b) {
    var r = s0.apply(this, arguments);
    try {
      if (b && b.done && b.sum && !b.ark) {
        b.ark = 1;
        var sm = b.sum;
        (sm.all || []).forEach(function (o) {
          if (!G.fx || !G.fx.ar || !G.fx.ar[o]) return;
          var n = 0;
          Object.keys(sm.lost || {}).forEach(function (q) {
            if (+q === o || allied(+q, o)) return;
            Object.keys(sm.lost[q]).forEach(function (x) {
              n += sm.lost[q][x];
            });
          });
          if (!n) return;
          var s = G.fx.ar[o];
          if (s.kil.t !== G.turn) s.kil = { t: G.turn, n: 0 };
          s.kil.n += n;
          s.kil.at = (s.kil.at || []).concat(b.at);
        });
      }
    } catch (e) {}
    return r;
  };
})();
/* what the scene of a spell needs to know */
function arX(x) {
  if (G.cfxNext) G.cfxNext.x = Object.assign(G.cfxNext.x || {}, x);
}
function arTurnN(o, t) {
  return o && o.t === G.turn ? o.n : 0;
}
/* ---- Silence also switches off Treasure cards ---- */
(function () {
  var th = tHas,
    tu = tU;
  function off(k) {
    return !!(G && G.fx && G.fx.arsil && G.fx.arsil[k] === G.turn);
  }
  tHas = function (k) {
    if (off(k)) return null;
    return th.apply(this, arguments);
  };
  tU = function (u) {
    if (u && off(u.owner)) return false;
    return tu.apply(this, arguments);
  };
})();
/* ---- the spells ---- */
function arLock(k, id) {
  var C = ensureCards();
  return !!(C.lock && C.lock[k] && C.lock[k].cid === id && C.lock[k].t === G.turn);
}
/* why this spell cannot be cast now ("" = it can) */
function arWhy(k, id) {
  var sp = ARSP[id],
    C = ensureCards();
  if (!sp) return "That is not a spell.";
  if (C.deck[k] !== "arcana") return "Only Arcana players have a spellbook.";
  if (!arOn(k)) return "Play the Arcane Pact first.";
  if (typeof sSilenced === "function" && sSilenced(k)) return "You are under an Eclipse. You cannot cast spells this turn.";
  if (arLock(k, id)) return "That spell was countered. You cannot cast it again this turn.";
  if (!sbFree() && sp.ph !== "Any" && sp.ph !== PH[G.ph]) return "Cast it in the " + sp.ph + " phase.";
  if (arMana(k) < sp.cost) return "You need " + sp.cost + " mana.";
  if (id === arId("Counterspell")) return crOn() ? (crCtrWin() ? "" : "Cast it when the god casts a surprise spell.") : G.pend && G.pend.k !== k ? "" : "Cast it when another player plays a card.";
  return "";
}
function arRef(id) {
  return (ARSP[id] && ARSP[id].ref) || id;
}
ARIDS.forEach(function (id) {
  var sp = ARSP[id];
  FXSPEC[id] = sp.ref ? (FXSPEC[sp.ref] || []).slice() : (sp.pk || []).slice();
});
/* the pick lists and the "no valid targets" check use the card the spell copies */
(function () {
  var ob = fxOptsBase,
    nt = fxNoTgt,
    wn = fxWhyNot;
  fxOptsBase = function (k, kind, id, P) {
    return ob.call(this, k, kind, arRef(id), P);
  };
  fxNoTgt = function (id, k) {
    return nt.call(this, arRef(id), k);
  };
  fxWhyNot = function (kind, id, n) {
    return wn.call(this, kind, arRef(id), n);
  };
})();
FX[ARPACT] = function (k) {
  var s = arSt(k);
  if (ensureCards().deck[k] !== "arcana") return "Only Arcana players can open the spellbook.";
  if (s.on) return "Your spellbook is already open.";
  s.on = 1;
  s.mana = 0;
  var g = arGain(k, 10 * s.bank);
  s.bank = 0;
  log("🔮 " + F[k].name + " opens their spellbook" + (g ? " and gains " + g + " mana." : "."));
  return "";
};
FXSPEC[ARPACT] = [];
ARIDS.forEach(function (id) {
  var sp = ARSP[id];
  if (sp.ref && FX[sp.ref]) {
    FX[id] = function (k, p) {
      var r = FX[sp.ref](k, p, id);
      if (!r && id === arId("Silence")) {
        var f = arFx();
        f.arsil[+p.pl] = G.turn;
      }
      /* its wall burns violet */
      if (!r && id === arId("Wall of Fire")) arFx().wall.slice(-1)[0].aq = 1;
      return r;
    };
  }
});
FX[arId("Blessing")] = function (k, p) {
  var at = +p.gat;
  if (!cells[at] || !chGrp(k, at).length) return "Pick a space with your units.";
  chFx().chm.push({ t: G.turn, k: k, at: at, v: 1, foe: 0, ar: 1 });
  log("🔮 " + F[k].name + "’s Blessing gives the group at " + cells[at].name + " +1 to attack rolls this turn.");
  return "";
};
FX[arId("Ray of Sickness")] = function (k, p) {
  var at = +p.ch_en;
  if (!cells[at] || !chFoes(k, at).length) return "Pick a space with enemy units.";
  chFx().chm.push({ t: G.turn, k: k, at: at, v: -1, foe: 1, ar: 1 });
  log("🔮 " + F[k].name + "’s Ray of Sickness gives the enemy units at " + cells[at].name + " -1 to attack rolls this turn.");
  return "";
};
FX[arId("Siphon Mana")] = function (k) {
  if (!arOn(k)) return "You need an open spellbook to gain mana.";
  var n = arTurnN(arSt(k).cap),
    g = Math.min(20, 5 * n);
  if (!g) return "You have not captured any space this turn.";
  var got = arGain(k, g);
  arX({ g: got, l: (arSt(k).cap.at || []).slice(0, 12) });
  log("🔮 " + F[k].name + " siphons " + got + " mana from " + n + " captured space" + (n === 1 ? "" : "s") + ".");
  return "";
};
FX[arId("Soul Harvest")] = function (k) {
  if (!arOn(k)) return "You need an open spellbook to gain mana.";
  var n = arTurnN(arSt(k).kil),
    g = Math.min(20, Math.floor(n / 5) * 5);
  if (!g) return "You need to have destroyed at least 5 enemy units this turn.";
  arX({ g: arGain(k, g), l: (arSt(k).kil.at || []).slice(-6) });
  log("🔮 " + F[k].name + " harvests " + g + " mana from " + n + " fallen enemy units.");
  return "";
};
FX[arId("Conjure Army")] = function (k) {
  var f = arFx();
  f.arcoa = f.arcoa || [];
  f.arcoa[k] = { t: G.turn, left: 1 };
  log("🔮 " + F[k].name + " conjures an army: their next unit this turn is free and can go on any space they control.");
  return "";
};
FX[arId("Alchemy")] = function (k) {
  G.gold[k] += 5;
  log("🔮 " + F[k].name + " turns lead to gold and gains 5g.");
  return "";
};
FX[arId("Conjure Treasure")] = function (k) {
  var T = ensureTr(),
    b = T.hand[k].length;
  if (b >= tmax(k)) return "Your Treasure hand is full.";
  tDraw(k);
  if (T.hand[k].length <= b) return "No Treasure card could be drawn.";
  log("🔮 " + F[k].name + " conjures a Treasure card.");
  return "";
};
FX[arId("Dispel")] = function (k, p) {
  var n = +p.anyat;
  if (!cells[n] || cells[n].dungeon) return "Pick a space.";
  var f = ensureFx(),
    dc,
    r = [];
  if (f.ign && f.ign.some(function (x) { return x.at === n; })) {
    f.ign = f.ign.filter(function (x) { return x.at !== n; });
    r.push("ignite");
  }
  if (f.smoke && f.smoke[n]) {
    delete f.smoke[n];
    r.push("smoke");
  }
  if (f.wall && f.wall.some(function (w) { return w.a === n || w.b === n; })) {
    f.wall = f.wall.filter(function (w) { return w.a !== n && w.b !== n; });
    r.push("a wall of fire");
  }
  if (f.dome && f.dome.some(function (d) { return d.cells.indexOf(n) >= 0; })) {
    dc = f.dome.filter(function (d) { return d.cells.indexOf(n) >= 0; })[0].cells;
    f.dome = f.dome.filter(function (d) { return d.cells.indexOf(n) < 0; });
    r.push("a Shield");
  }
  if (!r.length) return "There are no ongoing card effects there.";
  arX({ r: r.join(), d: dc });
  log("🔮 " + F[k].name + " dispels " + r.join(", ") + " at " + cells[n].name + ".");
  return "";
};
FX[arId("Counterspell")] = function () {
  return "Counterspell is cast from the spellbook when another player plays a card.";
};
/* Conjure Army: the next unit is free and goes on any land space you control */
(function () {
  function army(k) {
    var a = G && G.fx && G.fx.arcoa && G.fx.arcoa[k];
    return a && a.t === G.turn && a.left > 0 ? a : null;
  }
  var pf = priceFor,
    up = usePrice,
    pc = placeCheck;
  priceFor = function (d, k) {
    return army(k) ? 0 : pf.apply(this, arguments);
  };
  usePrice = function (d, k) {
    up.apply(this, arguments);
    var a = army(k);
    if (a) a.left--;
  };
  placeCheck = function (d, k, z) {
    var r = pc.apply(this, arguments),
      zc = cells[z];
    if (r.err && army(k) && d.id !== "castle" && zc && !zc.sea && !zc.dungeon && ownC(zc, k) && !hasKw(d, "seaborne"))
      return { err: "", src: null, board: false };
    return r;
  };
})();
/* ---- casting ---- */
function doArCast(k, it) {
  var id = it.id,
    sp = ARSP[id];
  if (!sp) return "Pick a spell from your spellbook.";
  if (id === arId("Counterspell")) return "Cast Counterspell when another player plays a card.";
  var e = arWhy(k, id);
  if (e) return e;
  var C = ensureCards(),
    i = C.hand[k].length;
  C.hand[k].push(id);
  var ph0 = G.ph,
    out;
  if (sbFree() && sp.ph !== "Any") G.ph = PH.indexOf(sp.ph);
  try {
    out = wrapPlay(k, { a: "playfx", i: i, src: "" }, function () {
      var er = doPlayFx(k, i, it.p || {}, "");
      if (!er) arSt(k).mana -= sp.cost;
      return er;
    });
  } finally {
    if (sbFree()) G.ph = ph0;
    var j = C.hand[k].lastIndexOf(id);
    if (j >= 0) C.hand[k].splice(j, 1);
    var d = C.disc[k].lastIndexOf(id);
    if (d >= 0) C.disc[k].splice(d, 1);
  }
  return out;
}
/* the Arcana pick list sends {a:"playfx", src:"ar", i: 1000 + spell number} */
(function () {
  var ai = applyIntent;
  applyIntent = function (from, it) {
    if (it && it.src === "ar" && (it.a === "playfx" || it.a === "cardsel")) {
      var id = ARIDS[+it.i - 1000];
      it =
        it.a === "cardsel"
          ? { a: "cardsel", i: -1 }
          : { a: "arcast", id: id, p: it.p || {}, as: it.as };
    }
    return ai.call(this, from, it);
  };
})();
/* ---- Counterspell ---- */
function arCanCounter(k) {
  return arOn(k) && ensureCards().deck[k] === "arcana" && arMana(k) >= 10 && !(typeof sSilenced === "function" && sSilenced(k));
}
(function () {
  var cn = counterNeeded;
  counterNeeded = function (k) {
    if (cn.apply(this, arguments)) return true;
    return seatKs().some(function (s) {
      return s !== k && arCanCounter(s);
    });
  };
  var dc = doCounter;
  doCounter = function (k, cid0) {
    if (cid0 === arId("Counterspell")) return arCounter(k);
    return dc.apply(this, arguments);
  };
})();
function arCounter(k) {
  var id = arId("Counterspell"),
    pd = G.pend;
  if (!pd) return "There is nothing to counter.";
  if (k === pd.k) return "You can’t counter your own card.";
  var e = arWhy(k, id);
  if (e) return e;
  if (Date.now() > pd.until + 250 || !UNDO) {
    G.pend = null;
    UNDO = null;
    return "Too late — the card has already resolved.";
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
  arSt(k).mana -= 10;
  G.pend = null;
  G.cfxNext = { cid: id, at: was, sac: [], q: { vic: cid, pk: pk } };
  annCard(k, id);
  log(
    "🔮 " +
      F[k].name +
      "’s Counterspell cancels " +
      F[pk].name +
      "’s " +
      nm +
      " and undoes its effects. It goes back to " +
      F[pk].name +
      "’s hand and cannot be played again this turn.",
  );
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
/* ---- the mana bar and the spellbook ---- */
function arTileClose() {
  var o = document.getElementById("spellbook");
  if (o) o.remove();
}
/* the book was open when a spell was picked: it comes back once the spell is played or cancelled */
var ARKEEP = false;
function arCast(id) {
  var k = acting,
    sp = ARSP[id];
  if (!sp) return;
  ARKEEP = !!document.getElementById("spellbook");
  arTileClose();
  if (id === arId("Counterspell")) {
    var e0 = perform({ a: "counter", as: k, cid: id });
    if (e0) {
      bmsg = e0;
      logs.unshift("⚠ " + e0);
      render();
    }
    return;
  }
  openFx(1000 + ARIDS.indexOf(id), id, "ar");
}
function arWide() {
  try {
    return matchMedia("(min-width: 821px)").matches;
  } catch (e) {
    return true;
  }
}
function arBookOpen() {
  arTileClose();
  var k = acting,
    box = document.createElement("div");
  box.id = "spellbook";
  box.className = "ov arbook" + (arWide() ? " arside" : "");
  var inner = document.createElement("div");
  inner.className = "arbox";
  var head = document.createElement("div");
  head.className = "arhead";
  head.innerHTML = "<b>🔮 Spellbook</b><span>" + arMana(k) + " / " + arMax(k) + " mana</span>";
  var x = document.createElement("button");
  x.type = "button";
  x.className = "arx";
  x.textContent = "Close";
  x.addEventListener("click", arTileClose);
  head.appendChild(x);
  inner.appendChild(head);
  var grid = document.createElement("div");
  grid.className = "argrid";
  /* spells you can cast now come first */
  var rows = ARIDS.map(function (id) {
    var why = arWhy(k, id);
    return { id: id, why: why, nt: !why && FX[id] && fxNoTgt(id, k) ? "No valid targets right now." : "" };
  });
  rows = rows
    .filter(function (r) {
      return !r.why && !r.nt;
    })
    .concat(
      rows.filter(function (r) {
        return r.why || r.nt;
      }),
    );
  rows.forEach(function (r) {
    var id = r.id,
      sp = ARSP[id],
      why = r.why,
      nt = r.nt,
      t = document.createElement("button");
    t.type = "button";
    t.className = "artile" + (why || nt ? " off" : "");
    t.dataset.spell = id;
    t.innerHTML = '<span class="arc">' + sp.cost + "</span><b></b><i></i><p></p><em></em>";
    t.querySelector("b").textContent = sp.name;
    t.querySelector("i").textContent = sp.ph + " phase";
    t.querySelector("p").textContent = crTx(sp.text);
    t.querySelector("em").textContent = why || nt;
    t.disabled = !!(why || nt);
    t.addEventListener("click", function () {
      arCast(id);
    });
    grid.appendChild(t);
  });
  inner.appendChild(grid);
  box.appendChild(inner);
  box.addEventListener("click", function (ev) {
    if (ev.target === box) arTileClose();
  });
  (arWide() ? document.querySelector(".side") || document.body : document.body).appendChild(box);
}
function arBookToggle() {
  ARKEEP = false;
  if (document.getElementById("spellbook")) arTileClose();
  else arBookOpen();
  render();
}
document.addEventListener("keydown", function (ev) {
  if (ev.key === "Escape" && document.getElementById("spellbook")) arTileClose();
});
(function () {
  var rh = renderHandBar;
  renderHandBar = function () {
    var r = rh.apply(this, arguments);
    try {
      var H = document.getElementById("handbar"),
        k = typeof acting === "number" ? acting : 0,
        s = G && G.fx && G.fx.ar && G.fx.ar[k],
        old = document.getElementById("manabar");
      if (old) old.remove();
      if (!H || !s || !s.on) {
        if (!s || !s.on) arTileClose();
        return r;
      }
      var mx = arMax(k),
        pc = Math.max(0, Math.min(100, (100 * s.mana) / mx));
      var b = document.createElement("div");
      b.id = "manabar";
      b.className = "manabar" + (((G.pend && G.pend.k !== k) || crCtrWin()) && arCanCounter(k) ? " cs" : "");
      b.title =
        "Your mana. Every Event card you would draw gives 10 mana, up to " + mx + " (20 for each Event card your hand can hold). Spend it on spells from your spellbook.";
      b.innerHTML =
        "<b>🔮 Mana</b>" +
        '<span class="arm"><i style="width:' +
        pc.toFixed(1) +
        '%"></i></span><span class="arn">' +
        s.mana +
        "/" +
        mx +
        '</span>';
      H.appendChild(b);
      var tabs = H.querySelector(".pvtabs");
      if (tabs) {
        var tb = document.createElement("button");
        tb.type = "button";
        tb.className = "pvtab arpvtab" + (document.getElementById("spellbook") ? " on" : "");
        tb.textContent = "Spellbook";
        tb.title = "Your spells. Spells you can cast now are listed first.";
        tb.addEventListener("click", arBookToggle);
        tabs.insertBefore(tb, tabs.firstChild);
      }
      /* a Counterspell card shows in the hand while another player's card can still be countered */
      if (crOn() ? crCtrWin() && arCanCounter(k) : G.pend && G.pend.k !== k && arCanCounter(k) && csRem() > 0) {
        var cs = document.createElement("div");
        cs.className = "hcard arcs";
        cs.dataset.cs = "1";
        var csn = document.createElement("b");
        csn.textContent = "Counterspell";
        cs.appendChild(csn);
        var csp = document.createElement("span");
        csp.className = "hph";
        csp.textContent = "Any phase · 10 mana";
        cs.appendChild(csp);
        var cst = document.createElement("span");
        cst.className = "ht";
        cst.textContent = crTx(ARSP[arId("Counterspell")].text);
        cs.appendChild(cst);
        var csr = document.createElement("div");
        csr.className = "hb";
        var csb = document.createElement("button");
        csb.type = "button";
        csb.textContent = "Counter";
        csb.addEventListener("click", function () {
          var e0 = perform({ a: "counter", as: k, cid: arId("Counterspell") });
          if (e0) {
            bmsg = e0;
            logs.unshift("⚠ " + e0);
            render();
          }
        });
        csr.appendChild(csb);
        cs.appendChild(csr);
        var first = H.querySelector(".hcard");
        if (first) H.insertBefore(cs, first);
        else H.appendChild(cs);
        renderPend();
      }
      var o = document.getElementById("spellbook");
      if (!o && ARKEEP && !fxSt) {
        ARKEEP = false;
        o = true;
      }
      if (o) arBookOpen();
    } catch (e) {}
    return r;
  };
})();
window.RealmArcana = {
  hand: function () {
    renderHandBar();
  },
  id: arId,
  st: arSt,
  on: arOn,
  mana: arMana,
  max: arMax,
  gain: arGain,
  why: arWhy,
  spells: ARSP,
  ids: ARIDS,
  pact: ARPACT,
  open: arBookOpen,
  draw: function (k, n) {
    return drawFor(k, n);
  },
  counter: arCounter,
};

/* a spell held as a card (Chaos deck) is free to play, so its text drops the mana sentence for players without a spellbook */
(function () {
  var m0 = mk;
  mk = function (t, tx, cls) {
    if (cls === "ht" && typeof tx === "string" && /^Pay \d+ mana\. /.test(tx)) {
      var on = false;
      try {
        on = G && G.cards && G.cards.deck && G.cards.deck[acting] === "arcana";
      } catch (e) {}
      if (!on && ARIDS.some(function (id) { return CARDWORDS[id] && CARDWORDS[id][0] === tx; }))
        tx = "Free to play from a hand. " + tx.replace(/^Pay \d+ mana\. /, "");
    }
    return m0(t, tx, cls);
  };
})();
