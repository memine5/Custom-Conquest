/* ===== Corruption, step 1: choosing the mode, its lobby, the bar on the map, gold for teammates ===== */
var CRUI = { pick: "", pass: false, open: false, gv: {} };
/* settings of the lobby that have no place in this mode */
var CROFF = ["bosses", "bigboss", "depths", "biomefx", "events", "evfast", "nodun", "milestone", "noally", "expand"];
function crForce(L) {
  L.set = L.set || {};
  L.set.cr = true;
  CROFF.forEach(function (k) {
    L.set[k] = false;
  });
  WSET.forEach(function (o) {
    L.set[o.k] = false;
  });
  L.set.mode = "classic";
  delete L.set.modeInfo;
  for (var k = 1; k <= MAXP; k++) if (L.cfg[k] && L.cfg[k].bot) setCfg(k, { bot: "" });
}
function crLobbyOn() {
  return !!(NET.lobby && NET.lobby.set && NET.lobby.set.cr);
}
/* ---- the pop-up ---- */
function crPopClose() {
  var p = document.getElementById("crpop");
  if (p) p.remove();
}
function crPop(btn) {
  crPopClose();
  var ov = mk("div", null, "crpop ov");
  ov.id = "crpop";
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-modal", "true");
  ov.setAttribute("aria-label", "Choose a mode");
  var box = mk("div", null, "crpbox");
  box.appendChild(mk("h2", "Choose a mode"));
  var row = mk("div", null, "crprow");
  [
    ["classic", "Classic", "Player against player. Conquer the realm with your army and your deck.", ""],
    ["cr", "Corruption", "All players are one team against a god that wakes. Break its Hearts, clean the land and kill it.", "Early"],
  ].forEach(function (o) {
    var b = mk("button", null, "crpb " + o[0]),
      art = mk("span", null, "crpart");
    b.type = "button";
    b.dataset.mode = o[0];
    art.innerHTML =
      o[0] === "cr"
        ? '<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M60 62C38 48 30 36 34 24 38 13 53 13 60 25 67 13 82 13 86 24 90 36 82 48 60 62Z" fill="#150c1f" stroke="#5a2d8f" stroke-width="2"/><path d="M60 25l-4 9 7 6-5 8 3 9M40 26l8 7-2 8M80 24l-7 8 3 9" fill="none" stroke="#b478ff" stroke-width="2.2" stroke-linejoin="round"/><path d="M36 40C22 42 16 54 4 56M84 42C98 44 104 55 116 58M42 50C32 58 30 64 22 68M78 50C88 57 90 64 98 68" fill="none" stroke="#2a1840" stroke-width="5" stroke-linecap="round"/></svg>'
        : '<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M36 62V28h8v6h7v-6h7v6h7v-6h7v6h7v-6h8v34z" fill="#a89a7c" stroke="#3a2f1c" stroke-width="2"/><path d="M54 62V50a7 7 0 0 1 14 0v12z" fill="#2a2013"/><path d="M61 28V8l18 6-18 6" fill="#e0a93b" stroke="#3a2f1c" stroke-width="2"/><path d="M12 60L30 34M14 40l12 8M108 60L90 34M106 40l-12 8" stroke="#d8d2c2" stroke-width="4" stroke-linecap="round"/></svg>';
    b.appendChild(art);
    var t = mk("b", o[1]);
    if (o[3]) t.appendChild(mk("small", o[3], "crearly"));
    b.appendChild(t);
    b.appendChild(mk("span", o[2], "crpd"));
    b.addEventListener("click", function () {
      crPopClose();
      CRUI.pick = o[0] === "cr" ? "cr" : "";
      CRUI.pass = true;
      try {
        btn.click();
      } finally {
        CRUI.pass = false;
      }
    });
    row.appendChild(b);
  });
  box.appendChild(row);
  var x = mk("button", "← Back", "crpx");
  x.type = "button";
  x.addEventListener("click", crPopClose);
  box.appendChild(x);
  ov.appendChild(box);
  ov.addEventListener("click", function (e) {
    if (e.target === ov) crPopClose();
  });
  document.body.appendChild(ov);
  row.firstChild.focus();
}
document.addEventListener(
  "click",
  function (e) {
    var b = e.target && e.target.closest && e.target.closest("#m-host,#m-local");
    if (!b || CRUI.pass) return;
    CRUI.pick = "";
    /* the tests start games by the hundred: they only get the pop-up when they ask for it */
    if (window.__LOBFAST && !window.__CRPOP) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    crPop(b);
  },
  true,
);
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && document.getElementById("crpop")) {
    crPopClose();
    e.stopPropagation();
  }
});
/* ---- the lobby ---- */
(function () {
  var e0 = enterLobby;
  enterLobby = function () {
    var r = e0.apply(this, arguments);
    if (CRUI.pick === "cr" && NET.lobby && NET.role !== "guest") {
      var L = NET.lobby;
      crForce(L);
      for (var k = 2; k <= MAXP; k++) L.cfg[k].off = true;
      fresh(S, MT);
      renderLobby();
      render();
    }
    CRUI.pick = "";
    return r;
  };
  var sc0 = setCfg;
  setCfg = function (seat, p) {
    if (p && p.bot && crLobbyOn()) return "Bots cannot play Corruption yet.";
    return sc0.apply(this, arguments);
  };
  var rl0 = renderLobby;
  renderLobby = function () {
    var r = rl0.apply(this, arguments),
      on = crLobbyOn(),
      lb = $g("lobby");
    lb.classList.toggle("crlob", on);
    var t = $g("l-title");
    if (on !== !!t.dataset.cr) {
      t.dataset.cr = on ? "1" : "";
      t.textContent = on ? "Corruption" : "Pre-game lobby";
      if (on) t.appendChild(mk("small", "Early", "crearly"));
    }
    if (on && NET.role !== "guest")
      $g("l-note").textContent =
        "All players are one team against the Waking God. Up to 4 players, and one more who volunteers as the god. You can also play alone." +
        (NET.role === "host" ? " Share the room code: friends who join take the next seat." : "");
    CROFF.forEach(function (k) {
      var c = $g("ls-" + k);
      if (c && c.parentNode) c.parentNode.hidden = on || (k === "evfast" && !$g("ls-events").checked);
    });
    var tab = document.querySelector('#rulesov [data-rp="win"]');
    if (tab) tab.hidden = on;
    var ml = $g("l-msize");
    ml.hidden = on;
    if (on) $g("l-mcap").textContent = (pickSize() === "l" ? "Large" : "Medium") + ". The number of players decides.";
    var last = $g("lm-last");
    if (last && on) last.hidden = true;
    return r;
  };
  /* the last setup is only kept from Classic games */
  var lr0 = lsRead;
  lsRead = function (own) {
    if (own && crLobbyOn()) return null;
    return lr0.apply(this, arguments);
  };
  var rc0 = rpCounts;
  rpCounts = function () {
    var c = rc0.apply(this, arguments);
    if (!crLobbyOn()) return c;
    var S0 = NET.lobby.set;
    c.win = 0;
    c.mod = LSET.filter(function (o) {
      return CROFF.indexOf(o.k) < 0 && (S0[o.k] !== undefined ? !!S0[o.k] : !!o.def) !== !!o.def;
    }).length;
    return c;
  };
})();
/* ---- Give gold, in the Players card ---- */
function crGoldRow(box, me, q) {
  var row = mk("div", null, "crgift"),
    i = document.createElement("input"),
    b = mk("button", "Give gold", "pri"),
    done = G.cr.gave[me] === G.turn,
    max = Math.max(0, G.gold[me] | 0);
  i.type = "number";
  i.min = 1;
  i.max = Math.max(1, max);
  i.value = Math.max(1, Math.min(max || 1, CRUI.gv[q] || 10));
  i.setAttribute("aria-label", "Gold for " + F[q].name);
  i.addEventListener("input", function () {
    CRUI.gv[q] = Math.floor(+i.value) || 0;
  });
  b.type = "button";
  i.disabled = b.disabled = done || !max;
  b.title = done ? "You already gave gold this turn." : max ? "Once a turn, to one teammate." : "You have no gold.";
  b.addEventListener("click", function () {
    var e = perform({ a: "crgold", to: q, n: Math.floor(+i.value) });
    if (e) {
      bmsg = e;
      logs.unshift("⚠ " + e);
      render();
    }
  });
  row.appendChild(i);
  row.appendChild(b);
  if (done) row.appendChild(mk("span", "Given this turn", "hint"));
  box.appendChild(row);
}
/* ---- the bar at the top of the map ---- */
function crNextWord() {
  var C = G.cr;
  if (C.god.st === "walk") {
    var a = crAtkSeen();
    if (!a && crHidMe("atk")) return { ic: "👁️", t: "The god chooses", d: "Its next attack is shown when Recruit is over." };
    return a ? { ic: CRATK[a.k].ic, t: CRATK[a.k].n, d: "Turn " + a.t + ": " + crAtkD(a.k), hot: a.t === G.turn } : null;
  }
  if (C.god.st === "sleep") {
    var n = CRWAKE - G.turn;
    if (!crHearts().length || n <= 1) return { ic: "👁️", t: "The god wakes next turn", d: "It wakes at a living Heart, or in the middle of the map when none is left.", hot: 1 };
    if (C.omen) return { ic: "🐉", t: "A Wyrm comes", d: "A Nightmare Wyrm appears next turn on the Heart at " + cells[C.omen.at].name + ", unless that Heart breaks.", hot: 1 };
    return { ic: "👁️", t: "Wakes in " + n + " turns", d: "The god wakes on turn " + CRWAKE + ", or as soon as the last Heart breaks." };
  }
  return null;
}
function crHpBar(hp, max, cls) {
  var o = mk("i", null, "crhp" + (cls ? " " + cls : "")),
    f = mk("i");
  f.style.width = Math.round((100 * Math.max(0, hp)) / max) + "%";
  o.appendChild(f);
  return o;
}
function crBar() {
  var wrap = document.querySelector(".mapwrap"),
    b = document.getElementById("crbar"),
    show = !!(crOn() && UI.screen === "game" && wrap && G.ph >= 0);
  if (!show) {
    if (b) b.remove();
    return;
  }
  var C = G.cr,
    g = crGod(),
    nx = crNextWord(),
    sig = JSON.stringify([C.hearts, C.god, crCount(), C.mana, C.fed, crSpellSig(), C.omen, C.fallen, C.next.length, crParts(), C.hsh, G.turn, G.ph, CRUI.open, acting === CRS, C.gp, isOff(acting)]);
  if (b && b.dataset.sig === sig && b.parentNode === wrap) return;
  if (!b) {
    b = mk("div");
    b.id = "crbar";
    wrap.appendChild(b);
  }
  b.dataset.sig = sig;
  b.innerHTML = "";
  b.classList.toggle("open", CRUI.open);
  var top = mk("button", null, "crtop");
  top.type = "button";
  top.setAttribute("aria-expanded", String(CRUI.open));
  top.title = "Hearts, corruption and what comes next. Click for details.";
  top.addEventListener("click", function () {
    CRUI.open = !CRUI.open;
    crBar();
  });
  if (crGp() && !C.gp.out) {
    var nm = mk("span", "👁️ " + crGpName(), "crn crgnm");
    nm.title = crGpOn() ? crGpName() + " plays the Waking God" : "The game plays the god until " + crGpName() + " is back";
    top.appendChild(nm);
  }
  if (g) {
    var gd = mk("span", null, "crgod");
    gd.appendChild(mk("span", "👁️", "cri"));
    gd.appendChild(crHpBar(C.god.hp, C.god.mhp, "wide"));
    gd.appendChild(mk("b", C.god.hp + "/" + C.god.mhp));
    top.appendChild(gd);
  }
  var hs = mk("span", null, "crhs");
  C.hearts.forEach(function (h) {
    var e = mk("span", null, "crh" + (h.dead ? " dead" : ""));
    e.appendChild(mk("span", h.dead ? "💔" : crKd(h).ic, "cri"));
    if (!h.dead) e.appendChild(crHpBar(h.hp, h.mhp));
    e.title = crKd(h).n + (h.dead ? ", broken" : ", " + h.hp + "/" + h.mhp + " HP");
    hs.appendChild(e);
  });
  top.appendChild(hs);
  if (crParts().length) {
    var pt = mk("span", crParts().map(function (id) { return CRPART[id].ic; }).join(""), "crn crparts");
    pt.title = "Parts of the god: " + crParts().map(function (id) { return CRPART[id].n; }).join(", ");
    top.appendChild(pt);
  }
  var n = mk("span", "🕸️ " + crCount(), "crn");
  n.title = crCount() + " corrupted spaces";
  top.appendChild(n);
  var m = mk("span", "🔮 " + C.mana, "crn crm");
  m.title = "Mana the god has left this turn. It gets " + Math.min(crManaMax(), crCount()) + " at the start of the next one.";
  top.appendChild(m);
  if (C.fed && !g && C.god.st === "sleep") {
    var fd = mk("span", "🍖 +" + C.fed + " HP", "crn");
    fd.title = "Feed the God: it wakes with " + C.fed + " more HP";
    top.appendChild(fd);
  }
  if (crPenned()) {
    var pn = mk("span", "⛓️ until turn " + (CRCALM + 1), "crn");
    pn.title = CRPENT;
    top.appendChild(pn);
  }
  if (nx) top.appendChild(mk("span", nx.ic + " " + nx.t, "crw" + (nx.hot ? " hot" : "")));
  b.appendChild(top);
  if (!CRUI.open) return;
  var p = mk("div", null, "crinfo"),
    line = function (ic, h, t, cls) {
      var r = mk("div", null, "crl" + (cls ? " " + cls : ""));
      r.appendChild(mk("span", ic, "cri"));
      var x = mk("div");
      x.appendChild(mk("b", h));
      x.appendChild(mk("div", t, "hint2"));
      r.appendChild(x);
      p.appendChild(r);
      return r;
    };
  if (nx) line(nx.ic, nx.t, nx.d, "next");
  if (crPenned()) line("⛓️", "Calm until turn " + (CRCALM + 1), CRPENT);
  if (C.sp) {
    var sl = line(CRSPELL[C.sp.id].ic, "Omen: " + CRSPELL[C.sp.id].n, crOmenSay(0) + " " + CRSPELL[C.sp.id].d, "next");
    if (C.sp.at >= 0) {
      sl.classList.add("go");
      sl.addEventListener("click", function () {
        umGlide(C.sp.at);
      });
    }
  }
  crParts().forEach(function (id) {
    line(CRPART[id].ic, CRPART[id].n, CRPART[id].d);
  });
  if (g) line("👁️", "The Waking God, " + C.god.hp + "/" + C.god.mhp + " HP", "It can lose " + Math.max(0, crThird() - crLostNow()) + " more HP this turn. It walks 1 space a turn to the nearest capital.");
  C.hearts.forEach(function (h) {
    var K = crKd(h),
      r = line(h.dead ? "💔" : K.ic, K.n + (h.dead ? " (broken)" : ", " + h.hp + "/" + h.mhp + " HP" + ["", ", Tough", ", can’t be attacked"][crHeartSafe(unitById(h.uid))]), h.dead ? K.off : K.on + " When it breaks: " + K.off, h.dead ? "good" : "");
    if (!h.dead) {
      r.tabIndex = 0;
      r.setAttribute("role", "button");
      r.title = "Show it on the map";
      r.classList.add("go");
      r.addEventListener("click", function () {
        umGlide(h.at);
      });
    }
  });
  line("🕸️", crCount() + " corrupted spaces", "They give no income and nobody can recruit there. Hold one with a group in a Conquest phase, without enemies on it, to clean it.");
  line("🔮", C.mana + " mana left", "It gets 1 for each corrupted space at the start of a turn, at most " + crManaMax() + ", and spends it on spells and minions. It also gets 1 free Shade for every " + crShN() + " corrupted spaces." + (C.fed ? " Feed the God gave it " + C.fed + " HP so far." : ""));
  line("🏰", C.n - C.fallen.length + " of " + C.n + (C.n === 1 ? " capital stands" : " capitals stand"), C.n === 1 ? "The game is lost when it falls." : "The game is lost when more than half have fallen.");
  b.appendChild(p);
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      crBar();
    } catch (e) {}
    return r;
  };
})();
window.RealmCr = {
  kinds: CRKIND,
  atks: CRATK,
  defs: CRDEFS,
  ui: CRUI,
  pop: crPop,
  force: crForce,
  steps: crSteps,
  turn: crTurn,
  go: function () {
    G.cr.goT = G.turn;
    if (G.cr.mvT !== G.turn) G.cwT = -1;
    crGoMove();
  },
  conquest: crConquest,
  recruit: function () {
    delete G.cr.brT;
    return crRecruit.apply(this, arguments);
  },
  minions: crMinionsMove,
  get spells() {
    return CRSPELL;
  },
  look: function () {
    CRLOOK = null;
    return crLook();
  },
  pick: crPickSpell,
  run: crRun,
  may: crMayCast,
  cost: crCost,
  castNow: crCastNow,
  land: crLand,
  arm: crArm,
  happen: crHappen,
  omenAt: crOmenAt,
  omenArea: crOmenArea,
  omenNow: crOmenNow,
  omenKeep: crOmenKeep,
  manaIn: crManaIn,
  obey: crObey,
  skip: crSkip,
  get shown() {
    return CRSQ;
  },
  get pics() {
    return CRSPIC;
  },
  godMove: crGodMove,
  godPlan: crGodPlan,
  wake: crWake,
  taint: crTaint,
  clean: crClean,
  spawn: crSpawn,
  get unseen() {
    return crUnseen;
  },
  fall: crFall,
  check: function () {
    crHoldFast();
    crFallCheck();
    crEndCheck();
  },
  guard: crGuard,
  unmask: crUnmask,
  break: crHeartDies,
  possess: crPossess,
  giveBack: crReturn,
  dist: crDist,
  near: crNear,
  caps: crCaps,
  veiled: crVeiled,
  bar: crBar,
  sync: function () {
    commit();
  },
  fog: function (n) {
    return fogged(n);
  },
  way: crWay,
  hold: crHoldFast,
  manaMax: crManaMax,
  table: crTable,
  price: crPrice,
  map: CRMAP,
  play: CRPLAY,
  sound: crSound,
  snds: CRSND,
  hid: function (u) {
    return autoHid(u);
  },
  move: function (u) {
    return mvOf(u);
  },
  mood: function (k) {
    return musJudge(k);
  },
};
