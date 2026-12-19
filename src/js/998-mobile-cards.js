/* ===== Mobile mode, stage 2 (Request GS) =====
   Hand strip + fan (#mobcards, body.mobhandopen), card picks (body.mobpick), long-press split sheet (#mobsplit), Select all here
   (#mobsall in the info strip), Undo a move plan (#mobundo, Plan step only) and the Recruit sheet (#mobrec / body.mobrec: #buybox
   moves to the body while it is open). Landscape and portrait (body.mob); everything is behind the Mobile mode classes. */
var MOBLP = null;
var MOBRECHOME = null;
function mobLan() {
  return document.body.classList.contains("mob");
}
function mobMk(tag, id, txt, cls) {
  var e = document.createElement(tag);
  if (id) e.id = id;
  if (cls) e.className = cls;
  if (txt) e.textContent = txt;
  if (tag === "button") e.type = "button";
  return e;
}
function mobCardEls() {
  if (document.getElementById("mobcards")) return;
  var b = document.body;
  var cards = mobMk("button", "mobcards", "", "mobbtn mobbot");
  cards.addEventListener("click", function () {
    mobHandOpen();
  });
  var rec = mobMk("button", "mobrec", "\ud83c\udff0 Recruit", "mobbtn mobbot");
  rec.addEventListener("click", function () {
    mobRecruit();
  });
  var und = mobMk("button", "mobundo", "\u21b6 Undo plan", "mobbtn");
  und.hidden = true;
  und.addEventListener("click", function () {
    mobUndo();
  });
  var hx = mobMk("button", "mobhx", "\u2715 Close cards", "mobbtn");
  hx.addEventListener("click", function () {
    mobHandOpen(false);
  });
  var rx = mobMk("button", "mobrecx", "\u2715 Close recruit", "mobbtn");
  rx.addEventListener("click", function () {
    mobRecruit(false);
  });
  var sa = mobMk("button", "mobsall", "Select all", "mobsmall");
  sa.hidden = true;
  sa.addEventListener("click", function (e) {
    e.stopPropagation();
    mobSelectAll();
  });
  var sp = mobMk("div", "mobsplit", "", "");
  sp.hidden = true;
  [cards, rec, und, hx, rx, sp].forEach(function (e) {
    b.appendChild(e);
  });
  var info = document.getElementById("mobinfo");
  if (info) info.appendChild(sa);
  var hb = document.getElementById("handbar");
  if (hb && window.MutationObserver)
    new MutationObserver(function () {
      if (hb.classList.contains("hdo") && mobLan() && !document.body.classList.contains("mobpick") && !document.body.classList.contains("moblan")) mobHandOpen(true);
    }).observe(hb, { attributes: true, attributeFilter: ["class"] });
}
function mobHandOpen(v) {
  var b = document.body,
    on = v === undefined ? !b.classList.contains("mobhandopen") : !!v;
  /* sideways is a map-only view (Request GZ): no hand there */
  b.classList.toggle("mobhandopen", on && mobLan() && !b.classList.contains("moblan"));
  mobCardsUpdate();
}
function mobCardsUpdate() {
  var cards = document.getElementById("mobcards"),
    hb = document.getElementById("handbar");
  if (!cards) return;
  var n = hb ? hb.querySelectorAll(".hcard").length : 0;
  var t = "\ud83c\udccf Cards (" + n + ")";
  if (cards.textContent !== t) cards.textContent = t;
}
/* ---- recruit sheet ---- */
function mobRecruit(v) {
  var b = document.body,
    box = document.getElementById("buybox");
  if (!box) return;
  var on = v === undefined ? !b.classList.contains("mobrec") : !!v;
  if (on && mobLan() && !b.classList.contains("moblan")) {
    if (!MOBRECHOME) {
      MOBRECHOME = { p: box.parentNode, n: box.nextSibling };
      b.appendChild(box);
    }
    box.open = true;
    b.classList.add("mobrec");
  } else {
    b.classList.remove("mobrec");
    if (MOBRECHOME) {
      MOBRECHOME.p.insertBefore(box, MOBRECHOME.n);
      MOBRECHOME = null;
    }
  }
}
/* ---- Undo (Plan step): remove my last move plan ---- */
function mobPlans() {
  return G && G.plans && typeof msOn === "function" && msOn()
    ? G.plans.filter(function (p) {
        return p.o === acting;
      })
    : [];
}
function mobUndo() {
  var ps = mobPlans();
  if (!ps.length) return;
  perform({ a: "planx", id: ps[ps.length - 1].id });
}
/* ---- picking units: select all, long-press split sheet ---- */
function mobStack(at) {
  var all = G.units.filter(function (u) {
    return u.at === at && u.owner === acting && u.left > 0 && !u.dead && bzOk(u);
  });
  var free = all.filter(function (u) {
    return !u.on && !planLocked(u);
  });
  return free.length ? free : all.filter(function (u) { return !u.on; }).length ? all.filter(function (u) { return !u.on; }) : all;
}
function mobSelectAll() {
  if (!G || typeof sel !== "number" || sel < 0 || PH[G.ph] !== "Move") return;
  mobStack(sel).forEach(function (u) {
    moveSel[u.id] = true;
  });
  upOpen = true;
  render();
}
function mobSplitUi(at) {
  var P = document.getElementById("mobsplit");
  if (!P || !G) return;
  var us = mobStack(at);
  P.innerHTML = "";
  if (!us.length) {
    P.hidden = true;
    return;
  }
  var by = {},
    order = [];
  us.forEach(function (u) {
    if (!by[u.def]) {
      by[u.def] = [];
      order.push(u.def);
    }
    by[u.def].push(u);
  });
  var h = mobMk("div", "", "Pick units to move from " + (cells[at] ? cells[at].name : "this space"), "mobsh");
  P.appendChild(h);
  order.forEach(function (d) {
    var arr = by[d],
      n = arr.filter(function (u) {
        return moveSel[u.id];
      }).length,
      row = mobMk("div", "", "", "mobsrow"),
      df = def(d),
      nm = (df && (df.name || df.n)) || d;
    row.appendChild(mobMk("span", "", nm + " (" + arr.length + ")", "mobsn"));
    var set = function (k) {
      arr.forEach(function (u) {
        delete moveSel[u.id];
      });
      arr.slice(0, Math.max(0, Math.min(arr.length, k))).forEach(function (u) {
        moveSel[u.id] = true;
      });
      mobSplitUi(at);
    };
    var mi = mobMk("button", "", "\u2212", "mobsb"),
      pl = mobMk("button", "", "+", "mobsb");
    mi.addEventListener("click", function () {
      set(n - 1);
    });
    pl.addEventListener("click", function () {
      set(n + 1);
    });
    row.appendChild(mi);
    row.appendChild(mobMk("b", "", String(n), "mobsc"));
    row.appendChild(pl);
    P.appendChild(row);
  });
  var act = mobMk("div", "", "", "mobsact");
  var mk = function (t, f) {
    var b = mobMk("button", "", t, "mobitem");
    b.addEventListener("click", f);
    act.appendChild(b);
  };
  mk("All", function () {
    us.forEach(function (u) {
      moveSel[u.id] = true;
    });
    mobSplitUi(at);
  });
  mk("Half", function () {
    us.forEach(function (u) {
      delete moveSel[u.id];
    });
    order.forEach(function (d) {
      by[d].slice(0, Math.ceil(by[d].length / 2)).forEach(function (u) {
        moveSel[u.id] = true;
      });
    });
    mobSplitUi(at);
  });
  mk("None", function () {
    us.forEach(function (u) {
      delete moveSel[u.id];
    });
    mobSplitUi(at);
  });
  mk("Done: tap a destination", function () {
    P.hidden = true;
    sel = at;
    upOpen = false;
    render();
  });
  P.appendChild(act);
  P.hidden = false;
}
function mobSplitOpen(at) {
  if (!G || PH[G.ph] !== "Move" && !moveOn()) return;
  sel = at;
  if (typeof DRAG !== "undefined" && DRAG) dragEnd();
  NOCLICK = Date.now();
  mobSplitUi(at);
}
document.addEventListener(
  "pointerdown",
  function (e) {
    if (e.pointerType !== "touch" || !mobLan() || !G || !UI || UI.screen !== "game") return;
    var t = e.target && e.target.closest ? e.target.closest("g[data-tok]") : null;
    if (!t || !moveOn()) return;
    var p = t.getAttribute("data-tok").split("|");
    if (+p[1] !== acting) return;
    MOBLP = { x: e.clientX, y: e.clientY, at: +p[0], fired: false, id: e.pointerId };
    MOBLP.t = setTimeout(function () {
      if (!MOBLP) return;
      MOBLP.fired = true;
      mobSplitOpen(MOBLP.at);
    }, 500);
  },
  true,
);
document.addEventListener(
  "pointermove",
  function (e) {
    if (MOBLP && !MOBLP.fired && e.pointerId === MOBLP.id && Math.hypot(e.clientX - MOBLP.x, e.clientY - MOBLP.y) > 8) {
      clearTimeout(MOBLP.t);
      MOBLP = null;
    }
  },
  true,
);
function mobLpEnd() {
  if (!MOBLP) return;
  clearTimeout(MOBLP.t);
  if (MOBLP.fired) NOCLICK = Date.now();
  MOBLP = null;
}
document.addEventListener("pointerup", mobLpEnd, true);
document.addEventListener("pointercancel", mobLpEnd, true);
/* a long press must not also run the right-click pick */
document.addEventListener(
  "contextmenu",
  function (e) {
    if (mobLan() && (MOBLP || Date.now() - NOCLICK < 700)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },
  true,
);
/* ---- keep everything in step with the game ---- */
function mobCardsSync() {
  if (!mobLan()) {
    document.body.classList.remove("mobhandopen", "mobpick", "mobrec");
    if (MOBRECHOME) mobRecruit(false);
    return;
  }
  mobCardEls();
  var b = document.body,
    picking = !!(fxSt && (fxSt.pick || fxSt.chs));
  b.classList.toggle("mobpick", picking);
  if (picking) b.classList.remove("mobhandopen");
  mobCardsUpdate();
  var und = document.getElementById("mobundo");
  if (und) und.hidden = !mobPlans().length;
  b.classList.toggle("mobundo1", !!und && !und.hidden);
  var sa = document.getElementById("mobsall");
  if (sa) {
    var can = G && PH[G.ph] === "Move" && typeof sel === "number" && sel >= 0 && mobStack(sel).length > 1;
    sa.hidden = !can;
  }
  var sp = document.getElementById("mobsplit");
  if (sp && !sp.hidden && (!G || PH[G.ph] !== "Move")) sp.hidden = true;
}
(function () {
  var r0 = render;
  render = function () {
    r0.apply(this, arguments);
    try {
      mobCardsSync();
    } catch (e) {}
  };
  var a0 = mobApply;
  mobApply = function () {
    a0.apply(this, arguments);
    try {
      mobCardsSync();
    } catch (e) {}
  };
})();
window.RealmMobile.apply = mobApply;
window.RealmMobileCards = {
  hand: mobHandOpen,
  split: mobSplitOpen,
  all: mobSelectAll,
  undo: mobUndo,
  recruit: mobRecruit,
  stack: mobStack,
  sync: mobCardsSync,
};
