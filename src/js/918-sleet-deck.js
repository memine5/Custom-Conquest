/* ===== Sleet deck (ice, drowned cities and things beneath the waves) =====
   State (all in G.fx so it travels with saves and snapshots):
     G.fx.wsea  frozen sea entries (kind "ice", shared with the Root Bridge in 916): walkable by everyone
     G.fx.iwall [{id,a,b,hp,o}]     ice wall on the edge between two adjacent spaces
     G.fx.dome  [{id,c,cells,hp,o}] ice dome over a space and its neighbours
     G.fx.blz   [{r,o,u}]           Whispering Blizzard: entering or leaving region r costs 1 extra move through turn u
     G.fx.hunt  [{ids,o,t,done}]    Hunted groups (Nature): a dungeon guardian attacks them at the next Move phase */
var SLTC = "#5fb3b3";
BDECKS.push([
  "sleet",
  "Sleet",
  "Ice, drowned cities and the deep: freeze the sea, wall the land in ice and drag the careless under.",
  SLTC,
]);
BC.sleet = [
  [2, "Recruit", "Abyssal Aid", "Gain a free Warship."],
  [
    2,
    "Move",
    "Rime of R'lyeh",
    "Freeze a sea space next to one of your spaces for 5 turns. Land units can cross and stop on it. Land units still on it when it melts drown.",
  ],
  [
    2,
    "Recruit",
    "Ice Wall",
    "Pick two adjacent spaces. Place an ice wall with 5 HP between them. Enemy units without Flying cannot move past it without destroying it.",
  ],
  [1, "Combat", "Tsunami", "Deal 1 hit against every enemy space next to a sea space you control."],
  [
    2,
    "Recruit",
    "Tentacle Snare",
    "Place a hidden Trap card and pick an adjacent space. When triggered, units that step on the space are moved to the picked space this turn.",
  ],
  [1, "Move", "Frozen Gaze", "Pick a group. It cannot move this turn."],
  [1, "Move", "Whispering Blizzard", "Pick a region. Entering or leaving it costs 1 extra move this turn."],
  [
    1,
    "Recruit",
    "Snowglobe",
    "Pick a space. It and its adjacent spaces get an ice dome with 15 HP. Enemy units without Flying cannot move into it without destroying it, and it absorbs damaging effects.",
  ],
  [
    2,
    "Recruit",
    "Iceberg",
    "Place a hidden Trap card on a sea space. When triggered, enemy ships there cannot move this turn.",
  ],
  [
    1,
    "Combat",
    "Shatter",
    "Remove one of your ice walls or ice domes. Deal 2 hits to each enemy group in it and in each adjacent space.",
  ],
  [
    1,
    "Recruit",
    "Defrost",
    "Turn a frozen sea space back into a sea space after 1 turn. Land units still on it drown.",
  ],
  [1, "Income", "Gift of the Deep", "Gain 1g for each sea space you control."],
  [
    2,
    "Draw",
    "Trawl",
    "Draw 1 Event card. Create a free copy of Rime of R'lyeh or Ice Wall in your hand.",
  ],
  [1, "Combat", "Spreading Madness", "Deal 2 hits to the enemy units in one of your battles."],
];
/* add Sleet to the built-in library without rebuilding it (the wording pass of earlier decks stays applied) */
(function () {
  var bl = builtinLib(),
    sd = bl.decks.filter(function (d) {
      return d.id === "sleet";
    })[0],
    ci = BUILTIN_LIB.decks.findIndex(function (d) {
      return d.kind;
    });
  if (
    sd &&
    !BUILTIN_LIB.decks.some(function (d) {
      return d.id === "sleet";
    })
  ) {
    if (ci < 0) BUILTIN_LIB.decks.push(sd);
    else BUILTIN_LIB.decks.splice(ci, 0, sd);
    bl.cards.forEach(function (c) {
      if (c.deck === "sleet" || c.id === "nature-hunted" || c.id === "nature-strangling-vines") {
        if (
          !BUILTIN_LIB.cards.some(function (x) {
            return x.id === c.id;
          })
        )
          BUILTIN_LIB.cards.push(c);
      }
    });
    /* the Nature swap: Abyssal Aid and Tsunami moved to Sleet */
    BUILTIN_LIB.cards = BUILTIN_LIB.cards.filter(function (c) {
      return c.id !== "nature-gift-of-the-deep" && c.id !== "nature-tsunami";
    });
  }
})();
(function () {
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      if (LIB && LIB.decks && LIB.cards && !LIB.cleared && !LIB.fix24) {
        if (
          !LIB.decks.some(function (d) {
            return d.id === "sleet";
          })
        ) {
          var bd = BUILTIN_LIB.decks.filter(function (d) {
              return d.id === "sleet";
            })[0],
            ci = LIB.decks.findIndex(function (d) {
              return d.kind;
            });
          if (bd) {
            if (ci < 0) LIB.decks.push(Object.assign({}, bd));
            else LIB.decks.splice(ci, 0, Object.assign({}, bd));
          }
        }
        BUILTIN_LIB.cards.forEach(function (c) {
          if (
            (c.deck === "sleet" || c.id === "nature-hunted" || c.id === "nature-strangling-vines") &&
            !LIB.cards.some(function (x) {
              return x.id === c.id;
            })
          )
            LIB.cards.push(Object.assign({}, c));
        });
        LIB.cards = LIB.cards.filter(function (c) {
          return c.id !== "nature-gift-of-the-deep" && c.id !== "nature-tsunami";
        });
        LIB.fix24 = 1;
      }
    } catch (e) {}
  };
})();
Object.assign(FLAV, {
  "sleet-abyssal-aid": "Something below answers the call.",
  "sleet-rime-of-r-lyeh": "The water hardened. Under it, something turned over.",
  "sleet-ice-wall": "Cold as a drowned bell.",
  "sleet-tsunami": "The sea is patient. Then it isn't.",
  "sleet-tentacle-snare": "The ground gripped back.",
  "sleet-frozen-gaze": "Look away. You already didn't.",
  "sleet-whispering-blizzard": "The wind knows your name.",
  "sleet-snowglobe": "A whole world, shaken and sealed.",
  "sleet-iceberg": "Nine tenths of it is the problem.",
  "sleet-shatter": "Everything cold breaks the same way.",
  "sleet-defrost": "Mind the thaw.",
  "sleet-gift-of-the-deep": "The tide brings what the tide decides.",
  "sleet-trawl": "Haul the net. Do not look at what it holds.",
  "sleet-spreading-madness": "It crept from helm to helm.",
  "nature-hunted": "The woods have been counting your steps.",
  "nature-strangling-vines": "Slow, patient and green.",
});
SPACEK.push("sl_sea", "sl_w1", "sl_w2", "sl_dom", "sl_snare", "sl_ice", "sl_reg", "sl_brk", "sl_bat", "sl_ctl", "sl_frz");
TRAPT["sleet-tentacle-snare"] = { t: "snare", hid: 1, ic: "🐙", n: "Tentacle Snare" };
TRAPT["sleet-iceberg"] = { t: "iceberg", hid: 1, ic: "🧊", n: "Iceberg" };
TRAPT["nature-hunted"] = { t: "hunted", hid: 1, ic: "🐺", n: "Hunted" };

