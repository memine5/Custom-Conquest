/* ===== Auto lock-in, conceding, and spectators ===== */
/* ---- auto lock-in: a toggle next to the lock-in button; the seat is locked in for every phase until it is switched off ---- */
var AUTOT = 0;
function autoReadyNow() {
  if (!G || !multi() || (G.win && G.win.over) || !G.autoLock) return;
  G.ready = G.ready || {};
  var ch = false;
  humanSeats().forEach(function (k) {
    if (
      G.autoLock[k] &&
      !G.ready[k] &&
      !(crGpSeat(k) && crPartOwed()) &&
      !(G.battles || []).some(function (b) {
        return !b.done && b.pk;
      })
    ) {
      G.ready[k] = true;
      ch = true;
    }
  });
  if (ch) autoSchedule();
}
/* when everybody is locked in (some by hand, some automatically) the phase moves on after a short beat */
function autoSchedule() {
  if (NET.role === "guest") return;
  clearTimeout(AUTOT);
  AUTOT = setTimeout(function () {
    if (!G || NET.role === "guest") return;
    var need = humanSeats();
    if (
      need.length &&
      need.every(function (k) {
        return G.ready && G.ready[k];
      })
    ) {
      checkReady();
      autoReadyNow();
      commit();
    }
  }, 1200);
}
function doAutoLock(k, on) {
  if (!multi()) return "Auto lock-in is for online games.";
  G.autoLock = G.autoLock || {};
  G.autoLock[k] = !!on;
  if (on) autoReadyNow();
  else if (G.ready && G.ready[k]) G.ready[k] = false;
  return "";
}
/* ---- conceding: the kingdom is out, its units stay behind as neutral guards, and the player keeps watching ---- */
function doConcede(k) {
  if (!multi()) return "Conceding is for online games.";
  if (!isSeat(k) || isOff(k)) return "";
  G.off = G.off || seatArr(false);
  G.off[k] = true;
  G.units.forEach(function (u) {
    if (u.owner === k && !u.dead) {
      u.owner = 9;
      u.hid = false;
    }
  });
  cells.forEach(function (c) {
    if (c.owner === k) c.owner = 0;
  });
  G.ally = (G.ally || []).filter(function (p) {
    return p[0] !== k && p[1] !== k;
  });
  G.allyReq = (G.allyReq || []).filter(function (r) {
    if (r.f !== k && r.to !== k) return true;
    if (r.f !== k) allyRefund(r);
    return false;
  });
  if (G.ready) delete G.ready[k];
  if (G.autoLock) delete G.autoLock[k];
  (G.battles || []).forEach(function (b) {
    if (!b.done)
      try {
        b.sides = sidesOf(b);
      } catch (e) {}
  });
  log(F[k].name + " concedes. Their units stay behind as neutral guards.");
  if (!crChKeeps(k)) {
    /* the host keeps hosting (the game runs on their computer) and watches like any spectator */
    if (k === 1) NET.spec = true;
    else seatToSpec(k);
  }
  var left = actSeats();
  if (left.length === 1) {
    if (!G.win) G.win = { m: {}, over: null };
    if (!G.win.over) winEnd(left[0], "is the last kingdom standing.", "last");
  }
  try {
    seatsChanged();
  } catch (e) {}
  checkReady();
  return "";
}
/* the player of kingdom k has no kingdom any more and watches */
function seatToSpec(k) {
  var c = NET.conns && NET.conns[k],
    nm = (NET.seats[k] && NET.seats[k].n) || "";
  NET.conns[k] = null;
  NET.seats[k] = null;
  if (NET.away && NET.away[k]) {
    clearTimeout(NET.away[k].t);
    delete NET.away[k];
  }
  if (c) {
    c.__seat = 0;
    hostSpec(c, nm);
  }
}
/* ---- vote to end the game early: every kingdom still playing (human) has to agree; the leader on spaces then gold is the winner ---- */
function voters() {
  return humanSeats().filter(function (k) {
    return !isOff(k);
  });
}
function endVoteCheck() {
  if (!G || !G.endVote || (G.win && G.win.over)) return;
  var vs = voters();
  if (!vs.length) return;
  if (
    !vs.every(function (k) {
      return G.endVote[k];
    })
  )
    return;
  if (!G.win) G.win = { m: {}, over: null };
  var ks = actSeats(),
    sc = ks
      .map(function (k) {
        return {
          k: k,
          n: spaceScore(k),
          g: G.gold[k],
        };
      })
      .sort(function (a, b) {
        return b.n - a.n || b.g - a.g;
      });
  winEnd(sc[0].k, "most points when everyone agreed to end the game (" + pts(sc[0].n) + " points, " + sc[0].g + "g).", "vote");
}
function doEndVote(k, on) {
  if (!multi()) return "Voting is for online games.";
  if (!isSeat(k) || isOff(k)) return "";
  if (G.win && G.win.over) return "The game is over.";
  G.endVote = G.endVote || {};
  if (on) {
    if (!G.endVote[k]) log(F[k].name + " votes to end the game now.");
    G.endVote[k] = true;
  } else {
    if (G.endVote[k]) log(F[k].name + " takes back their vote to end the game.");
    delete G.endVote[k];
  }
  endVoteCheck();
  return "";
}
/* a kingdom that is out is never waited on, and a watching host sees the whole map */
(function () {
  var hs0 = humanSeats;
  humanSeats = function () {
    return hs0.apply(this, arguments).filter(function (k) {
      return !isOff(k);
    });
  };
  var fg0 = fogged;
  fogged = function () {
    if (NET.spec) return false;
    return fg0.apply(this, arguments);
  };
})();
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "autolock") return doAutoLock(from || +it.as || acting, !!it.on);
    if (G && it && it.a === "concede") {
      var ce = doConcede(from || +it.as || acting);
      endVoteCheck();
      return ce;
    }
    if (G && it && it.a === "endvote") return doEndVote(from || +it.as || acting, !!it.on);
    return a0.apply(this, arguments);
  };
  var np0 = nextPhase;
  nextPhase = function () {
    var r = np0.apply(this, arguments);
    try {
      autoReadyNow();
    } catch (e) {}
    return r;
  };
})();
/* ---- spectators ---- */
/* not a kingdom number (1 to 8, and 9 for the neutral side) */
var SPECSEAT = 12;
function hostSpec(c, name) {
  NET.specs = NET.specs || [];
  c.__spec = true;
  c.__sname = name || "Guest";
  if (NET.specs.indexOf(c) < 0) NET.specs.push(c);
  c.__z = null;
  c.__seat = 0;
  c.__free = null;
  var msg = { t: "spec" };
  if (G && !NET.lobby) {
    msg.map = exportMap();
    msg.st = snapshot(SPECSEAT);
    msg.lib = LIB;
  }
  try {
    c.send(msg);
  } catch (e) {}
  if (c.__spcl) return;
  c.__spcl = true;
  c.on &&
    c.on("close", function () {
      NET.specs = (NET.specs || []).filter(function (x) {
        return x !== c;
      });
    });
}
(function () {
  var s0 = snapshot;
  snapshot = function (k) {
    if (k !== SPECSEAT) return s0.apply(this, arguments);
    /* a spectator sees the whole map and every battle, but nobody's cards, hidden units, traps or plans */
    var f0 = G && G.fogOn,
      h0 = G && G.hideUnits,
      r;
    if (G) {
      G.fogOn = false;
      G.hideUnits = false;
    }
    try {
      r = s0.apply(this, arguments);
    } finally {
      if (G) {
        G.fogOn = f0;
        G.hideUnits = h0;
      }
    }
    try {
      var cs = r.G.cards;
      seatKs().forEach(function (q) {
        if (cs.hand) cs.hand[q] = [];
        if (cs.th) cs.th[q] = [];
        if (cs.thr) cs.thr[q] = [];
      });
    } catch (e) {}
    return r;
  };
  var b0 = broadcast;
  broadcast = function () {
    b0.apply(this, arguments);
    if (NET.role !== "host") return;
    (NET.specs || []).forEach(function (c) {
      if (c && c.open && G && !NET.lobby)
        try {
          c.send(zPack(c, snapshot(SPECSEAT)));
        } catch (e) {}
    });
  };
  var n0 = netMapAll;
  netMapAll = function () {
    n0.apply(this, arguments);
    if (NET.role !== "host") return;
    var m = exportMap();
    (NET.specs || []).forEach(function (c) {
      if (c && c.open && G && !NET.lobby)
        try {
          c.__z = null;
          c.send({ t: "map", map: m, st: snapshot(SPECSEAT) });
        } catch (e) {}
    });
  };
  var p0 = perform;
  perform = function (it) {
    if (NET.spec) return "You are watching this game.";
    return p0.apply(this, arguments);
  };
  var g0 = guestMsg;
  guestMsg = function (m) {
    if (m && m.t === "free") {
      /* kingdoms without a player, for someone who is watching */
      NET.free = m.seats || [];
      if (document.getElementById("seatpick")) {
        if (NET.free.length) seatPickOpen(NET.free);
        else seatPickClose();
      }
      lockUI();
      return;
    }
    if (m && m.t === "spec") {
      NET.free = [];
      NET.role = "guest";
      NET.spec = true;
      NET.seat = 0;
      NET.tok = null;
      acting = 1;
      try {
        seatPickClose();
      } catch (e) {}
      if (m.lib) {
        LIB = m.lib;
        renderCards();
        rebuildPal();
      }
      if (m.map) {
        G = null;
        importMap(m.map);
        applyState(m.st);
        netMsg("You are watching this game.");
        showTab("zone");
      } else netMsg("The lobby is full. You are watching: the game appears here when it starts.");
      return;
    }
    return g0.apply(this, arguments);
  };
})();
/* ---- buttons: Auto lock-in beside the lock-in button, Concede in the Players card ---- */
function lockUI() {
  var nx = document.getElementById("nextph"),
    on = !!(G && multi() && !NET.spec && !sbFree()),
    me = NET.role === "guest" ? NET.seat : 1;
  document.body.classList.toggle("spec", !!NET.spec);
  var sb = document.getElementById("specbadge");
  if (NET.spec && !sb) {
    sb = mk("div", "👁 Watching", "");
    sb.id = "specbadge";
    document.body.appendChild(sb);
  } else if (!NET.spec && sb) sb.remove();
  var tb = document.getElementById("takekd"),
    can = !!(NET.spec && NET.role === "guest" && NET.free && NET.free.length && !(G && G.win && G.win.over));
  if (can && !tb) {
    tb = document.createElement("button");
    tb.id = "takekd";
    tb.type = "button";
    tb.textContent = "👑 Take a kingdom";
    tb.addEventListener("click", function () {
      seatPickOpen(NET.free || []);
    });
    document.body.appendChild(tb);
  } else if (!can && tb) tb.remove();
  var b = document.getElementById("autolockbtn");
  if (!b && nx && nx.parentNode) {
    b = document.createElement("button");
    b.id = "autolockbtn";
    b.type = "button";
    b.addEventListener("click", function () {
      var cur = !!(G && G.autoLock && G.autoLock[NET.role === "guest" ? NET.seat : 1]);
      perform({ a: "autolock", on: !cur, as: NET.role === "guest" ? NET.seat : 1 });
    });
    var col = document.getElementById("nxcol");
    if (!col) {
      col = document.createElement("div");
      col.id = "nxcol";
      nx.parentNode.insertBefore(col, nx);
      col.appendChild(nx);
    }
    col.appendChild(b);
  }
  if (b) {
    var st = !!(G && G.autoLock && G.autoLock[me]);
    b.hidden = !on || !!(G && G.win && G.win.over);
    b.textContent = st ? "🔒 Auto lock-in: on" : "🔓 Auto lock-in: off";
    b.title = "When on, you lock in automatically at the start of every phase. Switch it off to act again.";
    b.classList.toggle("on", st);
  }
  var cc = document.getElementById("concedebtn"),
    kbox = document.getElementById("kbox"),
    box = document.getElementById("cvrow");
  /* Concede and Vote to end game sit side by side in one row */
  if (!box && kbox) {
    box = document.createElement("div");
    box.id = "cvrow";
    kbox.appendChild(box);
  }
  if (!cc && box) {
    cc = document.createElement("button");
    cc.id = "concedebtn";
    cc.type = "button";
    cc.textContent = "🏳️ Concede";
    cc.title = "Leave the game: your units stay behind as neutral guards and you keep watching.";
    cc.addEventListener("click", function () {
      var host = NET.role === "host";
      if (
        window.confirm(
          (crOn()
            ? "Concede? Your capital falls, your units join the god’s side, and you keep watching."
            : "Concede? Your kingdom leaves the game, its units stay behind as neutral guards, and you keep watching.") +
            (host ? " The game keeps running on this computer, so closing this page ends it for everyone." : ""),
        )
      )
        perform({ a: "concede", as: host ? 1 : NET.seat });
    });
    box.appendChild(cc);
  }
  if (cc) cc.title = "Leave the game: " + (crOn() ? "your units join the god’s side" : "your units stay behind as neutral guards") + " and you keep watching.";
  if (cc) cc.hidden = !(G && multi() && !NET.spec && !isOff(me) && !(G.win && G.win.over));
  var ev = document.getElementById("endvotebtn");
  if (!ev && box) {
    ev = document.createElement("button");
    ev.id = "endvotebtn";
    ev.type = "button";
    ev.addEventListener("click", function () {
      var cur = !!(G && G.endVote && G.endVote[me]);
      perform({ a: "endvote", on: !cur, as: me });
    });
    box.appendChild(ev);
  }
  if (ev) {
    var vs = G && multi() ? voters() : [],
      yes = vs.filter(function (k) {
        return G.endVote && G.endVote[k];
      }).length,
      mine = !!(G && G.endVote && G.endVote[me]);
    ev.hidden = !(G && multi() && !NET.spec && !isOff(me) && !(G.win && G.win.over));
    ev.textContent = (mine ? "🗳️ Taking back vote" : "🗳️ Vote to end game") + " (" + yes + "/" + vs.length + ")";
    ev.title =
      "End the game now when every player still playing agrees. The kingdom with the most points (land 1, sea 0.25 each; then gold) wins. Click again to take your vote back.";
    ev.classList.toggle("on", mine);
  }
  if (box) box.hidden = !!(cc && ev && cc.hidden && ev.hidden);
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      lockUI();
    } catch (e) {}
    return r;
  };
})();
window.RealmLock = function () {
  return {
    doAutoLock: doAutoLock,
    doConcede: doConcede,
    doEndVote: doEndVote,
    autoReadyNow: autoReadyNow,
    hostSpec: hostSpec,
    hostSeat: hostSeat,
    conquest: function () {
      return conquest();
    },
    snapshot: snapshot,
    guestMsg: function (m) {
      return guestMsg(m);
    },
  };
};
