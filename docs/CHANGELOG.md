# Changelog (condensed)

## Earlier (see docs/GAME-DESIGN.md)
Map generator, biomes/heartlands, dungeons, units + elites + keywords, sandbox, online P2P, all event decks (Blood, Greed, Nature, Momentum, Fate, Plague, Stars, Stone, Forge, Illusion), Treasure deck, animations, codex previews, capital art evolutions.

## Card reworks batch (branch more-polish)
- Dowsing = permanent pick-from-top-3 (`C.dws`, `C.dpk`, src/js/860-dowsing.js); lasting cards destroyed on play (750); reveal-all dungeons (540); Shooting Star 1d4x2dmg (`trapHit` dm); Encore morph (870) + last played card of any deck; Banish any group (`il_bg`); Stone Roads bridges for all (`stBridgeCells`), no destroy, new road art; Pick a Card hand reveal (880, `C.ilpk`); multi Bribe (`bmu`) / Hostile Takeover (`tkn`); castles/forts 3 hp; guardian reveals; game clock (850, `G.pt`).

## Small batch (branch more-polish)
- Type-in selection amount (`.selnum`), artifact popup (src/js/840-artifact-fanfare.js, watches `G.dfx`), persistent win screen with `winRank()` (kind of win stored in `G.win.over.kind`), citadel hidden on capitals (`capTokHide`), smoke inside `.mapwrap`, the first part of the deck tagline (before the colon) in collapsed Codex decks.

## Move Plan/Go (branch more-polish)
- `G.ms` ("prep" shown as Plan / "move" shown as Go) set when Move starts; Plan only if `cardsFor("Move")`. Combat's "Prep" label is now "Plan" (internal `G.cs` unchanged).
- In Plan, `move` intents store plans (`G.plans`, src/js/830-move-plan.js) instead of moving; plans shown as dashed path + transparent copy for the whole Move phase; private to the owner, allies unless `G.planHide`; snapshot redacts.
- No old-save handling any more (CLAUDE.md); disclaimer on the save-loading screens.

## Card wording + surprise + split pause (branch more-polish)
- `CARDSHORT` (src/js/820-card-short.js): 30 long cards show a ~100-char version on cards (full text in codex/tooltip); font-fit module removed.
- Glossary words keep the surrounding font (bold only).
- Secret seal now covers every hidden card (Counterspells, Unyielding, traps, Stunt Double...); a short-lived separate Surprise seal was merged back into it. Card text cleanup in `SEALCLEAN`. Badges have Glossary entries (kind "Card badge") and right-click opens them.
- Ship split: drop/click is held (`CARGOHOLD`) until "Move here"; Cancel drops it.

## Polish batch (branch more-polish)
1. Captured spaces: thicker faction edge (`OWNW`) + bright inner ring (`ownRing`).
2. Ready nudge (src/js/780-ready-nudge.js): banner + chime when everyone else is locked in and you aren't (online).
3. Move path follows the drag order: `routeVia`, `via` on the move intent, `dragVia`; falls back to the shortest route.
4. Cargo box (src/js/790-cargo-box.js): passengers drawn in a box by their ship; split-ships panel with tick-boxes + `reseat` intent.
5. Buy buttons show the batch price (`batchQuote`).
6. Cards pick the kingdom from a clicked space (`fxPickKingdom`; Land Swap can start from their space).
7. Full card text (src/js/785-card-text-fit.js: smaller font for long text).
8. Sea: no inner dark edge (map art) and softer sea shading.
9. Glossary words bold + right-click opens the Glossary (src/js/800-glossary-links.js); browser right-click menu disabled except in typing fields.

## Rules + battle popup (branch rules-battle-popup)
1. Dungeon artifacts: none while you have an elite, never a second one (max one held).
2. Seven-League Boots can't go on units with base move 3+ (only that card).
3. Strength in Numbers capped at 10 extra dice per kingdom per battle.
4. Reinforce card: short note that with several places to put units you click the space first, then buy.
5. Artifact shown as a sparkle by your gold (top chips + Players totals).
6. Battles card removed. (A big popup was tried and reverted.) The small round-over popup `#rwbar` (rwUI) now has Fight on / Retreat / Reinforce; clicking a battle's swords icon opens it for that battle in Prep / sandbox.
6b. Declared battles (src/js/760-declared-battles.js): clashing-swords icon + pulsing outline from the moment enemies share a space until round 1 is rolled.
7. Token keyword icons (src/js/770-token-keywords.js): `KWICON` table (also in unit hover tips); tokens show only given keywords + active effects (max 3 + "+n").

