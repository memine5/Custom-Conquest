/* ===== Changelog tab in the Codex =====
   A "version" is everything since the last merge. The newest entry is the version in progress: new changes are
   added to it as they are made, and when Mitch merges, `cur` moves on to the next number (see CLAUDE.md).
   Each version: { v, cur (still open), title, areas: [[area key, [sentences...]], ...] } */
var CLAREAS = {
  battle: "⚔️ Battles",
  cards: "🃏 Cards",
  map: "🗺️ Map & looks",
  online: "🌐 Online",
  rules: "⚙️ Rules",
  fixes: "🐞 Fixes",
  misc: "✨ Other",
};
var CHANGELOG = [
  {
    v: 3,
    cur: true,
    title: "Everything since the last merge",
    areas: [
      [
        "battle",
        [
          "A dungeon pays its reward the moment its last guardian falls (the dungeon refills and the heroes step out at once). The camera stays on the dungeon while the reward text shows, then zooms out a second later.",
          "Battles are declared in every phase: units that appear on an enemy space (summoned or placed in any phase) show the crossed swords straight away. The fighting still starts in the Strike step.",
          "A reinforcement that has to wait a combat round stops on a space next to the battle and glides in when its round comes. Alert units still fight at once.",
          "The camera zooms in whenever a unit takes damage, not only in combat (Event cards, Storm surge and so on), and zooms out when the damage animation is done.",
          "Combat dice never overlap each other or run off the edge of the screen: large rolls use two columns and groups slide apart.",
          "In combat, a group shows the health of one unit with a heart (a broken heart with current and normal HP for units hit by Touch of Death) and, for several units, a 👥 count. Units with 1 HP show only the count. Dungeon guardians work the same way.",
        ],
      ],
      [
        "rules",
        [
          "Base income is 15g and a homeland is worth +5.",
          "Durable is any unit with more than 1 HP.",
        ],
      ],
      [
        "misc",
        [
          "The Players panel now lives in the Game tab, above Save & share, with chats in a Messages dropdown. Your player name is remembered on this device.",
          "Storm surge’s short description says it only hits spaces of the same type as the one it stands on.",
        ],
      ],
      [
        "fixes",
        [
          "When a move can reach a space by a normal route or through a wormhole in the same number of steps, it goes through the wormhole.",
          "Everyone starts with the same number of cards: a deck\u2019s permanent buff card now counts as one of the starting cards instead of being dealt on top of them.",
          "A dungeon is still cleared (and refills) when every hero and every guardian die on the same turn. The kingdom that killed the last guardian gets the reward.",
          "Touch of Death always leaves max HP at exactly 1, even on units with an HP bonus from Treasure.",
          "Both sides get the Fight on / Retreat / Reinforce choice after a round, including a side that can only call in reinforcements.",
          "You can board an Airship over a land space: move land units onto it and pick Board.",
          "Moves now play space by space: units glide to a space, stop briefly, then glide to the next. Storm surge, traps and \u201cmust stop\u201d effects are checked on every space of the route, and their hits play when the units arrive there.",
          "Shooting Star, Meteor Shower and Starlance damage now lands when the strike does.",
          "Arcane sight units can hit any eligible target (the lowest level or one above) when nobody picks.",
          "The King of the hill flag starts on the space closest to the middle of the map that every capital can reach.",
        ],
      ],
      [
        "map",
        [
          "Clickable glossary words are now underlined as well as bold.",
          "The phase popup shows the step you are in: Plan or Go for Move, Plan or Strike for Combat.",
          "In the Move Plan step, clicking a stack picks the units that have no plan yet, so you can plan the rest of a split stack separately (click a planned copy to cancel its plan). The path preview shows how many units the move carries.",
        ],
      ],
      [
        "cards",
        [
          "Cards that roll dice show the roll on their card popup, like the combat rolls.",
          "Event cards in your hand that give gold (Cannibalise, Taxes, Stardust, Restoring Decay, Toll Gates, Shared Wealth, Plunder, Trade Embargo) show what they are worth right now. Cards you can’t play (under Eclipse, or countered by Retrograde) turn grey and sink down.",
          "Trade Embargo is a Draw phase card.",
          "Preemptive strike and Flanking maneuvers work like Onslaught: pick a group, play them in any phase, and they last the whole turn.",
          "Treasure Broker: pay another player 10g and take one of their Treasure cards.",
          "Celestial Alignment also draws 1 Event card.",
          "Stargazing: look at 3 random Event cards from any deck, pick 1 and gain a bonus copy in your hand (even when it is full). The bonus copy is destroyed when played or discarded.",
          "No deck: your Event hand space becomes Treasure hand space (Treasure hand + Event hand), and you start with Treasure cards instead of Event cards.",
          "All card descriptions use one layout and the same words: a cost sentence, a choice, the effect, then how long it lasts, each ending in a full stop. Same terms everywhere (cards, game messages, panels and help): space, Event card, Treasure card, Trap card, card for either kind, 5g, Pick, Destroy, Sacrifice, this turn, for the rest of the game, +1 move and HP.",
          "A group is all your units in one space; a stack is all your units of one type in one space (for example 5x Dragons). Both are in the Glossary. Unit and keyword names are capitalised.",
          "The rest of the game text follows the same wording: keyword and unit ability descriptions are full sentences (allied, level 3, once per turn, HP), Treasure card descriptions, game messages, hover tips, help text and the lobby settings use the same terms, and the old once-per-round discard hint is gone.",
          "Attach cards are now Equip cards (the badge, card text and Forge deck wording all say Equip and equipment). The wording guide is in docs/WORDING.md.",
        ],
      ],
      [
        "rules",
        [
          "The lobby\u2019s rules and setup dropdowns are now one Customise rules button that opens a Codex-style panel with tabs: Modifiers, Win conditions, Starting army, Treasury, Cards and Catch-up. Every setting is a row with a short explanation, and a dot marks tabs where something differs from the default.",
          "New optional Catch-up tab (all off by default). A kingdom counts as behind when its standing (spaces, income and a little gold) is at least 10% under the players\u2019 average, and as the leader when it is 10% over; every bonus is 1 at a 10% gap and reaches its full value at a 30% gap. Underdog income: extra gold in the Income phase. Underdog draws: extra event cards in the Draw phase. Home defence: a kingdom that is behind gains 1g for each of its units killed on its own homeland, up to a cap per turn. Bounty on the leader: win one of the leader\u2019s spaces in combat and collect a bounty that grows with their lead. The Players panel tags kingdoms as Behind or Leader.",
        ],
      ],
    ],
  },
  {
    v: 2,
    cur: false,
    title: "Everything since the last merge",
    areas: [
      [
        "battle",
        [
          "Declared battles now get a clashing-swords icon above the space and a soft pulsing outline: the swords fly in, clash once and stay crossed until the battle's first round is rolled. Click the icon during Combat to open the battle popup.",
          "The Battles tab is gone. Fight on / Retreat / Reinforce live in the small round-over popup at the top of the map; during Plan, click a battle's swords icon to open the same popup (it also has the dice choice and, in sandbox free-play, Roll round and Auto-resolve).",
          "Units that die in a round still lunge and show their damage before fading (“bash and die on impact”).",
          "Storm Surge is much faster: all surging units roll in one burst, and big out-of-battle attacks show the first few hits and land the rest together (a 20-castle surge went from about 35 s to 8 s).",
          "Units in a declared battle can't walk away; they retreat after a round instead.",
          "Combat's first step is now called Plan (then Strike).",
          "When a battle starts, tokens wait for the camera to finish zooming in, then glide into their combat lines.",
          "Nature cards now fall apart into pink petals that sway down when discarded.",
          "Illusory copies pop about a second after combat starts, all at once in a big cloud of smoke, before any dice are rolled.",
          "Each die in the roll boxes has its own shape and outline colour (d4 pink triangle, d6 green square, d8 blue diamond, d10 red diamond, d12 black pentagon, d20 white hexagon), with a count label such as 2 with a d10 icon.",
          "Storm Surge plays as one pulse of water that rolls out from the surging units and sweeps over the target space; all the damage lands as it hits.",
        ],
      ],
      [
        "cards",
        [
          "Unit badges (copy, attachments, disguised, hidden, aboard, temporary, elite, can't move) now show everywhere units are listed: the space popup and side panel, map hover tips, the battle summary and retreat popups, and the pick-a-target bar.",
          "Cards that work differently get a badge instead of wording in their description: Secret (hidden from other players until it takes effect: Counterspells, Unyielding, traps, Stunt Double…), Reaction, Trap, Attach, Bonus, Destroyed and Lasting. They show on hand cards, the card box, the library and the Codex, and each has a Glossary entry (right-click a badge to open it).",
          "Choosing a unit for a card is now a clear list (icon, name, HP and badges) grouped by space.",
          "Long card descriptions are reworded shorter on the cards themselves (about 100 characters, normal font size); the full rules text stays in the Codex, the library and the hover tooltip.",
          "Dowsing is now permanent: whenever you draw an event card you look at the top 3 of your deck, pick 1 and the rest are shuffled back.",
          "Cards with a lasting effect (Stargazing, Celestial Alignment, Tempering, Delver\u2019s Anvil, Dowsing) are removed from the game once played, so they never clog your deck.",
          "Blunted Blades, Corrode and Prospector\u2019s Claim reveal every dungeon to you. Watchtowers and Starlight also reveal dungeon guardians in range.",
          "Shooting Star is 1d4 hits of 2 damage each (the big-star animation plays on a 4).",
          "Encore turns into a copy of the last card you played (any deck) in your hand, with a puff of smoke and a mirror sheen.",
          "Banish can vanish any visible group, enemy groups and groups in a battle included.",
          "Stone Roads is no longer destroyed on use: roads are thin, straight, see-through black lines (white edge, kingdom-coloured streak) drawn behind tokens and effects, with no doubled-up overlap where roads meet, and over the sea they become bridges every unit can cross (only you get +1 move). When played, hammers pound the road into place from the capital out to each target.",
          "Pick a Card shows you the target\u2019s whole hand. A stolen card goes to your bonus slot (destroyed after use) and the victim keeps a copy in their discard pile.",
          "Bribe and Hostile Takeover can target several units across several spaces and show the combined cost.",
          "Land Swap and the other kingdom-targeting cards pick the kingdom from the space you click on the map. With Land Swap you can start by clicking their space.",
        ],
      ],
      [
        "rules",
        [
          "New card options in the lobby (Starting treasury & cards): event hand size (default 5), Treasure hand size (default 3), event and Treasure cards drawn per turn (default 1 each) and how many event cards you start with (default 2). A switch (on by default) puts your deck\u2019s permanent buff card in your opening hand as one of those starting cards, so everyone starts with the same number.",
          "There is no limit on discarding any more: discard as many cards as you like.",
          "Celestial Alignment permanently raises your event hand size by 1.",
          "Dungeon artifacts: you can't gain one while you have an elite, and never hold more than one.",
          "Seven-League Boots only work on units with a base move below 3.",
          "Strength in Numbers gives at most 10 extra dice per kingdom in a battle.",
          "Castles and Fortifications have 3 hp.",
          "A game timer (hours and minutes of play time) sits next to the turn number and is shown on the end-of-game screen with the final turn.",
          "Ships can board fewer or more than 5 units at a time: the seats of all your ships in a space add up.",
          "Right-click a stack to move just one unit, Shift+click for half, Shift+right-click for all but one. Dragging uses the same pick.",
        ],
      ],
      [
        "map",
        [
          "A capital's town spreads over one more homeland space every turn, until the whole homeland is covered; the capital can't level up while it still has room to spread.",
          "The drawings on each region (trees, dunes, rock, reeds, mushrooms\u2026) follow the region\u2019s colour.",
          "Captured spaces have a thicker faction-coloured edge with a bright inner line, so owned land stands out.",
          "Sea spaces are smoother: the dark inner edge is gone, so they no longer look stitched together.",
          "The Move phase has a Plan step (only when someone holds a Move card) before Go: play cards, then sketch moves. In Plan, dragging units draws a dashed path and a transparent copy on the landing space instead of moving; plans stay visible for the whole Move phase as reminders, only you (and allies, unless you hide them with the toggle) see them.",
          "Moves follow the spaces you drag over: the ones you pause on become numbered stops on the path, and they stay put while you change the end space. If the end space can’t be reached through your stops, the queue is rebuilt keeping as many stops as still work.",
          "Units aboard ships are drawn in a small box beside their ship. If you move only some of your ships, the move waits while a panel lets you tick which passengers sail along; press Move here to go (or Cancel).",
          "Keyword icons: every keyword has its own icon. Tokens show small icons for keywords a unit was given (Treasure cards) and for active unit effects.",
          "An artifact shows as a ✨ next to your gold.",
        ],
      ],
      [
        "online",
        [
          "Players can rejoin a game in progress with the same join code (same browser first, then by name, otherwise a “Choose your kingdom” list).",
          "“Host this game online” reopens a saved game or loaded text as a room with its old code; saves carry the room code.",
          "A popup tells everyone when a player has disconnected and counts down 90 seconds; the dropped player gets a “Reconnecting” popup.",
          "When everyone else is ready and you aren't, a “Waiting for you” banner pops up with a chime.",
        ],
      ],
      [
        "misc",
        [
          "In the units list you can type how many to select (click the first number in 3/10, type, press Enter).",
          "An \u2728 \u201cArtifact found!\u201d popup with a fanfare appears for the player whose heroes get an artifact.",
          "The win screen stays until you leave: it ranks the players (the winner first, then by the condition that ended the game) and has Return to menu and View the map buttons.",
          "The Citadel icon is hidden on your capital, like castles.",
          "Smoke and Mirrors' smoke only covers the map.",
          "Collapsed decks in the Codex show the start of their description (e.g. \u201cStrike first, strike fast\u201d) next to the card count.",
          "Buy buttons show the real price for 10× / 100× (and only what you can afford).",
          "The Reinforce card explains that with several places for units you click the space first, then buy.",
          "Glossary words are bold wherever they appear; right-click one to open it in the Glossary. The browser's own right-click menu is switched off in the game (typing fields keep it for pasting).",
          "This Changelog tab.",
        ],
      ],
    ],
  },
  {
    v: 1,
    title: "Everything before the changelog",
    areas: [
      [
        "misc",
        [
          "The whole game up to this point: the map generator with heartlands and dungeons, units with elites and keywords, simultaneous turns, solo sandbox and peer-to-peer online play, all ten event decks plus the Treasure deck, card and combat animations, the Codex, capital art, and the first big batch of playtest bug fixes (declared battles lock units, Glamor, map border, popups above animations, boarding/unboarding, move preview line, start-up hardening, reconnecting guests).",
        ],
      ],
    ],
  },
];
function changelogDraw(B) {
  B.appendChild(
    mk("p", "What changed in each version. A version is everything since the last merge; the top one is in progress.", "hint"),
  );
  CHANGELOG.slice()
    .sort(function (a, b) {
      return b.v - a.v;
    })
    .forEach(function (ver, i) {
      var det = document.createElement("details");
      det.className = "clver";
      det.open = i === 0;
      var sm = document.createElement("summary");
      sm.appendChild(mk("b", "Version " + ver.v));
      sm.appendChild(mk("span", " — " + ver.title + (ver.cur ? " (in progress)" : ""), "clt"));
      det.appendChild(sm);
      ver.areas.forEach(function (a) {
        det.appendChild(mk("h4", CLAREAS[a[0]] || a[0]));
        var ul = document.createElement("ul");
        a[1].forEach(function (t) {
          ul.appendChild(mk("li", t));
        });
        det.appendChild(ul);
      });
      B.appendChild(det);
    });
}
(function () {
  var hs0 = helpShow;
  helpShow = function (which) {
    if (which !== "log") return hs0.apply(this, arguments);
    var B = document.getElementById("hp-body");
    Array.prototype.forEach.call(document.querySelectorAll("#helpov [data-cx]"), function (b) {
      b.setAttribute("aria-selected", String(b.getAttribute("data-cx") === "log"));
    });
    CODEXSUB = "log";
    B.innerHTML = "";
    B.scrollTop = 0;
    changelogDraw(B);
  };
})();
