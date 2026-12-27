/* ===== Treasure deck ===== */
/* 13 Treasure cards (one per row), each player has their own deck of them. On gaining one you pick option A, B or C and the card
   becomes that option. A hand entry is {row, k}: k = the picked option key (unset until picked). */
var TROWS = [
  { id: "foot", n: "Foot Soldiers",
    a: { k: "sn8", n: "Banner dice", t: "Strength in numbers rolls d8s." },
    b: { k: "footT", n: "Tough soldiers", t: "Foot Soldiers lose Strength in numbers and gain Tough." },
    c: { k: "footmv", n: "Quick march", t: "Foot Soldiers get +1 move." } },
  { id: "fighter", n: "Fighters",
    a: { k: "fcrit", n: "Duelling", t: "Fighters lose Alert. They deal 2 hits on a roll of 10+." },
    b: { k: "fguard", n: "Bodyguards", t: "Fighters lose Training. They gain Tough and are hit before your other level 2 units." },
    c: { k: "fswap", n: "Shield wall", t: "When Fighters reinforce a battle, they swap places with a unit in it. That unit retreats to an adjacent space." } },
  { id: "wizard", n: "Wizards",
    a: { k: "wizadj", n: "Last spell", t: "Wizards lose First strike. When a Wizard dies in battle, it rolls one last attack." },
    b: { k: "wizpw", n: "Raw power", t: "Wizards lose Arcane sight and gain Powerful attack." },
    c: { k: "wizre", n: "Lucky charm", t: "Once per battle, a Wizard rerolls one missed die." } },
  { id: "rogue", n: "Rogues",
    a: { k: "rpois", n: "Poisoners’ guild", t: "Rogues lose Stealth. Non-elite units other than Castles that they hit in the first combat round are instantly destroyed." },
    b: { k: "rthief", n: "Thieves’ guild", t: "Each time a Rogue destroys an enemy unit, gain 1g, taken from its owner." },
    c: { k: "rexp", n: "Explorers’ guild", t: "Rogues lose Cutthroat and get +1 move. Each Rogue disables the first Trap card it triggers." } },
  { id: "priest", n: "Priests",
    a: { k: "pscary", n: "War hymns", t: "Priests lose Cleanse and gain Scary." },
    b: { k: "pmed", n: "Field medics", t: "A Priest’s Mend can try to save 1 more unit in each combat round." },
    c: { k: "pward", n: "Warding prayer", t: "Priests lose Mend. Once per turn, the next damage from outside a battle on a Priest’s group is stopped." } },
  { id: "warship", n: "Warships",
    a: { k: "wcap", n: "Deep hold", t: "Warships can hold 10 units." },
    b: { k: "shipmv", n: "Swift sails", t: "Warships lose Manned guns and get +1 move." },
    c: { k: "shipcg", n: "Marine deck", t: "Units carried by a Warship fight in battles at sea." } },
  { id: "monster", n: "Monsters",
    a: { k: "monhp", n: "Thick hide", t: "Monsters lose Run amok and get +1 HP." },
    b: { k: "monpw", n: "Savagery", t: "Monsters lose Rampage and gain Powerful attack." },
    c: { k: "monloot", n: "Plunderer", t: "Monsters steal 1g from each enemy player they run amok into." } },
  { id: "siege", n: "Siege Engines",
    a: { k: "sgdef", n: "Bulwark guns", t: "Siege Engines lose Siege warfare and gain First strike when defending." },
    b: { k: "sgatk", n: "Assault guns", t: "Siege Engines lose Battlement and roll +1d8 when attacking." },
    c: { k: "sghp", n: "Iron plating", t: "Siege Engines get +1 HP." } },
  { id: "storm", n: "Storm Elementals",
    a: { k: "sn10", n: "Mighty surge", t: "Storm surge rolls a d10." },
    b: { k: "stlr", n: "Lightning rod", t: "Storm Elementals lose Storm surge. The first hit each turn on your units in each space next to a Storm Elemental hits it instead, at the end of the combat round." },
    c: { k: "stship", n: "Squall", t: "Each Storm Elemental that surges also deals 2 hits to the enemy Warships it reaches." } },
  { id: "dragon", n: "Dragons",
    a: { k: "noflyd", n: "Grounded wyrm", t: "Dragons lose Flying and get +2 HP." },
    b: { k: "dcrit", n: "Dragonfang", t: "Dragons deal 2 hits on a roll of 11+." },
    c: { k: "dgold", n: "Hoard keeper", t: "Each Dragon that stayed this turn in a space with your Castle gives 5g of income, up to 20g in total." } },
  { id: "castle", n: "Castles",
    a: { k: "castle2", n: "Second keep", t: "You can buy 1 more castle." },
    b: { k: "unlim", n: "Open barracks", t: "Your castles can buy twice as many units each turn (10 instead of 5)." },
    c: { k: "cslev", n: "Garrison", t: "At the start of each turn, gain 5 Foot Soldiers at each of your castles." } },
  { id: "income", n: "Income",
    a: { k: "inc10", n: "Golden goose", t: "+10g income." },
    b: { k: "cost10", n: "Bulk contract", t: "All units cost 10% less, to a minimum of 1g, rounded down." },
    c: { k: "sell25", n: "Gilded chest", t: "This card sells for 25g." } },
  { id: "region", n: "Regions",
    a: { k: "nearreg", n: "Surveyor’s writ", t: "You still get a region bonus if you are missing 1 space." },
    b: { k: "regp", n: "Trade charter", t: "Each region bonus you hold is 2g higher." },
    c: { k: "regsp", n: "Land tax", t: "You get no region bonuses. Gain 1g of income for each space you control." } },
  { id: "cards", n: "Cards",
    a: { k: "hand2", n: "Big satchel", t: "You can hold 2 more Event cards." },
    b: { k: "evdraw", n: "Quick study", t: "Draw 1 more Event card each turn." },
    c: { k: "discdr", n: "Recycler", t: "Once a turn, draw 1 Event card when you discard one." } },
  { id: "dungeon", n: "Dungeons",
    a: { k: "dun5", n: "Bounty hunter", t: "Every dungeon you beat gives +5g." },
    b: { k: "dcap", n: "Dungeon Deed", t: "When you beat a dungeon, mark it. Gain 1g of income for each guardian inside marked dungeons. The mark is lost when another player beats the marked dungeon or you fail to beat it." },
    c: { k: "dramp", n: "Reckless raid", t: "Your heroes gain Rampage in the first combat round of attacking a dungeon." } },
];
/* the 42 options as a flat list (old code reads TDEF by key) */
var TDEF = [];
TROWS.forEach(function (r) {
  [r.a, r.b, r.c].forEach(function (o) {
    TDEF.push({ k: o.k, n: o.n, t: o.t, row: r.id, rn: r.n });
  });
});
/* keyword changes of the picked options: [option key, unit, keywords lost, keywords gained] */
var TMOD = [
  ["footT", "foot", ["strength in numbers"], ["tough"]],
  ["fcrit", "fighter", ["alert"], []],
  ["fguard", "fighter", ["training"], ["tough"]],
  ["wizadj", "wizard", ["first strike"], []],
  ["wizpw", "wizard", ["arcane sight"], ["powerful attack"]],
  ["rpois", "rogue", ["stealth"], []],
  ["rexp", "rogue", ["cutthroat"], []],
  ["pscary", "priest", ["cleanse"], ["scary"]],
  ["pward", "priest", ["mend"], []],
  ["shipmv", "warship", ["manned guns"], []],
  ["monhp", "monster", ["run amok"], []],
  ["monpw", "monster", ["rampage"], ["powerful attack"]],
  ["sgdef", "siege", ["siege warfare"], []],
  ["sgatk", "siege", ["battlement"], []],
  ["stlr", "storm", ["storm surge"], []],
  ["noflyd", "dragon", ["flying"], []],
];
/* the unit each unit-based row belongs to: Forge Tempering can make that option permanent for units of that type */
var TUNIT = { foot: "foot", fighter: "fighter", wizard: "wizard", rogue: "rogue", priest: "priest", warship: "warship", monster: "monster", siege: "siege", storm: "storm", dragon: "dragon" };
/* a Treasure card that names a unit also reaches its elite (never the Chimera) */
var TELITE = { general: "foot", raider: "fighter", archmage: "wizard", infiltrator: "rogue", lich: "priest", airship: "warship", juggernaut: "siege", maelstrom: "storm", hydra: "dragon" };
function tType(u) {
  return (u && TELITE[u.def]) || (u && u.def);
}
var TKW = { tough: 1, "powerful attack": 1, scary: 1 };
function tdef(k) {
  return (
    TDEF.filter(function (c) {
      return c.k === k;
    })[0] || null
  );
}
TDEF.forEach(function (c) {
  if (TUNIT[c.row]) c.un = TUNIT[c.row];
});
TMOD.forEach(function (m) {
  var c = tdef(m[0]);
  if (c && m[3].length) c.kw = m[3][0];
});
function trow(id) {
  return (
    TROWS.filter(function (r) {
      return r.id === id;
    })[0] || null
  );
}
function tText(e) {
  var c = e.k && tdef(e.k),
    r = trow(e.row);
  if (c) return crTx(c.t);
  return r ? "A: " + r.a.t + " B: " + r.b.t + " C: " + r.c.t : "";
}
function tName(e) {
  var c = e.k && tdef(e.k),
    r = trow(e.row);
  if (c) return c.rn + ": " + c.n;
  return r ? r.n : "?";
}
function tNewPile() {
  return shuffleArr(
    TROWS.map(function (r) {
      return { row: r.id };
    }),
  );
}
function ensureTr() {
  if (!G.tr) G.tr = { pile: seatArr(tNewPile), hand: seatArr(newList), pk: seatArr(0), br: seatArr(0) };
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
/* does a picked option of this unit's owner give the unit a keyword / take it away */
function tU(u, key) {
  if (!u || noSeat(u.owner)) return false;
  return !!tHas(u.owner, key) || !!(u.tmp && u.tmp.indexOf(key) >= 0);
}
function tGrant(u, k) {
  if (!TKW[k] || !G) return false;
  return TMOD.some(function (m) {
    return m[1] === tType(u) && m[3].indexOf(k) >= 0 && tU(u, m[0]);
  });
}
function tLose(u, k) {
  if (!G || noSeat(u.owner)) return false;
  return TMOD.some(function (m) {
    return m[1] === tType(u) && m[2].indexOf(k) >= 0 && tU(u, m[0]);
  });
}
function tmax(k) {
  if (G && G.sandbox) return 99;
  var C = ensureCards(),
    d = deckById(C.deck[k]);
  var th = G && G.cardset ? G.cardset.th : 3;
  return d && d.kind === "none"
    ? Math.ceil((th + (G && G.cardset ? G.cardset.eh : 5)) / 2) + (tHas(k, "hand2") ? 2 : 0)
    : th;
}
function hmax(k) {
  if (G && G.sandbox) return 99;
  return (G && G.cardset ? G.cardset.eh : 5) + (tHas(k, "hand2") ? 2 : 0);
}
function holdsR(r, k) {
  if (tHas(k, "regsp")) return false;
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
  if (tType(u) === "monster" && tU(u, "monhp")) return 1;
  if (tType(u) === "dragon" && tU(u, "noflyd")) return 2;
  if (tType(u) === "siege" && tU(u, "sghp")) return 1;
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
  if (m > 0 && tType(u) === "warship" && tU(u, "shipmv")) m++;
  if (m > 0 && tType(u) === "foot" && tU(u, "footmv")) m++;
  if (m > 0 && tType(u) === "rogue" && tU(u, "rexp")) m++;
  return m;
}
function stormPen(u) {
  return 0;
}
function autoHid(u) {
  if (u.hid) return true;
  if (u.dead || u.def === "guardian" || !kw(u, "stealth") || !cells[u.at]) return false;
  var c = cells[u.at],
    near = !kw(u, "the infiltrator");
  return !G.units.some(function (x) {
    return !x.dead && !x.cd && !neut(x) && foe(x.owner, u.owner) && (x.at === u.at || (near && c.nb.indexOf(x.at) >= 0));
  });
}
function footNeg() {
  return false;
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
/* one copy of each row per player: a card in your hand is never in your deck, so there are no duplicates */
function tDup(k, e) {
  return !!(e && ensureTr().hand[k].some(function (h) { return h.row === e.row; }));
}
function tPop(k) {
  var T = ensureTr();
  return T.pile[k].length ? T.pile[k].pop() : null;
}
/* put a row card in k's hand (its option is picked in the choice bar); row = the card to take, else the top of the deck */
function tGain(k, row) {
  var T = ensureTr(),
    e = null;
  if (row) {
    var i = T.pile[k].findIndex(function (c) {
      return c.row === row;
    });
    if (i < 0) return null;
    e = T.pile[k].splice(i, 1)[0];
  } else e = tPop(k);
  if (!e) return null;
  T.hand[k].push({ row: e.row });
  return T.hand[k][T.hand[k].length - 1];
}
function tDraw(k) {
  var T = ensureTr();
  if (T.hand[k].length >= tmax(k)) return 0;
  var e = tGain(k);
  if (!e) return 0;
  log(F[k].name + " draws a Treasure card: " + tName(e) + ".");
  return 1;
}

/* what a Treasure card sells for: 5g; 10g once with Treasure Broker. With No deck a Treasure card is only discarded (0g) */
function noDeckSeat(k) {
  var d = deckById(ensureCards().deck[k]);
  return !!d && d.kind === "none";
}
function sellPay(k, e) {
  var T = ensureTr();
  if (e && e.k === "sell25") return 25;
  if (noDeckSeat(k)) return 0;
  if (T.br && T.br[k] === G.turn) return 10;
  return 5;
}
function flyWarn() {
  return "";
}
function doTSell(k, i) {
  if (!trOn()) return "Cards are turned off for this game.";
  var T = ensureTr(),
    e = T.hand[k][i];
  if (!e) return "You don’t hold that Treasure.";
  var pay = sellPay(k, e);
  if (T.br[k] === G.turn && e.k !== "sell25") T.br[k] = 0;
  T.hand[k].splice(i, 1);
  G.gold[k] += pay;
  T.pile[k].push({ row: e.row });
  shuffleArr(T.pile[k]);
  log(
    pay
      ? F[k].name + " sells " + tName(e) + " for " + pay + "g. It is shuffled back into their Treasure deck."
      : F[k].name + " discards " + tName(e) + " for no gold. It is shuffled back into their Treasure deck.",
  );
  tSync();
  if (e.k === "noflyd") strandFix(); /* Dragons that only flew over the sea drown now */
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
      var gotE = drawFor(k, cs.ed + (tHas(k, "evdraw") ? 1 : 0));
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
