/* ===== Stone deck (construction, defences and stone) ===== */
var STONEC = "#e67e22";
BDECKS.push([
  "stone",
  "Stone",
  "Build walls, raise forts and pave roads: hold your ground and make every inch of it cost them.",
  STONEC,
]);
BC.stone = [
  [
    1,
    "Any",
    "Master Builder",
    "Lasting. In your Recruit phase you can pay 10g to build a Fortification, a Wall, a Shield or a Pontoon. Building on a construction of yours restores it.",
  ],
  [
    2,
    "Combat",
    "Demolish",
    "Remove one of your Walls or Shields. Deal 2 hits to each enemy group in its space and in each adjacent space.",
  ],
  [
    1,
    "Move",
    "Stone Roads",
    "Pick one of your castles or constructions. Build a road linking it to your capital. Your units moving along a road get +1 move. Roads last for the rest of the game, and over sea spaces they are bridges that every unit can cross.",
  ],
  [
    1,
    "Draw",
    "Trench Line",
    "Until the end of the turn, enemy units must stop as soon as they enter one of your castle or construction spaces or a space next to one",
  ],
  [
    1,
    "Recruit",
    "Garrison",
    "Until the end of the round, all your Fortifications gain Place pieces: you can place newly bought units on them",
  ],
  [
    1,
    "Conquest",
    "Annexation",
    "Take control of every empty land space next to your castles and constructions (capitals can’t be taken).",
  ],
  [
    1,
    "Combat",
    "Reinforced Walls",
    "Your castles, Fortifications, Walls and Shields get +2 HP this turn.",
  ],
  [
    1,
    "Any",
    "Muster",
    "Pick one of your castles or constructions. Your units on the spaces next to it all move into it.",
  ],
  [
    1,
    "Draw",
    "Unyielding",
    "Played in secret: until the end of the turn, other players’ cards can’t move or take control of your units (such as Bribe, Hostile Takeover, Unravel or Black Hole). It’s only revealed when it stops a card",
  ],
  [
    1,
    "Move",
    "Dig In",
    "Until the end of the turn, all your units gain +1 hp but can’t move into enemy spaces to start battles",
  ],
  [
    1,
    "Any",
    "Watchtowers",
    "Reveal all enemy hidden units and destroy all enemy Traps within 2 spaces of your castles and constructions. Also reveals dungeon guardians in range.",
  ],
  [2, "Income", "Toll Gates", "Gain 2g for each castle and construction you have (max 10g)."],
  [1, "Any", "Boiling Oil", "Enemy siege engines lose all their keywords until the end of the turn"],
  [
    1,
    "Combat",
    "High Ground",
    "Your units on or next to your castles and constructions gain Arcane sight this turn.",
  ],
  [2, "Draw", "Quarry", "Draw 1 Event card. Your next construction is free."],
  [1, "Draw", "Razorwire", "Your castles and Fortifications gain Storm surge this turn."],
  [1, "Move", "Entrench", "Pick one of your groups: it gains Fortress until it next moves"],
];
BUILTIN_LIB = builtinLib();
(function () {
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      if (LIB && LIB.decks && LIB.cards && !LIB.cleared && !LIB.fix20) {
        if (
          !LIB.decks.some(function (d) {
            return d.id === "stone";
          })
        ) {
          var bd = BUILTIN_LIB.decks.filter(function (d) {
              return d.id === "stone";
            })[0],
            ci = LIB.decks.findIndex(function (d) {
              return d.kind;
            });
          if (bd) {
            if (ci < 0) LIB.decks.push(Object.assign({}, bd));
            else LIB.decks.splice(ci, 0, Object.assign({}, bd));
          }
          BUILTIN_LIB.cards.forEach(function (c) {
            if (
              c.deck === "stone" &&
              !LIB.cards.some(function (x) {
                return x.id === c.id;
              })
            )
              LIB.cards.push(Object.assign({}, c));
          });
        }
        LIB.fix20 = 1;
      }
    } catch (e) {}
  };
})();
Object.assign(FLAV, {
  "stone-master-builder": "Ten gold, two days, and a wall that will outlive us all.",
  "stone-demolish": "What we raised, we can bring down.",
  "stone-stone-roads": "All roads lead home.",
  "stone-trench-line": "Dig deep. Let them come to us.",
  "stone-garrison": "Every wall a barracks, every barracks a wall.",
  "stone-annexation": "If nobody is standing on it, it’s ours.",
  "stone-reinforced-walls": "Another layer of stone. Then another.",
  "stone-muster": "To the walls! All of you, to the walls!",
  "stone-unyielding": "You can push a mountain. It just won’t move.",
  "stone-dig-in": "Nobody goes forward. Nobody goes back.",
  "stone-watchtowers": "From up here, nothing hides for long.",
  "stone-toll-gates": "Pay the toll or swim.",
  "stone-boiling-oil": "Their engines burn just like they do.",
  "stone-high-ground": "It’s over. We have the high ground.",
  "stone-quarry": "Every fort starts as a hole in a hillside.",
  "stone-razorwire": "Step carefully. Then step back.",
  "stone-entrench": "They’ll need more than a battering ram for this.",
});
SPACEK.push("st_own", "st_cas", "st_grp", "st_con");
function stF() {
  return ensureFx();
}
function stOn(key, k) {
  var f = G && G.fx;
  return !!(f && f[key] && f[key][k] === G.turn);
}
function stSet(key, k) {
  var f = ensureFx();
  f[key] = f[key] || seatArr(0);
  f[key][k] = G.turn;
}
function stCas(k) {
  return G.units.filter(function (u) {
    return !u.dead && !u.cd && u.owner === k && isCastle(u);
  });
}
/* the spaces of your constructions besides Fortifications: a Wall's space, a Shield's centre, a Pontoon */
function stBuilt(k) {
  var o = [],
    f = G && G.fx;
  if (!f) return o;
  (f.iwall || []).forEach(function (w) {
    if (w.o === k) o.push(w.a);
  });
  (f.dome || []).forEach(function (d) {
    if (d.o === k) o.push(d.c);
  });
  (f.wsea || []).forEach(function (e) {
    if (e.kind === "ice" && e.o === k && G.turn <= e.u) o.push(e.cells[0]);
  });
  return o;
}
/* the spaces of your castles and constructions */
function stCasCells(k) {
  var o = [];
  stCas(k).forEach(function (u) {
    if (o.indexOf(u.at) < 0) o.push(u.at);
  });
  stBuilt(k).forEach(function (n) {
    if (o.indexOf(n) < 0) o.push(n);
  });
  return o;
}
function stNear(k, n) {
  return stCasCells(k).some(function (c) {
    return c === n || cells[c].nb.indexOf(n) >= 0;
  });
}
function stTempHp(u, n) {
  u.hp += n;
  if (u.xbT !== G.turn) {
    u.xb = 0;
    u.xbT = G.turn;
  }
  u.xb += n;
}
(function () {
  var rt = revertTransforms;
  revertTransforms = function () {
    try {
      G.units.forEach(function (u) {
        if (u.xb && u.xbT !== G.turn) {
          u.hp = Math.max(1, u.hp - u.xb);
          u.xb = 0;
        }
      });
      ((G.fx && G.fx.iwall) || []).concat((G.fx && G.fx.dome) || []).forEach(function (e) {
        if (e.tb && e.tbT !== G.turn) {
          e.hp = Math.max(1, e.hp - e.tb);
          e.tb = 0;
        }
      });
    } catch (e) {}
    rt();
  };
})();
(function () {
  var mh = maxHp;
  maxHp = function (u) {
    return mh(u) + (u.xb && u.xbT === G.turn ? u.xb : 0);
  };
})();
(function () {
  var sc = secretCard;
  secretCard = function (cid) {
    return cid === "stone-unyielding" || sc(cid);
  };
})();
(function () {
  var ac = annCard;
  annCard = function (k, cid, force) {
    var n = G && G._neg;
    if (n && n.cid === cid) {
      G._neg = null;
      G.cfxNext = { cid: "stone-unyielding", at: n.at || [], sac: [], q: { vic: cid, pk: k } };
      return ac(n.q, "stone-unyielding", true);
    }
    return ac(k, cid, force);
  };
})();
/* keyword grants */
(function () {
  var kw1 = kw;
  kw = function (u, k) {
    if (!u || !G) return kw1(u, k);
    var f = G.fx;
    if (f) {
      if (
        f.oil &&
        baseId(u) === "siege" &&
        !SILKEEP[k] &&
        seatKs().some(function (q) {
          return f.oil[q] === G.turn && foe(q, u.owner);
        })
      )
        return false;
      if (k === "place pieces" && u.def === "fort" && f.garr && f.garr[u.owner] === G.turn && !u.dead) return true;
      if (k === "storm surge" && f.razor && f.razor[u.owner] === G.turn && isCastle(u)) return true;
      if (k === "arcane sight" && f.hg && f.hg[u.owner] === G.turn && stNear(u.owner, u.at)) return true;
    }
    if (k === "fortress" && u.entr !== undefined && !(u.mv && u.mv.s > u.entr)) return true;
    return kw1(u, k);
  };
})();
/* movement: trench lines, dig in, stone roads */
function trenchStop(c, seat) {
  var f = G && G.fx;
  if (!f || !f.trench) return false;
  for (var q = 1; q <= MAXP; q++) {
    if (f.trench[q] === G.turn && foe(q, seat) && stNear(q, c)) return true;
  }
  return false;
}
function stRoadEdges(k) {
  var f = G && G.fx;
  return (f && f.roads && f.roads[k]) || [];
}
/* sea spaces that some kingdom's road runs over (bridges) */
function stBridgeCells() {
  var o = {},
    f = G && G.fx;
  if (f && f.roads)
    f.roads.forEach(function (E) {
      (E || []).forEach(function (e) {
        if (cells[e[0]] && cells[e[0]].sea) o[e[0]] = 1;
        if (cells[e[1]] && cells[e[1]].sea) o[e[1]] = 1;
      });
    });
  return o;
}
function stRoadNb(c, k) {
  var o = [];
  stRoadEdges(k).forEach(function (e) {
    if (e[0] === c) o.push(e[1]);
    else if (e[1] === c) o.push(e[0]);
  });
  return o;
}
(function () {
  var rc = reachCore;
  reachCore = function (idm) {
    var r = rc(idm);
    try {
      if (!r) return r;
      var k = acting,
        sl = G.units
          .filter(function (u) {
            return idm[u.id] && u.owner === k && canStep(u);
          })
          .filter(function (u) {
            return !(u.on && idm[u.on]);
          });
      if (!sl.length) return r;
      var from = sl[0].at,
        seaN = sl.filter(isSeaU).length,
        fly = sl.every(function (u) {
          return kw(u, "flying");
        }),
        cb = sl.every(function (u) {
          return hasSt(u,"Slippery");
        }),
        mv = Math.min.apply(
          null,
          sl.map(function (u) {
            return u.left;
          }),
        );
      if (!seaN && stRoadEdges(k).length && stRoadNb(from, k).length) {
        var rd = {},
          q = [from];
        rd[from] = 0;
        for (var i = 0; i < q.length; i++) {
          var c = q[i];
          if (rd[c] >= mv + 1) continue;
          if (c !== from) {
            if (!cb && (fly ? enemyFlyAt(c, 1) : enemyAt(c, 1))) continue;
            if (trenchStop(c, k)) continue;
          }
          stRoadNb(c, k).forEach(function (w) {
            if (rd[w] !== undefined) return;
            if (cells[w].dungeon) return;
            rd[w] = rd[c] + 1;
            q.push(w);
            if (r.dist[w] === undefined || r.dist[w] > rd[w]) {
              r.dist[w] = rd[w];
              r.par[w] = c;
            }
          });
        }
        Object.keys(r.dist).forEach(function (z) {
          z = +z;
          if (cells[z].sea && !fly && !boardable(z, sl.length)) delete r.dist[z];
        });
      }
      /* road bridges: every unit may walk across the sea spaces any kingdom's roads run over (no +1 move for that) */
      if (!seaN && !fly) {
        var BR = stBridgeCells();
        if (Object.keys(BR).length) {
          var heroes = sl.every(function (u) {
              return kw(u, "hero");
            }),
            dd = {},
            qq = [from];
          dd[from] = 0;
          for (var bi = 0; bi < qq.length; bi++) {
            var bc = qq[bi];
            if (dd[bc] >= mv) continue;
            if (bc !== from) {
              if (!cb && enemyAt(bc, 1)) continue;
              if (trenchStop(bc, k)) continue;
            }
            sMvNb(bc, k).forEach(function (w) {
              if (dd[w] !== undefined) return;
              var zc = cells[w];
              if (zc.dungeon && !heroes) return;
              if (zc.sea && !BR[w]) return;
              dd[w] = dd[bc] + 1;
              qq.push(w);
              if (zc.sea) {
                if (r.dist[w] === undefined && r.par[w] === undefined) r.par[w] = bc;
              } else if (r.dist[w] === undefined || r.dist[w] > dd[w]) {
                r.dist[w] = dd[w];
                r.par[w] = bc;
              }
            });
          }
        }
      }
      if (stOn("dig", k))
        Object.keys(r.dist).forEach(function (z) {
          if (
            G.units.some(function (u) {
              return u.at === +z && !u.dead && u.owner !== k && foe(k, u.owner);
            })
          )
            delete r.dist[z];
        });
    } catch (e) {}
    return r;
  };
})();
(function () {
  var dm = doMove;
  doMove = function (idm, n, seat, via) {
    var r = dm(idm, n, seat, via);
    if (!r && trenchStop(n, seat))
      G.units.forEach(function (u) {
        if (idm[u.id] && u.owner === seat && u.at === n) {
          u.left = 0;
        }
      });
    return r;
  };
})();
/* Unyielding: some enemy cards are stopped outright */
function stImm(q, k) {
  return q !== k && stOn("immov", q);
}
function stNegCheck(k, id, p) {
  if (id === "greed-bribe") {
    var hit = null;
    [].concat(p.bmu !== undefined ? p.bmu : p.euid !== undefined ? p.euid : p.uid).forEach(function (i) {
      var u = unitById(i);
      if (u && !hit && stImm(u.owner, k)) hit = { q: u.owner, at: [u.at] };
    });
    if (hit) return hit;
  }
  if (id === "greed-hostile-takeover") {
    var tk = null;
    Object.keys(p.tkn || {}).forEach(function (key) {
      var at = +key.split("|")[0];
      G.units.forEach(function (x) {
        if (!tk && x.at === at && !x.dead && stImm(x.owner, k)) tk = { q: x.owner, at: [at] };
      });
    });
    if (tk) return tk;
  }
  if (id === "fate-unravel") {
    var a2 = +p.uat,
      o2 = null;
    G.units.forEach(function (x) {
      if (x.at === a2 && !x.dead && !hasSt(x,"Unravelled") && stImm(x.owner, k) && x.mv) o2 = x.owner;
    });
    if (o2) return { q: o2, at: [a2] };
  }
  return null;
}
(function () {
  var dpf = doPlayFx;
  doPlayFx = function (k, i, p, src) {
    var C = ensureCards(),
      L = src === "th" ? (C.th && C.th[k]) || [] : C.hand[k],
      id = L[i],
      c = id && cardById(id);
    p = p || {};
    if (c && FX[id] && (!c.phase || c.phase === "Any" || c.phase === PH[G.ph])) {
      var ng = stNegCheck(k, id, p);
      if (ng && !sSilenced(k)) {
        L.splice(i, 1);
        if (src !== "th") C.disc[k].push(id);
        G._neg = { cid: id, q: ng.q, at: ng.at };
        log(
          F[k].name +
            " plays " +
            c.name +
            ", but " +
            F[ng.q].name +
            "’s Unyielding holds firm: the Event card has no effect.",
        );
        return "";
      }
    }
    return dpf(k, i, p, src);
  };
})();