/* ---------- helpers ---------- */
function slOwnSea(k, n) {
  var c = cells[n];
  return (
    !!c &&
    c.sea &&
    (ownC(c, k) ||
      G.units.some(function (u) {
        return u.at === n && u.owner === k && !u.dead;
      }))
  );
}
function slNextMine(k, n) {
  var c = cells[n];
  return (
    !!c &&
    (ownC(c, k) ||
      c.nb.some(function (w) {
        return ownC(cells[w], k);
      }) ||
      G.units.some(function (u) {
        return !u.dead && u.owner === k && (u.at === n || c.nb.indexOf(u.at) >= 0);
      }))
  );
}
function slFoeOwners(k, n) {
  return spFoeOwners(k, n);
}
function slEndName(n) {
  var e = wsEntries().filter(function (x) {
    return G.turn > x.u && x.cells.indexOf(n) >= 0;
  })[0];
  return e && e.kind === "ice" ? "the ice melts" : "the bridge ends";
}
function slWalls() {
  return (G && G.fx && G.fx.iwall) || [];
}
function slDomes() {
  return (G && G.fx && G.fx.dome) || [];
}
function slRegionName(n) {
  return spRegName(spRegionOf(n));
}

/* ---------- Whispering Blizzard: extra move cost when entering or leaving the region ---------- */
function blzCost(c, w) {
  var b = G && G.fx && G.fx.blz;
  if (!b || !b.length) return 0;
  var add = 0;
  b.forEach(function (x) {
    if (G.turn > x.u) return;
    var inC = spRegionOf(c) === x.r,
      inW = spRegionOf(w) === x.r;
    if (inC !== inW) add++;
  });
  return add;
}

