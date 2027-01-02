/* ===== Testing sandbox ===== */
var SBGOLD = 999999;
function startSandbox() {
  NET.role = "solo";
  NET.lobby = defaultLobby();
  var L = NET.lobby;
  L.cfg[3].off = true;
  L.cfg[4].off = true;
  L.mt = "isle";
  var st = L.set;
  st.autoskip = false;
  st.w_cap = false;
  st.w_ko = false;
  st.elites = true;
  st.army = { fighter: 2 };
  fresh(0, "isle");
  SBSTART = 1;
  for (var sbk = 1; sbk <= MAXP; sbk++) L.cfg[sbk].rd = true;
  try {
    startLobby();
  } finally {
    SBSTART = 0;
  }
  G.sandbox = true;
  delete G.intro;
  G.ph = SBPH;
  G.turn = 1;
  sandboxTick();
  log(
    "Testing sandbox: unlimited gold, and every Event card, Treasure and unit is available under Sandbox tools. Switch kingdoms with the selector at the top.",
  );
  camSet(homeVB());
  render();
  save();
}
function sandGold() {
  if (G && G.sandbox)
    actSeats().forEach(function (k) {
      G.gold[k] = SBGOLD;
    });
}
function sbCards() {
  var seen = {},
    out = [];
  ((LIB && LIB.cards) || []).forEach(function (c) {
    if (!c || seen[c.id]) return;
    seen[c.id] = 1;
    out.push(c);
  });
  out.sort(function (a, b) {
    var da = deckById(a.deck),
      db = deckById(b.deck);
    return ((da ? da.name : "") + a.name).localeCompare((db ? db.name : "") + b.name);
  });
  return out;
}
function sbTreasures() {
  return TDEF.map(function (c) {
    return { k: c.k, row: c.row };
  });
}
function doSandbox(k, it) {
  if (!G.sandbox) return "Only in the testing sandbox.";
  var C = ensureCards();
  if (it.a === "sbcard") {
    var c = cardById(String(it.id));
    if (!c) return "Pick a card.";
    C.hand[k].push(c.id);
    log(F[k].name + " takes " + c.name + " (sandbox).");
    return "";
  }
  if (it.a === "sbtr") {
    var T = ensureTr(),
      key = String(it.k),
      td = tdef(key),
      e = null;
    if (!td) return "Pick a Treasure.";
    /* the sandbox takes the option straight away: no choice bar */
    T.pile[k] = T.pile[k].filter(function (c) {
      return c.row !== td.row;
    });
    e = { row: td.row, k: key };
    T.hand[k].push(e);
    tSync();
    log(F[k].name + " takes " + tName(e) + " (sandbox).");
    return "";
  }
  if (it.a === "sbspawn") {
    var at = +it.at,
      d = def(String(it.def)),
      o = +it.o,
      n = Math.max(1, Math.min(20, +it.n || 1));
    if (!cells[at]) return "Select a space on the map first.";
    if (!d) return "Pick a unit.";
    if (!isSeat(o) || isOff(o)) return "Pick a kingdom.";
    for (var i2 = 0; i2 < n; i2++) addUnit(d.id, o, at);
    log(
      n + " " + d.name + (n === 1 ? "" : "s") + " spawned for " + F[o].name + " at " + cells[at].name + " (sandbox).",
    );
    return "";
  }
  if (it.a === "sbclear") {
    var at2 = +it.at;
    if (!cells[at2]) return "Select a space on the map first.";
    var before = G.units.length;
    G.units = G.units.filter(function (u) {
      return u.at !== at2 || u.def === "castle";
    });
    log(before - G.units.length + " units removed from " + cells[at2].name + " (sandbox).");
    return "";
  }
  if (it.a === "sbround") {
    G.turn++;
    revertTransforms();
    expireSummons();
    G.units.forEach(function (u) {
      u.moved = false;
    });
    log("New turn " + G.turn + ": once-per-turn abilities and card limits reset (sandbox).");
    return "";
  }
  if (it.a === "sbheal") {
    G.units.forEach(function (u) {
      if (u.dice) {
        u.dice = u.full ? u.full.slice() : u.dice;
        u.hp = u.dice.length;
        return;
      }
      var d = def(u.def);
      if (d && !kw(u, "unstable")) u.hp = (u.fhp ? foBaseHp(u) : chBaseHp(u, d)) + (u.tb || 0);
    });
    log("Every unit is healed (sandbox).");
    return "";
  }
  if (it.a === "sbown") {
    var at3 = +it.at,
      o3 = +it.o;
    if (!cells[at3] || cells[at3].sea || cells[at3].dungeon) return "Select a land space first.";
    cells[at3].owner = o3;
    log(cells[at3].name + " given to " + (o3 ? F[o3].name : "no one") + " (sandbox).");
    return "";
  }
  return "Unknown sandbox action.";
}
function homeVB() {
  if (!(G && G.sandbox)) return [0, 0, W, H];
  var x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  cells.forEach(function (c) {
    if (c.sea) return;
    c.sites.forEach(function (si) {
      var p = PTS ? PTS[si] : c.p;
      if (!p) return;
      x0 = Math.min(x0, p[0]);
      y0 = Math.min(y0, p[1]);
      x1 = Math.max(x1, p[0]);
      y1 = Math.max(y1, p[1]);
    });
  });
  if (x0 > x1) return [0, 0, W, H];
  x0 -= 70;
  y0 -= 60;
  x1 += 70;
  y1 += 60;
  var w = x1 - x0,
    h = y1 - y0;
  if (w / h > W / H) h = (w * H) / W;
  else w = (h * W) / H;
  var cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2;
  w = Math.min(W, w);
  h = Math.min(H, h);
  return [Math.max(0, Math.min(W - w, cx - w / 2)), Math.max(0, Math.min(H - h, cy - h / 2)), w, h];
}
function renderSandbox() {
  var B = document.getElementById("sbox");
  if (!B) return;
  var on = !!(G && G.sandbox);
  B.hidden = !on;
  if (!on) return;
  var body = document.getElementById("sbox-body");
  if (!body.getAttribute("data-built")) {
    body.setAttribute("data-built", "1");
    body.innerHTML = "";
    function row(label) {
      var r = mk("div", null, "sbrow");
      if (label) {
        var l = mk("span", label, "hint2");
        l.style.width = "100%";
        r.appendChild(l);
      }
      body.appendChild(r);
      return r;
    }
    function btn(t, fn) {
      var b = mk("button", t);
      b.type = "button";
      b.addEventListener("click", function () {
        var e = fn();
        if (e) {
          bmsg = e;
          logs.unshift("⚠ " + e);
        }
        render();
      });
      return b;
    }
    body.appendChild(
      mk(
        "p",
        "Unlimited gold for both kingdoms. Switch kingdoms with the selector at the top. Cards, Treasure and units go to the kingdom you are playing.",
        "hint2",
      ),
    );
    var r1 = row("Event cards (hover for details, click to add to your hand)"),
      fq = document.createElement("input");
    fq.type = "search";
    fq.placeholder = "Filter cards\u2026";
    fq.style.cssText = "flex:1;min-width:0";
    r1.appendChild(fq);
    var lst = mk("div", null);
    lst.id = "sb-cards";
    lst.style.cssText = "max-height:230px;overflow:auto;border:1px solid var(--line);width:100%";
    r1.appendChild(lst);
    function fillCards() {
      lst.innerHTML = "";
      var q = fq.value.toLowerCase();
      sbCards().forEach(function (c) {
        var d = deckById(c.deck);
        if (q && (c.name + " " + c.text + " " + (d ? d.name : "")).toLowerCase().indexOf(q) < 0) return;
        var it = document.createElement("button");
        it.type = "button";
        it.setAttribute("data-card", c.id);
        it.style.cssText =
          "display:flex;width:100%;justify-content:space-between;gap:8px;border:0;border-bottom:1px solid var(--line);min-height:30px;padding:4px 8px;text-align:left";
        it.appendChild(mk("span", c.name));
        var sm = mk("span", (d ? d.name + " \u00b7 " : "") + (c.phase || "Any"), "hint2");
        sm.style.whiteSpace = "nowrap";
        sm.style.fontSize = ".75rem";
        sm.style.flex = "none";
        it.style.paddingRight = "14px";
        it.style.boxSizing = "border-box";
        it.appendChild(sm);
        it.addEventListener("click", function () {
          var e = perform({ a: "sbcard", id: c.id });
          if (e) {
            bmsg = e;
            logs.unshift("\u26a0 " + e);
          }
          render();
        });
        lst.appendChild(it);
      });
    }
    fq.addEventListener("input", fillCards);
    fillCards();
    var r2 = row("Treasure"),
      ts = document.createElement("select");
    ts.id = "sb-tr";
    sbTreasures().forEach(function (e) {
      var o = document.createElement("option");
      o.value = e.k + "|";
      o.textContent = tName(e) + ": " + tText(e);
      ts.appendChild(o);
    });
    r2.appendChild(ts);
    r2.appendChild(
      btn("Add", function () {
        var v = ts.value.split("|");
        return perform({ a: "sbtr", k: v[0], x: v[1] || "" });
      }),
    );
    var r3 = row("Spawn units on the selected space"),
      us = document.createElement("select");
    us.id = "sb-unit";
    us.style.flex = "1 1 100%";
    roster().forEach(function (d) {
      if (d.id === "guardian") return;
      var o = document.createElement("option");
      o.value = d.id;
      o.textContent = (d.icon || "") + " " + d.name + (d.elite ? " (elite)" : "");
      us.appendChild(o);
    });
    var os = document.createElement("select");
    os.id = "sb-own";
    os.style.flex = "1 1 120px";
    [1, 2].forEach(function (q) {
      var o = document.createElement("option");
      o.value = q;
      o.textContent = F[q].name;
      os.appendChild(o);
    });
    var ns = document.createElement("input");
    ns.type = "number";
    ns.min = 1;
    ns.max = 20;
    ns.value = 1;
    ns.style.width = "56px";
    ns.setAttribute("aria-label", "How many");
    r3.appendChild(us);
    r3.appendChild(os);
    r3.appendChild(ns);
    r3.appendChild(
      btn("Spawn", function () {
        return perform({ a: "sbspawn", def: us.value, o: +os.value, n: +ns.value, at: sel });
      }),
    );
    var r5 = row("Turns and health");
    r5.appendChild(
      btn("New turn", function () {
        return perform({ a: "sbround" });
      }),
    );
    r5.appendChild(
      btn("Heal all units", function () {
        return perform({ a: "sbheal" });
      }),
    );
    var r4 = row("Selected space");
    r4.appendChild(
      btn("Remove units", function () {
        return perform({ a: "sbclear", at: sel });
      }),
    );
    [0, 1, 2].forEach(function (q) {
      r4.appendChild(
        btn(q ? "Give to " + F[q].name.split(" ").pop() : "Make neutral", function () {
          return perform({ a: "sbown", at: sel, o: q });
        }),
      );
    });
  }
  var os2 = document.getElementById("sb-own");
  if (os2 && !os2.getAttribute("data-k")) {
    os2.value = String(acting);
  }
}
function startLobby() {
  var L = NET.lobby;
  if (!L || NET.role === "guest") return;
  var npend = [];
  for (var k = 1; k <= MAXP; k++) if (!L.cfg[k].off && !L.cfg[k].rd) npend.push(L.cfg[k].kn || DEFN[k]);
  if (npend.length) {
    $g("l-status").textContent = "Waiting for " + npend.join(", ") + " to lock in.";
    return;
  }
  var a = [null];
  for (var k2 = 1; k2 <= MAXP; k2++) a.push({ n: L.cfg[k2].kn || DEFN[k2], ci: L.cfg[k2].col });
  applyFac(a);
  G.off = seatArr(false);
  for (var ok2 = 1; ok2 <= MAXP; ok2++)
    /* gd = this seat plays the god: no kingdom (998-cr-godseat) */
    if (L.cfg[ok2].off && (!seatTaken(ok2) || L.cfg[ok2].gd)) {
      G.off[ok2] = true;
      (function (o2) {
        G.units = G.units.filter(function (u) {
          return u.owner !== o2;
        });
        cells.forEach(function (c) {
          if (c.owner === o2) c.owner = 0;
          if (c.cap === o2) c.cap = 0;
        });
        G.gold[o2] = 0;
      })(ok2);
    }
  if (L.set && L.set.expand) expandHomelands(G.off);
  giveArmy(L.set && L.set.army, L.set && L.set.spread);
  G.catchup = {};
  CUSET.forEach(function (o) {
    if (L.set && L.set[o.k]) {
      G.catchup[o.k] = true;
      G.catchup[o.n] = L.set[o.n] != null ? +L.set[o.n] : o.v;
    }
  });
  G.cardset = {
    eh: L.set && L.set.eh != null ? +L.set.eh : 5,
    th: L.set && L.set.th != null ? +L.set.th : 3,
    ed: L.set && L.set.ed != null ? +L.set.ed : 1,
    td: L.set && L.set.td != null ? +L.set.td : 1,
    so: L.set && L.set.so != null ? +L.set.so : 2,
    bf: !(L.set && L.set.bf === false),
    tro: !!(L.set && L.set.tro),
  };
  if (L.set && L.set.gold != null) {
    var sg0 = Math.max(0, Math.min(999, +L.set.gold || 0));
    for (var kg = 1; kg <= MAXP; kg++) if (!G.off[kg]) G.gold[kg] = sg0;
  }
  if (L.set && ((L.set.gold != null && +L.set.gold !== RULES.startGold) || (L.set.elites !== false && L.set.art > 0)))
    log(
      "Starting treasury: " +
        (L.set.gold != null ? +L.set.gold : RULES.startGold) +
        " gold" +
        (L.set.elites !== false && L.set.art > 0
          ? " and " + L.set.art + " artifact" + (+L.set.art === 1 ? "" : "s")
          : "") +
        " each.",
    );
  for (var k3 = 1; k3 <= MAXP; k3++) if (!(L.set && L.set.nocards) && !G.off[k3]) doDeck(k3, L.cfg[k3].dk || "none");
  G.elites = !L.set || L.set.elites !== false;
  G.dtreas = !!(L.set && L.set.dtreas);
  G.milestone = !(L.set && L.set.milestone === false);
  G.xcombat = !!(L.set && L.set.xcombat);
  if (G.elites && L.set && L.set.art > 0) {
    G.art = G.art || seatArr(0);
    for (var ka = 1; ka <= MAXP; ka++) if (!G.off[ka]) G.art[ka] = Math.min(20, +L.set.art);
  }
  G.hideUnits = !!(L.set && L.set.fogu);
  G.noCards = !!(L.set && L.set.nocards);
  G.autoSkip = !(L.set && L.set.autoskip === false);
  G.win = winInit(L.set);
  G.mode = modeById(L.set && L.set.mode).k;
  if (modeById(G.mode).init) modeById(G.mode).init(G);
  G.fogOn = !!(L.set && L.set.fog);
  if (G.fogOn) {
    G.fog = { rev: seatArr(newObj).map(function (o, i) { return i ? o : null; }) };
    updateFog();
  }
  try {
    if (!SBSTART) G.intro = introData(L);
  } catch (e) {}
  NET.lobby = null;
  acting = 1;
  log(
    "The game begins. " +
      seatKs()
        .map(function (q) {
          return F[q].name;
        })
        .join(", ") +
      " take the field.",
  );
  showScreen("game");
  showTab("zone");
  commit();
}
function leaveToMenu() {
  try {
    NET.peer && NET.peer.destroy();
  } catch (e) {}
  try {
    location.hash = "";
  } catch (e) {}
  location.reload();
}
function syncScreen() {
  if (NET.role !== "guest") return;
  if (NET.lobby) {
    if (UI.screen !== "lobby") showScreen("lobby");
    else renderLobby();
  } else if (UI.screen !== "game") showScreen("game");
}
function fixChaos() {
  LIB.decks.forEach(function (d) {
    if (d.id === "chaos" && d.kind === "chaos") d.tagline = "One of every card";
  });
}
var HOWTO = [
  [
    "The goal",
    "<p class='hwlead'>Rule a kingdom and win the map before your rivals do.</p><ul><li>Two to eight kingdoms share one map.</li><li>You win by meeting a <b>win condition</b> chosen in the lobby. The lobby’s <b>Game mode</b> menu has ready-made rule sets, from a short Arcade game to a Boss rush. In <b>Classic</b> you win by <b>Capital capture</b>: hold every capital on the map at once.</li><li><b>Knocked out</b> is also on by default: a player with no castle or Citadel left is out at once. Their units stay behind as neutral guards. The last kingdom standing wins.</li><li><b>Domination</b>: hold a set share of all land.</li><li><b>King of the hill</b>: hold the flag space (⚑) for a set number of turns in total.</li><li><b>Turn limit</b>: whoever has the most points when the last turn ends. A land space is worth 1 point and a sea space 0.25.</li><li>When the war is over, the <b>Chronicle</b> tells its story and gives every player an award.</li></ul>",
    "🏆",
  ],
  [
    "A turn",
    "<p class='hwlead'>All players take their turn at the same time. Every turn runs through six phases.</p><div class='hwphases'><span><b>1</b>Draw</span><span><b>2</b>Move</span><span><b>3</b>Combat</span><span><b>4</b>Conquest</span><span><b>5</b>Recruit</span><span><b>6</b>Income</span></div><ul><li><b>Draw</b>: everyone draws an Event card (and Treasure). Play any Draw cards. You can discard Event cards at any time.</li><li><b>Move</b>: drag a unit token onto a highlighted space. Moving into an enemy space starts a battle there. A <b>Plan</b> step comes first so cards can be played before anything moves, then <b>Go</b>.</li><li><b>Combat</b>: every space holding enemies becomes a battle (see Combat). Like Move, a <b>Plan</b> step comes first, then <b>Strike</b>.</li><li><b>Conquest</b>: any space holding only your units becomes yours. Heroes in cleared dungeons collect their reward.</li><li><b>Recruit</b>: buy new units at your castles, and an elite if you have an artifact and the Elites modifier is on.</li><li><b>Income</b>: collect gold (see Regions and income).</li></ul><p class='hwtip'>Press <b>Next</b> (online: <b>Ready</b>) when you are done with a phase. The phase ends when every player has pressed it. <b>Auto lock-in</b> presses it for you at the start of every phase. Phases where nobody can act are skipped. Setup comes before turn 1: spend your starting gold on units.</p>",
    "🔁",
  ],
  [
    "Moving",
    "<p class='hwlead'>Select a stack, then drag it to a highlighted space.</p><ul><li>A label over the space says what would happen there, or why the units can’t go there.</li><li>Click a unit to pick its whole stack. The unit strip that opens shows a picture of every stack in the space: click a picture, drag it, or set a number below. Right-click picks one unit at a time, and Shift + click picks half.</li><li>In the strip, a red edge with swords marks enemies and a green edge with a shield marks allies. Point at a picture, or press and hold it on a phone, to read everything about that stack.</li><li><b>Conquer</b>: sends the selected units to every neutral or empty enemy space they can reach, nearest first.</li><li><b>Spread</b>: pick several reachable spaces, then press Go to deal the units out evenly between them.</li><li><b>Unmoved stacks</b>: in the Go step, a gold dot marks each of your stacks that hasn’t moved yet. Click the number on the Next phase button to go to the next one, or press <b>Stay</b> to leave a stack where it is this turn.</li><li>Drag land units onto your own <b>Warship</b> to board it. Units with <b>Flying</b> pass over enemies.</li><li>Moving into an enemy space stops your units there and starts a battle. Moving into an allied space is free.</li><li><b>March</b>: sends the selected units to a far space over several turns, or lets them follow another stack. They never attack, and they wait while an enemy unit stands next to them or in the way. Click the arrow to cancel.</li><li><b>Auto</b>: the selected units take as much empty land as they can, every turn, until you switch it off.</li><li>In the Plan step, switch on <b>Run my plans when Go starts</b> to send your planned moves out by themselves. All plans advance one space at a time, and a group that meets enemy units stops there for a battle.</li><li><b>Creatures</b> that move by themselves (bosses, allied guardians, minions and others) wait during Plan and walk when Go starts, together with the plans. A faint arrow shows where each one will probably go.</li><li>Think a space hides a trap or units? Hold Alt and click it, or press <b>Mark</b> and then the space, to leave a <b>mark</b> only you see. On a phone, press and hold the space, or use Mark in the Menu.</li></ul>",
    "🧭",
  ],
  [
    "Combat",
    "<p class='hwlead'>Battles are fought in combat rounds until only one side is left.</p><ol><li><b>First strike</b>: units with First strike roll and deal their hits first.</li><li><b>Main attack</b>: every other unit rolls.</li></ol><ul><li>Every die showing <b>6 or more</b> is a hit. A hit removes one HP.</li><li>Hits go to the <b>lowest-level</b> enemy units first (target priority). If a hit could land on more than one kind of unit, the attacking player picks which one.</li><li>Between combat rounds, each player can <b>fight on</b>, <b>retreat</b> to a safe neighbouring space or <b>reinforce</b> from nearby. A button that cannot be used is greyed out and says why.</li><li><b>Retreat line</b>: set how many units you are ready to lose. Your side then fights on by itself and retreats when the line is reached.</li><li>With the <b>Battle forecast</b> rule on, aim at an enemy space to read how the fight will probably end.</li><li>Retreating does not use up moves, but units with a base move of 0 cannot retreat.</li><li><b>Auto-resolve</b> plays out every remaining battle for you.</li></ul>",
    "⚔️",
  ],
  [
    "Units",
    "<p class='hwlead'>Every unit has a cost, HP, move, damage dice, a level and keywords that give it special rules.</p><ul><li>Click one of your castles in the Recruit phase to open the shop beside it. Until you lock in, you can take back anything you bought this phase: right-click its picture or press the minus.</li><li>Open <b>Recruit → View units</b> in a game, or the Units tab here, to see them all. Point at a unit, or press and hold it on a phone, to read what it is good and weak against. The Glossary explains each keyword.</li><li><b>Heroes</b> (Fighters, Wizards, Rogues and Priests) are the only units that can enter dungeons.</li><li><b>Warships</b> carry units across the sea.</li><li><b>Elites</b>: with the Elites modifier on, spend an <b>artifact</b> and 50g in the Recruit phase to recruit an elite. You can have one elite on the board at a time.</li><li>Buy units at your <b>castles</b>: select a castle space, then click a unit. With one castle, bought units go there automatically.</li></ul>",
    "🛡️",
  ],
  [
    "Regions and income",
    "<p class='hwlead'>Holding whole regions is the main way to grow.</p><ul><li>The map is split into <b>regions</b>. The number on a region (like <b>+5</b>) is the gold you earn each Income phase while you hold <b>every space</b> in it. Your heartland is worth +5.</li><li>Click your gold to see where your next income comes from.</li><li>Everyone gets 15g each Income phase, plus the bonus for each whole region they hold and any Treasure bonuses.</li><li><b>Sea spaces</b> you hold give no region bonus. They count 0.25 points for the Turn limit.</li></ul>",
    "💰",
  ],
  [
    "Dungeons",
    "<p class='hwlead'>Dungeons (❓) hold guardians. Only heroes can enter.</p><ul><li>Beat every guardian and the dungeon is cleared at Conquest. Your heroes collect gold (or a Treasure card, with the Dungeon treasure modifier), sometimes an artifact, and are pushed back out.</li><li>The dungeon then refills with more guardians.</li><li>With the <b>Dungeon depths</b> modifier, a cleared dungeon can be taken deeper for bigger rewards.</li></ul>",
    "❓",
  ],
  [
    "Cards",
    "<p class='hwlead'>Cards bend the rules. You hold Event cards from your deck and Treasure cards you find or buy.</p><ul><li><b>Event cards</b> are played in the phase printed on them (or any phase). Some ask you to pick a space or group on the map: click a glowing space, then confirm. Everyone sees the card you play.</li><li>The <b>Hand</b>, <b>Discard</b> and <b>Deck</b> tabs above your cards show your piles.</li><li><b>Treasure cards</b> give lasting bonuses while you hold them. Sell one for 5g at any time (1g with No deck on).</li><li><b>Traps</b> are hidden cards placed on spaces next to your own. They go off when an enemy moves in.</li><li><b>Hidden units</b> stay hidden until they are in or next to a space with enemy units, unless a card says otherwise.</li><li><b>Statuses</b> such as <b>Frozen</b> (cannot move this turn) show as small chips on a unit. Hover one for details.</li><li><b>Premonition</b>: after another player plays an Event card, anyone holding Premonition has a short window to cancel it.</li></ul>",
    "🃏",
  ],
  [
    "Playing with others",
    "<p class='hwlead'>Play on one screen, host a room, or join a friend's.</p><ul><li><b>Play on this screen</b>: everyone shares one device. Switch kingdoms with the selector at the top right.</li><li><b>Host a game</b>: opens an online room. Share the code or invite link.</li><li><b>Testing sandbox</b>: a practice island with unlimited gold and every card.</li><li><b>Bots</b>: the host can set any open seat to a Bot (Easy, Normal or Hard) in the lobby. Bots play by themselves with a random deck and a short list of simple Event cards.</li><li>In the lobby, each player names a kingdom and picks a colour and an Event deck. The host picks the map and can change the rules under <b>Game mode → Rules &amp; setup</b>.</li><li><b>Alliances</b>: offer one from <b>Other players</b> in the Game tab for 10g (refunded if declined). Both sides must agree. Allies pass through and share spaces, fight together and see each other's hidden units. You can break an alliance at any time, or betray an ally by attacking their space. If every kingdom in the game is allied with every other kingdom, the game ends in a mutual victory.</li><li><b>Messages</b>: online, the Players tab lets you message any kingdom privately.</li><li><b>Concede</b> leaves the game. <b>Vote to end</b> asks everyone to end the game early. Whoever has the most points wins.</li></ul>",
    "🤝",
  ],
  [
    "Settings and tips",
    "<ul><li>The <b>Settings</b> window turns the music and the sound effects on or off, sets the volume of each and lets you switch each kind of sound off.</li><li>Click any space to see who owns it, its units and any traps you know about.</li><li>Click an enemy stack to see every space it could move to.</li><li>The <b>Log</b> tab lists everything that happened, turn by turn. Click a line to go to its space.</li><li>The top of the Log shows the Event cards of the last 3 turns. Point at a card to see who played it and what it did, or click it to go to its space.</li><li>On a PC, press <b>?</b> to see every keyboard shortcut. You can change the keys in Settings.</li><li><b>Enhanced visuals</b> in Settings draws units, bosses, guardians and castles as moving figures. Without it, they are round tokens. The choice is only for your own screen.</li><li>Turn on <b>First game tips</b> in Settings to see a short tip in each phase.</li><li>The small pictures by your hand are the <b>active effects</b> that touch you, with the turns left. The side panel has the full list.</li><li>Sort your hand with the button beside the piles, or drag a card sideways.</li><li>Hover a unit, keyword or card name for details.</li><li>Use the Testing sandbox to try units and cards before a real game.</li></ul>",
    "💡",
  ],
];
var GTERMS = [
  ["March", "An order from the unit strip. The units walk to a far space, or follow another stack, over several turns. They never attack. A march waits while an enemy unit stands next to it, while enemy units are in the way or while there is no way."],
  ["Auto-conquer", "A switch in the unit strip. The units take as much empty land as they can at the start of every Move phase, one unit for each space. It switches itself off when no empty space is left that they can get to."],
  ["Retreat line", "An order for one battle. Your side fights on by itself and retreats after the combat round in which it is down to the set number of units, or has lost the set part of them. Only you can see it."],
  ["Battle forecast", "A lobby rule. It shows how a fight will probably end, from Sure win to Sure loss, and about how many units you lose. It doesn’t know hidden units, disguises or cards in hand."],
  [
    "Bot",
    "A kingdom played by the computer. The host adds one to an open seat in the lobby and picks Easy, Normal or Hard. A bot gets a random deck, recruits, moves and fights, plays a short list of simple Event cards, uses only what its kingdom can see and turns down alliance offers. Normal and Hard bots retreat from a battle they are clearly losing (Hard never from a castle space).",
  ],
  [
    "Milestone effects",
    "A lobby modifier. Turns 1-10: clearing a dungeon also draws an Event card, or a Treasure card if the Event hand is full. From turn 15: Wind tunnels and Slipstreams open and the buy limit per castle is removed.",
  ],
  [
    "World bosses",
    "A lobby modifier that replaces dungeons. Each kingdom has a lair of 10 spaces with a boss that roams it and attacks any units it can beat. Bosses grow stronger every 5 turns and heal 10% of their max HP after a turn without combat. The kingdom that beats one gets 50g (scaled by the boss\u2019s strength), 1 artifact and its Trophy card. It returns 5 turns later, or 3 in a Boss race.",
  ],
  [
    "Boss kingdoms",
    "A win condition. Each player starts with the boss of their deck in their homeland and with that deck\u2019s Trophy card. The homeland is the boss\u2019s lair. The boss moves by itself when Go starts, grows stronger every 5 turns and takes no damage from cards. Pick its behaviour in the Move phase by clicking it: Roam homeland, Guard, Chase another player or Hold position. A behaviour picked in the Plan step counts for this turn. A player whose boss is destroyed is out and gets no reward for it. The last player with a living boss wins.",
  ],
  [
    "Turn timer",
    "A lobby modifier. Each phase has a time limit that you pick in the lobby for Move, Recruit and the other phases. A countdown shows next to the phase bar. When it runs out, every player who has not pressed Next is marked done. Battles are never cut short.",
  ],
  [
    "No alliances",
    "A lobby modifier. Players cannot offer or accept alliances, so every player plays for themselves.",
  ],
  [
    "Map events",
    "A lobby modifier. Great events reshape the map. Every game opens with The Calm Before. From turn 5 a new event starts every 5 turns and lasts 5 turns. Each is marked on the map 1 turn early, and everyone can see the two events that follow. The Events tab of the Codex lists them all.",
  ],
  [
    "Biome effects",
    "A lobby modifier. Every biome has one rule that applies to the whole region, and the hover text of a space shows it. Plains: units gain +1 move while inside. Forest: units are hidden from enemies unless an enemy unit is in or next to their space. Desert: each group that ends its turn there costs its owner 1g of income. Mountains: defenders get +1 on their dice rolls. Swamp: units that end their turn there are Slowed next turn. Tundra: units that end their turn there have a 20% chance to be Frozen next turn. Volcano: a neutral Dragon spawns every two turns and roams the region (at most 3). Jungle: a hidden guardian spawns every turn and roams the region (at most 3). Badlands: attackers get +1 on their dice rolls and defenders get -1. Flower fields: each group that ends its turn there gives its owner 1g of income. Red woods: once per turn the first hit on each group is cancelled. Grassland: retreating always succeeds. Salt flats: nothing is hidden. Wasteland: a neutral Monster spawns every turn and roams the region (at most 1). Mushroom grove: units that end their turn there have a 10% chance to become neutral for a turn. Bog: counts as both sea and land, so ships can enter and fight. Savanna: a guardian spawns every turn and roams the region (at most 3). Shrubland: at the start of each turn one random space is ignited for 3 turns. Cliffs: units with Flying can\u2019t be attacked by ground units. Canyon: entering the region from outside costs all remaining move. Orchard: gain 1g of income for each of your spaces there. Caves: units can\u2019t be damaged by card effects. Valley: defenders get +1 on their dice rolls and attackers get -1. Dark forest: units are hidden while inside. Frozen lake: units that move there have a 10% chance to slip onto an adjacent space. Meadow: units are Calm and can\u2019t start a battle.",
  ],
  [
    "Worldbound boss",
    "A lobby modifier that works with or without World bosses. One extra boss waits in the middle of the map with double HP and 50% more dice. Beating it gives 100g (scaled by its strength), 1 artifact and the Trophy card of your own deck (a random deck\u2019s if you have none), and the winner chooses a player. Only one player holds that card: another player who beats the Worldbound boss takes it from you and gains the Trophy card of their own deck instead. The Worldbound boss then marches on that player\u2019s closest unit with its full move and never heals. It stops chasing when someone beats it (the winner gets only 100g (scaled by its strength) and 1 artifact and chooses the next player) or when it destroys that player\u2019s capital, then walks back to the middle.",
  ],
  [
    "Worldbound keywords",
    "Part of the Worldbound boss. The Worldbound boss keeps its unique keyword and gains a Worldbound keyword. Preordained: its dice always roll their highest face. Bloodfeast: gains 2 max HP for each unit it destroys, up to 25% over its max HP. Tithe: each enemy kingdom loses 1g income for every unit it has in its lair, up to 10g each. Withering: all enemy units in its lair are Silenced. Inferno: its whole lair stays ignited. Falling sky: casts Shooting Star on three random spaces in its lair at the start of the Combat phase. Stampede: gains +1 die for each space it moved before attacking, and loses them after it attacks. Immovable: its shield heals 5 HP every turn until destroyed, and 10 HP walls stand along the borders of its lair. Corrupting Madness: a unit it destroys joins it, also during combat, and goes back to its owner when the Worldbound boss is beaten. Phantom: rolls double dice on the first round of combat, and its hits deal 2 damage. Wild growth: hides 2 traps from any deck in its lair every turn, and its Ambush traps release 3 dungeon guardians. Reforge: gains one random Chimera keyword for each unit it destroys. Perfect reflection: hides as an extra unit in a group, leaves two copies of itself behind, and reveals itself in a full combat with First strike in the first round, also when it steps out to defend one of its copies. Then it teleports back to its lair.",
  ],
  [
    "Trophy cards",
    "A card won by beating a boss, or given at the start by the Boss kingdoms win condition or the Start with the Trophy card of your deck rule. It stays in your hand after your Treasure cards. You hold one Trophy card at a time: if you beat a different boss, you pick to keep yours or swap. Another player who beats the same boss takes the card from you.",
  ],
  [
    "Boss keywords",
    "World bosses. Each boss has normal keywords and one unique keyword, listed in its hover text. Trample: moves every phase. Siphon: heals 1 HP for each hit it deals. Tribute: takes 1g from the owner of any unit that dies in its lair. Salvage: +1 die for each unit it destroys, up to 3. Scorch: ignites adjacent spaces and ones it moves through for 3 turns. Rot: enemy dice are one tier lower in its lair. Vanishing: its lair is covered in smoke and it attacks in reverse target priority. Unwritten fate: once per combat round one enemy stack rerolls its hits. Starfall: casts Meteor shower on two random lair spaces at the start of Combat. Maddening Melody: enemy units entering its lair have a 20% chance to become neutral for the turn. Bulwark: a shield takes hits first, and enemy units can\u2019t leave its space until the shield is broken. Overgrowth: plants a hidden Sinkhole, Brambles or Ambush trap on a free lair space each turn, and an Ambush summons dungeon guardians. Reflect: makes two illusory copies of itself each turn, and the boss has a 50% chance to join a battle where a copy stood.",
  ],
  [
    "Dungeon depths",
    "A lobby modifier. Clearing a dungeon floor banks its reward, and you then choose to Leave and be paid or to Go deeper. All your units in the dungeon go together. The turn waits for your choice. Floor 1 banks gold (or a Treasure card with Dungeon treasure on). Floor 2 has twice the guardians, each stronger, and banks gold, 1 Treasure card and sometimes an artifact. Floor 3 adds a World boss, whose lair covers the dungeon and the spaces next to it, and banks 50g, 1 artifact and the Trophy card of your deck. Floor 4 holds the First Guardian. Units below floor 1 can\u2019t move, and you can\u2019t walk more units down to floor 2 or 3. Retreating pays half the banked gold. If all your units below fall, you lose everything banked. Another player can follow you down to floor 3, fights you first and takes your bank if they win. A dungeon stays open while any unit or guardian is inside. Once it is empty it is sealed for 1 turn, then opens again from floor 1. Cards that affect dungeons only reach floor 1. Has no effect with World bosses on.",
  ],
  [
    "First Guardian",
    "The keeper of floor 4 with Dungeon depths on. He has 50 HP, growing by 10 each turn up to 80, and 7d12 scaled with the turn plus 1 die each turn. He has Bloodfeast and Phantom, is a level 2 target and never heals. You have 3 turns to destroy him. If you win, you gain 250g and everything banked, he joins you as an extra elite with move 2, and that dungeon is sealed for good. If the 3 turns run out, every unit below is destroyed. Then, or if your units below fall or retreat, he climbs out with the guardians of floors 1 and 2 and marches on your capital, 2 spaces a turn. Whoever destroys him gains 100g and the Trophy card of their deck. There is only one First Guardian at a time.",
  ],
  [
    "Wind tunnels",
    "Paths that link all capitals once Milestone effects reach turn 15. Every kingdom's units get +1 move while moving along them. They only run over land spaces, never over sea.",
  ],
  ["Stealth", "A unit with Stealth is hidden while no enemy unit is in or next to its space."],
  ["Cutthroat", "In the first combat round, a unit with Cutthroat hits the highest level enemy units first, skipping castles. The Infiltrator does this in every combat round."],
  ["Mend", "Once each combat round, when another allied unit in the battle would die, a Priest rolls a d6. On a 6+ that unit survives with 1 HP. Each extra allied Priest adds +1 to the roll, up to +5. The Lich can try to save 5 units in each combat round and rolls a d10."],
  ["Cleanse", "Allied units in a Priest’s space can’t have their move or attack rolls lowered. It does not stop statuses such as Frozen or Stunned. The Lich’s Cleanse also stops negative statuses."],
  ["d6 rolls excepted", "A -1 to attack rolls never lowers a d6 roll below what the die shows, so a 6 on a d6 is never turned into a miss. It can still cancel a +1. This counts for every d6 rolled, also when a bigger die was lowered to a d6."],
  ["Scary", "A keyword for guardians, and for Priests with War hymns. Enemy units in a battle with a Scary guardian or Scary Priest get -1 to attack rolls (d6 rolls excepted). More Scary units do not add to it."],
  ["The Lich", "Whenever one of your units dies, a Foot Soldier appears in the Lich’s space, or at your capital while the Lich is at sea. A Foot Soldier that dies does not bring one back."],
  ["The Infiltrator", "The spaces the Infiltrator walks, slips or retreats through become a hidden trail that gives other allied units +1 move. It can also slip out of a battle without a roll, after the first combat round or once allied units reinforce."],
  ["Pontoon", "A walkable sea space. A built Pontoon lasts 5 turns, and land units still on it when it ends drown. Pontoons under a Stone Road never sink. Entering a pontoon costs an enemy ship 1 extra move."],
  ["Scent Trail", "A Beast card. It lays a trail over land from a space with your units to a dungeon for 3 turns. Your units and allied guardians get +1 move along it, both ways. The last step into the dungeon counts for Heroes. It does not add up with Stone Roads."],
  ["Stone Road", "A construction for Master Builder that costs 20g. It links one of your castles or constructions to your capital, and your units moving along it get +1 move. It joins your nearest Stone Road or your capital over land if that takes 3 moves or fewer. Otherwise it takes the shortest route, also over sea."],
  [
    "Slipstreams",
    "One ring through open sea with a branch to each capital, drawn as blue currents. It opens once Milestone effects reach turn 15. Ships and Flying units that start on a slipstream get +1 move while moving along it. Land units cannot use it.",
  ],
  [
    "Frozen",
    "A status that stops a unit from moving, retreating or being reinforced into a battle. It can still fight. Brambles, Ember Trap, Sunken Spire and Gaze of the Deep Freeze units. It ends when the turn ends.",
  ],
  [
    "Alliance",
    "An agreement between two kingdoms. Allies pass through and share each other’s spaces and fight battles together. Offering one costs 10g, refunded if it is declined or withdrawn.",
  ],
  [
    "Mutual victory",
    "The game ends with no single winner when every kingdom still in it is allied with every other kingdom. Everyone shares first place.",
  ],
  [
    "Artifact",
    "Needed, along with 50g, to recruit an elite unit. Sometimes found in dungeons (you can hold only one, and none drop while you have an elite), or given as starting treasury.",
  ],
  ["Auto-resolve", "Fights out every remaining battle automatically. Hit targets are chosen for you."],
  ["Battle", "A fight in a space holding enemy units. Fought in rounds until only one side is left."],
  ["Betrayal", "Attacking an ally’s space. It stays secret until combat starts, then the alliance breaks."],
  ["Capital", "A kingdom’s starting space, marked ♛. Holding every capital wins under Capital capture."],
  ["Castle", "Where you buy new units. Bought units appear on the castle’s space, and warships on the sea next to it."],
  [
    "Premonition window",
    "A few seconds after a card is played, during which anyone holding Premonition can cancel it.",
  ],
  ["Domination", "Win condition: hold the set share of all land on the map."],
  [
    "Dungeon",
    "A special space only heroes can enter. Clearing it gives gold (or Treasure), and sometimes an artifact.",
  ],
  [
    "Elite",
    "A powerful unit with its own rules. Recruit one for 50g and 1 artifact. Only one elite per kingdom at a time.",
  ],
  ["Event card", "A card from your chosen deck, played in the phase printed on it."],
  ["Card", "Either an Event card or a Treasure card. The word is used when it could be either."],
  ["Extended combat", "Modifier: each battle fights only one round per turn, carrying on across turns."],
  [
    "First strike",
    "The first step of each combat round. Units with First strike deal their hits before anyone else rolls.",
  ],
  ["Guardian", "A neutral defender inside a dungeon. Rolls its own dice and fights any hero that enters."],
  ["Heartland", "Your home region around your capital. Worth +5 gold per turn while you hold all of it."],
  ["Hero", "A unit that can enter dungeons (fighters, wizards and their elites)."],
  ["Hit", "A die that shows 6 or more. Each hit removes one hit point from an enemy unit."],
  ["Income", "Gold collected each Income phase: 15g base, plus each whole region you hold, plus any Treasure bonuses."],
  ["King of the hill", "Win condition: hold the flag space (⚑) for a set number of turns in total."],
  ["Level", "A unit’s place in target priority. Hits must go to the lowest-level enemy units first."],
  ["Main attack", "The second step of each combat round, when every unit without First strike rolls."],
  [
    "Mark",
    "A note you leave on a space: Trap, Hidden units, Question mark or Flag. Only you see it, unless you share your marks with allies. A mark goes away when you learn what is there or more of your units enter. Flags stay until you remove them.",
  ],
  ["Map code", "A short code for the current map. Paste it in the lobby to play the same map again."],
  ["Region", "A group of spaces sharing a colour. Hold them all to earn the region’s bonus gold each turn."],
  ["Retreat", "Pull your units out of a battle into a neighbouring safe space. The enemy may get a free attack."],
  ["Shared space", "A space held by two allies at once, outlined half in each colour. Counts as owned by both."],
  ["Stay", "A button for a stack you want to leave where it is this turn. It no longer counts as unmoved, but it can still move. Only you see this."],
  ["Starting treasury", "The gold and artifacts every kingdom starts with, set in the lobby."],
  ["Target priority", "The rule that hits must go to the lowest-level enemies first. Some keywords bend it."],
  ["Treasure", "Treasure cards give lasting bonuses while held. You can hold one copy of each Treasure card that gives something to all units of one type. Sell one for 5g (1g with No deck) at any time."],
  ["Chronicle", "The game writes down the story of the war: battles where one side loses 15 or more units, capitals that fall, elites destroyed, bosses beaten, betrayals, castles captured and map events. A named battle shows a banner when it ends, to players who can see it. When the game is over, the Chronicle button on the results box shows a timeline, a map replay and one award for each player."],
  ["Turn limit", "Win condition: whoever has the most points when the last turn ends wins. A land space is worth 1 point and a sea space 0.25."],
];
var CODEXSUB = "how";
function codexDraw(B) {
  var body = mk("div", null, "cxbody");
  B.appendChild(body);
  if (CODEXSUB === "units") {
    var all = roster().filter(function (d) {
        return d.id !== "fort";
      }),
      base = all.filter(function (d) {
        return !d.elite;
      }),
      el = all.filter(function (d) {
        return d.elite;
      });
    body.appendChild(
      mk(
        "p",
        "Every unit in the game. Elites (shown with their base unit) need the Elites modifier and are recruited for 50g and 1 artifact.",
        "hint",
      ),
    );
    var card = function (d, isEl) {
      var c = mk("div", null, "cxu" + (isEl ? " el" : ""));
      var h = mk("div", null, "cxuh");
      h.appendChild(mk("span", d.icon || icon({ def: d.id }), "cxic"));
      var nm = mk("div");
      nm.appendChild(mk("b", d.name));
      nm.appendChild(mk("span", (isEl ? "Elite · " : "") + (d.role || ""), "cxrole"));
      h.appendChild(nm);
      c.appendChild(h);
      var st = mk("div", null, "cxst");
      [
        ["Cost", (d.cost || 0) + "g"],
        ["HP", d.hp],
        ["Move", d.move],
        ["Damage", d.dmg],
        ["Level", d.lvl],
      ].forEach(function (x) {
        var e = mk("div");
        e.appendChild(mk("span", x[0]));
        e.appendChild(x[0] === "Damage" ? dzIcons(mk("b"), x[1]) : mk("b", String(x[1])));
        st.appendChild(e);
      });
      c.appendChild(st);
      var kl = mk("ul", null, "cxkw");
      (d.kw || []).forEach(function (k) {
        if (/^D\d+$/.test(k.n) || /^durable$/i.test(k.n)) return;
        var li = document.createElement("li");
        li.appendChild(mk("b", k.n));
        if (k.d) li.appendChild(document.createTextNode(": " + k.d));
        kl.appendChild(li);
      });
      if (kl.children.length) c.appendChild(kl);
      return c;
    };
    var grid = mk("div", null, "cxgrid"),
      cxBase = { chimera: "monster", juggernaut: "siege" },
      baseOf = function (e) {
        return e.base || cxBase[e.id] || "";
      };
    base.forEach(function (d) {
      grid.appendChild(card(d, false));
      el.filter(function (e) {
        return baseOf(e) === d.id;
      }).forEach(function (e) {
        grid.appendChild(card(e, true));
      });
    });
    el.filter(function (e) {
      return !base.some(function (d) {
        return d.id === baseOf(e);
      });
    }).forEach(function (e) {
      grid.appendChild(card(e, true));
    });
    body.appendChild(grid);
    return;
  }
  if (CODEXSUB === "decks") {
    var inG = !!(G && UI && UI.screen === "game" && !G.sandbox),
      myK = NET.role === "guest" ? NET.seat : acting,
      myD = inG && G.cards && G.cards.deck ? G.cards.deck[myK] : null;
    var dl = LIB.decks || [];
    if (inG) {
      dl = dl.filter(function (d) {
        return d.id === myD;
      });
      body.appendChild(
        mk(
          "p",
          G.noCards
            ? "Event cards are turned off in this game."
            : dl.length
              ? F[myK].name +
                "’s deck. Every card says which phase it’s played in, and the × number is how many copies are in the deck."
              : F[myK].name + " hasn’t picked a deck yet.",
          "hint",
        ),
      );
    } else
      body.appendChild(
        mk(
          "p",
          "Each kingdom picks one Event deck in the lobby. Every card says which phase it’s played in, and the × number is how many copies are in the deck.",
          "hint",
        ),
      );
    dl.forEach(function (d) {
      var cs = (LIB.cards || []).filter(function (c) {
        return c.deck === d.id;
      });
      if (d.kind === "chaos" && inG)
        cs = (LIB.cards || []).map(function (c) {
          var o = {};
          for (var q in c) o[q] = c[q];
          o.amount = 1;
          return o;
        });
      var det = document.createElement("details");
      det.className = "cxdeck";
      det.dataset.dk = d.kind === "chaos" ? "chaos" : d.id;
      if (d.color) det.style.setProperty("--dc", d.color);
      if (inG) det.open = true;
      det.style.borderColor = d.color || "";
      if (deckGrad(d)) {
        det.style.borderImage = deckGrad(d) + " 1";
      }
      var sm = document.createElement("summary");
      var dot = mk("span", null, "cpsw");
      dot.style.background = deckBg(d);
      sm.appendChild(dot);
      sm.appendChild(mk("b", d.name));
      var n = cs.reduce(function (a, c) {
        return a + (crOutOf(c.id) ? 0 : c.amount || 1);
      }, 0);
      sm.appendChild(
        mk(
          "span",
          d.kind === "chaos" ? "one of every card" : d.kind === "none" ? "no Event cards" : n + " cards",
          "cxrole",
        ),
      );
      var cpx = deckCplxChip(d);
      if (cpx) sm.appendChild(cpx);
      if (d.tagline && d.kind !== "chaos" && d.kind !== "none") {
        var tg = mk("span", d.tagline.split(":")[0], "cxsub"); /* just the first part, e.g. "Strike first, strike fast" */
        tg.title = d.tagline;
        sm.appendChild(tg);
      }
      det.appendChild(sm);
      if (d.tagline) det.appendChild(mk("p", d.tagline, "cxtag"));
      if (d.kind === "none")
        det.appendChild(mk("p", "You have no Event cards. Half of your Treasure and Event hand space becomes Treasure hand space, and you start with Treasure cards instead.", "hint"));
      else if (d.kind === "chaos")
        det.appendChild(mk("p", "A deck made of one copy of every Event card from every other deck.", "hint"));
      var ph = ["Draw", "Move", "Combat", "Conquest", "Recruit", "Income", "Any"];
      cs.slice()
        .sort(function (a, b) {
          /* Lasting cards first, then by phase and name */
          var la = SEALIDS.lasting.indexOf(a.id) >= 0 ? 0 : 1,
            lb = SEALIDS.lasting.indexOf(b.id) >= 0 ? 0 : 1;
          var oa = crOutOf(a.id) ? 1 : 0,
            ob = crOutOf(b.id) ? 1 : 0;
          return oa - ob || la - lb || ph.indexOf(a.phase) - ph.indexOf(b.phase) || a.name.localeCompare(b.name);
        })
        .forEach(function (c) {
          var r = mk("div", null, "cxcard");
          var h = mk("div", null, "hpth");
          h.appendChild(mk("b", c.name + ((c.amount || 1) > 1 ? " ×" + c.amount : "")));
          h.appendChild(mk("span", (c.phase || "Any") + " phase", "hpkind"));
          r.appendChild(h);
          var sr2 = sealRow(c.id, "lib");
          if (sr2) r.appendChild(sr2);
          r.appendChild(mk("p", c.text || ""));
          var why = crOutOf(c.id);
          if (why) {
            r.classList.add("cxout");
            r.appendChild(mk("p", "Not in Corruption. " + why, "cxwhy"));
          }
          if (cardFlav(c)) r.appendChild(mk("p", cardFlav(c), "cxflv"));
          try {
            var pvw = cardPreview(c.id);
            if (pvw) r.appendChild(pvw);
          } catch (e) {}
          det.appendChild(r);
        });
      body.appendChild(det);
    });
    return;
  }
  body.appendChild(
    mk(
      "p",
      "There are 15 Treasure cards, and every player has their own deck of them. A card that names a unit also affects its elite, except the Chimera. During the Draw phase, if your Event card hand is already full you draw a Treasure card instead (or win them from dungeons with the Dungeon treasure modifier). When you gain one, you pick one of its three options and the card becomes that option. It works for as long as you hold it, and can be sold for 5g to go back into your deck. The host sets how many you can hold (3 by default; with No deck, half of the Treasure and Event hand sizes added together).",
      "hint",
    ),
  );
  TROWS.forEach(function (c) {
    var r = mk("div", null, "cxcard");
    var h = mk("div", null, "hpth");
    h.appendChild(mk("b", c.n));
    h.appendChild(mk("span", "1 card, pick A, B or C", "hpkind"));
    r.appendChild(h);
    r.appendChild(mk("p", "A (" + c.a.n + "): " + c.a.t));
    r.appendChild(mk("p", "B (" + c.b.n + "): " + c.b.t));
    r.appendChild(mk("p", "C (" + c.c.n + "): " + c.c.t));
    body.appendChild(r);
  });
}

