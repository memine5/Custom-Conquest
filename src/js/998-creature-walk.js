/* ===== Everything that walks by itself moves when Go starts, together with the players' plans =====
   planRunAll (985) runs in rounds: every plan takes one step, then every creature takes one. The movers are the ones they always
   were (bsMoveAll, bossMoveAll, ddMarch, bfxRoam, mevMovePhase, crMinionsMove): while CW is set they ask cwMv(u, move) how many
   steps are left in this round (0 or 1), choose their goal again each round, and bossGlide / crRoute add the step to the unit's
   record instead of starting a slide. cwAfter = what belongs to the whole move and may only happen once, at its end.
   A creature stops when an enemy walks into its space. Outside the walk (CW empty) every mover works as a whole move, as before.
   CW.dry = only looking: nothing but the routes comes out of it, which are the faint arrows of the Plan step. */
var CW = null;
function cwFoes(u) {
  var m = {};
  G.units.forEach(function (x) {
    if (x.at === u.at && x !== u && !x.dead && !x.cd && foe(u.owner, x.owner)) m[x.id] = 1;
  });
  return m;
}
function cwNew(dry) {
  var w = { u: {}, at0: {}, n: 0, moved: false, dry: !!dry };
  G.units.forEach(function (u) {
    w.at0[u.id] = u.at;
  });
  return w;
}
function cwRec(u) {
  var r = CW.u[u.id];
  if (!r) {
    r = CW.u[u.id] = { u: u, r: [u.at], used: 0, tp: 0, done: 0, fin: {}, here: {} };
    /* who stood here before the walk began is no reason to stop */
    Object.keys(cwFoes(u)).forEach(function (id) {
      if (CW.at0[id] === u.at) r.here[id] = 1;
    });
  }
  return r;
}
function cwStop(u) {
  if (CW) cwRec(u).done = 1;
}
/* how far may this unit go now? The whole move outside the walk, one step or none in it */
function cwMv(u, mv) {
  if (!CW) return mv;
  var r = cwRec(u),
    f;
  if (r.done || r.used >= mv) return 0;
  f = cwFoes(u);
  if (
    Object.keys(f).some(function (id) {
      return !r.here[id];
    })
  ) {
    r.done = 1;
    return 0;
  }
  return 1;
}
/* the first round, or no walk at all: for what a creature does once per move */
function cwFirst(u) {
  return !CW || (!CW.dry && CW.n === 1 && !cwRec(u).used);
}
function cwAdd(u, route, tp) {
  var r = cwRec(u);
  r.r = r.r.concat(route.slice(1));
  if (tp) r.tp = 1;
  r.here = cwFoes(u);
  CW.moved = true;
}
/* once, when the whole move is over: fn(the space where it began) */
function cwAfter(key, u, from, fn) {
  if (!CW) return fn(from);
  if (!CW.dry) cwRec(u).fin[key] = fn;
}
function cwMovers() {
  bsMoveAll();
  [
    [G.bs, bossMoveAll],
    [G.dd, ddMarch],
    [G.bfx, bfxRoam],
    [G.mev, mevMovePhase],
    [crOn(), crMinionsMove],
  ].forEach(function (m) {
    if (!m[0]) return;
    try {
      m[1]();
    } catch (e) {
      if (!CW || !CW.dry) console.error("A creature could not move", e);
    }
  });
}
/* the walk of this turn, or null when it has been done or has to wait for Bullet time */
function cwStart() {
  if (!G || NET.role === "guest" || G.cwT === G.turn || btCur() || (G.win && G.win.over)) return null;
  G.cwT = G.turn;
  if (crOn()) crChGo();
  return cwNew();
}
function cwRound(w) {
  CW = w;
  w.n++;
  w.moved = false;
  try {
    cwMovers();
  } finally {
    CW = null;
  }
}
function cwEnd(w) {
  var rs = Object.keys(w.u).map(function (id) {
    return w.u[id];
  });
  rs.forEach(function (r) {
    if (r.r.length < 2 || r.u.dead) return;
    r.u.mv = { s: (G.mvseq = (G.mvseq || 0) + 1), r: r.tp ? [r.r[0], r.r[r.r.length - 1]] : r.r, tp: r.tp };
  });
  rs.forEach(function (r) {
    Object.keys(r.fin).forEach(function (k) {
      if (r.u.dead) return;
      try {
        r.fin[k](r.r[0]);
      } catch (e) {
        console.error("After a creature's move", e);
      }
    });
  });
  if (crOn()) purge();
}
(function () {
  /* the Move phase was skipped or left without Go, a sandbox without steps, and the end of Bullet time */
  var n0 = nextPhase;
  nextPhase = function () {
    var p0 = G && G.ph,
      t0 = G && G.turn;
    if (G && PH[G.ph] === "Move" && !msOn() && !(crOn() && G.cr.run)) cwAlone();
    var r = n0.apply(this, arguments);
    if (G && PH[G.ph] === "Move" && (G.ph !== p0 || G.turn !== t0)) {
      if (sbFree()) cwAlone();
      else cwAim();
    }
    return r;
  };
  var c0 = commit;
  commit = function () {
    if (G && G.fx && G.fx.bt && G.fx.bt.t === G.turn && G.fx.bt.done && G.cwT !== G.turn && PH[G.ph] === "Move" && G.ms === "move") {
      planRunAll();
      G.planOff = {};
    }
    return c0.apply(this, arguments);
  };
  var l0 = log;
  log = function () {
    if (CW && CW.dry) return;
    return l0.apply(this, arguments);
  };
})();
function cwAlone() {
  planRunAll(true);
}
/* ---- the faint arrows of the Plan step ---- */
/* orders that a player gave to their guardians, and the god's Commands, are only known on their own side */
function cwKnows(u, v) {
  return u.owner === 9 ? v === 9 : u.owner === v || allied(u.owner, v);
}
/* the routes, as far as this screen can know them: [{u, r}] */
function cwLook(v) {
  var keep = G.units,
    bs = G.bs,
    out = [],
    own = v === undefined ? acting : v,
    seq = G.mvseq;
  G.units = keep
    .filter(function (u) {
      return !u.dead && !u.on && !hidU(u) && (!fogged(u.at) || cwKnows(u, own));
    })
    .map(function (u) {
      var c = Object.assign({}, u);
      if (c.snt && own !== 9) delete c.snt;
      if (!cwKnows(u, own)) {
        delete c.cmd;
        delete c.ord;
        delete c.tg;
      }
      return c;
    });
  if (bs)
    G.bs = Object.assign({}, bs, {
      lairs: bs.lairs.map(function (L) {
        return Object.assign({}, L);
      }),
    });
  var w = cwNew(true);
  try {
    CW = w;
    for (var i = 0; i < 12; i++) {
      w.n++;
      w.moved = false;
      cwMovers();
      if (!w.moved) break;
    }
  } finally {
    CW = null;
    G.units = keep;
    if (bs) G.bs = bs;
    G.mvseq = seq;
  }
  Object.keys(w.u).forEach(function (id) {
    var r = w.u[id];
    if (r.r.length > 1) out.push({ u: r.u, r: r.r, tp: r.tp });
  });
  return out;
}
/* creatures that wander choose where to when Plan starts, so the arrows and the walk agree */
function cwAim() {
  if (!G || NET.role === "guest") return;
  /* they walk by themselves: nobody plans or moves them by hand */
  G.units.forEach(function (u) {
    if (u.ag) u.left = 0;
  });
  if (!(G.bs || G.bfx)) return;
  var bs = G.bs,
    w = cwNew(true),
    keep = G.units;
  G.units = keep.map(function (u) {
    return Object.assign({}, u);
  });
  var cp = G.units;
  if (bs)
    G.bs = Object.assign({}, bs, {
      lairs: bs.lairs.map(function (L) {
        return Object.assign({}, L);
      }),
    });
  var seq = G.mvseq;
  try {
    CW = w;
    w.n = 1;
    if (G.bs) bossMoveAll();
    if (G.bfx) bfxRoam();
  } catch (e) {
  } finally {
    CW = null;
    G.units = keep;
    G.mvseq = seq;
    if (bs) G.bs = bs;
  }
  keep.forEach(function (u, i) {
    if (cp[i].rg !== undefined) {
      u.rg = cp[i].rg;
      if (cp[i].rgT) u.rgT = cp[i].rgT;
    }
  });
}
var CWA = { sig: "", t: 0, l: [] };
function cwSig() {
  var h = 0;
  G.units.forEach(function (u) {
    if (!u.dead) h = (h * 31 + u.id * 7 + u.at * 131 + u.owner * 3 + (u.hp || 0) + (u.ord ? 17 + (u.ord.at || 0) : 0) + (u.tg ? 5 : 0) + (u.cmd ? 11 : 0) + (u.bkm ? u.bkm.length + (u.bkt || 0) * 13 : 0)) | 0;
  });
  return G.turn + "|" + acting + "|" + h;
}
function cwArrows() {
  var on = msOn() && UI && UI.screen === "game" && !!tokG && !(G.win && G.win.over),
    old = document.getElementById("cwlayer");
  if (!on) {
    if (old) old.remove();
    CWA.sig = "";
    return;
  }
  var s = cwSig();
  if (s === CWA.sig && old) return;
  if (s === CWA.sig && !CWA.l.length) return;
  if (s !== CWA.sig) {
    clearTimeout(CWA.t);
    CWA.t = setTimeout(function () {
      if (!G || !msOn()) return;
      CWA.sig = cwSig();
      CWA.l = cwLook();
      cwDraw();
    }, 40);
    return;
  }
  cwDraw();
}
function cwDraw() {
  var old = document.getElementById("cwlayer");
  if (old) old.remove();
  if (!CWA.l.length || !tokG || !tokG.parentNode) return;
  var g = el("g", { id: "cwlayer", "pointer-events": "none" }),
    by = {};
  tokG.parentNode.insertBefore(g, tokG);
  CWA.l.forEach(function (x) {
    var k = x.u.owner + "|" + x.r.join(",");
    if (by[k]) return;
    by[k] = 1;
    var col = x.u.owner === 9 ? (crOn() ? CRCOL : "#d8d2c4") : (PAL[FC[x.u.owner]] || PAL[0]).c,
      /* your own side as clear as your move plans, everyone else faint */
      pal = x.u.owner === acting || (acting !== 9 && allied(acting, x.u.owner)),
      sh = mvPathShape(g, x.tp ? [x.r[0], x.r[x.r.length - 1]] : x.r, col, pal, null);
    if (!sh) return;
    if (!pal) sh.setAttribute("opacity", 0.42);
    var dash = sh.querySelector(".mvdash");
    if (dash) {
      /* a still line; the light edge keeps it readable on land in the same colour */
      dash.removeAttribute("class");
      var lt = dash.cloneNode();
      lt.setAttribute("stroke", "#fff6dc");
      lt.setAttribute("stroke-width", 4.4);
      sh.insertBefore(lt, dash);
    } else
      Array.prototype.forEach.call(sh.querySelectorAll("path"), function (e) {
        e.removeAttribute("stroke-dasharray");
      });
  });
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      if (G) cwArrows();
    } catch (e) {}
    return r;
  };
})();
window.RealmWalk = { look: cwLook, aim: cwAim, alone: cwAlone, start: cwStart, round: cwRound, end: cwEnd, arrows: CWA, draw: cwDraw };
