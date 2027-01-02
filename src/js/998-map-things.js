/* ===== The painted map, step 2: everything that stands or lies on the land (Request KE) =====
   Roads, routes, constructions, marks of cards, traps, battlefields, lairs, map events and Corruption become part of the one painted picture (998-map-look).
   mtThings() turns the state of the game into the lists of the art kit (docs/map-art): M.ways and M.builds. It asks the same questions as the old
   drawing code about what THIS screen may see: never put anything hidden in there, it is painted. Every thing has
     id = which thing it is, cs = the spaces it covers, m = how far it reaches over them, sg = how it looks now (a new look = it is painted again),
     area = 1: a set of spaces that grows and shrinks one by one, over = 1: everybody knows it, so it is also painted on top of fog.
   While mtOn() the old drawing code of these things makes nothing (each of those functions asks it), so the small cameras are clean too. */
var MTH = { L: null, sig: "", tips: {}, nb: null, n: 0 };
function mtOn() {
  return mlWant();
}
var MTSTYLE = function (dk) {
  return MADT[dk] || "field";
};
function mtThings(C) {
  var W0 = [],
    B = [],
    T = G.turn,
    f = G.fx || {},
    tips = {},
    see = function (n) {
      return !!cells[n] && !fogged(n);
    },
    land = function (n) {
      return !!cells[n] && !cells[n].sea && !cells[n].dungeon;
    },
    who = function (o) {
      return F[o] ? F[o].name : "";
    },
    left = function (n) {
      return n + (n === 1 ? " turn" : " turns") + " left";
    },
    tip = function (n, t) {
      if (see(n)) (tips[n] = tips[n] || []).push(t);
    },
    way = function (k, c, o, id, last, pf, thin) {
      /* only the pieces that touch a space this player sees; wind tunnels and slipstreams are known to everybody */
      if (k !== "wind" && k !== "slip" && !c.every(see)) {
        for (var i = 0, a = 0; i < c.length; i++) {
          if (i + 1 < c.length && (see(c[i]) || see(c[i + 1]))) continue;
          if (i > a) one(k, c.slice(a, i + 1), o, id, last, pf);
          a = i + 1;
        }
        return;
      }
      one(k, c, o, id, last, pf, thin);
    },
    one = function (k, c, o, id, last, pf, thin) {
      if (c.length < 2) return;
      pf = (pf || []).filter(function (n) { return c.indexOf(n) >= 0; });
      W0.push({ k: k, c: c, o: o, b: thin ? 1 : 0, last: last ? 1 : 0, id: id, cs: c, m: k === "wind" ? 26 : k === "pontoon" ? 31 : 18, pf: pf, sg: k + o + (last ? "!" : "") + (thin ? "b" : "") + c.join() + (pf.length ? "o" + pf.join() : "") });
    },
    add = function (k, id, cs, m, x, more) {
      x.k = k;
      var sg = JSON.stringify(x);
      x.id = k + ":" + id;
      x.cs = cs;
      x.m = m;
      x.sg = sg;
      if (more) Object.assign(x, more);
      B.push(x);
    };
  /* ---- roads, pontoons, roots, footprints, wind and currents ---- */
  var br = {},
    pon = {},
    rd = [];
  if (f.roads)
    seatKs().forEach(function (k) {
      stRoadChains(f.roads[k] || []).forEach(function (ch) {
        var o = clCol(k),
          i = 0,
          a;
        /* where a road crosses water it lies on a pontoon that reaches from beach to beach */
        for (; i < ch.length; i++) {
          if (!cells[ch[i]].sea) continue;
          a = Math.max(0, i - 1);
          while (i < ch.length && cells[ch[i]].sea) br[ch[i++]] = 1;
          for (var j = a + 1; j < Math.min(ch.length, i + 1); j++) rd.push([ch[j - 1], ch[j]]);
          way("pontoon", ch.slice(a, Math.min(ch.length, i + 1)), o, "pr" + k);
        }
        way("road", ch, o, "road" + k);
      });
    });
  wsEntries().forEach(function (e) {
    if (T > e.u || e.kind === "mevice") return;
    var o = clCol(e.o),
      last = e.u === T;
    if (e.kind !== "ice") {
      way("roots", [e.a].concat(e.cells, [e.b]), "#6fae4a", "roots" + e.a + "-" + e.b, last);
      e.cells.forEach(function (n) {
        tip(n, "Root bridge (" + who(e.o) + "): " + left(e.u - T + 1) + (last ? ". It ends this turn: land units still on it will drown." : "."));
      });
      return;
    }
    e.cells.forEach(function (n) {
      tip(n, "Pontoon (" + who(e.o) + ")" + (e.u < 999 ? ": " + left(e.u - T + 1) + (last ? ". It ends after this turn: land units still on it will drown." : ".") : "."));
      if (br[n] || !see(n)) return;
      pon[n] = { o: o, l: last ? 1 : 0 };
    });
  });
  mtBridges(pon, br, rd, see, land).forEach(function (w) {
    way("pontoon", w.c, w.o, "pon" + w.o, w.l, w.p);
  });
  (f.trail || []).forEach(function (e) {
    if (ifMine(e.o, acting)) way("trail", e.r, clCol(e.o), "trail" + e.o);
  });
  scTrails().forEach(function (e, i) {
    way("scent", e.r, 0, "scent" + e.o + "-" + e.r[0] + "-" + e.r[e.r.length - 1]);
    e.r.forEach(function (n) {
      tip(n, "Scent Trail (" + who(e.o) + "): +1 move along it, " + left(e.u - T + 1) + ".");
    });
  });
  mlWays(mlSlipEdges()).forEach(function (q) {
    way("slip", q.c, 0, "slip", 0, 0, q.b);
  });
  mlWays(mlTunnelEdges()).forEach(function (q) {
    way("wind", q.c, 0, "wind", 0, 0, q.b);
  });
  /* ---- constructions ---- */
  slWalls().forEach(function (w) {
    if (w.bw !== undefined && abMarksOn()) return;
    var ns = (w.ns || []).filter(function (x) {
      return see(w.a) || see(x);
    });
    if (!ns.length) return;
    add("wall", w.a + "-" + w.o + (w.bw === undefined ? "" : "b"), [w.a], 24, { c: w.a, n: ns, o: clCol(w.o), hp: w.hp, mx: 10 + (w.hb || 0) });
    tip(w.a, "Wall (" + who(w.o) + ", " + w.hp + " HP): non-flying enemy units attack it to cross its borders.");
  });
  slDomes().forEach(function (d) {
    var cs = see(d.c) ? d.cells.filter(function (n) { return see(n) && cells[n].d; }) : [];
    if (!cs.length) return;
    add("dome", d.c + "-" + d.o, cs, 28, { c: cs, o: clCol(d.o), hp: d.hp, mx: 15 + (d.hb || 0) });
    cs.forEach(function (n) {
      tip(n, "Shield (" + who(d.o) + ", " + d.hp + " HP): it absorbs damaging card effects in its space and the spaces next to it.");
    });
  });
  var forts = {};
  G.units.forEach(function (u) {
    if (u.dead || u.def !== "fort" || !see(u.at) || hidU(u)) return;
    var q = (forts[u.at] = forts[u.at] || {}),
      e = (q[u.owner] = q[u.owner] || { hp: 0, mx: 0 });
    e.hp += u.hp;
    e.mx += maxHp(u);
  });
  Object.keys(forts).forEach(function (n) {
    Object.keys(forts[n]).map(Number).sort(function (a, b) { return a - b; }).forEach(function (o, i) {
      var p = fortPos(+n, i);
      add("fort", n + "-" + o, [+n], 16, { c: +n, x: +(p[0] - cells[n].p[0]).toFixed(1), y: +(p[1] - cells[n].p[1] + 5).toFixed(1), z: 0.82, o: clCol(o), hp: forts[n][o].hp, mx: forts[n][o].mx });
    });
  });
  /* ---- cards ---- */
  mtStars(add, see);
  /* the Gates of a map event are drawn as gates (mtEvents) */
  sWorms().filter(function (e) { return (G.fx.worm || []).indexOf(e) >= 0; }).forEach(function (e) {
    [e.a, e.b].forEach(function (n) {
      if (see(n)) add("worm", n + "-" + e.k, [n], 10, { c: n, o: clCol(e.k) });
    });
  });
  var M = G.mev,
    now = M && M.cur && mevOn(M.cur.id) ? M.cur : null,
    hot = now && now.id === "cinder" ? now.cells : [];
  spIgnAll().forEach(function (n) {
    if (!see(n)) return;
    var ig = spIgnAt(n)[0];
    tip(n, "Ignited (" + left(ig ? ig.u - T + 1 : 1) + "): enemy units that start the Conquest phase here are attacked.");
    if ((abMarksOn() && abBurns(n)) || hot.indexOf(n) >= 0) return;
    add("burn", n, [n], 6, { c: n });
  });
  (f.wall || []).forEach(function (w) {
    if (T > w.u || !see(w.a) || !see(w.b)) return;
    add("firewall", w.a + "-" + w.b, [w.a, w.b], 16, { a: w.a, b: w.b, o: clCol(w.o), q: w.aq });
    [w.a, w.b].forEach(function (n) {
      tip(n, "Wall of fire (" + who(w.o) + "): units entering either space take an attack.");
    });
  });
  [
    ["fstorm", f.fstorm, "Firestorm", "units moving within it take an attack."],
    ["burnt", f.scorch, "Scorched earth", "enemy units moving through pay 1g."],
    ["whisper", f.blz, "Whispering Tide", "entering or leaving this region costs 1 extra move."],
  ].forEach(function (z) {
    (z[1] || []).forEach(function (e) {
      var cs = T > e.u || !regs[e.r] ? [] : regs[e.r].cells.filter(function (n) { return see(n) && (z[0] === "whisper" || land(n)); });
      if (!cs.length) return;
      add(z[0], e.r, cs, 24, { c: cs, o: clCol(e.o) }, { area: 1 });
      cs.forEach(function (n) {
        tip(n, z[2] + (z[0] === "whisper" ? "" : " (" + who(e.o) + ")") + ": " + z[3]);
      });
    });
  });
  [
    ["gas", "Noxious gas", "lose 1 move"],
    ["rot", "Miasma", "have -1 to their next attack roll"],
  ].forEach(function (z) {
    (f[z[0]] || []).forEach(function (m) {
      if (T < m.t || T > m.t + 2 || !see(m.at)) return;
      add(z[0], m.at + "-" + m.o, [m.at], 10, { c: m.at, o: clCol(m.o) });
      tip(m.at, z[1] + ": " + left(m.t + 3 - T) + ". Enemy units of " + who(m.o) + " moving through " + z[2] + ".");
    });
  });
  /* ---- marks ---- */
  if (G.win && G.win.m.koth && G.win.hill >= 0 && see(G.win.hill)) add("hill", G.win.hill, [G.win.hill], 16, { c: G.win.hill });
  var cnt = {};
  (G.traps || []).forEach(function (t) {
    if ((t.hid && t.o !== acting && !shownTo(t, acting)) || !see(t.at) || !mlKit().TRAPIT[t.t]) return;
    var i = (cnt[t.at] = (cnt[t.at] || 0) + 1) - 1;
    add("trap", t.id, [t.at], 8, { c: t.at, t: t.t, o: clCol(t.o), i: i });
  });
  (f.wmk || []).forEach(function (m) {
    if (!cells[m.at] || wmAt(m.at) !== m || !see(m.at) || BLAY[m.at]) return;
    add("war", m.at + "-" + m.t, [m.at], 10, { c: m.at, o: clCol(m.o), cas: m.c, age: T - m.t, sea: cells[m.at].sea ? 1 : 0 });
    tip(m.at, wmText(m) + " (" + who(m.o) + " lost here)");
  });
  /* ---- lairs: they are known to everybody ---- */
  if (G.bs)
    G.bs.lairs.forEach(function (L, i) {
      if (!L.cells.length || L.bi < 0) return;
      var b = BOSSPOOL[L.bi],
        d = deckById(b.dk),
        x = { c: L.cells.slice(), st: L.home ? "" : MTSTYLE(b.dk), o: (d && d.color) || "#a63fd0", n: b.name };
      /* nobody at home: beaten, or out hunting */
      if (!bossUnit(L) || L.chs) x.away = !L.chs && L.resp > T ? L.resp - T : 0;
      add("lair", i, L.cells, 34, x, { over: 1 });
    });
  if (M) mtEvents(M, now, add);
  if (crOn()) mtCorrupt(C, add);
  MTH.tips = tips;
  return { ways: W0, builds: B };
}
/* Pontoons as bridges: P = {space: {o colour, l it ends this turn}} of the built ones, br = sea spaces under roads, rd = the pieces of road over water [a, b].
   Neighbouring pontoons are joined (no small triangles), and every bridge goes ashore once at each separate piece of coast, at its own ends if it can; where a road
   lands there is a landing already. Gives the ways {c, o, l, p: spaces with a platform (a fork, a sharp turn, an open end)} */
