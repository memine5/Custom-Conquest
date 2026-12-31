/* ===== Trophy cards (Request DW): the boss powers as cards =====
   Beating a lair boss gives its Trophy card. G.bs.pw[bossName] = seat holding it. A player holds one at a time:
   beating a different boss while holding one asks Keep / Swap in the choice bar (C.chc, kind "trophy").
   G.bs.tf = the last Trophy cards that changed hands (shown once as a popup). */
var TROPHY = {};
BOSSPOOL.forEach(function (b) {
  TROPHY[b.dk] = { n: BOSSPW[b.dk][0], t: BOSSPW[b.dk][1], boss: b.name, dk: b.dk };
});
function trophyDk(nm) {
  for (var d in TROPHY) if (TROPHY[d].boss === nm) return d;
  return "";
}
/* the Trophy card (deck id) a seat holds, or "" */
function trophyOf(k) {
  if (!G || !G.bs || !k) return "";
  for (var d in TROPHY) if (G.bs.pw[TROPHY[d].boss] === k) return d;
  return "";
}
function trophyHas(k, dk) {
  return !!k && trophyOf(k) === dk;
}
function trophyHolder(dk) {
  return G && G.bs && TROPHY[dk] ? G.bs.pw[TROPHY[dk].boss] || 0 : 0;
}
function trophyTake(k, nm) {
  var prev = G.bs.pw[nm] || 0;
  G.bs.pw[nm] = k;
  if (prev && prev !== k) {
    G.bs.tfn = (G.bs.tfn || 0) + 1;
    G.bs.tf = (G.bs.tf || []).concat([{ id: G.bs.tfn, nm: nm, from: prev, to: k, t: G.turn }]).slice(-4);
    log("🏆 " + F[k].name + " takes " + TROPHY[trophyDk(nm)].n + " from " + F[prev].name + ".");
  } else log("🏆 " + F[k].name + " wins the Trophy card " + TROPHY[trophyDk(nm)].n + ".");
}
/* called when seat k beats the boss called nm */
function trophyGive(k, nm) {
  var prev = G.bs.pw[nm] || 0,
    cur = trophyOf(k);
  if (prev === k) return;
  if (!cur) {
    trophyTake(k, nm);
    return;
  }
  G.bs.tq = G.bs.tq || {};
  G.bs.tq[k] = nm;
  if (typeof isBot === "function" && isBot(k)) {
    delete G.bs.tq[k];
    log("🏆 " + F[k].name + " keeps " + TROPHY[cur].n + ".");
    return;
  }
  var n = TROPHY[trophyDk(nm)],
    c = TROPHY[cur];
  chcOpen(k, "trophy", "🏆 Trophy card", "You can hold one Trophy card. Keep yours or swap it for the new one.", [
    { v: "keep", name: "Keep " + c.n, tag: "Keep", text: c.t },
    { v: "swap", name: "Swap for " + n.n, tag: "Swap", text: n.t },
  ]);
}
/* the Worldbound boss gives the Trophy card of the winner's own deck (a random deck's when they have none). Only one player holds it:
   a later winner takes it from the holder, who loses it, and gains their own deck's card. G.bs.bbt/bbd = holder and deck of that card. */
