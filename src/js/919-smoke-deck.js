/* ===== Smoke deck (smoke, shadows and blades from the dark) =====
   State (all in G.fx so it travels with saves and snapshots):
     G.fx.smoke {cellId: {o, ow, rv:{seat:turn}, bomb, spd, ch}}  smoke on a space: o = who covered it, ow = who held the
        space then (an enemy capturing the space clears it), rv = last turn each other kingdom saw into it, bomb = turn a
        Smoke Bomb was placed, bph = phase it was placed in, spd = it has spread, ch = Choking Smoke on a capital (gr spreads left, gt/gp = when it last spread, gc = its spaces)
     G.fx.swk [turn per seat]   Shadow Walk: your units in your smoke have Flying
     G.fx.cls [turn per seat]   Cloak of Shadows: your units in your smoke have Training
     G.fx.bs  [1 per seat]      Backstab is waiting for your next attack
   Unit flags: stp (next move teleports), vnT (Vanish turn), bsT (Backstab turn), wch {o,t} (Watching Eyes) */
var SMKC = "#7b6a9c";
BDECKS.push([
  "smoke",
  "Smoke",
  "Smoke, shadows and blades from the dark: hide the map, vanish and strike unseen.",
  SMKC,
]);
BC.smoke = [
  [1, "Recruit", "Shroud of Night", "Pick a region you control. Cover it in smoke."],
  [1, "Move", "Shadow Walk", "Your units gain Flying while inside your smoke this turn."],
  [1, "Move", "Night Wind", "Your units with Flying get +1 move this turn."],
  [1, "Move", "Vanish", "Pick an allied group. It is hidden this turn."],
  [
    1,
    "Any",
    "Backstab",
    "Your next attack from behind an enemy group, between it and its capital, gives your attacking units Rampage.",
  ],
  [
    1,
    "Draw",
    "Choking Smoke",
    "Cover your capital in smoke. It spreads to adjacent spaces once a turn, 2 times. Enemy units in any of your smoke get -1 to attack rolls (d6 rolls excepted).",
  ],
  [1, "Any", "Shadow Step", "Pick up to 5 units in a space. Their next move gains Blink and they are hidden until they move."],
  [1, "Recruit", "Smoke Bomb", "Cover 1 space in smoke. It spreads to adjacent spaces 1 turn after it is played."],
  [
    1,
    "Recruit",
    "Watching Eyes",
    "Place a hidden Trap card. When triggered, those enemy units cannot move towards your units this turn.",
  ],
  [1, "Any", "Jumpscare", "Pick one of your smoke spaces. 5 random illusions appear there."],
  [
    1,
    "Move",
    "Assassinate",
    "Your units that declare a battle while hidden deal 2 HP of damage with each hit and gain Arcane sight in the first combat round.",
  ],
  [1, "Conquest", "Smoke Trail", "Cover each space you captured this turn in smoke."],
  [2, "Recruit", "Creeping Shadow", "Cover a space next to your smoke in smoke."],
  [1, "Combat", "Cloak of Shadows", "Your units in your smoke gain Training this turn."],
  [1, "Move", "Shadow Leap", "Pick up to 5 units in your smoke. They teleport to another of your smoke spaces."],
  [2, "Income", "Thieves' Cut", "Gain 1g for each of your smoke spaces, up to 10g."],
  [
    2,
    "Draw",
    "Twin Shadows",
    "Draw 1 Event card. Create a free copy of Smoke Bomb or Shadow Step in your hand.",
  ],
];
/* add Smoke to the built-in library without rebuilding it (the wording pass of earlier decks stays applied) */
(function () {
  var bl = builtinLib(),
    sd = bl.decks.filter(function (d) {
      return d.id === "smoke";
    })[0],
    ci = BUILTIN_LIB.decks.findIndex(function (d) {
      return d.kind;
    });
  if (
    sd &&
    !BUILTIN_LIB.decks.some(function (d) {
      return d.id === "smoke";
    })
  ) {
    if (ci < 0) BUILTIN_LIB.decks.push(sd);
    else BUILTIN_LIB.decks.splice(ci, 0, sd);
    bl.cards.forEach(function (c) {
      if (
        c.deck === "smoke" &&
        !BUILTIN_LIB.cards.some(function (x) {
          return x.id === c.id;
        })
      )
        BUILTIN_LIB.cards.push(c);
    });
  }
})();
(function () {
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      if (LIB && LIB.decks && LIB.cards && !LIB.cleared && !LIB.fix25) {
        if (
          !LIB.decks.some(function (d) {
            return d.id === "smoke";
          })
        ) {
          var bd = BUILTIN_LIB.decks.filter(function (d) {
              return d.id === "smoke";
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
            c.deck === "smoke" &&
            !LIB.cards.some(function (x) {
              return x.id === c.id;
            })
          )
            LIB.cards.push(Object.assign({}, c));
        });
        LIB.fix25 = 1;
      }
    } catch (e) {}
  };
})();
Object.assign(FLAV, {
  "smoke-shroud-of-night": "Lamps went out one street at a time.",
  "smoke-shadow-walk": "Walk where the air is thick enough to hold you.",
  "smoke-night-wind": "It carries everything that has wings.",
  "smoke-vanish": "Now you see nothing.",
  "smoke-backstab": "The enemy’s eyes were all on the front.",
  "smoke-choking-smoke": "Breathe in. Then try to aim.",
  "smoke-shadow-step": "One step in, one step out, a mile apart.",
  "smoke-smoke-bomb": "A small pop. A very large problem.",
  "smoke-watching-eyes": "Something in the haze is looking back.",
  "smoke-jumpscare": "Boo. Five times.",
  "smoke-assassinate": "A blade, and then the quiet.",
  "smoke-smoke-trail": "Wherever you walked, the dark followed.",
  "smoke-creeping-shadow": "It spreads when nobody is counting.",
  "smoke-cloak-of-shadows": "The dark is a better armour than steel.",
  "smoke-shadow-leap": "Out of one shadow and into another.",
  "smoke-thieves-cut": "Everyone gets a share. Some more than others.",
  "smoke-twin-shadows": "Two of them, and only one is real.",
});
/* the card texts and short texts (the library gets them from here, like the other decks) */
BC.smoke.forEach(function (r) {
  var id = "smoke-" + slug(r[2]);
  CARDWORDS[id] = [r[3], r[3], r[3]];
});
Object.assign(CARDSHORT, {
  "smoke-backstab": "Your next attack from behind an enemy group (between it and its capital) gives your attackers Rampage.",
  "smoke-choking-smoke": "Smoke covers your capital and spreads twice. Enemies in it get -1 to attack rolls (d6 rolls excepted).",
  "smoke-shadow-step": "Up to 5 units in a space: their next move gains Blink and they stay hidden until they move.",
  "smoke-watching-eyes": "Place a hidden Trap. When triggered, those enemy units cannot move towards your units this turn.",
  "smoke-assassinate": "Your units that declare a battle while hidden hit for 2 HP and have Arcane sight in round 1.",
  "smoke-shadow-leap": "Up to 5 units in your smoke teleport to another of your smoke spaces.",
});
SEALIDS.secret.push("smoke-jumpscare");
SEALIDS.lasting.push("smoke-choking-smoke");
SPACEK.push("sm_adj", "sm_own", "sm_dst", "sm_ag", "sm_rg");
TRAPT["smoke-watching-eyes"] = { t: "eyes", hid: 1, ic: "👁️", n: "Watching Eyes" };

