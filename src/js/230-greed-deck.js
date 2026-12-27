/* ===== Greed deck effects ===== */
function truced(a, b) {
  return (ensureFx().truce || []).some(function (t) {
    return t.t === G.turn && ((t.a === a && t.b === b) || (t.a === b && t.b === a));
  });
}
function truceBlock(seat, n) {
  var bad = G.units.some(function (u) {
    return u.at === n && !u.dead && u.owner !== seat && truced(seat, u.owner) && !(crOn() && neut(u));
  });
  return bad ? "A truce stops you attacking that space this turn." : "";
}
function trackKill(a, v) {
  if (!G || !a || !v || neutO(v)) return;
  var f = ensureFx(),
    key = a + "-" + v;
  f.kills.m[key] = (f.kills.m[key] || 0) + 1;
}
function recWin(b, win) {
  if (!win) return;
  var f = ensureFx();
  (b.all || []).forEach(function (o) {
    if (o && !neutO(o) && o !== win) f.lost.push([win, o, G.turn]);
  });
}
function priceFor(d, k) {
  var c = d.cost,
    f = G && G.fx;
  if (G && tHas(k, "cost10")) c = Math.max(1, Math.floor(c * 0.9));
  if (!f) return c;
  (f.bulk || []).forEach(function (x) {
    if (x.t === G.turn && x.k === k && x.left > 0) c--;
  });
  (f.infl || []).forEach(function (x) {
    if (x.t === G.turn && x.by !== k && x.left > 0) c++;
  });
  return Math.max(0, c);
}
function usePrice(d, k) {
  var f = G.fx;
  if (!f) return;
  (f.bulk || []).forEach(function (x) {
    if (x.t === G.turn && x.k === k && x.left > 0) x.left--;
  });
  (f.infl || []).forEach(function (x) {
    if (x.t === G.turn && x.by !== k && x.left > 0) x.left--;
  });
}
function otherSeat(k, q) {
  q = +q;
  /* in Corruption the other player is always the god's side */
  if (crOn()) return q === 9;
  return isSeat(q) && q !== k && !isOff(q);
}
function landFree(n) {
  var c = cells[n];
  return (
    c &&
    !c.sea &&
    !c.dungeon &&
    !c.cap &&
    !G.units.some(function (u) {
      return u.at === n && !u.dead;
    })
  );
}
function ownerAt(at, d, k) {
  var u = G.units.filter(function (x) {
    return x.at === at && x.def === d && convertible(x, k);
  })[0];
  return u ? u.owner : k;
}
function convertible(u, k) {
  var d = def(u.def);
  return (
    !u.dead &&
    !u.cd &&
    u.owner !== k &&
    !offT(u, k) &&
    u.owner >= 1 &&
    d &&
    !d.elite &&
    u.def !== "castle" &&
    u.def !== "fort" &&
    u.def !== "guardian" &&
    !carriedBy(u.id).length &&
    !u.on &&
    !crStrong(u)
  );
}
function paid(k, q, amt) {
  /* the god has no gold: the bank pays for it */
  if (q === 9) {
    G.gold[k] += Math.max(0, amt);
    return Math.max(0, amt);
  }
  var t = Math.min(Math.max(0, amt), G.gold[q]);
  G.gold[q] -= t;
  G.gold[k] += t;
  return t;
}
function fxOpts2(k, kind, id, P, o) {
  if (kind === "tcard") {
    seatKs().forEach(function (q) {
      if (q !== k)
        ((G.tr && G.tr.hand[q]) || []).forEach(function (e, i) {
          o.push([q + ":" + i, F[q].name + ": " + tName(e), tText(e)]);
        });
    });
    return true;
  }
  if (
    ["tat", "sat", "anyat", "rv1", "rv2", "dun", "bpl", "hl", "auid", "xuid", "eat2", "zat", "uat"].indexOf(kind) >= 0
  )
    return fxNatOpts(k, kind, id, P, o);
  if (["gat", "bbat", "rat", "rto", "sto", "muid"].indexOf(kind) >= 0) return fxMoveOpts2(k, kind, P, o, id);
  if (kind === "bmu") {
    G.units.forEach(function (u) {
      if (!bribeOk(k, u) || hidU(u)) return;
      var d = def(u.def);
      o.push([u.id, F[u.owner].name + "\u2019s " + d.name + " at " + cells[u.at].name + " (" + d.cost + "g)", d.cost]);
    });
    return true;
  }
  if (kind === "tkn") {
    tkGroups(k).forEach(function (g) {
      o.push([g.key, def(g.def).name + " at " + cells[g.at].name + " (" + F[ownerAt(g.at, g.def, k)].name + ")", g.n, g.cost]);
    });
    return true;
  }
  if (kind === "pl") {
    var tgt =
      id === "greed-land-swap" ||
      id === "greed-black-market" ||
      id === "greed-truce" ||
      id === "nature-locust-swarm" ||
      id === "fate-scry" ||
      id === "undead-poisoned-wells";
    if (!tgt) return false;
    if (crOn() && id !== "greed-land-swap" && id !== "greed-black-market") {
      o.push([9, F[9].name]);
      return true;
    }
    seatKs().forEach(function (q) {
      if (q === k || isOff(q)) return;
      if (id === "greed-black-market") {
        var d = deckById(ensureCards().deck[q]);
        if (!d || d.kind === "none" || !ensureCards().pile[q].length) return;
      }
      o.push([q, F[q].name]);
    });
    return true;
  }
  if (kind === "mya") {
    cells.forEach(function (c, n) {
      if (ownC(c, k) && landFree(n) && !crCor(n)) o.push([n, c.name]);
    });
    return true;
  }
  if (kind === "tha") {
    cells.forEach(function (c, n) {
      if (c.owner && c.owner !== k && !isOff(c.owner) && (!P.pl || c.owner === +P.pl) && !crCor(n) && landFree(n)) o.push([n, c.name]);
    });
    return true;
  }
  if (kind === "own") {
    cells.forEach(function (c, n) {
      if (ownC(c, k) && !c.sea && !c.dungeon && !(id === "fate-fated-ground" && crCor(n))) o.push([n, c.name]);
    });
    return true;
  }
  if (kind === "mtype") {
    ["fighter", "wizard"].forEach(function (t) {
      var d = def(t);
      if (d) o.push([t, d.name]);
    });
    return true;
  }
  if (kind === "euid") {
    G.units.forEach(function (u) {
      if (u.dead || u.cd || u.owner === k || offT(u, k) || u.dice) return;
      if (!battleAt(u.at)) return;
      var d = def(u.def);
      if (d && d.cost <= G.gold[k])
        o.push([u.id, F[u.owner].name + " " + d.name + " at " + cells[u.at].name + " (cost " + d.cost + ")"]);
    });
    return true;
  }
  if (kind === "eat") {
    var s = {};
    G.units.forEach(function (u) {
      if (!convertible(u, k) || s[u.at]) return;
      s[u.at] = 1;
      o.push([u.at, cells[u.at].name]);
    });
    return true;
  }
  if (kind === "etype") {
    var s2 = {};
    G.units.forEach(function (u) {
      if (!convertible(u, k) || u.at !== +P.eat || s2[u.def]) return;
      s2[u.def] = 1;
      var d = def(u.def);
      o.push([u.def, d.name + " (pay " + 2 * d.cost + " each)"]);
    });
    return true;
  }
  return false;
}

