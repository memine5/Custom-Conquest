/* ===== Bots: what each level does in each phase (Request CU) =====
   Version 1: units only (recruit, move, fight). Combat rounds run on their own; hit picks are made automatically. */
var BOTATK = { easy: 2, normal: 1.3, hard: 1.15 };
function botBrain(k, m) {
  var ph = PH[G.ph],
    cd = botCard(k, m);
  if (cd) return cd;
  if (ph === "Setup" || ph === "Recruit") return botBuy(k, m);
  if (ph === "Move" && G.ms !== "prep") return botMove(k, m);
  return null;
}
function botUnitScore(d, k) {
  return (Math.sqrt(botHits(d) * (+d.hp || 1)) + 0.15 * (+d.move || 0)) / Math.max(1, priceFor(d, k));
}
function botBuy(k, m) {
  var lv = botLevel(k),
    g = G.gold[k];
  if (lv === "easy" && g <= m.g0 * 0.4) return null;
  var cs = castlesOf(k);
  if (!cs.length) return null;
  var cand = roster().filter(function (d) {
    return botBuyable(d, k) && priceFor(d, k) <= g && !m.bad["d" + d.id];
  });
  if (!cand.length) return null;
  var d;
  if (lv === "easy") d = cand[Math.floor(botRand() * cand.length)];
  else if (lv === "normal") {
    d = null;
    for (var i = 0; i < 3; i++) {
      var c = cand[Math.floor(botRand() * cand.length)];
      if (!d || botUnitScore(c, k) > botUnitScore(d, k)) d = c;
    }
  } else {
    d = cand.slice().sort(function (a, b) {
      return botUnitScore(b, k) - botUnitScore(a, k);
    })[0];
  }
  /* castles: the capital first for the strong levels; Easy picks any */
  var spots = [];
  cs.forEach(function (u) {
    if (spots.indexOf(u.at) < 0) spots.push(u.at);
  });
  if (lv === "easy") spots.sort(function () {
    return botRand() - 0.5;
  });
  else
    spots.sort(function (a, b) {
      var ua = G.units.filter(function (u) {
          return u.at === a && u.owner === k && !u.dead;
        }).length,
        ub = G.units.filter(function (u) {
          return u.at === b && u.owner === k && !u.dead;
        }).length;
      return ua - ub;
    });
  for (var s = 0; s < spots.length; s++)
    if (!placeCheck(d, k, spots[s]).err) return { a: "buy", def: d.id, at: spots[s] };
  m.bad["d" + d.id] = 1;
  return botBuy(k, m);
}
/* the units that stay home at a capital (the weakest first, until the space is safe enough) */
function botKeep(k, at, S, info) {
  var lv = botLevel(k),
    c = cells[at];
  if (lv === "easy") return [];
  if (!(c.cap === k || castlesOf(k).some(function (u) {
    return u.at === at;
  })))
    return [];
  var stay = G.units.filter(function (u) {
      return u.at === at && u.owner === k && !u.dead && S.indexOf(u) < 0;
    }),
    need = lv === "hard" ? 1.1 * ((info.near[at] || 0) + (info.epow[at] || 0)) : 0,
    keep = [],
    left = S.slice().sort(function (a, b) {
      return botPow([a]) - botPow([b]);
    });
  while (left.length && (stay.length + keep.length < 1 || botPow(stay.concat(keep)) < need)) keep.push(left.shift());
  return keep;
}
function botMove(k, m) {
  var lv = botLevel(k),
    thr = BOTATK[lv] || 1.3,
    info = botInfo(k),
    jit = lv === "easy" ? 1.5 : lv === "normal" ? 0.3 : 0;
  var mine = G.units.filter(function (u) {
    return u.owner === k && !u.dead && !u.cd && !u.on && u.left > 0;
  });
  var by = {};
  mine.forEach(function (u) {
    (by[u.at] = by[u.at] || []).push(u);
  });
  var best = null,
    march = null;
  Object.keys(by).forEach(function (a) {
    a = +a;
    var keep = botKeep(k, a, by[a], info),
      mv = by[a].filter(function (u) {
        return keep.indexOf(u) < 0;
      }),
      cls = {};
    mv.forEach(function (u) {
      var key = u.left + "|" + (isSeaU(u) ? 1 : 0) + "|" + (kw(u, "flying") ? 1 : 0);
      (cls[key] = cls[key] || []).push(u);
    });
    Object.keys(cls).forEach(function (ck) {
      var C = cls[ck].slice().sort(function (x, y) {
          return botPow([y]) - botPow([x]);
        }),
        ids = {};
      C.forEach(function (u) {
        ids[u.id] = true;
      });
      var r = computeReach(ids, k);
      if (!r) return;
      Object.keys(r.dist).forEach(function (t) {
        t = +t;
        if (!(r.dist[t] > 0)) return;
        var c = cells[t],
          ep = info.epow[t] || 0,
          bt = ep > 0 || (c.dungeon && !c.sea);
        if (c.dungeon && !(ep > 0)) ep = lv === "easy" ? 99 : 4;
        var val = info.val[t] || 0,
          sub,
          sc;
        if (bt) {
          var all = botPow(C);
          if (all < thr * ep) return;
          if (lv === "normal") {
            sub = [];
            for (var i = 0; i < C.length && botPow(sub) < thr * 1.1 * ep; i++) sub.push(C[i]);
          } else sub = C;
          sc = val + 0.5 * Math.min(4, botPow(sub) / Math.max(0.1, ep)) + (lv === "hard" ? 1 : 0);
        } else {
          if (val <= 0) {
            /* march towards something worth taking */
            var dn = info.dtt[t],
              da = info.dtt[a];
            if (dn !== undefined && (da === undefined || dn < da) && !(info.near[t] > 1.5 * botPow(C))) {
              var ms = 1 + (da === undefined ? 1 : da - dn) * 0.01;
              if (!march || ms > march.sc) march = { sc: ms, C: C, ids: ids, t: t };
            }
            return;
          }
          sub = [C[C.length - 1]];
          sc = val;
        }
        sc += (jit ? (botRand() - 0.5) * 2 * jit : 0) - 0.05 * r.dist[t];
        var mi = {};
        sub.forEach(function (u) {
          mi[u.id] = true;
        });
        if (m.bad[botBad({ ids: mi, to: t })]) return;
        if (sc > 0.05 && (!best || sc > best.sc)) best = { sc: sc, ids: mi, t: t };
      });
    });
  });
  var pick = best;
  if (!pick && march && !m.bad[botBad({ ids: march.ids, to: march.t })]) pick = march;
  if (!pick) return null;
  return { a: "move", ids: pick.ids, to: pick.t };
}
