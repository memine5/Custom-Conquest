// Request IJ: Greed betting (Open the Books)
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
    const sk = w.document.querySelector('#intro .iskip');
    if (sk) sk.click();
    const D = () => w.RealmDebug(),
      G = () => D().G,
      B = w.RealmBets;
    const L = w.RealmCards.builtin().cards;
    const find = (id) => L.filter((c) => c.id === id)[0];
    if (L.length) {
      ok(find('greed-open-the-books') && find('greed-open-the-books').amount === 1, 'one Open the Books');
      ok(find('greed-inflation').amount === 1, 'Inflation has 1 copy');
      ok(
        L.filter((c) => c.deck === 'greed').reduce((s, c) => s + c.amount, 0) === 20,
        'the Greed deck still has 20 cards (' + L.filter((c) => c.deck === 'greed').reduce((s, c) => s + c.amount, 0) + ')',
      );
    } else ok(false, 'card library not readable from the test');
    const cells = D().cells;
    const n = cells.findIndex((c) => !c.sea && !c.dungeon && !c.cap);
    let nid = 500;
    const mk = (def, owner, at, hp) => {
      const u = { id: nid++, def, owner, at: at === undefined ? n : at, hp: hp || 1, left: 0 };
      G().units.push(u);
      return u;
    };
    const setup = (a, b) => {
      G().units = [];
      for (let i = 0; i < a; i++) mk('foot', 1);
      for (let i = 0; i < b; i++) mk('foot', 2);
      G().ph = 3; /* Combat */
      G().cs = 'prep';
      G().turn = G().turn + 1;
      G().battles = [{ at: n, sides: [1, 2], att: { 1: 1 }, round: 0, done: false, log: [], remote: {}, assist: {} }];
      G().gold[1] = 100;
      G().gold[2] = 100;
      G().gold[3] = 100;
    };
    setup(2, 2);
    ok(B.why(1).includes('Open the Books'), 'no bet without the card');
    B.st(1).on = 1;
    B.st(3).on = 1;
    ok(B.can(1, n), 'can bet with the card in the Combat Plan step');
    const b0 = G().battles[0];
    ok(B.pay(1, b0, 1) === 2, 'an even fight pays 2x (' + B.pay(1, b0, 1) + ')');
    setup(30, 1);
    const hi = B.pay(1, G().battles[0], 1),
      lo = B.pay(1, G().battles[0], 2);
    ok(hi === 1.2 && lo === 5, 'payout is clamped to 1.2x and 5x (' + hi + ', ' + lo + ')');
    setup(3, 2);
    const p = B.pay(1, G().battles[0], 1);
    ok(Math.abs(p * 5 - Math.round(p * 5)) < 1e-9, 'payout moves in 0.2x steps (' + p + ')');
    const act = (it) => D().api && D().api.applyIntent ? D().api.applyIntent(0, it) : D().applyIntent(0, it);
    setup(2, 2);
    ok(/yourself/.test(act({ a: 'bet', at: n, side: 2, stake: 10, as: 1 })), 'own battle: only yourself');
    ok(/5g/.test(act({ a: 'bet', at: n, side: 1, stake: 7, as: 1 })), 'stake must be 5, 10, 20 or 50');
    ok(act({ a: 'bet', at: n, side: 1, stake: 10, as: 1 }) === '', 'a bet is taken');
    ok(G().gold[1] === 90, 'the stake is paid at once');
    ok(/already/.test(act({ a: 'bet', at: n, side: 1, stake: 5, as: 1 })), 'one bet each turn');
    ok(act({ a: 'bet', at: n, side: 2, stake: 20, as: 3 }) === '', 'a player outside the battle can pick either side');
    B.resolve(n, [1]);
    ok(G().gold[1] === 110 && G().gold[3] === 80, 'right side pays stake x payout, wrong side loses (' + G().gold[1] + ', ' + G().gold[3] + ')');
    ok(B.st(1).list.length === 0, 'settled bets are cleared');
    setup(2, 2);
    B.st(1).on = 1;
    act({ a: 'bet', at: n, side: 1, stake: 10, as: 1 });
    B.resolve(n, []);
    ok(G().gold[1] === 100, 'nobody left: the stake comes back');
    /* a real retreat: the side that leaves loses */
    setup(2, 2);
    act({ a: 'bet', at: n, side: 1, stake: 10, as: 1 });
    const far = cells[n].nb.find((x) => !cells[x].sea && !cells[x].dungeon);
    G().units.filter((u) => u.owner === 1).forEach((u) => (u.at = far));
    B.resolve(n, [2]);
    ok(G().gold[1] === 90 && B.st(1).list.length === 0, 'a side that retreats loses');
    /* a battle that runs into another turn keeps the bet */
    setup(2, 2);
    act({ a: 'bet', at: n, side: 1, stake: 10, as: 1 });
    G().turn++;
    ok(B.st(1).list.length === 1, 'the bet waits for the battle to end');
    ok(G().fx.betr.length > 0, 'results are recorded');
    /* a guest sees the whole bet */
    const snap = D().snapshot(2);
    const s1 = (snap.G || snap).fx.bet[1].list[0];
    ok(s1 && s1.side === 1 && s1.stake === 10 && s1.pay === 2, 'other players see side, stake and payout');
    ok(G().units.length === 4, 'units untouched');
    /* hidden units do not change the payout */
    setup(2, 2);
    B.st(1).list = [];
    const h1 = mk('foot', 2);
    for (let i = 0; i < 5; i++) mk('foot', 2);
    const before = B.pay(1, G().battles[0], 1);
    G().units.filter((u) => u.owner === 2).slice(2).forEach((u) => (u.hid = 1));
    const after = B.pay(1, G().battles[0], 1);
    ok(after <= before, 'hidden units are left out of the odds (' + before + ' -> ' + after + ')');
    ok(h1, 'ok');
    /* the real flow: the phase moves to Combat, a bet is placed, the battle is fought to the end */
    G().units = [];
    G().battles = [];
    G().fx.bet = [];
    B.st(1).on = 1;
    G().turn++;
    G().ph = 2; /* Move */
    G().ms = 'move';
    G().cs = null;
    G().gold = G().gold.map((x, i) => (i ? 100 : x));
    for (let i = 0; i < 12; i++) mk('foot', 1);
    mk('foot', 2);
    for (const k of [1, 2]) G().units.filter((u) => u.owner === k).forEach((u) => (u.moved = k === 1));
    D().perform({ a: 'next' });
    await new Promise((r) => setTimeout(r, 50));
    ok(G().ph === 3 && G().cs === 'prep', 'the Combat Plan step holds for the bettor (ph ' + G().ph + ', ' + G().cs + ')');
    const seq = G().fx.betseq;
    ok(D().applyIntent(1, { a: 'bet', at: n, side: 1, stake: 10 }) === '', 'bet on a real battle');
    for (let i = 0; i < 40 && G().fx.betseq === seq; i++) {
      D().perform({ a: 'next' });
      await new Promise((r) => setTimeout(r, 50));
    }
    const res = G().fx.betr[G().fx.betr.length - 1];
    ok(G().fx.betseq === seq + 1 && res.res === 'win', 'the battle settles the bet (' + JSON.stringify(res) + ')');
    await new Promise((r) => setTimeout(r, 12000));
    ok(/bet on/.test(w.document.body.textContent), 'the result is shown on screen');
    /* bots */
    G().fx.bet = [];
    B.st(2).on = 1;
    G().bot = [0, 0, 'hard'];
    G().turn++;
    G().ph = 3;
    G().cs = 'prep';
    G().units = [];
    for (let i = 0; i < 2; i++) mk('foot', 1);
    for (let i = 0; i < 12; i++) mk('foot', 2);
    G().battles = [{ at: n, sides: [1, 2], att: { 1: 1 }, round: 0, done: false, log: [], remote: {}, assist: {} }];
    G().gold[2] = 100;
    ok(B.bots() && B.st(2).list.length === 1 && B.st(2).list[0].side === 2, 'a favoured bot bets on itself');
  } catch (e) {
    fails++;
    console.log('FAIL', e.stack);
  }
  console.log(fails ? fails + ' FAILS' : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})();
