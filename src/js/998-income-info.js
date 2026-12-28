/* ===== Where your income comes from (Request JA) =====
   A click on a gold counter opens #incbox: incParts(k) lists the parts incomeBase / income add up (110, 210, 540, 895, 899 and the 998
   wrappers). Whatever is not listed becomes "Other effects", so the lines always add up to what Income pays. Another player's box only
   shows what everyone can see: base, and the regions when there is no Fog of war; the rest is one line. */
var INCB = { k: 0 };
function incParts(k) {
  var P = [],
    open = ctl(k) && k === acting,
    see = open || !fogOn(),
    own = 0,
    core = 0,
    sum = 0,
    f = G.fx || {};
  function add(t, v, lbl) {
    if (!v) return;
    P.push({ t: t, v: v, lbl: lbl || "" });
    sum += v;
  }
  var total = income(k),
    pay = total,
    crash = f.crash === G.turn ? Math.floor(total * 0.9) - total : 0,
    cu = cuOn("cu1") ? cuScale(cuBehind(cuSnap(), k), G.catchup.cu1n || 5) : 0;
  pay += crash + cu;
  if (isOff(k)) return { total: 0, parts: [], open: open };
  add("Base", RULES.base);
  if (see) {
    cells.forEach(function (c, n) {
      if (ownC(c, k) && !(crOn() && crCor(n))) own++;
    });
    add(own + " spaces", own * RULES.perSpace);
    if (!(f.locust && f.locust.t === G.turn && f.locust.q === k))
      regs.forEach(function (g, r) {
        if (!g.cells.length || !holdsR(r, k)) return;
        var b = cells[g.badge] || cells[g.cells[0]],
          cap = g.cells.some(function (n) { return cells[n].cap === k; });
        add(cap ? "Homeland" : (TER[b.t] ? TER[b.t].l + ", " : "") + (b.name || "region"), open ? rgnBonus(r, k) : g.bonus, "rg");
      });
  }
  if (open) {
    var U = function (fn) {
        return G.units.filter(function (u) { return u.owner === k && !u.dead && fn(u); }).length;
      },
      cit = 5 * U(function (u) { return hasKw(def(u.def), "the citadel"); });
    add("Treasure cards", (tHas(k, "inc10") ? 10 : 0) + dungeonInc(k));
    add("Citadel", cit);
    core = sum;
    var cp = cells.filter(function (c) { return c.cap === k; })[0];
    if (cp && !ownC(cp, k)) add("Capital lost, half income", Math.floor(core / 2) - core);
    /* everything a wrapper adds on top is measured by the part it reads */
    if (tcOn(k, "regsp")) add("Land tax", own);
    if (G.foA && G.foA.length) add("Crowns", 2 * U(function (u) { return !u.cd && foHas(u, FO_CROWN); }));
    if (archmages(k).some(function (a) { return a.el === "div"; })) add("Archmage, Divination", 5);
    if (G.bfx) {
      add("Flower fields", bfxGroups(k, "moor"));
      add("Desert", -bfxGroups(k, "desert"));
      add("Orchards", cells.filter(function (c, n) { return bfxAt(n) === "orchard" && ownC(c, k); }).length);
    }
    if (f.famine === G.turn) add("Famine", -sum);
    else {
      add("Wither", -((f.wither && f.wither[k]) || 0));
      add("Expenses", -((f.expd && f.expd[k]) || 0));
    }
    if (crOn() && crLives("hunger")) {
      var hv = (total - (crBroke("hunger") ? 10 : 0)) / 0.9;
      add("Heart of Hunger", Math.floor(hv * 0.9) - Math.ceil(hv));
    }
    add("Heart of Hunger broken", crOn() && crBroke("hunger") ? 10 : 0);
    add("Citadel income", 10 * citadels(k).length);
    add("Nebula stars", f.nb ? nbIncome(k) : 0);
  }
  add(open ? "Other effects" : "Treasure, units and cards", total - sum);
  add("Market crash", crash);
  add("Catch-up", cu);
  return { total: pay, parts: P, open: open };
}
function incClose() {
  var b = document.getElementById("incbox");
  if (b) b.remove();
  INCB.k = 0;
}
function incOpen(k) {
  var old = document.getElementById("incbox");
  if (old) old.remove();
  INCB.k = k;
  var I = incParts(k),
    b = mk("div", null, "incbox"),
    h = mk("h3", ctl(k) && k === acting ? "Your next income" : F[k].name + ", next income");
  b.id = "incbox";
  b.setAttribute("role", "dialog");
  b.setAttribute("aria-label", "Income");
  b.appendChild(h);
  I.parts.forEach(function (p) {
    var r = mk("div", null, "incr" + (p.v < 0 ? " neg" : "") + (p.lbl ? " " + p.lbl : ""));
    r.appendChild(mk("span", p.t));
    r.appendChild(mk("b", (p.v > 0 ? "+" : "−") + Math.abs(p.v) + "g"));
    b.appendChild(r);
  });
  var t = mk("div", null, "incr tot");
  t.appendChild(mk("span", "Total"));
  t.appendChild(mk("b", "+" + I.total + "g"));
  b.appendChild(t);
  document.body.appendChild(b);
  var c = coinChip(k),
    r = c ? c.getBoundingClientRect() : { left: 8, bottom: 40, right: 8, top: 0 },
    top = document.querySelector(".top"),
    y = r.bottom + 6;
  if (mobOn() && top) y = Math.max(y, top.getBoundingClientRect().bottom + 4);
  var w = b.offsetWidth,
    hh = b.offsetHeight;
  if (y + hh > innerHeight - 8) y = Math.max(8, innerHeight - 8 - hh);
  b.style.left = Math.round(Math.max(8, Math.min(innerWidth - w - 8, r.left))) + "px";
  b.style.top = Math.round(y) + "px";
}
document.addEventListener("click", function (e) {
  if (!e.target || !e.target.closest) return;
  var c = e.target.closest("#hud .chip2");
  if (!G) return;
  if (!c) {
    if (INCB.k && !e.target.closest("#incbox")) incClose();
    return;
  }
  var k = actSeats()[Array.prototype.indexOf.call(document.querySelectorAll("#hud .chip2"), c)];
  if (!k || INCB.k === k || G.sandbox) return incClose();
  incOpen(k);
});
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && INCB.k) incClose();
  else if ((e.key === "Enter" || e.key === " ") && e.target && e.target.classList && e.target.classList.contains("chip2")) {
    e.preventDefault();
    e.target.click();
  }
});
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      document.querySelectorAll("#hud .chip2").forEach(function (c) {
        c.tabIndex = 0;
        c.setAttribute("role", "button");
      });
      if (INCB.k) {
        if (!G || UI.screen !== "game" || actSeats().indexOf(INCB.k) < 0) incClose();
        else incOpen(INCB.k);
      }
    } catch (e) {}
    return r;
  };
})();
window.RealmIncome = { parts: incParts, open: incOpen, close: incClose };
