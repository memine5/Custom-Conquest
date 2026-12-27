/* ===== Corruption, step 1: what players can read about it =====
   A How to play card, Glossary terms, the Codex tab (Hearts, minions, the god) and first game tips of its own. Numbers come from the
   rule tables, so a changed table changes the texts. */
HOWTO.splice(
  HOWTO.findIndex(function (s) {
    return s[0] === "Playing with others";
  }),
  0,
  [
    "Corruption mode",
    "<p class='hwlead'>One to eight players fight together against the Waking God. Pick Corruption when you host or start a game.</p><ul><li>Everyone is allied, sees what the others see and can <b>give gold</b> to a teammate once a turn in the Players card.</li><li><b>Corrupted Hearts</b> spread corruption. The spaces that turn next glow a turn ahead. A region with a corrupted space pays nothing, and nobody can recruit there.</li><li><b>Clean</b> a space by keeping a group on it through two Conquest phases in a row, without enemies there. Breaking a Heart cleans every space within 2 spaces of it.</li><li>Each Heart has a power while it lives and gives the team a gift when it breaks.</li><li>Minions appear on corruption near the Hearts and move when Go starts, right after your plans.</li><li>The <b>god</b> wakes on turn 10, or a turn after the last Heart breaks. It shows its next attack a turn ahead.</li><li>Your team wins when the god dies. It loses when more than half of the capitals have fallen.</li><li>Leave some units at home. An empty capital falls to a single minion.</li></ul><p>The Corruption tab lists every Heart, minion and attack.</p>",
    "🕸️",
  ],
);
GTERMS.push(
  ["Corruption", "A game mode for one to eight players who fight together against the Waking God. The team wins when the god dies and loses when more than half of the capitals have fallen."],
  [
    "Corrupted space",
    "Black land or sea with violet cracks in Corruption mode. A region with a corrupted space pays nothing and nobody can recruit on it, but its owner keeps it. A group that is on it without enemies in two Conquest phases in a row cleans it. Capitals are never corrupted while they stand.",
  ],
  [
    "Corrupted Heart",
    "Corrupts 1 space next to the corruption every turn, has a power while it lives and gives the team a gift when it breaks. It cannot attack, move or heal. A battle against a Heart alone lasts 3 combat rounds a turn.",
  ],
  ["Mana (Corruption)", "What the god’s side buys minions with. It gets 1 mana for each corrupted space every turn, up to 12, 1 more for each broken Heart, and up to 20 once the god walks. Unspent mana is lost."],
  ["Rising dead", "Units of your team that the god’s side destroys on a corrupted space rise there as Shades two turns later at the start of the turn. Cleaning the space stops them. The space shows how many are waiting."],
  [
    "The Waking God",
    "The boss of Corruption mode. It wakes on turn 10, or a turn after the last Heart breaks, and walks 1 space a turn to the nearest capital that stands. It loses at most a third of its HP each turn. Its next attack is shown on the map a turn ahead.",
  ],
);
Object.assign(TIPS, {
  "Cr-Setup": "Spend your starting gold on units at your capital. A Corrupted Heart beats not far from you: click it to see its power.",
  "Cr-Draw": "Glowing spaces turn into corruption next turn. The bar at the top of the map shows the Hearts and what the god will do. Click it for more.",
  "Cr-Move-prep": "Plan an attack on a Heart, or keep a group on a corrupted space to clean it. Leave some units at home.",
  "Cr-Move-go": "Your plans ran, then the minions moved. You can still move units that are left.",
  "Cr-Conquest": "A group that is on a corrupted space in two Conquest phases in a row cleans it.",
  "Cr-Recruit": "Buy units at your castle. In the Players card you can give gold to a teammate once a turn.",
});
function crTab(B) {
  var w = mk("div", null, "rgtab");
  function head(t, d) {
    w.appendChild(mk("h3", t));
    if (d) w.appendChild(mk("p", d, "hint"));
  }
  function card(t, short, txt) {
    var c = mk("div", null, "rgcard"),
      h = mk("h4", t);
    h.style.borderLeftColor = CRCOL;
    c.appendChild(h);
    if (short) c.appendChild(mk("div", short, "rgshort"));
    txt.forEach(function (x) {
      c.appendChild(mk("p", x));
    });
    w.appendChild(c);
  }
  head("🖤 Corrupted Hearts", "One Heart for each player, all of different kinds. HP by team size, from 1 to 8 players: " + CRHHP.slice(1).join(", ") + ".");
  Object.keys(CRKIND).forEach(function (k) {
    var d = CRKIND[k];
    card(d.ic + " " + d.n, "", ["While it lives: " + d.on, "When it breaks: " + d.off]);
  });
  head("🕸️ Minions", "The god’s side buys them with mana. They appear on corruption within 2 spaces of a living Heart or of the god, and move when Go starts.");
  ["cr-shade", "cr-lurker", "cr-watcher", "cr-hulk", "cr-wyrm"].forEach(function (id) {
    var d = CRDEFS[id];
    card(
      d.icon + " " + d.name,
      (CRMANA[id] ? CRMANA[id] + " mana" : "1 free for every 3 corrupted spaces") + " · Level " + d.lvl + " · " + d.hp + " HP · " + d.dmg + " · Move " + d.move,
      (id === "cr-wyrm" ? ["Shown a turn ahead. The first one appears on turn " + CRWYRM + " or later."] : []).concat(
        d.kw.map(function (k) {
          return k.n + ": " + k.d;
        }),
      ),
    );
  });
  var g = CRDEFS["cr-god"];
  head("👁️ The Waking God");
  card(
    g.icon + " " + g.name,
    "Level " + g.lvl + " · " + g.dmg + " · Move " + g.move,
    ["HP by team size, from 1 to 8 players: " + CRGHP.slice(1).join(", ") + ", and 10 more for each living Heart."].concat(
      g.kw.map(function (k) {
        return k.n + ": " + k.d;
      }),
    ),
  );
  head("Special attacks", "One each turn after it wakes, marked on the map a turn ahead.");
  Object.keys(CRATK).forEach(function (k) {
    card(CRATK[k].ic + " " + CRATK[k].n, "", [CRATK[k].d]);
  });
  B.appendChild(w);
}
(function () {
  var k0 = tipKey;
  tipKey = function () {
    var k = k0.apply(this, arguments);
    return k && crOn() && TIPS["Cr-" + k] ? "Cr-" + k : k;
  };
})();
