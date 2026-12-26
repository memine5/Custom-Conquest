/* ===== Boss popups (Request JI): what a Worldbound or home boss has, does and gives =====
   The last bossTipDef wrapper. It adds two blocks that unitTip (110) draws: `o.wb` (gold edge, right under the stats) and `o.rwd`
   (Reward). An illusory copy (u.ph) shows what the real boss shows, so the popup never tells them apart. Gold comes from bossGold
   (998-world-bosses), which also pays the reward. tipOn asks for the text when the popup opens, so it is never older than the game. */
var BTMODE = {
  roam: "Roams its homeland.",
  guard: "Guards the middle of its homeland.",
  hold: "Holds its position.",
};
function btNow(L, u) {
  if (L.home) {
    if (!isSeat(L.k) || !(L.k === acting || allied(acting, L.k))) return "";
    if (u.bkm === "chase" && isSeat(u.bkt)) return "Chases " + F[u.bkt].name + ".";
    return u.bkh ? "Walks back to its homeland." : BTMODE[u.bkm || "roam"] || "";
  }
  if (u.ch) return "Chases " + F[u.ch].name + (isSeat(L.css) ? ", sent by " + F[L.css].name : "") + ". It doesn\u2019t heal until it is back in its lair.";
  if (u.home) return "Walks back to its lair. It doesn\u2019t heal on the way.";
  return "Stays in its lair in the middle of the map.";
}
function btBound(L, u) {
  var w = BOSSWB[BOSSPOOL[L.bi].dk],
    r = [];
  if (w) r.push({ n: w[0], d: w[2] });
  if (L.big)
    r.push({ n: "Stronger", d: "Double HP and half again as many dice." }, { n: "Sea and fog", d: "It crosses sea spaces, and everyone sees it through fog." });
  var g = [];
  if (u.bfx) g.push("+" + u.bfx + " max HP from Bloodfeast");
  if (u.rf && u.rf.length)
    g.push(
      "keywords from Reforge: " +
        chKws()
          .filter(function (z) { return u.rf.indexOf(z.n) >= 0; })
          .map(function (z) { return z.t; })
          .join(", "),
    );
  if (u.sv) g.push("+" + u.sv + (u.sv === 1 ? " die" : " dice") + " on its next attack");
  if (g.length) r.push({ n: "Gained so far", d: g.join(", ").replace(/^k/, "K") + "." });
  var now = btNow(L, u);
  if (now) r.push({ n: "Now", d: now });
  return r;
}
function btTrophy(dk) {
  var q = trophyHolder(dk),
    T = TROPHY[dk];
  return { n: T.n, d: T.t + " Held by: " + (q ? F[q].name : "nobody") + "." };
}
/* the winner gets the Trophy card of their own deck: shown for the player who looks */
function btOwnTrophy() {
  var C = ensureCards(),
    dk = C && C.deck ? C.deck[acting] : "";
  if (!TROPHY[dk]) return { n: "A random Trophy card", d: "Your deck has none of its own." };
  var t = btTrophy(dk);
  return { n: "The Trophy card of your deck", d: t.n + ". " + t.d };
}
function btReward(L) {
  if (L.home) return [{ n: "None", d: "The kingdom it belongs to is out when it falls." }];
  if (L.dd !== undefined) return [{ n: "None", d: "Beating it opens the way to floor 4." }];
  var r = [{ n: bossGold(L) + "g", d: "Grows every 5 turns." }];
  if (L.tr) r.push({ n: "+" + L.tr + "g", d: "Tribute it has taken so far." });
  if (G.elites) r.push({ n: "1 artifact", d: "Only if you have no artifact and no elite unit." });
  if (mlEarly()) r.push({ n: "1 card", d: "From Milestone effects, until turn 10." });
  if (!L.big) r.push(btTrophy(BOSSPOOL[L.bi].dk));
  else if (L.chs) r.push({ n: "No Trophy card", d: "It gives none while it chases a player." });
  else {
    r.push(btOwnTrophy());
    r.push({ n: "The next chase", d: "The winner picks a player that the boss marches on." });
  }
  return r;
}
(function () {
  var b0 = bossTipDef;
  bossTipDef = function (u, d) {
    var o = b0.apply(this, arguments);
    try {
      if (!o || !u || !u.bd || !G) return o;
      if (u.def === DDFG) {
        var fg = G.dd && G.dd.fg;
        if (!fg || u.owner !== 9) return o;
        return Object.assign({}, o, {
          rwd: fg.st === "walk" ? [{ n: "100g", d: "Doesn\u2019t grow." }, btOwnTrophy()] : [{ n: "The First Guardian", d: "He joins the army of the player who beats him in his dungeon." }],
        });
      }
      var L = isBoss(u) && u.lair !== undefined && G.bs ? G.bs.lairs[u.lair] : null;
      if (!L) return o;
      var real = (u.ph && bossUnit(L)) || u,
        add = { rwd: btReward(L) };
      if (L.big || L.home) add.wb = btBound(L, real);
      return Object.assign({}, o, add);
    } catch (e) {
      return o;
    }
  };
})();
/* draws one block; `rows` = [{n, d}] */
function bossTipBlock(t, cls, title, rows) {
  if (!rows || !rows.length) return;
  var b = mk("div", null, "btblk " + cls);
  b.appendChild(mk("div", title, "bth"));
  rows.forEach(function (x) {
    var p = mk("p", null, "kwl");
    p.appendChild(mk("b", x.n));
    p.appendChild(mk("span", ": " + x.d));
    b.appendChild(p);
  });
  t.appendChild(b);
}
/* a popup taller than the window: the wheel scrolls it on a PC, a finger on a phone (CSS .tall) */
document.addEventListener(
  "wheel",
  function (e) {
    var t = document.getElementById("utip");
    if (!t || t.hidden || !t.classList.contains("tall")) return;
    t.scrollTop += e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    e.preventDefault();
    e.stopPropagation();
  },
  { capture: true, passive: false },
);
window.RealmBossTips = { tip: function (u) { return uTipDef(u, bossTipDef(u, def(u.def))); }, reward: btReward, gold: bossGold };
