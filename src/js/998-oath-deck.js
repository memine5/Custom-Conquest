/* ===== Oath deck (Request HK): swear Oaths, keep them to gain Faith, spend Faith on the cards. =====
   G.fx.oa[seat] = {on, faith, bag:{1:[ids],2:[],3:[]}, cur:{id,t}, brk, c:{t,...turn counters}, own:[cell ids at turn start], g}
   Oaths come in three groups (worth 1, 2 or 3 Faith). Each Draw phase one of each group is offered; within a group an Oath is not
   offered again until all three have been. Kept or broken is settled when the turn ends (Recruit and Income count too).
   Other state in G.fx: oaw (Blade Ward), osf (Shield of Faith), oam (roll changes: Consecrate, Blessing), osn (Sanctuary), oams (Martyr's Stand),
   oad (units that died this turn); Radiant Aura is a Forge-style Equip (G.foA). Several-unit picks (Lay on Hands, Smite, Revivify) run through s.pk and the choice bar. */
var OAC = "#f3dc8a";
BDECKS.push(["oath", "Oath", "Oaths and Faith: swear Oaths and keep them to gain Faith, then spend it on holy cards.", OAC]);
/* name, copies, phase, text */
var OADATA = [
  [1, "Draw", "Sworn Oath", "Turn on Oath and Faith. At the start of each Draw phase you swear one of three Oaths. At the end of the turn, gain the Faith the Oath is worth if you kept it, or lose 1 Faith if you broke it. Maximum 6 Faith. While you hold 4 or more Faith, your units roll with +1 in the first combat round of every battle."],
  [1, "Combat", "Lay on Hands", "Pick a space with your units. Fully heal one unit there that has more than 1 HP. You may spend Faith to heal 1 more unit there for each Faith spent."],
  [2, "Any", "Smite", "Pick a space with enemy units. Deal 1 hit to one enemy unit there. You may spend Faith to hit 1 more unit and deal 1 more damage per hit for each Faith spent."],
  [2, "Any", "Blade Ward", "Pick a group. The first hit against it this turn is negated. You may spend Faith to negate 1 more hit for each Faith spent."],
  [1, "Move", "Consecrate", "Pick a space you control. Enemy units there roll with -1 this turn (d6 rolls excepted). Your units there roll with +1 the next time they defend there."],
  [1, "Combat", "Blessing of Might", "Pick a battle you are in. Your units in it roll with +1 for 1 combat round. With 3 or more Faith, they roll with +1 for the whole battle."],
  [1, "Any", "Sanctuary", "Pay 2 Faith. Pick one of your groups. Enemies cannot attack it this turn, it cannot attack this turn, and no battle starts on its space this turn."],
  [1, "Combat", "Martyr’s Stand", "Pick a group that is in a battle. The first time one of its units dies this turn, your other units there gain Tough this turn."],
  [1, "Recruit", "Revivify", "Return one of your units that died this turn to its space with half HP. You may spend Faith to return 1 more unit for each Faith spent."],
  [1, "Any", "Divine Intervention", "Pay 6 Faith. Pick one effect. Pick an enemy group and deal 20 hits to it, each dealing 3 damage and hitting the cheapest units first. Or return all your units that died this turn to their spaces with 1 HP. Or gain 50g (and 1 artifact if elites are in play) and draw Treasure cards up to your hand limit."],
  [1, "Move", "Pilgrimage", "Pick a group. It gets +2 move this turn but cannot start battles. If it ends the turn on a dungeon space or one of your castles, gain 1 Faith."],
  [1, "Recruit", "Radiant Aura", "Equip one of your units. The first hit each turn against each space in its space or next to it is negated."],
  [1, "Draw", "Penance", "Gain 1 Faith for each Oath you broke since you last gained Faith. Maximum 2 Faith. Then discard 1 Event card."],
  [2, "Any", "Booming Blade", "Pick a space with enemy units. Deal 1 hit to that group. You may spend Faith to deal 1 more hit for each Faith spent."],
  [2, "Any", "Shield of Faith", "Pick a group. This turn its units take damage only from unit attacks."],
  [1, "Any", "Remove Curse", "Pick a group. Remove all negative statuses from its units."],
];
function oaId(n) {
  return "oath-" + slug(n);
}
BC.oath = OADATA.map(function (c) {
  return [c[0], c[1], c[2], c[3]];
});
OADATA.forEach(function (c) {
  CARDWORDS[oaId(c[2])] = [c[3], c[3], c[3]];
});
(function () {
  var bl = builtinLib(),
    sd = bl.decks.filter(function (d) {
      return d.id === "oath";
    })[0],
    ci = BUILTIN_LIB.decks.findIndex(function (d) {
      return d.kind;
    });
  if (sd && !BUILTIN_LIB.decks.some(function (d) { return d.id === "oath"; })) {
    if (ci < 0) BUILTIN_LIB.decks.push(sd);
    else BUILTIN_LIB.decks.splice(ci, 0, sd);
    bl.cards.forEach(function (c) {
      if (c.deck === "oath" && !BUILTIN_LIB.cards.some(function (x) { return x.id === c.id; })) BUILTIN_LIB.cards.push(c);
    });
  }
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      if (LIB && LIB.decks && LIB.cards && !LIB.cleared && !LIB.fixOath) {
        if (!LIB.decks.some(function (d) { return d.id === "oath"; })) {
          var bd = BUILTIN_LIB.decks.filter(function (d) { return d.id === "oath"; })[0],
            c2 = LIB.decks.findIndex(function (d) { return d.kind; });
          if (bd) {
            if (c2 < 0) LIB.decks.push(Object.assign({}, bd));
            else LIB.decks.splice(c2, 0, Object.assign({}, bd));
          }
        }
        BUILTIN_LIB.cards.forEach(function (c) {
          if (c.deck === "oath" && !LIB.cards.some(function (x) { return x.id === c.id; })) LIB.cards.push(Object.assign({}, c));
        });
        LIB.fixOath = 1;
      }
    } catch (e) {}
  };
})();
Object.assign(FLAV, {
  "oath-sworn-oath": "Say it aloud. The heavens keep count.",
  "oath-lay-on-hands": "Faith closes what steel opened.",
  "oath-smite": "Judgement does not need many words.",
  "oath-blade-ward": "A blessing is a shield you cannot see.",
  "oath-consecrate": "Holy ground remembers who stood on it.",
  "oath-blessing-of-might": "A hand on the shoulder and the sword feels lighter.",
  "oath-sanctuary": "Here, for one night, the war cannot enter.",
  "oath-martyr-s-stand": "The first to fall lends the rest his courage.",
  "oath-revivify": "Rise. You are not finished.",
  "oath-divine-intervention": "When all else fails, the sky answers.",
  "oath-pilgrimage": "Every road is shorter for the devout.",
  "oath-radiant-aura": "Wherever it walks, the dark steps back.",
  "oath-penance": "A broken vow still counts for something.",
  "oath-booming-blade": "Steel with a sermon in it.",
  "oath-shield-of-faith": "Spells break on it like waves on a cliff.",
  "oath-remove-curse": "Be clean.",
});
SEALIDS.lasting.push(oaId("Sworn Oath"));
SEALIDS.secret.push(oaId("Martyr’s Stand"));
/* ---- the nine Oaths: [id, name, Faith, text, test(k, counters)] ---- */
var OATHS = [
  ["zeal", "Zeal", 1, "You capture at least one space this turn.", function (k, c) { return c.cap > 0; }],
  ["temperance", "Temperance", 2, "You played no Event cards this turn.", function (k, c) { return c.ev === 0; }],
  ["charity", "Charity", 1, "You recruit at least one unit this turn.", function (k, c) { return c.rec > 0; }],
  ["vigil", "Vigil", 2, "None of your units moved this turn.", function (k, c) { return c.mv === 0; }],
  ["valor", "Valor", 2, "You win at least one battle this turn.", function (k, c) { return c.bw > 0; }],
  ["mercy", "Mercy", 1, "None of your units dies this turn.", function (k, c) { return c.bl === 0; }],
  ["honor", "Honor", 3, "You win at least three battles this turn.", function (k, c) { return c.bw >= 3; }],
  ["austerity", "Austerity", 3, "You spend no gold and lose no gold this turn.", function (k, c) { return c.gl === 0; }],
  ["fortitude", "Fortitude", 3, "You fight a battle with at least 5 enemy units in it, and none of your units dies or retreats.", function (k, c) { return c.mx >= 5 && c.bl === 0 && c.rt === 0; }],
];
function oaDef(id) {
  return OATHS.filter(function (o) {
    return o[0] === id;
  })[0];
}
var OAMAX = 6;
function oaFx() {
  var f = ensureFx();
  if (!f.oa) f.oa = [];
  return f;
}
function oaSt(k) {
  var f = oaFx();
  if (!f.oa[k]) f.oa[k] = { on: 0, faith: 0, bag: { 1: [], 2: [], 3: [] }, cur: null, brk: 0, c: null, own: [], g: 0 };
  return f.oa[k];
}
function oaOn(k) {
  var s = G && G.fx && G.fx.oa && G.fx.oa[k];
  return !!(s && s.on);
}
function oaFaith(k) {
  var s = G && G.fx && G.fx.oa && G.fx.oa[k];
  return s && s.on ? s.faith : 0;
}
function oaGain(k, n) {
  var s = oaSt(k),
    b = s.faith;
  s.faith = Math.max(0, Math.min(OAMAX, s.faith + n));
  return s.faith - b;
}
function oaNeed(k) {
  return oaOn(k) ? "" : "Play Sworn Oath first. Oath cards only work once Oath and Faith are turned on.";
}
/* "Spend any Faith" pick: "" or a number up to the Faith you hold */
SPACEK.push("oa_en");
OPTPK.oa_en = 1;
function oaSpendOf(k, p, min) {
  var x = p && p.oa_fs !== undefined && p.oa_fs !== "" ? Math.floor(+p.oa_fs) : 0;
  if (!(x >= 0)) x = 0;
  if (x > oaFaith(k)) return { x: x, err: "You only have " + oaFaith(k) + " Faith." };
  return { x: x, err: "" };
}
function oaPay(k, x) {
  if (x > 0) {
    oaSt(k).faith -= x;
    log("✨ " + F[k].name + " spends " + x + " Faith.");
  }
}
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    if (kind === "oa_fs") return true;
    if (kind === "oa_en") return P && P.oa_mode === "hit" ? o2(k, "ch_en", id, P, o) : true;
    return o2(k, kind, id, P, o);
  };
  var w0 = fxWhyNot;
  fxWhyNot = function (kind, id, n) {
    if (kind === "oa_fs") return "Choice (optional): how much Faith to spend.";
    if (kind === "oa_en") return "Choice: a space with enemy units.";
    return w0(kind, id, n);
  };
})();
/* ---- per-turn counters and the end-of-turn settle ---- */
function oaCount(k) {
  var s = oaSt(k);
  if (!s.c || s.c.t !== G.turn) {
    s.c = { t: G.turn, cap: 0, ev: 0, rec: 0, mv: 0, bw: 0, bl: 0, gl: 0, mx: 0, rt: 0 };
    s.own = [];
    cells.forEach(function (c, n) {
      if (ownC(c, k)) s.own.push(n);
    });
    s.g = G.gold[k];
  }
  return s.c;
}
function oaEachOn(fn) {
  if (!G || !G.fx || !G.fx.oa) return;
  G.fx.oa.forEach(function (s, k) {
    if (s && s.on) fn(k, s);
  });
}
(function () {
  var s0 = settle;
  settle = function (b) {
    var r = s0.apply(this, arguments);
    try {
      if (b && b.done && b.sum && !b.oad) {
        b.oad = 1;
        var sm = b.sum;
        (sm.all || []).forEach(function (o) {
          if (noSeat(o) || !oaOn(o)) return;
          var c = oaCount(o),
            lost = sm.lost && sm.lost[o];
          if ((sm.wins || []).indexOf(o) >= 0) c.bw++;
          if (lost)
            Object.keys(lost).forEach(function (x) {
              c.bl += lost[x];
            });
        });
      }
    } catch (e) {}
    return r;
  };
  /* the biggest enemy force each seat faces this turn */
  var sb = startBattles;
  startBattles = function () {
    var r = sb.apply(this, arguments);
    try {
      (G.battles || []).forEach(function (b) {
        (b.sides || []).forEach(function (o) {
          if (!oaOn(o)) return;
          var c = oaCount(o),
            n = G.units.filter(function (u) {
              return u.at === b.at && !u.dead && !u.cd && u.owner !== o && foe(o, u.owner) && u.def !== "castle" && u.def !== "fort";
            }).length;
          if (n > c.mx) c.mx = n;
        });
      });
    } catch (e) {}
    return r;
  };
  var dm = doMove;
  doMove = function (idm, n, seat, via) {
    var us = G && idm ? G.units.filter(function (u) { return idm[u.id]; }) : [],
      enemy = cells[n] ? G.units.some(function (u) { return u.at === n && !u.dead && !u.cd && u.owner !== seat && foe(seat, u.owner); }) : false,
      f = G && G.fx;
    try {
      if (enemy && us.some(function (u) { return u.opil === G.turn; })) return "Pilgrimage: that group cannot start battles this turn.";
      if (enemy && f && f.osn && f.osn.some(function (x) { return x.t === G.turn && x.k === seat && us.some(function (u) { return u.at === x.at; }); }))
        return "Sanctuary: that group cannot attack this turn.";
      if (f && f.osn && f.osn.some(function (x) { return x.t === G.turn && x.at === n && foe(seat, x.k); })) return "Sanctuary: that group cannot be attacked this turn.";
    } catch (e) {}
    var r = dm.apply(this, arguments);
    try {
      if (r === "" && oaOn(seat)) oaCount(seat).mv++;
    } catch (e) {}
    return r;
  };
  var db = doBuy;
  doBuy = function (id, k, z) {
    var r = db.apply(this, arguments);
    try {
      if (r === "" && oaOn(k) && id !== "castle") oaCount(k).rec++;
    } catch (e) {}
    return r;
  };
  var pf = doPlayFx;
  doPlayFx = function (k, i, p, src) {
    var r = pf.apply(this, arguments);
    try {
      if (!r && oaOn(k) && src !== "th") oaCount(k).ev++;
    } catch (e) {}
    return r;
  };
  var dr = doRetreat;
  doRetreat = function (b, o) {
    var r = dr.apply(this, arguments);
    try {
      if (oaOn(o) && !r) oaCount(o).rt++;
    } catch (e) {}
    return r;
  };
  var td = trackDead;
  trackDead = function (u) {
    var r = td.apply(this, arguments);
    try {
      if (u && !noSeat(u.owner) && oaOn(u.owner) && !u.dice) {
        var f = oaFx();
        f.oad = (f.oad || []).filter(function (x) { return x.t === G.turn; });
        f.oad.push({ i: G.nid++, t: G.turn, o: u.owner, def: u.def, at: u.at });
        oaCount(u.owner);
      }
    } catch (e) {}
    return r;
  };
  /* gold that goes down in a turn counts as spent or lost; conquered spaces are compared at the end */
  var cm = commit;
  commit = function () {
    try {
      oaEachOn(function (k, s) {
        var c = oaCount(k);
        if (G.gold[k] < s.g) c.gl++;
        s.g = G.gold[k];
      });
    } catch (e) {}
    return cm.apply(this, arguments);
  };
})();
/* the offer: one Oath of each Faith value at the start of a Draw phase */
function oaOffer(k) {
  var s = oaSt(k),
    ids = [];
  [1, 2, 3].forEach(function (f) {
    if (!s.bag[f] || !s.bag[f].length) {
      var all = OATHS.filter(function (o) {
        return o[2] === f;
      }).map(function (o) {
        return o[0];
      });
      for (var i = all.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)),
          t = all[i];
        all[i] = all[j];
        all[j] = t;
      }
      s.bag[f] = all;
    }
    ids.push(s.bag[f].pop());
  });
  s.offer = ids;
  chcOpen(
    k,
    "oath",
    "✨ Swear an Oath",
    "Keep it this turn to gain its Faith. Break it and you lose 1 Faith.",
    ids.map(function (id) {
      var o = oaDef(id);
      return { v: id, name: o[1], tag: o[2] + " Faith", text: o[3] };
    }),
  );
}
CHCRUN.oath = function (k, o) {
  var s = oaSt(k),
    d = oaDef(o.v);
  if (!d) return "";
  oaCount(k);
  s.cur = { id: d[0], t: G.turn };
  s.offer = null;
  log("✨ " + F[k].name + " swears the Oath of " + d[1] + " (" + d[2] + " Faith).");
  return "";
};
(function () {
  var dp = drawPhase;
  drawPhase = function () {
    var r = dp.apply(this, arguments);
    try {
      oaEachOn(function (k, s) {
        oaCount(k);
        s.cur = null;
        if (!isBot(k)) oaOffer(k);
      });
    } catch (e) {}
    return r;
  };
  /* settle when the turn ends */
  var np = nextPhase;
  nextPhase = function () {
    var t = G && G.turn,
      pre = null;
    try {
      if (G && PH[G.ph] === "Income") pre = oaSettleAll();
    } catch (e) {}
    return np.apply(this, arguments);
  };
})();
function oaSettleAll() {
  oaEachOn(function (k, s) {
    var c = oaCount(k);
    cells.forEach(function (cc, n) {
      if (ownC(cc, k) && s.own.indexOf(n) < 0) c.cap++;
    });
    var cur = s.cur && s.cur.t === G.turn ? oaDef(s.cur.id) : null;
    if (cur) {
      if (cur[4](k, c)) {
        var g = oaGain(k, cur[2]);
        s.brk = 0;
        log("✨ " + F[k].name + " keeps the Oath of " + cur[1] + " and gains " + g + " Faith (" + s.faith + ").");
      } else {
        s.brk++;
        var l = oaGain(k, -1);
        log("✨ " + F[k].name + " breaks the Oath of " + cur[1] + " and loses " + -l + " Faith (" + s.faith + ").");
      }
    }
    var arrived = G.units.some(function (u) {
      if (u.owner !== k || u.dead || u.opil !== G.turn) return false;
      var cc = cells[u.at];
      return !!cc && (cc.dungeon || G.units.some(function (x) { return x.at === u.at && x.owner === k && x.def === "castle" && !x.dead; }));
    });
    if (arrived) {
      oaGain(k, 1);
      log("✨ " + F[k].name + "’s Pilgrimage arrives and gains 1 Faith.");
    }
  });
}
/* ---- helpers ---- */
function oaMaxHp(u) {
  try {
    return maxHp(u);
  } catch (e) {
    return u.hp;
  }
}
function oaBattleOf(k, p) {
  var b = battleAt(+p.bbat);
  return b && b.sides.indexOf(k) >= 0 ? b : null;
}
/* ---- card effects ---- */
FX[oaId("Sworn Oath")] = function (k) {
  var s = oaSt(k);
  if (s.on) return "Oath and Faith are already on.";
  s.on = 1;
  s.faith = 0;
  oaCount(k);
  log("✨ " + F[k].name + " takes a Sworn Oath. Oath and Faith are on.");
  if (G && PH[G.ph] === "Draw" && !isBot(k)) oaOffer(k);
  return "";
};
FXSPEC[oaId("Sworn Oath")] = [];
/* picks that take several units one after another: s.pk = {kind, left, ids, x} */
function oaPickOpen(k) {
  var s = oaSt(k),
    pk = s.pk;
  if (!pk || pk.left <= 0 || !pk.ids.length) {
    s.pk = null;
    return;
  }
  var title = { oalay: "✨ Lay on Hands", oasmite: "✨ Smite", oarev: "✨ Revivify" }[pk.kind],
    opts = [];
  pk.ids.forEach(function (v) {
    if (pk.kind === "oarev") {
      var d = oaDead(k).filter(function (x) {
        return x.i === v;
      })[0];
      if (d) opts.push({ v: v, name: def(d.def).name, tag: "At " + cells[d.at].name, text: "Returns at " + cells[d.at].name + " with half HP." });
    } else {
      var u = unitById(v);
      if (u && !u.dead)
        opts.push({ v: v, name: def(u.def).name, tag: "At " + cells[u.at].name, text: u.hp + "/" + oaMaxHp(u) + " HP." });
    }
  });
  if (!opts.length) {
    s.pk = null;
    return;
  }
  chcOpen(k, pk.kind, title, "Pick a unit (" + pk.left + " left).", opts);
}
function oaPickRun(k, o) {
  var s = oaSt(k),
    pk = s.pk;
  if (!pk) return "";
  var v = o.v;
  if (pk.kind === "oalay") {
    var u = unitById(v);
    if (u && !u.dead) {
      u.hp = oaMaxHp(u);
      log("✨ " + F[k].name + "’s Lay on Hands fully heals a " + def(u.def).name + " at " + cells[u.at].name + ".");
    }
  } else if (pk.kind === "oasmite") {
    var t = unitById(v);
    if (t && !t.dead) {
      trapHit({ o: k, t: "oa-smite" }, t.at, t.owner, 1, pk.x, false, [t.id]);
      log("✨ " + F[k].name + "’s Smite hits a " + def(t.def).name + " at " + cells[t.at].name + " for " + pk.x + " damage.");
    }
  } else if (pk.kind === "oarev") {
    var d = oaDead(k).filter(function (x) {
      return x.i === v;
    })[0];
    if (d && oaRaise(k, d, "half")) {
      G.fx.oad.splice(G.fx.oad.indexOf(d), 1);
      log("✨ " + F[k].name + "’s Revivify returns a " + def(d.def).name + " at " + cells[d.at].name + " at half HP.");
    }
  }
  pk.ids = pk.ids.filter(function (x) {
    return x !== v;
  });
  pk.left--;
  oaPickOpen(k);
  return "";
}
["oalay", "oasmite", "oarev"].forEach(function (kd) {
  CHCRUN[kd] = oaPickRun;
});
FX[oaId("Lay on Hands")] = function (k, p) {
  var e = oaNeed(k) || oaSpendOf(k, p).err;
  if (e) return e;
  var x = oaSpendOf(k, p).x,
    us = chGrp(k, +p.gat).filter(function (u) {
      return oaMaxHp(u) > 1 && u.hp < oaMaxHp(u);
    });
  if (!us.length) return "Pick a space with a wounded unit that has more than 1 HP.";
  oaPay(k, x);
  oaSt(k).pk = {
    kind: "oalay",
    left: Math.min(1 + x, us.length),
    ids: us.map(function (u) {
      return u.id;
    }),
    x: 0,
  };
  oaPickOpen(k);
  return "";
};
FXSPEC[oaId("Lay on Hands")] = ["gat", "oa_fs"];
FX[oaId("Smite")] = function (k, p) {
  var e = oaNeed(k) || oaSpendOf(k, p).err;
  if (e) return e;
  var x = oaSpendOf(k, p).x,
    n = +p.ch_en,
    us = cells[n] ? chFoes(k, n) : [];
  if (!us.length) return "Pick a space with enemy units.";
  oaPay(k, x);
  oaSt(k).pk = {
    kind: "oasmite",
    left: Math.min(1 + x, us.length),
    ids: us.map(function (u) {
      return u.id;
    }),
    x: 1 + x,
  };
  oaPickOpen(k);
  return "";
};
FXSPEC[oaId("Smite")] = ["ch_en", "oa_fs"];
FX[oaId("Booming Blade")] = function (k, p) {
  var e = oaNeed(k) || oaSpendOf(k, p).err;
  if (e) return e;
  var x = oaSpendOf(k, p).x,
    n = +p.ch_en;
  if (!cells[n] || !chFoes(k, n).length) return "Pick a space with enemy units.";
  oaPay(k, x);
  chHits(k, n, 1 + x, "oa-blade");
  log("✨ " + F[k].name + "’s Booming Blade hits " + cells[n].name + " " + (1 + x) + " time" + (x ? "s" : "") + ".");
  return "";
};
FXSPEC[oaId("Booming Blade")] = ["ch_en", "oa_fs"];
FX[oaId("Blade Ward")] = function (k, p) {
  var e = oaNeed(k) || oaSpendOf(k, p).err;
  if (e) return e;
  var x = oaSpendOf(k, p).x,
    n = +p.gat;
  if (!chGrp(k, n).length) return "Pick a space with your units.";
  oaPay(k, x);
  oaFx();
  G.fx.oaw = (G.fx.oaw || []).filter(function (w) { return w.t === G.turn; });
  G.fx.oaw.push({ t: G.turn, k: k, at: n, n: 1 + x });
  log("✨ " + F[k].name + "’s Blade Ward guards the group at " + cells[n].name + " against " + (1 + x) + " hit" + (x ? "s" : "") + ".");
  return "";
};
FXSPEC[oaId("Blade Ward")] = ["gat", "oa_fs"];
FX[oaId("Shield of Faith")] = function (k, p) {
  var e = oaNeed(k);
  if (e) return e;
  var n = +p.gat;
  if (!chGrp(k, n).length) return "Pick a space with your units.";
  oaFx();
  G.fx.osf = (G.fx.osf || []).filter(function (w) { return w.t === G.turn; });
  G.fx.osf.push({ t: G.turn, k: k, at: n });
  log("✨ " + F[k].name + "’s Shield of Faith covers the group at " + cells[n].name + ".");
  return "";
};
FXSPEC[oaId("Shield of Faith")] = ["gat"];
FX[oaId("Remove Curse")] = function (k, p) {
  var e = oaNeed(k);
  if (e) return e;
  var g = chGrp(k, +p.gat);
  if (!g.length) return "Pick a space with your units.";
  var n = 0;
  g.forEach(function (u) {
    Object.keys(u.st || {}).forEach(function (nm) {
      if (STATUS[nm] && STATUS[nm].kind === "neg") {
        clrSt(u, nm);
        n++;
      }
    });
  });
  log("✨ " + F[k].name + "’s Remove Curse lifts " + n + " negative status" + (n === 1 ? "" : "es") + ".");
  return "";
};
FXSPEC[oaId("Remove Curse")] = ["gat"];
FX[oaId("Consecrate")] = function (k, p) {
  var e = oaNeed(k),
    n = +p.own;
  if (e) return e;
  if (!cells[n] || !ownC(cells[n], k)) return "Pick a space you control.";
  oaFx();
  G.fx.oam = (G.fx.oam || []).filter(function (m) { return m.once || m.t === G.turn; });
  G.fx.oam.push({ t: G.turn, k: k, at: n, v: -1, foe: 1 });
  G.fx.oam.push({ t: G.turn, k: k, at: n, v: 1, once: 1 });
  log("✨ " + F[k].name + " consecrates " + cells[n].name + ".");
  return "";
};
FXSPEC[oaId("Consecrate")] = ["own"];
FX[oaId("Blessing of Might")] = function (k, p) {
  var e = oaNeed(k);
  if (e) return e;
  var b = oaBattleOf(k, p);
  if (!b) return "Pick a battle you are in.";
  oaFx();
  G.fx.oam = (G.fx.oam || []).filter(function (m) { return m.once || m.t === G.turn; });
  var all = oaFaith(k) >= 3;
  G.fx.oam.push({ t: G.turn, k: k, at: b.at, v: 1, bat: 1, all: all ? 1 : 0, r0: b.round });
  log("✨ " + F[k].name + "’s Blessing of Might lifts their rolls " + (all ? "for the whole battle." : "for 1 combat round."));
  return "";
};
FXSPEC[oaId("Blessing of Might")] = ["bbat"];
(function () {
  var co0 = contested;
  contested = function () {
    var r = co0.apply(this, arguments),
      f = G && G.fx;
    if (!f || !f.osn || !f.osn.length) return r;
    return r.filter(function (n) {
      return !f.osn.some(function (x) {
        return x.t === G.turn && x.at === n;
      });
    });
  };
})();
FX[oaId("Sanctuary")] = function (k, p) {
  var e = oaNeed(k);
  if (e) return e;
  var n = +p.gat;
  if (!chGrp(k, n).length) return "Pick a space with your units.";
  if (oaFaith(k) < 2) return "Sanctuary costs 2 Faith. You have " + oaFaith(k) + ".";
  oaPay(k, 2);
  oaFx();
  G.fx.osn = (G.fx.osn || []).filter(function (x) { return x.t === G.turn; });
  G.fx.osn.push({ t: G.turn, k: k, at: n });
  log("✨ " + F[k].name + " grants Sanctuary to the group at " + cells[n].name + ".");
  return "";
};
FXSPEC[oaId("Sanctuary")] = ["gat"];
FX[oaId("Martyr’s Stand")] = function (k, p) {
  var e = oaNeed(k);
  if (e) return e;
  var n = +p.gat;
  if (!chGrp(k, n).length) return "Pick a space with your units.";
  if (!battleAt(n)) return "Pick a group that is in a battle.";
  oaFx();
  G.fx.oams = (G.fx.oams || []).filter(function (x) { return x.t === G.turn; });
  G.fx.oams.push({ t: G.turn, k: k, at: n, done: 0 });
  log("✨ " + F[k].name + " takes a Martyr’s Stand at " + cells[n].name + ".");
  return "";
};
FXSPEC[oaId("Martyr’s Stand")] = ["gat"];
function oaDead(k) {
  return ((G.fx && G.fx.oad) || []).filter(function (d) {
    return d.t === G.turn && d.o === k;
  });
}
function oaCanRaise(k, d) {
  if (!cells[d.at] || (cells[d.at].sea && !def(d.def).sea && !kw({ def: d.def, owner: k }, "flying"))) return false;
  return !G.units.some(function (u) {
    return u.at === d.at && !u.dead && !u.cd && u.owner !== k && foe(k, u.owner);
  });
}
function oaRaise(k, d, hp) {
  if (!oaCanRaise(k, d)) return null;
  var u = addUnit(d.def, k, d.at),
    mx = oaMaxHp(u);
  u.hp = Math.max(1, hp === "half" ? Math.ceil(mx / 2) : hp);
  u.left = 0;
  return u;
}
FX[oaId("Revivify")] = function (k, p) {
  var e = oaNeed(k) || oaSpendOf(k, p).err;
  if (e) return e;
  var x = oaSpendOf(k, p).x,
    ds = oaDead(k).filter(function (d) {
      return oaCanRaise(k, d);
    });
  if (!ds.length) return "None of your units that died this turn can return to its space.";
  oaPay(k, x);
  oaSt(k).pk = {
    kind: "oarev",
    left: Math.min(1 + x, ds.length),
    ids: ds.map(function (d) {
      return d.i;
    }),
    x: 0,
  };
  oaPickOpen(k);
  return "";
};
FXSPEC[oaId("Revivify")] = ["oa_fs"];
FX[oaId("Divine Intervention")] = function (k, p) {
  var e = oaNeed(k);
  if (e) return e;
  if (oaFaith(k) < 6) return "Divine Intervention costs 6 Faith. You have " + oaFaith(k) + ".";
  var mode = p.oa_mode === "hit" ? "hit" : p.oa_mode === "bless" ? "bless" : "rev";
  if (mode === "hit") {
    var n = +p.oa_en;
    if (!cells[n] || !chFoes(k, n).length) return "Pick a space with enemy units.";
    oaPay(k, 6);
    var owners = {};
    chFoes(k, n).forEach(function (u) { owners[u.owner] = 1; });
    var os = Object.keys(owners),
      per = Math.floor(20 / os.length);
    os.forEach(function (o, i) {
      trapHit({ o: k, t: "oa-divine", rev: 1 }, n, +o, i === os.length - 1 ? 20 - per * (os.length - 1) : per, 3, false);
    });
    log("✨ " + F[k].name + "’s Divine Intervention strikes " + cells[n].name + " with 20 hits.");
    return "";
  }
  if (mode === "bless") {
    oaPay(k, 6);
    G.gold[k] += 50;
    var art = typeof ELBUY !== "undefined" && G.elites,
      dr = 0;
    try {
      if (G.artifacts && G.artifacts[k] !== undefined && (art || (G.cardset && G.cardset.elites))) G.artifacts[k]++;
    } catch (er) {}
    while (dr < 20 && tDraw(k)) dr++;
    log("✨ " + F[k].name + "’s Divine Intervention gains 50g and draws " + dr + " Treasure card" + (dr === 1 ? "" : "s") + ".");
    return "";
  }
  var ds = oaDead(k).slice(),
    back = 0;
  oaPay(k, 6);
  ds.forEach(function (d) {
    if (oaRaise(k, d, 1)) back++;
  });
  G.fx.oad = (G.fx.oad || []).filter(function (d) {
    return !(d.t === G.turn && d.o === k);
  });
  log("✨ " + F[k].name + "’s Divine Intervention returns " + back + " unit" + (back === 1 ? "" : "s") + ".");
  return "";
};
FXSPEC[oaId("Divine Intervention")] = ["oa_mode", "oa_en"];
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    if (kind === "oa_mode") {
      o.push(["rev", "Return units", "Return all your units that died this turn to their spaces with 1 HP."]);
      o.push(["bless", "Gain 50g and Treasure cards", "Gain 50g (and 1 artifact if elites are in play) and draw Treasure cards up to your hand limit."]);
      o.push(["hit", "20 hits", "Choose an enemy group and deal 20 hits to it, each dealing 3 damage."]);
      return true;
    }
    return o2(k, kind, id, P, o);
  };
  var w0 = fxWhyNot;
  fxWhyNot = function (kind, id, n) {
    if (kind === "oa_mode") return "Choice: what Divine Intervention does.";
    return w0(kind, id, n);
  };
})();
OPTPK.oa_mode = 0;
FX[oaId("Pilgrimage")] = function (k, p) {
  var e = oaNeed(k);
  if (e) return e;
  var g = chGrp(k, +p.gat);
  if (!g.length) return "Pick a space with your units.";
  g.forEach(function (u) {
    u.left += 2;
    u.opil = G.turn;
  });
  log("✨ " + F[k].name + "’s group at " + cells[+p.gat].name + " sets out on a Pilgrimage (+2 move, no battles).");
  return "";
};
FXSPEC[oaId("Pilgrimage")] = ["gat"];
/* Radiant Aura is a real Equip (Forge's equipment rules: it stays on its unit and returns to the discard pile when the unit falls) */
FOATT[oaId("Radiant Aura")] = { ic: "✨" };
FX[oaId("Radiant Aura")] = function (k, p) {
  var e = oaNeed(k);
  if (e) return e;
  return foAttach(k, p, oaId("Radiant Aura"));
};
FXSPEC[oaId("Radiant Aura")] = ["fuid"];
FX[oaId("Penance")] = function (k) {
  var e = oaNeed(k);
  if (e) return e;
  var s = oaSt(k),
    n = Math.min(2, s.brk),
    g = oaGain(k, n);
  s.brk = 0;
  s.pen = g;
  log("✨ " + F[k].name + "’s Penance gains " + g + " Faith.");
  var C = ensureCards(),
    hand = C.hand[k] || [];
  if (hand.length)
    chcOpen(
      k,
      "oapen",
      "✨ Penance",
      "Discard a card.",
      hand.map(function (id, i) {
        var c = cardById(id);
        return { v: i, name: c ? c.name : id, tag: "Event card", text: c ? cardBlurb(c.id, c.text || "") : "" };
      }),
    );
  return "";
};
FXSPEC[oaId("Penance")] = [];
CHCRUN.oapen = function (k, o) {
  var C = ensureCards(),
    id = C.hand[k][+o.v];
  if (id) {
    C.hand[k].splice(+o.v, 1);
    C.disc[k].push(id);
    log("✨ " + F[k].name + " discards a card for Penance.");
  }
  return "";
};
/* ---- battle effects: rolls, negated hits, damage rules, Martyr's Stand, auras ---- */
(function () {
  var r0 = rollSet;
  rollSet = function (b, us) {
    var out = r0.apply(this, arguments),
      f = G && G.fx;
    try {
      out.forEach(function (x) {
        if (!x.u || neut(x.u)) return;
        var d = 0;
        if (!noSeat(x.o) && oaFaith(x.o) >= 4 && b.round === 0) d += 1;
        if (f && f.oam)
          f.oam.forEach(function (m) {
            if (m.at !== b.at) return;
            if (m.foe) {
              if (m.t === G.turn && x.o !== m.k && foe(m.k, x.o) && !(m.v < 0 && priClean(x.u))) d += m.v;
            } else if (m.once) {
              if (x.o === m.k && !(b.att && b.att[x.o]) && (m.bt === undefined || m.bt === G.turn)) {
                m.bt = G.turn;
                d += m.v;
              }
            } else if (m.t === G.turn && x.o === m.k && (m.all || b.round === m.r0)) d += m.v;
          });
        if (d) {
          x.v += d;
          x.hit = x.v >= RULES.hit;
        }
      });
    } catch (e) {}
    return out;
  };
  var h0 = dealHit0;
  dealHit0 = function (x, t, res, amt) {
    try {
      var f = G && G.fx;
      if (f && t && !t.dice && !t.dead) {
        if (oaAuraBlock(t)) return;
        if (f.osf && x && x.u && x.u.id < 0 && f.osf.some(function (s) { return s.t === G.turn && s.at === t.at && s.k === t.owner; })) return;
        var w = f.oaw && f.oaw.filter(function (s) { return s.t === G.turn && s.at === t.at && s.k === t.owner && s.n > 0; })[0];
        if (w) {
          w.n--;
          if (CTX && CTX.log) CTX.log.push("Blade Ward negates a hit on " + F[t.owner].name + "’s " + def(t.def).name + ".");
          return;
        }
      }
    } catch (e) {}
    var r = h0.apply(this, arguments);
    try {
      var f2 = G && G.fx;
      if (f2 && f2.oams && t && (t.dead || t.cd))
        f2.oams.forEach(function (m) {
          if (m.done || m.t !== G.turn || m.k !== t.owner || m.at !== t.at) return;
          m.done = 1;
          if (!t.ph) csOathDone("oath-martyr-s-stand", m.k, m.at);
          G.units.forEach(function (u) {
            if (u.owner === m.k && u.at === m.at && !u.dead && !u.cd && u.def !== "castle" && u.def !== "fort") setSt(u, "Granted: Tough", G.turn);
          });
          log("✨ " + F[m.k].name + "’s Martyr’s Stand gives the group Tough.");
        });
    } catch (e) {}
    return r;
  };
})();
/* Radiant Aura: the first hit each turn against each space it covers (its unit's space and the ones next to it) is negated */
function oaAuraBlock(t) {
  if (!G.foA || !G.foA.length || noSeat(t.owner)) return false;
  var cov = G.foA.some(function (a) {
    if (a.c !== oaId("Radiant Aura")) return false;
    var c = G.units.filter(function (y) {
      return y.id === a.u && !y.dead && !y.cd;
    })[0];
    return !!c && (c.owner === t.owner || allied(c.owner, t.owner)) && (c.at === t.at || (cells[c.at] && cells[c.at].nb.indexOf(t.at) >= 0));
  });
  if (!cov) return false;
  var f = ensureFx();
  if (!f.oara || f.oara.t !== G.turn) f.oara = { t: G.turn, m: {} };
  if (f.oara.m[t.at]) return false;
  f.oara.m[t.at] = 1;
  if (CTX && CTX.log) CTX.log.push("Radiant Aura negates the first hit on " + F[t.owner].name + "’s space this turn.");
  return true;
}
/* Faith spent makes the card's picture bigger: 0 = the picked tier, 1-2 one higher, 3 or more Big */
["Lay on Hands", "Smite", "Booming Blade", "Blade Ward", "Revivify"].forEach(function (n) {
  var id = oaId(n),
    f0 = FX[id];
  FX[id] = function (k, p) {
    var x = oaSpendOf(k, p).x,
      r = f0.apply(this, arguments);
    try {
      if (r === "" && G.cfxNext && G.cfxNext.cid === id) {
        var t = fxTier(id, {}, "play");
        G.cfxNext.tier = x >= 3 ? 3 : x >= 1 ? Math.min(3, t + 1) : t;
        G.cfxNext.x = Object.assign({}, G.cfxNext.x, { f: x });
        /* its units are picked now, one after another: the new scene comes with each (998-card-later.js) */
        if (oaSt(k).pk) G.cfxNext.x.later = 1;
      }
    } catch (e) {}
    return r;
  };
});
/* Divine Intervention: the picture knows which option was picked, and Return plays on every space a unit comes back to */
(function () {
  var id = oaId("Divine Intervention"),
    f0 = FX[id];
  FX[id] = function (k, p) {
    var at = oaDead(k)
        .filter(function (d) {
          return oaCanRaise(k, d);
        })
        .map(function (d) {
          return d.at;
        }),
      r = f0.apply(this, arguments);
    try {
      if (r === "" && G.cfxNext && G.cfxNext.cid === id) {
        var m = p.oa_mode === "hit" ? "hit" : p.oa_mode === "bless" ? "bless" : "rev",
          rev = m === "rev";
        G.cfxNext.x = Object.assign({}, G.cfxNext.x, { m: m });
        if (rev) {
          var u = at.filter(function (n, i) {
            return n !== undefined && at.indexOf(n) === i;
          });
          if (u.length) G.cfxNext.at = u.slice(0, 6);
        }
      }
    } catch (e) {}
    return r;
  };
})();
(function () {
  var f0 = FX[oaId("Blessing of Might")],
    id = oaId("Blessing of Might");
  FX[id] = function (k, p) {
    var all = oaFaith(k) >= 3,
      r = f0.apply(this, arguments);
    try {
      if (r === "" && all && G.cfxNext && G.cfxNext.cid === id) {
        G.cfxNext.tier = 2;
        G.cfxNext.x = Object.assign({}, G.cfxNext.x, { f: 3 });
      }
    } catch (e) {}
    return r;
  };
})();
/* the cards' hit pictures keep readable names */
(function () {
  var NM = { "oa-smite": "Smite", "oa-blade": "Booming Blade", "oa-divine": "Divine Intervention" },
    IC = { "oa-smite": "✨", "oa-blade": "🗡️", "oa-divine": "☀️" },
    tn = TRAPT_NAME,
    ti = trapIcon;
  TRAPT_NAME = function (t) {
    return NM[t] || tn(t);
  };
  trapIcon = function (t) {
    return IC[t] || ti(t);
  };
})();
/* ---- the Faith bar by the hand ---- */
(function () {
  var rh = renderHandBar;
  renderHandBar = function () {
    var r = rh.apply(this, arguments);
    try {
      var H = document.getElementById("handbar"),
        k = typeof acting === "number" ? acting : 0,
        s = G && G.fx && G.fx.oa && G.fx.oa[k],
        old = document.getElementById("oathbar");
      if (old) old.remove();
      if (!H || !s || !s.on) {
        var op0 = document.getElementById("oathpill");
        if (op0) op0.remove();
        return r;
      }
      var cs = "";
      for (var i = 1; i <= OAMAX; i++) cs += '<i class="oac' + (i <= s.faith ? " on" : "") + '"></i>';
      var cur = s.cur && s.cur.t === G.turn ? oaDef(s.cur.id) : null,
        c = oaCount(k),
        ok = cur ? cur[4](k, c) : false;
      var b = document.createElement("div");
      b.id = "oathbar";
      b.className = "oathbar";
      b.title = "Your Faith. Keep your Oath this turn to gain its Faith. Break it and you lose 1 Faith.";
      b.innerHTML =
        "<b>✨ Faith</b><span class=\"oab\">" + cs + '</span><span class="oan">' + s.faith + "/" + OAMAX + "</span>";
      H.appendChild(b);
      var opl = document.getElementById("oathpill");
      if (opl) opl.remove();
      if (cur) {
        var pl = document.createElement("div");
        pl.id = "oathpill";
        pl.className = "oathpill" + (ok ? " ok" : "");
        pl.title = "Keep your Oath this turn to gain " + cur[2] + " Faith. Break it and you lose 1 Faith.";
        pl.innerHTML =
          "<b>Oath of " + cur[1] + ".</b> " + crTx(cur[3]) + " <i>Gain " + cur[2] + " Faith.</i>";
        H.appendChild(pl);
      }
    } catch (e) {}
    return r;
  };
})();
/* the cards that pick a unit or a battle (not a space) or nothing: the picture goes on the unit's space, the battle's space or your capital */
(function () {
  function spaceOf(id, p) {
    if (id === oaId("Radiant Aura")) {
      var u = G.units.filter(function (y) {
        return y.id === +p.fuid;
      })[0];
      return u ? u.at : null;
    }
    if (id === oaId("Blessing of Might")) {
      var b = oaBattleOf(G.cfx && G.cfx.k, p);
      return b ? b.at : null;
    }
    return null;
  }
  [oaId("Radiant Aura"), oaId("Blessing of Might")].forEach(function (id) {
    var f = FX[id];
    FX[id] = function (k, p) {
      var r = f.apply(this, arguments);
      try {
        if (r === "" && G.cfxNext && G.cfxNext.cid === id && !(G.cfxNext.at || []).length) {
          var n = id === oaId("Blessing of Might") ? (oaBattleOf(k, p) || {}).at : spaceOf(id, p);
          if (n !== null && n !== undefined) G.cfxNext.at = [n];
        }
      } catch (e) {}
      return r;
    };
  });
})();
window.RealmOath = { id: oaId, st: oaSt, on: oaOn, faith: oaFaith, gain: oaGain, offer: oaOffer, settle: oaSettleAll, oaths: OATHS, data: OADATA, count: oaCount, aura: oaAuraBlock };
