/* ===== Fate deck effects ===== */
function rw(u, f) {
  var m = rwGet(u);
  if (m === "min" && priClean(u)) m = null;
  if (m) return m === "max" ? f : 1;
  return 1 + Math.floor(Math.random() * f);
}
function fatedAt(n) {
  return ((G.fx && G.fx.fated) || []).some(function (f) {
    return f.at === n && (f.t === G.turn || f.t === G.turn - 1);
  });
}
function snapBattle(b) {
  return {
    nid: G.nid,
    round: b.round,
    units: JSON.parse(
      JSON.stringify(
        G.units.filter(function (u) {
          return u.at === b.at || (b.remote && b.remote[u.id] !== undefined);
        }),
      ),
    ),
  };
}
function hopBack(b) {
  var s = b.snap;
  G.units = G.units.filter(function (u) {
    return !(u.id >= s.nid && u.at === b.at);
  });
  s.units.forEach(function (c) {
    var u = G.units.filter(function (x) {
      return x.id === c.id;
    })[0];
    if (u) {
      Object.keys(u).forEach(function (q) {
        delete u[q];
      });
      Object.keys(c).forEach(function (q) {
        u[q] = c[q];
      });
    } else G.units.push(c);
  });
  b.round = s.round;
  b.done = false;
  b.snap = null;
}

