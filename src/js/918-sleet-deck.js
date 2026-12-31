/* ===== Sleet deck (ice, drowned cities and things beneath the waves) =====
   State (all in G.fx so it travels with saves and snapshots):
     G.fx.wsea  frozen sea entries (kind "ice", shared with the Root Bridge in 916): walkable by everyone
     G.fx.iwall [{id,a,ns,hp,o}]     Wall (built from Stone's Build bar) along the outer borders of a space
     G.fx.dome  [{id,c,cells,hp,o}] Shield over a space and its neighbours (absorbs damaging effects, never blocks movement)
     G.fx.blz   [{r,o,u}]           Whispering Blizzard: entering or leaving region r costs 1 extra move through turn u
     G.fx.hunt  [{ids,o,t,done}]    Hunted groups (Nature): a dungeon guardian attacks them at the next Move phase */
var SLTC = "#5fb3b3";
BDECKS.push([
  "sleet",
  "Salt",
  "Salt water, drowned cities and the deep: drag the careless under.",
  SLTC,
]);
BC.sleet = [
  [1, "Recruit", "Abyssal Aid", "Gain a free Warship."],
  [1, "Move", "Deep Ones Landing", "Spawn a Foot Soldier on every land space next to a sea space you control."],
  [1, "Combat", "Tsunami", "Deal 1 hit against every enemy space next to a sea space you control."],
  [
    2,
    "Recruit",
    "Tentacle Snare",
    "Place a hidden Trap card and pick an adjacent space. When triggered, units that step on the space are moved to the picked space this turn.",
  ],
  [1, "Move", "Gaze of the Deep", "Pick an enemy group. It is Frozen."],
  [1, "Move", "Whispering Tide", "Pick a region. Entering or leaving it costs 1 extra move this turn."],
  [
    2,
    "Recruit",
    "Sunken Spire",
    "Place a hidden Trap card on a sea space. When triggered, enemy units there are Frozen.",
  ],
  [1, "Income", "Gift of the Deep", "Gain 1g for each sea space you control (max 10g)."],
  [2, "Draw", "Trawl", "Draw 2 Event cards or 1 Treasure card."],
  [2, "Combat", "Spreading Madness", "Pick one of your battles. Enemy units in it roll one die tier lower for the rest of the battle (d10 becomes d8, minimum d6)."],
  [1, "Move", "Siren Song", "Pick an enemy group and a sea space you control. The group uses all its moves to get to that space."],
  [1, "Move", "Delirium", "Pick an enemy group in a space without a castle. It becomes neutral for 2 turns. It cannot move and anyone can attack it."],
  [1, "Conquest", "Drowned Dominion", "Capture every empty sea space next to your allied land spaces."],
  [2, "Recruit", "Sea Monster", "Place a hidden Trap card on an empty land space next to a sea space you control. When triggered, a Monster leaps from the sea and attacks the group that triggered it."],
  [1, "Any", "Abyssal Ascension", "Lasting. Your units can move across sea spaces but cannot stop on them. At the start of each Draw phase, summon an Abyssal Herald at your capital, or add a Worshipper to it if it is there. Playing it summons an Abyssal Herald with 1 Worshipper and you pick its first keyword. It grows with its Worshippers, up to 15. You can have one."],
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
  "sleet-deep-ones-landing": "They climb out of the surf as if they had always lived on land.",
  "sleet-rime-of-r-lyeh": "The water hardened. Under it, something turned over.",
  "sleet-ice-wall": "Cold as a drowned bell.",
  "sleet-tsunami": "The sea is patient. Then it isn't.",
  "sleet-tentacle-snare": "The ground gripped back.",
  "sleet-frozen-gaze": "A thousand eyes. You were counted by every one.",
  "sleet-whispering-blizzard": "The tide knows your name, and says it slowly.",
  "sleet-snowglobe": "A whole world, shaken and sealed.",
  "sleet-iceberg": "It was never a rock. It was looking up at you.",
  "sleet-shatter": "Everything cold breaks the same way.",
  "sleet-defrost": "Mind the thaw.",
  "sleet-gift-of-the-deep": "The tide brings what the tide decides.",
  "sleet-trawl": "Haul the net. Do not look at what it holds.",
  "sleet-spreading-madness": "It crept from helm to helm.",
  "sleet-siren-song": "You will follow it. You always do.",
  "sleet-delirium": "Nobody gave the order. Nobody remembers who did.",
  "sleet-drowned-dominion": "Every shore is a doorway.",
  "sleet-abyssal-ascension": "One more voice in the chorus, and the sea answers.",
  "sleet-sea-monster": "The waves were not the only thing rising.",
  "nature-hunted": "The woods have been counting your steps.",
  "nature-strangling-vines": "Slow, patient and green.",
});
SPACEK.push("sl_sgs", "sl_mon", "sl_sea", "sl_w1", "sl_w2", "sl_wt", "sl_dom", "sl_snare", "sl_ice", "sl_reg", "sl_brk", "sl_bat", "sl_ctl", "sl_frz", "sl_fgz", "sl_dlr");
TRAPT["sleet-tentacle-snare"] = { t: "snare", hid: 1, ic: "🐙", n: "Tentacle Snare" };
TRAPT["sleet-sea-monster"] = { t: "seamon", hid: 1, ic: "🦑", n: "Sea Monster" };
TRAPT["sleet-iceberg"] = { t: "iceberg", hid: 1, ic: "👁️", n: "Sunken Spire" };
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
function slNextToIce(n) {
  return wsEntries().some(function (e) {
    return e.kind === "ice" && G.turn <= e.u && e.cells.some(function (c) { return c === n || cells[c].nb.indexOf(n) >= 0; });
  });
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
function slBlocker(from, to, seat, noWalls) {
  var hit = null;
  /* Walls let Flying units pass; a Shield never blocks movement */
  slWalls().forEach(function (w) {
    if (noWalls || hit || !foe(w.o, seat) || (w.o === 9 && w.bw === undefined)) return;
    var ns = w.ns || [];
    if ((w.a === to && ns.indexOf(from) >= 0) || (w.a === from && ns.indexOf(to) >= 0))
      hit = { t: "wall", ref: w, cross: [from, to] };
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
    ? "the Wall along the borders of " + cells[b.ref.a].name
    : "the Shield over " + cells[b.ref.c].name;
}
/* a space you or an ally control (land or sea, no dungeon) */
function slAllyC(k, n) {
  var c = cells[n];
  return !!c && !c.dungeon && (ownC(c, k) || (!!c.owner && allied(k, c.owner)) || (!!c.own2 && allied(k, c.own2)) || seaAlly(k, n));
}
/* a space that you or an ally really control: open sea next to your land does not count */
function slCtl(k, n) {
  var c = cells[n];
  return !!c && !c.dungeon && (ownC(c, k) || (!!c.owner && allied(k, c.owner)) || (!!c.own2 && allied(k, c.own2)));
}
/* how many steps every space is away from the nearest of the start spaces */
function slSteps(from) {
  var d = {},
    q = from.slice();
  q.forEach(function (n) {
    d[n] = 0;
  });
  for (var i = 0; i < q.length; i++)
    cells[q[i]].nb.forEach(function (w) {
      if (d[w] !== undefined || cells[w].dungeon) return;
      d[w] = d[q[i]] + 1;
      q.push(w);
    });
  return d;
}
/* the neighbours that a Wall on space n is built against (request JF). On the edge of your land: every border with a space that you and
   your allies do not control. Deep inside: up to 3 borders that face away from the nearest castle, the ones closest to land that is not
   yours first, and never all the way around. */
function slWallNs(k, n) {
  var nb = cells[n].nb.filter(function (w) {
      return !cells[w].dungeon;
    }),
    out = nb.filter(function (w) {
      return !slAllyC(k, w);
    });
  if (out.length || nb.length < 2) return out;
  var cas = [],
    oth = [];
  G.units.forEach(function (u) {
    if (!u.dead && isCastle(u) && (u.owner === k || (isSeat(u.owner) && allied(k, u.owner))) && cas.indexOf(u.at) < 0) cas.push(u.at);
  });
  cells.forEach(function (c, i) {
    if (!c.dungeon && !slAllyC(k, i)) oth.push(i);
  });
  var dc = slSteps(cas),
    dn = slSteps(oth),
    far = function (d, w) {
      return d[w] === undefined ? 999 : d[w];
    },
    rank = function (w) {
      var s = far(dc, w) - far(dc, n);
      return s > 0 ? 0 : s === 0 ? 1 : 2;
    },
    best = nb.slice().sort(function (a, b) {
      return rank(a) - rank(b) || far(dn, a) - far(dn, b) || far(dc, b) - far(dc, a) || a - b;
    }),
    away = best.filter(function (w) {
      return rank(w) === rank(best[0]);
    });
  return away.slice(0, Math.min(3, cells[n].nb.length - 1));
}
function slWallOK(k, n) {
  return (
    slCtl(k, n) &&
    (cells[n].nb.filter(function (w) {
      return !cells[w].dungeon;
    }).length > 1 ||
      slWallNs(k, n).length > 0)
  );
}
/* the borders of the Wall that stands on n (its edges stay as they were when it was built) */
function slWallAt(k, n) {
  var w = slWalls().filter(function (x) {
    return x.o === k && x.a === n;
  })[0];
  return w ? w.ns : slWallNs(k, n);
}
/* the shared border of two spaces as a list of segments [[x1,y1],[x2,y2]]: a space is made of one or more Voronoi sites,
   so the segments come from the spaces' own outlines (falls back to a short line across the middle) */
function slSegs(n) {
  var out = {};
  String(cells[n].d || "")
    .split("M")
    .forEach(function (part) {
      var pts = part
        .replace("Z", "")
        .split("L")
        .map(function (t) {
          return t
            .trim()
            .split(" ")
            .map(Number);
        })
        .filter(function (q) {
          return q.length === 2 && !isNaN(q[0]) && !isNaN(q[1]);
        });
      for (var i = 0; i < pts.length; i++) {
        var A = pts[i],
          B = pts[(i + 1) % pts.length],
          ka = A[0].toFixed(1) + "," + A[1].toFixed(1),
          kb = B[0].toFixed(1) + "," + B[1].toFixed(1);
        out[ka < kb ? ka + "|" + kb : kb + "|" + ka] = [A, B];
      }
    });
  return out;
}
function slEdge(a, b) {
  var sa = slSegs(a),
    sb = slSegs(b),
    out = [];
  Object.keys(sa).forEach(function (k) {
    if (sb[k]) out.push(sa[k]);
  });
  if (out.length) return out;
  var A = cells[a].p,
    B = cells[b].p,
    mx = (A[0] + B[0]) / 2,
    my = (A[1] + B[1]) / 2,
    dx = B[1] - A[1],
    dy = A[0] - B[0],
    l = Math.hypot(dx, dy) || 1;
  return [
    [
      [mx - (dx / l) * 14, my - (dy / l) * 14],
      [mx + (dx / l) * 14, my + (dy / l) * 14],
    ],
  ];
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
          var slGround = sl.some(function (u) {
            return !kw(u, "flying");
          });
          if (sl.length && (slGround || slDomes().length)) {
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
              bl = slBlocker(prev, steps[i], seat, !slGround);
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
  slHitPush(bl, hits, bl.ref.hp <= 0);
  var nm = slBlockName(bl);
  log(
    F[seat].name + "’s units attack " + nm + ": " + hits + (hits === 1 ? " hit" : " hits") + (bl.ref.hp > 0 ? " (" + bl.ref.hp + " HP left)." : "."),
  );
  if (bl.ref.hp > 0) {
    cur.forEach(function (u) {
      u.left = 0;
      setSt(u, "Frozen", G.turn);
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

/* ---------- the Shield absorbs every non-combat hit from enemies and neutrals in the spaces it covers ---------- */
(function () {
  var dh = dealHit0;
  dealHit0 = function (x, t, res, amt) {
    try {
      if (G && G.fx && t && !t.dice && CTX && (G.battles || []).indexOf(CTX) < 0 && slDomes().length) {
        var so = x && x.u ? x.u.owner : x ? x.o : 0,
          d = slDomes().filter(function (z) {
            return z.hp > 0 && z.cells.indexOf(t.at) >= 0 && (foe(z.o, so) || noSeat(so));
          })[0];
        if (d && so !== undefined) {
          d.hp -= 1;
          log("🛡️ The Shield absorbs a hit at " + cells[t.at].name + ".");
          if (d.hp <= 0) {
            G.fx.dome = G.fx.dome.filter(function (z) {
              return z !== d;
            });
            log("🛡️ The Shield over " + cells[d.c].name + " is destroyed.");
          }
          return 0;
        }
      }
    } catch (e) {}
    return dh.apply(this, arguments);
  };
})();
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
            if (!x.hit || d.hp <= 0 || !(foe(d.o, so) || noSeat(so))) return;
            x.hit = false;
            d.hp -= 1;
            absorbed++;
          });
        });
        if (absorbed) {
          log("🛡️ The Shield absorbs " + absorbed + (absorbed === 1 ? " hit" : " hits") + " at " + cells[b.at].name + ".");
          domes.forEach(function (d) {
            if (d.hp <= 0) {
              G.fx.dome = G.fx.dome.filter(function (x) {
                return x !== d;
              });
              log("🛡️ The Shield over " + cells[d.c].name + " is destroyed.");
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
    setSt(u, "Frozen", G.turn);
    carriedBy(u.id).forEach(function (c) {
      c.at = dst;
    });
  });
  log("🐙 Tentacles drag the units from " + cells[n].name + " to " + cells[dst].name + ".");
}
function slIceberg(t, n, moved) {
  var hit = 0;
  (moved || []).forEach(function (u) {
    if (u.dead || !foe(t.o, u.owner) || neut(u)) return;
    u.left = 0;
    setSt(u, "Frozen", G.turn);
    hit++;
  });
  log("👁️ A sunken spire rises and holds " + hit + (hit === 1 ? " unit" : " units") + " at " + cells[n].name + " in place this turn. They are Frozen.");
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
      if (u && !cells[u.at].dungeon && !lichClean(u)) {
        by[u.at] = by[u.at] || {};
        by[u.at][u.owner] = 1;
      }
    });
    /* a real guardian appears on each Hunted space and is part of that space's battle in the Combat phase (arena, round menu) */
    Object.keys(by).forEach(function (sp) {
      sp = +sp;
      Object.keys(by[sp]).forEach(function (ow) {
        ow = +ow;
        var dc = rndDice();
        G.units.push({ id: G.nid++, def: "guardian", owner: 9, at: sp, hp: dc.length, left: 0, dice: dc, full: dc.slice(), moved: true, hunt: G.turn });
        /* against minions the guardian fights for the player who set the Trap */
        if (ow === CRS) Object.assign(G.units[G.units.length - 1], { owner: h.o, ag: 1 });
        log("🐺 A dungeon guardian hunts " + F[ow].name + "’s units at " + cells[sp].name + ". They fight in the Combat phase.");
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
      /* hunting guardians leave when the Combat phase is over */
      if (G && PH[G.ph] !== "Combat" && PH[G.ph] !== "Move" && G.units.some(function (u) { return u.hunt; }))
        G.units = G.units.filter(function (u) {
          return !u.hunt;
        });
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
        else if (c.sea && !c.dungeon && slNextToIce(n)) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sl_w1") {
      cells.forEach(function (c, n) {
        if (slAllyC(k, n)) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sl_wt") {
      cells.forEach(function (c, n) {
        if (slWallOK(k, n)) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sl_dom") {
      cells.forEach(function (c, n) {
        if (slAllyC(k, n)) o.push([n, c.name]);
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
        rg.cells.forEach(function (n) {
          o.push([n, spRegName(r)]);
        });
      });
      return true;
    }
    if (kind === "sl_brk") {
      var seen = {};
      slDomes().forEach(function (d) {
        if (d.o === k && !seen[d.c]) {
          seen[d.c] = 1;
          o.push([d.c, cells[d.c].name + " (Shield)"]);
        }
      });
      slWalls().forEach(function (w) {
        if (w.o !== k) return;
        if (!seen[w.a]) {
          seen[w.a] = 1;
          o.push([w.a, cells[w.a].name + " (Wall)"]);
        }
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
    if (kind === "sl_fgz") {
      cells.forEach(function (c, n) {
        if (!c.dungeon && slFoeOwners(k, n).length) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sl_dlr") {
      /* Delirium: an enemy group, not in a space with a castle */
      cells.forEach(function (c, n) {
        if (!c.dungeon && slFoeOwners(k, n).length && !slCastleAt(n)) o.push([n, c.name]);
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
    return o2(k, kind, id, P, o);
  };
  var w0 = fxWhyNot;
  fxWhyNot = function (kind, id, n) {
    var m = {
      sl_sea: "Choice: a sea space next to one of your spaces or to a frozen sea space.",
      sl_w1: "Choice: a space you or an ally control.",
      sl_wt: "Choice: a space you or an ally control.",
      sl_dom: "Choice: a space you or an ally control.",
      sl_snare: "Choice: a land space next to the trap.",
      sl_ice: "Choice: a sea space next to your spaces with no enemy units.",
      sl_reg: "Choice: a region.",
      sl_brk: "Choice: a space with one of your Walls or Shields.",
      sl_bat: "Choice: the space of one of your battles.",
      sl_ctl: "Choice: a space you control.",
      sl_frz: "Choice: a frozen sea space.",
      sl_fgz: "Choice: a space with enemy units.",
      sl_dlr: "Choice: a space with enemy units and no castle.",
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
    r = cells[at] ? placeCheck(d, k, at) : {};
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
/* Deep Ones Landing: a Foot Soldier comes ashore on every land space next to a sea space you control, enemy-held ones included */
FX["sleet-deep-ones-landing"] = function (k) {
  var spots = [];
  cells.forEach(function (c, n) {
    if (c.sea || c.dungeon) return;
    if (c.nb.some(function (w) { return slOwnSea(k, w); })) spots.push(n);
  });
  if (!spots.length) return "You control no sea space with land next to it.";
  spots.forEach(function (n) {
    var u = addUnit("foot", k, n);
    u.moved = true;
    u.left = 0;
  });
  if (G.cfxNext) G.cfxNext.at = spots.slice();
  log(F[k].name + "’s Deep Ones land: a Foot Soldier comes ashore at " + spots.map(function (n) { return cells[n].name; }).join(", ") + ".");
  return "";
};
FXSPEC["sleet-deep-ones-landing"] = [];
FX["sleet-rime-of-r-lyeh"] = function (k, p) {
  var n = +p.sl_sea;
  if (!cells[n] || !cells[n].sea || cells[n].dungeon) return "Pick a sea space.";
  if (!cells[n].nb.some(function (w) { return ownC(cells[w], k); }) && !ownC(cells[n], k) && !slNextToIce(n)) return "Pick a sea space next to one of your spaces or to a frozen sea space.";
  var f = ensureFx();
  f.wsea = (f.wsea || []).filter(function (e) {
    return G.turn <= e.u;
  });
  f.wsea.push({ cells: [n], o: k, u: G.turn + 4, kind: "ice", a: n, b: n });
  log("❄️ " + F[k].name + " builds a Pontoon over " + cells[n].name + " for 5 turns. Land units can cross it; those still on it when it ends will drown.");
  return "";
};
FXSPEC["sleet-rime-of-r-lyeh"] = ["sl_sea"];
FX["sleet-ice-wall"] = function (k, p) {
  var a = +p.sl_wt;
  if (!slWallOK(k, a)) return "Pick a space you or an ally control.";
  var f = ensureFx(),
    ns = slWallNs(k, a);
  f.iwall = f.iwall || [];
  var old = f.iwall.filter(function (w) {
    return w.o === k && w.a === a;
  })[0];
  if (old) {
    old.hp = 10;
    old.ns = ns;
    log("🧊 " + F[k].name + " restores the Wall along the borders of " + cells[a].name + " to full HP (10).");
    return "";
  }
  f.iwall.push({ id: G.nid++, a: a, ns: ns, hp: 10, o: k });
  log("🧊 " + F[k].name + " raises a Wall (10 HP) along the borders of " + cells[a].name + ": " + ns.length + " border" + (ns.length === 1 ? "" : "s") + " blocked.");
  return "";
};
FXSPEC["sleet-ice-wall"] = ["sl_wt"];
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
        return u.at === w && !u.dead && !u.cd && u.owner !== k && !neut(u);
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
  var n = +p.sl_fgz,
    os = cells[n] && !cells[n].dungeon ? slFoeOwners(k, n) : [];
  if (!os.length) return "Pick a space with enemy units.";
  var g = G.units.filter(function (u) {
    return !u.dead && !u.cd && u.at === n && os.indexOf(u.owner) >= 0 && u.def !== "castle" && u.def !== "fort";
  });
  if (!g.length) return "Pick a space with enemy units.";
  g.forEach(function (u) {
    u.left = 0;
    setSt(u, "Frozen", G.turn);
  });
  if (G.cfxNext) G.cfxNext.at = [n];
  log("👁️ " + F[k].name + " holds the enemy group at " + cells[n].name + " in place this turn. It is Frozen.");
  return "";
};
FXSPEC["sleet-frozen-gaze"] = ["sl_fgz"];
FX["sleet-whispering-blizzard"] = function (k, p) {
  var r = spRegionOf(+p.sl_reg);
  if (r < 0) return "Pick a region.";
  var f = ensureFx();
  f.blz = (f.blz || []).filter(function (x) {
    return G.turn <= x.u;
  });
  f.blz.push({ r: r, o: k, u: G.turn });
  log("🌊 " + F[k].name + " sends a whispering tide over the " + spRegName(r) + ": entering or leaving it costs 1 extra move this turn.");
  return "";
};
FXSPEC["sleet-whispering-blizzard"] = ["sl_reg"];
FX["sleet-snowglobe"] = function (k, p) {
  var n = +p.sl_dom;
  if (!cells[n] || cells[n].dungeon) return "Pick a space.";
  if (!slAllyC(k, n)) return "Pick a space you or an ally control.";
  var f = ensureFx();
  f.dome = f.dome || [];
  var old = f.dome.filter(function (d) {
    return d.o === k && d.c === n;
  })[0];
  if (old) {
    old.hp = 15;
    log("🛡️ " + F[k].name + " restores the Shield over " + cells[n].name + " to full HP (15).");
    return "";
  }
  f.dome.push({
    id: G.nid++,
    c: n,
    cells: [n].concat(
      cells[n].nb.filter(function (w) {
        return !cells[w].dungeon;
      }),
    ),
    hp: 15,
    o: k,
  });
  log("🛡️ " + F[k].name + " raises a Shield (15 HP) over " + cells[n].name + " and the spaces next to it.");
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
    what = "the Shield over " + cells[d.c].name;
  } else {
    var w = slWalls().filter(function (x) {
      return x.o === k && x.a === n;
    })[0];
    if (!w) return "Pick a space with one of your Walls or Shields.";
    f.iwall = f.iwall.filter(function (x) {
      return x !== w;
    });
    cs = [w.a];
    what = "the Wall along the borders of " + cells[w.a].name;
  }
  log("🧊 " + F[k].name + " shatters " + what + ".");
  var all = {};
  cs.forEach(function (c) {
    all[c] = 1;
    cells[c].nb.forEach(function (w2) {
      all[w2] = 1;
    });
  });
  var on0 = G.oa ? G.oa.n : 0;
  Object.keys(all).forEach(function (c) {
    c = +c;
    if (cells[c].dungeon) return;
    slFoeOwners(k, c).forEach(function (o) {
      spHit(k, c, o, 2, "sl-shatter");
    });
  });
  spMerge(on0, "Shatter");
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
  var gain = Math.min(n, 10);
  G.gold[k] += gain;
  log(F[k].name + " gains " + gain + "g from " + n + " sea space" + (n === 1 ? "" : "s") + (n > 10 ? " (max 10g)" : "") + ".");
  return "";
};
FXSPEC["sleet-gift-of-the-deep"] = [];
FX["sleet-spreading-madness"] = function (k, p) {
  var n = +p.sl_bat;
  if (!battleAt(n)) return "Pick the space of one of your battles.";
  var b = battleAt(n);
  b.mad = b.mad || {};
  b.mad[k] = 1;
  if (G.cfxNext) G.cfxNext.at = [n];
  log("🌀 " + F[k].name + "’s Spreading Madness spreads through the battle at " + cells[n].name + ": enemy units roll one die tier lower.");
  return "";
};
FXSPEC["sleet-spreading-madness"] = ["sl_bat"];
FX["nature-strangling-vines"] = function (k) {
  var any = 0,
    on0 = G.oa ? G.oa.n : 0;
  cells.forEach(function (c, n) {
    if (c.dungeon || !ownC(c, k)) return;
    var fo = slFoeOwners(k, n);
    if (!fo.length) return;
    any = 1;
    if (G.cfxNext && G.cfxNext.at && G.cfxNext.at.indexOf(n) < 0) G.cfxNext.at.push(n);
    fo.forEach(function (o) {
      spHit(k, n, o, 1, "na-vines");
    });
  });
  spMerge(on0, "Strangling Vines");
  if (!any) log(F[k].name + "’s vines find no enemy units in their spaces.");
  return "";
};

/* ---------- map marks ---------- */
function slIceDraw(e) {
  var last = e.u === G.turn,
    left = e.u - G.turn + 1;
  e.cells.forEach(function (n) {
    if (fogged(n)) return;
    var c = cells[n],
      g = el("g", { class: "sleet-ice" }, tokG);
    tokG.insertBefore(g, tokG.firstChild); /* drawn under the units */
    /* the pontoon itself is drawn under the roads (ponDraw in 520); here only its warning */
    if (last && !stBridgeCells()[n]) {
      var t = el("text", { x: c.p[0], y: c.p[1] - 14, "text-anchor": "middle", style: "font-size:15px" }, g);
      t.textContent = "⚠️";
    }
    var tt = el("title", {}, g);
    tt.textContent =
      "Pontoon (" + F[e.o].name + "): " + left + (left === 1 ? " turn" : " turns") + " left" +
      (last ? ". It ends after this turn: land units still on it will drown." : ".");
  });
}
(function () {
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    d0.apply(this, arguments);
    try {
      if (!tokG || !G || !G.fx || mtOn()) return;
      /* walls of one kingdom that touch are drawn as one long wall: the border segments are joined into chains */
      var byO = {};
      slWalls().forEach(function (w) {
        var ns = (w.ns || []).filter(function (x) {
          return !(fogged(w.a) && fogged(x));
        });
        if (!ns.length) return;
        var o = (byO[w.o] = byO[w.o] || { segs: {}, labels: [] }),
          first = null;
        ns.forEach(function (x) {
          var e = slEdge(w.a, x);
          if (!first) first = e[Math.floor(e.length / 2)];
          /* walls of a boss are rock (998-ability-marks) */
          if (w.bw !== undefined && abMarksOn()) return;
          e.forEach(function (sg) {
            var ka = sg[0][0].toFixed(1) + "," + sg[0][1].toFixed(1),
              kb = sg[1][0].toFixed(1) + "," + sg[1][1].toFixed(1);
            o.segs[ka < kb ? ka + "|" + kb : kb + "|" + ka] = sg;
          });
        });
        o.labels.push({ w: w, first: first });
      });
      Object.keys(byO).forEach(function (ok) {
        var o = byO[ok],
          g = el("g", { class: "sleet-wall" }, tokG),
          ends = {},
          used = {},
          keys = Object.keys(o.segs);
        tokG.insertBefore(g, tokG.firstChild); /* drawn under the units */
        function pk2(q) {
          return q[0].toFixed(1) + "," + q[1].toFixed(1);
        }
        keys.forEach(function (k) {
          o.segs[k].forEach(function (q) {
            (ends[pk2(q)] = ends[pk2(q)] || []).push(k);
          });
        });
        function walk(pt, chain, front) {
          for (;;) {
            var nx = (ends[pk2(pt)] || []).filter(function (k) {
              return !used[k];
            })[0];
            if (!nx) return;
            used[nx] = 1;
            var sg = o.segs[nx],
              far = pk2(sg[0]) === pk2(pt) ? sg[1] : sg[0];
            if (front) chain.push(far);
            else chain.unshift(far);
            pt = far;
          }
        }
        var chains = [];
        keys.forEach(function (k) {
          if (used[k]) return;
          used[k] = 1;
          var sg = o.segs[k],
            chain = [sg[0], sg[1]];
          walk(sg[1], chain, true);
          walk(sg[0], chain, false);
          chains.push(chain);
        });
        var tt0 = "Wall (" + F[+ok].name + "): non-flying enemy units attack it to cross its borders.";
        chains.forEach(function (ch) {
          var dd = ch
            .map(function (q, i) {
              return (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1);
            })
            .join("");
          [
            [F[+ok].c, 11],
            ["#8d8577", 7],
            ["#cfc6b4", 3, "7 3"],
          ].forEach(function (st) {
            var pe = el("path", { d: dd, fill: "none", stroke: st[0], "stroke-width": st[1], "stroke-linecap": st[2] ? "butt" : "round", "stroke-linejoin": "round", "stroke-dasharray": st[2] || "", opacity: 0.95 }, g);
            if (st[1] === 11) el("title", {}, pe).textContent = tt0;
          });
        });
        o.labels.forEach(function (lb) {
          var mx = (lb.first[0][0] + lb.first[1][0]) / 2,
            my = (lb.first[0][1] + lb.first[1][1]) / 2,
            t = el("text", { x: mx, y: my + 4, "text-anchor": "middle", style: "font-size:10px;font-weight:800;fill:#2a2216;paint-order:stroke;stroke:#e8dfc8;stroke-width:3px" }, g);
          t.textContent = "🧱 " + lb.w.hp;
          el("title", {}, t).textContent = "Wall (" + F[lb.w.o].name + ", " + lb.w.hp + " HP): non-flying enemy units attack it to cross its borders.";
        });
      });
      slDomes().forEach(function (d) {
        if (fogged(d.c)) return;
        var c = cells[d.c].p,
          g = el("g", { class: "sleet-dome" }, tokG);
        tokG.insertBefore(g, tokG.firstChild); /* drawn under the units */
        d.cells.forEach(function (n) {
          if (fogged(n) || !cells[n].d) return;
          el("path", { d: cells[n].d, fill: "#8d8577", opacity: 0.3, stroke: F[d.o].c, "stroke-width": 3, "stroke-linejoin": "round", "pointer-events": "none" }, g);
          el("path", { d: stShieldP(cells[n].p[0], cells[n].p[1] + 14, 1.1), fill: n === d.c ? "#9c9384" : "none", stroke: "#4a4338", "stroke-width": 1.2, opacity: n === d.c ? 0.85 : 0.35, "pointer-events": "none" }, g);
        });
        var t = el("text", { x: c[0], y: c[1] - 30, "text-anchor": "middle", style: "font-size:11px;font-weight:800;fill:#2a2216;paint-order:stroke;stroke:#e8dfc8;stroke-width:3px" }, g);
        t.textContent = "🛡️ " + d.hp;
        if (d.hp <= 7)
          el("path", { d: "M" + (c[0] - 6) + " " + (c[1] + 6) + "l5 -6 l-3 -5 l6 -6", fill: "none", stroke: "#2a2216", "stroke-width": 1.4, "pointer-events": "none" }, g);
        var tt = el("title", {}, g);
        tt.textContent = "Shield (" + F[d.o].name + ", " + d.hp + " HP): it absorbs damaging card effects in its space and the spaces next to it.";
      });
    } catch (x) {}
  };
})();
/* ---------- hit animation on a wall or dome that enemies attack (the queue travels with G.fx, so every player sees it) ---------- */
function slHitPush(b, hits, broke) {
  var f = ensureFx();
  f.whit = (f.whit || []).slice(-7);
  f.whit.push({ id: G.nid++, t: b.t, ref: b.t === "wall" ? b.cross || [b.ref.a, (b.ref.ns || [b.ref.a])[0]] : [b.ref.c], hits: hits, broke: broke ? 1 : 0 });
}
var slHitSeen = -1;
function slHitFx(e) {
  if (reduceMo() || !tokG) return;
  var L = polLayer();
  if (!L) return;
  var pts = e.ref.map(function (n) {
      return cells[n].p;
    }),
    x = pts.reduce(function (s, q) { return s + q[0]; }, 0) / pts.length,
    y = pts.reduce(function (s, q) { return s + q[1]; }, 0) / pts.length;
  if (e.ref.every(function (n) { return fogged(n); })) return;
  var g = mfx(L, "g", { "pointer-events": "none" });
  try {
    var T = pfxTop();
    if (T && g.parentNode !== T) T.appendChild(g);
  } catch (x1) {}
  setTimeout(function () {
    g.remove();
  }, 2200);
  function an(el1, kf, o) {
    o.fill = "both";
    if (el1.animate) el1.animate(kf, o);
  }
  var fl = e.t === "wall" ? mfx(g, "circle", { cx: x, cy: y, r: 16, fill: "#ffffff", opacity: 0 }) : mfx(g, "circle", { cx: x, cy: y, r: 28, fill: "#ffffff", opacity: 0 });
  fl.style.transformBox = "fill-box";
  fl.style.transformOrigin = "50% 50%";
  an(fl, [{ opacity: 0.85, transform: "scale(.5)" }, { opacity: 0, transform: "scale(1.4)" }], { duration: 500, easing: "ease-out" });
  var n = e.broke ? 16 : 8;
  for (var i = 0; i < n; i++) {
    var a = rnd(0, 6.2832),
      d = rnd(14, e.broke ? 46 : 30),
      s = mfx(g, "path", { d: "M0 -5 L3 0 L0 5 L-3 0 Z", fill: pk(["#eaf8ff", "#7ac0d2", "#bfe9f2"]), opacity: 0 });
    an(s, [{ transform: "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) scale(.3)", opacity: 1 }, { transform: "translate(" + (x + Math.cos(a) * d).toFixed(1) + "px," + (y + Math.sin(a) * d).toFixed(1) + "px) rotate(" + rnd(-120, 120).toFixed(0) + "deg) scale(1)", opacity: 0 }], { duration: rnd(700, 1100), delay: i * 20, easing: "ease-out" });
  }
  var t = mfx(g, "text", { x: x, y: y - 10, "text-anchor": "middle", style: "font:800 13px system-ui;fill:#ff6a5a;stroke:#000;stroke-width:3px;paint-order:stroke" }, e.hits > 0 ? "-" + e.hits : "0");
  an(t, [{ transform: "translateY(0)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "translateY(-22px)", opacity: 0 }], { duration: 1500, delay: 150, easing: "ease-out" });
  if (e.broke) {
    var bt = mfx(g, "text", { x: x, y: y + 18, "text-anchor": "middle", style: "font:800 9px system-ui;fill:#eaf8ff;stroke:#000;stroke-width:2.5px;paint-order:stroke" }, "Shattered");
    an(bt, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 1500, delay: 250 });
  }
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      var q = G && G.fx && G.fx.whit;
      if (q && q.length) {
        var first = slHitSeen < 0;
        q.forEach(function (e) {
          if (e.id > slHitSeen) {
            if (!first) slHitFx(e);
            slHitSeen = Math.max(slHitSeen, e.id);
          }
        });
        if (first) slHitSeen = q[q.length - 1].id;
      } else if (slHitSeen < 0) slHitSeen = 0;
    } catch (x) {}
    return r;
  };
})();
/* Whispering Tide: dark motes drift over every space of the region, with blinking eyes and swaying tentacle tips, while it lasts */
(function () {
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    d0.apply(this, arguments);
    try {
      if (!tokG || !G || !G.fx || !G.fx.blz || mtOn()) return;
      G.fx.blz.forEach(function (x) {
        if (G.turn > x.u || !regs[x.r]) return;
        regs[x.r].cells.forEach(function (n) {
          var c = cells[n];
          if (!c || fogged(n)) return;
          var g = el("g", { class: "sl-snowg", "pointer-events": "none" }, tokG);
          for (var i = 0; i < 9; i++) {
            var rx = ((n * 7919 + i * 104729) % 1000) / 1000,
              ry = ((n * 15731 + i * 7727) % 1000) / 1000,
              f = el("circle", { cx: c.p[0] + (rx - 0.5) * 60, cy: c.p[1] - 18 + ry * 14, r: 1.6 + (i % 3) * 0.5, fill: i % 2 ? "#8ff0d0" : "#1d4a40", class: "sl-snow" }, g);
            f.style.animationDelay = -((i * 0.47 + rx) % 3) + "s";
          }
          /* two eyes that blink and two tentacle tips that sway, at fixed spots per space */
          /* the outer group holds the position (a transform attribute), the inner one is what animates */
          for (var q = 0; q < 2; q++) {
            var ex = c.p[0] + (((n * 6151 + q * 4099) % 1000) / 1000 - 0.5) * 50,
              ey = c.p[1] + (((n * 3571 + q * 2749) % 1000) / 1000 - 0.5) * 24,
              eo = el("g", { transform: "translate(" + ex.toFixed(1) + " " + ey.toFixed(1) + ")" }, g),
              eg = el("g", { class: "sl-eye" }, eo);
            el("path", { d: "M-5 0 Q0 -4 5 0 Q0 4 -5 0 Z", fill: "#0a1612", stroke: "#8ff0d0", "stroke-width": 0.8 }, eg);
            el("ellipse", { cx: 0, cy: 0, rx: 0.8, ry: 2.4, fill: "#8ff0d0" }, eg);
            eg.style.animationDelay = -(q * 1.7 + ((n * 9173) % 1000) / 500) + "s";
            var to = el("g", { transform: "translate(" + (c.p[0] + (((n * 2713 + q * 5227) % 1000) / 1000 - 0.5) * 56).toFixed(1) + " " + (c.p[1] + 14).toFixed(1) + ")" }, g),
              tg = el("g", { class: "sl-tip" }, to);
            el("path", { d: "M0 0 q3 -6 0 -11 q-3 -5 1 -9", fill: "none", stroke: "#2a6a52", "stroke-width": 2.6, "stroke-linecap": "round" }, tg);
            tg.style.animationDelay = -(q * 1.3 + ((n * 5449) % 1000) / 500) + "s";
          }
          var tt = el("title", {}, g);
          tt.textContent = "Whispering Tide: entering or leaving this region costs 1 extra move.";
        });
      });
    } catch (e) {}
  };
})();
window.RealmSleet = {
  FX: FX,
  slBlocker: slBlocker,
  slEdge: slEdge,
  slHitFx: slHitFx,
  slHitPush: slHitPush,
  slHuntRun: slHuntRun,
  blzCost: blzCost,
  slAllyC: slAllyC,
  slWallOK: slWallOK,
  seaAlly: seaAlly,
  spNextToAllied: spNextToAllied,
};
