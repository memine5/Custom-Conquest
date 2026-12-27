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
    v: 13,
    cur: true,
    title: "Everything since the last merge",
    areas: [
      [
        "rules",
        [
          "New game mode, Corruption (early version): one to eight players fight together against the Waking God. Host a game and Local play now ask for Classic or Corruption.",
          "Corruption spreads from the Corrupted Hearts. Clean it with your groups, break the Hearts for gifts to the team, and kill the god before more than half of your capitals fall.",
          "Five minions fight for the god in Corruption: Shades, Lurkers, Watchers, Dread Hulks and Nightmare Wyrms. The Corruption tab of the Codex explains them all.",
          "The god of Corruption casts 18 spells with the mana that also buys its minions. A black card shows everyone what it casts. All spells are in the Corruption tab of the Codex.",
          "Three spells in Corruption are Omens, shown a turn ahead: Black Tide, Falling Star and Judgement. The last two follow a group wherever it goes.",
          "Every deck works against the god in Corruption. Cards that play differently there show their own text, and the few that don’t fit are greyed out in the Decks tab. The Corruption tab of the Codex explains the rules.",
          "Premonition, Counterspell and Unweave stop surprise spells of the god. The black card waits 6 seconds if somebody can stop it, with a Counter button, and shatters when it is stopped.",
          "New win condition, Knocked out, on by default: a player with no castle or Citadel left is out at once, and the last kingdom standing wins. Their units stay behind as neutral guards. Turn it off in the lobby.",
          "Walls now go on spaces you or your allies control. On the edge of your land they block every border with spaces you don’t control. Inside your land they block up to 3 borders that face away from your nearest castle.",
          "Pontoons only slow enemy ships now. Your own and allied ships pass freely.",
          "Stone Roads take the shortest route to your capital. Between equal routes they reuse road that is already there, then prefer land.",
          "Dungeon depths is on by default.",
          "Effects that give -1 to attack rolls never make a d6 roll worse, so a 6 on a d6 is never turned into a miss. A -1 can still cancel a +1.",
        ],
      ],
      [
        "cards",
        [
          "Point at a card you can play, or lift it with its number key, to see the spaces it could be used on.",
          "A step with only one possible choice is filled in for you. If nothing is left to choose, the card plays at once.",
          "Arcana’s Silence can be cast once each turn.",
          "Beast’s Command: guardians sent to a space hunt again as soon as they arrive.",
        ],
      ],
      [
        "battle",
        [
          "Fight on can be locked: right-click it, press and hold it on a phone, or press W. Your side then fights on by itself until the battle is over. Press the lit button to unlock it.",
          "Big battles open with each side’s banner. A battle is big with 50 units on both sides together, a castle, a boss or an elite.",
          "The last kill of a big battle, and the death of any elite or boss, plays in slow motion.",
          "Big battles and captured castles leave a battlefield behind: scorched ground, broken weapons and the loser’s torn banner. It fades over 3 turns.",
          "The battle result bar rides up with your hand when it opens.",
        ],
      ],
      [
        "map",
        [
          "When a capital falls, everyone’s view flies there to see the towers crumble and the new banner rise, then flies back. Click to skip it.",
          "When a kingdom goes out, its colour drains from the map and a line says who beat it.",
          "The game ends with banners and fireworks over the winner’s land, with shapes from their deck, before the final standings. Click to skip it.",
          "Boss popups show everything about a boss: a Worldbound part with its keyword, its buffs, what it gained and what it is doing now, and a Reward part with the gold it is worth this turn and its Trophy card. On a phone, press and hold a name in the unit list to see its popup.",
          "Click an enemy stack to see every space it could move to, tinted red. Click it again or click elsewhere to hide it. Cards can still change how far it moves.",
          "Leave marks on the map: Trap, Hidden units, Question mark or Flag. Hold Alt and click a space, or use the new Mark button. On a phone, press and hold a space. Only you see your marks, unless you share them with allies. They go away when you learn what is there.",
          "The log is grouped by turn, with filters for battles, cards, gold, the map and only you. Click a line that names a space to go there.",
          "While you drag a stack, or point at a space with a stack selected, a label says what would happen there: a capture, a battle, a completed region, a dungeon or boarding a ship.",
          "When a move isn’t possible, the game says why, for example \u201c2 moves too far\u201d or \u201cNeeds a ship\u201d. It never gives away hidden units.",
          "Capturing the last space of a region now sends a glow around its border and shows the bonus it pays you.",
          "Picked-up stacks lift off the map, and stacks land with a thud and some dust. Bigger armies land heavier.",
          "Your capital gets a red edge and two heartbeats play when enemy units you can see could take it, or badly hurt its defenders, on their next move.",
          "A Fortification is now a small stone fort on the map in its owner’s colour, next to the castle if there is one. It shows its HP when it is damaged.",
          "Stone Roads run on top of pontoons, and every sea space of a road shows its pontoon.",
        ],
      ],
      [
        "online",
        [
          "After you lock in, the button names the kingdoms everyone is waiting for. The browser tab reads \u201cYour turn!\u201d when everyone is waiting for you.",
        ],
      ],
      [
        "misc",
        [
          "Keyboard shortcuts on a PC, all close to your left hand. Buttons show their key, like Codex (Q). Press ? to see them all, and change them in Settings. Space goes to the next phase, or fights on in a battle, and asks again when you still have something to do.",
          "Press 1 to 9 to lift a card in your hand, and the same key again to play it. Treasure cards can’t be sold by a key.",
          "In the Go step, the Next phase button counts your stacks that haven’t moved, and each one has a small gold dot. Click the number, or press E, to go to the next one.",
          "New button, Stay: leaves a stack where it is this turn, so it no longer counts as unmoved. A new setting can go to the next unmoved stack after each move.",
          "The top of the Log shows the cards of the last 3 turns: Event cards, spells, Traps that went off and countered cards. Point at one to see who played it and what it did, or click it to go to its space.",
          "Corruption sounds have their own switch in Settings.",
          "Background music that follows your game: calm, victorious when you\u2019re ahead, desperate when you\u2019re in danger or far behind. Phases and battles change how full it sounds, and your deck adds its own part. It only reacts to what you can see.",
          "The menu and lobby have their own song. It grows as players lock in and builds up during the countdown.",
          "New music settings: on or off, its own volume, and your deck\u2019s part. Music is on for PC and off for phones, and pauses while you\u2019re in another tab or app.",
          "At Income, coins fly from your regions and your capital to your gold counter.",
          "Click your gold to see where your next income comes from.",
          "The Recruit pop-up of each unit says what it is for, what it is good against and what it is weak against. On a phone, press and hold a unit to open it.",
          "New lobby button, Use my last setup: brings back the map type and size, rules, seats, bots, and your name, colour and deck. Saved modes keep the map type, size and bots too.",
          "In the lobby, a kingdom’s name and colour follow its deck. A name you type or a colour you pick stays. Bots take the name and colour of their deck when the game starts.",
          "First game tips: one short line the first time you reach each phase. They turn off after your first game, and you can switch them on again in Settings.",
        ],
      ],
      ["fixes", [
        "On a phone held upright, the unit list of a space is no longer hidden behind the side panel.",
        "The popup of a boss shows its real HP.",
          "The card stays behind the grass and the eyes until it leaps, when you draw or see a Beast card.",
          "A new map with Ring of isles no longer freezes the game now and then on a small map with four players or more.",
          "Map effects of many cards no longer swing in from the corner of the map.",
          "Stone constructions play only their own animation.",
          "A boss or Delirious unit that wins a battle and has Run amok charges by itself, so the game no longer waits forever.",
          "Abyssal Ascension works when it is the first card played in a game.",
          "The copy you take with Black Market is a bonus card: it is destroyed after you play it.",
          "Outlines around a sea space follow its outer edge.",
          "On a phone, cards that can spend Faith ask how much before they play.","Slowed units now have 1 less move, as their text says.", "The Conquest phase no longer stops when a neutral unit has just died on a space."]],
    ],
  },
  {
    v: 12,
    cur: false,
    title: "Everything since the last merge",
    areas: [
      [
        "rules",
        [
          "New lobby modifier, Dungeon depths: after clearing a dungeon you can leave with the reward or go deeper, down to 4 floors. Rewards are paid when your units walk out.",
          "Floor 3 holds a World boss with a lair around the dungeon, and floor 4 holds the First Guardian, who joins you if you win and marches on your capital if you fail. He has his own attack, a vault door slam.",
          "The Leave or Go deeper choice pops up as soon as a floor is cleared, and the turn waits for it. A dungeon sealed for good reads just Sealed.",
        ],
      ],
      [
        "map",
        [
          "Wind tunnels are drawn as pale ribbons with curling gusts, and slipstreams as deep blue currents with foam crests that keep to open sea.",
          "New lobby modifier, Map events: great events reshape the map for 5 turns at a time, such as frozen coasts, rising water, vines, walls of rock, portals, a falling star or a treasure goblin.",
          "Every game with them opens with The Calm Before. Each event is marked on the map 1 turn early, and you can see the next two.",
          "Each event has its own big animation and sound, and the Events tab of the Codex lists them all.",
        ],
      ],
      [
        "online",
        [
          "A saved online game comes back exactly as it was: Continue, hosting it again and loading it from text keep the same map, capitals and colours on every screen.",
          "Returning players get their own kingdom back, also after a crash. Anyone the game doesn\u2019t recognise picks from every kingdom without a player and sees who last played it.",
          "Spectators can join in: a Take a kingdom button shows while a kingdom has no player.",
        ],
      ],
      ["battle", ["Bosses are now level 2, so attacks reach them sooner."]],
      [
        "units",
        ["New hero unit, the Rogue (5g): hidden while no enemy is in or next to its space, and in the first combat round it hits the highest level units first, skipping castles. It rolls 1d10.",
          "New elite, the Infiltrator: hidden unless an enemy is in its space, and it hits the highest level units every combat round. It leaves a hidden trail that gives allies +1 move, and can slip out of battles.",
          "Treasure cards that name a unit now also affect its elite, except the Chimera. Deep hold does not change the Airship.",
          "Elites and bosses can no longer be Silenced.",
          "New unit: the Priest, a 5g level 3 Hero with Mend (can save an allied unit from death) and Cleanse (allied units in its space can’t have their move or attack rolls lowered).",
          "Guardians can now be Scary: enemy units in their battle get -1 to attack rolls.",
          "New elite: the Lich, the Priest’s elite. Mend can try to save 5 units each combat round on a d10, Cleanse stops negative statuses, it is Horrifying, and your units that die return as Foot Soldiers at its space.",
          "The Veiled Stalker’s icon is now a shadow figure, so it no longer looks like the Rogue.",
          "New Priest Treasure card: War hymns (lose Cleanse, gain Scary), Field medics (Mend can try to save 1 more unit each combat round) or Warding prayer (lose Mend; once per turn, stop the next damage from outside a battle on a Priest’s group).",],
      ],
      [
        "cards",
        [
          "Fresh Meat now gives 5 Foot Soldiers at each castle you own at the start of every Draw phase.",
          "A new Rogues Treasure card: Poisoners’ guild (destroy non-elites in round 1), Thieves’ guild (1g per kill) or Explorers’ guild (+1 move, disable a Trap card).",
          "Fighter Treasure cards have a new option, Bodyguards: Fighters lose Training, gain Tough and are hit before your other level 2 units.",
          "Stone Road is now a construction you build for 20g with Master Builder. Over sea spaces it lays pontoons that never sink.",
          "Entering a pontoon costs a ship 1 extra move.",
          "New Stone card, Stonemasons: move one of your Walls, Shields or Pontoons to a new space and restore it.",
          "Greed has a new card, Open the Books, so you can bet gold on who wins a battle. It replaces 1 copy of Inflation.",
          "Bet 5g to 50g in the Combat Plan step. Payouts run from 1.2x to 5x by the odds and everyone sees the bet.",
        ],
      ],
      ["misc", [
          "Mobile mode runs much cooler: the main menu holds still, and the screen follows your phone's normal timeout.",
          "New Settings option, Effects: Full, Light or Minimal decides how much is drawn on the map when you recruit, move and play cards. Auto is Light in Mobile mode and Full otherwise.",
          "New Settings option, Effects at once: when that many effects are already playing on the map, new ones show as a small ring. Auto is 6 in Mobile mode and 12 otherwise.",
          "Units recruited together on a space share one entrance scene, for the most expensive unit, and the others pop in. Speed trails are one clean streak, and stacks on the same route slide as one piece.",
          "The game runs much faster with big armies, on PC and phone: each action only redraws the unit tokens that changed. Pick highlights and planned move lines pulse a few times, then hold still.",
          "The game opens quicker, saves less often while you play, and online updates are smaller.","Chronicle: the game writes the story of the war. Big battles get a name and a banner, and the results box has a timeline, a map replay and one award for each player.", "Settings has a new Reduce motion box, which skips or stills moving effects and camera moves.", "The side panel tab that lists everything that has happened is called Log."]],
      ["misc", ["The lock-in button shows the current step and the next one, for example \u201cPlan done: Ready for Go (1/2)\u201d and \u201cGo done: Ready for Combat (1/2)\u201d, and the same for Combat\u2019s Plan and Strike."]],
      ["cards", ["Hoard keeper now pays 5g for each Dragon that stayed this turn in a space with your Castle, up to 20g per turn."]],
      ["rules", ["The Worldbound boss is on by default in new lobbies (it still needs World bosses)."]],
      ["cards", ["Sanctuary also stops battles on its space, so no declared battle starts there this turn."]],
      ["rules", ["With Milestone effects, slipstreams open on turn 15 next to the wind tunnels. Currents through open sea link every pair of capitals, and ships and Flying units that start on one get +1 move along it."]],
      ["cards", ["The Strike of Divine Intervention hits the cheapest units first instead of the costliest."]],
      ["cards", ["Beast: Lair Sense and Bloodscent are now one card, Command (3 copies). Pick a space with allied guardians and give them an order. Go to a space, Hunt an enemy group, Attack a dungeon (you gain its rewards if they win), Defend a space (attack enemy groups within 2 spaces, then walk back) or Scatter (each hunts a different enemy group)."]],
      ["fixes", ["Warded units now show their Warded icon.", "In online games with 5 or more kingdoms, the fifth player sees their own hand."]],
      ["fixes", ["Beast guardians no longer conquer the spaces they stand on."]],
      ["fixes", ["Trapper’s Cache draws its card even when your hand is full, as the card leaves your hand first."]],
      ["fixes", ["In the battle arena the hand folds into its strip like everywhere else and opens when you hover over it, instead of staying open and tall."]],
      ["fixes", ["Your own boss in Boss kingdoms has its Worldbound keyword, and everything it makes (guardians, minions, traps, flames, walls, meteors and stars) belongs to you and only hurts your enemies."]],
      ["fixes", ["Chasing and roaming bosses never step into a dungeon, so they no longer fight its guardians."]],
      ["fixes", ["Attacking Siege engines silence the defending castle (and an allied Citadel next to it) before the battle starts, so it gives no First strike or +1."]],
      ["fixes", ["Guardians that Beast cards copy from a dungeon keep the original dice and keyword, even after Blunted Blades or Corrode."]],
      ["rules", ["World bosses for Oath and Pact. The Sworn Paladin is Tough and swears each turn to fight one kingdom in its lair (Vow), gaining Powerful attack against it. As the Worldbound boss, Dawn\u2019s judgement casts the Strike of Divine Intervention (20 hits) after 5 combat rounds in one battle. Its Trophy, Oathkeeper\u2019s Scales, hits enemy units that retreat from a battle against yours. The Archfey Patron can Blink and Hexes one enemy group each combat round (Fey glamour). As the Worldbound boss, Patron\u2019s demand makes a Demand of each kingdom in its lair: meeting it gives nothing, failing it brings a Bane. Its Trophy, Fae Contract, gives you a random Boon every third turn."]],
      ["misc", ["A Pact homeland has its own scenery: toadstool fairy rings, thorn brambles with a lilac bloom and signed scrolls on stumps on the map, and a plum castle and houses with a small fairy ring beside the castle."]],
      ["fixes", ["Mobile mode runs smoother: the map is not drawn while the battle arena covers it, and there is a Settings option, Faster map in Mobile mode (on by default), that gives the map rougher edges for speed."]],
    ],
  },
  {
    v: 11,
    cur: false,
    title: "Everything since the last merge",
    areas: [
      ["cards", ["New deck Oath (gold): swear one of three Oaths each turn, keep it to gain Faith (up to 6), and spend Faith on 16 holy cards such as Smite, Lay on Hands, Sanctuary and Divine Intervention. A Faith bar sits by the hand and your current Oath is written out in full as a gold pill under the hand tabs. Oath cards float down a beam of light when drawn and unravel into a ribbon of Faith when discarded. Oath has its own sounds: a soft choir, bells and chimes. Every Oath card has its own picture on the map, in gold light, and Oath homelands have standing stones, bell frames and candle shrines. Smite and Booming Blade look different at each Faith tier. Divine Intervention is now three options for 6 Faith each: Strike (20 hits), Return (the fallen come back) and Blessing (50g, an artifact if elites are in play, and Treasure cards up to your hand limit), each with its own grand picture of the sky opening."]],
      ["cards", ["New deck Pact (lilac): swear the Pact and a Fae Patron posts a Demand whenever none is open, such as spending 20g, capturing a space, buying 20 Foot Soldiers or playing no Event cards. You pick one of three Boons to go with it. Meet the Demand by its deadline and you gain the Boon, fail it and you suffer its Bane. There are 27 Boon and Bane pairs and 16 Pact cards such as Eldritch Blast, Hex, Three Wishes, Unweave (a Counter) and Whispering Glass. A Patron bar sits under the hand tabs and a pop-up shows each new Demand."]],
      ["cards", ["Pact has its own look and sound: drawing a card shows a toothy fae grin and discarding one has a quill sign it before it burns in lilac flames. Every Pact card has a lilac picture sized by the tiers. Eldritch Blast grows with its hits (1-2, 3-5, 6+ bolts) and Unseelie Muster with the Foot Soldiers called (5-10, 15-25, 30+). Wicked Reflection is played in secret and only shown when it hits back."]],
      ["cards", ["Pact draws and discards end with a fae giggle. When the Patron judges a Demand, one pop-up in the middle of the map shows the Demand with the Boon you gained or the Bane you suffered and its full text. It sparkles with a chime if you met it, and flashes, cracks and laughs at you if you failed. A Boons tab by the hand tabs lists your open Demands with their Boon and Bane. The Demand is highlighted in the Pick a Boon bar. Eldritch Blast only offers a second space after Echoing Bolt."]],
      ["fixes", ["The battle arena opens in the middle of the map area even when the map is zoomed or sliding as the fight starts."]],
      ["cards", ["The Spellbook is opened from the indigo tab next to the hand tabs; the mana bar no longer has its own Spellbook button."]],
      ["fixes", ["When several picks are open in the Draw phase (an Archmage school, a Salt keyword, a choice bar), they come one at a time: the next one pops up half a second after the first goes. The Archmage chip no longer hides a waiting Salt keyword pick."]],
      ["misc", ["The hand full warning now sits on a second row in the left corner of the hand bar, level with the Oath and Patron pills under the tabs, with the Events and Treasure count on the top row, and every hand is a little taller so nothing overlaps the cards."]],
      ["cards", ["Oath cards that scale with Faith (Lay on Hands, Smite, Booming Blade, Blade Ward, Revivify) have a minus and plus picker for the Faith you spend. Divine Intervention first asks which version you want and only asks for an enemy space when you pick the 20 hits. Radiant Aura is now a Recruit card."]],
      ["fixes", ["The Arcana and Oath discard motes now follow the mana bar and Faith bar when the hand moves while they fly."]],
      ["cards", ["Smite and the Divine Intervention strike sound like hits of powerful magic (cracks, thumps and thunder) instead of bells and chimes, and the giant Booming Blade now sticks into the ground, stands there for a moment and then fades."]],
      ["cards", ["Arcana spells can be found as cards: the Chaos deck now holds all of them except the Arcane Pact and Counterspell. Played from a hand, a spell is free and works without a Pact (mana spells need an open spellbook)."]],
      ["rules", ["The Glossary has two new categories, Status effects and Game modes. Every status and every win condition and lobby modifier is listed there."]],
      ["cards", ["The Spellbook stays open after you cast a spell."]],
      ["fixes", ["The hand tab stays small in combat when you have no cards.", "Pick menus for Treasure cards (Treasure Broker, Forge Tempering) show each card\u2019s description.", "A drawn card keeps the hand open for half a second after its animation instead of two seconds."]],
      ["misc", ["Descriptions of cards, keywords and rules were checked and made consistent.","The Settings tab has a Gameplay section for this device: animation speed (slow, normal, fast), skipping card pictures on the map, asking before you end a phase that still has something to do, and a player number on every stack for colour-blind players. Mobile mode (Auto, On or Off) is a new personal setting for phones: held upright you get a row with Cards and Next phase right under the map (Undo plan joins it when you have a plan), a Menu button for Overview, Codex and Settings, a strip that shows the selected space, and the side panel as a scrolling area under them with small tabs (buy units from its Recruit section); Cards opens your hand over that panel, so the map and the buttons stay in view. Turned sideways is for the map: it sits on the left at full height with small phase, Undo and Next phase buttons over it, and your hand is a scrolling column of cards on the right, with the Hand, Discard and Deck tabs at the top (battles and choices still pop up). Playing a card that needs a space shows the whole map in its usual place, with a small banner with Cancel where your hand (sideways) or the side panel (upright) is, and a tap on a glowing space plays the card at once. Every pick pop-up (card options, unit lists, number boxes, the split sheet and choice bars) opens in that same area, so the map stays clear. On the map you can pinch to zoom, drag one finger to pan and double-tap to zoom in and out. The hand is a strip that opens into a row of cards a third of the screen tall, press and hold a stack to pick units with plus and minus buttons, Select all picks every unit on a space, Undo plan takes back your last Move plan, and Codex, Settings and the rules open full screen. The game also resizes with the phone browser bars. Held upright, the whole map sits under the header, and turning the phone re-fits the layout. The phase and gold rows scroll with the current phase kept in view. Mobile mode also keeps the screen awake during a game, and has a Text size setting (Small to Extra large) with buttons of at least 44 pixels.","The game runs faster on phones and computers: map borders are drawn clean, panning and zooming slide the map smoothly and sharpen it when you stop, looping map decorations and hand-card glows play for a few seconds after something changes and then rest, and each screen update does less work.","Star choices (Stellar Gift, Star Chart, Twin Stars) show what each star does, other pick-one lists show the card text or unit stats, clicking a space with stars lists their effects (a constellation lists every star in it, with counts and totals), and the lines between stars use the kingdom colour."]],
      [
        "map",
        [
          "Region biomes have simple names such as Swamp, Caves and Mountains. Frozen lake regions are decorated with small frozen ponds.",
          "Homelands are decorated from what each deck's cards do. Plague has graves with a reaching hand and a glowing well, Nature has brambles, root arches and sinkholes, Blood has pools, ritual circles and a gate, Greed has market stalls, coin stacks and chests, Momentum has pennants and speed streaks, Nebula has small constellations, Stone has wall pieces, watchtowers and razorwire trenches, Forge has anvils and mine carts, and Illusion has mirrors, masks and ghost trees. Castles and houses follow the same themes. Fate, Salt, Spark and Smoke keep their looks.",
          "Beast, Chord, Eclipse and Arcana homelands have their own decorations, castles and houses: paw prints, nests and pelts, music notes and lutes, sun-and-moon stones and watchfires, and rune circles, floating books and gate arches.",
        ],
      ],
      [
        "cards",
        [
          "Every Treasure card has a third option, C. Foot Soldiers get +1 move, Fighters swap places with a unit when they reinforce (it retreats), Wizards reroll a missed die once per battle, Warship cargo fights at sea, Monsters steal 1g when they run amok, Siege Engines get +1 HP, Storm Elementals hit enemy Warships, resting Dragons give 5g, Castles add 5 Foot Soldiers each turn, Income sells for 25g, Regions pay 1g per space instead of region bonuses, Cards draw when you discard, and Dungeons give heroes Rampage.",
          "Trophy cards arrive in your hand and leave it (when another player takes them or you swap) with the draw and discard animation of their deck.",
        ],
      ],
      [
        "battle",
        [
          "Every world boss attacks in the battle arena with its own big animation in the look of its deck's card effects, ending in the same smash as an elite unit. Blood siphons blood from the target, Nature raises a vine, Momentum charges and leaves arrows behind, Fate glitches the target, Plague grabs it with dead hands, Greed turns it into a coin the boss runs over and collects, Nebula drops stars from the sky, Stone splits the ground with a fissure, Forge throws gears, Illusion strikes with a copy of itself, Spark breathes fire, Smoke teleports in for a quick cut, Beast claws three times, Chord sends a crescendo of notes, Eclipse fires a solar beam by day and a stronger shadow beam by night, Arcana draws a rune circle and casts a barrage of motes, and Salt opens eyes and lashes tentacles. The Salt boss is now a mermaid.",
        ],
      ],
      [
        "rules",
        ["In a new lobby each kingdom starts with a deck in deck list order (Blood, Greed, Stone, Salt, Smoke, Spark, Nature, Beast), that deck\u2019s colour and a matching name such as Crimson Court or Granite Hold.",
          "Two new lobby rules. No alliances switches alliance offers off. Turn timer gives Move, Recruit and the other phases a time limit you pick in the lobby, and when it runs out everyone who has not pressed Next is marked done.",
          "Comet Seer is now The Astral Magus, the Arcana boss. Its Trophy card, Astral Tome, gives you a free Meteor Shower or Disintegrate bonus card every turn (up to 2).",
          "World bosses for Nebula, Beast, Chord and Eclipse. The Void Weaver can Blink, places Nebula stars that work for it like they do for a player and form constellations, and leaves a star trail when it chases (Trophy Orrery: a bonus Star Chart card every turn). Packlord Gnarl calls guardians that defend it (Trophy Alpha's Mantle: 2 allied guardians at your capital every turn). The Dread Conductor gains dice each combat round and, as the Worldbound boss, lowers enemy dice each round (Trophy Encore Baton: draw a card when you play a card). The Pale Eclipse heals by Day and hits harder at Night (Trophy Crown of Dusk: First strike at Night, Tough by Day).",
          "New lobby modifier, Biome effects: every biome has one rule for its whole region, shown in the hover text of its spaces, in the Glossary and in the new Regions tab of the Codex. A short label under each region\u2019s bonus number on the map names the rule. Plains give +1 move, Forest and Dark forest hide units, Desert costs and Flower fields give 1g per group, Mountains and Valley help defenders, Badlands help attackers, Swamp slows, Tundra may freeze, Red woods cancel the first hit, Grassland makes retreats succeed, Salt flats hide nothing, Mushroom grove may turn units neutral, Bog lets ships in, Shrubland ignites a space every turn, Cliffs protect fliers from ground units, Canyon costs all remaining move to enter, Orchard gives 1g per owned space, Caves block card damage, Frozen lake can make a moving unit slip, Meadow units can\u2019t start battles, and Volcano, Jungle, Savanna and Wasteland spawn roaming neutral creatures.",
          "New win condition, Boss kingdoms: each player starts with the boss of their deck in their homeland. A player whose boss is destroyed is out, and the last player with a living boss wins. Bosses move by themselves, grow stronger as the game goes on and take no damage from cards. Click your boss in the Move phase to pick Roam homeland, Guard, Chase another player or Hold position.",
          "New Cards rule, Start with the Trophy card of your deck. Every player begins with the Trophy card of their deck, and Boss kingdoms turns it on.",
        ],
      ],
    ],
  },
  {
    v: 10,
    cur: false,
    title: "Everything since the last merge",
    areas: [
      [
        "cards",
        [
          "The Deck tab lists Lasting cards first, then the rest in alphabetical order.",
          "The hand area at the bottom shrinks to a thin strip (the tabs and the top of each card) when the mouse leaves it, and grows back over the map when you move the mouse over it. It also opens by itself when you draw or gain a card: the draw animation plays half a second later and the hand closes 2 seconds after it ends. Cards you cannot play right now stay visible but greyed out in the strip, and drop down when the hand opens. The map never changes size, and pick pop-ups open just above the strip. Touch screens, narrow windows and the battle arena keep the full hand.",
          "The Stars deck is now Nebula. You place stars on spaces you control, and Constellation Lore lets three or more touching stars form a constellation that shares every star\u2019s effect with all of its spaces. The stars are Red Supergiant (Tough), White Dwarf (+1 to rolls), Brown Dwarf (-1 to enemy rolls), Neutron Star (attacks enemy groups that enter), Nebula (gold) and Black Hole (-1 move, and no retreat or reinforcing in a constellation). Other cards add stars, copy, move or link them, freeze a constellation or blow one up as a Supernova. Stars and constellations are drawn on the map, and a star is lost with its space.",
          "Arcana has its own look and sound. Drawing a card writes it onto parchment with a quill, and discarding it turns the card into a mote of light that flies into the mana bar. The Arcane Pact and each of the 20 spells have their own indigo picture, sized by the tiers. Arcane Gate opens a swirling portal on each of its two spaces, and Magic Missile, Disintegrate and Meteor Shower use the lance, falling star and meteor pictures in indigo. Truesight shows an eye above the units that opens and closes in place, with arcane chimes, whooshes and a quill scratch.",
          "Every Nebula card has its own picture and sound in the Stars style, sized by the tiers: stars twinkle onto their space, constellations draw their light lines, Frozen Sky frosts a constellation and Supernova flashes and bursts.",
          "Disintegrate and Meteor Shower play a Small, Medium or Big picture and sound by the hits they roll: 1 hit is Small, 2 or 3 is Medium and 4 is Big.",
          "Card choices between named options (Trapper\u2019s Cache, Tame the Brood, card lists) open as tiles in a pop-up over your hand, like the Archmage and Treasure picks; every tile pop-up now rises from the bottom of the screen over the hand, with a scroll bar only when the tiles do not fit.",
          "New deck: Chord, a bard\u2019s combo deck. Each Chord card has a March, Strike or Mend tag: play one of each to start your Song, then never play the same chord as either of your last two chords to keep it, or the Song is lost and your chords are cleared. While the Song is going, the Empowered section under a card\u2019s description is active (it is greyed out otherwise and glows softly when active). Take the Stage turns tracking on, Tuning Fork lets the next card continue it whatever its chord. A Song bar by your hand shows your chords, and cards that keep your Song going glow with a Keeps your Song label. Empowered cards play one size bigger. Each chord added to your Song plays its own note after the card\u2019s effect sound, and starting a Song plays a rising fanfare. Chord has its own draw (a lute strum), discard (notes scatter), card pictures, sounds and lock-in sound.",
          "New deck: Arcana, a mana and spellbook deck. Its only real card is the Arcane Pact (Lasting, Draw phase). Once it is played you draw no Event cards: every card you would draw gives 10 mana instead (up to 20 mana for each card your hand can hold). A Spellbook button by the hand opens a pop-up with 20 spells, each cast in its phase for mana, with a reason shown on the ones you cannot cast. They include Silence, Time Stop, Wall of Fire, Arcane Gate, Misty Step, Blessing, Ray of Sickness, Magic Missile, Siphon Mana, Soul Harvest, Shield, Conjure Army, Alchemy, Conjure Treasure, Dispel, Disintegrate, Meteor Shower, Counterspell, Gravity Well and Truesight. Spells count as cards for Silence, and Counterspell can cancel them (the mana comes back and the spell cannot be cast again this turn). Your starting hand (the Pact counts as one of its cards) and your first draw are worth 10 mana per card and are released when you play the Arcane Pact. The Spellbook tab next to Hand, Discard and Deck opens the spellbook over the side panel, with the spells you can cast right now listed first. While another player\u2019s card can be countered, a Counterspell card shows first in your hand with a live Counter button, and the hand opens by itself.",
          "New deck: Eclipse, a Day and Night deck. Play Twilight Pact to start your Eclipse track from +4 (Day) to -4 (Night). Winning a battle moves it +1, losing one -1, and each new turn it moves 1 towards 0 (0 counts as Day). Every Eclipse card has a Day and a Night section under its description, and the one on your side of the track glows. A bar by your hand shows the track. 11 cards with 20 copies. Eclipse has its own draw (Eclipse pass), discard (Burnt gold), card pictures (gold by day, blue by night), sounds and lock-in sound. Solar Flare plays Small at level 1, Medium at 2 or 3 and Big at 4. Drawing an Eclipse card flips a sun tarot card over into your hand and discarding one flips a moon tarot card, with the colours turning cooler at Night and the two swapping sides. The Eclipse card pictures on the map use the same colours, crimson and gold by Day and silver and indigo at Night, with a ring of sun rays or moon sparkles around them at Medium and Big size. Every Eclipse card that does something different by Day and by Night has its own picture and sound for each side, for example Watchfire shows a ring of fire and open eyes by Day and a purse bursting into coins with a lock at Night.",
          "Allied guardians from Beast cards are now shown on the map, and a banner tells you when they appear.",
          "Beast cards have their own look and sound (tribal drums, jungle, stalking predator). Drawing a Beast card shows it waiting dark behind tall grass with a pair of amber eyes at the top, then it leaps out of the grass. Discarding one rakes three claw slashes across it, splits it into four strips and splatters blood. Every card has its own map picture sized by its tier (Unleash the Pack plays on every dungeon it opens, Bloodscent draws a red line from the target to each allied guardian). Picking the deck plays a drum and then a roar, and a howl plays when allied guardians appear.",
          "A new Beast deck: tame the dungeon guardians. Allied guardians are guardians that fight for you: they move 2 and hunt the closest enemy units by themselves at the start of every Move phase, heal like other units and never pay out a dungeon reward when they die. Pack Instinct turns the dungeon guardians you defeat into allies. Other cards summon guardians, give them permanent buffs (Rampage, Hidden, Blink, a keyword or a die), send them after a chosen group, reveal, double or empty the dungeons, defeat a dungeon without a fight, make your units Heroes and speed them towards the nearest dungeon.",
          "Blood has a new card, Create Abomination (3 copies, Recruit phase). Pick a space and which units on it (2 to 10, everything is pre-selected when there are 10 or fewer) and fuse them into 1 Abomination with the highest move, the combined HP and dice and all the keywords of the fused units. It is Unstable and cannot regain HP, and Abominations cannot be fused. It replaces Arcane Awakening, Martial Training and Vaporous Transmutation.",
          "Dowsing also shows you every other player\u2019s move plans for the rest of the game.",
          "Treasure cards are reworked: there are 13 (Foot Soldiers, Fighters, Wizards, Warships, Monsters, Siege Engines, Storm Elementals, Dragons, Castles, Income, Regions, Cards, Dungeons) and every player has their own deck, so several players can hold the same card. When you gain one, you pick option A or B and the card becomes that option. Selling it (5g) shuffles it back into your own deck.",
          "Unit popups show what the unit really has, for any kingdom: keywords gained (tagged with their source) or lost, HP and move changes, and a line for each Treasure option or piece of equipment that changes it.",
          "Master\u2019s Order lets you pick 1 of the top 3 cards of your own Treasure deck, Treasure Broker lets you take another player\u2019s picked card, and Tempering makes any unit Treasure card permanent for that type of unit in one group.",
          "Storm Elementals with the Lightning rod option take the first hit each turn on your units in each adjacent space, as damage at the end of the combat round.",
          "Smoke Bomb spreads one turn after it is played, when the same phase starts, not at the start of the next turn.",
          "Choking Smoke\u2019s capital smoke spreads to adjacent spaces once a turn, 2 times.",
        ],
      ],
      [
        "rules",
        [
          "Every boss now acts in its own way (hover a boss to read its Behaviour line). In its lair: the Mountain Warden plugs the space that holds the most enemy units; the Mirror Wraith backs away and fights through its copies; the Veiled Stalker stays near the edge and hunts the weakest group; the Cinder Tyrant only attacks units on an ignited space and flies over a group first to ignite it; the Briar Mother only moves to units that trigger its traps; the Comet Seer keeps away from enemies; the Rust Colossus patrols the lair edge; The Unwritten moves to a random space every turn; the Gale Charger beelines for the nearest group; the Crimson Sovereign hunts the weakest groups it can beat; the Gilded Hoarder only attacks groups it can beat, flees from stronger ones and can retreat from a battle; the Crypt Sovereign sends its minions ahead; the Drowned Choir stays away from the edges.",
          "The Worldbound boss chases in its own style too, with extra mechanics: Veiled Stalker leaves smoke on its trail, Briar Mother plants traps next to it, Comet Seer casts twice at the start of Combat, Gilded Hoarder takes 1g per unit it destroys and 5g a turn from the owner of its space for the player who sent it, Crypt Sovereign raises 5 Foot Soldiers a turn and its Rot works in the spaces next to it, Rust Colossus patrols a path its sender picks, The Unwritten reads its target\u2019s move plans, and the Mirror Wraith keeps two copies on different spaces with a 25% chance a turn to hide in a group.",
          "Cinder Tyrant has Flying and move 3, Veiled Stalker no longer has Blink, Crypt Sovereign has Storm surge and raises a Wizard and a Fighter every Recruit phase, Reflect makes two copies a turn, the Mirror Wraith swaps places with the copy it steps out of, and the Worldbound boss uses its full move when it chases.",
          "\u201cRun my plans when Go starts\u201d is on by default. You can switch it off in the Plan step for that turn.",
          "Every boss rolls one extra d6 for each enemy unit in the fight, counted every combat round.",
          "Wind tunnels only run over land spaces, never over sea.",
          "No deck Treasure space is half of the Treasure and Event hand sizes added together (4 by default, still scaling with the Event hand size), plus 2 with Big satchel.",
          "Tough is a keyword (it can only be hit on 7+). Dungeon guardians can spawn with it, and 30% of guardians get a keyword instead of 25%.",
          "The status from Evasive maneuvers is now called Braced.",
          "Heart of the Mountain (the Stone boss Trophy card) gives all your units Tough and all your constructions +5 HP.",
          "The Plan step in the Move phase always happens; it is only skipped when the whole phase is skipped.",
          "Siege warfare now works whenever the unit attacks, and Battlement whenever it defends, not only at castles.",
          "A boss\u2019s Bulwark shield covers its space and every space next to it: enemy units can\u2019t enter or leave those spaces until the shield is broken. The shield is drawn over all of them.",
          "Mirror wraith copies spread out to fill every space of the lair.",
          "While the Worldbound boss chases, it counts as allied to the player who sent it: they do not fight, that player sees its traps and copies, and its token wears that player\u2019s colour. You cannot control it.",
        ],
      ],
      [
        "fixes",
        [
          "Flying units can move over a dungeon without stopping there or fighting, even when a trap or storm surge on the way makes the move go space by space. Before, they stopped in front of it.",
          "In the Plan step, right-click, Shift or Shift + right-click dragging takes units that have no plan yet, so one stack can be split into several plans.",
          "The Salt forms (Abyssal Herald, Vessel, Manifestation, Faceless One) no longer appear in random unit picks such as Glamor and Smoke.",
          "Bosses keep their health between turns: it no longer resets at the end of Conquest, and when a boss\u2019s max HP grows its current HP grows by the same amount.",
          "Big satchel also adds 2 Treasure card spaces for players with No deck.",
          "A Castle is always bought one at a time, even with a Buy 10\u00d7 or 100\u00d7 setting, so Second keep no longer puts both castles on one space.",
          "Manned guns work on a stack of ships: the ships holding 5 Foot Soldiers declare the attack and the others stay where they are.",
          "Beating a chasing Worldbound boss gives the usual gold and artifact but no longer lets you send it after someone again.",
          "A chasing Worldbound boss is no longer allied with dungeon guardians, so attacking a dungeon shows the right sides. It also counts as allied to its sender\u2019s allies, so their units can move away from it.",
          "In a big battle one hit pick covers the whole enemy stack: every hit of the attacking stack goes to the stack you picked, one unit after another, until it is gone.",
          "The hand no longer flashes when a bot buys or moves: Treasure cards keep their shine instead of restarting it, and the Plan, Go and Strike tag in the phase bar only fades in when the step starts.",
          "A card, Trophy card or choice bar that a dungeon or boss reward gives now appears when the reward text plays, not before the fight is over. This includes the card from Milestone effects.",
          "The flag sound for a captured space and the win or lose sound wait until the arena has closed.",
          "Starfall and Falling sky now show their meteors and shooting stars on the map with the card sounds.",
          "A fight that starts at a space no longer opens the result of an earlier fight there, with its sound.",
          "Bosses no longer draw a move line.",
          "If the Worldbound boss stays in place while chasing, the log now says so, and an error in its chase is written to the log.",
        ],
      ],
      ["misc", ["Pressing Enter the realm (or Skip) on the opening overview plays a short rising horn and chord as you step into the game.","Chord is now lime green, Arcana indigo and Eclipse crimson, so their cards, bars and effects no longer look like Undead, Smoke and Greed.","The open hand never takes more than a third of the map's height: cards that are too tall for that get wider, and if that is not enough they drop their flavour line and use tighter spacing.","The Run plans at Go toggle sits in the top row between the Codex and Next phase buttons.",
        "In the lobby, the deck button reads View deck in Codex and opens the Codex on that deck.",
        "The Codex plays a preview for every card of the Beast, Chord, Eclipse, Nebula and Arcana decks. Eclipse cards that differ by Day and Night show both.",
        "In the Codex, the Lasting cards of each deck are listed first.","Forge Tempering goes to your discard pile like other cards (it is not removed from the game any more)."]],
    ],
  },
  {
    v: 9,
    cur: false,
    title: "Everything since the last merge",
    areas: [
      [
        "misc",
        [
          "In the Codex Units tab every elite is shown right after its base unit, including the Chimera (Monster) and the Juggernaut (Siege engine).",
          "The Run my plans button sits under the Overview and Codex buttons.",
          "Hold Ctrl (or Cmd) and click a stack to select units on different spaces. Spaces that every selected group can reach are highlighted, and one click moves all the groups there.",
        ],
      ],
      [
        "rules",
        [
          "Bosses use the normal move animations: they glide along their path, bosses with Blink teleport, and the Mirror Wraith\u2019s Perfect reflection teleports back to its lair after a combat.",
          "Boss lairs are easier to see: each lair is tinted in its boss\u2019s deck colour, has a bold outline around the whole lair and a name tag with the boss\u2019s icon and name.",
          "A boss with no enemy units in its lair roams around it, walking to a random space of the lair each turn, and still goes for any enemies it can beat.",
          "World bosses count as elites: they are drawn big with a gold outline and cards that skip elites skip them too. With World bosses on, the dungeon spaces become normal land of the neighbouring region and no dungeon arches are drawn.",
          "A boss that is Amphibious or Flying (the Drowned Choir and the Worldbound boss) has sea spaces in its lair. A sea space counts as one space of the lair, like land, and the boss can move and stop on them.",
          "The Veiled Stalker\u2019s smoke is not removed when a space is captured. The Mountain Warden\u2019s shield is drawn as a stone ring around it while it stands.",
          "Sea spaces can be ignited by Spark cards, and Flying units take no damage from ignited spaces.",

          "New lobby modifier, World bosses: dungeons are replaced by a lair for each kingdom (up to 10 spaces, fewer on small maps) with a boss that roams it and attacks units it can beat. Bosses grow stronger every 5 turns and heal 10% of their max HP after a turn without combat. Beating one pays 50g (scaled by the boss\u2019s strength), 1 artifact and its Trophy card, and it returns 5 turns later.",
          "World bosses now have keywords. Each boss has normal keywords (like First strike or Blink) and one unique keyword: Bulwark, Overgrowth, Reflect, Trample, Siphon, Tribute, Salvage, Scorch, Rot, Vanishing, Unwritten fate, Starfall or Maddening Melody. Hover a boss to see its stats at this turn\u2019s strength, its keywords and its boss power, and hover a lair space to see its boss.",
          "New lobby modifier, Worldbound boss (works with or without World bosses; on its own the dungeons stay): one extra boss waits in the middle of the map with double HP, 50% more dice and Amphibious (its chase crosses sea). Beating it pays 100g (scaled by its strength), 1 artifact and the Trophy card of your own deck (a random deck\u2019s if you have none; another player who beats it takes the card from you and gains their own deck\u2019s card instead), and the winner chooses a player: the Worldbound boss then marches on that player\u2019s closest unit with its full move without healing, until someone beats it (100g scaled by its strength and 1 artifact, no Trophy card, and they choose the next player) or it destroys that player\u2019s capital and walks back to the middle.",
          "Worldbound keywords: the Worldbound boss keeps its unique keyword and gains a Worldbound one. Preordained (its dice always roll their highest face), Bloodfeast (+2 max HP per unit it destroys, up to 25% over its max), Tithe (-1g income per enemy unit in its lair, up to 10g), Withering (enemy units in its lair are Silenced), Inferno (its lair stays ignited), Falling sky (three Shooting Stars at the start of Combat) Stampede (+1 die per space it moved, lost after it attacks), Immovable (its shield heals 5 HP a turn and 10 HP walls stand along its lair borders), Corrupting Madness (units it destroys join it until it is beaten, then go home), Phantom (double dice in round 1, hits deal 2 damage), Wild growth (2 hidden traps from any deck a turn, Ambush releases 3 dungeon guardians), Reforge (a random Chimera keyword per unit it destroys) and Perfect reflection (it hides as an extra unit in a group that visits its lair or stands next to it while it chases, leaves two copies of itself behind, then reveals itself in a full combat with First strike in the first round, also when it steps out to defend one of its copies, and teleports back to its lair).",
          "Trophy cards: beating a lair boss wins its Trophy card, shown in your hand after your Treasure cards in the boss\u2019s deck colour. You hold one at a time (beat another boss and choose to keep yours or swap), and another player who beats the same boss takes it from you, with a popup showing who took it from whom. Crimson Dagger (+1g when your Foot Soldier dies), Hoarder\u2019s Ledger (steal 10% of other players\u2019 income), Seer\u2019s Staff (fill your Event hand every Draw phase), Briar Roots (a region is yours if you own one of its spaces), Unwritten dice (roll attack dice twice, keep the higher), Crypt Hex (enemy dice roll one tier lower), Heart of the Mountain (your units +1 HP, your Walls, Shields, Fortifications, Castles and Citadels +5 HP), Drowned Veil (your units gain Amphibious and are Hidden on sea spaces), Stalker\u2019s Mark (your units ignore target priority and deal 2 HP in the first combat round), Tyrant\u2019s Spark (a unit of yours that dies ignites its space for 1 turn, and your ignites roll d8s), Rusty Hammer (a random Equip card every Recruit phase), Cracked Mirror (your retreats always succeed and your illusory copies hit once before they vanish) and Gale force wings (your units can move in the Draw, Conquest, Recruit and Income phases, and in Combat when no battle is left, with the same movement budget). The Codex has a Bosses tab that shows each boss card (stats and keywords) next to its Trophy card.",
          "New keyword Blink: the unit teleports to its move destination. The Blink card, the Waystone Treasure card and Shadow Step now give units Blink instead of teleporting them directly.",
          "Milestone effects is on by default in new lobbies.",
          "Frozen units can't move, retreat or be reinforced into a battle. They can still fight.",
        ],
      ],
      [
        "cards",
        [
          "The Abyssal Herald and its forms no longer appear in Treasure cards that name a unit.",
          "Reinforced Walls is a Draw phase card.",
        ],
      ],
      [
        "fixes",
        [
          "The game no longer slows down when several battles are declared: a declared battle\u2019s outline pulses once when the swords clash, then stays steady.",
          "A dungeon reward now shows up when its reward text plays after the fight: your gold and artifact numbers go up and the Artifact found popup appears then, not when the battle starts.",
          "A built Chimera keeps its HP after Conquest instead of dropping back to 1 HP, and its built move and Flying are used when it retreats.",
          "Run Amok has a Stay put button, so you can refuse it.",
          "A built Chimera shows its built HP, dice, move and keywords in the unit popup.",
        ],
      ],
    ],
  },
  {
    v: 8,
    cur: false,
    title: "Everything since the last merge",
    areas: [
      ["misc", ["The Leave button and one Lock in button are in the top right corner of the lobby. Each player presses Lock in, colour swatches show who is locked in, and when everyone is locked the game starts after a 5 second countdown. Pressing the button again unlocks and stops the countdown. The countdown ticks once a second, higher each time, with a chime when the game starts and a short falling blip if it is cancelled."]],
      [
        "map",
        [
          "Five new map types in the lobby: Twin continents (two big lands joined by a narrow land bridge), Spine (one long winding strip), Ring of isles (every kingdom on its own island, exactly the size of its homeland, around a big centre island that holds every dungeon), Fjords (land cut by deep sea inlets) and Mirror (the same land for every kingdom). Random can pick them too, and a short note under the menu describes the chosen type.",
        ],
      ],
      ["map", ["Walls run along the outer borders of a space, not the borders between your own spaces, and walls that touch are drawn as one long wall."]],
      ["cards", ["Recruit animations are scenes like card effects built around the unit's own map token: the Dragon swoops in on flapping wings, the Storm Elemental is struck down by lightning, Wizards teleport in through a portal, the Warship bursts out of the sea, Castles are built from falling stones, Siege engines are hammered together in a workshop. Bigger base cost means a bigger scene (elites the biggest, with a gold ring), whatever you paid."]],
      ["cards", ["The Castle button in the Build row lets you click the space to place it on, and says why right under the row when it cannot be bought. The Fortification button only shows for Stone."]],
      ["fixes", ["The first unit you buy in a game now plays its recruit animation too."]],
      ["fixes", ["Tokens no longer bounce when units move or arrive; only a recruit plays its entrance."]],
      ["misc", ["The opening overview screen has sounds: a drum and rising chord when it opens and a chime for each kingdom card. The gold gained sound no longer plays in the Setup phase."]],
      ["misc", ["Settings (sound) is now a tab of the Codex; the in-game Menu button opens it there."]],
      ["rules", ["Elites have their own Elites section in the Recruit card, below Build, shown only while you hold an artifact. Build (with the Castle button) and Elites also show in the Setup phase. Wall, Shield and Pontoon only show for Stone players."]],
      ["rules", ["Two more elites: the Juggernaut (a card popup like the Archmage’s opens by itself in the Draw phase to switch it between Ram, which destroys enemy Walls, Shields, Fortifications and castles in the space it attacks and can only be hit on 7+, and Artillery, which has move 0, joins battles up to 2 spaces away without being hit, and can be dragged from its token in the Combat phase onto an enemy space up to 2 away to strike it) and the Citadel (replaces the castle you buy it on, raises Walls in a ring around the spaces next to it (sea spaces too) and a Shield over its own space that do not regenerate, extends its Fortress to adjacent spaces, and gives +10g income)."]],
      ["rules", ["New elite, the Chimera: recruit it for 50g and 1 artifact, then build it with 20 points (+1 HP costs 1, +1 die 3, +1 move 2, a keyword 2 or 3; Siege warfare is on the list), up to 10 HP, 5 dice and 4 move. After it wins a battle you can move up to 5 points to other stats in the next Draw phase."]],
      ["rules", ["Elite rework: elites are no longer promoted. Recruit one for 50g and 1 artifact, one at a time per kingdom. New: the General (summons 5 Foot Soldiers each turn, +1 to allied rolls in its space), the Raider (reveals hidden units and traps within 2 spaces, +5 to retreat rolls), the Airship (drops carried units next to it and moves again after combat, away from the enemy), the Maelstrom (silences nearby enemies and surges on moves in range; its range stays where it was for the rest of this turn and all of next turn when it moves) and the Hydra (every other combat round each hit counts double). The Archmage loses Necromancy and its Enchantment storm surge is a d10. Gladiator, Abomination and Warwolf are gone; each elite has a new attack animation and sound."]],
      ["rules", ["Bots: the host can set any open seat to a Bot (Easy, Normal or Hard) in the lobby. Bots get a random deck, recruit, move and fight on their own, play a short list of simple Event cards, see only what their kingdom sees, turn down alliance offers, and Normal and Hard bots retreat from a battle they are clearly losing."]],
      [
        "cards",
        ["Card popups now share one row at the top middle of the map: a new card joins and the older ones slide aside, up to four at once. Draw and discard pictures follow a card that slides."],
      ],
      ["rules", ["New lobby modifier, Milestone effects: on turns 1-10 clearing a dungeon also draws an Event card (a Treasure card if the Event hand is full), and from turn 15 wind tunnels link all capitals and give +1 move along them, and the buy limit per castle is removed."]],
      ["rules", ["If every kingdom in the game is allied with every other kingdom, the game ends at once in a mutual victory."]],
      ["map", ["Space decorations: Salt has watching eyes and tentacles like the ones in its card effects, Smoke has smoking incense and daggers half buried in the ground, and Fate has small static glitches and dice showing a random number."]],
      ["fixes", ["The map no longer flashes behind the main menu when the site first opens."]],
      [
        "misc",
        [
          "The Glossary is split into categories (Game terms, Card badges, Card terms, Unit keywords) with a chip row to show one at a time.",
          "Each deck has its own sound, played when you choose it in the lobby.",
          "Lighter background work: the game no longer runs its idle checks in the main menu or in a hidden browser tab.",
        ],
      ],
    ],
  },
  {
    v: 7,
    cur: false,
    title: "Everything since the last merge",
    areas: [
      [
        "cards",
        ["Fresh Meat is now a Lasting card: at the start of every Draw phase you gain a free Foot Soldier at each castle you own.", "Black Market now gives you a bonus copy of the card you pick from the top 3 of another player's deck, and their deck stays as it is.", "Unyielding is now played in the Draw phase.", "The Sleet deck is now called Salt.", "New Salt cards: Siren Song (an enemy group uses all its moves to get to a sea space you control), Delirium (an enemy group is neutral for 2 turns), Drowned Dominion (capture every empty sea space next to your allied land) and Sea Monster, a hidden trap that makes a Monster leap out of the sea and attack. Spreading Madness now lowers the dice of enemy units in one of your battles by one tier.", "New Salt card Abyssal Ascension (Lasting): your units can cross sea spaces but not stop on them, and an Abyssal Herald joins you at your capital with 1 Worshipper and a first keyword you choose. Each Draw phase it gains a Worshipper while it is at the capital (up to 15) and grows at 5, 10 and 15 Worshippers into the Abyssal Vessel, Incomplete Manifestation and The Faceless One (elite), picking a keyword from a list at each of the first three steps. The Worshipper count shows above its token, and the picked keywords show in its unit popup. All of them are Amphibious (move and stop on land and sea). Spreading Madness now has 2 copies.", "Bigger effects for Salt's new cards (Siren Song, Delirium, Drowned Dominion, Sea Monster, Spreading Madness and Abyssal Ascension). Every evolution plays an effect on the map that grows with each form, and each form has its own attack animation, and when The Faceless One awakens the screen fades to black over 2 seconds with whispers, then after 3 seconds a giant eye with a flipping rune circle behind its pupil snaps open for every player with THE FACELESS ONE HAS AWOKEN in the centre.", "A sea space that nobody owns (or you or an ally own) and that touches your or an ally's land counts as an allied space for Shield, Wall and Wall of Fire.", "Statuses are negative (red) and positive (green) keywords: Frozen, Stunned (can't move, attack, retreat or reinforce), Slowed, Blinded, Silenced, Dazed, Jinxed, Blighted, Frail, Terrified, Delirious, Hunted, Bribed, Converted, Braced, Warded, Hardened, Emboldened, Favoured, Nimble, Slippery, Driven, Hidden and Bridging, plus Granted: Flying, Arcane sight, First strike, Run amok and Storm surge for temporary keywords. They show as small side-by-side icons in a Status row under each unit in the unit list, plus the hover tips and the Glossary. A number shows the turns left (beside the icon in the Status row, on its top corner on the map); no number means it lasts while in effect. Hovering the Status row lists every status the unit has and what it does.", "Trawl and Scavenge now ask with a card choice bar: Trawl offers 2 Event cards or 1 Treasure card, Scavenge shows 3 random Trap cards and you keep 1.", "Delirium cannot target a space with a castle.", "Capsize now lets a unit target Transporters regardless of target priority.", "Open Barracks lets your castles buy twice as many units: 10 instead of 5."],
      ],
      [
        "map",
        ["Every unit type now has its own recruit animation on the map when you buy it (soldiers march in, wizards appear in a rune circle, ships rise from the water, dragons swoop down, and so on); elites add a gold ring.", 
          "Sound: every card effect, drawing and discarding a card, each phase, a new turn, your own gold going up or down, locking in, alliance offers, votes and the end of the game now have a sound, fighting (the war drum, rattling dice, a sound for each kind of attack, deaths, retreats, the round menu, captured castles, dungeon rewards and the battle summary), moving units, recruiting, teleporting, boarding ships, refused moves and spaces changing owner, buttons, popups, tabs, the lobby, refused actions and card pick prompts (with small press, open and flash animations), and the ready chime, artifact fanfare and chat ping use the same sound system. A new Settings button on the main menu (and the in-game Menu) turns sound on or off, sets the volume and lets you switch each kind off.",
          "Salt effects use the small almond eyes from Gaze of the Deep everywhere, and they open and close in place, and the pillar of light from Abyssal Ascension stays over its space.",
          "Salt card effects are redrawn at the size each card plays: Small is quick, Medium adds ripples and a ring of eyes, Big adds a dark stain, drifting motes and a lasting ring of eyes (Tsunami, Deep Ones Landing, Drowned Dominion and Whispering Tide grow with the number of spaces).",
          "Smoke card effects are redrawn at the size each card plays: Small is quick, Medium adds a second layer of puffs and a dark ring, Big adds a dark wave, a dim and lingering haze. Backstab and Assassinate show a small glint when cast and the blades when they strike.",
          "Stone card effects are redrawn at the size each card plays: Small is the card's own picture, Medium adds a dust ring and flying chips, Big adds a dim, a ground-crack ring and more dust. Builds and Demolish are Medium.",
          "Nature card effects are redrawn at the size each card plays: leaves, vines, thorns, roots, petals and rain; Small is the picture alone, Medium adds more leaves and a ring of petals, Big adds a dim and a wide green wave. Locust Swarm and Strangling Vines grow with the number of spaces.",
          "Stars and Forge card effects are redrawn at the size each card plays: Small is the card's own picture, Medium adds a ring and sparkles (twinkles for Stars, sparks and heat for Forge), Big adds a dim and a wide glow. Shooting Star and Meteor Shower grow with the hits rolled, Starfall with the number of spaces.",
          "Illusion and Fate card effects are drawn at the size each card plays: Small is the card's own picture, Medium adds a ring and sparkles (Illusion) or a glitch ring and clock ticks (Fate), Big adds a dim and a wide glow; Rewind shows a clock running backwards.",
          "Momentum and Blood card effects are drawn at the size each card plays: Small is the card's own picture, Medium adds a chevron burst (Momentum) or a blood ring, drops and a heartbeat pulse (Blood), Big adds a dim and shock rings or a turning sigil and red mist. Every Blood effect starts with its ritual pentagram being traced.",
          "Greed and Plague card effects are drawn at the size each card plays: Small is the card's own picture, Medium adds a ring with coins and sparks (Greed) or a ring with bubbles and flies (Plague), Big adds a dim, a wide glow or green mist and rays or a rising skull.",
          "Truce, Black Market, Miasma, Mounting Dread and Sleight of Hand have a picture of their own: a white flag and dove, a shadowy stall where a card and a coin swap, a spreading sickly stain, a tolling bell, and a wand flick with phantom copies.",
          "Wildfire, Volcanic Fumes and cards that affect a whole region (counted by its land spaces) reach Medium at 3 spaces and Big at 5; Spark card effects are redrawn at the size each card plays (Small, Medium or Big): flames, embers and sparks, with heat shimmer, ash and scorch left behind by the big ones.",
          "Card effects come in three sizes (Small, Medium, Big), set per card. The size is for when the effect happens: traps only show a small mark when placed and play their effect when triggered, Lasting cards are Big when played, Assassinate and Backstab are Small when cast and Medium when they strike, Encore! plays the copied card's effect, and Shooting Star, Meteor Shower, Sacrificial Pact, Transmutation and cards that hit several spaces grow with the roll, the number sacrificed or the number of spaces. Big effects shake the map only when they deal damage.",
          "The phase banner shows the step (Plan, Go, Strike) as a big gold chip and the phase bar keeps a small step tag. Popups fade in, buttons react to hover and press, and new units pop onto the map.",
          "Walls, Shields, Pontoons and Stone Roads are drawn behind the units. Stone Roads are stone pontoon bridges: a grey stone slab with joints and an outline in the owner's colour, on stone floats where the road crosses sea. They are laid from the capital outward as before.",
          "Stone builds have their own look: Fortifications are stacked blocks, Walls are laid stone by stone along the border, a Shield is a stone-plated dome with a crest (cracks as it loses HP), and a Pontoon is a small plank deck on floats in the middle of its sea space, with plank bridges to the land spaces and Pontoons next to it. Master Builder and Demolish have new map effects and Codex previews to match.",
        ],
      ],
      [
        "misc",
        [
          "The Codex How to play tab is rewritten as cards (a five-step first game, the six phases, moving with Conquer and Spread, combat, cards, allies, Settings), and every Event deck now has a Simple, Moderate or Complex tag in the Decks tab, the lobby deck menu and a Decks to start with card.",
        ],
      ],
      [
        "rules",
        [
          "A new button in the Plan step, Run my plans when Go starts, sends your planned moves out by themselves when Go starts. Plans advance together one space at a time, and a group that meets enemy units stops there for a battle.",
          "Constructions moved to Stone: the new Master Builder card lets you build a Fortification, a Wall (along the outer borders of a space, next to spaces you and your allies do not control; hover a space while picking to see where it would run), a Shield (🛡️ covers an allied space and its neighbours, absorbs every non-combat hit from enemies such as Storm surge and card effects, does not block movement) or a Pontoon (walkable sea) for 10g each in your Recruit phase, from a Build row in the Recruit card that is always shown, greyed out like the unit buttons until it can be used (hover a button for its stats). Master Builder can be played in any phase and is Lasting. Building on one of yours restores it.",
          "Fortifications now have 5 HP and Absorb: while one stands, all hits against allied units in its space in a battle go to it first. Demolish (Stone) removes one of your Walls or Shields and hits enemy groups around it. Quarry draws an Event card and makes your next construction free. Toll Gates, Razor Wire, Stone Roads, High Ground, Reinforced Walls, Annexation, Muster and Watchtowers count every construction. Stone Roads links one picked castle or construction.",
          "Every Storm surge now rolls a d8 per unit, the Archmage Enchantment included.",
          "Salt lost its construction cards (Rime of R'lyeh, Ice Wall, Snowglobe, Shatter, Defrost); Trawl now draws 2 Event cards or 1 Treasure card.",
          "The older Salt cards have the deck's eyes-and-tentacles look: Frozen Gaze is now Gaze of the Deep, Whispering Blizzard is Whispering Tide and Iceberg is Sunken Spire (same rules), and the effects of every older Salt card show eyes and tentacles instead of ice and snow.",
        ],
      ],
      [
        "fixes",
        ["Ice crystals of the Salt frost effects grow where they stand instead of flying out from the top-left corner of the map.", "The Archmage's school picker now shows up: the Draw phase is no longer skipped while an Archmage has no school, the old school ends there, and Divination draws its extra card when chosen."],
      ],
    ],
  },
  {
    v: 6,
    cur: false,
    title: "Everything since the last merge",
    areas: [
      [
        "battle",
        [
          "After every combat round, both players get the Fight on / Retreat / Reinforce menu; Retreat and Reinforce are greyed out (with the reason on hover) when they cannot be done.",
          "Retreating does not use up moves, so units that used all their move can still retreat; units with a base move of 0 cannot.",
          "When you pick a target, all hits from that stack go to it until it is dead; you only pick again after it dies.",
        ],
      ],
      [
        "cards",
        [
          "While Backstab is waiting, the spaces your selected units can reach where it would trigger are outlined in orange with a dagger.",
          "Whispering Tide shows dark motes, blinking eyes and swaying tentacle tips over every space of its region while it lasts.",
          "Dungeon Deed: when you beat a dungeon, mark it, and gain 1g of income for each guardian inside your marked dungeons. The mark is lost when another player beats the dungeon or you fail to beat it.",
          "Gift of the Deep pays at most 10g.",
          "Sunken Spire freezes every enemy unit that enters its sea space, not only ships.",
          "Ice Wall: pick a space next to a space that you and your allies do not control. One ice wall with 10 HP runs along those outer borders, and enemy units without Flying must destroy it to cross those borders in either direction.",
        ],
      ],
      [
        "rules",
        [
          "A Spread bar next to Conquer: click it, pick any spaces the selected units can reach, press Go, and the units are dealt out evenly between them, each unit type split on its own.",
          "Sea spaces you hold count 0.25 points each (a land space is 1) for the Turn limit winner, Vote to end, final standings and catch-up. Domination still counts land only.",
          "The Conquer button only sends units to the same kind of space they stand in (land to land, sea to sea) and also fills empty enemy spaces. It is now a thin bar under the Select all / 50% / Clear row.",
        ],
      ],
      [
        "map",
        [
          "A root bridge is drawn like its Codex preview: five wavy roots with leaves that grow across the water when played.",
          "Continent maps always have sea spaces along the whole edge of the map, so every kingdom can reach the coast and use ships.",
          "A captured sea space has a see-through outline.",
        ],
      ],
      [
        "fixes",
        [
          "The ice wall is drawn on the real borders it covers, its hit flash and the Salt card flash appear on the right space, and the castle pulses in place when captured in the arena.",
          "Card libraries start fresh from the built-in cards, so every card says Recruit as its phase and can be played.",
          "Run Amok waits for you to pick the space, and never enters a dungeon.",
          "The battle arena stays open between target picks, and both players get the round menu after a round that needed a pick.",
          "Hunted: a real guardian joins the group's space and fights it in the Combat phase, with the arena.",
          "Spark cards show their own name (Fireball, Firestorm, Blaze of Glory and so on) and play as one animation.",
          "Firestorm and Wall of Fire hit only the units that moved, not the ones already there.",
          "Card and map animations play on the map, and the action cam shows them too.",
        ],
      ],
    ],
  },
  {
    v: 5,
    cur: false,
    title: "Everything since the last merge",
    areas: [
      [
        "cards",
        [
          "Frozen is the new word for a unit that cannot move this turn: Brambles, Ember Trap, Sunken Spire and Gaze of the Deep Freeze units, shown with an ice cube and listed in the Glossary.",
          "New Salt card Deep Ones Landing (Move): spawn a Foot Soldier on every land space next to a sea space you control, enemy spaces included. It replaces one copy of Abyssal Aid.",
          "Shadow Walk: your units gain Flying while inside your smoke this turn.",
          "Wildfire ignites for 2 turns, Napalm and Fireball for 1 turn.",
          "Kindle pays at most 10g. Scorched Earth pays you at most 10g in total and takes at most 10g from each player.",
        ],
      ],
      [
        "rules",
        [
          "Land units can no longer stop on a sea space where they would drown before they can move again: not on the last turn of a bridge or frozen sea (they can still cross it), and not with Flying that only lasts this turn. Flying from a Treasure card still lets them stop.",
          "Selling a Flying Treasure card is allowed but warns you first: land units on sea spaces will drown.",
        ],
      ],
      [
        "map",
        [
          "Spark, Salt and Smoke now have their own look: space decorations, castles and the town around the capital (burnt trees and flames; tentacles and frozen lakes; eyes in the haze and lanterns).",
          "The lobby deck menu lists Stone, Salt, Smoke, Spark, then Nature next to each other.",
          "Kingdom colour is picked from a menu in the lobby; each colour shows its capital castle, town and space decorations.",
          "Salt runes swap places like Fate's numbers in the Salt discard text and the rune rings of the Salt map effects; in the Salt draw the runes stay still and then turn into the real words.",
          "The browser-tab icon shows the level 1 Momentum castle filling the whole icon.",
          "Ignite flames are drawn behind the units.",
          "A space whose smoke enemies can see through shows a dashed ring and an eye under the units, to you and your allies.",
          "Lobby: each kingdom shows its Event deck on one button that opens a deck menu like the Codex Decks tab, and the seat cards are slightly bigger and easier to read.",
          "Vote to end game sits next to Concede, and the Hand, Discard and Deck tabs are slightly bigger.",
        ],
      ],
      [
        "fixes",
        [
          "Blaze of Glory's explosion and the smoke filling a space now play for guests in online games too.",
          "In the arena, a castle that is about to be captured shows as its old owner's until the capture plays, and the units fly onto the castle instead of upwards.",
          "A ship using Manned guns appears in the arena as itself; its crew does not count as being in the battle.",
          "In the Strike, hits that could land on more than one target (Wizards and other Arcane sight units) now wait for the player to pick, instead of being placed automatically.",
        ],
      ],
    ],
  },
  {
    v: 4,
    cur: false,
    title: "Everything since the last merge",
    areas: [
      [
        "rules",
        [
          "Games take two to eight players. Small maps allow up to 4 players (suggested 2), Medium up to 6 (suggested 4), Large up to 8 (suggested 6).",
          "The lobby has eight seat cards. Kingdoms 5 to 8 have their own names and colours, which can be edited.",
          "A map size that allows fewer players than are in the lobby cannot be picked.",
          "Homelands get smaller as more players join, so every kingdom fits on the map.",
          "A capital can gain a level every turn instead of waiting 5 turns between levels.",
          "Final standings rank by capitals first only when Capital capture is the only win condition.",
          "Offering an alliance costs 10g, refunded if it is declined, withdrawn or can no longer be answered.",
          "A guest can join a lobby into a switched-off kingdom, which switches back on for them.",
          "The phase where you buy units and promote elites is called Recruit.",
          "No deck Treasure draws use only the base draw, never Event card bonuses or catch-up extras.",
          "Gladiator has 10 HP.",
          "Underdog income and Bounty on the leader are on by default, and the Players card shows each player\u2019s catch-up bonuses.",
          "Buy and promote buttons show the unit\u2019s HP.",
        ],
      ],
      [
        "online",
        [
          "Concede button in the Players card (host too): your units become neutral guards, which hold their land, and you keep watching.",
          "Spectators: join by choice or when the lobby is full; they see the whole map but no hands or hidden things.",
          "An Auto lock-in button next to the lock-in button locks you in at the start of every phase.",
          "Auto lock-in sits under the lock-in button, smaller.",
          "A Vote to end game button next to Concede: when every player still playing agrees, the game ends and the kingdom with the most land spaces (then gold) wins.",
          "Each player\u2019s card popup has its own place across the map, left to right in seat order.",
          "When someone buys an elite, everyone sees a popup.",
          "The Players card can be collapsed.",
          "The battle summary lasts a fixed 2 seconds and can't be skipped, so everyone stays in step.",
        ],
      ],
      [
        "battle",
        [
          "Dungeon guardians attack like the unit that matches their highest die in the battle arena (d6 Fighter, d8 Siege Engine, d10 Monster, d12 Storm Elemental, d20 Dragon) and each guardian is its own group there, so hits and targets are per guardian.",
          "The action cam stays up for at least 4 seconds.",
          "Every unit has its own attack in the arena: fire, boulders, arrows, bolts, claws, bites and slams.",
          "Elite attacks hit harder visually, with a flash, shockwaves, flying debris and a shake.",
          "Attacks play one at a time, each waiting for the one before to finish. Ranged attacks land when the effect arrives.",
          "Damage nobody chose a target for is dealt as one hit per attacking stack.",
          "Battles only speed up after 20 seconds, slowly, and never beyond double speed.",
          "Units stay where they are on the map when combat starts instead of moving into lines.",
          "Illusions pop at the start of their own combat, not the start of the turn's combats.",
          "Hidden reasons that stop a move show a short popup: \u201cYou feel something is watching you\u201d, or \u201cYour allies are giving you strange looks\u201d.",
          "Battles play in a themed arena in the middle of the map: units glide in from their space, and dice and hits play inside it.",
          "The round menu (Fight on, Retreat, Reinforce) sits in the arena; choosing Retreat or Reinforce closes the arena for you and zooms the map.",
          "A retreat shows its roll in the arena: both d20 rolls with the Move modifiers, the guardian die or Rapid Retreat, and the result.",
          "The battle summary is a bar that slides up from just above your hand and shows for 3 seconds; the Fight on menu slides down over the arena title, covering it exactly.",
          "Dice stay on their own side of the arena and face off, each group\u2019s token toward the middle with its dice behind it; a successful retreat sends the units running off their side.",
          "Card animations (Sacrificial Pact, Storm surge and more) play inside the arena just as on the map, landing on the right units; card unit and space choices can be made by clicking arena units.",
          "Hit targets are picked in the arena, unit icons show on arena units, reinforcements walk in, and card effects play inside an open arena.",
          "Castle capture and dungeon rewards play in the arena.",
          "Battles in the Strike step play one at a time; other battles can\u2019t be retreated from or joined until it ends.",
          "The page layout no longer changes when a battle starts.",
          "The arena title is taller, and \u201cWaiting for \u2026\u201d notes show in a strip just under it, over the arena.",
          "The map zooms into a fight, the arena opens, the battle plays, the arena fades and the map zooms out or on to the next fight.",
          "A dungeon reward plays right after the fight that cleared it, before the battle summary.",
        ],
      ],
      [
        "cards",
        [
          "A new Spark deck of fire cards: ignite spaces, wall off the map with flame, burn the enemy in the fire and blow up a Wizard. Ignited spaces attack enemy units that start the Conquest phase in them, and Spark attacks hit on a 6 like unit attacks.",
          "Root Bridge now links two allied land spaces across 1 or 2 sea spaces for 3 turns. Your land units can walk and stop on the bridge, and units still on it when it ends drown (a warning shows on its last turn).",
          "Spark cards have fire animations: Kindling when drawn, Burn to ash when discarded or played, a fire burst on the map, and flickering flames on ignited spaces and fire walls.",
          "A new Salt deck of ice and drowned-city cards: freeze the sea so land units can cross it, block the land with ice walls (10 HP, placed like a Wall of Fire over an allied space and a space next to it) and a Snowglobe dome (15 HP, one allied space, stops Flying units too), and snare ships and units with hidden traps. Casting an ice wall or Snowglobe again restores it to full HP, Rime of R'lyeh can also spread next to any frozen sea, and Gaze of the Deep freezes an enemy group. Enemies stop beside a wall or dome, hit it with a burst of ice shards, and carry on only if it breaks. Walls and domes are outlined in their owner's colour, and the Snowglobe looks like frozen sea without the snowflake.",
          "Gift of the Deep and Tsunami moved from Nature to Salt. Nature gains Hunted (a guardian chases the trapped group) and Strangling Vines, which hits the enemy units in every space you control.",
          "A new Smoke deck of shadow cards: cover spaces in smoke that hides the space and its units from other players, vanish, teleport and strike from the dark. Units in or next to enemy smoke reveal it for a turn (2 spaces with Arcane sight). Smoke spaces show just the cloud, with drifting smoke puffs and a border in the owner's kingdom colour.",
          "Smoke cards have animations: Shade and form when drawn (a dark shade full of drifting smoke slides into the card) and Shredded by wind when discarded or played (the card tears into strips that blow away).",
          "Salt cards have animations: Rising from the deep when drawn (bubbles stream up through dark green water, the card's text starts as runes that are translated as it floats up, and the water drips off it) and Dragged under when discarded or played (a tentacle grips the card and pulls it down with it).",
          "Every Smoke card has its own effect on the map and an animated preview in the Codex: wisps, wind streaks, blade flashes, watching eyes, coins and ghosts. Smoke grows from the middle of a space to fill it, and spreading smoke grows in from the edge facing the closest smoke.",
          "Every Spark card has an animated preview in the Codex: flames, fireballs, a wall of fire, a Wizard that explodes and more.",
          "Every Salt card has its own effect on the map and in its Codex preview: glowing runes, a slit eye opening, tentacles, creeping frost, ice shards and snow.",
          "Every Spark card has its own fire effect on the map, from a torch flame to fireballs, a wall of flame and lava cracks. Playing Blaze of Glory ignites the Wizard.",
          "Hunted and Strangling Vines have animated previews in the Codex and their own map effects (a target and a lunging guardian, vines snapping up).",
          "Hurl Torch can ignite any land space next to your units. Wall of Fire's first space must be next to an allied space.",
          "Blaze of Glory's Wizard shows as its own stack on the map, glowing red hot, shaking and trailing flames like a missile when it moves. At the start of the Combat phase it deals 5 hits to its space and 2 hits to each adjacent space, split between all units there, allied units included. The screen dims, the Wizard becomes a star that vibrates and glows from orange to white-hot for 2 seconds, then it explodes: a ridiculous blast of flash, fireball, shockwaves, debris, shaking map and BOOM, with a mushroom cloud that lingers for about 3 seconds and the hits landing at the blast without opening the action cam. It is still only 5 hits.",
          "Ignited spaces show their flickering flames in the middle of the space.",
          "Sea spaces stay captured when your ships leave them. Only an enemy ship that is alone in the sea space takes it.",
          "Smoke on a space is removed for good when an enemy captures it. Assassinate is now a Move card: units that declare a battle while hidden hit for 2 HP and have Arcane sight in the first combat round. Vanish hides an allied group, and Shroud of Night covers a region you control.",
          "Trawl can also make a free copy of Snowglobe.",
          "The action cam now shows card and map effects playing inside it, and a card popup that would sit under the cam waits until the cam has gone, then plays.",
          "Hidden units show as their own token for each unit type on the map, and clicking it picks only those units.",
          "A new Conquer button in the unit popup (between Select all and 50%) keeps one unit on its space and sends the others to fill every neutral space they can reach, nearest first so the spread grows outward; extra units join the outermost spaces. Warships and Flying units also fill neutral sea spaces.",
          "Manned guns attacks on land are declared by moving the ship onto the enemy land space: the ship stays at sea, shows a red crosshair and a line to its target, and moving it onto the space again cancels the attack.",
          "Firestorm puts one small flame, placed at random, on each land space of its region and Scorched Earth puts one burnt ruin, placed at random, on each land space of it; both stay on the map while the effect lasts.",
          "Fireball is launched from your capital and flies to the target space before it explodes.",
          "Every teleport (Shadow Step, Shadow Leap, Blink, Waystone) plays an animation: a swirl of light where the units vanish and a burst where they appear.",
          "Region cards (Scorched Earth, Firestorm, Whispering Tide, Shroud of Night) let you pick any space in the region, not just one.",
          "Choking Smoke now gives enemy units in any of your smoke -1 to attack rolls, except d6 rolls.",
          "The Spark, Smoke and Salt discard animations start from the card's resting spot and lift it like a hovered card, so they line up.",
          "The Hand, Discard and Deck tabs are much smaller and sit in the top right corner of the hand window without moving your cards.",
          "Stone, Smoke, Spark, Salt and Nature now sit side by side in the deck lists.",
          "The card box covers your hand instead of sitting under it, and card, battle, unit and space popups are smaller so the screen stays clearer.",
          "Card choices (unit lists, types, amounts) open in a popup next to the space instead of the bottom box; on phones it is a bottom sheet.",
          "Picking a space for a card: valid spaces pulse and the rest dim, a banner shows the step with Cancel, and Esc cancels.",
          "Hover or click an invalid space to see why it can\u2019t be picked; picked spaces are numbered.",
          "A popup under the picked space has Confirm and Cancel. The hand stays visible and the card box shrinks.",
          "Banish and Misdirection pick their group by clicking its space; other lists start on \u201cChoose\u2026\u201d.",
          "No deck players get no gold when they sell (discard) a Treasure card.",
          "The hand bar has Hand, Discard and Deck tabs; the discard pile and what is left in your deck show in alphabetical order, so the draw order stays secret.",
          "Blood Gate teleports a group to any space you own that is not next to an enemy space, and the group uses all its move.",
          "Rapid deployment lets you place bought units anywhere in your homeland this turn.",
          "Taxes pay at most 20g.",
          "Strafe (3 copies, any phase) replaces Reposition, Fresh legs and one Change of plans: pick a space, choose which units, and they move to an adjacent space, even out of or into a battle.",
          "Blink replaces Reflexes: all your units teleport to their move destination this turn.",
          "Misdirection tags the affected enemy group in the arena as Misdirected.",
          "You can hold only one copy of each Treasure card that gives something to all units of one type; a second copy is shuffled back and another is drawn.",
          "Ward of Clouds (Treasure): in a space with your Storm Elementals, your units ignore the first hit in combat, plus one more for each extra Storm Elemental.",
        ],
      ],
      [
        "map",
        [
          "Captured castles keep their icon during the capture animation; the disguise icon sits in the bottom right.",
          "The action camera for damage outside combat is bigger and sits over the map, not the side tab.",
        ],
      ],
      [
        "fixes",
        [
          "A sealed dungeon can\u2019t be entered by heroes until it reopens.",
          "Run Amok moves happen after every battle of the phase has finished.",
          "Guardians show their dice HP in the battle area.",
          "A defeated unit stays in the battle area until its own attack has landed.",
          "The dungeon reward is queued after the fight that earned it, for every player.",
          "Castle capture now plays one combined animation, banner, units rushing in, flag and colour swap, instead of two.",
          "A betrayed ally can no longer move out of the space, and the betrayer stays put, until Combat starts.",
          "Move and battle animations are no longer lost after a new game, a rejoin, or an error mid-animation.",
          "Repeat battles in one space and rounds resolved together now each play their animation.",
        ],
      ],
      ["misc", ["The browser tab icon is the level 1 Momentum capital castle.", "The lobby seat cards are smaller on wide screens, so all 8 fit without scrolling on a full HD screen."]],
    ],
  },
  {
    v: 3,
    cur: false,
    title: "Everything since the last merge",
    areas: [
      [
        "battle",
        [
          "A dungeon pays its reward when its last guardian falls; the reward text shows once the fight has finished animating.",
          "Units that appear on an enemy space in any phase show the crossed swords at once; fighting starts in Strike.",
          "A reinforcement that has to wait a combat round stops next to the battle and glides in when its round comes.",
          "Damage outside combat (cards, Storm surge, traps) plays in a small camera in the top right with a title and a note.",
          "Combat dice never overlap or run off the screen: big rolls use two columns and groups slide apart.",
          "Combat labels show one unit’s HP with a heart and a 👥 count; Touch of Death shows a broken heart.",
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
          "The Players panel is now in the Game tab above Save & share, with chats in a dropdown. Your name is remembered.",
          "Storm surge’s short description says it only hits spaces of the same type as the one it stands on.",
        ],
      ],
      [
        "fixes",
        [
          "A move that is equally short through a wormhole or a normal route goes through the wormhole.",
          "Everyone starts with the same number of cards: the deck’s permanent buff counts as a starting card.",
          "A dungeon is still cleared and refills when every hero and guardian die together; the last killer is paid.",
          "Touch of Death always leaves max HP at exactly 1, even on units with an HP bonus from Treasure.",
          "Both sides get the Fight on / Retreat / Reinforce choice after a round, even if they can only reinforce.",
          "You can board an Airship over a land space: move land units onto it and pick Board.",
          "Moves play space by space; Storm surge, traps and must-stop effects are checked on every space of the route.",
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
          "In Move Plan, clicking a stack picks the units with no plan yet, and the path preview shows the unit count.",
        ],
      ],
      [
        "cards",
        [
          "Cards that roll dice show the roll on their card popup, like the combat rolls.",
          "The Archmage replaces the Lich: pick one of five schools (including Enchantment) at the start of each Draw phase; it lasts until the next Draw phase.",
          "Hand cards that give gold show their current worth; cards you can’t play turn grey and sink down.",
          "Trade Embargo is a Draw phase card.",
          "Preemptive strike and Flanking maneuvers work like Onslaught: pick a group, any phase, lasting the turn.",
          "Treasure Broker: pay another player 10g and take one of their Treasure cards.",
          "Celestial Alignment also draws 1 Event card.",
          "Stargazing: pick 1 of 3 random Event cards and gain a bonus copy in hand, destroyed when played or discarded.",
          "No deck: your Event hand space becomes Treasure hand space, and you start with Treasure cards.",
          "Card descriptions use one layout (cost, choice, effect, duration) and the same terms everywhere.",
          "A group is all your units in a space; a stack is all of one type in a space. Both are in the Glossary.",
          "Keyword, ability, Treasure, message, hover tip, help and lobby texts all follow the same wording rules.",
          "Attach cards are now Equip cards; the wording guide is in docs/WORDING.md.",
        ],
      ],
      [
        "rules",
        [
          "The lobby’s rules dropdowns became one Customise rules button with a Codex-style tabbed panel.",
          "New optional Catch-up tab: Underdog income, Underdog draws, Home defence and Bounty on the leader.",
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
          "Declared battles get a clashing-swords icon and a pulsing outline; click it during Combat to open the battle.",
          "The Battles tab is gone: Fight on / Retreat / Reinforce live in the round-over popup at the top of the map.",
          "Units that die in a round still lunge and show their damage before fading (“bash and die on impact”).",
          "Storm Surge is much faster: surging units roll in one burst and big attacks land their hits together.",
          "Units in a declared battle can't walk away; they retreat after a round instead.",
          "Combat's first step is now called Plan (then Strike).",
          "When a battle starts, tokens wait for the camera to finish zooming in, then glide into their combat lines.",
          "Nature cards now fall apart into pink petals that sway down when discarded.",
          "Illusory copies pop together in a cloud of smoke about a second after combat starts.",
          "Each die has its own shape and colour (d4 triangle to d20 hexagon), with a count label.",
          "Storm Surge plays as one pulse of water rolling out from the surging units over the target space.",
        ],
      ],
      [
        "cards",
        [
          "Unit badges (copy, equipped, hidden, aboard, elite…) show everywhere units are listed.",
          "Special cards get badges (Secret, Reaction, Trap, Equip, Bonus, Destroyed, Lasting) with Glossary entries.",
          "Choosing a unit for a card is now a clear list (icon, name, HP and badges) grouped by space.",
          "Long card descriptions are shortened on the cards; the full text stays in the Codex, library and tooltip.",
          "Dowsing is permanent: whenever you draw an Event card, look at your top 3 and pick 1.",
          "Cards with a lasting effect are removed from the game once played, so they never clog your deck.",
          "Blunted Blades, Corrode and Prospector’s Claim reveal every dungeon; Watchtowers and Starlight reveal guardians.",
          "Shooting Star is 1d4 hits of 2 damage each (the big-star animation plays on a 4).",
          "Encore turns into a copy of the last card you played, with a puff of smoke and a mirror sheen.",
          "Banish can vanish any visible group, enemy groups and groups in a battle included.",
          "Stone Roads is no longer destroyed on use: it draws thin straight roads, bridges over sea, and hammer effects.",
          "Pick a Card shows the target’s whole hand; a stolen card goes to your bonus slot.",
          "Bribe and Hostile Takeover can target several units across several spaces and show the combined cost.",
          "Land Swap and other kingdom-targeting cards pick the kingdom from the space you click on the map.",
        ],
      ],
      [
        "rules",
        [
          "New lobby options for hand sizes, cards drawn per turn and starting cards, plus a permanent-buff switch.",
          "There is no limit on discarding any more: discard as many cards as you like.",
          "Celestial Alignment permanently raises your event hand size by 1.",
          "Dungeon artifacts: you can't gain one while you have an elite, and never hold more than one.",
          "Seven-League Boots only work on units with a base move below 3.",
          "Strength in Numbers gives at most 10 extra dice per kingdom in a battle.",
          "Castles and Fortifications have 3 hp.",
          "A game timer sits next to the turn number and appears on the end-of-game screen.",
          "Ships can board fewer or more than 5 units at a time: the seats of all your ships in a space add up.",
          "Right-click a stack to move one unit, Shift+click for half, Shift+right-click for all but one.",
        ],
      ],
      [
        "map",
        [
          "A capital’s town spreads over one more homeland space each turn; it can’t level up until the homeland is covered.",
          "The drawings on each region (trees, dunes, rock, reeds, mushrooms\u2026) follow the region\u2019s colour.",
          "Captured spaces have a thicker faction-coloured edge with a bright inner line, so owned land stands out.",
          "Sea spaces are smoother: the dark inner edge is gone, so they no longer look stitched together.",
          "The Move phase has a Plan step: play cards, then sketch moves as dashed paths that stay as reminders.",
          "Moves follow the spaces you drag over; the ones you pause on become numbered stops on the path.",
          "Units aboard ships sit in a box beside the ship; a panel lets you tick which passengers sail along.",
          "Every keyword has its own icon; tokens show icons for given keywords and active unit effects.",
          "An artifact shows as a ✨ next to your gold.",
        ],
      ],
      [
        "online",
        [
          "Players can rejoin a game in progress with the same join code, by browser, name or a kingdom list.",
          "“Host this game online” reopens a saved game as a room with its old code.",
          "A popup tells everyone when a player disconnects and counts down 90 seconds; they get a Reconnecting popup.",
          "When everyone else is ready and you aren't, a “Waiting for you” banner pops up with a chime.",
        ],
      ],
      [
        "misc",
        [
          "In the units list you can type how many to select (click the first number in 3/10, type, press Enter).",
          "An “Artifact found!” popup with a fanfare appears for the player whose heroes get an artifact.",
          "The win screen stays until you leave, ranks the players and has Return to menu and View the map buttons.",
          "The Citadel icon is hidden on your capital, like castles.",
          "Smoke and Mirrors' smoke only covers the map.",
          "Collapsed Codex decks show the start of their description next to the card count.",
          "Buy buttons show the real price for 10× / 100× (and only what you can afford).",
          "The Reinforce card explains that with several places for units you click the space first, then buy.",
          "Glossary words are bold wherever they appear; right-click one to open it in the Glossary.",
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
          "The whole game up to this point: map generator, units, elites, online play, ten decks, Codex and animations.",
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
      if (!ver.areas.length) det.appendChild(mk("p", "No changes yet.", "hint"));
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