function doOmenPick(k, j) {
  var C = ensureCards(),
    om = C.omen && C.omen[k];
  if (!om) return "Nothing to pick from.";
  if (!(j >= 0 && j < om.ids.length)) return "Pick one of the Event cards.";
  if (C.hand[k].length >= hmax(k)) return "Your Event hand is full. Discard an Event card first.";
  var id = om.ids[j],
    ix = C.pile[k].lastIndexOf(id);
  C.omen[k] = null;
  if (ix >= 0) {
    C.pile[k].splice(ix, 1);
    C.hand[k].push(id);
    log(F[k].name + " draws an Event card chosen with Omen; the rest stay in order.");
  }
  return "";
}
FX["fate-reroll"] = function (k, p) {
  var C = ensureCards(),
    n = C.hand[k].length + 1;
  C.disc[k] = C.disc[k].concat(C.hand[k]);
  C.hand[k] = [];
  var g = drawFor(k, n);
  log(F[k].name + " rerolls their hand: discards " + n + " (Reroll included), draws " + g + ".");
  return "";
};
FXSPEC["fate-reroll"] = [];
FX["fate-favoured"] = function (k, p) {
  var b = battleAt(+p.bbat);
  if (!b || b.sides.indexOf(k) < 0) return "Pick a battle you are in.";
  b.fav = b.fav || {};
  b.fav[k] = 1;
  b.log.push(F[k].name + " is Favoured: missed attacks are rerolled for 1 combat round.");
  log(F[k].name + " is Favoured.");
  return "";
};
FXSPEC["fate-favoured"] = ["bbat"];
FX["fate-unlucky"] = function (k, p) {
  var b = battleAt(+p.bbat),
    q = +p.bpl;
  if (!b || b.sides.indexOf(k) < 0) return "Pick a battle you are in.";
  if (q === k || b.sides.indexOf(q) < 0 || !foeSide(q, k, b.at)) return "Pick an enemy in that battle.";
  b.unl = b.unl || {};
  b.unl[q] = 1;
  b.log.push(F[q].name + " is Unlucky: their hits are rerolled for 1 combat round.");
  log(F[k].name + " curses " + F[q].name + " with bad luck.");
  return "";
};
FXSPEC["fate-unlucky"] = ["bbat", "bpl"];
FX["fate-scry"] = function (k, p) {
  var q = +p.pl,
    C = ensureCards();
  if (!otherSeat(k, q)) return "Pick another player.";
  C.scry = C.scry || seatArr(null);
  C.scry[k] = { t: q, ids: C.hand[q].slice() };
  log(F[k].name + " scries " + F[q].name + "’s hand.");
  return "";
};
FXSPEC["fate-scry"] = ["pl"];
FX["fate-counterspell"] = function (k, p) {
  return "Premonition is used from your hand: press the Premonition button that appears for 5 seconds after another player plays an Event card.";
};
FXSPEC["fate-counterspell"] = [];
FX["fate-omen"] = function (k, p) {
  var C = ensureCards(),
    ids = [];
  for (var j = C.pile[k].length - 1; j >= 0 && ids.length < 5; j--) {
    var c = cardById(C.pile[k][j]);
    if (c && c.deck === "fate") ids.push(c.id);
  }
  if (!ids.length) return "There are no Fate cards in your draw pile.";
  C.omen = C.omen || seatArr(null);
  C.omen[k] = { ids: ids };
  log(F[k].name + " studies an Omen.");
  return "";
};
FXSPEC["fate-omen"] = [];
function unrOk(u, k) {
  return !!(
    u &&
    !u.dead &&
    !u.cd &&
    u.owner !== k &&
    !offT(u, k) &&
    !allied(u.owner, k) &&
    !hidU(u) &&
    !crStrong(u) &&
    u.moved &&
    u.orgT === G.turn &&
    u.org != null &&
    u.org !== u.at &&
    cells[u.org]
  );
}
FX["fate-unravel"] = function (k, p) {
  var at = +p.uat,
    g = G.units.filter(function (u) {
      return u.at === at && unrOk(u, k);
    });
  if (!g.length) return "Pick a space with enemy units that moved this turn.";
  var segs = {},
    n = 0;
  g.forEach(function (u) {
    var o = u.org;
    if (!segs[o]) {
      G.mvseq = (G.mvseq || 0) + 1;
      segs[o] = { s: G.mvseq, r: [at, o], tp: 0, ug: 1 };
    }
    u.mv = segs[o];
    u.at = o;
    u.left = 0;
    setSt(u, "Unravelled", G.turn);
    n++;
    carriedBy(u.id).forEach(function (c) {
      c.mv = segs[o];
      c.at = o;
      c.left = 0;
      setSt(c, "Unravelled", G.turn);
    });
  });
  var dests = Object.keys(segs).map(function (o) {
    return cells[+o].name;
  });
  log(
    F[k].name +
      " unravels " +
      F[g[0].owner].name +
      "\u2019s move: " +
      n +
      " unit" +
      (n === 1 ? "" : "s") +
      " at " +
      cells[at].name +
      " snap back to " +
      dests.join(", ") +
      " and can\u2019t move again this turn.",
  );
  return "";
};
FXSPEC["fate-unravel"] = ["uat"];
FX["fate-rewrite"] = function (k, p) {
  var u = unitById(p.auid),
    m = String(p.hl);
  if (!u || u.dead || u.dice || hidU(u) || neut(u) || crMate(u, k)) return "Pick a unit.";
  if (m !== "max" && m !== "min") return "Pick highest or lowest.";
  setSt(u, m === "max" ? "Favoured" : "Jinxed", 0, { rw: m });
  log(
    F[k].name +
      " rewrites fate: every die of " +
      F[u.owner].name +
      "’s " +
      def(u.def).name +
      "’s next roll will land on its " +
      (m === "max" ? "highest" : "lowest") +
      " value.",
  );
  return "";
};
FXSPEC["fate-rewrite"] = ["auid", "hl"];
FX["fate-fated-ground"] = function (k, p) {
  var n = +p.own,
    c = cells[n];
  if (!c || c.owner !== k || c.sea || c.dungeon) return "Pick a land space you control.";
  if (crCor(n)) return "That space is corrupted already.";
  var f = ensureFx();
  f.fated = f.fated || [];
  f.fated.push({ at: n, t: G.turn });
  log(F[k].name + "’s " + c.name + (crOn() ? " can’t be corrupted" : " can’t be captured") + " until the end of next turn.");
  return "";
};
FXSPEC["fate-fated-ground"] = ["own"];
FX["fate-reversal-of-fortune"] = function (k, p) {
  var f = ensureFx();
  f.rvall = f.rvall || {};
  f.rvall[k] = { t: G.turn, ph: G.ph };
  crExpose(null);
  log(F[k].name + " reverses fortune: every hidden unit is revealed to them this turn.");
  return "";
};
FXSPEC["fate-reversal-of-fortune"] = [];
var MVREC = null,
  MVREPLAY = 0,
  MVRESET = 0,
  MVRECQ = 0,
  AI0 = null;