function helpOpen(which) {
  if (which === "settings") return setOpen();
  setClose();
  var ov = document.getElementById("helpov");
  if (!ov) {
    ov = document.createElement("div");
    ov.id = "helpov";
    ov.className = "ov";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-labelledby", "help-h");
    ov.innerHTML =
      '<div class="hpnl"><div class="hphd"><h2 id="help-h" class="cxtitle">📜 Codex</h2><button type="button" id="hp-x" aria-label="Close">✕</button></div><div class="hptabs" role="tablist" aria-label="Codex sections"><button type="button" role="tab" data-cx="how">📖 How to play</button><button type="button" role="tab" data-cx="gl">📚 Glossary</button><button type="button" role="tab" data-cx="units">⚔️ Units</button><button type="button" role="tab" data-cx="decks">🃏 Decks</button><button type="button" role="tab" data-cx="treasure">💰 Treasure</button><button type="button" role="tab" data-cx="trophy">👑 Bosses</button><button type="button" role="tab" data-cx="regions">🌍 Regions</button><button type="button" role="tab" data-cx="events">🗺️ Events</button><button type="button" role="tab" data-cx="corr">🕸️ Corruption</button><button type="button" role="tab" data-cx="log">🆕 Changelog</button></div><div id="hp-body"></div></div>';
    document.body.appendChild(ov);
    document.getElementById("hp-x").addEventListener("click", helpClose);
    Array.prototype.forEach.call(ov.querySelectorAll("[data-cx]"), function (b) {
      b.addEventListener("click", function () {
        helpShow(b.getAttribute("data-cx"));
      });
    });
    ov.addEventListener("click", function (e) {
      if (e.target === ov) helpClose();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !ov.hidden) helpClose();
    });
  }
  ov.hidden = false;
  var dk = ov.querySelector("[data-cx=decks]");
  if (dk) dk.textContent = G && UI && UI.screen === "game" && !G.sandbox ? "🃏 Your deck" : "🃏 Decks";
  helpShow(which);
  document.getElementById("hp-x").focus();
}
/* the lobby's "View deck in Codex" button: the Codex on its Decks tab with that deck opened and scrolled into view */
function openDeckInCodex(id) {
  helpOpen("decks");
  var ov = document.getElementById("helpov"),
    det = null;
  Array.prototype.forEach.call(ov ? ov.querySelectorAll("details.cxdeck") : [], function (d) {
    if (d.dataset.dk === id) det = d;
  });
  if (!det) return false;
  det.open = true;
  if (det.scrollIntoView) det.scrollIntoView({ block: "start" });
  return true;
}
function helpClose() {
  var ov = document.getElementById("helpov");
  if (ov) ov.hidden = true;
}
function helpShow(which) {
  var B = document.getElementById("hp-body");
  if (which === "cx") which = CODEXSUB || "how";
  Array.prototype.forEach.call(document.querySelectorAll("#helpov [data-cx]"), function (b) {
    b.setAttribute("aria-selected", String(b.getAttribute("data-cx") === which));
  });
  CODEXSUB = which;
  B.innerHTML = "";
  B.scrollTop = 0;
  if (which === "units" || which === "decks" || which === "treasure") {
    codexDraw(B);
    return;
  }
  if (which === "trophy") {
    trophyDraw(B);
    return;
  }
  if (which === "events") {
    mevTab(B);
    return;
  }
  if (which === "corr") {
    crTab(B);
    return;
  }
  if (which === "regions") {
    bfxTab(B);
    return;
  }
  if (which === "how") {
    var nav = mk("div", null, "hpnav hwnav");
    HOWTO.forEach(function (s, i) {
      var a = mk("button", (s[2] ? s[2] + " " : "") + s[0]);
      a.type = "button";
      a.addEventListener("click", function () {
        var t = document.getElementById("hp-s" + i);
        if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      nav.appendChild(a);
    });
    B.appendChild(nav);
    var st = mk("section", null, "hwcard hwstart");
    st.appendChild(mk("h3", "🚀 Your first game in 5 steps"));
    var ol = document.createElement("ol");
    [
      "Pick <b>Play on this screen</b> or the <b>Testing sandbox</b> on the main menu to learn the controls with no one waiting for you.",
      "Pick a kingdom, a colour and an <b>Event deck</b>. New players should start with a deck tagged <b>Simple</b> (below).",
      "In <b>Setup</b>, spend your starting gold on units at your castle, then press Next.",
      "Each turn: Draw, Move, Combat, Conquest, Recruit, Income. Drag units to highlighted spaces and capture whole regions to earn more gold.",
      "Win by meeting the win condition chosen in the lobby. The default is holding every capital.",
    ].forEach(function (t) {
      var li = document.createElement("li");
      li.innerHTML = t;
      ol.appendChild(li);
    });
    st.appendChild(ol);
    B.appendChild(st);
    try {
      B.appendChild(deckStartCard());
    } catch (e) {}
    HOWTO.forEach(function (s, i) {
      var sec = mk("section", null, "hpsec hwcard");
      sec.id = "hp-s" + i;
      var h3 = mk("h3", (s[2] ? s[2] + " " : "") + s[0]);
      sec.appendChild(h3);
      var d = document.createElement("div");
      d.className = "hwbody";
      d.innerHTML = s[1];
      sec.appendChild(d);
      B.appendChild(sec);
    });
    return;
  }
  var inp = document.createElement("input");
  inp.type = "search";
  inp.placeholder = "Search terms and keywords…";
  inp.setAttribute("aria-label", "Search the glossary");
  inp.className = "hpsearch";
  B.appendChild(inp);
  var list = mk("div", null, "hplist");
  B.appendChild(list);
  var all = [];
  var glSt = typeof STATUS !== "undefined" ? STATUS : {},
    glModes = {},
    glNames = {};
  GTERMS.forEach(function (t) {
    glNames[t[0].toLowerCase()] = 1;
  });
  /* game modes = the win conditions and lobby modifiers; ones without their own term use the lobby text */
  [].concat(typeof WSET !== "undefined" ? WSET : [], typeof LSET !== "undefined" ? LSET : []).forEach(function (m) {
    glModes[m.t.toLowerCase()] = 1;
    if (!glNames[m.t.toLowerCase()] && m.d) {
      glNames[m.t.toLowerCase()] = 1;
      GTERMS.push([m.t, m.d]);
    }
  });
  ["mutual victory", "boss kingdoms", "worldbound boss", "wind tunnels", "slipstreams"].forEach(function (n) {
    glModes[n] = 1;
  });
  GTERMS.forEach(function (t) {
    all.push({ n: t[0], d: t[1], k: glSt[t[0]] ? "Status effect" : glModes[t[0].toLowerCase()] ? "Game mode" : "Game term" });
  });
  /* the card badges (seals) */
  try {
    SEALORDER.forEach(function (k) {
      all.push({ n: SEALS[k].ic + " " + SEALS[k].t, d: SEALS[k].tip, k: "Card badge" });
    });
  } catch (e) {}
  (typeof BDEFS !== "undefined" ? BDEFS : []).forEach(function (t) {
    if (
      !all.some(function (x) {
        return x.n.toLowerCase() === t[0].toLowerCase();
      })
    )
      all.push({ n: t[0], d: t[1].charAt(0).toUpperCase() + t[1].slice(1) + ".", k: "Card term" });
  });
  var kwSeen = {};
  (window.RealmKW ? window.RealmKW() : []).forEach(function (t) {
    kwSeen[t[0].toLowerCase()] = 1;
    all.push({ n: t[0], d: t[1], k: "Unit keyword" });
  });
  try {
    roster().forEach(function (u) {
      (u.kw || []).forEach(function (k) {
        var nm = k.n || "";
        if (!nm || !k.d || kwSeen[nm.toLowerCase()] || /^D\d+$/.test(nm)) return;
        kwSeen[nm.toLowerCase()] = 1;
        all.push({ n: nm, d: k.d, k: "Unit keyword" });
      });
    });
  } catch (e) {}
  var dsn = {};
  all = all.filter(function (t) {
    var key = t.n.replace(/\s*\(.*\)$/, "").toLowerCase() + "|" + t.d.toLowerCase();
    if (dsn[key]) return false;
    dsn[key] = 1;
    return true;
  });
  var GLCATS = [
    ["Game term", "Game terms"],
    ["Status effect", "Status effects"],
    ["Game mode", "Game modes"],
    ["Card badge", "Card badges"],
    ["Card term", "Card terms"],
    ["Unit keyword", "Unit keywords"],
  ];
  var glKey = function (t) {
    return t.n.replace(/^[^A-Za-z0-9]+/, "");
  };
  all.sort(function (a, b) {
    return glKey(a).localeCompare(glKey(b));
  });
  var cat = "";
  var chips = mk("div", null, "hpchips");
  chips.setAttribute("role", "group");
  chips.setAttribute("aria-label", "Show one category");
  B.insertBefore(chips, list);
  function drawChips() {
    chips.innerHTML = "";
    [["", "All"]].concat(GLCATS.map(function (c) { return [c[0], c[1]]; })).forEach(function (c) {
      var b = mk("button", c[1], "hpchip" + (cat === c[0] ? " on" : ""));
      b.type = "button";
      b.setAttribute("aria-pressed", cat === c[0] ? "true" : "false");
      b.addEventListener("click", function () {
        cat = c[0];
        drawChips();
        draw();
      });
      chips.appendChild(b);
    });
  }
  function draw() {
    var q = inp.value.trim().toLowerCase();
    list.innerHTML = "";
    var shown = all.filter(function (t) {
      return (!cat || t.k === cat) && (!q || t.n.toLowerCase().indexOf(q) >= 0 || t.d.toLowerCase().indexOf(q) >= 0);
    });
    if (!shown.length) {
      list.appendChild(mk("p", "Nothing matches “" + inp.value + "”.", "hint"));
      return;
    }
    GLCATS.forEach(function (c) {
      var rows = shown.filter(function (t) {
        return t.k === c[0];
      });
      if (!rows.length) return;
      list.appendChild(mk("h3", c[1] + " (" + rows.length + ")", "hpcat"));
      var last = "";
      rows.forEach(function (t) {
        var L = t.n.replace(/^[^A-Za-z0-9]+/, "").charAt(0).toUpperCase() || t.n.charAt(0);
        if (L !== last && !q) {
          last = L;
          list.appendChild(mk("div", L, "hpletter"));
        }
        var r = mk("div", null, "hpterm");
        var h = mk("div", null, "hpth");
        h.appendChild(mk("b", t.n));
        h.appendChild(mk("span", t.k, "hpkind"));
        r.appendChild(h);
        r.appendChild(mk("p", t.d));
        list.appendChild(r);
      });
    });
  }
  drawChips();
  inp.addEventListener("input", draw);
  draw();
}

var EXPV = 1;
function b64FromBytes(u8) {
  var s = "",
    CH = 0x8000;
  for (var i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
  return btoa(s);
}
function bytesFromB64(b) {
  var s = atob(b),
    u = new Uint8Array(s.length);
  for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
}
function gameBundle() {
  return {
    v: EXPV,
    app: "custom-conquest",
    at: new Date().toISOString(),
    role: NET.role,
    seat: NET.role === "guest" ? NET.seat : 1,
    acting: acting,
    map: exportMap(),
    G: G,
    logs: logs,
    fac: facArr(),
    lib: LIB,
    roster: roster(),
    rules: RULES,
    seats: (NET.seats || []).map(function (s) {
      return s ? { n: s.n, host: !!s.host } : null;
    }),
    room: NET.code || NET.savedRoom || null,
    known: (NET.known || []).map(function (k) {
      return k ? { n: k.n } : null;
    }),
    chat: { log: CHAT.log },
  };
}
function exportGame(cb) {
  if (!G) {
    cb("", "There’s no game to export yet.");
    return;
  }
  var json = JSON.stringify(gameBundle());
  if (typeof CompressionStream === "undefined") {
    cb("CCQJ:" + json, "");
    return;
  }
  try {
    var cs = new CompressionStream("gzip"),
      w = cs.writable.getWriter();
    w.write(new TextEncoder().encode(json)).catch(function () {});
    w.close().catch(function () {});
    new Response(cs.readable).arrayBuffer().then(
      function (buf) {
        cb("CCQ1:" + b64FromBytes(new Uint8Array(buf)), "");
      },
      function () {
        cb("CCQJ:" + json, "");
      },
    );
  } catch (e) {
    cb("CCQJ:" + json, "");
  }
}
function decodeGame(text, cb) {
  text = String(text || "").trim();
  if (/^CCQJ:/.test(text)) {
    try {
      cb(JSON.parse(text.slice(5)), "");
    } catch (e) {
      cb(null, "That text isn’t a valid game export.");
    }
    return;
  }
  if (text.charAt(0) === "{") {
    try {
      cb(JSON.parse(text), "");
    } catch (e) {
      cb(null, "That text isn’t a valid game export.");
    }
    return;
  }
  if (!/^CCQ1:/.test(text)) {
    cb(null, "That doesn’t look like a Custom Conquest game export. It should start with CCQ1:");
    return;
  }
  if (typeof DecompressionStream === "undefined") {
    cb(null, "This browser can’t unpack compressed exports. Try a newer browser.");
    return;
  }
  try {
    var bytes = bytesFromB64(text.slice(5).replace(/\s+/g, "")),
      ds = new DecompressionStream("gzip"),
      w = ds.writable.getWriter();
    w.write(bytes).catch(function () {});
    w.close().catch(function () {});
    new Response(ds.readable).text().then(
      function (t) {
        try {
          cb(JSON.parse(t), "");
        } catch (e) {
          cb(null, "That export is damaged — make sure you copied all of it.");
        }
      },
      function () {
        cb(null, "That export is damaged — make sure you copied all of it.");
      },
    );
  } catch (e) {
    cb(null, "That export is damaged — make sure you copied all of it.");
  }
}
function importGame(d) {
  if (!d || d.app !== "custom-conquest" || !d.map || !d.G) return "That isn’t a Custom Conquest game export.";
  if (NET.role === "guest") return "Only the host can load a game into an online room.";
  try {
    if (d.lib && d.lib.decks && d.lib.cards) {
      LIB = libFresh(d.lib);
      try {
        saveLib();
      } catch (e) {}
    }
    if (d.roster && d.roster.length && window.RealmSetRoster) window.RealmSetRoster(d.roster);
    if (d.rules) for (var rk in d.rules) if (RULES.hasOwnProperty(rk)) RULES[rk] = d.rules[rk];
    rebuildPal();
    if (d.fac) applyFac(d.fac);
    NET.savedRoom = d.room || null;
    NET.known = (
      d.known && d.known.length
        ? d.known
        : (d.seats || []).map(function (st) {
            return st && !st.host ? { n: String(st.n || "") } : null;
          })
    ).map(function (k) {
      return k && k.n ? { n: String(k.n), tok: k.tok || null } : null;
    });
    NET.known[1] = { n: NET.name || "Player", tok: null };
    importMap(d.map);
    G = d.G;
    logs = d.logs || [];
    acting = d.acting || 1;
    if (!localOK(acting)) {
      var la = actSeats().filter(function (k) {
        return localOK(k);
      })[0];
      if (la) acting = la;
    }
    NET.lobby = null;
    moveSel = {};
    reach = null;
    sel = -1;
    ANIMSEEN = {};
    AQ = [];
    GHOST = {};
    RTDEF = {};
    BLAY = {};
    HPV = {};
    WBI = 0;
    OASEEN = -1;
    CPSEEN = null;
    CSSEEN = null;
    ANSEEN = null;
    ARSEEN = null;
    if (d.chat && d.chat.log && d.role === NET.role && d.seat === chatMe()) CHAT.log = d.chat.log;
    log("Game loaded from text" + (d.at ? " (exported " + new Date(d.at).toLocaleString() + ")" : "") + ".");
    try {
      renderCards();
    } catch (e) {}
    showScreen("game");
    showTab("zone");
    render();
    save();
    if (NET.role === "host") hostReseatAll();
    return "";
  } catch (e) {
    return "Couldn’t load that game: " + ((e && e.message) || e);
  }
}
function ioOpen(mode) {
  var ov = document.getElementById("ioov");
  if (!ov) {
    ov = document.createElement("div");
    ov.id = "ioov";
    ov.className = "ov";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-labelledby", "io-h");
    ov.innerHTML =
      '<div class="hpnl iop"><div class="hphd"><h2 id="io-h" class="cxtitle"></h2><button type="button" id="io-x" aria-label="Close">✕</button></div><div id="io-body"></div></div>';
    document.body.appendChild(ov);
    document.getElementById("io-x").addEventListener("click", function () {
      ov.hidden = true;
    });
    ov.addEventListener("click", function (e) {
      if (e.target === ov) ov.hidden = true;
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !ov.hidden) ov.hidden = true;
    });
  }
  ov.hidden = false;
  var B = document.getElementById("io-body");
  B.innerHTML = "";
  var H = document.getElementById("io-h");
  var ta = document.createElement("textarea");
  ta.className = "iota";
  ta.spellcheck = false;
  ta.setAttribute("aria-label", mode === "out" ? "Exported game text" : "Paste a game export here");
  var msg = mk("p", "", "hint iomsg");
  msg.setAttribute("aria-live", "polite");
  var row = mk("div", null, "row");
  if (mode === "out") {
    H.textContent = "📋 Export game";
    B.appendChild(
      mk(
        "p",
        (NET.role === "guest"
          ? "You’re a guest, so this only includes what you can see. Ask the host to export for a complete save. "
          : "") +
          "This text holds the whole game: the map, every unit, gold, cards, Treasure, traps, alliances, battles in progress, the chronicle, and the card and unit lists it uses. Keep it somewhere safe and paste it back in with “Load game from text” to carry on.",
        "hint",
      ),
    );
    ta.readOnly = true;
    ta.value = "Preparing…";
    B.appendChild(ta);
    var cp = mk("button", "Copy to clipboard", "pri");
    cp.type = "button";
    cp.disabled = true;
    row.appendChild(cp);
    var dl = mk("button", "Download as a file");
    dl.type = "button";
    dl.disabled = true;
    row.appendChild(dl);
    B.appendChild(row);
    B.appendChild(msg);
    exportGame(function (t, err) {
      if (err) {
        ta.value = "";
        msg.textContent = err;
        return;
      }
      ta.value = t;
      cp.disabled = false;
      dl.disabled = false;
      msg.textContent = Math.round(t.length / 1024) + " KB of text.";
      cp.addEventListener("click", function () {
        var ok = function () {
          msg.textContent = "Copied! " + Math.round(t.length / 1024) + " KB of text is on your clipboard.";
        };
        if (navigator.clipboard && navigator.clipboard.writeText)
          navigator.clipboard.writeText(t).then(ok, function () {
            ta.select();
            try {
              document.execCommand("copy");
              ok();
            } catch (e) {
              msg.textContent = "Couldn’t copy automatically — select the text and copy it yourself.";
            }
          });
        else {
          ta.select();
          try {
            document.execCommand("copy");
            ok();
          } catch (e) {
            msg.textContent = "Select the text and copy it yourself.";
          }
        }
      });
      dl.addEventListener("click", function () {
        try {
          var a = document.createElement("a");
          a.href = URL.createObjectURL(new Blob([t], { type: "text/plain" }));
          a.download = "custom-conquest-turn" + (G ? G.turn : 0) + ".txt";
          document.body.appendChild(a);
          a.click();
          setTimeout(function () {
            URL.revokeObjectURL(a.href);
            a.remove();
          }, 500);
        } catch (e) {
          msg.textContent = "Download isn’t available here — copy the text instead.";
        }
      });
    });
    setTimeout(function () {
      ta.focus();
    }, 50);
    return;
  }
  H.textContent = "📥 Load game from text";
  B.appendChild(
    mk(
      "p",
      "Paste a game you exported earlier. It replaces the game on this screen." +
        (NET.role === "host" ? " Everyone in your online room switches to the loaded game." : ""),
      "hint",
    ),
  );
  B.appendChild(
    mk(
      "p",
      "Online: the person who hosted before should host again, because the host always plays the first kingdom. Friends get their own kingdom back when they join with the same name, or pick it from a list.",
      "hint",
    ),
  );
  B.appendChild(mk("p", "\u26a0 Games saved with an older version of the game may not load or may act oddly after updates.", "hint oldsave"));
  ta.placeholder = "CCQ1:…";
  B.appendChild(ta);
  var go = mk("button", "Load game", "pri");
  go.type = "button";
  row.appendChild(go);
  var fl = document.createElement("input");
  fl.type = "file";
  fl.accept = ".txt,text/plain";
  fl.className = "iofile";
  fl.setAttribute("aria-label", "Or open an exported file");
  row.appendChild(fl);
  B.appendChild(row);
  B.appendChild(msg);
  fl.addEventListener("change", function () {
    var f = fl.files && fl.files[0];
    if (!f) return;
    f.text().then(function (t) {
      ta.value = t;
      msg.textContent = "File read — press Load game.";
    });
  });
  go.addEventListener("click", function () {
    if (!ta.value.trim()) {
      msg.textContent = "Paste the exported text first.";
      return;
    }
    msg.textContent = "Loading…";
    decodeGame(ta.value, function (d, err) {
      if (err) {
        msg.textContent = err;
        return;
      }
      var e = importGame(d);
      if (e) {
        msg.textContent = e;
        return;
      }
      ov.hidden = true;
    });
  });
  setTimeout(function () {
    ta.focus();
  }, 50);
}

function initMenu() {
  $g("m-load").addEventListener("click", function () {
    ioOpen("in");
  });
  $g("io-exp").addEventListener("click", function () {
    ioOpen("out");
  });
  $g("io-imp").addEventListener("click", function () {
    ioOpen("in");
  });
  var cxb = $g("cxbtn");
  if (cxb)
    cxb.addEventListener("click", function () {
      helpOpen("cx");
    });
  $g("m-codex").addEventListener("click", function () {
    helpOpen("cx");
  });
  fixChaos();
  var _r = render;
  render = function () {
    _r.apply(this, arguments);
    if (UI.screen === "lobby") renderLobby();
    var hgb = document.getElementById("m-hostgame-in");
    if (hgb) hgb.hidden = !(NET.role === "solo" && G && UI.screen === "game");
  };
  $g("m-host").addEventListener("click", function () {
    $g("net-name").value = $g("m-name").value || "Player";
    hostGame();
  });
  $g("m-join").addEventListener("click", function () {
    $g("net-name").value = $g("m-name").value || "Player";
    $g("net-code").value = $g("m-code").value;
    joinGame();
  });
  $g("m-code").addEventListener("keydown", function (e) {
    if (e.key === "Enter") $g("m-join").click();
  });
  $g("m-local").addEventListener("click", function () {
    enterLobby();
  });
  $g("m-sand").addEventListener("click", function () {
    startSandbox();
  });
  $g("m-cont").addEventListener("click", function () {
    showScreen("game");
    render();
  });
  /* resume the saved / loaded game online: reopen the room with its old join code if that is free */
  function hostSaved() {
    if (NET.role !== "solo" || !G) return;
    if (!peerOK()) {
      netMsg("Online play needs the hosted copy of this page.");
      return;
    }
    $g("net-name").value = $g("m-name").value || "Player";
    hostGame({ loaded: true, room: NET.savedRoom || null });
  }
  $g("m-hostgame").addEventListener("click", hostSaved);
  $g("l-leave").addEventListener("click", leaveToMenu);
  $g("l-start").addEventListener("click", function () {
    lobLockClick();
  });
  $g("l-pv").addEventListener("change", function (e) {
    UI.pv = +e.target.value;
    renderLobby();
  });
  function doLoad() {
    if (NET.role === "guest" || !NET.lobby) return;
    var e = perform({ a: "loadmap", code: $g("l-mcode").value });
    $g("l-status").textContent = e || "Map loaded.";
    if (!e) $g("l-mcode").value = "";
  }
  $g("l-mload").addEventListener("click", doLoad);
  $g("l-mcode").addEventListener("keydown", function (e) {
    if (e.key === "Enter") doLoad();
  });
  $g("l-mtype").addEventListener("change", function (e) {
    if (NET.role === "guest" || !NET.lobby) return;
    NET.lobby.mt = e.target.value;
    perform({ a: "newmap" });
  });
  $g("l-msize").addEventListener("change", function (e) {
    if (NET.role === "guest" || !NET.lobby) return;
    if (lobOn() > lobCap(e.target.value)) {
      e.target.value = NET.lobby.ms || "m";
      $g("l-status").textContent = "Remove kingdoms first: that map size allows up to " + lobCap(e.target.value) + " players.";
      return;
    }
    NET.lobby.ms = e.target.value;
    NET.lobby.pz = false;
    perform({ a: "newmap" });
  });
  $g("l-map").addEventListener("click", function () {
    perform({ a: "newmap" });
  });
  $g("l-copy").addEventListener("click", function () {
    $g("net-copy").click();
    $g("l-status").textContent = "Invite link copied.";
  });
  var ml = $g("menulist"),
    b = document.createElement("button");
  b.type = "button";
  b.setAttribute("role", "menuitem");
  b.textContent = "Main menu";
  b.addEventListener("click", function () {
    if (confirm("Leave to the main menu? An online room will close.")) leaveToMenu();
  });
  ml.appendChild(b);
  var hb = document.createElement("button");
  hb.type = "button";
  hb.id = "m-hostgame-in";
  hb.setAttribute("role", "menuitem");
  hb.hidden = true;
  hb.textContent = "Host this game online";
  hb.addEventListener("click", function () {
    $g("m-name").value = $g("m-name").value || NET.name || "Player";
    hostSaved();
  });
  ml.appendChild(hb);
  try {
    var m = sessionStorage.getItem("ccmsg");
    if (m) {
      $g("m-msg").textContent = m;
      sessionStorage.removeItem("ccmsg");
    }
  } catch (e) {}
}
applyFac(facArr());
function seatTaken(k) {
  return !!NET.seats[k] && !NET.seats[k].host;
}
function localOK(k) {
  return isSeat(k) && !isOff(k) && !seatTaken(k);
}
function humanSeats() {
  return seatKs().filter(function (k) {
    return NET.seats[k];
  });
}
function multi() {
  return (
    NET.role === "guest" ||
    (NET.role === "host" &&
      NET.conns.some(function (c) {
        return c && c.open;
      }))
  );
}
function bAt(at) {
  return (
    (G.battles || []).filter(function (b) {
      return b.at === at;
    })[0] || null
  );
}
function nextLabel() {
  var b = document.getElementById("nextph");
  b.hidden = !!sbFree();
  var nb0 = 0,
    nx = PH[G.ph + 1 >= PH.length ? 1 : G.ph + 1];
  var btl = btCur();
  if (btl && !msOn() && (!multi() || (NET.role === "guest" ? NET.seat : 1) === btl.k)) {
    b.textContent = "\u23f1 End Bullet time";
    return;
  }
  if (!multi()) {
    b.textContent = "Next: " + nx;
    return;
  }
  var need = humanSeats(),
    got = need.filter(function (k) {
      return G.ready && G.ready[k];
    }).length,
    me = G.ready && G.ready[NET.role === "guest" ? NET.seat : 1];
  b.textContent = me
    ? "Waiting for others (" + got + "/" + need.length + ")"
    : "Ready for " + nx + " (" + got + "/" + need.length + ")";
}
function checkReady() {
  if (!G || !G.ready) return;
  var need = humanSeats();
  if (
    need.length &&
    need.every(function (k) {
      return G.ready[k];
    })
  ) {
    var ph = G.ph;
    nextPhase();
    if (G.ph === ph) G.ready = {};
  }
}
function applyIntent(from, it) {
  if (!G || !it || !sbFree()) return applyIntent0(from, it);
  if (it.a === "next" || it.a === "ready")
    return "There are no turns in the sandbox. Use \u201cNew turn\u201d in Sandbox tools to reset once-per-turn abilities.";
  var want = {
    move: "Move",
    buy: "Recruit",
    promote: "Recruit",
    fight: "Combat",
    hitpick: "Combat",
    retreat: "Combat",
    join: "Combat",
    auto: "Combat",
    dice: "Combat",
    discard: "",
  }[it.a];
  if (it.a === "play" || it.a === "playfx") {
    var C0 = ensureCards(),
      k0 = from || +it.as || acting,
      L0 = it.src === "th" ? (C0.th && C0.th[k0]) || [] : C0.hand[k0] || [],
      c0 = cardById(L0[+it.i]);
    if (c0 && c0.phase && c0.phase !== "Any") want = c0.phase;
  }
  var ph0 = G.ph;
  if (want) G.ph = PH.indexOf(want);
  var r;
  try {
    r = applyIntent0(from, it);
  } finally {
    if (G) G.ph = SBPH;
  }
  if (G && G.sandbox) sandboxTick();
  return r;
}
var SBPH = 2;
function sandboxTick() {
  if (!sbFree()) return;
  G.ph = SBPH;
  var open = (G.battles || []).filter(function (b) {
      return !b.done;
    }),
    cs = contested().filter(function (n) {
      return !open.some(function (b) {
        return b.at === n;
      });
    });
  if (cs.length) {
    var keep = open;
    startBattles();
    G.battles = keep.concat(
      G.battles.filter(function (b) {
        return !keep.some(function (x) {
          return x.at === b.at;
        });
      }),
    );
    log(
      "Battle" +
        (cs.length > 1 ? "s" : "") +
        " at " +
        cs
          .map(function (n) {
            return cells[n].name;
          })
          .join(", ") +
        ".",
    );
    G.units.forEach(function (u) {
      u.moved = false;
    });
  }
  if (
    !(G.battles || []).some(function (b) {
      return !b.done;
    })
  ) {
    dungeons();
    cells.forEach(function (c, n) {
      var o = {};
      G.units.forEach(function (u) {
        if (u.at === n && !u.dead) o[u.owner] = 1;
      });
      var k = Object.keys(o).map(Number);
      if (k.length === 2 && allied(k[0], k[1]) && !c.dungeon) {
        var was = c.own2 && ownC(c, k[0]) && ownC(c, k[1]);
        shareCell(c, k[0], k[1]);
        if (!was && !c.sea) log(F[k[0]].name + " and " + F[k[1]].name + " share " + c.name + ".");
      } else if (c.own2 && k.length === 1 && ownC(c, k[0]) && allied(c.owner, c.own2)) {
      } else if (c.sea) {
        var no = k.length === 1 ? k[0] : 0;
        if (c.owner !== no || c.own2) {
          c.owner = no;
          c.own2 = 0;
          c.shp = null;
        }
      } else if (!c.dungeon && k.length === 1 && !noSeat(k[0]) && (c.owner !== k[0] || c.own2)) {
        if (c.owner !== k[0]) log(F[k[0]].name + " captures " + c.name + ".");
        c.owner = k[0];
        c.own2 = 0;
        c.shp = null;
      }
    });
  }
  G.units.forEach(function (u) {
    if (u.dead || u.dice) return;
    u.left = mvOf(u);
  });
  sandGold();
}
function applyIntent0(from, it) {
  if (!G || !it) return "No game loaded.";
  var k = from || +it.as || acting;
  if (G.win && G.win.over && it.a !== "newmap" && it.a !== "loadmap") return "The game is over.";
  if (G.pend && it.a !== "counter" && it.a !== "cardsel" && !PREPLAY) {
    try {
      PENDLOG.push({ from: from, it: JSON.parse(JSON.stringify(it)) });
    } catch (e) {}
  }
  if (!from && !localOK(k)) return "That faction is played by someone else.";
  if (
    ["retreat", "join", "play", "playfx", "next", "ready"].indexOf(it.a) >= 0 &&
    (G.battles || []).some(function (x) {
      return !x.done && x.pk;
    })
  )
    return "Pick a target for the hit first.";
  switch (it.a) {
    case "move": {
      var at0 = it.atk ? allyTarget(k, +it.to) : 0;
      var em = doMove(it.ids || {}, +it.to, k, Array.isArray(it.via) ? it.via.slice(0, 40).map(Number) : null);
      if (!em && at0) {
        if (G.sandbox) allyBreak(k, at0, "attack");
        else {
          G.betray = (G.betray || []).filter(function (x) {
            return !(x.by === k && x.o === at0 && x.at === +it.to);
          });
          G.betray.push({ by: k, o: at0, at: +it.to });
        }
      }
      return em;
    }
    case "allyreq":
    case "allyans":
    case "allycancel":
    case "allybrk":
      return allyIntent(k, it);
    case "allyshow": {
      var to = +it.to;
      if (!allied(k, to)) return "You can only show hidden things to an ally.";
      var on = !!it.on,
        cnt = 0;
      (it.ids || []).forEach(function (id) {
        var u = G.units.filter(function (x) {
          return x.id === +id && x.owner === k;
        })[0];
        if (!u) return;
        u.shw = u.shw || {};
        if (on) u.shw[to] = 1;
        else delete u.shw[to];
        cnt++;
      });
      (it.tids || []).forEach(function (id) {
        var t = (G.traps || []).filter(function (x) {
          return x.id === +id && x.o === k;
        })[0];
        if (!t) return;
        t.shw = t.shw || {};
        if (on) t.shw[to] = 1;
        else delete t.shw[to];
        cnt++;
      });
      return cnt ? "" : "Nothing to share.";
    }
    case "buy":
      return doBuy(String(it.def), k, +it.at);
    case "promote":
      return "Elites are recruited from the unit list now.";
    case "fight": {
      var b = bAt(+it.at);
      if (!b) return "There is no such battle.";
      if (b.done) return "";
      if (xc() && b.xr === G.turn && !b.rs)
        return "Extended combat: this battle has fought its round this turn. It continues next turn.";
      if (from && b.sides.indexOf(from) < 0) return "You aren\u2019t in that battle.";
      if (b.rs) return "Pick a target for the hit first.";
      fightRound(b);
      return "";
    }
    case "hitpick": {
      var bp = bAt(+it.at);
      if (!bp || bp.done || !bp.pk) return "There\u2019s no hit waiting for a target.";
      if (k !== bp.pk.o) return "It\u2019s " + F[bp.pk.o].name + "\u2019s hit to place.";
      return pickHit(bp, +it.o, String(it.d), it.u === undefined ? undefined : +it.u);
    }
    case "retreat": {
      var b2 = bAt(+it.at);
      if (!b2 || b2.done) return "There is no such battle.";
      if (from && b2.sides.indexOf(from) < 0) return "You aren\u2019t in that battle.";
      if (retreatOptions(b2, k).indexOf(+it.dest) < 0) return "That retreat isn\u2019t possible.";
      doRetreat(b2, k, +it.dest);
      return "";
    }
    case "join": {
      var b3 = bAt(+it.at);
      if (!b3 || b3.done) return "There is no such battle.";
      var ids = (it.uids || []).map(Number),
        op = reinfOptions(b3, k),
        list = [];
      Object.keys(op).forEach(function (sp) {
        op[sp].forEach(function (e) {
          if (ids.indexOf(e.u.id) >= 0) list.push(e);
        });
      });
      if (!list.length) return "Nobody can join from there.";
      joinFrom(b3, k, list);
      return "";
    }
    case "dice": {
      var u = G.units.filter(function (x) {
        return x.id === +it.uid;
      })[0];
      if (!u || u.owner !== k) return "That isn\u2019t your unit.";
      u.dm = Math.max(0, +it.i || 0);
      return "";
    }
    case "auto":
      if (
        from &&
        !(G.battles || []).some(function (x) {
          return !x.done && x.sides.indexOf(from) >= 0;
        })
      )
        return "You aren\u2019t in a battle.";
      autoAll();
      return "";
    case "ready": {
      if (!multi()) {
        if (btEnd()) return "";
        nextPhase();
        return "";
      }
      G.ready = G.ready || {};
      var rk = from || 1;
      var btc2 = btCur();
      if (btc2 && btc2.k === rk && !msOn()) {
        btEnd();
        return "";
      }
      G.ready[rk] = !G.ready[rk];
      checkReady();
      return "";
    }
    case "next":
      if (from) return "Only the host can skip ahead.";
      if (btEnd()) return "";
      nextPhase();
      return "";
    case "give":
      if (from) return "Only the host can edit the map.";
      give(+it.zone, +it.owner);
      return "";
    case "spread":
      if (from) return "Only the host can do that.";
      spread();
      return "";
    case "newmap":
      if (from) return "Only the host can start a new map.";
      fresh();
      return "";
    case "loadmap":
      if (from) return "Only the host can load a map.";
      return loadMap(it.code);
    case "elites":
      if (from) return "Only the host can change that.";
      G.elites = !G.elites;
      return "";
    case "deck":
      return doDeck(k, String(it.deck));
    case "tsell":
      return doTSell(k, +it.i);
    case "sbcard":
    case "sbtr":
    case "sbspawn":
    case "sbclear":
    case "sbown":
    case "sbround":
    case "sbheal":
      return doSandbox(k, it);
    case "draw":
      return doDraw(k);
    case "play":
      return wrapPlay(k, it, function () {
        return doPlay(k, +it.i);
      });
    case "playfx":
      return wrapPlay(k, it, function () {
        return doPlayFx(k, +it.i, it.p || {}, it.src);
      });
    case "arcast":
      return doArCast(k, it);
    case "counter":
      return doCounter(k, it.cid);
    case "spick":
      return doStarPick(k, +it.j);
    case "cardsel": {
      var Cs = ensureCards();
      if (!(+it.i >= 0)) {
        if (G.csel && G.csel.k === k) G.csel = null;
        return "";
      }
      {
        var Ls0 = it.src === "th" ? (Cs.th && Cs.th[k]) || [] : Cs.hand[k] || [];
        if (secretCard(Ls0[+it.i])) return "";
      }
      var Ls = it.src === "th" ? (Cs.th && Cs.th[k]) || [] : Cs.hand[k] || [],
        cs = Ls[+it.i];
      if (!cs || !cardById(cs)) return "That Event card isn\u2019t in your hand.";
      G.csel = { k: k, cid: cs, t: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) };
      return "";
    }
    case "bmpick":
      return doBmPick(k, +it.j);
    case "cpdisc":
      return doCpDisc(k, +it.i);
    case "scrydone": {
      var CC = ensureCards();
      if (CC.scry) CC.scry[k] = null;
      return "";
    }
    case "omenpick":
      return doOmenPick(k, +it.j);
    case "swapans":
      return doSwapAns(k, !!it.yes);
    case "discard":
      return doDiscard(k, +it.i);
  }
  return "Unknown action.";
}
function xTidy() {
  if (!xc()) return;
  (G.battles || []).forEach(function (b) {
    if (b.done || b.rs) return;
    var sd = sidesOf(b);
    if (
      sd.some(function (x) {
        return sd.some(function (y) {
          return foe(x, y);
        });
      })
    )
      return;
    if (sd.length > 1) {
      b.done = true;
      b.sides = sd;
      b.log.push(
        "The fighting stops \u2014 " +
          sd
            .map(function (o) {
              return F[o].name;
            })
            .join(" and ") +
          " are now allies.",
      );
    } else {
      var oc = CTX;
      CTX = b;
      try {
        settle(b);
      } finally {
        CTX = oc;
      }
    }
  });
}
function xAdvance() {
  xTidy();
  if (!xc() || PH[G.ph] !== "Combat" || (G.win && G.win.over)) return;
  var bs = G.battles || [];
  if (
    !bs.length ||
    !bs.some(function (b) {
      return b.xr === G.turn;
    })
  )
    return;
  if (
    bs.every(function (b) {
      return xDone(b) && !b.rs;
    })
  ) {
    log("Every battle has fought its round \u2014 on to Conquest.");
    nextPhase();
  }
}
function hidSweep() {
  if (!G || !G.units || !cells) return;
  var ids = {};
  G.units.forEach(function (x) {
    ids[x.id] = x;
  });
  var pf = {};
  G.units.forEach(function (u) {
    if (!u.hid || u.dead || u.ph) return;
    var nm = def(u.def) ? def(u.def).name : "unit";
    if (u.ilc !== undefined) {
      var c = ids[u.ilc];
      if (!c || c.dead) {
        u.hid = false;
        delete u.ilc;
        pf[u.at] = 1;
        log(
          "Poof! With its copy gone, " +
            F[u.owner].name +
            "’s hidden " +
            nm +
            " is revealed at " +
            cells[u.at].name +
            ".",
        );
      }
      return;
    }
    if (u.hidx || !cells[u.at]) return;
    var nb = cells[u.at].nb;
    if (
      G.units.some(function (x) {
        return (
          !x.dead &&
          !x.cd &&
          !x.ph &&
          !noSeat(x.owner) &&
          x.owner !== u.owner &&
          foe(x.owner, u.owner) &&
          (x.at === u.at || nb.indexOf(x.at) >= 0)
        );
      })
    ) {
      u.hid = false;
      log(F[u.owner].name + "’s hidden " + nm + " is spotted at " + cells[u.at].name + ".");
    }
  });
  Object.keys(pf).forEach(function (z) {
    (G.ilpf = G.ilpf || []).push({ t: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), at: +z });
    if (G.ilpf.length > 8) G.ilpf.shift();
  });
}
function commit() {
  try {
    shareFix();
  } catch (e) {}
  try {
    hidSweep();
  } catch (e) {}
  try {
    xAdvance();
  } catch (e) {}
  tSync();
  strandFix();
  sandGold();
  updateFog();
  render();
  save();
  broadcast();
}
function perform(it) {
  if (NET.role === "guest") {
    if (NET.conn && NET.conn.open) NET.conn.send({ t: "act", it: it });
    else {
      logs.unshift("\u26a0 Not connected to the host.");
      render();
    }
    return "";
  }
  var err = applyIntent(0, it);
  if (!err) commit();
  return err;
}
function snapshot(forSeat) {
  var g = G;
  if (forSeat && G && G.cards) {
    g = JSON.parse(JSON.stringify(G));
    if (g.tr)
      g.tr.pile = g.tr.pile.map(function (a) {
        return (a || []).map(function () {
          return null;
        });
      });
    seatKs().forEach(function (k) {
      g.cards.pile[k] = (g.cards.pile[k] || []).map(function () {
        return null;
      });
      if (k !== forSeat)
        g.cards.hand[k] = (g.cards.hand[k] || []).map(function () {
          return null;
        });
      if (g.cards.peek && k !== forSeat) g.cards.peek[k] = null;
      if (g.cards.th && k !== forSeat)
        g.cards.th[k] = (g.cards.th[k] || []).map(function () {
          return null;
        });
      if (g.cards.thr && k !== forSeat) g.cards.thr[k] = [];
    });
    g.units = g.units.filter(function (u) {
      return (
        rvAll(forSeat) ||
        ((!autoHid(u) || u.owner === forSeat || shownTo(u, forSeat)) && !(u.def === "guardian" && !gSeen(u, forSeat)))
      );
    });
    seatKs().forEach(function (k) {
      if (k !== forSeat) {
        if (g.cards.scry) g.cards.scry[k] = null;
        if (g.cards.omen) g.cards.omen[k] = null;
        if (g.cards.sp) g.cards.sp[k] = null;
        if (g.cards.cs) g.cards.cs[k] = 0;
      }
    });
    if (g.traps)
      g.traps = g.traps.filter(function (t) {
        return !t.hid || t.o === forSeat || shownTo(t, forSeat);
      });
    if (g.betray)
      g.betray = g.betray.filter(function (x) {
        return x.by === forSeat;
      });
    if (g.pend && g.pend.hid && g.pend.k !== forSeat) g.pend.cid = null;
    if (g.vgfx && g.vgfx.k !== forSeat) g.vgfx = null;
    if (g.cp && secretCard(g.cp.cid) && g.cp.k !== forSeat) g.cp = null;
    if (g.csel && secretCard(g.csel.cid) && g.csel.k !== forSeat) g.csel = null;
  }
  if (forSeat && g !== G && g.hideUnits && !rvAll(forSeat)) {
    var fv2 = losVisFor(forSeat);
    g.units = g.units.filter(function (u) {
      return u.owner === forSeat || fv2[u.at] !== undefined;
    });
  }
  if (forSeat && g !== G && g.fogOn) {
    if (g.fog && g.fog.rev)
      g.fog.rev = g.fog.rev.map(function (r, k) {
        return k === forSeat ? r : {};
      });
  }
  return {
    G: g,
    o: cells.map(function (c) {
      return c.owner;
    }),
    logs: forSeat
      ? logs
          .filter(function (l) {
            var m = /^\u0001(\d)\u0001/.exec(l);
            return !m || +m[1] === forSeat;
          })
          .slice(0, 150)
      : logs,
    seats: NET.seats.map(function (s) {
      return s ? { n: s.n, host: !!s.host } : null;
    }),
    lobby: NET.lobby || null,
    fac: facArr(),
    away: awayMap(),
  };
}
/* kingdoms whose player has lost their connection: {seat: milliseconds left of the waiting time} */
function awayMap() {
  var o = {};
  Object.keys(NET.away || {}).forEach(function (k) {
    o[k] = Math.max(0, NET.away[k].until - Date.now());
  });
  return o;
}
/* the whole map as plain data; quick = for writing out at once (the save), so nothing is copied first */
function exportMap(quick) {
  if (quick)
    return {
      S: S,
      mt: MT,
      ms: MSZ,
      cells: cells.map(function (c) {
        return Object.assign({}, c, { g: undefined, border: undefined, ring: undefined, b2: undefined, b2p: undefined });
      }),
      regs: regs.map(function (r) {
        return Object.assign({}, r, { tx: undefined, tx2: undefined });
      }),
    };
  return {
    S: S,
    mt: MT,
    ms: MSZ,
    cells: JSON.parse(
      JSON.stringify(cells, function (k, v) {
        return k === "g" || k === "border" || k === "ring" || k === "b2" || k === "b2p" ? undefined : v;
      }),
    ),
    regs: JSON.parse(
      JSON.stringify(regs, function (k, v) {
        return k === "tx" || k === "tx2" ? undefined : v;
      }),
    ),
  };
}
function importMap(m) {
  S = m.S;
  MT = m.mt || "continent";
  setSize(m.ms);
  cells = m.cells;
  regs = m.regs;
  /* pieces of the sender's own drawing are made again here */
  cells.forEach(function (c) {
    delete c.ring;
    delete c.b2;
    delete c.b2p;
  });
  regs.forEach(function (r) {
    delete r.tx2;
  });
  mainLand = [];
  sel = -1;
  moveSel = {};
  reach = null;
  draw();
}
function broadcast() {
  if (NET.role !== "host") return;
  NET.conns.forEach(function (c, k) {
    if (c && c.open) c.send(zPack(c, snapshot(k)));
  });
}
function netMapAll() {
  if (NET.role !== "host") return;
  var m = exportMap();
  NET.conns.forEach(function (c, k) {
    if (!c || !c.open) return;
    c.__z = null;
    c.send({ t: "map", map: m, st: snapshot(k) });
  });
}
function netMsg(t) {
  NET.status = t;
  renderOnline();
  var mm = document.getElementById("m-msg");
  if (mm) mm.textContent = t;
}
function peerOK() {
  return typeof Peer !== "undefined";
}
function nameVal() {
  var v = (document.getElementById("net-name").value || "").replace(/[<>]/g, "").trim().slice(0, 20);
  return v || "Player";
}
function seatsChanged() {
  checkReady();
  render();
  broadcast();
  seatListSync();
}
/* ---- who sits where in an online game (host side) ----
   NET.known[k] = {n: player name, tok: rejoin ticket} is remembered for the whole game (and saved with it), so a
   player who drops or closes the page can come back to their own kingdom: by ticket, by name, or by picking one. */
