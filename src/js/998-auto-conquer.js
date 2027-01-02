/* ===== Auto-conquer (Request KQ) =====
   G.aq[seat][unit id] = 1 (on) or why it waits this turn ("near", "edge"). Every Plan step (mrPlanAll, 998-march) aqPlan deals these units out, one per space,
   over the empty spaces Conquer would take: the largest possible number of spaces (augmenting paths), spaces that complete a region first, then the
   nearest. Units with nothing in reach walk towards the closest space nobody else goes for. Never next to an enemy unit that side can see. Worked out once per turn;
   units that are alike share one answer. */
function aqHas(u) {
  var k = mrKey();
  return !!(k && G && G.aq && G.aq[k] && G.aq[k][u.id]);
}
/* may this unit take this space (inside mrWorld) */
function aqFree(n, u) {
  return cqNeutral(n, u) && !(u.owner === CRS && crCor(n));
}
function aqPlan(k, only) {
  var S = G.aq && G.aq[k],
    side = mrSide(k),
    busy = {},
    taken = {};
  if (!S) return;
  (G.plans || []).forEach(function (p) {
    if (p.o !== side) return;
    taken[p.to] = 1;
    p.ids.forEach(function (i) { busy[i] = 1; });
  });
  Object.keys(S).forEach(function (i) {
    var u = unitById(+i);
    if (!u || u.dead || u.owner !== side) delete S[i];
    else if (!only || only[i]) S[i] = 1;
  });
  var moves = [];
  mrWorld(side, function () {
    var thr = mrThreats(side),
      us = G.units.filter(function (u) { return S[u.id] && (!only || only[u.id]) && !busy[u.id] && !u.dead && !u.cd && !u.on && canStep(u); }),
      grp = {},
      T = {},
      safe = function (n) { return !mrNear(n, thr); };
    us = us.filter(function (u) {
      if (!mrNear(u.at, thr)) return true;
      S[u.id] = "near";
      return false;
    });
    us.forEach(function (u) {
      var key = JSON.stringify(Object.assign({}, u, { id: 0, hp: 0, mv: 0, fx: 0, org: 0, orgT: 0, lrz: 0 })),
        q = grp[key];
      if (!q) {
        q = grp[key] = { u: u, r: mrReach([u], side, 0), to: [] };
        if (q.r)
          Object.keys(q.r.dist).forEach(function (n) {
            n = +n;
            if (q.r.dist[n] > 0 && n !== u.at && aqFree(n, u) && !taken[n] && safe(n)) q.to.push(n);
          });
        q.to.forEach(function (n) { (T[n] = T[n] || { n: n, l: [], d: 99 }).d = Math.min(T[n].d, q.r.dist[n]); });
      }
      u.__aq = q;
      q.to.forEach(function (n) { T[n].l.push(u); });
    });
    Object.keys(T).forEach(function (n) { T[n].l.sort(function (a, b) { return a.__aq.r.dist[n] - b.__aq.r.dist[n] || a.__aq.to.length - b.__aq.to.length; }); });
    /* who goes where: a space that got a unit never loses it again, it may only change to another one */
    var of = {};
    function give(n, seen, o) {
      for (var i = 0; i < T[n].l.length; i++) {
        var u = T[n].l[i];
        if (seen[u.id]) continue;
        seen[u.id] = 1;
        if (o[u.id] === undefined || give(o[u.id], seen, o)) {
          o[u.id] = n;
          return true;
        }
      }
      return false;
    }
    var got = {};
    regs
      .map(function (r, i) {
        var need = [];
        if (!r.cells.length || holdsR(i, side) || !rgnHeld(i, side, function (z) {
          if (ownC(cells[z], side)) return true;
          if (T[z]) need.push(z);
          return !!T[z];
        })) return null;
        return need;
      })
      .filter(function (q) { return q && q.length && q.length <= us.length; })
      .sort(function (a, b) { return a.length - b.length; })
      .forEach(function (need) {
        var t = Object.assign({}, of),
          nw = need.filter(function (n) { return !got[n]; });
        if (!nw.every(function (n) { return give(n, {}, t); })) return;
        of = t;
        nw.forEach(function (n) { got[n] = 1; });
      });
    Object.keys(T).map(Number).sort(function (a, b) { return T[a].d - T[b].d || a - b; }).forEach(function (n) { if (!got[n] && give(n, {}, of)) got[n] = 1; });
    /* the rest walks on */
    us.forEach(function (u) {
      var q = u.__aq;
      if (of[u.id] !== undefined) {
        var n = of[u.id],
          via = [],
          z = q.r.par[n];
        while (z !== undefined && z !== u.at && via.length < 60) {
          via.unshift(z);
          z = q.r.par[z];
        }
        moves.push([u, n, via, q.u.id]);
        return;
      }
      if (!q.far) {
        q.far = mrReach([u], side, 400) || { dist: {}, par: {} };
        q.all = Object.keys(q.far.dist).map(Number).filter(function (n) { return q.far.dist[n] > 0 && n !== u.at && aqFree(n, u); }).sort(function (a, b) { return q.far.dist[a] - q.far.dist[b]; });
        q.ok = q.all.filter(safe);
      }
      if (!q.all.length) {
        delete S[u.id];
        return;
      }
      if (!q.ok.length) {
        S[u.id] = "edge";
        return;
      }
      var g = q.ok.filter(function (n) { return !taken[n] && !got[n]; })[0];
      if (g === undefined) return;
      var s = mrStretch([u], side, g, q.far, function (n) { return !safe(n); });
      if (s.n === undefined) {
        S[u.id] = s.pa === "way" ? "edge" : s.pa;
        return;
      }
      taken[g] = 1;
      moves.push([u, s.n, s.via, q.u.id]);
    });
    us.forEach(function (u) { delete u.__aq; });
  });
  /* units that are alike and take the same way go as one plan */
  var one = {};
  moves.forEach(function (m) {
    var key = m[3] + "|" + m[0].at + "|" + m[1] + "|" + m[2].join("-");
    (one[key] = one[key] || [m[1], m[2], []])[2].push(m[0]);
  });
  Object.keys(one).forEach(function (q) { mrExec(k, one[q][2], one[q][0], one[q][1], "aq", 1); });
  if (!Object.keys(S).length) delete G.aq[k];
}
function aqSet(k, it) {
  var side = mrSide(k),
    ids = {},
    n = 0;
  if (it.on && (!G || PH[G.ph] !== "Move" || sbFree())) return "Auto-conquer is switched on in the Move phase.";
  Object.keys(it.ids || {}).forEach(function (i) {
    var u = it.ids[i] && unitById(+i);
    if (!u || u.dead || u.owner !== side || isCastle(u) || (crChSeat(k) && !crChIds(k, it.ids)[u.id])) return;
    ids[i] = true;
    n++;
  });
  if (!n) return "Select the units first.";
  G.aq = G.aq || {};
  var S = (G.aq[k] = G.aq[k] || {});
  Object.keys(ids).forEach(function (i) {
    if (it.on) S[i] = 1;
    else delete S[i];
  });
  if (!it.on) {
    if (msOn()) mrUnplan(side, "aq", ids);
    if (!Object.keys(S).length) delete G.aq[k];
    return "";
  }
  mrDrop(k, ids);
  if (msOn()) mrUnplan(side, "mr", ids);
  aqPlan(k, ids);
  return G.aq[k] && Object.keys(ids).some(function (i) { return G.aq[k][i]; }) ? "" : "There is no empty space left that these units can get to.";
}
function aqPress() {
  var us = mrPickUnits(),
    ids = {};
  if (!us.length) {
    bmsg = "Select the units first.";
    render();
    return;
  }
  us.forEach(function (u) { ids[u.id] = true; });
  mrSend({ a: "autoq", ids: ids, on: !us.every(aqHas) });
}
/* the small sign on map tokens of stacks with such units */
function aqSigns(A) {
  var old = document.getElementById("aqlayer"),
    by = {},
    sig = "";
  if (A) G.units.forEach(function (u) { if (A[u.id] && !u.dead && !u.on) by[u.at + "|" + u.owner + "|" + u.def] = by[u.at + "|" + u.owner + "|" + u.def] || A[u.id]; });
  var L = Object.keys(by)
    .map(function (q) {
      var t = tokG.querySelector('[data-tok="' + q + '"]');
      return t ? [+t.getAttribute("data-x") - 11, t.getAttribute("data-tp") ? +t.getAttribute("data-tp") + 6 : +t.getAttribute("data-y") - 10, by[q] === 1 ? 1 : 0] : null;
    })
    .filter(Boolean);
  sig = L.join(";");
  if (old && old.isConnected && old.__sig === sig && old.parentNode === tokG.parentNode) return;
  if (old) old.remove();
  if (!L.length || !tokG.parentNode) return;
  old = el("g", { id: "aqlayer", "pointer-events": "none" });
  old.__sig = sig;
  tokG.parentNode.insertBefore(old, tokG.nextSibling);
  L.forEach(function (p) {
    var g = el("g", { transform: "translate(" + p[0] + " " + p[1] + ")", opacity: p[2] ? 1 : 0.55 }, old);
    el("circle", { r: 6.5, fill: "#1b7a45", stroke: "#fff", "stroke-width": 1.3 }, g);
    el("path", { d: p[2] ? "M-3 1.2 A3.2 3.2 0 1 1 1 3.1 M-3.4 -2 L-3 1.4 L0 .2" : "M-1.6 -2.6 V2.6 M1.6 -2.6 V2.6", fill: "none", stroke: "#fff", "stroke-width": 1.5, "stroke-linecap": "round" }, g);
  });
}
window.RealmAuto = { set: aqSet, plan: aqPlan, has: aqHas, press: aqPress };
