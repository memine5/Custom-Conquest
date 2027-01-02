/* ===== Battle forecast (Request KQ, lobby rule `fcast`, off by default, G.fcast) =====
   Words and losses ("Likely win, about 4 losses") in the label while units are aimed at an enemy space, and on a declared battle in the Combat Plan step.
   fcWorld = the fight as THIS screen may know it: copies of the units the map shows (erSee, a disguise counts as what it looks like), never the real
   game; a host works on the copy its own seat would get. fcModel asks the real rules (rollSet, okT's helpers, kw, lvlB) once per kind of unit and
   turns them into a few numbers; fcFight then plays the fight FCN times with those numbers only. Hidden units and hand cards are left out without a hint.
   **An ability that changes a fight outside rollSet, level, First strike or hits per roll has to be put in fcModel** (t341 compares with real fights). */
var FCN = 300,
  FCA = { key: "", run: 0, tm: 0, out: null, memo: {}, ver: 0 };
function fcOn() {
  return !!(G && G.fcast);
}
/* the numbers of one kind of unit: k = [die, bonus, always] per roll in the first and in the later combat rounds */
function fcModel(W, b) {
  var g0 = G,
    c0 = CTX,
    l0 = log,
    out = { C: [], U: [], S: [] },
    by = {};
  G = W;
  CTX = b;
  log = function () {};
  try {
    /* what happens before the first dice: a Juggernaut smashes castles, Siege warfare silences them */
    if (!b.round) {
      var ram = W.units.filter(function (u) { return u.at === b.at && jugMode(u) === "ram" && b.att[u.owner]; });
      if (ram.length)
        W.units = W.units.filter(function (x) {
          return !(x.at === b.at && (isCastle(x) || x.def === "fort") && ram.some(function (j) { return foe(x.owner, j.owner); }));
        });
      sgSilence(b);
    }
    /* The Lich raises a Foot Soldier for every other unit of its side that dies: one stands ready as the pattern for them */
    inB(b).forEach(function (u) {
      if (u.def === "lich" && u.at === b.at && !noSeat(u.owner) && !W.units.some(function (x) { return x.fcx === u.owner; }))
        W.units = W.units.concat([{ id: -900 - u.owner, def: "foot", owner: u.owner, at: b.at, hp: 1, left: 0, fcx: u.owner }]);
    });
    var us = inB(b);
    us.forEach(function (u) {
      var c = Object.assign({}, u, { id: 0, hp: 0, mv: 0, left: 0, org: 0, orgT: 0, moved: 0, on: 0, lrz: 0, at: 0, fx: 0, fcx: 0, dice: u.dice ? u.id : 0 }),
        key = JSON.stringify(c) + (b.flk && b.flk[u.id] ? "f" : "") + (b.pre && b.pre[u.id] ? "p" : "") + (jugMode(u) === "art" && u.at !== b.at ? "a" : ""),
        q = by[key];
      if (!q) {
        q = by[key] = { r: u, n: 0, ids: [] };
        out.C.push(q);
      }
      if (u.fcx) {
        q.rz = true;
        return;
      }
      q.n++;
      out.U.push([out.C.indexOf(q), u.dice ? u.dice.length : Math.max(1, u.hp + (u.sh || 0)), carriedBy(u.id).length]);
    });
    var foot = {};
    us.forEach(function (u) {
      if (baseId(u) === "foot") foot[u.owner] = (foot[u.owner] || 0) + 1;
      if (out.S.indexOf(u.owner) < 0) out.S.push(u.owner);
    });
    /* Scary works only while one of them still stands: taken out here and put back in rolls() */
    us.forEach(function (u) {
      if (!kw(u, "scary")) return;
      u.fcs = 1;
      if (u.gk === "scary") u.gk = null;
      if (u.gx) u.gx = u.gx.filter(function (x) { return x !== "scary"; });
    });
    var reps = out.C.map(function (q) { return q.r; }),
      sinOf = {};
    out.C.forEach(function (q) {
      var u = q.r;
      q.o = u.owner;
      q.cost = def(u.def).cost || 0;
      q.cast = isCastle(u);
      q.g = u.dice ? u.dice.slice().sort(function (a, c) { return a - c; }) : null;
      q.boss = !!(u.bd && (isBoss(u) || u.def === "cr-god"));
      q.grit = kw(u, "grit");
      q.hard = kw(u, "grit") || !!foPlate(u) || !!wardedSpace(u);
      q.tough = kw(u, "tough");
      q.trans = kw(u, "transportation");
      q.away = jugMode(u) === "art" && u.at !== b.at;
      q.fort = u.def === "fort" && kw(u, "absorb");
      q.body = tType(u) === "fighter" && !!tU(u, "fguard");
      q.ft = tType(u) === "fighter";
      q.pow = kw(u, "powerful attack") ? 2 : 1;
      q.rage = kw(u, "blind rage");
      q.wrath = kw(u, "draconic wrath");
      q.crit = (q.ft && tU(u, "fcrit") ? 10 : 0) || (tType(u) === "dragon" && tU(u, "dcrit") ? 11 : 0);
      q.dmg = kw(u, "slashing winds") ? 2 : 1;
      q.cap = kw(u, "capsize");
      q.cut = kw(u, "cutthroat") ? (kw(u, "the infiltrator") ? 2 : 1) : 0;
      q.pois = tType(u) === "rogue" && !!tU(u, "rpois");
      q.elite = !!def(u.def).elite;
      q.breath = kw(u, "draconic breath");
      q.hulk = u.def === "cr-hulk";
      q.any = kw(u, "eldritch blast") || (typeof bkw === "function" && bkw(u, "vanishing")) || !!(G.bs && trophyHas(u.owner, "smoke"));
      q.mend = !u.dice && priHas(u, "mend") ? (u.def === "lich" ? 5 : 1) + (tType(u) === "priest" && tU(u, "pmed") ? 1 : 0) : 0;
      q.lich = u.def === "lich";
      q.curse = baseId(u) === "wizard" && !!tU(u, "wizadj");
      /* a revealed guardian has `rev`, which makes pick1 take the cheapest unit first */
      q.rev = u.rev ? -1 : 1;
      q.scary = !!u.fcs;
      q.clean = priClean(u);
      q.sin = false;
      if (kw(u, "strength in numbers")) {
        q.sin = true;
        q.sin1 = !sinOf[u.owner];
        sinOf[u.owner] = 1;
      }
      q.foot = baseId(u) === "foot";
      q.plain = u.def === "foot" || u.def === "fort" || q.cast || !!q.g;
      q.lv = [];
      q.fs = [];
      q.arc = [];
      q.dice = [];
      q.ext = [];
    });
    for (var r = 0; r < 2; r++) {
      b.round = r;
      if (r) {
        b.mods = [];
        b.pre = {};
        b.flk = {};
        b.evade = {};
        b.fav = Object.assign({}, b.efav || {});
      }
      var ev = b.evade || {};
      out.C.forEach(function (q) {
        q.lv[r] = lvlB(q.r, b);
        q.fs[r] = fstrike(q.r, b);
        q.arc[r] = karc(q.r, b);
        if (!r) q.ev = !!ev[q.o];
      });
      var R = rollSet(b, reps);
      out.C.forEach(function (q) {
        var l = R.filter(function (x) { return x.u === q.r; }).map(function (x) { return [x.fc || 6, x.nil ? -99 : x.v - x.r, x.rwf ? x.r : 0]; });
        if (q.g) {
          q.dice[r] = l.sort(function (a, c) { return a[0] - c[0]; });
          q.ext[r] = null;
          return;
        }
        /* rolls that depend on how many are still standing are counted again in every combat round */
        var sn = q.sin ? Math.min(10, Math.floor((foot[q.o] || 0) / 5)) : 0,
          ne = (q.grit ? 1 : 0) + (q.boss ? 1 : 0),
          nf = ne ? us.filter(function (x) { return x.owner !== q.o && (q.grit || foe(x.owner, q.o)); }).length * ne : 0,
          e = [null, null];
        if (q.sin) {
          var s8 = us.some(function (x) { return x.owner === q.o && baseId(x) === "foot" && tU(x, "sn8"); });
          if (q.sin1) for (var i = 0; i < sn; i++) l.pop();
          e[0] = [s8 ? 8 : 6, l.length ? l[0][1] : 0, l.length ? l[0][2] : 0];
        }
        if (ne) {
          for (var j = l.length - 1; j >= 0 && nf > 0; j--)
            if (l[j][0] === 6) {
              if (!e[1]) e[1] = l[j].concat([ne]);
              l.splice(j, 1);
              nf--;
            }
          e[1] = e[1] || [6, 0, 0, ne];
        }
        q.dice[r] = l;
        q.ext[r] = e;
      });
    }
    /* Manned guns: the crew shoots from its ship, which nobody in the battle can hit */
    Object.keys(b.assist || {}).forEach(function (id) {
      var a = W.units.filter(function (u) { return u.id === +id; })[0],
        n = a ? carriedBy(a.id).length : 0,
        D = [];
      while (n-- > 0) D.push([6, 0, 0]);
      if (!D.length || out.S.indexOf(a.owner) < 0) return;
      out.C.push({ r: a, n: 1, o: a.owner, lv: [9, 9], fs: [false, false], arc: [false, false], dice: [D, D], ext: [[null, null], [null, null]], away: true, ghost: true, pow: 1, dmg: 1, rev: 1, clean: true });
      out.U.push([out.C.length - 1, 1, 0]);
    });
    out.F = out.S.map(function (a) { return out.S.map(function (c) { return foe(a, c); }); });
    out.C.forEach(function (q) {
      q.s = out.S.indexOf(q.o);
      delete q.r;
    });
    out.me = out.S.map(function (o) { return o === acting; });
    out.us = out.S.map(function (o) { return !foe(acting, o); });
    out.fv = b.fav && Object.keys(b.fav).length ? out.S.map(function (o) { return !!b.fav[o]; }) : null;
  } finally {
    G = g0;
    CTX = c0;
    log = l0;
  }
  return out;
}
/* one fight; returns [won, my losses] */
function fcFight(M) {
  var C = M.C,
    nC = C.length,
    nS = M.S.length,
    L = C.map(function () { return []; }),
    alive = [],
    i,
    lost = 0,
    dead = 0;
  for (i = 0; i < nS; i++) alive[i] = 0;
  M.U.forEach(function (u) {
    L[u[0]].push([u[1], u[2]]);
    if (!C[u[0]].ghost) alive[C[u[0]].s]++;
  });
  function over() {
    for (var a = 0; a < nS; a++) if (alive[a]) for (var c = 0; c < nS; c++) if (alive[c] && M.F[a][c]) return false;
    return true;
  }
  var mends,
    fell = [];
  function kill(c, j) {
    var q = C[c],
      t = L[c][j];
    if (!q.cast && mends) {
      var h = -1;
      for (var z = 0; z < nC; z++) if (C[z].mend && C[z].s === q.s && L[z].length - (z === c ? 1 : 0) > 0) if (h < 0 || C[z].lich) h = z;
      if (h >= 0 && !q.g) {
        var m = mends[q.s] || (mends[q.s] = [0, 0]);
        if (!m[1]) for (var y = 0; y < nC; y++) if (C[y].mend && C[y].s === q.s) m[1] = Math.max(m[1], C[y].mend);
        if (m[0] < m[1]) {
          m[0]++;
          var np = -1;
          for (var y2 = 0; y2 < nC; y2++) if (C[y2].mend && C[y2].s === q.s) np += L[y2].length;
          if (q.mend) np--;
          if (1 + Math.floor(Math.random() * (C[h].lich ? 10 : 6)) + Math.min(5, np) >= 6) {
            t[0] = 1;
            return;
          }
        }
      }
    }
    L[c][j] = L[c][L[c].length - 1];
    L[c].pop();
    alive[q.s]--;
    if (!q.plain) fell[q.s] = (fell[q.s] || 0) + 1;
    if (q.curse) dead = dead || [];
    if (q.curse) dead.push(c);
    if (M.me[q.s] && !q.cast) lost += 1 + t[1];
  }
  function pick(a, v, low) {
    /* the kind of unit a hit goes to, -1 = nobody */
    var mn = 99,
      z,
      q,
      fort = null,
      bod = null,
      s = a.s;
    for (z = 0; z < nC; z++)
      if (L[z].length && M.F[s][C[z].s]) {
        if (C[z].fort) (fort = fort || {})[C[z].s] = 1;
        if (C[z].body) (bod = bod || {})[C[z].s] = 1;
      }
    var ok = [];
    for (z = 0; z < nC; z++) {
      q = C[z];
      if (!L[z].length || !M.F[s][q.s] || q.away || (q.hard && v < 7) || (fort && fort[q.s] && !q.fort) || (bod && bod[q.s] && !q.ft && q.lv[rd] === 2)) continue;
      ok.push(z);
      if (q.lv[rd] < mn) mn = q.lv[rd];
    }
    if (!ok.length) return -1;
    var best = -1,
      bl = -999,
      bc = -999,
      rv = a.rev,
      n = 0,
      mx = a.any ? 99 : mn + (a.arc[rd] ? 1 : 0),
      cut = !low && a.cut && (a.cut > 1 || round === 0),
      cas = false,
      tr = false;
    if (!low && a.hulk) cas = ok.some(function (w) { return C[w].cast; });
    if (!low && a.cap) tr = ok.some(function (w) { return C[w].trans && !C[w].g; });
    if (cut) {
      cut = ok.some(function (w) { return !C[w].cast; });
      if (cut) mx = 99;
    }
    for (var i2 = 0; i2 < ok.length; i2++) {
      z = ok[i2];
      q = C[z];
      if (cas && !q.cast) continue;
      if (cut && q.cast) continue;
      if (tr && !cas) {
        if (!q.trans) continue;
      } else if (!cas && q.lv[rd] > mx) continue;
      if (low && q.lv[rd] !== 1) continue;
      if (a.arc[rd] && !low && !cut && !cas && !q.g) {
        /* any of them, one unit as likely as the other */
        n += L[z].length;
        if (Math.random() * n < L[z].length) best = z;
        continue;
      }
      if (q.g) {
        var d = q.g[q.g.length - L[z][0][0]];
        if (best < 0 || !C[best].g || d < bc) {
          if (best >= 0 && !C[best].g && C[best].lv[rd] >= q.lv[rd]) continue;
          best = z;
          bl = q.lv[rd];
          bc = d;
        }
        continue;
      }
      if (rv * q.lv[rd] > bl || (rv * q.lv[rd] === bl && rv * q.cost > bc)) {
        best = z;
        bl = rv * q.lv[rd];
        bc = rv * q.cost;
        n = L[z].length;
      } else if (rv * q.lv[rd] === bl && rv * q.cost === bc) {
        n += L[z].length;
        if (Math.random() * n < L[z].length) best = z;
      }
    }
    return best;
  }
  function hit(a, v) {
    var n = a.pow * (a.rage && v >= 15 ? 2 : 1) * (a.wrath && round % 2 === 1 ? 2 : 1) * (a.crit && v >= a.crit ? 2 : 1);
    while (n-- > 0) {
      var c = pick(a, v, false);
      if (c < 0) return;
      var q = C[c];
      if (v < 7 && (q.tough || (round === 0 && q.ev))) continue;
      var j = q.g ? 0 : Math.floor(Math.random() * L[c].length),
        t = L[c][j];
      t[0] -= q.g ? 1 : a.pois && round === 0 && !q.cast && !q.elite ? 99 : a.dmg;
      if (t[0] <= 0) kill(c, j);
      if (a.breath && !q.g && q.lv[rd] === 1) {
        var c2 = pick(a, v, true);
        if (c2 >= 0) {
          var j2 = Math.floor(Math.random() * L[c2].length);
          L[c2][j2][0] -= 1;
          if (L[c2][j2][0] <= 0) kill(c2, j2);
        }
      }
    }
  }
  function low(q) {
    if (!q.clean) for (var z = 0; z < nC; z++) if (C[z].scary && L[z].length && M.F[q.s][C[z].s]) return 1;
    return 0;
  }
  /* minus 1 never makes a d6 roll worse */
  function bon(d, sc) {
    return d[0] === 6 && d[1] > -90 ? Math.max(0, d[1] - sc) : d[1] - sc;
  }
  function rolls(c, n, H) {
    var q = C[c],
      D = q.dice[rd],
      e = q.ext[rd],
      st = q.g ? D.length - L[c][0][0] : 0,
      x,
      y,
      sc = low(q);
    function one(d) {
      var r = d[2] || 1 + Math.floor(Math.random() * d[0]),
        v = r + bon(d, sc);
      if (v < 6 && round === 0 && M.fv && M.fv[q.s] && !d[2]) v = 1 + Math.floor(Math.random() * d[0]) + bon(d, sc);
      if (v >= 6) H.push(c, v);
    }
    for (x = 0; x < n; x++) for (y = Math.max(0, st); y < D.length; y++) one(D[y]);
    if (e && e[1]) {
      var en = 0;
      for (x = 0; x < nS; x++) if (q.grit ? x !== q.s : M.F[q.s][x]) en += alive[x];
      for (x = 0; x < n * en * e[1][3]; x++) one(e[1]);
    }
  }
  function numbers(s, H, want) {
    /* Strength in numbers: with the first Foot Soldiers that roll */
    for (var z = 0; z < nC; z++)
      if (C[z].sin && C[z].s === s && L[z].length) {
        if (C[z].fs[rd] !== want) return;
        var f = 0;
        for (var y = 0; y < nC; y++) if (C[y].foot && C[y].s === s) f += L[y].length;
        for (y = Math.min(10, Math.floor(f / 5)); y > 0; y--) {
          var d = C[z].ext[rd][0],
            v = (d[2] || 1 + Math.floor(Math.random() * d[0])) + bon(d, low(C[z]));
          if (v >= 6) H.push(z, v);
        }
        return;
      }
  }
  var round = 0,
    rd = 0;
  function volley(H) {
    for (var x = 0; x < H.length; x += 2) hit(C[H[x]], H[x + 1]);
    if (dead) {
      var w = dead,
        K = [];
      dead = 0;
      w.forEach(function (c) {
        C[c].dice[rd].forEach(function (d) {
          var v = 1 + Math.floor(Math.random() * d[0]) + d[1];
          if (v >= 6) K.push(c, v);
        });
      });
      volley(K);
    }
  }
  while (round < 40 && !over()) {
    rd = round ? 1 : 0;
    mends = {};
    for (var st = 0; st < 2; st++) {
      var H = [];
      for (i = 0; i < nC; i++) if (C[i].fs[rd] === !st && L[i].length) rolls(i, L[i].length, H);
      for (i = 0; i < nS; i++) numbers(i, H, !st);
      volley(H);
    }
    for (i = 0; i < nC; i++)
      if (C[i].lich && L[i].length && fell[C[i].s]) {
        for (var z2 = 0; z2 < nC; z2++)
          if (C[z2].rz && C[z2].s === C[i].s) {
            alive[C[i].s] += fell[C[i].s];
            while (fell[C[i].s]-- > 0) L[z2].push([1, -1]);
          }
        break;
      }
    fell = [];
    round++;
  }
  var win = false,
    bad = false;
  for (i = 0; i < nS; i++)
    if (alive[i]) {
      if (M.us[i]) win = true;
      else bad = true;
    }
  return [win && !bad ? 1 : 0, lost];
}
/* the fight at n: ids = units that are aimed at it (null = the battle that is declared there) */
function fcWorld(ids, n) {
  var R = NET.role === "host" && multi() ? snapshot(acting).G : G,
    see = [],
    b = null,
    plan = {};
  if (ids)
    (G.plans || []).forEach(function (p) {
      if (p.o === acting && p.to === n) p.ids.forEach(function (i) { plan[i] = 1; });
    });
  else {
    b = (G.battles || []).filter(function (x) { return x.at === n && !x.done; })[0];
    if (!b) return null;
  }
  var far = {};
  if (b) Object.keys(b.remote || {}).concat(Object.keys(b.assist || {})).forEach(function (i) { far[i] = 1; });
  R.units.forEach(function (u) {
    if (u.dead || u.cd) return;
    var go = ids && u.owner === acting && (ids[u.id] || plan[u.id] || (u.on && (ids[u.on] || plan[u.on])));
    if (!go && u.at !== n && !far[u.id] && !far[u.on] && !def(u.def).elite) return;
    if (!go && !erSee(u)) return;
    var c = JSON.parse(JSON.stringify(u)),
      look = u.owner === acting ? null : ilLook(u, acting);
    if (look) {
      c = { id: u.id, def: look, owner: u.owner, at: u.at, hp: def(look).hp, left: 1, moved: u.moved };
    }
    if (go) {
      c.at = n;
      c.moved = true;
    }
    see.push(c);
  });
  var W = Object.assign({}, R, { units: see, fx: JSON.parse(JSON.stringify(R.fx || {})), gold: (R.gold || []).slice() });
  if (b) b = JSON.parse(JSON.stringify(b, function (k, v) { return k === "log" || k === "snap" || k === "anim" ? undefined : v; }));
  else {
    b = { at: n, sides: [], att: {}, round: 0, done: false, remote: {}, assist: {} };
    see.forEach(function (u) { if (u.at === n && u.moved) b.att[u.owner] = 1; });
  }
  b.log = [];
  W.battles = [b];
  return { W: W, b: b };
}
/* unopened dungeons show no dice, so there is nothing to work with */
function fcCan(w) {
  var foes = w.W.units.filter(function (u) { return (u.at === w.b.at || (w.b.remote || {})[u.id] !== undefined) && foe(u.owner, acting); });
  return foes.length > 0 && !foes.some(function (u) { return u.dice && !gSeen(u, acting); }) && w.W.units.some(function (u) { return u.owner === acting && (u.at === w.b.at || (w.b.remote || {})[u.id] !== undefined); });
}
function fcWords(p, l) {
  var n = Math.round(l);
  return (p >= 0.95 ? "Sure win" : p >= 0.65 ? "Likely win" : p > 0.35 ? "Even fight" : p > 0.05 ? "Likely loss" : "Sure loss") + ", " + (n ? "about " + n + (n === 1 ? " loss" : " losses") : "no losses");
}
/* works in pieces of 6 ms and answers with the words; a new question ends the old one */
function fcAsk(ids, n, done) {
  var key = n + "|" + (ids ? Object.keys(ids).filter(function (i) { return ids[i]; }).join() : "b") + "|" + acting,
    run = ++FCA.run;
  clearTimeout(FCA.tm);
  if (FCA.memo[key] !== undefined) {
    if (FCA.memo[key]) done(FCA.memo[key]);
    return;
  }
  FCA.tm = setTimeout(function () {
    if (run !== FCA.run || !fcOn()) return;
    var w = null,
      M = null;
    try {
      w = fcWorld(ids, n);
      if (w && fcCan(w)) M = fcModel(w.W, w.b);
    } catch (e) {}
    if (!M) {
      FCA.memo[key] = "";
      return;
    }
    var i = 0,
      win = 0,
      lost = 0;
    (function go() {
      if (run !== FCA.run) return;
      var t = performance.now();
      do {
        var r = fcFight(M);
        win += r[0];
        lost += r[1];
        i++;
      } while (i < FCN && performance.now() - t < 6);
      if (i < FCN) {
        FCA.tm = setTimeout(go, 0);
        return;
      }
      done((FCA.memo[key] = fcWords(win / i, lost / i)));
    })();
  }, 160);
}
function fcStop() {
  FCA.run++;
  clearTimeout(FCA.tm);
}
(function () {
  var t0 = mvTipFor;
  mvTipFor = function (n, ids) {
    fcStop();
    var r = t0.apply(this, arguments);
    if (!fcOn() || !reach || !(reach[n] > 0) || !MVW.tip || MVW.tip.hidden) return r;
    var s = MVW.tip.textContent;
    if (/^Battle|^Enters dungeon/.test(s) && !truceBlock(acting, n)) fcAsk(Object.assign({}, ids), n, function (t) { if (!MVW.tip.hidden && MVW.tip.textContent === s) mvTipSay(n, s + "\n" + t, false); });
    return r;
  };
  var h0 = mvTipHide;
  mvTipHide = function () {
    fcStop();
    return h0.apply(this, arguments);
  };
  /* a declared battle in the Combat Plan step: point at its swords, on a phone tap them */
  var on = -1;
  function decl(e) {
    return fcOn() && e.target && e.target.closest && csOn() && G.cs === "prep" ? e.target.closest(".declic") : null;
  }
  function show(a, ms) {
    fcAsk(null, a, function (t) { mvTipSay(a, t, false, ms); MVW.tip.className = "war"; });
  }
  document.addEventListener("mouseover", function (e) {
    if (!fcOn() || mobOn()) return;
    var d = decl(e),
      a = d ? +d.getAttribute("data-at") : -1;
    if (a === on) return;
    if (on >= 0) mvTipHide();
    on = a;
    if (a >= 0) show(a, 0);
  });
  document.addEventListener("click", function (e) {
    var d = mobOn() && decl(e);
    if (d) show(+d.getAttribute("data-at"), 3500);
  }, true);
  var r0 = render;
  render = function () {
    FCA.memo = {};
    on = -1;
    return r0.apply(this, arguments);
  };
  var i = LSET.map(function (o) { return o.k; }).indexOf("xcombat");
  LSET.splice(i, 0, {
    k: "fcast",
    t: "Battle forecast",
    d: "Shows how a battle will probably end while you aim your units at an enemy space, and on declared battles in the Plan step of Combat. For example \u201cLikely win, about 4 losses\u201d. It only knows what your map shows, so hidden units and cards in hand are left out.",
    def: false,
  });
  var s0 = startLobby;
  startLobby = function () {
    var L = NET.lobby,
      f = !!(L && L.set && L.set.fcast),
      r = s0.apply(this, arguments);
    if (G && NET.role !== "guest") G.fcast = f;
    return r;
  };
})();
window.RealmForecast = { ask: fcAsk, world: fcWorld, model: fcModel, fight: fcFight, words: fcWords, st: FCA };
