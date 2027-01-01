/* ===== hand bar: lock to the tallest card in your deck ===== */
function handFull(H) {
  var old = H.querySelector(".hfull");
  if (old) old.remove();
  if (!G || G.sandbox) return;
  var C = ensureCards(),
    k = acting,
    d = deckById(C.deck[k]),
    noEv = !d || d.kind === "none",
    T = ensureTr(),
    eh = (C.hand[k] || []).length,
    em = hmax(k),
    th = (T.hand[k] || []).length,
    tm = tmax(k),
    trOn = !(G.noCards || G.dtreas),
    msg = "",
    lv = "";
  var parts = [];
  if (!noEv) parts.push("Events " + eh + "/" + em);
  if (trOn) parts.push("Treasure " + th + "/" + tm);
  if (!noEv && eh >= em) {
    if (trOn && th < tm) {
      msg = "Event hand full: you\u2019ll draw Treasure cards instead";
      lv = "warn";
    } else {
      msg = trOn ? "Both hands full: nothing will be drawn" : "Hand full: no card will be drawn";
      lv = "full";
    }
  } else if (noEv && trOn && th >= tm) {
    msg = "Treasure hand full: nothing will be drawn";
    lv = "full";
  }
  var e = mk("span", null, "hfull" + (lv ? " " + lv : ""));
  e.appendChild(mk("span", parts.join(" \u00b7 "), "hcnt"));
  if (msg) e.appendChild(mk("b", msg));
  var lb = H.querySelector(".hlb");
  if (lb && lb.nextSibling) H.insertBefore(e, lb.nextSibling);
  else H.appendChild(e);
}

var HLSIG = "",
  HLMAX = 0,
  HLM = { k: "", w: 0, pad: 0 };
/* the bar's width and paddings, measured again only when the window or the layout classes change */
function hlMeasure(H, fresh) {
  var k = [innerWidth, innerHeight, document.body.className, H.className].join("|");
  if (fresh || k !== HLM.k) {
    var cs = getComputedStyle(H);
    HLM = {
      k: k,
      w: H.clientWidth,
      pad: parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth),
    };
  }
  return HLM;
}
function handLock() {
  var H = document.getElementById("handbar");
  if (!H || H.hidden || !G) return;
  try {
    hdrawApply();
  } catch (e) {}
  var C = ensureCards(),
    k = acting,
    dk = C.deck[k],
    ids = [];
  (LIB.cards || []).forEach(function (c) {
    if (c && c.deck === dk) ids.push(c.id);
  });
  (C.hand[k] || []).concat((C.th && C.th[k]) || []).forEach(function (id) {
    if (id && ids.indexOf(id) < 0) ids.push(id);
  });
  try {
    handFull(H);
  } catch (e) {}
  var sig = dk + "|" + ids.length + "|" + hlMeasure(H).w + "|" + (matchMedia("(min-width:821px)").matches ? 1 : 0);
  if (sig !== HLSIG) {
    HLSIG = sig;
    var box = document.createElement("div");
    box.style.cssText =
      "position:absolute;left:0;top:0;width:100%;visibility:hidden;pointer-events:none;display:flex;align-items:flex-start;gap:8px;flex-wrap:wrap";
    H.appendChild(box);
    var mx = 0;
    ids.forEach(function (id) {
      var c = cardById(id);
      if (!c) return;
      var dd = deckById(c.deck),
        d = mk("div", null, "hcard");
      d.appendChild(mk("b", c.name));
      d.appendChild(mk("span", (c.phase || "Any") + " phase" + (dd ? " · " + dd.name : ""), "hph"));
      d.title = c.text;
      d.appendChild(mk("span", cardBlurb(c.id, c.text), "ht"));
      var fq = cardFlav(c);
      if (fq) d.appendChild(mk("span", "“" + fq + "”", "hq"));
      var row = mk("div", null, "hb");
      var b = mk("button", "Play");
      row.appendChild(b);
      row.appendChild(mk("button", "Discard"));
      d.appendChild(row);
      if (dd && dd.color) d.style.setProperty("--dc", dd.color);
      box.appendChild(d);
      mx = Math.max(mx, d.offsetHeight);
    });
    try {
      TROWS.forEach(function (t) {
        var d = mk("div", null, "hcard tre");
        d.appendChild(mk("b", t.n));
        d.appendChild(mk("span", "Treasure · passive", "hph"));
        d.appendChild(mk("span", tText({ row: t.id }), "ht"));
        var row = mk("div", null, "hb");
        row.appendChild(mk("button", "Sell 5g"));
        d.appendChild(row);
        box.appendChild(d);
        mx = Math.max(mx, d.offsetHeight);
      });
    } catch (e) {}
    box.remove();
    HLMAX = mx;
  }
  if (!HLMAX) return;
  Array.prototype.forEach.call(H.querySelectorAll(".hcard"), function (d) {
    d.style.minHeight = HLMAX + "px";
  });
  H.style.minHeight = HLMAX + hlMeasure(H).pad + "px";
  if (!matchMedia("(min-width:821px)").matches) H.style.minHeight = "";
}
(function () {
  var r0 = renderHandBar;
  renderHandBar = function () {
    var r = r0.apply(this, arguments);
    try {
      handLock();
    } catch (e) {}
    return r;
  };
})();

