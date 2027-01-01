/* ===== Map events: what is on screen (Request IK) =====
   #mevlayer (areas shaded with a dotted outline like boss lairs, flooded and frozen spaces, rock walls, markers),
   the popup, the line by the top bar, the animations and sounds, and the Codex Events tab. */
var MEVCOL = {
  calm: "#e8c86a",
  frost: "#cfeeff",
  tide: "#3fa9e0",
  cinder: "#ff6a2a",
  growth: "#55b85a",
  vaults: "#d8b25a",
  sunder: "#c9a783",
  storm: "#8fb4ff",
  star: "#ffd24a",
  winds: "#bfe6f5",
  blood: "#e0393b",
  fog: "#aab4c0",
  gates: "#b58cff",
  goblin: "#f2c14e",
  boss: "#c46bff",
  sky: "#ff6b57",
  hoard: "#4fd8c0",
};
/* ---------- the map layer ---------- */
var MEVSIG = "";
function mevOutline(g, ns, col, strong) {
  var set = {},
    d = "";
  ns.forEach(function (n) {
    set[n] = 1;
  });
  ns.forEach(function (n) {
    if (!cells[n]) return;
    el("path", { d: cells[n].d, fill: col, "fill-opacity": strong ? 0.26 : 0.1 }, g);
    cells[n].nb.forEach(function (w) {
      if (set[w]) return;
      slEdge(n, w).forEach(function (s) {
        d += "M" + s[0][0].toFixed(1) + " " + s[0][1].toFixed(1) + "L" + s[1][0].toFixed(1) + " " + s[1][1].toFixed(1);
      });
    });
  });
  if (d) el("path", { d: d, fill: "none", stroke: col, "stroke-width": strong ? 3 : 2.2, "stroke-dasharray": "2 6", "stroke-linecap": "round", opacity: strong ? 1 : 0.8 }, g);
}
function mevMarker(g, n, ch, col, strong, note) {
  if (n === undefined || n < 0 || !cells[n]) return;
  mevOutline(g, [n], col, strong);
  var t = el("text", { x: cells[n].p[0], y: cells[n].p[1] + 8, "text-anchor": "middle", style: "font-size:" + (strong ? 30 : 22) + "px", opacity: strong ? 1 : 0.75 }, g);
  t.textContent = ch;
  if (note) {
    var tt = el("title", {}, t);
    tt.textContent = note;
  }
}
function mevSegs(walls) {
  var o = [];
  (walls || []).forEach(function (w) {
    slEdge(w[0], w[1]).forEach(function (s) {
      o.push(s);
    });
  });
  return o;
}
function mevDrawOne(g, ev, strong) {
  var col = MEVCOL[ev.id],
    ch = mevDef(ev.id)[1],
    name = mevName(ev.id);
  if (ev.walls) {
    mevSegs(ev.walls).forEach(function (s) {
      var a = { x1: s[0][0], y1: s[0][1], x2: s[1][0], y2: s[1][1], "stroke-linecap": "round" };
      if (strong) {
        el("line", Object.assign({ stroke: "#2a1c10", "stroke-width": 10 }, a), g);
        el("line", Object.assign({ stroke: "#b8946a", "stroke-width": 5, "stroke-dasharray": "7 6" }, a), g);
      } else el("line", Object.assign({ stroke: col, "stroke-width": 4, "stroke-dasharray": "2 7" }, a), g);
    });
    return;
  }
  if (ev.cells) {
    if (strong && (ev.id === "tide" || ev.id === "frost"))
      ev.cells.forEach(function (n) {
        el("path", { d: cells[n].d, fill: ev.id === "tide" ? "#174558" : "#d5f0ff", "fill-opacity": ev.id === "tide" ? 1 : 0.8, stroke: ev.id === "tide" ? "#3f8fb8" : "#8cc4e4", "stroke-width": 1.5 }, g);
      });
    mevOutline(g, ev.cells, col, strong);
    var glyph = { frost: "\u2744", tide: "\u3030", growth: "\uD83C\uDF3F", cinder: "\uD83C\uDF0B" }[ev.id];
    if (glyph)
      ev.cells.forEach(function (n) {
        var t = el("text", { x: cells[n].p[0], y: cells[n].p[1] + 20, "text-anchor": "middle", fill: ev.id === "frost" ? "#3f7fa8" : "#cfe9ff", style: "font-size:13px", opacity: strong ? 0.85 : 0.5 }, g);
        t.textContent = glyph;
      });
    return;
  }
  if (ev.gates) {
    ev.gates.forEach(function (e) {
      mevMarker(g, e.a, ch, F[e.k].c, strong, name);
      mevMarker(g, e.b, ch, F[e.k].c, strong, name);
    });
    return;
  }
  if (ev.id === "star") {
    var dist = mevDist(ev.at, 2),
      ring = Object.keys(dist).map(Number);
    if (!strong) mevOutline(g, ring, col, false);
    mevMarker(g, ev.at, strong ? "\u2B50" : ch, col, true, name);
    return;
  }
  if (ev.id === "storm") {
    mevMarker(g, strong ? G.mev.d.at : ev.at, ch, col, strong, name);
    return;
  }
  if ((ev.id === "goblin" || ev.id === "boss") && strong) return;
  if (ev.id === "sky") return;
  mevMarker(g, ev.at, ch, col, strong, name);
}
function mevDrawMap() {
  var old = document.getElementById("mevlayer"),
    M = G && G.mev;
  if (!M || mtOn()) {
    if (old) old.remove();
    MEVSIG = "";
    return;
  }
  var list = [];
  if (mevOn(M.cur.id)) list.push([M.cur, true]);
  if (M.nx) list.push([M.nx, false]);
  var sig = JSON.stringify([
    list.map(function (x) {
      return [x[0].id, x[0].from, x[1], (x[0].cells || []).join(), x[0].at, (x[0].walls || []).join(), x[0].gates ? x[0].gates.length : 0];
    }),
    M.d && M.d.at,
    M.d && M.d.mark,
    S,
  ]);
  if (old && old.isConnected && sig === MEVSIG) return;
  if (old) old.remove();
  MEVSIG = sig;
  if (!list.length || typeof tokG === "undefined" || !tokG || !tokG.parentNode) return;
  var g = el("g", { id: "mevlayer", "pointer-events": "none" });
  /* coastal spaces on the rim reach past the frame */
  var cp = el("clipPath", { id: "mevclip" }, g);
  el("rect", { x: 0, y: 0, width: W, height: H }, cp);
  g.setAttribute("clip-path", "url(#mevclip)");
  tokG.parentNode.insertBefore(g, tokG);
  list.forEach(function (x) {
    mevDrawOne(g, x[0], x[1]);
  });
  if (mevOn("sky") && M.d.mark !== undefined) mevMarker(g, M.d.mark, "\uD83C\uDFAF", MEVCOL.sky, true, "A meteor shower hits here next turn.");
}
/* ---------- animations and sounds ---------- */
var MEVSEENFX = null,
  MEVLOG = [];
