/* ===== The unit strip (Request KP) =====
   The menu of a space: a row of pictures (.ust, one per stack; units of one type that differ get one each), below it two rows of buttons and
   small labels for everything else (.usl). It is #upop; #ulistz holds the parts. The parts are made once (usMake) and only changed where
   something is different (usTiles compares a signature per tile), so a redraw that changes nothing costs nothing.
   A tile works like the stack on the map (usPick = the rules of tokClick) and keeps the ids of its units, never the units: guests get new
   objects with every message. _renderUnits runs with the looks of ilSwap (550), so u.def is what the map shows.
   Pictures: the figure of the map (figOf) or, without Enhanced visuals, the round token with its emoji. Nothing here knows more than the map:
   hidden units (hidU) are left out. Place: under the space, or on the side that covers the fewest spaces in reach (usPlace); on phones in the
   dock under the map (CSS). Enemy and neutral stacks have a red edge and swords, allies a green edge and a shield. */
var US = { el: null, T: {}, last: "", want: "", ids: [], side: "", at: -2, pos: null, sz: "", rc: null, drag: null, rep: 0, rows: 0 };
var USIC = {
  foe: '<svg viewBox="0 0 16 16"><path d="M3 2l8 8M13 2L5 10M9.5 11.5l3-3M3.5 8.5l3 3M11.5 10.5l2.5 3M4.500 10.500L2 13.500" stroke="#1a0c0a" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M3 2l8 8M13 2L5 10M9.500 11.500l3-3M3.500 8.500l3 3M11.500 10.500l2.500 3M4.500 10.500L2 13.500" stroke="#ffd9d2" stroke-width="1.700" stroke-linecap="round" fill="none"/></svg>',
  ally: '<svg viewBox="0 0 16 16"><path d="M8 1.500l5.500 2v4.300c0 3.200-2.300 5.500-5.500 6.800C4.800 13.300 2.500 11 2.500 7.800V3.500z" fill="#5fd07c" stroke="#0b2212" stroke-width="1.600" stroke-linejoin="round"/></svg>',
};
/* whose stack: mine, ally, foe or "" (somebody who only watches) */
function usSide(o) {
  return o === acting ? "mine" : !isSeat(acting) && acting !== CRS ? "" : allied(acting, o) ? "ally" : "foe";
}
/* the figure of a unit as on the map, or null = round token */
function usFig(u) {
  if (!enhanced() || u.def === "fort") return null;
  if (isCastle({ def: u.def.split("~")[0] })) {
    var k = cells[u.at].cap;
    return { id: u.def === "citadel" ? "citadel" : k ? fbCap(cityLv(k)) : "castle", sh: "ram", st: clStyle(k || u.bld || u.owner), col: clCol(u.owner), z: 1, big: true };
  }
  var f = figOf(u, u.owner, u.def);
  if (f && (f.id === "warship" || f.id === "airship")) f.crew = figCrew(u.at, u.owner, u.def.split("~")[0]);
  return f;
}
function usPic(u) {
  var f = usFig(u),
    s,
    d;
  if (f) {
    s = mk("img", null, "uspic");
    s.alt = "";
    s.draggable = false;
    s.src = clPic(figKey(f), figBox(f), function () {
      return figArt(f);
    }).url;
    return s;
  }
  s = mk("span", icon(u), "uspic ustk");
  d = def(u.def);
  s.style.background = CRDEFS[u.def] || u.owner === CRS ? "#120a1c" : F[u.owner].c;
  if (CRDEFS[u.def] || u.owner === CRS) s.style.borderColor = CRCOL;
  else if (d && d.elite) s.style.borderColor = "#ffc928";
  return s;
}
/* everything that makes two units of one type different stacks (as the list always did) */
function usKey(u, mv) {
  var eq = "";
  try {
    eq = foOn(u)
      .map(function (a) {
        return a.c;
      })
      .join("+");
  } catch (e) {}
  return [
    u.owner,
    u.def,
    u.dice ? u.dice.join("+") + (u.gk || "") : u.hp,
    u.on || 0,
    (u.tmp || []).join("+"),
    (u.fkw || []).join("+"),
    eq,
    mv ? u.left : 0,
    u.owner === acting && G.march && mrOf(u) ? "m" + mrOf(u).id + mrOf(u).pa : "",
    u.owner === acting && aqHas(u) ? "q" + mrQuiet(u) : "",
    unitBadges(u, acting)
      .map(function (x) {
        return x.t;
      })
      .join(","),
  ].join("|");
}
function usUnits(ids) {
  return (ids || []).map(unitById).filter(function (u) {
    return u && !u.dead;
  });
}
function usMovers() {
  return G && sel >= 0
    ? G.units.filter(function (u) {
        return u.at === sel && !u.dead && !hidU(u) && movable(u);
      })
    : [];
}
/* ---- the details of a stack, worked out when they are asked for ---- */
function usTip(id, look) {
  var u = unitById(id),
    d = def(look),
    n,
    t;
  if (!u || u.dead) return null;
  if (u.dice) {
    t = bsGk(u).replace(/^ \u00b7 /, "");
    return { icon: icon(u), name: guardName(u.owner), txt: "Dice: " + u.dice.map(function (f) { return "d" + f; }).join(", ") + "." + (t ? " " + t.replace(/ \u00b7 /g, ", ") + "." : "") };
  }
  if (!d) return null;
  d = uTipDef(u, bossTipDef(u, chTipDef(u, abTipDef(u, ascTipDef(u, d)))));
  /* what the picture has no room for: hit points, moves, freight and every badge */
  t = [];
  if (maxHp(u) > 1) t.push(u.hp + "/" + maxHp(u) + " HP");
  if (moveOn() && u.owner === acting) t.push(u.left + (u.left === 1 ? " move left" : " moves left"));
  n = capOf(def(u.def));
  if (n && !noSeat(u.owner)) t.push("carrying " + carriedBy(u.id).length + (n < 99 ? "/" + n : ""));
  unitBadges(u, acting).forEach(function (b) {
    if (b.c !== "neg" && b.c !== "pos" && b.c !== "elite") t.push(badgeLabel(b));
  });
  if (u.owner === acting && mrOf(u)) t.push(mrOf(u).pa ? "march waits" : mrLeft(mrOf(u)) + (mrLeft(mrOf(u)) === 1 ? " turn" : " turns") + " to march");
  if (u.owner === acting && aqHas(u)) t.push(mrQuiet(u) ? "auto-conquer" : "auto-conquer waits");
  return Object.assign({}, d, { now: t.join(" \u00b7 "), sts: statusInfo(u) });
}
/* ---- picking ---- */
function usPick(ids, md) {
  if (Date.now() - NOCLICK < 400 || RTSEL || (fxSt && fxSt.pick)) return;
  var us = usUnits(ids).filter(movable),
    fr = us.filter(function (u) {
      return !planLocked(u);
    }),
    n,
    want;
  /* units that already have a plan are left alone while others are there */
  if (fr.length) us = fr;
  if (!us.length) return;
  n = us.filter(function (u) {
    return moveSel[u.id];
  }).length;
  want = md.right || md.shift ? stackCount(us.length, md, n) : n === us.length ? 0 : us.length;
  us.forEach(function (u, i) {
    if (i < want) moveSel[u.id] = true;
    else delete moveSel[u.id];
  });
  render();
}
/* exactly n of the stack the number bar is about */
function usSet(n) {
  var us = usUnits(US.ids).filter(movable);
  n = Math.max(0, Math.min(us.length, n));
  us.forEach(function (u, i) {
    if (i < n) moveSel[u.id] = true;
    else delete moveSel[u.id];
  });
  return n;
}
function usNow() {
  return usUnits(US.ids).filter(function (u) {
    return movable(u) && moveSel[u.id];
  }).length;
}
/* minus and plus: one step, and on and on while held. The map follows a few times a second and when it ends. */
function usStep(d, done) {
  var n = usSet(usNow() + d),
    b = US.el;
  b.num.value = String(n);
  if (done || Date.now() - (US.drawn || 0) > 160) {
    US.drawn = Date.now();
    render();
  }
}
function usHold(b, d) {
  var stop = function () {
    if (!US.rep) return;
    clearTimeout(US.rep);
    US.rep = 0;
    render();
  };
  b.addEventListener("pointerdown", function (e) {
    if (e.button) return;
    e.preventDefault();
    var k = 0,
      f = function () {
        k++;
        usStep(d);
        US.rep = setTimeout(f, k > 8 ? 40 : 110);
      };
    clearTimeout(US.rep);
    usStep(d, 1);
    US.rep = setTimeout(f, 420);
  });
  b.addEventListener("click", function (e) {
    /* the keyboard: a click without a press */
    if (!e.detail) usStep(d, 1);
  });
  window.addEventListener("pointerup", stop);
  window.addEventListener("pointercancel", stop);
}
function usHalf() {
  var gg = {};
  usMovers().forEach(function (u) {
    delete moveSel[u.id];
    var k = [u.def, u.hp, u.on || 0, u.left].join("|");
    (gg[k] = gg[k] || []).push(u);
  });
  Object.keys(gg).forEach(function (k) {
    gg[k].slice(0, Math.ceil(gg[k].length / 2)).forEach(function (u) {
      moveSel[u.id] = true;
    });
  });
  render();
}
/* ---- the parts ---- */
function usMake() {
  var L = document.getElementById("ulistz"),
    P = document.getElementById("upop"),
    B = {},
    btn = function (p, t, f, c, title) {
      var b = mk("button", t, c || "");
      b.type = "button";
      if (title) b.title = title;
      b.addEventListener("click", f);
      p.appendChild(b);
      return b;
    },
    box = function (p, c) {
      var d = mk("div", null, c);
      p.appendChild(d);
      return d;
    };
  L.innerHTML = "";
  US.T = {};
  B.L = L;
  B.tl = box(L, "ustl");
  B.low = box(L, "uslow");
  var a = box(B.low, "usb"),
    b = box(B.low, "usb"),
    n = box(a, "usnum");
  B.nm = mk("span");
  n.appendChild(B.nm);
  B.dec = mk("button", "\u2212");
  B.num = document.createElement("input");
  B.inc = mk("button", "+");
  B.dec.type = B.inc.type = "button";
  B.dec.setAttribute("aria-label", "Fewer");
  B.inc.setAttribute("aria-label", "More");
  usHold(B.dec, -1);
  usHold(B.inc, 1);
  B.num.type = "text";
  B.num.inputMode = "numeric";
  B.num.className = "selnum";
  B.num.setAttribute("aria-label", "How many to select");
  B.num.addEventListener("focus", function () {
    B.num.select();
  });
  B.num.addEventListener("keydown", function (e) {
    e.stopPropagation();
    if (e.key === "Enter") B.num.blur();
    else if (e.key === "Escape") {
      B.num.value = String(usNow());
      B.num.blur();
    }
  });
  B.num.addEventListener("change", function () {
    usSet(parseInt(B.num.value, 10) || 0);
    render();
  });
  [B.dec, B.num, B.inc].forEach(function (e) {
    n.appendChild(e);
  });
  var r1 = box(a, "usr ubrow"),
    r2 = box(b, "usr cqrow"),
    r3 = box(b, "usr");
  btn(r1, "All", function () {
    usMovers().forEach(function (u) {
      moveSel[u.id] = true;
    });
    render();
  }, "", "Select every unit here").dataset.k = "all";
  btn(r1, "50%", usHalf, "", "Select half of each stack (rounded up)");
  btn(r1, "Clear", function () {
    moveSel = {};
    render();
  }, "", "Select no units");
  B.cq = btn(r2, "Conquer", function () { conquerMove(); }, "cqbar", "Spread the selected units out to fill every neutral or empty enemy space they can reach");
  B.cq.dataset.k = "conq";
  B.aq = btn(r2, "Auto", aqPress, "cqbar", "These units take as much empty land as they can, every turn, until you switch it off. They never attack.");
  B.aq.dataset.k = "auto";
  B.sp = btn(r2, "Spread", function () { spreadToggle(); }, "cqbar", "Pick spaces the selected units can reach and spread them evenly between them");
  B.sp.dataset.k = "spr";
  B.mr = btn(r3, "March", mrPress, "mrbtn");
  B.mr.dataset.k = "march";
  B.mg = btn(r3, "March on", function () { var m = mrPickUnits().map(mrOf).filter(Boolean)[0]; if (m) mrSend({ a: "march", on: m.id }); }, "", "March on anyway this turn, even with an enemy unit next to it. It still doesn\u2019t attack.");
  B.st = btn(r3, "Stay", umStay, "umstay", "These units stay here this turn. The next stack that hasn\u2019t moved is selected.");
  btn(r3, "Close", closePop, "", "Close this menu");
  B.spr = box(L, "spreadrow");
  B.sprt = mk("span", "", "hint2");
  B.spr.appendChild(B.sprt);
  btn(B.spr, "Go", function () { spreadMove(); });
  btn(B.spr, "Cancel", function () {
    spreadOff();
    render();
  });
  B.oth = box(L, "usoth");
  /* without buttons there is still a way to close it */
  B.x = btn(L, "\u00d7", closePop, "usx");
  B.x.setAttribute("aria-label", "Close this menu");
  US.el = B;
  if (!P.__us) {
    P.__us = 1;
    usEdge(P);
  }
  return B;
}
function usShow(e, on) {
  if (e.hidden === on) e.hidden = !on;
}
function usText(e, t) {
  if (e.textContent !== t) e.textContent = t;
}
/* one picture: q = {k, ids, u, side, n, sl, can, last} */
function usTile(q) {
  var u = q.u,
    t = mk("button", null, "ust"),
    look = u.def,
    at = u.at,
    d = def(look);
  t.type = "button";
  t.appendChild(usPic(u));
  if (!u.dice && maxHp(u) > 1 && u.hp < maxHp(u)) t.appendChild(mk("span", "\u2665" + u.hp, "ushp"));
  if (q.side === "foe" || q.side === "ally") {
    var s = mk("span", null, "usmk");
    s.innerHTML = USIC[q.side];
    t.appendChild(s);
  } else if (q.side === "mine" && moveOn()) t.appendChild(mk("span", u.left + "\u279c", "usmv"));
  /* statuses and marks that change what the stack is */
  var ic = [];
  unitBadges(u, acting).forEach(function (b) {
    if (b.c === "neg" || b.c === "pos") ic.push(b.s || "\u2726");
    else if (b.c !== "elite" && BADGEIC[b.c]) ic.push(BADGEIC[b.c]);
  });
  if (q.side === "mine" && mrOf(u)) ic.push(mrOf(u).pa ? "\u275a\u275a" : "\u2691");
  if (q.side === "mine" && aqHas(u)) ic.push("\u21bb");
  if (ic.length) t.appendChild(mk("span", ic.slice(0, 3).join("") + (ic.length > 3 ? "+" : ""), "usst"));
  t.appendChild(mk("span", "", "usn"));
  t.__nm = u.dice ? guardName(u.owner) : d ? d.name : u.def;
  tipOn(t, function () {
    return usTip((t.__ids || [])[0], look);
  });
  t.addEventListener("mouseenter", function () {
    if (!DRAG) ucShowKey(at, u.owner, look);
  });
  t.addEventListener("mouseleave", function () {
    if (UC.by === "strip") ucOff();
  });
  if (q.side !== "mine") {
    t.addEventListener("click", function () {
      if (Date.now() - NOCLICK < 400) return;
      erClick(at, u.owner, look);
      render();
    });
    return t;
  }
  t.addEventListener("pointerdown", function (e) {
    if (e.button === 1 || !t.__can) return;
    tokDown(e, at, acting, look);
    /* only this stack, not every unit of its type */
    var us = usUnits(t.__ids).filter(movable),
      fr = us.filter(function (x) {
        return !planLocked(x);
      });
    if (DRAG) {
      DRAG.us = fr.length ? fr : us;
      if (t.hasPointerCapture && t.hasPointerCapture(e.pointerId)) t.releasePointerCapture(e.pointerId);
    }
  });
  t.addEventListener("click", function (e) {
    US.want = "";
    US.last = t.__k;
    usPick(t.__ids, { shift: e.shiftKey });
  });
  t.addEventListener("contextmenu", function (e) {
    e.preventDefault();
    if (e.pointerType === "touch" || mobOn()) return;
    US.want = "";
    US.last = t.__k;
    usPick(t.__ids, { right: true, shift: e.shiftKey });
  });
  return t;
}
function usTiles(B, L) {
  var keep = {},
    prev = null;
  L.forEach(function (q) {
    var t = US.T[q.k],
      cls = "ust us-" + (q.side || "none") + (q.can ? (q.sl === q.n ? " all" : q.sl ? " some" : "") + (q.last ? " last" : "") : q.side === "mine" && moveOn() ? " off" : "") + (q.first ? " usdiv" : "");
    if (!t || t.__sig !== q.sig) {
      if (t) t.remove();
      US.made = (US.made || 0) + 1;
      t = US.T[q.k] = usTile(q);
      t.__sig = q.sig;
      t.__k = q.k;
    }
    keep[q.k] = 1;
    t.__ids = q.ids;
    t.__can = q.can;
    if (t.className !== cls) t.className = cls;
    usText(t.lastChild, q.can ? q.sl + "/" + q.n : String(q.n));
    var al = (q.n > 1 ? q.n + " " : "") + t.__nm + (q.can ? ", " + q.sl + " selected" : q.side === "foe" ? ", enemy" : q.side === "ally" ? ", allied" : "");
    if (t.getAttribute("aria-label") !== al) t.setAttribute("aria-label", al);
    if (q.can && t.getAttribute("aria-pressed") !== String(q.sl > 0)) t.setAttribute("aria-pressed", String(q.sl > 0));
    if (t.previousSibling !== prev || t.parentNode !== B.tl) B.tl.insertBefore(t, prev ? prev.nextSibling : B.tl.firstChild);
    prev = t;
  });
  Object.keys(US.T).forEach(function (k) {
    if (keep[k]) return;
    US.T[k].remove();
    delete US.T[k];
  });
}
/* small labels: stacks of others in a space without yours, traps, marks and ranges, units selected elsewhere */
function usLabels(B, L) {
  var sig = JSON.stringify(L.map(function (q) { return [q.t, q.side, q.c, q.sig, q.tx]; }));
  if (B.osig === sig) return;
  B.osig = sig;
  B.oth.innerHTML = "";
  L.forEach(function (q) {
    var e = mk(q.go ? "button" : "span", null, "usl us-" + (q.side || "none"));
    if (q.go) e.type = "button";
    if (q.u) {
      e.appendChild(usPic(q.u));
      if (USIC[q.side]) {
        var s = mk("span", null, "usmk");
        s.innerHTML = USIC[q.side];
        e.appendChild(s);
      }
    }
    e.appendChild(mk("span", q.t));
    if (q.c) e.style.borderColor = q.c;
    if (q.tip) {
      if (!q.go) e.tabIndex = 0;
      tipOn(e, q.tip);
    }
    if (q.go) {
      e.addEventListener("click", q.go);
      e.addEventListener("mouseenter", q.hov);
      e.addEventListener("mouseleave", function () {
        if (UC.by === "strip") ucOff();
      });
    }
    B.oth.appendChild(e);
  });
}
function _renderUnits() {
  var B = US.el && US.el.L.isConnected && US.el.tl.isConnected ? US.el : usMake();
  if (sel < 0 || !G || !upOpen) return;
  var mv = moveOn(),
    us = G.units.filter(function (u) {
      return u.at === sel && !u.dead && !hidU(u);
    }),
    by = {},
    L = [],
    lab = [],
    ord = { mine: 0, ally: 1, "": 1, foe: 2 };
  us.forEach(function (u) {
    var k = usKey(u, mv),
      q = by[k];
    if (!q) {
      q = by[k] = { k: k, u: u, side: usSide(u.owner), ids: [], n: 0, sl: 0, can: false, i: L.length };
      L.push(q);
    }
    q.ids.push(u.id);
  });
  L.sort(function (a, b) {
    return ord[a.side] - ord[b.side] || (a.side !== "mine" ? a.u.owner - b.u.owner : 0) || a.i - b.i;
  });
  var mine = L.some(function (q) {
    return q.side === "mine";
  });
  L.forEach(function (q) {
    var m = usUnits(q.ids).filter(movable);
    q.can = m.length > 0;
    q.n = q.can ? m.length : q.ids.length;
    q.sl = m.filter(function (u) {
      return moveSel[u.id];
    }).length;
  });
  /* which stack the number bar is about: the one clicked last, else one with units selected */
  var C = L.filter(function (q) {
      return q.can;
    }),
    w =
      (US.want &&
        (C.filter(function (q) { return q.u.def === US.want && q.sl; })[0] ||
          C.filter(function (q) { return q.u.def === US.want; })[0])) ||
      C.filter(function (q) { return q.k === US.last; })[0] ||
      C.filter(function (q) { return q.sl; })[0] ||
      C[0];
  US.want = "";
  US.last = w ? w.k : "";
  US.ids = w ? w.ids : [];
  /* watchers get pictures everywhere, players (and the god) only where they have units */
  var pics = mine || (!isSeat(acting) && acting !== CRS);
  if (pics) {
    L.forEach(function (q, i) {
      var f = usFig(q.u);
      q.last = q === w && C.length > 1;
      q.first = i > 0 && q.side !== "mine" && L[i - 1].side === "mine";
      q.sig = [q.u.at, q.side, mv, f ? figKey(f) : "t" + icon(q.u), F[q.u.owner].c, maxHp(q.u)].join("|");
    });
    usTiles(B, L);
  } else {
    usTiles(B, []);
    L.forEach(function (q) {
      var u = q.u,
        look = u.def,
        o = u.owner,
        at = u.at,
        id = q.ids[0],
        d = def(look),
        f = usFig(u);
      lab.push({
        u: u,
        side: q.side,
        sig: id + (f ? figKey(f) : "t" + icon(u)) + F[o].c,
        t: (q.ids.length > 1 ? q.ids.length + "\u00d7 " : "") + (u.dice ? guardName(o) : d ? d.name : look) + (!u.dice && maxHp(u) > 1 && u.hp < maxHp(u) ? " \u2665" + u.hp : ""),
        tip: function () {
          return usTip(id, look);
        },
        go: function () {
          if (Date.now() - NOCLICK < 400) return;
          erClick(at, o, look);
          render();
        },
        hov: function () {
          if (!DRAG) ucShowKey(at, o, look);
        },
      });
    });
  }
  spaceFx(sel).forEach(function (x) {
    lab.push({ t: x.ic + " " + x.n, tx: x.tx, c: F[x.o] ? F[x.o].c : "", tip: { icon: x.ic, name: x.n, txt: x.tx } });
  });
  var more = 0,
    sp = msOrigins(moveSel).filter(function (a) {
      return a !== sel;
    });
  if (sp.length) {
    G.units.forEach(function (u) {
      if (moveSel[u.id] && u.at !== sel && !u.dead) more++;
    });
    if (more) lab.unshift({ t: "+" + more + " selected on " + sp.length + (sp.length === 1 ? " other space" : " other spaces") });
  }
  usLabels(B, lab);
  usShow(B.tl, pics && L.length > 0);
  usShow(B.oth, lab.length > 0);
  usShow(B.low, C.length > 0);
  usShow(B.x, !C.length);
  usShow(B.spr, C.length > 0 && SPREADON);
  if (!C.length) return;
  usText(B.nm, US.T[w.k] ? US.T[w.k].__nm : "");
  if (document.activeElement !== B.num && !US.rep) B.num.value = String(w.sl);
  B.num.setAttribute("aria-label", "How many " + B.nm.textContent + " to select, of " + w.n);
  B.sp.classList.toggle("on", SPREADON);
  B.sp.setAttribute("aria-pressed", String(SPREADON));
  if (SPREADON) usText(B.sprt, spreadLine());
  mrButtons(B);
  var st = umOn() && umPick().length > 0;
  usShow(B.st, st);
  if (st) {
    var on = umPick().every(umStayed);
    B.st.classList.toggle("on", on);
    B.st.setAttribute("aria-pressed", String(on));
  }
}
function renderUnits() {
  _renderUnits();
  positionPop();
}
/* ---- where it stands ---- */
function usReach() {
  /* the spaces the units here can go to, asked once per space and turn */
  var k = sel + "|" + G.turn + "|" + G.ph + "|" + acting,
    m = {},
    r = null,
    far = null;
  if (US.rc && US.rc.k === k) return US.rc.L;
  usMovers().forEach(function (u) {
    if (!far || u.left > far.left) far = u;
  });
  if (far) {
    m[far.id] = true;
    try {
      r = computeReach(m, acting);
    } catch (e) {}
  }
  US.rc = {
    k: k,
    L: r
      ? Object.keys(r).map(Number).filter(function (n) {
          return r[n] > 0 && cells[n];
        })
      : [],
  };
  return US.rc.L;
}
/* the best of the four sides: fewest spaces in reach covered, never the space itself when there is room */
function usPlace(P, wr, H, M) {
  var w = P.offsetWidth,
    h = P.offsetHeight,
    at = function (x, y) {
      return [M.a * x + M.c * y + M.e - wr.left, M.b * x + M.d * y + M.f - wr.top];
    },
    c = cells[sel],
    b = { x: c.p[0] - 30, y: c.p[1] - 30, width: 60, height: 60 },
    pa = c.g && c.g.querySelector("path.f"),
    /* spaces in reach count once, others with units of yours more: you may want to add those */
    W = {},
    pts,
    best = null;
  usReach().forEach(function (n) {
    W[n] = 1;
  });
  G.units.forEach(function (u) {
    if (u.at !== sel && !u.dead && movable(u)) W[u.at] = 3;
  });
  pts = Object.keys(W).map(function (n) {
    return at(cells[n].p[0], cells[n].p[1]).concat(W[n]);
  });
  try {
    b = pa.getBBox();
  } catch (e) {}
  var a = at(b.x, b.y),
    z = at(b.x + b.width, b.y + b.height),
    mx = (a[0] + z[0]) / 2,
    my = (a[1] + z[1]) / 2,
    /* tall figures stick out of their space */
    top = a[1] - 14 * M.a;
  [
    ["b", mx - w / 2, z[1] + 4, 0],
    ["t", mx - w / 2, top - h - 4, 0.5],
    ["r", z[0] + 6, my - h / 2, 0.9],
    ["l", a[0] - w - 6, my - h / 2, 0.9],
  ].forEach(function (q) {
    var x = Math.max(4, Math.min(q[1], wr.width - w - 4)),
      y = Math.max(4, Math.min(q[2], H - h - 4)),
      ox = Math.min(x + w, z[0]) - Math.max(x, a[0]),
      oy = Math.min(y + h, z[1]) - Math.max(y, top),
      k = q[3] + (US.side === q[0] ? -2.5 : 0);
    if (ox > 0 && oy > 0) k += 8 + (30 * ox * oy) / ((z[0] - a[0]) * (z[1] - top));
    pts.forEach(function (p) {
      if (p[0] > x - 4 && p[0] < x + w + 4 && p[1] > y - 4 && p[1] < y + h + 4) k += p[2];
    });
    if (!best || k < best[0]) best = [k, x, y, q[0]];
  });
  US.side = best[3];
  return [best[1], best[2]];
}
function positionPop() {
  var P = document.getElementById("upop");
  if (!P) return;
  if (sel !== US.at) {
    US.at = sel;
    US.pos = null;
    US.side = "";
  }
  var any =
    upOpen &&
    G &&
    sel >= 0 &&
    !(fxSt && fxSt.pick) &&
    !(UI && UI.screen !== "game") &&
    (G.units.some(function (u) {
      return u.at === sel && !u.dead && !hidU(u);
    }) ||
      spaceFx(sel).length > 0);
  if (!any) {
    if (!P.hidden) {
      P.hidden = true;
      hideTip();
    }
    if (UC.by === "strip") ucOff();
    return;
  }
  var was = P.hidden;
  P.hidden = false;
  P.setAttribute("aria-label", "Units in " + cells[sel].name);
  if (document.body.classList.contains("mob")) {
    /* upright phones: the strip and the open hand have the same place, the one opened last stays */
    if (was && document.body.classList.contains("mobhandopen")) mobHandOpen(false);
    P.style.left = P.style.top = P.style.width = "";
    return;
  }
  if (DRAG && DRAG.on) return;
  var wrap = P.parentNode,
    wr = wrap.getBoundingClientRect(),
    m = document.getElementById("map"),
    M = m.getScreenCTM && m.getScreenCTM(),
    /* a whole number of steps, so that the painted frame is not made again for every size */
    k = P.textContent.length + "|" + US.el.tl.childNodes.length + "|" + P.dataset.dlk + "|" + Math.round(wr.width),
    H = wr.height - (parseFloat(getComputedStyle(wrap).paddingBottom) || 0),
    q;
  if (was || US.sz !== k) {
    US.sz = k;
    P.style.width = "";
    P.style.width = Math.min(Math.ceil(P.offsetWidth / 24) * 24, Math.floor(wr.width - 8)) + "px";
  }
  if (US.pos) q = [Math.max(4, Math.min(US.pos[0], wr.width - P.offsetWidth - 4)), Math.max(4, Math.min(US.pos[1], H - P.offsetHeight - 4))];
  else if (M) q = usPlace(P, wr, H, M);
  else q = [12, 12];
  P.style.left = Math.round(q[0]) + "px";
  P.style.top = Math.round(q[1]) + "px";
}
function closePop() {
  upOpen = false;
  positionPop();
}
/* dragged by its edge or any free part of it */
function usEdge(P) {
  P.addEventListener("pointerdown", function (e) {
    if (e.button || document.body.classList.contains("mob") || e.target.closest("button,input,.usl,.ust")) return;
    var r = P.getBoundingClientRect();
    /* its own scrollbar is no edge */
    if (e.target.closest(".ustl") && e.offsetY > e.target.clientHeight) return;
    US.drag = [e.clientX - r.left, e.clientY - r.top];
    P.classList.add("usgrab");
    try {
      P.setPointerCapture(e.pointerId);
    } catch (x) {}
  });
  P.addEventListener("pointermove", function (e) {
    if (!US.drag) return;
    var w = P.parentNode.getBoundingClientRect();
    US.pos = [e.clientX - w.left - US.drag[0], e.clientY - w.top - US.drag[1]];
    positionPop();
  });
  ["pointerup", "pointercancel"].forEach(function (t) {
    P.addEventListener(t, function () {
      US.drag = null;
      P.classList.remove("usgrab");
    });
  });
}
function initPop() {
  window.addEventListener("resize", function () {
    US.sz = "";
    positionPop();
  });
}
/* ---- keep in step: the clicked stack, the camera, tokens that were drawn again under the pointer ---- */
(function () {
  var t0 = tokClick,
    p0 = pcamCommit,
    d0 = drawTokens,
    a0 = arBuild,
    r0 = runAnims,
    h0 = mobHandOpen;
  mobHandOpen = function (on) {
    if (on && upOpen && mobOn()) closePop();
    return h0.apply(this, arguments);
  };
  tokClick = function (at, o, did) {
    if (o === acting) US.want = did;
    return t0.apply(this, arguments);
  };
  pcamCommit = function () {
    var r = p0.apply(this, arguments);
    if (upOpen && !US.pos) positionPop();
    return r;
  };
  drawTokens = function () {
    if (PTOK.busy) return d0.apply(this, arguments);
    var c = UC.cur,
      b = UC.by,
      k = c && !c.T ? [c.at, c.o, c.d] : null,
      r;
    /* faded tokens would count as changed */
    ucFade();
    try {
      r = d0.apply(this, arguments);
    } finally {
      UC.list = null;
      if (k) {
        ucOff();
        if (b === "strip") ucShowKey(k[0], k[1], k[2]);
        else if (UC.p && !DRAG) ucTick();
      }
    }
    return r;
  };
  arBuild = function () {
    if (UC.cur && UC.cur.T) ucOff();
    return a0.apply(this, arguments);
  };
  runAnims = function () {
    if (UC.cur && UC.cur.T) ucOff();
    return r0.apply(this, arguments);
  };
})();
window.RealmStrip = { st: US, pick: usPick, set: usSet, place: positionPop, tip: usTip };
