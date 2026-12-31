/* ===== Stars deck (celestial magic: utility and ranged attacks) ===== */
var STARC = "#ec5fa6";
BDECKS.push([
  "stars",
  "Nebula",
  "Link your stars into constellations: each star shares its power with the whole constellation.",
  STARC,
]);
/* The Nebula deck (Request FK) replaced the old Stars cards. The old effect code below stays because Arcana spells and the boss
   Starfall still use it (ids stars-shooting-star, stars-meteor-shower ...). The new cards and their effects are in 998-nebula-deck.js. */
BC.stars = [
  [
    1,
    "Draw",
    "Constellation Lore",
    "Three or more of your stars on touching spaces form a constellation. Every star in a constellation shares its effect with all of its spaces and the spaces it surrounds. The same kind of star never adds up twice. Your constellations only work after you play this.",
  ],
  [1, "Recruit", "Red Supergiant", "Place a Red Supergiant star on a space you control. Your units there gain Tough."],
  [1, "Recruit", "White Dwarf", "Place a White Dwarf star on a space you control. Your units there get +1 to their rolls."],
  [1, "Recruit", "Brown Dwarf", "Place a Brown Dwarf star on a space you control. Enemy units there get -1 to their rolls (d6 rolls excepted)."],
  [
    1,
    "Recruit",
    "Neutron Star",
    "Place a Neutron Star on a space you control. Each enemy group that enters the space takes a 1d6 attack. In a constellation, each Neutron Star attacks groups that enter the constellation.",
  ],
  [
    1,
    "Income",
    "Nebula",
    "Place a Nebula star on a space you control. Gain 2g each Income phase. In a constellation, gain 2g for each star in it instead.",
  ],
  [
    1,
    "Recruit",
    "Black Hole",
    "Place a Black Hole star on a space you control. Enemy units there have -1 move. In a constellation, they also cannot retreat or reinforce.",
  ],
  [2, "Draw", "Star Chart", "Draw an Event card. Then place any star on a space you control."],
  [1, "Draw", "Grand Design", "All of your stars link into one giant constellation this turn, however far apart they are. You need at least 2 stars."],
  [1, "Move", "Frozen Sky", "Pick one of your constellations. Enemy groups on its spaces are Frozen this turn."],
  [
    1,
    "Any",
    "Supernova",
    "Pick one of your constellations and destroy its stars. Deal 2 hits for each star it had to the enemy units on its spaces.",
  ],
  [2, "Recruit", "Echo Star", "Pick one of your stars and place a copy of it on another space you control."],
  [1, "Move", "Stellar Drift", "Move one of your stars up to 2 spaces, to a space you control that has no star."],
  [2, "Recruit", "Twin Stars", "Place two stars of the same kind on two touching spaces you control."],
  [2, "Any", "Stellar Gift", "Gain a bonus copy of two star Event cards of your choice."],
  [
    1,
    "Conquest",
    "Starfall Sky",
    "Pick three spaces you control that all touch each other. A random star lands on each of them.",
  ],
];
BUILTIN_LIB = builtinLib();
/* saved libraries from before Stars existed get the deck added */
(function () {
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      if (LIB && LIB.decks && LIB.cards && !LIB.cleared && !LIB.fix18) {
        if (
          !LIB.decks.some(function (d) {
            return d.id === "stars";
          })
        ) {
          var bd = BUILTIN_LIB.decks.filter(function (d) {
              return d.id === "stars";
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
              c.deck === "stars" &&
              !LIB.cards.some(function (x) {
                return x.id === c.id;
              })
            )
              LIB.cards.push(Object.assign({}, c));
          });
        }
        LIB.fix18 = 1;
      }
      if (LIB && LIB.cards && !LIB.fix19) {
        LIB.cards.forEach(function (c) {
          if (c.id === "stars-silence" && c.name === "Silence") c.name = "Eclipse";
          if (c.id === "stars-counterspell" && c.name === "Counterspell") c.name = "Retrograde";
        });
        LIB.fix19 = 1;
      }
    } catch (e) {}
  };
})();
Object.assign(FLAV, {
  "stars-shooting-star": "Make a wish. They won’t get one.",
  "stars-meteor-shower": "The sky is falling — mostly on them.",
  "stars-moonlit-path": "Follow the moon. It knows a shortcut.",
  "stars-silence": "Not a word. Not a spell. Not tonight.",
  "stars-aurora-veil": "Behind the curtain of light, nothing can find you.",
  "stars-supernova": "Every star burns out. Some take an army with them.",
  "stars-stargazing": "Every card in every deck is written somewhere in the stars.",
  "stars-constellation": "Connect the dots, and the heavens draw your borders.",
  "stars-starlight": "Nothing hides from the light of ten thousand suns.",
  "stars-wishing-star": "What was lost can be wished back. Once.",
  "stars-black-hole": "All things fall inward, eventually.",
  "stars-wormhole": "The shortest road between two points runs through the dark.",
  "stars-starfall": "Where the stars land, wizards rise.",
  "stars-starlance": "A spear of starlight, thrown from very far away.",
  "stars-counterspell": "Your spell is mine now. Thank you.",
  "stars-stardust": "Every card you hold is a little piece of the sky.",
  "stars-celestial-alignment": "Once in a thousand years, the heavens line up for you.",
});
SPACEK.push("s_hit", "s_grp", "s_to", "s_bh", "s_c1", "s_c2", "s_c3", "s_w1", "s_w2", "s_sf", "s_wz", "s_lt");
var VEILMSG = "That target is protected by an Aurora Veil.";

/* --- helpers --- */
function sRoll(n, f) {
  var t = 0;
  for (var i = 0; i < n; i++) t += 1 + Math.floor(Math.random() * f);
  return t;
}
function sVeiled(q, k) {
  var f = G && G.fx;
  return !!(f && f.veil && q !== k && f.veil[q] === G.turn);
}
function sVeilSpace(n, k) {
  var c = cells[n];
  if (!c) return false;
  if (!c.sea && c.owner && sVeiled(c.owner, k)) return true;
  return G.units.some(function (u) {
    return u.at === n && !u.dead && sVeiled(u.owner, k);
  });
}
function sVis(u, k) {
  var sv = acting;
  acting = k;
  try {
    return !hidU(u);
  } finally {
    acting = sv;
  }
}
function sFoes(k, n, vis) {
  return G.units.filter(function (u) {
    return (
      u.at === n && !u.dead && !u.cd && !neut(u) && foe(k, u.owner) && !sVeiled(u.owner, k) && (!vis || sVis(u, k))
    );
  });
}
function sEnemyOwners(k, n) {
  var c = {};
  sFoes(k, n).forEach(function (u) {
    c[u.owner] = (c[u.owner] || 0) + 1;
  });
  return Object.keys(c)
    .map(Number)
    .sort(function (a, b) {
      return c[b] - c[a];
    });
}
function sConOf(k) {
  var f = G && G.fx;
  return ((f && f.con) || []).filter(function (e) {
    return e.t === G.turn && (k === undefined || e.k === k);
  });
}
function conLinked(a, b, k) {
  if (a === b) return false;
  return sConOf(k).some(function (e) {
    return e.ids.indexOf(a) >= 0 && e.ids.indexOf(b) >= 0;
  });
}
function sNb(n, k) {
  var o = cells[n] ? cells[n].nb.slice() : [];
  sConOf(k).forEach(function (e) {
    if (e.ids.indexOf(n) >= 0)
      e.ids.forEach(function (w) {
        if (w !== n && o.indexOf(w) < 0) o.push(w);
      });
  });
  return o;
}
function sWorms(k) {
  var f = G && G.fx;
  return ((f && f.worm) || []).filter(function (e) {
    return G.turn >= e.t && G.turn <= e.t + 2 && (k === undefined || e.k === k);
  });
}
function sMvNb(c, k) {
  var o = cells[c].nb;
  var ws = sWorms(k);
  if (!ws.length) return o;
  o = o.slice();
  ws.forEach(function (e) {
    if (e.a === c && o.indexOf(e.b) < 0) o.push(e.b);
    if (e.b === c && o.indexOf(e.a) < 0) o.push(e.a);
  });
  return o;
}
function sWithin(at, r) {
  var d = {},
    q = [at];
  d[at] = 0;
  for (var i = 0; i < q.length; i++) {
    var c = q[i];
    if (d[c] >= r) continue;
    cells[c].nb.forEach(function (w) {
      if (d[w] === undefined) {
        d[w] = d[c] + 1;
        q.push(w);
      }
    });
  }
  return Object.keys(d)
    .map(Number)
    .filter(function (n) {
      return n !== at;
    });
}
function sMobile(u) {
  var d = def(u.def);
  return !!d && d.move > 0 && !isCastle(u) && u.def !== "fort" && u.def !== "guardian";
}
function sGrp(k, n) {
  return G.units.filter(function (u) {
    return !u.dead && !u.cd && u.owner === k && u.at === n && !u.on && sMobile(u);
  });
}
function sToOK(k, g, w) {
  var c = cells[w];
  if (!c) return false;
  if (
    c.dungeon &&
    (dClosed(w) ||
      !g.every(function (u) {
        return kw(u, "hero");
      }))
  )
    return false;
  if (
    G.units.some(function (u) {
      return u.at === w && !u.dead && u.owner !== k && foe(k, u.owner);
    })
  )
    return false;
  return g.every(function (u) {
    return kw(u, "flying") || isSeaU(u) === !!c.sea;
  });
}
function sSfOK(k, w) {
  var c = cells[w];
  return (
    !!c &&
    !c.sea &&
    !c.dungeon &&
    ownC(c, k) &&
    !G.units.some(function (u) {
      return u.at === w && !u.dead && foe(k, u.owner);
    })
  );
}
function sWiz(k, n) {
  return G.units.filter(function (u) {
    return !u.dead && !u.cd && u.owner === k && u.at === n && baseId(u) === "wizard";
  });
}
function sX(id, o) {
  /* an Arcana spell that copies this card (Disintegrate, Meteor Shower) records the hits too */
  var cp = G.cfxNext && typeof ARSP !== "undefined" && ARSP[G.cfxNext.cid];
  if (G.cfxNext && (G.cfxNext.cid === id || (o.h && cp && cp.ref === id))) {
    Object.keys(o).forEach(function (q) {
      if (q === "at") G.cfxNext.at = o.at;
      else {
        G.cfxNext.x = G.cfxNext.x || {};
        G.cfxNext.x[q] = o[q];
      }
    });
  }
}
function sOwnLand(k, n) {
  var c = cells[n];
  return !!c && ownC(c, k) && !c.sea && !c.dungeon;
}
function sSilenced(k) {
  var f = G && G.fx;
  return !!(f && f.sil && f.sil[k] === G.turn);
}
var SILMSG = "You’re under an Eclipse: you can’t play Event cards this turn.";

/* --- options for the card targets --- */
function starOpts(k, kind, id, P, o) {
  if (kind === "pl" && id === "stars-silence") {
    seatKs().forEach(function (q) {
      if (q === k || isOff(q)) return;
      o.push([q, F[q].name]);
    });
    return true;
  }
  if (kind === "s_hit") {
    cells.forEach(function (c, n) {
      if (!c.dungeon && sFoes(k, n, 1).length) o.push([n, c.name]);
    });
    return true;
  }
  if (kind === "s_lt") {
    var a = +P.s_wz;
    if (isNaN(a) || !cells[a]) return true;
    sNb(a, k).forEach(function (n) {
      var c = cells[n];
      if (c && !c.dungeon && sFoes(k, n, 1).length) o.push([n, c.name]);
    });
    return true;
  }
  if (kind === "s_grp") {
    cells.forEach(function (c, n) {
      var g = sGrp(k, n);
      if (
        g.length &&
        sWithin(n, 2).some(function (w) {
          return sToOK(k, g, w);
        })
      )
        o.push([n, c.name + " (" + g.length + " unit" + (g.length === 1 ? "" : "s") + ")"]);
    });
    return true;
  }
  if (kind === "s_to") {
    var at = +P.s_grp,
      g = isNaN(at) ? [] : sGrp(k, at);
    if (!g.length) return true;
    sWithin(at, 2).forEach(function (w) {
      if (sToOK(k, g, w)) o.push([w, cells[w].name]);
    });
    return true;
  }
  if (kind === "s_bh") {
    cells.forEach(function (c, n) {
      if (!c.dungeon && !sVeilSpace(n, k)) o.push([n, c.name]);
    });
    return true;
  }
  if (kind === "s_c1" || kind === "s_w1") {
    cells.forEach(function (c, n) {
      if (sOwnLand(k, n)) o.push([n, c.name]);
    });
    return true;
  }
  if (kind === "s_c2" || kind === "s_w2") {
    var a1 = +(kind === "s_c2" ? P.s_c1 : P.s_w1);
    cells.forEach(function (c, n) {
      if (n !== a1 && sOwnLand(k, n)) o.push([n, c.name]);
    });
    return true;
  }
  if (kind === "s_c3") {
    var b1 = +P.s_c1,
      b2 = +P.s_c2;
    cells.forEach(function (c, n) {
      if (n !== b1 && n !== b2 && sOwnLand(k, n)) o.push([n, c.name]);
    });
    return true;
  }
  if (kind === "s_sf") {
    cells.forEach(function (c, n) {
      if (
        !c.dungeon &&
        sNb(n, k).some(function (w) {
          return sSfOK(k, w);
        })
      )
        o.push([n, c.name]);
    });
    return true;
  }
  if (kind === "s_wz") {
    cells.forEach(function (c, n) {
      var w = sWiz(k, n);
      if (
        w.length &&
        sNb(n, k).some(function (t) {
          return cells[t] && !cells[t].dungeon && sFoes(k, t, 1).length;
        })
      )
        o.push([n, c.name + " (" + w.length + " wizard" + (w.length === 1 ? "" : "s") + ")"]);
    });
    return true;
  }
  return false;
}
var VEILK = [
  "eat",
  "eat2",
  "euid",
  "xuid",
  "auid",
  "uat",
  "tha",
  "rv2",
  "anyat",
  "zat",
  "s_hit",
  "s_bh",
  "s_lt",
  "s_sf",
];
function sVeilBad(k, kind, v) {
  if (v === undefined || v === "") return false;
  if (isUK(kind)) {
    var u = unitById(v);
    return !!(u && sVeiled(u.owner, k));
  }
  return sVeilSpace(+v, k);
}
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    if (starOpts(k, kind, id, P || {}, o)) return true;
    var r = o2(k, kind, id, P, o);
    if (r && VEILK.indexOf(kind) >= 0 && G.fx && G.fx.veil) {
      for (var i = o.length - 1; i >= 0; i--) if (sVeilBad(k, kind, o[i][0])) o.splice(i, 1);
    }
    return r;
  };
})();
FX["stars-counterspell"] = function (k, p) {
  return "Retrograde is used from your hand: press its Counter button when another player plays an Event card.";
};
FXSPEC["stars-counterspell"] = [];

