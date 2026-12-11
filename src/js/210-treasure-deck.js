/* ===== Treasure deck ===== */
var TDEF = [
  { k: "inc5", n: "Golden Goose", t: "+5g income." },
  { k: "fly", n: "Wings of the Wind", t: "Give all Xs Flying.", kw: "flying", x: 1 },
  { k: "arc", n: "Seer’s Lens", t: "Give all Xs Arcane sight.", kw: "arcane sight", x: 1 },
  { k: "fst", n: "Hunter’s Edge", t: "Give all Xs First strike.", kw: "first strike", x: 1 },
  { k: "amok", n: "Berserker’s Horn", t: "Give all Xs Run amok.", kw: "run amok", x: 1 },
  { k: "trn", n: "Drill Manual", t: "Give all Xs Training.", kw: "training", x: 1 },
  { k: "mv", n: "Seven-League Boots", t: "Give all Xs +1 move.", x: 1 },
  { k: "cost", n: "Bulk Contract", t: "All Xs cost 1g less (min 1g).", x: 1 },
  { k: "footneg", n: "Commoner’s Ward", t: "Foot Soldiers negate Arcane sight." },
  { k: "sn8", n: "Rallying Banner", t: "Strength in numbers gives 1d8 instead of 1d6." },
  { k: "fcrit", n: "Duelist’s Crest", t: "Fighters deal 2 hits on a roll of 10+." },
  { k: "fhide", n: "Shadowmantle", t: "Fighters are hidden while not next to enemy units." },
  { k: "wizadj", n: "Deathcurse Staff", t: "When a Wizard dies in battle, it rolls one last attack." },
  { k: "wiztp", n: "Waystone", t: "Wizards teleport to their move destination." },
  { k: "wcap", n: "Deep Hold", t: "Warships can hold 10 units." },
  { k: "whp", n: "Ironclad Plating", t: "Warships get +1 HP." },
  { k: "msteal", n: "Plunderer’s Brand", t: "Monsters steal 1g from the space’s owner when they run amok." },
  { k: "norampage", n: "Tamer’s Collar", t: "Monsters lose Rampage but get +2 HP." },
  { k: "dragc", n: "Dragon Bastion", t: "Dragons count as castles to Siege Engines." },
  { k: "sgmv", n: "Sappers’ Roads", t: "Siege Engines get +1 move while in spaces you control." },
  { k: "stormslow", n: "Tempest Veil", t: "Enemies next to your Storm Elementals get -1 move." },
  { k: "ssh", n: "Ward of Clouds", t: "In a space with your Storm Elementals, your units ignore the first hit in combat, plus one more for each extra Storm Elemental." },
  { k: "dcrit", n: "Dragonfang", t: "Dragons deal 2 hits on a roll of 12+." },
  { k: "noflyd", n: "Grounded Wyrm", t: "Dragons lose Flying but get +2 HP." },
  { k: "unlim", n: "Open Barracks", t: "Your castles can buy twice as many units: 10 instead of 5." },
  { k: "castle2", n: "Second Keep", t: "You can buy 1 more castle." },
  { k: "peek", n: "Delver’s Map", t: "You can peek at 1 dungeon per turn." },
  { k: "dcap", n: "Dungeon Deed", t: "When you beat a dungeon, mark it. Gain 1g of income for each guardian inside marked dungeons. The mark is lost when another player beats the marked dungeon or you fail to beat it." },
  { k: "regp", n: "Trade Charter", t: "Each region bonus you hold is 1g higher." },
  { k: "nearreg", n: "Surveyor’s Writ", t: "You still get a region bonus if you are missing 1 space." },
  { k: "hand", n: "Scribe’s Satchel", t: "You can hold 1 more Event card." },
];
var TKW = { flying: "fly", "arcane sight": "arc", "first strike": "fst", "run amok": "amok", training: "trn" };
function tdef(k) {
  return (
    TDEF.filter(function (c) {
      return c.k === k;
    })[0] || null
  );
}
function tUnitName(id) {
  var d = def(id);
  if (!d) return "?";
  return /s$/i.test(d.name) ? d.name : d.name + "s";
}
function tText(e) {
  var c = tdef(e.k);
  if (!c) return "";
  return c.x ? c.t.replace("Xs", e.x ? tUnitName(e.x) : "Xs") : c.t;
}
function tName(e) {
  var c = tdef(e.k);
  if (!c) return "?";
  return c.x && e.x ? c.n + " (" + (def(e.x) ? def(e.x).name : e.x) + ")" : c.n;
}
function tEligible(c, d) {
  if (d.elite || d.id === "fort" || d.id === "guardian" || /^(abpriest|abherald|abvessel|abmanif|faceless)$/.test(d.id)) return false;
  var cas = d.lvl === 4;
  if (c.k === "mv" || c.k === "fly" || c.k === "amok") {
    if (cas || !(d.move > 0)) return false;
  }
  if (c.k === "mv" && d.move >= 3) return false;
  if (c.k === "cost" && !((d.cost || 0) > 1)) return false;
  if (c.kw && hasKw(d, c.kw)) return false;
  return true;
}
function tBuildPile() {
  var out = [];
  TDEF.forEach(function (c) {
    if (!c.x) {
      out.push({ k: c.k });
      return;
    }
    roster().forEach(function (d) {
      if (tEligible(c, d)) out.push({ k: c.k, x: d.id });
    });
  });
  return shuffleArr(out);
}
function ensureTr() {
  if (!G.tr) G.tr = { pile: tBuildPile(), hand: seatArr(newList), pk: seatArr(0), br: seatArr(0) };
  return G.tr;
}
function trOn() {
  return !!G && (!G.noCards || !!G.dtreas);
}
function tHas(k, key) {
  var T = G && G.tr;
  if (!T || !k || !trOn()) return null;
  var h = T.hand[k];
  if (!h) return null;
  for (var i = 0; i < h.length; i++) if (h[i] && h[i].k === key) return h[i];
  return null;
}
function tX(k, key, id) {
  var e = tHas(k, key);
  return !!e && e.x === id;
}
function tGrant(u, k) {
  var key = TKW[k];
  return !!key && tX(u.owner, key, u.def);
}
function tmax(k) {
  if (G && G.sandbox) return 99;
  var C = ensureCards(),
    d = deckById(C.deck[k]);
  var th = G && G.cardset ? G.cardset.th : 3;
  return d && d.kind === "none" ? th + (G && G.cardset ? G.cardset.eh : 5) : th;
}
function hmax(k) {
  if (G && G.sandbox) return 99;
  return (G && G.cardset ? G.cardset.eh : 5) + (tHas(k, "hand") ? 1 : 0);
}
function holdsR(r, k) {
  if (
    holder(r) === k ||
    regs[r].cells.every(function (c) {
      return ownC(cells[c], k);
    })
  )
    return true;
  if (!tHas(k, "nearreg")) return false;
  var g = regs[r],
    n = 0;
  g.cells.forEach(function (c) {
    if (ownC(cells[c], k)) n++;
  });
  return n >= 1 && n >= g.cells.length - 1;
}
function tbOf(u) {
  if (u.dice) return 0;
  var o = u.owner;
  if (u.def === "warship" && tHas(o, "whp")) return 1;
  if (u.def === "monster" && tHas(o, "norampage")) return 2;
  if (u.def === "dragon" && tHas(o, "noflyd")) return 2;
  return 0;
}
function tSync() {
  if (!G || !G.units) return;
  G.units.forEach(function (u) {
    var b = tbOf(u),
      o = u.tb || 0;
    if (b !== o) {
      u.hp = Math.max(1, u.hp + b - o);
      u.tb = b;
    }
  });
}
function mvOf(u) {
  var d = def(u.def);
  if (!d) return 0;
  var m = d.move;
  if (m > 0 && tX(u.owner, "mv", u.def)) m++;
  return m;
}
function stormPen(u) {
  return G.units.some(function (x) {
    return (
      !x.dead &&
      x.owner !== u.owner &&
      x.owner !== 9 &&
      x.def === "storm" &&
      tHas(x.owner, "stormslow") &&
      cells[x.at].nb.indexOf(u.at) >= 0
    );
  })
    ? 1
    : 0;
}
function autoHid(u) {
  if (u.hid) return true;
  if (u.dead || u.def === "guardian" || !G.tr) return false;
  var o = u.owner,
    c = cells[u.at];
  function foe() {
    return G.units.some(function (x) {
      return !x.dead && x.owner !== o && x.at === u.at;
    });
  }
  if (
    u.def === "fighter" &&
    tHas(o, "fhide") &&
    !G.units.some(function (x) {
      return !x.dead && x.owner !== o && (x.at === u.at || c.nb.indexOf(x.at) >= 0);
    })
  )
    return true;
  return false;
}
function footNeg(u, b) {
  return inB(b).some(function (x) {
    return x.owner !== u.owner && x.def === "foot" && tHas(x.owner, "footneg");
  });
}
function castleLike(x, u) {
  return isCastle(x) || (baseId(x) === "dragon" && tHas(u.owner, "dragc"));
}
function remoteWiz(b) {
  return [];
  var sd = sidesOf(b);
  return G.units.filter(function (u) {
    return (
      !u.dead &&
      !u.cd &&
      !u.on &&
      u.def === "wizard" &&
      u.wzT !== G.turn &&
      u.at !== b.at &&
      tHas(u.owner, "wizadj") &&
      sd.indexOf(u.owner) >= 0 &&
      cells[b.at].nb.indexOf(u.at) >= 0 &&
      !(b.remote && b.remote[u.id] !== undefined)
    );
  });
}
function dungeonInc(k) {
  var n = 0;
  if (!tHas(k, "dcap") || !G.dcap) return 0;
  Object.keys(G.dcap).forEach(function (d) {
    if (G.dcap[d] === k)
      n += G.units.filter(function (u) {
        return u.at === +d && u.owner === 9 && !u.dead;
      }).length;
  });
  return n;
}
/* the "Give all Xs ..." cards: a player holds at most one copy of each */
function tDup(k, e) {
  var c = tdef(e.k);
  return !!(c && c.x && ensureTr().hand[k].some(function (h) { return h.k === e.k; }));
}
/* next Treasure from the deck that the player can hold: a second copy of a multi-unit card is shuffled back in */
function tPop(k) {
  var T = ensureTr(),
    skip = [],
    e = null;
  while (T.pile.length && !e) {
    var c = T.pile.pop();
    if (tDup(k, c)) skip.push(c);
    else e = c;
  }
  if (skip.length) {
    T.pile = T.pile.concat(skip);
    shuffleArr(T.pile);
  }
  return e;
}
function tDraw(k) {
  var T = ensureTr();
  if (T.hand[k].length >= tmax(k)) return 0;
  if (!T.pile.length) return 0;
  var e = tPop(k);
  if (!e) return 0;
  T.hand[k].push(e);
  log(F[k].name + " draws a Treasure: " + tName(e) + ".");
  return 1;
}

