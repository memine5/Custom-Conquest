/* ===== Calm re-renders (Request EJ): a rebuilt hand card must not restart its looping animations =====
   Every render rebuilds the hand, so each Treasure card's shine, twinkle and glow started over (a visible flash whenever a bot
   bought or moved). All hand cards now take their animation phase from one shared clock, so a rebuilt card carries on where the old one was. */
function hcCalm() {
  var H = document.getElementById("handbar");
  if (!H) return;
  var t = (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000,
    a = "-" + (t % 3.4).toFixed(3) + "s",
    b = "-" + (t % 2.2).toFixed(3) + "s";
  Array.prototype.forEach.call(H.querySelectorAll(".hcard.tre"), function (d) {
    d.style.setProperty("--d34", a);
    d.style.setProperty("--d22", b);
  });
}
(function () {
  var r0 = renderHandBar;
  renderHandBar = function () {
    var r = r0.apply(this, arguments);
    try {
      hcCalm();
    } catch (e) {}
    return r;
  };
})();
window.RealmCalm = { calm: hcCalm };
