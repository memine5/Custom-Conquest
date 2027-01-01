/* ===== Spark deck (fire, embers and ash: ignited spaces, fire walls, explosions) =====
   Ignited spaces hurt enemy units that start the Conquest phase in them. Land and sea spaces can ignite; Flying units are immune to the burn.
   State (all in G.fx so it travels with saves and snapshots):
     G.fx.ign   [{at,o,u}]   ignited space, owner o, active through turn u
     G.fx.wall  [{a,b,o,u}]  fire wall on two spaces (units entering either take an attack), active through u
     G.fx.scorch/fstorm [{r,o,u}] region effects, active through turn u
     G.fx.rheat [turn per seat]  Rolling heat: storm surge range +1 this turn
     G.fx.smk   [turn per seat]  Smouldering ruins played this turn
     G.fx.capt  {t, by:[[cells]]} spaces captured by each seat in the latest Conquest phase */
var SPKC = "#e2571f";
BDECKS.push([
  "spark",
  "Spark",
  "Fire, embers and ash: set spaces alight, wall off the map with flame, burn what stands in the fire and blow up a Wizard for a final blaze.",
  SPKC,
]);
BC.spark = [
  [2, "Move", "Ignite", "Ignite an allied space for 3 turns."],
  [2, "Move", "Hurl Torch", "Ignite a space next to one of your units for 3 turns."],
  [1, "Move", "Wildfire", "Pick an ignited space. All adjacent spaces become ignited for 2 turns."],
  [1, "Income", "Scorched Earth", "Pick a region next to your spaces. Enemy units that move through a space in it pay you 1g, up to 10g in total and 10g from each player."],
  [
    1,
    "Move",
    "Wall of Fire",
    "Pick a space next to an allied space, and a second space within two spaces of it. Create a wall of fire between them. Units that enter either space take a 1d10 attack.",
  ],
  [2, "Any", "Fireball", "Ignite a space for 1 turn and deal 1 hit to it and to each adjacent space."],
  [
    1,
    "Conquest",
    "Firestorm",
    "Pick a region next to your spaces. All units in it, yours included, take a 1d6 attack when moving within it.",
  ],
  [2, "Recruit", "Ember Trap", "Place a hidden Trap card. When triggered, the enemy units are Frozen and the space ignites."],
  [1, "Draw", "Rising Heat", "Storm surge range is 1 space longer this turn."],
  [1, "Income", "Kindle", "Gain 1g for each ignited space (max 10g) and draw 2 Event cards."],
  [
    2,
    "Move",
    "Blaze of Glory",
    "Pick a Wizard. It gets +1 move and Flying, then explodes at the start of the Combat phase. It dies and deals 5 hits to its space and 2 hits to each adjacent space, split between all units there, allied units included.",
  ],
  [
    1,
    "Recruit",
    "Volcanic Fumes",
    "Place 2 hidden Trap cards. Each triggers when an adjacent space ignites. Its own space then ignites and deals its ignite damage at once.",
  ],
  [1, "Conquest", "Smouldering Ruins", "Spaces you capture this turn ignite for 2 turns."],
  [
    1,
    "Conquest",
    "Backflash",
    "Deal 1 hit to each enemy space adjacent to an ignited space (once for each ignited space next to it).",
  ],
  [1, "Combat", "Napalm", "Ignite the space of one of your battles for 1 turn. Deal 2 hits to its enemy units."],
];
/* add Spark to the built-in library without rebuilding it (the wording pass of earlier decks stays applied) */
(function () {
  var bl = builtinLib(),
    sd = bl.decks.filter(function (d) {
      return d.id === "spark";
    })[0],
    ci = BUILTIN_LIB.decks.findIndex(function (d) {
      return d.kind;
    });
  if (sd && !BUILTIN_LIB.decks.some(function (d) { return d.id === "spark"; })) {
    if (ci < 0) BUILTIN_LIB.decks.push(sd);
    else BUILTIN_LIB.decks.splice(ci, 0, sd);
    bl.cards.forEach(function (c) {
      if (c.deck === "spark") BUILTIN_LIB.cards.push(c);
    });
  }
})();
(function () {
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      if (LIB && LIB.decks && LIB.cards && !LIB.cleared && !LIB.fix23) {
        if (!LIB.decks.some(function (d) { return d.id === "spark"; })) {
          var bd = BUILTIN_LIB.decks.filter(function (d) { return d.id === "spark"; })[0],
            ci = LIB.decks.findIndex(function (d) { return d.kind; });
          if (bd) {
            if (ci < 0) LIB.decks.push(Object.assign({}, bd));
            else LIB.decks.splice(ci, 0, Object.assign({}, bd));
          }
          BUILTIN_LIB.cards.forEach(function (c) {
            if (c.deck === "spark" && !LIB.cards.some(function (x) { return x.id === c.id; })) LIB.cards.push(Object.assign({}, c));
          });
        }
        LIB.fix23 = 1;
      }
    } catch (e) {}
  };
})();
Object.assign(FLAV, {
  "spark-ignite": "Everything burns if you are patient.",
  "spark-hurl-torch": "A little light for their lands.",
  "spark-wildfire": "The wind did the rest.",
  "spark-scorched-earth": "Nothing grows here. Nothing passes for free.",
  "spark-wall-of-fire": "Step through. I dare you.",
  "spark-fireball": "Light the sky, then light the ground.",
  "spark-firestorm": "Ash falls on friend and foe alike.",
  "spark-ember-trap": "It was warm underfoot a moment ago.",
  "spark-rising-heat": "The sea boils at the edges.",
  "spark-kindle": "Every flame is a coin, every coin a spark.",
  "spark-blaze-of-glory": "Burn bright. Burn once.",
  "spark-volcanic-fumes": "The ground breathes out, and the air catches.",
  "spark-smouldering-ruins": "What you take, you may as well warm.",
  "spark-backflash": "The fire remembers every neighbour.",
  "spark-napalm": "It clings. That is the point.",
});
SPACEK.push("sp_own", "sp_foe", "sp_ign", "sp_reg", "sp_w1", "sp_w2", "sp_wz", "sp_bat", "sp_t2", "sp_any");
TRAPT["spark-ember-trap"] = { t: "ember", hid: 1, ic: "🔥", n: "Ember Trap" };
TRAPT["spark-volcanic-fumes"] = { t: "fumes", hid: 1, ic: "🌋", n: "Volcanic Fumes" };