/* ---------- ice walls and domes: a group that tries to cross attacks them ---------- */
/* the wall or dome that blocks a step from -> to for this seat, or null */
function slBlocker(from, to, seat) {
  var hit = null;
  slWalls().forEach(function (w) {
    if (hit || !foe(w.o, seat) || w.o === 9) return;
    if ((w.a === from && w.b === to) || (w.a === to && w.b === from)) hit = { t: "wall", ref: w };
  });
  slDomes().forEach(function (d) {
    if (hit || !foe(d.o, seat) || d.o === 9) return;
    if (d.cells.indexOf(to) >= 0 && d.cells.indexOf(from) < 0) hit = { t: "dome", ref: d };
  });
  return hit;
}
function slRemove(b) {
  var f = G.fx;
  if (b.t === "wall") f.iwall = f.iwall.filter(function (x) { return x !== b.ref; });
  else f.dome = f.dome.filter(function (x) { return x !== b.ref; });
}
function slBlockName(b) {
  return b.t === "wall"
    ? "the ice wall between " + cells[b.ref.a].name + " and " + cells[b.ref.b].name
    : "the ice dome over " + cells[b.ref.c].name;
}
(function () {
  var dm = doMove;
  doMove = function (idm, n, seat, via) {
    try {
      if (G && G.fx && (slWalls().length || slDomes().length)) {
        var r = computeReach(idm, seat);
        if (r && r.dist[n] > 0) {
          var sl = G.units.filter(function (u) {
            return idm[u.id] && u.owner === seat && canStep(u) && !(u.on && idm[u.on]);
          });
          if (sl.length && sl.some(function (u) { return !kw(u, "flying"); })) {
            var from = sl[0].at,
              path = [],
              z = r.par[n],
              rv = via && via.length ? routeVia(idm, seat, via, n) : null;
            if (rv) path = rv.mid.slice().reverse();
            else
              while (z !== undefined && z !== from) {
                path.push(z);
                z = r.par[z];
              }
            path.reverse();
            var steps = path.concat([n]),
              prev = from,
              hitAt = -1,
              bl = null;
            for (var i = 0; i < steps.length; i++) {
              bl = slBlocker(prev, steps[i], seat);
              if (bl) {
                hitAt = i;
                break;
              }
              prev = steps[i];
            }
            if (hitAt >= 0) return slBreak(dm, this, idm, n, seat, sl, from, steps, hitAt, bl);
          }
        }
      }
    } catch (e) {}
    return dm.apply(this, arguments);
  };
})();
function slBreak(dm, self, idm, n, seat, sl, from, steps, hitAt, bl) {
  var cur = sl;
  if (hitAt > 0) {
    var e0 = dm.call(self, idm, steps[hitAt - 1], seat);
    if (e0) return e0;
    cur = sl.filter(function (u) {
      return !u.dead && u.at === steps[hitAt - 1];
    });
    if (!cur.length) return "";
  }
  var here = hitAt > 0 ? steps[hitAt - 1] : from,
    fb = { at: here, att: {}, round: 0, log: [], remote: {}, assist: {} };
  var rolls = rollSet(fb, cur),
    hits = rolls.filter(function (x) {
      return x.hit;
    }).length;
  bl.ref.hp -= hits;
  var nm = slBlockName(bl);
  log(
    F[seat].name + "’s units attack " + nm + ": " + hits + (hits === 1 ? " hit" : " hits") + (bl.ref.hp > 0 ? " (" + bl.ref.hp + " HP left)." : "."),
  );
  if (bl.ref.hp > 0) {
    cur.forEach(function (u) {
      u.left = 0;
      u.stuck = G.turn;
    });
    return "";
  }
  slRemove(bl);
  log("🧊 " + nm.charAt(0).toUpperCase() + nm.slice(1) + " is destroyed.");
  var ids = {};
  cur.forEach(function (u) {
    ids[u.id] = true;
  });
  var rest = computeReach(ids, seat);
  if (!rest || !(rest.dist[n] > 0)) return "";
  var e1 = doMove(ids, n, seat);
  return e1 ? "" : "";
}

