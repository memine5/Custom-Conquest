/* ===== Conquer button: spread the selected units over every neutral space (sea only for ships and Flying units) they can reach ===== */
/* a neutral space: nobody owns it, no units in it, no dungeon; land, or sea for a ship or a Flying unit u */
function cqNeutral(n, u) {
  var c = cells[n];
  if (c && c.sea && u) {
    var m = {};
    m[u.id] = true;
    if (!(isSeaU(u) || kw(u, "flying")) || seaNoStop(m, n, u.owner)) return false;
  } else if (c && c.sea) return false;
  return (
    !!c &&
    !c.dungeon &&
    !c.owner &&
    !G.units.some(function (u) {
      return u.at === n && !u.dead && !u.cd;
    })
  );
}
/* plan: [{n: space, ids: {unit id: true}}]. One unit stays on each space that has two or more selected units; the others fill
   the neutral spaces nearest first (spreading outward), and any left over join the outermost spaces, so more units end up at the edge. */
function conquerPlan(units, seat) {
  var reach = {},
    options = {},
    tg = {},
    at = {};
  units.forEach(function (u) {
    at[u.at] = (at[u.at] || 0) + 1;
    var m = {};
    m[u.id] = true;
    var r = computeReach(m, seat);
    reach[u.id] = r;
    options[u.id] = 0;
    if (!r) return;
    Object.keys(r.dist).forEach(function (k) {
      var n = +k;
      if (r.dist[n] > 0 && n !== u.at && cqNeutral(n, u)) {
        tg[n] = Math.min(tg[n] === undefined ? 99 : tg[n], r.dist[n]);
        options[u.id]++;
      }
    });
  });
  var can = function (u, n) {
    var r = reach[u.id];
    return !!r && r.dist[n] > 0 && n !== u.at && cqNeutral(n, u);
  };
  /* one unit per origin space stays: the one with the fewest places to go */
  var stay = {},
    free = units.slice();
  Object.keys(at).forEach(function (o) {
    if (at[o] < 2) return;
    var best = null;
    units.forEach(function (u) {
      if (u.at === +o && (!best || options[u.id] < options[best.id])) best = u;
    });
    if (best) stay[best.id] = true;
  });
  free = free.filter(function (u) {
    return !stay[u.id];
  });
  var order = Object.keys(tg)
      .map(Number)
      .sort(function (a, b) {
        return tg[a] - tg[b] || a - b;
      }),
    used = {},
    to = {};
  function give(n, u) {
    used[u.id] = true;
    (to[n] = to[n] || {})[u.id] = true;
  }
  /* round 1: a unit for every space, nearest first so the spread grows outward without gaps (the unit with the fewest choices first) */
  order.forEach(function (n) {
    var best = null;
    free.forEach(function (u) {
      if (used[u.id] || !can(u, n)) return;
      if (!best || options[u.id] < options[best.id]) best = u;
    });
    if (best) give(n, best);
  });
  /* round 2: the rest go to the outermost spaces (farthest first), one more each time round */
  var left = free.filter(function (u) {
    return !used[u.id];
  });
  left.forEach(function (u) {
    var cand = order.filter(function (n) {
      return can(u, n);
    });
    if (!cand.length) return;
    cand.sort(function (a, b) {
      return Object.keys(to[a] || {}).length - Object.keys(to[b] || {}).length || tg[b] - tg[a] || a - b;
    });
    give(cand[0], u);
  });
  return Object.keys(to).map(function (n) {
    return { n: +n, ids: to[n] };
  });
}
function conquerMove() {
  if (!G || !moveOn()) return;
  var ids = Object.keys(moveSel).filter(function (k) {
    return moveSel[k];
  });
  var units = G.units.filter(function (u) {
    return ids.indexOf(String(u.id)) >= 0 && movable(u);
  });
  if (!units.length) {
    bmsg = "Select the units to send first.";
    render();
    return;
  }
  var plan = conquerPlan(units, acting);
  if (!plan.length) {
    bmsg = "No neutral space is in reach of the selected units.";
    render();
    return;
  }
  var left = {},
    errs = [],
    done = 0;
  units.forEach(function (u) {
    left[u.id] = true;
  });
  moveSel = {};
  reach = null;
  plan.forEach(function (p) {
    var er = perform({ a: "move", ids: p.ids, to: p.n, atk: 0 });
    if (er) errs.push(er);
    else {
      done++;
      Object.keys(p.ids).forEach(function (k) {
        delete left[k];
      });
    }
  });
  /* the units that stayed behind stay selected where they are */
  Object.keys(left).forEach(function (k) {
    moveSel[k] = true;
  });
  bmsg = errs.length ? errs[0] : "Conquer: " + done + (done === 1 ? " space" : " spaces") + " filled.";
  render();
}
window.RealmConquer = { conquerPlan: conquerPlan, conquerMove: conquerMove, cqNeutral: cqNeutral };