/* --- play rules: Silence, countered cards, Aurora Veil, destroyed cards --- */
function sPlayBlock(k, id, src) {
  if (sSilenced(k)) return SILMSG;
  var C = ensureCards();
  if (src !== "th" && C.lock && C.lock[k] && C.lock[k].cid === id && C.lock[k].t === G.turn)
    return "That Event card was countered: it can’t be played again until next turn.";
  return "";
}
(function () {
  var dpf = doPlayFx,
    dp = doPlay;
  doPlayFx = function (k, i, p, src) {
    var C = ensureCards(),
      L = src === "th" ? (C.th && C.th[k]) || [] : C.hand[k],
      id = L[i];
    var e = sPlayBlock(k, id, src);
    if (e) return e;
    p = p || {};
    if (G.fx && G.fx.veil) {
      for (var q in p) {
        if (VEILK.indexOf(q) >= 0 && sVeilBad(k, q, p[q])) return VEILMSG;
      }
    }
    return dpf(k, i, p, src);
  };
  doPlay = function (k, i) {
    var C = ensureCards(),
      e = sPlayBlock(k, C.hand[k][i], "");
    return e || dp(k, i);
  };
})();
(function () {
  var hm = hmax;
  hmax = function (k) {
    var v = hm(k);
    if (G && !G.sandbox && G.cards && G.cards.hs && G.cards.hs[k]) v += 1;
    return v;
  };
})();
(function () {
  var cn = counterNeeded;
  counterNeeded = function (k) {
    if (cn(k)) return true;
    var C = ensureCards();
    return seatKs().some(function (s) {
      if (s === k) return false;
      var d = deckById(C.deck[s]);
      if (d && d.id === "stars") return true;
      return [C.hand[s], C.pile[s], C.disc[s]].some(function (L) {
        return (L || []).some(function (x) {
          return x === "stars-counterspell" || x === "fate-counterspell";
        });
      });
    });
  };
})();
(function () {
  var dc = doCounter;
  doCounter = function (k, cid0) {
    if (sSilenced(k)) return SILMSG;
    var h = ensureCards().hand[k] || [],
      use =
        cid0 === "stars-counterspell" || cid0 === "fate-counterspell"
          ? cid0
          : h.indexOf("fate-counterspell") >= 0
            ? "fate-counterspell"
            : "stars-counterspell";
    return use === "fate-counterspell" ? dc(k) : starCounter(k);
  };
})();
function starCounter(k) {
  var pd = G.pend;
  if (!pd) return "There is nothing to counter.";
  if (k === pd.k) return "You can’t counter your own Event card.";
  if (ensureCards().hand[k].indexOf("stars-counterspell") < 0) return "You don’t have Retrograde in hand.";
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
    nm = pd.name;
  G = JSON.parse(u.g);
  u.o.forEach(function (o, n) {
    cells[n].owner = o;
  });
  logs = u.logs;
  var C = ensureCards();
  C.lock = C.lock || seatArr(null);
  if (src !== "th") C.lock[pk] = { cid: cid, t: G.turn };
  var h2 = C.hand[k].indexOf("stars-counterspell");
  if (h2 >= 0) {
    C.hand[k].splice(h2, 1);
    C.disc[k].push("stars-counterspell");
  }
  if (cid && cardById(cid)) {
    C.th = C.th || seatArr(newList);
    C.th[k].push(cid);
  }
  G.pend = null;
  G.cfxNext = { cid: "stars-counterspell", at: [], sac: [], q: { vic: cid, pk: pk } };
  annCard(k, "stars-counterspell");
  log(
    F[k].name +
      "’s Retrograde turns back " +
      F[pk].name +
      "’s " +
      nm +
      ": " +
      F[k].name +
      " keeps a copy, and the Event card goes back to " +
      F[pk].name +
      "’s hand until next turn.",
  );
  var rl = PENDLOG;
  PENDLOG = [];
  PREPLAY = 1;
  try {
    rl.forEach(function (x) {
      try {
        applyIntent0(x.from, x.it);
      } catch (e) {}
    });
  } finally {
    PREPLAY = 0;
  }
  return "";
}

/* --- adjacency hooks: Constellation (not movement) and Wormhole (movement) --- */
(function () {
  var a0 = adj;
  adj = function (a, b) {
    return a0(a, b) || conLinked(a, b);
  };
})();
(function () {
  var sh = shownTo;
  shownTo = function (x, s) {
    if (sh(x, s)) return true;
    var f = G && G.fx;
    if (!x || !f || !f.slt) return false;
    return f.slt.some(function (e) {
      return e.k === s && e.t === G.turn && e.c[x.at];
    });
  };
})();
(function () {
  var kw0 = kw;
  kw = function (u, k) {
    if (k === "powerful attack" && CTX && CTX.pow && u && CTX.pow[u.id]) return true;
    return kw0(u, k);
  };
})();
(function () {
  var tn = TRAPT_NAME,
    ti = trapIcon,
    NM = { "s-star": "Shooting Star", "s-meteor": "Meteor Shower" },
    IC = { "s-star": "🌠", "s-meteor": "☄️" };
  TRAPT_NAME = function (t) {
    return NM[t] || tn(t);
  };
  trapIcon = function (t) {
    return IC[t] || ti(t);
  };
})();

/* --- card effects --- */
FX["stars-shooting-star"] = function (k, p) {
  var n = +p.s_hit,
    c = cells[n];
  if (!c || c.dungeon) return "Pick a space with enemy units.";
  if (sVeilSpace(n, k) && !sFoes(k, n).length) return VEILMSG;
  var os = sEnemyOwners(k, n);
  if (!os.length) return "Pick a space with enemy units.";
  var h = sRoll(1, 4);
  sX("stars-shooting-star", { h: h });
  log(F[k].name + "’s Shooting Star strikes " + c.name + " with " + h + " hit" + (h === 1 ? "" : "s") + " of 2 damage.");
  os.forEach(function (o) {
    trapHit({ o: k, t: "s-star" }, n, o, h, 2);
  });
  return "";
};
FXSPEC["stars-shooting-star"] = ["s_hit"];
FX["stars-meteor-shower"] = function (k, p) {
  var n = +p.s_hit,
    c = cells[n];
  if (!c || c.dungeon) return "Pick a space with enemy units.";
  var os = sEnemyOwners(k, n);
  if (!os.length) return "Pick a space with enemy units.";
  var h = sRoll(1, 4),
    hf = Math.floor(h / 2),
    spl = [];
  if (hf > 0)
    sNb(n, k).forEach(function (w) {
      if (cells[w].dungeon) return;
      var o2 = sEnemyOwners(k, w);
      if (o2.length) spl.push([w, o2]);
    });
  sX("stars-meteor-shower", {
    h: h,
    hf: hf,
    spl: spl
      .map(function (x) {
        return x[0];
      })
      .slice(0, 8),
  });
  log(
    F[k].name +
      "’s Meteor Shower hits " +
      c.name +
      " for " +
      h +
      (spl.length
        ? " and " + spl.length + " nearby enemy space" + (spl.length === 1 ? "" : "s") + " for " + hf + " each"
        : "") +
      ".",
  );
  os.forEach(function (o) {
    trapHit({ o: k, t: "s-meteor" }, n, o, h);
  });
  spl.forEach(function (x) {
    x[1].forEach(function (o) {
      trapHit({ o: k, t: "s-meteor" }, x[0], o, hf);
    });
  });
  return "";
};
FXSPEC["stars-meteor-shower"] = ["s_hit"];
FX["stars-moonlit-path"] = function (k, p) {
  var at = +p.s_grp,
    to = +p.s_to,
    g = isNaN(at) ? [] : sGrp(k, at);
  if (!g.length) return "Pick a space with your units.";
  if (!cells[to] || sWithin(at, 2).indexOf(to) < 0 || !sToOK(k, g, to))
    return "Pick a space up to 2 away with no enemies on it.";
  var b = battleAt(at),
    ids = {};
  G.mvseq = (G.mvseq || 0) + 1;
  var mv = { s: G.mvseq, r: [at, to], tp: 1, mp: 1 };
  g.forEach(function (u) {
    ids[u.id] = 1;
    u.mv = mv;
    u.at = to;
    delete u.wait;
    carriedBy(u.id).forEach(function (x) {
      x.mv = mv;
      x.at = to;
      ids[x.id] = 1;
    });
  });
  if (b) {
    Object.keys(ids).forEach(function (id) {
      if (b.remote) delete b.remote[id];
      if (b.assist) delete b.assist[id];
    });
    var oc = CTX;
    CTX = b;
    b.log.push(F[k].name + "’s group escapes along a Moonlit Path.");
    try {
      settle(b);
    } catch (e) {}
    CTX = oc;
  }
  log(
    F[k].name +
      "’s " +
      g.length +
      " unit" +
      (g.length === 1 ? "" : "s") +
      " follow" +
      (g.length === 1 ? "s" : "") +
      " a Moonlit Path from " +
      cells[at].name +
      " to " +
      cells[to].name +
      (b ? ", leaving the battle" : "") +
      ".",
  );
  return "";
};
FXSPEC["stars-moonlit-path"] = ["s_grp", "s_to"];
FX["stars-silence"] = function (k, p) {
  var q = +p.pl;
  if (!otherSeat(k, q)) return "Pick another player.";
  var f = ensureFx();
  f.sil = f.sil || seatArr(0);
  f.sil[q] = G.turn;
  log(F[k].name + " casts an Eclipse over " + F[q].name + ": they can’t play Event cards this turn.");
  return "";
};
FXSPEC["stars-silence"] = ["pl"];
FX["stars-aurora-veil"] = function (k, p) {
  var f = ensureFx();
  f.veil = f.veil || seatArr(0);
  f.veil[k] = G.turn;
  log(
    F[k].name + " raises an Aurora Veil: their units and spaces can’t be targeted by other players’ Event cards this turn.",
  );
  return "";
};
FXSPEC["stars-aurora-veil"] = [];
FX["stars-supernova"] = function (k, p) {
  var n = 0,
    at = [];
  (G.battles || []).forEach(function (b) {
    if (b.done || (b.sides || []).indexOf(k) < 0) return;
    pres(b).forEach(function (u) {
      if (u.owner === k && baseId(u) === "wizard") {
        b.pow = b.pow || {};
        b.pow[u.id] = 1;
        n++;
        if (at.indexOf(b.at) < 0) at.push(b.at);
      }
    });
  });
  if (!n) return "None of your wizards are in a battle.";
  sX("stars-supernova", { at: at });
  log(F[k].name + "’s " + n + " wizard" + (n === 1 ? "" : "s") + " go supernova: Powerful attack for one combat turn.");
  return "";
};
FXSPEC["stars-supernova"] = [];
FX["stars-stargazing"] = function (k, p) {
  var C = ensureCards();
  if (C.sp && C.sp[k]) return "Finish your current pick first.";
  var pool = [];
  LIB.cards.forEach(function (c) {
    var d = deckById(c.deck);
    if (d && !d.kind && !crLeft(c.id) && pool.indexOf(c.id) < 0) pool.push(c.id);
  });
  pool = shuffleArr(pool).slice(0, 3);
  if (!pool.length) return "There are no Event cards to gaze upon.";
  C.sp = C.sp || seatArr(null);
  C.sp[k] = { m: "gaze", ids: pool };
  log(F[k].name + " gazes at the stars.");
  return "";
};
FXSPEC["stars-stargazing"] = [];
FX["stars-wishing-star"] = function (k, p) {
  var C = ensureCards();
  if (C.sp && C.sp[k]) return "Finish your current pick first.";
  var u = [];
  C.disc[k].forEach(function (id) {
    if (u.indexOf(id) < 0 && cardById(id)) u.push(id);
  });
  if (!u.length) return "Your discard pile is empty.";
  C.sp = C.sp || seatArr(null);
  C.sp[k] = { m: "wish", ids: shuffleArr(u).slice(0, 3) };
  log(F[k].name + " makes a wish on a falling star.");
  return "";
};
FXSPEC["stars-wishing-star"] = [];
function doStarPick(k, j) {
  var C = ensureCards(),
    sp = C.sp && C.sp[k];
  if (!sp) return "Nothing to pick from.";
  if (!(j >= 0 && j < sp.ids.length)) return "Pick one of the Event cards.";
  var id = sp.ids[j],
    c = cardById(id);
  if (sp.m === "wish") {
    if (C.hand[k].length >= hmax(k)) return "Your Event hand is full. Discard an Event card first.";
    var ix = C.disc[k].lastIndexOf(id);
    C.sp[k] = null;
    if (ix < 0) {
      log(F[k].name + "’s wish fades.");
      return "";
    }
    C.disc[k].splice(ix, 1);
    C.hand[k].push(id);
    log(F[k].name + " wishes " + (c ? c.name : "a card") + " back into their hand.");
    return "";
  }
  C.sp[k] = null;
  C.th = C.th || seatArr(newList);
  C.th[k].push(id);
  log(F[k].name + " reads " + (c ? c.name : "a card") + " in the stars and gains it as a bonus card.");
  return "";
}
FX["stars-constellation"] = function (k, p) {
  var ids = [+p.s_c1, +p.s_c2];
  if (p.s_c3 !== undefined && p.s_c3 !== "") ids.push(+p.s_c3);
  if (
    ids.some(function (n) {
      return !sOwnLand(k, n);
    })
  )
    return "Pick land spaces you control.";
  if (
    ids.some(function (n, i) {
      return ids.indexOf(n) !== i;
    })
  )
    return "Pick different spaces.";
  var f = ensureFx();
  f.con = (f.con || []).filter(function (e) {
    return e.t === G.turn;
  });
  f.con.push({ k: k, ids: ids, t: G.turn });
  log(
    F[k].name +
      " draws a Constellation between " +
      ids
        .map(function (n) {
          return cells[n].name;
        })
        .join(", ") +
      ": they count as adjacent this turn.",
  );
  return "";
};
FXSPEC["stars-constellation"] = ["s_c1", "s_c2", "s_c3"];
FX["stars-starlight"] = function (k, p) {
  var f = ensureFx(),
    c = {},
    n = 0,
    tr = 0;
  G.units.forEach(function (u) {
    if (u.dead || u.cd || u.owner !== k || !cells[u.at]) return;
    c[u.at] = 1;
    sWithin(u.at, 2).forEach(function (w) {
      c[w] = 1;
    });
  });
  f.slt = (f.slt || []).filter(function (e) {
    return e.t === G.turn;
  });
  f.slt.push({ k: k, t: G.turn, c: c });
  G.units.forEach(function (u) {
    if (!u.dead && u.owner === 9 && u.def === "guardian" && c[u.at]) {
      u.seen = u.seen || [];
      if (u.seen.indexOf(k) < 0) u.seen.push(k);
    }
  });
  G.units.forEach(function (u) {
    if (!u.dead && u.owner !== k && c[u.at] && autoHid(u) && !crMate(u, k)) n++;
  });
  n += crExpose(c);
  (G.traps || []).forEach(function (t) {
    if (t.hid && t.o !== k && c[t.at] && !allied(t.o, k)) tr++;
  });
  plog(
    k,
    F[k].name +
      "’s Starlight reveals " +
      n +
      " hidden unit" +
      (n === 1 ? "" : "s") +
      " and " +
      tr +
      " hidden trap" +
      (tr === 1 ? "" : "s") +
      ".",
  );
  log(F[k].name + " floods the land with Starlight.");
  return "";
};
FXSPEC["stars-starlight"] = [];
FX["stars-black-hole"] = function (k, p) {
  var n = +p.s_bh,
    c = cells[n];
  if (!c || c.dungeon) return "Pick a space.";
  if (sVeilSpace(n, k)) return VEILMSG;
  var moved = 0,
    src = [];
  sNb(n, k).forEach(function (w) {
    if (!cells[w] || cells[w].dungeon || battleAt(w)) return;
    var us = G.units.filter(function (u) {
      return (
        u.at === w &&
        !u.dead &&
        !u.cd &&
        !u.on &&
        !neut(u) &&
        !sVeiled(u.owner, k) &&
        !stImm(u.owner, k) &&
        !crStrong(u) &&
        !crMate(u, k) &&
        sMobile(u) &&
        (crIs(u) || kw(u, "flying") || isSeaU(u) === !!c.sea)
      );
    });
    if (!us.length) return;
    G.mvseq = (G.mvseq || 0) + 1;
    var mv = { s: G.mvseq, r: [w, n] };
    src.push(w);
    us.forEach(function (u) {
      u.mv = mv;
      u.at = n;
      u.moved = true;
      delete u.wait;
      moved++;
      carriedBy(u.id).forEach(function (x) {
        x.mv = mv;
        x.at = n;
      });
    });
  });
  if (!moved) return "There are no units next to that space to pull in.";
  var b = battleAt(n);
  if (b) {
    b.sides = sidesOf(b);
  } else if (PH[G.ph] === "Combat" && contested().indexOf(n) >= 0) {
    b = { at: n, sides: [], att: {}, round: 0, done: false, retreating: 0, reinf: 0, log: [], remote: {}, assist: {} };
    G.units.forEach(function (u) {
      if (u.at === n && u.moved && !u.dead) b.att[u.owner] = 1;
    });
    b.sides = sidesOf(b);
    G.battles = G.battles || [];
    G.battles.push(b);
  }
  sX("stars-black-hole", { src: src.slice(0, 8) });
  log(
    F[k].name +
      " opens a Black Hole at " +
      c.name +
      ": " +
      moved +
      " unit" +
      (moved === 1 ? " is" : "s are") +
      " pulled in" +
      (contested().indexOf(n) >= 0 ? " — battle!" : "."),
  );
  return "";
};
FXSPEC["stars-black-hole"] = ["s_bh"];
FX["stars-wormhole"] = function (k, p) {
  var a = +p.s_w1,
    b = +p.s_w2;
  if (!sOwnLand(k, a) || !sOwnLand(k, b)) return "Pick two land spaces you control.";
  if (a === b) return "Pick two different spaces.";
  var f = ensureFx();
  f.worm = (f.worm || []).filter(function (e) {
    return G.turn <= e.t + 2;
  });
  f.worm.push({ k: k, a: a, b: b, t: G.turn });
  log(F[k].name + " opens a Wormhole between " + cells[a].name + " and " + cells[b].name + " for 3 turns.");
  return "";
};
FXSPEC["stars-wormhole"] = ["s_w1", "s_w2"];
FX["stars-starfall"] = function (k, p) {
  var n = +p.s_sf;
  if (!cells[n]) return "Pick a space.";
  var at = [];
  sNb(n, k).forEach(function (w) {
    if (at.indexOf(w) < 0 && sSfOK(k, w)) {
      addUnit("wizard", k, w);
      at.push(w);
    }
  });
  if (!at.length) return "None of the spaces next to it are yours.";
  sX("stars-starfall", { at: at.slice(0, 12) });
  log(
    F[k].name +
      "’s Starfall brings " +
      at.length +
      " wizard" +
      (at.length === 1 ? "" : "s") +
      " down around " +
      cells[n].name +
      ".",
  );
  return "";
};
FXSPEC["stars-starfall"] = ["s_sf"];
FX["stars-starlance"] = function (k, p) {
  var a = +p.s_wz,
    t = +p.s_lt,
    wz = isNaN(a) ? [] : sWiz(k, a);
  if (!wz.length) return "Pick a space with your wizards.";
  if (!cells[t] || cells[t].dungeon || sNb(a, k).indexOf(t) < 0) return "Pick an enemy space next to your wizards.";
  var os = sEnemyOwners(k, t);
  if (!os.length) return "Pick an enemy space next to your wizards.";
  var seat = os[0];
  var fb = { at: t, sides: [k, seat], att: {}, round: 0, log: [], remote: {}, assist: {} },
    rolls,
    res;
  fb.att[k] = 1;
  rolls = rollSet(fb, wz);
  oocRun(t, "Starlance at " + cells[t].name, wz[0], "✨", function (cx) {
    fb.hx = cx.hx;
    fb.rx = cx.rx;
    res = applyHits(fb, rolls, seat);
  });
  rep(fb, "Starlance", rolls, res);
  purge();
  fb.log
    .slice()
    .reverse()
    .forEach(function (l) {
      log(l);
    });
  var nh = rolls.filter(function (r) {
    return r.hit;
  }).length;
  log(
    F[k].name +
      "’s " +
      wz.length +
      " wizard" +
      (wz.length === 1 ? "" : "s") +
      " hurl a Starlance at " +
      cells[t].name +
      ": " +
      nh +
      " hit" +
      (nh === 1 ? "" : "s") +
      ".",
  );
  return "";
};
FXSPEC["stars-starlance"] = ["s_wz", "s_lt"];
FX["stars-stardust"] = function (k, p) {
  var C = ensureCards(),
    n = Math.max(0, C.hand[k].length - (C.hand[k].indexOf("stars-stardust") >= 0 ? 1 : 0));
  if (!n) return "You have no other Event cards in hand.";
  G.gold[k] += 2 * n;
  sX("stars-stardust", { n: n });
  log(F[k].name + " turns " + n + " card" + (n === 1 ? "" : "s") + " of Stardust into " + 2 * n + "g.");
  return "";
};
FXSPEC["stars-stardust"] = [];
FX["stars-celestial-alignment"] = function (k, p) {
  var C = ensureCards();
  C.hs = C.hs || seatArr(0);
  if (C.hs[k]) return "Your hand size is already increased.";
  C.hs[k] = 1;
  var dn = drawNoLimit(k, 1);
  log(F[k].name + "’s stars align: their Event hand size is up by 1" + (dn ? " and they draw a card" : "") + ". The Event card is destroyed.");
  return "";
};
FXSPEC["stars-celestial-alignment"] = [];

