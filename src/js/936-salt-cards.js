/* ===== Salt deck, new cards: Siren Song, Delirium, Drowned Dominion, Sea Monster (+ the Spreading Madness dice tier) ===== */
/* one die tier lower for the enemies of a caster of Spreading Madness (d20 > d12 > d10 > d8 > d6, never below d6) */
var MADTIERS = [20, 12, 10, 8, 6];
function madTier(b, u, f) {
  if (!b || !b.mad || !u || priClean(u)) return f;
  var low = Object.keys(b.mad).some(function (k) {
    return foe(u.owner, +k);
  });
  if (!low) return f;
  var i = MADTIERS.indexOf(f);
  return i < 0 ? f : MADTIERS[Math.min(MADTIERS.length - 1, i + 1)];
}
/* the units of an enemy group at a space (the same group Frozen Gaze picks) */
function saGroup(k, n) {
  var os = cells[n] && !cells[n].dungeon ? slFoeOwners(k, n) : [];
  return G.units.filter(function (u) {
    return !u.dead && !u.cd && u.at === n && os.indexOf(u.owner) >= 0 && u.def !== "castle" && u.def !== "fort";
  });
}
/* steps from every space to a target space (over land and sea alike) */
function saDist(to) {
  var d = {},
    q = [to];
  d[to] = 0;
  while (q.length) {
    var n = q.shift();
    cells[n].nb.forEach(function (w) {
      if (d[w] === undefined) {
        d[w] = d[n] + 1;
        q.push(w);
      }
    });
  }
  return d;
}
/* ---------- Siren Song ---------- */
FX["sleet-siren-song"] = function (k, p) {
  var n = +p.sl_fgz,
    to = +p.sl_sgs;
  if (!cells[to] || !cells[to].sea || cells[to].dungeon || !slOwnSea(k, to)) return "Pick a sea space you control.";
  var grp = saGroup(k, n);
  if (!grp.length) return "Pick a space with enemy units.";
  if (PH[G.ph] !== "Move") return "Siren Song is played in the Move phase.";
  var dist = saDist(to),
    plan = {},
    moved = 0;
  /* every unit picks the space it can really reach with all its moves that is closest to the sea space */
  grp.forEach(function (u) {
    var m = {};
    m[u.id] = true;
    var r = computeReach(m, u.owner);
    if (!r) return;
    var best = null;
    Object.keys(r.dist).forEach(function (s) {
      s = +s;
      if (!(r.dist[s] > 0) || dist[s] === undefined) return;
      if (best === null || dist[s] < dist[best] || (dist[s] === dist[best] && r.dist[s] < r.dist[best])) best = s;
    });
    if (best !== null && dist[best] < dist[u.at]) {
      var key = u.owner + "|" + best;
      (plan[key] = plan[key] || { o: u.owner, to: best, ids: {} }).ids[u.id] = true;
    }
  });
  var from = n;
  Object.keys(plan).forEach(function (key) {
    var pl = plan[key],
      msg = doMove(pl.ids, pl.to, pl.o);
    if (msg === "") moved += Object.keys(pl.ids).length;
    else
      /* the group did not fit together (seats, boarding): try the units one at a time */
      Object.keys(pl.ids).forEach(function (id) {
        var one = {};
        one[id] = true;
        if (doMove(one, pl.to, pl.o) === "") moved++;
      });
  });
  grp.forEach(function (u) {
    if (!u.dead) u.left = 0;
  });
  if (G.cfxNext) G.cfxNext.at = [n, to];
  log(
    "🎶 " +
      F[k].name +
      "’s Siren Song calls the enemy group at " +
      cells[from].name +
      " towards " +
      cells[to].name +
      (moved ? ": " + moved + " unit" + (moved === 1 ? "" : "s") + " follow." : ": none of them can get closer."),
  );
  return "";
};
FXSPEC["sleet-siren-song"] = ["sl_fgz", "sl_sgs"];
/* ---------- Delirium ---------- */
function slCastleAt(n) {
  return G.units.some(function (u) {
    return u.at === n && !u.dead && !u.cd && isCastle(u);
  });
}
FX["sleet-delirium"] = function (k, p) {
  var n = +p.sl_dlr,
    grp = saGroup(k, n);
  if (!grp.length) return "Pick a space with enemy units.";
  if (slCastleAt(n)) return "Delirium cannot target a space with a castle.";
  grp.forEach(function (u) {
    if (lichClean(u)) return;
    setSt(u, "Delirious", G.turn + 1, { o: u.owner });
    u.owner = 9;
    u.hid = false;
    u.left = 0;
    delete u.hidx;
  });
  saSides();
  if (G.cfxNext) G.cfxNext.at = [n];
  log("🌀 " + F[k].name + "’s Delirium makes the enemy group at " + cells[n].name + " neutral for 2 turns.");
  return "";
};
FXSPEC["sleet-delirium"] = ["sl_dlr"];
function saSides() {
  (G.battles || []).forEach(function (b) {
    if (!b.done)
      try {
        b.sides = sidesOf(b);
      } catch (e) {}
  });
}
/* the units go back to their owners once the 2 turns are over */
function saDelirTick() {
  if (!G || !G.units) return;
  var back = 0;
  G.units.forEach(function (u) {
    var dl = getSt(u, "Delirious", true);
    if (!dl || G.turn <= dl.u) return;
    if (!u.dead && u.owner === 9) {
      u.owner = dl.o;
      back++;
    }
    clrSt(u, "Delirious");
  });
  if (back) {
    saSides();
    log("🌀 The Delirium lifts: " + back + " unit" + (back === 1 ? "" : "s") + " return to their owners.");
  }
}
(function () {
  var c0 = commit;
  commit = function () {
    try {
      saDelirTick();
    } catch (e) {}
    return c0.apply(this, arguments);
  };
})();
/* ---------- Drowned Dominion ---------- */
function saDomSpaces(k) {
  var out = [];
  cells.forEach(function (c, n) {
    if (!c.sea || c.dungeon || c.owner === k || (c.owner && allied(c.owner, k))) return;
    if (
      G.units.some(function (u) {
        return u.at === n && !u.dead && !u.cd;
      })
    )
      return;
    if (
      c.nb.some(function (w) {
        return !cells[w].sea && ownC(cells[w], k);
      })
    )
      out.push(n);
  });
  return out;
}
FX["sleet-drowned-dominion"] = function (k) {
  var got = saDomSpaces(k);
  if (!got.length) return "No empty sea space is next to your allied land spaces.";
  got.forEach(function (n) {
    cells[n].owner = k;
    cells[n].own2 = 0;
    var sm = G.fx && G.fx.smk && G.fx.smk[n];
    if (sm && foe(sm.o, k)) delete G.fx.smk[n];
  });
  if (G.cfxNext) G.cfxNext.at = got.slice(0, 12);
  log("🌊 " + F[k].name + "’s Drowned Dominion claims " + got.length + " empty sea space" + (got.length === 1 ? "" : "s") + ".");
  return "";
};
FXSPEC["sleet-drowned-dominion"] = [];
/* ---------- Sea Monster ---------- */
function saMonOK(k, n) {
  var c = cells[n];
  return (
    !!c &&
    !c.sea &&
    !c.dungeon &&
    trapOK(k, n, "seamon") &&
    !G.units.some(function (u) {
      return u.at === n && !u.dead && !u.cd;
    }) &&
    c.nb.some(function (w) {
      return slOwnSea(k, w);
    })
  );
}
FX["sleet-sea-monster"] = function (k, p) {
  var n = +p.sl_mon;
  if (!saMonOK(k, n)) return "Pick an empty land space next to a sea space you control.";
  placeTrap(k, "sleet-sea-monster", n);
  return "";
};
FXSPEC["sleet-sea-monster"] = ["sl_mon"];
/* the trap fires: a regular Monster leaps out of the sea next to the space and joins the fight there */
function slSeaMon(t, n, moved) {
  var seas = cells[n].nb.filter(function (w) {
      return cells[w].sea;
    }),
    from = seas.filter(function (w) {
      return slOwnSea(t.o, w);
    })[0];
  if (from === undefined) from = seas[0];
  var u = addUnit("monster", t.o, n);
  u.moved = true;
  u.left = 0;
  var f = ensureFx();
  f.mleap = (f.mleap || []).slice(-5);
  f.mleap.push({ id: G.nid++, at: n, from: from === undefined ? n : from });
  (moved || []).forEach(function (x) {
    x.left = 0;
  });
  log("🦑 A Monster leaps out of the sea and attacks at " + cells[n].name + "!");
}
/* pick lists and reasons */
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    if (kind === "sl_sgs") {
      cells.forEach(function (c, n) {
        if (c.sea && !c.dungeon && slOwnSea(k, n)) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sl_mon") {
      cells.forEach(function (c, n) {
        if (saMonOK(k, n)) o.push([n, c.name]);
      });
      return true;
    }
    return o2(k, kind, id, P, o);
  };
  var w0 = fxWhyNot;
  fxWhyNot = function (kind, id, n) {
    if (kind === "sl_sgs") return "Choice: a sea space you control.";
    if (kind === "sl_mon") return "Choice: an empty land space next to a sea space you control.";
    return w0(kind, id, n);
  };
})();
/* ---------- the Monster's leap out of the sea, played once per trigger for everyone who can see the space ---------- */
var saLeapSeen = -1,
  saLeapG = null;