/* ---------- state helpers ---------- */
function spLand(n) {
  var c = cells[n];
  return !!c && !c.dungeon;
}
function spIgnAt(n) {
  var f = G && G.fx;
  return ((f && f.ign) || []).filter(function (x) {
    return x.at === n && G.turn <= x.u;
  });
}
function spIgnAll() {
  var f = G && G.fx,
    o = [];
  ((f && f.ign) || []).forEach(function (x) {
    if (G.turn <= x.u && o.indexOf(x.at) < 0) o.push(x.at);
  });
  return o;
}
function spFoeOwners(k, n) {
  var c = {};
  G.units.forEach(function (u) {
    if (u.at === n && !u.dead && !u.cd && !neut(u) && foe(k, u.owner)) c[u.owner] = (c[u.owner] || 0) + 1;
  });
  return Object.keys(c).map(Number);
}
function spHit(k, n, o, amt, card, ids) {
  if (amt > 0) trapHit({ o: k, t: card || "sp-fire" }, n, o, amt, 0, false, ids);
}
/* every Spark damage card shows under its own name and icon, not as an Ember Trap */
(function () {
  var NM = { "sp-fire": "Fire", "sp-fireball": "Fireball", "sp-firestorm": "Firestorm", "sp-wall": "Wall of Fire", "sp-blaze": "Blaze of Glory", "sp-backflash": "Backflash", "sp-napalm": "Napalm", "sl-shatter": "Shatter", "sl-madness": "Spreading Madness", "na-vines": "Strangling Vines" },
    IC = { "sp-fire": "🔥", "sp-fireball": "☄️", "sp-firestorm": "🔥", "sp-wall": "🔥", "sp-blaze": "💥", "sp-backflash": "🔥", "sp-napalm": "🔥", "sl-shatter": "🧊", "sl-madness": "👁️", "na-vines": "🌿" },
    tn = TRAPT_NAME,
    ti = trapIcon;
  TRAPT_NAME = function (t) {
    return NM[t] || tn(t);
  };
  trapIcon = function (t) {
    return IC[t] || ti(t);
  };
})();
/* one card, one animation: the hit events a card made after on0 are joined into a single event that lands every hit on its own space */
function spMerge(on0, lab) {
  var oa = G.oa;
  if (!oa || !oa.ev) return;
  var ev = oa.ev.filter(function (e) {
    return e.n > on0;
  });
  if (ev.length < 2) return;
  var m = { n: ev[ev.length - 1].n, at: ev[0].at, lab: lab, h: [], r: [], g: [] },
    sp = {};
  ev.forEach(function (e) {
    sp[e.at] = 1;
    (e.h || []).forEach(function (h) {
      h.sp = e.at;
      m.h.push(h);
    });
    (e.g || []).forEach(function (g) {
      g.sp = e.at;
      m.g.push(g);
    });
  });
  if (Object.keys(sp).length > 1) m.nocam = 1;
  oa.ev = oa.ev.filter(function (e) {
    return e.n <= on0;
  });
  m.h = m.h.slice(0, 40);
  m.g = m.g.slice(0, 60);
  oa.ev.push(m);
}
/* roll one attack die per unit: like unit attacks, a d6 hits on a 6; a d10 hits on a 6 or more */
/* a blast that hits every unit in the space, the caster's own and allied ones too */
function spHitAll(k, n, o, amt) {
  if (amt > 0) trapHit({ o: k, t: "sp-blaze" }, n, o, amt, 0, true);
}
function spDice(count, sides) {
  var h = 0;
  for (var i = 0; i < count; i++) if (1 + Math.floor(Math.random() * sides) >= 6) h++;
  return h;
}
function spRegionOf(n) {
  return cells[n] ? cells[n].reg : -1;
}
function spRegCells(r) {
  return regs[r] ? regs[r].cells : [];
}
function spRegName(r) {
  var cs = spRegCells(r);
  return "Region of " + (cs.length ? cells[cs[0]].name : "?");
}
/* a sea space nobody owns (or you or an ally own) that touches your or an ally's land counts as allied for card picks */
function seaAlly(k, n) {
  var c = cells[n];
  if (!c || !c.sea || c.dungeon) return false;
  if (c.owner && !ownC(c, k) && !allied(k, c.owner)) return false;
  return c.nb.some(function (w) {
    var d = cells[w],
      ow = d.owner;
    return !d.sea && !d.dungeon && ow && (ow === k || ownC(d, k) || allied(k, ow));
  });
}
function spNextToAllied(k, n) {
  return cells[n].nb.some(function (w) {
    var ow = cells[w].owner;
    return (ow && (ow === k || allied(k, ow))) || seaAlly(k, w);
  });
}
function spNearMine(k, r) {
  return spRegCells(r).some(function (n) {
    var c = cells[n];
    return (
      ownC(c, k) ||
      c.nb.some(function (w) {
        return ownC(cells[w], k);
      })
    );
  });
}
function spIgnite(n, k, turns) {
  if (!spLand(n)) return false;
  var f = ensureFx();
  f.ign = f.ign || [];
  var u = G.turn + turns - 1,
    ex = f.ign.filter(function (x) {
      return x.at === n && x.o === k && G.turn <= x.u;
    })[0];
  if (ex) ex.u = Math.max(ex.u, u);
  else f.ign.push({ at: n, o: k, u: u });
  log("🔥 " + cells[n].name + " is ignited for " + turns + (turns === 1 ? " turn" : " turns") + ".");
  /* Volcanic Fumes: any trap next to this space lights its own space at once */
  var tr = (G.traps || []).filter(function (t) {
    return t.t === "fumes" && cells[n].nb.indexOf(t.at) >= 0;
  });
  tr.forEach(function (t) {
    G.traps = G.traps.filter(function (x) {
      return x !== t;
    });
    log("⚠ " + F[t.o].name + "’s Volcanic Fumes at " + cells[t.at].name + " catch alight!");
    G.tfx = { t: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ev: [{ at: t.at, k: "fumes", o: t.o }] };
    spIgnite(t.at, t.o, 2);
    spTickAt(t.at);
  });
  return true;
}
/* the ignite damage for one space: each enemy unit of the igniter rolls a d6 */
function spTickAt(n) {
  var seen = {};
  spIgnAt(n).forEach(function (x) {
    spFoeNow(x.o, n, seen);
  });
}
function spFoeNow(o, n, seen) {
  spFoeOwners(o, n).forEach(function (v) {
    var key = o + "|" + v;
    if (seen && seen[key]) return;
    if (seen) seen[key] = 1;
    var ids = G.units
      .filter(function (u) {
        return u.at === n && !u.dead && !u.cd && u.owner === v && !kw(u, "flying");
      })
      .map(function (u) {
        return u.id;
      });
    if (!ids.length) return;
    var h = spDice(ids.length, G.bs && typeof trophyHas === "function" && trophyHas(o, "spark") ? 8 : 6);
    log("🔥 The fire at " + cells[n].name + " attacks " + F[v].name + "’s units: " + h + (h === 1 ? " hit." : " hits."));
    spHit(o, n, v, h, 0, ids);
  });
}
(function () {
  var c0 = conquest;
  conquest = function () {
    /* ignited spaces burn the units that start the Conquest phase in them */
    try {
      var f = G.fx;
      if (f && f.ign) {
        f.ign = f.ign.filter(function (x) {
          return G.turn <= x.u;
        });
        spIgnAll().forEach(function (n) {
          spTickAt(n);
        });
      }
    } catch (e) {}
    var before = cells.map(function (c) {
      return c.owner;
    });
    c0.apply(this, arguments);
    try {
      var by = [];
      for (var k = 0; k <= MAXP; k++) by.push([]);
      cells.forEach(function (c, n) {
        if (c.owner && c.owner !== before[n] && by[c.owner]) by[c.owner].push(n);
      });
      ensureFx().capt = { t: G.turn, by: by };
    } catch (e) {}
  };
})();