/* ---------- dome absorbs damaging card effects (not battles) ---------- */
(function () {
  var ah = applyHits;
  applyHits = function (b, rolls, only) {
    try {
      if (G && G.fx && slDomes().length && b && b.at !== undefined && rolls && (G.battles || []).indexOf(b) < 0) {
        var absorbed = 0,
          domes = [];
        slDomes().forEach(function (d) {
          if (d.cells.indexOf(b.at) >= 0) domes.push(d);
        });
        domes.forEach(function (d) {
          rolls.forEach(function (x) {
            var so = x.u ? x.u.owner : x.o;
            if (!x.hit || d.hp <= 0 || !foe(d.o, so) || so === 9) return;
            x.hit = false;
            d.hp -= 1;
            absorbed++;
          });
        });
        if (absorbed) {
          log("🧊 The ice dome absorbs " + absorbed + (absorbed === 1 ? " hit" : " hits") + " at " + cells[b.at].name + ".");
          domes.forEach(function (d) {
            if (d.hp <= 0) {
              G.fx.dome = G.fx.dome.filter(function (x) {
                return x !== d;
              });
              log("🧊 The ice dome over " + cells[d.c].name + " shatters.");
            }
          });
        }
      }
    } catch (e) {}
    return ah.apply(this, arguments);
  };
})();

/* ---------- traps: Tentacle Snare, Iceberg, Hunted ---------- */
function slSnare(t, n, moved) {
  var dst = t.dst;
  if (dst === undefined || !cells[dst]) return;
  (moved || []).forEach(function (u) {
    if (u.dead) return;
    u.at = dst;
    u.left = 0;
    u.stuck = G.turn;
    carriedBy(u.id).forEach(function (c) {
      c.at = dst;
    });
  });
  log("🐙 Tentacles drag the units from " + cells[n].name + " to " + cells[dst].name + ".");
}
function slIceberg(t, n, moved) {
  var hit = 0;
  G.units.forEach(function (u) {
    if (u.dead || u.at !== n || !isSeaU(u) || !foe(t.o, u.owner) || u.owner === 9) return;
    u.left = 0;
    u.stuck = G.turn;
    hit++;
  });
  log("🧊 An iceberg holds " + hit + (hit === 1 ? " ship" : " ships") + " at " + cells[n].name + " this turn.");
}
function slHunted(t, n, moved) {
  var ids = (moved || [])
    .filter(function (u) {
      return !u.dead;
    })
    .map(function (u) {
      return u.id;
    });
  if (!ids.length) return;
  var f = ensureFx();
  f.hunt = f.hunt || [];
  f.hunt.push({ ids: ids, o: t.o, t: G.turn, done: 0 });
  log("🐺 " + ids.length + " units are Hunted. A dungeon guardian attacks them at the start of the next Move phase.");
}
function slHuntRun() {
  var f = G && G.fx;
  if (!f || !f.hunt) return;
  f.hunt.forEach(function (h) {
    if (h.done || h.t >= G.turn) return;
    h.done = 1;
    var by = {};
    h.ids.forEach(function (id) {
      var u = G.units.filter(function (x) {
        return x.id === id && !x.dead;
      })[0];
      if (u && !cells[u.at].dungeon) {
        by[u.at] = by[u.at] || {};
        by[u.at][u.owner] = 1;
      }
    });
    Object.keys(by).forEach(function (sp) {
      sp = +sp;
      Object.keys(by[sp]).forEach(function (ow) {
        ow = +ow;
        var src = { id: -1, def: "guardian", owner: 9, at: sp, hp: 1, left: 0 };
        log("🐺 A dungeon guardian hunts " + F[ow].name + "’s units at " + cells[sp].name + ".");
        rndDice().forEach(function (faces) {
          attackSpace(src, sp, faces, 1, "Guardian hunts at " + cells[sp].name, ow);
        });
      });
    });
  });
  f.hunt = f.hunt.filter(function (h) {
    return !h.done || h.t >= G.turn - 1;
  });
}
(function () {
  var n0 = nextPhase;
  nextPhase = function () {
    var r = n0.apply(this, arguments);
    try {
      if (G && PH[G.ph] === "Move") slHuntRun();
    } catch (e) {}
    return r;
  };
})();

