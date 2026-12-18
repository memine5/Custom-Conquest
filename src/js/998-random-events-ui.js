/* ===== Random events: popup, animation by kind, event tag, Codex tab (Request GN) ===== */
var REKIND = {
  units: { c: "#5aa9ff", n: "Units", fl: ["\u2728", "\u2B06\uFE0F", "\u2694\uFE0F"] },
  gold: { c: "#f2c14e", n: "Gold", fl: ["\uD83E\uDE99"] },
  cards: { c: "#b58cff", n: "Cards", fl: ["\uD83C\uDCCF"] },
  map: { c: "#7fd1c4", n: "Map", fl: ["\u3030\uFE0F", "\u25EF"] },
  danger: { c: "#ff6b57", n: "Danger", fl: ["\uD83D\uDD25", "\u2604\uFE0F"] },
  spawn: { c: "#c46bff", n: "Spawn", fl: ["\uD83C\uDF00"] },
};
var EVSEEN = null,
  EVTIMER = 0;
function reKindOf(id) {
  var e = reDef(id);
  return e ? REKIND[e[2]] : REKIND.map;
}
function reClose() {
  var p = document.getElementById("evpop");
  if (p) p.remove();
  var f = document.getElementById("evfx");
  if (f) f.remove();
  clearTimeout(EVTIMER);
}
/* the popup sits in the middle of the map area, not the screen */
function reHost() {
  return document.querySelector(".mapwrap") || document.body;
}
function reShow(id) {
  var e = reDef(id);
  if (!e) return;
  reClose();
  var K = REKIND[e[2]],
    calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches,
    p = document.createElement("div");
  p.id = "evpop";
  p.setAttribute("role", "status");
  p.style.setProperty("--ec", K.c);
  p.className = "evk-" + e[2];
  var ic = document.createElement("div");
  ic.className = "evic";
  ic.textContent = e[3];
  var kd = document.createElement("div");
  kd.className = "evkd";
  kd.textContent = "Random event \u00B7 " + e[1] + " \u00B7 " + K.n;
  var nm = document.createElement("h3");
  nm.textContent = e[4];
  var tx = document.createElement("p");
  tx.textContent = e[5];
  var hint = document.createElement("div");
  hint.className = "evhint";
  hint.textContent = "Click to close";
  p.appendChild(kd);
  p.appendChild(ic);
  p.appendChild(nm);
  p.appendChild(tx);
  p.appendChild(hint);
  if (!calm) {
    var n = e[2] === "gold" ? 14 : 10;
    for (var i = 0; i < n; i++) {
      var f = document.createElement("span");
      f.className = "evfly";
      f.textContent = K.fl[i % K.fl.length];
      f.style.left = 6 + Math.random() * 88 + "%";
      f.style.animationDelay = Math.random() * 1.6 + "s";
      f.style.animationDuration = 1.8 + Math.random() * 1.4 + "s";
      p.appendChild(f);
    }
    var fx = document.createElement("div");
    fx.id = "evfx";
    fx.style.setProperty("--ec", K.c);
    reHost().appendChild(fx);
    setTimeout(function () {
      if (fx.parentNode) fx.remove();
    }, 1400);
  }
  p.addEventListener("click", reClose);
  reHost().appendChild(p);
  try {
    uiSound(e[2] === "gold" ? "goldUp" : "turn", e[2] === "gold" ? 4 : undefined);
  } catch (x) {}
  EVTIMER = setTimeout(reClose, 5200);
}
function reTag() {
  var t = document.getElementById("evtag"),
    on = reAny();
  if (!on) {
    if (t) t.hidden = true;
    return;
  }
  if (!t) {
    t = document.createElement("div");
    t.id = "evtag";
    var w = document.getElementById("winbar");
    if (!w || !w.parentNode) return;
    w.parentNode.insertBefore(t, w.nextSibling);
  }
  var e = reDef(G.rev.cur.id);
  t.hidden = false;
  t.textContent = "\uD83C\uDFB2 " + e[4] + ": " + e[5];
  t.style.borderColor = reKindOf(e[0]).c;
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      if (G && G.rev) {
        reTag();
        var R = G.rev;
        if (R.cur && R.cur.t === G.turn) {
          if (EVSEEN === null) EVSEEN = R.seq;
          else if (R.seq !== EVSEEN) {
            EVSEEN = R.seq;
            reShow(R.cur.id);
          }
        } else if (EVSEEN === null) EVSEEN = R.seq || 0;
      } else {
        var t = document.getElementById("evtag");
        if (t) t.hidden = true;
      }
    } catch (e) {}
    return r;
  };
})();
function reTab(B) {
  var w = mk("div", null, "rgtab");
  w.appendChild(
    mk(
      "p",
      G && G.rev
        ? "Random events are active in this game. A random event starts every turn from turn 2."
        : "Only active when Random events is switched on in the lobby. A random event then starts every turn from turn 2 and lasts that turn.",
      "hint",
    ),
  );
  var last = "";
  REVL.forEach(function (e) {
    if (e[1] !== last) {
      last = e[1];
      w.appendChild(mk("h3", e[1], "rghd"));
    }
    var K = REKIND[e[2]],
      c = mk("div", null, "rgcard"),
      h = mk("h4", e[3] + " " + e[4]);
    h.style.borderLeftColor = K.c;
    c.appendChild(h);
    c.appendChild(mk("div", K.n, "rgshort"));
    c.appendChild(mk("p", e[5]));
    w.appendChild(c);
  });
  B.appendChild(w);
}
window.RealmEventsUI = { show: reShow, close: reClose, tab: reTab, kinds: REKIND };