/* --- option lists --- */
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    if (kind === "st_own") {
      cells.forEach(function (c, n) {
        if (
          ownC(c, k) &&
          !c.sea &&
          !c.dungeon &&
          !G.units.some(function (u) {
            return u.at === n && !u.dead && u.def === "fort";
          })
        )
          o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "st_cas") {
      stCasCells(k).forEach(function (n) {
        var t = cells[n].nb.reduce(function (a, w) {
          return (
            a +
            G.units.filter(function (u) {
              return u.at === w && u.owner === k && !u.dead && !u.on && sMobile(u) && !battleAt(w);
            }).length
          );
        }, 0);
        if (t) o.push([n, cells[n].name + " (" + t + " unit" + (t === 1 ? "" : "s") + " nearby)"]);
      });
      return true;
    }
    if (kind === "st_con") {
      var hc = homeIdx(k);
      stCasCells(k).forEach(function (n) {
        if (n !== hc) o.push([n, cells[n].name]);
      });
      return true;
    }
    if (kind === "st_grp") {
      cells.forEach(function (c, n) {
        var g = G.units.filter(function (u) {
          return u.at === n && u.owner === k && !u.dead && !u.cd && !isCastle(u);
        });
        if (g.length) o.push([n, c.name + " (" + g.length + " unit" + (g.length === 1 ? "" : "s") + ")"]);
      });
      return true;
    }
    return o2(k, kind, id, P, o);
  };
})();

/* --- card effects --- */
FX["stone-master-builder"] = function (k, p) {
  var f = ensureFx();
  f.build = f.build || {};
  if (f.build[k]) return "You can already build constructions.";
  f.build[k] = 1;
  log(F[k].name + " becomes a Master Builder: constructions can be built for 10g in the Recruit phase.");
  return "";
};
FXSPEC["stone-master-builder"] = [];
FX["stone-demolish"] = function (k, p) {
  return FX["sleet-shatter"](k, p);
};
FXSPEC["stone-demolish"] = ["sl_brk"];
FX["stone-stone-roads"] = function (k, p) {
  var cap = homeIdx(k);
  if (cap < 0) return "You have no capital to build roads to.";
  var pn = +p.st_con,
    src = stCasCells(k).filter(function (n) {
      return n === pn && n !== cap;
    });
  if (!src.length) return "Pick one of your castles or constructions.";
  var par = {},
    q = [cap];
  par[cap] = -1;
  for (var i = 0; i < q.length; i++) {
    var c = q[i];
    cells[c].nb.forEach(function (w) {
      if (par[w] !== undefined || cells[w].dungeon) return;
      par[w] = c;
      q.push(w);
    });
  }
  var f = ensureFx();
  f.roads = f.roads || seatArr(newList);
  var E = f.roads[k],
    has = function (a, b) {
      return E.some(function (e) {
        return (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a);
      });
    },
    nE = 0,
    br = 0,
    paths = [];
  src.forEach(function (s0) {
    if (par[s0] === undefined) return;
    var z = s0,
      path = [z];
    while (par[z] !== -1) {
      var y = par[z];
      if (!has(z, y)) {
        E.push([z, y]);
        nE++;
        if (cells[z].sea || cells[y].sea) br++;
      }
      z = y;
      path.push(z);
    }
    paths.push(path);
  });
  sX("stone-stone-roads", { paths: paths.slice(0, 8) });
  log(
    F[k].name +
      " paves Stone Roads from " +
      src.length +
      " stronghold" +
      (src.length === 1 ? "" : "s") +
      " to their capital" +
      (br ? " (with bridges over the sea)" : "") +
      ".",
  );
  return "";
};
FXSPEC["stone-stone-roads"] = ["st_con"];
FX["stone-trench-line"] = function (k, p) {
  if (!stCas(k).length) return "You have no castles or constructions.";
  stSet("trench", k);
  log(F[k].name + " digs a Trench Line: enemies must stop next to their castles and Fortifications this turn.");
  return "";
};
FXSPEC["stone-trench-line"] = [];
FX["stone-garrison"] = function (k, p) {
  var n = G.units.filter(function (u) {
    return !u.dead && u.owner === k && u.def === "fort";
  }).length;
  if (!n) return "You have no Fortifications.";
  stSet("garr", k);
  sX("stone-garrison", {
    at: stCasCells(k)
      .filter(function (c) {
        return G.units.some(function (u) {
          return u.at === c && u.def === "fort" && u.owner === k;
        });
      })
      .slice(0, 10),
  });
  log(
    F[k].name + " garrisons " + n + " Fortification" + (n === 1 ? "" : "s") + ": units can be placed there this turn.",
  );
  return "";
};
FXSPEC["stone-garrison"] = [];
FX["stone-annexation"] = function (k, p) {
  var got = [];
  stCasCells(k).forEach(function (c) {
    cells[c].nb.forEach(function (w) {
      var z = cells[w];
      if (got.indexOf(w) >= 0 || z.sea || z.dungeon || z.cap || ownC(z, k)) return;
      if (
        G.units.some(function (u) {
          return u.at === w && !u.dead;
        })
      )
        return;
      got.push(w);
    });
  });
  if (!got.length) return "There are no empty spaces next to your castles or constructions to take.";
  got.forEach(function (w) {
    give(w, k);
  });
  sX("stone-annexation", { at: got.slice(0, 12) });
  log(F[k].name + " annexes " + got.length + " space" + (got.length === 1 ? "" : "s") + ".");
  return "";
};
FXSPEC["stone-annexation"] = [];
FX["stone-reinforced-walls"] = function (k, p) {
  var cs = stCas(k),
    f = ensureFx(),
    bl = (f.iwall || []).concat(f.dome || []).filter(function (e) {
      return e.o === k;
    });
  if (!cs.length && !bl.length) return "You have no castles or constructions.";
  cs.forEach(function (u) {
    stTempHp(u, 2);
  });
  bl.forEach(function (e) {
    e.hp += 2;
    e.tb = (e.tbT === G.turn ? e.tb || 0 : 0) + 2;
    e.tbT = G.turn;
  });
  stSet("walls", k);
  sX("stone-reinforced-walls", { at: stCasCells(k).slice(0, 12) });
  log(
    F[k].name +
      " reinforces " +
      cs.length +
      " wall" +
      (cs.length === 1 ? "" : "s") +
      ": +2 HP this turn.",
  );
  return "";
};
FXSPEC["stone-reinforced-walls"] = [];
FX["stone-muster"] = function (k, p) {
  var n = +p.st_cas;
  if (stCasCells(k).indexOf(n) < 0) return "Pick one of your castles or constructions.";
  var moved = 0,
    src = [];
  cells[n].nb.forEach(function (w) {
    if (battleAt(w)) return;
    var us = G.units.filter(function (u) {
      return (
        u.at === w &&
        u.owner === k &&
        !u.dead &&
        !u.cd &&
        !u.on &&
        sMobile(u) &&
        (kw(u, "flying") || isSeaU(u) === !!cells[n].sea)
      );
    });
    if (!us.length) return;
    G.mvseq = (G.mvseq || 0) + 1;
    var mv = { s: G.mvseq, r: [w, n] };
    src.push(w);
    us.forEach(function (u) {
      u.mv = mv;
      u.at = n;
      moved++;
      carriedBy(u.id).forEach(function (x) {
        x.mv = mv;
        x.at = n;
      });
    });
  });
  if (!moved) return "None of your units are next to it.";
  sX("stone-muster", { src: src.slice(0, 8) });
  log(F[k].name + " musters " + moved + " unit" + (moved === 1 ? "" : "s") + " to " + cells[n].name + ".");
  return "";
};
FXSPEC["stone-muster"] = ["st_cas"];
FX["stone-unyielding"] = function (k, p) {
  stSet("immov", k);
  plog(k, F[k].name + " stands Unyielding: other players’ Event cards can’t move or convert their units this turn.");
  return "";
};
FXSPEC["stone-unyielding"] = [];
FX["stone-dig-in"] = function (k, p) {
  var n = 0,
    at = [];
  G.units.forEach(function (u) {
    if (!u.dead && !u.cd && u.owner === k && !isCastle(u)) {
      stTempHp(u, 1);
      n++;
      if (at.indexOf(u.at) < 0) at.push(u.at);
    }
  });
  if (!n) return "You have no units to dig in.";
  stSet("dig", k);
  sX("stone-dig-in", { at: at.slice(0, 12) });
  log(F[k].name + " digs in: " + n + " unit" + (n === 1 ? "" : "s") + " gain +1 HP but can’t start battles this turn.");
  return "";
};
FXSPEC["stone-dig-in"] = [];
FX["stone-watchtowers"] = function (k, p) {
  var cs = stCasCells(k);
  if (!cs.length) return "You have no castles or constructions.";
  var area = {};
  cs.forEach(function (c) {
    area[c] = 1;
    sWithin(c, 2).forEach(function (w) {
      area[w] = 1;
    });
  });
  var nu = 0,
    nt = 0;
  G.units.forEach(function (u) {
    if (!u.dead && u.owner !== k && area[u.at] && u.hid) {
      u.hid = false;
      nu++;
    }
  });
  G.units.forEach(function (u) {
    if (!u.dead && u.owner === 9 && u.def === "guardian" && area[u.at]) {
      u.seen = u.seen || [];
      if (u.seen.indexOf(k) < 0) u.seen.push(k);
    }
  });
  var before = (G.traps || []).length;
  G.traps = (G.traps || []).filter(function (t) {
    return !(t.o !== k && area[t.at]);
  });
  nt = before - G.traps.length;
  sX("stone-watchtowers", { at: cs.slice(0, 8) });
  log(
    F[k].name +
      "’s Watchtowers reveal " +
      nu +
      " hidden unit" +
      (nu === 1 ? "" : "s") +
      " and tear down " +
      nt +
      " trap" +
      (nt === 1 ? "" : "s") +
      ".",
  );
  return "";
};
FXSPEC["stone-watchtowers"] = [];
FX["stone-toll-gates"] = function (k, p) {
  var n = stCas(k).length + stBuilt(k).length;
  if (!n) return "You have no castles or constructions.";
  var g = Math.min(10, 2 * n);
  G.gold[k] += g;
  sX("stone-toll-gates", { at: stCasCells(k).slice(0, 8), n: n });
  log(F[k].name + " collects " + g + "g at their Toll Gates.");
  return "";
};
FXSPEC["stone-toll-gates"] = [];
FX["stone-boiling-oil"] = function (k, p) {
  stSet("oil", k);
  var at = [];
  G.units.forEach(function (u) {
    if (!u.dead && baseId(u) === "siege" && foe(k, u.owner) && at.indexOf(u.at) < 0) at.push(u.at);
  });
  sX("stone-boiling-oil", { at: at.slice(0, 10) });
  log(F[k].name + " pours Boiling Oil: enemy siege engines lose their keywords this turn.");
  return "";
};
FXSPEC["stone-boiling-oil"] = [];
FX["stone-high-ground"] = function (k, p) {
  if (!stCas(k).length) return "You have no castles or constructions.";
  stSet("hg", k);
  sX("stone-high-ground", { at: stCasCells(k).slice(0, 10) });
  log(
    F[k].name +
      " takes the High Ground: units on or next to their castles and Fortifications gain Arcane sight this turn.",
  );
  return "";
};
FXSPEC["stone-high-ground"] = [];
FX["stone-quarry"] = function (k, p) {
  var C = ensureCards(),
    a = 0;
  var hi = C.hand[k].indexOf("stone-quarry");
  if (hi >= 0) {
    C.hand[k].splice(hi, 1);
    a = drawFor(k, 1);
    C.hand[k].splice(Math.min(hi, C.hand[k].length), 0, "stone-quarry");
  }
  var f = ensureFx();
  f.qfree = f.qfree || {};
  f.qfree[k] = (f.qfree[k] || 0) + 1;
  log(F[k].name + " works the Quarry: " + (a ? "1 card drawn, " : "") + "their next construction is free.");
  return "";
};
FXSPEC["stone-quarry"] = [];
FX["stone-razorwire"] = function (k, p) {
  if (!stCas(k).length) return "You have no castles or constructions.";
  stSet("razor", k);
  log(F[k].name + " strings Razorwire: their castles and Fortifications gain Storm surge this turn.");
  return "";
};
FXSPEC["stone-razorwire"] = [];
FX["stone-entrench"] = function (k, p) {
  var n = +p.st_grp,
    g = G.units.filter(function (u) {
      return u.at === n && u.owner === k && !u.dead && !u.cd && !isCastle(u);
    });
  if (!g.length) return "Pick a space with your units.";
  g.forEach(function (u) {
    u.entr = G.mvseq || 0;
  });
  log(F[k].name + "’s group at " + cells[n].name + " entrenches: Fortress until it next moves.");
  return "";
};
FXSPEC["stone-entrench"] = ["st_grp"];