/* ---------- pick options and reasons ---------- */
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    if (kind === "sl_sea") {
      cells.forEach(function (c, n) {
        if (c.sea && !c.dungeon && c.nb.some(function (w) { return ownC(cells[w], k); }))
          o.push([n, c.name]);
        else if (c.sea && ownC(c, k)) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sl_w1") {
      cells.forEach(function (c, n) {
        if (!c.dungeon) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sl_w2") {
      var a = +P.sl_w1;
      if (cells[a])
        cells[a].nb.forEach(function (n) {
          if (!cells[n].dungeon) o.push([n, cells[n].name]);
        });
      return true;
    }
    if (kind === "sl_dom") {
      cells.forEach(function (c, n) {
        if (!c.dungeon) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sl_snare") {
      var t = +P.tat;
      if (cells[t])
        cells[t].nb.forEach(function (n) {
          if (!cells[n].sea && !cells[n].dungeon) o.push([n, cells[n].name]);
        });
      return true;
    }
    if (kind === "sl_ice") {
      cells.forEach(function (c, n) {
        if (slIceOK(k, n)) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sl_reg") {
      regs.forEach(function (rg, r) {
        if (rg.cells.length) o.push([rg.cells[0], spRegName(r)]);
      });
      return true;
    }
    if (kind === "sl_brk") {
      var seen = {};
      slDomes().forEach(function (d) {
        if (d.o === k && !seen[d.c]) {
          seen[d.c] = 1;
          o.push([d.c, cells[d.c].name + " (ice dome)"]);
        }
      });
      slWalls().forEach(function (w) {
        if (w.o !== k) return;
        [w.a, w.b].forEach(function (n) {
          if (!seen[n]) {
            seen[n] = 1;
            o.push([n, cells[n].name + " (ice wall)"]);
          }
        });
      });
      return true;
    }
    if (kind === "sl_bat") {
      var s2 = {};
      G.units.forEach(function (u) {
        if (u.dead || u.cd || u.owner !== k || s2[u.at] || !battleAt(u.at)) return;
        s2[u.at] = 1;
        o.push([u.at, cells[u.at].name]);
      });
      return true;
    }
    if (kind === "sl_ctl") {
      cells.forEach(function (c, n) {
        if (!c.dungeon && ownC(c, k)) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sl_frz") {
      var s3 = {};
      wsEntries().forEach(function (e) {
        if (e.kind !== "ice" || G.turn > e.u) return;
        e.cells.forEach(function (n) {
          if (!s3[n]) {
            s3[n] = 1;
            o.push([n, cells[n].name]);
          }
        });
      });
      return true;
    }
    if (kind === "sl_trawl") {
      o.push(["rime", "Rime of R'lyeh"]);
      o.push(["wall", "Ice Wall"]);
      return true;
    }
    return o2(k, kind, id, P, o);
  };
  var w0 = fxWhyNot;
  fxWhyNot = function (kind, id, n) {
    var m = {
      sl_sea: "Choice: a sea space next to one of your spaces.",
      sl_w1: "A dungeon can’t be chosen for this card.",
      sl_w2: "Choice: a space next to the first space.",
      sl_dom: "A dungeon can’t be chosen for this card.",
      sl_snare: "Choice: a land space next to the trap.",
      sl_ice: "Choice: a sea space next to your spaces with no enemy units.",
      sl_reg: "Choice: a region.",
      sl_brk: "Choice: a space with one of your ice walls or domes.",
      sl_bat: "Choice: the space of one of your battles.",
      sl_ctl: "Choice: a space you control.",
      sl_frz: "Choice: a frozen sea space.",
    };
    return m[kind] || w0(kind, id, n);
  };
})();
function slIceOK(k, n) {
  var c = cells[n];
  return (
    !!c &&
    c.sea &&
    !c.dungeon &&
    slNextMine(k, n) &&
    !G.units.some(function (u) {
      return u.at === n && !u.dead && u.owner !== k;
    })
  );
}

/* ---------- card effects ---------- */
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
FX["sleet-rime-of-r-lyeh"] = function (k, p) {
  var n = +p.sl_sea;
  if (!cells[n] || !cells[n].sea || cells[n].dungeon) return "Pick a sea space.";
  if (!cells[n].nb.some(function (w) { return ownC(cells[w], k); }) && !ownC(cells[n], k))
    return "Pick a sea space next to one of your spaces.";
  var f = ensureFx();
  f.wsea = (f.wsea || []).filter(function (e) {
    return G.turn <= e.u;
  });
  f.wsea.push({ cells: [n], o: k, u: G.turn + 4, kind: "ice", a: n, b: n });
  log("❄️ " + F[k].name + " freezes " + cells[n].name + " for 5 turns. Land units can cross it; those still on it when it melts will drown.");
  return "";
};
FXSPEC["sleet-rime-of-r-lyeh"] = ["sl_sea"];
FX["sleet-ice-wall"] = function (k, p) {
  var a = +p.sl_w1,
    b = +p.sl_w2;
  if (!cells[a] || !cells[b] || cells[a].dungeon || cells[b].dungeon || cells[a].nb.indexOf(b) < 0)
    return "Pick two adjacent spaces.";
  var f = ensureFx();
  f.iwall = f.iwall || [];
  f.iwall.push({ id: G.nid++, a: a, b: b, hp: 5, o: k });
  log("🧊 " + F[k].name + " raises an ice wall (5 HP) between " + cells[a].name + " and " + cells[b].name + ".");
  return "";
};
FXSPEC["sleet-ice-wall"] = ["sl_w1", "sl_w2"];
FX["sleet-tsunami"] = function (k, p) {
  var seas = cells
      .map(function (c, n) {
        return slOwnSea(k, n) ? n : -1;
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
        return u.at === w && !u.dead && !u.cd && u.owner !== k && u.owner !== 9;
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
function slTrap(id) {
  FX[id] = function (k, p) {
    var tt = TRAPT[id],
      at = +p.tat;
    if (!trapOK(k, at, tt.t)) return "Traps go on a land space you control, or one next to it, with no enemy units.";
    var dst = +p.sl_snare;
    if (!cells[dst] || cells[dst].sea || cells[dst].dungeon || cells[at].nb.indexOf(dst) < 0)
      return "Pick a land space next to the trap.";
    placeTrap(k, id, at);
    var tr = (G.traps || []).filter(function (t) {
      return t.at === at && t.t === tt.t;
    });
    if (tr.length) tr[tr.length - 1].dst = dst;
    return "";
  };
  FXSPEC[id] = ["tat", "sl_snare"];
}
slTrap("sleet-tentacle-snare");
FX["sleet-iceberg"] = function (k, p) {
  var n = +p.sl_ice;
  if (!slIceOK(k, n)) return "Pick a sea space next to your spaces with no enemy units.";
  placeTrap(k, "sleet-iceberg", n);
  return "";
};
FXSPEC["sleet-iceberg"] = ["sl_ice"];
FX["nature-hunted"] = function (k, p) {
  var n = +p.tat;
  if (!trapOK(k, n, "hunted")) return "Traps go on a land space you control, or one next to it, with no enemy units.";
  placeTrap(k, "nature-hunted", n);
  return "";
};
FXSPEC["nature-hunted"] = ["tat"];
FX["sleet-frozen-gaze"] = function (k, p) {
  var g = needGrp(k, p.gat);
  if (!g) return "Pick a space with your units.";
  g.forEach(function (u) {
    u.left = 0;
    u.stuck = G.turn;
  });
  log("🧊 " + F[k].name + "’s group at " + cells[+p.gat].name + " is frozen in place this turn.");
  return "";
};
FXSPEC["sleet-frozen-gaze"] = ["gat"];
FX["sleet-whispering-blizzard"] = function (k, p) {
  var r = spRegionOf(+p.sl_reg);
  if (r < 0) return "Pick a region.";
  var f = ensureFx();
  f.blz = (f.blz || []).filter(function (x) {
    return G.turn <= x.u;
  });
  f.blz.push({ r: r, o: k, u: G.turn });
  log("❄️ " + F[k].name + " whips up a blizzard over the " + spRegName(r) + ": entering or leaving it costs 1 extra move this turn.");
  return "";
};
FXSPEC["sleet-whispering-blizzard"] = ["sl_reg"];
FX["sleet-snowglobe"] = function (k, p) {
  var n = +p.sl_dom;
  if (!cells[n] || cells[n].dungeon) return "Pick a space.";
  var cs = [n].concat(
    cells[n].nb.filter(function (w) {
      return !cells[w].dungeon;
    }),
  );
  var f = ensureFx();
  f.dome = f.dome || [];
  f.dome.push({ id: G.nid++, c: n, cells: cs, hp: 15, o: k });
  log("🧊 " + F[k].name + " closes an ice dome (15 HP) over " + cells[n].name + " and " + (cs.length - 1) + " adjacent spaces.");
  return "";
};
FXSPEC["sleet-snowglobe"] = ["sl_dom"];
FX["sleet-shatter"] = function (k, p) {
  var n = +p.sl_brk,
    f = ensureFx(),
    cs = null,
    what = "";
  var d = slDomes().filter(function (x) {
    return x.o === k && x.c === n;
  })[0];
  if (d) {
    f.dome = f.dome.filter(function (x) {
      return x !== d;
    });
    cs = d.cells.slice();
    what = "the ice dome over " + cells[d.c].name;
  } else {
    var w = slWalls().filter(function (x) {
      return x.o === k && (x.a === n || x.b === n);
    })[0];
    if (!w) return "Pick a space with one of your ice walls or domes.";
    f.iwall = f.iwall.filter(function (x) {
      return x !== w;
    });
    cs = [w.a, w.b];
    what = "the ice wall between " + cells[w.a].name + " and " + cells[w.b].name;
  }
  log("🧊 " + F[k].name + " shatters " + what + ".");
  var all = {};
  cs.forEach(function (c) {
    all[c] = 1;
    cells[c].nb.forEach(function (w2) {
      all[w2] = 1;
    });
  });
  Object.keys(all).forEach(function (c) {
    c = +c;
    if (cells[c].dungeon) return;
    slFoeOwners(k, c).forEach(function (o) {
      spHit(k, c, o, 2);
    });
  });
  return "";
};
FXSPEC["sleet-shatter"] = ["sl_brk"];
FX["sleet-defrost"] = function (k, p) {
  var n = +p.sl_frz,
    e = wsEntries().filter(function (x) {
      return x.kind === "ice" && G.turn <= x.u && x.cells.indexOf(n) >= 0;
    })[0];
  if (!e) return "Pick a frozen sea space.";
  e.u = Math.min(e.u, G.turn + 1);
  log("💧 " + F[k].name + " defrosts " + cells[n].name + ". It melts after the next turn.");
  return "";
};
FXSPEC["sleet-defrost"] = ["sl_frz"];
FX["sleet-gift-of-the-deep"] = function (k) {
  var n = 0;
  cells.forEach(function (c, i) {
    if (slOwnSea(k, i)) n++;
  });
  G.gold[k] += n;
  log(F[k].name + " gains " + n + "g from " + n + " sea space" + (n === 1 ? "" : "s") + ".");
  return "";
};
FXSPEC["sleet-gift-of-the-deep"] = [];
FX["sleet-trawl"] = function (k, p) {
  var id = p.sl_trawl === "wall" ? "sleet-ice-wall" : p.sl_trawl === "rime" ? "sleet-rime-of-r-lyeh" : "";
  if (!id) return "Pick which card to copy.";
  var d = drawNoLimit(k, 1),
    C = G.cards;
  C.bz = C.bz || [{}, {}, {}, {}, {}];
  C.bz[k] = C.bz[k] || {};
  C.bz[k][id] = (C.bz[k][id] || 0) + 1;
  C.hand[k].push(id);
  var c = cardById(id);
  log(F[k].name + " trawls up " + (d ? "a card" : "nothing new") + " and a free copy of " + (c ? c.name : "a card") + ". It is destroyed when played.");
  return "";
};
FXSPEC["sleet-trawl"] = ["sl_trawl"];
FX["sleet-spreading-madness"] = function (k, p) {
  var n = +p.sl_bat;
  if (!battleAt(n)) return "Pick the space of one of your battles.";
  slFoeOwners(k, n).forEach(function (o) {
    spHit(k, n, o, 2);
  });
  return "";
};
FXSPEC["sleet-spreading-madness"] = ["sl_bat"];
FX["nature-strangling-vines"] = function (k, p) {
  var n = +p.sl_ctl;
  if (!cells[n] || !ownC(cells[n], k)) return "Pick a space you control.";
  var any = 0;
  slFoeOwners(k, n).forEach(function (o) {
    any = 1;
    spHit(k, n, o, 1);
  });
  if (!any) log(F[k].name + "’s vines find no enemy units at " + cells[n].name + ".");
  return "";
};
FXSPEC["nature-strangling-vines"] = ["sl_ctl"];

/* ---------- map marks ---------- */
function slIceDraw(e) {
  var last = e.u === G.turn,
    left = e.u - G.turn + 1;
  e.cells.forEach(function (n) {
    if (fogged(n)) return;
    var c = cells[n],
      g = el("g", { class: "sleet-ice" }, tokG);
    el("circle", { cx: c.p[0], cy: c.p[1], r: 26, fill: last ? "#d94b3a" : "#bfe9f2", opacity: 0.45, stroke: "#e8fbff", "stroke-width": 2 }, g);
    var t = el("text", { x: c.p[0], y: c.p[1] + 6, "text-anchor": "middle", style: "font-size:17px" }, g);
    t.textContent = last ? "⚠️" : "❄️";
    var tt = el("title", {}, g);
    tt.textContent =
      "Frozen sea (" + F[e.o].name + "): " + left + (left === 1 ? " turn" : " turns") + " left" +
      (last ? ". It melts after this turn: land units still on it will drown." : ".");
  });
}
(function () {
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    d0.apply(this, arguments);
    try {
      if (!tokG || !G || !G.fx) return;
      slWalls().forEach(function (w) {
        if (fogged(w.a) && fogged(w.b)) return;
        var a = cells[w.a].p,
          b = cells[w.b].p,
          mx = (a[0] + b[0]) / 2,
          my = (a[1] + b[1]) / 2,
          dx = b[1] - a[1],
          dy = a[0] - b[0],
          L = Math.hypot(dx, dy) || 1,
          g = el("g", { class: "sleet-wall" }, tokG);
        el(
          "line",
          {
            x1: mx - (dx / L) * 22, y1: my - (dy / L) * 22, x2: mx + (dx / L) * 22, y2: my + (dy / L) * 22,
            stroke: "#bfe9f2", "stroke-width": 7, "stroke-linecap": "round", opacity: 0.95,
          },
          g,
        );
        var t = el("text", { x: mx, y: my + 4, "text-anchor": "middle", style: "font-size:10px;font-weight:800;fill:#0d3a4a;paint-order:stroke;stroke:#e8fbff;stroke-width:3px" }, g);
        t.textContent = w.hp;
        var tt = el("title", {}, g);
        tt.textContent = "Ice wall (" + F[w.o].name + ", " + w.hp + " HP): non-flying enemy units attack it to cross.";
      });
      slDomes().forEach(function (d) {
        if (fogged(d.c)) return;
        var c = cells[d.c].p,
          g = el("g", { class: "sleet-dome" }, tokG);
        el("circle", { cx: c[0], cy: c[1], r: 40, fill: "#bfe9f2", opacity: 0.18, stroke: "#e8fbff", "stroke-width": 2.5, "stroke-dasharray": "5 4" }, g);
        var t = el("text", { x: c[0], y: c[1] - 24, "text-anchor": "middle", style: "font-size:11px;font-weight:800;fill:#0d3a4a;paint-order:stroke;stroke:#e8fbff;stroke-width:3px" }, g);
        t.textContent = "🧊 " + d.hp;
        var tt = el("title", {}, g);
        tt.textContent = "Ice dome (" + F[d.o].name + ", " + d.hp + " HP): covers " + d.cells.length + " spaces. Non-flying enemy units attack it to enter, and it absorbs damaging card effects.";
      });
    } catch (x) {}
  };
})();
window.RealmSleet = {
  FX: FX,
  slBlocker: slBlocker,
  slHuntRun: slHuntRun,
  blzCost: blzCost,
};
