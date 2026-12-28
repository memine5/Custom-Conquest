/* ===== Corruption, step 5: scenes, sounds and sharing =====
   The draw over the lobby (#crdraw, from NET.lobby.dr), the shells of the Hearts that crack open when Setup ends (fx "open"), the ending
   and the music of the god's player, their line in the table, and what the god shares with the champions: marks and messages. */
/* ---- the draw ---- */
Object.assign(CRSND, {
  /* one step of the roots from name to name */
  root: function (n) {
    crThud(0, 58 - Math.min(18, n), 0.1, 160);
    sndNoise({ at: 0, dur: 110, type: "bandpass", f0: 900, f1: 300, q: 2, gain: 0.05, atk: 0.002 });
  },
  chosen: function () {
    crThud(0, 32, 0.3, 1100);
    crGroan(0, 98, 49, 1400, 0.17);
    for (var i = 0; i < 6; i++) sndNoise({ at: i * 70, dur: 80, type: "bandpass", f0: 2600 - i * 280, f1: 500, q: 2, gain: 0.06, atk: 0.001 });
    sndTone({ at: 60, dur: 1500, type: "sawtooth", f0: 139, f1: 131, gain: 0.03, atk: 0.02, wet: 0.35 });
  },
  open: function () {
    [0, 130, 240].forEach(function (t, i) {
      sndNoise({ at: t, dur: 120, type: "bandpass", f0: 2600 - i * 500, f1: 600, q: 2, gain: 0.07, atk: 0.001 });
    });
    crThud(260, 44, 0.2, 500);
    crThud(460, 40, 0.14, 420);
  },
  banish: function () {
    crGroan(0, 98, 37, 2000, 0.17);
    sndNoise({ at: 0, dur: 1900, type: "highpass", f0: 5200, f1: 900, q: 0.5, gain: 0.04, atk: 0.3 });
    crThud(1850, 30, 0.28, 900);
  },
  world: function () {
    crGroan(0, 49, 73, 3200, 0.17);
    [0, 700, 1400, 2100].forEach(function (t, i) {
      crThud(t, 40 + i * 3, 0.24, 700);
    });
    [147, 175, 220, 294].forEach(function (f, i) {
      sndTone({ at: 500 + i * 420, dur: 2400 - i * 300, type: "sawtooth", f0: f, f1: f, gain: 0.022, atk: 0.2, wet: 0.35 });
    });
  },
});
var CRDRAWN = { key: "", t: [] };
function crDrawEnd() {
  CRDRAWN.t.forEach(clearTimeout);
  CRDRAWN.t = [];
  var o = document.getElementById("crdraw");
  if (o) o.remove();
}
/* from renderLobby on every screen: starts once for each draw */
function crDrawShow(L) {
  if (!L.dr) {
    CRDRAWN.key = "";
    return crDrawEnd();
  }
  var key = JSON.stringify(L.dr);
  if (CRDRAWN.key === key) return;
  crDrawEnd();
  CRDRAWN.key = key;
  var still = reduceMo() || fxLevel() < 1,
    end = crDrawMs(L),
    many = L.dr.v.length > 1,
    o = mk("div", null, "ov"),
    at = function (ms, fn) {
      CRDRAWN.t.push(setTimeout(fn, ms));
    };
  o.id = "crdraw";
  o.setAttribute("role", "status");
  var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "-200 -120 400 240");
  s.setAttribute("preserveAspectRatio", "xMidYMid slice");
  s.setAttribute("aria-hidden", "true");
  [["#120a1c", 9], ["#7b3fd0", 2]].forEach(function (w) {
    var p = el("path", { d: crRoots(16, 30, 210, 7), fill: "none", stroke: w[0], "stroke-width": w[1], "stroke-linecap": "round" }, s);
    p.style.transformOrigin = "0 0";
    p.style.transformBox = "view-box";
    if (!still && p.animate) p.animate([{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1)" }], { duration: many ? 3600 : 1500, easing: "ease-out" });
  });
  o.appendChild(s);
  var b = mk("div", null, "crdb"),
    h = mk("p", many ? "Who is the Waking God?" : "The god has been found", "crdh");
  b.appendChild(h);
  var names = L.dr.v.map(function (k) {
    var e = mk("div", crVolName(L, k), "crdn");
    b.appendChild(e);
    return e;
  });
  o.appendChild(b);
  document.body.appendChild(o);
  var win = L.dr.v.indexOf(L.dr.g),
    done = function () {
      names.forEach(function (e, i) {
        e.className = "crdn " + (i === win ? "won" : "gone");
      });
      h.textContent = crVolName(L, L.dr.g) + " is the Waking God";
      crSound("chosen");
      if (!still && names[win].animate) names[win].animate([{ transform: "scale(.7)" }, { transform: "scale(1.25)", offset: 0.35 }, { transform: "scale(1)" }], { duration: 700, easing: "ease-out" });
    };
  if (!many || still) return at(many ? 1200 : 900, done);
  /* the roots run through the names, slower and slower, and stop at the right one */
  var n = names.length,
    steps = Math.ceil(13 / n) * n + win,
    span = end - 2200,
    i = 0;
  for (; i <= steps; i++)
    (function (j) {
      at(span * Math.pow(j / steps, 1.9), function () {
        names.forEach(function (e, q) {
          e.classList.toggle("on", q === j % n);
        });
        crSound("root", j);
      });
    })(i);
  at(span + 450, done);
}
/* ---- the shells ---- */
CRDL.open = 200;
CRPIC.open = function (at, e, lv) {
  crFlash(at, "#0b0612", 900, 0.8);
  if (lv < 1) return;
  at.forEach(function (n, i) {
    var L = pfxTop(),
      c = cells[n];
    if (!L) return;
    var g = el("g", { transform: "translate(" + c.p[0] + "," + (c.p[1] - 4) + ")", "pointer-events": "none" }, L);
    /* two halves fly apart */
    [["M0 15C-13 6 -17-1 -14-8C-11-15 -3-14 0-7L-3-1L3 4Z", -1], ["M0 15C13 6 17-1 14-8C11-15 3-14 0-7L-3-1L3 4Z", 1]].forEach(function (h) {
      var p = el("path", { d: h[0], fill: "#120a1c", stroke: "#b478ff", "stroke-width": 1.6, "stroke-linejoin": "round" }, g);
      p.style.transformOrigin = "0 0";
      p.style.transformBox = "view-box";
      p.animate(
        [
          { opacity: 1, transform: "scale(1.5)" },
          { opacity: 1, transform: "translate(" + h[1] * 2 + "px,0) scale(1.5)", offset: 0.3 },
          { opacity: 0, transform: "translate(" + h[1] * 30 + "px,-10px) rotate(" + h[1] * 60 + "deg) scale(1.2)" },
        ],
        { duration: 900, delay: i * 90, easing: "ease-in", fill: "both" },
      );
    });
    polKill(g, (980 + i * 90) * gqK());
    if (lv > 1) crRing(n, 44, "#c47dff", 800, 3, 320 + i * 90);
  });
};
(function () {
  var np0 = nextPhase;
  nextPhase = function () {
    var shut = crOn() && !G.ph && crGpOn() && NET.role !== "guest",
      r = np0.apply(this, arguments);
    if (shut && G.ph && crOn())
      crFx({
        k: "open",
        at: G.cr.hearts.map(function (h) {
          return h.at;
        }),
      });
    return r;
  };
  /* what the god did, for the table */
  var td0 = trackDead;
  trackDead = function (t) {
    if (crOn() && t && isSeat(t.owner) && !t.ph && !t.ptg) {
      t.ptg = 1;
      G.cr.lost = (G.cr.lost || 0) + 1;
    }
    return td0.apply(this, arguments);
  };
})();
/* in-place hook of crTable */
function crGodRow() {
  var g = crGp();
  if (!g) return null;
  var C = G.cr,
    f = function (n, one, more) {
      return n + " " + (n === 1 ? one : more);
    },
    p = mk("p", null, "crgrow");
  p.appendChild(mk("b", "👁️ " + crGpName() + ", the Waking God" + (g.out ? " until they gave up" : "")));
  p.appendChild(document.createTextNode([f(C.fallen.length, "capital taken", "capitals taken"), f(C.lost || 0, "unit destroyed", "units destroyed"), f(C.cnt || 0, "spell cast", "spells cast"), f(G.turn, "turn", "turns")].join(" · ")));
  return p;
}
/* ---- the ending of the god's player ---- */
/* in-place hooks of crEndScene and polWin: what the title says, null = the team's words */
function crGodEnd(won) {
  if (!crGpMe()) return null;
  return won
    ? { t: "You are banished", d: "The team saved the realm on turn " + G.turn, c: "#ffe9a8", s: "banish" }
    : { t: "The world is yours", d: "The corruption covers everything after " + G.turn + (G.turn === 1 ? " turn" : " turns"), c: "#b478ff", s: "world" };
}
/* ---- what the god's side shares ---- */
/* one side only: the god and the champions, or the team */
function crPals(a, b) {
  return crNine(a) === crNine(b);
}