/* --- Stone visuals --- */
var STG = "#8d8577",
  STD = "#4a443b",
  STL = "#c9bfae",
  DUST = "#b8a98f";
DRAWDUR.stone = 1800;
DFX.stone = { c: [STONEC, STG, DUST] };
function stDust(L, x, y, n, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  for (var i = 0; i < n; i++) {
    var a = rnd(-3.0, -0.1),
      d = rnd(8, 22) * sc,
      p = mfx(L, "circle", { cx: x + rnd(-6, 6) * sc, cy: y, r: rnd(3, 6) * sc, fill: DUST, "fill-opacity": 0.55 });
    sAn(
      p,
      [
        { transform: "translate(0,0) scale(.3)", opacity: 0 },
        {
          transform:
            "translate(" +
            (Math.cos(a) * d * 0.5).toFixed(1) +
            "px," +
            (Math.sin(a) * d * 0.3).toFixed(1) +
            "px) scale(1)",
          opacity: 0.9,
          offset: 0.25,
        },
        {
          transform:
            "translate(" +
            (Math.cos(a) * d).toFixed(1) +
            "px," +
            (Math.sin(a) * d * 0.5 - 4).toFixed(1) +
            "px) scale(1.8)",
          opacity: 0,
        },
      ],
      { duration: 900, delay: dl + rnd(0, 120), easing: "ease-out" },
    );
    sRm(p, dl + 1100);
  }
}
function stChips(L, x, y, n, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  for (var i = 0; i < n; i++) {
    var a = rnd(-3.0, -0.15),
      d = rnd(12, 30) * sc,
      s = rnd(1.4, 2.8) * sc,
      c = mfx(L, "rect", {
        x: x - s / 2,
        y: y - s / 2,
        width: s,
        height: s,
        fill: i % 2 ? STG : STL,
        stroke: STD,
        "stroke-width": 0.3,
      });
    sAn(
      c,
      [
        { transform: "translate(0,0) rotate(0)", opacity: 1 },
        {
          transform:
            "translate(" + (Math.cos(a) * d).toFixed(1) + "px," + (Math.sin(a) * d).toFixed(1) + "px) rotate(200deg)",
          opacity: 1,
          offset: 0.45,
        },
        {
          transform:
            "translate(" +
            (Math.cos(a) * d * 1.3).toFixed(1) +
            "px," +
            (Math.sin(a) * d * 0.5 + 12 * sc).toFixed(1) +
            "px) rotate(400deg)",
          opacity: 0,
        },
      ],
      { duration: 900, delay: dl, easing: "cubic-bezier(.2,.7,.4,1)" },
    );
    sRm(c, dl + 1000);
  }
}
function stBlocks(L, x, y, dl, sc, col) {
  sc = sc || 1;
  dl = dl || 0;
  var g = mfx(L, "g", {}),
    bw = 7 * sc,
    bh = 4.2 * sc,
    rows = [[-1.5, -0.5, 0.5], [-1, 0], [-0.5]],
    k = 0;
  rows.forEach(function (r, ri) {
    r.forEach(function (cx) {
      var bx = x + cx * bw - bw / 2 + bw / 2,
        by = y - ri * bh - bh,
        b = mfx(g, "rect", {
          x: bx - bw / 2,
          y: by,
          width: bw - 0.6,
          height: bh - 0.5,
          rx: 0.6,
          fill: ri === 2 && col ? col : k % 2 ? STG : "#9c9384",
          stroke: STD,
          "stroke-width": 0.5,
        });
      sAn(
        b,
        [
          { transform: "translateY(" + -34 * sc + "px)", opacity: 0 },
          { transform: "translateY(" + -30 * sc + "px)", opacity: 1, offset: 0.2 },
          { transform: "translateY(0)", opacity: 1, offset: 0.5 },
          { transform: "translateY(0)", opacity: 1, offset: 0.9 },
          { transform: "translateY(0)", opacity: 0 },
        ],
        { duration: 2600, delay: dl + k * 130, easing: "ease-in" },
      );
      k++;
    });
  });
  stDust(L, x, y + 1, 7, dl + 500, sc);
  stDust(L, x, y + 1, 5, dl + k * 130 + 300, sc * 0.8);
  sRm(g, dl + k * 130 + 2700);
  return g;
}
/* a straight-edged line through points */
function stLineD(pts) {
  return pts
    .map(function (q, i) {
      return (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1);
    })
    .join(" ");
}
/* the sea stretches of one road, as straight pieces that reach the shore (half way to the land space either side) */
function stDeckD(pts, sea) {
  var out = [],
    n = pts.length,
    i = 0,
    mid = function (a, b) {
      return [(pts[a][0] + pts[b][0]) / 2, (pts[a][1] + pts[b][1]) / 2];
    };
  while (i < n) {
    if (!sea[i]) {
      i++;
      continue;
    }
    var a = i;
    while (i < n && sea[i]) i++;
    var run = [];
    run.push(a > 0 ? mid(a - 1, a) : pts[a]);
    for (var q = a; q < i; q++) run.push(pts[q]);
    run.push(i < n ? mid(i - 1, i) : pts[i - 1]);
    out.push(stLineD(run));
  }
  return out.join(" ");
}
/* all the roads of one kingdom as ONE shape per layer: a stone pontoon bridge (stone floats under the sea stretches, an
   owner-colour outline, a grey stone slab with joints). Every road is a piece of the same path, so where roads meet there
   is no doubled-up overlap. chains = [{ pts, sea }]. Returns the paths. */