/* ---------- movement hooks: fire walls, Scorched earth, Firestorm, Rising heat ---------- */
/* the units that just moved (and are still there): only they are attacked by walls and storms */
function spMoved(sl, n, mo) {
  return (sl || []).filter(function (u) {
    return u && !u.dead && u.at === n && u.owner === mo;
  });
}
function spStep(n, mo, sl, from) {
  var f = G.fx;
  if (!f) return;
  (f.wall || []).forEach(function (w) {
    if (G.turn > w.u || (w.a !== n && w.b !== n) || !foe(w.o, mo) || mo === 9) return;
    var mu = spMoved(sl, n, mo),
      on0 = qkMark(),
      h = spDice(mu.length, 10);
    log("🔥 The wall of fire at " + cells[n].name + " attacks " + F[mo].name + "’s units that moved in: " + h + (h === 1 ? " hit." : " hits."));
    spHit(w.o, n, mo, h, "sp-wall", mu.map(function (u) { return u.id; }));
    qkMark(on0, n, "fire");
  });
  (f.fstorm || []).forEach(function (s) {
    if (crOn() && mo !== s.o && allied(mo, s.o)) return;
    if (G.turn > s.u || spRegionOf(n) !== s.r || from === undefined || spRegionOf(from) !== s.r) return;
    var mu = spMoved(sl, n, mo),
      on0 = qkMark(),
      h = spDice(mu.length, 6);
    log("🔥 The firestorm attacks " + F[mo].name + "’s units that moved to " + cells[n].name + ": " + h + (h === 1 ? " hit." : " hits."));
    spHit(s.o, n, mo, h, "sp-firestorm", mu.map(function (u) { return u.id; }));
    qkMark(on0, n, "fire");
  });
  (f.scorch || []).forEach(function (s) {
    if (G.turn > s.u || spRegionOf(n) !== s.r || !foe(s.o, mo) || mo === 9) return;
    s.pd = s.pd || {};
    var pay = Math.min(1, noSeat(mo) ? 1 : G.gold[mo] || 0, 10 - (s.g || 0), 10 - (s.pd[mo] || 0));
    if (pay <= 0) return;
    s.g = (s.g || 0) + pay;
    s.pd[mo] = (s.pd[mo] || 0) + pay;
    if (!noSeat(mo)) G.gold[mo] -= pay;
    G.gold[s.o] += pay;
    log(F[mo].name + " pays " + F[s.o].name + " 1g to cross scorched earth at " + cells[n].name + ".");
  });
}
(function () {
  var s0 = stormSurge;
  stormSurge = function (n, mo, moved, from) {
    s0.apply(this, arguments);
    try {
      spStep(n, mo, moved, from);
      spStorm2(n, mo, from);
    } catch (e) {}
  };
})();
/* Rising heat: surging units two spaces away also strike */
function spStorm2(n, mo, from) {
  var f = G.fx;
  if (!f || !f.rheat) return;
  var es = G.units.filter(function (e) {
    if (e.owner === mo || neut(e) || allied(e.owner, mo) || e.dead || f.rheat[e.owner] !== G.turn) return false;
    if (!(kw(e, "storm surge") || hasSt(e,"Granted: Storm surge"))) return false;
    var ec = cells[e.at];
    if (ec.sea !== cells[n].sea || ec.nb.indexOf(n) >= 0 || e.at === n) return false;
    var d2 = ec.nb.some(function (w) {
      return cells[w].sea === ec.sea && cells[w].nb.indexOf(n) >= 0;
    });
    var wasNear =
      from !== undefined &&
      cells[from] &&
      (from === e.at ||
        ec.nb.indexOf(from) >= 0 ||
        ec.nb.some(function (w) {
          return cells[w].nb.indexOf(from) >= 0;
        }));
    return d2 && !(wasNear && cells[from].sea === ec.sea);
  });
  if (!es.length || !G.units.some(function (u) { return u.at === n && u.owner === mo && !u.dead; })) return;
  var fb = { at: n, att: {}, round: 0, log: [], remote: {}, assist: {}, ss: 1 },
    r = rollSet(fb, es),
    on0 = qkMark(),
    res;
  oocRun(n, "Storm surge at " + cells[n].name, es[0], null, function (cx) {
    fb.hx = cx.hx;
    fb.rx = cx.rx;
    res = applyHits(fb, r, mo);
    cx.rx.forEach(function (x, i) {
      if (r[i] && r[i].u && r[i].u.at !== n) x.fa = r[i].u.at;
    });
  });
  qkMark(on0, n, "surge", es);
  rep(fb, "Storm surge at " + cells[n].name, r, res);
  purge();
  fb.log
    .slice()
    .reverse()
    .forEach(function (l) {
      log(l);
    });
}