/* ---------- smoke state ---------- */
function smkAll() {
  return (G && G.fx && G.fx.smoke) || {};
}
function smkMine(k, n) {
  var e = smkAll()[n];
  return !!e && e.o === k;
}
function smkCount(k) {
  var c = 0,
    s = smkAll();
  for (var n in s) if (s[n].o === k) c++;
  return c;
}
/* is the smoke on space n hiding it from this kingdom? fx/turn are passed in so snapshots can use their own copy */
function smkHidFor(n, seat, fx, turn) {
  var e = fx && fx.smoke && fx.smoke[n];
  if (!e || !seat || seat === e.o || allied(e.o, seat) || rvAll(seat)) return false;
  var r = e.rv && e.rv[seat];
  return !(r !== undefined && turn <= r + 1);
}
function smkHid(n) {
  return !!(G && G.fx && G.fx.smoke && smkHidFor(n, acting, G.fx, G.turn));
}
function smkAny() {
  var s = smkAll();
  for (var n in s) return true;
  return false;
}
/* the spaces this viewer cannot see into: smoke covered and not recently seen */
function fogRevealMap() {
  var base = fogOn() ? (G.fog && G.fog.rev && G.fog.rev[acting]) || {} : null,
    r = {};
  cells.forEach(function (c, n) {
    r[n] = (base ? base[n] : 1) && !smkHid(n) && !crVeiled(n) ? 1 : 0;
  });
  return r;
}
function smCover(k, n, opt) {
  var c = cells[n];
  if (!c || c.dungeon) return 0;
  var f = ensureFx();
  f.smoke = f.smoke || {};
  var e = f.smoke[n];
  if (e && e.o === k) {
    if (opt) Object.assign(e, opt);
    return 0;
  }
  f.smoke[n] = Object.assign({ o: k, ow: c.owner || 0, rv: {} }, opt || {});
  return 1;
}
/* one pass of upkeep after every change: captured spaces lose their smoke, other kingdoms that see into smoke
   reveal it, Smoke Bombs spread, Vanish ends */
