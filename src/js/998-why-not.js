/* ===== "Why not?" on cards (Request KQ) =====
   whyNot(id, k, src) = null when the card can be played now, else {t: short line for the card, l: whole sentence (hover, shortcuts), hl: what it is
   about: "phase", "gold" or a function that gives spaces}. It only looks, it never plays anything, and it knows no more than the player:
   an unknown pile (guests) or enemies that could be hidden never make a reason, so Pandemic, Prowl and Tsunami can always be tried.
   Order: silence, countered, left out, phase, WNCARD[id] (conditions a card checks itself), its deck's own rule, then no target at all (WNKIND).
   **A new card whose effect can refuse without a pick needs a row in WNCARD; a new kind of first pick a row in WNKIND** (t339). */
function wnR(t, l, hl) {
  return { t: t, l: l || t + ".", hl: hl };
}
var WNON = ["Already active", "This card\u2019s effect is already active."];
function wnGold(k, n) {
  return G.sandbox || G.gold[k] >= n ? null : wnR("Needs " + (n - G.gold[k]) + "g more", "You need " + n + "g.", "gold");
}
function wnSeen(k, f) {
  var m = {};
  G.units.forEach(function (u) { if (!u.dead && !u.cd && !u.on && f(u) && !m[u.at] && !hidU(u) && !fogged(u.at)) m[u.at] = 1; });
  return Object.keys(m).map(Number);
}
function wnMine(k) {
  return wnSeen(k, function (u) { return u.owner === k && !isCastle(u); });
}
/* enemies you can see that are the fewest steps away from your units */
function wnNear(k) {
  var foes = {},
    d = {},
    q = wnSeen(k, function (u) { return u.owner === k; }),
    out = [],
    far = -1;
  wnSeen(k, function (u) { return u.owner !== k && !offT(u, k); }).forEach(function (n) { foes[n] = 1; });
  q.forEach(function (n) { d[n] = 0; });
  for (var i = 0; i < q.length; i++) {
    if (far >= 0 && d[q[i]] > far) break;
    if (foes[q[i]]) {
      far = d[q[i]];
      out.push(q[i]);
    }
    cells[q[i]].nb.forEach(function (w) {
      if (d[w] !== undefined) return;
      d[w] = d[q[i]] + 1;
      q.push(w);
    });
  }
  return out;
}
function wnCastles(k) {
  return castlesOf(k).map(function (u) { return u.at; });
}
function wnDun() {
  return cells.map(function (c, n) { return c.dungeon ? n : -1; }).filter(function (n) { return n >= 0; });
}
/* cards left to draw; -1 = this screen does not know them */
function wnPile(k, f) {
  var C = ensureCards(),
    a = (C.pile[k] || []).concat(C.disc[k] || []);
  if (!f) return a.length;
  return a.some(function (x) { return !x; }) ? -1 : a.filter(f).length;
}
function wnFull(k) {
  var T = ensureTr();
  return !trOn() ? wnR("No Treasure in this game") : T.hand[k].length >= tmax(k) ? wnR("Treasure hand is full", "Your Treasure hand is full.") : null;
}
function wnTDraw(k) {
  return wnFull(k) || (ensureTr().pile[k].length ? null : wnR("No Treasure cards left", "Your Treasure deck is empty."));
}
function wnStone(k) {
  return stCas(k).length ? null : wnR("No castle or construction", "You have no castles or constructions.");
}
function wnDraw(k) {
  return wnPile(k) ? null : wnR("No cards left to draw", "Your deck has no Event cards left to draw.");
}
function wnDone(on) {
  return on ? wnR(WNON[0], WNON[1]) : null;
}
function wnMoved(k) {
  if (NET.role !== "guest" && MVREC && AI0 && MVREC.t === G.turn) return MVREC.acts.some(function (a) { return a.s === k && a.it.a === "move"; });
  var s = G.mvsnap && G.mvsnap.t === G.turn ? G.mvsnap.u : null;
  return G.units.some(function (u) { return u.owner === k && !u.dead && (s ? s[u.id] && (u.moved || u.at !== s[u.id][0]) : u.moved); });
}
function wnCheap(L) {
  return L.length ? Math.min.apply(null, L) : 0;
}
var WNCARD = {
  "greed-tribute": function (k, f) { return (f.lost || []).some(function (x) { return x[0] === k && x[2] === G.turn; }) ? null : wnR("No battle won this turn", "No player has lost a battle to you this turn."); },
  "greed-plunder": function (k, f) { return f.kills && Object.keys(f.kills.m || {}).some(function (x) { return x.indexOf(k + "-") === 0; }) ? null : wnR("No unit destroyed this turn", "You haven\u2019t destroyed any units this turn."); },
  "greed-embezzlement": function (k) { return crOn() || seatKs().some(function (q) { return q !== k && !isOff(q) && G.gold[q] > 0; }) ? null : wnR("Nobody has gold to steal"); },
  "greed-market-crash": function (k, f) { return f.crash === G.turn ? wnR("Already crashed this turn", "The market has already crashed this turn.") : null; },
  "greed-treasure-broker": function (k) { return wnGold(k, 10) || wnFull(k); },
  "greed-black-market": function (k) { var C = ensureCards(); return C.peek && C.peek[k] ? wnR("Finish your pick first") : null; },
  "greed-land-swap": function (k, f) { return f.offer ? wnR("An offer is open already", "A land swap offer is already pending.") : null; },
  "greed-bribe": function (k) { return wnGold(k, wnCheap(fxOpts(k, "bmu", "greed-bribe", {}).map(function (o) { return o[2]; }))); },
  "greed-hostile-takeover": function (k) { return wnGold(k, wnCheap(tkGroups(k).map(function (g) { return g.cost; }))); },
  "momentum-blink": function (k) { return G.units.some(function (u) { return u.owner === k && !u.dead && u.def !== "castle" && !hasSt(u, "Granted: Blink"); }) ? null : wnR("Your units already have Blink"); },
  "momentum-rapid-retreat": function (k, f) { return wnDone(f.rr && f.rr[k]); },
  "momentum-taxes": function (k, f) { return f.cap && f.cap.t === G.turn && f.cap.m[k] ? null : wnR("No space captured this turn", "You haven\u2019t captured any spaces this turn."); },
  "momentum-change-of-plans": function (k) { var C = ensureCards(); return C.cp && C.cp[k] ? wnR("Finish discarding first") : wnDraw(k); },
  "nature-forage": wnDraw,
  "nature-whirlpool": function (k) { return G.units.some(function (u) { return !u.dead && u.owner === k && hasKw(def(u.def), "seaborne"); }) ? null : wnR("You have no Warships"); },
  "nature-verdant-growth": function (k, f) { return wnDone(f.vg && f.vg[k]); },
  "fate-omen": function (k) { var P = ensureCards().pile[k] || []; return P.some(function (x) { return !x || (cardById(x) || {}).deck === "fate"; }) ? null : wnR("No Fate cards in your deck", "There are no Fate cards in your draw pile."); },
  "fate-rewind": function (k) { return wnMoved(k) ? null : wnR("None of your units moved", "None of your units have moved this phase.", wnMine); },
  "fate-future-sight": function (k) { var C = ensureCards(); return wnDone(C.dws && C.dws[k]); },
  "fate-expedite-profit": function (k) { return Math.floor(income(k) / 2) ? null : wnR("You have no income"); },
  "fate-recall": function (k) { return cells.some(function (c) { return c.cap === k; }) ? null : wnR("You have no capital"); },
  "undead-decay": function (k, f) { return wnDone(f.decay && f.decay[k]); },
  "undead-famine": function (k, f) { return wnDone(f.famine === G.turn); },
  "undead-cannibalise": function (k, f) { return (f.dead || []).some(function (x) { return x.t === G.turn && x.o === k; }) ? null : wnR("None of your units died", "None of your units died this turn."); },
  "undead-restoring-decay": function (k, f) { return f.wk && f.wk[k] ? null : wnR("Play Wither first", "You haven\u2019t played Wither."); },
  "undead-reanimate": function (k, f) {
    return (f.dead || []).some(function (x) { var d = def(x.def); return x.t === G.turn && x.o === k && d && !d.elite && x.def !== "castle" && x.def !== "fort" && !hasKw(d, "seaborne"); })
      ? null
      : wnR("None of your units died", "None of your land units were destroyed this turn.");
  },
  "stone-master-builder": function (k, f) { return f.build && f.build[k] ? wnR("You can build already", "You can already build constructions.") : null; },
  "stone-trench-line": wnStone,
  "stone-watchtowers": function (k) { return stCasCells(k).length ? null : wnStone(k) || wnR("No castle or construction"); },
  "stone-high-ground": wnStone,
  "stone-razorwire": wnStone,
  "stone-toll-gates": function (k) { return stBuilt(k).length ? null : wnStone(k); },
  "stone-reinforced-walls": function (k, f) { return (f.iwall || []).concat(f.dome || []).some(function (e) { return e.o === k; }) ? null : wnStone(k); },
  "stone-garrison": function (k) { return G.units.some(function (u) { return !u.dead && u.owner === k && u.def === "fort"; }) ? null : wnR("You have no Fortifications"); },
  "stone-dig-in": function (k) { return G.units.some(function (u) { return !u.dead && !u.cd && u.owner === k && !isCastle(u); }) ? null : wnR("You have no units to dig in"); },
  "stone-annexation": function (k) {
    return stCasCells(k).some(function (c) {
      return cells[c].nb.some(function (w) {
        var z = cells[w];
        return !z.sea && !z.dungeon && !z.cap && !ownC(z, k) && !G.units.some(function (u) { return u.at === w && !u.dead && !hidU(u); });
      });
    })
      ? null
      : wnR("No empty space to annex", "There are no empty spaces next to your castles or constructions to take.", stCasCells);
  },
  "forge-salvage": wnTDraw,
  "forge-master-s-order": function (k) { return wnTDraw(k) || wnGold(k, 10); },
  "forge-tempering": function () { return trOn() ? null : wnR("No Treasure in this game"); },
  "forge-commission": function (k) { return wnPile(k, foIsAtt) ? null : wnR("No Equip cards left", "There are no Equip cards left in your deck or discard pile."); },
  "forge-delver-s-anvil": function (k, f) { return wnDone(f.fanv && f.fanv[k]); },
  "sleet-deep-ones-landing": function (k) {
    return cells.some(function (c) { return !c.sea && !c.dungeon && c.nb.some(function (w) { return slOwnSea(k, w); }); }) ? null : wnR("You control no coastal sea", "You control no sea space with land next to it.");
  },
  "sleet-drowned-dominion": function (k) { return saDomSpaces(k).length ? null : wnR("No empty sea space to claim", "No empty sea space is next to your allied land spaces."); },
  "sleet-abyssal-ascension": function (k, f) { return f.asc && f.asc[k] ? wnDone(1) : ascCapital(k) < 0 ? wnR("You have no capital") : null; },
  "smoke-choking-smoke": function (k) { return WNCARD["fate-recall"](k); },
  "beast-unleash-the-pack": function () { return wnDun().some(function (n) { return bsGuards(n).length; }) ? null : wnR("No dungeon has guardians", "", wnDun); },
  "beast-tribal-drums": function (k) { return bsFx().bd[k] >= 1 ? null : wnR("Defeat a dungeon first", "You have not defeated a dungeon yet.", wnDun); },
  "chord-take-the-stage": function (k) { return wnDone(chSt(k).on); },
  "arcana-arcane-pact": function (k) { return ensureCards().deck[k] !== "arcana" ? wnR("Arcana players only", "Only Arcana players can open the spellbook.") : wnDone(arOn(k)); },
  "arcana-siphon-mana": function (k) { return !arOn(k) ? wnR("Needs an open spellbook") : arTurnN(arSt(k).cap) ? null : wnR("No space captured this turn", "You have not captured any space this turn."); },
  "arcana-soul-harvest": function (k) { return !arOn(k) ? wnR("Needs an open spellbook") : arTurnN(arSt(k).kil) >= 5 ? null : wnR("Destroy 5 enemy units first", "You need to have destroyed at least 5 enemy units this turn."); },
  "arcana-conjure-treasure": wnTDraw,
  "oath-sworn-oath": function (k) { return wnDone(oaOn(k)); },
  "oath-sanctuary": function (k) { return oaFaith(k) >= 2 ? null : wnR("Needs 2 Faith", "Sanctuary costs 2 Faith. You have " + oaFaith(k) + "."); },
  "oath-divine-intervention": function (k) { return oaFaith(k) >= 6 ? null : wnR("Needs 6 Faith", "Divine Intervention costs 6 Faith. You have " + oaFaith(k) + "."); },
  "pact-seal-the-bargain": function (k) { return wnDone(paOn(k)); },
  "pact-gift-unbidden": function (k) { return paSt(k).dems.some(function (d) { return d.b && !d.met && !d.fail; }) ? null : wnR("Needs an open Demand", "You need an open Demand with a chosen Boon."); },
  "pact-three-wishes": function (k) { return paSt(k).nxt ? wnR("Next Demand is decided", "The next Demand is already decided.") : null; },
  "pact-fairy-toll": function (k) { return paSt(k).dems.some(function (d) { return !d.met && !d.fail; }) ? wnGold(k, 10) : wnR("Needs an open Demand", "You have no open Demand."); },
  "pact-unseelie-muster": function (k) { return !paMet(k) ? wnR("Meet a Demand first", "You have not met a Demand yet.") : WNCARD["fate-recall"](k); },
  "pact-fey-surge": function (k) { return paMet(k) ? null : wnR("Meet a Demand first", "You have not met a Demand yet."); },
  "pact-second-dance": function (k) { return !paSt(k).failed ? wnR("No Demand failed yet", "You have not failed a Demand yet.") : WNCARD["pact-three-wishes"](k); },
  "stars-grand-design": function (k) { return !nbOn(k) ? wnR("Play Constellation Lore first", nbNeedLore(k)) : nbStarsOf(k).length < 2 ? wnR("Needs 2 stars", "You need at least 2 stars.") : null; },
  "stars-starfall-sky": function (k) {
    var ok = {};
    fxOpts(k, "nb_t1", "stars-starfall-sky", {}).forEach(function (o) { ok[o[0]] = 1; });
    return Object.keys(ok).some(function (a) {
      var L = cells[a].nb.filter(function (n) { return ok[n]; });
      return L.some(function (b) { return cells[b].nb.some(function (n) { return n !== +a && L.indexOf(n) >= 0; }); });
    })
      ? null
      : wnR("No three free spaces touch", "You control no three spaces without a star that all touch each other.");
  },
  "arcana-dispel": function () {
    var f = ensureFx();
    return (f.ign || []).length || (f.wall || []).length || (f.dome || []).length || Object.keys(f.smoke || {}).length ? null : wnR("No card effect to end", "There are no ongoing card effects to end.");
  },
  "oath-lay-on-hands": function (k) {
    return G.units.some(function (u) { return u.owner === k && !u.dead && oaMaxHp(u) > 1 && u.hp < oaMaxHp(u); }) ? null : wnR("No wounded unit", "You have no wounded unit that has more than 1 HP.", wnMine);
  },
  "oath-revivify": function (k) {
    return oaDead(k).some(function (d) { return oaCanRaise(k, d); }) ? null : wnR("Nobody to bring back", "None of your units that died this turn can return to its space.");
  },
  "fate-dimension-hop": function (k) {
    return (G.battles || []).some(function (b) { return !b.done && b.sides.indexOf(k) >= 0 && (b.snap || b.round); }) ? null : wnR("Fight one round first", "A round of combat must have been fought in one of your battles first.", wnNear);
  },
  "sleet-siren-song": function (k) {
    return cells.some(function (c, n) { return c.sea && !c.dungeon && slOwnSea(k, n); }) ? null : wnR("You control no sea space");
  },
  "smoke-shadow-leap": function (k) {
    var m = cells.map(function (c, n) { return n; }).filter(function (n) { return smkMine(k, n); });
    return m.length < 2 ? wnR("Needs 2 spaces of your smoke") : G.units.some(function (u) { return u.owner === k && !u.dead && !isCastle(u) && m.indexOf(u.at) >= 0; }) ? null : wnR("No units in your smoke", "", function () { return m; });
  },
  "eclipse-twilight-pact": function (k) { return wnDone(ecOn(k)); },
  "eclipse-turning-sky": function (k) { return Math.abs(ecV(k)) >= 2 ? null : wnR("Needs Eclipse +2 or -2", "Play this at Eclipse +2 or higher, or at -2 or lower."); },
  "eclipse-harvest-moon": function (k) {
    var s = ecSt(k);
    return ecV(k) >= 0
      ? s.wt === G.turn ? null : wnR("No battle won this turn", "You have not won a battle this turn.")
      : s.lt === G.turn ? null : wnR("No battle lost this turn", "You have not lost a battle this turn.");
  },
  "eclipse-stand-at-first-light": function (k) {
    return ecV(k) < 0 || (G.battles || []).some(function (b) { return !b.done && b.sides.indexOf(k) >= 0 && b.att && b.att[k]; }) ? null : wnR("You attack in no battle", "You are not attacking in any battle.");
  },
  "illusion-encore": function (k) {
    var l = ilLastOf(k),
      c = l && cardById(l);
    if (!l || !FX[l]) return wnR("No card to repeat yet", "You haven\u2019t played a card to repeat yet.");
    return c && c.phase && c.phase !== "Any" && c.phase !== PH[G.ph] && !sbFree() ? wnR("Repeats " + c.name + ": " + c.phase, "Encore! repeats " + c.name + ". Play it during the " + c.phase + " phase.", "phase:" + c.phase) : null;
  },
};
/* first pick of a card: what is missing when there is nothing to pick, and which spaces come closest */
var WNKIND = {
  at: ["No Foot Soldiers in reach", wnMine],
  bat: ["No battle with your units", wnNear],
  bbat: ["No battle with your units", wnNear],
  sp_bat: ["No battle with your units", wnNear],
  sl_bat: ["No battle with your units", wnNear],
  usp: ["No unit can be picked", wnMine],
  uid: ["No unit can be picked", wnMine],
  pl: ["No player can be picked"],
  il_pl: ["No player can be picked"],
  pa_pl: ["No player can be picked"],
  bmu: ["No unit can be bribed", wnNear],
  tkn: ["No unit can be bought", wnNear],
  tcard: ["Nobody has a Treasure card"],
  own: ["You control no space for it"],
  gat: ["No group can be picked", wnMine],
  tat: ["No space for a trap"],
  uat: ["No enemy group in reach", wnNear],
  eat2: ["No enemy group in reach", wnNear],
  zat: ["No space can be picked"],
  to: ["You have no castle"],
  st_cas: ["You have no castle"],
  st_grp: ["No group next to a castle", wnCastles],
  sl_brk: ["No construction to remove"],
  st_mv: ["No construction to move"],
  fo_tr: ["No Treasure to use", wnMine],
  fo_att: ["No equipped card"],
  fo_dun: ["No dungeon has guardians", wnDun],
  il_grp: ["No group can be picked", wnMine],
  il_bg: ["No group can be picked", wnNear],
  il_eg: ["No enemy group in a battle", wnNear],
  sp_foe: ["No enemy group next to you", wnNear],
  sp_ign: ["No ignited space"],
  sp_wz: ["You have no Wizards"],
  s_wz: ["No Wizard can attack", wnMine],
  s_grp: ["No group can be picked", wnMine],
  s_hit: ["No enemy unit to hit", wnNear],
  sl_ice: ["No sea space can be picked"],
  sl_fgz: ["No enemy group in reach", wnNear],
  sl_dlr: ["No enemy group in reach", wnNear],
  sm_ag: ["No group can be picked", wnMine],
  sm_own: ["No smoke to appear from"],
  sm_adj: ["No space can be picked"],
  sm_twin: ["No Smoke card to copy"],
  sm_rg: ["You control no region"],
  bt_sp: ["No space can be picked"],
  bt_gr: ["You have no allied guardians"],
  bt_cc: ["No cards to choose from"],
  bt_us: ["No way to a dungeon", wnMine],
  bt_dna: ["No dungeon next to you", wnDun],
  bt_dn: ["No dungeon can be picked", wnDun],
  ch_en: ["No enemy group in reach", wnNear],
  ch_c1: ["No space can be picked"],
  nb_sp: ["No space for a star"],
  nb_cn: ["You have no constellation"],
  nb_st: ["You have no star"],
  nb_g1: ["No star can be placed"],
  nb_kind: ["No star can be placed"],
  nb_t1: ["No star can be placed"],
};
/* kinds outside SPACEK whose list may be empty */
var WNLIST = ["pl", "il_pl", "pa_pl", "bmu", "tkn", "tcard", "fo_tr", "fo_att", "st_mv", "sm_twin", "bt_cc", "nb_kind", "nb_g1"];
function wnKind(id) {
  return WNKIND[(specOf(id) || [])[0]] || ["No valid target", wnMine];
}
function whyNot(id, k, src) {
  var c = cardById(id),
    C = ensureCards(),
    f = ensureFx(),
    r = null;
  if (!c || !G) return null;
  if (sSilenced(k)) return wnR("You are Silenced this turn", "You can\u2019t play Event cards this turn.");
  if (src !== "th" && C.lock && C.lock[k] && C.lock[k].cid === id && C.lock[k].t === G.turn) return wnR("Countered this turn", "This card was countered. You can\u2019t play it again this turn.");
  if (crOn() && crLeft(id)) return wnR("Left out of Corruption", "This card is left out of Corruption. " + crWhyOut(id, G.cr.n === 1));
  if (!sbFree() && c.phase && c.phase !== "Any" && c.phase !== PH[G.ph]) return wnR(c.phase + " phase only", "Play during the " + c.phase + " phase", "phase:" + c.phase);
  if (!FX[id]) return null;
  try {
    if (c.deck === "oath" && id !== "oath-sworn-oath" && !oaOn(k)) return wnR("Play Sworn Oath first", oaNeed(k));
    if (c.deck === "pact" && id !== "pact-seal-the-bargain" && !paOn(k)) return wnR("Play Seal the Bargain first", paNeed(k));
    if (c.deck === "eclipse" && id !== "eclipse-twilight-pact" && !ecOn(k)) return wnR("Play Twilight Pact first", ecNeed(k));
    if (WNCARD[id]) r = WNCARD[id](k, f);
    if (r) return r;
    if (fxNoTgt(id, k)) {
      r = wnKind(id);
      return wnR(r[0], r[0] + ".", r[1]);
    }
  } catch (e) {}
  return null;
}
/* ---------- lighting up what the line is about ---------- */
var WNST = { on: null };
function wnOff() {
  WNST.on = null;
  Array.prototype.forEach.call(document.querySelectorAll(".wnlit"), function (e) { e.classList.remove("wnlit"); });
  var g = document.getElementById("wnlayer");
  if (g) g.remove();
}
function wnLight(r, k) {
  wnOff();
  if (!r || !r.hl) return;
  WNST.on = r;
  if (typeof r.hl === "string") {
    var p = r.hl.split(":"),
      L = p[0] === "phase" ? document.querySelectorAll("#phases>.ph") : document.querySelectorAll("#hud>.chip2.on,#sidehud");
    Array.prototype.forEach.call(L, function (e) { if (p[0] !== "phase" || e.textContent === p[1]) e.classList.add("wnlit"); });
    return;
  }
  var zs = r.hl(k).slice(0, 60),
    P = polLayer();
  if (!zs.length || !P) return;
  var g = el("g", { id: "wnlayer", "pointer-events": "none" }, P),
    d = zs.map(function (n) { return cells[n].bd || cells[n].d; }).join("");
  el("path", { d: d, fill: "#ffb59e", "fill-opacity": 0.16, stroke: "#1a0a06", "stroke-width": 4.5, "stroke-opacity": 0.6, "stroke-linejoin": "round" }, g);
  el("path", { d: d, fill: "none", stroke: "#ffb59e", "stroke-width": 2.4, "stroke-linejoin": "round" }, g);
}
/* the line on a card, in place of its button */
function wnButton(r, k) {
  var b = mk("button", r.t, "hwhy"),
    hot = false;
  b.type = "button";
  b.title = r.l;
  b.addEventListener("mouseenter", function () { if (!mobOn()) wnLight(r, k); });
  b.addEventListener("mouseleave", function () { if (!mobOn()) wnOff(); });
  b.addEventListener("click", function () {
    wnLight(r, k);
    clearTimeout(WNST.tm);
    /* a tap has no end: it goes out by itself */
    if (mobOn()) WNST.tm = setTimeout(wnOff, 2500);
  });
  return b;
}
(function () {
  var r0 = render;
  render = function () {
    if (WNST.on && !document.querySelector("#handbar .hwhy:hover") && !mobOn()) wnOff();
    return r0.apply(this, arguments);
  };
})();
window.RealmWhy = { why: whyNot, card: WNCARD, kind: WNKIND, near: wnNear };
