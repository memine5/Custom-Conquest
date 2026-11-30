# Workflow & testing

## Test layers
- `test/t1..t70.js` (jsdom, fast): load the assembled game (`test/lib.js` → `build/realm-map.html`), call `RealmDebug()` (`G`, `perform`, `applyIntent`, `cells`) to set up state and assert. Typical helpers: `A(seat,intent)`, `add(def,at,owner)` to place units, `ok(cond,msg)`; failures print `FAIL`, final `fails N`. Many cover individual cards of each deck.
- `test/net/*.js` (Playwright, 2 pages = host + guest): `harness.js` exports `setup`, `nextPh`, `toPh`, `info`; loads `dist/index.html` via route `http://cc.test/`, fakes PeerJS (`fakepeer.js`) and d3. Use for anything about phases, lock-in, snapshots/redaction, rendering, screenshots (saved as png in cwd, gitignored). Examples: `t_mso` (Master's Order), `t_cs` (Prep/Strike), `t_rw` (retreat window), `t_amok`, `t_trap2`, `t_path`, `t_dun` (dungeon rewards), `t_boat3`, `t_edge` (map-edge clipping), `t_draw*`, `t_sel*` (select), `t_col*` (colours).
- Run `npm test` (assembles, lints, runs everything in parallel); success = last line `ALL n TESTS PASS`; failures print the test name and its first FAIL lines, full output in `test/out/<name>.log`. `npm test -- t38 t50` runs only those. t38 is flaky (retried once automatically).
- Playwright: if the browser is missing run `npx playwright install chromium`, or point `PW_CHROMIUM` at an installed Chrome/Chromium binary.

## Reproducing user bug reports
Mitch plays online and reports bugs from real sessions. First reproduce in `test/net` with host+guest; if you can't, say so and name the likely causes instead of guessing a fix.

## Deploy
Push to `main` → GitHub Actions builds `dist/index.html` and publishes to Pages. Manual: `npm run build`, then upload `dist/index.html`.
