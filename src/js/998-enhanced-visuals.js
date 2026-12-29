/* ===== Enhanced visuals: one switch for all new graphics =====
   Settings, Gameplay: SETST.enh = null (not chosen), true or false, for this screen only. It covers the detailed units and castles
   and later the map and regions, card art and effects, menus and panels. The new graphics are still being worked on
   (docs/boss-art, page "Boss and unit art") and are NOT in the game, so ENHV.ready is false: the switch is greyed out and everything
   keeps its classic look. When the first graphics go in: set ENHV.ready, and let the drawing code ask enhanced(). */
var ENHV = { ready: false };
function enhanced() {
  return ENHV.ready && (SETST.enh === null ? !mobOn() : SETST.enh);
}
/* the tick box in Settings */
function enhSettings() {
  var s = document.getElementById("set-enh");
  s.disabled = !ENHV.ready;
  document.getElementById("set-enhl").textContent = ENHV.ready ? "" : " (coming later)";
  s.checked = enhanced();
  s.addEventListener("change", function () {
    SETST.enh = s.checked;
    setSave();
    if (G) render();
  });
}
window.RealmEnhanced = { st: ENHV, on: enhanced };
