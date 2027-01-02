/* ===== March orders (Request KQ) =====
   G.march[seat] = [{id, ids, to | fo (unit id of an own stack to follow), way: [spaces], tl: turns left when it was planned in turn tt,
   pa: "" | "near" | "block" | "way", go: turn in which the pause is skipped}]. The host works out the next stretch when a Plan step starts (mrPlanAll) and
   stores it as a normal plan with p.mr = the march's id; planRunAll (985) walks it at Go and stops in front of enemies that side can see.
   Everything asks mrWorld: the map with only the units that side can see, so an order never gives a hidden unit away by walking round it.
   Nobody else gets G.march (snapshot) nor the flag on the plan. mrKey() = the seat this screen plays (a champion's seat in Corruption), mrSide(k) = its side.
   MRP = the pick that is open: {ids, t: {space: turns}}. Auto-conquer (998-auto-conquer) shares all of it. */
var MRP = null,
  MRDG = 0,
  MRSIG = "";
function mrKey() {
  return crMe() || (isSeat(acting) ? acting : 0);
}
function mrSide(k) {
  return crChSeat(k) ? CRS : k;
}
function mrOn() {
  return !!(G && UI && UI.screen === "game" && PH[G.ph] === "Move" && !sbFree() && !NET.spec && mrKey() && ctl(acting) && !(G.win && G.win.over));
}
function mrList(k) {
  return (G && G.march && G.march[k]) || [];
}
/* runs fn in the world that side sees; dungeons are never walked through */
function mrWorld(side, fn) {
  var a = acting,
    all = G.units;
  acting = side;
  MRDG++;
  try {
    G.units = all.filter(function (u) { return u.owner === side || erSee(u); });
    return fn();
  } finally {
    G.units = all;
    acting = a;
    MRDG--;
  }
}
(function () {
  var e0 = enemyAt,
    f0 = enemyFlyAt;
  enemyAt = function (n) { return (MRDG > 0 && cells[n].dungeon) || e0.apply(this, arguments); };
  enemyFlyAt = function (n) { return (MRDG > 0 && cells[n].dungeon) || f0.apply(this, arguments); };
})();
/* an enemy that can come out and fight: not a castle, a Heart or a guardian that stays in its dungeon (ask inside mrWorld) */
function mrThreat(u, side) {
  return !u.dead && !u.cd && foe(u.owner, side) && !isCastle(u) && u.def !== "fort" && u.def !== "citadel" && u.def !== "cr-heart" && !(u.def === "guardian" && !u.ag && cells[u.at] && cells[u.at].dungeon);
}
function mrThreats(side) {
  var t = {};
  G.units.forEach(function (u) { if (mrThreat(u, side)) t[u.at] = 1; });
  return t;
}
function mrNear(n, t) {
  return cells[n].nb.some(function (w) { return t[w]; });
}
function mrFoes(n, side) {
  return G.units.some(function (u) { return u.at === n && !u.dead && !u.cd && foe(u.owner, side); });
}
function mrReach(us, side, x) {
  var m = {},
    l = us.map(function (u) { return u.left; });
  us.forEach(function (u) {
    m[u.id] = true;
    if (x) u.left = x;
  });
  try {
    return computeReach(m, side);
  } finally {
    us.forEach(function (u, i) { u.left = l[i]; });
  }
}
function mrPace(us) {
  return Math.max(1, Math.min.apply(null, us.map(function (u) { return mvOf(u); })));
}
/* turns to every space: how far the group gets now, then its pace each turn */
function mrTurns(us, side) {
  var r = mrReach(us, side, 400),
    o = {},
    now = Math.min.apply(null, us.map(function (u) { return u.left; })),
    p = mrPace(us);
  if (r)
    Object.keys(r.dist).forEach(function (z) {
      var d = r.dist[z];
      z = +z;
      if (d > 0 && !cells[z].dungeon && !mrFoes(z, side)) o[z] = d <= now ? 1 : 1 + Math.ceil((d - now) / p);
    });
  return o;
}
/* the next stretch towards `to`: {n, via, way, tl} or {pa}; avoid(n) = spaces it must not stop on */
function mrStretch(us, side, to, far, avoid) {
  far = far || mrReach(us, side, 400);
  if (!far || !(far.dist[to] > 0)) return { pa: "way" };
  var near = mrReach(us, side, 0),
    from = us[0].at,
    way = [to],
    m = {},
    z = far.par[to],
    n = -1,
    i;
  us.forEach(function (u) { m[u.id] = true; });
  while (z !== undefined && z !== from && way.length < 300) {
    way.push(z);
    z = far.par[z];
  }
  way.reverse();
  var ok = function (c) { return near && near.dist[c] > 0 && c !== from && !cells[c].dungeon && !mrFoes(c, side) && !seaNoStop(m, c, side) && !(avoid && avoid(c)); };
  if (way.length === 1 && cells[from].nb.indexOf(to) < 0) {
    /* teleports: the space in reach that lies closest to the goal */
    var d = {},
      q = [to];
    d[to] = 0;
    for (i = 0; i < q.length; i++) cells[q[i]].nb.forEach(function (w) { if (d[w] === undefined) { d[w] = d[q[i]] + 1; q.push(w); } });
    Object.keys(near ? near.dist : {}).forEach(function (c) {
      c = +c;
      if (ok(c) && d[c] !== undefined && d[c] < d[from] && (n < 0 || d[c] < d[n])) n = c;
    });
    if (n < 0) return { pa: "block" };
    return { n: n, via: [], way: n === to ? [to] : [n, to], tl: 1 + Math.ceil(d[n] / mrPace(us)) };
  }
  for (i = way.length - 1; i >= 0 && n < 0; i--) if (ok(way[i])) n = i;
  if (n < 0) return { pa: "block", way: way };
  return { n: way[n], via: way.slice(0, n), way: way, tl: 1 + Math.ceil((far.dist[to] - far.dist[way[n]]) / mrPace(us)) };
}
/* makes the stretch a plan (Plan step) or walks it (Go) */
function mrExec(k, us, n, via, tag, v) {
  var ids = {},
    side = mrSide(k),
    e;
  us.forEach(function (u) { ids[u.id] = true; });
  if (side === CRS) e = crChMove(k, { ids: ids, to: n, via: via });
  else e = msOn() ? planMove(ids, n, k, via) : doMove(ids, n, k, via);
  if (!e && msOn()) {
    var p = G.plans[G.plans.length - 1];
    if (p && ids[p.ids[0]]) p[tag] = v;
  }
  return e;
}
/* the units of a march that are still together */
function mrUnits(m, side) {
  var l = m.ids.map(unitById).filter(function (u) { return u && !u.dead && !u.cd && u.owner === side; });
  return l.filter(function (u) { return u.at === l[0].at; });
}
function mrPlanOne(k, m) {
  var side = mrSide(k),
    us = mrUnits(m, side),
    to = m.to,
    s;
  m.pa = "";
  if (!us.length) return "";
  if (m.fo) {
    var l = unitById(m.fo);
    if (!l || l.dead) return "";
    to = l.at;
    (G.plans || []).forEach(function (p) { if (p.o === side && p.ids.indexOf(m.fo) >= 0) to = p.to; });
    if (to === us[0].at) {
      m.way = [];
      m.tl = 0;
      m.tt = G.turn;
      return "";
    }
  }
  s = mrWorld(side, function () {
    return m.go !== G.turn && mrNear(us[0].at, mrThreats(side)) ? { pa: "near" } : mrStretch(us, side, to);
  });
  if (s.n !== undefined && mrExec(k, us, s.n, s.via, "mr", m.id)) s = { pa: "way" };
  if (s.way) m.way = s.way;
  if (s.tl) m.tl = s.tl;
  else if (!m.tl) m.tl = 1;
  m.tt = G.turn;
  m.pa = s.pa || "";
  return m.pa;
}
var MRWHY = { near: "An enemy unit stands next to it.", block: "Enemy units are in the way.", way: "There is no way there right now.", edge: "Only spaces beside enemy units are left." };
/* at the start of a Plan step: leaders first, then those who follow them, then auto-conquer */
function mrPlanAll() {
  var g = G.march || {};
  Object.keys(g).forEach(function (k) {
    mrClean(k);
    [0, 1].forEach(function (f) { mrList(k).forEach(function (m) { if (!!m.fo === !!f) mrPlanOne(+k, m); }); });
  });
  Object.keys(G.aq || {}).forEach(function (k) { aqPlan(+k, null); });
}
/* arrived or gone */
function mrClean(k) {
  var side = mrSide(+k);
  G.march[k] = mrList(k).filter(function (m) {
    var us = mrUnits(m, side),
      l = m.fo && unitById(m.fo);
    m.ids = us.map(function (u) { return u.id; });
    return us.length && (m.fo ? l && !l.dead && l.owner === side : us[0].at !== m.to);
  });
  if (!G.march[k].length) delete G.march[k];
}
function mrDrop(k, ids) {
  if (!G.march || !G.march[k]) return;
  G.march[k].forEach(function (m) { m.ids = m.ids.filter(function (i) { return !ids[i]; }); });
  G.march[k] = G.march[k].filter(function (m) { return m.ids.length; });
  if (!G.march[k].length) delete G.march[k];
}
/* takes this turn's own plans of these units away again */
function mrUnplan(side, tag, ids) {
  G.plans = (G.plans || []).filter(function (p) { return !(p.o === side && p[tag] && p.ids.some(function (i) { return ids[i]; })); });
}
function mrSet(k, it) {
  var side = mrSide(k),
    ids = {},
    us,
    m,
    e;
  if (!G || PH[G.ph] !== "Move" || sbFree()) return "Units get march orders in the Move phase.";
  if (it.x || it.on) {
    m = mrList(k).filter(function (q) { return q.id === +(it.x || it.on); })[0];
    if (!m) return "";
    m.ids.forEach(function (i) { ids[i] = true; });
    if (it.x) {
      if (msOn()) mrUnplan(side, "mr", ids);
      mrDrop(k, ids);
      return "";
    }
    m.go = G.turn;
    e = mrPlanOne(k, m);
    return e ? "The march still can\u2019t go on. " + MRWHY[e] : "";
  }
  Object.keys(it.ids || {}).forEach(function (i) { if (it.ids[i]) ids[i] = true; });
  us = G.units.filter(function (u) { return ids[u.id] && u.owner === side && !u.dead && !u.cd && u.left > 0 && !(u.on && ids[u.on]) && (!crChSeat(k) || crChIds(k, ids)[u.id]); });
  if (!us.length) return "Select the units to send first.";
  if (us.some(function (u) { return u.at !== us[0].at; })) return "A march starts from one space. Select units of a single space.";
  m = { ids: us.map(function (u) { return u.id; }) };
  if (it.fo) {
    var l = unitById(+it.fo);
    if (!l || l.dead || l.owner !== side || ids[l.id]) return "Choose another stack of yours to follow.";
    m.fo = l.id;
  } else {
    m.to = +it.to;
    if (!cells[m.to]) return "That move isn\u2019t possible.";
    if (cells[m.to].dungeon) return "A march never enters dungeons.";
    if (!mrWorld(side, function () { return mrTurns(us, side)[m.to]; })) return "There is no way there.";
  }
  ids = {};
  m.ids.forEach(function (i) { ids[i] = true; });
  mrDrop(k, ids);
  if (G.aq && G.aq[k]) aqSet(k, { ids: ids, on: false });
  G.mrn = (G.mrn || 0) + 1;
  m.id = G.mrn;
  G.march = G.march || {};
  (G.march[k] = G.march[k] || []).push(m);
  mrPlanOne(k, m);
  mrClean(k);
  return "";
}
/* the march a unit is part of (own screen) */
function mrOf(u) {
  return mrList(mrKey()).filter(function (m) { return m.ids.indexOf(u.id) >= 0; })[0] || null;
}
/* units that go on by themselves do not count as unmoved (998-unmoved) */
function mrQuiet(u) {
  var k = mrKey(),
    m = k ? mrOf(u) : null;
  return m ? !m.pa : !!(k && G.aq && G.aq[k] && G.aq[k][u.id] === 1);
}
function mrLeft(m) {
  return Math.max(1, (m.tl || 1) - (PH[G.ph] === "Move" && G.ms === "prep" ? 0 : 1));
}
function mrPickUnits() {
  return G ? G.units.filter(function (u) { return moveSel[u.id] && movable(u) && !(u.on && moveSel[u.on]); }) : [];
}
/* the March button: cancel the order of the selected units, or pick where they go */
function mrPress() {
  if (MRP) return mrPickEnd();
  var us = mrPickUnits(),
    m = us.length && us.map(mrOf).filter(Boolean)[0];
  if (m) {
    mrSend({ a: "march", x: m.id });
    return;
  }
  if (!us.length) bmsg = "Select the units to send first.";
  else if (us.some(function (u) { return u.at !== us[0].at; })) bmsg = "A march starts from one space. Select units of a single space.";
  else {
    spreadOff();
    MRP = { ids: us.map(function (u) { return u.id; }), at: us[0].at, t: mrWorld(acting, function () { return mrTurns(us, acting); }) };
    upOpen = false;
  }
  render();
}
function mrSend(it) {
  it.as = mrKey();
  var e = perform(it);
  if (typeof e === "string" && e) bmsg = e;
  else uiPlay(it.x || it.on === false ? "unlatch" : "latch");
  render();
}
function mrPickEnd() {
  if (!MRP) return;
  MRP = null;
  render();
}
/* a click on the map while the pick is open */
function mrPickAt(n, fo) {
  var ids = {};
  MRP.ids.forEach(function (i) { ids[i] = true; });
  if (!fo && !(MRP.t[n] > 0)) {
    mvTipSay(n, cells[n].dungeon ? "A march never enters dungeons" : mrWorld(acting, function () { return mrFoes(n, acting); }) ? "A march never attacks" : "There is no way there", true, 2200);
    return;
  }
  MRP = null;
  moveSel = {};
  mrSend(fo ? { a: "march", ids: ids, fo: fo } : { a: "march", ids: ids, to: n });
}
/* ---- drawing: everything still, made again only when something changed ---- */
function mrShade(t) {
  return ["#fff6c8", "#ffe08a", "#f2b95c", "#d98b4a", "#a9693f"][Math.min(4, t - 1)];
}
function mrDraw() {
  var map = document.getElementById("map"),
    old = document.getElementById("mrlayer"),
    ban = document.getElementById("mrpick"),
    k = G && UI.screen === "game" && !NET.spec && !sbFree() && ctl(acting) ? mrKey() : 0,
    L = k ? mrList(k) : [],
    A = (k && G.aq && G.aq[k]) || null;
  if (MRP && (!mrOn() || !MRP.ids.every(function (i) { var u = unitById(i); return u && !u.dead && u.at === MRP.at; }))) MRP = null;
  if (!MRP && ban) ban.remove();
  if (!map || !tokG || (!L.length && !A && !MRP)) {
    if (old) old.remove();
    var oa = document.getElementById("aqlayer");
    if (oa) oa.remove();
    MRSIG = "";
    return;
  }
  var busy = !!(MRP || fxSt || RTSEL || RLB || SPREADON),
    sig = [acting, G.turn, G.ph, G.ms, busy, MRP ? MRP.ids.join() : "", F[mrSide(k)].c, (G.plans || []).filter(function (p) { return p.mr; }).map(function (p) { return p.id; }).join()]
      .concat(L.map(function (m) { var u = unitById(m.ids[0]), l = m.fo && unitById(m.fo); return [m.id, u && u.at, m.pa, m.tl, (m.way || []).join("-"), l ? l.at : ""].join("/"); }))
      .join("|");
  if (!old || !old.isConnected || sig !== MRSIG) {
    if (old) old.remove();
    MRSIG = sig;
    old = el("g", { id: "mrlayer", "pointer-events": "none" });
    if (MRP)
      Object.keys(MRP.t).forEach(function (n) {
        var c = cells[n],
          t = MRP.t[n];
        el("path", { d: c.d, fill: mrShade(t), "fill-opacity": 0.3, stroke: "#fff6c8", "stroke-opacity": 0.5, "stroke-width": 1 }, old);
        el("text", { x: c.p[0], y: c.p[1] + 6, "text-anchor": "middle", class: "mrnum" }, old).textContent = t;
      });
    L.forEach(function (m) { mrArrow(old, m, k, busy); });
  }
  /* under the tokens, and above them only the small signs of auto-conquer */
  if (old.nextSibling !== tokG && tokG.parentNode) tokG.parentNode.insertBefore(old, tokG);
  aqSigns(A);
  if (MRP && !ban) {
    ban = mk("div");
    ban.id = "mrpick";
    ban.setAttribute("role", "status");
    var tx = mk("span");
    tx.appendChild(mk("b", "Where should they march?"));
    tx.appendChild(mk("i", mobOn() ? "Numbers are turns. Tap a stack of yours to follow it." : "The numbers are turns. Click one of your stacks to follow it."));
    ban.appendChild(tx);
    ban.appendChild(rwBtn("Cancel", "", mrPickEnd));
    document.querySelector(".mapwrap").appendChild(ban);
  }
}
function mrArrow(lay, m, k, busy) {
  var u = unitById(m.ids[0]),
    l = m.fo && unitById(m.fo),
    end = l ? l.at : m.to;
  if (!u || !cells[u.at] || !cells[end]) return;
  /* this turn's plan has its own arrow: the march goes on behind it */
  var p = (G.plans || []).filter(function (q) { return q.mr === m.id || (q.ids.indexOf(u.id) >= 0 && q.o === u.owner); })[0],
    at = PH[G.ph] === "Move" && p && p.from === u.at ? p.to : u.at,
    i = (m.way || []).indexOf(at),
    rt = [at].concat(i >= 0 ? m.way.slice(i + 1) : at === u.at && u.at !== end ? m.way || [] : []),
    col = F[mrSide(k)].c,
    c = cells[end].p,
    g = el("g", { class: "mrarrow" + (m.pa ? " off" : "") }, lay),
    t = l && at === end ? "Follows this stack." : m.pa ? "The march waits. " + MRWHY[m.pa] : (l ? "Follows this stack: " : "March: ") + mrLeft(m) + (mrLeft(m) === 1 ? " turn left." : " turns left.");
  if (rt[rt.length - 1] !== end) rt.push(end);
  rt = rt.filter(function (n, j) { return !j || n !== rt[j - 1]; });
  if (rt.length > 1) {
    var d = "M" + rt.map(function (n) { return cells[n].p[0].toFixed(1) + " " + cells[n].p[1].toFixed(1); }).join(" L");
    el("path", { d: d, class: "mrl0" }, g);
    el("path", { d: d, class: "mrl1", stroke: col }, g);
    if (!busy) el("path", { d: d, class: "mrhit" }, g);
  }
  var f = el("g", { transform: "translate(" + c[0] + " " + (c[1] - 22) + ")", class: "mrflag" }, g);
  el("rect", { x: -17, y: -11, width: 34, height: 21, rx: 7, fill: "#1a1205", stroke: col, "stroke-width": 2 }, f);
  el("text", { x: 0, y: 5, "text-anchor": "middle" }, f).textContent = m.pa ? "\u275a\u275a" : l && at === end ? "\u2691" : "\u2691 " + mrLeft(m);
  var q = document.createElementNS(NS, "title");
  q.textContent = t + " Click to cancel.";
  g.appendChild(q);
  if (!busy) {
    g.setAttribute("style", "pointer-events:auto;cursor:pointer");
    g.addEventListener("click", function (e) {
      e.stopPropagation();
      if (Date.now() - NOCLICK < 400) return;
      if (PH[G.ph] !== "Move") return mvTipSay(end, "March orders change in the Move phase", true, 2200);
      mrSend({ a: "march", x: m.id });
    });
  }
}
/* ---- the buttons in the unit strip (998-unit-strip) ---- */
function mrButtons(B) {
  var on = mrOn(),
    us = on ? mrPickUnits() : [],
    m = us.map(mrOf).filter(Boolean)[0];
  usShow(B.mr, on);
  usShow(B.aq, on);
  usShow(B.mg, !!(m && m.pa && m.go !== G.turn));
  if (!on) return;
  usText(B.mr, m ? "Stop march" : "March");
  B.mr.classList.toggle("on", !!m);
  B.mr.setAttribute("aria-pressed", String(!!m));
  B.mr.title = m ? "These units are on a march" + (m.pa ? ", but it waits. " + MRWHY[m.pa] : ": " + mrLeft(m) + (mrLeft(m) === 1 ? " turn" : " turns") + " left.") + " Click to cancel it." : "Send the selected units to a far space. They walk on by themselves every turn and never attack.";
  var a = us.length && us.every(aqHas);
  B.aq.classList.toggle("on", !!a);
  B.aq.setAttribute("aria-pressed", String(!!a));
}
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && (it.a === "march" || it.a === "autoq")) {
      var k = from || +it.as || mrKey();
      if (!from && !ctl(k)) return "That faction is played by someone else.";
      return it.a === "march" ? mrSet(k, it) : aqSet(k, it);
    }
    return a0.apply(this, arguments);
  };
  var n0 = nextPhase;
  nextPhase = function () {
    var was = msOn(),
      r = n0.apply(this, arguments);
    if (!was && NET.role !== "guest" && msOn() && (G.march || G.aq) && !(G.win && G.win.over))
      try {
        mrPlanAll();
      } catch (e) {
        log("March orders could not be planned: " + e.message);
      }
    return r;
  };
  var c0 = commit;
  commit = function () {
    if (G && G.march && NET.role !== "guest") Object.keys(G.march).forEach(mrClean);
    return c0.apply(this, arguments);
  };
  var s0 = snapshot;
  snapshot = function (k) {
    var s = s0.apply(this, arguments);
    if (k && s && s.G && (G.march || G.aq)) {
      if (s.G === G) s.G = Object.assign({}, G);
      ["march", "aq"].forEach(function (f) {
        if (!G[f]) return;
        s.G[f] = {};
        if (G[f][k]) s.G[f][k] = G[f][k];
      });
      if (s.G.plans)
        s.G.plans = s.G.plans.map(function (p) {
          if (!(p.mr || p.aq) || p.o === mrSide(k)) return p;
          var q = Object.assign({}, p);
          delete q.mr;
          delete q.aq;
          return q;
        });
    }
    return s;
  };
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      mrDraw();
    } catch (e) {}
    return r;
  };
  var l0 = select;
  select = function (n) {
    if (MRP && Date.now() - NOCLICK >= 400) return mrPickAt(n, 0);
    return l0.apply(this, arguments);
  };
  var t0 = tokClick;
  tokClick = function (at, o, did) {
    if (!MRP || Date.now() - NOCLICK < 400) return t0.apply(this, arguments);
    var l = o === acting && at !== MRP.at ? G.units.filter(function (u) { return u.at === at && u.owner === o && u.def === did && !u.dead && MRP.ids.indexOf(u.id) < 0 && !isCastle(u); })[0] : null;
    mrPickAt(at, l ? l.id : 0);
  };
  document.addEventListener("keydown", function (e) { if (MRP && e.key === "Escape") mrPickEnd(); });
  document.addEventListener("mouseover", function (e) {
    if (!MRP || mobOn() || !e.target.closest || !e.target.closest("#map")) return;
    var n = cellUnder(e);
    if (MRP.t[n]) mvTipSay(n, MRP.t[n] + (MRP.t[n] === 1 ? " turn" : " turns"), false, 2500);
  });
})();
window.RealmMarch = { set: mrSet, list: mrList, plan: mrPlanAll, press: mrPress, pick: function () { return MRP; }, at: mrPickAt, quiet: mrQuiet, left: mrLeft, draw: mrDraw };
