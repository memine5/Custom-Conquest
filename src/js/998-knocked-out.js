/* ===== Knocked out (Request JB) =====
   Win condition `w_ko` (WSET in 160, G.win.m.ko, on by default): a kingdom without a castle or Citadel is out at once. A castle that is
   being taken (u.cd) still counts for its old owner until the battle there ends. seatOut is the shared "out of the game" step (also used
   by Boss kingdoms); it does what conceding does. G.fx.outq = the last few kingdoms that went out ({s, k, kind ko|concede|boss, by, nm,
   cap, cells}), which every screen plays once (koScene). G.win.kos = who held each castle at the last look (to name the one who took it). */
var KOKIND = null;
function koCastle(u) {
  return !u.dead && (u.def === "castle" || u.def === "citadel");
}
function koOn() {
  /* the test harness sets __NOKO: many tests play on boards without castles */
  if (window.__NOKO) return false;
  return !!(G && G.win && G.win.m && G.win.m.ko && !G.win.over && G.ph > 0 && !G.sandbox);
}
/* notes a kingdom that has just left the game, with the spaces it held */
function koNote(k, held) {
  var x = KOKIND || { kind: "concede" };
  G.fx = G.fx || {};
  G.fx.outs = (G.fx.outs || 0) + 1;
  G.fx.outq = (G.fx.outq || []).concat([
    {
      s: G.fx.outs,
      k: k,
      kind: x.kind,
      by: x.by || 0,
      nm: x.nm || "",
      cap: cells.findIndex(function (c) {
        return c.cap === k;
      }),
      cells: held,
    },
  ]).slice(-8);
}
function koHeld(k) {
  var out = [];
  cells.forEach(function (c, n) {
    if (c.owner === k) out.push(n);
  });
  return out;
}
/* kingdom k leaves the game: online exactly like conceding, otherwise the same steps without the network parts */
function seatOut(k, x) {
  KOKIND = x;
  try {
    if (multi()) {
      doConcede(k);
      return;
    }
    var held = koHeld(k);
    G.off = G.off || seatArr(false);
    G.off[k] = true;
    G.units.forEach(function (u) {
      if (u.owner === k && !u.dead) {
        u.owner = 9;
        u.hid = false;
      }
    });
    cells.forEach(function (c) {
      if (c.owner === k) c.owner = 0;
    });
    G.ally = (G.ally || []).filter(function (p) {
      return p[0] !== k && p[1] !== k;
    });
    G.allyReq = (G.allyReq || []).filter(function (r) {
      return r.f !== k && r.to !== k;
    });
    if (G.ready) delete G.ready[k];
    (G.battles || []).forEach(function (b) {
      if (!b.done)
        try {
          b.sides = sidesOf(b);
        } catch (e) {}
    });
    koNote(k, held);
    var left = actSeats();
    if (left.length === 1) {
      if (!G.win) G.win = { m: {}, over: null };
      if (!G.win.over) winEnd(left[0], "is the last kingdom standing.", "last");
    }
    try {
      checkReady();
    } catch (e) {}
  } finally {
    KOKIND = null;
  }
}
/* who took or destroyed the castles kingdom k held at the last look */
function koBy(k) {
  var P = (G.win && G.win.kos) || {},
    r = { by: 0, nm: "" };
  Object.keys(P).forEach(function (id) {
    if (P[id][0] !== k) return;
    var at = P[id][1],
      u = G.units.filter(function (x) {
        return String(x.id) === id && !x.dead;
      })[0],
      o = u ? u.owner : 0;
    if (!isSeat(o) || o === k)
      o = (G.units.filter(function (x) {
        return x.at === at && !x.dead && !x.cd && isSeat(x.owner) && x.owner !== k && !allied(x.owner, k);
      })[0] || { owner: o === k ? 0 : o }).owner;
    if (isSeat(o)) r = { by: o, nm: F[o].name };
    else if (!r.by) {
      var bs = G.units.filter(function (x) {
        return x.at === at && !x.dead && x.owner === 9 && isBoss(x);
      })[0];
      if (bs) r = { by: 0, nm: def(bs.def).name };
    }
  });
  return r;
}
function koCheck() {
  if (KOKIND || !koOn()) return;
  var has = {},
    now = {};
  G.units.forEach(function (u) {
    if (!koCastle(u)) return;
    /* Corrupting Madness only borrows a unit for a while */
    var o = u.cd || u.cmo || u.owner;
    has[o] = 1;
    now[u.id] = [o, u.at];
  });
  var all = actSeats(),
    out = all.filter(function (k) {
      return !has[k];
    });
  if (out.length && out.length === all.length) {
    /* the last castles fell together: the kingdom with the most points stays in */
    var best = all.slice().sort(function (a, b) {
      return spaceScore(b) - spaceScore(a) || G.gold[b] - G.gold[a] || a - b;
    })[0];
    out = out.filter(function (k) {
      return k !== best;
    });
  }
  var by = {};
  out.forEach(function (k) {
    by[k] = koBy(k);
  });
  out.forEach(function (k) {
    if (isOff(k) || G.win.over) return;
    var b = by[k];
    log("💀 " + F[k].name + (b.nm ? " loses their last castle to " + b.nm : " has no castle left") + ". They are out. Their units stay behind as neutral guards.");
    G.gold[k] = 0;
    if (G.art) G.art[k] = 0;
    var C = G.cards;
    if (C)
      ["hand", "th", "thr", "pile"].forEach(function (f) {
        if (C[f] && C[f][k]) C[f][k] = [];
      });
    if (G.bs && G.bs.pw)
      Object.keys(G.bs.pw).forEach(function (nm) {
        if (G.bs.pw[nm] === k) delete G.bs.pw[nm];
      });
    var L = G.bk && bkLair(k);
    if (L) bkClose(L);
    seatOut(k, { kind: "ko", by: b.by, nm: b.nm });
  });
  G.win.kos = now;
}
(function () {
  var dc0 = doConcede;
  doConcede = function (k) {
    var was = !G || isOff(k),
      held = was ? [] : koHeld(k),
      over = G && G.win && G.win.over,
      r = dc0.apply(this, arguments);
    if (!was && G && isOff(k) && !over) koNote(k, held);
    return r;
  };
  var cm0 = commit;
  commit = function () {
    try {
      if (NET.role !== "guest") koCheck();
    } catch (e) {
      try {
        console.error("Knocked out check failed", e);
      } catch (e2) {}
    }
    return cm0.apply(this, arguments);
  };
  var lg0 = log;
  log = function (m) {
    if (KOKIND && /concedes\./.test(String(m))) return;
    return lg0.apply(this, arguments);
  };
  /* nobody on this screen is still playing: the whole map is shown to watch the rest */
  var watch = function () {
    return !!(G && G.fx && G.fx.outq && NET.role !== "guest" && !multi() && isOff(acting));
  };
  var fg0 = fogged;
  fogged = function () {
    if (watch()) return false;
    return fg0.apply(this, arguments);
  };
  var hu0 = hidU;
  hidU = function () {
    if (watch()) return false;
    return hu0.apply(this, arguments);
  };
})();
/* ---- the scene: the kingdom's colour drains from the map, ring by ring from its capital ---- */
function koText(x) {
  var n = F[x.k].name;
  if (x.kind === "concede") return n + " lays down its arms";
  return n + " has fallen" + (x.kind === "cr" ? " to the corruption" : x.nm ? " to " + x.nm : "");
}
function koScene(x) {
  var end = 2600,
    L = pfxTop(),
    col = F[x.k].c,
    c0 = cells[x.cap] || cells[x.cells[0]];
  momSay(koText(x), x.kind === "concede" ? "They leave the war" : x.kind === "cr" ? "Their units join the god’s side" : x.kind === "boss" ? "Their boss is destroyed" : "Their last castle is gone", col, end, "out");
  momSound("out");
  if (!L || !c0 || reduceMo()) return end;
  var see = x.cells.filter(function (n) {
      return cells[n] && !fogged(n);
    }),
    lv = fxLevel(),
    N = lv > 1 ? 9 : lv ? 5 : 1,
    far = 1,
    D = [];
  see.forEach(function (n) {
    far = Math.max(far, Math.hypot(cells[n].p[0] - c0.p[0], cells[n].p[1] - c0.p[1]));
  });
  see.forEach(function (n) {
    var c = cells[n],
      r = Math.min(N - 1, Math.floor((Math.hypot(c.p[0] - c0.p[0], c.p[1] - c0.p[1]) / far) * N));
    D[r] = (D[r] || "") + (c.d || "");
  });
  var g = el("g", { class: "kodrain", "pointer-events": "none" }, L);
  D.forEach(function (d, i) {
    if (!d) return;
    var p = el("path", { d: d, fill: col, "fill-opacity": 0.6, opacity: 0 }, g);
    p.animate([{ opacity: 1 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], {
      duration: 900,
      delay: 250 + (i * 1300) / N,
      easing: "ease-in",
      fill: "backwards",
    });
  });
  polKill(g, end * gqK());
  return end;
}
window.RealmKO = { check: koCheck, by: koBy, text: koText, castle: koCastle };