function stRoadPts(g, chains, col) {
  var out = [],
    P = function (d, c, w, dash, cap) {
      if (!d) return null;
      var e = mfx(g, "path", {
        d: d,
        fill: "none",
        stroke: c,
        "stroke-width": w,
        "stroke-linecap": cap || "round",
        "stroke-linejoin": "round",
      });
      if (dash) e.setAttribute("stroke-dasharray", dash);
      out.push(e);
      return e;
    };
  chains = chains.filter(function (c) {
    return c.pts.length > 1;
  });
  if (!chains.length) return out;
  var deck = chains
      .map(function (c) {
        return stDeckD(c.pts, c.sea);
      })
      .join(" "),
    road = chains
      .map(function (c) {
        return stLineD(c.pts);
      })
      .join(" ");
  if (deck.replace(/\s/g, "")) {
    P(deck, "#3f3b33", 13.4, "4.4 4.2", "butt");
    P(deck, "#8d8577", 12, "4.4 4.2", "butt");
  }
  P(road, col || "#ffd877", 10);
  P(road, "#8d8577", 7);
  P(road, "#6f685a", 7, "0.7 3.3", "butt");
  P(road, "#cfc6b4", 1.6, "3 2.6", "butt");
  return out;
}
/* chains of road edges: each chain runs between junctions / ends, as a list of space ids */
function stRoadChains(E) {
  var adj = {},
    used = {},
    chains = [];
  E.forEach(function (e) {
    (adj[e[0]] = adj[e[0]] || []).push(e[1]);
    (adj[e[1]] = adj[e[1]] || []).push(e[0]);
  });
  var key = function (a, b) {
    return a < b ? a + "-" + b : b + "-" + a;
  };
  function walk(a, b) {
    var ch = [a, b];
    used[key(a, b)] = 1;
    var prev = a,
      cur = b;
    while (adj[cur].length === 2) {
      var nx = adj[cur][0] === prev ? adj[cur][1] : adj[cur][0];
      if (used[key(cur, nx)]) break;
      used[key(cur, nx)] = 1;
      ch.push(nx);
      prev = cur;
      cur = nx;
    }
    return ch;
  }
  Object.keys(adj).forEach(function (n) {
    n = +n;
    if (adj[n].length === 2) return;
    adj[n].forEach(function (m) {
      if (!used[key(n, m)]) chains.push(walk(n, m));
    });
  });
  /* anything left over is a loop: draw it once */
  E.forEach(function (e) {
    if (!used[key(e[0], e[1])]) chains.push(walk(e[0], e[1]));
  });
  return chains;
}
/* roads (a list of space-id chains) as one see-through shape */
function stRoadLine(g, lists, col) {
  if (lists.length && typeof lists[0] === "number") lists = [lists];
  var chains = lists.map(function (list) {
      var cs = list.filter(function (n) {
        return !!cells[n];
      });
      return {
        pts: cs.map(function (n) {
          return cells[n].p;
        }),
        sea: cs.map(function (n) {
          return !!cells[n].sea;
        }),
      };
    }),
    inner = mfx(g, "g", { opacity: 0.65 });
  return { g: inner, paths: stRoadPts(inner, chains, col) };
}
/* roads live on their own layer under the tokens and the effects */
function roadLayer() {
  var g = document.getElementById("roadlayer");
  if (g && g.isConnected) return g;
  var ref = (typeof tokG !== "undefined" && tokG) || document.getElementById("pfx"); /* under the units */
  if (!ref || !ref.parentNode) return null;
  g = el("g", { id: "roadlayer", "pointer-events": "none" });
  ref.parentNode.insertBefore(g, ref);
  return g;
}
var ROADSIG = "";
function drawRoads() {
  var g = roadLayer();
  if (!g || !G) return;
  var f = G.fx,
    parts = [],
    work = [];
  if (f && f.roads)
    seatKs().forEach(function (k) {
      var vis = stRoadChains(f.roads[k] || []).filter(function (ch) {
        return !ch.every(function (n) {
          return fogged(n);
        });
      });
      if (!vis.length) return;
      parts.push(
        k +
          ":" +
          vis
            .map(function (c) {
              return c.join(",");
            })
            .join(";"),
      );
      work.push([k, vis]);
    });
  var sig = parts.join("|");
  if (sig === ROADSIG && (sig ? g.childNodes.length : true)) return;
  ROADSIG = sig;
  g.innerHTML = "";
  work.forEach(function (w) {
    var wg = el("g", { class: "proad" }, g);
    stRoadLine(wg, w[1], (PAL[FC[w[0]]] || PAL[0]).c);
  });
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      drawRoads();
    } catch (e) {}
    return r;
  };
})();
function stRoadDur(len) {
  return Math.max(900, Math.min(3200, len * 11));
}
/* hammers pound the road into place, working outward from the capital to the end of the road */
function stHammers(g, p0, len, dl, dur) {
  var N = Math.max(6, Math.round(dur / 120));
  [-1, 1].forEach(function (side, hi) {
    var h = mfx(g, "g", { opacity: 0 }),
      t = el("text", { x: 0, y: 4, "text-anchor": "middle", style: "font-size:14px" }, h);
    t.textContent = "\ud83d\udd28";
    var kf = [];
    for (var i = 0; i <= N; i++) {
      var f = i / N,
        pt;
      try {
        pt = p0.getPointAtLength(len * Math.min(1, f + (hi ? 0.04 : 0)));
      } catch (e) {
        return;
      }
      kf.push({
        transform:
          "translate(" +
          (pt.x + side * 5).toFixed(1) +
          "px," +
          (pt.y - 9).toFixed(1) +
          "px) rotate(" +
          ((i + hi) % 2 ? 20 : -55) +
          "deg)",
        opacity: 1,
        offset: f,
      });
      if (i % 3 === hi) stDust(g, pt.x, pt.y, 1, dl + f * dur, 0.35);
    }
    kf[kf.length - 1].opacity = 0;
    sAn(h, kf, { duration: dur + 150, delay: dl, easing: "linear" });
    sRm(h, dl + dur + 400);
  });
}
function stRoad(L, path, dl, perm, col) {
  /* build outward from the capital */
  var last = cells[path[path.length - 1]];
  if (last && last.cap && !(cells[path[0]] && cells[path[0]].cap)) path = path.slice().reverse();
  var g = mfx(L, "g", {}),
    r = stRoadLine(g, path, col),
    total = 0;
  if (!perm) {
    var big = null,
      bigLen = 0;
    r.paths.forEach(function (e) {
      var len = 0;
      try {
        len = e.getTotalLength();
      } catch (x) {}
      if (len > bigLen) {
        bigLen = len;
        big = e;
      }
      total = Math.max(total, len);
      var da = e.getAttribute("stroke-dasharray"),
        dur = stRoadDur(len);
      e.setAttribute("stroke-dasharray", len + " " + len);
      sAn(e, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], {
        duration: dur,
        delay: dl || 0,
        easing: "linear",
        fill: "backwards",
      });
      setTimeout(
        function () {
          if (da) e.setAttribute("stroke-dasharray", da);
          else e.removeAttribute("stroke-dasharray");
        },
        (dl || 0) + dur + 20,
      );
    });
    if (big && !reduceMo()) stHammers(g, big, bigLen, dl || 0, stRoadDur(bigLen));
    var end = cells[path[path.length - 1]];
    if (end) stDust(L, end.p[0], end.p[1], 3, (dl || 0) + stRoadDur(total), 0.6);
    var span = (dl || 0) + stRoadDur(total);
    sAn(g, [{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: span + 1600 });
    sRm(g, span + 1700);
  }
  return g;
}
function stRing(L, x, y, R, col, w, dash, cls) {
  var e = mfx(L, "ellipse", {
    cx: x,
    cy: y,
    rx: R,
    ry: R * 0.5,
    fill: "none",
    stroke: col,
    "stroke-width": w,
    "stroke-dasharray": dash || "",
  });
  if (cls) e.setAttribute("class", cls);
  return e;
}
function stWireP(x, y, R) {
  var d = "";
  for (var i = 0; i <= 28; i++) {
    var a = (i / 28) * 6.283,
      r = R + (i % 2 ? 2.2 : -1.2);
    d += (i ? "L" : "M") + (x + Math.cos(a) * r).toFixed(1) + " " + (y + Math.sin(a) * r * 0.5).toFixed(1);
  }
  return d;
}
function stTrenchFx(L, x, y, dl, sc) {
  sc = sc || 1;
  var r = stRing(L, x, y + 4 * sc, 20 * sc, "#3a2a18", 3.2 * sc, "5 2");
  r.setAttribute("stroke-dasharray", (140 * sc).toFixed(0));
  sAn(
    r,
    [
      { strokeDashoffset: 140 * sc, opacity: 1 },
      { strokeDashoffset: 0, opacity: 1, offset: 0.45 },
      { strokeDashoffset: 0, opacity: 1, offset: 0.85 },
      { opacity: 0 },
    ],
    { duration: 2400, delay: dl || 0 },
  );
  sRm(r, (dl || 0) + 2500);
  for (var i = 0; i < 6; i++) {
    var a = (i / 6) * 6.283;
    stDust(L, x + Math.cos(a) * 20 * sc, y + 4 * sc + Math.sin(a) * 10 * sc, 2, (dl || 0) + i * 150, 0.6 * sc);
  }
}
function stWireFx(L, x, y, dl, sc) {
  sc = sc || 1;
  var p = mfx(L, "path", {
    d: stWireP(x, y + 3 * sc, 18 * sc),
    fill: "none",
    stroke: "#c9ccd2",
    "stroke-width": 1.1 * sc,
  });
  var Ln = 200;
  try {
    Ln = p.getTotalLength();
  } catch (e) {}
  p.setAttribute("stroke-dasharray", Ln);
  sAn(
    p,
    [
      { strokeDashoffset: Ln, opacity: 1 },
      { strokeDashoffset: 0, opacity: 1, offset: 0.5 },
      { strokeDashoffset: 0, opacity: 1, offset: 0.85 },
      { opacity: 0 },
    ],
    { duration: 2300, delay: dl || 0 },
  );
  sRm(p, (dl || 0) + 2400);
  for (var i = 0; i < 5; i++)
    sTwinkle(L, x + rnd(-18, 18) * sc, y + rnd(-6, 10) * sc, 2.4 * sc, (dl || 0) + 600 + i * 120, "#e8ecf2");
}
function stShieldP(x, y, s) {
  return (
    "M" +
    x +
    " " +
    (y - 11 * s) +
    " L" +
    (x + 9 * s) +
    " " +
    (y - 7 * s) +
    " L" +
    (x + 8 * s) +
    " " +
    (y + 3 * s) +
    " Q" +
    x +
    " " +
    (y + 12 * s) +
    " " +
    (x - 8 * s) +
    " " +
    (y + 3 * s) +
    " L" +
    (x - 9 * s) +
    " " +
    (y - 7 * s) +
    " Z"
  );
}
function stWallFx(L, x, y, dl, sc, txt) {
  sc = sc || 1;
  dl = dl || 0;
  var g = mfx(L, "g", {}),
    sh = mfx(g, "path", { d: stShieldP(x, y - 6 * sc, sc), fill: "#9c9384", stroke: STD, "stroke-width": 1.2 * sc });
  mfx(g, "path", {
    d:
      "M" +
      (x - 6 * sc) +
      " " +
      (y - 10 * sc) +
      " L" +
      (x + 6 * sc) +
      " " +
      (y - 10 * sc) +
      " M" +
      (x - 7 * sc) +
      " " +
      (y - 5 * sc) +
      " L" +
      (x + 7 * sc) +
      " " +
      (y - 5 * sc) +
      " M" +
      x +
      " " +
      (y - 15 * sc) +
      " L" +
      x +
      " " +
      (y - 10 * sc) +
      " M" +
      (x - 3 * sc) +
      " " +
      (y - 10 * sc) +
      " L" +
      (x - 3 * sc) +
      " " +
      (y - 5 * sc) +
      " M" +
      (x + 3 * sc) +
      " " +
      (y - 10 * sc) +
      " L" +
      (x + 3 * sc) +
      " " +
      (y - 5 * sc),
    stroke: STD,
    "stroke-width": 0.6 * sc,
    fill: "none",
  });
  g.style.transformBox = "fill-box";
  g.style.transformOrigin = "center";
  sAn(
    g,
    [
      { transform: "translateY(-20px) scale(1.6)", opacity: 0 },
      { transform: "translateY(0) scale(1)", opacity: 1, offset: 0.18, easing: "ease-out" },
      { transform: "scale(1)", opacity: 1, offset: 0.8 },
      { transform: "scale(1)", opacity: 0 },
    ],
    { duration: 2200, delay: dl, easing: "ease-in" },
  );
  stDust(L, x, y + 4 * sc, 6, dl + 380, sc);
  if (txt) {
    var t = mfx(
      L,
      "text",
      {
        x: x + 12 * sc,
        y: y - 14 * sc,
        "text-anchor": "middle",
        style:
          "font:900 " +
          (9 * sc).toFixed(1) +
          "px Cinzel,Georgia,serif;fill:#fff;paint-order:stroke;stroke:" +
          STONEC +
          ";stroke-width:" +
          (2 * sc).toFixed(1) +
          "px",
      },
      txt,
    );
    sAn(
      t,
      [
        { transform: "translateY(4px)", opacity: 0 },
        { transform: "translateY(4px)", opacity: 0, offset: 0.2 },
        { transform: "translateY(0)", opacity: 1, offset: 0.35 },
        { opacity: 1, offset: 0.8 },
        { transform: "translateY(-6px)", opacity: 0 },
      ],
      { duration: 2200, delay: dl },
    );
    sRm(t, dl + 2300);
  }
  sRm(g, dl + 2300);
  return g;
}
function stTowerFx(L, x, y, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  var g = mfx(L, "g", {}),
    tw = mfx(g, "rect", {
      x: x - 3 * sc,
      y: y - 20 * sc,
      width: 6 * sc,
      height: 20 * sc,
      fill: "#9c9384",
      stroke: STD,
      "stroke-width": 0.7,
    }),
    top = mfx(g, "rect", {
      x: x - 4.5 * sc,
      y: y - 23 * sc,
      width: 9 * sc,
      height: 4 * sc,
      fill: STG,
      stroke: STD,
      "stroke-width": 0.7,
    });
  tw.style.transformOrigin = "50% 100%";
  top.style.transformOrigin = "50% 100%";
  [tw, top].forEach(function (e, i) {
    sAn(
      e,
      [
        { transform: "scaleY(0)" + (i ? " translateY(20px)" : ""), opacity: 1 },
        { transform: "scaleY(1)", opacity: 1, offset: 0.2 },
        { transform: "scaleY(1)", opacity: 1, offset: 0.85 },
        { opacity: 0 },
      ],
      { duration: 2800, delay: dl, easing: "ease-out" },
    );
  });
  var lt = mfx(g, "circle", { cx: x, cy: y - 21 * sc, r: 2 * sc, fill: "#fff6c8" });
  sAn(
    lt,
    [
      { opacity: 0 },
      { opacity: 0, offset: 0.2 },
      { opacity: 1, offset: 0.3 },
      { opacity: 1, offset: 0.85 },
      { opacity: 0 },
    ],
    { duration: 2800, delay: dl },
  );
  for (var i = 0; i < 3; i++) sPulse(L, x, y, 40 * sc, dl + 600 + i * 380, "#fff4c2", 1400, 1.4 * sc);
  stDust(L, x, y, 5, dl + 100, sc);
  sRm(g, dl + 2900);
}
function stOilFx(L, x, y, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  var c = mfx(
    L,
    "text",
    { x: x + 6 * sc, y: y - 20 * sc, "text-anchor": "middle", style: "font-size:" + (13 * sc).toFixed(0) + "px" },
    "🪣",
  );
  sAn(
    c,
    [
      { transform: "translateY(-8px) rotate(0)", opacity: 0 },
      { transform: "rotate(0)", opacity: 1, offset: 0.15 },
      { transform: "rotate(-70deg)", opacity: 1, offset: 0.35 },
      { transform: "rotate(-70deg)", opacity: 1, offset: 0.8 },
      { opacity: 0 },
    ],
    { duration: 2200, delay: dl },
  );
  sRm(c, dl + 2300);
  for (var i = 0; i < 12; i++) {
    var dx = rnd(-6, 6) * sc,
      d = mfx(L, "ellipse", {
        cx: x + dx,
        cy: y - 16 * sc,
        rx: 1.4 * sc,
        ry: 2.4 * sc,
        fill: i % 3 ? "#e67e22" : "#5a2a08",
      });
    sAn(
      d,
      [
        { transform: "translateY(0)", opacity: 0 },
        { transform: "translateY(0)", opacity: 1, offset: 0.1 },
        { transform: "translateY(" + (20 * sc).toFixed(1) + "px)", opacity: 1, offset: 0.85 },
        { transform: "translateY(" + (22 * sc).toFixed(1) + "px) scale(2,.4)", opacity: 0 },
      ],
      { duration: 700, delay: dl + 600 + i * 70, easing: "ease-in" },
    );
    sRm(d, dl + 1500 + i * 70);
  }
  for (var k = 0; k < 5; k++) {
    var st = mfx(L, "circle", { cx: x + rnd(-8, 8) * sc, cy: y, r: 3 * sc, fill: "#e8e2d6", "fill-opacity": 0.5 });
    sAn(
      st,
      [
        { transform: "translateY(0) scale(.4)", opacity: 0 },
        { transform: "translateY(-6px) scale(1)", opacity: 0.8, offset: 0.4 },
        { transform: "translateY(-18px) scale(1.8)", opacity: 0 },
      ],
      { duration: 1200, delay: dl + 1000 + k * 150 },
    );
    sRm(st, dl + 2400 + k * 150);
  }
}
function stPickFx(L, x, y, dl, sc) {
  sc = sc || 1;
  dl = dl || 0;
  var r = mfx(L, "path", {
    d:
      "M" +
      (x - 12 * sc) +
      " " +
      (y + 4 * sc) +
      " L" +
      (x - 8 * sc) +
      " " +
      (y - 6 * sc) +
      " L" +
      (x + 2 * sc) +
      " " +
      (y - 10 * sc) +
      " L" +
      (x + 11 * sc) +
      " " +
      (y - 3 * sc) +
      " L" +
      (x + 12 * sc) +
      " " +
      (y + 4 * sc) +
      " Z",
    fill: "#7d7568",
    stroke: STD,
    "stroke-width": 0.8,
  });
  sAn(r, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], {
    duration: 2600,
    delay: dl,
  });
  sRm(r, dl + 2700);
  var p = mfx(
    L,
    "text",
    { x: x + 14 * sc, y: y - 14 * sc, "text-anchor": "middle", style: "font-size:" + (14 * sc).toFixed(0) + "px" },
    "⛏️",
  );
  for (var i = 0; i < 3; i++) {
    sAn(
      p,
      [
        { transform: "rotate(40deg)", opacity: 1 },
        { transform: "rotate(-35deg)", opacity: 1, offset: 0.6 },
        { transform: "rotate(40deg)", opacity: 1 },
      ],
      { duration: 330, delay: dl + i * 360, fill: "none" },
    );
    stChips(L, x + 4 * sc, y - 6 * sc, 6, dl + i * 360 + 200, sc);
  }
  sAn(
    p,
    [
      { opacity: 0 },
      { opacity: 1, offset: 0.08 },
      { opacity: 1, offset: 0.5 },
      { opacity: 0, offset: 0.6 },
      { opacity: 0 },
    ],
    { duration: 2600, delay: dl },
  );
  sRm(p, dl + 2700);
  stDust(L, x, y + 4 * sc, 6, dl + 1100, sc);
}
function stMoundFx(L, x, y, dl, sc, ic) {
  sc = sc || 1;
  dl = dl || 0;
  var m = mfx(L, "path", {
    d:
      "M" +
      (x - 16 * sc) +
      " " +
      (y + 8 * sc) +
      " Q" +
      x +
      " " +
      (y - 2 * sc) +
      " " +
      (x + 16 * sc) +
      " " +
      (y + 8 * sc) +
      " Z",
    fill: "#6b4a24",
    stroke: "#3a2a18",
    "stroke-width": 0.8,
  });
  m.style.transformOrigin = "50% 100%";
  sAn(
    m,
    [
      { transform: "scaleY(0)", opacity: 1 },
      { transform: "scaleY(1)", opacity: 1, offset: 0.25 },
      { transform: "scaleY(1)", opacity: 1, offset: 0.8 },
      { opacity: 0 },
    ],
    { duration: 2400, delay: dl },
  );
  sRm(m, dl + 2500);
  if (ic) {
    var t = mfx(
      L,
      "text",
      { x: x + 12 * sc, y: y - 6 * sc, "text-anchor": "middle", style: "font-size:" + (11 * sc).toFixed(0) + "px" },
      ic,
    );
    sAn(
      t,
      [
        { transform: "rotate(-30deg)", opacity: 0 },
        { transform: "rotate(25deg)", opacity: 1, offset: 0.2 },
        { transform: "rotate(-20deg)", opacity: 1, offset: 0.4 },
        { transform: "rotate(20deg)", opacity: 1, offset: 0.6 },
        { opacity: 0 },
      ],
      { duration: 1800, delay: dl },
    );
    sRm(t, dl + 1900);
  }
  stDust(L, x, y + 6 * sc, 6, dl + 200, sc);
}
function stPillar(L, x, y, dl, col) {
  var g = mfx(L, "g", {});
  mfx(g, "rect", {
    x: x - 2.2,
    y: y - 9,
    width: 4.4,
    height: 9,
    rx: 0.8,
    fill: "#9c9384",
    stroke: STD,
    "stroke-width": 0.6,
  });
  mfx(g, "path", {
    d: "M" + (x + 2.2) + " " + (y - 9) + " L" + (x + 9) + " " + (y - 7) + " L" + (x + 2.2) + " " + (y - 5) + " Z",
    fill: col || STONEC,
    stroke: "#1b1206",
    "stroke-width": 0.5,
  });
  g.style.transformBox = "fill-box";
  g.style.transformOrigin = "50% 100%";
  sAn(
    g,
    [
      { transform: "scaleY(0)", opacity: 1 },
      { transform: "scaleY(1.15)", opacity: 1, offset: 0.15 },
      { transform: "scaleY(1)", opacity: 1, offset: 0.25 },
      { transform: "scaleY(1)", opacity: 1, offset: 0.85 },
      { opacity: 0 },
    ],
    { duration: 2400, delay: dl || 0, easing: "ease-out" },
  );
  stDust(L, x, y, 4, (dl || 0) + 150, 0.7);
  sRm(g, (dl || 0) + 2500);
}
function stArrow(L, a, b, dl, col) {
  var ln = sLine(L, a, b, col || "#e8d9b8", 2, 0.9),
    d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  ln.setAttribute("stroke-dasharray", d);
  sAn(
    ln,
    [
      { strokeDashoffset: d, opacity: 1 },
      { strokeDashoffset: 0, opacity: 1, offset: 0.5 },
      { strokeDashoffset: -d, opacity: 0 },
    ],
    { duration: 900, delay: dl || 0, easing: "ease-in-out" },
  );
  sRm(ln, (dl || 0) + 1000);
}

