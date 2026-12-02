# Wording guide (cards and keywords)

Status: **in use**. All 152 built-in cards follow it (`src/js/896-card-wording.js` holds the final text of every card, `820-card-short.js` the short on-card versions) and `test/t96.js` keeps new cards in line.

## Layout: Cost / Effect / Duration
Every card text is a short run of sentences in this fixed order. Leave out any part the card doesn't have.

1. **Cost** (what you pay, sacrifice or discard): one sentence, e.g. `Pay 10g.` `Sacrifice 1 Foot Soldier.` `Discard 1 Treasure card.`
2. **Choice** (what you pick), only when there is one: `Pick a space you control.` `Pick a player.`
3. **Effect** (what happens): imperative verbs, one effect per sentence.
4. **Duration**, last, inside the sentence it belongs to or as its own: `this turn`, `for 2 turns`, `for 1 combat round`, `for the rest of the game`.

Every sentence ends with a full stop. No colons used as separators and no semicolons; a card with two effects uses two sentences. Badges (Secret, Reaction, Trap, Attach, Bonus, Destroyed, Lasting) are never spelled out in the text, the badge says it.

## Terms (dominant term in the current game wins)
| Say | Not | Notes |
|---|---|---|
| space | territory, tile, land space | `land space` only when sea spaces are excluded: "a land space" |
| Event card, Treasure card, Trap card | event card, treasure, trap | all capitalised |
| 5g | 5 gold | `g` stays attached to the number |
| unit = one piece; **stack** = all your units of the same type in one space (a stack of 10 Foot Soldiers) | group, pieces | |
| turn = a full cycle (Draw to Income); combat round = one round of a battle | round (alone) | "until the end of the round" becomes "until the end of the turn" unless it means a combat round |
| enemy (units, groups, spaces), another player (a person) | opponent, other player | |
| Pick | Choose, Select | |
| Destroy (units, cards), Sacrifice (your own unit as a cost), Remove (a keyword or effect) | Kill | |
| for the rest of the game | permanently | |
| this turn | until the end of the turn, for one turn | |
| +1 move | +1 move score | |
| HP | hp, hit points | |
| 1d4 | one d4 | |
| Fortification, castle | | always these spellings |
| Equip (card, verb), equipment (noun), badge Equip | Attach, attachment | |
| Foot Soldier, Storm Elemental, Siege Engine, Warship, Alert, Durable, First strike, Arcane sight, Powerful attack, Storm surge, Flying, Fortress, Run amok | lower case | unit and keyword names are capitalised |

## Verbs
Pick (choose), Place (put something on the map), Gain (get something), Pay (gold cost), Draw (from your deck), Take (from a pile or another player), Give (to a unit), Attach (card to a unit), Move, Teleport, Reveal, Look at.

## Decisions
- "Round" on its own became "turn"; "combat round" is kept where a card means one round of a battle.
- Unit and keyword names are capitalised the way the Codex does.
- The before/after text of every card is in the `CARDWORDS` table of `896-card-wording.js` (previous text, final text).