/* ---------- Blaze of Glory: the Wizard explodes when the Combat phase starts, before battles are declared ---------- */
(function () {
  var sb0 = startBattles;
  startBattles = function () {
    try {
      spBlaze();
    } catch (e) {}
    return sb0.apply(this, arguments);
  };
})();
/* Blaze of Glory: 5 hits on its own space and 2 on each adjacent one, each on a random unit there (any player's, neutral guards excepted); returns the hits per seat */
function spBlastSplit(n, hits, k) {
  var us = G.units.filter(function (u) {
      return u.at === n && !u.dead && !u.cd && !neut(u) && !crMate(u, k);
    }),
    by = {};
  if (!us.length) return by;
  for (var i = 0; i < hits; i++) {
    var o = us[Math.floor(Math.random() * us.length)].owner;
    by[o] = (by[o] || 0) + 1;
  }
  return by;
}
function spBlaze() {
  G.units
    .filter(function (u) {
      return !u.dead && hasSt(u,"Primed");
    })
    .forEach(function (u) {
      var n = u.at,
        k = u.owner,
        on0 = G.oa ? G.oa.n : 0;
      crCardTok("b");
      log("💥 " + F[k].name + "’s Wizard explodes at " + cells[n].name + "!");
      u.dead = true;
      purge();
      G.fx = G.fx || {};
      G.fx.bzq = (G.fx.bzq || []).slice(-5);
      G.fx.bzq.push({ id: G.nid++, at: n });
      var hitSp = 0;
      [n].concat(cells[n].nb).forEach(function (sp) {
        if (cells[sp].dungeon) return;
        var by = spBlastSplit(sp, sp === n ? 5 : 2, k);
        Object.keys(by).forEach(function (o) {
          hitSp++;
          spHitAll(k, sp, +o, by[o]);
        });
      });
      crCardTok();
      spMerge(on0, "Blaze of Glory");
      log("💥 The blast reaches " + hitSp + (hitSp === 1 ? " group." : " groups."));
      /* the star plays first: the damage and deaths are shown with the BOOM */
      if (G.oa && G.oa.ev)
        G.oa.ev.forEach(function (ev) {
          if (ev.n > on0 && ev.dl === undefined) {
            ev.dl = 2300;
            ev.nocam = 1;
          }
        });
    });
}
(function () {
  var kw1 = kw;
  kw = function (u, k) {
    if (u && G && k === "flying" && hasSt(u,"Primed") && !u.dead) return true;
    return kw1(u, k);
  };
})();

