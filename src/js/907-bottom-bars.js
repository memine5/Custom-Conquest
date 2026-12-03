/* ===== Bottom bars: the battle summary and the Fight on menu both slide up from the top edge of the hand, over the map.
   They are overlays, so the map never changes size. ===== */
function bottomBarOff() {
  var hb = document.getElementById("handbar");
  return hb && !hb.hidden && hb.offsetHeight ? hb.offsetHeight : 0;
}
(function () {
  var rw1 = rwUI;
  rwUI = function () {
    rw1.apply(this, arguments);
    var bar = document.getElementById("rwbar"),
      mw = document.querySelector(".mapwrap");
    if (!bar || !mw) return;
    if (bar.parentNode !== mw) mw.appendChild(bar);
    bar.classList.remove("inarena");
    bar.classList.add("botbar");
    bar.style.left = bar.style.top = bar.style.maxWidth = "";
    bar.style.bottom = bottomBarOff() + "px";
  };
  window.addEventListener("resize", function () {
    ["rwbar", "bsum"].forEach(function (i) {
      var e = document.getElementById(i);
      if (e) e.style.bottom = bottomBarOff() + "px";
    });
  });
})();