function mtBridges(P, br, rd, see, land) {
  var N = {}, /* who is joined to whom */
    E = [],
    done = {},
    out = [],
    all = Object.keys(P).map(Number),
    sea = function (n) {
      return !!P[n] || !!br[n];
    },
    way = function (a, b) {
      return Math.atan2(cells[b].p[1] - cells[a].p[1], cells[b].p[0] - cells[a].p[0]);
    },
    /* how straight b - n - a is: PI = straight on */
    turn = function (n, a, b) {
      var d = Math.abs(way(n, a) - way(n, b));
      return d > Math.PI ? 2 * Math.PI - d : d;
    },
    join = function (a, b) {
      (N[a] = N[a] || []).push(b);
      (N[b] = N[b] || []).push(a);
    },
    add = function (a, b) {
      join(a, b);
      E.push([a, b]);
    };
  if (!all.length) return out;
  rd.forEach(function (e) {
    if ((N[e[0]] || []).indexOf(e[1]) < 0) join(e[0], e[1]);
  });
  var S = [];
  all.forEach(function (n) {
    cells[n].nb.forEach(function (w) {
      if (sea(w) && see(w) && (n < w || !P[w]) && (N[n] || []).indexOf(w) < 0) S.push([n, w, Math.hypot(cells[w].p[0] - cells[n].p[0], cells[w].p[1] - cells[n].p[1])]);
    });
  });
  S.sort(function (a, b) {
    return a[2] - b[2] || a[0] - b[0] || a[1] - b[1];
  }).forEach(function (e) {
    var A = N[e[0]] || [],
      B = N[e[1]] || [];
    if (!A.some(function (x) { return sea(x) && B.indexOf(x) >= 0; })) add(e[0], e[1]);
  });
  all.forEach(function (s) {
    if (done[s]) return;
    /* one bridge: everything over water that hangs together */
    var Q = [s],
      i;
    done[s] = 1;
    for (i = 0; i < Q.length; i++)
      (N[Q[i]] || []).forEach(function (w) {
        if (sea(w) && !done[w]) {
          done[w] = 1;
          Q.push(w);
        }
      });
    /* the pieces of coast it touches */
    var near = {},
      left;
    Q.forEach(function (n) {
      cells[n].nb.forEach(function (w) {
        if (land(w) && see(w)) near[w] = 1;
      });
    });
    left = Object.keys(near).map(Number);
    while (left.length) {
      var g = [left.pop()];
      for (i = 0; i < g.length; i++)
        left = left.filter(function (w) {
          if (cells[g[i]].nb.indexOf(w) < 0) return true;
          g.push(w);
          return false;
        });
      if (g.some(function (w) { return (N[w] || []).some(function (n) { return Q.indexOf(n) >= 0; }); })) continue;
      var best = null;
      Q.forEach(function (n) {
        if (!P[n]) return;
        cells[n].nb.forEach(function (w) {
          if (g.indexOf(w) < 0) return;
          var L = N[n] || [],
            d = Math.hypot(cells[w].p[0] - cells[n].p[0], cells[w].p[1] - cells[n].p[1]),
            v =
              (L.length > 1 ? 90 : 0) +
              d +
              L.reduce(function (m, x) {
                return Math.max(m, (Math.PI - turn(n, x, w)) * 30);
              }, 0);
          if (!best || v < best.v) best = { v: v, n: n, w: w };
        });
      });
      if (!best) continue;
      add(best.n, best.w);
      /* a single one in a strait with one long coast: across to the other side too */
      if (Q.length === 1) {
        var far = g.filter(function (w) { return cells[best.n].nb.indexOf(w) >= 0; }).sort(function (a, b) { return turn(best.n, b, best.w) - turn(best.n, a, best.w); })[0];
        if (far !== undefined && turn(best.n, far, best.w) > 2.3 && !left.length) add(best.n, far);
      }
    }
  });
  /* ways of one look each */
  var K = {};
  E.forEach(function (e) {
    var q = P[e[0]] || P[e[1]],
      w = P[e[1]] || q,
      l = q.l || w.l ? 1 : 0,
      k = q.o + l;
    (K[k] = K[k] || { o: q.o, l: l, e: [] }).e.push(e);
  });
  var plat = {};
  all.forEach(function (n) {
    var L = N[n] || [];
    if (L.length !== 2 || turn(n, L[0], L[1]) < 1.75) plat[n] = 1;
    if (!L.length) out.push({ c: [n, n], o: P[n].o, l: P[n].l, p: [n] });
  });
  Object.keys(K).forEach(function (k) {
    stRoadChains(K[k].e).forEach(function (c) {
      out.push({ c: c, o: K[k].o, l: K[k].l, p: c.filter(function (n) { return plat[n] && P[n].o === K[k].o; }) });
    });
  });
  return out;
}
/* stars and constellations; the groups are only worked out again when a star changed */
function mtStars(add, see) {
  if (!G.fx || !G.fx.nb) return;
  var key = JSON.stringify(G.fx.nb) + G.turn;
  if (!MTH.nb || MTH.nb.key !== key || MTH.nb.c !== cells)
    MTH.nb = {
      key: key,
      c: cells,
      g: G.fx.nb.map(function (s, k) {
        return s && s.st ? nbGroups(k) : [];
      }),
    };
  G.fx.nb.forEach(function (s, k) {
    /* the stars of the Void Weaver have their own picture (998-ability-marks) */
    if (!s || !s.st || (noSeat(k) && abMarksOn())) return;
    var o = clCol(k);
    MTH.nb.g[k].forEach(function (g) {
      var cs = (s.gd === G.turn ? g.stars : g.cover).filter(see),
        st = g.stars.filter(see);
      if (cs.length) add("link", k + "-" + g.stars[0], mtUniq(cs.concat(st)), 34, { c: cs, s: st, o: o, far: s.gd === G.turn ? 1 : 0 });
    });
    Object.keys(s.st).forEach(function (n) {
      if (see(+n)) add("star", n + "-" + k, [+n], 14, { c: +n, o: o, kind: s.st[n] });
    });
  });
}
/* the map event that runs, and the next one as a chalk drawing */
function mtEvents(M, now, add) {
  var K = { over: 1 },
    A = { over: 1, area: 1 },
    d = M.d || {},
    e = M.nx;
  if (now) {
    if (now.walls) add("sunder", now.from, mtEnds(now.walls), 20, { e: now.walls }, K);
    else if (now.id === "gates")
      (now.gates || []).forEach(function (g) {
        [g.a, g.b].forEach(function (n) {
          add("gate", n + "-" + g.k, [n], 18, { c: n, o: clCol(g.k) }, K);
        });
      });
    else if (/^(frost|tide|growth|cinder)$/.test(now.id)) {
      if (now.cells && now.cells.length) add(now.id, now.from, now.cells, 40, { c: now.cells.slice() }, A);
    } else if (now.id === "storm" && cells[d.at]) add("storm", now.from + "-" + d.at, [d.at], 44, { c: d.at }, K);
    else if (now.id === "star" && cells[now.at]) add("crater", now.from, [now.at], 16, { c: now.at }, K);
    else if (now.id === "hoard" && cells[now.at]) add("hoard", now.from, [now.at], 20, { c: now.at }, K);
    if (now.id === "sky" && cells[d.mark]) add("meteor", d.mark, [d.mark], 12, { c: d.mark }, K);
  }
  if (!e) return;
  var chalk = function (i, cs) {
    if (cs.length) add("chalk", e.from + "-" + i, cs, 26, { c: cs.slice(), s: e.id === "gates" ? "gate" : e.id }, K);
  };
  if (e.walls) add("chalk", e.from + "-0", mtEnds(e.walls), 26, { e: e.walls, s: "sunder" }, K);
  else if (e.gates)
    e.gates.forEach(function (g) {
      chalk(g.a, [g.a]);
      chalk(g.b, [g.b]);
    });
  else if (e.id === "vaults")
    (e.cells || []).forEach(function (n) {
      if (cells[n].dungeon) chalk(n, [n]);
    });
  else if (e.cells) chalk(0, e.cells);
  else if (e.id === "star" && cells[e.at]) chalk(0, Object.keys(mevDist(e.at, 2)).map(Number));
  else if (cells[e.at]) chalk(0, [e.at]);
}
function mtEnds(w) {
  var o = {};
  w.forEach(function (q) {
    o[q[0]] = o[q[1]] = 1;
  });
  return Object.keys(o).map(Number);
}
function mtUniq(a) {
  return a.filter(function (n, i) {
    return a.indexOf(n) === i;
  });
}
function mtMoon() {
  return !!(G.mev && mevOn("blood"));
}
/* corrupted land, where it spreads next, and the Hearts (their kind stays a sign on the token, crTok) */
function mtCorrupt(C, add) {
  var on = Object.keys(G.cr.cor).map(Number).filter(crShownAt),
    nx = crNextSeen().filter(function (n) {
      return crShownAt(n) && !crCor(n);
    });
  if (on.length) add("corrupt", 0, on, 26, { c: on, own: on.map(function (n) { return C[n].o || 0; }).join() }, { area: 1 });
  if (nx.length) add("soon", 0, nx, 6, { c: nx }, { area: 1 });
  G.cr.hearts.forEach(function (h) {
    if (!cells[h.at] || !crShownAt(h.at) || (h.dead && !crCor(h.at))) return;
    add("heart", h.at, [h.at], 22, { c: h.at, hp: h.dead ? 0 : h.hp, dead: h.dead ? 1 : 0 });
  });
}
/* ---- what is not the same as before: the spaces to paint again, [number, margin] ---- */
function mtDiff(old, now) {
  var D = [],
    O = {},
    put = function (x, cs) {
      (cs || x.cs).forEach(function (n) {
        D.push([n, x.m]);
      });
    };
  old.ways.concat(old.builds).forEach(function (x) {
    O[x.id] = O[x.id] || [];
    O[x.id].push(x);
  });
  now.ways.concat(now.builds).forEach(function (x) {
    var L = O[x.id] || [],
      i = L.findIndex(function (y) {
        return y.sg === x.sg;
      });
    if (i >= 0) return void L.splice(i, 1);
    x.fresh = 1;
    if (x.area && L.length) {
      var y = L.shift(),
        a = mtLess(x.cs, y.cs),
        b = mtLess(y.cs, x.cs);
      x.more = a;
      x.less = b;
      put(x, a.concat(b));
      /* another owner underneath: the line in that colour */
      if (x.own !== y.own)
        x.cs.forEach(function (n) {
          D.push([n, 6]);
        });
      return;
    }
    put(x);
    if (!/^(road|pontoon|slip|wind|trail|scent)$/.test(x.k) && L.length) {
      /* the same thing with a new look (HP, name): nothing to play */
      x.fresh = 0;
      put(L.shift());
    }
  });
  var gone = [];
  Object.keys(O).forEach(function (k) {
    O[k].forEach(function (y) {
      gone.push(y);
      put(y);
    });
  });
  return { D: D, gone: gone };
}
function mtLess(a, b) {
  return a.filter(function (n) {
    return b.indexOf(n) < 0;
  });
}
/* the old hover texts sit on the spaces themselves now */
function mtTips() {
  cells.forEach(function (c, n) {
    var g = c.g,
      t = MTH.tips[n] && mtOn() ? MTH.tips[n].join("\n") : "",
      e = c.mtt;
    if (!g || (!t && !e)) return;
    if (!e || !e.isConnected || e.parentNode !== g) {
      if (!t) return void (c.mtt = null);
      e = el("title", {}, g);
      Object.defineProperty(c, "mtt", { value: e, enumerable: false, configurable: true, writable: true });
    }
    if (e.textContent !== t) e.textContent = t;
  });
}
/* "can be backstabbed": a bold edge and the dagger over the units, as shapes, because it depends on the stack that is picked */
function mtDagger(g, z) {
  var p = cells[z].p,
    a = el("g", { "pointer-events": "none", "stroke-linejoin": "round" }, g);
  el("path", { d: cells[z].d, fill: "#ff5a28", "fill-opacity": 0.16, stroke: "#1d1520", "stroke-width": 6 }, a);
  el("path", { d: cells[z].d, fill: "none", stroke: "#ff5a28", "stroke-width": 3.6 }, a);
  var b = el("g", { transform: "translate(" + p[0] + "," + (p[1] - 20) + ") scale(.62)" }, a);
  mlKit().DAGGER.forEach(function (q) {
    el("path", Object.assign({ d: q[0], fill: q[1] }, q[2] ? { stroke: "#1d1520", "stroke-width": q[2] } : {}), b);
  });
}
window.RealmMapThings = {
  bridges: mtBridges,
  st: MTH,
  on: mtOn,
  list: function () {
    return mtThings(ML.C || cells);
  },
  diff: mtDiff,
};
