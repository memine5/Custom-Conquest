/* ===== Master Builder: the Build bar in the Recruit phase (Fortification, Rampart, Bulwark Dome, Causeway) ===== */
var BLD = { t: null };
var BLDT = {
  fort: { n: "Fortification", i: "🏰", kind: "st_own", cid: "stone-master-builder" },
  wall: { n: "Rampart", i: "🧱", kind: "sl_wt", cid: "sleet-ice-wall", fx: "sleet-ice-wall" },
  dome: { n: "Bulwark Dome", i: "🔮", kind: "sl_dom", cid: "sleet-snowglobe", fx: "sleet-snowglobe" },
  cause: { n: "Causeway", i: "🌉", kind: "sl_sea", cid: "sleet-rime-of-r-lyeh", fx: "sleet-rime-of-r-lyeh" },
};
var BLDHELP = {
  fort: "A Fortification on a land space you control.",
  wall: "A wall along the borders of an enemy or unowned space next to an allied space.",
  dome: "A dome over an allied space and the spaces next to it.",
  cause: "A walkable sea space next to one of your spaces.",
};
var BLDKEYS = ["fort", "wall", "dome", "cause"];
function bldOn(k) {
  return !!(G && G.fx && G.fx.build && G.fx.build[k] && PH[G.ph] === "Recruit");
}
function bldCost(k) {
  if (G.sandbox) return 0;
  var q = G.fx && G.fx.qfree && G.fx.qfree[k];
  return q > 0 ? 0 : 10;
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
  var cost = bldCost(k);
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
    x: null,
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
/* clicking a glowing space builds there */
(function () {
  var s0 = select;
  select = function (n) {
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
    var r = r0.apply(this, arguments);
    try {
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
    if (BLD.t && e.key === "Escape") {
      bldOff();
      render();
    }
  });
})();
/* the Build row sits in the Recruit card, under the unit buttons */
SEALIDS.lasting.push("stone-master-builder");
(function () {
  var rb = renderBuy;
  renderBuy = function () {
    var r = rb.apply(this, arguments);
    try {
      var old = document.getElementById("buildrow");
      if (old) old.remove();
      var k = acting,
        buy = document.getElementById("buy");
      if (!G || !buy || !bldOn(k)) return r;
      var cost = bldCost(k),
        row = mk("div", null, "pick"),
        hd = mk("div", null, "hint");
      row.id = "buildrow";
      hd.textContent = BLD.t
        ? "Click a glowing space to build a " + BLDT[BLD.t].n + (cost ? " for " + cost + "g" : " for free") + ". Esc cancels."
        : "Build for " + (cost ? cost + "g" : "free") + ". Building on one of yours restores it.";
      row.appendChild(mk("b", "🧱 Build"));
      row.appendChild(hd);
      var bs = mk("div", null, "buildbtns");
      BLDKEYS.forEach(function (t) {
        var T = BLDT[t],
          b = mk("button", T.i + " " + T.n + " · " + (cost ? cost + "g" : "free"));
        b.type = "button";
        b.className = BLD.t === t ? "on" : "";
        b.disabled = G.gold[k] < cost;
        b.title = b.disabled ? "You need " + cost + "g." : BLDHELP[t];
        b.addEventListener("click", function () {
          bldPick(t);
        });
        bs.appendChild(b);
      });
      row.appendChild(bs);
      buy.parentNode.insertBefore(row, buy.nextSibling);
    } catch (e) {}
    return r;
  };
})();
/* Demolish plays Shatter's map effect */
try {
  if (typeof FXKIT !== "undefined" && FXKIT["sleet-shatter"] && !FXKIT["stone-demolish"])
    FXKIT["stone-demolish"] = FXKIT["sleet-shatter"];
} catch (e) {}
window.RealmBuild = {
  opts: bldOpts,
  build: doBuild,
  cost: bldCost,
  on: bldOn,
  state: function () {
    return { t: BLD.t };
  },
  pick: bldPick,
};
