/* ===== Nature deck effects and trap system ===== */
var TRAPT = {
  "nature-sinkhole": { t: "sinkhole", hid: 1, ic: "🕳️", n: "Sinkhole" },
  "nature-brambles": { t: "brambles", hid: 1, ic: "🌿", n: "Brambles" },
  "nature-ambush": { t: "ambush", hid: 1, ic: "🪤", n: "Ambush" },
  "undead-noxious-gas": { t: "gas", hid: 1, ic: "☣️", n: "Noxious gas" },
  "undead-rot": { t: "rot", hid: 1, ic: "🦠", n: "Miasma" },
};
function gSeen(u, s) {
  return !!(u.rev || u.ag || (u.seen && u.seen.indexOf(s) >= 0));
}
function rvAll(s) {
  var r = G && G.fx && G.fx.rvall && G.fx.rvall[s];
  if (!r) return false;
  return G.turn === r.t || (G.turn === r.t + 1 && G.ph < r.ph);
}
function shownTo(x, s) {
  var o = x.owner !== undefined ? x.owner : x.o;
  return !!(x && x.shw && x.shw[s] && allied(o, s));
}
function hidU(u) {
  if (rvAll(acting)) return false;
  return (
    (autoHid(u) && u.owner !== acting && !shownTo(u, acting)) ||
    (u.def === "guardian" && !gSeen(u, acting)) ||
    (!!(G && G.hideUnits) && u.owner !== acting && losVisFor(acting)[u.at] === undefined)
  );
}

