/* ===== Bottom bar: the battle summary slides up from the top edge of the hand, over the map.
   It is an overlay, so the map never changes size. The summary and the bet box ride up and down with the hand's top edge
   (request JF): the observer only runs while one of them is open and the hand really changes its height. ===== */
/* how far the hand reaches up into the map box; a hand beside or below the map (phones) does not count */
function bottomBarOff() {
  var hb = document.getElementById("handbar"),
    w = document.querySelector(".mapwrap");
  if (!hb || hb.hidden || !hb.offsetHeight) return 0;
  if (!w || !w.getBoundingClientRect().height) return hb.offsetHeight;
  var a = hb.getBoundingClientRect(),
    b = w.getBoundingClientRect(),
    wide = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  if (wide < b.width * 0.5 || a.top <= b.top + 40) return 0;
  return Math.max(0, Math.round(b.bottom - a.top));
}
var BBRO = null;
function bottomBarSync() {
  var s = document.getElementById("bsum"),
    x = document.getElementById("betbox");
  if (!s && !x) {
    if (BBRO) BBRO.disconnect();
    BBRO = null;
    return;
  }
  var off = bottomBarOff();
  if (s) s.style.bottom = off + "px";
  if (x) x.style.bottom = off + 8 + "px";
}
/* called when one of the bars is put on the page */
function bottomBarFollow() {
  var hb = document.getElementById("handbar");
  bottomBarSync();
  if (BBRO || !hb || typeof ResizeObserver !== "function") return;
  BBRO = new ResizeObserver(bottomBarSync);
  BBRO.observe(hb);
}
window.addEventListener("resize", bottomBarSync);
/* for the browser test: shows a result bar without a battle */
window.RealmBottomBars = {
  demo: function () {
    var s = document.createElement("div");
    s.id = "bsum";
    s.textContent = "Battle over";
    document.querySelector(".mapwrap").appendChild(s);
    bottomBarFollow();
  },
};
