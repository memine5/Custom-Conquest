(function () {
  var KEY = "realm-units3";
  var IC = {
      foot: "🗡️",
      fighter: "🐴",
      wizard: "🧙",
      rogue: "🥷",
      priest: "📿",
      warship: "⛵",
      monster: "👹",
      siege: "💣",
      storm: "🌪️",
      dragon: "🐉",
      castle: "🏰",
      general: "🎖️",
      raider: "🏴‍☠️",
      chimera: "👹",
      abomination: "🧟",
      juggernaut: "💣",
      archmage: "🧙",
      airship: "🎈",
      maelstrom: "🌀",
      hydra: "🐍",
      citadel: "🏯",
      fort: "🧱",
      abherald: "🐙",
      abvessel: "🦑",
      abmanif: "🦠",
      faceless: "👁",
      lich: "💀",
    },
    PICKS = [
      "🗡️",
      "🛡️",
      "🐴",
      "🧙",
      "⛵",
      "👹",
      "💣",
      "🏹",
      "🌪️",
      "🐉",
      "🏰",
      "🐺",
      "🧟",
      "☠️",
      "🎖️",
      "🌀",
      "🐍",
      "🦅",
      "🐻",
      "🦂",
      "🕷️",
      "⚡",
      "🔥",
      "🧱",
    ];
  var BASE = {
    general: "foot",
    raider: "fighter",
    infiltrator: "rogue",
    lich: "priest",
    archmage: "wizard",
    airship: "warship",
    maelstrom: "storm",
    hydra: "dragon",
    citadel: "castle",
  };
  var SD = {
    "Sure footed": "Can fight while being transported.",
    Hero: "Can explore dungeons.",
    Flying: "Can move through enemy spaces.",
    Capturable: "Can be captured by enemies after battles.",
  };
  var U = [
    [
      "foot",
      "Foot Soldier",
      "Cannon Fodder",
      1,
      1,
      "1d6",
      2,
      0,
      ["Sure footed", ["Strength in numbers", "+1d6 for every 5 allied Foot Soldiers in a battle (max 10 dice)"]],
    ],
    [
      "fighter",
      "Fighter",
      "Reactive Force",
      2,
      3,
      "1d10",
      3,
      0,
      [
        "Hero",
        "Sure footed",
        ["Training", "+1 to attack roll."],
        ["Alert", "Can reinforce declared battles immediately and from outside adjacent spaces."],
      ],
    ],
    [
      "wizard",
      "Wizard",
      "Precision Strikes",
      2,
      3,
      "1d10",
      2,
      0,
      [
        "Hero",
        "Sure footed",
        ["First strike", "Rolls damage in the first strike phase."],
        ["Arcane sight", "Can hit 1 level higher in the target priority."],
      ],
    ],
    [
      "rogue",
      "Rogue",
      "Hidden Blade",
      2,
      5,
      "1d10",
      2,
      0,
      [
        "Hero",
        "Sure footed",
        ["Stealth", "The Rogue is hidden while no enemy unit is in or next to its space."],
        ["Cutthroat", "In the first combat round, the Rogue’s hits go to the highest level enemy units first, skipping castles."],
      ],
    ],
    [
      "priest",
      "Priest",
      "Healing Hand",
      3,
      5,
      "1d6",
      2,
      0,
      [
        "Hero",
        "Sure footed",
        ["Mend", "Once each combat round, when another allied unit in the battle would die, roll a d6. On a 6+ it survives with 1 HP. Each extra allied Priest adds +1 to the roll, up to +5."],
        ["Cleanse", "Allied units in the Priest’s space can’t have their move or attack rolls lowered."],
      ],
    ],
    [
      "warship",
      "Warship",
      "Sea Transport",
      3,
      3,
      "1d8",
      3,
      0,
      [
        "D2",
        ["Seaborne", "Can only move over sea spaces."],
        ["Transportation", "Can carry up to 5 units."],
        ["Manned guns", "Can start/join sea adjacent land space battles if transporting 5 Foot Soldiers."],
      ],
    ],
    [
      "monster",
      "Monster",
      "Shock Troops",
      1,
      5,
      "1d12",
      3,
      0,
      [
        ["Rampage", "Gains First strike and +1d12 in the first combat round of an attack."],
        [
          "Run amok",
          "After winning an attack, charge into an adjacent enemy space of your choice and fight there at once (once per turn).",
        ],
      ],
    ],
    [
      "siege",
      "Siege Engine",
      "Castle siege/defence",
      2,
      5,
      "1d8",
      2,
      0,
      [
        ["Powerful attack", "Deals 2 hits per attack."],
        ["Siege warfare", "When attacking nullify Fortress and gain Arcane sight."],
        ["Battlement", "When defending gain Arcane sight and become a level 3 target."],
      ],
    ],
    [
      "storm",
      "Storm Elemental",
      "Area Denial",
      3,
      5,
      "1d8",
      2,
      0,
      [
        "Flying",
        ["Capsize", "Can target Transporters regardless of target priority."],
        ["Storm surge", "Roll a d8 attack when enemy units enter an adjacent space of the same type (sea or land) as the space it is on."],
      ],
    ],
    [
      "dragon",
      "Dragon",
      "AoE",
      2,
      20,
      "5d12",
      3,
      0,
      ["D3", "Flying", ["Draconic breath", "Successful hits can destroy two level 1 targets."]],
    ],
    [
      "castle",
      "Castle",
      "Unit Spawning",
      4,
      20,
      "1d20",
      0,
      0,
      [
        ["One per game", "Can only buy 1 per game."],
        ["Place pieces", "Can place bought units at castles."],
        "Capturable",
        ["Fortress", "Gives all allied units in the same space First strike and Training."],
        "D3",
      ],
    ],
    [
      "general",
      "The General",
      "Elite foot soldier",
      1,
      50,
      "2d20",
      2,
      1,
      [
        "D5",
        "Sure footed",
        ["Strength in numbers", "+1d6 for every 5 allied Foot Soldiers in a battle (max 10 dice)"],
        [
          "The General",
          "Summons 5 Foot Soldiers in its space at the start of every turn. All other allied units in the same space get +1 to their attack rolls for every 5 allied Foot Soldiers there (max +3).",
        ],
      ],
    ],
    [
      "raider",
      "The Raider",
      "Elite fighter",
      2,
      50,
      "2d20",
      4,
      1,
      [
        "D5",
        "Hero",
        "Sure footed",
        ["Training", "+1 to attack roll."],
        ["The Raider", "Reveals all hidden units and traps within 2 spaces and gets +5 to its retreat rolls."],
      ],
    ],
    [
      "infiltrator",
      "The Infiltrator",
      "Elite rogue",
      2,
      50,
      "2d20",
      3,
      1,
      [
        "D5",
        "Hero",
        "Sure footed",
        ["Stealth", "The Infiltrator is hidden while no enemy unit is in its space."],
        ["Cutthroat", "The Infiltrator’s hits go to the highest level enemy units first in every combat round, skipping castles."],
        [
          "The Infiltrator",
          "The spaces it walks, slips or retreats through become a hidden trail until your next Move phase ends. Other allied units get +1 move along it. It can slip out of a battle without a roll, after the first combat round or once allied units reinforce. It moves to an adjacent space with no enemy units.",
        ],
      ],
    ],
    [
      "lich",
      "The Lich",
      "Elite priest",
      3,
      50,
      "1d20",
      2,
      1,
      [
        "D5",
        "Hero",
        "Sure footed",
        ["Mend", "Can try to save 5 allied units in each combat round. Roll a d10: on a 6+ the unit survives with 1 HP. Each extra allied Priest adds +1 to the roll, up to +5."],
        ["Cleanse", "Allied units in the Lich’s space ignore negative statuses and can’t have their move or attack rolls lowered."],
        ["Horrifying", "Enemy units in its battles get -1 to attack rolls (d6 rolls excepted) and cannot be reinforced."],
        ["The Lich", "Whenever one of your units dies, a Foot Soldier appears in the Lich’s space. A Foot Soldier that dies does not bring one back."],
      ],
    ],
    [
      "chimera",
      "The Chimera",
      "Elite beast",
      1,
      50,
      "1d20",
      1,
      1,
      [
        "D1",
        ["The Chimera", "Starts as 1d20, 1 move and 1 HP. When recruited, build it with 20 points: +1 HP costs 1, +1 die costs 3, +1 move costs 2 and each keyword costs 2 (3 for Flying, First strike or Powerful attack). Most it can have: 10 HP, 5 dice and 4 move. After it wins a battle, move up to 5 points to other stats in the next Draw phase."],
      ],
    ],
    [
      "juggernaut",
      "The Juggernaut",
      "Elite siege",
      2,
      50,
      "2d20",
      1,
      1,
      [
        "D5",
        "Powerful attack",
        "Siege warfare",
        "Battlement",
        ["The Juggernaut", "Switch between Ram and Artillery mode once each turn in the Draw phase. Ram: enemy Walls, Shields, Fortifications and castles in the space it attacks are destroyed at the start of combat, and it can only be hit on 7+. Artillery: move 0, and it joins battles up to 2 spaces away without being hit while it is away."],
      ],
    ],
    [
      "archmage",
      "The Archmage",
      "Elite wizard",
      2,
      50,
      "2d20",
      2,
      1,
      [
        "D5",
        "Hero",
        "Sure footed",
        ["First strike", "Rolls damage in the first strike phase."],
        ["Arcane sight", "Can hit 1 level higher in the target priority."],
        [
          "Attune",
          "Choose a school at the start of each Draw phase. It lasts until your next Draw phase: 🔮 Divination, ⚡ Evocation, 🛡️ Abjuration or 🌀 Enchantment.",
        ],
      ],
    ],
    [
      "airship",
      "The Airship",
      "Elite warship",
      3,
      50,
      "2d20",
      3,
      1,
      [
        "D6",
        ["Flying", "Can move through enemy spaces without flying pieces."],
        ["Transportation", "Can carry up to 25 units."],
        ["Manned guns", "Can start/join sea adjacent land space battles if transporting 5 Foot Soldiers."],
        [
          "The Airship",
          "Units on board can be dropped into any adjacent space without using their move, which can start battles. It can move again in the Conquest phase, but only to spaces with no enemy units in or next to them.",
        ],
      ],
    ],
    [
      "maelstrom",
      "The Maelstrom",
      "Elite storm elemental",
      3,
      50,
      "2d20",
      2,
      1,
      [
        "D5",
        ["Flying", "Can move through enemy spaces without flying pieces."],
        ["Capsize", "Can target Transporters regardless of target priority."],
        ["Storm surge", "Roll a d8 attack when enemy units enter an adjacent space of the same type (sea or land) as the space it is on."],
        [
          "The Maelstrom",
          "Storm surge also triggers when enemy units move within its adjacent spaces, not only into them. All enemy units in those spaces are Silenced.",
        ],
      ],
    ],
    [
      "hydra",
      "The Hydra",
      "Elite dragon",
      2,
      50,
      "5d20",
      3,
      1,
      [
        "D7",
        ["Flying", "Can move through enemy spaces without flying pieces."],
        ["Draconic wrath", "Every other combat round each successful attack counts as 2 hits."],
        ["The Hydra", "When flying over spaces with enemy units it makes a 5d12 attack against that space."],
      ],
    ],
    [
      "citadel",
      "The Citadel",
      "Elite castle",
      4,
      50,
      "2d20",
      0,
      1,
      [
        "D7",
        ["Place pieces", "Can place bought units on the space the citadel is currently in."],
        ["Capturable", "Can be captured by enemies after battles (turns into a base castle)."],
        ["Fortress", "Gives all allied units in the same space the First strike keyword and +1 to their attack roll. The Citadel also covers allied units in adjacent spaces."],
        ["The Citadel", "Buying it on a castle replaces that castle. When bought it raises Walls (10 HP) in a ring around the spaces next to it (sea spaces too) and a Shield (15 HP) over its own space, which do not regenerate. Its Fortress also covers allied units in adjacent spaces, and it gives +10g income."],
      ],
    ],
    [
      "abherald",
      "Abyssal Herald",
      "Worshipper cult",
      2,
      0,
      "2d8",
      2,
      0,
      ["D2",,["Amphibious", "Can move and stop on both land and sea spaces."]],
    ],
    [
      "abvessel",
      "Abyssal Vessel",
      "Worshipper cult",
      2,
      0,
      "3d10",
      2,
      0,
      ["D3",,["Amphibious", "Can move and stop on both land and sea spaces."]],
    ],
    [
      "abmanif",
      "Incomplete Manifestation",
      "Worshipper cult",
      2,
      0,
      "4d12",
      2,
      0,
      ["D4",,["Amphibious", "Can move and stop on both land and sea spaces."]],
    ],
    [
      "faceless",
      "The Faceless One",
      "Elite horror",
      3,
      0,
      "5d20",
      2,
      1,
      ["D5",,["Amphibious", "Can move and stop on both land and sea spaces."],["Corrupting Madness", "When this unit destroys a unit, that unit permanently joins you, also during combat."]],
    ],
    [
      "abomination",
      "Abomination",
      "Fused beast",
      2,
      0,
      "1d6",
      1,
      0,
      [["Unstable", "Cannot regain HP in any way."]],
    ],
    [
      "fort",
      "Fortifications",
      "Castle",
      4,
      0,
      "1d20",
      0,
      0,
      [
        ["Fortress", "Gives all allied units in the same space the First strike keyword and +1 to their attack roll."],
        ["Absorb", "While it stands, all hits against allied units in the same space in a battle go to it first."],
        "D5",
      ],
    ],
  ];
  function seed() {
    return U.map(function (r) {
      var hp = 1,
        kw = [];
      r[8].forEach(function (k) {
        var m = typeof k === "string" && /^D(\d+)$/.exec(k);
        if (m) {
          hp = +m[1];
          kw.push({ n: "Durable", d: "Has " + hp + " HP. Heals to full during the Conquest phase." });
        } else if (typeof k === "string") kw.push({ n: k, d: SD[k] || "" });
        else kw.push({ n: k[0], d: k[1] });
      });
      return {
        id: r[0],
        base: BASE[r[0]] || "",
        icon: IC[r[0]] || "⚔️",
        name: r[1],
        role: r[2],
        lvl: r[3],
        cost: r[4],
        dmg: r[5],
        move: r[6],
        elite: !!r[7],
        hp: hp,
        kw: kw,
      };
    });
  }
  var KWDEF = [
    ["Durable", "Any unit with more than 1 HP. It can take that many hits before dying and heals to full during the Conquest phase."],
    ["Hero", "These pieces can explore and conquer dungeons."],
    ["Sure footed", "Can fight while being transported by other units."],
    ["Seaborne", "Can only move and stop over sea spaces."],
    [
      "Transportation",
      "Can carry up to X number of units to follow this unit’s movement. The transported units die if they don’t have Flying when the transporting unit dies.",
    ],
    [
      "Flying",
      "Can move through enemy spaces without starting a fight except when there are enemy flying pieces. Can stop over both land and sea spaces.",
    ],
    ["Strength in numbers", "Add 1d6 to your combat roll for every 5 allied Foot Soldier in a battle (max 10 dice)"],
    ["Training", "Increase this unit’s attack roll by 1."],
    ["Alert", "Can reinforce declared battles immediately and from outside adjacent spaces."],
    ["Stealth", "This unit is hidden while no enemy unit is in or next to its space."],
    ["Cutthroat", "In the first combat round, this unit’s hits go to the highest level enemy units first, skipping castles."],
    ["First strike", "Rolls damage in the first strike phase, resolving damage before other units."],
    ["Arcane sight", "Can hit 1 level higher in the target priority."],
    ["Blink", "Effect: This unit teleports to its move destination."],
    [
      "Manned guns",
      "Can start and join adjacent land space battles if transporting 5 Foot Soldiers (counts as being on the land space for damage/hit point purposes)",
    ],
    ["Rampage", "Gains First strike and +1d12 in the first combat round of an attack."],
    [
      "Run amok",
      "After winning an attacking battle this unit charges into an adjacent space with enemy units (you choose which) and a new battle starts there straight away (once per turn).",
    ],
    ["Powerful attack", "Each successful attack counts as 2 hits."],
    ["Tough", "Can only be hit on 7+."],
    ["Unstable", "Cannot regain HP in any way."],
    ["Siege warfare", "When attacking nullify the Fortress keyword and gain the Arcane sight keyword."],
    ["Battlement", "When defending gain the Arcane sight keyword and become a level 3 target."],
    ["Capsize", "Can target Transporters regardless of target priority."],
    [
      "Storm surge",
      "When enemy units enter an adjacent space of the same type the elemental is currently in, roll a d8 attack against that space (only when enemies move into range)",
    ],
    [
      "Draconic breath",
      "Successful hits can destroy two level 1 targets (e.g. 3 hits destroy 4 level 1 units and 1 level 2 unit)",
    ],
    ["Place pieces", "Can place bought units on this unit."],
    ["Capturable", "Becomes the victor’s unit at the end of a battle."],
    ["Fortress", "Give all allied units in the same space the First strike and Training keywords."],
    ["Amphibious", "Can move and stop on both land and sea spaces."],
    ["Corrupting Madness", "When this unit destroys a unit, that unit permanently joins you, also during combat."],
    ["Shape shift", "Can only be hit on 7+. It can look like any other land unit to other players until it deals or takes damage or starts a battle."],
    ["Horrifying", "Enemy units in its battles get -1 to attack rolls (d6 rolls excepted) and cannot be reinforced."],
    ["Forbidden knowledge", "When a battle with this unit begins, each enemy unit has a 20% chance to become neutral until the battle ends."],
    ["The General", "Summons 5 Foot Soldiers in its space at the start of every turn. All other allied units in the same space get +1 to their attack rolls for every 5 allied Foot Soldiers there (max +3)."],
    ["The Raider", "Reveals all hidden units and traps within 2 spaces and gets +5 to its retreat rolls."],
    ["Attune (Archmage)", "Choose a school at the start of each Draw phase. It lasts until your next Draw phase."],
    ["🌀 Enchantment", "The Archmage gets +1 move, Flying and Storm surge (1d10)."],
    ["🔮 Divination", "Gain +5g income and draw 1 extra Event card each Draw phase."],
    ["⚡ Evocation", "The Archmage rolls 4d20 and has Powerful attack."],
    ["🛡️ Abjuration", "Units in the Archmage’s space can only be hit on 7+, and the first 5 hits against that space each turn are negated."],
    ["The Airship", "Units on board can be dropped into any adjacent space without using their move, which can start battles. It can move again in the Conquest phase, but only to spaces with no enemy units in or next to them."],
    ["The Maelstrom", "Its Storm surge also triggers when enemy units move within its adjacent spaces, not only into them. All enemy units in those spaces are Silenced. Its range stays where it was for the rest of this turn and all of next turn, even after the Maelstrom moves."],
    ["Draconic wrath (Hydra)", "Every other combat round each successful attack counts as 2 hits."],
    ["The Hydra", "When flying over spaces with enemy units it makes a 5d12 attack against that space."],
    ["The Juggernaut", "Switch between Ram and Artillery mode once each turn in the Draw phase. Ram: enemy Walls, Shields, Fortifications and castles in the space it attacks are destroyed at the start of combat, and it can only be hit on 7+. Artillery: move 0, and it joins battles up to 2 spaces away without being hit while it is away."],
    ["The Citadel", "Buying it on a castle replaces that castle. When bought it raises Walls (10 HP) in a ring around the spaces next to it (sea spaces too) and a Shield (15 HP) over its own space, which do not regenerate. Its Fortress also covers allied units in adjacent spaces, and it gives +10g income."],
  ];
  var units,
    editing = null,
    kws = [];
  function $(i) {
    return document.getElementById(i);
  }
  function h(t, a, k) {
    var e = document.createElement(t);
    for (var p in a) {
      if (p === "text") e.textContent = a[p];
      else e.setAttribute(p, a[p]);
    }
    (k || []).forEach(function (c) {
      e.appendChild(c);
    });
    return e;
  }
  function uid() {
    return "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  function num(v, min) {
    var n = parseInt(v, 10);
    return isNaN(n) ? min : Math.max(min, n);
  }
  function clean(x) {
    return {
      id: typeof x.id === "string" && x.id ? x.id : uid(),
      icon: String(x.icon || "")
        .trim()
        .slice(0, 4),
      base: String(x.base || "").slice(0, 24),
      name: String(x.name).trim().slice(0, 40),
      role: String(x.role || "").slice(0, 40),
      lvl: Math.min(4, num(x.lvl, 1)),
      hp: num(x.hp, 1),
      cost: num(x.cost, 0),
      move: num(x.move, 0),
      dmg: String(x.dmg == null ? "0" : x.dmg).slice(0, 24),
      elite: !!x.elite,
      kw: (Array.isArray(x.kw) ? x.kw : [])
        .slice(0, 16)
        .map(function (k) {
          return typeof k === "string"
            ? { n: k.slice(0, 30), d: "" }
            : { n: String((k && k.n) || "").slice(0, 30), d: String((k && k.d) || "").slice(0, 200) };
        })
        .filter(function (k) {
          return k.n;
        }),
    };
  }
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(d) && d.length)
        return d.map(clean).concat(seed().filter(function (n) { return /^(rogue|priest|lich|infiltrator|abherald|abvessel|abmanif|faceless|abomination)$/.test(n.id) && !d.some(function (x) { return x.id === n.id; }); })).map(function (u) {
          if (!u.icon && IC[u.id]) u.icon = IC[u.id];
          if (!u.base && BASE[u.id]) u.base = BASE[u.id];
          u.kw.forEach(function (k) {
            if (k.n === "The Maelstrom" && /within 2 spaces/.test(k.d))
              k.d =
                "-1 to all enemies in adjacent spaces and roll 1d6 against enemy units when they move within adjacent spaces";
          });
          if (u.id === "fort")
            u.kw = u.kw.filter(function (k) {
              return k.n !== "Place pieces";
            });
          if (u.id === "citadel" && u.hp === 6) {
            u.hp = 5;
            u.kw.forEach(function (k) {
              if (k.n === "Durable") k.d = "Has 5 HP. Heals to full during the Conquest phase.";
            });
          }
          return u;
        });
    } catch (e) {}
    return null;
  }
  function eliteIcons() {
    units.forEach(function (u) {
      if (!u.elite || !u.base) return;
      var b = units.filter(function (x) {
        return x.id === u.base;
      })[0];
      if (b && b.icon) u.icon = b.icon;
    });
  }
  function save() {
    eliteIcons();
    try {
      localStorage.setItem(KEY, JSON.stringify(units));
    } catch (e) {}
  }
  units = load() || seed();
  eliteIcons();
  window.RealmRoster = function () {
    return units;
  };
  window.RealmSetRoster = function (a) {
    if (!Array.isArray(a) || !a.length) return;
    units = a.map(clean);
    eliteIcons();
    save();
    try {
      render();
    } catch (e) {}
  };
  window.RealmKW = function () {
    return KWDEF.slice();
  };
  function known() {
    var m = {};
    units.forEach(function (u) {
      u.kw.forEach(function (k) {
        if (!m[k.n]) m[k.n] = k.d;
      });
    });
    return m;
  }
  function chips() {
    var c = $("u-chips");
    c.innerHTML = "";
    kws.forEach(function (k, i) {
      var b = h("button", { type: "button", "aria-label": "Remove " + k.n, text: "\u00d7" });
      b.addEventListener("click", function () {
        kws.splice(i, 1);
        chips();
      });
      c.appendChild(h("span", { class: "chip", title: k.d }, [h("span", { text: k.n }), b]));
    });
    var s = $("u-sug"),
      m = known();
    s.innerHTML = "";
    Object.keys(m)
      .filter(function (n) {
        return !kws.some(function (k) {
          return k.n === n;
        });
      })
      .forEach(function (n) {
        var b = h("button", { type: "button", title: m[n], text: "+ " + n });
        b.addEventListener("click", function () {
          kws.push({ n: n, d: m[n] });
          chips();
        });
        s.appendChild(b);
      });
  }
  function addKw() {
    var n = $("u-kw").value.trim();
    if (
      n &&
      !kws.some(function (k) {
        return k.n.toLowerCase() === n.toLowerCase();
      })
    ) {
      kws.push({ n: n, d: $("u-kd").value.trim() });
      chips();
    }
    $("u-kw").value = "";
    $("u-kd").value = "";
  }
  $("u-addkw").addEventListener("click", addKw);
  [$("u-kw"), $("u-kd")].forEach(function (i) {
    i.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        addKw();
      }
    });
  });
  function fillBase() {
    var sl = $("u-base"),
      cur = sl.value;
    sl.innerHTML = "";
    sl.appendChild(h("option", { value: "", text: "None" }));
    units
      .filter(function (x) {
        return !x.elite;
      })
      .forEach(function (x) {
        sl.appendChild(h("option", { value: x.id, text: x.name }));
      });
    sl.value = cur;
  }
  function reset() {
    editing = null;
    kws = [];
    $("uform").reset();
    $("u-save").textContent = "Add unit";
    $("u-cancel").hidden = true;
    chips();
  }
  $("uform").addEventListener("submit", function (e) {
    e.preventDefault();
    addKw();
    var u = clean({
      id: editing,
      icon: $("u-icon").value,
      name: $("u-name").value,
      role: $("u-role").value,
      lvl: $("u-lvl").value,
      hp: $("u-hp").value,
      cost: $("u-cost").value,
      move: $("u-move").value,
      dmg: $("u-dmg").value.trim() || "0",
      elite: $("u-elite").checked,
      base: $("u-base").value,
      kw: kws,
    });
    if (!u.name) return;
    if (editing)
      units = units.map(function (x) {
        return x.id === editing ? u : x;
      });
    else units.push(u);
    save();
    reset();
    render();
  });
  $("u-cancel").addEventListener("click", reset);
  function stat(l, v) {
    return h("div", {}, [h("b", { text: String(v) }), h("span", { text: l })]);
  }
  function render() {
    var L = $("ulist");
    L.innerHTML = "";
    if (!units.length) {
      L.appendChild(h("p", { class: "hint", text: "No units yet. Fill in the template to add one." }));
      return;
    }
    units.forEach(function (u) {
      var ed = h("button", { type: "button", text: "Edit" }),
        du = h("button", { type: "button", text: "Duplicate" }),
        de = h("button", { type: "button", text: "Delete" });
      ed.addEventListener("click", function () {
        editing = u.id;
        $("u-name").value = u.name;
        $("u-icon").value = u.icon || "";
        $("u-role").value = u.role;
        $("u-lvl").value = u.lvl;
        $("u-hp").value = u.hp;
        $("u-cost").value = u.cost;
        $("u-move").value = u.move;
        $("u-dmg").value = u.dmg;
        $("u-elite").checked = u.elite;
        fillBase();
        $("u-base").value = u.base || "";
        kws = u.kw.map(function (k) {
          return { n: k.n, d: k.d };
        });
        $("u-save").textContent = "Update unit";
        $("u-cancel").hidden = false;
        chips();
        $("u-name").focus();
      });
      du.addEventListener("click", function () {
        var i = units.indexOf(u),
          c = clean(u);
        c.id = uid();
        c.name = u.name + " (copy)";
        units.splice(i + 1, 0, c);
        save();
        render();
      });
      de.addEventListener("click", function () {
        units = units.filter(function (x) {
          return x !== u;
        });
        if (editing === u.id) reset();
        save();
        render();
      });
      L.appendChild(
        h("article", { class: "ucd" }, [
          h("h3", {
            text:
              (function () {
                var ic = u.icon;
                if (u.elite && u.base) {
                  var bu = units.filter(function (x) {
                    return x.id === u.base;
                  })[0];
                  if (bu && bu.icon) ic = bu.icon;
                }
                return ic ? ic + " " : "";
              })() +
              u.name +
              (u.elite ? " \u2605" : ""),
          }),
          h("p", {
            class: "role",
            text:
              (u.role || "\u00a0") +
              (u.base
                ? " \u00b7 counts as " +
                  (
                    units.filter(function (x) {
                      return x.id === u.base;
                    })[0] || { name: u.base }
                  ).name
                : ""),
          }),
          h("div", { class: "ust five" }, [
            stat("Lvl", u.lvl),
            stat("HP", u.hp),
            stat("Cost", u.cost),
            stat("Move", u.move),
            stat("Dmg", u.dmg),
          ]),
          h(
            "div",
            {},
            u.kw.map(function (k) {
              return h("p", { class: "kwl" }, [h("b", { text: k.n }), h("span", { text: k.d ? ": " + k.d : "" })]);
            }),
          ),
          h("div", { class: "uact" }, [ed, du, de]),
        ]),
      );
    });
  }
  function msg(t) {
    $("u-msg").textContent = t;
  }
  $("u-export").addEventListener("click", function () {
    var t = JSON.stringify(units, null, 2);
    $("ujson").value = t;
    try {
      navigator.clipboard.writeText(t).then(
        function () {
          msg("Copied to your clipboard.");
        },
        function () {
          msg("Exported to the box. Copy it from there.");
        },
      );
    } catch (e) {
      msg("Exported to the box. Copy it from there.");
    }
  });
  $("u-import").addEventListener("click", function () {
    try {
      var d = JSON.parse($("ujson").value);
      if (!Array.isArray(d)) throw 0;
      units = d
        .filter(function (x) {
          return x && typeof x.name === "string" && x.name.trim();
        })
        .map(clean);
      save();
      reset();
      render();
      msg("Imported " + units.length + " units.");
    } catch (e) {
      msg("That isn\u2019t a valid list of units.");
    }
  });
  $("u-reset").addEventListener("click", function () {
    units = seed();
    save();
    reset();
    render();
    msg("Reset to the units from your rulebook.");
  });
  PICKS.forEach(function (e) {
    var b = h("button", { type: "button", "aria-label": "Use icon " + e, text: e });
    b.addEventListener("click", function () {
      $("u-icon").value = e;
    });
    $("u-icons").appendChild(b);
  });
  var G2 = $("u-glossary");
  KWDEF.forEach(function (k) {
    G2.appendChild(h("p", { class: "kwl" }, [h("b", { text: k[0] }), h("span", { text: ": " + k[1] })]));
  });
  fillBase();
  chips();
  render();
})();
