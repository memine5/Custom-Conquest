/* ===== Coins that fly (Request JA) =====
   At Income (G.fx.incn goes up each time gold is paid, 110) coins fly from the regions you hold and your capital to your gold
   counter. 290 calls coinFly(k, a, b) instead of its own number roll; the counter shows the old number plus what has landed
   (COIN.show, written again after every redraw). The coins are a few HTML dots above the page that only move and fade. */
var COIN = { inc: null, k: 0, show: 0, to: 0, end: 0, n: 0, runs: 0 };
function coinMax() {
  var l = fxLevel();
  return mobOn() ? (l > 0 ? 6 : 0) : l === 2 ? 12 : l === 1 ? 6 : 0;
}
/* true once per payment, for the player this screen shows */
function coinIncome() {
  var n = (G.fx && G.fx.incn) || 0,
    was = COIN.inc;
  COIN.inc = n;
  return was !== null && n > was;
}
/* the spaces the coins start from: the capital first, then every region that pays */
function coinFrom(k) {
  var out = [],
    h = homeIdx(k);
  if (h >= 0) out.push(h);
  regs.forEach(function (g, r) {
    if (g.cells.length && !g.cells.includes(h) && holdsR(r, k)) out.push(cells[g.badge] ? g.badge : g.cells[0]);
  });
  return out;
}
function coinChip(k) {
  return document.querySelectorAll("#hud .chip2")[actSeats().indexOf(k)];
}
function coinPaint() {
  if (!COIN.k) return;
  if (performance.now() >= COIN.end || !G) {
    COIN.k = 0;
    return;
  }
  var ch = coinChip(COIN.k),
    t = ch && ch.childNodes[1];
  if (t && t.nodeType === 3 && /g$/.test(t.data)) t.data = COIN.show + "g";
}
/* how long until the first coin lands (0 = no coins under way) */
function coinLead() {
  return COIN.k && performance.now() < COIN.end ? COIN.lead : 0;
}
function coinFly(k, a, b) {
  var chip = coinChip(k),
    max = coinMax(),
    map = document.getElementById("map");
  if (k !== acting || b <= a || !max || !chip || !map || document.body.classList.contains("inarena") || document.hidden) return false;
  var src = coinFrom(k),
    cr = chip.getBoundingClientRect(),
    mr = map.parentNode.getBoundingClientRect();
  if (!src.length || !cr.width || !mr.width || cr.right < 0 || cr.left > VPS.w) return false;
  if (!fxSlot(1500, 2)) return false;
  src = src.slice(0, max);
  /* measured once, all together */
  var P = src.map(function (n) {
    var r = cells[n].g ? cells[n].g.getBoundingClientRect() : mr;
    return [
      Math.max(mr.left + 12, Math.min(mr.right - 12, r.left + r.width / 2)),
      Math.max(mr.top + 12, Math.min(mr.bottom - 12, r.top + r.height / 2)),
    ];
  });
  var n = Math.max(src.length, Math.min(max, Math.ceil((b - a) / 3))),
    K = gqK(),
    box = document.createElement("div"),
    tx = Math.max(10, Math.min(VPS.w - 10, cr.left + 18)),
    ty = cr.top + cr.height / 2,
    DUR = 780,
    GAP = 55;
  box.className = "coinfly";
  box.setAttribute("aria-hidden", "true");
  document.body.appendChild(box);
  var T0 = performance.now();
  COIN.k = k;
  COIN.show = a;
  COIN.to = b;
  COIN.lead = DUR * K;
  COIN.end = T0 + (DUR + GAP * (n - 1)) * K;
  COIN.n = n;
  COIN.runs++;
  var run = COIN.runs;
  for (var i = 0; i < n; i++) {
    var p = P[i % P.length],
      c = document.createElement("i"),
      j = Math.floor(i / P.length) * 9,
      sx = p[0] + (i % 2 ? j : -j),
      sy = p[1];
    box.appendChild(c);
    c.animate(
      [
        { opacity: 0, transform: "translate(" + sx + "px," + sy + "px) scale(.3)", easing: "ease-out" },
        { opacity: 1, transform: "translate(" + sx + "px," + (sy - 26) + "px) scale(1.15)", offset: 0.25, easing: "cubic-bezier(.5,0,.8,.6)" },
        { opacity: 1, transform: "translate(" + tx + "px," + ty + "px) scale(.7)" },
      ],
      { duration: DUR, delay: i * GAP, fill: "backwards" },
    ).onfinish = function (e) {
      if (e && e.target && e.target.effect && e.target.effect.target) e.target.effect.target.remove();
    };
    setTimeout(
      function (q) {
        if (run !== COIN.runs) return;
        COIN.show = q === n ? b : Math.round(a + ((b - a) * q) / n);
        if (q === n) {
          var x = coinChip(k),
            t = x && x.childNodes[1];
          COIN.k = 0;
          /* the last coin: the real number, whatever has happened to the gold since */
          if (t && t.nodeType === 3 && /g$/.test(t.data) && G && G.gold) t.data = coinReal(k) + "g";
          if (x) polFloat(x, "+" + (b - a) + "g", true);
        } else coinPaint();
      },
      (DUR + i * GAP) * K,
      i + 1,
    );
  }
  polKill(box, (DUR + GAP * n) * K + 200);
  return true;
}
/* the number on the counter without coins: the last one a redraw wrote */
function coinReal(k) {
  return COIN.real && COIN.real[k] !== undefined ? COIN.real[k] : G.gold[k];
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      if (COIN.k) {
        /* what the redraw wrote is the real number (rewards still held back are already taken off) */
        var ch = coinChip(COIN.k),
          t = ch && ch.childNodes[1],
          v = t && t.nodeType === 3 ? parseInt(t.data, 10) : NaN;
        COIN.real = {};
        if (!isNaN(v)) COIN.real[COIN.k] = v;
        coinPaint();
      }
    } catch (e) {}
    return r;
  };
})();
window.RealmCoins = { st: COIN, fly: coinFly, from: coinFrom, max: coinMax, lead: coinLead };
