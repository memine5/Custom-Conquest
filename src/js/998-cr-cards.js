/* ===== Corruption, step 3: the players' cards against the god =====
   The god's side is the enemy and "another player" of every card. These helpers are used by the card code of all decks:
   neut(u) = a neutral creature no card can pick (110), offT(u, k) = not a target for player k, foeSide(q, k, n) = q is
   an enemy side of k (at space n), crMate(u, k) = a teammate's unit, crStrong(u) = the god, a Heart or a Wyrm (damage only).
   Also here: the cards that are left out (CROUT), one card takes at most half of a Heart (crHalf), what Withers cost the god (G.cr.wth),
   Silence once a turn, Truce, what the god's side can move and see (crCan, crPace, crUnseen), and Omens against protecting cards. */
var CRTAKE = 10,
  CRNOSEAT = "The god has no hand, Treasure, shop or region bonuses.",
  CROWN = "It only hurts or confuses your own team.",
  CRGUESS = "A guessing game against a teammate would be free gold.",
  CRNOUSE = "There is almost nothing to use it on.",
  CRALONE = "It needs a teammate.",
  CROUT = {
    "greed-inflation": CRNOSEAT,
    "greed-treasure-broker": CRNOSEAT,
    "greed-market-crash": CROWN,
    "stone-boiling-oil": CRNOUSE,
    "smoke-backstab": "It needs an enemy capital, and the god has none.",
    "nature-locust-swarm": CRNOSEAT,
    "pact-whispering-glass": CRNOSEAT,
    "fate-scry": CRNOSEAT,
    "undead-famine": CROWN,
    "illusion-glamor": CRNOUSE,
    "illusion-parlour-game": CRGUESS,
    "illusion-smoke-and-mirrors": CROWN,
    "illusion-pick-a-card": CRNOSEAT,
    "illusion-mind-reader": CRGUESS,
  },
  CRPAIR = { "greed-black-market": 1, "greed-land-swap": 1 },
  CRBUILD = 0, /* players of the Corruption game that is being set up */
  CRTOK = "",
  CRTN = 0;