/* a smoke step set on turn `t` in phase `p` happens one turn later, when that phase starts (no phase saved = the next turn) */
function smkDue(t, p) {
  if (t === undefined) return false;
  return G.turn > t + 1 || (G.turn > t && G.ph >= (p || 0));
}
function smkTick() {
  if (!G || !G.fx) return;
  var s = G.fx.smoke,
    n,
    e;
  if (s) {
    for (n in s) {
      e = s[n];
      if (!cells[+n]) delete s[n];
      else if (e.ow !== (cells[+n].owner || 0)) {
        /* an enemy capturing the space removes its smoke for good; allies and the owner changing hands leave it */
        if (!noSeat(e.o) && cells[+n].owner && !noSeat(cells[+n].owner) && foe(e.o, cells[+n].owner)) delete s[n];
        else e.ow = cells[+n].owner || 0;
      }
    }
    var seen = {};
    G.units.forEach(function (u) {
      if (u.dead || u.cd || !u.owner || noSeat(u.owner)) return;
      var r = kw(u, "arcane sight") ? 2 : 1,
        q = [u.at],
        d = {};
      d[u.at] = 0;
      for (var i = 0; i < q.length; i++) {
        var x = q[i];
        (seen[x] = seen[x] || {})[u.owner] = 1;
        if (d[x] >= r || !cells[x]) continue;
        cells[x].nb.forEach(function (w) {
          if (d[w] === undefined) {
            d[w] = d[x] + 1;
            q.push(w);
          }
        });
      }
    });
    for (n in s) {
      e = s[n];
      e.rv = e.rv || {};
      for (var k in seen[n] || {}) if (+k !== e.o && !allied(e.o, +k)) e.rv[k] = G.turn;
    }
    for (n in s) {
      e = s[n];
      if (e.bomb !== undefined && !e.spd && smkDue(e.bomb, e.bph)) {
        e.spd = 1;
        cells[+n].nb.forEach(function (w) {
          smCover(e.o, w);
        });
      }
      /* Choking Smoke on a capital spreads outwards, one ring a turn, twice */
      if (e.gr > 0 && e.gc && smkDue(e.gt, e.gp)) {
        var add = [];
        e.gc.forEach(function (c) {
          cells[c].nb.forEach(function (w) {
            if (e.gc.indexOf(w) < 0 && add.indexOf(w) < 0 && cells[w] && !cells[w].dungeon) add.push(w);
          });
        });
        add.forEach(function (w) {
          smCover(e.o, w);
        });
        e.gc = e.gc.concat(add);
        e.gr--;
        e.gt = G.turn;
        e.gp = G.ph;
      }
    }
  }
  G.units.forEach(function (u) {
    if (u.vnT !== undefined && G.turn > u.vnT) {
      delete u.vnT;
      u.hid = false;
      delete u.hidx;
    }
  });
}
(function () {
  var c0 = commit;
  commit = function () {
    try {
      smkTick();
    } catch (e) {}
    return c0.apply(this, arguments);
  };
  var f0 = fogged;
  fogged = function (n) {
    return f0(n) || smkHid(n);
  };
  var h0 = hidU;
  hidU = function (u) {
    if (h0(u)) return true;
    return !!(u && u.owner !== acting && !allied(u.owner, acting) && smkHid(u.at));
  };
  var s0 = snapshot;
  snapshot = function (k) {
    var o = s0.apply(this, arguments);
    try {
      var g = o && o.G;
      if (k && g && g !== G && g.fx && g.fx.smoke) {
        g.units = g.units.filter(function (u) {
          return u.owner === k || !smkHidFor(u.at, k, g.fx, g.turn);
        });
      }
    } catch (e) {}
    return o;
  };
  var k0 = kw;
  kw = function (u, k) {
    var r = k0.apply(this, arguments);
    if (r || !u || !G || !G.fx) return r;
    var f = G.fx;
    if (k === "flying" && f.swk && f.swk[u.owner] === G.turn && smkMine(u.owner, u.at)) return true;
    if (k === "training" && f.cls && f.cls[u.owner] === G.turn && smkMine(u.owner, u.at)) return true;
    if (k === "rampage" && u.bsT === G.turn) return true;
    /* Assassinate: units that declared the battle while hidden hit for 2 HP in the first combat round */
    if (k === "slashing winds" && u.asn1 === G.turn && CTX && CTX.round === 0) return true;
    return r;
  };
})();

