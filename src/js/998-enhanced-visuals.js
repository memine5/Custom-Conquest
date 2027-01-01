/* ===== Enhanced visuals: one switch for all new graphics =====
   Settings, Gameplay: SETST.enh = null (not chosen: on for a PC, off on a phone), true or false, for this screen only. Drawing code asks
   enhanced(). In the game so far: units, elites, bosses, guardians and castles as figures on the map and in the battle window
   (998-figures, 998-figure-move, 998-figure-battle), their abilities (998-ability-*), and the painted map (998-map-look, 998-map-look-move, 998-map-dim:
   land, borders, fog, smoke, captured sea, banners, dimming). Later: roads, winds, constructions, effects, events, lairs and traps on the map, lists and pop-ups,
   card art, menus and panels.
   window.__NOENH (tests) = the classic look without a choice of its own. */
function enhanced() {
  return SETST.enh === null ? !window.__NOENH && !mobOn() : SETST.enh;
}
/* the tick box in Settings */
function enhSettings() {
  var s = document.getElementById("set-enh");
  s.checked = enhanced();
  s.addEventListener("change", function () {
    SETST.enh = s.checked;
    setSave();
    if (G) render();
  });
}
window.RealmEnhanced = { on: enhanced };