/* --- Stars visuals: shared drawing helpers (map + codex previews) --- */
var SPK = "#ff8fd0",
  SPK2 = "#ffd6ec",
  SVIO = "#b48cff";
DRAWDUR.stars = 1500;
DFX.stars = { c: [STARC, SPK2, SVIO] };
function sStarP(x, y, r) {
  var q = r * 0.28;
  return (
    "M" +
    x +
    " " +
    (y - r) +
    " Q" +
    (x + q) +
    " " +
    (y - q) +
    " " +
    (x + r) +
    " " +
    y +
    " Q" +
    (x + q) +
    " " +
    (y + q) +
    " " +
    x +
    " " +
    (y + r) +
    " Q" +
    (x - q) +
    " " +
    (y + q) +
    " " +
    (x - r) +
    " " +
    y +
    " Q" +
    (x - q) +
    " " +
    (y - q) +
    " " +
    x +
    " " +
    (y - r) +
    " Z"
  );
}
function sStar(L, x, y, r, col) {
  return mfx(L, "path", { d: sStarP(x, y, r), fill: col || "#fff" });
}
function sAn(e, kf, o) {
  if (e && e.animate) {
    var a = Object.assign({ fill: "both" }, o);
    return e.animate(kf, a);
  }
}
function sRm(e, ms) {
  setTimeout(function () {
    try {
      e.remove();
    } catch (x) {}
  }, ms);
}
function sTwinkle(L, x, y, r, dl, col) {
  var s = sStar(L, x, y, r, col || "#fff");
  sAn(
    s,
    [
      { transform: "scale(0) rotate(0)", opacity: 0 },
      { transform: "scale(1.3) rotate(45deg)", opacity: 1, offset: 0.35 },
      { transform: "scale(.2) rotate(90deg)", opacity: 0 },
    ],
    { duration: 900, delay: dl || 0, easing: "ease-out" },
  );
  sRm(s, (dl || 0) + 1000);
  return s;
}
function sBurst(L, x, y, n, dist, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  for (var i = 0; i < n; i++) {
    var a = (i / n) * 6.283 + rnd(-0.3, 0.3),
      d = dist * rnd(0.6, 1),
      s = sStar(L, x, y, rnd(1.6, 3) * sc, i % 2 ? SPK : "#fff");
    sAn(
      s,
      [
        { transform: "translate(0,0) scale(.3)", opacity: 0 },
        { transform: "translate(0,0) scale(.3)", opacity: 1, offset: 0.01 },
        {
          transform:
            "translate(" + (Math.cos(a) * d).toFixed(1) + "px," + (Math.sin(a) * d).toFixed(1) + "px) scale(1)",
          opacity: 1,
          offset: 0.5,
        },
        {
          transform:
            "translate(" +
            (Math.cos(a) * d * 1.3).toFixed(1) +
            "px," +
            (Math.sin(a) * d * 1.3 + 4).toFixed(1) +
            "px) scale(.2)",
          opacity: 0,
        },
      ],
      { duration: 1000, delay: dl + rnd(0, 80), easing: "cubic-bezier(.2,.7,.4,1)" },
    );
    sRm(s, dl + 1200);
  }
}
function sLine(L, a, b, col, w, op) {
  return mfx(L, "line", {
    x1: a[0],
    y1: a[1],
    x2: b[0],
    y2: b[1],
    stroke: col,
    "stroke-width": w,
    "stroke-linecap": "round",
    "stroke-opacity": op === undefined ? 1 : op,
  });
}
/* a star streaks down from the upper left and bursts on the target */
function starStreak(L, x, y, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  var g = mfx(L, "g", {}),
    dx = -70 * sc,
    dy = -90 * sc,
    len = Math.hypot(dx, dy),
    ux = dx / len,
    uy = dy / len,
    T = 520;
  sLine(g, [x, y], [x + ux * 36 * sc, y + uy * 36 * sc], SPK, 3.4 * sc, 0.55);
  sLine(g, [x, y], [x + ux * 22 * sc, y + uy * 22 * sc], "#fff", 1.5 * sc);
  mfx(g, "circle", { cx: x, cy: y, r: 3 * sc, fill: "#fff" });
  sStar(g, x, y, 6.5 * sc, "#fff");
  sAn(
    g,
    [
      { transform: "translate(" + dx + "px," + dy + "px)", opacity: 0 },
      {
        transform: "translate(" + (dx * 0.85).toFixed(1) + "px," + (dy * 0.85).toFixed(1) + "px)",
        opacity: 1,
        offset: 0.15,
      },
      { transform: "translate(0,0)", opacity: 1, offset: 0.97 },
      { transform: "translate(0,0)", opacity: 0 },
    ],
    { duration: T, delay: dl, easing: "cubic-bezier(.5,0,.9,.6)" },
  );
  var fl = mfx(L, "circle", { cx: x, cy: y, r: 15 * sc, fill: "#fff" });
  sAn(
    fl,
    [
      { transform: "scale(.1)", opacity: 0 },
      { transform: "scale(1)", opacity: 0.9, offset: 0.22 },
      { transform: "scale(1.7)", opacity: 0 },
    ],
    { duration: 650, delay: dl + T },
  );
  var rg = mfx(L, "circle", { cx: x, cy: y, r: 10 * sc, fill: "none", stroke: SPK, "stroke-width": 2 * sc });
  sAn(
    rg,
    [
      { transform: "scale(.2)", opacity: 1 },
      { transform: "scale(2.6)", opacity: 0 },
    ],
    { duration: 850, delay: dl + T, easing: "ease-out" },
  );
  sBurst(L, x, y, 10, 18 * sc, dl + T, sc);
  sRm(g, dl + T + 80);
  sRm(fl, dl + T + 750);
  sRm(rg, dl + T + 950);
  return dl + T;
}
/* a glowing moonlit arc with a crescent gliding along it */
function moonPath(L, a, b, dl, col) {
  dl = dl || 0;
  col = col || "#dceeff";
  var mx = (a[0] + b[0]) / 2,
    my = Math.min(a[1], b[1]) - Math.max(22, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35),
    d = "M" + a[0] + " " + a[1] + " Q" + mx + " " + my + " " + b[0] + " " + b[1];
  var gl = mfx(L, "path", {
      d: d,
      fill: "none",
      stroke: col,
      "stroke-width": 6,
      "stroke-opacity": 0.28,
      "stroke-linecap": "round",
    }),
    p = mfx(L, "path", { d: d, fill: "none", stroke: "#fbfdff", "stroke-width": 1.6, "stroke-linecap": "round" }),
    Ln = 200;
  try {
    Ln = p.getTotalLength();
  } catch (e) {}
  [gl, p].forEach(function (e) {
    e.setAttribute("stroke-dasharray", Ln);
    sAn(
      e,
      [
        { strokeDashoffset: Ln, opacity: 1 },
        { strokeDashoffset: 0, opacity: 1, offset: 0.4 },
        { strokeDashoffset: 0, opacity: 1, offset: 0.75 },
        { strokeDashoffset: 0, opacity: 0 },
      ],
      { duration: 2400, delay: dl, easing: "ease-in-out" },
    );
  });
  var m = mfx(L, "text", { x: 0, y: 0, "text-anchor": "middle", style: "font-size:13px" }, "🌙"),
    kf = [];
  for (var i = 0; i <= 16; i++) {
    var pt = { x: a[0] + ((b[0] - a[0]) * i) / 16, y: a[1] + ((b[1] - a[1]) * i) / 16 };
    try {
      pt = p.getPointAtLength((Ln * i) / 16);
    } catch (e) {}
    kf.push({
      transform: "translate(" + pt.x.toFixed(1) + "px," + (pt.y + 4).toFixed(1) + "px)",
      opacity: i === 0 || i === 16 ? 0 : 1,
    });
  }
  sAn(m, kf, { duration: 1100, delay: dl + 150, easing: "ease-in-out" });
  for (var j = 0; j < 7; j++) {
    var t = (j + 1) / 8,
      q = { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t };
    try {
      q = p.getPointAtLength(Ln * t);
    } catch (e) {}
    sTwinkle(L, q.x + rnd(-4, 4), q.y + rnd(-4, 4), rnd(1.6, 2.6), dl + 300 + j * 120, j % 2 ? SPK2 : "#fff");
  }
  sBurst(L, a[0], a[1], 6, 12, dl, 1);
  sBurst(L, b[0], b[1], 8, 14, dl + 1200, 1);
  sRm(gl, dl + 2500);
  sRm(p, dl + 2500);
  sRm(m, dl + 1350);
}
/* the moon slides across the sun; a corona flares */
function eclipseFx(L, x, y, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  magicCircle(L, x, y, 30 * sc, dl, 3000, SPK2);
  var g = mfx(L, "g", {}),
    R = 11 * sc,
    T = 3000;
  var co = mfx(g, "circle", { cx: x, cy: y, r: R * 1.5, fill: "none", stroke: "#ffe9f6", "stroke-width": 3 * sc }),
    sun = mfx(g, "circle", { cx: x, cy: y, r: R, fill: "#ffd36a" }),
    moon = mfx(g, "circle", { cx: x, cy: y, r: R * 1.03, fill: "#0d0912", stroke: "#3a2a46", "stroke-width": 0.8 });
  sAn(
    sun,
    [
      { opacity: 0, transform: "scale(.4)" },
      { opacity: 1, transform: "scale(1)", offset: 0.15 },
      { opacity: 1, offset: 0.85 },
      { opacity: 0 },
    ],
    { duration: T, delay: dl },
  );
  sAn(
    moon,
    [
      { transform: "translateX(" + -R * 2.6 + "px)", opacity: 0 },
      { transform: "translateX(" + -R * 2.6 + "px)", opacity: 1, offset: 0.15 },
      { transform: "translateX(0)", opacity: 1, offset: 0.45 },
      { transform: "translateX(0)", opacity: 1, offset: 0.85 },
      { transform: "translateX(0)", opacity: 0 },
    ],
    { duration: T, delay: dl, easing: "ease-in-out" },
  );
  sAn(
    co,
    [
      { opacity: 0, transform: "scale(.7)" },
      { opacity: 0, transform: "scale(.7)", offset: 0.44 },
      { opacity: 1, transform: "scale(1)", offset: 0.52 },
      { opacity: 0.6, transform: "scale(1.15)", offset: 0.85 },
      { opacity: 0, transform: "scale(1.3)" },
    ],
    { duration: T, delay: dl },
  );
  for (var i = 0; i < 10; i++) {
    var a = (i / 10) * 6.283,
      r1 = R * 1.65,
      r2 = R * 2.35,
      ln = sLine(
        g,
        [x + Math.cos(a) * r1, y + Math.sin(a) * r1],
        [x + Math.cos(a) * r2, y + Math.sin(a) * r2],
        i % 2 ? SPK2 : "#fff",
        1.3 * sc,
      );
    sAn(
      ln,
      [
        { opacity: 0 },
        { opacity: 0, offset: 0.46 },
        { opacity: 1, offset: 0.56 },
        { opacity: 0, offset: 0.82 },
        { opacity: 0 },
      ],
      { duration: T, delay: dl },
    );
  }
  sRm(g, dl + T + 100);
  return g;
}
/* ribbons of aurora light */
function auroraFx(L, x, y, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  magicCircle(L, x, y + 14 * sc, 30 * sc, dl, 2900, "#9fffd8", 1);
  var g = mfx(L, "g", {}),
    cols = ["#6effc6", SPK, "#9fd8ff"];
  for (var i = 0; i < 3; i++) {
    var yy = y - i * 7 * sc,
      w = 34 * sc,
      d = "M" + (x - w) + " " + yy;
    for (var j = 0; j < 4; j++)
      d += " q " + (w / 4).toFixed(1) + " " + ((j % 2 ? 1 : -1) * 7 * sc).toFixed(1) + " " + (w / 2).toFixed(1) + " 0";
    var p = mfx(g, "path", {
      d: d,
      fill: "none",
      stroke: cols[i],
      "stroke-width": (5 - i) * sc,
      "stroke-linecap": "round",
      "stroke-opacity": 0.75,
    });
    sAn(
      p,
      [
        { opacity: 0, transform: "translateX(-6px) scaleY(.3)" },
        { opacity: 1, transform: "translateX(0) scaleY(1)", offset: 0.3 },
        { opacity: 0.85, transform: "translateX(5px) scaleY(1.25)", offset: 0.7 },
        { opacity: 0, transform: "translateX(8px) scaleY(.8)" },
      ],
      { duration: 2800, delay: dl + i * 150, easing: "ease-in-out" },
    );
  }
  for (var k = 0; k < 7; k++)
    sTwinkle(
      g,
      x + rnd(-30, 30) * sc,
      y - rnd(-4, 22) * sc,
      rnd(1.8, 3) * sc,
      dl + 300 + k * 240,
      k % 2 ? SPK2 : "#fff",
    );
  sRm(g, dl + 3100);
  return g;
}
/* a star swells, then bursts */
function novaFx(L, x, y, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  magicCircle(L, x, y + 8 * sc, 16 * sc, dl, 1800, SPK, 1);
  var core = mfx(L, "circle", { cx: x, cy: y, r: 5 * sc, fill: "#fff" });
  sAn(
    core,
    [
      { transform: "scale(.2)", opacity: 0 },
      { transform: "scale(1)", opacity: 1, offset: 0.3 },
      { transform: "scale(1.7)", opacity: 1, offset: 0.55 },
      { transform: "scale(5)", opacity: 0 },
    ],
    { duration: 1400, delay: dl, easing: "ease-in" },
  );
  var st = sStar(L, x, y, 9 * sc, SPK2);
  sAn(
    st,
    [
      { transform: "scale(.2) rotate(0)", opacity: 0 },
      { transform: "scale(1) rotate(90deg)", opacity: 1, offset: 0.5 },
      { transform: "scale(2.6) rotate(180deg)", opacity: 0 },
    ],
    { duration: 1400, delay: dl },
  );
  [1, 2].forEach(function (i) {
    var rg = mfx(L, "circle", {
      cx: x,
      cy: y,
      r: 9 * sc,
      fill: "none",
      stroke: i === 1 ? "#fff" : SPK,
      "stroke-width": 2 * sc,
    });
    sAn(
      rg,
      [
        { transform: "scale(.3)", opacity: 0 },
        { transform: "scale(.3)", opacity: 1, offset: 0.5 },
        { transform: "scale(" + (2.6 + i) + ")", opacity: 0 },
      ],
      { duration: 1500, delay: dl + i * 80, easing: "ease-out" },
    );
    sRm(rg, dl + 1700);
  });
  for (var j = 0; j < 10; j++) {
    var a = (j / 10) * 6.283,
      ln = sLine(L, [x, y], [x + Math.cos(a) * 30 * sc, y + Math.sin(a) * 30 * sc], j % 2 ? "#fff" : SPK, 1.4 * sc);
    ln.setAttribute("stroke-dasharray", 30 * sc);
    sAn(
      ln,
      [
        { strokeDashoffset: 30 * sc, opacity: 1 },
        { strokeDashoffset: 30 * sc, opacity: 1, offset: 0.5 },
        { strokeDashoffset: 0, opacity: 1, offset: 0.75 },
        { strokeDashoffset: -30 * sc, opacity: 0 },
      ],
      { duration: 1400, delay: dl, easing: "ease-out" },
    );
    sRm(ln, dl + 1500);
  }
  sBurst(L, x, y, 8, 22 * sc, dl + 700, sc);
  sRm(core, dl + 1500);
  sRm(st, dl + 1500);
}
/* stars appear over each space and lines join them */
function conFx(L, pts, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  pts.forEach(function (p, i) {
    magicCircle(L, p[0], p[1] + 4 * sc, 10 * sc, dl + i * 280, 3000, SPK2, 1);
  });
  var g = mfx(L, "g", {}),
    T = 3200,
    segs = [];
  pts.forEach(function (p, i) {
    var s = sStar(g, p[0], p[1] - 6 * sc, 5 * sc, "#fff");
    sAn(
      s,
      [
        { transform: "scale(0)", opacity: 0 },
        { transform: "scale(1.6) rotate(45deg)", opacity: 1, offset: 0.1 },
        { transform: "scale(1) rotate(45deg)", opacity: 1, offset: 0.22 },
        { transform: "scale(1) rotate(45deg)", opacity: 1, offset: 0.85 },
        { transform: "scale(1) rotate(45deg)", opacity: 0 },
      ],
      { duration: T, delay: dl + i * 280 },
    );
    sBurst(g, p[0], p[1] - 6 * sc, 5, 10 * sc, dl + i * 280, sc * 0.8);
  });
  for (var i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) segs.push([pts[i], pts[j]]);
  segs.forEach(function (s, i) {
    var a = [s[0][0], s[0][1] - 6 * sc],
      b = [s[1][0], s[1][1] - 6 * sc],
      Ln = Math.hypot(b[0] - a[0], b[1] - a[1]);
    [
      [4 * sc, SPK, 0.4],
      [1.5 * sc, SPK2, 1],
    ].forEach(function (q) {
      var ln = sLine(g, a, b, q[1], q[0], q[2]);
      ln.setAttribute("stroke-dasharray", Ln);
      sAn(
        ln,
        [
          { strokeDashoffset: Ln, opacity: 1 },
          { strokeDashoffset: Ln, opacity: 1, offset: 0.28 },
          { strokeDashoffset: 0, opacity: 1, offset: 0.5 },
          { strokeDashoffset: 0, opacity: 0.9, offset: 0.85 },
          { strokeDashoffset: 0, opacity: 0 },
        ],
        { duration: T, delay: dl + i * 200, easing: "ease-in-out" },
      );
    });
  });
  sRm(g, dl + T + 800);
  return g;
}
function sPulse(L, x, y, R, dl, col, dur, w) {
  var rg = mfx(L, "circle", { cx: x, cy: y, r: R, fill: "none", stroke: col || "#fff4c2", "stroke-width": w || 2 });
  sAn(
    rg,
    [
      { transform: "scale(.08)", opacity: 0.95 },
      { transform: "scale(1)", opacity: 0 },
    ],
    { duration: dur || 1500, delay: dl || 0, easing: "ease-out" },
  );
  sRm(rg, (dl || 0) + (dur || 1500) + 100);
  return rg;
}
function starlightFx(L, x, y, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  magicCircle(L, x, y + 4 * sc, 24 * sc, dl, 2400, "#fff4c2", 1);
  var gl = mfx(L, "circle", { cx: x, cy: y, r: 26 * sc, fill: "#fff6d8", "fill-opacity": 0.35 });
  sAn(
    gl,
    [
      { transform: "scale(.2)", opacity: 0 },
      { transform: "scale(1)", opacity: 1, offset: 0.3 },
      { transform: "scale(1.8)", opacity: 0 },
    ],
    { duration: 1800, delay: dl },
  );
  sRm(gl, dl + 1900);
  for (var i = 0; i < 3; i++) sPulse(L, x, y, 60 * sc, dl + i * 350, i === 1 ? SPK2 : "#fff4c2", 1700, 2 * sc);
  for (var k = 0; k < 8; k++) {
    var a = (k / 8) * 6.283;
    sTwinkle(
      L,
      x + Math.cos(a) * rnd(14, 34) * sc,
      y + Math.sin(a) * rnd(10, 26) * sc,
      rnd(1.8, 3) * sc,
      dl + 200 + k * 110,
    );
  }
}
/* a dark disc with a spinning accretion ring; dust spirals in */
function blackHoleFx(L, x, y, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  magicCircle(L, x, y, 30 * sc, dl, 3000, SVIO, 1);
  var g = mfx(L, "g", {}),
    T = 3000;
  var halo = mfx(g, "circle", { cx: x, cy: y, r: 17 * sc, fill: "#3b1550", "fill-opacity": 0.55 }),
    ring = mfx(g, "ellipse", {
      cx: x,
      cy: y,
      rx: 16 * sc,
      ry: 5 * sc,
      fill: "none",
      stroke: SPK,
      "stroke-width": 2.4 * sc,
    }),
    ring2 = mfx(g, "ellipse", {
      cx: x,
      cy: y,
      rx: 12 * sc,
      ry: 3.6 * sc,
      fill: "none",
      stroke: SPK2,
      "stroke-width": 1 * sc,
    }),
    hole = mfx(g, "circle", { cx: x, cy: y, r: 7 * sc, fill: "#050208", stroke: "#1a0a24", "stroke-width": 1 });
  [halo, hole].forEach(function (e) {
    sAn(
      e,
      [
        { transform: "scale(0)", opacity: 0 },
        { transform: "scale(1)", opacity: 1, offset: 0.15 },
        { transform: "scale(1.1)", opacity: 1, offset: 0.8 },
        { transform: "scale(0)", opacity: 0 },
      ],
      { duration: T, delay: dl },
    );
  });
  [ring, ring2].forEach(function (e, i) {
    sAn(
      e,
      [
        { transform: "scale(0) rotate(-20deg)", opacity: 0 },
        { transform: "scale(1) rotate(" + (i ? -10 : -20) + "deg)", opacity: 1, offset: 0.15 },
        { transform: "scale(1.05) rotate(" + (i ? 350 : 340) + "deg)", opacity: 1, offset: 0.8 },
        { transform: "scale(0) rotate(400deg)", opacity: 0 },
      ],
      { duration: T, delay: dl, easing: "linear" },
    );
  });
  for (var i = 0; i < 18; i++) {
    var a = rnd(0, 6.283),
      R0 = rnd(24, 42) * sc,
      dt = mfx(g, "circle", { cx: x, cy: y, r: rnd(0.8, 1.7) * sc, fill: i % 3 ? SPK2 : "#fff" }),
      kf = [];
    for (var s = 0; s <= 8; s++) {
      var t = s / 8,
        r = R0 * (1 - t),
        an = a + t * 3.6;
      kf.push({
        transform: "translate(" + (Math.cos(an) * r).toFixed(1) + "px," + (Math.sin(an) * r * 0.6).toFixed(1) + "px)",
        opacity: s === 0 || s === 8 ? 0 : 1,
      });
    }
    sAn(dt, kf, { duration: 1400, delay: dl + 200 + rnd(0, 1200), easing: "ease-in" });
  }
  sRm(g, dl + T + 100);
  return g;
}
function portalFx(L, x, y, dl, sc, T) {
  sc = sc || 1;
  dl = dl || 0;
  T = T || 2600;
  magicCircle(L, x, y, 18 * sc, dl, T, SPK2, 1);
  var g = mfx(L, "g", {}),
    e1 = mfx(g, "ellipse", {
      cx: x,
      cy: y,
      rx: 11 * sc,
      ry: 5 * sc,
      fill: "#1a0a2a",
      stroke: SVIO,
      "stroke-width": 2 * sc,
    }),
    e2 = mfx(g, "ellipse", {
      cx: x,
      cy: y,
      rx: 8 * sc,
      ry: 3.4 * sc,
      fill: "none",
      stroke: SPK,
      "stroke-width": 1.2 * sc,
      "stroke-dasharray": 3 * sc + " " + 2 * sc,
    });
  sAn(
    e1,
    [
      { transform: "scale(0)", opacity: 0 },
      { transform: "scale(1.15)", opacity: 1, offset: 0.2 },
      { transform: "scale(1)", opacity: 1, offset: 0.8 },
      { transform: "scale(0)", opacity: 0 },
    ],
    { duration: T, delay: dl },
  );
  sAn(
    e2,
    [
      { transform: "scale(0) rotate(0)", opacity: 0 },
      { transform: "scale(1) rotate(120deg)", opacity: 1, offset: 0.2 },
      { transform: "scale(1) rotate(600deg)", opacity: 1, offset: 0.8 },
      { transform: "scale(0) rotate(720deg)", opacity: 0 },
    ],
    { duration: T, delay: dl, easing: "linear" },
  );
  for (var i = 0; i < 6; i++)
    sTwinkle(
      g,
      x + rnd(-12, 12) * sc,
      y + rnd(-10, 4) * sc,
      rnd(1.5, 2.6) * sc,
      dl + 300 + i * 280,
      i % 2 ? SPK : "#fff",
    );
  sRm(g, dl + T + 200);
  return g;
}
function lanceFx(L, a, b, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  magicCircle(L, a[0], a[1] - 8 * sc, 11 * sc, dl, 1500, SPK);
  dl += 350;
  var d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  [
    [6 * sc, SPK, 0.45],
    [2 * sc, "#fff", 1],
  ].forEach(function (q) {
    var ln = sLine(L, a, b, q[1], q[0], q[2]);
    ln.setAttribute("stroke-dasharray", d);
    sAn(
      ln,
      [
        { strokeDashoffset: d, opacity: 1 },
        { strokeDashoffset: 0, opacity: 1, offset: 0.3 },
        { strokeDashoffset: 0, opacity: 1, offset: 0.6 },
        { strokeDashoffset: -d, opacity: 0 },
      ],
      { duration: 900, delay: dl, easing: "ease-in" },
    );
    sRm(ln, dl + 1000);
  });
  sTwinkle(L, a[0], a[1] - 6 * sc, 4 * sc, dl);
  sBurst(L, b[0], b[1], 9, 16 * sc, dl + 280, sc);
}
/* three planets slide into a line; a beam of light runs through them */
function alignFx(L, x, y, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  magicCircle(L, x, y, 38 * sc, dl, 3200, "#ffe9a8");
  var g = mfx(L, "g", {}),
    T = 3200,
    R = 22 * sc,
    cols = [
      ["#ffd36a", 4.5],
      [SPK, 3.6],
      ["#9fd8ff", 3.2],
    ];
  var orb = mfx(g, "ellipse", {
    cx: x,
    cy: y,
    rx: R,
    ry: R * 0.45,
    fill: "none",
    stroke: SPK2,
    "stroke-width": 0.9 * sc,
    "stroke-opacity": 0.6,
    "stroke-dasharray": 2 * sc + " " + 3 * sc,
  });
  sAn(orb, [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], {
    duration: T,
    delay: dl,
  });
  cols.forEach(function (c, i) {
    var a0 = [2.2, 4.4, 0.6][i],
      ex = (i - 1) * R * 0.9,
      p = mfx(g, "circle", { cx: x, cy: y, r: c[1] * sc, fill: c[0] }),
      kf = [];
    for (var s = 0; s <= 6; s++) {
      var t = s / 6,
        an = a0 + t * 2.4,
        px = Math.cos(an) * R,
        py = Math.sin(an) * R * 0.45;
      kf.push({
        transform: "translate(" + (px + (ex - px) * t * t).toFixed(1) + "px," + (py * (1 - t * t)).toFixed(1) + "px)",
        opacity: s === 0 ? 0 : 1,
        offset: t * 0.5,
      });
    }
    kf.push({ transform: "translate(" + ex.toFixed(1) + "px,0)", opacity: 1, offset: 0.85 });
    kf.push({ transform: "translate(" + ex.toFixed(1) + "px,0)", opacity: 0 });
    sAn(p, kf, { duration: T, delay: dl, easing: "ease-in-out" });
  });
  var bm = sLine(g, [x - R * 1.5, y], [x + R * 1.5, y], "#fff", 2.2 * sc);
  bm.setAttribute("stroke-dasharray", R * 3);
  sAn(
    bm,
    [
      { strokeDashoffset: R * 3, opacity: 0 },
      { strokeDashoffset: R * 3, opacity: 1, offset: 0.5 },
      { strokeDashoffset: 0, opacity: 1, offset: 0.6 },
      { strokeDashoffset: 0, opacity: 0.8, offset: 0.85 },
      { strokeDashoffset: 0, opacity: 0 },
    ],
    { duration: T, delay: dl },
  );
  var gl = mfx(g, "circle", { cx: x, cy: y, r: R * 0.9, fill: "#fff", "fill-opacity": 0.5 });
  sAn(
    gl,
    [
      { transform: "scale(.1)", opacity: 0 },
      { transform: "scale(.1)", opacity: 0, offset: 0.58 },
      { transform: "scale(1)", opacity: 1, offset: 0.64 },
      { transform: "scale(1.6)", opacity: 0, offset: 0.8 },
      { opacity: 0 },
    ],
    { duration: T, delay: dl },
  );
  var six = mfx(
    g,
    "text",
    {
      x: x,
      y: y - R * 0.75,
      "text-anchor": "middle",
      style:
        "font:800 " +
        (11 * sc).toFixed(1) +
        "px Cinzel,Georgia,serif;fill:#fff;paint-order:stroke;stroke:" +
        STARC +
        ";stroke-width:" +
        (2 * sc).toFixed(1) +
        "px",
    },
    "✋ 6",
  );
  sAn(
    six,
    [
      { transform: "translateY(6px) scale(.4)", opacity: 0 },
      { transform: "translateY(6px) scale(.4)", opacity: 0, offset: 0.62 },
      { transform: "translateY(0) scale(1.15)", opacity: 1, offset: 0.72 },
      { transform: "translateY(-2px) scale(1)", opacity: 1, offset: 0.9 },
      { transform: "translateY(-6px)", opacity: 0 },
    ],
    { duration: T, delay: dl },
  );
  sBurst(g, x, y, 10, R, dl + T * 0.6, sc);
  sRm(g, dl + T + 200);
  return g;
}
/* an eight-pointed sigil flares over a card, which shatters into stars */
function counterFx(L, x, y, dl, sc, col) {
  sc = sc || 1;
  dl = dl || 0;
  magicCircle(L, x, y, 34 * sc, dl, 2300, SPK);
  var g = mfx(L, "g", {}),
    c = cardG(g, x, y, col || "#c9a227");
  c.style.transformBox = "fill-box";
  c.style.transformOrigin = "center";
  sAn(
    c,
    [
      { transform: "scale(.4)", opacity: 0 },
      { transform: "scale(" + 1.6 * sc + ")", opacity: 1, offset: 0.15 },
      { transform: "scale(" + 1.6 * sc + ") rotate(-6deg)", opacity: 1, offset: 0.45 },
      { transform: "scale(" + 1.9 * sc + ")", opacity: 0, filter: "brightness(3)", offset: 0.55 },
      { opacity: 0 },
    ],
    { duration: 2200, delay: dl },
  );
  var s1 = sStar(g, x, y, 20 * sc, "none"),
    s2 = sStar(g, x, y, 20 * sc, "none");
  [s1, s2].forEach(function (s, i) {
    s.setAttribute("stroke", i ? SPK : "#fff");
    s.setAttribute("stroke-width", 1.6 * sc);
    sAn(
      s,
      [
        { transform: "scale(.2) rotate(" + i * 45 + "deg)", opacity: 0 },
        { transform: "scale(.2) rotate(" + i * 45 + "deg)", opacity: 0, offset: 0.3 },
        { transform: "scale(1.1) rotate(" + (i * 45 + 60) + "deg)", opacity: 1, offset: 0.5 },
        { transform: "scale(1.3) rotate(" + (i * 45 + 120) + "deg)", opacity: 0 },
      ],
      { duration: 2200, delay: dl },
    );
  });
  sPulse(g, x, y, 40 * sc, dl + 1050, SPK, 900, 2 * sc);
  sBurst(g, x, y, 14, 30 * sc, dl + 1150, sc);
  sRm(g, dl + 2400);
  return g;
}
function cardsFall(L, x, y, cols, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  magicCircle(L, x, y, 30 * sc, dl, 2700, SPK2);
  cols.forEach(function (col, i) {
    var cx = x + (i - (cols.length - 1) / 2) * 16 * sc,
      c = cardG(L, cx, y, col);
    c.style.transformBox = "fill-box";
    c.style.transformOrigin = "center";
    sAn(
      c,
      [
        { transform: "translate(-30px,-70px) scale(.5) rotate(-30deg)", opacity: 0 },
        { transform: "translate(0,0) scale(" + 1.3 * sc + ") rotate(0)", opacity: 1, offset: 0.3 },
        { transform: "translate(0,0) scale(" + 1.3 * sc + ")", opacity: 1, offset: 0.75 },
        { transform: "translate(0,10px) scale(" + sc + ")", opacity: 0 },
      ],
      { duration: 2600, delay: dl + i * 220, easing: "ease-out" },
    );
    sTwinkle(L, cx, y - 12 * sc, 3 * sc, dl + i * 220 + 700);
    sRm(c, dl + i * 220 + 2700);
  });
}
function sHome(k) {
  var n = homeIdx(k);
  return n >= 0 && cells[n] && !fogged(n) ? cells[n].p : null;
}
function sP(n) {
  n = +n;
  return cells[n] && !fogged(n) ? cells[n].p : null;
}
function eclipseBadge(L, x, y) {
  var g = mfx(L, "g", { class: "pbadge" });
  mfx(g, "circle", { cx: x, cy: y, r: 7.5, fill: "rgba(20,15,8,.85)", stroke: SPK2, "stroke-width": 1 });
  mfx(g, "circle", { cx: x, cy: y, r: 4.6, fill: "#ffd36a" });
  mfx(g, "circle", { cx: x + 1.7, cy: y - 0.6, r: 4.4, fill: "#0d0912" });
  return g;
}

