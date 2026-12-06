/* ===== Spread bar: pick spaces the selected units can reach, then deal the units out evenly between them ===== */
var SPREADON = false,
  SPREADPK = [];
function spreadOff() {
  SPREADON = false;
  SPREADPK = [];
}
function spreadUnits() {
  if (!G || !moveOn()) return [];
  return G.units.filter(function (u) {
    return moveSel[u.id] && movable(u);
  });
}
function spreadLine() {
  var n = SPREADPK.length;
  return n ? "Spread over " + n + (n === 1 ? " space" : " spaces") + "." : "Click the spaces to spread over.";
}
function spreadToggle() {
  if (SPREADON) spreadOff();
  else if (!spreadUnits().length) bmsg = "Select the units to spread first.";
  else SPREADON = true;
  render();
}
/* can unit u (reach r) be sent to space n */
function spreadCan(r, u, n) {
  return !!r && r.dist[n] > 0 && n !== u.at;
}
/* plan: [{n, ids}]. Each kind of unit (same type and HP) is dealt out one by one over the spaces, nearest first;
   a unit skips a space it cannot reach. Returns the plan and the units that could go nowhere. */
function spreadPlan(units, spaces, seat) {
  var reach = {};
  units.forEach(function (u) {
    var m = {};
    m[u.id] = true;
    reach[u.id] = computeReach(m, seat);
  });
  var near = {};
  spaces.forEach(function (n) {
    var d = 99;
    units.forEach(function (u) {
      if (spreadCan(reach[u.id], u, n)) d = Math.min(d, reach[u.id].dist[n]);
    });
    near[n] = d;
  });
  var order = spaces.slice().sort(function (a, b) {
      return near[a] - near[b] || a - b;
    }),
    groups = {},
    to = {},
    stay = [];
  units.forEach(function (u) {
    var k = u.def + "|" + u.hp;
    (groups[k] = groups[k] || []).push(u);
  });
  Object.keys(groups).forEach(function (k) {
    var ptr = 0;
    groups[k].forEach(function (u) {
      for (var i = 0; i < order.length; i++) {
        var n = order[(ptr + i) % order.length];
        if (spreadCan(reach[u.id], u, n)) {
          (to[n] = to[n] || {})[u.id] = true;
          ptr = (ptr + i + 1) % order.length;
          return;
        }
      }
      stay.push(u);
    });
  });
  return {
    plan: order
      .filter(function (n) {
        return to[n];
      })
      .map(function (n) {
        return { n: n, ids: to[n] };
      }),
    stay: stay,
  };
}
function spreadMove() {
  if (!G || !moveOn()) return;
  var units = spreadUnits();
  if (!units.length || !SPREADPK.length) {
    bmsg = !units.length ? "Select the units to spread first." : "Click at least one space to spread over.";
    render();
    return;
  }
  var r = spreadPlan(units, SPREADPK, acting),
    left = {},
    errs = [],
    done = 0;
  if (!r.plan.length) {
    bmsg = "The selected units cannot reach those spaces.";
    render();
    return;
  }
  units.forEach(function (u) {
    left[u.id] = true;
  });
  spreadOff();
  moveSel = {};
  reach = null;
  r.plan.forEach(function (p) {
    var er = perform({ a: "move", ids: p.ids, to: p.n, atk: 0 });
    if (er) errs.push(er);
    else {
      done++;
      Object.keys(p.ids).forEach(function (k) {
        delete left[k];
      });
    }
  });
  Object.keys(left).forEach(function (k) {
    moveSel[k] = true;
  });
  bmsg = errs.length ? errs[0] : "Spread: " + done + (done === 1 ? " space" : " spaces") + " filled.";
  render();
}
/* clicking a space while spreading marks or unmarks it (only spaces some selected unit can reach) */
(function () {
  var s0 = select;
  select = function (n) {
    if (!SPREADON) return s0.apply(this, arguments);
    if (Date.now() - NOCLICK < 400) return;
    var i = SPREADPK.indexOf(n);
    if (i >= 0) SPREADPK.splice(i, 1);
    else {
      var ok = spreadUnits().some(function (u) {
        var m = {};
        m[u.id] = true;
        return spreadCan(computeReach(m, acting), u, n);
      });
      if (!ok) {
        bmsg = "None of the selected units can reach that space.";
        render();
        return;
      }
      SPREADPK.push(n);
    }
    render();
  };
  var r0 = render;
  render = function () {
    if (SPREADON && !spreadUnits().length) spreadOff();
    return r0.apply(this, arguments);
  };
  document.addEventListener("keydown", function (e) {
    if (SPREADON && e.key === "Escape") {
      spreadOff();
      render();
    }
  });
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    d0.apply(this, arguments);
    try {
      if (!SPREADON || !tokG) return;
      SPREADPK.forEach(function (n, i) {
        var c = cells[n];
        if (!c) return;
        var g = el("g", { class: "spread-mark", "pointer-events": "none" }, tokG);
        el("path", { d: c.d, fill: "rgba(80,220,120,.16)", stroke: "#3ddc78", "stroke-width": 4, "stroke-dasharray": "8 5" }, g);
        el("circle", { cx: c.p[0], cy: c.p[1] - 20, r: 9, fill: "#1b7a45", stroke: "#fff", "stroke-width": 1.5 }, g);
        var t = el("text", { x: c.p[0], y: c.p[1] - 16, "text-anchor": "middle", "font-size": 11, "font-weight": 800, fill: "#fff" }, g);
        t.textContent = i + 1;
      });
    } catch (e) {}
  };
})();
window.RealmSpread = {
  plan: spreadPlan,
  move: spreadMove,
  toggle: spreadToggle,
  off: spreadOff,
  state: function () {
    return { on: SPREADON, pk: SPREADPK.slice() };
  },
  select: function (n) {
    return select(n);
  },
};
