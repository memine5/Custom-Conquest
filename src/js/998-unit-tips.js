/* ===== Unit popups show what the unit really has: Treasure options, Forge equipment, Trophy cards, tempering ===== */
/* uTipDef(u, d) copies the roster entry d and applies every change of unit u (a real unit, or a pretend {def, owner, id: -1}
   for the buy buttons): keywords gained (with a source tag) or lost, HP and move, and extra lines for rule changes */
function tipSrc(u, n) {
  if (tGrant(u, n)) return "Treasure";
  if (u.fkw && u.fkw.indexOf(n) >= 0) return "Forge";
  if (u.gk === n) return "Guardian";
  if (u.rf && u.rf.indexOf(n) >= 0) return "Reforge";
  if (n === "tough" && u.owner && typeof trophyHas === "function" && trophyHas(u.owner, "stone")) return "Trophy";
  return "";
}
function uTipDef(u, d) {
  if (!u || !d || u.dice || !G || !d.kw || u.def !== d.id) return d;
  var o = {};
  for (var q in d) o[q] = d[q];
  var oc = CTX,
    kws = window.RealmKW ? window.RealmKW() : [],
    sil = !!(u.st && hasSt(u, "Silenced"));
  CTX = null;
  try {
    var out = [],
      boss = !!u.bd,
      base = def(u.def) || d;
    d.kw.forEach(function (k) {
      var n = k.n.toLowerCase();
      /* a boss has lines that are no keywords (Outnumbered, Shield, Behaviour): they always stay */
      if (!sil && !/^durable$/i.test(k.n) && !kw(u, n) && !(boss && !hasKw(base, n))) return;
      out.push(k);
    });
    kws.forEach(function (t) {
      var n = t[0].toLowerCase();
      if (!hasKw(d, n) && kw(u, n)) out.push({ n: t[0], d: t[1], src: tipSrc(u, n) });
    });
    o.kw = out;
    var real = u.id >= 0 && u.hp !== undefined;
    o.hp = boss && real ? maxHp(u) : d.hp + (real ? maxHp(u) - base.hp : tbOf(u));
    if (d.move > 0 && !u.hb && !(u.id >= 0 && u.def === "chimera")) o.move = d.move + (mvOf(u) - base.move);
    var inf = [];
    TDEF.forEach(function (c) {
      if (c.un === tType(u) && !c.kw && tU(u, c.k)) inf.push({ ic: "\ud83d\udcb0", n: c.n, t: c.t });
    });
    if (typeof foOn === "function" && u.id >= 0)
      foOn(u).forEach(function (a) {
        var c = cardById(a.c);
        if (c) inf.push({ ic: foIcon(a.c), n: c.name, t: c.text });
      });
    o.inf = inf;
  } finally {
    CTX = oc;
  }
  return o;
}
function uTipBuy(d) {
  return uTipDef({ id: -1, def: d.id, owner: acting }, d);
}
window.RealmUnitTips = { uTipDef: uTipDef, uTipBuy: uTipBuy, unitTip: unitTip };
