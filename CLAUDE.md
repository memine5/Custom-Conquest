# Custom Conquest — project context for Claude Code

A digital, Conquest-of-Nerath-style board game for **Mitch** (who also designs Daggerheart RPG content). Players: 2–4, simultaneous turns, local/sandbox or **peer-to-peer online** (PeerJS, host-authoritative). Ships as **one self-contained HTML file**, but the source is split into parts under `src/` that `scripts/assemble.js` concatenates into `build/realm-map.html` (~1.1 MB, one big IIFE of vanilla JS + d3 + SVG). Mitch's rules PDFs ("Custom Conquest" + a keyword PDF) are the source of truth for game rules; he iterates by sending bug lists / feature requests.

## Working agreements (Mitch's standing preferences)
- **Don't ask permission to publish/deploy changes — just update.** Reply briefly (what changed, one or two sentences). Mention a list only when it helps.
- **Plan first.** Treat every message that asks for a change to the game as starting in plan mode (`/plan`): look at the code, write a short plain-language plan (what will change, what will look or play differently, how it will be checked), get Mitch's approval, and only then change anything. Questions and discussion don't need a plan. Explain things in plain, non-technical language.
- **Once ALL the changes in a request are in (not after each individual change), refresh the preview artifact** so Mitch can play them before merging: `npm run build`, then `node scripts/make-preview.js <scratchpad>/custom-conquest-preview.html`, then publish that same file with the Artifact tool to https://claude.ai/artifact/CAXrD3g3aNbo8yQ6UTs1U7 (use `url` if working from a fresh session; keeps the link). The preview is solo/sandbox only (online play needs the GitHub Pages copy). Mention the link in the reply.
- **Keep the task checklist per request, not per chat.** When a new message starts, clear the finished items from earlier requests and list only the steps for the current one.
- **Use the multiple-choice question tool (AskUserQuestion) more often** — Mitch likes it. Whenever a request has a real design choice (where something lives, what a button does, how much to show), offer 2–4 clear options with a recommended first one and a plain-language description instead of guessing or asking in prose. Keep each question short and concrete.
- **Wording rules.** Everything players read (cards, keywords, unit abilities, Treasure, lobby/rules settings, Glossary and help, game messages, hover tips, changelog entries) follows `docs/WORDING.md`: Cost / Choice / Effect / Duration sentences with full stops; Event card / Treasure card / Trap card / card (either kind); group (all units in a space) vs stack (all of one type); Equip; "this turn" and "turn" (a "round" only as "combat round"); allied / enemy / another player; level N, HP, +1 move; capitalised unit and keyword names. New card text goes in `CARDWORDS` (`src/js/896-card-wording.js`) and `CARDSHORT` (`820-card-short.js`); the checklist "Adding new content" in `docs/WORDING.md` says where everything else goes. `npm test` (t96, t97, t98) fails if something breaks the rules.
- Card draw/discard animation ideas go in the Deck Animations page (`docs/deck-draws.html` -> https://claude.ai/artifact/1wyExgmFgdJy4KHLAwyk4n). There is no "recent changes" animation page any more; don't make one.
- **Changelog tab (Codex)**: `src/js/810-changelog.js` holds the player-facing changelog. A version = everything since Mitch last merged; the top entry has `cur: true` (in progress). At the end of EVERY request, add its changes (plain language, one or two sentences, under the right area) to the current version. When Mitch says he merged, set `cur` false on that version and start the next number with `cur: true`.
- **Changelog shows only the final form of a change.** If a change is later reworked, replaced or undone, edit (or delete) its existing changelog entry instead of adding a new one, and never mention that something used to exist or was tried and removed. Each change appears once, as it works now.
- **No old-save handling.** Don't write code or tests to keep older saved games, exported game text or saved card libraries working after a change, and don't ask before pushing a change that breaks them (existing compatibility code stays). At the end of a request that could affect old saves, say so in one line. The save-loading screens carry a disclaimer that older saves may break.
- Don't code speculative features. When he says "not yet" (e.g. card ideas he is still designing), only discuss.
- Ask for clarification only when the request is truly ambiguous or expensive to redo; otherwise pick the sensible reading and say which.
- He tests by playing online with friends and reports bugs in batches; always try to reproduce with the test harness before fixing, and say plainly if you cannot reproduce.

## Layout
```
src/head.html, body.html, tail.html   page skeleton (d3 script tag, markup)
src/css/*.css                         the two <style> blocks (010 base, 020 turn UI)
src/js/005-lobby-pre.js               tiny script that runs before the main one
src/js/110-core.js ... 720-*.js       THE GAME: main script, one module per feature/section, concatenated in filename order
src/js/999-boot.js                    init + load saved game; closes the IIFE; must stay last
src/manifest.json                     assembly order (edit when adding a css/html part; js modules are listed too)
scripts/assemble.js                   src/ -> build/realm-map.html (gitignored)
scripts/build.js, ship.sh             minify + online build: dist/index.html (adds PeerJS, title) -> GitHub Pages
scripts/test.js                       parallel jsdom test runner;  scripts/lint.js  syntax + duplicate-name guard
scripts/modules-index.js              regenerates docs/MODULES.md
test/t1..t70*.js, test/lib.js         jsdom logic tests (RealmDebug()/RealmSim() hooks); lib.js loads the assembled game
test/net/                             Playwright 2-browser online tests + harness.js + fakepeer.js (in-memory PeerJS stand-in)
docs/                                 ARCHITECTURE, MODULES (index of src/js), GAME-DESIGN, WORKFLOW, CHANGELOG, KNOWN-ISSUES (+ preview pages)
.github/workflows/pages.yml           builds + deploys dist/index.html to GitHub Pages on push to main
```
**Never edit `build/` or `dist/`.** To find where something lives: `docs/MODULES.md` (one row per module), or `grep -n "name" src/js/*.js`.

## Setup / commands
```
npm install                      # d3, jsdom, html-minifier-terser, playwright, prettier, acorn (+ `npx playwright install chromium`)
npm run build                    # assemble + minify + online build -> dist/index.html
npm test                         # assemble + lint + all jsdom tests in parallel; last line "ALL n TESTS PASS" or the failures
npm test -- t38 t50              # only some tests (logs in test/out/<name>.log)
npm run lint                     # syntax errors (as module:line) + duplicate top-level names (scripts/lint-allow.json = known repeats)
npm run fmt                      # Prettier on src/js (120 cols); fmt:check to verify
cd test/net && node t_mso.js     # a single browser/online test (needs dist/index.html built first; PW_CHROMIUM=/path/to/chrome overrides the browser)
```
jsdom tests load `build/realm-map.html` via `test/lib.js` (d3 inlined from `node_modules`). Net tests load `dist/index.html` and replace unpkg/cdnjs with local fakes. **t38 is occasionally flaky** (the runner retries it once).

## Definition of done for any change
1. Edit the right module in `src/js/` (or add `src/js/NNN-name.js`, numbered below 999). 2. `npm run fmt` if you wrote a lot. 3. `npm run build`. 4. Add/extend a test (jsdom `test/tNN.js` for logic, `test/net/t_*.js` for online/UI). 5. `npm test` → "ALL n TESTS PASS" (the wording tests t96/t97/t98 must pass for any new text). 6. Deploy (push to main → Pages) — no need to ask.

## Code conventions that matter (read docs/ARCHITECTURE.md for the full picture)
- **Append-only, wrapper style.** The game grew by layers: each new feature is a new module in `src/js/` (numbered after the last one, before `999-boot.js`), and **existing functions are extended by reassignment**: `(function(){var r0=render;render=function(){r0.apply(this,arguments);/*extra*/}})()`. Hooked so far: render, commit, snapshot, applyIntent, nextPhase, doMove, moveTo, startBattles, watchBattles, pickBar, drawTokens… Follow the pattern; if you must change original behaviour, edit in place (e.g. watchTraps was edited in place).
- CSS: append to `src/css/020-turn-ui.css`.
- **Name collisions are silent bugs** (everything shares one IIFE scope; a later declaration replaces an earlier one): `npm run lint` fails on a new duplicate top-level name.
- Multiplayer: every state change goes through `perform(intent)` → `applyIntent(seat,intent)` + `commit()`; guests send intents to the host and receive `snapshot(k)` (per-seat redacted copy, e.g. other players' private picks are nulled). New private/hidden state must be redacted in the snapshot wrapper. `ctl(o)` = does the local player control seat `o`.
- Game state lives in `G` (units, gold, ph, cards, tr, cs, rwin, amokQ, …). Debug hooks: `window.RealmDebug()` → `{NET,perform,applyIntent,G,cells,snapshot,…}`, `RealmSim()` (reach computation), `RealmCards` (library), `RealmKW`, `RealmRoster`.
- localStorage keys: `realm-map20` (saved map), `realm-cards2` (card library; `NEWTXT[...]` migrates old card text), `realm-modes`, `cc-batch`.
- Respect `prefers-reduced-motion`; animations are skipped under it.

## Where we left off
Last completed request: **card space picking (904-card-space-pick.js: pulse/dim, banner with Cancel + Esc, reasons, confirm popup at the space, hand stays visible, Banish/Misdirection pick on the map) and the battle arena (905-battle-arena.js: themed box in the middle of the map, glide-in lanes, dice/hits inside it, round menu in it, retreat roll with modifiers via G.rtroll; retreat/reinforce/hit picks close it)**. Before that: **host can concede (and neutral guards no longer claim land), battle summary 2s, alliance offers cost 10g**. Before that: **twelve changes (alliance offers cost 5g, concede + spectators + Auto lock-in in 903-lockin-concede-spectate.js, hidden-reason popup 901, damage inset 902, dungeon reward queued behind combat, illusions pop at their own combat, summary fixed 3s, collapsible Players card, join into switched-off kingdoms)**. Before that: **four bug fixes (one combined castle capture animation, betrayal now holds units until Combat, animation memory reset + busy watchdog in 900-anim-reliability.js, repeat battles/rounds replay)**. Before that: **final standings rank by capitals first only when Capital capture is the only win condition, and the castle browser-tab icon for the standalone site**. Before that: **The Archmage replaces the Lich (school picked in the Income phase: Necromancy, Divination, Evocation, Abjuration; module 899-archmage.js) and the changelog entries shortened to about 100 characters**. Before that: **nine card changes (dice on the card popup, hand value tags, grey sunk cards under Eclipse/Retrograde, Trade Embargo to Draw, Preemptive strike/Flanking maneuvers like Onslaught, Treasure Broker pays the victim 10g, Celestial Alignment draws, Stargazing bonus copy, No deck = Treasure hand space + opening Treasure)**. Before that: **seven more changes (dice layout inside the camera view, Storm surge text, Players card in the Game tab with a Messages dropdown, remembered player name, Durable = more than 1 HP, base income 15 / homeland +5, camera zoom on any damage)**. Before that: **seven changes (dungeon reward right away with camera, wormhole priority, battles declared in every phase, subphase in the phase popup, Plan split of the unplanned rest and path count, unit count by HP, waiting reinforcements stop next to the battle)**. Before that: bug batch (opening hand with buff, dungeon with no survivors, Touch of Death HP, battle popup for both sides, Airship boarding on land, space-by-space moves with storm surge on every space, star-card damage timing, Arcane sight picks, King of the hill position)**. Before that: wording rules apply to all new content (CLAUDE.md rule, WORDING.md checklist, tests t96/t97/t98)**. Before that: standardised wording everywhere, Codex-style Customise rules panel with the Catch-up tab (income, draws, home defence, leader bounty)**. Before that: eight polish changes (glide after zoom, illusion pop, town spread over homeland, colour-based region drawings, shaped dice boxes, storm surge pulse, stone road hammers, 3+3 nature animations)**. Before that: Master's Order (Forge deck) now = pay 10g, look at top 5 Treasure cards (private to the player), take 1; the rest stay in order** (like Omen's pick UI; `C.mso[k]`, intents `msopick`/`doMsoPick`, bar in `pickBar`). Full suite passed and it was published. Nothing is half-done. See docs/CHANGELOG.md for the session's changes and docs/KNOWN-ISSUES.md for open items.

## Claude.ai artifact copies (only relevant if working from claude.ai)
Game: https://claude.ai/artifact/3oEj2GNwcQWZEnhJU4AFcv · Capital evolutions page: https://claude.ai/artifact/R5UFGx1gsrzzV8nwUEcA5e · Animations page: https://claude.ai/artifact/1wyExgmFgdJy4KHLAwyk4n. In Claude Code, GitHub Pages is the deploy target.
