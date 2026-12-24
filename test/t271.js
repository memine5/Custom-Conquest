// Request II: bosses are level 2 targets, guardians level 1
const { JSDOM } = require('jsdom');
let h = require('./lib').html(process.argv[2]);
let fails = 0;
const ok = (c, m) => {
  if (!c) {
    fails++;
    console.log('FAIL', m);
  } else console.log('ok', m);
};
(async () => {
  try {
    const w = new JSDOM(h, { runScripts: 'dangerously', url: 'http://localhost/', pretendToBeVisual: true }).window;
    await new Promise((r) => setTimeout(r, 200));
    w.matchMedia = w.matchMedia || (() => ({ matches: false, addListener() {}, addEventListener() {} }));
    w.document.getElementById('m-local').click();
    for (let i = 0; i < 4; i++)
      w.document.querySelectorAll('#lobby .rdy').forEach((b) => {
        if (!b.hidden && b.getAttribute('aria-pressed') !== 'true') b.click();
      });
    w.document.getElementById('l-start').click();
    const k = w.document.querySelector('#intro .iskip');
    if (k) k.click();
    const G = () => w.RealmDebug().G,
      K = w.RealmBossKw,
      pool = w.RealmBosses.pool;
    ok(
      pool.every((b) => K.defOf(b.id).lvl === 2),
      'every boss is level 2',
    );
    ok(K.defOf('guardian').lvl === 1, 'guardians are level 1');
    const n = w.RealmDebug().cells.findIndex((c) => !c.sea && !c.dungeon);
    const mk = (def, owner) => {
      const u = { id: G().nid++, def, owner, at: n, hp: 5, left: 0 };
      G().units.push(u);
      return u;
    };
    G().units = [];
    const src = mk('foot', 1),
      boss = mk(pool[0].id, 9),
      high = mk(['dragon', 'airship', 'hydra', 'storm', 'ship', 'siege', 'wizard'].find((id) => (K.defOf(id) || {}).lvl === 3), 9);
    const b = { at: n, att: { 1: 1 } };
    const ids = () => K.okT(b, src).map((u) => u.id);
    const lv = K.defOf(high.def).lvl;
    ok(lv === 3, 'the comparison unit is level 3 (' + lv + ')');
    ok(ids().includes(boss.id) && !ids().includes(high.id), 'a boss is reached before level 3 units');
    const low = mk('foot', 9);
    ok(ids().includes(low.id) && !ids().includes(boss.id), 'level 1 units are reached before a boss');
  } catch (e) {
    fails++;
    console.log('FAIL', e.stack);
  }
  console.log(fails ? fails + ' FAILS' : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})();
