/* ===== Forge deck (smithing, equipment, treasure and dungeons) ===== */
var FORGEC = "#7f8c8d";
BDECKS.push([
  "forge",
  "Forge",
  "Hammer out arms and armour: fit your champions with equipment, temper Treasure into your troops and strip the dungeons bare.",
  FORGEC,
]);
BC.forge = [
  [
    1,
    "Reinforce",
    "Masterwork Plate",
    "Equip one of your units: its max hp becomes 5 and enemy rolls below 7 can’t hit it. If the unit dies, this card goes to your discard pile",
  ],
  [
    2,
    "Draw",
    "Tempering",
    "Discard one of your Treasure cards that grants a keyword or extra move: the eligible units in one of your groups keep that effect for the rest of the game",
  ],
  [2, "Draw", "Salvage", "Draw a Treasure card"],
  [
    1,
    "Reinforce",
    "Berserker Greaves",
    "Equip one of your units (not a castle or Fortification): it gets +2 move score and Run amok",
  ],
  [
    1,
    "Reinforce",
    "War Standard",
    "Equip one of your units: you and your allies get +1 to attack rolls in battles in its space",
  ],
  [
    1,
    "Reinforce",
    "Champion’s Crown",
    "Equip one of your units: it becomes a Hero (it can enter dungeons) and you gain +2g income while it lives",
  ],
  [
    2,
    "Any",
    "Commission",
    "Take an Equip card from your deck (or discard pile) as a bonus card that doesn’t count towards your hand size",
  ],
  [
    2,
    "Reinforce",
    "Refit",
    "Move a piece of equipment from one of your units to another of your units in the same or an adjacent space",
  ],
  [1, "Draw", "Master’s Order", "Pay 10g: look at the top 5 Treasure cards and take 1. The rest stay in order"],
  [
    1,
    "Reinforce",
    "Replica",
    "Copy a piece of equipment from one of your units onto another of your units in the same space. The copy is lost if its unit dies",
  ],
  [
    1,
    "Any",
    "Blunted Blades",
    "Every dungeon is revealed to you. Then pick one: all of its guardians’ dice become d6",
  ],
  [1, "Any", "Corrode", "Every dungeon is revealed to you. Then pick one: its guardians lose their keywords"],
  [
    1,
    "Any",
    "Delver’s Anvil",
    "For the rest of the game, each dungeon you clear also gives you a random Equip card as a bonus card (it doesn’t count towards your hand size and is destroyed after use). This card is destroyed when played",
  ],
  [2, "Reinforce", "Reclaim", "Take a piece of equipment off one of your units and return it to your hand"],
  [1, "Any", "Prospector’s Claim", "Every dungeon is revealed to you. The next dungeon you clear gives double gold"],
];
BUILTIN_LIB = builtinLib();
(function () {
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      if (LIB && LIB.decks && LIB.cards && !LIB.cleared && !LIB.fix21) {
        if (
          !LIB.decks.some(function (d) {
            return d.id === "forge";
          })
        ) {
          var bd = BUILTIN_LIB.decks.filter(function (d) {
              return d.id === "forge";
            })[0],
            ci = LIB.decks.findIndex(function (d) {
              return d.kind;
            });
          if (bd) {
            if (ci < 0) LIB.decks.push(Object.assign({}, bd));
            else LIB.decks.splice(ci, 0, Object.assign({}, bd));
          }
          BUILTIN_LIB.cards.forEach(function (c) {
            if (
              c.deck === "forge" &&
              !LIB.cards.some(function (x) {
                return x.id === c.id;
              })
            )
              LIB.cards.push(Object.assign({}, c));
          });
        }
        LIB.fix21 = 1;
      }
    } catch (e) {}
  };
})();
Object.assign(FLAV, {
  "forge-masterwork-plate": "Three months at the anvil. Worth every blow.",
  "forge-tempering": "Quench the treasure, and the steel remembers.",
  "forge-salvage": "One army’s scrap is another army’s fortune.",
  "forge-berserker-greaves": "The boots know only one direction: forward.",
  "forge-war-standard": "Where the banner stands, nobody runs.",
  "forge-champion-s-crown": "Heavy is the head. Heavier still the purse.",
  "forge-commission": "Name the piece. The forge will provide.",
  "forge-refit": "Off his shoulders and onto yours. Mind the buckles.",
  "forge-master-s-order": "For ten gold, the master opens the back room.",
  "forge-replica": "Same steel, same shape. Nobody will know.",
  "forge-blunted-blades": "Something in the dark has lost its edge.",
  "forge-corrode": "Rust sleeps in every blade. We just wake it up.",
  "forge-delver-s-anvil": "Every dungeon is a mine, if you bring the right tools.",
  "forge-reclaim": "Hand it back. You’ve earned a rest, not the armour.",
  "forge-prospector-s-claim": "Stake the claim first. Dig second.",
});
SPACEK.push("fo_grp", "fo_dun");
Object.assign(TEXTFIX, {
  "forge-blunted-blades": [
    "Pick a dungeon: set all of its guardians’ dice to d6",
    "Pick a dungeon: set all of its guardians’ dice to d6 and reveal the dungeon to you",
  ],
  "forge-corrode": [
    "Pick a dungeon: its guardians lose their keywords",
    "Pick a dungeon: its guardians lose their keywords and the dungeon is revealed to you",
  ],
});

var FO_PLATE = "forge-masterwork-plate",
  FO_GREAVES = "forge-berserker-greaves",
  FO_STD = "forge-war-standard",
  FO_CROWN = "forge-champion-s-crown";
var FOATT = {};
FOATT[FO_PLATE] = { ic: "🛡️" };
FOATT[FO_GREAVES] = { ic: "👢" };
FOATT[FO_STD] = { ic: "🚩" };
FOATT[FO_CROWN] = { ic: "👑" };
var FOSRC = "";
function foIsAtt(id) {
  return !!FOATT[id];
}
function foIcon(id) {
  return FOATT[id] ? FOATT[id].ic : "⚒️";
}
function foList() {
  return (G && G.foA) || [];
}
function foOn(u) {
  return foList().filter(function (a) {
    return a.u === u.id;
  });
}
function foHas(u, id) {
  if (!u || !G || !G.foA) return false;
  for (var i = 0; i < G.foA.length; i++) if (G.foA[i].u === u.id && G.foA[i].c === id) return true;
  return false;
}
function foPlate(u) {
  return foHas(u, FO_PLATE);
}
function foValid(u, id) {
  if (!u || u.dead || u.cd || u.dice || u.def === "guardian") return false;
  if (id === FO_GREAVES && (isCastle(u) || u.def === "fort")) return false;
  return !foHas(u, id);
}
function foBaseHp(u) {
  var d = def(u.def),
    b = d ? d.hp : 1;
  if (u.fhp) return u.mhp ? Math.min(u.mhp, u.fhp) : u.fhp;
  return Math.min(b, u.mhp || b);
}
function foApply(u, id, on) {
  if (id !== FO_PLATE) return;
  var ex = (u.tb || 0) + (u.xb && u.xbT === G.turn ? u.xb : 0);
  if (on) {
    u.fhp = 5;
    u.hp = foBaseHp(u) + ex;
  } else {
    u.fhp = 0;
    u.hp = Math.max(1, Math.min(u.hp, foBaseHp(u) + ex));
  }
}
function foSweep() {
  if (!G || !G.foA || !G.foA.length) return;
  var alive = {};
  G.units.forEach(function (u) {
    if (!u.dead) alive[u.id] = u;
  });
  var keep = [];
  G.foA.forEach(function (a) {
    var u = alive[a.u];
    if (u && !u.dice) {
      keep.push(a);
      return;
    }
    var c = cardById(a.c),
      nm = c ? c.name : "A piece of equipment";
    if (!a.d) {
      var C = ensureCards();
      if (C.disc[a.k]) C.disc[a.k].push(a.c);
      log(nm + " falls from its fallen bearer and goes to " + F[a.k].name + "’s discard pile.");
    } else log("The copy of " + nm + " is lost with its bearer.");
  });
  G.foA = keep;
}
function foThReal(k, id) {
  var C = ensureCards();
  if (!C.thr || !C.thr[k]) return false;
  var j = C.thr[k].indexOf(id);
  if (j < 0) return false;
  C.thr[k].splice(j, 1);
  return true;
}
/* lasting effects of equipment and tempered treasure */
(function () {
  var pg = purge;
  purge = function () {
    pg.apply(this, arguments);
    try {
      foSweep();
    } catch (e) {}
  };
})();
(function () {
  var df = drawFor;
  drawFor = function (k, n) {
    try {
      foSweep();
    } catch (e) {}
    return df(k, n);
  };
})();
(function () {
  var np = nextPhase;
  nextPhase = function () {
    try {
      foSweep();
    } catch (e) {}
    return np.apply(this, arguments);
  };
})();
(function () {
  var mh = maxHp;
  maxHp = function (u) {
    var v = mh(u);
    if (u && u.fhp) {
      var d = def(u.def);
      v = v - (u.mhp || (d ? d.hp : 1)) + foBaseHp(u);
    }
    return v;
  };
})();
(function () {
  var k0 = kw;
  kw = function (u, k) {
    if (u && G && !u.dice) {
      if (u.fkw && u.fkw.indexOf(k) >= 0 && !(u.sil && !SILKEEP[k])) return true;
      if (G.foA && G.foA.length) {
        if (k === "run amok" && !u.sil && foHas(u, FO_GREAVES)) return true;
        if (k === "hero" && foHas(u, FO_CROWN)) return true;
      }
    }
    return k0(u, k);
  };
})();
(function () {
  var m0 = mvOf;
  mvOf = function (u) {
    var m = m0(u);
    if (m > 0 || foHas(u, FO_GREAVES)) {
      if (foHas(u, FO_GREAVES)) m += 2;
      if (u.fmv) m += u.fmv;
    }
    return m;
  };
})();
(function () {
  var cm = cardMod;
  cardMod = function (b, o) {
    var s = cm(b, o);
    try {
      if (
        G.foA &&
        G.foA.length &&
        G.units.some(function (u) {
          return !u.dead && !u.cd && u.at === b.at && (u.owner === o || allied(u.owner, o)) && foHas(u, FO_STD);
        })
      )
        s += 1;
    } catch (e) {}
    return s;
  };
})();
(function () {
  var ib = incomeBase;
  incomeBase = function (k) {
    var v = ib(k);
    try {
      if (G.foA && G.foA.length)
        v +=
          2 *
          G.units.filter(function (u) {
            return !u.dead && !u.cd && u.owner === k && foHas(u, FO_CROWN);
          }).length;
    } catch (e) {}
    return v;
  };
})();
(function () {
  var uk = isUK;
  isUK = function (q) {
    return q === "fuid" || uk(q);
  };
})();
(function () {
  var fo = fxOpts;
  fxOpts = function (k, kind, id, P) {
    if (kind === "usp" && (id === "forge-refit" || id === "forge-replica")) {
      P = P || {};
      var seen = {},
        o = [];
      fxOptsBase(k, "fuid", id, P).forEach(function (x) {
        var u = unitById(x[0]);
        if (u && !seen[u.at]) {
          seen[u.at] = 1;
          o.push([u.at, cells[u.at].name]);
        }
      });
      return o;
    }
    return fo(k, kind, id, P);
  };
})();
/* dungeon rewards: Prospector's Claim doubles the gold, Delver's Anvil hands out an Equip card */
function foDblTake(k) {
  var f = G && G.fx;
  if (f && f.fdbl && f.fdbl[k] > 0) {
    f.fdbl[k]--;
    G._foDbl = k;
    return 2;
  }
  return 1;
}
function foRandAtt() {
  var L = LIB.cards.filter(function (c) {
    return foIsAtt(c.id);
  });
  return L.length ? L[Math.floor(Math.random() * L.length)].id : null;
}
function foClear(k, n, gold) {
  if (G._foDbl === k) {
    G._foDbl = 0;
    log(F[k].name + "’s Prospector’s Claim pays out: the gold from " + cells[n].name + " is doubled.");
  }
  var f = G.fx;
  if (f && f.fanv && f.fanv[k]) {
    var id = foRandAtt();
    if (id) {
      var C = ensureCards();
      C.th = C.th || [[], [], [], [], []];
      C.th[k].push(id);
      var c = cardById(id);
      plog(
        k,
        F[k].name +
          "’s Delver’s Anvil turns the dungeon’s spoils into " +
          (c ? c.name : "an Equip card") +
          " (destroyed after use).",
      );
      log(F[k].name + "’s Delver’s Anvil forges an Equip card from the spoils.");
      try {
        G.foClr = { n: n, k: k, t: Date.now() };
      } catch (e) {}
    }
  }
}
/* card plays: Equip cards stay on their unit instead of the discard pile */
(function () {
  var dpf = doPlayFx;
  doPlayFx = function (k, i, p, src) {
    try {
      foSweep();
    } catch (e) {}
    var C = ensureCards(),
      L = src === "th" ? (C.th && C.th[k]) || [] : C.hand[k],
      id = L[i];
    FOSRC = src || "";
    var r;
    try {
      r = dpf(k, i, p, src);
    } finally {
      FOSRC = "";
    }
    if (!r && id && foIsAtt(id) && src !== "th") {
      var j = C.disc[k].lastIndexOf(id);
      if (j >= 0) C.disc[k].splice(j, 1);
    }
    return r;
  };
})();