function mvRecStart() {
  try {
    MVREC = {
      t: G.turn,
      base: JSON.stringify(G),
      own: cells.map(function (c) {
        return c.owner;
      }),
      acts: [],
    };
  } catch (e) {
    MVREC = null;
  }
}
function mvRewind(k) {
  var R = MVREC;
  if (!R || !AI0 || R.t !== G.turn) return null;
  if (
    !R.acts.some(function (a) {
      return a.s === k && a.it.a === "move";
    })
  )
    return "None of your units have moved this phase.";
  var pre = {};
  G.units.forEach(function (u) {
    if (!u.dead) pre[u.id] = u.at;
  });
  var oseq = G.mvseq || 0,
    cfx = G.cfxNext,
    keepLog = logs.slice(),
    base;
  try {
    base = JSON.parse(R.base);
  } catch (e) {
    return null;
  }
  Object.keys(G).forEach(function (x) {
    delete G[x];
  });
  Object.keys(base).forEach(function (x) {
    G[x] = base[x];
  });
  R.own.forEach(function (o, i) {
    if (cells[i]) cells[i].owner = o;
  });
  MVREPLAY = 1;
  var sa = acting,
    mr = Math.random;
  try {
    R.acts.forEach(function (a) {
      if (a.s === k && a.it.a === "move") return;
      var q = a.r.slice();
      Math.random = function () {
        return q.length ? q.shift() : mr();
      };
      acting = a.s;
      try {
        AI0(a.f, JSON.parse(JSON.stringify(a.it)));
      } catch (e) {}
    });
  } finally {
    Math.random = mr;
    acting = sa;
    MVREPLAY = 0;
  }
  logs.length = 0;
  keepLog.forEach(function (l) {
    logs.push(l);
  });
  G.mvseq = Math.max(G.mvseq || 0, oseq);
  var C = ensureCards(),
    hi = C.hand[k].indexOf("fate-rewind");
  if (hi >= 0) C.hand[k].splice(hi, 1);
  C.disc[k].push("fate-rewind");
  var segs = {},
    dst = [],
    n = 0;
  G.units.forEach(function (u) {
    if (u.owner !== k || u.dead) return;
    var w = pre[u.id];
    if (w === undefined || w === u.at) return;
    n++;
    var key = w + ">" + u.at;
    if (!segs[key]) {
      G.mvseq = (G.mvseq || 0) + 1;
      segs[key] = { s: G.mvseq, r: [w, u.at], tp: 0, ug: 1 };
      if (dst.indexOf(u.at) < 0) dst.push(u.at);
    }
    u.mv = segs[key];
  });
  if (cfx) {
    cfx.at = dst.length ? dst : cfx.at;
    G.cfxNext = cfx;
  }
  MVRESET = 1;
  log(
    F[k].name +
      " has seen how this ends: everything their moves caused this phase is undone, and their units can move again.",
  );
  return "";
}
FX["fate-rewind"] = function (k, p) {
  if (PH[G.ph] !== "Move") return "Play Future sight during the Move phase.";
  var rr = mvRewind(k);
  if (rr !== null) return rr;
  var sn = G.mvsnap;
  if (!sn || sn.t !== G.turn) return "There are no moves to undo yet.";
  var segs = {},
    n = 0;
  G.units.forEach(function (u) {
    if (u.owner !== k || u.dead) return;
    var o = sn.u[u.id];
    if (!o || (u.at === o[0] && !u.moved)) return;
    if (u.at !== o[0]) {
      var key = u.at + ">" + o[0];
      if (!segs[key]) {
        G.mvseq = (G.mvseq || 0) + 1;
        segs[key] = { s: G.mvseq, r: [u.at, o[0]], tp: 0, ug: 1 };
      }
      u.mv = segs[key];
      u.at = o[0];
    }
    u.left = o[1];
    u.on = o[2];
    if (o[3]) setSt(u, "Blinded", 0);
    else clrSt(u, "Blinded");
    u.moved = false;
    n++;
  });
  if (!n) return "None of your units have moved this phase.";
  log(
    F[k].name +
      " has seen how this ends: " +
      n +
      (n === 1 ? " unit returns" : " units return") +
      " to where they started the Move phase and can move again.",
  );
  return "";
};
FXSPEC["fate-rewind"] = [];
try {
  AI0 = applyIntent;
  applyIntent = function (from, it) {
    if (MVRECQ && G && PH[G.ph] === "Move" && !MVREPLAY) {
      MVRECQ = 0;
      mvRecStart();
    }
    if (
      MVREPLAY ||
      !MVREC ||
      !G ||
      G.turn !== MVREC.t ||
      PH[G.ph] !== "Move" ||
      !it ||
      it.a === "next" ||
      it.a === "ready"
    )
      return AI0.apply(this, arguments);
    var seat = from || +it.as || acting,
      rs = [],
      mr = Math.random,
      itc = null;
    try {
      itc = JSON.parse(JSON.stringify(it));
    } catch (e) {}
    Math.random = function () {
      var v = mr();
      rs.push(v);
      return v;
    };
    var e;
    try {
      e = AI0.apply(this, arguments);
    } finally {
      Math.random = mr;
    }
    if (MVRESET) {
      MVRESET = 0;
      if (!e) mvRecStart();
    } else if (!e && itc && MVREC) MVREC.acts.push({ f: from, s: seat, it: itc, r: rs });
    return e;
  };
} catch (e) {}
FX["fate-future-sight"] = function (k, p) {
  var n = +p.dun,
    gs = G.units.filter(function (u) {
      return u.at === n && u.owner === 9 && !u.dead;
    });
  if (!cells[n] || !cells[n].dungeon || !gs.length) return "Pick a dungeon.";
  gs.forEach(function (u) {
    u.seen = u.seen || [];
    if (u.seen.indexOf(k) < 0) u.seen.push(k);
  });
  log(F[k].name + " glimpses the guardians of " + cells[n].name + ".");
  return "";
};
FXSPEC["fate-future-sight"] = ["dun"];
FX["fate-expedite-profit"] = function (k, p) {
  var g = Math.floor(income(k) / 2);
  if (!g) return "You have no income to take from.";
  var f = ensureFx();
  f.expd = f.expd || seatArr(0);
  f.expd[k] += g;
  G.gold[k] += g;
  log(F[k].name + " expedites profit: +" + g + "g now, and their next income is " + g + "g lower.");
  return "";
};
FXSPEC["fate-expedite-profit"] = [];
FX["fate-dimension-hop"] = function (k, p) {
  var b = battleAt(+p.bbat);
  if (!b || b.sides.indexOf(k) < 0) return "Pick a battle you are in.";
  if (!b.snap) return "A round of combat must have been fought in that battle first.";
  hopBack(b);
  b.log.push("— Dimension hop: the last round is undone and fought again. —");
  log(F[k].name + " hops dimensions at " + cells[b.at].name + ".");
  fightRound(b);
  return "";
};
FXSPEC["fate-dimension-hop"] = ["bbat"];
FX["fate-recall"] = function (k, p) {
  var at = +p.gat,
    g = needGrp(k, at),
    capc = cells.findIndex(function (c) {
      return c.cap === k;
    });
  if (!g) return "Pick a space with your units.";
  if (capc < 0) return "You have no capital.";
  g = g.filter(function (u) {
    return !isSeaU(u);
  });
  if (!g.length) return "That group has no land units.";
  if (at === capc) return "That group is already at your capital.";
  if (
    G.units.some(function (u) {
      return u.at === capc && !u.dead && u.owner !== k;
    })
  )
    return "Enemy units hold your capital.";
  g.forEach(function (u) {
    u.at = capc;
    u.on = 0;
  });
  var b = battleAt(at);
  if (b) {
    var oc = CTX;
    CTX = b;
    settle(b);
    CTX = oc;
  }
  log(F[k].name + " recalls " + g.length + " unit" + (g.length === 1 ? "" : "s") + " to their capital.");
  return "";
};
FXSPEC["fate-recall"] = ["gat"];
