/* ===== Pact deck (Request HU), part 2: the 27 Boon and Bane pairs.
   PABOONS = [id, name, boon text, bane text]; PAEFF[id] = {boon(k), bane(k)}.
   Timed effects live in G.fx.pae = [{k, e, v, who, t, ...}] and are active while G.turn === t (see paTimed / paAct).
   A Boon or Bane that settles at the end of a turn is active next turn (paWhen), a Boon taken from Gift Unbidden is active now. */
var PABOONS = [
  ["gold", "Fae Coin", "Gain 15g.", "Lose 10g."],
  ["strike", "Sharpened Thorns", "Your units roll with +1 next turn.", "Your units roll with -1 next turn (d6 rolls excepted)."],
  ["cards", "Whispered Secrets", "Draw 2 Event cards.", "Discard 2 random Event cards from your hand."],
  ["step", "Fae Step", "Pick one of your groups and a space you own. The group teleports there.", "A random group of yours is Frozen next turn."],
  ["first", "Quick Hands", "Your units have First strike next turn.", "Your units skip the first combat round next turn."],
  ["wings", "Gossamer Wings", "Your units have Flying next turn.", "Your units lose Flying next turn."],
  ["tier", "Clouded Eyes", "Pick an enemy group. It rolls one dice tier lower next turn.", "A random group of yours rolls one dice tier lower next turn."],
  ["foes", "Dimmed Glamour", "Enemy units roll with -1 next turn (d6 rolls excepted).", "Enemy units roll with +1 next turn."],
  ["gems", "Hoard", "Draw 1 Treasure card.", "Discard 1 random Treasure card."],
  ["gift", "Fickle Gift", "Pick 1 of 5 random Event cards from any deck. It becomes a bonus card.", "Every other player draws an Event card."],
  ["horror", "Stitched Thing", "Gain a bonus Create Abomination card.", "A random group of yours turns into Foot Soldiers."],
  ["tithe", "Fae Tithe", "Take 10g from the richest other player.", "Give 10g to the poorest other player."],
  ["hedge", "Briar Hedge", "Raise up to 2 free Walls on spaces you own.", "Enemy Walls surround your capital."],
  ["turn", "Turned Cloak", "Pick an enemy group. It becomes neutral.", "A random group of yours (not at a castle) becomes neutral."],
  ["veil", "Veil of Mist", "Pick a group of yours. It is hidden next turn.", "A random group of yours is spread over adjacent spaces and Frozen next turn."],
  ["meteor", "Falling Star", "Gain a bonus Meteor Shower card.", "Meteor Shower hits your capital."],
  ["ray", "Unravelling Ray", "Gain a bonus Disintegrate card.", "Disintegrate hits your capital."],
  ["blaze", "Bright Ending", "Gain a bonus Blaze of Glory card.", "One of your units explodes. It hits its space 5 times and each adjacent space 2 times."],
  ["vines", "Hungry Hedge", "Gain a bonus Strangling Vines card.", "Each of your groups takes 1 hit."],
  ["beast", "Wild Hunt", "Gain a bonus Beastbreaker card.", "A dungeon next to a space you own sends its guardians to that space."],
  ["echo", "Echo", "Your next card this turn is played twice.", "Your next card played is discarded without effect."],
  ["ward", "Gilded Ward", "Gain a bonus Shield of Faith card.", "You can’t target your own units with cards next turn."],
  ["swift", "Fleet Feet", "Your units have +1 move next turn.", "Your units have -1 move next turn."],
  ["fortune", "Three Fates", "Look at the top 3 cards of your deck and keep 1. The others go back.", "Discard the top 3 cards of your deck."],
  ["hush", "Hush", "Pick an enemy group. It is Silenced next turn.", "Your units are Silenced next turn."],
  ["steel", "Fae Steel", "Gain a random Equip card as a bonus card.", "One random unit of yours is Silenced for the rest of the game."],
  ["mask", "Changeling", "Gain a bonus Glamor card.", "The next 5 units you buy turn into random units of the same cost or less."],
];
function paBoon(id) {
  return PABOONS.filter(function (b) {
    return b[0] === id;
  })[0];
}
var PAIMM = 0;
function paWhen() {
  return PAIMM ? G.turn : G.turn + 1;
}
function paTimed(k, e, v, who, extra) {
  var f = paFx(),
    o = { k: k, e: e, v: v, who: who, t: paWhen() };
  if (extra) for (var x in extra) o[x] = extra[x];
  f.pae.push(o);
  return o;
}
/* active timed effects of kind e that touch a unit of seat o (who = own: the caster's units, foe: the caster's enemies) */
function paAct(e, o) {
  var f = G && G.fx && G.fx.pae;
  if (!f || (o === 9 && !crOn())) return [];
  return f.filter(function (x) {
    return x.e === e && x.t === G.turn && (x.who === "own" ? x.k === o : x.who === "foe" ? x.k !== o && foe(x.k, o) : false);
  });
}
function paSum(e, o) {
  return paAct(e, o).reduce(function (a, x) {
    return a + x.v;
  }, 0);
}
function paSpaces(k) {
  var out = [];
  G.units.forEach(function (u) {
    if (!u.dead && !u.cd && u.owner === k && u.def !== "castle" && u.def !== "fort" && out.indexOf(u.at) < 0 && cells[u.at]) out.push(u.at);
  });
  return out;
}
function paOwnLand(k) {
  var out = [];
  cells.forEach(function (c, n) {
    if (ownC(c, k) && !c.sea && !c.dungeon) out.push(n);
  });
  return out;
}
function paCapital(k) {
  var c = G.units.filter(function (u) {
    return !u.dead && u.owner === k && u.def === "castle" && u.cap;
  })[0];
  if (!c) c = G.units.filter(function (u) {
    return !u.dead && u.owner === k && u.def === "castle";
  })[0];
  return c ? c.at : -1;
}
function paFoeSpaces(k) {
  var out = [];
  G.units.forEach(function (u) {
    if (!u.dead && !u.cd && !neut(u) && u.owner !== k && foe(k, u.owner) && u.def !== "castle" && u.def !== "fort" && out.indexOf(u.at) < 0 && cells[u.at] && !cells[u.at].dungeon) out.push(u.at);
  });
  return out;
}
function paSpaceOpts(list, tag, text) {
  return list.map(function (n) {
    return { v: String(n), name: cells[n].name, tag: tag, text: text };
  });
}
/* ask the player to pick (bots take the first option) */
function paAsk(k, eff, title, hint, opts, data) {
  if (!opts.length) return;
  var it = { t: "eff", eff: eff, title: title, hint: hint, opts: opts, d: data || {} };
  if (isBot(k)) {
    try {
      PAPICK[eff](k, it, opts[0].v);
    } catch (e) {}
    return;
  }
  paQueue(k, it);
  paNext(k);
}
function paBonus(k, cid, why) {
  var C = ensureCards();
  if (!cardById(cid)) return false;
  C.th = C.th || seatArr(newList);
  if (!C.th[k]) C.th[k] = [];
  C.th[k].push(cid);
  log("🌹 " + F[k].name + " gains a bonus " + cardById(cid).name + (why ? " (" + why + ")" : "") + ".");
  return true;
}
function paDiscardRandom(k, n) {
  var C = ensureCards(),
    h = C.hand[k],
    got = 0;
  for (var i = 0; i < n && h.length; i++) {
    var j = Math.floor(Math.random() * h.length),
      id = h.splice(j, 1)[0];
    C.disc[k].push(id);
    got++;
    log("🌹 " + F[k].name + " discards " + (cardById(id) ? cardById(id).name : "a card") + ".");
  }
  return got;
}
function paKill(u) {
  u.dead = true;
  u.hp = 0;
}
function paPlain(k) {
  return G.units.filter(function (u) {
    return !u.dead && !u.cd && u.owner === k && u.def !== "castle" && u.def !== "fort";
  });
}
function paGroups(k) {
  return paSpaces(k).filter(function (n) {
    return !cells[n].dungeon;
  });
}
function paHitCapital(k, hits, dm, nm) {
  var n = paCapital(k);
  if (n < 0) return;
  trapHit({ o: 9, t: "pa-bane", ids: null }, n, k, hits, dm, true);
  log("🌹 " + nm + " hits " + cells[n].name + " " + hits + " time" + (hits === 1 ? "" : "s") + ".");
}
/* own = built like any other Wall (slWallNs in 918); an enemy's Wall around your capital closes every border */
function paWallAround(k, n, owner, own) {
  var f = ensureFx();
  if (!f.iwall) f.iwall = [];
  var ns = own
    ? slWallNs(k, n)
    : cells[n].nb.filter(function (w) {
        return !cells[w].dungeon;
      });
  if (!ns.length) return false;
  f.iwall.push(Object.assign({ id: G.nid++, a: n, ns: ns, hp: 10, o: owner }, owner === 9 ? { cw: 1 } : null));
  return true;
}
function paRichest(k, hi) {
  var o = seatKs().filter(function (x) {
    return x !== k && x !== 9 && G.units.some(function (u) { return u.owner === x && !u.dead; });
  });
  o.sort(function (a, b) {
    return hi ? G.gold[b] - G.gold[a] : G.gold[a] - G.gold[b];
  });
  return o[0];
}
/* a group of units at a space turns neutral (or into Foot Soldiers of the same count) */
function paFootify(k, n) {
  var us = chGrp(k, n),
    c = us.length;
  us.forEach(paKill);
  for (var i = 0; i < c; i++) addUnit("foot", k, n);
  purge();
}
var PAEFF = {};
PAEFF.gold = {
  boon: function (k) {
    G.gold[k] += 15;
    log("🌹 " + F[k].name + " gains 15g.");
  },
  bane: function (k) {
    var l = Math.min(10, G.gold[k]);
    G.gold[k] -= l;
    log("🌹 " + F[k].name + " loses " + l + "g.");
  },
};
PAEFF.strike = {
  boon: function (k) {
    paTimed(k, "atk", 1, "own");
    log("🌹 " + F[k].name + "’s units roll with +1 for a turn.");
  },
  bane: function (k) {
    paTimed(k, "atk", -1, "own");
    log("🌹 " + F[k].name + "’s units roll with -1 for a turn.");
  },
};
PAEFF.cards = {
  boon: function (k) {
    var n = drawFor(k, 2);
    log("🌹 " + F[k].name + " draws " + n + " Event card" + (n === 1 ? "" : "s") + ".");
  },
  bane: function (k) {
    paDiscardRandom(k, 2);
  },
};
function paFrozen(k, n, t) {
  chGrp(k, n).forEach(function (u) {
    setSt(u, "Frozen", t);
  });
}
PAEFF.step = {
  boon: function (k) {
    var from = paGroups(k),
      t = paWhen();
    paAsk(k, "step1", "🌹 Pick a group to teleport", "Fae Step: pick one of your groups.", paSpaceOpts(from, "Group", "Teleports to a space you own."), { t: t });
  },
  bane: function (k) {
    var g = paGroups(k);
    if (!g.length) return;
    var n = paRand(g);
    paFrozen(k, n, paWhen());
    log("🌹 " + F[k].name + "’s group at " + cells[n].name + " is Frozen.");
  },
};
PAPICK.step1 = function (k, it, v) {
  var n = +v,
    to = paOwnLand(k).filter(function (x) {
      return x !== n;
    });
  if (!to.length || !chGrp(k, n).length) return "";
  paAsk(k, "step2", "🌹 Pick where it goes", "Fae Step: pick a space you own.", paSpaceOpts(to, "Space", "The group teleports here."), { from: n });
  return "";
};
PAPICK.step2 = function (k, it, v) {
  var to = +v,
    from = it.d.from;
  if (!cells[to] || !ownC(cells[to], k)) return "";
  chGrp(k, from).forEach(function (u) {
    u.at = to;
    u.left = Math.max(0, u.left);
  });
  log("🌹 " + F[k].name + "’s group teleports from " + cells[from].name + " to " + cells[to].name + ".");
  return "";
};
PAEFF.first = {
  boon: function (k) {
    paTimed(k, "fs", 1, "own");
    log("🌹 " + F[k].name + "’s units have First strike for a turn.");
  },
  bane: function (k) {
    paTimed(k, "skip1", 1, "own");
    log("🌹 " + F[k].name + "’s units skip the first combat round for a turn.");
  },
};
PAEFF.wings = {
  boon: function (k) {
    paTimed(k, "fly", 1, "own");
    log("🌹 " + F[k].name + "’s units have Flying for a turn.");
  },
  bane: function (k) {
    paTimed(k, "nofly", 1, "own");
    log("🌹 " + F[k].name + "’s units lose Flying for a turn.");
  },
};
PAEFF.tier = {
  boon: function (k) {
    paAsk(k, "tier", "🌹 Pick an enemy group", "Clouded Eyes: it rolls one dice tier lower.", paSpaceOpts(paFoeSpaces(k), "Enemy", "Rolls one dice tier lower."), { t: paWhen() });
  },
  bane: function (k) {
    var g = paGroups(k);
    if (!g.length) return;
    var n = paRand(g);
    paTimed(k, "tier", 1, "none", { at: n, of: "own" });
    log("🌹 " + F[k].name + "’s group at " + cells[n].name + " rolls one dice tier lower.");
  },
};
PAPICK.tier = function (k, it, v) {
  var o = paTimed(k, "tier", 1, "none", { at: +v, of: "foe" });
  o.t = it.d.t;
  log("🌹 The enemy group at " + cells[+v].name + " rolls one dice tier lower.");
  return "";
};
PAEFF.foes = {
  boon: function (k) {
    paTimed(k, "atk", -1, "foe");
    log("🌹 " + F[k].name + "’s enemies roll with -1 for a turn.");
  },
  bane: function (k) {
    paTimed(k, "atk", 1, "foe");
    log("🌹 " + F[k].name + "’s enemies roll with +1 for a turn.");
  },
};
PAEFF.gems = {
  boon: function (k) {
    if (!tDraw(k)) log("🌹 " + F[k].name + " has no room for a Treasure card.");
  },
  bane: function (k) {
    var T = ensureTr(),
      h = T.hand[k];
    if (!h || !h.length) return;
    var e = h.splice(Math.floor(Math.random() * h.length), 1)[0];
    log("🌹 " + F[k].name + " discards a Treasure card: " + (typeof tName === "function" ? tName(e) : "a card") + ".");
  },
};
PAEFF.gift = {
  boon: function (k) {
    var ids = [];
    LIB.cards.forEach(function (c) {
      if (c.deck && c.deck !== "pact" && c.deck !== "chaos" && !crLeft(c.id) && FX[c.id] && c.phase && ids.indexOf(c.id) < 0) ids.push(c.id);
    });
    ids = paShuffle(ids).slice(0, 5);
    paAsk(
      k,
      "gift",
      "🌹 Pick a bonus card",
      "Fickle Gift: pick one of five cards.",
      ids.map(function (id) {
        var c = cardById(id);
        return { v: id, name: c.name, tag: c.phase || "Any", text: (CARDWORDS[id] && CARDWORDS[id][2]) || "" };
      }),
    );
  },
  bane: function (k) {
    seatKs().forEach(function (o) {
      if (o !== k && o !== 9 && !isOff(o)) drawFor(o, 1);
    });
    log("🌹 Every other player draws an Event card.");
  },
};
PAPICK.gift = function (k, it, v) {
  paBonus(k, v, "Fickle Gift");
  return "";
};
PAEFF.horror = {
  boon: function (k) {
    paBonus(k, "blood-create-abomination", "Stitched Thing");
  },
  bane: function (k) {
    var g = paGroups(k).filter(function (n) {
      return chGrp(k, n).length;
    });
    if (!g.length) return;
    var n = paRand(g);
    paFootify(k, n);
    log("🌹 " + F[k].name + "’s group at " + cells[n].name + " turns into Foot Soldiers.");
  },
};
PAEFF.tithe = {
  boon: function (k) {
    if (crOn()) {
      G.gold[k] += 10;
      log("🌹 " + F[k].name + " takes 10g from the bank.");
      return;
    }
    var o = paRichest(k, true);
    if (o === undefined) return;
    var t = Math.min(10, G.gold[o]);
    G.gold[o] -= t;
    G.gold[k] += t;
    log("🌹 " + F[k].name + " takes " + t + "g from " + F[o].name + ".");
  },
  bane: function (k) {
    if (crOn()) return PAEFF.gold.bane(k);
    var o = paRichest(k, false);
    if (o === undefined) return;
    var t = Math.min(10, G.gold[k]);
    G.gold[k] -= t;
    G.gold[o] += t;
    log("🌹 " + F[k].name + " gives " + t + "g to " + F[o].name + ".");
  },
};
PAEFF.hedge = {
  boon: function (k) {
    paAsk(k, "hedge", "🌹 Pick a space for a Wall", "Briar Hedge: raise a free Wall (10 HP). You can do it up to 2 times.", paSpaceOpts(paOwnLand(k), "Wall", "It blocks the borders with spaces that you and your allies do not control, or up to 3 inside your land."), { left: 2 });
  },
  bane: function (k) {
    var n = paCapital(k);
    if (n < 0) return;
    var foes = seatKs().filter(function (o) {
      return o !== k && o !== 9 && foe(k, o);
    });
    var o = foes.length ? paRand(foes) : 9;
    cells[n].nb.forEach(function (w) {
      if (!cells[w].dungeon) paWallAround(o, w, o);
    });
    log("🌹 Enemy Walls rise around " + F[k].name + "’s capital.");
  },
};
PAPICK.hedge = function (k, it, v) {
  var n = +v;
  if (cells[n] && ownC(cells[n], k) && paWallAround(k, n, k, true)) log("🌹 " + F[k].name + " raises a Wall at " + cells[n].name + ".");
  var left = (it.d.left || 1) - 1;
  if (left > 0) paAsk(k, "hedge", "🌹 Pick a space for a second Wall", "Briar Hedge: or close this and skip it.", paSpaceOpts(paOwnLand(k).filter(function (x) { return x !== n; }), "Wall", "It blocks the borders with spaces that you and your allies do not control, or up to 3 inside your land."), { left: left });
  return "";
};
PAEFF.turn = {
  boon: function (k) {
    var sp = paFoeSpaces(k).filter(function (n) {
      return chFoes(k, n).some(function (u) { return !crStrong(u); });
    });
    paAsk(k, "turn", "🌹 Pick an enemy group", crOn() ? "Turned Cloak: it never moves again." : "Turned Cloak: it becomes neutral.", paSpaceOpts(sp, "Enemy", crOn() ? "Its units never move again." : "Its units become neutral."));
  },
  bane: function (k) {
    var g = paGroups(k).filter(function (n) {
      return !G.units.some(function (u) {
        return u.at === n && !u.dead && u.owner === k && u.def === "castle";
      });
    });
    if (!g.length) return;
    var n = paRand(g);
    chGrp(k, n).forEach(function (u) {
      u.owner = 9;
    });
    log("🌹 " + F[k].name + "’s group at " + cells[n].name + " turns neutral.");
  },
};
PAPICK.turn = function (k, it, v) {
  var n = +v,
    us = chFoes(k, n);
  us = us.filter(function (u) {
    return !crStrong(u);
  });
  us.forEach(function (u) {
    /* minions stand on side 9 already: from now on they never move again */
    if (u.owner === 9) u.ntr = 1;
    u.owner = 9;
  });
  if (us.length) log("🌹 The enemy group at " + cells[n].name + " turns neutral.");
  return "";
};
PAEFF.veil = {
  boon: function (k) {
    paAsk(k, "veil", "🌹 Pick a group to hide", "Veil of Mist: it is hidden next turn.", paSpaceOpts(paGroups(k), "Group", "Hidden next turn."), { t: paWhen() });
  },
  bane: function (k) {
    var g = paGroups(k).filter(function (n) {
      return chGrp(k, n).length > 1;
    });
    if (!g.length) g = paGroups(k);
    if (!g.length) return;
    var n = paRand(g),
      t = paWhen(),
      nb = cells[n].nb.filter(function (w) {
        return !cells[w].dungeon && !cells[w].sea && !chFoes(k, w).length;
      });
    chGrp(k, n).forEach(function (u) {
      if (nb.length) u.at = paRand(nb);
      setSt(u, "Frozen", t);
    });
    log("🌹 " + F[k].name + "’s group at " + cells[n].name + " is spread over adjacent spaces and Frozen.");
  },
};
PAPICK.veil = function (k, it, v) {
  var t = it.d.t;
  chGrp(k, +v).forEach(function (u) {
    u.pvl = t;
  });
  log("🌹 " + F[k].name + "’s group at " + cells[+v].name + " is hidden.");
  return "";
};
PAEFF.meteor = {
  boon: function (k) {
    paBonus(k, "arcana-meteor-shower", "Falling Star");
  },
  bane: function (k) {
    paHitCapital(k, 1 + Math.floor(Math.random() * 4), 2, "Meteor Shower");
  },
};
PAEFF.ray = {
  boon: function (k) {
    paBonus(k, "arcana-disintegrate", "Unravelling Ray");
  },
  bane: function (k) {
    paHitCapital(k, 1 + Math.floor(Math.random() * 4), 2, "Disintegrate");
  },
};
PAEFF.blaze = {
  boon: function (k) {
    paBonus(k, "spark-blaze-of-glory", "Bright Ending");
  },
  bane: function (k) {
    var us = paPlain(k).filter(function (u) {
      return !cells[u.at].dungeon;
    });
    if (!us.length) return;
    var u = paRand(us),
      n = u.at;
    paKill(u);
    purge();
    log("🌹 One of " + F[k].name + "’s units explodes at " + cells[n].name + ".");
    trapHit({ o: 9, t: "pa-bane" }, n, k, 5, 0, true);
    cells[n].nb.forEach(function (w) {
      if (!cells[w].dungeon) trapHit({ o: 9, t: "pa-bane" }, w, k, 2, 0, true);
    });
  },
};
PAEFF.vines = {
  boon: function (k) {
    paBonus(k, "nature-strangling-vines", "Hungry Hedge");
  },
  bane: function (k) {
    paGroups(k).forEach(function (n) {
      trapHit({ o: 9, t: "pa-bane" }, n, k, 1, 0, true, chGrp(k, n).map(function (u) { return u.id; }));
    });
    log("🌹 Each group of " + F[k].name + " takes 1 hit.");
  },
};
PAEFF.beast = {
  boon: function (k) {
    paBonus(k, "beast-beastbreaker", "Wild Hunt");
  },
  bane: function (k) {
    var opts = [];
    cells.forEach(function (c, n) {
      if (!c.dungeon) return;
      var gs = G.units.filter(function (u) {
        return u.at === n && !u.dead && u.owner === 9 && u.def === "guardian";
      });
      if (!gs.length) return;
      c.nb.forEach(function (w) {
        if (!cells[w].dungeon && !cells[w].sea && ownC(cells[w], k)) opts.push([n, w]);
      });
    });
    if (!opts.length) {
      log("🌹 No dungeon is close enough to send its guardians.");
      return;
    }
    var p = paRand(opts);
    G.units.forEach(function (u) {
      if (u.at === p[0] && !u.dead && u.owner === 9 && u.def === "guardian") u.at = p[1];
    });
    log("🌹 The guardians of the dungeon at " + cells[p[0]].name + " go after " + F[k].name + " at " + cells[p[1]].name + ".");
  },
};
PAEFF.echo = {
  boon: function (k) {
    paSt(k).twice = 1;
    log("🌹 " + F[k].name + "’s next card is played twice.");
  },
  bane: function (k) {
    paSt(k).void = 1;
    log("🌹 " + F[k].name + "’s next card is discarded without effect.");
  },
};
PAEFF.ward = {
  boon: function (k) {
    paBonus(k, "oath-shield-of-faith", "Gilded Ward");
  },
  bane: function (k) {
    paTimed(k, "notgt", 1, "own");
    log("🌹 " + F[k].name + " can’t target their own units with cards for a turn.");
  },
};
PAEFF.swift = {
  boon: function (k) {
    paTimed(k, "mv", 1, "own");
    log("🌹 " + F[k].name + "’s units have +1 move for a turn.");
  },
  bane: function (k) {
    paTimed(k, "mv", -1, "own");
    log("🌹 " + F[k].name + "’s units have -1 move for a turn.");
  },
};
PAEFF.fortune = {
  boon: function (k) {
    var C = ensureCards();
    if (!C.pile[k].length && C.disc[k].length) {
      C.pile[k] = shuffleArr(C.disc[k].slice());
      C.disc[k] = [];
    }
    var top = C.pile[k].slice(-3).reverse();
    if (!top.length) return;
    paAsk(
      k,
      "fortune",
      "🌹 Keep one card",
      "Three Fates: pick the card you draw. The others go back on your deck.",
      top.map(function (id, i) {
        var c = cardById(id);
        return { v: String(i), name: c ? c.name : id, tag: c && c.phase ? c.phase : "Any", text: (CARDWORDS[id] && CARDWORDS[id][2]) || "" };
      }),
    );
  },
  bane: function (k) {
    var C = ensureCards(),
      n = 0;
    for (var i = 0; i < 3 && C.pile[k].length; i++) {
      C.disc[k].push(C.pile[k].pop());
      n++;
    }
    log("🌹 " + F[k].name + " discards the top " + n + " card" + (n === 1 ? "" : "s") + " of their deck.");
  },
};
PAPICK.fortune = function (k, it, v) {
  var C = ensureCards(),
    top = C.pile[k].slice(-3).reverse(),
    id = top[+v];
  if (!id) return "";
  var j = C.pile[k].lastIndexOf(id);
  C.pile[k].splice(j, 1);
  if (C.hand[k].length < hmax(k)) C.hand[k].push(id);
  else C.pile[k].push(id);
  log("🌹 " + F[k].name + " keeps one of the top 3 cards.");
  return "";
};
function paSilence(k, n, t) {
  var us = chFoes(k, n).filter(function (u) {
    return !silImmune(u);
  });
  us.forEach(function (u) {
    setSt(u, "Silenced", t);
  });
  return us.length;
}
PAEFF.hush = {
  boon: function (k) {
    paAsk(k, "hush", "🌹 Pick an enemy group", "Hush: it is Silenced next turn.", paSpaceOpts(paFoeSpaces(k), "Enemy", "Silenced next turn."), { t: paWhen() });
  },
  bane: function (k) {
    var t = paWhen();
    paPlain(k).forEach(function (u) {
      setSt(u, "Silenced", t);
    });
    log("🌹 " + F[k].name + "’s units are Silenced for a turn.");
  },
};
PAPICK.hush = function (k, it, v) {
  if (paSilence(k, +v, it.d.t)) log("🌹 The enemy group at " + cells[+v].name + " is Silenced.");
  return "";
};
PAEFF.steel = {
  boon: function (k) {
    var ids = Object.keys(FOATT).filter(function (id) {
      return cardById(id);
    });
    if (ids.length) paBonus(k, paRand(ids), "Fae Steel");
  },
  bane: function (k) {
    var us = paPlain(k).filter(function (u) {
      return !silImmune(u);
    });
    if (!us.length) return;
    var u = paRand(us);
    setSt(u, "Silenced", 0);
    log("🌹 One of " + F[k].name + "’s units at " + cells[u.at].name + " is Silenced for good.");
  },
};
PAEFF.mask = {
  boon: function (k) {
    paBonus(k, "illusion-glamor", "Changeling");
  },
  bane: function (k) {
    paSt(k).rnd = 5;
    log("🌹 The next 5 units " + F[k].name + " buys turn into random units.");
  },
};
/* ---------- the timed effects in the rules ---------- */
(function () {
  var r0 = rollSet;
  rollSet = function (b, us) {
    var out = r0.apply(this, arguments);
    try {
      out.forEach(function (x) {
        if (!x.u || neut(x.u)) return;
        var d = paSum("atk", x.o);
        if (paAct("skip1", x.o).length && b.round === 0 && !priClean(x.u)) {
          x.v = 0;
          x.nil = 1;
          x.hit = false;
          return;
        }
        if (d < 0 && priClean(x.u)) d = 0;
        if (d) {
          x.v += d;
          x.hit = x.v >= RULES.hit;
        }
        if (hexOf(x.u) && !priClean(x.u)) {
          x.v -= 1;
          x.hit = x.v >= RULES.hit;
        }
        if (
          G.units.some(function (z) {
            return z.at === b.at && !z.dead && z.owner !== x.o && foe(x.o, z.owner) && hexOf(z);
          })
        ) {
          x.v += 1;
          x.hit = x.v >= RULES.hit;
        }
      });
    } catch (e) {}
    return out;
  };
  var m0 = madTier;
  madTier = function (b, u, f) {
    var r = m0.apply(this, arguments);
    try {
      var es = G.fx && G.fx.pae;
      if (es && u && !priClean(u))
        es.forEach(function (x) {
          if (x.e !== "tier" || x.t !== G.turn || x.at !== u.at) return;
          if ((x.of === "own" && u.owner === x.k) || (x.of === "foe" && u.owner !== x.k && foe(x.k, u.owner))) {
            var i = MADTIERS.indexOf(r);
            if (i >= 0) r = MADTIERS[Math.min(MADTIERS.length - 1, i + 1)];
          }
        });
    } catch (e) {}
    return r;
  };
  var k0 = kw;
  kw = function (u, key) {
    var h = k0.apply(this, arguments);
    try {
      if (u && u.owner !== 9 && G.fx && G.fx.pae && G.fx.pae.length) {
        if (key === "first strike" && !h && paAct("fs", u.owner).length) return true;
        if (key === "flying") {
          if (h && paAct("nofly", u.owner).length) return false;
          if (!h && paAct("fly", u.owner).length && !isSeaU(u) && u.def !== "castle" && u.def !== "fort") return true;
        }
      }
    } catch (e) {}
    return h;
  };
  var v0 = mvOf;
  mvOf = function (u) {
    var r = v0.apply(this, arguments);
    try {
      if (u && u.owner !== 9 && r > 0 && G.fx && G.fx.pae && G.fx.pae.length) r = Math.max(0, r + (priClean(u) ? Math.max(0, paSum("mv", u.owner)) : paSum("mv", u.owner)));
    } catch (e) {}
    return r;
  };
  var ok0 = okT;
  okT = function (b, src) {
    var r = ok0.apply(this, arguments);
    try {
      if (src && src.id < 0 && G.fx && G.fx.pae && G.fx.pae.length && paAct("notgt", src.owner).length)
        r = r.filter(function (u) {
          return u.owner !== src.owner;
        });
    } catch (e) {}
    return r;
  };
  /* hidden by Veil of Mist */
  var ah = autoHid;
  autoHid = function (u) {
    var r = ah.apply(this, arguments);
    if (r) return r;
    return !!(u && u.pvl && u.pvl === G.turn);
  };
  /* Echo and Hush of the card: the next card is played twice or discarded without effect */
  var pf = doPlayFx;
  doPlayFx = function (k, i, p, src) {
    var s = G && G.fx && G.fx.pa && G.fx.pa[k];
    if (s && s.on && (s.twice || s.void) && src !== "th") {
      var C = ensureCards(),
        id = C.hand[k][i],
        c = id && cardById(id);
      if (c && FX[id] && (!c.phase || c.phase === "Any" || c.phase === PH[G.ph])) {
        if (s.void) {
          s.void = 0;
          C.hand[k].splice(i, 1);
          C.disc[k].push(id);
          log("🌹 " + F[k].name + "’s " + c.name + " is discarded without effect.");
          return "";
        }
        var r = pf.apply(this, arguments);
        if (!r) {
          s.twice = 0;
          try {
            var e2 = FX[id](k, p);
            if (!e2) log("🌹 " + c.name + " is played twice.");
          } catch (e) {}
        }
        return r;
      }
    }
    return pf.apply(this, arguments);
  };
  /* Changeling: the next purchases turn into random units of the same cost or less */
  var db = doBuy;
  doBuy = function (id, k, z) {
    var before = G.units.length,
      s = G && G.fx && G.fx.pa && G.fx.pa[k],
      r = db.apply(this, arguments);
    try {
      if (r === "" && s && s.rnd > 0 && id !== "castle" && G.units.length > before) {
        var u = G.units[G.units.length - 1],
          d = def(id),
          pool = roster()
            .filter(function (e) {
              return !e.elite && !isAscForm(e) && !isFusedForm(e) && e.id !== "castle" && e.id !== "fort" && e.id !== "guardian" && e.cost > 0 && e.cost <= d.cost && hasKw(e, "seaborne") === hasKw(d, "seaborne");
            })
            .map(function (e) {
              return e.id;
            });
        if (u && u.def === id && pool.length) {
          var nid = paRand(pool),
            nd = def(nid);
          u.def = nid;
          u.hp = nd.hp;
          u.left = nd.move;
          s.rnd--;
          log("🌹 The unit " + F[k].name + " bought turns into a " + nd.name + ".");
        }
      }
    } catch (e) {}
    return r;
  };
})();
function hexOf(u) {
  return hasSt(u, "Hexed");
}
