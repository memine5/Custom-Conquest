/* ===== Premonition window ===== */
var PEND_MS = 5000,
  UNDO = null,
  pendSeen = { tok: 0, t: 0 };
function counterNeeded(k) {
  var C = ensureCards();
  return seatKs().some(function (s) {
    if (s === k) return false;
    var d = deckById(C.deck[s]);
    return d && (d.kind === "chaos" || d.id === "fate");
  });
}
function homeIdx(o) {
  if (!G || !o) return -1;
  var c0 = cells.findIndex(function (c) {
    return c.cap === o;
  });
  if (c0 >= 0 && cells[c0].owner === o) return c0;
  var ref = c0 >= 0 ? cells[c0].p : null,
    best = -1,
    bd = 1e9;
  function pick(list) {
    list.forEach(function (n) {
      var d = ref ? Math.hypot(cells[n].p[0] - ref[0], cells[n].p[1] - ref[1]) : 0;
      if (d < bd) {
        bd = d;
        best = n;
      }
    });
  }
  try {
    pick(myCastleSpaces(o));
  } catch (e) {}
  if (best >= 0) return best;
  var own = [];
  cells.forEach(function (c, i) {
    if (c.owner === o && !c.sea && !c.dungeon) own.push(i);
  });
  pick(own);
  return best >= 0 ? best : c0;
}
var FXF = [
  "at",
  "hp",
  "dead",
  "def",
  "owner",
  "alertT",
  "el",
  "ward",
  "wardT",
  "fl",
  "rv",
  "st",
  "hid",
  "left",
];
function fxSnap() {
  var m = {};
  (G.units || []).forEach(function (u) {
    m[u.id] = FXF.map(function (f) {
      var v = u[f];
      return v && typeof v === "object" ? JSON.stringify(v) : v;
    });
  });
  return {
    u: m,
    o: cells.map(function (c) {
      return c.owner;
    }),
  };
}
function fxDiff(sn) {
  var out = [];
  function add(n) {
    if (n != null && n >= 0 && cells[n] && out.indexOf(n) < 0) out.push(n);
  }
  (G.units || []).forEach(function (u) {
    var o = sn.u[u.id];
    if (!o) {
      add(u.at);
      return;
    }
    var ch = false;
    for (var i = 0; i < FXF.length; i++) {
      var f = FXF[i],
        v = u[f];
      v = v && typeof v === "object" ? JSON.stringify(v) : v;
      if (v !== o[i] && f !== "left") {
        ch = true;
        break;
      }
    }
    if (ch) {
      add(u.at);
      if (o[0] !== u.at) add(o[0]);
    }
  });
  Object.keys(sn.u).forEach(function (id) {
    if (
      !G.units.some(function (u) {
        return String(u.id) === id;
      })
    )
      add(sn.u[id][0]);
  });
  cells.forEach(function (c, i) {
    if (sn.o[i] !== c.owner) add(i);
  });
  return out.slice(0, 12);
}
function annCard(k, cid, force) {
  if (!G || !cid) return;
  if (secretCard(cid) && !force) {
    if (G.csel && G.csel.k === k) G.csel = null;
    G.cfxNext = null;
    return;
  }
  try {
    var nx = G.cfxNext && G.cfxNext.cid === cid ? G.cfxNext : null,
      ca = homeIdx(k);
    G.cfx = {
      t: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      cid: cid,
      k: k,
      at: nx && nx.at.length ? nx.at : ca >= 0 ? [ca] : [],
      aff: nx && nx.aff ? nx.aff : [],
      sac: nx ? nx.sac : [],
      q: nx ? nx.q : {},
      grp: nx ? nx.grp : null,
      x: nx ? nx.x : null,
      tier: nx && nx.tier ? nx.tier : 0,
    };
    if (nx && nx.g0) {
      var gl = [],
        gw = [],
        gd = {};
      seatKs().forEach(function (o) {
        if (o === k) return;
        var d = (G.gold[o] || 0) - (nx.g0[o] || 0);
        if (d < 0) {
          gl.push(o);
          gd[o] = -d;
        } else if (d > 0) gw.push(o);
      });
      G.cfx.gl = gl;
      G.cfx.gw = gw;
      G.cfx.gd = gd;
    }
    G.cfxNext = null;
  } catch (e) {}
  var cs = G.csel;
  G.cp = {
    t: cs && cs.k === k && cs.cid === cid ? cs.t : Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    k: k,
    cid: cid,
  };
  if (cs && cs.k === k) G.csel = null;
}
function wrapPlay(k, it, fn) {
  var C = ensureCards(),
    L = it.src === "th" ? (C.th && C.th[k]) || [] : C.hand[k],
    cid = L[+it.i],
    c = cid && cardById(cid);
  if (!c || !counterNeeded(k)) {
    var e0 = fn();
    if (!e0 && c) annCard(k, cid);
    return e0;
  }
  var snap = {
      g: JSON.stringify(G),
      o: cells.map(function (z) {
        return z.owner;
      }),
      logs: logs.slice(),
    },
    e = fn();
  if (e) return e;
  annCard(k, cid);
  var tok = Date.now() + Math.random();
  UNDO = snap;
  G.pend = {
    k: k,
    cid: cid,
    src: it.src || "",
    name: secretCard(cid) ? "a hidden card" : c.name,
    hid: secretCard(cid) ? 1 : 0,
    until: Date.now() + PEND_MS,
    tok: tok,
  };
  setTimeout(function () {
    endPend(tok);
  }, PEND_MS + 150);
  return "";
}
var PENDLOG = [],
  PREPLAY = 0;
