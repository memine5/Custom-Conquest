/* ===== Mobile layout fit (Request GY) =====
   Mobile mode keeps every floating control in its own place: `mobFit()` writes the header bottom (--mobhdr), the map box bottom
   (--mapbot) and the map shape (--mapar = H/W) as CSS variables, and the CSS at the end of 020 places the info line, Next phase,
   Undo, Cards and Recruit, the hand (a third of the visible height) and the side panel (below the header) from them.
   Upright, the map sits right under the header with the controls under it. A turn of the phone re-applies the layout when the
   new size is known (phones report it late, so it retries) and re-fits the map view (`mobRefit`). The phase and gold rows scroll
   sideways with a soft fade (`mobfade`) and keep the current phase in view. */
var MOBFIT = { w: 0, h: 0, lan: null, t: [], sig: null, at: 0 };
function mobFitSig() {
  var k = [VPS.w, VPS.h, document.body.className];
  ["mobcards", "nextph", "mobundo", "mobinfo", "handbar", "fxbanner", "phases", "sidehud"].forEach(function (id) {
    var e = document.getElementById(id);
    k.push(!e || e.hidden ? "-" : id === "handbar" ? "+" : e.className + ":" + e.style.cssText + ":" + e.textContent);
  });
  var on = document.querySelector("#phases .ph.on");
  k.push(on ? on.textContent : "");
  return k.join("|");
}
function mobFit() {
  var b = document.body;
  if (!b.classList.contains("mob")) return;
  var r = document.documentElement.style,
    top = document.querySelector(".top"),
    mw = document.querySelector(".mapwrap");
  r.setProperty("--mapar", (H / W).toFixed(4));
  if (top) r.setProperty("--mobhdr", Math.round(top.getBoundingClientRect().bottom) + "px");
  var vv = window.visualViewport,
    bot = vv ? vv.offsetTop + vv.height : window.innerHeight,
    mb = mw ? Math.round(mw.getBoundingClientRect().bottom) : bot;
  r.setProperty("--mapbot", mb + "px");
  /* upright with room for the info line, Cards / Recruit and Undo / Next phase under the map */
  b.classList.toggle("mobunder", b.classList.contains("mobport") && bot - mb >= 180);
  /* upright with room: the side panel is a scrolling area under the buttons (Request HB) */
  /* the panel starts under the lowest control showing under the map (Request HC) */
  var low = mb;
  ["mobcards", "nextph", "mobundo", "mobinfo"].forEach(function (id) {
    var e = document.getElementById(id);
    if (!e || e.hidden || getComputedStyle(e).display === "none") return;
    var rr = e.getBoundingClientRect();
    if (rr.height > 1 && rr.top >= mb - 1) low = Math.max(low, rr.bottom);
  });
  var pt = Math.round(low + 6),
    pan = b.classList.contains("mobunder") && bot - pt >= 100;
  r.setProperty("--mobpan", pt + "px");
  if (pan && !b.classList.contains("mobpan")) b.classList.remove("mobdr");
  b.classList.toggle("mobpan", pan);
  /* sideways: the whole map on the left, the hand column fills the rest (Request HA) */
  var vw = window.innerWidth,
    vh = vv ? vv.height : window.innerHeight,
    hw = Math.round(Math.min(vw * 0.45, Math.max(220, vw - (vh * W) / H))),
    hb = document.getElementById("handbar");
  r.setProperty("--mobhw", hw + "px");
  b.classList.toggle("mobhcol", b.classList.contains("moblan") && !!hb && !hb.hidden);
  /* the dock: pick pop-ups open here, the hand column sideways, the panel area under the map upright (Request HF) */
  var dk = null,
    top0 = vv ? vv.offsetTop : 0;
  if (b.classList.contains("mobhcol")) dk = { l: vw - hw, t: top0, w: hw, h: vh };
  else if (b.classList.contains("mobport")) {
    var dt = pan ? pt : mb + 4;
    if (bot - dt >= 120) dk = { l: 0, t: dt, w: vw, h: bot - dt };
  }
  b.classList.toggle("mobdock", !!dk);
  if (dk) {
    r.setProperty("--dkl", Math.round(dk.l) + "px");
    r.setProperty("--dkt", Math.round(dk.t) + "px");
    r.setProperty("--dkw", Math.round(dk.w) + "px");
    r.setProperty("--dkh", Math.round(dk.h) + "px");
    mobDockBanner(dk);
  }
  mobFade();
}
/* the pick banner sits at the top of the dock; the pop-ups go under it */
function mobDockBanner(dk) {
  var r = document.documentElement.style,
    bn = document.getElementById("fxbanner"),
    bh = 0;
  if (document.body.classList.contains("mobmap") && bn && !bn.hidden && getComputedStyle(bn).display !== "none") bh = Math.ceil(bn.getBoundingClientRect().height) + 4;
  r.setProperty("--dkt2", Math.round(dk.t + bh) + "px");
  r.setProperty("--dkh2", Math.round(dk.h - bh) + "px");
}
/* phase and gold rows: fade the cut edge only when they overflow, keep the current phase visible */
function mobFade() {
  [document.getElementById("phases"), document.getElementById("sidehud")].forEach(function (e) {
    if (!e) return;
    var ov = e.scrollWidth > e.clientWidth + 2;
    e.classList.toggle("mobfade", ov && e.scrollLeft + e.clientWidth < e.scrollWidth - 2);
    e.classList.toggle("mobfadel", ov && e.scrollLeft > 2);
  });
  var ph = document.getElementById("phases"),
    on = ph && ph.querySelector(".ph.on");
  if (on && ph.scrollWidth > ph.clientWidth + 2) {
    var l = on.offsetLeft - ph.offsetLeft,
      rr = l + on.offsetWidth;
    if (l < ph.scrollLeft) ph.scrollLeft = Math.max(0, l - 8);
    else if (rr > ph.scrollLeft + ph.clientWidth) ph.scrollLeft = rr - ph.clientWidth + 8;
  }
}
/* after a turn of the phone: clear any half-done camera slide and fit the view to the new map box */
function mobRefit(wasHome) {
  try {
    if (typeof pcamCommit === "function") pcamCommit();
    if (!G || !UI || UI.screen !== "game") return;
    if (wasHome) {
      zStop();
      var h = homeVB();
      CAM.tgt = h.slice();
      camSet(h);
    } else {
      var v = zClamp(CAM.vb);
      CAM.tgt = v.slice();
      camSet(v);
    }
    if (typeof pcamCommit === "function") pcamCommit();
  } catch (e) {}
}
function mobTurn() {
  var w = window.innerWidth,
    h = window.innerHeight;
  if (w === MOBFIT.w && h === MOBFIT.h) {
    mobFit();
    return;
  }
  var home = false;
  try {
    home = typeof atHome === "function" && atHome();
  } catch (e) {}
  var lan = w > h,
    flip = MOBFIT.lan !== null && MOBFIT.lan !== lan;
  MOBFIT.w = w;
  MOBFIT.h = h;
  MOBFIT.lan = lan;
  mobApply();
  mobFit();
  if (flip && document.body.classList.contains("mob")) {
    if (lan) mobMapOnly();
    else mobRefit(home);
  }
}
/* sideways = the map alone (Request GZ): close the hand, side panel, Recruit sheet and Menu, show the whole map */
function mobMapOnly() {
  try {
    mobHandOpen(false);
    mobDrawer(false);
    mobRecruit(false);
    var sh = document.getElementById("mobsheet");
    if (sh) sh.hidden = true;
    if (typeof pcamCommit === "function") pcamCommit();
    if (!G || !UI || UI.screen !== "game") return;
    zStop();
    var v = [0, 0, W, H];
    CAM.tgt = v.slice();
    camSet(v);
    if (typeof pcamCommit === "function") pcamCommit();
  } catch (e) {}
}
/* phones report the new size a little after the turn: check a few times */
function mobTurnSoon() {
  MOBFIT.t.forEach(clearTimeout);
  MOBFIT.t = [0, 100, 400, 900].map(function (ms) {
    return setTimeout(mobTurn, ms);
  });
}
(function () {
  window.addEventListener("orientationchange", mobTurnSoon);
  window.addEventListener("resize", mobTurnSoon);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", mobTurnSoon);
  var ma0 = mobApply;
  mobApply = function () {
    ma0.apply(this, arguments);
    mobFit();
  };
  if (window.RealmMobile) window.RealmMobile.apply = mobApply;
  var r0 = render;
  render = function () {
    r0.apply(this, arguments);
    if (document.body.classList.contains("mob")) {
      try {
        /* only when something the layout depends on changed (sizes of the header and map box have their own watcher) */
        var s = mobFitSig(),
          n = Date.now();
        if (s === MOBFIT.sig && n - MOBFIT.at < 3000) return;
        mobFit();
        MOBFIT.sig = mobFitSig();
        MOBFIT.at = n;
      } catch (e) {}
    }
  };
  document.addEventListener(
    "scroll",
    function (e) {
      var t = e.target;
      if (t && (t.id === "phases" || t.id === "sidehud") && document.body.classList.contains("mob")) mobFade();
    },
    true,
  );
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () {
      mobFit();
    });
    var go = function () {
      var t = document.querySelector(".top"),
        m = document.querySelector(".mapwrap");
      if (t) ro.observe(t);
      if (m) ro.observe(m);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go);
    else go();
  }
  MOBFIT.w = window.innerWidth;
  MOBFIT.h = window.innerHeight;
  MOBFIT.lan = MOBFIT.w > MOBFIT.h;
})();
window.RealmMobileFit = { fit: mobFit, turn: mobTurn, refit: mobRefit, mapOnly: mobMapOnly, st: MOBFIT };