function stoneSpecial(fx) {
  var cid = fx && fx.cid;
  if (!cid || cid.indexOf("stone-") !== 0 || !G) return;
  var L = pfxTop() || polLayer();
  if (!L) return;
  var q = fx.q || {},
    x = fx.x || {},
    me = sHome(fx.k),
    kc = F[fx.k] ? F[fx.k].c : STONEC;
  function each(list, fn) {
    (list || []).forEach(function (n, i) {
      var p = sP(n);
      if (p) fn(p, i, n);
    });
  }
  if (cid === "stone-master-builder") {
    var p = sP(q.st_own !== undefined ? q.st_own : homeIdx(fx.k));
    if (p) {
      magicCircle(L, p[0], p[1] + 4, 15, 0, 2200, STONEC, 1);
      stBlocks(L, p[0], p[1] + 4, 150, 1.2, kc);
    }
  }
  if (cid === "stone-stone-roads")
    (x.paths || []).forEach(function (pt, i) {
      if (
        pt.every(function (n) {
          return !fogged(n);
        })
      )
        stRoad(roadLayer() || L, pt, i * 200, false, kc);
    });
  if (cid === "stone-trench-line")
    stCasCells(fx.k)
      .slice(0, 8)
      .forEach(function (n, i) {
        var s = sP(n);
        if (s) stTrenchFx(L, s[0], s[1], i * 150, 1);
      });
  if (cid === "stone-garrison")
    each(x.at || fx.at, function (p, i) {
      var b = bannerG(L, p[0] + 9, p[1] + 2, kc);
      b.style.transformBox = "fill-box";
      b.style.transformOrigin = "50% 100%";
      sAn(
        b,
        [
          { transform: "scaleY(0)", opacity: 0 },
          { transform: "scaleY(1.1)", opacity: 1, offset: 0.2 },
          { transform: "scaleY(1)", opacity: 1, offset: 0.8 },
          { opacity: 0 },
        ],
        { duration: 2400, delay: i * 150 },
      );
      sRm(b, i * 150 + 2500);
      stWallFx(L, p[0], p[1], i * 150, 0.8);
    });
  if (cid === "stone-annexation")
    each(fx.at, function (p, i) {
      stPillar(L, p[0], p[1] + 4, i * 120, kc);
    });
  if (cid === "stone-reinforced-walls")
    each(fx.at, function (p, i) {
      stWallFx(L, p[0], p[1], i * 140, 1.1, "+2");
    });
  if (cid === "stone-muster") {
    var c = sP(q.st_cas);
    if (c) {
      stWallFx(L, c[0], c[1], 0, 1);
      (x.src || []).forEach(function (n, i) {
        var s = sP(n);
        if (s) stArrow(L, s, c, 200 + i * 120, kc);
      });
    }
  }
  if (cid === "stone-unyielding") {
    (fx.at && fx.at.length ? fx.at : []).forEach(function (n) {
      var s = sP(n);
      if (s) {
        stWallFx(L, s[0], s[1], 0, 1.4);
        stChips(L, s[0], s[1] - 8, 12, 250, 1.2);
      }
    });
    var vc = q.vic && cardById(q.vic),
      vd = vc && deckById(vc.deck);
    ctrFx(
      0,
      0,
      function (L2) {
        counterFx(L2, 0, 0, 0, 1.3, vd && vd.color);
        stWallFx(L2, 0, 4, 700, 2.2);
      },
      2600,
      60,
    );
  }
  if (cid === "stone-dig-in")
    each(fx.at, function (p, i) {
      if (i < 8) stMoundFx(L, p[0], p[1] + 6, i * 120, 1, "🪏");
    });
  if (cid === "stone-watchtowers")
    each(fx.at, function (p, i) {
      stTowerFx(L, p[0], p[1] + 4, i * 200, 1);
    });
  if (cid === "stone-toll-gates" && me)
    each(fx.at, function (p, i) {
      stWallFx(L, p[0], p[1], i * 120, 0.8);
      coinFlight(L, p, me, 2, 300 + i * 150);
    });
  if (cid === "stone-boiling-oil")
    each(fx.at, function (p, i) {
      stOilFx(L, p[0], p[1], i * 150, 1);
    });
  if (cid === "stone-high-ground")
    each(fx.at, function (p, i) {
      stTowerFx(L, p[0], p[1] + 4, i * 150, 0.8);
      eyeFx(L, p[0], p[1] - 32, i * 150 + 500, "#f5d77a");
    });
  if (cid === "stone-quarry" && me)
    ctrFx(
      me[0],
      me[1] - 18,
      function (L2) {
        stPickFx(L2, me[0], me[1] - 14, 0, 1.6);
        setTimeout(function () {
          var c1 = cardG(L2, me[0], me[1] - 20, STONEC);
          flyArc(c1, [me[0], me[1] - 20], [me[0] - 16, me[1] + 30], 900, 0, 24, -200);
          var c2 = cardG(L2, me[0], me[1] - 20, STONEC);
          flyArc(c2, [me[0], me[1] - 20], [me[0] + 16, me[1] + 30], 900, 150, 24, 200);
        }, 1200);
      },
      3000,
      60,
    );
  if (cid === "stone-razorwire")
    stCasCells(fx.k)
      .slice(0, 8)
      .forEach(function (n, i) {
        var s = sP(n);
        if (s) stWireFx(L, s[0], s[1], i * 150, 1);
      });
  if (cid === "stone-entrench") {
    var e = sP(q.st_grp);
    if (e) {
      stMoundFx(L, e[0], e[1] + 6, 0, 1.2, "🪨");
      stWallFx(L, e[0], e[1] - 4, 500, 0.9);
    }
  }
}
/* lasting markers */
function stonePers(L, W, f) {
  seatKs().forEach(function (k) {
    if (f.trench && f.trench[k] === G.turn)
      stCasCells(k).forEach(function (n) {
        if (fogged(n)) return;
        W("str|" + k + "|" + n, function () {
          var p = cells[n].p,
            g = mfx(L, "g", { class: "pbadge" });
          stRing(g, p[0], p[1] + 4, 20, "#3a2a18", 2.4, "5 2");
          return g;
        });
      });
    if (f.razor && f.razor[k] === G.turn)
      stCasCells(k).forEach(function (n) {
        if (fogged(n)) return;
        W("swi|" + k + "|" + n, function () {
          var p = cells[n].p,
            g = mfx(L, "g", { class: "pbadge" });
          mfx(g, "path", {
            d: stWireP(p[0], p[1] + 3, 17),
            fill: "none",
            stroke: "#c9ccd2",
            "stroke-width": 0.9,
            "stroke-opacity": 0.85,
          });
          return g;
        });
      });
    if (f.walls && f.walls[k] === G.turn)
      stCasCells(k).forEach(function (n) {
        if (fogged(n)) return;
        W("swl|" + k + "|" + n, function () {
          var p = cells[n].p;
          return emojiBadge(L, p[0] - 16, p[1] + 10, "🧱");
        });
      });
    if (f.hg && f.hg[k] === G.turn)
      stCasCells(k).forEach(function (n) {
        if (fogged(n)) return;
        W("shg|" + k + "|" + n, function () {
          var p = cells[n].p;
          return emojiBadge(L, p[0] + 16, p[1] + 10, "🏹");
        });
      });
    if (f.garr && f.garr[k] === G.turn)
      G.units.forEach(function (u) {
        if (u.dead || u.owner !== k || u.def !== "fort" || fogged(u.at)) return;
        W("sga|" + u.at + "|" + k, function () {
          var p = cells[u.at].p;
          return bannerG(L, p[0] + 9, p[1] - 2, F[k] ? F[k].c : STONEC);
        });
      });
    if (f.dig && f.dig[k] === G.turn) {
      var seen = {};
      G.units.forEach(function (u) {
        if (u.dead || u.owner !== k || isCastle(u) || seen[u.at] || fogged(u.at) || hidU(u)) return;
        seen[u.at] = 1;
        W("sdg|" + u.at + "|" + k, function () {
          var c = grpCenter(u.at, k);
          return c ? emojiBadge(L, c[0] - 16, c[1] - 20, "🪏") : null;
        });
      });
    }
    if (f.oil && f.oil[k] === G.turn)
      G.units.forEach(function (u) {
        if (u.dead || baseId(u) !== "siege" || !foe(k, u.owner) || fogged(u.at) || hidU(u)) return;
        W("soil|" + u.at + "|" + u.owner, function () {
          var c = grpCenter(u.at, u.owner);
          return c ? emojiBadge(L, c[0] + 16, c[1] - 20, "🔥") : null;
        });
      });
  });
  var se = {};
  G.units.forEach(function (u) {
    if (
      u.dead ||
      u.entr === undefined ||
      (u.mv && u.mv.s > u.entr) ||
      fogged(u.at) ||
      hidU(u) ||
      se[u.at + "|" + u.owner]
    )
      return;
    se[u.at + "|" + u.owner] = 1;
    W("sen|" + u.at + "|" + u.owner, function () {
      var c = grpCenter(u.at, u.owner);
      return c ? emojiBadge(L, c[0] - 16, c[1] + 10, "🪨") : null;
    });
  });
}
/* deck draw ("Hewn from stone") and discard ("Crumble") */
var STONEKF = [
  { opacity: 0 },
  { opacity: 0, offset: 0.7 },
  { opacity: 1, transform: "scale(1.04)", filter: "grayscale(.8) brightness(1.3)", offset: 0.76, easing: "ease-out" },
  { opacity: 1, transform: "none", filter: "none" },
];
/* the crack pattern: crack lines and the pieces they cut the card into (fractions of width/height) */
var STCR = [
  [
    [0.5, 0],
    [0.42, 0.3],
    [0.58, 0.55],
    [0.515, 0.775],
    [0.45, 1],
  ],
  [
    [0.42, 0.3],
    [0, 0.38],
  ],
  [
    [0.58, 0.55],
    [1, 0.48],
  ],
  [
    [0.515, 0.775],
    [0, 0.8],
  ],
];
var STPC = [
  [
    [0, 0],
    [0.5, 0],
    [0.42, 0.3],
    [0, 0.38],
  ],
  [
    [0.5, 0],
    [1, 0],
    [1, 0.48],
    [0.58, 0.55],
    [0.42, 0.3],
  ],
  [
    [0, 0.38],
    [0.42, 0.3],
    [0.58, 0.55],
    [0.515, 0.775],
    [0, 0.8],
  ],
  [
    [0, 0.8],
    [0.515, 0.775],
    [0.45, 1],
    [0, 1],
  ],
  [
    [0.58, 0.55],
    [1, 0.48],
    [1, 1],
    [0.45, 1],
    [0.515, 0.775],
  ],
];
function stCrackSvg(L, W, H, t0, t1, dur, lit) {
  var ns = "http://www.w3.org/2000/svg",
    sv = document.createElementNS(ns, "svg");
  sv.setAttribute("width", W);
  sv.setAttribute("height", H);
  sv.style.cssText = "position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:6";
  L.appendChild(sv);
  STCR.forEach(function (c, i) {
    var d = c
      .map(function (p, k) {
        return (k ? "L" : "M") + (p[0] * W).toFixed(1) + " " + (p[1] * H).toFixed(1);
      })
      .join(" ");
    (lit
      ? [
          ["#0d0b08", 3.2],
          ["rgba(255,240,215,.75)", 1.1],
        ]
      : [
          ["#1f1b15", 2.6],
          ["rgba(255,236,200,.25)", 0.8],
        ]
    ).forEach(function (q) {
      var pa = document.createElementNS(ns, "path");
      pa.setAttribute("d", d);
      pa.setAttribute("fill", "none");
      pa.setAttribute("stroke", q[0]);
      pa.setAttribute("stroke-width", q[1]);
      pa.setAttribute("stroke-linejoin", "round");
      sv.appendChild(pa);
      var Ln = 0;
      for (var k = 1; k < c.length; k++) Ln += Math.hypot((c[k][0] - c[k - 1][0]) * W, (c[k][1] - c[k - 1][1]) * H);
      pa.style.strokeDasharray = Ln;
      var st = t0 + (((t1 - t0) * i) / STCR.length) * 0.6;
      pa.animate(
        [
          { strokeDashoffset: Ln, opacity: 1 },
          { strokeDashoffset: Ln, opacity: 1, offset: st },
          { strokeDashoffset: 0, opacity: 1, offset: Math.min(t1 - 0.01, st + (t1 - t0) * 0.45) },
          { strokeDashoffset: 0, opacity: 1, offset: t1 - 0.005 },
          { strokeDashoffset: 0, opacity: 0, offset: t1 },
          { opacity: 0 },
        ],
        { duration: dur, easing: "linear", fill: "both" },
      );
    });
  });
  return sv;
}
function stPieceAnim(e, pc, W, H, at, dur, up) {
  var cx = 0,
    cy = 0;
  pc.forEach(function (p) {
    cx += p[0];
    cy += p[1];
  });
  cx /= pc.length;
  cy /= pc.length;
  var dx = (cx - 0.5) * W * rnd(0.7, 1.2),
    dy = up ? -(1 - cy) * H * 0.4 - rnd(10, 30) : 0,
    rot = (cx < 0.5 ? -1 : 1) * rnd(20, 70),
    fall = H * 0.9 + rnd(0, 40);
  e.style.clipPath =
    "polygon(" +
    pc
      .map(function (p) {
        return (p[0] * 100).toFixed(1) + "% " + (p[1] * 100).toFixed(1) + "%";
      })
      .join(",") +
    ")";
  e.style.transformOrigin = (cx * 100).toFixed(0) + "% " + (cy * 100).toFixed(0) + "%";
  e.animate(
    [
      { opacity: 0, transform: "none" },
      { opacity: 0, transform: "none", offset: at - 0.002 },
      { opacity: 1, transform: "none", offset: at, easing: "cubic-bezier(.2,.6,.4,1)" },
      {
        opacity: 1,
        transform:
          "translate(" +
          (dx * 0.6).toFixed(0) +
          "px," +
          dy.toFixed(0) +
          "px) rotate(" +
          (rot * 0.5).toFixed(0) +
          "deg)",
        offset: Math.min(0.97, at + 0.12),
        easing: "cubic-bezier(.5,0,.9,.6)",
      },
      {
        opacity: 0,
        transform: "translate(" + dx.toFixed(0) + "px," + fall.toFixed(0) + "px) rotate(" + rot.toFixed(0) + "deg)",
      },
    ],
    { duration: dur, easing: "linear", fill: "both" },
  );
}
function stDustAt(L, W, H, at, dur, n, yy) {
  for (var k = 0; k < n; k++) {
    var d = dfxEl(
      L,
      "ddust2",
      "left:" + rnd(0, W).toFixed(0) + "px;top:" + (yy !== undefined ? yy : rnd(0.2, 0.9) * H).toFixed(0) + "px",
    );
    d.animate(
      [
        { opacity: 0, transform: "translate(-50%,-50%) scale(.3)" },
        { opacity: 0, offset: at },
        {
          opacity: 0.85,
          transform: "translate(-50%,-50%) scale(1)",
          offset: Math.min(0.98, at + 0.06),
          easing: "ease-out",
        },
        {
          opacity: 0,
          transform:
            "translate(calc(-50% + " +
            rnd(-30, 30).toFixed(0) +
            "px),calc(-50% - " +
            rnd(6, 26).toFixed(0) +
            "px)) scale(2.2)",
          offset: Math.min(1, at + 0.4),
        },
        { opacity: 0 },
      ],
      { duration: dur, easing: "linear", fill: "both" },
    );
  }
}
/* draw ("Chiselled"): a hammer and chisel tap their way round the card's outline in a stone slab, sparks fly, then the slab falls away */
function stoneDrawFx(L, W, H, dur) {
  var A0 = 0.08,
    A1 = 0.66,
    BR = 0.7,
    m = Math.max(6, W * 0.07),
    sl = dfxEl(
      L,
      "dstone",
      "left:" + -m + "px;top:" + -m + "px;width:" + (W + 2 * m) + "px;height:" + (H + 2 * m) + "px",
    );
  sl.animate(
    [
      { opacity: 0, transform: "scale(.9)" },
      { opacity: 1, transform: "none", offset: A0 },
      { opacity: 1, offset: BR - 0.003 },
      { opacity: 0, offset: BR },
      { opacity: 0 },
    ],
    { duration: dur, easing: "linear", fill: "both" },
  );
  var ns = "http://www.w3.org/2000/svg",
    sv = document.createElementNS(ns, "svg");
  sv.setAttribute("width", W);
  sv.setAttribute("height", H);
  sv.style.cssText = "position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:6";
  L.appendChild(sv);
  var rx = Math.min(9, W * 0.07),
    per = 2 * (W + H);
  [
    ["#221d16", 3.2],
    ["rgba(255,236,200,.35)", 1],
  ].forEach(function (q) {
    var r = document.createElementNS(ns, "rect");
    r.setAttribute("x", 1);
    r.setAttribute("y", 1);
    r.setAttribute("width", W - 2);
    r.setAttribute("height", H - 2);
    r.setAttribute("rx", rx);
    r.setAttribute("fill", "none");
    r.setAttribute("stroke", q[0]);
    r.setAttribute("stroke-width", q[1]);
    r.style.strokeDasharray = per;
    sv.appendChild(r);
    r.animate(
      [
        { strokeDashoffset: per, opacity: 1 },
        { strokeDashoffset: per, opacity: 1, offset: A0 },
        { strokeDashoffset: 0, opacity: 1, offset: A1 },
        { strokeDashoffset: 0, opacity: 1, offset: BR - 0.003 },
        { opacity: 0, offset: BR },
        { opacity: 0 },
      ],
      { duration: dur, easing: "linear", fill: "both" },
    );
  });
  var N = 16,
    pts = [];
  for (var i = 0; i <= N; i++) {
    var d = (per * i) / N,
      x,
      y;
    if (d <= W) {
      x = d;
      y = 0;
    } else if (d <= W + H) {
      x = W;
      y = d - W;
    } else if (d <= 2 * W + H) {
      x = W - (d - W - H);
      y = H;
    } else {
      x = 0;
      y = H - (d - 2 * W - H);
    }
    pts.push([x, y]);
  }
  var hs = Math.max(18, W * 0.2),
    hm = dfxEl(L, "dham", "left:0;top:0;font-size:" + hs.toFixed(0) + "px", "🔨"),
    kf = [
      {
        opacity: 0,
        transform:
          "translate(" +
          (pts[0][0] + hs * 0.2).toFixed(0) +
          "px," +
          (pts[0][1] - hs * 0.9).toFixed(0) +
          "px) rotate(-30deg)",
        offset: 0,
      },
    ];
  pts.forEach(function (p, i) {
    var t = A0 + ((A1 - A0) * i) / N;
    kf.push({
      opacity: 1,
      transform:
        "translate(" +
        (p[0] + hs * 0.2).toFixed(0) +
        "px," +
        (p[1] - hs * 0.9).toFixed(0) +
        "px) rotate(" +
        (i % 2 ? 20 : -35) +
        "deg)",
      offset: t,
    });
  });
  kf.push({
    opacity: 0,
    transform:
      "translate(" +
      (pts[N][0] + hs * 0.2).toFixed(0) +
      "px," +
      (pts[N][1] - hs * 1.6).toFixed(0) +
      "px) rotate(-30deg)",
    offset: Math.min(0.95, A1 + 0.06),
  });
  kf.push({ opacity: 0, transform: "translate(0,0)" });
  hm.animate(kf, { duration: dur, easing: "linear", fill: "both" });
  pts.forEach(function (p, i) {
    var t = A0 + ((A1 - A0) * i) / N;
    for (var k = 0; k < 3; k++) {
      var a = rnd(0, 6.283),
        r = rnd(6, 16),
        sp = dfxEl(L, "dspk", "left:" + p[0].toFixed(0) + "px;top:" + p[1].toFixed(0) + "px");
      sp.animate(
        [
          { opacity: 0, transform: "translate(-50%,-50%) scale(.3)" },
          { opacity: 0, offset: t },
          { opacity: 1, transform: "translate(-50%,-50%) scale(1.2)", offset: Math.min(0.98, t + 0.01) },
          {
            opacity: 0,
            transform:
              "translate(calc(-50% + " +
              (Math.cos(a) * r).toFixed(0) +
              "px),calc(-50% + " +
              (Math.sin(a) * r).toFixed(0) +
              "px)) scale(.4)",
            offset: Math.min(0.99, t + 0.07),
          },
          { opacity: 0 },
        ],
        { duration: dur, easing: "linear", fill: "both" },
      );
    }
  });
  var rim = [
    [
      [0, 0],
      [1, 0],
      [1, 0.12],
      [0, 0.12],
    ],
    [
      [0, 0.88],
      [1, 0.88],
      [1, 1],
      [0, 1],
    ],
    [
      [0, 0.12],
      [0.12, 0.12],
      [0.12, 0.88],
      [0, 0.88],
    ],
    [
      [0.88, 0.12],
      [1, 0.12],
      [1, 0.88],
      [0.88, 0.88],
    ],
  ];
  rim.forEach(function (pc) {
    var e = dfxEl(
      L,
      "dstone",
      "left:" + -m + "px;top:" + -m + "px;width:" + (W + 2 * m) + "px;height:" + (H + 2 * m) + "px",
    );
    stPieceAnim(e, pc, W + 2 * m, H + 2 * m, BR, dur, true);
  });
  STPC.forEach(function (pc) {
    var e = dfxEl(L, "dstone", "left:0;top:0;width:" + W + "px;height:" + H + "px;border-radius:" + rx + "px");
    stPieceAnim(e, pc, W, H, BR, dur, true);
  });
  stDustAt(L, W, H, BR, dur, 10);
}
/* discard: the card turns to stone, cracks, and its own pieces fall apart along the cracks */
function stoneDisc(c, L, W, H, A, E) {
  var T = 1700,
    BR = 0.45;
  A(
    c,
    [
      { filter: "none", opacity: 1, transform: "none" },
      { filter: "grayscale(1) brightness(.85) contrast(1.1)", opacity: 1, offset: 0.25 },
      { filter: "grayscale(1) brightness(.8)", opacity: 1, transform: "translateX(-2px)", offset: BR - 0.04 },
      { transform: "translateX(2px)", opacity: 1, offset: BR - 0.02 },
      { opacity: 1, offset: BR - 0.003 },
      { opacity: 0, offset: BR },
      { opacity: 0 },
    ],
    { duration: T, easing: "linear" },
  );
  stCrackSvg(L, W, H, 0.15, BR, T, 1);
  STPC.forEach(function (pc) {
    var k = c.cloneNode(true);
    k.removeAttribute("id");
    k.style.filter = "grayscale(1) brightness(.8)";
    k.style.zIndex = 7;
    L.appendChild(k);
    stPieceAnim(k, pc, W, H, BR, T, false);
  });
  stDustAt(L, W, H, 0.72, T, 12, H + rnd(10, 30));
  return T + 300;
}
/* discard ("Feather and wedge"): a hammer lightly taps a nail into the top of the card; on the second tap it splits down the middle and turns to stone */
var STHAM =
  '<svg viewBox="0 0 48 24" width="100%" height="100%" style="display:block;overflow:visible"><defs><linearGradient id="sthg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d5d9de"/><stop offset=".55" stop-color="#8a8f96"/><stop offset="1" stop-color="#5a5f66"/></linearGradient></defs><rect x="12" y="8.5" width="35" height="5.5" rx="2.7" fill="#8b5a2b" stroke="#4a2d14" stroke-width=".8"/><rect x="2" y="2" width="12" height="20" rx="1.6" fill="url(#sthg)" stroke="#3a3d42" stroke-width=".9"/><rect x="2" y="19" width="12" height="3" rx="1" fill="#4a4e55"/></svg>';
