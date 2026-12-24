/* ===== Hand height cap (Request FX): the opened hand is never taller than a third of the map =====
   --hmax = a third of the map's height (read by the open-hand rule at the end of 020). A card whose text is too tall for that
   gets wider, in steps, until it fits; the hand scrolls sideways if the row ends up longer than the map. Only where the hand
   collapses (hcOn): the phone layout has its own hand. */
var HFMIN = 138,
  HFMAX = 480,
  HFSTEP = 12;
var HFCACHE = {},
  HFN = 0;
function hfCap() {
  var mw = document.querySelector(".mapwrap");
  if (!mw) return 0;
  var hb = mw.querySelector(".handbar"),
    h = mw.clientHeight - (hb && !hb.hidden ? parseFloat(getComputedStyle(mw).paddingBottom) || 0 : 0);
  return Math.floor(h / 3);
}
/* the map's height and the hand's paddings are kept between redraws; the settled check 400 ms later always measures again */
var HFM = { k: "" };
function hfMeasure(H, fresh) {
  var k = [innerWidth, innerHeight, document.body.className, H.className].join("|");
  if (fresh || k !== HFM.k) {
    var cap = hfCap();
    if (cap >= 80) document.documentElement.style.setProperty("--hmax", cap + "px");
    var cs = getComputedStyle(H);
    HFM = { k: k, cap: cap, pad: (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0), w: H.clientWidth };
  }
  return HFM;
}
function handFit(fresh) {
  var H = document.getElementById("handbar"),
    root = document.documentElement;
  if (!H) return;
  if (!hcOn()) {
    root.style.removeProperty("--hmax");
    Array.prototype.forEach.call(H.querySelectorAll(".hcard"), function (d) {
      d.style.width = "";
    });
    return;
  }
  var M = hfMeasure(H, fresh),
    cap = M.cap;
  if (cap < 80) return;
  if (root.style.getPropertyValue("--hmax") !== cap + "px") root.style.setProperty("--hmax", cap + "px");
  var room = cap - M.pad - 2,
    hw = M.w;
  Array.prototype.forEach.call(H.querySelectorAll(".hcard"), function (d) {
    /* the same card at the same size was measured before: reuse its width (measuring forces the page to lay out again) */
    var key = room + "|" + hw + "|" + d.className.replace(/\bhcmin\b/, "") + "|" + d.textContent;
    var c = HFCACHE[key];
    if (c) {
      d.style.width = c.w + "px";
      d.classList.toggle("hcmin", c.m);
      return;
    }
    /* wider first; a card that is still too tall at the widest drops its flavour line and tries again */
    d.classList.remove("hcmin");
    var w = fitW(d, room),
      m = false;
    if (d.offsetHeight > room) {
      d.classList.add("hcmin");
      w = fitW(d, room);
      m = true;
    }
    if (HFN++ > 400) {
      HFCACHE = {};
      HFN = 0;
    }
    HFCACHE[key] = { w: w, m: m };
  });
}
function fitW(d, room) {
  var w = HFMIN;
  d.style.width = w + "px";
  while (d.offsetHeight > room && w < HFMAX) {
    w += HFSTEP;
    d.style.width = w + "px";
  }
  return w;
}
(function () {
  var r0 = renderHandBar;
  renderHandBar = function () {
    var r = r0.apply(this, arguments);
    try {
      handFit();
      /* once more when fonts and card tabs have settled */
      clearTimeout(late);
      late = setTimeout(function () {
        try {
          handFit(true);
        } catch (e) {}
      }, 400);
    } catch (e) {}
    return r;
  };
  var pend = 0,
    late = 0;
  /* text measured before the fonts arrived was the wrong size: measure again */
  try {
    document.fonts.addEventListener("loadingdone", function () {
      HFCACHE = {};
      try {
        handFit();
      } catch (e) {}
    });
  } catch (e) {}
  window.addEventListener("resize", function () {
    if (pend) return;
    pend = requestAnimationFrame(function () {
      pend = 0;
      try {
        handFit();
      } catch (e) {}
    });
  });
})();
window.RealmHandFit = { fit: handFit, cap: hfCap };
