/* ===== Beast deck (Request EX): tame the dungeon guardians. =====
   An allied guardian is a guardian unit (def "guardian", dice in u.dice / u.full) that belongs to a player: u.ag = 1, owner = the seat.
   It moves 2 by itself when Go starts (bsMoveAll, 998-creature-walk.js), towards the closest enemy units or the group it was sent after
   (u.tg = {ids}), or follows a Command order (u.ord = {t: go|dun|def, at}). They enter a dungeon only through a "dun" order, and then the dungeon reward goes to their owner.
   Extra permanent keywords from Tame the Brood sit in u.gx[] (lowercase). State in G.fx:
     pk [1 per seat]  Pack Instinct is on       hero [turn per seat]  Monster Hunter's Creed
     scents [{o, r, u}]  Scent Trail     bd [count per seat]  dungeons defeated      pkq [{k,at,dice,gk}]  guardians waiting to join */
var BSC = "#8b5a2b";
BDECKS.push(["beast", "Beast", "Tame the wild: dungeon guardians join your side and hunt down your enemies.", BSC]);
BC.beast = [
  [1, "Any", "Pack Instinct", "When you defeat a dungeon guardian, it joins you in your next Recruit phase as an allied guardian next to its dungeon. Allied guardians move 2 and hunt the closest enemy units. For the rest of the game."],
  [2, "Recruit", "Call of the Wild", "Pick a land space you control with no enemy units. Summon 3 allied guardians there."],
  [1, "Combat", "Prowl", "Every enemy group on a land space next to one of your spaces is attacked by a hunting guardian this turn."],
  [3, "Any", "Trapper’s Cache", "Draw 1 Event card. Pick Blunted Blades, Corrode or Prospector’s Claim. Gain a bonus copy of that Event card."],
  [3, "Recruit", "Tame the Brood", "Pick a space with allied guardians. Pick Rampage, Hidden, Blink, a random guardian keyword or a random die. All allied guardians there gain it for the rest of the game."],
  [1, "Draw", "Monster Hunter’s Creed", "All your units are Heroes this turn."],
  [1, "Move", "Unleash the Pack", "Every dungeon’s guardians become your allied guardians next to their dungeon. This does not defeat the dungeons. They are refilled and sealed for 1 turn."],
  [1, "Conquest", "Beastbreaker", "Pick a dungeon next to one of your spaces. Defeat it without a fight."],
  [1, "Draw", "Scent Trail", "Pick a space with your units and a dungeon. A trail over land joins them for 3 turns. Your units and allied guardians get +1 move along it."],
  [1, "Any", "Hidden Nest", "Pick a dungeon. Double its guardians until it is defeated."],
  [1, "Income", "Trophy Pelts", "Gain 2g for each allied guardian you have (max 10g)."],
  [1, "Recruit", "Tribal Drums", "Pick a space with allied guardians. It gains 1 allied guardian for each dungeon you have defeated (max 4)."],
  [3, "Any", "Command", "Pick a space with allied guardians and give them an order. They follow it when Go starts. Go to a space, then hunt again. Hunt an enemy group. Attack a dungeon, and you gain its rewards if they win. Defend a space by attacking enemy groups within 2 spaces. Scatter to hunt different enemy groups."],
];
function bsId(n) {
  return "beast-" + slug(n);
}
BC.beast.forEach(function (c) {
  CARDWORDS[bsId(c[2])] = [c[3], c[3], c[3]];
});
/* add Beast to the built-in library and to saved libraries (same pattern as the Smoke deck) */
(function () {
  var bl = builtinLib(),
    sd = bl.decks.filter(function (d) {
      return d.id === "beast";
    })[0],
    ci = BUILTIN_LIB.decks.findIndex(function (d) {
      return d.kind;
    });
  if (sd && !BUILTIN_LIB.decks.some(function (d) { return d.id === "beast"; })) {
    if (ci < 0) BUILTIN_LIB.decks.push(sd);
    else BUILTIN_LIB.decks.splice(ci, 0, sd);
    bl.cards.forEach(function (c) {
      if (c.deck === "beast" && !BUILTIN_LIB.cards.some(function (x) { return x.id === c.id; })) BUILTIN_LIB.cards.push(c);
    });
  }
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      if (LIB && LIB.decks && LIB.cards && !LIB.cleared && !LIB.fixBeast) {
        if (!LIB.decks.some(function (d) { return d.id === "beast"; })) {
          var bd = BUILTIN_LIB.decks.filter(function (d) { return d.id === "beast"; })[0],
            c2 = LIB.decks.findIndex(function (d) { return d.kind; });
          if (bd) {
            if (c2 < 0) LIB.decks.push(Object.assign({}, bd));
            else LIB.decks.splice(c2, 0, Object.assign({}, bd));
          }
        }
        BUILTIN_LIB.cards.forEach(function (c) {
          if (c.deck === "beast" && !LIB.cards.some(function (x) { return x.id === c.id; })) LIB.cards.push(Object.assign({}, c));
        });
        LIB.fixBeast = 1;
      }
    } catch (e) {}
  };
})();
Object.assign(FLAV, {
  "beast-pack-instinct": "The first one to bow is the last one to bite.",
  "beast-call-of-the-wild": "A howl on the hill, and the hill howls back.",
  "beast-prowl": "They were never alone. They were just not yet noticed.",
  "beast-trapper-s-cache": "A good trapper keeps more than traps.",
  "beast-tame-the-brood": "Raised on bone and fed on grudges.",
  "beast-monster-hunter-s-creed": "Every beast is a door. Walk through.",
  "beast-unleash-the-pack": "Open every cage at once.",
  "beast-beastbreaker": "Some dens fall without a single bite.",
  "beast-scent-trail": "Follow the smell of old blood.",
  "beast-hidden-nest": "There were always more of them than you saw.",
  "beast-trophy-pelts": "The village pays well for what you carry back.",
  "beast-tribal-drums": "Every defeated den adds a drum to the beat.",
  "beast-command": "Once they have your scent, they do not stop.",
});
SEALIDS.lasting.push(bsId("Pack Instinct"));
SEALIDS.secret.push(bsId("Hidden Nest"));
SPACEK.push("bt_sp", "bt_gr", "bt_dn", "bt_dna", "bt_tg", "bt_us", "bt_td");
OPTPK.bt_tg = 1;
function bsFx() {
  var f = ensureFx();
  if (!f.pk) f.pk = seatArr(0);
  if (!f.hero) f.hero = seatArr(0);
  if (!f.bd) f.bd = seatArr(0);
  if (!f.pkq) f.pkq = [];
  return f;
}
function bsAllies(k) {
  return G
    ? G.units.filter(function (u) {
        return !u.dead && !u.cd && u.ag && (k === undefined || u.owner === k);
      })
    : [];
}
function bsLand(n) {
  return !cells[n].sea && !cells[n].dungeon;
}
function bsFoesAt(k, n) {
  return G.units.filter(function (u) {
    return u.at === n && !u.dead && !u.cd && u.owner !== k && !allied(u.owner, k);
  });
}
function bsEnemyUnits(k) {
  return G.units.filter(function (u) {
    return !u.dead && !u.cd && !neut(u) && foe(k, u.owner) && bsLand(u.at);
  });
}
function bsGuards(n) {
  var dd = G.dd && G.dd.s[n];
  if (dd && (dd.f > 1 || dd.dead)) return [];
  return G.units.filter(function (u) {
    return u.at === n && u.owner === 9 && u.def === "guardian" && !u.dead && !u.cd;
  });
}
/* one howl per batch of allied guardians that appear (several spawns in the same moment); no banner, Mitch's wish */
var bsAnn = 0;
function bsAnnounce() {
  if (bsAnn) return;
  bsAnn = 1;
  setTimeout(function () {
    bsAnn = 0;
    try {
      if (window.bsHowl) window.bsHowl();
    } catch (e) {}
  }, 0);
}
/* a new allied guardian (a copy of `from` when given: same dice and keyword) */
function bsSpawn(k, at, from) {
  var dc = from && from.dice ? (from.odice || from.dice).slice() : rndDice(),
    g = { id: G.nid++, def: "guardian", owner: k, at: at, hp: dc.length, left: 0, dice: dc, full: dc.slice(), ag: 1, spir: 1 };
  if (from) {
    if (from.gk || from.ogk) g.gk = from.ogk || from.gk;
  } else if (Math.random() < GKCH) g.gk = GKW[Math.floor(Math.random() * GKW.length)];
  G.units.push(g);
  /* it arrives with its own scene where figures are on (rcCheck); nothing else plays for it */
  bsFx().rcq = (G.fx.rcq || []).concat([{ id: G.nid++, at: at, def: "guardian", o: k, fig: 1 }]).slice(-30);
  if (G.tr) tSync();
  bsAnnounce();
  return g;
}
/* the space next to a dungeon where an allied guardian steps out: one with your units, then one you hold, then any free land space */
function bsNear(k, n) {
  var o = cells[n].nb.filter(bsLand);
  if (!o.length) return -1;
  var sc = function (w) {
    var s = 0;
    if (
      G.units.some(function (u) {
        return u.at === w && u.owner === k && !u.dead;
      })
    )
      s += 4;
    if (ownC(cells[w], k)) s += 2;
    if (!bsFoesAt(k, w).length) s += 1;
    return s;
  };
  o.sort(function (a, b) {
    return sc(b) - sc(a) || a - b;
  });
  return o[0];
}
/* ---- the pack hunts: allied guardians walk 2 spaces when Go starts ---- */
function bsTargets(u) {
  var k = u.owner,
    all = bsEnemyUnits(k);
  if (u.tg && u.tg.ids) {
    var ids = u.tg.ids,
      t = all.filter(function (x) {
        return ids.indexOf(x.id) >= 0;
      });
    if (t.length) return t;
    delete u.tg;
  }
  return all;
}
/* where a guardian is heading this Move phase: {goal: {space: 1}, hold: a goal to stay on, dun: may step into the dungeon} */
function bsGoal(u) {
  var o = u.ord;
  if (o && o.t === "dun" && ((G.dTok && G.dTok[o.at]) || 0) !== (o.tok || 0)) {
    delete u.ord;
    o = null;
  }
  if (o && o.t === "dun" && u.at !== o.at && !bsGuards(o.at).length) {
    delete u.ord;
    o = null;
  }
  if (o && o.t === "dun") {
    var gd = {};
    gd[o.at] = 1;
    return { goal: gd, dun: o.at, hold: true };
  }
  if (o && o.t === "go") {
    var go = {};
    go[o.at] = 1;
    return { goal: go, hold: true };
  }
  if (o && o.t === "def") {
    var d = bsSteps(o.at),
      near = bsEnemyUnits(u.owner).filter(function (x) {
        return d[x.at] !== undefined && d[x.at] <= 2;
      }),
      df = {};
    if (near.length) {
      var best = Math.min.apply(
        null,
        near.map(function (x) {
          return d[x.at];
        })
      );
      near.forEach(function (x) {
        if (d[x.at] === best) df[x.at] = 1;
      });
      return { goal: df, hold: false };
    }
    df[o.at] = 1;
    return { goal: df, hold: true };
  }
  var tg = bsTargets(u),
    g = {};
  tg.forEach(function (x) {
    g[x.at] = 1;
  });
  return { goal: g, hold: false };
}
/* the steps from u to the nearest goal space (empty = no way there) */
function bsWay(at, goal, dun, k) {
  var tr = k ? scEdges(k) : [],
    onT = function (a, b) {
      return tr.some(function (e) { return (e[0] === a && e[1] === b) || (e[1] === a && e[0] === b); }) ? 1 : 0;
    },
    dist = {},
    par = {},
    q = [at],
    best = -1;
  dist[at] = 0;
  for (var i = 0; i < q.length && best < 0; i++)
    /* of two ways that are equally short it takes the one along a Scent Trail */
    (tr.length ? cells[q[i]].nb.slice().sort(function (a, b) { return onT(q[i], b) - onT(q[i], a); }) : cells[q[i]].nb).forEach(function (w) {
      if (dist[w] !== undefined || !(bsLand(w) || w === dun)) return;
      dist[w] = dist[q[i]] + 1;
      par[w] = q[i];
      if (w !== dun) q.push(w);
      if (goal[w] && best < 0) best = w;
    });
  if (best < 0) return [];
  var path = [best];
  while (par[path[0]] !== at) path.unshift(par[path[0]]);
  return path;
}
function bsMoveOne(u) {
  /* a third step while every step of this walk runs along a Scent Trail of its owner */
  var R = CW ? cwRec(u).r : [u.at],
    tr = scTrails(u.owner).length > 0,
    trail = function (L) {
      return tr && L.every(function (n, i) { return !i || scStep(u.owner, L[i - 1], n); });
    },
    extra = trail(R) ? 1 : 0,
    left = cwMv(u, 2 + extra),
    at = u.at,
    route = [at],
    stop = false;
  /* "Go to a space" ends on arrival: steps that are left are used to hunt, like any other guardian */
  while (left > 0 && !stop) {
    u.at = at;
    var gl = bsGoal(u),
      goal = gl.goal;
    if (!Object.keys(goal).length) break;
    if (goal[at]) {
      if (u.ord && u.ord.t === "go") {
        delete u.ord;
        continue;
      }
      if (u.tg && !gl.hold) {
        delete u.tg;
        cwStop(u);
      }
      break;
    }
    var path = bsWay(at, goal, gl.dun, u.owner);
    if (!path.length) break;
    for (var s = 0; left > 0 && s < path.length; s++) {
      if (extra && R.length - 1 + route.length > 2 && !trail(R.concat(route.slice(1), path[s]))) {
        left = 0;
        break;
      }
      at = path[s];
      route.push(at);
      left--;
      if (bsFoesAt(u.owner, at).length) {
        stop = true;
        cwStop(u);
        break;
      }
    }
    u.at = at;
    if (goal[at] && u.ord && u.ord.t === "go") delete u.ord;
    else {
      if (goal[at] && u.tg) {
        delete u.tg;
        cwStop(u);
      }
      break;
    }
  }
  u.at = at;
  if (route.length < 2) return;
  u.moved = true;
  u.left = 0;
  bossGlide(u, route);
}
function bsMoveAll() {
  bsAllies().forEach(function (u) {
    if (hasSt(u, "Frozen") || hasSt(u, "Stunned") || u.stow) return;
    try {
      bsMoveOne(u);
    } catch (e) {}
  });
}
/* ---- Pack Instinct: guardians you defeat join you when the next Recruit phase begins ---- */
function bsFlush() {
  var f = G && G.fx;
  if (!f || !f.pkq || !f.pkq.length || PH[G.ph] !== "Recruit") return;
  f.pkq = f.pkq.filter(function (q) {
    if (battleAt(q.at)) return true;
    var w = bsNear(q.k, q.at);
    if (w >= 0) {
      bsSpawn(q.k, w, q);
      log("🐺 " + F[q.k].name + "’s Pack Instinct: a defeated guardian joins them at " + cells[w].name + ".");
    }
    return false;
  });
}
(function () {
  var dh = dealHit;
  dealHit = function (x, t) {
    var wasD = !!(t && (t.dead || t.cd)),
      r = dh.apply(this, arguments);
    try {
      if (G && G.fx && G.fx.pk && t && t.owner === 9 && t.def === "guardian" && !t.hunt && !wasD && t.dead && cells[t.at] && cells[t.at].dungeon && x && isSeat(x.o) && G.fx.pk[x.o]) {
        bsFx().pkq.push({ k: x.o, at: t.at, dice: (t.odice || t.full || t.dice || [6]).slice(), gk: t.ogk || t.gk });
      }
    } catch (e) {}
    return r;
  };
  var dg = dungeons;
  dungeons = function () {
    var s0 = (G && G.dfxn) || 0,
      r = dg.apply(this, arguments);
    try {
      if (G && G.fx) {
        (G.dfx || []).forEach(function (e) {
          if (e.s > s0 && isSeat(e.k)) bsFx().bd[e.k]++;
        });
      }
    } catch (e) {}
    return r;
  };
  /* before a Recruit phase in which nobody can buy anything is skipped */
  var as0 = autoSkip;
  autoSkip = function () {
    try {
      if (G && NET.role !== "guest") bsFlush();
    } catch (e) {}
    return as0.apply(this, arguments);
  };
  var np0 = nextPhase;
  nextPhase = function () {
    var r = np0.apply(this, arguments);
    try {
      if (G && NET.role !== "guest") bsFlush();
    } catch (e) {}
    return r;
  };
  var mv0 = mvOf;
  mvOf = function (u) {
    if (u && u.ag) return 2;
    return mv0.apply(this, arguments);
  };
  var kw0 = kw;
  kw = function (u, k) {
    if (u && u.ag && u.gx && u.gx.indexOf(k) >= 0 && !(hasSt(u, "Silenced") && !SILKEEP[k])) return true;
    if (k === "hero" && u && !u.ag && u.def !== "guardian" && G && G.fx && G.fx.hero && G.fx.hero[u.owner] === G.turn) return true;
    return kw0.apply(this, arguments);
  };
  var ah = autoHid;
  autoHid = function (u) {
    if (u && u.ag && u.gx && u.gx.indexOf("hidden") >= 0 && !u.dead) {
      var c = cells[u.at];
      if (
        !G.units.some(function (x) {
          return !x.dead && x.owner !== u.owner && !allied(x.owner, u.owner) && (x.at === u.at || c.nb.indexOf(x.at) >= 0);
        })
      )
        return true;
    }
    return ah.apply(this, arguments);
  };
})();
/* ---- Scent Trail (Request KY): a trail over land from a space with your units to a dungeon, for 3 turns. G.fx.scents = [{o: owner, r: [spaces,
   the dungeon last], u: last turn}]. It works like a Stone Road of its owner (stRoadEdges, 520), only its last step may lead into the dungeon. ---- */
