/* ===== Bottom bar: the battle summary slides up from the top edge of the hand, over the map.
   It is an overlay, so the map never changes size. ===== */
function bottomBarOff() {
  var hb = document.getElementById("handbar");
  return hb && !hb.hidden && hb.offsetHeight ? hb.offsetHeight : 0;
}
(function () {
  window.addEventListener("resize", function () {
    ["bsum"].forEach(function (i) {
      var e = document.getElementById(i);
      if (e) e.style.bottom = bottomBarOff() + "px";
    });
  });
})();