/* --- option lists --- */
function foTrUnit(c) {
  return !!c && (!!c.kw || c.k === "mv");
}
function foTrUnits(k, n, c) {
  return G.units.filter(function (u) {
    if (u.at !== n || u.owner !== k || u.dead || u.cd || u.dice) return false;
    var d = def(u.def);
    if (!d || !tEligible(c, d)) return false;
    if (c.kw && kw(u, c.kw)) return false;
    if (c.k === "mv" && u.fmv) return false;
    return true;
  });
}
function foAttLabel(a) {
  var u = unitById(a.u),
    c = cardById(a.c),
    d = u && def(u.def);
  return (
    foIcon(a.c) +
    " " +
    (c ? c.name : a.c) +
    (a.d ? " (copy)" : "") +
    " on " +
    (d ? d.name : "unit") +
    " at " +
    (u ? cells[u.at].name : "?")
  );
}
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    if (kind === "fuid") {
      if (id === "forge-refit" || id === "forge-replica") {
        var a = foList()[+P.fo_att],
          su = a && unitById(a.u);
        if (!a || !su) return true;
        G.units.forEach(function (u) {
          if (u === su || u.owner !== k || !foValid(u, a.c)) return;
          if (id === "forge-replica" ? u.at !== su.at : u.at !== su.at && !adj(u.at, su.at)) return;
          if (hidU(u) && u.owner !== k) return;
          o.push([u.id, def(u.def).name + " at " + cells[u.at].name]);
        });
        return true;
      }
      G.units.forEach(function (u) {
        if (u.owner !== k || !foValid(u, id)) return;
        o.push([
          u.id,
          def(u.def).name +
            " at " +
            cells[u.at].name +
            (foOn(u).length
              ? " (" +
                foOn(u)
                  .map(function (x) {
                    return foIcon(x.c);
                  })
                  .join("") +
                ")"
              : ""),
        ]);
      });
      return true;
    }
    if (kind === "fo_att") {
      foList().forEach(function (a, i) {
        var u = unitById(a.u);
        if (!u || u.dead || u.owner !== k) return;
        o.push([i, foAttLabel(a)]);
      });
      return true;
    }
    if (kind === "fo_tr") {
      if (!trOn()) return true;
      var T = ensureTr();
      (T.hand[k] || []).forEach(function (e, i) {
        var c = tdef(e.k);
        if (foTrUnit(c)) o.push([i, tName(e) + " (" + (c.kw ? gname(c.kw) : "+1 move") + ")"]);
      });
      return true;
    }
    if (kind === "fo_grp") {
      if (!trOn()) return true;
      var T2 = ensureTr(),
        e = T2.hand[k][+P.fo_tr],
        c = e && tdef(e.k);
      if (!foTrUnit(c)) return true;
      var sn = {};
      G.units.forEach(function (u) {
        if (u.owner !== k || u.dead || sn[u.at]) return;
        var n = foTrUnits(k, u.at, c).length;
        if (!n) return;
        sn[u.at] = 1;
        o.push([u.at, cells[u.at].name + " (" + n + " eligible)"]);
      });
      return true;
    }
    if (kind === "fo_tp") {
      if (!trOn()) return true;
      var T3 = ensureTr(),
        seen = {};
      T3.pile.forEach(function (e, i) {
        var key = e.k + "|" + (e.x || "");
        if (seen[key]) return;
        seen[key] = 1;
        o.push([i, tName(e) + ": " + tText(e)]);
      });
      o.sort(function (a, b) {
        return a[1] < b[1] ? -1 : 1;
      });
      return true;
    }
    if (kind === "fo_dun") {
      cells.forEach(function (c, n) {
        if (!c.dungeon) return;
        var g = G.units.filter(function (u) {
          return u.at === n && u.owner === 9 && !u.dead;
        }).length;
        if (g) o.push([n, c.name + " (" + g + " guardian" + (g === 1 ? "" : "s") + ")"]);
      });
      return true;
    }
    return o2(k, kind, id, P, o);
  };
})();