function scTrails(k) {
  return ((G && G.fx && G.fx.scents) || []).filter(function (e) {
    return e.u >= G.turn && (k === undefined || e.o === k);
  });
}
function scEdges(k) {
  var out = [];
  scTrails(k).forEach(function (e) {
    for (var i = 1; i < e.r.length; i++) {
      var a = e.r[i - 1],
        b = e.r[i];
      if (cells[a] && cells[b] && !cells[a].sea && !cells[b].sea) out.push([a, b]);
    }
  });
  return out;
}
function scStep(k, c, w) {
  return scEdges(k).some(function (e) {
    return (e[0] === c && e[1] === w) || (e[1] === c && e[0] === w);
  });
}
/* the ways over land from a space: par = the space before, dun = the open dungeons it reaches */
function scWays(n) {
  var par = {},
    dun = [],
    q = [n];
  par[n] = -1;
  for (var i = 0; i < q.length; i++) {
    if (cells[q[i]].dungeon) continue;
    cells[q[i]].nb.forEach(function (w) {
      if (par[w] !== undefined || cells[w].sea || mevWall(q[i], w) || (cells[w].dungeon && dClosed(w))) return;
      par[w] = q[i];
      q.push(w);
      if (cells[w].dungeon) dun.push(w);
    });
  }
  return { par: par, dun: dun };
}
function scPath(n, d) {
  if (!cells[n] || !bsLand(n) || !cells[d] || !cells[d].dungeon) return null;
  var W = scWays(n),
    P = [];
  if (W.dun.indexOf(d) < 0) return null;
  for (; d >= 0; d = W.par[d]) P.unshift(d);
  return P;
}
/* spaces with your own units (castles and constructions don't count) */
function scStarts(k) {
  var at = {};
  G.units.forEach(function (u) {
    if (u.owner === k && !u.dead && !u.cd && !u.on && !isCastle(u) && u.def !== "fort" && u.def !== "citadel" && bsLand(u.at)) at[u.at] = 1;
  });
  return Object.keys(at)
    .map(Number)
    .filter(function (n) {
      return scWays(n).dun.length;
    });
}
/* the plain look of the map: a soft double line under the units */
function scDraw() {
  var old = document.getElementById("scentlayer");
  if (old) old.remove();
  var ref = document.getElementById("roadlayer") || (typeof tokG !== "undefined" && tokG),
    T = scTrails();
  if (!T.length || !ref || !ref.parentNode || mtOn()) return;
  var g = el("g", { id: "scentlayer", "pointer-events": "none" });
  ref.parentNode.insertBefore(g, ref);
  T.forEach(function (e) {
    var d = "";
    for (var i = 1; i < e.r.length; i++) {
      var a = e.r[i - 1],
        b = e.r[i];
      if (fogged(a) && fogged(b)) continue;
      d += "M" + cells[a].p[0] + " " + cells[a].p[1] + "L" + cells[b].p[0] + " " + cells[b].p[1];
    }
    if (d) [["#4a2412", 6], ["#ffb552", 3.6]].forEach(function (q) { el("path", { d: d, style: "fill:none;stroke:" + q[0] + ";stroke-width:" + q[1] + ";stroke-linecap:round;opacity:.85" }, g); });
  });
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      scDraw();
    } catch (e) {}
    return r;
  };
})();
/* the keywords and dice of a guardian for its hover text */
function bsGk(u) {
  var l = [];
  if (u.gk) l.push(gname(u.gk));
  (u.gx || []).forEach(function (x) {
    l.push(gname(x));
  });
  return (u.ag ? " · Allied" : "") + (l.length ? " · " + l.join(", ") : "");
}
/* ---- pick lists ---- */
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    if (kind === "bt_sp") {
      cells.forEach(function (c, n) {
        if (bsLand(n) && ownC(c, k) && !bsFoesAt(k, n).length) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "bt_gr") {
      cells.forEach(function (c, n) {
        var g = bsAllies(k).filter(function (u) {
          return u.at === n;
        });
        if (g.length) o.push([n, c.name + " (" + g.length + " guardian" + (g.length === 1 ? "" : "s") + ")"]);
      });
      return true;
    }
    if (kind === "bt_us") {
      scStarts(k).forEach(function (n) {
        o.push([n, cells[n].name]);
      });
      return true;
    }
    if (kind === "bt_td") {
      var td = P.bt_us === undefined ? null : scWays(+P.bt_us).dun;
      cells.forEach(function (c, n) {
        if (c.dungeon && (td ? td.indexOf(n) >= 0 : !dClosed(n))) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "bt_dn" || kind === "bt_dna") {
      cells.forEach(function (c, n) {
        if (!c.dungeon || !bsGuards(n).length) return;
        if (kind === "bt_dna" && !(!dClosed(n) && c.nb.some(function (w) { return !cells[w].sea && ownC(cells[w], k); }))) return;
        o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "bt_od") {
      [
        ["go", "Go to a space", "They walk to a space you pick. Once there, they hunt again."],
        ["hunt", "Hunt an enemy group", "They hunt the enemy group you pick until they reach it."],
        ["dun", "Attack a dungeon", "They walk into a dungeon you pick and fight it. If they win, you gain its rewards."],
        ["def", "Defend a space", "They walk to a space you pick and hold it. Enemy groups within 2 spaces are attacked, then they walk back."],
        ["scat", "Scatter", "They split up and each hunts a different enemy group, the closest first."],
      ].forEach(function (x) {
        o.push(x);
      });
      return true;
    }
    if (kind === "bt_tg") {
      var od = String(P.bt_od || ""),
        gn = +P.bt_gr;
      if (od === "go" || od === "def") {
        cells.forEach(function (c, n) {
          if (bsLand(n) && (od === "def" || n !== gn)) o.push([n, c.name]);
        });
      } else if (od === "hunt") {
        var seen = {};
        bsEnemyUnits(k).forEach(function (u) {
          if (seen[u.at]) return;
          seen[u.at] = 1;
          o.push([u.at, cells[u.at].name]);
        });
      } else if (od === "dun") {
        cells.forEach(function (c, n) {
          if (c.dungeon && bsGuards(n).length && !dClosed(n)) o.push([n, c.name]);
        });
      }
      return true;
    }
    if (kind === "bt_cc") {
      ["forge-blunted-blades", "forge-corrode", "forge-prospector-s-claim"].forEach(function (c) {
        var cd = cardById(c);
        o.push([c, cd ? cd.name : c]);
      });
      return true;
    }
    if (kind === "bt_bf") {
      [["rampage", "Rampage"], ["hidden", "Hidden"], ["blink", "Blink"], ["kw", "A random guardian keyword"], ["die", "A random die"]].forEach(function (x) {
        o.push(x);
      });
      return true;
    }
    return o2(k, kind, id, P, o);
  };
  var w0 = fxWhyNot;
  fxWhyNot = function (kind, id, n) {
    var m = {
      bt_sp: "Choice: a land space you control with no enemy units.",
      bt_gr: "Choice: a space with your allied guardians.",
      bt_dn: "Choice: a dungeon that has guardians.",
      bt_dna: "Choice: an open dungeon next to one of your spaces.",
      bt_tg: "Choice: a space that fits the order.",
      bt_us: "Choice: a land space with your units and a way over land to an open dungeon.",
      bt_td: "Choice: an open dungeon you can reach over land from the first space.",
    };
    return m[kind] || w0(kind, id, n);
  };
})();
/* ---- card effects ---- */
FX[bsId("Pack Instinct")] = function (k) {
  bsFx().pk[k] = 1;
  log("🐺 " + F[k].name + " plays Pack Instinct: dungeon guardians they defeat join them in the Recruit phase.");
  return "";
};
FXSPEC[bsId("Pack Instinct")] = [];
FX[bsId("Call of the Wild")] = function (k, p) {
  var n = +p.bt_sp;
  if (!cells[n] || !bsLand(n) || !ownC(cells[n], k) || bsFoesAt(k, n).length) return "Pick a land space you control with no enemy units.";
  for (var i = 0; i < 3; i++) bsSpawn(k, n);
  log("🐺 " + F[k].name + " calls 3 allied guardians to " + cells[n].name + ".");
  return "";
};
FXSPEC[bsId("Call of the Wild")] = ["bt_sp"];
FX[bsId("Prowl")] = function (k) {
  var near = {};
  cells.forEach(function (c, n) {
    if (!bsLand(n)) return;
    var mine = ownC(c, k) || G.units.some(function (u) { return u.at === n && u.owner === k && !u.dead && !u.cd; });
    if (mine) c.nb.forEach(function (w) { near[w] = 1; });
  });
  var hit = [];
  Object.keys(near).forEach(function (w) {
    w = +w;
    if (!bsLand(w)) return;
    var fs = bsFoesAt(k, w).filter(function (u) { return !neut(u) && foe(k, u.owner); });
    if (!fs.length) return;
    var dc = rndDice();
    var hu = { id: G.nid++, def: "guardian", owner: 9, at: w, hp: dc.length, left: 0, dice: dc, full: dc.slice(), moved: true, hunt: G.turn, rev: true };
    if (crOn()) ((hu.owner = k), (hu.ag = 1));
    G.units.push(hu);
    G.battles = G.battles || [];
    var b = G.battles.filter(function (x) { return x.at === w && !x.done; })[0];
    if (!b) {
      b = { at: w, sides: [], att: {}, round: 0, done: false, retreating: 0, reinf: 0, log: [], remote: {}, assist: {}, ct: G.turn };
      G.battles.push(b);
    }
    b.att[hu.owner] = 1;
    b.sides = sidesOf(b);
    b.log.push("A hunting guardian sent by " + F[k].name + " attacks!");
    hit.push(w);
  });
  if (!hit.length) return "No enemy group is on a land space next to your spaces.";
  log("🐺 " + F[k].name + "’s Prowl: hunting guardians attack " + hit.length + " enemy group" + (hit.length === 1 ? "" : "s") + ".");
  return "";
};
FXSPEC[bsId("Prowl")] = [];
FX[bsId("Trapper’s Cache")] = function (k, p) {
  var id = String(p.bt_cc);
  if (["forge-blunted-blades", "forge-corrode", "forge-prospector-s-claim"].indexOf(id) < 0) return "Pick a card.";
  drawFor(k, 1);
  var C = ensureCards();
  C.th = C.th || seatArr(newList);
  C.th[k].push(id);
  var cd = cardById(id);
  plog(k, "🐺 Trapper’s Cache: you draw a card and gain a bonus " + (cd ? cd.name : "card") + ".");
  return "";
};
FXSPEC[bsId("Trapper’s Cache")] = ["bt_cc"];
FX[bsId("Tame the Brood")] = function (k, p) {
  var n = +p.bt_gr,
    g = bsAllies(k).filter(function (u) {
      return u.at === n;
    }),
    b = String(p.bt_bf);
  if (!g.length) return "Pick a space with your allied guardians.";
  if (["rampage", "hidden", "blink", "kw", "die"].indexOf(b) < 0) return "Pick a buff.";
  var txt = b;
  g.forEach(function (u) {
    u.gx = u.gx || [];
    if (b === "die") {
      var f = GF[Math.floor(Math.random() * GF.length)];
      u.dice.push(f);
      u.dice.sort(function (a, c) {
        return a - c;
      });
      u.full = u.dice.slice();
      u.hp = u.dice.length;
    } else {
      var kk = b;
      if (b === "kw") {
        var free = GKW.filter(function (x) {
          return x !== u.gk && u.gx.indexOf(x) < 0;
        });
        if (!free.length) return;
        kk = free[Math.floor(Math.random() * free.length)];
        if (!u.gk) {
          u.gk = kk;
          return;
        }
      }
      if (u.gx.indexOf(kk) < 0) u.gx.push(kk);
    }
  });
  log("🐺 " + F[k].name + " tames the brood at " + cells[n].name + ": " + g.length + " allied guardian" + (g.length === 1 ? "" : "s") + " gain " + (b === "kw" ? "a random keyword" : b === "die" ? "a die" : gname(txt)) + ".");
  return "";
};
FXSPEC[bsId("Tame the Brood")] = ["bt_gr", "bt_bf"];
FX[bsId("Monster Hunter’s Creed")] = function (k) {
  bsFx().hero[k] = G.turn;
  log("🐺 " + F[k].name + "’s units are Heroes this turn.");
  return "";
};
FXSPEC[bsId("Monster Hunter’s Creed")] = [];
/* the map picture of a card reads its spaces from G.cfxNext (the same way Stars does it) */
function bsX(id, at, x) {
  if (G.cfxNext && G.cfxNext.cid === id) {
    G.cfxNext.at = at;
    if (x) G.cfxNext.x = x;
  }
}
FX[bsId("Unleash the Pack")] = function (k) {
  var any = 0,
    opened = [];
  cells.forEach(function (c, n) {
    if (!c.dungeon) return;
    var gs = bsGuards(n);
    if (!gs.length) return;
    var cnt = dgCount(n);
    any++;
    opened.push(n);
    gs.forEach(function (g) {
      var w = bsNear(k, n);
      if (w >= 0) bsSpawn(k, w, g);
      g.dead = true;
    });
    purge();
    spawnGuardians(n, cnt);
    (G.dCD = G.dCD || {})[n] = G.turn + 1;
  });
  if (!any) return "No dungeon has guardians.";
  bsX(bsId("Unleash the Pack"), opened);
  log("🐺 " + F[k].name + " unleashes the pack: the guardians of " + any + " dungeon" + (any === 1 ? "" : "s") + " leave to hunt for them.");
  return "";
};
FXSPEC[bsId("Unleash the Pack")] = [];
FX[bsId("Beastbreaker")] = function (k, p) {
  var n = +p.bt_dna;
  if (!cells[n] || !cells[n].dungeon || !bsGuards(n).length) return "Pick a dungeon that has guardians.";
  if (dClosed(n)) return "That dungeon is sealed.";
  if (!cells[n].nb.some(function (w) { return !cells[w].sea && ownC(cells[w], k); })) return "Pick a dungeon next to one of your spaces.";
  if (G.units.some(function (u) { return u.at === n && u.owner !== 9 && !u.dead; }) || (G.dRe && G.dRe[n])) return "Someone is fighting in that dungeon.";
  bsGuards(n).forEach(function (g) {
    g.dead = true;
  });
  purge();
  (G.dLK = G.dLK || {})[n] = { k: k, t: G.turn };
  dungeons(n);
  log("🐺 " + F[k].name + " breaks the beasts of " + cells[n].name + " without a fight.");
  return "";
};
FXSPEC[bsId("Beastbreaker")] = ["bt_dna"];
FX[bsId("Scent Trail")] = function (k, p) {
  var a = +p.bt_us,
    d = +p.bt_td;
  if (scStarts(k).indexOf(a) < 0) return "Pick a land space with your units and a way over land to an open dungeon.";
  var P = scPath(a, d);
  if (!P) return "Pick an open dungeon you can reach over land from there.";
  var f = ensureFx();
  (f.scents = (f.scents || []).filter(function (e) { return e.u >= G.turn; })).push({ o: k, r: P, u: G.turn + 2 });
  bsX(bsId("Scent Trail"), P.slice(), { r: P.slice() });
  log("🐺 " + F[k].name + " lays a Scent Trail from " + cells[a].name + " to " + cells[d].name + " for 3 turns.");
  return "";
};
FXSPEC[bsId("Scent Trail")] = ["bt_us", "bt_td"];
FX[bsId("Hidden Nest")] = function (k, p) {
  var n = +p.bt_dn,
    gs = bsGuards(n);
  if (!cells[n] || !cells[n].dungeon || !gs.length) return "Pick a dungeon that has guardians.";
  gs.forEach(function (g) {
    var c = { id: G.nid++, def: "guardian", owner: 9, at: n, hp: g.full.length, left: 0, dice: g.full.slice(), full: g.full.slice() };
    if (g.gk) c.gk = g.gk;
    if (g.seen) c.seen = g.seen.slice();
    G.units.push(c);
  });
  if (G.dgc && G.dgc[n] != null) G.dgc[n] *= 2;
  if (G.tr) tSync();
  plog(k, "🐺 Hidden Nest: the guardians of " + cells[n].name + " are doubled.");
  return "";
};
FXSPEC[bsId("Hidden Nest")] = ["bt_dn"];
FX[bsId("Trophy Pelts")] = function (k) {
  var g = Math.min(10, 2 * bsAllies(k).length);
  G.gold[k] += g;
  log("🐺 " + F[k].name + "’s Trophy Pelts pay " + g + "g.");
  return "";
};
FXSPEC[bsId("Trophy Pelts")] = [];
FX[bsId("Tribal Drums")] = function (k, p) {
  var n = +p.bt_gr,
    c = Math.min(4, bsFx().bd[k]);
  if (!bsAllies(k).some(function (u) { return u.at === n; })) return "Pick a space with your allied guardians.";
  if (c < 1) return "You have not defeated a dungeon yet.";
  for (var i = 0; i < c; i++) bsSpawn(k, n);
  log("🐺 " + F[k].name + "’s Tribal Drums call " + c + " allied guardian" + (c === 1 ? "" : "s") + " to " + cells[n].name + ".");
  return "";
};
FXSPEC[bsId("Tribal Drums")] = ["bt_gr"];
/* land steps from one space to every other land space (dungeons only as the last step when `dun` is set) */
function bsSteps(a, dun) {
  var d = {},
    q = [a];
  d[a] = 0;
  for (var i = 0; i < q.length; i++)
    cells[q[i]].nb.forEach(function (w) {
      if (d[w] !== undefined) return;
      if (!bsLand(w) && !(dun && cells[w].dungeon)) return;
      d[w] = d[q[i]] + 1;
      if (bsLand(w)) q.push(w);
    });
  return d;
}
var BSORD = { go: 1, hunt: 1, dun: 1, def: 1, scat: 1 };
FX[bsId("Command")] = function (k, p) {
  var n = +p.bt_gr,
    od = String(p.bt_od),
    t = p.bt_tg === "" || p.bt_tg === undefined ? -1 : +p.bt_tg,
    g = bsAllies(k).filter(function (u) {
      return u.at === n;
    });
  if (!g.length) return "Pick a space with your allied guardians.";
  if (!BSORD[od]) return "Pick an order.";
  var fresh = function (u) {
      delete u.ord;
      delete u.tg;
    },
    at = [t],
    txt = "";
  if (od === "scat") {
    var foes = bsEnemyUnits(k),
      d = bsSteps(n),
      sp = [];
    foes.forEach(function (u) {
      if (sp.indexOf(u.at) < 0) sp.push(u.at);
    });
    if (!sp.length) return "There are no enemy groups to scatter towards.";
    sp.sort(function (a, b) {
      return (d[a] === undefined ? 99 : d[a]) - (d[b] === undefined ? 99 : d[b]) || a - b;
    });
    g.forEach(function (u, i) {
      fresh(u);
      var sq = sp[i % sp.length];
      u.tg = {
        ids: foes
          .filter(function (x) {
            return x.at === sq;
          })
          .map(function (x) {
            return x.id;
          }),
      };
    });
    at = sp.slice(0, Math.max(1, g.length));
    txt = "scatter to hunt " + Math.min(g.length, sp.length) + " enemy group" + (Math.min(g.length, sp.length) === 1 ? "" : "s");
  } else {
    if (!cells[t] || t < 0) return "Pick a space for the order.";
    if (od === "hunt") {
      var ids = bsEnemyUnits(k)
        .filter(function (u) {
          return u.at === t;
        })
        .map(function (u) {
          return u.id;
        });
      if (!ids.length) return "Pick a land space with enemy units.";
      g.forEach(function (u) {
        fresh(u);
        u.tg = { ids: ids.slice() };
      });
      txt = "hunt the group at " + cells[t].name;
    } else if (od === "dun") {
      if (!cells[t].dungeon || !bsGuards(t).length) return "Pick a dungeon that has guardians.";
      if (dClosed(t)) return "That dungeon is sealed this turn.";
      g.forEach(function (u) {
        fresh(u);
        u.ord = { t: "dun", at: t, tok: (G.dTok && G.dTok[t]) || 0 };
      });
      txt = "attack " + cells[t].name;
    } else {
      if (!bsLand(t)) return "Pick a land space.";
      g.forEach(function (u) {
        fresh(u);
        u.ord = { t: od, at: t };
      });
      txt = (od === "def" ? "defend " : "go to ") + cells[t].name;
    }
  }
  bsX(bsId("Command"), at, { gd: n === t ? [] : [n] });
  log("🐺 " + F[k].name + "’s Command: the allied guardians at " + cells[n].name + " " + txt + ".");
  return "";
};
FXSPEC[bsId("Command")] = ["bt_gr", "bt_od", "bt_tg"];
window.RealmBeast = { allies: bsAllies, spawn: bsSpawn, moveAll: bsMoveAll, flush: bsFlush, trails: scTrails, trailPath: scPath, trailStarts: scStarts, id: bsId };
