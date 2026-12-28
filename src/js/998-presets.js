/* ===== Rule presets (Request JT) =====
   Built-in modes of the lobby's Game mode menu (MODES, 180). An entry: k, t, d, mt / ms = map type and size, set = the rules that differ
   from Classic (defaultLobby().set), chaos = every player's deck is set to Chaos. Picking one resets every rule first.
   L.pz = the mode chose the map size, so the map grows with the players (lobCap in 110, pickSize in 280). L.pdk = the decks before
   Card chaos. */
var PSARMY = { foot: 6, fighter: 4, rogue: 1, wizard: 1 };
MODES[0].d = "The standard game. Use Customise rules to tune it.";
MODES.push(
  {
    k: "arcade",
    t: "Arcade",
    d: "A short and wild game. Everyone starts with an army that fills the homeland, and fast Map events shake the map. The most points after turn 8 wins.",
    mt: "random",
    ms: "s",
    set: { w_turn: true, w_turn_n: 8, army: PSARMY, spread: true, gold: 30, art: 1, so: 4, ed: 2, events: true, evfast: true, depths: false, timer: true, tmr: { move: 60, recruit: 30, other: 15 } },
  },
  {
    k: "skill",
    t: "Pure skill",
    d: "Only units, positions and gold. No cards, elites, dungeons, bosses or help for those who fall behind, on a map that is the same for everyone.",
    mt: "mirror",
    ms: "m",
    set: { nocards: true, elites: false, nodun: true, depths: false, milestone: false, cu1: false, cu4: false, noally: true },
  },
  {
    k: "siege",
    t: "Long siege",
    d: "Battles last for turns, so whoever brings reinforcements wins them. Big armies on a large map.",
    mt: "random",
    ms: "l",
    set: { xcombat: true, army: PSARMY, spread: true, gold: 40 },
  },
  {
    k: "bossrush",
    t: "Boss rush",
    d: "A race to beat bosses. You can fight the other players, but only boss points win. The most points after turn 12 wins.",
    mt: "random",
    ms: "m",
    set: { bosses: true, bigboss: true, w_cap: false, w_race: true, w_race_n: 12, army: PSARMY, spread: true, gold: 40, art: 1 },
  },
  {
    k: "living",
    t: "Living world",
    d: "The map is one more enemy. Great events reshape it, every biome has its own rule and bosses roam the land.",
    mt: "random",
    ms: "m",
    set: { events: true, biomefx: true, bosses: true },
  },
  {
    k: "cardchaos",
    t: "Card chaos",
    d: "Huge hands and wild combos. Everyone plays the Chaos deck, holds up to 8 Event cards and draws 3 each turn.",
    mt: "random",
    ms: "m",
    chaos: true,
    set: { eh: 8, ed: 3, so: 5 },
  },
);
function psOf(k) {
  return (
    MODES.filter(function (m) {
      return m.k === (k || "classic");
    })[0] || null
  );
}
/* the size a mode wants, made bigger when there are too many kingdoms */
function psSize(L) {
  var m = psOf(L.set && L.set.mode),
    n = 0;
  for (var k = 1; k <= MAXP; k++) if (L.cfg[k] && !L.cfg[k].off) n++;
  var z = ["s", "m", "l"];
  for (var i = z.indexOf((m && m.ms) || "m"); i < 2 && SEATMAX[z[i]] < n; ) i++;
  return z[i];
}
function psOwnSize(L) {
  var m = psOf(L.set && L.set.mode);
  return !!(m && m.ms && L.ms === psSize(L));
}
function psApply(k) {
  var L = NET.lobby,
    m = psOf(k);
  if (!L || !m || NET.role === "guest") return;
  var st = defaultLobby().set;
  Object.assign(st, JSON.parse(JSON.stringify(m.set || {})));
  st.mode = m.k;
  L.set = st;
  L.mt = m.mt || "random";
  L.ms = psSize(L);
  L.pz = !!m.ms;
  psDecks(L, !!m.chaos);
  for (var q = 1; q <= MAXP; q++) if (!L.cfg[q].bot) L.cfg[q].rd = false;
  perform({ a: "newmap" });
}
/* Card chaos: everyone gets the Chaos deck; whoever still has it when the mode changes gets the old deck back */
function psDecks(L, on) {
  if (!on && !L.pdk) return;
  var old = L.pdk;
  if (on && !old) L.pdk = [];
  for (var k = 1; k <= MAXP; k++) {
    var c = L.cfg[k];
    if (c.bot) continue;
    if (on) {
      if (!old) L.pdk[k] = c.dk;
      c.dk = "chaos";
    } else if (c.dk === "chaos") {
      c.dk = old[k] !== undefined ? old[k] : defDeck(k);
      ddLook(L, k);
    }
  }
  if (!on) delete L.pdk;
}
/* the rules as they count, so that two lobbies with the same rules compare equal */
function psNorm(st) {
  var o = {},
    n0 = { eh: 5, th: 3, ed: 1, td: 1, so: 2 };
  LSET.forEach(function (x) {
    o[x.k] = st[x.k] !== undefined ? !!st[x.k] : !!x.def;
  });
  if (!o.events) o.evfast = false;
  [WSET, CUSET].forEach(function (S1) {
    S1.forEach(function (x) {
      var on = st[x.k] !== undefined ? !!st[x.k] : !!x.def;
      o[x.k] = on ? (x.n ? (st[x.n] !== undefined ? +st[x.n] : x.v) : true) : false;
    });
  });
  o.army = armyTypes()
    .map(function (d) {
      var c = +((st.army || {})[d.id] || 0);
      return c ? c + "x " + d.name : "";
    })
    .filter(Boolean)
    .join(", ");
  o.spread = !!st.spread;
  o.gold = st.gold != null ? +st.gold : RULES.startGold;
  o.art = o.elites ? +st.art || 0 : 0;
  if (!o.nocards) {
    for (var k in n0) o[k] = st[k] != null ? +st[k] : n0[k];
    o.bf = st.bf !== false;
    o.tro = !!st.tro;
  }
  o.tmr = o.timer ? gqSecs(st) : 0;
  return o;
}
/* what differs from Classic, in words */
function psList(st, L) {
  var a = psNorm(st),
    b = psNorm(defaultLobby().set),
    out = [],
    add = function (t) {
      out.push(t);
    };
  if (L) {
    var tp = $g("l-mtype").querySelector('option[value="' + L.mt + '"]');
    if (L.mt && L.mt !== "random" && tp) add("🗺️ " + tp.textContent);
    if (L.ms === "s" || L.ms === "l") add("🗺️ " + (L.ms === "s" ? "Small" : "Large") + " map");
  }
  WSET.forEach(function (x) {
    if (a[x.k] !== b[x.k] || (a[x.k] && x.n)) add(a[x.k] ? "🏆 " + x.t + (x.n ? " (" + a[x.k] + (x.k === "w_dom" ? "%" : " turns") + ")" : "") : "No " + x.t);
  });
  if (a.army !== b.army || a.spread !== b.spread) add("⚔️ " + (a.army || "No starting army") + (a.army && a.spread ? ", spread over the homeland" : ""));
  if (a.gold !== b.gold) add("💰 " + a.gold + "g to start");
  if (a.art !== b.art) add("✨ " + a.art + " artifact" + (a.art === 1 ? "" : "s") + " to start");
  if (!a.nocards) {
    if (a.eh !== b.eh) add("🃏 Event hand " + a.eh);
    if (a.th !== b.th) add("🃏 Treasure hand " + a.th);
    if (a.ed !== b.ed) add("🃏 Draw " + a.ed + " Event card" + (a.ed === 1 ? "" : "s") + " a turn");
    if (a.td !== b.td) add("🃏 Draw " + a.td + " Treasure card" + (a.td === 1 ? "" : "s") + " a turn");
    if (a.so !== b.so) add("🃏 " + a.so + " opening Event cards");
    if (a.bf !== b.bf) add("🃏 No opening buff card");
    if (a.tro !== b.tro) add("🃏 Start with your Trophy card");
  }
  LSET.forEach(function (x) {
    if (a[x.k] === b[x.k]) return;
    if (x.k === "nocards") add("No cards or decks");
    else if (x.k === "timer") add("⏱️ Move " + gqLabel(a.tmr.move) + ", Recruit " + gqLabel(a.tmr.recruit) + ", other phases " + gqLabel(a.tmr.other));
    else if (a[x.k]) add(x.t);
    else if (!(x.k === "depths" && (a.nodun || a.bosses))) add("No " + x.t);
  });
  CUSET.forEach(function (x) {
    if (a[x.k] !== b[x.k]) add(a[x.k] ? x.t : "No " + x.t);
  });
  return out;
}
/* was something changed after the mode was picked? */
function psChanged(L) {
  var m = psOf(L.set && L.set.mode);
  if (!m || !m.k || L.set.cr) return false;
  return (
    (L.mt || "random") !== (m.mt || "random") ||
    (L.ms || "m") !== psSize(L) ||
    JSON.stringify(psNorm(L.set)) !== JSON.stringify(psNorm(Object.assign(defaultLobby().set, m.set)))
  );
}
function psName() {
  var L = NET.lobby;
  if (!L) return "";
  return modeById(L.set && L.set.mode).t + (psOf(L.set && L.set.mode) && psChanged(L) ? " (changed)" : "");
}
(function () {
  var rm0 = renderMode;
  renderMode = function () {
    var r = rm0.apply(this, arguments),
      L = NET.lobby,
      sl = $g("lm-sel");
    if (!L || !sl) return r;
    if (L.set.cr) return r;
    var m = psOf(L.set.mode),
      ch = !!m && psChanged(L),
      bx = $g("lm-diff"),
      bk = $g("lm-back");
    Array.prototype.forEach.call(sl.options, function (o) {
      var q = psOf(o.value);
      if (!q) return;
      var t = q.t + (ch && q === m ? " (changed)" : "");
      if (o.textContent !== t) o.textContent = t;
    });
    if (!bx) {
      bx = mk("div");
      bx.id = "lm-diff";
      $g("lm-desc").after(bx);
      bk = mk("button", "", "rr");
      bk.type = "button";
      bk.id = "lm-back";
      bk.addEventListener("click", function () {
        psApply(NET.lobby.set.mode);
      });
      bx.after(bk);
    }
    var ls = m ? psList(L.set, L) : [],
      sig = ls.join("|");
    if (bx.dataset.sig !== sig) {
      bx.dataset.sig = sig;
      bx.textContent = "";
      ls.forEach(function (t) {
        bx.appendChild(mk("span", t));
      });
    }
    bx.hidden = !ls.length;
    bk.hidden = !ch || NET.role === "guest";
    if (ch) bk.textContent = "↺ Back to " + m.t;
    return r;
  };
})();
window.RealmPresets = { list: MODES, apply: psApply, changed: psChanged, norm: psNorm, diff: psList, size: psSize, name: psName };