/* ---------- Choking Smoke: once played, enemy units in any of your smoke get -1 to attack rolls (998-d6-floor.js leaves d6 rolls out) ---------- */
(function () {
  var r0 = rollSet;
  rollSet = function (b, us) {
    var out = r0.apply(this, arguments);
    try {
      var e = smkAll()[b.at];
      if (e && G.fx.chk && G.fx.chk[e.o])
        out.forEach(function (x) {
          if (x.o !== e.o && !allied(e.o, x.o) && !(x.u && priClean(x.u))) {
            x.v -= 1;
            x.hit = x.v >= RULES.hit;
          }
        });
    } catch (e2) {}
    return out;
  };
})();

/* ---------- moves: Backstab, Shadow Step, Watching Eyes ---------- */
function smkDist(from) {
  var d = {},
    q = [];
  from.forEach(function (n) {
    d[n] = 0;
    q.push(n);
  });
  for (var i = 0; i < q.length; i++)
    cells[q[i]].nb.forEach(function (w) {
      if (d[w] === undefined) {
        d[w] = d[q[i]] + 1;
        q.push(w);
      }
    });
  return d;
}
/* Backstab: would a move from `from` into `n` come from behind an enemy group there (between it and its capital)? */
function smkBsHit(from, n, seat) {
  var foes = G.units.filter(function (u) {
    return u.at === n && !u.dead && !u.cd && !neut(u) && foe(seat, u.owner);
  });
  if (!foes.length) return false;
  var ow = foes[0].owner,
    cp = cells.findIndex(function (c) {
      return c.cap === ow;
    });
  if (cp < 0) return false;
  var dc = smkDist([cp]);
  return dc[from] < dc[n];
}
(function () {
  var dm = doMove;
  doMove = function (idm, n, seat, via) {
    var pend = null,
      sl = [];
    try {
      sl = G.units.filter(function (u) {
        return idm[u.id] && u.owner === seat && !u.dead;
      });
      if (sl.length && cells[n]) {
        var from = sl[0].at,
          w = sl.filter(function (u) {
            return hasSt(u, "Terrified");
          })[0];
        if (w) {
          var wu = G.units
              .filter(function (u) {
                return !u.dead && u.owner === getSt(w, "Terrified").o;
              })
              .map(function (u) {
                return u.at;
              }),
            dd = smkDist(wu);
          if (wu.length && dd[n] < dd[from])
            return "Watching Eyes: those units cannot move towards " + F[getSt(w, "Terrified").o].name + "’s units this turn.";
        }
        var f = G.fx;
        if (f.bs && f.bs[seat]) {
          if (smkBsHit(from, n, seat)) pend = true;
        }
      }
    } catch (e) {}
    var r = dm.apply(this, arguments);
    try {
      if (!r) {
        if (pend) {
          G.fx.bs[seat] = 0;
          sl.forEach(function (u) {
            if (!u.dead && u.at === n) u.bsT = G.turn;
          });
          log("🗡️ " + F[seat].name + " strikes from behind: the attacking units gain Rampage.");
          if (typeof fxQueue === "function") fxQueue("smoke-backstab", [n], 2);
        }
        sl.forEach(function (u) {
          if (u.stp) {
            delete u.stp;
            clrSt(u, "Granted: Blink");
            u.hid = false;
            delete u.hidx;
          }
        });
      }
    } catch (e) {}
    return r;
  };
})();
function smEyes(t, n, moved) {
  (moved || []).forEach(function (u) {
    if (!u.dead) setSt(u, "Terrified", G.turn, { o: t.o });
  });
  log("👁️ Watching eyes: the enemy units that entered " + cells[n].name + " cannot move towards " + F[t.o].name + "’s units this turn.");
}

