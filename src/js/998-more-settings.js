/* ===== More settings (Request GQ) =====
   Lobby rules: No alliances (G.noally) and Turn timer (G.tmr = seconds per phase group, G.tm = the running clock {id, len, ph}).
   The host (or a solo game) ends a phase when its clock runs out by marking every human seat done, like pressing Next.
   Personal options (this device only, saved with the Settings tab in 974): animation speed, skip card pictures, confirm end of
   phase and colour-blind marks (SETST.anim / skipfx / confirm / cb). */
var GQDEF = { move: 120, recruit: 60, other: 30 };
var GQOPT = [0, 15, 30, 60, 90, 120, 180, 300];
var GQLOC = { id: 0, end: 0 };
var GQSEQ = 0;
var GQSKIP = false;
var GQCONF = 0;
LSET.push(
  {
    k: "noally",
    t: "No alliances",
    d: "Players cannot offer or accept alliances. Every player plays for themselves.",
    def: false,
  },
  {
    k: "timer",
    t: "Turn timer",
    d: "Each phase has a time limit. When it runs out, every player who has not pressed Next is marked done. Battles are never cut short.",
    def: false,
  },
);
function gqSecs(set) {
  var t = (set && set.tmr) || {};
  return {
    move: t.move !== undefined ? +t.move : GQDEF.move,
    recruit: t.recruit !== undefined ? +t.recruit : GQDEF.recruit,
    other: t.other !== undefined ? +t.other : GQDEF.other,
  };
}
function gqLabel(s) {
  return s === 0 ? "Off" : s < 60 ? s + " s" : s % 60 ? Math.floor(s / 60) + " min " + (s % 60) + " s" : s / 60 + " min";
}
function gqGroup(ph) {
  var n = PH[ph];
  return n === "Move" ? "move" : n === "Recruit" ? "recruit" : n === "Combat" ? "" : "other";
}
/* ---- lobby: the three time picks under the Turn timer switch ---- */
(function () {
  var rs0 = renderSettings;
  renderSettings = function () {
    rs0.apply(this, arguments);
    var L = NET.lobby,
      cb = $g("ls-timer");
    if (!L || !cb) return;
    var row = $g("l-tmr");
    if (!row) {
      row = document.createElement("div");
      row.id = "l-tmr";
      row.className = "tmrrow";
      [
        ["move", "Move"],
        ["recruit", "Recruit"],
        ["other", "Other phases"],
      ].forEach(function (p) {
        var lb = document.createElement("label"),
          sel = document.createElement("select");
        sel.id = "l-tmr-" + p[0];
        sel.setAttribute("aria-label", p[1] + " time limit");
        GQOPT.forEach(function (s) {
          var o = document.createElement("option");
          o.value = s;
          o.textContent = gqLabel(s);
          sel.appendChild(o);
        });
        sel.addEventListener("change", function () {
          if (NET.role === "guest" || !NET.lobby) return;
          NET.lobby.set.tmr = NET.lobby.set.tmr || {};
          NET.lobby.set.tmr[p[0]] = +sel.value;
          broadcast();
        });
        lb.appendChild(document.createTextNode(p[1] + " "));
        lb.appendChild(sel);
        row.appendChild(lb);
      });
      cb.parentNode.parentNode.insertBefore(row, cb.parentNode.nextSibling);
    }
    var v = gqSecs(L.set);
    ["move", "recruit", "other"].forEach(function (g) {
      var s = $g("l-tmr-" + g);
      s.value = String(v[g]);
      s.disabled = NET.role === "guest";
    });
    row.hidden = !cb.checked;
  };
})();
/* ---- start of game: copy the rules into G ---- */
(function () {
  var sl = startLobby;
  startLobby = function () {
    var L = NET.lobby,
      set = (L && L.set) || {};
    sl.apply(this, arguments);
    if (!G || NET.role === "guest") return;
    G.noally = !!set.noally;
    if (set.timer) G.tmr = gqSecs(set);
  };
})();
/* ---- No alliances ---- */
(function () {
  var a0 = allyIntent;
  allyIntent = function (k, it) {
    if (G && G.noally && (it.a === "allyreq" || it.a === "allyans")) return "Alliances are switched off in this game.";
    return a0.apply(this, arguments);
  };
})();
/* ---- Turn timer ---- */
(function () {
  var n0 = nextPhase;
  nextPhase = function () {
    n0.apply(this, arguments);
    if (!G || NET.role === "guest") return;
    if (!G.tmr || G.sandbox || G.ph === 0 || (G.win && G.win.over)) {
      if (G.tm) delete G.tm;
      return;
    }
    var g = gqGroup(G.ph),
      len = g ? +G.tmr[g] || 0 : 0;
    if (!len) {
      if (G.tm) delete G.tm;
      return;
    }
    G.tm = { id: ++GQSEQ + Math.floor(Date.now() / 1000) * 1000, len: len, ph: G.ph };
    GQLOC = { id: G.tm.id, end: Date.now() + len * 1000 };
  };
})();
function gqExpire() {
  var ph = G.ph,
    id = G.tm && G.tm.id;
  if (!multi()) {
    nextPhase();
  } else {
    G.ready = G.ready || {};
    humanSeats().forEach(function (k) {
      if (!isOff(k)) G.ready[k] = true;
    });
    checkReady();
  }
  try {
    commit();
  } catch (e) {}
  if (G && G.ph === ph && G.tm && G.tm.id === id) GQLOC.end = Date.now() + 3000;
}
function gqText() {
  if (!G || !G.tm) return "";
  if (GQLOC.id !== G.tm.id) GQLOC = { id: G.tm.id, end: Date.now() + G.tm.len * 1000 };
  var s = Math.max(0, Math.ceil((GQLOC.end - Date.now()) / 1000));
  return "\u23f1 " + Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
}
function gqShow() {
  var el = document.getElementById("tmcd");
  if (!el) {
    var P = document.getElementById("phases");
    if (!P || !P.parentNode) return;
    el = document.createElement("span");
    el.id = "tmcd";
    el.className = "tmcd";
    el.title = "Time left in this phase. When it runs out, everyone who has not pressed Next is marked done.";
    P.parentNode.appendChild(el);
  }
  var t = G && G.tm && G.ph === G.tm.ph ? gqText() : "";
  el.hidden = !t;
  if (el.textContent !== t) el.textContent = t;
  el.classList.toggle("tmlow", !!t && GQLOC.end - Date.now() < 10000);
}
(function () {
  var r0 = render;
  render = function () {
    r0.apply(this, arguments);
    try {
      gqShow();
    } catch (e) {}
  };
  if (typeof setInterval === "function")
    setInterval(function () {
      if (typeof perfGame === "function" && !perfGame()) return;
      try {
        gqShow();
        if (
          G &&
          G.tm &&
          NET.role !== "guest" &&
          G.ph === G.tm.ph &&
          !(G.win && G.win.over) &&
          GQLOC.id === G.tm.id &&
          Date.now() >= GQLOC.end
        )
          gqExpire();
      } catch (e) {}
    }, 500);
})();
/* ---- personal: animation speed (scripted effects and glides) ---- */
function gqK() {
  var a = typeof SETST !== "undefined" && SETST.anim;
  return a === "slow" ? 1.6 : a === "fast" ? 0.6 : 1;
}
(function () {
  var a0 = typeof Element !== "undefined" && Element.prototype.animate;
  if (!a0) return;
  Element.prototype.animate = function (kf, o) {
    var k = gqK();
    if (k !== 1 && o != null) {
      if (typeof o === "number") o = o * k;
      else {
        o = Object.assign({}, o);
        if (typeof o.duration === "number") o.duration *= k;
        if (typeof o.delay === "number") o.delay *= k;
      }
    }
    return a0.call(this, kf, o);
  };
})();
/* ---- personal: skip card pictures (the sound and the log stay) ---- */
(function () {
  var r0 = reduceMo;
  reduceMo = function () {
    return GQSKIP || r0.apply(this, arguments);
  };
  var m0 = mapFx;
  mapFx = function () {
    if (!(SETST && SETST.skipfx)) return m0.apply(this, arguments);
    GQSKIP = true;
    try {
      return m0.apply(this, arguments);
    } finally {
      GQSKIP = false;
    }
  };
})();
/* ---- personal: confirm end of phase ---- */
function gqConfirm(e) {
  if (!SETST || !SETST.confirm || !G || G.sandbox || G.ph === 0 || (G.win && G.win.over)) return;
  if (multi() && humanSeats().some(function (k) { return ctl(k) && G.ready && G.ready[k]; })) return;
  var b = document.getElementById("nextph");
  if (phaseIdle()) return;
  if (Date.now() - GQCONF < 4000) {
    GQCONF = 0;
    return;
  }
  e.stopImmediatePropagation();
  e.preventDefault();
  GQCONF = Date.now();
  b.textContent = "Press again to end the phase";
  setTimeout(function () {
    if (G) render();
  }, 4000);
}
(function () {
  var b = document.getElementById("nextph");
  if (b) b.addEventListener("click", gqConfirm, true);
})();
/* ---- personal: colour-blind marks (seat number on every stack) ---- */
(function () {
  var d0 = drawTokens;
  drawTokens = function () {
    d0.apply(this, arguments);
    if (!SETST || !SETST.cb || !tokG) return;
    var gs = tokG.querySelectorAll("g[data-tok]");
    for (var i = 0; i < gs.length; i++) {
      var g = gs[i],
        o = +g.getAttribute("data-tok").split("|")[1];
      if (!(o >= 1 && o <= 8)) continue;
      var x = +g.getAttribute("data-x"),
        y = +g.getAttribute("data-y"),
        t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("class", "cbnum");
      var fg = g.__fig;
      t.setAttribute("x", fg ? x : x + 8);
      t.setAttribute("y", fg ? +g.getAttribute("data-ft") + 4 : y + 10);
      t.setAttribute("pointer-events", "none");
      t.textContent = String(o);
      g.appendChild(t);
    }
  };
})();
window.RealmMoreSettings = { secs: gqSecs, expire: gqExpire, text: gqText, k: gqK, loc: function () { return GQLOC; }, confirm: gqConfirm };