/* a 4 on Meteor Shower: a bigger meteor, a shockwave, a glowing crater and a shaking map */
function meteorMax(L, x, y, noShake) {
  for (var i = 0; i < 3; i++) starStreak(L, x + rnd(-26, 26), y + rnd(-18, 18), i * 90, 0.45);
  var T = starStreak(L, x, y, 260, 1.9);
  var tr = mfx(L, "circle", { cx: x, cy: y, r: 30, fill: "#ff9a5a", "fill-opacity": 0.55 });
  sAn(
    tr,
    [
      { transform: "scale(.1)", opacity: 0 },
      { transform: "scale(1)", opacity: 1, offset: 0.18 },
      { transform: "scale(1.25)", opacity: 0.6, offset: 0.6 },
      { transform: "scale(1.4)", opacity: 0 },
    ],
    { duration: 1800, delay: T },
  );
  sRm(tr, T + 1900);
  var cr = mfx(L, "ellipse", {
    cx: x,
    cy: y + 4,
    rx: 15,
    ry: 6,
    fill: "#2a0f1c",
    stroke: "#ff8f5a",
    "stroke-width": 2,
  });
  sAn(
    cr,
    [
      { transform: "scale(0)", opacity: 0 },
      { transform: "scale(1.1)", opacity: 1, offset: 0.12 },
      { transform: "scale(1)", opacity: 1, offset: 0.75 },
      { transform: "scale(1)", opacity: 0 },
    ],
    { duration: 2600, delay: T },
  );
  sRm(cr, T + 2700);
  [0, 1, 2].forEach(function (i) {
    var rg = mfx(L, "circle", {
      cx: x,
      cy: y,
      r: 22,
      fill: "none",
      stroke: i === 1 ? "#ffb86b" : i ? SPK : "#fff",
      "stroke-width": 3.5 - i,
    });
    sAn(
      rg,
      [
        { transform: "scale(.15)", opacity: 1 },
        { transform: "scale(" + (3.2 + i * 0.8) + ")", opacity: 0 },
      ],
      { duration: 1100 + i * 150, delay: T + i * 110, easing: "ease-out" },
    );
    sRm(rg, T + 1600);
  });
  for (var k = 0; k < 14; k++) {
    var a = rnd(-3.0, -0.15),
      d = rnd(20, 48),
      rk = mfx(L, "circle", { cx: x, cy: y, r: rnd(1.2, 2.6), fill: k % 3 ? "#3b2a33" : "#ffb86b" });
    sAn(
      rk,
      [
        { transform: "translate(0,0)", opacity: 1 },
        {
          transform: "translate(" + (Math.cos(a) * d).toFixed(1) + "px," + (Math.sin(a) * d).toFixed(1) + "px)",
          opacity: 1,
          offset: 0.5,
        },
        {
          transform:
            "translate(" + (Math.cos(a) * d * 1.3).toFixed(1) + "px," + (Math.sin(a) * d * 0.6 + 14).toFixed(1) + "px)",
          opacity: 0,
        },
      ],
      { duration: 1100, delay: T, easing: "cubic-bezier(.2,.7,.4,1)" },
    );
    sRm(rk, T + 1200);
  }
  sBurst(L, x, y, 16, 40, T, 1.4);

  if (!noShake)
    setTimeout(function () {
      try {
        var m = document.getElementById("map");
        if (m && m.animate && !CUTIN)
          m.animate(
            [
              { transform: "translate(0,0)" },
              { transform: "translate(-5px,3px)" },
              { transform: "translate(5px,-3px)" },
              { transform: "translate(-3px,-2px)" },
              { transform: "translate(3px,2px)" },
              { transform: "translate(0,0)" },
            ],
            { duration: 420 },
          );
      } catch (e) {}
    }, T);
  return T;
}

