/* ===== Effect tiers: how big a card's map effect is (Small / Medium / Big) =====
   FXTIERS is Mitch's sheet (docs/card-tiers.html): 1 small, 2 medium, 3 big; a card missing from it is medium.
   Rules (request BO): the tier is for when the effect HAPPENS; Lasting cards are Big when played and use the sheet when
   they go off; traps only show a small mark when placed and play their tier when triggered; Assassinate and Backstab
   are small when cast and medium when they strike; cards that hit several spaces scale by the number of spaces, some
   by a roll or by the number sacrificed; Encore! plays the copied card's effect; Big effects shake the map only when
   the card deals damage. */
var FXTIERS = {"oath-blade-ward":1,"oath-blessing-of-might":1,"oath-booming-blade":1,"oath-consecrate":2,"oath-divine-intervention":3,"oath-lay-on-hands":1,"oath-martyr-s-stand":2,"oath-penance":1,"oath-pilgrimage":1,"oath-radiant-aura":1,"oath-remove-curse":2,"oath-revivify":2,"oath-sanctuary":2,"oath-shield-of-faith":2,"oath-smite":1,"oath-sworn-oath":3,"beast-beastbreaker":2,"beast-command":2,"beast-call-of-the-wild":1,"beast-hidden-nest":2,"beast-monster-hunter-s-creed":2,"beast-pack-instinct":2,"beast-prowl":2,"beast-scent-trail":1,"beast-tame-the-brood":1,"beast-trapper-s-cache":1,"beast-tribal-drums":1,"beast-trophy-pelts":1,"beast-unleash-the-pack":3,"blood-blinding-blood":2,"blood-blood-gate":2,"blood-blood-money":1,"blood-boiling-blood":2,"blood-create-abomination":2,"blood-dissolve":2,"blood-draconic-transmutation":3,"blood-fresh-meat":1,"blood-monstrous-transmutation":2,"blood-offering":1,"chord-bardic-inspiration":2,"chord-busker-s-purse":1,"chord-call-to-arms":1,"chord-crescendo":2,"chord-dissonance":1,"chord-harmony":1,"chord-key-change":1,"chord-march":1,"chord-scout-s-ballad":1,"chord-take-the-stage":3,"chord-tune":1,"chord-tuning-fork":1,"chord-verse":1,"chord-war-drums":1,"eclipse-fickle-fate":2,"eclipse-harvest-moon":1,"eclipse-long-shadow":1,"eclipse-rally-at-dusk":2,"eclipse-solar-flare":2,"eclipse-stand-at-first-light":2,"eclipse-tide-of-time":1,"eclipse-tithe-of-light":1,"eclipse-turning-sky":2,"eclipse-twilight-pact":3,"eclipse-watchfire":2,"fate-counterspell":2,"fate-dimension-hop":1,"fate-expedite-profit":1,"fate-fated-ground":2,"fate-favoured":1,"fate-future-sight":1,"fate-omen":1,"fate-recall":1,"fate-reroll":1,"fate-reversal-of-fortune":2,"fate-rewind":3,"fate-rewrite":1,"fate-scry":1,"fate-unlucky":1,"fate-unravel":2,"forge-berserker-greaves":2,"forge-blunted-blades":1,"forge-champion-s-crown":2,"forge-commission":1,"forge-corrode":1,"forge-delver-s-anvil":1,"forge-master-s-order":1,"forge-masterwork-plate":2,"forge-prospector-s-claim":1,"forge-reclaim":1,"forge-refit":1,"forge-replica":1,"forge-salvage":1,"forge-tempering":1,"forge-war-standard":2,"greed-black-market":2,"greed-bribe":2,"greed-bulk-order":1,"greed-embezzlement":1,"greed-hostile-takeover":2,"greed-inflation":2,"greed-interest":1,"greed-land-swap":1,"greed-market-crash":2,"greed-mercenary":1,"greed-plunder":2,"greed-shared-wealth":1,"greed-trade-embargo":1,"greed-treasure-broker":2,"greed-tribute":1,"greed-truce":3,"illusion-banish":2,"illusion-doppelgangers":1,"illusion-glamor":1,"illusion-hall-of-mirrors":2,"illusion-levitation":1,"illusion-masquerade":1,"illusion-mind-reader":2,"illusion-misdirection":2,"illusion-parlour-game":2,"illusion-pick-a-card":2,"illusion-polymorph":2,"illusion-sleight-of-hand":1,"illusion-smoke-and-mirrors":3,"illusion-stunt-double":1,"momentum-blink":2,"momentum-bullet-time":3,"momentum-change-of-plans":1,"momentum-clean-break":1,"momentum-evasive-maneuvers":1,"momentum-flanking-maneuvers":1,"momentum-forced-march":1,"momentum-momentum":1,"momentum-preemptive-strike":1,"momentum-rapid-deployment":2,"momentum-rapid-retreat":1,"momentum-sprint":2,"momentum-strafe":1,"momentum-taxes":1,"nature-ambush":2,"nature-bountiful-harvest":1,"nature-brambles":1,"nature-forage":1,"nature-hunted":1,"nature-locust-swarm":2,"nature-root-bridge":1,"nature-scavenge":1,"nature-sinkhole":1,"nature-strangling-vines":2,"nature-summon-storm":1,"nature-verdant-growth":3,"nature-whirlpool":1,"sleet-abyssal-aid":1,"sleet-deep-ones-landing":2,"sleet-delirium":2,"sleet-drowned-dominion":2,"sleet-frozen-gaze":1,"sleet-gift-of-the-deep":1,"sleet-iceberg":1,"sleet-sea-monster":1,"sleet-siren-song":1,"sleet-spreading-madness":2,"sleet-tentacle-snare":1,"sleet-trawl":1,"sleet-tsunami":2,"sleet-whispering-blizzard":2,"smoke-choking-smoke":1,"smoke-cloak-of-shadows":1,"smoke-creeping-shadow":1,"smoke-jumpscare":1,"smoke-night-wind":1,"smoke-shadow-leap":1,"smoke-shadow-step":1,"smoke-shadow-walk":1,"smoke-shroud-of-night":2,"smoke-smoke-bomb":1,"smoke-thieves-cut":1,"smoke-twin-shadows":1,"smoke-vanish":1,"smoke-watching-eyes":2,"spark-backflash":1,"spark-blaze-of-glory":3,"spark-ember-trap":1,"spark-fireball":2,"spark-firestorm":2,"spark-hurl-torch":1,"spark-ignite":1,"spark-kindle":1,"spark-napalm":1,"spark-rising-heat":1,"spark-scorched-earth":2,"spark-wall-of-fire":2,"spark-wildfire":2,"stars-aurora-veil":2,"stars-black-hole":2,"stars-celestial-alignment":3,"stars-constellation":2,"stars-counterspell":2,"stars-moonlit-path":1,"stars-silence":2,"stars-stardust":1,"stars-starfall":2,"stars-stargazing":1,"stars-starlance":1,"stars-starlight":2,"stars-supernova":1,"stars-wishing-star":1,"stars-wormhole":2,"stone-annexation":2,"stone-boiling-oil":1,"stone-demolish":2,"stone-dig-in":1,"stone-entrench":1,"stone-garrison":1,"stone-high-ground":1,"stone-master-builder":1,"stone-muster":1,"stone-quarry":1,"stone-razorwire":1,"stone-reinforced-walls":1,"stone-stonemasons":1,"stone-toll-gates":1,"stone-trench-line":1,"stone-unyielding":2,"stone-watchtowers":2,"undead-blight":1,"undead-cannibalise":1,"undead-decay":2,"undead-enfeeble":1,"undead-famine":3,"undead-mounting-dread":1,"undead-noxious-gas":2,"undead-pandemic":1,"undead-poisoned-wells":1,"undead-reanimate":1,"undead-restoring-decay":1,"undead-rot":2,"undead-silence":2,"undead-touch-of-death":1,"undead-wither":3,"undead-zombie-horde":1,"arcana-blessing":1,"arcana-time-stop":3,"arcana-conjure-treasure":3,"arcana-siphon-mana":1,"arcana-magic-missile":3,"arcana-misty-step":1,"arcana-wall-of-fire":2,"arcana-silence":2,"arcana-gravity-well":2,"arcana-ray-of-sickness":1,"arcana-dispel":2,"arcana-conjure-army":1,"arcana-shield":2,"arcana-arcane-gate":2,"arcana-alchemy":1,"arcana-disintegrate":2,"arcana-truesight":1,"arcana-counterspell":2,"arcana-meteor-shower":2,"arcana-arcane-pact":3,"arcana-soul-harvest":2,"stars-constellation-lore":3,"stars-grand-design":3,"stars-frozen-sky":2,"stars-nb-supernova":2,"stars-starfall-sky":2,"stars-stellar-gift":2,"stars-red-supergiant":1,"stars-white-dwarf":1,"stars-brown-dwarf":1,"stars-neutron-star":1,"stars-nebula":1,"stars-nb-black-hole":1,"stars-star-chart":1,"stars-echo-star":1,"stars-stellar-drift":1,"stars-twin-stars":1,"pact-seal-the-bargain":3,"pact-unweave":3,"pact-hex":2,"pact-wicked-reflection":2,"pact-gift-unbidden":2,"pact-fey-surge":2,"pact-whispering-glass":2,"pact-eldritch-blast":1,"pact-honeyed-terms":1,"pact-three-wishes":1,"pact-fairy-toll":1,"pact-unseelie-muster":1,"pact-bottled-moonlight":1,"pact-second-dance":1,"pact-echoing-bolt":1,"pact-fae-gold":1};
var FXT = null;
var FXNOSC = { "spark-blaze-of-glory": 1 };
var FXSPACES = {
  "spark-wildfire": 1, "spark-scorched-earth": 1, "spark-firestorm": 1, "spark-fireball": 1, "spark-backflash": 1,
  "spark-smouldering-ruins": 1, "spark-volcanic-fumes": 1, "sleet-tsunami": 1, "sleet-whispering-blizzard": 1,
  "sleet-drowned-dominion": 1, "sleet-deep-ones-landing": 1, "smoke-shroud-of-night": 1, "smoke-smoke-trail": 1,
  "nature-strangling-vines": 1, "nature-locust-swarm": 1, "stars-starfall": 1
};
/* halved steps (3 and 5 spaces): the gas trap, Wildfire and every card that picks a whole region (counted by the region's land spaces) */
var FXHALF = { "spark-volcanic-fumes": 1, "spark-wildfire": 1, "spark-scorched-earth": 1, "spark-firestorm": 1, "sleet-whispering-blizzard": 1, "smoke-shroud-of-night": 1 };
var FXREGION = { "spark-scorched-earth": 1, "spark-firestorm": 1, "sleet-whispering-blizzard": 1, "smoke-shroud-of-night": 1 };
var FXCAST = { "smoke-backstab": 1, "smoke-assassinate": 1 };
/* cards that hit several spaces: 1-4 spaces small, 5-9 medium, 10+ big (Volcanic Fumes, the gas trap, , Wildfire and region cards are halved) */
function fxScale(cid, n) {
  var half = !!FXHALF[cid],
    m = half ? 3 : 5,
    b = half ? 5 : 10;
  return n >= b ? 3 : n >= m ? 2 : 1;
}
function fxIsLasting(cid) {
  var c = cardById(cid);
  return SEALIDS.lasting.indexOf(cid) >= 0 || !!(c && /^Lasting\./.test(c.text || ""));
}
function fxDeals(cid) {
  var c = cardById(cid);
  return !!(c && /\bhits?\b|damage|attack|explod/i.test(c.text || ""));
}
/* mode: "play" (the card is played), "tick" (a lasting effect goes off), "trig" (a trap or delayed effect happens), "cast" */
function fxTier(cid, fx, mode) {
  fx = fx || {};
  var x = fx.x || {},
    base = FXTIERS[cid] || 2;
  if (fx.tier) return fx.tier;
  if (/^(stars-shooting-star|stars-meteor-shower|arcana-disintegrate|arcana-meteor-shower)$/.test(cid)) {
    var h = +x.h || 0;
    if (h) return h >= 4 ? 3 : h >= 2 ? 2 : 1;
  }
  if (cid === "blood-sacrificial-pact" && (fx.sac || []).length) {
    var n = fx.sac.length;
    return n >= 7 ? 3 : n >= 4 ? 2 : 1;
  }
  if (/^blood-.*transmutation$/.test(cid) && (fx.sac || []).length) {
    var n2 = fx.sac.length;
    return n2 >= 40 ? 3 : n2 >= 20 ? 2 : 1;
  }
  if (FXSPACES[cid] && fx.at && fx.at.length) {
    var ns = fx.at.length;
    if (FXREGION[cid] && cells[fx.at[0]]) ns = Math.max(ns, fxRegLand(fx.at[0]).length);
    return fxScale(cid, ns);
  }
  if (mode === "cast" || (mode === "play" && FXCAST[cid])) return 1;
  if (mode === "play" && fxIsLasting(cid)) return 3;
  return base;
}
/* the extras every tier adds on top of the card's own picture */
function fxTierExtras(g, x, y, anim, t, cid, fx, si) {
  if (t < 2 || reduceMo() || cid === "spark-blaze-of-glory") return;
  var dk = (cardById(cid) || {}).deck,
    cols = (DFX[dk] || DFX.fate).c;
  /* hand-made pictures bring their own rings and sparks; the rest get the generic extras */
  var own = FXNOSC[cid];
  if (!own) fxRing(g, x, y, 10, t === 3 ? 74 : 52, anim, 120, cols[0], t === 3 ? 4 : 3, 900);
  if (t === 2 && !own) fxSparks(g, x, y, 6, anim, 160, 40, cols);
  if (t === 3) {
    if (!own) {
      fxRing(g, x, y, 10, 104, anim, 320, cols[cols.length - 1], 2, 1200);
      fxSparks(g, x, y, 16, anim, 200, 70, cols);
      fxEmbers(g, x, y, 10, anim, 700, 40, 60);
    }
    if (si === 0) {
      var dim = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#000", opacity: 0 });
      anim(dim, [{ opacity: 0 }, { opacity: 0.3, offset: 0.2 }, { opacity: 0.3, offset: 0.6 }, { opacity: 0 }], { duration: 1800, delay: 0 });
      if (fxDeals(cid)) fxShake(5, 600, 200);
    }
  }
}
function fxShake(amp, dur, dl) {
  var svg = document.getElementById("map");
  if (!svg || !svg.animate || reduceMo()) return;
  var sh = [];
  for (var s = 0; s < 10; s++) sh.push({ transform: "translate(" + rnd(-amp, amp).toFixed(1) + "px," + rnd(-amp, amp).toFixed(1) + "px)" });
  sh.push({ transform: "none" });
  svg.animate(sh, { duration: dur, delay: dl || 0, easing: "linear" });
}
/* the small hidden-trap mark shown when a trap is placed (the tiered picture waits for the trigger) */
function fxTrapMark(fx) {
  var L = polLayer();
  if (!L || reduceMo()) return;
  (fx.at || []).slice(0, 4).forEach(function (n) {
    var c = cells[n];
    if (!c || fogged(n)) return;
    var g = mfx(L, "g", { "pointer-events": "none" });
    setTimeout(function () {
      g.remove();
    }, 1600);
    function an(e, kf, o) {
      o.fill = "both";
      if (e.animate) e.animate(kf, o);
    }
    fxRing(g, c.p[0], c.p[1], 5, 20, an, 0, "#c9c2b0", 2, 800);
    fxWisps(g, c.p[0], c.p[1], 3, an, 0, 6, 14, ["#8a8478", "#b0a998"]);
  });
}
(function () {
  var m0 = mapFx;
  mapFx = function (fx) {
    /* the card's sound (974): same card, size and mode as the picture, also with reduced motion */
    if (fx && G && typeof fxSound === "function") {
      try {
        fxSound(fx);
      } catch (e) {}
    }
    if (!fx || !G || reduceMo()) return m0.apply(this, arguments);
    var f2 = fx;
    /* Encore! plays the picture of the card it copied */
    if (fx.cid === "illusion-encore" && fx.x && fx.x.as) f2 = Object.assign({}, fx, { cid: fx.x.as });
    var cid = f2.cid,
      tr = typeof TRAPT !== "undefined" && TRAPT[cid];
    if (tr && tr.hid && !f2.trig) {
      fxTrapMark(f2);
      return;
    }
    var mode = f2.trig ? "trig" : f2.spawn || f2.tick ? "tick" : "play",
      t = fxTier(cid, f2, mode);
    FXT = { t: t, deals: fxDeals(cid) };
    try {
      m0.call(this, f2);
      if (!FXKIT[cid]) fxLegacyExtras(f2, t);
    } finally {
      FXT = null;
    }
  };
})();
/* older cards have their own pictures: tier adds a ring and aftermath on each picked space */
function fxLegacyExtras(fx, t) {
  var L = polLayer();
  if (!L || t < 2) return;
  (fx.at || []).filter(function (n) {
    return cells[n] && !fogged(n);
  }).slice(0, 6).forEach(function (n, si) {
    var g = mfx(L, "g", { "pointer-events": "none" });
    setTimeout(function () {
      g.remove();
    }, 4200 + si * 150);
    function an(e, kf, o) {
      o.fill = "both";
      o.delay = (o.delay || 0) + si * 150;
      if (e.animate) e.animate(kf, o);
    }
    fxTierExtras(g, cells[n].p[0], cells[n].p[1], an, t, fx.cid, fx, si);
  });
}
/* traps play their picture when they are triggered */
(function () {
  var mt = mfsTrap;
  mfsTrap = function (e) {
    mt.apply(this, arguments);
    try {
      var cid = null;
      Object.keys(TRAPT).forEach(function (id) {
        if (TRAPT[id].t === e.k) cid = id;
      });
      if (cid && cells[e.at]) mapFx({ cid: cid, at: [e.at], k: e.o, trig: 1 });
    } catch (x) {}
  };
})();
/* delayed effects (a strike from the dark): queued in the state so every player sees them once */
function fxQueue(cid, at, tier, ex) {
  if (!G || !G.fx) return;
  var q = (G.fx.tq = G.fx.tq || []);
  var en = { id: G.nid++, cid: cid, at: at, tier: tier };
  if (ex) {
    if (ex.q) en.q = ex.q;
    if (ex.x) en.x = ex.x;
    if (ex.ab) en.ab = ex.ab;
  }
  q.push(en);
  if (q.length > 8) q.shift();
}
var fxTqSeen = -1,
  fxTqG = null;
(function () {
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    try {
      if (G !== fxTqG) {
        fxTqG = G;
        if (fxNewGame()) fxTqSeen = -1;
      }
      var q = G && G.fx && G.fx.tq;
      if (q && q.length) {
        var first = fxTqSeen < 0;
        q.forEach(function (e) {
          if (e.id > fxTqSeen) {
            if (!first && !abTook(e, "tq")) mapFx({ cid: e.cid, at: e.at, k: 0, trig: 1, tier: e.tier, q: e.q, x: e.x });
            fxTqSeen = Math.max(fxTqSeen, e.id);
          }
        });
      } else if (fxTqSeen < 0) fxTqSeen = 0;
    } catch (e) {}
    return d0.apply(this, arguments);
  };
})();
window.RealmFxTier = { mapFx: function (f) { return mapFx(f); }, setT: function (t) { FXT = t ? { t: t } : null; },  tier: fxTier, scale: fxScale, tiers: FXTIERS, queue: fxQueue, lasting: fxIsLasting, deals: fxDeals };