var AWAYHOLD = 90000;
function newTok() {
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}
function cleanName(v) {
  return (
    String(v || "Guest")
      .replace(/[<>]/g, "")
      .slice(0, 20) || "Guest"
  );
}
function offSeat(k) {
  return NET.lobby ? !(NET.lobby.cfg[k] && !NET.lobby.cfg[k].off) : isOff(k);
}
function seatLive(k) {
  /* __ghost: it looks open, but the page did not answer when it was asked (seatProbe) */
  return !!(NET.conns && NET.conns[k] && NET.conns[k].open && !NET.conns[k].__ghost);
}
/* can a joining player take kingdom k? Not while someone is connected to it, a bot plays it or it has conceded. A kingdom that is
   being held for its player is free to take: friends pick their own */
function seatOpenFor(k) {
  return isSeat(k) && k >= 2 && !offSeat(k) && !seatLive(k) && !(G && !NET.lobby && isBot(k));
}
function openSeatList() {
  var out = [];
  for (var k = 2; k <= MAXP; k++)
    if (seatOpenFor(k))
      out.push({
        seat: k,
        kn: F[k].name,
        col: F[k].c,
        who: (NET.known && NET.known[k] && NET.known[k].n) || "",
      });
  return out;
}
function giveSeat(c, seat, name, owner) {
  NET.known = NET.known || [];
  var kn = NET.known[seat],
    tok = owner && kn && kn.tok ? kn.tok : newTok();
  if (NET.away && NET.away[seat]) {
    clearTimeout(NET.away[seat].t);
    delete NET.away[seat];
  }
  if (NET.conns[seat] && NET.conns[seat] !== c) seatDrop(seat);
  NET.seats[seat] = { n: name, conn: c, tok: tok };
  NET.known[seat] = { n: name, tok: tok };
  NET.conns[seat] = c;
  c.__seat = seat;
  c.__spec = c.__pick = c.__free = null;
  NET.specs = (NET.specs || []).filter(function (x) {
    return x !== c;
  });
  if (
    NET.lobby &&
    NET.lobby.cfg[seat] &&
    !NET.lobby.cfg[seat].knm &&
    name !== "Guest" &&
    name !== "Player"
  ) {
    NET.lobby.cfg[seat].kn = name;
    NET.lobby.cfg[seat].knm = true;
  }
  c.__z = null;
  c.send({ t: "welcome", seat: seat, tok: tok, map: exportMap(), st: snapshot(seat), lib: LIB });
  seatsChanged();
}
/* kingdoms this newcomer played before: `own` = the ones their ticket or name fits, best first. A ticket is sure. A game loaded from
   text has no tickets; there the kingdom their browser remembers for this room counts, after a name that fits exactly one kingdom */
