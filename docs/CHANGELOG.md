# Changelog (condensed)

## Earlier (see docs/GAME-DESIGN.md)
Map generator, biomes/heartlands, dungeons, units + elites + keywords, sandbox, online P2P, all event decks (Blood, Greed, Nature, Momentum, Fate, Plague, Stars, Stone, Forge, Illusion), Treasure deck, animations, codex previews, capital art evolutions.

## Latest session
1. **Online bug batch (11)**: unit/space select (not reproducible), dungeon rewards (gold/artifacts) fixed, boats/transporters boarding confirmation, finished battles no longer replay on Draw, guest draw/skip (not reproducible), tokens misaligned at combat start, looping event animation with no eligible targets, Reroll not counting itself, phase checkbox hidden in non-sandbox games, tokens leaving the map during combat, homeland colours swapping at game start.
2. **Run Amok**: player chooses the move; battle starts straight away.
3. **Trap stepping**: units step through each space of the route and trigger every trap (previously teleported and skipped traps).
4. **Combat Prep/Strike** sub-phases with lock-in; dashed path preview for moves.
5. **Mid-battle retreat** restored (after each Strike round).
6. Fight-on/retreat popup placed top-middle of the map.
7. Spaces now end/clip at the map edge (`MAI=12` inset on `maRect`).
8. **Master's Order** → pick 1 of top 5 Treasures (10g).