/* a spinning magic circle; flat=1 lays it on the ground */
function magicCircle(L, x, y, R, dl, dur, col, flat) {
  dl = dl || 0;
  dur = dur || 2000;
  col = col || SPK;
  var g = mfx(L, "g", {}),
    gg = mfx(g, "g", {});
  gg.setAttribute("transform", "translate(" + x + " " + y + ") scale(1 " + (flat ? 0.42 : 1) + ")");
  var r1 = mfx(gg, "g", {}),
    r2 = mfx(gg, "g", {});
  [r1, r2, g].forEach(function (e) {
    e.style.transformBox = "fill-box";
    e.style.transformOrigin = "center";
  });
  mfx(r1, "circle", { cx: 0, cy: 0, r: R, fill: "none", stroke: col, "stroke-width": Math.max(0.8, R * 0.07) });
  mfx(r1, "circle", {
    cx: 0,
    cy: 0,
    r: R * 0.86,
    fill: "none",
    stroke: "#fff",
    "stroke-width": Math.max(0.5, R * 0.03),
    "stroke-dasharray": (R * 0.1).toFixed(2) + " " + (R * 0.07).toFixed(2),
  });
  for (var i = 0; i < 12; i++) {
    var a = (i / 12) * 6.283;
    mfx(r1, "circle", {
      cx: Math.cos(a) * R * 0.93,
      cy: Math.sin(a) * R * 0.93,
      r: Math.max(0.5, R * 0.045),
      fill: i % 3 ? "#fff" : col,
    });
  }
  var d = "";
  for (var k = 0; k < 16; k++) {
    var a2 = (k / 16) * 6.283,
      rr = k % 2 ? R * 0.42 : R * 0.78;
    d += (k ? "L" : "M") + (Math.cos(a2) * rr).toFixed(2) + " " + (Math.sin(a2) * rr).toFixed(2);
  }
  mfx(r2, "path", {
    d: d + "Z",
    fill: "none",
    stroke: col,
    "stroke-width": Math.max(0.6, R * 0.04),
    "stroke-linejoin": "round",
  });
  mfx(r2, "circle", {
    cx: 0,
    cy: 0,
    r: R * 0.4,
    fill: "none",
    stroke: "#fff",
    "stroke-width": Math.max(0.5, R * 0.03),
  });
  mfx(r2, "path", { d: sStarP(0, 0, R * 0.26), fill: col, "fill-opacity": 0.85 });
  var gl = mfx(gg, "circle", { cx: 0, cy: 0, r: R * 1.05, fill: col, "fill-opacity": 0.12 });
  sAn(
    g,
    [
      { transform: "scale(.15)", opacity: 0 },
      { transform: "scale(1.06)", opacity: 1, offset: 0.18 },
      { transform: "scale(1)", opacity: 1, offset: 0.75 },
      { transform: "scale(1.12)", opacity: 0 },
    ],
    { duration: dur, delay: dl, easing: "ease-out" },
  );
  sAn(r1, [{ transform: "rotate(0)" }, { transform: "rotate(150deg)" }], {
    duration: dur,
    delay: dl,
    easing: "linear",
  });
  sAn(r2, [{ transform: "rotate(0)" }, { transform: "rotate(-220deg)" }], {
    duration: dur,
    delay: dl,
    easing: "linear",
  });
  sRm(g, dl + dur + 100);
  return g;
}
/* Shooting Star: a targeting circle locks on, then a single star drops straight down onto that spot */
function shootFx(L, x, y, dl, sc, cc) {
  sc = sc || 1;
  dl = dl || 0;
  magicCircle(L, x, y + 2 * sc, 15 * sc, dl, 1700, cc || SPK, 1);
  for (var i = 0; i < 4; i++) {
    var a = i * 1.5708 + 0.785,
      t = sLine(
        L,
        [x + Math.cos(a) * 26 * sc, y + Math.sin(a) * 14 * sc],
        [x + Math.cos(a) * 34 * sc, y + Math.sin(a) * 19 * sc],
        "#fff",
        1.4 * sc,
      );
    sAn(
      t,
      [
        { transform: "translate(0,0)", opacity: 0 },
        { transform: "translate(0,0)", opacity: 1, offset: 0.2 },
        {
          transform:
            "translate(" + (-Math.cos(a) * 16 * sc).toFixed(1) + "px," + (-Math.sin(a) * 9 * sc).toFixed(1) + "px)",
          opacity: 1,
          offset: 0.75,
        },
        {
          transform:
            "translate(" + (-Math.cos(a) * 16 * sc).toFixed(1) + "px," + (-Math.sin(a) * 9 * sc).toFixed(1) + "px)",
          opacity: 0,
        },
      ],
      { duration: 620, delay: dl, easing: "ease-in" },
    );
    sRm(t, dl + 700);
  }
  var T = dl + 480,
    F = 230,
    g = mfx(L, "g", {});
  sLine(g, [x, y], [x, y - 32 * sc], SPK, 3.6 * sc, 0.5);
  sLine(g, [x, y], [x, y - 22 * sc], "#fff", 1.4 * sc);
  sStar(g, x, y, 5 * sc, "#fff");
  sAn(
    g,
    [
      { transform: "translate(0," + -110 * sc + "px)", opacity: 0 },
      { transform: "translate(0," + -100 * sc + "px)", opacity: 1, offset: 0.1 },
      { transform: "translate(0,0)", opacity: 1, offset: 0.97 },
      { transform: "translate(0,0)", opacity: 0 },
    ],
    { duration: F, delay: T, easing: "ease-in" },
  );
  sRm(g, T + F + 50);
  var I = T + F,
    pl = mfx(L, "rect", {
      x: x - 2.5 * sc,
      y: y - 70 * sc,
      width: 5 * sc,
      height: 70 * sc,
      rx: 2.5 * sc,
      fill: "#fff",
      "fill-opacity": 0.85,
    });
  pl.style.transformOrigin = "50% 100%";
  sAn(
    pl,
    [
      { transform: "scaleY(0)", opacity: 0 },
      { transform: "scaleY(1)", opacity: 1, offset: 0.12 },
      { transform: "scaleY(1) scaleX(.3)", opacity: 0 },
    ],
    { duration: 700, delay: I },
  );
  sRm(pl, I + 750);
  var fl = sStar(L, x, y, 18 * sc, "#fff");
  sAn(
    fl,
    [
      { transform: "scale(0) rotate(0)", opacity: 0 },
      { transform: "scale(1.2) rotate(45deg)", opacity: 1, offset: 0.2 },
      { transform: "scale(.2) rotate(90deg)", opacity: 0 },
    ],
    { duration: 650, delay: I, easing: "ease-out" },
  );
  sRm(fl, I + 700);
  sPulse(L, x, y, 16 * sc, I, SPK, 700, 1.6 * sc);
  sBurst(L, x, y, 6, 10 * sc, I, sc * 0.8);
  return I;
}

