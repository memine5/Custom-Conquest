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
CHCRUN.trophy = function (k, o) {
  var nm = G.bs && G.bs.tq && G.bs.tq[k];
  if (G.bs && G.bs.tq) delete G.bs.tq[k];
  if (!nm) return "";
  var cur = trophyOf(k);
  if (o.v === "swap") {
    if (cur) delete G.bs.pw[TROPHY[cur].boss];
    trophyTake(k, nm);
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
  /* Crimson Dagger: gain 1g whenever one of your Foot Soldiers dies */
  var dh = dealHit;
  dealHit = function (x, t) {
    var wasD = !!(t && (t.dead || t.cd)),
      r = dh.apply(this, arguments);
    try {
      if (G && G.bs && !wasD && t && t.dead && t.def === "foot" && trophyHas(t.owner, "blood")) {
        G.gold[t.owner] += 1;
        log("🏆 Crimson Dagger: " + F[t.owner].name + " gains 1g.");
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
  /* Seer's Staff: fill the Event hand at the start of every Draw phase */
  var dp = drawPhase;
  drawPhase = function () {
    var r = dp.apply(this, arguments);
    try {
      if (G && G.bs)
        seatKs().forEach(function (k) {
          if (isOff(k) || !trophyHas(k, "stars")) return;
          var C = ensureCards(),
            d = deckById(C.deck[k]);
          if (!d || d.kind === "none") return;
          var n = hmax(k) - (C.hand[k] || []).length;
          if (n > 0) drawFor(k, n);
        });
    } catch (e) {}
    return r;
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
          return !x.dead && x.owner !== 9 && trophyHas(x.owner, "undead") && foe(x.owner, u.owner);
        });
        if (hit) {
          var i = MADTIERS.indexOf(f);
          if (i >= 0) return MADTIERS[Math.min(MADTIERS.length - 1, i + 1)];
        }
      }
    } catch (e) {}
    return f;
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
  el.title = t.t + "\n\nWon from " + t.boss + (h ? " by " + F[h].name : "") + ". Another player who beats it takes this card.";
  el.appendChild(mk("b", t.n));
  el.appendChild(mk("span", "Trophy card · " + t.boss, "hph"));
  el.appendChild(mk("span", t.t, "ht"));
  return el;
}
(function () {
  var rh = renderHandBar;
  renderHandBar = function () {
    var r = rh.apply(this, arguments);
    try {
      var H = document.getElementById("handbar");
      if (H && !H.hidden && G && G.bs) {
        var dk = trophyOf(acting);
        if (dk) H.appendChild(trophyCardEl(dk));
      }
    } catch (e) {}
    return r;
  };
})();
/* ---- Codex tab ---- */
function trophyDraw(B) {
  var w = mk("div", null, "trophylist");
  w.appendChild(
    mk(
      "p",
      "Trophy cards come from World bosses. Beat a boss to win its Trophy card; you hold one at a time, and another player who beats the same boss takes it from you.",
      "hint",
    ),
  );
  BOSSPOOL.forEach(function (b) {
    var h = trophyHolder(b.dk),
      el = trophyCardEl(b.dk);
    el.classList.add("trocx");
    if (h) el.appendChild(mk("span", "Held by " + F[h].name, "hph"));
    w.appendChild(el);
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
  p.appendChild(mk("p", F[e.to].name + " took " + TROPHY[dk].n + " from " + F[e.from].name + ".", "hint"));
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
window.RealmTrophy = { list: TROPHY, of: trophyOf, has: trophyHas, give: trophyGive, holder: trophyHolder, card: trophyCardEl,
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
