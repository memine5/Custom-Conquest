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
/* plan: [{n: space, ids: {unit id: true}}] one unit per neutral space, nearest spaces first */
function conquerPlan(units, seat) {
  var reach = {},
    options = {},
    tg = {};
  units.forEach(function (u) {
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
  var order = Object.keys(tg)
      .map(Number)
      .sort(function (a, b) {
        return tg[a] - tg[b] || a - b;
      }),
    used = {},
    plan = [];
  order.forEach(function (n) {
    /* the free unit that can reach it with the fewest other choices, then the shortest way */
    var best = null;
    units.forEach(function (u) {
      if (used[u.id]) return;
      var r = reach[u.id];
      if (!r || !(r.dist[n] > 0)) return;
      if (!best || options[u.id] < options[best.id] || (options[u.id] === options[best.id] && r.dist[n] < reach[best.id].dist[n])) best = u;
    });
    if (!best) return;
    used[best.id] = true;
    var ids = {};
    ids[best.id] = true;
    plan.push({ n: n, ids: ids });
  });
  return plan;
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
  /* the units that were not needed stay selected where they are */
  Object.keys(left).forEach(function (k) {
    moveSel[k] = true;
  });
  bmsg = errs.length ? errs[0] : "Conquer: " + done + (done === 1 ? " space" : " spaces") + " filled.";
  render();
}
window.RealmConquer = { conquerPlan: conquerPlan, conquerMove: conquerMove, cqNeutral: cqNeutral };