function seatsOf(hello) {
  var name = cleanName(hello && hello.name).toLowerCase(),
    rj = hello && hello.rejoin && typeof hello.rejoin === "object" ? hello.rejoin : null,
    rs = rj ? +rj.seat : 0,
    kt = (NET.known || [])[rs],
    names = [],
    sure = 0,
    was = 0;
  if (rs >= 2 && kt && kt.tok && kt.tok === String(rj.tok)) sure = rs;
  if (rs >= 2 && kt && !kt.tok && NET.savedRoom && NET.savedRoom === NET.code) was = rs;
  for (var k = 2; k <= MAXP; k++) {
    var kn = (NET.known || [])[k];
    if (kn && kn.n && kn.n.toLowerCase() === name && k !== sure) names.push(k);
  }
  if (was && names.length === 1 && name !== "player" && name !== "guest") was = 0;
  if (was && names.indexOf(was) >= 0) names = [];
  return { sure: sure || was, names: names };
}
/* the kingdom to give at once (0 = none): their ticket, or a name that fits exactly one free kingdom. While their own kingdom still
   looks connected the name waits until that connection has been checked */
function seatKnown(hello, checked) {
  var w = seatsOf(hello);
  if (w.sure && seatOpenFor(w.sure)) return w.sure;
  var fr = w.names.filter(seatOpenFor);
  return fr.length === 1 && (checked || !(w.sure && seatLive(w.sure))) ? fr[0] : 0;
}
/* a crashed or closed page can look connected for a long time: ask it, and call back with true when nothing comes back */
var PROBEMS = 3000;
function seatProbe(old, cb) {
  var t0 = Date.now(),
    n0 = old.__heard || 0;
  try {
    old.send({ t: "probe" });
  } catch (e) {}
  var iv = setInterval(function () {
    var heard = (old.__heard || 0) !== n0;
    if (old.open && !heard && Date.now() - t0 < PROBEMS) return;
    clearInterval(iv);
    cb(!heard);
  }, 100);
}
/* take the kingdom away from a connection that no longer answers */
function seatDrop(k) {
  var old = NET.conns[k];
  if (!old) return;
  NET.conns[k] = null;
  old.__seat = 0;
  old.__dead = true;
  try {
    old.close();
  } catch (e) {}
}
/* no kingdom of their own was found: let them choose, or watch when there is nothing to choose */
function seatAsk(c, name) {
  var list = openSeatList();
  if (!list.length) {
    hostSpec(c, name);
    return;
  }
  c.__pick = JSON.stringify(list);
  c.__hello = c.__hello || { name: name };
  NET.asked = (NET.asked || []).filter(function (x) {
    return x !== c && x.open;
  });
  NET.asked.push(c);
  c.send({ t: "pick", seats: list });
}
/* the free kingdoms changed: whoever is choosing or watching gets the new list */
function seatListSync() {
  if (NET.role !== "host") return;
  var list = G && !NET.lobby ? openSeatList() : [],
    sig = JSON.stringify(list);
  NET.asked = (NET.asked || []).filter(function (c) {
    return c.open && !c.__seat && c.__pick;
  });
  NET.asked.forEach(function (c) {
    if (c.__pick === sig) return;
    if (!list.length) {
      c.__pick = null;
      hostSpec(c, cleanName(c.__hello && c.__hello.name));
      return;
    }
    c.__pick = sig;
    c.send({ t: "pick", seats: list });
  });
  (NET.specs || []).forEach(function (c) {
    if (!c.open || c.__free === sig || (!c.__free && !list.length)) return;
    c.__free = sig;
    c.send({ t: "free", seats: list });
  });
}
/* a guest said hello: find them a kingdom */
function hostSeat(c, hello) {
  var name = cleanName(hello && hello.name),
    seat = 0,
    k;
  NET.known = NET.known || [];
  if (G && !NET.lobby) {
    /* a game in progress: ticket first, then name, then let them choose */
    seat = seatKnown(hello);
    if (seat) {
      giveSeat(c, seat, name, true);
      return;
    }
    var busy = seatKs().filter(function (q) {
      return q > 1 && seatLive(q) && !offSeat(q) && NET.conns[q] !== c;
    });
    if (!busy.length) {
      seatAsk(c, name);
      return;
    }
    if (c.__busy) return;
    c.__busy = true;
    c.send({ t: "wait" });
    var left = busy.length;
    busy.forEach(function (q) {
      var old = NET.conns[q];
      seatProbe(old, function (gone) {
        if (gone) old.__ghost = true;
        if (--left) return;
        c.__busy = false;
        if (!c.open || c.__seat || !G || NET.lobby) return;
        var s2 = seatKnown(hello, true);
        if (s2) giveSeat(c, s2, name, true);
        else seatAsk(c, name);
      });
    });
    return;
  } else {
    for (k = 2; k <= MAXP; k++)
      if (!NET.seats[k] && !offSeat(k)) {
        seat = k;
        break;
      }
    /* a switched-off kingdom never blocks a join: the newcomer takes it and it is switched back on */
    if (!seat && NET.lobby && NET.lobby.cfg)
      for (k = 2; k <= MAXP; k++)
        if (!NET.seats[k] && NET.lobby.cfg[k] && NET.lobby.cfg[k].off && lobOn() < lobCap()) {
          NET.lobby.cfg[k].off = false;
          /* the map needs a homeland for them */
          if (ACT.indexOf(k) < 0) fresh(S, MT);
          seat = k;
          break;
        }
    if (!seat) {
      hostSpec(c, name);
      return;
    }
  }
  giveSeat(c, seat, name, false);
}
/* after the host loads a game into an open room, everybody (also who was watching) is seated again: first the players the game
   knows, then the others choose from what is left */