function bbFinish(k, dk) {
  var prev = G.bs.bbt || 0,
    pd = G.bs.bbd || "";
  if (prev && prev !== k && TROPHY[pd] && G.bs.pw[TROPHY[pd].boss] === prev) {
    delete G.bs.pw[TROPHY[pd].boss];
    G.bs.tfn = (G.bs.tfn || 0) + 1;
    G.bs.tf = (G.bs.tf || []).concat([{ id: G.bs.tfn, nm: TROPHY[pd].boss, from: prev, to: k, t: G.turn, nw: TROPHY[dk].n }]).slice(-4);
    log("🏆 " + F[k].name + " takes " + TROPHY[pd].n + " from " + F[prev].name + " and gains " + TROPHY[dk].n + " instead.");
  }
  G.bs.bbt = k;
  G.bs.bbd = dk;
}
function bbTrophy(k) {
  var C = ensureCards(),
    dk = C && C.deck ? C.deck[k] : "";
  if (!TROPHY[dk]) {
    var ks = Object.keys(TROPHY);
    dk = ks[Math.floor(Math.random() * ks.length)];
  }
  G.bs.bbp = { k: k, dk: dk };
  trophyGive(k, TROPHY[dk].boss);
  if (G.bs.pw[TROPHY[dk].boss] === k) {
    delete G.bs.bbp;
    bbFinish(k, dk);
  }
}
CHCRUN.trophy = function (k, o) {
  var nm = G.bs && G.bs.tq && G.bs.tq[k];
  if (G.bs && G.bs.tq) delete G.bs.tq[k];
  if (!nm) return "";
  var cur = trophyOf(k),
    bp = G.bs.bbp && G.bs.bbp.k === k && TROPHY[G.bs.bbp.dk].boss === nm ? G.bs.bbp : null;
  if (bp) delete G.bs.bbp;
  if (o.v === "swap") {
    if (cur) delete G.bs.pw[TROPHY[cur].boss];
    trophyTake(k, nm);
    if (bp) bbFinish(k, bp.dk);
  } else log("🏆 " + F[k].name + " keeps " + (cur ? TROPHY[cur].n : "their Trophy card") + ".");
  return "";
};
(function () {
  /* the choice has to be made before locking in or ending the turn */
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    try {
      if (G && G.bs && it && (it.a === "ready" || it.a === "next")) {
        var k = from || +it.as || acting,
          C = ensureCards();
        if (k && C.chc && C.chc[k] && C.chc[k].kind === "trophy") return "Choose your Trophy card first.";
      }
    } catch (e) {}
    return a0.apply(this, arguments);
  };
  /* Crimson Dagger: gain 1g whenever one of your Foot Soldiers dies. Stalker's Mark: your hits deal 2 HP in the first combat round.
     Tyrant's Spark: a unit of yours that dies ignites its space for 1 turn */
  var dh = dealHit;
  dealHit = function (x, t, res, amt) {
    var wasD = !!(t && (t.dead || t.cd));
    try {
      if (
        G &&
        G.bs &&
        x &&
        x.u &&
        amt > 0 &&
        CTX &&
        CTX.round === 0 &&
        (G.battles || []).indexOf(CTX) >= 0 &&
        trophyHas(x.u.owner, "smoke")
      )
        amt = amt + 1;
    } catch (e) {}
    var r = dh.call(this, x, t, res, amt);
    try {
      if (G && G.bs && !wasD && t && t.dead && t.def === "foot" && trophyHas(t.owner, "blood")) {
        G.gold[t.owner] += 1;
        log("🏆 Crimson Dagger: " + F[t.owner].name + " gains 1g.");
      }
      if (G && G.bs && !wasD && t && t.dead && !t.dice && !noSeat(t.owner) && trophyHas(t.owner, "spark") && !cells[t.at].sea) {
        log("🏆 Tyrant’s Spark: " + F[t.owner].name + "’s fallen unit sets its space alight.");
        spIgnite(t.at, t.owner, 1);
      }
    } catch (e) {}
    return r;
  };
  /* Hoarder's Ledger: steal 10% of the other players' income */
  var inc0 = income;
  income = function (k) {
    var v = inc0.apply(this, arguments);
    try {
      if (!G || !G.bs || isOff(k)) return v;
      var h = 0;
      seatKs().forEach(function (q) {
        if (!isOff(q) && trophyHas(q, "greed")) h = q;
      });
      if (!h) return v;
      if (k === h) {
        seatKs().forEach(function (q) {
          if (q !== h && !isOff(q)) v += Math.floor(inc0(q) * 0.1);
        });
      } else v = Math.max(0, v - Math.floor(v * 0.1));
    } catch (e) {}
    return v;
  };
  /* Briar Roots: a region counts as entirely yours if you own one of its spaces */
  var hd = holder;
  holder = function (r) {
    var h = hd.apply(this, arguments);
    if (h || !G || !G.bs) return h;
    try {
      var o = 0;
      seatKs().forEach(function (k) {
        if (!o && !isOff(k) && trophyHas(k, "nature") && regs[r] && regs[r].cells.some(function (c) { return ownC(cells[c], k); })) o = k;
      });
      return o;
    } catch (e) {}
    return h;
  };
  var sr = smRegionMine;
  smRegionMine = function (k, r) {
    if (sr.apply(this, arguments)) return true;
    try {
      return (
        !!G && !!G.bs && trophyHas(k, "nature") && spRegCells(r).some(function (n) { return !cells[n].sea && !cells[n].dungeon && ownC(cells[n], k); })
      );
    } catch (e) {
      return false;
    }
  };
  /* Unwritten dice: every attack die is rolled twice and the higher one is kept */
  var rw0 = rw;
  rw = function (u, f) {
    var r = rw0.apply(this, arguments);
    try {
      if (G && G.bs && u && !rwGet(u) && trophyHas(u.owner, "fate")) r = Math.max(r, rw0.apply(this, arguments));
    } catch (e) {}
    return r;
  };
  /* Crypt Hex: enemy dice roll one tier lower in a battle where the holder has units */
  var mt = madTier;
  madTier = function (b, u, f) {
    f = mt.apply(this, arguments);
    try {
      if (G && G.bs && b && u && b.at !== undefined) {
        var hit = inB(b).some(function (x) {
          return !x.dead && !noSeat(x.owner) && trophyHas(x.owner, "undead") && foe(x.owner, u.owner);
        });
        if (hit && !priClean(u)) {
          var i = MADTIERS.indexOf(f);
          if (i >= 0) return MADTIERS[Math.min(MADTIERS.length - 1, i + 1)];
        }
      }
    } catch (e) {}
    return f;
  };
})();
/* ---- the other seven Trophy cards (Request DX) ---- */
/* Heart of the Mountain: units have Tough, constructions +5 HP (Wall, Shield, Fortification, Castle, Citadel) */
function tpBuilt(u) {
  return u.def === "fort" || isCastle(u);
}
function tpHeartSync() {
  if (!G || !G.bs || !G.fx) return;
  [G.fx.iwall, G.fx.dome].forEach(function (L) {
    (L || []).forEach(function (x) {
      var want = x.o && !noSeat(x.o) && trophyHas(x.o, "stone") ? 5 : 0,
        have = x.hb || 0;
      if (want !== have) {
        x.hp = Math.max(1, x.hp + want - have);
        x.hb = want;
      }
    });
  });
}
/* Gale force wings: units of the holder can move outside the Move phase, with their normal movement budget */
/* does anyone hold the Gale force wings Trophy at all? (moveOn asks before looking at every unit) */
function tpWingsHeld() {
  return !!trophyHolder("momentum");
}
function tpWingsU(u) {
  if (!G || !G.bs || !u || u.dead || u.wg !== G.turn || !(u.left > 0) || G.ph < 1 || !trophyHas(u.owner, "momentum")) return false;
  var p = PH[G.ph];
  if (p === "Move") return false;
  if (p === "Combat" && (G.battles || []).some(function (b) { return !b.done; })) return false;
  return true;
}
function tpWingsAny() {
  return !!G && !!G.bs && G.units.some(function (u) { return tpWingsU(u); });
}
(function () {
  var tb0 = tbOf;
  tbOf = function (u) {
    var v = tb0.apply(this, arguments);
    try {
      if (G && G.bs && !u.dice && !noSeat(u.owner) && trophyHas(u.owner, "stone")) v += tpBuilt(u) ? 5 : 0;
    } catch (e) {}
    return v;
  };
  /* Drowned Veil: Amphibious, and hidden on sea spaces */
  var kw0 = kw;
  kw = function (u, k) {
    var h = kw0.apply(this, arguments);
    if (!h && k === "amphibious" && G && G.bs && u && !u.dead && !noSeat(u.owner)) {
      try {
        if (trophyHas(u.owner, "sleet") && !hasSt(u, "Silenced")) return true;
      } catch (e) {}
    }
    if (!h && k === "tough" && G && G.bs && u && !u.dead && !u.dice && u.def !== "guardian" && !noSeat(u.owner)) {
      try {
        if (trophyHas(u.owner, "stone") && !hasSt(u, "Silenced")) return true;
      } catch (e) {}
    }
    return h;
  };
  var ah0 = autoHid;
  autoHid = function (u) {
    var h = ah0.apply(this, arguments);
    if (h || !G || !G.bs || !u || u.dead || u.def === "guardian" || noSeat(u.owner)) return h;
    try {
      if (
        trophyHas(u.owner, "sleet") &&
        cells[u.at].sea &&
        !G.units.some(function (x) {
          return !x.dead && x.owner !== u.owner && x.at === u.at;
        })
      )
        return true;
    } catch (e) {}
    return h;
  };
  /* constructions follow whoever holds the card; Rusty Hammer, Gale force wings and the Combat check run on phase changes */
  var cm0 = commit;
  commit = function () {
    try {
      tpHeartSync();
    } catch (e) {}
    return cm0.apply(this, arguments);
  };
  var np0 = nextPhase;
  nextPhase = function () {
    var saved = null,
      ph0 = G ? G.ph : 0,
      t0 = G ? G.turn : 0;
    try {
      if (G && G.bs && PH[G.ph + 1] === "Move") {
        saved = {};
        G.units.forEach(function (u) {
          if (u.wg === G.turn && !u.dead) saved[u.id] = u.left;
        });
      }
    } catch (e) {}
    var r = np0.apply(this, arguments);
    try {
      if (G && G.bs && (G.ph !== ph0 || G.turn !== t0)) {
        var p = PH[G.ph];
        if (p === "Move" && saved)
          G.units.forEach(function (u) {
            if (saved[u.id] !== undefined) {
              u.left = Math.min(u.left, saved[u.id]);
              if (G.mvsnap && G.mvsnap.u[u.id]) G.mvsnap.u[u.id][1] = u.left;
            }
          });
      }
    } catch (e) {}
    return r;
  };
  /* Gale force wings: every Draw phase refills the holder's movement; Rusty Hammer: every Recruit phase brings an Equip card */
  var dpw = drawPhase;
  drawPhase = function () {
    var r = dpw.apply(this, arguments);
    try {
      if (G && G.bs)
        G.units.forEach(function (u) {
          if (u.dead || noSeat(u.owner) || !trophyHas(u.owner, "momentum")) return;
          u.left = Math.max(0, mvOf(u) - (hasSt(u, "Slowed") && !priClean(u) ? 1 : 0) - stormPen(u));
          u.wg = G.turn;
        });
    } catch (e) {}
    return r;
  };
  var ra0 = runAmok;
  runAmok = function () {
    try {
      if (G && G.bs) {
        G.bs.hm = G.bs.hm || {};
        seatKs().forEach(function (k) {
          if (isOff(k) || !trophyHas(k, "forge") || G.bs.hm[k] === G.turn) return;
          var id = foRandAtt();
          if (!id) return;
          G.bs.hm[k] = G.turn;
          var C = ensureCards(),
            c = cardById(id);
          C.th = C.th || seatArr(newList);
          C.th[k].push(id);
          plog(k, F[k].name + "’s Rusty Hammer forges " + (c ? c.name : "an Equip card") + " (it doesn’t count towards your hand size).");
          log("🏆 Rusty Hammer: " + F[k].name + " gains an Equip card.");
        });
      }
    } catch (e) {}
    return ra0.apply(this, arguments);
  };
  /* Cracked Mirror: your illusory copies each deal 1 hit before they disappear */
  var ib0 = ilBattlePoof;
  ilBattlePoof = function (b) {
    try {
      if (G && G.bs && b)
        G.units
          .filter(function (u) {
            return u.at === b.at && u.ph && !u.dead && trophyHas(u.owner, "illusion");
          })
          .forEach(function (u) {
            var en = okT(b, { owner: u.owner }, 0, false);
            if (!en.length) return;
            var t = en[Math.floor(Math.random() * en.length)],
              res = { kill: [], cap: [], dice: [] },
              oc = CTX;
            CTX = b;
            try {
              dealHit({ o: u.owner, u: u }, t, res, 1);
            } finally {
              CTX = oc;
            }
            log("🏆 Cracked Mirror: a copy of " + F[u.owner].name + " hits " + F[t.owner].name + "’s " + def(t.def).name + " before it vanishes.");
          });
    } catch (e) {}
    return ib0.apply(this, arguments);
  };
  /* Gale force wings must keep the idle-phase skip from running past the holder's chance to move */
  var pi0 = phaseIdle;
  phaseIdle = function () {
    var r = pi0.apply(this, arguments);
    try {
      if (r && tpWingsAny()) return false;
    } catch (e) {}
    return r;
  };
})();
/* ---- the Trophy cards in your hand, after the Treasure cards ---- */
function trophyCardEl(dk) {
  var t = TROPHY[dk],
    d = deckById(dk),
    h = trophyHolder(dk),
    el = mk("div", null, "hcard tro");
  el.dataset.key = "tp:" + dk;
  if (d && d.color) el.style.setProperty("--dc", d.color);
  /* the deck's own draw and discard animations pick this up */
  el.dataset.deck = dk;
  el.title = t.t + "\n\nWon from " + t.boss + (h ? " by " + F[h].name : "") + ". Another player who beats it takes this card.";
  el.appendChild(mk("b", t.n));
  el.appendChild(mk("span", "Trophy card · " + t.boss, "hph"));
  el.appendChild(mk("span", t.t, "ht"));
  return el;
}
(function () {
  var rh = renderHandBar;
  var TPLAST = null;
  renderHandBar = function () {
    /* a Trophy card that was in the hand and is gone after this render leaves with its deck's discard animation */
    var sn = null,
      was = null;
    try {
      was = document.querySelector("#handbar .hcard.tro");
      /* only when the card is going: a picture of it on every redraw would cost too much */
      if (was && was.dataset.deck !== trophyOf(acting) && typeof dcSnap === "function") sn = dcSnap(was);
    } catch (e) {}
    var r = rh.apply(this, arguments);
    try {
      var H = document.getElementById("handbar");
      if (H && !H.hidden && G && G.bs) {
        var dk = trophyOf(acting);
        if (dk && PILEV === "hand") H.appendChild(trophyCardEl(dk));
      }
      var now = H && H.querySelector(".hcard.tro");
      if (sn && was && !(now && now.dataset.deck === was.dataset.deck) && TPLAST && TPLAST.k === acting && typeof dcPlay === "function") {
        sn.fol = null;
        TPLAST.lost = (TPLAST.lost || 0) + 1;
        dcPlay(sn);
      }
      TPLAST = { k: acting, lost: TPLAST ? TPLAST.lost : 0 };
    } catch (e) {}
    return r;
  };
  window.RealmTrophyLost = function () {
    return TPLAST ? TPLAST.lost : 0;
  };
})();
/* ---- Codex tab: each boss card next to its Trophy card ---- */
function bossCardEl(b) {
  var d = deckById(b.dk),
    kws = window.RealmKW ? window.RealmKW() : [],
    wb = typeof BOSSWB !== "undefined" ? BOSSWB[b.dk] : null,
    el = mk("div", null, "hcard bosscx");
  if (d && d.color) el.style.setProperty("--dc", d.color);
  el.appendChild(mk("b", b.icon + " " + b.name));
  el.appendChild(mk("span", "World boss \u00b7 " + (d ? d.name : b.dk), "hph"));
  el.appendChild(mk("span", "HP " + b.hp + " \u00b7 " + b.n + "d" + b.d + " \u00b7 Move " + b.mv + ". Grows with the turn.", "ht"));
  var ks = BOSSKWS[b.dk],
    ul = mk("ul", null, "bosskw");
  function add(n, t, tag) {
    var li = mk("li");
    li.appendChild(mk("b", n));
    if (tag) li.appendChild(mk("span", " (" + tag + ")", "hph"));
    if (t) li.appendChild(mk("span", " " + t));
    ul.appendChild(li);
  }
  ks[0].forEach(function (n) {
    var k = kws.filter(function (z) {
      return z[0].toLowerCase() === n.toLowerCase();
    })[0];
    add(n, k ? k[1] : "");
  });
  add(bossCap(ks[1]), BOSSKW[ks[1]], "unique");
  if (wb) add(wb[0], wb[2], "Worldbound boss only");
  el.appendChild(ul);
  return el;
}
function trophyDraw(B) {
  var w = mk("div", null, "trophylist");
  w.appendChild(
    mk(
      "p",
      "World bosses live in lairs. Beat a boss to win its Trophy card; you hold one at a time, and another player who beats the same boss takes it from you.",
      "hint",
    ),
  );
  BOSSPOOL.forEach(function (b) {
    var h = trophyHolder(b.dk),
      row = mk("div", null, "bossrow"),
      el = trophyCardEl(b.dk);
    el.classList.add("trocx");
    if (h) el.appendChild(mk("span", "Held by " + F[h].name, "hph"));
    row.appendChild(bossCardEl(b));
    row.appendChild(el);
    w.appendChild(row);
  });
  B.appendChild(w);
}
/* ---- popup when a Trophy card is taken from another player ---- */
var TFSEEN = null,
  TFTIMER = 0;
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      if (!G || !G.bs) {
        TFSEEN = null;
        return r;
      }
      var list = G.bs.tf || [];
      if (TFSEEN === null) {
        TFSEEN = {};
        list.forEach(function (e) {
          TFSEEN[e.id] = 1;
        });
        return r;
      }
      list.forEach(function (e) {
        if (TFSEEN[e.id]) return;
        TFSEEN[e.id] = 1;
        trophyPop(e);
      });
    } catch (e) {}
    return r;
  };
})();
function trophyPop(e) {
  var dk = trophyDk(e.nm),
    old = document.getElementById("trophypop");
  if (old) old.remove();
  var p = mk("div", null, "trophypop");
  p.id = "trophypop";
  p.setAttribute("role", "dialog");
  p.appendChild(mk("h3", "🏆 Trophy card taken"));
  p.appendChild(trophyCardEl(dk));
  p.appendChild(mk("p", F[e.to].name + " took " + TROPHY[dk].n + " from " + F[e.from].name + (e.nw ? " and gained " + e.nw + " instead" : "") + ".", "hint"));
  var close = function () {
    if (p.parentNode) p.remove();
    clearTimeout(TFTIMER);
  };
  p.addEventListener("click", close);
  document.body.appendChild(p);
  clearTimeout(TFTIMER);
  TFTIMER = setTimeout(close, 5000);
  try {
    if (typeof sndOk === "function" && sndOk("ui") && window.SNDUIM && SNDUIM.pick) SNDUIM.pick();
  } catch (x) {}
}
window.RealmTrophy = { bossCard: bossCardEl, draw0: trophyDraw, ctx: function (b) { CTX = b; }, tb: function (u) { return tbOf(u); }, kw: function (u, k) { return kw(u, k); }, hid: function (u) { return autoHid(u); }, sync: function () { tSync(); }, okT: function () { return okT.apply(this, arguments); }, np: function () { return nextPhase(); }, retreat: function (b, o, d) { return doRetreat(b, o, d); }, poof: function (b) { return ilBattlePoof(b); }, heartSync: tpHeartSync, wings: tpWingsU, list: TROPHY, of: trophyOf, has: trophyHas, give: trophyGive, holder: trophyHolder, card: trophyCardEl,
  pop: trophyPop,
  hit: function () {
    return dealHit.apply(this, arguments);
  },
  income: function (k) {
    return income(k);
  },
  rw: function (u, f) {
    return rw(u, f);
  },
  madTier: function (b, u, f) {
    return madTier(b, u, f);
  },
  holderOf: function (r) {
    return holder(r);
  },
  region: function (k, r) {
    return smRegionMine(k, r);
  },
  draw: function () {
    return drawPhase();
  },
  render: function () {
    return render();
  },
};
