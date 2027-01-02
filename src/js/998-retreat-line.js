/* ===== Retreat line (Request KQ) =====
   G.rln[seat] = {at, t, n, p, to}: in the battle at `at` this turn that side retreats by itself after a combat round that leaves it fewer than n units
   (0 = not used) or has cost it p percent of what it came with (0 = not used), to the space `to` (-1 = the game picks). It only works while Fight on is
   locked: fteTick (998-fight-on) asks rlAnswer for every locked side before it fights on. Castles and passengers do not count as units.
   Only that side ever gets to see it (snapshot). RLB = the open box {o, at, n, p, to, useN, useP}. */
var RLB = null;
function rlOf(o, at) {
  var x = G && G.rln && G.rln[o];
  return x && x.at === at && x.t === G.turn && PH[G.ph] === "Combat" ? x : null;
}
/* what a side has left in the battle and what it has lost there */
function rlCount(b, o) {
  var now = inB(b).filter(function (u) { return u.owner === o && !isCastle(u) && u.def !== "fort"; }).length,
    l = (b.lost && b.lost[o]) || {},
    lost = 0;
  Object.keys(l).forEach(function (d) { if (d !== "fort" && d !== "castle" && d !== "citadel") lost += l[d]; });
  return { now: now, lost: lost };
}
function rlReached(b, x, o) {
  var c = rlCount(b, o);
  return (x.n > 0 && c.now < x.n) || (x.p > 0 && c.lost > 0 && (c.lost / (c.lost + c.now)) * 100 >= x.p);
}
function rlText(o, at) {
  var x = rlOf(o, at),
    t = [];
  if (!x) return "";
  if (x.n) t.push("under " + x.n + (x.n === 1 ? " unit" : " units"));
  if (x.p) t.push(x.p + "% lost");
  return t.join(" or ");
}
/* the safe space a side would take by itself: the one closest to its capital */
function rlNear(b, o) {
  var op = retreatOptions(b, o),
    cap = cells[capIdx(o)],
    best = -1,
    bd = 1e18;
  op.forEach(function (n) {
    var d = cap ? Math.hypot(cells[n].p[0] - cap.p[0], cells[n].p[1] - cap.p[1]) : n;
    if (d < bd) {
      bd = d;
      best = n;
    }
  });
  return best;
}
/* host: the round is over and side o has Fight on locked. true = its line is reached and it was dealt with here */
function rlAnswer(o, at) {
  var x = rlOf(o, at),
    b = bAt(at);
  if (!x || !b || b.done || !rlReached(b, x, o) || !rlCount(b, o).now) return false;
  delete G.rln[o];
  var op = retreatOptions(b, o),
    to = op.indexOf(x.to) >= 0 ? x.to : rlNear(b, o);
  if (to >= 0 && !applyIntent(o, { a: "retreat", at: at, dest: to })) return true;
  /* nowhere to go: the menu opens and asks */
  if (G.fte) delete G.fte[o];
  G.rlno = G.rlno || {};
  G.rlno[o] = at + "|" + b.round;
  return true;
}
function rlSet(k, it) {
  var at = +it.at,
    b = bAt(at);
  if (!csOn() || !b || b.done || b.sides.indexOf(k) < 0) return "That battle is not being fought.";
  if (it.off) {
    if (G.rln) delete G.rln[k];
    if (G.cs !== "strike") fteSet(k, at, false);
    return "";
  }
  var n = Math.max(0, Math.min(999, Math.round(+it.n) || 0)),
    p = Math.max(0, Math.min(95, Math.round(+it.p) || 0)),
    to = it.to === undefined || it.to === null ? -1 : +it.to;
  if (!n && !p) return "Choose when your units retreat.";
  G.rln = G.rln || {};
  G.rln[k] = { at: at, t: G.turn, n: n, p: p, to: retreatOptions(b, k).indexOf(to) >= 0 ? to : -1 };
  return fteSet(k, at, true);
}
/* the button beside Retreat (rwSideBtns, 700) */
function rlButton(row, b, o) {
  if (!csOn()) return;
  var x = rlOf(o, b.at),
    c = rwBtn(x ? "\ud83d\udcc9 Line: " + rlText(o, b.at) : "\ud83d\udcc9 " + (mobOn() ? "Line" : "Retreat line\u2026"), x ? "rlon" : "", function () {
      rlOpen(b, o);
    });
  c.dataset.k = "b-line";
  c.title = "Your side fights on by itself and retreats once it has lost too much. Only you can see it.";
  row.appendChild(c);
  if (G.rlno && G.rlno[o] === b.at + "|" + b.round) row.appendChild(mk("span", "Your retreat line is reached, but there is no safe space to retreat to.", "rww"));
}
function rlOpen(b, o) {
  var x = rlOf(o, b.at),
    c = rlCount(b, o);
  RWOPEN = null;
  RLB = {
    o: o,
    at: b.at,
    n: (x && x.n) || Math.max(1, Math.ceil(c.now / 2)),
    p: (x && x.p) || 50,
    useN: x ? !!x.n : true,
    useP: x ? !!x.p : false,
    to: x ? x.to : rlNear(b, o),
  };
  if (ARN) arenaClose(true);
  upOpen = false;
  camBattle(b.at);
  render();
}
function rlClose() {
  if (!RLB) return;
  RLB = null;
  render();
}
/* a click on a lit space while the box is open */
function rlPickCell(n) {
  var b = RLB && bAt(RLB.at);
  if (!b || retreatOptions(b, RLB.o).indexOf(n) < 0) return false;
  RLB.to = n;
  rlDraw();
  return true;
}
function rlDraw() {
  var box = document.getElementById("rlbox"),
    lay = document.getElementById("rllayer"),
    b = RLB && G && UI.screen === "game" && csOn() ? bAt(RLB.at) : null;
  if (lay) lay.remove();
  if (!b || b.done || !ctl(RLB.o)) {
    RLB = null;
    if (box) box.remove();
    return;
  }
  var R = RLB,
    op = retreatOptions(b, R.o),
    c = rlCount(b, R.o),
    g = el("g", { id: "rllayer", style: "pointer-events:none" }, document.getElementById("map"));
  if (op.indexOf(R.to) < 0) R.to = rlNear(b, R.o);
  op.forEach(function (n) { el("path", { d: cells[n].d, class: "rlpk" + (n === R.to ? " on" : ""), style: "fill:" + F[R.o].c }, g); });
  if (!box) {
    box = mk("div");
    box.id = "rlbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Retreat line");
    document.body.appendChild(box);
  }
  box.textContent = "";
  box.appendChild(mk("h4", "\ud83d\udcc9 Retreat line at " + cells[b.at].name));
  box.appendChild(mk("p", "Your side fights on by itself and retreats after the combat round in which this happens. You have " + c.now + (c.now === 1 ? " unit" : " units") + " there" + (c.lost ? " and lost " + c.lost : "") + "."));
  function row(use, val, txt, lo, hi, step, show) {
    var r = mk("div", null, "rlr" + (R[use] ? "" : " off")),
      l = mk("label"),
      i = mk("input"),
      s = mk("span", null, "rlst");
    i.type = "checkbox";
    i.checked = R[use];
    i.addEventListener("change", function () {
      R[use] = i.checked;
      rlDraw();
    });
    l.appendChild(i);
    l.appendChild(mk("span", txt));
    r.appendChild(l);
    [-1, 1].forEach(function (d) {
      var q = mk("button", d < 0 ? "\u2212" : "+");
      q.type = "button";
      q.className = "stp";
      q.setAttribute("aria-label", (d < 0 ? "Less: " : "More: ") + txt);
      q.addEventListener("click", function () {
        R[use] = true;
        R[val] = Math.max(lo, Math.min(hi, R[val] + d * (step === 1 && R[val] + d > 20 ? 5 : step)));
        rlDraw();
      });
      if (d > 0) s.appendChild(mk("b", show));
      s.appendChild(q);
    });
    r.appendChild(s);
    box.appendChild(r);
  }
  row("useN", "n", "Fewer units left than", 1, Math.max(1, c.now), 1, String(R.n));
  row("useP", "p", "Part of your units lost", 10, 90, 10, R.p + "%");
  box.appendChild(
    mk("div", R.to >= 0 ? "Retreats to " + cells[R.to].name + ". " + (op.length > 1 ? "Click another lit space to change it." : "") : "No space next to the battle is safe right now. Your side takes the first one that is, closest to your capital.", "rlto"),
  );
  var bt = mk("div", null, "rlb"),
    send = function (x) {
      var e = perform(Object.assign({ a: "rln", as: R.o, at: R.at }, x));
      if (typeof e === "string" && e) {
        bmsg = e;
        render();
        return;
      }
      if (!x.off) {
        FTL.glow = Date.now();
        uiPlay("latch");
      } else uiPlay("unlatch");
      rlClose();
    },
    add = function (t, cls, fn, off) {
      var q = rwBtn(t, cls, fn);
      q.disabled = !!off;
      bt.appendChild(q);
    };
  if (rlOf(R.o, R.at)) add("Remove", "", function () { send({ off: 1 }); });
  add("Cancel", "", rlClose);
  add("Set line", "pri", function () { send({ n: R.useN ? R.n : 0, p: R.useP ? R.p : 0, to: R.to }); }, !R.useN && !R.useP);
  box.appendChild(bt);
}
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "rln") {
      var k = from || +it.as || acting;
      if (!from && !ctl(k)) return "That faction is played by someone else.";
      return rlSet(k, it);
    }
    return a0.apply(this, arguments);
  };
  var s0 = snapshot;
  snapshot = function (forSeat) {
    var s = s0.apply(this, arguments);
    if (forSeat && s && s.G && (s.G.rln || s.G.rlno)) {
      if (s.G === G) s.G = Object.assign({}, G);
      ["rln", "rlno"].forEach(function (f) {
        if (!G[f]) return;
        s.G[f] = {};
        if (G[f][forSeat] !== undefined) s.G[f][forSeat] = G[f][forSeat];
      });
    }
    return s;
  };
  var n0 = nextPhase;
  nextPhase = function () {
    var r = n0.apply(this, arguments);
    if (G && PH[G.ph] !== "Combat") {
      delete G.rln;
      delete G.rlno;
    }
    return r;
  };
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    if (RLB || document.getElementById("rlbox")) rlDraw();
    return r;
  };
  var c0 = select;
  select = function (n) {
    if (RLB && Date.now() - NOCLICK >= 400) {
      rlPickCell(n);
      return;
    }
    return c0.apply(this, arguments);
  };
  var t0 = tokClick;
  tokClick = function (at) {
    if (RLB && Date.now() - NOCLICK >= 400) {
      rlPickCell(at);
      return;
    }
    return t0.apply(this, arguments);
  };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") rlClose(); });
})();
window.RealmLine = { of: rlOf, set: rlSet, count: rlCount, reached: rlReached, answer: rlAnswer, open: function (at, o) { rlOpen(bAt(at), o); }, box: function () { return RLB; }, pick: rlPickCell, text: rlText };