function ambushAt(k, z) {
  return (
    (G.traps || []).filter(function (t) {
      return t.t === "ambush" && t.o === k && t.at === z && !((t.bt === G.turn ? t.bn : 0) >= 5);
    })[0] || null
  );
}
function trapOK(k, n, type) {
  var c = cells[n];
  return (
    !!c &&
    !c.sea &&
    !c.dungeon &&
    (ownC(c, k) ||
      c.nb.some(function (w) {
        return ownC(cells[w], k);
      })) &&
    !G.units.some(function (u) {
      return u.at === n && !u.dead && u.owner !== k && !crMate(u, k);
    })
  );
}
function expireSummons() {
  G.units.forEach(function (u) {
    if (u.exp && G.turn > u.exp) {
      u.lrz = 1;
      u.dead = true;
    }
  });
  purge();
}
function drawTrapIcons() {
  if (!tokG || !G) return;
  /* on the painted map the flag, clouds and Traps are part of the picture (998-map-things) */
  var mt = mtOn();
  if (!mt && G.win && G.win.m.koth && G.win.hill >= 0 && !fogged(G.win.hill)) {
    var hc = cells[G.win.hill],
      ht = el(
        "text",
        {
          x: hc.p[0],
          y: hc.p[1] - 6,
          "text-anchor": "middle",
          style: "font-size:26px;fill:#ffd877;stroke:#000;stroke-width:3px;paint-order:stroke",
        },
        tokG,
      );
    ht.textContent = "\u2691";
  }
  cells.forEach(function (c, n) {
    if (!c.dungeon || fogged(n)) return;
    var gs = G.units.filter(function (u) {
      return u.at === n && u.owner === 9 && !u.dead;
    });
    var gcn = dgCount(n);
    if (
      gcn &&
      (!gs.length ||
        gs.every(function (u) {
          return hidU(u);
        }))
    ) {
      var t = el(
        "text",
        {
          x: c.p[0],
          y: c.p[1] + 5,
          "text-anchor": "middle",
          style: "font-size:18px;font-weight:800;fill:#ffd877;stroke:#000;stroke-width:3px;paint-order:stroke",
        },
        tokG,
      );
      t.textContent = "?";
      var tc = el(
        "text",
        {
          x: c.p[0] + 9,
          y: c.p[1] + 12,
          "text-anchor": "start",
          style: "font-size:10.5px;font-weight:800;fill:#fff3d0;stroke:#000;stroke-width:3px;paint-order:stroke",
        },
        tokG,
      );
      tc.textContent = "\u00d7" + gcn;
      var tt2 = el("title", {}, t);
      tt2.textContent = gcn + " hidden guardian" + (gcn === 1 ? "" : "s");
    }
  });
  [
    ["gas", "☣️", "Noxious gas", "#2e5a2a", "lose 1 move"],
    ["rot", "🦠", "Miasma", "#4a2e5a", "have -1 to their next attack roll"],
  ].forEach(function (mk2) {
    ((G.fx && G.fx[mk2[0]]) || []).forEach(function (m) {
      if (mt || G.turn < m.t || G.turn > m.t + 2 || fogged(m.at)) return;
      var c = cells[m.at];
      if (!c) return;
      var gx = c.p[0] + 16,
        gy = c.p[1] - 4 + (mk2[0] === "rot" ? 15 : 0),
        gg = el("g", {}, tokG),
        left = m.t + 2 - G.turn + 1;
      el(
        "circle",
        { cx: gx, cy: gy, r: 9, fill: mk2[3], "fill-opacity": 0.8, stroke: F[m.o].c, "stroke-width": 2 },
        gg,
      );
      var gt = el(
        "text",
        {
          x: gx,
          y: gy + 4,
          "text-anchor": "middle",
          style: "font-size:11px;font-family:'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif",
        },
        gg,
      );
      gt.textContent = mk2[1];
      var ti = el("title", {}, gg);
      ti.textContent =
        mk2[2] +
        ": " +
        left +
        (left === 1 ? " turn" : " turns") +
        " left. Enemy units of " +
        F[m.o].name +
        " moving through " +
        mk2[4] +
        ".";
    });
  });
  if (!G.traps) return;
  var tcnt = {};
  G.traps.forEach(function (t) {
    if (t.hid && t.o !== acting && !shownTo(t, acting)) return;
    var c = cells[t.at];
    if (!c || fogged(t.at) || (mt && mlKit().TRAPIT[t.t])) return;
    var ti = (tcnt[t.at] = (tcnt[t.at] || 0) + 1);
    ti--;
    var x = c.p[0] - 16 - Math.floor(ti / 3) * 11,
      y = c.p[1] - 4 + (ti % 3) * 13;
    var g = el("g", { class: t.hid ? "hidtok" : "" }, tokG);
    el("circle", { cx: x, cy: y, r: 9, fill: "#000", "fill-opacity": 0.55, stroke: F[t.o].c, "stroke-width": 2 }, g);
    var tx = el(
      "text",
      {
        x: x,
        y: y + 4,
        "text-anchor": "middle",
        style: "font-size:11px;font-family:'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif",
      },
      g,
    );
    tx.textContent = trapIcon(t.t);
  });
}
function trapIcon(t) {
  for (var k in TRAPT) if (TRAPT[k].t === t) return TRAPT[k].ic;
  return "?";
}
function trapHit(t, n, seat, amt, dm, all, ids) {
  var fb = { at: n, att: {}, round: 0, log: [], remote: {}, assist: {} },
    src = { id: -1, def: "foot", owner: t.o, at: n, hp: 1, left: 0, all: !!all, ids: ids || null },
    rolls = [];
  for (var i = 0; i < amt; i++) rolls.push({ u: src, r: 6, v: 6, hit: true, o: t.o, dm: dm || 0 });
  var res,
    tic = trapIcon(t.t);
  if (tic === "?") tic = { pandemic: "\ud83e\udda0", tsunami: "\ud83c\udf0a" }[t.t] || "\u26a0\ufe0f";
  oocRun(n, TRAPT_NAME(t.t) + " at " + cells[n].name, src, tic, function (cx) {
    fb.hx = cx.hx;
    fb.rx = cx.rx;
    res = applyHits(fb, rolls, seat);
  });
  rep(fb, TRAPT_NAME(t.t), rolls, res);
  purge();
  fb.log
    .slice()
    .reverse()
    .forEach(function (l) {
      log(l);
    });
}
function TRAPT_NAME(t) {
  for (var k in TRAPT) if (TRAPT[k].t === t) return TRAPT[k].n;
  return { pandemic: "Pandemic", tsunami: "Tsunami" }[t] || "Trap";
}
function miasAt(n, seat) {
  return ((G.fx && G.fx.rot) || []).some(function (m) {
    return m.at === n && m.o !== seat && G.turn >= m.t && G.turn <= m.t + 2;
  });
}
function markTxt(n) {
  var o = "";
  [
    ["gas", "☣️ Noxious gas", "enemy units moving through lose 1 move"],
    ["rot", "🦠 Miasma", "enemy units moving through have -1 to their next attack roll"],
  ].forEach(function (d) {
    ((G.fx && G.fx[d[0]]) || []).forEach(function (m) {
      if (m.at === n && G.turn >= m.t && G.turn <= m.t + 2) {
        var l = m.t + 2 - G.turn + 1;
        o += " " + d[1] + " (" + F[m.o].name + ", " + l + (l === 1 ? " turn" : " turns") + " left): " + d[2] + ".";
      }
    });
  });
  return o;
}
function gasAt(n, seat) {
  return ((G.fx && G.fx.gas) || []).some(function (m) {
    return m.at === n && m.o !== seat && G.turn >= m.t && G.turn <= m.t + 2;
  });
}
function trigTraps(n, seat, moved) {
  if (!G.traps || !G.traps.length) return;
  var hit = G.traps.filter(function (t) {
    return t.at === n && foe(t.o, seat) && t.t !== "fumes";
  });
  if (!hit.length) return;
  var tfev = [];
  hit.forEach(function (t) {
    tfev.push({ at: n, k: t.t, o: t.o });
    log("⚠ " + F[seat].name + " triggers " + F[t.o].name + "’s " + TRAPT_NAME(t.t) + " at " + cells[n].name + "!");
    if (t.t === "sinkhole") trapHit(t, n, seat, 2);
    else if (t.t === "ember") {
      (moved || []).forEach(function (u) {
        if (!u.dead) {
          u.left = 0;
          setSt(u, "Frozen", G.turn, { ch: 1 });
        }
      });
      spIgnite(n, t.o, 3);
    }
    else if (t.t === "gas") {
      var fg = ensureFx();
      fg.gas = fg.gas || [];
      fg.gas.push({ at: n, o: t.o, t: G.turn });
      (moved || []).forEach(function (u) {
        if (!u.dead && !priClean(u)) u.left = Math.max(0, u.left - 1);
      });
      log("☣️ " + cells[n].name + " is choked with gas for 3 turns: enemy units moving through it lose 1 move.");
    } else if (t.t === "brambles")
      (moved || []).forEach(function (u) {
        if (!u.dead) {
          u.left = 0;
          setSt(u, "Frozen", G.turn);
        }
      });
    else if (t.t === "snare") slSnare(t, n, moved);
    else if (t.t === "iceberg") slIceberg(t, n, moved);
    else if (t.t === "seamon") slSeaMon(t, n, moved);
    else if (t.t === "hunted") slHunted(t, n, moved);
    else if (t.t === "eyes") smEyes(t, n, moved);
    else if (t.t === "ambush")
      G.units.forEach(function (u) {
        if (u.at === n && u.owner === t.o && u.hid) {
          u.hid = false;
          delete u.hidx;
        }
      });
    else if (t.t === "rot") {
      var f = ensureFx();
      f.rot = f.rot || [];
      f.rot.push({ at: n, o: t.o, t: G.turn });
      (moved || []).forEach(function (u) {
        if (!u.dead) setSt(u, "Blinded", 0);
      });
      log(
        "🦠 " +
          cells[n].name +
          " is wreathed in miasma for 3 turns: enemy units moving through it have -1 to their next attack roll.",
      );
    }
  });
  if (tfev.length) G.tfx = { t: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ev: tfev };
  G.traps = G.traps.filter(function (t) {
    return hit.indexOf(t) < 0;
  });
}
function castleAt(n) {
  return G.units.some(function (u) {
    return u.def === "castle" && u.at === n && !u.dead;
  });
}
function revOK(n) {
  var c = cells[n];
  return c && !c.sea && !c.dungeon && !c.cap && !castleAt(n);
}
function fxNatOpts(k, kind, id, P, o) {
  if (kind === "uat") {
    var su = {};
    G.units.forEach(function (u) {
      if (!unrOk(u, k) || su[u.at]) return;
      su[u.at] = 1;
      o.push([u.at, cells[u.at].name]);
    });
    return true;
  }
  if (kind === "eat2") {
    var sn = {};
    G.units.forEach(function (u) {
      if (u.dead || u.cd || u.owner === k || offT(u, k) || hidU(u) || sn[u.at]) return;
      sn[u.at] = 1;
      o.push([u.at, cells[u.at].name]);
    });
    return true;
  }
  if (kind === "zat") {
    var sz = {},
      f = ensureFx();
    (f.dead || []).forEach(function (x) {
      if (x.t !== G.turn || x.o === k || sz[x.at] || (crOn() && x.o !== CRS)) return;
      var c = cells[x.at];
      if (!c || c.sea || c.dungeon) return;
      sz[x.at] = 1;
      o.push([x.at, c.name]);
    });
    return true;
  }
  if (kind === "xuid") {
    G.units.forEach(function (u) {
      if (u.dead || u.cd || u.dice || u.owner === k || offT(u, k) || hidU(u)) return;
      var d = def(u.def);
      if (d && !d.elite && u.def !== "castle" && u.def !== "fort")
        o.push([u.id, F[u.owner].name + " " + d.name + " at " + cells[u.at].name]);
    });
    return true;
  }
  if (kind === "rv1") {
    cells.forEach(function (c, n) {
      if (
        c.owner === k &&
        revOK(n) &&
        c.nb.some(function (w) {
          return cells[w].owner && cells[w].owner !== k && revOK(w);
        })
      )
        o.push([n, c.name]);
    });
    return true;
  }
  if (kind === "rv2") {
    var a = +P.rv1;
    if (cells[a])
      cells[a].nb.forEach(function (w) {
        if (cells[w].owner && cells[w].owner !== k && revOK(w))
          o.push([w, cells[w].name + " (" + F[cells[w].owner].name + ")"]);
      });
    return true;
  }
  if (kind === "dun") {
    cells.forEach(function (c, n) {
      if (!c.dungeon) return;
      var gs = G.units.filter(function (u) {
        return u.at === n && u.owner === 9 && !u.dead;
      });
      if (
        gs.length &&
        gs.some(function (u) {
          return !gSeen(u, k);
        })
      )
        o.push([n, c.name]);
    });
    return true;
  }
  if (kind === "bpl") {
    var b = battleAt(+P.bbat);
    if (b)
      b.sides.forEach(function (q) {
        if (q !== k && foeSide(q, k, +P.bbat)) o.push([q, F[q].name]);
      });
    return true;
  }
  if (kind === "hl") {
    o.push(["max", "Highest value"]);
    o.push(["min", "Lowest value"]);
    return true;
  }
  if (kind === "auid") {
    G.units.forEach(function (u) {
      if (u.dead || u.cd || u.dice || neut(u) || hidU(u) || crMate(u, k) || !crSetOK(u, id)) return;
      var d = def(u.def);
      if (d && u.def !== "castle" && u.def !== "fort" && !(id === "undead-silence" && d.elite))
        o.push([u.id, F[u.owner].name + " " + d.name + " at " + cells[u.at].name]);
    });
    return true;
  }
  if (kind === "tat") {
    var tt = TRAPT[id];
    if (!tt) return true;
    cells.forEach(function (c, n) {
      if (trapOK(k, n, tt.t)) o.push([n, c.name]);
    });
    return true;
  }
  if (kind === "sat") {
    cells.forEach(function (c, n) {
      if (c.sea && !placeCheck(def("warship"), k, n).err) o.push([n, c.name]);
    });
    return true;
  }
  if (kind === "anyat") {
    cells.forEach(function (c, n) {
      if (!c.dungeon) o.push([n, c.name]);
    });
    return true;
  }
  return false;
}
function placeTrap(k, id, at) {
  var tt = TRAPT[id],
    f = ensureFx(),
    at2 = [at];
  G.traps = G.traps || [];
  var r = cells[at].reg;
  if (f.vg && f.vg[k] && r >= 0 && regs[r]) {
    f.vg[k] = false;
    regs[r].cells.forEach(function (n) {
      if (n !== at && ownC(cells[n], k) && trapOK(k, n, tt.t)) at2.push(n);
    });
  }
  at2.forEach(function (n) {
    G.traps.push({ id: G.nid++, t: tt.t, o: k, at: n, hid: !!tt.hid });
  });
  if (at2.length > 1)
    G.vgfx = { t: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), k: k, at: at2.slice(0, 12) };
  (tt.hid
    ? function (x) {
        plog(k, x);
      }
    : log)(
    F[k].name +
      " places " +
      (tt.hid ? "a hidden " : "a ") +
      tt.n +
      (at2.length > 1 ? " across the region (" + at2.length + " spaces)" : "") +
      ".",
  );
}
Object.keys(TRAPT).forEach(function (id) {
  FX[id] = function (k, p) {
    var tt = TRAPT[id],
      at = +p.tat;
    if (!trapOK(k, at, tt.t)) return "Traps go on a land space you control, or one next to it, with no enemy units.";
    placeTrap(k, id, at);
    return "";
  };
  FXSPEC[id] = ["tat"];
});
function randTrap() {
  var ids = Object.keys(TRAPT).filter(function (i) {
    return cardById(i);
  });
  return ids.length ? ids[Math.floor(Math.random() * ids.length)] : null;
}
function drawPred(k, pred) {
  var C = ensureCards();
  if (C.hand[k].length >= hmax(k)) return 0;
  var find = function () {
      for (var j = C.pile[k].length - 1; j >= 0; j--) {
        var c = cardById(C.pile[k][j]);
        if (c && pred(c)) return j;
      }
      return -1;
    },
    j = find();
  if (j < 0 && C.disc[k].length) {
    C.pile[k] = shuffleArr(C.pile[k].concat(C.disc[k]));
    C.disc[k] = [];
    j = find();
  }
  if (j < 0) return 0;
  C.hand[k].push(C.pile[k].splice(j, 1)[0]);
  return 1;
}
FX["nature-forage"] = function (k, p) {
  var a = drawPred(k, function (c) {
      return !!TRAPT[c.id];
    }),
    b = drawFor(k, 1);
  if (!a && !b) return "There was nothing to draw.";
  log(F[k].name + " forages: " + (a ? "a Trap card and " : "") + (b ? "a random Event card." : "no other Event card."));
  return "";
};
FXSPEC["nature-forage"] = [];
FX["nature-summon-storm"] = function (k, p) {
  var at = +p.anyat,
    c = cells[at],
    d = def("storm");
  if (!c || c.dungeon) return "Pick a space for the storm.";
  var u = addUnit("storm", k, at);
  u.exp = G.turn;
  u.left = d.move;
  log(F[k].name + " summons a Storm Elemental at " + c.name + " for 1 turn.");
  return "";
};
FXSPEC["nature-summon-storm"] = ["anyat"];
FX["sleet-abyssal-aid"] = function (k, p) {
  var at = +p.sat,
    d = def("warship"),
    r = placeCheck(d, k, at);
  if (!cells[at] || !cells[at].sea || r.err) return r.err || "Pick a sea space next to one of your castles.";
  var u = addUnit("warship", k, at);
  if (r.src) {
    G.placed[r.src.id] = (G.placed[r.src.id] || 0) + 1;
    if (r.board) u.on = r.src.id;
  }
  log(F[k].name + " gains a free Warship at " + cells[at].name + ".");
  return "";
};
FXSPEC["sleet-abyssal-aid"] = ["sat"];
FX["nature-root-bridge"] = function (k, p) {
  var g = needGrp(k, p.gat);
  if (!g) return "Pick a space with your units.";
  g = g.filter(function (u) {
    return !isSeaU(u) && !hasKw(def(u.def), "flying");
  });
  if (!g.length) return "That group has no land units.";
  g.forEach(function (u) {
    setSt(u, "Bridging", G.turn);
  });
  log(F[k].name + "’s land group at " + cells[+p.gat].name + " may cross one sea space this turn.");
  return "";
};
FXSPEC["nature-root-bridge"] = ["gat"];
FX["sleet-tsunami"] = function (k, p) {
  var seas = cells
      .map(function (c, n) {
        return c.sea &&
          (ownC(c, k) ||
            G.units.some(function (u) {
              return u.at === n && u.owner === k && !u.dead;
            }))
          ? n
          : -1;
      })
      .filter(function (n) {
        return n >= 0;
      }),
    done = {},
    hits = 0;
  seas.forEach(function (s) {
    cells[s].nb.forEach(function (w) {
      if (done[w] || cells[w].dungeon) return;
      var en = G.units.filter(function (u) {
        return u.at === w && !u.dead && !u.cd && u.owner !== k && !offT(u, k);
      });
      if (!en.length) return;
      done[w] = 1;
      trapHit({ o: k, t: "tsunami" }, w, en[0].owner, 1);
      hits++;
    });
  });
  if (!hits) return "No enemy spaces are next to your sea spaces.";
  log(F[k].name + " unleashes a Tsunami on " + hits + " space" + (hits === 1 ? "" : "s") + ".");
  return "";
};
FXSPEC["sleet-tsunami"] = [];
FX["nature-bountiful-harvest"] = function (k, p) {
  var n = 0;
  regs.forEach(function (g, r) {
    if (g.cells.length && holder(r) === k) n++;
  });
  G.gold[k] += 2 * n;
  log(F[k].name + " gains " + 2 * n + "g from a Bountiful harvest (" + n + " region" + (n === 1 ? "" : "s") + ").");
  return "";
};
FXSPEC["nature-bountiful-harvest"] = [];
FX["nature-locust-swarm"] = function (k, p) {
  var q = +p.pl;
  if (!otherSeat(k, q)) return "Pick another player.";
  var f = ensureFx();
  f.locust = { t: G.turn, q: q };
  if (PH[G.ph] === "Income") {
    var b = 0;
    regs.forEach(function (g, r) {
      if (g.cells.length && holder(r) === q) b += g.bonus;
    });
    G.gold[q] -= Math.min(G.gold[q], b);
  }
  log(F[k].name + " sends a Locust swarm: " + F[q].name + "’s region bonuses don’t count this turn.");
  return "";
};
FXSPEC["nature-locust-swarm"] = ["pl"];
FX["nature-whirlpool"] = function (k, p) {
  var n = 0;
  G.units.forEach(function (u) {
    if (!u.dead && u.owner === k && hasKw(def(u.def), "seaborne")) {
      setSt(u, "Granted: Storm surge", G.turn);
      n++;
    }
  });
  if (!n) return "You have no warships.";
  log(F[k].name + "’s " + n + " warship" + (n === 1 ? "" : "s") + " gain Storm surge for this turn.");
  return "";
};
FXSPEC["nature-whirlpool"] = [];
FX["nature-verdant-growth"] = function (k, p) {
  var f = ensureFx();
  f.vg = f.vg || seatArr(false);
  if (f.vg[k]) return "Verdant growth is already active.";
  f.vg[k] = true;
  log(F[k].name + "’s next trap will be copied onto every space it controls in that region.");
  return "";
};
FXSPEC["nature-verdant-growth"] = [];