function endPend(tok) {
  if (G && G.pend && G.pend.tok === tok) {
    G.pend = null;
    UNDO = null;
    PENDLOG = [];
    commit();
  }
}
function doCounter(k) {
  var pd = G.pend;
  if (!pd) return "There is nothing to counter.";
  if (k === pd.k) return "You can’t counter your own Event card.";
  var C0 = ensureCards();
  if (C0.hand[k].indexOf("fate-counterspell") < 0) return "You don’t have a Premonition in hand.";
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
    nm = pd.name,
    was = ctrAt(cid, pk);
  G = JSON.parse(u.g);
  u.o.forEach(function (o, n) {
    cells[n].owner = o;
  });
  logs = u.logs;
  var C = ensureCards(),
    L = src === "th" ? (C.th && C.th[pk]) || [] : C.hand[pk],
    j = L.indexOf(cid);
  if (j >= 0) L.splice(j, 1);
  if (src !== "th") C.disc[pk].push(cid);
  var h2 = C.hand[k].indexOf("fate-counterspell");
  if (h2 >= 0) {
    C.hand[k].splice(h2, 1);
    C.disc[k].push("fate-counterspell");
  }
  G.pend = null;
  G.cfxNext = { cid: "fate-counterspell", at: was, sac: [], q: { vic: cid } };
  annCard(k, "fate-counterspell");
  log(F[k].name + "’s Premonition cancels " + F[pk].name + "’s " + nm + " and undoes its effects.");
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
function csRem() {
  var pd = G && G.pend;
  if (!pd) return 0;
  if (NET.role !== "guest" && !UNDO) {
    G.pend = null;
    return 0;
  }
  if (pendSeen.tok !== pd.tok) {
    pendSeen = { tok: pd.tok, t: Date.now() };
  }
  return Math.max(0, PEND_MS - (Date.now() - pendSeen.t));
}
function csSeat() {
  return NET.role === "guest" ? NET.seat : multi() ? 1 : acting;
}
var PENDON = false;
function renderPend() {
  var old = document.getElementById("pendbar");
  if (old) old.remove();
  if (!G) return;
  var rem = csRem(),
    pd = G.pend,
    me = csSeat(),
    cw = crCtrWin(),
    live = cw ? crCtrCards(me).length > 0 : !!pd && rem > 0 && pd.k !== me;
  if (cw) rem = cw.rem;
  var hbar = document.getElementById("handbar");
  if (hbar) hbar.classList.toggle("hcs", live && (!!cw || !!hbar.querySelector(".hcard.arcs")));
  Array.prototype.forEach.call(document.querySelectorAll('#handbar .hcard[data-cs="1"]'), function (d) {
    if (d.classList.contains("arcs") && !live) {
      d.remove();
      return;
    }
    var b = d.querySelector(".hb button");
    d.classList.toggle("cslive", live);
    if (b) {
      b.disabled = !live;
      b.textContent = live ? "\u26a1 Counter " + Math.ceil(rem / 1000) + "s" : "Counter";
      b.title = live ? (cw ? "Stop " + CRSPELL[cw.id].n : "Cancel " + F[pd.k].name + "\u2019s " + pd.name) : crOn() ? "Lights up when the god casts a surprise spell" : "Lights up when another player plays an Event card";
    }
  });
}
setInterval(function () {
  try {
    /* the countdown on Counter cards: only while a card can be countered, and once more to clear it */
    if (perfGame() && (G.pend || CRCW || PENDON)) {
      PENDON = !!(G.pend || crCtrWin());
      renderPend();
    }
  } catch (e) {}
}, 250);