/* ---------- pick options and reasons ---------- */
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    var seen = {};
    if (kind === "sp_own") {
      cells.forEach(function (c, n) {
        if (spLand(n) && (ownC(c, k) || (c.owner && allied(c.owner, k)) || (c.sea && seaAlly(k, n)))) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sp_foe") {
      cells.forEach(function (c, n) {
        if (!spLand(n)) return;
        var near = c.nb.some(function (w) {
          return G.units.some(function (u) {
            return u.at === w && u.owner === k && !u.dead && !u.cd;
          });
        });
        if (near) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sp_ign") {
      spIgnAll().forEach(function (n) {
        o.push([n, cells[n].name]);
      });
      return true;
    }
    if (kind === "sp_any") {
      cells.forEach(function (c, n) {
        if (spLand(n) && !c.sea) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sp_reg") {
      regs.forEach(function (rg, r) {
        if (rg.cells.length && spNearMine(k, r))
          rg.cells.forEach(function (n) {
            o.push([n, spRegName(r)]);
          });
      });
      return true;
    }
    if (kind === "sp_w1") {
      cells.forEach(function (c, n) {
        if (!c.dungeon && spNextToAllied(k, n)) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sp_w2") {
      var a = +P.sp_w1;
      if (!cells[a]) return true;
      cells.forEach(function (c, n) {
        if (c.dungeon || n === a) return;
        var d1 = cells[a].nb.indexOf(n) >= 0,
          d2 =
            !d1 &&
            cells[a].nb.some(function (w) {
              return cells[w].nb.indexOf(n) >= 0;
            });
        if (d1 || d2) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sp_wz") {
      G.units.forEach(function (u) {
        if (u.dead || u.cd || u.owner !== k || u.def !== "wizard" || seen[u.at]) return;
        seen[u.at] = 1;
        var cnt = G.units.filter(function (x) {
          return x.at === u.at && x.owner === k && x.def === "wizard" && !x.dead;
        }).length;
        o.push([u.at, "Wizard at " + cells[u.at].name + (cnt > 1 ? " (" + cnt + " Wizards)" : "")]);
      });
      return true;
    }
    if (kind === "sp_bat") {
      G.units.forEach(function (u) {
        if (u.dead || u.cd || u.owner !== k || seen[u.at] || !battleAt(u.at)) return;
        seen[u.at] = 1;
        if (spLand(u.at)) o.push([u.at, cells[u.at].name]);
      });
      return true;
    }
    if (kind === "sp_t2") {
      cells.forEach(function (c, n) {
        if (trapOK(k, n, "fumes") && n !== +P.tat) o.push([n, c.name]);
      });
      return true;
    }
    return o2(k, kind, id, P, o);
  };
  var w0 = fxWhyNot;
  fxWhyNot = function (kind, id, n) {
    var m = {
      sp_own: "Choice: a space you or an ally control.",
      sp_foe: "Choice: a space next to one of your units.",
      sp_ign: "Choice: an ignited space.",
      sp_any: "Choice: a land space.",
      sp_reg: "Choice: a region next to your spaces.",
      sp_w1: "Choice: a space next to a space you or an ally control.",
      sp_w2: "Choice: a space within two spaces of the first one.",
      sp_wz: "You have no Wizard here.",
      sp_bat: "Choice: the space of one of your battles.",
      sp_t2: "A trap can’t be placed here.",
    };
    return m[kind] || w0(kind, id, n);
  };
})();

/* ---------- card effects ---------- */
function spSet(key, k) {
  var f = ensureFx();
  f[key] = f[key] || seatArr(0);
  f[key][k] = G.turn;
}
FX["spark-ignite"] = function (k, p) {
  var n = +p.sp_own;
  if (!spLand(n) || !(ownC(cells[n], k) || allied(cells[n].owner, k) || (cells[n].sea && seaAlly(k, n)))) return "Pick a space you or an ally control.";
  spIgnite(n, k, 3);
  return "";
};
FXSPEC["spark-ignite"] = ["sp_own"];
FX["spark-hurl-torch"] = function (k, p) {
  var n = +p.sp_foe;
  if (!spLand(n) || !cells[n].nb.some(function (w) {
    return G.units.some(function (u) {
      return u.at === w && u.owner === k && !u.dead && !u.cd;
    });
  }))
    return "Pick a space next to one of your units.";
  spIgnite(n, k, 3);
  return "";
};
FXSPEC["spark-hurl-torch"] = ["sp_foe"];
FX["spark-wildfire"] = function (k, p) {
  var n = +p.sp_ign;
  if (!spIgnAt(n).length) return "Pick an ignited space.";
  cells[n].nb.forEach(function (w) {
    if (spLand(w)) spIgnite(w, k, 2);
  });
  return "";
};
FXSPEC["spark-wildfire"] = ["sp_ign"];
FX["spark-scorched-earth"] = function (k, p) {
  var r = spRegionOf(+p.sp_reg);
  if (r < 0 || !spNearMine(k, r)) return "Pick a region next to your spaces.";
  var f = ensureFx();
  f.scorch = (f.scorch || []).filter(function (s) {
    return G.turn <= s.u;
  });
  f.scorch.push({ r: r, o: k, u: G.turn + 1, g: 0, pd: {} });
  log(F[k].name + " scorches the earth in the " + spRegName(r) + ": enemy units moving through pay 1g.");
  return "";
};
FXSPEC["spark-scorched-earth"] = ["sp_reg"];
FX["spark-wall-of-fire"] = function (k, p) {
  var a = +p.sp_w1,
    b = +p.sp_w2;
  if (!cells[a] || !cells[b] || a === b || cells[a].dungeon || cells[b].dungeon) return "Pick two different spaces.";
  if (!spNextToAllied(k, a)) return "The first space must be next to a space you or an ally control.";
  var near =
    cells[a].nb.indexOf(b) >= 0 ||
    cells[a].nb.some(function (w) {
      return cells[w].nb.indexOf(b) >= 0;
    });
  if (!near) return "The two spaces must be within two spaces of each other.";
  var f = ensureFx();
  f.wall = (f.wall || []).filter(function (w) {
    return G.turn <= w.u;
  });
  f.wall.push({ a: a, b: b, o: k, u: G.turn + 2 });
  log("🔥 " + F[k].name + " raises a wall of fire between " + cells[a].name + " and " + cells[b].name + " for 3 turns.");
  return "";
};
FXSPEC["spark-wall-of-fire"] = ["sp_w1", "sp_w2"];
FX["spark-fireball"] = function (k, p) {
  var n = +p.sp_any;
  if (!spLand(n) || cells[n].sea) return "Pick a land space.";
  spIgnite(n, k, 1);
  var on0 = G.oa ? G.oa.n : 0;
  [n].concat(cells[n].nb).forEach(function (c) {
    if (cells[c].dungeon) return;
    spFoeOwners(k, c).forEach(function (o) {
      spHit(k, c, o, 1, "sp-fireball");
    });
  });
  spMerge(on0, "Fireball");
  return "";
};
FXSPEC["spark-fireball"] = ["sp_any"];
FX["spark-firestorm"] = function (k, p) {
  var r = spRegionOf(+p.sp_reg);
  if (r < 0 || !spNearMine(k, r)) return "Pick a region next to your spaces.";
  var f = ensureFx();
  f.fstorm = (f.fstorm || []).filter(function (s) {
    return G.turn <= s.u;
  });
  f.fstorm.push({ r: r, o: k, u: G.turn + 1 });
  log("🔥 " + F[k].name + " calls a firestorm over the " + spRegName(r) + ": units moving within it take an attack.");
  return "";
};
FXSPEC["spark-firestorm"] = ["sp_reg"];
function spTrapFx(id, label) {
  FX[id] = function (k, p) {
    var n = +p.tat;
    if (!trapOK(k, n, TRAPT[id].t)) return "Traps go on a land space you control, or one next to it, with no enemy units.";
    placeTrap(k, id, n);
    return "";
  };
  FXSPEC[id] = ["tat"];
}
spTrapFx("spark-ember-trap");
FX["spark-volcanic-fumes"] = function (k, p) {
  var a = +p.tat,
    b = +p.sp_t2;
  if (!trapOK(k, a, "fumes") || !trapOK(k, b, "fumes") || a === b) return "Pick two different land spaces for the traps.";
  placeTrap(k, "spark-volcanic-fumes", a);
  placeTrap(k, "spark-volcanic-fumes", b);
  return "";
};
FXSPEC["spark-volcanic-fumes"] = ["tat", "sp_t2"];
FX["spark-rising-heat"] = function (k) {
  spSet("rheat", k);
  log(F[k].name + "’s storm surge reaches 1 space further this turn.");
  return "";
};
FXSPEC["spark-rising-heat"] = [];
FX["spark-kindle"] = function (k) {
  var n = Math.min(10, spIgnAll().length);
  G.gold[k] += n;
  var d = drawNoLimit(k, 2);
  log(F[k].name + " gains " + n + "g from the fires and draws " + d + (d === 1 ? " Event card." : " Event cards."));
  return "";
};
FXSPEC["spark-kindle"] = [];
FX["spark-blaze-of-glory"] = function (k, p) {
  var n = +p.sp_wz,
    w = G.units.filter(function (u) {
      return u.at === n && u.owner === k && u.def === "wizard" && !u.dead && !u.cd && !hasSt(u,"Primed");
    })[0];
  if (!w) return "Pick a space with one of your Wizards.";
  setSt(w, "Primed", G.turn);
  w.left += 1;
  log("💥 " + F[k].name + "’s Wizard at " + cells[n].name + " blazes: +1 move and Flying, then it explodes at the start of the Combat phase.");
  return "";
};
FXSPEC["spark-blaze-of-glory"] = ["sp_wz"];
FX["spark-smouldering-ruins"] = function (k) {
  var c = G.fx && G.fx.capt,
    L = c && c.t === G.turn ? c.by[k] || [] : [];
  L.forEach(function (n) {
    spIgnite(n, k, 2);
  });
  log(F[k].name + (L.length ? " sets " + L.length + " captured space" + (L.length === 1 ? "" : "s") + " smouldering." : " captured nothing to burn."));
  return "";
};
FXSPEC["spark-smouldering-ruins"] = [];
FX["spark-backflash"] = function (k) {
  var any = 0,
    on0 = G.oa ? G.oa.n : 0;
  cells.forEach(function (c, n) {
    if (c.dungeon) return;
    var cnt = c.nb.filter(function (w) {
      return spIgnAt(w).length > 0;
    }).length;
    if (!cnt) return;
    spFoeOwners(k, n).forEach(function (o) {
      any = 1;
      spHit(k, n, o, cnt, "sp-backflash");
    });
  });
  spMerge(on0, "Backflash");
  if (!any) log(F[k].name + "’s Backflash finds no enemy units next to a fire.");
  return "";
};
FXSPEC["spark-backflash"] = [];
FX["spark-napalm"] = function (k, p) {
  var n = +p.sp_bat;
  if (!battleAt(n) || !spLand(n)) return "Pick the space of one of your battles.";
  spIgnite(n, k, 1);
  spFoeOwners(k, n).forEach(function (o) {
    spHit(k, n, o, 2, "sp-napalm");
  });
  return "";
};
FXSPEC["spark-napalm"] = ["sp_bat"];

/* ---------- map marks ---------- */
(function () {
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    d0.apply(this, arguments);
    try {
      if (!tokG || !G || !G.fx || mtOn()) return;
      spIgnAll().forEach(function (n) {
        if (fogged(n)) return;
        var c = cells[n],
          ig = spIgnAt(n)[0],
          g = el("g", { class: "spark-ign" }, tokG),
          left = ig ? ig.u - G.turn + 1 : 1;
        tokG.insertBefore(g, tokG.firstChild); /* drawn under the units */
        /* spaces a boss has set on fire have their own picture (998-ability-marks) */
        if (!(abMarksOn() && abBurns(n))) sparkMark(g, c.p[0], c.p[1]);
        else el("path", { d: c.d, fill: "transparent" }, g);
        var tt = el("title", {}, g);
        tt.textContent = "Ignited (" + left + (left === 1 ? " turn" : " turns") + " left): enemy units that start the Conquest phase here are attacked.";
      });
      ((G.fx.wall || [])
        .filter(function (w) {
          return G.turn <= w.u;
        })
      ).forEach(function (w) {
        if (fogged(w.a) || fogged(w.b)) return;
        var a = cells[w.a],
          b = cells[w.b],
          ln = el("g", { class: "spark-wall" }, tokG);
        sparkWallLine(ln, a, b);
        var tt = el("title", {}, ln);
        tt.textContent = "Wall of fire (" + F[w.o].name + "): units entering either space take an attack.";
      });
    } catch (e) {}
  };
})();
window.RealmSpark = {
  get LIB() {
    return LIB;
  },
  FX: FX,
  pickOptions: function (k, kind, id, P) {
    return fxOptsBase(k, kind, id, P);
  },
  spIgnite: spIgnite,
  spIgnAll: spIgnAll,
  spTickAt: spTickAt,
  spStep: spStep,
  spBlaze: spBlaze,
  spBlastSplit: spBlastSplit,
};
