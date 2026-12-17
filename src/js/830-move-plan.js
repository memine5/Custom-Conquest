/* ===== Move phase split into Plan and Go =====
   G.ms = "prep" (shown as "Plan") or "move" (shown as "Go"). Plan always comes first (it is skipped only when the whole Move phase is).
   In Plan, moving a stack doesn't move it: it stores a PLAN (G.plans) that is drawn as a dashed path and a transparent
   copy on the landing space. Plans stay visible for the whole Move phase and are only a reminder (they never carry out).
   Only you (and allies, unless you hide them: G.planHide[seat]) see your plans. A player who has played Dowsing sees every plan. */
function msOn() {
  return !!(G && !sbFree() && PH[G.ph] === "Move" && G.ms === "prep");
}
/* in the Plan step a click on a stack picks the units that have no plan yet, so the rest of a split stack can get its own plan
   (click a planned copy to cancel its plan; when every unit of the stack is planned they can all be picked again) */
function planLocked(u) {
  if (!msOn() || !G.plans) return false;
  var inPlan = function (x) {
    return G.plans.some(function (p) {
      return p.o === x.owner && p.ids.indexOf(x.id) >= 0;
    });
  };
  if (!inPlan(u)) return false;
  return G.units.some(function (x) {
    return x !== u && x.at === u.at && x.owner === u.owner && x.def === u.def && !x.dead && !x.on && x.left > 0 && !inPlan(x);
  });
}
function planSeat() {
  return logViewer();
}
function planSeen(p, v) {
  return p.o === v || (allied(v, p.o) && !(G.planHide || {})[p.o]) || !!(G.cards && G.cards.dws && G.cards.dws[v]);
}
/* drop plans whose units are gone or have moved on */
function planClean() {
  if (!G || !G.plans) return;
  G.plans = G.plans.filter(function (p) {
    p.ids = p.ids.filter(function (id) {
      var u = unitById(id);
      return u && !u.dead && u.at === p.from;
    });
    return p.ids.length && PH[G.ph] === "Move";
  });
}
function planMove(idm, n, seat, via) {
  var r = computeReach(idm, seat);
  if (!r || !(r.dist[n] > 0)) return "That move isn’t possible.";
  var sl = G.units.filter(function (u) {
    return idm[u.id] && u.owner === seat && canStep(u) && !(u.on && idm[u.on]);
  });
  if (!sl.length) return "That move isn’t possible.";
  var from = sl[0].at,
    rv = via && via.length ? routeVia(idm, seat, via, n) : null,
    mid = [];
  if (rv) mid = rv.mid.slice();
  else {
    var z = r.par[n];
    while (z !== undefined && z !== from) {
      mid.push(z);
      z = r.par[z];
    }
    mid.reverse();
  }
  var ids = sl.map(function (u) {
    return u.id;
  });
  /* a unit is in one plan at a time */
  (G.plans = G.plans || []).forEach(function (p) {
    if (p.o === seat)
      p.ids = p.ids.filter(function (id) {
        return ids.indexOf(id) < 0;
      });
  });
  G.pln = (G.pln || 0) + 1;
  G.plans.push({ id: G.pln, o: seat, ids: ids, from: from, to: n, mid: mid, stops: rv && rv.used ? rv.used : [] });
  planClean();
  return "";
}
(function () {
  var np0 = nextPhase;
  nextPhase = function () {
    if (msOn()) {
      G.ms = "move";
      G.ready = {};
      G.msn = (G.msn || 0) + 1;
      log("🐎 Move: units can move now. Your plans stay on the map as a reminder.");
      return;
    }
    var wasMove = !!G && PH[G.ph] === "Move";
    var r = np0.apply(this, arguments);
    if (G) {
      if (wasMove) G.plans = [];
      if (PH[G.ph] === "Move" && !sbFree()) {
        if (G.msT !== G.turn) {
          G.msT = G.turn;
          G.plans = [];
          G.ms = "prep";
          if (G.ms === "prep")
            log("Move plan: play cards and sketch your moves, then lock in to start moving.");
        }
      } else G.ms = null;
    }
    return r;
  };
})();
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (it && it.a === "move" && msOn()) {
      var k = from || +it.as || acting;
      return planMove(it.ids || {}, +it.to, k, Array.isArray(it.via) ? it.via.slice(0, 40).map(Number) : null);
    }
    if (it && it.a === "planx") {
      var k2 = from || +it.as || acting;
      G.plans = (G.plans || []).filter(function (p) {
        return !(p.id === +it.id && p.o === k2);
      });
      return "";
    }
    if (it && it.a === "planvis") {
      var k3 = from || +it.as || acting;
      G.planHide = G.planHide || {};
      if (it.hide) G.planHide[k3] = true;
      else delete G.planHide[k3];
      return "";
    }
    return a0.apply(this, arguments);
  };
})();
(function () {
  var c0 = commit;
  commit = function () {
    try {
      planClean();
    } catch (e) {}
    return c0.apply(this, arguments);
  };
})();
(function () {
  var s0 = snapshot;
  snapshot = function (k) {
    var r = s0.apply(this, arguments);
    try {
      var g = r && r.G ? r.G : r;
      if (k && g && g !== G && g.plans)
        g.plans = g.plans.filter(function (p) {
          return planSeen(p, k);
        });
    } catch (e) {}
    return r;
  };
})();
/* ---- drawing ---- */
function drawPlans() {
  if (!tokG || !G || !G.plans || !G.plans.length || PH[G.ph] !== "Move") return;
  var v = planSeat(),
    byCell = {};
  G.plans.forEach(function (p) {
    if (!planSeen(p, v) || !cells[p.to]) return;
    var live = p.ids
      .map(function (id) {
        return unitById(id);
      })
      .filter(function (u) {
        return u && !u.dead;
      });
    if (!live.length) return;
    var col = (PAL[FC[p.o]] || PAL[0]).c,
      rt = [p.from].concat(p.mid, [p.to]),
      pg = el("g", { class: "planpath", "pointer-events": "none", opacity: 0.6 }, tokG),
      sh = mvPathShape(pg, rt, col, false, null);
    if (sh)
      Array.prototype.forEach.call(sh.querySelectorAll("path"), function (e) {
        e.setAttribute("stroke-dasharray", "7 6");
      });
    if (p.stops && p.stops.length) mvStopDots(pg, p.stops, col);
    var groups = {},
      ord = [];
    live.forEach(function (u) {
      if (!groups[u.def]) {
        groups[u.def] = 0;
        ord.push(u.def);
      }
      groups[u.def]++;
    });
    (byCell[p.to] = byCell[p.to] || []).push({ p: p, col: col, groups: groups, ord: ord });
  });
  Object.keys(byCell).forEach(function (n) {
    var c = cells[n],
      all = [];
    byCell[n].forEach(function (e) {
      e.ord.forEach(function (d) {
        all.push({ e: e, d: d, n: e.groups[d] });
      });
    });
    all.forEach(function (it, j) {
      var x = c.p[0] + (j - (all.length - 1) / 2) * 21,
        y = c.p[1] + 32,
        own = it.e.p.o === v,
        g = el(
          "g",
          {
            class: "plancopy",
            opacity: 0.55,
            style: own ? "cursor:pointer;pointer-events:auto" : "pointer-events:none",
          },
          tokG,
        );
      var tt = document.createElementNS(NS, "title");
      tt.textContent = "Planned move" + (own ? " — click to cancel" : "");
      g.appendChild(tt);
      el(
        "circle",
        {
          cx: x,
          cy: y,
          r: 9,
          fill: it.e.col,
          "fill-opacity": 0.45,
          stroke: "#fff",
          "stroke-width": 1.4,
          "stroke-dasharray": "3 2",
        },
        g,
      );
      var t = el(
        "text",
        {
          x: x,
          y: y + 4,
          "text-anchor": "middle",
          style: "font-size:11px;font-family:'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif",
        },
        g,
      );
      t.textContent = icon({ def: it.d, owner: it.e.p.o });
      if (it.n > 1) {
        var l = el("text", { class: "lbl", x: x + 8, y: y - 5, style: "font-size:9px;font-weight:700" }, g);
        l.textContent = it.n + "×";
      }
      if (own)
        g.addEventListener("click", function (ev) {
          ev.stopPropagation();
          perform({ a: "planx", id: it.e.p.id });
        });
    });
  });
}
(function () {
  var d0 = drawTokens;
  drawTokens = function () {
    var r = d0.apply(this, arguments);
    try {
      drawPlans();
    } catch (e) {}
    return r;
  };
})();
/* ---- labels, help text, banner, ally toggle ---- */
(function () {
  var nl0 = nextLabel;
  nextLabel = function () {
    var r = nl0.apply(this, arguments);
    try {
      if (msOn()) {
        var b = document.getElementById("nextph");
        if (b) b.textContent = b.textContent.replace(/Combat/, "Move");
      }
    } catch (e) {}
    return r;
  };
})();
var MSNSEEN = null;
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      if (G && UI && UI.screen === "game" && !sbFree() && PH[G.ph] === "Move" && G.ms) {
        var on = document.querySelector("#phases .ph.on");
        if (on) {
          on.textContent = "Move · " + (G.ms === "prep" ? "Plan" : "Go");
          on.classList.toggle("csprep", G.ms === "prep");
        }
        var phh = document.getElementById("phelp");
        if (phh)
          phh.textContent =
            G.ms === "prep"
              ? "Plan: play cards and sketch your moves. Drag units to draw a plan; nothing moves yet. Lock in to start moving."
              : "Go: drag a unit token onto a highlighted space to move it. Your plans stay on the map as reminders.";
        var mn = G.msn || 0;
        if (MSNSEEN === null) MSNSEEN = mn;
        else if (mn !== MSNSEEN) {
          MSNSEEN = mn;
          if (!reduceMo())
            try {
              polBanner("🐎  Move phase", "Turn " + G.turn + " \u00b7 Go");
            } catch (e) {}
        }
      }
      planToggle();
    } catch (e) {}
    return r;
  };
})();
function planToggle() {
  var v = planSeat(),
    hasAlly =
      G &&
      (G.ally || []).some(function (p) {
        return p[0] === v || p[1] === v;
      }),
    show = !!(G && hasAlly && !sbFree() && PH[G.ph] === "Move" && G.ms && UI && UI.screen === "game"),
    b = document.getElementById("planvis");
  if (!show) {
    if (b) b.hidden = true;
    return;
  }
  var nx = document.getElementById("nextph");
  if (!b) {
    b = document.createElement("button");
    b.id = "planvis";
    b.type = "button";
    b.addEventListener("click", function () {
      perform({ a: "planvis", hide: !(G.planHide || {})[planSeat()] });
    });
    if (nx && nx.parentNode) nx.parentNode.insertBefore(b, nx);
    else document.body.appendChild(b);
  }
  var hid = !!(G.planHide || {})[v];
  b.textContent = hid ? "🙈 Plans hidden from allies" : "👁 Allies can see my plans";
  b.title = "Click to " + (hid ? "show" : "hide") + " your plans to allies";
  b.hidden = false;
}
