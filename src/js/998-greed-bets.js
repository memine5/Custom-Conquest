/* ===== Greed betting (Request IJ): the Lasting card Open the Books =====
   G.fx.bet[seat]  = {on, t (turn of the last bet), list:[{at, side, stake, pay}]}   open bets
   G.fx.betr       = [{n, k, at, side, stake, pay, res:"win"|"loss"|"back", gold}]   the last results
   G.fx.betseq     = number of the newest result
   Bets are public. A bet is placed on a declared battle in the Combat Plan step and settled when that battle ends. */
var BETSTAKES = [5, 10, 20, 50];
var BETCARD = "greed-open-the-books";
(function () {
  var rows = BC.greed;
  rows.forEach(function (c) {
    if (c[2] === "Inflation") c[0] = 1;
  });
  var t = "For the rest of the game, you may bet on 1 battle each turn.";
  rows.push([1, "Draw", "Open the Books", t]);
  CARDWORDS[BETCARD] = [t, t, t];
  function add(lib) {
    var src = builtinLib().cards.filter(function (c) {
      return c.id === BETCARD;
    })[0];
    if (!lib || !lib.cards || !src) return;
    lib.cards.forEach(function (c) {
      if (c.id === "greed-inflation" && c.amount === 2) c.amount = 1;
    });
    if (
      !lib.cards.some(function (c) {
        return c.id === BETCARD;
      })
    )
      lib.cards.push(Object.assign({}, src));
  }
  add(BUILTIN_LIB);
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      if (LIB && LIB.cards && !LIB.cleared && !LIB.fixBet) {
        add(LIB);
        LIB.fixBet = 1;
      }
    } catch (e) {}
  };
})();
FLAV[BETCARD] = "Every war has a winner. Somebody might as well be paid for knowing which.";
SEALIDS.lasting.push(BETCARD);
GTERMS.push([
  "Bet",
  "With Open the Books, you may bet on 1 battle each turn in the Combat Plan step. Every player sees the bet. A right bet pays your stake times the payout, which runs from 1.2x to 5x by the odds. A side that retreats counts as losing.",
]);
function betFx() {
  var f = ensureFx();
  if (!f.bet) f.bet = [];
  if (!f.betr) f.betr = [];
  if (!f.betseq) f.betseq = 0;
  return f;
}
function betSt(k) {
  var f = betFx();
  if (!f.bet[k]) f.bet[k] = { on: 0, t: 0, list: [] };
  return f.bet[k];
}
function betHas(k) {
  var s = G && G.fx && G.fx.bet && G.fx.bet[k];
  return !!(s && s.on);
}
FX[BETCARD] = function (k) {
  betSt(k).on = 1;
  log("🪙 " + F[k].name + " opens the books and may now bet on battles.");
  return "";
};
function betName(o) {
  return F[o] && F[o].name ? F[o].name : "Guardians";
}
function betMult(x) {
  return (Math.round(x * 10) / 10).toString() + "x";
}
function betStep() {
  return !!(G && !sbFree() && PH[G.ph] === "Combat" && G.cs === "prep");
}
/* the battle at a space that can still be bet on by seat k (not yet rolled, visible to k) */
function betBattle(k, at) {
  var b = (G.battles || []).filter(function (x) {
    return x.at === +at && !x.done && !x.round && !x.rs && x.sides && x.sides.length > 1;
  })[0];
  if (!b) return null;
  if (b.sides.indexOf(k) >= 0) return b;
  var a0 = acting,
    hid = false;
  acting = k;
  try {
    hid = fogged(b.at) || (G.hideUnits && losVisFor(k)[b.at] === undefined);
  } finally {
    acting = a0;
  }
  return hid ? null : b;
}
/* "" when seat k may place a bet now, else why not */
function betWhy(k) {
  if (!betHas(k)) return "Play Open the Books first.";
  if (!betStep()) return "Bets are placed in the Combat Plan step.";
  if (betSt(k).t === G.turn) return "You already placed a bet this turn.";
  if (G.gold[k] < BETSTAKES[0]) return "Not enough gold to bet.";
  return "";
}
function betCan(k, at) {
  return !betWhy(k) && !!betBattle(k, at);
}
function betAny(k) {
  return (
    !betWhy(k) &&
    (G.battles || []).some(function (b) {
      return !!betBattle(k, b.at);
    })
  );
}
/* the payout for a side, from the strength of the forces seat k can see */
function betPay(k, b, side) {
  var mine = [],
    them = [],
    a0 = acting;
  acting = k;
  try {
    G.units.forEach(function (u) {
      if (u.dead || u.cd || (u.at !== b.at && !(b.remote && b.remote[u.id] !== undefined))) return;
      if (u.owner !== k && hidU(u)) return;
      (foe(u.owner, side) ? them : mine).push(u);
    });
  } finally {
    acting = a0;
  }
  var m = botPow(mine),
    t = botPow(them),
    share = m + t > 0 ? m / (m + t) : 0.5,
    x = share > 0 ? 1 / share : 5;
  return Math.round(Math.max(1.2, Math.min(5, Math.round(x * 5) / 5)) * 10) / 10;
}
function doBet(k, it) {
  var why = betWhy(k);
  if (why) return why;
  var b = betBattle(k, it.at),
    side = +it.side,
    stake = +it.stake;
  if (!b) return "There is no battle to bet on there.";
  if (b.sides.indexOf(side) < 0) return "That side is not in this battle.";
  if (b.sides.indexOf(k) >= 0 && side !== k) return "In your own battle you can only bet on yourself.";
  if (BETSTAKES.indexOf(stake) < 0) return "Pick a stake of 5g, 10g, 20g or 50g.";
  if (G.gold[k] < stake) return "Not enough gold to bet that much.";
  var s = betSt(k),
    pay = betPay(k, b, side);
  G.gold[k] -= stake;
  s.t = G.turn;
  s.list.push({ at: b.at, side: side, stake: stake, pay: pay });
  log(
    "🪙 " +
      F[k].name +
      " bets " +
      stake +
      "g on " +
      betName(side) +
      " at " +
      cells[b.at].name +
      " (pays " +
      betMult(pay) +
      ").",
  );
  return "";
}
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "bet") {
      var k = from || +it.as || acting;
      if (G.win && G.win.over) return "The game is over.";
      if (!from && !localOK(k)) return "That faction is played by someone else.";
      return doBet(k, it);
    }
    return a0.apply(this, arguments);
  };
})();
/* ---- settling ---- */
/* wins = the sides left holding the space; empty = nobody (stake comes back) */
function betResolve(at, wins) {
  if (!G.fx || !G.fx.bet) return;
  var f = betFx();
  f.bet.forEach(function (s, k) {
    if (!s) return;
    s.list = s.list.filter(function (x) {
      if (x.at !== at) return true;
      var res = !wins.length ? "back" : wins.indexOf(x.side) >= 0 ? "win" : "loss",
        gold = res === "win" ? Math.round(x.stake * x.pay) : res === "back" ? x.stake : 0;
      G.gold[k] += gold;
      f.betseq++;
      f.betr.push({ n: f.betseq, k: k, at: at, side: x.side, stake: x.stake, pay: x.pay, res: res, gold: gold });
      f.betr = f.betr.slice(-12);
      log("🪙 " + betLine(f.betr[f.betr.length - 1]));
      return false;
    });
  });
}
function betLine(r) {
  var who = betName(r.k);
  if (r.res === "win")
    return who + " wins the bet on " + betName(r.side) + ": +" + r.gold + "g (" + betMult(r.pay) + ").";
  if (r.res === "loss") return who + " loses " + r.stake + "g betting on " + betName(r.side) + ".";
  return who + " gets the " + r.stake + "g bet on " + betName(r.side) + " back.";
}
(function () {
  var s0 = settle;
  settle = function (b) {
    var was = b.done,
      r = s0.apply(this, arguments);
    if (!was && b.done) betResolve(b.at, (b.sum && b.sum.wins) || []);
    return r;
  };
  /* a battle that carried over but never comes back: whoever was left standing there decides it */
  var sb0 = startBattles;
  startBattles = function () {
    var r = sb0.apply(this, arguments);
    if (G && G.fx && G.fx.bet) {
      G.fx.bet.forEach(function (s) {
        ((s && s.list) || []).slice().forEach(function (x) {
          if (
            (G.battles || []).some(function (b) {
              return b.at === x.at && !b.done;
            })
          )
            return;
          var ow = [];
          G.units.forEach(function (u) {
            if (u.at === x.at && !u.dead && !u.cd && ow.indexOf(u.owner) < 0) ow.push(u.owner);
          });
          var mine = ow.indexOf(x.side) >= 0,
            them = ow.some(function (o) {
              return foe(o, x.side);
            });
          betResolve(x.at, mine === them ? [] : ow);
        });
      });
    }
    return r;
  };
})();
/* the Combat Plan step waits for a person who can still bet */
(function () {
  var pi0 = phaseIdle;
  phaseIdle = function () {
    var r = pi0.apply(this, arguments);
    try {
      if (
        r &&
        betStep() &&
        actSeats().some(function (k) {
          return !isBot(k) && betAny(k);
        })
      )
        return false;
    } catch (e) {}
    return r;
  };
})();
/* ---- bots ---- */
BOTCARDS[BETCARD] = botYes;
function botBets() {
  if (!betStep()) return false;
  var did = false;
  botSeats().forEach(function (k) {
    if (betWhy(k)) return;
    var best = null;
    (G.battles || []).forEach(function (x) {
      var b = betBattle(k, x.at);
      if (!b) return;
      var own = b.sides.indexOf(k) >= 0;
      (own ? [k] : b.sides).forEach(function (side) {
        var pay = betPay(k, b, side);
        if (pay > (own ? 2 : 1.4)) return;
        if (!best || pay < best.pay) best = { at: b.at, side: side, pay: pay };
      });
    });
    if (!best) return;
    var stake = G.gold[k] >= 30 ? 10 : 5;
    if (G.gold[k] < stake + 5) return;
    if (!applyIntent(k, { a: "bet", at: best.at, side: best.side, stake: stake })) did = true;
  });
  return did;
}
(function () {
  var ba0 = botAnswers;
  botAnswers = function () {
    var did = ba0.apply(this, arguments);
    if (botBets()) did = true;
    return did;
  };
})();
/* ---- on screen: the coin on a declared battle, the bet box, the markers ---- */
var BETBOX = null;
function betOpenOn(at) {
  var out = [];
  ((G.fx && G.fx.bet) || []).forEach(function (s, k) {
    ((s && s.list) || []).forEach(function (x) {
      if (x.at === at) out.push({ k: k, side: x.side, stake: x.stake, pay: x.pay });
    });
  });
  return out;
}
function betText(x) {
  return betName(x.k) + ": " + x.stake + "g on " + betName(x.side) + ", pays " + betMult(x.pay);
}
function betCoin(g, r) {
  el("circle", { r: r, fill: "#f1c40f", stroke: "#7a5c05", "stroke-width": r / 7 }, g);
  el("circle", { r: r * 0.66, fill: "none", stroke: "#7a5c05", "stroke-width": r / 12 }, g);
  var t = el(
    "text",
    { y: r * 0.36, "text-anchor": "middle", "font-size": r * 1.05, "font-weight": 700, fill: "#4a3703" },
    g,
  );
  t.textContent = "g";
}
function betShow(at) {
  BETBOX = at;
  betDraw();
}
function betHide() {
  BETBOX = null;
  var e = document.getElementById("betbox");
  if (e) e.remove();
}
function betDraw() {
  var w = document.querySelector(".mapwrap"),
    old = document.getElementById("betbox");
  if (BETBOX === null || !w || !G || !UI || UI.screen !== "game") {
    if (old) old.remove();
    return;
  }
  var at = BETBOX,
    k = acting,
    b = ctl(k) && betCan(k, at) ? betBattle(k, at) : null,
    placed = betOpenOn(at);
  if (!b && !placed.length) return betHide();
  var sig = JSON.stringify([at, k, b && b.sides, G.gold[k], placed, b && b.sides.map(function (o) { return betPay(k, b, o); })]);
  if (old && old.getAttribute("data-sig") === sig) return;
  if (old) old.remove();
  var box = mk("div", null, "betbox");
  box.id = "betbox";
  box.setAttribute("data-sig", sig);
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Bet on the battle");
  var hd = mk("div", null, "bethd");
  hd.appendChild(mk("b", "🪙 Battle at " + (cells[at] ? cells[at].name : "?")));
  var x = mk("button", "✕", "betx");
  x.type = "button";
  x.setAttribute("aria-label", "Close");
  x.addEventListener("click", betHide);
  hd.appendChild(x);
  box.appendChild(hd);
  if (b) {
    var own = b.sides.indexOf(k) >= 0;
    b.sides.forEach(function (side) {
      var row = mk("div", null, "betrow"),
        nm = mk("span", betName(side) + " (" + betMult(betPay(k, b, side)) + ")", "betnm");
      nm.style.color = F[side] && F[side].c ? F[side].c : "#d8ccaa";
      row.appendChild(nm);
      BETSTAKES.forEach(function (st) {
        var btn = mk("button", st + "g", "betst");
        btn.type = "button";
        btn.disabled = G.gold[k] < st || (own && side !== k);
        btn.setAttribute("aria-label", "Bet " + st + "g on " + betName(side));
        btn.addEventListener("click", function () {
          betHide();
          perform({ a: "bet", at: at, side: side, stake: st });
        });
        row.appendChild(btn);
      });
      box.appendChild(row);
    });
    if (own) box.appendChild(mk("div", "In your own battle you can only bet on yourself.", "betnote"));
  }
  placed.forEach(function (p) {
    box.appendChild(mk("div", betText(p), "betnote"));
  });
  w.appendChild(box);
  /* low on the map, clear of the Retreat / Reinforce popup */
  box.style.bottom = bottomBarOff() + 8 + "px";
}
function betMarks() {
  var svgE = document.getElementById("map");
  if (!svgE || !G) return;
  /* a declared battle you can bet on shows a coin instead of the swords */
  svgE.querySelectorAll("#declbat .declic").forEach(function (ic) {
    var at = +ic.getAttribute("data-at"),
      old = ic.querySelector(".betcoin"),
      can = ctl(acting) && betCan(acting, at);
    if (old && !can) old.remove();
    if (!old && can) {
      var g = el("g", { class: "betcoin", style: "cursor:pointer" }, ic);
      betCoin(g, 12);
      var tt = el("title", {}, g);
      tt.textContent = "Bet on this battle";
      g.addEventListener("click", function () {
        betShow(at);
      });
    }
  });
  var old2 = document.getElementById("betmarks");
  if (old2) old2.remove();
  var g2 = null;
  var seen = {};
  ((G.fx && G.fx.bet) || []).forEach(function (s) {
    ((s && s.list) || []).forEach(function (x) {
      if (seen[x.at] || !cells[x.at] || fogged(x.at)) return;
      seen[x.at] = 1;
      if (!g2) g2 = el("g", { id: "betmarks" }, svgE);
      var c = cells[x.at],
        m = el(
          "g",
          {
            class: "betmark",
            transform: "translate(" + (c.p[0] + 17) + " " + Math.max(16, c.p[1] - 26) + ")",
            style: "cursor:pointer",
          },
          g2,
        );
      betCoin(m, 7);
      var t = el("title", {}, m);
      t.textContent = betOpenOn(x.at).map(betText).join("; ");
      m.addEventListener("click", function (ev) {
        ev.stopPropagation();
        betShow(x.at);
      });
    });
  });
}
/* ---- results: shown in the battle summary bar, never over the map ---- */
var BETSEEN = null,
  BETQ = [];
