/* ===== statuses: negative and positive keywords derived from the flags units already carry ===== */
var statusRow;
/* the popup over the Status row: every status the unit has and what it does (same box as the keyword tips) */
function statusTip(names, anchor) {
  var t = document.getElementById("utip");
  if (!t) return;
  t.innerHTML = "";
  t.appendChild(mk("h3", "Status"));
  names.forEach(function (n) {
    var s = STATUS[n];
    if (!s) return;
    var p = mk("p", null, "kwl"),
      kb = mk("b", s.ic + " " + n);
    kb.className = "gterm";
    kb.dataset.term = n;
    p.appendChild(kb);
    p.appendChild(mk("span", ": " + s.t));
    t.appendChild(p);
  });
  t.hidden = false;
  var r = anchor.getBoundingClientRect(),
    w = t.offsetWidth,
    hh = t.offsetHeight,
    x = r.left - w - 8,
    y = r.top + r.height / 2 - hh / 2;
  if (x < 8) {
    x = Math.min(r.left, innerWidth - w - 8);
    y = r.bottom + 8;
  }
  if (y + hh > innerHeight - 8) y = innerHeight - hh - 8;
  if (y < 8) y = 8;
  t.style.left = Math.max(8, x) + "px";
  t.style.top = y + "px";
}
var STATUS = {
  Frozen: { ic: "🧊", kind: "neg", t: "Can’t move, retreat or reinforce." },
  Unravelled: { ic: "\u23ea", kind: "neg", t: "Can\u2019t move again." },
  Primed: { ic: "\ud83d\udca5", kind: "neg", t: "Explodes at the start of the Combat phase." },
  Slowed: { ic: "🐌", kind: "neg", t: "−1 move." },
  Blighted: { ic: "🥀", kind: "neg", t: "Durable units don’t heal." },
  Silenced: { ic: "🔇", kind: "neg", t: "Its keywords are disabled. Elites and bosses can’t be Silenced." },
  Bribed: { ic: "💰", kind: "neg", t: "Can’t rejoin the battle." },
  Stunned: { ic: "\ud83d\udcab", kind: "neg", t: "Can\u2019t move, attack, retreat or reinforce." },
  Blinded: { ic: "\ud83d\ude48", kind: "neg", t: "\u22121 to attack rolls (not d6 rolls)." },
  Dazed: { ic: "\ud83d\ude35\u200d\ud83d\udcab", kind: "neg", t: "Dice roll one tier lower (minimum d6)." },
  Jinxed: { ic: "\ud83c\udfb2", kind: "neg", t: "Dice land on the lowest face, or hits must be rerolled." },
  Frail: { ic: "\ud83e\uddb4", kind: "neg", t: "Max HP is 1." },
  Hunted: { ic: "\ud83d\udc3a", kind: "neg", t: "A dungeon guardian attacks it at the next Move phase." },
  Terrified: { ic: "\ud83d\ude28", kind: "neg", t: "Can\u2019t move towards the casting player\u2019s units." },
  Converted: { ic: "\u26e7", kind: "neg", t: "Fights for the Faceless One\u2019s owner." },
  Nimble: { ic: "\ud83c\udfc3", kind: "pos", t: "+1 move." },
  Warded: { ic: "\ud83d\udd30", kind: "pos", t: "Absorbs the first hits." },
  Hardened: { ic: "\u2764\ufe0f", kind: "pos", t: "+HP." },
  Hidden: { ic: "\ud83e\udee5", kind: "pos", t: "Not visible to other players." },
  "Granted: Flying": { ic: "\ud83e\udebd", kind: "pos", t: "Has Flying." },
  "Granted: Arcane sight": { ic: "\ud83d\udc41\ufe0f", kind: "pos", t: "Has Arcane sight." },
  "Granted: First strike": { ic: "\u26a1", kind: "pos", t: "Has First strike." },
  "Granted: Blink": { ic: "\u2728", kind: "pos", t: "Has Blink." },
  "Granted: Run amok": { ic: "\ud83d\udca2", kind: "pos", t: "Has Run amok." },
  "Granted: Storm surge": { ic: "\ud83c\udf2a\ufe0f", kind: "pos", t: "Has Storm surge." },
  Braced: { ic: "\ud83d\udee1\ufe0f", kind: "pos", t: "Can only be hit on 7+." },
  Emboldened: { ic: "\u2694\ufe0f", kind: "pos", t: "+1 to attack rolls." },
  Favoured: { ic: "\ud83c\udf40", kind: "pos", t: "Rerolls missed attacks, or dice land on the highest face." },
  Slippery: { ic: "\ud83d\udca8", kind: "pos", t: "Can move through enemy-held spaces." },
  Driven: { ic: "\ud83d\udd01", kind: "pos", t: "Can move again after its moves are spent." },
  Bridging: { ic: "\ud83c\udf09", kind: "pos", t: "Can cross one sea space." },
  Delirious: { ic: "🌀", kind: "neg", t: "Neutral: can’t move and anyone can attack it." },
};
/* The status store: u.st[name] = {u: last turn it is active (0 = while in effect), ...data}. */
function setSt(u, n, until, data) {
  var e = { u: until || 0 };
  if (data) for (var k in data) e[k] = data[k];
  (u.st = u.st || {})[n] = e;
}
function getSt(u, n, any) {
  var e = u && u.st && u.st[n];
  if (!e) return null;
  return any || e.u === 0 || e.u >= G.turn ? e : null;
}
function hasSt(u, n) {
  return !!getSt(u, n);
}
function clrSt(u, n) {
  if (u && u.st) delete u.st[n];
}
/* Rewrite's pick: "max", "min" or null */
function rwGet(u) {
  var e = getSt(u, "Favoured") || getSt(u, "Jinxed");
  return (e && e.rw) || null;
}
/* [{n: name, left: turns remaining or 0 while it lasts without a set end}] */
function statusInfo(u) {
  var o = [],
    T = G && G.turn;
  if (!u || u.dead) return o;
  function A(n, left) {
    for (var i = 0; i < o.length; i++) if (o[i].n === n) return void (left > o[i].left && (o[i].left = left));
    o.push({ n: n, left: left || 0 });
  }
  Object.keys(u.st || {}).forEach(function (n) {
    var e = getSt(u, n);
    if (e && STATUS[n]) A(n, e.u && e.u < 1e8 ? e.u - T + 1 : 0);
  });
  try {
    ((G.fx && G.fx.wells) || []).forEach(function (w) {
      if (w.q === u.owner && u.bt === w.t && u.def !== "castle" && (T === w.t || T === w.t + 1) && !lichClean(u)) A("Frozen", w.t + 2 - T);
    });
  } catch (e) {}
  if (hasSt(u, "Primed") || u.ifly === T) A("Granted: Flying", 1);
  function tryA(f) {
    try {
      f();
    } catch (e) {}
  }
  if (u.def !== "castle" && !u.dice && u.owner !== 9) {
    var d = def(u.def);
    tryA(function () {
      if (d && d.move > 0 && (mvOf(u) > d.move || sprintOn(u.owner))) A("Nimble", 1);
    });
    if (u.tb > 0 || (u.xb && u.xbT === T)) A("Hardened", 0);
    tryA(function () {
      if (wardLeft(u) > 0 || wardedSpace(u)) A("Warded", 1);
    });
    if (u.owner === acting && u.hid) A("Hidden", 0);
  }
  try {
    (G.battles || []).forEach(function (b) {
      if (b.done || b.at !== u.at) return;
      if (b.evade && b.evade[u.owner]) A("Braced", 1);
      if (b.fav && b.fav[u.owner]) A("Favoured", 1);
      if (b.unl && b.unl[u.owner]) A("Jinxed", 1);
      (b.mods || []).forEach(function (m) {
        if (m.o === u.owner) A(m.v > 0 ? "Emboldened" : "Blinded", 1);
      });
      if (
        b.mad &&
        Object.keys(b.mad).some(function (k) {
          return +k !== u.owner && !allied(+k, u.owner);
        })
      )
        A("Dazed", 0);
    });
    var sm = typeof smkAll === "function" ? smkAll()[u.at] : null;
    if (sm && G.fx.chk && G.fx.chk[sm.o] && sm.o !== u.owner && !allied(sm.o, u.owner)) A("Blinded", 0);
    ((G.fx && G.fx.hunt) || []).forEach(function (h) {
      if (!h.done && u.owner === acting && h.ids && h.ids.indexOf(u.id) >= 0) A("Hunted", 0);
    });
  } catch (e) {}
  return o;
}
function unitStatuses(u) {
  return statusInfo(u).map(function (x) {
    return x.n;
  });
}
function hasStatus(u, n) {
  return unitStatuses(u).indexOf(n) >= 0;
}
/* chips in every unit list, after the other badges; the old Frozen badge is replaced */
(function () {
  var b0 = unitBadges;
  unitBadges = function (u, v) {
    var b = b0.apply(this, arguments).filter(function (x) {
      return x.c !== "stuck";
    });
    statusInfo(u).forEach(function (x) {
      b.push({ c: STATUS[x.n].kind, t: x.n, s: STATUS[x.n].ic, n: x.left, tip: x.n + ": " + STATUS[x.n].t });
    });
    return b;
  };
  var f0 = unitFxList;
  unitFxList = function (u) {
    var o = f0.apply(this, arguments).filter(function (x) {
      return !STATUS[x[1]];
    });
    statusInfo(u).forEach(function (x) {
      o.push([STATUS[x.n].ic, x.n, STATUS[x.n].t, x.left]);
    });
    return o;
  };
  /* the remaining turns sit on the icon's top corner; no number = no set end */
  /* the Status section: negative then positive chips, after a label, in their own row */
  statusRow = function (u, v) {
    var bs = unitBadges(u, v).filter(function (bd) {
      return bd.c === "neg" || bd.c === "pos";
    });
    if (!bs.length) return null;
    bs.sort(function (a, b) {
      return (a.c === "neg" ? 0 : 1) - (b.c === "neg" ? 0 : 1);
    });
    var row = mk("div", null, "strow"),
      names = bs.map(function (bd) {
        return bd.t;
      });
    row.tabIndex = 0;
    row.addEventListener("mouseenter", function () {
      statusTip(names, row);
    });
    row.addEventListener("focus", function () {
      statusTip(names, row);
    });
    row.addEventListener("mouseleave", hideTip);
    row.addEventListener("blur", hideTip);
    row.appendChild(mk("span", "Status", "stlab"));
    badgeChips(bs, true).forEach(function (c) {
      row.appendChild(c);
    });
    return row;
  };
  function badgeChips(bs, compact) {
    return bs.map(function (bd) {
      var e = mk("span", null, "upb up-" + bd.c);
      e.title = bd.tip || bd.t;
      if (STATUS[bd.t] && bd.s) {
        e.appendChild(mk("span", bd.s, "stic"));
        if (bd.n) e.appendChild(mk("span", String(bd.n), "stn"));
        if (!compact) e.appendChild(document.createTextNode(" " + bd.t));
      } else e.textContent = badgeLabel(bd);
      return e;
    });
  }
  /* the plain badge list leaves statuses out; they have their own row */
  badgeEls = function (u, v) {
    return badgeChips(
      unitBadges(u, v).filter(function (bd) {
        return bd.c !== "neg" && bd.c !== "pos";
      }),
    );
  };
})();
(function () {
  var g = GTERMS;
  Object.keys(STATUS).forEach(function (n) {
    var s = STATUS[n];
    if (n === "Frozen") return;
    g.push([n, "A " + (s.kind === "neg" ? "negative" : "positive") + " status. " + s.t]);
  });
})();
/* Stunned units cannot step */
(function () {
  var c0 = canStep;
  canStep = function (u) {
    return !hasSt(u, "Stunned") && c0.apply(this, arguments);
  };
})();
/* Stunned units also cannot attack, retreat or be reinforced into a battle */
(function () {
  function stn(u) {
    return hasSt(u, "Stunned");
  }
  /* Frozen units can still fight, but cannot retreat or be reinforced into a battle */
  function stf(u) {
    return stn(u) || hasSt(u, "Frozen");
  }
  var m0 = movers;
  movers = function (b, o) {
    return m0.apply(this, arguments).filter(function (u) {
      return !stf(u);
    });
  };
  var r0 = rollSet;
  rollSet = function (b, us) {
    var rest = (us || []).filter(function (u) {
      return !stn(u);
    });
    return r0.call(this, b, rest);
  };
  var ro = reinfOptions;
  reinfOptions = function () {
    var mark = [];
    G.units.forEach(function (u) {
      if (stf(u) && !hasSt(u, "Bribed")) {
        mark.push(u);
        setSt(u, "Bribed", G.turn);
      }
    });
    try {
      return ro.apply(this, arguments);
    } finally {
      mark.forEach(function (u) {
        clrSt(u, "Bribed");
      });
    }
  };
})();
window.RealmStatus = { setSt: setSt, getSt: getSt, clrSt: clrSt, statusRow: function (u, v) { return statusRow(u, v); }, canStep: function (u) { return canStep(u); }, statusInfo: statusInfo, badgeEls: function (u, v) { return badgeEls(u, v); }, unitStatuses: unitStatuses, hasStatus: hasStatus, STATUS: STATUS };