function saLeap(at, from) {
  if (reduceMo() || !cells[at] || (fogged(at) && fogged(from))) return;
  var L = polLayer();
  if (!L) return;
  var g = mfx(L, "g", { "pointer-events": "none" });
  try {
    var T = pfxTop();
    if (T && g.parentNode !== T) T.appendChild(g);
  } catch (e) {}
  setTimeout(function () {
    g.remove();
  }, 3200);
  var a = cells[from] ? cells[from].p : cells[at].p,
    b = cells[at].p,
    an = function (e, kf, o) {
      o.fill = "both";
      if (e.animate) e.animate(kf, o);
    };
  fxWater(g, a[0], a[1], 34, an, 0);
  fxTentacle(g, a[0], a[1] + 10, -1.57, 28, an, 0, "#2a6a52");
  var m = mfx(g, "text", { x: 0, y: 0, "text-anchor": "middle", style: "font-size:20px", opacity: 0 }, "👹");
  an(
    m,
    [
      { transform: "translate(" + a[0] + "px," + (a[1] + 8) + "px) scale(.5)", opacity: 0 },
      { transform: "translate(" + a[0] + "px," + (a[1] + 4) + "px) scale(.8)", opacity: 1, offset: 0.15 },
      { transform: "translate(" + ((a[0] + b[0]) / 2).toFixed(0) + "px," + (Math.min(a[1], b[1]) - 42).toFixed(0) + "px) scale(1.3) rotate(-14deg)", opacity: 1, offset: 0.55 },
      { transform: "translate(" + b[0] + "px," + (b[1] + 2) + "px) scale(1) rotate(0)", opacity: 1, offset: 0.85 },
      { transform: "translate(" + b[0] + "px," + (b[1] + 2) + "px) scale(1)", opacity: 0 },
    ],
    { duration: 1700, delay: 150, easing: "ease-in-out" },
  );
  fxWater(g, b[0], b[1] - 4, 24, an, 1100, "#cfeef6");
  fxRing(g, b[0], b[1], 8, 40, an, 1150, "#c8b89a", 3, 700);
}
(function () {
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    try {
      if (G !== saLeapG) {
        saLeapG = G;
        if (fxNewGame()) saLeapSeen = -1;
      }
      var q = G && G.fx && G.fx.mleap;
      if (q && q.length) {
        var first = saLeapSeen < 0;
        q.forEach(function (e) {
          if (e.id > saLeapSeen) {
            if (!first) saLeap(e.at, e.from);
            saLeapSeen = Math.max(saLeapSeen, e.id);
          }
        });
      } else if (saLeapSeen < 0) saLeapSeen = 0;
    } catch (e) {}
    return d0.apply(this, arguments);
  };
})();
/* ---------- map effects when the cards are played ---------- */
FXKIT["sleet-siren-song"] = function (g, x, y, an, fx, si) {
  fxRunes(g, x, y, 26, an, 0, "#8ff0d0");
  fxRing(g, x, y, 8, 54, an, 150, "#8ff0d0", 2, 1000);
  fxRing(g, x, y, 8, 38, an, 450, "#bfe6f0", 2, 1000);
  var t = mfx(g, "text", { x: x, y: y - 18, "text-anchor": "middle", style: "font-size:14px", opacity: 0 }, "🎶");
  anim_(an, t, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(-4px)", offset: 0.4 }, { opacity: 0, transform: "translateY(-18px)" }], 1800, 200);
};
FXKIT["sleet-delirium"] = function (g, x, y, an) {
  sthEyes(g, x, y, 5, an, 0, "#c88cff");
  fxRunes(g, x, y, 24, an, 150, "#c88cff");
  var sw = mfx(g, "text", { x: x, y: y + 6, "text-anchor": "middle", style: "font-size:20px", opacity: 0 }, "🌀");
  anim_(an, sw, [{ opacity: 0, transform: "rotate(0) scale(.3)" }, { opacity: 1, transform: "rotate(240deg) scale(1.1)", offset: 0.5 }, { opacity: 0, transform: "rotate(480deg) scale(1.3)" }], 2000, 300);
};
FXKIT["sleet-drowned-dominion"] = function (g, x, y, an, fx, si) {
  fxRunes(g, x, y, 22, an, si * 50);
  fxWater(g, x, y, 34, an, 100 + si * 50, "#8fd8e8");
  fxTentacle(g, x - 12, y + 12, -1.2, 24, an, 300 + si * 50, "#2a6a52");
};
FXKIT["sleet-sea-monster"] = function (g, x, y, an) {
  fxRunes(g, x, y, 20, an, 0, "#8ff0d0");
  fxWater(g, x, y, 24, an, 150);
};
FXKIT["sleet-spreading-madness"] = function (g, x, y, an) {
  sthEyes(g, x, y, 5, an, 0, "#c88cff");
  fxRunes(g, x, y, 26, an, 150, "#c88cff");
  fxFlash(g, x, y, 30, an, 600, "#8a5ab0", 700);
  var t = mfx(g, "text", { x: x, y: y - 22, "text-anchor": "middle", style: "font:800 10px system-ui;fill:#e6d0ff;stroke:#2a1640;stroke-width:2px;paint-order:stroke", opacity: 0 }, "d10 → d8");
  anim_(an, t, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.3 }, { opacity: 1, transform: "translateY(-4px)", offset: 0.8 }, { opacity: 0, transform: "translateY(-10px)" }], 2000, 500);
};
/* ---------- Codex previews ---------- */
(function () {
  if (typeof PREVS === "undefined") return;
  var B = PV_BLUE,
    R = PV_RED,
    A = PV_C.A,
    Bc = PV_C.B,
    C = PV_C.C,
    SEA = "#2a5a7a";
  function tx(g, x, y, s, t, dl, st) {
    var e = el("text", { x: x, y: y, "text-anchor": "middle", style: "font-size:" + s + "px;" + (st || "") }, g);
    e.textContent = t;
    e.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1800, delay: dl, fill: "both" });
    return e;
  }
  PREVS["sleet-siren-song"] = {
    cells: { A: B, B: R, C: SEA },
    cap: "A",
    toks: { B: [["👹", "3×"]] },
    run: function (S) {
      var g = pvG(S);
      tx(g, C[0], C[1] - 14, 15, "🎶", 200);
      tx(g, (Bc[0] + C[0]) / 2, Bc[1] - 18, 13, "🎶", 600);
      pvMove(S, S.tok.B[0], [Bc[0], Bc[1] + 4], [C[0] - 16, C[1] + 4], 1400, 1000);
      return 3400;
    },
    cap2: "Pick an enemy group and a sea space you control: the group moves as far towards it as it can.",
  };
  PREVS["sleet-delirium"] = {
    cells: { A: B, B: R, C: B },
    cap: "A",
    toks: { B: [["👹", "3×"]] },
    run: function (S) {
      var g = pvG(S);
      tx(g, Bc[0], Bc[1] - 16, 16, "🌀", 300);
      tx(g, Bc[0] - 12, Bc[1] + 20, 11, "👁️", 700);
      tx(g, Bc[0] + 12, Bc[1] + 20, 11, "👁️", 900);
      var t = S.tok.B[0];
      t.animate([{ opacity: 1, filter: "none" }, { opacity: 1, filter: "grayscale(1) brightness(1.3)", offset: 0.4 }, { opacity: 1, filter: "grayscale(1) brightness(1.3)" }], { duration: 3000, delay: 400, fill: "both" });
      return 3400;
    },
    cap2: "An enemy group turns neutral for 2 turns: it cannot move and anyone can attack it.",
  };
  PREVS["sleet-drowned-dominion"] = {
    cells: { A: B, B: SEA, C: SEA },
    cap: "A",
    toks: { A: [["⚔️", "2×"]] },
    run: function (S) {
      var g = pvG(S),
        s1 = el("circle", { cx: Bc[0], cy: Bc[1] + 4, r: 20, fill: "none", stroke: "#4aa3ff", "stroke-width": 3, opacity: 0 }, g),
        s2 = el("circle", { cx: C[0], cy: C[1] + 4, r: 20, fill: "none", stroke: "#4aa3ff", "stroke-width": 3, opacity: 0 }, g);
      s1.animate([{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)" }], { duration: 800, delay: 700, fill: "both" });
      s2.animate([{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)" }], { duration: 800, delay: 1200, fill: "both" });
      s1.style.transformBox = s2.style.transformBox = "fill-box";
      s1.style.transformOrigin = s2.style.transformOrigin = "center";
      tx(g, Bc[0], Bc[1] - 14, 14, "🌊", 600);
      tx(g, C[0], C[1] - 14, 14, "🌊", 1100);
      return 3400;
    },
    cap2: "Every empty sea space next to your allied land spaces becomes yours.",
  };
  PREVS["sleet-sea-monster"] = {
    cells: { A: SEA, B: B, C: R },
    cap: "A",
    toks: { C: [["👹", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      pvMove(S, S.tok.C[0], [C[0], C[1] + 4], [Bc[0] + 8, Bc[1] + 4], 800, 300);
      var m = el("text", { x: 0, y: 0, "text-anchor": "middle", style: "font-size:20px", opacity: 0 }, g);
      m.textContent = "👹";
      m.animate(
        [
          { transform: "translate(" + A[0] + "px," + (A[1] + 8) + "px)", opacity: 0 },
          { transform: "translate(" + ((A[0] + Bc[0]) / 2) + "px," + (Math.min(A[1], Bc[1]) - 36) + "px) rotate(-14deg)", opacity: 1, offset: 0.5 },
          { transform: "translate(" + (Bc[0] - 10) + "px," + (Bc[1] + 4) + "px)", opacity: 1 },
        ],
        { duration: 1200, delay: 1300, fill: "both", easing: "ease-in-out" },
      );
      tx(g, A[0], A[1] + 4, 14, "🌊", 1200);
      return 3400;
    },
    cap2: "A hidden trap: when enemies step on it, a Monster leaps out of the sea and attacks them.",
  };
})();
window.RealmSalt = {
  opts: function (k, kind) {
    var o = [];
    fxOpts2(k, kind, "", {}, o);
    return o.map(function (x) {
      return x[0];
    });
  }, madTier: madTier, saGroup: saGroup, saDomSpaces: saDomSpaces, saMonOK: saMonOK, saDelirTick: saDelirTick, slSeaMon: slSeaMon };
