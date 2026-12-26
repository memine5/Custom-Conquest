# Known issues / open threads
- **Not reproduced**: "unit/space select not working online" and "guest not drawing / skipping the Draw phase" (reported in a real online playtest). Both worked in the 2-browser harness. Likely causes: stale phase hint on the guest, or the battle replay masking the draw. Re-test if Mitch reports again; get a console log from his session.
- t38 is occasionally flaky.
- Strike resolves battles automatically; extended combat (`xc()`) was left as it was.
- Mitch has more event deck / trap card ideas pending — do not implement until he sends the list.
- Codebase is a single 1.1 MB file built by layering wrappers; a future cleanup could split into modules, but only if Mitch asks (risk of regressions; the 100+ tests depend on the current hooks).

## Code health
- Many core functions are wrapped by reassignment in later modules (`render` ×11, `applyIntent` ×6, `drawTokens`/`loadLib` ×5). Order of wrapping = module filename order; see `docs/MODULES.md`.
- Browser tests `test/net/t_trap.js` and `t_trap2.js` are intermittent (sometimes time out or fail, sometimes pass), also on the version before the module split. Rerun before investigating; if one keeps failing, check whether it's a real trap bug.
- **Storm Surge slowness** (reported in playtest: ~5 minutes): was one separate roll + animation per surging unit. Fixed: all surging units now roll in one burst (one animation, one log line per player); attacks outside battles show at most 6 hits one by one. Timing test: test/net/t_surgespeed.js. The earlier "breaks against large armies" report was this slowness; no wrong results were ever found.
- **Bountiful Harvest paying too much** (reported in playtest): could not reproduce. The card pays 2g per region where every space is yours, which is stricter than normal income (income also counts shared spaces). Need an example: turn, regions held, gold before/after.

- **Endless battle (rule needed):** when no unit on either side can roll the 6 needed to hit (for example only d6 units and both sides at -1), the battle never ends. People can retreat; bots do not. Waiting for Mitch's choice of how such a battle ends. Seen once in about 170 bot games.
