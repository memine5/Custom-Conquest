/* ===== Take back a purchase (Request KQ) =====
   G.rcp[seat] = receipts of this phase, one per unit or construction, kept by the host until the seat locks in or the phase ends:
     id, t: "u" unit / "b" construction, d: def or kind, at, g: gold paid, e: differences in counters as [path, number], n: commit it belongs to
     u: unit id, f: fingerprint of the unit (buMark), src: castle or ship it was placed with, rnd: type rolled at random, old: castle a Citadel replaced
     add: what a construction added, was: what it looked like before (restored ones)
   Intent unbuy {r: [receipt ids]}. Guests get their own receipts only, as [{id, t, d, at, u, w}] with w = why not ("" = can go back).
   BUROOT = every counter a purchase touches; a new effect that counts purchases or makes them cheaper needs its path here (t338 compares
   the whole game before and after). Counters that only commit() notices (gold spent for Oaths and Demands) go back in buTake. */
var BUN = 0;
function buRoots(k) {
  return [
    ["gold", k],
    ["art", k],
    ["placed"],
    ["castleBought", k],
    ["fx", "bulk"],
    ["fx", "infl"],
    ["fx", "coa"],
    ["fx", "arcoa", k],
    ["fx", "ilsl", k],
    ["fx", "ilgl", k],
    ["fx", "qfree", k],
    ["fx", "pa", k, "dems"],
    ["fx", "pa", k, "rnd"],
    ["fx", "oa", k, "c"],
    ["chron", "st", k],
  ];
}
function buGet(p) {
  var o = G;
  for (var i = 0; i < p.length && o; i++) o = o[p[i]];
  return o;
}
function buFlat(p, o, out) {
  if (typeof o === "number") out[JSON.stringify(p)] = o;
  else if (o && typeof o === "object") Object.keys(o).forEach(function (q) { buFlat(p.concat(q), o[q], out); });
}
function buLook(k) {
  var out = {};
  buRoots(k).forEach(function (p) { buFlat(p, buGet(p), out); });
  return out;
}
function buDiff(a, b) {
  var e = [];
  Object.keys(b).forEach(function (p) {
    var d = b[p] - (a[p] || 0);
    if (d) e.push([JSON.parse(p), d]);
  });
  return e;
}
function buBack(e) {
  e.forEach(function (x) {
    var p = x[0],
      o = buGet(p.slice(0, -1)),
      q = p[p.length - 1];
    if (!o || typeof o[q] !== "number") return;
    o[q] -= x[1];
    if (p[0] === "placed" && !o[q]) delete o[q];
  });
}
/* everything that shows that something has happened to a unit since it was bought */
function buMark(u) {
  return [u.def, u.owner, u.at, u.def === "chimera" ? (u.hp >= maxHp(u) ? "" : u.hp) : u.hp, u.on || 0, u.gl || "", u.hid ? 1 : 0, JSON.stringify(u.st || {}), (u.fkw || []).join("+"), (u.tmp || []).join("+"), foOn(u).length].join("|");
}
function buAll(k) {
  return (G && G.rcp && G.rcp[k]) || [];
}
function buAdd(k, r) {
  G.rcp = G.rcp || {};
  r.id = G.nid++;
  r.n = BUN;
  (G.rcp[k] = G.rcp[k] || []).push(r);
  if (G.rcp[k].length > 400) G.rcp[k].shift();
}
/* the parts a construction is made of, to compare before and after */
function buParts(k) {
  var f = G.fx || {},
    o = { iwall: {}, dome: {}, wsea: {}, fort: {}, road: (f.roads && f.roads[k] ? f.roads[k].length : 0) };
  ["iwall", "dome"].forEach(function (t) { (f[t] || []).forEach(function (x) { o[t][x.id] = JSON.stringify(x); }); });
  (f.wsea || []).forEach(function (x) { var j = JSON.stringify(x); o.wsea[j] = (o.wsea[j] || 0) + 1; });
  G.units.forEach(function (u) { if (u.def === "fort" && u.owner === k && !u.dead) o.fort[u.id] = u.hp; });
  return o;
}
function buFind(t, id) {
  if (t === "fort") return unitById(id);
  return (G.fx[t] || []).filter(function (x) { return t === "wsea" ? JSON.stringify(x) === id : x.id === +id; })[0];
}
function buWhy(k, r, L) {
  if (multi() && G.ready && G.ready[k]) return "You are locked in";
  if (r.w !== undefined) return r.w;
  var u;
  if (r.t === "b") {
    if (L.some(function (q) { return q.t === "b" && q.id > r.id; })) return "Take back what you built after it first";
    if (r.part === "road") return G.fx.roads[k].length === r.road[1] ? "" : "It has changed";
    var x = buFind(r.part, r.key);
    if (!x) return "It is gone";
    if ((r.part === "fort" ? String(x.hp) : JSON.stringify(x)) !== r.now) return "It has changed";
    if (r.part === "wsea" && G.units.some(function (q) { return x.cells.indexOf(q.at) >= 0 && !q.dead && !isSeaU(q); })) return "Units stand on it";
    return "";
  }
  u = unitById(r.u);
  if (!u || u.dead) return "It is gone";
  if (r.rnd) return "Its type was rolled at random";
  if (L.some(function (q) { return q.src === r.u && q !== r; })) return "Take back the units you bought there first";
  if (carriedBy(r.u).length) return "Units are aboard";
  if (buMark(u) !== r.f) return "Something has happened to it since";
  return "";
}
/* the receipts of a seat that this screen knows, with the reason */
function buList(k) {
  var L = buAll(k);
  return L.map(function (r) { return { id: r.id, t: r.t, d: r.d, at: r.at, u: r.u, w: buWhy(k, r, L) }; });
}
function buTake(k, r) {
  var i;
  if (r.t === "b") {
    if (r.part === "road") G.fx.roads[k].length = r.road[0];
    else {
      var x = buFind(r.part, r.key);
      if (r.was) {
        if (r.part === "fort") x.hp = +r.was;
        else Object.assign(x, JSON.parse(r.was));
      } else if (r.part === "fort") G.units.splice(G.units.indexOf(x), 1);
      else G.fx[r.part].splice(G.fx[r.part].indexOf(x), 1);
    }
  } else {
    var u = unitById(r.u),
      f = G.fx || {};
    u.lrz = 1;
    G.units = G.units.filter(function (q) { return q !== u && !(u.ilc && q.id === u.ilc); });
    if (r.old) {
      G.units.push(r.old);
      ["iwall", "dome"].forEach(function (t) { if (f[t]) f[t] = f[t].filter(function (q) { return q.cit !== u.id; }); });
    }
    if (G.ilgq) G.ilgq = G.ilgq.filter(function (q) { return q.u !== u.id; });
    if (r.amb)
      (G.traps || []).forEach(function (t) { if (t.id === r.amb && t.bn) t.bn--; });
    if (f.rcq)
      for (i = f.rcq.length - 1; i >= 0; i--)
        if (f.rcq[i].at === r.at && f.rcq[i].def === r.d && f.rcq[i].o === k) {
          f.rcq = f.rcq.filter(function (q, j) { return j !== i; });
          break;
        }
  }
  buBack(r.e);
  G.rcp[k].splice(G.rcp[k].indexOf(r), 1);
  /* gold that commit() counted as spent */
  if (r.g > 0 && r.cm) {
    var pa = G.fx && G.fx.pa && G.fx.pa[k],
      oa = G.fx && G.fx.oa && G.fx.oa[k];
    if (pa && pa.dems) pa.dems.forEach(function (d) { if (d.id === "spend") d.n = Math.max(0, d.n - r.g); });
    if (oa && oa.c && oa.c.t === G.turn && !G.rcp[k].some(function (q) { return q.n === r.n && q.g > 0; })) oa.c.gl = Math.max(0, oa.c.gl - 1);
  }
  /* the Chronicle compares with its last look: this was no income, and nobody has fallen */
  var pv = G.chron && G.chron.prev;
  if (pv) {
    if (pv.gold) pv.gold[k] = G.gold[k];
    if (pv.art && G.art) pv.art[k] = G.art[k];
    if (r.u && pv.elite) delete pv.elite[r.u];
    if (r.u && pv.castle) delete pv.castle[r.u];
  }
}
function doUnbuy(k, ids) {
  var n = {},
    g = 0,
    c = 0,
    err = "",
    at = -1,
    hid = false;
  if (["Recruit", "Setup"].indexOf(PH[G.ph]) < 0) return "You can take purchases back only in the phase you made them.";
  (ids || []).map(Number).forEach(function (id) {
    var L = buAll(k),
      r = L.filter(function (q) { return q.id === id; })[0],
      w = r ? buWhy(k, r, L) : "It can no longer be taken back";
    if (w) {
      err = w + ".";
      return;
    }
    var nm = r.t === "b" ? BLDT[r.d].n : def(r.d).name;
    if (r.hid) hid = true;
    buTake(k, r);
    n[nm] = (n[nm] || 0) + 1;
    g += r.g;
    c++;
    at = r.at;
  });
  if (!c) return err || "There is nothing to take back.";
  if (G.tr) tSync();
  var s = F[k].name + " takes back " + Object.keys(n).map(function (q) { return (n[q] > 1 ? n[q] + "\u00d7 " : "a ") + q; }).join(", ") + (c === 1 ? " at " + cells[at].name : "") + (g ? " (" + g + "g)" : "") + ".";
  if (hid) plog(k, s);
  else log(s);
  return "";
}
(function () {
  var db0 = doBuy;
  doBuy = function (id, k, z) {
    if (isBot(k)) return db0.apply(this, arguments);
    var a = buLook(k),
      top = G.nid,
      cas = id === "citadel" ? G.units.filter(function (u) { return u.at === z && u.owner === k && u.def === "castle" && !u.dead; })[0] : null,
      r = db0.apply(this, arguments);
    if (r) return r;
    try {
      var e = buDiff(a, buLook(k)),
        u = G.units.filter(function (x) { return x.id >= top && x.owner === k && !x.ph; })[0],
        src = 0,
        g = 0;
      if (!u) return r;
      e.forEach(function (x) {
        if (x[0][0] === "placed") src = +x[0][1];
        if (x[0][0] === "gold") g = -x[1];
      });
      var q = { t: "u", d: id, at: z, u: u.id, g: g, e: e, f: buMark(u), src: src };
      if (u.def !== id) q.rnd = 1;
      if (cas) q.old = cas;
      if (u.hidx) {
        q.hid = 1;
        var tr = ambushAt(k, z);
        if (tr) q.amb = tr.id;
      } else if (u.hid) q.hid = 1;
      buAdd(k, q);
    } catch (x) {}
    return r;
  };
  var bb0 = doBuild;
  doBuild = function (k, t, n) {
    var a = buLook(k),
      p = buParts(k),
      r = bb0.apply(this, arguments);
    if (r || isBot(k)) return r;
    try {
      var e = buDiff(a, buLook(k)),
        b = buParts(k),
        q = { t: "b", d: t, at: +n, g: 0, e: e };
      e.forEach(function (x) { if (x[0][0] === "gold") q.g = -x[1]; });
      if (b.road !== p.road) {
        q.part = "road";
        q.road = [p.road, b.road];
      } else
        ["iwall", "dome", "wsea", "fort"].forEach(function (s) {
          Object.keys(b[s]).forEach(function (id) {
            if (b[s][id] === p[s][id]) return;
            q.part = s;
            q.key = id;
            q.now = s === "wsea" ? id : String(b[s][id]);
            if (p[s][id] !== undefined && s !== "wsea") q.was = String(p[s][id]);
          });
        });
      if (q.part) buAdd(k, q);
    } catch (x) {}
    return r;
  };
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "unbuy") {
      var k = from || +it.as || acting;
      if (G.win && G.win.over) return "The game is over.";
      if (!from && !localOK(k)) return "That faction is played by someone else.";
      return doUnbuy(k, it.r);
    }
    return a0.apply(this, arguments);
  };
  var np0 = nextPhase;
  nextPhase = function () {
    if (G) delete G.rcp;
    return np0.apply(this, arguments);
  };
  var c0 = commit;
  commit = function () {
    BUN++;
    if (G && G.rcp)
      Object.keys(G.rcp).forEach(function (k) {
        /* locking in makes everything final, also when the seat unlocks again */
        if ((multi() && G.ready && G.ready[k]) || !G.rcp[k].length) delete G.rcp[k];
        else G.rcp[k].forEach(function (r) { r.cm = 1; });
      });
    return c0.apply(this, arguments);
  };
  var s0 = snapshot;
  snapshot = function (k) {
    var s = s0.apply(this, arguments);
    if (k && s && s.G && s.G.rcp) {
      if (s.G === G) s.G = Object.assign({}, G);
      var m = buAll(k).length ? buList(k) : null;
      s.G.rcp = {};
      if (m) s.G.rcp[k] = m;
    }
    return s;
  };
})();
window.RealmUnbuy = { list: buList, why: buWhy };