function mevPlay(e) {
  var key = e.kind === "strike" && MEVFX[e.id + "#s"] ? e.id + "#s" : e.id;
  MEVLOG.push(key);
  if (MEVSND[key] && sndOk("event")) MEVSND[key](0);
  if (reduceMo() || !MEVFX[key]) return;
  var L = polLayer();
  if (!L) return;
  var g = mfx(L, "g", { "pointer-events": "none" }),
    mid = mevCentre(),
    ns = e.cells || [],
    at = e.at >= 0 && cells[e.at] ? cells[e.at].p : mid,
    P = ns.map(function (n) {
      return cells[n].p;
    }),
    D = ns.map(function (n) {
      return cells[n].d;
    });
  var M = G.mev;
  if (e.id === "gates" && M.cur.gates)
    P = [].concat.apply(
      [],
      M.cur.gates.map(function (x) {
        return [cells[x.a].p, cells[x.b].p];
      }),
    );
  setTimeout(function () {
    g.remove();
  }, 4600);
  MEVFX[key]({
    g: g,
    anim: function (x, kf, o) {
      o.fill = "both";
      if (x.animate) x.animate(kf, o);
    },
    P: P,
    D: D,
    S: mevSegs(e.walls),
    x: at[0],
    y: at[1],
    cx: mid[0],
    cy: mid[1],
    W: W,
    H: H,
    u: Math.sqrt((W * H) / cells.length) / 2,
  });
}
function mevPlayNew() {
  var M = G.mev;
  if (!M.fx.length) return;
  var last = M.fx[M.fx.length - 1].s;
  if (MEVSEENFX === null) MEVSEENFX = G.turn === 1 ? 0 : last;
  if (last < MEVSEENFX) MEVSEENFX = 0;
  var due = M.fx.filter(function (e) {
    return e.s > MEVSEENFX;
  });
  MEVSEENFX = last;
  due.slice(-3).forEach(function (e, i) {
    setTimeout(function () {
      try {
        mevPlay(e);
      } catch (x) {}
    }, i * 1800);
  });
}
/* ---------- popup and top line ---------- */
var MEVSEEN = null,
  MEVTIMER = 0;
