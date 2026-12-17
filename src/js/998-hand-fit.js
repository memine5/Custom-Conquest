/* ===== Hand height cap (Request FX): the opened hand is never taller than a quarter of the map =====
   --hmax = a quarter of the map's height (read by the open-hand rule at the end of 020). A card whose text is too tall for that
   gets wider, in steps, until it fits; the hand scrolls sideways if the row ends up longer than the map. Only where the hand
   collapses (hcOn): the phone layout has its own hand. */
var HFMIN = 138,
  HFMAX = 480,
  HFSTEP = 12;
function hfCap() {
  var mw = document.querySelector(".mapwrap");
  if (!mw) return 0;
  var hb = mw.querySelector(".handbar"),
    h = mw.clientHeight - (hb && !hb.hidden ? parseFloat(getComputedStyle(mw).paddingBottom) || 0 : 0);
  return Math.floor(h / 4);
}
function handFit() {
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
  var cap = hfCap();
  if (cap < 80) return;
  root.style.setProperty("--hmax", cap + "px");
  var cs = getComputedStyle(H),
    room = cap - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0) - 2;
  Array.prototype.forEach.call(H.querySelectorAll(".hcard"), function (d) {
    /* wider first; a card that is still too tall at the widest drops its flavour line and tries again */
    d.classList.remove("hcmin");
    var w = fitW(d, room);
    if (d.offsetHeight > room) {
      d.classList.add("hcmin");
      fitW(d, room);
    }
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
          handFit();
        } catch (e) {}
      }, 400);
    } catch (e) {}
    return r;
  };
  var pend = 0,
    late = 0;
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
