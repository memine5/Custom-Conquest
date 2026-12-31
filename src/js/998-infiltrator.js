/* ===== The Infiltrator (Rogue elite): a hidden trail and Slip away ===== */
/* trail: the spaces it walked, slipped or retreated through. Its allies get +1 move along it (stRoadEdges), until the owner's
   next Move phase ends. G.fx.trail = [{o: owner, u: unit id, r: [spaces], t: turn}] */
var IFSEL = null;
function ifUnit(u) {
  return !!u && !u.dead && !u.cd && kw(u, "the infiltrator");
}
function ifMine(o, k) {
  return o === k || allied(o, k);
}
function ifRecord() {
  if (!G || !G.units) return;
  G.units.forEach(function (u) {
    if (u.def !== "infiltrator" || noSeat(u.owner) || !u.mv || u.mv.s <= (u.tms || 0)) return;
    u.tms = u.mv.s;
    if (u.mv.tp || !u.mv.r || u.mv.r.length < 2 || !ifUnit(u)) return;
    var f = ensureFx();
    (f.trail = f.trail || []).push({ o: u.owner, u: u.id, r: u.mv.r.slice(), t: G.turn });
  });
}
function ifEdges(k) {
  var out = [];
  ((G && G.fx && G.fx.trail) || []).forEach(function (e) {
    if (!ifMine(e.o, k) || (IFSEL && IFSEL[e.u])) return;
    for (var i = 1; i < e.r.length; i++) {
      var a = e.r[i - 1],
        b = e.r[i];
      if (cells[a] && cells[b] && !cells[a].sea && !cells[b].sea && adj(a, b)) out.push([a, b]);
    }
  });
  return out;
}
/* Slip away: after the first combat round, or once allies have reinforced, it leaves alone to a space with no enemy units */
function ifWho(b, o) {
  return inB(b).filter(function (u) {
    return u.owner === o && !u.on && ifUnit(u);
  });
}
function ifOpts(b, o) {
  if (!b || b.done || !(b.round || (b.ifr && b.ifr[o]))) return [];
  var us = ifWho(b, o);
  if (!us.length) return [];
  return cells[b.at].nb.filter(function (w) {
    var c = cells[w];
    if (c.dungeon || (typeof mevWall === "function" && !kw(us[0], "flying") && mevWall(b.at, w))) return false;
    if (
      G.units.some(function (x) {
        return x.at === w && !x.dead && !x.cd && foe(x.owner, o);
      })
    )
      return false;
    return us.every(function (u) {
      return kw(u, "flying") || isSeaU(u) === !!c.sea;
    });
  });
}
function ifSlip(b, o, dest) {
  if (ifOpts(b, o).indexOf(dest) < 0) return "The Infiltrator can’t slip away there.";
  G.mvseq = (G.mvseq || 0) + 1;
  var mv = { s: G.mvseq, r: [b.at, dest], tp: 0 };
  ifWho(b, o).forEach(function (u) {
    [u].concat(carriedBy(u.id)).forEach(function (x) {
      x.mv = mv;
      x.at = dest;
    });
    u.moved = true;
    delete u.shw;
    delete u.seen;
    u.rev = false;
  });
  b.log.push(F[o].name + "’s Infiltrator slips out of the battle.");
  abNote("infiltrator", { at: dest, from: b.at, o: o, d: "infiltrator", own: 1 });
  log(F[o].name + "’s Infiltrator slips out of the battle at " + cells[b.at].name + ".");
  settle(b);
  return "";
}
(function () {
  var cm0 = commit;
  commit = function () {
    try {
      ifRecord();
    } catch (e) {}
    return cm0.apply(this, arguments);
  };
  var np0 = nextPhase;
  nextPhase = function () {
    var was = G && PH[G.ph],
      turn = G && G.turn;
    try {
      ifRecord();
    } catch (e) {}
    var r = np0.apply(this, arguments);
    try {
      if (was === "Move" && PH[G.ph] !== "Move" && G.fx && G.fx.trail)
        G.fx.trail = G.fx.trail.filter(function (e) {
          return e.t >= turn;
        });
    } catch (e) {}
    return r;
  };
  var se0 = stRoadEdges;
  stRoadEdges = function (k) {
    var out = se0.apply(this, arguments),
      t = ifEdges(k);
    return t.length ? out.concat(t) : out;
  };
  var rc0 = reachCore;
  reachCore = function (idm) {
    var old = IFSEL;
    IFSEL = idm;
    try {
      return rc0.apply(this, arguments);
    } finally {
      IFSEL = old;
    }
  };
  /* allies reinforcing a battle lets it slip away at once */
  var jf0 = joinFrom;
  joinFrom = function (b, o, list) {
    var r = jf0.apply(this, arguments);
    try {
      var others = list.some(function (e) {
        return e.u.def !== "infiltrator";
      });
      if (others)
        seatKs().forEach(function (k) {
          if (ifMine(o, k)) (b.ifr = b.ifr || {})[k] = 1;
        });
    } catch (e) {}
    return r;
  };
  var ai0 = applyIntent;
  applyIntent = function (from, it) {
    if (!it || it.a !== "slip") return ai0.apply(this, arguments);
    var k = from || +it.as,
      b = bAt(+it.at);
    if (!b || b.done) return "There is no such battle.";
    return ifSlip(b, k, +it.dest);
  };
  var rs0 = rwSideBtns;
  rwSideBtns = function (row, b, o) {
    rs0.apply(this, arguments);
    try {
      if (!ifWho(b, o).length) return;
      var bt = rwBtn("🥷 Slip away…", "", function () {
        RWOPEN = null;
        try {
          camBattle(b.at);
        } catch (e) {}
        rtStart(b, o);
        if (RTSEL) RTSEL.slip = 1;
        render();
      });
      if (!ifOpts(b, o).length) {
        bt.disabled = true;
        bt.title =
          b.round || (b.ifr && b.ifr[o])
            ? "There is no space without enemy units next to the battle."
            : "The Infiltrator can slip away after the first combat round, or once allied units reinforce the battle.";
      } else bt.title = "The Infiltrator leaves alone. It needs no roll.";
      row.appendChild(bt);
    } catch (e) {}
  };
  var ro0 = rtOpts;
  rtOpts = function () {
    if (!RTSEL || !RTSEL.slip) return ro0.apply(this, arguments);
    var op = ifOpts(bAt(RTSEL.at), RTSEL.o);
    if (!op.length) {
      RTSEL = null;
      return null;
    }
    return op;
  };
  var rp0 = rtPick;
  rtPick = function (n) {
    if (!RTSEL || !RTSEL.slip) return rp0.apply(this, arguments);
    var op = rtOpts();
    if (!op || op.indexOf(n) < 0) return false;
    var r = RTSEL;
    RTSEL = null;
    RTCAM = null;
    var e = perform({ a: "slip", as: r.o, at: r.at, dest: n });
    if (e) bmsg = e;
    render();
    return true;
  };
  var rb0 = rtBar;
  rtBar = function () {
    var r = rb0.apply(this, arguments);
    try {
      var t = RTSEL && RTSEL.slip && document.querySelector("#rtbar .rft");
      if (t) {
        t.textContent = "Click a highlighted space for the Infiltrator to slip away to.";
        var l = document.querySelector("#rtbar .rfl");
        if (l) l.remove();
      }
    } catch (e) {}
    return r;
  };
  /* other players never get the trail */
  var sn0 = snapshot;
  snapshot = function (seat) {
    var s = sn0.apply(this, arguments);
    try {
      if (seat && s.G !== G && s.G.fx && s.G.fx.trail)
        s.G.fx.trail = s.G.fx.trail.filter(function (e) {
          return ifMine(e.o, seat);
        });
    } catch (e) {}
    return s;
  };
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      ifDraw();
    } catch (e) {}
    return r;
  };
})();
function ifDraw() {
  var old = document.getElementById("traillayer");
  if (old) old.remove();
  var T = ((G && G.fx && G.fx.trail) || []).filter(function (e) {
    return ifMine(e.o, acting);
  });
  var ref = document.getElementById("roadlayer") || (typeof tokG !== "undefined" && tokG);
  if (!T.length || !ref || !ref.parentNode || mtOn()) return;
  var g = el("g", { id: "traillayer", "pointer-events": "none" });
  ref.parentNode.insertBefore(g, ref);
  T.forEach(function (e) {
    var d = e.r
      .map(function (n, i) {
        return (i ? "L" : "M") + cells[n].p[0] + " " + cells[n].p[1];
      })
      .join("");
    el(
      "path",
      { d: d, style: "fill:none;stroke:" + F[e.o].c + ";stroke-width:4;stroke-dasharray:2 8;stroke-linecap:round;opacity:.85" },
      g,
    );
  });
}
window.RealmInfiltrator = {
  opts: ifOpts,
  slip: ifSlip,
  edges: ifEdges,
  record: ifRecord,
  reach: function (idm) {
    return reachCore(idm);
  },
  buttons: function (row, b, o) {
    rwSideBtns(row, b, o, true);
  },
  meat: function () {
    return freshMeat();
  },
  join: function (b, o, l) {
    return joinFrom(b, o, l);
  },
  okT: function (b, s) {
    return okT(b, s, 0, false, 8);
  },
};