function mevClose() {
  var p = document.getElementById("evpop");
  if (p) p.remove();
  clearTimeout(MEVTIMER);
}
function mevThen() {
  var M = G.mev,
    q = M.nx ? M.q.slice(1) : M.q;
  return q.map(mevName);
}
function mevShow() {
  var M = G.mev,
    ev = M.nx || M.cur,
    e = mevDef(ev.id);
  mevClose();
  var p = mk("div", null, "evk-map"),
    after = M.q.slice(1, 3).map(mevName);
  p.id = "evpop";
  p.setAttribute("role", "status");
  p.style.setProperty("--ec", MEVCOL[ev.id]);
  p.appendChild(mk("div", M.nx ? "Next turn \u00B7 turns " + ev.from + " to " + ev.to : "Map event \u00B7 turns " + ev.from + " to " + ev.to, "evkd"));
  p.appendChild(mk("div", e[1], "evic"));
  p.appendChild(mk("h3", e[2]));
  p.appendChild(mk("p", e[3]));
  var th = M.nx ? after : M.q.slice(0, 2).map(mevName);
  if (th.length) p.appendChild(mk("p", (M.nx ? "After that: " : "Coming next: ") + th.join(", then "), "evnext"));
  p.appendChild(mk("div", "Click to close", "evhint"));
  p.addEventListener("click", mevClose);
  (document.querySelector(".mapwrap") || document.body).appendChild(p);
  MEVTIMER = setTimeout(mevClose, 6000);
}
function mevTag() {
  var t = document.getElementById("evtag"),
    M = G && G.mev;
  if (!M) {
    if (t) t.hidden = true;
    return;
  }
  if (!t) {
    var w = document.getElementById("winbar");
    if (!w || !w.parentNode) return;
    t = document.createElement("div");
    t.id = "evtag";
    w.parentNode.insertBefore(t, w.nextSibling);
  }
  var th = mevThen(),
    text =
      mevDef(M.cur.id)[1] +
      " " +
      mevName(M.cur.id) +
      " (turns " +
      M.cur.from +
      " to " +
      M.cur.to +
      ")" +
      (M.nx ? " \u00B7 Next turn: " + mevName(M.nx.id) : "") +
      (th.length ? " \u00B7 " + (M.nx ? "Then: " : "Next: ") + th.join(", then ") : "");
  t.hidden = false;
  if (t.textContent !== text) t.textContent = text;
  t.title = mevDef(M.cur.id)[3];
  t.style.borderColor = MEVCOL[M.cur.id];
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      mevDrawMap();
      mevTag();
      var M = G && G.mev;
      if (M) {
        if (MEVSEEN === null) MEVSEEN = G.turn === 1 ? 0 : M.seq;
        if (M.seq < MEVSEEN) MEVSEEN = 0;
        if (M.seq !== MEVSEEN) {
          MEVSEEN = M.seq;
          mevShow();
        }
        mevPlayNew();
      }
    } catch (e) {
      try {
        console.error(e);
      } catch (x) {}
    }
    return r;
  };
})();
/* ---------- Codex tab ---------- */
function mevTab(B) {
  var w = mk("div", null, "rgtab"),
    M = G && G.mev;
  w.appendChild(
    mk(
      "p",
      (M ? "Map events are on in this game. " : "Only active when Map events is switched on in the lobby. ") +
        "Every game opens with The Calm Before. From turn " +
        mevLen() +
        " a new event starts every " +
        mevLen() +
        " turns and lasts " +
        mevLen() +
        " turns. " +
        (M ? "" : "With Fast Map events it is every 3 turns, from turn 3. ") +
        "Each is marked on the map 1 turn early, and none repeats until all have happened.",
      "hint",
    ),
  );
  MEVL.forEach(function (e) {
    var c = mk("div", null, "rgcard"),
      h = mk("h4", e[1] + " " + e[2]);
    h.style.borderLeftColor = MEVCOL[e[0]];
    c.appendChild(h);
    if (M) {
      var tag = M.cur.id === e[0] ? "Active now" : M.q[0] === e[0] ? "Next" : M.q[1] === e[0] ? "After that" : "";
      if (tag) c.appendChild(mk("div", tag, "rgshort"));
    }
    c.appendChild(mk("p", mevDef(e[0])[3]));
    w.appendChild(c);
  });
  B.appendChild(w);
}
window.RealmMapEventsUI = { play: mevPlay, show: mevShow, close: mevClose, tab: mevTab, draw: mevDrawMap, redraw: function () {
  render();
}, log: MEVLOG, FX: MEVFX, SND: MEVSND };
