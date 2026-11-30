# Known issues / open threads
- **Not reproduced**: "unit/space select not working online" and "guest not drawing / skipping the Draw phase" (reported in a real online playtest). Both worked in the 2-browser harness. Likely causes: stale phase hint on the guest, or the battle replay masking the draw. Re-test if Mitch reports again; get a console log from his session.
- t38 is occasionally flaky.
- Strike resolves battles automatically; extended combat (`xc()`) was left as it was.
- Mitch has more event deck / trap card ideas pending — do not implement until he sends the list.
- Codebase is a single 1.1 MB file built by layering wrappers; a future cleanup could split into modules, but only if Mitch asks (risk of regressions; the 100+ tests depend on the current hooks).

## Code health
- `capPos` is declared twice at top level (`110-core.js`: capital position from `cells[].cap`/owned cells; `390-greed-deck-r3.js`: `homeIdx(o)` position). Function hoisting means the **later one wins everywhere**, so the first is effectively dead and callers in the core get the Greed version. Left as is to avoid changing behaviour; listed in `scripts/lint-allow.json`. Decide which is intended before touching it.
- Many core functions are wrapped by reassignment in later modules (`render` ×11, `applyIntent` ×6, `drawTokens`/`loadLib` ×5). Order of wrapping = module filename order; see `docs/MODULES.md`.