/* why a card is not in this mode ("" = it is); solo = one player */
function crWhyOut(id, solo) {
  return CROUT[id] || (solo && CRPAIR[id] ? CRALONE : "");
}
function crLeft(id) {
  var n = crOn() ? G.cr.n : CRBUILD;
  return !!n && !!crWhyOut(id, n === 1);
}
function crMate(u, k) {
  return crOn() && u.owner !== k && isSeat(u.owner) && allied(u.owner, k);
}
function offT(u, k) {
  return neut(u) || crMate(u, k);
}
function crStrong(u) {
  return !!u && (u.def === "cr-god" || u.def === "cr-heart" || u.def === "cr-wyrm");
}
/* a single unit is picked: status and transforming cards leave the strongest alone, dice of a Wyrm may be rewritten */
function crSetOK(u, id) {
  return id === "fate-rewrite" ? u.def !== "cr-god" && u.def !== "cr-heart" : !crStrong(u);
}
function foeSide(q, k, n) {
  if (q !== CRS) return isSeat(q) && foe(k, q);
  return (
    crOn() &&
    G.units.some(function (u) {
      return u.owner === CRS && !u.dead && !u.cd && (!cells[n] || u.at === n);
    })
  );
}
/* ---- finding Lurkers: also those that took a place in a group. area = {space: 1}, null = everywhere ---- */
function crExpose(area) {
  if (!crOn()) return 0;
  var c = 0,
    at = {};
  G.cr.xp = { t: G.turn, m: area ? Object.assign({}, G.cr.xp && G.cr.xp.t === G.turn ? G.cr.xp.m : {}, area) : null };
  G.units.forEach(function (u) {
    if (u.dead || (area && !area[u.at])) return;
    if (u.def === "cr-lurker" && u.owner === CRS) {
      if (autoHid(u)) c++;
      u.lxp = G.turn;
    } else if (u.snt && crTeam(u)) {
      at[u.at] = 1;
      c++;
    }
  });
  if (Object.keys(at).length) crUnmask(at);
  return c;
}
function crExposed(n) {
  var x = G.cr.xp;
  return !!x && x.t === G.turn && (!x.m || !!x.m[n]);
}
/* ---- Wither: the god gains less mana ---- */
function crWither() {
  return (G.cr.wth = Math.min(3, (G.cr.wth || 0) + 1));
}
/* ---- one card or spell takes at most half of a Heart: a = the arguments of dealHit ---- */
function crHalf(a) {
  var x = a[0],
    t = a[1];
  if (!x || !x.u || !(x.u.id < 0) || !isSeat(x.o)) return true;
  var h = G.cr.hearts.filter(function (q) {
    return q.uid === t.id;
  })[0];
  if (!h) return true;
  var key = CRTOK || G.turn + "|" + G.ph + "|" + CRSRC + "|" + x.o,
    L = h.lim && h.lim.k === key ? h.lim : (h.lim = { k: key, n: 0 }),
    left = Math.ceil(h.mhp / 2) - L.n;
  if (left <= 0) return false;
  a[3] = Math.min(a[3] || 1, left);
  L.n += a[3];
  return true;
}
var CRSRC = "";
function crCardTok(tag) {
  CRTOK = tag ? tag + ++CRTN : "";
}
/* ---- Truce: no battles between this player and the god's side ---- */
function crTruce(n) {
  return (
    crOn() &&
    G.units.some(function (u) {
      return u.at === n && crTeam(u) && truced(u.owner, CRS);
    })
  );
}
/* ---- what the god's side can do: move, how far, and what it cannot see ---- */
function crCan(u) {
  return !(hasSt(u, "Frozen") || hasSt(u, "Stunned") || hasSt(u, "Delirious") || hasSt(u, "Unravelled") || hasSt(u, "Bribed") || (u.bt === G.turn - 1 && wellsAt(CRS)));
}
/* a group goes at the speed of its slowest: the move in CRDEFS, 2 for a Corrupted Guardian */
function crPace(us) {
  return us.reduce(function (m, u) {
    var d = (def(u.def) || {}).move || 0;
    return Math.min(m, Math.max(0, (u.def === "guardian" ? 2 : d) + mvOf(u) - d - (hasSt(u, "Slowed") ? 1 : 0)));
  }, 99);
}
function crUnseen(u) {
  if (u.snt) return true;
  /* nobody looks into a dungeon, unless minions fight in it */
  if (
    cells[u.at].dungeon &&
    !G.units.some(function (x) {
      return x.at === u.at && x.owner === CRS && !x.dead;
    })
  )
    return true;
  /* the corrupted Raider shows the god's side what is hidden near it */
  return (autoHid(u) || (!!(G.fx && G.fx.smoke) && smkHidFor(u.at, CRS, G.fx, G.turn))) && !raiderSees(CRS, u.at);
}
(function () {
  /* the deck is smaller, nothing fills the gap */
  var bp0 = buildPile;
  buildPile = function () {
    return bp0.apply(this, arguments).filter(function (id) {
      return !crLeft(id);
    });
  };
  var sl0 = startLobby;
  startLobby = function () {
    var L = NET.lobby;
    CRBUILD =
      L && L.set && L.set.cr
        ? seatKs().filter(function (k) {
            return L.cfg[k] && !L.cfg[k].off;
          }).length
        : 0;
    try {
      return sl0.apply(this, arguments);
    } finally {
      CRBUILD = 0;
    }
  };
  var dp0 = doPlayFx;
  doPlayFx = function (k, i, p, src) {
    if (!crOn()) return dp0.apply(this, arguments);
    var C = ensureCards(),
      id = (src === "th" ? (C.th && C.th[k]) || [] : C.hand[k])[i],
      old = CRTOK;
    if (id && crLeft(id)) return "This card is left out of Corruption. " + crWhyOut(id, G.cr.n === 1);
    crCardTok("p");
    try {
      return dp0.apply(this, arguments);
    } finally {
      CRTOK = old;
    }
  };
  var th0 = trapHit;
  trapHit = function (t) {
    var old = CRSRC;
    CRSRC = t && t.t;
    try {
      return th0.apply(this, arguments);
    } finally {
      CRSRC = old;
    }
  };
  /* the strongest: nothing but damage */
  var st0 = setSt,
    NO = { Frozen: 1, Stunned: 1, Unravelled: 1, Bribed: 1, Delirious: 1, Terrified: 1, Converted: 1, Silenced: 1 };
  setSt = function (u, n) {
    if (u && u.def === "cr-wyrm" && NO[n]) return;
    return st0.apply(this, arguments);
  };
  var sm0 = sMobile;
  sMobile = function (u) {
    return sm0.apply(this, arguments) && !crStrong(u);
  };
  var ah0 = autoHid;
  autoHid = function (u) {
    if (u && u.lxp !== undefined && u.lxp === G.turn && u.def === "cr-lurker") return false;
    return ah0.apply(this, arguments);
  };
  /* Truce */
  var ct0 = contested;
  contested = function () {
    var r = ct0.apply(this, arguments);
    if (!crOn() || !G.fx || !G.fx.truce || !G.fx.truce.length) return r;
    return r.filter(function (n) {
      return (
        !crTruce(n) ||
        !G.units.some(function (u) {
          return u.at === n && !u.dead && u.owner === CRS;
        })
      );
    });
  };
  /* Silence: once a turn for each player, in every mode */
  var si0 = FX["stars-silence"];
  FX["stars-silence"] = function (k) {
    var f = ensureFx();
    if (f.silby && f.silby[k] === G.turn) return "You can cast Silence once each turn.";
    var r = si0.apply(this, arguments);
    if (!r) (f.silby = f.silby || seatArr(0))[k] = G.turn;
    return r;
  };
})();
/* ---- Omens against protecting cards: is this unit under a Shield or a Shield of Faith of the team? ---- */
function crSafe(u) {
  return (
    slDomes().some(function (d) {
      return d.hp > 0 && d.cells.indexOf(u.at) >= 0 && (d.o === u.owner || allied(d.o, u.owner));
    }) ||
    ((G.fx && G.fx.osf) || []).some(function (s) {
      return s.t === G.turn && s.at === u.at && s.k === u.owner;
    })
  );
}
/* ---- what a card may pick in this mode ---- */
/* 1 = only damage works on the strongest, 2 = only on the god and Hearts nothing else than damage works */
var CRNOPE = {
  "sleet-frozen-gaze": 1,
  "sleet-siren-song": 1,
  "sleet-delirium": 1,
  "chord-scout-s-ballad": 1,
  "undead-touch-of-death": 1,
  "undead-enfeeble": 2,
  "undead-blight": 2,
  "pact-hex": 2,
};
function crNope(id, u) {
  var w = CRNOPE[id];
  return !!w && (w === 1 ? crStrong(u) : u.def === "cr-god" || u.def === "cr-heart");
}
(function () {
  var GK = { sl_fgz: 1, sl_dlr: 1, ch_en: 1, eat2: 1 };
  function only(id, n, k) {
    var us = G.units.filter(function (u) {
      return u.at === n && !u.dead && !u.cd && u.owner !== k && !crMate(u, k) && !autoHid(u);
    });
    return (
      us.length > 0 &&
      us.every(function (u) {
        return crNope(id, u);
      })
    );
  }
  var fb0 = fxOptsBase;
  fxOptsBase = function (k, kind, id) {
    var o = fb0.apply(this, arguments);
    if (kind !== "xuid" || !crOn() || !o) return o;
    return o.filter(function (x) {
      var u = unitById(x[0]);
      return !u || !crNope(id, u);
    });
  };
  var fo0 = fxOpts;
  fxOpts = function (k, kind, id) {
    var o = fo0.apply(this, arguments);
    if (!crOn() || !o) return o;
    if (kind === "pl" && !CRPAIR[id])
      return o.filter(function (x) {
        return +x[0] === CRS;
      }).length
        ? o.filter(function (x) {
            return +x[0] === CRS;
          })
        : [[CRS, "The god"]];
    if (!CRNOPE[id]) return o;
    if (!GK[kind]) return o;
    return o.filter(function (x) {
      return !only(id, +x[0], k);
    });
  };
  Object.keys(CRNOPE).forEach(function (id) {
    var f0 = FX[id];
    if (!f0) return;
    FX[id] = function (k, p) {
      if (crOn()) {
        var u = p && p.xuid !== undefined ? unitById(p.xuid) : null,
          n = p && [p.sl_fgz, p.sl_dlr, p.ch_en, p.eat2].filter(function (x) { return x !== undefined; })[0];
        if ((u && crNope(id, u)) || (n !== undefined && only(id, +n, k))) return "The strongest of the god’s side can’t be controlled. Damage works.";
      }
      return f0.apply(this, arguments);
    };
  });
  /* Siren Song: minions walk like minions, at their own pace, and that was their move */
  var sg = FX["sleet-siren-song"];
  FX["sleet-siren-song"] = function (k, p) {
    var n = +p.sl_fgz,
      to = +p.sl_sgs,
      us = crOn()
        ? G.units.filter(function (u) {
            return u.at === n && u.owner === CRS && !u.dead && !crStrong(u) && crCan(u);
          })
        : [];
    if (!us.length) return sg.apply(this, arguments);
    if (!cells[to] || !cells[to].sea || !slOwnSea(k, to)) return "Pick a sea space you control.";
    if (PH[G.ph] !== "Move") return "Siren Song is played in the Move phase.";
    crWalk(us, crDist([to]), crPace(us) + crFast(us), null, -1, true);
    us.forEach(function (u) {
      u.crm = G.turn;
    });
    if (G.cfxNext) G.cfxNext.at = [n, to];
    log("🧜 " + F[k].name + "’s Siren Song calls the minions at " + cells[n].name + " towards " + cells[to].name + ".");
    return "";
  };
})();
/* ---- cleaning a space counts as capturing it for cards that count captures (Taxes, Siphon Mana, Smoke Trail, Smouldering Ruins) ---- */
function crCleaned(n, ks) {
  ks.filter(function (k, i) {
    return ks.indexOf(k) === i;
  }).forEach(function (k) {
    trackCap(k, n);
    var f = ensureFx(),
      a = f.ar && f.ar[k];
    if (f.capt && f.capt.t === G.turn && f.capt.by[k] && f.capt.by[k].indexOf(n) < 0) f.capt.by[k].push(n);
    if (a && !cells[n].sea && !cells[n].dungeon) {
      if (a.cap.t !== G.turn) a.cap = { t: G.turn, n: 0 };
      a.cap.n++;
    }
    paEv(k, "cln", 1);
    if (oaOn(k)) oaCount(k).cap++;
  });
}