FX["greed-truce"] = function (k, p) {
  if (!otherSeat(k, p.pl)) return "Pick another player.";
  var f = ensureFx();
  f.truce.push({ a: k, b: +p.pl, t: G.turn });
  log(F[k].name + " and " + F[+p.pl].name + " agree a truce this turn.");
  return "";
};
FXSPEC["greed-truce"] = ["pl"];
/* where a bribed unit goes (an adjacent space its kingdom holds, else an unclaimed one); -1 = nowhere */
function bribeDest(u, b) {
  var o = u.owner,
    fly = kw(u, "flying"),
    sea = isSeaU(u),
    opts = cells[b.at].nb.filter(function (w) {
      var z = cells[w];
      if (z.dungeon) return false;
      if (!fly && !crIs(u) && sea !== !!z.sea) return false;
      return !G.units.some(function (x) {
        return x.at === w && !x.dead && !x.cd && foe(x.owner, o);
      });
    }),
    own = opts.filter(function (w) {
      return o === 9 && crOn() ? crCor(w) : ownC(cells[w], o) || (cells[w].owner && allied(cells[w].owner, o));
    }),
    free = opts.filter(function (w) {
      return !cells[w].owner || (o === 9 && crOn());
    });
  return own.length ? own[0] : free.length ? free[0] : -1;
}
function bribeOk(k, u) {
  if (!u || u.dead || u.owner === k || offT(u, k) || u.dice || u.on || crStrong(u)) return null;
  var b = battleAt(u.at);
  if (!b || bribeDest(u, b) < 0) return null;
  return b;
}
FX["greed-bribe"] = function (k, p) {
  var ids = [].concat(p.bmu !== undefined ? p.bmu : p.euid !== undefined ? p.euid : p.uid),
    us = [],
    skipped = 0;
  ids.forEach(function (id) {
    var u = G.units.filter(function (x) {
      return x.id === +id;
    })[0];
    if (u && us.indexOf(u) < 0 && bribeOk(k, u)) us.push(u);
    else skipped++;
  });
  if (!us.length) return "Pick enemy units in a battle that have somewhere to go (an adjacent space their kingdom holds or an unclaimed one).";
  var tot = us.reduce(function (s, u) {
    return s + def(u.def).cost;
  }, 0);
  if (G.gold[k] < tot) return "You need " + tot + " gold to bribe " + us.length + " unit" + (us.length === 1 ? "" : "s") + ".";
  G.gold[k] -= tot;
  var by = {};
  us.forEach(function (u) {
    var b = battleAt(u.at),
      dest = bribeDest(u, b),
      o = u.owner,
      c = def(u.def).cost;
    setSt(u, "Bribed", G.turn);
    G.mvseq = (G.mvseq || 0) + 1;
    var mv = { s: G.mvseq, r: [b.at, dest], tp: 0 };
    u.mv = mv;
    u.at = dest;
    delete u.wait;
    carriedBy(u.id).forEach(function (x) {
      x.mv = mv;
      x.at = dest;
    });
    if (b.remote) delete b.remote[u.id];
    b.log.push(
      F[k].name + " bribes " + F[o].name + "\u2019s " + def(u.def).name + " (" + c + "g) to leave for " + cells[dest].name + ".",
    );
    by[b.at] = b;
    log(F[k].name + " bribes " + F[o].name + "\u2019s " + def(u.def).name + " away to " + cells[dest].name + " for " + c + "g.");
  });
  if (G.cfxNext) G.cfxNext.at = Object.keys(by).map(Number);
  Object.keys(by).forEach(function (n) {
    var oc = CTX;
    CTX = by[n];
    settle(by[n]);
    CTX = oc;
  });
  if (skipped) log(skipped + " unit" + (skipped === 1 ? "" : "s") + " couldn\u2019t be bribed (nowhere to go).");
  return "";
};
FXSPEC["greed-bribe"] = ["bmu"];
FX["greed-tribute"] = function (k, p) {
  var f = ensureFx(),
    n = 0,
    seen = {};
  f.lost.forEach(function (x) {
    if (x[0] === k && x[2] === G.turn && !seen[x[1]]) {
      seen[x[1]] = 1;
      n += paid(k, x[1], 5);
    }
  });
  if (!Object.keys(seen).length) return "No player has lost a battle to you this turn.";
  log(F[k].name + " collects " + n + "g in Tribute.");
  return "";
};
FXSPEC["greed-tribute"] = [];
FX["greed-plunder"] = function (k, p) {
  var f = ensureFx(),
    tot = 0,
    cap = 10,
    parts = [];
  (crOn() ? [9] : seatKs()).forEach(function (q) {
    if (q === k) return;
    var c = f.kills.m[k + "-" + q] || 0;
    if (!c) return;
    var t = paid(k, q, Math.min(c, cap - tot));
    tot += t;
  });
  if (
    !Object.keys(f.kills.m).some(function (x) {
      return x.indexOf(k + "-") === 0;
    })
  )
    return "You haven’t destroyed any units this turn.";
  log(F[k].name + " plunders " + tot + "g.");
  return "";
};
FXSPEC["greed-plunder"] = [];
FX["greed-inflation"] = function (k, p) {
  ensureFx().infl.push({ t: G.turn, by: k, left: 5 });
  log(F[k].name + " causes Inflation: the next 5 units other players buy cost 1 more.");
  return "";
};
FXSPEC["greed-inflation"] = [];
FX["greed-bulk-order"] = function (k, p) {
  ensureFx().bulk.push({ t: G.turn, k: k, left: 5 });
  log(F[k].name + " places a Bulk Order: the next 5 units cost 1g less.");
  return "";
};
FXSPEC["greed-bulk-order"] = [];
FX["greed-mercenary"] = function (k, p) {
  var at = +(p.own !== undefined ? p.own : p.at),
    t = String(p.mtype || p.type),
    c = cells[at];
  if (["fighter", "wizard"].indexOf(t) < 0) return "Pick a fighter or a wizard.";
  if (!c || c.sea || c.dungeon || !ownC(c, k)) return "Pick a land space you control.";
  addUnit(t, k, at);
  log(F[k].name + " hires a " + def(t).name + " at " + c.name + ".");
  return "";
};
FXSPEC["greed-mercenary"] = ["own", "mtype"];
FXSPEC["greed-mercenary"] = ["own", "mtype"];
FX["greed-shared-wealth"] = function (k, p) {
  seatKs().forEach(function (q) {
    G.gold[q] += q === k ? 10 : 2;
  });
  log(F[k].name + " shares wealth: +10g for them, +2g for everyone else.");
  return "";
};
FXSPEC["greed-shared-wealth"] = [];
FX["greed-treasure-broker"] = function (k, p) {
  var T = ensureTr(),
    pr = String(p.tcard || "").split(":"),
    q = +pr[0],
    i = +pr[1];
  if (!isSeat(q) || q === k || !T.hand[q][i]) return "Pick a Treasure card held by another player.";
  if (G.gold[k] < 10) return "You need 10g.";
  if (T.hand[k].length >= tmax(k)) return "Your Treasure hand is full. Sell a Treasure card first.";
  if (tDup(k, T.hand[q][i])) return "You already hold that Treasure card.";
  var e = T.hand[q].splice(i, 1)[0];
  /* the card stays in its old owner's deck so they can draw it again; the buyer's own copy leaves their deck */
  T.pile[q].push({ row: e.row });
  shuffleArr(T.pile[q]);
  T.pile[k] = T.pile[k].filter(function (c) {
    return c.row !== e.row;
  });
  G.gold[k] -= 10;
  G.gold[q] += 10;
  T.hand[k].push(e);
  tSync();
  log(F[k].name + " pays " + F[q].name + " 10g and takes " + tName(e) + ".");
  return "";
};
FXSPEC["greed-treasure-broker"] = ["tcard"];
FX["greed-black-market"] = function (k, p) {
  var q = +p.pl,
    C = ensureCards();
  if (!(isSeat(q) && q !== k && !isOff(q))) return "Pick another player.";
  C.peek = C.peek || seatArr(null);
  if (C.peek[k]) return "Finish your current Black Market pick first.";
  var d = deckById(C.deck[q]);
  if (!d || d.kind === "none" || !C.pile[q].length) return "That player has no Event cards to look at.";
  C.peek[k] = { t: q, ids: C.pile[q].slice(-3).reverse() };
  log(F[k].name + " browses the Black Market for " + F[q].name + "’s cards.");
  return "";
};
FXSPEC["greed-black-market"] = ["pl"];
function doBmPick(k, j) {
  var C = ensureCards(),
    pk = C.peek && C.peek[k];
  if (!pk) return "Nothing to pick from.";
  if (!(j >= 0 && j < pk.ids.length)) return "Pick one of the Event cards.";
  if (C.hand[k].length >= hmax(k)) return "Your Event hand is full. Discard an Event card first.";
  var id = pk.ids[j],
    q = pk.t,
    ix = C.pile[q].indexOf(id);
  C.peek[k] = null;
  if (ix < 0) {
    log(F[k].name + "’s Black Market pick is gone.");
    return "";
  }
  C.hand[k].push(id);
  bonusAdd(C, k, id);
  log(F[k].name + " copies a card from " + F[q].name + "’s deck; their deck stays as it is.");
  return "";
}
FX["greed-trade-embargo"] = function (k, p) {
  var n = 0,
    tot = 0;
  (crOn() ? [9] : seatKs()).forEach(function (q) {
    if (q === k) return;
    var c = 0;
    cells.forEach(function (z, i) {
      if (
        (q === 9 ? crCor(i) : z.owner === q) &&
        z.nb.some(function (w) {
          return cells[w].owner === k && !(q === 9 && crCor(w));
        })
      )
        c++;
    });
    if (c) {
      n++;
      tot += paid(k, q, c);
    }
  });
  log(F[k].name + " enforces a Trade Embargo and collects " + tot + "g.");
  return "";
};
FXSPEC["greed-trade-embargo"] = [];
FX["greed-land-swap"] = function (k, p) {
  var q = +p.pl,
    a = +p.mya,
    b = +p.tha,
    f = ensureFx();
  if (!(isSeat(q) && q !== k && !isOff(q))) return "Pick another player.";
  if (f.offer) return "A land swap offer is already pending.";
  if (crCor(a) || crCor(b)) return "Corrupted land can’t be traded.";
  if (!cells[a] || cells[a].owner !== k || !landFree(a))
    return "Pick an empty land space of yours (not a capital or dungeon).";
  if (!cells[b] || cells[b].owner !== q || !landFree(b)) return "Pick an empty land space of theirs.";
  f.offer = { from: k, to: q, a: a, b: b, cid: "greed-land-swap" };
  log(F[k].name + " offers " + F[q].name + " a land swap: " + cells[a].name + " for " + cells[b].name + ".");
  return "";
};
FXSPEC["greed-land-swap"] = ["pl", "mya", "tha"];
function doSwapAns(k, yes) {
  var f = ensureFx(),
    o = f.offer;
  if (!o || o.to !== k) return "There is no offer for you.";
  f.offer = null;
  if (!yes) {
    var C = ensureCards(),
      ix = C.disc[o.from].lastIndexOf(o.cid);
    if (ix >= 0) {
      C.disc[o.from].splice(ix, 1);
      C.hand[o.from].push(o.cid);
    }
    log(F[k].name + " declines the land swap; the card returns to " + F[o.from].name + ".");
    return "";
  }
  if (!landFree(o.a) || !landFree(o.b) || cells[o.a].owner !== o.from || cells[o.b].owner !== o.to) {
    log("The land swap is no longer possible.");
    return "";
  }
  give(o.a, o.to);
  give(o.b, o.from);
  G.cfx = {
    t: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    cid: "greed-land-swap",
    k: o.from,
    at: [o.a, o.b],
    sac: [],
    q: { a: o.a, b: o.b, pl: o.to },
    acc: 1,
  };
  log(F[k].name + " accepts: " + cells[o.a].name + " and " + cells[o.b].name + " swap hands.");
  return "";
}
/* enemy units you could buy out, grouped by space and type: [{key, at, def, n, cost}] */
function tkGroups(k) {
  var by = {},
    out = [];
  G.units.forEach(function (u) {
    if (!convertible(u, k) || !cells[u.at]) return;
    var sv = acting;
    acting = k;
    var h = hidU(u);
    acting = sv;
    if (h) return;
    var key = u.at + "|" + u.def;
    if (!by[key]) {
      by[key] = { key: key, at: u.at, def: u.def, n: 0, cost: 2 * def(u.def).cost };
      out.push(by[key]);
    }
    by[key].n++;
  });
  return out;
}
FX["greed-hostile-takeover"] = function (k, p) {
  var want = p.tkn || {},
    groups = tkGroups(k),
    chosen = [],
    cost = 0,
    total = 0;
  Object.keys(want).forEach(function (key) {
    var n = Math.floor(+want[key] || 0);
    if (n < 1) return;
    var g = groups.filter(function (x) {
      return x.key === key;
    })[0];
    if (!g || n > g.n) return;
    chosen.push({ g: g, n: n });
    cost += g.cost * n;
    total += n;
  });
  if (!total) return "Pick the units you want to buy out.";
  if (crOn() && total > CRTAKE) return "In Corruption this card buys at most " + CRTAKE + " units.";
  if (G.cfxNext)
    G.cfxNext.at = chosen.map(function (c) {
      return c.g.at;
    });
  if (G.gold[k] < cost) return "You need " + cost + " gold.";
  G.gold[k] -= cost;
  chosen.forEach(function (c) {
    G.units
      .filter(function (u) {
        return convertible(u, k) && u.at === c.g.at && u.def === c.g.def;
      })
      .slice(0, c.n)
      .forEach(function (u) {
        u.owner = k;
        u.on = 0;
        /* bought back from a Watcher or Possession for good */
        delete u.pso;
        delete u.pst;
        delete u.psw;
        delete u.crg;
        delete u.cmd;
      });
    log(
      F[k].name +
        " buys out " +
        c.n +
        " " +
        def(c.g.def).name +
        (c.n === 1 ? "" : "s") +
        " at " +
        cells[c.g.at].name +
        " for " +
        c.g.cost * c.n +
        "g.",
    );
  });
  return "";
};
FXSPEC["greed-hostile-takeover"] = ["tkn"];
FX["greed-embezzlement"] = function (k, p) {
  if (crOn()) {
    log(F[k].name + " embezzles " + paid(k, 9, 5) + "g from " + F[9].name + ".");
    return "";
  }
  var others = seatKs().filter(function (x) {
    return x !== k && !isOff(x);
  });
  if (!others.length) return "There is nobody to steal from.";
  var mx = Math.max.apply(
    null,
    others.map(function (q) {
      return G.gold[q] || 0;
    }),
  );
  if (!(mx > 0)) return "No other kingdom has any gold to steal.";
  var q = others.filter(function (x) {
      return (G.gold[x] || 0) === mx;
    })[0],
    t = paid(k, q, 5);
  log(F[k].name + " embezzles " + t + "g from " + F[q].name + ".");
  return "";
};
FXSPEC["greed-embezzlement"] = [];
FX["greed-interest"] = function (k, p) {
  var g = Math.floor(G.gold[k] * 0.1);
  G.gold[k] += g;
  log(F[k].name + " earns " + g + "g of Interest.");
  return "";
};
FXSPEC["greed-interest"] = [];
FX["greed-market-crash"] = function (k, p) {
  var f = ensureFx();
  if (f.crash === G.turn) return "The market has already crashed this turn.";
  f.crash = G.turn;
  if (PH[G.ph] === "Income") {
    seatKs().forEach(function (q) {
      G.gold[q] -= Math.min(G.gold[q], Math.ceil((f.last[q] || 0) * 0.1));
    });
  }
  log(F[k].name + " crashes the market: everyone’s income is cut by 10% this turn.");
  return "";
};
FXSPEC["greed-market-crash"] = [];
function pendingUI(X, k) {
  var C = ensureCards(),
    f = G.fx || {},
    pk = C.peek && C.peek[k];

  var o = f.offer;
  if (o && o.to === k) {
    var bx2 = mk("div", null, "crd");
    bx2.appendChild(mk("b", "Land swap offer"));
    bx2.appendChild(mk("div", F[o.from].name + " offers " + cells[o.a].name + " for your " + cells[o.b].name + "."));
    var rw = mk("div", null, "row"),
      y = mk("button", "Accept"),
      n = mk("button", "Decline");
    y.type = n.type = "button";
    y.addEventListener("click", function () {
      perform({ a: "swapans", yes: true });
    });
    n.addEventListener("click", function () {
      perform({ a: "swapans", yes: false });
    });
    rw.appendChild(y);
    rw.appendChild(n);
    bx2.appendChild(rw);
    X.appendChild(bx2);
  } else if (o && o.from === k)
    X.appendChild(mk("p", "Waiting for " + F[o.to].name + " to answer your land swap offer…", "hint"));
}
