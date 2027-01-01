/* ===== Keyboard shortcuts (Request JD) =====
   SCUT = [action, key, name, group]; group "b" = only while the battle menu asks this player, and may share a key with the others.
   Players can change keys (SETST.keys, Settings). Enter, Escape, ? and 1 to 9 are fixed. A key presses the real button, so every rule and
   check of that button applies. SC.end = when the battle menu closed (keys that also answer it wait a second), SC.ask = the first press of
   an ending phase, SC.lift = the card that a number key lifted. */
var SCUT = [
  ["next", " ", "Next phase, or Fight on in a battle"],
  ["unm", "e", "Next unmoved stack"],
  ["stay", "s", "Stay"],
  ["all", "a", "All units of the space"],
  ["conq", "d", "Conquer"],
  ["spr", "x", "Spread"],
  ["auto", "c", "Auto-conquer on or off"],
  ["march", "v", "March, or stop the march"],
  ["undo", "z", "Undo your last move plan"],
  ["home", "w", "Whole map"],
  ["cap", "f", "Your capital"],
  ["mark", "g", "Mark the space under the mouse"],
  ["hand", "Tab", "Switch hand, discard and deck"],
  ["cx", "q", "Codex"],
  ["log", "r", "Log"],
  ["chat", "t", "Chat"],
  ["b-ret", "a", "Retreat", "b"],
  ["b-rei", "d", "Reinforce", "b"],
  ["b-line", "f", "Retreat line", "b"],
  ["b-end", "w", "Lock or unlock Fight on", "b"],
];
var SC = { end: 0, rw: false, ask: 0, askT: 0, lift: null, kbf: false, pt: null, cap: null, msgT: 0 };
var SCINFO = { home: 1, cap: 1, cx: 1, log: 1, chat: 1, hand: 1 };
function scRow(a) {
  return SCUT.filter(function (r) { return r[0] === a; })[0];
}
function scKey(a) {
  var k = SETST.keys && SETST.keys[a];
  return typeof k === "string" && k ? k : scRow(a)[1];
}
function scName(k) {
  return k === " " ? "Space" : k.length === 1 ? k.toUpperCase() : k.replace(/^Arrow/, "");
}
/* give an action a key; an action of the same group that had it takes the old one */
function scSet(a, k) {
  var g = scRow(a)[3],
    old = scKey(a);
  SETST.keys = SETST.keys || {};
  SCUT.forEach(function (r) {
    if (r[0] !== a && r[3] === g && scKey(r[0]) === k) SETST.keys[r[0]] = old;
  });
  SETST.keys[a] = k;
  setSave();
  scLabels();
}
function scNorm(e) {
  return e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
}
function scSay(t) {
  if (!t) return;
  var m = document.getElementById("keymsg");
  if (!m) {
    m = mk("div");
    m.id = "keymsg";
    m.setAttribute("role", "status");
    document.querySelector(".mapwrap").appendChild(m);
  }
  m.textContent = t;
  m.hidden = false;
  clearTimeout(SC.msgT);
  SC.msgT = setTimeout(function () { m.hidden = true; }, 2600);
}
function scVis(id) {
  var e = document.getElementById(id);
  return !!e && !e.hidden && getComputedStyle(e).display !== "none";
}
/* the answers of the battle menu that this player can press, or null */
function scBattle() {
  var bar = document.getElementById("rwbar"),
    row = bar && !bar.hidden && bar.querySelector(".rwr");
  if (!row) return null;
  var o = {};
  Array.prototype.forEach.call(row.querySelectorAll("button"), function (b) {
    var t = b.textContent;
    if (b.classList.contains("ftlk")) return;
    if (/Fight on/.test(t)) o.next = b;
    else if (b.dataset.k === "b-line") o["b-line"] = b;
    else if (/Retreat/.test(t)) o["b-ret"] = b;
    else if (/Reinforce/.test(t)) o["b-rei"] = b;
  });
  return o;
}
/* 2 = keys are off (typing, a menu over the game), 1 = only looking around (a choice is open), 0 = all */
function scBlock(t) {
  if (!G || !UI || UI.screen !== "game") return 2;
  if (t && (/^(TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable || (t.tagName === "INPUT" && !/^(checkbox|radio|button)$/.test(t.type)))) return 2;
  if (MOM.cur) return 2;
  if (document.querySelector(".ov:not([hidden])")) return 2;
  var ml = document.getElementById("menulist");
  if (ml && !ml.hidden) return 2;
  if (fxSt || RTSEL || RSEL || RLB || NET.spec || (G.win && G.win.over)) return 1;
  for (var i = 0, c = ["pickbar", "mpick", "chbar", "jbar", "bkbar", "ddbar", "spellbook", "trophypop"]; i < c.length; i++) if (scVis(c[i])) return 1;
  return 0;
}
/* do the kingdoms this player plays still have something to do in this step (having cards to discard does not count) */
function scLeft() {
  var ph = PH[G.ph],
    keep = [G.autoSkip, G.noCards, actSeats],
    mine = actSeats().filter(ctl);
  actSeats = function () { return mine; };
  try {
    if (ph === "Setup") return canBuyAny();
    if (cardsFor(ph)) return true;
    if (ph === "Move" && !msOn()) {
      if (umList().length) return true;
      mine = mine.filter(function (k) { return k !== acting; });
      return canMoveAny();
    }
    G.autoSkip = true;
    G.noCards = true;
    return !phaseIdle();
  } finally {
    actSeats = keep[2];
    ["autoSkip", "noCards"].forEach(function (n, i) {
      if (keep[i] === undefined) delete G[n];
      else G[n] = keep[i];
    });
  }
}
function scNext() {
  var b = document.getElementById("nextph");
  if (!b || b.hidden || b.disabled) return;
  var locked = multi() && G.ready && G.ready[acting];
  if ((locked || scLeft()) && Date.now() - SC.ask > 2000) {
    SC.ask = Date.now();
    SC.what = locked ? "unlock" : "finish " + ((lisStep() || [PH[G.ph]])[0]);
    clearTimeout(SC.askT);
    SC.askT = setTimeout(function () {
      SC.ask = 0;
      if (G) render();
    }, 2000);
    b.textContent = "Press again to " + SC.what;
    return;
  }
  SC.ask = 0;
  clearTimeout(SC.askT);
  GQCONF = Date.now(); /* asked already: the setting "Ask before ending a phase" does not ask again */
  b.click();
}
function scBtn(q, re) {
  return Array.prototype.filter.call(document.querySelectorAll(q), function (b) { return !re || re.test(b.textContent); })[0] || null;
}
function scPress(b, no) {
  if (!b) return scSay(no);
  if (b.disabled) return scSay(b.title);
  b.click();
}
var SCNOU = "Choose a space with units that can move first.";
var SCDO = {
  next: scNext,
  unm: function () {
    if (!umNext()) scSay(umOn() ? "Every stack has moved or stays." : "Stacks move in the Move phase.");
  },
  stay: function () {
    if (!umStay()) scSay(umOn() ? SCNOU : "Stacks move in the Move phase.");
  },
  all: function () { scPress(scBtn("#ulistz .ubrow button", /^All$/), SCNOU); },
  conq: function () { scPress(scBtn("#ulistz .cqrow button", /^Conquer$/), SCNOU); },
  spr: function () { scPress(scBtn("#ulistz .cqrow button", /^Spread$/), SCNOU); },
  auto: function () { scPress(scBtn('#ulistz button[data-k="auto"]:not([hidden])'), SCNOU); },
  march: function () {
    if (MRP) mrPickEnd();
    else scPress(scBtn('#ulistz button[data-k="march"]:not([hidden])'), SCNOU);
  },
  undo: function () {
    if (mobPlans().length) mobUndo();
    else scSay(msOn() ? "You have no move plans to take back." : "Move plans can only be taken back in the Plan step.");
  },
  home: function () {
    zStop();
    camHome();
  },
  cap: function () {
    var n = homeIdx(acting);
    if (n < 0) return scSay("You have no capital.");
    umGlide(n);
    polPing(n);
  },
  mark: function () {
    var p = SC.pt,
      e = p && document.elementFromPoint(p[0], p[1]),
      n = e && e.closest && e.closest("#map") ? cellUnder({ clientX: p[0], clientY: p[1] }) : -1;
    if (n < 0 || !mrkCan()) return scSay("Point at a space on the map first.");
    mkwOpen(n);
  },
  hand: function () {
    if (!document.querySelector("#handbar .pvtab[data-pile]")) return;
    scLift(null);
    PILEV = { hand: "disc", disc: "pile", pile: "hand" }[PILEV] || "hand";
    render();
  },
  cx: function () { helpOpen("cx"); },
  log: function () { showTab(curTab === "log" ? "zone" : "log"); },
  chat: function () {
    if (!chatOn() || !chatPeers().length) return scSay("The chat is for online games.");
    showTab("cards");
    renderChat();
    var i = document.getElementById("chat-in");
    if (i) i.focus();
  },
};
/* ---- cards: a number lifts a card, the same number plays it ---- */
function scCards() {
  return PILEV === "hand" ? document.querySelectorAll("#handbar .hcard") : [];
}
function scCardId(d) {
  var b = d && d.querySelector("b");
  return b ? (d.dataset.key || "") + "|" + b.textContent : "";
}
function scLift(i) {
  SC.lift = i === null ? null : { i: i, id: scCardId(scCards()[i]) };
  scLiftShow();
}
function scLiftShow() {
  var H = document.getElementById("handbar"),
    L = scCards(),
    x = SC.lift;
  if (x && scCardId(L[x.i]) !== x.id) x = SC.lift = null;
  if (H) H.classList.toggle("kbl", !!x);
  var was = false;
  Array.prototype.forEach.call(L, function (d, i) {
    if (d.classList.contains("kblift")) was = true;
    d.classList.toggle("kblift", !!x && i === x.i);
  });
  /* a lifted card counts as pointed at: its targets show on the map (998-card-targets.js) */
  if (x && !fxSt) ctPoint(ctCard(L[x.i]), true);
  else if (was && !x) ctHide();
}
function scCard(i) {
  if (PILEV !== "hand") {
    PILEV = "hand";
    render();
  }
  if (document.body.classList.contains("mob") && typeof mobHandOpen === "function") mobHandOpen(true);
  var d = scCards()[i];
  if (!d) return scSay("You have no card " + (i + 1) + ".");
  if (!SC.lift || SC.lift.i !== i) return scLift(i);
  /* the same key again */
  scLift(null);
  if (d.classList.contains("tre") || d.classList.contains("tro")) return;
  var b = d.querySelector(".hb button");
  if (!b) return;
  if (b.disabled || b.classList.contains("hwhy")) {
    scLift(i);
    return scSay(b.title || "This card can’t be played now.");
  }
  b.click();
}
/* ---- the list of keys ---- */
function scList() {
  var ov = document.getElementById("keysov");
  if (ov) {
    ov.remove();
    return;
  }
  ov = mk("div", null, "ov");
  ov.id = "keysov";
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-label", "Keyboard shortcuts");
  var p = mk("div", null, "hpnl"),
    h = mk("div", null, "hphd"),
    x = mk("button", "✕");
  h.appendChild(mk("h2", "⌨️ Keyboard shortcuts"));
  x.type = "button";
  x.setAttribute("aria-label", "Close");
  h.appendChild(x);
  p.appendChild(h);
  var g = mk("div", null, "keysl"),
    add = function (k, t) {
      var r = mk("div", null, "keysr"),
        s = mk("span");
      k.forEach(function (q) { s.appendChild(mk("kbd", q)); });
      r.appendChild(s);
      r.appendChild(mk("span", t));
      g.appendChild(r);
    };
  SCUT.forEach(function (r) {
    if (r[3]) return;
    add(r[0] === "next" ? [scName(scKey("next")), "Enter"] : [scName(scKey(r[0]))], r[2]);
  });
  add(["1 to 9"], "Lift that card in your hand. The same key again plays it.");
  add(["Esc"], "Close or cancel");
  add(["?"], "This list");
  p.appendChild(g);
  p.appendChild(mk("h3", "While the battle menu is asking you"));
  g = mk("div", null, "keysl");
  SCUT.forEach(function (r) { if (r[3]) add([scName(scKey(r[0]))], r[2]); });
  p.appendChild(g);
  p.appendChild(mk("p", "You can change the keys in Settings.", "hint2"));
  ov.appendChild(p);
  ov.addEventListener("click", function (e) { if (e.target === ov || e.target === x) ov.remove(); });
  document.body.appendChild(ov);
}
/* ---- Settings: a row for each key ---- */
function scSettings(ov) {
  var box = mk("div", null, "keyset");
  box.id = "set-keys";
  box.appendChild(mk("h3", "⌨️ Keyboard shortcuts"));
  box.appendChild(mk("p", "Click a key, then press the new one. If another action has that key, the two swap. Enter always ends the phase too, and 1 to 9, Escape and ? can’t be changed.", "hint2"));
  var rows = mk("div", null, "keysl"),
    draw = function () {
      rows.innerHTML = "";
      SCUT.forEach(function (r) {
        var d = mk("div", null, "keysr"),
          b = mk("button", SC.cap === r[0] ? "Press a key" : scName(scKey(r[0])));
        b.type = "button";
        b.dataset.sc = r[0];
        b.setAttribute("aria-label", "Change the key for " + r[2]);
        if (SC.cap === r[0]) b.classList.add("on");
        b.addEventListener("click", function () {
          SC.cap = SC.cap === r[0] ? null : r[0];
          draw();
        });
        d.appendChild(b);
        d.appendChild(mk("span", r[2] + (r[3] ? " (battle menu)" : "")));
        rows.appendChild(d);
      });
    },
    rs = mk("button", "Reset keys");
  rs.type = "button";
  rs.id = "set-keyreset";
  rs.addEventListener("click", function () {
    SETST.keys = {};
    SC.cap = null;
    setSave();
    scLabels();
    draw();
  });
  SC.cap = null;
  SC.redraw = draw;
  draw();
  box.appendChild(rows);
  box.appendChild(rs);
  ov.appendChild(box);
}
/* a new key is being chosen: returns true when the press was used up */
function scCapture(e) {
  if (!SC.cap) return false;
  var h = document.getElementById("setov"),
    k = scNorm(e);
  if (!document.getElementById("set-keys") || !h || h.hidden) {
    SC.cap = null;
    return false;
  }
  if (/^(Shift|Control|Alt|Meta|AltGraph|CapsLock|Dead)$/.test(k) || e.ctrlKey || e.metaKey || e.altKey) return true;
  if (k !== "Escape") {
    if (k === "Enter" || /^[0-9?]$/.test(k)) return true;
    scSet(SC.cap, k);
  }
  SC.cap = null;
  SC.redraw();
  return true;
}
function scDown(e) {
  var stop = function () {
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    t = e.target && e.target.nodeType === 1 ? e.target : null,
    k = scNorm(e),
    ko = document.getElementById("keysov");
  if (e.isComposing) return;
  if (scCapture(e)) return stop();
  if (ko) {
    if (k === "Escape" || k === "?") {
      ko.remove();
      stop();
    }
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (k === "Escape") {
    if (t && t.id === "chat-in") {
      t.blur();
      return stop();
    }
    if (SC.lift) {
      scLift(null);
      if (!fxSt) stop();
    }
    return;
  }
  /* the Codex key also closes it */
  if (k === scKey("cx") && scVis("helpov") && !(t && /^(TEXTAREA|SELECT|INPUT)$/.test(t.tagName))) {
    stop();
    if (!e.repeat) helpClose();
    return;
  }
  var lv = scBlock(t);
  if (lv === 2) return;
  /* someone who walks through the buttons with the keyboard keeps Space, Enter and Tab for that */
  var own = SC.kbf && t && t !== document.body && t.closest && t.closest("button,a,summary,input,[tabindex]");
  if (own && (k === " " || k === "Enter" || k === "Tab")) return;
  if (k === "Tab" && e.shiftKey) return;
  if (k === "?") {
    stop();
    if (!e.repeat) scList();
    return;
  }
  var dg = /^[1-9]$/.test(k) ? +k : /^Digit[1-9]$/.test(e.code || "") && !e.shiftKey ? +e.code.charAt(5) : 0;
  if (dg) {
    if (lv || (sbFree() && sel >= 0 && dg <= 4)) return;
    stop();
    if (!e.repeat) scCard(dg - 1);
    return;
  }
  var bt = scBattle(),
    a = k === "Enter" ? "next" : null;
  if (bt)
    SCUT.forEach(function (r) { if (r[3] && scKey(r[0]) === k) a = r[0]; });
  if (!a)
    SCUT.forEach(function (r) { if (!r[3] && scKey(r[0]) === k) a = r[0]; });
  if (!a) return;
  if (e.shiftKey && k.length > 1) return;
  stop();
  if (e.repeat) return;
  /* a button that was clicked before would also be pressed by Space or Enter */
  if (t && t !== document.body && t.blur) t.blur();
  /* the lock works with and without the menu, also while the dice roll */
  if (k === scKey("b-end") && (!lv || fteMine()) && fteToggle()) return;
  if (bt && bt[a]) {
    if (lv) return;
    return scPress(bt[a]);
  }
  if (bt && a === "next") return;
  if (lv && !SCINFO[a]) return;
  var also = a === "next" || SCUT.some(function (r) { return r[3] && scKey(r[0]) === k; });
  if (also && Date.now() - SC.end < 1000) return;
  SCDO[a]();
}
/* Each button shows its key, like "Codex (Q)". One small style sheet written when a key changes does it, so redraws cost nothing and the
   words of the buttons stay as they are (other code reads them). PC only. The unit list and battle buttons carry data-k. */
var SCSHOW = {
  next: ["#nextph"],
  unm: ["#nextph .umn"],
  stay: [".umstay"],
  all: ['#ulistz [data-k="all"]'],
  conq: ['#ulistz [data-k="conq"]'],
  spr: ['#ulistz [data-k="spr"]'],
  auto: ['#ulistz [data-k="auto"]'],
  march: ['#ulistz [data-k="march"]'],
  cx: ["#cxbtn"],
  log: ["#tab-log"],
  mark: ["#markbtn"],
  chat: ["#chatsec > summary h3"],
  /* on the tab that the key goes to */
  hand: ['.pvtab.on[data-pile="hand"] + .pvtab', '.pvtab.on[data-pile="disc"] + .pvtab', '.pvtabs:has(.on[data-pile="pile"]) [data-pile="hand"]'],
  "b-ret": ['#rwbar [data-k="b-ret"]'],
  "b-rei": ['#rwbar [data-k="b-rei"]'],
  "b-end": [".ftlk"],
};
function scLabels() {
  var st = document.getElementById("keycss");
  if (!st) {
    st = mk("style");
    st.id = "keycss";
    document.head.appendChild(st);
  }
  st.textContent = Object.keys(SCSHOW)
    .map(function (a) {
      var q = SCSHOW[a].map(function (s) { return "body:not(.mob) " + s + "::after"; }).join(",");
      return q + "{content:" + JSON.stringify("\u00a0(" + scName(scKey(a)) + ")").replace(/</g, "\\3c ") + "}";
    })
    .join("\n") + "\nbody:not(.mob) #rwbar .ftgo::after{content:" + JSON.stringify("\u00a0(" + scName(scKey("next")) + ", " + scName(scKey("b-end")) + ")").replace(/</g, "\\3c ") + "}";
}
(function () {
  window.addEventListener("keydown", function (e) {
    try {
      scDown(e);
    } catch (x) {
      console.error("Shortcut failed", x);
    }
  }, true);
  /* where the focus came from: Tab, or a click */
  document.addEventListener("keydown", function (e) { if (e.key === "Tab" || (/^Arrow/.test(e.key) && e.target && e.target.closest && e.target.closest(".uprow"))) SC.kbf = true; }, true);
  document.addEventListener("pointerdown", function (e) {
    SC.kbf = false;
    if (SC.lift && !(e.target.closest && e.target.closest("#handbar"))) scLift(null);
  }, true);
  document.addEventListener("pointermove", function (e) { SC.pt = [e.clientX, e.clientY]; }, { passive: true, capture: true });
  scLabels();
  var rh = renderHandBar;
  renderHandBar = function () {
    var r = rh.apply(this, arguments);
    if (SC.lift) scLiftShow();
    return r;
  };
  var nl = nextLabel;
  nextLabel = function () {
    var r = nl.apply(this, arguments);
    if (SC.ask && Date.now() - SC.ask < 2000) document.getElementById("nextph").textContent = "Press again to " + SC.what;
    return r;
  };
  var np = "";
  var r0 = render;
  render = function () {
    /* a new step: an older first press does not count for it */
    var s = G ? G.turn + "|" + G.ph + "|" + (G.ms || "") + "|" + (G.cs || "") : "";
    if (s !== np) {
      np = s;
      SC.ask = 0;
    }
    var r = r0.apply(this, arguments),
      bar = document.getElementById("rwbar"),
      on = !!(bar && !bar.hidden && bar.querySelector(".rwr"));
    if (SC.rw && !on) SC.end = Date.now();
    SC.rw = on;
    return r;
  };
  var sd = setDraw;
  setDraw = function (B) {
    var r = sd.apply(this, arguments);
    if (!document.body.classList.contains("mob")) scSettings(document.getElementById("set-body"));
    return r;
  };
})();
window.RealmKeys = { st: SC, list: SCUT, key: scKey, set: scSet, down: scDown, block: scBlock, left: scLeft, battle: scBattle, show: scList };
