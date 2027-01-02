/* ===== Mobile mode, stage 2 (Request GS) =====
   Hand strip + fan (#mobcards, body.mobhandopen), card picks (body.mobpick), press and hold a stack for its details, Undo a move plan (#mobundo, Plan step only) and the Recruit sheet (#mobrec / body.mobrec: #buybox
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
  [cards, rec, und, hx, rx].forEach(function (e) {
    b.appendChild(e);
  });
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
/* ---- press and hold a stack of your own: its details, as on the pictures of the unit strip ---- */
function mobHold(at, d, g) {
  var u = G.units.filter(function (x) {
    return x.at === at && !x.dead && crOwn(x) && (ilView(x, acting) || x.def) === d;
  })[0];
  if (DRAG) dragEnd();
  NOCLICK = Date.now();
  if (!u) return;
  unitTip(usTip(u.id, d), g);
}
document.addEventListener(
  "pointerdown",
  function (e) {
    if (e.pointerType !== "touch" || !mobLan() || !G || !UI || UI.screen !== "game") return;
    var t = e.target && e.target.closest ? e.target.closest("g[data-tok]") : null;
    if (!t || !moveOn()) return;
    var p = t.getAttribute("data-tok").split("|");
    if (+p[1] !== acting) return;
    MOBLP = { x: e.clientX, y: e.clientY, at: +p[0], d: p[2], g: t, fired: false, id: e.pointerId };
    MOBLP.t = setTimeout(function () {
      if (!MOBLP) return;
      MOBLP.fired = true;
      mobHold(MOBLP.at, MOBLP.d, MOBLP.g);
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
  undo: mobUndo,
  recruit: mobRecruit,
  hold: mobHold,
  sync: mobCardsSync,
};
