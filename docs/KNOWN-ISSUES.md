# Known issues / open threads
- **Not reproduced**: "unit/space select not working online" and "guest not drawing / skipping the Draw phase" (reported in a real online playtest). Both worked in the 2-browser harness. Likely causes: stale phase hint on the guest, or the battle replay masking the draw. Re-test if Mitch reports again; get a console log from his session.
- t38 is occasionally flaky.
- Strike resolves battles automatically; extended combat (`xc()`) was left as it was.
- Mitch has more event deck / trap card ideas pending — do not implement until he sends the list.
- Codebase is a single 1.1 MB file built by layering wrappers; a future cleanup could split into modules, but only if Mitch asks (risk of regressions; the 100+ tests depend on the current hooks).

## Code health
- Many core functions are wrapped by reassignment in later modules (`render` ×11, `applyIntent` ×6, `drawTokens`/`loadLib` ×5). Order of wrapping = module filename order; see `docs/MODULES.md`.
- Browser tests `test/net/t_trap.js` and `t_trap2.js` are intermittent (sometimes time out or fail, sometimes pass), also on the version before the module split. Rerun before investigating; if one keeps failing, check whether it's a real trap bug.
- **Storm Surge vs large armies** (reported in playtest): could not reproduce. Tried armies of 3-150 units entering next to a Storm-surge castle (Razorwire), fleets next to a Storm-surge warship, in the logic tests and in a real browser with animations; the surge rolls once per surge unit, hits land, no errors. Need: what happened (nothing, an error, a freeze?), which unit had Storm surge, and the army/boat types.
- **Bountiful Harvest paying too much** (reported in playtest): could not reproduce. The card pays 2g per region where every space is yours, which is stricter than normal income (income also counts shared spaces). Need an example: turn, regions held, gold before/after.
