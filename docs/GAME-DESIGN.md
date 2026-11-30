# Game design & Mitch's requirements (distilled)

Source of truth: Mitch's rules PDFs ("Custom Conquest", keyword glossary, event card list, treasure card list). If the code and the PDFs disagree, ask Mitch.

## Core rules
- Simultaneous turns; phases Draw → Move → Combat → Conquest → Reinforce → Income. 20 starting gold. 9 base units + 9 elites (promotion, abilities). Each unit has name, HP, cost, move score, damage, keywords, its own icon; identical units in a space are stacked as icon + count (e.g. horse ×10), with 1x/10x/100x batch selection.
- **A hit is a roll of 6 or higher.** A "combat round" = one full attack, first strike through to the press-the-attack/retreat choice. Hydra's triple hits start on the second round. Lich lets the player pick its 2d20 or 5d12.
- Keywords implemented: Durable, Hero, Sure footed, Seaborne, Transportation, Flying, Strength in numbers, Training, Alert, First strike, Arcane sight, Manned guns, Rampage, Run Amok, Powerful attack, Siege warfare, Battlement, Capsize, Storm surge, Draconic breath, Place pieces, Capturable, Fortress.
- Income: capture an **entire biome** to get its bonus (numbers shown on the map); every biome unique type/colour, ≥3 zones; each faction starts with its own heartland biome (slightly darker faction colour) and starting income 20. Sea zones belong to no bonus group.
- Win conditions, castle capture animation, start-army setup, testing sandbox all exist.

## Cards
- Event decks are class/playstyle themed; powerful tide-turners, never chance-to-fail (a card should never be wasted), spread over all six phases. Counterspell = 5 s reaction undoing the played card. Favoured/Unlucky = 2 copies. Nature has 1 Summon Storm. Chaos = exactly 1 of every card.
- Pending idea (not to be coded until Mitch says so): more trap cards/decks, 5 more event decks.
- Treasure: 50 passive cards, one global deck, draw 1 per Draw phase, hold ≤4, visible to everyone, sell for 5g.
- Master's Order (Forge): pay 10g, privately look at the top 5 Treasures, take 1, rest stay in order.

## Hosting
Online play is P2P with a host, on a normal website (players must not need a Claude login) → **GitHub Pages**, serving `dist/index.html`.

## UX preferences
Video-game feel: tabs/dropdown menus, map always visible; click spaces/units on the map to pick targets; popups placed over the map not the whole screen (retreat popup = top-middle of the map); spaces should be clipped at the map edge; see the path a unit will take before moving; units walk space by space.