function betScan() {
  if (!G) return;
  var seq = (G.fx && G.fx.betseq) || 0;
  if (BETSEEN === null || seq < BETSEEN) {
    BETSEEN = seq;
    BETQ = [];
    return;
  }
  if (seq === BETSEEN) return;
  G.fx.betr.forEach(function (r) {
    if (r.n > BETSEEN) BETQ.push({ r: r, t: Date.now() });
  });
  BETSEEN = seq;
}
function betSize(pay) {
  return pay <= 2 ? "s" : pay <= 4 ? "m" : "l";
}
function betFly(from) {
  if (reduceMo() || !from || !from.animate) return;
  var to = document.querySelector("#sidehud");
  if (!to) return;
  var a = from.getBoundingClientRect(),
    z = to.getBoundingClientRect();
  for (var i = 0; i < 6; i++) {
    var c = mk("i", "g", "betfly");
    document.body.appendChild(c);
    var x0 = a.left + a.width / 2 + (i - 3) * 9,
      y0 = a.top + a.height / 2;
    var an = c.animate(
      [
        { transform: "translate(" + x0 + "px," + y0 + "px)", opacity: 1 },
        {
          transform: "translate(" + (z.left + z.width / 2) + "px," + (z.top + z.height / 2) + "px) scale(.7)",
          opacity: 0.6,
        },
      ],
      { duration: 700, delay: i * 70, easing: "cubic-bezier(.4,0,.6,1)", fill: "both" },
    );
    an.onfinish = c.remove.bind(c);
  }
}
/* write the results into a summary bar and play them */
function betReveal(bar, list) {
  var best = 0;
  list.forEach(function (q) {
    var r = q.r,
      line = mk("div", "🪙 " + betLine(r), "betres " + r.res);
    bar.insertBefore(line, bar.querySelector(".bsbar"));
    if (r.res === "win") {
      if (r.pay > best) best = r.pay;
      if (r.k === acting && ctl(r.k)) betFly(line);
    }
  });
  if (best) {
    bar.classList.add("betwin", "bet-" + betSize(best));
    if (sndOk("turn")) uiSound("bet", betSize(best));
  }
}
(function () {
  var ss0 = showSum;
  showSum = function (b) {
    var r = ss0.apply(this, arguments);
    try {
      betScan();
      var bar = document.getElementById("bsum"),
        mine = BETQ.filter(function (q) {
          return q.r.at === b.at;
        });
      if (bar && mine.length) {
        BETQ = BETQ.filter(function (q) {
          return q.r.at !== b.at;
        });
        betReveal(bar, mine);
        render();
      }
    } catch (e) {}
    return r;
  };
})();
/* results with no battle summary to ride on get a bar of their own */
function betTick() {
  if (!BETQ.length || !perfGame()) return;
  var w = document.querySelector(".mapwrap"),
    now = Date.now();
  if (!w || document.getElementById("bsum") || (typeof arBusy === "function" && arBusy())) return;
  var due = BETQ.filter(function (q) {
    return now - q.t > 2500;
  });
  if (!due.length) return;
  BETQ = BETQ.filter(function (q) {
    return due.indexOf(q) < 0;
  });
  var bar = mk("div", null, "betbar");
  bar.id = "bsum";
  bar.setAttribute("role", "status");
  bar.appendChild(mk("div", "🪙 Bets", "bst"));
  w.appendChild(bar);
  bar.style.bottom = bottomBarOff() + "px";
  betReveal(bar, due);
  setTimeout(function () {
    bar.classList.add("out");
    setTimeout(function () {
      bar.remove();
    }, 320);
  }, 3000);
  render();
}
setInterval(function () {
  try {
    betTick();
  } catch (e) {}
}, 500);
SNDUI.bet = function (size) {
  sndPlay("ui-bet", 0, function () {
    var notes = size === "l" ? [523, 659, 784, 1047, 784, 1047] : size === "m" ? [523, 659, 784, 1047] : [659, 880];
    notes.forEach(function (f, i) {
      sndBell(i * 110, f, i === notes.length - 1 ? 700 : 220, 0.08, 0.25);
    });
    for (var i = 0; i < notes.length * 2; i++)
      sndTone({ at: i * 60, dur: 90, type: "sine", f0: 2300 + ((i * 337) % 900), f1: 2200, gain: 0.03, atk: 0.001 });
  });
};
(function () {
  var r0 = render;
  render = function () {
    var held = [],
      out;
    try {
      betScan();
      BETQ.forEach(function (q) {
        /* winnings stay off the gold counter until the result has been shown */
        if (G && G.gold && q.r.gold) {
          G.gold[q.r.k] -= q.r.gold;
          held.push([G, q.r.k, q.r.gold]);
        }
      });
    } catch (e) {}
    try {
      out = r0.apply(this, arguments);
    } finally {
      held.forEach(function (h) {
        h[0].gold[h[1]] += h[2];
      });
    }
    try {
      betMarks();
      betDraw();
    } catch (e) {}
    return out;
  };
})();
if (typeof window !== "undefined")
  window.RealmBets = {
    can: betCan,
    why: betWhy,
    pay: betPay,
    st: betSt,
    resolve: betResolve,
    bots: botBets,
    show: betShow,
    any: betAny,
  };
