# Custom Conquest — project context for Claude Code

A digital, Conquest-of-Nerath-style board game for **Mitch** (who also designs Daggerheart RPG content). Players: 2–4, simultaneous turns, local/sandbox or **peer-to-peer online** (PeerJS, host-authoritative). Ships as **one self-contained HTML file** (`src/realm-map.html`, ~1.1 MB, ~5,500 lines, one big IIFE of vanilla JS + d3 + SVG). Mitch's rules PDFs ("Custom Conquest" + a keyword PDF) are the source of truth for game rules; he iterates by sending bug lists / feature requests.

## Working agreements (Mitch's standing preferences)
- **Don't ask permission to publish/deploy changes — just update.** Reply briefly (what changed, one or two sentences). Mention a list only when it helps.
- Don't code speculative features. When he says "not yet" (e.g. card ideas he is still designing), only discuss.
- Ask for clarification only when the request is truly ambiguous or expensive to redo; otherwise pick the sensible reading and say which.
- He tests by playing online with friends and reports bugs in batches; always try to reproduce with the test harness before fixing, and say plainly if you cannot reproduce.

## Layout
```
src/realm-map.html      THE game (edit this; never edit dist/)
scripts/build.js        html-minifier-terser minify (src -> dist/realm-map.min.html)
scripts/ship.sh         build + online build: dist/index.html (adds PeerJS script, title "Custom Conquest") -> deploy to GitHub Pages
scripts/runall.sh       runs all test/t*.js in parallel, prints failures
test/t1..t70*.js        jsdom logic tests (RealmDebug()/RealmSim() hooks)
test/net/               Playwright 2-browser online tests + harness.js + fakepeer.js (in-memory PeerJS stand-in)
docs/                   ARCHITECTURE, GAME-DESIGN, WORKFLOW, CHANGELOG, KNOWN-ISSUES (+ capital-evolutions.html / deck-draws.html preview pages)
.github/workflows/pages.yml   deploys dist/index.html to GitHub Pages on push to main
```

## Setup / commands
```
npm install                      # d3, jsdom, html-minifier-terser, playwright (+ `npx playwright install chromium`)
npm run build                    # = bash scripts/ship.sh  -> dist/index.html
npm test                         # = bash scripts/runall.sh; prints only non-zero exits; "DONE" alone = all pass
cd test/net && node t_mso.js     # a single browser/online test (needs dist/index.html built first)
```
Tests that use jsdom load `src/realm-map.html` directly, with d3 inlined from `node_modules`. Net tests load `dist/index.html` and replace unpkg/cdnjs with local fakes. **t38 is occasionally flaky** — rerun before investigating.

## Definition of done for any change
1. Edit `src/realm-map.html`. 2. `node --check` the extracted script if you did a big edit. 3. `npm run build`. 4. Add/extend a test (jsdom `test/tNN.js` for logic, `test/net/t_*.js` for online/UI). 5. `npm test` → only `DONE`. 6. Deploy (push to main → Pages) — no need to ask.

## Code conventions that matter (read docs/ARCHITECTURE.md for the full picture)
- **Append-only, wrapper style.** The file grew by layers: new features are added in blocks placed just before `initTurnUI();try{document.getElementById("sbmenu")` near the end of the main script, and **existing functions are extended by reassignment**: `(function(){var r0=render;render=function(){r0.apply(this,arguments);/*extra*/}})()`. Hooked so far: render, commit, snapshot, applyIntent, nextPhase, doMove, moveTo, startBattles, watchBattles, pickBar, drawTokens… Follow the pattern; if you must change original behaviour, edit in place (e.g. watchTraps was edited in place).
- CSS: append before the last `</style>`.
- **Name collisions are silent bugs** (everything shares one IIFE scope): a later `capOf` once overrode the transport-capacity `capOf`; the later one was renamed `capPos`. grep before naming helpers.
- Multiplayer: every state change goes through `perform(intent)` → `applyIntent(seat,intent)` + `commit()`; guests send intents to the host and receive `snapshot(k)` (per-seat redacted copy, e.g. other players' private picks are nulled). New private/hidden state must be redacted in the snapshot wrapper. `ctl(o)` = does the local player control seat `o`.
- Game state lives in `G` (units, gold, ph, cards, tr, cs, rwin, amokQ, …). Debug hooks: `window.RealmDebug()` → `{NET,perform,applyIntent,G,cells,snapshot,…}`, `RealmSim()` (reach computation), `RealmCards` (library), `RealmKW`, `RealmRoster`.
- localStorage keys: `realm-map20` (saved map), `realm-cards2` (card library; `NEWTXT[...]` migrates old card text), `realm-modes`, `cc-batch`.
- Respect `prefers-reduced-motion`; animations are skipped under it.

## Where we left off
Last completed request: **Master's Order (Forge deck) now = pay 10g, look at top 5 Treasure cards (private to the player), take 1; the rest stay in order** (like Omen's pick UI; `C.mso[k]`, intents `msopick`/`doMsoPick`, bar in `pickBar`). Full suite passed and it was published. Nothing is half-done. See docs/CHANGELOG.md for the session's changes and docs/KNOWN-ISSUES.md for open items.

## Claude.ai artifact copies (only relevant if working from claude.ai)
Game: https://claude.ai/artifact/3oEj2GNwcQWZEnhJU4AFcv · Capital evolutions page: https://claude.ai/artifact/R5UFGx1gsrzzV8nwUEcA5e · Animations page: https://claude.ai/artifact/1wyExgmFgdJy4KHLAwyk4n. In Claude Code, GitHub Pages is the deploy target.