/* ---------- pick options and reasons ---------- */
function smAdjOK(k, n) {
  var c = cells[n];
  return !!c && !c.dungeon && !smkMine(k, n) && c.nb.some(function (w) { return smkMine(k, w); });
}
/* allied groups (yours and your allies' units in a space) and regions you control all of */
function smAlliedGrp(k, n) {
  return G.units.filter(function (u) {
    return u.at === n && !u.dead && !u.cd && !noSeat(u.owner) && (u.owner === k || allied(k, u.owner)) && u.def !== "castle" && u.def !== "fort";
  });
}
function smRegionMine(k, r) {
  var cs = spRegCells(r).filter(function (n) {
    return !cells[n].sea && !cells[n].dungeon;
  });
  return (
    cs.length > 0 &&
    cs.every(function (n) {
      var ow = cells[n].owner;
      return ow && (ow === k || allied(k, ow));
    })
  );
}
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    if (kind === "sm_adj") {
      cells.forEach(function (c, n) {
        if (smAdjOK(k, n)) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sm_own") {
      cells.forEach(function (c, n) {
        if (smkMine(k, n)) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sm_dst") {
      var a = +P.gat;
      cells.forEach(function (c, n) {
        if (n !== a && smkMine(k, n)) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sm_ag") {
      cells.forEach(function (c, n) {
        var g = smAlliedGrp(k, n);
        if (g.length) o.push([n, c.name + " (" + g.length + " unit" + (g.length === 1 ? "" : "s") + ")"]);
      });
      return true;
    }
    if (kind === "sm_rg") {
      regs.forEach(function (rg, r) {
        if (smRegionMine(k, r))
          rg.cells.forEach(function (n) {
            o.push([n, spRegName(r)]);
          });
      });
      return true;
    }
    if (kind === "sm_twin") {
      o.push(["bomb", "Smoke Bomb"]);
      o.push(["step", "Shadow Step"]);
      return true;
    }
    return o2(k, kind, id, P, o);
  };
  var w0 = fxWhyNot;
  fxWhyNot = function (kind, id, n) {
    var m = {
      sm_adj: "Choice: a space next to one of your smoke spaces that isn’t covered by your smoke.",
      sm_own: "Choice: a space covered by your smoke.",
      sm_dst: "Choice: another space covered by your smoke.",
      sm_ag: "Choice: a space with an allied group.",
      sm_rg: "Choice: a region where you or an ally control every space.",
    };
    return m[kind] || w0(kind, id, n);
  };
})();

/* ---------- card effects ---------- */
function smSpaces(k, n) {
  return n === 1 ? "1 space" : n + " spaces";
}
FX["smoke-shroud-of-night"] = function (k, p) {
  var r = spRegionOf(+p.sm_rg);
  if (r < 0 || !smRegionMine(k, r)) return "Pick a region where you or an ally control every space.";
  var n = 0;
  spRegCells(r).forEach(function (c) {
    n += smCover(k, c);
  });
  log("🌫️ " + F[k].name + " covers " + spRegName(r) + " in smoke (" + smSpaces(k, n) + ").");
  return "";
};
FXSPEC["smoke-shroud-of-night"] = ["sm_rg"];
FX["smoke-shadow-walk"] = function (k) {
  var f = ensureFx();
  f.swk = f.swk || seatArr(0);
  f.swk[k] = G.turn;
  log("🌫️ " + F[k].name + "’s units gain Flying while inside their smoke this turn.");
  return "";
};
FXSPEC["smoke-shadow-walk"] = [];
FX["smoke-night-wind"] = function (k) {
  var n = 0;
  G.units.forEach(function (u) {
    var d = def(u.def);
    if (!u.dead && !u.cd && u.owner === k && d && d.move > 0 && kw(u, "flying")) {
      u.left += 1;
      n++;
    }
  });
  log("💨 " + F[k].name + "’s night wind gives " + n + " Flying unit" + (n === 1 ? "" : "s") + " +1 move.");
  return "";
};
FXSPEC["smoke-night-wind"] = [];
FX["smoke-vanish"] = function (k, p) {
  var g = smAlliedGrp(k, +p.sm_ag);
  if (!g.length) return "Pick a space with an allied group.";
  var n = 0;
  g.forEach(function (u) {
    if (!u.hid) {
      u.hid = true;
      u.hidx = 1;
      u.vnT = G.turn;
      n++;
    }
  });
  if (!n) return "That group is already hidden.";
  log(F[k].name + " hides the allied group at " + cells[+p.sm_ag].name + " from sight this turn.");
  return "";
};
FXSPEC["smoke-vanish"] = ["sm_ag"];
FX["smoke-backstab"] = function (k) {
  var f = ensureFx();
  f.bs = f.bs || seatArr(0);
  f.bs[k] = 1;
  log("🗡️ " + F[k].name + " readies a backstab.");
  return "";
};
FXSPEC["smoke-backstab"] = [];
FX["smoke-choking-smoke"] = function (k) {
  var cp = cells.findIndex(function (c) {
    return c.cap === k;
  });
  if (cp < 0) return "You have no capital.";
  var f = ensureFx();
  f.chk = f.chk || {};
  f.chk[k] = 1;
  smCover(k, cp, { ch: 1, gr: 2, gt: G.turn, gp: G.ph, gc: [cp] });
  log("🌫️ " + F[k].name + "’s capital " + cells[cp].name + " fills with choking smoke. It spreads to adjacent spaces once a turn, 2 times. All their smoke now gives enemy units -1 to attack rolls (d6 rolls excepted).");
  return "";
};
FXSPEC["smoke-choking-smoke"] = [];
FX["smoke-shadow-step"] = function (k, p) {
  var at = +p.gat;
  if (!myGrp(k, at).length) return "Pick a space with your units.";
  var g = strafeGrp(k, at, p.smix).slice(0, 5);
  if (!g.length) return "Choose at least one unit.";
  g.forEach(function (u) {
    u.stp = 1;
    setSt(u, "Granted: Blink", 0);
    u.hid = true;
    u.hidx = 1;
  });
  log(F[k].name + "’s " + g.length + " unit" + (g.length === 1 ? "" : "s") + " at " + cells[at].name + " slip into shadow: their next move gains Blink.");
  return "";
};
FXSPEC["smoke-shadow-step"] = ["gat", "smix"];
FX["smoke-smoke-bomb"] = function (k, p) {
  var n = +p.sl_w1;
  if (!cells[n] || cells[n].dungeon) return "A dungeon can’t be chosen for this card.";
  smCover(k, n, { bomb: G.turn, bph: G.ph });
  var e = smkAll()[n];
  if (e && e.o === k) {
    e.bomb = G.turn;
    e.bph = G.ph;
    delete e.spd;
  }
  log("💣 " + F[k].name + " sets off a smoke bomb at " + cells[n].name + ". It spreads in 1 turn.");
  return "";
};
FXSPEC["smoke-smoke-bomb"] = ["sl_w1"];
FX["smoke-watching-eyes"] = function (k, p) {
  var n = +p.tat;
  if (!trapOK(k, n, "eyes")) return "Traps go on a land space you control, or one next to it, with no enemy units.";
  placeTrap(k, "smoke-watching-eyes", n);
  return "";
};
FXSPEC["smoke-watching-eyes"] = ["tat"];
FX["smoke-jumpscare"] = function (k, p) {
  var n = +p.sm_own;
  if (!smkMine(k, n)) return "Pick one of your smoke spaces.";
  var sea = !!cells[n].sea,
    L = roster().filter(function (d) {
      return !d.elite && !isAscForm(d) && !isFusedForm(d) && d.lvl !== 4 && d.id !== "fort" && d.id !== "guardian" && hasKw(d, "seaborne") === sea;
    });
  if (!L.length) return "Nothing can appear there.";
  for (var i = 0; i < 5; i++) {
    var d = L[Math.floor(Math.random() * L.length)],
      u = addUnit(d.id, k, n);
    u.ph = 1;
    u.hp = d.hp;
    u.left = 0;
  }
  log("👻 " + F[k].name + " fills the smoke at " + cells[n].name + " with 5 shapes.");
  return "";
};
FXSPEC["smoke-jumpscare"] = ["sm_own"];
FX["smoke-assassinate"] = function (k) {
  var f = ensureFx();
  f.asn = f.asn || seatArr(0);
  f.asn[k] = G.turn;
  log("🗡️ " + F[k].name + "’s hidden units will strike from the dark in the battles they declare.");
  return "";
};
/* the units that declared a battle while hidden: 2 HP per hit and Arcane sight in the first combat round */
(function () {
  var sb0 = startBattles;
  startBattles = function () {
    var hs = [];
    try {
      var f = G && G.fx;
      if (f && f.asn)
        G.units.forEach(function (u) {
          if (!u.dead && !u.cd && u.hid && u.moved && f.asn[u.owner] === G.turn) hs.push(u);
        });
    } catch (e) {}
    var r = sb0.apply(this, arguments);
    try {
      hs.forEach(function (u) {
        var bs = (G.battles || []).filter(function (b) {
          return b.at === u.at || b.remote[u.id] !== undefined;
        });
        if (!bs.length) return;
        u.asn1 = G.turn;
        u.hid = false;
        delete u.hidx;
        delete u.vnT;
        bs.forEach(function (b) {
          b.flk = b.flk || {};
          b.flk[u.id] = 1;
        });
      });
      if (typeof fxQueue === "function") {
        var sp = {};
        hs.forEach(function (u) {
          if (u.asn1 === G.turn && !sp[u.at]) {
            sp[u.at] = 1;
            fxQueue("smoke-assassinate", [u.at], 2);
          }
        });
      }
      if (hs.some(function (u) { return u.asn1 === G.turn; })) log("🗡️ Hidden units strike from the dark: 2 HP per hit in the first combat round.");
    } catch (e) {}
    return r;
  };
})();
FXSPEC["smoke-assassinate"] = [];
FX["smoke-smoke-trail"] = function (k) {
  var c = G.fx && G.fx.capt,
    L = c && c.t === G.turn ? c.by[k] || [] : [],
    n = 0;
  L.forEach(function (x) {
    n += smCover(k, x);
  });
  log("🌫️ " + F[k].name + (n ? " leaves smoke over " + smSpaces(k, n) + " they captured." : " captured nothing to cover."));
  return "";
};
FXSPEC["smoke-smoke-trail"] = [];
FX["smoke-creeping-shadow"] = function (k, p) {
  var n = +p.sm_adj;
  if (!smAdjOK(k, n)) return "Pick a space next to one of your smoke spaces.";
  smCover(k, n);
  log("🌫️ " + F[k].name + "’s smoke creeps into " + cells[n].name + ".");
  return "";
};
FXSPEC["smoke-creeping-shadow"] = ["sm_adj"];
FX["smoke-cloak-of-shadows"] = function (k) {
  var f = ensureFx();
  f.cls = f.cls || seatArr(0);
  f.cls[k] = G.turn;
  log("🌫️ " + F[k].name + "’s units in their smoke gain Training this turn.");
  return "";
};
FXSPEC["smoke-cloak-of-shadows"] = [];
FX["smoke-shadow-leap"] = function (k, p) {
  var at = +p.gat,
    to = +p.sm_dst;
  if (!smkMine(k, at)) return "Pick a space in your smoke.";
  if (!smkMine(k, to) || to === at) return "Pick another of your smoke spaces.";
  var g = strafeGrp(k, at, p.smix).slice(0, 5);
  if (!g.length) return "Choose at least one unit.";
  G.mvseq = (G.mvseq || 0) + 1;
  var mv = { s: G.mvseq, r: [at, to], tp: 1 };
  g.forEach(function (u) {
    u.mv = mv;
    u.at = to;
    u.on = 0;
    u.moved = true;
    if (!priClean(u)) u.left = Math.max(0, u.left - 1);
    carriedBy(u.id).forEach(function (c) {
      c.mv = mv;
      c.at = to;
      c.moved = true;
    });
  });
  log(F[k].name + "’s " + g.length + " unit" + (g.length === 1 ? "" : "s") + " leap from " + cells[at].name + " to " + cells[to].name + ".");
  var foes = G.units.some(function (u) {
    return u.at === to && !u.dead && foe(u.owner, k) && !truced(k, u.owner);
  });
  var ph = PH[G.ph];
  if (foes && (ph === "Combat" || ph === "Conquest" || ph === "Recruit" || ph === "Income")) {
    G.battles = G.battles || [];
    var b = G.battles.filter(function (x) {
      return x.at === to && !x.done;
    })[0];
    if (!b) {
      b = { at: to, sides: [], att: {}, round: 0, done: false, retreating: 0, reinf: 0, log: [], remote: {}, assist: {}, ct: G.turn };
      G.battles.push(b);
    }
    b.att[k] = 1;
    b.sides = sidesOf(b);
    b.log.push(F[k].name + " leaps in!");
  }
  return "";
};
FXSPEC["smoke-shadow-leap"] = ["gat", "smix", "sm_dst"];
FX["smoke-thieves-cut"] = function (k) {
  var n = Math.min(10, smkCount(k));
  G.gold[k] += n;
  log("💰 " + F[k].name + " takes " + n + "g from " + smkCount(k) + " smoke space" + (smkCount(k) === 1 ? "" : "s") + ".");
  return "";
};
FXSPEC["smoke-thieves-cut"] = [];
FX["smoke-twin-shadows"] = function (k, p) {
  var id = p.sm_twin === "bomb" ? "smoke-smoke-bomb" : p.sm_twin === "step" ? "smoke-shadow-step" : "";
  if (!id) return "Pick which card to copy.";
  var d = drawNoLimit(k, 1),
    C = G.cards;
  bonusAdd(C, k, id);
  C.hand[k].push(id);
  var c = cardById(id);
  log(F[k].name + " draws " + (d ? "a card" : "nothing new") + " and a free copy of " + (c ? c.name : "a card") + ".");
  return "";
};
FXSPEC["smoke-twin-shadows"] = ["sm_twin"];

/* ---------- map marks: the cloud over covered spaces ---------- */
(function () {
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    d0.apply(this, arguments);
    try {
      if (!tokG || !G || !G.fx || !G.fx.smoke) return;
      var s = G.fx.smoke;
      for (var n in s) {
        var c = cells[+n],
          e = s[n],
          hid = smkHid(+n),
          f0 = c && c.g && c.g.firstChild,
          d = f0 && f0.getAttribute && f0.getAttribute("d");
        if (!c) continue;
        if (smkFillN[n] && smkFillN[n] > Date.now()) continue;
        var g = el("g", { class: "smoke-mark", "pointer-events": "none" }, tokG);
        if (d)
          el(
            "path",
            {
              d: d,
              fill: hid ? "#2b2438" : SMKC,
              opacity: hid ? 0.96 : 0.32,
              stroke: F[e.o].c,
              "stroke-width": 3,
              "stroke-dasharray": hid ? "" : "6 4",
            },
            g,
          );
        else el("circle", { cx: c.p[0], cy: c.p[1], r: 34, fill: hid ? "#2b2438" : SMKC, opacity: hid ? 0.96 : 0.32, stroke: F[e.o].c, "stroke-width": 3 }, g);
        for (var pi = 0; pi < 6; pi++) {
          var rx = ((+n * 7919 + pi * 104729) % 1000) / 1000,
            ry = ((+n * 15731 + pi * 7727) % 1000) / 1000,
            pf = el("circle", { cx: c.p[0] + (rx - 0.5) * 44, cy: c.p[1] + 8 + (ry - 0.5) * 24, r: 5 + ((pi * 37) % 5), fill: pi % 2 ? "#3c3150" : SMKC, class: "smk-pf" }, g);
          pf.style.animationDelay = -pi * 0.65 + "s";
        }
        /* an enemy can see into this space right now: the smoke owner and allies get a marker under the units */
        if (!hid && (acting === e.o || allied(e.o, acting))) {
          var seenBy = Object.keys(e.rv || {}).some(function (q) {
            return +q !== e.o && !allied(e.o, +q) && G.turn <= e.rv[q] + 1;
          });
          if (seenBy) {
            var sg = el("g", { class: "smoke-seen", "pointer-events": "none" }, tokG);
            tokG.insertBefore(sg, tokG.firstChild);
            if (d) el("path", { d: d, fill: "none", stroke: "#e8f4ff", "stroke-width": 4, "stroke-dasharray": "3 6", opacity: 0.8, "stroke-linecap": "round" }, sg);
            else el("circle", { cx: c.p[0], cy: c.p[1], r: 34, fill: "none", stroke: "#e8f4ff", "stroke-width": 4, "stroke-dasharray": "3 6", opacity: 0.8 }, sg);
            var eg = el("g", { transform: "translate(" + c.p[0] + " " + (c.p[1] - 22) + ")" }, sg);
            el("path", { d: "M-11 0Q0 -9 11 0Q0 9 -11 0Z", fill: "#fff", stroke: F[e.o].c, "stroke-width": 2 }, eg);
            el("circle", { r: 3.6, fill: "#2b2438" }, eg);
            var st = el("title", {}, sg);
            st.textContent = "Seen through the smoke: an enemy can see into this space.";
          }
        }
        var tt = el("title", {}, g);
        tt.textContent = hid
          ? "Smoke (" + F[e.o].name + "): you can’t see into this space. Units in or next to it reveal it."
          : "Smoke (" + F[e.o].name + ")" + (G.fx.chk && G.fx.chk[e.o] ? ", choking: enemy attack rolls -1 (d6 rolls excepted)" : "") + (e.bomb !== undefined && !e.spd ? ", spreads in 1 turn" : "") + (e.gr > 0 ? ", spreads " + e.gr + (e.gr === 1 ? " more time" : " more times") : "") + ".";
      }
    } catch (x) {}
  };
})();
window.RealmSmoke = {
  FX: FX,
  smCover: smCover,
  smkTick: smkTick,
  smkHidFor: smkHidFor,
  smkCount: smkCount,
  startBattles: function () {
    return startBattles.apply(this, arguments);
  },
};

/* Backstab still waiting: mark the reachable spaces where the selected units would trigger it */
(function () {
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    d0.apply(this, arguments);
    try {
      if (!tokG || !G || !G.fx || !G.fx.bs || !G.fx.bs[acting] || !reach) return;
      var sl = G.units.filter(function (u) {
        return moveSel[u.id] && u.owner === acting && !u.dead;
      });
      if (!sl.length) return;
      var from = sl[0].at;
      Object.keys(reach).forEach(function (z) {
        z = +z;
        if (z === from || !cells[z] || !smkBsHit(from, z, acting)) return;
        var g = el("g", { class: "bs-mark" }, tokG);
        if (mtOn()) {
          mtDagger(g, z);
          return;
        }
        el("path", { d: cells[z].d, fill: "rgba(255,90,40,.14)", stroke: "#ff5a28", "stroke-width": 4, "stroke-dasharray": "8 5", "pointer-events": "none" }, g);
        var t = el("text", { x: cells[z].p[0], y: cells[z].p[1] - 18, "text-anchor": "middle", "font-size": 16, "pointer-events": "none" }, g);
        t.textContent = "🗡️";
        var tt = el("title", {}, g);
        tt.textContent = "Backstab: your attackers gain Rampage.";
      });
    } catch (e) {}
  };
})();
window.RealmBackstab = { hit: smkBsHit };