## Latest session
1. **Online bug batch (11)**: unit/space select (not reproducible), dungeon rewards (gold/artifacts) fixed, boats/transporters boarding confirmation, finished battles no longer replay on Draw, guest draw/skip (not reproducible), tokens misaligned at combat start, looping event animation with no eligible targets, Reroll not counting itself, phase checkbox hidden in non-sandbox games, tokens leaving the map during combat, homeland colours swapping at game start.
2. **Run Amok**: player chooses the move; battle starts straight away.
3. **Trap stepping**: units step through each space of the route and trigger every trap (previously teleported and skipped traps).
4. **Combat Prep/Strike** sub-phases with lock-in; dashed path preview for moves.
5. **Mid-battle retreat** restored (after each Strike round).
6. Fight-on/retreat popup placed top-middle of the map.
7. Spaces now end/clip at the map edge (`MAI=12` inset on `maRect`).
8. **Master's Order** → pick 1 of top 5 Treasures (10g).

## Playtest bug fixes (branch playtest-bug-fixes)
1. **Declared battles lock units**: once enemy units share a space, every unit there stays until combat (retreat is via the retreat choice). Clean break and sandbox free-play are exempt.
2. **Glamor**: buying more units is blocked until you choose a disguise for the last one.
3. **Map border** is drawn under tokens/effects (it used to cover tokens near the edge); battle dice boxes flip/clamp so they are never cut off at the map edge.
4. **Popups above animations**: battle summary, retreat popup and the round/retreat/pick bars now sit above every animation layer.
5. **Transported units** can be dragged off a boat (dragging used to start only for units not aboard).
6. **Move preview line** starts at the moving token, not the middle of its space.
7. **Start-up hardening**: an unreadable saved game/card library in the browser no longer kills the menu buttons.
8. **Online**: a guest whose connection drops mid-game reconnects to its own seat (the host holds it 90 s) instead of being reloaded out; keep-alive pings; guests get the newest 150 log lines per update instead of up to 500.

## Storm Surge speed (branch storm-surge-speed)
All surging units roll together in one burst (like a combat round) instead of one animation each; out-of-battle attacks show at most 6 hits one by one and land the rest together. A 20-castle surge against 150 units went from ~35 s to ~8 s. Tests: test/t76.js, test/net/t_surgespeed.js.

## Rejoin / resume online games (branch online-rejoin)
- Players can rejoin a game in progress with the same join code: ticket (same browser), then name, otherwise a "Choose your kingdom" list. Open kingdoms only; connected players are never displaced.
- "Host this game online" (main menu and in-game menu) reopens a saved game or loaded text as a room with its old join code (new code if still in use). Saves and exports carry the room code and who sat where.
- Loading a game into an open room re-seats everyone the same way.
- Popup for everyone while a player is disconnected (countdown from 90 s, "not waiting any more", "is back") and a "Reconnecting" popup for the player who dropped.
Tests: t77, test/net/t_rejoin2.js, t_hostsaved.js, t_awaypopup.js.

## Stack shortcuts, dying attackers, stacked ships (branch stack-select-boarding)
- Unit stacks: right click = one unit (each further click adds one), Shift+click = half, Shift+right click = all but one. Dragging with the same button/Shift moves the same units (the drag preview shows the count). Right-drag no longer opens the browser menu.
- Combat animation: units that die in the same round still lunge and show their damage before they fade ("bash and die on impact").
- Boarding: seats of all your ships in a space add up (3 stacked warships = 15); as many as fit board and the rest stay behind; the boarding window shows the real numbers.
Tests: t78, t79, test/net/t_dragmodes.js, t_bashdeath.js.

## Card box unit picker (branch unit-pick-ui)
Choosing a unit for a card is now a list of rows (icon, name, HP, badges for copies, attachments, disguised/hidden/aboard, temporary, elite, can't move) grouped by space, with identical units grouped (x4). Units you may pick glow on the map and can be clicked there; arrow keys + Enter work; Confirm asks you to pick a unit first if none is chosen. Enemy units show only what you can see. No card rules changed. Tests: t80, test/net/t_unitpick.js.

## Unit badges everywhere + card seals (branch badges-and-seals)
- Unit badges (copy, attachments incl. replica, disguised, hidden, aboard, temporary, elite, can't move) now show in the side/space-popup unit list (special units get their own rows), map hover tips, the battle summary (recorded when a unit falls), the retreat bar, and the battle pick-a-target bar.
- Card seals: Secret, Reaction, Trap, Attach, Bonus, Destroyed, Lasting, shown on hand cards, the card box, the card library and the codex. Seals come from rules in code (src/js/750-card-seals.js), not card text. Cards in the bonus slot get Bonus + Destroyed.
- The seal wording ("Played in secret:", "destroyed when played", the hand-size/bonus explanations) is removed from built-in card texts; saved libraries with the unedited old text are upgraded.
Tests: t81, t82.
