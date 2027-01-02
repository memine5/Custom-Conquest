/* ===== Codex previews for every card of the Beast, Chord, Eclipse, Nebula and Arcana decks (Request GB) =====
   Each preview replays the card's real map picture (FXKIT, drawn the way mapFx draws it: a ring, then fxCardBurst at the tier the
   card plays at) on the three-space Codex map. The three spaces get the fake cell ids 1, 2 and 3 (A, B, C) while a picture is drawn,
   so pictures that read their spaces (Command, constellations, walls) find them. Cards with a different Day and Night picture
   play Day, then Night. */
(function () {
  var BL = PV_BLUE,
    RD = PV_RED,
    LET = { A: 1, B: 2, C: 3 },
    FOOT = ["🗡️", "3×"],
    HORSE = ["🐴", ""],
    WIZ = ["🧙", ""],
    GUARD = ["🐺", "2×"],
    FOE = ["👹", "3×", RD],
    FOES = ["🛡️", "2×", RD],
    DUN = ["🐉", "", RD];
  function ids(s) {
    return String(s || "")
      .split("")
      .map(function (c) {
        return LET[c];
      })
      .filter(Boolean);
  }
  /* [cells (b = yours, r = enemy; A, B, C), tokens per space, spaces the picture is drawn on, extra fx data, caption] */
  var SPEC = {
    /* ---- Beast ---- */
    "beast-pack-instinct": ["bbr", { B: [GUARD] }, "B", {}, "In your next Recruit phase a defeated dungeon guardian joins you as an allied guardian."],
    "beast-call-of-the-wild": ["bbr", { A: [FOOT] }, "B", {}, "Three allied guardians appear on a land space you control."],
    "beast-prowl": ["bbr", { B: [GUARD], C: [FOE] }, "C", {}, "Hunting guardians attack every enemy group next to your spaces."],
    "beast-trapper-s-cache": ["bbr", { A: [FOOT] }, "B", {}, "Draw an Event card and gain a bonus copy of one of three Event cards."],
    "beast-tame-the-brood": ["bbr", { B: [GUARD] }, "B", {}, "Allied guardians in one space gain a keyword or a die for the rest of the game."],
    "beast-monster-hunter-s-creed": ["bbr", { B: [FOOT] }, "B", {}, "All your units are Heroes this turn."],
    "beast-unleash-the-pack": ["rbr", { A: [DUN], C: [DUN] }, "AC", {}, "Every dungeon's guardians become your allied guardians."],
    "beast-beastbreaker": ["bbr", { C: [DUN] }, "C", {}, "Defeat a dungeon next to your spaces without a fight."],
    "beast-scent-trail": ["bbr", { A: [FOOT] }, "A", {}, "A trail joins a space with your units and a dungeon for 3 turns. Your units get +1 move along it."],
    "beast-hidden-nest": ["bbr", { C: [DUN] }, "C", {}, "A dungeon has double its guardians until it is defeated."],
    "beast-trophy-pelts": ["bbb", { A: [GUARD], B: [GUARD] }, "B", {}, "Gain 2g for each allied guardian you have."],
    "beast-tribal-drums": ["bbb", { B: [GUARD] }, "B", {}, "A space with allied guardians gains one more for each dungeon you have defeated."],
    "beast-command": ["bbr", { A: [GUARD], B: [GUARD], C: [FOE] }, "C", { gd: "AB" }, "A group of your allied guardians gets an order."],
    /* ---- Chord ---- */
    "chord-take-the-stage": ["bbr", { B: [FOOT] }, "B", {}, "Your Song starts tracking the chords you play."],
    "chord-tuning-fork": ["bbr", { B: [FOOT] }, "B", {}, "Draw an Event card. The next Event card you play continues your Song."],
    "chord-war-drums": ["bbr", { A: [FOOT] }, "B", {}, "Conquer 1 empty land space next to your units."],
    "chord-busker-s-purse": ["bbr", { B: [FOOT] }, "B", {}, "Gain 5g for each chord in your Song."],
    "chord-crescendo": ["bbr", { B: [FOOT], C: [FOE] }, "C", {}, "Deal hits to an enemy group equal to the chords in your Song."],
    "chord-scout-s-ballad": ["bbr", { B: [FOOT], C: [FOE] }, "C", {}, "An enemy group is Stunned this turn."],
    "chord-bardic-inspiration": ["bbr", { B: [FOOT] }, "B", {}, "Your units in one space roll 1 dice tier higher this turn."],
    "chord-verse": ["bbr", { B: [FOOT] }, "B", {}, "Draw 1 Event card for each chord in your Song."],
    "chord-march": ["bbr", { B: [FOOT] }, "B", {}, "A group gets +1 move this turn."],
    "chord-harmony": ["bbr", { B: [FOOT] }, "B", {}, "Your units in one space get +1 to attack rolls this turn."],
    "chord-call-to-arms": ["bbr", { B: [FOOT] }, "B", {}, "Your next 3 units this turn cost 50% less."],
    "chord-key-change": ["bbr", { A: [FOOT] }, "B", {}, "Teleport one of your groups to an adjacent space you control."],
    "chord-dissonance": ["bbr", { B: [FOE] }, "B", {}, "Enemy units in one space get -1 to attack rolls this turn (d6 rolls excepted)."],
    "chord-tune": ["bbr", { B: [FOOT] }, "B", {}, "Draw 2 Event cards."],
    /* ---- Eclipse (Day, then Night where the two differ) ---- */
    "eclipse-twilight-pact": ["bbr", { B: [FOOT] }, "B", {}, "Your Eclipse track starts. Winning moves it towards Day, losing towards Night."],
    "eclipse-turning-sky": ["bbr", { B: [FOOT] }, "B", {}, "Swing the Eclipse from one side to the other.", 1],
    "eclipse-watchfire": ["bbr", { B: [FOOT] }, "B", {}, "By day, reveal hidden enemies. By night, gain 25g.", 1],
    "eclipse-harvest-moon": ["bbr", { B: [FOOT] }, "B", {}, "By day, draw from the top 3 cards. By night, take a card from your discard pile.", 1],
    "eclipse-rally-at-dusk": ["bbr", { B: [FOOT] }, "B", {}, "By day, your next unit is cheaper. By night, 10 free Foot Soldiers appear.", 1],
    "eclipse-tithe-of-light": ["bbr", { B: [FOOT] }, "B", {}, "By day, gain 15g. By night, gain gold for the units you lost.", 1],
    "eclipse-tide-of-time": ["bbr", { B: [FOOT] }, "B", {}, "The Eclipse turns one step, and you gain cards or gold."],
    "eclipse-fickle-fate": ["bbr", { B: [FOOT], C: [FOE] }, "B", {}, "By day, re-roll misses for a round. By night, for the rest of the combat.", 1],
    "eclipse-solar-flare": ["bbr", { B: [FOOT], C: [FOE] }, "C", {}, "By day, hits on one enemy group. By night, on its neighbours too.", 1],
    "eclipse-stand-at-first-light": ["bbr", { B: [FOOT], C: [FOE] }, "B", {}, "By day, attackers gain First strike. By night, defenders gain Tough.", 1],
    "eclipse-long-shadow": ["bbr", { A: [FOOT] }, "A", {}, "A group gets +1 move, towards the enemy by day or home by night.", 1],
    /* ---- Nebula (stars) ---- */
    "stars-constellation-lore": ["bbb", { A: [FOOT], B: [FOOT], C: [FOOT] }, "B", { stars: "ABC", cover: "ABC" }, "Three stars on touching spaces form a constellation that shares their effects."],
    "stars-red-supergiant": ["bbr", { B: [FOOT] }, "B", {}, "A Red Supergiant gives your units there Tough."],
    "stars-white-dwarf": ["bbr", { B: [FOOT] }, "B", {}, "A White Dwarf gives your units there +1 to their rolls."],
    "stars-brown-dwarf": ["bbr", { B: [FOOT] }, "B", {}, "A Brown Dwarf gives enemy units there -1 to their rolls (d6 rolls excepted)."],
    "stars-neutron-star": ["bbr", { B: [FOOT] }, "B", {}, "A Neutron Star attacks each enemy group that enters its space or its constellation."],
    "stars-nebula": ["bbr", { B: [FOOT] }, "B", {}, "A Nebula star pays 2g each Income phase."],
    "stars-nb-black-hole": ["bbr", { B: [FOOT] }, "B", {}, "A Black Hole slows the enemy units on its space."],
    "stars-star-chart": ["bbr", { B: [FOOT] }, "B", {}, "Draw an Event card, then place any star on a space you control."],
    "stars-grand-design": ["bbb", { A: [FOOT], C: [FOOT] }, "B", { stars: "AC", cover: "ABC" }, "All your stars link into one giant constellation this turn."],
    "stars-frozen-sky": ["bbr", { B: [FOOT], C: [FOES] }, "C", { stars: "ABC", cover: "ABC" }, "Enemy groups on a constellation are Frozen this turn."],
    "stars-nb-supernova": ["bbr", { A: [FOOT], C: [FOE] }, "C", { stars: "AB", cover: "ABC" }, "A constellation explodes and hits the enemies on its spaces."],
    "stars-echo-star": ["bbr", { A: [FOOT], B: [FOOT] }, "B", { from: "A", kind: "white" }, "A copy of one of your stars appears on another space."],
    "stars-stellar-drift": ["bbr", { A: [FOOT], B: [FOOT] }, "B", { from: "A", kind: "white" }, "Move one of your stars up to 2 spaces."],
    "stars-twin-stars": ["bbr", { A: [FOOT], B: [FOOT] }, "AB", { kind: "white" }, "Two stars of the same kind appear on touching spaces."],
    "stars-stellar-gift": ["bbr", { B: [FOOT] }, "B", { kinds: ["white", "nebula"] }, "Gain a bonus copy of two star Event cards."],
    "stars-starfall-sky": ["bbb", { B: [FOOT] }, "ABC", { kinds: ["white", "nebula", "red"] }, "A random star lands on each of three touching spaces."],
    /* ---- Arcana ---- */
    "arcana-arcane-pact": ["bbr", { B: [WIZ] }, "B", {}, "Your spellbook opens, and drawn Event cards turn into mana."],
    "arcana-silence": ["bbr", { B: [WIZ], C: [FOE] }, "C", {}, "A player cannot play Event cards or use Treasure cards this turn."],
    "arcana-time-stop": ["bbr", { B: [WIZ] }, "B", {}, "You take your Move phase before everyone else."],
    "arcana-wall-of-fire": ["bbr", { A: [FOOT] }, "AB", {}, "A wall of fire attacks the units that enter either space."],
    "arcana-arcane-gate": ["bbr", { A: [FOOT] }, "AC", { q: { s_w1: "A", s_w2: "C" } }, "Your units can move between two spaces as if they touched."],
    "arcana-misty-step": ["bbr", { A: [FOOT] }, "B", {}, "Teleport a group of yours up to 2 spaces away."],
    "arcana-blessing": ["bbr", { B: [FOOT] }, "B", {}, "Your units in a space get +1 to their attack rolls this turn."],
    "arcana-ray-of-sickness": ["bbr", { B: [FOE] }, "B", {}, "Enemy units in a space get -1 to their attack rolls this turn (d6 rolls excepted)."],
    "arcana-magic-missile": ["bbr", { B: [WIZ], C: [FOE] }, "BC", { q: { s_wz: "B", s_lt: "C" } }, "Your Wizards each roll an attack against a neighbouring enemy space."],
    "arcana-siphon-mana": ["bbr", { B: [WIZ] }, "B", {}, "Gain mana for each space you captured this turn."],
    "arcana-soul-harvest": ["bbr", { B: [WIZ] }, "B", {}, "Gain mana for the enemy units you destroyed this turn."],
    "arcana-shield": ["bbr", { B: [FOOT] }, "B", {}, "A Shield blocks damaging effects over a space and its neighbours."],
    "arcana-conjure-army": ["bbr", { B: [HORSE] }, "B", {}, "Your next unit is free and can appear on any space you control."],
    "arcana-alchemy": ["bbr", { B: [WIZ] }, "B", {}, "Gain 5g."],
    "arcana-conjure-treasure": ["bbr", { B: [WIZ] }, "B", {}, "Draw a Treasure card."],
    "arcana-dispel": ["bbr", { B: [FOOT] }, "B", {}, "Remove every ongoing effect from a space."],
    "arcana-disintegrate": ["bbr", { B: [FOE] }, "B", {}, "Deal 1d4 hits of 2 damage to an enemy space."],
    "arcana-meteor-shower": ["bbr", { A: [FOE], B: [FOE], C: [FOE] }, "B", { q: { s_hit: "B" }, spl: "AC" }, "Meteors hit an enemy space and half as many hit the spaces next to it."],
    "arcana-counterspell": ["bbr", { B: [WIZ], C: [FOE] }, "B", {}, "Cancel an Event card or spell as it is played."],
    "arcana-gravity-well": ["bbr", { A: [FOE], B: [FOOT], C: [FOE] }, "B", {}, "Every unit on the spaces next to it is pulled in."],
    "arcana-truesight": ["bbr", { B: [WIZ], C: [FOE] }, "B", {}, "Reveal every hidden enemy and Trap card within 2 spaces."],
    /* ---- Oath ---- */
    "oath-sworn-oath": ["bbr", { B: [FOOT] }, "B", {}, "Your Oaths begin and you gain Faith when you keep them."],
    "oath-lay-on-hands": ["bbr", { B: [FOOT] }, "B", {}, "Heal your units in a space."],
    "oath-smite": ["bbr", { B: [FOE] }, "B", {}, "A beam of light hits an enemy group."],
    "oath-booming-blade": ["bbr", { B: [FOE] }, "B", {}, "A blade of light hits an enemy group and rings out."],
    "oath-blade-ward": ["bbr", { B: [FOOT] }, "B", {}, "Blades of light guard your group."],
    "oath-shield-of-faith": ["bbr", { B: [FOOT] }, "B", {}, "A dome of light keeps all but unit attacks away."],
    "oath-consecrate": ["bbr", { B: [FOOT] }, "B", {}, "The ground is made holy."],
    "oath-blessing-of-might": ["bbr", { B: [FOOT] }, "B", {}, "Your units in a battle roll better."],
    "oath-sanctuary": ["bbr", { B: [FOOT] }, "B", {}, "A white dome protects a space."],
    "oath-martyr-s-stand": ["bbr", { B: [FOOT] }, "B", {}, "One unit holds the line."],
    "oath-revivify": ["bbr", { B: [FOOT] }, "B", {}, "A fallen unit rises again."],
    "oath-divine-intervention": ["bbr", { B: [FOOT], C: [FOE] }, "C", {}, "The sky opens."],
    "oath-pilgrimage": ["bbr", { A: [FOOT] }, "A", {}, "A group gets +2 move."],
    "oath-radiant-aura": ["bbr", { B: [FOOT] }, "B", {}, "The first hit each turn against each covered space is negated."],
    "oath-penance": ["bbr", { B: [FOOT] }, "B", {}, "Broken Oaths turn into Faith."],
    "oath-remove-curse": ["bbr", { B: [FOOT] }, "B", {}, "Negative statuses are burned away."],
    "pact-seal-the-bargain": ["bbr", { B: [FOOT] }, "B", {}, "A lilac wax seal binds you to the Fae Patron."],
    "pact-eldritch-blast": ["bbr", { B: [FOE] }, "B", { h: 3 }, "Bolts of lilac light hit an enemy group. More hits, more bolts."],
    "pact-hex": ["bbr", { B: [FOE] }, "B", {}, "A lilac sigil turns over an enemy group."],
    "pact-honeyed-terms": ["bbr", { B: [FOOT] }, "B", {}, "Sweet terms: gold or cards."],
    "pact-wicked-reflection": ["bbr", { B: [FOOT] }, "B", { h: 3 }, "A hidden mirror throws the hits back at the enemy."],
    "pact-gift-unbidden": ["bbr", { B: [FOOT] }, "B", {}, "A gift with thorns inside."],
    "pact-three-wishes": ["bbr", { B: [FOOT] }, "B", {}, "Three stars rise, one for each wish."],
    "pact-fairy-toll": ["bbr", { B: [FOOT] }, "B", {}, "Coins pay the Patron's toll."],
    "pact-unseelie-muster": ["bbr", { B: [FOOT] }, "B", { u: 15 }, "Briars burst open and Foot Soldiers rise. More called, more soldiers."],
    "pact-bottled-moonlight": ["bbr", { B: [FOOT] }, "B", {}, "Moonlight is corked in a bottle."],
    "pact-fey-surge": ["bbr", { B: [FOOT] }, "B", {}, "A surge of fey power crackles through a group."],
    "pact-second-dance": ["bbr", { B: [FOOT] }, "B", {}, "The dance begins again."],
    "pact-echoing-bolt": ["bbr", { B: [FOE] }, "B", {}, "A bolt and its echoes."],
    "pact-unweave": ["bbr", { B: [FOE] }, "B", {}, "A spell comes undone thread by thread."],
    "pact-fae-gold": ["bbr", { B: [FOOT] }, "B", {}, "Fae gold rains down."],
    "pact-whispering-glass": ["bbr", { B: [FOE] }, "B", {}, "A glass shows an enemy's hand."],
  };
  /* draws one card's picture on the preview map the way mapFx does, then restores everything it borrowed */
  function paint(S, cid, spec, night, dl0) {
    var dk = (cardById(cid) || {}).deck,
      P = DFX[dk] || DFX.fate,
      at = ids(spec[2]),
      x = {},
      k;
    var fq = {};
    for (k in spec[3] || {}) {
      var v = spec[3][k];
      if (k === "q") {
        for (var qk in v) fq[qk] = LET[v[qk]];
        continue;
      }
      x[k] = typeof v === "string" && /^[ABC]+$/.test(v) && k !== "kind" ? (k === "from" ? ids(v)[0] : ids(v)) : v;
    }
    if (night) x.n = 1;
    var fx = { cid: cid, at: at, x: x, q: fq, k: 1, pv: 1 },
      cells0 = cells,
      fog0 = G && G.fogOn,
      T0 = FXT,
      top0 = pfxTop,
      mk0 = [],
      stub = [null];
    ["A", "B", "C"].forEach(function (c) {
      stub.push({ p: PV_C[c] });
    });
    var holder = pvG(S);
    try {
      cells = stub;
      if (G) G.fogOn = false;
      pfxTop = function () {
        return holder;
      };
      FXT = { t: fxTier(cid, fx, "play"), deals: fxDeals(cid) };
      at.slice(0, 6).forEach(function (n, si) {
        var px = stub[n].p[0],
          py = stub[n].p[1] + 4,
          g = el("g", {}, holder),
          dl = (dl0 || 0) + si * 150;
        function anim(e, kf, o) {
          o.fill = "both";
          o.delay = (o.delay || 0) + dl;
          if (e.animate) e.animate(kf, o);
        }
        var ring = el("circle", { cx: px, cy: py, r: 6, fill: "none", stroke: P.c[0], "stroke-width": 3 }, g);
        anim(ring, [{ r: 6, opacity: 0.9 }, { r: 46, opacity: 0 }], { duration: 900, easing: "ease-out" });
        fxCardBurst(g, px, py, anim, cid, fx, si);
      });
    } finally {
      cells = cells0;
      if (G) G.fogOn = fog0;
      pfxTop = top0;
      FXT = T0;
    }
  }
  function label(S, txt, col) {
    var g = pvG(S),
      t = el("text", { x: 8, y: 14, style: "font:800 9px system-ui,sans-serif;fill:" + col + ";stroke:#000;stroke-width:2px;paint-order:stroke" }, g);
    t.textContent = txt;
  }
  Object.keys(SPEC).forEach(function (cid) {
    var sp = SPEC[cid],
      cells0 = {},
      toks = {};
    ["A", "B", "C"].forEach(function (c, i) {
      cells0[c] = sp[0].charAt(i) === "r" ? RD : BL;
    });
    Object.keys(sp[1]).forEach(function (c) {
      toks[c] = sp[1][c];
    });
    PREVS[cid] = {
      cells: cells0,
      cap: "A",
      toks: toks,
      run: function (S) {
        var stamp = (S.svg.__nd = (S.svg.__nd || 0) + 1);
        if (sp[5]) label(S, "Day", "#ffd877");
        paint(S, cid, sp, false, 0);
        if (!sp[5]) return 4200;
        setTimeout(function () {
          if (S.svg.__nd !== stamp || !S.svg.isConnected) return;
          S.tmp.forEach(function (e) {
            e.remove();
          });
          S.tmp = [];
          label(S, "Night", "#b9c4ff");
          paint(S, cid, sp, true, 0);
        }, 4200);
        return 8400;
      },
      cap2: sp[4],
    };
  });
  window.RealmNewDeckPreviews = { spec: SPEC, paint: paint };
})();
