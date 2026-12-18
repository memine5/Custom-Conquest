/* ===== Mobile mode: sideways for the map, upright for the menus (Request HB) =====
   Upright (body.mobport): the map is look-only (no moves, no drags, no long-press split; "move" intents are refused with a
   short note) and the side panel sits under the map as a scrolling area with small tabs (body.mobpan, --mobpan from mobFit).
   Sideways (body.moblan): small phase tag, Undo and Next phase over the map (#mobltag, #mobl-undo, #mobl-next).
   Card picks in Mobile mode (body.mobmap): a card that needs a space hides everything but the map and a thin banner, the view
   zooms out to the whole map, and a tap on a valid space plays the card at once (the card box's Confirm is pressed for you);
   an extra unit / option choice shows only its own pop-up. The layout and the view come back afterwards. */
var MOBPK = { on: false, vb: null, hand: false, key: "", t: 0 };
var MOBBOXK = ["n", "mix", "smix", "fuse", "bmu", "tkn"];
function mobPort() {
  var b = document.body;
  return b.classList.contains("mob") && b.classList.contains("mobport");
}
function mobToast(t) {
  var e = document.getElementById("mobtoast");
  if (!e) {
    e = document.createElement("div");
    e.id = "mobtoast";
    e.setAttribute("role", "status");
    document.body.appendChild(e);
  }
  e.textContent = t;
  e.hidden = false;
  clearTimeout(MOBPK.tt);
  MOBPK.tt = setTimeout(function () {
    e.hidden = true;
  }, 2600);
}
var MOBTURN = "Turn your phone sideways to move units.";
/* ---- card picks: map only, tap to play ---- */
function mobSpaceCard() {
  if (!fxSt || !fxSt.id) return false;
  return specOf(fxSt.id).some(function (q) {
    return SPACEK.indexOf(q) >= 0;
  });
}
/* the card box would need its own button (numbers to type, several units to tick) */
function mobNeedsBox() {
  return (
    !!fxSt &&
    specOf(fxSt.id).some(function (q) {
      return MOBBOXK.indexOf(q) >= 0;
    })
  );
}
/* every choice is made: what the card box's Confirm button checks, plus no open tile pop-up */
function mobPickReady() {
  if (!fxSt || fxSt.pick || fxSt.chs || mobNeedsBox()) return false;
  if (fxSt.tl !== undefined && fxSt.tl !== null) return false;
  var spec = specOf(fxSt.id),
    P = fxSt.p || {};
  if (nextPick(spec, P)) return false;
  if (
    (fxSt.ukinds || []).some(function (q) {
      return P[q] === undefined || P[q] === "";
    })
  )
    return false;
  return !spec.some(function (q) {
    if (SPACEK.indexOf(q) >= 0 || MOBBOXK.indexOf(q) >= 0) return false;
    if (P[q] !== undefined && P[q] !== "") return false;
    var n = 0;
    try {
      n = fxOpts(acting, q, fxSt.id, P).length;
    } catch (e) {}
    return n > 1;
  });
}
function mobConfirmBtn() {
  var out = null;
  ["cd-fx", "fxmenu"].forEach(function (id) {
    var X = document.getElementById(id);
    if (!X || out) return;
    Array.prototype.forEach.call(X.querySelectorAll("button"), function (b) {
      if (!out && b.textContent.trim() === "Confirm") out = b;
    });
  });
  return out;
}
function mobCam(v) {
  try {
    if (typeof pcamCommit === "function") pcamCommit();
    zStop();
    CAM.tgt = v.slice();
    camSet(v);
    if (typeof pcamCommit === "function") pcamCommit();
  } catch (e) {}
}
function mobPickStart() {
  MOBPK.on = true;
  MOBPK.key = "";
  MOBPK.hand = MOBPK.lastHand || document.body.classList.contains("mobhandopen");
  MOBPK.vb = CAM && CAM.vb ? CAM.vb.slice() : null;
  document.body.classList.add("mobmap");
  if (typeof mobHandOpen === "function" && MOBPK.hand) mobHandOpen(false);
  if (typeof mobFit === "function") mobFit();
  mobCam([0, 0, W, H]);
}
function mobPickEnd() {
  MOBPK.on = false;
  document.body.classList.remove("mobmap", "mobmapbox");
  if (typeof mobFit === "function") mobFit();
  if (MOBPK.vb && G && UI && UI.screen === "game") mobCam(zClamp(MOBPK.vb));
  MOBPK.vb = null;
  if (MOBPK.hand && typeof mobHandOpen === "function") mobHandOpen(true);
  MOBPK.hand = false;
}
/* a refused play goes back to picking the last space, with the reason in the banner */
function mobPickBack(err) {
  if (!fxSt) return;
  var ks = specOf(fxSt.id).filter(function (q) {
    return SPACEK.indexOf(q) >= 0 && fxSt.p[q] !== undefined && fxSt.p[q] !== "";
  });
  var q = ks[ks.length - 1];
  if (q) {
    delete fxSt.p[q];
    if (q === "usp") fxSt.narrowAt = undefined;
    fxSt.pick = q;
  }
  fxSt.err = err || fxSt.err;
  renderFx();
}
function mobPickAuto() {
  if (!MOBPK.on || !mobPickReady()) return;
  var key = fxSt.id + "|" + JSON.stringify(fxSt.p);
  if (key === MOBPK.key) return;
  MOBPK.key = key;
  setTimeout(function () {
    if (!MOBPK.on || !fxSt || !mobPickReady()) return;
    var b = mobConfirmBtn();
    if (!b) return;
    b.click();
    if (fxSt && fxSt.err) mobPickBack(fxSt.err);
  }, 0);
}
function mobPickBanner() {
  var B = document.getElementById("fxbanner");
  if (!B || !MOBPK.on || !fxSt) return;
  var sp = B.querySelector("span");
  if (sp && / Esc cancels\.$/.test(sp.textContent)) sp.textContent = sp.textContent.replace(/ Esc cancels\.$/, "");
  var old = B.querySelector(".mobperr");
  if (old) old.remove();
  if (fxSt.err && !B.hidden) {
    var e = document.createElement("span");
    e.className = "mobperr";
    e.textContent = fxSt.err;
    B.insertBefore(e, B.querySelector("button"));
  }
}
function mobPickSync() {
  var mob = document.body.classList.contains("mob"),
    want = mob && mobSpaceCard();
  if (want && !MOBPK.on) mobPickStart();
  else if (!want && MOBPK.on) mobPickEnd();
  if (!MOBPK.on) return;
  document.body.classList.toggle("mobmapbox", mobNeedsBox() && !fxSt.pick);
  mobPickBanner();
  mobPickAuto();
}
/* ---- sideways: phase tag, Undo, Next phase over the map ---- */
function mobLanEls() {
  if (document.getElementById("mobltag")) return;
  var tag = document.createElement("div");
  tag.id = "mobltag";
  var u = document.createElement("button");
  u.type = "button";
  u.id = "mobl-undo";
  u.className = "mobbtn";
  u.textContent = "\u21b6 Undo";
  u.addEventListener("click", function () {
    if (typeof mobUndo === "function") mobUndo();
  });
  var n = document.createElement("button");
  n.type = "button";
  n.id = "mobl-next";
  n.className = "mobbtn";
  n.addEventListener("click", function () {
    var x = document.getElementById("nextph");
    if (x && !x.disabled) x.click();
  });
  [tag, u, n].forEach(function (e) {
    document.body.appendChild(e);
  });
}
function mobLanSync() {
  if (!document.body.classList.contains("mob") || !G) return;
  mobLanEls();
  var tag = document.getElementById("mobltag"),
    u = document.getElementById("mobl-undo"),
    n = document.getElementById("mobl-next"),
    x = document.getElementById("nextph");
  var ph = PH[G.ph] || "",
    t = "Turn " + G.turn + " \u00b7 " + ph + (ph === "Move" && !sbFree() ? (msOn() ? " \u00b7 Plan" : " \u00b7 Go") : "");
  if (tag.textContent !== t) tag.textContent = t;
  u.hidden = !(typeof mobPlans === "function" && mobPlans().length);
  if (x) {
    var nt = x.textContent.trim() || "Next phase";
    if (n.textContent !== nt) n.textContent = nt;
    n.disabled = !!x.disabled;
    n.hidden = !!x.hidden || x.style.display === "none";
  }
}
(function () {
  /* upright: no moves */
  var p0 = perform;
  perform = function (it) {
    if (it && it.a === "move" && mobPort()) {
      mobToast(MOBTURN);
      return MOBTURN;
    }
    return p0.apply(this, arguments);
  };
  var td0 = tokDown;
  tokDown = function (ev) {
    if (mobPort()) return;
    return td0.apply(this, arguments);
  };
  var rf0 = renderFx;
  renderFx = function () {
    var r = rf0.apply(this, arguments);
    try {
      mobPickSync();
    } catch (e) {}
    return r;
  };
  var r0 = render;
  render = function () {
    if (!MOBPK.on) MOBPK.lastHand = document.body.classList.contains("mobhandopen");
    var r = r0.apply(this, arguments);
    try {
      mobPickSync();
      mobLanSync();
    } catch (e) {}
    return r;
  };
  /* upright with the panel under the map there is no drawer: the Menu's Side panel entry scrolls the panel to the top */
  var d0 = mobDrawer;
  mobDrawer = function (open) {
    var b = document.body;
    if (b.classList.contains("mobpan") && open !== false) {
      b.classList.remove("mobdr");
      var s = document.querySelector(".side");
      if (s) s.scrollTop = 0;
      return;
    }
    return d0.apply(this, arguments);
  };
})();
window.RealmMobilePick = {
  ready: mobPickReady,
  sync: mobPickSync,
  lan: mobLanSync,
  st: MOBPK,
  port: mobPort,
  perform: function (it) {
    return perform(it);
  },
};