/* drawn cards stay up until their draw animation ends + 0.5s; height lock replaces the height tween */
var HDRAW = {},
  HDRAWT = null;
/* keeps the hand open and this card up for ms */
function hdrawHold(d, ms) {
  var key = d.dataset.key;
  if (!key) return;
  HDRAW[key + "|" + (d.getAttribute("data-card") || "")] = performance.now() + ms;
  if (!d.classList.contains("hdraw")) {
    var tr0 = d.style.transition;
    d.style.transition = "none";
    d.classList.add("hdraw");
    void d.offsetWidth;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        d.style.transition = tr0;
      });
    });
  }
  hdrawSched();
}
(function () {
  var d0 = drawCardAnim;
  drawCardAnim = function (d, dk, dl, el2, first) {
    try {
      var key = d && d.dataset && d.dataset.key;
      if (key) hdrawHold(d, Math.max(0, (+dl || 0) - (+el2 || 0)) + (DRAWDUR[dk] || 900) + 500);
    } catch (e) {}
    return d0.apply(this, arguments);
  };
})();
function hdrawSched() {
  if (HDRAWT) clearTimeout(HDRAWT);
  var now = performance.now(),
    nx = 1e12;
  Object.keys(HDRAW).forEach(function (k) {
    if (HDRAW[k] <= now) delete HDRAW[k];
    else nx = Math.min(nx, HDRAW[k]);
  });
  hdrawApply();
  if (nx < 1e12) HDRAWT = setTimeout(hdrawSched, nx - now + 10);
}
function hdrawApply() {
  var H = document.getElementById("handbar");
  if (!H) return;
  var now = performance.now();
  /* the hand stays open while a drawn card shows its animation (request FO) */
  H.classList.toggle(
    "hdo",
    Object.keys(HDRAW).some(function (k) {
      return HDRAW[k] > now;
    })
  );
  Array.prototype.forEach.call(H.querySelectorAll(".hcard[data-key]"), function (d) {
    var k = d.dataset.key + "|" + (d.getAttribute("data-card") || "");
    var on = !!(HDRAW[k] && HDRAW[k] > now);
    if (on && !d.classList.contains("hdraw")) {
      var t0 = d.style.transition;
      d.style.transition = "none";
      d.classList.add("hdraw");
      void d.offsetWidth;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          d.style.transition = t0;
        });
      });
    } else if (!on) d.classList.remove("hdraw");
  });
}
(function () {
  var r0 = renderHandBar;
  renderHandBar = function () {
    var r = r0.apply(this, arguments);
    try {
      hdrawApply();
    } catch (e) {}
    return r;
  };
})();
(function () {
  var hs0 = hbSmooth;
  hbSmooth = function (h0) {
    if (HLMAX && matchMedia("(min-width:821px)").matches) return;
    return hs0.apply(this, arguments);
  };
})();
