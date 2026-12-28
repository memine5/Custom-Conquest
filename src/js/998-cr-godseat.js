/* ===== Corruption, step 5: a player as the god =====
   In the lobby every seat can volunteer (cfg.vg). The start draws one of them (NET.lobby.dr = {v: [seats], g: the one}), makes the map
   again without that homeland (cfg.gd) and starts. The god keeps a seat number but has no kingdom (G.off), like a fallen player:
     G.cr.gp = { k: seat, nm: the player's name, on: 1 = the player plays now, 0 = the game does, out: gave up, loc: plays at the host's
                 computer, w: the team waits for the god in this step, ws: which step that was }
   Their screen looks from side 9 (crMe() = their seat), as a champion's does. What the god chooses is in 998-cr-god-play. */
var CRGPNEW = null;
function crGp() {
  return (crOn() && G.cr.gp) || null;
}
/* is this the seat of the god's player? */
function crGpSeat(k) {
  var g = crGp();
  return !!g && !g.out && g.k === k;
}
/* a seat that looks from side 9 */
function crNine(k) {
  return crChSeat(k) || crGpSeat(k);
}
/* does this screen play the god right now? */
function crGpMe() {
  var g = crGp();
  return !!g && acting === CRS && crMe() === g.k;
}
/* a player decides for the god now, not the game */
function crGpOn() {
  var g = crGp();
  return !!g && !g.out && !!g.on;
}
/* is the god's player there? */
function crGpHere() {
  var g = crGp();
  if (!g || g.out) return false;
  if (NET.role === "guest") return !!g.on;
  if (NET.role === "solo" || !multi() || g.loc) return NET.role === "solo" || g.loc || !!NET.seats[g.k];
  return !!NET.seats[g.k] && !(NET.away && NET.away[g.k]);
}
function crGpName() {
  var g = crGp();
  return g ? g.nm || F[g.k].name : "";
}
/* what is still a secret of the god: the kinds of the Hearts in Setup, the glow in Draw, the next attack until Recruit is over */
function crHid(what) {
  if (!crGpOn()) return false;
  var ph = PH[G.ph];
  if (what === "kd") return !G.ph;
  if (what === "next") return ph === "Draw";
  return !!(G.cr.god.atk && G.cr.god.atk.t > G.turn && ph !== "Income");
}
/* the same for this screen: the god's side sees everything */
function crHidMe(what) {
  return acting !== CRS && crHid(what);
}
var CRSHUT = { n: "Closed Heart", ic: "🖤", on: "It opens when Setup ends.", off: "" };
function crKd(h) {
  return (!crHidMe("kd") && CRKIND[h.kd]) || CRSHUT;
}
function crNextSeen() {
  return crHidMe("next") ? [] : G.cr.next;
}
function crAtkSeen() {
  return crHidMe("atk") ? null : G.cr.god.atk;
}
/* ---- the lobby ---- */
function crVols(L) {
  var a = [];
  for (var k = 1; k <= MAXP; k++) if (L.cfg[k] && !L.cfg[k].off && !L.cfg[k].bot && L.cfg[k].vg) a.push(k);
  return a;
}
function crVolName(L, k) {
  return (NET.seats && NET.seats[k] && NET.seats[k].n) || L.cfg[k].kn || DEFN[k];
}
/* how long the scene of the draw runs */
function crDrawMs(L) {
  return L.dr.v.length > 1 ? 5600 : 3200;
}
/* the draw is over: the map without the god's homeland, then the usual start */
function crDrawn() {
  var L = NET.lobby;
  CRDRT = 0;
  if (!L || !L.dr || NET.role === "guest") return;
  var g = L.dr.g;
  /* the one who was drawn has left: draw again among the others */
  if (L.cfg[g].off || !L.cfg[g].vg || lobPend()) {
    delete L.dr;
    LOBSN.st = false;
    renderLobby();
    broadcast();
    return;
  }
  L.cfg[g].off = true;
  L.cfg[g].gd = true;
  CRGPNEW = { k: g, nm: crVolName(L, g), on: 1, loc: NET.role === "solo" || !seatTaken(g) ? 1 : 0, w: 0 };
  try {
    fresh(S, MT);
    startLobby();
  } finally {
    CRGPNEW = null;
  }
}
var CRDRT = 0;
/* five players and nobody wants to be the god: the game can't start */
function crTooMany() {
  return crLobbyOn() && lobOn() > CRMOST && !crVols(NET.lobby).length;
}
(function () {
  var lp0 = lobPend;
  lobPend = function () {
    return lp0.apply(this, arguments) + (crTooMany() ? 1 : 0);
  };
  var sl0 = startLobby;
  startLobby = function () {
    var L = NET.lobby;
    if (!L || NET.role === "guest" || !L.set || !L.set.cr || CRGPNEW || lobPend()) return sl0.apply(this, arguments);
    if (CRDRT) return;
    var v = crVols(L);
    if (!v.length || lobOn() < 2) return sl0.apply(this, arguments);
    L.dr = { v: v, g: v[Math.floor(Math.random() * v.length)] };
    if (window.__LOBFAST && !window.__CRDRAW) {
      CRDRAWN.key = JSON.stringify(L.dr);
      return crDrawn();
    }
    LOBSN.st = true;
    CRDRT = setTimeout(crDrawn, crDrawMs(L));
    renderLobby();
    broadcast();
  };
  var sc0 = setCfg;
  setCfg = function (seat, p) {
    var L = NET.lobby,
      c = L && L.cfg[seat];
    if (c && p) {
      if (L.dr) return "The god is being drawn.";
      if (p.vg !== undefined && crLobbyOn()) {
        c.vg = !!p.vg && !c.off;
        if (Object.keys(p).filter(function (q) { return p[q] !== undefined; }).length === 1) {
          renderLobby();
          broadcast();
          return "";
        }
      }
      if (p.off) c.vg = false;
    }
    return sc0.apply(this, arguments);
  };
  /* a new player starts without the old one's wish */
  var gs0 = giveSeat;
  giveSeat = function (c, seat) {
    if (NET.lobby && NET.lobby.cfg[seat]) delete NET.lobby.cfg[seat].vg;
    return gs0.apply(this, arguments);
  };
  var bd0 = buildLobbyDom;
  buildLobbyDom = function () {
    bd0.apply(this, arguments);
    LOBW.forEach(function (w, k) {
      if (!w) return;
      var b = (w.vg = mk("button", "", "crvol"));
      b.type = "button";
      b.addEventListener("click", function () {
        lobbyEdit(k, { vg: !(NET.lobby && NET.lobby.cfg[k].vg) });
      });
      w.d.insertBefore(b, w.rd);
    });
  };
  var rl0 = renderLobby;
  renderLobby = function () {
    var r = rl0.apply(this, arguments),
      L = NET.lobby;
    if (!L || !LOBW) return r;
    if (crTooMany()) $g("l-status").textContent = CRMOST + " kingdoms at most: someone has to volunteer as the god, or leave.";
    var on = crLobbyOn(),
      v = on ? crVols(L) : [];
    LOBW.forEach(function (w, k) {
      if (!w || !w.vg) return;
      var c = L.cfg[k];
      w.vg.hidden = !on || c.off;
      w.vg.disabled = !canEdit(k) || !!L.dr;
      w.vg.classList.toggle("on", !!c.vg);
      w.vg.setAttribute("aria-pressed", String(!!c.vg));
      w.vg.textContent = c.vg ? "👁️ Volunteers as the god" : canEdit(k) ? "Volunteer as the god" : "Does not volunteer";
      w.vg.title = c.vg ? "Click to take it back." : "The start draws one volunteer to play the Waking God.";
    });
    var h = $g("l-god");
    if (!h) {
      h = mk("p", "", "hint2");
      h.id = "l-god";
      var nt = $g("l-note");
      nt.parentNode.insertBefore(h, nt.nextSibling);
    }
    h.hidden = !on;
    if (on)
      h.textContent = !v.length
        ? "The game plays the god, unless somebody volunteers."
        : lobOn() < 2
          ? "A player can only be the god with 2 players or more."
          : (v.length === 1 ? crVolName(L, v[0]) + " will play the god." : "One of the " + v.length + " volunteers is drawn as the god.") +
            " The map is made again without the god’s homeland.";
    crDrawShow(L);
    return r;
  };
})();
/* ---- who plays: leaving, coming back, giving up ---- */
/* from commit: the game takes over at once */
function crGpKeep() {
  var g = crGp();
  if (!g || g.out || NET.role === "guest") return;
  if (g.on && !crGpHere()) {
    g.on = 0;
    g.w = 0;
    log("👁️ " + crGpName() + " is gone. The game plays the god for now.");
    crGpTake();
  }
  crGpWait();
}
/* what is left of this step for the game's own god */
function crGpTake() {
  G.cr.gq = null;
  delete G.cr.late;
  var m = crGpStep();
  if (m && m !== "setup" && !G.cr.run) crRun(m);
  if (multi()) setTimeout(function () {
    if (!G || !crOn() || !G.ready) return;
    var ph = G.turn * 10 + G.ph;
    checkReady();
    if (G && G.turn * 10 + G.ph !== ph) commit();
  }, 0);
}
/* a new phase: a player who came back plays again */
function crGpBack() {
  var g = crGp();
  if (!g || g.out || g.on || !crGpHere()) return;
  g.on = 1;
  log("👁️ " + crGpName() + " plays the god again.");
}
function crGpQuit() {
  var g = crGp();
  if (!g || g.out) return "";
  var k = g.k;
  g.on = 0;
  g.out = 1;
  g.w = 0;
  log("👁️ " + crGpName() + " gives up the god. The game plays it from now on.");
  crGpTake();
  if (CRLOC === k) CRLOC = 0;
  if (multi()) crToSpec(k);
  return "";
}
/* does the team wait for the god in this step? once it does, only the lock-in ends that */
function crGpWait() {
  var g = crGp();
  if (!g) return;
  if (!crGpOn()) {
    g.w = 0;
    return;
  }
  var m = crGpStep(),
    s = m ? G.turn + ":" + m : "";
  if (g.ws !== s) {
    g.ws = s;
    g.w = 0;
  }
  if (!g.w && m && crGpWant(m)) g.w = 1;
}
function crGpWaits(k) {
  return crGpSeat(k) && crGpOn() && !!G.cr.gp.w;
}
(function () {
  var hs0 = humanSeats;
  humanSeats = function () {
    var r = hs0.apply(this, arguments),
      g = crGp();
    return g && crGpWaits(g.k) && (NET.role === "guest" || NET.seats[g.k]) && r.indexOf(g.k) < 0 ? r.concat([g.k]) : r;
  };
  /* somebody left or came back: the game takes over at once */
  var sc0 = seatsChanged;
  seatsChanged = function () {
    if (NET.role === "host" && crGp() && !NET.lobby) crGpKeep();
    /* whoever held a contract is gone: it moves on */
    if (NET.role === "host" && crOn() && G.cr.barg && !NET.lobby && !crBargHere(crBargWho())) {
      crBargKeep();
      commit();
    }
    return sc0.apply(this, arguments);
  };
  var pi0 = phaseIdle;
  phaseIdle = function () {
    var r = pi0.apply(this, arguments);
    if (!r || !crGpOn()) return r;
    var m = crGpStep();
    return !(m && crGpWant(m));
  };
  var so0 = seatOpenFor;
  seatOpenFor = function (k) {
    return so0.apply(this, arguments) || (isSeat(k) && k >= 2 && !NET.lobby && crGpSeat(k) && !G.cr.gp.loc && !seatLive(k));
  };
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (!crGp() || !it) return a0.apply(this, arguments);
    var k = from || +it.as || (acting === CRS ? crMe() : 0),
      me = this,
      go = function () {
        return a0.call(me, from, { a: it.a, as: actSeats()[0] });
      };
    if (!crGpSeat(k)) return it.a === "crgod" ? "You don’t play the god." : a0.apply(this, arguments);
    if (!from && seatTaken(k)) return "The god is played by someone else.";
    if (it.a === "concede" || (it.a === "crgod" && it.c === "quit")) return crGpQuit();
    if (G.win && G.win.over) return "The game is over.";
    if (it.a === "ready") {
      if (!multi()) return go();
      if (!crGpWaits(k)) return "The team plays now.";
      if (crPartOwed()) return "Pick a part for the god first.";
      G.ready = G.ready || {};
      G.ready[k] = !G.ready[k];
      checkReady();
      return "";
    }
    if (it.a === "next") return !multi() || k === 1 ? go() : "Only the host can skip ahead.";
    if (it.a === "autolock") return doAutoLock(k, !!it.on);
    if (it.a !== "crgod") return "The god only casts spells and chooses minions.";
    if (!crGpOn()) return "The game plays the god until the next phase.";
    if (multi() && G.ready && G.ready[k] && it.c !== "look") return "You are locked in. Unlock first.";
    return crGpIntent(it);
  };
  var np0 = nextPhase;
  nextPhase = function () {
    if (!crGp() || NET.role === "guest") return np0.apply(this, arguments);
    var was = G.turn * 10 + G.ph + (G.ms || "") + (G.cs || "");
    if (!G.cr.run) crGpLeave();
    var r = np0.apply(this, arguments);
    if (crOn() && G.turn * 10 + G.ph + (G.ms || "") + (G.cs || "") !== was) {
      crGpBack();
      crGpWait();
    }
    return r;
  };
  /* what the team may not know yet */
  var sn0 = snapshot;
  snapshot = function (k) {
    var o = sn0.apply(this, arguments),
      g = o && o.G;
    if (!k || !g || !g.cr || !g.cr.gp || crNine(k)) return o;
    if (g === G) g = o.G = JSON.parse(JSON.stringify(G));
    delete g.cr.gq;
    if (crHid("kd"))
      g.cr.hearts.forEach(function (h) {
        h.kd = "shut";
      });
    if (crHid("next")) g.cr.next = [];
    if (crHid("atk")) g.cr.god.atk = null;
    return o;
  };
})();
