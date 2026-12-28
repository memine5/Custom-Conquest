/* ===== Private marks on the map: the rules and the drawing (Request JC) =====
   G.marks[seat] = {on: shared with allies, m: {space: {k: kind, u: [unit ids seen there], t: [traps seen there], s: G.mvseq}}}
   lives on the host (or in the solo game) and is saved with it. A guest sends {t: "mark", x: {a: set|on|clear, at, k, on}} and gets
   {t: "marks", v} back: its own marks plus those its allies share (mrkFor). u, t and s never leave the host. mrkSweep() takes marks away
   when the player learns what is there or more of their units go in. The wheel is in 998-mark-wheel.js. */
var MRKK = { trap: "Trap", hid: "Hidden units", ask: "Question mark", flag: "Flag" };
var MRKORD = ["trap", "hid", "ask", "flag"];
var MRKHIT = {},
  MRKSIG = "";
function mrkSeatOk(k) {
  return !!(G && isSeat(k) && (!isOff(k) || crNine(k)));
}
/* the seat of this screen (the god's side looks from side 9) */
function mrkMe() {
  return acting === CRS ? crMe() : acting;
}
/* does seat k see the shared marks of seat q? */
function mrkPal(q, k) {
  return crNine(q) || crNine(k) ? crNine(q) && crNine(k) : allied(q, k);
}
/* run fn as if seat k were looking */
function mrkAs(k, fn) {
  var a0 = acting;
  acting = k;
  try {
    return fn();
  } finally {
    acting = a0;
  }
}
/* the units (not castles) and foreign traps seat k knows of on space n */
function mrkSees(k, n) {
  var nine = crNine(k);
  return mrkAs(nine ? CRS : k, function () {
    var r = { own: [], foe: [], traps: [] };
    G.units.forEach(function (u) {
      if (u.at !== n || u.dead || u.def === "citadel" || isCastle(u)) return;
      if (nine ? u.chm === k : u.owner === k) r.own.push(u.id);
      else if (nine ? u.owner !== CRS && !hidU(u) : !allied(k, u.owner) && !hidU(u)) r.foe.push(u.id);
    });
    (G.traps || []).forEach(function (t) {
      if (t.at === n && (nine || !allied(k, t.o)) && (!t.hid || shownTo(t, nine ? CRS : k))) r.traps.push(t.o + t.t);
    });
    return r;
  });
}
/* one change by seat k; returns an error text or "" */
function mrkDo(k, x) {
  if (!mrkSeatOk(k) || !x) return "You are watching this game.";
  G.marks = G.marks || {};
  var M = (G.marks[k] = G.marks[k] || { on: crNine(k), m: {} }),
    n = Number(x.at),
    old = M.m[n];
  if (x.a === "on") M.on = !!x.on;
  else if (x.a === "clear") M.m = {};
  else if (!Number.isInteger(n) || !cells[n]) return "Pick a space.";
  else if (x.a === "set" && MRKORD.indexOf(x.k) >= 0) {
    if (old && old.k === x.k) delete M.m[n];
    else {
      var v = mrkSees(k, n);
      M.m[n] = { k: x.k, u: v.own.concat(v.foe), t: v.traps, s: G.mvseq || 0 };
    }
  } else return "";
  return "";
}
/* what seat k may see: {seat: {on, m: {space: {k}}}} */
function mrkFor(k) {
  var r = {};
  Object.keys((G && G.marks) || {}).forEach(function (q) {
    var M = G.marks[q];
    q = +q;
    if (!M || (q !== k && !(M.on && mrkPal(q, k)))) return;
    var m = {};
    Object.keys(M.m).forEach(function (n) {
      m[n] = { k: M.m[n].k };
    });
    r[q] = { on: !!M.on, m: m };
  });
  return r;
}
/* tell seat k and its allies about k's marks (host) */
function mrkCast(k) {
  if (NET.role !== "host") return;
  (NET.conns || []).forEach(function (c, q) {
    if (c && c.open && !NET.lobby && isSeat(q) && (q === k || mrkPal(k, q)))
      try {
        c.send({ t: "marks", v: mrkFor(q) });
      } catch (e) {}
  });
}
/* from a guest */
function mrkFrom(k, x) {
  if (!k || NET.lobby || mrkDo(k, x)) return;
  mrkCast(k);
  mrkDraw();
  save();
}
/* from the player at this screen */
function mrkSend(x) {
  if (!mrkCan()) return;
  if (NET.role === "guest") {
    if (NET.conn && NET.conn.open) NET.conn.send({ t: "mark", x: x });
    return;
  }
  if (mrkDo(mrkMe(), x)) return;
  mrkCast(mrkMe());
  mrkDraw();
  save();
}
function mrkGot(v) {
  if (!G || !v || typeof v !== "object") return;
  G.marks = v;
  mrkDraw();
}
function mrkMine(n) {
  var M = G && G.marks && G.marks[mrkMe()];
  return (M && M.m[n]) || null;
}
function mrkCan() {
  return !!(G && UI && UI.screen === "game" && !NET.spec && mrkSeatOk(mrkMe()) && !(G.win && G.win.over) && !(fxSt && fxSt.pick));
}
/* marks that are answered go away (host and solo); returns the seats whose marks changed */
function mrkSweep() {
  var ch = [];
  if (!G || !G.marks || NET.role === "guest") {
    MRKHIT = {};
    return ch;
  }
  Object.keys(G.marks).forEach(function (q) {
    var k = +q,
      M = G.marks[q],
      n0 = 0;
    if (!M || !mrkSeatOk(k)) {
      delete G.marks[q];
      ch.push(k);
      return;
    }
    Object.keys(M.m).forEach(function (z) {
      var n = +z,
        x = M.m[z];
      if (x.k === "flag") return;
      var v = mrkSees(k, n),
        u = x.u || [],
        isNew = function (i) {
          return u.indexOf(i) < 0;
        },
        /* units that only passed through count too: their last route is newer than the mark */
        thru = G.units.some(function (w) {
          return (crNine(k) ? w.chm === k : w.owner === k) && !w.dead && w.mv && !w.mv.tp && w.mv.s > (x.s || 0) && w.mv.r.indexOf(n, 1) > 0;
        }),
        trap =
          MRKHIT[n] ||
          v.traps.some(function (t) {
            return (x.t || []).indexOf(t) < 0;
          });
      if (v.own.some(isNew) || thru || (x.k !== "hid" && trap) || (x.k !== "trap" && v.foe.some(isNew))) {
        delete M.m[z];
        n0++;
        return;
      }
      /* a unit that left and comes back is new again */
      x.u = u.filter(function (i) {
        return v.own.indexOf(i) >= 0 || v.foe.indexOf(i) >= 0;
      });
    });
    if (n0) ch.push(k);
  });
  MRKHIT = {};
  return ch;
}
/* ---- drawing: one layer over the units, still pictures ---- */
var MRKART = {
  trap: function (g) {
    el("path", { d: "M-6 2.5A6 5 0 0 1 6 2.5L4.4 .6L3 3L1.5 .2L0 2.8L-1.5 .2L-3 3L-4.4 .6Z", fill: "#ff9a5c" }, g);
    el("path", { d: "M-6.4 4.6H6.4", stroke: "#ff9a5c", "stroke-width": 1.7, "stroke-linecap": "round" }, g);
  },
  hid: function (g) {
    el("path", { d: "M-7 0Q0 -6.6 7 0Q0 6.6 -7 0Z", fill: "none", stroke: "#cfe3ff", "stroke-width": 1.5, "stroke-linejoin": "round" }, g);
    el("circle", { r: 2.1, fill: "#cfe3ff" }, g);
    el("path", { d: "M-5.6 5.6L5.6 -5.6", stroke: "#cfe3ff", "stroke-width": 1.6, "stroke-linecap": "round" }, g);
  },
  ask: function (g) {
    el("path", { d: "M-3 -2.8A3 3 0 1 1 1.4 -.3Q0 .6 0 2", fill: "none", stroke: "#ffe08a", "stroke-width": 2, "stroke-linecap": "round" }, g);
    el("circle", { cy: 5.2, r: 1.3, fill: "#ffe08a" }, g);
  },
  flag: function (g) {
    el("path", { d: "M-3.6 6.4V-6.4", stroke: "#f3e6c4", "stroke-width": 1.6, "stroke-linecap": "round" }, g);
    el("path", { d: "M-3 -6.2L5.6 -3.4L-3 -.4Z", fill: "#8fe07a" }, g);
  },
};
function mrkBadge(p, k, col, x, y, s) {
  var g = el("g", { class: "mrk", transform: "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ") scale(" + s + ")" }, p);
  el("circle", { r: 10, fill: "#17110a", stroke: "#000", "stroke-width": 4 }, g);
  el("circle", { r: 10, fill: "#17110a", stroke: col, "stroke-width": 2 }, g);
  MRKART[k](g);
  return g;
}
/* [{at, o, k}] for the player at this screen, their own first */
function mrkList() {
  if (!G || !G.marks || NET.spec || !mrkSeatOk(mrkMe())) return [];
  var me = mrkMe(),
    v = mrkFor(me),
    out = [];
  Object.keys(v)
    .map(Number)
    .sort(function (a, b) {
      return (b === me) - (a === me) || a - b;
    })
    .forEach(function (q) {
      Object.keys(v[q].m).forEach(function (n) {
        if (cells[n]) out.push({ at: +n, o: q, k: v[q].m[n].k });
      });
    });
  return out;
}
function mrkDraw() {
  var old = document.getElementById("marklayer"),
    L = mrkList();
  if (!L.length) {
    if (old) old.remove();
    MRKSIG = "";
    return;
  }
  var mob = document.body.classList.contains("mob"),
    sig = acting + (mob ? "m" : "") + JSON.stringify(L);
  if (old && old.isConnected && sig === MRKSIG) return;
  if (old) old.remove();
  if (!tokG || !tokG.parentNode) return;
  MRKSIG = sig;
  var g = el("g", { id: "marklayer", "pointer-events": "none" });
  tokG.parentNode.insertBefore(g, tokG.nextSibling);
  var by = {},
    s = mob ? 1.35 : 0.95;
  L.forEach(function (x) {
    var i = by[x.at] || 0,
      c = cells[x.at],
      own = x.o === mrkMe();
    by[x.at] = i + 1;
    /* never half off the edge of the map */
    var e = 12 * s,
      X = Math.max(e, Math.min(W - e, c.p[0] - 17 + i * 21 * s)),
      Y = Math.max(e, Math.min(H - e, c.p[1] - 17)),
      b = mrkBadge(g, x.k, own ? "#ffd877" : F[x.o].c, X, Y, own ? s : s * 0.85);
    if (!own) b.setAttribute("opacity", 0.62);
  });
}
function mrkText(n) {
  return mrkList()
    .filter(function (x) {
      return x.at === n;
    })
    .map(function (x) {
      return " 📍 " + (x.o === mrkMe() ? "Your mark" : crGpSeat(x.o) ? "The god’s mark" : F[x.o].name + "’s mark") + ": " + MRKK[x.k] + ".";
    })
    .join("");
}
(function () {
  var c0 = commit;
  commit = function () {
    var r = c0.apply(this, arguments);
    try {
      var ch = mrkSweep();
      if (ch.length) {
        ch.forEach(mrkCast);
        mrkDraw();
        save();
      }
    } catch (e) {
      console.error("Marks check failed", e);
    }
    return r;
  };
  var tt = trigTraps;
  trigTraps = function (n, seat) {
    if (
      G.marks &&
      (G.traps || []).some(function (t) {
        return t.at === n && t.t !== "fumes" && foe(t.o, seat);
      })
    )
      MRKHIT[n] = 1;
    return tt.apply(this, arguments);
  };
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      mrkDraw();
    } catch (e) {}
    return r;
  };
  var m0 = markTxt;
  markTxt = function (n) {
    return m0.apply(this, arguments) + mrkText(n);
  };
  var s0 = snapshot;
  snapshot = function (k) {
    var s = s0.apply(this, arguments);
    if (!k || !s || !s.G || !s.G.marks) return s;
    if (s.G === G) s.G = Object.assign({}, G);
    if (isSeat(k)) s.G.marks = mrkFor(k);
    else delete s.G.marks;
    return s;
  };
  /* pointing at a marked space says whose mark it is */
  document.addEventListener("mouseover", function (e) {
    if (!G || !G.marks) return;
    var c = e.target && e.target.closest ? e.target.closest("#map [data-cell]") : null;
    if (!c) return;
    var tx = mrkText(+c.getAttribute("data-cell")).trim(),
      t = c.querySelector(":scope > title.mrkt");
    if (!tx) {
      if (t) t.remove();
      return;
    }
    if (!t) {
      t = el("title", { class: "mrkt" });
      c.insertBefore(t, c.firstChild);
    }
    if (t.textContent !== tx) t.textContent = tx;
  });
})();
window.RealmMarks = { do: mrkDo, for: mrkFor, sweep: mrkSweep, list: mrkList, send: mrkSend, draw: mrkDraw, text: mrkText, can: mrkCan, kinds: MRKK };