/* --- card effects --- */
function foAttach(k, p, id) {
  var u = unitById(p.fuid);
  if (!u || u.owner !== k || !foValid(u, id))
    return id === FO_GREAVES
      ? "Pick one of your units that isn’t a castle or Fortification and doesn’t already wear these."
      : "Pick one of your units that doesn’t already carry this.";
  var real = FOSRC !== "th" || foThReal(k, id);
  G.foA = G.foA || [];
  G.foA.push({ u: u.id, c: id, k: k, d: real ? 0 : 1 });
  foApply(u, id, true);
  sX(id, { at: [u.at], ud: u.def });
  var c = cardById(id);
  log(
    F[k].name +
      " fits their " +
      def(u.def).name +
      " at " +
      cells[u.at].name +
      " with " +
      (c ? c.name : "a piece of equipment") +
      ".",
  );
  return "";
}
[FO_PLATE, FO_GREAVES, FO_STD, FO_CROWN].forEach(function (id) {
  FX[id] = function (k, p) {
    return foAttach(k, p, id);
  };
  FXSPEC[id] = ["fuid"];
});
FX["forge-tempering"] = function (k, p) {
  if (!trOn()) return "Treasure isn’t in play this game.";
  var T = ensureTr(),
    i = +p.fo_tr,
    e = T.hand[k][i],
    c = e && tdef(e.k);
  if (!foTrUnit(c)) return "Pick one of your Treasure cards that gives units a keyword or extra move.";
  var n = +p.fo_grp,
    us = foTrUnits(k, n, c);
  if (!us.length) return "None of your units in that space can take that effect.";
  if (
    e.k === "fly" &&
    G.units.some(function (u) {
      return !u.dead && u.owner === k && u.def === e.x && !u.on && cells[u.at].sea && us.indexOf(u) < 0;
    })
  ) {
    var dn = def(e.x);
    return (
      "Some of your " + (dn ? dn.name : "units") + "s are flying over the sea. Land them before tempering this card."
    );
  }
  us.forEach(function (u) {
    if (c.kw) {
      u.fkw = u.fkw || [];
      if (u.fkw.indexOf(c.kw) < 0) u.fkw.push(c.kw);
    } else u.fmv = 1;
  });
  T.hand[k].splice(i, 1);
  T.pile.push(e);
  shuffleArr(T.pile);
  tSync();
  sX("forge-tempering", { at: [n], kw: c.kw || "mv" });
  log(
    F[k].name +
      " tempers " +
      tName(e) +
      " into " +
      us.length +
      " unit" +
      (us.length === 1 ? "" : "s") +
      " at " +
      cells[n].name +
      ": " +
      (c.kw ? gname(c.kw) : "+1 move score") +
      " for good.",
  );
  return "";
};
FXSPEC["forge-tempering"] = ["fo_tr", "fo_grp"];
FX["forge-salvage"] = function (k, p) {
  if (!trOn()) return "Treasure isn’t in play this game.";
  var T = ensureTr();
  if (T.hand[k].length >= tmax(k)) return "Your Treasure hand is full.";
  if (!T.pile.length) return "The Treasure deck is empty.";
  tDraw(k);
  return "";
};
FXSPEC["forge-salvage"] = [];
FX["forge-commission"] = function (k, p) {
  var C = ensureCards(),
    from = "pile",
    j = -1;
  for (var a = C.pile[k].length - 1; a >= 0; a--)
    if (foIsAtt(C.pile[k][a])) {
      j = a;
      break;
    }
  if (j < 0) {
    from = "disc";
    for (var b = C.disc[k].length - 1; b >= 0; b--)
      if (foIsAtt(C.disc[k][b])) {
        j = b;
        break;
      }
  }
  if (j < 0) return "There are no Equip cards left in your deck or discard pile.";
  var id = C[from][k].splice(j, 1)[0];
  C.th = C.th || [[], [], [], [], []];
  C.th[k].push(id);
  C.thr = C.thr || [[], [], [], [], []];
  C.thr[k].push(id);
  if (from === "pile") shuffleArr(C.pile[k]);
  var c = cardById(id);
  plog(
    k,
    F[k].name + " commissions " + (c ? c.name : "an Equip card") + " (it doesn’t count towards your hand size).",
  );
  log(F[k].name + " commissions an Equip card from the forge.");
  return "";
};
FXSPEC["forge-commission"] = [];
FX["forge-refit"] = function (k, p) {
  var a = foList()[+p.fo_att],
    su = a && unitById(a.u),
    du = unitById(p.fuid);
  if (!a || !su || su.dead || su.owner !== k) return "Pick one of your pieces of equipment.";
  if (!du || du === su || du.owner !== k || !foValid(du, a.c) || (du.at !== su.at && !adj(du.at, su.at)))
    return "Pick another of your units in the same or an adjacent space that can take it.";
  foApply(su, a.c, false);
  a.u = du.id;
  foApply(du, a.c, true);
  sX("forge-refit", { at: [su.at, du.at], fr: su.at, to: du.at, ic: foIcon(a.c) });
  var c = cardById(a.c);
  log(
    F[k].name +
      " refits " +
      (c ? c.name : "a piece of equipment") +
      " from their " +
      def(su.def).name +
      " to their " +
      def(du.def).name +
      ".",
  );
  return "";
};
FXSPEC["forge-refit"] = ["fo_att", "fuid"];
FX["forge-master-s-order"] = function (k, p) {
  if (!trOn()) return "Treasure isn’t in play this game.";
  var T = ensureTr();
  if (!T.pile.length) return "The Treasure deck is empty.";
  if (T.hand[k].length >= tmax(k)) return "Your Treasure hand is full.";
  if (!G.sandbox && G.gold[k] < 10) return "You need 10g.";
  if (!G.sandbox) G.gold[k] -= 10;
  var C = ensureCards(),
    es = T.pile
      .slice(-5)
      .reverse()
      .map(function (e) {
        return JSON.parse(JSON.stringify(e));
      });
  C.mso = C.mso || [null, null, null, null, null];
  C.mso[k] = { es: es };
  log(
    F[k].name +
      " pays 10g for a Master’s Order and looks at the top " +
      es.length +
      " Treasure" +
      (es.length === 1 ? "" : "s") +
      ".",
  );
  return "";
};
FXSPEC["forge-master-s-order"] = [];
FX["forge-replica"] = function (k, p) {
  var a = foList()[+p.fo_att],
    su = a && unitById(a.u),
    du = unitById(p.fuid);
  if (!a || !su || su.dead || su.owner !== k) return "Pick one of your pieces of equipment.";
  if (!du || du === su || du.owner !== k || du.at !== su.at || !foValid(du, a.c))
    return "Pick another of your units in the same space that can take it.";
  G.foA.push({ u: du.id, c: a.c, k: k, d: 1 });
  foApply(du, a.c, true);
  sX("forge-replica", { at: [su.at], ic: foIcon(a.c) });
  var c = cardById(a.c);
  log(F[k].name + " forges a replica of " + (c ? c.name : "a piece of equipment") + " for their " + def(du.def).name + ".");
  return "";
};
FXSPEC["forge-replica"] = ["fo_att", "fuid"];
function foGuards(n) {
  return G.units.filter(function (u) {
    return u.at === n && u.owner === 9 && !u.dead;
  });
}
function foReveal(k, gs) {
  gs.forEach(function (u) {
    u.seen = u.seen || [];
    if (u.seen.indexOf(k) < 0) u.seen.push(k);
  });
}
/* every dungeon's guardians become visible to kingdom k for good */
function foRevealAll(k) {
  foReveal(
    k,
    G.units.filter(function (u) {
      return u.owner === 9 && u.def === "guardian" && !u.dead;
    }),
  );
}
/* while a dungeon card is open for picking, all guardians show on the map (view only) */
function foPicking() {
  return !!(fxSt && (fxSt.id === "forge-blunted-blades" || fxSt.id === "forge-corrode"));
}
(function () {
  var hu0 = hidU,
    rf0 = renderFx,
    was = false;
  hidU = function (u) {
    if (u && u.def === "guardian" && foPicking()) return false;
    return hu0.apply(this, arguments);
  };
  renderFx = function () {
    var r = rf0.apply(this, arguments);
    var now = foPicking();
    if (now !== was) {
      was = now;
      try {
        drawTokens();
      } catch (e) {}
    }
    return r;
  };
})();
FX["forge-blunted-blades"] = function (k, p) {
  foRevealAll(k);
  var n = +p.fo_dun,
    c = cells[n];
  if (!c || !c.dungeon) return "Pick a dungeon.";
  var gs = foGuards(n);
  if (!gs.length) return "That dungeon has no guardians.";
  gs.forEach(function (g) {
    g.dice = g.dice.map(function () {
      return 6;
    });
    g.full = (g.full || g.dice).map(function () {
      return 6;
    });
    g.hp = g.dice.length;
  });
  foReveal(k, gs);
  log(
    F[k].name +
      " blunts the blades of the guardians in " +
      c.name +
      ": all their dice are now d6, and the dungeon is revealed to them.",
  );
  return "";
};
FXSPEC["forge-blunted-blades"] = ["fo_dun"];
FX["forge-corrode"] = function (k, p) {
  foRevealAll(k);
  var n = +p.fo_dun,
    c = cells[n];
  if (!c || !c.dungeon) return "Pick a dungeon.";
  var gs = foGuards(n);
  if (!gs.length) return "That dungeon has no guardians.";
  gs.forEach(function (g) {
    delete g.gk;
  });
  foReveal(k, gs);
  log(
    F[k].name +
      " sends rust creeping through " +
      c.name +
      ": its guardians lose their keywords, and the dungeon is revealed to them.",
  );
  return "";
};
FXSPEC["forge-corrode"] = ["fo_dun"];
FX["forge-delver-s-anvil"] = function (k, p) {
  var f = ensureFx();
  f.fanv = f.fanv || [0, 0, 0, 0, 0];
  if (f.fanv[k]) return "You already have a Delver’s Anvil.";
  f.fanv[k] = 1;
  log(
    F[k].name +
      " sets up a Delver’s Anvil: every dungeon they conquer now yields an Equip card. The card is destroyed.",
  );
  return "";
};
FXSPEC["forge-delver-s-anvil"] = [];
FX["forge-reclaim"] = function (k, p) {
  var i = +p.fo_att,
    a = foList()[i],
    su = a && unitById(a.u);
  if (!a || !su || su.dead || su.owner !== k) return "Pick one of your pieces of equipment.";
  foApply(su, a.c, false);
  G.foA.splice(i, 1);
  var C = ensureCards();
  if (a.d) {
    C.th = C.th || [[], [], [], [], []];
    C.th[k].push(a.c);
  } else C.hand[k].push(a.c);
  sX("forge-reclaim", { at: [su.at], ic: foIcon(a.c) });
  var c = cardById(a.c);
  log(
    F[k].name +
      " reclaims " +
      (c ? c.name : "a piece of equipment") +
      " from their " +
      def(su.def).name +
      (a.d ? " (the copy is destroyed after use)" : "") +
      ".",
  );
  return "";
};
FXSPEC["forge-reclaim"] = ["fo_att"];
window.RealmForge = function () {
  return {
    LIB: LIB,
    FX: FX,
    mvOf: mvOf,
    cardMod: cardMod,
    purge: purge,
    dungeons: dungeons,
    spawnGuardians: spawnGuardians,
  };
};
FX["forge-prospector-s-claim"] = function (k, p) {
  foRevealAll(k);
  var f = ensureFx();
  f.fdbl = f.fdbl || [0, 0, 0, 0, 0];
  f.fdbl[k] = (f.fdbl[k] || 0) + 1;
  log(F[k].name + " stakes a Prospector’s Claim: every dungeon is revealed to them and the next one they conquer gives double gold.");
  return "";
};
FXSPEC["forge-prospector-s-claim"] = [];

