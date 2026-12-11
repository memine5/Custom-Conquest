/* ===== Bots: strength and value maths (Request CU) =====
   Everything here reads only what the bot's seat may see: with acting = the bot's seat, fogged() and hidU() hide
   what that kingdom cannot see. Other players' hands, traps and gold are never looked at. */
function botP(f) {
  return f > 0 ? Math.max(0, Math.min(1, (f - RULES.hit + 1) / f)) : 0;
}
/* expected hits per combat round of one unit (or one definition) */
function botHits(u) {
  if (u.dice) {
    var h = 0;
    u.dice.forEach(function (f) {
      h += botP(f);
    });
    return h;
  }
  var d = def(u.def || u.id) || u,
    op = String(d.dmg || "").split(/\s+or\s+/i),
    m = /(\d+)\s*d\s*(\d+)/i.exec(op[0] || "");
  return m ? +m[1] * botP(+m[2]) : 0;
}
function botHp(u) {
  if (u.hp != null && u.def) return u.hp;
  var d = def(u.id) || u;
  return +d.hp || 1;
}
/* a group's strength: it grows with the number of units (hits per round times hit points, square-rooted) */
function botPow(us) {
  var h = 0,
    hp = 0;
  us.forEach(function (u) {
    h += botHits(u);
    hp += botHp(u);
  });
  return Math.sqrt(h * hp);
}
function botSeen(u) {
  return !u.dead && !u.cd && !hidU(u) && !fogged(u.at);
}
/* what bot k can see this moment: enemy strength on each space and next to it, and how far every space is from
   something worth taking */
function botInfo(k) {
  var epow = {},
    near = {},
    by = {};
  G.units.forEach(function (u) {
    if (!foe(k, u.owner) || !botSeen(u)) return;
    (by[u.at] = by[u.at] || []).push(u);
  });
  Object.keys(by).forEach(function (n) {
    epow[n] = botPow(by[n]);
  });
  cells.forEach(function (c, n) {
    var s = 0;
    c.nb.forEach(function (w) {
      s += epow[w] || 0;
    });
    near[n] = s;
  });
  var info = { epow: epow, near: near, foes: by, val: {}, dtt: {} };
  var q = [],
    n0;
  cells.forEach(function (c, n) {
    if (c.sea) return;
    var v = botVal(k, n);
    info.val[n] = v;
    if (v > 0) {
      info.dtt[n] = 0;
      q.push(n);
    }
  });
  for (var i = 0; i < q.length; i++) {
    n0 = q[i];
    cells[n0].nb.forEach(function (w) {
      if (cells[w].sea || info.dtt[w] !== undefined) return;
      info.dtt[w] = info.dtt[n0] + 1;
      q.push(w);
    });
  }
  return info;
}
/* what taking space n is worth to kingdom k (0 = nothing, e.g. its own land) */
function botVal(k, n) {
  var c = cells[n],
    lv = botLevel(k);
  if (c.sea) return ownC(c, k) ? 0 : 0.3;
  if (ownC(c, k) || (c.owner && allied(k, c.owner))) return 0;
  var v = c.owner ? 3 : 2;
  if (c.cap && c.cap !== k) v += 8;
  if (c.dungeon) v += 3;
  if (c.reg >= 0 && regs[c.reg]) {
    var g = regs[c.reg],
      miss = g.cells.filter(function (x) {
        return !ownC(cells[x], k);
      }).length;
    if (miss === 1) v += g.bonus * (lv === "hard" ? 1.2 : 0.8) + 2;
    else if (g.cells.length)
      v += (g.bonus / g.cells.length) * (1 + (g.cells.length - miss) / g.cells.length) * (lv === "hard" ? 1.5 : 1);
  }
  return v;
}
/* the cheapest recruit that bot k would ever buy */
function botBuyable(d, k) {
  return (
    !d.elite &&
    d.cost > 0 &&
    d.id !== "castle" &&
    !hasKw(d, "seaborne") &&
    !hasKw(d, "transportation") &&
    botHits(d) > 0
  );
}
function botCheap(k) {
  var lo = 1e9;
  roster().forEach(function (d) {
    if (botBuyable(d, k)) lo = Math.min(lo, priceFor(d, k));
  });
  return lo;
}
function botBuyOK(k) {
  return !!G.gold && G.gold[k] >= botCheap(k) && castlesOf(k).length > 0;
}
