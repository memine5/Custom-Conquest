/* ===== Unit look: emoji tokens or detailed units =====
   Settings, Gameplay: SETST.look = "" (not chosen), "emoji" or "detail", for this screen only. The detailed figures are still being
   worked on (docs/boss-art, page "Boss and unit art") and are NOT in the game, so LOOK.ready is false: the entry is greyed out and
   everything keeps its emoji token. When the figures go in: set LOOK.ready, and let the drawing code ask lookDetail(). */
var LOOK = { ready: false };
function lookDetail() {
  return LOOK.ready && (SETST.look ? SETST.look === "detail" : !mobOn());
}
/* the menu in Settings */
function lookSettings() {
  var s = document.getElementById("set-look"),
    d = s.options[1];
  d.disabled = !LOOK.ready;
  if (!LOOK.ready) d.textContent = "Detailed units (coming later)";
  s.value = lookDetail() ? "detail" : "emoji";
  s.addEventListener("change", function () {
    SETST.look = s.value;
    setSave();
    if (G) render();
  });
}
window.RealmLook = { st: LOOK, on: lookDetail };
