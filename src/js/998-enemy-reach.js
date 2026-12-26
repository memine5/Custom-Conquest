/* ===== Enemy reach (Request IZ): click an enemy stack to see where it could go =====
   ERS.pick = "at|owner|look" of the stack that was clicked; a second click, or a click anywhere else, clears it. There is no button.
   erCompute(key) asks the game's own computeReach for that stack, with move values, statuses and phase set for the moment (always
   put back in `finally`) and only the units the viewer sees. In Draw and Move that is this turn, after that the next one. The crew
   of a ship is followed: the ship's reach plus a landing. Drawn after the redraw as one still path in #erlayer under the units;
   built again only when the board changed. */
var ERS = { pick: "", sig: "", data: null, ms: 0 };
var ERQ = false; /* true while computing: units that share a space with a foe now count as free next turn */
function erNow() {
  return PH[G.ph] === "Draw" || PH[G.ph] === "Move";
}
function erSee(u) {
  return !u.dead && !u.cd && (u.owner === acting || (!hidU(u) && !fogged(u.at)));
}
function erKey(u) {
  return u.at + "|" + u.owner + "|" + (ilLook(u, acting) || u.def);
}
function erCompute(key) {
  var me = acting,
    t0 = performance.now(),
    all = G.units,
    vis = all.filter(erSee),
    sv = { ph: G.ph, turn: G.turn, units: all },
    keep = [],
    now = erNow(),
    fresh = PH[G.ph] !== "Move",
    g = null,
    set = {};
  vis.forEach(function (u) {
    if (u.owner === me || !isSeat(u.owner) || allied(me, u.owner) || erKey(u) !== key) return;
    g = g || { k: key, at: u.at, o: u.owner, ids: {}, us: [] };
    g.ids[u.id] = true;
    g.us.push(u);
  });
  if (!g) return null;
  ERQ = true;
  try {
    vis.forEach(function (u) {
      if (u.owner === me) return;
      keep.push([u, u.left, u.def]);
      var lk = ilLook(u, me);
      if (lk) u.def = lk;
    });
    G.units = vis;
    if (!now) G.turn++;
    G.ph = PH.indexOf("Move");
    if (fresh)
      keep.forEach(function (x) {
        var u = x[0];
        u.left = def(u.def) ? Math.max(0, mvOf(u) - (hasSt(u, "Slowed") && !priClean(u) ? 1 : 0) - stormPen(u)) : 0;
      });
    var add = function (r) {
      if (r) for (var z in r.dist) if (!cells[z].dungeon) set[z] = 1;
    };
    var r = computeReach(g.ids, g.o);
    add(r);
    /* the crew lands from every sea space its ship can get to */
    var crew = isSeaU(g.us[0]) ? vis.filter(function (u) { return u.on && g.ids[u.on] && u.left > 0; }) : [];
    if (crew.length) {
      var cid = {},
        fast = crew.reduce(function (a, u) { return u.left > a.left ? u : a; }),
        at0 = fast.at;
      cid[fast.id] = true;
      try {
        [at0].concat(Object.keys(r ? r.dist : {}).map(Number)).forEach(function (z) {
          if (!cells[z].sea || !cells[z].nb.some(function (w) { return !cells[w].sea; })) return;
          fast.at = z;
          add(computeReach(cid, g.o));
        });
      } finally {
        fast.at = at0;
      }
    }
  } finally {
    ERQ = false;
    G.units = sv.units;
    G.turn = sv.turn;
    G.ph = sv.ph;
    keep.forEach(function (x) {
      x[0].left = x[1];
      x[0].def = x[2];
    });
  }
  ERS.ms = performance.now() - t0;
  delete set[g.at];
  return { k: key, o: g.o, at: g.at, set: Object.keys(set).map(Number) };
}
function erSig() {
  return (
    acting + "|" + G.turn + "|" + G.ph + "|" + ERS.pick + "|" +
    G.units.map(function (u) { return u.dead ? "" : [u.id, u.at, u.left, u.owner, u.def, u.on || 0, u.hid ? 1 : 0, u.cd || 0, u.gl || ""].join(","); }).join(";") +
    "|" + cells.map(function (c) { return c.owner; }).join("") + JSON.stringify(G.fx || 0) + JSON.stringify(G.ally || 0) + JSON.stringify(G.fog || 0)
  );
}
function erOk() {
  return !!(G && UI && UI.screen === "game" && !(G.win && G.win.over));
}
function erDraw() {
  var old = document.getElementById("erlayer");
  if (!ERS.pick) {
    if (old) old.remove();
    ERS.sig = "";
    return;
  }
  var sig = erOk() ? erSig() : "";
  if (sig && old && old.isConnected && sig === ERS.sig) return;
  if (old) old.remove();
  ERS.data = sig ? erCompute(ERS.pick) : null;
  /* the stack moved away, died or can no longer be seen */
  if (!ERS.data) {
    ERS.pick = "";
    ERS.sig = "";
    return;
  }
  ERS.sig = sig;
  var ref = document.getElementById("roadlayer") || (typeof tokG !== "undefined" && tokG);
  if (!ref || !ref.parentNode) return;
  var g = el("g", { id: "erlayer", "pointer-events": "none" });
  ref.parentNode.insertBefore(g, ref);
  var zs = ERS.data.set.filter(function (z) { return !fogged(z); });
  if (zs.length)
    el("path", { d: zs.map(function (z) { return cells[z].d; }).join(""), fill: "#e01818", "fill-opacity": 0.36, stroke: "#ff5a4a", "stroke-opacity": 0.7, "stroke-width": 1.6 }, g);
  el("path", { d: cells[ERS.data.at].d, fill: "none", stroke: "#ff5a4a", "stroke-width": 3 }, g);
}
function erClick(at, o, look) {
  if (!erOk() || fxSt || RTSEL) return;
  var k = at + "|" + o + "|" + String(look || "").split("~")[0];
  ERS.pick = at >= 0 && isSeat(o) && !allied(acting, o) && ERS.pick !== k ? k : "";
}
var ERPT = null;
/* [space, owner, look] of the enemy stack at n that is closest to the last click; null = none */
function erNear(n) {
  var best = null,
    bd = 1e9,
    seen = {};
  if (!G) return null;
  G.units.forEach(function (u) {
    if (u.at !== n || u.def === "castle" || !erSee(u) || !isSeat(u.owner) || u.owner === acting || allied(acting, u.owner)) return;
    var k = erKey(u);
    if (seen[k]) return;
    seen[k] = 1;
    var t = ERPT && tokG ? tokG.querySelector('[data-tok^="' + k + '"]') : null,
      r = t ? t.getBoundingClientRect() : null,
      d = r && r.width ? Math.hypot(r.left + r.width / 2 - ERPT[0], r.top + r.height / 2 - ERPT[1]) : 1e8;
    /* a stack that can move goes before a castle when nothing tells them apart */
    if (d < bd || (d === bd && best && best[3] === "castle")) {
      bd = d;
      best = [n, u.owner, k.split("|")[2], u.def];
    }
  });
  return best;
}
(function () {
  var cs0 = canStep;
  canStep = function (u) {
    if (ERQ) return u.left > 0 && !u.dead && !hasSt(u, "Frozen") && !hasSt(u, "Stunned") && (!erNow() || !erStuck(u));
    return cs0.apply(this, arguments);
  };
  var tk = false,
    t0 = tokClick;
  tokClick = function (at, o, did) {
    if (Date.now() - NOCLICK >= 400) erClick(o === acting ? -1 : at, o, did);
    tk = true;
    try {
      return t0.apply(this, arguments);
    } finally {
      tk = false;
    }
  };
  /* enemy tokens let clicks through to their space, so the space looks for the enemy stack nearest to the click */
  var s0 = select;
  select = function (n) {
    if (!tk && Date.now() - NOCLICK >= 400) {
      var k = erNear(n),
        mv = reach && reach.dist && reach.dist[n] !== undefined && Object.keys(moveSel).some(function (i) { return moveSel[i]; });
      if (k && !mv) erClick(k[0], k[1], k[2]);
      else erClick(-1);
    }
    return s0.apply(this, arguments);
  };
  document.addEventListener("click", function (e) { ERPT = e.detail ? [e.clientX, e.clientY] : null; }, true);
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      erDraw();
    } catch (e) {}
    return r;
  };
})();
/* this turn: a unit that is already in a fight (or held by a secret betrayal the viewer knows of) stays where it is */
function erStuck(u) {
  return !hasSt(u, "Slippery") && G.units.some(function (x) {
    return x.at === u.at && !x.dead && !x.cd && foe(x.owner, u.owner);
  });
}
window.RealmReach = { st: ERS, compute: erCompute, click: erClick, draw: erDraw, key: erKey, tok: function (a, o, d) { return tokClick(a, o, d); }, sel: function (n) { return select(n); } };