var STSPL = [
  [0.5, 0],
  [0.475, 0.16],
  [0.53, 0.33],
  [0.47, 0.5],
  [0.525, 0.67],
  [0.48, 0.84],
  [0.51, 1],
];
function stoneSplitDisc(c, L, W, H, A, E) {
  var T = 1600,
    SP = 0.42,
    nh = Math.max(20, H * 0.16),
    nx = W * 0.5,
    ny = -nh * 0.7,
    taps = [0.22, SP - 0.01],
    HX = 0.3,
    HY = 0.62;
  var nl = dfxEl(
    L,
    "dnail",
    "left:" + (nx - 2) + "px;top:" + ny.toFixed(0) + "px;width:4px;height:" + nh.toFixed(0) + "px;z-index:9",
  );
  var nk = [
    { opacity: 0, transform: "translateY(-10px)" },
    { opacity: 1, transform: "none", offset: 0.1 },
  ];
  taps.forEach(function (t, i) {
    nk.push({ opacity: 1, transform: "translateY(" + (i * 1.5).toFixed(1) + "px)", offset: t - 0.001 });
    nk.push({ opacity: 1, transform: "translateY(" + ((i + 1) * 1.5).toFixed(1) + "px)", offset: t });
  });
  nk.push({ opacity: 1, transform: "translateY(6px) rotate(0)", offset: SP + 0.04 });
  nk.push({ opacity: 0, transform: "translate(6px," + (H * 0.9).toFixed(0) + "px) rotate(160deg)" });
  A(nl, nk, { duration: T, easing: "linear" });
  var hw = Math.max(34, W * 0.36),
    hm = dfxEl(
      L,
      "dhm2",
      "left:" +
        (nx - (hw * 8) / 48).toFixed(1) +
        "px;top:" +
        (ny - 2 - (hw * 0.5 * 22) / 24).toFixed(1) +
        "px;width:" +
        hw.toFixed(0) +
        "px;height:" +
        (hw / 2).toFixed(0) +
        "px;z-index:10;transform-origin:96% 46%",
    );
  hm.innerHTML = STHAM;
  var hk = [
    { opacity: 0, transform: "rotate(40deg)" },
    { opacity: 1, transform: "rotate(40deg)", offset: 0.12 },
  ];
  taps.forEach(function (t, i) {
    hk.push({ opacity: 1, transform: "rotate(32deg)", offset: t - 0.07 });
    hk.push({ opacity: 1, transform: "rotate(0deg)", offset: t, easing: "ease-in" });
  });
  hk.push({ opacity: 1, transform: "rotate(25deg)", offset: SP + 0.06 });
  hk.push({ opacity: 0, transform: "rotate(30deg) translateY(-12px)", offset: SP + 0.16 });
  hk.push({ opacity: 0 });
  A(hm, hk, { duration: T, easing: "linear" });
  taps.forEach(function (t, i) {
    for (var k = 0; k < (i === taps.length - 1 ? 6 : 2); k++) {
      var a = rnd(3.4, 6),
        r = rnd(6, 13),
        sp = dfxEl(L, "dspk", "left:" + nx + "px;top:" + ny.toFixed(0) + "px;z-index:10");
      A(
        sp,
        [
          { opacity: 0, transform: "translate(-50%,-50%) scale(.3)" },
          { opacity: 0, offset: t },
          { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: Math.min(0.98, t + 0.01) },
          {
            opacity: 0,
            transform:
              "translate(calc(-50% + " +
              (Math.cos(a) * r).toFixed(0) +
              "px),calc(-50% + " +
              (Math.sin(a) * r).toFixed(0) +
              "px)) scale(.4)",
            offset: Math.min(0.99, t + 0.06),
          },
          { opacity: 0 },
        ],
        { duration: T, easing: "linear" },
      );
    }
  });
  A(
    c,
    [
      { filter: "none", opacity: 1, transform: "none" },
      { filter: "none", opacity: 1, transform: "none", offset: taps[0] },
      { transform: "translateY(1px)", offset: taps[0] + 0.01 },
      { transform: "none", offset: taps[0] + 0.04 },
      { filter: "none", opacity: 1, transform: "none", offset: SP - 0.003 },
      { opacity: 0, offset: SP },
      { opacity: 0 },
    ],
    { duration: T, easing: "linear" },
  );
  var ns = "http://www.w3.org/2000/svg",
    sv = document.createElementNS(ns, "svg");
  sv.setAttribute("width", W);
  sv.setAttribute("height", H);
  sv.style.cssText = "position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:8";
  L.appendChild(sv);
  var d = STSPL.map(function (p, k) {
    return (k ? "L" : "M") + (p[0] * W).toFixed(1) + " " + (p[1] * H).toFixed(1);
  }).join(" ");
  [
    ["#0d0b08", 3],
    ["rgba(255,240,215,.8)", 1.1],
  ].forEach(function (q) {
    var pa = document.createElementNS(ns, "path");
    pa.setAttribute("d", d);
    pa.setAttribute("fill", "none");
    pa.setAttribute("stroke", q[0]);
    pa.setAttribute("stroke-width", q[1]);
    pa.setAttribute("stroke-linejoin", "round");
    sv.appendChild(pa);
    var Lp = H * 1.08;
    pa.style.strokeDasharray = Lp;
    A(
      pa,
      [
        { strokeDashoffset: Lp, opacity: 1 },
        { strokeDashoffset: Lp, opacity: 1, offset: SP - 0.01 },
        { strokeDashoffset: 0, opacity: 1, offset: SP + 0.01 },
        { strokeDashoffset: 0, opacity: 1, offset: SP + 0.03 },
        { strokeDashoffset: 0, opacity: 0, offset: SP + 0.05 },
        { opacity: 0 },
      ],
      { duration: T, easing: "linear" },
    );
  });
  [
    [[0, 0]].concat(STSPL, [[0, 1]]),
    STSPL.concat([
      [1, 1],
      [1, 0],
    ]),
  ].forEach(function (pc, side) {
    var k = c.cloneNode(true);
    k.removeAttribute("id");
    k.style.zIndex = 7;
    k.style.clipPath =
      "polygon(" +
      pc
        .map(function (p) {
          return (p[0] * 100).toFixed(1) + "% " + (p[1] * 100).toFixed(1) + "%";
        })
        .join(",") +
      ")";
    k.style.transformOrigin = (side ? "100%" : "0%") + " 100%";
    L.appendChild(k);
    var sg = side ? 1 : -1,
      stf = "grayscale(1) sepia(.15) brightness(.82) contrast(1.15)";
    A(
      k,
      [
        { opacity: 0, filter: stf, transform: "none" },
        { opacity: 0, filter: stf, transform: "none", offset: SP - 0.002 },
        { opacity: 1, filter: stf + " brightness(1.5)", transform: "none", offset: SP },
        { opacity: 1, filter: stf, transform: "translateX(" + sg * 3 + "px)", offset: SP + 0.08 },
        {
          opacity: 1,
          filter: stf,
          transform: "translateX(" + sg * 5 + "px) rotate(" + sg * 6 + "deg)",
          offset: SP + 0.2,
          easing: "cubic-bezier(.5,0,.9,.6)",
        },
        {
          opacity: 0,
          filter: stf,
          transform:
            "translate(" + (sg * W * 0.3).toFixed(0) + "px," + (H * 0.5).toFixed(0) + "px) rotate(" + sg * 38 + "deg)",
        },
      ],
      { duration: T, easing: "linear" },
    );
  });
  stDustAt(L, W, H, SP, T, 6, rnd(0.05, 0.2) * H);
  stDustAt(L, W, H, 0.8, T, 10, H + rnd(10, 30));
  return T + 300;
}
function stoneMapBurst(g, x, y, anim) {
  for (var i = 0; i < 10; i++) {
    var a = rnd(-3.0, -0.1),
      d = rnd(12, 30),
      s = rnd(1.6, 3),
      c = mfx(g, "rect", {
        x: x - s / 2,
        y: y - s / 2,
        width: s,
        height: s,
        fill: i % 2 ? STG : STL,
        stroke: STD,
        "stroke-width": 0.3,
      });
    anim(
      c,
      [
        { transform: "translate(0,0) rotate(0)", opacity: 1 },
        {
          transform:
            "translate(" + (Math.cos(a) * d).toFixed(1) + "px," + (Math.sin(a) * d).toFixed(1) + "px) rotate(200deg)",
          opacity: 1,
          offset: 0.45,
        },
        {
          transform:
            "translate(" +
            (Math.cos(a) * d * 1.3).toFixed(1) +
            "px," +
            (Math.sin(a) * d * 0.5 + 12).toFixed(1) +
            "px) rotate(400deg)",
          opacity: 0,
        },
      ],
      { duration: 1100, easing: "cubic-bezier(.2,.7,.4,1)" },
    );
  }
}

