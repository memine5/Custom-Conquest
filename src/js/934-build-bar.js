/* ===== Master Builder: the Build bar in the Recruit phase (Fortification, Wall, Shield, Pontoon) ===== */
var BLD = { t: null };
var BLDT = {
  fort: { n: "Fortification", i: "🏰", kind: "st_own", cid: "stone-build-fort" },
  wall: { n: "Wall", i: "🧱", kind: "sl_wt", cid: "stone-build-wall", fx: "sleet-ice-wall" },
  dome: { n: "Shield", i: "🛡️", kind: "sl_dom", cid: "stone-build-shield", fx: "sleet-snowglobe" },
  cause: { n: "Pontoon", i: "🌉", kind: "sl_sea", cid: "stone-build-pontoon", fx: "sleet-rime-of-r-lyeh" },
  road: { n: "Stone Road", i: "🛣️", kind: "st_con", cid: "stone-build-road", cost: 20 },
};
var BLDHELP = {
  fort: "A Fortification on a land space you control.",
  wall: "A wall on a space you or an ally control. It blocks the borders with spaces that you and your allies do not control. Inside your land it blocks up to 3 borders that face away from your nearest castle.",
  dome: "A dome over an allied space and the spaces next to it.",
  cause: "A walkable sea space next to one of your spaces. Enemy ships pay 1 extra move to enter it.",
  road: "A road from one of your castles or constructions to your capital. It joins your nearest Stone Road or your capital over land if that takes 3 moves or fewer. Otherwise it takes the shortest route, also over sea. Your units moving along it get +1 move. Over sea spaces it lays pontoons that never sink.",
};
var BLDKEYS = ["fort", "wall", "dome", "cause", "road"];
function bldOn(k) {
  return !!(G && G.fx && G.fx.build && G.fx.build[k] && PH[G.ph] === "Recruit");
}
/* walls, shields and pontoons are only shown to a Stone player (or in the sandbox) */
function bldStone(k) {
  return !!(G.sandbox || (G.intro && G.intro.dk && G.intro.dk[k] === "stone") || (G.fx && G.fx.build && G.fx.build[k]));
}
function bldCost(k, t) {
  if (G.sandbox) return 0;
  var q = G.fx && G.fx.qfree && G.fx.qfree[k];
  return q > 0 ? 0 : (t && BLDT[t] && BLDT[t].cost) || 10;
}
function bldOpts(k, t) {
  var T = BLDT[t],
    o = [];
  if (!T) return o;
  if (t === "fort") {
    cells.forEach(function (c, n) {
      if (!c.sea && !c.dungeon && ownC(c, k)) o.push([n, c.name]);
    });
    return o;
  }
  if (t === "road") {
    stRoadSpots(k).forEach(function (n) {
      o.push([n, cells[n].name]);
    });
    return o;
  }
  return fxOptsBase(k, T.kind, T.fx, {});
}
function bldFort(k, n) {
  return G.units.filter(function (u) {
    return !u.dead && u.at === n && u.owner === k && u.def === "fort";
  })[0];
}
function doBuild(k, t, n) {
  if (!bldOn(k)) return "You can build only in the Recruit phase, once you have played Master Builder.";
  var T = BLDT[t];
  n = +n;
  if (!T) return "Pick what to build.";
  if (!cells[n]) return "Pick a space.";
  var cost = bldCost(k, t);
  if (G.gold[k] < cost) return "You need " + cost + "g.";
  if (
    !bldOpts(k, t).some(function (x) {
      return +x[0] === n;
    })
  )
    return "You can’t build a " + T.n + " there.";
  var er = "";
  if (t === "fort") {
    var old = bldFort(k, n);
    if (old) {
      old.hp = maxHp(old);
      log(F[k].name + " restores the Fortifications at " + cells[n].name + " to full HP.");
    } else {
      addUnit("fort", k, n);
      log(F[k].name + " raises Fortifications at " + cells[n].name + ".");
    }
  } else if (t === "road") {
    er = stLayRoad(k, n);
    if (er) return er;
  } else {
    var p = {};
    p[T.kind] = n;
    er = FX[T.fx](k, p);
    if (er) return er;
  }
  var f = ensureFx();
  if (!G.sandbox) {
    if (f.qfree && f.qfree[k] > 0) {
      f.qfree[k]--;
      log(F[k].name + " builds for free with the Quarry.");
    } else G.gold[k] -= cost;
  }
  var q = {};
  q[T.kind] = n;
  G.cfx = {
    t: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    cid: T.cid,
    k: k,
    at: [n],
    aff: [],
    sac: [],
    q: q,
    grp: null,
    x: t === "road" ? { paths: [G.cfxRoad] } : null,
  };
  return "";
}
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "build") return doBuild(from || +it.as || acting, it.t, it.n);
    return a0.apply(this, arguments);
  };
})();
/* the Recruit phase is not idle while a Master Builder can afford something */
(function () {
  var i0 = phaseIdle;
  phaseIdle = function () {
    var r = i0.apply(this, arguments);
    try {
      if (r && G && PH[G.ph] === "Recruit")
        seatKs().forEach(function (k) {
          if (bldOn(k) && G.gold[k] >= bldCost(k)) r = false;
        });
    } catch (e) {}
    return r;
  };
})();
function bldOff() {
  BLD.t = null;
}
function bldPick(t) {
  BLD.t = BLD.t === t ? null : t;
  if (BLD.t && !bldOpts(acting, BLD.t).length) {
    bmsg = "There is no space where you can build a " + BLDT[BLD.t].n + " right now.";
    BLD.t = null;
  }
  render();
}
/* the Castle button without a chosen space: click a space to place it */
var CASPK = false,
  CAMSG = "",
  CATM = 0;
