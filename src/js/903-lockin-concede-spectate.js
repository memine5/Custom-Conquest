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
  if (!(k >= 1 && k <= 4) || isOff(k)) return "";
  G.off = G.off || [0, false, false, false, false];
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
  if (k === 1) {
    /* the host keeps hosting (the game runs on their computer) and watches like any spectator */
    NET.spec = true;
  } else {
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
    if (G && it && it.a === "concede") return doConcede(from || +it.as || acting);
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
var SPECSEAT = 5;
function hostSpec(c, name) {
  NET.specs = NET.specs || [];
  c.__spec = true;
  c.__sname = name || "Guest";
  if (NET.specs.indexOf(c) < 0) NET.specs.push(c);
  var msg = { t: "spec" };
  if (G && !NET.lobby) {
    msg.map = exportMap();
    msg.st = snapshot(SPECSEAT);
    msg.lib = LIB;
  }
  try {
    c.send(msg);
  } catch (e) {}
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
      [1, 2, 3, 4].forEach(function (q) {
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
          c.send({ t: "state", st: snapshot(SPECSEAT) });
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
    if (m && m.t === "spec") {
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
  var b = document.getElementById("autolockbtn");
  if (!b && nx && nx.parentNode) {
    b = document.createElement("button");
    b.id = "autolockbtn";
    b.type = "button";
    b.addEventListener("click", function () {
      var cur = !!(G && G.autoLock && G.autoLock[NET.role === "guest" ? NET.seat : 1]);
      perform({ a: "autolock", on: !cur, as: NET.role === "guest" ? NET.seat : 1 });
    });
    nx.parentNode.insertBefore(b, nx.nextSibling);
  }
  if (b) {
    var st = !!(G && G.autoLock && G.autoLock[me]);
    b.hidden = !on || !!(G && G.win && G.win.over);
    b.textContent = st ? "🔒 Auto lock-in: on" : "🔓 Auto lock-in: off";
    b.title = "When on, you lock in automatically at the start of every phase. Switch it off to act again.";
    b.classList.toggle("on", st);
  }
  var cc = document.getElementById("concedebtn"),
    box = document.getElementById("kbox");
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
          "Concede? Your kingdom leaves the game, its units stay behind as neutral guards, and you keep watching." +
            (host ? " The game keeps running on this computer, so closing this page ends it for everyone." : ""),
        )
      )
        perform({ a: "concede", as: host ? 1 : NET.seat });
    });
    box.appendChild(cc);
  }
  if (cc) cc.hidden = !(G && multi() && !NET.spec && !isOff(me) && !(G.win && G.win.over));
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
