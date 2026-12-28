/* ===== Corruption, step 1: what players can read about it =====
   A How to play card, Glossary terms, the Codex tab (Hearts, minions, the god) and first game tips of its own. Numbers come from the
   rule tables, so a changed table changes the texts. */
HOWTO.splice(
  HOWTO.findIndex(function (s) {
    return s[0] === "Playing with others";
  }),
  0,
  [
    "Corruption mode",
    "<p class='hwlead'>One to four players fight together against the Waking God. Pick Corruption when you host or start a game.</p><ul><li>Everyone is allied, sees what the others see and can <b>give gold</b> to a teammate once a turn in the Players card.</li><li><b>Corrupted Hearts</b> spread corruption. The spaces that turn next glow a turn ahead. A region with a corrupted space pays nothing, and nobody can recruit there.</li><li><b>Clean</b> a space by keeping a group on it through two Conquest phases in a row, without enemies there. Breaking a Heart cleans every space within 2 spaces of it.</li><li>Each Heart has a power while it lives and gives the team a gift when it breaks.</li><li>The Hearts lie far from every homeland. Minions appear on a living Heart or on the god, and move when Go starts, right after your plans. Until turn 4 they stay on corrupted land, so use the time to prepare.</li><li>From turn 2 the god casts <b>spells</b> with its mana, the same mana that buys its minions. A black card shows each one.</li><li>The strongest spells are <b>Omens</b>: you see them a turn ahead. Falling Star and Judgement follow one group, so move it away from the others or split it up.</li><li><b>Your cards</b> work against the god’s side. Cards that play differently here say so. A few cards are not in this mode, the Decks tab shows them greyed out.</li><li>Premonition, Counterspell and Unweave stop a surprise spell. If somebody on your team can stop one, its black card waits 6 seconds and shows a <b>Counter</b> button to them.</li><li>The <b>god</b> wakes on turn 10, or a turn after the last Heart breaks. It shows its next attack a turn ahead.</li><li>While it sleeps, it grows a <b>part</b> on turns 3, 6 and 9. Its shape under the middle of the map shows them, and the bar at the top says what they do.</li><li>When the god is losing, it can offer a <b>dark bargain</b>: a gift for one of you, at a price for the whole team. The players are asked one by one, and the first yes ends it. If everyone refuses, the god gets a smaller reward.</li><li>Every bargain is a debt. When the god <b>calls the debt</b>, each player gets one random Bane for each bargain they ever took.</li><li>Your team wins when the god dies. It loses when more than half of the capitals have fallen.</li><li>A player whose capital falls picks a <b>champion</b> and fights for the god from the next turn on.</li><li>You score <b>points</b> for minions, cleaned spaces, hits on Hearts and the god, and gold you give. The Players card shows them.</li><li>With 2 players or more, one of you can <b>play the god</b>. Press Volunteer as the god in the lobby. The start draws one volunteer, and the map is made again for the rest of the team.</li><li>The god’s player casts spells, places minions, moves next turn’s corruption and picks the god’s attacks. If they leave, the game plays the god.</li><li>Leave some units at home. An empty capital falls to a single minion.</li></ul><p>The Corruption tab lists what the god’s player can do, points, champions, parts, bargains, Hearts, minions, spells and attacks.</p>",
    "🕸️",
  ],
);
GTERMS.push(
  ["Corruption", "A game mode for one to four players who fight together against the Waking God. The team wins when the god dies and loses when more than half of the capitals have fallen."],
  [
    "Corrupted space",
    "Black land or sea with violet cracks in Corruption mode. A region with a corrupted space pays nothing and nobody can recruit on it, but its owner keeps it. A group that is on it without enemies in two Conquest phases in a row cleans it. Capitals are never corrupted while they stand.",
  ],
  [
    "Corrupted Heart",
    "Corrupts 1 space next to the corruption every turn, has a power while it lives and gives the team a gift when it breaks. It cannot attack, move or heal. A battle against a Heart alone lasts 3 combat rounds a turn.",
  ],
  ["Mana (Corruption)", "What the god’s side pays spells and minions with. At the start of each turn it gets 1 mana for each corrupted space, up to 12, 1 more for each broken Heart, and up to 20 once the god walks. Unspent mana is lost."],
  [
    "The god’s spells",
    "In Corruption mode the god casts spells with its mana, and buys minions with what is left. When the game plays the god, it casts from turn 2 on: 1 spell each turn, up to 2 from turn 5 and up to 3 once it walks. A player as the god casts as many as the mana allows. Everyone sees the card of each spell and whom it hits.",
  ],
  [
    "Omen",
    "A spell or a Nightmare Wyrm that is shown a turn before it comes. Falling Star and Judgement follow one group, and the biggest part if it splits up. They fade when every unit they marked is gone.",
  ],
  [
    "Surprise spell",
    "Any spell of the god that is not an Omen. Premonition, Counterspell and Unweave can stop it before it happens. The god loses its mana.",
  ],
  [
    "Corrupted Guardian",
    "A guardian of a dungeon that became corrupted. It leaves the dungeon and hunts for the god’s side, 2 spaces each turn. When the team cleans the dungeon, new guardians stand in it again.",
  ],
  [
    "Champion (Corruption)",
    "An elite unit that a player whose capital has fallen plays for the god’s side. It walks on sea, corrupts the space it stands on and never enters a dungeon. When it is destroyed it returns two turns later at a living Heart or at the god.",
  ],
  [
    "The god’s player",
    "A player who volunteered in the lobby and plays the Waking God in Corruption mode, without a kingdom, cards or gold. They see the whole map, but no hidden units, smoke, Traps, plans or cards of the team. Minions, glowing spaces and attacks stay secret until the phase ends. If they leave, the game plays the god until they are back.",
  ],
  ["Part (Corruption)", "Something the sleeping Waking God grows on turns 3, 6 and 9: 1 of 3 each time. Everyone sees it when Draw ends, and the god keeps it for the whole game."],
  ["Dark bargain", "A contract the Waking God offers when it is losing: a gift for one player, at a price for the team. The players are asked one by one until somebody accepts. If everyone refuses, the god gets a smaller reward."],
  ["Debt (Corruption)", "What a player owes for dark bargains. Each time the god casts Call the Debt, they get one random Bane for each bargain they ever took. A black seal beside the name in the Players card counts them."],
  ["Points (Corruption)", "What each player did for the team in Corruption mode. The Players card shows them during the game and the end screen gives the best score a crown. Corrupted players keep their points, and champions score nothing."],
  ["Rising dead", "Units of your team that the god’s side destroys on a corrupted space rise there as Shades two turns later at the start of the turn. Cleaning the space stops them. The space shows how many are waiting."],
  [
    "The Waking God",
    "The boss of Corruption mode. It wakes on turn 10, or a turn after the last Heart breaks, and walks 1 space a turn to the nearest capital that stands. It loses at most a third of its HP each turn. Its next attack is shown on the map a turn ahead.",
  ],
);
Object.assign(TIPS, {
  "Cr-Setup": "Spend your starting gold on units at your capital. The Corrupted Hearts lie far from your homeland: click one to see its power.",
  "Cr-Draw": "Glowing spaces turn into corruption next turn. The bar at the top of the map shows the Hearts and what the god will do. Click it for more.",
  "Cr-Move-prep": "Plan an attack on a Heart, or keep a group on a corrupted space to clean it. Leave some units at home.",
  "Cr-Move-go": "Your plans ran, then the minions moved. You can still move units that are left.",
  "Cr-Omen": "An Omen: this spell lands next turn. The violet outline shows where. If it follows a group, lead that group away from the others or split it up.",
  "Cr-Conquest": "A group that is on a corrupted space in two Conquest phases in a row cleans it.",
  "Cr-Barg": "A dark bargain helps one player and costs the whole team. Talk about it first. Every bargain comes back as a Bane when the god calls the debt.",
  "Cg-Setup": "Give each Heart one of the nine kinds. The team sees them when Setup ends.",
  "Cg-Draw": "Click a glowing space, then the space where corruption should spread instead.",
  "Cg-Move-prep": "Open the Spellbook to cast a spell on your minions. Arrows show where they will walk.",
  "Cg-Combat-prep": "Spells for battles are cast now, before the first dice.",
  "Cg-Recruit": "Pick a minion, then a Heart or the god. Suggest helps when you are not sure.",
  "Cr-Recruit": "Buy units at your castle. In the Players card you can give gold to a teammate once a turn.",
});
function crTab(B) {
  var w = mk("div", null, "rgtab");
  function head(t, d) {
    w.appendChild(mk("h3", t));
    if (d) w.appendChild(mk("p", d, "hint"));
  }
  function card(t, short, txt) {
    var c = mk("div", null, "rgcard"),
      h = mk("h4", t);
    h.style.borderLeftColor = CRCOL;
    c.appendChild(h);
    if (short) c.appendChild(mk("div", short, "rgshort"));
    txt.forEach(function (x) {
      c.appendChild(mk("p", x));
    });
    w.appendChild(c);
  }
  head("👁️ Playing the god", "With 2 players or more, anyone can press Volunteer as the god in the lobby. The start draws one volunteer. They have no kingdom, and the map is made for the rest of the team.");
  card("Setup and Draw", "", [
    "In Setup they give each Heart one of the nine kinds, all different. The team sees them when Setup ends.",
    "In Draw they can move each glowing space, where corruption spreads next, to another space next to corruption. The team sees it when Draw ends.",
  ]);
  card("Parts", "", [
    "On turns 3, 6 and 9 they pick 1 of 3 parts in Draw. Draw waits for the pick, and the team sees it when Draw ends.",
  ]);
  card("Spells", "", [
    "The Spellbook shows every spell with its cost and phase. Pick one, then a target on the map. It happens at once and everyone sees it.",
    "Only mana limits the spells, and a spell can be cast more than once a turn. There is only one Omen at a time.",
  ]);
  card("Recruit", "", [
    "Minions are bought in the Recruit section with mana. Minions and free Shades go on a living Heart or on the god, unless units of the team stand there. They appear when Recruit ends. Free Shades that were not placed are placed by the game.",
    "A Nightmare Wyrm is announced a turn ahead at a Heart. Once the god walks, its next attack is picked from four cards in the god’s panel.",
  ]);
  card("Help on the screen", "", [
    "Suggest gives one tip at a time. Warnings on Hearts and the god show that visible units of the team can attack them this turn.",
    "The god’s player and the champions see each other’s plans and marks, and can write to each other.",
    "Give up the god lets the game play it for the rest of the game.",
  ]);
  head("★ Points", "Everyone scores for what they do. The end screen gives the best score a crown.");
  card(
    "What gives points",
    "",
    CRPTK.map(function (q) {
      return q[3] + ".";
    }).concat("Hits of cards, spells and Traps count for the player who played them. Spaces that a breaking Heart cleans give nothing."),
  );
  head(
    "🖤 Champions",
    "A player whose capital falls picks one of these elites and plays it for the god’s side. It rises at the lost capital at the start of the next turn. Each one can only be played by one player.",
  );
  card("How they play", "", [
    "A champion is planned and moved like any unit. It walks on sea and never enters a dungeon.",
    "In Conquest it corrupts the space it stands on, unless one of your team’s units is there too.",
    "After each combat round its player picks Fight on or Retreat for the champion alone.",
    "A destroyed champion returns two turns later. Its player picks a living Heart or the god as the place, and may pick another champion.",
    "Its player sees the whole map, but no hidden units, smoke, Traps, plans or cards of the team.",
    "If its player is gone, the game plays it.",
    "When the fall of a capital ends the game, no champion rises.",
  ]);
  Object.keys(CRCHS).forEach(function (id) {
    var d = def(id);
    if (d) card(d.icon + " " + d.name, crChStat(id), [CRCHS[id]]);
  });
  head("🖤 Corrupted Hearts", "One Heart for each player, and at least two. All are of different kinds and lie far from every homeland. HP by team size, from 1 to 4 players: " + CRHHP.slice(1).join(", ") + ".");
  Object.keys(CRKIND).forEach(function (k) {
    var d = CRKIND[k];
    card(d.ic + " " + d.n, "", ["While it lives: " + d.on, "When it breaks: " + d.off]);
  });
  head(
    "🔮 Spells",
    "The god’s side pays them with mana: 1 for each corrupted space, up to 12 at first. When the game plays the god, it casts 1 spell a turn from turn 2, up to 2 from turn 5 and up to 3 once the god walks. A player as the god has no such limit.",
  );
  Object.keys(CRSPELL)
    .sort(function (a, b) {
      return (CRSPELL[a].omen ? 1 : 0) - (CRSPELL[b].omen ? 1 : 0) || CRSPELL[a].c - CRSPELL[b].c;
    })
    .forEach(function (id) {
      var d = CRSPELL[id],
        when = d.omen
          ? ["Omen, shown a turn ahead. It lands " + (d.land === "fight" ? "in the Plan step of Combat" : d.land === "draw" ? "at the start of Draw" : "in Conquest") + "." + (id === "judge" ? " Only while the god walks." : " Only after the first Heart breaks.")]
          : [];
      card(
        d.ic + " " + d.n,
        d.c +
          " mana · " +
          d.m
            .map(function (m) {
              return CRSTEPN[m];
            })
            .join(" or "),
        [d.d].concat(when),
      );
    });
  head(
    "📜 Dark bargains",
    "Offered with the spell Dark Bargain, only while a living Heart or the god is below half HP, or the god has lost a quarter of its corruption. Three come up at random and the god offers one of them.",
  );
  card("How a contract works", "", [
    "Everyone sees the contract, and the players are asked one by one. The first yes ends it: that player gets the gift, and the god the full price.",
    "If everyone refuses, the god gets the smaller reward once. Kingdoms of the game always refuse.",
    "The phase waits for the answer while everyone plays on. Contracts can’t be countered.",
  ]);
  Object.keys(CRBARG).forEach(function (id) {
    var d = CRBARG[id];
    card(d.ic + " " + d.n, "", ["Gift: " + d.g, "Price: " + d.p, "If everyone refuses: " + d.l]);
  });
  card("Banes of Call the Debt", "One random Bane for each bargain ever taken", crBanes().map(function (id) {
    var b = PABOONS.filter(function (x) {
      return x[0] === id;
    })[0];
    return b[1] + ": " + b[3];
  }));
  head("🕸️ Minions", "The god’s side buys them with the mana its spells leave. They appear on a living Heart or on the god, unless units of the team stand there. They move when Go starts. Until turn 4 they stay on corrupted land. A group with one order goes at the speed of its slowest unit.");
  ["cr-shade", "cr-lurker", "cr-watcher", "cr-hulk", "cr-wyrm"].forEach(function (id) {
    var d = CRDEFS[id];
    card(
      d.icon + " " + d.name,
      (CRMANA[id] ? CRMANA[id] + " mana" : "1 free for every " + CRSH + " corrupted spaces, or every " + CRSH * 2 + " with one kingdom") + " · Level " + d.lvl + " · " + d.hp + " HP · " + d.dmg + " · Move " + d.move,
      (id === "cr-wyrm" ? ["Shown a turn ahead. The first one appears on turn " + CRWYRM + " or later."] : []).concat(
        d.kw.map(function (k) {
          return k.n + ": " + k.d;
        }),
      ),
    );
  });
  card("💀 Corrupted Guardian", "Own dice · Move 2", ["When a dungeon becomes corrupted, its guardians leave it and hunt your team.", "Neutral units: The god’s side also fights guardians, bosses and other neutral units it meets."]);
  var g = CRDEFS["cr-god"];
  head("👁️ The Waking God");
  card(
    g.icon + " " + g.name,
    "Level " + g.lvl + " · " + g.dmg + " · Move " + g.move,
    ["HP by team size, from 1 to 4 players: " + CRGHP.slice(1).join(", ") + ", and 10 more for each living Heart."].concat(
      g.kw.map(function (k) {
        return k.n + ": " + k.d;
      }),
    ),
  );
  head("Parts", "It picks 1 of 3 on turns 3, 6 and 9 while it sleeps.");
  Object.keys(CRPART).forEach(function (id) {
    card(CRPART[id].ic + " " + CRPART[id].n, "Turn " + CRPART[id].r, [CRPART[id].d]);
  });
  head("Special attacks", "One each turn after it wakes, marked on the map a turn ahead.");
  Object.keys(CRATK).forEach(function (k) {
    card(CRATK[k].ic + " " + CRATK[k].n, "", [CRATK[k].d]);
  });
  head("🃏 Your cards against the god", "Enemies and other players on your cards mean the god’s side. Cards that play differently here say so while you play this mode.");
  card("How cards work here", "", [
    "Corrupted land counts as enemy land, and the god’s spells count as its Event cards.",
    "Gold that the god would owe you comes from the bank.",
    "Minions have a price for cards that ask for one. A Shade costs 1g, a Lurker or a Watcher 5g and a Dread Hulk 10g.",
    "The god, Hearts and Nightmare Wyrms can’t be Frozen, Stunned, moved, transformed, taken over or made to vanish. Damage works on them. One card takes at most half of a Heart’s full HP.",
    "The god can’t see tricks. It attacks illusions and does not notice hidden units, units in smoke and Traps.",
    "Capturing a space does not clean it. Cards that capture only work on clean spaces.",
    "Nothing you play hurts a teammate, and no card takes gold from one.",
    "Premonition, Counterspell and Unweave stop surprise spells of the god, but not Omens.",
    "A Shield, Shield of Faith or Banish keeps a group safe from Omens. Sanctuary and Unyielding don’t.",
  ]);
  var ls = {};
  Object.keys(CROUT)
    .concat(Object.keys(CRPAIR))
    .forEach(function (id) {
      var c = cardById(id),
        d = c && deckById(c.deck),
        y = crWhyOut(id, true);
      if (c) (ls[y] = ls[y] || []).push(c.name + (d ? " (" + d.name + ")" : ""));
    });
  card(
    "Cards that are not in Corruption",
    "",
    Object.keys(ls).map(function (y) {
      return ls[y].join(", ") + ". " + (y === CRALONE ? "Only left out when you play alone." : y);
    }).concat("The Treasure option Squall and the Boons Fickle Gift and Changeling are left out too."),
  );
  B.appendChild(w);
}
(function () {
  var k0 = tipKey;
  tipKey = function () {
    var k = k0.apply(this, arguments);
    /* the god's player has tips of their own */
    if (k && crGpMe()) return TIPS["Cg-" + k] ? "Cg-" + k : "";
    if (k && crOn() && G.cr.barg && !(SETST.tipd && SETST.tipd["Cr-Barg"])) return "Cr-Barg";
    /* the first Omen explains itself in whatever phase it shows up */
    if (k && crOn() && G.cr.sp && !(SETST.tipd && SETST.tipd["Cr-Omen"])) return "Cr-Omen";
    return k && crOn() && TIPS["Cr-" + k] ? "Cr-" + k : k;
  };
})();
