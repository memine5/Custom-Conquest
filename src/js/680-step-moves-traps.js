/* ===== moves step through every space: traps on the route trigger in order ===== */
(function () {
  var dm0 = doMove;
  doMove = function (idm, n, seat, via) {
    if (!G || !G.traps || !G.traps.length) return dm0.apply(this, arguments);
    var r = computeReach(idm, seat);
    if (!r || !(r.dist[n] > 0)) return dm0.apply(this, arguments);
    var ok2 = {};
    G.units.forEach(function (u) {
      if (idm[u.id] && u.owner === seat && canStep(u)) ok2[u.id] = true;
    });
    var sl = G.units.filter(function (u) {
      return ok2[u.id] && !(u.on && ok2[u.on]);
    });
    if (!sl.length) return dm0.apply(this, arguments);
    if (
      sl.every(function (u) {
        return u.def === "wizard";
      }) &&
      !!tHas(seat, "wiztp")
    )
      return dm0.apply(this, arguments);
    if (
      sl.some(function (u) {
        return hasKw(def(u.def), "the hydra");
      })
    )
      return dm0.apply(this, arguments);
    var from = sl[0].at,
      path = [],
      z = r.par[n],
      rv = via && via.length ? routeVia(idm, seat, via, n) : null;
    if (rv) path = rv.mid.slice().reverse();
    else
      while (z !== undefined && z !== from) {
        path.push(z);
        z = r.par[z];
      }
    path.reverse();
    if (
      !path.some(function (c) {
        return G.traps.some(function (t) {
          return t.at === c && foe(t.o, seat);
        });
      })
    )
      return dm0.apply(this, arguments);
    var steps = path.concat([n]),
      route = [from],
      cur = sl.slice(),
      ids = {},
      tfs = [],
      L0 = logs.length,
      stopAt = null,
      why = "";
    cur.forEach(function (u) {
      ids[u.id] = true;
    });
    for (var i = 0; i < steps.length; i++) {
      var w = steps[i],
        lg0 = logs.length,
        e = dm0.call(this, ids, w, seat);
      if (e) {
        if (i === 0) return e;
        why = e;
        break;
      }
      for (var li = 0; li < Math.max(1, logs.length - lg0) && li < logs.length; li++) {
        if (/ moves \d+ units? to /.test(logs[li])) {
          logs.splice(li, 1);
          break;
        }
      }
      route.push(w);
      if (G.tfx && tfs.indexOf(G.tfx) < 0) tfs.push(G.tfx);
      cur = cur.filter(function (u) {
        return !u.dead && u.at === w;
      });
      if (!cur.length) {
        stopAt = w;
        break;
      }
      if (i < steps.length - 1) {
        if (
          cur.some(function (u) {
            return u.stuck === G.turn;
          }) ||
          G.units.some(function (x) {
            return x.at === w && !x.dead && !x.cd && foe(x.owner, seat);
          })
        ) {
          stopAt = w;
          break;
        }
        var rest = steps.slice(i + 1),
          nx = rest[0];
        ids = {};
        cur.forEach(function (u) {
          ids[u.id] = true;
        });
        var rr = computeReach(ids, seat);
        if (!rr || !(rr.dist[nx] > 0) || rr.dist[n] === undefined) {
          stopAt = w;
          why = "slow";
          break;
        }
      }
    }
    var end = route[route.length - 1];
    if ((G.mvseq && cur.length) || true) {
      var seen = {};
      G.units.forEach(function (u) {
        if (
          !sl.some(function (x) {
            return x.id === u.id || u.on === x.id;
          })
        )
          return;
        var m = u.mv;
        if (!m || seen[m.s]) return;
        seen[m.s] = 1;
        m.r = route.slice();
      });
    }
    var tot = sl.length;
    log(
      F[seat].name +
        " moves " +
        tot +
        (tot === 1 ? " unit" : " units") +
        " to " +
        cells[end].name +
        (end !== n ? " (stopped short of " + cells[n].name + ")" : "") +
        ".",
    );
    if (tfs.length > 1) {
      var last = tfs[tfs.length - 1],
        ev = [];
      tfs.forEach(function (t) {
        ev = ev.concat(t.ev || []);
      });
      last.ev = ev;
      G.tfx = last;
    } else if (tfs.length === 1) G.tfx = tfs[0];
    return "";
  };
})();