/* what a Treasure card sells for: 5g; 10g once with Treasure Broker. With No deck a Treasure card is only discarded (0g) */
function noDeckSeat(k) {
  var d = deckById(ensureCards().deck[k]);
  return !!d && d.kind === "none";
}
function sellPay(k) {
  var T = ensureTr();
  if (noDeckSeat(k)) return 0;
  if (T.br && T.br[k] === G.turn) return 10;
  return 5;
}
/* how many of k's land units would drown if this Treasure card (Flying for every X) were sold */
function flyLoss(k, e) {
  if (!e || e.k !== "fly" || !G) return 0;
  return G.units.filter(function (u) {
    return !u.dead && u.owner === k && u.def === e.x && !u.on && cells[u.at].sea && !isSeaU(u) && !hasKw(def(u.def), "flying") && u.gk !== "flying" && !(u.fkw && u.fkw.indexOf("flying") >= 0) && !walkSea(u.at, k);
  }).length;
}
function flyWarn(k, e) {
  var n = flyLoss(k, e),
    d = e && def(e.x);
  return n ? "Selling this card removes Flying. " + n + " of your " + (d ? d.name : "unit") + (n === 1 ? "" : "s") + " on sea spaces will drown." : "";
}
function doTSell(k, i) {
  if (!trOn()) return "Cards are turned off for this game.";
  var T = ensureTr(),
    e = T.hand[k][i];
  if (!e) return "You don’t hold that Treasure.";
  var pay = sellPay(k);
  if (T.br[k] === G.turn) T.br[k] = 0;
  T.hand[k].splice(i, 1);
  G.gold[k] += pay;
  T.pile.push(e);
  shuffleArr(T.pile);
  log(
    pay
      ? F[k].name + " sells " + tName(e) + " for " + pay + "g. It is shuffled back into the Treasure deck."
      : F[k].name + " discards " + tName(e) + " for no gold. It is shuffled back into the Treasure deck.",
  );
  tSync();
  if (e.k === "fly") strandFix(); /* units that only flew over the sea drown now */
  return "";
}
function doPeek(k, n) {
  if (!tHas(k, "peek")) return "You need Delver’s Map.";
  var c = cells[n];
  if (!c || !c.dungeon) return "Select a dungeon space.";
  var T = G.tr;
  if (T.pk[k] === G.turn) return "You already peeked at a dungeon this turn.";
  T.pk[k] = G.turn;
  G.units.forEach(function (u) {
    if (u.at === n && u.owner === 9 && !u.dead) {
      u.seen = u.seen || [];
      if (u.seen.indexOf(k) < 0) u.seen.push(k);
    }
  });
  log(F[k].name + " peeks into " + c.name + ".");
  return "";
}
function cardById(id) {
  return (
    LIB.cards.filter(function (c) {
      return c.id === id;
    })[0] || null
  );
}
function deckGrad(d) {
  if (!d || d.kind !== "chaos") return null;
  var cs = LIB.decks
    .filter(function (x) {
      return !x.kind && /^#[0-9a-f]{6}$/i.test(x.color || "");
    })
    .map(function (x) {
      var h = x.color,
        r = parseInt(h.slice(1, 3), 16) / 255,
        g = parseInt(h.slice(3, 5), 16) / 255,
        b = parseInt(h.slice(5, 7), 16) / 255,
        mx = Math.max(r, g, b),
        mn = Math.min(r, g, b),
        dl = mx - mn,
        hu = 0;
      if (dl) {
        hu = mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4;
        hu *= 60;
        if (hu < 0) hu += 360;
      }
      return { c: h, h: hu };
    })
    .sort(function (a, b) {
      return a.h - b.h;
    })
    .map(function (x) {
      return x.c;
    });
  return cs.length > 1 ? "linear-gradient(90deg," + cs.join(",") + ")" : null;
}
function deckBg(d) {
  return deckGrad(d) || (d && d.color) || "#888";
}
function deckById(id) {
  return (
    LIB.decks.filter(function (d) {
      return d.id === id;
    })[0] || null
  );
}
function ensureCards() {
  if (!G.cards)
    G.cards = {
      deck: seatArr(""),
      pile: seatArr(newList),
      hand: seatArr(newList),
      disc: seatArr(newList),
      started: false,
    };
  return G.cards;
}
function shuffleArr(a) {
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)),
      t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}