/* --- Forge visuals --- */
var FOI = "#3a3d42",
  FOS = "#c9ced6",
  FOE = "#ff8a2a",
  FOY = "#ffd27a";
DRAWDUR.forge = 1900;
DFX.forge = { c: [FORGEC, FOS, FOE] };
var FOKW = { flying: "🪽", "arcane sight": "👁️", "first strike": "⚡", "run amok": "💢", training: "🎯", mv: "👢" };
function foSparks(L, x, y, n, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  for (var i = 0; i < n; i++) {
    var a = rnd(-2.9, -0.25),
      d = rnd(7, 20) * sc,
      c = mfx(L, "circle", { cx: x, cy: y, r: rnd(0.6, 1.3) * sc, fill: pk(["#fff3b0", FOY, "#ffb347", FOE]) });
    sAn(
      c,
      [
        { transform: "translate(0,0)", opacity: 1 },
        {
          transform: "translate(" + (Math.cos(a) * d * 0.6).toFixed(1) + "px," + (Math.sin(a) * d).toFixed(1) + "px)",
          opacity: 1,
          offset: 0.45,
          easing: "ease-in",
        },
        {
          transform:
            "translate(" + (Math.cos(a) * d).toFixed(1) + "px," + (Math.sin(a) * d * 0.4 + 8 * sc).toFixed(1) + "px)",
          opacity: 0,
        },
      ],
      { duration: rnd(550, 850), delay: dl, easing: "ease-out" },
    );
    sRm(c, dl + 900);
  }
}
function foAnvilP(x, y, s) {
  return (
    "M" +
    (x - 11 * s) +
    " " +
    (y - 6 * s) +
    " L" +
    (x + 9 * s) +
    " " +
    (y - 6 * s) +
    " Q" +
    (x + 14 * s) +
    " " +
    (y - 6 * s) +
    " " +
    (x + 16 * s) +
    " " +
    (y - 4 * s) +
    " L" +
    (x + 6 * s) +
    " " +
    (y - 2.5 * s) +
    " L" +
    (x + 4 * s) +
    " " +
    (y + 1 * s) +
    " L" +
    (x + 7 * s) +
    " " +
    (y + 4 * s) +
    " L" +
    (x - 7 * s) +
    " " +
    (y + 4 * s) +
    " L" +
    (x - 4 * s) +
    " " +
    (y + 1 * s) +
    " L" +
    (x - 6 * s) +
    " " +
    (y - 2.5 * s) +
    " L" +
    (x - 11 * s) +
    " " +
    (y - 3 * s) +
    " Z"
  );
}
function foAnvil(L, x, y, s, dl, dur) {
  var g = mfx(L, "g", {});
  mfx(g, "path", { d: foAnvilP(x, y, s), fill: "#4b4f56", stroke: "#17181b", "stroke-width": 0.7 * s });
  mfx(g, "path", {
    d: "M" + (x - 10 * s) + " " + (y - 5.4 * s) + " L" + (x + 10 * s) + " " + (y - 5.4 * s),
    stroke: "#9aa0a8",
    "stroke-width": 0.7 * s,
    "stroke-linecap": "round",
  });
  g.style.transformBox = "fill-box";
  g.style.transformOrigin = "50% 100%";
  if (dur) {
    sAn(
      g,
      [
        { transform: "translateY(-6px) scale(.6)", opacity: 0 },
        { transform: "none", opacity: 1, offset: 0.08 },
        { transform: "none", opacity: 1, offset: 0.88 },
        { opacity: 0 },
      ],
      { duration: dur, delay: dl || 0, easing: "ease-out" },
    );
    sRm(g, (dl || 0) + dur + 60);
  }
  return g;
}
function foHammer(L, x, y, s) {
  var g = mfx(L, "g", {});
  mfx(g, "rect", {
    x: x + 2 * s,
    y: y - 7.2 * s,
    width: 19 * s,
    height: 3 * s,
    rx: 1.4 * s,
    fill: "#8b5a2b",
    stroke: "#4a2d14",
    "stroke-width": 0.4 * s,
  });
  mfx(g, "rect", {
    x: x - 3.5 * s,
    y: y - 11 * s,
    width: 7 * s,
    height: 11 * s,
    rx: 1 * s,
    fill: "#9a9fa6",
    stroke: "#2c2f33",
    "stroke-width": 0.5 * s,
  });
  mfx(g, "rect", { x: x - 3.5 * s, y: y - 11 * s, width: 7 * s, height: 3.5 * s, rx: 1 * s, fill: "#d5d9de" });
  mfx(g, "rect", { x: x - 3.5 * s, y: y - 1.6 * s, width: 7 * s, height: 1.6 * s, fill: "#4a4e55" });
  g.style.transformBox = "view-box";
  g.style.transformOrigin = (x + 20 * s).toFixed(1) + "px " + (y - 5.6 * s).toFixed(1) + "px";
  return g;
}
/* hammer swings down onto (x,y) n times; returns the time of each strike */
function foSwing(L, x, y, dl, s, n, gap) {
  gap = gap || 340;
  var h = foHammer(L, x, y, s),
    T = gap * (n + 1) + 200,
    kf = [
      { transform: "rotate(42deg)", opacity: 0, offset: 0 },
      { transform: "rotate(42deg)", opacity: 1, offset: 0.06 },
    ],
    hits = [];
  for (var i = 0; i < n; i++) {
    var t = (gap * (i + 1)) / T;
    kf.push({ transform: "rotate(36deg)", opacity: 1, offset: Math.max(0.07, t - (0.6 * gap) / T) });
    kf.push({ transform: "rotate(0deg)", opacity: 1, offset: t, easing: "ease-in" });
    hits.push(dl + gap * (i + 1));
  }
  kf.push({ transform: "rotate(28deg)", opacity: 1, offset: Math.min(0.97, (gap * n + 140) / T) });
  kf.push({ transform: "rotate(32deg) translateY(-6px)", opacity: 0, offset: 1 });
  kf.forEach(function (f, i) {
    if (i && f.offset < kf[i - 1].offset) f.offset = kf[i - 1].offset;
  });
  sAn(h, kf, { duration: T, delay: dl, easing: "linear" });
  sRm(h, dl + T + 60);
  hits.forEach(function (t, i) {
    foSparks(L, x, y - 0.5 * s, i === n - 1 ? 10 : 5, t, s);
    var fl = mfx(L, "circle", { cx: x, cy: y, r: 3 * s, fill: "#fff2c0" });
    sAn(
      fl,
      [
        { transform: "scale(.3)", opacity: 0 },
        { transform: "scale(.3)", opacity: 0, offset: 0.01 },
        { transform: "scale(1.6)", opacity: 0.9, offset: 0.1 },
        { transform: "scale(2.4)", opacity: 0 },
      ],
      { duration: 420, delay: t - 4, easing: "ease-out" },
    );
    sRm(fl, t + 500);
  });
  return hits;
}
function foIcon2(L, x, y, ic, s) {
  var t = mfx(
    L,
    "text",
    {
      x: x,
      y: y + 4 * s,
      "text-anchor": "middle",
      style: "font-size:" + (12 * s).toFixed(1) + "px;filter:drop-shadow(0 0 2px #ffb347)",
    },
    ic,
  );
  return t;
}
/* an item is forged on an anvil and settles onto a group */
function foForge(L, x, y, dl, s, ic, col) {
  s = s || 1;
  dl = dl || 0;
  var ax = x,
    ay = y + 16 * s;
  foAnvil(L, ax, ay, s, dl, 2900);
  var hits = foSwing(L, ax - 1 * s, ay - 6 * s, dl + 200, s, 3, 330),
    tEnd = hits[hits.length - 1];
  var glow = mfx(L, "ellipse", { cx: ax, cy: ay - 7 * s, rx: 6 * s, ry: 2 * s, fill: FOE, "fill-opacity": 0.0 });
  sAn(
    glow,
    [
      { opacity: 0 },
      { opacity: 0, offset: 0.1 },
      { opacity: 0.9, offset: 0.35 },
      { opacity: 0.6, offset: 0.75 },
      { opacity: 0 },
    ],
    { duration: tEnd - dl + 500, delay: dl, easing: "linear" },
  );
  sRm(glow, tEnd + 600);
  var it = foIcon2(L, ax, ay - 12 * s, ic, s);
  sAn(
    it,
    [
      { transform: "translateY(0) scale(.3)", opacity: 0 },
      { transform: "translateY(0) scale(.3)", opacity: 0, offset: 0.01 },
      {
        transform: "translateY(" + (-10 * s).toFixed(1) + "px) scale(1.3)",
        opacity: 1,
        offset: 0.35,
        easing: "ease-out",
      },
      { transform: "translateY(" + (-10 * s).toFixed(1) + "px) scale(1.2)", opacity: 1, offset: 0.55 },
      {
        transform: "translateY(" + (y - ay + 8 * s).toFixed(1) + "px) scale(.9)",
        opacity: 1,
        offset: 0.85,
        easing: "ease-in",
      },
      { transform: "translateY(" + (y - ay + 8 * s).toFixed(1) + "px) scale(.9)", opacity: 0 },
    ],
    { duration: 1500, delay: tEnd + 80, easing: "linear" },
  );
  sRm(it, tEnd + 1700);
  var rg = mfx(L, "ellipse", {
    cx: x,
    cy: y + 2 * s,
    rx: 6 * s,
    ry: 3 * s,
    fill: "none",
    stroke: col || FOY,
    "stroke-width": 1.6 * s,
  });
  sAn(
    rg,
    [
      { transform: "scale(.3)", opacity: 0 },
      { transform: "scale(.3)", opacity: 0, offset: 0.01 },
      { transform: "scale(1)", opacity: 1, offset: 0.3 },
      { transform: "scale(2.6)", opacity: 0 },
    ],
    { duration: 800, delay: tEnd + 1350, easing: "ease-out" },
  );
  sRm(rg, tEnd + 2200);
  foSparks(L, x, y, 8, tEnd + 1350, s * 0.8);
  return tEnd + 1500;
}
function foFly(L, a, b, ic, dl, s) {
  s = s || 1;
  dl = dl || 0;
  var t = foIcon2(L, a[0], a[1] - 6 * s, ic, s),
    dx = b[0] - a[0],
    dy = b[1] - a[1],
    h = Math.min(40, Math.hypot(dx, dy) * 0.4) + 12;
  t.style.transformBox = "fill-box";
  t.style.transformOrigin = "center";
  sAn(
    t,
    [
      { transform: "translate(0,0) scale(.4)", opacity: 0 },
      { transform: "translate(0,-6px) scale(1.2)", opacity: 1, offset: 0.15 },
      {
        transform: "translate(" + (dx * 0.5).toFixed(1) + "px," + (dy * 0.5 - h).toFixed(1) + "px) scale(1.1)",
        opacity: 1,
        offset: 0.55,
      },
      { transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(.9)", opacity: 1, offset: 0.9 },
      { transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(.9)", opacity: 0 },
    ],
    { duration: 1300, delay: dl, easing: "ease-in-out" },
  );
  sRm(t, dl + 1400);
  for (var i = 0; i < 6; i++) {
    var f = i / 6;
    foSparks(L, a[0] + dx * f, a[1] + dy * f - Math.sin(f * Math.PI) * h - 4 * s, 2, dl + 200 + f * 900, 0.7 * s);
  }
}
function foMolten(L, x, y, dl, s) {
  s = s || 1;
  dl = dl || 0;
  var p = mfx(L, "ellipse", { cx: x, cy: y, rx: 12 * s, ry: 4.5 * s, fill: FOE });
  var q = mfx(L, "ellipse", { cx: x, cy: y, rx: 7 * s, ry: 2.4 * s, fill: "#ffe08a" });
  [p, q].forEach(function (e, i) {
    sAn(
      e,
      [
        { transform: "scale(0)", opacity: 0 },
        { transform: "scale(1.1)", opacity: 1, offset: 0.2 },
        { transform: "scale(1)", opacity: 1, offset: 0.6, filter: "none" },
        { transform: "scale(.9)", opacity: 0, filter: "brightness(.4)" },
      ],
      { duration: 2000, delay: dl + i * 60, easing: "ease-out" },
    );
    sRm(e, dl + 2100);
  });
  for (var i = 0; i < 4; i++) {
    var st = mfx(L, "circle", {
      cx: x + rnd(-8, 8) * s,
      cy: y - 2 * s,
      r: rnd(3, 5) * s,
      fill: "#e6e8ee",
      "fill-opacity": 0.45,
    });
    sAn(
      st,
      [
        { transform: "translateY(0) scale(.4)", opacity: 0 },
        { transform: "translateY(-6px) scale(1)", opacity: 0.8, offset: 0.35 },
        { transform: "translateY(-20px) scale(1.7)", opacity: 0 },
      ],
      { duration: 1300, delay: dl + 700 + i * 160, easing: "ease-out" },
    );
    sRm(st, dl + 2400);
  }
  foSparks(L, x, y - 2 * s, 8, dl + 100, s);
}
function foRust(L, x, y, dl, s) {
  s = s || 1;
  dl = dl || 0;
  var r = mfx(L, "ellipse", {
    cx: x,
    cy: y + 6 * s,
    rx: 20 * s,
    ry: 9 * s,
    fill: "#8a4b1c",
    "fill-opacity": 0.35,
    stroke: "#b5651d",
    "stroke-width": 1 * s,
    "stroke-dasharray": "2 2",
  });
  sAn(
    r,
    [
      { transform: "scale(.2)", opacity: 0 },
      { transform: "scale(1)", opacity: 1, offset: 0.35 },
      { transform: "scale(1.1)", opacity: 0.8, offset: 0.8 },
      { opacity: 0 },
    ],
    { duration: 2600, delay: dl, easing: "ease-out" },
  );
  sRm(r, dl + 2700);
  for (var i = 0; i < 16; i++) {
    var d = mfx(L, "circle", {
      cx: x + rnd(-16, 16) * s,
      cy: y + rnd(-14, 4) * s,
      r: rnd(0.8, 1.8) * s,
      fill: pk(["#b5651d", "#8a4b1c", "#6b8a3a", "#c47a3a"]),
    });
    sAn(
      d,
      [
        { transform: "translateY(0)", opacity: 0 },
        { transform: "translateY(0)", opacity: 1, offset: 0.2 },
        { transform: "translateY(" + (rnd(6, 14) * s).toFixed(1) + "px)", opacity: 0 },
      ],
      { duration: rnd(1200, 1800), delay: dl + rnd(0, 900), easing: "ease-in" },
    );
    sRm(d, dl + 2800);
  }
  var sw = mfx(
    L,
    "text",
    { x: x, y: y - 4 * s, "text-anchor": "middle", style: "font-size:" + (13 * s).toFixed(1) + "px" },
    "⚔️",
  );
  sAn(
    sw,
    [
      { opacity: 0, filter: "none", transform: "rotate(0)" },
      { opacity: 1, offset: 0.15 },
      {
        opacity: 1,
        filter: "sepia(1) hue-rotate(-20deg) saturate(2) brightness(.7)",
        transform: "rotate(8deg)",
        offset: 0.6,
      },
      { opacity: 0, transform: "rotate(14deg) translateY(6px)" },
    ],
    { duration: 2400, delay: dl, easing: "linear" },
  );
  sRm(sw, dl + 2500);
}
function foDie(L, x, y, dl, s) {
  var g = mfx(L, "g", {});
  mfx(g, "rect", {
    x: x - 4.5 * s,
    y: y - 4.5 * s,
    width: 9 * s,
    height: 9 * s,
    rx: 1.6 * s,
    fill: "#f2efe6",
    stroke: FOI,
    "stroke-width": 0.7 * s,
  });
  mfx(
    g,
    "text",
    {
      x: x,
      y: y + 2 * s,
      "text-anchor": "middle",
      style: "font:800 " + (5 * s).toFixed(1) + "px system-ui,sans-serif;fill:#2a2a30",
    },
    "d6",
  );
  g.style.transformBox = "fill-box";
  g.style.transformOrigin = "center";
  sAn(
    g,
    [
      { transform: "translateY(-18px) scale(1.6) rotate(-40deg)", opacity: 0 },
      { transform: "translateY(0) scale(1) rotate(0)", opacity: 1, offset: 0.2, easing: "ease-in" },
      { transform: "scale(1)", opacity: 1, offset: 0.85 },
      { opacity: 0 },
    ],
    { duration: 2200, delay: dl },
  );
  sRm(g, dl + 2300);
  foSparks(L, x, y + 4 * s, 5, dl + 440, 0.7 * s);
}
function foCard(L, a, b, col, dl, lift) {
  var c = cardG(L, a[0], a[1], col || FORGEC);
  flyArc(c, a, b, 900, dl || 0, lift === undefined ? 24 : lift, 0);
  return c;
}

function forgeSpecial(fx) {
  var cid = fx && fx.cid;
  if (!cid || cid.indexOf("forge-") !== 0 || !G) return;
  var L = pfxTop() || polLayer();
  if (!L) return;
  var q = fx.q || {},
    x = fx.x || {},
    me = sHome(fx.k),
    kc = F[fx.k] ? F[fx.k].c : FOY;
  if (FOATT[cid]) {
    var p = sP((fx.at || [])[0]);
    if (p) foForge(L, p[0], p[1] - 2, 0, 1.25, FOATT[cid].ic, kc);
    return;
  }
  if (cid === "forge-tempering") {
    var t = sP(q.fo_grp);
    if (t) {
      if (me && (me[0] !== t[0] || me[1] !== t[1])) foCard(L, me, t, "#d4ac0d", 0, 30);
      foMolten(L, t[0], t[1] + 8, 900, 1);
      var ki = FOKW[x.kw] || "✨",
        ic = foIcon2(L, t[0], t[1] - 18, ki, 1.1);
      sAn(
        ic,
        [
          { transform: "scale(.2)", opacity: 0 },
          { transform: "scale(.2)", opacity: 0, offset: 0.4 },
          { transform: "scale(1.3)", opacity: 1, offset: 0.55 },
          { transform: "scale(1)", opacity: 1, offset: 0.85 },
          { opacity: 0 },
        ],
        { duration: 3000, delay: 0 },
      );
      sRm(ic, 3100);
    }
    return;
  }
  if (cid === "forge-salvage" && me) {
    ctrFx(
      me[0],
      me[1] - 10,
      function (L2) {
        foAnvil(L2, me[0], me[1], 1.5, 0, 2600);
        foSwing(L2, me[0] - 1, me[1] - 9, 150, 1.5, 2, 320);
        setTimeout(function () {
          foCard(L2, [me[0], me[1] - 14], [me[0], me[1] - 40], "#d4ac0d", 0, 10);
        }, 900);
      },
      2800,
      60,
    );
    return;
  }
  if (cid === "forge-commission" && me) {
    ctrFx(
      me[0],
      me[1] - 10,
      function (L2) {
        foAnvil(L2, me[0], me[1], 1.5, 0, 2600);
        foSwing(L2, me[0] - 1, me[1] - 9, 150, 1.5, 3, 300);
        setTimeout(function () {
          foCard(L2, [me[0], me[1] - 14], [me[0] + 18, me[1] - 42], FORGEC, 0, 10);
        }, 1250);
      },
      2900,
      60,
    );
    return;
  }
  if (cid === "forge-refit") {
    var a = sP(x.fr),
      b = sP(x.to);
    if (a && b) {
      foSparks(L, a[0], a[1], 8, 0, 1);
      foFly(L, a, b, x.ic || "⚒️", 100, 1.1);
      foSparks(L, b[0], b[1], 10, 1300, 1);
    }
    return;
  }
  if (cid === "forge-master-s-order" && me) {
    ctrFx(
      me[0],
      me[1] - 10,
      function (L2) {
        foAnvil(L2, me[0], me[1], 1.5, 0, 2800);
        coinFlight(L2, [me[0] - 30, me[1] - 30], [me[0], me[1] - 10], 4, 0);
        setTimeout(function () {
          foSparks(L2, me[0], me[1] - 10, 12, 0, 1.4);
          foCard(L2, [me[0], me[1] - 14], [me[0], me[1] - 44], "#d4ac0d", 0, 8);
        }, 1100);
      },
      3000,
      60,
    );
    return;
  }
  if (cid === "forge-replica") {
    var r = sP((fx.at || [])[0]);
    if (r) {
      var g0 = foIcon2(L, r[0] - 8, r[1] - 14, x.ic || "⚒️", 1);
      sAn(g0, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], {
        duration: 2600,
      });
      sRm(g0, 2700);
      foForge(L, r[0] + 8, r[1] - 2, 300, 0.8, x.ic || "⚒️", kc);
    }
    return;
  }
  if (cid === "forge-blunted-blades") {
    var d = sP(q.fo_dun);
    if (d) {
      var n = Math.min(
        3,
        Math.max(
          1,
          G.units.filter(function (u) {
            return u.at === +q.fo_dun && u.owner === 9;
          }).length,
        ),
      );
      for (var i = 0; i < n; i++) foDie(L, d[0] + (i - (n - 1) / 2) * 16, d[1] - 16, 200 + i * 220, 1.5);
      foSwing(L, d[0] + 22, d[1] - 6, 0, 1.2, 2, 300);
    }
    return;
  }
  if (cid === "forge-corrode") {
    var c = sP(q.fo_dun);
    if (c) foRust(L, c[0], c[1], 0, 1.4);
    return;
  }
  if (cid === "forge-delver-s-anvil" && me) {
    var ag = foAnvil(L, me[0], me[1] + 6, 1.5, 0, 0);
    sAn(
      ag,
      [
        { transform: "translateY(-60px)", opacity: 0 },
        { transform: "translateY(-50px)", opacity: 1, offset: 0.1 },
        { transform: "translateY(0)", opacity: 1, offset: 0.3, easing: "ease-in" },
        { transform: "translateY(0) scale(1.06,.94)", opacity: 1, offset: 0.34 },
        { transform: "none", opacity: 1, offset: 0.85 },
        { opacity: 0 },
      ],
      { duration: 2600, easing: "ease-in" },
    );
    sRm(ag, 2700);
    setTimeout(function () {
      var rg = mfx(L, "ellipse", {
        cx: me[0],
        cy: me[1] + 10,
        rx: 8,
        ry: 3,
        fill: "none",
        stroke: FOY,
        "stroke-width": 1.6,
      });
      sAn(
        rg,
        [
          { transform: "scale(.5)", opacity: 1 },
          { transform: "scale(3)", opacity: 0 },
        ],
        { duration: 800, easing: "ease-out" },
      );
      sRm(rg, 900);
      foSparks(L, me[0], me[1] + 2, 14, 0, 1.2);
      stDust(L, me[0], me[1] + 10, 8, 0, 1);
    }, 780);
    return;
  }
  if (cid === "forge-reclaim") {
    var s0 = sP((fx.at || [])[0]);
    if (s0 && me) foFly(L, s0, me, x.ic || "⚒️", 0, 1.1);
    else if (s0) foSparks(L, s0[0], s0[1], 10, 0, 1);
    return;
  }
  if (cid === "forge-prospector-s-claim" && me) {
    var pk1 = mfx(L, "text", { x: me[0] + 12, y: me[1] - 10, "text-anchor": "middle", style: "font-size:14px" }, "⛏️");
    for (var j = 0; j < 3; j++)
      sAn(
        pk1,
        [
          { transform: "rotate(40deg)", opacity: 1 },
          { transform: "rotate(-35deg)", opacity: 1, offset: 0.6 },
          { transform: "rotate(40deg)", opacity: 1 },
        ],
        { duration: 330, delay: j * 360, fill: "none" },
      );
    sAn(pk1, [{ opacity: 0 }, { opacity: 1, offset: 0.05 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], {
      duration: 2000,
      fill: "none",
    });
    sRm(pk1, 2000);
    [0, 1, 2].forEach(function (j) {
      foSparks(L, me[0] + 2, me[1] - 2, 5, 300 + j * 360, 1);
    });
    setTimeout(function () {
      var t2 = mfx(
        L,
        "text",
        {
          x: me[0],
          y: me[1] - 22,
          "text-anchor": "middle",
          style: "font:800 11px system-ui,sans-serif;fill:#ffd84a;stroke:#1a1205;stroke-width:2.5px;paint-order:stroke",
        },
        "×2",
      );
      sAn(
        t2,
        [
          { transform: "scale(.3)", opacity: 0 },
          { transform: "scale(1.3)", opacity: 1, offset: 0.3 },
          { transform: "scale(1)", opacity: 1, offset: 0.8 },
          { opacity: 0 },
        ],
        { duration: 1400 },
      );
      sRm(t2, 1500);
    }, 1100);
    return;
  }
}
/* lasting markers: equipment on groups, a Delver's Anvil and a Prospector's Claim at the capital */
function forgePers(L, W, f) {
  var by = {};
  foList().forEach(function (a) {
    var u = unitById(a.u);
    if (!u || u.dead || fogged(u.at) || hidU(u)) return;
    var k = u.at + "|" + u.owner;
    by[k] = by[k] || [];
    if (by[k].indexOf(foIcon(a.c)) < 0) by[k].push(foIcon(a.c));
  });
  Object.keys(by).forEach(function (key) {
    if (1) return;
    var ics = by[key].slice(0, 3),
      pr = key.split("|");
    W("fat|" + key + "|" + ics.join(""), function () {
      var c = grpCenter(+pr[0], +pr[1]);
      if (!c) return null;
      var g = mfx(L, "g", { class: "pbadge" });
      ics.forEach(function (ic, i) {
        var b = emojiBadge(g, c[0] + 15 + i * 12, c[1] + 11, ic);
        var ti = el("title", {}, b);
        ti.textContent = "Attachment";
      });
      return g;
    });
  });
  [1, 2, 3, 4].forEach(function (k) {
    var h = homeIdx(k);
    if (h < 0 || fogged(h)) return;
    if (f.fanv && f.fanv[k])
      W("fanv|" + k, function () {
        var p = cells[h].p,
          b = emojiBadge(L, p[0] - 16, p[1] - 22, "⚒️"),
          ti = el("title", {}, b);
        ti.textContent = "Delver’s Anvil";
        return b;
      });
    if (f.fdbl && f.fdbl[k] > 0)
      W("fdbl|" + k, function () {
        var p = cells[h].p,
          b = emojiBadge(L, p[0] + 16, p[1] - 22, "⛏️"),
          ti = el("title", {}, b);
        ti.textContent = "Prospector’s Claim: next dungeon pays double";
        return b;
      });
  });
}
/* deck draw ("Struck") and discard ("Rusted away") */
var FORGEKF = [
  { opacity: 0 },
  { opacity: 0, offset: 0.5 },
  { opacity: 1, filter: "sepia(1) saturate(4) hue-rotate(-18deg) brightness(1.45)", transform: "none", offset: 0.505 },
  { opacity: 1, filter: "sepia(.5) saturate(2) hue-rotate(-12deg) brightness(1.15)", transform: "none", offset: 0.7 },
  { opacity: 1, filter: "none", transform: "none" },
];
/* draw ("Struck"): a steel drop-press slams down on a red-hot blank on the anvil, sparks fly, and it lifts to reveal the stamped card */
function forgeDrawFx(L, W, H, dur) {
  var IM = 0.42,
    UP = 0.52,
    base = dfxEl(
      L,
      "danv",
      "left:" +
        (-W * 0.12).toFixed(0) +
        "px;top:" +
        (H - 2) +
        "px;width:" +
        (W * 1.24).toFixed(0) +
        "px;height:" +
        (H * 0.13).toFixed(0) +
        "px",
    );
  base.animate(
    [
      { opacity: 0, transform: "translateY(8px)" },
      { opacity: 1, transform: "none", offset: 0.08 },
      { opacity: 1, offset: 0.8 },
      { opacity: 0 },
    ],
    { duration: dur, easing: "linear", fill: "both" },
  );
  var hot = dfxEl(L, "dforge", "left:0;top:0;width:" + W + "px;height:" + H + "px");
  hot.animate(
    [
      { opacity: 0, transform: "scale(.94)" },
      { opacity: 1, transform: "none", offset: 0.1 },
      { opacity: 1, transform: "none", offset: IM - 0.003 },
      { opacity: 1, transform: "scale(1.03,.97)", offset: IM },
      { opacity: 1, transform: "none", offset: UP - 0.01 },
      { opacity: 0, offset: UP },
      { opacity: 0 },
    ],
    { duration: dur, easing: "linear", fill: "both" },
  );
  var ph = dfxEl(
    L,
    "dpress",
    "left:" +
      (-W * 0.06).toFixed(0) +
      "px;top:" +
      (-H * 0.04).toFixed(0) +
      "px;width:" +
      (W * 1.12).toFixed(0) +
      "px;height:" +
      (H * 1.06).toFixed(0) +
      "px",
  );
  ph.innerHTML = "<b></b><span>⚒</span>";
  var up = "translateY(" + (-H * 1.9).toFixed(0) + "px)";
  ph.animate(
    [
      { transform: up, opacity: 0 },
      { transform: up, opacity: 1, offset: 0.1 },
      { transform: "translateY(" + (-H * 1.5).toFixed(0) + "px)", offset: 0.2, easing: "cubic-bezier(.6,0,1,.6)" },
      { transform: "translateY(0)", offset: IM },
      { transform: "translateY(-3px)", offset: IM + 0.03 },
      { transform: "translateY(0)", offset: UP, easing: "cubic-bezier(.3,0,.7,1)" },
      { transform: up, opacity: 1, offset: 0.78 },
      { transform: up, opacity: 0 },
    ],
    { duration: dur, easing: "linear", fill: "both" },
  );
  L.animate(
    [
      { transform: "translate(0,0)" },
      { transform: "translate(0,0)", offset: IM },
      { transform: "translate(-3px,2px)", offset: IM + 0.02 },
      { transform: "translate(3px,-2px)", offset: IM + 0.04 },
      { transform: "translate(-2px,1px)", offset: IM + 0.06 },
      { transform: "translate(0,0)", offset: IM + 0.08 },
      { transform: "translate(0,0)" },
    ],
    { duration: dur, easing: "linear" },
  );
  for (var k = 0; k < 18; k++) {
    var side = k % 2 ? 1 : -1,
      sx = side > 0 ? W * rnd(0.85, 1.05) : W * rnd(-0.05, 0.15),
      a = side > 0 ? rnd(-1.2, 0.1) : Math.PI - rnd(-1.2, 0.1),
      r = rnd(25, 70) * (W / 120),
      sp = dfxEl(L, "dspk2", "left:" + sx.toFixed(0) + "px;top:" + (H - 4) + "px;z-index:11");
    sp.animate(
      [
        { opacity: 0, transform: "translate(-50%,-50%) scale(.3)" },
        { opacity: 0, offset: IM },
        { opacity: 1, transform: "translate(-50%,-50%) scale(1.2)", offset: IM + 0.01 },
        {
          opacity: 0,
          transform:
            "translate(calc(-50% + " +
            (Math.cos(a) * r).toFixed(0) +
            "px),calc(-50% + " +
            (Math.sin(a) * r - r * 0.4).toFixed(0) +
            "px)) scale(.4)",
          offset: Math.min(0.99, IM + 0.16),
        },
        { opacity: 0 },
      ],
      { duration: dur, easing: "linear", fill: "both" },
    );
  }
  var mk = dfxEl(
    L,
    "dstamp",
    "left:" + W / 2 + "px;top:" + H * 0.52 + "px;font-size:" + Math.max(26, W * 0.34).toFixed(0) + "px;z-index:9",
    "⚒",
  );
  mk.animate(
    [
      { opacity: 0, transform: "translate(-50%,-50%) scale(1.3)" },
      { opacity: 0, offset: UP },
      { opacity: 0.95, transform: "translate(-50%,-50%) scale(1)", offset: UP + 0.02 },
      { opacity: 0.8, transform: "translate(-50%,-50%) scale(1)", offset: 0.72 },
      { opacity: 0, transform: "translate(-50%,-50%) scale(.9)", offset: 0.86 },
      { opacity: 0 },
    ],
    { duration: dur, easing: "linear", fill: "both" },
  );
  var sh = dfxEl(L, "dsheen2", "left:0;top:0;width:" + W + "px;height:" + H + "px;z-index:9");
  sh.animate(
    [
      { opacity: 0, backgroundPosition: "160% 0" },
      { opacity: 0, backgroundPosition: "160% 0", offset: 0.7 },
      { opacity: 1, backgroundPosition: "160% 0", offset: 0.72 },
      { opacity: 1, backgroundPosition: "-60% 0", offset: 0.92 },
      { opacity: 0, backgroundPosition: "-60% 0" },
    ],
    { duration: dur, easing: "linear", fill: "both" },
  );
  for (var s = 0; s < 6; s++) {
    var st = dfxEl(L, "dsteam", "left:" + rnd(0.15, 0.85) * W + "px;top:" + rnd(0.25, 0.7) * H + "px;z-index:9"),
      t0 = UP + rnd(0, 0.12);
    st.animate(
      [
        { opacity: 0, transform: "translate(-50%,-50%) scale(.4)" },
        { opacity: 0, offset: t0 },
        { opacity: 0.8, transform: "translate(-50%,-70%) scale(1)", offset: t0 + 0.08 },
        { opacity: 0, transform: "translate(-50%,-180%) scale(1.8)", offset: Math.min(1, t0 + 0.3) },
        { opacity: 0 },
      ],
      { duration: dur, easing: "linear", fill: "both" },
    );
  }
}
/* discard ("Rusted away"): the card rusts through and flakes apart, top to bottom, into falling rust */
function forgeDisc(c, L, W, H, A, E) {
  var T = 1900,
    RU = 0.4;
  A(
    c,
    [
      { filter: "none", opacity: 1 },
      { filter: "sepia(1) hue-rotate(-20deg) saturate(2.2) brightness(.62) contrast(1.2)", opacity: 1, offset: RU },
      {
        filter: "sepia(1) hue-rotate(-22deg) saturate(2.4) brightness(.55) contrast(1.25)",
        opacity: 1,
        offset: RU + 0.04,
      },
      { opacity: 0, offset: RU + 0.05 },
      { opacity: 0 },
    ],
    { duration: T, easing: "linear" },
  );
  var sp = E("drustsp", "left:0;top:0;width:" + W + "px;height:" + H + "px");
  A(
    sp,
    [
      { opacity: 0 },
      { opacity: 0.9, offset: RU },
      { opacity: 0.9, offset: RU + 0.04 },
      { opacity: 0, offset: RU + 0.05 },
      { opacity: 0 },
    ],
    { duration: T, easing: "linear" },
  );
  var cols = 4,
    rows = 6,
    RF = "sepia(1) hue-rotate(-22deg) saturate(2.4) brightness(.55) contrast(1.25)";
  for (var r = 0; r < rows; r++)
    for (var q = 0; q < cols; q++) {
      var e = c.cloneNode(true);
      e.removeAttribute("id");
      e.style.filter = RF;
      e.style.zIndex = 7;
      e.style.clipPath =
        "inset(" +
        ((r * 100) / rows).toFixed(2) +
        "% " +
        (100 - ((q + 1) * 100) / cols).toFixed(2) +
        "% " +
        (100 - ((r + 1) * 100) / rows).toFixed(2) +
        "% " +
        ((q * 100) / cols).toFixed(2) +
        "%)";
      e.style.transformOrigin =
        (((q + 0.5) * 100) / cols).toFixed(0) + "% " + (((r + 0.5) * 100) / rows).toFixed(0) + "%";
      L.appendChild(e);
      var t0 = RU + 0.045 + r * 0.05 + rnd(0, 0.07),
        dx = rnd(-18, 18),
        dy = rnd(70, 140),
        rt = rnd(-140, 140);
      A(
        e,
        [
          { opacity: 0, transform: "none" },
          { opacity: 0, offset: RU + 0.04 },
          { opacity: 1, transform: "none", offset: RU + 0.045 },
          { opacity: 1, transform: "none", offset: t0 },
          {
            opacity: 1,
            transform:
              "translate(" +
              (dx * 0.3).toFixed(0) +
              "px," +
              (dy * 0.15).toFixed(0) +
              "px) rotate(" +
              (rt * 0.2).toFixed(0) +
              "deg) scale(.92)",
            offset: Math.min(0.97, t0 + 0.06),
          },
          {
            opacity: 0,
            transform:
              "translate(" + dx.toFixed(0) + "px," + dy.toFixed(0) + "px) rotate(" + rt.toFixed(0) + "deg) scale(.5)",
            offset: Math.min(1, t0 + 0.3),
          },
          { opacity: 0 },
        ],
        { duration: T, easing: "linear" },
      );
    }
  for (var k = 0; k < 14; k++) {
    var d = E("drustd", "left:" + rnd(0.05, 0.95) * W + "px;top:" + rnd(0.1, 0.9) * H + "px"),
      t1 = RU + rnd(0.05, 0.35);
    A(
      d,
      [
        { opacity: 0, transform: "translate(0,0)" },
        { opacity: 0, offset: t1 },
        { opacity: 1, offset: t1 + 0.02 },
        {
          opacity: 0,
          transform: "translate(" + rnd(-12, 12).toFixed(0) + "px," + rnd(80, 150).toFixed(0) + "px)",
          offset: Math.min(1, t1 + 0.35),
        },
        { opacity: 0 },
      ],
      { duration: T, easing: "ease-in" },
    );
  }
  return T + 300;
}
function forgeMapBurst(g, x, y, anim) {
  for (var i = 0; i < 12; i++) {
    var a = rnd(-2.9, -0.25),
      d = rnd(10, 26),
      c = mfx(g, "circle", { cx: x, cy: y, r: rnd(0.8, 1.6), fill: pk(["#fff3b0", FOY, FOE]) });
    anim(
      c,
      [
        { transform: "translate(0,0)", opacity: 1 },
        {
          transform: "translate(" + (Math.cos(a) * d * 0.6).toFixed(1) + "px," + (Math.sin(a) * d).toFixed(1) + "px)",
          opacity: 1,
          offset: 0.45,
        },
        {
          transform:
            "translate(" + (Math.cos(a) * d).toFixed(1) + "px," + (Math.sin(a) * d * 0.4 + 10).toFixed(1) + "px)",
          opacity: 0,
        },
      ],
      { duration: 1000, easing: "ease-out" },
    );
  }
}

/* codex previews */
(function () {
  var B = PV_BLUE,
    R = PV_RED,
    GR = "#4a4a52",
    DG = "#3d3a33",
    A = PV_C.A,
    Bc = PV_C.B,
    C = PV_C.C,
    ALL = { A: B, B: B, C: B };
  function tk(S, p, e, n, col, hid) {
    var t = pvTok(S, p[0], p[1], e, n || "", col || B);
    S.tmp.push(t);
    if (hid) t.style.opacity = 0;
    return t;
  }
  function badge(g, x, y, e, dl) {
    var b = emojiBadge(g, x, y, e);
    b.style.transformBox = "fill-box";
    b.style.transformOrigin = "center";
    b.animate(
      [
        { opacity: 0, transform: "scale(.2)" },
        { opacity: 1, transform: "scale(1.2)", offset: 0.6 },
        { opacity: 1, transform: "none" },
      ],
      { duration: 500, delay: dl, fill: "both" },
    );
    return b;
  }
  function cornerIcon(t, ic, dl) {
    var c = t.querySelector("circle"),
      x = +c.getAttribute("cx"),
      y = +c.getAttribute("cy"),
      e = el("text", { x: x + 8, y: y + 10, "text-anchor": "middle", style: "font-size:7px" }, t);
    e.textContent = ic;
    e.style.transformBox = "fill-box";
    e.style.transformOrigin = "center";
    e.animate(
      [
        { opacity: 0, transform: "scale(.2)" },
        { opacity: 1, transform: "scale(1.4)", offset: 0.6 },
        { opacity: 1, transform: "none" },
      ],
      { duration: 450, delay: dl || 0, fill: "both" },
    );
    return e;
  }
  function att(id, unit, cap2) {
    PREVS[id] = {
      cells: ALL,
      cap: "A",
      toks: { B: [[unit, ""]] },
      run: function (S) {
        var g = pvG(S),
          t = foForge(g, Bc[0], Bc[1] + 2, 0, 0.9, FOATT[id].ic, "#ffd27a");
        cornerIcon(S.tok.B[0], FOATT[id].ic, t + 200);
        return t + 1300;
      },
      cap2: cap2,
    };
  }
  att(FO_PLATE, "⚔️", "Masterwork plate is hammered out and strapped on: 5 hp, and only rolls of 7+ can hit.");
  att(FO_GREAVES, "🗡️", "Berserker greaves are forged and laced on: +2 move and Run amok.");
  att(FO_STD, "⚔️", "A war standard is forged and raised: units in its space get +1 to attack rolls.");
  att(FO_CROWN, "🗡️", "A champion’s crown is forged: the unit becomes a Hero and its kingdom earns +2g.");
  PREVS["forge-tempering"] = {
    cells: ALL,
    cap: "A",
    toks: { B: [["🐴", "3×"]] },
    run: function (S) {
      var g = pvG(S),
        c = cardG(g, A[0], A[1], "#d4ac0d");
      flyArc(c, A, Bc, 900, 0, 28, 0);
      foMolten(g, Bc[0], Bc[1] + 14, 800, 1);
      setTimeout(function () {
        if (S.svg.isConnected) badge(g, Bc[0] + 14, Bc[1] - 10, "🪽", 0);
      }, 1500);
      return 3200;
    },
    cap2: "A Treasure card is melted down into your troops: its keyword is theirs for good.",
  };
  PREVS["forge-salvage"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      foAnvil(g, Bc[0], Bc[1] + 14, 1.4, 0, 2600);
      foSwing(g, Bc[0] - 1, Bc[1] + 6, 100, 1.4, 2, 320);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        var c = cardG(g, Bc[0], Bc[1], "#d4ac0d");
        flyArc(c, [Bc[0], Bc[1]], A, 900, 0, 24, 0);
      }, 900);
      return 2900;
    },
    cap2: "Scrap is hammered back into shape, and a Treasure card comes out of it.",
  };
  PREVS["forge-commission"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      foAnvil(g, Bc[0], Bc[1] + 14, 1.4, 0, 2700);
      foSwing(g, Bc[0] - 1, Bc[1] + 6, 100, 1.4, 3, 300);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        var c = cardG(g, Bc[0], Bc[1], FORGEC);
        flyArc(c, [Bc[0], Bc[1]], A, 900, 0, 24, 0);
      }, 1200);
      return 3000;
    },
    cap2: "The smith takes your order and an Equip card joins your hand, free of the hand limit.",
  };
  PREVS["forge-refit"] = {
    cells: ALL,
    cap: "A",
    toks: { A: [["⚔️", ""]], B: [["🐴", ""]] },
    run: function (S) {
      var g = pvG(S);
      var o1 = cornerIcon(S.tok.A[0], "🛡️", 0);
      setTimeout(function () {
        o1.getAnimations().forEach(function (a) {
          a.cancel();
        });
        o1.style.opacity = 0;
      }, 500);
      foFly(g, A, Bc, "🛡️", 400, 1);
      cornerIcon(S.tok.B[0], "🛡️", 1650);
      return 2800;
    },
    cap2: "An equipment is unbuckled and refitted to a unit next door.",
  };
  PREVS["forge-master-s-order"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      foAnvil(g, Bc[0], Bc[1] + 14, 1.4, 0, 2800);
      coinFlight(g, A, [Bc[0], Bc[1] + 6], 4, 0);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        foSparks(g, Bc[0], Bc[1] + 6, 12, 0, 1.2);
        var c = cardG(g, Bc[0], Bc[1], "#d4ac0d");
        flyArc(c, [Bc[0], Bc[1]], A, 900, 0, 26, 0);
      }, 1100);
      return 3100;
    },
    cap2: "Ten gold opens the back room: pick one of the top five Treasures.",
  };
  PREVS["forge-replica"] = {
    cells: ALL,
    cap: "A",
    toks: {
      B: [
        ["⚔️", ""],
        ["🐴", ""],
      ],
    },
    run: function (S) {
      var g = pvG(S);
      cornerIcon(S.tok.B[0], "🚩", 0);
      var t = foForge(g, Bc[0] + 16, Bc[1] + 2, 200, 0.8, "🚩", "#ffd27a");
      cornerIcon(S.tok.B[1], "🚩", t + 200);
      return t + 1300;
    },
    cap2: "The smith copies a piece of equipment for a second unit in the same space.",
  };
  PREVS["forge-blunted-blades"] = {
    cells: { A: B, B: DG, C: B },
    cap: "A",
    toks: { B: [["💀", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      [0, 1, 2].forEach(function (i) {
        foDie(g, Bc[0] + (i - 1) * 12, Bc[1] - 14, 200 + i * 220, 1);
      });
      foSwing(g, Bc[0] + 20, Bc[1] - 2, 0, 0.9, 2, 300);
      return 2700;
    },
    cap2: "The guardians’ weapons are dulled: every one of their dice becomes a d6.",
  };
  PREVS["forge-corrode"] = {
    cells: { A: B, B: DG, C: B },
    cap: "A",
    toks: { B: [["💀", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      foRust(g, Bc[0], Bc[1] + 4, 0, 1);
      return 2800;
    },
    cap2: "Rust eats through the guardians’ arms, and their keywords are gone.",
  };
  PREVS["forge-delver-s-anvil"] = {
    cells: { A: B, B: B, C: DG },
    cap: "A",
    toks: { B: [["🗡️", ""]] },
    run: function (S) {
      var g = pvG(S),
        ag = foAnvil(g, A[0], A[1] + 18, 1.3, 0, 0);
      ag.animate(
        [
          { transform: "translateY(-50px)", opacity: 0 },
          { transform: "translateY(0)", opacity: 1, offset: 0.3, easing: "ease-in" },
          { transform: "none", opacity: 1, offset: 0.85 },
          { opacity: 0 },
        ],
        { duration: 3600, fill: "both" },
      );
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        foSparks(g, A[0], A[1] + 12, 12, 0, 1);
        pvMove(S, S.tok.B[0], [Bc[0], Bc[1] + 4], [C[0], C[1] + 4], 500, 0);
        var c = cardG(g, C[0], C[1], FORGEC);
        flyArc(c, C, A, 900, 800, 26, 0);
      }, 1100);
      return 3600;
    },
    cap2: "With the anvil set up, every dungeon you conquer also hands you an Equip card.",
  };
  PREVS["forge-reclaim"] = {
    cells: ALL,
    cap: "A",
    toks: { B: [["⚔️", ""]] },
    run: function (S) {
      var g = pvG(S);
      var b = cornerIcon(S.tok.B[0], "👑", 0);
      setTimeout(function () {
        b.getAnimations().forEach(function (a) {
          a.cancel();
        });
        b.style.opacity = 0;
      }, 500);
      foFly(g, Bc, A, "👑", 400, 1);
      return 2400;
    },
    cap2: "An equipment is taken off and returned to your hand.",
  };
  PREVS["forge-prospector-s-claim"] = {
    cells: { A: B, B: B, C: DG },
    cap: "A",
    toks: { B: [["🗡️", ""]] },
    run: function (S) {
      var g = pvG(S);
      badge(g, C[0], C[1] - 16, "⛏️", 0);
      pvMove(S, S.tok.B[0], [Bc[0], Bc[1] + 4], [C[0], C[1] + 4], 500, 600);
      setTimeout(function () {
        if (S.svg.isConnected) coinFlight(g, C, A, 8, 0);
      }, 1200);
      return 3200;
    },
    cap2: "Stake your claim: the next dungeon you clear pays double gold.",
  };
})();