function hostReseatAll() {
  var cs = [];
  (NET.conns || []).forEach(function (c) {
    if (c && c.open) cs.push(c);
  });
  Object.keys(NET.away || {}).forEach(function (k) {
    clearTimeout(NET.away[k].t);
  });
  NET.away = {};
  (NET.specs || []).forEach(function (c) {
    if (c && c.open && cs.indexOf(c) < 0) cs.push(c);
  });
  (NET.asked || []).forEach(function (c) {
    if (c && c.open && cs.indexOf(c) < 0) cs.push(c);
  });
  NET.specs = [];
  NET.asked = [];
  NET.seats = [null, NET.seats[1]];
  NET.conns = [];
  cs.forEach(function (c) {
    c.__seat = 0;
    c.__spec = c.__pick = c.__free = null;
    c.__hello = c.__hello || (c.__sname ? { name: c.__sname } : null);
  });
  cs.filter(function (c) {
    var k = seatKnown(c.__hello);
    if (k) giveSeat(c, k, cleanName(c.__hello && c.__hello.name), true);
    return !k;
  }).forEach(function (c) {
    hostSeat(c, c.__hello);
  });
  seatsChanged();
}
function hostGame(opts) {
  if (NET.role !== "solo") return;
  if (!peerOK()) {
    netMsg("Online play needs the hosted copy of this page.");
    return;
  }
  var loaded = !!(opts && opts.loaded);
  NET.name = nameVal();
  var code = loaded && opts.room ? opts.room : Math.random().toString(36).slice(2, 7);
  netMsg("Opening a room\u2026");
  var p = new Peer("ccq-" + code);
  NET.peer = p;
  p.on("open", function () {
    clearInterval(NET.ka);
    NET.ka = setInterval(function () {
      (NET.conns || []).forEach(function (c) {
        if (c && c.open)
          try {
            c.send({ t: "ka" });
          } catch (e) {}
      });
    }, 25000);
    NET.role = "host";
    NET.code = code;
    NET.seats = [null, { n: NET.name, host: true }, null, null, null];
    NET.conns = [];
    NET.away = {};
    NET.known = loaded ? NET.known || [] : [];
    NET.known[1] = { n: NET.name, tok: null };
    acting = 1;
    netMsg((opts && opts.note ? opts.note + " " : "") + "Room open. Share the code or the invite link.");
    if (loaded) {
      NET.lobby = null;
      showScreen("game");
    } else enterLobby();
    showTab("online");
    render();
    save();
  });
  p.on("connection", function (c) {
    /* a seat is handed out when the guest's hello arrives (it can carry a rejoin ticket) */
    c.on("open", function () {
      c.__wait = setTimeout(function () {
        if (!c.__seat && !c.__hello) hostSeat(c, null);
      }, 3000);
    });
    c.on("data", function (m) {
      if (!m || c.__dead) return;
      c.__heard = (c.__heard || 0) + 1;
      if (c.__ghost) {
        /* it was only asleep, and nobody took its kingdom */
        c.__ghost = false;
        seatListSync();
      }
      if (m.t === "alive") return;
      if (m.t === "resync") return zResync(c);
      if (!c.__seat) {
        if (m.t === "hello") {
          clearTimeout(c.__wait);
          c.__hello = m;
          hostSeat(c, m);
        } else if (m.t === "take" && c.__hello) {
          var tk = +m.seat;
          if (G && !NET.lobby && seatOpenFor(tk)) giveSeat(c, tk, cleanName(c.__hello.name), false);
          /* someone was faster: show what is left */ else seatAsk(c, cleanName(c.__hello.name));
        } else if (m.t === "spec" && c.__hello) {
          c.__pick = null;
          hostSpec(c, cleanName(c.__hello.name));
          seatListSync();
        }
        return;
      }
      var seat = c.__seat;
      if (m.t === "hello") return;
      else if (m.t === "cfg") {
        if (NET.lobby && m.p && typeof m.p === "object") {
          var ce = setCfg(seat, { kn: m.p.kn, col: m.p.col, dk: m.p.dk, rd: m.p.rd, vg: m.p.vg });
          if (ce) c.send({ t: "reject", msg: ce });
        }
      } else if (m.t === "act") {
        var err = applyIntent(seat, m.it);
        if (err) c.send({ t: "reject", msg: err, pop: HIDPOP || undefined });
        else commit();
        HIDPOP = "";
      } else if (m.t === "chat") {
        var ce2 = chatRoute(seat, +m.to, m.tx);
        if (ce2) c.send({ t: "reject", msg: ce2 });
      } else if (m.t === "mark") {
        mrkFrom(seat, m.x);
      } else if (m.t === "ping") {
        pingRelay(seat, +m.x, +m.y);
      }
    });
    c.on("close", function () {
      clearTimeout(c.__wait);
      var sd = c.__seat;
      if (sd && NET.conns[sd] === c) {
        NET.conns[sd] = null;
        var tk = NET.seats[sd] && NET.seats[sd].tok;
        if (G && !NET.lobby && tk) {
          /* mid-game: hold the kingdom for a while so the player can reconnect to it */
          var hold = NET.awayHold || AWAYHOLD;
          NET.away = NET.away || {};
          clearTimeout(NET.away[sd] && NET.away[sd].t);
          NET.away[sd] = {
            tok: tk,
            until: Date.now() + hold,
            t: setTimeout(function () {
              if (NET.away && NET.away[sd] && !seatLive(sd)) {
                delete NET.away[sd];
                NET.seats[sd] = null;
                if (acting === sd) acting = 1;
                seatsChanged();
              }
            }, hold),
          };
          log(
            crGpSeat(sd)
              ? crGpName() + " lost their connection. They can come back as the god at any time."
              : F[sd].name +
                  " lost their connection. Their kingdom is held for " +
                  Math.round(hold / 1000) +
                  " seconds; they can rejoin at any time.",
          );
          seatsChanged();
        } else {
          NET.seats[sd] = null;
          if (acting === sd) acting = 1;
          seatsChanged();
        }
      }
    });
  });
  p.on("error", function (e) {
    if (e && e.type === "unavailable-id" && NET.role === "solo") {
      NET.peer = null;
      hostGame(
        loaded ? { loaded: true, room: null, note: "The old join code is still in use, so this room has a new code." } : undefined,
      );
      return;
    }
    netMsg("Network problem: " + ((e && e.type) || e));
  });
}
function applyState(st) {
  var pp = G ? G.ph : -1,
    pt = G ? G.turn : -1;
  if (st.fac) applyFac(st.fac);
  NET.lobby = st.lobby || null;
  G = st.G;
  cells.forEach(function (c, i) {
    if (st.o[i] !== undefined) c.owner = st.o[i];
  });
  logs = st.logs || [];
  NET.seats = st.seats || NET.seats;
  NET.awayMs = st.away || {};
  NET.awayAt = Date.now();
  if (G.ph !== pp || G.turn !== pt) {
    moveSel = {};
    reach = null;
    if (PH[G.ph] === "Combat" && G.battles && G.battles.length) showTab("zone");
    else if (G.ph === 0 || G.ph === 2 || G.ph === 5) showTab("zone");
  }
  syncScreen();
  render();
}
function guestMsg(m) {
  if (!m || !m.t) return;
  if (m.t === "welcome") {
    saveNow();
    NET.role = "guest";
    NET.spec = false;
    NET.free = [];
    NET.seat = m.seat;
    NET.tok = m.tok || null;
    try {
      localStorage.setItem("cc-room-" + NET.code, JSON.stringify({ seat: m.seat, tok: m.tok, n: NET.name }));
    } catch (e) {}
    try {
      seatPickClose();
    } catch (e) {}
    G = null;
    if (m.lib) {
      LIB = m.lib;
      renderCards();
      rebuildPal();
    }
    importMap(m.map);
    acting = m.seat;
    applyState(m.st);
    netMsg("Connected. You play " + F[m.seat].name + ".");
    showTab("zone");
  } else if (m.t === "state") applyState(m.st);
  else if (m.t === "chat") {
    if (m.m) chatGot(m.m);
  } else if (m.t === "ping") {
    if (m.p) pingShow(m.p);
  } else if (m.t === "crcast") {
    crHeard(m);
  } else if (m.t === "marks") {
    mrkGot(m.v);
  } else if (m.t === "map") {
    G = null;
    importMap(m.map);
    applyState(m.st);
  } else if (m.t === "reject") {
    bmsg = m.msg;
    if (Date.now() - UPMV < 5000) upOpen = true;
    logs.unshift("\u26a0 " + m.msg);
    if (m.pop) hidPopup(m.pop);
    render();
  } else if (m.t === "lib") {
    LIB = m.lib;
    renderCards();
  } else if (m.t === "probe") {
    /* the host asks if this page is still here */
    if (NET.conn && NET.conn.open) NET.conn.send({ t: "alive" });
  } else if (m.t === "wait") {
    netMsg("Looking for your kingdom\u2026");
  } else if (m.t === "pick") {
    netMsg("Choose your kingdom.");
    seatPickOpen(m.seats || []);
  } else if (m.t === "full") {
    try {
      seatPickClose();
    } catch (e) {}
    netMsg("That game is full.");
  }
}
/* guest side of the link to the host; if it drops mid-game we reconnect to the same seat instead of reloading */
function savedTicket(code) {
  try {
    var t = JSON.parse(localStorage.getItem("cc-room-" + code));
    return t && t.seat && t.tok ? { seat: +t.seat, tok: String(t.tok) } : null;
  } catch (e) {
    return null;
  }
}
function guestConnect(p, code) {
  var c = p.connect("ccq-" + code, { reliable: true });
  NET.conn = c;
  NET.code = code;
  c.on("open", function () {
    NET.tries = 0;
    clearInterval(NET.ka);
    /* a quiet ping now and then keeps routers from dropping an idle link */
    NET.ka = setInterval(function () {
      if (NET.conn === c && c.open)
        try {
          c.send({ t: "ka" });
        } catch (e) {}
    }, 25000);
    c.send({
      t: "hello",
      name: NET.name,
      rejoin: NET.seat && NET.tok ? { seat: NET.seat, tok: NET.tok } : savedTicket(code),
    });
  });
  c.on("data", guestMsg);
  c.on("close", function () {
    guestLost(p, code, c);
  });
  c.on("error", function () {
    guestLost(p, code, c);
  });
}
function guestGiveUp() {
  try {
    sessionStorage.setItem("ccmsg", "The host disconnected. Ask them to host again and rejoin.");
  } catch (e) {}
  netMsg("The host disconnected.");
  location.hash = "";
  location.reload();
}
function guestLost(p, code, c) {
  if (NET.role !== "guest" || NET.conn !== c) return;
  NET.conn = null;
  NET.tries = (NET.tries || 0) + 1;
  if (!NET.seat || !NET.tok || NET.tries > 25) {
    guestGiveUp();
    return;
  }
  netMsg("Connection lost. Reconnecting\u2026 (" + NET.tries + ")");
  setTimeout(function () {
    if (NET.role !== "guest" || NET.conn) return;
    var q = p;
    if (!q || q.destroyed || q.disconnected) {
      q = new Peer();
      NET.peer = q;
      q.on("open", function () {
        guestConnect(q, code);
      });
      q.on("error", function () {
        guestLost(q, code, null);
      });
    } else guestConnect(q, code);
  }, 2000);
}
function joinGame() {
  if (NET.role !== "solo" || NET.peer) return;
  if (!peerOK()) {
    netMsg("Online play needs the hosted copy of this page.");
    return;
  }
  var code = (document.getElementById("net-code").value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  if (!code) {
    netMsg("Type the host\u2019s code first.");
    return;
  }
  NET.name = nameVal();
  netMsg("Connecting\u2026");
  var p = new Peer();
  NET.peer = p;
  p.on("open", function () {
    guestConnect(p, code);
  });
  p.on("error", function (e) {
    netMsg(
      e && e.type === "peer-unavailable" ? "No game found with that code." : "Network problem: " + ((e && e.type) || e),
    );
    NET.peer = null;
    try {
      p.destroy();
    } catch (x) {}
  });
  setTimeout(function () {
    if (NET.role === "solo" && NET.peer) {
      netMsg("Couldn\u2019t reach that game. Check the code and try again.");
      try {
        NET.peer.destroy();
      } catch (x) {}
      NET.peer = null;
    }
  }, 20000);
}
function leaveNet() {
  if (NET.role === "guest") {
    try {
      NET.peer.destroy();
    } catch (e) {}
    location.hash = "";
    location.reload();
    return;
  }
  NET.conns.forEach(function (c) {
    try {
      c && c.close();
    } catch (e) {}
  });
  try {
    NET.peer && NET.peer.destroy();
  } catch (e) {}
  NET.role = "solo";
  NET.peer = null;
  NET.conns = [];
  NET.seats = seatArr(null);
  NET.code = "";
  netMsg("Online room closed. You can keep playing on this screen.");
  render();
}
function checkHashJoin() {
  var m = /#join=([a-z0-9]+)/i.exec(location.hash || "");
  if (m) {
    document.getElementById("net-code").value = m[1];
    var mc = document.getElementById("m-code");
    if (mc) mc.value = m[1];
    showTab("online");
    netMsg(peerOK() ? "Enter your name and press Join game." : "Online play needs the hosted copy of this page.");
  }
}
function applyRoleUI() {
  var A = document.getElementById("actsel"),
    opts = [],
    k;
  /* 100 + k = the champion of the fallen kingdom k (998-cr-champ) */
  if (NET.role === "guest") opts = [NET.seat];
  else {
    for (k = 1; k <= MAXP; k++) if (localOK(k)) opts.push(k);
    crLocals().forEach(function (q) {
      opts.push(100 + q);
    });
  }
  if (opts.length && opts.indexOf(acting) < 0 && acting !== CRS) acting = opts[0];
  var sig =
    opts.join(",") +
    "|" +
    opts
      .map(function (x) {
        return x > 100 ? crChName(x - 100) : F[x].name;
      })
      .join(",");
  if (A.getAttribute("data-sig") !== sig) {
    A.innerHTML = "";
    opts.forEach(function (x) {
      var o = document.createElement("option");
      o.value = x;
      o.textContent = x > 100 ? crChName(x - 100) : F[x].name;
      A.appendChild(o);
    });
    A.setAttribute("data-sig", sig);
  }
  A.value = String(acting === CRS ? 100 + crMe() : acting);
  A.disabled = opts.length < 2;
  if (A.parentNode) A.parentNode.style.display = opts.length < 2 ? "none" : "";
  var h = NET.role !== "guest";
  ["newmap", "eliteopt"].forEach(function (id) {
    document.getElementById(id).hidden = !h;
  });
  document.getElementById("tools").hidden = !h;
  var im = document.getElementById("cd-import");
  if (im) im.hidden = !h;
  var ca = document.getElementById("cd-clear");
  if (ca) ca.hidden = !h;
  var cr = document.getElementById("cd-reset");
  if (cr) cr.hidden = !h;
}
function renderOnline() {
  var m = document.getElementById("net-msg");
  if (!m) return;
  m.textContent =
    NET.status ||
    (peerOK()
      ? "Host a game and share the code. Friends join from their own browser, no account needed."
      : "Online play needs the hosted copy of this page.");
  var solo = NET.role === "solo";
  document.getElementById("net-start").hidden = !solo;
  document.getElementById("net-joinbox").hidden = !solo;
  document.getElementById("net-room").hidden = solo;
  document.getElementById("net-roomtext").textContent =
    NET.role === "host"
      ? "Share this code or the invite link:"
      : NET.role === "guest"
        ? "You are in room " + NET.code.toUpperCase() + " and play " + F[NET.seat].name + "."
        : "";
  document.getElementById("net-code-show").textContent = NET.role === "host" ? NET.code.toUpperCase() : "";
  document.getElementById("net-code-show").hidden = NET.role !== "host";
  document.getElementById("net-copy").hidden = NET.role !== "host";
  var S2 = document.getElementById("net-seats");
  S2.innerHTML = "";
  seatKs().forEach(function (k) {
    var r = mk("div", null, "urow"),
      d = mk("span");
    d.className = "dot";
    d.style.borderColor = F[k].c;
    r.appendChild(d);
    var s = NET.seats[k];
    var who = s
      ? s.n +
        (s.host ? " (host)" : "") +
        ((NET.role === "guest" && k === NET.seat) || (NET.role === "host" && s.host) ? " \u00b7 you" : "")
      : solo
        ? "This screen"
        : NET.role === "host"
          ? "Open (you control it until someone joins)"
          : "Open";
    r.appendChild(mk("span", F[k].name + ": " + who));
    S2.appendChild(r);
  });
}
var CPH = ["Draw", "Move", "Combat", "Conquest", "Recruit", "Income", "Any"],
  BUILTIN_LIB = null,
  LIB = { decks: [], cards: [] },
  DCOL = [
    "#c0392b",
    "#2e86c1",
    "#7d3c98",
    "#d4ac0d",
    "#1e8449",
    "#ca6f1e",
    "#5d6d7e",
    "#148f77",
    "#a04000",
    "#2874a6",
    "#884ea0",
    "#cb4335",
  ],
  PMAP = {
    draw: "Draw",
    "draw phase": "Draw",
    start: "Draw",
    "start of turn": "Draw",
    move: "Move",
    movement: "Move",
    "move phase": "Move",
    combat: "Combat",
    battle: "Combat",
    fight: "Combat",
    "combat phase": "Combat",
    "combat reaction": "Combat",
    conquest: "Conquest",
    capture: "Conquest",
    "conquest phase": "Conquest",
    recruit: "Recruit",
    reinforce: "Recruit",
    reinforcement: "Recruit",
    reinforcements: "Recruit",
    "reinforce phase": "Recruit",
    income: "Income",
    economy: "Income",
    "income phase": "Income",
    any: "Any",
    anytime: "Any",
    "any time": "Any",
    reaction: "Any",
    instant: "Any",
  };
function slug(t) {
  return (
    String(t)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "x"
  );
}
function cleanMd(t) {
  return String(t == null ? "" : t)
    .replace(/\*\*|__|`/g, "")
    .replace(/^[*_]+|[*_]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
function normPhase(p) {
  return (
    PMAP[
      cleanMd(p)
        .toLowerCase()
        .replace(/[^a-z ]/g, "")
        .trim()
    ] || ""
  );
}
function newParse(fmt) {
  return { decks: [], cards: [], warnings: [], skipped: 0, format: fmt };
}
function deckIn(o, name, tag) {
  var id = slug(name),
    d = o.decks.filter(function (x) {
      return x.id === id;
    })[0];
  if (!d) {
    d = { id: id, name: name, tagline: "", color: DCOL[o.decks.length % DCOL.length] };
    o.decks.push(d);
  }
  if (tag && !d.tagline) d.tagline = cleanMd(tag);
  return d;
}
function addCard(o, c) {
  var name = cleanMd(c.name),
    text = cleanMd(c.text);
  if (!name || !text) {
    o.warnings.push(
      "Skipped a line with no " + (name ? "effect text" : "card name") + (name ? " (" + name + ")" : "") + ".",
    );
    return;
  }
  var ph = normPhase(c.phase);
  if (!c.phase) o.warnings.push("\u201c" + name + "\u201d has no phase.");
  else if (!ph) o.warnings.push("\u201c" + name + "\u201d has an unknown phase \u201c" + cleanMd(c.phase) + "\u201d.");
  var d = deckIn(o, cleanMd(c.deck) || "Unsorted", c.tagline),
    id = d.id + "-" + slug(name),
    n = 2,
    base = id;
  while (
    o.cards.some(function (x) {
      return x.id === id;
    })
  ) {
    if (n === 2)
      o.warnings.push("Duplicate card name \u201c" + name + "\u201d in " + d.name + " was kept as a separate card.");
    id = base + "-" + n++;
  }
  o.cards.push({
    id: id,
    deck: d.id,
    name: name,
    phase: ph,
    text: text,
    amount: Math.max(1, parseInt(c.amount, 10) || 1),
    cost: Math.max(0, parseInt(c.cost, 10) || 0),
    fx: String(c.fx || "").trim(),
    tags: Array.isArray(c.tags)
      ? c.tags.map(String)
      : c.tags
        ? String(c.tags)
            .split(/[;,]/)
            .map(function (x) {
              return x.trim();
            })
            .filter(Boolean)
        : [],
  });
}
function lineCard(b) {
  var am = 1,
    m = /^(\d+)\s*[x\u00d7]\s+(.*)$/i.exec(b);
  if (m) {
    am = +m[1];
    b = m[2];
  }
  var c = lineCard0(b);
  if (c) c.amount = am;
  return c;
}
function lineCard0(b) {
  var m,
    N = "[:\\u2014\\u2013\\-]";
  if ((m = new RegExp("^\\*\\*(.+?)\\*\\*\\s*\\(([^)]*)\\)\\s*" + N + "\\s*(.+)$").exec(b)))
    return { name: m[1], phase: m[2], text: m[3] };
  if (
    (m = new RegExp(
      "^(Draw|Move|Combat|Conquest|Recruit|Income|Any)\\s*" +
        N +
        "\\s*\\**([^:\\u2014\\u2013*]{2,45}?)\\**\\s*" +
        N +
        "\\s+(.+)$",
      "i",
    ).exec(b))
  )
    return { phase: m[1], name: m[2], text: m[3] };
  if ((m = new RegExp("^([A-Za-z][^:()\\u2014\\u2013]{1,45}?)\\s*\\(([^)]*)\\)\\s*" + N + "\\s*(.+)$").exec(b))) {
    if (normPhase(m[2])) return { name: m[1], phase: m[2], text: m[3] };
  }
  if ((m = new RegExp("^\\*\\*(.+?)\\*\\*\\s*" + N + "\\s*(.+)$").exec(b)))
    return { name: m[1], phase: "", text: m[2] };
  if ((m = /^\*\*(.+?)\*\*\s+(.+)$/.exec(b))) return { name: m[1], phase: "", text: m[2] };
  return null;
}
function colMap(names) {
  var ix = {};
  names.forEach(function (n, i) {
    n = String(n).toLowerCase().trim();
    if (/^(amount|qty|copies|count)$/.test(n) && ix.amount === undefined) ix.amount = i;
    else if (/^(card|name|title)$/.test(n) && ix.name === undefined) ix.name = i;
    else if (/phase|when|timing/.test(n) && ix.phase === undefined) ix.phase = i;
    else if (/effect|text|ability|description|rules/.test(n) && ix.text === undefined) ix.text = i;
    else if (/^deck/.test(n) && ix.deck === undefined) ix.deck = i;
    else if (/cost|price/.test(n) && ix.cost === undefined) ix.cost = i;
    else if (/^fx/.test(n) && ix.fx === undefined) ix.fx = i;
    else if (/tag/.test(n) && ix.tags === undefined) ix.tags = i;
  });
  return ix;
}
function rowCard(ix, cells, head) {
  var g = function (k) {
    return ix[k] === undefined ? "" : cells[ix[k]] || "";
  };
  return {
    deck: g("deck") || head,
    name: g("name"),
    phase: g("phase"),
    text: g("text"),
    cost: g("cost"),
    fx: g("fx"),
    tags: g("tags"),
    amount: g("amount"),
  };
}
function csvRows(t) {
  var rows = [],
    row = [],
    f = "",
    q = false,
    i,
    c;
  for (i = 0; i < t.length; i++) {
    c = t.charAt(i);
    if (q) {
      if (c === '"') {
        if (t.charAt(i + 1) === '"') {
          f += '"';
          i++;
        } else q = false;
      } else f += c;
    } else if (c === '"') q = true;
    else if (c === ",") {
      row.push(f);
      f = "";
    } else if (c === "\n") {
      row.push(f);
      rows.push(row);
      row = [];
      f = "";
    } else f += c;
  }
  row.push(f);
  rows.push(row);
  return rows.filter(function (r) {
    return r.some(function (x) {
      return x.trim();
    });
  });
}
function fromCsv(t) {
  var o = newParse("csv"),
    rows = csvRows(t),
    ix = colMap(rows[0]);
  if (ix.name === undefined || ix.text === undefined) {
    o.warnings.push("The CSV needs a header row with name and effect columns.");
    return o;
  }
  rows.slice(1).forEach(function (r) {
    addCard(o, rowCard(ix, r, ""));
  });
  return o;
}
function fromJson(x) {
  var o = newParse("json"),
    arr = Array.isArray(x) ? x : (x && x.cards) || [],
    dn = {};
  ((x && x.decks) || []).forEach(function (d) {
    if (d && d.name) {
      dn[d.id || slug(d.name)] = d.name;
      deckIn(o, d.name, d.tagline);
      var dd = o.decks[o.decks.length - 1];
      if (d.color) dd.color = d.color;
      if (d.kind) dd.kind = d.kind;
    }
  });
  if (!arr.length) o.warnings.push("The JSON had no cards in it.");
  arr.forEach(function (c) {
    c = c || {};
    addCard(o, {
      deck: dn[c.deck] || c.deck || c.deckName,
      name: c.name || c.card || c.title,
      phase: c.phase,
      text: c.text || c.effect || c.description,
      cost: c.cost,
      fx: c.fx,
      tags: c.tags,
      amount: c.amount,
    });
  });
  return o;
}
function fromText(t) {
  var o = newParse("text"),
    secs = [],
    cur = null,
    tbl = null;
  function sec(h) {
    cur = { head: h, tag: "", c: [] };
    secs.push(cur);
    tbl = null;
  }
  t.split("\n").forEach(function (raw) {
    var ln = raw.trim();
    if (!ln) {
      tbl = null;
      return;
    }
    var h = /^#{1,6}\s+(.+)$/.exec(ln);
    if (h) {
      sec(cleanMd(h[1]));
      return;
    }
    if (!cur) sec("");
    var it = /^[*_]([^*_\s][^*_]*[^*_\s])[*_]$/.exec(ln);
    if (it && !cur.c.length && !cur.tag) {
      cur.tag = cleanMd(it[1]);
      return;
    }
    if (ln.charAt(0) === "|") {
      var cells = ln
        .replace(/^\||\|$/g, "")
        .split("|")
        .map(function (x) {
          return x.trim();
        });
      if (
        cells.every(function (x) {
          return /^:?-{2,}:?$/.test(x);
        })
      )
        return;
      if (!tbl) {
        var ix = colMap(cells);
        if (ix.name !== undefined && ix.text !== undefined) {
          tbl = ix;
          return;
        }
        tbl = { phase: 0, name: 1, text: 2 };
      }
      cur.c.push(rowCard(tbl, cells, cur.head));
      return;
    }
    var b = ln.replace(/^(?:[-*\u2022]|\d+[.)])\s+/, ""),
      c = lineCard(b);
    if (c) {
      c.deck = cur.head;
      cur.c.push(c);
      return;
    }
    o.skipped++;
  });
  secs.forEach(function (s) {
    if (
      s.c.some(function (c) {
        return normPhase(c.phase);
      })
    ) {
      s.c.forEach(function (c) {
        c.deck = c.deck || s.head;
        c.tagline = s.tag;
        addCard(o, c);
      });
    } else o.skipped += s.c.length;
  });
  return o;
}
function parseCards(text) {
  text = String(text || "")
    .replace(/\r/g, "")
    .trim();
  if (!text) {
    var o = newParse("empty");
    o.warnings.push("Nothing to import yet.");
    return o;
  }
  if (/^[\[{]/.test(text)) {
    try {
      return fromJson(JSON.parse(text));
    } catch (e) {
      var o2 = newParse("json");
      o2.warnings.push("That looks like JSON but could not be read: " + e.message);
      return o2;
    }
  }
  var first = text.split("\n")[0];
  if (
    first.indexOf(",") > 0 &&
    first.charAt(0) !== "#" &&
    first.charAt(0) !== "|" &&
    /(^|,)\s*"?(name|card|title)"?\s*(,|$)/i.test(first) &&
    /(effect|text|description)/i.test(first)
  )
    return fromCsv(text);
  return fromText(text);
}
function mergeLib(base, add, replace) {
  if (replace)
    return {
      decks: add.decks.map(function (d) {
        return Object.assign({}, d);
      }),
      cards: add.cards.slice(),
      defs: add.defs || base.defs || [],
    };
  var L = { decks: base.decks.slice(), cards: base.cards.slice(), defs: base.defs || [] };
  add.decks.forEach(function (d) {
    var i = L.decks.findIndex(function (x) {
      return x.id === d.id;
    });
    if (i < 0) L.decks.push(d);
    else L.decks[i] = Object.assign({}, L.decks[i], d);
  });
  add.cards.forEach(function (c) {
    var i = L.cards.findIndex(function (x) {
      return x.id === c.id;
    });
    if (i < 0) L.cards.push(c);
    else L.cards[i] = c;
  });
  return L;
}
function rebuildPal() {
  try {
    var ds = ((LIB && LIB.decks) || []).filter(function (d) {
      return d && d.id !== "chaos" && d.id !== "none" && !d.kind && /^#[0-9a-fA-F]{6}$/.test(d.color || "");
    });
    /* the colour swatches keep their original deck order (_po), even when the deck lists are reordered */
    ds.sort(function (x, y) {
      return (x._po === undefined ? 1e6 : x._po) - (y._po === undefined ? 1e6 : y._po);
    });
    if (!ds.length) return;
    function mix(h, t, a) {
      var n = parseInt(h.slice(1), 16),
        r = n >> 16,
        g = (n >> 8) & 255,
        b = n & 255;
      r = Math.round(r + (t - r) * a);
      g = Math.round(g + (t - g) * a);
      b = Math.round(b + (t - b) * a);
      return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
    }
    PAL.length = 0;
    ds.forEach(function (d) {
      PAL.push({
        n: d.name,
        c: mix(
          d.color,
          255,
          (function (h) {
            var n = parseInt(h.slice(1), 16);
            return (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255;
          })(d.color) < 0.2
            ? 0.28
            : 0.22,
        ),
        h: mix(d.color, 0, 0.18),
        dk: d.id,
      });
    });
    var old = [
      { n: "Red", c: "#ff5a4a", h: "#b33f34" },
      { n: "Blue", c: "#4a7dff", h: "#3057b3" },
      { n: "Yellow", c: "#e8f53a", h: "#98a51c" },
      { n: "Green", c: "#4fd45e", h: "#3b9a47" },
    ];
    while (PAL.length < 4) PAL.push(old[PAL.length]);
    var pref = ["momentum", "blood", "nature", "undead", "greed", "stars", "stone", "fate"],
      used = [];
    for (var k = 1; k <= MAXP; k++) {
      var ix = -1;
      for (var j = 0; j < PAL.length; j++)
        if (PAL[j].dk === pref[k - 1] && used.indexOf(j) < 0) {
          ix = j;
          break;
        }
      if (ix < 0)
        for (j = 0; j < PAL.length; j++)
          if (used.indexOf(j) < 0) {
            ix = j;
            break;
          }
      used.push(ix);
      DEFC[k] = ix < 0 ? 0 : ix;
    }
    if (!applyFac.sig)
      for (var q = 1; q <= MAXP; q++) {
        FC[q] = DEFC[q];
        try {
          document.documentElement.style.setProperty("--c" + q, PAL[FC[q]].c);
          if (typeof TER !== "undefined" && TER["home" + q]) TER["home" + q].c = PAL[FC[q]].h;
        } catch (e) {}
      }
  } catch (e) {}
}
/* starts from the built-in cards; 998-own-decks.js adds what the player made and knows about a cleared library */
function loadLib() {
  LIB = BUILTIN_LIB || { decks: [], cards: [] };
  try {
    fixTexts();
  } catch (e) {}
  if (LIB && LIB.cards && !LIB.fix12) {
    if (
      !LIB.cards.some(function (c) {
        return c.id === "momentum-bullet-time";
      })
    ) {
      var rfx = LIB.cards.filter(function (c) {
        return c.id === "momentum-reflexes";
      })[0];
      if (rfx && rfx.amount > 1) {
        rfx.amount--;
        LIB.cards.push({
          id: "momentum-bullet-time",
          deck: "momentum",
          name: "Bullet time",
          phase: "Any",
          text: "Take your next Move phase before everyone else: other kingdoms can\u2019t move until you end your move",
          amount: 1,
          cost: 0,
          fx: "",
          tags: [],
        });
      }
    }
    LIB.fix12 = 1;
  }
  if (LIB && LIB.cards && !LIB.fix13) {
    var fsd = LIB.cards.filter(function (c) {
      return c.id === "fate-future-sight";
    })[0];
    if (fsd && fsd.name === "Future sight") {
      fsd.name = "Dowsing";
      if (
        fsd.amount > 1 &&
        !LIB.cards.some(function (c) {
          return c.id === "fate-rewind";
        })
      ) {
        fsd.amount--;
        LIB.cards.push({
          id: "fate-rewind",
          deck: "fate",
          name: "Future sight",
          phase: "Move",
          text: "Undo your moves this Move phase: your units return to where they started it and can move again",
          amount: 1,
          cost: 0,
          fx: "",
          tags: [],
        });
      }
    }
    LIB.cards.forEach(function (c) {
      if (
        c.id === "fate-rewrite" &&
        (c.text === "Pick a unit: every roll it makes until the end of the round is its highest or lowest value" ||
          c.text === "Pick any roll: it rolls its highest or lowest value")
      )
        c.text = "Pick a unit: every die of its next roll lands on its highest or lowest value";
    });
    LIB.fix13 = 1;
  }
  if (LIB && LIB.cards && !LIB.fix14) {
    LIB.cards.forEach(function (c) {
      if (c.id === "momentum-momentum" && c.name === "Momentum") c.name = "Onslaught";
    });
    LIB.fix14 = 1;
  }
  if (LIB && LIB.cards && !LIB.fix15) {
    LIB.cards.forEach(function (c) {
      if (c.id === "momentum-forced-march" && c.text === "One unit gets to move again")
        c.text = "One unit gets to move again, in any phase";
    });
    LIB.fix15 = 1;
  }
  if (LIB && LIB.decks && !LIB.fix16) {
    LIB.decks.forEach(function (d) {
      if (d.id === "fate" && d.color === "#e67e22") d.color = "#f2f2f2";
    });
    LIB.fix16 = 1;
  }
  if (LIB && LIB.cards && !LIB.fix17) {
    LIB.cards.forEach(function (c) {
      if (c.id === "undead-silence" && c.name === "Silence") c.name = "Atrophy";
    });
    LIB.fix17 = 1;
  }
  if (LIB && LIB.cards && !LIB.fix11) {
    LIB.cards.forEach(function (c) {
      if (c.id === "fate-counterspell" && c.name === "Counterspell") c.name = "Premonition";
    });
    LIB.fix11 = 1;
  }
  if (LIB && LIB.cards && !LIB.fix10) {
    LIB.cards.forEach(function (c) {
      if (c.id === "fate-windfall") {
        c.id = "fate-unravel";
        c.name = "Unravel";
        c.phase = "Move";
        c.text =
          "Pick an enemy group that moved this turn: it returns to where it started and can\u2019t move again this turn";
      }
    });
    LIB.fix10 = 1;
  }
  if (LIB && LIB.decks && !LIB.fix9) {
    LIB.decks.forEach(function (d) {
      if (d.id === "undead" && d.color === "#5d6d7e") d.color = "#8e44ad";
      if (d.id === "fate" && (d.color === "#7d3c98" || d.color === "#e67e22")) d.color = "#f2f2f2";
      if (d.kind === "chaos" && d.color === "#e67e22") d.color = "#c0392b";
    });
    LIB.fix9 = 1;
  }
  if (LIB && LIB.cards && !LIB.fix8) {
    LIB.cards.forEach(function (c) {
      if (c.id === "fate-reversal-of-fortune") {
        c.phase = "Any";
        c.text = "All hidden units, including dungeon guardians, are revealed to you for one round";
      }
    });
    LIB.fix8 = 1;
  }
  if (LIB && LIB.cards && !LIB.fix7) {
    LIB.cards.forEach(function (c) {
      if (c.id === "greed-treasure-broker") c.text = "Pay 5g: steal one treasure card from another player";
    });
    LIB.fix7 = 1;
  }
  if (LIB && LIB.cards && !LIB.fix1) {
    LIB.cards.forEach(function (c) {
      if (c.name === "Summon Storm" && c.amount === 2) c.amount = 1;
    });
    LIB.fix1 = 1;
  }
  if (LIB && LIB.cards && !LIB.fix3) {
    LIB.cards.forEach(function (c) {
      if ((c.name === "Favoured" || c.name === "Unlucky") && c.amount === 3) c.amount = 2;
    });
    LIB.fix3 = 1;
  }
  if (LIB && LIB.decks && !LIB.fix2) {
    LIB.decks.forEach(function (d) {
      if (d.kind === "chaos" && /all its copies/.test(d.tagline || "")) d.tagline = "One of every card";
    });
    LIB.fix2 = 1;
  }
  if (LIB && LIB.cards && !LIB.fix4) {
    LIB.cards.forEach(function (c) {
      if (c.id === "undead-noxious-gas" && c.text === "Place a trap that can be seen by all players that deals 1 hit")
        c.text =
          "Place a hidden trap that, when triggered, marks the space for 3 turns. Enemy units that move through the marked space have their move score reduced by 1";
    });
    LIB.fix4 = 1;
  }
  if (LIB && LIB.cards && !LIB.fix5) {
    LIB.cards.forEach(function (c) {
      if (c.id === "undead-rot" && c.name === "Rot") {
        c.name = "Miasma";
        c.text =
          "Place a hidden trap that, when triggered, marks the space for 3 turns. Enemy units that move through the marked space have -1 to their next attack roll";
      }
    });
    LIB.fix5 = 1;
  }
  if (LIB && LIB.cards && !LIB.fix6) {
    LIB.cards.forEach(function (c) {
      if (c.id === "undead-rot" && /for a round$/.test(c.text || ""))
        c.text = c.text.replace(/have -1 to their attack rolls for a round$/, "have -1 to their next attack roll");
    });
    LIB.fix6 = 1;
  }
}
function saveLib() {
  if (NET.role === "guest") return;
  try {
    localStorage.setItem("realm-cards3", JSON.stringify(LIB.cleared ? LIB : libOwn(LIB)));
  } catch (e) {}
}
function libChanged() {
  saveLib();
  renderCards();
  if (NET.role === "host")
    NET.conns.forEach(function (c) {
      if (c && c.open) c.send({ t: "lib", lib: LIB });
    });
}
function reportParse(p, done) {
  var R = document.getElementById("cd-report");
  R.innerHTML = "";
  if (!p.cards.length) {
    R.appendChild(mk("p", done || "No cards found.", "warn"));
    p.warnings.slice(0, 8).forEach(function (w) {
      R.appendChild(mk("p", w, "warn"));
    });
    return;
  }
  R.appendChild(
    mk(
      "p",
      (done || "Preview: ") +
        p.cards.length +
        " cards in " +
        p.decks.length +
        (p.decks.length === 1 ? " deck" : " decks") +
        (p.skipped ? " (" + p.skipped + " other lines skipped)" : "") +
        ".",
      "hint",
    ),
  );
  R.appendChild(matrix(p));
  p.warnings.slice(0, 12).forEach(function (w) {
    R.appendChild(mk("p", w, "warn"));
  });
  if (p.warnings.length > 12)
    R.appendChild(mk("p", "\u2026and " + (p.warnings.length - 12) + " more warnings.", "warn"));
}
function matrix(L) {
  var t = mk("table", null, "mx"),
    hr = mk("tr");
  ["Deck", "Draw", "Move", "Combat", "Conquest", "Reinf.", "Income", "Any", "Total"].forEach(function (x) {
    hr.appendChild(mk("th", x));
  });
  t.appendChild(hr);
  var real = L.cards.filter(function (c) {
    var d = L.decks.filter(function (x) {
      return x.id === c.deck;
    })[0];
    return !(d && d.kind);
  });
  L.decks.forEach(function (d) {
    var r = mk("tr");
    r.appendChild(mk("td", d.name));
    if (d.kind) {
      CPH.forEach(function () {
        r.appendChild(mk("td", "\u00b7"));
      });
      r.appendChild(mk("td", d.kind === "chaos" ? String(real.length) : "0"));
      t.appendChild(r);
      return;
    }
    var tot = 0;
    CPH.forEach(function (ph) {
      var n = 0;
      L.cards.forEach(function (c) {
        if (c.deck !== d.id) return;
        if (ph === "Any" ? !c.phase || c.phase === "Any" : c.phase === ph) n += c.amount || 1;
      });
      tot += n;
      r.appendChild(mk("td", n ? String(n) : "\u00b7"));
    });
    r.appendChild(mk("td", String(tot)));
    t.appendChild(r);
  });
  return t;
}
function renderCards() {
  var st = document.getElementById("cd-status");
  if (!st) return;
  var empty = !LIB.cards.length,
    copies = LIB.cards.reduce(function (a, c) {
      return a + (c.amount || 1);
    }, 0);
  st.textContent = empty
    ? "No cards in the library yet. Import your card document below."
    : LIB.cards.length + " different cards (" + copies + " copies) in " + LIB.decks.length + " decks.";
  var M = document.getElementById("cd-matrix");
  M.innerHTML = "";
  if (!empty) M.appendChild(matrix(LIB));
  var ds = document.getElementById("cd-deck"),
    ps = document.getElementById("cd-phase"),
    dv = ds.value,
    pv = ps.value;
  ds.innerHTML = "";
  ds.appendChild(mk("option", "All decks"));
  ds.firstChild.value = "";
  LIB.decks.forEach(function (d) {
    var o = mk("option", d.name);
    o.value = d.id;
    ds.appendChild(o);
  });
  ds.value = dv;
  if (ds.value !== dv) ds.value = "";
  if (!ps.options.length) {
    var a = mk("option", "All phases");
    a.value = "";
    ps.appendChild(a);
    CPH.forEach(function (x) {
      var o = mk("option", x);
      o.value = x;
      ps.appendChild(o);
    });
  }
  ps.value = pv;
  var q = (document.getElementById("cd-q").value || "").toLowerCase(),
    L = document.getElementById("cd-list");
  L.innerHTML = "";
  var shown = LIB.cards.filter(function (c) {
    return (
      (!ds.value || c.deck === ds.value) &&
      (!ps.value || (ps.value === "Any" ? !c.phase || c.phase === "Any" : c.phase === ps.value)) &&
      (!q || (c.name + " " + c.text).toLowerCase().indexOf(q) >= 0)
    );
  });
  if (!empty && !shown.length) L.appendChild(mk("p", "No cards match those filters.", "hint"));
  shown.forEach(function (c) {
    var d = LIB.decks.filter(function (x) {
        return x.id === c.deck;
      })[0],
      r = mk("div", null, "crd"),
      b = mk("b", c.name);
    b.setAttribute("data-card", c.id);
    b.style.cursor = "help";
    var pb = mk("span", c.phase || "\u2014", "pb");
    r.appendChild(b);
    r.appendChild(pb);
    if ((c.amount || 1) > 1) r.appendChild(mk("span", "\u00d7" + c.amount, "pb"));
    var sr1 = sealRow(c.id, "lib");
    if (sr1) r.appendChild(sr1);
    if (!ds.value && d) {
      var dn = mk("span", d.name, "pb");
      dn.style.borderColor = d.color;
      dn.style.color = d.color;
      r.appendChild(dn);
    }
    r.appendChild(mk("div", c.text));
    L.appendChild(r);
  });
  var DF = document.getElementById("cd-defs");
  DF.innerHTML = "";
  (LIB.defs || []).forEach(function (x) {
    var p = mk("p", null, "kwl");
    p.appendChild(mk("b", x[0]));
    p.appendChild(mk("span", ": " + x[1]));
    DF.appendChild(p);
  });
  document.getElementById("cd-defs-box").hidden = !(LIB.defs && LIB.defs.length);
  document.getElementById("cd-export").disabled = empty;
  document.getElementById("cd-clear").disabled = empty;
  if (G) renderHand();
}
var clearArm = 0;
function initCards() {
  loadLib();
  rebuildPal();
  var T = function () {
    return document.getElementById("cd-text").value;
  };
  document.getElementById("cd-preview").addEventListener("click", function () {
    reportParse(parseCards(T()));
  });
  function imp(replace) {
    var p = parseCards(T());
    if (!p.cards.length) {
      reportParse(p);
      return;
    }
    LIB = mergeLib(LIB, p, replace);
    libChanged();
    reportParse(p, replace ? "Replaced the library. Imported " : "Added to the library. Imported ");
  }
  document.getElementById("cd-merge").addEventListener("click", function () {
    imp(false);
  });
  document.getElementById("cd-replace").addEventListener("click", function () {
    imp(true);
  });
  document.getElementById("cd-file").addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      document.getElementById("cd-text").value = String(r.result || "");
      reportParse(parseCards(String(r.result || "")));
    };
    r.readAsText(f);
  });
  ["cd-deck", "cd-phase"].forEach(function (i) {
    document.getElementById(i).addEventListener("change", renderCards);
  });
  document.getElementById("cd-q").addEventListener("input", renderCards);
  document.getElementById("cd-export").addEventListener("click", function () {
    var t = JSON.stringify(LIB, null, 2);
    document.getElementById("cd-text").value = t;
    try {
      navigator.clipboard.writeText(t);
    } catch (e) {}
    reportParse(
      { cards: [], decks: [], warnings: [], skipped: 0 },
      "Library exported to the box above (and copied if your browser allows).",
    );
  });
  document.getElementById("cd-clear").addEventListener("click", function () {
    var b = document.getElementById("cd-clear");
    if (!clearArm) {
      clearArm = 1;
      b.textContent = "Click again to clear";
      setTimeout(function () {
        clearArm = 0;
        b.textContent = "Clear library";
      }, 4000);
      return;
    }
    clearArm = 0;
    b.textContent = "Clear library";
    LIB = { decks: [], cards: [], cleared: true };
    libChanged();
  });
  document.getElementById("cd-reset").addEventListener("click", function () {
    LIB = libFresh(null);
    libChanged();
    reportParse({ cards: [], decks: [], warnings: [], skipped: 0 }, "Library reset to the built-in cards.");
  });
  renderCards();
  initHand();
}
var BDEFS = [
    ["Turn", "all phases, from Draw to Income"],
    ["Group", "all your units in one space, of any type"],
    ["Stack", "all your units of one type in one space (for example 5x Dragons)"],
    ["Combat round", "one round of attacks"],
    ["Phase", "one step of a turn"],
    ["Shuffle", "place back in the deck and shuffle it"],
    [
      "Trap",
      "a token placed on a space next to one of yours. It is used up and goes off when an enemy moves into that space.",
    ],
    ["Hidden", "can only be seen by the controlling player"],
    ["Revealed", "can be seen by all players"],
  ],
  BDECKS = [
    [
      "blood",
      "Blood",
      "Feed your own soldiers to the altar: sacrifice the weak, transmute them into monstrosities, and let the blood buy your victory.",
      "#c0392b",
    ],
    [
      "greed",
      "Greed",
      "Gold buys everything: drain your rivals’ coffers, bend the market to your will and make others pay for your wars.",
      "#d4ac0d",
    ],
    [
      "nature",
      "Nature",
      "Turn the wild itself into a weapon: hide traps across the lands you hold, call storms and tides, and let your enemies march into the thorns.",
      "#1e8449",
    ],
    [
      "momentum",
      "Momentum",
      "Strike first, strike fast: outpace your foes with extra moves, surprise reactions and perfect timing.",
      "#2e86c1",
    ],
    [
      "fate",
      "Fate",
      "Bend chance to your will: reroll the dice, glimpse what is coming and turn back time to undo your moves.",
      "#f2f2f2",
    ],
    [
      "undead",
      "Plague",
      "Spread sickness and famine: starve your rivals of gold, cripple their armies with disease, and leave nothing behind but corpses.",
      "#8e44ad",
    ],
  ],
  BC = {
    blood: [
      [2, "Draw", "Offering", "Sacrifice 1 foot soldier to draw 2 blood cards"],
      [
        1,
        "Move",
        "Blood Gate",
        "Sacrifice 1 foot soldier to teleport a group of units in the same space as the sacrifice to any of your spaces not next to an enemy space. They use all their move",
      ],
      [1, "Combat", "Sacrificial Pact", "Sacrifice up to 10 of foot soldiers: deal 1 hit per foot soldier sacrificed"],
      [
        1,
        "Combat",
        "Boiling Blood",
        "Sacrifice 1 foot soldier to give all allied units in the same space +1 for one combat round",
      ],
      [
        1,
        "Combat",
        "Blinding Blood",
        "Sacrifice 1 foot soldier to give all enemy units in the same space -1 for one combat round",
      ],
      [3, "Recruit", "Dissolve", "Sacrifice 1 unit to gain foot soldiers equal to its cost at the same space"],
      [
        3,
        "Recruit",
        "Transmutation",
        "Sacrifice any number of foot soldiers on a space to create any mix of units on that space whose total combined cost equals the number of foot soldiers sacrificed",
      ],
      [1, "Income", "Blood Money", "Sacrifice a unit to gain 2x its cost in gold"],
      [2, "Any", "Fresh Meat", "Lasting. At the start of each Draw phase, gain 5 free Foot Soldiers at each castle you own"],
      [3, "Recruit", "Create Abomination", "Fuse up to 10 units on a space into 1 Abomination. It has the highest move, the combined HP and dice and all the keywords of the fused units. It cannot regain HP. Abominations cannot be fused."],
      [1, "Any", "Monstrous Transmutation", "Transform a foot soldier into a Monster for two rounds"],
      [1, "Any", "Draconic Transmutation", "Transform a foot soldier into a Dragon until the end of the round"],
    ],
    greed: [
      [
        1,
        "Draw",
        "Truce",
        "Pick a player: neither of you can start battles against each other until the end of the round",
      ],
      [
        1,
        "Combat",
        "Bribe",
        "Spend the cost of any enemy units in battles to send them out to adjacent spaces their kingdom holds (or unclaimed ones). They can\u2019t rejoin the battle this round",
      ],
      [1, "Conquest", "Tribute", "An opponent who lost a battle to you this round pays you 5g."],
      [
        1,
        "Conquest",
        "Plunder",
        "Each player must pay you 1g for each of their pieces you destroyed last phase (max 10g)",
      ],
      [2, "Conquest", "Inflation", "The next 5 units other players buy this round cost 1 more gold"],
      [1, "Recruit", "Mercenary", "Place a fighter or wizard on any space you control, ignoring castle placement"],
      [1, "Recruit", "Bulk Order", "The next 5 units you buy this round are 1g off"],
      [2, "Income", "Shared wealth", "Every other player gains 2g. You gain 10g"],
      [1, "Income", "Treasure Broker", "Pay 10g to another player: steal one of their Treasure cards"],
      [2, "Any", "Black Market", "Look at the top three cards of another players deck and gain a bonus copy of 1. Their deck stays as it is"],
      [2, "Draw", "Trade Embargo", "Each player must pay you 1g for each space they own adjacent to yours"],
      [1, "Any", "Land Swap", "Trade two empty land spaces with a willing player (not capitals, castles or dungeons)"],
      [
        1,
        "Any",
        "Hostile takeover",
        "Pay 2x their cost to convert any enemy units, in any spaces, to allied ones (not elites)",
      ],
      [1, "Any", "Embezzlement", "Steal 5g from the richest player except you"],
      [1, "Any", "Interest", "Gain 10% of your current gold"],
      [1, "Any", "Market crash", "Reduce all player\u2019s income by 10% for this round"],
    ],
    nature: [
      [
        2,
        "Draw",
        "Scavenge",
        "Look at 3 random Trap cards from any deck. Add 1 of them to your hand.",
      ],
      [2, "Draw", "Forage", "Draw 1 Trap card and 1 random card"],
      [1, "Move", "Summon Storm", "Place a free storm elemental on any space that lasts one turn"],
      [1, "Move", "Root Bridge", "Pick two allied land spaces separated by sea. Link them with a root bridge that lasts 3 turns. Land units still on it when it ends drown."],
      [
        1,
        "Combat",
        "Strangling Vines",
        "Deal 1 hit to the enemy units in each space you control.",
      ],
      [
        2,
        "Recruit",
        "Hunted",
        "Place a hidden Trap card. When triggered, that group is Hunted. At the start of the next Move phase a dungeon guardian attacks it. If the Hunted units split up, a guardian attacks each space they are in.",
      ],
      [2, "Recruit", "Sinkhole", "Place a hidden trap that deals 2 hits when triggered"],
      [
        2,
        "Recruit",
        "Brambles",
        "Place a hidden Trap card. When triggered, the enemy units are Frozen.",
      ],
      [
        2,
        "Recruit",
        "Ambush",
        "Place a hidden Trap that allows you to buy up to 5 units a round at it. (any units you buy at it remain hidden) When it\u2019s triggered reveal all units in that space",
      ],
      [2, "Income", "Bountiful harvest", "Gain 2g for each region you control"],
      [1, "Any", "Locust swarm", "One opponent\u2019s region bonuses don\u2019t count this turn"],
      [1, "Any", "Whirlpool", "Give all warships storm surge for one turn"],
      [
        1,
        "Any",
        "Verdant growth",
        "The next Trap card you play is copied onto every space you control in the region it\u2019s placed on",
      ],
    ],
    momentum: [
      [2, "Move", "Sprint", "All allied units gain +1 to their move score"],
      [1, "Move", "Blink", "All your units gain Blink this turn"],
      [
        1,
        "Any",
        "Bullet time",
        "Take your next Move phase before everyone else: other kingdoms can\u2019t move until you end your move",
      ],
      [1, "Move", "Clean break", "One group can move through enemy-held spaces without stopping this turn"],
      [1, "Combat", "Rapid Retreat", "Automatically succeed your next retreat roll"],
      [3, "Any", "Strafe", "Pick a space and choose some of your units there. They move to an adjacent space, even out of or into a battle"],
      [1, "Any", "Preemptive strike", "A group gains first strike until the end of the turn"],
      [1, "Any", "Flanking maneuvers", "A group gains arcane sight until the end of the turn"],
      [1, "Recruit", "Rapid deployment", "Place bought units anywhere in your homeland this turn"],
      [1, "Income", "Taxes", "Gain 1g for each space you captured this turn (max 20g)"],
      [1, "Any", "Onslaught", "One group gains run amok until the end of the turn"],
      [3, "Any", "Forced march", "One unit gets to move again, in any phase"],
      [1, "Any", "Evasive maneuvers", "Your units can only be hit on 7+ for one combat round"],
      [2, "Any", "Change of plans", "Draw 2 cards. Discard 1 card"],
    ],
    fate: [
      [1, "Any", "Reroll", "Discard your hand. Draw cards equal to the cards discarded"],
      [2, "Combat", "Favoured", "Reroll any missed attacks until the next combat turn"],
      [2, "Combat", "Unlucky", "An enemy group rerolls any hits"],
      [2, "Draw", "Scry", "Pick a player to reveal their cards to you"],
      [1, "Any", "Premonition", "When another player uses a card: Cancel the effect and discard it"],
      [2, "Draw", "Omen", "Look at the top 5 Fate cards, pick 1 to draw and put the rest back in order"],
      [
        1,
        "Move",
        "Unravel",
        "Pick an enemy group that moved this turn: it returns to where it started and can\u2019t move again this turn",
      ],
      [1, "Any", "Rewrite", "Pick a unit: every die of its next roll lands on its highest or lowest value"],
      [1, "Draw", "Fated Ground", "Choose an allied space: it can\u2019t be captured until the end of the next round"],
      [1, "Any", "Reversal of fortune", "All hidden units, including dungeon guardians, are revealed to you for one round"],
      [1, "Any", "Dowsing", "For the rest of the game, whenever you draw an Event card, look at the top 3 cards of your deck and pick 1 to draw. Shuffle the others back"],
      [
        1,
        "Move",
        "Future sight",
        "Undo your moves this Move phase: your units return to where they started it and can move again",
      ],
      [2, "Any", "Expedite Profit", "Gain half of your income now. Your next income is reduced by the same amount"],
      [1, "Combat", "Dimension hop", "Both sides reroll a round of combat"],
      [1, "Any", "Recall", "Move an allied group back to your capital"],
    ],
    undead: [
      [1, "Draw", "Wither", "Permanently reduce all other players' income by 1g."],
      [1, "Draw", "Enfeeble", "A group of enemies have -1 to their move score for one turn"],
      [1, "Move", "Atrophy", "Permanently remove one non-elite unit\u2019s keywords"],
      [1, "Combat", "Blight", "Choose an enemy group: durable units don't heal this turn"],
      [
        2,
        "Recruit",
        "Noxious gas",
        "Place a hidden trap that, when triggered, marks the space for 3 turns. Enemy units that move through the marked space have their move score reduced by 1",
      ],
      [
        2,
        "Recruit",
        "Miasma",
        "Place a hidden trap that, when triggered, marks the space for 3 turns. Enemy units that move through the marked space have -1 to their next attack roll",
      ],
      [
        2,
        "Recruit",
        "Zombie horde",
        "Place 5 free Foot Soldiers on a space where an enemy unit was destroyed this turn",
      ],
      [
        1,
        "Recruit",
        "Reanimate",
        "Return up to 5 units that were destroyed this turn to a castle with their max hp set to 1",
      ],
      [1, "Recruit", "Poisoned wells", "One opponent\u2019s newly placed units this turn can\u2019t move next turn."],
      [1, "Recruit", "Famine", "All players income is set to 0 for this turn"],
      [1, "Income", "Cannibalise", "Gain 1g for each friendly unit that died this turn"],
      [1, "Income", "Restoring Decay", "Gain gold equal to income lost to wither (max 10g)"],
      [2, "Any", "Mounting dread", "Move Wither to the top of your deck and draw 2 cards"],
      [1, "Any", "Decay", "The next Wither you play plays twice"],
      [1, "Any", "Touch of death", "One non-elite enemy unit anywhere has it\u2019s max hp reduced to 1"],
      [1, "Any", "Pandemic", "Each enemy group in a space next to your units takes 1 hit"],
    ],
  };
function builtinLib() {
  var L = {
    decks: [],
    cards: [],
    defs: BDEFS.map(function (x) {
      return x.slice();
    }),
  };
  BDECKS.forEach(function (d) {
    L.decks.push({ id: d[0], name: d[1], tagline: d[2], color: d[3] });
  });
  L.decks.push({ id: "chaos", name: "Chaos", tagline: "One of every card", color: "#c0392b", kind: "chaos" });
  L.decks.push({
    id: "none",
    name: "No deck",
    tagline: "Forgo a deck: half of your hand space becomes Treasure hand space",
    color: "#7f8c8d",
    kind: "none",
  });
  BDECKS.forEach(function (d) {
    BC[d[0]].forEach(function (c) {
      L.cards.push({
        id:
          {
            "undead-miasma": "undead-rot",
            "fate-premonition": "fate-counterspell",
            "fate-dowsing": "fate-future-sight",
            "fate-future-sight": "fate-rewind",
            "momentum-onslaught": "momentum-momentum",
            "undead-atrophy": "undead-silence",
            "stars-supernova": "stars-nb-supernova",
            "stars-black-hole": "stars-nb-black-hole",
            "stars-eclipse": "stars-silence",
            "stars-retrograde": "stars-counterspell",
            "sleet-gaze-of-the-deep": "sleet-frozen-gaze",
            "sleet-whispering-tide": "sleet-whispering-blizzard",
            "sleet-sunken-spire": "sleet-iceberg",
          }[d[0] + "-" + slug(c[2])] || d[0] + "-" + slug(c[2]),
        deck: d[0],
        name: c[2],
        phase: c[1],
        text: c[3],
        amount: c[0],
        cost: 0,
        fx: "",
        tags: [],
      });
    });
  });
  return L;
}
BUILTIN_LIB = builtinLib();
