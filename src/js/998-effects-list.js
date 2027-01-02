/* ===== Active effects list (Request KQ) =====
   efList() = every effect that is going on and that THIS screen knows: {id, ic, n: name, t: text, k: whom it touches (a seat, 0 = everyone), bad: 1 = bad for them, by: who caused it,
   l: turns left (0 = no number), e: what ends it instead, sp: its spaces}. It is put together from what the game draws anyway:
     EFCARD[card id] = [picture, turns or words for its end]: the effects with a sign on the map (CSSIGN in 998-card-signs and the two files of rows), asked through the
       sign's own list, so nothing hidden can get in. A new sign needs a line here (t344 checks), or a 0 = it is listed another way.
     kingFxList (470), the statuses of visible units (940), marks on spaces (efPlaces), the map event, timed Boons and Banes, and EFSEAT = lasting things without a sign.
   Worked out a moment after a redraw, and only once; the row by the hand (#efrow), the list in the side panel (#eflist) and the phone's box are made again
   only when something in it changed. */
var EFT = 0,
  EFS = { L: [], sig: "", open: false };
var EFCARD = {
  "stone-trench-line": ["\ud83d\udd73\ufe0f"], "stone-reinforced-walls": ["\ud83e\uddf1"], "stone-razorwire": ["\ud83e\ude9a"], "stone-unyielding": ["\ud83d\uddff"], "stone-dig-in": ["\u26cf\ufe0f"],
  "stone-boiling-oil": ["\ud83e\uded7"], "stone-entrench": ["\ud83e\udea8", "Until they move"],
  "smoke-shadow-walk": ["\ud83d\udc63"], "smoke-cloak-of-shadows": ["\ud83e\udde5"], "smoke-vanish": ["\ud83e\udee5"], "smoke-smoke-bomb": ["\ud83d\udca3", ""],
  "spark-rising-heat": ["\ud83d\udd25"], "beast-monster-hunter-s-creed": ["\ud83c\udff9"], "beast-tame-the-brood": 0,
  "blood-blinding-blood": 0, "blood-boiling-blood": 0,
  "blood-monstrous-transmutation": ["\ud83d\udc79", efBack], "blood-draconic-transmutation": ["\ud83d\udc09", efBack],
  "chord-dissonance": ["\ud83c\udfbb"], "arcana-blessing": ["\u2728"], "arcana-ray-of-sickness": ["\ud83e\udd22"], "arcana-silence": ["\ud83e\udd2b"],
  "eclipse-watchfire": ["\ud83d\udd6f\ufe0f"], "eclipse-fickle-fate": 0, "eclipse-rally-at-dusk": 0, "eclipse-stand-at-first-light": ["\ud83c\udf05"],
  "fate-fated-ground": ["\u231b", function (k, n) { return Math.max.apply(null, G.fx.fated.filter(function (f) { return f.at === n; }).map(function (f) { return f.t; })) + 2 - G.turn; }],
  "fate-reversal-of-fortune": 0, "fate-rewrite": 0, "fate-unravel": 0,
  "forge-tempering": 0,
  "forge-masterwork-plate": 0, "forge-berserker-greaves": 0, "forge-war-standard": 0, "forge-champion-s-crown": 0,
  "greed-bulk-order": 0, "greed-inflation": 0, "greed-market-crash": 0, "greed-truce": 0,
  "illusion-banish": ["\ud83d\udeaa", ""], "illusion-levitation": ["\ud83e\udebd"], "illusion-masquerade": ["\ud83c\udfad", ""], "illusion-polymorph": ["\ud83d\udc38", ""],
  "momentum-blink": 0, "momentum-bullet-time": 0, "momentum-clean-break": 0, "momentum-evasive-maneuvers": 0, "momentum-flanking-maneuvers": 0, "momentum-forced-march": 0, "momentum-momentum": 0,
  "momentum-preemptive-strike": 0, "momentum-rapid-retreat": 0, "momentum-sprint": 0,
  "oath-blade-ward": ["\ud83d\udde1\ufe0f"], "oath-blessing-of-might": ["\ud83d\udcaa", "This battle"], "oath-consecrate": ["\ud83d\udd06"], "oath-martyr-s-stand": ["\ud83d\udd4a\ufe0f"], "oath-radiant-aura": 0,
  "oath-sanctuary": ["\u26ea"], "oath-shield-of-faith": ["\ud83d\udee1\ufe0f"],
  "pact-fey-surge": ["\ud83e\uddda"], "pact-gift-unbidden": ["\ud83c\udf81", "Until its Bane has come"], "pact-hex": ["\ud83e\uddff"],
  "sleet-frozen-gaze": 0, "sleet-delirium": 0, "sleet-spreading-madness": 0, "spark-blaze-of-glory": 0, "spark-ember-trap": 0, "stars-frozen-sky": 0, "chord-scout-s-ballad": 0,
  "undead-blight": 0, "undead-enfeeble": 0, "undead-silence": 0,
};
/* effects on a whole kingdom without a sign: key in G.fx, card, picture, turns or words, on = is it on for seat k, me = only its owner's screen lists it, bad = others put it there: its text for the one who has it */
var EFSEAT = [
  ["stars-celestial-alignment", "\ud83c\udf0c", "For the rest of the game", function (k, f) { return G.cards && G.cards.hs && G.cards.hs[k]; }],
  ["stone-master-builder", "\ud83d\udc77", "For the rest of the game", function (k, f) { return f.build && f.build[k]; }],
  ["smoke-choking-smoke", "\ud83d\ude37", "For the rest of the game", function (k, f) { return f.chk && f.chk[k]; }],
  ["undead-wither", "\ud83e\udd40", "For the rest of the game", function (k, f) { return f.wither && f.wither[k] > 0; }, 0, function (k, f) { return "Income is " + f.wither[k] + "g lower."; }],
  ["greed-open-the-books", "\ud83d\udcd6", "For the rest of the game", function (k) { return betHas(k); }],
  ["fate-future-sight", "\ud83d\udd2e", "For the rest of the game", function (k) { return G.cards && G.cards.dws && G.cards.dws[k]; }],
  ["forge-delver-s-anvil", "\u2692\ufe0f", "For the rest of the game", function (k, f) { return f.fanv && f.fanv[k]; }],
  ["forge-prospector-s-claim", "\ud83d\udcdc", "Until it is used", function (k, f) { return f.fdbl && f.fdbl[k] > 0; }],
  ["sleet-abyssal-ascension", "\ud83d\udc19", "For the rest of the game", function (k, f) { return f.asc && f.asc[k]; }],
  ["beast-pack-instinct", "\ud83d\udc3a", "For the rest of the game", function (k, f) { return f.pk && f.pk[k]; }],
  ["stone-high-ground", "\u26f0\ufe0f", 1, function (k) { return stOn("hg", k); }],
  ["stone-garrison", "\ud83c\udff0", 1, function (k) { return stOn("garr", k); }],
  ["smoke-assassinate", "\ud83d\udde1\ufe0f", 1, function (k) { return stOn("asn", k); }, 1],
  ["stars-grand-design", "\ud83c\udf0c", 1, function (k, f) { return f.nb && f.nb[k] && f.nb[k].gd === G.turn; }],
  ["pact-echoing-bolt", "\u26a1", 1, function (k, f) { return f.pa && f.pa[k] && f.pa[k].split; }, 1],
  ["pact-wicked-reflection", "\ud83e\ude9e", 1, function (k, f) { return f.pa && f.pa[k] && (f.pa[k].reb || []).some(function (r) { return r.t === G.turn; }); }, 1],
  ["stars-aurora-veil", "\ud83c\udf20", 1, function (k, f) { return f.veil && f.veil[k] === G.turn; }],
  ["nature-verdant-growth", "\ud83c\udf31", "Until the next Trap card", function (k, f) { return f.vg && f.vg[k]; }, 1],
  ["illusion-smoke-and-mirrors", "\ud83e\ude9e", 1, function (k, f) { return f.ilsmk && f.ilsmk[k] === G.turn; }, 1],
  ["chord-call-to-arms", "\ud83d\udcef", 1, function (k, f) { return efHas(f.coa, k); }],
  ["chord-harmony", "\ud83c\udfb6", 1, function (k, f) { return (f.chm || []).some(function (e) { return e.k === k && e.t === G.turn && !e.foe && !e.ar; }); }],
  ["chord-bardic-inspiration", "\ud83e\ude95", 1, function (k, f) { return (f.chb || []).some(function (e) { return e.k === k && e.t === G.turn; }); }],
  ["arcana-conjure-army", "\ud83e\ude84", 1, function (k, f) { return f.arcoa && f.arcoa[k] && f.arcoa[k].t === G.turn && f.arcoa[k].left > 0; }],
];
function efHas(L, k) {
  return (L || []).some(function (e) { return e.k === k && e.t === G.turn && e.left > 0; });
}
function efBack() {
  return "Next turn at the latest";
}
function efText(cid) {
  var c = cardById(cid);
  return c ? [c.name, crTx(c.text || "")] : null;
}
/* statuses that say nothing new here: always on, or part of another line */
var EFBAD = { "Poisoned wells": 1, "Inflation": 1, "Locust swarm": 1, "Expedite Profit": 1 };
var EFSTNO = { Hidden: 1, Hardened: 1, Warded: 1, Nimble: 1 };
function efList() {
  var R = {},
    f = (G && G.fx) || {},
    me = acting,
    T = G.turn;
  function add(id, ic, n, t, k, by, l, sp, bad) {
    var key = id + "|" + k,
      r = R[key];
    if (!r) r = R[key] = { id: id, ic: ic, n: n, t: t, k: k, by: by || 0, l: typeof l === "number" ? l : 0, e: typeof l === "string" ? l : "", sp: [], bad: bad || (by && by !== k && !allied(by, k)) ? 1 : 0 };
    if (typeof l === "number") r.l = Math.max(r.l, l);
    (sp || []).forEach(function (q) { if (r.sp.indexOf(q) < 0) r.sp.push(q); });
  }
  function see(n) {
    return !!cells[n] && !fogged(n);
  }
  Object.keys(EFCARD).forEach(function (cid) {
    var D = EFCARD[cid],
      x = D && CSSIGN[cid] && efText(cid);
    if (!x) return;
    CSSIGN[cid].L(function (n, k, o) {
      if (cid === "pact-gift-unbidden" && o !== me) return;
      var l = D[1];
      add(cid, D[0], x[0], x[1], o, k, l === undefined ? 1 : typeof l === "function" ? l(o, n) : l, [n]);
    });
  });
  seatKs().forEach(function (k) {
    if (G.off && G.off[k]) return;
    kingFxList(k).forEach(function (e) {
      var all = e[1] === "Market crash" || e[1] === "Famine";
      add("k-" + e[1], e[0], e[1], e[2] + ".", all ? 0 : k, 0, /this turn/.test(e[2]) && !/next turn/.test(e[2]) ? 1 : e[1] === "Inflation" || e[1] === "Bulk Order" ? 1 : e[1] === "Fresh Meat" ? "For the rest of the game" : "", [], EFBAD[e[1]]);
    });
    EFSEAT.forEach(function (e) {
      var x = (!e[4] || k === me) && e[3](k, f) && efText(e[0]);
      if (x) add(e[0], e[1], x[0], e[5] ? e[5](k, f) : x[1], k, e[5] ? 0 : k, e[2], [], !!e[5]);
    });
  });
  G.units.forEach(function (u) {
    if (u.dead || u.cd || !see(u.at) || hidU(u)) return;
    if (!u.st && !(f.wells && f.wells.length) && !(f.hunt && f.hunt.length) && !f.chk && !(G.battles || []).length) return;
    statusInfo(u).forEach(function (s) {
      if (!EFSTNO[s.n]) add("s-" + s.n, STATUS[s.n].ic, s.n, STATUS[s.n].t, s.n === "Delirious" && getSt(u, s.n) && getSt(u, s.n).o ? getSt(u, s.n).o : u.owner, 0, s.left, [u.at], STATUS[s.n].kind === "neg");
    });
  });
  /* marks on spaces belong to whoever made them; they touch you when your units or your land are in them */
  efPlaces(see, function (id, ic, n, t, o, l, sp) {
    sp = sp.filter(see);
    if (!sp.length) return;
    var hit = o !== me && !allied(o, me) && sp.filter(function (q) { return ownC(cells[q], me) || G.units.some(function (u) { return u.at === q && u.owner === me && !u.dead; }); });
    add(id + (hit && hit.length ? "-me" + o : ""), ic, n, t, hit && hit.length ? me : o, o, l, sp);
  });
  var M = G.mev,
    d = M && M.cur && mevOn(M.cur.id) && MEVL.filter(function (e) { return e[0] === M.cur.id; })[0];
  if (d && d[0] !== "calm") add("mev", d[1], d[2], d[3], 0, 0, M.cur.to - T + 1, M.cur.cells || []);
  (f.pae || []).forEach(function (e) {
    var b = e.nm && paBoon(e.nm[0]);
    if (!b || e.t < T) return;
    seatKs().forEach(function (k) {
      if (e.who === "foe" ? k !== e.k && foe(e.k, k) : k === e.k) add("pa-" + b[0] + e.nm[1], e.nm[1] === 3 ? "\ud83e\udd40" : "\ud83c\udf38", b[1], b[e.nm[1]], k, e.k, e.t > T ? "Starts next turn" : 1, []);
    });
  });
  return Object.keys(R).map(function (k) { return R[k]; });
}
function efPlaces(see, put) {
  var f = G.fx || {},
    T = G.turn,
    by = {};
  function col(id, o, n, l) {
    var q = (by[id + "|" + o] = by[id + "|" + o] || { id: id, o: o, l: 0, sp: [] });
    q.sp.push(n);
    if (l > q.l) q.l = l;
  }
  function reg(r) {
    return regs[r] ? regs[r].cells : [];
  }
  (f.ign || []).forEach(function (x) { if (T <= x.u && !noSeat(x.o)) col("ign", x.o, x.at, x.u - T + 1); });
  Object.keys(smkAll()).forEach(function (n) { if (!noSeat(smkAll()[n].o)) col("smk", smkAll()[n].o, +n, 0); });
  (f.gas || []).forEach(function (m) { if (T >= m.t && T <= m.t + 2) col("gas", m.o, m.at, m.t + 3 - T); });
  (f.rot || []).forEach(function (m) { if (T >= m.t && T <= m.t + 2) col("rot", m.o, m.at, m.t + 3 - T); });
  (f.wall || []).forEach(function (w) { if (T <= w.u && see(w.a) && see(w.b)) { col("wall", w.o, w.a, w.u - T + 1); col("wall", w.o, w.b, w.u - T + 1); } });
  [["fstorm", "fst"], ["scorch", "sco"], ["blz", "blz"]].forEach(function (z) {
    (f[z[0]] || []).forEach(function (e) { if (T <= e.u) reg(e.r).forEach(function (n) { if (z[1] === "blz" || !cells[n].sea) col(z[1], e.o, n, e.u - T + 1); }); });
  });
  (f.wsea || []).forEach(function (e) { if (T <= e.u && e.u < 1e8 && (e.kind === "root" || e.kind === "ice")) e.cells.forEach(function (n) { col(e.kind, e.o, n, e.u - T + 1); }); });
  scTrails().forEach(function (e) { e.r.forEach(function (n) { col("scent", e.o, n, e.u - T + 1); }); });
  (f.ilhalf || []).forEach(function (e) { if (e.t === T) col("half", e.o, e.at, 1); });
  (f.worm || []).forEach(function (e) { if (!e.ev) [e.a, e.b].forEach(function (n) { col("worm", e.k, n, 0); }); });
  Object.keys(by).forEach(function (q) {
    var e = by[q],
      P = EFPLACE[e.id];
    put("p-" + e.id, P[0], P[1], P[2], e.o, e.l, e.sp);
  });
}
var EFPLACE = {
  ign: ["\ud83d\udd25", "Ignited", "Enemy units that start the Conquest phase here are attacked."],
  smk: ["\ud83c\udf2b\ufe0f", "Smoke", "Hides these spaces and the units in them from other players, until an enemy captures them."],
  gas: ["\u2623\ufe0f", "Noxious gas", "Enemy units that move through these spaces lose 1 move."],
  rot: ["\ud83e\udda0", "Miasma", "Enemy units that move through these spaces get -1 to their next attack roll (d6 rolls excepted)."],
  wall: ["\ud83e\uddef", "Wall of Fire", "Units that enter one of these spaces take an attack."],
  fst: ["\ud83c\udf0b", "Firestorm", "Units that move in this region take an attack."],
  sco: ["\ud83c\udf42", "Scorched Earth", "Enemy units that move through these spaces pay 1g."],
  blz: ["\ud83c\udf00", "Whispering Tide", "Entering or leaving this region costs 1 extra move."],
  root: ["\ud83c\udf3f", "Root Bridge", "Land units can walk over these sea spaces. Units still on them when it ends are lost."],
  ice: ["\ud83e\uddca", "Frozen sea", "Land units can walk over these sea spaces. Units still on them when it ends are lost."],
  scent: ["\ud83d\udc3e", "Scent Trail", "The units and allied guardians of its owner get +1 move along this trail."],
  half: ["\ud83e\udd39", "Misdirection", "Only half of the units there (rounded up) roll in this combat round."],
  worm: ["\ud83d\udd73\ufe0f", "Wormhole", "These two spaces count as next to each other."],
};
function efWhen(e) {
  return e.e || (e.l === 1 ? "This turn" : e.l > 1 ? e.l + " turns left" : "");
}
function efTip(e, at) {
  var t = document.getElementById("utip"),
    r = at.getBoundingClientRect();
  if (!t) return;
  t.innerHTML = "";
  t.appendChild(mk("h3", e.ic + " " + e.n));
  if (e.t) t.appendChild(mk("p", e.t));
  var x = [efWhen(e), e.by && e.by !== e.k && F[e.by] ? "From " + F[e.by].name : ""].filter(Boolean).join(". ");
  if (x) t.appendChild(mk("p", x + ".", "efw"));
  t.hidden = false;
  var w = t.offsetWidth,
    h = t.offsetHeight;
  t.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + "px";
  t.style.top = (r.top - h - 8 > 8 ? r.top - h - 8 : Math.min(innerHeight - h - 8, r.bottom + 8)) + "px";
}
/* the spaces of one effect light up */
function efLit(e) {
  var g = document.getElementById("eflit");
  if (g) g.remove();
  if (!e || !e.sp.length || !tokG || !tokG.parentNode) return;
  g = el("g", { id: "eflit", "pointer-events": "none" });
  e.sp.slice(0, 150).forEach(function (n) { el("path", { d: cells[n].d, fill: "#ffe27a", "fill-opacity": 0.22, stroke: "#ffe27a", "stroke-width": 3, "stroke-linejoin": "round" }, g); });
  tokG.parentNode.insertBefore(g, tokG);
}
function efHover(b, e, tip) {
  function on() {
    efLit(e);
    if (tip) efTip(e, b);
  }
  function off() {
    efLit(null);
    if (tip) hideTip();
  }
  b.addEventListener("mouseenter", on);
  b.addEventListener("focus", on);
  b.addEventListener("mouseleave", off);
  b.addEventListener("blur", off);
}
function efRows(box, L) {
  var G0 = [[acting, "You"], [0, "Everyone"]].concat(seatKs().filter(function (k) { return k !== acting; }).map(function (k) { return [k, F[k].name]; }));
  if (crOn() && acting !== CRS) G0.push([CRS, F[CRS].name]);
  G0.push([9, "Neutral units"]);
  box.innerHTML = "";
  G0.forEach(function (q) {
    var M = L.filter(function (e) { return e.k === q[0]; });
    if (!M.length) return;
    var h = mk("h3", q[1], "efh");
    if (q[0] && F[q[0]]) h.style.borderColor = F[q[0]].c;
    box.appendChild(h);
    M.forEach(function (e) {
      var r = mk("div", null, "efr"),
        s = mk("span");
      r.tabIndex = 0;
      r.appendChild(mk("i", e.ic));
      s.appendChild(mk("b", e.n));
      var w = [efWhen(e), e.by && e.by !== e.k && F[e.by] ? "from " + F[e.by].name : ""].filter(Boolean).join(", ");
      if (w) s.appendChild(mk("em", w));
      if (e.t) s.appendChild(mk("span", e.t));
      r.appendChild(s);
      efHover(r, e, false);
      box.appendChild(r);
    });
  });
  if (!box.firstChild) box.appendChild(mk("p", "Nothing is going on right now.", "hint"));
}
/* what affects you: your own first, then what others put on you, then what is for everyone */
function efMine(L) {
  return L.filter(function (e) { return e.k === acting || !e.k; }).sort(function (a, b) {
    var w = function (e) { return !e.k ? 2 : e.bad; };
    return w(a) - w(b);
  });
}
function efDraw() {
  var on = G && UI && UI.screen === "game" && G.ph !== 0 && !sbFree(),
    L = on ? efList() : [],
    M = NET.spec ? L.filter(function (e) { return !e.k; }) : efMine(L),
    sig = (on ? 1 : 0) + "|" + acting + "|" + (mobOn() ? 1 : 0) + "|" + EFS.open + JSON.stringify(L),
    row = document.getElementById("efrow"),
    card = document.getElementById("efbox"),
    wrap = document.querySelector(".mapwrap");
  if (sig === EFS.sig && (row || !M.length)) return;
  EFS.sig = sig;
  EFS.L = L;
  var pop = document.getElementById("efpop");
  if (pop) pop.remove();
  efLit(null);
  if (card) {
    card.hidden = !on;
    document.getElementById("efnum").textContent = L.length ? String(L.length) : "";
    if (card.open) efRows(document.getElementById("eflist"), L);
  }
  if (!M.length || !wrap) {
    if (row) row.remove();
    EFS.open = false;
    return;
  }
  if (!row) {
    row = mk("div");
    row.id = "efrow";
    row.setAttribute("aria-label", "Active effects");
    wrap.appendChild(row);
    /* it rides up and down with the hand (907) */
    bottomBarFollow();
  }
  row.innerHTML = "";
  if (mobOn()) {
    var b = rwBtn("\u2728 " + M.length, "efbtn", function () {
      EFS.open = !EFS.open;
      efDraw();
    });
    b.setAttribute("aria-label", "Active effects: " + M.length);
    b.setAttribute("aria-expanded", String(EFS.open));
    row.appendChild(b);
    if (EFS.open) {
      pop = mk("div", null, "efpop");
      pop.id = "efpop";
      efRows(pop, L);
      pop.appendChild(rwBtn("Close", "", function () { EFS.open = false; efDraw(); }));
      document.body.appendChild(pop);
    }
    return;
  }
  M.slice(0, 14).forEach(function (e) {
    var c = mk("span", e.ic, "efi " + (!e.k ? "all" : e.bad ? "bad" : "good"));
    c.tabIndex = 0;
    c.setAttribute("aria-label", e.n + ". " + efWhen(e));
    if (e.l > 0) c.appendChild(mk("b", String(e.l)));
    efHover(c, e, true);
    row.appendChild(c);
  });
  if (M.length > 14) row.appendChild(mk("span", "+" + (M.length - 14), "efi"));
}
function efSoon() {
  if (EFT) return;
  EFT = setTimeout(function () {
    EFT = 0;
    try {
      efDraw();
    } catch (e) {
      EFS.err = e;
    }
  }, 90);
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    efSoon();
    return r;
  };
  /* timed Boons and Banes know their name (paTimed) */
  Object.keys(PAEFF).forEach(function (id) {
    ["boon", "bane"].forEach(function (w, i) {
      var f0 = PAEFF[id][w];
      if (!f0) return;
      PAEFF[id][w] = function () {
        PANAME = [id, i + 2];
        try {
          return f0.apply(this, arguments);
        } finally {
          PANAME = null;
        }
      };
    });
  });
  var c = document.getElementById("efbox");
  if (c)
    c.addEventListener("toggle", function () {
      if (c.open && G) efRows(document.getElementById("eflist"), EFS.L);
    });
})();
window.RealmEffects = { list: efList, draw: efDraw, cards: EFCARD, signs: function () { return Object.keys(CSSIGN); }, st: EFS };