function buildPile(id) {
  var d = deckById(id),
    out = [];
  if (!d || d.kind === "none") return out;
  if (d.kind === "chaos") {
    LIB.cards.forEach(function (c) {
      var own = deckById(c.deck);
      if (own && !own.kind) out.push(c.id);
    });
  } else
    LIB.cards.forEach(function (c) {
      if (c.deck === id) for (var i = 0; i < (c.amount || 1); i++) out.push(c.id);
    });
  return shuffleArr(out);
}
function doDeck(k, id) {
  var C = ensureCards();
  if (G.noCards) return "Cards are turned off for this game.";
  if (G.ph !== 0) return "Decks are chosen during Setup.";
  var d = deckById(id);
  if (!d) return "Pick a deck from the list.";
  C.deck[k] = id;
  C.pile[k] = buildPile(id);
  C.hand[k] = [];
  C.disc[k] = [];
  log(F[k].name + " chooses the " + d.name + " deck.");
  return "";
}
function drawFor(k, n) {
  var C = ensureCards(),
    got = 0;
  for (var i = 0; i < n; i++) {
    if (C.hand[k].length >= hmax(k)) {
      log(F[k].name + "\u2019s hand is full.");
      break;
    }
    if (!C.pile[k].length && C.disc[k].length) {
      C.pile[k] = shuffleArr(C.disc[k].slice());
      C.disc[k] = [];
      log(F[k].name + " reshuffles their discard pile.");
    }
    if (!C.pile[k].length) {
      log(F[k].name + " has no Event cards left to draw.");
      break;
    }
    C.hand[k].push(C.pile[k].pop());
    got++;
  }
  return got;
}
function drawPhase() {
  var C = ensureCards();
  freshMeat();
  if (!C.started) {
    C.started = true;
    seatKs().forEach(function (k) {
      if (!C.deck[k]) {
        var nd = LIB.decks.filter(function (d) {
          return d.kind === "none";
        })[0];
        if (nd) C.deck[k] = nd.id;
        log(F[k].name + " didn\u2019t choose an Event deck.");
      }
    });
  }
  if (!C.opened) {
    C.opened = true;
    var cs0 = G.cardset || { so: 2, bf: true };
    seatKs().forEach(function (k) {
      var d0 = deckById(C.deck[k]);
      if (isOff(k) || G.noCards) return;
      if (!d0 || d0.kind === "none") {
        /* no Event deck: the starting hand is Treasure cards instead */
        if (G.dtreas) return;
        var T0 = ensureTr(),
          n1 = 0;
        for (var q1 = 0; q1 < cs0.so && T0.hand[k].length < tmax(k); q1++) {
          var b1 = T0.hand[k].length;
          tDraw(k);
          if (T0.hand[k].length > b1) n1++;
        }
        if (n1) log(F[k].name + " starts with " + n1 + " Treasure card" + (n1 === 1 ? "" : "s") + ".");
        return;
      }
      var bufs = 0;
      /* the deck's permanent buff card counts as one of the starting cards, so everyone starts with the same number */
      if (cs0.bf !== false)
        SEALIDS.lasting.slice().forEach(function (id) {
          var j = C.pile[k].indexOf(id);
          if (j >= 0 && bufs < cs0.so) {
            C.pile[k].splice(j, 1);
            C.hand[k].push(id);
            bufs++;
          }
        });
      var n0 = 0;
      for (var q = 0; q < cs0.so - bufs; q++) {
        if (C.hand[k].length >= hmax(k)) break;
        var before = C.hand[k].length;
        drawFor(k, 1);
        if (C.hand[k].length > before) n0++;
      }
      if (n0 || bufs)
        log(
          F[k].name +
            " starts with " +
            (n0 + bufs) +
            " Event card" +
            (n0 + bufs === 1 ? "" : "s") +
            (bufs ? " (including a permanent buff)" : "") +
            ".",
        );
    });
  }
  var cs = G.cardset || { ed: 1, td: 1 };
  seatKs().forEach(function (k) {
    if (isOff(k)) return;
    var d = deckById(C.deck[k]),
      noEv = !d || d.kind === "none";
    if (!noEv && C.hand[k].length < hmax(k)) {
      var gotE = drawFor(k, cs.ed);
      if (gotE) log(F[k].name + " draws " + (gotE === 1 ? "an Event card" : gotE + " Event cards") + ".");
      return;
    }
    if (G.noCards || G.dtreas) return;
    var T = ensureTr();
    if (T.hand[k].length >= tmax(k)) {
      log(
        F[k].name +
          (noEv
            ? "\u2019s Treasure hand is full, so no Treasure is drawn."
            : "\u2019s event and Treasure hands are both full, so nothing is drawn."),
      );
      return;
    }
    for (var t = 0; t < cs.td && T.hand[k].length < tmax(k); t++) tDraw(k);
  });
}
function doDraw(k) {
  var C = ensureCards(),
    d = deckById(C.deck[k]);
  if (!d || d.kind === "none") return "You have no Event deck to draw from.";
  if (!drawFor(k, 1)) return "No Event card could be drawn.";
  log(F[k].name + " draws an Event card.");
  return "";
}
function doPlay(k, i) {
  var C = ensureCards(),
    id = C.hand[k][i],
    c = id && cardById(id);
  if (!c) return "That Event card isn\u2019t in your hand.";
  var ph = PH[G.ph];
  if (c.phase && c.phase !== "Any" && c.phase !== ph) return "Play " + c.name + " during the " + c.phase + " phase.";
  C.hand[k].splice(i, 1);
  C.disc[k].push(id);
  log(F[k].name + " plays " + c.name + ": " + c.text);
  return "";
}