/* a 6 on Shooting Star: a second circle opens in the sky, a much larger star drops through both, and a column of light and shockwaves follow */
function shootMax(L, x, y, dl, sc, noShake) {
  sc = sc || 1;
  dl = dl || 0;
  magicCircle(L, x, y - 58 * sc, 17 * sc, dl, 1300, "#ffe9a8", 1);
  var I = shootFx(L, x, y, dl + 150, sc * 1.45, "#ffe9a8");
  var col = mfx(L, "rect", {
    x: x - 9 * sc,
    y: y - 120 * sc,
    width: 18 * sc,
    height: 120 * sc,
    rx: 9 * sc,
    fill: "#fff6d8",
    "fill-opacity": 0.6,
  });
  col.style.transformOrigin = "50% 100%";
  sAn(
    col,
    [
      { transform: "scaleY(0) scaleX(.4)", opacity: 0 },
      { transform: "scaleY(1) scaleX(1)", opacity: 1, offset: 0.12 },
      { transform: "scaleY(1) scaleX(.8)", opacity: 0.8, offset: 0.6 },
      { transform: "scaleY(1) scaleX(.1)", opacity: 0 },
    ],
    { duration: 1300, delay: I },
  );
  sRm(col, I + 1350);
  [0, 1].forEach(function (i) {
    var rg = mfx(L, "ellipse", {
      cx: x,
      cy: y + 2 * sc,
      rx: 20 * sc,
      ry: 8.5 * sc,
      fill: "none",
      stroke: i ? SPK : "#fff4c2",
      "stroke-width": (3 - i) * sc,
    });
    sAn(
      rg,
      [
        { transform: "scale(.2)", opacity: 1 },
        { transform: "scale(" + (3 + i) + ")", opacity: 0 },
      ],
      { duration: 1000 + i * 150, delay: I + i * 120, easing: "ease-out" },
    );
    sRm(rg, I + 1400);
  });
  sBurst(L, x, y, 14, 34 * sc, I, sc * 1.2);
  for (var k = 0; k < 6; k++)
    sTwinkle(
      L,
      x + rnd(-30, 30) * sc,
      y - rnd(10, 90) * sc,
      rnd(2.5, 4) * sc,
      I + 150 + k * 110,
      k % 2 ? "#ffe9a8" : "#fff",
    );
  if (!noShake)
    setTimeout(function () {
      try {
        var m = document.getElementById("map");
        if (m && m.animate && !CUTIN)
          m.animate(
            [
              { transform: "translate(0,0)" },
              { transform: "translate(0,4px)" },
              { transform: "translate(0,-3px)" },
              { transform: "translate(0,2px)" },
              { transform: "translate(0,0)" },
            ],
            { duration: 320 },
          );
      } catch (e) {}
    }, I);
  return I;
}
/* --- what plays on the map when a Stars card resolves --- */
function starSpecial(fx) {
  var cid = fx && fx.cid;
  if (!cid || cid.indexOf("stars-") !== 0 || !G) return;
  var L = pfxTop() || polLayer();
  if (!L) return;
  var q = fx.q || {},
    x = fx.x || {},
    me = sHome(fx.k);
  if (cid === "stars-shooting-star") {
    var p = sP(q.s_hit);
    if (p) {
      var gc = grpCenter(+q.s_hit) || p;
      if (x.h === 4) shootMax(L, gc[0], gc[1], 0, 1.15);
      else shootFx(L, gc[0], gc[1], 0, 1.15);
    }
  }
  if (cid === "stars-meteor-shower") {
    var p2 = sP(q.s_hit),
      mx = x.h === 4;
    if (p2) {
      magicCircle(L, p2[0], p2[1] + 4, mx ? 30 : 22, 0, mx ? 2400 : 1800, mx ? "#ffb86b" : SPK, 1);
      if (mx) meteorMax(L, p2[0], p2[1]);
      else starStreak(L, p2[0], p2[1], 0, 1.25);
    }
    (x.spl || []).forEach(function (n, i) {
      var s = sP(n);
      if (s) starStreak(L, s[0], s[1], (mx ? 900 : 350) + i * 140, mx ? 0.85 : 0.6);
    });
  }
  if (cid === "stars-moonlit-path") {
    var a = sP(q.s_grp),
      b = sP(q.s_to);
    if (a) portalFx(L, a[0], a[1] + 8, 0, 1.2, 2000);
    if (b) portalFx(L, b[0], b[1] + 8, 150, 1.2, 2600);
    if (a) {
      var to = +q.s_to,
        seen = {},
        gh = [];
      G.units.forEach(function (u) {
        if (u.dead || u.at !== to || u.owner !== fx.k || !u.mv || !u.mv.mp || u.on || seen[u.def]) return;
        seen[u.def] = 1;
        gh.push(u);
      });
      gh.slice(0, 4).forEach(function (u, i) {
        var d = def(u.def),
          x0 = a[0] + (i - (Math.min(4, gh.length) - 1) / 2) * 13,
          y0 = a[1] + 2,
          g = mfx(L, "g", {});
        mfx(g, "circle", {
          cx: x0,
          cy: y0,
          r: 6.5,
          fill: "#17130b",
          stroke: F[fx.k] ? F[fx.k].c : "#888",
          "stroke-width": 1.4,
        });
        mfx(g, "text", { x: x0, y: y0 + 2.6, "text-anchor": "middle", style: "font-size:7px" }, (d && d.icon) || "⚔️");
        var dx = a[0] - x0,
          dy = a[1] + 8 - y0;
        sAn(
          g,
          [
            { transform: "translate(0,0) scale(1)", opacity: 1 },
            { transform: "translate(" + (dx * 0.4).toFixed(1) + "px,-14px) scale(1)", opacity: 1, offset: 0.45 },
            { transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(.15)", opacity: 0 },
          ],
          { duration: 620, delay: 250 + i * 110, easing: "ease-in" },
        );
        sRm(g, 1100 + i * 110);
      });
      sBurst(L, a[0], a[1] + 8, 8, 14, 700, 1);
    }
    if (b) sBurst(L, b[0], b[1] + 8, 10, 16, 950, 1);
  }
  if (cid === "stars-silence") {
    var cp = sHome(+q.pl);
    if (cp)
      ctrFx(
        cp[0],
        cp[1] - 24,
        function (L2) {
          eclipseFx(L2, cp[0], cp[1] - 24, 0, 1.5);
        },
        3400,
        60,
      );
  }
  if (cid === "stars-aurora-veil" && me)
    ctrFx(
      me[0],
      me[1] - 22,
      function (L2) {
        auroraFx(L2, me[0], me[1] - 16, 0, 1.3);
      },
      3300,
      60,
    );
  if (cid === "stars-supernova")
    (fx.at || []).slice(0, 6).forEach(function (n, i) {
      var c = cells[n] && !fogged(n) ? grpCenter(n, fx.k) : null;
      if (c) novaFx(L, c[0], c[1], i * 150, 1.35);
    });
  if (cid === "stars-stargazing" && me)
    ctrFx(
      me[0],
      me[1] - 20,
      function (L2) {
        var ds = (LIB.decks || [])
          .filter(function (d) {
            return !d.kind;
          })
          .map(function (d) {
            return d.color || "#c9a227";
          });
        cardsFall(L2, me[0], me[1] - 14, shuffleArr(ds).slice(0, 3), 0, 1.4);
        for (var i = 0; i < 8; i++) sTwinkle(L2, me[0] + rnd(-40, 40), me[1] - rnd(20, 60), rnd(1.6, 3), rnd(0, 1600));
      },
      3200,
      60,
    );
  if (cid === "stars-constellation") {
    var pts = [q.s_c1, q.s_c2, q.s_c3]
      .filter(function (v) {
        return v !== undefined && v !== "";
      })
      .map(sP)
      .filter(Boolean);
    if (pts.length > 1) conFx(L, pts, 0, 1.4);
  }
  if (cid === "stars-starlight") {
    if (me) starlightFx(L, me[0], me[1], 0, 1.2);
    if (csSeat() === fx.k) {
      var seen = {};
      G.units.forEach(function (u) {
        if (!u.dead && u.owner !== fx.k && autoHid(u) && shownTo(u, fx.k) && !seen[u.at]) {
          seen[u.at] = 1;
          var s = sP(u.at);
          if (s) {
            sTwinkle(L, s[0], s[1] - 8, 5, 600);
            sPulse(L, s[0], s[1], 18, 600, SPK2, 1200);
          }
        }
      });
      (G.traps || []).forEach(function (t) {
        if (t.hid && t.o !== fx.k && shownTo(t, fx.k)) {
          var s = sP(t.at);
          if (s) sTwinkle(L, s[0] - 14, s[1], 4, 800);
        }
      });
    }
  }
  if (cid === "stars-wishing-star" && me)
    ctrFx(
      me[0],
      me[1] - 24,
      function (L2) {
        magicCircle(L2, me[0], me[1] - 20, 24, 0, 2600, SPK2);
        starStreak(L2, me[0], me[1] - 20, 0, 0.8);
        setTimeout(function () {
          var c = cardG(L2, me[0], me[1] - 20, STARC);
          c.style.transformBox = "fill-box";
          c.style.transformOrigin = "center";
          sAn(
            c,
            [
              { transform: "scale(.2)", opacity: 0 },
              { transform: "scale(1.9) rotate(360deg)", opacity: 1, offset: 0.4 },
              { transform: "scale(1.7) rotate(360deg)", opacity: 1, offset: 0.8 },
              { transform: "translateY(30px) scale(1) rotate(360deg)", opacity: 0 },
            ],
            { duration: 1900, easing: "ease-out" },
          );
        }, 500);
      },
      3000,
      60,
    );
  if (cid === "stars-black-hole") {
    var bh = sP(q.s_bh);
    if (bh) blackHoleFx(L, bh[0], bh[1], 0, 1.1);
  }
  if (cid === "stars-wormhole") {
    var w1 = sP(q.s_w1),
      w2 = sP(q.s_w2);
    if (w1) portalFx(L, w1[0], w1[1] + 6, 0, 1.1, 2800);
    if (w2) portalFx(L, w2[0], w2[1] + 6, 250, 1.1, 2800);
    if (w1 && w2) moonPath(L, w1, w2, 300, SVIO);
  }
  if (cid === "stars-starfall")
    (fx.at || []).slice(0, 10).forEach(function (n, i) {
      var s = sP(n);
      if (s) {
        magicCircle(L, s[0], s[1] + 4, 11, i * 160, 1500, SPK2, 1);
        starStreak(L, s[0], s[1], i * 160 + 300, 0.6);
      }
    });
  if (cid === "stars-starlance") {
    var la = sP(q.s_wz),
      lb = sP(q.s_lt);
    if (la && lb) {
      var ga = grpCenter(+q.s_wz, fx.k) || la;
      lanceFx(L, [ga[0], ga[1] - 4], lb, 0, 1);
    }
  }
  if (cid === "stars-counterspell") {
    var vc = q.vic && cardById(q.vic),
      vd = vc && deckById(vc.deck);
    ctrFx(
      0,
      0,
      function (L2) {
        counterFx(L2, 0, 0, 0, 1.5, vd && vd.color);
        var mp = sHome(fx.k);
        setTimeout(function () {
          var cc = cardG(L2, 0, 0, STARC);
          flyArc(cc, [0, 0], [30, 40], 900, 0, 30, 360);
        }, 1300);
      },
      2800,
      60,
    );
  }
  if (cid === "stars-stardust" && me)
    ctrFx(
      me[0],
      me[1] - 20,
      function (L2) {
        magicCircle(L2, me[0], me[1] - 20, 30, 0, 2800, "#ffe9a8");
        for (var i = 0; i < 16; i++) {
          var a = rnd(0, 6.283),
            d = rnd(22, 44);
          var s = sStar(
            L2,
            me[0] + Math.cos(a) * d,
            me[1] - 20 + Math.sin(a) * d * 0.6,
            rnd(1.5, 3),
            i % 2 ? SPK2 : "#fff",
          );
          sAn(
            s,
            [
              { transform: "scale(0)", opacity: 0 },
              { transform: "scale(1)", opacity: 1, offset: 0.3 },
              {
                transform:
                  "translate(" +
                  (-Math.cos(a) * d).toFixed(1) +
                  "px," +
                  (-Math.sin(a) * d * 0.6).toFixed(1) +
                  "px) scale(.3)",
                opacity: 0,
              },
            ],
            { duration: 1200, delay: rnd(0, 500), easing: "ease-in" },
          );
        }
        setTimeout(function () {
          coinFlight(L2, [me[0], me[1] - 22], [me[0], me[1] + 6], Math.min(6, (x.n || 2) + 1), 0);
        }, 1100);
      },
      3200,
      60,
    );
  if (cid === "stars-celestial-alignment" && me)
    ctrFx(
      me[0],
      me[1] - 20,
      function (L2) {
        alignFx(L2, me[0], me[1] - 20, 0, 1.3);
      },
      3500,
      60,
    );
}

/* --- lasting markers: constellation lines, wormhole portals, eclipse and aurora badges --- */
function starPers(L, W, f) {
  sConOf().forEach(function (e) {
    if (
      e.ids.some(function (n) {
        return !cells[n] || fogged(n);
      })
    )
      return;
    W("scon|" + e.k + "|" + e.ids.join("-"), function () {
      var g = mfx(L, "g", { class: "pstar" }),
        pts = e.ids.map(function (n) {
          return cells[n].p;
        });
      for (var i = 0; i < pts.length; i++)
        for (var j = i + 1; j < pts.length; j++)
          mfx(g, "line", {
            x1: pts[i][0],
            y1: pts[i][1] - 6,
            x2: pts[j][0],
            y2: pts[j][1] - 6,
            stroke: SPK2,
            "stroke-width": 1.1,
            "stroke-dasharray": "1.5 3.5",
            "stroke-linecap": "round",
            "stroke-opacity": 0.8,
          });
      pts.forEach(function (p, i) {
        var s = sStar(g, p[0], p[1] - 6, 3.6, "#fff");
        s.setAttribute("class", "tw");
        s.style.animationDelay = i * 0.45 + "s";
      });
      return g;
    });
  });
  sWorms().forEach(function (e) {
    [e.a, e.b].forEach(function (n, i) {
      if (!cells[n] || fogged(n) || mtOn()) return;
      W("swh|" + e.k + "|" + e.a + "|" + e.b + "|" + i, function () {
        var p = cells[n].p,
          g = mfx(L, "g", { class: "pstar" });
        mfx(g, "ellipse", {
          cx: p[0],
          cy: p[1] + 10,
          rx: 8.5,
          ry: 3.2,
          fill: "#1a0a2a",
          "fill-opacity": 0.85,
          stroke: SVIO,
          "stroke-width": 1.2,
        });
        var r = mfx(g, "ellipse", {
          cx: p[0],
          cy: p[1] + 10,
          rx: 6,
          ry: 2.2,
          fill: "none",
          stroke: SPK,
          "stroke-width": 0.9,
          "stroke-dasharray": "2 1.5",
        });
        r.setAttribute("class", "pworm");
        return g;
      });
    });
  });
  seatKs().forEach(function (q) {
    if (f.sil && f.sil[q] === G.turn) {
      var n = homeIdx(q);
      if (n >= 0 && !fogged(n))
        W("ssil|" + q, function () {
          var p = cells[n].p;
          return eclipseBadge(L, p[0] - 16, p[1] - 22);
        });
    }
    if (f.veil && f.veil[q] === G.turn) {
      var n2 = homeIdx(q);
      if (n2 >= 0 && !fogged(n2))
        W("sveil|" + q, function () {
          var p = cells[n2].p;
          return emojiBadge(L, p[0] + 16, p[1] - 22, "🌌");
        });
    }
  });
  (G.battles || []).forEach(function (b) {
    if (b.done || !b.pow || !cells[b.at] || fogged(b.at)) return;
    var os = {};
    Object.keys(b.pow).forEach(function (id) {
      var u = unitById(+id);
      if (u && !u.dead) os[u.owner] = 1;
    });
    Object.keys(os).forEach(function (o) {
      W("snova|" + b.at + "|" + o, function () {
        var c = grpCenter(b.at, +o);
        return c ? emojiBadge(L, c[0] + 16, c[1] - 20, "🌟") : null;
      });
    });
  });
}

/* --- deck draw ("Shooting star") and discard ("Stardust") animations --- */
var STARKF = [
  { opacity: 0, transform: "scale(.15)", filter: "brightness(3)" },
  { opacity: 0, transform: "scale(.15)", filter: "brightness(3)", offset: 0.45 },
  {
    opacity: 1,
    transform: "scale(1.1)",
    filter: "brightness(1.8) drop-shadow(0 0 14px #ff8fd0)",
    offset: 0.56,
    easing: "ease-out",
  },
  { opacity: 1, transform: "none", filter: "none" },
];
/* a real star falls from the upper left, lands on the card's spot at 45%, and the card bursts out of the impact */
function starDrawFx(L, W, H, dur) {
  var cx = W / 2,
    cy = H / 2,
    LT = 0.45,
    dx = -W * 1.05,
    dy = -W * 0.82,
    sl = Math.max(90, W * 0.9),
    sz = Math.max(26, W * 0.26);
  var st = dfxEl(L, "dstreak", "left:" + (cx - sl) + "px;top:" + (cy - 2) + "px;width:" + sl + "px");
  st.animate(
    [
      { transform: "translate(" + dx + "px," + dy + "px) rotate(38deg) scaleX(.4)", opacity: 0, easing: "linear" },
      {
        transform:
          "translate(" +
          ((dx * 2) / 3).toFixed(0) +
          "px," +
          ((dy * 2) / 3).toFixed(0) +
          "px) rotate(38deg) scaleX(.75)",
        opacity: 1,
        offset: 0.15,
        easing: "linear",
      },
      { transform: "translate(0,0) rotate(38deg) scaleX(1)", opacity: 1, offset: LT },
      { transform: "translate(0,0) rotate(38deg) scaleX(.05)", opacity: 0, offset: LT + 0.06 },
      { opacity: 0 },
    ],
    { duration: dur, easing: "linear", fill: "both" },
  );
  var hd = dfxEl(L, "dstar", "left:" + cx + "px;top:" + cy + "px;font-size:" + sz.toFixed(0) + "px", "✦");
  hd.animate(
    [
      {
        transform: "translate(calc(-50% + " + dx + "px),calc(-50% + " + dy + "px)) rotate(0) scale(.5)",
        opacity: 0,
        easing: "linear",
      },
      {
        transform:
          "translate(calc(-50% + " +
          ((dx * 2) / 3).toFixed(0) +
          "px),calc(-50% + " +
          ((dy * 2) / 3).toFixed(0) +
          "px)) rotate(120deg) scale(.75)",
        opacity: 1,
        offset: 0.15,
        easing: "linear",
      },
      { transform: "translate(-50%,-50%) rotate(360deg) scale(1)", opacity: 1, offset: LT, easing: "ease-out" },
      { transform: "translate(-50%,-50%) rotate(420deg) scale(2.4)", opacity: 0, offset: LT + 0.1 },
      { opacity: 0 },
    ],
    { duration: dur, easing: "linear", fill: "both" },
  );
  var fl = dfxEl(L, "dsflash", "left:" + cx + "px;top:" + cy + "px;width:" + W * 1.3 + "px;height:" + W * 1.3 + "px");
  fl.animate(
    [
      { transform: "translate(-50%,-50%) scale(0)", opacity: 0 },
      { transform: "translate(-50%,-50%) scale(0)", opacity: 0, offset: LT - 0.01 },
      { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: LT + 0.07, easing: "ease-out" },
      { transform: "translate(-50%,-50%) scale(1.5)", opacity: 0, offset: LT + 0.25 },
      { opacity: 0 },
    ],
    { duration: dur, easing: "linear", fill: "both" },
  );
  for (var i = 0; i < 14; i++) {
    var a = (i / 14) * 6.283 + rnd(-0.2, 0.2),
      d = rnd(W * 0.4, W * 0.75),
      s = dfxEl(
        L,
        "dstw",
        "left:" +
          cx +
          "px;top:" +
          cy +
          "px;font-size:" +
          rnd(10, 17).toFixed(0) +
          "px;color:" +
          (i % 2 ? "#ff8fd0" : "#fff"),
        "✦",
      );
    s.animate(
      [
        { transform: "translate(-50%,-50%) scale(0)", opacity: 0 },
        { transform: "translate(-50%,-50%) scale(0)", opacity: 0, offset: LT, easing: "ease-out" },
        {
          transform:
            "translate(calc(-50% + " +
            (Math.cos(a) * d * 0.7).toFixed(0) +
            "px),calc(-50% + " +
            (Math.sin(a) * d * 0.7).toFixed(0) +
            "px)) scale(1.2)",
          opacity: 1,
          offset: LT + 0.18,
          easing: "ease-in",
        },
        {
          transform:
            "translate(calc(-50% + " +
            (Math.cos(a) * d).toFixed(0) +
            "px),calc(-50% + " +
            (Math.sin(a) * d + 10).toFixed(0) +
            "px)) scale(.3)",
          opacity: 0,
        },
      ],
      { duration: dur, easing: "linear", fill: "both" },
    );
  }
  for (var k = 0; k < 6; k++) {
    var e = dfxEl(
      L,
      "dstw",
      "left:" +
        rnd(0, W).toFixed(0) +
        "px;top:" +
        rnd(0, H).toFixed(0) +
        "px;font-size:" +
        rnd(8, 13).toFixed(0) +
        "px;color:#ffd6ec",
      "✦",
    );
    e.animate(
      [
        { opacity: 0, transform: "translate(-50%,-50%) scale(0)" },
        { opacity: 0, offset: 0.62 },
        { opacity: 1, transform: "translate(-50%,-50%) scale(1.2) rotate(45deg)", offset: 0.78 },
        { opacity: 0, transform: "translate(-50%,-50%) scale(.2) rotate(90deg)" },
      ],
      { duration: dur + 500, delay: rnd(0, 250), fill: "both" },
    );
  }
}
function starDisc(c, L, W, H, A, E) {
  var T = 1800;
  A(
    c,
    [
      { filter: "none", opacity: 1, transform: "none" },
      { filter: "brightness(1.5) drop-shadow(0 0 10px #ff8fd0)", opacity: 1, transform: "none", offset: 0.25 },
      { filter: "brightness(1.9) blur(1px)", opacity: 0.55, transform: "translateY(-4px)", offset: 0.55 },
      { filter: "brightness(2.2) blur(5px)", opacity: 0, transform: "translateY(-10px) scale(1.03)", offset: 0.78 },
      { opacity: 0 },
    ],
    { duration: T, easing: "ease-in" },
  );
  for (var i = 0; i < 44; i++) {
    var x = rnd(4, W - 4),
      y = rnd(4, H - 4),
      sz = rnd(1.6, 3.6),
      d = E(
        "dsdust",
        "left:" +
          x.toFixed(0) +
          "px;top:" +
          y.toFixed(0) +
          "px;width:" +
          sz.toFixed(1) +
          "px;height:" +
          sz.toFixed(1) +
          "px;background:" +
          (i % 3 ? "#ffd6ec" : "#fff"),
      );
    A(
      d,
      [
        { opacity: 0, transform: "translate(0,0)" },
        { opacity: 0, offset: 0.25 },
        { opacity: 1, transform: "translate(0,0)", offset: 0.32 },
        {
          opacity: 0.9,
          transform: "translate(" + rnd(-10, 30).toFixed(0) + "px," + (-rnd(30, 90)).toFixed(0) + "px)",
          offset: 0.7,
        },
        { opacity: 0, transform: "translate(" + rnd(0, 50).toFixed(0) + "px," + (-rnd(70, 140)).toFixed(0) + "px)" },
      ],
      { duration: T, delay: rnd(0, 450), easing: "ease-out" },
    );
  }
  for (var k = 0; k < 9; k++) {
    var s = E(
      "dstw",
      "left:" +
        rnd(0, W).toFixed(0) +
        "px;top:" +
        rnd(0, H).toFixed(0) +
        "px;font-size:" +
        rnd(9, 15).toFixed(0) +
        "px;color:" +
        (k % 2 ? "#ff8fd0" : "#fff"),
      "✦",
    );
    A(
      s,
      [
        { opacity: 0, transform: "translate(-50%,-50%) scale(0)" },
        { opacity: 0, offset: 0.4 },
        { opacity: 1, transform: "translate(-50%,-50%) scale(1.3) rotate(45deg)", offset: 0.6 },
        { opacity: 0, transform: "translate(-50%,-90%) scale(.2) rotate(90deg)" },
      ],
      { duration: T, delay: rnd(0, 300), easing: "ease-out" },
    );
  }
  return T + 300;
}
function starMapBurst(g, x, y, anim) {
  for (var i = 0; i < 10; i++) {
    var a = rnd(0, 6.28),
      d = rnd(12, 34),
      s = mfx(g, "path", { d: sStarP(x, y, rnd(2, 3.6)), fill: i % 2 ? SPK : "#fff" });
    anim(
      s,
      [
        { transform: "translate(0,0) scale(.2)", opacity: 0 },
        {
          transform:
            "translate(" +
            (Math.cos(a) * d * 0.6).toFixed(1) +
            "px," +
            (Math.sin(a) * d * 0.6).toFixed(1) +
            "px) scale(1)",
          opacity: 1,
          offset: 0.3,
        },
        {
          transform:
            "translate(" + (Math.cos(a) * d).toFixed(1) + "px," + (Math.sin(a) * d).toFixed(1) + "px) scale(.3)",
          opacity: 0,
        },
      ],
      { duration: 1300, easing: "ease-out" },
    );
  }
}

/* --- codex previews --- */
(function () {
  var B = PV_BLUE,
    R = PV_RED,
    GR = "#4a4a52",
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
  function pop(t, dl, out) {
    t.style.transformBox = "fill-box";
    t.style.transformOrigin = "center";
    t.animate(
      out
        ? [
            { opacity: 1, transform: "none" },
            { opacity: 0, transform: "scale(.2)" },
          ]
        : [
            { opacity: 0, transform: "scale(.2)" },
            { opacity: 1, transform: "scale(1.15)", offset: 0.7 },
            { opacity: 1, transform: "none" },
          ],
      { duration: 450, delay: dl, fill: "both" },
    );
  }
  function shk(t, dl) {
    if (t && t.animate)
      t.animate(
        [
          { transform: "translateX(0)" },
          { transform: "translateX(-2px)" },
          { transform: "translateX(2px)" },
          { transform: "translateX(-1px)" },
          { transform: "translateX(0)" },
        ],
        { duration: 420, delay: dl },
      );
  }
  PREVS["stars-shooting-star"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    toks: { C: [["👹", "2×"]] },
    run: function (S) {
      S.mx = !S.mx;
      var I = S.mx ? shootMax(pvG(S), C[0], C[1] + 8, 200, 0.9, 1) : shootFx(pvG(S), C[0], C[1] + 8, 200, 1);
      shk(S.tok.C[0], I);
      return S.mx ? 3200 : 2800;
    },
    cap2: "A magic circle locks onto one target and a single star drops onto it. Roll a 4 and a far bigger star falls through a second circle.",
  };
  PREVS["stars-meteor-shower"] = {
    cells: { A: B, B: R, C: R },
    cap: "A",
    toks: { B: [["👹", "2×"]], C: [["🐺", ""]] },
    run: function (S) {
      var g = pvG(S);
      S.mx = !S.mx;
      magicCircle(g, Bc[0], Bc[1] + 10, S.mx ? 30 : 22, 0, S.mx ? 2400 : 1800, S.mx ? "#ffb86b" : SPK, 1);
      if (S.mx) {
        var T = meteorMax(g, Bc[0], Bc[1] + 6, 1);
        starStreak(g, C[0], C[1] + 6, T + 350, 0.85);
        shk(S.tok.B[0], T);
        shk(S.tok.C[0], T + 870);
        return 3600;
      }
      starStreak(g, Bc[0], Bc[1] + 6, 200, 1.2);
      starStreak(g, C[0], C[1] + 6, 650, 0.6);
      shk(S.tok.B[0], 720);
      shk(S.tok.C[0], 1170);
      return 3000;
    },
    cap2: "A great meteor strikes and smaller ones splash the next spaces. Roll a 4 and it lands with a far bigger blast.",
  };
  PREVS["stars-moonlit-path"] = {
    cells: ALL,
    cap: "A",
    toks: { A: [["🐴", "3×"]] },
    run: function (S) {
      var g = pvG(S),
        t = S.tok.A[0];
      portalFx(g, A[0], A[1] + 16, 0, 1, 2200);
      portalFx(g, C[0], C[1] + 16, 150, 1, 2600);
      t.style.transformBox = "fill-box";
      t.style.transformOrigin = "50% 100%";
      t.animate(
        [
          { transform: "translate(0,0) scale(1)", opacity: 1 },
          { transform: "translate(0,-12px) scale(1)", opacity: 1, offset: 0.45 },
          { transform: "translate(0,8px) scale(.15)", opacity: 0 },
        ],
        { duration: 620, delay: 450, easing: "ease-in", fill: "both" },
      );
      var n = tk(S, [C[0], C[1] + 8], "\ud83d\udc34", "3\u00d7", B, 1);
      n.style.transformBox = "fill-box";
      n.style.transformOrigin = "50% 100%";
      n.animate(
        [
          { transform: "translate(0,8px) scale(.15)", opacity: 0 },
          { transform: "translate(0,-12px) scale(1.1)", opacity: 1, offset: 0.55 },
          { transform: "translate(0,0) scale(1)", opacity: 1 },
        ],
        { duration: 650, delay: 1250, easing: "ease-out", fill: "both" },
      );
      sBurst(g, A[0], A[1] + 16, 6, 12, 1000, 1);
      sBurst(g, C[0], C[1] + 16, 8, 14, 1300, 1);
      return 3200;
    },
    cap2: "Portals open on both spaces: your group hops into one and jumps out of the other.",
  };
  PREVS["stars-silence"] = {
    cells: { A: B, B: GR, C: R },
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      eclipseFx(pvG(S), C[0], C[1] - 22, 200, 1.1);
      return 3400;
    },
    cap2: "An eclipse darkens a rival’s capital: they can’t play Event cards this turn.",
  };
  PREVS["stars-aurora-veil"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    toks: {},
    run: function (S) {
      auroraFx(pvG(S), A[0], A[1] - 14, 200, 1);
      return 3300;
    },
    cap2: "Ribbons of aurora shroud your kingdom from enemy Event cards.",
  };
  PREVS["stars-supernova"] = {
    cells: { A: B, B: R, C: B },
    cap: "A",
    toks: {},
    run: function (S) {
      var w = tk(S, [Bc[0] - 9, Bc[1] + 8], "🧙", "2×", B);
      tk(S, [Bc[0] + 9, Bc[1] + 8], "👹", "2×", R);
      novaFx(pvG(S), Bc[0] - 9, Bc[1] + 4, 300, 1);
      return 2600;
    },
    cap2: "Your wizards flare like dying stars: Powerful attack this combat turn.",
  };
  PREVS["stars-stargazing"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      cardsFall(g, Bc[0], Bc[1] - 6, ["#c0392b", "#2e86c1", "#27ae60"], 200, 1);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        var c = cardG(g, Bc[0], Bc[1] - 6, "#2e86c1");
        flyArc(c, [Bc[0], Bc[1] - 6], [A[0], A[1]], 1100, 0, 24, 360);
      }, 1900);
      return 3400;
    },
    cap2: "Three Event cards drift down from the heavens; one joins your deck for good.",
  };
  PREVS["stars-constellation"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      conFx(pvG(S), [A, Bc, C], 200, 1);
      return 3600;
    },
    cap2: "Stars light up over your spaces and lines join them into a constellation.",
  };
  PREVS["stars-starlight"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      starlightFx(g, A[0], A[1], 200, 1.3);
      var h = tk(S, [C[0], C[1] + 8], "🐺", "2×", R);
      h.style.opacity = 0.08;
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        h.animate([{ opacity: 0.08 }, { opacity: 1 }], { duration: 500, fill: "forwards" });
        sTwinkle(g, C[0], C[1] - 4, 5, 0);
        sPulse(g, C[0], C[1] + 6, 18, 0, SPK2, 1100);
      }, 1000);
      return 3000;
    },
    cap2: "Starlight sweeps out from your lands and reveals what was hiding.",
  };
  PREVS["stars-wishing-star"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      starStreak(g, Bc[0], Bc[1] - 4, 200, 0.7);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        var c = cardG(g, Bc[0], Bc[1] - 4, STARC);
        flyArc(c, [Bc[0], Bc[1] - 4], A, 1300, 0, 30, 360);
      }, 800);
      return 3000;
    },
    cap2: "A wishing star falls, and a lost Event card comes back to your hand.",
  };
  PREVS["stars-black-hole"] = {
    cells: { A: B, B: GR, C: R },
    cap: "A",
    toks: { A: [["🐴", "2×"]], C: [["👹", "2×"]] },
    run: function (S) {
      blackHoleFx(pvG(S), Bc[0], Bc[1] + 4, 200, 1.2);
      pvMove(S, S.tok.A[0], [A[0], A[1] + 8], [Bc[0] - 9, Bc[1] + 8], 1100, 900);
      pvMove(S, S.tok.C[0], [C[0], C[1] + 8], [Bc[0] + 9, Bc[1] + 8], 1100, 1000);
      return 3400;
    },
    cap2: "A black hole opens and drags every nearby army into it.",
  };
  PREVS["stars-wormhole"] = {
    cells: ALL,
    cap: "A",
    toks: { A: [["🐴", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      portalFx(g, A[0], A[1] + 14, 100, 1, 3400);
      portalFx(g, C[0], C[1] + 14, 300, 1, 3400);
      pop(S.tok.A[0], 1300, 1);
      pop(tk(S, [C[0], C[1] + 8], "🐴", "2×", B, 1), 1650);
      return 3800;
    },
    cap2: "Portals open on two of your spaces, and your units step straight through.",
  };
  PREVS["stars-starfall"] = {
    cells: ALL,
    cap: "B",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      [A, C].forEach(function (p, i) {
        magicCircle(g, p[0], p[1] + 12, 11, 200 + i * 300, 1500, SPK2, 1);
        starStreak(g, p[0], p[1] + 6, 500 + i * 300, 0.6);
        pop(tk(S, [p[0], p[1] + 8], "🧙", "", B, 1), 1020 + i * 300);
      });
      return 2800;
    },
    cap2: "Stars fall around the space, and wizards rise where they land.",
  };
  PREVS["stars-starlance"] = {
    cells: { A: B, B: R, C: B },
    cap: "A",
    toks: { A: [["🧙", "2×"]], B: [["👹", "2×"]] },
    run: function (S) {
      lanceFx(pvG(S), [A[0], A[1] + 4], [Bc[0], Bc[1] + 6], 300, 1);
      shk(S.tok.B[0], 600);
      return 2400;
    },
    cap2: "Your wizards hurl a lance of starlight at the next space.",
  };
  PREVS["stars-counterspell"] = {
    cells: { A: B, B: GR, C: R },
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      counterFx(g, Bc[0], Bc[1] - 4, 100, 1, "#c0392b");
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        var c = cardG(g, Bc[0], Bc[1] - 4, "#c0392b");
        flyArc(c, [Bc[0], Bc[1] - 4], A, 1000, 0, 26, 360);
        var c2 = cardG(g, Bc[0], Bc[1] - 4, "#c0392b");
        flyArc(c2, [Bc[0], Bc[1] - 4], C, 1000, 100, 26, -360);
      }, 1400);
      return 3200;
    },
    cap2: "A star sigil shatters a rival’s Event card: you keep a copy and theirs goes back to their hand.",
  };
  PREVS["stars-stardust"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      for (var i = 0; i < 12; i++)
        sTwinkle(g, A[0] + rnd(-26, 26), A[1] - rnd(10, 40), rnd(1.5, 2.8), rnd(0, 900), i % 2 ? SPK2 : "#fff");
      setTimeout(function () {
        if (S.svg.isConnected) coinFlight(g, [A[0], A[1] - 36], [A[0], A[1]], 4, 0);
      }, 900);
      return 2800;
    },
    cap2: "Your hand glitters into stardust, and the dust turns into gold.",
  };
  PREVS["stars-celestial-alignment"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      alignFx(pvG(S), Bc[0], Bc[1] - 4, 100, 1);
      return 3500;
    },
    cap2: "The planets line up, and your hand grows by one Event card for good.",
  };
})();