/* why the Castle button cannot be used now ("" = it can); shown right under the Build row */
function caWhy(k, cd, can, cp) {
  var lim = 1 + (tHas(k, "castle2") ? 1 : 0);
  if (!can) return "Castles can be bought only in the Setup or Recruit phase.";
  if (G.gold[k] < cp) return F[k].name + " can\u2019t afford a Castle (" + cp + "g).";
  if (G.castleBought[k] >= lim) return "Only " + lim + " castle" + (lim > 1 ? "s" : "") + " can be bought per game.";
  return "";
}
function caSay(t) {
  CAMSG = t;
  clearTimeout(CATM);
  if (t)
    CATM = setTimeout(function () {
      CAMSG = "";
      render();
    }, 6000);
}
function caspkOk() {
  return !!(G && CASPK && (PH[G.ph] === "Recruit" || PH[G.ph] === "Setup"));
}
/* clicking a glowing space builds there */
(function () {
  var s0 = select;
  select = function (n) {
    if (CASPK) {
      if (!caspkOk()) CASPK = false;
      else {
        var cd = def("castle"),
          ce = placeCheck(cd, acting, n).err;
        if (ce) {
          caSay(ce);
          render();
          return;
        }
        CASPK = false;
        sel = n;
        buy("castle");
        return;
      }
    }
    if (!BLD.t || !G || !bldOn(acting)) return s0.apply(this, arguments);
    if (Date.now() - NOCLICK < 400) return;
    var t = BLD.t,
      er = perform({ a: "build", as: acting, t: t, n: n });
    if (er) {
      bmsg = er;
      logs.unshift("⚠ " + er);
    } else BLD.t = null;
    render();
  };
  var r0 = render;
  render = function () {
    if (BLD.t && !(G && bldOn(acting))) bldOff();
    if (CASPK && !caspkOk()) CASPK = false;
    var r = r0.apply(this, arguments);
    try {
      if (CASPK && !fxSt)
        fxHl(
          cells
            .map(function (c, n) {
              return n;
            })
            .filter(function (n) {
              return !placeCheck(def("castle"), acting, n).err;
            }),
        );
      if (bldWallPk()) bldHoverInit();
      if (BLD.t && !fxSt)
        fxHl(
          bldOpts(acting, BLD.t).map(function (x) {
            return +x[0];
          }),
        );
    } catch (e) {}
    return r;
  };
  document.addEventListener("keydown", function (e) {
    if (CASPK && e.key === "Escape") {
      CASPK = false;
      render();
    }
    if (BLD.t && e.key === "Escape") {
      bldOff();
      render();
    }
  });
})();
/* the hover popup of a construction looks like a unit popup */
function bldTipDef(t, cost) {
  var T = BLDT[t],
    d = {
      icon: T.i,
      name: T.n,
      role: "Construction",
      lvl: "–",
      hp: "–",
      cost: cost ? cost + "g" : "free",
      move: "–",
      dmg: "–",
      kw: [],
    };
  if (t === "fort") {
    var fd = def("fort");
    d.hp = fd ? fd.hp : "–";
    d.kw.push({ n: "Fortress", d: "Gives all allied units in the same space First strike and +1 to their attack roll." });
    d.kw.push({ n: "Absorb", d: "While it stands, all hits against allied units in the same space in a battle go to it first. Building on it restores it." });
  } else if (t === "wall") {
    d.hp = 10;
    d.kw.push({ n: "Wall", d: BLDHELP.wall + " Enemy units without Flying must destroy it to cross its borders." });
  } else if (t === "dome") {
    d.hp = 15;
    d.kw.push({ n: "Shield", d: BLDHELP.dome + " It absorbs all non-combat hits from enemies, such as Storm surge and card effects, and does not block movement." });
  } else if (t === "road") {
    d.kw.push({ n: "Stone Road", d: BLDHELP.road });
  } else {
    d.kw.push({ n: "Pontoon", d: BLDHELP.cause + " It lasts 5 turns. Land units still on it when it ends drown." });
  }
  return d;
}
/* picking a space for a Wall: from the Build row, or a Wall that the Stonemasons carry */
function bldWallPk() {
  return BLD.t === "wall" || !!(fxSt && fxSt.pick === "st_to" && String(fxSt.p.st_mv).charAt(0) === "w");
}
/* hovering a space while picking a Wall shows the border lines it would run along */
function bldWallPrev(n) {
  var old = document.getElementById("wallprev");
  if (old) old.remove();
  if (n === null || !bldWallPk() || !tokG || !G) return;
  var ns = slWallNs(acting, n);
  if (!ns.length) return;
  var g = el("g", { id: "wallprev", "pointer-events": "none" }, tokG);
  ns.forEach(function (x) {
    var dd = slEdge(n, x)
      .map(function (sg) {
        return "M" + sg[0][0].toFixed(1) + " " + sg[0][1].toFixed(1) + "L" + sg[1][0].toFixed(1) + " " + sg[1][1].toFixed(1);
      })
      .join("");
    el("path", { d: dd, fill: "none", stroke: F[acting].c, "stroke-width": 10, "stroke-linecap": "round", opacity: 0.55 }, g);
    el("path", { d: dd, fill: "none", stroke: "#bfe9f2", "stroke-width": 6, "stroke-linecap": "round", opacity: 0.85, "stroke-dasharray": "2 7" }, g);
  });
}
function bldHoverInit() {
  cells.forEach(function (c, n) {
    if (!c.g || c.g.__bw) return;
    c.g.__bw = 1;
    c.g.addEventListener("mouseenter", function () {
      if (bldWallPk() && c.g.classList.contains("fxok")) bldWallPrev(n);
    });
    c.g.addEventListener("mouseleave", function () {
      bldWallPrev(null);
    });
  });
}
/* the Build row sits in the Recruit card, under the unit buttons */
SEALIDS.lasting.push("stone-master-builder");
(function () {
  var rb = renderBuy;
  renderBuy = function () {
    var r = rb.apply(this, arguments);
    try {
      var old = document.getElementById("buildrow"),
        olt = document.getElementById("buildrow-t");
      if (old) old.remove();
      if (olt) olt.remove();
      var k = acting,
        bx = document.getElementById("buy");
      if (!G || !bx) return r;
      var has = !!(G.fx && G.fx.build && G.fx.build[k]),
        rec = PH[G.ph] === "Recruit",
        cost = bldCost(k),
        row = mk("div", null, "pick");
      row.id = "buildrow";
      var cd = roster().filter(function (d) {
        return d.id === "castle";
      })[0];
      if (cd) {
        var can = rec || PH[G.ph] === "Setup",
          cp = priceFor(cd, k),
          cb = mk("button", (cd.icon || "🏰") + " " + cd.name + " · ❤" + cd.hp + " · " + cp + "g"),
          coff = !can || G.gold[k] < cp;
        cb.type = "button";
        cb.setAttribute("aria-disabled", String(coff));
        if (coff) cb.className = "dis";
        var cwhy = caWhy(k, cd, can, cp);
        if (cwhy) cb.title = cwhy;
        cb.addEventListener("click", function () {
          hideTip();
          var why = caWhy(k, cd, can, cp);
          if (why) {
            CASPK = false;
            caSay(why);
            render();
            return;
          }
          caSay("");
          if (sel >= 0 && !placeCheck(cd, k, sel).err) return buy(cd.id);
          CASPK = !CASPK;
          render();
        });
        tipOn(cb, cd);
        row.appendChild(cb);
      }
      BLDKEYS.forEach(function (t) {
        if (!bldStone(k)) return;
        var T = BLDT[t],
          cost = bldCost(k, t),
          b = mk("button", T.i + " " + T.n + " · " + (cost ? cost + "g" : "free")),
          why = !has ? "Play Master Builder to build." : !rec ? "You can build only in the Recruit phase." : G.gold[k] < cost ? F[k].name + " can’t afford a " + T.n + "." : "";
        b.type = "button";
        b.setAttribute("aria-disabled", String(!!why));
        b.className = why ? "dis" : BLD.t === t ? "on" : "";
        b.addEventListener("click", function () {
          hideTip();
          if (why) {
            bmsg = why;
            render();
            return;
          }
          bldPick(t);
        });
        tipOn(b, bldTipDef(t, cost));
        row.appendChild(b);
      });
      var ttl = mk("div", "🧱 Build", "buildhd");
      ttl.id = "buildrow-t";
      bx.parentNode.insertBefore(ttl, bx.nextSibling);
      ttl.parentNode.insertBefore(row, ttl.nextSibling);
      if (CASPK || CAMSG) {
        var ch = mk("p", CAMSG || "Click a land space you own to place the Castle. Esc cancels.", "hint");
        ch.id = "buildrow-h";
        row.parentNode.insertBefore(ch, row.nextSibling);
      }
      if (BLD.t) {
        var hd = mk("p", "Click a glowing space to build a " + BLDT[BLD.t].n + (cost ? " for " + cost + "g" : " for free") + ". Esc cancels.", "hint");
        hd.id = "buildrow-h";
        row.parentNode.insertBefore(hd, row.nextSibling);
      }
    } catch (e) {}
    return r;
  };
  var r1 = render;
  render = function () {
    var h = document.getElementById("buildrow-h");
    if (h) h.remove();
    return r1.apply(this, arguments);
  };
})();
/* ---------- Stonemasons: move one of your Walls, Shields or Pontoons and restore it ---------- */
var SMT = {
  w: { n: "Wall", i: "🧱", kind: "sl_wt", fx: "sleet-ice-wall" },
  d: { n: "Shield", i: "🛡️", kind: "sl_dom", fx: "sleet-snowglobe" },
  p: { n: "Pontoon", i: "🌉", kind: "sl_sea", fx: "sleet-rime-of-r-lyeh" },
};
function smList(k) {
  var o = [];
  function add(t, at) {
    o.push([t + at, SMT[t].i + " " + SMT[t].n + " at " + cells[at].name, "Move this " + SMT[t].n + " and restore it."]);
  }
  slWalls().forEach(function (w) {
    if (w.o === k && !w.bw && !w.cit) add("w", w.a);
  });
  slDomes().forEach(function (d) {
    if (d.o === k && !d.cit) add("d", d.c);
  });
  wsEntries().forEach(function (e) {
    if (e.o === k && e.kind === "ice" && G.turn <= e.u) add("p", e.a);
  });
  return o;
}
/* the construction itself, and a way to take it off the map and put it back */
function smTake(k, v) {
  var t = String(v).charAt(0),
    at = +String(v).slice(1),
    f = ensureFx(),
    key = t === "w" ? "iwall" : t === "d" ? "dome" : "wsea",
    item = (f[key] || []).filter(function (x) {
      return x.o === k && (t === "d" ? x.c : x.a) === at && (t !== "p" || (x.kind === "ice" && G.turn <= x.u));
    })[0];
  if (!item) return null;
  var all = f[key];
  f[key] = all.filter(function (x) {
    return x !== item;
  });
  return {
    t: t,
    at: at,
    back: function () {
      f[key] = all;
    },
  };
}
/* the spaces it can go to */
function smTargets(k, v) {
  var m = smTake(k, v);
  if (!m) return [];
  var T = SMT[m.t],
    o = fxOptsBase(k, T.kind, T.fx, {}).filter(function (x) {
      var n = +x[0];
      if (n === m.at) return false;
      if (m.t === "p") return !pontoonAt(n);
      if (m.t === "w")
        return !slWalls().some(function (w) {
          return w.o === k && w.a === n;
        });
      return !slDomes().some(function (d) {
        return d.o === k && d.c === n;
      });
    });
  m.back();
  return o;
}
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    if (kind === "st_mv") {
      smList(k).forEach(function (x) {
        if (smTargets(k, x[0]).length) o.push(x);
      });
      return true;
    }
    if (kind === "st_to") {
      if (P && P.st_mv)
        smTargets(k, P.st_mv).forEach(function (x) {
          o.push(x);
        });
      return true;
    }
    return o2(k, kind, id, P, o);
  };
})();
SPACEK.push("st_to");
FX["stone-stonemasons"] = function (k, p) {
  var v = p.st_mv,
    n = +p.st_to;
  if (
    !smTargets(k, v).some(function (x) {
      return +x[0] === n;
    })
  )
    return "Pick a Wall, Shield or Pontoon of yours and a space it can go to.";
  var m = smTake(k, v),
    T = SMT[m.t],
    q = {};
  q[T.kind] = n;
  log(F[k].name + "\u2019s Stonemasons move the " + T.n + " at " + cells[m.at].name + " to " + cells[n].name + ".");
  var er = FX[T.fx](k, q);
  if (er) {
    m.back();
    return er;
  }
  sX("stone-stonemasons", { from: m.at, to: n });
  if (G.cfxNext) G.cfxNext.at = [n];
  return "";
};
FXSPEC["stone-stonemasons"] = ["st_mv", "st_to"];

window.RealmBuild = {
  masons: { list: smList, targets: smTargets },
  caspk: function () {
    return CASPK;
  },
  select: function (n) {
    select(n);
  },
  opts: bldOpts,
  build: doBuild,
  road: stRoadPath,
  cost: bldCost,
  on: bldOn,
  state: function () {
    return { t: BLD.t };
  },
  pick: bldPick,
  fx: function (cid, q) {
    stoneSpecial({ cid: cid, k: 1, q: q || {}, at: [+Object.keys(q || {}).map(function (z) { return q[z]; })[0] || 0] });
  },
  okT: function (b, src) {
    return okT(b, src);
  },
  tip: bldTipDef,
  prev: bldWallPrev,
  setT: function (t) {
    BLD.t = t;
  },
};