/* codex previews */
(function () {
  var B = PV_BLUE,
    R = PV_RED,
    GR = "#4a4a52",
    A = PV_C.A,
    Bc = PV_C.B,
    C = PV_C.C,
    ALL = { A: B, B: B, C: B };
  function tk(S, p, e, n, col, hid) {
    var t = pvTok(S, p[0], p[1], e, n || "", col || B);
    S.tmp.push(t);
    if (hid) t.style.opacity = 0;
    return t;
  }
  function pop(t, dl) {
    t.style.transformBox = "fill-box";
    t.style.transformOrigin = "center";
    t.animate(
      [
        { opacity: 0, transform: "scale(.2)" },
        { opacity: 1, transform: "scale(1.15)", offset: 0.7 },
        { opacity: 1, transform: "none" },
      ],
      { duration: 450, delay: dl, fill: "both" },
    );
  }
  function badge(g, x, y, e, dl) {
    var b = emojiBadge(g, x, y, e);
    b.style.transformBox = "fill-box";
    b.style.transformOrigin = "center";
    b.animate(
      [
        { opacity: 0, transform: "scale(.2)" },
        { opacity: 1, transform: "scale(1.2)", offset: 0.6 },
        { opacity: 1, transform: "none" },
      ],
      { duration: 500, delay: dl, fill: "both" },
    );
    return b;
  }
  function cas(S, p, col) {
    return tk(S, [p[0], p[1] + 8], "🏰", "", col || B);
  }
  PREVS["stone-master-builder"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        mx = (A[0] + Bc[0]) / 2,
        my = (A[1] + Bc[1]) / 2;
      sbFort(g, Bc[0], Bc[1] + 12, 100, 1.2, B);
      sbWallLine(g, [mx - 6, my - 14], [mx + 6, my + 22], 1700, B);
      sbShield(g, [[C[0], C[1] + 6]], 3300, B);
      sbPontoon(g, (Bc[0] + C[0]) / 2, (Bc[1] + C[1]) / 2 + 40, 4900);
      return 7200;
    },
    cap2: "A Master Builder raises a Fortification, a Wall, a Shield and a Pontoon for 10g each.",
  };
  PREVS["stone-demolish"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      sbDemolish(g, Bc[0], Bc[1] + 14, 300, 1.3);
      return 2800;
    },
    cap2: "One of your Walls or Shields crumbles and hits the enemy groups around it.",
  };
  PREVS["stone-stone-roads"] = {
    cells: { A: B, B: "#2a5a7a", C: B },
    cap: "A",
    toks: { C: [["🧱", ""]] },
    run: function (S) {
      var g = pvG(S),
        rg = mfx(g, "g", { opacity: 0.65 });
      stRoadPts(rg, [{ pts: [C, Bc, A], sea: [false, true, false] }], "#7fd1ff").forEach(function (ln) {
        var len = 0;
        try {
          len = ln.getTotalLength();
        } catch (e) {}
        var da = ln.getAttribute("stroke-dasharray");
        ln.setAttribute("stroke-dasharray", len + " " + len);
        ln.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], {
          duration: 1500,
          delay: 200,
          fill: "both",
        });
        setTimeout(function () {
          if (da) ln.setAttribute("stroke-dasharray", da);
          else ln.removeAttribute("stroke-dasharray");
        }, 1750);
      });
      var t = tk(S, [C[0] - 12, C[1] + 8], "🐴", "2×", B);
      pvMove(S, t, [C[0] - 12, C[1] + 8], [A[0] + 10, A[1] + 8], 1100, 1500);
      return 3600;
    },
    cap2: "Roads and bridges link your strongholds to your capital, and your units travel them faster.",
  };
  PREVS["stone-trench-line"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    toks: { B: [["🧱", ""]], C: [["👹", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      stTrenchFx(g, Bc[0], Bc[1], 100, 1.4);
      pvMove(S, S.tok.C[0], [C[0], C[1] + 8], [C[0] - 24, C[1] + 8], 500, 1200);
      return 3000;
    },
    cap2: "A trench ring is dug around your stronghold, and enemies stop dead at its edge.",
  };
  PREVS["stone-garrison"] = {
    cells: ALL,
    cap: "A",
    toks: { B: [["🧱", ""]] },
    run: function (S) {
      var g = pvG(S),
        b = bannerG(g, Bc[0] + 9, Bc[1] + 4, B);
      b.style.transformBox = "fill-box";
      b.style.transformOrigin = "50% 100%";
      b.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: 500, delay: 200, fill: "both" });
      pop(tk(S, [Bc[0] - 12, Bc[1] + 10], "🗡️", "3×", B, 1), 900);
      return 2600;
    },
    cap2: "Banners rise over your Fortifications, and new troops can be placed there.",
  };
  PREVS["stone-annexation"] = {
    cells: { A: "#6b6250", B: B, C: "#6b6250" },
    cap: "B",
    toks: { B: [["🧱", ""]] },
    run: function (S) {
      var g = pvG(S);
      stPillar(g, A[0], A[1] + 8, 200, B);
      stPillar(g, C[0], C[1] + 8, 450, B);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        ["A", "C"].forEach(function (k, i) {
          var p = S.svg.querySelector('path[d="' + PV_SH[k] + '"]');
          if (p)
            p.animate([{ fill: p.getAttribute("fill") }, { fill: B }], {
              duration: 500,
              delay: i * 250,
              fill: "forwards",
            });
        });
      }, 700);
      return 3000;
    },
    cap2: "Boundary stones pop up on the empty spaces next to your Fortifications, and they become yours.",
  };
  PREVS["stone-reinforced-walls"] = {
    cells: ALL,
    cap: "A",
    toks: { B: [["🧱", ""]] },
    run: function (S) {
      stWallFx(pvG(S), Bc[0], Bc[1] + 2, 200, 1.2, "+2");
      return 2700;
    },
    cap2: "A stone shield slams down over your stronghold: +2 HP.",
  };
  PREVS["stone-muster"] = {
    cells: ALL,
    cap: "A",
    toks: { B: [["🧱", ""]], A: [["🐴", "2×"]], C: [["🗡️", "3×"]] },
    run: function (S) {
      var g = pvG(S);
      stWallFx(g, Bc[0], Bc[1] + 2, 0, 1);
      stArrow(g, A, Bc, 300, "#e8d9b8");
      stArrow(g, C, Bc, 400, "#e8d9b8");
      pvMove(S, S.tok.A[0], [A[0], A[1] + 8], [Bc[0] - 12, Bc[1] + 8], 800, 700);
      pvMove(S, S.tok.C[0], [C[0], C[1] + 8], [Bc[0] + 12, Bc[1] + 8], 800, 800);
      return 2800;
    },
    cap2: "Your nearby units march back inside the walls.",
  };
  PREVS["stone-unyielding"] = {
    cells: { A: B, B: GR, C: R },
    cap: "A",
    cap3: "C",
    toks: { A: [["🐴", "2×"]] },
    run: function (S) {
      var g = pvG(S),
        c = cardG(g, C[0], C[1], "#c0392b");
      flyArc(c, C, A, 800, 100, 20, 0);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        stWallFx(g, A[0], A[1] + 4, 0, 1.3);
        stChips(g, A[0] + 10, A[1] - 6, 12, 200, 1);
      }, 850);
      return 2900;
    },
    cap2: "A rival’s card hits a wall of stone: your units can’t be moved or converted.",
  };
  PREVS["stone-dig-in"] = {
    cells: ALL,
    cap: "A",
    toks: { B: [["🗡️", "3×"]] },
    run: function (S) {
      var g = pvG(S);
      stMoundFx(g, Bc[0], Bc[1] + 12, 200, 1.1, "🪏");
      badge(g, Bc[0] - 14, Bc[1] - 10, "🪏", 1500);
      return 3000;
    },
    cap2: "Your units dig in behind earthworks: +1 HP, but no attacking this turn.",
  };
  PREVS["stone-watchtowers"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    toks: { A: [["🧱", ""]] },
    run: function (S) {
      var g = pvG(S);
      stTowerFx(g, A[0], A[1] + 6, 100, 1.2);
      var h = tk(S, [C[0], C[1] + 8], "🐺", "2×", R);
      h.style.opacity = 0.1;
      setTimeout(function () {
        if (S.svg.isConnected) h.animate([{ opacity: 0.1 }, { opacity: 1 }], { duration: 400, fill: "forwards" });
      }, 1100);
      return 3000;
    },
    cap2: "A watchtower rises, and its light uncovers hidden units and traps nearby.",
  };
  PREVS["stone-toll-gates"] = {
    cells: ALL,
    cap: "A",
    toks: { B: [["🧱", ""]], C: [["🧱", ""]] },
    run: function (S) {
      var g = pvG(S);
      coinFlight(g, Bc, A, 2, 300);
      coinFlight(g, C, A, 2, 600);
      return 2600;
    },
    cap2: "Every stronghold collects its tolls and sends the gold home.",
  };
  PREVS["stone-boiling-oil"] = {
    cells: { A: B, B: R, C: B },
    cap: "A",
    toks: { B: [["💣", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      stOilFx(g, Bc[0], Bc[1] + 6, 200, 1.2);
      badge(g, Bc[0] + 14, Bc[1] - 10, "🔥", 1500);
      return 3000;
    },
    cap2: "Boiling oil pours down on enemy siege engines and their keywords fail.",
  };
  PREVS["stone-high-ground"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    toks: {
      B: [
        ["🧱", ""],
        ["🐴", "2×"],
      ],
    },
    run: function (S) {
      var g = pvG(S);
      stTowerFx(g, Bc[0], Bc[1] + 6, 100, 0.9);
      eyeFx(g, Bc[0], Bc[1] - 26, 600, "#f5d77a");
      return 2800;
    },
    cap2: "From the walls your units see everything: Arcane sight this turn.",
  };
  PREVS["stone-quarry"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      stPickFx(g, Bc[0], Bc[1] + 4, 0, 1.2);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        var c1 = cardG(g, Bc[0], Bc[1], STONEC);
        flyArc(c1, [Bc[0], Bc[1]], A, 900, 0, 24, -200);
        var c2 = cardG(g, Bc[0], Bc[1], "#2e86c1");
        flyArc(c2, [Bc[0], Bc[1]], A, 900, 150, 30, 200);
      }, 1200);
      return 3000;
    },
    cap2: "A pickaxe cracks the rock, and an Event card comes out. Your next construction is free.",
  };
  PREVS["stone-razorwire"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    toks: { B: [["🧱", ""]], C: [["👹", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      stWireFx(g, Bc[0], Bc[1] + 6, 100, 1.4);
      setTimeout(function () {
        if (S.svg.isConnected) stChips(g, C[0] - 10, C[1] + 4, 8, 0, 0.8);
      }, 1400);
      return 2900;
    },
    cap2: "Razorwire coils around your walls and lashes enemies who come near.",
  };
  PREVS["stone-entrench"] = {
    cells: ALL,
    cap: "A",
    toks: { B: [["🐴", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      stMoundFx(g, Bc[0], Bc[1] + 12, 100, 1.2, "🪨");
      stWallFx(g, Bc[0], Bc[1] - 2, 600, 0.9);
      badge(g, Bc[0] - 14, Bc[1] + 14, "🪨", 1600);
      return 3000;
    },
    cap2: "Your group builds earthworks and holds Fortress until it moves.",
  };
})();
